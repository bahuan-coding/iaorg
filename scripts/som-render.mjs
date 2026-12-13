#!/usr/bin/env node
// A trilha e os sons da Arena sem navegador: o mesmo motor da página (public/arena/som/motor.js), em Node puro,
// escrito em WAV por este script. Nada baixado, nenhuma amostra de ninguém: tudo é síntese do motor.
//
//   node scripts/som-render.mjs --lista=lances.json --saida=trilha.wav [--segundos=N] [--qualidade=leve|pesado]
//                               [--alvo=-15] [--teto=-1.5] [--semente=1]
//       lances.json: [{ "t": 12.5, "lance": { "tipo": "suprema", ... }, "pan": 0, "perto": 1,
//                       "contexto": { "falhas": 0, "guardioes": 0 } },
//                     { "t": 20, "prequeda": { "tipo": "torre", "id": "eles-cima-1" } }, { "t": 21.5, "queda": {…} },
//                     { "t": 30, "contexto": { "falhas": 2, "corte": true } }]   (ou { "t", "tipo", … } direto)
//   node scripts/som-render.mjs --previas[=pasta]   o tema, as três camadas e cada som de lance (WAV)
//   node scripts/som-render.mjs --video[=pasta]     a trilha do vídeo v4 da partida simulada, junta com ffmpeg
//   node scripts/som-render.mjs --medir=arquivo.wav pico, pico verdadeiro e sonoridade (BS.1770) de um WAV
//   node scripts/som-render.mjs --episodio[=1] [--pasta=…]   a trilha do vídeo do episódio (?fonte=nossa&episodio=N):
//       os lances da nossa partida pelos segmentos do roteiro e a lista `som` dele (a pasta local, fora do git)
//
// A masterização (só fora da página): ganho até a sonoridade-alvo e o limitador do próprio motor (dsp.js).
// Na página, a mesma mistura toca com ganho fixo e o mesmo limitador.

import { writeFileSync, readFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { Motor } from '../public/arena/som/motor.js';
import { Limitador } from '../public/arena/som/dsp.js';
import { SONS } from '../public/arena/som/lances.js';
import { tocarDeixa, ordemDaMusica, deixaDoGuardiao, noEpisodio } from '../public/arena/som/episodio.js';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const TAXA = 48000;
const db = (x) => 10 ** (x / 20);
const lin2db = (x) => 20 * Math.log10(Math.max(1e-12, x));

// ------------------------------------------------------------------ renderização
/** Põe um evento da lista no motor, na hora dele. */
function aplicar(m, e) {
  const quando = +e.t || 0;
  // o episódio: a cena encenada (public/arena/som/episodio.js) e a ordem para a música
  if (e.deixa) return tocarDeixa(m, e.deixa, quando);
  if (e.musica) { const em = Math.round(quando * m.taxa), f = () => ordemDaMusica(m, e.musica); if (em > m.t) m.agendar(em, f); else f(); return; }
  if (e.prequeda) return m.prequeda(e.prequeda, { quando, pan: e.pan, perto: e.perto });
  if (e.queda) return m.queda(e.queda, { quando, pan: e.pan, perto: e.perto });
  if (e.contexto && !e.lance && !e.tipo) return m.contexto(e.contexto, { quando });
  const l = e.lance || (e.tipo ? Object.fromEntries(Object.entries(e).filter(([k]) => !['t', 'pan', 'perto', 'contexto'].includes(k))) : null);
  if (l) m.lance(l, { quando, pan: e.pan, perto: e.perto, contexto: e.contexto });
}

/** Renderiza a lista de eventos. Devolve os dois canais (antes da masterização) e o motor (com o registro). */
export function renderizar({ eventos = [], segundos, taxa = TAXA, qualidade = 'leve', semente = 1, bloco = 128, reduzido = false, espiar = null, musica = true, preparar = null } = {}) {
  const m = new Motor({ taxa, qualidade, semente, limitador: false, reduzido, espiar, musica });
  if (preparar) preparar(m);
  for (const e of eventos) aplicar(m, e);
  const N = Math.round(segundos * taxa), L = new Float32Array(N), R = new Float32Array(N);
  const t0 = process.hrtime.bigint();
  for (let i = 0; i < N; i += bloco) m.processar(L, R, i, Math.min(bloco, N - i));
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  return { L, R, motor: m, ms, tempoReal: segundos * 1000 / ms };
}

// ------------------------------------------------------------------ medidas
/** Filtro K da BS.1770-4 (48 kHz): prateleira alta e passa-alta RLB, em precisão dupla. */
function filtroK(x) {
  const y = new Float64Array(x.length);
  const S = [[1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585], [1.0, -2.0, 1.0, -1.99004745483398, 0.99007225036621]];
  let s1 = 0, s2 = 0, t1 = 0, t2 = 0;
  const [a, b] = S;
  for (let i = 0; i < x.length; i++) {
    const v = x[i];
    const u = a[0] * v + s1; s1 = a[1] * v - a[3] * u + s2; s2 = a[2] * v - a[4] * u;
    const w = b[0] * u + t1; t1 = b[1] * u - b[3] * w + t2; t2 = b[2] * u - b[4] * w;
    y[i] = w;
  }
  return y;
}

/** Sonoridade (BS.1770-4 / EBU R128): integrada (com os dois portões), momentânea e de curto prazo máximas. */
export function sonoridade(L, R, taxa = TAXA) {
  if (taxa !== 48000) throw new Error('a medida de sonoridade deste script é a 48 kHz');
  const kL = filtroK(L), kR = filtroK(R), N = L.length;
  const cum = new Float64Array(N + 1);
  for (let i = 0; i < N; i++) cum[i + 1] = cum[i] + kL[i] * kL[i] + kR[i] * kR[i];
  const ms = (a, n) => (cum[Math.min(N, a + n)] - cum[a]) / n;
  const L_ = (z) => -0.691 + 10 * Math.log10(Math.max(1e-20, z));
  const passo = taxa / 10, b400 = taxa * 0.4, b3 = taxa * 3;
  const blocos = [];
  for (let s = 0; s + b400 <= N; s += passo) blocos.push(ms(s, b400));
  const acima = blocos.filter((z) => L_(z) > -70);
  let integrado = -Infinity;
  if (acima.length) {
    const rel = L_(acima.reduce((a, b) => a + b, 0) / acima.length) - 10;
    const fim = acima.filter((z) => L_(z) > rel);
    if (fim.length) integrado = L_(fim.reduce((a, b) => a + b, 0) / fim.length);
  }
  let momMax = -Infinity, curtoMax = -Infinity;
  for (const z of blocos) momMax = Math.max(momMax, L_(z));
  const curtos = [];
  for (let s = 0; s + b3 <= N; s += passo) { const l = L_(ms(s, b3)); curtoMax = Math.max(curtoMax, l); if (s % taxa === 0) curtos.push(+l.toFixed(1)); }
  return { integrado: +integrado.toFixed(2), momentaneoMax: +momMax.toFixed(2), curtoMax: +curtoMax.toFixed(2), curtos };
}

/** Pico de amostra e pico verdadeiro (estimado por sobreamostragem 4x com seno cardinal janelado). */
export function picos(L, R) {
  let amostra = 0;
  for (let i = 0; i < L.length; i++) amostra = Math.max(amostra, Math.abs(L[i]), Math.abs(R[i]));
  const T = 8, fr = [0.25, 0.5, 0.75], k = fr.map((f) => { const c = []; for (let j = -T + 1; j <= T; j++) { const x = j - f; const w = 0.5 + 0.5 * Math.cos((Math.PI * x) / T); c.push(x === 0 ? 1 : (Math.sin(Math.PI * x) / (Math.PI * x)) * w); } return c; });
  let verdadeiro = amostra;
  for (const X of [L, R]) for (let i = T; i < X.length - T; i++) {
    if (Math.abs(X[i]) < amostra * 0.5) continue; // só perto dos picos: o resto não chega lá
    for (const c of k) { let s = 0; for (let j = 0; j < c.length; j++) s += c[j] * X[i - T + 1 + j]; verdadeiro = Math.max(verdadeiro, Math.abs(s)); }
  }
  return { amostraDb: +lin2db(amostra).toFixed(2), verdadeiroDb: +lin2db(verdadeiro).toFixed(2) };
}

/** Energia acima de 6 kHz (passa-alta de quarta ordem, dois biquads de Butterworth) em fatias de 0,5 ms. */
export function energiaNoAgudo(L, R, taxa = TAXA) {
  const N = L.length;
  const w = Math.tan((Math.PI * 6000) / taxa);
  const bq = (q) => { const n = 1 / (1 + w / q + w * w); return [n, -2 * n, n, 2 * (w * w - 1) * n, (1 - w / q + w * w) * n]; };
  let entrada = new Float64Array(N); for (let i = 0; i < N; i++) entrada[i] = (L[i] + R[i]) * 0.5;
  for (const [b0, b1, b2, a1, a2] of [bq(0.5412), bq(1.3066)]) {
    const y = new Float64Array(N); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < N; i++) { const v = entrada[i], o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o; }
    entrada = y;
  }
  const Q = Math.round(taxa * 0.0005), nq = Math.floor(N / Q), E = new Float64Array(nq);
  for (let k = 0; k < nq; k++) { let s = 0; for (let i = k * Q; i < (k + 1) * Q; i++) s += entrada[i] * entrada[i]; E[k] = s / Q; }
  // M: o máximo de três fatias seguidas (1,5 ms), a mesma janela que a emenda olha
  const M = new Float64Array(nq); for (let k = 0; k + 2 < nq; k++) M[k] = Math.max(E[k], E[k + 1], E[k + 2]);
  return { E, M, Q, nq };
}
const mediana = (a) => { const v = [...a].sort((x, y) => x - y); return v[v.length >> 1]; };

