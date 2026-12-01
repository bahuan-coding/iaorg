// A fonte simulada: um time de mentira, com três perfis de trabalho, para ver a partida antes do trabalho real.
// SEMPRE marcada como simulação: cada envelope leva `sim: true` e a gravação leva `simulacao: true`.
// Determinística: o mesmo pedido com a mesma semente dá os mesmos envelopes (gerador com semente, sem
// Math.random, sem relógio). Pura: serve no navegador e no Node.
//
// Perfis (AR-PART-006):
//   pequenos: muitos commits pequenos, testes a toda hora, push frequente;
//   grandes:  poucos commits grandes, pedidos épicos, muitos subagentes;
//   agente:   um agente de IA que conclui tarefas o dia inteiro, sete dias por semana.
import { ganhar, novaFicha, nivelDe, xpInicial } from '../../rpg.js';
import { tamanhoCommit } from '../../arquetipos.js';
import { VERSAO_REGRAS } from './regras.js';

const SEG = 1000, MIN = 60 * SEG, H = 60 * MIN, DIA = 24 * H;

/** Gerador com semente (mulberry32). */
export function aleatorio(semente = 1) {
  let a = semente >>> 0;
  const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.entre = (x, y) => x + Math.floor(r() * (y - x + 1));
  r.um = (lista) => lista[Math.floor(r() * lista.length)];
  r.chance = (p) => r() < p;
  return r;
}

export const PERFIS = {
  pequenos: { nome: 'muitos commits pequenos', dias: 'uteis', turnoMin: [5, 12], commit: 0.5, linhas: [3, 40], tipos: { fix: 7, test: 3, feat: 2, refactor: 2, chore: 1 },
    teste: 0.4, falha: 0.18, pushCada: 2, prCada: 2, agente: 0.06, paralelo: [1, 3], epica: 0.03, intencoes: { consertar: 5, revisar: 4, melhorar: 3, explorar: 1, conversar: 1 }, tarefas: [1, 3] },
  grandes: { nome: 'poucos commits grandes', dias: 'uteis', turnoMin: [8, 24], commit: 0.11, linhas: [150, 900], tipos: { feat: 6, refactor: 2, perf: 1, docs: 1 },
    teste: 0.3, falha: 0.25, pushCada: 1, prCada: 3, agente: 0.25, paralelo: [2, 8], epica: 0.12, intencoes: { criar: 5, planejar: 4, explorar: 3, ensinar: 1, lancar: 1 }, tarefas: [0, 2] },
  agente: { nome: 'um agente de IA', dias: 'todos', agenteIA: true, turnoMin: [6, 18], commit: 0.3, linhas: [20, 200], tipos: { fix: 3, test: 2, chore: 2, docs: 1 },
    teste: 0.5, falha: 0.15, pushCada: 1, prCada: 4, agente: 0.15, paralelo: [1, 4], epica: 0.02, intencoes: { consertar: 4, revisar: 3, explorar: 2, ensinar: 1 }, tarefas: [5, 10], tiposTarefa: { fix: 4, test: 2, chore: 2, docs: 1 } },
};

// O histórico de commits que a estação manda no SessionStart (90 dias): dá a classe de partida. O agente de IA
// não tem estação: começa aprendiz e ganha classe pelas tarefas.
const HISTORICO = { pequenos: { fix: 14, test: 9, feat: 6, refactor: 3 }, grandes: { feat: 11, refactor: 4, perf: 2 }, agente: {} };

const pesado = (r, pesos) => { const t = Object.values(pesos).reduce((a, b) => a + b, 0); let x = r() * t; for (const [k, v] of Object.entries(pesos)) { x -= v; if (x < 0) return k; } return Object.keys(pesos)[0]; };
const FREQ = ['lendo', 'buscando', 'editando', 'terminal', 'pensando', 'web'];

/**
 * Os eventos de um herói num dia: [em, quem, projeto, ev]. `meiaNoite` é a meia-noite da empresa (em ms UTC).
 * Pessoas trabalham das 9h às 18h, com almoço; o agente, o dia inteiro.
 */
