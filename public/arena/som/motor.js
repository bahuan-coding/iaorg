// O motor de áudio da Arena: a partitura (partitura.js) e os sons dos lances (lances.js) viram vozes
// (instrumentos.js), que se somam em dois barramentos (música e efeitos), passam pela sala, pela cola e pelo
// limitador. Puro: nenhum objeto de navegador, nenhum relógio escondido. Roda igual no AudioWorklet
// (processador.js) e no Node (scripts/som-render.mjs): a mesma lista de lances dá o mesmo som, amostra por amostra,
// em qualquer tamanho de bloco.
//
//   const m = new Motor({ taxa: 48000, qualidade: 'leve' })
//   m.lance(lance, { pan, perto, contexto: { falhas, guardioes }, quando })   // quando: segundos (sem ele, agora)
//   m.prequeda({ tipo: 'torre' | 'nucleo', id, lado }), m.queda(...)        // o aviso e a queda que a tela mostra
//   m.contexto({ falhas, guardioes, noite, mana, pausa, corte })             // corte: a cena mudou (vídeo, reinício)
//   m.processar(L, R)                                                          // enche os dois canais
//
// Nada aqui lança erro para fora: um lance estranho vira nada, e o erro só conta em `erros`.

import { Sala, Compressor, Limitador, PassaAlta } from './dsp.js';
import { criarVozes } from './instrumentos.js';
import { Partitura, PARTES, ganhosDasPartes, BPM, PASSOS } from './partitura.js';
import { SONS, MOMENTOS, DEPOIS } from './lances.js';
import { hz, grau, misturar } from './teoria.js';

const BLOCO = 128;
// envio à sala de cada parte da música (o que fica longe e o que fica perto)
const ENVIO = { bordao: 0.25, cordas: 0.35, harpa: 0.3, melodia: 0.3, gotas: 0.45, pulso: 0.08, tambores: 0.15, trompasBaixas: 0.22, tremolo: 0.25, taiko: 0.18, caixa: 0.14, metais: 0.25, ostinato: 0.15, prato: 0.25, coro: 0.4, deixa: 0.3 };
// nível de cada parte na mistura (dB), medido parte a parte (BS.1770, sozinha): a calma soma perto de -27 LUFS,
// a tensão leva a -23 e o clímax a -19 antes da masterização. Os efeitos raros chegam 6 a 8 dB acima da música.
const NIVEL = { bordao: -12.5, cordas: -21.5, harpa: -11, melodia: -11.8, gotas: -11, pulso: -7.7, tambores: -6.6, trompasBaixas: -9, tremolo: -12.1, taiko: -4, caixa: -1, metais: -5.9, ostinato: -2, prato: -9.5, coro: -12, deixa: 0 };
// a deixa (vitória, trégua) mistura instrumentos: cada um usa o nível da parte que o toca na música, e 2 dB a mais
const DEIXA_COMO = { trompa: 'metais', coro: 'coro', cordas: 'cordas', bordao: 'bordao', taiko: 'taiko', prato: 'prato', harpa: 'harpa', flauta: 'melodia' };
const nivelDa = (parte, inst) => (parte === 'deixa' ? (NIVEL[DEIXA_COMO[inst]] ?? -8) + 2 : NIVEL[parte] ?? -8);
const NIVEL_EFEITOS = { 0: -12, 1: -7, 2: -3 }; // os frequentes quase não se ouvem; os raros chegam por cima
const PISO = { 0: 0.12, 1: 0.3, 2: 0.55 }; // fora da tela soa baixo, mas o raro nunca some
const db = (x) => 10 ** (x / 20);
const FAIXA = { cheia: 1, meia: 0.6, baixa: 0.3, vazia: 0 };

