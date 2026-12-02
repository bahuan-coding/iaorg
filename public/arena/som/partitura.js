// A partitura da Arena: o tema, as quatro seções, as camadas e as variações que impedem o laço de cansar.
// Pura: devolve notas (parte, instrumento, nota MIDI, duração, intensidade, panorama); quem toca é o motor.
//
// O TEMA (original, escrito para este mapa): ré dórico, 90 batidas por minuto, compasso de quatro.
//   A cabeça: Ré, Lá (sobe a quinta), Si (a sexta maior, a cor do dórico), Lá; Sol, Lá, Si sustentado sobre Sol
//   maior. É o nosso lado: o verde e o ouro. O mesmo desenho em ré frígio (Si bemol, Mi bemol) é o lado deles.
//   Seções de oito compassos: A (exposição), B (a cabeça uma terça acima, mais clara), C (o rio: um pedal em Lá,
//   arpejos que correm e só fragmentos da melodia, o respiro) e D (o retorno: a cabeça invertida e depois inteira,
//   e a cadência do quarto grau maior para o primeiro, a assinatura do dórico).
// AS CAMADAS (verticais, no mesmo compasso, entram e saem sem tranco):
//   calma  — bordão, cordas, harpa, a melodia (flauta, celesta ou harpa clara, revezando a cada volta) e gotas.
//   tensão — o pulso do baixo em 3+3+2, tambores graves, trompas baixas com a vizinha de cima e cordas em trêmulo.
//            Com tropas adversárias ou o Guardião, tudo vira frígio (a segunda menor é a ameaça); com o Guardião,
//            o bordão ganha o trítono. Sem inimigo (o mensageiro correndo), é a mesma camada em dórico: marcha.
//   clímax — taiko, caixa, metais com o tema, cordas em semicolcheias e prato; no Núcleo, coro.
// A VITÓRIA e a TRÉGUA são deixas fechadas (três compassos), em ré maior e em ré mixolídio.

import { grau, misturar, sorteio } from './teoria.js';

export const BPM = 90;
export const PASSOS = 16; // semicolcheias por compasso

const M = (...notas) => notas; // [passo, grau, duração em passos]

export const SECOES = {
  A: {
    nome: 'exposição', acordes: [0, 3, 0, 4, 2, 6, 3, 0],
    melodia: [
      M([0, 0, 6], [6, 4, 2], [8, 5, 4], [12, 4, 4]),
      M([0, 3, 2], [2, 4, 2], [4, 5, 8]),
      M([0, 0, 6], [6, 4, 2], [8, 6, 4], [12, 5, 4]),
      M([0, 4, 2], [2, 3, 2], [4, 4, 8]),
      M([0, 2, 4], [4, 3, 4], [8, 4, 4], [12, 6, 4]),
      M([0, 7, 6], [6, 6, 2], [8, 4, 8]),
      M([0, 3, 4], [4, 5, 4], [8, 4, 4], [12, 3, 4]),
      M([0, 1, 2], [2, 2, 2], [4, 0, 12]),
    ],
  },
  B: {
    nome: 'desenvolvimento', acordes: [2, 6, 3, 4, 2, 1, 3, 4],
    melodia: [
      M([0, 2, 6], [6, 6, 2], [8, 7, 4], [12, 6, 4]),
      M([0, 5, 2], [2, 6, 2], [4, 7, 8]),
      M([0, 3, 6], [6, 7, 2], [8, 8, 4], [12, 7, 4]),
      M([0, 6, 2], [2, 5, 2], [4, 6, 8]),
      M([0, 4, 4], [4, 6, 4], [8, 7, 4], [12, 9, 4]),
      M([0, 8, 6], [6, 7, 2], [8, 5, 8]),
      M([0, 6, 4], [4, 5, 4], [8, 4, 4], [12, 3, 4]),
      M([0, 4, 16]),
    ],
  },
  C: {
    nome: 'o rio', acordes: [0, 1, 2, 1, 0, 6, 3, 4], pedal: 4,
    melodia: [
      M(), M([8, 4, 2], [10, 5, 2], [12, 4, 4]), M(), M([8, 3, 2], [10, 4, 2], [12, 1, 4]),
      M(), M([8, 4, 2], [10, 5, 2], [12, 7, 4]), M(), M([8, 6, 2], [10, 5, 2], [12, 4, 4]),
    ],
  },
  D: {
    nome: 'retorno', acordes: [0, 3, 2, 6, 0, 3, 4, 0],
    melodia: [
      M([0, 7, 6], [6, 4, 2], [8, 5, 4], [12, 4, 4]),
      M([0, 3, 2], [2, 4, 2], [4, 5, 8]),
      M([0, 2, 6], [6, 4, 2], [8, 6, 4], [12, 4, 4]),
      M([0, 3, 2], [2, 4, 2], [4, 1, 8]),
      M([0, 0, 6], [6, 4, 2], [8, 5, 4], [12, 4, 4]),
      M([0, 3, 2], [2, 4, 2], [4, 5, 8]),
      M([0, 6, 4], [4, 5, 4], [8, 4, 4], [12, 1, 4]),
      M([0, 0, 16]),
    ],
  },
  // o respiro: quatro compassos só com o chão (a cada três voltas, depois do rio)
  R: { nome: 'respiro', acordes: [0, 6, 0, 4], pedal: 0, melodia: [M(), M(), M(), M()] },
};

