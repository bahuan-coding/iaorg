// Prova de privacidade e de determinismo da nossa partida (scripts/nossa-historia.mjs). Vai para o git: não sabe
// nome de ninguém nem de empresa; os caminhos vêm por argumento. Lê a transcrição só em memória e nunca imprime nada
// dela: quando uma prova falha, diz qual prova e em que arquivo, sem o trecho.
//
//   node scripts/test-nossa-historia.mjs --transcricao=<sessao.jsonl> --local=<pasta> [--copia=<pasta>] [--marca=<pasta>]
//
// O que se confere: TODOS os arquivos da pasta local e da cópia, em todas as subpastas e de qualquer extensão (a pasta
// é servida inteira à página); o binário entra pelas sequências de texto que carrega (metadados); o JSON entra duas
// vezes, como está e com cada chave e cada valor já lidos (o acento escrito como \uXXXX não escapa); e uma rodada
// nova do gerador, numa pasta temporária.
//
// A pasta local guarda, fora do git, o que a prova precisa e o código não pode ter (privacidade.json): as exceções
// das provas 1 e 8, examinadas por gente, e os nomes de empresa proibidos, só por hash (sha256 do texto normalizado).
//
// Provas:
//   1. nenhum trecho de 10 caracteres ou mais de mensagem digitada pelo dono (minúsculas, espaços juntados; de novo
//      sem acento; trechos com menos de 5 letras não contam). Mascarados antes da conta: o nome do time e, de cada
//      herói, o nome, o id e os apelidos com cara de apelido (sem espaço, ou e-mail). Trecho que também está no
//      vocabulário do repositório (arquivos rastreados e não ignorados, mensagens de commit) não veio da transcrição.
//      Trecho com hash na lista de exceções não reprova;
//   2. os apelidos do elenco têm cara de apelido: até 40 caracteres, e sem espaço, ou e-mail, ou o nome do herói
//      seguido de no máximo duas palavras curtas (o coautor do git);
//   3. nenhum e-mail fora dos apelidos do elenco, e nenhum e-mail em arquivo que não seja o elenco;
//   4. nenhum caminho de pasta pessoal ou da máquina;
//   5. nada que pareça chave, token (também no formato UUID) ou senha;
//   6. nenhum nome de empresa da lista proibida (por hash, de uma a três palavras, juntas ou separadas), fora a
//      marca do time. Os arquivos de uma subpasta marca/ idênticos byte a byte aos da pasta da marca são o material
//      da marca (que cita as marcas que proíbe) e ficam fora só desta prova;
//   7. nenhuma descrição de chamada de agente (inteira, ou 24 caracteres seguidos dela), com a mesma máscara e a
//      mesma exceção do vocabulário;
//   8. nenhum trecho de 32 caracteres de saída de comando, de resultado de equipe ou de aviso de tarefa (fora as
//      saídas dos comandos que leem a própria pasta local ou rodam o gerador e esta prova: nelas, o sentido é da
//      saída para o terminal), com a mesma exceção do vocabulário e a lista de exceções da pasta local. Os três
//      arquivos gerados são conferidos contra uma rodada nova do mesmo código (o que ela escreve igual é frase do
//      motor com os nossos números); o material da marca fica fora;
//   9. as ações: todo envelope de ação da gravação passa pela porta da partida (public/arena/partida/acoes.js) e
//      nenhum envelope tem cadeia com espaço; todo fato de ação da linha do tempo só tem números, lógicos, nulos e
//      códigos curtos (nenhum texto em campo nenhum);
//  10. a gravação toca com tocar() sem erro, é dado real (não simulação) e pede as regras da versão 3;
//  11. determinismo: duas rodadas com o mesmo corte (--ate) dão os mesmos bytes.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const transcricao = arg('transcricao'), local = arg('local'), copia = arg('copia');
if (!transcricao || !local) { console.error('uso: node scripts/test-nossa-historia.mjs --transcricao=<sessao.jsonl> --local=<pasta> [--copia=<pasta>] [--marca=<pasta>]'); process.exit(2); }
const marcaRef = arg('marca', path.join(path.resolve(local), '..', 'marca'));

