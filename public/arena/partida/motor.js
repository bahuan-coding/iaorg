// O motor de regras da partida: eventos de trabalho entram, lances saem. Puro: sem Three.js, sem navegador,
// sem Math.random e sem relógio escondido (o tempo é sempre o `em` do envelope ou o `agora` de quem chama).
// A tabela pública está em ./regras.js; este arquivo só a cumpre.
//
// Forma da partida: um objeto JSON simples (sem Map, sem Set, sem função), para que a gravação, a reprise e a
// comparação byte a byte funcionem com JSON.stringify.
import { VERSOES, VERSAO_REGRAS, ITENS, LANCES, LANCES_V4 } from './regras.js';
import { arquetipoDe, normalizarTipo, TIPOS } from '../../arquetipos.js';
import { eAcao, validarAcao, codigoDeAcao, mediana, resultadoDoJuri, MOTIVOS_ACAO, TIPOS_ACAO, ORDEM_CARTA, FASES_DEPOIS_DO_DONO, FASES_PUBLICAS_CARTA, CARTA_PUBLICA, papelDaAcao, eDoDono, NOTA_MINIMA } from './acoes.js';

export const ROTAS = ['cima', 'meio', 'baixo'];
const ORDEM_EMPATE = [1, 0, 2]; // meio, cima, baixo
const FREQUENTES = ['pensando', 'lendo', 'buscando', 'editando', 'terminal', 'web'];
const INTENCOES = ['criar', 'consertar', 'melhorar', 'explorar', 'planejar', 'revisar', 'ensinar', 'lancar', 'conversar'];
const ESTADOS_PR = ['aberto', 'revisao', 'aprovado', 'mesclado', 'fechado'];
const GESTOS = ['comemorar', 'acenar', 'pensar', 'forjar'];
const DIA_MS = 86_400_000;
// o teto de lances por minuto (versão 3) não segura quem sai, o fim do turno, a presença, os frequentes (que já
// têm o teto de 5 min), o commit (o quartel já junta os commits na onda) nem o objetivo (o fato da empresa)
const LIVRES_DO_TETO = ['sessao_fim', 'ocioso', 'ativo', 'commit', 'objetivo', ...FREQUENTES];
// eventos do time: contam no teto do time mesmo quando trazem `quem`
const TIME = ['ci', 'publicacao', 'incidente', 'auditoria', 'mana', 'pausa'];

const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
const limita = (v, a, b) => Math.max(a, Math.min(b, v));
const r4 = (v) => Math.round(v * 10000) / 10000;
const curto = (v, n = 64) => (v == null ? null : String(v).slice(0, n));

// ---------------- a porta do envelope (vale para todas as versões) ----------------
// Nada muda no estado antes de o envelope inteiro valer. `quem`, `projeto` e os ids são códigos opacos: texto ou
// número, aparados, e nunca um nome que o próprio JavaScript usa por dentro (`__proto__`, `constructor`,
// `toString`…): esses escreveriam em Object.prototype ou em Object. O `seq` é inteiro seguro e não salta mais que
// SALTO_SEQ; o `em` é número e não salta mais que SALTO_EM à frente do relógio da partida.
export const PORTA = Object.freeze({ SALTO_SEQ: 1_000_000, SALTO_EM: 400 * DIA_MS, QUEM: 40, PROJETO: 64, ID: 64, TIPO: 32, HEROIS: 200,
  // as nossas ações (direção de 01/12/2026, 21h20): o teto de lances por minuto não as corta (elas são a história);
  // a porta só recusa a rajada absurda: mais de 120 ações num minuto, ou mais de 40 do mesmo tipo
  ACOES_MINUTO: 120, ACAO_TIPO_MINUTO: 40 });
const NOME_INTERNO = (s) => s === '__proto__' || Object.prototype.hasOwnProperty.call(Object.prototype, s) || s === 'prototype';
/** Um código opaco: texto ou número finito, aparado em `n`, sem nome interno. Inválido: undefined; ausente: null. */
export function codigo(v, n = 64) {
  if (v == null || v === '') return null;
  if (typeof v !== 'string' && !(typeof v === 'number' && Number.isFinite(v))) return undefined;
  const s = String(v).slice(0, n);
  return NOME_INTERNO(s) ? undefined : s;
}
const idDe = (v, n = PORTA.ID) => codigo(v, n) || null;

/** Faixa pública da mana. */
export const faixaDaMana = (f) => (f >= 0.75 ? 'cheia' : f >= 0.35 ? 'meia' : f > 0 ? 'baixa' : 'vazia');

// versão 4 (conserto da rodada 7): os motivos escritos do que não vira lance (o teste de verdade confere cada um)
export const MOTIVO_ROTEIRO_GUARDIAO = 'roteiro da empresa: o Guardião fica fora do palco';
export const MOTIVO_ROTEIRO_TROPA = 'roteiro da empresa: a tropa nasce só da Volta à Forja';
export const MOTIVO_PUSH_DEDUZIDO = 'push deduzido de quem não está na partida';
export const MOTIVO_NIVEL_PUBLICO = 'nível: fica por dentro na versão pública';
// versão 4 (conserto da rodada 8): a fila de objetivos tem teto
export const MOTIVO_FILA_CHEIA = 'objetivo novo: a fila de objetivos está cheia';

/**
 * Partida nova. config = { objetivo: { id, marcos, tarefas, titulo? }, herois: [{ quem, agente, historico }],
 * projetos: [códigos, na ordem], semente, inicioEm, fuso (minutos em relação ao UTC; Brasília = -180),
 * publica (true na vitrine), simulacao (true quando a fonte é simulada), versao (das regras) }.
 */
export function novaPartida(config = {}) {
  const versao = VERSOES[config.versao] ? config.versao : VERSAO_REGRAS;
  const inicioEm = Math.floor(num(config.inicioEm, 0));
  const obj = config.objetivo || {};
  const p = {
    versao,
    semente: Math.floor(num(config.semente, 1)) >>> 0,
    publica: !!config.publica,
    simulacao: !!config.simulacao,
    fuso: limita(Math.round(num(config.fuso, -180)), -14 * 60, 14 * 60),
    inicioEm, agora: inicioEm, ultimoSeq: null,
    proximoId: 1,
    rotaDe: {}, projetosPorRota: [0, 0, 0], ordemProjetos: 0,
    herois: {}, ordemHerois: [],
    ondas: [], formando: {}, ultimaOnda: {},
    cerco: ROTAS.map(() => ({ ondas: 0, chegadas: 0, commits: 0, tropas: 0, fase: null, refs: [] })),
    entreguesPorRota: [0, 0, 0],
    falhas: [],
    torres: torresIniciais(), quedas: [], ultimaQueda: null, vitoriaPendente: false,
    nucleo: { nos: { caido: false }, eles: { caido: false } },
    pressao: [0, 0, 0],
    guardiao: [null, null], filaGuardiao: [],
    mana: null, pausa: false,
    objetivo: { id: idDe(obj.id) || 'objetivo', marcos: limita(Math.floor(num(obj.marcos, 0)), 0, 99), cumpridos: 0, progresso: 0,
      tarefas: Math.max(0, Math.floor(num(obj.tarefas, 0))), feitas: 0, tarefasVistas: [] },
    fila: [],
    fim: null,
    dia: null,
    placar: { ondas: 0, commits: 0, cruzaram: 0, entregues: 0, recuaram: 0, falhasAbertas: 0, falhasFechadas: 0, torres: 0, publicacoes: 0, guardioes: 0 },
  };
  if (VERSOES[versao].TORRE_COM_TRABALHO) { p.trabalhoRota = [0, 0, 0]; p.devida = null; }
  if (VERSOES[versao].REF_UMA_VEZ) p.refsVistos = [];
  // rodada 5, todas as versões e só com a configuração (sem ela, o estado fica igual ao de antes, byte a byte): os
  // apelidos (dois códigos da mesma pessoa são um herói só) e o nosso lado (o nome e a marca da empresa)
  const apelidos = apelidosDe(config.herois);
  // versão 4: todo código da configuração com a forma de código da porta das ações (o que não tem fica fora)
  const V = VERSOES[versao];
  const forma = (q) => !V.PORTA_CODIGO || !!codigoDeAcao(q);
  if (apelidos && V.PORTA_CODIGO) for (const k of Object.keys(apelidos)) if (!forma(k) || !forma(apelidos[k])) delete apelidos[k];
  if (apelidos && Object.keys(apelidos).length) p.apelidos = apelidos;
  const time = timeDe(config.time);
  if (time) p.time = time;
  for (const [i, q] of (Array.isArray(config.projetos) ? config.projetos : []).entries()) if (i < 64 && codigo(q, PORTA.PROJETO) && forma(codigo(q, PORTA.PROJETO))) rotaDoProjeto(p, codigo(q, PORTA.PROJETO));
  for (const h of (Array.isArray(config.herois) ? config.herois : []).slice(0, 200)) {
    const q = h && codigo(h.quem, PORTA.QUEM);
    if (q && forma(q) && !(apelidos && Object.prototype.hasOwnProperty.call(apelidos, q))) heroiNovo(p, q, h); // o apelido nunca é herói à parte
  }
  // versão 4: os códigos do dono (config.dono), quando a configuração diz: as ações do dono (a ordem, a reação, o
  // portão, a troca de conta e a decisão sobre a carta) só valem vindas deles
  if (V.ACAO_EM_ORDEM && config.dono != null) {
    const d = [...new Set((Array.isArray(config.dono) ? config.dono : [config.dono]).slice(0, 8).map((x) => codigoDeAcao(x)).filter(Boolean))];
    if (d.length) p.dono = d;
  }
  // versão 4 (conserto da rodada 7): as chaves que nasciam quando eram usadas nascem aqui, sempre na mesma ordem (a ordem
  // de nascimento dependia da cadência de quem chama `avancar`); a guarda do júri; a hora do último lance que saiu
  if (V.ESTADO_FIXO) Object.assign(p, { teto: null, minuto: null, acoes: null, par: null, travessias: null, pausaCausa: null, guardas: [], ultimoEm: null });
  // as rotas com trabalho (onda que saiu ou ação com frente): só elas recebem pedra; conserto da rodada 8: a pedra que o marco
  // deve e ainda não achou rota com trabalho fica anotada, e é fincada quando o trabalho chega
  if (V.PEDRA_SO_COM_TRABALHO) { p.comTrabalho = [0, 0, 0]; p.pedraDevida = null; }
  // a fonte declara que manda as nossas ações (config.acoes): o lance do jogo do mesmo fato espera a ação par
  if (V.PAR_SO_DECLARADO && config.acoes === true) p.fonteComAcoes = true;
  // o roteiro da empresa (config.roteiro; ROTEIRO.md, seção 2): fora do palco o Guardião, a suprema, o item, a troca de
  // classe, a reunião na praça e a tropa que não nasce da Volta à Forja (a tarefa travada, o teste que falha, o CI vermelho)
  if (V.ROTEIRO && config.roteiro === true) p.roteiro = true;
  return p;
}

/** O texto de exibição: aparado, sem caractere de controle, até `n` letras; vazio é ausente. */
const exibicao = (v, n) => (typeof v === 'string' && v.trim() ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) || null : null);

/**
 * Os apelidos da configuração: `herois[].apelidos` lista os outros códigos da mesma pessoa (outro e-mail, outra
 * estação). Devolve { apelido: código do herói } ou null. Códigos opacos (a porta); até 16 por herói e 400 no
 * todo; um apelido de apelido leva ao primeiro dono.
 */
function apelidosDe(herois) {
  const mapa = {};
  let n = 0;
  for (const h of (Array.isArray(herois) ? herois : []).slice(0, 200)) {
    const dono = h && codigo(h.quem, PORTA.QUEM);
    if (!dono || !Array.isArray(h.apelidos)) continue;
    for (const a of h.apelidos.slice(0, 16)) {
      const c = codigo(a, PORTA.QUEM);
      if (c && c !== dono && !Object.prototype.hasOwnProperty.call(mapa, c) && n < 400) { mapa[c] = dono; n++; }
    }
  }
  if (!n) return null;
  for (const k of Object.keys(mapa)) { let d = mapa[k], g = 0; while (Object.prototype.hasOwnProperty.call(mapa, d) && mapa[d] !== k && g++ < 8) d = mapa[d]; mapa[k] = d; }
  for (const k of Object.keys(mapa)) if (mapa[k] === k) delete mapa[k];
  return Object.keys(mapa).length ? mapa : null;
}

/** O nosso lado: { nome, marca } da configuração (a marca é um caminho do próprio site, nunca um endereço de fora). */
function timeDe(t) {
  if (!t || typeof t !== 'object' || Array.isArray(t)) return null;
  const nome = exibicao(t.nome, 40);
  const m = typeof t.marca === 'string' ? t.marca.trim() : '';
  const marca = m.length <= 200 && /^\/[\w\-./]+$/.test(m) && !m.includes('//') && !m.includes('..') ? m : null;
  return nome || marca ? { ...(nome ? { nome } : {}), ...(marca ? { marca } : {}) } : null;
}

function torresIniciais() {
  const t = [];
  for (const tier of [1, 2, 3]) for (const [ir, r] of ROTAS.entries()) t.push({ id: `eles-${r}-${tier}`, lado: 'eles', rota: ir, tier, vida: 1, caida: false });
  t.push({ id: 'eles-nucleo-a', lado: 'eles', rota: -1, tier: 4, vida: 1, caida: false });
  t.push({ id: 'eles-nucleo-b', lado: 'eles', rota: -1, tier: 4, vida: 1, caida: false });
  return t;
}

// ---------------- heróis ----------------
function heroiNovo(p, quem, info = {}) {
  if (p.herois[quem]) return p.herois[quem];
  const historico = info.historico && typeof info.historico === 'object' ? info.historico : {};
  const a = arquetipoDe(historico);
  // o elenco real (rodada 5): nome, tipo (pessoa ou agente), papel e epíteto, só quando a configuração dá; vão ao
  // retrato e às frases e não mudam regra nenhuma (o tipo só diz se é agente de IA)
  const tipo = info.tipo === 'pessoa' || info.tipo === 'agente' ? info.tipo : null;
  const vitrine = { ...(exibicao(info.nome, 60) ? { nome: exibicao(info.nome, 60) } : {}), ...(tipo ? { tipo } : {}),
    ...(exibicao(info.papel, 80) ? { papel: exibicao(info.papel, 80) } : {}), ...(exibicao(info.epiteto, 80) ? { epiteto: exibicao(info.epiteto, 80) } : {}) };
  const h = {
    id: quem, agente: tipo ? tipo === 'agente' : !!info.agente, classe: a.id, tipoClasse: a.tipo || null,
    janela: [], janelaTarefas: [], pedidos: [], conjunto: [],
    nivel: limita(Math.floor(num(info.nivel, 1)), 1, 60),
    estado: 'fora', modo: null, rota: 1, ultimo: null, ultimoTrabalha: null,
    invocacoes: 0, itens: [], pedidoAberto: null, ultimoLongo: null,
    seq: { n: 0, ultimo: null, aberta: false, causa: null },
    rajada: { n: 0, ultimo: null, aberta: false, causa: null },
    guardiao: false, causaUltimo: null,
    ...vitrine,
  };
  p.herois[quem] = h;
  p.ordemHerois.push(quem);
  return h;
}

function rotaDoProjeto(p, projeto) {
  if (projeto == null || projeto === '') return 1;
  const k = curto(projeto);
  if (p.rotaDe[k] != null) return p.rotaDe[k];
  // versão 4 (conserto da rodada 8): a memória das rotas tem teto; o projeto além dele não ganha rota (devolve null: o evento
  // fica na rota em que o herói está, e o do time na do meio), e a memória não cresce com códigos novos
  const T = VERSOES[p.versao].TETO_PROJETOS;
  if (T && p.ordemProjetos >= T) return null;
  let rota;
  const n = p.ordemProjetos;
  if (n < 3) rota = ORDEM_EMPATE[n];
  else rota = ORDEM_EMPATE.reduce((m, r) => (p.projetosPorRota[r] < p.projetosPorRota[m] ? r : m), ORDEM_EMPATE[0]);
  p.rotaDe[k] = rota; p.projetosPorRota[rota]++; p.ordemProjetos++;
  return rota;
}

// ---------------- a API pública ----------------
/**
 * Aplica um envelope { seq, em, quem, projeto, ev } e devolve os lances gerados (os de tempo vêm antes, porque
 * o relógio anda até `em` primeiro). Nunca lança erro. Quando o evento não vira lance, o vetor devolvido traz
 * `absorvido` com o motivo (vai para o teste de verdade; não muda o estado).
 */
export function aplicar(p, env) {
  const info = { nTempo: 0, seq: null };
  const saida = aplicarBruto(p, env, info);
  if (!p || !VERSOES[p.versao] || !VERSOES[p.versao].MINUTO_DO_TIME) return saida;
  // o efeito de quem assiste (aplauso, marca) não é fato e não mexe no relógio: sai na hora e só ocupa espaço no minuto; fica
  // fora da ordem dos fatos (não passa por `semAtraso`, e não empurra a hora de lance nenhum)
  if (info.efeito) { contarEfeito(p, saida); return saida; }
  // a recusa da porta não toca em nada, nem na mesa do minuto: o envelope não entrou (o seq só é dado depois da porta)
  if (info.seq == null) return saida;
  // versão 4: o minuto do time. Os lances de tempo passam primeiro (o relógio andou até `em`); depois a presença que
  // o evento desfez sai da fila (o herói voltou, foi à praça, saiu); por último, os lances do próprio evento.
  // versão 4 (rodada 7): o mesmo fato pelos dois caminhos; o eco do gênero espera a ação par ou vai ao fundo
  const par = VERSOES[p.versao].PAR_JANELA;
  const tempo = emOrdem(p, saida.slice(0, info.nTempo));
  const out = mesaDoMinuto(p, par ? soltarEcos(p, tempo) : tempo);
  reconciliar(p);
  const proprios = par ? parear(p, saida.slice(info.nTempo), info) : saida.slice(info.nTempo);
  // conserto da rodada 8: a ação que traz outro lance consigo (o do jogo do mesmo fato, que vai ao fundo agora ou depois; a
  // presença de quem age; a pedra que esperava trabalho) não espera o fim do minuto: a causa sai antes do que ela causa
  if (info.acao) info.comLance = proprios.length > 1 || !!info.casou;
  for (const l of mesaDoMinuto(p, proprios, info)) out.push(l);
  if (saida.absorvido) out.absorvido = saida.absorvido;
  else if (!out.some((l) => l.causa === info.seq)) {
    // versão 4 (conserto): a ação que chegou com o minuto cheio sai no fim dele, junto com as do mesmo tipo
    if (info.acao && p.minuto && p.minuto.acoes && p.minuto.acoes.some((l) => l.causa === info.seq)) out.absorvido = MOTIVO_JUNTA;
    else if (info.segurou) out.absorvido = MOTIVO_PAR;
    else if (saida.length > info.nTempo) out.absorvido = 'presença: sai no fim do minuto';
  }
  semAtraso(p, out);
  return out;
}

/** Versão 4 (conserto): os lances de tempo de uma chamada, em ordem de hora (a travessia calculada dentro do passo de 1 s). */
function emOrdem(p, ls) {
  if (!VERSOES[p.versao].SEM_ATRASO || ls.length < 2) return ls;
  return ls.map((l, i) => [l, i]).sort((a, b) => a[0].em - b[0].em || a[1] - b[1]).map((x) => x[0]);
}
/** Versão 4 (conserto): nenhum lance sai atrás de um mais novo; o que sairia antes da hora do último sai com a hora dele. */
function semAtraso(p, ls) {
  if (!VERSOES[p.versao].SEM_ATRASO) return ls;
  for (const l of ls) { if (p.ultimoEm != null && l.em < p.ultimoEm) l.em = p.ultimoEm; p.ultimoEm = l.em; }
  return ls;
}