function diaDoHeroi(perfil, quem, projeto, meiaNoite, d, r, cont) {
  const P = PERFIS[perfil], evs = [];
  const semana = new Date(meiaNoite + 12 * H).getUTCDay();
  if (P.dias === 'uteis' && (semana === 0 || semana === 6)) return evs;
  const ag = P.agenteIA ? { agente: true } : {};
  const add = (t, ev) => evs.push([Math.floor(t), quem, projeto, { ...ev, ...ag }]);
  const blocos = P.agenteIA ? [[0.5 * H, 23.5 * H]] : [[9 * H + r.entre(-20, 20) * MIN, 12 * H + r.entre(-10, 10) * MIN], [13 * H + r.entre(0, 15) * MIN, 18 * H + r.entre(-20, 30) * MIN]];
  if (!P.agenteIA) add(meiaNoite + blocos[0][0] - 2 * MIN, { tipo: 'sessao_inicio' });
  if (!P.agenteIA && r.chance(0.8)) add(meiaNoite + 9.5 * H + r.entre(0, 5) * MIN, { tipo: 'reuniao' });
  let semPush = 0;
  for (const [ini, fim] of blocos) {
    let t = meiaNoite + ini;
    while (t < meiaNoite + fim) {
      // um turno: o pedido (pessoa), o trabalho do Claude, às vezes subagentes, teste e commit, e o fim do turno
      // o pedido: a pessoa escreve; o agente de IA recebe o prompt da tarefa (o mesmo UserPromptSubmit na estação)
      {
        const intencao = pesado(r, P.intencoes);
        add(t, { tipo: 'pedido', assinatura: { intencao, escala: r.chance(P.epica) ? 'epica' : r.chance(0.4) ? 'media' : 'pequena', energia: Math.round(r() * 100) / 100, rajada: 1 } });
      }
      const dur = r.entre(...P.turnoMin) * MIN;
      const nFreq = Math.max(1, Math.floor(dur / (r.entre(40, 120) * SEG)));
      for (let i = 0; i < nFreq; i++) add(t + 20 * SEG + (i * dur) / nFreq, { tipo: r.um(FREQ) });
      if (r.chance(P.agente)) add(t + dur * 0.3, { tipo: 'agente', paralelo: r.entre(...P.paralelo) });
      const fimTurno = t + dur;
      if (r.chance(P.teste)) {
        const falhou = r.chance(P.falha);
        add(fimTurno - 2 * MIN, { tipo: 'teste', ok: !falhou });
        if (falhou) { const conserto = fimTurno + r.entre(4, 25) * MIN; add(conserto, { tipo: 'teste', ok: true }); }
      }
      if (r.chance(P.commit)) {
        const linhas = r.entre(...P.linhas), mais = Math.floor(linhas * 0.7), menos = linhas - mais;
        const ref = `c${(cont.commits++).toString(36)}`;
        add(fimTurno - MIN, { tipo: 'commit', commit: { tipo: pesado(r, P.tipos), tamanho: tamanhoCommit(mais, menos), mais, menos, ref } });
        semPush++;
        // às vezes alguém desfaz um commit (git revert): a onda recua
        if (r.chance(0.02)) add(fimTurno + r.entre(5, 40) * MIN, { tipo: 'desfeito', alvo: 'commit', ref });
        if (semPush >= P.pushCada) { add(fimTurno - 20 * SEG, { tipo: 'push' }); semPush = 0; cont.pushes.push([fimTurno - 20 * SEG, quem, projeto]); }
      }
      add(fimTurno, { tipo: 'ocioso' });
      t = fimTurno + (P.agenteIA ? r.entre(1, 10) : r.entre(1, 6)) * MIN;
    }
  }
  if (semPush) { const t = meiaNoite + blocos.at(-1)[1] - MIN; add(t, { tipo: 'push' }); cont.pushes.push([t, quem, projeto]); }
  // tarefas concluídas ao longo do dia (o agente diz o tipo da tarefa: a classe dele sai daí)
  for (let i = r.entre(...P.tarefas); i > 0; i--) {
    const t = meiaNoite + blocos[0][0] + r() * (blocos.at(-1)[1] - blocos[0][0]);
    const id = `t${(cont.tarefas++).toString(36)}`;
    if (r.chance(0.08)) { add(t, { tipo: 'tarefa_bloqueada', id }); add(t + r.entre(30, 180) * MIN, { tipo: 'tarefa_concluida', id, ...(P.tiposTarefa ? { tipo_tarefa: pesado(r, P.tiposTarefa) } : {}) }); }
    else add(t, { tipo: 'tarefa_concluida', id, ...(P.tiposTarefa ? { tipo_tarefa: pesado(r, P.tiposTarefa) } : {}) });
  }
  if (!P.agenteIA) add(meiaNoite + blocos.at(-1)[1] + r.entre(1, 10) * MIN, { tipo: 'sessao_fim' });
  return evs;
}

