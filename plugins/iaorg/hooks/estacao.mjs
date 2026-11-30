#!/usr/bin/env node
// Estação ao vivo do IAORG: transforma cada evento do Claude Code num evento mínimo e manda para o IAORG,
// para o personagem da pessoa trabalhar junto no escritório. Contrato: docs/estacao/CONTRATO.md.
//
// Este arquivo é AUTOCONTIDO: o plugin é instalado sozinho, sem o resto do repositório. Por isso leva uma
// cópia de classificarCommit e tamanhoCommit (de public/arquetipos.js); scripts/test-station.mjs confere que
// as duas cópias dão o mesmo resultado.
//
// Regras que não se negociam (a estação nunca atrasa nem quebra a sessão de quem trabalha):
//  - como hook, nunca escreve na saída e sempre termina com código 0;
//  - desiste da rede em 2 segundos;
//  - o que sai é montado por lista do que pode. O texto do pedido, o conteúdo de arquivos, a saída de
//    comandos, caminhos completos e variáveis de ambiente nunca saem, em nível nenhum.
//
// Uso na linha de comando (pela skill /iaorg:estacao): --ligar, --desligar, --nivel=<presenca|atividade|detalhe>, --estado.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const NIVEIS = ['presenca', 'atividade', 'detalhe'];
const FREQUENTES = ['lendo', 'buscando', 'editando', 'terminal', 'web', 'ativo'];
const INTERVALO_MS = 2000;
const REDE_MS = 2000;

