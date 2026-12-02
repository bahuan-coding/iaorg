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
//        [--ate=<hora ISO>] [--repo=<pasta do git>] [--sem-subagentes] [--diagnostico]
//
// As nossas ações (docs/arena/DIRECAO.md, o contrato dos dados): da transcrição saem também, sem texto nenhum, a
// ordem do dono (a assinatura), a reação dele a cada entrega (aprova, reprova ou pede mais, por listas de palavras
// aqui), o plano (passos e quando fecham), a convocação de cada equipe (a classe, o número de papéis contado no
// pedido, o modelo), a volta (entregou ou caiu, e o pré-voto quando o resultado traz o número), as leituras do
// controle de ritmo, a troca de conta (só "conta 1", "conta 2"), os recados de outras sessões e os comandos de
// terminal por uma lista fixa de nomes de script (captura, medida, teste com o resultado, envio ao git). Os comandos
// das equipes vêm das transcrições dos subagentes, na pasta da sessão (--sem-subagentes desliga). O júri vem dos
// votos (mediana e menor voto); o portão, do commit que o fecha. Cada ação vira um fato da linha do tempo e, quando
// cabe no contrato da partida (public/arena/partida/acoes.js), um envelope da gravação.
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

// ---------------- as nossas ações (docs/arena/DIRECAO.md, o contrato dos dados) ----------------
// Cada ação vira um fato da linha do tempo (só números, opções de lista e códigos) e, quando cabe no contrato da
// partida (public/arena/partida/acoes.js, da equipe da partida), um envelope da gravação. O teste de privacidade
// confere os dois: o envelope pela porta da partida, e nenhum texto (nenhuma cadeia com espaço) em campo nenhum.
export const REACOES = ['aprova', 'reprova', 'pede_mais'];
/** Um valor de fato de ação sem texto: número, lógico, nulo ou código curto de letras minúsculas, algarismos, hífen e sublinhado. */
export const valorSemTexto = (v) => v === null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && /^[a-z0-9][a-z0-9_-]{0,39}$/.test(v));

/** O modelo de uma chamada, pela família (lista fixa). */
export function familiaDoModelo(m) {
  const s = String(m || '').toLowerCase();
  if (!s) return 'herdado';
  for (const f of ['fable', 'opus', 'sonnet', 'haiku']) if (s.includes(f)) return f;
  return 'outro';
}

const NUMERAL = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12 };
/**
 * Quantos papéis o pedido de uma equipe nomeia, contado aqui, sem copiar nada: a lista depois de "Você é a equipe
 * ...:" (itens separados por vírgula, ponto e vírgula ou "e"); senão "N especialistas/olhos/juízes/papéis"; senão 1.
 */
