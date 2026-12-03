// Monta o site público em mundos/dist (o mundos/netlify.toml chama este script, sem argumento nenhum).
//   - portão fechado: sai a página vazia e o robots.txt, byte a byte como sempre, e a pasta das funções fica vazia;
//   - portão aberto: sai a Arena (mundos/montagem/arena.mjs), com a gravação do capítulo que o commit de abrir nomeia
//     (mundos/portao.json, "capitulo": o arquivo de mundos/capitulos/ e o sha256 dele). Sem capítulo, com outro resumo,
//     sem gravação válida ou com qualquer achado da guarda: PARA COM ERRO, a pasta é apagada e a publicação anterior
//     continua no ar.
//   - na hospedagem, fora da publicação de produção (prévia de PR, publicação de ramo, rascunho): sai SEMPRE a página
//     vazia e nenhuma função, com o portão aberto ou não. O portão vale só para a produção.
// A montagem antiga (o escritório e os mundos de /mundo.html) foi reprovada pelo dono do produto em 30/11/2026
// e saiu daqui de propósito (AR-PUBL-009). Ela continua no histórico do git; não volta para este arquivo.
//
// Argumentos (nenhum deles existe no comando da publicação, que está no netlify.toml, no git; na hospedagem, os que
// mudam o que sai são recusados):
//   --portao=<arquivo>    lê o portão desse arquivo (o ensaio da trava; o de verdade é mundos/portao.json)
//   --saida=<pasta>       monta nessa pasta, FORA do repositório, em vez de mundos/dist (os ensaios usam isto: uma
//                         queda no meio de um ensaio não deixa a Arena aberta na pasta que a hospedagem publicaria)
//   --funcoes=<pasta>     a pasta das funções, também fora do repositório (o padrão é mundos/.netlify/funcoes-arena)
//   --previa=<pasta>      monta a Arena numa pasta FORA do repositório, para a direção e o dono verem antes
//                         (não lê o portão: a prévia nunca vai ao site); pede --gravacao
//   --gravacao=<arquivo>  a gravação pública da prévia (já passada pela camada pública: mundos/ferramentas/camada-publica.mjs)
//   --origem=<endereço>   o endereço do site, para o cartão de compartilhar (na publicação: a variável URL da hospedagem)
//   --ao-vivo             na prévia e no ensaio: a página procura o sinal do ao vivo e a montagem leva a ponte
//                         (o padrão vem de mundos/publica.json; na hospedagem, só ele vale)
//   --capitulos=<pasta>   no ensaio com o portão aberto (--portao=<cópia>): os capítulos vêm dessa pasta, FORA do
//                         repositório, e não de mundos/capitulos/. Nunca vale na hospedagem.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const aqui = import.meta.dirname;
const raiz = path.resolve(aqui, '..');
const naHospedagem = process.env.NETLIFY === 'true';
const contexto = naHospedagem ? String(process.env.CONTEXT || '') : 'local';

const arg = (nome) => { const a = process.argv.find((x) => x.startsWith(`--${nome}=`)); return a ? a.slice(nome.length + 3) : null; };
const tem = (nome) => process.argv.includes(`--${nome}`);
const dentroDoRepo = (p) => p === raiz || p.startsWith(raiz + path.sep) || raiz.startsWith(p + path.sep);
const erro = (msg) => { console.error(`[mundos] ERRO: ${msg}`); process.exit(1); };

// Na hospedagem, nenhum argumento muda o que sai: o comando de verdade não tem argumento nenhum.
if (naHospedagem && process.argv.slice(2).length) erro('na hospedagem, a montagem roda sem argumento (o comando do netlify.toml é "node build.mjs").');