function aplicarBruto(p, env, info) {
  const saida = [];
  try {
    if (!p || !env || typeof env !== 'object') { saida.absorvido = 'envelope inválido'; return saida; }
    // ---- a porta: tudo é conferido antes de qualquer mudança de estado ----
    const seq = typeof env.seq === 'number' || typeof env.seq === 'string' ? Math.floor(num(env.seq, NaN)) : NaN;
    const ev = env.ev && typeof env.ev === 'object' && !Array.isArray(env.ev) ? env.ev : null;
    const tipo = ev && typeof ev.tipo === 'string' ? ev.tipo.slice(0, PORTA.TIPO) : '';
    const emBruto = env.em == null ? p.agora : typeof env.em === 'number' || typeof env.em === 'string' ? Math.floor(num(env.em, NaN)) : NaN;
    if (!Number.isFinite(emBruto)) { saida.absorvido = 'em inválido'; return saida; }
    if (emBruto - p.agora > PORTA.SALTO_EM) { saida.absorvido = 'em salta demais à frente do relógio'; return saida; }
    // efeitos de quem assiste: ficam fora da ordem dos fatos e não mudam a partida (nem o relógio, nem o seq)
    if (tipo === 'aplauso' || tipo === 'marca') {
      info.efeito = true;
      // (conserto da rodada 8: o efeito fica fora da ordem dos fatos e sai com a hora dele; prendê-lo à hora do relógio da
      // partida fazia a hora dele depender da cadência de quem chama o relógio, e andar o relógio por ele mudaria a hora dos fatos)
      saida.push({ tipo, em: Math.max(p.agora, emBruto), causa: Number.isSafeInteger(seq) ? seq : null, ...(tipo === 'aplauso' ? { n: limita(Math.floor(num(ev.n, 1)), 1, 99) } : { x: r4(limita(num(ev.x), -1, 1)), z: r4(limita(num(ev.z), -1, 1)) }) });
      return saida;
    }
    if (!Number.isSafeInteger(seq) || seq < 0) { saida.absorvido = 'seq inválido'; return saida; }
    if (p.ultimoSeq != null && seq <= p.ultimoSeq) { saida.absorvido = 'seq repetido ou fora de ordem'; return saida; }
    if (seq - (p.ultimoSeq ?? 0) > PORTA.SALTO_SEQ) { saida.absorvido = 'seq salta demais'; return saida; }
    let quem = codigo(env.quem, PORTA.QUEM);
    const projeto = codigo(env.projeto, PORTA.PROJETO);
    if (quem === undefined) { saida.absorvido = 'quem inválido'; return saida; }
    if (projeto === undefined) { saida.absorvido = 'projeto inválido'; return saida; }
    // versão 4: a porta geral com a mesma forma de código da porta das ações (sem espaço, ponto, arroba; até 32)
    if (VERSOES[p.versao].PORTA_CODIGO && quem && !codigoDeAcao(quem)) { saida.absorvido = 'quem inválido'; return saida; }
    if (VERSOES[p.versao].PORTA_CODIGO && projeto && !codigoDeAcao(projeto)) { saida.absorvido = 'projeto inválido'; return saida; }
    // o apelido (outro código da mesma pessoa, informado na configuração) é o próprio herói
    if (quem && p.apelidos && Object.prototype.hasOwnProperty.call(p.apelidos, quem)) quem = p.apelidos[quem];
    // as nossas ações: cada campo conferido (número na faixa, opção da lista, código opaco); texto livre, campo que o
    // tipo não tem e rajada absurda recusam o envelope inteiro, antes de qualquer mudança
    let acao = null;
    if (ev && eAcao(tipo, ev)) {
      if (quem && !codigoDeAcao(quem)) { saida.absorvido = MOTIVOS_ACAO.quem; return saida; }
      const v = validarAcao(tipo, ev, !!VERSOES[p.versao].ACAO_EM_ORDEM);
      if (!v.ok) { saida.absorvido = v.motivo; if (v.campo) saida.campo = v.campo; return saida; }
      if (rajadaDeAcoes(p, tipo, Math.max(p.agora, emBruto))) { saida.absorvido = MOTIVOS_ACAO.rajada; return saida; }
      // versão 4: repetir, forjar e pular fase recusam aqui, ainda na porta (o estado só é lido)
      // (depois do fim da partida, nada se confere: o envelope sai como "partida encerrada", como qualquer outro)
      const recusa = p.fim ? null : conferirAcao(p, tipo, v.campos, quem);
      if (recusa) { saida.absorvido = recusa.motivo; if (recusa.campo) saida.campo = recusa.campo; return saida; }
      acao = v.campos;
    }
    // ---- o envelope vale: o relógio anda e o fato entra ----
    p.ultimoSeq = seq;
    const em = Math.max(p.agora, emBruto);
    for (const l of avancarBruto(p, em)) saida.push(l);
    info.nTempo = saida.length; info.seq = seq; info.quem = quem; info.tipo = tipo; info.acao = !!acao;
    if (p.fim) { saida.absorvido = 'partida encerrada'; return saida; }
    const P = VERSOES[p.versao];
    if (acao) { const antesA = saida.length; const m = aplicarAcao(p, seq, em, { quem, projeto }, tipo, acao, saida); if (saida.length === antesA) saida.absorvido = m || 'sem tradução'; return saida; }
    if (quem && !p.herois[quem] && p.ordemHerois.length >= PORTA.HEROIS) { saida.absorvido = 'heróis demais na partida'; return saida; }
    // teto de lances por minuto (versão 3): por herói, e os eventos do time juntos; sair e os frequentes passam.
    // A conta é do minuto corrente só (a memória não cresce): { min, n: { quem: lances } }, '' para o time.
    let chave = null;
    if (P.TETO_MINUTO && ev && !LIVRES_DO_TETO.includes(tipo)) {
      chave = quem && !TIME.includes(tipo) ? quem : '';
      const min = Math.floor(em / 60_000);
      if (!p.teto || p.teto.min !== min) p.teto = { min, n: {} };
      if ((p.teto.n[chave] || 0) >= P.TETO_MINUTO) { saida.absorvido = 'teto de lances por minuto'; return saida; }
    }
    const antes = saida.length;
    const motivo = traduzir(p, seq, em, { quem, projeto }, ev, tipo, saida);
    if (chave != null && saida.length > antes) p.teto.n[chave] = (p.teto.n[chave] || 0) + saida.length - antes;
    if (saida.length === antes) saida.absorvido = motivo || 'sem tradução';
  } catch (e) {
    saida.absorvido = 'erro: ' + (e && e.message);
  }
  return saida;
}

/** O tempo passou até `agora`: ondas marcham, encontros acontecem, contagens vencem. Devolve os lances. */
export function avancar(p, agora) {
  const out = avancarBruto(p, agora);
  if (!(p && VERSOES[p.versao] && VERSOES[p.versao].MINUTO_DO_TIME)) return out;
  const tempo = emOrdem(p, out);
  return semAtraso(p, mesaDoMinuto(p, VERSOES[p.versao].PAR_JANELA ? soltarEcos(p, tempo) : tempo));
}

function avancarBruto(p, agora) {
  const out = [];
  if (!p) return out;
  const fimT = Math.floor(num(agora, p.agora));
  if (p.dia == null) mudaDia(p, out);
  // partida encerrada: o relógio para e nada mais acontece (a campanha abre a próxima)
  if (p.fim) return out;
  let guarda = 0;
  // versão 3: o movimento anda em passos fixos alinhados ao relógio (G ms); entre dois passos o relógio anda e nada se
  // move, então chamar `avancar` em outra cadência (os quadros de uma página, a reprise) dá a mesma partida
  const G = VERSOES[p.versao].PASSO_FIXO;
  while (p.agora < fimT && guarda++ < 5_000_000) {
    const movendo = algoSeMove(p);
    const prazo = proximoPrazo(p);
    let t = movendo ? Math.min(fimT, G ? (Math.floor(p.agora / G) + 1) * G : p.agora + 1000) : Math.min(fimT, prazo);
    if (prazo < t) t = prazo;
    if (t <= p.agora) t = p.agora + 1;
    const dt = G ? G / 1000 : (t - p.agora) / 1000;
    p.agora = t;
    if (movendo && (!G || t % G === 0)) mover(p, dt, out);
    prazos(p, out);
    if (p.fim) break; // o Núcleo caiu na contagem: o relógio para
  }
  return out;
}

/** O estado para desenhar. Só números, listas fixas e códigos opacos; nenhuma contagem por pessoa. */
export function retrato(p) {
  const P = VERSOES[p.versao];
  const hora = horaLocal(p, p.agora);
  return {
    versao: p.versao, simulacao: p.simulacao, publica: p.publica,
    relogio: { inicio: p.inicioEm, agora: p.agora, decorrido: p.agora - p.inicioEm, escala: 1, hora: Math.floor(hora / 3600_000), minuto: Math.floor((hora % 3600_000) / 60_000), dia: p.dia },
    rotas: ROTAS.map((id, ir) => ({
      id,
      ondas: p.ondas.filter((o) => o.rota === ir).map((o) => ({ id: o.id, heroi: o.heroi, tropa: o.tropa, tamanho: o.tamanho, n: o.n, commits: o.commits, pos: r4(o.pos), cruzou: o.cruzou, estado: o.estado })),
      formando: Object.values(p.formando).filter((f) => f.rota === ir).length,
      adversarias: p.falhas.filter((f) => f.rota === ir).map((f) => ({ id: f.id, motivo: f.motivo, forca: f.forca, pos: r4(f.pos), estado: f.estado }))
        // versão 4 (1.18): as tropas de guarda do júri que refez, na travessia da rota
        .concat(p.guardas ? p.guardas.filter((g) => g.rota === ir).map((g) => ({ id: g.id, motivo: 'juri', forca: g.forca, pos: r4(g.pos), estado: g.estado, guarda: true })) : []),
      cerco: { ondas: p.cerco[ir].ondas, tropas: p.cerco[ir].tropas, commits: p.cerco[ir].commits, fase: p.cerco[ir].fase },
      pressao: p.pressao[ir],
    })),
    quedasNaFila: p.quedas.filter((q) => !q.nucleo).length,
    torres: P.MARCO_FINCA ? torresComPedra(p) : p.torres.map((t) => ({ id: t.id, lado: t.lado, rota: t.rota >= 0 ? ROTAS[t.rota] : 'nucleo', tier: t.tier, vida: r4(t.vida), caida: t.caida, proxima: proximaACair(p)?.id === t.id })),
    nucleos: { nos: { caido: p.nucleo.nos.caido }, eles: { caido: p.nucleo.eles.caido } }, // o nosso nunca cai: o teste de propriedade confere
    herois: p.ordemHerois.map((q) => {
      const h = p.herois[q];
      const x = { id: h.id, agente: h.agente, classe: h.classe, nivel: h.nivel, estado: h.estado, rota: ROTAS[h.rota], modo: h.modo,
        invocacoes: h.invocacoes, aura: h.rajada.aberta, sequencia: h.seq.aberta, itens: [...h.itens], conjunto: [...h.conjunto],
        // o elenco real (só o que a configuração deu): a ficha do herói mostra a classe; a frase diz o nome
        ...(h.nome ? { nome: h.nome } : {}), ...(h.tipo ? { tipo: h.tipo } : {}), ...(h.papel ? { papel: h.papel } : {}), ...(h.epiteto ? { epiteto: h.epiteto } : {}) };
      // versão 4 (conserto), versão pública: o nível de cada herói fica por dentro (sem comparar pessoas)
      if (semPessoa(p)) delete x.nivel;
      // conserto da rodada 8: com o roteiro da empresa, a classe de jogo sai do palco (a ficha não a mostra)
      if (p.roteiro) delete x.classe;
      return x;
    }),
    guardiao: p.guardiao.map((g, i) => (g ? { cova: i === 0 ? 'nos' : 'eles', motivo: g.motivo, desde: g.desde, herois: [...g.herois] } : null)),
    guardiaoEsperando: p.filaGuardiao.length,
    mana: p.mana == null ? null : p.publica ? { faixa: faixaDaMana(p.mana) } : { fracao: r4(p.mana), faixa: faixaDaMana(p.mana) },
    pausa: p.pausa,
    objetivo: { progresso: r4(p.objetivo.progresso), marcos: p.objetivo.marcos, cumpridos: p.objetivo.cumpridos, fila: p.fila.length },
    fim: p.fim,
    placar: { ...p.placar },
    regras: { tropasPorTamanho: { ...P.TROPAS } },
    // o nosso lado: o nome e a marca da empresa, quando a configuração dá (rodada 5)
    ...(p.time ? { time: { ...p.time } } : {}),
    // as nossas ações (direção de 01/12/2026, 21h20): só quando houve alguma
    ...(p.acoes ? { acoes: retratoDasAcoes(p) } : {}),
  };
}

// ---------------- tradução de cada evento ----------------
function traduzir(p, seq, em, env, ev, tipo, out) {
  const P = VERSOES[p.versao];
  const quem = env.quem != null && env.quem !== '' ? curto(env.quem, 40) : null;
  const rota = env.projeto != null && env.projeto !== '' ? rotaDoProjeto(p, env.projeto) : null;
  const L = (o) => { out.push({ em, causa: seq, ...o }); };
  const base = out.length;

  // ---- eventos do time (sem herói) ----
  if (tipo === 'ci') {
    if (ev.fase !== 'fim') return 'ci pendente';
    const r = rota ?? 1;
    // versão 4, roteiro da empresa: a tropa nasce só da Volta à Forja (o júri que refaz)
    if (ev.ok === false && p.roteiro) return MOTIVO_ROTEIRO_TROPA;
    if (ev.ok === false) { abrirFalha(p, { rota: r, motivo: 'ci', chave: `ci:${r}`, heroi: null, seq, em }, out); return null; }
    if (ev.ok === true) return fecharFalhas(p, (f) => f.rota === r && f.motivo === 'ci', 'torre', null, seq, em, out) ? null : 'ci verde sem tropas de CI';
    return 'ci sem resultado';
  }
  if (tipo === 'publicacao') {
    if (ev.volta === true) { L({ tipo: 'mensageiro', ok: false, volta: true }); return null; }
    const ok = ev.ok !== false;
    if (ok) p.placar.publicacoes++;
    L({ tipo: 'mensageiro', ok });
    if (ok && quem && p.herois[quem]) darItem(p, p.herois[quem], 'fogo-do-mensageiro', seq, em, out);
    return null;
  }
  // versão 4, roteiro da empresa: o colosso do rio fica fora do palco (o incidente é o Apagão, que a tela desenha)
  if (tipo === 'incidente' || tipo === 'auditoria') return p.roteiro ? MOTIVO_ROTEIRO_GUARDIAO : guardiao(p, tipo, ev, seq, em, out);
  if (tipo === 'mana') return mana(p, ev, seq, em, out);
  if (tipo === 'pausa') return pausa(p, ev.fase === 'abre', seq, em, out, 'aviso');
  if (tipo === 'objetivo') return objetivo(p, ev, seq, em, out, quem);
  if (tipo === 'desfeito' && ev.alvo === 'publicacao') { L({ tipo: 'mensageiro', ok: false, volta: true }); return null; }

  // ---- eventos de um herói ----
  if (!quem) return 'evento sem herói';
  const conhecido = tipo === 'sessao_inicio' || tipo === 'sessao_fim' || tipo === 'ativo' || tipo === 'ocioso' || FREQUENTES.includes(tipo)
    || ['pedido', 'agente', 'teste', 'commit', 'push', 'pr', 'tarefa_concluida', 'tarefa_bloqueada', 'tarefa_destravada', 'reuniao', 'gesto', 'nivel', 'chamado', 'desfeito'].includes(tipo);
  if (!conhecido) return 'tipo desconhecido';
  // versão 4 (conserto): o push deduzido pela fonte (o fim do bloco de 2 h, na importação do git) cruza as ondas que
  // esperavam e não é presença: ninguém entra, volta ao trabalho, troca de rota, descansa nem sai por causa dele
  if (tipo === 'push' && ev.deduzido && P.PUSH_SEM_PRESENCA) {
    const hd = p.herois[quem];
    return hd ? push(p, hd, rota ?? hd.rota, seq, em, out, ev, true) : MOTIVO_PUSH_DEDUZIDO;
  }
  const novo = !p.herois[quem];
  if (novo && tipo === 'sessao_fim') return 'sessao_fim de quem nunca entrou';
  if (novo && (tipo === 'gesto' || tipo === 'chamado')) return 'gesto de quem não está na partida';
  const h = heroiNovo(p, quem, { agente: !!ev.agente });
  if (novo && ev.agente) h.agente = true;
  if (tipo === 'nivel') {
    const n = limita(Math.floor(num(ev.nivel, 0)), 1, 60);
    if (n <= h.nivel) return 'nível não sobe';
    h.nivel = n;
    // versão 4 (conserto), versão pública: o nível de cada herói fica por dentro (sem comparar pessoas)
    if (semPessoa(p)) return MOTIVO_NIVEL_PUBLICO;
    L({ tipo: 'nivel', heroi: h.id, nivel: n }); return null;
  }
  if (tipo === 'gesto') { if (!GESTOS.includes(ev.gesto)) return 'gesto desconhecido'; L({ tipo: 'gesto', heroi: h.id, gesto: ev.gesto }); return null; }
  if (tipo === 'chamado') { L({ tipo: 'chamado', heroi: h.id }); return null; }
  if (tipo === 'sessao_fim') {
    if (h.estado === 'fora') return 'já fora';
    sair(p, h, seq, em, out); return null;
  }
  // qualquer outro evento do herói é presença: renova a contagem do descanso
  if (h.porAcao) { delete h.porAcao; delete h.causaJogo; } // versão 4: o trabalho volta a ser a última presença
  h.ultimo = em; h.causaUltimo = seq;
  if (rota != null) h.rota = rota;
  const r = rota ?? h.rota;
  if (h.estado === 'fora') { h.estado = 'trabalha'; h.modo = null; h.ultimoTrabalha = em; L(entrada(p, h, r)); }
  if (p.guardiao.some(Boolean) && tipo !== 'sessao_inicio') {
    const cova = juntarAoGuardiao(p, h);
    // versão 3: ir à cova é lance (o herói sai da rota e enfrenta o Guardião)
    if (cova != null && P.HEROI_NA_COVA) { h.modo = 'guardiao'; h.ultimoTrabalha = em; L({ tipo: 'heroi_trabalha', heroi: h.id, rota: ROTAS[r], modo: 'guardiao', cova: cova === 0 ? 'nos' : 'eles' }); }
  }

  switch (tipo) {
    case 'sessao_inicio':
      if (out.length > base) return null;
      if (h.estado !== 'trabalha') return trabalhar(p, h, 'presenca', r, seq, em, out, true);
      return 'herói já em campo';
    case 'ativo':
      return trabalhar(p, h, 'presenca', r, seq, em, out);
    case 'ocioso':
      h.pedidoAberto = null; // o turno acabou: o pedido terminou
      if (h.invocacoes > 0) { h.invocacoes = 0; L({ tipo: 'invocacao', heroi: h.id, n: 0 }); return null; }
      return 'ocioso sem invocações';
    case 'reuniao':
      // versão 4, roteiro da empresa: a reunião na praça fica fora do palco; a pessoa segue na rota, trabalhando
      if (p.roteiro) return trabalhar(p, h, 'reuniao', r, seq, em, out);
      if (h.estado === 'reuniao') return 'já na praça';
      h.estado = 'reuniao'; L({ tipo: 'reuniao', heroi: h.id }); return null;
    case 'pedido': return pedido(p, h, ev, r, seq, em, out);
    case 'agente': {
      const n = limita(Math.floor(num(ev.paralelo, 1)), 1, 12);
      h.invocacoes = n; volta(h); L({ tipo: 'invocacao', heroi: h.id, n }); return null;
    }
    case 'teste':
      volta(h);
      // versão 4, roteiro da empresa: o teste que falha é trabalho do herói; a tropa nasce só da Volta à Forja
      if (ev.ok === false && p.roteiro) return trabalhar(p, h, 'teste', r, seq, em, out, true);
      if (ev.ok === false) { abrirFalha(p, { rota: r, motivo: 'teste', chave: `teste:${h.id}:${r}`, heroi: h.id, seq, em }, out); return null; }
      if (ev.ok === true) {
        if (fecharFalhas(p, (f) => f.rota === r && f.motivo === 'teste' && f.heroi === h.id, 'heroi', h, seq, em, out)) return null;
        return longo(p, h, 'teste', r, seq, em, out, true) || trabalhar(p, h, 'teste', r, seq, em, out, true);
      }
      return 'teste sem resultado';
    case 'commit': return commit(p, h, ev, r, seq, em, out);
    case 'push': return push(p, h, r, seq, em, out, ev);
    case 'pr': return pr(p, h, ev, r, seq, em, out);
    case 'desfeito': return desfazer(p, h, ev, r, seq, em, out);
    case 'tarefa_bloqueada': {
      volta(h);
      // versão 4, roteiro da empresa: a tarefa travada é trabalho do herói; a tropa nasce só da Volta à Forja
      if (p.roteiro) return trabalhar(p, h, 'tarefa', r, seq, em, out, true);
      const id = idDe(ev.id) || `s${seq}`;
      abrirFalha(p, { rota: r, motivo: 'trava', chave: `trava:${id}`, heroi: h.id, seq, em }, out); return null;
    }
    case 'tarefa_destravada': {
      const id = idDe(ev.id);
      if (id && fecharFalhas(p, (f) => f.chave === `trava:${id}`, 'heroi', h, seq, em, out)) return null;
      return trabalhar(p, h, 'tarefa', r, seq, em, out, true);
    }
    case 'tarefa_concluida': return tarefa(p, h, ev, r, seq, em, out);
    default:
      if (FREQUENTES.includes(tipo)) return longo(p, h, tipo, r, seq, em, out) || trabalhar(p, h, tipo, r, seq, em, out);
      return 'tipo desconhecido';
  }
}