/**
 * Estalos nas emendas (voz sustentada que entra, voz tonal que sai, voz roubada, rampa de camada, corte de cena).
 * A medida olha a energia acima de 6 kHz no 1,5 ms seguinte à emenda.
 *
 * Medida 2 (a que vale desde a rodada 1, segunda parte): a emenda estala quando o agudo dela passa 12 dB acima do
 * agudo de antes (de 40 a 5 ms antes) E do de depois (de 5 a 40 ms depois), cada lado pela mediana dos máximos de
 * 1,5 ms. Um estalo é um pico isolado: sobe e volta. Um ataque que começa logo antes (o agudo continua depois) e o
 * próprio ciclo de um metal brilhante (um pico a cada período, dos dois lados) não são estalos.
 *
 * Medida 1 (a da primeira parte da rodada, guardada para comparar): o 1,5 ms contra a mediana das fatias de 0,5 ms
 * em volta. Acusava o ciclo da trompa (um pico de 20 dB a cada período: prova em SOM.md, a trompa calada derruba o
 * pico de 21 para 9 dB nos mesmos instantes) e o brilho de um ataque de 10 a 20 ms antes.
 */
export function estalos(L, R, emendas, taxa = TAXA, agudo = null) {
  const { E, M, Q, nq } = agudo || energiaNoAgudo(L, R, taxa);
  const salto = (t) => {
    const k = Math.floor(t / Q); if (k < 90 || k > nq - 90) return null;
    const mx = M[k];
    const viz = []; for (let j = k - 80; j < k - 10; j++) viz.push(E[j]); for (let j = k + 10; j < k + 80; j++) viz.push(E[j]);
    const antes = mediana(M.subarray(k - 80, k - 10)), depois = mediana(M.subarray(k + 10, k + 80));
    // abaixo de -90 dB de energia no agudo não há o que ouvir: não é estalo, é silêncio
    return {
      salto: +(10 * Math.log10((mx + 1e-14) / (Math.max(antes, depois) + 1e-14))).toFixed(1),
      saltoMedida1: +(10 * Math.log10((mx + 1e-14) / (mediana(viz) + 1e-14))).toFixed(1),
      audivel: 10 * Math.log10(mx + 1e-20) > -90,
    };
  };
  const res = [];
  for (const e of emendas) { const s = salto(e.t); if (s) res.push({ ...e, s: +(e.t / taxa).toFixed(4), ...s }); }
  const ruins = res.filter((r) => r.salto >= 12 && r.audivel), ruins1 = res.filter((r) => r.saltoMedida1 >= 12 && r.audivel);
  // a prova de controle: o mesmo teste em instantes sorteados, longe das emendas (a música tem os próprios golpes)
  let s = 12345, ctrl = 0, ctrl1 = 0, nCtrl = 0;
  const N = L.length, tEm = emendas.map((e) => e.t).sort((a, b) => a - b);
  for (let i = 0; i < 4000 && nCtrl < Math.max(400, res.length); i++) {
    s = (s * 1103515245 + 12345) >>> 0; const t = Math.floor((s / 4294967296) * N);
    let lo = 0, hi = tEm.length; while (lo < hi) { const m = (lo + hi) >> 1; if (tEm[m] < t - 0.02 * taxa) lo = m + 1; else hi = m; }
    if (lo < tEm.length && tEm[lo] <= t + 0.02 * taxa) continue;
    const r = salto(t); if (!r) continue; nCtrl++; if (r.salto >= 12 && r.audivel) ctrl++; if (r.saltoMedida1 >= 12 && r.audivel) ctrl1++;
  }
  res.sort((a, b) => b.salto - a.salto);
  return {
    emendas: res.length, estalos: ruins.length, taxaNasEmendas: +(ruins.length / Math.max(1, res.length)).toFixed(4), controle: nCtrl, taxaNoControle: +(ctrl / Math.max(1, nCtrl)).toFixed(4),
    medida1: { estalos: ruins1.length, taxaNasEmendas: +(ruins1.length / Math.max(1, res.length)).toFixed(4), taxaNoControle: +(ctrl1 / Math.max(1, nCtrl)).toFixed(4) },
    pior: res.slice(0, 5), ruins: ruins.slice(0, 10),
  };
}

/**
 * A prova de que a medida 2 ouve: em cada emenda da própria trilha, soma uma voz falsa (uma senoide de 110 a 880 Hz,
 * fase qualquer, 6 dB abaixo do volume da mistura ali) e mede três jeitos de ela acabar ou começar: cortada seca
 * (de cheia a zero numa amostra), começando seca, e saindo na curva suave de 12 ms do motor. A medida tem que pegar
 * quase todos os secos e quase nenhum suave. Uma emenda por vez: cada senoide só existe em volta da sua emenda.
 */
export function provaDeSensibilidade(L, R, emendas, taxa = TAXA, { relDb = -6, max = 300 } = {}) {
  let sem = 777;
  const rnd = () => { sem = (sem * 1103515245 + 12345) >>> 0; return sem / 4294967296; };
  const lista = emendas.filter((e, i) => i % Math.max(1, Math.ceil(emendas.length / max)) === 0);
  const janela = Math.round(0.06 * taxa), fade = Math.round(0.012 * taxa);
  const conta = { corte: 0, entrada: 0, suave: 0, n: 0, corte1: 0, suave1: 0 };
  const xL = new Float32Array(2 * janela), xR = new Float32Array(2 * janela);
  for (const e of lista) {
    const t = e.t; if (t - janela < 0 || t + janela > L.length) continue;
    let soma = 0; for (let i = t - janela; i < t + janela; i++) soma += (L[i] * L[i] + R[i] * R[i]) * 0.5;
    const rms = Math.sqrt(soma / (2 * janela)) || 1e-4, a = rms * Math.SQRT2 * 10 ** (relDb / 20);
    const f = 110 * 2 ** (3 * rnd()), ph = rnd();
    const caso = (forma) => {
      for (let i = 0; i < 2 * janela; i++) {
        const n = i - janela; let g = 0;
        if (forma === 'corte') g = n < 0 ? 1 : 0;
        else if (forma === 'entrada') g = n >= 0 ? 1 : 0;
        else { const u = n < -fade ? 1 : n >= 0 ? 0 : -n / fade; g = u * u * (3 - 2 * u); }
        const v = a * g * Math.sin(2 * Math.PI * (ph + (f * n) / taxa));
        xL[i] = L[t - janela + i] + v; xR[i] = R[t - janela + i] + v;
      }
      const r = estalos(xL, xR, [{ t: janela, o: forma }], taxa);
      return [r.estalos > 0, r.medida1.estalos > 0];
    };
    conta.n++;
    const [c2, c1] = caso('corte'), [s2, s1] = caso('suave');
    if (c2) conta.corte++; if (c1) conta.corte1++;
    if (caso('entrada')[0]) conta.entrada++;
    if (s2) conta.suave++; if (s1) conta.suave1++;
  }
  const pct = (x) => +((100 * x) / Math.max(1, conta.n)).toFixed(1);
  return { emendas: conta.n, nivelDb: relDb, corteSecoPego: pct(conta.corte), entradaSecaPega: pct(conta.entrada), saidaSuaveAcusada: pct(conta.suave), medida1: { corteSecoPego: pct(conta.corte1), saidaSuaveAcusada: pct(conta.suave1) } };
}

const PERCUSSAO = new Set(['taiko', 'tamborBaixo', 'tom', 'bumbo', 'caixa', 'aro', 'chimbal', 'prato', 'pratoSubida', 'sopro', 'subida', 'rumor', 'estrondo', 'entulho', 'pedra', 'agua', 'estouro', 'chiado', 'palma', 'bloco', 'apito']);
const ATAQUE_LENTO = new Set(['cordas', 'tremolo', 'flauta', 'trompa', 'trompaBaixa', 'coro', 'coroO', 'bordao', 'baixo']);
/**
 * O espião do motor: guarda as emendas que a medida de estalos confere e os ataques de propósito (golpes de
 * tambor, cordas pinçadas, sinos), para que uma emenda que caia junto de um golpe não seja confundida com ele.
 */
