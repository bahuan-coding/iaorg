// O motor de regras da partida: eventos de trabalho entram, lances saem. Puro: sem Three.js, sem navegador,
// sem Math.random e sem relógio escondido (o tempo é sempre o `em` do envelope ou o `agora` de quem chama).
// A tabela pública está em ./regras.js; este arquivo só a cumpre.
//
// Forma da partida: um objeto JSON simples (sem Map, sem Set, sem função), para que a gravação, a reprise e a
// comparação byte a byte funcionem com JSON.stringify.
import { VERSOES, VERSAO_REGRAS, ITENS, LANCES } from './regras.js';
import { arquetipoDe, normalizarTipo, TIPOS } from '../../arquetipos.js';
import { eAcao, validarAcao, codigoDeAcao, mediana, resultadoDoJuri, MOTIVOS_ACAO, TIPOS_ACAO } from './acoes.js';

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
  if (apelidos) p.apelidos = apelidos;
  const time = timeDe(config.time);
  if (time) p.time = time;
  for (const [i, q] of (Array.isArray(config.projetos) ? config.projetos : []).entries()) if (i < 64 && codigo(q, PORTA.PROJETO)) rotaDoProjeto(p, codigo(q, PORTA.PROJETO));
  for (const h of (Array.isArray(config.herois) ? config.herois : []).slice(0, 200)) {
    const q = h && codigo(h.quem, PORTA.QUEM);
    if (q && !(apelidos && Object.prototype.hasOwnProperty.call(apelidos, q))) heroiNovo(p, q, h); // o apelido nunca é herói à parte
  }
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
  // o efeito de quem assiste (aplauso, marca) não é fato e não mexe no relógio: sai na hora e só ocupa espaço no minuto
  if (info.efeito) { contarEfeito(p, saida); return saida; }
  // versão 4: o minuto do time. Os lances de tempo passam primeiro (o relógio andou até `em`); depois a presença que
  // o evento desfez sai da fila (o herói voltou, foi à praça, saiu); por último, os lances do próprio evento.
  const out = mesaDoMinuto(p, saida.slice(0, info.nTempo));
  reconciliar(p);
  for (const l of mesaDoMinuto(p, saida.slice(info.nTempo))) out.push(l);
  if (saida.absorvido) out.absorvido = saida.absorvido;
  else if (saida.length > info.nTempo && !out.some((l) => l.causa === info.seq)) out.absorvido = 'presença: sai no fim do minuto';
  return out;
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
    // o apelido (outro código da mesma pessoa, informado na configuração) é o próprio herói
    if (quem && p.apelidos && Object.prototype.hasOwnProperty.call(p.apelidos, quem)) quem = p.apelidos[quem];
    // as nossas ações: cada campo conferido (número na faixa, opção da lista, código opaco); texto livre, campo que o
    // tipo não tem e rajada absurda recusam o envelope inteiro, antes de qualquer mudança
    let acao = null;
    if (ev && eAcao(tipo, ev)) {
      if (quem && !codigoDeAcao(quem)) { saida.absorvido = MOTIVOS_ACAO.quem; return saida; }
      const v = validarAcao(tipo, ev);
      if (!v.ok) { saida.absorvido = v.motivo; if (v.campo) saida.campo = v.campo; return saida; }
      if (rajadaDeAcoes(p, tipo, Math.max(p.agora, emBruto))) { saida.absorvido = MOTIVOS_ACAO.rajada; return saida; }
      acao = v.campos;
    }
    // ---- o envelope vale: o relógio anda e o fato entra ----
    p.ultimoSeq = seq;
    const em = Math.max(p.agora, emBruto);
    for (const l of avancarBruto(p, em)) saida.push(l);
    info.nTempo = saida.length; info.seq = seq;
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
  return p && VERSOES[p.versao] && VERSOES[p.versao].MINUTO_DO_TIME ? mesaDoMinuto(p, out) : out;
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
      adversarias: p.falhas.filter((f) => f.rota === ir).map((f) => ({ id: f.id, motivo: f.motivo, forca: f.forca, pos: r4(f.pos), estado: f.estado })),
      cerco: { ondas: p.cerco[ir].ondas, tropas: p.cerco[ir].tropas, commits: p.cerco[ir].commits, fase: p.cerco[ir].fase },
      pressao: p.pressao[ir],
    })),
    quedasNaFila: p.quedas.filter((q) => !q.nucleo).length,
    torres: p.torres.map((t) => ({ id: t.id, lado: t.lado, rota: t.rota >= 0 ? ROTAS[t.rota] : 'nucleo', tier: t.tier, vida: r4(t.vida), caida: t.caida, proxima: proximaACair(p)?.id === t.id })),
    nucleos: { nos: { caido: p.nucleo.nos.caido }, eles: { caido: p.nucleo.eles.caido } }, // o nosso nunca cai: o teste de propriedade confere
    herois: p.ordemHerois.map((q) => {
      const h = p.herois[q];
      return { id: h.id, agente: h.agente, classe: h.classe, nivel: h.nivel, estado: h.estado, rota: ROTAS[h.rota], modo: h.modo,
        invocacoes: h.invocacoes, aura: h.rajada.aberta, sequencia: h.seq.aberta, itens: [...h.itens], conjunto: [...h.conjunto],
        // o elenco real (só o que a configuração deu): a ficha do herói mostra a classe; a frase diz o nome
        ...(h.nome ? { nome: h.nome } : {}), ...(h.tipo ? { tipo: h.tipo } : {}), ...(h.papel ? { papel: h.papel } : {}), ...(h.epiteto ? { epiteto: h.epiteto } : {}) };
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
  if (tipo === 'incidente' || tipo === 'auditoria') return guardiao(p, tipo, ev, seq, em, out);
  if (tipo === 'mana') return mana(p, ev, seq, em, out);
  if (tipo === 'pausa') return pausa(p, ev.fase === 'abre', seq, em, out, 'aviso');
  if (tipo === 'objetivo') return objetivo(p, ev, seq, em, out, quem);
  if (tipo === 'desfeito' && ev.alvo === 'publicacao') { L({ tipo: 'mensageiro', ok: false, volta: true }); return null; }

  // ---- eventos de um herói ----
  if (!quem) return 'evento sem herói';
  const conhecido = tipo === 'sessao_inicio' || tipo === 'sessao_fim' || tipo === 'ativo' || tipo === 'ocioso' || FREQUENTES.includes(tipo)
    || ['pedido', 'agente', 'teste', 'commit', 'push', 'pr', 'tarefa_concluida', 'tarefa_bloqueada', 'tarefa_destravada', 'reuniao', 'gesto', 'nivel', 'chamado', 'desfeito'].includes(tipo);
  if (!conhecido) return 'tipo desconhecido';
  const novo = !p.herois[quem];
  if (novo && tipo === 'sessao_fim') return 'sessao_fim de quem nunca entrou';
  if (novo && (tipo === 'gesto' || tipo === 'chamado')) return 'gesto de quem não está na partida';
  const h = heroiNovo(p, quem, { agente: !!ev.agente });
  if (novo && ev.agente) h.agente = true;
  if (tipo === 'nivel') {
    const n = limita(Math.floor(num(ev.nivel, 0)), 1, 60);
    if (n <= h.nivel) return 'nível não sobe';
    h.nivel = n; L({ tipo: 'nivel', heroi: h.id, nivel: n }); return null;
  }
  if (tipo === 'gesto') { if (!GESTOS.includes(ev.gesto)) return 'gesto desconhecido'; L({ tipo: 'gesto', heroi: h.id, gesto: ev.gesto }); return null; }
  if (tipo === 'chamado') { L({ tipo: 'chamado', heroi: h.id }); return null; }
  if (tipo === 'sessao_fim') {
    if (h.estado === 'fora') return 'já fora';
    sair(p, h, seq, em, out); return null;
  }
  // qualquer outro evento do herói é presença: renova a contagem do descanso
  h.ultimo = em; h.causaUltimo = seq;
  if (rota != null) h.rota = rota;
  const r = rota ?? h.rota;
  if (h.estado === 'fora') { h.estado = 'trabalha'; h.modo = null; h.ultimoTrabalha = em; L({ tipo: 'heroi_entra', heroi: h.id, classe: h.classe, nivel: h.nivel, agente: h.agente, rota: ROTAS[r] }); }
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
      if (h.estado === 'reuniao') return 'já na praça';
      h.estado = 'reuniao'; L({ tipo: 'reuniao', heroi: h.id }); return null;
    case 'pedido': return pedido(p, h, ev, r, seq, em, out);
    case 'agente': {
      const n = limita(Math.floor(num(ev.paralelo, 1)), 1, 12);
      h.invocacoes = n; volta(h); L({ tipo: 'invocacao', heroi: h.id, n }); return null;
    }
    case 'teste':
      volta(h);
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

function sair(p, h, seq, em, out) {
  h.estado = 'fora'; h.modo = null; h.pedidoAberto = null;
  if (h.invocacoes > 0) { h.invocacoes = 0; out.push({ tipo: 'invocacao', em, causa: seq, heroi: h.id, n: 0 }); }
  if (h.rajada.aberta) { h.rajada.aberta = false; out.push({ tipo: 'sequencia', em, causa: seq, heroi: h.id, de: 'pedidos', n: h.rajada.n, fase: 'fecha' }); h.rajada.n = 0; }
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
  out.push({ tipo: escala === 'epica' ? 'suprema' : 'habilidade', em, causa: seq, heroi: h.id, familia, escala, energia });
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
    if (id !== h.classe) { h.classe = id; out.push({ tipo: 'classe', em, causa: seq, heroi: h.id, classe: id }); }
  }
}

function push(p, h, r, seq, em, out, ev = {}) {
  volta(h);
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
  out.push({ tipo: 'torre_dano', em, causa: seq, torre: t.id, rota: rotaDaTorre(t), lado: 'eles', vida: t.vida });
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
    fecharTravessias(p, out, true); // a travessia que ainda esperava a janela sai antes do fim
    p.nucleo.eles.caido = true;
    out.push({ tipo: 'nucleo_cai', em, causa: q.causa, lado: 'eles', fim: 'vitoria' });
    p.fim = 'vitoria';
    out.push({ tipo: 'partida_fim', em, causa: q.causa, resultado: 'vitoria' });
    return;
  }
  const t = q.juri ? torreDoJuri(p, q.rota) : proximaACair(p);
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
    if (!p.fila.includes(id)) p.fila.push(id);
    return 'objetivo novo na fila';
  }
  if (ev.fim === 'tregua') {
    p.fim = 'tregua';
    out.push({ tipo: 'partida_fim', em, causa: seq, resultado: 'tregua' });
    return null;
  }
  const antes = out.length;
  if (ev.marcos != null) O.marcos = limita(Math.floor(num(ev.marcos, O.marcos)), 0, 99);
  if (ev.cumpridos != null) O.cumpridos = limita(Math.floor(num(ev.cumpridos, O.cumpridos)), O.cumpridos, O.marcos || 99);
  if (ev.progresso != null) O.progresso = limita(num(ev.progresso, O.progresso), O.progresso, 1);
  const h = quem && p.herois[quem] ? p.herois[quem] : null;
  const fila = p.quedas.length;
  if (ev.fim === 'vitoria' || (O.progresso >= 1 && !P.MARCO_INFORMADO)) vitoria(p, seq, em, out);
  else derrubar(p, seq, em, out, h);
  if (out.length > antes) return null;
  if (p.quedas.length > fila) return 'a queda entra na contagem do marco';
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
    out.push({ tipo: 'guardiao_vencido', em, causa: seq, cova: i === 0 ? 'nos' : 'eles', motivo: g.motivo, herois: naArena.length });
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
function fecharTravessias(p, out, tudo) {
  if (!p.travessias) return;
  const P = VERSOES[p.versao];
  for (const k of Object.keys(p.travessias).sort()) {
    const g = p.travessias[k];
    const falta = p.ondas.some((o) => o.aCruzar && o.rota === g.rota && o.heroi === g.heroi && o.cruzaCausa === g.causa)
      || Object.values(p.formando).some((f) => f.aCruzar && f.rota === g.rota && f.heroi === g.heroi && f.cruzaCausa === g.causa);
    if (!tudo && falta && p.agora < g.primeira + P.JANELA_TRAVESSIA) continue;
    delete p.travessias[k];
    p.placar.cruzaram += g.commits;
    out.push({ tipo: 'onda_cruza', em: g.ultima, causa: g.causa, heroi: g.heroi, rota: ROTAS[g.rota], ondas: g.ondas, commits: g.commits, onda: g.onda, ...(g.deduzido ? { deduzido: true } : {}) });
    const h = p.herois[g.heroi];
    if (h) darItem(p, h, 'estandarte-da-travessia', g.causa, g.ultima, out);
  }
  if (!Object.keys(p.travessias).length) delete p.travessias;
}

