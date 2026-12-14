// A ponte pública (AR-PUBL-014): a função do site que recebe do servidor interno o retrato e os eventos já saneados
// (server/ponte.js empurra; ninguém de fora alcança o servidor interno) e os serve para quem assiste. Desenho em
// docs/rpg/INTERFACES.md, seção 9, e docs/arena/INTERFACES.md, seção 6.
//
//   POST /api/ponte/<slug>             do publicador, com "Authorization: Bearer <PONTE_TOKEN>": { retrato?, eventos: [{ em, msg }] }
//                                      → { ok: true, seq, aplausos: n } (os aplausos que chegaram desde o último envio)
//   GET  /api/vitrine/<slug>           o último retrato, com { transporte: 'consulta', seq, retratoEm, intervalo }
//   GET  /api/vitrine/<slug>/eventos?desde=<seq>   { seq, retratoEm, eventos: [{ seq, em, msg }] }, no máximo 200
//   POST /api/vitrine/<slug>/aplauso   204, ou 429 (um a cada 5 s por endereço; 120 por minuto no total)
//
// Regras: token comparado em tempo constante; corpo de até 64 KB; o formato é conferido de novo aqui, campo a campo,
// por lista do que pode (o que não está na lista recusa o envio inteiro); guarda o último retrato e os últimos 200
// eventos; responde 404 depois de 90 s sem sinal (a página cai para os melhores momentos); as leituras saem com
// cache curto na borda, então mil espectadores custam quase o mesmo que um.
//
// A trava do portão: este arquivo, como está no git, não serve nada. Ele só vira função do site quando o portão está
// aberto: a montagem (mundos/montagem/arena.mjs) copia-o para a pasta de funções que o mundos/netlify.toml aponta,
// trocando a linha da trava, a lista de endereços e o contexto da publicação. Com o portão fechado, a pasta de funções
// sai vazia. A ponte só liga numa montagem de produção, e a loja dela leva o contexto no nome: uma prévia ou um
// rascunho nunca escrevem no que a produção lê.
//
// Cada texto que a ponte aceita é de catálogo (A5 da auditoria de 03/12/2026): o nome é a classe (o título do
// arquétipo, "Aprendiz" ou "Agente de IA"), o arquétipo é igual ao do catálogo público (public/arquetipos.js), o
// rótulo da estação é o fixo do tipo (server/vitrine.js), o mundo é um da lista (public/worlds/index.js) e o título do
// objetivo é vazio ou de uma lista aprovada pelo dono (vazia até a decisão AR-PRIV-001). scripts/test-ponte.mjs
// confere que estas listas são iguais às de lá.
//
// O nível de cada pessoa e o total de aplausos não saem da empresa (decisão do dono de 05/12/2026). O formato fica,
// para a página não mudar, mas sem valor: cada agente com `nivel: null`, o retrato com `aplausos: 0`, o evento de
// aplauso com `total: 0` (o `n`, quantos chegaram naquele segundo, continua), e o evento de nível não passa. Esta é a
// última porta: um publicador que voltasse a mandar o nível ou o total teria o envio inteiro recusado.
import crypto from 'node:crypto';

const PORTAO_ABERTO_NA_MONTAGEM = false;
const SLUGS_DA_MONTAGEM = [];
const CONTEXTO_DA_MONTAGEM = '';

export const config = { path: ['/api/ponte/:slug', '/api/vitrine/:slug', '/api/vitrine/:slug/eventos', '/api/vitrine/:slug/aplauso'] };

export const LIMITES = {
  corpoMax: 64 * 1024, eventosGuardados: 200, eventosPorEnvio: 200, semSinalMs: 90_000, intervaloMs: 2500,
  aplausoPorIpMs: 5000, aplausosPorMinuto: 120, agentes: 200, ipsNaMemoria: 20_000,
};

