// A montagem da página pública com o portão aberto (AR-PUBL-006, AR-PUBL-009, AR-PUBL-027). Quem chama é
// mundos/build.mjs, e só com o portão aberto (o de verdade, por commit do dono, ou uma cópia num ensaio).
//
// O que ela faz, em ordem:
//  1. parte de public/arena.html e segue os imports do motor (estáticos, import() com texto fixo e import() com
//     modelo de texto, que vira "os .js da pasta"); o que está em mundos/publica.json, "fora", não entra;
//  2. troca a fonte simulada pela fonte pública (que só toca a gravação pública) e o laboratório por um módulo vazio,
//     pelo mapa de importação, sem mexer em nenhum arquivo da Arena;
//  3. leva só os modelos 3D, as texturas e as fontes que os módulos e a folha de estilo nomeiam;
//  4. põe o nome de cada módulo, folha e fonte com a marca do conteúdo (cache longo sem servir arquivo velho);
//  5. escreve a política de segurança de conteúdo, as páginas de texto, o cartão de compartilhar e o robots.txt;
//  6. passa a guarda (mundos/montagem/guarda.mjs). Qualquer erro: a pasta é apagada e a montagem falha.
// Os comentários do código são notas de quem escreve: ficam no git e não vão ao site. Todo módulo que não é do
// vendor sai sem comentário (ler-js.mjs, semComentarios), e cada um é conferido como JavaScript válido antes de sair;
// as folhas de estilo também saem sem comentário. A guarda reprova o que ainda tiver comentário.
// O import() com modelo de texto (`./${nome}.js`) leva só os nomes da lista que o próprio módulo declara (a lista
// que mundos/publica.json, "listasPorModelo", aponta). Arquivo da pasta que a página não usa e que não está em
// "fora", com o motivo, faz a montagem parar: nada entra no site sem alguém dizer por quê.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { lerModulo, urlsDoCss, semComentarios, cssSemComentarios, varrer } from './ler-js.mjs';
import { errosDaGravacaoPublica, dataDaGravacao } from './gravacao.mjs';
import { problemasDaMontagem, listar } from './guarda.mjs';

const EXT_ATIVO = /\.(gltf|glb|bin|png|jpe?g|webp|ktx2)$/i;
const marca = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10);
const comMarca = (url, m) => url.replace(/(\.[a-z0-9]+)$/i, `.${m}$1`);
const sha256b64 = (txt) => crypto.createHash('sha256').update(txt, 'utf8').digest('base64');
const escHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

class ErroDeMontagem extends Error {}
const falhar = (msg) => { throw new ErroDeMontagem(msg); };

/**
 * Monta a página pública em `saida`. Opções:
 *  raiz: a pasta do repositório; gravacao: o objeto da gravação pública (já lido); versao: o commit;
 *  origem: o endereço do site (para o cartão); funcoes: a pasta das funções (null: não escreve função);
 *  aoVivo: a página sabe tocar o ao vivo (o botão só aparece com isso e com sinal);
 *  contexto: o da publicação ("production" na hospedagem; "ensaio" ou "previa" nesta máquina). Vai para a ponte
 *  copiada: a ponte só liga em "production", e a loja dela leva o contexto no nome;
 *  nomes: os nomes reais da pasta local (mundos/ferramentas/nomes-reais.mjs), que a guarda procura em tudo o que sai.
 * Devolve o relatório: arquivos, tamanhos, o que ficou de fora e por quê.
 */