// as deixas do fim: três compassos cada, que tomam o lugar da música
export const DEIXAS = {
  vitoria: {
    modo: 'vitoria',
    compassos: [
      { acorde: 0, melodia: M([0, 0, 6], [6, 4, 2], [8, 5, 4], [12, 4, 4]) },
      { acorde: 3, melodia: M([0, 3, 2], [2, 4, 2], [4, 5, 12]) },
      { acorde: 0, melodia: M([0, 7, 16]), final: true },
    ],
  },
  tregua: {
    modo: 'tregua',
    compassos: [
      { acorde: 0, melodia: M([0, 0, 6], [6, 4, 2], [8, 5, 8]) },
      { acorde: 6, melodia: M([0, 4, 4], [4, 3, 4], [8, 1, 8]) },
      { acorde: 0, melodia: M([0, 1, 16]), final: true }, // termina no segundo grau: sem resolver, sem vencedor
    ],
  },
};

// arpejos da harpa: [passo, índice na pilha de notas do acorde (0 fundamental, 1 terça, 2 quinta, 3 oitava…)]
const ARPEJOS = {
  ondas: [[0, 0], [2, 1], [4, 2], [6, 3], [8, 4], [10, 3], [12, 2], [14, 1]],
  passos: [[0, 0], [3, 2], [6, 3], [8, 4], [11, 3], [14, 2]],
  raro: [[0, 0], [6, 2], [8, 3], [14, 4]],
  subida: [[0, 0], [2, 2], [4, 3], [6, 4], [8, 5], [12, 3]],
  rio: [[0, 0], [1, 2], [2, 3], [3, 4], [4, 5], [5, 4], [6, 3], [7, 2], [8, 1], [9, 2], [10, 3], [11, 4], [12, 3], [13, 2], [14, 1], [15, 2]],
};
const ARPEJOS_DA_SECAO = { A: ['ondas', 'raro', 'passos', 'ondas'], B: ['passos', 'ondas', 'subida', 'passos'], C: ['rio', 'rio', 'passos', 'rio'], D: ['ondas', 'subida', 'ondas', 'passos'], R: ['raro', 'raro', 'raro', 'raro'] };
const pilha = (r, i) => r + [0, 2, 4][i % 3] + 7 * Math.floor(i / 3);

// a melodia da calma reveza o instrumento a cada volta inteira (32 compassos, perto de 85 s)
const MELODIA_DA_VOLTA = [['flauta', 0], ['celesta', 1], ['flauta', 0], ['harpaClara', 0]];

