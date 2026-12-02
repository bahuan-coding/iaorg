// Os instrumentos da Arena: cada nota é uma voz que se gera amostra por amostra (dsp.js). Nenhuma amostra gravada.
// As receitas vieram da matéria-prima de public/som/motor.js (cordas de serras desafinadas, flauta com sopro, metal
// com filtro que abre, dedilhado, sinos de parciais inarmônicos, tambor que afunda, palma de três estalos) e foram
// reescritas para a síntese própria. O que saiu de lá: o grafo de nós do Web Audio por nota, o coro de vogais em
// filtros nativos, o órgão, o piano elétrico, o baixo de serra do posto orbital e a sala por convolução.
//
// Toda voz entra do zero e sai no zero (subida de pelo menos 1 ms e soltura até -100 dB): nenhuma emenda estala.
// Os ajustes de filtro acontecem a cada 32 amostras contadas pela idade da voz, nunca pela borda do bloco.

import { seno, blep, Rng, Svf, Adsr, macio } from './dsp.js';

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

export class Voz {
  constructor(m, o) {
    this.taxa = m.taxa; this.pesado = m.pesado;
    this.t0 = o.t0 | 0; this.idade = 0; this.acabou = false;
    this.ganho = o.ganho ?? 1; this.envio = o.envio ?? 0.2; this.parte = o.parte ?? -1; this.bus = o.bus ?? 0;
    this.prioridade = o.prioridade ?? 0.5; this.fade = -1; this.fadeN = 1;
    const pan = clamp(o.pan ?? 0, -1, 1), th = ((pan + 1) * Math.PI) / 4;
    this.gl = Math.cos(th); this.gr = Math.sin(th);
    this.durA = Math.max(1, Math.round((o.dur ?? 0.5) * this.taxa));
    this.rng = new Rng(o.semente ?? 1);
    this.nome = o.inst || '';
  }
  /** Tirada da fila de vozes por falta de lugar: some em `n` amostras, em curva suave (motor.js), sem estalo. */
  roubar(n) { if (this.fade < 0) { this.fade = n; this.fadeN = n; } }
}

// ---------------------------------------------------------------- cordas dedilhadas (Karplus-Strong)
/** Harpa: uma linha de atraso do tamanho do período, excitada por ruído filtrado; o laço amacia e decai. */
class Dedilhado extends Voz {
  constructor(m, o) {
    super(m, o);
    const f = o.f, taxa = this.taxa;
    this.D = Math.max(2, taxa / f - 0.5); // o filtro de média do laço soma meia amostra ao período
    const n = Math.ceil(this.D) + 3;
    this.buf = new Float32Array(n); this.i = 0; this.ant = 0;
    const a = 0.18 + 0.75 * (o.brilho ?? 0.5);
    let lp = 0, soma = 0, pico = 1e-9;
    for (let k = 0; k < n; k++) { lp += (this.rng.b() - lp) * a; this.buf[k] = lp; soma += lp; }
    const media = soma / n;
    for (let k = 0; k < n; k++) { this.buf[k] -= media; pico = Math.max(pico, Math.abs(this.buf[k])); }
    for (let k = 0; k < n; k++) this.buf[k] /= pico;
    const t60 = o.decai ?? clamp(300 / f, 0.7, 3.0);
    this.rho = 10 ** (-3 / (t60 * f));
    this.sobe = Math.max(1, Math.round(0.002 * taxa));
    this.vida = Math.round(t60 * 1.05 * taxa); this.cai = Math.round(0.06 * taxa);
    this.v = o.vel ?? 0.7;
  }
  gerar(out, ini, n) {
    const b = this.buf, N = b.length, D = this.D, rho = this.rho * 0.5;
    let i = this.i, ant = this.ant, idade = this.idade;
    for (let k = 0; k < n; k++) {
      let p = i - D; if (p < 0) p += N;
      const i0 = p | 0, fr = p - i0, i1 = i0 + 1 === N ? 0 : i0 + 1;
      const y = b[i0] + (b[i1] - b[i0]) * fr;
      b[i] = rho * (y + ant); ant = y;
      i = i + 1 === N ? 0 : i + 1;
      let g = this.v;
      if (idade < this.sobe) g *= idade / this.sobe;
      else if (idade > this.vida) { const r = 1 - (idade - this.vida) / this.cai; if (r <= 0) { this.acabou = true; g = 0; } else g *= r * r * (3 - 2 * r); }
      out[ini + k] = y * g; idade++;
    }
    this.i = i; this.ant = ant; this.idade = idade;
  }
}

