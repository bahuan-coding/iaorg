// As espécies feitas por código: copas redondas, álamos, arbustos de borda, samambaias do sub-bosque,
// espinheiros e as silhuetas baratas (versão de longe) de cada árvore.
//
// Por que por código: dos pacotes prontos só há um pinheiro leve (o cone de 50 triângulos) e uma copa
// redonda de 220; uma mata de verdade pede várias espécies, e o mapa inteiro tem de caber no orçamento. Aqui
// cada espécie é uma geometria pequena de poucos triângulos, no mesmo estilo facetado dos modelos (sombreamento
// plano), com a cor na própria geometria: a copa escurece por baixo e clareia no topo, o que dá volume de longe.
// Todas têm altura 1 e base no chão; a instância escala para a altura desejada.
import * as THREE from 'three';
import { semente } from './ruido.js';

const C = (h) => new THREE.Color(h);

/** Junta partes numa geometria só, com cor por vértice (gradiente de altura e um pouco de ruído por vértice). */
function juntar(partes, sem = 1) {
  const r = semente(sem);
  const pos = [], cor = [], c = new THREE.Color();
  for (const { geo, cor: base, escuro = 0.62, claro = 1.08, ruido = 0.08, tremor = 0 } of partes) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    const a = g.attributes.position.array;
    // tremor: desloca cada vértice um pouco (a copa não fica uma bola perfeita); vértices iguais andam juntos
    if (tremor) {
      const mapa = new Map();
      for (let k = 0; k < a.length; k += 3) {
        const chave = `${a[k].toFixed(3)},${a[k + 1].toFixed(3)},${a[k + 2].toFixed(3)}`;
        if (!mapa.has(chave)) mapa.set(chave, [(r() - 0.5) * tremor, (r() - 0.5) * tremor * 0.7, (r() - 0.5) * tremor]);
        const d = mapa.get(chave); a[k] += d[0]; a[k + 1] += d[1]; a[k + 2] += d[2];
      }
    }
    g.computeBoundingBox();
    const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y, cb = C(base);
    for (let k = 0; k < a.length; k += 9) {
      // uma cor por triângulo (facetado): altura do centro do triângulo
      const yc = (a[k + 1] + a[k + 4] + a[k + 7]) / 3, t = (yc - y0) / Math.max(1e-4, y1 - y0);
      const f = (escuro + (claro - escuro) * t) * (1 - ruido / 2 + r() * ruido);
      c.copy(cb).multiplyScalar(f);
      for (let v = 0; v < 3; v++) { pos.push(a[k + v * 3], a[k + v * 3 + 1], a[k + v * 3 + 2]); cor.push(c.r, c.g, c.b); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.computeVertexNormals();
  // partes com `centro`: normal que sai do centro da bola (sombreamento macio, para as silhuetas de longe não
  // parecerem dados de vinte faces)
  let k0 = 0;
  const nrm = g.attributes.normal, v = new THREE.Vector3();
  for (const { geo, centro, achata = [1, 1, 1] } of partes) {
    const n = geo.index ? geo.index.count : geo.attributes.position.count;
    if (centro) for (let k = k0; k < k0 + n; k++) {
      v.set((pos[k * 3] - centro[0]) / achata[0], (pos[k * 3 + 1] - centro[1]) / achata[1], (pos[k * 3 + 2] - centro[2]) / achata[2]).normalize();
      nrm.setXYZ(k, v.x, v.y, v.z);
    }
    k0 += n;
  }
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}

const bola = (r, x, y, z, sx = 1, sy = 1, sz = 1, det = 0) => { const g = new THREE.IcosahedronGeometry(r, det); g.scale(sx, sy, sz); g.translate(x, y, z); return g; };
const tronco = (rb, rt, h, lados = 5, y = 0) => { const g = new THREE.CylinderGeometry(rt, rb, h, lados, 1, true); g.translate(0, y + h / 2, 0); return g; };

let materialPadrao = null, materialMacio = null;
/** Material das silhuetas de longe: cor do vértice com as normais da geometria (macio onde ela pede). */
export function materialLonge() {
  if (!materialMacio) materialMacio = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, flatShading: false, roughness: 0.95, metalness: 0 });
  return materialMacio;
}
/** Material das espécies feitas por código: cor do vértice, sombreamento plano (facetado como os modelos). */
export function materialEspecie() {
  if (!materialPadrao) materialPadrao = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, flatShading: true, roughness: 0.95, metalness: 0 });
  return materialPadrao;
}