/** O herói que descansava, estava na praça ou na pausa volta à rota (o lance vem do trabalho). */
function volta(h) { if (h.estado !== 'trabalha') { h.estado = 'trabalha'; h.modo = null; } }

function trabalhar(p, h, modo, r, seq, em, out, forcar = false) {
  const P = VERSOES[p.versao];
  const parado = h.estado !== 'trabalha';
  volta(h);
  if (!forcar && !parado && h.ultimoTrabalha != null && em - h.ultimoTrabalha < P.TRABALHA_CADA) { h.modo = modo; return 'frequente: o herói já trabalha ali'; }
  h.modo = modo; h.ultimoTrabalha = em;
  out.push({ tipo: 'heroi_trabalha', em, causa: seq, heroi: h.id, rota: ROTAS[r], modo });
  return null;
}

/**
 * O trabalho longo: o pedido do herói segue em andamento (o turno não acabou) e chega mais trabalho dele. Um
 * lance por pedido, no mínimo `depois` depois do pedido e no máximo um a cada `cada` por herói. É fato de
 * trabalho: há um pedido aberto e o herói continua nele.
 */
function longo(p, h, modo, r, seq, em, out, forcar = false) {
  const P = VERSOES[p.versao], L = P.LONGO;
  const a = h.pedidoAberto;
  if (!L || !a || a.longo || p.pausa || em - a.em < L.depois) return null;
  if (h.ultimoLongo != null && em - h.ultimoLongo < L.cada) return null;
  // ele toma o lugar do lance de trabalho que sairia agora (nunca soma um lance ao herói)
  if (!forcar && h.estado === 'trabalha' && h.ultimoTrabalha != null && em - h.ultimoTrabalha < P.TRABALHA_CADA) return null;
  volta(h);
  a.longo = true; h.ultimoLongo = em; h.modo = modo; h.ultimoTrabalha = em;
  out.push({ tipo: 'trabalho_longo', em, causa: seq, heroi: h.id, rota: ROTAS[r], familia: a.familia, pedido: a.seq, minutos: Math.floor((em - a.em) / 60_000) });
  return 'trabalho longo'; // (há lance: o texto não é motivo de absorção)
}

function sair(p, h, seq, em, out, causaJogo = seq) {
  h.estado = 'fora'; h.modo = null; h.pedidoAberto = null;
  if (h.invocacoes > 0) { h.invocacoes = 0; out.push({ tipo: 'invocacao', em, causa: causaJogo, heroi: h.id, n: 0 }); }
  if (h.rajada.aberta) { h.rajada.aberta = false; out.push({ tipo: 'sequencia', em, causa: causaJogo, heroi: h.id, de: 'pedidos', n: h.rajada.n, fase: 'fecha' }); h.rajada.n = 0; }
  out.push({ tipo: 'heroi_sai', em, causa: seq, heroi: h.id });
}

// ---- pedido, rajada e conjunto ----
function pedido(p, h, ev, r, seq, em, out) {
  const P = VERSOES[p.versao];
  if (p.pausa) return trabalhar(p, h, 'pedido', r, seq, em, out, true);
  volta(h);
  const a = ev.assinatura && typeof ev.assinatura === 'object' ? ev.assinatura : null;
  const familia = a && INTENCOES.includes(a.intencao) ? a.intencao : 'simples';
  const escala = a && ['pequena', 'media', 'epica'].includes(a.escala) ? a.escala : 'pequena';
  const energia = a ? r4(limita(num(a.energia, 0.5), 0, 1)) : 0.5;
  // versão 4, roteiro da empresa: a suprema como golpe sai do palco (vira a Voz Forte, que é a ordem do dono): o pedido
  // épico é uma habilidade de escala épica
  out.push({ tipo: escala === 'epica' && !p.roteiro ? 'suprema' : 'habilidade', em, causa: seq, heroi: h.id, familia, escala, energia });
  h.modo = 'pedido'; h.ultimoTrabalha = em;
  h.pedidoAberto = { seq, em, familia, longo: false };
  // conjunto: as quatro intenções mais usadas nos últimos 40 pedidos, com folga para não trocar à toa
  if (familia !== 'simples') {
    h.pedidos.push(familia); if (h.pedidos.length > P.JANELA_CONJUNTO) h.pedidos.shift();
    h.conjunto = conjuntoNovo(h.conjunto, h.pedidos, P);
  }
  // rajada: três pedidos em 3 minutos acendem a aura
  const R = h.rajada;
  if (R.ultimo != null && em - R.ultimo <= P.JANELA_RAJADA) R.n++; else { R.n = 1; R.causa = seq; }
  R.ultimo = em;
  if (!R.aberta && R.n >= P.RAJADA_MIN) { R.aberta = true; out.push({ tipo: 'sequencia', em, causa: seq, heroi: h.id, de: 'pedidos', n: R.n, fase: 'abre' }); }
  else if (R.aberta && cresceAgora(P, R, em)) out.push({ tipo: 'sequencia', em, causa: seq, heroi: h.id, de: 'pedidos', n: R.n, fase: 'cresce' });
  return null;
}

export function conjuntoNovo(atual, janela, P) {
  const c = {};
  for (const f of janela) c[f] = (c[f] || 0) + 1;
  const ordem = INTENCOES.filter((f) => c[f]).sort((a, b) => c[b] - c[a] || INTENCOES.indexOf(a) - INTENCOES.indexOf(b));
  const novo = atual.filter((f) => c[f]);
  for (const f of ordem) {
    if (novo.includes(f)) continue;
    if (novo.length < P.CONJUNTO) { novo.push(f); continue; }
    // troca o mais fraco do conjunto só se o de fora o passa por 2 ou mais
    let fraco = novo[0];
    for (const g of novo) if ((c[g] || 0) < (c[fraco] || 0) || ((c[g] || 0) === (c[fraco] || 0) && INTENCOES.indexOf(g) > INTENCOES.indexOf(fraco))) fraco = g;
    if ((c[f] || 0) - (c[fraco] || 0) >= P.TROCA_CONJUNTO) novo[novo.indexOf(fraco)] = f;
  }
  return novo.sort((a, b) => (c[b] || 0) - (c[a] || 0) || INTENCOES.indexOf(a) - INTENCOES.indexOf(b));
}

// ---- commit, onda, sequência, classe ----
function commit(p, h, ev, r, seq, em, out) {
  const P = VERSOES[p.versao];
  volta(h); h.modo = 'commit'; h.ultimoTrabalha = em;
  const c = ev.commit && typeof ev.commit === 'object' ? ev.commit : {};
  const tropa = TIPOS.includes(c.tipo) ? c.tipo : normalizarTipo(c.tipo);
  const tamanho = ['p', 'm', 'g'].includes(c.tamanho) ? c.tamanho : 'p';
  const ref = idDe(c.ref, 40);
  if (P.REF_UMA_VEZ && ref) {
    if (p.refsVistos.includes(ref)) return 'commit já visto (mesmo ref)';
    p.refsVistos.push(ref); if (p.refsVistos.length > 500) p.refsVistos.shift();
  }
  const chave = `${r}|${h.id}`;
  const ult = p.ultimaOnda[chave];
  const f = p.formando[chave];
  if (f) {
    // o quartel ainda não pode soltar: o commit engrossa a onda que está se formando
    f.commits++; if (rankTam(tamanho) > rankTam(f.tamanho)) f.tamanho = tamanho; if (ref) f.refs.push(ref); if (f.refs.length > P.MAX_REFS) f.refs.shift();
    f.tipos[tropa] = (f.tipos[tropa] || 0) + 1;
  } else if (ult != null && em - ult < P.CADENCIA) {
    p.formando[chave] = { rota: r, heroi: h.id, tropa, tamanho, commits: 1, refs: ref ? [ref] : [], saiEm: ult + P.CADENCIA, causa: seq, cruzou: false, tipos: { [tropa]: 1 } };
  } else {
    // (o quartel está livre: a onda sai na hora)
    soltarOnda(p, { rota: r, heroi: h.id, tropa, tamanho, commits: 1, refs: ref ? [ref] : [], causa: seq, cruzou: false }, em, out);
  }
  // sequência de commits
  const S = h.seq;
  if (S.ultimo != null && em - S.ultimo <= P.JANELA_SEQ) S.n++; else { S.n = 1; S.causa = seq; S.aberta = false; }
  S.ultimo = em; S.causa = seq;
  if (!S.aberta && S.n >= P.SEQ_MIN) { S.aberta = true; out.push({ tipo: 'sequencia', em, causa: seq, heroi: h.id, de: 'commits', n: S.n, fase: 'abre' }); }
  else if (S.aberta && cresceAgora(P, S, em)) out.push({ tipo: 'sequencia', em, causa: seq, heroi: h.id, de: 'commits', n: S.n, fase: 'cresce' });
  // correção: o commit fix abate as falhas de teste do herói na rota
  if (tropa === 'fix') fecharFalhas(p, (x) => x.rota === r && x.motivo === 'teste' && x.heroi === h.id, 'heroi', h, seq, em, out);
  // classe pela janela dos últimos commits (o agente de IA usa as tarefas)
  if (!h.agente) {
    h.janela.push(tropa); if (h.janela.length > P.JANELA_CLASSE) h.janela.shift();
    trocarClasse(p, h, h.janela, seq, em, out);
  }
  // sem lance na hora: o commit entrou na onda que se forma no quartel e sai nela, na contagem
  return 'commit entra na próxima onda (cadência do quartel)';
}
const rankTam = (t) => ({ p: 0, m: 1, g: 2 })[t] ?? 0;
/** Versão 3: a sequência que cresce tem lance no máximo uma vez a cada SEQ_CRESCE_CADA (o número segue contando). */
function cresceAgora(P, S, em) {
  if (!P.SEQ_CRESCE_CADA) return true;
  if (S.lance != null && em - S.lance < P.SEQ_CRESCE_CADA) return false;
  S.lance = em; return true;
}

function soltarOnda(p, o, em, out) {
  const P = VERSOES[p.versao];
  const onda = { id: p.proximoId++, rota: o.rota, heroi: o.heroi, tropa: o.tropa, tamanho: o.tamanho, n: P.TROPAS[o.tamanho], commits: o.commits, refs: o.refs.slice(-P.MAX_REFS),
    pos: P.QUARTEL, cruzou: !!o.cruzou, estado: 'marcha', causa: o.causa, ...(o.entregar ? { entregar: true } : {}),
    ...(o.aCruzar ? { aCruzar: true, cruzaCausa: o.cruzaCausa, ...(o.cruzaDeduzido ? { cruzaDeduzido: true } : {}) } : {}) };
  p.ondas.push(onda);
  p.ultimaOnda[`${o.rota}|${o.heroi}`] = em;
  p.placar.ondas++; p.placar.commits += o.commits;
  out.push({ tipo: 'onda_sai', em, causa: o.causa, onda: onda.id, rota: ROTAS[o.rota], heroi: o.heroi, tropa: o.tropa, tamanho: o.tamanho, n: onda.n, commits: o.commits });
  comTrabalhoNa(p, o.rota, em, out); // versão 4: a rota tem trabalho (a pedra pode ir a ela, e a que esperava é fincada)
}

/** O tipo que mais aparece na janela, com histerese: troca só quando outro passa o atual por 3 ou mais. */
export function classeDaJanela(atualTipo, janela, P) {
  const c = {};
  for (const t of janela) c[t] = (c[t] || 0) + 1;
  if (janela.length < 3) return atualTipo;
  const melhor = TIPOS.reduce((m, t) => ((c[t] || 0) > (c[m] || 0) ? t : m), TIPOS[0]);
  if (!atualTipo) return melhor;
  if (melhor !== atualTipo && (c[melhor] || 0) - (c[atualTipo] || 0) >= P.TROCA_CLASSE) return melhor;
  return atualTipo;
}

function trocarClasse(p, h, janela, seq, em, out) {
  const P = VERSOES[p.versao];
  const tipo = classeDaJanela(h.tipoClasse, janela, P);
  if (tipo && tipo !== h.tipoClasse) {
    const id = arquetipoDe({ [tipo]: 3 }).id;
    h.tipoClasse = tipo;
    // versão 4, roteiro da empresa: a troca de classe fica fora do palco (a classe muda só na ficha)
    if (id !== h.classe) { h.classe = id; if (!p.roteiro) out.push({ tipo: 'classe', em, causa: seq, heroi: h.id, classe: id }); }
  }
}

function push(p, h, r, seq, em, out, ev = {}, semPresenca = false) {
  if (!semPresenca) volta(h); // versão 4: o push deduzido não põe ninguém de pé
  const P = VERSOES[p.versao];
  // versão 3: o push libera as ondas, e o lance sai quando cada uma passa o meio do rio (em `mover`)
  const marca = (o) => { if (!P.CRUZA_NO_RIO) return; o.aCruzar = true; o.cruzaCausa = seq; if (P.MARCA_DEDUCAO && ev.deduzido) o.cruzaDeduzido = true; };
  let n = 0, k = 0;
  for (const o of p.ondas) if (o.rota === r && o.heroi === h.id && !o.cruzou) { o.cruzou = true; marca(o); n += o.commits; k++; if (o.estado === 'espera') o.estado = 'marcha'; }
  const f = p.formando[`${r}|${h.id}`];
  if (f && !f.cruzou) { f.cruzou = true; marca(f); n += f.commits; k++; }
  if (!n) return 'push sem onda esperando';
  if (P.CRUZA_NO_RIO) return 'push: as ondas cruzam quando chegam ao rio';
  p.placar.cruzaram += n;
  out.push({ tipo: 'onda_cruza', em, causa: seq, heroi: h.id, rota: ROTAS[r], ondas: k, commits: n, ...(VERSOES[p.versao].MARCA_DEDUCAO && ev.deduzido ? { deduzido: true } : {}) });
  darItem(p, h, 'estandarte-da-travessia', seq, em, out);
  return null;
}

function pr(p, h, ev, r, seq, em, out) {
  volta(h);
  const fase = ESTADOS_PR.includes(ev.estado) ? ev.estado : 'aberto';
  const c = p.cerco[r];
  const ondas = c.ondas, commits = c.commits;
  const esvazia = () => { c.ondas = 0; c.chegadas = 0; c.commits = 0; c.tropas = 0; c.fase = null; c.refs = []; if (c.lotes) c.lotes = []; };
  if (VERSOES[p.versao].CERCO_POR_HEROI && (fase === 'mesclado' || fase === 'fechado')) {
    // versão 3: o PR é do herói; entrega (ou faz recuar) só as ondas dele, e não as de quem mais está no cerco
    const lote = (c.lotes || []).find((x) => x.heroi === h.id) || { chegadas: 0, commits: 0, tropas: 0 };
    if (c.lotes && c.lotes.includes(lote)) c.lotes.splice(c.lotes.indexOf(lote), 1);
    c.chegadas = Math.max(0, c.chegadas - lote.chegadas); c.commits = Math.max(0, c.commits - lote.commits); c.tropas = Math.max(0, c.tropas - lote.tropas);
    c.ondas = Math.min(c.ondas, c.chegadas);
    if (!c.chegadas) esvazia();
    let marcham = 0;
    if (fase === 'mesclado') {
      p.placar.entregues += lote.chegadas; p.entreguesPorRota[r] += lote.chegadas;
      // as ondas do herói que já cruzaram e ainda marcham são entregues quando chegarem (o PR já foi mesclado)
      for (const o of p.ondas) if (o.rota === r && o.heroi === h.id && o.cruzou && !o.entregar) { o.entregar = true; marcham++; }
      const f = p.formando[`${r}|${h.id}`]; // a que ainda se forma no quartel, já com o push: sai e é entregue ao chegar
      if (f && f.cruzou && !f.entregar) { f.entregar = true; marcham++; }
    } else p.placar.recuaram += lote.chegadas;
    out.push({ tipo: 'cerco', em, causa: seq, heroi: h.id, rota: ROTAS[r], fase, ondas: lote.chegadas, commits: lote.commits, ...(marcham ? { aCaminho: marcham } : {}) });
    if (fase === 'mesclado') darItem(p, h, 'selo-da-mescla', seq, em, out);
    return null;
  }
  if (fase === 'mesclado') { p.placar.entregues += c.chegadas; p.entreguesPorRota[r] += c.chegadas; esvazia(); }
  else if (fase === 'fechado') { p.placar.recuaram += c.chegadas; esvazia(); }
  else c.fase = fase;
  out.push({ tipo: 'cerco', em, causa: seq, heroi: h.id, rota: ROTAS[r], fase, ondas, commits });
  if (fase === 'mesclado') darItem(p, h, 'selo-da-mescla', seq, em, out);
  return null;
}