export class Motor {
  constructor(op = {}) {
    this.taxa = op.taxa || 48000;
    this.pesado = op.qualidade === 'pesado';
    this.semente = (op.semente ?? 1) >>> 0;
    this.limitar = op.limitador !== false;
    this.mestre = op.mestre ?? 1;
    this.reduzido = !!op.reduzido;
    this.quedas = op.quedas !== false; // a página avisa as quedas (aoPreQueda/aoQueda): o lance da torre só muda o estado
    this.registrar = op.registro !== false;
    this.musica = op.musica !== false; // sem música: só os sons dos lances (as prévias de cada som)
    this.espiar = typeof op.espiar === 'function' ? op.espiar : null; // medida: cada voz que entra e sai, cada rampa
    this.t = 0;
    this.vozes = []; this.fila = []; this.ordem = 0;
    this.teto = this.pesado ? 72 : 48; // vozes ao mesmo tempo (o raro passa 24 acima disso)
    this.part = new Partitura(this.semente);
    this.passoA = Math.round((this.taxa * 60) / BPM / 4);
    this.proxPasso = Math.round(0.05 * this.taxa); // um instante de folga antes do primeiro passo
    this.est = { falhas: 0, guardioes: 0, marchaAte: -1, climaxAte: -1, climax: 0, coro: 0, fim: null, pausa: false, noite: false, mana: 1, deixa: 0, subidaAte: -1 };
    this.modo = 'nos'; this.cor = null;
    this.ganho = {}; for (const p of PARTES) this.ganho[p] = { de: 0, para: 0, t0: 0, t1: 0 };
    this.pendente = null;
    this.buf = new Float32Array(BLOCO); this.gbuf = new Float64Array(BLOCO); // o ganho em precisão dupla: o mesmo valor por qualquer caminho
    this.mL = new Float32Array(BLOCO); this.mR = new Float32Array(BLOCO); this.fL = new Float32Array(BLOCO); this.fR = new Float32Array(BLOCO); this.rv = new Float32Array(BLOCO);
    this.sala = new Sala(this.taxa, { pesado: this.pesado, tempo: 2.3 });
    this.cola = new Compressor(this.taxa, { limiar: -22, razao: 2, joelho: 8 });
    this.lim = new Limitador(this.taxa, { teto: op.teto ?? -1.5 });
    this.hpL = new PassaAlta(25, this.taxa); this.hpR = new PassaAlta(25, this.taxa);
    this.duck = 1; this.duckAlvo = 1; this.duckAte = -1; this.duckNivel = 1;
    this.cA = 1 - Math.exp(-1 / (0.03 * this.taxa)); this.cR = 1 - Math.exp(-1 / (0.5 * this.taxa));
    this.ultimo = {};
    this.registro = []; this.erros = 0;
    this.contas = { vozes: 0, cortadas: [0, 0, 0], roubadas: 0, picoVozes: 0 };
    this.reavaliar(true);
  }

  get segundos() { return this.t / this.taxa; }
  anotar(o) { if (this.registrar) { this.registro.push({ t: +(this.t / this.taxa).toFixed(4), ...o }); if (this.registro.length > 20000) this.registro.splice(0, 10000); } }
  /** `interno`: o que o próprio motor marcou para depois (a batida da torre, os fogos); o corte de cena o desfaz. */
  agendar(em, fn, interno = false) {
    const ev = { em: Math.max(this.t, Math.round(em)), ordem: this.ordem++, fn, interno };
    let i = this.fila.length; while (i > 0 && (this.fila[i - 1].em > ev.em)) i--;
    this.fila.splice(i, 0, ev);
  }
  quando(o) { return o && o.quando != null && Number.isFinite(+o.quando) ? Math.round(+o.quando * this.taxa) : this.t; }

  // ------------------------------------------------------------ entradas
  lance(l, o = {}) {
    try {
      if (!l || typeof l !== 'object' || typeof l.tipo !== 'string') return;
      const em = this.quando(o);
      if (em > this.t) this.agendar(em, () => this._lance(l, o)); else this._lance(l, o);
    } catch { this.erros++; }
  }
  prequeda(q, o = {}) { try { const em = this.quando(o); if (em > this.t) this.agendar(em, () => this._prequeda(q, o)); else this._prequeda(q, o); } catch { this.erros++; } }
  queda(q, o = {}) { try { const em = this.quando(o); if (em > this.t) this.agendar(em, () => this._queda(q, o)); else this._queda(q, o); } catch { this.erros++; } }
  contexto(c, o = {}) { try { const em = this.quando(o); if (em > this.t) this.agendar(em, () => this._contexto(c)); else this._contexto(c); } catch { this.erros++; } }