export const PARTES = ['bordao', 'cordas', 'harpa', 'melodia', 'gotas', 'pulso', 'tambores', 'trompasBaixas', 'tremolo', 'taiko', 'caixa', 'metais', 'ostinato', 'prato', 'coro', 'deixa'];
export const CAMADA_DA_PARTE = { bordao: 'calma', cordas: 'calma', harpa: 'calma', melodia: 'calma', gotas: 'calma', pulso: 'tensao', tambores: 'tensao', trompasBaixas: 'tensao', tremolo: 'tensao', taiko: 'climax', caixa: 'climax', metais: 'climax', ostinato: 'climax', prato: 'climax', coro: 'climax', deixa: 'deixa' };

/**
 * O ganho de cada parte a partir das três camadas (0 a 1). As camadas somam: a tensão entra por cima da calma,
 * e o clímax por cima das duas; a melodia da calma sai quando o metal toma o tema.
 */
export function ganhosDasPartes(L) {
  const c = L.calma, t = L.tensao, x = L.climax, d = L.deixa ?? 0, k = 1 - d;
  const mana = L.mana ?? 1; // a mana baixa afina a música: menos camadas (AR-SOM-009)
  return {
    bordao: c * (1 - 0.5 * x) * k,
    cordas: c * (1 - 0.35 * x) * k,
    harpa: c * (1 - 0.4 * x) * (1 - 0.3 * t) * k * (mana < 0.5 ? 0.5 : 1),
    melodia: c * (1 - 0.8 * t) * (1 - x) * k * (mana < 0.25 ? 0 : 1),
    gotas: c * (1 - t) * (1 - x) * k * (mana < 0.5 ? 0 : 1),
    pulso: t * (1 - 0.3 * x) * k,
    tambores: t * (1 - 0.6 * x) * k,
    trompasBaixas: t * (1 - x) * k,
    tremolo: t * (1 - 0.5 * x) * k,
    taiko: x * k, caixa: x * k, metais: x * k, ostinato: x * k, prato: x * k,
    coro: x * (L.coro ?? 0) * k,
    deixa: d,
  };
}

/** O que muda de uma volta para outra: nenhuma combinação se repete em menos de 420 voltas (perto de dez horas). */
export function variacaoDaVolta(ciclo) {
  const [inst, oit] = MELODIA_DA_VOLTA[ciclo % 4];
  return {
    inst, oit,
    arpejo: (s) => ARPEJOS_DA_SECAO[s][(ciclo + 'ABCDR'.indexOf(s)) % 4],
    melodiaEm: { A: ciclo % 5 !== 3, B: ciclo % 4 !== 2, C: ciclo % 2 === 0, D: true, R: false },
    troca: { A4: [1, 3, 5].includes(ciclo % 7), B6: [2, 3, 6].includes(ciclo % 7), D3: [4, 5, 6].includes(ciclo % 7) },
    respiro: ciclo % 3 === 2,
  };
}

/** A ordem das seções de uma volta: A B C D, e o respiro depois do rio a cada três voltas. */
const ordemDaVolta = (ciclo) => (variacaoDaVolta(ciclo).respiro ? ['A', 'B', 'C', 'R', 'D'] : ['A', 'B', 'C', 'D']);

export class Partitura {
  constructor(semente = 1) {
    this.semente = semente >>> 0;
    this.ciclo = 0; this.iSecao = 0; this.compasso = 0; this.passo = 0; this.compassoAbs = 0;
    this.deixa = null; // { nome, compasso }
    this.corDoBordao = null;
  }
  get secao() { return ordemDaVolta(this.ciclo)[this.iSecao]; }
  /** O acorde (grau da fundamental) do compasso atual, com as trocas da volta. */
  acordeAgora() {
    if (this.deixa) return DEIXAS[this.deixa.nome].compassos[Math.min(this.deixa.compasso, 2)].acorde;
    const s = this.secao, v = variacaoDaVolta(this.ciclo);
    let r = SECOES[s].acordes[this.compasso];
    if (s === 'A' && this.compasso === 3 && v.troca.A4) r = 1;
    if (s === 'B' && this.compasso === 5 && v.troca.B6) r = 6;
    if (s === 'D' && this.compasso === 2 && v.troca.D3) r = 0;
    return r;
  }
  /** Pula para o começo de uma seção (a batida do clímax corta o compasso: o estrondo cobre a emenda). */
  entrar(secao) {
    const ordem = ordemDaVolta(this.ciclo), i = ordem.indexOf(secao);
    this.iSecao = i >= 0 ? i : 0; this.compasso = 0; this.passo = 0; this.deixa = null;
  }
  iniciarDeixa(nome) { if (DEIXAS[nome]) { this.deixa = { nome, compasso: 0 }; this.passo = 0; } }
  avancar() {
    this.passo++;
    if (this.passo < PASSOS) return;
    this.passo = 0; this.compassoAbs++;
    if (this.deixa) {
      this.deixa.compasso++;
      // a deixa toca três compassos e o acorde final ainda soa por dois; depois volta a calma, no rio
      if (this.deixa.compasso >= 5) { this.deixa = null; this.entrar('C'); }
      return;
    }
    this.compasso++;
    const ordem = ordemDaVolta(this.ciclo);
    if (this.compasso >= SECOES[ordem[this.iSecao]].acordes.length) {
      this.compasso = 0; this.iSecao++;
      if (this.iSecao >= ordem.length) { this.iSecao = 0; this.ciclo++; }
    }
  }