export function papeisDoPedido(pedido) {
  const t = semAcento(pedido).slice(0, 4000);
  const m = /\b(voce e|voces sao|you are)\s+(?:a |o |um |uma |the )?(?:equipe|time|juri|team|comite|banca)\b[^:\n]{0,160}:\s*([^\n]{3,600})/.exec(t);
  if (m) {
    const lista = m[2].split(/\.\s|\.$/)[0];
    const itens = lista.split(/,|;|\se\s|\sand\s/).map((x) => x.trim()).filter((x) => /[a-z]{3}/.test(x));
    if (itens.length) return Math.min(12, itens.length);
  }
  const q = /\b(\d{1,2}|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze)\s+(?:especialistas|papeis|olhos|juizes|jurados|membros|auditores|criticos)\b/.exec(t);
  if (q) { const v = NUMERAL[q[1]] ?? +q[1]; if (v >= 1 && v <= 12) return v; }
  return 1;
}
/** Num fluxo, os papéis são as chamadas de agente do roteiro. */
export const papeisDoFluxo = (roteiro) => Math.max(1, Math.min(12, (String(roteiro || '').match(/\bagent\s*\(/g) || []).length));

/**
 * A reação do dono, classificada aqui por listas de palavras (o texto não sai daqui): reprova quando as palavras de
 * reprovação vencem as de aprovação; senão, pede_mais quando há pedido de mudança; senão, aprova.
 */
export function classificarReacao(texto) {
  const t = ` ${semAcento(texto).replace(/[^a-z0-9]+/g, ' ')} `;
  const conta = (lista) => lista.reduce((s, p) => s + (t.includes(` ${p} `) ? 1 : 0), 0);
  const ruim = conta(['nao gostei', 'ruim', 'horrivel', 'feio', 'feia', 'reprovo', 'reprovado', 'errado', 'errada', 'pessimo', 'piorou', 'nao ficou', 'nao e isso', 'nao era isso', 'baboso', 'lixo', 'nao presta', 'nao serve', 'quebrado', 'quebrou', 'sem graca', 'odiei', 'detestei']);
  const bom = conta(['gostei', 'legal', 'otimo', 'otima', 'perfeito', 'lindo', 'linda', 'aprovado', 'aprovo', 'beleza', 'show', 'massa', 'top', 'bom', 'boa', 'bonito', 'bonita', 'excelente', 'maravilha', 'incrivel', 'curti', 'adorei', 'obrigado', 'valeu']);
  const mais = conta(['quero', 'agora', 'faz', 'faca', 'coloca', 'bota', 'precisa', 'falta', 'invista', 'investe', 'mais', 'tambem', 'muda', 'troca', 'tira', 'acrescenta', 'melhora', 'refaz', 'refaca', 'ajusta']);
  if (ruim > bom) return 'reprova';
  if (mais > 0) return 'pede_mais';
  return 'aprova';
}

/**
 * Os comandos de terminal que viram ação, por uma lista fixa de nomes de script (o comando não é copiado):
 * captura (scripts/foto-arena.mjs, scripts/foto-mundo.mjs), medida (scripts/medir-quadro.py), teste
 * (scripts/test-*.mjs), envio_git (git push; cada push conta) e energia (o controle de ritmo).
 */
const ANTES = '(?:^|[\\s;&|(`])';
const FLAGS = '(?:\\s+-{1,2}[\\w=.-]+)*';
const COMANDOS = [
  ['captura', new RegExp(`${ANTES}(?:node|bun)${FLAGS}\\s+(?:\\S*\\/)?scripts\\/foto-(arena|mundo)\\.mjs\\b`, 'g')],
  ['medida', new RegExp(`${ANTES}(?:python3?|uv\\s+run[^;&|\\n]*?python3?)${FLAGS}\\s+(?:\\S*\\/)?scripts\\/medir-quadro\\.py\\b`, 'g')],
  ['teste', new RegExp(`${ANTES}node${FLAGS}\\s+(?:\\S*\\/)?scripts\\/(test-[a-z0-9-]+)\\.mjs\\b`, 'g')],
  ['envio_git', new RegExp(`${ANTES}git(?:\\s+-C\\s+\\S+)?\\s+push\\b`, 'g')],
  ['energia', new RegExp(`${ANTES}(?:\\S*\\/)?claude-ritmo\\b`, 'g')],
];
export function classificarComando(cmd) {
  const s = String(cmd || '');
  const out = [];
  for (const [tipo, re] of COMANDOS) {
    re.lastIndex = 0;
    const achados = [...s.matchAll(re)];
    if (!achados.length) continue;
    if (tipo === 'captura') for (const m of achados) out.push({ tipo, script: `foto-${m[1]}` });
    else if (tipo === 'envio_git') out.push({ tipo, remotos: achados.length });
    else if (tipo === 'teste') for (const m of achados) out.push({ tipo, bateria: m[1] });
    else out.push({ tipo });
  }
  return out;
}
const textoDoResultado = (b) => (typeof b?.content === 'string' ? b.content : Array.isArray(b?.content) ? b.content.map((x) => (x && typeof x.text === 'string' ? x.text : '')).join('\n') : '');
/**
 * O resultado do teste, só os números: o resumo ("N de M provas passaram", "N/M testes passaram"); senão, as linhas
 * que começam por OK e por FALHOU (ou FALHA) que o terminal mostrou; senão, o erro do terminal (uma bateria falhou).
 */
function resultadoDoTeste(b) {
  const t = textoDoResultado(b);
  const m = /(\d{1,6}) de (\d{1,6}) (?:provas|testes|verifica\S*) passaram/.exec(t) || /(\d{1,6})\/(\d{1,6}) (?:provas|testes) passaram/.exec(t);
  if (m) return { resultado: +m[1] === +m[2] ? 'passou' : 'falhou', passaram: +m[1], falharam: +m[2] - +m[1] };
  const ok = (t.match(/^(?:OK|ok)\s/gm) || []).length, falha = (t.match(/^(?:FALHOU|FALHA)\b/gm) || []).length;
  if (ok + falha) return { resultado: falha ? 'falhou' : 'passou', passaram: ok, falharam: falha };
  if (b?.is_error) return { resultado: 'falhou' };
  return {};
}
/** A leitura do controle de ritmo: o estado e a porcentagem usada da janela de 5 horas. */
function leituraDoRitmo(b) {
  const t = textoDoResultado(b);
  const e = /\b(LIBERADO|SEGURE)\b/.exec(t);
  if (!e) return null;
  const p = /janela de 5 ?h com (\d{1,3}(?:[.,]\d+)?)% usado/.exec(t) || /\bcom (\d{1,3}(?:[.,]\d+)?)% usado/.exec(t);
  return { estado: e[1] === 'LIBERADO' ? 'liberado' : 'segure', janela: p ? +p[1].replace(',', '.') : null };
}
/** O pré-voto que o resultado de uma equipe traz (só o número, de 0 a 10). */
function prevotoDe(texto) {
  const m = /pr[eé]-?voto[^0-9\n]{0,40}?(\d{1,2}(?:[.,]\d{1,2})?)/i.exec(String(texto || ''));
  if (!m) return null;
  const v = +m[1].replace(',', '.');
  return v >= 0 && v <= 10 ? v : null;
}

/** Os comandos de terminal das equipes (as transcrições dos subagentes, ao lado da transcrição da sessão). */
async function lerSubagentes(pasta, ateMs) {
  const out = [];
  if (!pasta || !fs.existsSync(pasta)) return out;
  for (const f of fs.readdirSync(pasta).filter((x) => x.endsWith('.jsonl')).sort()) {
    let frente = 'outras';
    try { frente = classeDaEquipe(JSON.parse(fs.readFileSync(path.join(pasta, f.replace(/\.jsonl$/, '.meta.json')), 'utf8')).description); } catch { /* sem meta */ }
    const pendentes = new Map();
    const rl = readline.createInterface({ input: fs.createReadStream(path.join(pasta, f), { encoding: 'utf8' }), crlfDelay: Infinity });
    for await (const linha of rl) {
      let e; try { e = JSON.parse(linha); } catch { continue; }
      const em = e?.timestamp ? Date.parse(e.timestamp) : NaN;
      if (!Number.isFinite(em) || (ateMs != null && em > ateMs)) continue;
      if (e.type === 'assistant') for (const bl of e.message?.content || []) {
        if (bl?.type !== 'tool_use' || bl.name !== 'Bash') continue;
        const acoes = classificarComando(bl.input?.command).filter((a) => a.tipo !== 'energia');
        for (const a of acoes) { const x = { em, por: 'equipe', frente, ...a }; out.push(x); if (a.tipo === 'teste') pendentes.set(bl.id, [...(pendentes.get(bl.id) || []), x]); }
      }
      if (e.type === 'user' && Array.isArray(e.message?.content)) for (const bl of e.message.content) {
        if (bl?.type !== 'tool_result' || !pendentes.has(bl.tool_use_id)) continue;
        const r = resultadoDoTeste(bl);
        for (const x of pendentes.get(bl.tool_use_id)) Object.assign(x, r);
        pendentes.delete(bl.tool_use_id);
      }
    }
  }
  return out.sort((a, b2) => a.em - b2.em);
}

const textoDosBlocos = (c) => (typeof c === 'string' ? c : Array.isArray(c) ? c.filter((b) => b && b.type === 'text').map((b) => String(b.text || '')).join('\n') : '');
const semLembretes = (s) => String(s).replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, ' ').trim();
const TAG_LOCAL = /^\s*<(command-name|command-message|command-args|local-command-[a-z-]+|bash-[a-z-]+|task-notification|cross-session-message|system-reminder)\b/;
const VIDEO = /\.(mp4|webm|mov|mkv|m4v)$/i;
/** O formato da entrega pela extensão dos arquivos (o vídeo vence; o nome do arquivo não sai daqui). */
function formatoDaEntrega(arquivos) {
  const ext = arquivos.map((f) => (/\.([a-z0-9]{1,5})$/i.exec(String(f)) || [])[1]?.toLowerCase() || '');
  const tem = (re) => ext.some((e) => re.test(e));
  return tem(/^(mp4|webm|mov|mkv|m4v)$/) ? 'video' : tem(/^(png|jpe?g|webp|gif|svg)$/) ? 'imagem' : tem(/^(html?)$/) ? 'pagina'
    : tem(/^(mp3|wav|ogg|flac|m4a)$/) ? 'audio' : tem(/^(md|pdf|docx?|txt|odt)$/) ? 'documento' : 'arquivo';
}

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
    if (id) out.push({ id: id.trim(), estado: st, prevoto: prevotoDe((/<result>([\s\S]*?)<\/result>/.exec(m[1]) || [])[1]) });
  }
  return out;
}