const H = await import(pathToFileURL(path.join(RAIZ, 'scripts/nossa-historia.mjs')).href);
const M = await import(pathToFileURL(path.join(RAIZ, 'public/arena/partida/index.js')).href);

let falhas = 0, provas = 0;
const prova = (ok, nome) => { provas++; if (!ok) { falhas++; console.log(`FALHA  ${nome}`); } else console.log(`ok     ${nome}`); };
const norm = (s) => String(s).toLowerCase().replace(/\s+/g, ' ');
const semAcento = (s) => String(s).normalize('NFD').replace(/\p{M}/gu, '');
const letras = (s) => (s.match(/\p{L}/gu) || []).length;
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

// ---- a pasta local: as exceções e os nomes proibidos, por hash ----
let conf = {};
try { conf = JSON.parse(fs.readFileSync(path.join(local, 'privacidade.json'), 'utf8')); } catch { /* sem a lista: nada de exceção, nenhum nome */ }
const excecoes = new Set(Array.isArray(conf.excecoes_10) ? conf.excecoes_10.map((x) => (typeof x === 'string' ? x : x?.hash)).filter(Boolean) : []);
const excecoes32 = new Set(Array.isArray(conf.excecoes_32) ? conf.excecoes_32.map((x) => (typeof x === 'string' ? x : x?.hash)).filter(Boolean) : []);
const empresas = new Set(Array.isArray(conf.empresas) ? conf.empresas : []);
console.log(`(pasta local: ${excecoes.size} exceção(ões) da prova 1 e ${excecoes32.size} da prova 8, ${empresas.size} nome(s) de empresa proibido(s), por hash)`);

// ---- a transcrição, só em memória ----
const mensagens = [], descricoes = [], saidas32 = [];
let ultima = 0;
// os comandos cuja saída é a própria pasta local ou o gerador e a prova (o sentido é da saída para o terminal)
const PROPRIO = /nossa-partida|nossa-historia|elenco-real|linha-do-tempo|gravacao\.json|partida\.txt|fatos\.json|privacidade\.json/;
const comandoProprio = new Map();
const textoDoResultado = (b) => (typeof b?.content === 'string' ? b.content : Array.isArray(b?.content) ? b.content.map((x) => (x && typeof x.text === 'string' ? x.text : '')).join('\n') : '');
await H.percorrerTranscricao(transcricao, {
  aoPedido: (em, texto) => { mensagens.push(texto); ultima = Math.max(ultima, em); },
  aoEvento: (e, em) => {
    if (Number.isFinite(em)) ultima = Math.max(ultima, em);
    if (e.type === 'assistant') {
      for (const b of e.message?.content || []) {
        if (b?.type !== 'tool_use') continue;
        if ((b.name === 'Agent' || b.name === 'Task') && b.input?.description) descricoes.push(String(b.input.description));
        if (b.name === 'Bash' || b.name === 'Agent' || b.name === 'Task' || b.name === 'Workflow') comandoProprio.set(b.id, b.name === 'Bash' && PROPRIO.test(String(b.input?.command || '')));
      }
    }
    if (e.type === 'user' && Array.isArray(e.message?.content)) {
      for (const b of e.message.content) if (b?.type === 'tool_result' && comandoProprio.has(b.tool_use_id) && !comandoProprio.get(b.tool_use_id)) saidas32.push(textoDoResultado(b));
    }
    if (e.type === 'user' && e.origin?.kind === 'task-notification') { const c = e.message?.content; saidas32.push(typeof c === 'string' ? c : Array.isArray(c) ? c.map((x) => x?.text || '').join('\n') : ''); }
    if (e.type === 'user' && typeof e.message?.content === 'string' && /<local-command-stdout>|<bash-stdout>/.test(e.message.content)) saidas32.push(e.message.content);
  },
});
console.log(`(lidos em memória: ${mensagens.length} mensagens do dono, ${descricoes.length} descrições de agente, ${saidas32.length} saídas e avisos)`);

