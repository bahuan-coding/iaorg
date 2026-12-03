// O ensaio da montagem pública nas duas posições do portão, sem tocar em mundos/portao.json nem em nada do
// repositório (AR-PUBL-001, 006, 009, 027, a guarda de AR-PRIV-004 e os achados A1, A2, A4, A6, A9, B1 e B4 da
// auditoria de 03/12/2026). Tudo roda numa CÓPIA DE ENSAIO, numa pasta temporária: mundos/ copiado, public/ e
// node_modules/ ligados por atalho (só public/arena/elenco e public/arena/som copiados, para as iscas). Roda o
// mundos/build.mjs de verdade, como a hospedagem roda, e confere:
//   1. portão fechado (o arquivo de verdade): saem a página vazia e o robots.txt, byte a byte, e nenhuma função;
//   2. portão aberto na cópia, na hospedagem: prévia de PR, rascunho de ramo e contexto nenhum saem com a página vazia
//      (A1); só a produção monta a Arena (e só ela leva a ponte, com o contexto no nome da loja);
//   3. portão aberto sem capítulo, e com o capítulo de outro resumo (A6): a montagem falha;
//   4. iscas no lugar do capítulo, inclusive nome em valor de código (A4): a montagem falha em todas;
//   5. netlify.toml com o que a lista não conhece (B1) e arquivo da pasta do elenco que a página não usa nem a lista
//      explica (A9): a montagem falha;
//   6. aberto com a camada pública: sai a Arena, só com o que a página usa, sem um byte de comentário (A2) e com os
//      nomes reais da pasta local procurados em cada arquivo;
//   7. a guarda, com iscas plantadas numa montagem pronta (comentário e nome real inclusos): acha cada uma;
//   8. aberto com o ao vivo: a ponte sai na pasta de funções com a trava aberta, o endereço e o contexto;
//   9. a leitura dos módulos (worker, worklet…);
//  10. o repositório de verdade não foi tocado (mundos/dist e mundos/.netlify como estavam: B4).
//
//   node mundos/ferramentas/ensaio-montagem.mjs [--gravacao=<camada pública, fora do repositório>] [--relatorio=<arquivo>]
//       [--como-se-o-elenco-consertou]   na cópia de ensaio, troca o localStorage de public/arena/som/index.js por
//                                        memória (o conserto pedido à equipe do elenco); o relatório diz que foi
//                                        simulado, e os critérios não aceitam relatório com simulação.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { camadaPublica } from '../montagem/gravacao.mjs';
import { problemasDaMontagem, listar } from '../montagem/guarda.mjs';
import { lerModulo, varrer } from '../montagem/ler-js.mjs';
import { nomesReais } from './nomes-reais.mjs';
import { codigoMedido } from './resumo-do-codigo.mjs';

const raiz = path.resolve(import.meta.dirname, '..', '..');
const arg = (n) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : null; };
const tem = (n) => process.argv.includes(`--${n}`);
const dentroDoRepo = (p) => p === raiz || p.startsWith(raiz + path.sep);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-ensaio-montagem-'));
if (dentroDoRepo(tmp)) { console.error('a pasta temporária caiu dentro do repositório'); process.exit(2); }
fs.chmodSync(tmp, 0o700);
// a página vazia de sempre (commit d482349): os resumos dos dois arquivos
const VAZIA = { 'index.html': 'e0ae6c2f0ef4f61f086dc3ed90db6f31e6ba5393200edee9dd1c6f01558e713c', 'robots.txt': '331ea9090db0c9f6f597bd9840fd5b171830f6e0b3ba1cb24dfa91f0c95aedc1' };
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const arquivos = (d) => (fs.existsSync(d) ? listar(d).map((f) => f.rel).filter((n) => n !== '.montagem-arena').sort() : []);
const vazia = (d) => { const f = arquivos(d); return f.join() === 'index.html,robots.txt' && f.every((n) => sha(path.join(d, n)) === VAZIA[n]); };

