// Teste da vitrine pública (sem rede externa: só um servidor HTTP local numa porta livre).
// Monta uma empresa cheia de texto sensível e confere que nada disso aparece no retrato público
// nem em nenhum evento que a vitrine repassa. Decisões do dono de 05/12/2026: o nível de cada pessoa e o total de
// aplausos não saem (nem de quem nunca ligou a estação); o primeiro nome de uma pessoa só com o aceite dela
// (primeiroNome), e com ele a energia e a rajada dos pedidos dela. Uso: node scripts/test-vitrine.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';

const dadosProprios = !process.env.DATA_DIR; // a pasta criada aqui é apagada no fim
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
check('retrato só com as chaves do contrato (sem aplausos)', JSON.stringify(Object.keys(r1)) === '["empresa","mundo","agentes","objetivo"]' && Object.keys(r1.empresa).join() === 'nome');
const CHAVES = 'id,nome,humano,online,cor,look,arquetipo,estacao,status';
check('cada agente só com as chaves permitidas (sem nível)', r1.agentes.every((a) => Object.keys(a).join() === CHAVES));
{ // nem nível nem total de aplausos, venha o que vier do RPG e da torcida (o gancho de nível de antes é ignorado)
  A.state.torcida = { total: 4242 };
  const comNivel = V.retratoPublico(A, { ...ctx, nivel: () => 37 });
  delete A.state.torcida;
  check('com nível no gancho e torcida guardada: o retrato não leva nível nem aplausos', !('aplausos' in comNivel) && comNivel.agentes.every((a) => !('nivel' in a)) && JSON.stringify(comNivel) === JSON.stringify(V.retratoPublico(A, ctx)));
}
{ // total da torcida guardado na empresa: só inteiro de 0 a 1e9 (fica dentro da empresa: o aviso interno o leva)
  const casos = [[{ total: 'x' }, 0], [{ total: -5 }, 0], [{ total: 12.7 }, 12], [{ total: 5e12 }, 1e9], [{ total: 'Projeto Fênix' }, 0], ['texto', 0], [{ total: 42 }, 42]];
  const certos = casos.every(([t, esperado]) => { A.state.torcida = t; return V.totalDeAplausos(A) === esperado && !('aplausos' in V.retratoPublico(A, ctx)); });
  delete A.state.torcida;
  check('total de aplausos saneado dentro da empresa (lixo 0, fração cortada, teto 1e9) e fora do retrato', certos);
}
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
const rp0 = V.retratoPublico(A, ctx);
check('nomes "primeiro", sem o aceite das pessoas: o agente de IA com o primeiro nome, as pessoas com a classe', rp0.agentes.map((a) => a.nome).join('|') === 'Baluarte Veterano|Aprendiz|Lucas');
A.state.estacoes.beatriz.primeiroNome = 'true'; // só o verdadeiro de verdade vale
check('aceite que não é verdadeiro (texto "true") não vale: a classe', V.retratoPublico(A, ctx).agentes[1].nome === 'Aprendiz');
A.state.estacoes.mariana.primeiroNome = true;
A.state.estacoes.beatriz.primeiroNome = true;
const rp = JSON.stringify(V.retratoPublico(A, ctx));
check('nomes "primeiro", com o aceite: só o primeiro nome', rp.includes('"Mariana"') && rp.includes('"Beatriz"') && rp.includes('"Lucas"') && !/Albuquerque|Teixeira|Fonseca|Quintela/.test(rp));
A.company.settings.vitrine.nomes = 'classe';
check('com o aceite, mas a empresa em "classe": a classe', V.retratoPublico(A, ctx).agentes.map((a) => a.nome).join('|') === 'Baluarte Veterano|Aprendiz|Agente de IA');
A.company.settings.vitrine.nomes = 'primeiro';
// O nome de quem entrou sem nome no Keycloak é o e-mail (server/auth.js); "primeiro" não pode publicá-lo, nem com o aceite.
const nomeBeatriz = A.getAgent('beatriz').name;
for (const nomeRuim of ['beatriz.q@acme-secreta.com.br', '<img/src=x/onerror=alert(1)>', 'bquintela1987']) {
  A.getAgent('beatriz').name = nomeRuim;
  const rr = V.retratoPublico(A, ctx);
  const bea = rr.agentes.find((x) => x.id === V.idOpaco(A.id, 'beatriz'));
  check(`nomes "primeiro": "${nomeRuim}" não sai (cai para a classe)`, !JSON.stringify(rr).includes(nomeRuim) && !JSON.stringify(rr).includes('acme-secreta') && bea?.nome === 'Aprendiz');
}
A.getAgent('beatriz').name = nomeBeatriz;
delete A.state.estacoes.mariana.primeiroNome;
delete A.state.estacoes.beatriz.primeiroNome;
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
  // da estação nova: gesto, assinatura do pedido, subagentes em paralelo; do RPG, o nível; da torcida, o aplauso
  { type: 'estacao', id: 'mariana', estacao: { on: true, kind: 'gesto' }, ev: { tipo: 'gesto', gesto: 'comemorar', detalhe: 'segredos-clientes.csv' } },
  { type: 'estacao', id: 'mariana', estacao: { on: true, kind: 'gesto' }, ev: { tipo: 'gesto', gesto: 'rm -rf /segredo' } },
  { type: 'estacao', id: 'mariana', estacao: { on: true, kind: 'pedido' }, ev: { tipo: 'pedido', nivel: 'detalhe', assinatura: { energia: 0.8, escala: 'epica', intencao: 'consertar', rajada: 3, foco: ['dados', 'ia'], runas: ['torre', 'castelo'], texto: 'Projeto Fênix' }, detalhe: 'migrar o banco' } },
  { type: 'estacao', id: 'mariana', estacao: { on: true, kind: 'agente' }, ev: { tipo: 'agente', paralelo: 99, detalhe: 'executor-noturno' } },
  { type: 'estacao', id: 'mariana', estacao: { on: true, kind: 'agente' }, ev: { tipo: 'agente', paralelo: 'Projeto Fênix' } },
  { type: 'estacao', id: 'roberto', estacao: { on: true, kind: 'gesto' }, ev: { tipo: 'gesto', gesto: 'acenar' } },
  { type: 'rpg', id: 'mariana', nivel: 7, titulo: 'balão confidencial' },
  { type: 'rpg', id: 'roberto', nivel: 9, titulo: 'cliente VIP Zeta' },
  { type: 'rpg', id: 'lucas-backend', nivel: 61, titulo: 'Backend sênior' },
  { type: 'rpg', id: 'executor-noturno', nivel: 3 },
  { type: 'aplauso', total: 5e12, n: 999, de: 'mariana@acme-secreta.com.br' },
  { type: 'aplauso', total: 3, n: 0 },
];
const evs = AVISOS.map((m) => V.eventoPublico(A, m)).filter(Boolean);
const je = JSON.stringify(evs);
check('eventos sem nenhum trecho sensível', vazou(je).length === 0 || (console.log('   vazou:', vazou(je)), false));
check('eventos sem ids reais', idsVazados(je).length === 0);
const FORMAS = new Set(['{"tipo":"agente","id":"*","status":"working"}', '{"tipo":"agente","id":"*","status":"meeting"}', '{"tipo":"estacao","id":"*","ev":{"tipo":"commit","commit":{"tipo":"feat","tamanho":"m"}}}',
  '{"tipo":"estacao","id":"*","ev":{"tipo":"teste","ok":false}}', '{"tipo":"estacao","id":"*","ev":{"tipo":"sessao_fim"}}', '{"tipo":"evento","id":"*","ev":{"tipo":"tarefa_concluida"}}',
  '{"tipo":"evento","id":"*","ev":{"tipo":"tarefa_bloqueada"}}', '{"tipo":"atualizar"}',
  '{"tipo":"estacao","id":"*","ev":{"tipo":"gesto","gesto":"comemorar"}}',
  '{"tipo":"estacao","id":"*","ev":{"tipo":"pedido","assinatura":{"energia":0.8,"escala":"epica","intencao":"consertar","rajada":3}}}',
  '{"tipo":"estacao","id":"*","ev":{"tipo":"agente","paralelo":12}}', '{"tipo":"estacao","id":"*","ev":{"tipo":"agente"}}',
  '{"tipo":"aplauso","n":50}']);
