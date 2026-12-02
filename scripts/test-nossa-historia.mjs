// Prova de privacidade e de determinismo da nossa partida (scripts/nossa-historia.mjs). Vai para o git: não sabe
// nome de ninguém; os caminhos vêm por argumento. Lê a transcrição só em memória e nunca imprime nada dela: quando
// uma prova falha, diz qual prova e em que arquivo, sem o trecho.
//
//   node scripts/test-nossa-historia.mjs --transcricao=<sessao.jsonl> --local=<pasta> [--copia=<pasta>]
//
// Provas, em todos os arquivos da pasta local (e da cópia, se houver):
//   1. nenhum trecho de 12 caracteres ou mais de qualquer mensagem digitada pelo dono (sem diferença de maiúscula,
//      espaços juntados; trechos com menos de 6 letras não contam: são pontuação e números). Os nomes do elenco
//      (nome, id, apelidos) e o nome do time são mascarados nas saídas antes da conta: o dono escreve o próprio
//      nome, e o nome é a saída pedida. Um trecho que também está nos arquivos públicos do repositório (o
//      vocabulário do motor em public/arena/partida/, os documentos) não veio da transcrição: aparece na conta
//      como "explicado", mas não reprova;
//   2. nenhum e-mail fora dos apelidos do elenco, e nenhum e-mail em arquivo que não seja o elenco;
//   3. nenhum caminho de pasta pessoal ou da máquina;
//   4. nada que pareça chave ou token;
//   5. nenhuma descrição de chamada de agente (inteira, ou 24 caracteres seguidos dela), com a mesma máscara e a
//      mesma exceção do vocabulário público;
//   6. a gravação toca com tocar() sem erro, é dado real (não simulação) e pede as regras da versão 3;
//   7. determinismo: duas rodadas com o mesmo corte (--ate) dão os mesmos bytes.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const transcricao = arg('transcricao'), local = arg('local'), copia = arg('copia');
if (!transcricao || !local) { console.error('uso: node scripts/test-nossa-historia.mjs --transcricao=<sessao.jsonl> --local=<pasta> [--copia=<pasta>]'); process.exit(2); }

const H = await import(pathToFileURL(path.join(RAIZ, 'scripts/nossa-historia.mjs')).href);
const M = await import(pathToFileURL(path.join(RAIZ, 'public/arena/partida/index.js')).href);

let falhas = 0, provas = 0;
const prova = (ok, nome) => { provas++; if (!ok) { falhas++; console.log(`FALHA  ${nome}`); } else console.log(`ok     ${nome}`); };
const norm = (s) => String(s).toLowerCase().replace(/\s+/g, ' ');
const letras = (s) => (s.match(/\p{L}/gu) || []).length;

// ---- a transcrição, só em memória: as mensagens do dono, as descrições das chamadas de agente e a última hora ----
const mensagens = [], descricoes = [];
let ultima = 0;
await H.percorrerTranscricao(transcricao, {
  aoPedido: (em, texto) => { mensagens.push(norm(texto)); ultima = Math.max(ultima, em); },
  aoEvento: (e, em) => {
    if (Number.isFinite(em)) ultima = Math.max(ultima, em);
    if (e.type !== 'assistant') return;
    for (const b of e.message?.content || []) if (b?.type === 'tool_use' && (b.name === 'Agent' || b.name === 'Task') && b.input?.description) descricoes.push(norm(b.input.description));
  },
});
console.log(`(lidos em memória: ${mensagens.length} mensagens do dono, ${descricoes.length} descrições de agente)`);