// A pasta de saída e a das funções: mundos/dist e mundos/.netlify/funcoes-arena, ou pastas fora do repositório.
const foraDoRepo = (nome) => {
  const p = path.resolve(arg(nome));
  if (dentroDoRepo(p)) erro(`--${nome} vai para uma pasta fora do repositório.`);
  return p;
};
const out = arg('saida') ? foraDoRepo('saida') : path.join(aqui, 'dist');
const funcoes = arg('funcoes') ? foraDoRepo('funcoes') : path.join(aqui, '.netlify', 'funcoes-arena'); // o netlify.toml aponta [functions] para cá
// Uma pasta fora do repositório só é apagada se for de uma montagem anterior (tem a marca): um erro de digitação em
// --saida ou --funcoes nunca apaga uma pasta de outra coisa.
const MARCA_LOCAL = '.montagem-arena';
for (const [nome, p] of [['saida', out], ['funcoes', funcoes]]) {
  if (!arg(nome) || !fs.existsSync(p)) continue;
  if (!fs.statSync(p).isDirectory() || (fs.readdirSync(p).length && !fs.existsSync(path.join(p, MARCA_LOCAL)))) erro(`--${nome}: a pasta já tem arquivos que não são de uma montagem; escolha uma pasta vazia.`);
}
const marcarLocal = () => { for (const [nome, p] of [['saida', out], ['funcoes', funcoes]]) if (arg(nome) && fs.existsSync(p)) fs.writeFileSync(path.join(p, MARCA_LOCAL), 'montagem local da página pública (ensaio): nunca publicar esta pasta\n'); };
const previa = arg('previa');
// Os nomes reais da pasta local (só nesta máquina; na hospedagem a pasta não existe): a guarda procura cada um no que
// sai. Lidos só quando a Arena é montada: a montagem fechada (a do botão de emergência) não depende deste módulo.
const lerNomes = async () => (naHospedagem ? [] : (await import('./ferramentas/nomes-reais.mjs')).nomesReais(raiz));

// ---------- a prévia: fora do repositório, sem portão, nunca no site ----------
if (previa) {
  const { montarArena } = await import('./montagem/arena.mjs');
  const destino = path.resolve(previa);
  if (dentroDoRepo(destino)) erro('a prévia vai para uma pasta fora do repositório (o repositório é público).');
  if (fs.existsSync(destino) && fs.readdirSync(destino).length && !fs.existsSync(path.join(destino, '.previa-arena'))) {
    erro('a pasta da prévia já tem arquivos que não são de uma prévia; escolha uma pasta vazia.');
  }
  const arqG = arg('gravacao');
  if (!arqG) erro('a prévia pede --gravacao=<a gravação pública>.');
  const cfg = JSON.parse(fs.readFileSync(path.join(aqui, 'publica.json'), 'utf8'));
  try {
    const bruto = fs.readFileSync(path.resolve(arqG));
    const rel = await montarArena({
      raiz, saida: destino, gravacao: JSON.parse(bruto.toString('utf8')),
      versao: `previa-${versaoLocal()}`, origem: arg('origem') || 'http://127.0.0.1:4180', funcoes: null,
      aoVivo: tem('ao-vivo') || cfg.aoVivo === true, contexto: 'previa', nomes: await lerNomes(),
    });
    // o resumo da gravação que a prévia mostra: o capítulo que for ao git tem de ser este mesmo (os critérios conferem)
    rel.gravacaoSha256 = sha256(bruto);
    fs.writeFileSync(path.join(destino, '.previa-arena'), 'prévia local da página pública: nunca publicar esta pasta\n');
    fs.writeFileSync(path.join(path.dirname(destino), `${path.basename(destino)}-relatorio.json`), JSON.stringify(rel, null, 1) + '\n');
    resumo('prévia', destino, rel);
    process.exit(0);
  } catch (e) {
    fs.rmSync(destino, { recursive: true, force: true });
    erro(`na prévia: ${e.message}`);
  }
}

// ---------- a publicação ----------
const arquivoPortao = arg('portao') ? path.resolve(arg('portao')) : path.join(aqui, 'portao.json');