// ---------------------------------------------------------------- serras filtradas (cordas, trêmulo, staccato)
class Cordas extends Voz {
  constructor(m, o) {
    super(m, o);
    const f = o.f, n = o.osc ?? (this.pesado ? 3 : 2), det = o.det ?? [-6, 6, 0];
    this.n = n; this.ph = new Float64Array(n); this.inc = new Float64Array(n);
    for (let j = 0; j < n; j++) { this.inc[j] = (f * 2 ** ((det[j] || 0) / 1200)) / this.taxa; this.ph[j] = this.rng.f(); }
    this.env = new Adsr(this.taxa, o.a ?? 0.55, o.d ?? 0.4, o.s ?? 0.85, o.r ?? 1.1);
    this.svf = new Svf(); this.q = o.q ?? 0.6;
    this.corte = o.corte ?? Math.min(2200, 3.5 * f + 500);
    this.corteDe = o.corteDe ?? this.corte; this.corteTempo = (o.corteTempo ?? 0) * this.taxa;
    this.svf.ajustar(this.corteDe, this.q, this.taxa);
    this.trF = (o.trem ?? 0) / this.taxa; this.trP = o.tremProf ?? 0; this.trPh = 0;
    this.viF = (o.vib ?? 4.6) / this.taxa; this.viP = o.vibProf ?? 0.0022; this.viPh = this.rng.f();
    this.v = (o.vel ?? 0.6) * (o.nivel ?? 0.5) / Math.sqrt(n);
  }
  gerar(out, ini, n) {
    const ph = this.ph, inc = this.inc, N = this.n, env = this.env, svf = this.svf;
    for (let k = 0; k < n; k++) {
      if ((this.idade & 31) === 0) {
        if (this.corteTempo > 0) { const x = Math.exp(-this.idade / this.corteTempo); svf.ajustar(this.corte + (this.corteDe - this.corte) * x, this.q, this.taxa); }
      }
      if (this.idade === this.durA) env.soltar();
      this.viPh += this.viF; if (this.viPh >= 1) this.viPh -= 1;
      const vib = 1 + this.viP * seno(this.viPh);
      let s = 0;
      for (let j = 0; j < N; j++) {
        let p = ph[j]; const dt = inc[j] * vib;
        s += 2 * p - 1 - blep(p, dt);
        p += dt; if (p >= 1) p -= 1; ph[j] = p;
      }
      let y = svf.passar(s) * env.passo() * this.v;
      if (this.trP > 0) { this.trPh += this.trF; if (this.trPh >= 1) this.trPh -= 1; y *= 1 - this.trP * (0.5 + 0.5 * seno(this.trPh)); }
      out[ini + k] = y; this.idade++;
      if (env.fim) { this.acabou = true; for (let r = k + 1; r < n; r++) out[ini + r] = 0; return; }
    }
  }
}

// ---------------------------------------------------------------- flauta
/** Senoide com dois harmônicos, sopro de ruído em banda e vibrato que chega depois; a nota entra um pouco baixa. */
class Flauta extends Voz {
  constructor(m, o) {
    super(m, o);
    this.f = o.f; this.ph = 0; this.ph2 = 0; this.ph3 = 0; this.vph = 0;
    this.env = new Adsr(this.taxa, o.a ?? 0.06, 0.15, 0.8, o.r ?? 0.28);
    this.sopro = new Svf(); this.sopro.ajustar(Math.min(this.f * 2.2, 9000), 2.5, this.taxa);
    this.v = (o.vel ?? 0.6) * (o.nivel ?? 0.42);
    this.vibAte = 0.35 * this.taxa;
  }
  gerar(out, ini, n) {
    const env = this.env, taxa = this.taxa;
    for (let k = 0; k < n; k++) {
      if (this.idade === this.durA) env.soltar();
      const t = this.idade;
      const subida = 1 - 0.012 * Math.exp(-t / (0.045 * taxa));
      this.vph += 5.2 / taxa; if (this.vph >= 1) this.vph -= 1;
      const vib = 1 + 0.0055 * Math.min(1, t / this.vibAte) * seno(this.vph);
      const inc = (this.f * subida * vib) / taxa;
      this.ph += inc; if (this.ph >= 1) this.ph -= 1;
      this.ph2 += inc * 2; if (this.ph2 >= 1) this.ph2 -= 1;
      this.ph3 += inc * 3; if (this.ph3 >= 1) this.ph3 -= 1;
      this.sopro.passar(this.rng.b());
      const e = env.passo();
      const y = seno(this.ph) + 0.13 * seno(this.ph2) + 0.04 * seno(this.ph3) + 0.18 * this.sopro.b * (0.6 + 0.4 * e);
      out[ini + k] = y * e * this.v; this.idade++;
      if (env.fim) { this.acabou = true; for (let r = k + 1; r < n; r++) out[ini + r] = 0; return; }
    }
  }
}