export async function montarArena({ raiz, saida, gravacao, versao = 'local', origem = 'http://127.0.0.1:4180', funcoes = null, aoVivo = false, contexto = 'local', nomes = [] }) {
  const aqui = path.join(raiz, 'mundos');
  // a montagem apaga a pasta de saída antes de escrever: só aceita mundos/dist ou uma pasta fora do repositório
  const R = path.resolve(raiz);
  const dentro = (a, b) => a === b || a.startsWith(b + path.sep);
  for (const [o, permitida] of [[saida, path.join(R, 'mundos', 'dist')], ...(funcoes ? [[funcoes, path.join(R, 'mundos', '.netlify', 'funcoes-arena')]] : [])]) {
    const S = path.resolve(o);
    if (dentro(R, S)) falhar(`a pasta ${o} contém o repositório: a montagem não apaga isso`);
    if (dentro(S, R) && S !== permitida) falhar(`dentro do repositório a montagem só escreve em ${path.relative(R, permitida)}`);
  }
  const cfg = JSON.parse(fs.readFileSync(path.join(aqui, 'publica.json'), 'utf8'));
  const fora = new Map(Object.entries(cfg.fora || {}));
  const trocas = new Map(Object.entries(cfg.trocas || {}));
  const listasPorModelo = new Map(Object.entries(cfg.listasPorModelo || {}));
  const pastasPorModelo = new Map(); // a pasta de cada import() por modelo -> { prefixo, depois, de }
  const relatorio = { modulos: [], ativos: [], fora: [], trocas: [], avisos: [] };

  // ---------- a gravação pública ----------
  const errosG = errosDaGravacaoPublica(gravacao);
  if (errosG.length) falhar(`a gravação não passa na regra da pública (${errosG.length} problemas; o primeiro: ${errosG[0]})`);

  // ---------- de endereço para arquivo ----------
  const arquivoDe = (url) => {
    if (!url.startsWith('/') || url.includes('..') || url.includes('\\') || /[?#]/.test(url)) falhar(`endereço inválido: ${url}`);
    if (/^\/arena\/local(\/|$)/.test(url)) falhar(`a página pede a pasta local (${url}): ela nunca vai a público`);
    if (url.startsWith('/vendor/three/')) return path.join(raiz, 'node_modules/three', url.slice('/vendor/three/'.length));
    const f = /^\/vendor\/fonts\/([a-z0-9-]+)\/(.+)$/.exec(url);
    if (f) return path.join(raiz, 'node_modules/@fontsource', f[1], 'files', f[2]);
    if (url.startsWith('/publica/')) return path.join(aqui, 'pagina', url.slice('/publica/'.length));
    return path.join(raiz, 'public', url.slice(1));
  };
  const existe = (p) => { try { return fs.statSync(p).isFile(); } catch { return false; } };

  // ---------- a página ----------
  const htmlOrig = fs.readFileSync(path.join(raiz, cfg.pagina), 'utf8');
  const mapaOrig = /<script type="importmap">([\s\S]*?)<\/script>/.exec(htmlOrig);
  if (!mapaOrig) falhar('a página da Arena não tem mapa de importação: a montagem não sabe ligar o three');
  const importsOrig = JSON.parse(mapaOrig[1]).imports || {};
  for (const k of Object.keys(importsOrig)) if (k !== 'three' && k !== 'three/addons/') falhar(`mapa de importação com uma entrada que a montagem não conhece: ${k}`);
  const entradaMod = /<script type="module" src="([^"]+)"><\/script>/.exec(htmlOrig);
  const folhas = [...htmlOrig.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map((m) => m[1]);
  if (!entradaMod) falhar('a página da Arena não tem o módulo de entrada');
  if ([...htmlOrig.matchAll(/<script\b/g)].length !== 2) falhar('a página da Arena tem um script que a montagem não conhece (esperava o mapa de importação e o módulo de entrada)');
  if (/\sstyle="/.test(htmlOrig.replace(/<!--[\s\S]*?-->/g, ''))) relatorio.avisos.push('a página tem atributo style: a política de conteúdo permite estilo em atributo (style-src-attr)');

  const resolver = (de, esp) => {
    if (esp === 'three') return '/vendor/three/build/three.module.min.js';
    if (esp.startsWith('three/addons/')) return '/vendor/three/examples/jsm/' + esp.slice('three/addons/'.length);
    if (/^[a-z]+:/i.test(esp)) falhar(`${de} pede um endereço de fora (${esp.slice(0, 40)}): a página pública não carrega nada de fora`);
    if (esp.startsWith('/')) return path.posix.normalize(esp);
    if (esp.startsWith('./') || esp.startsWith('../')) return path.posix.normalize(path.posix.join(path.posix.dirname(de), esp));
    falhar(`${de} pede "${esp}", que não é caminho nem está no mapa de importação`);
  };

  // ---------- os módulos: a partir da entrada, seguindo os imports ----------
  const modulos = new Map(); // url -> { arquivo, texto, textos, moldes }
  const fila = [{ url: entradaMod[1], de: cfg.pagina, como: 'entrada' }];
  const usadosPorTroca = new Set();
  const worklets = new Map(); // url -> texto: o grafo de cada worklet, que sai com o nome de sempre (sem a marca)
  const lerWorklet = (entrada, de) => {
    const filaW = [entrada];
    while (filaW.length) {
      const u = filaW.shift();
      if (worklets.has(u)) continue;
      if (fora.has(u)) falhar(`o worklet de ${de} pede ${u}, que está fora`);
      const a = arquivoDe(u);
      if (!existe(a)) falhar(`o worklet de ${de} pede ${u}, que não existe`);
      const t = fs.readFileSync(a, 'utf8');
      const l = lerModulo(t);
      // dentro do worklet o mapa de importação não vale: só import estático com caminho relativo
      if (l.porFora.length || l.worklets.length || l.dinamicos.length || l.dinamicosPorModelo.length) falhar(`${u}, no worklet de ${de}, carrega arquivo de um jeito que o worklet não leva (só import estático relativo)`);
      for (const e of l.estaticos) {
        if (!e.startsWith('./') && !e.startsWith('../')) falhar(`${u}, no worklet de ${de}, pede "${e}": dentro do worklet só caminho relativo`);
        filaW.push(path.posix.normalize(path.posix.join(path.posix.dirname(u), e)));
      }
      worklets.set(u, t);
    }
  };
  while (fila.length) {
    const { url, de, como } = fila.shift();
    if (modulos.has(url)) continue;
    if (fora.has(url)) {
      if (trocas.has(url)) usadosPorTroca.add(url);
      else if (como === 'import') falhar(`${de} pede ${url} por import estático, e ele está fora sem troca: a página pública quebraria`);
      if (!relatorio.fora.some((x) => x.url === url)) relatorio.fora.push({ url, por: fora.get(url), pedidoPor: de, como });
      continue;
    }
    const arq = arquivoDe(url);
    if (!existe(arq)) {
      // import() de um arquivo que não existe: a página pública já falharia; estático: falharia sempre
      falhar(`${de} pede ${url} (${como}), que não existe`);
    }
    const texto = fs.readFileSync(arq, 'utf8');
    const lido = lerModulo(texto);
    if (lido.porFora.length) falhar(`${url} carrega um arquivo por ${lido.porFora.join(' e ')}: a montagem ainda não sabe levar isso (o mapa de importação não vale dentro de worker nem de worklet). Ensine a montagem (mundos/montagem/arena.mjs) antes de publicar.`);
    modulos.set(url, { arquivo: arq, texto, textos: lido.textos, moldes: lido.moldes });
    for (const w of lido.worklets) lerWorklet(path.posix.normalize(path.posix.join(path.posix.dirname(url), w)), url);
    for (const e of lido.estaticos) fila.push({ url: resolver(url, e), de: url, como: 'import' });
    for (const e of lido.dinamicos) fila.push({ url: resolver(url, e), de: url, como: 'import()' });
    for (const { antes, depois } of lido.dinamicosPorModelo) {
      // import(`./${nome}.js`): só os nomes da lista literal que o módulo declara (publica.json, "listasPorModelo")
      if (!antes.startsWith('./') && !antes.startsWith('../') && !antes.startsWith('/')) falhar(`${url}: import() por modelo fora de uma pasta (${antes}…${depois})`);
      const dirUrl = resolver(url, antes.endsWith('/') ? antes + '_' : antes).replace(/\/[^/]*$/, '/');
      const prefixo = antes.endsWith('/') ? '' : antes.split('/').pop();
      const nomeLista = listasPorModelo.get(url);
      if (!nomeLista) falhar(`${url} tem import() por modelo (${antes}…${depois}) e mundos/publica.json não diz, em "listasPorModelo", qual lista do módulo dá os nomes`);
      const nomes = listaLiteral(varrer(texto).codigo, nomeLista);
      if (!nomes) falhar(`${url}: não achei a lista literal ${nomeLista} (const ${nomeLista} = ['…', …]) que dá os nomes do import() por modelo`);
      pastasPorModelo.set(dirUrl, { prefixo, depois, de: url });
      for (const nome of nomes) {
        const arquivo = `${prefixo}${nome}${depois}`;
        if (!existe(path.join(path.dirname(arquivoDe(dirUrl + '_')), arquivo))) falhar(`${url}: a lista ${nomeLista} nomeia ${arquivo}, que não existe`);
        fila.push({ url: dirUrl + arquivo, de: url, como: 'import() por modelo' });
      }
    }
  }
  for (const u of trocas.keys()) if (!usadosPorTroca.has(u)) relatorio.avisos.push(`a troca de ${u} não foi usada: a página não pede mais esse arquivo`);
  // a pasta de cada import() por modelo: arquivo que a página não usa e que não está em "fora" para a montagem
  for (const [dirUrl, { prefixo, depois, de }] of pastasPorModelo) {
    const dirArq = path.dirname(arquivoDe(dirUrl + '_'));
    const sem = fs.readdirSync(dirArq).sort().filter((n) => n.startsWith(prefixo) && n.endsWith(depois) && existe(path.join(dirArq, n)))
      .filter((n) => !modulos.has(dirUrl + n) && !fora.has(dirUrl + n));
    if (sem.length) falhar(`a pasta ${dirUrl} (do import() por modelo de ${de}) tem ${sem.length} arquivo(s) que a página não usa e que mundos/publica.json não põe em "fora" com o motivo: ${sem.slice(0, 5).join(', ')}`);
  }

  // ---------- os modelos 3D e as texturas que os módulos nomeiam ----------
  const textos = new Set();
  const moldes = [];
  for (const m of modulos.values()) { for (const t of m.textos) textos.add(t); moldes.push(...m.moldes); }
  const moldesRe = moldes.map((pedacos) => pedacos.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*'))
    .filter((re, i) => EXT_ATIVO.test(moldes[i].at(-1)) && moldes[i].join('').replace(EXT_ATIVO, '').replace(/[^A-Za-z0-9]/g, '').length >= 4)
    .map((re) => new RegExp(`(^|/)${re}$`));
  const ativos = new Map(); // url -> arquivo
  for (const { url: base, pasta } of cfg.ativos) {
    const dir = path.join(raiz, pasta);
    for (const f of listar(dir)) {
      if (!EXT_ATIVO.test(f.rel) || /\.bin$/i.test(f.rel)) continue; // os buffers entram pelo modelo que os usa
      const nome = f.rel.split('/').pop();
      if (textos.has(f.rel) || textos.has(nome) || moldesRe.some((re) => re.test(f.rel))) ativos.set(`${base}/${f.rel}`, f.p);
    }
  }
  // o que cada .gltf carrega junto (buffers e imagens, por caminho relativo)
  for (const [url, arq] of [...ativos]) {
    if (!/\.gltf$/i.test(arq)) continue;
    const g = JSON.parse(fs.readFileSync(arq, 'utf8'));
    for (const r of [...(g.buffers || []), ...(g.images || [])]) {
      if (!r?.uri || /^data:/i.test(r.uri)) continue;
      if (/^[a-z]+:/i.test(r.uri) || r.uri.includes('..')) falhar(`${url} aponta para fora da própria pasta`);
      const u2 = path.posix.join(path.posix.dirname(url), decodeURIComponent(r.uri));
      const a2 = path.join(path.dirname(arq), decodeURIComponent(r.uri));
      if (!existe(a2)) falhar(`${url} precisa de ${u2}, que não existe`);
      ativos.set(u2, a2);
    }
  }

  // ---------- as folhas de estilo e as fontes ----------
  const estilos = new Map(); // url -> { arquivo, texto, deps: [url] }
  for (const href of folhas) {
    const arq = arquivoDe(href);
    if (!existe(arq)) falhar(`a página pede ${href}, que não existe`);
    const css = cssSemComentarios(fs.readFileSync(arq, 'utf8'));
    const deps = urlsDoCss(css).map((u) => resolver(href, u));
    for (const d of deps) if (!existe(arquivoDe(d))) falhar(`${href} pede ${d}, que não existe`);
    estilos.set(href, { arquivo: arq, texto: css, deps });
  }

  // ---------- escrever, com a marca do conteúdo no nome ----------
  fs.rmSync(saida, { recursive: true, force: true });
  fs.mkdirSync(saida, { recursive: true });
  const escritos = new Map(); // url original -> url final
  const imutaveis = new Set();
  const escrever = (urlFinal, conteudo) => {
    const p = path.join(saida, urlFinal.slice(1));
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, conteudo);
  };
  const escreverComMarca = (urlOrig, conteudo, urlBase = urlOrig) => {
    const final = comMarca(urlBase, marca(conteudo));
    escrever(final, conteudo);
    escritos.set(urlOrig, final);
    imutaveis.add(final);
    return final;
  };
  // fontes primeiro (as folhas apontam para elas)
  const fontes = new Set();
  for (const e of estilos.values()) for (const d of e.deps) fontes.add(d);
  for (const u of fontes) escreverComMarca(u, fs.readFileSync(arquivoDe(u)));
  const folhasFinais = new Map();
  for (const [href, e] of estilos) {
    let css = e.texto;
    for (const d of e.deps) css = css.split(d).join(escritos.get(d));
    folhasFinais.set(href, escreverComMarca(href, Buffer.from(css)));
  }
  // os modelos 3D ficam com o nome de sempre (o motor os pede por um caminho escrito no código), com cache de um dia
  for (const [url, arq] of [...ativos].sort()) escrever(url, fs.readFileSync(arq));
  // os módulos (o three minificado e os da Arena) e as trocas; fora do vendor, sem comentário
  const semNota = (url, txt) => (url.startsWith('/vendor/') ? txt : semComentarios(txt));
  for (const [url, m] of modulos) escreverComMarca(url, Buffer.from(semNota(url, m.texto)));
  // o grafo de cada worklet: com o nome de sempre (o módulo o pede por new URL('./x.js', import.meta.url), e o mapa
  // de importação não vale lá dentro), sem comentário e com cache curto (o nome não muda quando o conteúdo muda)
  for (const [url, t] of worklets) escrever(url, Buffer.from(semComentarios(t)));
  relatorio.worklets = [...worklets.keys()].sort();
  // a fonte pública: o módulo que fica no lugar da fonte simulada, com a gravação dentro
  const modeloFonte = fs.readFileSync(path.join(aqui, 'pagina', 'fonte-publica.js'), 'utf8');
  if (!modeloFonte.includes('/*GRAVACAO*/null') || !modeloFonte.includes('/*ESCALA*/75')) falhar('mundos/pagina/fonte-publica.js sem as marcas da gravação e da escala');
  const fonteTxt = modeloFonte.replace('/*GRAVACAO*/null', () => JSON.stringify(gravacao)).replace('/*ESCALA*/75', () => String(Number(cfg.escala) || 75));
  const trocaPara = { 'fonte-publica.js': Buffer.from(semComentarios(fonteTxt)), 'vazio.js': Buffer.from(semComentarios(fs.readFileSync(path.join(aqui, 'pagina', 'vazio.js'), 'utf8'))) };
  for (const [orig, destino] of trocas) {
    if (!usadosPorTroca.has(orig)) continue;
    if (!trocaPara[destino]) falhar(`troca desconhecida: ${destino}`);
    escreverComMarca(orig, trocaPara[destino], `/publica/${destino}`);
    relatorio.trocas.push({ de: orig, para: escritos.get(orig) });
  }
  // o mapa de importação: o three pelo nome; cada módulo pelo endereço de sempre, para o arquivo com a marca
  const imports = {};
  for (const [url, final] of escritos) if (url.endsWith('.js')) imports[url] = final;
  imports.three = escritos.get('/vendor/three/build/three.module.min.js');
  for (const url of escritos.keys()) {
    if (url.startsWith('/vendor/three/examples/jsm/')) imports['three/addons/' + url.slice('/vendor/three/examples/jsm/'.length)] = escritos.get(url);
  }
  const ordenado = Object.fromEntries(Object.entries(imports).sort(([a], [b]) => a.localeCompare(b)));
  const mapaTxt = `\n${JSON.stringify({ imports: ordenado }, null, 1)}\n`;

  // ---------- as peças da página pública (mundos/pagina) ----------
  const publicaCss = escreverComMarca('/publica/publica.css', Buffer.from(cssSemComentarios(fs.readFileSync(path.join(aqui, 'pagina', 'publica.css'), 'utf8'))));
  const entradaJs = escreverComMarca('/publica/entrada.js', Buffer.from(semComentarios(fs.readFileSync(path.join(aqui, 'pagina', 'entrada.js'), 'utf8'))));
  const cartao = escreverComMarca('/cartao.jpg', fs.readFileSync(path.join(aqui, 'pagina', 'cartao.jpg')));
  for (const [destino, origemLic] of Object.entries(cfg.licencas || {})) {
    const a = path.join(raiz, origemLic);
    if (!existe(a)) falhar(`licença ausente: ${origemLic}`);
    escrever(destino, fs.readFileSync(a));
  }

  // ---------- a política de segurança de conteúdo (AR-PUBL-019) ----------
  // connect-src leva blob: porque o carregador de modelos do three lê as texturas que vêm dentro de um .glb por fetch
  // de um endereço blob: que a própria página cria (sem isso, 20 texturas falhavam na prova de rede de 02/12/2026).
  // blob: só alcança o que a página já tem na memória: não abre caminho para fora do site.
  const csp = (comMoldura) => [
    "default-src 'none'",
    `script-src 'self' 'sha256-${sha256b64(mapaTxt)}'`,
    "style-src 'self'", "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob:", "font-src 'self'", "connect-src 'self' blob:",
    "base-uri 'none'", "form-action 'none'", "object-src 'none'",
    ...(comMoldura ? ["frame-ancestors 'none'"] : []),
  ].join('; ');
  const cspTexto = "default-src 'none'; style-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; object-src 'none'";

  // ---------- a página: a Arena com as peças públicas ----------
  const data = dataDaGravacao(gravacao);
  const cartaoAbs = `${origem.replace(/\/+$/, '')}${cartao}`;
  const cabeca = [
    `<meta http-equiv="Content-Security-Policy" content="${csp(false)}">`,
    '<meta name="robots" content="noindex, nofollow">',
    `<meta name="versao" content="${escHtml(versao)}">`,
    `<meta name="description" content="${escHtml(cfg.descricao)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${escHtml(cfg.titulo)}">`,
    `<meta property="og:description" content="${escHtml(cfg.descricao)}">`,
    `<meta property="og:image" content="${escHtml(cartaoAbs)}">`,
    '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="O mapa da Arena visto do alto: o rio, a ponte, a cova do meio e as duas margens">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<link rel="stylesheet" href="${publicaCss}">`,
  ].join('\n  ');
  let html = htmlOrig;
  const trocar = (de, para, oque) => { if (!html.includes(de)) falhar(`a página mudou: não achei ${oque}`); html = html.replace(de, () => para); };
  html = html.replace(/<meta name="robots"[^>]*>\s*/g, ''); // a pública põe a sua, com nofollow
  trocar(mapaOrig[0], `<script type="importmap">${mapaTxt}</script>`, 'o mapa de importação');
  for (const [href, final] of folhasFinais) trocar(`<link rel="stylesheet" href="${href}">`, `<link rel="stylesheet" href="${final}">`, `a folha ${href}`);
  trocar(entradaMod[0], `<script src="${entradaJs}" data-slug="${escHtml(cfg.slug)}" data-ao-vivo="${aoVivo ? 1 : 0}" data-parametros="${escHtml(cfg.parametros.join(','))}"></script>\n  <script type="module" src="${escritos.get(entradaMod[1])}"></script>`, 'o módulo de entrada');
  trocar('<meta charset="utf-8">', `<meta charset="utf-8">\n  ${cabeca}`, 'o charset');
  const selo = /<div class="marca-sim"[^>]*id="marcaSim"[^>]*>[^<]*<\/div>/.exec(html);
  if (!selo) falhar('a página mudou: não achei o selo da partida (marcaSim), onde a pública diz que é reprise e de quando');
  html = html.replace(selo[0], () => `<div class="marca-sim reprise" id="marcaSim" aria-label="Reprise de uma partida real, de ${escHtml(data)}">REPRISE<span class="selo-sep"> · </span><span class="selo-data">${escHtml(data)}</span></div>`);
  html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${escHtml(cfg.titulo)}</title>`);
  escrever('/index.html', html);

  // ---------- as páginas de texto (rascunho até o júri do acervo e a privacidade aprovarem) ----------
  for (const nome of ['sobre', 'privacidade']) {
    let t = fs.readFileSync(path.join(aqui, 'pagina', `${nome}.html`), 'utf8');
    if (!t.includes('<!--CABECA-->')) falhar(`mundos/pagina/${nome}.html sem a marca <!--CABECA-->`);
    t = t.replace('<!--CABECA-->', () => [`<meta http-equiv="Content-Security-Policy" content="${cspTexto}">`, '<meta name="robots" content="noindex, nofollow">', `<meta name="versao" content="${escHtml(versao)}">`, `<link rel="stylesheet" href="${publicaCss}">`].join('\n  '));
    // os comentários são notas de quem escreve (a regra de cada frase, o que falta): ficam no git, não vão ao site
    t = t.replace(/[ \t]*<!--[\s\S]*?-->[ \t]*\n?/g, '');
    if (t.includes('<!--')) falhar(`mundos/pagina/${nome}.html com um comentário sem fim`);
    // o que só vale com o ao vivo ligado (a página não promete o que não está no ar)
    t = aoVivo ? t.replace(/<section data-so-ao-vivo>/g, '<section>') : t.replace(/[ \t]*<section data-so-ao-vivo>[\s\S]*?<\/section>[ \t]*\n?/g, '');
    if (t.includes('data-so-ao-vivo')) falhar(`mundos/pagina/${nome}.html com uma seção do ao vivo sem fim`);
    escrever(`/${nome}.html`, t);
  }
  escrever('/robots.txt', 'User-agent: *\nDisallow: /\n');

  // ---------- os cabeçalhos da hospedagem (Netlify lê _headers da pasta publicada) ----------
  // (as páginas de texto levam também a política delas, mais curta, na própria página)
  const hdr = ['/*', `  Content-Security-Policy: ${csp(true)}`, ''];
  for (const u of [...imutaveis].sort()) hdr.push(u, '  Cache-Control: public, max-age=31536000, immutable', '');
  for (const { url } of cfg.ativos) hdr.push(`${url}/*`, '  Cache-Control: public, max-age=86400', '');
  for (const u of [...worklets.keys()].sort()) hdr.push(u, '  Cache-Control: public, max-age=0, must-revalidate', '');
  escrever('/_headers', hdr.join('\n'));

  // ---------- a ponte (só com o portão aberto e só na montagem que vai ao site) ----------
  if (funcoes) {
    const src = fs.readFileSync(path.join(aqui, 'netlify', 'functions', 'ponte.mjs'), 'utf8');
    const marcaPortao = 'const PORTAO_ABERTO_NA_MONTAGEM = false;';
    const marcaSlugs = 'const SLUGS_DA_MONTAGEM = [];';
    const marcaContexto = "const CONTEXTO_DA_MONTAGEM = '';";
    if (src.split(marcaPortao).length !== 2 || src.split(marcaSlugs).length !== 2 || src.split(marcaContexto).length !== 2) falhar('a função da ponte sem a trava do portão, sem a lista de endereços ou sem o contexto');
    if (!/^[a-z0-9-]{3,40}$/.test(cfg.slug || '')) falhar('mundos/publica.json sem um slug válido para a ponte');
    if (!/^[a-z0-9-]{1,30}$/.test(contexto)) falhar('contexto da publicação inválido');
    fs.rmSync(funcoes, { recursive: true, force: true });
    fs.mkdirSync(funcoes, { recursive: true });
    fs.writeFileSync(path.join(funcoes, 'ponte.mjs'), semComentarios(src.replace(marcaPortao, () => 'const PORTAO_ABERTO_NA_MONTAGEM = true;').replace(marcaSlugs, () => `const SLUGS_DA_MONTAGEM = ${JSON.stringify([cfg.slug])};`).replace(marcaContexto, () => `const CONTEXTO_DA_MONTAGEM = ${JSON.stringify(contexto)};`)));
    relatorio.funcoes = ['ponte.mjs'];
  }

  // ---------- cada módulo sem comentário ainda é JavaScript válido ----------
  const paraConferir = [...escritos.entries()].filter(([u, f]) => f.endsWith('.js') && !u.startsWith('/vendor/'))
    .map(([u, f]) => ({ p: path.join(saida, f.slice(1)), script: u === '/publica/entrada.js' }))
    .concat([...worklets.keys()].map((u) => ({ p: path.join(saida, u.slice(1)), script: false })));
  const quebrados = sintaxeQuebrada(paraConferir);
  if (quebrados.length) falhar(`${quebrados.length} módulo(s) sem comentário não são JavaScript válido (a leitura dos comentários errou; nada sai): ${quebrados.slice(0, 3).join('; ')}`);
  relatorio.modulosSemComentario = paraConferir.length;

  // ---------- a guarda ----------
  const problemas = problemasDaMontagem(saida, { nomes });
  relatorio.nomesConferidos = nomes.length;
  if (problemas.length) falhar(`a guarda achou ${problemas.length} problema(s): ${problemas.slice(0, 8).join('; ')}`);

  const arquivos = listar(saida).sort((a, b) => a.rel.localeCompare(b.rel));
  relatorio.arquivos = arquivos.map((f) => ({ arquivo: f.rel, bytes: f.bytes }));
  relatorio.bytes = arquivos.reduce((s, f) => s + f.bytes, 0);
  relatorio.modulos = [...modulos.keys()].sort();
  relatorio.ativos = [...ativos.keys()].sort();
  relatorio.data = data;
  relatorio.csp = csp(true);
  return relatorio;
}

/** A lista literal `const NOME = ['a', 'b']` (ou `export const`) no código sem comentário. Só textos simples; senão null. */
function listaLiteral(codigo, nome) {
  const m = new RegExp(`(?:^|[;\\s])(?:export\\s+)?const\\s+${nome}\\s*=\\s*\\[([^\\]]*)\\]`).exec(codigo);
  if (!m) return null;
  const itens = m[1].split(',').map((x) => x.trim()).filter(Boolean);
  const nomes = itens.map((x) => /^(['"])([A-Za-z0-9_-]{1,40})\1$/.exec(x)?.[2]);
  return nomes.length && nomes.every(Boolean) ? nomes : null;
}

/** Confere, num processo só, que cada arquivo é JavaScript válido (módulo, ou script clássico). Devolve os quebrados. */
function sintaxeQuebrada(lista) {
  if (!lista.length) return [];
  const codigo = `const vm = require('node:vm'); const fs = require('node:fs'); let e = ''; process.stdin.on('data', (d) => { e += d; }).on('end', () => {
    const ruins = [];
    for (const { p, script } of JSON.parse(e)) { try { const t = fs.readFileSync(p, 'utf8'); if (script) new vm.Script(t); else new vm.SourceTextModule(t); } catch (x) { ruins.push(p.split('/').slice(-2).join('/') + ': ' + String(x && x.message || x).slice(0, 120)); } }
    process.stdout.write(JSON.stringify(ruins)); });`;
  const r = spawnSync(process.execPath, ['--experimental-vm-modules', '--no-warnings', '-e', codigo], { input: JSON.stringify(lista), encoding: 'utf8', maxBuffer: 1 << 24 });
  if (r.status !== 0) return [`a conferência não rodou: ${(r.stderr || '').trim().slice(0, 160)}`];
  try { return JSON.parse(r.stdout); } catch { return ['a conferência não respondeu']; }
}

export { ErroDeMontagem };
