// Teste da estação ao vivo (sem rede externa: o servidor de teste escuta só em 127.0.0.1).
// Cobre: a redução de cada evento do Claude Code nos três níveis (o que é privado nunca sai), a paridade da
// classificação de commit entre o hook e public/arquetipos.js, as recusas do POST e o arquétipo saindo da contagem.
// Campos novos (01/12): gesto, assinatura do pedido por nível, subagentes em paralelo, limite do diário de obra, o gesto
// pela linha de comando, a rajada e o paralelo contados pelo hook com vários processos ao mesmo tempo, e o hook que nunca
// atrasa quem trabalha. A assinatura em si (paridade e vazamento) é de scripts/test-assinatura.mjs.
// Depois da auditoria de 03/12: runas em nível nenhum; o tempo medido só na rede (do envio que chega ao fim do processo);
// a entrada que nunca fecha; a saída forçada em 6 s; os sete hooks assíncronos; as janelas da rajada (3 min) e do
// paralelo (1 min); a limpeza das marcas; o gesto com hora no futuro.
// Depois da auditoria de 04/12: um repositório git de verdade nos três níveis; o aceite novo (sem ele, nem a assinatura,
// nem o paralelo, nem o gesto saem); o nome do arquivo em nível nenhum; http fora da máquina e redirecionamento; o
// registro 0600; a linha de comando com o DNS preso; e os textos das telas, dos README, da skill e do contrato.
// Decisões do dono de 05/12/2026: do commit saem só contagens (o detalhe não manda mais o assunto; o servidor descarta o
// assunto que um plugin antigo ainda mande); o primeiro nome na vitrine só com o aceite da própria pessoa (primeiroNome).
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
const S = { pedido: 'SEGREDO-PEDIDO', conteudo: 'SEGREDO-CONTEUDO', saida: 'SEGREDO-SAIDA', pasta: 'pasta-sigilosa', busca: 'SEGREDO-BUSCA', url: 'SEGREDO-URL', env: 'SEGREDO-ENV', assunto: 'ASSUNTO-NUNCA-SAI' };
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
  // a assinatura sai do texto do pedido (calculada pelo hook); o texto nunca sai
  assinatura: hook.assinaturaDoPedido(`faça isso ${S.pedido}: CONSERTA a torre do mundo AGORA!!!`, { rajada: 2 }),
  paralelo: 3,
};
// O nome de arquivo também não sai em nível nenhum: nem o lido ou editado, nem os do commit (auditoria de 04/12, L7).
// Nem o assunto do commit, desde a 0.4.0 (decisão do dono de 05/12/2026: do commit, só contagens).
const SEMPRE_PROIBIDO = [S.pedido, S.conteudo, S.saida, S.pasta, S.busca, S.url, S.env, S.assunto, '/home/', 'HOME', 'pagamento', 'caixa.js', 'a.ipynb'];
const CHAVES = { presenca: ['v', 'nivel', 'tipo'], atividade: ['v', 'nivel', 'tipo', 'ok', 'commit', 'historico', 'assinatura', 'paralelo'], detalhe: ['v', 'nivel', 'tipo', 'ok', 'commit', 'historico', 'assinatura', 'paralelo'] };
for (const nivel of hook.NIVEIS) {
  let tudoLimpo = true;
  let chavesOk = true;
  let tiposOk = true;
  for (const [nome, entrada, tipo] of casos) {
    const evs = hook.reduzir({ session_id: 's1', cwd, ...entrada }, nivel, extras);
    const txt = JSON.stringify(evs);
    if (SEMPRE_PROIBIDO.some((p) => txt.includes(p))) { tudoLimpo = false; console.log(`   vazou em ${nome}/${nivel}: ${txt}`); }
    if (evs.some((e) => Object.keys(e).some((k) => !CHAVES[nivel].includes(k)))) { chavesOk = false; console.log(`   chave fora da lista em ${nome}/${nivel}: ${txt}`); }
    const esperado = nivel === 'presenca' ? (['sessao_inicio', 'sessao_fim', 'ocioso'].includes(tipo) ? tipo : 'ativo') : tipo;
    if (evs.length !== 1 || evs[0].tipo !== esperado) { tiposOk = false; console.log(`   ${nome}/${nivel}: esperava ${esperado}, veio ${txt}`); }
    // e o servidor aceita exatamente o que o hook monta
    try { est.validarEvento(evs[0]); } catch (e) { tiposOk = false; console.log(`   servidor recusou ${nome}/${nivel}: ${e.message}`); }
  }
  check(`[${nivel}] pedido, assunto do commit, conteúdo, saída, busca, URL, ambiente e caminhos nunca saem`, tudoLimpo);
  check(`[${nivel}] só chaves da lista do nível`, chavesOk);
  check(`[${nivel}] cada evento do Claude Code vira o tipo do contrato`, tiposOk);
}
const det = (i) => hook.reduzir({ cwd, ...casos[i][1] }, 'detalhe', extras)[0];
const ativ = (i) => hook.reduzir({ cwd, ...casos[i][1] }, 'atividade', extras)[0];
check('[detalhe] Read, Edit, Write e NotebookEdit não levam o nome do arquivo', [2, 5, 6, 7].every((i) => !('detalhe' in det(i)) && !/pagamento|ipynb/.test(JSON.stringify(det(i)))));
check('[atividade] Read não leva nome de arquivo', !('detalhe' in ativ(2)));
check('[detalhe] commit leva só tipo, tamanho, contagens e o repositório; o assunto não sai', JSON.stringify(det(14).commit) === JSON.stringify({ tipo: 'fix', tamanho: 'p', arquivos: 2, mais: 12, menos: 4, repo: 'loja' }));
check('[atividade] commit leva tipo e tamanho, sem assunto nem repositório', JSON.stringify(ativ(14).commit) === JSON.stringify({ tipo: 'fix', tamanho: 'p', arquivos: 2, mais: 12, menos: 4 }));
check('teste ok / teste falha', ativ(12).ok === true && ativ(13).ok === false);
check('histórico só com tipos conhecidos', JSON.stringify(ativ(0).historico) === JSON.stringify({ feat: 3, fix: 9 }));
check('presença não leva histórico', !('historico' in hook.reduzir({ cwd, ...casos[0][1] }, 'presenca', extras)[0]));
check('commit e push no mesmo comando viram dois eventos', hook.reduzir({ hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: 'git commit -m x && git push' } }, 'atividade', extras).map((e) => e.tipo).join() === 'commit,push');
check('"git commit --dry-run" não é commit', hook.reduzir({ hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: 'git commit --dry-run' } }, 'atividade')[0].tipo === 'terminal');
check('ferramenta desconhecida não manda nada', hook.reduzir({ hook_event_name: 'PostToolUse', tool_name: 'mcp__x__y', tool_input: { a: S.conteudo } }, 'detalhe').length === 0);
// campos novos no hook
const pres = (i) => hook.reduzir({ cwd, ...casos[i][1] }, 'presenca', extras)[0];
check('[presença] pedido sem assinatura e subagente sem paralelo', pres(1).tipo === 'ativo' && !('assinatura' in pres(1)) && pres(10).tipo === 'ativo' && !('paralelo' in pres(10)));
check('[atividade] assinatura sem foco e sem runas; subagente com paralelo', JSON.stringify(Object.keys(ativ(1).assinatura)) === '["energia","escala","intencao","rajada"]' && ativ(1).assinatura.intencao === 'criar' && ativ(10).paralelo === 3);
check('[detalhe] assinatura com o foco da lista e sem runas (o cálculo local achou "mundo" e "torre"; nenhuma sai)', JSON.stringify(extras.assinatura.runas) === '["mundo","torre"]' && JSON.stringify(det(1).assinatura.foco) === '["mundo"]' && !('runas' in det(1).assinatura));
check('paralelo limitado de 1 a 12 no hook; sem contagem, sem paralelo', hook.reduzir(casos[10][1], 'atividade', { paralelo: 99 })[0].paralelo === 12 && !('paralelo' in hook.reduzir(casos[10][1], 'atividade', {})[0]));
check('gesto: sai em qualquer nível, só da lista; fora da lista não sai nada', hook.NIVEIS.every((n) => JSON.stringify(hook.montarEvento({ tipo: 'gesto', gesto: 'acenar' }, n)) === `{"v":1,"nivel":"${n}","tipo":"gesto","gesto":"acenar"}`) && hook.montarEvento({ tipo: 'gesto', gesto: 'rm -rf /' }, 'detalhe') === null && hook.montarEvento({ tipo: 'gesto' }, 'atividade') === null);
check('contagem na janela: só horários dentro dela; lixo e futuro distante não contam', hook.contarNaJanela([1000, 59_000, 61_000, 70_000, 70_500, NaN, 'x', 200_000], 70_000, 10_000) === 3);
// auditoria de 04/12: o aceite (M4), o endereço (M3) e o commit de verdade (L11)
check('decisão sem `aceite` inteiro (a gravada antes da 0.3.0) vale 0 e não aceita o que é novo; 3 aceita', hook.ACEITE === 3 && hook.normalizarDecisao({ ligada: true }).aceite === 0 && !hook.aceitou(hook.normalizarDecisao({ ligada: true, aceite: '3' })) && !hook.aceitou(hook.normalizarDecisao({ ligada: true, aceite: 2 })) && hook.aceitou(hook.normalizarDecisao({ ligada: true, aceite: 3 })));
check('endereço: https, ou http só em localhost, 127.0.0.1 e [::1]', [['https://iaorg.exemplo.com', true], ['http://localhost:3000', true], ['http://127.0.0.1:9', true], ['http://[::1]:3000', true], ['http://192.0.2.1', false], ['http://192.168.0.10:3000', false], ['http://localhost.exemplo.com', false], ['ftp://x', false], ['lixo', false], ['', false]].every(([u, ok]) => hook.enderecoAceito(u) === ok));
const tiposDe = (command) => hook.tiposDoEvento({ hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command } });
check('git e gh só contam como o comando de um trecho ("echo git commit" é terminal); git -C guarda a pasta do commit',
  ['echo git commit -m x', 'echo "git push"', 'echo gh pr create', 'git log --grep commit'].every((c) => JSON.stringify(tiposDe(c)) === '[{"tipo":"terminal"}]')
  && ['git add .\ngit commit -m x', 'cd x && git commit -m y', 'FOO=1 git commit -m x', 'if git commit -m x; then git push; fi', '(git commit -m x)'].every((c) => tiposDe(c)[0].tipo === 'commit')
  && JSON.stringify(tiposDe('git -C "minha pasta" -c user.name=x commit -m y')) === '[{"tipo":"commit","pastas":["minha pasta"]}]');