/**
 * Árvore de copa redonda: tronco curto e três a quatro bolas de copa amontoadas (a silhueta de nuvem que
 * lê como árvore frondosa de longe). ~70 a 90 triângulos.
 */
export function copaRedonda({ copa = '#5d8a3c', casca = '#6b4a32', bolas = 3, sem = 3, alta = 0, achatada = 0 } = {}) {
  const r = semente(sem);
  const partes = [{ geo: tronco(0.075, 0.05, 0.46 + alta, 5), cor: casca, escuro: 0.7, claro: 1.0, ruido: 0.04 }];
  const base = [[0, 0.66 + alta, 0, 0.34], [0.2, 0.56 + alta, 0.08, 0.25], [-0.18, 0.58 + alta, -0.1, 0.26], [0.03, 0.52 + alta, -0.21, 0.22]];
  for (let k = 0; k < bolas; k++) {
    const [x, y, z, rr] = base[k];
    // achatada: copa em guarda-chuva, larga e baixa (a árvore torta e murcha do lado deles)
    const ex = 1 + achatada * 0.9, ey = 0.86 * (1 - achatada * 0.5);
    partes.push({ geo: bola(rr * (0.92 + r() * 0.16), x * ex, y, z * ex, ex, ey, ex, k === 0 ? 1 : 0), cor: copa, escuro: 0.55, claro: 1.0, ruido: 0.1, tremor: rr * (0.16 + achatada * 0.2) });
  }
  return juntar(partes, sem);
}

/** Álamo: copa alta e estreita, de verde mais claro (quebra o ritmo das copas redondas). ~50 triângulos. */
export function alamo({ copa = '#7f9a48', casca = '#8a7a66', sem = 5 } = {}) {
  return juntar([
    { geo: tronco(0.05, 0.035, 0.4, 5), cor: casca, escuro: 0.8, claro: 1.05, ruido: 0.03 },
    { geo: bola(0.2, 0, 0.58, 0, 1, 2.0, 1), cor: copa, escuro: 0.58, claro: 1.1, ruido: 0.1, tremor: 0.06 },
    { geo: bola(0.13, 0.02, 0.9, 0.01, 1, 1.5, 1), cor: copa, escuro: 0.75, claro: 1.15, ruido: 0.1, tremor: 0.04 },
  ], sem);
}

/** Arbusto de borda: duas bolas baixas e largas. ~40 triângulos. */
export function arbusto({ cor = '#55803a', sem = 7, flor = null } = {}) {
  const partes = [
    { geo: bola(0.5, 0, 0.42, 0, 1.1, 0.78, 1), cor, escuro: 0.55, claro: 1.1, ruido: 0.12, tremor: 0.14 },
    { geo: bola(0.36, 0.38, 0.32, 0.12, 1, 0.8, 1), cor, escuro: 0.6, claro: 1.12, ruido: 0.12, tremor: 0.1 },
  ];
  if (flor) partes.push({ geo: bola(0.1, 0.12, 0.8, 0.18, 1, 0.6, 1), cor: flor, escuro: 0.9, claro: 1.1, ruido: 0.1 }, { geo: bola(0.08, -0.25, 0.7, -0.1, 1, 0.6, 1), cor: flor, escuro: 0.9, claro: 1.1, ruido: 0.1 });
  return juntar(partes, sem);
}

