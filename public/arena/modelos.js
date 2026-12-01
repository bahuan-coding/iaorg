// Modelos prontos (KayKit, CC0; origem e lista em modelos/LEIAME.md): carregar, recolorir e instanciar.
//
// Cada modelo vira uma lista de "peças" (geometria já com a transformação do nó + material). Um modelo
// repetido no mapa é desenhado com InstancedMesh: uma chamada de desenho por peça, não importa quantas cópias.
// O lado adversário usa uma cópia do atlas recolorida em canvas no carregamento (o arquivo não é editado):
// as mesmas construções ficam gastas, escurecidas e puxadas para o roxo e a brasa.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { lod, comLod } from './lod.js';

const BASE = '/arena/modelos';
const carregador = new GLTFLoader();
const cache = new Map();
export const tempo = { value: 0 }; // compartilhado pelos materiais com vento

function abrir(caminho) {
  if (!cache.has(caminho)) cache.set(caminho, new Promise((ok, falha) => carregador.load(`${BASE}/${caminho}`, ok, undefined, falha)));
  return cache.get(caminho);
}

/** Peças de um modelo: [{ geo, mat }], com a transformação dos nós aplicada na geometria. */
export async function pecas(caminho) {
  const g = await abrir(caminho);
  g.scene.updateMatrixWorld(true);
  const out = [];
  g.scene.traverse((o) => {
    if (!o.isMesh) return;
    const geo = o.geometry.clone().applyMatrix4(o.matrixWorld);
    const m = o.material;
    m.metalness = 0; m.roughness = Math.max(0.75, m.roughness ?? 1);
    out.push({ geo, mat: m });
  });
  return out;
}

// ---------- recolorir o atlas do lado adversário ----------
const recoloridos = new Map();
function rgb2hsl(r, g, b) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function hsl2rgb(h, s, l) {
  if (s === 0) return [l, l, l];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)];
}
/** Lado gasto: tons puxados para roxo/cinza, vermelhos viram brasa escura, tudo mais escuro e menos saturado. */
function corDeles(r, g, b) {
  let [h, s, l] = rgb2hsl(r, g, b);
  const ehVermelho = (h < 0.06 || h > 0.92) && s > 0.35;
  const ehVerde = h > 0.17 && h < 0.45 && s > 0.2;
  if (ehVermelho) { h = 0.985; s = Math.min(1, s * 0.95); l *= 0.72; }
  else if (ehVerde) { h = 0.76; s *= 0.28; l *= 0.62; }
  else { h = h * 0.4 + 0.76 * 0.6; s *= 0.45; l *= 0.7; }
  return hsl2rgb(h, s, l);
}
/** Pinheiros alaranjados do lado deles viram brasa apagada: ferrugem escura puxada para o roxo. */
function corBrasa(r, g, b) {
  let [h, s, l] = rgb2hsl(r, g, b);
  if (h < 0.15 && s > 0.3) { h = 0.99 + (h - 0.08) * 0.4; s *= 0.4; l *= 0.6; }
  else { s *= 0.6; l *= 0.8; }
  return hsl2rgb((h + 1) % 1, s, l);
}
function recolorir(tex, fn, chave) {
  const k = `${chave}:${tex.uuid}`;
  if (recoloridos.has(k)) return recoloridos.get(k);
  const img = tex.image, c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), px = d.data;
  for (let i = 0; i < px.length; i += 4) { const [r, g, b] = fn(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255); px[i] = r * 255; px[i + 1] = g * 255; px[i + 2] = b * 255; }
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = tex.colorSpace; t.flipY = tex.flipY; t.magFilter = tex.magFilter; t.minFilter = tex.minFilter; t.wrapS = tex.wrapS; t.wrapT = tex.wrapT;
  recoloridos.set(k, t);
  return t;
}
/** Material do lado adversário: mesma peça, atlas recolorido. */
export function materialDeles(mat) {
  const m = mat.clone();
  if (m.map) m.map = recolorir(m.map, corDeles, 'eles');
  return m;
}
/** Copas do lado deles: cinza arroxeado, mais claro que o resto (senão vira buraco preto de longe). */
function corSeca(r, g, b) { const [h, s, l] = rgb2hsl(r, g, b); return hsl2rgb(0.78, Math.min(0.11, s * 0.25), Math.min(0.7, l * 0.8 + 0.1)); }
export function materialSeca(mat) { const m = mat.clone(); if (m.map) m.map = recolorir(m.map, corSeca, 'seca'); return m; }
export function materialBrasa(mat) {
  const m = mat.clone();
  if (m.map) m.map = recolorir(m.map, corBrasa, 'brasa');
  return m;
}
/** Material tingido por fora (multiplica): para a pedra fria de um lado ou o mármore de uma estátua. */
export function materialTingido(mat, cor, { emissivo } = {}) {
  const m = mat.clone(); m.color = new THREE.Color(cor);
  if (emissivo) { m.emissive = new THREE.Color(emissivo); m.emissiveIntensity = 0.6; }
  return m;
}