  _contexto(c) {
    if (!c || typeof c !== 'object') return;
    const e = this.est;
    if (c.corte) {
      // a cena mudou: o que estava marcado para depois (fogos, a batida) e o rabo dos efeitos não atravessam o corte
      e.climaxAte = -1; e.marchaAte = -1; e.subidaAte = -1; e.coro = 0; if (c.fim === undefined) e.fim = null;
      this.fila = this.fila.filter((ev) => !ev.interno);
      const n = Math.round(0.12 * this.taxa);
      for (const v of this.vozes) if (v.bus === 1) { if (v.t0 > this.t) v.acabou = true; else if (v.fade < 0) v.roubar(n); }
      this.duckAte = -1;
    }
    if (Number.isFinite(+c.falhas)) e.falhas = Math.max(0, +c.falhas);
    if (Number.isFinite(+c.guardioes)) e.guardioes = Math.max(0, +c.guardioes);
    if (typeof c.noite === 'boolean') e.noite = c.noite;
    if (c.mana != null) e.mana = typeof c.mana === 'string' ? (FAIXA[c.mana] ?? 1) : Math.max(0, Math.min(1, +c.mana || 0));
    if (typeof c.pausa === 'boolean') e.pausa = c.pausa;
    if (c.fim !== undefined) e.fim = c.fim;
    this.anotar({ ev: 'contexto', falhas: e.falhas, guardioes: e.guardioes, corte: !!c.corte });
    this.reavaliar(false, !!c.corte);
  }

  _lance(l, o) {
    const e = this.est, tipo = l.tipo;
    // o estado da partida: a contagem certa vem do retrato (contexto); sem ele, a conta pelos próprios lances
    const c = o.contexto;
    if (c && Number.isFinite(+c.falhas)) e.falhas = Math.max(0, +c.falhas);
    else if (tipo === 'adversarias_surgem') e.falhas++;
    else if (tipo === 'adversarias_abatidas') e.falhas = Math.max(0, e.falhas - 1);
    if (c && Number.isFinite(+c.guardioes)) e.guardioes = Math.max(0, +c.guardioes);
    else if (tipo === 'guardiao_surge' && !l.espera) e.guardioes++;
    else if (tipo === 'guardiao_vencido') e.guardioes = Math.max(0, e.guardioes - 1);
    if (tipo === 'noite' || tipo === 'dia') e.noite = tipo === 'noite';
    if (tipo === 'mana') e.mana = FAIXA[l.faixa] ?? (Number.isFinite(+l.fracao) ? +l.fracao : e.mana);
    if (tipo === 'pausa') e.pausa = l.fase === 'abre';
    if (tipo === 'partida_fim') e.fim = l.resultado || l.fim || 'vitoria';
    if (tipo === 'nucleo_cai' && l.fim) e.fim = l.fim;

    // momentos com hora própria na tela
    const agora = this.t, taxa = this.taxa;
    if (tipo === 'guardiao_vencido') {
      const d = this.reduzido || o.reduzido ? DEPOIS.desmoronaSemCameraLenta : DEPOIS.desmoronaComCameraLenta;
      e.subidaAte = agora + d * taxa; this.abaixar(0.55, d);
      this.agendar(agora + d * taxa, () => this.momento('guardiao_desmorona', o, () => this.impacto(0.8, 2, 'B')), true);
    }
    if (tipo === 'mensageiro' && l.ok && !l.volta) {
      e.marchaAte = agora + DEPOIS.chegadaDoMensageiro * taxa;
      this.agendar(e.marchaAte, () => this.momento('fogos', { ...o, pan: 0 }, () => this.impacto(0.75, 3, 'A')), true);
    }
    if (tipo === 'suprema') this.impacto(0.85, 3, 'A');
    if (tipo === 'partida_fim' && e.fim === 'tregua') this.agendarDeixa('tregua');
    if (!this.quedas && (tipo === 'torre_cai' || tipo === 'nucleo_cai')) {
      // sem os avisos da tela: racha agora e bate 1,85 s depois
      this._queda({ tipo: tipo === 'torre_cai' ? 'torre' : 'nucleo', id: l.torre, lado: l.lado }, o);
    }
    this.reavaliar(false);
    this.tocarLance(l, o);
  }