const GRANULAR = new Set(['chiado', 'entulho', 'agua', 'palma']); // vivem de estalidos de propósito (fagulha, pedra, bolha)
export function espiao() {
  const emendas = [], ataques = [], granulos = [], abertos = new Map();
  let id = 0;
  const fn = (e) => {
    if (e.tipo === 'voz+') {
      if (ATAQUE_LENTO.has(e.inst)) emendas.push({ t: e.t, o: `entra ${e.inst}` }); else ataques.push(e.t);
      if (GRANULAR.has(e.inst)) { const k = `${e.inst}:${id++}`; abertos.set(k, e.t); granulos.push([e.t, Infinity, k]); }
    } else if (e.tipo === 'voz-') {
      if (!PERCUSSAO.has(e.inst)) emendas.push({ t: e.t, o: `${e.roubada ? 'roubada' : 'sai'} ${e.inst}` });
      if (GRANULAR.has(e.inst)) { const g = granulos.find((x) => x[1] === Infinity && x[2].startsWith(`${e.inst}:`) && x[0] <= e.t); if (g) g[1] = e.t; }
    } else if (e.tipo === 'rampa') emendas.push({ t: e.t, o: `rampa ${e.parte}` }, { t: e.fim, o: `fim da rampa ${e.parte}` });
  };
  fn.emendas = emendas; fn.ataques = ataques; fn.granulos = granulos;
  /**
   * As emendas longe de qualquer ataque (de 3 ms antes a 8 ms depois) e fora da vida de um som de estalidos: só
   * nelas um salto no agudo seria um estalo sem motivo.
   */
  fn.limpas = (taxa = TAXA) => {
    const a = [...ataques].sort((x, y) => x - y), antes = 0.003 * taxa, depois = 0.008 * taxa;
    const perto = (t) => { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < t - depois) lo = m + 1; else hi = m; } return lo < a.length && a[lo] <= t + antes; };
    const emGrao = (t) => granulos.some(([i, f]) => t >= i && t <= f);
    return emendas.filter((e) => !perto(e.t) && !emGrao(e.t));
  };
  return fn;
}

// ------------------------------------------------------------------ masterização e WAV
/** O pico verdadeiro amostra a amostra (sobreamostragem 4x): o maior valor entre esta amostra e a seguinte. */
function picoPorAmostra(L, R) {
  const T = 8, N = L.length, tp = new Float32Array(N);
  const k = [0.25, 0.5, 0.75].map((f) => { const c = new Float64Array(2 * T); for (let j = -T + 1; j <= T; j++) { const x = j - f; const w = 0.5 + 0.5 * Math.cos((Math.PI * x) / T); c[j + T - 1] = x === 0 ? 1 : (Math.sin(Math.PI * x) / (Math.PI * x)) * w; } return c; });
  for (let i = 0; i < N; i++) {
    let p = Math.max(Math.abs(L[i]), Math.abs(R[i]));
    if (i >= T - 1 && i + T < N && p > 1e-4) for (const X of [L, R]) for (const c of k) { let s = 0; for (let j = 0; j < 2 * T; j++) s += c[j] * X[i - T + 1 + j]; if (Math.abs(s) > p) p = Math.abs(s); }
    tp[i] = p;
  }
  return tp;
}

function limitar(L, R, ganho, teto, taxa, tp) {
  const lim = new Limitador(taxa, { teto }), D = lim.dL.length, N = L.length;
  const oL = new Float32Array(N), oR = new Float32Array(N), um = db(-1), tres = db(-3);
  let n1 = 0, n3 = 0;
  for (let i = 0; i < N + D; i++) {
    lim.passo(i < N ? L[i] * ganho : 0, i < N ? R[i] * ganho : 0, tp ? (i < N ? tp[i] * ganho : 0) : undefined);
    if (i >= D) { oL[i - D] = lim.L; oR[i - D] = lim.R; if (lim.g < um) n1++; if (lim.g < tres) n3++; }
  }
  // quanto tempo o limitador trabalha (mais de 1 dB e mais de 3 dB): diz se ele só segura os golpes ou se esmaga tudo
  return { L: oL, R: oR, reducaoDb: +lin2db(1 - lim.reducao).toFixed(2), tempoAcima1dB: +(n1 / taxa).toFixed(2), tempoAcima3dB: +(n3 / taxa).toFixed(2) };
}

/**
 * Leva à sonoridade-alvo (LUFS integrado) com o limitador do motor, que no vídeo olha o pico verdadeiro (entre as
 * amostras, sobreamostrado 4x): o teto vale também depois do codificador. Ou, com `ganhoDb`, um ganho fixo.
 */
export function masterizar(L, R, { alvo = -15, teto = -1.5, ganhoDb = null, taxa = TAXA, entra = 0.02, sai = 0 } = {}) {
  const tp = picoPorAmostra(L, R);
  let g = ganhoDb ?? alvo - sonoridade(L, R, taxa).integrado, s = limitar(L, R, db(g), teto, taxa, tp);
  if (ganhoDb == null) for (let k = 0; k < 4; k++) {
    const medido = sonoridade(s.L, s.R, taxa).integrado;
    if (Math.abs(medido - alvo) < 0.05) break;
    g += alvo - medido; s = limitar(L, R, db(g), teto, taxa, tp);
  }
  // entrada e saída suaves (o vídeo começa e termina sem degrau)
  const ne = Math.round(entra * taxa), ns = Math.round(sai * taxa), N = s.L.length;
  for (let i = 0; i < ne && i < N; i++) { const k = i / ne; s.L[i] *= k; s.R[i] *= k; }
  for (let i = 0; i < ns && i < N; i++) { const k = (i / ns) ** 1.5; s.L[N - 1 - i] *= k; s.R[N - 1 - i] *= k; }
  return { ...s, ganhoDb: +g.toFixed(2) };
}