// ---------------------------------------------------------------- metal (trompa)
/** Serras com filtro que abre no ataque e volta a fechar: o jeito do metal crescer. A nota entra um pouco baixa. */
class Trompa extends Voz {
  constructor(m, o) {
    super(m, o);
    this.f = o.f; const n = this.pesado ? 2 : (o.osc ?? 2);
    this.n = n; this.ph = new Float64Array(n); this.det = new Float64Array(n);
    for (let j = 0; j < n; j++) { this.det[j] = 2 ** ((j === 0 ? -4 : 4) / 1200); this.ph[j] = this.rng.f(); }
    this.env = new Adsr(this.taxa, o.a ?? 0.07, 0.25, o.s ?? 0.82, o.r ?? 0.35);
    this.fenv = new Adsr(this.taxa, 0.06, 0.3, 0.35, 0.3);
    this.brilho = (o.brilho ?? 1) * (1.8 + 2.6 * (o.vel ?? 0.6));
    this.svf = new Svf(); this.svf.ajustar(this.f * 1.3, 1.1, this.taxa);
    this.v = (o.vel ?? 0.6) * (o.nivel ?? 0.36) / Math.sqrt(n);
    this.fv = 0;
  }
  gerar(out, ini, n) {
    const env = this.env, taxa = this.taxa, svf = this.svf;
    for (let k = 0; k < n; k++) {
      if (this.idade === this.durA) { env.soltar(); this.fenv.soltar(); }
      this.fv = this.fenv.passo();
      if ((this.idade & 31) === 0) svf.ajustar(Math.min(7000, this.f * (1.3 + this.brilho * this.fv)), 1.1, taxa);
      const subida = 1 - 0.015 * Math.exp(-this.idade / (0.05 * taxa));
      let s = 0;
      for (let j = 0; j < this.n; j++) {
        let p = this.ph[j]; const dt = (this.f * subida * this.det[j]) / taxa;
        s += 2 * p - 1 - blep(p, dt); p += dt; if (p >= 1) p -= 1; this.ph[j] = p;
      }
      const y = macio(svf.passar(s) * 1.3) * env.passo() * this.v;
      out[ini + k] = y; this.idade++;
      if (env.fim) { this.acabou = true; for (let r = k + 1; r < n; r++) out[ini + r] = 0; return; }
    }
  }
}

// ---------------------------------------------------------------- coro
const VOGAIS = { a: [[700, 1, 7], [1150, 0.55, 8], [2700, 0.14, 9]], o: [[450, 1, 7], [800, 0.6, 8], [2830, 0.1, 9]] };
/** Serras com vibrato lento em três filtros de formante (vogal "a" ou "o"). */
class Coro extends Voz {
  constructor(m, o) {
    super(m, o);
    this.f = o.f; const n = this.pesado ? 3 : 2;
    this.n = n; this.ph = new Float64Array(n); this.det = [-9, 9, 0].slice(0, n).map((c) => 2 ** (c / 1200));
    for (let j = 0; j < n; j++) this.ph[j] = this.rng.f();
    this.forms = (VOGAIS[o.vogal] || VOGAIS.a).map(([fc, a, q]) => { const s = new Svf(); s.ajustar(fc, q, this.taxa); return { s, a }; });
    this.env = new Adsr(this.taxa, o.a ?? 0.8, 0.4, 0.9, o.r ?? 1.4);
    this.vph = this.rng.f(); this.vf = (4.8 + (o.f % 1.3)) / this.taxa;
    this.v = (o.vel ?? 0.6) * (o.nivel ?? 1.6) / n;
  }
  gerar(out, ini, n) {
    const env = this.env, taxa = this.taxa, forms = this.forms;
    for (let k = 0; k < n; k++) {
      if (this.idade === this.durA) env.soltar();
      this.vph += this.vf; if (this.vph >= 1) this.vph -= 1;
      const vib = 1 + 0.004 * seno(this.vph);
      let s = 0;
      for (let j = 0; j < this.n; j++) { let p = this.ph[j]; const dt = (this.f * vib * this.det[j]) / taxa; s += 2 * p - 1 - blep(p, dt); p += dt; if (p >= 1) p -= 1; this.ph[j] = p; }
      let y = 0;
      for (const F of forms) { F.s.passar(s); y += F.s.b * F.s.k * F.a; }
      out[ini + k] = y * env.passo() * this.v; this.idade++;
      if (env.fim) { this.acabou = true; for (let r = k + 1; r < n; r++) out[ini + r] = 0; return; }
    }
  }
}

