// Vitrine pública e escolha do mundo: uma página sem login que mostra a empresa trabalhando. Contrato:
// docs/estacao/CONTRATO.md, seção 3.
//
// Regra de ouro: tudo o que sai daqui para fora é montado campo a campo, por lista do que pode.
// Nenhum objeto interno é copiado (nada de `...`); aviso que a vitrine não conhece é descartado. O que sai:
//  - retrato: nome da empresa, mundo, objetivo (só o texto público e o progresso), total de aplausos e, de cada pessoa
//    ou agente, código opaco, nome (a classe, ou o primeiro nome se a empresa escolher), ligado, cor, aparência do
//    catálogo, classe com o significado, estação (tipo e rótulo fixo), estado e nível (inteiro de 1 a 60);
//  - eventos: agente (estado); estacao (o tipo; ok no teste; o gesto; do pedido, energia, escala, intenção e rajada;
//    paralelo no subagente; tipo e tamanho no commit); evento (tarefa concluída, tarefa bloqueada, nível); aplauso
//    (total e n); atualizar. Foco, runas, texto, nome de arquivo, de repositório ou de tarefa: nunca.
// Sem decisão do dono (docs/arena/INTERFACES.md §6, AR-PRIV-001 e AR-PRIV-031): o nome da empresa, o nível, o total de
// aplausos e a energia e a rajada de cada pessoa (dizem o tom e o ritmo dos pedidos dela). O primeiro nome ainda sai
// sem o aceite da própria pessoa que §6 pede. A ponte pública (server/ponte.js) corta mais cinco campos: o nome da
// empresa (vazio), o primeiro nome (sempre a classe), o título do objetivo (só os aprovados, hoje nenhum), o nível
// (null, e o evento de nível não sai) e os aplausos (0); o portão do site público (mundos/portao.json) segue fechado.
import crypto from 'node:crypto';
import net from 'node:net';
import { APP_SECRET } from './secrets.js';
import { allCompanies, getCompany } from './companies.js';
import { hub, runtimeFor, snapshotHooks } from './engine.js';
import { MUNDOS } from '../public/worlds/index.js';
import { TIPOS, arquetipoDe, arquetipoPublico } from '../public/arquetipos.js';
import { assinaturaValida } from '../public/assinatura.js';

// ---------------- listas do que pode ----------------
export const SLUG_RE = /^[a-z0-9-]{3,40}$/;
const MUNDO_IDS = new Set(MUNDOS.map((m) => m.id));
const NOMES = new Set(['classe', 'primeiro']);
const STATUS_OK = new Set(['idle', 'thinking', 'working', 'meeting', 'presenting', 'online', 'away']);
const TAMANHOS = new Set(['p', 'm', 'g']);
/** Tipos de evento da estação que a vitrine repassa, com o rótulo fixo de cada um (nunca texto livre). */
const ROTULO_ESTACAO = {
  sessao_inicio: 'ligou a estação', pedido: 'recebeu um pedido', lendo: 'lendo o código', buscando: 'procurando no código',
  editando: 'escrevendo código', web: 'pesquisando', agente: 'chamou um ajudante', commit: 'fez um commit', push: 'enviou o código',
  pr: 'abriu um PR', teste: 'rodando testes', terminal: 'rodando comandos', ocioso: 'em pausa', sessao_fim: 'desligou a estação', ativo: 'trabalhando',
  gesto: 'trabalhando',
};
const GESTOS = new Set(['comemorar', 'acenar', 'pensar', 'forjar']);
const NIVEL_MAX = 60;
/** Nível de RPG público: inteiro de 1 a 60, ou nada (server/rpg.js pode ainda não existir ou não ter a pessoa). */
const nivelPublico = (n) => (Number.isInteger(n) && n >= 1 && n <= NIVEL_MAX ? n : null);
const TIPOS_ESTACAO = new Set(Object.keys(ROTULO_ESTACAO));
const COR_RE = /^#[0-9a-f]{6}$/i;
const COR_PADRAO = '#3b3c39';

