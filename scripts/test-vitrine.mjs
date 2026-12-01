// Teste da vitrine pública (sem rede externa: só um servidor HTTP local numa porta livre).
// Monta uma empresa cheia de texto sensível e confere que nada disso aparece no retrato público
// nem em nenhum evento que a vitrine repassa. Uso: node scripts/test-vitrine.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';

process.env.DATA_DIR ||= fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-vitrine-'));
process.env.APP_SECRET ||= 'segredo-de-teste-da-vitrine';
const { default: express } = await import('express');
const { createCompany, hasRole } = await import('../server/companies.js');
const { hub, snapshotHooks, runtimeFor } = await import('../server/engine.js');
const V = await import('../server/vitrine.js');

let fail = 0;
const check = (label, ok) => { console.log(`${ok ? 'OK    ' : 'FALHOU'} ${label}`); if (!ok) fail++; };
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));

// ---------------- empresa de teste, cheia de segredo ----------------
const SENSIVEL = [
  'Mariana', 'Albuquerque', 'Teixeira', 'Roberto', 'Pinheiro', 'Lacerda', 'Lucas', 'Fonseca', 'Beatriz', 'Quintela',
  'mariana@acme-secreta.com.br', 'iaorg_tokenFalso123ABC', 'sk-ant-api03-FALSO', 'acme/fenix-pagamentos', 'fenix-pagamentos',
  'segredos-clientes.csv', 'Banco Fictício', 'Projeto Fênix', 'migrar o banco', 'balão confidencial', 'Plano de demissões',
  'cliente VIP Zeta', 'feat: cobrança secreta', 'Backend sênior', 'Prompt interno do agente', 'Missão interna', 'Contexto estratégico',
  'conta 1234-5', 'executor-noturno', 'sub-mariana', 'rm -rf /segredo', 'editando segredos', 'usd-custo', 'Conferir Fênix',
];
const ID_REAL = ['mariana', 'roberto', 'beatriz', 'lucas-backend', 'executor-noturno'];

function montar(id, nomeEmpresa, slug) {
  const store = createCompany(id, nomeEmpresa);
  const s = store.state;
  Object.assign(store.company, { description: 'Projeto Fênix: Plano de demissões', mission: 'Missão interna', context: 'Contexto estratégico; conta 1234-5' });
  store.company.settings.vitrine = { ligada: true, slug, mundo: 'arena-das-tres-rotas', nomes: 'classe', objetivoPublico: 'Lançar o app' };
  s.agents.push(
    { id: 'mariana', kind: 'human', name: 'Mariana Albuquerque Teixeira', email: 'mariana@acme-secreta.com.br', appRole: 'owner', role: 'CEO do Projeto Fênix', userSub: 'sub-mariana', color: '#1f6b4a', look: { char: 'knight', parts: { Hat: true, 'segredos-clientes.csv': true }, outfit: 'javascript:alert(1)', item: 'Banco Fictício', scale: 9 } },
    { id: 'roberto', kind: 'human', name: 'Roberto Pinheiro Lacerda', appRole: 'member', role: 'cliente VIP Zeta', userSub: 'sub-roberto', color: '#2e5e8c' },
    { id: 'beatriz', kind: 'human', name: 'Beatriz Quintela', appRole: 'member', role: 'Plano de demissões', userSub: 'sub-beatriz', color: 'red; background:url(x)' },
    { id: 'lucas-backend', kind: 'ai', name: 'Lucas Fonseca', role: 'Backend sênior', prompt: 'Prompt interno do agente', color: '#8a3b5c', bubble: 'balão confidencial' },
    { id: 'executor-noturno', kind: 'function', name: 'executor-noturno', role: 'função' },
  );
  s.estacoes = {
    mariana: { pausada: false, vitrine: true, nivel: 'detalhe', commits: { fix: 30, feat: 12 }, ultimo: { assunto: 'feat: cobrança secreta', repo: 'acme/fenix-pagamentos', detalhe: 'segredos-clientes.csv' } },
    roberto: { pausada: false, vitrine: false, nivel: 'atividade', commits: { feat: 80 } },
    beatriz: { pausada: false, nivel: 'atividade', commits: {} },
  };
  s.messages.push({ id: 'm1', ts: Date.now() - 5000, from: 'mariana', to: 'lucas-backend', content: 'Projeto Fênix: migrar o banco do Banco Fictício até sexta (cliente VIP Zeta)' });
  s.tasks.push(
    { id: 'T1', title: 'Conferir Fênix com segredos-clientes.csv', description: 'rm -rf /segredo', assigneeId: 'lucas-backend', creatorId: 'mariana', status: 'done', result: 'iaorg_tokenFalso123ABC', createdAt: Date.now() - 4000, updatedAt: Date.now() },
    { id: 'T2', title: 'Plano de demissões', assigneeId: 'lucas-backend', creatorId: 'mariana', status: 'doing', createdAt: Date.now() - 3000, updatedAt: Date.now() },
    { id: 'T3', title: 'acme/fenix-pagamentos', assigneeId: 'beatriz', creatorId: 'mariana', status: 'blocked', createdAt: Date.now() - 3000, updatedAt: Date.now() },
  );
  s.secrets.claudeKey = 'sk-ant-api03-FALSO';
  return store;
}
const A = montar('empresa-acme-teste', 'Acme Teste', 'acme-teste');
const B = montar('empresa-outra-teste', 'Outra Teste', 'outra-teste');
B.company.settings.vitrine.ligada = false;