// ---------------------------------------------------------------- parciais (celesta, sino, marimba, gongo, ping, bloco)
/** Soma de senoides, cada uma com o seu tempo de queda: metal e madeira batidos. */
class Parciais extends Voz {
  constructor(m, o) {
    super(m, o);
    const parc = o.parc, n = parc.length, taxa = this.taxa, t60 = o.decai ?? 1.5;
    this.n = n; this.ph = new Float64Array(n); this.inc = new Float64Array(n); this.amp = new Float64Array(n); this.c = new Float64Array(n);
    for (let j = 0; j < n; j++) {
      const [r, a, esc] = parc[j];
      this.inc[j] = Math.min(0.45, (o.f * r) / taxa); this.amp[j] = (o.f * r) / taxa < 0.45 ? a : 0;
      this.c[j] = Math.exp(-6.9 / Math.max(1, t60 * esc * taxa)); this.ph[j] = j * 0.13;
    }
    this.bat = o.batimento ? o.batimento / taxa : 0; this.bph = 0;
    this.sobe = Math.max(1, Math.round((o.ataque ?? 0.0015) * taxa));
    this.v = (o.vel ?? 0.6) * (o.nivel ?? 0.3);
    // a soltura pedida (nota abafada) corta em 40 ms; sem ela, a nota toca até o fim natural
    this.abafa = o.abafar ? this.durA : -1; this.cai = Math.round(0.04 * taxa);
  }
  gerar(out, ini, n) {
    const N = this.n, ph = this.ph, inc = this.inc, amp = this.amp, c = this.c;
    for (let k = 0; k < n; k++) {
      let s = 0, tot = 0;
      for (let j = 0; j < N; j++) {
        let p = ph[j] + inc[j]; if (p >= 1) p -= 1; ph[j] = p;
        s += seno(p) * amp[j]; tot += amp[j]; amp[j] *= c[j];
      }
      if (this.bat) { this.bph += this.bat; if (this.bph >= 1) this.bph -= 1; s *= 0.85 + 0.15 * seno(this.bph); }
      let g = this.v;
      if (this.idade < this.sobe) g *= this.idade / this.sobe;
      if (this.abafa >= 0 && this.idade > this.abafa) { const r = 1 - (this.idade - this.abafa) / this.cai; g *= r > 0 ? r * r * (3 - 2 * r) : 0; if (r <= 0) tot = 0; }
      out[ini + k] = s * g; this.idade++;
      if (tot < 1e-5 && this.idade > this.sobe) { this.acabou = true; for (let r = k + 1; r < n; r++) out[ini + r] = 0; return; }
    }
  }
}

// ---------------------------------------------------------------- baixo e bordão
class Baixo extends Voz {
  constructor(m, o) {
    super(m, o);
    this.f = o.f; this.ph = 0; this.ph2 = 0;
    this.env = new Adsr(this.taxa, o.a ?? 0.008, o.d ?? 0.3, o.s ?? 0.5, o.r ?? 0.16);
    this.svf = new Svf(); this.svf.ajustar(o.corte ?? 650, 0.8, this.taxa);
    this.v = (o.vel ?? 0.7) * (o.nivel ?? 0.55);
  }
  gerar(out, ini, n) {
    const env = this.env, inc = this.f / this.taxa;
    for (let k = 0; k < n; k++) {
      if (this.idade === this.durA) env.soltar();
      this.ph += inc; if (this.ph >= 1) this.ph -= 1;
      const tri = 4 * Math.abs(this.ph - 0.5) - 1;
      const y = macio((seno(this.ph) * 0.8 + this.svf.passar(tri) * 0.5) * 1.2) * env.passo() * this.v;
      out[ini + k] = y; this.idade++;
      if (env.fim) { this.acabou = true; for (let r = k + 1; r < n; r++) out[ini + r] = 0; return; }
    }
  }
}

/** Bordão: duas notas quase iguais batendo devagar e a oitava baixinha: um chão que respira. */
class Bordao extends Voz {
  constructor(m, o) {
    super(m, o);
    this.f = o.f; this.p1 = 0; this.p2 = 0.3; this.p3 = 0.6; this.f2 = o.f2rel ? o.f * o.f2rel : 0;
    this.env = new Adsr(this.taxa, o.a ?? 2.2, 0.5, 1, o.r ?? 2.6);
    this.v = (o.vel ?? 0.6) * (o.nivel ?? 0.32);
  }
  gerar(out, ini, n) {
    const env = this.env, taxa = this.taxa, i1 = this.f / taxa, i2 = (this.f * 1.0035) / taxa, i3 = ((this.f2 || this.f * 2.002)) / taxa;
    for (let k = 0; k < n; k++) {
      if (this.idade === this.durA) env.soltar();
      this.p1 += i1; if (this.p1 >= 1) this.p1 -= 1;
      this.p2 += i2; if (this.p2 >= 1) this.p2 -= 1;
      this.p3 += i3; if (this.p3 >= 1) this.p3 -= 1;
      const tri = 4 * Math.abs(this.p2 - 0.5) - 1;
      const y = (seno(this.p1) * 0.7 + tri * 0.35 + seno(this.p3) * 0.22) * env.passo() * this.v;
      out[ini + k] = y; this.idade++;
      if (env.fim) { this.acabou = true; for (let r = k + 1; r < n; r++) out[ini + r] = 0; return; }
    }
  }
}

// ---------------------------------------------------------------- tambor e tudo o que afunda (ou sobe) de tom
/**
 * Tom: senoide cuja altura vai de f0 a f1 (exponencial), queda de volume e um estalo de ruído filtrado na pele.
 * Serve ao taiko, ao bumbo, ao tom, ao estouro dos fogos, ao baque da pedra e ao apito que sobe.
 */
