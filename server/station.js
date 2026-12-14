// Estação ao vivo: quem trabalha com o Claude Code liga a própria estação e o personagem acompanha o trabalho.
// Contrato: docs/estacao/CONTRATO.md (seções 1 e 2).
//
// Privacidade antes de tudo: o que chega é validado por LISTA DO QUE PODE. Tudo que não está na lista é
// descartado em silêncio. O único texto livre guardado é o nome do repositório, e só quando a própria pessoa
// escolheu o nível `detalhe`; mesmo assim ele nunca vai para o aviso em tempo real (que a vitrine pública também
// ouve): fica só no diário de obra, que é interno. O assunto do commit e o nome de arquivo, que plugins antigos
// ainda mandam no `detalhe`, são conferidos e descartados (decisão do dono de 05/12/2026: do commit, só contagens).
import { authenticate } from './tokens.js';
import { runtimeFor, snapshotHooks } from './engine.js';
import { TIPOS, arquetipoDe } from '../public/arquetipos.js';
import { assinaturaValida } from '../public/assinatura.js';

// ---------------- regras fixas ----------------
export const NIVEIS = ['presenca', 'atividade', 'detalhe'];
// Tipos que uma estação pode mandar: os do contrato dos mundos que vêm de quem trabalha, mais `ativo`.
// `tarefa_concluida`, `tarefa_bloqueada` e `reuniao` ficam de fora de propósito: quem gera esses é o
// servidor, e aceitar do token deixaria qualquer pessoa forjar uma entrega no escritório.
// `nivel` também fica de fora: quem sobe de nível é o servidor (server/rpg.js), a partir do trabalho.
export const TIPOS_EVENTO = ['sessao_inicio', 'sessao_fim', 'pedido', 'pensando', 'lendo', 'buscando', 'editando', 'terminal', 'web', 'agente', 'teste', 'commit', 'push', 'pr', 'ocioso', 'ativo', 'gesto'];
// No nível `presenca` só se sabe se a estação está ligada e se está ativa ou parada. O gesto também passa: é a
// pessoa escolhendo aparecer, e não diz nada do trabalho.
const TIPOS_PRESENCA = ['sessao_inicio', 'sessao_fim', 'ocioso', 'ativo', 'gesto'];
export const GESTOS = ['comemorar', 'acenar', 'pensar', 'forjar'];
const MAX_PARALELO = 12;
const TAMANHOS = ['p', 'm', 'g'];
export const MAX_TEXTO = 120;

// O que aparece no balão do personagem: tabela fixa, nunca texto que veio de fora.
export const ROTULOS = {
  sessao_inicio: 'estação ligada', pedido: 'conversando com o Claude', pensando: 'planejando',
  lendo: 'lendo código', buscando: 'procurando no código', editando: 'escrevendo código', terminal: 'no terminal',
  web: 'pesquisando na web', agente: 'chamou um ajudante', commit: 'fez um commit', push: 'enviou o código',
  pr: 'abriu um Pull Request', ocioso: 'parado', ativo: 'trabalhando', gesto: 'trabalhando',
};
const rotuloDe = (ev) => (ev.tipo === 'teste' ? (ev.ok === true ? 'testes passando' : ev.ok === false ? 'testes falhando' : 'rodando testes') : ROTULOS[ev.tipo] || 'trabalhando');

const OCIOSO_MS = 3 * 60_000;
const DESLIGA_MS = 15 * 60_000;
const LIMITE_POR_MINUTO = 90; // por pessoa, além do limite do token (120/min): o hook já espaça os eventos frequentes
// Diário de obra: no máximo isto de linhas de commit, push e PR por pessoa. Um laço de commits (ou um token
// roubado) não enterra o diário da empresa; a contagem do arquétipo e a cena no escritório seguem valendo.
export const LIMITE_DIARIO = { porMinuto: 6, porHora: 60 };

// ---------------- validação (funções puras, testadas em scripts/test-station.mjs) ----------------
class Recusa extends Error {}
const recusa = (msg) => { throw new Recusa(msg); };
// Controle, quebras de linha Unicode e controles de dire\u00e7\u00e3o do texto (U+202A\u2013202E, U+2066\u20132069), que disfar\u00e7am uma
// linha do di\u00e1rio de obra mostrando o texto numa ordem diferente da real.
// eslint-disable-next-line no-control-regex
const CONTROLE = /[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]/;

