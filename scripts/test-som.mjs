#!/usr/bin/env node
// Os testes do som da Arena, sem navegador e sem ouvido: o que a máquina pode provar (medida, contagem, igualdade
// de amostras). O que só o ouvido humano confere está escrito em docs/arena/SOM.md e no pré-voto.
//   node scripts/test-som.mjs            (perto de um minuto; sai com erro se algum teste falhar)

import { createHash } from 'node:crypto';
import { Motor } from '../public/arena/som/motor.js';
import { SONS, MOMENTOS, ACOES_SOM } from '../public/arena/som/lances.js';
import { TIPOS_ACAO } from '../public/arena/partida/acoes.js';
import { criarVozes, LISTA_INSTRUMENTOS } from '../public/arena/som/instrumentos.js';
import { Partitura, ganhosDasPartes, PASSOS, BPM } from '../public/arena/som/partitura.js';
import { LANCES } from '../public/arena/partida/regras.js';
import * as P from '../public/arena/partida/index.js';
import * as F from '../public/arena/partida/fonte-simulada.js';
import { renderizar, sonoridade, picos, assinatura, listaDePrevias, masterizar, estalos } from './som-render.mjs';

const TAXA = 48000;
let falhas = 0, total = 0;
const ok = (nome, cond, detalhe = '') => { total++; if (!cond) falhas++; console.log(`${cond ? 'ok  ' : 'FALHA'} ${nome}${detalhe ? ` — ${detalhe}` : ''}`); };
const hash = (L, R) => createHash('sha256').update(Buffer.from(L.buffer)).update(Buffer.from(R.buffer)).digest('hex').slice(0, 16);

// ------------------------------------------------------------------ 1. o mesmo som, sempre
{
  const ev = [{ t: 1, lance: { tipo: 'adversarias_surgem', forca: 3 }, contexto: { falhas: 1 } }, { t: 3, prequeda: { tipo: 'torre', id: 'eles-cima-1' } }, { t: 4.5, queda: { tipo: 'torre', id: 'eles-cima-1' } }, { t: 8, lance: { tipo: 'suprema', familia: 'criar' } }, { t: 10, lance: { tipo: 'onda_sai', tropa: 'fix', tamanho: 'm' } }];
  const a = renderizar({ eventos: ev, segundos: 14 }), b = renderizar({ eventos: ev, segundos: 14 }), c = renderizar({ eventos: ev, segundos: 14, bloco: 1000 });
  ok('a mesma lista de lances dá o mesmo som, amostra por amostra', hash(a.L, a.R) === hash(b.L, b.R), hash(a.L, a.R));
  ok('o tamanho do bloco não muda o som (128 no navegador, 1000 aqui)', hash(a.L, a.R) === hash(c.L, c.R));
  let finito = true; for (let i = 0; i < a.L.length; i++) if (!Number.isFinite(a.L[i]) || !Number.isFinite(a.R[i])) { finito = false; break; }
  ok('nenhum número inválido na saída', finito && a.motor.erros === 0, `erros ${a.motor.erros}`);
}

// ------------------------------------------------------------------ 2. todo lance tem som ou é mudo de propósito
{
  const sem = LANCES.filter((t) => !SONS[t]);
  ok('cada lance da tabela tem som ou é mudo de propósito', sem.length === 0, sem.join(', ') || `${LANCES.length} lances`);
  const mudosSemMotivo = Object.entries(SONS).filter(([, d]) => d.mudo && !d.porque).map(([k]) => k);
  ok('todo mudo diz por quê', mudosSemMotivo.length === 0, mudosSemMotivo.join(', '));
  const m = new Motor({ taxa: TAXA, musica: false });
  for (const [tipo, d] of Object.entries(SONS)) if (d.som) { try { const n = d.som({ tipo, tropa: 'feat', tamanho: 'g', fase: 'aberto', ok: true, n: 3, familia: 'criar', energia: 0.5, escala: 'media', faixa: 'baixa', forca: 4 }); if (!Array.isArray(n)) throw new Error('sem lista'); for (const x of n) if (!LISTA_INSTRUMENTOS.includes(x.inst)) throw new Error(`instrumento ${x.inst}`); } catch (e) { ok(`o som de ${tipo} monta`, false, e.message); } }
  for (const [nome, fn] of Object.entries(MOMENTOS)) for (const x of fn(1.5)) if (!LISTA_INSTRUMENTOS.includes(x.inst)) ok(`momento ${nome}`, false, x.inst);
  void m;
  ok('todos os sons e momentos usam instrumentos que existem', true, `${LISTA_INSTRUMENTOS.length} instrumentos`);
}