const formas = evs.map((e) => JSON.stringify({ ...e, ...(e.id ? { id: '*' } : {}) }));
check('só as formas de evento do contrato, exatamente', formas.length === FORMAS.size && formas.every((f) => FORMAS.has(f)) || (console.log('   formas:', formas), false));
check('avisos de quem pediu para sumir ou de funções são descartados', !evs.some((e) => e.id === V.idOpaco(A.id, 'roberto') || e.id === V.idOpaco(A.id, 'executor-noturno')));
{ // casos de borda do que é novo, um a um
  const est = (ev) => V.eventoPublico(A, { type: 'estacao', id: 'mariana', estacao: { on: true, kind: ev.tipo }, ev });
  check('pedido: foco e runas nunca saem, nem válidos', !('foco' in est({ tipo: 'pedido', assinatura: { energia: 1, foco: ['dados'], runas: ['torre'] } }).ev.assinatura) && !('runas' in est({ tipo: 'pedido', assinatura: { runas: ['fogo'] } }).ev.assinatura));
  check('pedido sem assinatura ou com assinatura que não é objeto: só o tipo', ['Projeto Fênix', [1, 2], null, 7, undefined].every((x) => JSON.stringify(est({ tipo: 'pedido', assinatura: x }).ev) === '{"tipo":"pedido"}'));
  check('pedido com campos de lixo: valores padrão da lista', JSON.stringify(est({ tipo: 'pedido', assinatura: { energia: 'rm -rf /segredo', escala: 'Projeto Fênix', intencao: 'migrar o banco', rajada: 1e9 } }).ev.assinatura) === '{"energia":0.15,"escala":"media","intencao":"conversar","rajada":20}');
  const par = (p) => est({ tipo: 'agente', paralelo: p }).ev.paralelo;
  check('paralelo: 0, negativo e lixo somem; 2,9 vira 2; 13 vira 12', par(0) === undefined && par(-4) === undefined && par('x') === undefined && par(null) === undefined && par(2.9) === 2 && par(1) === 1 && par(12) === 12 && par(13) === 12);
  check('gesto: só os quatro da lista', ['comemorar', 'acenar', 'pensar', 'forjar'].every((g) => est({ tipo: 'gesto', gesto: g }).ev.gesto === g) && ['', 'COMEMORAR', 'dançar', null, 7].every((g) => est({ tipo: 'gesto', gesto: g }) === null));
  check('gesto com estações desligadas na empresa não sai', (() => { A.company.settings.estacoes = false; const r = est({ tipo: 'gesto', gesto: 'acenar' }); A.company.settings.estacoes = true; return r === null; })());
  check('nível: a subida de nível não sai, nem válida, nem de quem nunca ligou a estação', [7, 60, 1, '7', 0, 61, 7.5, null].every((n) => V.eventoPublico(A, { type: 'rpg', id: 'mariana', nivel: n, titulo: 'Plano de demissões' }) === null) && V.eventoPublico(A, { type: 'rpg', id: 'lucas-backend', nivel: 9 }) === null);
  const apl = (m) => JSON.stringify(V.eventoPublico(A, { type: 'aplauso', ...m }));
  check('aplauso: só o n (teto 50); n abaixo de 1 some; o total nunca sai', apl({ n: 0, total: 3 }) === 'null' && apl({ n: 'x' }) === 'null' && apl({ n: 2, total: 'x' }) === '{"tipo":"aplauso","n":2}' && apl({ n: 2.7, total: 9 }) === '{"tipo":"aplauso","n":2}' && apl({ n: 1e6, total: 1e20 }) === '{"tipo":"aplauso","n":50}');
}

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
const mapas = V.mountVitrine(app, { requireCompany, need, refresh: (s) => runtimeFor(s).pushSnapshot(), bad, wrap });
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

