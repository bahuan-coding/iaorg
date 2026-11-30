// Simula uma sessão do Claude Code contra o hook da estação ao vivo (plugins/iaorg/hooks/estacao.mjs),
// num repositório git temporário com commits de verdade. Mostra cada evento enviado e a resposta do servidor,
// e confere que o texto do pedido, o conteúdo dos arquivos e a saída dos comandos não saíram.
//
// Uso: node scripts/simular-estacao.mjs --url=http://127.0.0.1:3000 --token=iaorg_... [--nivel=atividade]
// Tokens de demonstração: scripts/empresa-demo.mjs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const HOOK = path.resolve(aqui, '../plugins/iaorg/hooks/estacao.mjs');
const arg = (n, d = '') => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const url = arg('url', 'http://127.0.0.1:3000');
const token = arg('token');
const nivel = arg('nivel', 'atividade');
if (!token) { console.error('Informe --token=iaorg_… (gere com scripts/empresa-demo.mjs)'); process.exit(1); }

// Marcas que NUNCA podem aparecer no que é enviado.
const SEGREDOS = { pedido: 'SEGREDO-DO-PEDIDO-7f3a', arquivo: 'SEGREDO-DO-ARQUIVO-91c2', saida: 'SEGREDO-DA-SAIDA-44be', pasta: 'pasta-secreta-d0e1' };

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-sim-'));
const repo = path.join(base, SEGREDOS.pasta, 'loja');
const dados = path.join(base, 'plugin-data');
const registro = path.join(base, 'registro.jsonl');
fs.mkdirSync(repo, { recursive: true });
const sh = (cmd, args, opts = {}) => execFileSync(cmd, args, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts });
const git = (...a) => sh('git', a);

// Repositório com um pequeno histórico (para o arquétipo começar de algum lugar).
git('init', '-q', '-b', 'main');
git('config', 'user.email', 'simulador@demo.invalid');
git('config', 'user.name', 'Simulador');
git('config', 'commit.gpgsign', 'false');
const escrever = (rel, txt) => { fs.mkdirSync(path.dirname(path.join(repo, rel)), { recursive: true }); fs.writeFileSync(path.join(repo, rel), txt); };
escrever('README.md', '# Loja\n'); git('add', '-A'); git('commit', '-q', '-m', 'docs: leia-me');
escrever('soma.mjs', 'export const soma = (a, b) => a - b;\n'); git('add', '-A'); git('commit', '-q', '-m', 'feat: soma');
escrever('desconto.mjs', 'export const desconto = (v) => v * 0.9;\n'); git('add', '-A'); git('commit', '-q', '-m', 'feat: desconto');
escrever('test-soma.mjs', `import { soma } from './soma.mjs';\nif (soma(2, 3) !== 5) { console.log('${SEGREDOS.saida}: esperado 5'); process.exit(1); }\nconsole.log('${SEGREDOS.saida}: ok');\n`);

const env = { ...process.env, CLAUDE_PLUGIN_DATA: dados, CLAUDE_PLUGIN_OPTION_IAORG_URL: url, CLAUDE_PLUGIN_OPTION_IAORG_TOKEN: token, IAORG_ESTACAO_REGISTRO: registro };
const sessao = `sim-${Date.now()}`;
let lidas = 0;
let falhas = 0;
let enviados = 0;
const todosEnviados = [];

function novasLinhas() {
  const linhas = fs.existsSync(registro) ? fs.readFileSync(registro, 'utf8').split('\n').filter(Boolean) : [];
  const novas = linhas.slice(lidas).map((l) => JSON.parse(l));
  lidas = linhas.length;
  return novas;
}
function mostrar(rotulo, saidaDoHook) {
  console.log(`\n▸ ${rotulo}`);
  if (saidaDoHook) { console.log(`  ✗ o hook escreveu na saída: ${JSON.stringify(saidaDoHook).slice(0, 120)}`); falhas++; }
  const novas = novasLinhas();
  if (!novas.length) console.log('  (nada enviado)');
  for (const n of novas) {
    if (n.pulado) { console.log(`  · não enviado (${n.pulado}): ${JSON.stringify(n.ev)}`); continue; }
    enviados++;
    todosEnviados.push(n.enviado);
    const ok = n.status === 204;
    if (!ok) falhas++;
    console.log(`  ${ok ? '✓' : '✗'} ${n.status ?? 'sem resposta'}  ${JSON.stringify(n.enviado)}${n.erro ? ` (${n.erro})` : ''}`);
  }
}

