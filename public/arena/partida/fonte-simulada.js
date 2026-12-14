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
import { VERSAO_REGRAS, VERSOES } from './regras.js';

/** A versão pedida, se existe; senão a padrão. A gravação leva sempre a versão por extenso (`regras` e `config.versao`). */
const versaoDe = (v) => (VERSOES[+v] ? +v : VERSAO_REGRAS);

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
export function simularTime({ dias = 30, semente = 7, inicioEm = Date.UTC(2026, 11, 7, 3), fuso = -180, perfis, tarefas, marcos = 0, comTime = true, extras = [], objetivoId = 'objetivo-simulado', versao, acoes = false } = {}) {
  // rodada 7: com `acoes`, as nossas ações por cima do mesmo trabalho (só na versão 4: a camada que as confere)
  const v = acoes ? Math.max(4, versaoDe(versao)) : versaoDe(versao);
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
  if (v >= 3) brutos.push(...informarObjetivo(brutos, { id: objetivoId, tarefas: plano, marcos }));
  const historicos = Object.fromEntries(time.map((m) => [m.quem, HISTORICO[m.perfil] || {}]));
  brutos = comNiveis(brutos.sort((a, b) => a[0] - b[0]), historicos);
  // as ações entram depois da experiência: o nível de carreira sai só do trabalho, igual com ou sem elas
  if (acoes) brutos = comAcoes(brutos, { semente, inicioEm, fuso, dias });
  const envelopes = envelopar(brutos);
  return {
    formato: 'iaorg-arena-gravacao', regras: v, planta: 'arena-tres-rotas', fonte: 'simulada', simulacao: true,
    config: { semente, inicioEm, fuso, simulacao: true, ...(acoes ? { acoes: true } : {}), projetos: [...new Set(time.map((m) => m.projeto))], herois: time.map((m) => ({ quem: m.quem, agente: m.perfil === 'agente', historico: HISTORICO[m.perfil], nivel: nivelDe(xpInicial(HISTORICO[m.perfil] || {})).nivel })),
      objetivo: { id: objetivoId, tarefas: plano, marcos }, versao: v },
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
 * na versão 2 das regras quando não se pede outra (a página ainda o oferece em `?fonte=dia`, e ele toca como
 * sempre tocou: rodada 5, a direção),
 * que a reprise passa em dez minutos (escala 144 para 1). O dia é o da simulação, mais os fatos raros que um dia
 * só nem sempre tem (um incidente, a verba que acaba no almoço, uma tarefa travada por horas, um commit
 * desfeito, gesto, chamado e a torcida), para o dia mostrar todos os tipos de lance. O objetivo é do tamanho do
 * dia: as torres caem ao longo da tarde e o Núcleo cai com a última tarefa. Sempre simulação.
 */
export const ESCALA_DIA_COMPRIMIDO = 144;
export function diaComprimido({ semente = 5, inicioEm = Date.UTC(2026, 11, 7, 3), fuso = -180, versao = 2 } = {}) {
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
  const v = versaoDe(versao);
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
  if (v >= 3) brutos.push(...informarObjetivo(brutos, { id: 'objetivo-dez-minutos', tarefas: 6, marcos: 3 }));
  const niv = comNiveis(brutos.sort((a, b) => a[0] - b[0]));
  // o servidor avisa uma subida de nível no meio (a pessoa A já vinha de longe)
  niv.push([em(130), A, null, { tipo: 'nivel', nivel: 7 }]);
  return {
    formato: 'iaorg-arena-gravacao', regras: v, planta: 'arena-tres-rotas', fonte: 'simulada', simulacao: true,
    config: { semente, inicioEm, fuso, simulacao: true, projetos: ['p-app', 'p-api', 'p-dados'], versao: v,
      herois: [{ quem: A, historico: { fix: 20, test: 6 }, nivel: 6 }, { quem: B, historico: { feat: 12, refactor: 3 }, nivel: 9 }, { quem: C, agente: true }],
      objetivo: { id: 'objetivo-dez-minutos', tarefas: 6, marcos: 3 } },
    envelopes: envelopar(niv),
  };
}

/**
 * A partida de demonstração (rodada 4, para o vídeo do dono): sete minutos de tempo de verdade (a reprise toca 1
 * para 1: ESCALA_DEMONSTRACAO), das 16h00 às 16h07 da empresa, com as regras da versão 3 pedidas na configuração.
 * Um time de cinco heróis em três projetos: Ana e Davi no app (rota do meio), Beto e Eva na API (rota de cima) e
 * um agente de IA nos dados (rota de baixo). O roteiro: duas supremas na abertura e no fim; o choque no rio da
 * rota do meio, duas ondas nossas (Ana e Davi) contra duas falhas (o teste da Ana e o CI vermelho), resolvido
 * pelo teste que volta a passar e pelo CI verde; várias ondas por rota ao mesmo tempo; uma reunião; o incidente
 * em produção, o Guardião na cova do nosso lado, quatro heróis na cova e o conserto que o vence; os Pull
 * Requests que entregam as ondas; o mensageiro (a publicação); 12 tarefas e 6 marcos informados pelo servidor
 * simulado, que derrubam as torres de fora para dentro nas três rotas; e o Núcleo caindo às 16h07, de dia.
 * Cada lance tem um evento de trabalho por trás; tudo marcado como simulação; determinística (sem sorteio).
 */
export const ESCALA_DEMONSTRACAO = 1;
export function partidaDeDemonstracao({ inicioEm = Date.UTC(2026, 11, 9, 19, 0), fuso = -180, acoes = false } = {}) {
  const A = 'h-ana', D = 'h-davi', B = 'h-beto', E = 'h-eva', C = 'h-agente';
  const APP = 'p-app', API = 'p-api', DADOS = 'p-dados';
  const brutos = [];
  const ev = (s, quem, projeto, e) => brutos.push([inicioEm + Math.round(s * SEG), quem, projeto, quem === C ? { ...e, agente: true } : e]);
  const commit = (s, quem, projeto, tipo, tamanho, ref) => {
    const mais = { p: 18, m: 120, g: 520 }[tamanho], menos = { p: 4, m: 30, g: 90 }[tamanho];
    ev(s, quem, projeto, { tipo: 'commit', commit: { tipo, tamanho, mais, menos, ref } });
  };
  const pedido = (s, quem, projeto, intencao, escala, energia) => ev(s, quem, projeto, { tipo: 'pedido', assinatura: { intencao, escala, energia, rajada: 1 } });
  const tarefa = (s, quem, projeto, id, tipo_tarefa) => ev(s, quem, projeto, { tipo: 'tarefa_concluida', id, ...(quem === C ? { tipo_tarefa } : {}) });

  // 16:00 — o time entra; a verba do mês está cheia
  ev(1, null, null, { tipo: 'mana', fracao: 0.82 });
  ev(2, A, APP, { tipo: 'sessao_inicio' }); ev(3, D, APP, { tipo: 'sessao_inicio' });
  ev(4, B, API, { tipo: 'sessao_inicio' }); ev(5, E, API, { tipo: 'sessao_inicio' });
  ev(6, C, DADOS, { tipo: 'lendo' });
  // a abertura: o pedido épico do Beto (a primeira suprema) e os subagentes dele
  pedido(8, B, API, 'criar', 'epica', 0.95);
  ev(10, B, API, { tipo: 'agente', paralelo: 4 });
  pedido(12, A, APP, 'consertar', 'media', 0.6);
  ev(14, A, APP, { tipo: 'teste', ok: false }); // a falha da Ana: tropas adversárias descem a rota do meio
  pedido(16, E, API, 'revisar', 'pequena', 0.4);
  // as primeiras ondas, com push: duas por rota no meio e em cima, uma embaixo
  commit(20, D, APP, 'feat', 'm', 'd1');
  commit(22, A, APP, 'test', 'p', 'a1');
  commit(24, C, DADOS, 'chore', 'm', 'k1');
  ev(25, C, DADOS, { tipo: 'push' });
  commit(26, B, API, 'perf', 'g', 'b1');
  ev(28, D, APP, { tipo: 'push' });
  ev(30, A, APP, { tipo: 'push' });
  ev(31, null, APP, { tipo: 'ci', fase: 'pendente' });
  commit(32, E, API, 'test', 'm', 'e1');
  ev(34, B, API, { tipo: 'push' });
  ev(36, E, API, { tipo: 'push' });
  ev(40, null, APP, { tipo: 'ci', fase: 'fim', ok: false }); // o CI do app fica vermelho: a segunda falha do meio
  ev(45, D, APP, { tipo: 'editando' }); ev(50, E, API, { tipo: 'buscando' }); ev(55, C, DADOS, { tipo: 'terminal' });
  ev(70, B, API, { tipo: 'pr', estado: 'aberto' }); // o cerco da rota de cima começa
  // 16:01 — o choque no rio da rota do meio (duas ondas contra duas falhas); em cima e embaixo as ondas chegam
  ev(80, A, APP, { tipo: 'editando' });
  tarefa(85, C, DADOS, 'k-1', 'fix');
  ev(90, D, APP, { tipo: 'pensando' });
  tarefa(100, B, API, 'api-1'); // 2 tarefas: o servidor informa o 1º marco
  ev(105, E, API, { tipo: 'reuniao' }); ev(106, B, API, { tipo: 'reuniao' }); // a reunião da API na praça da base
  ev(112, C, DADOS, { tipo: 'lendo' });
  // 16:02 — o teste da Ana volta a passar e o conserto do Davi deixa o CI verde: o choque se desfaz
  ev(120, D, APP, { tipo: 'lendo' });
  ev(132, A, APP, { tipo: 'teste', ok: true });
  commit(136, D, APP, 'fix', 'p', 'd2');
  ev(138, D, APP, { tipo: 'push' });
  ev(139, null, APP, { tipo: 'ci', fase: 'pendente' });
  ev(150, null, APP, { tipo: 'ci', fase: 'fim', ok: true });
  ev(148, B, API, { tipo: 'ocioso' }); // o turno épico do Beto acaba: os subagentes se desfazem
  tarefa(156, C, DADOS, 'k-2', 'fix');
  commit(158, E, API, 'test', 'p', 'e2'); ev(159, E, API, { tipo: 'push' });
  ev(162, B, API, { tipo: 'pr', estado: 'revisao' });
  ev(170, A, APP, { tipo: 'pr', estado: 'aberto' });
  tarefa(185, A, APP, 'app-1'); // 4 tarefas: o 2º marco, já com onda no cerco do meio
  // 16:03 — o incidente em produção: o Guardião surge na cova do nosso lado; quatro heróis vão a ele
  ev(200, null, null, { tipo: 'incidente', fase: 'abre', id: 'inc-producao' });
  ev(205, D, APP, { tipo: 'terminal' });
  ev(208, A, APP, { tipo: 'lendo' });
  ev(212, B, API, { tipo: 'buscando' });
  ev(216, E, API, { tipo: 'lendo' });
  ev(222, B, API, { tipo: 'pr', estado: 'aprovado' });
  commit(230, D, APP, 'fix', 'm', 'd3'); // o conserto do incidente
  ev(232, D, APP, { tipo: 'push' });
  ev(236, A, APP, { tipo: 'pensando' });
  // 16:04 — o conserto vai ao ar: o Guardião é vencido
  ev(255, null, null, { tipo: 'incidente', fase: 'fecha', id: 'inc-producao' });
  tarefa(265, E, API, 'api-2');
  commit(270, E, API, 'refactor', 'm', 'e3'); ev(272, E, API, { tipo: 'push' });
  tarefa(280, C, DADOS, 'k-3', 'fix'); // 6 tarefas: o 3º marco
  ev(290, B, API, { tipo: 'pr', estado: 'mesclado' }); // o PR do Beto entrega as ondas dele no cerco de cima
  // 16:05 — a segunda suprema (a Ana prepara o lançamento); o agente manda ondas em sequência
  pedido(300, A, APP, 'lancar', 'epica', 0.9);
  commit(302, C, DADOS, 'fix', 'm', 'k2'); ev(303, C, DADOS, { tipo: 'push' });
  ev(310, A, APP, { tipo: 'pr', estado: 'aprovado' });
  tarefa(320, B, API, 'api-3');
  commit(334, C, DADOS, 'test', 'p', 'k3'); ev(335, C, DADOS, { tipo: 'push' });
  tarefa(338, A, APP, 'app-2'); // 8 tarefas: o 4º marco
  ev(345, A, APP, { tipo: 'pr', estado: 'mesclado' });
  ev(350, D, APP, { tipo: 'pr', estado: 'mesclado' });
  // 16:06 — a publicação: o mensageiro chega à base, com fogos
  ev(360, B, null, { tipo: 'publicacao', ok: true });
  commit(364, C, DADOS, 'fix', 'p', 'k4'); ev(365, C, DADOS, { tipo: 'push' });
  tarefa(370, C, DADOS, 'k-4', 'fix');
  tarefa(385, D, APP, 'app-3'); // 10 tarefas: o 5º marco
  commit(392, E, API, 'feat', 'm', 'e4'); ev(394, E, API, { tipo: 'push' });
  tarefa(400, C, DADOS, 'k-5', 'test');
  // 16:07 — a última tarefa: o objetivo em 100%, as torres do Núcleo e o Núcleo caem
  tarefa(415, E, API, 'api-4');

  const objetivo = { id: 'objetivo-da-demonstracao', tarefas: 12, marcos: 6 };
  brutos.push(...informarObjetivo(brutos, objetivo));
  const herois = [
    { quem: A, nome: 'Ana', historico: { fix: 64, test: 22, feat: 15 } },
    { quem: D, nome: 'Davi', historico: { feat: 41, refactor: 17, fix: 9 } },
    { quem: B, nome: 'Beto', historico: { perf: 88, feat: 40, refactor: 21 } },
    { quem: E, nome: 'Eva', historico: { test: 30, fix: 12, refactor: 6 } },
    { quem: C, nome: 'Agente de dados', agente: true, historico: {} },
  ].map((h) => ({ ...h, nivel: nivelDe(xpInicial(h.historico)).nivel }));
  const niv0 = comNiveis(brutos.sort((a, b) => a[0] - b[0]), Object.fromEntries(herois.map((h) => [h.quem, h.historico])));
  // rodada 7: com `acoes`, a mesma demonstração contada também pelas nossas ações (versão 4: o júri vem em segundos)
  const niv = acoes ? comAcoes(niv0, { semente: 1, inicioEm, fuso, dias: 1, juriEm: [8 * SEG, 20 * SEG], diarias: false, sessao: true }) : niv0;
  return {
    formato: 'iaorg-arena-gravacao', regras: acoes ? 4 : 3, planta: 'arena-tres-rotas', fonte: 'simulada', simulacao: true,
    config: { semente: 1, inicioEm, fuso, simulacao: true, versao: acoes ? 4 : 3, demonstracao: true, escala: ESCALA_DEMONSTRACAO, ...(acoes ? { acoes: true } : {}),
      projetos: [APP, API, DADOS],
      herois,
      objetivo },
    envelopes: envelopar(niv),
  };
}

// ---------------- as nossas ações por cima do trabalho simulado (rodada 7, versão 4) ----------------
// a equipe especialista de cada lado da carta (a de server/repasse/nucleo.js, EQUIPES, pela classe do lado)
const EQUIPE_DO_LADO = { cliente: 'clientes', fornecedor: 'fornecedores', operadora: 'operadoras' };
const INTENCOES_SIM = ['criar', 'consertar', 'melhorar', 'explorar', 'planejar', 'revisar', 'ensinar', 'lancar', 'conversar', 'simples'];
/**
 * As nossas ações por cima do trabalho simulado, o mesmo fato pelos dois caminhos (cada ação a menos de 10 s do
 * evento de trabalho, do mesmo quem): o pedido ganha a ordem do dono; os subagentes, a convocação da equipe (que volta
 * no fim do turno); o push, o envio ao git; o teste, a bateria. Cada marco informado ganha um júri (o fecho com as
 * notas de 3 a 5 juízes; às vezes pede para refazer, e o segundo júri passa): a aprovação derruba a torre de pedra. A
 * publicação vira entrega, e o dono reage. Com `diarias`, um plano do time por dia (um passo por tarefa), a energia
 * da manhã, a troca de conta quando a semana acaba e, uma vez por semana, uma carta selada que passa pela
 * convocadora, pela equipe e pelo dono, na ordem do repasse (a equipe é a do lado, como no repasse). Com `sessao` (a
 * demonstração, uma sessão de minutos), o plano da sessão, a energia no começo e uma carta inteira em minutos. Gerador
 * próprio (semente + 1000): o trabalho simulado
 * fica igual, byte a byte, com ou sem as ações. Os heróis do time simulado são pessoas e um agente: a ordem de cada
 * um vem do próprio código (o pedido dele); as ações do dono (a reação, a troca de conta, a decisão sobre a carta)
 * vêm sem `quem` (o papel diz "o dono"), ou do código `dono`, quando dado.
 */
export function comAcoes(brutos, { semente = 1, inicioEm = 0, fuso = -180, dias = 1, juriEm = [2 * MIN, 6 * MIN], diarias = true, sessao = false, dono = null } = {}) {
  const r = aleatorio(((semente >>> 0) + 1000) >>> 0);
  const saida = [...brutos];
  const add = (em, quem, ev, projeto = null) => saida.push([Math.floor(em), quem, projeto, ev]);
  const ord = [...brutos].map((b, i) => [b, i]).sort((a, b) => a[0][0] - b[0][0] || a[1] - b[1]).map(([b]) => b);
  const projetoDe = {}, desdePush = {}, emCampo = {};
  let juris = 0, equipes = 0;
  const notas = (passa, n) => Array.from({ length: n }, (_, i) => (passa || i ? Math.round((9.5 + r() * 0.5) * 10) / 10 : Math.round((8.4 + r() * 0.5) * 10) / 10));
  for (const [em, quem, projeto, ev] of ord) {
    if (quem && projeto) projetoDe[quem] = projeto;
    const frente = quem ? projetoDe[quem] || projeto || null : projeto;
    const comFrente = frente ? { frente } : {};
    switch (ev.tipo) {
      case 'pedido': {
        if (!quem) break;
        const a = ev.assinatura || {};
        add(em + 2 * SEG, quem, { tipo: 'ordem', intencao: INTENCOES_SIM.includes(a.intencao) ? a.intencao : 'simples', ...(typeof a.energia === 'number' ? { forca: Math.max(0, Math.min(1, a.energia)) } : {}),
          tamanho: a.escala === 'epica' ? 'longa' : a.escala === 'media' ? 'media' : 'curta', canal: r.chance(0.6) ? 'voz' : 'texto', aparelho: r.chance(0.7) ? 'celular' : 'computador' });
        break;
      }
      case 'agente': {
        if (!quem) break;
        const equipe = `equipe-${(equipes++).toString(36)}`;
        (emCampo[quem] ||= []).push(equipe);
        add(em + SEG, quem, { tipo: 'convocacao', equipe, papeis: Math.max(1, Math.min(12, ev.paralelo || 1)), modelo: r.um(['fable', 'opus', 'sonnet']), oficio: 'codigo', ...comFrente });
        break;
      }
      case 'ocioso':
        // o fim do turno: as equipes do herói voltam com o pré-voto delas
        for (const equipe of emCampo[quem] || []) add(em + SEG, quem, { tipo: 'equipe_volta', equipe, resultado: r.chance(0.85) ? 'entregou' : r.chance(0.5) ? 'parcial' : 'caiu', nota: Math.round((8 + r() * 2) * 10) / 10, ...comFrente });
        if (quem) emCampo[quem] = [];
        break;
      case 'commit': if (quem) desdePush[quem] = (desdePush[quem] || 0) + 1; break;
      case 'push': if (quem) { add(em + 3 * SEG, quem, { tipo: 'envio_git', remotos: 2, commits: desdePush[quem] || 0 }); desdePush[quem] = 0; } break;
      case 'teste':
        if (quem && typeof ev.ok === 'boolean') add(em + SEG, quem, { tipo: 'teste', bateria: 'unidade', passou: r.entre(40, 400), falhou: ev.ok ? 0 : r.entre(1, 5) });
        break;
      case 'publicacao':
        if (quem && ev.ok) { add(em + 30 * SEG, quem, { tipo: 'entrega', formato: 'pagina' }); add(em + r.entre(5, 40) * MIN, dono, { tipo: 'reacao', veredito: r.chance(0.7) ? 'aprova' : 'pede_mais', forca: Math.round(r() * 100) / 100 }); }
        break;
      case 'objetivo': {
        if (ev.fim) break;
        // o marco informado: o júri da frente de quem fechou a tarefa (às vezes pede para refazer; o segundo passa)
        const t = em + r.entre(Math.round(juriEm[0] / SEG), Math.round(juriEm[1] / SEG)) * SEG;
        const passa = r.chance(0.75), n = r.entre(3, 5);
        // conserto da rodada 7: a equipe da obra volta com o baú antes de cada júri (o júri julga o que ela trouxe; a aprovação
        // sem essa volta não muda o mapa); a que refez volta de novo antes do segundo júri
        const volta = (s) => add(s - SEG, null, { tipo: 'equipe_volta', equipe: 'obra', resultado: 'entregou', ...comFrente });
        volta(t);
        add(t, null, { tipo: 'juri', fase: 'fecha', id: `juri-${(juris++).toString(36)}`, equipe: 'obra', notas: notas(passa, n), ...comFrente });
        if (!passa) { const t2 = t + Math.max(juriEm[1], 20 * SEG) * 2; volta(t2); add(t2, null, { tipo: 'juri', fase: 'fecha', id: `juri-${(juris++).toString(36)}`, equipe: 'obra', notas: notas(true, r.entre(3, 5)), ...comFrente }); }
        break;
      }
      default: break;
    }
  }
  if (diarias || sessao) {
    // o plano do time, um por dia da empresa: abre antes da primeira tarefa do dia (depois do fecho do anterior), acende
    // um passo por tarefa, fecha depois da última
    const local = (t) => t + fuso * MIN;
    const porDia = {};
    for (const [em, , , ev] of ord) if (ev.tipo === 'tarefa_concluida') (porDia[Math.floor((local(em) - local(inicioEm)) / DIA)] ||= []).push(em);
    let fechou = -Infinity;
    for (const d of Object.keys(porDia).map(Number).sort((a, b) => a - b)) {
      const ts = porDia[d].sort((a, b) => a - b).slice(0, 99);
      add(Math.max(ts[0] - 30 * SEG, fechou + SEG), null, { tipo: 'plano', fase: 'abre', passos: ts.length, id: `plano-${d}` });
      ts.forEach((t, i) => add(t + 5 * SEG, null, { tipo: 'plano', fase: 'passo', passo: i + 1, id: `plano-${d}` }));
      fechou = ts.at(-1) + 30 * SEG;
      add(fechou, null, { tipo: 'plano', fase: 'fecha', id: `plano-${d}` });
    }
  }
  if (sessao) {
    // a demonstração (uma sessão de minutos): a energia no começo e uma carta selada inteira, na ordem do repasse, com
    // os mesmos papéis da carta da semana (a convocadora recebe e entrega, a equipe escreve, o dono aprova e envia)
    add(inicioEm + 20 * SEG, null, { tipo: 'energia', janela: 0.35, semanal: 0.62, ritmo: 'solta' });
    const fases = [['chega', null, 40], ['triada', null, 70], ['na_equipe', null, 100, { equipe: EQUIPE_DO_LADO.cliente }], ['resposta', null, 230, { equipe: EQUIPE_DO_LADO.cliente }],
      ['com_dono', null, 240], ['aprovada', dono, 330], ['enviada', dono, 345], ['arquivada', null, 430]];
    for (const [fase, q, s, x] of fases) add(inicioEm + s * SEG, q, { tipo: 'interacao_negocio', id: 'carta-da-sessao', lado: 'cliente', fase, ...(x || {}) });
  }
  if (diarias) {
    let semana = 0, conta = 1;
    for (let d = 0; d < dias; d++) {
      const mn = inicioEm + d * DIA, dia = new Date(mn + 12 * H).getUTCDay();
      // a energia da manhã: a janela do dia e a cota da semana, que sobe até a troca de conta
      semana = dia === 1 ? r() * 0.1 : Math.min(1, semana + 0.12 + r() * 0.08);
      add(mn + 8 * H, null, { tipo: 'energia', janela: Math.round(r() * 60) / 100, semanal: Math.round(semana * 100) / 100, ritmo: semana > 0.9 ? 'segura' : 'solta' });
      if (semana >= 0.97) { add(mn + 8 * H + MIN, dono, { tipo: 'troca_de_conta', de: `conta-${conta}`, para: `conta-${conta + 1}`, motivo: 'cota_semanal' }); conta++; semana = 0.02; }
      // a carta selada da semana (quarta-feira): a convocadora recebe, a equipe responde, o dono aprova e envia
      if (dia === 3) {
        const id = `carta-${d}`, lado = r.um(['cliente', 'fornecedor', 'operadora']);
        const fases = [['chega', null, 10 * H], ['triada', null, 10 * H + 5 * MIN], ['na_equipe', null, 10 * H + 10 * MIN, { equipe: EQUIPE_DO_LADO[lado] }], ['resposta', null, 11 * H + 30 * MIN, { equipe: EQUIPE_DO_LADO[lado] }],
          ['com_dono', null, 11 * H + 35 * MIN], ['aprovada', dono, 14 * H], ['enviada', dono, 14 * H + 2 * MIN], ['arquivada', null, 16 * H]];
        for (const [fase, q, h, x] of fases) add(mn + h, q, { tipo: 'interacao_negocio', id, lado, fase, ...(x || {}) });
      }
    }
  }
  return saida;
}

// ---------------- as nossas ações (direção de 01/12/2026, 21h20) ----------------
/**
 * Uma sessão simulada contada pelas nossas ações: o dono manda pelo celular, a direção planeja, convoca equipes,
 * o júri vota, a captura espera a fila, a régua mede, os testes rodam, o envio vai aos dois remotos, a energia segura,
 * o dono troca de conta, recebe a entrega e reage, o recado chega, a carta de negócio passa pelo portão. Todos os
 * dezesseis tipos do contrato, com o trabalho de fundo (commits, push) no palco. Simulação marcada, versão 3, sem
 * dado pessoal (os papéis no lugar dos nomes). Serve para o texto, para os testes e para o elenco ver os lances.
 */
export function partidaDeAcoes({ inicioEm = Date.UTC(2026, 11, 9, 23, 0), fuso = -180 } = {}) {
  const DONO = 'h-dono', DIR = 'h-direcao';
  const brutos = [];
  const ev = (s, quem, projeto, e) => brutos.push([inicioEm + Math.round(s * SEG), quem, projeto, e]);
  const acao = (s, quem, e) => ev(s, quem, null, e);
  // 20:00 — o portão está fechado; o dono manda por voz, do celular
  acao(5, DONO, { tipo: 'ordem', intencao: 'criar', forca: 0.8, tamanho: 'longa', canal: 'voz', aparelho: 'celular' });
  acao(20, DIR, { tipo: 'plano', fase: 'abre', passos: 5, id: 'plano-1' });
  acao(30, DIR, { tipo: 'energia', janela: 0.12, semanal: 0.4, ritmo: 'solta', conta: 'c1' });
  // três equipes, uma por frente
  acao(40, DIR, { tipo: 'convocacao', equipe: 'mapa', frente: 'f-mapa', papeis: 4, modelo: 'fable', oficio: 'fotos' });
  acao(45, DIR, { tipo: 'convocacao', equipe: 'partida', frente: 'f-partida', papeis: 4, modelo: 'opus', oficio: 'codigo' });
  acao(50, DIR, { tipo: 'convocacao', equipe: 'elenco', frente: 'f-elenco', papeis: 3, modelo: 'sonnet', oficio: 'roteiro' });
  acao(60, DIR, { tipo: 'plano', fase: 'passo', passo: 1 });
  // o trabalho de fundo: commits e push na frente da partida
  ev(80, DIR, 'f-partida', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', ref: 's1' } });
  ev(95, DIR, 'f-partida', { tipo: 'push' });
  acao(120, DIR, { tipo: 'teste', bateria: 'partida', passou: 112, falhou: 0, frente: 'f-partida' });
  // a captura espera a fila; a régua mede contra a referência
  acao(150, DIR, { tipo: 'captura', fase: 'fila', fila: 2, frente: 'f-mapa' });
  acao(170, DIR, { tipo: 'captura', fase: 'tira', fila: 1, segundos: 42, frente: 'f-mapa' });
  acao(200, DIR, { tipo: 'medida', metrica: 'fps-celular', valor: 58, referencia: 60, unidade: 'fps', ok: true, frente: 'f-mapa' });
  acao(230, DIR, { tipo: 'equipe_volta', equipe: 'partida', frente: 'f-partida', resultado: 'entregou', nota: 9.2, oficio: 'codigo' });
  acao(240, DIR, { tipo: 'plano', fase: 'passo', passo: 2 });
  // o júri da partida: quatro votos e o fecho aprovado (marco: cai a torre de fora da rota da frente)
  acao(260, DIR, { tipo: 'juri', fase: 'voto', equipe: 'partida', juiz: 1, nota: 9.5, frente: 'f-partida' });
  acao(265, DIR, { tipo: 'juri', fase: 'voto', equipe: 'partida', juiz: 2, nota: 9.6, frente: 'f-partida' });
  acao(270, DIR, { tipo: 'juri', fase: 'voto', equipe: 'partida', juiz: 3, nota: 9.5, frente: 'f-partida' });
  acao(275, DIR, { tipo: 'juri', fase: 'voto', equipe: 'partida', juiz: 4, nota: 9.7, frente: 'f-partida' });
  acao(280, DIR, { tipo: 'juri', fase: 'fecha', equipe: 'partida', notas: [9.5, 9.6, 9.5, 9.7], frente: 'f-partida' });
  // o envio aos dois remotos; a energia pede ritmo; a conta troca
  acao(300, DIR, { tipo: 'envio_git', remotos: 2, commits: 1, ok: true });
  acao(330, DIR, { tipo: 'energia', janela: 0.93, semanal: 0.97, ritmo: 'segura' });
  acao(345, DONO, { tipo: 'troca_de_conta', de: 'c1', para: 'c2', motivo: 'cota_semanal' });
  acao(350, DIR, { tipo: 'energia', janela: 0.02, semanal: 0.05, ritmo: 'solta' });
  // o mapa volta, mas o júri pede refazer; a equipe volta à forja
  acao(380, DIR, { tipo: 'equipe_volta', equipe: 'mapa', frente: 'f-mapa', resultado: 'entregou', nota: 9.0, oficio: 'fotos' });
  acao(400, DIR, { tipo: 'juri', fase: 'fecha', equipe: 'mapa', notas: [9.1, 9.4, 8.8, 9.3], frente: 'f-mapa' });
  acao(410, DIR, { tipo: 'convocacao', equipe: 'mapa', frente: 'f-mapa', papeis: 4, modelo: 'fable', oficio: 'fotos' });
  // a entrega ao dono e a reação dele
  acao(430, DIR, { tipo: 'entrega', formato: 'video', segundos: 40 });
  acao(470, DONO, { tipo: 'reacao', veredito: 'pede_mais', forca: 0.7 });
  acao(480, DONO, { tipo: 'ordem', intencao: 'melhorar', forca: 0.6, tamanho: 'media', canal: 'voz', aparelho: 'celular' });
  // o recado do chat geral; a carta de negócio passa pelo portão e só sai com o OK do dono
  acao(500, DIR, { tipo: 'recado', de: 'geral', para: 'partida', natureza: 'ordem' });
  acao(520, DIR, { tipo: 'interacao_negocio', lado: 'fornecedor', fase: 'chega', equipe: 'operacao' });
  acao(540, DIR, { tipo: 'interacao_negocio', lado: 'fornecedor', fase: 'resposta', equipe: 'operacao' });
  acao(560, DONO, { tipo: 'interacao_negocio', lado: 'fornecedor', fase: 'aprovada' });
  // o elenco volta; a direção fecha o plano; o dono abre o portão só para dentro
  acao(600, DIR, { tipo: 'equipe_volta', equipe: 'elenco', frente: 'f-elenco', resultado: 'entregou', nota: 9.5, oficio: 'roteiro' });
  acao(620, DIR, { tipo: 'plano', fase: 'fecha' });
  acao(640, DONO, { tipo: 'portao', estado: 'interno' });
  acao(660, DONO, { tipo: 'reacao', veredito: 'aprova', forca: 0.9 });
  const herois = [
    { quem: DONO, nome: 'O dono', tipo: 'pessoa', papel: 'o dono do produto', historico: {} },
    { quem: DIR, nome: 'A direção', tipo: 'agente', papel: 'a direção', historico: { feat: 6, docs: 2 } },
  ];
  return {
    formato: 'iaorg-arena-gravacao', regras: 3, planta: 'arena-tres-rotas', fonte: 'simulada', simulacao: true,
    config: { semente: 1, inicioEm, fuso, simulacao: true, versao: 3, acoes: true, projetos: ['f-partida', 'f-mapa', 'f-elenco'], herois, objetivo: { id: 'objetivo-das-acoes', marcos: 6 } },
    envelopes: envelopar(brutos),
  };
}
