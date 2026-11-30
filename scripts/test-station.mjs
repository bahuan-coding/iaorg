// Teste da estação ao vivo (sem rede externa: o servidor de teste escuta só em 127.0.0.1).
// Cobre: a redução de cada evento do Claude Code nos três níveis (o que é privado nunca sai), a paridade da
// classificação de commit entre o hook e public/arquetipos.js, as recusas do POST e o arquétipo saindo da contagem.
// Uso: node scripts/test-station.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Pasta de dados própria: o teste cria uma empresa e não pode tocar em dados de verdade.
process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-teste-estacao-'));
process.env.APP_SECRET ||= 'teste';

const hook = await import('../plugins/iaorg/hooks/estacao.mjs');
const arq = await import('../public/arquetipos.js');
const est = await import('../server/station.js');
const { createCompany } = await import('../server/companies.js');
const { createToken } = await import('../server/tokens.js');
const { hub, snapshotHooks } = await import('../server/engine.js');
const express = (await import('express')).default;

let fail = 0;
const check = (label, ok) => { console.log(`${ok ? 'OK  ' : 'FALHOU'} ${label}`); if (!ok) fail++; };

// ---------------- 1. redução nos três níveis ----------------
const S = { pedido: 'SEGREDO-PEDIDO', conteudo: 'SEGREDO-CONTEUDO', saida: 'SEGREDO-SAIDA', pasta: 'pasta-sigilosa', busca: 'SEGREDO-BUSCA', url: 'SEGREDO-URL', env: 'SEGREDO-ENV', assunto: 'ASSUNTO-SO-NO-DETALHE' };
const cwd = `/home/fulano/${S.pasta}/loja`;
const arquivo = `${cwd}/src/pagamento.js`;
const casos = [
  ['SessionStart', { hook_event_name: 'SessionStart', source: 'startup' }, 'sessao_inicio'],
  ['UserPromptSubmit', { hook_event_name: 'UserPromptSubmit', prompt: `faça isso ${S.pedido}` }, 'pedido'],
  ['Read', { hook_event_name: 'PostToolUse', tool_name: 'Read', tool_input: { file_path: arquivo }, tool_response: { file: { content: S.conteudo } } }, 'lendo'],
  ['Grep', { hook_event_name: 'PostToolUse', tool_name: 'Grep', tool_input: { pattern: S.busca, path: cwd }, tool_response: { content: S.conteudo } }, 'buscando'],
  ['Glob', { hook_event_name: 'PostToolUse', tool_name: 'Glob', tool_input: { pattern: `**/${S.busca}*` }, tool_response: { filenames: [arquivo] } }, 'buscando'],
  ['Edit', { hook_event_name: 'PostToolUse', tool_name: 'Edit', tool_input: { file_path: arquivo, old_string: S.conteudo, new_string: S.conteudo }, tool_response: { filePath: arquivo } }, 'editando'],
  ['Write', { hook_event_name: 'PostToolUse', tool_name: 'Write', tool_input: { file_path: arquivo, content: S.conteudo }, tool_response: {} }, 'editando'],
  ['NotebookEdit', { hook_event_name: 'PostToolUse', tool_name: 'NotebookEdit', tool_input: { notebook_path: `${cwd}/a.ipynb`, new_source: S.conteudo } }, 'editando'],
  ['WebFetch', { hook_event_name: 'PostToolUse', tool_name: 'WebFetch', tool_input: { url: `https://x.com/${S.url}`, prompt: S.pedido }, tool_response: S.conteudo }, 'web'],
  ['WebSearch', { hook_event_name: 'PostToolUse', tool_name: 'WebSearch', tool_input: { query: S.busca } }, 'web'],
  ['SubagentStart', { hook_event_name: 'SubagentStart', agent_type: S.busca }, 'agente'],
  ['Bash outro', { hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: `echo ${S.env}=$HOME` }, tool_response: { stdout: S.saida, stderr: S.saida, interrupted: false } }, 'terminal'],
  ['Bash teste ok', { hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: 'npm test' }, tool_response: { stdout: S.saida, stderr: '', interrupted: false } }, 'teste'],
  ['Bash teste falha', { hook_event_name: 'PostToolUseFailure', tool_name: 'Bash', tool_input: { command: 'node --test' }, error: S.saida, tool_response: { stdout: S.saida } }, 'teste'],
  ['Bash commit', { hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: `git add -A && git commit -m "fix: ${S.assunto}"` }, tool_response: { stdout: S.saida } }, 'commit'],
  ['Bash push', { hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: 'git push origin main' }, tool_response: { stdout: S.saida } }, 'push'],
  ['Bash pr', { hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: `gh pr create --title "${S.assunto}" --body x` }, tool_response: { stdout: S.saida } }, 'pr'],
  ['Stop', { hook_event_name: 'Stop', last_assistant_message: S.conteudo }, 'ocioso'],
  ['SessionEnd', { hook_event_name: 'SessionEnd', reason: 'logout' }, 'sessao_fim'],
];
const extras = {
  repo: 'loja',
  commit: { assunto: `fix: ${S.assunto}`, arquivos: [{ arquivo: 'src/pagamento.js', mais: 10, menos: 4 }, { arquivo: 'src/caixa.js', mais: 2, menos: 0 }] },
  historico: { feat: 3, fix: 9, desconhecido: 50 },
};
const SEMPRE_PROIBIDO = [S.pedido, S.conteudo, S.saida, S.pasta, S.busca, S.url, S.env, '/home/', 'HOME'];
const CHAVES = { presenca: ['v', 'nivel', 'tipo'], atividade: ['v', 'nivel', 'tipo', 'ok', 'commit', 'historico'], detalhe: ['v', 'nivel', 'tipo', 'ok', 'commit', 'historico', 'detalhe'] };
for (const nivel of hook.NIVEIS) {
  let tudoLimpo = true;
  let chavesOk = true;
  let tiposOk = true;
  for (const [nome, entrada, tipo] of casos) {
    const evs = hook.reduzir({ session_id: 's1', cwd, ...entrada }, nivel, extras);
    const txt = JSON.stringify(evs);
    if (SEMPRE_PROIBIDO.some((p) => txt.includes(p))) { tudoLimpo = false; console.log(`   vazou em ${nome}/${nivel}: ${txt}`); }
    if (nivel !== 'detalhe' && txt.includes(S.assunto)) { tudoLimpo = false; console.log(`   assunto fora do detalhe em ${nome}/${nivel}`); }
    if (evs.some((e) => Object.keys(e).some((k) => !CHAVES[nivel].includes(k)))) { chavesOk = false; console.log(`   chave fora da lista em ${nome}/${nivel}: ${txt}`); }
    const esperado = nivel === 'presenca' ? (['sessao_inicio', 'sessao_fim', 'ocioso'].includes(tipo) ? tipo : 'ativo') : tipo;
    if (evs.length !== 1 || evs[0].tipo !== esperado) { tiposOk = false; console.log(`   ${nome}/${nivel}: esperava ${esperado}, veio ${txt}`); }
    // e o servidor aceita exatamente o que o hook monta
    try { est.validarEvento(evs[0]); } catch (e) { tiposOk = false; console.log(`   servidor recusou ${nome}/${nivel}: ${e.message}`); }
  }
  check(`[${nivel}] pedido, conteúdo, saída, busca, URL, ambiente e caminhos nunca saem`, tudoLimpo);
  check(`[${nivel}] só chaves da lista do nível`, chavesOk);
  check(`[${nivel}] cada evento do Claude Code vira o tipo do contrato`, tiposOk);
}
const det = (i) => hook.reduzir({ cwd, ...casos[i][1] }, 'detalhe', extras)[0];
const ativ = (i) => hook.reduzir({ cwd, ...casos[i][1] }, 'atividade', extras)[0];
check('[detalhe] Read leva só o nome do arquivo, sem pasta', det(2).detalhe === 'pagamento.js');
check('[atividade] Read não leva nome de arquivo', !('detalhe' in ativ(2)));
check('[detalhe] commit leva assunto e repositório', det(14).commit.assunto === `fix: ${S.assunto}` && det(14).commit.repo === 'loja');
check('[atividade] commit leva tipo e tamanho, sem assunto nem repositório', JSON.stringify(ativ(14).commit) === JSON.stringify({ tipo: 'fix', tamanho: 'p', arquivos: 2, mais: 12, menos: 4 }));
check('teste ok / teste falha', ativ(12).ok === true && ativ(13).ok === false);
check('histórico só com tipos conhecidos', JSON.stringify(ativ(0).historico) === JSON.stringify({ feat: 3, fix: 9 }));
check('presença não leva histórico', !('historico' in hook.reduzir({ cwd, ...casos[0][1] }, 'presenca', extras)[0]));
check('commit e push no mesmo comando viram dois eventos', hook.reduzir({ hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: 'git commit -m x && git push' } }, 'atividade', extras).map((e) => e.tipo).join() === 'commit,push');
check('"git commit --dry-run" não é commit', hook.reduzir({ hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: 'git commit --dry-run' } }, 'atividade')[0].tipo === 'terminal');
check('ferramenta desconhecida não manda nada', hook.reduzir({ hook_event_name: 'PostToolUse', tool_name: 'mcp__x__y', tool_input: { a: S.conteudo } }, 'detalhe').length === 0);