// ------------------------------------------------------------------ 3. toda voz entra do zero e sai no zero
{
  const ruins = [];
  for (const inst of LISTA_INSTRUMENTOS) {
    const vs = criarVozes({ taxa: TAXA, pesado: false }, inst, { t0: 0, f: 220, dur: 0.4, vel: 0.8, semente: 5 });
    const buf = new Float32Array(TAXA * 9), tmp = new Float32Array(128);
    let n = 0;
    for (; n < buf.length && vs.some((v) => !v.acabou); n += 128) { tmp.fill(0); const s = new Float32Array(128); for (const v of vs) { if (v.acabou) continue; v.gerar(tmp, 0, 128); for (let i = 0; i < 128; i++) s[i] += tmp[i]; } buf.set(s.subarray(0, Math.min(128, buf.length - n)), n); }
    let pico = 1e-9; for (let i = 0; i < n; i++) pico = Math.max(pico, Math.abs(buf[i]));
    const primeira = Math.abs(buf[0]) / pico;
    let fim = 0; for (let i = Math.max(0, n - 48); i < n; i++) fim = Math.max(fim, Math.abs(buf[i]));
    const acabou = vs.every((v) => v.acabou);
    if (primeira > 0.02 || fim / pico > 1e-3 || !acabou) ruins.push(`${inst} (início ${primeira.toFixed(3)}, fim ${(20 * Math.log10(fim / pico + 1e-12)).toFixed(0)} dB, acabou ${acabou})`);
  }
  ok('toda voz começa no zero e termina abaixo de -60 dB do pico (nenhuma emenda estala por construção)', ruins.length === 0, ruins.join('; ') || `${LISTA_INSTRUMENTOS.length} instrumentos`);
}