  _prequeda(q, o) {
    if (!q || (q.tipo !== 'torre' && q.tipo !== 'nucleo')) return;
    // a subida termina na batida: na torre, aviso (1,5 s) + tombo (1,85 s); no Núcleo, só o aviso
    const dur = q.tipo === 'torre' ? DEPOIS.avisoDaQueda + DEPOIS.batidaDaTorre : DEPOIS.avisoDaQueda;
    this.est.subidaAte = this.t + dur * this.taxa;
    this.abaixar(0.7, dur);
    this.tocar(MOMENTOS.subida(dur), { ...o, prioridade: 2, nome: `subida_${q.tipo}` });
    this.anotar({ ev: 'prequeda', alvo: q.tipo, id: q.id });
  }

  _queda(q, o) {
    if (!q || (q.tipo !== 'torre' && q.tipo !== 'nucleo')) return;
    this.anotar({ ev: 'queda', alvo: q.tipo, id: q.id });
    if (q.tipo === 'torre') {
      this.momento('torre_racha', o);
      if (this.est.subidaAte < this.t) { this.est.subidaAte = this.t + DEPOIS.batidaDaTorre * this.taxa; this.tocar(MOMENTOS.subida(DEPOIS.batidaDaTorre), { ...o, prioridade: 2, nome: 'subida_torre' }); }
      this.agendar(this.t + DEPOIS.batidaDaTorre * this.taxa, () => this.momento('torre_batida', o, () => this.impacto(0.9, 4, 'D')), true);
    } else {
      this.momento('nucleo_batida', o, () => {
        if (this.est.fim === 'vitoria' || !this.est.fim) { this.est.fim = 'vitoria'; this.iniciarDeixa('vitoria'); } else this.impacto(1, 4, 'D', 1);
      });
      this.agendar(this.t + DEPOIS.fogosDoNucleo * this.taxa, () => this.momento('fogos', { ...o, pan: 0, perto: 0.8 }), true);
    }
  }

  /** Toca um momento (MOMENTOS) e, se houver, muda a música no mesmo instante. */
  momento(nome, o, depois) {
    this.anotar({ ev: 'momento', nome });
    this.tocar(MOMENTOS[nome](), { ...o, prioridade: 2, nome });
    this.abaixar(0.6, 1.4);
    if (depois) depois();
  }

  /**
   * A batida: o clímax entra no mesmo instante e o compasso recomeça ali (o estrondo cobre a emenda), na seção
   * pedida. `compassos`: quanto tempo o clímax fica antes de voltar ao estado da partida.
   */
  impacto(nivel, compassos, secao, coro = 0) {
    const e = this.est;
    e.climax = Math.max(nivel, this.t < e.climaxAte ? e.climax : 0);
    e.climaxAte = Math.max(e.climaxAte, this.t + compassos * PASSOS * this.passoA);
    e.coro = Math.max(coro, this.t < e.climaxAte ? e.coro : 0);
    e.subidaAte = -1;
    this.part.entrar(secao);
    this.soltarMusica(0.15);
    this.proxPasso = this.t;
    this.anotar({ ev: 'impacto', nivel, secao });
    this.reavaliar(true);
  }

  iniciarDeixa(nome) {
    const e = this.est; e.deixa = 1; e.climaxAte = -1; e.subidaAte = -1;
    this.part.iniciarDeixa(nome);
    this.soltarMusica(0.12);
    this.proxPasso = this.t;
    this.anotar({ ev: 'deixa', nome });
    this.reavaliar(true);
  }
  agendarDeixa(nome) {
    // a trégua entra no começo do compasso seguinte (sem queda nenhuma para marcar a hora)
    const faltam = (PASSOS - this.part.passo) % PASSOS;
    this.agendar(this.proxPasso + faltam * this.passoA, () => this.iniciarDeixa(nome), true);
  }