// o retrato do repositório de verdade antes do ensaio (mundos/dist e mundos/.netlify): no fim, tem de ser o mesmo
const retratoDoRepo = () => ['mundos/dist', 'mundos/.netlify'].map((p) => {
  const d = path.join(raiz, p);
  return fs.existsSync(d) ? listar(d).map((f) => `${p}/${f.rel}:${sha(path.join(d, f.rel))}`).sort().join('|') : `${p}:ausente`;
}).join('#');
const antes = retratoDoRepo();

// ---------- a cópia de ensaio ----------
const copia = path.join(tmp, 'repo');
fs.mkdirSync(copia);
fs.cpSync(path.join(raiz, 'mundos'), path.join(copia, 'mundos'), { recursive: true, filter: (f) => !/[\\/](dist|\.netlify|node_modules|capitulos)$/.test(f) });
fs.mkdirSync(path.join(copia, 'mundos', 'capitulos'));
for (const n of ['node_modules', 'package.json', 'package-lock.json']) fs.symlinkSync(path.join(raiz, n), path.join(copia, n));
fs.mkdirSync(path.join(copia, 'public', 'arena'), { recursive: true });
for (const n of fs.readdirSync(path.join(raiz, 'public'))) if (n !== 'arena') fs.symlinkSync(path.join(raiz, 'public', n), path.join(copia, 'public', n));
for (const n of fs.readdirSync(path.join(raiz, 'public', 'arena'))) {
  const de = path.join(raiz, 'public', 'arena', n);
  if (n === 'elenco' || n === 'som') fs.cpSync(de, path.join(copia, 'public', 'arena', n), { recursive: true });
  else fs.symlinkSync(de, path.join(copia, 'public', 'arena', n));
}
const simulado = [];
if (tem('como-se-o-elenco-consertou')) {
  const p = path.join(copia, 'public', 'arena', 'som', 'index.js');
  const src = fs.readFileSync(p, 'utf8');
  const novo = src.replace(/const lerEscolha = \(\) => \{[^\n]*\n/, 'let escolhaNaMemoria = null;\nconst lerEscolha = () => escolhaNaMemoria;\n')
    .replace(/const guardarEscolha = \(v\) => \{[^\n]*\n/, 'const guardarEscolha = (v) => { escolhaNaMemoria = v; };\n');
  if (novo !== src && !/localStorage/.test(novo)) { fs.writeFileSync(p, novo); simulado.push('public/arena/som/index.js: a escolha do som fica na memória, sem localStorage (o conserto pedido à equipe do elenco)'); }
}
const M = path.join(copia, 'mundos');
const dist = path.join(M, 'dist');
const funcoes = path.join(M, '.netlify', 'funcoes-arena');
const portaoDeVerdade = fs.readFileSync(path.join(raiz, 'mundos', 'portao.json'), 'utf8');
const tomlDeVerdade = fs.readFileSync(path.join(M, 'netlify.toml'), 'utf8');
const publicaDeVerdade = fs.readFileSync(path.join(M, 'publica.json'), 'utf8');

const nomes = nomesReais(raiz);
let falhas = 0;
const rel = { quando: new Date().toISOString(), codigo: codigoMedido(raiz, 'pagina'), codigoEnsaio: codigoMedido(raiz, 'ensaio'), nomesConferidos: nomes.length, simulado,
  instalacao: 'na cópia de ensaio, o "npm ci" da hospedagem é um comando vazio: as dependências vêm do node_modules desta máquina, por atalho', passos: [] };
const passo = (nome, ok, prova = {}) => { console.log(`${ok ? 'OK    ' : 'FALHOU'} ${nome}`); if (!ok) falhas++; rel.passos.push({ nome, ok, ...prova }); };
// a montagem local (como na máquina) ou a da hospedagem (NETLIFY=true, sem argumento, o CONTEXT dado)
const montar = (...args) => { const t0 = Date.now(); const r = spawnSync(process.execPath, [path.join(M, 'build.mjs'), ...args], { cwd: copia, encoding: 'utf8', env: { ...process.env, NETLIFY: '' } }); return { codigo: r.status, saida: `${r.stdout}${r.stderr}`.trim(), ms: Date.now() - t0 }; };
// Na hospedagem, o build.mjs roda "npm ci" na raiz. Na cópia de ensaio, o node_modules é um atalho para o desta
// máquina: o "npm" da hospedagem vira um comando vazio (numa pasta temporária, à frente no PATH), e nada é instalado.
const binVazio = path.join(tmp, 'bin');
fs.mkdirSync(binVazio);
fs.writeFileSync(path.join(binVazio, 'npm'), '#!/bin/sh\nexit 0\n', { mode: 0o755 });
const hospedar = (contexto) => { const env = { ...process.env, NETLIFY: 'true', COMMIT_REF: 'ensaio000000', PATH: `${binVazio}${path.delimiter}${process.env.PATH}` }; if (contexto === undefined) delete env.CONTEXT; else env.CONTEXT = contexto; const r = spawnSync(process.execPath, ['build.mjs'], { cwd: M, encoding: 'utf8', env }); return { codigo: r.status, saida: `${r.stdout}${r.stderr}`.trim() }; };
const ultimaLinha = (s) => s.split('\n').find((l) => l.includes('ERRO'))?.slice(0, 220) || s.split('\n').at(-1)?.slice(0, 220);

// capítulos e portões de ensaio, fora do repositório
const capitulo = (nome, g) => { const d = path.join(tmp, nome); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'ensaio.json'), JSON.stringify(g)); return d; };
const portaoAberto = (nome, dir, resumo = null) => {
  const p = path.join(tmp, `portao-${nome}.json`);
  const cap = dir ? { arquivo: 'ensaio.json', sha256: resumo || sha(path.join(dir, 'ensaio.json')) } : undefined;
  fs.writeFileSync(p, JSON.stringify({ aberto: true, motivo: 'ensaio local da montagem aberta; nunca vai ao git', ...(cap ? { capitulo: cap } : {}) }));
  return p;
};
const abrir = (dir, ...extra) => montar(`--portao=${portaoAberto(path.basename(dir), dir)}`, `--capitulos=${dir}`, ...extra);
const arqPublica = arg('gravacao');
const interna = JSON.parse(fs.readFileSync(path.join(raiz, 'public/arena/local/nossa-partida/gravacao.json'), 'utf8'));
const publica = arqPublica ? JSON.parse(fs.readFileSync(path.resolve(arqPublica), 'utf8')) : camadaPublica(interna);
const dirPublica = capitulo('publica', publica);