// ------------------------------------------------------------------ 4. a trilha muda de camada nos lances certos
{
  const ev = [
    { t: 5, lance: { tipo: 'adversarias_surgem', forca: 3, rota: 'meio' }, contexto: { falhas: 1 } },
    { t: 12, lance: { tipo: 'adversarias_abatidas', rota: 'meio' }, contexto: { falhas: 0 } },
    { t: 20, prequeda: { tipo: 'torre', id: 'eles-meio-1' } }, { t: 21.5, queda: { tipo: 'torre', id: 'eles-meio-1' } },
    { t: 40, lance: { tipo: 'guardiao_surge', cova: 'nos' }, contexto: { guardioes: 1 } },
    { t: 50, lance: { tipo: 'guardiao_vencido', cova: 'nos' }, contexto: { guardioes: 0 } },
    { t: 60, lance: { tipo: 'suprema', familia: 'lancar' } },
    { t: 63, contexto: { falhas: 0, corte: true } },
    { t: 80, lance: { tipo: 'mensageiro', ok: true } },
    { t: 95, lance: { tipo: 'partida_fim', resultado: 'vitoria' } }, { t: 95, prequeda: { tipo: 'nucleo' } }, { t: 96.5, queda: { tipo: 'nucleo', lado: 'eles' } },
  ];
  const r = renderizar({ eventos: ev, segundos: 104 }), reg = r.motor.registro, beat = 60 / BPM;
  const depois = (t, f) => reg.find((x) => x.t >= t - 1e-6 && f(x));
  const tens = depois(5, (x) => x.ev === 'camadas' && x.tensao > 0);
  ok('tropas adversárias: a tensão entra no tempo seguinte (até 0,67 s)', tens && tens.t - 5 <= beat + 1e-3, tens && `em ${(tens.t - 5).toFixed(3)} s`);
  const modo = depois(5, (x) => x.ev === 'modo' && x.modo === 'deles');
  ok('tropas adversárias: o modo vira frígio no compasso seguinte (até 2,67 s)', modo && modo.t - 5 <= 4 * beat + 1e-3, modo && `em ${(modo.t - 5).toFixed(3)} s`);
  const sai = depois(12, (x) => x.ev === 'camadas' && x.tensao === 0);
  ok('o abate leva a tensão embora no compasso seguinte', sai && sai.t - 12 <= 4 * beat + 1e-3, sai && `em ${(sai.t - 12).toFixed(3)} s`);
  const bat = depois(20, (x) => x.ev === 'impacto');
  ok('a torre: o clímax entra na batida, 1,85 s depois da queda, na mesma amostra', bat && Math.abs(bat.t - 23.35) < 1e-3, bat && `em ${bat.t} s (queda 21,5 + 1,85)`);
  const gua = depois(40, (x) => x.ev === 'modo' && x.cor === 'guardiao');
  ok('o Guardião: tensão máxima com a cor do Guardião (o trítono no bordão)', gua && gua.t - 40 <= 4 * beat + 1e-3, gua && `em ${(gua.t - 40).toFixed(3)} s`);
  const des = depois(50, (x) => x.ev === 'impacto');
  ok('o Guardião vencido: o clímax entra quando ele desmorona (1,8 s, com a câmera lenta)', des && Math.abs(des.t - 51.8) < 1e-3, des && `em ${des.t} s`);
  const sup = depois(60, (x) => x.ev === 'impacto');
  ok('a suprema: o clímax entra no mesmo instante', sup && Math.abs(sup.t - 60) < 1e-3, sup && `em ${sup.t} s`);
  const fog = depois(80, (x) => x.ev === 'momento' && x.nome === 'fogos');
  ok('o mensageiro: marcha na corrida e os fogos na chegada (7,35 s)', fog && Math.abs(fog.t - 87.35) < 1e-3, fog && `em ${fog.t} s`);
  const vit = depois(95, (x) => x.ev === 'deixa' && x.nome === 'vitoria');
  ok('o Núcleo: a deixa da vitória entra na queda', vit && Math.abs(vit.t - 96.5) < 1e-3, vit && `em ${vit.t} s`);
  const corte = depois(63, (x) => x.ev === 'camadas' && x.climax === 0);
  ok('o corte de cena leva o clímax embora no tempo seguinte', corte && corte.t - 63 <= beat + 1e-3, corte && `em ${(corte.t - 63).toFixed(3)} s`);
}

// ------------------------------------------------------------------ 4b. dia e noite, mana e pausa mudam a música
{
  const brilho = (r) => { let e = 0, d = 0; for (let i = 1; i < r.L.length; i++) { e += r.L[i] * r.L[i]; const v = r.L[i] - r.L[i - 1]; d += v * v; } return Math.sqrt(d / e) * TAXA / (2 * Math.PI); };
  const dia = renderizar({ segundos: 24 }), noite = renderizar({ segundos: 24, eventos: [{ t: 0, contexto: { noite: true } }] });
  ok('a noite é a mesma música com outro timbre (mais escura)', hash(dia.L, dia.R) !== hash(noite.L, noite.R) && brilho(noite) < brilho(dia), `brilho ${brilho(dia).toFixed(0)} → ${brilho(noite).toFixed(0)} Hz`);
  const cheia = sonoridade(dia.L, dia.R).integrado, vazia = renderizar({ segundos: 24, eventos: [{ t: 0, contexto: { mana: 'vazia' } }] }), baixa = renderizar({ segundos: 24, eventos: [{ t: 0, contexto: { mana: 'baixa' } }] });
  const lv = sonoridade(vazia.L, vazia.R).integrado, lb = sonoridade(baixa.L, baixa.R).integrado;
  ok('mana baixa e vazia: a música afina (menos camadas, menos volume)', lb < cheia && lv < lb, `cheia ${cheia}, baixa ${lb}, vazia ${lv} LUFS`);
  const pausa = renderizar({ segundos: 24, eventos: [{ t: 0, contexto: { pausa: true } }] }), lp = sonoridade(pausa.L, pausa.R).integrado;
  ok('pausa da empresa: só o chão (bordão e cordas)', lp < lv, `${lp} LUFS`);
}

