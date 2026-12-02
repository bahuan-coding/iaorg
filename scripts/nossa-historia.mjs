// A nossa partida: o trabalho real vira uma gravação da Arena, tocável por tocar() de public/arena/partida/index.js
// (docs/arena/INTERFACES.md, seções 2, 3 e 7). Este arquivo vai para o git, que é público: ele não sabe o nome de
// ninguém e não guarda nenhum dado pessoal. Os nomes vêm do elenco da pasta local; os caminhos, dos argumentos.
//
// Fontes, todas locais:
//   1. o git do repositório: os commits de todos os ramos (autor, coautor, hora no ramo, arquivos e linhas) e a hora
//      real de cada push (o reflog dos ramos remotos, "update by push");
//   2. a transcrição de uma sessão do Claude Code (JSONL), lida em streaming. Dela saem SÓ: as horas; o nome da
//      ferramenta de cada chamada (vira o modo de trabalho); a classe da equipe de cada chamada de agente (uma lista
//      fixa, pelas palavras da descrição) e o fim de cada equipe; se a entrega ao dono é vídeo (pela extensão); e a
//      assinatura (energia, escala, intenção) de cada mensagem DIGITADA pelo dono, calculada aqui com
//      public/assinatura.js. O texto é descartado na hora: nada dele vai para arquivo nem para o terminal;
//   3. os votos dos júris (docs/arena/votos/<equipe>-juri-rodada-<n>.md) e as auditorias (docs/arena/AUDITORIA-*.md);
//   4. a pasta local (fora do git): elenco-real.json (quem é quem, com os apelidos do git) e fatos.json (os fatos que
//      não estão no git e as decisões de leitura: marcos com prova, incidentes, reprovações).
//
// Escreve na pasta local (ou em --saida): linha-do-tempo.json, gravacao.json e partida.txt. Com --copia, copia essas
// três, o elenco, os fatos, a foto e o LEIA.md para a outra pasta.
//
// Uso:
//   node scripts/nossa-historia.mjs --transcricao=<sessao.jsonl> --local=<pasta> [--copia=<pasta>] [--saida=<pasta>]
//        [--ate=<hora ISO>] [--repo=<pasta do git>] [--diagnostico]
//
// --ate corta todas as fontes numa hora (a transcrição e o git continuam crescendo enquanto se trabalha): com o
// mesmo corte, duas rodadas dão os mesmos bytes (scripts/test-nossa-historia.mjs confere).
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIN = 60_000, H = 60 * MIN;

/** Importa um módulo do repositório; se outra equipe estiver no meio de uma gravação, espera e tenta de novo. */
async function importar(rel) {
  for (let i = 0; ; i++) {
    try { return await import(pathToFileURL(path.join(RAIZ, rel)).href + (i ? `?tentativa=${i}` : '')); }
    catch (e) { if (i >= 6) throw e; await new Promise((r) => setTimeout(r, 20_000)); }
  }
}

// ---------------- a leitura da transcrição (exportada: o teste de privacidade usa a mesma) ----------------
export const EQUIPES = ['mapa', 'partida', 'elenco', 'juri-mapa', 'juri-partida', 'medicao', 'roadmap', 'auditoria', 'outras'];
const semAcento = (s) => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** A classe da equipe pela descrição da chamada (lista fixa). A descrição não sai daqui. */
export function classeDaEquipe(descricao) {
  const d = semAcento(descricao);
  const tem = (re) => re.test(d);
  if (tem(/\b(juri|jurado)/)) return tem(/\b(partida|regras)/) ? 'juri-partida' : tem(/\b(mapa|motor)/) ? 'juri-mapa' : 'outras';
  if (tem(/\bauditor/)) return 'auditoria';
  if (tem(/\b(medi[cdr]|referencia|comparac)/)) return 'medicao';
  if (tem(/\broadmap/)) return 'roadmap';
  if (tem(/\b(elenco|tela|encaixe|unidades)/)) return 'elenco';
  if (tem(/\b(partida|regras)/)) return 'partida';
  if (tem(/\b(mapa|motor)/)) return 'mapa';
  return 'outras';
}

/** O modo de trabalho pelo nome da ferramenta (docs/mundos/CONTRATO.md, tabela `ev.tipo`). */
export function modoDaFerramenta(nome) {
  const n = String(nome || '');
  if (/^(Read|NotebookRead|ReadNotifications)$/.test(n)) return 'lendo';
  if (/^(Grep|Glob|LS|ToolSearch)$/.test(n)) return 'buscando';
  if (/^(Edit|Write|MultiEdit|NotebookEdit)$/.test(n)) return 'editando';
  if (/^(Bash|BashOutput|KillShell|Monitor)$/.test(n)) return 'terminal';
  if (/^(WebFetch|WebSearch)$/.test(n)) return 'web';
  if (/^(TodoWrite|mcp__ccd_turn__)/.test(n)) return 'pensando';
  return 'ativo';
}

const textoDosBlocos = (c) => (typeof c === 'string' ? c : Array.isArray(c) ? c.filter((b) => b && b.type === 'text').map((b) => String(b.text || '')).join('\n') : '');
const semLembretes = (s) => String(s).replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, ' ').trim();
const TAG_LOCAL = /^\s*<(command-name|command-message|command-args|local-command-[a-z-]+|bash-[a-z-]+|task-notification|cross-session-message|system-reminder)\b/;
const VIDEO = /\.(mp4|webm|mov|mkv|m4v)$/i;

/**
 * Percorre a transcrição em streaming e chama `aoPedido(em, texto)` para cada mensagem DIGITADA pelo dono (uma vez
 * cada) e `aoEvento(e, em)` para as outras entradas. O que não é do dono fica fora: resultado de ferramenta, lembrete
 * do sistema, aviso de tarefa, mensagem de outra sessão, comando local, resumo de compactação.
 */
export async function percorrerTranscricao(arquivo, { ateMs = null, aoPedido = () => {}, aoEvento = () => {} } = {}) {
  const vistos = [];
  const rl = readline.createInterface({ input: fs.createReadStream(arquivo, { encoding: 'utf8' }), crlfDelay: Infinity });
  for await (const linha of rl) {
    let e; try { e = JSON.parse(linha); } catch { continue; }
    if (!e || typeof e !== 'object') continue;
    const em = e.timestamp ? Date.parse(e.timestamp) : NaN;
    if (Number.isFinite(em) && ateMs != null && em > ateMs) continue;
    let texto = null, quando = em;
    if (e.type === 'user' && !e.isMeta && !e.isCompactSummary && e.origin?.kind === 'human') {
      const c = e.message?.content;
      if (!(Array.isArray(c) && c.some((b) => b?.type === 'tool_result'))) texto = textoDosBlocos(c);
    } else if (e.type === 'attachment' && e.attachment?.type === 'queued_command' && e.attachment.origin?.kind === 'human'
      && e.attachment.commandMode === 'prompt' && !e.attachment.isMeta) {
      texto = textoDosBlocos(e.attachment.prompt);
      const t = Date.parse(e.attachment.timestamp || '');
      if (Number.isFinite(t)) quando = t;
    }
    if (texto != null && Number.isFinite(quando) && !(ateMs != null && quando > ateMs)) {
      const limpo = semLembretes(texto);
      if (limpo && !TAG_LOCAL.test(limpo)) {
        // a mesma mensagem pode vir duas vezes (na fila e no turno): conta uma
        const h = crypto.createHash('sha256').update(limpo).digest('hex');
        if (!vistos.some((v) => v[0] === h && Math.abs(v[1] - quando) < 30 * MIN)) { vistos.push([h, quando]); aoPedido(quando, limpo); }
      }
      continue;
    }
    aoEvento(e, em);
  }
}