async function lerTranscricao(arquivo, ateMs, assinar, raiz = RAIZ) {
  const r = { horas: [], trabalho: [], pedidos: [], agentes: [], avisos: [], paradas: [], entregas: [], recados: [],
    planos: [], comandos: [], energia: [], contas: [], recebidos: [], prevotos: new Map() };
  const porChamada = new Map(), comandoDe = new Map(), ritmoDe = new Set();
  const plano = { itens: [] };
  const recebidosVistos = [];
  let contaAntes = null;
  const contaDe = new Map();
  await percorrerTranscricao(arquivo, {
    ateMs,
    aoPedido: (em, texto) => { const a = assinar(texto); r.pedidos.push({ em, energia: a.energia, escala: a.escala, intencao: a.intencao, reacao: classificarReacao(texto) }); },
    aoEvento: (e, em) => {
      if (Number.isFinite(em)) r.horas.push(em);
      // a conta: o código nunca sai daqui; vira "conta 1", "conta 2" na ordem em que aparece
      if (typeof e.ownerAccountUuid === 'string' && e.ownerAccountUuid && Number.isFinite(em)) {
        if (!contaDe.has(e.ownerAccountUuid)) contaDe.set(e.ownerAccountUuid, contaDe.size + 1);
        const k = contaDe.get(e.ownerAccountUuid);
        if (contaAntes != null && k !== contaAntes) r.contas.push({ em, conta: k, de: contaAntes });
        contaAntes = k;
      }
      if (e.type === 'assistant' && Number.isFinite(em)) {
        for (const b of e.message?.content || []) {
          if (!b || b.type !== 'tool_use') continue;
          const nome = String(b.name || '');
          const inp = b.input && typeof b.input === 'object' ? b.input : {};
          if (nome === 'Agent' || nome === 'Task') {
            const a = { em, classe: classeDaEquipe(inp.description), id: null, papeis: papeisDoPedido(inp.prompt), modelo: familiaDoModelo(inp.model), fundo: inp.run_in_background === true };
            r.agentes.push(a); porChamada.set(b.id, a);
          } else if (nome === 'Workflow') {
            let roteiro = typeof inp.script === 'string' ? inp.script : '';
            if (!roteiro && typeof inp.scriptPath === 'string') { try { roteiro = fs.readFileSync(path.resolve(raiz, inp.scriptPath), 'utf8'); } catch { /* o roteiro sumiu */ } }
            const a = { em, classe: 'outras', id: null, fluxo: true, papeis: papeisDoFluxo(roteiro), modelo: familiaDoModelo((/\bmodel\s*:\s*['"]([^'"]{1,40})['"]/.exec(roteiro) || [])[1]), fundo: true };
            r.agentes.push(a); porChamada.set(b.id, a);
          } else if (nome === 'TaskStop') r.paradas.push({ em, id: String(inp.task_id || inp.shell_id || '') });
          else if (nome === 'SendUserFile') { const fs2 = Array.isArray(inp.files) ? inp.files : []; r.entregas.push({ em, video: fs2.some((f) => VIDEO.test(String(f))), formato: formatoDaEntrega(fs2), arquivos: fs2.length }); }
          else if (nome === 'SendMessage') r.recados.push({ em });
          else {
            r.trabalho.push({ em, modo: modoDaFerramenta(nome) });
            if (/update_plan$/.test(nome)) {
              // o plano: quantos passos e quantos fechados depois desta chamada (o texto dos passos não é lido)
              const antes = plano.itens.filter((s) => s === 'completed').length;
              let novo = false;
              if (Array.isArray(inp.items)) { plano.itens = inp.items.map((x) => String(x?.status || 'pending')); novo = inp.scope !== 'continuation' || antes === 0; }
              if (inp.advance === true) { const i = plano.itens.indexOf('in_progress'); if (i >= 0) plano.itens[i] = 'completed'; const j = plano.itens.indexOf('pending'); if (j >= 0) plano.itens[j] = 'in_progress'; }
              for (const d of Array.isArray(inp.done) ? inp.done : []) if (Number.isInteger(d) && plano.itens[d - 1] != null) plano.itens[d - 1] = 'completed';
              if (Number.isInteger(inp.start) && plano.itens[inp.start - 1] != null) plano.itens[inp.start - 1] = 'in_progress';
              const feitos = plano.itens.filter((s) => s === 'completed').length, passos = plano.itens.length;
              const fase = novo ? 'abre' : passos && feitos === passos ? 'fecha' : feitos ? 'passo' : 'abre';
              r.planos.push({ em, passos, feitos, fechou: novo ? feitos : Math.max(0, feitos - antes), novo, fase });
            } else if (/wrap_up$/.test(nome)) {
              // o fecho do turno marca todos os passos (a ferramenta faz isso): o plano aberto fecha
              const feitos = plano.itens.filter((s) => s === 'completed').length, passos = plano.itens.length;
              if (passos && feitos < passos) r.planos.push({ em, passos, feitos: passos, fechou: passos - feitos, novo: false, fase: 'fecha', pelo_fecho: true });
              plano.itens = plano.itens.map(() => 'completed');
            }
            else if (nome === 'Bash') {
              const acoes = classificarComando(inp.command);
              for (const a of acoes) {
                if (a.tipo === 'energia') { ritmoDe.add(b.id); continue; }
                const x = { em, por: 'direcao', ...a };
                r.comandos.push(x);
                if (a.tipo === 'teste') comandoDe.set(b.id, [...(comandoDe.get(b.id) || []), x]);
              }
            }
          }
        }
      }
      if (e.type === 'user' && Array.isArray(e.message?.content)) {
        for (const b of e.message.content) {
          if (b?.type !== 'tool_result') continue;
          if (comandoDe.has(b.tool_use_id)) { const res = resultadoDoTeste(b); for (const x of comandoDe.get(b.tool_use_id)) Object.assign(x, res); comandoDe.delete(b.tool_use_id); }
          if (ritmoDe.has(b.tool_use_id) && Number.isFinite(em)) { const l = leituraDoRitmo(b); if (l) r.energia.push({ em, ...l }); ritmoDe.delete(b.tool_use_id); }
          if (!porChamada.has(b.tool_use_id)) continue;
          const res = e.toolUseResult && typeof e.toolUseResult === 'object' ? e.toolUseResult : {};
          const a = porChamada.get(b.tool_use_id);
          a.id = String(res.agentId || res.taskId || '') || null;
          if (!a.fluxo && familiaDoModelo(res.resolvedModel) !== 'herdado' && a.modelo === 'herdado') a.modelo = familiaDoModelo(res.resolvedModel);
          // a equipe que roda em primeiro plano volta no próprio resultado
          if (!a.fluxo && res.status === 'completed' && res.isAsync !== true && Number.isFinite(em)) { a.voltaEm = em; a.prevoto = prevotoDe(textoDoResultado(b)); }
        }
      }
      // as mensagens de outras sessões (o arauto): só a hora; a mesma mensagem na fila e no turno conta uma vez
      let recado = null;
      if (e.type === 'user' && e.origin?.kind === 'peer') recado = textoDosBlocos(e.message?.content);
      else if (e.type === 'attachment' && e.attachment?.type === 'queued_command' && e.attachment.origin?.kind === 'peer') recado = textoDosBlocos(e.attachment.prompt);
      if (recado != null && Number.isFinite(em)) {
        const h = crypto.createHash('sha256').update(recado).digest('hex');
        if (!recebidosVistos.some((v) => v[0] === h && Math.abs(v[1] - em) < 30 * MIN)) { recebidosVistos.push([h, em]); r.recebidos.push({ em }); }
      }
      // os avisos de fim das equipes chegam como turno, como anexo de fila ou como operação de fila
      let t = null;
      if (e.type === 'user' && e.origin?.kind === 'task-notification') t = textoDosBlocos(e.message?.content);
      else if (e.type === 'attachment' && e.attachment?.type === 'queued_command' && e.attachment.origin?.kind === 'task-notification') t = textoDosBlocos(e.attachment.prompt);
      else if (e.type === 'queue-operation' && e.operation === 'enqueue' && typeof e.content === 'string' && e.content.includes('<task-notification>')) t = e.content;
      if (t && Number.isFinite(em)) for (const x of avisosDe(t)) { r.avisos.push({ em, id: x.id, estado: x.estado }); if (x.prevoto != null && !r.prevotos.has(x.id)) r.prevotos.set(x.id, x.prevoto); }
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
    const menor = nota((/Menor voto[:*\s]*([0-9]+(?:,[0-9]+)?)/i.exec(t) || [])[1]);
    if (!dia || !horas.length || med == null) continue;
    // "das 14h10 às 14h36" abre e fecha; uma hora só é a do voto (a abertura fica para quem chama)
    const unicas = [...new Set(horas)];
    out.push({ equipe: m[1], rodada: +m[2], abre: unicas.length > 1 ? Math.min(...unicas) : null, fecha: Math.max(...unicas), nota: med, menor });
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
export async function gerar({ transcricao, local, saida = local, repo = RAIZ, ate = null, diagnostico = false, subagentes = true }) {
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
  const tr = await lerTranscricao(transcricao, ateMs, (texto) => A.assinaturaDoPedido(texto), repo);
  // os comandos das equipes: as transcrições dos subagentes, na pasta da sessão ao lado da transcrição
  const comandosDasEquipes = subagentes ? await lerSubagentes(path.join(transcricao.replace(/\.jsonl$/, ''), 'subagents'), ateMs) : [];
  const votos = lerVotos(repo, fuso).filter((v) => ateMs == null || v.fecha <= ateMs);

  // ---- os fatos limpos (a linha do tempo) e os envelopes saem juntos ----
  const fatos = [];
  let ordem = 0;
  const fato = (em, quem, tipo, campos = {}, ev = null, projeto = null) => {
    const f = { em, ordem: ordem++, quem: quem ? quem.id : null, tipo, ...campos, ...(ev ? { _ev: ev, _projeto: projeto } : {}), ...(tipo === 'acao' ? { _acao: true } : {}) };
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
    else if (a.voltaEm != null) { fim = a.voltaEm; estado = 'concluida'; }
    if (pa != null && (fim == null || pa < fim)) { fim = pa; estado = 'parada'; }
    const prevoto = (a.id && tr.prevotos.get(a.id)) ?? a.prevoto ?? null;
    return { n: i, em: a.em, classe: a.classe, fluxo: !!a.fluxo, fim, estado, papeis: a.papeis, modelo: a.modelo, fundo: !!a.fundo, prevoto };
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
    juris.push({ id: `juri-${v.equipe}-${v.rodada}`, equipe: v.equipe, rodada: v.rodada, abre, fecha: ep?.fim ?? v.fecha, nota: v.nota, menor: v.menor, deduzido, vezes: ep?.vezes || 1 });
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
    const dela = [...fatos.filter((f) => f.quem === direcao.id && f._ev && !f._acao).map((f) => f.em), FIM].sort((a, b) => a - b);
    const intervalos = equipes.filter((q) => !julgam(q.classe)).map((q) => [q.em, q.fim ?? FIM]);
    const emCampoEm = (t) => intervalos.some(([a, b]) => a <= t && t < b);
    for (let i = 1; i < dela.length; i++) {
      for (let s = dela[i - 1] + 14 * MIN; s < dela[i] && s < FIM; s += 14 * MIN) {
        if (!emCampoEm(s)) break;
        fato(s, direcao, 'presenca', { deduzido: 'equipes em campo' }, { tipo: 'ativo' });
      }
    }
  }

  // ---- as nossas ações (o contrato dos dados de docs/arena/DIRECAO.md): um fato por ação real, sem texto ----
  // O fato vai à linha do tempo com tudo o que se sabe (só números, opções e códigos). O envelope da gravação leva
  // só os campos do contrato da partida (public/arena/partida/acoes.js), que devolve cada um como lance "acao"; o
  // fato que não cabe no contrato (a medida sem valor, o júri que abre, o teste sem resultado) fica só na linha do
  // tempo e no texto. As ações não contam para a presença nem para a experiência (essas seguem as regras do trabalho).
  {
    const acao = (em, quem, rico, ev = null) => {
      if (em < inicioEm || (ateMs != null && em > ateMs)) return;
      const f = fato(em, quem, 'acao', { acao: rico.tipo, ...rico, tipo: 'acao' }, ev ? { tipo: rico.tipo, ...ev } : null);
      f._acao = true;
    };
    const minutos = (ms) => Math.max(0, Math.round(ms / MIN));
    const rotaDe = (classe) => ROTA_DA_EQUIPE[classe] || 'meio';
    const OFICIO = { mapa: 'codigo', partida: 'codigo', elenco: 'codigo', medicao: 'medida', roadmap: 'documento', auditoria: 'documento', 'juri-mapa': 'documento', 'juri-partida': 'documento', outras: 'outro' };
    const TAMANHO = { pequena: 'curta', media: 'media', epica: 'longa' };
    // a ordem do dono: cada mensagem digitada, pela assinatura
    for (const p of tr.pedidos) acao(p.em, pessoa, { tipo: 'ordem', energia: p.energia, escala: p.escala, intencao: p.intencao },
      { intencao: p.intencao, forca: p.energia, tamanho: TAMANHO[p.escala] || 'media' });
    // a entrega ao dono e a reação: a primeira mensagem dele depois de cada entrega (antes da entrega seguinte)
    entregas.forEach((e, i) => {
      const id = `e${i + 1}`;
      acao(e.em, direcao, { tipo: 'entrega', entrega: id, formato: e.formato, arquivos: e.arquivos ?? 1 }, { id, formato: e.formato });
      const prox = entregas[i + 1]?.em ?? Infinity;
      const r = tr.pedidos.find((p) => p.em > e.em && p.em < prox);
      if (r) acao(r.em, pessoa, { tipo: 'reacao', reacao: r.reacao, entrega: id, minutos: minutos(r.em - e.em), energia: r.energia }, { veredito: r.reacao, forca: r.energia, alvo: id });
    });
    // o plano da direção: abre, acende passos, fecha
    for (const p of tr.planos) {
      const ev = p.fase === 'abre' ? { fase: 'abre', passos: Math.max(1, p.passos) } : p.fase === 'passo' ? { fase: 'passo', passos: Math.max(1, p.passos), passo: Math.max(1, p.feitos) } : { fase: 'fecha', passos: Math.max(1, p.passos) };
      acao(p.em, direcao, { tipo: 'plano', fase: p.fase, passos: p.passos, feitos: p.feitos, fechou: p.fechou, novo: p.novo, ...(p.pelo_fecho ? { pelo_fecho: true } : {}) }, p.passos ? ev : null);
    }
    // a convocação e a volta de cada equipe (o júri e a auditoria também são convocados); o código da equipe é a
    // classe e o número da chamada; a frente no palco é a rota da classe
    for (const q of equipes) {
      const equipe = `${q.classe}-${q.n + 1}`;
      const modelo = q.modelo && q.modelo !== 'herdado' ? q.modelo : null;
      acao(q.em, direcao, { tipo: 'convocacao', equipe, classe: q.classe, papeis: q.papeis ?? 1, modelo: q.modelo || 'herdado', fundo: q.fundo, fluxo: q.fluxo },
        { equipe, frente: rotaDe(q.classe), papeis: q.papeis ?? 1, ...(modelo ? { modelo } : {}), oficio: OFICIO[q.classe] || 'outro' });
      if (q.fim == null) continue;
      const caiu = q.estado !== 'concluida';
      acao(q.fim, null, { tipo: 'equipe_volta', equipe, classe: q.classe, resultado: caiu ? 'caiu' : 'entregou', motivo: q.deduzido ? 'commit' : q.estado === 'derrubada' ? 'derrubada' : caiu ? 'parada' : 'concluida', prevoto: q.prevoto ?? null, minutos: minutos(q.fim - q.em) },
        { equipe, frente: rotaDe(q.classe), resultado: caiu ? 'caiu' : 'entregou', ...(q.prevoto != null ? { nota: q.prevoto } : {}), oficio: OFICIO[q.classe] || 'outro', ...(q.deduzido ? { deduzido: true } : {}) });
    }
    // o júri: abre (só na linha do tempo: o contrato da partida não tem a abertura) e fecha, com a mediana, o menor
    // voto e o resultado (passa com 9,5 e nenhum voto abaixo de 9)
    for (const j of juris) {
      acao(j.abre, null, { tipo: 'juri', fase: 'abre', equipe: j.equipe, rodada: j.rodada ?? null, ...(j.vezes > 1 ? { chamadas: j.vezes } : {}), ...(j.deduzido ? { deduzido: true } : {}) });
      if (j.fecha == null) continue;
      const aprovado = j.nota != null && j.nota >= PASSA && (j.menor == null || j.menor >= 9);
      acao(j.fecha, null, { tipo: 'juri', fase: 'fecha', equipe: j.equipe, rodada: j.rodada ?? null, mediana: j.nota ?? null, menor: j.menor ?? null, aprovado },
        j.nota != null ? { fase: 'fecha', equipe: `juri-${j.equipe}${j.rodada ? `-r${j.rodada}` : ''}`, frente: rotaDe(`juri-${j.equipe}`), mediana: j.nota, resultado: aprovado ? 'aprovado' : 'refaz' } : null);
    }
    // os comandos de terminal: captura, medida, teste, envio ao git (da direção e das equipes)
    for (const x of [...tr.comandos, ...comandosDasEquipes].sort((a, b) => a.em - b.em)) {
      const rico = { tipo: x.tipo, por: x.por, ...(x.por === 'equipe' ? { classe: x.frente } : {}) };
      const palco = x.por === 'equipe' ? { frente: rotaDe(x.frente) } : {};
      let ev = null;
      if (x.tipo === 'captura') { rico.script = x.script; ev = { ...palco, fase: 'tira' }; }
      else if (x.tipo === 'medida') ev = null; // sem o valor medido (a saída do comando não é lida), não cabe no contrato
      else if (x.tipo === 'teste') {
        rico.bateria = x.bateria;
        if (x.resultado) rico.resultado = x.resultado;
        if (x.passaram != null) { rico.passaram = x.passaram; rico.falharam = x.falharam; ev = { ...palco, bateria: x.bateria, passou: x.passaram, falhou: x.falharam }; }
      } else if (x.tipo === 'envio_git') { rico.remotos = x.remotos; ev = { ...palco, remotos: Math.max(1, x.remotos) }; }
      acao(x.em, x.por === 'direcao' ? direcao : null, rico, ev);
    }
    // a energia: cada leitura do controle de ritmo; a troca de conta (o dono troca o cristal que esvaziou)
    for (const x of tr.energia) acao(x.em, direcao, { tipo: 'energia', estado: x.estado, janela: x.janela },
      { ritmo: x.estado === 'liberado' ? 'solta' : 'segura', ...(x.janela != null ? { janela: Math.round(x.janela * 10) / 1000 } : {}) });
    for (const x of tr.contas) acao(x.em, pessoa, { tipo: 'troca_de_conta', conta: x.conta, de: x.de }, { de: `conta-${x.de}`, para: `conta-${x.conta}` });
    // o recado de outra sessão
    for (const x of tr.recebidos) acao(x.em, null, { tipo: 'recado' }, {});
    // o portão: o commit que o fecha prova que estava aberto antes (dedução, marcada); depois, fechado
    if (portao) {
      acao(inicioEm, null, { tipo: 'portao', estado: 'aberto', deduzido: true }, { estado: 'aberto', deduzido: true });
      acao(portao.em, null, { tipo: 'portao', estado: 'fechado', prova: `c${curto(portao.hash)}` }, { estado: 'fechado' });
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
    config_herois.push({ quem: quemDe(h), nome: h.nome, agente: h.tipo === 'agente', ...(h.epiteto ? { epiteto: h.epiteto } : {}), historico: hist, nivel });
    for (const f of fatos.filter((x) => x.quem === h.id && x._ev && !x._acao)) {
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
  // para pessoa, a classe do jogo não aparece: no lugar, o epíteto do elenco (o dono, 01/12/2026)
  const pessoaDe = Object.fromEntries(config_herois.map((h, i) => [h.quem, elenco.herois[i].tipo !== 'agente']));
  const epitetoDe = Object.fromEntries(config_herois.map((h, i) => [h.quem, elenco.herois[i].epiteto || null]));
  const tituloDe = (id, classe) => (pessoaDe[id] ? epitetoDe[id] : classe ? T.tituloDaClasse(classe) : null);
  const opcoes = { nome: nomeDe, heroiTitulo: (id) => tituloDe(id, classeAgora[id]) };
  const ROTA_TXT = { cima: 'rota de cima', meio: 'rota do meio', baixo: 'rota de baixo', nucleo: 'Núcleo' };
  const fraseDoLance = (l) => {
    if (!pessoaDe[l.heroi]) return T.frase(l, opcoes);
    if (l.tipo === 'heroi_entra') return `${nomeDe[l.heroi]}${epitetoDe[l.heroi] ? `, ${epitetoDe[l.heroi]},` : ''} entra na arena na ${ROTA_TXT[l.rota] || l.rota}: nível ${l.nivel}`;
    if (l.tipo === 'classe') return null; // a troca de classe da pessoa não aparece
    return T.frase(l, opcoes);
  };
  const ROTULO_EQUIPE = { mapa: 'mapa', partida: 'partida', elenco: 'elenco', medicao: 'medição', roadmap: 'roadmap', auditoria: 'auditoria', outras: 'outras', 'juri-mapa': 'júri do mapa', 'juri-partida': 'júri da partida' };
  const virgula = (n) => String(n).replace('.', ',');
  // a frase de cada ação: seca, só o tipo, os números e as opções do fato
  const ESCALA_TXT = { pequena: 'pequena', media: 'média', epica: 'épica' };
  const REACAO_TXT = { aprova: 'aprova', reprova: 'reprova', pede_mais: 'pede mais' };
  const FORMATO_TXT = { video: 'vídeo', imagem: 'imagem', pagina: 'página', audio: 'áudio', documento: 'documento', arquivo: 'arquivo' };
  const rotuloEq = (classe) => ROTULO_EQUIPE[classe] || classe;
  const numEq = (eq) => String(eq).split('-').at(-1);
  const POR_TXT = (f) => (f.por === 'direcao' ? 'pela direção' : `pela equipe (${rotuloEq(f.classe)})`);
  const doJuri = (e) => (e === 'mapa' ? 'do mapa' : `da ${e}`);
  const fraseDaAcao = (f) => {
    const q = f.quem ? `[${nomes(f.quem)}]` : '';
    switch (f.acao) {
      case 'ordem': return `ordem do dono ${q}: energia ${virgula(f.energia)}, escala ${ESCALA_TXT[f.escala] || f.escala}, intenção ${f.intencao}`;
      case 'reacao': return `reação do dono à entrega ${f.entrega.slice(1)} ${q}: ${REACAO_TXT[f.reacao]} (${f.minutos} min depois)`;
      case 'entrega': return `entrega ao dono ${f.entrega.slice(1)} ${q}: ${f.arquivos} arquivo(s), ${FORMATO_TXT[f.formato] || f.formato}`;
      case 'plano': return `plano ${q}: ${f.fase === 'abre' ? 'abre' : f.fase === 'passo' ? 'passo' : 'fecha'}, ${f.passos} passos, ${f.feitos} feitos${f.pelo_fecho ? ' (no fecho do turno)' : ''}`;
      case 'convocacao': return `convocação ${q}: equipe ${numEq(f.equipe)} (${rotuloEq(f.classe)}), ${f.papeis} papel(éis), modelo ${f.modelo}${f.fluxo ? ', fluxo' : ''}${f.fundo ? ', em segundo plano' : ''}`;
      case 'equipe_volta': return `volta da equipe ${numEq(f.equipe)} (${rotuloEq(f.classe)}): ${f.resultado}${f.motivo === 'derrubada' ? ' (derrubada por incidente)' : f.motivo === 'parada' ? ' (parada)' : f.motivo === 'commit' ? ' (dedução: o trabalho entrou num commit)' : ''}, ${f.minutos} min${f.prevoto != null ? `, pré-voto ${virgula(f.prevoto)}` : ''}`;
      case 'juri': return f.fase === 'abre' ? `júri ${doJuri(f.equipe)}${f.rodada ? `, rodada ${f.rodada}` : ''}: abre${f.chamadas ? ` (chamado ${f.chamadas} vezes)` : ''}${f.deduzido ? ' (hora deduzida)' : ''}`
        : `júri ${doJuri(f.equipe)}${f.rodada ? `, rodada ${f.rodada}` : ''}: fecha, mediana ${f.mediana != null ? virgula(f.mediana) : '-'}, menor ${f.menor != null ? virgula(f.menor) : '-'}, ${f.aprovado ? 'aprovado' : 'reprovado'}`;
      case 'captura': return `captura (${f.script}) ${POR_TXT(f)}`;
      case 'medida': return `medida contra a referência ${POR_TXT(f)}`;
      case 'teste': return `teste (${f.bateria}) ${POR_TXT(f)}${f.resultado ? `: ${f.resultado}` : ''}${f.passaram != null ? ` (${f.passaram} ok, ${f.falharam} falha(s))` : ''}`;
      case 'envio_git': return `envio ao git ${POR_TXT(f)}: ${f.remotos} push(es)`;
      case 'energia': return `energia ${q}: ${f.estado === 'liberado' ? 'liberado' : 'segure'}${f.janela != null ? `, janela de 5 h em ${virgula(f.janela)}%` : ''}`;
      case 'troca_de_conta': return `troca de conta ${q}: conta ${f.de} para conta ${f.conta}`;
      case 'recado': return 'recado de outra sessão';
      case 'portao': return `portão do site: ${f.estado}${f.prova ? ` (${f.prova.slice(1)})` : ''}${f.deduzido ? ' (dedução: o commit que fecha prova que estava aberto)' : ''}`;
      default: return f.acao;
    }
  };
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
  linhas.push('# Hora de Brasília · lance · (de onde vem). As linhas "ação" são as nossas ações, escritas por este leitor a partir dos envelopes.');
  // as nossas ações, pelo leitor daqui (a partida ainda pode recusar os tipos novos; se aceitar, o lance "acao" dela
  // não é escrito duas vezes)
  const acoesTxt = doPeriodo.filter((f) => f._acao).map((f) => ({ em: f.em, texto: `${fraseDaAcao(f)}${f.seq == null ? ' (só na linha do tempo)' : ''}` }));
  let ia = 0;
  for (const l of lances) {
    while (ia < acoesTxt.length && acoesTxt[ia].em <= l.em) { linhas.push(`${quando(acoesTxt[ia].em)} · ação ${acoesTxt[ia].texto}`); ia++; }
    if (l.tipo === 'heroi_entra' || l.tipo === 'classe') classeAgora[l.heroi] = l.classe;
    if (l.tipo === 'acao') continue;
    const fr = fraseDoLance(l);
    if (fr != null) linhas.push(`${quando(l.em)} · ${fr}${notaDoLance(l)}`);
  }
  for (; ia < acoesTxt.length; ia++) linhas.push(`${quando(acoesTxt[ia].em)} · ação ${acoesTxt[ia].texto}`);
  const ret = M.retrato(partida);
  const contagem = {};
  for (const l of lances) contagem[l.tipo] = (contagem[l.tipo] || 0) + 1;
  linhas.push('');
  linhas.push(`# contagem por tipo (${lances.length} lances): ${fmtTipos(contagem)}`);
  linhas.push(`# fim: ${ret.fim || 'em curso'} · torres deles caídas: ${ret.placar.torres} de 11 · Núcleo deles de pé: ${ret.nucleos.eles.caido ? 'não' : 'sim'} · marcos ${ret.objetivo.cumpridos} de ${ret.objetivo.marcos}`);
  linhas.push(`# heróis no fim: ${ret.herois.map((h) => `${nomeDe[h.id]}: ${tituloDe(h.id, h.classe)}, nível ${h.nivel}${h.itens.length ? `, itens ${h.itens.join(' ')}` : ''}`).join('; ')}`);
  const contaAcoes = {};
  for (const f of doPeriodo) if (f._acao) contaAcoes[f.acao] = (contaAcoes[f.acao] || 0) + 1;
  const acaoNaPartida = lances.filter((l) => l.tipo === 'acao').length;
  const naGravacao = doPeriodo.filter((f) => f._acao && f.seq != null).length;
  linhas.push(`# as nossas ações (${Object.values(contaAcoes).reduce((s2, v) => s2 + v, 0)} fatos, ${naGravacao} deles com envelope na gravação): ${fmtTipos(contaAcoes)}; a partida devolveu ${acaoNaPartida} como lance "acao"${acaoNaPartida ? '' : ' (ainda recusa os tipos novos: as linhas "ação" vêm deste leitor)'}`);
  linhas.push(`# placar do time: ${JSON.stringify(ret.placar)}`);

  // ---- a linha do tempo (só números, opções de lista e os rótulos dos marcos) ----
  const iso = (t) => { const d = new Date(t + fuso * MIN); const s = d.toISOString().slice(0, 19); const a = Math.abs(fuso); const p2 = (n) => String(n).padStart(2, '0'); return `${s}${fuso <= 0 ? '-' : '+'}${p2(Math.floor(a / 60))}:${p2(a % 60)}`; };
  const linhaDoTempo = {
    versao: 1, fuso, inicio: iso(inicioEm), fim: iso(FIM),
    leia: 'Os fatos limpos da nossa partida, em ordem. Quem: o id do elenco (elenco-real.json); null é do time ou do lado deles. Nenhum texto da transcrição, nenhuma mensagem, nenhum assunto de commit.',
    prologo: { de: prologo.de ? iso(prologo.de) : null, ate: prologo.ate ? iso(prologo.ate) : null, commits: prologo.commits, por_autor: prologo.porAutor, com_coautor: prologo.comCoautor, por_tipo: prologo.porTipo, fora_do_elenco: prologo.foraDoElenco },
    historico_inicial: Object.fromEntries(config_herois.map((h, i) => [elenco.herois[i].id, { ...(pessoaDe[h.quem] ? { epiteto: epitetoDe[h.quem] } : { classe: Q.arquetipoDe(h.historico).id }), nivel: h.nivel, commits: h.historico }])),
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
    console.log(`ações: ${fmtTipos(contaAcoes)} · a partida devolveu ${acaoNaPartida} como lance "acao"`);
    const comTexto = doPeriodo.filter((f) => f._acao && !Object.entries(f).every(([k, v]) => k.startsWith('_') || k === 'em' || k === 'ordem' || valorSemTexto(v))).length;
    console.log(`ações com texto num campo: ${comTexto}; recusadas pela partida: ${fmtTipos(Object.fromEntries(Object.entries(absorvidos).filter(([k]) => / ação: /.test(k)))) || 'nenhuma'}`);
  }
  return { gravacao, lances, contagem, absorvidos, partida, linhaDoTempo, marcos: listaMarcos, retrato: ret };
}

// ---------------- linha de comando ----------------
const souPrincipal = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (souPrincipal) {
  const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : process.argv.includes(`--${k}`) ? true : d; };
  const transcricao = arg('transcricao'), local = arg('local');
  if (!transcricao || !local) { console.error('uso: node scripts/nossa-historia.mjs --transcricao=<sessao.jsonl> --local=<pasta> [--copia=<pasta>] [--saida=<pasta>] [--ate=<ISO>] [--repo=<pasta>] [--sem-subagentes] [--diagnostico]'); process.exit(2); }
  const saida = arg('saida', local);
  const r = await gerar({ transcricao, local, saida, repo: arg('repo', RAIZ), ate: arg('ate', null), diagnostico: !!arg('diagnostico'), subagentes: !arg('sem-subagentes') });
  const copia = arg('copia');
  if (copia) {
    fs.mkdirSync(copia, { recursive: true });
    for (const f of ['linha-do-tempo.json', 'gravacao.json', 'partida.txt']) fs.copyFileSync(path.join(saida, f), path.join(copia, f));
    // as entradas locais e as fotos que o elenco cita (só o nome do arquivo, dentro da pasta local)
    const fotos = (() => { try { return JSON.parse(fs.readFileSync(path.join(local, 'elenco-real.json'), 'utf8')).herois.map((h) => h.foto).filter((f) => typeof f === 'string' && f === path.basename(f)); } catch { return []; } })();
    for (const f of ['elenco-real.json', 'fatos.json', 'privacidade.json', 'LEIA.md', ...fotos]) if (fs.existsSync(path.join(local, f))) fs.copyFileSync(path.join(local, f), path.join(copia, f));
  }
  console.log(`${r.gravacao.envelopes.length} eventos, ${r.lances.length} lances; marcos com prova: ${r.marcos.length}; torres caídas: ${r.retrato.placar.torres}; arquivos em ${saida}${copia ? ' (e a cópia)' : ''}`);
}