// O netlify.toml inteiro, por lista do que pode (AR-PUBL-001): só estas seções, a publicação é "dist", as funções
// saem da pasta que só a montagem aberta preenche e não há função de borda. Sem isso, a hospedagem publicaria, mesmo
// com o portão fechado, uma pasta do git, um redirecionamento que busca conteúdo de outro endereço ou a ponte como
// está no git. Falhar aqui deixa no ar a publicação anterior.
{
  const problema = problemaDoToml(fs.readFileSync(path.join(aqui, 'netlify.toml'), 'utf8'));
  if (problema) erro(`mundos/netlify.toml: ${problema}. Nada foi montado.`);
  if (fs.existsSync(path.join(aqui, 'netlify', 'edge-functions'))) erro('mundos/netlify/edge-functions/ existe: a hospedagem publicaria funções de borda sem passar pelo portão. Nada foi montado.');
}

const fechado = (porque) => {
  fs.writeFileSync(path.join(out, 'index.html'), '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Em obras</title><body style="margin:0;background:#0d0f12"></body></html>\n');
  fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  marcarLocal();
  console.log(`[mundos] ${porque}: publicada só a página vazia`);
  process.exit(0);
};

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
// a pasta das funções: vazia, a não ser que a montagem aberta ponha a ponte nela (nenhuma função velha sobra)
fs.rmSync(funcoes, { recursive: true, force: true });
fs.mkdirSync(funcoes, { recursive: true });

// Fora da produção, na hospedagem: a página vazia, sempre (a prévia de PR, a publicação de ramo e o rascunho saem num
// endereço sem senha, e um PR pode vir de um ramo com o portão aberto; o portão só vale para a produção).
if (naHospedagem && contexto !== 'production') fechado(`contexto "${contexto.replace(/[^a-z0-9-]/gi, '').slice(0, 30) || 'desconhecido'}" da hospedagem (não é a produção)`);

// Portão: quem abre é o dono do produto, depois de ver e aprovar.
const portao = JSON.parse(fs.readFileSync(arquivoPortao, 'utf8'));
if (portao.aberto !== true) fechado('portão fechado');

// Portão aberto: a Arena, com o capítulo aprovado. Qualquer erro apaga tudo e a publicação anterior fica no ar.
const parar = (msg) => {
  fs.rmSync(out, { recursive: true, force: true });
  fs.rmSync(funcoes, { recursive: true, force: true });
  fs.mkdirSync(funcoes, { recursive: true });
  console.error(`[mundos] ERRO: ${msg}`);
  console.error('[mundos] Nada foi montado; a publicação anterior continua no ar.');
  process.exit(1);
};
try {
  const cfg = JSON.parse(fs.readFileSync(path.join(aqui, 'publica.json'), 'utf8'));
  let pastaCap = path.join(aqui, 'capitulos');
  if (arg('capitulos')) {
    // só no ensaio: uma pasta de capítulos fora do repositório (um capítulo de ensaio nunca entra no git)
    const p = path.resolve(arg('capitulos'));
    if (naHospedagem || dentroDoRepo(p)) parar('--capitulos só vale no ensaio, numa pasta fora do repositório.');
    pastaCap = p;
  }
  // O capítulo é o que o commit de abrir nomeia, com o resumo do arquivo que o dono aprovou: outro arquivo, ou o mesmo
  // arquivo mudado depois, não sai (um arquivo na pasta não é aprovação).
  const cap = portao.capitulo;
  if (!cap || typeof cap !== 'object' || typeof cap.arquivo !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,60}\.json$/.test(cap.arquivo) || typeof cap.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(cap.sha256)) {
    parar('o portão está aberto, mas não diz qual capítulo o dono aprovou ("capitulo": { "arquivo": "<AAAA-MM-DD>.json", "sha256": "<resumo do arquivo>" }), ou não há capítulo aprovado em mundos/capitulos/.');
  }
  const arqCap = path.join(pastaCap, cap.arquivo);
  if (!fs.existsSync(arqCap)) parar(`o portão nomeia o capítulo ${cap.arquivo}, que não existe: não há capítulo aprovado em mundos/capitulos/.`);
  const brutoCap = fs.readFileSync(arqCap);
  if (sha256(brutoCap) !== cap.sha256) parar(`o capítulo ${cap.arquivo} não é o que o dono aprovou (o resumo do arquivo não bate com o do portão).`);
  // o ao vivo (a ponte e o botão): o que mundos/publica.json diz; --ao-vivo só no ensaio, nunca na hospedagem
  const aoVivo = cfg.aoVivo === true || (tem('ao-vivo') && !naHospedagem);
  if (naHospedagem) {
    // na hospedagem: as dependências (o three e as fontes; com o ao vivo, também o cliente do armazenamento da ponte)
    execFileSync('npm', ['--prefix', raiz, 'ci', aoVivo ? '--include=dev' : '--omit=dev', '--no-audit', '--no-fund'], { stdio: 'inherit' });
  }
  const { montarArena } = await import('./montagem/arena.mjs');
  const rel = await montarArena({
    raiz, saida: out, gravacao: JSON.parse(brutoCap.toString('utf8')),
    versao: (process.env.COMMIT_REF || versaoLocal()).slice(0, 12),
    origem: process.env.URL || arg('origem') || 'http://127.0.0.1:4180',
    funcoes: aoVivo ? funcoes : null,
    aoVivo,
    contexto: naHospedagem ? contexto : 'ensaio',
    nomes: await lerNomes(),
  });
  marcarLocal();
  resumo(`portão aberto, capítulo ${cap.arquivo}`, out, rel);
} catch (e) {
  parar(e.message);
}