// ---------------- o formato: lista do que pode ----------------
const SLUG = /^[a-z0-9-]{3,40}$/;
const ID_OPACO = /^v[0-9a-f]{10}$/;
const COR = /^#[0-9a-f]{6}$/i;
// O catálogo público, letra por letra (o teste da ponte confere contra public/arquetipos.js, server/vitrine.js e
// public/worlds/index.js). Texto que não é daqui não passa: nem nome de gente, nem de arquivo, nem de empresa.
export const CATALOGO = Object.freeze({
  arquetipos: [
    { id: 'arquimago', titulo: 'Arquimago', personagem: 'mage', cor: '#8f7fd0', significado: 'Traz ao mundo o que não existia. A maior parte do que faz são funcionalidades novas.' },
    { id: 'guardiao', titulo: 'Baluarte', personagem: 'knight', cor: '#4fbf8a', significado: 'Segura a linha. A maior parte do que faz é consertar o que quebrou e proteger o que funciona.' },
    { id: 'lamina', titulo: 'Lâmina', personagem: 'rogue', cor: '#e07a2f', significado: 'Entra, reorganiza por dentro e sai sem mudar o que se vê de fora. A maior parte do que faz é refatoração.' },
    { id: 'batedor', titulo: 'Batedor', personagem: 'ranger', cor: '#3db8c9', significado: 'Acha o caminho mais curto. A maior parte do que faz é deixar o sistema mais rápido e mais leve.' },
    { id: 'sentinela', titulo: 'Sentinela', personagem: 'ranger', cor: '#6aa9ff', significado: 'Vigia a fronteira. A maior parte do que faz são testes que avisam antes do problema chegar.' },
    { id: 'escriba', titulo: 'Escriba', personagem: 'rogue_hooded', cor: '#d6b370', significado: 'Guarda a memória do grupo. A maior parte do que faz é documentação, para que ninguém dependa de lembrança.' },
    { id: 'desbravador', titulo: 'Desbravador', personagem: 'barbarian', cor: '#c9684a', significado: 'Abre caminho. A maior parte do que faz é infraestrutura, dependências e limpeza, o trabalho que destrava os outros.' },
  ],
  aprendiz: { id: 'aprendiz', titulo: 'Aprendiz', personagem: null, cor: '#8f8d86', significado: 'Ainda sem histórico suficiente: a classe aparece depois dos primeiros commits.' },
  patentes: ['Veterano', 'Mestre', 'Lendário'],
  rotulos: {
    sessao_inicio: 'ligou a estação', pedido: 'recebeu um pedido', lendo: 'lendo o código', buscando: 'procurando no código',
    editando: 'escrevendo código', web: 'pesquisando', agente: 'chamou um ajudante', commit: 'fez um commit', push: 'enviou o código',
    pr: 'abriu um PR', teste: 'rodando testes', terminal: 'rodando comandos', ocioso: 'em pausa', sessao_fim: 'desligou a estação', ativo: 'trabalhando',
    gesto: 'trabalhando',
  },
  mundos: ['escritorio', 'cidadela-de-gelo', 'catedral-das-cinzas', 'arena-das-tres-rotas', 'ilhas-de-artilharia', 'salao-da-montanha', 'posto-orbital'],
});
// O título do objetivo: o que a empresa escreve para fora. Até o dono decidir o que pode sair (AR-PRIV-001), só vazio
// ou desta lista (vazia). O publicador (server/ponte.js) usa a mesma lista; o teste confere que são iguais.
export const OBJETIVOS_APROVADOS = Object.freeze([]);
const MUNDOS = new Set(CATALOGO.mundos);
const STATUS = new Set(['idle', 'thinking', 'working', 'meeting', 'presenting', 'online', 'away']);
const TIPOS_ESTACAO = new Set(['sessao_inicio', 'pedido', 'lendo', 'buscando', 'editando', 'web', 'agente', 'commit', 'push', 'pr', 'teste', 'terminal', 'ocioso', 'sessao_fim', 'ativo', 'gesto']);
const GESTOS = new Set(['comemorar', 'acenar', 'pensar', 'forjar']);
const TIPOS_COMMIT = new Set(['feat', 'fix', 'refactor', 'perf', 'test', 'docs', 'chore']);
const ESCALAS = new Set(['pequena', 'media', 'epica']);
const INTENCOES = new Set(['criar', 'consertar', 'melhorar', 'explorar', 'planejar', 'revisar', 'ensinar', 'lancar', 'conversar']);
const PERSONAGENS = new Set(['knight', 'barbarian', 'mage', 'rogue', 'rogue_hooded', 'ranger', 'skeleton_warrior', 'skeleton_rogue', 'skeleton_mage', 'skeleton_minion']);
const ACESSORIOS = new Set(['Helmet', 'HelmetVisor', 'Cape', 'Hat', 'BearHat', 'Quiver', 'Mask', 'Cloak', 'Hood']);