/** Texto curto e limpo: recusa (não corta) o que passa do limite, para o cliente saber que errou. */
export function textoValido(v, campo) {
  if (v == null || v === '') return '';
  if (typeof v !== 'string') recusa(`${campo} precisa ser texto`);
  if (v.length > MAX_TEXTO) recusa(`${campo} passa de ${MAX_TEXTO} caracteres`);
  if (CONTROLE.test(v)) recusa(`${campo} tem caracteres de controle`);
  return v.trim();
}
const inteiro = (v, max) => Math.min(max, Math.max(0, Math.floor(Number.isFinite(+v) ? +v : 0)));

/**
 * Valida o corpo do POST e devolve só o que pode ser guardado: { nivel, tipo, ok?, gesto?, assinatura?, paralelo?,
 * commit?, historico? }. Lança erro com mensagem em português quando o evento é recusado.
 */
export function validarEvento(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) recusa('Corpo do evento ausente');
  if (body.v != null && body.v !== 1) recusa('Versão do evento desconhecida');
  const nivel = body.nivel == null ? 'atividade' : body.nivel;
  if (!NIVEIS.includes(nivel)) recusa('Nível inválido');
  if (!TIPOS_EVENTO.includes(body.tipo)) recusa('Tipo de evento inválido');
  const detalhe = nivel === 'detalhe';
  // Os textos são conferidos sempre (para recusar lixo). Só o repositório é guardado, e só no nível detalhe. O campo
  // `detalhe` (o nome do arquivo, até o plugin 0.2.0) e o assunto do commit (até o 0.3.0) são conferidos e descartados.
  textoValido(body.detalhe, 'detalhe');

  let tipo = body.tipo;
  if (nivel === 'presenca' && !TIPOS_PRESENCA.includes(tipo)) tipo = 'ativo';
  const ev = { nivel, tipo };

  if (tipo === 'teste' && typeof body.ok === 'boolean') ev.ok = body.ok;
  if (tipo === 'gesto') {
    if (!GESTOS.includes(body.gesto)) recusa('Gesto desconhecido');
    ev.gesto = body.gesto;
  }
  // Assinatura do pedido: só números e opções das listas; foco só no nível detalhe. Runas, em nível nenhum:
  // assinaturaValida as descarta enquanto RUNAS_SAEM (public/assinatura.js) for false, venha o que vier do hook.
  if (tipo === 'pedido' && body.assinatura != null) {
    const a = assinaturaValida(body.assinatura, { completa: detalhe });
    if (a) ev.assinatura = a;
  }
  if (tipo === 'agente' && body.paralelo != null) {
    const n = Math.floor(Number(body.paralelo));
    ev.paralelo = Number.isFinite(n) ? Math.min(MAX_PARALELO, Math.max(1, n)) : 1;
  }
  if (tipo === 'commit') {
    const c = body.commit && typeof body.commit === 'object' ? body.commit : {};
    textoValido(c.assunto, 'assunto');
    const repo = textoValido(c.repo, 'repo');
    // Do commit, só contagens: tipo, tamanho, arquivos e linhas. No detalhe, também o repositório.
    ev.commit = {
      tipo: TIPOS.includes(c.tipo) ? c.tipo : 'chore',
      tamanho: TAMANHOS.includes(c.tamanho) ? c.tamanho : 'p',
      arquivos: inteiro(c.arquivos, 10_000), mais: inteiro(c.mais, 1_000_000), menos: inteiro(c.menos, 1_000_000),
    };
    if (detalhe && repo) ev.commit.repo = repo;
  } else if (body.commit != null && typeof body.commit === 'object') {
    // push e pr podem dizer o repositório no nível detalhe
    const repo = textoValido(body.commit.repo, 'repo');
    if (detalhe && repo && (tipo === 'push' || tipo === 'pr')) ev.commit = { repo };
  }
  // O histórico é só contagem por tipo conhecido; chave desconhecida é ignorada.
  if (body.historico && typeof body.historico === 'object' && !Array.isArray(body.historico) && nivel !== 'presenca') {
    const h = {};
    for (const t of TIPOS) { const n = inteiro(body.historico[t], 100_000); if (n) h[t] = n; }
    if (Object.keys(h).length) ev.historico = h;
  }
  return ev;
}