  /** As notas longas da música soltam em `seg` segundos (o corte de seção não deixa acorde velho por baixo). */
  soltarMusica(seg) {
    const n = Math.max(8, Math.round(seg * this.taxa));
    for (const v of this.vozes) if (v.bus === 0 && v.fade < 0) v.roubar(n);
  }
  abaixar(nivel, seg) { this.duckNivel = Math.min(this.t < this.duckAte ? this.duckNivel : 1, nivel); this.duckAte = Math.max(this.duckAte, this.t + seg * this.taxa); }

  // ------------------------------------------------------------ o estado vira camadas
  camadas() {
    const e = this.est, agora = this.t;
    let tensao = 0, modo = 'nos', cor = null;
    if (e.guardioes > 0) { tensao = 1; modo = 'deles'; cor = 'guardiao'; }
    else if (e.falhas > 0) { tensao = Math.min(1, 0.45 + 0.2 * e.falhas); modo = 'deles'; }
    else if (agora < e.marchaAte) tensao = 0.55;
    const climax = agora < e.climaxAte ? e.climax : 0;
    if (climax > 0) modo = 'nos';
    const deixa = this.part.deixa ? 1 : 0; e.deixa = deixa;
    return { calma: 1, tensao, climax, coro: e.coro, mana: e.mana, pausa: e.pausa, deixa, modo, cor };
  }

  /** Recalcula os alvos. `imediato`: na batida, tudo muda já (10 ms); senão, espera o tempo ou o compasso. */
  reavaliar(imediato, rapido = false) {
    const L = this.camadas(), g = ganhosDasPartes(L);
    if (L.pausa) for (const p of PARTES) if (p !== 'bordao' && p !== 'cordas') g[p] = 0;
    this.pendente = { g, modo: L.modo, cor: L.cor, L, rapido: rapido || !!this.pendente?.rapido };
    if (imediato) this.aplicarPendente(true, true, true);
  }

  /**
   * Leva os ganhos aos alvos: o que sobe entra no próximo tempo (rampa de um tempo); o que desce sai no próximo
   * compasso (rampa de um compasso). No corte de cena (`rapido`), os dois no próximo tempo. Na batida, já.
   */
  aplicarPendente(noTempo, noCompasso, imediato = false) {
    const P = this.pendente; if (!P) return;
    const agora = this.t, batida = 4 * this.passoA;
    let resta = false, mudou = false;
    for (const p of PARTES) {
      const G = this.ganho[p], atual = this.valorGanho(G, agora), alvo = P.g[p];
      if (Math.abs(alvo - G.para) < 1e-4) continue;
      mudou = true;
      const sobe = alvo > atual;
      if (imediato || (sobe && noTempo)) { G.de = atual; G.para = alvo; G.t0 = agora; G.t1 = agora + (imediato ? Math.round(0.01 * this.taxa) : batida); }
      else if (!sobe && (noCompasso || (P.rapido && noTempo))) { G.de = atual; G.para = alvo; G.t0 = agora; G.t1 = agora + (P.rapido ? batida : 4 * batida); }
      else { resta = true; continue; }
      this.espiar?.({ tipo: 'rampa', t: agora, fim: G.t1, parte: p, de: G.de, para: G.para });
    }
    if (imediato || noCompasso || (P.rapido && noTempo)) {
      if (P.modo !== this.modo || P.cor !== this.cor) this.anotar({ ev: 'modo', modo: P.modo, cor: P.cor });
      // a cor mudou: o bordão antigo sai devagar (o novo, com ou sem o trítono, entra neste compasso)
      if (P.cor !== this.cor) for (const v of this.vozes) if (v.parte === 'bordao' && v.fade < 0) v.roubar(Math.round(0.8 * this.taxa));
      this.modo = P.modo; this.cor = P.cor;
    } else if (P.modo !== this.modo || P.cor !== this.cor) resta = true;
    if (!resta) { if (mudou || imediato) this.anotar({ ev: 'camadas', calma: +P.L.calma.toFixed(2), tensao: +P.L.tensao.toFixed(2), climax: +P.L.climax.toFixed(2), deixa: P.L.deixa, imediato }); this.pendente = null; }
  }
  valorGanho(G, t) {
    if (t >= G.t1) return G.para;
    if (t <= G.t0) return G.de;
    // a rampa em curva suave: parte e chega com inclinação zero (a quina de uma rampa reta de 10 ms se ouve)
    const u = (t - G.t0) / (G.t1 - G.t0);
    return G.de + (G.para - G.de) * u * u * (3 - 2 * u);
  }