/**
 * O que o servidor faz e a partida não faz: a experiência (public/rpg.js) e o aviso `nivel` quando sobe. Quem
 * chega com histórico começa com a experiência inicial dele (xpInicial), como no servidor.
 */
export function comNiveis(brutos, historicos = {}) {
  const fichas = {}, saida = [];
  for (const [q, h] of Object.entries(historicos)) fichas[q] = { ...novaFicha(), xp: xpInicial(h) };
  for (const b of brutos) {
    saida.push(b);
    const [em, quem, , ev] = b;
    if (!quem) continue;
    const f = (fichas[quem] ||= novaFicha());
    if (ev.agente) f.agente = true; // o servidor sabe quem é agente de IA (teto diário dele)
    const antes = nivelDe(f.xp).nivel;
    ganhar(f, ev, em);
    const depois = nivelDe(f.xp).nivel;
    if (depois > antes) saida.push([em, quem, null, { tipo: 'nivel', nivel: depois }]);
  }
  return saida;
}

/**
 * Versão 3 das regras: o marco e a vitória são fato que a empresa informa (o evento `objetivo`), e não conta de
 * tarefas da partida. A simulação faz o papel do servidor: conta as tarefas do plano (cada id uma vez) e, um
 * segundo depois da tarefa que fecha um marco, informa `objetivo { id, marcos, cumpridos, progresso }`; com o
 * plano inteiro feito, `objetivo { fim: vitoria }`. Sem marcos, informa o progresso a cada 1/12 do plano.
 */
export function informarObjetivo(brutos, { id, tarefas, marcos = 0 }) {
  const T = Math.max(1, tarefas || 0), saida = [];
  const vistas = new Set();
  let feitas = 0, cumpridos = 0, doze = 0, fim = false;
  for (const b of [...brutos].sort((a, c) => a[0] - c[0])) {
    const [em, quem, , ev] = b;
    if (fim || ev.tipo !== 'tarefa_concluida' || !ev.id || vistas.has(ev.id)) continue;
    vistas.add(ev.id); feitas++;
    const progresso = Math.min(1, feitas / T);
    const c = marcos > 0 ? Math.min(marcos, Math.floor((feitas * marcos) / T)) : 0, d = Math.floor(12 * progresso + 1e-9);
    if (feitas >= T) { saida.push([em + SEG, quem, null, { tipo: 'objetivo', id, marcos, cumpridos: marcos, progresso: 1, fim: 'vitoria' }]); fim = true; continue; }
    if ((marcos > 0 && c > cumpridos) || (marcos === 0 && d > doze)) saida.push([em + SEG, quem, null, { tipo: 'objetivo', id, marcos, cumpridos: c, progresso: Math.round(progresso * 1000) / 1000 }]);
    cumpridos = c; doze = d;
  }
  return saida;
}

/** Ordena, numera e embrulha nos envelopes do contrato (INTERFACES.md, seção 2). */
export function envelopar(brutos, { sim = true } = {}) {
  const ord = brutos.map((b, i) => [b, i]).sort((a, b) => a[0][0] - b[0][0] || a[1] - b[1]).map(([b]) => b);
  return ord.map(([em, quem, projeto, ev], i) => ({ seq: i + 1, em, ...(quem ? { quem } : {}), ...(projeto ? { projeto } : {}), ev, ...(sim ? { sim: true } : {}) }));
}

/**
 * Um time simulado por `dias` dias. perfis: lista de { perfil, quem, projeto }. Devolve a gravação
 * (INTERFACES.md, seção 7), sempre com `simulacao: true`.
 */