// ---- 7. determinismo: duas rodadas com o mesmo corte, em pastas temporárias ----
const ate = new Date(ultima).toISOString();
const tmp = [fs.mkdtempSync(path.join(os.tmpdir(), 'nossa-a-')), fs.mkdtempSync(path.join(os.tmpdir(), 'nossa-b-'))];
const SAIDAS = ['linha-do-tempo.json', 'gravacao.json', 'partida.txt'];
try {
  for (const saida of tmp) await H.gerar({ transcricao, local, saida, ate });
  prova(SAIDAS.every((f) => Buffer.compare(fs.readFileSync(path.join(tmp[0], f)), fs.readFileSync(path.join(tmp[1], f))) === 0), 'determinismo: duas rodadas com o mesmo corte dão os mesmos bytes');

  // ---- os arquivos que vão ser conferidos ----
  const pastas = [local, ...(copia ? [copia] : []), tmp[0]];
  const arquivos = [];
  for (const p of pastas) for (const f of fs.readdirSync(p)) if (/\.(json|txt|md)$/.test(f)) arquivos.push(path.join(p, f));
  const textos = arquivos.map((a) => ({ a, nome: `${path.basename(path.dirname(a)) === path.basename(tmp[0]) ? '(rodada de teste)/' : ''}${path.basename(a)}`, t: fs.readFileSync(a, 'utf8') }));
  // a máscara dos nomes do elenco e do time (mesmo tamanho, sem letras)
  const elenco0 = JSON.parse(fs.readFileSync(path.join(local, 'elenco-real.json'), 'utf8'));
  const nomes = [elenco0.time?.nome, ...elenco0.herois.flatMap((h) => [h.nome, h.id, ...(h.apelidos || [])])].filter((x) => x && String(x).length >= 3).map(norm).sort((a, b) => b.length - a.length);
  const mascarar = (n) => nomes.reduce((acc, x) => acc.split(x).join('\u0001'.repeat(x.length)), n);
  const saidas = textos.map((x) => ({ ...x, n: mascarar(norm(x.t)) }));
  // o vocabulário público: os arquivos de texto do repositório (os rastreados e os do motor da partida)
  const listados = execFileSync('git', ['-C', RAIZ, 'ls-files', '-z'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\0').filter(Boolean)
    .concat(['public/assinatura.js', 'public/arquetipos.js', ...fs.readdirSync(path.join(RAIZ, 'public/arena/partida')).map((f) => `public/arena/partida/${f}`)]);
  let publico = '';
  for (const f of [...new Set(listados)]) {
    if (!/\.(js|mjs|md|json|html|css|txt|py|sh|ya?ml)$/i.test(f)) continue;
    const c = path.join(RAIZ, f);
    try { const st = fs.statSync(c); if (st.isFile() && st.size < 1_500_000) publico += norm(fs.readFileSync(c, 'utf8')) + '\n'; } catch { /* arquivo que sumiu */ }
  }
  const explicado = (w) => publico.includes(w);

  // ---- 1. mensagens do dono: nenhum trecho de 12+ caracteres ----
  const janelas = new Set();
  for (const { n } of saidas) for (let i = 0; i + 12 <= n.length; i++) janelas.add(n.slice(i, i + 12));
  const vazou = new Map();
  let explicados = 0;
  for (const m of mensagens) for (let i = 0; i + 12 <= m.length; i++) {
    const w = m.slice(i, i + 12);
    if (letras(w) < 6 || !janelas.has(w)) continue;
    if (explicado(w)) { explicados++; continue; }
    for (const { nome, n } of saidas) if (n.includes(w)) vazou.set(nome, (vazou.get(nome) || 0) + 1);
  }
  for (const [nome, n] of vazou) console.log(`       mensagem do dono: ${n} trecho(s) em ${nome}`);
  if (explicados) console.log(`       (${explicados} trecho(s) coincidem com o vocabulário público do repositório: não contam)`);
  prova(!vazou.size, 'nenhum trecho de 12 caracteres de mensagem do dono nas saídas');

  // ---- 2. e-mails ----
  const elenco = JSON.parse(fs.readFileSync(path.join(local, 'elenco-real.json'), 'utf8'));
  const permitidos = new Set(elenco.herois.flatMap((h) => (h.apelidos || []).filter((a) => a.includes('@')).map((a) => a.toLowerCase())));
  const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  let emailRuim = 0;
  for (const { nome, t } of textos) {
    const achados = t.match(EMAIL) || [];
    const ruins = path.basename(nome) === 'elenco-real.json' ? achados.filter((x) => !permitidos.has(x.toLowerCase())) : achados;
    // no elenco, o e-mail só pode estar dentro de "apelidos"
    const foraDosApelidos = path.basename(nome) === 'elenco-real.json' ? JSON.stringify({ ...elenco, herois: elenco.herois.map(({ apelidos, ...h }) => h) }).match(EMAIL) || [] : [];
    if (ruins.length + foraDosApelidos.length) { emailRuim += ruins.length + foraDosApelidos.length; console.log(`       e-mail fora dos apelidos: ${ruins.length + foraDosApelidos.length} em ${nome}`); }
  }
  prova(!emailRuim, 'nenhum e-mail fora dos apelidos do elenco');

  // ---- 3. caminhos de pasta pessoal ou da máquina ----
  const CAMINHO = [/\/home\/[A-Za-z0-9._-]+/, /\/Users\/[^/\s"]+/, /\/root\//, /\/hd\/[A-Za-z0-9._-]+/, /\/tmp\//, /\/games\//, /\/mnt\//, /[A-Za-z]:\\+Users\\+/i, /(^|[\s"'(])~\//];
  let caminhos = 0;
  for (const { nome, t } of textos) { const n = CAMINHO.filter((re) => re.test(t)).length; if (n) { caminhos += n; console.log(`       caminho pessoal ou da máquina em ${nome}`); } }
  prova(!caminhos, 'nenhum caminho de pasta pessoal');

  // ---- 4. chaves e tokens ----
  const TOKEN = [/\b(sk|rk|pk)-[A-Za-z0-9_-]{16,}/, /\bgh[pousr]_[A-Za-z0-9]{20,}/, /\bgithub_pat_[A-Za-z0-9_]{20,}/, /\bAKIA[0-9A-Z]{16}\b/, /\bxox[abprs]-[A-Za-z0-9-]{10,}/,
    /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/, /\bAIza[0-9A-Za-z_-]{35}\b/,
    // genéricos: 32+ letras e algarismos seguidos (hex, alfanumérico) ou 40+ de base64 com maiúscula, minúscula e algarismo
    /\b(?=[A-Za-z0-9_]*\d)(?=[A-Za-z0-9_]*[A-Za-z])[A-Za-z0-9_]{32,}\b/, /(?=[A-Za-z0-9+/]*[+/])(?=[A-Za-z0-9+/]*\d)(?=[A-Za-z0-9+/]*[a-z])(?=[A-Za-z0-9+/]*[A-Z])[A-Za-z0-9+/]{40,}={0,2}/];
  let tokens = 0;
  for (const { nome, t } of textos) { const n = TOKEN.filter((re) => re.test(t)).length; if (n) { tokens += n; console.log(`       algo que parece chave ou token em ${nome}`); } }
  prova(!tokens, 'nada que pareça chave ou token');

  // ---- 5. descrições de agente ----
  let desc = 0, descExplicadas = 0;
  for (const d of descricoes) {
    if (d.length < 8) continue;
    const pedacos = d.length > 24 ? Array.from({ length: d.length - 23 }, (_, i) => d.slice(i, i + 24)).filter((w) => letras(w) >= 12) : [d];
    for (const { nome, n } of saidas) {
      const achados = [d, ...pedacos].filter((w) => n.includes(w));
      if (!achados.length) continue;
      if (achados.every(explicado)) { descExplicadas++; continue; }
      desc++; console.log(`       descrição de agente em ${nome}`);
    }
  }
  if (descExplicadas) console.log(`       (${descExplicadas} coincidência(s) com o vocabulário público do repositório: não contam)`);
  prova(!desc, 'nenhuma descrição de chamada de agente');

  // ---- 6. a gravação toca ----
  let tocou = false, info = '';
  try {
    const g = JSON.parse(fs.readFileSync(path.join(local, 'gravacao.json'), 'utf8'));
    const { lances } = M.tocar(g, g.config.fim);
    tocou = g.formato === M.FORMATO && g.regras === 3 && g.simulacao === false && g.config.simulacao === false && lances.length > 0 && lances.every((l) => M.lanceConhecido(l.tipo));
    info = ` (${g.envelopes.length} eventos, ${lances.length} lances)`;
  } catch (e) { info = ` (erro: ${e && e.message})`; }
  prova(tocou, `a gravação toca com tocar(), é dado real e pede a versão 3${info}`);
} finally {
  for (const p of tmp) fs.rmSync(p, { recursive: true, force: true });
}
console.log(`\n${provas - falhas} de ${provas} provas passaram.`);
process.exit(falhas ? 1 : 0);