/** Os avisos de fim de tarefa (task-notification) de um texto: só o código da tarefa e o estado. */
function avisosDe(texto) {
  const out = [];
  for (const m of String(texto).matchAll(/<task-notification>([\s\S]*?)<\/task-notification>/g)) {
    const id = (/<task-id>([^<]{1,100})<\/task-id>/.exec(m[1]) || [])[1];
    const st = (/<status>([a-z_]{1,24})<\/status>/.exec(m[1]) || [])[1] || 'desconhecido';
    if (id) out.push({ id: id.trim(), estado: st });
  }
  return out;
}

async function lerTranscricao(arquivo, ateMs, assinar) {
  const r = { horas: [], trabalho: [], pedidos: [], agentes: [], avisos: [], paradas: [], entregas: [], recados: [] };
  const porChamada = new Map();
  await percorrerTranscricao(arquivo, {
    ateMs,
    aoPedido: (em, texto) => { const a = assinar(texto); r.pedidos.push({ em, energia: a.energia, escala: a.escala, intencao: a.intencao }); },
    aoEvento: (e, em) => {
      if (Number.isFinite(em)) r.horas.push(em);
      if (e.type === 'assistant' && Number.isFinite(em)) {
        for (const b of e.message?.content || []) {
          if (!b || b.type !== 'tool_use') continue;
          const nome = String(b.name || '');
          if (nome === 'Agent' || nome === 'Task') { const a = { em, classe: classeDaEquipe(b.input?.description), id: null }; r.agentes.push(a); porChamada.set(b.id, a); }
          else if (nome === 'Workflow') { const a = { em, classe: 'outras', id: null, fluxo: true }; r.agentes.push(a); porChamada.set(b.id, a); }
          else if (nome === 'TaskStop') r.paradas.push({ em, id: String(b.input?.task_id || b.input?.shell_id || '') });
          else if (nome === 'SendUserFile') r.entregas.push({ em, video: (Array.isArray(b.input?.files) ? b.input.files : []).some((f) => VIDEO.test(String(f))) });
          else if (nome === 'SendMessage') r.recados.push({ em });
          else r.trabalho.push({ em, modo: modoDaFerramenta(nome) });
        }
      }
      if (e.type === 'user' && Array.isArray(e.message?.content)) {
        for (const b of e.message.content) {
          if (b?.type !== 'tool_result' || !porChamada.has(b.tool_use_id)) continue;
          const res = e.toolUseResult && typeof e.toolUseResult === 'object' ? e.toolUseResult : {};
          porChamada.get(b.tool_use_id).id = String(res.agentId || res.taskId || '') || null;
        }
      }
      // os avisos de fim das equipes chegam como turno, como anexo de fila ou como operação de fila
      let t = null;
      if (e.type === 'user' && e.origin?.kind === 'task-notification') t = textoDosBlocos(e.message?.content);
      else if (e.type === 'attachment' && e.attachment?.type === 'queued_command' && e.attachment.origin?.kind === 'task-notification') t = textoDosBlocos(e.attachment.prompt);
      else if (e.type === 'queue-operation' && e.operation === 'enqueue' && typeof e.content === 'string' && e.content.includes('<task-notification>')) t = e.content;
      if (t && Number.isFinite(em)) for (const x of avisosDe(t)) r.avisos.push({ em, ...x });
    },
  });
  r.horas.sort((a, b) => a - b);
  r.pedidos.sort((a, b) => a.em - b.em);
  return r;
}

// ---------------- o git ----------------
const GERADO = /(^|\/)(package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|Cargo\.lock|poetry\.lock|composer\.lock|go\.sum)$/;

/**
 * As três frentes (rotas) pelos arquivos: cima é o mapa e o motor (os arquivos soltos de public/arena/, os modelos e
 * as fotos); meio é a partida (public/arena/partida/) e os dados (servidor, estação, vitrine); baixo é o elenco e a
 * tela (public/arena/elenco/, public/arena.html, as páginas). Documento vai para a frente de que fala; o que fala de
 * tudo (direção, roadmap, retomada, README) não pesa em nenhuma, e o commit só com isso fica no meio.
 */