function desfazer(p, h, ev, r, seq, em, out) {
  const ref = idDe(ev.ref, 40);
  let alvo = null;
  if (ref && VERSOES[p.versao].DESFEITO_NO_QUARTEL) {
    const k = Object.keys(p.formando).find((x) => p.formando[x].refs.includes(ref));
    if (k) {
      const f = p.formando[k];
      f.commits--; f.refs = f.refs.filter((x) => x !== ref);
      if (f.commits <= 0) delete p.formando[k];
      p.placar.recuaram++;
      out.push({ tipo: 'onda_recua', em, causa: seq, heroi: h.id, rota: ROTAS[f.rota], onda: null, commits: Math.max(0, f.commits), de: 'quartel' });
      if (h.seq.n > 0) h.seq.n--;
      return null;
    }
  }
  if (ref) alvo = p.ondas.find((o) => o.refs.includes(ref)) || null;
  if (!alvo && !ref) alvo = [...p.ondas].reverse().find((o) => o.heroi === h.id && o.rota === r) || null;
  if (!alvo) {
    // a onda já chegou ao cerco: o cerco daquela rota perde a onda (sem ref, o cerco da rota do herói)
    const rc = ref ? p.cerco.findIndex((c) => c.refs.includes(ref)) : (p.cerco[r].chegadas > 0 ? r : -1);
    if (rc < 0 || p.cerco[rc].chegadas <= 0) return 'desfeito sem onda nesta partida';
    const c = p.cerco[rc];
    c.chegadas--; c.commits = Math.max(0, c.commits - 1); if (c.ondas > c.chegadas) c.ondas = c.chegadas;
    const lote = c.lotes && c.lotes.find((x) => x.heroi === h.id && x.chegadas > 0);
    if (lote) { lote.chegadas--; lote.commits = Math.max(0, lote.commits - 1); if (!lote.chegadas) c.lotes.splice(c.lotes.indexOf(lote), 1); }
    if (ref) c.refs = c.refs.filter((x) => x !== ref);
    p.placar.recuaram++;
    out.push({ tipo: 'onda_recua', em, causa: seq, heroi: h.id, rota: ROTAS[rc], onda: null, commits: 1, de: 'cerco' });
  } else {
    alvo.commits--;
    if (ref) alvo.refs = alvo.refs.filter((x) => x !== ref);
    p.placar.recuaram++;
    out.push({ tipo: 'onda_recua', em, causa: seq, heroi: h.id, rota: ROTAS[alvo.rota], onda: alvo.id, commits: Math.max(0, alvo.commits) });
    if (alvo.commits <= 0) p.ondas.splice(p.ondas.indexOf(alvo), 1);
  }
  // o que foi desfeito sai da sequência
  if (h.seq.n > 0) h.seq.n--;
  return null;
}

// ---- falhas e tropas adversárias ----
function abrirFalha(p, f, out) {
  const P = VERSOES[p.versao];
  const existente = p.falhas.find((x) => x.chave === f.chave);
  if (existente) {
    existente.forca = Math.min(P.FORCA_MAX, existente.forca + 1);
    out.push({ tipo: 'adversarias_surgem', em: f.em, causa: f.seq, rota: ROTAS[f.rota], motivo: f.motivo, forca: existente.forca, reforco: true, falha: existente.id });
    return;
  }
  const daRota = p.falhas.filter((x) => x.rota === f.rota);
  if (daRota.length >= P.MAX_FALHAS_ROTA) {
    // teto de memória: a falha nova reforça a mais antiga da rota, e passa a ser fechada com ela
    const velha = daRota[0];
    velha.forca = Math.min(P.FORCA_MAX, velha.forca + 1); velha.chaves.push(f.chave); if (velha.chaves.length > 16) velha.chaves.shift();
    out.push({ tipo: 'adversarias_surgem', em: f.em, causa: f.seq, rota: ROTAS[f.rota], motivo: f.motivo, forca: velha.forca, reforco: true, falha: velha.id });
    return;
  }
  const nova = { id: p.proximoId++, rota: f.rota, motivo: f.motivo, chave: f.chave, chaves: [f.chave], heroi: f.heroi, forca: P.FORCA[f.motivo], pos: P.SAIDA_ADV, estado: 'marcha', abertaEm: f.em, causa: f.seq, pressao: 0 };
  p.falhas.push(nova);
  p.placar.falhasAbertas = p.falhas.length;
  out.push({ tipo: 'adversarias_surgem', em: f.em, causa: f.seq, rota: ROTAS[f.rota], motivo: f.motivo, forca: nova.forca, falha: nova.id });
}

function fecharFalhas(p, filtro, por, h, seq, em, out) {
  const fechar = p.falhas.filter((f) => filtro(f) || f.chaves.some((k) => filtro({ ...f, chave: k })));
  if (!fechar.length) return false;
  const ultimo = {};
  for (const f of fechar) {
    p.falhas.splice(p.falhas.indexOf(f), 1);
    p.placar.falhasFechadas++;
    const l = { tipo: 'adversarias_abatidas', em, causa: seq, rota: ROTAS[f.rota], motivo: f.motivo, por, n: f.forca, falha: f.id, ...(h ? { heroi: h.id } : {}) };
    out.push(l); ultimo[f.rota] = l;
  }
  p.placar.falhasAbertas = p.falhas.length;
  // a pressão que cai com o abate é parte do abate (um lance só); a de outras rotas segue a regra do tempo
  if (VERSOES[p.versao].PRESSAO_NO_ABATE) for (const [r, l] of Object.entries(ultimo)) {
    const nivel = nivelDePressao(p, +r, em);
    if (nivel < p.pressao[r]) { p.pressao[r] = nivel; l.pressao = nivel; }
  }
  recalcularPressao(p, em, seq, out);
  if (h) darItem(p, h, 'escudo-da-linha', seq, em, out);
  return true;
}

function nivelDePressao(p, r, em) {
  const P = VERSOES[p.versao];
  let nivel = 0;
  for (const f of p.falhas) if (f.rota === r) nivel = Math.max(nivel, P.PRESSAO.filter((x) => em - f.abertaEm >= x).length);
  return nivel;
}

function recalcularPressao(p, em, causa, out) {
  const P = VERSOES[p.versao];
  for (let r = 0; r < 3; r++) {
    const abertas = p.falhas.filter((f) => f.rota === r);
    let nivel = 0, quem = null;
    for (const f of abertas) { const idade = em - f.abertaEm; const n = P.PRESSAO.filter((x) => idade >= x).length; if (n > nivel) { nivel = n; quem = f; } }
    if (nivel !== p.pressao[r]) {
      p.pressao[r] = nivel;
      out.push({ tipo: 'pressao', em, causa: quem ? quem.causa : causa, rota: ROTAS[r], nivel });
    }
  }
}

// ---- tarefas, torres e objetivo ----
function tarefa(p, h, ev, r, seq, em, out) {
  const P = VERSOES[p.versao];
  volta(h);
  const id = idDe(ev.id);
  const O = p.objetivo;
  if (!id && P.REF_UMA_VEZ) return 'tarefa sem id não conta';
  if (id) {
    if (O.tarefasVistas.includes(id)) return 'tarefa já contada';
    O.tarefasVistas.push(id); if (O.tarefasVistas.length > 500) O.tarefasVistas.shift();
  }
  // o agente de IA ganha classe pelo tipo das tarefas que conclui
  if (h.agente && TIPOS.includes(ev.tipo_tarefa || ev.classe)) {
    h.janelaTarefas.push(ev.tipo_tarefa || ev.classe); if (h.janelaTarefas.length > P.JANELA_CLASSE) h.janelaTarefas.shift();
    trocarClasse(p, h, h.janelaTarefas, seq, em, out);
  }
  if (id) fecharFalhas(p, (f) => f.chave === `trava:${id}`, 'heroi', h, seq, em, out);
  O.feitas++;
  if (O.tarefas > 0 && !P.MARCO_INFORMADO) {
    O.progresso = Math.min(1, O.feitas / O.tarefas);
    if (O.marcos > 0) O.cumpridos = Math.min(O.marcos, Math.floor((O.feitas * O.marcos) / O.tarefas));
  }
  const antes = out.length;
  danoNaRota(p, r, seq, em, out);
  if (!P.MARCO_INFORMADO) {
    derrubar(p, seq, em, out, h);
    if (O.tarefas > 0 && O.feitas >= O.tarefas) vitoria(p, seq, em, out);
  }
  if (out.length === antes) out.push({ tipo: 'heroi_trabalha', em, causa: seq, heroi: h.id, rota: ROTAS[r], modo: 'tarefa' });
  return null;
}

const torresQueCaem = (p) => {
  const O = p.objetivo;
  if (p.fim === 'vitoria' || O.progresso >= 1) return 11;
  if (O.marcos > 0) return Math.min(11, Math.round((11 * O.cumpridos) / O.marcos));
  return Math.min(11, Math.floor(12 * O.progresso + 1e-9));
};
const rotaDaTorre = (t) => (t.rota >= 0 ? ROTAS[t.rota] : 'nucleo');

/**
 * A tarefa bate na torre deles mais de fora ainda de pé NA ROTA DA TAREFA (rota sem torre: as do Núcleo).
 * Quem assiste vê a causa: o herói da rota de baixo conclui, a torre da rota de baixo racha. Com plano de T
 * tarefas, cada uma tira 0,9 × 11 ÷ T da vida (as 11 torres repartem o objetivo); sem plano, 25%; nunca abaixo de
 * 10%: só o marco derruba.
 */
function danoNaRota(p, r, seq, em, out) {
  const P = VERSOES[p.versao];
  const de = p.torres.filter((t) => !t.caida);
  const naRota = de.filter((t) => t.rota === r).sort((a, b) => a.tier - b.tier);
  const t = naRota[0] || de.filter((x) => x.rota < 0)[0];
  if (!t) return;
  const T = p.objetivo.tarefas;
  const dano = T > 0 ? Math.min(0.9, (0.9 * 11) / T) : P.DANO_SEM_PLANO;
  const vida = r4(Math.max(P.VIDA_MIN, t.vida - dano));
  if (P.DANO_COM_EFEITO && vida === t.vida) return; // versão 3: lance sem efeito não sai
  t.vida = vida;
  // versão 4: a torre por um fio diz quem a derruba: só a aprovação (o marco finca a pedra e não derruba)
  out.push({ tipo: 'torre_dano', em, causa: seq, torre: t.id, rota: rotaDaTorre(t), lado: 'eles', vida: t.vida, ...(P.MARCO_FINCA && t.vida <= P.VIDA_MIN + 1e-9 ? { queda: 'aprovacao' } : {}) });
}

/**
 * O marco derruba torres, de fora para dentro: sempre do anel mais de fora que ainda tem torre de pé. No mesmo
 * anel cai a mais danificada (onde o trabalho bateu); empate: meio, cima, baixo; no Núcleo, a de antes a b.
 */
function proximaACair(p) {
  const de = p.torres.filter((t) => !t.caida);
  if (!de.length) return null;
  if (VERSOES[p.versao].TORRE_COM_TRABALHO) return elegiveis(p)[0] || null;
  const tier = Math.min(...de.map((t) => t.tier));
  const ordem = (t) => (t.rota >= 0 ? ORDEM_EMPATE.indexOf(t.rota) : t.id.endsWith('a') ? 0 : 1);
  return de.filter((t) => t.tier === tier).sort((a, b) => a.vida - b.vida || ordem(a) - ordem(b))[0];
}

/**
 * Versão 3: as torres que podem cair agora, na ordem. Em cada rota onde uma onda nossa chegou ao cerco, a torre de
 * fora ainda de pé; as do Núcleo quando uma rota inteira caiu. Entre elas: a de anel mais de fora, a mais rachada,
 * e o empate meio, cima, baixo. `quantas` é quantas podem cair em fila, uma depois da outra.
 */
function elegiveis(p) {
  const de = p.torres.filter((t) => !t.caida);
  const c = [];
  for (const r of ORDEM_EMPATE) if (p.trabalhoRota[r]) { const t = de.filter((x) => x.rota === r).sort((a, b) => a.tier - b.tier)[0]; if (t) c.push(t); }
  // o Núcleo: quando uma rota com trabalho caiu inteira; na vitória, quando não sobra torre de pé em rota com trabalho
  if ([0, 1, 2].some((r) => p.trabalhoRota[r] && p.torres.every((x) => x.rota !== r || x.caida)) || (p.vitoriaPendente && !c.length)) {
    const n = de.filter((x) => x.rota < 0).sort((a, b) => (a.id < b.id ? -1 : 1))[0]; if (n) c.push(n);
  }
  const ordem = (t) => (t.rota >= 0 ? ORDEM_EMPATE.indexOf(t.rota) : 3);
  return c.sort((a, b) => a.tier - b.tier || a.vida - b.vida || ordem(a) - ordem(b));
}
function quantasPodemCair(p) {
  let n = 0;
  for (const r of [0, 1, 2]) if (p.trabalhoRota[r]) n += p.torres.filter((x) => x.rota === r && !x.caida).length;
  if (n || p.vitoriaPendente || [0, 1, 2].some((r) => p.trabalhoRota[r])) n += p.torres.filter((x) => x.rota < 0 && !x.caida).length;
  return n;
}

function derrubar(p, seq, em, out, h) {
  const P = VERSOES[p.versao];
  const alvoN = torresQueCaem(p);
  // as que já caíram mais as que esperam a vez
  const conta = () => p.torres.filter((t) => t.caida).length + p.quedas.filter((q) => !q.nucleo).length;
  // versão 3: só caem torres de rotas com trabalho (na vitória também: as rotas vazias ficam de pé); o marco devido
  // que não acha torre assim espera a primeira onda chegar ao cerco
  const comTrabalho = P.TORRE_COM_TRABALHO;
  if (comTrabalho && !p.vitoriaPendente && conta() < Math.min(alvoN, p.torres.length)) p.devida = { causa: seq, heroi: h ? h.id : null };
  while (conta() < Math.min(alvoN, p.torres.length)) {
    if (comTrabalho && p.quedas.filter((q) => !q.nucleo).length >= quantasPodemCair(p)) break;
    agendar(p, { causa: seq, heroi: h ? h.id : null }, em, out);
  }
  if (comTrabalho && (p.vitoriaPendente || conta() >= Math.min(alvoN, p.torres.length))) p.devida = null;
}

/**
 * O que cai no mesmo marco cai uma coisa por vez, com `INTERVALO_QUEDA` entre uma e outra (o Núcleo por último).
 * A primeira cai na hora; as outras esperam a vez. Qual torre cai só se decide na hora da queda (a regra de
 * `proximaACair`): uma tarefa que racha uma torre no intervalo muda qual cai, como quem assiste espera.
 */
function agendar(p, q, em, out) {
  const P = VERSOES[p.versao];
  const quando = P.INTERVALO_QUEDA > 0 && p.ultimaQueda != null ? Math.max(em, p.ultimaQueda + P.INTERVALO_QUEDA) : em;
  p.ultimaQueda = quando;
  if (quando <= p.agora && !p.quedas.length) { cair(p, q, quando, out); return; }
  p.quedas.push({ ...q, em: quando });
}

function cair(p, q, em, out) {
  if (q.nucleo) {
    fecharTravessias(p, out, true, em); // a travessia que ainda esperava a janela sai antes do fim
    p.nucleo.eles.caido = true;
    out.push({ tipo: 'nucleo_cai', em, causa: q.causa, lado: 'eles', fim: 'vitoria' });
    p.fim = 'vitoria';
    out.push({ tipo: 'partida_fim', em, causa: q.causa, resultado: 'vitoria' });
    return;
  }
  const t = q.torre ? p.torres.find((x) => x.id === q.torre && !x.caida) : q.juri ? torreDoJuri(p, q.rota) : proximaACair(p);
  if (!t) return;
  t.caida = true; t.vida = 0; p.placar.torres++;
  out.push({ tipo: 'torre_cai', em, causa: q.causa, torre: t.id, rota: rotaDaTorre(t), lado: 'eles' });
  const h = q.heroi ? p.herois[q.heroi] : null;
  if (h) darItem(p, h, 'pedra-da-torre', q.causa, em, out);
}

function vitoria(p, seq, em, out) {
  if (p.fim || p.vitoriaPendente) return;
  p.vitoriaPendente = true;
  p.objetivo.progresso = 1;
  derrubar(p, seq, em, out, null);
  agendar(p, { nucleo: true, causa: seq }, em, out);
}

function objetivo(p, ev, seq, em, out, quem) {
  const O = p.objetivo;
  const P = VERSOES[p.versao];
  const id = idDe(ev.id);
  if (p.vitoriaPendente) return 'vitória a caminho: as torres já caem';
  if (P.MARCO_INFORMADO && !id) return 'objetivo sem id';
  if (id && id !== O.id) {
    if (ev.fim) return 'fim de outro objetivo';
    // versão 4 (conserto da rodada 8): a fila de objetivos tem teto; o objetivo de outro id além dele fica de fora, com o motivo
    if (!p.fila.includes(id)) { if (P.TETO_FILA && p.fila.length >= P.TETO_FILA) return MOTIVO_FILA_CHEIA; p.fila.push(id); }
    return 'objetivo novo na fila';
  }
  if (ev.fim === 'tregua') {
    p.fim = 'tregua';
    out.push({ tipo: 'partida_fim', em, causa: seq, resultado: 'tregua' });
    return null;
  }
  const antes = out.length;
  const contaAntes = `${O.marcos}|${O.cumpridos}|${O.progresso}`;
  if (ev.marcos != null) O.marcos = limita(Math.floor(num(ev.marcos, O.marcos)), 0, 99);
  if (ev.cumpridos != null) O.cumpridos = limita(Math.floor(num(ev.cumpridos, O.cumpridos)), O.cumpridos, O.marcos || 99);
  if (ev.progresso != null) O.progresso = limita(num(ev.progresso, O.progresso), O.progresso, 1);
  const h = quem && p.herois[quem] ? p.herois[quem] : null;
  const fila = p.quedas.length;
  // versão 4: o marco finca pedras e não derruba nada; a vitória informada derruba o que está de pé, e o Núcleo
  if (P.MARCO_FINCA) { if (ev.fim === 'vitoria') vitoriaComPedras(p, seq, em, out); else fincar(p, seq, em, out, torresQueCaem(p)); }
  else if (ev.fim === 'vitoria' || (O.progresso >= 1 && !P.MARCO_INFORMADO)) vitoria(p, seq, em, out);
  else derrubar(p, seq, em, out, h);
  const mudou = `${O.marcos}|${O.cumpridos}|${O.progresso}` !== contaAntes;
  // versão 4 (conserto da rodada 8): a pedra que o marco deve e não achou torre livre numa rota com trabalho fica anotada, com a
  // causa no marco que a contou, e é fincada quando uma rota ganha trabalho (e não só no marco seguinte)
  if (P.PEDRA_SO_COM_TRABALHO) { if (ev.fim === 'vitoria' || pedrasDevidas(p) <= 0) p.pedraDevida = null; else if (mudou || !p.pedraDevida) p.pedraDevida = { causa: seq }; }
  if (out.length > antes) return null;
  if (p.quedas.length > fila) return 'a queda entra na contagem do marco';
  // versão 4: o marco contado que ainda não fecha a parte de uma torre (mais marcos que torres) diz isso, e não "sem mudança";
  // a pedra devida que ainda não tem torre livre numa rota com trabalho (nenhuma onda saiu, nenhuma ação com frente) espera o trabalho
  if (P.MARCO_FINCA && mudou) return P.PEDRA_SO_COM_TRABALHO && p.pedraDevida ? MOTIVO_MARCO_SEM_TRABALHO : MOTIVO_MARCO_CONTADO;
  return p.devida ? 'o marco espera uma onda chegar ao cerco' : 'objetivo sem mudança';
}