/** Vento nas copas: balança mais o que está mais alto, com fase pela posição da instância. */
export function comVento(mat, alturaModelo, forca = 1) {
  const m = mat.clone();
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTempo = tempo;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTempo;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec2 ipos = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
        #else
          vec2 ipos = vec2(0.0);
        #endif
        float altv = max(0.0, position.y) / ${alturaModelo.toFixed(3)};
        float fase = uTempo * 1.6 + ipos.x * 0.23 + ipos.y * 0.19;
        float rajada = 0.6 + 0.4 * sin(uTempo * 0.37 + ipos.x * 0.02);
        transformed.x += (sin(fase) * 0.05 + sin(fase * 2.7) * 0.012) * altv * altv * ${(alturaModelo * forca).toFixed(3)} * rajada;
        transformed.z += cos(fase * 0.83) * 0.035 * altv * altv * ${(alturaModelo * forca).toFixed(3)} * rajada;`);
  };
  m.customProgramCacheKey = () => `vento-${alturaModelo.toFixed(3)}-${forca}`;
  return m;
}

const o3 = new THREE.Object3D(), cor = new THREE.Color();
function malhaInstanciada(p, itens, mat, sombra, recebe) {
  const mesh = new THREE.InstancedMesh(p.geo, mat, itens.length);
  itens.forEach((it, i) => {
    o3.position.set(it.x, it.y || 0, it.z);
    o3.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
    o3.scale.set(it.sx ?? it.s ?? 1, it.sy ?? it.s ?? 1, it.sz ?? it.s ?? 1);
    o3.updateMatrix(); mesh.setMatrixAt(i, o3.matrix);
    if (it.cor) mesh.setColorAt(i, cor.set(it.cor));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.castShadow = sombra; mesh.receiveShadow = recebe;
  mesh.computeBoundingSphere();
  return mesh;
}
// o mesmo material de origem com o mesmo papel de nível de detalhe vira um material só (um programa só)
const comPapel = new Map();
function materialComLod(mat, papel) {
  const k = `${mat.uuid}:${papel}`;
  if (!comPapel.has(k)) comPapel.set(k, comLod(mat.clone(), papel));
  return comPapel.get(k);
}
/**
 * Instancia as peças de um modelo. itens: [{ x, y, z, ry, s, sx, sy, sz, rx, rz, cor }].
 * Devolve um Group com uma InstancedMesh por peça.
 * Opções de nível de detalhe (lod.js):
 *   blocos: lado do bloco do mapa; a versão de perto é dividida em blocos (a câmera próxima só desenha os que vê);
 *   longe: peças da silhueta barata [{ geo, mat }], um desenho só para o mapa todo quando a câmera está longe;
 *   pequeno: some de longe.
 * A versão de perto e a de longe se misturam por pontilhado numa faixa de distância (lod.js).
 */
export function instanciar(lista, itens, { sombra = true, recebe = true, material, nome, blocos = 0, longe = null, itensLonge = null, sombraLonge = false, pequeno = false } = {}) {
  const g = new THREE.Group();
  if (!itens.length) return g;
  g.name = nome || 'instancias';
  // Rodada 3: peças pesadas espalhadas pelo mapa inteiro (torres, quartéis, cercas, caixotes das bases) eram uma
  // malha só, e a câmera de perto desenhava as 22 torres para ver duas. Se a peça pesa (mais de 4 mil
  // triângulos somando as cópias) e se espalha por mais de 60 unidades, ela também vai em blocos de 66.
  if (!blocos && !longe) {
    const tri = lista.reduce((a, p) => a + (p.geo.index ? p.geo.index.count : p.geo.attributes.position.count) / 3, 0) * itens.length;
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const it of itens) { x0 = Math.min(x0, it.x); x1 = Math.max(x1, it.x); z0 = Math.min(z0, it.z); z1 = Math.max(z1, it.z); }
    if (tri > 4000 && Math.max(x1 - x0, z1 - z0) > 60) blocos = 66;
  }
  const grupos = new Map();
  if (blocos) for (const it of itens) { const k = `${Math.floor(it.x / blocos)},${Math.floor(it.z / blocos)}`; if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(it); }
  else grupos.set('0', itens);
  // um material por peça (não um por bloco): a função `material` clona, e cada bloco ganharia o seu
  const papel = longe ? 'perto' : pequeno ? 'pequeno' : null;
  const mats = lista.map((p) => {
    const m = material ? material(p.mat) : p.mat;
    if (!papel) return m;
    return m === p.mat ? materialComLod(m, papel) : comLod(m, papel);
  });
  const perto = [];
  for (const parte of grupos.values()) lista.forEach((p, i) => { const m = malhaInstanciada(p, parte, mats[i], sombra, recebe); g.add(m); perto.push(m); });
  if (longe) {
    // a versão de longe existe duas vezes: inteira (um desenho para o mapa todo, quando nada está perto) e em
    // blocos grandes (na faixa de troca, a câmera só desenha os blocos que vê e os que ainda têm algo longe)
    const todos = itensLonge || itens;
    const l = longe.map((p) => { const m = malhaInstanciada(p, todos, materialComLod(p.mat, 'longe'), sombraLonge, recebe); m.visible = false; m.name = 'longe'; g.add(m); return m; });
    const lb = [];
    if (blocos) {
      const gl = new Map(), B = blocos * 2;
      for (const it of todos) { const k = `${Math.floor(it.x / B)},${Math.floor(it.z / B)}`; if (!gl.has(k)) gl.set(k, []); gl.get(k).push(it); }
      for (const parte of gl.values()) for (const p of longe) { const m = malhaInstanciada(p, parte, materialComLod(p.mat, 'longe'), false, recebe); m.visible = false; m.name = 'longe'; g.add(m); lb.push(m); }
    }
    lod.registrar({ perto, longe: l, longeBlocos: lb });
  } else if (pequeno) lod.registrar({ perto, pequeno: true });
  return g;
}

/** Altura do modelo (para escalar pela altura desejada). */
export function medir(lista) {
  const b = new THREE.Box3();
  for (const p of lista) { p.geo.computeBoundingBox(); b.union(p.geo.boundingBox); }
  return b;
}

/**
 * Cor média de um modelo, em duas faixas de altura (baixo: tronco; alto: copa), lida do atlas nas coordenadas
 * de textura de cada vértice. Serve para a silhueta de longe ter a mesma cor da árvore de perto (sem salto de
 * cor quando a câmera se afasta). `material` é a mesma função de recolorir usada na versão de perto.
 */
const telas = new Map();
export function coresDoModelo(lista, material, corte = 0.38) {
  const soma = { baixo: [0, 0, 0, 0], alto: [0, 0, 0, 0] };
  const caixa = medir(lista), y0 = caixa.min.y, y1 = caixa.max.y;
  for (const p of lista) {
    const m = material ? material(p.mat) : p.mat, img = m.map?.image;
    const uv = p.geo.attributes.uv, pos = p.geo.attributes.position;
    if (!img || !uv) continue;
    let px = telas.get(img);
    if (!px) {
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
      px = { d: x.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height }; telas.set(img, px);
    }
    for (let i = 0; i < uv.count; i++) {
      const u = ((uv.getX(i) % 1) + 1) % 1, v = ((uv.getY(i) % 1) + 1) % 1;
      const k = (Math.min(px.h - 1, Math.floor(v * px.h)) * px.w + Math.min(px.w - 1, Math.floor(u * px.w))) * 4;
      const faixa = (pos.getY(i) - y0) / Math.max(1e-4, y1 - y0) < corte ? soma.baixo : soma.alto;
      faixa[0] += px.d[k]; faixa[1] += px.d[k + 1]; faixa[2] += px.d[k + 2]; faixa[3]++;
    }
  }
  const cor = (f, reserva) => (f[3] ? new THREE.Color().setRGB(f[0] / f[3] / 255, f[1] / f[3] / 255, f[2] / f[3] / 255, THREE.SRGBColorSpace) : new THREE.Color(reserva));
  const alto = cor(soma.alto, '#557a3a');
  return { baixo: cor(soma.baixo, alto.getHex()), alto };
}
