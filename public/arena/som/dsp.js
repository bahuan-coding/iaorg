// As peças de processamento de sinal da trilha: tudo amostra por amostra, em JavaScript puro, sem Web Audio.
// O mesmo código roda no navegador (dentro do AudioWorklet, processador.js) e no Node (scripts/som-render.mjs):
// por isso o som do vídeo e o som da página são o mesmo som, amostra por amostra.
// Nada aqui sorteia sem semente nem lê relógio: a mesma entrada dá sempre a mesma saída, em qualquer tamanho de
// bloco (os ajustes de filtro acontecem pela idade da voz, nunca pela borda do bloco).

const N_TAB = 4096;
/** Tabela de seno com uma casa de folga: seno(fase) com fase em [0, 1). */
export const TAB = (() => { const t = new Float32Array(N_TAB + 1); for (let i = 0; i <= N_TAB; i++) t[i] = Math.sin((2 * Math.PI * i) / N_TAB); return t; })();
export function seno(fase) {
  const x = fase * N_TAB, i = x | 0, f = x - i;
  return TAB[i] + (TAB[i + 1] - TAB[i]) * f;
}

/** Correção polyBLEP: tira o serrilhado das quinas da serra e da quadrada (som menos áspero, sem custo de tabela). */
export function blep(t, dt) {
  if (t < dt) { t /= dt; return t + t - t * t - 1; }
  if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; }
  return 0;
}

/** Ruído com semente (xorshift32): cada voz tem o seu, e o mesmo lance soa igual toda vez. */
export class Rng {
  constructor(s) { this.s = (s >>> 0) || 0x9e3779b9; }
  u32() { let x = this.s; x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; this.s = x; return x; }
  f() { return this.u32() / 4294967296; }
  b() { return this.u32() / 2147483648 - 1; }
}

/**
 * Filtro de estado variável com integradores trapezoidais (Zavalishin, "TPT"): estável mesmo quando o corte
 * anda depressa (o sopro de metal que abre, o vento que sobe). Saídas: baixa, banda e alta.
 */
export class Svf {
  constructor() { this.ic1 = 0; this.ic2 = 0; this.a1 = 1; this.a2 = 0; this.a3 = 0; this.k = 1.4; this.b = 0; this.h = 0; }
  ajustar(fc, q, taxa) {
    const g = Math.tan(Math.PI * Math.min(Math.max(fc, 10), taxa * 0.45) / taxa);
    this.k = 1 / q; this.a1 = 1 / (1 + g * (g + this.k)); this.a2 = g * this.a1; this.a3 = g * this.a2;
  }
  /** Processa e devolve a baixa; a banda e a alta ficam em this.b e this.h. */
  passar(x) {
    const v3 = x - this.ic2, v1 = this.a1 * this.ic1 + this.a2 * v3, v2 = this.ic2 + this.a2 * this.ic1 + this.a3 * v3;
    this.ic1 = 2 * v1 - this.ic1; this.ic2 = 2 * v2 - this.ic2;
    this.b = v1; this.h = x - this.k * v1 - v2;
    return v2;
  }
}

/** Polo único: passa-baixa barato (amortecimento da sala, brilho do ruído). */
export const coefPolo = (fc, taxa) => Math.exp((-2 * Math.PI * fc) / taxa);

/**
 * Envelope ADSR com subida linear e descidas exponenciais. `soltar()` começa a soltura de onde estiver.
 * Acaba (fim = true) quando a soltura cai abaixo de -100 dB: a voz sai do zero e volta ao zero, sem estalo.
 */
export class Adsr {
  constructor(taxa, a, d, s, r) {
    this.v = 0; this.fase = 0; this.fim = false;
    this.inc = 1 / Math.max(1, a * taxa);
    this.cd = 1 - Math.exp(-1 / Math.max(1, d * taxa / 4.6));
    this.s = s;
    this.cr = 1 - Math.exp(-1 / Math.max(1, r * taxa / 6.9));
  }
  soltar() { if (this.fase < 3) this.fase = 3; }
  passo() {
    switch (this.fase) {
      case 0: this.v += this.inc; if (this.v >= 1) { this.v = 1; this.fase = 1; } break;
      case 1: this.v += (this.s - this.v) * this.cd; if (Math.abs(this.v - this.s) < 1e-4) { this.v = this.s; this.fase = 2; } break;
      case 2: break;
      default: this.v -= this.v * this.cr; if (this.v < 1e-5) { this.v = 0; this.fim = true; }
    }
    return this.v;
  }
}