// ------------------------------------------------------------------ 5. prioridade: numa partida de dez minutos, nada raro cortado
{
  const g = F.dezMinutos({ versao: 3 }), { lances } = P.tocar(g, g.envelopes.at(-1).em + 60_000);
  const t0 = g.envelopes[0].em;
  const p = P.novaPartida({ ...g.config, versao: g.regras, simulacao: true });
  const ev = []; let i = 0;
  for (const env of g.envelopes) { for (const l of P.aplicar(p, env)) { const r = P.retrato(p); ev.push({ t: (l.em - t0) / 1000 + 0.2, lance: l, contexto: { falhas: r.placar.falhasAbertas, guardioes: r.guardiao.filter(Boolean).length } }); i++; } }
  void lances;
  const seg = Math.min(620, Math.max(...ev.map((e) => e.t)) + 8);
  const r = renderizar({ eventos: ev, segundos: seg, preparar: (m) => { m.quedas = false; } });
  const raros = ev.filter((e) => (SONS[e.lance.tipo]?.prioridade ?? 0) >= 2).length;
  ok(`partida simulada de ${Math.round(seg / 60)} min (${ev.length} lances, ${raros} raros): nenhuma voz rara cortada pelo teto`, r.motor.contas.cortadas[2] === 0, `cortadas por prioridade ${r.motor.contas.cortadas.join('/')}; roubadas ${r.motor.contas.roubadas}; pico de vozes ${r.motor.contas.picoVozes}`);
  const pk = picos(r.L, r.R);
  ok('a partida cheia não passa de 0 dBFS antes da masterização (nenhuma amostra cortada)', pk.amostraDb < 0, `pico ${pk.amostraDb} dBFS`);
  ok(`custo: ${r.tempoReal.toFixed(1)} vezes mais rápido que o tempo real (leve, nesta máquina)`, r.tempoReal > 8, `${(100 / r.tempoReal).toFixed(1)}% de um núcleo`);
}

// ------------------------------------------------------------------ 6. não cansa: 60 minutos de calma sem trecho igual
{
  const Pt = new Partitura(1), g = ganhosDasPartes({ calma: 1, tensao: 0, climax: 0, mana: 1 });
  const passos = Math.round(3600 * (BPM / 60) * 4), comp = []; let cur = [];
  for (let i = 0; i < passos; i++) { for (const n of Pt.notas({ modo: 'nos', cor: null, noite: false, ganhos: g })) cur.push(`${Pt.passo}:${n.parte}:${n.inst}:${n.midi}:${n.dur.toFixed(3)}`); Pt.avancar(); if (Pt.passo === 0) { comp.push(cur.join('|')); cur = []; } }
  const seg = (60 / BPM) * 4;
  const medir = (J) => { const v = new Map(); let rep = 0, maxN = 1, dist = Infinity; for (let i = 0; i + J <= comp.length; i++) { const k = comp.slice(i, i + J).join('#'); const a = v.get(k); if (a) { rep++; a.n++; maxN = Math.max(maxN, a.n); dist = Math.min(dist, i - a.u); a.u = i; } else v.set(k, { n: 1, u: i }); } return { rep, maxN, dist: dist === Infinity ? null : (dist * seg) / 60 }; };
  const q = medir(4), o = medir(8);
  ok('60 min de calma: nenhuma janela de 4 compassos (10,7 s) volta igual em menos de 20 min, nem mais de 2 vezes', (q.dist == null || q.dist >= 20) && q.maxN <= 2, `${q.rep} repetição(ões), a mais próxima a ${q.dist?.toFixed(1) ?? '—'} min`);
  ok('60 min de calma: nenhuma janela de 8 compassos volta igual', o.rep === 0, `${o.rep}`);
}