const objeto = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const chavesExatas = (o, lista) => objeto(o) && Object.keys(o).length === lista.length && lista.every((k) => Object.hasOwn(o, k));
const chavesDentro = (o, lista) => objeto(o) && Object.keys(o).every((k) => lista.includes(k));
const inteiro = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const numero = (v, min, max) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;

/** O arquétipo do catálogo, letra por letra (o título pode levar a patente; o do aprendiz, não). */
function arquetipoDoCatalogo(q) {
  if (!chavesExatas(q, ['id', 'titulo', 'personagem', 'cor', 'significado'])) return false;
  if (q.id === CATALOGO.aprendiz.id) return q.titulo === CATALOGO.aprendiz.titulo && q.personagem === null && q.cor === CATALOGO.aprendiz.cor && q.significado === CATALOGO.aprendiz.significado;
  const c = CATALOGO.arquetipos.find((x) => x.id === q.id);
  if (!c) return false;
  const titulos = [c.titulo, ...CATALOGO.patentes.map((p) => `${c.titulo} ${p}`)];
  return titulos.includes(q.titulo) && q.personagem === c.personagem && q.cor === c.cor && q.significado === c.significado;
}

function lookValido(l) {
  if (l === null) return true;
  if (!chavesExatas(l, ['char', 'parts', 'outfit', 'item', 'scale'])) return false;
  if (!(l.char === '' || PERSONAGENS.has(l.char))) return false;
  if (!objeto(l.parts) || Object.keys(l.parts).length > 12 || !Object.entries(l.parts).every(([k, v]) => ACESSORIOS.has(k) && typeof v === 'boolean')) return false;
  if (!(l.outfit === '' || l.outfit === 'agent' || (typeof l.outfit === 'string' && COR.test(l.outfit)))) return false;
  return ['', 'mug', 'book'].includes(l.item) && numero(l.scale, 0.85, 1.15);
}

function agenteValido(a) {
  if (!chavesExatas(a, ['id', 'nome', 'humano', 'online', 'cor', 'look', 'arquetipo', 'estacao', 'status', 'nivel'])) return false;
  if (typeof a.id !== 'string' || !ID_OPACO.test(a.id)) return false;
  if (typeof a.humano !== 'boolean' || typeof a.online !== 'boolean' || typeof a.cor !== 'string' || !COR.test(a.cor)) return false;
  if (!lookValido(a.look)) return false;
  // o nome é sempre a classe: a pessoa leva o título do arquétipo (ou "Aprendiz"); o agente de IA, "Agente de IA"
  if (a.humano) {
    if (a.arquetipo === null ? a.nome !== CATALOGO.aprendiz.titulo : !arquetipoDoCatalogo(a.arquetipo) || a.nome !== a.arquetipo.titulo) return false;
  } else if (a.arquetipo !== null || a.nome !== 'Agente de IA') return false;
  if (a.estacao !== null && !(chavesExatas(a.estacao, ['on', 'kind', 'label']) && a.estacao.on === true && TIPOS_ESTACAO.has(a.estacao.kind) && a.estacao.label === CATALOGO.rotulos[a.estacao.kind])) return false;
  // o nível não sai da empresa: só null
  return STATUS.has(a.status) && a.nivel === null;
}