// Tempo real fingido: status com lixo, estação com rótulo livre (que nunca pode sair).
const ESTACAO = { mariana: { on: true, kind: 'editando', label: 'editando segredos-clientes.csv em acme/fenix-pagamentos' }, beatriz: { on: true, kind: 'rm -rf /segredo', label: 'rm -rf /segredo' }, roberto: { on: true, kind: 'lendo', label: 'Roberto lendo' } };
snapshotHooks.push((store, a) => ({ estacao: ESTACAO[a.id] || null, arquetipo: { titulo: 'balão confidencial' }, email: 'mariana@acme-secreta.com.br' }));
const ctx = { status: (id) => ({ mariana: 'working', 'lucas-backend': 'balão confidencial' }[id] || 'idle'), online: (a) => a.id === 'mariana', estacao: (a) => ESTACAO[a.id] || null };

const vazou = (texto) => SENSIVEL.filter((s) => texto.toLowerCase().includes(s.toLowerCase()));
const idsVazados = (texto) => ID_REAL.filter((id) => new RegExp(`"${id}"`).test(texto));

// ---------------- retrato (função pura) ----------------
const r1 = V.retratoPublico(A, ctx);
const j1 = JSON.stringify(r1);
check('retrato sem nenhum trecho sensível', vazou(j1).length === 0 || (console.log('   vazou:', vazou(j1)), false));
check('retrato sem ids reais', idsVazados(j1).length === 0);
check('retrato só com as chaves do contrato', JSON.stringify(Object.keys(r1)) === '["empresa","mundo","agentes","objetivo"]' && Object.keys(r1.empresa).join() === 'nome');
const CHAVES = 'id,nome,humano,online,cor,look,arquetipo,estacao,status';
check('cada agente só com as chaves permitidas', r1.agentes.every((a) => Object.keys(a).join() === CHAVES));
check('pessoa com vitrine: false some (Roberto)', r1.agentes.length === 3 && !r1.agentes.some((a) => a.id === V.idOpaco(A.id, 'roberto')));
check('funções automáticas ficam de fora', !r1.agentes.some((a) => a.id === V.idOpaco(A.id, 'executor-noturno')));
check('ids opacos no formato v + 10 hex', r1.agentes.every((a) => /^v[0-9a-f]{10}$/.test(a.id)));
check('ids opacos estáveis', JSON.stringify(V.retratoPublico(A, ctx).agentes.map((a) => a.id)) === JSON.stringify(r1.agentes.map((a) => a.id)));
check('ids opacos diferentes dos ids reais e entre empresas', r1.agentes.every((a) => !ID_REAL.includes(a.id)) && V.idOpaco(A.id, 'mariana') !== V.idOpaco(B.id, 'mariana'));
check('nomes "classe": nome = classe ou "Agente de IA"', r1.agentes.map((a) => a.nome).join('|') === 'Baluarte Veterano|Aprendiz|Agente de IA');
check('estação com rótulo da tabela fixa', r1.agentes[0].estacao?.label === 'escrevendo código' && r1.agentes[0].estacao.kind === 'editando');
check('estação com tipo desconhecido é descartada', r1.agentes[1].estacao === null);
check('status fora da lista vira idle', r1.agentes[2].status === 'idle' && r1.agentes[0].status === 'working');
check('cor inválida trocada pela padrão', r1.agentes[1].cor === '#3b3c39');
check('look saneado (sem chave nem valor estranho)', JSON.stringify(r1.agentes[0].look) === '{"char":"knight","parts":{"Hat":true},"outfit":"","item":"","scale":1.15}');
{ // look: personagem e acessórios só da lista do catálogo (public/avatars.js), nunca texto livre
  const m = A.getAgent('mariana'); const antes = m.look;
  m.look = { char: 'Projeto_Fenix_demissoes', parts: { Hat: true, Demissoes: true }, outfit: '#123456', item: 'mug', scale: 1 };
  const lk = V.retratoPublico(A, ctx).agentes[0].look;
  check('look: personagem e acessório fora do catálogo não saem', lk.char === '' && JSON.stringify(lk.parts) === '{"Hat":true}' && lk.outfit === '#123456');
  m.look = antes;
}
check('arquétipo calculado dos commits, sem números', r1.agentes[0].arquetipo.id === 'guardiao' && !('total' in r1.agentes[0].arquetipo) && !('fatias' in r1.agentes[0].arquetipo));
check('objetivo: só o texto público e o progresso (1 de 3)', r1.objetivo.titulo === 'Lançar o app' && r1.objetivo.progresso === 0.33);
check('mundo da vitrine', r1.mundo === 'arena-das-tres-rotas');
A.company.settings.vitrine.nomes = 'primeiro';
const rp = JSON.stringify(V.retratoPublico(A, ctx));
check('nomes "primeiro": só o primeiro nome', rp.includes('"Mariana"') && rp.includes('"Lucas"') && !/Albuquerque|Teixeira|Fonseca|Quintela/.test(rp));
// O nome de quem entrou sem nome no Keycloak é o e-mail (server/auth.js); "primeiro" não pode publicá-lo.
const nomeBeatriz = A.getAgent('beatriz').name;
for (const nomeRuim of ['beatriz.q@acme-secreta.com.br', '<img/src=x/onerror=alert(1)>', 'bquintela1987']) {
  A.getAgent('beatriz').name = nomeRuim;
  const rr = V.retratoPublico(A, ctx);
  const bea = rr.agentes.find((x) => x.id === V.idOpaco(A.id, 'beatriz'));
  check(`nomes "primeiro": "${nomeRuim}" não sai (cai para a classe)`, !JSON.stringify(rr).includes(nomeRuim) && !JSON.stringify(rr).includes('acme-secreta') && bea?.nome === 'Aprendiz');
}
A.getAgent('beatriz').name = nomeBeatriz;
A.company.settings.vitrine.nomes = 'classe';
A.company.settings.estacoes = false;
check('estações desligadas na empresa: nenhuma estação no retrato', V.retratoPublico(A, ctx).agentes.every((a) => a.estacao === null));
A.company.settings.estacoes = true;