// ---- Guardião, mana, pausa ----
function guardiao(p, motivo, ev, seq, em, out) {
  const id = idDe(ev.id) || motivo;
  if (ev.fase === 'abre') {
    if (p.guardiao.some((g) => g && g.id === id) || p.filaGuardiao.some((g) => g.id === id)) return 'Guardião já aberto';
    const pref = motivo === 'incidente' ? [0, 1] : [1, 0];
    const cova = pref.find((i) => !p.guardiao[i]);
    const g = { id, motivo, desde: em, herois: [], causa: seq };
    if (cova == null) {
      if (p.filaGuardiao.length >= 8) return 'as duas covas ocupadas: espera a vez';
      p.filaGuardiao.push(g);
      // versão 3: o terceiro incidente ao mesmo tempo é fato: o Guardião espera a vez no rio, e quem assiste vê
      if (VERSOES[p.versao].GUARDIAO_NA_FILA) { out.push({ tipo: 'guardiao_surge', em, causa: seq, motivo, espera: true, fila: p.filaGuardiao.length }); return null; }
      return 'as duas covas ocupadas: espera a vez';
    }
    p.guardiao[cova] = g;
    out.push({ tipo: 'guardiao_surge', em, causa: seq, cova: cova === 0 ? 'nos' : 'eles', motivo });
    return null;
  }
  if (ev.fase === 'fecha') {
    const fi = p.filaGuardiao.findIndex((g) => g.id === id);
    if (fi >= 0) {
      const [g] = p.filaGuardiao.splice(fi, 1);
      if (VERSOES[p.versao].GUARDIAO_NA_FILA) { out.push({ tipo: 'guardiao_vencido', em, causa: seq, motivo: g.motivo, herois: 0, espera: true }); return null; }
      return 'fechou antes de surgir';
    }
    let i = p.guardiao.findIndex((g) => g && g.id === id);
    if (i < 0) i = p.guardiao.findIndex((g) => g && g.motivo === motivo);
    if (i < 0) return 'nenhum Guardião aberto';
    const g = p.guardiao[i];
    p.guardiao[i] = null;
    const naArena = VERSOES[p.versao].LANTERNA_NA_ARENA ? g.herois.filter((q) => p.herois[q] && p.herois[q].estado !== 'fora') : g.herois;
    if (!VERSOES[p.versao].LANTERNA_NA_ARENA || naArena.length) p.placar.guardioes++;
    out.push({ tipo: 'guardiao_vencido', em, causa: seq, cova: i === 0 ? 'nos' : 'eles', motivo: g.motivo, herois: naArena.length,
      // versão 4: quantos heróis estão na arena (a frase não diz "sem herói na arena" quando há herói fora da cova)
      ...(VERSOES[p.versao].TEXTO_FIEL ? { naArena: p.ordemHerois.filter((q) => p.herois[q].estado !== 'fora').length } : {}) });
    for (const q of g.herois) { const h = p.herois[q]; if (h) { h.guardiao = false; if (naArena.includes(q)) darItem(p, h, 'lanterna-do-rio', seq, em, out); } }
    const prox = p.filaGuardiao.shift();
    if (prox) { p.guardiao[i] = { ...prox, desde: em }; out.push({ tipo: 'guardiao_surge', em, causa: prox.causa, cova: i === 0 ? 'nos' : 'eles', motivo: prox.motivo }); }
    return null;
  }
  return 'fase desconhecida';
}

function juntarAoGuardiao(p, h) {
  if (h.guardiao) return null;
  const i = p.guardiao.findIndex(Boolean);
  const g = p.guardiao[i];
  if (g && !g.herois.includes(h.id)) { g.herois.push(h.id); h.guardiao = true; return i; }
  return null;
}

function mana(p, ev, seq, em, out) {
  const P = VERSOES[p.versao];
  const f = limita(num(ev.fracao, NaN), 0, 1);
  if (!Number.isFinite(f)) return 'mana sem fração';
  const antes = p.mana;
  const mudou = antes == null || (p.publica ? faixaDaMana(antes) !== faixaDaMana(f) : Math.abs(f - antes) >= P.MANA_PASSO || (f === 0) !== (antes === 0));
  if (mudou) { p.mana = f; out.push(p.publica ? { tipo: 'mana', em, causa: seq, faixa: faixaDaMana(f) } : { tipo: 'mana', em, causa: seq, fracao: r4(f), faixa: faixaDaMana(f) }); }
  if (f === 0 && !p.pausa) pausa(p, true, seq, em, out, 'mana');
  else if (f > 0 && p.pausa && (!P.PAUSA_COM_CAUSA || p.pausaCausa !== 'aviso')) pausa(p, false, seq, em, out, 'mana');
  return mudou ? null : 'mana sem mudar a faixa';
}

function pausa(p, abre, seq, em, out, causa) {
  if (abre === p.pausa) return 'pausa sem mudança';
  p.pausa = abre;
  if (VERSOES[p.versao].PAUSA_COM_CAUSA) p.pausaCausa = abre ? causa : null;
  out.push({ tipo: 'pausa', em, causa: seq, fase: abre ? 'abre' : 'fecha' });
  if (abre) for (const q of p.ordemHerois) { const h = p.herois[q]; if (h.estado === 'trabalha' || h.estado === 'reuniao') { h.estado = 'descansa'; h.modo = null; } }
  return null;
}

function darItem(p, h, item, seq, em, out) {
  if (p.roteiro) return; // versão 4, roteiro da empresa: o item por rotina fica fora do palco
  if (!ITENS[item] || h.itens.includes(item)) return;
  h.itens.push(item);
  out.push({ tipo: 'item', em, causa: seq, heroi: h.id, item });
}

// ---------------- tempo: movimento e prazos ----------------
/**
 * Versão 3: a onda passou o meio do rio. As ondas do mesmo push, na mesma rota, que passam dentro da janela saem
 * num lance só, na hora da última (a causa é o push); o lance sai quando nenhuma onda daquele push falta cruzar ou
 * quando a janela fecha. Conta no placar e dá o estandarte.
 */
function cruzar(p, o, em, out) {
  o.aCruzar = false;
  const k = `${o.rota}|${o.heroi}|${o.cruzaCausa}`;
  const tv = (p.travessias ||= {});
  const g = tv[k] || (tv[k] = { rota: o.rota, heroi: o.heroi, causa: o.cruzaCausa, deduzido: !!o.cruzaDeduzido, ondas: 0, commits: 0, primeira: em, ultima: em, onda: o.id });
  g.ondas++; g.commits += o.commits; g.ultima = Math.max(g.ultima, em);
  fecharTravessias(p, out, false);
}
function fecharTravessias(p, out, tudo, agora = p.agora) {
  if (!p.travessias) return;
  const P = VERSOES[p.versao];
  // versão 4: a onda que a guarda do júri segura do nosso lado não é esperada pela travessia do push (ela cruza quando a guarda sai)
  const segura = (r) => !!(P.GUARDA && p.guardas && p.guardas.some((x) => x.rota === r));
  for (const k of Object.keys(p.travessias).sort()) {
    const g = p.travessias[k];
    const falta = !segura(g.rota) && (p.ondas.some((o) => o.aCruzar && o.rota === g.rota && o.heroi === g.heroi && o.cruzaCausa === g.causa)
      || Object.values(p.formando).some((f) => f.aCruzar && f.rota === g.rota && f.heroi === g.heroi && f.cruzaCausa === g.causa));
    if (!tudo && falta && p.agora < g.primeira + P.JANELA_TRAVESSIA) continue;
    delete p.travessias[k];
    p.placar.cruzaram += g.commits;
    // versão 4 (conserto): fechada pela janela (ou pelo fim), a travessia sai na hora em que fecha, e não atrás de lances mais novos
    const em = P.SEM_ATRASO && falta ? Math.max(g.ultima, agora) : g.ultima;
    out.push({ tipo: 'onda_cruza', em, causa: g.causa, heroi: g.heroi, rota: ROTAS[g.rota], ondas: g.ondas, commits: g.commits, onda: g.onda, ...(g.deduzido ? { deduzido: true } : {}) });
    const h = p.herois[g.heroi];
    if (h) darItem(p, h, 'estandarte-da-travessia', g.causa, em, out);
  }
  if (!Object.keys(p.travessias).length) { if (P.ESTADO_FIXO) p.travessias = null; else delete p.travessias; }
}

function alvoDaOnda(p, o) {
  const P = VERSOES[p.versao];
  if (!o.cruzou) return P.ESPERA_RIO;
  const t = p.torres.filter((x) => x.rota === o.rota && !x.caida).sort((a, b) => a.tier - b.tier)[0];
  return (t ? P.TORRES_ELES[t.tier] : P.NUCLEO_ELES) - P.FOLGA;
}
const frenteAdv = (p, r) => p.falhas.filter((f) => f.rota === r).reduce((m, f) => Math.min(m, f.pos), Infinity);
const frenteNossa = (p, r) => p.ondas.filter((o) => o.rota === r).reduce((m, o) => Math.max(m, o.pos), -Infinity);

/** Versão 4 (1.18): a guarda do júri na rota, se houver. */
const guardaNa = (p, r) => (VERSOES[p.versao].GUARDA && p.guardas ? p.guardas.find((g) => g.rota === r) || null : null);
/** Versão 4 (1.18): até onde a onda anda com a guarda do júri na travessia: a que não passou o meio do rio para ali, do nosso lado. */
const limiteDaGuarda = (p, o) => (o.pos < VERSOES[p.versao].RIO - 1e-9 && guardaNa(p, o.rota) ? Math.max(o.pos, VERSOES[p.versao].ESPERA_RIO) : Infinity);

function algoSeMove(p) {
  const P = VERSOES[p.versao];
  for (const o of p.ondas) {
    const lim = Math.min(alvoDaOnda(p, o), frenteAdv(p, o.rota) - P.FOLGA, P.GUARDA ? limiteDaGuarda(p, o) : Infinity);
    if (o.pos < lim - 1e-9) return true;
    if (o.pos >= alvoDaOnda(p, o) - 1e-9 && o.cruzou) return true; // chegou ao cerco: entra no passo seguinte
  }
  for (const f of p.falhas) {
    const lim = Math.max(P.PARADA_ADV, frenteNossa(p, f.rota) + P.FOLGA);
    if (f.pos > lim + 1e-9) return true;
  }
  // versão 4 (1.18): a guarda que ainda desce até a travessia
  if (P.GUARDA && p.guardas) for (const g of p.guardas) if (g.pos > P.GUARDA + 1e-9) return true;
  return false;
}

function mover(p, dt, out) {
  const P = VERSOES[p.versao];
  const passo = P.VEL * dt;
  for (let r = 0; r < 3; r++) {
    const ondas = p.ondas.filter((o) => o.rota === r);
    const falhas = p.falhas.filter((f) => f.rota === r);
    // as tropas adversárias descem até a nossa frente ou até a nossa torre de fora
    const nossa = ondas.reduce((m, o) => Math.max(m, o.pos), -Infinity);
    for (const f of falhas) {
      const lim = Math.max(P.PARADA_ADV, nossa + P.FOLGA);
      if (f.pos > lim) f.pos = Math.max(lim, f.pos - passo);
      f.estado = f.pos <= P.PARADA_ADV + 1e-9 ? 'pressiona' : f.pos <= nossa + P.FOLGA + 1e-9 ? 'choque' : 'marcha';
    }
    const adv = falhas.reduce((m, f) => Math.min(m, f.pos), Infinity);
    // versão 4 (1.18): a guarda do júri desce do quartel deles até a travessia e para ali; não luta com ninguém
    const guarda = P.GUARDA ? guardaNa(p, r) : null;
    if (guarda) { if (guarda.pos > P.GUARDA) guarda.pos = Math.max(P.GUARDA, guarda.pos - passo); guarda.estado = guarda.pos <= P.GUARDA + 1e-9 ? 'guarda' : 'marcha'; }
    let chegou = null; // as ondas que chegam ao cerco neste passo (um lance só, na versão 2)
    const t0 = p.agora - dt * 1000; // o começo do passo: a hora exata de um ponto da rota sai da velocidade
    for (const o of ondas) {
      const alvo = alvoDaOnda(p, o);
      // versão 4 (1.18): com a guarda na travessia, a onda que não passou o meio do rio para do nosso lado e ali se acumula
      const limG = guarda ? limiteDaGuarda(p, o) : Infinity;
      const lim = Math.min(alvo, adv - P.FOLGA, limG);
      const pos0 = o.pos;
      if (o.pos < lim) o.pos = Math.min(lim, o.pos + passo);
      // versão 3: a onda volta a marchar (a torre da frente caiu): a vez que ela tinha no compasso não vale mais
      if (P.COMPASSO_EXATO && o.entraEm != null && o.pos < alvo - 1e-9) { delete o.entraEm; o.estado = 'marcha'; }
      // versão 3: o lance da travessia sai quando a onda passa o meio do rio, na hora em que passa
      if (P.CRUZA_NO_RIO && o.aCruzar && o.pos >= P.RIO - 1e-9) cruzar(p, o, Math.min(p.agora, Math.round(t0 + Math.max(0, (P.RIO - pos0) / P.VEL) * 1000)), out);
      if (!o.cruzou && o.pos >= P.ESPERA_RIO - 1e-9) o.estado = 'espera';
      else if (adv < Infinity && o.pos >= adv - P.FOLGA - 1e-6 && !(limG < adv - P.FOLGA)) o.estado = 'choque';
      else if (limG < Infinity && o.pos >= limG - 1e-9) o.estado = 'espera'; // versão 4: parada diante da guarda
      else o.estado = 'marcha';
      if (o.cruzou && o.pos >= alvo - 1e-9) {
        // chegou à torre: a onda se junta ao cerco da rota (vira contagem: a memória não cresce)
        // acima do teto, a onda engrossa o cerco em vez de somar mais uma onda
        const c = p.cerco[r];
        // o cerco recebe no compasso (a cada 30 s, como o quartel solta): quem chega espera ao pé da torre
        if (P.COMPASSO_CERCO) {
          // versão 3: a vez no compasso conta da hora exata em que a onda chegou ao pé da torre (não do fim do passo)
          const chegouEm = P.COMPASSO_EXATO && o.pos > pos0 ? Math.min(p.agora, Math.round(t0 + ((alvo - pos0) / P.VEL) * 1000)) : p.agora;
          if (o.entraEm == null) o.entraEm = Math.ceil(chegouEm / P.COMPASSO_CERCO) * P.COMPASSO_CERCO;
          if (p.agora < o.entraEm) { o.estado = 'chega'; continue; }
        }
        if (P.TORRE_COM_TRABALHO) {
          p.trabalhoRota[r]++;
          if (o.entregar) {
            // versão 3: o PR do herói já foi mesclado: a onda é entregue ao chegar, e não fica no cerco
            p.ondas.splice(p.ondas.indexOf(o), 1);
            p.placar.entregues++; p.entreguesPorRota[r]++;
            out.push({ tipo: 'onda_chega', em: p.agora, causa: o.causa, onda: o.id, rota: ROTAS[r], tropa: o.tropa, ondas: 1, n: o.n, commits: o.commits, cerco: c.ondas, tropas: c.tropas, entregue: true });
            if (p.devida) derrubar(p, p.devida.causa, p.agora, out, p.devida.heroi ? p.herois[p.devida.heroi] : null);
            continue;
          }
        }
        const engrossa = c.ondas >= P.TETO_CERCO;
        const tropasAntes = c.tropas;
        c.chegadas++; c.commits += o.commits; c.refs = c.refs.concat(o.refs).slice(-50);
        if (engrossa) c.tropas = Math.min(P.TETO_CERCO * 12, c.tropas + o.n); else { c.ondas++; c.tropas += o.n; }
        if (P.CERCO_POR_HEROI) {
          c.lotes ||= [];
          let lote = c.lotes.find((x) => x.heroi === o.heroi);
          if (!lote) { lote = { heroi: o.heroi, chegadas: 0, commits: 0, tropas: 0 }; c.lotes.push(lote); }
          lote.chegadas++; lote.commits += o.commits; lote.tropas += c.tropas - tropasAntes;
        }
        p.ondas.splice(p.ondas.indexOf(o), 1);
        if (P.ONDA_CHEGA) {
          if (chegou) { chegou.ondas++; chegou.n += o.n; chegou.commits += o.commits; chegou.cerco = c.ondas; chegou.tropas = c.tropas; if (engrossa) chegou.engrossa = true; }
          else { chegou = { tipo: 'onda_chega', em: p.agora, causa: o.causa, onda: o.id, rota: ROTAS[r], tropa: o.tropa, ondas: 1, n: o.n, commits: o.commits, cerco: c.ondas, tropas: c.tropas, ...(engrossa ? { engrossa: true } : {}) }; out.push(chegou); }
        }
        // versão 3: a primeira onda que chega numa rota libera a queda que o marco devia
        if (p.devida) derrubar(p, p.devida.causa, p.agora, out, p.devida.heroi ? p.herois[p.devida.heroi] : null);
      }
    }
    // o estado das tropas adversárias depois do passo: pressionam a torre, seguram a nossa onda ou marcham
    const nossaDepois = p.ondas.filter((o) => o.rota === r).reduce((m, o) => Math.max(m, o.pos), -Infinity);
    for (const f of falhas) f.estado = f.pos <= P.PARADA_ADV + 1e-9 ? 'pressiona' : f.pos <= nossaDepois + P.FOLGA + 1e-6 ? 'choque' : 'marcha';
    // ondas paradas do mesmo herói no mesmo ponto se juntam (a espera do rio, o choque)
    const paradas = p.ondas.filter((o) => o.rota === r && o.estado !== 'marcha');
    for (let i = 0; i < paradas.length; i++) for (let j = i + 1; j < paradas.length; j++) {
      const a = paradas[i], b = paradas[j];
      if (!a || !b || a.heroi !== b.heroi || a.cruzou !== b.cruzou || Math.abs(a.pos - b.pos) > 0.005 || !p.ondas.includes(a) || !p.ondas.includes(b)) continue;
      // versão 3: a travessia que a onda de trás ainda devia vai junto (ou sai agora, se a da frente já cruzou)
      if (b.aCruzar && !a.aCruzar) cruzar(p, b, p.agora, out);
      a.commits += b.commits; a.n = Math.min(12, Math.max(a.n, b.n) + 1); a.refs = a.refs.concat(b.refs).slice(-P.MAX_REFS);
      if (rankTam(b.tamanho) > rankTam(a.tamanho)) a.tamanho = b.tamanho;
      p.ondas.splice(p.ondas.indexOf(b), 1); paradas[j] = null;
    }
  }
}