export function simularTime({ dias = 30, semente = 7, inicioEm = Date.UTC(2026, 11, 7, 3), fuso = -180, perfis, tarefas, marcos = 0, comTime = true, extras = [], objetivoId = 'objetivo-simulado', versao } = {}) {
  const r = aleatorio(semente);
  const time = perfis || [{ perfil: 'pequenos', quem: 'h-pequenos', projeto: 'p-app' }, { perfil: 'grandes', quem: 'h-grandes', projeto: 'p-api' }, { perfil: 'agente', quem: 'h-agente', projeto: 'p-dados' }];
  const cont = { commits: 0, tarefas: 0, pushes: [] };
  let brutos = [];
  for (let d = 0; d < dias; d++) {
    const meiaNoite = inicioEm + d * DIA;
    for (const m of time) brutos.push(...diaDoHeroi(m.perfil, m.quem, m.projeto, meiaNoite, d, r, cont));
  }
  if (comTime) brutos.push(...eventosDoTime({ dias, inicioEm, r, cont, time }));
  brutos.push(...extras);
  const totalTarefas = brutos.filter((b) => b[3].tipo === 'tarefa_concluida').length;
  const plano = tarefas ?? Math.max(3, Math.round(totalTarefas * 0.95));
  if (+versao >= 3) brutos.push(...informarObjetivo(brutos, { id: objetivoId, tarefas: plano, marcos }));
  const historicos = Object.fromEntries(time.map((m) => [m.quem, HISTORICO[m.perfil] || {}]));
  brutos = comNiveis(brutos.sort((a, b) => a[0] - b[0]), historicos);
  const envelopes = envelopar(brutos);
  return {
    formato: 'iaorg-arena-gravacao', regras: +versao >= 3 ? +versao : VERSAO_REGRAS, planta: 'arena-tres-rotas', fonte: 'simulada', simulacao: true,
    config: { semente, inicioEm, fuso, simulacao: true, projetos: [...new Set(time.map((m) => m.projeto))], herois: time.map((m) => ({ quem: m.quem, agente: m.perfil === 'agente', historico: HISTORICO[m.perfil], nivel: nivelDe(xpInicial(HISTORICO[m.perfil] || {})).nivel })),
      objetivo: { id: objetivoId, tarefas: plano, marcos }, ...(+versao >= 3 ? { versao: +versao } : {}) },
    envelopes,
  };
}

/** O que acontece com o time e não é de uma pessoa: CI, Pull Requests, publicação, incidente, auditoria, mana. */
function eventosDoTime({ dias, inicioEm, r, cont, time }) {
  const evs = [];
  // CI depois de cada push; o vermelho é consertado no push seguinte
  for (const [t, quem, projeto] of cont.pushes) {
    evs.push([t + 30 * SEG, null, projeto, { tipo: 'ci', fase: 'pendente' }]);
    evs.push([t + r.entre(4, 9) * MIN, null, projeto, { tipo: 'ci', fase: 'fim', ok: !r.chance(0.12) }]);
  }
  // Pull Request: a cada N dias por pessoa, depois de um push: aberto, revisão, aprovado, mesclado (às vezes fechado)
  const porQuem = {};
  for (const [t, quem, projeto] of cont.pushes) (porQuem[quem] ||= []).push([t, projeto]);
  for (const m of time) {
    const cada = PERFIS[m.perfil].prCada;
    let ultimoDia = -99;
    for (const [t, projeto] of porQuem[m.quem] || []) {
      const d = Math.floor((t - inicioEm) / DIA);
      if (d - ultimoDia < cada) continue;
      ultimoDia = d;
      const ag = PERFIS[m.perfil].agenteIA ? { agente: true } : {};
      evs.push([t + 2 * MIN, m.quem, projeto, { tipo: 'pr', estado: 'aberto', ...ag }]);
      evs.push([t + r.entre(20, 60) * MIN, m.quem, projeto, { tipo: 'pr', estado: 'revisao', ...ag }]);
      if (r.chance(0.1)) { evs.push([t + r.entre(70, 120) * MIN, m.quem, projeto, { tipo: 'pr', estado: 'fechado', ...ag }]); continue; }
      evs.push([t + r.entre(70, 100) * MIN, m.quem, projeto, { tipo: 'pr', estado: 'aprovado', ...ag }]);
      evs.push([t + r.entre(110, 160) * MIN, m.quem, projeto, { tipo: 'pr', estado: 'mesclado', ...ag }]);
    }
  }
  let mana = 1;
  for (let d = 0; d < dias; d++) {
    const mn = inicioEm + d * DIA, semana = new Date(mn + 12 * H).getUTCDay(), util = semana > 0 && semana < 6;
    const quem = time[d % time.length].quem;
    // publicação no fim da tarde dos dias úteis; às vezes falha, às vezes é desfeita
    if (util && r.chance(0.7)) {
      const ok = !r.chance(0.1), t = mn + 17 * H + r.entre(0, 50) * MIN;
      evs.push([t, quem, null, { tipo: 'publicacao', ok }]);
      if (ok && r.chance(0.05)) evs.push([t + r.entre(10, 50) * MIN, quem, null, { tipo: 'desfeito', alvo: 'publicacao' }]);
    }
    // auditoria toda segunda às 10h; incidente raro, a qualquer hora
    if (semana === 1) { evs.push([mn + 10 * H, null, null, { tipo: 'auditoria', fase: 'abre', id: `a${d}` }]); evs.push([mn + 10 * H + r.entre(60, 150) * MIN, null, null, { tipo: 'auditoria', fase: 'fecha', id: `a${d}` }]); }
    if (r.chance(0.12)) { const t = mn + r.entre(8, 20) * H + r.entre(0, 59) * MIN; evs.push([t, null, null, { tipo: 'incidente', fase: 'abre', id: `i${d}` }]); evs.push([t + r.entre(25, 200) * MIN, null, null, { tipo: 'incidente', fase: 'fecha', id: `i${d}` }]); }
    // mana: o orçamento do mês desce com o trabalho; zera perto do fim (a pausa) e volta no dia seguinte
    mana = Math.max(0, mana - (util ? r.entre(3, 6) : 1) / 100);
    if (d > 0 && d % 30 === 26) mana = 0;
    if (d > 0 && d % 30 === 27) mana = 1;
    evs.push([mn + 8 * H, null, null, { tipo: 'mana', fracao: Math.round(mana * 1000) / 1000 }]);
  }
  return evs;
}

