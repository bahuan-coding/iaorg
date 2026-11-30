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
import { pathToFileURL, fileURLToPath } from 'node:url';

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

// Texto curto e sem caracteres de controle nem de dire\u00e7\u00e3o do texto (o servidor recusa esses e o que passar de 120).
// eslint-disable-next-line no-control-regex
const curto = (s) => String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, 120);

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
// Dois arquivos, cada um com um único dono, para um nunca desfazer o outro:
//  - estacao.json: a decisão da pessoa ({ ligada, nivel, decididoEm }). Só a linha de comando (a skill) grava.
//  - estacao-uso.json: o que o hook lembra ({ ultimos, historico, ultimoEnvio }). Só o hook grava.
// (Antes o hook regravava o arquivo inteiro e podia trazer "ligada" de volta logo depois de a pessoa desligar.)
//
// A pasta é a de dados do plugin, a que o Claude Code dá ao hook em CLAUDE_PLUGIN_DATA: <plugins>/data/<plugin>-<marketplace>.
// A skill passa a mesma em --dados (o Claude Code troca ${CLAUDE_PLUGIN_DATA} no texto da skill). Para não depender
// dessa troca, a pasta também é deduzida de onde este arquivo está instalado, a decisão é gravada em todas as pastas
// conhecidas e quem lê fica com a decisão mais recente. Estado estragado ou escrito à mão fica desligado.
const ARQ_DECISAO = 'estacao.json';
const ARQ_USO = 'estacao-uso.json';
const obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
const absoluta = (d) => typeof d === 'string' && d !== '' && !d.includes('$') && path.isAbsolute(d);

/** Pasta de dados que o Claude Code dá a este plugin, deduzida de <plugins>/cache/<marketplace>/<plugin>/<versão>/hooks/estacao.mjs. */
export function pastaDeduzida(arquivo) {
  const p = path.resolve(arquivo).split(path.sep);
  const i = p.lastIndexOf('cache');
  if (i < 1 || p.length !== i + 6 || p[i + 4] !== 'hooks') return null;
  return path.join(p.slice(0, i).join(path.sep) || path.sep, 'data', `${p[i + 2]}@${p[i + 1]}`.replace(/[^a-zA-Z0-9\-_]/g, '-'));
}
const pastaAntiga = () => path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'plugins', 'data', 'iaorg-iaorg');
function pastasConhecidas() {
  const arg = process.argv.find((a) => a.startsWith('--dados='))?.slice(8);
  let aqui = null;
  try { aqui = pastaDeduzida(fileURLToPath(import.meta.url)); } catch { /* fora da instalação do Claude Code */ }
  return [...new Set([arg, process.env.CLAUDE_PLUGIN_DATA, aqui].filter(absoluta).map((d) => path.resolve(d)))];
}
const pastasParaGravar = () => { const l = pastasConhecidas(); return l.length ? l : [pastaAntiga()]; };
const pastasParaLer = () => [...new Set([...pastasConhecidas(), pastaAntiga()])];