// ---------------- 2. paridade da classificação ----------------
const tabela = [
  ['feat: nova tela', []], ['fix(api): corrige login', []], ['refactor!: troca o motor', []], ['perf: cache de consultas', []],
  ['test: cobre o caixa', []], ['docs: guia', []], ['chore: bump', []], ['build: docker', []], ['ci: ajusta pipeline', []],
  ['revert: volta x', []], ['hotfix: urgente', []], ['style: espaços', []], ['Feature: algo', []], ['wip: qualquer', []],
  ['ajustes', ['src/a.test.js', 'tests/b.js']], ['ajustes', ['README.md', 'docs/x.md']], ['ajustes', ['package.json', 'pnpm-lock.yaml']],
  ['ajustes', ['.github/workflows/ci.yml']], ['corrige o erro do caixa', ['src/caixa.js']], ['refatora o módulo', ['src/a.js']],
  ['otimiza a consulta', ['src/a.js']], ['mais testes', ['src/a.js']], ['atualiza o readme', ['src/a.js']], ['atualiza deps', ['src/a.js']],
  ['adiciona carrinho', ['src/a.js']], ['', []], ['Merge branch x', ['src/a.js', 'README.md']], ['ajustes', ['test-soma.mjs']],
];
const difs = tabela.filter(([s, f]) => hook.classificarCommit(s, f) !== arq.classificarCommit(s, f));
check(`classificarCommit igual no hook e em public/arquetipos.js (${tabela.length} casos)`, !difs.length);
if (difs.length) console.log('   diferentes:', difs);
const tams = [[0, 0], [30, 0], [20, 11], [300, 0], [150, 151], [5000, 1], ['7', '3'], [undefined, undefined]];
check(`tamanhoCommit igual (${tams.length} casos)`, tams.every(([a, b]) => hook.tamanhoCommit(a, b) === arq.tamanhoCommit(a, b)));