  // ------------------------------------------------------------ a música, passo a passo
  passo() {
    const P = this.part, e = this.est;
    // o clímax e a marcha acabam sozinhos: confere a cada passo
    if ((e.climaxAte > 0 && this.t >= e.climaxAte && e.climax > 0) || (e.marchaAte > 0 && this.t >= e.marchaAte)) {
      if (this.t >= e.climaxAte) e.climax = 0, e.coro = 0;
      if (this.t >= e.marchaAte) e.marchaAte = -1;
      this.reavaliar(false);
    }
    if (this.pendente) this.aplicarPendente(P.passo % 4 === 0, P.passo === 0);
    const ganhos = {};
    for (const p of PARTES) ganhos[p] = Math.max(this.ganho[p].para, this.valorGanho(this.ganho[p], this.t));
    // na subida para a batida, a melodia, a harpa e os tambores dão lugar ao fôlego (o vazio antes do estrondo)
    if (this.t < e.subidaAte) { ganhos.melodia = 0; ganhos.gotas = 0; ganhos.harpa = 0; ganhos.tambores = 0; ganhos.pulso = 0; ganhos.taiko = 0; ganhos.ostinato = 0; ganhos.caixa = 0; }
    if (!this.musica && !P.deixa) for (const p of PARTES) ganhos[p] = 0;
    const notas = P.notas({ modo: this.modo, cor: this.cor, noite: e.noite, ganhos });
    if (P.passo === 0) this.anotar({ ev: 'compasso', secao: P.deixa ? `deixa:${P.deixa.nome}` : P.secao, compasso: P.deixa ? P.deixa.compasso : P.compasso, ciclo: P.ciclo, modo: this.modo });
    for (const nt of notas) this.tocarNota(nt);
    P.avancar();
    this.proxPasso += this.passoA;
  }

  tocarNota(nt) {
    const parte = nt.parte;
    const t0 = this.t + Math.max(0, Math.round((nt.atraso || 0) * this.taxa));
    const f = nt.midi > 0 ? hz(nt.midi) : undefined;
    const prioridade = parte === 'melodia' || parte === 'metais' || parte === 'deixa' ? 0.7 : 0.5;
    const vozes = criarVozes(this, nt.inst, { ...(nt.op || {}), t0, f, dur: nt.dur, vel: nt.vel, pan: nt.pan, envio: nt.envio ?? ENVIO[parte] ?? 0.2, parte, bus: 0, prioridade, ganho: db(nivelDa(parte, nt.inst)), semente: misturar(this.semente, t0, nt.midi, nt.inst) });
    for (const v of vozes) this.adicionar(v);
  }

  // ------------------------------------------------------------ os efeitos
  tocarLance(l, o) {
    let def = SONS[l.tipo], nome = l.tipo;
    // as nossas ações chegam num lance só (`acao`): cada tipo tem o seu motivo, o seu intervalo e a sua prioridade
    if (def && def.despacho) { def = def.despacho(l); nome = def ? `${l.tipo}:${l.acao}` : l.tipo; }
    if (!def) { this.anotar({ ev: 'desconhecido', tipo: nome }); return; }
    if (def.mudo || !def.som) { this.anotar({ ev: 'mudo', tipo: nome }); return; }
    const agora = this.t / this.taxa;
    if (def.intervalo && agora - (this.ultimo[nome] ?? -1e9) < def.intervalo) { this.anotar({ ev: 'junto', tipo: nome }); return; }
    let notas, prio;
    try { notas = def.som(l); prio = typeof def.prioridade === 'function' ? def.prioridade(l) : def.prioridade; } catch { this.erros++; return; }
    if (!Array.isArray(notas) || !notas.length) { this.anotar({ ev: 'mudo', tipo: nome }); return; }
    this.ultimo[nome] = agora;
    prio = Number.isFinite(+prio) ? Math.max(0, Math.min(2, +prio)) : 1;
    this.tocar(notas, { ...o, prioridade: prio, modo: def.modo, nome });
    if (prio >= 2) this.abaixar(0.6, def.abaixa ?? 1.2);
  }