class Tom extends Voz {
  constructor(m, o) {
    super(m, o);
    const taxa = this.taxa;
    this.f0 = o.f0; this.f1 = o.f1 ?? o.f0; this.tq = Math.max(1, (o.tQueda ?? 0.1) * taxa);
    this.ph = 0; this.sobe = Math.max(1, Math.round((o.ataque ?? 0.0015) * taxa));
    this.segura = Math.round((o.sustenta ?? 0) * taxa);
    this.c = Math.exp(-6.9 / Math.max(1, (o.decai ?? 0.6) * taxa)); this.a = 1;
    this.rn = o.ruido ? o.ruido[0] : 0; this.rc = o.ruido ? Math.exp((-2 * Math.PI * o.ruido[1]) / taxa) : 0;
    this.rdc = o.ruido ? Math.exp(-6.9 / Math.max(1, o.ruido[2] * taxa)) : 0; this.ra = 1; this.rz = 0;
    this.drive = o.drive ?? 1; this.vib = o.vib ?? 0; this.vph = 0;
    this.v = (o.vel ?? 0.7) * (o.nivel ?? 0.8);
  }
  gerar(out, ini, n) {
    const taxa = this.taxa;
    for (let k = 0; k < n; k++) {
      const t = this.idade;
      let f = this.f1 + (this.f0 - this.f1) * Math.exp(-t / this.tq);
      if (this.vib) { this.vph += 6 / taxa; if (this.vph >= 1) this.vph -= 1; f *= 1 + this.vib * seno(this.vph); }
      this.ph += f / taxa; if (this.ph >= 1) this.ph -= 1;
      let s = seno(this.ph);
      if (this.rn) { const x = this.rng.b(); this.rz = x + (this.rz - x) * this.rc; s += this.rz * this.rn * this.ra * 2.2; this.ra *= this.rdc; }
      let g = this.a;
      if (t < this.sobe) g *= t / this.sobe;
      if (t >= this.sobe + this.segura) this.a *= this.c;
      const y = this.drive > 1 ? macio(s * g * this.drive) / this.drive * 1.25 : s * g;
      out[ini + k] = y * this.v; this.idade++;
      if (this.a < 1e-5) { this.acabou = true; for (let r = k + 1; r < n; r++) out[ini + r] = 0; return; }
    }
  }
}

// ---------------------------------------------------------------- ruído filtrado (vento, água, prato, caixa, palma)
/**
 * Ruído num filtro (baixa, banda ou alta) cujo corte anda de f0 a f1 durante `dur`. Formas: 'queda' (ataque,
 * segura e cai), 'subida' (cresce até o fim e solta rápido: o fôlego antes da batida) e 'palmas' (três estalos
 * muito próximos e um rabo curto).
 */
class Ruido extends Voz {
  constructor(m, o) {
    super(m, o);
    const taxa = this.taxa;
    this.tipo = o.filtro ?? 'bp'; this.f0 = o.f0 ?? 1000; this.f1 = o.f1 ?? this.f0; this.q = o.q ?? 1;
    this.dur = Math.max(1, (o.dur ?? 0.5) * taxa);
    this.forma = o.forma ?? 'queda';
    this.sobe = Math.max(1, Math.round((o.ataque ?? 0.002) * taxa));
    this.segura = Math.round((o.segura ?? 0) * taxa);
    this.c = Math.exp(-6.9 / Math.max(1, (o.decai ?? 0.3) * taxa)); this.a = 1;
    this.svf = new Svf(); this.svf.ajustar(this.f0, this.q, taxa);
    this.sub = o.sub ? o.sub / taxa : 0; this.sph = 0; this.subN = o.subNivel ?? 0.4;
    this.solta = Math.round(0.03 * taxa);
    this.v = (o.vel ?? 0.6) * (o.nivel ?? 0.5);
    this.palmas = o.forma === 'palmas' ? [0, Math.round(0.009 * taxa), Math.round(0.019 * taxa)] : null;
  }
  gerar(out, ini, n) {
    const taxa = this.taxa, svf = this.svf;
    for (let k = 0; k < n; k++) {
      const t = this.idade;
      if ((t & 31) === 0) { const x = Math.min(1, t / this.dur); svf.ajustar(this.f0 * (this.f1 / this.f0) ** x, this.q, taxa); }
      const x = this.rng.b();
      let s = svf.passar(x);
      if (this.tipo === 'bp') s = svf.b * svf.k; else if (this.tipo === 'hp') s = svf.h;
      if (this.sub) { this.sph += this.sub; if (this.sph >= 1) this.sph -= 1; s += seno(this.sph) * this.subN; }
      let g;
      if (this.forma === 'subida') {
        // cresce em curva (o ouvido sente subir por igual) e solta em 30 ms depois do fim
        if (t < this.dur) g = (t / this.dur) ** 2.2;
        else { const r = 1 - (t - this.dur) / this.solta; g = r > 0 ? r * r * (3 - 2 * r) : 0; if (r <= 0) this.acabou = true; }
      } else if (this.palmas) {
        // três estalos (cada um um pico que cai em 3,5 ms) e, depois do terceiro, o rabo curto da sala da mão
        g = 0;
        for (const p of this.palmas) if (t >= p) g = Math.max(g, Math.exp(-(t - p) / (0.0035 * taxa)) * (p ? 0.85 : 1));
        if (t >= this.palmas[2]) { g = Math.max(g, 0.55 * this.a); this.a *= this.c; }
        if (this.a < 1e-5) this.acabou = true;
        if (t < this.sobe) g *= t / this.sobe;
      } else {
        g = this.a;
        if (t < this.sobe) g *= t / this.sobe;
        else if (t >= this.sobe + this.segura) this.a *= this.c;
        if (this.a < 1e-5) this.acabou = true;
      }
      out[ini + k] = s * g * this.v; this.idade++;
      if (this.acabou) { for (let r = k + 1; r < n; r++) out[ini + r] = 0; return; }
    }
  }
}