  /**
   * As notas deste passo. `ctx`: { modo, cor, noite, ganhos (de ganhosDasPartes), compassoDoClimax }.
   * Só compõe as partes que soam (ganho acima de 1%): a parte calada não gasta nada.
   */
  notas(ctx) {
    const notas = [], p = this.passo, g = ctx.ganhos, soa = (parte) => (g[parte] ?? 0) > 0.01;
    const modo = this.deixa ? DEIXAS[this.deixa.nome].modo : ctx.modo;
    const nt = (gr, oit = 0) => grau(modo, gr, oit);
    const r = this.acordeAgora();
    const passoS = 60 / BPM / 4;
    const s = this.deixa ? null : this.secao;
    const v = variacaoDaVolta(this.ciclo);
    const rnd = sorteio(misturar(this.semente, this.compassoAbs, p));
    const hum = () => rnd() * 0.008; // até 8 ms de atraso: a mão de quem toca (nunca antes da hora)
    const add = (parte, inst, midi, durPassos, vel, o = {}) => notas.push({ parte, inst, midi, dur: durPassos * passoS, vel: Math.max(0, Math.min(1, vel * (0.93 + 0.14 * rnd()))), atraso: o.atraso ?? 0, pan: o.pan ?? 0, envio: o.envio, op: o.op });

    if (this.deixa) { this.notasDaDeixa(add, nt, r, p); return notas; }

    const pedal = SECOES[s].pedal;
    const ultimoDaFrase = this.compasso % 4 === 3;

    // ---- calma
    // o bordão renova a cada quatro compassos, ou logo no compasso em que a cor muda (o Guardião chega ou sai)
    if (soa('bordao') && p === 0 && (this.compasso % 4 === 0 || (ctx.cor ?? null) !== this.corDoBordao)) {
      this.corDoBordao = ctx.cor ?? null;
      const raiz = pedal ?? 0;
      // com o Guardião, a terceira voz do bordão sai da oitava e vai ao trítono, por baixo de tudo
      add('bordao', 'bordao', nt(raiz, -2), PASSOS * 4 + 6, 0.7, { op: ctx.cor === 'guardiao' ? { f2rel: Math.SQRT2 } : undefined });
    }
    if (soa('cordas') && p === 0) {
      const voz = [r, r + 4, r + 9, r + (this.compasso % 2 ? 11 : 8)];
      // de noite as cordas fecham o filtro (a mesma harmonia, mais escura)
      voz.forEach((d, i) => { const m = nt(d, -1); add('cordas', 'cordas', m, PASSOS + 2, 0.55, { pan: i % 2 ? 0.35 : -0.35, op: ctx.noite ? { corte: Math.min(1300, 2.2 * 440 * 2 ** ((m - 69) / 12) + 300) } : undefined }); });
    }
    if (soa('harpa')) {
      const padrao = ARPEJOS[v.arpejo(s)];
      for (const [ps, idx] of padrao) if (ps === p) {
        const d = pilha(pedal != null && idx === 0 ? pedal - 7 : r, idx);
        add('harpa', 'harpa', nt(d, -1), 6, s === 'C' ? 0.42 : 0.55 - 0.04 * idx, { atraso: hum(), pan: -0.45 + 0.12 * idx, op: ctx.noite ? { brilho: 0.22 } : undefined });
      }
    }
    if (soa('melodia') && v.melodiaEm[s]) {
      const [inst, oit] = ctx.noite ? ['flauta', 0] : [v.inst, v.oit];
      for (const [ps, d, dur] of SECOES[s].melodia[this.compasso] || []) if (ps === p) {
        // ornamento: nas notas longas, de vez em quando, a vizinha de cima na hora e a nota um instante depois
        const orna = dur >= 8 && inst === 'flauta' && rnd() < 0.3;
        if (orna) add('melodia', inst, nt(d + 1, oit), 0.35, 0.35, { pan: 0.15 });
        add('melodia', inst, nt(d, oit), dur, 0.62, { atraso: orna ? 0.06 : hum(), pan: 0.15 });
      }
    }
    if (soa('gotas') && p % 2 === 0) {
      const gr = sorteio(misturar(this.semente, 'gota', this.compassoAbs));
      const n = gr.int(3), pos = [gr.int(8) * 2, gr.int(8) * 2];
      // de dia, gotas de celesta; de noite, sinos graves e longe
      for (let k = 0; k < n; k++) if (pos[k] === p) add('gotas', ctx.noite ? 'sino' : 'celesta', nt(pilha(r, 3 + gr.int(4)), ctx.noite ? -1 : 0), 4, 0.28 + 0.12 * gr(), { pan: gr() * 1.4 - 0.7, envio: ctx.noite ? 0.6 : 0.45 });
    }

    // ---- tensão
    if (soa('pulso') && p % 2 === 0) {
      const raiz = pedal ?? r, acento = p === 0 || p === 6 || p === 12;
      const d = p === 14 ? raiz + 1 : raiz; // a última colcheia sobe à vizinha: no frígio, a segunda menor
      add('pulso', 'baixo', nt(d, raiz >= 4 ? -3 : -2), 2, acento ? 0.92 : 0.55, { pan: -0.05 });
    }
    if (soa('tambores')) {
      const pesado = ctx.cor === 'guardiao';
      const T = [[0, pesado ? 'taiko' : 'tamborBaixo', 0.85], [6, 'tamborBaixo', 0.6], [10, 'tom', 0.4], [12, pesado ? 'taiko' : 'tamborBaixo', 0.75], [14, 'tom', 0.35]];
      for (const [ps, inst, vel] of T) if (ps === p) add('tambores', inst, 0, 4, vel * (ultimoDaFrase && ps >= 10 ? 1.2 : 1), { pan: inst === 'tom' ? 0.25 : -0.1, envio: 0.18 });
      if (ultimoDaFrase && p === 15) add('tambores', 'tom', 0, 2, 0.4, { pan: 0.3 });
    }
    if (soa('trompasBaixas') && this.compasso % 2 === 0) {
      const raiz = pedal ?? r;
      if (p === 0) add('trompasBaixas', 'trompaBaixa', nt(raiz, -1), 12, 0.6, { pan: 0.1 });
      if (p === 12) add('trompasBaixas', 'trompaBaixa', nt(raiz + 1, -1), 2, 0.5, { pan: 0.1 });
      if (p === 14) add('trompasBaixas', 'trompaBaixa', nt(raiz, -1), 6, 0.55, { pan: 0.1 });
    }
    if (soa('tremolo') && p === 0) {
      for (const [d, pan] of [[r, -0.4], [r + 4, 0.4], [r + 7, 0]]) add('tremolo', 'tremolo', nt(d, -1), PASSOS, 0.5, { pan });
    }

    // ---- clímax
    if (soa('taiko')) {
      const T = [[0, 1], [3, 0.45], [6, 0.85], [9, 0.45], [12, 0.95], [14, 0.55]];
      for (const [ps, vel] of T) if (ps === p) add('taiko', 'taiko', 0, 4, vel, { pan: ps % 2 ? 0.2 : -0.15, envio: 0.2 });
    }
    if (soa('caixa')) {
      if (p === 4 || p === 12) add('caixa', 'caixa', 0, 2, 0.6, { pan: 0.1, envio: 0.15 });
      if (ultimoDaFrase && p >= 8) add('caixa', 'caixa', 0, 1, 0.25 + 0.06 * (p - 8), { pan: 0.1, envio: 0.15 }); // o rufo que leva à frase seguinte
    }
    if (soa('metais')) {
      const mel = SECOES[s].melodia[this.compasso] || [];
      if (mel.length && s !== 'C') {
        for (const [ps, d, dur] of mel) if (ps === p) { add('metais', 'trompa', nt(d, 0), dur, 0.75, { pan: 0.12 }); add('metais', 'trompa', nt(d, -1), dur, 0.6, { pan: -0.12 }); }
      } else if (p === 0) {
        add('metais', 'trompa', nt(r + 7, -1), PASSOS, 0.6, { pan: 0.12 }); add('metais', 'trompa', nt(r + 4, -1), PASSOS, 0.5, { pan: -0.12 });
      }
    }
    if (soa('ostinato')) {
      const raiz = pedal != null ? pedal : r, fig = [0, 0, 4, 0, 7, 0, 4, 0];
      add('ostinato', 'staccato', nt(raiz + fig[p % 8], -1), 1, p % 4 === 0 ? 0.75 : 0.45, { pan: p % 2 ? 0.3 : -0.3 });
    }
    if (soa('prato') && p === 0 && this.compasso % 4 === 0) add('prato', 'prato', 0, 8, 0.55, { pan: 0.2, envio: 0.25 });
    if (soa('coro') && p === 0) {
      for (const [d, pan] of [[r, -0.3], [r + 4, 0.3], [r + 7, -0.1], [r + 9, 0.1]]) add('coro', 'coro', nt(d, -1), PASSOS + 2, 0.55, { pan, envio: 0.4 });
    }
    return notas;
  }