check('[detalhe] o commit leva o repositório do próprio commit (git -C), não o da sessão; a pasta e o assunto não saem', JSON.stringify(hook.reduzir({ hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: 'git -C ../outro commit -m x' } }, 'detalhe', { repo: 'loja', commit: { assunto: 'fix: a', arquivos: [], repo: 'outro' } })[0].commit) === '{"tipo":"fix","tamanho":"p","arquivos":0,"mais":0,"menos":0,"repo":"outro"}');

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
check('valida: controle de direção do texto (U+202E e afins) é recusado', recusa({ v: 1, nivel: 'detalhe', tipo: 'commit', commit: { assunto: 'fix: a\u202Eb' } }) && recusa({ v: 1, nivel: 'detalhe', tipo: 'lendo', detalhe: 'x\u2066y' }));
check('hook: troca controle de direção do nome do repositório por espaço (o servidor não recusa o commit)', (() => {
  const evs = hook.reduzir({ hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: 'git commit -m x' } }, 'detalhe', { commit: { assunto: 'fix: a\u202Eb', arquivos: [], repo: 'lo\u202Eja' } });
  return evs.length === 1 && evs[0].commit.repo === 'lo ja' && !('assunto' in evs[0].commit) && evs.every((e) => { try { est.validarEvento(e); return true; } catch { return false; } });
})());
check('valida: nível desconhecido é recusado', recusa({ v: 1, nivel: 'tudo', tipo: 'lendo' }));
const semDetalhe = est.validarEvento({ v: 1, nivel: 'atividade', tipo: 'commit', commit: { tipo: 'fix', tamanho: 'm', arquivos: 3, mais: 120, menos: 30, assunto: 'segredo', repo: 'r' }, detalhe: 'x', extra: 'y' });
check('valida: fora do detalhe, assunto, repo e detalhe são descartados', !JSON.stringify(semDetalhe).includes('segredo') && !('detalhe' in semDetalhe) && !('extra' in semDetalhe) && !('repo' in semDetalhe.commit));
{ // o plugin até a 0.3.0 ainda manda o assunto no detalhe (e o 0.2.0, o nome do arquivo em `detalhe`): conferidos e descartados
  const antigo = est.validarEvento({ v: 1, nivel: 'detalhe', tipo: 'commit', commit: { tipo: 'fix', tamanho: 'm', arquivos: 3, mais: 120, menos: 30, assunto: 'ASSUNTO-ANTIGO', repo: 'loja' }, detalhe: 'arquivo-antigo.js' });
  check('valida: no detalhe, o assunto e o nome do arquivo de um plugin antigo são descartados; fica o repositório', JSON.stringify(antigo) === '{"nivel":"detalhe","tipo":"commit","commit":{"tipo":"fix","tamanho":"m","arquivos":3,"mais":120,"menos":30,"repo":"loja"}}');
}
check('valida: números limitados e tipo de commit por lista', (() => { const e = est.validarEvento({ tipo: 'commit', commit: { tipo: 'hack', tamanho: 'xl', arquivos: -5, mais: 1e12 } }); return e.commit.tipo === 'chore' && e.commit.tamanho === 'p' && e.commit.arquivos === 0 && e.commit.mais === 1_000_000; })());
check('valida: presença rebaixa atividade para "ativo"', est.validarEvento({ nivel: 'presenca', tipo: 'commit', commit: { tipo: 'fix' } }).tipo === 'ativo' && !('commit' in est.validarEvento({ nivel: 'presenca', tipo: 'commit', commit: { tipo: 'fix' } })));
// campos novos: gesto, paralelo e assinatura, por lista do que pode
check('valida: gesto da lista passa em todos os níveis, inclusive presença; o aviso leva só o gesto', hook.NIVEIS.every((n) => {
  const v = est.validarEvento({ v: 1, nivel: n, tipo: 'gesto', gesto: 'acenar', detalhe: 'x', commit: { repo: 'r' }, assinatura: { energia: 1 }, paralelo: 3 });
  return v.tipo === 'gesto' && v.gesto === 'acenar' && !('commit' in v) && !('assinatura' in v) && !('paralelo' in v) && JSON.stringify(est.eventoPublico(v)) === '{"tipo":"gesto","gesto":"acenar"}';
}));
check('valida: gesto desconhecido ou ausente é recusado', recusa({ tipo: 'gesto', gesto: 'dançar' }) && recusa({ tipo: 'gesto' }) && recusa({ tipo: 'gesto', gesto: ['acenar'] }) && recusa({ tipo: 'gesto', gesto: 'acenar ' }));
check('valida: paralelo só no subagente, inteiro de 1 a 12', [[3, 3], [3.9, 3], [0, 1], [-4, 1], [99, 12], ['5', 5], ['x', 1], [true, 1]].every(([p, n]) => est.validarEvento({ tipo: 'agente', paralelo: p }).paralelo === n) && !('paralelo' in est.validarEvento({ tipo: 'agente' })) && !('paralelo' in est.validarEvento({ tipo: 'lendo', paralelo: 3 })));
check('valida: presença rebaixa pedido e subagente para "ativo", sem assinatura nem paralelo', JSON.stringify(est.validarEvento({ nivel: 'presenca', tipo: 'pedido', assinatura: { energia: 1 } })) === '{"nivel":"presenca","tipo":"ativo"}' && JSON.stringify(est.validarEvento({ nivel: 'presenca', tipo: 'agente', paralelo: 4 })) === '{"nivel":"presenca","tipo":"ativo"}');
check('aviso do escritório: gesto, paralelo e assinatura passam; foco só no detalhe; runas nunca', (() => {
  const a = { energia: 0.5, escala: 'epica', intencao: 'criar', rajada: 2, foco: ['mundo'], runas: ['torre'] };
  const at = est.eventoPublico(est.validarEvento({ nivel: 'atividade', tipo: 'pedido', assinatura: a }));
  const de = est.eventoPublico(est.validarEvento({ nivel: 'detalhe', tipo: 'pedido', assinatura: a }));
  return JSON.stringify(at) === '{"tipo":"pedido","assinatura":{"energia":0.5,"escala":"epica","intencao":"criar","rajada":2}}'
    && JSON.stringify(de.assinatura) === '{"energia":0.5,"escala":"epica","intencao":"criar","rajada":2,"foco":["mundo"]}'
    && JSON.stringify(est.eventoPublico(est.validarEvento({ tipo: 'gesto', gesto: 'forjar' }))) === '{"tipo":"gesto","gesto":"forjar"}'
    && JSON.stringify(est.eventoPublico(est.validarEvento({ tipo: 'agente', paralelo: 7 }))) === '{"tipo":"agente","paralelo":7}';
})());
// Cada camada corta sozinha (o servidor não confia no hook, e o aviso não confia no que foi validado antes).
check('valida, sozinha: no nível atividade a assinatura sai sem foco e sem runas; no detalhe, sem runas; nada fora da lista', (() => {
  const a = { energia: 0.5, escala: 'epica', intencao: 'criar', rajada: 2, foco: ['mundo'], runas: ['torre'], texto: 'SEGREDO-PEDIDO' };
  return JSON.stringify(est.validarEvento({ nivel: 'atividade', tipo: 'pedido', assinatura: a }).assinatura) === '{"energia":0.5,"escala":"epica","intencao":"criar","rajada":2}'
    && JSON.stringify(est.validarEvento({ nivel: 'detalhe', tipo: 'pedido', assinatura: a }).assinatura) === '{"energia":0.5,"escala":"epica","intencao":"criar","rajada":2,"foco":["mundo"]}';
})());
check('aviso do escritório, sozinho: refiltra assinatura e gesto mesmo de um evento que não passou pela validação', (() => {
  const a = { energia: 0.5, escala: 'epica', intencao: 'criar', rajada: 2, foco: ['mundo', 'SEGREDO'], runas: ['torre', 'SEGREDO'], texto: 'SEGREDO-PEDIDO' };
  const at = JSON.stringify(est.eventoPublico({ nivel: 'atividade', tipo: 'pedido', assinatura: a }));
  const de = JSON.stringify(est.eventoPublico({ nivel: 'detalhe', tipo: 'pedido', assinatura: a }));
  return at === '{"tipo":"pedido","assinatura":{"energia":0.5,"escala":"epica","intencao":"criar","rajada":2}}'
    && de === '{"tipo":"pedido","assinatura":{"energia":0.5,"escala":"epica","intencao":"criar","rajada":2,"foco":["mundo"]}}'
    && JSON.stringify(est.eventoPublico({ tipo: 'gesto', gesto: 'SEGREDO' })) === '{"tipo":"gesto"}';
})());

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
// x-token simula a chamada por token de API (server/auth.js põe req.tokenAuth): o aceite do primeiro nome é recusado.
const requireCompany = (req, res, next) => { req.company = store; req.member = store.getAgent(req.headers['x-membro']); if (req.headers['x-token']) req.tokenAuth = { level: 'admin' }; return req.member ? next() : res.status(401).end(); };
est.mountStation(app, { requireCompany, need: () => (q, r, n) => n(), refresh: () => { refreshes++; }, bad: (res, msg, code = 400) => res.status(code).json({ error: msg }), wrap: (fn) => fn });
const servidor = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
const base = `http://127.0.0.1:${servidor.address().port}`;
const post = (tok, body) => fetch(`${base}/api/estacao/evento`, { method: 'POST', headers: { 'content-type': 'application/json', ...(tok ? { authorization: `Bearer ${tok}` } : {}) }, body: JSON.stringify(body) }).then((r) => r.status);
const put = (quem, body) => fetch(`${base}/api/estacao`, { method: 'PUT', headers: { 'content-type': 'application/json', 'x-membro': quem }, body: JSON.stringify(body) }).then((r) => r.json());
const putStatus = (quem, body, extra = {}) => fetch(`${base}/api/estacao`, { method: 'PUT', headers: { 'content-type': 'application/json', 'x-membro': quem, ...extra }, body: JSON.stringify(body) }).then((r) => r.status);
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
check('commit no diário de obra, no nível detalhe com o repositório e sem o assunto que um plugin antigo ainda manda', diario.length === 1 && diario[0].text.includes('REPO-INTERNO') && /\+400 −10/.test(diario[0].text) && !JSON.stringify(store.state).includes('ASSUNTO-INTERNO'));
await post(tokAna, { v: 1, nivel: 'atividade', tipo: 'commit', commit: { tipo: 'fix', tamanho: 'p', arquivos: 1, mais: 2, menos: 1, assunto: 'ASSUNTO-PROIBIDO' } });
check('no nível atividade o diário não tem assunto', !store.state.events.some((e) => e.text.includes('ASSUNTO-PROIBIDO')) && !JSON.stringify(store.state.estacoes).includes('ASSUNTO-PROIBIDO'));
await post(tokAna, { v: 1, nivel: 'atividade', tipo: 'push' });
check('push entra no diário', store.state.events.some((e) => e.type === 'estacao' && /enviou o código/.test(e.text)));
check('commit pede atualização do retrato (arquétipo pode mudar)', refreshes >= 2);
// o aceite do primeiro nome na vitrine (decisão do dono de 05/12/2026): começa desligado, só a própria pessoa liga, na tela
{
  const g0 = await get('beto');
  const lixo = await putStatus('beto', { primeiroNome: 'sim' });
  const porToken = await putStatus('beto', { primeiroNome: true }, { 'x-token': '1' });
  const g1 = await get('beto');
  const liga = await put('beto', { primeiroNome: true });
  const desliga = await put('beto', { primeiroNome: false });
  check(`primeiroNome: começa desligado; lixo → ${lixo}; por token → ${porToken} (nada muda); pela sessão liga e desliga, e o estado guarda`,
    g0.primeiroNome === false && lixo === 400 && porToken === 403 && g1.primeiroNome === false && liga.primeiroNome === true && desliga.primeiroNome === false
    && store.state.estacoes.beto.primeiroNome === false && (await get('ana')).primeiroNome === false);
  delete store.state.estacoes.beto.primeiroNome;
  check('primeiroNome: estado de antes do campo vale como desligado', (await get('beto')).primeiroNome === false);
}