// ---------------- cópia de public/arquetipos.js (manter igual; o teste confere) ----------------
const TIPOS = ['feat', 'fix', 'refactor', 'perf', 'test', 'docs', 'chore'];
function normalizarTipo(t) {
  const k = String(t || '').toLowerCase().trim();
  if (TIPOS.includes(k)) return k;
  return { feature: 'feat', bugfix: 'fix', hotfix: 'fix', bug: 'fix', refactoring: 'refactor', style: 'refactor', tests: 'test', doc: 'docs', build: 'chore', ci: 'chore', deps: 'chore', revert: 'fix' }[k] || 'chore';
}
export function classificarCommit(assunto = '', arquivos = []) {
  const s = String(assunto).trim();
  const m = s.match(/^(\w+)(?:\([^)]*\))?!?:\s/);
  if (m) {
    const bruto = m[1].toLowerCase();
    if (TIPOS.includes(bruto) || ['feature', 'bugfix', 'hotfix', 'style', 'tests', 'doc', 'build', 'ci', 'deps', 'revert'].includes(bruto)) return normalizarTipo(bruto);
  }
  const fs_ = arquivos.map((f) => String(f).toLowerCase());
  if (fs_.length) {
    const todos = (re) => fs_.every((f) => re.test(f));
    if (todos(/(^|\/)(test|tests|__tests__|spec)\/|\.(test|spec)\.[a-z]+$|(^|\/)test[-_][^/]+$/)) return 'test';
    if (todos(/\.(md|mdx|rst|txt)$|(^|\/)docs?\//)) return 'docs';
    if (todos(/(^|\/)(package(-lock)?\.json|pnpm-lock\.yaml|yarn\.lock|dockerfile|docker-compose[^/]*|\.github\/.*|\.gitignore|[^/]*\.ya?ml|[^/]*\.toml|makefile)$/)) return 'chore';
  }
  const t = s.toLowerCase();
  if (/\b(fix|corrig|conserta|bug|hotfix|erro|falha|quebra|regress)/.test(t)) return 'fix';
  if (/\b(refactor|refator|reorganiz|renome|simplific|limpa|cleanup|extrai)/.test(t)) return 'refactor';
  if (/\b(perf|otimiz|optimi|mais rápid|cache|lento)/.test(t)) return 'perf';
  if (/\b(test|teste|spec|cobertura)/.test(t)) return 'test';
  if (/\b(doc|readme|leiame|coment|guia)/.test(t)) return 'docs';
  if (/\b(bump|deps|depend|ci\b|build|docker|config|lint|chore|vers[aã]o)/.test(t)) return 'chore';
  return 'feat';
}
export const tamanhoCommit = (mais = 0, menos = 0) => { const n = (+mais || 0) + (+menos || 0); return n <= 30 ? 'p' : n <= 300 ? 'm' : 'g'; };

// ---------------- do evento do Claude Code para o tipo do IAORG ----------------
const RE_COMMIT = /(^|[;&|(]\s*|\s)git\s+(-C\s+\S+\s+|-c\s+\S+\s+)*commit\b(?![^;&|]*--dry-run)/;
const RE_PUSH = /(^|[;&|(]\s*|\s)git\s+(-C\s+\S+\s+)*push\b/;
const RE_PR = /(^|[;&|(]\s*|\s)gh\s+pr\s+create\b/;
const RE_TESTE = /\b(npm|pnpm|yarn|bun)\s+(run\s+)?test\b|\bnode\s+--test\b|\b(jest|vitest|mocha|pytest|rspec|phpunit)\b|\bgo\s+test\b|\bcargo\s+test\b|\bplaywright\s+test\b|\bmake\s+(test|check)\b|\bdeno\s+test\b|\bpython3?\s+-m\s+(pytest|unittest)\b|\bnode\s+\S*test[\w.-]*\.[cm]?[jt]s\b/;

/** Que tipos (um comando pode fazer commit e push de uma vez) este evento do Claude Code vira. */
export function tiposDoEvento(e) {
  const nome = e?.hook_event_name;
  if (nome === 'SessionStart') return [{ tipo: 'sessao_inicio' }];
  if (nome === 'SessionEnd') return [{ tipo: 'sessao_fim' }];
  if (nome === 'Stop') return [{ tipo: 'ocioso' }];
  if (nome === 'UserPromptSubmit') return [{ tipo: 'pedido' }];
  if (nome === 'SubagentStart') return [{ tipo: 'agente' }];
  if (nome !== 'PostToolUse' && nome !== 'PostToolUseFailure') return [];
  const falhou = nome === 'PostToolUseFailure';
  const ferramenta = String(e.tool_name || '');
  if (ferramenta === 'Bash') {
    const cmd = String(e.tool_input?.command || '');
    const interrompido = !!e.tool_response?.interrupted;
    if (RE_TESTE.test(cmd)) return [{ tipo: 'teste', ok: !falhou && !interrompido }];
    if (falhou) return [{ tipo: 'terminal' }];
    const out = [];
    if (RE_COMMIT.test(cmd)) out.push({ tipo: 'commit' });
    if (RE_PUSH.test(cmd)) out.push({ tipo: 'push' });
    if (RE_PR.test(cmd)) out.push({ tipo: 'pr' });
    return out.length ? out : [{ tipo: 'terminal' }];
  }
  if (falhou) return [];
  if (ferramenta === 'Read') return [{ tipo: 'lendo' }];
  if (ferramenta === 'Grep' || ferramenta === 'Glob') return [{ tipo: 'buscando' }];
  if (['Edit', 'Write', 'NotebookEdit', 'MultiEdit'].includes(ferramenta)) return [{ tipo: 'editando' }];
  if (ferramenta === 'WebFetch' || ferramenta === 'WebSearch') return [{ tipo: 'web' }];
  return [];
}

// Texto curto e sem caracteres de controle (o servidor recusa o que passar de 120).
// eslint-disable-next-line no-control-regex
const curto = (s) => String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, ' ').trim().slice(0, 120);

/**
 * Monta o que sai da máquina, por lista do que pode.
 * extras (lidos do git pela parte impura): { commit: { assunto, arquivos: [{ arquivo, mais, menos }] }, repo, historico }.
 * Só no nível detalhe vão: assunto do commit, nome do repositório e nome (sem pasta) do arquivo.
 */
export function montarEvento(base, nivel, entrada = {}, extras = {}) {
  const n = NIVEIS.includes(nivel) ? nivel : 'atividade';
  if (n === 'presenca') {
    const tipo = ['sessao_inicio', 'sessao_fim', 'ocioso'].includes(base.tipo) ? base.tipo : 'ativo';
    return { v: 1, nivel: n, tipo };
  }
  const ev = { v: 1, nivel: n, tipo: base.tipo };
  const detalhe = n === 'detalhe';
  if (base.tipo === 'teste') ev.ok = base.ok === true;
  if (base.tipo === 'commit' && extras.commit) {
    const lista = extras.commit.arquivos || [];
    const mais = lista.reduce((s, a) => s + (+a.mais || 0), 0);
    const menos = lista.reduce((s, a) => s + (+a.menos || 0), 0);
    ev.commit = { tipo: classificarCommit(extras.commit.assunto, lista.map((a) => a.arquivo)), tamanho: tamanhoCommit(mais, menos), arquivos: lista.length, mais, menos };
    if (detalhe) { ev.commit.assunto = curto(extras.commit.assunto); if (extras.repo) ev.commit.repo = curto(extras.repo); }
  }
  if (detalhe && (base.tipo === 'push' || base.tipo === 'pr') && extras.repo) ev.commit = { repo: curto(extras.repo) };
  if (detalhe && ['lendo', 'editando'].includes(base.tipo)) {
    const arq = entrada.tool_input?.file_path || entrada.tool_input?.notebook_path;
    if (arq) ev.detalhe = curto(path.basename(String(arq)));
  }
  if (base.tipo === 'sessao_inicio' && extras.historico) {
    const h = {};
    for (const t of TIPOS) if (extras.historico[t] > 0) h[t] = Math.floor(extras.historico[t]);
    if (Object.keys(h).length) ev.historico = h;
  }
  return ev;
}

/** Evento do Claude Code → lista de eventos do IAORG (puro: o git entra por `extras`). */
export const reduzir = (entrada, nivel, extras = {}) => tiposDoEvento(entrada).map((b) => montarEvento(b, nivel, entrada, extras));

// ---------------- git (só leitura, no repositório onde a sessão roda) ----------------
const git = (cwd, args) => execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', timeout: 1500, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 4 << 20 });
const raizDoRepo = (cwd) => { try { return git(cwd, ['rev-parse', '--show-toplevel']).trim(); } catch { return null; } };

/** Último commit: assunto e linhas por arquivo. Só vale se for recente (o commit que acabou de acontecer). */
export function lerUltimoCommit(cwd) {
  const bruto = git(cwd, ['log', '-1', '--numstat', '--no-color', '--format=%ct%x00%s']);
  const [cabeca, ...linhas] = bruto.split('\n');
  const [quando, assunto] = cabeca.split('\0');
  if (Date.now() / 1000 - (+quando || 0) > 120) return null;
  const arquivos = linhas.filter(Boolean).map((l) => { const [mais, menos, ...nome] = l.split('\t'); return { arquivo: nome.join('\t'), mais: +mais || 0, menos: +menos || 0 }; });
  return { assunto, arquivos };
}

/** Contagem por tipo dos commits do autor nos últimos 90 dias (fica na máquina; sai só a contagem). */
export function lerHistorico(cwd) {
  let email = '';
  try { email = git(cwd, ['config', 'user.email']).trim(); } catch { return null; }
  if (!email) return null;
  const bruto = git(cwd, ['log', '--since=90.days', '--no-merges', '-n', '2000', `--author=${email}`, '--no-color', '--name-only', '--format=%x1e%s']);
  const h = {};
  for (const bloco of bruto.split('\x1e').slice(1)) {
    const [assunto, ...arquivos] = bloco.split('\n');
    const t = classificarCommit(assunto, arquivos.filter(Boolean));
    h[t] = (h[t] || 0) + 1;
  }
  return h;
}

// ---------------- estado local ----------------
function pastaDeDados() {
  const arg = process.argv.find((a) => a.startsWith('--dados='));
  // a skill passa ${CLAUDE_PLUGIN_DATA}; se ele não foi trocado pelo caminho, cai para o padrão abaixo
  if (arg && arg.length > 8 && !arg.includes('$') && path.isAbsolute(arg.slice(8))) return arg.slice(8);
  if (process.env.CLAUDE_PLUGIN_DATA) return process.env.CLAUDE_PLUGIN_DATA;
  // Mesma pasta que o Claude Code usa para iaorg@iaorg, para a linha de comando achar o estado do hook.
  return path.join(os.homedir(), '.claude', 'plugins', 'data', 'iaorg-iaorg');
}
const arquivoEstado = () => path.join(pastaDeDados(), 'estacao.json');
function lerEstado() {
  try { return { ligada: false, nivel: 'atividade', ultimos: {}, historico: {}, ...JSON.parse(fs.readFileSync(arquivoEstado(), 'utf8')) }; } catch { return { ligada: false, nivel: 'atividade', ultimos: {}, historico: {} }; }
}
function gravarEstado(st) {
  fs.mkdirSync(pastaDeDados(), { recursive: true });
  const tmp = `${arquivoEstado()}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(st, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, arquivoEstado());
}

// ---------------- rede ----------------
const opcoes = () => ({ url: String(process.env.CLAUDE_PLUGIN_OPTION_IAORG_URL || '').replace(/\/+$/, ''), token: String(process.env.CLAUDE_PLUGIN_OPTION_IAORG_TOKEN || '') });

// Registro local opcional (para o simulador e para depurar): só o que já foi reduzido, nunca a entrada bruta.
function registrar(obj) {
  const f = process.env.IAORG_ESTACAO_REGISTRO;
  if (!f) return;
  try { fs.appendFileSync(f, `${JSON.stringify({ em: Date.now(), ...obj })}\n`); } catch { /* sem registro, segue */ }
}

async function enviar(ev) {
  const { url, token } = opcoes();
  if (!/^https?:\/\//.test(url) || !/^iaorg_/.test(token)) { registrar({ pulado: 'sem endereço ou token', ev }); return null; }
  try {
    const r = await fetch(`${url}/api/estacao/evento`, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify(ev), signal: AbortSignal.timeout(REDE_MS),
    });
    registrar({ enviado: ev, status: r.status });
    return r.status;
  } catch (e) { registrar({ enviado: ev, status: null, erro: e.name }); return null; }
}

// ---------------- modo hook ----------------
function lerEntrada() {
  return new Promise((resolve) => {
    let dados = '';
    const fim = () => resolve(dados);
    setTimeout(fim, 1500).unref();
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (c) => { dados += c; if (dados.length > 4 << 20) fim(); });
    process.stdin.on('end', fim);
    process.stdin.on('error', fim);
  });
}

async function comoHook() {
  const st = lerEstado();
  if (!st.ligada) return; // desligada: nada é lido além disto, nada sai
  let entrada;
  try { entrada = JSON.parse(await lerEntrada()); } catch { return; }
  const nivel = NIVEIS.includes(st.nivel) ? st.nivel : 'atividade';
  const bases = tiposDoEvento(entrada);
  if (!bases.length) return;
  const cwd = typeof entrada.cwd === 'string' && entrada.cwd ? entrada.cwd : process.cwd();
  const raiz = nivel === 'presenca' ? null : raizDoRepo(cwd);
  const extras = {};
  if (raiz && nivel === 'detalhe') extras.repo = path.basename(raiz);
  if (raiz && bases.some((b) => b.tipo === 'commit')) { try { extras.commit = lerUltimoCommit(raiz); } catch { /* sem commit legível */ } }
  if (raiz && bases.some((b) => b.tipo === 'sessao_inicio')) {
    // uma vez por dia por repositório; a chave local é um hash, para o arquivo de estado não guardar caminhos
    const id = crypto.createHash('sha256').update(raiz).digest('hex').slice(0, 16);
    const hoje = new Date().toISOString().slice(0, 10);
    if (st.historico[id] !== hoje) { try { extras.historico = lerHistorico(raiz); st.historico[id] = hoje; } catch { /* sem histórico */ } }
  }
  const agora = Date.now();
  const saida = [];
  for (const b of bases) {
    if (b.tipo === 'commit' && !extras.commit) { saida.push(montarEvento({ tipo: 'terminal' }, nivel, entrada, extras)); continue; }
    saida.push(montarEvento(b, nivel, entrada, extras));
  }
  const enviar_ = [];
  for (const ev of saida) {
    if (FREQUENTES.includes(ev.tipo)) {
      if (agora - (st.ultimos[ev.tipo] || 0) < INTERVALO_MS) { registrar({ pulado: 'limite de 2 s por tipo', ev }); continue; }
      st.ultimos[ev.tipo] = agora;
    }
    enviar_.push(ev);
  }
  try { gravarEstado(st); } catch { /* sem disco gravável: segue sem o espaçamento */ }
  for (const ev of enviar_) await enviar(ev);
}

// ---------------- linha de comando ----------------
async function comoComando(args) {
  const st = lerEstado();
  const nivelArg = args.find((a) => a.startsWith('--nivel='))?.slice(8);
  if (nivelArg != null) {
    if (!NIVEIS.includes(nivelArg)) { console.log(`Nível desconhecido: ${nivelArg}. Use presenca, atividade ou detalhe.`); return; }
    st.nivel = nivelArg;
  }
  const liga = args.includes('--ligar');
  const desliga = args.includes('--desligar');
  if (liga) st.ligada = true;
  if (desliga) st.ligada = false;
  gravarEstado(st);
  const { url, token } = opcoes();
  // Ligar e desligar avisam o IAORG na hora quando o endereço e o token estão à mão (no hook sempre estão).
  if (desliga) await enviar({ v: 1, nivel: st.nivel, tipo: 'sessao_fim' });
  if (liga) await enviar({ v: 1, nivel: st.nivel, tipo: 'sessao_inicio' });
  const linhas = [
    `Estação: ${st.ligada ? 'LIGADA' : 'desligada'}`,
    `Nível: ${st.nivel}`,
    `Estado local: ${arquivoEstado()}`,
  ];
  if (url || token) linhas.push(`IAORG: ${url || '(sem endereço)'} ${token ? '(token configurado)' : '(sem token)'}`);
  console.log(linhas.join('\n'));
}

async function principal() {
  const args = process.argv.slice(2).filter((a) => !a.startsWith('--dados='));
  if (args.some((a) => ['--ligar', '--desligar', '--estado'].includes(a) || a.startsWith('--nivel='))) return comoComando(args);
  // Modo hook: nada de saída, nunca falha, e um teto de tempo para nunca ficar pendurado.
  const sair = () => process.exit(0);
  process.on('uncaughtException', sair);
  process.on('unhandledRejection', sair);
  setTimeout(sair, 6000).unref();
  try { await comoHook(); } catch { /* nunca quebra a sessão */ }
  process.exit(0);
}

// Só roda quando chamado como programa (o teste importa as funções puras sem disparar nada).
let direto = false;
try { direto = !!process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href; } catch { /* importado */ }
if (direto) principal();