  /** Põe uma lista de notas de efeito no barramento de efeitos, com o panorama e a distância do lance. */
  tocar(notas, o = {}) {
    const prio = o.prioridade ?? 1, perto = Math.max(PISO[Math.round(prio)] ?? 0.3, Math.min(1, o.perto ?? 1));
    const pan = Math.max(-1, Math.min(1, +o.pan || 0)), nivel = db(NIVEL_EFEITOS[Math.round(prio)] ?? -6) * perto;
    for (const x of notas || []) {
      const modo = x.modo || o.modo || this.modo;
      const midi = x.midi > 0 ? x.midi : x.g != null ? grau(modo, x.g, x.oit || 0) : 0;
      const t0 = this.t + Math.max(0, Math.round((x.t || 0) * this.taxa));
      const vozes = criarVozes(this, x.inst, { ...x, t0, f: midi ? hz(midi) : undefined, pan: pan * 0.85 + (x.pan || 0) * 0.5, envio: x.envio ?? (prio >= 2 ? 0.28 : 0.2), bus: 1, prioridade: prio, ganho: nivel, semente: misturar(this.semente, 'fx', t0, x.inst, midi) });
      for (const v of vozes) this.adicionar(v);
    }
    this.anotar({ ev: 'som', nome: o.nome, prioridade: prio, pan: +pan.toFixed(2), perto: +perto.toFixed(2) });
  }

  /** O teto de vozes: o raro passa sempre (rouba o mais velho de menos prioridade); o frequente sai primeiro. */
  adicionar(v) {
    let ativas = 0; for (const x of this.vozes) if (x.fade < 0) ativas++;
    if (v.prioridade <= 0 && ativas >= this.teto * 0.75) { this.contas.cortadas[0]++; return false; }
    if (ativas >= this.teto) {
      let alvo = null;
      for (const x of this.vozes) if (x.fade < 0 && x.prioridade < v.prioridade && (!alvo || x.prioridade < alvo.prioridade || (x.prioridade === alvo.prioridade && x.t0 < alvo.t0))) alvo = x;
      if (alvo) { alvo.roubar(Math.round(0.012 * this.taxa)); this.contas.roubadas++; }
      else if (v.prioridade < 2) { this.contas.cortadas[Math.min(2, Math.round(v.prioridade))]++; return false; }
    }
    this.vozes.push(v); this.contas.vozes++;
    if (this.vozes.length > this.contas.picoVozes) this.contas.picoVozes = this.vozes.length;
    this.espiar?.({ tipo: 'voz+', t: v.t0, inst: v.nome, parte: v.parte, bus: v.bus });
    return true;
  }

  // ------------------------------------------------------------ o laço de áudio
  processar(L, R, ini = 0, n = L.length) {
    let feito = 0, guarda = 0;
    while (feito < n) {
      let lim = this.t + Math.min(BLOCO, n - feito);
      if (this.fila.length && this.fila[0].em < lim) lim = Math.max(this.t, this.fila[0].em);
      if (this.proxPasso < lim) lim = Math.max(this.t, this.proxPasso);
      const m = lim - this.t;
      if (m > 0) { this.renderizar(L, R, ini + feito, m); feito += m; this.t = lim; guarda = 0; }
      while (this.fila.length && this.fila[0].em <= this.t) { const ev = this.fila.shift(); try { ev.fn(); } catch { this.erros++; } }
      while (this.proxPasso <= this.t) { try { this.passo(); } catch { this.erros++; this.proxPasso += this.passoA; } }
      if (m <= 0 && ++guarda > 1000) { this.erros++; break; } // nunca prende o laço
    }
  }