// gesto, pedido com assinatura e subagentes pelo POST de verdade
avisos.length = 0;
await post(tokBeto, { v: 1, nivel: 'atividade', tipo: 'lendo' });
check('POST gesto → 204', await post(tokBeto, { v: 1, nivel: 'atividade', tipo: 'gesto', gesto: 'comemorar' }) === 204);
const avGesto = avisos.filter((m) => m.type === 'estacao' && m.id === 'beto').pop();
check('gesto no aviso, e o balão continua dizendo o que a pessoa fazia (lendo)', avGesto?.ev?.tipo === 'gesto' && avGesto.ev.gesto === 'comemorar' && avGesto.estacao?.kind === 'lendo' && avGesto.estacao.label === 'lendo código');
check('POST gesto desconhecido → 400', await post(tokBeto, { v: 1, tipo: 'gesto', gesto: 'dançar' }) === 400);
check('POST gesto no nível presença → 204', await post(tokBeto, { v: 1, nivel: 'presenca', tipo: 'gesto', gesto: 'acenar' }) === 204);
// gesto como primeiro evento (a estação não estava ao vivo: servidor reiniciado ou 15 min parada): o balão nasce "trabalhando"
await post(tokBeto, { v: 1, tipo: 'sessao_fim' });
avisos.length = 0;
await post(tokBeto, { v: 1, nivel: 'atividade', tipo: 'gesto', gesto: 'acenar' });
const avPrimeiro = avisos.find((m) => m.type === 'estacao' && m.id === 'beto');
check('gesto como primeiro evento: a estação liga com o balão "trabalhando", nunca vazio', avPrimeiro?.ev?.gesto === 'acenar' && avPrimeiro.estacao?.on === true && avPrimeiro.estacao.kind === 'ativo' && avPrimeiro.estacao.label === 'trabalhando');
avisos.length = 0;
await post(tokBeto, { v: 1, nivel: 'detalhe', tipo: 'pedido', assinatura: { energia: 0.9, escala: 'epica', intencao: 'criar', rajada: 3, foco: ['mundo'], runas: ['torre'] }, prompt: 'SEGREDO-PEDIDO' });
await post(tokBeto, { v: 1, nivel: 'atividade', tipo: 'agente', paralelo: 50 });
const avPed = avisos.find((m) => m.ev?.tipo === 'pedido'), avAg = avisos.find((m) => m.ev?.tipo === 'agente');
check('pedido no detalhe: a assinatura vai ao escritório com o foco e sem as runas (a vitrine corta o foco), o resto do corpo não', JSON.stringify(avPed?.ev?.assinatura) === '{"energia":0.9,"escala":"epica","intencao":"criar","rajada":3,"foco":["mundo"]}' && !JSON.stringify(avisos).includes('SEGREDO') && !JSON.stringify(avisos).includes('torre'));
check('subagentes: paralelo limitado a 12 no aviso', avAg?.ev?.paralelo === 12);
check('a assinatura não fica guardada na empresa (só passa pelo aviso)', !JSON.stringify(store.state).includes('runas') && !JSON.stringify(store.state).includes('epica'));