// ---- 11. determinismo: duas rodadas com o mesmo corte, em pastas temporárias ----
const ate = new Date(ultima).toISOString();
const tmp = [fs.mkdtempSync(path.join(os.tmpdir(), 'nossa-a-')), fs.mkdtempSync(path.join(os.tmpdir(), 'nossa-b-'))];
const SAIDAS = ['linha-do-tempo.json', 'gravacao.json', 'partida.txt'];
try {
  for (const saida of tmp) await H.gerar({ transcricao, local, saida, ate });
  prova(SAIDAS.every((f) => Buffer.compare(fs.readFileSync(path.join(tmp[0], f)), fs.readFileSync(path.join(tmp[1], f))) === 0), 'determinismo: duas rodadas com o mesmo corte dão os mesmos bytes');

  // ---- os arquivos: todos, em todas as subpastas, de qualquer extensão ----
  const BINARIO = /\.(png|jpe?g|gif|webp|ico|bmp|tiff?|avif|mp[34]|webm|wav|ogg|flac|woff2?|ttf|otf|pdf|zip|gz)$/i;
  const arquivos = [];
  const andar = (raiz, rotulo, dir = raiz) => {
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
      const c = path.join(dir, d.name);
      if (d.isDirectory()) andar(raiz, rotulo, c);
      else if (d.isFile() || d.isSymbolicLink()) arquivos.push({ c, rel: path.relative(raiz, c), rotulo });
    }
  };
  andar(local, 'local');
  if (copia) andar(copia, 'cópia');
  andar(tmp[0], '(rodada de teste)');
  const textos = [];
  for (const { c, rel, rotulo } of arquivos) {
    let buf; try { buf = fs.readFileSync(c); } catch { continue; }
    const nome = `${rotulo}/${rel}`;
    const binario = BINARIO.test(c) || buf.subarray(0, 8192).includes(0);
    // o binário: as sequências de texto que ele carrega (metadados, comentários), de 8 caracteres ou mais
    let t = binario ? (buf.toString('latin1').match(/[\x20-\x7e -ÿ]{8,}/g) || []).join('\n') : buf.toString('utf8');
    // o JSON: também cada chave e cada valor já lidos
    if (!binario && /\.json$/i.test(c)) {
      try {
        const vals = [];
        const pegar = (v) => { if (typeof v === 'string') vals.push(v); else if (Array.isArray(v)) v.forEach(pegar); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { vals.push(k); pegar(x); } };
        const obj = JSON.parse(t);
        pegar(obj);
        // (o separador \u0002 impede que um trecho atravesse dois valores)
        t += `\n\u0002${vals.join('\n\u0002')}`;
        // privacidade.json: os hashes (64 algarismos hexadecimais) não são token; o resto do arquivo é conferido
        if (path.basename(c) === 'privacidade.json' && path.dirname(rel) === '.') {
          const HEX = /^[0-9a-f]{64}$/;
          const limpar = (v) => (typeof v === 'string' && HEX.test(v) ? '<hash>' : Array.isArray(v) ? v.map(limpar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, limpar(x)])) : v);
          const l = limpar(obj);
          t = `${JSON.stringify(l, null, 1)}\n\u0002${vals.filter((v) => !HEX.test(v)).join('\n\u0002')}`;
        }
      } catch { /* JSON quebrado: fica o texto como está */ }
    }
    // a marca: arquivo de marca/ idêntico ao da pasta da marca (fica fora só da prova dos nomes de empresa)
    const m = /(^|\/)marca\/(.+)$/.exec(rel.split(path.sep).join('/'));
    let daMarca = false;
    if (m) for (const ref of [path.join(marcaRef, m[2]), path.join(marcaRef, m[2].split('/').slice(1).join('/'))]) { try { if (Buffer.compare(buf, fs.readFileSync(ref)) === 0) daMarca = true; } catch { /* não há esse arquivo na pasta da marca */ } }
    textos.push({ nome, base: path.basename(c), t, daMarca, rotulo, gerado: SAIDAS.includes(rel), elenco: path.basename(c) === 'elenco-real.json' && path.dirname(rel) === '.' });
  }
  console.log(`(conferidos: ${textos.length} arquivos, ${textos.filter((x) => x.daMarca).length} deles material da marca)`);

  // ---- 2. os apelidos têm cara de apelido; a máscara é só de nome, id e apelido com cara de apelido ----
  const elenco = JSON.parse(fs.readFileSync(path.join(local, 'elenco-real.json'), 'utf8'));
  const EMAIL1 = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  let apelidosRuins = 0;
  const mascara = [elenco.time?.nome];
  for (const h of elenco.herois || []) {
    mascara.push(h.nome, h.id);
    for (const a of h.apelidos || []) {
      const s = String(a);
      const resto = norm(s).startsWith(`${norm(h.nome)} `) ? norm(s).slice(norm(h.nome).length + 1).split(' ') : null;
      const cara = s.length <= 40 && (!/\s/.test(s) || EMAIL1.test(s) || norm(s) === norm(h.nome) || (resto && resto.length <= 2 && resto.every((w) => w.length <= 8)));
      if (!cara) apelidosRuins++;
      if (cara && (!/\s/.test(s) || EMAIL1.test(s))) mascara.push(s);
    }
  }
  if (apelidosRuins) console.log(`       ${apelidosRuins} apelido(s) sem cara de apelido no elenco`);
  prova(!apelidosRuins, 'os apelidos do elenco têm cara de apelido (sem espaço, e-mail, ou o nome com até duas palavras curtas)');

  const nomes = mascara.filter((x) => x && String(x).length >= 3).map((x) => norm(x)).sort((a, b) => b.length - a.length);
  const nomesSA = nomes.map(semAcento);
  const mascarar = (n, lista) => lista.reduce((acc, x) => acc.split(x).join('\u0001'.repeat(x.length)), n);
  const saidas = textos.map((x) => ({ ...x, n: mascarar(norm(x.t), nomes), sa: mascarar(semAcento(norm(x.t)), nomesSA) }));

  // ---- o vocabulário do repositório: arquivos rastreados e não ignorados, e as mensagens de commit ----
  const git = (args) => execFileSync('git', ['-C', RAIZ, ...args], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  const listados = git(['ls-files', '-z', '--cached', '--others', '--exclude-standard']).split('\0').filter(Boolean);
  let publico = norm(git(['log', '--all', '--format=%B'])) + '\n';
  for (const f of [...new Set(listados)]) {
    if (!/\.(js|mjs|cjs|md|json|html|css|txt|py|sh|ya?ml|svg)$/i.test(f)) continue;
    const c = path.join(RAIZ, f);
    try { const st = fs.statSync(c); if (st.isFile() && st.size < 1_500_000) publico += norm(fs.readFileSync(c, 'utf8')) + '\n'; } catch { /* arquivo que sumiu */ }
  }
  const publicoSA = semAcento(publico);
  const explicado = (w, sa) => (sa ? publicoSA : publico).includes(w);

  // ---- 1. mensagens do dono: nenhum trecho de 10+ caracteres ----
  const J = 10;
  const vazou = new Map();
  let explicados = 0, excetuados = 0;
  for (const sa of [false, true]) {
    const janelas = new Set();
    for (const x of saidas) { const n = sa ? x.sa : x.n; for (let i = 0; i + J <= n.length; i++) janelas.add(n.slice(i, i + J)); }
    for (const m0 of mensagens) {
      const m = sa ? semAcento(norm(m0)) : norm(m0);
      for (let i = 0; i + J <= m.length; i++) {
        const w = m.slice(i, i + J);
        if (letras(w) < 5 || !janelas.has(w)) continue;
        if (explicado(w, sa)) { explicados++; continue; }
        if (excecoes.has(sha(w))) { excetuados++; continue; }
        for (const x of saidas) if ((sa ? x.sa : x.n).includes(w)) vazou.set(x.nome, (vazou.get(x.nome) || 0) + 1);
      }
    }
  }
  for (const [nome, n] of vazou) console.log(`       mensagem do dono: ${n} trecho(s) em ${nome}`);
  if (explicados) console.log(`       (${explicados} trecho(s) coincidem com o vocabulário do repositório: não contam)`);
  if (excetuados) console.log(`       (${excetuados} trecho(s) na lista de exceções da pasta local: não contam)`);
  prova(!vazou.size, `nenhum trecho de ${J} caracteres de mensagem do dono nas saídas`);

  // ---- 3. e-mails ----
  const permitidos = new Set(elenco.herois.flatMap((h) => (h.apelidos || []).filter((a) => String(a).includes('@')).map((a) => String(a).toLowerCase())));
  const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  let emailRuim = 0;
  const semApelidos = JSON.stringify({ ...elenco, herois: elenco.herois.map(({ apelidos, ...h }) => h) });
  for (const { nome, t, elenco: ehElenco } of textos) {
    const achados = t.match(EMAIL) || [];
    const ruins = ehElenco ? achados.filter((x) => !permitidos.has(x.toLowerCase())) : achados;
    const fora = ehElenco ? semApelidos.match(EMAIL) || [] : [];
    if (ruins.length + fora.length) { emailRuim += ruins.length + fora.length; console.log(`       e-mail fora dos apelidos: ${ruins.length + fora.length} em ${nome}`); }
  }
  prova(!emailRuim, 'nenhum e-mail fora dos apelidos do elenco');

  // ---- 4. caminhos de pasta pessoal ou da máquina ----
  const CAMINHO = [/\/home\/[A-Za-z0-9._-]+/, /\/Users\/[^/\s"]+/, /\/root\//, /\/hd\/[A-Za-z0-9._-]+/, /\/tmp\//, /\/games\//, /\/mnt\//, /\/media\/[A-Za-z0-9._-]+/, /\/run\/user\//, /[A-Za-z]:\\+Users\\+/i, /(^|[\s"'(`=])~\/[A-Za-z0-9._-]/, /\.claude\/projects\//];
  let caminhos = 0;
  for (const { nome, t } of textos) { const n = CAMINHO.filter((re) => re.test(t)).length; if (n) { caminhos += n; console.log(`       caminho pessoal ou da máquina em ${nome}`); } }
  prova(!caminhos, 'nenhum caminho de pasta pessoal');

  // ---- 5. chaves, tokens e senhas ----
  const TOKEN = [/\b(sk|rk|pk)-[A-Za-z0-9_-]{16,}/, /\bgh[pousr]_[A-Za-z0-9]{20,}/, /\bgithub_pat_[A-Za-z0-9_]{20,}/, /\bAKIA[0-9A-Z]{16}\b/, /\bxox[abprs]-[A-Za-z0-9-]{10,}/,
    /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/, /\bAIza[0-9A-Za-z_-]{35}\b/, /\bre_[A-Za-z0-9]{16,}/, /\bnfp_[A-Za-z0-9]{20,}/,
    // o formato UUID (alguns serviços dão o token assim)
    /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i,
    // genéricos: 32+ letras e algarismos seguidos (hex, alfanumérico) ou 40+ de base64 com maiúscula, minúscula e algarismo
    /\b(?=[A-Za-z0-9_]*\d)(?=[A-Za-z0-9_]*[A-Za-z])[A-Za-z0-9_]{32,}\b/, /(?=[A-Za-z0-9+/]*[+/])(?=[A-Za-z0-9+/]*\d)(?=[A-Za-z0-9+/]*[a-z])(?=[A-Za-z0-9+/]*[A-Z])[A-Za-z0-9+/]{40,}={0,2}/,
    // a senha: a palavra e um valor logo depois (senha: x, "password": "x", PASS=x, chave de API = x)
    /\b(senhas?|password|passwd|passphrase|pwd|pass|secret|segredo|api[_ -]?key|chave(?: de api)?|token|pin)\b["']?\s*[:=]\s*["']?[^\s"',;]{4,}/i];
  let tokens = 0;
  for (const { nome, t } of textos) { const n = TOKEN.filter((re) => re.test(t)).length; if (n) { tokens += n; console.log(`       algo que parece chave, token ou senha em ${nome}`); } }
  prova(!tokens, 'nada que pareça chave, token ou senha');

  // ---- 6. nomes de empresa (lista proibida da pasta local, por hash), fora a marca do time ----
  const doTime = new Set([elenco.time?.nome].filter(Boolean).map((x) => { const w = semAcento(String(x).normalize('NFKD')).toLowerCase().match(/[a-z0-9]+/g) || []; return [sha(w.join(' ')), sha(w.join(''))]; }).flat());
  let empresaRuim = 0;
  if (empresas.size) {
    for (const { nome, t, daMarca } of textos) {
      if (daMarca) continue;
      const w = semAcento(t.normalize('NFKD')).toLowerCase().match(/[a-z0-9]+/g) || [];
      let n = 0;
      for (let i = 0; i < w.length; i++) for (let k = 1; k <= 3 && i + k <= w.length; k++) {
        const g = w.slice(i, i + k);
        for (const h of [sha(g.join(' ')), sha(g.join(''))]) if (empresas.has(h) && !doTime.has(h)) n++;
      }
      if (n) { empresaRuim += n; console.log(`       nome de empresa da lista proibida: ${n} em ${nome}`); }
    }
  }
  prova(empresas.size > 0 && !empresaRuim, `nenhum nome de empresa da lista proibida${empresas.size ? '' : ' (FALTA a lista em privacidade.json)'}`);

  // ---- 7. descrições de agente ----
  let desc = 0, descExplicadas = 0;
  for (const d0 of descricoes) {
    const d = norm(d0);
    if (d.length < 8) continue;
    const pedacos = d.length > 24 ? Array.from({ length: d.length - 23 }, (_, i) => d.slice(i, i + 24)).filter((w) => letras(w) >= 12) : [d];
    for (const { nome, n } of saidas) {
      const achados = [d, ...pedacos].filter((w) => n.includes(w));
      if (!achados.length) continue;
      if (achados.every((w) => explicado(w))) { descExplicadas++; continue; }
      desc++; console.log(`       descrição de agente em ${nome}`);
    }
  }
  if (descExplicadas) console.log(`       (${descExplicadas} coincidência(s) com o vocabulário do repositório: não contam)`);
  prova(!desc, 'nenhuma descrição de chamada de agente');

  // ---- 8. saídas de comando, resultados de equipe, avisos de tarefa: nenhum trecho de 32 ----
  {
    const K = 32;
    // os arquivos gerados (as três saídas do gerador) são conferidos contra uma rodada nova do mesmo código: o que a
    // rodada nova escreve igual é texto do código (as frases do motor com os nossos números), não saída de comando; o
    // que só a cópia tem é conferido. A rodada nova leva o que as entradas (fatos, elenco) têm, e as entradas são
    // conferidas por inteiro. O material da marca (idêntico ao da pasta da marca) fica fora desta prova.
    const doCodigo = new Map();
    for (const f of SAIDAS) { const n = mascarar(norm(fs.readFileSync(path.join(tmp[0], f), 'utf8')), nomes); const set = new Set(); for (let i = 0; i + K <= n.length; i++) set.add(n.slice(i, i + K)); doCodigo.set(f, set); }
    const alvo = saidas.filter((x) => !x.daMarca && x.rotulo !== '(rodada de teste)');
    const janelas = new Map();
    for (const x of alvo) for (let i = 0; i + K <= x.n.length; i++) { const w = x.n.slice(i, i + K); if (x.gerado && doCodigo.get(x.base)?.has(w)) continue; if (!janelas.has(w)) janelas.set(w, x.nome); }
    const achou = new Map();
    let expl = 0, exc = 0;
    const vistos = new Set();
    for (const s0 of saidas32) {
      const s = norm(s0);
      for (let i = 0; i + K <= s.length; i++) {
        const w = s.slice(i, i + K);
        if (!janelas.has(w) || vistos.has(w) || letras(w) < 12) continue;
        vistos.add(w);
        if (explicado(w)) { expl++; continue; }
        if (excecoes32.has(sha(w))) { exc++; continue; }
        for (const x of alvo) if (x.n.includes(w) && !(x.gerado && doCodigo.get(x.base)?.has(w))) achou.set(x.nome, (achou.get(x.nome) || 0) + 1);
      }
    }
    for (const [nome, n] of achou) console.log(`       saída de comando ou resultado: ${n} trecho(s) em ${nome}`);
    if (expl) console.log(`       (${expl} trecho(s) de saída coincidem com o vocabulário do repositório: não contam)`);
    if (exc) console.log(`       (${exc} trecho(s) na lista de exceções da pasta local: não contam)`);
    prova(!achou.size, `nenhum trecho de ${K} caracteres de saída de comando, resultado de equipe ou aviso`);
  }

  // ---- 9. as ações: a porta da partida e nenhum texto em campo nenhum ----
  {
    let ruins = 0, nAcoes = 0, nFatos = 0;
    const semEspaco = (v) => (typeof v === 'string' ? !/\s/.test(v) : Array.isArray(v) ? v.every(semEspaco) : v && typeof v === 'object' ? Object.values(v).every(semEspaco) : true);
    const tudoSemTexto = (o) => Object.values(o).every((v) => (Array.isArray(v) ? v.every(H.valorSemTexto) : H.valorSemTexto(v)));
    for (const pasta of [local, ...(copia ? [copia] : []), tmp[0]]) {
      let g, lt;
      try { g = JSON.parse(fs.readFileSync(path.join(pasta, 'gravacao.json'), 'utf8')); lt = JSON.parse(fs.readFileSync(path.join(pasta, 'linha-do-tempo.json'), 'utf8')); } catch { ruins++; console.log(`       gravação ou linha do tempo ilegível em ${pasta === tmp[0] ? '(rodada de teste)' : path.basename(pasta)}`); continue; }
      for (const env of g.envelopes || []) {
        if (!semEspaco(env)) { ruins++; continue; }
        const ev = env.ev || {};
        if (!M.eAcao || !M.eAcao(ev.tipo, ev)) continue;
        nAcoes++;
        const { tipo, ...campos } = ev;
        if (!M.validarAcao(tipo, ev).ok || !tudoSemTexto(campos)) ruins++;
      }
      for (const f of lt.fatos || []) {
        if (f.tipo !== 'acao') continue;
        nFatos++;
        const { em, ...resto } = f;
        if (!tudoSemTexto(resto)) ruins++;
      }
    }
    if (ruins) console.log(`       ${ruins} envelope(s) ou fato(s) de ação com texto ou fora do contrato`);
    prova(!ruins && nAcoes > 0 && nFatos > 0, `as ações não têm texto em campo nenhum e passam pela porta da partida (${nAcoes} envelopes, ${nFatos} fatos)`);
  }

  // ---- 10. a gravação toca ----
  let tocou = false, info = '';
  try {
    const g = JSON.parse(fs.readFileSync(path.join(local, 'gravacao.json'), 'utf8'));
    const { lances } = M.tocar(g, g.config.fim);
    tocou = g.formato === M.FORMATO && g.regras === 3 && g.simulacao === false && g.config.simulacao === false && lances.length > 0 && lances.every((l) => M.lanceConhecido(l.tipo));
    info = ` (${g.envelopes.length} eventos, ${lances.length} lances, ${lances.filter((l) => l.tipo === 'acao').length} deles ações)`;
  } catch (e) { info = ` (erro: ${e && e.message})`; }
  prova(tocou, `a gravação toca com tocar(), é dado real e pede a versão 3${info}`);
} finally {
  for (const p of tmp) fs.rmSync(p, { recursive: true, force: true });
}
console.log(`\n${provas - falhas} de ${provas} provas passaram.`);
process.exit(falhas ? 1 : 0);