/** WAV PCM de 24 bits, estéreo. */
export function escreverWav(caminho, L, R, taxa = TAXA) {
  const N = L.length, bytes = 3, dados = N * 2 * bytes, b = Buffer.alloc(44 + dados);
  b.write('RIFF', 0); b.writeUInt32LE(36 + dados, 4); b.write('WAVE', 8); b.write('fmt ', 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(taxa, 24);
  b.writeUInt32LE(taxa * 2 * bytes, 28); b.writeUInt16LE(2 * bytes, 32); b.writeUInt16LE(8 * bytes, 34); b.write('data', 36); b.writeUInt32LE(dados, 40);
  let o = 44;
  for (let i = 0; i < N; i++) for (const X of [L, R]) {
    const v = Math.max(-8388608, Math.min(8388607, Math.round(Math.max(-1, Math.min(1, X[i])) * 8388607)));
    b.writeIntLE(v, o, 3); o += 3;
  }
  mkdirSync(dirname(caminho), { recursive: true });
  writeFileSync(caminho, b);
}

/** Lê um WAV PCM (16 ou 24 bits) ou float de 32 bits. */
export function lerWav(caminho) {
  const b = readFileSync(caminho);
  let p = 12, fmt = null, dados = null;
  while (p + 8 <= b.length) { const id = b.toString('ascii', p, p + 4), n = b.readUInt32LE(p + 4); if (id === 'fmt ') fmt = b.subarray(p + 8, p + 8 + n); if (id === 'data') dados = b.subarray(p + 8, p + 8 + n); p += 8 + n + (n & 1); }
  const formato = fmt.readUInt16LE(0), canais = fmt.readUInt16LE(2), taxa = fmt.readUInt32LE(4), bits = fmt.readUInt16LE(14), by = bits / 8, N = Math.floor(dados.length / (by * canais));
  const L = new Float32Array(N), R = new Float32Array(N);
  for (let i = 0; i < N; i++) for (let c = 0; c < Math.min(2, canais); c++) {
    const o = (i * canais + c) * by;
    const v = formato === 3 ? dados.readFloatLE(o) : bits === 16 ? dados.readInt16LE(o) / 32768 : dados.readIntLE(o, 3) / 8388608;
    (c ? R : L)[i] = v; if (canais === 1) R[i] = v;
  }
  return { L, R, taxa };
}

/** As medidas de um trecho pronto (o que vai para a tabela de SOM.md). */
export function medir(L, R, taxa = TAXA) {
  const s = sonoridade(L, R, taxa), p = picos(L, R);
  let cortadas = 0; for (let i = 0; i < L.length; i++) if (Math.abs(L[i]) >= 0.9999 || Math.abs(R[i]) >= 0.9999) cortadas++;
  let soma = 0, f = 0, ultimo = 0; // centro do espectro por cruzamentos de zero (barato e estável)
  for (let i = 1; i < L.length; i++) { const v = L[i] + R[i]; soma += v * v; if ((v >= 0) !== (ultimo >= 0)) f++; ultimo = v; }
  return { lufs: s.integrado, curtoMax: s.curtoMax, momentaneoMax: s.momentaneoMax, picoDb: p.amostraDb, picoVerdadeiroDb: p.verdadeiroDb, rmsDb: +(10 * Math.log10(soma / L.length / 4 + 1e-20)).toFixed(2), cruzamentosPorSegundo: Math.round((f / L.length) * taxa / 2), cortadas, segundos: +(L.length / taxa).toFixed(3) };
}

/** A medida independente: o filtro ebur128 do ffmpeg (sonoridade integrada, faixa e pico verdadeiro). */
export function ebur128(arquivo) {
  // o ffmpeg escreve o resumo no stderr; o shell junta os dois para o Node ler o resumo
  const txt = execFileSync('sh', ['-c', 'ffmpeg -hide_banner -nostats -i "$1" -map 0:a:0 -af ebur128=peak=true -f null - 2>&1', 'sh', arquivo], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const r = txt.slice(txt.lastIndexOf('Summary:'));
  const num = (re) => { const m = r.match(re); return m ? +m[1] : null; };
  return { lufs: num(/I:\s+(-?[\d.]+) LUFS/), lra: num(/LRA:\s+(-?[\d.]+) LU/), picoVerdadeiroDb: num(/Peak:\s+(-?[\d.]+) dBFS/) };
}

// ------------------------------------------------------------------ a partida de demonstração na tela (vídeo v4)
// O vídeo v4 foi gravado às 17h05 de 01/12/2026; o código da partida daquela hora está no commit bd3ffb3 (17h10).
export const PARTIDA_DO_V4 = 'bd3ffb3';
/** Tira do git, para uma pasta temporária, o código puro da partida de um commit (a partida e o que ela importa). */
export function fixarPartida(commit) {
  const ARQ = ['arena/partida/index.js', 'arena/partida/motor.js', 'arena/partida/regras.js', 'arena/partida/fonte-simulada.js', 'rpg.js', 'arquetipos.js'];
  const pasta = join(tmpdir(), `iaorg-som-partida-${String(commit).replace(/[^\w.-]/g, '')}`, 'public');
  for (const a of ARQ) {
    const destino = join(pasta, a);
    if (existsSync(destino)) continue;
    const txt = execFileSync('git', ['-C', RAIZ, 'show', `${commit}:public/${a}`], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    mkdirSync(dirname(destino), { recursive: true }); writeFileSync(destino, txt);
  }
  return pasta;
}
// O roteiro de gravação (gravar-v4.sh): oito trechos, cada um uma página nova com ?t= (segundo de tela) e
// ?manual=1, e N quadros a 12 por segundo, cada quadro andando 1/12 s de tela em três passos de 1/36 s.
// O enquadramento de partida de cada trecho vem do registro da gravação (v4.log).
export const TRECHOS_V4 = [
  { nome: 'a-choque-torre', t: 56, quadros: 222, cam: [-36.3, 36.1], zoom: 8.5 },
  { nome: 'b-abate', t: 82.5, quadros: 66, cam: [-36.3, 36.1], zoom: 8.5 },
  { nome: 'c-guardiao-surge', t: 133.6, quadros: 90, cam: [-34.6, 34.9], zoom: 7 },
  { nome: 'd-guardiao-luta', t: 148, quadros: 96, cam: [33.4, 38.1], zoom: 5.8 },
  { nome: 'e-guardiao-cai', t: 165.8, quadros: 62, cam: [33.4, 38.1], zoom: 5.8 },
  { nome: 'f-suprema', t: 197.6, quadros: 65, cam: [-34.1, 34.4], zoom: 7 },
  { nome: 'g-mensageiro', t: 243.4, quadros: 108, cam: [-36.7, 37], zoom: 7 },
  { nome: 'h-nucleo', t: 293, quadros: 168, cam: [-36.7, 37], zoom: 7 },
];

/**
 * A linha do tempo do vídeo: refaz, quadro a quadro, o que a página fez em cada trecho (public/arena/main.js: a
 * tabela tela → partida com a aceleração dos trechos calmos, o andar da partida, a fila de quedas do palco com o
 * aviso de 1,5 s e o espaço de 3,2 s, e a câmera lenta que o elenco pede na suprema e no Guardião vencido).
 * Cada lance cai no primeiro quadro que o mostra. A câmera é a do registro, levada pelo diretor aos lances grandes.
 */
export async function linhaDoVideoV4({ trechos = TRECHOS_V4, partidaDe = PARTIDA_DO_V4 } = {}) {
  // a partida do vídeo é a do código de quando ele foi gravado (as regras seguem mudando na pasta de trabalho)
  const pasta = partidaDe ? fixarPartida(partidaDe) : join(RAIZ, 'public');
  const P = await import(join(pasta, 'arena/partida/index.js'));
  const F = await import(join(pasta, 'arena/partida/fonte-simulada.js'));
  const E = await import('../public/arena/som/espaco.js');
  const planta = await import('../public/arena/planta.js');
  // (cópia de main.js, criarPartida: os lances "calmos" não seguram o ritmo da tela)
  const CALMOS = new Set(['heroi_trabalha', 'trabalho_longo', 'heroi_descansa', 'mana', 'dia', 'noite', 'habilidade', 'pausa', 'nivel', 'item', 'classe']);
  const montar = () => {
    const grav = F.partidaDeDemonstracao(), env = grav.envelopes, t0 = env[0].em - 3000;
    const { lances } = P.tocar(grav, env.at(-1).em + 6 * 3600_000);
    const fimL = lances.find((l) => l.tipo === 'partida_fim'), fimM = fimL ? fimL.em : env.at(-1).em;
    const vivos = lances.filter((l) => !CALMOS.has(l.tipo)).map((l) => l.em);
    const tab = [t0]; let m = t0, j = 0;
    while (m < fimM + 2000 && tab.length < 200_000) { while (j < vivos.length && vivos[j] <= m) j++; const prox = j < vivos.length ? vivos[j] : fimM; const k = Math.max(1, Math.min(8, (prox - m) / 1000 / 2.5)); m += 100 * k; tab.push(m); }
    return { env, tab, i: 0, partida: P.novaPartida({ ...grav.config, versao: grav.regras, simulacao: true }) };
  };
  const emTela = (D, t) => { const f = t / 0.1, i = Math.floor(f); if (i >= D.tab.length - 1) return D.tab.at(-1) + (t - (D.tab.length - 1) * 0.1) * 1000; return D.tab[i] + (D.tab[i + 1] - D.tab[i]) * (f - i); };
  const contextoDe = (r) => ({ falhas: r?.placar?.falhasAbertas ?? 0, guardioes: (r?.guardiao || []).filter(Boolean).length, noite: r?.relogio ? !r.relogio.dia : false, mana: r?.mana?.faixa || 'cheia' });

  const eventos = [], marcas = [];
  let inicio = 0;
  for (const T of trechos) {
    const D = montar();
    const andar = (ate) => { const novos = []; while (D.i < D.env.length && D.env[D.i].em <= ate) novos.push(...P.aplicar(D.partida, D.env[D.i++])); novos.push(...P.avancar(D.partida, ate)); return novos; };
    let tTela = T.t;
    andar(emTela(D, tTela));
    let ret = P.retrato(D.partida);
    let cam = { alvo: T.cam, zoom: T.zoom };
    // o diretor vai ao choque (uma onda nossa segurando tropas adversárias): a câmera do registro é a do primeiro
    // quadro, ainda saindo da vista de luta; logo depois ela está no choque
    for (let r = 0; r < 3; r++) { const o = ret.rotas?.[r]?.ondas?.find((x) => x.estado === 'choque'); if (o) { const p = planta.naCurva(planta.ROTAS[r], o.pos * planta.ROTAS[r].comp); cam = { alvo: [p.x, p.z], zoom: 8.5 }; break; } }
    eventos.push({ t: inicio, contexto: { ...contextoDe(ret), corte: true } });
    marcas.push({ t: inicio, o: `corte: ${T.nome}`, ...contextoDe(ret) });
    // o palco (main.js): a fila de quedas, uma por vez, com aviso de 1,5 s
    const palco = { tempo: 0, fila: [], prox: 0 };
    let lento = 1, lentoAte = -1, visual = 0;
    const d = 1 / 36;
    const tQuadro = (sub) => inicio + Math.ceil(sub / 3) / 12;
    const ouvir = (pos, centro) => (centro ? { pan: 0, perto: 1 } : E.ouvir(pos, E.cameraAproximada(cam.alvo, cam.zoom)));
    for (let sub = 1; sub <= (T.quadros - 1) * 3; sub++) {
      const dt = d * (visual < lentoAte ? lento : 1);
      visual += dt; tTela += dt;
      const novos = andar(emTela(D, tTela));
      ret = P.retrato(D.partida);
      const t = tQuadro(sub);
      for (const l of novos) {
        if (l.tipo === 'torre_cai' || l.tipo === 'nucleo_cai') palco.fila.push({ tipo: l.tipo === 'torre_cai' ? 'torre' : 'nucleo', id: l.torre || `nucleo-${l.lado}`, lado: l.lado });
        // o elenco pede câmera lenta: a suprema (0,35 por 0,9 s de tela) e o Guardião vencido (0,5 por 1,1 s)
        if (l.tipo === 'suprema') { lento = 0.35; lentoAte = visual + 0.9; }
        if (l.tipo === 'guardiao_vencido') { lento = 0.5; lentoAte = visual + 1.1; }
        // o diretor leva a câmera aos lances grandes (diretor.js e efeitos.js)
        let centro = false;
        if (l.tipo === 'guardiao_surge' || l.tipo === 'guardiao_vencido') { const C = planta.COVAS.find((k) => k.lado === l.cova); if (C) cam = { alvo: C.pos, zoom: 5.8 }; centro = true; }
        if (l.tipo === 'suprema' || l.tipo === 'mensageiro' || l.tipo === 'partida_fim') centro = true;
        const pos = E.ondeDoLance(l, ret) || (l.heroi ? E.ondeDoHeroi(l.heroi, ret) : null);
        const { pan, perto } = ouvir(pos, centro);
        eventos.push({ t, lance: l, pan, perto, contexto: contextoDe(ret) });
        marcas.push({ t: +t.toFixed(3), o: l.tipo, pan, perto });
      }
      // palcoPasso
      palco.tempo += dt;
      if (palco.fila.length && palco.fila[0].em == null && palco.tempo >= palco.prox - 1.5) {
        const q = palco.fila[0]; q.em = Math.max(palco.prox, palco.tempo + 1.5);
        if (q.tipo === 'torre') { const Tt = planta.TORRES.find((x) => x.id === q.id); if (Tt) cam = { alvo: [Tt.pos[0], Tt.pos[1] + 1], zoom: 5.6 }; }
        eventos.push({ t, prequeda: q, pan: 0, perto: 1 }); marcas.push({ t: +t.toFixed(3), o: `aviso de queda ${q.id}` });
      }
      if (palco.fila.length && palco.fila[0].em != null && palco.tempo >= palco.fila[0].em) {
        const q = palco.fila.shift();
        if (q.tipo === 'nucleo') cam = { alvo: planta.NUCLEO[q.lado], zoom: 2.3 };
        palco.prox = palco.tempo + (q.tipo === 'nucleo' ? 6 : 3.2);
        eventos.push({ t, queda: q, pan: 0, perto: 1 }); marcas.push({ t: +t.toFixed(3), o: `queda ${q.id}` });
      }
    }
    inicio += T.quadros / 12;
  }
  return { eventos, marcas, segundos: inicio };
}

// ------------------------------------------------------------------ o episódio (?fonte=nossa&episodio=N)
// A trilha do vídeo do episódio refaz, passo a passo, o que a página toca com ?episodio=N&manual=1 (main.js): 12
// quadros por segundo, cada quadro em três passos de 1/36 s; os segmentos do roteiro levam o segundo de tela à hora
// da partida; o passo que cruza um corte remonta a partida em silêncio; os lances que a página toca vão ao motor no
// segundo de tela em que saem. As nossas ações (`acao`) ficam na frente, no centro; os lances do jogo ficam ao fundo,
// pela rota. O Guardião não aparece no episódio: o incidente é o Apagão (a música some até a luz voltar) e a
// auditoria é a lente no Tribunal (public/arena/som/episodio.js). Por cima, a lista `som` do roteiro: as cenas que o
// elenco encena sem lance e as ordens para a música. Tudo é lido da pasta local (fora do git): aqui, só nomes de campo.
const LOCAL_NOSSA = process.env.IAORG_LOCAL || join(RAIZ, 'public/arena/local/nossa-partida');
export async function linhaDoEpisodio(num = 1, { local = LOCAL_NOSSA, fps = 12 } = {}) {
  const ler = (f) => JSON.parse(readFileSync(join(local, f), 'utf8'));
  const E = ler(`roteiro-episodio-${num}.json`), g = ler('gravacao.json');
  let elenco = null; try { elenco = ler('elenco-real.json'); } catch { /* sem elenco: os nomes da gravação */ }
  const P = await import('../public/arena/partida/index.js');
  // a gravação como a página monta (main.js, lerNossa): o elenco casa com os heróis pelo nome
  const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const herois = (g.config.herois || []).map((h) => {
    const r = (elenco?.herois || []).find((x) => norm(x.nome) === norm(h.nome) || norm(x.id) === norm(h.quem) || (x.apelidos || []).some((a) => norm(a) === norm(h.nome) || norm(a) === norm(h.quem)));
    if (!r) return h;
    const tipo = r.tipo === 'agente' || r.tipo === 'pessoa' ? r.tipo : null;
    return { ...h, nome: r.nome || h.nome, ...(tipo ? { tipo, agente: tipo === 'agente' } : {}), ...(r.papel ? { papel: r.papel } : {}), ...(r.epiteto ? { epiteto: r.epiteto } : {}) };
  });
  const grav = { ...g, config: { ...g.config, herois, ...(elenco?.time ? { time: { nome: elenco.time.nome, marca: elenco.time.marca } } : {}) } };
  // os segmentos e os cortes (main.js, lerEpisodio e naHoraDoEpisodio)
  const S = E.segmentos.filter((s) => s && [s.de, s.ate, s.m0, s.m1].every(Number.isFinite) && s.ate > s.de && s.m1 >= s.m0).sort((a, b) => a.de - b.de);
  const saltos = S.slice(1).filter((s, i) => Math.abs(s.m0 - S[i].m1) > 1).map((s) => s.de);
  const naHora = (t) => { let s = S[0]; for (const x of S) { if (x.de <= t + 1e-9) s = x; else break; } const k = Math.max(0, Math.min(1, (t - s.de) / (s.ate - s.de))); return s.m0 + (s.m1 - s.m0) * k; };
  const duracao = Number.isFinite(+E.duracao) ? +E.duracao : S.at(-1).ate;
  const montar = () => ({ env: grav.envelopes, i: 0, partida: P.novaPartida({ ...grav.config, versao: grav.regras, simulacao: !!(grav.simulacao || grav.config.simulacao) }) });
  const andar = (D, ate) => { const novos = []; while (D.i < D.env.length && D.env[D.i].em <= ate) novos.push(...P.aplicar(D.partida, D.env[D.i++])); novos.push(...P.avancar(D.partida, ate)); return novos; };
  // (o Guardião não conta para a música: no episódio ele não aparece)
  const contexto = (r) => ({ falhas: r?.placar?.falhasAbertas ?? 0, guardioes: 0, noite: r?.relogio ? !r.relogio.dia : false, mana: r?.mana?.faixa || 'cheia' });
  const PAN = { cima: -0.35, meio: 0, baixo: 0.35 };
  const eventos = [], marcas = [], contas = {};
  const marcar = (t, o) => { marcas.push({ t: +t.toFixed(3), o }); contas[o] = (contas[o] || 0) + 1; };
  let D = montar(), tTela = 0;
  andar(D, naHora(0));
  eventos.push({ t: 0, contexto: { ...contexto(P.retrato(D.partida)), corte: true } });
  const N = Math.round(duracao * fps), d = 1 / (fps * 3);
  for (let k = 1; k < N; k++) {
    for (let s = 0; s < 3; s++) {
      if (saltos.some((x) => x > tTela + 1e-9 && x <= tTela + d + 1e-9)) {
        tTela += d; D = montar(); andar(D, naHora(tTela));
        eventos.push({ t: tTela, contexto: { ...contexto(P.retrato(D.partida)), corte: true } }); marcar(tTela, 'corte');
        continue;
      }
      tTela += d;
      const novos = andar(D, naHora(tTela));
      if (!novos.length) continue;
      const c = contexto(P.retrato(D.partida));
      for (const l of novos) {
        const gd = deixaDoGuardiao(l);
        if (gd) {
          eventos.push({ t: tTela, deixa: { o: gd } }); marcar(tTela, `deixa:${gd}`);
          // o Apagão: a música some com as lâmpadas e volta com a luz (ou no corte seguinte)
          if (gd === 'apagao') eventos.push({ t: tTela + 0.02, musica: { faz: 'corta', seg: 900 } });
          if (gd === 'volta') eventos.push({ t: tTela + 0.6, musica: { faz: 'solta' } });
          continue;
        }
        if (l.tipo === 'guardiao_surge' || l.tipo === 'guardiao_vencido') continue; // (o da fila: a tela não mostra)
        const ep = noEpisodio(l, E);
        if (ep === 'marco') { eventos.push({ t: tTela, deixa: { o: 'marco' }, }); marcar(tTela, 'deixa:marco'); continue; }
        if (ep === 'mudo') { marcar(tTela, `mudo:${l.tipo}`); continue; }
        const nossa = l.tipo === 'acao';
        eventos.push({ t: tTela, lance: l, pan: nossa ? 0 : PAN[l.rota] ?? 0, perto: nossa ? 1 : 0.5, contexto: c });
        marcar(tTela, nossa ? `acao:${l.acao}` : l.tipo);
      }
    }
  }
  for (const x of E.som || []) {
    if (!x || !Number.isFinite(+x.de)) continue;
    if (x.o === 'musica') eventos.push({ t: +x.de + 0.02, musica: x }); else eventos.push({ t: +x.de, deixa: x });
    marcar(+x.de, x.o === 'musica' ? `musica:${x.faz}` : `deixa:${x.o}`);
  }
  eventos.sort((a, b) => a.t - b.t);
  marcas.sort((a, b) => a.t - b.t);
  return { eventos, marcas, contas, segundos: N / fps, saltos };
}

/** A trilha do episódio, masterizada, em WAV (e as marcas e as medidas ao lado). */
async function trilhaDoEpisodio(num, pasta) {
  mkdirSync(pasta, { recursive: true });
  const linha = await linhaDoEpisodio(num);
  writeFileSync(join(pasta, `linha-do-episodio-${num}.json`), JSON.stringify({ contas: linha.contas, marcas: linha.marcas }, null, 0));
  const r = renderizar({ eventos: linha.eventos, segundos: linha.segundos });
  const s = masterizar(r.L, r.R, { alvo: -16, teto: -1.5, sai: 1.5 });
  const wav = join(pasta, `trilha-episodio-${num}.wav`);
  escreverWav(wav, s.L, s.R);
  const md = medir(s.L, s.R);
  const resumo = { wav, segundos: linha.segundos, medidas: md, ganhoDb: s.ganhoDb, limitadorDb: s.reducaoDb, tempoReal: +r.tempoReal.toFixed(1), erros: r.motor.erros, contas: linha.contas, vozes: r.motor.contas };
  writeFileSync(join(pasta, `medidas-episodio-${num}.json`), JSON.stringify(resumo, null, 1));
  console.log(`trilha do episódio ${num}: ${wav} · ${linha.segundos} s · ${md.lufs} LUFS, pico ${md.picoDb} dBFS (verdadeiro ${md.picoVerdadeiroDb}) · ganho ${s.ganhoDb} dB · ${r.tempoReal.toFixed(1)}x tempo real · erros ${r.motor.erros}`);
  console.log(`o que soou: ${Object.entries(linha.contas).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
  return resumo;
}

// ------------------------------------------------------------------ as prévias
// a pasta de apoio da obra (fora do repositório), como em scripts/interna.sh: IAORG_APOIO muda o lugar
const APOIO = process.env.IAORG_APOIO || '/hd/home/obra/iaorg-apoio';
const PASTA_PADRAO = join(APOIO, 'som', 'r1');

/** Os sons de lance para as prévias: cada lance e as variações que mudam o som. */
export function listaDePrevias() {
  const L = [];
  const add = (nome, eventos, seg) => L.push({ nome, eventos, segundos: seg });
  for (const tropa of ['feat', 'fix', 'refactor', 'perf', 'test', 'docs', 'chore']) add(`onda_sai-${tropa}`, [{ t: 0.1, lance: { tipo: 'onda_sai', tropa, tamanho: 'm' } }], 1.6);
  add('onda_sai-feat-grande', [{ t: 0.1, lance: { tipo: 'onda_sai', tropa: 'feat', tamanho: 'g' } }], 1.6);
  add('onda_cruza', [{ t: 0.1, lance: { tipo: 'onda_cruza' } }], 1.6);
  add('onda_chega', [{ t: 0.1, lance: { tipo: 'onda_chega' } }], 1.8);
  add('onda_recua', [{ t: 0.1, lance: { tipo: 'onda_recua' } }], 1.6);
  for (const fase of ['aberto', 'revisao', 'aprovado', 'mesclado']) add(`cerco-${fase}`, [{ t: 0.1, lance: { tipo: 'cerco', fase } }], 2);
  add('adversarias_surgem', [{ t: 0.1, lance: { tipo: 'adversarias_surgem', motivo: 'teste', forca: 3 } }], 2.6);
  add('adversarias_surgem-ci', [{ t: 0.1, lance: { tipo: 'adversarias_surgem', motivo: 'ci', forca: 4 } }], 2.6);
  add('adversarias_abatidas', [{ t: 0.1, lance: { tipo: 'adversarias_abatidas' } }], 2.6);
  add('pressao', [{ t: 0.1, lance: { tipo: 'pressao', nivel: 2 } }], 1.6);
  add('habilidade-criar-fraca', [{ t: 0.1, lance: { tipo: 'habilidade', familia: 'criar', escala: 'pequena', energia: 0.2 } }], 2);
  add('habilidade-lancar-forte', [{ t: 0.1, lance: { tipo: 'habilidade', familia: 'lancar', escala: 'grande', energia: 1 } }], 2.2);
  add('suprema', [{ t: 0.1, lance: { tipo: 'suprema', familia: 'lancar', escala: 'epica', energia: 0.9 } }], 4.5);
  add('invocacao', [{ t: 0.1, lance: { tipo: 'invocacao', n: 4 } }], 1.8);
  add('invocacao-desfaz', [{ t: 0.1, lance: { tipo: 'invocacao', n: 0 } }], 1.6);
  add('sequencia', [{ t: 0.1, lance: { tipo: 'sequencia', n: 3, fase: 'abre' } }], 1.8);
  add('sequencia-fecha', [{ t: 0.1, lance: { tipo: 'sequencia', n: 3, fase: 'fecha' } }], 1.6);
  add('torre_dano', [{ t: 0.1, lance: { tipo: 'torre_dano', torre: 'eles-cima-1', vida: 0.5 } }], 2);
  add('torre_cai', [{ t: 0.1, lance: { tipo: 'torre_cai', torre: 'eles-cima-1', lado: 'eles' } }, { t: 0.1, prequeda: { tipo: 'torre', id: 'eles-cima-1' } }, { t: 1.6, queda: { tipo: 'torre', id: 'eles-cima-1' } }], 7.5);
  add('nucleo_cai', [{ t: 0.1, lance: { tipo: 'nucleo_cai', lado: 'eles', fim: 'vitoria' } }, { t: 0.1, prequeda: { tipo: 'nucleo', id: 'nucleo-eles' } }, { t: 1.6, queda: { tipo: 'nucleo', id: 'nucleo-eles', lado: 'eles' } }], 8);
  add('guardiao_surge', [{ t: 0.1, lance: { tipo: 'guardiao_surge', cova: 'nos' } }], 4);
  add('guardiao_vencido', [{ t: 0.1, lance: { tipo: 'guardiao_vencido', cova: 'nos' } }], 6);
  add('mensageiro', [{ t: 0.1, lance: { tipo: 'mensageiro', ok: true } }], 10.5);
  add('mensageiro-falhou', [{ t: 0.1, lance: { tipo: 'mensageiro', ok: false } }], 2.4);
  add('mensageiro-volta', [{ t: 0.1, lance: { tipo: 'mensageiro', ok: true, volta: true } }], 1.8);
  for (const faixa of ['cheia', 'meia', 'baixa', 'vazia']) add(`mana-${faixa}`, [{ t: 0.1, lance: { tipo: 'mana', faixa } }], 2);
  add('nivel', [{ t: 0.1, lance: { tipo: 'nivel', nivel: 5 } }], 2);
  add('classe', [{ t: 0.1, lance: { tipo: 'classe', classe: 'lamina' } }], 1.6);
  add('item', [{ t: 0.1, lance: { tipo: 'item', item: 'selo-da-mescla' } }], 2);
  add('heroi_entra', [{ t: 0.1, lance: { tipo: 'heroi_entra' } }], 1.4);
  add('heroi_sai', [{ t: 0.1, lance: { tipo: 'heroi_sai' } }], 1.4);
  add('reuniao', [{ t: 0.1, lance: { tipo: 'reuniao', n: 2 } }], 4);
  add('dia', [{ t: 0.1, lance: { tipo: 'dia' } }], 3);
  add('noite', [{ t: 0.1, lance: { tipo: 'noite' } }], 3);
  add('gesto', [{ t: 0.1, lance: { tipo: 'gesto' } }], 1);
  add('aplauso', [{ t: 0.1, lance: { tipo: 'aplauso', n: 5 } }], 1.6);
  add('marca', [{ t: 0.1, lance: { tipo: 'marca' } }], 1.2);
  add('chamado', [{ t: 0.1, lance: { tipo: 'chamado' } }], 1.6);
  add('pausa-abre', [{ t: 0.1, lance: { tipo: 'pausa', fase: 'abre' } }], 1.8);
  add('pausa-fecha', [{ t: 0.1, lance: { tipo: 'pausa', fase: 'fecha' } }], 1.6);
  // as nossas ações (lance `acao`): o nome é acao_<tipo>[-variação], para a assinatura comparar tipo com tipo
  const acao = (nome, campos, seg) => add(`acao_${nome}`, [{ t: 0.1, lance: { tipo: 'acao', ...campos } }], seg);
  acao('ordem', { acao: 'ordem', canal: 'voz', forca: 0.8, tamanho: 'media' }, 3);
  acao('ordem-texto', { acao: 'ordem', canal: 'texto', forca: 0.5 }, 3);
  acao('reacao-aprova', { acao: 'reacao', veredito: 'aprova', forca: 0.8 }, 2.6);
  acao('reacao-reprova', { acao: 'reacao', veredito: 'reprova', forca: 0.8 }, 2);
  acao('reacao-pede_mais', { acao: 'reacao', veredito: 'pede_mais' }, 1.8);
  acao('plano', { acao: 'plano', fase: 'abre', passos: 5 }, 1.6);
  acao('plano-passo', { acao: 'plano', fase: 'passo', passo: 3 }, 1);
  acao('plano-fecha', { acao: 'plano', fase: 'fecha' }, 1.8);
  acao('convocacao', { acao: 'convocacao', equipe: 'som', papeis: 4, modelo: 'opus', oficio: 'som' }, 1.8);
  acao('equipe_volta', { acao: 'equipe_volta', equipe: 'som', resultado: 'entregou', nota: 9 }, 1.6);
  acao('equipe_volta-caiu', { acao: 'equipe_volta', equipe: 'som', resultado: 'caiu' }, 1.6);
  acao('juri', { acao: 'juri', fase: 'voto', juiz: 1, nota: 9 }, 0.8);
  acao('juri-aprovado', { acao: 'juri', fase: 'fecha', mediana: 9.5, resultado: 'aprovado' }, 2.4);
  acao('juri-refaz', { acao: 'juri', fase: 'fecha', mediana: 8, resultado: 'refaz' }, 2);
  acao('captura', { acao: 'captura', fase: 'tira' }, 0.8);
  acao('medida', { acao: 'medida', valor: 9.6, referencia: 9.5, ok: true }, 1.2);
  acao('teste', { acao: 'teste', passou: 44, falhou: 0 }, 1);
  acao('teste-falha', { acao: 'teste', passou: 40, falhou: 4 }, 1);
  acao('envio_git', { acao: 'envio_git', remotos: 2, ok: true }, 2);
  acao('energia', { acao: 'energia', ritmo: 'segura', janela: 0.9 }, 1.4);
  acao('troca_de_conta', { acao: 'troca_de_conta', para: 'c2', motivo: 'cota_semanal' }, 2);
  acao('entrega', { acao: 'entrega', formato: 'video', segundos: 70 }, 2);
  acao('recado', { acao: 'recado', natureza: 'ordem' }, 1);
  acao('portao', { acao: 'portao', estado: 'aberto' }, 2.4);
  acao('portao-fechado', { acao: 'portao', estado: 'fechado' }, 1.2);
  acao('interacao_negocio', { acao: 'interacao_negocio', lado: 'cliente', fase: 'chega' }, 1.2);
  acao('interacao_negocio-enviada', { acao: 'interacao_negocio', lado: 'cliente', fase: 'enviada' }, 1.8);
  return L;
}

async function previas(pasta, { ganhoDb } = {}) {
  mkdirSync(pasta, { recursive: true });
  const tabela = [];
  const gravar = (nome, r, op) => { const s = masterizar(r.L, r.R, op); const arq = join(pasta, `${nome}.wav`); escreverWav(arq, s.L, s.R); const md = medir(s.L, s.R); tabela.push({ nome, arquivo: arq, ...md, ganhoDb: s.ganhoDb, tempoReal: +r.tempoReal.toFixed(1), antesLufs: sonoridade(r.L, r.R).integrado }); console.log(`${nome}: ${md.lufs} LUFS, pico ${md.picoDb} dBFS (verdadeiro ${md.picoVerdadeiroDb}), ${md.segundos} s`); return s; };
  // o tema: uma volta inteira (A, B, C em calma; D com o metal: o clímax) e a vitória para fechar
  const passoC = (60 / 90) * 4;
  const tema = renderizar({ segundos: 32 * passoC + 12, preparar: (m) => { m.agendar(Math.round((24 * passoC + 0.05) * TAXA), () => m.impacto(0.9, 8, 'D')); m.agendar(Math.round((32 * passoC + 0.05) * TAXA), () => { m.est.fim = 'vitoria'; m.iniciarDeixa('vitoria'); }); } });
  gravar('tema', tema, { alvo: -15, sai: 2.5 });
  // as três camadas, 60 s cada
  gravar('camada-calma', renderizar({ segundos: 60 }), { alvo: -15, sai: 2 });
  gravar('camada-tensao', renderizar({ segundos: 60, eventos: [{ t: 0, contexto: { falhas: 2 } }] }), { alvo: -15, sai: 2 });
  gravar('camada-climax', renderizar({ segundos: 60, eventos: [{ t: 0, contexto: { falhas: 1 } }], preparar: (m) => m.agendar(Math.round(0.05 * TAXA), () => m.impacto(0.9, 23, 'A')) }), { alvo: -15, sai: 2 });
  // o lado deles e o Guardião, para comparar com a calma (o mesmo tema em frígio)
  gravar('camada-guardiao', renderizar({ segundos: 30, eventos: [{ t: 0, contexto: { guardioes: 1 } }] }), { alvo: -15, sai: 2 });
  // os mesmos 60 s ao mesmo ganho, para o mixador comparar as camadas entre si
  const g = ganhoDb ?? -15 - sonoridade(tema.L, tema.R).integrado;
  for (const [nome, ev, prep] of [['nivel-calma', []], ['nivel-tensao', [{ t: 0, contexto: { falhas: 2 } }]], ['nivel-climax', [{ t: 0, contexto: { falhas: 1 } }], (m) => m.agendar(Math.round(0.05 * TAXA), () => m.impacto(0.9, 23, 'A'))]]) {
    const r = renderizar({ segundos: 30, eventos: ev, preparar: prep }); const s = masterizar(r.L, r.R, { ganhoDb: g }); const md = medir(s.L, s.R);
    tabela.push({ nome, arquivo: '(só a medida)', ...md, ganhoDb: g });
    console.log(`${nome} (ganho comum ${g.toFixed(1)} dB): ${md.lufs} LUFS`);
  }
  // cada som de lance, sozinho, no ganho do vídeo: os níveis entre eles são os do jogo
  const sons = join(pasta, 'lances'); mkdirSync(sons, { recursive: true });
  const seq = [], indice = [];
  let t = 0;
  for (const p of listaDePrevias()) {
    const musica = false;
    const r = renderizar({ segundos: p.segundos, eventos: p.eventos, musica });
    const s = masterizar(r.L, r.R, { ganhoDb: g, entra: 0 });
    escreverWav(join(sons, `${p.nome}.wav`), s.L, s.R);
    const md = medir(s.L, s.R);
    const ass = assinatura(s.L, s.R);
    tabela.push({ nome: `lance:${p.nome}`, arquivo: join(sons, `${p.nome}.wav`), ...md, ...ass, ganhoDb: g });
    indice.push({ nome: p.nome, inicio: +t.toFixed(2) });
    seq.push(s); t += p.segundos + 0.8;
  }
  // todos em fila, com 0,8 s de silêncio entre um e outro (o teste de reconhecimento usa este arquivo)
  const N = Math.round(t * TAXA), SL = new Float32Array(N), SR = new Float32Array(N);
  let o = 0; for (const s of seq) { SL.set(s.L, o); SR.set(s.R, o); o += s.L.length + Math.round(0.8 * TAXA); }
  escreverWav(join(pasta, 'lances-em-sequencia.wav'), SL, SR);
  writeFileSync(join(pasta, 'lances-em-sequencia.json'), JSON.stringify(indice, null, 1));
  writeFileSync(join(pasta, 'medidas-previas.json'), JSON.stringify(tabela, null, 1));
  console.log(`prévias em ${pasta}: ${tabela.length} medidas`);
  return tabela;
}

/**
 * A assinatura de um som (para provar que cada lance tem um som que é dele): duração acima de -40 dB do pico,
 * altura dominante (autocorrelação no trecho mais forte) e brilho (centro do espectro pela energia da diferença).
 */
export function assinatura(L, R, taxa = TAXA) {
  const N = L.length, x = new Float32Array(N);
  let pico = 0, ip = 0; for (let i = 0; i < N; i++) { x[i] = (L[i] + R[i]) * 0.5; if (Math.abs(x[i]) > pico) { pico = Math.abs(x[i]); ip = i; } }
  if (pico < 1e-6) return { duracao: 0, altura: 0, brilho: 0 };
  // envelope em janelas de 10 ms
  const J = Math.round(0.01 * taxa); let pri = -1, ult = -1;
  for (let k = 0; k * J < N; k++) { let m = 0; for (let i = k * J; i < Math.min(N, (k + 1) * J); i++) m = Math.max(m, Math.abs(x[i])); if (m > pico * 0.01) { if (pri < 0) pri = k; ult = k; } }
  const duracao = +(((ult - pri + 1) * J) / taxa).toFixed(2);
  // altura: autocorrelação normalizada em 80 ms depois do pico, de 60 Hz a 2 kHz
  const a = Math.min(N - 1, ip + Math.round(0.01 * taxa)), n = Math.min(Math.round(0.08 * taxa), N - a - Math.round(taxa / 60) - 1);
  let altura = 0;
  if (n > 200) {
    let melhor = 0, lag = 0; let e0 = 0; for (let i = 0; i < n; i++) e0 += x[a + i] * x[a + i];
    for (let k = Math.round(taxa / 2000); k <= Math.round(taxa / 60); k++) { let s = 0, e1 = 0; for (let i = 0; i < n; i++) { s += x[a + i] * x[a + i + k]; e1 += x[a + i + k] * x[a + i + k]; } const r = s / Math.sqrt(e0 * e1 + 1e-20); if (r > melhor) { melhor = r; lag = k; } }
    altura = melhor > 0.6 ? Math.round(taxa / lag) : 0; // abaixo de 0,6 o som não tem altura definida (ruído, estrondo)
  }
  // brilho: a frequência que a primeira diferença revela (raiz da razão das energias), em Hz
  let e = 0, d = 0; for (let i = 1; i < N; i++) { e += x[i] * x[i]; const v = x[i] - x[i - 1]; d += v * v; }
  const brilho = Math.round((taxa / (2 * Math.PI)) * Math.sqrt(d / (e + 1e-20)));
  return { duracao, altura, brilho };
}

// ------------------------------------------------------------------ o vídeo
async function video(pasta) {
  const ORIG = join(APOIO, 'fotos/arena/sim3/partida-simulada-v4.mp4'), LEVE = join(APOIO, 'fotos/arena/sim3/partida-simulada-v4-leve.mp4');
  mkdirSync(pasta, { recursive: true });
  const linha = await linhaDoVideoV4();
  writeFileSync(join(pasta, 'linha-do-video.json'), JSON.stringify(linha.marcas, null, 1));
  const esp = espiao();
  const r = renderizar({ eventos: linha.eventos, segundos: linha.segundos, espiar: esp });
  const s = masterizar(r.L, r.R, { alvo: -15, teto: -1.5, sai: 1.2 });
  const wav = join(pasta, 'trilha-partida-simulada-v4.wav');
  escreverWav(wav, s.L, s.R);
  const md = medir(s.L, s.R);
  const cortes = linha.marcas.filter((x) => x.o.startsWith('corte')).map((x) => ({ t: Math.round(x.t * TAXA), o: x.o }));
  const conferidas = [...esp.limpas(), ...cortes];
  const est = estalos(s.L, s.R, conferidas);
  est.foraDeAtaque = est.emendas; est.todas = esp.emendas.length + cortes.length;
  est.prova = [provaDeSensibilidade(s.L, s.R, conferidas, TAXA, { relDb: -6 }), provaDeSensibilidade(s.L, s.R, conferidas, TAXA, { relDb: -12 })];
  const reg = r.motor.registro;
  writeFileSync(join(pasta, 'registro-do-motor.json'), JSON.stringify(reg, null, 0));
  console.log(`trilha: ${md.lufs} LUFS, pico ${md.picoDb} dBFS (verdadeiro ${md.picoVerdadeiroDb}), ganho ${s.ganhoDb} dB, limitador até ${s.reducaoDb} dB (${s.tempoAcima1dB} s acima de 1 dB, ${s.tempoAcima3dB} s acima de 3 dB), ${r.tempoReal.toFixed(1)}x tempo real`);
  console.log(`emendas conferidas: ${est.emendas}; estalos (medida 2): ${est.estalos} (${(est.taxaNasEmendas * 100).toFixed(1)}% das emendas; ${(est.taxaNoControle * 100).toFixed(1)}% em ${est.controle} instantes quaisquer); medida 1 (antiga): ${est.medida1.estalos}; pior: ${est.pior.map((p) => `${p.s}s ${p.o} ${p.salto}dB`).join('; ')}`);
  for (const p of est.prova) console.log(`prova da medida (voz falsa ${p.nivelDb} dB, ${p.emendas} emendas): corte seco pego ${p.corteSecoPego}% (medida 1: ${p.medida1.corteSecoPego}%), entrada seca pega ${p.entradaSecaPega}%, saída suave acusada ${p.saidaSuaveAcusada}% (medida 1: ${p.medida1.saidaSuaveAcusada}%)`);
  const saidas = {};
  if (existsSync(ORIG)) {
    const cheio = join(pasta, 'partida-simulada-v4-com-som.mp4'), leve = join(pasta, 'partida-simulada-v4-com-som-leve.mp4');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', ORIG, '-i', wav, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', '-shortest', cheio]);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', existsSync(LEVE) ? LEVE : ORIG, '-i', wav, '-map', '0:v:0', '-map', '1:a:0', ...(existsSync(LEVE) ? ['-c:v', 'copy'] : ['-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-pix_fmt', 'yuv420p']), '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-movflags', '+faststart', '-shortest', leve]);
    for (const [k, arq] of [['cheio', cheio], ['leve', leve]]) saidas[k] = { arquivo: arq, mb: +(statSync(arq).size / 1e6).toFixed(2), ebur128: ebur128(arq) };
    saidas.wav = { arquivo: wav, ebur128: ebur128(wav) };
    console.log(JSON.stringify(saidas, null, 1));
  }
  const resumo = { medidas: md, ganhoDb: s.ganhoDb, limitadorDb: s.reducaoDb, limitadorAcima1dB: s.tempoAcima1dB, limitadorAcima3dB: s.tempoAcima3dB, tempoReal: +r.tempoReal.toFixed(1), estalos: est, saidas, contas: r.motor.contas, erros: r.motor.erros, segundos: linha.segundos };
  writeFileSync(join(pasta, 'medidas-video.json'), JSON.stringify(resumo, null, 1));
  return { ...resumo, linha, registro: reg };
}

// ------------------------------------------------------------------ linha de comando
const arg = (k) => { const a = process.argv.find((x) => x === `--${k}` || x.startsWith(`--${k}=`)); return a == null ? null : a.includes('=') ? a.slice(a.indexOf('=') + 1) : true; };
const principal = resolve(process.argv[1] || '') === fileURLToPath(import.meta.url);
if (principal) {
  (async () => {
    if (arg('medir')) { const w = lerWav(arg('medir')); console.log(JSON.stringify({ ...medir(w.L, w.R, w.taxa), ffmpeg: ebur128(arg('medir')) }, null, 1)); return; }
    if (arg('video')) { const pasta = arg('video') === true ? PASTA_PADRAO : arg('video'); const v = await video(pasta); if (arg('previas')) await previas(arg('previas') === true ? pasta : arg('previas'), { ganhoDb: v.ganhoDb }); return; }
    // --episodio[=1] [--pasta=…]: a trilha do vídeo do episódio (o roteiro e a gravação da pasta local)
    if (arg('episodio')) { const num = arg('episodio') === true ? 1 : +arg('episodio') || 1; await trilhaDoEpisodio(num, arg('pasta') || join(APOIO, 'fotos', 'arena', `episodio${num}`, 'som')); return; }
    if (arg('previas')) { await previas(arg('previas') === true ? PASTA_PADRAO : arg('previas')); return; }
    if (arg('lista')) {
      const eventos = JSON.parse(readFileSync(arg('lista'), 'utf8'));
      const fim = Math.max(0, ...eventos.map((e) => +e.t || 0));
      const r = renderizar({ eventos, segundos: +arg('segundos') || fim + 6, qualidade: arg('qualidade') || 'leve', semente: +arg('semente') || 1 });
      const s = masterizar(r.L, r.R, { alvo: +(arg('alvo') ?? -15), teto: +(arg('teto') ?? -1.5), sai: 1 });
      const saida = arg('saida') || join(RAIZ, 'trilha.wav');
      escreverWav(saida, s.L, s.R);
      console.log(JSON.stringify({ saida, ...medir(s.L, s.R), ganhoDb: s.ganhoDb, tempoReal: +r.tempoReal.toFixed(1), erros: r.motor.erros }, null, 1));
      return;
    }
    console.log('uso: --lista=lances.json --saida=x.wav | --previas[=pasta] | --video[=pasta] | --medir=x.wav');
  })().catch((e) => { console.error(e.stack || e.message); process.exit(1); });
}

export { SONS };