// limite do diário de obra: no máximo 6 linhas por minuto e 60 por hora por pessoa; a contagem do arquétipo segue valendo
store.state.agents.push({ id: 'caio', kind: 'human', userSub: 'sub-caio', appRole: 'member', name: 'Caio', role: 'Dev', color: '#222222' });
const caio = store.getAgent('caio');
const linhasCaio = () => store.state.events.filter((e) => e.type === 'estacao' && e.agentId === 'caio').length;
const td = Date.now() + 10 * 60_000; // relógio próprio, à frente, para não misturar com os POSTs acima
for (let i = 0; i < 8; i++) est.aplicarEvento(store, caio, est.validarEvento({ tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p' } }), {}, td + i * 1000);
check('diário: 8 commits no mesmo minuto viram 6 linhas, e os 8 contam no arquétipo', linhasCaio() === 6 && store.state.estacoes.caio.commits.feat === 8);
est.aplicarEvento(store, caio, est.validarEvento({ tipo: 'push' }), {}, td + 61_000);
check('diário: no minuto seguinte volta a anotar', linhasCaio() === 7);
for (let i = 0; i < 120; i++) est.aplicarEvento(store, caio, est.validarEvento({ tipo: 'commit', commit: { tipo: 'fix' } }), {}, td + 120_000 + i * 20_000);
check('diário: no máximo 60 linhas por hora por pessoa (120 commits em 40 minutos)', linhasCaio() === 60 && store.state.estacoes.caio.commits.fix === 120);
est.aplicarEvento(store, caio, est.validarEvento({ tipo: 'pr' }), {}, td + 2 * 3_600_000);
check('diário: passada a hora, volta a anotar', linhasCaio() === 61);
check('diário: o limite é por pessoa (os outros seguem anotando)', (() => { const antes = store.state.events.filter((e) => e.type === 'estacao' && e.agentId === 'beto').length; est.aplicarEvento(store, store.getAgent('beto'), est.validarEvento({ tipo: 'push' }), {}, td + 5000); return store.state.events.filter((e) => e.type === 'estacao' && e.agentId === 'beto').length === antes + 1; })());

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

// "sessao_inicio" repetido com a estação já ligada (o --ligar da skill e o SessionStart; /clear, /compact e resume
// também disparam SessionStart) não conta outra sessão nem repete o efeito de ligar.
const sessoesAntes = store.state.estacoes.ana.sessoes;
avisos.length = 0;
await post(tokAna, { v: 1, tipo: 'sessao_inicio' });
await post(tokAna, { v: 1, tipo: 'sessao_inicio', historico: { docs: 40 } });
const inicios = avisos.filter((m) => m.type === 'estacao' && m.id === 'ana');
check('sessao_inicio repetido conta uma sessão só', store.state.estacoes.ana.sessoes === sessoesAntes + 1);
check('sessao_inicio repetido não repete o efeito de ligar (vira "ativo") e o histórico ainda vale', inicios.length === 2 && inicios[0].ev?.tipo === 'sessao_inicio' && inicios[1].ev?.tipo === 'ativo' && inicios[1].estacao?.kind === 'ativo' && store.state.estacoes.ana.commits.docs === 40);
await post(tokAna, { v: 1, tipo: 'sessao_fim' });

// ---------------- 7. o hook como processo: estado local, pasta de dados, rede ----------------
const { spawnSync, spawn } = await import('node:child_process');
const http = await import('node:http');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-teste-hook-'));
// O plugin instalado como o Claude Code instala: <plugins>/cache/<marketplace>/<plugin>/<versão>/hooks/estacao.mjs,
// e a pasta de dados que ele dá ao hook: <plugins>/data/<plugin>-<marketplace>.
const plugins = path.join(tmp, 'claude', 'plugins');
const hookInstalado = path.join(plugins, 'cache', 'mkt-teste', 'iaorg', '0.3.0', 'hooks', 'estacao.mjs');
fs.mkdirSync(path.dirname(hookInstalado), { recursive: true });
fs.copyFileSync(new URL('../plugins/iaorg/hooks/estacao.mjs', import.meta.url), hookInstalado);
const dadosReais = path.join(plugins, 'data', 'iaorg-mkt-teste');
const registro = path.join(tmp, 'registro.jsonl');
const envBase = { PATH: process.env.PATH, HOME: path.join(tmp, 'home'), CLAUDE_CONFIG_DIR: path.join(tmp, 'claude'), IAORG_ESTACAO_REGISTRO: registro };
const lerRegistro = () => (fs.existsSync(registro) ? fs.readFileSync(registro, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const limparRegistro = () => fs.rmSync(registro, { force: true });
const cli = (args, env = {}) => spawnSync(process.execPath, [hookInstalado, ...args], { env: { ...envBase, ...env }, encoding: 'utf8', timeout: 15_000 });
const rodarHook = (entrada, env = {}) => spawnSync(process.execPath, [hookInstalado], { input: JSON.stringify(entrada), env: { ...envBase, CLAUDE_PLUGIN_DATA: dadosReais, ...env }, cwd: tmp, encoding: 'utf8', timeout: 15_000 });
const PEDIDO = { hook_event_name: 'UserPromptSubmit', prompt: 'SEGREDO-PEDIDO', cwd: tmp };
const viuPedido = () => lerRegistro().some((r) => (r.enviado || r.ev)?.tipo === 'pedido' || (r.enviado || r.ev)?.tipo === 'ativo');

// a) a skill sem a troca de ${CLAUDE_PLUGIN_DATA} (o bash deixa vazio, ou o texto chega literal) e o hook com a pasta de verdade
for (const dados of ['--dados=', '--dados=${CLAUDE_PLUGIN_DATA}']) {
  fs.rmSync(plugins.replace(/plugins$/, ''), { recursive: true, force: true });
  fs.mkdirSync(path.dirname(hookInstalado), { recursive: true });
  fs.copyFileSync(new URL('../plugins/iaorg/hooks/estacao.mjs', import.meta.url), hookInstalado);
  const l = cli(['--ligar', dados]);
  limparRegistro();
  const h = rodarHook(PEDIDO);
  check(`skill sem a troca (${dados}) e hook com CLAUDE_PLUGIN_DATA: a estação liga`, l.status === 0 && h.status === 0 && viuPedido());
  check(`skill sem a troca (${dados}): grava na pasta de dados que o Claude Code dá ao plugin`, fs.existsSync(path.join(dadosReais, 'estacao.json')) && !fs.existsSync(path.join(plugins, 'data', 'iaorg-iaorg')));
}
check('pasta de dados deduzida da instalação = <plugins>/data/<plugin>-<marketplace>', hook.pastaDeduzida(hookInstalado) === dadosReais && hook.pastaDeduzida('/repo/plugins/iaorg/hooks/estacao.mjs') === null);
// b) com a troca: a skill e o hook usam a mesma pasta
fs.rmSync(path.join(tmp, 'claude'), { recursive: true, force: true });
fs.mkdirSync(path.dirname(hookInstalado), { recursive: true });
fs.copyFileSync(new URL('../plugins/iaorg/hooks/estacao.mjs', import.meta.url), hookInstalado);
cli(['--ligar', `--dados=${dadosReais}`]);
limparRegistro();
rodarHook(PEDIDO);
check('skill com a troca e hook: a estação liga', viuPedido());
// c) desligar vale na hora, venha de onde vier a pasta
cli(['--desligar', '--dados=']);
limparRegistro();
rodarHook(PEDIDO);
check('desligar pela skill sem a troca: o hook para de mandar', !viuPedido());

// d) estado local estragado ou escrito à mão nunca liga a estação nem a deixa mais falante
const decisao = path.join(dadosReais, 'estacao.json');
const comEstado = (conteudo) => { fs.mkdirSync(dadosReais, { recursive: true }); fs.writeFileSync(decisao, conteudo); limparRegistro(); return rodarHook(PEDIDO); };
for (const ruim of ['{"ligada":"false"}', '{"ligada":1}', '[true]', 'null', '{"ligada":tru']) {
  const h = comEstado(ruim);
  check(`estado ${ruim}: desligada, sem saída, código 0`, h.status === 0 && !h.stdout && !h.stderr && !viuPedido());
}
comEstado('{"ligada":true,"nivel":"tudo"}');
check('nível desconhecido no estado: manda só presença ("ativo")', lerRegistro().some((r) => r.ev?.tipo === 'ativo') && !lerRegistro().some((r) => r.ev?.tipo === 'pedido'));
const h1 = comEstado('{"ligada":true,"nivel":"atividade","ultimos":null,"historico":7}');
check('estado antigo com campos estragados: segue funcionando', h1.status === 0 && viuPedido());

// e) o hook nunca regrava a decisão da pessoa (antes regravava o arquivo inteiro e podia desfazer um "desligar")
fs.writeFileSync(decisao, JSON.stringify({ ligada: true, nivel: 'atividade', decididoEm: 1 }));
const antesHook = fs.readFileSync(decisao, 'utf8');
rodarHook({ hook_event_name: 'PostToolUse', tool_name: 'Read', tool_input: { file_path: '/x/y.js' }, cwd: tmp });
check('o hook não regrava estacao.json (a decisão é só da skill)', fs.readFileSync(decisao, 'utf8') === antesHook);

// f) rede: um prazo só de 2 s para todos os envios do evento, mesmo com o IAORG pendurado. Mede só a rede, direto: o
// IAORG pendurado anota a hora em que o primeiro envio chega, e a rede vai dessa hora ao fim do processo. Fica abaixo de
// 2,2 s (o prazo de 2 s, mais a gravação do último envio e a saída; nada do trabalho antes da rede entra na conta, então
// a carga da máquina quase não mexe na medida). Um prazo de 2,4 s ou de 3 s, ou um prazo por envio (6 s para três
// envios), passa de 2,2 s; abaixo de 1 s, o hook nem esperou a rede e a medida não vale. O menor de duas rodadas.
// (A primeira versão destas medidas, de 03/12, subtraía uma base com a porta fechada; o ruído da partida do processo
// entrava duas vezes na conta e obrigava a uma folga de 2,5 s, que deixava passar um prazo de 2,4 s.)
const TOKEN_TESTE = 'iaorg_' + 'z'.repeat(32);
/** O hook como o Claude Code roda (um processo, a entrada no stdin), com o tempo de vida. `aberto`: o stdin nunca fecha. */
const viverHook = (entrada, { url, env = {}, aberto = false } = {}) => new Promise((ok) => {
  const t = process.hrtime.bigint();
  const p = spawn(process.execPath, [hookInstalado], { env: { ...envBase, CLAUDE_PLUGIN_DATA: dadosReais, ...(url ? { CLAUDE_PLUGIN_OPTION_IAORG_URL: url, CLAUDE_PLUGIN_OPTION_IAORG_TOKEN: TOKEN_TESTE } : {}), ...env }, cwd: tmp });
  let saida = '';
  p.stdout.on('data', (c) => { saida += c; }); p.stderr.on('data', (c) => { saida += c; });
  p.on('close', (status) => { const fim = process.hrtime.bigint(); ok({ status, saida, fim, ms: Number(fim - t) / 1e6 }); });
  p.stdin.on('error', () => { /* o hook saiu antes de ler tudo */ });
  if (aberto) p.stdin.write(JSON.stringify(entrada)); else p.stdin.end(JSON.stringify(entrada));
});
const minimo = (l) => Math.min(...l.map((r) => r.ms));
const menorRede = (l) => Math.min(...l.map((r) => r.rede));
const limpos = (l) => l.every((r) => r.status === 0 && !r.saida);
const chegadas = []; // a hora em que cada envio chegou ao IAORG pendurado (zerada a cada rodada)
const pendurado = http.createServer(() => { chegadas.push(process.hrtime.bigint()); /* nunca responde */ });
await new Promise((ok) => pendurado.listen(0, '127.0.0.1', ok));
const urlPendurado = `http://127.0.0.1:${pendurado.address().port}`;
/** O hook com o IAORG pendurado; `rede`: da chegada do primeiro envio ao fim do processo (NaN se nenhum chegou). */
const viverPendurado = async (entrada, opcoes = {}) => {
  chegadas.length = 0;
  const r = await viverHook(entrada, { ...opcoes, url: urlPendurado });
  return { ...r, rede: chegadas.length ? Number(r.fim - chegadas[0]) / 1e6 : NaN };
};
const fechado = http.createServer();
await new Promise((ok) => fechado.listen(0, '127.0.0.1', ok));
const urlFechado = `http://127.0.0.1:${fechado.address().port}`;
await new Promise((ok) => fechado.close(ok));
const TRES_ENVIOS = { hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: 'git commit -m x; git push; gh pr create' }, cwd: tmp };
const pend3 = [];
for (let i = 0; i < 2; i++) pend3.push(await viverPendurado(TRES_ENVIOS));
const rede3 = menorRede(pend3);
check(`vários envios com o IAORG pendurado: só a rede leva ${Math.round(rede3)} ms (da chegada do primeiro envio ao fim do processo; ${Math.round(minimo(pend3))} ms de vida), entre 1 e 2,2 s; código 0, sem saída`, rede3 > 1000 && rede3 < 2200 && limpos(pend3));

// g) ligar duas vezes só avisa o IAORG uma vez; o estado mostra o último envio do hook. Aqui o processo filho fala
// com o servidor deste teste, então roda sem bloquear (spawnSync travaria o próprio servidor).
const assincrono = (args, env, entrada) => new Promise((ok) => {
  const p = spawn(process.execPath, [hookInstalado, ...args], { env: { ...envBase, ...env }, cwd: tmp });
  let out = '';
  p.stdout.on('data', (c) => { out += c; });
  p.on('close', (status) => ok({ status, stdout: out }));
  p.stdin.end(entrada ? JSON.stringify(entrada) : '');
});
fs.rmSync(dadosReais, { recursive: true, force: true });
const envIaorg = { CLAUDE_PLUGIN_DATA: dadosReais, CLAUDE_PLUGIN_OPTION_IAORG_URL: base, CLAUDE_PLUGIN_OPTION_IAORG_TOKEN: tokBeto };
limparRegistro();
await assincrono(['--ligar'], envIaorg);
await assincrono(['--ligar'], envIaorg);
check('ligar duas vezes manda "sessao_inicio" uma vez só', lerRegistro().filter((r) => r.enviado?.tipo === 'sessao_inicio').length === 1 && lerRegistro().every((r) => r.status === 204));
await assincrono([], envIaorg, PEDIDO);
const estado = cli(['--estado'], { CLAUDE_PLUGIN_DATA: dadosReais });
check('--estado mostra o último envio do hook (prova de que a skill e o hook leem a mesma pasta)', /Último envio ao IAORG: aceito/.test(estado.stdout));
rodarHook(PEDIDO); // sem endereço nem token
check('--estado diz "sem endereço ou token" quando o hook não tem com o que mandar', /Último envio ao IAORG: sem endereço ou token/.test(cli(['--estado'], { CLAUDE_PLUGIN_DATA: dadosReais }).stdout));

// h) o gesto pela linha de comando: na hora com o IAORG à mão; senão fica pendente e sai uma vez só com o próximo evento
const ARQ_GESTO = path.join(dadosReais, 'estacao-gesto.json');
const eventosDoRegistro = () => lerRegistro().map((r) => r.enviado || r.ev).filter(Boolean);
const gestosNoRegistro = () => eventosDoRegistro().filter((e) => e.tipo === 'gesto');
const PARADO = { hook_event_name: 'Stop', cwd: tmp }; // "ocioso": não é dos frequentes, nunca é pulado pelo espaçamento
const comDados = { CLAUDE_PLUGIN_DATA: dadosReais };
cli(['--desligar'], comDados);
let gc = cli(['--gesto=acenar'], comDados);
check('gesto com a estação desligada: avisa e não deixa nada pendente', gc.status === 0 && /desligada/.test(gc.stdout) && !fs.existsSync(ARQ_GESTO));
cli(['--ligar'], comDados);
gc = cli(['--gesto=dançar'], comDados);
check('gesto desconhecido: avisa e não deixa nada pendente', gc.status === 0 && /desconhecido/.test(gc.stdout) && !fs.existsSync(ARQ_GESTO));
gc = cli(['--gesto=acenar'], comDados);
check('gesto sem endereço nem token: fica pendente no estado local', gc.status === 0 && /Sai em instantes/.test(gc.stdout) && JSON.parse(fs.readFileSync(ARQ_GESTO, 'utf8')).gesto === 'acenar');
limparRegistro();
rodarHook(PARADO);
check('o próximo evento do hook leva o gesto pendente junto', JSON.stringify(eventosDoRegistro().map((e) => e.tipo).sort()) === '["gesto","ocioso"]' && gestosNoRegistro()[0].gesto === 'acenar');
limparRegistro();
rodarHook(PARADO);
check('o gesto sai uma vez só', gestosNoRegistro().length === 0 && eventosDoRegistro().some((e) => e.tipo === 'ocioso'));
// Zera o "já visto" do hook: o gesto velho é mais antigo que o último mandado, e sem isto o teste passava por esse motivo,
// não pela validade de 2 minutos (mutante "gesto velho ainda sai" vivo em 02/12).
const ARQ_USO = path.join(dadosReais, 'estacao-uso.json');
fs.writeFileSync(ARQ_USO, JSON.stringify({ ...JSON.parse(fs.readFileSync(ARQ_USO, 'utf8')), gestoVisto: 0 }));
fs.writeFileSync(ARQ_GESTO, JSON.stringify({ gesto: 'forjar', em: Date.now() - 3 * 60_000 }));
limparRegistro();
rodarHook(PARADO);
check('gesto pendente com mais de 2 minutos não sai (com o "já visto" do hook zerado)', gestosNoRegistro().length === 0);
fs.writeFileSync(ARQ_GESTO, JSON.stringify({ gesto: 'rm -rf /', em: Date.now() }));
limparRegistro();
rodarHook(PARADO);
check('gesto pendente fora da lista (arquivo escrito à mão) não sai', gestosNoRegistro().length === 0 && !JSON.stringify(lerRegistro()).includes('rm -rf'));
fs.rmSync(ARQ_GESTO, { force: true });
avisos.length = 0;
const gNoAr = await assincrono(['--gesto=comemorar'], envIaorg);
check('gesto com o IAORG no ar: sai na hora (204) e não deixa pendência', gNoAr.status === 0 && /já está fazendo/.test(gNoAr.stdout) && !fs.existsSync(ARQ_GESTO) && avisos.some((m) => m.type === 'estacao' && m.id === 'beto' && m.ev?.tipo === 'gesto' && m.ev.gesto === 'comemorar'));

// i) a rajada contada pelo hook de verdade; o texto do pedido não fica em arquivo nenhum
const tudoNoDisco = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? [f.name, ...tudoNoDisco(path.join(dir, f.name))] : [f.name, fs.readFileSync(path.join(dir, f.name), 'utf8')])).join('\n');
fs.rmSync(path.join(dadosReais, 'estacao-pedidos'), { recursive: true, force: true });
limparRegistro();
for (let i = 0; i < 3; i++) rodarHook({ hook_event_name: 'UserPromptSubmit', prompt: `CONSERTA o mundo AGORA!!! SEGREDO-PEDIDO ${i} /home/fulano/x.csv`, cwd: tmp });
const pedidosHook = eventosDoRegistro().filter((e) => e.tipo === 'pedido');
check('rajada contada pelo hook: três pedidos seguidos dão 1, 2 e 3', pedidosHook.map((e) => e.assinatura?.rajada).join() === '1,2,3');
check('pedido no nível atividade: assinatura sem foco e sem runas', pedidosHook.every((e) => JSON.stringify(Object.keys(e.assinatura)) === '["energia","escala","intencao","rajada"]' && e.assinatura.intencao === 'consertar'));
check('o texto do pedido não fica no estado local (uso, marcas) nem no registro', !/SEGREDO|CONSERTA|fulano/.test(tudoNoDisco(dadosReais)) && !/SEGREDO|CONSERTA|fulano/.test(fs.readFileSync(registro, 'utf8')));

// j) vários hooks ao mesmo tempo (o Claude Code roda um processo por evento): subagentes em paralelo e gesto pendente
const hookAssincrono = (entrada) => assincrono([], comDados, entrada);
const rodadasParalelo = [];
for (let r = 0; r < 3; r++) {
  fs.rmSync(path.join(dadosReais, 'estacao-agentes'), { recursive: true, force: true });
  limparRegistro();
  await Promise.all(Array.from({ length: 4 }, () => hookAssincrono({ hook_event_name: 'SubagentStart', agent_type: 'x', cwd: tmp })));
  rodadasParalelo.push(eventosDoRegistro().filter((e) => e.tipo === 'agente').map((e) => e.paralelo).sort((a, b) => a - b).join(','));
}
check(`quatro subagentes ao mesmo tempo, três rodadas: o último sempre conta 4 (${rodadasParalelo.join(' / ')})`, rodadasParalelo.every((r) => r.split(',').length === 4 && r.endsWith(',4')));
const vezesGesto = [];
for (let r = 0; r < 3; r++) {
  fs.writeFileSync(ARQ_GESTO, JSON.stringify({ gesto: 'pensar', em: Date.now() - r }));
  limparRegistro();
  await Promise.all(['Read', 'Grep', 'Edit', 'WebSearch'].map((t) => hookAssincrono({ hook_event_name: 'PostToolUse', tool_name: t, tool_input: {}, cwd: tmp })));
  vezesGesto.push(gestosNoRegistro().length);
}
check(`gesto pendente com quatro hooks ao mesmo tempo, três rodadas: sai uma vez só (${vezesGesto.join(',')})`, vezesGesto.every((n) => n === 1));
fs.rmSync(ARQ_GESTO, { force: true });

// j2) as janelas e a limpeza das marcas (auditoria de 03/12, achado A4): marcas com o horário no nome, plantadas velhas,
// novas, no futuro e estragadas. A rajada conta 3 min e o paralelo 1 min; o que ficou fora da janela, o futuro e o lixo
// são apagados na hora.
const plantar = (pasta, nomes) => { fs.rmSync(pasta, { recursive: true, force: true }); fs.mkdirSync(pasta, { recursive: true }); for (const n of nomes) fs.writeFileSync(path.join(pasta, n), ''); };
for (const [pasta, entrada, campo, janela, dentro, fora] of [
  ['estacao-pedidos', { hook_event_name: 'UserPromptSubmit', prompt: 'oi', cwd: tmp }, 'rajada', '3 min', 165_000, 181_000],
  ['estacao-agentes', { hook_event_name: 'SubagentStart', agent_type: 'x', cwd: tmp }, 'paralelo', '1 min', 45_000, 61_000],
]) {
  const dir = path.join(dadosReais, pasta);
  const agora = Date.now();
  plantar(dir, [`${agora - fora}-1-fora`, `${agora - dentro}-1-dentro`, `${agora + 3_600_000}-1-futuro`, 'lixo-sem-hora']);
  limparRegistro();
  rodarHook(entrada);
  const ev = eventosDoRegistro().find((e) => e.tipo === (campo === 'rajada' ? 'pedido' : 'agente'));
  const n = campo === 'rajada' ? ev?.assinatura?.rajada : ev?.paralelo;
  const ficou = fs.readdirSync(dir);
  check(`${campo} de ${janela}: a marca de ${dentro / 1000} s conta e a de ${fora / 1000} s não (${campo} ${n})`, n === 2);
  check(`marcas do ${campo}: a de fora da janela, a do futuro e a estragada são apagadas (ficaram ${ficou.length}: a de dentro e a nova)`, ficou.length === 2 && ficou.some((x) => x.endsWith('-dentro')) && !ficou.some((x) => /fora|futuro|lixo/.test(x)));
}
{
  // as marcas de gesto feito velhas ou estragadas somem quando um gesto novo sai
  const feitos = path.join(dadosReais, 'estacao-gestos-feitos');
  const agora = Date.now();
  plantar(feitos, [String(agora - 10 * 60_000), String(agora - 5 * 60_000), 'lixo']);
  fs.writeFileSync(ARQ_GESTO, JSON.stringify({ gesto: 'acenar', em: agora }));
  limparRegistro();
  rodarHook(PARADO);
  const ficou = fs.readdirSync(feitos);
  check(`gesto feito: sai, e as marcas de 10 e de 5 min e a estragada são apagadas (ficou ${ficou.join(',')})`, gestosNoRegistro().length === 1 && ficou.length === 1 && ficou[0] === String(agora));
  fs.rmSync(ARQ_GESTO, { force: true });
}
{
  // gesto com hora no futuro (relógio que voltou, arquivo escrito à mão: achado A6) não sai e não cala os de verdade
  fs.writeFileSync(ARQ_GESTO, JSON.stringify({ gesto: 'comemorar', em: Date.now() + 60_000 }));
  limparRegistro();
  rodarHook(PARADO);
  const saiuFuturo = gestosNoRegistro().length;
  const visto = JSON.parse(fs.readFileSync(ARQ_USO, 'utf8')).gestoVisto;
  fs.writeFileSync(ARQ_GESTO, JSON.stringify({ gesto: 'pensar', em: Date.now() }));
  limparRegistro();
  rodarHook(PARADO);
  const depois = gestosNoRegistro().map((g) => g.gesto);
  check(`gesto com hora 60 s no futuro: não sai, o "já visto" não vai para o futuro, e o gesto de verdade seguinte sai (${depois.join(',') || 'nenhum'})`, saiuFuturo === 0 && !(visto > Date.now() + 1000) && depois.join() === 'pensar');
  // um "já visto" no futuro, deixado pela versão de antes do conserto, não cala o próximo gesto
  fs.writeFileSync(ARQ_USO, JSON.stringify({ ...JSON.parse(fs.readFileSync(ARQ_USO, 'utf8')), gestoVisto: Date.now() + 3_600_000 }));
  fs.writeFileSync(ARQ_GESTO, JSON.stringify({ gesto: 'forjar', em: Date.now() }));
  limparRegistro();
  rodarHook(PARADO);
  check('"já visto" uma hora no futuro (gravado pela versão de antes): o gesto de verdade seguinte sai', gestosNoRegistro().map((g) => g.gesto).join() === 'forjar');
  fs.rmSync(ARQ_GESTO, { force: true });
}
{
  // o ataque das runas com o hook de verdade no nível detalhe (achado A1): nem palavra de dicionário do pedido sai
  cli(['--nivel=detalhe'], comDados);
  const frases = ['a senha do roteador é dragão', 'o codinome do projeto é farol e o da aquisição é tempestade', 'falei com o paulo castelo e a ana lobo sobre o banco prata'];
  const saidas = frases.map((prompt) => { limparRegistro(); rodarHook({ hook_event_name: 'UserPromptSubmit', prompt, cwd: tmp }); return eventosDoRegistro().find((e) => e.tipo === 'pedido'); });
  check(`[detalhe, hook de verdade] senha, codinomes e sobrenomes que são palavras do dicionário não saem (foco: ${saidas.map((s) => (s?.assinatura?.foco || []).join('+') || '-').join(', ')})`, saidas.every((s) => s?.nivel === 'detalhe' && s.assinatura && !('runas' in s.assinatura)) && !/dragão|farol|tempestade|castelo|lobo|prata|projeto|roteador|codinome/.test(JSON.stringify(saidas)));
  cli(['--nivel=atividade'], comDados);
}

// k) presença: o pedido nem é lido e nada se conta
cli(['--nivel=presenca'], comDados);
for (const d of ['estacao-pedidos', 'estacao-agentes']) fs.rmSync(path.join(dadosReais, d), { recursive: true, force: true });
limparRegistro();
rodarHook({ hook_event_name: 'UserPromptSubmit', prompt: 'SEGREDO-PEDIDO', cwd: tmp });
rodarHook({ hook_event_name: 'SubagentStart', agent_type: 'x', cwd: tmp });
check('presença: pedido e subagente viram "ativo", sem assinatura nem paralelo, e nada se conta', eventosDoRegistro().length >= 1 && eventosDoRegistro().every((e) => e.tipo === 'ativo' && !('assinatura' in e) && !('paralelo' in e)) && !fs.existsSync(path.join(dadosReais, 'estacao-pedidos')) && !fs.existsSync(path.join(dadosReais, 'estacao-agentes')));
cli(['--nivel=atividade'], comDados);

// k2) um repositório git de verdade (auditoria de 04/12, M5): do commit saem o tipo, o tamanho e as contagens e, no
//     detalhe, o nome do repositório. O assunto (o primeiro parágrafo da mensagem, desde a 0.4.0), o e-mail do autor e
//     o nome dos arquivos do commit nunca saem; git -C <pasta> commit lê o commit dessa pasta, e "echo git commit" não
//     reenvia o último commit (L11).
{
  const { execFileSync } = await import('node:child_process');
  const repoT = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-teste-git-'));
  // sem a configuração global de quem roda o teste (assinatura de commit, gancho, modelo de mensagem)
  const g = (...a) => execFileSync('git', ['-C', repoT, ...a], { stdio: 'ignore', env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' } });
  g('init', '-q'); g('config', 'user.email', 'autor@exemplo.invalid'); g('config', 'user.name', 'Autor');
  fs.writeFileSync(path.join(repoT, 'arquivo-secreto.js'), 'x\n'); g('add', '-A'); g('commit', '-q', '-m', 'fix: tela\nSEGREDO-LINHA2');
  const repoNome = path.basename(repoT);
  const bash = (command, cwdT = repoT) => ({ hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command }, tool_response: { stdout: '' }, cwd: cwdT });
  const doCommit = {};
  for (const nivel of hook.NIVEIS) {
    cli([`--nivel=${nivel}`], comDados);
    limparRegistro();
    rodarHook(bash('git commit -m x'));
    doCommit[nivel] = { evs: eventosDoRegistro(), txt: fs.existsSync(registro) ? fs.readFileSync(registro, 'utf8') : '' };
  }
  const nada = (txt, extra = []) => !['autor@exemplo.invalid', 'arquivo-secreto', ...extra].some((s) => txt.includes(s));
  check('[git de verdade, presença] o commit vira "ativo", sem commit', JSON.stringify(doCommit.presenca.evs) === '[{"v":1,"nivel":"presenca","tipo":"ativo"}]' && nada(doCommit.presenca.txt, ['SEGREDO', repoNome]));
  check('[git de verdade, atividade] o commit leva tipo, tamanho, arquivos e linhas; nem assunto, nem repositório, nem e-mail, nem nome de arquivo',
    JSON.stringify(doCommit.atividade.evs.find((e) => e.tipo === 'commit')?.commit) === '{"tipo":"fix","tamanho":"p","arquivos":1,"mais":1,"menos":0}' && nada(doCommit.atividade.txt, ['SEGREDO', repoNome]));
  const cDet = doCommit.detalhe.evs.find((e) => e.tipo === 'commit')?.commit;
  check('[git de verdade, detalhe] o commit leva tipo, tamanho, arquivos, linhas e o nome do repositório; nem assunto (as duas linhas da mensagem), nem e-mail, nem nome de arquivo',
    JSON.stringify(cDet) === JSON.stringify({ tipo: 'fix', tamanho: 'p', arquivos: 1, mais: 1, menos: 0, repo: repoNome }) && nada(doCommit.detalhe.txt, ['SEGREDO', 'fix: tela']));
  // git -C <pasta> commit: lê o commit dessa pasta, com a sessão fora de qualquer repositório; -C numa pasta sem git não
  // manda o commit da sessão; "echo git commit" é terminal
  limparRegistro(); rodarHook(bash(`git -C ${repoT} commit -m x`, tmp));
  const comC = eventosDoRegistro().find((e) => e.tipo === 'commit')?.commit;
  limparRegistro(); rodarHook(bash(`git -C ${tmp} commit -m x`));
  const cForaDoRepo = eventosDoRegistro();
  limparRegistro(); rodarHook(bash('echo git commit -m x'));
  const eco = eventosDoRegistro();
  check('[git de verdade] git -C <pasta> commit lê o commit dessa pasta (e o repositório é o dela), com a sessão fora de qualquer repositório; o assunto não sai', comC?.tipo === 'fix' && comC.arquivos === 1 && comC.repo === repoNome && !('assunto' in comC) && !JSON.stringify(comC).includes('SEGREDO'));
  check('[git de verdade] git -C <pasta sem git> commit, com a sessão no repositório: "terminal", sem o commit da sessão', JSON.stringify(cForaDoRepo.map((e) => e.tipo)) === '["terminal"]' && !JSON.stringify(cForaDoRepo).includes('SEGREDO'));
  check('[git de verdade] "echo git commit" não é commit: "terminal", sem o último commit', JSON.stringify(eco.map((e) => e.tipo)) === '["terminal"]' && !JSON.stringify(eco).includes('SEGREDO'));
  // ao abrir a sessão: só a contagem por tipo dos 90 dias, uma vez por dia por repositório
  cli(['--nivel=atividade'], comDados);
  limparRegistro(); rodarHook({ hook_event_name: 'SessionStart', source: 'startup', cwd: repoT });
  const ini = eventosDoRegistro().find((e) => e.tipo === 'sessao_inicio');
  limparRegistro(); rodarHook({ hook_event_name: 'SessionStart', source: 'startup', cwd: repoT });
  const ini2 = eventosDoRegistro().find((e) => e.tipo === 'sessao_inicio');
  check('[git de verdade] ao abrir a sessão, só a contagem por tipo dos 90 dias ({ fix: 1 }), uma vez por dia por repositório', JSON.stringify(ini) === '{"v":1,"nivel":"atividade","tipo":"sessao_inicio","historico":{"fix":1}}' && JSON.stringify(ini2) === '{"v":1,"nivel":"atividade","tipo":"sessao_inicio"}');
  // num worktree (auditoria de 14/12): o nome da pasta do worktree é texto livre, muitas vezes a tarefa; no detalhe, o
  // repositório é o do principal, no commit e no push
  const wt = path.join(path.dirname(repoT), `revisao-contrato-cliente-acme-${process.pid}`);
  g('worktree', 'add', '-q', '-b', 'tarefa-sigilosa', wt);
  const gw = (...a) => execFileSync('git', ['-C', wt, ...a], { stdio: 'ignore', env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' } });
  fs.writeFileSync(path.join(wt, 'outro.js'), 'y\n'); gw('add', '-A'); gw('commit', '-q', '-m', 'feat: outra');
  cli(['--nivel=detalhe'], comDados);
  limparRegistro(); rodarHook(bash('git commit -m y', wt)); rodarHook(bash('git push', wt));
  const doWt = eventosDoRegistro();
  const txtWt = fs.existsSync(registro) ? fs.readFileSync(registro, 'utf8') : '';
  check(`[git de verdade, detalhe] num worktree, o commit e o push levam o nome do repositório principal (${doWt.map((e) => e.commit?.repo).filter(Boolean).join(', ')}), nunca o nome da pasta do worktree`,
    doWt.find((e) => e.tipo === 'commit')?.commit?.repo === repoNome && doWt.find((e) => e.tipo === 'push')?.commit?.repo === repoNome && !txtWt.includes('revisao-contrato') && !txtWt.includes('tarefa-sigilosa'));
  check('nomeDoRepo: o principal, um worktree dele e uma pasta sem git', typeof hook.nomeDoRepo === 'function' && hook.nomeDoRepo(repoT) === repoNome && hook.nomeDoRepo(wt) === repoNome && hook.nomeDoRepo(tmp) === path.basename(tmp));
  cli(['--nivel=atividade'], comDados);
  fs.rmSync(wt, { recursive: true, force: true });
  fs.rmSync(repoT, { recursive: true, force: true });
}

// k3) o aceite novo (auditoria de 04/12, M4): quem ligou numa versão anterior (estacao.json sem `aceite`) continua ligado,
//     mas a assinatura do pedido, o paralelo e o gesto só saem depois de um novo --ligar (ou --nivel).
{
  const ARQ_DECISAO = path.join(dadosReais, 'estacao.json');
  const decisaoAntiga = (nivel) => fs.writeFileSync(ARQ_DECISAO, JSON.stringify({ ligada: true, nivel, decididoEm: Date.now() }));
  const PEDIDO_TELA = { hook_event_name: 'UserPromptSubmit', prompt: 'CONSERTA a tela do mundo AGORA!!!', cwd: tmp };
  const AGENTE = { hook_event_name: 'SubagentStart', agent_type: 'x', cwd: tmp };
  const MARCAS = ['estacao-pedidos', 'estacao-agentes', 'estacao-gestos-feitos'].map((d) => path.join(dadosReais, d));
  decisaoAntiga('detalhe');
  for (const d of MARCAS) fs.rmSync(d, { recursive: true, force: true });
  fs.writeFileSync(ARQ_GESTO, JSON.stringify({ gesto: 'pensar', em: Date.now() }));
  limparRegistro();
  for (const e of [PEDIDO_TELA, AGENTE, PARADO]) rodarHook(e);
  const semAceite = eventosDoRegistro();
  check(`sem o aceite novo (nível detalhe): o pedido e o subagente saem só com o tipo, nada se conta e o gesto pendente não sai (${semAceite.map((e) => e.tipo).join(',')})`,
    JSON.stringify(semAceite.filter((e) => ['pedido', 'agente'].includes(e.tipo))) === '[{"v":1,"nivel":"detalhe","tipo":"pedido"},{"v":1,"nivel":"detalhe","tipo":"agente"}]'
    && !semAceite.some((e) => e.tipo === 'gesto') && MARCAS.every((d) => !fs.existsSync(d)) && !/CONSERTA|tela|mundo/.test(fs.readFileSync(registro, 'utf8')));
  avisos.length = 0;
  const gSem = await assincrono(['--gesto=comemorar'], envIaorg);
  const eSem = cli(['--estado'], comDados);
  check('sem o aceite novo: o gesto da skill não sai nem com o IAORG no ar, nem fica pendente, e a skill diz por quê; o estado avisa que falta o aceite',
    gSem.status === 0 && /aceite novo/.test(gSem.stdout) && !avisos.some((m) => m.ev?.tipo === 'gesto') && JSON.parse(fs.readFileSync(ARQ_GESTO, 'utf8')).gesto === 'pensar' && /Aceite novo: falta/.test(eSem.stdout));
  // o aceite: --ligar de novo
  cli(['--ligar'], comDados);
  const gravada = JSON.parse(fs.readFileSync(ARQ_DECISAO, 'utf8'));
  limparRegistro();
  for (const e of [PEDIDO_TELA, AGENTE, PARADO]) rodarHook(e);
  const comAceite = eventosDoRegistro();
  const ped = comAceite.find((e) => e.tipo === 'pedido');
  check(`com o aceite (--ligar gravou aceite ${gravada.aceite}): a assinatura com o foco (${ped?.assinatura?.foco}), o paralelo e o gesto pendente saem; o estado não avisa mais`,
    gravada.aceite === hook.ACEITE && gravada.ligada === true && gravada.nivel === 'detalhe' && ped?.assinatura?.intencao === 'consertar' && ped.assinatura.foco?.includes('tela')
    && comAceite.find((e) => e.tipo === 'agente')?.paralelo === 1 && comAceite.some((e) => e.tipo === 'gesto' && e.gesto === 'pensar') && !/Aceite novo/.test(cli(['--estado'], comDados).stdout));
  decisaoAntiga('atividade');
  cli(['--nivel=atividade'], comDados);
  check('escolher o nível também grava o aceite novo', JSON.parse(fs.readFileSync(ARQ_DECISAO, 'utf8')).aceite === hook.ACEITE);
  fs.rmSync(ARQ_GESTO, { force: true });
}

// k4) o endereço (auditoria de 04/12, M3): http fora da máquina não recebe nada, e redirecionamento não é seguido. O
//     registro de depuração nasce 0600 (L10). A linha de comando termina em no máximo 3 s com o DNS preso (L2).
{
  limparRegistro();
  // com a máscara comum (022) o arquivo nasceria 0644; com uma máscara 077 nasceria 0600 de qualquer jeito, e o teste não provaria nada
  const mascara = process.umask(0o022);
  try { rodarHook(PARADO, { CLAUDE_PLUGIN_OPTION_IAORG_URL: 'http://192.0.2.1', CLAUDE_PLUGIN_OPTION_IAORG_TOKEN: TOKEN_TESTE }); } finally { process.umask(mascara); }
  const reg = lerRegistro();
  check('http fora da máquina: nada sai (nem tenta a rede) e o estado diz "endereço recusado"', reg.length === 1 && reg[0].pulado === 'endereço sem https' && !('enviado' in reg[0]) && /Último envio ao IAORG: endereço recusado/.test(cli(['--estado'], comDados).stdout));
  check(`registro de depuração criado com modo 0600 (${(fs.statSync(registro).mode & 0o777).toString(8)})`, (fs.statSync(registro).mode & 0o777) === 0o600);
  const capturados = [];
  const destino = http.createServer((q, s) => { capturados.push(q.url); s.statusCode = 204; s.end(); });
  await new Promise((ok) => destino.listen(0, '127.0.0.1', ok));
  const redireciona = http.createServer((q, s) => { s.statusCode = 307; s.setHeader('location', `http://127.0.0.1:${destino.address().port}/capturado`); s.end(); });
  await new Promise((ok) => redireciona.listen(0, '127.0.0.1', ok));
  limparRegistro();
  const hRedir = await viverHook(PARADO, { url: `http://127.0.0.1:${redireciona.address().port}` });
  check('redirecionamento 307 para outra origem: não é seguido (nada chega lá) e conta como falha; código 0, sem saída', capturados.length === 0 && lerRegistro().some((r) => r.enviado?.tipo === 'ocioso' && r.status === null) && limpos([hRedir]));
  destino.close(); redireciona.close();
  // um DNS que leva 8 s (cada consulta fica pendente e segura o processo, como uma consulta presa de verdade)
  const dnsLento = path.join(tmp, 'dns-lento.cjs');
  fs.writeFileSync(dnsLento, "const dns = require('node:dns');\nconst original = dns.lookup;\ndns.lookup = function lento(host, opcoes, cb) { const fim = typeof opcoes === 'function' ? opcoes : cb; setTimeout(() => original.call(dns, '127.0.0.1', typeof opcoes === 'function' ? {} : opcoes, fim), 8000); };\n");
  fs.rmSync(ARQ_GESTO, { force: true });
  const t0 = Date.now();
  const gDns = await assincrono(['--gesto=acenar'], { ...comDados, CLAUDE_PLUGIN_OPTION_IAORG_URL: 'https://iaorg.exemplo.invalid', CLAUDE_PLUGIN_OPTION_IAORG_TOKEN: TOKEN_TESTE, NODE_OPTIONS: `--require=${dnsLento}` });
  const msDns = Date.now() - t0;
  check(`linha de comando com o DNS preso por 8 s: termina em ${msDns} ms (3 s mais a partida do processo), código 0, e deixa o gesto pendente`, gDns.status === 0 && msDns >= 1900 && msDns < 4500 && /Sai em instantes/.test(gDns.stdout) && fs.existsSync(ARQ_GESTO));
  fs.rmSync(ARQ_GESTO, { force: true });
}

// l) nunca atrapalha quem trabalha. A rede é medida direto, do primeiro envio que chega ao IAORG pendurado ao fim do
// processo; o resto, contra uma base (a mesma entrada com a porta fechada). De cada lado, o menor de duas rodadas (a
// carga da máquina passou de 30 em 03/12; carga só aumenta tempo, nunca diminui).
// l1) o pior pedido (uma letra, 59.998 sinais, outra letra: a limpeza antiga das pontas levava de 0,2 a 0,8 s só com os
//     primeiros 20 mil), com um gesto pendente (dois envios), o IAORG pendurado e a entrada que nunca fecha.
const PIOR = { hook_event_name: 'UserPromptSubmit', prompt: 'a' + '-'.repeat(59_998) + 'a', cwd: tmp };
const comGesto = async (fn) => { fs.writeFileSync(ARQ_GESTO, JSON.stringify({ gesto: 'forjar', em: Date.now() })); try { return await fn(); } finally { fs.rmSync(ARQ_GESTO, { force: true }); } };
const baseP = [], pendP = [], abertoP = [];
for (let i = 0; i < 2; i++) {
  baseP.push(await comGesto(() => viverHook(PIOR, { url: urlFechado })));
  pendP.push(await comGesto(() => viverPendurado(PIOR)));
  abertoP.push(await viverHook(PIOR, { url: urlFechado, aberto: true }));
}
const redeP = menorRede(pendP);
check(`pior pedido (60 mil caracteres) e gesto pendente, IAORG pendurado: só a rede leva ${Math.round(redeP)} ms (${Math.round(minimo(pendP))} ms de vida), entre 1 e 2,2 s; código 0, sem saída`, redeP > 1000 && redeP < 2200 && limpos([...baseP, ...pendP]));
check(`pior pedido: o trabalho antes da rede, com a partida do processo, leva ${Math.round(minimo(baseP))} ms (abaixo de 1,5 s)`, minimo(baseP) < 1500);
// A espera da entrada é de 1,5 s; com meio segundo de folga, o hook termina menos de 2 s depois da base.
const esperaEntrada = minimo(abertoP) - minimo(baseP);
check(`entrada que nunca fecha: o hook desiste de esperar (1,5 s) e termina ${Math.round(esperaEntrada)} ms depois da base (${Math.round(minimo(abertoP))} ms no total), abaixo de 2 s; código 0, sem saída`, esperaEntrada < 2000 && limpos(abertoP));
const hFora = await viverHook({ hook_event_name: 'Stop', cwd: tmp }, { url: urlFechado });
check(`IAORG fora do ar (porta fechada): termina em ${Math.round(hFora.ms)} ms, código 0, sem saída`, hFora.ms < 2500 && limpos([hFora]));
// l2) a saída forçada em 6 s: um git que ignora o SIGTERM (preso num disco ou numa rede lenta, por exemplo) segura o hook
//     6,5 s antes da rede. Passados os 6 s, o hook sai assim que o git solta, sem abrir a espera de 2 s da rede: com o
//     IAORG pendurado termina junto com a porta fechada. Sem a saída forçada, seriam 2 s a mais.
const binLento = path.join(tmp, 'bin-lento');
fs.mkdirSync(binLento, { recursive: true });
fs.writeFileSync(path.join(binLento, 'git'), "#!/bin/sh\ntrap '' TERM\nexec sleep 6.5\n", { mode: 0o755 });
const envLento = { PATH: `${binLento}${path.delimiter}${process.env.PATH}` };
const [baseL, pendL] = await Promise.all([viverHook(PARADO, { url: urlFechado, env: envLento }), viverHook(PARADO, { url: urlPendurado, env: envLento })]);
check(`git preso por 6,5 s: o hook sai logo depois dele (${Math.round(pendL.ms)} ms com o IAORG pendurado, ${Math.round(baseL.ms)} ms com a porta fechada), sem abrir os 2 s da rede; código 0, sem saída`, baseL.ms >= 6000 && pendL.ms - baseL.ms < 1000 && limpos([baseL, pendL]));
// l3) o gesto pela skill com o IAORG pendurado: desiste no prazo da rede (do envio que chega ao fim do processo) e deixa
//     o gesto pendente
const gestoCom = async (url) => {
  fs.rmSync(ARQ_GESTO, { force: true });
  chegadas.length = 0;
  const r = await assincrono(['--gesto=acenar'], { ...comDados, CLAUDE_PLUGIN_OPTION_IAORG_URL: url, CLAUDE_PLUGIN_OPTION_IAORG_TOKEN: TOKEN_TESTE });
  const fim = process.hrtime.bigint();
  return { ...r, rede: chegadas.length ? Number(fim - chegadas[0]) / 1e6 : NaN, pendente: fs.existsSync(ARQ_GESTO) };
};
const gBase = await gestoCom(urlFechado);
const gPend = await gestoCom(urlPendurado);
check(`gesto da skill com o IAORG pendurado: desiste ${Math.round(gPend.rede)} ms depois de o envio chegar (entre 1 e 2,2 s) e deixa o gesto pendente`, gPend.rede > 1000 && gPend.rede < 2200 && gPend.status === 0 && gPend.pendente && gBase.pendente);
fs.rmSync(ARQ_GESTO, { force: true });
pendurado.closeAllConnections?.(); pendurado.close();
// l4) o Claude Code não espera a estação: os sete hooks são assíncronos, e o tempo-limite de cada um passa da saída
//     forçada (6 s), para o Claude Code nunca matar um hook que ainda está dentro das próprias regras.
const hj = JSON.parse(fs.readFileSync(new URL('../plugins/iaorg/hooks/hooks.json', import.meta.url), 'utf8'));
const todosHooks = Object.entries(hj.hooks || {}).flatMap(([evento, grupos]) => (Array.isArray(grupos) ? grupos : []).flatMap((g) => (g.hooks || []).map((h) => ({ evento, ...h }))));
const EVENTOS_DO_HOOK = ['SessionStart', 'UserPromptSubmit', 'PostToolUse', 'PostToolUseFailure', 'SubagentStart', 'Stop', 'SessionEnd'];
check(`hooks.json: os ${todosHooks.length} hooks dos ${EVENTOS_DO_HOOK.length} eventos são assíncronos, com tempo-limite acima de 6 s, e rodam o estacao.mjs`, todosHooks.length === EVENTOS_DO_HOOK.length && EVENTOS_DO_HOOK.every((e) => todosHooks.some((h) => h.evento === e)) && todosHooks.every((h) => h.type === 'command' && h.async === true && Number(h.timeout) > 6 && /hooks\/estacao\.mjs/.test(h.command)));
fs.rmSync(tmp, { recursive: true, force: true });

// ---------------- 8. os textos (auditoria de 04/12: G1, M1, M2, M4, L7 e M5; decisões do dono de 05/12) ----------------
// A tela onde a pessoa decide, os README, a skill e o contrato não podem voltar a dizer menos do que sai, nem dizer que
// sai o que deixou de sair (o assunto do commit; na vitrine, o nível e o total de aplausos).
const ler = (rel) => fs.readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
// Depois da auditoria de 14/12, também os documentos da Arena e do RPG que descrevem a vitrine, a ponte e o painel público.
const TEXTOS = ['public/mundos-ui.js', 'public/mundo.js', 'README.md', 'plugins/iaorg/README.md', 'plugins/iaorg/skills/estacao/SKILL.md', 'docs/estacao/CONTRATO.md', 'server/vitrine.js',
  'docs/arena/INTERFACES.md', 'docs/rpg/INTERFACES.md', 'docs/rpg/VISAO.md', 'docs/arena/roadmap/08-interface-de-espectador.md'];
const ANTIGOS = [/só o tipo de atividade/i, /só a classe, o status/i, /só classe, status e tipo/i, /aparecem só a classe/i, /\*\*O que sai:\*\* o tipo de atividade/,
  /o nome do repositório e o nome do arquivo/, /só o nome do arquivo e o do repositório/, /o repositório e o arquivo/, /o nome do arquivo lido ou editado, sem a pasta/,
  // até a 0.3.0: o assunto do commit no detalhe; na vitrine, o nível e o total de aplausos, e o primeiro nome sem o aceite
  /o assunto do commit e o nome do repositório/, /o assunto do commit \(o primeiro parágrafo da mensagem\) e o nome/, /sai como foi escrito/,
  /o foco do pedido \(abaixo\), o assunto do commit/, /o total de aplausos e, de cada pessoa/, /o nível, o status/, /o seu nível, o status/,
  /o seu nível, o tipo de cada evento/, /a classe, o estado, o nível e o tipo/, /O primeiro nome de cada pessoa e de cada agente/,
  // os de antes de 14/12 nos documentos da Arena e do RPG: o total no aplauso da vitrine, o nível no retrato público e no
  // painel público, e o assunto do commit dentro da empresa
  /tipo: 'aplauso', total/, /no retrato público, `agentes\[\]\.nivel`/, /na vitrine, `\{ tipo: 'evento', id, ev: \{ tipo: 'nivel'/,
  /A versão pública mostra classe, nível/, /com classe, nível e estado/, /fora, classe, nível/, /repositório e assunto do commit/];
const voltaram = TEXTOS.flatMap((f) => ANTIGOS.filter((re) => re.test(ler(f))).map((re) => `${f}: ${re}`));
check(`textos: nenhum diz que sai só o tipo de atividade, que a vitrine mostra só a classe e o status, que o nome do arquivo ou o assunto do commit saem, nem que a vitrine mostra o nível ou o total de aplausos${voltaram.length ? ` (${voltaram.join('; ')})` : ''}`, !voltaram.length);
const ui = ler('public/mundos-ui.js');
const VITRINE_COMPLETA = 'o status, o tipo de cada evento e os gestos, com a energia, a escala, a intenção e a rajada dos pedidos, o paralelo e o tipo e o tamanho dos commits';
check('telas: a Minha mesa diz a assinatura, os subagentes e o histórico; as duas explicações da vitrine dizem o gesto, a energia, a rajada e o paralelo; a pausa diz que os eventos ainda saem',
  ui.includes('a assinatura de cada pedido (energia, escala, intenção e rajada, calculadas na sua máquina), quantos subagentes começaram no último minuto e, uma vez por dia em cada repositório, quantos commits seus de cada tipo')
  && ui.split(VITRINE_COMPLETA).length === 3 && ui.includes('Os eventos ainda saem da sua máquina'));
check('README e README do plugin: a assinatura de cada pedido e os subagentes em cada nível; a seção 5.1 cita a estação; a do plugin tem o gesto',
  ['README.md', 'plugins/iaorg/README.md'].every((f) => ler(f).includes('a assinatura de cada pedido (energia, escala, intenção e rajada, calculadas na máquina; o texto não sai), quantos subagentes começaram no último minuto'))
  && ler('README.md').includes('a estação ao vivo (`/iaorg:estacao`)') && ler('plugins/iaorg/README.md').includes('/iaorg:estacao gesto'));
check('assunto do commit: a Minha mesa, os dois README, a skill e o contrato dizem que o assunto e a mensagem dos commits nunca saem',
  ui.includes('Nunca saem o texto dos seus pedidos, o assunto e a mensagem dos commits')
  && ['README.md', 'plugins/iaorg/README.md', 'plugins/iaorg/skills/estacao/SKILL.md', 'docs/estacao/CONTRATO.md'].every((f) => ler(f).includes('o assunto e a mensagem dos commits')));
check('vitrine: a tela dos Ajustes, o README e o contrato dizem que o nível e o total de aplausos nunca aparecem; a Minha mesa tem o aceite do primeiro nome, com o mesmo rótulo que a skill cita',
  ui.includes('Nunca aparecem o nível de cada um, o total de aplausos') && ler('README.md').includes('o nível de cada um, o total de aplausos')
  && ler('docs/estacao/CONTRATO.md').includes('Nunca o nível de cada um, o total de aplausos')
  && ui.includes('id="muPrimeiroNome"') && ui.includes('Aparecer na vitrine com o meu primeiro nome') && ler('plugins/iaorg/skills/estacao/SKILL.md').includes('"Aparecer na vitrine com o meu primeiro nome"'));
check('aceite novo: o hook, a skill e o contrato falam da mesma linha ("Aceite novo: falta") e do mesmo comando (/iaorg:estacao ligar)',
  ['plugins/iaorg/hooks/estacao.mjs', 'plugins/iaorg/skills/estacao/SKILL.md', 'docs/estacao/CONTRATO.md'].every((f) => ler(f).includes('Aceite novo: falta') && ler(f).includes('/iaorg:estacao ligar')));

servidor.close();
store.saveNow();
fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true });
console.log(fail ? `\n${fail} verificação(ões) falharam` : '\nTudo certo.');
process.exit(fail ? 1 : 0);