// ------------------------------------------------------------------ 7. cada lance tem um som que é dele (assinatura)
{
  const lista = listaDePrevias().filter((p) => !p.nome.startsWith('mana-') && !p.nome.startsWith('cerco-') && !p.nome.includes('-fecha') && !p.nome.includes('-desfaz') && !p.nome.endsWith('-grande'));
  const ass = lista.map((p) => { const r = renderizar({ segundos: Math.min(p.segundos, 4), eventos: p.eventos, musica: false }); return { nome: p.nome, ...assinatura(r.L, r.R) }; });
  const parecidos = [];
  for (let i = 0; i < ass.length; i++) for (let j = i + 1; j < ass.length; j++) {
    const a = ass[i], b = ass[j];
    const dd = Math.abs(Math.log2((a.duracao + 0.05) / (b.duracao + 0.05))), da = a.altura && b.altura ? Math.abs(12 * Math.log2(a.altura / b.altura)) : a.altura || b.altura ? 12 : 0, db_ = Math.abs(Math.log2((a.brilho + 50) / (b.brilho + 50)));
    if (a.nome.split('-')[0] === b.nome.split('-')[0]) continue; // variações do mesmo lance podem se parecer
    if (dd < 0.15 && da < 1 && db_ < 0.15) parecidos.push(`${a.nome} ~ ${b.nome}`);
  }
  ok(`assinatura (duração, altura, brilho): nenhum par de ${ass.length} sons igual`, parecidos.length === 0, parecidos.join('; ') || 'todos se separam');
}

// ------------------------------------------------------------------ 8. nunca quebra: lixo na entrada
{
  const m = new Motor({ taxa: TAXA });
  const lixo = [null, undefined, 5, 'x', {}, { tipo: 5 }, { tipo: '__proto__' }, { tipo: 'onda_sai', tropa: '__proto__', tamanho: 'zz' }, { tipo: 'habilidade', familia: 'constructor', energia: 1e308, escala: {} }, { tipo: 'aplauso', n: 1e9 }, { tipo: 'invocacao', n: -4 }, { tipo: 'sequencia', n: NaN }, { tipo: 'mana', fracao: 'muito' }, { tipo: 'torre_dano', vida: Infinity }];
  let lancou = false;
  try { for (const l of lixo) m.lance(l, { pan: NaN, perto: -3, contexto: { falhas: 'x', guardioes: -1 } }); m.prequeda(null); m.queda({ tipo: 'torre' }); m.contexto(42); m.contexto({ mana: {}, noite: 'sim' }); } catch { lancou = true; }
  const L = new Float32Array(TAXA * 3), R = new Float32Array(TAXA * 3);
  try { for (let i = 0; i < L.length; i += 128) m.processar(L, R, i, 128); } catch { lancou = true; }
  let finito = true; for (let i = 0; i < L.length; i++) if (!Number.isFinite(L[i])) finito = false;
  ok('lance estranho, campo forjado ou número absurdo: nada lança erro e o som segue válido', !lancou && finito, `erros contados ${m.erros}`);
}

// ------------------------------------------------------------------ 9. o processador do navegador toca o mesmo que o motor
{
  let Classe = null;
  globalThis.sampleRate = TAXA;
  globalThis.AudioWorkletProcessor = class { constructor() { this.port = { onmessage: null, postMessage() {} }; } };
  globalThis.registerProcessor = (nome, C) => { Classe = C; };
  await import('../public/arena/som/processador.js');
  const proc = new Classe({ processorOptions: { qualidade: 'leve', semente: 1 } });
  const m = new Motor({ taxa: TAXA, qualidade: 'leve', semente: 1, registro: false });
  const N = TAXA * 6, aL = new Float32Array(N), aR = new Float32Array(N), bL = new Float32Array(N), bR = new Float32Array(N);
  for (let i = 0; i < N; i += 128) {
    if (i === 128 * 400) { proc.port.onmessage({ data: { tipo: 'lance', l: { tipo: 'suprema', familia: 'criar' }, pan: 0.2, perto: 1 } }); m.lance({ tipo: 'suprema', familia: 'criar' }, { pan: 0.2, perto: 1 }); }
    const o = [[new Float32Array(128), new Float32Array(128)]];
    proc.process([], o); aL.set(o[0][0], i); aR.set(o[0][1], i);
    m.processar(bL, bR, i, 128);
  }
  ok('o processador do AudioWorklet (processador.js) dá as mesmas amostras do motor', hash(aL, aR) === hash(bL, bR));
  delete globalThis.AudioWorkletProcessor; delete globalThis.registerProcessor; delete globalThis.sampleRate;
}