// ---------------- 3. validação pura ----------------
const recusa = (b) => { try { est.validarEvento(b); return false; } catch { return true; } };
check('valida: tipo inválido é recusado', recusa({ v: 1, tipo: 'apagar_tudo' }) && recusa({ v: 1, tipo: 'tarefa_concluida' }));
check('valida: texto com mais de 120 caracteres é recusado', recusa({ v: 1, nivel: 'detalhe', tipo: 'commit', commit: { assunto: 'x'.repeat(121) } }));
check('valida: caractere de controle é recusado', recusa({ v: 1, nivel: 'detalhe', tipo: 'lendo', detalhe: 'a\nb' }));
check('valida: nível desconhecido é recusado', recusa({ v: 1, nivel: 'tudo', tipo: 'lendo' }));
const semDetalhe = est.validarEvento({ v: 1, nivel: 'atividade', tipo: 'commit', commit: { tipo: 'fix', tamanho: 'm', arquivos: 3, mais: 120, menos: 30, assunto: 'segredo', repo: 'r' }, detalhe: 'x', extra: 'y' });
check('valida: fora do detalhe, assunto, repo e detalhe são descartados', !JSON.stringify(semDetalhe).includes('segredo') && !('detalhe' in semDetalhe) && !('extra' in semDetalhe) && !('repo' in semDetalhe.commit));
check('valida: números limitados e tipo de commit por lista', (() => { const e = est.validarEvento({ tipo: 'commit', commit: { tipo: 'hack', tamanho: 'xl', arquivos: -5, mais: 1e12 } }); return e.commit.tipo === 'chore' && e.commit.tamanho === 'p' && e.commit.arquivos === 0 && e.commit.mais === 1_000_000; })());
check('valida: presença rebaixa atividade para "ativo"', est.validarEvento({ nivel: 'presenca', tipo: 'commit', commit: { tipo: 'fix' } }).tipo === 'ativo' && !('commit' in est.validarEvento({ nivel: 'presenca', tipo: 'commit', commit: { tipo: 'fix' } })));