/** O retrato que a ponte aceita: o de retratoPublico (server/vitrine.js) depois do corte do publicador (server/ponte.js). */
export function retratoValido(r) {
  if (!chavesExatas(r, ['empresa', 'mundo', 'agentes', 'objetivo', 'aplausos'])) return false;
  // o nome da empresa ainda não tem decisão (AR-PRIV-001): o publicador manda vazio, e a ponte só aceita vazio
  if (!chavesExatas(r.empresa, ['nome']) || r.empresa.nome !== '') return false;
  if (typeof r.mundo !== 'string' || !MUNDOS.has(r.mundo)) return false;
  if (!Array.isArray(r.agentes) || r.agentes.length > LIMITES.agentes || !r.agentes.every(agenteValido)) return false;
  if (r.objetivo !== null) {
    const o = r.objetivo;
    // o título do objetivo: vazio ou de uma lista aprovada (texto digitado por alguém da empresa não sai sem decisão)
    if (!chavesExatas(o, ['titulo', 'progresso']) || !(o.titulo === '' || OBJETIVOS_APROVADOS.includes(o.titulo)) || !numero(o.progresso, 0, 1)) return false;
  }
  // o total de aplausos não sai da empresa: só 0
  return r.aplausos === 0;
}

/** A cópia que sai para quem assiste: campo a campo, nada copiado inteiro (só depois de retratoValido). */
function copiaDoRetrato(r) {
  return {
    empresa: { nome: '' }, mundo: r.mundo, aplausos: 0,
    objetivo: r.objetivo === null ? null : { titulo: r.objetivo.titulo, progresso: r.objetivo.progresso },
    agentes: r.agentes.map((a) => ({
      id: a.id, nome: a.nome, humano: a.humano, online: a.online, cor: a.cor,
      look: a.look === null ? null : { char: a.look.char, parts: Object.fromEntries(Object.entries(a.look.parts).map(([k, v]) => [k, v === true])), outfit: a.look.outfit, item: a.look.item, scale: a.look.scale },
      arquetipo: a.arquetipo === null ? null : { id: a.arquetipo.id, titulo: a.arquetipo.titulo, personagem: a.arquetipo.personagem, cor: a.arquetipo.cor, significado: a.arquetipo.significado },
      estacao: a.estacao === null ? null : { on: true, kind: a.estacao.kind, label: a.estacao.label },
      status: a.status, nivel: null,
    })),
  };
}

/** Um evento público: só as quatro formas que eventoPublico (server/vitrine.js) produz e a ponte repassa (sem o nível). */
export function eventoValido(m) {
  if (!objeto(m) || typeof m.tipo !== 'string') return false;
  if (m.tipo === 'agente') return chavesExatas(m, ['tipo', 'id', 'status']) && typeof m.id === 'string' && ID_OPACO.test(m.id) && STATUS.has(m.status);
  // do aplauso, só o n; o total fica na empresa (0)
  if (m.tipo === 'aplauso') return chavesExatas(m, ['tipo', 'total', 'n']) && m.total === 0 && inteiro(m.n, 1, 50);
  if (m.tipo === 'evento') {
    if (!chavesExatas(m, ['tipo', 'id', 'ev']) || typeof m.id !== 'string' || !ID_OPACO.test(m.id)) return false;
    // só tarefa concluída ou bloqueada; a subida de nível não sai da empresa
    const e = m.ev;
    return chavesExatas(e, ['tipo']) && (e.tipo === 'tarefa_concluida' || e.tipo === 'tarefa_bloqueada');
  }
  if (m.tipo === 'estacao') {
    if (!chavesExatas(m, ['tipo', 'id', 'ev']) || typeof m.id !== 'string' || !ID_OPACO.test(m.id)) return false;
    const e = m.ev;
    if (!chavesDentro(e, ['tipo', 'ok', 'gesto', 'assinatura', 'paralelo', 'commit']) || !TIPOS_ESTACAO.has(e.tipo)) return false;
    if ('ok' in e && (e.tipo !== 'teste' || typeof e.ok !== 'boolean')) return false;
    if ('gesto' in e && (e.tipo !== 'gesto' || !GESTOS.has(e.gesto))) return false;
    if (e.tipo === 'gesto' && !('gesto' in e)) return false;
    if ('paralelo' in e && (e.tipo !== 'agente' || !inteiro(e.paralelo, 1, 12))) return false;
    if ('commit' in e && (e.tipo !== 'commit' || !chavesExatas(e.commit, ['tipo', 'tamanho']) || !TIPOS_COMMIT.has(e.commit.tipo) || !['p', 'm', 'g'].includes(e.commit.tamanho))) return false;
    if ('assinatura' in e) {
      // do pedido, só energia, escala, intenção e rajada; foco e runas nunca (podem sugerir o assunto)
      const a = e.assinatura;
      if (e.tipo !== 'pedido' || !chavesExatas(a, ['energia', 'escala', 'intencao', 'rajada'])) return false;
      if (!numero(a.energia, 0, 1) || !ESCALAS.has(a.escala) || !INTENCOES.has(a.intencao) || !inteiro(a.rajada, 1, 20)) return false;
    }
    return true;
  }
  return false;
}