/** O evento que vai para o escritório em tempo real: só tipo, resultado e números. Nunca texto. */
export function eventoPublico(ev) {
  const out = { tipo: ev.tipo };
  if (typeof ev.ok === 'boolean') out.ok = ev.ok;
  if (ev.tipo === 'gesto' && GESTOS.includes(ev.gesto)) out.gesto = ev.gesto;
  if (ev.tipo === 'agente' && ev.paralelo) out.paralelo = ev.paralelo;
  // A assinatura vai ao escritório refiltrada (foco só se a pessoa escolheu o nível detalhe; runas nunca, por
  // RUNAS_SAEM); a vitrine pública corta o foco de novo, em server/vitrine.js.
  if (ev.tipo === 'pedido' && ev.assinatura) { const a = assinaturaValida(ev.assinatura, { completa: ev.nivel === 'detalhe' }); if (a) out.assinatura = a; }
  if (ev.tipo === 'commit' && ev.commit) { const { tipo, tamanho, arquivos, mais, menos } = ev.commit; out.commit = { tipo, tamanho, arquivos, mais, menos }; }
  return out;
}

// ---------------- estado ----------------
/**
 * Estado guardado da pessoa (vai para o state.json da empresa). `vitrine`: aparecer ou não na vitrine pública.
 * `primeiroNome`: o aceite da própria pessoa para aparecer lá com o primeiro nome, quando a empresa escolhe mostrar
 * nomes (sem ele, a classe); só ela muda, na Minha mesa (decisão do dono de 05/12/2026: a energia e a rajada dos
 * pedidos dela só ficam presas ao nome com o aceite dela). Estado antigo, sem o campo, vale como sem aceite.
 */
export function estadoDe(store, id) {
  const todos = (store.state.estacoes ||= {});
  return (todos[id] ||= { pausada: false, vitrine: true, primeiroNome: false, nivel: 'atividade', ultimoEm: null, sessoes: 0, commits: {} });
}
const permitida = (store) => store.company.settings?.estacoes !== false;

// Em memória: { on, kind, label, desde, visto } por pessoa. Reiniciar o servidor desliga todo mundo, de
// propósito: a próxima atividade religa, e ninguém fica "trabalhando" para sempre por causa de um crash.
const vivas = new Map(); // `${companyId}:${id}` -> { store, id, on, kind, label, desde, visto }
const chave = (store, id) => `${store.id}:${id}`;
const visivel = (v) => (v?.on ? { on: true, kind: v.kind, label: v.label } : null);
export const estacaoAoVivo = (store, id) => visivel(vivas.get(chave(store, id)));

function avisar(store, id, ev) {
  runtimeFor(store).emit({ type: 'estacao', id, estacao: estacaoAoVivo(store, id), ev: ev || undefined });
}

function desligar(store, id, ev) {
  if (!vivas.delete(chave(store, id))) return;
  avisar(store, id, ev);
}

const nomes = { feat: 'funcionalidade', fix: 'correção', refactor: 'refatoração', perf: 'desempenho', test: 'testes', docs: 'documentação', chore: 'manutenção' };
const tamanhos = { p: 'pequeno', m: 'médio', g: 'grande' };

const linhasNoDiario = new Map(); // `${companyId}:${id}` -> horários das últimas linhas (no máximo uma hora)
/** Cabe mais uma linha no diário para esta pessoa? (janela de 1 minuto e de 1 hora) */
export function cabeNoDiario(k, agora = Date.now()) {
  const arr = (linhasNoDiario.get(k) || []).filter((t) => agora - t < 3_600_000);
  const noMinuto = arr.filter((t) => agora - t < 60_000).length;
  if (noMinuto >= LIMITE_DIARIO.porMinuto || arr.length >= LIMITE_DIARIO.porHora) { linhasNoDiario.set(k, arr); return false; }
  arr.push(agora);
  linhasNoDiario.set(k, arr);
  return true;
}

