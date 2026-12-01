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
/** Galho reto de `a` até `b` (tronco torto = vários galhos emendados). */
const galho = (a, b, ra, rb, lados = 4) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length();
  const g = new THREE.CylinderGeometry(rb, ra, l, lados, 1, true);
  g.translate(0, l / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  g.translate(A.x, A.y, A.z);
  return g;
};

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

// ---------- a mata do lado adversário: terra gasta ----------
// Na rodada 2 metade das árvores deles era o pinheiro do nosso lado recolorido, e de longe o lado deles lia
// como "campo de cones". Aqui ficam espécies próprias de terra cansada: a árvore torta (tronco que se dobra,
// duas copas ralas penduradas nas pontas), a copa murcha em guarda-chuva, o tronco caído e o toco. O pinheiro
// de brasa dos modelos fica como destaque raro.

// Rodada 8 (júri da rodada 7: "de cima as copas leem como pilhas de lajes facetadas, pedra e não árvore"): a
// copa deles deixa de ser uma ou três chapas chatas e largas e vira uma galhada. Do tronco saem cinco a seis
// galhos que se abrem e se dobram (claros, de madeira morta: de cima é o desenho de raios que diz "árvore"),
// e a folha é rala, em tufos pequenos e soltos nas pontas e no meio dos galhos, com vão entre eles. Vista de
// cima: o garfo do tronco no meio, os galhos riscando para fora e os tufos escuros espalhados, com o chão e os
// galhos aparecendo entre eles. ~110 a 140 triângulos.
// tufo: bipirâmide de 6 lados com a borda irregular (de cima o contorno é um tufo recortado, não um losango
// como o octaedro, que lia como confete); 12 triângulos
const tufo = (r, x, y, z, rr, sx = 1.25, sy = 0.62) => {
  const pos = [], R0 = rr * (0.85 + r() * 0.3), top = [0, R0 * sy, 0], fundo = [0, -R0 * sy * 0.8, 0], aro = [];
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + r() * 0.5, d = R0 * sx * (0.7 + r() * 0.45); aro.push([Math.cos(a) * d, (r() - 0.5) * R0 * 0.3, Math.sin(a) * d]); }
  for (let k = 0; k < 6; k++) { const a = aro[k], b = aro[(k + 1) % 6]; pos.push(...top, ...b, ...a, ...fundo, ...a, ...b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.translate(x, y, z); return g;
};
function galhada({ copa, copa2 = copa, casca, sem, ramos = 5, topoY = 0.5, lean = 0.06, alcance = 0.36, sobe = 0.18, tufos = 1, rTufo = 0.1, garfo = false }) {
  const r = semente(sem), a = r() * 6.3;
  const topo = [Math.cos(a) * lean, topoY, Math.sin(a) * lean];
  const partes = [{ geo: galho([0, 0, 0], topo, 0.07, 0.045, 5), cor: casca, escuro: 0.62, claro: 0.95, ruido: 0.05 }];
  // garfo: o tronco se divide em dois lances antes dos galhos (a árvore torta)
  const bases = [topo];
  if (garfo) {
    const b2 = a + 2.6, t2 = [topo[0] + Math.cos(b2) * 0.14, topoY + 0.16, topo[2] + Math.sin(b2) * 0.14];
    const t1 = [topo[0] + Math.cos(a) * 0.12, topoY + 0.2, topo[2] + Math.sin(a) * 0.12];
    partes.push({ geo: galho(topo, t1, 0.045, 0.032, 4), cor: casca, escuro: 0.8, claro: 1.0, ruido: 0.05 }, { geo: galho(topo, t2, 0.04, 0.03, 4), cor: casca, escuro: 0.8, claro: 1.0, ruido: 0.05 });
    bases.splice(0, 1, t1, t2);
  }
  for (let k = 0; k < ramos; k++) {
    const o = bases[k % bases.length], b = a + (k / ramos) * Math.PI * 2 + (r() - 0.5) * 0.7, l = alcance * (0.75 + r() * 0.45);
    const cb = Math.cos(b), sb = Math.sin(b);
    // o galho sobe, se dobra e pende na ponta (dois lances); o segundo lance desvia um pouco de lado
    const meio = [o[0] + cb * l * 0.5, o[1] + sobe * (0.7 + r() * 0.5), o[2] + sb * l * 0.5];
    const dv = (r() - 0.5) * 0.5, ponta = [o[0] + Math.cos(b + dv) * l, meio[1] + 0.02 - r() * 0.07, o[2] + Math.sin(b + dv) * l];
    partes.push({ geo: galho(o, meio, 0.034, 0.022, 3), cor: casca, escuro: 0.85, claro: 1.12, ruido: 0.06 });
    partes.push({ geo: galho(meio, ponta, 0.022, 0.01, 3), cor: casca, escuro: 0.9, claro: 1.15, ruido: 0.06 });
    // tufo na ponta (sempre) e, num galho sim outro não, um tufo menor no meio: rala, com vão entre os tufos
    const c = k % 2 ? copa2 : copa;
    partes.push({ geo: tufo(r, ponta[0], ponta[1] + 0.03, ponta[2], rTufo), cor: c, escuro: 0.5, claro: 1.0, ruido: 0.16, tremor: rTufo * 0.5 });
    if (tufos > 1 && k % 2 === 0) {
      const t = [meio[0] + Math.cos(b + 1.4) * 0.05, meio[1] + 0.04, meio[2] + Math.sin(b + 1.4) * 0.05];
      partes.push({ geo: tufo(r, t[0], t[1], t[2], rTufo * 0.72), cor: k % 4 ? copa : copa2, escuro: 0.52, claro: 1.0, ruido: 0.16, tremor: rTufo * 0.4 });
    }
  }
  return juntar(partes, sem);
}

/** Árvore torta: tronco que se divide em dois lances, cinco galhos tortos e tufos ralos nas pontas. ~120 triângulos. */
export function torta({ copa = '#6c6156', copa2, casca = '#3b3034', sem = 31 } = {}) {
  return galhada({ copa, copa2: copa2 || copa, casca, sem, ramos: 5, topoY: 0.42, lean: 0.12, alcance: 0.34, sobe: 0.16, tufos: 2, rTufo: 0.108, garfo: true });
}

/** Copa murcha em guarda-chuva: tronco reto e alto que se abre em seis galhos quase deitados, tufos chatos nas
 *  pontas e no meio (de cima: uma roda de raios com folha nas pontas, não uma chapa). ~130 triângulos. */
export function guardaChuva({ copa = '#5c5258', copa2, casca = '#352a30', sem = 37 } = {}) {
  return galhada({ copa, copa2: copa2 || copa, casca, sem, ramos: 6, topoY: 0.58, lean: 0.05, alcance: 0.4, sobe: 0.1, tufos: 2, rTufo: 0.11 });
}

/** Tronco caído: o comprimento é 1 (deitado em x), com a placa de raízes erguida numa ponta e dois tocos de galho. ~50 triângulos. */
export function troncoCaido({ casca = '#4a3d3a', miolo = '#8a7a64', sem = 41 } = {}) {
  const r = semente(sem);
  const corpo = new THREE.CylinderGeometry(0.075, 0.09, 1, 6, 1, true); corpo.rotateZ(Math.PI / 2); corpo.translate(0, 0.07, 0);
  const miolo1 = new THREE.CircleGeometry(0.075, 6); miolo1.rotateY(Math.PI / 2); miolo1.translate(0.5, 0.07, 0);
  // placa de raízes: disco irregular em pé na ponta grossa, com terra presa
  const raiz = new THREE.CircleGeometry(0.2, 7); raiz.rotateY(-Math.PI / 2);
  const pr = raiz.attributes.position; for (let i = 1; i < pr.count; i++) { pr.setY(i, pr.getY(i) * (0.7 + r() * 0.6)); pr.setZ(i, pr.getZ(i) * (0.8 + r() * 0.5)); }
  raiz.translate(-0.5, 0.14, 0);
  return juntar([
    { geo: corpo, cor: casca, escuro: 0.65, claro: 1.05, ruido: 0.1 },
    { geo: miolo1, cor: miolo, escuro: 1, claro: 1, ruido: 0.05 },
    { geo: raiz, cor: '#3e332c', escuro: 0.7, claro: 1, ruido: 0.12 },
    { geo: galho([0.1, 0.12, 0.05], [0.16, 0.3, 0.14], 0.025, 0.012, 3), cor: casca, escuro: 0.9, claro: 1.1, ruido: 0.05 },
    { geo: galho([-0.2, 0.12, -0.04], [-0.12, 0.26, -0.16], 0.025, 0.012, 3), cor: casca, escuro: 0.9, claro: 1.1, ruido: 0.05 },
  ], sem);
}

/** Toco: base de tronco cortada, topo lascado e três raízes. Altura 1 = raio ~0,7. ~36 triângulos. */
export function toco({ casca = '#45383a', miolo = '#9a8a70', sem = 43 } = {}) {
  const r = semente(sem);
  const t = new THREE.CylinderGeometry(0.5, 0.62, 1, 6, 1, true); t.translate(0, 0.5, 0);
  const pt = t.attributes.position; for (let i = 0; i < pt.count; i++) if (pt.getY(i) > 0.9) pt.setY(i, 0.8 + r() * 0.35);
  const topo = new THREE.CircleGeometry(0.5, 6); topo.rotateX(-Math.PI / 2); topo.translate(0, 0.86, 0);
  const partes = [{ geo: t, cor: casca, escuro: 0.65, claro: 1.0, ruido: 0.1 }, { geo: topo, cor: miolo, escuro: 1, claro: 1, ruido: 0.06 }];
  for (let k = 0; k < 3; k++) { const a = k * 2.1 + r(); partes.push({ geo: galho([Math.cos(a) * 0.4, 0.25, Math.sin(a) * 0.4], [Math.cos(a) * 1.0, 0.0, Math.sin(a) * 1.0], 0.16, 0.05, 3), cor: casca, escuro: 0.7, claro: 0.95, ruido: 0.08 }); }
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
/** Pinheiro de longe: dois cones empilhados de 7 lados (14 triângulos). Um cone só lia como pirâmide no zoom médio. */
export function longeCone(copa, alturaBase = 0.12, raio = 0.34) {
  const a = new THREE.ConeGeometry(raio, 0.58, 7, 1, true); a.translate(0, alturaBase + 0.29, 0);
  const b = new THREE.ConeGeometry(raio * 0.72, 0.5, 7, 1, true); b.rotateY(0.45); b.translate(0, alturaBase + 0.38 + 0.25, 0);
  return juntar([{ geo: a, cor: copa, escuro: 0.5, claro: 1.05, ruido: 0.05 }, { geo: b, cor: copa, escuro: 0.62, claro: 1.15, ruido: 0.05 }], 1);
}
/** Árvore seca: tronco e quatro galhos grossos (prismas de 3 lados), para ler de longe. ~30 triângulos. */
export function longeSeca(casca) {
  const partes = [{ geo: tronco(0.11, 0.06, 0.62, 3), cor: casca, escuro: 0.7, claro: 1, ruido: 0 }];
  for (let k = 0; k < 4; k++) {
    const g = new THREE.CylinderGeometry(0.03, 0.06, 0.5, 3, 1, true);
    g.translate(0, 0.25, 0); g.rotateZ(0.7); g.rotateY((k / 4) * Math.PI * 2 + 0.4); g.translate(0, 0.46 + k * 0.07, 0);
    partes.push({ geo: g, cor: casca, escuro: 0.8, claro: 1.1, ruido: 0 });
  }
  return juntar(partes, 1);
}
/** Árvore torta de longe: tronco inclinado e uma copa chata pendida para o lado. ~26 triângulos. */
// (rodada 8: de longe também deixa de ser uma chapa só: tronco e três tufos soltos, com vão entre eles, na mesma
// roda da galhada de perto, para a troca de versão não virar a árvore em laje)
const tufosLonge = (copa, casca, y, raio, rt) => {
  const partes = [{ geo: tronco(0.07, 0.045, y, 3), cor: casca, escuro: 0.75, claro: 1, ruido: 0 }];
  for (let k = 0; k < 3; k++) {
    const b = k * 2.09 + 0.3, x = Math.cos(b) * raio, z = Math.sin(b) * raio, yy = y + 0.06 + k * 0.03;
    const g = new THREE.OctahedronGeometry(rt, 0); g.scale(1.3, 0.62, 1.2); g.translate(x, yy, z);
    partes.push({ geo: g, cor: copa, escuro: 0.5, claro: 1.0, ruido: 0.05, centro: [x, yy - 0.04, z], achata: [1.3, 0.62, 1.2] });
    partes.push({ geo: galho([0, y, 0], [x * 0.9, yy, z * 0.9], 0.028, 0.014, 3), cor: casca, escuro: 0.9, claro: 1.1, ruido: 0 });
  }
  return juntar(partes, 1);
};
/** Árvore torta de longe: tronco, três galhos e três tufos soltos. ~42 triângulos. */
export function longeTorta(copa, casca) { return tufosLonge(copa, casca, 0.55, 0.24, 0.13); }
/** Guarda-chuva de longe: tronco fino, três galhos abertos e três tufos chatos. ~42 triângulos. */
export function longeGuardaChuva(copa, casca) { return tufosLonge(copa, casca, 0.62, 0.3, 0.14); }
/** Octaedro achatado (arbustos de longe): 8 triângulos. */
export function longeArbusto(cor) {
  const g = new THREE.OctahedronGeometry(0.55, 0); g.scale(1.1, 0.7, 1.1); g.translate(0, 0.36, 0);
  return juntar([{ geo: g, cor, escuro: 0.6, claro: 1.1, ruido: 0.05 }], 1);
}