const FRENTES = [
  ['baixo', /^public\/arena\/(elenco|hud|historia|diretor|som|acesso)\//],
  ['baixo', /^public\/arena\.html$/],
  ['baixo', /^docs\/arena\/(votos|equipes|observacoes)\/(elenco|unidades|partida-na-tela|interface|historia|reprise|som|acesso)/],
  ['baixo', /^docs\/arena\/ELENCO\.md$/],
  ['baixo', /^docs\/arena\/roadmap\/(02|07|08|09|10|21)-/],
  ['baixo', /^mundos\//],
  ['baixo', /^public\/[^/]+\.(html|css)$/],
  ['meio', /^public\/arena\/(partida|fontes)\//],
  ['meio', /^(server|plugins)\//],
  ['meio', /^docs\/estacao\//],
  ['meio', /^docs\/arena\/(votos|equipes|observacoes)\/(partida|dados|interna|publica|privacidade|plataforma|testes)/],
  ['meio', /^docs\/arena\/(PARTIDA|INTERFACES)\.md$/],
  ['meio', /^docs\/arena\/roadmap\/(03|04|12|13|16)-/],
  ['meio', /^scripts\/(simular-|test-|empresa-demo|demo-ao-vivo|interna|up\.sh)/],
  ['meio', /^public\/(assinatura|rpg|arquetipos|vitrine-fonte)\.js$/],
  ['cima', /^public\/arena\//],
  ['cima', /^public\/worlds\//],
  ['cima', /^public\/(office|city|mundo)\.js$/],
  ['cima', /^scripts\/(foto-|medir-|prune-|fila-captura|mundo-dev|capas)/],
  ['cima', /^docs\/mundos\//],
  ['cima', /^docs\/arena\/(votos|equipes|observacoes)\/mapa/],
  ['cima', /^docs\/arena\/(comparacao|fotos)\//],
  ['cima', /^docs\/arena\/roadmap\/(01|11)-/],
  ['cima', /^docs\/chegada\/fotos\//],
];
export const frenteDoArquivo = (cam) => (FRENTES.find(([, re]) => re.test(cam)) || ['geral'])[0];
export function frenteDoCommit(arquivos) {
  const peso = { cima: 0, meio: 0, baixo: 0 };
  for (const [a, b, cam] of arquivos) { if (GERADO.test(cam)) continue; const f = frenteDoArquivo(cam); if (f !== 'geral') peso[f] += a + b + 1; }
  const ordem = ['meio', 'cima', 'baixo'];
  const melhor = ordem.reduce((m, f) => (peso[f] > peso[m] ? f : m), 'meio');
  return peso[melhor] > 0 ? melhor : 'meio';
}

function lerGit(repo, ateMs) {
  const git = (args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });
  const texto = git(['log', '--all', '--reverse', '--no-renames', '--numstat', '--diff-merges=first-parent',
    '--format=@@%H%x1f%ct%x1f%ae%x1f%an%x1f%P%x1f%(trailers:key=Co-Authored-By,valueonly,separator=%x1e)%x1f%s']);
  const commits = [];
  let atual = null;
  for (const linha of texto.split('\n')) {
    if (linha.startsWith('@@')) {
      const [hash, ct, email, nome, pais, coaut, ...resto] = linha.slice(2).split('\x1f');
      atual = { hash, em: (+ct || 0) * 1000, email, nome, pais: String(pais || '').split(' ').filter(Boolean), assunto: resto.join('\x1f'), arquivos: [],
        coautores: String(coaut || '').split('\x1e').map((s) => s.replace(/<[^>]*>/g, '').trim()).filter(Boolean) };
      commits.push(atual);
    } else if (atual && /^(\d+|-)\t(\d+|-)\t/.test(linha)) {
      const [a, b, cam] = linha.split('\t');
      atual.arquivos.push([a === '-' ? 0 : +a || 0, b === '-' ? 0 : +b || 0, cam]);
    }
  }
  // a hora real de cada push: o reflog dos ramos remotos do ramo atual ("update by push"); vale a do primeiro remoto
  const push = new Map();
  const ramo = git(['rev-parse', '--abbrev-ref', 'HEAD']).trim();
  for (const remoto of git(['remote']).split('\n').filter(Boolean)) {
    const ref = `refs/remotes/${remoto}/${ramo}`;
    let log = '';
    try { log = git(['reflog', 'show', '--date=unix', '--format=%H%x09%gd%x09%gs', ref]); } catch { continue; }
    const entradas = log.split('\n').filter(Boolean).map((l) => { const [h, gd, gs] = l.split('\t'); const m = /@\{(\d+)\}/.exec(gd || ''); return { h, em: m ? +m[1] * 1000 : NaN, gs: gs || '' }; })
      .filter((x) => /update by push/.test(x.gs) && Number.isFinite(x.em) && (ateMs == null || x.em <= ateMs)).reverse();
    let antes = null;
    for (const x of entradas) {
      const lista = antes ? git(['rev-list', x.h, `^${antes}`]) : git(['rev-list', x.h, '--not', `--exclude=*/${ramo}`, '--remotes']);
      for (const h of lista.split('\n').filter(Boolean)) if (!push.has(h) || push.get(h) > x.em) push.set(h, x.em);
      antes = x.h;
    }
  }
  return { commits: commits.filter((c) => ateMs == null || c.em <= ateMs).sort((a, b) => a.em - b.em || (a.hash < b.hash ? -1 : 1)), push };
}

// ---------------- votos e auditorias (documentos do repositório) ----------------
function horaDoDia(dia, h, m, fuso) { return Date.UTC(+dia[3], +dia[2] - 1, +dia[1], h, m) - fuso * MIN; }
const nota = (s) => (s == null ? null : +String(s).replace(',', '.'));

function lerVotos(repo, fuso) {
  const pasta = path.join(repo, 'docs/arena/votos');
  const out = [];
  if (!fs.existsSync(pasta)) return out;
  for (const f of fs.readdirSync(pasta).sort()) {
    const m = /^([a-z]+)-juri-rodada-(\d+)\.md$/.exec(f);
    if (!m) continue;
    const t = fs.readFileSync(path.join(pasta, f), 'utf8');
    const linha = (/^- \*\*Data e hora:\*\*([^\n]*)/m.exec(t) || [])[1] || '';
    const dia = /(\d{2})\/(\d{2})\/(\d{4})/.exec(linha);
    const horas = [...linha.matchAll(/\b(\d{1,2})h(\d{2})\b/g)].map((x) => horaDoDia(dia, +x[1], +x[2], fuso));
    const med = nota((/Mediana[:*\s]*([0-9]+(?:,[0-9]+)?)/.exec(t) || [])[1]);
    if (!dia || !horas.length || med == null) continue;
    // "das 14h10 às 14h36" abre e fecha; uma hora só é a do voto (a abertura fica para quem chama)
    const unicas = [...new Set(horas)];
    out.push({ equipe: m[1], rodada: +m[2], abre: unicas.length > 1 ? Math.min(...unicas) : null, fecha: Math.max(...unicas), nota: med });
  }
  return out.sort((a, b) => a.fecha - b.fecha);
}

function lerQuando(repo, doc, fuso) {
  const t = fs.readFileSync(path.join(repo, doc), 'utf8');
  const linha = (/\*\*Quando:\*\*([^\n]*)/.exec(t) || [])[1] || '';
  const dia = /(\d{2})\/(\d{2})\/(\d{4})/.exec(linha);
  const horas = [...linha.matchAll(/\b(\d{1,2})h(\d{2})\b/g)].map((x) => horaDoDia(dia, +x[1], +x[2], fuso));
  return { abre: horas[0] ?? null, fecha: horas[horas.length - 1] ?? null, nota: nota((/Nota \*\*([0-9]+(?:,[0-9]+)?)\*\*/.exec(t) || [])[1]) };
}

// ---------------- principal ----------------
export async function gerar({ transcricao, local, saida = local, repo = RAIZ, ate = null, diagnostico = false }) {
  const M = await importar('public/arena/partida/index.js');
  const G = await importar('public/arena/partida/git.js');
  const T = await importar('public/arena/partida/texto.js');
  const A = await importar('public/assinatura.js');
  const R = await importar('public/rpg.js');
  const Q = await importar('public/arquetipos.js');

  const ler = (f) => JSON.parse(fs.readFileSync(path.join(local, f), 'utf8'));
  const elenco = ler('elenco-real.json');
  const F = ler('fatos.json');
  const fuso = Number.isFinite(+F.fuso) ? +F.fuso : -180;
  const inicioEm = Date.parse(F.inicio);
  const ateMs = ate ? Date.parse(ate) : null;
  const PASSA = Number.isFinite(+F.nota_para_passar) ? +F.nota_para_passar : 9.5;

  // quem é quem: o nome e os apelidos (autores e coautores do git) apontam para o herói do elenco
  const norm = (s) => semAcento(s).trim();
  const porNome = new Map();
  for (const h of elenco.herois) for (const a of [h.nome, h.id, ...(h.apelidos || [])]) porNome.set(norm(a), h);
  const heroiDe = (...xs) => { for (const x of xs) { const h = porNome.get(norm(x)); if (h) return h; } return null; };
  const quemDe = (h) => G.opaco(h.id, 'h');
  // o dono (quem digita os pedidos) e a direção (a sessão da transcrição) vêm dos fatos locais, pelo id do elenco
  const pessoa = elenco.herois.find((h) => h.id === F.dono);
  const direcao = elenco.herois.find((h) => h.id === F.direcao);
  if (!pessoa || !direcao) throw new Error('fatos.json precisa de "dono" e "direcao" com ids do elenco');

  const { commits, push } = lerGit(repo, ateMs);
  const tr = await lerTranscricao(transcricao, ateMs, (texto) => A.assinaturaDoPedido(texto));
  const votos = lerVotos(repo, fuso).filter((v) => ateMs == null || v.fecha <= ateMs);

  // ---- os fatos limpos (a linha do tempo) e os envelopes saem juntos ----
  const fatos = [];
  let ordem = 0;
  const fato = (em, quem, tipo, campos = {}, ev = null, projeto = null) => {
    const f = { em, ordem: ordem++, quem: quem ? quem.id : null, tipo, ...campos, ...(ev ? { _ev: ev, _projeto: projeto } : {}) };
    fatos.push(f);
    return f;
  };
  const curto = (h) => String(h).slice(0, 7);
  const coautorDe = (c) => {
    const n = c.coautores.map(norm).join(' ');
    return /fable/.test(n) ? 'claude-fable' : /opus/.test(n) ? 'claude-opus' : /sonnet/.test(n) ? 'claude-sonnet' : /claude/.test(n) ? 'claude' : null;
  };

  // ---- o prólogo: o que veio antes do início (não entra na partida; vira o histórico dos heróis) ----
  const historico = new Map(elenco.herois.map((h) => [h.id, {}]));
  const prologo = { commits: 0, porAutor: {}, porTipo: {}, de: null, ate: null, comCoautor: 0, foraDoElenco: 0 };
  const tipoDe = new Map();
  for (const c of commits) {
    const tipo = G.classificarPorLinhas(c.assunto, c.arquivos);
    tipoDe.set(c.hash, tipo);
    if (c.em >= inicioEm) continue;
    if (c.pais.length > 1) continue;
    const autor = heroiDe(c.nome, c.email);
    if (!autor) { prologo.foraDoElenco++; continue; }
    prologo.commits++;
    prologo.porAutor[autor.id] = (prologo.porAutor[autor.id] || 0) + 1;
    prologo.porTipo[tipo] = (prologo.porTipo[tipo] || 0) + 1;
    prologo.de = prologo.de == null ? c.em : Math.min(prologo.de, c.em);
    prologo.ate = prologo.ate == null ? c.em : Math.max(prologo.ate, c.em);
    // o histórico de cada herói é o que o nome dele assinou antes da partida, como autor ou coautor
    const quem = new Set([autor, ...c.coautores.map((x) => heroiDe(x)).filter(Boolean)]);
    if (quem.size > 1) prologo.comCoautor++;
    for (const h of quem) { const hh = historico.get(h.id); hh[tipo] = (hh[tipo] || 0) + 1; }
  }

  // ---- commits e pushes da partida ----
  const daPartida = commits.filter((c) => c.em >= inicioEm && c.pais.length <= 1 && c.arquivos.length);
  // a prova que ainda não existe (corte --ate antes dela) não vira fato: o marco espera
  const acharCommit = (ref) => { const k = String(ref || ''); return (k && daPartida.find((x) => x.hash.startsWith(k))) || null; };
  const heroiDoCommit = (c) => {
    const autor = heroiDe(c.nome, c.email);
    if (F.onda === 'coautor') { const co = c.coautores.map((x) => heroiDe(x)).find(Boolean); if (co) return co; }
    return autor;
  };
  const pushesAgrupados = new Map(); // em|heroi|frente → n
  for (const c of daPartida) {
    const h = heroiDoCommit(c);
    if (!h) continue;
    const mais = c.arquivos.filter((a) => !GERADO.test(a[2])).reduce((s, a) => s + a[0], 0);
    const menos = c.arquivos.filter((a) => !GERADO.test(a[2])).reduce((s, a) => s + a[1], 0);
    const frente = frenteDoCommit(c.arquivos);
    const tipo = tipoDe.get(c.hash);
    const tamanho = Q.tamanhoCommit(mais, menos);
    fato(c.em, h, 'commit', { ref: curto(c.hash), commit: tipo, tamanho, mais, menos, frente, autor: heroiDe(c.nome, c.email)?.id || null, coautor: coautorDe(c) },
      { tipo: 'commit', commit: { tipo, tamanho, mais, menos, ref: c.hash.slice(0, 12) } }, frente);
    const p = push.get(c.hash);
    if (p != null) { const k = `${p}|${h.id}|${frente}`; pushesAgrupados.set(k, (pushesAgrupados.get(k) || 0) + 1); }
  }
  for (const [k, n] of pushesAgrupados) {
    const [em, id, frente] = k.split('|');
    const h = elenco.herois.find((x) => x.id === id);
    fato(+em, h, 'push', { frente, commits: n }, { tipo: 'push' }, frente);
  }

  // ---- os pedidos do dono: habilidades; os épicos e os de energia mais alta, supremas ----
  const limiar = Number.isFinite(+F.suprema_por_energia) ? +F.suprema_por_energia : 1.01;
  for (const p of tr.pedidos) {
    if (p.em < inicioEm) continue;
    const suprema = p.escala === 'epica' || p.energia >= limiar;
    // a suprema por energia leva a escala épica no envelope (a regra do motor) e a medida fica na linha do tempo
    const escala = suprema ? 'epica' : p.escala;
    fato(p.em, pessoa, 'pedido', { energia: p.energia, escala: p.escala, intencao: p.intencao, suprema, ...(suprema && p.escala !== 'epica' ? { suprema_por: 'energia' } : {}) },
      { tipo: 'pedido', assinatura: { energia: p.energia, escala, intencao: p.intencao } });
  }

  // ---- o trabalho da direção (as ferramentas da sessão) ----
  for (const t of tr.trabalho) if (t.em >= inicioEm) fato(t.em, direcao, 'trabalho', { modo: t.modo }, { tipo: t.modo === 'ativo' ? 'ativo' : t.modo });
  for (const r of tr.recados) if (r.em >= inicioEm) fato(r.em, direcao, 'recado', {}, { tipo: 'ativo' });

  // ---- incidentes (fatos.json), ajustados pela própria transcrição quando ela mostra a queda ----
  const horas = tr.horas;
  const incidentes = (F.incidentes || []).map((x) => {
    let abre = Date.parse(x.abre), fecha = x.fecha ? Date.parse(x.fecha) : null;
    if (x.ajustar_pela_transcricao) {
      // a maior lacuna (2 min ou mais) que começa até 3 min da hora dada: a última entrada antes e a primeira depois
      let melhor = null;
      for (let i = 0; i + 1 < horas.length; i++) {
        const a = horas[i], b = horas[i + 1];
        if (b - a >= 2 * MIN && Math.abs(a - abre) <= 3 * MIN && (!melhor || b - a > melhor[1] - melhor[0])) melhor = [a, b];
      }
      if (melhor) { abre = melhor[0]; if (fecha == null) fecha = melhor[1]; }
    }
    if (fecha == null) fecha = abre + 5 * MIN;
    return { ...x, abreEm: abre, fechaEm: fecha };
  }).filter((x) => x.abreEm >= inicioEm && (ateMs == null || x.abreEm <= ateMs));

  // ---- as equipes: começo, fim e o que cada uma é ----
  const avisoDe = new Map();
  for (const a of tr.avisos.sort((x, y) => x.em - y.em)) if (!avisoDe.has(a.id)) avisoDe.set(a.id, a);
  const paradaDe = new Map();
  for (const p of tr.paradas) if (!paradaDe.has(p.id)) paradaDe.set(p.id, p.em);
  const equipes = tr.agentes.filter((a) => a.em >= inicioEm).map((a, i) => {
    const av = a.id ? avisoDe.get(a.id) : null;
    const pa = a.id ? paradaDe.get(a.id) : null;
    let fim = null, estado = null;
    if (av) { fim = av.em; estado = av.estado === 'completed' ? 'concluida' : 'parada'; }
    if (pa != null && (fim == null || pa < fim)) { fim = pa; estado = 'parada'; }
    return { n: i, em: a.em, classe: a.classe, fluxo: !!a.fluxo, fim, estado };
  });
  // primeiro as equipes sem aviso de fim cujo trabalho entrou num commit (fatos.json); depois os incidentes
  for (const regra of F.equipes_sem_aviso_de_fim || []) {
    const ate2 = Date.parse(regra.lancadas_ate), c = acharCommit(regra.fim?.commit);
    if (!c) continue;
    for (const q of equipes) if (q.fim == null && q.em <= ate2 && c.em > q.em) { q.fim = c.em; q.estado = 'concluida'; q.deduzido = 'o trabalho entrou no commit'; }
  }
  // o incidente derruba as equipes que estavam em campo (sem aviso, ou com o aviso de parada só depois dele)
  for (const inc of incidentes) {
    if (!inc.derruba_equipes) continue;
    let alvo = equipes.filter((q) => q.em < inc.abreEm && (q.fim == null || (q.fim > inc.abreEm && q.estado !== 'concluida')));
    if (Number.isFinite(+inc.derruba_equipes)) alvo = alvo.sort((a, b) => b.em - a.em).slice(0, +inc.derruba_equipes);
    for (const q of alvo) { q.fim = inc.abreEm; q.estado = 'derrubada'; q.incidente = inc.id; }
  }
  const fimDosDados = Math.max(inicioEm, ...horas.filter((x) => x >= inicioEm), ...daPartida.map((c) => c.em), ...[...push.values()].filter((x) => x >= inicioEm));
  const FIM = ateMs != null ? Math.min(ateMs, fimDosDados) : fimDosDados;
  for (const q of equipes) if (q.fim == null) { q.estado = 'em campo'; }

  const ROTA_DA_EQUIPE = { mapa: 'cima', medicao: 'cima', 'juri-mapa': 'cima', partida: 'meio', roadmap: 'meio', auditoria: 'meio', 'juri-partida': 'meio', outras: 'meio', elenco: 'baixo' };
  const julgam = (c) => c === 'juri-mapa' || c === 'juri-partida' || c === 'auditoria';

  // invocações: as equipes que trabalham para a direção (júri e auditoria são o Guardião, não aliados)
  const mudancas = [];
  for (const q of equipes) {
    if (julgam(q.classe)) continue;
    mudancas.push({ em: q.em, d: +1, q });
    if (q.fim != null) mudancas.push({ em: q.fim, d: -1, q });
  }
  mudancas.sort((a, b) => a.em - b.em || b.d - a.d);
  let emCampo = 0;
  for (let i = 0; i < mudancas.length;) {
    // as mudanças a menos de 30 s uma da outra saem num lance só, com a conta do fim do grupo
    let j = i; const classes = new Map();
    while (j < mudancas.length && (j === i || mudancas[j].em - mudancas[j - 1].em < 30_000)) { emCampo += mudancas[j].d; j++; }
    for (const q of equipes) if (!julgam(q.classe) && q.em <= mudancas[j - 1].em && (q.fim == null || q.fim > mudancas[j - 1].em)) classes.set(q.classe, (classes.get(q.classe) || 0) + 1);
    const em = mudancas[j - 1].em;
    const campo = Object.fromEntries([...classes.entries()].sort());
    if (emCampo > 0) fato(em, direcao, 'invocacao', { n: emCampo, equipes: campo }, { tipo: 'agente', paralelo: Math.min(12, emCampo) });
    else fato(em, direcao, 'invocacao', { n: 0 }, { tipo: 'ocioso' });
    i = j;
  }
  for (const q of equipes) {
    fato(q.em, null, 'equipe_entra', { equipe: q.classe });
    if (q.fim != null) fato(q.fim, null, 'equipe_sai', { equipe: q.classe, estado: q.estado, ...(q.deduzido ? { deduzido: q.deduzido } : {}), ...(q.incidente ? { incidente: q.incidente } : {}) });
  }

  // tarefas concluídas: a equipe que entregou racha a torre da frente dela; a entrega ao dono também
  let nTarefa = 0;
  // (só a entrega confirmada pelo aviso de fim conta como tarefa; o fim deduzido não racha torre)
  for (const q of equipes) {
    if (julgam(q.classe) || q.estado !== 'concluida' || q.fim == null || q.deduzido) continue;
    const frente = ROTA_DA_EQUIPE[q.classe] || 'meio';
    fato(q.fim, direcao, 'tarefa', { equipe: q.classe, frente }, { tipo: 'tarefa_concluida', id: `t${++nTarefa}`, idadeMs: q.fim - q.em }, frente);
  }
  const entregas = tr.entregas.filter((e) => e.em >= inicioEm);
  entregas.forEach((e, i) => fato(e.em, direcao, 'entrega', { video: e.video, frente: 'baixo' }, { tipo: 'tarefa_concluida', id: `entrega${i + 1}` }, 'baixo'));

  // ---- o Guardião: júris, auditorias e incidentes ----
  const forcaDaNota = (n) => { const d = PASSA - n; return d <= 0 ? 0 : Math.min(6, 3 + (d > 1 ? Math.floor((d - 1) / 0.5 + 1e-9) : 0)); };
  const reprovar = (em, quem, id, frente, forca, campos) => {
    // a falha nasce com a força da regra (3) e cada envio repetido a reforça (+1): a força pedida sai em reforços
    fato(em, quem, 'reprovacao', { ...campos, forca, frente }, { tipo: 'tarefa_bloqueada', id }, frente);
    for (let i = 3; i < forca; i++) fato(em + (i - 2) * 1000, quem, 'reforco', { ...campos, forca: i + 1, frente }, { tipo: 'tarefa_bloqueada', id }, frente);
  };
  // júris: os episódios da transcrição (um júri derrubado e chamado de novo é o mesmo júri) casados com os votos
  const episodios = [];
  for (const q of equipes.filter((x) => x.classe.startsWith('juri-')).sort((a, b) => a.em - b.em)) {
    const aberto = episodios.find((e) => e.classe === q.classe && !e.fechado);
    if (aberto) { aberto.fim = q.fim; aberto.fechado = q.estado === 'concluida'; aberto.vezes++; }
    else episodios.push({ classe: q.classe, abre: q.em, fim: q.fim, fechado: q.estado === 'concluida', vezes: 1 });
  }
  const juris = [];
  for (const v of votos) {
    const classe = `juri-${v.equipe}`;
    const ep = episodios.find((e) => e.classe === classe && !e.usado && e.fim != null && Math.abs(e.fim - v.fecha) <= 20 * MIN);
    if (ep) ep.usado = true;
    let abre = ep ? Math.min(ep.abre, v.abre ?? ep.abre) : v.abre, deduzido = null;
    if (abre == null) {
      // sem hora de abertura: o júri julgou o último estado gravado antes do voto (abre no push dele)
      const antes = daPartida.filter((c) => c.em <= v.fecha).at(-1);
      abre = antes ? push.get(antes.hash) ?? antes.em : v.fecha - MIN; deduzido = 'abre no push do estado julgado';
    }
    juris.push({ id: `juri-${v.equipe}-${v.rodada}`, equipe: v.equipe, rodada: v.rodada, abre, fecha: ep?.fim ?? v.fecha, nota: v.nota, deduzido, vezes: ep?.vezes || 1 });
  }
  for (const e of episodios) if (!e.usado && e.abre >= inicioEm) juris.push({ id: `juri-${e.classe.slice(5)}-aberto`, equipe: e.classe.slice(5), rodada: null, abre: e.abre, fecha: e.fechado ? e.fim : null, nota: null, vezes: e.vezes });
  for (const j of juris.sort((a, b) => a.abre - b.abre)) {
    if (j.abre < inicioEm) continue;
    const frente = ROTA_DA_EQUIPE[`juri-${j.equipe}`] || ROTA_DA_EQUIPE[j.equipe] || 'meio';
    fato(j.abre, null, 'juri_abre', { equipe: j.equipe, rodada: j.rodada, ...(j.deduzido ? { deduzido: j.deduzido } : {}), ...(j.vezes > 1 ? { chamadas: j.vezes } : {}) }, { tipo: 'auditoria', fase: 'abre', id: j.id });
    if (j.fecha == null) continue;
    fato(j.fecha, null, 'juri_fecha', { equipe: j.equipe, rodada: j.rodada, nota: j.nota, passou: j.nota != null && j.nota >= PASSA }, { tipo: 'auditoria', fase: 'fecha', id: j.id });
    if (j.nota != null && j.nota < PASSA) reprovar(j.fecha, direcao, `juri-${j.equipe}`, frente, forcaDaNota(j.nota), { origem: 'juri', equipe: j.equipe, rodada: j.rodada, nota: j.nota });
    else if (j.nota != null) fato(j.fecha, direcao, 'aprovacao', { equipe: j.equipe, rodada: j.rodada, nota: j.nota }, { tipo: 'tarefa_destravada', id: `juri-${j.equipe}` }, frente);
  }
  // auditorias
  for (const a of F.auditorias || []) {
    if (a.da_transcricao) {
      // (a auditoria chamada pela sessão: abre na primeira chamada, fecha na que termina; os achados vêm dos fatos)
      const eps = equipes.filter((q) => q.classe === a.equipe).sort((x, y) => x.em - y.em);
      if (!eps.length) continue;
      const abre = eps[0].em, conc = eps.find((q) => q.estado === 'concluida');
      const fecha = conc ? conc.fim : null;
      fato(abre, null, 'auditoria_abre', { equipe: a.equipe, rotulo: a.rotulo || null, ...(eps.length > 1 ? { chamadas: eps.length } : {}) }, { tipo: 'auditoria', fase: 'abre', id: `auditoria-${a.equipe}` });
      if (fecha == null) continue;
      fato(fecha, null, 'auditoria_fecha', { equipe: a.equipe, rotulo: a.rotulo || null, achados: a.achados ?? null }, { tipo: 'auditoria', fase: 'fecha', id: `auditoria-${a.equipe}` });
      if (a.achados) {
        reprovar(fecha, direcao, `auditoria-${a.equipe}`, a.rota || 'meio', Math.min(6, Math.max(3, a.achados)), { origem: 'auditoria', equipe: a.equipe, rotulo: a.rotulo || null, achados: a.achados });
        const c = a.conserto?.commit ? acharCommit(a.conserto.commit) : null;
        if (c) fato(push.get(c.hash) ?? c.em, direcao, 'conserto', { equipe: a.equipe, prova: curto(c.hash) }, { tipo: 'tarefa_destravada', id: `auditoria-${a.equipe}` }, a.rota || 'meio');
      }
    } else if (a.doc) {
      const q = lerQuando(repo, a.doc, fuso);
      if (q.abre == null || q.abre < inicioEm || (ateMs != null && q.abre > ateMs)) continue;
      fato(q.abre, null, 'auditoria_abre', { equipe: a.equipe, rotulo: a.rotulo || null }, { tipo: 'auditoria', fase: 'abre', id: `auditoria-${a.equipe}` });
      fato(q.fecha, null, 'auditoria_fecha', { equipe: a.equipe, rotulo: a.rotulo || null, nota: q.nota }, { tipo: 'auditoria', fase: 'fecha', id: `auditoria-${a.equipe}` });
      if (q.nota != null && q.nota < PASSA) {
        reprovar(q.fecha, direcao, `auditoria-${a.equipe}`, a.rota || 'meio', forcaDaNota(q.nota), { origem: 'auditoria', equipe: a.equipe, rotulo: a.rotulo || null, nota: q.nota });
        if (a.conserto_doc) { const c = lerQuando(repo, a.conserto_doc, fuso); if (c.fecha != null && (ateMs == null || c.fecha <= ateMs)) fato(c.fecha, direcao, 'conserto', { equipe: a.equipe }, { tipo: 'tarefa_destravada', id: `auditoria-${a.equipe}` }, a.rota || 'meio'); }
      }
    }
  }
  for (const inc of incidentes) {
    fato(inc.abreEm, null, 'incidente_abre', { id: inc.id, rotulo: inc.rotulo || null, ...(inc.ajustar_pela_transcricao ? { ajustado: 'a última entrada da transcrição antes da queda' } : {}) }, { tipo: 'incidente', fase: 'abre', id: inc.id });
    if (ateMs == null || inc.fechaEm <= ateMs) fato(inc.fechaEm, null, 'incidente_fecha', { id: inc.id, rotulo: inc.rotulo || null }, { tipo: 'incidente', fase: 'fecha', id: inc.id });
  }

  // ---- a reprovação do dono e o portão fechado ----
  const RD = F.reprovacao_do_dono;
  let reprovacaoEm = null;
  if (RD) {
    const [a, b] = RD.janela.map((x) => Date.parse(x));
    const na = tr.pedidos.filter((p) => p.em >= a && p.em <= b).sort((x, y) => y.energia - x.energia || x.em - y.em)[0];
    if (na) {
      reprovacaoEm = na.em;
      for (const frente of RD.rotas || ['meio']) reprovar(na.em, pessoa, `reprovacao-do-dono-${frente}`, frente, RD.forca || 3, { origem: 'dono', energia: na.energia });
      const c = RD.destravada?.commit ? acharCommit(RD.destravada.commit) : null;
      if (c) for (const frente of RD.rotas || ['meio']) fato(c.em, direcao, 'destrava', { origem: 'dono', prova: curto(c.hash), frente }, { tipo: 'tarefa_destravada', id: `reprovacao-do-dono-${frente}` }, frente);
    }
  }
  const portao = F.portao_fechado?.commit ? acharCommit(F.portao_fechado.commit) : null;
  if (portao) fato(portao.em, heroiDoCommit(portao), 'portao_fechado', { prova: curto(portao.hash) }, { tipo: 'publicacao', volta: true });

  // ---- os marcos (com prova) derrubam torres; o Núcleo só cai com o objetivo cumprido, que ainda não veio ----
  const O = F.objetivo || {};
  const listaMarcos = [];
  for (const m of F.marcos || []) {
    let em = null, quem = direcao, prova = null;
    if (m.prova?.commit) { const c = acharCommit(m.prova.commit); if (c) { em = c.em; quem = heroiDoCommit(c) || direcao; prova = `commit ${curto(c.hash)}`; } }
    else if (m.prova?.entrega) { const e = entregas.filter((x) => (m.prova.entrega !== 'video' || x.video))[(m.prova.ordem || 1) - 1]; if (e) { em = e.em; prova = m.prova.entrega === 'video' ? 'entrega de vídeo ao dono' : 'entrega ao dono'; } }
    if (em == null || em < inicioEm) continue;
    listaMarcos.push({ ...m, em, quem, prova });
  }
  listaMarcos.sort((a, b) => a.em - b.em);
  listaMarcos.forEach((m, i) => fato(m.em, m.quem, 'marco', { id: m.id, titulo: m.titulo, prova: m.prova, cumpridos: i + 1, de: O.marcos },
    { tipo: 'objetivo', id: O.id, marcos: O.marcos, cumpridos: i + 1, progresso: Math.round(((i + 1) / O.marcos) * 1000) / 1000 }));

  // ---- presença da direção enquanto as equipes dela estão em campo (dedução, marcada): 14 min sem nenhum evento
  // dela, um sinal de presença; assim ela não "sai da arena" (15 min) com os aliados ainda trabalhando ----
  {
    const dela = [...fatos.filter((f) => f.quem === direcao.id && f._ev).map((f) => f.em), FIM].sort((a, b) => a - b);
    const intervalos = equipes.filter((q) => !julgam(q.classe)).map((q) => [q.em, q.fim ?? FIM]);
    const emCampoEm = (t) => intervalos.some(([a, b]) => a <= t && t < b);
    for (let i = 1; i < dela.length; i++) {
      for (let s = dela[i - 1] + 14 * MIN; s < dela[i] && s < FIM; s += 14 * MIN) {
        if (!emCampoEm(s)) break;
        fato(s, direcao, 'presenca', { deduzido: 'equipes em campo' }, { tipo: 'ativo' });
      }
    }
  }

  // ---- o nível de carreira: a experiência de cada herói pelos eventos dele (public/rpg.js, com os tetos) ----
  fatos.sort((a, b) => a.em - b.em || a.ordem - b.ordem);
  const config_herois = [];
  for (const h of elenco.herois) {
    const hist = historico.get(h.id) || {};
    const ficha = R.novaFicha();
    if (h.tipo === 'agente') ficha.agente = true;
    ficha.xp = R.xpInicial(hist);
    let nivel = R.nivelDe(ficha.xp).nivel;
    config_herois.push({ quem: quemDe(h), nome: h.nome, agente: h.tipo === 'agente', historico: hist, nivel });
    for (const f of fatos.filter((x) => x.quem === h.id && x._ev)) {
      const ev = f._ev.tipo === 'commit' ? { tipo: 'commit', commit: f._ev.commit } : f._ev;
      R.ganhar(ficha, ev, f.em);
      const n = R.nivelDe(ficha.xp).nivel;
      if (n > nivel) { nivel = n; fato(f.em, h, 'nivel', { nivel: n }, { tipo: 'nivel', nivel: n }); }
    }
  }
  fatos.sort((a, b) => a.em - b.em || a.ordem - b.ordem);

  // ---- os envelopes e a gravação ----
  const doPeriodo = fatos.filter((f) => f.em >= inicioEm && f.em <= FIM);
  const envelopes = [];
  const notaDe = new Map();
  for (const f of doPeriodo) {
    if (!f._ev) continue;
    const h = f.quem ? elenco.herois.find((x) => x.id === f.quem) : null;
    const env = { seq: envelopes.length + 1, em: f.em, ...(h ? { quem: quemDe(h) } : {}), ...(f._projeto ? { projeto: f._projeto } : {}), ev: f._ev };
    envelopes.push(env);
    f.seq = env.seq;
    notaDe.set(env.seq, f);
  }
  const config = {
    semente: 1, inicioEm, fuso, publica: false, simulacao: false, versao: 3, dados: 'reais',
    projetos: ['meio', 'cima', 'baixo'],
    herois: config_herois,
    objetivo: { id: O.id, marcos: O.marcos },
    fim: FIM,
  };
  const gravacao = M.gravar({ config, envelopes, fonte: 'nossa-historia' });
  const { partida, lances } = M.tocar(gravacao, FIM);

  // o que a partida recusou ou absorveu, por tipo de evento (para conferir que nenhum fato importante caiu)
  const absorvidos = {};
  {
    const p = M.novaPartida({ ...gravacao.config, versao: gravacao.regras, simulacao: false });
    for (const env of gravacao.envelopes) {
      const s = M.aplicar(p, env);
      if (s.absorvido) { const k = `${env.ev.tipo}: ${s.absorvido}`; absorvidos[k] = (absorvidos[k] || 0) + 1; }
    }
  }

  // ---- a partida em texto ----
  const nomeDe = Object.fromEntries(config_herois.map((h) => [h.quem, h.nome]));
  const classeAgora = Object.fromEntries(config_herois.map((h) => [h.quem, Q.arquetipoDe(h.historico).id]));
  const opcoes = { nome: nomeDe, heroiTitulo: (id) => (classeAgora[id] ? T.tituloDaClasse(classeAgora[id]) : null) };
  const ROTULO_EQUIPE = { mapa: 'mapa', partida: 'partida', elenco: 'elenco', medicao: 'medição', roadmap: 'roadmap', auditoria: 'auditoria', outras: 'outras', 'juri-mapa': 'júri do mapa', 'juri-partida': 'júri da partida' };
  const virgula = (n) => String(n).replace('.', ',');
  const quando = (t) => { const d = new Date(t + fuso * MIN); const p2 = (n) => String(n).padStart(2, '0'); return `${p2(d.getUTCDate())}/${p2(d.getUTCMonth() + 1)} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:${p2(d.getUTCSeconds())}`; };
  const notaDoLance = (l) => {
    const f = typeof l.causa === 'number' ? notaDe.get(l.causa) : null;
    if (!f) return '';
    switch (l.tipo) {
      case 'invocacao': return f.equipes && Object.keys(f.equipes).length ? ` · em campo: ${Object.entries(f.equipes).map(([c, n]) => `${ROTULO_EQUIPE[c] || c}${n > 1 ? ` ×${n}` : ''}`).join(', ')}` : '';
      case 'adversarias_surgem': return f.origem === 'juri' ? ` · júri ${f.equipe === 'mapa' ? 'do mapa' : `da ${f.equipe}`}, rodada ${f.rodada}: mediana ${virgula(f.nota)} (passa com ${virgula(PASSA)})`
        : f.origem === 'auditoria' ? ` · auditoria ${f.rotulo || `(${ROTULO_EQUIPE[f.equipe] || f.equipe})`}${f.nota != null ? `: nota ${virgula(f.nota)} (passa com ${virgula(PASSA)})` : f.achados ? `: ${f.achados} achados` : ''}`
          : f.origem === 'dono' ? ' · reprovação do dono: tudo o que estava no ar' : '';
      case 'adversarias_abatidas': return f.tipo === 'destrava' ? ` · a direção nova (${f.prova})` : f.tipo === 'conserto' ? ` · o conserto da auditoria${f.prova ? ` (${f.prova})` : ''}` : f.tipo === 'aprovacao' ? ` · júri aprova: ${virgula(f.nota)}` : '';
      case 'guardiao_surge': case 'guardiao_vencido': return f.tipo.startsWith('juri') ? ` · júri ${f.equipe === 'mapa' ? 'do mapa' : `da ${f.equipe}`}${f.rodada ? `, rodada ${f.rodada}` : ''}${f.nota != null ? `: ${virgula(f.nota)}` : ''}${f.chamadas ? ` (chamado ${f.chamadas} vezes)` : ''}${f.deduzido ? ' (a hora de abrir é dedução: o push do estado julgado)' : ''}`
        : f.tipo.startsWith('auditoria') ? ` · auditoria ${f.rotulo || `(${ROTULO_EQUIPE[f.equipe] || f.equipe})`}${f.nota != null ? `: ${virgula(f.nota)}` : f.achados ? `: ${f.achados} achados` : ''}${f.chamadas ? ` (chamada ${f.chamadas} vezes)` : ''}`
          : f.tipo.startsWith('incidente') ? ` · ${f.rotulo || String(f.id).replace(/-/g, ' ')}` : '';
      case 'torre_cai': return f.tipo === 'marco' ? ` · marco ${f.cumpridos} de ${f.de}: ${f.titulo} (${f.prova})` : '';
      case 'mensageiro': return f.tipo === 'portao_fechado' ? ` · o portão do site fecha (${f.prova})` : '';
      case 'torre_dano': return f.tipo === 'entrega' ? ` · entrega ao dono${f.video ? ' (vídeo)' : ''}` : f.tipo === 'tarefa' ? ` · entrega de equipe (${ROTULO_EQUIPE[f.equipe] || f.equipe})` : '';
      case 'heroi_trabalha': return f.tipo === 'presenca' ? ' · dedução: a direção segue em campo com as equipes' : f.tipo === 'tarefa' ? ` · entrega de equipe (${ROTULO_EQUIPE[f.equipe] || f.equipe})` : f.tipo === 'entrega' ? ` · entrega ao dono${f.video ? ' (vídeo)' : ''}` : '';
      case 'onda_sai': return f.tipo === 'commit' ? ` · ${f.ref}` : '';
      default: return '';
    }
  };
  const linhas = [];
  const fmtTipos = (o) => Object.entries(o).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([k, v]) => `${k} ${v}`).join(', ');
  const nomes = (id) => elenco.herois.find((h) => h.id === id)?.nome || id;
  const descricaoDoHeroi = (h) => `${h.nome} (${h.tipo === 'agente' ? 'agente de IA' : 'pessoa'}; ${h.papel}${h.epiteto ? `; ${h.epiteto}` : ''})`;
  linhas.push(`# A nossa partida · DADOS REAIS (não é simulação) · regras v${gravacao.regras} · ${envelopes.length} eventos · ${lances.length} lances`);
  linhas.push(`# Time: ${elenco.time?.nome || '-'}. Do ${quando(inicioEm)} ao ${quando(FIM)}, hora de Brasília.`);
  linhas.push(`# Heróis: ${elenco.herois.map(descricaoDoHeroi).join('; ')}.`);
  linhas.push(`# Objetivo: ${O.titulo || O.id}. ${O.marcos} marcos, um por torre; ${listaMarcos.length} cumpridos com prova; faltam: ${(O.pendentes || []).join('; ')}.`);
  if (prologo.commits) linhas.push(`# Prólogo (fora da partida): de ${quando(prologo.de).slice(0, 5)} a ${quando(prologo.ate).slice(0, 5)}, ${Object.entries(prologo.porAutor).map(([id, n]) => `${nomes(id)} com ${n} commits`).join(', ')}, ${prologo.comCoautor} deles com o Claude como coautor (por tipo: ${fmtTipos(prologo.porTipo)}). Fora do elenco: ${prologo.foraDoElenco} commits do vigia de dependências, que não entram.`);
  linhas.push('# Hora de Brasília · lance · (de onde vem)');
  for (const l of lances) {
    if (l.tipo === 'heroi_entra' || l.tipo === 'classe') classeAgora[l.heroi] = l.classe;
    linhas.push(`${quando(l.em)} · ${T.frase(l, opcoes)}${notaDoLance(l)}`);
  }
  const ret = M.retrato(partida);
  const contagem = {};
  for (const l of lances) contagem[l.tipo] = (contagem[l.tipo] || 0) + 1;
  linhas.push('');
  linhas.push(`# contagem por tipo (${lances.length} lances): ${fmtTipos(contagem)}`);
  linhas.push(`# fim: ${ret.fim || 'em curso'} · torres deles caídas: ${ret.placar.torres} de 11 · Núcleo deles de pé: ${ret.nucleos.eles.caido ? 'não' : 'sim'} · marcos ${ret.objetivo.cumpridos} de ${ret.objetivo.marcos}`);
  linhas.push(`# heróis no fim: ${ret.herois.map((h) => `${nomeDe[h.id]}: ${T.tituloDaClasse(h.classe)}, nível ${h.nivel}${h.itens.length ? `, itens ${h.itens.join(' ')}` : ''}`).join('; ')}`);
  linhas.push(`# placar do time: ${JSON.stringify(ret.placar)}`);

  // ---- a linha do tempo (só números, opções de lista e os rótulos dos marcos) ----
  const iso = (t) => { const d = new Date(t + fuso * MIN); const s = d.toISOString().slice(0, 19); const a = Math.abs(fuso); const p2 = (n) => String(n).padStart(2, '0'); return `${s}${fuso <= 0 ? '-' : '+'}${p2(Math.floor(a / 60))}:${p2(a % 60)}`; };
  const linhaDoTempo = {
    versao: 1, fuso, inicio: iso(inicioEm), fim: iso(FIM),
    leia: 'Os fatos limpos da nossa partida, em ordem. Quem: o id do elenco (elenco-real.json); null é do time ou do lado deles. Nenhum texto da transcrição, nenhuma mensagem, nenhum assunto de commit.',
    prologo: { de: prologo.de ? iso(prologo.de) : null, ate: prologo.ate ? iso(prologo.ate) : null, commits: prologo.commits, por_autor: prologo.porAutor, com_coautor: prologo.comCoautor, por_tipo: prologo.porTipo, fora_do_elenco: prologo.foraDoElenco },
    historico_inicial: Object.fromEntries(config_herois.map((h, i) => [elenco.herois[i].id, { classe: Q.arquetipoDe(h.historico).id, nivel: h.nivel, commits: h.historico }])),
    objetivo: { id: O.id, titulo: O.titulo, marcos: O.marcos, cumpridos: listaMarcos.map((m) => ({ id: m.id, titulo: m.titulo, em: iso(m.em), prova: m.prova })), pendentes: O.pendentes || [] },
    fatos: doPeriodo.map((f) => { const { em, ordem: _o, _ev, _projeto, ...resto } = f; return { em: iso(em), ...resto }; }),
  };

  // ---- gravar cedo, em arquivos inteiros (escreve num temporário e troca: nunca um arquivo quebrado em disco) ----
  fs.mkdirSync(saida, { recursive: true });
  const escrever = (nome, texto) => { const alvo = path.join(saida, nome), tmp = `${alvo}.tmp-${process.pid}`; fs.writeFileSync(tmp, texto); fs.renameSync(tmp, alvo); };
  const jsonGravacao = `{"formato":${JSON.stringify(gravacao.formato)},"regras":${gravacao.regras},"planta":${JSON.stringify(gravacao.planta)},"fonte":${JSON.stringify(gravacao.fonte)},"simulacao":${gravacao.simulacao},\n"config":${JSON.stringify(gravacao.config)},\n"envelopes":[\n${gravacao.envelopes.map((e) => JSON.stringify(e)).join(',\n')}\n]}\n`;
  escrever('gravacao.json', jsonGravacao);
  escrever('linha-do-tempo.json', `${JSON.stringify(linhaDoTempo, null, 1)}\n`);
  escrever('partida.txt', `${linhas.join('\n')}\n`);

  if (diagnostico) {
    console.log(`fontes: ${daPartida.length} commits na partida, ${push.size} com push, ${tr.pedidos.filter((p) => p.em >= inicioEm).length} pedidos do dono, ${tr.trabalho.length} chamadas de ferramenta, ${equipes.length} equipes, ${entregas.length} entregas, ${votos.length} votos de júri`);
    console.log(`equipes por estado: ${fmtTipos(equipes.reduce((o, q) => ((o[`${q.classe}/${q.estado}`] = (o[`${q.classe}/${q.estado}`] || 0) + 1), o), {}))}`);
    console.log(`absorvidos: ${fmtTipos(absorvidos) || 'nenhum'}`);
    console.log(`contagem: ${fmtTipos(contagem)}`);
    console.log(`reprovação do dono: ${reprovacaoEm ? quando(reprovacaoEm) : 'não achada'}`);
  }
  return { gravacao, lances, contagem, absorvidos, partida, linhaDoTempo, marcos: listaMarcos, retrato: ret };
}

// ---------------- linha de comando ----------------
const souPrincipal = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (souPrincipal) {
  const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : process.argv.includes(`--${k}`) ? true : d; };
  const transcricao = arg('transcricao'), local = arg('local');
  if (!transcricao || !local) { console.error('uso: node scripts/nossa-historia.mjs --transcricao=<sessao.jsonl> --local=<pasta> [--copia=<pasta>] [--saida=<pasta>] [--ate=<ISO>] [--repo=<pasta>] [--diagnostico]'); process.exit(2); }
  const saida = arg('saida', local);
  const r = await gerar({ transcricao, local, saida, repo: arg('repo', RAIZ), ate: arg('ate', null), diagnostico: !!arg('diagnostico') });
  const copia = arg('copia');
  if (copia) {
    fs.mkdirSync(copia, { recursive: true });
    for (const f of ['linha-do-tempo.json', 'gravacao.json', 'partida.txt']) fs.copyFileSync(path.join(saida, f), path.join(copia, f));
    // as entradas locais e as fotos que o elenco cita (só o nome do arquivo, dentro da pasta local)
    const fotos = (() => { try { return JSON.parse(fs.readFileSync(path.join(local, 'elenco-real.json'), 'utf8')).herois.map((h) => h.foto).filter((f) => typeof f === 'string' && f === path.basename(f)); } catch { return []; } })();
    for (const f of ['elenco-real.json', 'fatos.json', 'LEIA.md', ...fotos]) if (fs.existsSync(path.join(local, f))) fs.copyFileSync(path.join(local, f), path.join(copia, f));
  }
  console.log(`${r.gravacao.envelopes.length} eventos, ${r.lances.length} lances; marcos com prova: ${r.marcos.length}; torres caídas: ${r.retrato.placar.torres}; arquivos em ${saida}${copia ? ' (e a cópia)' : ''}`);
}