function proximoPrazo(p) {
  const P = VERSOES[p.versao];
  let m = Infinity;
  // só prazos à frente do relógio: um prazo vencido que `prazos` não consumiu não prende o relógio em passos de 1 ms
  const cedo = (a, x) => (x > p.agora && x < a ? x : a);
  for (const f of Object.values(p.formando)) m = cedo(m, f.saiEm);
  for (const q of p.ordemHerois) {
    const h = p.herois[q];
    if (h.seq.aberta && h.seq.ultimo != null) m = cedo(m, h.seq.ultimo + P.JANELA_SEQ + 1);
    if (h.rajada.aberta && h.rajada.ultimo != null) m = cedo(m, h.rajada.ultimo + P.JANELA_RAJADA + 1);
    if (h.estado !== 'fora' && h.ultimo != null) {
      if (h.estado !== 'descansa') m = cedo(m, h.ultimo + P.OCIO + 1);
      m = cedo(m, h.ultimo + P.SAIDA + 1);
    }
  }
  for (const f of p.falhas) for (const x of P.PRESSAO) if (f.abertaEm + x > p.agora) { m = cedo(m, f.abertaEm + x); break; }
  if (p.quedas.length) m = cedo(m, p.quedas[0].em);
  for (const o of p.ondas) if (o.entraEm != null && o.entraEm > p.agora) m = cedo(m, o.entraEm);
  if (p.travessias) for (const g of Object.values(p.travessias)) m = cedo(m, g.primeira + P.JANELA_TRAVESSIA);
  m = cedo(m, proximaVirada(p, p.agora));
  return m;
}

function prazos(p, out) {
  const P = VERSOES[p.versao];
  const t = p.agora;
  if (p.travessias) fecharTravessias(p, out, false);
  while (p.quedas.length && p.quedas[0].em <= t) {
    const q = p.quedas.shift();
    cair(p, q, q.em, out);
    if (p.fim) return;
  }
  for (const k of Object.keys(p.formando).sort()) {
    const f = p.formando[k];
    if (f.saiEm <= t) {
      delete p.formando[k];
      const tropa = Object.keys(f.tipos).sort((a, b) => f.tipos[b] - f.tipos[a] || TIPOS.indexOf(a) - TIPOS.indexOf(b))[0] || f.tropa;
      soltarOnda(p, { ...f, tropa }, f.saiEm, out);
    }
  }
  for (const q of p.ordemHerois) {
    const h = p.herois[q];
    if (h.seq.aberta && t > h.seq.ultimo + P.JANELA_SEQ) { h.seq.aberta = false; out.push({ tipo: 'sequencia', em: t, causa: h.seq.causa, heroi: h.id, de: 'commits', n: h.seq.n, fase: 'fecha' }); h.seq.n = 0; }
    if (h.rajada.aberta && t > h.rajada.ultimo + P.JANELA_RAJADA) { h.rajada.aberta = false; out.push({ tipo: 'sequencia', em: t, causa: h.rajada.causa, heroi: h.id, de: 'pedidos', n: h.rajada.n, fase: 'fecha' }); h.rajada.n = 0; }
    if (h.estado !== 'fora' && h.ultimo != null) {
      // versão 4: quem só agiu depois do último trabalho sai pela ação; a mecânica que se desfaz leva a causa do trabalho
      if (t > h.ultimo + P.SAIDA) sair(p, h, h.causaUltimo, t, out, h.porAcao ? h.causaJogo : h.causaUltimo);
      else if (h.estado !== 'descansa' && t > h.ultimo + P.OCIO) {
        const onde = h.estado === 'reuniao' ? 'praca' : P.DESCANSO;
        h.estado = 'descansa'; h.modo = null;
        out.push({ tipo: 'heroi_descansa', em: t, causa: h.causaUltimo, heroi: h.id, rota: ROTAS[h.rota], onde });
      }
    }
  }
  if (p.falhas.length) recalcularPressao(p, t, null, out);
  mudaDia(p, out);
}

// ---------------- as nossas ações ----------------
// Direção do dono, 01/12/2026, 21h20: o que se joga é o nosso trabalho. Cada ação válida vira um lance
// `acao` com o tipo, os campos conferidos, `quem` e `causa`; nada dela é traduzido para mecânica do jogo. O contrato
// de cada tipo está em ./acoes.js. Só cinco mudam o estado: a convocação e a volta (as equipes em campo, por frente),
// a energia e a troca de conta (a ampulheta e os cristais), o portão, o plano e o júri que fecha aprovado (é marco).
const MINUTO_A = 60_000;
const novoEstadoDasAcoes = () => ({ vistos: {}, campo: [], energia: null, contas: null, portao: 'fechado', plano: null, minuto: null });

/** A rajada absurda: mais de PORTA.ACOES_MINUTO ações no minuto, ou mais de PORTA.ACAO_TIPO_MINUTO do mesmo tipo. Só lê. */
function rajadaDeAcoes(p, tipo, em) {
  const M = p.acoes && p.acoes.minuto;
  if (!M || M.m !== Math.floor(em / MINUTO_A)) return false;
  return M.n >= PORTA.ACOES_MINUTO || (M.tipos[tipo] || 0) >= PORTA.ACAO_TIPO_MINUTO;
}

/**
 * A rota de uma frente: a do projeto, quando ele já está na partida; senão, uma conta própria das ações (a mesma
 * regra: meio, cima, baixo, depois a rota com menos frentes), que nunca mexe na rota que um projeto vai ter. Até 64.
 */
function rotaDaFrente(p, A, k) {
  if (k == null) return null;
  // versão 4: a frente é o projeto. A que chega antes do projeto já fica com a rota que ele terá (até 64 projetos)
  if (VERSOES[p.versao].FRENTE_FIXA) return Object.prototype.hasOwnProperty.call(p.rotaDe, curto(k)) || p.ordemProjetos < 64 ? rotaDoProjeto(p, k) : null;
  if (Object.prototype.hasOwnProperty.call(p.rotaDe, k)) return p.rotaDe[k];
  const R = A.rotas || (A.rotas = { de: {}, porRota: [0, 0, 0], n: 0 });
  if (Object.prototype.hasOwnProperty.call(R.de, k)) return R.de[k];
  if (R.n >= 64) return null;
  const rota = R.n < 3 ? ORDEM_EMPATE[R.n] : ORDEM_EMPATE.reduce((m, r) => (R.porRota[r] < R.porRota[m] ? r : m), ORDEM_EMPATE[0]);
  R.de[k] = rota; R.porRota[rota]++; R.n++;
  return rota;
}

/** A torre que o júri aprovado derruba: a de fora ainda de pé na rota da frente; sem frente, a de fora mais rachada (empate: meio, cima, baixo). Nunca as do Núcleo. */
function torreDoJuri(p, rota) {
  const de = p.torres.filter((t) => !t.caida && t.rota >= 0 && (rota == null || t.rota === rota));
  return de.sort((a, b) => a.tier - b.tier || (rota == null ? a.vida - b.vida || ORDEM_EMPATE.indexOf(a.rota) - ORDEM_EMPATE.indexOf(b.rota) : 0))[0] || null;
}

function aplicarAcao(p, seq, em, env, tipo, c, out) {
  const A = p.acoes || (p.acoes = novoEstadoDasAcoes());
  const P = VERSOES[p.versao];
  // o que não muda nada é recusado antes de contar (o portão já está assim)
  if (tipo === 'portao' && A.portao === c.estado) return MOTIVOS_ACAO.portao;
  const m = Math.floor(em / MINUTO_A);
  if (!A.minuto || A.minuto.m !== m) A.minuto = { m, n: 0, tipos: {} };
  A.minuto.n++; A.minuto.tipos[tipo] = (A.minuto.tipos[tipo] || 0) + 1;
  // a rota é só o lugar no palco: a da frente (ou a do projeto do envelope), sem mexer na rota dos projetos
  const fr = c.frente != null ? c.frente : env.projeto != null && env.projeto !== '' ? curto(env.projeto) : null;
  const rota = rotaDaFrente(p, A, fr);
  const l = { tipo: 'acao', em, causa: seq, acao: tipo, ...(env.quem ? { quem: env.quem } : {}) };
  for (const [k, v] of Object.entries(c)) l[k] = Array.isArray(v) ? [...v] : v;
  // versão 4: quem faz, pelo papel. O dono só quando o código é do dono (config.dono); um código que a partida não
  // conhece é "alguém do time", nunca o dono; sem `quem`, o papel que o roteiro dá ao tipo (a convocação é da direção,
  // e a convocadora toca o sino). Na carta, sempre o papel da fase: o `quem` do envelope é quem registrou (o repasse)
  if (P.TEXTO_FIEL) l.por = env.quem && tipo !== 'interacao_negocio' ? (p.dono && p.dono.includes(env.quem) ? 'dono' : p.herois[env.quem] ? 'heroi' : 'time') : papelDaAcao(tipo, c);
  // a energia na versão pública vai em faixas (como a mana): a fração fica por dentro
  if (tipo === 'energia' && p.publica) { if (l.janela != null) l.janela = faixaDaMana(l.janela); if (l.semanal != null) l.semanal = faixaDaMana(l.semanal); }
  // versão 4: na versão pública, nenhum código livre vai ao lance (só opção de lista, número e a rota)
  if (p.publica && P.PUBLICA_SEM_CODIGO) for (const k of CODIGO_LIVRE) delete l[k];
  if (p.publica && P.PUBLICA_SEM_CODIGO && tipo === 'interacao_negocio') {
    for (const k of Object.keys(c)) if (!CARTA_PUBLICA.includes(k)) delete l[k];
    if (l.lado === 'orgao') l.lado = 'outro';
  }
  // versão 4 (conserto), versão pública: o lance de ação não leva quem agiu (o papel, `por`, fica): ninguém soma ações por pessoa
  if (semPessoa(p)) delete l.quem;
  if (rota != null) l.rota = ROTAS[rota];
  if (!A.vistos[tipo]) l.primeira = true; // a primeira vez de cada tipo: o texto explica o que a empresa está fazendo
  A.vistos[tipo] = (A.vistos[tipo] || 0) + 1;
  out.push(l);
  // versão 4: o `id` visto fica na memória (com teto), e quem age está em campo. Conserto da rodada 8: na versão pública, a
  // ação não mexe na presença de ninguém (o lance de presença levava a causa da ação, e a ação voltava a ter dono por ela)
  if (P.ACAO_UMA_VEZ && c.id != null && tipo !== 'interacao_negocio') { (A.ids ||= []).push(chaveDaAcao(A, tipo, c)); if (A.ids.length > 500) A.ids.shift(); }
  if (P.PRESENCA_POR_ACAO && env.quem && p.herois[env.quem] && !semPessoa(p)) presencaPorAcao(p, p.herois[env.quem], seq, em, out);
  // versão 4 (conserto): a ação com frente é trabalho naquela rota (a pedra pode ir a ela; conserto da rodada 8: a que esperava é fincada)
  if (rota != null) comTrabalhoNa(p, rota, em, out);
  const frente = c.frente ?? null;
  switch (tipo) {
    case 'convocacao': {
      const i = A.campo.findIndex((x) => x.equipe === c.equipe && x.frente === frente);
      if (i >= 0) A.campo.splice(i, 1);
      A.campo.push({ frente, equipe: c.equipe, ...(c.papeis != null ? { papeis: c.papeis } : {}), ...(c.modelo ? { modelo: c.modelo } : {}), ...(c.oficio ? { oficio: c.oficio } : {}), desde: em, causa: seq });
      if (A.campo.length > 48) A.campo.shift();
      break;
    }
    case 'equipe_volta': {
      const i = A.campo.findIndex((x) => x.equipe === c.equipe && (frente == null || x.frente === frente));
      if (i >= 0) { l.convocadaEm = A.campo[i].causa; A.campo.splice(i, 1); } else l.semConvocacao = true;
      // versão 4 (conserto): a equipe que volta com o baú (entregou, ou em parte) pode ser julgada; o júri que passa precisa dela
      if (P.VOLTA_DO_JURI && c.resultado !== 'caiu') {
        const kv = chaveDaVolta(c.equipe, fr); const V = A.voltas || (A.voltas = []); if (!V.includes(kv)) { V.push(kv); if (V.length > 64) V.shift(); }
        // conserto da rodada 8: sem `id`, o júri é a equipe e a frente; a volta com o baú abre um júri novo no lugar do que já
        // fechou (a equipe que refez pode passar, e a guarda sair); o júri ainda aberto segue com os votos dele
        const kj = chaveSemId(c.equipe, c.frente);
        if (A.juris && tem(A.juris, kj) && A.juris[kj].fechado) A.juris[kj] = { votos: {}, fechado: false };
      }
      break;
    }
    case 'energia':
      A.energia = { ...(A.energia || {}), ...Object.fromEntries(['janela', 'semanal', 'ritmo', 'conta'].filter((k) => c[k] != null).map((k) => [k, c[k]])) };
      break;
    case 'troca_de_conta': {
      const C = A.contas || { atual: null, trocas: 0, vistas: [] };
      for (const x of [c.de, c.para]) if (x != null && !C.vistas.includes(x)) { C.vistas.push(x); if (C.vistas.length > 16) C.vistas.shift(); }
      A.contas = { atual: c.para, trocas: C.trocas + 1, vistas: C.vistas };
      if (A.energia) A.energia = { ...A.energia, conta: c.para };
      break;
    }
    case 'portao': A.portao = c.estado; break;
    case 'plano':
      if (P.ACAO_EM_ORDEM) A.planoVisto = true; // versão 4 (conserto): a partida já viu um plano; daí em diante, passo só com plano aberto
      if (P.ACAO_EM_ORDEM && c.fase === 'abre' && A.plano) l.substitui = true; // versão 4: o plano novo toma o lugar do aberto
      if (c.fase === 'abre') A.plano = { ...(c.id ? { id: c.id } : {}), passos: c.passos ?? null, aceso: 0, desde: em };
      else if (c.fase === 'passo') A.plano = { ...(A.plano || { passos: P.ACAO_EM_ORDEM ? c.passos ?? null : null, desde: em }), aceso: c.passo ?? ((A.plano && A.plano.aceso) || 0) + 1 };
      else A.plano = null;
      if (P.ACAO_EM_ORDEM && c.fase === 'passo' && l.passo == null) l.passo = A.plano.aceso; // versão 4: o lance diz qual passo acendeu
      break;
    case 'juri': {
      if (P.JURI_MINIMO) { juriConferido(p, A, P, seq, em, c, l, rota, fr, out); break; } // versão 4
      if (c.fase !== 'fecha') break;
      // o fecho sem mediana ou sem resultado: saem das notas, pela regra do voto (e o lance diz que foram calculados)
      if (c.mediana == null && c.notas && c.notas.length) { l.mediana = mediana(c.notas); l.calculado = true; }
      if (c.resultado == null) { l.resultado = resultadoDoJuri(c.notas); l.calculado = true; }
      if (l.resultado !== 'aprovado') break;
      // aprovado é marco: cai a torre de fora ainda de pé na rota da frente (na contagem das quedas, depois das que já esperam)
      l.marco = true;
      if (p.vitoriaPendente || !torreDoJuri(p, rota)) { l.semTorre = true; break; }
      agendar(p, { causa: seq, heroi: null, juri: true, rota }, em, out);
      break;
    }
    case 'reacao':
      // versão 4: o Sol do dono sobre um marco (`marco: true`) é aprovação: cai a torre de pedra da rota
      if (P.MARCO_FINCA && c.veredito === 'aprova' && c.marco === true) aprovar(p, seq, em, out, l, rota);
      break;
    case 'interacao_negocio':
      // versão 4: a fase de cada carta (com teto), para a ordem
      if (P.ACAO_EM_ORDEM) { const C = A.cartas || (A.cartas = {}); const k = `c:${c.id}`; delete C[k]; C[k] = c.fase; const ks = Object.keys(C); if (ks.length > 200) delete C[ks[0]]; }
      break;
    default: break;
  }
  return null;
}

// ---------------- versão 4 (rodada 7): a camada das ações contra repetir e forjar ----------------
/** Os campos de código livre de uma ação: não vão ao lance da versão pública. */
const CODIGO_LIVRE = ['id', 'frente', 'equipe', 'bateria', 'metrica', 'de', 'para', 'conta', 'alvo'];
const tem = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);

/** A chave do `id` de uma ação: o tipo, a fase (o juiz no voto, o número no passo do plano) e o id. */
function chaveDaAcao(A, tipo, c) {
  let fase = '';
  if (tipo === 'juri') fase = c.fase === 'voto' ? `voto:${c.juiz ?? ''}` : 'fecha';
  else if (tipo === 'plano') fase = c.fase === 'passo' ? `passo:${c.passo ?? ((A.plano && A.plano.aceso) || 0) + 1}` : c.fase || 'abre';
  else if (c.fase != null) fase = c.fase;
  return `${tipo}|${fase}|${c.id}`;
}

/** O júri sem `id`: a equipe e a frente (a volta da equipe com o baú abre um júri novo no lugar do que fechou). */
const chaveSemId = (equipe, frente) => `eq:${equipe ?? ''}|${frente ?? ''}`;
/** O júri de um voto ou fecho: pelo `id` (o júri inteiro leva o mesmo) ou, sem ele, pela equipe e a frente. */
function juriDe(A, c) {
  const k = c.id != null ? `id:${c.id}` : chaveSemId(c.equipe, c.frente);
  return { k, j: A && tem(A.juris, k) ? A.juris[k] : null };
}
const ordenadas = (l) => [...l].sort((a, b) => a - b);
const mesmasNotas = (a, b) => a.length === b.length && ordenadas(a).every((x, i) => Math.abs(x - ordenadas(b)[i]) < 1e-9);

/**
 * A porta das ações, na versão 4: o que depende do que já aconteceu. Só lê o estado (a recusa sai antes de o relógio
 * andar). Devolve { motivo, campo? } ou null.
 */
function conferirAcao(p, tipo, c, quem) {
  const P = VERSOES[p.versao];
  if (!P.ACAO_UMA_VEZ && !P.JURI_MINIMO && !P.ACAO_EM_ORDEM) return null;
  const A = p.acoes || null;
  const r = (motivo, campo) => ({ motivo, ...(campo ? { campo } : {}) });
  // as ações do dono vêm do dono, quando a configuração diz quem ele é
  if (P.ACAO_EM_ORDEM && p.dono && eDoDono(tipo, c) && !p.dono.includes(quem)) return r(MOTIVOS_ACAO.dono);
  // o mesmo fato (mesmo id, tipo e fase) não vira lance de novo; a carta tem a ordem dela, por id
  if (P.ACAO_UMA_VEZ && c.id != null && tipo !== 'interacao_negocio' && A && (A.ids || []).includes(chaveDaAcao(A, tipo, c))) return r(MOTIVOS_ACAO.repetida);
  if (P.JURI_MINIMO && tipo === 'juri') return conferirJuri(P, A, c);
  if (P.ACAO_EM_ORDEM && tipo === 'plano' && c.fase !== 'abre') {
    const pl = A && A.plano;
    // sem plano aberto: só a gravação que começa no meio de um plano (nenhum plano visto antes) o abre pelo passo que traz o
    // total; depois do fecho, o passo atrasado é recusado (conserto da rodada 7: ele reabria o plano fechado)
    if (!pl && (!planoVistoDoMeio(c) || (A && A.planoVisto))) return r(MOTIVOS_ACAO.ordem);
    if (pl && c.fase === 'passo') { const n = c.passo ?? (pl.aceso || 0) + 1; if (n <= (pl.aceso || 0) || (pl.passos != null && n > pl.passos)) return r(MOTIVOS_ACAO.ordem, 'passo'); }
  }
  // na versão pública a carta é a do lote público do repasse: uma fase por carta, só as três públicas, já conferidas
  // pelo emissor (o lote não deixa parear fases); a fase de dentro é recusada e a ordem não se confere
  if (P.ACAO_EM_ORDEM && tipo === 'interacao_negocio' && p.publica) return FASES_PUBLICAS_CARTA.includes(c.fase) ? null : r(MOTIVOS_ACAO.publica, 'fase');
  if (P.ACAO_EM_ORDEM && tipo === 'interacao_negocio') {
    const antes = A && tem(A.cartas, `c:${c.id}`) ? A.cartas[`c:${c.id}`] : null;
    // "enviada sem aprovada": a carta que ainda não passou pelo dono (ou nunca vista); depois da aprovação (enviada de
    // novo, divergente, arquivada), o que não cabe na ordem é só fora de ordem
    const semAprovar = c.fase === 'enviada' && !['aprovada', 'envio_incerto', 'enviada', 'divergente', 'arquivada'].includes(antes);
    // a primeira fase vista de uma carta pode ser qualquer uma, menos as que pressupõem o dono (ele decide sobre o que passou por ele)
    if (antes == null ? FASES_DEPOIS_DO_DONO.includes(c.fase) : !ORDEM_CARTA[antes].includes(c.fase)) return r(semAprovar || (antes == null && c.fase === 'envio_incerto') ? MOTIVOS_ACAO.carta : MOTIVOS_ACAO.ordem, 'fase');
  }
  return null;
}