// ---------------- id opaco ----------------
const CHAVE_ID = crypto.createHash('sha256').update('iaorg-vitrine:' + APP_SECRET).digest();
/** Código público de uma pessoa ou agente: HMAC do id real com o segredo do servidor. Estável e não reversível. */
export const idOpaco = (companyId, agentId) => 'v' + crypto.createHmac('sha256', CHAVE_ID).update(`${companyId}\u0000${agentId}`).digest('hex').slice(0, 10);

// ---------------- configuração ----------------
const limpaTexto = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

/** Configuração da vitrine de uma empresa, sempre completa e válida. */
export function configVitrine(company) {
  const v = company?.settings?.vitrine || {};
  return {
    ligada: v.ligada === true && SLUG_RE.test(v.slug || ''),
    slug: SLUG_RE.test(v.slug || '') ? v.slug : '',
    mundo: MUNDO_IDS.has(v.mundo) ? v.mundo : '',
    nomes: NOMES.has(v.nomes) ? v.nomes : 'classe',
    objetivoPublico: limpaTexto(v.objetivoPublico, 120),
  };
}
const estacoesLigadas = (company) => company?.settings?.estacoes !== false;

/** Empresa com a vitrine ligada nesse endereço (ou nada). */
export function empresaDaVitrine(slug, lista = allCompanies()) {
  if (!SLUG_RE.test(String(slug || ''))) return null;
  return lista.find((s) => { const c = configVitrine(s.company); return c.ligada && c.slug === slug; }) || null;
}

// ---------------- quem aparece ----------------
/** Pessoas e agentes de IA ativos que podem aparecer (funções automáticas e quem pediu para sumir ficam de fora). */
function visiveis(store) {
  const est = store.state.estacoes || {};
  return (store.state.agents || []).filter((a) => a && a.active !== false && a.kind !== 'function'
    && !(a.kind === 'human' && est[a.id]?.vitrine === false));
}
const visivel = (store, id) => visiveis(store).find((a) => a.id === id) || null;

const statusPublico = (s) => (STATUS_OK.has(s) ? s : 'idle');