// ---------------- eventos (função pura): todo aviso interno com texto sensível ----------------
const AVISOS = [
  { type: 'agent', id: 'mariana', status: 'working', bubble: 'balão confidencial', with: 'lucas-backend' },
  { type: 'agent', id: 'lucas-backend', status: 'meeting', bubble: 'Projeto Fênix', with: 'roberto' },
  { type: 'agent', id: 'roberto', status: 'working', bubble: 'cliente VIP Zeta' },
  { type: 'agent', id: 'executor-noturno', status: 'working' },
  { type: 'estacao', id: 'mariana', estacao: { on: true, kind: 'commit', label: 'feat: cobrança secreta' }, ev: { tipo: 'commit', nivel: 'detalhe', commit: { tipo: 'feat', tamanho: 'm', arquivos: 3, mais: 120, menos: 30, assunto: 'feat: cobrança secreta', repo: 'acme/fenix-pagamentos' }, detalhe: 'segredos-clientes.csv' } },
  { type: 'estacao', id: 'mariana', estacao: { on: true, kind: 'teste' }, ev: { tipo: 'teste', ok: false, detalhe: 'rm -rf /segredo' } },
  { type: 'estacao', id: 'mariana', estacao: { on: true, kind: 'x' }, ev: { tipo: 'rm -rf /segredo' } },
  { type: 'estacao', id: 'mariana', estacao: null },
  { type: 'estacao', id: 'roberto', estacao: { on: true, kind: 'lendo' }, ev: { tipo: 'lendo' } },
  { type: 'event', event: { id: 'e1', type: 'task', agentId: 'lucas-backend', text: 'Lucas Fonseca marcou T1 como concluída: iaorg_tokenFalso123ABC' } },
  { type: 'event', event: { id: 'e2', type: 'task', agentId: 'beatriz', text: 'Beatriz Quintela marcou T3 como bloqueada: Plano de demissões' } },
  { type: 'event', event: { id: 'e3', type: 'task', agentId: 'lucas-backend', text: 'Lucas Fonseca marcou T2 como em andamento' } },
  { type: 'event', event: { id: 'e4', type: 'message', agentId: 'mariana', text: 'Mariana → Lucas: Projeto Fênix' } },
  { type: 'message', message: { from: 'mariana', to: 'lucas-backend', content: 'Plano de demissões' } },
  { type: 'notify', to: 'mariana', text: 'Nova tarefa T1: Conferir Fênix' },
  { type: 'files' }, { type: 'usage', usage: { costUsd: 9 } }, { type: 'job', job: { title: 'Projeto Fênix' } }, { type: 'routines' },
  { type: 'function', id: 'executor-noturno' }, { type: 'desconhecido', segredo: 'iaorg_tokenFalso123ABC' }, { type: 'refresh' }, null, 'texto',
];
const evs = AVISOS.map((m) => V.eventoPublico(A, m)).filter(Boolean);
const je = JSON.stringify(evs);
check('eventos sem nenhum trecho sensível', vazou(je).length === 0 || (console.log('   vazou:', vazou(je)), false));
check('eventos sem ids reais', idsVazados(je).length === 0);
const FORMAS = new Set(['{"tipo":"agente","id":"*","status":"working"}', '{"tipo":"agente","id":"*","status":"meeting"}', '{"tipo":"estacao","id":"*","ev":{"tipo":"commit","commit":{"tipo":"feat","tamanho":"m"}}}',
  '{"tipo":"estacao","id":"*","ev":{"tipo":"teste","ok":false}}', '{"tipo":"estacao","id":"*","ev":{"tipo":"sessao_fim"}}', '{"tipo":"evento","id":"*","ev":{"tipo":"tarefa_concluida"}}',
  '{"tipo":"evento","id":"*","ev":{"tipo":"tarefa_bloqueada"}}', '{"tipo":"atualizar"}']);