/** A decisão, sempre válida: só `ligada: true` liga; nível desconhecido vira o que menos manda. */
export function normalizarDecisao(bruto) {
  const o = obj(bruto);
  return {
    ligada: o.ligada === true,
    nivel: o.nivel == null ? 'atividade' : NIVEIS.includes(o.nivel) ? o.nivel : 'presenca',
    decididoEm: Number.isFinite(o.decididoEm) ? o.decididoEm : 0,
  };
}
const lerJson = (arquivo) => { try { return JSON.parse(fs.readFileSync(arquivo, 'utf8')); } catch { return undefined; } };
/** A decisão mais recente entre as pastas conhecidas: { decisao, pasta }. */
function lerDecisao() {
  let melhor = null;
  for (const pasta of pastasParaLer()) {
    const bruto = lerJson(path.join(pasta, ARQ_DECISAO));
    if (bruto === undefined) continue;
    const decisao = normalizarDecisao(bruto);
    if (!melhor || decisao.decididoEm > melhor.decisao.decididoEm) melhor = { decisao, pasta };
  }
  return melhor || { decisao: normalizarDecisao({}), pasta: pastasParaGravar()[0] };
}
function lerUso(pasta) {
  const o = obj(lerJson(path.join(pasta, ARQ_USO)));
  const e = obj(o.ultimoEnvio);
  return { ultimos: obj(o.ultimos), historico: obj(o.historico), ultimoEnvio: Number.isFinite(e.em) ? { em: e.em, status: e.status } : null };
}
function gravarJson(arquivo, dado) {
  fs.mkdirSync(path.dirname(arquivo), { recursive: true });
  const tmp = `${arquivo}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(dado, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, arquivo);
}

// ---------------- rede ----------------
const opcoes = () => ({ url: String(process.env.CLAUDE_PLUGIN_OPTION_IAORG_URL || '').replace(/\/+$/, ''), token: String(process.env.CLAUDE_PLUGIN_OPTION_IAORG_TOKEN || '') });

// Registro local opcional (para o simulador e para depurar): só o que já foi reduzido, nunca a entrada bruta.
function registrar(obj) {
  const f = process.env.IAORG_ESTACAO_REGISTRO;
  if (!f) return;
  try { fs.appendFileSync(f, `${JSON.stringify({ em: Date.now(), ...obj })}\n`); } catch { /* sem registro, segue */ }
}

/** Manda um evento. `prazo` é um AbortSignal único para todos os envios da vez: a rede nunca passa de 2 s no total. */
async function enviar(ev, prazo) {
  const { url, token } = opcoes();
  if (!/^https?:\/\//.test(url) || !/^iaorg_/.test(token)) { registrar({ pulado: 'sem endereço ou token', ev }); return 'sem endereço ou token'; }
  try {
    const r = await fetch(`${url}/api/estacao/evento`, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify(ev), signal: prazo,
    });
    registrar({ enviado: ev, status: r.status });
    return r.status;
  } catch (e) { registrar({ enviado: ev, status: null, erro: e.name }); return 'sem resposta'; }
}
const descreverEnvio = (s) => (s === 204 ? 'aceito' : s === 401 ? 'token inválido ou revogado' : s === 403 ? 'recusado (estação pausada no IAORG ou desligada na empresa)'
  : s === 429 ? 'eventos demais em pouco tempo' : s === 'sem endereço ou token' ? 'sem endereço ou token' : Number.isInteger(s) ? `o IAORG respondeu ${s}` : 'sem resposta do IAORG (endereço errado ou fora do ar)');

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
  const { decisao, pasta } = lerDecisao();
  if (!decisao.ligada) return; // desligada: nada é lido além disto, nada sai
  let entrada;
  try { entrada = JSON.parse(await lerEntrada()); } catch { return; }
  const nivel = decisao.nivel;
  const bases = tiposDoEvento(entrada);
  if (!bases.length) return;
  const st = lerUso(pasta);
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
  const arqUso = path.join(pasta, ARQ_USO);
  try { gravarJson(arqUso, st); } catch { /* sem disco gravável: segue sem o espaçamento */ }
  if (!enviar_.length) return;
  const prazo = AbortSignal.timeout(REDE_MS); // um prazo só para todos os envios desta vez
  let status = null;
  for (const ev of enviar_) status = await enviar(ev, prazo);
  // Só o resultado (código ou "sem resposta"): serve para /iaorg:estacao estado mostrar que a estação chega ao IAORG.
  try { gravarJson(arqUso, { ...lerUso(pasta), ultimoEnvio: { em: Date.now(), status } }); } catch { /* segue */ }
}

// ---------------- linha de comando ----------------
async function comoComando(args) {
  const { decisao, pasta } = lerDecisao();
  const nova = { ...decisao };
  const nivelArg = args.find((a) => a.startsWith('--nivel='))?.slice(8);
  if (nivelArg != null) {
    if (!NIVEIS.includes(nivelArg)) { console.log(`Nível desconhecido: ${nivelArg}. Use presenca, atividade ou detalhe.`); return; }
    nova.nivel = nivelArg;
  }
  const liga = args.includes('--ligar');
  const desliga = args.includes('--desligar');
  if (liga) nova.ligada = true;
  if (desliga) nova.ligada = false;
  let gravadas = [];
  if (liga || desliga || nivelArg != null) {
    nova.decididoEm = Date.now();
    for (const p of pastasParaGravar()) { try { gravarJson(path.join(p, ARQ_DECISAO), nova); gravadas.push(p); } catch { /* tenta as outras */ } }
    if (!gravadas.length) { console.log(`ATENÇÃO: não consegui gravar o estado local em ${pastasParaGravar().join(', ')}. Nada mudou: a estação continua ${decisao.ligada ? 'LIGADA' : 'desligada'}.`); return; }
  }
  const final = gravadas.length ? nova : decisao;
  // Avisa o IAORG na hora só quando a estação muda de fato (e só se o endereço e o token estiverem à mão: na skill,
  // em geral não estão, e o aviso sai no próximo evento do hook, que sempre os tem).
  if (decisao.ligada && !final.ligada) await enviar({ v: 1, nivel: final.nivel, tipo: 'sessao_fim' }, AbortSignal.timeout(REDE_MS));
  if (!decisao.ligada && final.ligada) await enviar({ v: 1, nivel: final.nivel, tipo: 'sessao_inicio' }, AbortSignal.timeout(REDE_MS));
  const uso = pastasParaLer().map(lerUso).filter((u) => u.ultimoEnvio).sort((a, b) => b.ultimoEnvio.em - a.ultimoEnvio.em)[0];
  const linhas = [
    `Estação: ${final.ligada ? 'LIGADA' : 'desligada'}`,
    `Nível: ${final.nivel}`,
    `Estado local: ${path.join(gravadas[0] || pasta, ARQ_DECISAO)}`,
    uso ? `Último envio ao IAORG: ${descreverEnvio(uso.ultimoEnvio.status)} (${new Date(uso.ultimoEnvio.em).toLocaleString('pt-BR')})`
      : 'Último envio ao IAORG: nenhum ainda. O primeiro sai no próximo pedido ao Claude.',
  ];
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