// ---------------- o nível de RPG no tempo real do servidor (gancho do retrato) não sai ----------------
// Endereços da rede de documentação (198.51.100.x) pelo X-Forwarded-For: o 127.0.0.1 já gastou as 60 consultas do minuto.
// A Beatriz nunca ligou a estação (sem sessão nenhuma) e tem nível pelas tarefas: nem ela nem ninguém aparece com nível.
const xff = (ip) => ({ 'x-forwarded-for': ip });
snapshotHooks.push((store, a) => (store === A ? { rpg: { nivel: { mariana: 7, beatriz: 9, 'lucas-backend': 12 }[a.id], titulo: 'balão confidencial', xp: 1234 } } : null));
const gn = await fetch(`${base}/api/vitrine/acme-teste`, { headers: xff('198.51.100.67') });
const gnt = await gn.text();
const gnj = JSON.parse(gnt);
const semNivel = (r) => r.agentes.length > 0 && r.agentes.every((x) => !('nivel' in x));
check('GET público com o RPG dando nível a todos (a Beatriz nunca ligou a estação): ninguém aparece com nível, nem título, nem pontos', gn.status === 200 && !A.state.estacoes.beatriz.sessoes && semNivel(gnj) && !/"nivel"|1234/.test(gnt) && vazou(gnt).length === 0 || (console.log('   retrato:', gnt.slice(0, 300)), false));
check('retrato sem ctx (como a ponte chama), com o tempo real do servidor: sem nível', semNivel(V.retratoPublico(A)));