function alvoDaOnda(p, o) {
  const P = VERSOES[p.versao];
  if (!o.cruzou) return P.ESPERA_RIO;
  const t = p.torres.filter((x) => x.rota === o.rota && !x.caida).sort((a, b) => a.tier - b.tier)[0];
  return (t ? P.TORRES_ELES[t.tier] : P.NUCLEO_ELES) - P.FOLGA;
}
const frenteAdv = (p, r) => p.falhas.filter((f) => f.rota === r).reduce((m, f) => Math.min(m, f.pos), Infinity);
const frenteNossa = (p, r) => p.ondas.filter((o) => o.rota === r).reduce((m, o) => Math.max(m, o.pos), -Infinity);

function algoSeMove(p) {
  const P = VERSOES[p.versao];
  for (const o of p.ondas) {
    const lim = Math.min(alvoDaOnda(p, o), frenteAdv(p, o.rota) - P.FOLGA);
    if (o.pos < lim - 1e-9) return true;
    if (o.pos >= alvoDaOnda(p, o) - 1e-9 && o.cruzou) return true; // chegou ao cerco: entra no passo seguinte
  }
  for (const f of p.falhas) {
    const lim = Math.max(P.PARADA_ADV, frenteNossa(p, f.rota) + P.FOLGA);
    if (f.pos > lim + 1e-9) return true;
  }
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
    let chegou = null; // as ondas que chegam ao cerco neste passo (um lance só, na versão 2)
    const t0 = p.agora - dt * 1000; // o começo do passo: a hora exata de um ponto da rota sai da velocidade
    for (const o of ondas) {
      const alvo = alvoDaOnda(p, o);
      const lim = Math.min(alvo, adv - P.FOLGA);
      const pos0 = o.pos;
      if (o.pos < lim) o.pos = Math.min(lim, o.pos + passo);
      // versão 3: a onda volta a marchar (a torre da frente caiu): a vez que ela tinha no compasso não vale mais
      if (P.COMPASSO_EXATO && o.entraEm != null && o.pos < alvo - 1e-9) { delete o.entraEm; o.estado = 'marcha'; }
      // versão 3: o lance da travessia sai quando a onda passa o meio do rio, na hora em que passa
      if (P.CRUZA_NO_RIO && o.aCruzar && o.pos >= P.RIO - 1e-9) cruzar(p, o, Math.min(p.agora, Math.round(t0 + Math.max(0, (P.RIO - pos0) / P.VEL) * 1000)), out);
      if (!o.cruzou && o.pos >= P.ESPERA_RIO - 1e-9) o.estado = 'espera';
      else if (adv < Infinity && o.pos >= adv - P.FOLGA - 1e-6) o.estado = 'choque';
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
      if (t > h.ultimo + P.SAIDA) sair(p, h, h.causaUltimo, t, out);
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
// Direção do dono, 01/12/2026, 21h20: as mecânicas da Arena são as nossas ações. Cada ação válida vira um lance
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
  // o que não muda nada é recusado antes de contar (o portão já está assim)
  if (tipo === 'portao' && A.portao === c.estado) return MOTIVOS_ACAO.portao;
  const m = Math.floor(em / MINUTO_A);
  if (!A.minuto || A.minuto.m !== m) A.minuto = { m, n: 0, tipos: {} };
  A.minuto.n++; A.minuto.tipos[tipo] = (A.minuto.tipos[tipo] || 0) + 1;
  // a rota é só o lugar no palco: a da frente (ou a do projeto do envelope), sem mexer na rota dos projetos
  const rota = rotaDaFrente(p, A, c.frente != null ? c.frente : env.projeto != null && env.projeto !== '' ? curto(env.projeto) : null);
  const l = { tipo: 'acao', em, causa: seq, acao: tipo, ...(env.quem ? { quem: env.quem } : {}) };
  for (const [k, v] of Object.entries(c)) l[k] = Array.isArray(v) ? [...v] : v;
  // a energia na versão pública vai em faixas (como a mana): a fração fica por dentro
  if (tipo === 'energia' && p.publica) { if (l.janela != null) l.janela = faixaDaMana(l.janela); if (l.semanal != null) l.semanal = faixaDaMana(l.semanal); }
  if (rota != null) l.rota = ROTAS[rota];
  if (!A.vistos[tipo]) l.primeira = true; // a primeira vez de cada tipo: o texto explica o que a empresa está fazendo
  A.vistos[tipo] = (A.vistos[tipo] || 0) + 1;
  out.push(l);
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
      if (c.fase === 'abre') A.plano = { ...(c.id ? { id: c.id } : {}), passos: c.passos ?? null, aceso: 0, desde: em };
      else if (c.fase === 'passo') A.plano = { ...(A.plano || { passos: null, desde: em }), aceso: c.passo ?? ((A.plano && A.plano.aceso) || 0) + 1 };
      else A.plano = null;
      break;
    case 'juri': {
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
    default: break;
  }
  return null;
}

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
const NO_FIM = (l) => l.tipo === 'heroi_descansa' || l.tipo === 'classe' || (l.tipo === 'heroi_trabalha' && l.modo !== 'guardiao') || (l.tipo === 'sequencia' && l.fase === 'fecha');
const JUNTA_NO_FIM = ['heroi_descansa', 'heroi_trabalha'];
const ORDEM_NO_FIM = ['classe', 'sequencia', 'heroi_descansa', 'heroi_trabalha']; // sem espaço, cai primeiro o fim da lista

function mesaDoMinuto(p, ls) {
  const P = VERSOES[p.versao];
  const M = p.minuto || (p.minuto = { m: null, n: 0, fila: [] });
  const out = [];
  // o minuto novo começa com o que já se gastou nele (o efeito de quem assiste que chegou adiantado)
  const abrir = (m) => { M.m = m; M.n = 0; delete M.cova; if (M.adiante && M.adiante.m <= m) { if (M.adiante.m === m) M.n = M.adiante.n; delete M.adiante; } };
  for (const l of ls) {
    const m = Math.floor(l.em / MINUTO);
    if (M.m == null) abrir(m);
    else if (m > M.m) { fecharMinuto(p, out); abrir(m); }
    // quem foi à cova do Guardião neste minuto não "trabalha na rota" no mesmo minuto (o mesmo evento dava os dois)
    if (l.tipo === 'heroi_trabalha' && l.modo === 'guardiao') { (M.cova ||= []).push(l.heroi); M.fila = M.fila.filter((x) => !(x.tipo === 'heroi_trabalha' && x.heroi === l.heroi)); }
    else if (l.tipo === 'heroi_trabalha' && M.cova && M.cova.includes(l.heroi)) continue;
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
  if (!p.fim && M.m != null && M.fila.length && Math.floor(p.agora / MINUTO) > M.m) fecharMinuto(p, out);
  return out;
}

function fecharMinuto(p, out) {
  const P = VERSOES[p.versao], M = p.minuto;
  if (!M.fila.length) return;
  const fim = M.m * MINUTO + MINUTO - 1; // o último milissegundo do minuto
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
  let vaga = Math.max(0, P.MINUTO_DO_TIME - M.n);
  for (const l of sai) { if (vaga <= 0) break; out.push(l); vaga--; M.n++; }
  M.fila = [];
}

/** O efeito de quem assiste ocupa espaço no minuto dele (o de agora ou um adiante), sem abrir nem fechar minuto. */
function contarEfeito(p, ls) {
  const M = p.minuto || (p.minuto = { m: null, n: 0, fila: [] });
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
export const lanceConhecido = (t) => LANCES.includes(t);