// ---------------------------------------------------------------- grãos (entulho, estalido de fogos, bolhas)
/** Grãos curtos espalhados no tempo, cada vez mais raros: pedras que rolam, fagulhas, bolhas na água. */
class Graos extends Voz {
  constructor(m, o) {
    super(m, o);
    const taxa = this.taxa;
    this.dur = Math.max(1, (o.dur ?? 1) * taxa); this.d0 = o.dens0 ?? 60; this.d1 = o.dens1 ?? 5;
    this.tipo = o.tipo ?? 'ruido'; this.corte = Math.exp((-2 * Math.PI * (o.corte ?? 2500)) / taxa); this.alta = !!o.alta;
    this.gmin = (o.graoMin ?? 0.004) * taxa; this.gmax = (o.graoMax ?? 0.02) * taxa;
    this.graos = []; this.lp = 0; this.v = (o.vel ?? 0.6) * (o.nivel ?? 0.5);
    this.fim = this.dur + this.gmax + 4;
  }
  gerar(out, ini, n) {
    const taxa = this.taxa;
    for (let k = 0; k < n; k++) {
      const t = this.idade;
      if (t < this.dur && this.graos.length < 8) {
        const x = t / this.dur, dens = this.d0 * (this.d1 / this.d0) ** x;
        if (this.rng.f() < dens / taxa) {
          const len = this.gmin + (this.gmax - this.gmin) * this.rng.f();
          this.graos.push({ t: 0, len, amp: (0.4 + 0.6 * this.rng.f()) * (1 - 0.6 * x), f: 280 + 420 * this.rng.f(), ph: 0 });
        }
      }
      let s = 0;
      for (let j = this.graos.length - 1; j >= 0; j--) {
        const G = this.graos[j];
        const u = G.t / G.len;
        // cada grão nasce e morre numa janela de seno: começa e termina em zero
        const jan = seno(u * 0.5);
        if (this.tipo === 'bolha') { G.ph += (G.f * (1 + 1.4 * u)) / taxa; if (G.ph >= 1) G.ph -= 1; s += seno(G.ph) * jan * G.amp; }
        else s += this.rng.b() * jan * G.amp;
        if (++G.t >= G.len) this.graos.splice(j, 1);
      }
      if (this.tipo !== 'bolha') { this.lp = s + (this.lp - s) * this.corte; s = this.alta ? s - this.lp : this.lp; }
      out[ini + k] = s * this.v; this.idade++;
      if (t > this.fim) { this.acabou = true; for (let r = k + 1; r < n; r++) out[ini + r] = 0; return; }
    }
  }
}

// ---------------------------------------------------------------- FM (brilho mágico)
class Fm extends Voz {
  constructor(m, o) {
    super(m, o);
    const taxa = this.taxa;
    this.f = o.f; this.r = o.razao ?? 3.5; this.i0 = o.indice ?? 2.4; this.i1 = o.indiceFim ?? 0.15; this.ti = Math.max(1, (o.tIndice ?? 0.25) * taxa);
    this.pc = 0; this.pm = 0; this.c = Math.exp(-6.9 / Math.max(1, (o.decai ?? 1.2) * taxa)); this.a = 1;
    this.sobe = Math.max(1, Math.round(0.002 * taxa)); this.v = (o.vel ?? 0.6) * (o.nivel ?? 0.26);
  }
  gerar(out, ini, n) {
    const taxa = this.taxa;
    for (let k = 0; k < n; k++) {
      const t = this.idade, ind = this.i1 + (this.i0 - this.i1) * Math.exp(-t / this.ti);
      this.pm += (this.f * this.r) / taxa; if (this.pm >= 1) this.pm -= 1;
      let p = this.pc + this.f / taxa; if (p >= 1) p -= 1; this.pc = p;
      let q = p + (ind / (2 * Math.PI)) * seno(this.pm); q -= Math.floor(q);
      let g = this.a; if (t < this.sobe) g *= t / this.sobe; else this.a *= this.c;
      out[ini + k] = seno(q) * g * this.v; this.idade++;
      if (this.a < 1e-5) { this.acabou = true; for (let r = k + 1; r < n; r++) out[ini + r] = 0; return; }
    }
  }
}