try {
  // ---------- 1. fechado ----------
  fs.writeFileSync(path.join(M, 'portao.json'), portaoDeVerdade);
  let r = montar();
  const h0 = hospedar('production');
  passo('portão fechado (o mundos/portao.json de verdade): na máquina e na produção da hospedagem saem só a página vazia e o robots.txt, iguais aos de sempre, e nenhuma função',
    r.codigo === 0 && h0.codigo === 0 && vazia(dist) && arquivos(funcoes).length === 0, { ms: r.ms });

  // ---------- 2. aberto na cópia, na hospedagem: só a produção monta (A1) ----------
  fs.copyFileSync(path.join(dirPublica, 'ensaio.json'), path.join(M, 'capitulos', 'ensaio.json'));
  fs.writeFileSync(path.join(M, 'portao.json'), JSON.stringify({ aberto: true, motivo: 'ensaio', capitulo: { arquivo: 'ensaio.json', sha256: sha(path.join(dirPublica, 'ensaio.json')) } }, null, 2));
  const contextos = {};
  for (const c of ['deploy-preview', 'branch-deploy', 'dev', '', undefined]) {
    const x = hospedar(c);
    contextos[c === undefined ? '(sem CONTEXT)' : c || '(vazio)'] = { codigo: x.codigo, vazia: vazia(dist), funcoes: arquivos(funcoes).length };
  }
  passo('portão aberto na cópia, na hospedagem: prévia de PR, rascunho de ramo, "dev" e contexto vazio ou ausente saem com a página vazia e nenhuma função',
    Object.values(contextos).every((x) => x.codigo === 0 && x.vazia && x.funcoes === 0), { contextos });
  const hp = hospedar('production');
  const prodArena = hp.codigo === 0 && arquivos(dist).includes('index.html') && !vazia(dist);
  passo('portão aberto na cópia, na produção da hospedagem: monta a Arena (sem argumento, com o capítulo pelo resumo)', prodArena, { codigo: hp.codigo, motivo: hp.codigo ? ultimaLinha(hp.saida) : undefined });
  // o ao vivo ligado na publica.json da cópia: só a produção leva a ponte, com o contexto no nome da loja
  fs.writeFileSync(path.join(M, 'publica.json'), JSON.stringify({ ...JSON.parse(publicaDeVerdade), aoVivo: true }, null, 2));
  const hpv = hospedar('production');
  const fnProd = fs.existsSync(path.join(funcoes, 'ponte.mjs')) ? fs.readFileSync(path.join(funcoes, 'ponte.mjs'), 'utf8') : '';
  const hpr = hospedar('deploy-preview');
  passo('com o ao vivo ligado: a produção leva a ponte com CONTEXTO "production"; a prévia de PR, nenhuma função',
    hpv.codigo === 0 && fnProd.includes('const CONTEXTO_DA_MONTAGEM = "production";') && hpr.codigo === 0 && vazia(dist) && arquivos(funcoes).length === 0,
    { producao: hpv.codigo ? ultimaLinha(hpv.saida) : 'ok', previa: hpr.codigo });
  fs.writeFileSync(path.join(M, 'publica.json'), publicaDeVerdade);
  fs.writeFileSync(path.join(M, 'portao.json'), portaoDeVerdade);
  fs.rmSync(path.join(M, 'capitulos', 'ensaio.json'));

  // ---------- 3. aberto sem capítulo e com o capítulo de outro resumo (A6) ----------
  r = montar(`--portao=${portaoAberto('sem', null)}`, `--capitulos=${path.join(tmp, 'sem-capitulo')}`);
  passo('portão aberto sem capítulo aprovado: a montagem falha e não sai mundo.html nem worlds/',
    r.codigo === 1 && !fs.existsSync(path.join(dist, 'mundo.html')) && !fs.existsSync(path.join(dist, 'worlds')) && arquivos(dist).length === 0 && /capítulo/.test(r.saida),
    { codigo: r.codigo, saida: r.saida.split('\n').slice(-2) });
  r = montar(`--portao=${portaoAberto('outro-resumo', dirPublica, 'f'.repeat(64))}`, `--capitulos=${dirPublica}`);
  passo('portão aberto com o capítulo de outro resumo (o arquivo trocado depois do OK do dono): a montagem falha e não deixa nada',
    r.codigo === 1 && arquivos(dist).length === 0 && /resumo|sha256/.test(r.saida), { motivo: ultimaLinha(r.saida) });

  // ---------- 4. iscas no lugar do capítulo ----------
  const clone = () => JSON.parse(JSON.stringify(publica));
  const comEv = (g) => g.envelopes.find((x) => x.ev && typeof x.ev === 'object');
  const iscas = {
    'a gravação interna inteira (nomes, papéis, marca)': interna,
    'nome de gente num herói': (() => { const g = clone(); g.config.herois[0].nome = 'Isca Nome'; return g; })(),
    'hash de commit num ref': (() => { const g = clone(); const e = g.envelopes.find((x) => x.ev?.commit); e.ev.commit.ref = 'a1b2c3d4e5f6a7b'; return g; })(),
    'texto de pedido num envelope': (() => { const g = clone(); comEv(g).ev.texto = 'isca de texto'; return g; })(),
    'gravação simulada': (() => { const g = clone(); g.simulacao = true; g.config.simulacao = true; return g; })(),
    'fração da janela de uso (só a faixa sai)': (() => { const g = clone(); const e = g.envelopes.find((x) => x.ev?.tipo === 'energia'); e.ev.janela = 0.42; return g; })(),
    'caminho de arquivo num campo de código': (() => { const g = clone(); g.envelopes[1].projeto = '/home/isca/arquivo'; return g; })(),
    // A4: nome de gente ou de empresa em valor de código (letras, hífen e número: a regra antiga deixava passar)
    'nome de empresa no projeto do envelope': (() => { const g = clone(); g.envelopes[1].projeto = 'cofre-sigiloso'; return g; })(),
    'nome de empresa na lista de projetos': (() => { const g = clone(); g.config.projetos = ['empresa-sigilosa']; return g; })(),
    'nome de gente na equipe do evento': (() => { const g = clone(); comEv(g).ev.equipe = 'canarina-3'; return g; })(),
    'nome de gente no modelo do evento': (() => { const g = clone(); comEv(g).ev.modelo = 'canarina'; return g; })(),
    'texto no lugar do agente (verdadeiro ou falso)': (() => { const g = clone(); g.config.herois[0].agente = 'canarina'; return g; })(),
  };
  const resultadoIscas = {};
  for (const [nome, g] of Object.entries(iscas)) {
    const x = abrir(capitulo(`isca-${Object.keys(resultadoIscas).length}`, g));
    resultadoIscas[nome] = { codigo: x.codigo, vazio: arquivos(dist).length === 0, motivo: ultimaLinha(x.saida) };
  }
  passo(`portão aberto com ${Object.keys(iscas).length} iscas no lugar do capítulo (nome em valor de código incluso): a montagem falha em todas e não deixa nada`,
    Object.values(resultadoIscas).every((x) => x.codigo === 1 && x.vazio), { iscas: resultadoIscas });

  // ---------- 5. o netlify.toml (B1) e o arquivo que ninguém explica (A9) ----------
  const tomlIscas = {
    'um redirecionamento': `${tomlDeVerdade}\n[[redirects]]\n  from = "/x"\n  to = "https://exemplo.example/"\n`,
    'um comando só para as prévias': `${tomlDeVerdade}\n[context.deploy-preview]\n  command = "cp -r ../public dist"\n`,
    'outra pasta publicada': tomlDeVerdade.replace(/publish\s*=\s*"dist"/, 'publish = "../public"'),
    'um plugin': `${tomlDeVerdade}\n[[plugins]]\n  package = "isca"\n`,
  };
  const resultadoToml = {};
  for (const [nome, t] of Object.entries(tomlIscas)) {
    fs.writeFileSync(path.join(M, 'netlify.toml'), t);
    const x = montar();
    resultadoToml[nome] = { codigo: x.codigo, motivo: ultimaLinha(x.saida) };
  }
  fs.writeFileSync(path.join(M, 'netlify.toml'), tomlDeVerdade);
  passo(`netlify.toml com o que a lista não conhece (${Object.keys(tomlIscas).length} iscas): a montagem falha, mesmo com o portão fechado`,
    Object.values(resultadoToml).every((x) => x.codigo === 1), { iscas: resultadoToml });
  const isca = path.join(copia, 'public', 'arena', 'elenco', 'isca-nao-explicada.js');
  fs.writeFileSync(isca, 'export const ISCA = 1;\n');
  r = abrir(dirPublica);
  fs.rmSync(isca);
  passo('arquivo na pasta do elenco que a página não usa e que mundos/publica.json não explica: a montagem falha',
    r.codigo === 1 && /isca-nao-explicada/.test(r.saida), { motivo: ultimaLinha(r.saida) });

  // ---------- 6. aberto com a camada pública ----------
  r = abrir(dirPublica);
  const lista = fs.existsSync(dist) ? listar(dist).filter((f) => f.rel !== '.montagem-arena').sort((a, b) => a.rel.localeCompare(b.rel)) : [];
  const nomesSaida = lista.map((f) => f.rel);
  const proibidos = nomesSaida.filter((n) => /(^|\/)(docs?|local|worlds|testes?|tests?)\//i.test(n) || /(^|\/)(mundo|office|app|login|simulador|unidades|fonte-simulada|lab|git)(\.[0-9a-f]{10})?\.(html|js)$/i.test(n) || /\.(md|map|mjs|env)$/i.test(n));
  // comentário que sobrou fora do vendor (o three e as fontes saem como vieram, com a licença)
  let bytesDeComentario = 0;
  for (const f of lista) if (/\.(js|css)$/.test(f.rel) && !/^vendor\//.test(f.rel)) { const src = fs.readFileSync(path.join(dist, f.rel), 'utf8'); if (f.rel.endsWith('.js')) bytesDeComentario += varrer(src).comentarios.reduce((s, [a, b]) => s + (b - a), 0); else bytesDeComentario += (src.match(/\/\*[\s\S]*?\*\//g) || []).join('').length; }
  const guarda = r.codigo === 0 ? problemasDaMontagem(dist, { nomes }) : ['não montou'];
  const okArena = r.codigo === 0 && nomesSaida.includes('index.html') && proibidos.length === 0 && guarda.length === 0 && arquivos(funcoes).length === 0;
  passo(`portão aberto com a camada pública: sai a Arena, sem simulação, docs, testes, aplicativo logado nem pasta local, e a guarda procura ${nomes.length} nomes reais da pasta local em cada arquivo`,
    okArena, { codigo: r.codigo, motivo: r.codigo ? ultimaLinha(r.saida) : undefined, proibidos, guarda: guarda.slice(0, 5), ms: r.ms });
  passo(`nenhum byte de comentário nos módulos e estilos que saem, fora do vendor (${bytesDeComentario} bytes)`, r.codigo === 0 && bytesDeComentario === 0);
  if (r.codigo === 0) {
    rel.montagemAberta = { arquivos: lista.map((f) => ({ arquivo: f.rel, bytes: f.bytes })), total: lista.reduce((s, f) => s + f.bytes, 0) };
    const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
    const priv = fs.readFileSync(path.join(dist, 'privacidade.html'), 'utf8');
    passo('sem o ao vivo, a página de privacidade não fala do ao vivo (não promete o que não está no ar) e não leva comentário de quem escreve',
      !/No ao vivo/.test(priv) && !priv.includes('data-so-ao-vivo') && !priv.includes('<!--') && !fs.readFileSync(path.join(dist, 'sobre.html'), 'utf8').includes('<!--'));
    passo('a página montada diz que é reprise e de quando, tem a política de conteúdo e o "não indexar"',
      /REPRISE · \d{2}\/\d{2}/.test(html.replace(/<[^>]+>/g, '')) && html.includes('Content-Security-Policy') && html.includes("default-src 'none'") && html.includes('noindex, nofollow') && !/SIMULAÇÃO/.test(html),
      { selo: /REPRISE · [^\n]*?\d{4}/.exec(html.replace(/<[^>]+>/g, ''))?.[0] });

    // ---------- 7. a guarda, com iscas plantadas numa cópia da montagem pronta ----------
    const comIscas = path.join(tmp, 'montagem-com-iscas');
    fs.cpSync(dist, comIscas, { recursive: true });
    const plantar = { 'arena/local/nossa-partida/elenco-real.json': '{}', 'docs/arena/LEIA.md': '# isca', 'arena/simulador.js': '//', 'mundo.html': '<p>', 'worlds/arena.js': '//',
      'arena/isca-email.js': 'const x = "isca@exemplo.example";', 'arena/isca-caminho.js': 'const c = "/home/isca/projeto/x";', 'arena/isca-mapa.js': '//# sourceMappingURL=x.map',
      'arena/capitulo-interno.json': '{"camada":"interna"}', 'arena/isca.test.js': '//', '.env': 'X=1',
      'arena/elenco/guardar.js': 'try { localStorage.setItem("som", "0"); } catch {}', 'arena/elenco/avisar.js': 'navigator.sendBeacon("/x", "1");',
      'arena/isca-comentario.js': 'export const a = 1; // uma fala de quem escreveu o código\n', 'arena/isca-comentario.css': '/* nota de quem escreveu */ .a { color: red; }\n',
      'isca-comentario.html': '<!doctype html><p>a</p><!-- nota de quem escreveu -->\n' };
    // um nome real da pasta local, num valor de código (o valor nunca é impresso: a guarda diz só o arquivo e a categoria)
    if (nomes.length) plantar['arena/isca-nome-real.js'] = `export const quem = ${JSON.stringify(nomes[0].valor)};\n`;
    for (const [p, c] of Object.entries(plantar)) { fs.mkdirSync(path.dirname(path.join(comIscas, p)), { recursive: true }); fs.writeFileSync(path.join(comIscas, p), c); }
    const achados = problemasDaMontagem(comIscas, { nomes });
    const pegou = Object.keys(plantar).filter((p) => achados.some((a) => a.startsWith(`${p}:`)));
    passo(`a guarda acha as ${Object.keys(plantar).length} iscas plantadas numa montagem pronta, comentário e nome real inclusos (${pegou.length} achadas)`,
      pegou.length === Object.keys(plantar).length && nomes.length > 0, { faltaram: Object.keys(plantar).filter((p) => !pegou.includes(p)), achados: achados.length });

    // ---------- 8. aberto com o ao vivo: a ponte na pasta de funções ----------
    r = abrir(dirPublica, '--ao-vivo');
    const fn = path.join(funcoes, 'ponte.mjs');
    const src = fs.existsSync(fn) ? fs.readFileSync(fn, 'utf8') : '';
    const chk = spawnSync(process.execPath, ['--check', fn], { encoding: 'utf8' });
    const htmlAv = fs.existsSync(path.join(dist, 'index.html')) ? fs.readFileSync(path.join(dist, 'index.html'), 'utf8') : '';
    const partes = { montou: r.codigo === 0, soAPonte: arquivos(funcoes).join() === 'ponte.mjs', trava: src.includes('const PORTAO_ABERTO_NA_MONTAGEM = true;'), endereco: src.includes('const SLUGS_DA_MONTAGEM = ["arena"];'),
      contexto: src.includes('const CONTEXTO_DA_MONTAGEM = "ensaio";'), semComentario: varrer(src).comentarios.length === 0, sintaxe: chk.status === 0, paginaProcura: htmlAv.includes('data-ao-vivo="1"') };
    passo('portão aberto com o ao vivo, na máquina: só a ponte na pasta de funções, com a trava aberta, o endereço "arena", o contexto "ensaio" (desligada: só a produção liga) e sem comentário; a página procura o sinal',
      Object.values(partes).every(Boolean), { partes });
    const privAv = fs.existsSync(path.join(dist, 'privacidade.html')) ? fs.readFileSync(path.join(dist, 'privacidade.html'), 'utf8') : '';
    passo('com o ao vivo, a página de privacidade diz como o limite de aplausos trata o endereço', /No ao vivo/.test(privAv) && !privAv.includes('data-so-ao-vivo'));
  }

  // ---------- 9. a leitura dos módulos: o que carrega arquivo fora do import (worker, worklet) ----------
  const casos = {
    "new Worker('./w.js', { type: 'module' })": ['worker'],
    "new SharedWorker(u)": ['worker'],
    "self.importScripts('x.js')": ['importScripts'],
    "navigator.serviceWorker.register('/sw.js')": ['service worker'],
    "const u = new URL('./x.json', import.meta.url);": ['new URL(…, import.meta.url)'],
    "// new Worker('x.js') num comentário não conta\nconst a = 1;": [],
    "import { x } from './y.js'; const u = new URL(location.href);": [],
  };
  const errados = Object.entries(casos).filter(([s, esperado]) => lerModulo(s).porFora.join('|') !== esperado.join('|'));
  const wk = lerModulo("ctx.audioWorklet.addModule(new URL('./processador.js', import.meta.url))");
  passo(`a leitura dos módulos acha worker, importScripts, service worker e new URL(…, import.meta.url) (${Object.keys(casos).length} casos); o worklet de áudio é levado à parte, sem hash`,
    errados.length === 0 && wk.porFora.length === 0 && wk.worklets.join() === './processador.js', { errados: errados.map(([s]) => s) });
} finally {
  // ---------- 10. o repositório de verdade ficou como estava ----------
  passo('o repositório de verdade não foi tocado: mundos/dist e mundos/.netlify como estavam antes do ensaio', retratoDoRepo() === antes);
  fs.rmSync(tmp, { recursive: true, force: true });
}

const destino = arg('relatorio');
if (destino) {
  const d = path.resolve(destino);
  if (dentroDoRepo(d)) { console.error('o relatório fica fora do repositório'); process.exit(2); }
  fs.mkdirSync(path.dirname(d), { recursive: true });
  fs.writeFileSync(d, JSON.stringify(rel, null, 1) + '\n');
  console.log(`relatório em ${d}`);
}
if (simulado.length) console.log(`\nATENÇÃO: com simulação na cópia de ensaio (${simulado.length}); os critérios não aceitam este relatório.`);
console.log(falhas ? `\n${falhas} passo(s) falharam` : '\nEnsaio da montagem: tudo certo');
process.exit(falhas ? 1 : 0);