/** Linha de atraso circular com leitura fracionária (interpolação linear). */
export class Atraso {
  constructor(n) { this.buf = new Float32Array(Math.max(4, n | 0)); this.i = 0; }
  escrever(x) { this.buf[this.i] = x; this.i = this.i + 1 === this.buf.length ? 0 : this.i + 1; }
  /** Lê d amostras atrás (1 <= d < tamanho). */
  ler(d) {
    const n = this.buf.length; let p = this.i - d; while (p < 0) p += n;
    const i0 = p | 0, f = p - i0, i1 = i0 + 1 === n ? 0 : i0 + 1;
    return this.buf[i0] + (this.buf[i1] - this.buf[i0]) * f;
  }
}

/**
 * A sala: reverberação por rede de atrasos realimentada (FDN) com matriz de Householder, amortecimento do agudo
 * em cada volta e difusão de entrada por passa-tudos. Sem resposta gravada: tudo é número.
 * Leve: 4 linhas e 2 difusores. Pesado: 8 linhas e 4 difusores (cauda mais densa, sem "metal").
 */
export class Sala {
  constructor(taxa, { pesado = false, tempo = 2.4, brilho = 5200, pre = 0.019 } = {}) {
    const k = taxa / 48000;
    const MS = pesado ? [1427, 1777, 2003, 2273, 2591, 2887, 3229, 3511] : [1531, 1979, 2399, 2851];
    this.n = MS.length;
    this.linhas = MS.map((d) => new Float32Array(Math.round(d * k)));
    this.pos = new Int32Array(this.n);
    this.lp = new Float64Array(this.n);
    this.g = MS.map((d) => 10 ** ((-3 * (d * k)) / (tempo * taxa)));
    this.a = coefPolo(brilho, taxa);
    const DIF = pesado ? [142, 107, 379, 277] : [173, 331];
    this.dif = DIF.map((d) => ({ buf: new Float32Array(Math.round(d * k)), i: 0 }));
    this.pre = new Float32Array(Math.max(1, Math.round(pre * taxa))); this.ip = 0;
    this.saidaL = 0; this.saidaR = 0;
    this.norma = 1 / Math.sqrt(this.n);
    this.s = new Float64Array(this.n);
  }
  /** Uma amostra de envio (mono) entra; a sala devolve L e R em this.saidaL e this.saidaR. */
  passo(x) {
    // pré-atraso: o som direto chega antes da sala
    const p = this.pre; const y0 = p[this.ip]; p[this.ip] = x; this.ip = this.ip + 1 === p.length ? 0 : this.ip + 1;
    let v = y0;
    for (const d of this.dif) { // passa-tudos de Schroeder: espalham o ataque sem colorir
      const b = d.buf, z = b[d.i], w = v + 0.6 * z; v = z - 0.6 * w; b[d.i] = w; d.i = d.i + 1 === b.length ? 0 : d.i + 1;
    }
    const n = this.n, L = this.linhas, pos = this.pos, lp = this.lp, a = this.a, s = this.s;
    let soma = 0;
    for (let i = 0; i < n; i++) {
      const y = L[i][pos[i]];
      lp[i] = y + (lp[i] - y) * a; // o agudo morre antes do grave, como numa sala de pedra
      s[i] = lp[i] * this.g[i]; soma += s[i];
    }
    soma *= 2 / n;
    let l = 0, r = 0;
    for (let i = 0; i < n; i++) {
      const fb = s[i] - soma; // Householder: sem perda de energia na mistura, só nos ganhos g
      const ent = (i & 1 ? -v : v);
      L[i][pos[i]] = fb + ent;
      pos[i] = pos[i] + 1 === L[i].length ? 0 : pos[i] + 1;
      if (i & 1) r += s[i]; else l += s[i];
    }
    this.saidaL = l * this.norma; this.saidaR = r * this.norma;
  }
}

/**
 * Compressor de cola (só na música): detector por média quadrática, joelho macio e ganho que anda em dB.
 * O ganho é recalculado a cada 32 amostras contadas desde o início (nunca pela borda do bloco).
 */