/** Versão 4: o plano visto do meio (a gravação pode começar com ele aberto): o passo que traz o total, e cabe nele, abre o plano. */
const planoVistoDoMeio = (c) => c.fase === 'passo' && c.passos != null && c.passo != null && c.passo >= 1 && c.passo <= c.passos;

/**
 * O júri, numa regra só (conserto da rodada 7: sem a exceção da sessão): o júri é o `id` do fecho, ou, sem ele, a equipe e a
 * frente; cada juiz vota uma vez; o júri fecha uma vez (voto ou fecho depois do fecho é recusado, com ou sem `id`); o
 * resultado e a mediana saem das notas; aprova só com o mínimo de juízes.
 */
function conferirJuri(P, A, c) {
  const { j } = juriDe(A, c);
  if (j && j.fechado) return { motivo: MOTIVOS_ACAO.juriFechado };
  // conserto da rodada 8: nenhum júri sai da memória (o fecho esquecido entrava de novo); o júri novo além do teto é recusado
  if (!j && P.JURIS && A && A.juris && Object.keys(A.juris).length >= P.JURIS) return { motivo: MOTIVOS_ACAO.juris };
  if (c.fase === 'voto') return j && tem(j.votos, String(c.juiz)) ? { motivo: MOTIVOS_ACAO.juiz, campo: 'juiz' } : null;
  const proprias = c.notas && c.notas.length ? c.notas : null;
  const votos = j ? Object.values(j.votos) : [];
  if (proprias && votos.length && !mesmasNotas(proprias, votos)) return { motivo: MOTIVOS_ACAO.juri, campo: 'notas' };
  const notas = proprias || votos;
  if (!notas.length) return c.resultado == null ? { motivo: MOTIVOS_ACAO.falta, campo: 'resultado' } : c.resultado === 'aprovado' ? { motivo: MOTIVOS_ACAO.juriMinimo } : null;
  if (notas.length < P.JURI_MINIMO && c.resultado === 'aprovado') return { motivo: MOTIVOS_ACAO.juriMinimo };
  const res = notas.length < P.JURI_MINIMO ? 'refaz' : resultadoDoJuri(notas);
  if (c.resultado != null && c.resultado !== res) return { motivo: MOTIVOS_ACAO.juri, campo: 'resultado' };
  if (c.mediana != null && Math.abs(c.mediana - mediana(notas)) > 1e-9) return { motivo: MOTIVOS_ACAO.juri, campo: 'mediana' };
  return null;
}

/** A chave da volta de uma equipe (o baú que ela trouxe): a equipe e a frente. */
const chaveDaVolta = (equipe, frente) => `${equipe ?? ''}|${frente ?? ''}`;

/**
 * O júri no estado (a porta já conferiu): o voto entra; o fecho sai das notas. Versão 4 (conserto da rodada 7, ROTEIRO.md
 * 1.18 e 1.7): o fecho julga o baú da equipe que voltou (consome a volta dela); o que refaz põe a guarda na travessia da rota
 * da frente; o que passa, sobre a equipe que voltou, desfaz a guarda e derruba a torre de pedra da rota.
 */
function juriConferido(p, A, P, seq, em, c, l, rota, fr, out) {
  const { k, j } = juriDe(A, c);
  if (!A.juris) A.juris = {};
  // (conserto da rodada 8: nenhum júri sai da memória; a porta recusa o júri novo além do teto, e o fechado guarda só que fechou)
  const J = j || (A.juris[k] = { votos: {}, fechado: false });
  if (c.fase === 'voto') { J.votos[String(c.juiz)] = c.nota; return; }
  const notas = c.notas && c.notas.length ? c.notas : Object.values(J.votos);
  J.fechado = true; J.votos = {};
  if (notas.length) { if (c.mediana == null) { l.mediana = mediana(notas); l.calculado = true; } l.juizes = notas.length; }
  if (c.resultado == null) { l.resultado = notas.length < P.JURI_MINIMO ? 'refaz' : resultadoDoJuri(notas); l.calculado = true; }
  if (notas.length && notas.length < P.JURI_MINIMO) l.abaixoDoMinimo = true;
  // o baú julgado: a volta da equipe (equipe_volta da mesma equipe e frente, antes do fecho) é consumida por ele
  let voltou = !P.VOLTA_DO_JURI;
  if (P.VOLTA_DO_JURI) { const i = (A.voltas || []).indexOf(chaveDaVolta(c.equipe, fr)); if (i >= 0) { A.voltas.splice(i, 1); voltou = true; } }
  if (l.resultado === 'refaz') { if (P.GUARDA && !l.abaixoDoMinimo) guardar(p, P, seq, em, out, l, rota); return; }
  if (l.resultado !== 'aprovado') return;
  // a aprovação forjada não muda o mapa: sem a volta da equipe julgada, o lance diz isso e nada cai
  if (!voltou) { l.semVolta = true; return; }
  if (P.GUARDA) abrirTravessia(p, seq, em, out, l, rota);
  if (P.MARCO_FINCA) aprovar(p, seq, em, out, l, rota);
}

/**
 * Versão 4 (1.18, a Volta à Forja): o júri que refaz põe as tropas de guarda na travessia do rio da rota da frente, com
 * força pela distância até 9,5 (meio ponto, uma tropa; de 1 a 6). Elas não marcham sobre nós e não lutam: a onda que não
 * passou o meio do rio para diante delas, do nosso lado. A rota que já tem guarda não ganha outra: o fecho é só registro.
 */
function guardar(p, P, seq, em, out, l, rota) {
  if (rota == null) return;
  const G = p.guardas || (p.guardas = []);
  if (G.some((g) => g.rota === rota)) { l.registro = true; return; }
  const med = l.mediana != null ? l.mediana : null;
  const forca = med == null ? P.FORCA_GUARDA : limita(Math.ceil((NOTA_MINIMA - med) * 2 - 1e-9), 1, P.FORCA_MAX);
  const g = { id: p.proximoId++, rota, forca, pos: P.SAIDA_ADV, estado: 'marcha', causa: seq, desde: em };
  G.push(g);
  l.guarda = forca;
  out.push({ tipo: 'adversarias_surgem', em, causa: seq, rota: ROTAS[rota], motivo: 'juri', forca, guarda: true, falha: g.id });
}

/** Versão 4 (1.18): só o júri que passa abre a travessia: a guarda da rota se desfaz, e o que estava acumulado cruza. */
function abrirTravessia(p, seq, em, out, l, rota) {
  const i = rota == null || !p.guardas ? -1 : p.guardas.findIndex((g) => g.rota === rota);
  if (i < 0) return;
  const [g] = p.guardas.splice(i, 1);
  l.abre = true;
  out.push({ tipo: 'adversarias_abatidas', em, causa: seq, rota: ROTAS[rota], motivo: 'juri', por: 'juri', n: g.forca, falha: g.id, guarda: true });
}

/**
 * Quem age está em campo: a ação do herói renova a presença dele; quem estava fora entra (o lance vem depois da ação).
 * Versão 4 (conserto): quem descansava (ou estava na praça) e volta a agir tem o lance de trabalho, e não volta calado.
 */
function presencaPorAcao(p, h, seq, em, out) {
  // a causa do último trabalho fica guardada: a mecânica que se desfaz quando ele sai (invocações, aura) é do trabalho
  if (!h.porAcao) { h.porAcao = true; h.causaJogo = h.causaUltimo; }
  h.ultimo = em; h.causaUltimo = seq;
  if (h.estado === 'fora') { h.estado = 'trabalha'; h.modo = null; h.ultimoTrabalha = em; out.push({ em, causa: seq, ...entrada(p, h, h.rota) }); }
  else if (h.estado !== 'trabalha' && VERSOES[p.versao].VOLTA_COM_LANCE) trabalhar(p, h, 'acao', h.rota, seq, em, out, true);
  else volta(h);
}

/**
 * O lance de entrada do herói (versão 4, versão pública: sem o nível, que fica por dentro). Conserto da rodada 8: com o roteiro
 * da empresa, sem a classe de jogo (ROTEIRO.md, seção 2: ela sai do palco, de qualquer personagem).
 */
function entrada(p, h, r) {
  const l = { tipo: 'heroi_entra', heroi: h.id, classe: h.classe, nivel: h.nivel, agente: h.agente, rota: ROTAS[r] };
  if (semPessoa(p)) delete l.nivel;
  if (p.roteiro) delete l.classe;
  return l;
}
/** Versão 4 (conserto), versão pública: sem o que permite comparar pessoas (o quem do lance de ação, o nível de cada herói). */
const semPessoa = (p) => !!(p && p.publica && VERSOES[p.versao] && VERSOES[p.versao].PUBLICA_SEM_PESSOA);

// ---- versão 4: o marco finca a pedra; a torre cai com a aprovação (ROTEIRO.md, 1.18) ----
// O marco informado finca, ao pé da torre seguinte, uma pedra com o número dela ("3 de 11"); a torre fica de pé. A
// torre só cai com uma aprovação (o júri que passa, ou o Sol do dono sobre um marco) e só a que tem pedra: a da rota
// da aprovação, de fora para dentro; sem pedra nessa rota, a pedra mais antiga. As do Núcleo caem só na vitória.
// A pedra vai às rotas do objetivo (as que têm projeto ou frente, ou onda no cerco), de fora para dentro (empate: meio,
// cima, baixo), e depois ao Núcleo; nunca a uma rota vazia: a torre que cai é sempre de uma rota com trabalho. O marco
// contado que não acha torre assim (mais marcos que torres) não finca nada, e o motivo diz isso.
const TORRES_DE_PEDRA = 11;
export const MOTIVO_MARCO_CONTADO = 'marco contado: a pedra seguinte espera a sua parte das 11';
export const MOTIVO_MARCO_SEM_TRABALHO = 'marco contado: a pedra espera uma rota com trabalho';
function rotasDoObjetivo(p) {
  // versão 4 (conserto da rodada 7): só as rotas com trabalho (onda que saiu ou ação com frente); a rota que só tem projeto
  // declarado na configuração não recebe pedra, e a torre dela nunca cai
  if (VERSOES[p.versao].PEDRA_SO_COM_TRABALHO) return new Set([0, 1, 2].filter((r) => p.comTrabalho[r]));
  const rs = new Set(Object.values(p.rotaDe));
  if (p.trabalhoRota) p.trabalhoRota.forEach((v, r) => { if (v) rs.add(r); });
  return rs.size ? rs : new Set([0, 1, 2]);
}
/** A ordem das pedras: as rotas com trabalho, de fora para dentro (empate: meio, cima, baixo), e o Núcleo por último. */
function ordemDasPedras(p, comNucleo = false) {
  const rs = rotasDoObjetivo(p), ordem = [];
  for (const tier of [1, 2, 3]) for (const r of ORDEM_EMPATE) if (rs.has(r)) ordem.push(`eles-${ROTAS[r]}-${tier}`);
  // sem rota com trabalho, o marco não finca nada (sem obra, sem pedra); a vitória finca as do Núcleo assim mesmo
  if (rs.size || comNucleo) ordem.push('eles-nucleo-a', 'eles-nucleo-b');
  return ordem;
}
/** Versão 4 (conserto da rodada 8): as pedras que os marcos já contaram e ainda não acharam torre livre numa rota com trabalho. */
const pedrasDevidas = (p) => Math.min(torresQueCaem(p), TORRES_DE_PEDRA) - p.torres.filter((t) => t.pedra).length;
/**
 * Versão 4: a rota ganha trabalho (a onda que sai, a ação com frente) e passa a receber pedra. Conserto da rodada 8: a pedra
 * que esperava uma rota com trabalho é fincada agora, com a causa no marco que a contou (antes, só no marco seguinte).
 */
function comTrabalhoNa(p, r, em, out) {
  if (!p.comTrabalho || p.comTrabalho[r]) return;
  p.comTrabalho[r] = 1;
  const d = p.pedraDevida;
  if (!d || p.fim || p.vitoriaPendente) return;
  fincar(p, d.causa, em, out, torresQueCaem(p));
  if (pedrasDevidas(p) <= 0) p.pedraDevida = null;
}
/** Finca pedras, na ordem das pedras, até `alvo` torres com pedra (as já fincadas contam). */
function fincar(p, seq, em, out, alvo, vitoria = false) {
  const novas = [];
  let n = p.torres.filter((t) => t.pedra).length;
  const antes = n;
  for (const id of ordemDasPedras(p, vitoria)) {
    if (n >= alvo) break;
    const t = p.torres.find((x) => x.id === id);
    if (!t || t.pedra || t.caida) continue;
    t.pedra = ++n; novas.push(t);
  }
  if (!novas.length) return false;
  const O = p.objetivo;
  out.push({ tipo: 'marco', em, causa: seq, torres: novas.map((t) => t.id), pedras: novas.map((t) => t.pedra), de: TORRES_DE_PEDRA,
    ...(O.marcos ? { cumpridos: O.cumpridos, marcos: O.marcos } : {}), ...(antes === 0 ? { primeira: true } : {}),
    // conserto da rodada 7: as pedras da vitória não esperam aprovação (as torres caem com ela)
    ...(vitoria && VERSOES[p.versao].PEDRA_SO_COM_TRABALHO ? { vitoria: true } : {}) });
  return true;
}
function torreAprovada(p, rota) {
  const naFila = p.quedas.map((q) => q.torre).filter(Boolean);
  const de = p.torres.filter((t) => t.pedra && !t.caida && t.rota >= 0 && !naFila.includes(t.id));
  const naRota = rota == null ? [] : de.filter((t) => t.rota === rota);
  return (naRota.length ? naRota : de).sort((a, b) => a.pedra - b.pedra)[0] || null;
}
/** A aprovação: cai a torre de pedra (o lance da ação diz qual, ou que não havia pedra de pé). */
function aprovar(p, seq, em, out, l, rota) {
  const t = p.vitoriaPendente ? null : torreAprovada(p, rota);
  if (!t) { l.semPedra = true; return; }
  l.torre = t.id;
  agendar(p, { causa: seq, heroi: null, torre: t.id }, em, out);
}
/**
 * A vitória informada: finca as pedras que faltam nas rotas do objetivo e no Núcleo; caem, uma por vez, as torres
 * com pedra ainda de pé (as das rotas antes, de fora para dentro; as do Núcleo por último) e o Núcleo. As rotas vazias
 * ficam de pé, como na versão 3.
 */
function vitoriaComPedras(p, seq, em, out) {
  if (p.fim || p.vitoriaPendente) return;
  p.vitoriaPendente = true;
  p.objetivo.progresso = 1;
  fincar(p, seq, em, out, Infinity, true);
  const naFila = p.quedas.map((q) => q.torre).filter(Boolean);
  for (const t of p.torres.filter((x) => x.pedra && !x.caida && !naFila.includes(x.id)).sort((a, b) => a.tier - b.tier || a.pedra - b.pedra)) agendar(p, { causa: seq, heroi: null, torre: t.id }, em, out);
  agendar(p, { nucleo: true, causa: seq }, em, out);
}
/** As torres no retrato da versão 4: a pedra de cada uma e a próxima a cair (a da fila, ou a de pedra mais antiga). */
function torresComPedra(p) {
  const q = p.quedas.find((x) => x.torre);
  const prox = q ? q.torre : torreAprovada(p, null)?.id;
  return p.torres.map((t) => ({ id: t.id, lado: t.lado, rota: t.rota >= 0 ? ROTAS[t.rota] : 'nucleo', tier: t.tier, vida: r4(t.vida), caida: t.caida, proxima: prox === t.id, ...(t.pedra ? { pedra: t.pedra } : {}) }));
}

// ---- versão 4: uma história só (o mesmo fato pelos dois caminhos) ----
// O mesmo fato chega pelos dois caminhos: a ordem do dono e o pedido; a convocação e os subagentes; o envio ao git e o
// push; a bateria de testes e o teste do herói. A ação é o lance; os lances do gênero que o evento de trabalho gera
// (a habilidade, a invocação, a travessia, as tropas) saem marcados `fundo: true`. Par: o mesmo `quem`, até PAR_JANELA
// de distância, em qualquer ordem. Quando o evento de trabalho chega primeiro, os lances do gênero esperam a janela
// (o relógio da partida decide, nunca a cadência de quem chama): a ação chegou, saem ao fundo, depois dela; não chegou,
// saem como sempre. Presença (entrar, trabalhar, descansar) nunca espera.
const PAR_DO_TRABALHO = { pedido: 'ordem', agente: 'convocacao', push: 'envio_git', teste: 'teste' };
const ECO = ['habilidade', 'suprema', 'invocacao', 'onda_cruza', 'item', 'adversarias_surgem', 'adversarias_abatidas', 'pressao'];
// (a guarda do júri não é eco: é a consequência da ação dele, e nenhum evento de trabalho a conta de novo)
const eEco = (l) => (ECO.includes(l.tipo) && !l.guarda) || (l.tipo === 'sequencia' && l.de === 'pedidos' && l.fase !== 'fecha');
export const MOTIVO_PAR = 'mesmo fato: a ação par decide';
const estadoDoPar = (p) => p.par || (p.par = { acoes: [], pendentes: [], fundo: [], ecos: [] });
// tetos da memória do par: os eventos que esperam a ação, e os lances deles guardados (conserto da rodada 7: sem teto, o
// evento que saía da fila deixava os lances presos no estado até o fim da partida)
const PENDENTES_MAX = 64, ECOS_MAX = 128;
/** Versão 4 (conserto): a fonte declara que manda as nossas ações (config.acoes, ou uma ação já vista); sem isso, nada espera. */
const fonteDeclara = (p) => !VERSOES[p.versao].PAR_SO_DECLARADO || !!(p.fonteComAcoes || p.acoes);

/**
 * Solta os lances guardados de um evento que esperava a ação: na frente (a espera venceu, ou o evento saiu da fila pelo
 * teto) ou ao fundo (a ação chegou). Versão 4 (conserto): com a hora em que saem, nunca atrás de um lance mais novo.
 */
function soltar(p, R, x, out, quando, fundo) {
  const agora = VERSOES[p.versao].SEM_ATRASO;
  for (const e of R.ecos) if (e.causa === x.seq) out.push(fundo || (agora && quando > e.em) ? { ...e, ...(agora && quando > e.em ? { em: quando } : {}), ...(fundo ? { fundo: true } : {}) } : e);
  R.ecos = R.ecos.filter((y) => y.causa !== x.seq);
}
/** Guarda o lance do jogo que espera a ação; acima do teto, o evento mais velho da fila solta os dele na hora. */
function guardarEco(p, R, l, out) {
  R.ecos.push(l);
  while (R.ecos.length > ECOS_MAX && R.pendentes.length) soltar(p, R, R.pendentes.shift(), out, p.agora, false);
}