/** Diário de obra: commit, push e PR. Do commit, só contagens; o nome do repositório, só no nível detalhe. */
function anotarNoDiario(store, pessoa, ev, agora) {
  if (!cabeNoDiario(chave(store, pessoa.id), agora)) return;
  const rt = runtimeFor(store);
  const quem = pessoa.name || 'Alguém';
  const repo = ev.commit?.repo ? ` em ${ev.commit.repo}` : '';
  if (ev.tipo === 'commit') {
    const c = ev.commit;
    rt.logEvent('estacao', pessoa.id, `${quem} fez um commit de ${nomes[c.tipo]} (${tamanhos[c.tamanho]}, ${c.arquivos} ${c.arquivos === 1 ? 'arquivo' : 'arquivos'}, +${c.mais} −${c.menos})${repo}`);
  } else if (ev.tipo === 'push') rt.logEvent('estacao', pessoa.id, `${quem} enviou o código${repo}`);
  else if (ev.tipo === 'pr') rt.logEvent('estacao', pessoa.id, `${quem} abriu um Pull Request${repo}`);
}

/** Aplica um evento já validado. `deps.refresh` atualiza o retrato quando o arquétipo pode ter mudado. */
export function aplicarEvento(store, pessoa, ev, deps = {}, agora = Date.now()) {
  const est = estadoDe(store, pessoa.id);
  const k = chave(store, pessoa.id);
  // Ligar é a passagem de desligada para ligada. "sessao_inicio" com a estação já ligada (o --ligar da skill logo
  // depois do SessionStart, ou o SessionStart de /clear, /compact e resume) não conta outra sessão nem repete o
  // efeito de ligar: vale como sinal de atividade.
  if (ev.tipo === 'sessao_inicio' && vivas.get(k)?.on) ev = { ...ev, tipo: 'ativo' };
  est.nivel = ev.nivel;
  est.ultimoEm = agora;
  let arquetipoMudou = false;
  if (ev.tipo === 'sessao_inicio') est.sessoes = (est.sessoes || 0) + 1;
  if (ev.historico) {
    // O histórico dos últimos 90 dias já inclui os commits ao vivo que contamos antes; somar contaria duas
    // vezes. Por isso vale o maior dos dois por tipo (com vários repositórios, fica por baixo, nunca inflado).
    for (const [t, n] of Object.entries(ev.historico)) if (n > (est.commits[t] || 0)) { est.commits[t] = n; arquetipoMudou = true; }
  }
  if (ev.tipo === 'commit') { est.commits[ev.commit.tipo] = (est.commits[ev.commit.tipo] || 0) + 1; arquetipoMudou = true; }
  store.save();

  const pub = eventoPublico(ev);
  if (ev.tipo === 'sessao_fim') { desligar(store, pessoa.id, pub); }
  else {
    const v = vivas.get(k) || { store, id: pessoa.id, on: true, desde: agora, kind: 'ativo', label: ROTULOS.ativo };
    // O gesto é um momento, não uma atividade: o balão continua dizendo o que a pessoa estava fazendo.
    if (ev.tipo === 'gesto') Object.assign(v, { on: true, visto: agora });
    else Object.assign(v, { on: true, kind: ev.tipo, label: rotuloDe(ev), visto: agora });
    vivas.set(k, v);
    avisar(store, pessoa.id, pub);
  }
  if (['commit', 'push', 'pr'].includes(ev.tipo)) anotarNoDiario(store, pessoa, ev, agora);
  if (arquetipoMudou) deps.refresh?.(store);
}

/** Sem evento por 3 minutos, vira ocioso; por 15, desliga. Exportada para o teste poder adiantar o relógio. */
export function varrer(agora = Date.now()) {
  for (const v of [...vivas.values()]) {
    const parado = agora - v.visto;
    if (parado >= DESLIGA_MS) desligar(v.store, v.id, { tipo: 'sessao_fim' });
    else if (parado >= OCIOSO_MS && v.kind !== 'ocioso') {
      Object.assign(v, { kind: 'ocioso', label: ROTULOS.ocioso });
      avisar(v.store, v.id, { tipo: 'ocioso' });
    }
  }
}
setInterval(() => { try { varrer(); } catch (e) { console.error('[estacao]', e.message); } }, 20_000).unref();