function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }

function versaoLocal() {
  try { return execFileSync('git', ['rev-parse', '--short=12', 'HEAD'], { cwd: raiz, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return 'local'; }
}

/** O netlify.toml por lista do que pode. Devolve o problema, ou null. Exportado para o ensaio pela própria leitura do arquivo. */
function problemaDoToml(toml) {
  const SECOES = new Set(['[build]', '[build.environment]', '[functions]', '[[headers]]', '[headers.values]']);
  const linhas = toml.split('\n').map((l) => l.replace(/\s+#.*$/, '').replace(/^\s*#.*$/, '').trim()).filter(Boolean);
  let secao = '';
  const chaves = {};
  for (const l of linhas) {
    if (l.startsWith('[')) {
      if (!SECOES.has(l)) return `seção que a montagem não conhece (${l.slice(0, 40)}): redirecionamento, função de borda e plugin ficam fora`;
      secao = l;
      continue;
    }
    const m = /^([A-Za-z0-9_-]+)\s*=\s*(.*)$/.exec(l);
    if (!m) return 'linha que não é chave = valor';
    if (!secao) return `chave fora de seção (${m[1].slice(0, 30)})`;
    (chaves[secao] ||= {})[m[1]] = m[2];
  }
  const b = chaves['[build]'] || {};
  if (b.publish !== '"dist"') return '[build] publish tem de ser "dist" (a pasta que só esta montagem escreve)';
  if (b.command !== '"node build.mjs"') return '[build] command tem de ser "node build.mjs"';
  if (Object.keys(b).some((k) => !['publish', 'command', 'ignore'].includes(k))) return '[build] com chave que a montagem não conhece';
  const f = chaves['[functions]'] || {};
  if (f.directory !== '".netlify/funcoes-arena"' || Object.keys(f).length !== 1) return '[functions] tem de ter só directory = ".netlify/funcoes-arena" (a pasta que só a montagem aberta preenche)';
  return null;
}

function resumo(oque, onde, rel) {
  console.log(`[mundos] ${oque}: ${rel.arquivos.length} arquivos, ${(rel.bytes / 1048576).toFixed(2)} MB em ${path.relative(raiz, onde) || onde}`);
  console.log(`[mundos] ${rel.modulos.length} módulos, ${rel.ativos.length} modelos e texturas; gravação de ${rel.data}`);
  console.log(`[mundos] ${rel.modulosSemComentario} módulos sem comentário e conferidos; ${rel.nomesConferidos} nomes reais procurados${rel.nomesConferidos ? '' : ' (sem a pasta local)'}`);
  for (const f of rel.fora) console.log(`[mundos] fora: ${f.url} (${f.por})`);
  for (const t of rel.trocas) console.log(`[mundos] troca: ${t.de} → ${t.para}`);
  for (const a of rel.avisos) console.log(`[mundos] aviso: ${a}`);
}