  renderizar(L, R, off, m) {
    const mL = this.mL, mR = this.mR, fL = this.fL, fR = this.fR, rv = this.rv, buf = this.buf, gb = this.gbuf, t0 = this.t;
    mL.fill(0, 0, m); mR.fill(0, 0, m); fL.fill(0, 0, m); fR.fill(0, 0, m); rv.fill(0, 0, m);
    let acabou = false;
    for (let iv = 0; iv < this.vozes.length; iv++) {
      const v = this.vozes[iv];
      if (v.acabou) { acabou = true; continue; }
      if (v.t0 >= t0 + m) continue;
      const a = v.t0 > t0 ? v.t0 - t0 : 0, k = m - a;
      v.gerar(buf, 0, k);
      // ganho da parte (rampa exata por amostra) e o desvanecimento do roubo
      let gConst = v.ganho, varia = false;
      if (v.parte !== -1 && v.bus === 0) {
        const G = this.ganho[v.parte];
        if (G) {
          if (G.t1 > t0 + a && G.t0 < t0 + m) { varia = true; for (let j = 0; j < k; j++) gb[j] = v.ganho * this.valorGanho(G, t0 + a + j); }
          else gConst = v.ganho * this.valorGanho(G, t0 + a);
        }
      }
      const oL = v.bus === 0 ? mL : fL, oR = v.bus === 0 ? mR : fR, gl = v.gl, gr = v.gr, ev = v.envio;
      for (let j = 0; j < k; j++) {
        let s = buf[j] * (varia ? gb[j] : gConst);
        // o roubo sai em curva suave (sem quina no começo nem no fim da descida): nenhum degrau no agudo
        if (v.fade >= 0) { const u = v.fade / v.fadeN; s *= u * u * (3 - 2 * u); if (v.fade > 0) v.fade--; else v.acabou = true; }
        oL[a + j] += s * gl; oR[a + j] += s * gr; rv[a + j] += s * ev;
      }
      if (v.acabou) acabou = true;
    }
    if (acabou) {
      let w = 0;
      for (let i = 0; i < this.vozes.length; i++) { const v = this.vozes[i]; if (!v.acabou) this.vozes[w++] = v; else this.espiar?.({ tipo: 'voz-', t: Math.min(t0 + m, v.t0 + v.idade), inst: v.nome, parte: v.parte, roubada: v.fadeN > 1 && v.fade <= 0 }); }
      this.vozes.length = w;
    }
    // a mistura final, amostra por amostra
    const sala = this.sala, cola = this.cola, lim = this.lim, mestre = this.mestre;
    for (let i = 0; i < m; i++) {
      const alvo = t0 + i < this.duckAte ? this.duckNivel : 1;
      this.duck += (alvo - this.duck) * (alvo < this.duck ? this.cA : this.cR);
      let ml = mL[i] * this.duck, mr = mR[i] * this.duck;
      const g = cola.ganho(ml, mr); ml *= g; mr *= g;
      sala.passo(rv[i]);
      let l = this.hpL.passo((ml + fL[i] + sala.saidaL * 0.55) * mestre), r = this.hpR.passo((mr + fR[i] + sala.saidaR * 0.55) * mestre);
      if (this.limitar) { lim.passo(l, r); l = lim.L; r = lim.R; }
      if (R) { L[off + i] = l; R[off + i] = r; } else L[off + i] = (l + r) * 0.5;
    }
    // salvaguarda: um número inválido envenenaria a sala para sempre. Se aparecer, o trecho sai mudo e a cadeia
    // recomeça limpa (conta em `erros`); a página nunca ouve um chiado nem quebra.
    const ult = L[off + m - 1];
    if (ult !== ult || !Number.isFinite(ult) || (R && !Number.isFinite(R[off + m - 1]))) {
      this.erros++;
      L.fill(0, off, off + m); if (R) R.fill(0, off, off + m);
      this.vozes.length = 0;
      this.sala = new Sala(this.taxa, { pesado: this.pesado, tempo: 2.3 });
      this.cola = new Compressor(this.taxa, { limiar: -22, razao: 2, joelho: 8 });
      this.lim = new Limitador(this.taxa, { teto: this.lim.teto ? 20 * Math.log10(this.lim.teto) : -1.5 });
      this.hpL = new PassaAlta(25, this.taxa); this.hpR = new PassaAlta(25, this.taxa);
      this.duck = 1;
    }
  }
}