// ------------------------------------------------------------------ 10. instalar(arena): sem toque, sem som; respeita o mudo
{
  const { instalar } = await import('../public/arena/som/index.js');
  ok('instalar sem navegador devolve o controle mudo e não quebra', instalar({}).estado === 'sem-audio' && instalar(null).estado === 'sem-audio');
  // um navegador de mentira: conta os contextos de áudio criados e os ouvintes
  const montarNavegador = ({ guardado = null, busca = '' } = {}) => {
    const ouvintes = {}, docOuv = {}, loja = { 'arena.som': guardado }, criados = [];
    class FakeParam { constructor() { this.value = 0; } setTargetAtTime(v) { this.value = v; } cancelScheduledValues() {} }
    class FakeCtx { constructor() { criados.push(this); this.state = 'running'; this.sampleRate = 48000; this.currentTime = 0; this.destination = {}; this.audioWorklet = { addModule: async () => {} }; } createGain() { return { gain: new FakeParam(), connect() {}, disconnect() {} }; } resume() { this.state = 'running'; return Promise.resolve(); } suspend() { this.state = 'suspended'; return Promise.resolve(); } close() { this.state = 'closed'; return Promise.resolve(); } }
    class FakeNode { constructor() { this.port = { mensagens: [], postMessage(m) { this.mensagens.push(m); } }; } connect() {} disconnect() {} }
    globalThis.window = { AudioContext: FakeCtx, AudioWorkletNode: FakeNode, location: { search: busca }, navigator: {}, addEventListener: (e, f) => { (ouvintes[e] ||= []).push(f); }, removeEventListener: (e, f) => { ouvintes[e] = (ouvintes[e] || []).filter((x) => x !== f); }, setInterval: () => 1, clearInterval() {}, setTimeout: (f) => { f(); return 1; } };
    globalThis.document = { visibilityState: 'visible', addEventListener: (e, f) => { (docOuv[e] ||= []).push(f); }, removeEventListener: (e, f) => { docOuv[e] = (docOuv[e] || []).filter((x) => x !== f); } };
    globalThis.localStorage = { getItem: (k) => loja[k] ?? null, setItem: (k, v) => { loja[k] = v; } };
    const lancesOuv = [];
    const arena = { aoLance: (f) => { lancesOuv.push(f); return () => {}; }, aoQueda: () => () => {}, aoPreQueda: () => () => {}, aoReinicio: () => () => {}, retrato: () => ({ placar: { falhasAbertas: 1 }, guardiao: [null, null], relogio: { dia: true }, mana: { faixa: 'cheia' } }) };
    return { ouvintes, docOuv, loja, criados, arena, lancesOuv, tocar: () => (ouvintes.pointerdown || []).forEach((f) => f({})), esconder: (h) => { globalThis.document.visibilityState = h ? 'hidden' : 'visible'; (docOuv.visibilitychange || []).forEach((f) => f()); } };
  };
  const limpar = () => { delete globalThis.window; delete globalThis.document; delete globalThis.localStorage; };
  try {
    let n = montarNavegador();
    const c = instalar(n.arena);
    ok('sem o primeiro toque, nenhum áudio é criado', n.criados.length === 0 && c.estado === 'esperando-toque');
    n.tocar(); await new Promise((r) => setTimeout(r, 10));
    ok('o primeiro toque cria o áudio e toca', n.criados.length === 1 && c.estado === 'tocando');
    n.esconder(true);
    ok('aba escondida: o áudio para', n.criados[0].state === 'suspended', n.criados[0].state);
    n.esconder(false);
    ok('aba de volta: o áudio volta', n.criados[0].state === 'running');
    c.alternar();
    // (a escolha do som fica só na memória da página: a montagem pública recusa o armazenamento do navegador)
    ok('o mudo vale na página e nada vai ao armazenamento do navegador', c.mudo && n.loja['arena.som'] === null);
    c.descartar();
    ok('descartar solta os ouvintes e fecha o áudio', (n.ouvintes.pointerdown || []).length === 0 && n.criados[0].state === 'closed');
    limpar();
    n = montarNavegador({ guardado: 'mudo' });
    const c2 = instalar(n.arena); n.tocar(); await new Promise((r) => setTimeout(r, 10));
    ok('com o mudo escolhido antes, na mesma página, o toque não liga o som', n.criados.length === 0 && c2.estado === 'mudo');
    c2.ligar(); await new Promise((r) => setTimeout(r, 10));
    ok('o botão (ligar) liga mesmo com o mudo escolhido, sem escrever no navegador', n.criados.length === 1 && n.loja['arena.som'] === 'mudo');
    c2.descartar(); limpar();
    n = montarNavegador({ busca: '?foto=1' });
    const c3 = instalar(n.arena); n.tocar();
    ok('na página de foto (?foto) nada toca', n.criados.length === 0 && c3.estado === 'sem-audio');
    limpar();
    const quebrada = new Proxy({}, { get() { throw new Error('arena quebrada'); } });
    n = montarNavegador();
    let lancou = false; try { instalar(quebrada); } catch { lancou = true; }
    ok('uma arena que lança erro em tudo não quebra a instalação', !lancou);
    limpar();
  } catch (e) { limpar(); ok('o navegador de mentira roda', false, e.stack); }
}