/**
 * O dia comprimido (AR-PART-006): um dia inteiro do time de três perfis, da meia-noite à meia-noite da empresa,
 * que a reprise passa em dez minutos (escala 144 para 1). O dia é o da simulação, mais os fatos raros que um dia
 * só nem sempre tem (um incidente, a verba que acaba no almoço, uma tarefa travada por horas, um commit
 * desfeito, gesto, chamado e a torcida), para o dia mostrar todos os tipos de lance. O objetivo é do tamanho do
 * dia: as torres caem ao longo da tarde e o Núcleo cai com a última tarefa. Sempre simulação.
 */
export const ESCALA_DIA_COMPRIMIDO = 144;
export function diaComprimido({ semente = 5, inicioEm = Date.UTC(2026, 11, 7, 3), fuso = -180, versao } = {}) {
  const A = 'h-pequenos', B = 'h-grandes', C = 'h-agente';
  const hm = (h, m = 0) => inicioEm + h * H + m * MIN;
  const extras = [
    [hm(10, 5), C, 'p-dados', { tipo: 'tarefa_bloqueada', id: 'trava-longa', agente: true }],
    [hm(11, 31), A, 'p-app', { tipo: 'desfeito', alvo: 'commit', ref: 'c3' }],
    [hm(12, 40), null, null, { tipo: 'mana', fracao: 0 }],
    [hm(13, 5), null, null, { tipo: 'mana', fracao: 0.55 }],
    [hm(14, 10), null, null, { tipo: 'incidente', fase: 'abre', id: 'inc-dia' }],
    [hm(14, 12), A, 'p-app', { tipo: 'chamado' }],
    [hm(15, 25), null, null, { tipo: 'incidente', fase: 'fecha', id: 'inc-dia' }],
    [hm(15, 26), A, 'p-app', { tipo: 'gesto', gesto: 'comemorar' }],
    [hm(15, 30), null, null, { tipo: 'aplauso', n: 3 }],
    [hm(16, 2), null, null, { tipo: 'marca', x: 0.1, z: -0.2 }],
    [hm(16, 20), C, 'p-dados', { tipo: 'tarefa_destravada', id: 'trava-longa', agente: true }],
    [hm(16, 40), B, null, { tipo: 'publicacao', ok: true }],
  ];
  return simularTime({ dias: 1, semente, inicioEm, fuso, marcos: 4, extras, objetivoId: 'objetivo-do-dia', tarefas: undefined, versao });
}

/**
 * A partida curta, em tempo de verdade (AR-PART-044): dez minutos de um time de três: um time de três, num roteiro denso que passa por todos os
 * tipos de lance, começando às 17:52 da empresa (para o anoitecer cair dentro). Objetivo pequeno: 6 tarefas
 * e 3 marcos, para as torres caírem e o Núcleo cair no fim. Sempre simulação.
 */