// O retrato do escritório ganha, em cada pessoa, a estação ao vivo e o arquétipo que sai da contagem.
snapshotHooks.push((store, a) => {
  if (a.kind !== 'human') return null;
  const est = store.state.estacoes?.[a.id];
  return { estacao: permitida(store) ? estacaoAoVivo(store, a.id) : null, arquetipo: arquetipoDe(est?.commits || {}) };
});

// Limite por pessoa (janela de 1 minuto).
const chamadas = new Map();
function dentroDoLimite(k, agora = Date.now()) {
  const arr = (chamadas.get(k) || []).filter((t) => agora - t < 60_000);
  arr.push(agora);
  chamadas.set(k, arr);
  return arr.length <= LIMITE_POR_MINUTO;
}

function minhaEstacao(store, id) {
  const est = estadoDe(store, id);
  const v = vivas.get(chave(store, id));
  return {
    permitida: permitida(store), pausada: !!est.pausada, vitrine: est.vitrine !== false, primeiroNome: est.primeiroNome === true, nivel: est.nivel,
    on: !!v?.on, kind: v?.kind || null, label: v?.label || null,
    arquetipo: arquetipoDe(est.commits), contagem: { ...est.commits }, sessoes: est.sessoes || 0, ultimoEm: est.ultimoEm,
  };
}

// ---------------- rotas ----------------
export function mountStation(app, deps) {
  const { requireCompany, refresh, bad } = deps;

  // O hook do Claude Code manda um evento por vez. Autentica direto pelo token (de qualquer nível): a regra de
  // escrita por nível dos tokens não se aplica aqui, porque o evento só mexe na estação da própria pessoa.
  app.post('/api/estacao/evento', (req, res) => {
    const r = authenticate(req.headers.authorization);
    if (!r) return bad(res, 'Token ausente ou mal formado', 401);
    if (r.error) return bad(res, r.error, r.status || 401);
    const { store, member } = r;
    if (!permitida(store)) return bad(res, 'As estações estão desligadas nesta empresa', 403);
    if (estadoDe(store, member.id).pausada) return bad(res, 'Você pausou a sua estação no IAORG', 403);
    if (!dentroDoLimite(chave(store, member.id))) return bad(res, 'Eventos demais em pouco tempo', 429);
    let ev;
    try { ev = validarEvento(req.body); } catch (e) {
      if (e instanceof Recusa) return bad(res, e.message, 400);
      throw e;
    }
    aplicarEvento(store, member, ev, { refresh });
    res.status(204).end();
  });

  app.get('/api/estacao', requireCompany, (req, res) => res.json(minhaEstacao(req.company, req.member.id)));

  app.put('/api/estacao', requireCompany, (req, res) => {
    const b = req.body || {};
    const est = estadoDe(req.company, req.member.id);
    if (b.pausada != null && typeof b.pausada !== 'boolean') return bad(res, 'pausada precisa ser verdadeiro ou falso');
    if (b.vitrine != null && typeof b.vitrine !== 'boolean') return bad(res, 'vitrine precisa ser verdadeiro ou falso');
    if (b.primeiroNome != null && typeof b.primeiroNome !== 'boolean') return bad(res, 'primeiroNome precisa ser verdadeiro ou falso');
    // O aceite do primeiro nome é da pessoa, na tela: um token (de um agente, do Claude Code) não aceita por ela.
    if (b.primeiroNome != null && req.tokenAuth) return bad(res, 'O primeiro nome na vitrine só se aceita na Minha mesa, com você logado', 403);
    if (typeof b.pausada === 'boolean') est.pausada = b.pausada;
    if (typeof b.vitrine === 'boolean') est.vitrine = b.vitrine;
    if (typeof b.primeiroNome === 'boolean') est.primeiroNome = b.primeiroNome;
    req.company.save();
    if (est.pausada) desligar(req.company, req.member.id, { tipo: 'sessao_fim' });
    refresh(req.company);
    res.json(minhaEstacao(req.company, req.member.id));
  });
}