// ------------------------------------------------------------------ 11. nível: a masterização chega ao alvo sem passar do teto
{
  const r = renderizar({ segundos: 30, eventos: [{ t: 0, contexto: { falhas: 1 } }, { t: 10, prequeda: { tipo: 'torre' } }, { t: 11.5, queda: { tipo: 'torre' } }] });
  const s = masterizar(r.L, r.R, { alvo: -15, teto: -1.5 }), lu = sonoridade(s.L, s.R).integrado, pk = picos(s.L, s.R);
  ok('masterização: sonoridade integrada entre -16 e -14 LUFS', lu >= -16 && lu <= -14, `${lu} LUFS`);
  ok('masterização: pico verdadeiro abaixo de -1 dBFS', pk.verdadeiroDb < -1, `${pk.verdadeiroDb} dBTP (amostra ${pk.amostraDb})`);
}

// ------------------------------------------------------------------ 11b. as nossas ações: cada tipo tem motivo
{
  const sem = TIPOS_ACAO.filter((t) => !Object.prototype.hasOwnProperty.call(ACOES_SOM, t));
  ok('cada tipo de ação do contrato (acoes.js) tem o seu motivo', sem.length === 0, sem.join(', ') || `${TIPOS_ACAO.length} tipos`);
  const extras = Object.keys(ACOES_SOM).filter((t) => !TIPOS_ACAO.includes(t));
  ok('nenhum motivo de ação fora do contrato', extras.length === 0, extras.join(', '));
  const prev = listaDePrevias().filter((p) => p.nome.startsWith('acao_'));
  const mudas = [], tocou = new Set();
  for (const p of prev) { const r = renderizar({ segundos: p.segundos, eventos: p.eventos, musica: false }); let pk = 0; for (let i = 0; i < r.L.length; i++) pk = Math.max(pk, Math.abs(r.L[i])); if (pk < 1e-3 || r.motor.erros) mudas.push(p.nome); else tocou.add(p.eventos[0].lance.acao); }
  ok('cada prévia de ação toca (nenhuma muda, nenhum erro) e todos os tipos têm prévia', mudas.length === 0 && TIPOS_ACAO.every((t) => tocou.has(t)), mudas.join(', ') || `${prev.length} prévias, ${tocou.size} tipos`);
  // o intervalo é por tipo: um voto do júri não cala a ordem do dono que chega junto
  const r = renderizar({ segundos: 3, musica: false, eventos: [{ t: 0.1, lance: { tipo: 'acao', acao: 'juri', fase: 'voto', nota: 8 } }, { t: 0.15, lance: { tipo: 'acao', acao: 'ordem', canal: 'voz' } }, { t: 0.2, lance: { tipo: 'acao', acao: 'captura', fase: 'fila' } }, { t: 0.25, lance: { tipo: 'acao', acao: '__proto__' } }] });
  const sons = r.motor.registro.filter((x) => x.ev === 'som').map((x) => `${x.nome}/${x.prioridade}`), mudo = r.motor.registro.find((x) => x.ev === 'mudo'), desc = r.motor.registro.find((x) => x.ev === 'desconhecido');
  ok('ações juntas tocam cada uma o seu motivo; a ordem do dono é rara (2); a captura na fila é muda; tipo forjado não toca', sons.join(',') === 'acao:juri/1,acao:ordem/2' && mudo?.tipo === 'acao:captura' && desc && r.motor.erros === 0, `${sons.join(', ')}; mudo ${mudo?.tipo}; desconhecido ${desc?.tipo}`);
}

