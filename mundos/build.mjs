// Monta o site público dos mundos em mundos/dist (o mundos/netlify.toml chama este script).
// Só entra o que /mundo.html usa: a página, os módulos, os mundos, os personagens e as bibliotecas do navegador.
// É um site estático: a demonstração e a reprise de repositório rodam inteiras no navegador de quem visita.
import fs from 'node:fs';
import path from 'node:path';

const aqui = import.meta.dirname;
const raiz = path.resolve(aqui, '..');
const pub = path.join(raiz, 'public');
const mods = path.join(raiz, 'node_modules');
const out = path.join(aqui, 'dist');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

// Portão: o site só publica a experiência quando mundos/portao.json diz { "aberto": true }.
// Quem abre é o dono do produto, depois de ver e aprovar. Fechado, sai uma página vazia e mais nada.
const portao = JSON.parse(fs.readFileSync(path.join(aqui, 'portao.json'), 'utf8'));
if (portao.aberto !== true) {
  fs.writeFileSync(path.join(out, 'index.html'), '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Em obras</title><body style="margin:0;background:#0d0f12"></body></html>\n');
  fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  console.log('[mundos] portão fechado: publicada só a página vazia');
  process.exit(0);
}
const copiar = (de, para, { opcional = false } = {}) => {
  if (!fs.existsSync(de)) { if (opcional) return false; throw new Error(`não encontrei ${path.relative(raiz, de)} (rode npm install antes)`); }
  fs.cpSync(de, path.join(out, para), { recursive: true });
  return true;
};

// página e módulos (os opcionais entram quando existirem: interface de jogo, som, narrativa e regras)
for (const f of ['mundo.css', 'style.css', 'mundo.js', 'office.js', 'avatars.js', 'city.js', 'arquetipos.js', 'vitrine-fonte.js']) copiar(path.join(pub, f), f);
for (const f of ['rpg.js', 'assinatura.js']) copiar(path.join(pub, f), f, { opcional: true });
copiar(path.join(pub, 'worlds'), 'worlds');
for (const d of ['hud', 'som', 'narrativa']) copiar(path.join(pub, d), d, { opcional: true });
copiar(path.join(pub, 'brand'), 'brand');
for (const d of ['characters', 'animations', 'furniture', 'items']) copiar(path.join(pub, 'assets/kaykit', d), `assets/kaykit/${d}`);
for (const f of ['LICENSE-KayKit.txt', 'LICENSE-KayKit-Skeletons.txt']) copiar(path.join(pub, 'assets/kaykit', f), `assets/kaykit/${f}`);

// bibliotecas do navegador: o three minificado (carga leve) e só as pastas de complementos que a página importa
copiar(path.join(mods, 'three/build/three.module.min.js'), 'vendor/three/build/three.module.min.js');
for (const d of ['controls', 'renderers', 'geometries', 'loaders', 'utils', 'postprocessing', 'shaders']) copiar(path.join(mods, 'three/examples/jsm', d), `vendor/three/examples/jsm/${d}`);
copiar(path.join(mods, 'three/LICENSE'), 'vendor/three/LICENSE');
for (const fam of ['archivo', 'barlow-condensed']) {
  const dir = path.join(mods, '@fontsource', fam, 'files');
  for (const f of fs.readdirSync(dir).filter((x) => /-latin-\d+-normal\.woff2$/.test(x))) copiar(path.join(dir, f), `vendor/fonts/${fam}/${f}`);
}
copiar(path.join(mods, 'lucide-static/sprite.svg'), 'vendor/lucide/sprite.svg');

// a mesma página serve em / e em /mundo.html; aqui o three é o minificado
let html = fs.readFileSync(path.join(pub, 'mundo.html'), 'utf8');
if (!html.includes('/vendor/three/build/three.module.js')) throw new Error('mundo.html sem o importmap do three');
html = html.replace('/vendor/three/build/three.module.js', '/vendor/three/build/three.module.min.js')
  // enquanto o endereço e o nome não forem decididos, o site não entra em buscadores
  .replace('</head>', '  <meta name="robots" content="noindex, nofollow" />\n</head>');
for (const f of ['index.html', 'mundo.html']) fs.writeFileSync(path.join(out, f), html);
fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');

let n = 0, bytes = 0;
const andar = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) andar(p); else { n++; bytes += fs.statSync(p).size; } } };
andar(out);
console.log(`[mundos] dist pronto: ${n} arquivos, ${(bytes / 1048576).toFixed(1)} MB`);