/** O corpo de um envio do publicador. Devolve o motivo da recusa, ou null. Nunca repete o valor recusado. */
export function motivoDaRecusa(corpo, agora) {
  if (!chavesDentro(corpo, ['retrato', 'eventos'])) return 'corpo fora do formato';
  if ('retrato' in corpo && !retratoValido(corpo.retrato)) return 'retrato fora do formato';
  const ev = corpo.eventos ?? [];
  if (!Array.isArray(ev) || ev.length > LIMITES.eventosPorEnvio) return 'lista de eventos fora do formato';
  for (const e of ev) {
    if (!chavesExatas(e, ['em', 'msg']) || !inteiro(e.em, agora - 3_600_000, agora + 600_000) || !eventoValido(e.msg)) return 'evento fora do formato';
  }
  if (!('retrato' in corpo) && !ev.length) return 'envio vazio';
  return null;
}

// ---------------- armazenamento ----------------
/** O nome da loja: leva o contexto da publicação (a loja com nome vale para o site inteiro, prévias inclusas). */
export const nomeDaLoja = (contexto) => `ponte-arena-${/^[a-z0-9-]{1,30}$/.test(String(contexto || '')) ? contexto : 'sem-contexto'}`;

/** O armazenamento do site (Netlify Blobs), com escrita condicional: { ler(chave) → { valor, etag } | null, gravar(chave, valor, etag) → bool }. */
export async function armazenamentoNetlify(contexto = CONTEXTO_DA_MONTAGEM) {
  const { getStore } = await import('@netlify/blobs');
  const loja = getStore({ name: nomeDaLoja(contexto), consistency: 'strong' });
  return {
    async ler(chave) { const r = await loja.getWithMetadata(chave, { type: 'json' }); return r ? { valor: r.data, etag: r.etag } : null; },
    async gravar(chave, valor, etag) { const r = await loja.setJSON(chave, valor, etag ? { onlyIfMatch: etag } : { onlyIfNew: true }); return r.modified === true; },
  };
}

/** Lê, muda e grava com a condição da etag (dois escritores ao mesmo tempo não se apagam). Devolve o que gravou. */
async function mudar(arm, chave, fn, tentativas = 4) {
  for (let i = 0; i < tentativas; i++) {
    const atual = await arm.ler(chave);
    const novo = fn(atual ? atual.valor : null);
    if (novo === undefined) return atual ? atual.valor : null; // nada a gravar
    if (await arm.gravar(chave, novo, atual ? atual.etag : null)) return novo;
  }
  throw new Error('conflito de escrita');
}