  notasDaDeixa(add, nt, r, p) {
    const D = DEIXAS[this.deixa.nome], c = this.deixa.compasso;
    const vit = this.deixa.nome === 'vitoria';
    if (c >= 3) return; // os dois compassos depois: só o acorde final soando
    const cp = D.compassos[c];
    for (const [ps, d, dur] of cp.melodia) if (ps === p) {
      if (vit) { add('deixa', 'trompa', nt(d, 0), dur, 0.8, { pan: 0.1 }); add('deixa', 'trompa', nt(d, -1), dur, 0.65, { pan: -0.1 }); }
      else add('deixa', 'flauta', nt(d, 0), dur, 0.55, { pan: 0.1 });
    }
    if (p === 0) {
      const longa = cp.final ? PASSOS * 3 : PASSOS + 2;
      for (const [d, pan] of [[r, -0.35], [r + 4, 0.35], [r + 9, -0.1], [r + 7, 0.1]]) add('deixa', 'cordas', nt(d, -1), longa, vit ? 0.6 : 0.45, { pan });
      add('deixa', 'bordao', nt(r, -2), longa + 4, 0.6);
      if (vit) {
        for (const [d, pan] of [[r, -0.3], [r + 4, 0.3], [r + 7, 0]]) add('deixa', 'coro', nt(d, -1), longa, 0.55, { pan, envio: 0.45 });
        add('deixa', 'prato', 0, 8, cp.final ? 0.6 : 0.5, { pan: 0.2, envio: 0.3 });
      }
    }
    if (vit && (p === 0 || (!cp.final && (p === 6 || p === 12)))) add('deixa', 'taiko', 0, 4, p === 0 ? 1 : 0.7, { pan: -0.1, envio: 0.2 });
    if (!vit && p % 4 === 0 && !cp.final) add('deixa', 'harpa', nt(pilha(r, p / 4), -1), 6, 0.4, { pan: -0.4 });
    if (vit && !cp.final && p % 2 === 0) add('deixa', 'harpa', nt(pilha(r, (p / 2) % 6), 0), 4, 0.4, { pan: -0.45 });
  }
}
