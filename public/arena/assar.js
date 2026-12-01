// "Assar" um personagem KayKit: congelar poses da animação em geometria comum.
//
// Por quê: um personagem animado de verdade custa uma chamada de desenho por peça (9 peças) e não se
// instancia. As tropas são dezenas; as estátuas, de pedra. Então, no carregamento, tocamos a animação,
// lemos os vértices já deformados pelo esqueleto em alguns quadros e guardamos cada quadro como uma
// geometria. Uma tropa andando troca de quadro; cada quadro é uma InstancedMesh (1 chamada para todas).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as clonarComEsqueleto } from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const BASE = '/assets/kaykit';
const carregador = new GLTFLoader();
const cache = new Map();
const abrir = (u) => { if (!cache.has(u)) cache.set(u, new Promise((ok, falha) => carregador.load(`${BASE}/${u}`, ok, undefined, falha))); return cache.get(u); };
let clipes = null;
async function todosClipes() {
  if (!clipes) clipes = Promise.all(['General', 'MovementBasic', 'Simulation', 'Tools'].map((n) => abrir(`animations/Rig_Medium_${n}.glb`))).then((gs) => {
    const m = new Map(); for (const g of gs) for (const c of g.animations) if (!m.has(c.name)) m.set(c.name, c); return m;
  });
  return clipes;
}

/**
 * Devolve { quadros: [BufferGeometry], materiais: [Material], altura } com os pés em y = 0.
 * opcoes: { clipe: 'Walking_A', n: 6, ocultar: ['Cape'], inicio: 0, fim: 1 }
 */
export async function assar(arquivo, { clipe = 'Idle_A', n = 1, ocultar = [], inicio = 0, fim = 1 } = {}) {
  const [g, mapa] = await Promise.all([abrir(`characters/${arquivo}`), todosClipes()]);
  const modelo = clonarComEsqueleto(g.scene);
  const malhas = [];
  modelo.traverse((o) => { if (o.isSkinnedMesh) { const suf = o.name.split('_').pop(); if (!ocultar.includes(suf)) malhas.push(o); } });
  const mixer = new THREE.AnimationMixer(modelo);
  const c = mapa.get(clipe);
  const acao = c ? mixer.clipAction(c) : null;
  acao?.play();
  // materiais distintos viram grupos (os esqueletos têm olhos num material à parte)
  const materiais = [];
  for (const m of malhas) if (!materiais.includes(m.material)) materiais.push(m.material);
  const quadros = [];
  const v = new THREE.Vector3();
  let minY = Infinity, maxY = -Infinity;
  for (let q = 0; q < n; q++) {
    if (acao) { mixer.setTime((inicio + (fim - inicio) * (q / n)) * c.duration); }
    modelo.updateMatrixWorld(true);
    const porMat = materiais.map(() => []);
    for (const m of malhas) {
      m.skeleton.update();
      const src = m.geometry, cont = src.attributes.position.count;
      const pos = new Float32Array(cont * 3);
      for (let i = 0; i < cont; i++) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); pos.set([v.x, v.y, v.z], i * 3); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      // todas as peças com os mesmos atributos (posição, normal, uv) e sem índice, para poderem se fundir
      geo.setAttribute('uv', src.attributes.uv ? src.attributes.uv.clone() : new THREE.BufferAttribute(new Float32Array(cont * 2), 2));
      if (src.index) geo.setIndex(src.index.clone());
      geo.computeVertexNormals();
      porMat[materiais.indexOf(m.material)].push(geo.index ? geo.toNonIndexed() : geo);
    }
    const partes = porMat.filter((l) => l.length).map((lista) => mergeGeometries(lista, false));
    const geo = partes.length > 1 ? mergeGeometries(partes, true) : partes[0];
    geo.computeBoundingBox();
    minY = Math.min(minY, geo.boundingBox.min.y); maxY = Math.max(maxY, geo.boundingBox.max.y);
    quadros.push(geo);
  }
  // pés no chão pelo primeiro quadro (o pulo de um quadro não levanta os outros)
  const pe = quadros[0].boundingBox.min.y;
  for (const q of quadros) { q.translate(0, -pe, 0); q.computeBoundingSphere(); }
  for (const m of materiais) { m.metalness = 0; m.roughness = 0.9; }
  return { quadros, materiais, altura: maxY - minY };
}