// ---------------- 4. o POST de verdade ----------------
const store = createCompany('empresa-teste-estacao', 'Teste');
store.state.agents.push(
  { id: 'ana', kind: 'human', userSub: 'sub-ana', appRole: 'owner', name: 'Ana', role: 'Dona', color: '#123456' },
  { id: 'beto', kind: 'human', userSub: 'sub-beto', appRole: 'member', name: 'Beto', role: 'Dev', color: '#654321' },
  { id: 'robo', kind: 'ai', name: 'Robô', role: 'Revisor', color: '#111111' },
);
const tokAna = createToken(store, store.getAgent('ana'), { name: 'notebook', level: 'read' }).token;
const tokBeto = createToken(store, store.getAgent('beto'), { name: 'notebook', level: 'read' }).token;
const avisos = [];
hub.taps.push((companyId, msg) => { if (companyId === store.id) avisos.push(msg); });
let refreshes = 0;

const app = express();
app.use(express.json());
const requireCompany = (req, res, next) => { req.company = store; req.member = store.getAgent(req.headers['x-membro']); return req.member ? next() : res.status(401).end(); };
est.mountStation(app, { requireCompany, need: () => (q, r, n) => n(), refresh: () => { refreshes++; }, bad: (res, msg, code = 400) => res.status(code).json({ error: msg }), wrap: (fn) => fn });
const servidor = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
const base = `http://127.0.0.1:${servidor.address().port}`;
const post = (tok, body) => fetch(`${base}/api/estacao/evento`, { method: 'POST', headers: { 'content-type': 'application/json', ...(tok ? { authorization: `Bearer ${tok}` } : {}) }, body: JSON.stringify(body) }).then((r) => r.status);
const put = (quem, body) => fetch(`${base}/api/estacao`, { method: 'PUT', headers: { 'content-type': 'application/json', 'x-membro': quem }, body: JSON.stringify(body) }).then((r) => r.json());
const get = (quem) => fetch(`${base}/api/estacao`, { headers: { 'x-membro': quem } }).then((r) => r.json());

check('POST válido → 204', await post(tokAna, { v: 1, nivel: 'atividade', tipo: 'sessao_inicio', historico: { fix: 10, feat: 2 } }) === 204);
check('POST tipo inválido → 400', await post(tokAna, { v: 1, tipo: 'tarefa_concluida' }) === 400);
check('POST texto longo → 400', await post(tokAna, { v: 1, nivel: 'detalhe', tipo: 'editando', detalhe: 'y'.repeat(200) }) === 400);
check('POST sem token → 401', await post(null, { v: 1, tipo: 'lendo' }) === 401);
check('POST token ruim → 401', await post('iaorg_' + 'x'.repeat(32), { v: 1, tipo: 'lendo' }) === 401);
check('POST token mal formado → 401', await post('abc', { v: 1, tipo: 'lendo' }) === 401);
await put('beto', { pausada: true });
check('POST de pessoa pausada → 403', await post(tokBeto, { v: 1, tipo: 'lendo' }) === 403);
await put('beto', { pausada: false });
check('POST depois de despausar → 204', await post(tokBeto, { v: 1, tipo: 'lendo' }) === 204);
store.company.settings.estacoes = false;
check('POST com estações desligadas na empresa → 403', await post(tokBeto, { v: 1, tipo: 'lendo' }) === 403);
delete store.company.settings.estacoes;