// ---------------- respostas ----------------
const BASE = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex, nofollow' };
// leitura: o navegador não guarda; a borda guarda 2 s e serve a cópia velha por mais 2 s enquanto busca a nova
const LEITURA = { 'cache-control': 'public, max-age=0, must-revalidate', 'netlify-cdn-cache-control': 'public, durable, s-maxage=2, stale-while-revalidate=2' };
// sem sinal: a borda guarda o 404 por 5 s (quem insiste numa ponte parada não acorda a função a cada consulta)
const SEM_SINAL = { 'cache-control': 'public, max-age=0, must-revalidate', 'netlify-cdn-cache-control': 'public, s-maxage=5' };
const NADA = { 'cache-control': 'no-store' };
const json = (status, obj, extra = NADA) => new Response(JSON.stringify(obj), { status, headers: { ...BASE, 'content-type': 'application/json; charset=utf-8', ...extra } });
const vazio = (status, extra = NADA) => new Response(null, { status, headers: { ...BASE, ...extra } });

const sha = (s) => crypto.createHash('sha256').update(String(s), 'utf8').digest();
/** Compara o token em tempo constante (o resumo iguala os tamanhos: nada vaza pela demora). */
export function tokenConfere(cabecalho, token) {
  if (!token || typeof cabecalho !== 'string') return false;
  const m = /^Bearer (\S{1,512})$/.exec(cabecalho);
  return crypto.timingSafeEqual(sha(m ? m[1] : ''), sha(token)) && !!m;
}

async function lerCorpo(req, max) {
  const declarado = Number(req.headers.get('content-length'));
  if (Number.isFinite(declarado) && declarado > max) return { grande: true };
  if (!req.body) return { texto: '' };
  const leitor = req.body.getReader();
  const partes = [];
  let n = 0;
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    n += value.byteLength;
    if (n > max) { try { await leitor.cancel(); } catch { /* já fechado */ } return { grande: true }; }
    partes.push(value);
  }
  return { texto: Buffer.concat(partes.map((p) => Buffer.from(p))).toString('utf8') };
}

/**
 * Cria a ponte. Opções: armazenamento (ler/gravar), token, portaoAberto, slugs (os endereços que esta montagem
 * serve), agora() e registrar(linha) (só contagens: nunca endereço de rede nem texto de evento).
 * Devolve (req, ip) → Response.
 */