const formas = evs.map((e) => JSON.stringify({ ...e, ...(e.id ? { id: '*' } : {}) }));
check('só as formas de evento do contrato, exatamente', formas.length === FORMAS.size && formas.every((f) => FORMAS.has(f)) || (console.log('   formas:', formas), false));
check('avisos de quem pediu para sumir ou de funções são descartados', !evs.some((e) => e.id === V.idOpaco(A.id, 'roberto') || e.id === V.idOpaco(A.id, 'executor-noturno')));

// ---------------- HTTP: rotas reais com um servidor local ----------------
V.LIMITES.atualizarMs = 30;
const app = express();
app.use(express.json());
const requireCompany = (req, res, next) => {
  const store = { [A.id]: A, [B.id]: B }[req.headers['x-co']];
  const member = store?.getAgent(req.headers['x-membro']);
  if (!member) return res.status(401).json({ error: 'sem sessão' });
  req.company = store; req.member = member; next();
};
const bad = (res, msg, code = 400) => res.status(code).json({ error: msg });
const need = (role) => (req, res, next) => (hasRole(req.member, role) ? next() : bad(res, 'restrito', 403));
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
V.mountVitrine(app, { requireCompany, need, refresh: (s) => runtimeFor(s).pushSnapshot(), bad, wrap });
const server = http.createServer(app);
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}`;
const pedir = (method, url, body, co = A.id, membro = 'mariana') => fetch(base + url, { method, headers: { 'content-type': 'application/json', 'x-co': co, 'x-membro': membro }, body: body ? JSON.stringify(body) : undefined });

const g = await fetch(`${base}/api/vitrine/acme-teste`);
const gj = await g.text();
check('GET público responde 200 com no-store', g.status === 200 && g.headers.get('cache-control') === 'no-store');
check('GET público sem nenhum trecho sensível (com o gancho do retrato devolvendo segredo)', vazou(gj).length === 0 && idsVazados(gj).length === 0 || (console.log('   vazou:', vazou(gj)), false));
check('vitrine desligada devolve 404', (await fetch(`${base}/api/vitrine/outra-teste`)).status === 404 && (await fetch(`${base}/api/vitrine/outra-teste/eventos`)).status === 404);
check('slug inválido na consulta devolve 404', (await fetch(`${base}/api/vitrine/AB`)).status === 404);
const v = await fetch(`${base}/v/acme-teste`, { redirect: 'manual' });
check('/v/:slug redireciona para /mundo.html?v=slug', v.status === 302 && v.headers.get('location') === '/mundo.html?v=acme-teste');

check('PUT /api/vitrine recusa slug curto', (await pedir('PUT', '/api/vitrine', { slug: 'ab' })).status === 400);
check('PUT /api/vitrine recusa slug com caractere inválido', (await pedir('PUT', '/api/vitrine', { slug: 'acme_teste!' })).status === 400);
check('PUT /api/vitrine recusa slug repetido de outra empresa', (await pedir('PUT', '/api/vitrine', { slug: 'acme-teste' }, B.id)).status === 409);
check('PUT /api/vitrine recusa mundo desconhecido e nomes inválido', (await pedir('PUT', '/api/vitrine', { mundo: 'marte' })).status === 400 && (await pedir('PUT', '/api/vitrine', { nomes: 'completo' })).status === 400);
check('membro comum não mexe na vitrine', (await pedir('PUT', '/api/vitrine', { ligada: false }, A.id, 'beatriz')).status === 403);
check('PUT /api/mundo recusa mundo desconhecido', (await pedir('PUT', '/api/mundo', { mundo: 'marte' })).status === 400);
const pm = await pedir('PUT', '/api/mundo', { mundo: 'posto-orbital', estacoes: true });
check('PUT /api/mundo grava o mundo do escritório', pm.status === 200 && A.company.settings.mundo === 'posto-orbital');
const gv = await (await pedir('GET', '/api/vitrine')).json();
check('GET /api/vitrine devolve a configuração', gv.slug === 'acme-teste' && gv.ligada === true && gv.endereco === '/v/acme-teste');

// eventos em tempo real: abre o fluxo, dispara todos os avisos internos pelo hub e lê o que saiu
const recebidos = [];
let bruto = '';
const req = http.get(`${base}/api/vitrine/acme-teste/eventos`, (res) => {
  check('fluxo de eventos abre como text/event-stream sem cache', res.statusCode === 200 && /text\/event-stream/.test(res.headers['content-type']) && res.headers['cache-control'] === 'no-store');
  res.setEncoding('utf8');
  res.on('data', (c) => { bruto += c; for (const l of c.split('\n')) if (l.startsWith('data: ')) recebidos.push(JSON.parse(l.slice(6))); });
});
await espera(150);
A.state.estacoes.beatriz.commits = { docs: 5 }; // muda o retrato público: o "atualizar" tem que sair
for (const m of AVISOS) if (m && typeof m === 'object') hub.broadcast(A.id, m);
hub.broadcast(A.id, { type: 'agent', id: 'mariana', status: 'working', bubble: 'outro balão' }); // repetido: não sai de novo
hub.broadcast(B.id, { type: 'agent', id: 'mariana', status: 'thinking' }); // outra empresa (desligada)
await espera(300);
check('eventos chegam pelo fluxo', recebidos.some((e) => e.tipo === 'estacao') && recebidos.some((e) => e.tipo === 'evento') && recebidos.some((e) => e.tipo === 'agente'));
check('"atualizar" sai quando o retrato muda', recebidos.some((e) => e.tipo === 'atualizar'));
check('status repetido não é reenviado', recebidos.filter((e) => e.tipo === 'agente' && e.id === V.idOpaco(A.id, 'mariana')).length === 1);
check('nada do fluxo bruto é sensível', vazou(bruto).length === 0 && idsVazados(bruto).length === 0 || (console.log('   vazou:', vazou(bruto)), false));
check('fluxo só com as formas do contrato', recebidos.every((e) => FORMAS.has(JSON.stringify({ ...e, ...(e.id ? { id: '*' } : {}) }))));

// limite de 5 conexões por IP (já há 1 aberta)
const extras = [];
for (let i = 0; i < 4; i++) extras.push(await new Promise((ok) => { const r = http.get(`${base}/api/vitrine/acme-teste/eventos`, (res) => ok({ r, res })); }));
const sexta = await fetch(`${base}/api/vitrine/acme-teste/eventos`);
check('sexta conexão do mesmo IP recusada com 429', extras.every((x) => x.res.statusCode === 200) && sexta.status === 429);

// desligar a vitrine fecha os fluxos e passa a dar 404
let fechou = false;
req.on('close', () => { fechou = true; });
req.res?.on('end', () => { fechou = true; });
check('PUT /api/vitrine desliga', (await pedir('PUT', '/api/vitrine', { ligada: false })).status === 200);
await espera(150);
check('desligar fecha os fluxos abertos', fechou || req.res?.complete === true || req.res?.readableEnded === true);
check('desligada: retrato 404', (await fetch(`${base}/api/vitrine/acme-teste`)).status === 404);
check('ligar sem endereço é recusado', (await pedir('PUT', '/api/vitrine', { ligada: true, slug: '' })).status === 400);

// limite de 60 consultas por minuto por IP
let limitou = false;
for (let i = 0; i < 70 && !limitou; i++) limitou = (await fetch(`${base}/api/vitrine/acme-teste`)).status === 429;
check('acima de 60 consultas por minuto: 429', limitou);

// ---------------- abuso: chave do limite, mapas e conexões ----------------
const reqFalso = (sock, xff) => ({ socket: { remoteAddress: sock }, headers: xff ? { 'x-forwarded-for': xff } : {} });
check('X-Forwarded-For que não é IP não vira chave do limite', V.ipDe(reqFalso('127.0.0.1', 'x'.repeat(5000))) === '127.0.0.1' && V.ipDe(reqFalso('10.0.0.2', '1.2.3.4, <script>')) === '10.0.0.2');
check('X-Forwarded-For só vale vindo da rede privada (o proxy)', V.ipDe(reqFalso('203.0.113.9', '1.1.1.1')) === '203.0.113.9' && V.ipDe(reqFalso('127.0.0.1', '9.9.9.9, 1.1.1.1')) === '1.1.1.1');
check('IPv6 conta pelo prefixo /64 (quem tem um IPv6 tem 2^64 deles)', V.ipDe(reqFalso('2001:db8:1:2::9')) === V.ipDe(reqFalso('2001:db8:1:2:ffff:1:2:3')) && V.ipDe(reqFalso('2001:db8:1:2::9')) !== V.ipDe(reqFalso('2001:db8:1:3::9')) && V.ipDe(reqFalso('::ffff:198.51.100.7')) === '198.51.100.7');
let v6limitou = false;
for (let i = 0; i < 70 && !v6limitou; i++) v6limitou = (await fetch(`${base}/api/vitrine/acme-teste`, { headers: { 'x-forwarded-for': `2001:db8:aa:bb::${(i + 1).toString(16)}` } })).status === 429;
check('70 consultas de endereços IPv6 diferentes do mesmo /64: 429', v6limitou);
const ipsAntes = V.LIMITES.ipsNaJanela;
V.LIMITES.ipsNaJanela = 1;
check('mapa de endereços cheio: endereço novo recebe 429 (a memória não cresce sem limite)', (await fetch(`${base}/api/vitrine/acme-teste`, { headers: { 'x-forwarded-for': '198.51.100.200' } })).status === 429);
V.LIMITES.ipsNaJanela = ipsAntes;
await pedir('PUT', '/api/vitrine', { ligada: true, slug: 'acme-teste' });
const totalAntes = V.LIMITES.conexoesTotal;
V.LIMITES.conexoesTotal = 0;
check('teto global de conexões de eventos (todas as empresas): 503', (await fetch(`${base}/api/vitrine/acme-teste/eventos`, { headers: { 'x-forwarded-for': '198.51.100.201' } })).status === 503);
V.LIMITES.conexoesTotal = totalAntes;
const lento = { writableLength: 10 * 1024 * 1024, destruido: false, destroy() { this.destruido = true; }, write() { throw new Error('não devia escrever'); } };
check('quem não lê o fluxo (buffer acima do teto) é desligado', V.escreverFluxo(lento, 'data: x\n\n') === false && lento.destruido);
const normal = { writableLength: 0, escrito: '', destroy() {}, write(l) { this.escrito += l; return true; } };
check('fluxo normal recebe a linha', V.escreverFluxo(normal, 'data: y\n\n') === true && normal.escrito === 'data: y\n\n');

for (const x of extras) x.r.destroy();
req.destroy();
server.close();
console.log(fail ? `\n${fail} conferência(s) falharam` : '\nTudo certo');
process.exit(fail ? 1 : 0);