// "Primeiro nome" só quando parece nome de gente: letras (com acento), apóstrofo e hífen. Quem entrou sem nome no
// Keycloak tem como nome o login ou o e-mail (server/auth.js); isso, ou qualquer coisa com @, número ou sinal, cai
// para a classe. Lista do que pode, não do que não pode.
const NOME_RE = /^\p{L}[\p{L}\p{M}'’-]{0,29}$/u;
const primeiroNome = (nome) => { const p = limpaTexto(String(nome || '').trim().split(/\s+/)[0], 30); return NOME_RE.test(p) ? p : ''; };

function estacaoPublica(kind) {
  if (!TIPOS_ESTACAO.has(kind) || kind === 'sessao_fim') return null;
  return { on: true, kind, label: ROTULO_ESTACAO[kind] };
}

// Personagens e acessórios do catálogo (public/avatars.js: CHARACTERS e PART_LABEL). O que a pessoa escreve no
// próprio visual (até 30 letras, server/index.js) não sai como texto: fora da lista, fica vazio.
const PERSONAGENS = new Set(['knight', 'barbarian', 'mage', 'rogue', 'rogue_hooded', 'ranger', 'skeleton_warrior', 'skeleton_rogue', 'skeleton_mage', 'skeleton_minion']);
const ACESSORIOS = new Set(['Helmet', 'HelmetVisor', 'Cape', 'Hat', 'BearHat', 'Quiver', 'Mask', 'Cloak', 'Hood']);
function lookPublico(l) {
  if (!l || typeof l !== 'object') return null;
  const parts = {};
  for (const [k, v] of Object.entries(l.parts && typeof l.parts === 'object' ? l.parts : {}).slice(0, 12)) if (ACESSORIOS.has(k)) parts[k] = v === true;
  return {
    char: PERSONAGENS.has(l.char) ? l.char : '',
    parts,
    outfit: l.outfit === 'agent' || COR_RE.test(l.outfit || '') ? l.outfit : '',
    item: ['mug', 'book'].includes(l.item) ? l.item : '',
    scale: Math.min(1.15, Math.max(0.85, Number(l.scale) || 1)),
  };
}

/** Objetivo atual: o último pedido de uma pessoa a um agente e as tarefas criadas a partir dele (igual à placa do escritório). */
function progressoDoObjetivo(state) {
  const humano = (id) => (state.agents || []).find((a) => a.id === id)?.kind === 'human';
  const ia = (id) => { const a = (state.agents || []).find((x) => x.id === id); return !!a && a.kind !== 'human'; };
  const goal = [...(state.messages || [])].reverse().find((m) => humano(m.from) && ia(m.to) && String(m.content || '').length > 12);
  if (!goal) return null;
  const tarefas = (state.tasks || []).filter((t) => (t.createdAt || 0) >= (goal.ts || 0) - 1000);
  const feitas = tarefas.filter((t) => t.status === 'done').length;
  return tarefas.length ? Math.round((feitas / tarefas.length) * 100) / 100 : 0;
}

/**
 * Retrato público de uma empresa. Função pura: tudo o que vem do tempo real chega por `ctx`.
 * ctx = { status(id) → string, online(agente) → bool, estacao(agente) → { on, kind } | null, nivel(agente) → número | null }
 * Sem ctx (a ponte chama assim), usa o tempo real do servidor.
 */
export function retratoPublico(store, ctx = ctxDe(store)) {
  const c = store.company || {};
  const cfg = configVitrine(c);
  const est = store.state.estacoes || {};
  const comEstacao = estacoesLigadas(c);
  const agentes = visiveis(store).map((a) => {
    const humano = a.kind === 'human';
    const arq = humano ? arquetipoPublico(arquetipoDe(est[a.id]?.commits || {})) : null;
    const vivo = humano && comEstacao ? (() => { try { return ctx.estacao?.(a) || null; } catch { return null; } })() : null;
    const estacao = vivo && vivo.on === true ? estacaoPublica(vivo.kind) : null;
    const classe = humano ? arq?.titulo || 'Aprendiz' : 'Agente de IA';
    const nome = cfg.nomes === 'primeiro' ? primeiroNome(a.name) || classe : classe;
    let online = true;
    if (humano) { try { online = !!ctx.online?.(a) || !!estacao; } catch { online = !!estacao; } }
    let status = 'idle';
    try { status = statusPublico(ctx.status?.(a.id)); } catch { /* fica idle */ }
    let nivel = null;
    try { nivel = nivelPublico(ctx.nivel?.(a)); } catch { /* sem regras de RPG: sem nível */ }
    return {
      id: idOpaco(store.id, a.id),
      nome,
      humano,
      online,
      cor: COR_RE.test(a.color || '') ? a.color : COR_PADRAO,
      look: lookPublico(a.look),
      arquetipo: arq ? { id: arq.id, titulo: arq.titulo, personagem: arq.personagem, cor: arq.cor, significado: arq.significado } : null,
      estacao,
      status,
      nivel,
    };
  });
  const progresso = progressoDoObjetivo(store.state);
  return {
    empresa: { nome: limpaTexto(c.name, 60) },
    mundo: cfg.mundo || (MUNDO_IDS.has(c.settings?.mundo) ? c.settings.mundo : 'escritorio'),
    agentes,
    objetivo: progresso == null && !cfg.objetivoPublico ? null : { titulo: cfg.objetivoPublico, progresso: progresso || 0 },
    aplausos: totalDeAplausos(store),
  };
}

/**
 * Traduz um aviso interno do escritório em evento público, ou devolve null (descarta).
 * Só cinco formas saem: agente, estacao, evento (tarefa concluída/bloqueada e nível), aplauso e atualizar.
 */
export function eventoPublico(store, msg) {
  if (!store || !msg || typeof msg !== 'object') return null;
  if (msg.type === 'refresh') return { tipo: 'atualizar' };
  if (msg.type === 'agent') {
    const a = visivel(store, msg.id);
    return a ? { tipo: 'agente', id: idOpaco(store.id, a.id), status: statusPublico(msg.status) } : null;
  }
  if (msg.type === 'estacao') {
    if (!estacoesLigadas(store.company)) return null;
    const a = visivel(store, msg.id);
    if (!a || a.kind !== 'human') return null;
    const bruto = msg.ev && typeof msg.ev === 'object' ? msg.ev : null;
    let tipo = bruto?.tipo;
    if (!bruto) tipo = msg.estacao == null ? 'sessao_fim' : msg.estacao?.on === false ? 'sessao_fim' : msg.estacao?.kind;
    if (!TIPOS_ESTACAO.has(tipo)) return null;
    const ev = { tipo };
    if (tipo === 'teste') ev.ok = bruto?.ok !== false;
    if (tipo === 'gesto') { if (!GESTOS.has(bruto?.gesto)) return null; ev.gesto = bruto.gesto; }
    // Do pedido, só energia, escala, intenção e rajada. Foco e runas nunca: podem sugerir o assunto do trabalho.
    if (tipo === 'pedido') { const a = assinaturaValida(bruto?.assinatura, { completa: false }); if (a) ev.assinatura = a; }
    if (tipo === 'agente') { const n = Math.floor(Number(bruto?.paralelo)); if (n >= 1) ev.paralelo = Math.min(12, n); }
    if (tipo === 'commit') {
      const ct = bruto?.commit?.tipo, tam = bruto?.commit?.tamanho;
      ev.commit = { tipo: TIPOS.includes(ct) ? ct : 'chore', tamanho: TAMANHOS.has(tam) ? tam : 'p' };
    }
    return { tipo: 'estacao', id: idOpaco(store.id, a.id), ev };
  }
  if (msg.type === 'rpg') {
    // Subiu de nível (server/rpg.js). Só o número: o título fica dentro da empresa.
    const a = visivel(store, msg.id);
    const nivel = nivelPublico(msg.nivel);
    return a && nivel ? { tipo: 'evento', id: idOpaco(store.id, a.id), ev: { tipo: 'nivel', nivel } } : null;
  }
  if (msg.type === 'aplauso') {
    const n = Math.floor(Number(msg.n));
    if (!(n >= 1)) return null;
    return { tipo: 'aplauso', total: Math.min(1e9, Math.max(0, Math.floor(Number(msg.total)) || 0)), n: Math.min(50, n) };
  }
  if (msg.type === 'event' && msg.event?.type === 'task') {
    // O texto do diário nunca sai: serve só para achar a tarefa, cujo estado decide o evento.
    const m = String(msg.event.text || '').match(/ marcou (T\d+) como /);
    const t = m && (store.state.tasks || []).find((x) => x.id === m[1]);
    const a = visivel(store, msg.event.agentId);
    if (!t || !a) return null;
    if (t.status === 'done') return { tipo: 'evento', id: idOpaco(store.id, a.id), ev: { tipo: 'tarefa_concluida' } };
    if (t.status === 'blocked') return { tipo: 'evento', id: idOpaco(store.id, a.id), ev: { tipo: 'tarefa_bloqueada' } };
    return null;
  }
  return null;
}

// ---------------- tempo real do servidor (o que não é puro) ----------------
function ctxDe(store) {
  const run = runtimeFor(store);
  const online = hub.onlineSubs(store.id);
  return {
    status: (id) => run.agentRuntime(id).status,
    online: (a) => [a.userSub, ...(a.altSubs || [])].some((s) => s && online.has(s)),
    estacao: (a) => {
      for (const fn of snapshotHooks) {
        let r; try { r = fn(store, a); } catch { r = null; }
        if (r && r.estacao) return { on: r.estacao.on === true, kind: r.estacao.kind };
      }
      return null;
    },
    // O nível vem de server/rpg.js (campo `rpg` do retrato). Se o módulo ainda não devolve nada, fica sem nível.
    nivel: (a) => {
      for (const fn of snapshotHooks) {
        let r; try { r = fn(store, a); } catch { r = null; }
        if (r && r.rpg && typeof r.rpg === 'object') return r.rpg.nivel;
      }
      return null;
    },
  };
}

// ---------------- torcida ----------------
// Aplausos anônimos de quem assiste. O total fica guardado na empresa; os aplausos de um segundo saem juntos num
// aviso só ({ type: 'aplauso', total, n }), que o escritório e a vitrine recebem. O teto por empresa vale para
// o servidor e para o que a ponte pública entrega (receberAplausos).
const torcidas = new Map(); // companyId -> { ate, n, pendente, timer }
export function totalDeAplausos(store) {
  const t = Math.floor(Number(store?.state?.torcida?.total));
  return Number.isFinite(t) && t > 0 ? Math.min(t, 1e9) : 0;
}
/** Soma até `n` aplausos, dentro do teto por minuto da empresa. Devolve quantos entraram. */
function aplaudir(store, n, agora = Date.now()) {
  let t = torcidas.get(store.id);
  if (!t) { t = { ate: 0, n: 0, pendente: 0, timer: null }; torcidas.set(store.id, t); }
  if (t.ate < agora) { t.ate = agora + 60_000; t.n = 0; }
  const entram = Math.max(0, Math.min(Math.floor(Number(n)) || 0, LIMITES.aplausosPorMinutoEmpresa - t.n));
  if (!entram) return 0;
  t.n += entram;
  // Estado estragado (texto, número, lista) não derruba a rota pública nem some na gravação: vira um objeto novo.
  const antes = totalDeAplausos(store);
  const s = store.state;
  if (!s.torcida || typeof s.torcida !== 'object' || Array.isArray(s.torcida)) s.torcida = {};
  s.torcida.total = Math.min(1e9, antes + entram);
  store.save();
  t.pendente += entram;
  if (!t.timer) {
    t.timer = setTimeout(() => {
      t.timer = null;
      const lote = t.pendente; t.pendente = 0;
      if (lote > 0) runtimeFor(store).emit({ type: 'aplauso', total: totalDeAplausos(store), n: Math.min(50, lote) });
    }, LIMITES.aplausoLoteMs);
    t.timer.unref?.();
  }
  return entram;
}
/** Aplausos que a ponte pública recebeu e entrega aqui (docs/rpg/INTERFACES.md, seção 9). Devolve quantos entraram. */
export function receberAplausos(store, n) {
  if (!store?.state || !configVitrine(store.company).ligada) return 0;
  const k = Math.floor(Number(n));
  return k >= 1 ? aplaudir(store, Math.min(k, LIMITES.aplausosPorMinutoEmpresa)) : 0;
}

// IP de quem chama: atrás de um proxy local (rede privada), vale o último salto do X-Forwarded-For, e só se for um IP
// (texto qualquer no cabeçalho não vira chave dos mapas). IPv6 conta pelo prefixo /64: quem tem um tem 2^64 deles.
const PRIVADO = /^(::ffff:)?(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)|^::1$|^f[cd][0-9a-f]{2}:/i;
function chaveIp(ip) {
  const s = String(ip || '').replace(/^::ffff:(?=\d+\.\d+\.\d+\.\d+$)/i, '');
  if (net.isIPv4(s)) return s;
  if (!net.isIPv6(s)) return 'desconhecido';
  const [a, b = ''] = s.toLowerCase().split('::');
  const esq = a ? a.split(':') : [];
  const dir = b ? b.split(':') : [];
  const grupos = (l) => l.reduce((n, g) => n + (g.includes('.') ? 2 : 1), 0);
  const todos = s.includes('::') ? [...esq, ...Array(Math.max(0, 8 - grupos(esq) - grupos(dir))).fill('0'), ...dir] : esq;
  return `${todos.slice(0, 4).map((g) => (parseInt(g, 16) || 0).toString(16)).join(':')}::/64`;
}
export function ipDe(req) {
  const sock = req.socket?.remoteAddress || '';
  const xff = String(req.headers?.['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);
  const ultimo = xff[xff.length - 1];
  return chaveIp(PRIVADO.test(sock) && ultimo && net.isIP(ultimo) ? ultimo : sock);
}

// ipsNaJanela: teto de endereços diferentes no mapa do limite por minuto (cheio, endereço novo espera a janela virar).
// conexoesTotal: teto de fluxos abertos somando todas as empresas (cada um é um socket). bufferMaximo: quem não lê o
// fluxo e acumula mais que isto em memória é desligado.
// aplausoPorIpMs: um aplauso a cada 5 s por endereço; aplausosPorMinutoEmpresa: teto de cada empresa (servidor e ponte
// somados); aplausoLoteMs: os aplausos de um segundo viram um aviso só.
export const LIMITES = {
  porMinuto: 60, conexoesPorIp: 5, conexoesPorEmpresa: 200, conexoesTotal: 1000, ipsNaJanela: 20_000, bufferMaximo: 256 * 1024, batimentoMs: 25_000, atualizarMs: 10_000,
  aplausoPorIpMs: 5000, aplausosPorMinutoEmpresa: 120, aplausoLoteMs: 1000,
};

/** Escreve uma linha no fluxo; se o cliente não está lendo (buffer acima do teto), desliga em vez de acumular. */
export function escreverFluxo(res, linha) {
  if (res.writableLength > LIMITES.bufferMaximo) { try { res.destroy(); } catch { /* já fechado */ } return false; }
  try { res.write(linha); return true; } catch { return false; }
}

export function mountVitrine(app, deps) {
  const { requireCompany, need, refresh, bad, wrap } = deps;
  const consultas = new Map(); // ip -> { n, ate }
  const fluxos = new Map(); // companyId -> Set<{ res, ip }>
  const porIp = new Map(); // ip -> n conexões abertas
  const ultimoStatus = new Map(); // companyId -> Map(agentId -> status)
  const atualizar = new Map(); // companyId -> { timer, ultimo, retrato }

  const ultimoAplauso = new Map(); // ip -> quando aplaudiu
  // Limpeza dos dois mapas por endereço, a cada minuto. Sem ela, cheios os 20 mil lugares, todo endereço novo levaria
  // 429 para sempre. Recebe o relógio para o teste poder adiantá-lo; devolve quantos endereços ficaram em cada mapa.
  const limparMapas = (agora = Date.now()) => {
    for (const [ip, c] of consultas) if (c.ate < agora) consultas.delete(ip);
    for (const [ip, t] of ultimoAplauso) if (agora - t >= LIMITES.aplausoPorIpMs) ultimoAplauso.delete(ip);
    return { consultas: consultas.size, aplausos: ultimoAplauso.size };
  };
  const limpar = setInterval(() => limparMapas(), 60_000);
  limpar.unref?.();

  const publico = (req, res, next) => {
    res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' });
    const ip = ipDe(req);
    const agora = Date.now();
    let c = consultas.get(ip);
    if (!c && consultas.size >= LIMITES.ipsNaJanela) { res.set('Retry-After', '60'); return bad(res, 'Muitas consultas: tente de novo em um minuto', 429); }
    if (!c || c.ate < agora) { c = { n: 0, ate: agora + 60_000 }; consultas.set(ip, c); }
    if (++c.n > LIMITES.porMinuto) { res.set('Retry-After', String(Math.ceil((c.ate - agora) / 1000))); return bad(res, 'Muitas consultas: tente de novo em um minuto', 429); }
    req.ipVitrine = ip;
    next();
  };

  const enviar = (companyId, dado) => {
    const linha = `data: ${JSON.stringify(dado)}\n\n`;
    for (const f of fluxos.get(companyId) || []) escreverFluxo(f.res, linha);
  };
  const abertas = () => { let n = 0; for (const set of fluxos.values()) n += set.size; return n; };
  const fecharTodos = (companyId) => { for (const f of [...(fluxos.get(companyId) || [])]) { try { f.res.end(); } catch { /* já fechado */ } } };

  // "atualizar" só quando o retrato público mudou de fato, e no máximo um a cada 10 s por empresa.
  const agendarAtualizar = (store) => {
    let a = atualizar.get(store.id);
    if (!a) { a = { timer: null, ultimo: 0, retrato: null }; atualizar.set(store.id, a); }
    if (a.timer) return;
    const espera = Math.max(0, a.ultimo + LIMITES.atualizarMs - Date.now());
    a.timer = setTimeout(() => {
      a.timer = null;
      if (!fluxos.get(store.id)?.size || !configVitrine(store.company).ligada) return;
      const r = JSON.stringify(retratoPublico(store, ctxDe(store)));
      if (r === a.retrato) return;
      a.retrato = r; a.ultimo = Date.now();
      enviar(store.id, { tipo: 'atualizar' });
    }, espera);
    a.timer.unref?.();
  };

  hub.taps.push((companyId, msg) => {
    if (!fluxos.get(companyId)?.size) return;
    const store = getCompany(companyId);
    if (!store || !configVitrine(store.company).ligada) return;
    const ev = eventoPublico(store, msg);
    if (!ev) return;
    if (ev.tipo === 'atualizar') return agendarAtualizar(store);
    if (ev.tipo === 'agente') { // o escritório avisa a cada balão; a vitrine só quando o status muda
      if (!ultimoStatus.has(companyId)) ultimoStatus.set(companyId, new Map());
      const m = ultimoStatus.get(companyId);
      if (m.get(ev.id) === ev.status) return;
      m.set(ev.id, ev.status);
    }
    enviar(companyId, ev);
  });

  const batimento = setInterval(() => { for (const set of fluxos.values()) for (const f of [...set]) escreverFluxo(f.res, ': batimento\n\n'); }, LIMITES.batimentoMs);
  batimento.unref?.();

  // ---------------- administração ----------------
  app.put('/api/mundo', requireCompany, need('admin'), (req, res) => {
    const store = req.company;
    const b = req.body || {};
    if (b.mundo !== undefined && !MUNDO_IDS.has(b.mundo)) return bad(res, 'Mundo desconhecido');
    if (b.estacoes !== undefined && typeof b.estacoes !== 'boolean') return bad(res, 'estacoes deve ser verdadeiro ou falso');
    const s = store.company.settings;
    if (b.mundo !== undefined) s.mundo = b.mundo;
    if (b.estacoes !== undefined) s.estacoes = b.estacoes;
    store.save();
    refresh(store);
    res.json({ mundo: MUNDO_IDS.has(s.mundo) ? s.mundo : 'escritorio', estacoes: estacoesLigadas(store.company) });
  });

  const resposta = (store) => ({ ...configVitrine(store.company), endereco: configVitrine(store.company).slug ? `/v/${configVitrine(store.company).slug}` : '' });
  app.get('/api/vitrine', requireCompany, need('admin'), (req, res) => res.json(resposta(req.company)));

  app.put('/api/vitrine', requireCompany, need('admin'), (req, res) => {
    const store = req.company;
    const b = req.body || {};
    const antes = configVitrine(store.company);
    const novo = { ...antes };
    if (b.slug !== undefined) {
      const slug = String(b.slug || '').trim().toLowerCase();
      if (slug && !SLUG_RE.test(slug)) return bad(res, 'Endereço inválido: use de 3 a 40 letras minúsculas, números ou hífen');
      if (slug && allCompanies().some((s) => s.id !== store.id && configVitrine(s.company).slug === slug)) return bad(res, 'Esse endereço já está em uso por outra empresa', 409);
      novo.slug = slug;
    }
    if (b.mundo !== undefined) { if (b.mundo !== '' && !MUNDO_IDS.has(b.mundo)) return bad(res, 'Mundo desconhecido'); novo.mundo = b.mundo; }
    if (b.nomes !== undefined) { if (!NOMES.has(b.nomes)) return bad(res, 'Como os nomes aparecem: "classe" ou "primeiro"'); novo.nomes = b.nomes; }
    if (b.objetivoPublico !== undefined) novo.objetivoPublico = limpaTexto(b.objetivoPublico, 120);
    if (b.ligada !== undefined) { if (typeof b.ligada !== 'boolean') return bad(res, 'ligada deve ser verdadeiro ou falso'); novo.ligada = b.ligada; }
    if (novo.ligada && !novo.slug) return bad(res, 'Escolha um endereço antes de ligar a vitrine');
    store.company.settings.vitrine = { ligada: novo.ligada, slug: novo.slug, mundo: novo.mundo, nomes: novo.nomes, objetivoPublico: novo.objetivoPublico };
    store.save();
    // Desligou ou mudou de endereço: quem estava olhando perde a conexão. Senão, recarrega o retrato.
    if (!novo.ligada || novo.slug !== antes.slug) fecharTodos(store.id);
    else { atualizar.delete(store.id); enviar(store.id, { tipo: 'atualizar' }); }
    refresh(store);
    res.json(resposta(store));
  });

  // ---------------- público ----------------
  app.get('/v/:slug', publico, (req, res) => {
    const slug = String(req.params.slug || '').toLowerCase();
    if (!SLUG_RE.test(slug)) return res.status(404).type('text/plain').send('Vitrine não encontrada');
    res.redirect(302, `/mundo.html?v=${slug}`);
  });

  app.get('/api/vitrine/:slug', publico, wrap(async (req, res) => {
    const store = empresaDaVitrine(req.params.slug);
    if (!store) return bad(res, 'Vitrine não encontrada', 404);
    res.json(retratoPublico(store, ctxDe(store)));
  }));

  // Torcida: anônimo e sem corpo (o que vier no corpo é ignorado). 204 aceito; 429 cedo demais ou empresa no teto.
  app.post('/api/vitrine/:slug/aplauso', publico, (req, res) => {
    const store = empresaDaVitrine(req.params.slug);
    if (!store) return bad(res, 'Vitrine não encontrada', 404);
    const ip = req.ipVitrine;
    const agora = Date.now();
    const antes = ultimoAplauso.get(ip);
    if (antes != null && agora - antes < LIMITES.aplausoPorIpMs) {
      res.set('Retry-After', String(Math.ceil((LIMITES.aplausoPorIpMs - (agora - antes)) / 1000)));
      return bad(res, 'Um aplauso a cada 5 segundos', 429);
    }
    if (antes == null && ultimoAplauso.size >= LIMITES.ipsNaJanela) { res.set('Retry-After', '5'); return bad(res, 'Muitos aplausos agora: tente de novo em instantes', 429); }
    if (!aplaudir(store, 1, agora)) { res.set('Retry-After', '60'); return bad(res, 'A torcida desta vitrine está no máximo: tente de novo em um minuto', 429); }
    ultimoAplauso.set(ip, agora);
    res.status(204).end();
  });

  app.get('/api/vitrine/:slug/eventos', publico, (req, res) => {
    const store = empresaDaVitrine(req.params.slug);
    if (!store) return bad(res, 'Vitrine não encontrada', 404);
    const ip = req.ipVitrine;
    if ((porIp.get(ip) || 0) >= LIMITES.conexoesPorIp) return bad(res, 'Conexões demais deste endereço', 429);
    if (!fluxos.has(store.id)) fluxos.set(store.id, new Set());
    const set = fluxos.get(store.id);
    if (set.size >= LIMITES.conexoesPorEmpresa || abertas() >= LIMITES.conexoesTotal) return bad(res, 'Vitrine lotada agora: tente de novo em instantes', 503);
    res.status(200).set({ 'Content-Type': 'text/event-stream; charset=utf-8', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.flushHeaders?.();
    res.write('retry: 5000\n\n');
    const f = { res, ip };
    set.add(f);
    porIp.set(ip, (porIp.get(ip) || 0) + 1);
    let fechado = false;
    const sair = () => {
      if (fechado) return; fechado = true;
      set.delete(f);
      const n = (porIp.get(ip) || 1) - 1;
      if (n > 0) porIp.set(ip, n); else porIp.delete(ip);
    };
    req.on('close', sair);
    res.on('close', sair);
  });

  return { limparMapas }; // server/index.js ignora; o teste usa para adiantar o relógio da limpeza
}