// ---------------- torcida: aplauso anônimo pela rota pública ----------------
V.LIMITES.aplausoLoteMs = 300;
const aplaudirHttp = (ip, slug = 'acme-teste', corpo) => fetch(`${base}/api/vitrine/${slug}/aplauso`, { method: 'POST', headers: { ...xff(ip), 'content-type': 'application/json' }, body: corpo ? JSON.stringify(corpo) : undefined });
const torcida = [];
let brutoTorcida = '';
const reqT = http.get(`${base}/api/vitrine/acme-teste/eventos`, { headers: xff('198.51.100.50') }, (res) => {
  res.setEncoding('utf8');
  res.on('data', (c) => { brutoTorcida += c; for (const l of c.split('\n')) if (l.startsWith('data: ')) torcida.push(JSON.parse(l.slice(6))); });
});
await espera(150);
const total0 = V.totalDeAplausos(A);
const a1 = await aplaudirHttp('198.51.100.60', 'acme-teste', { n: 1000, total: 5e8, texto: 'Projeto Fênix' });
check('aplauso aceito: 204, sem corpo, sem cache', a1.status === 204 && (await a1.text()) === '' && a1.headers.get('cache-control') === 'no-store');
check('o corpo do pedido é ignorado: conta 1', V.totalDeAplausos(A) === total0 + 1);
const a2 = await aplaudirHttp('198.51.100.60');
const ra = Number(a2.headers.get('retry-after'));
check('segundo aplauso do mesmo endereço antes de 5 s: 429 com Retry-After de 1 a 5', a2.status === 429 && ra >= 1 && ra <= 5 && V.totalDeAplausos(A) === total0 + 1);
check('outro endereço aplaude: 204 e conta', (await aplaudirHttp('198.51.100.61')).status === 204 && V.totalDeAplausos(A) === total0 + 2);
check('vitrine desligada: 404 e nada conta', (await aplaudirHttp('198.51.100.62', 'outra-teste')).status === 404 && V.totalDeAplausos(B) === 0);
check('endereço de vitrine inválido: 404', (await aplaudirHttp('198.51.100.63', 'AB')).status === 404);
await espera(500);
const lotes = torcida.filter((e) => e.tipo === 'aplauso');
check('os aplausos de um segundo saem num aviso só ({ tipo, n }, sem o total)', lotes.length === 1 && JSON.stringify(lotes[0]) === '{"tipo":"aplauso","n":2}' || (console.log('   lotes:', lotes), false));
check('o total fica guardado na empresa e não sai no retrato', A.state.torcida?.total === total0 + 2 && !('aplausos' in (await (await fetch(`${base}/api/vitrine/acme-teste`, { headers: xff('198.51.100.64') })).json())));
// teto por empresa, que vale para o servidor e para a ponte somados
const tetoAntes = V.LIMITES.aplausosPorMinutoEmpresa;
V.LIMITES.aplausosPorMinutoEmpresa = 3;
const a3 = await aplaudirHttp('198.51.100.65');
const a4 = await aplaudirHttp('198.51.100.66');
check('teto da empresa no minuto: o terceiro entra, o quarto recebe 429 com Retry-After 60', a3.status === 204 && a4.status === 429 && a4.headers.get('retry-after') === '60' && V.totalDeAplausos(A) === total0 + 3);
check('ponte com a empresa no teto: receberAplausos devolve 0', V.receberAplausos(A, 10) === 0 && V.totalDeAplausos(A) === total0 + 3);
V.LIMITES.aplausosPorMinutoEmpresa = tetoAntes;
check('ponte: receberAplausos soma e devolve quantos entraram', V.receberAplausos(A, 10) === 10 && V.totalDeAplausos(A) === total0 + 13);
check('ponte: pedido acima do teto entra só até o teto do minuto', V.receberAplausos(A, 500) === tetoAntes - 13 && V.totalDeAplausos(A) === total0 + tetoAntes);
check('ponte: lixo, zero, negativo, vitrine desligada ou sem empresa dão 0', [V.receberAplausos(A, 'x'), V.receberAplausos(A, 0), V.receberAplausos(A, -3), V.receberAplausos(B, 5), V.receberAplausos(null, 5), V.receberAplausos({}, 5)].every((n) => n === 0));
{ // torcida estragada no estado (texto, número, lista): a soma não derruba a ponte nem a rota, e o total sobrevive à gravação
  const C = createCompany('empresa-torcida-teste', 'Torcida Teste');
  C.company.settings.vitrine = { ligada: true, slug: 'torcida-teste' };
  const ponteOk = ['Projeto Fênix', 7, true, [], [5]].every((ruim) => {
    C.state.torcida = ruim;
    let n; try { n = V.receberAplausos(C, 2); } catch { return false; }
    return n === 2 && V.totalDeAplausos(C) === 2 && JSON.parse(JSON.stringify(C.state)).torcida?.total === 2;
  });
  check('ponte com a torcida estragada (texto, número, lista): soma sem erro e o total sobrevive à gravação', ponteOk);
  C.state.torcida = 'Projeto Fênix';
  let pediuGravar = 0;
  C.save = function () { pediuGravar++; return Object.getPrototypeOf(this).save.call(this); };
  const rc = await aplaudirHttp('198.51.100.70', 'torcida-teste');
  const corpoRc = await rc.text();
  check('rota com a torcida estragada: 204, corpo vazio (sem eco do estado) e o total recomeça em 1', rc.status === 204 && corpoRc === '' && V.totalDeAplausos(C) === 1);
  await espera(400); // a gravação da empresa é adiada em 250 ms
  delete C.save;
  const noDisco = JSON.parse(fs.readFileSync(C.file, 'utf8')).torcida;
  check('o aplauso pede para gravar e o total chega ao disco', pediuGravar >= 1 && noDisco?.total === 1);
}
const ipsAntesAplauso = V.LIMITES.ipsNaJanela;
V.LIMITES.ipsNaJanela = 1;
const cheio = await aplaudirHttp('198.51.100.50');
check('mapa de quem aplaudiu cheio: endereço novo recebe 429 (a memória não cresce sem limite)', cheio.status === 429 && cheio.headers.get('retry-after') === '5');
V.LIMITES.ipsNaJanela = ipsAntesAplauso;
await espera(500);
const ultimo = torcida.filter((e) => e.tipo === 'aplauso').at(-1);
check('segundo lote: n com teto de 50, e o total certo só dentro da empresa', JSON.stringify(ultimo) === '{"tipo":"aplauso","n":50}' && V.totalDeAplausos(A) === total0 + tetoAntes || (console.log('   último:', ultimo), false));
check('fluxo da torcida: só aplauso (tipo e n) e atualizar, nada sensível', torcida.every((e) => (e.tipo === 'aplauso' && Object.keys(e).join() === 'tipo,n') || JSON.stringify(e) === '{"tipo":"atualizar"}') && vazou(brutoTorcida).length === 0 && idsVazados(brutoTorcida).length === 0);
reqT.destroy();
// A limpeza dos mapas do limite (auditoria de 03/12, mutante R9 vivo): com o relógio adiantado, quem aplaudiu sai do mapa
// passados 5 s e quem consultou, passado o minuto da janela. Sem a limpeza, os dois mapas só cresceriam até o teto, e
// depois disso todo endereço novo receberia 429. A empresa acme-teste está no teto do minuto: o aplauso vai à outra.
{
  const fresco = '198.51.100.90';
  const consulta = await fetch(`${base}/api/vitrine/acme-teste`, { headers: xff(fresco) });
  const aplauso = await aplaudirHttp(fresco, 'torcida-teste');
  const agoraL = Date.now();
  const m0 = mapas.limparMapas(agoraL);
  const m1 = mapas.limparMapas(agoraL + V.LIMITES.aplausoPorIpMs + 1000);
  const m2 = mapas.limparMapas(agoraL + 61_000);
  check(`limpeza dos mapas: agora ${m0.aplausos} aplauso(s) e ${m0.consultas} consulta(s); 6 s depois, ${m1.aplausos} e ${m1.consultas}; passado o minuto, ${m2.aplausos} e ${m2.consultas}`,
    consulta.status === 200 && aplauso.status === 204 && m0.aplausos >= 1 && m0.consultas >= 1 && m1.aplausos === 0 && m1.consultas >= 1 && m2.aplausos === 0 && m2.consultas === 0);
}

const lento = { writableLength: 10 * 1024 * 1024, destruido: false, destroy() { this.destruido = true; }, write() { throw new Error('não devia escrever'); } };
check('quem não lê o fluxo (buffer acima do teto) é desligado', V.escreverFluxo(lento, 'data: x\n\n') === false && lento.destruido);
const normal = { writableLength: 0, escrito: '', destroy() {}, write(l) { this.escrito += l; return true; } };
check('fluxo normal recebe a linha', V.escreverFluxo(normal, 'data: y\n\n') === true && normal.escrito === 'data: y\n\n');

for (const x of extras) x.r.destroy();
req.destroy();
server.close();
if (dadosProprios) fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true });
console.log(fail ? `\n${fail} conferência(s) falharam` : '\nTudo certo');
process.exit(fail ? 1 : 0);