export function criarPonte({ armazenamento, token, portaoAberto, slugs, agora = Date.now, registrar = () => {} }) {
  const permitidos = new Set((slugs || []).filter((s) => SLUG.test(s)));
  const sal = crypto.randomBytes(16); // o endereço de quem aplaude vira um resumo com sal desta instância, só em memória
  const ultimoAplauso = new Map();
  let limpouEm = 0;
  // A marca de quem aplaudiu só vale os 5 s do limite: passado isso, sai da memória na próxima chamada (no máximo uma
  // varredura por segundo). É o que a página de privacidade promete: "some em segundos".
  const limpar = (t) => {
    if (!ultimoAplauso.size || t - limpouEm < 1000) return;
    limpouEm = t;
    for (const [k, v] of ultimoAplauso) if (t - v >= LIMITES.aplausoPorIpMs) ultimoAplauso.delete(k);
  };
  let armP = null;
  const arm = () => (armP ||= Promise.resolve(typeof armazenamento === 'function' ? armazenamento() : armazenamento));

  const vivo = (est, t) => !!est && Number.isInteger(est.ultimoSinal) && t - est.ultimoSinal <= LIMITES.semSinalMs && !!est.retrato;

  const ponte = async function ponte(req, ip = '') {
    const t = agora();
    limpar(t);
    const url = new URL(req.url, 'http://ponte.local');
    const m = /^\/api\/(ponte|vitrine)\/([^/]+)(?:\/(eventos|aplauso))?\/?$/.exec(url.pathname);
    // a trava do portão e os endereços desta montagem: fora disso, nada existe (nem o armazenamento é tocado)
    if (portaoAberto !== true || !m || !SLUG.test(m[2]) || !permitidos.has(m[2]) || (m[1] === 'ponte' && m[3])) return vazio(404);
    const [, rota, slug, sub] = m;
    const chave = `estado/${slug}`;

    // ---------- o publicador ----------
    if (rota === 'ponte') {
      if (!token) return vazio(404); // sem o token configurado na hospedagem, a ponte está desligada
      if (req.method !== 'POST') return vazio(405, { ...NADA, allow: 'POST' });
      if (!tokenConfere(req.headers.get('authorization'), token)) { registrar('envio recusado: token'); return json(401, { erro: 'token' }); }
      if (!/^application\/json(;|$)/i.test(req.headers.get('content-type') || '')) return json(415, { erro: 'envie em JSON' });
      const c = await lerCorpo(req, LIMITES.corpoMax);
      if (c.grande) { registrar('envio recusado: corpo grande'); return json(413, { erro: 'corpo acima de 64 KB' }); }
      let corpo;
      try { corpo = JSON.parse(c.texto); } catch { return json(400, { erro: 'JSON inválido' }); }
      const motivo = motivoDaRecusa(corpo, t);
      if (motivo) { registrar(`envio recusado: ${motivo}`); return json(400, { erro: motivo }); }
      const a = await arm();
      const est = await mudar(a, chave, (antes) => {
        const e = antes && typeof antes === 'object' ? { ...antes } : { v: 1, seq: 0, eventos: [], retrato: null, retratoEm: 0, ultimoSinal: 0 };
        e.eventos = Array.isArray(e.eventos) ? [...e.eventos] : [];
        for (const ev of corpo.eventos || []) e.eventos.push({ seq: ++e.seq, em: ev.em, msg: ev.msg });
        if (e.eventos.length > LIMITES.eventosGuardados) e.eventos = e.eventos.slice(-LIMITES.eventosGuardados);
        if (corpo.retrato) { e.retrato = corpo.retrato; e.retratoEm = t; }
        e.ultimoSinal = t;
        return e;
      });
      // os aplausos que chegaram desde o último envio vão de volta ao servidor interno (receberAplausos)
      let aplausos = 0;
      await mudar(a, `aplausos/${slug}`, (antes) => {
        aplausos = antes && Number.isInteger(antes.pendentes) ? antes.pendentes : 0;
        return aplausos ? { ...antes, pendentes: 0 } : undefined;
      });
      registrar(`envio: ${(corpo.eventos || []).length} eventos${corpo.retrato ? ' e o retrato' : ''}`);
      return json(200, { ok: true, seq: est.seq, aplausos });
    }

    // ---------- quem assiste ----------
    if (sub === 'aplauso') {
      if (req.method !== 'POST') return vazio(405, { ...NADA, allow: 'POST' });
      // o limite por endereço vem antes de qualquer leitura da loja: o aplauso recusado não custa nada lá
      const quem = crypto.createHmac('sha256', sal).update(String(ip || 'sem-endereco')).digest('base64url').slice(0, 16);
      const antes = ultimoAplauso.get(quem);
      if (antes != null && t - antes < LIMITES.aplausoPorIpMs) return vazio(429, { ...NADA, 'retry-after': String(Math.ceil((LIMITES.aplausoPorIpMs - (t - antes)) / 1000)) });
      if (antes == null && ultimoAplauso.size >= LIMITES.ipsNaMemoria) {
        for (const [k, v] of ultimoAplauso) if (t - v >= LIMITES.aplausoPorIpMs) ultimoAplauso.delete(k);
        if (ultimoAplauso.size >= LIMITES.ipsNaMemoria) return vazio(429, { ...NADA, 'retry-after': '5' });
      }
      const a = await arm();
      const est = (await a.ler(chave))?.valor;
      if (!vivo(est, t)) return vazio(404);
      let entrou = false;
      await mudar(a, `aplausos/${slug}`, (ap) => {
        const x = ap && typeof ap === 'object' ? { ...ap } : { pendentes: 0, janelaAte: 0, naJanela: 0 };
        if (!(x.janelaAte > t)) { x.janelaAte = t + 60_000; x.naJanela = 0; }
        if (x.naJanela >= LIMITES.aplausosPorMinuto) { entrou = false; return undefined; }
        x.naJanela++; x.pendentes = (Number.isInteger(x.pendentes) ? x.pendentes : 0) + 1; entrou = true;
        return x;
      });
      if (!entrou) return vazio(429, { ...NADA, 'retry-after': '60' });
      ultimoAplauso.set(quem, t);
      return vazio(204);
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') return vazio(405, { ...NADA, allow: 'GET, HEAD' });
    // "desde" só como inteiro sem zero à esquerda (cada valor diferente é uma entrada nova no cache da borda): fora
    // disso, 400, antes de tocar na loja. Sem "desde", vale 0. Consulta com outra chave também é recusada.
    let d = 0;
    if (sub === 'eventos') {
      const chaves = [...url.searchParams.keys()];
      const bruto = url.searchParams.get('desde');
      if (chaves.some((k) => k !== 'desde') || chaves.length > 1 || (bruto !== null && !/^(0|[1-9][0-9]{0,14})$/.test(bruto))) return json(400, { erro: 'desde é um inteiro sem zero à esquerda' });
      d = bruto === null ? 0 : Number(bruto);
    } else if ([...url.searchParams.keys()].length) return json(400, { erro: 'sem consulta' });
    const est = (await (await arm()).ler(chave))?.valor;
    // o que está guardado passa de novo pela regra de hoje: o que entrou com uma regra mais frouxa não sai
    if (!vivo(est, t) || !retratoValido(est.retrato) || !Number.isInteger(est.seq)) return json(404, { erro: 'sem sinal' }, SEM_SINAL);
    if (!sub) return json(200, { ...copiaDoRetrato(est.retrato), transporte: 'consulta', seq: est.seq, retratoEm: est.retratoEm, intervalo: LIMITES.intervaloMs }, LEITURA);
    const eventos = (Array.isArray(est.eventos) ? est.eventos : [])
      .filter((e) => objeto(e) && Number.isInteger(e.seq) && e.seq > d && Number.isInteger(e.em) && eventoValido(e.msg))
      .slice(-LIMITES.eventosGuardados)
      .map((e) => ({ seq: e.seq, em: e.em, msg: JSON.parse(JSON.stringify(e.msg)) }));
    return json(200, { seq: est.seq, retratoEm: est.retratoEm, eventos }, { ...LEITURA, 'netlify-vary': 'query=desde' });
  };
  /** Quantas marcas de quem aplaudiu estão na memória agora (para o teste; nunca as marcas em si). */
  ponte.marcasNaMemoria = () => ultimoAplauso.size;
  return ponte;
}

// ---------------- a função do site ----------------
let instancia = null;
export default async function (req, context) {
  const env = (k) => globalThis.Netlify?.env?.get(k) ?? process.env[k] ?? '';
  instancia ||= criarPonte({
    // só a montagem de produção liga a ponte (uma prévia de PR que a copiasse ficaria desligada), na loja do contexto
    armazenamento: () => armazenamentoNetlify(CONTEXTO_DA_MONTAGEM), token: env('PONTE_TOKEN'),
    portaoAberto: PORTAO_ABERTO_NA_MONTAGEM === true && CONTEXTO_DA_MONTAGEM === 'production', slugs: SLUGS_DA_MONTAGEM,
    // o registro da hospedagem leva só a contagem do que aconteceu: nunca endereço de rede nem texto de evento
    registrar: (linha) => console.log(`[ponte] ${linha}`),
  });
  try {
    return await instancia(req, context?.ip || '');
  } catch (e) {
    console.error(`[ponte] falha: ${String(e?.message || e).slice(0, 80)}`);
    return vazio(503, { ...NADA, 'retry-after': '5' });
  }
}