/** O tempo passou: as esperas vencidas soltam os ecos como sempre; os lances de causa já ao fundo ganham a marca. */
function soltarEcos(p, ls) {
  const R = p.par;
  if (!R) return ls;
  const out = [];
  const vencer = (t) => { while (R.pendentes.length && R.pendentes[0].ate < t) { const x = R.pendentes.shift(); soltar(p, R, x, out, x.ate, false); } };
  // a partida acabou: o que esperava a ação sai agora, antes do fim (nada fica preso no estado)
  const todos = (t) => { while (R.pendentes.length) soltar(p, R, R.pendentes.shift(), out, t, false); for (const e of R.ecos) out.push(e); R.ecos = []; };
  for (const l of ls) {
    vencer(l.em);
    if (p.fim && (l.tipo === 'nucleo_cai' || l.tipo === 'partida_fim')) todos(l.em);
    if (eEco(l) && R.pendentes.some((x) => x.seq === l.causa)) { guardarEco(p, R, l, out); continue; }
    if (eEco(l) && R.fundo.includes(l.causa)) l.fundo = true;
    out.push(l);
  }
  vencer(p.agora);
  if (p.fim) todos(p.agora);
  return out;
}

/**
 * Os lances do próprio evento: a ação resolve a espera do par; o evento de trabalho vai ao fundo ou espera. Versão 4
 * (conserto): um para um (a ação casa com um evento só, o mais perto dela, e o evento com uma ação só); só espera a fonte
 * que declara as ações; o evento que sai da fila pelo teto solta os lances dele na hora.
 */
function parear(p, ls, info) {
  const P = VERSOES[p.versao];
  const R = estadoDoPar(p);
  const out = [];
  const seq = info.seq, quem = info.quem, em = p.agora;
  const umPraUm = P.PAR_SO_DECLARADO;
  const par = !info.acao && quem ? PAR_DO_TRABALHO[info.tipo] : null;
  if (info.acao && quem && Object.values(PAR_DO_TRABALHO).includes(info.tipo)) {
    for (const l of ls) out.push(l);
    // o evento de trabalho que chegou antes, do mesmo quem, dentro da janela: vai ao fundo, depois da ação
    const casam = R.pendentes.filter((y) => y.quem === quem && y.par === info.tipo && em - y.em <= P.PAR_JANELA);
    // (conserto da rodada 8: a ação que casou não espera o fim do minuto; o lance do jogo do fato, mesmo o que sai depois, como
    // a travessia do push, vai ao fundo depois dela)
    if (casam.length) info.casou = true;
    for (const x of umPraUm ? casam.slice(-1) : casam) {
      R.pendentes = R.pendentes.filter((y) => y !== x);
      marcarFundo(R, x.seq);
      soltar(p, R, x, out, em, true);
    }
    // a ação que não casou fica à espera de um evento de trabalho (um para um: a que casou não serve a outro); conserto da
    // rodada 8: com o seq dela, para que a ação que esperava o fim do minuto saia antes do lance do jogo que vai ao fundo
    if (!umPraUm || !casam.length) { R.acoes.push({ quem, tipo: info.tipo, em, seq }); if (R.acoes.length > 32) R.acoes.shift(); }
    return out;
  }
  if (par) {
    let i = -1;
    for (let k = R.acoes.length - 1; k >= 0 && i < 0; k--) { const a = R.acoes[k]; if (a.quem === quem && a.tipo === par && em - a.em <= P.PAR_JANELA) i = k; }
    if (i >= 0) { info.parDe = R.acoes[i].seq; if (umPraUm) R.acoes.splice(i, 1); marcarFundo(R, seq); }
    else if (fonteDeclara(p) && (ls.some((l) => eEco(l) && l.causa === seq) || info.tipo === 'push')) {
      R.pendentes.push({ seq, quem, par, em, ate: em + P.PAR_JANELA });
      // acima do teto, o mais velho sai da fila e os lances dele saem agora, na frente (antes ficavam presos no estado)
      if (R.pendentes.length > PENDENTES_MAX) soltar(p, R, R.pendentes.shift(), out, em, false);
    }
  }
  for (const l of ls) {
    if (eEco(l) && R.pendentes.some((x) => x.seq === l.causa)) { guardarEco(p, R, l, out); info.segurou = true; continue; }
    if (eEco(l) && R.fundo.includes(l.causa)) l.fundo = true;
    out.push(l);
  }
  return out;
}
function marcarFundo(R, seq) { R.fundo.push(seq); if (R.fundo.length > 64) R.fundo.shift(); }

/** As ações no retrato: quantas de cada tipo, as equipes em campo por frente, a energia, as contas, o portão e o plano. Nenhuma contagem por pessoa. */
function retratoDasAcoes(p) {
  const A = p.acoes;
  const frentes = [];
  for (const e of A.campo) {
    let f = frentes.find((x) => x.frente === e.frente);
    if (!f) frentes.push((f = { frente: e.frente, equipes: [] }));
    const { frente, causa, ...resto } = e; void frente; void causa;
    f.equipes.push(resto);
  }
  const energia = A.energia ? { ...A.energia } : null;
  if (energia && p.publica) { if (energia.janela != null) energia.janela = faixaDaMana(energia.janela); if (energia.semanal != null) energia.semanal = faixaDaMana(energia.semanal); }
  // versão 4, versão pública: nenhum código livre (frente, equipe, conta, id do plano); as equipes em campo por rota
  if (p.publica && VERSOES[p.versao].PUBLICA_SEM_CODIGO) {
    const porRota = { cima: 0, meio: 0, baixo: 0 };
    for (const e of A.campo) { const r = e.frente != null && Object.prototype.hasOwnProperty.call(p.rotaDe, e.frente) ? p.rotaDe[e.frente] : null; if (r != null) porRota[ROTAS[r]]++; }
    if (energia) delete energia.conta;
    return { vistos: Object.fromEntries(TIPOS_ACAO.filter((t) => A.vistos[t]).map((t) => [t, A.vistos[t]])), emCampo: A.campo.length, porRota,
      energia, contas: A.contas ? { trocas: A.contas.trocas } : null, portao: A.portao, plano: A.plano ? { passos: A.plano.passos, aceso: A.plano.aceso } : null };
  }
  return {
    vistos: Object.fromEntries(TIPOS_ACAO.filter((t) => A.vistos[t]).map((t) => [t, A.vistos[t]])),
    emCampo: A.campo.length, frentes,
    energia, contas: A.contas ? { atual: A.contas.atual, trocas: A.contas.trocas, vistas: [...A.contas.vistas] } : null,
    portao: A.portao, plano: A.plano ? { ...A.plano } : null,
  };
}

// ---------------- versão 4: o minuto do time ----------------
// O teto de 6 lances por minuto vale para o time inteiro. Os lances de jogo (onda, tropa, torre, cerco, Guardião,
// habilidade…) saem sempre na hora: nenhum fato de jogo some. A presença (trabalhar fora da cova, descansar), a
// troca de classe e a sequência que fecha esperam o fim do minuto: saem juntadas por tipo (vários heróis num lance
// só, com `n` e a lista), e só no espaço que sobra dos 6. Quem decide é o relógio da partida (a virada do minuto),
// nunca a cadência de quem chama `avancar`: a mesma gravação dá os mesmos lances em qualquer cadência.
const MINUTO = 60_000;
// (conserto da rodada 8: o trabalho de quem volta a agir, modo `acao`, não espera o fim do minuto: sai logo depois da ação, e
// nunca é cortado; quem volta a agir não volta calado, nem com o minuto cheio)
const NO_FIM = (l) => l.tipo === 'heroi_descansa' || l.tipo === 'classe' || (l.tipo === 'heroi_trabalha' && l.modo !== 'guardiao' && l.modo !== 'acao') || (l.tipo === 'sequencia' && l.fase === 'fecha');
const JUNTA_NO_FIM = ['heroi_descansa', 'heroi_trabalha'];
const ORDEM_NO_FIM = ['classe', 'sequencia', 'heroi_descansa', 'heroi_trabalha']; // sem espaço, cai primeiro o fim da lista

// versão 4 (conserto da rodada 7): as ações que, com o minuto cheio, esperam o fim dele e saem juntas por tipo. Ficam de
// fora (sempre na hora) as que decidem ou mudam o mapa: a ordem e a reação do dono, o júri, o portão, a troca de conta e a carta
export const ACOES_JUNTAVEIS = Object.freeze(['captura', 'medida', 'teste', 'envio_git', 'energia', 'recado', 'convocacao', 'equipe_volta', 'plano', 'entrega']);
export const MOTIVO_JUNTA = 'ação: sai junta no fim do minuto';
const SOMA_JUNTA = { teste: ['passou', 'falhou'], envio_git: ['commits'] };
const novaMesa = (P) => ({ m: null, n: 0, fila: [], ...(P.ACAO_JUNTA ? { acoes: [] } : {}) });

function mesaDoMinuto(p, ls, info = null) {
  const P = VERSOES[p.versao];
  const M = p.minuto || (p.minuto = novaMesa(P));
  const out = [];
  // o minuto novo começa com o que já se gastou nele (o efeito de quem assiste que chegou adiantado)
  const abrir = (m) => { M.m = m; M.n = 0; delete M.cova; if (M.adiante && M.adiante.m <= m) { if (M.adiante.m === m) M.n = M.adiante.n; delete M.adiante; } };
  // conserto da rodada 8: a ação que esperava o fim do minuto e casa agora com o evento de trabalho do mesmo fato sai antes dele
  // (o lance do jogo vai ao fundo logo depois dela, e nunca antes da ação que o conta)
  const iPar = info && info.parDe != null && M.acoes ? M.acoes.findIndex((a) => a.causa === info.parDe) : -1;
  if (iPar >= 0) { out.push(M.acoes.splice(iPar, 1)[0]); M.n++; }
  for (const l of ls) {
    const m = Math.floor(l.em / MINUTO);
    if (M.m == null) abrir(m);
    else if (m > M.m) { fecharMinuto(p, out); abrir(m); }
    // versão 4 (conserto): o fim da partida não corta ação: as que esperavam o fim do minuto saem antes do Núcleo cair
    if (M.acoes && M.acoes.length && (l.tipo === 'nucleo_cai' || l.tipo === 'partida_fim')) { for (const a of juntarAcoes(M.acoes, l.em)) { out.push(a); M.n++; } M.acoes = []; }
    // e a volta da equipe que esperava sai antes do fecho do júri que a julga (a cena: a equipe volta, depois o júri)
    if (M.acoes && M.acoes.length && l.tipo === 'acao' && l.acao === 'juri' && l.fase === 'fecha' && M.acoes.some((a) => a.acao === 'equipe_volta')) {
      for (const a of juntarAcoes(M.acoes.filter((x) => x.acao === 'equipe_volta'), l.em)) { out.push(a); M.n++; }
      M.acoes = M.acoes.filter((x) => x.acao !== 'equipe_volta');
    }
    // versão 4 (conserto): a ação que chega com o minuto já cheio (6 lances) espera o fim dele e sai junto com as do mesmo
    // tipo, num lance só (nunca é cortada); a primeira vez de cada tipo e as que decidem saem sempre na hora. Conserto da
    // rodada 8: a que traz outro lance consigo (`info.comLance`: o do jogo que ela leva ao fundo, a presença de quem age, a
    // pedra que esperava trabalho) também sai na hora, para que a causa venha antes do que ela causa
    const comLance = info && info.comLance && l.causa === info.seq;
    if (P.ACAO_JUNTA && l.tipo === 'acao' && !l.primeira && !comLance && ACOES_JUNTAVEIS.includes(l.acao) && M.n >= P.MINUTO_DO_TIME) { M.acoes.push(l); continue; }
    // quem foi à cova do Guardião neste minuto não "trabalha na rota" no mesmo minuto (o mesmo evento dava os dois); o
    // trabalho de quem volta a agir (modo `acao`) é de outro fato, a ação, e sai
    if (l.tipo === 'heroi_trabalha' && l.modo === 'guardiao') { (M.cova ||= []).push(l.heroi); M.fila = M.fila.filter((x) => !(x.tipo === 'heroi_trabalha' && x.heroi === l.heroi)); }
    else if (l.tipo === 'heroi_trabalha' && l.modo !== 'acao' && M.cova && M.cova.includes(l.heroi)) continue;
    if (NO_FIM(l)) { M.fila.push(l); continue; }
    // o mesmo item ganho por vários heróis no mesmo instante (a lanterna de quem estava na cova): um lance só
    if (P.ITEM_JUNTO && l.tipo === 'item') {
      const a = out.find((x) => x.tipo === 'item' && x.em === l.em && x.item === l.item);
      if (a) {
        if (!a.herois) { a.herois = [a.heroi]; a.causas = [a.causa]; }
        if (!a.herois.includes(l.heroi)) { a.herois.push(l.heroi); a.causas.push(l.causa); }
        a.n = a.herois.length;
        continue;
      }
    }
    out.push(l); M.n++;
  }
  // o relógio já passou do minuto: a presença dele sai agora (a partida encerrada não tem fim de minuto)
  if (!p.fim && M.m != null && (M.fila.length || (M.acoes && M.acoes.length)) && Math.floor(p.agora / MINUTO) > M.m) fecharMinuto(p, out);
  return out;
}

/**
 * Versão 4 (conserto): as ações que esperaram o fim do minuto, um lance por tipo, na ordem em que apareceram: com `n`, as
 * `causas` e só os campos iguais em todas (as contagens do teste e do envio somam); uma só sai como era. Nunca cortadas.
 * Conserto da rodada 8: o envio soma só os commits dos envios que deram certo e diz quantos falharam (`falharam`); a captura
 * de fases diferentes diz quantas em cada fase (`fases`): a frase da junta diz o que aconteceu, e não o contrário.
 */
function juntarAcoes(ls, em) {
  return [...new Set(ls.map((l) => l.acao))].map((tipo) => {
    const g = ls.filter((l) => l.acao === tipo);
    if (g.length === 1) return { ...g[0], em, junto: true };
    const iguais = {};
    for (const [k, v] of Object.entries(g[0])) if (!['tipo', 'em', 'causa', 'acao'].includes(k) && g.every((x) => JSON.stringify(x[k]) === JSON.stringify(v))) iguais[k] = v;
    const somam = tipo === 'envio_git' ? g.filter((x) => x.ok !== false) : g;
    for (const k of SOMA_JUNTA[tipo] || []) { delete iguais[k]; if (somam.some((x) => typeof x[k] === 'number')) iguais[k] = somam.reduce((s, x) => s + (typeof x[k] === 'number' ? x[k] : 0), 0); }
    if (tipo === 'envio_git' && !('ok' in iguais)) iguais.falharam = g.length - somam.length;
    if (tipo === 'captura' && !('fase' in iguais)) iguais.fases = Object.fromEntries(['fila', 'tira', 'pronta'].map((f) => [f, g.filter((x) => x.fase === f).length]).filter(([, k]) => k));
    return { tipo: 'acao', em, causa: g[0].causa, acao: tipo, ...iguais, n: g.length, causas: g.map((x) => x.causa), junto: true };
  });
}

function fecharMinuto(p, out) {
  const P = VERSOES[p.versao], M = p.minuto;
  const fim = M.m * MINUTO + MINUTO - 1; // o último milissegundo do minuto
  // versão 4 (conserto): primeiro as ações que esperaram o fim do minuto (elas são a história; nunca cortadas)
  if (M.acoes && M.acoes.length) { for (const a of juntarAcoes(M.acoes, fim)) { out.push(a); M.n++; } M.acoes = []; }
  if (!M.fila.length) return;
  const sai = [];
  for (const tipo of ORDEM_NO_FIM) {
    const deste = M.fila.filter((l) => l.tipo === tipo);
    if (!deste.length) continue;
    if (!JUNTA_NO_FIM.includes(tipo)) { for (const l of deste) sai.push({ ...l, em: fim }); continue; }
    // um lance por tipo: o último de cada herói (a rota e o modo de agora), na ordem em que apareceram
    const ult = new Map();
    for (const l of deste) { ult.delete(l.heroi); ult.set(l.heroi, l); }
    const herois = [...ult.keys()], primeiro = ult.get(herois[0]);
    sai.push({ ...primeiro, em: fim, ...(herois.length > 1 ? { herois, n: herois.length, causas: herois.map((q) => ult.get(q).causa) } : {}) });
  }
  // conserto da rodada 8: nenhuma vaga fica guardada para o eco que ainda espera a ação par. Ele sai com a hora em que sai
  // (sem atraso) e conta no minuto em que sai; a vaga guardada dependia de o eco já ter saído ou não quando o minuto fechava,
  // e isso, da cadência de quem chama o relógio
  let vaga = Math.max(0, P.MINUTO_DO_TIME - M.n);
  for (const l of sai) { if (vaga <= 0) break; out.push(l); vaga--; M.n++; }
  M.fila = [];
}

/** O efeito de quem assiste ocupa espaço no minuto dele (o de agora ou um adiante), sem abrir nem fechar minuto. */
function contarEfeito(p, ls) {
  const M = p.minuto || (p.minuto = novaMesa(VERSOES[p.versao]));
  for (const l of ls) {
    const m = Math.floor(l.em / MINUTO);
    if (M.m != null && m === M.m) M.n++;
    else if (M.m == null || m > M.m) { if (!M.adiante || M.adiante.m !== m) M.adiante = { m, n: 0 }; M.adiante.n++; }
  }
}

/** A presença na fila que o estado de agora desmente não sai: quem descansava e voltou, quem trabalhava e saiu. */
function reconciliar(p) {
  const M = p.minuto;
  if (!M || !M.fila.length) return;
  M.fila = M.fila.filter((l) => {
    const h = l.heroi != null ? p.herois[l.heroi] : null;
    if (!h) return true;
    if (l.tipo === 'heroi_descansa') return h.estado === 'descansa';
    if (l.tipo === 'heroi_trabalha') return h.estado === 'trabalha';
    return true;
  });
}

// ---------------- relógio da empresa ----------------
const horaLocal = (p, t) => (((t + p.fuso * 60_000) % DIA_MS) + DIA_MS) % DIA_MS;
function eDia(p, t) { const P = VERSOES[p.versao]; const h = horaLocal(p, t) / 3600_000; return h >= P.DIA_DE && h < P.DIA_ATE; }
function proximaVirada(p, t) {
  const P = VERSOES[p.versao];
  const h = horaLocal(p, t), base = t - h;
  const viradas = [P.DIA_DE, P.DIA_ATE, P.DIA_DE + 24].map((x) => base + x * 3600_000).filter((x) => x > t);
  return Math.min(...viradas);
}
function mudaDia(p, out) {
  const d = eDia(p, p.agora);
  if (p.dia === d) return;
  const inicio = p.dia == null && VERSOES[p.versao].RELOGIO_INICIO;
  p.dia = d;
  out.push({ tipo: d ? 'dia' : 'noite', em: p.agora, causa: 'relogio', ...(inicio ? { inicio: true } : {}) });
}

/** Confere se um tipo de lance é do vocabulário (para o teste e para quem escuta). */
export const lanceConhecido = (t) => LANCES.includes(t) || LANCES_V4.includes(t);