// ------------------------------------------------------------------ 12. a medida dos estalos ouve o que deve e só isso
{
  // uma voz sozinha, gerada amostra por amostra; `roubarEm`: a voz é roubada ali, em `n` amostras
  const sozinha = (inst, f, seg, roubarEm = -1, n = 1) => {
    const [v] = criarVozes({ taxa: TAXA, pesado: false }, inst, { t0: 0, f, dur: seg, vel: 0.8, semente: 3 });
    const N = Math.round(TAXA * (seg + 1.5)), L = new Float32Array(N), tmp = new Float32Array(1);
    for (let i = 0; i < N && !v.acabou; i++) {
      if (i === roubarEm) v.roubar(n);
      v.gerar(tmp, 0, 1); let x = tmp[0];
      // o roubo como o motor o faz (motor.js, renderizar): curva suave de n amostras
      if (v.fade >= 0) { const u = v.fade / v.fadeN; x *= u * u * (3 - 2 * u); if (v.fade > 0) v.fade--; else v.acabou = true; }
      L[i] = x;
    }
    return L;
  };
  // a trompa sozinha, nota longa: o ciclo dela tem um pico no agudo a cada período, e isso não é estalo
  const tr = sozinha('trompa', 392, 2.5), inst = [];
  for (let k = 0; k < 200; k++) inst.push({ t: Math.round(TAXA * (0.4 + (1.8 * k) / 200)) });
  const et = estalos(tr, tr, inst);
  ok('a trompa sozinha, em 200 instantes quaisquer da nota: a medida 2 não acusa estalo (a medida 1 acusava o ciclo)', et.estalos === 0, `medida 2: ${et.estalos}; medida 1: ${et.medida1.estalos}`);
  // a mesma voz roubada no meio: seca (1 amostra) estala; na curva de 12 ms do motor, não
  const em = Math.round(TAXA * 0.9), n12 = Math.round(0.012 * TAXA), ruins = [], pegos = [];
  for (const [nome, f] of [['cordas', 196], ['trompa', 262], ['coro', 330], ['flauta', 523], ['baixo', 82], ['bordao', 110], ['tremolo', 247]]) {
    const seca = sozinha(nome, f, 2, em, 1), suave = sozinha(nome, f, 2, em, n12);
    const a = estalos(seca, seca, [{ t: em }]), b = estalos(suave, suave, [{ t: em }, { t: em + n12 }]);
    if (a.estalos > 0) pegos.push(nome);
    if (b.estalos > 0) ruins.push(`${nome} ${b.pior[0].salto} dB`);
  }
  ok('voz sustentada roubada na curva de 12 ms do motor: nenhum estalo, no começo nem no fim da descida', ruins.length === 0, ruins.join('; ') || '7 instrumentos');
  ok('a mesma voz cortada seca: a medida 2 pega o estalo em quase todas', pegos.length >= 6, `${pegos.length}/7: ${pegos.join(', ')}`);
}

console.log(`\n${total - falhas}/${total} testes passaram.`);
process.exit(falhas ? 1 : 0);