export class Compressor {
  constructor(taxa, { limiar = -20, razao = 2, joelho = 6, ataque = 0.015, soltura = 0.25 } = {}) {
    this.ms = 0; this.cMs = 1 - Math.exp(-1 / (0.015 * taxa));
    this.limiar = limiar; this.razao = razao; this.joelho = joelho;
    this.cA = 1 - Math.exp(-32 / (ataque * taxa)); this.cR = 1 - Math.exp(-32 / (soltura * taxa));
    this.cS = 1 - Math.exp(-1 / (0.003 * taxa)); // o ganho anda amostra a amostra até o alvo: sem degrau (sem "zíper")
    this.gDb = 0; this.gAlvo = 1; this.g = 1; this.n = 0;
  }
  ganho(l, r) {
    this.ms += ((l * l + r * r) * 0.5 - this.ms) * this.cMs;
    if ((this.n++ & 31) === 0) {
      const nivel = 10 * Math.log10(this.ms + 1e-12), x = nivel - this.limiar, j = this.joelho;
      let red = 0;
      if (x > j / 2) red = x * (1 - 1 / this.razao);
      else if (x > -j / 2) red = ((x + j / 2) ** 2 / (2 * j)) * (1 - 1 / this.razao);
      const alvo = -red;
      this.gDb += (alvo - this.gDb) * (alvo < this.gDb ? this.cA : this.cR);
      this.gAlvo = 10 ** (this.gDb / 20);
    }
    this.g += (this.gAlvo - this.g) * this.cS;
    return this.g;
  }
}

/**
 * Limitador com olhar à frente: o ganho já está baixo quando o pico chega (mínimo da janela + média móvel do
 * mesmo tamanho, o que garante o teto na amostra do pico) e volta devagar. Atrasa o som pela janela.
 */
export class Limitador {
  constructor(taxa, { teto = -1.5, janela = 0.005, soltura = 0.12 } = {}) {
    this.teto = 10 ** (teto / 20);
    this.W = Math.max(8, Math.round(janela * taxa));
    // o atraso é W-1: assim a média móvel inteira do mínimo cobre a amostra que sai (o teto vale no pico)
    this.dL = new Float32Array(this.W - 1); this.dR = new Float32Array(this.W - 1); this.id = 0;
    // fila de mínimos (deque) sobre os alvos de ganho da janela
    this.qv = new Float64Array(this.W + 2); this.qi = new Float64Array(this.W + 2); this.qa = 0; this.qb = 0; this.cap = this.W + 2;
    this.n = 0;
    this.media = new Float64Array(this.W); this.im = 0; this.somaM = this.W; this.media.fill(1);
    this.g = 1; this.cR = 1 - Math.exp(-1 / (soltura * taxa));
    this.L = 0; this.R = 0; this.reducao = 0;
  }
  /** `picoExterno`: o pico verdadeiro estimado por quem chama (sobreamostragem): o teto passa a valer entre amostras. */
  passo(l, r, picoExterno) {
    const pico = picoExterno ?? Math.max(Math.abs(l), Math.abs(r));
    const alvo = pico > this.teto ? this.teto / pico : 1;
    // deque de mínimos: guarda só os candidatos a mínimo da janela que vem
    const cap = this.cap;
    while (this.qb !== this.qa) { const ult = (this.qb - 1 + cap) % cap; if (this.qv[ult] >= alvo) this.qb = ult; else break; }
    this.qv[this.qb] = alvo; this.qi[this.qb] = this.n; this.qb = (this.qb + 1) % cap;
    while (this.qi[this.qa] <= this.n - this.W) this.qa = (this.qa + 1) % cap;
    const minimo = this.qv[this.qa];
    // média móvel do mínimo: rampa de descida do tamanho da janela, sem quina
    this.somaM += minimo - this.media[this.im]; this.media[this.im] = minimo; this.im = this.im + 1 === this.W ? 0 : this.im + 1;
    const suave = this.somaM / this.W;
    this.g = Math.min(suave, this.g + (1 - this.g) * this.cR);
    // o som sai atrasado: o ganho calculado agora vale para a amostra que entrou W-1 amostras atrás
    const sl = this.dL[this.id], sr = this.dR[this.id];
    this.dL[this.id] = l; this.dR[this.id] = r; this.id = this.id + 1 === this.dL.length ? 0 : this.id + 1;
    this.n++;
    this.L = sl * this.g; this.R = sr * this.g;
    if (1 - this.g > this.reducao) this.reducao = 1 - this.g;
  }
}

/** Passa-alta de segunda ordem (Butterworth): tira o subsônico que não se ouve e só gasta margem. */
export class PassaAlta {
  constructor(fc, taxa) {
    const w = Math.tan((Math.PI * fc) / taxa), n = 1 / (1 + Math.SQRT2 * w + w * w);
    this.b0 = n; this.b1 = -2 * n; this.b2 = n; this.a1 = 2 * (w * w - 1) * n; this.a2 = (1 - Math.SQRT2 * w + w * w) * n;
    this.x1 = 0; this.x2 = 0; this.y1 = 0; this.y2 = 0;
  }
  passo(x) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y;
    return y;
  }
}

/** Saturação macia (o peso do tambor e do metal), sem Math.tanh por amostra. */
export function macio(x) {
  if (x > 1.5) return 1; if (x < -1.5) return -1;
  return x - (4 / 27) * x * x * x;
}