// ---------------------------------------------------------------- receitas
const P = (Classe, base) => (m, o) => new Classe(m, { ...base, ...o });
const PRESETS = {
  harpa: (m, o) => new Dedilhado(m, { brilho: 0.45, ...o }),
  harpaClara: (m, o) => new Dedilhado(m, { brilho: 0.75, decai: clamp(200 / o.f, 0.45, 2.0), ...o }),
  cordas: P(Cordas, {}),
  tremolo: (m, o) => new Cordas(m, { a: 0.12, r: 0.45, trem: 7.4, tremProf: 0.55, corte: Math.min(3200, 5 * o.f + 700), nivel: 0.45, ...o }),
  staccato: (m, o) => new Cordas(m, { osc: 2, det: [-5, 5], a: 0.004, d: 0.1, s: 0, r: 0.07, corteDe: Math.min(6000, 9 * o.f), corte: 2.2 * o.f, corteTempo: 0.05, q: 0.9, nivel: 0.55, vibProf: 0, ...o }),
  flauta: P(Flauta, {}),
  trompa: P(Trompa, {}),
  trompaBaixa: (m, o) => new Trompa(m, { brilho: 0.55, a: 0.12, nivel: 0.42, ...o }),
  coro: P(Coro, { vogal: 'a' }),
  coroO: P(Coro, { vogal: 'o' }),
  celesta: (m, o) => new Parciais(m, { parc: [[1, 1, 1], [2, 0.28, 0.5], [4, 0.1, 0.25], [6.01, 0.04, 0.15]], decai: 1.6, ...o }),
  sino: (m, o) => new Parciais(m, { parc: m.pesado ? [[0.5, 0.25, 1.4], [1, 1, 1], [2.76, 0.42, 0.45], [5.4, 0.16, 0.22], [8.93, 0.06, 0.15]] : [[1, 1, 1], [2.76, 0.42, 0.45], [5.4, 0.16, 0.22]], decai: 3, nivel: 0.26, ...o }),
  marimba: (m, o) => new Parciais(m, { parc: [[1, 1, 1], [3.93, 0.22, 0.25], [9.2, 0.06, 0.08]], decai: 0.6, nivel: 0.38, ...o }),
  gongo: (m, o) => new Parciais(m, { parc: [[1, 1, 1], [1.48, 0.6, 0.8], [2.03, 0.45, 0.6], [2.71, 0.3, 0.5], [3.6, 0.2, 0.4]], batimento: 0.7, decai: 4.5, ataque: 0.004, nivel: 0.22, ...o }),
  ping: (m, o) => new Parciais(m, { parc: [[1, 1, 1], [2, 0.3, 0.6], [3, 0.12, 0.4]], decai: 0.5, nivel: 0.3, ...o }),
  bloco: (m, o) => new Parciais(m, { parc: [[1, 1, 1], [2.71, 0.35, 0.5]], decai: 0.09, ataque: 0.0006, nivel: 0.45, ...o }),
  baixo: P(Baixo, {}),
  bordao: P(Bordao, {}),
  taiko: (m, o) => new Tom(m, { f0: 135, f1: 58, tQueda: 0.09, decai: 0.95, ruido: [0.35, 900, 0.06], drive: 1.6, ...o }),
  tamborBaixo: (m, o) => new Tom(m, { f0: 96, f1: 50, tQueda: 0.12, decai: 0.6, ruido: [0.2, 500, 0.04], drive: 1.3, ...o }),
  tom: (m, o) => new Tom(m, { f0: 210, f1: 118, tQueda: 0.07, decai: 0.45, ruido: [0.25, 1500, 0.03], nivel: 0.6, ...o }),
  bumbo: (m, o) => new Tom(m, { f0: 150, f1: 46, tQueda: 0.05, decai: 0.45, ruido: [0.15, 3000, 0.01], drive: 1.4, ...o }),
  caixa: (m, o) => [new Ruido(m, { filtro: 'bp', f0: 2100, q: 0.8, decai: 0.22, nivel: 0.55, ...o }), new Tom(m, { f0: 250, f1: 180, tQueda: 0.03, decai: 0.12, nivel: 0.35, ...o, semente: (o.semente || 1) + 7 })],
  aro: (m, o) => new Ruido(m, { filtro: 'bp', f0: 3400, q: 2.2, decai: 0.05, nivel: 0.5, ...o }),
  chimbal: (m, o) => new Ruido(m, { filtro: 'hp', f0: 7600, q: 0.7, decai: 0.06, nivel: 0.35, ...o }),
  prato: (m, o) => [new Ruido(m, { filtro: 'hp', f0: 4600, q: 0.6, decai: 2.4, nivel: 0.42, ...o }), new Parciais(m, { f: 420, parc: [[1, 0.3, 1], [1.47, 0.3, 0.9], [1.81, 0.25, 0.8], [2.54, 0.2, 0.7], [3.27, 0.15, 0.6], [4.13, 0.12, 0.5]], decai: 1.8, nivel: 0.12, ...o, semente: (o.semente || 1) + 3 })],
  pratoSubida: (m, o) => new Ruido(m, { filtro: 'hp', f0: 3000, f1: 6500, q: 0.6, forma: 'subida', nivel: 0.4, ...o }),
  sopro: (m, o) => new Ruido(m, { filtro: 'bp', f0: 500, f1: 1800, q: 1.6, ataque: (o.dur ?? 0.6) * 0.4, decai: (o.dur ?? 0.6) * 0.7, nivel: 0.45, ...o }),
  subida: (m, o) => new Ruido(m, { filtro: 'bp', f0: 260, f1: 4200, q: 2.2, forma: 'subida', nivel: 0.6, ...o }),
  rumor: (m, o) => new Ruido(m, { filtro: 'lp', f0: 170, f1: 120, q: 1.4, ataque: 0.35, segura: (o.dur ?? 1) * 0.5, decai: 1.1, sub: 41, subNivel: 0.5, nivel: 0.9, ...o }),
  estrondo: (m, o) => [new Tom(m, { f0: 80, f1: 33, tQueda: 0.35, decai: 2.2, ruido: [0.55, 380, 0.45], drive: 1.5, nivel: 0.95, ...o }), new Ruido(m, { filtro: 'lp', f0: 260, f1: 110, q: 0.8, ataque: 0.008, decai: 2.8, dur: 2.5, nivel: 0.8, ...o, semente: (o.semente || 1) + 11 })],
  entulho: (m, o) => new Graos(m, { dur: 1.6, dens0: 70, dens1: 4, corte: 2600, graoMin: 0.004, graoMax: 0.022, nivel: 0.55, ...o }),
  pedra: (m, o) => [new Ruido(m, { filtro: 'bp', f0: 950, q: 1.2, decai: 0.13, nivel: 0.6, ...o }), new Tom(m, { f0: 165, f1: 88, tQueda: 0.04, decai: 0.28, nivel: 0.6, ...o, semente: (o.semente || 1) + 5 })],
  agua: (m, o) => [new Ruido(m, { filtro: 'bp', f0: 1600, f1: 650, q: 1.1, ataque: 0.006, decai: 0.28, dur: 0.3, nivel: 0.45, ...o }), new Graos(m, { dur: 0.32, dens0: 45, dens1: 12, tipo: 'bolha', graoMin: 0.018, graoMax: 0.035, nivel: 0.3, ...o, semente: (o.semente || 1) + 9 })],
  estouro: (m, o) => [new Tom(m, { f0: 120, f1: 42, tQueda: 0.05, decai: 0.5, ruido: [0.7, 2600, 0.07], drive: 1.5, nivel: 0.7, ...o }), new Ruido(m, { filtro: 'lp', f0: 3200, f1: 700, q: 0.7, decai: 0.55, dur: 0.5, nivel: 0.35, ...o, semente: (o.semente || 1) + 13 })],
  chiado: (m, o) => new Graos(m, { dur: 1.2, dens0: 130, dens1: 18, corte: 3200, alta: true, graoMin: 0.0012, graoMax: 0.004, nivel: 0.5, ...o }),
  apito: (m, o) => new Tom(m, { f0: 850, f1: 2500, tQueda: 0.3, decai: 0.5, sustenta: 0.45, ataque: 0.04, vib: 0.008, nivel: 0.16, ...o }),
  palma: (m, o) => new Ruido(m, { filtro: 'bp', f0: 1150, q: 1.4, forma: 'palmas', decai: 0.1, nivel: 0.7, ...o }),
  brilho: P(Fm, {}),
};

export const LISTA_INSTRUMENTOS = Object.keys(PRESETS);

/** Cria as vozes de uma nota (um instrumento pode ser feito de duas vozes, como a caixa: pele e esteira). */
export function criarVozes(m, inst, o) {
  const fn = PRESETS[inst];
  if (!fn) return [];
  // um campo indefinido não apaga o valor da receita (o prato tem altura própria; o tambor, a sua)
  const op = { inst };
  for (const k in o) if (o[k] !== undefined) op[k] = o[k];
  const r = fn(m, op);
  return Array.isArray(r) ? r : [r];
}