// aviso em tempo real: sem texto livre, mesmo no nível detalhe
avisos.length = 0;
check('POST commit no nível detalhe → 204', await post(tokAna, { v: 1, nivel: 'detalhe', tipo: 'commit', commit: { tipo: 'feat', tamanho: 'g', arquivos: 9, mais: 400, menos: 10, assunto: 'ASSUNTO-INTERNO', repo: 'REPO-INTERNO' } }) === 204);
const aviso = avisos.find((m) => m.type === 'estacao');
check('aviso em tempo real { type: estacao, id, estacao, ev } sem texto livre', aviso && aviso.id === 'ana' && aviso.estacao?.on && aviso.estacao.kind === 'commit' && aviso.ev.commit.tipo === 'feat' && !JSON.stringify(aviso).includes('INTERNO'));
const diario = store.state.events.filter((e) => e.type === 'estacao');
check('commit no diário de obra, com assunto só porque o nível é detalhe', diario.length === 1 && diario[0].text.includes('ASSUNTO-INTERNO') && diario[0].text.includes('REPO-INTERNO'));
await post(tokAna, { v: 1, nivel: 'atividade', tipo: 'commit', commit: { tipo: 'fix', tamanho: 'p', arquivos: 1, mais: 2, menos: 1, assunto: 'ASSUNTO-PROIBIDO' } });
check('no nível atividade o diário não tem assunto', !store.state.events.some((e) => e.text.includes('ASSUNTO-PROIBIDO')) && !JSON.stringify(store.state.estacoes).includes('ASSUNTO-PROIBIDO'));
await post(tokAna, { v: 1, nivel: 'atividade', tipo: 'push' });
check('push entra no diário', store.state.events.some((e) => e.type === 'estacao' && /enviou o código/.test(e.text)));
check('commit pede atualização do retrato (arquétipo pode mudar)', refreshes >= 2);

// ---------------- 5. arquétipo saindo da contagem ----------------
const retrato = (id) => Object.assign({}, ...snapshotHooks.map((fn) => fn(store, store.getAgent(id)) || {}));
check('contagem = histórico (máximo por tipo) + commits ao vivo', store.state.estacoes.ana.commits.fix === 11 && store.state.estacoes.ana.commits.feat === 3 && Object.keys(store.state.estacoes.ana.commits).length === 2);
check('retrato: Ana é Guardiã (mais fix)', retrato('ana').arquetipo.id === 'guardiao' && retrato('ana').estacao?.on === true);
for (let i = 0; i < 10; i++) await post(tokAna, { v: 1, tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm' } });
check('dez commits de feat ao vivo viram Arquimago', retrato('ana').arquetipo.id === 'arquimago');
await post(tokAna, { v: 1, tipo: 'sessao_inicio', historico: { feat: 5 } });
check('histórico reenviado não conta duas vezes', store.state.estacoes.ana.commits.feat === 13);
check('retrato: Beto sem histórico é Aprendiz', retrato('beto').arquetipo.id === 'aprendiz');
check('retrato: agente de IA não ganha estação', !('estacao' in retrato('robo')));
const minha = await get('ana');
check('GET /api/estacao mostra permitida, pausada, vitrine, nível, on, arquétipo e contagem', minha.permitida === true && minha.pausada === false && minha.vitrine === true && minha.on === true && minha.arquetipo.id === 'arquimago' && minha.contagem.feat === 13);
check('PUT /api/estacao muda a vitrine', (await put('ana', { vitrine: false })).vitrine === false && store.state.estacoes.ana.vitrine === false);
check('PUT /api/estacao recusa valor que não é booleano', (await put('ana', { vitrine: 'sim' })).error);

// ---------------- 6. inatividade ----------------
avisos.length = 0;
const t0 = Date.now();
est.varrer(t0 + 4 * 60_000);
check('3 minutos sem evento → ocioso', est.estacaoAoVivo(store, 'ana')?.kind === 'ocioso' && avisos.some((m) => m.type === 'estacao' && m.id === 'ana' && m.ev?.tipo === 'ocioso'));
est.varrer(t0 + 16 * 60_000);
check('15 minutos sem evento → desliga', est.estacaoAoVivo(store, 'ana') === null && avisos.some((m) => m.type === 'estacao' && m.id === 'ana' && m.estacao === null));
await post(tokAna, { v: 1, tipo: 'sessao_fim' });
check('sessão encerrada → estação nula', est.estacaoAoVivo(store, 'ana') === null);

servidor.close();
store.saveNow();
fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true });
console.log(fail ? `\n${fail} verificação(ões) falharam` : '\nTudo certo.');
process.exit(fail ? 1 : 0);