function hook(evento, rotulo) {
  const entrada = { session_id: sessao, transcript_path: path.join(base, 't.jsonl'), cwd: repo, ...evento };
  const r = spawnSync(process.execPath, [HOOK], { input: JSON.stringify(entrada), env, cwd: repo, encoding: 'utf8', timeout: 10_000 });
  if (r.status !== 0) { console.log(`  ✗ o hook terminou com código ${r.status}`); falhas++; }
  mostrar(rotulo, (r.stdout || '') + (r.stderr || ''));
}
// Roda o comando de verdade; se ele falhar, o Claude Code chamaria PostToolUseFailure.
const bash = (command, rotulo) => {
  let stdout = '';
  let stderr = '';
  let falhou = false;
  try { stdout = sh('bash', ['-c', command]); } catch (e) { stdout = e.stdout || ''; stderr = e.stderr || ''; falhou = true; }
  hook({ hook_event_name: falhou ? 'PostToolUseFailure' : 'PostToolUse', tool_name: 'Bash', tool_input: { command, description: rotulo }, tool_response: { stdout, stderr, interrupted: false }, ...(falhou ? { error: stdout } : {}) }, rotulo);
};
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

console.log(`Simulando uma sessão do Claude Code contra ${url} (nível ${nivel})`);
console.log(`Repositório temporário: ${repo}`);

const liga = spawnSync(process.execPath, [HOOK, '--ligar', `--nivel=${nivel}`], { env: { ...env, IAORG_ESTACAO_REGISTRO: '' }, encoding: 'utf8' });
console.log(`\n▸ /iaorg:estacao ligar\n${liga.stdout.trim().replace(/^/gm, '  ')}`);

hook({ hook_event_name: 'SessionStart', source: 'startup', model: 'claude' }, 'SessionStart');
hook({ hook_event_name: 'UserPromptSubmit', prompt: `Conserte a soma. ${SEGREDOS.pedido}` }, 'UserPromptSubmit (pedido)');
hook({ hook_event_name: 'PostToolUse', tool_name: 'Read', tool_input: { file_path: path.join(repo, 'soma.mjs') }, tool_response: { file: { content: `${fs.readFileSync(path.join(repo, 'soma.mjs'), 'utf8')}// ${SEGREDOS.arquivo}` } } }, 'Read soma.mjs');
const errado = fs.readFileSync(path.join(repo, 'soma.mjs'), 'utf8');
escrever('soma.mjs', `export const soma = (a, b) => a * b; // ${SEGREDOS.arquivo}\n`);
hook({ hook_event_name: 'PostToolUse', tool_name: 'Edit', tool_input: { file_path: path.join(repo, 'soma.mjs'), old_string: errado, new_string: `a * b ${SEGREDOS.arquivo}` }, tool_response: { filePath: path.join(repo, 'soma.mjs') } }, 'Edit soma.mjs (primeira tentativa)');
await espera(300);
bash('node test-soma.mjs', 'Bash: teste (falha)');
await espera(2100); // o hook espaça eventos frequentes do mesmo tipo em 2 s
escrever('soma.mjs', `export const soma = (a, b) => a + b; // ${SEGREDOS.arquivo}\n`);
hook({ hook_event_name: 'PostToolUse', tool_name: 'Edit', tool_input: { file_path: path.join(repo, 'soma.mjs'), old_string: 'a * b', new_string: `a + b ${SEGREDOS.arquivo}` }, tool_response: { filePath: path.join(repo, 'soma.mjs') } }, 'Edit soma.mjs (correção)');
await espera(300);
bash('node test-soma.mjs', 'Bash: teste (passa)');
await espera(300);
bash('git add -A && git commit -q -m "fix: soma somava errado"', 'Bash: git commit');
await espera(300);
hook({ hook_event_name: 'Stop', stop_hook_active: false }, 'Stop');
hook({ hook_event_name: 'SessionEnd', reason: 'other' }, 'SessionEnd');

// O que saiu não pode ter nenhum segredo, nem o caminho do repositório.
const tudo = JSON.stringify(todosEnviados);
const vazou = [...Object.entries(SEGREDOS).filter(([, v]) => tudo.includes(v)).map(([k]) => k), ...(tudo.includes(base) ? ['caminho'] : [])];
console.log(`\n${enviados} eventos enviados, ${falhas ? `${falhas} com problema` : 'todos com 204'}.`);
console.log(vazou.length ? `✗ VAZOU: ${vazou.join(', ')}` : '✓ Nenhum texto de pedido, conteúdo de arquivo, saída de comando ou caminho saiu da máquina.');
fs.rmSync(base, { recursive: true, force: true });
process.exit(falhas || vazou.length || !enviados ? 1 : 0);