/** Samambaia do sub-bosque: seis folhas em leque, baixas. 6 triângulos (12 com as duas faces). */
export function samambaia({ cor = '#4f7d36', sem = 9 } = {}) {
  const r = semente(sem), pos = [];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + r() * 0.5, l = 0.85 + r() * 0.3, w = 0.16;
    const ca = Math.cos(a), sa = Math.sin(a);
    pos.push(-sa * w, 0.05, ca * w, sa * w, 0.05, -ca * w, ca * l, 0.42 + r() * 0.2, sa * l);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return juntar([{ geo: g, cor, escuro: 0.55, claro: 1.15, ruido: 0.15 }], sem);
}

/** Espinheiro do lado adversário: arbusto seco de pontas, roxo escuro. ~24 triângulos. */
export function espinheiro({ cor = '#4a3a52', sem = 11 } = {}) {
  const r = semente(sem), partes = [{ geo: bola(0.34, 0, 0.26, 0, 1.2, 0.7, 1.2), cor, escuro: 0.5, claro: 1.0, ruido: 0.12, tremor: 0.1 }];
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + r(), g = new THREE.ConeGeometry(0.07, 0.55 + r() * 0.3, 3, 1, true);
    g.rotateZ(0.5 + r() * 0.4); g.rotateY(a); g.translate(Math.cos(a) * 0.2, 0.45, Math.sin(a) * 0.2);
    partes.push({ geo: g, cor: '#5e4a52', escuro: 0.7, claro: 1.1, ruido: 0.1 });
  }
  return juntar(partes, sem);
}

// ---------- silhuetas de longe (poucos triângulos; a cor é a média do modelo de perto) ----------
/** Copa de longe com tronco curto (para copas redondas): duas bolas macias, 40 + 3 triângulos. */
export function longeRedonda(copa, casca = '#5a4030', alto = 0.62, raio = 0.38) {
  // duas bolas macias (a principal e um lóbulo de lado): de longe lê como copa frondosa, não como dado
  return juntar([
    { geo: tronco(0.07, 0.07, alto - raio * 0.6, 3), cor: casca, escuro: 0.8, claro: 1, ruido: 0 },
    { geo: bola(raio, 0, alto, 0, 1, 0.88, 1), cor: copa, escuro: 0.62, claro: 1.0, ruido: 0.04, centro: [0, alto, 0], achata: [1, 0.88, 1] },
    { geo: bola(raio * 0.68, raio * 0.55, alto - raio * 0.3, raio * 0.2, 1, 0.85, 1), cor: copa, escuro: 0.6, claro: 0.96, ruido: 0.04, centro: [raio * 0.55, alto - raio * 0.3, raio * 0.2], achata: [1, 0.85, 1] },
  ], 1);
}
/** Cone (pinheiros): 6 lados, 6 triângulos. */
export function longeCone(copa, alturaBase = 0.12, raio = 0.34) {
  const g = new THREE.ConeGeometry(raio, 1 - alturaBase, 6, 1, true); g.translate(0, alturaBase + (1 - alturaBase) / 2, 0);
  return juntar([{ geo: g, cor: copa, escuro: 0.55, claro: 1.15, ruido: 0.05 }], 1);
}
/** Árvore seca: tronco e três galhos (prismas de 3 lados). ~24 triângulos. */
export function longeSeca(casca) {
  const partes = [{ geo: tronco(0.09, 0.05, 0.6, 3), cor: casca, escuro: 0.7, claro: 1, ruido: 0 }];
  for (let k = 0; k < 3; k++) {
    const g = new THREE.CylinderGeometry(0.02, 0.045, 0.5, 3, 1, true);
    g.translate(0, 0.25, 0); g.rotateZ(0.7); g.rotateY((k / 3) * Math.PI * 2 + 0.4); g.translate(0, 0.5 + k * 0.08, 0);
    partes.push({ geo: g, cor: casca, escuro: 0.8, claro: 1.1, ruido: 0 });
  }
  return juntar(partes, 1);
}
/** Octaedro achatado (arbustos de longe): 8 triângulos. */
export function longeArbusto(cor) {
  const g = new THREE.OctahedronGeometry(0.55, 0); g.scale(1.1, 0.7, 1.1); g.translate(0, 0.36, 0);
  return juntar([{ geo: g, cor, escuro: 0.6, claro: 1.1, ruido: 0.05 }], 1);
}