export function dezMinutos({ semente = 11, inicioEm = Date.UTC(2026, 11, 7, 20, 52), fuso = -180, versao } = {}) {
  const r = aleatorio(semente);
  const A = 'h-pequenos', B = 'h-grandes', C = 'h-agente';
  const brutos = [];
  const em = (s) => inicioEm + Math.round(s * SEG);
  const ev = (s, quem, projeto, e) => brutos.push([em(s), quem, projeto, e]);
  // entram
  ev(2, A, 'p-app', { tipo: 'sessao_inicio' }); ev(4, B, 'p-api', { tipo: 'sessao_inicio' }); ev(6, C, 'p-dados', { tipo: 'lendo', agente: true });
  ev(8, null, null, { tipo: 'mana', fracao: 0.82 });
  // a pessoa A: commits pequenos em sequência, testes, push, PR
  let ref = 0;
  const commitA = (s, tipo, tam = 'p') => ev(s, A, 'p-app', { tipo: 'commit', commit: { tipo, tamanho: tam, mais: tam === 'p' ? 12 : 90, menos: 3, ref: `a${ref++}` } });
  ev(10, A, 'p-app', { tipo: 'pedido', assinatura: { intencao: 'consertar', escala: 'pequena', energia: 0.4 } });
  ev(16, A, 'p-app', { tipo: 'editando' }); ev(25, A, 'p-app', { tipo: 'teste', ok: false });
  ev(30, A, 'p-app', { tipo: 'pedido', assinatura: { intencao: 'consertar', escala: 'media', energia: 0.6 } });
  ev(48, A, 'p-app', { tipo: 'pedido', assinatura: { intencao: 'revisar', escala: 'pequena', energia: 0.3 } });
  ev(66, A, 'p-app', { tipo: 'pedido', assinatura: { intencao: 'consertar', escala: 'pequena', energia: 0.5 } });
  commitA(70, 'fix'); commitA(85, 'test'); commitA(98, 'fix'); commitA(112, 'refactor', 'm');
  ev(120, A, 'p-app', { tipo: 'push' });
  ev(150, null, 'p-app', { tipo: 'ci', fase: 'pendente' });
  ev(200, null, 'p-app', { tipo: 'ci', fase: 'fim', ok: false });
  ev(230, A, 'p-app', { tipo: 'pr', estado: 'aberto' });
  ev(250, A, 'p-app', { tipo: 'ocioso' });
  // B: poucos commits grandes, subagentes, suprema
  ev(20, B, 'p-api', { tipo: 'pedido', assinatura: { intencao: 'criar', escala: 'epica', energia: 0.95 } });
  ev(26, B, 'p-api', { tipo: 'agente', paralelo: 5 });
  ev(40, B, 'p-api', { tipo: 'pensando' }); ev(80, B, 'p-api', { tipo: 'buscando' }); ev(130, B, 'p-api', { tipo: 'editando' });
  // o pedido épico de B segue em andamento: o turno só acaba às 6:50 (o trabalho longo)
  ev(400, B, 'p-api', { tipo: 'editando' });
  ev(410, B, 'p-api', { tipo: 'ocioso' });
  ev(175, B, 'p-api', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'g', mais: 640, menos: 80, ref: 'b0' } });
  ev(190, B, 'p-api', { tipo: 'teste', ok: true });
  ev(260, B, 'p-api', { tipo: 'push' });
  ev(270, null, 'p-api', { tipo: 'ci', fase: 'fim', ok: true });
  ev(280, B, 'p-api', { tipo: 'pr', estado: 'aberto' });
  // C: o agente de IA conclui tarefas, uma trava e destrava
  ev(30, C, 'p-dados', { tipo: 'tarefa_bloqueada', id: 'k1', agente: true });
  ev(60, C, 'p-dados', { tipo: 'commit', commit: { tipo: 'chore', tamanho: 'm', mais: 60, menos: 20, ref: 'c0' }, agente: true });
  ev(64, C, 'p-dados', { tipo: 'push', agente: true });
  ev(95, C, 'p-dados', { tipo: 'tarefa_concluida', id: 'k2', tipo_tarefa: 'fix', agente: true });
  ev(140, C, 'p-dados', { tipo: 'tarefa_concluida', id: 'k1', tipo_tarefa: 'fix', agente: true });
  ev(160, C, 'p-dados', { tipo: 'tarefa_concluida', id: 'k3', tipo_tarefa: 'fix', agente: true });
  // reunião rápida, gesto
  ev(290, A, 'p-app', { tipo: 'reuniao' }); ev(292, B, 'p-api', { tipo: 'reuniao' });
  ev(300, A, 'p-app', { tipo: 'gesto', gesto: 'acenar' });
  // incidente: o Guardião surge; quem trabalha vai à cova; o conserto o vence; auditoria na outra cova
  ev(310, null, null, { tipo: 'incidente', fase: 'abre', id: 'inc1' });
  ev(316, null, null, { tipo: 'auditoria', fase: 'abre', id: 'aud1' });
  ev(318, A, 'p-app', { tipo: 'chamado' });
  ev(320, A, 'p-app', { tipo: 'terminal' }); ev(324, B, 'p-api', { tipo: 'lendo' });
  commitA(340, 'fix'); ev(345, A, 'p-app', { tipo: 'push' });
  ev(370, null, 'p-app', { tipo: 'ci', fase: 'fim', ok: true });
  ev(380, null, null, { tipo: 'incidente', fase: 'fecha', id: 'inc1' });
  ev(395, null, null, { tipo: 'auditoria', fase: 'fecha', id: 'aud1' });
  // PRs andam; um é desfeito; publicação
  ev(400, A, 'p-app', { tipo: 'pr', estado: 'revisao' }); ev(420, A, 'p-app', { tipo: 'pr', estado: 'aprovado' }); ev(440, A, 'p-app', { tipo: 'pr', estado: 'mesclado' });
  ev(445, B, 'p-api', { tipo: 'pr', estado: 'fechado' });
  commitA(450, 'docs'); ev(470, A, 'p-app', { tipo: 'desfeito', alvo: 'commit', ref: `a${ref - 1}` });
  ev(480, A, null, { tipo: 'publicacao', ok: true });
  ev(500, B, null, { tipo: 'publicacao', ok: false });
  ev(505, null, null, { tipo: 'desfeito', alvo: 'publicacao' });
  // a verba acaba e volta
  ev(510, null, null, { tipo: 'mana', fracao: 0 });
  ev(515, A, 'p-app', { tipo: 'pedido', assinatura: { intencao: 'revisar', escala: 'pequena', energia: 0.2 } });
  ev(530, null, null, { tipo: 'mana', fracao: 0.6 });
  // B sai; o agente fecha as tarefas que faltam: torres caem e o Núcleo cai
  ev(540, B, 'p-api', { tipo: 'sessao_fim' });
  ev(550, C, 'p-dados', { tipo: 'tarefa_concluida', id: 'k4', tipo_tarefa: 'fix', agente: true });
  ev(570, C, 'p-dados', { tipo: 'tarefa_concluida', id: 'k5', tipo_tarefa: 'test', agente: true });
  ev(590, C, 'p-dados', { tipo: 'tarefa_concluida', id: 'k6', tipo_tarefa: 'fix', agente: true });
  // a torcida: efeito, nunca muda a partida
  ev(442, null, null, { tipo: 'aplauso', n: 5 }); ev(318, null, null, { tipo: 'marca', x: -0.3, z: 0.3 });
  void r;
  if (+versao >= 3) brutos.push(...informarObjetivo(brutos, { id: 'objetivo-dez-minutos', tarefas: 6, marcos: 3 }));
  const niv = comNiveis(brutos.sort((a, b) => a[0] - b[0]));
  // o servidor avisa uma subida de nível no meio (a pessoa A já vinha de longe)
  niv.push([em(130), A, null, { tipo: 'nivel', nivel: 7 }]);
  return {
    formato: 'iaorg-arena-gravacao', regras: +versao >= 3 ? +versao : VERSAO_REGRAS, planta: 'arena-tres-rotas', fonte: 'simulada', simulacao: true,
    config: { semente, inicioEm, fuso, simulacao: true, projetos: ['p-app', 'p-api', 'p-dados'], ...(+versao >= 3 ? { versao: +versao } : {}),
      herois: [{ quem: A, historico: { fix: 20, test: 6 }, nivel: 6 }, { quem: B, historico: { feat: 12, refactor: 3 }, nivel: 9 }, { quem: C, agente: true }],
      objetivo: { id: 'objetivo-dez-minutos', tarefas: 6, marcos: 3 } },
    envelopes: envelopar(niv),
  };
}
