// Os sete corpos das tropas (rodada 2 do elenco): cada tipo de onda ganha silhueta própria, que se reconhece em
// tons de cinza, pelo que carrega, pela postura e pelo passo. O corpo é um personagem KayKit (CC0, já no
// repositório) e a peça que ele carrega é feita aqui, por código, presa ao osso da mão (ou ao peito, ou à raiz)
// em cada quadro assado. Nada baixado.
//
//   criação   (feat)     Knight      porta-flâmula: haste alta nas costas com a flâmula, espada curta; passo firme
//   correção  (fix)      Knight      escudo-torre no braço esquerdo, quase da altura dele; passo largo e baixo
//   reforma   (refactor) Barbarian   martelo de duas mãos, cabeça de bloco; maior; passo pesado
//   ligeira   (perf)     Rogue       duas lâminas; menor; corre em vez de marchar
//   vigia     (test)     Ranger      arco alto na mão esquerda; ataca de longe (o gesto de soltar)
//   escribas  (docs)     Mage        cajado com lanterna acesa no alto; passo lento
//   sapadores (chore)    Rogue_Hooded carrinho de mão à frente, picareta no golpe
//
// Como o assar.js do mapa, cada quadro vira uma geometria comum (uma InstancedMesh por quadro: uma chamada para
// todas as tropas daquele quadro). A peça é um grupo de material à parte (pedra, madeira e metal em cor de
// vértice; a lanterna em luz), para a tinta do tipo não apagar a forma.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as clonarComEsqueleto } from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const BASE = '/assets/kaykit';
const carregador = new GLTFLoader();
const cache = new Map();
const abrir = (u) => { if (!cache.has(u)) cache.set(u, new Promise((ok, falha) => carregador.load(`${BASE}/${u}`, ok, undefined, falha))); return cache.get(u); };
let clipes = null;
function todosClipes() {
  if (!clipes) clipes = Promise.all(['General', 'MovementBasic', 'Simulation', 'Tools'].map((n) => abrir(`animations/Rig_Medium_${n}.glb`))).then((gs) => {
    const m = new Map(); for (const g of gs) for (const c of g.animations) if (!m.has(c.name)) m.set(c.name, c); return m;
  });
  return clipes;
}

// ---------- as peças, feitas por código (unidades do modelo: o personagem tem ~1,85 de altura) ----------
const MADEIRA = '#6b4a2c', METAL = '#cfd4da', ESCURO = '#2a2420', COURO = '#8a5a34', CLARO = '#efe6d2';
function pintar(geo, hex) {
  const g = geo.index ? geo.toNonIndexed() : geo; const c = new THREE.Color(hex), n = g.attributes.position.count;
  const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); g.deleteAttribute('normal'); return g;
}
const juntar = (lista) => { const g = mergeGeometries(lista.map(([geo, hex]) => pintar(geo, hex)), false); g.computeVertexNormals(); return g; };
const caixa = (w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z); return g; };
const cil = (r1, r2, h, x = 0, y = 0, z = 0, seg = 6, rx = 0, rz = 0) => { const g = new THREE.CylinderGeometry(r1, r2, h, seg); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return g; };

// Cada peça: { osso, geo, luz? }. No referencial da peça, +Y é a direção do antebraço (do cotovelo à mão) e +Z
// a frente do corpo; com osso 'raiz' ou 'peito', +Y é o alto do mundo.
const PECAS = {
  // porta-flâmula: haste nas costas que passa 1 m da cabeça, flâmula de duas pontas; espada curta na direita
  flamula: () => [
    { osso: 'peito', geo: juntar([[cil(0.035, 0.035, 2.3, 0, 0.75, -0.32), MADEIRA], [caixa(0.6, 0.42, 0.03, 0.3, 1.68, -0.32), CLARO], [caixa(0.24, 0.2, 0.03, 0.66, 1.58, -0.32, 0, 0, 0.5), CLARO], [cil(0.07, 0.07, 0.08, 0, 1.92, -0.32, 8), METAL]]) },
    { osso: 'mao.r', geo: juntar([[caixa(0.06, 0.62, 0.02, 0, 0.36, 0), METAL], [caixa(0.24, 0.05, 0.06, 0, 0.04, 0), ESCURO]]) },
  ],
  // escudo-torre: retângulo alto com bossa e bordas, preso no antebraço esquerdo, de frente
  escudo: () => [
    { osso: 'braco.l', geo: (() => { const g = juntar([[caixa(0.7, 1.1, 0.07, 0, 0.0, 0), '#8f8578'], [caixa(0.76, 0.08, 0.1, 0, 0.53, 0), ESCURO], [caixa(0.76, 0.08, 0.1, 0, -0.53, 0), ESCURO], [caixa(0.08, 1.12, 0.1, 0.36, 0, 0), ESCURO], [caixa(0.08, 1.12, 0.1, -0.36, 0, 0), ESCURO], [caixa(0.1, 0.9, 0.04, 0, 0, 0.05), ESCURO], [cil(0.13, 0.15, 0.1, 0, 0.05, 0.06, 8, Math.PI / 2), METAL]]); g.scale(1.25, 1, 1); g.rotateX(-0.55); g.rotateY(0.5); g.translate(0.15, 0.05, 0.42); return g; })(), fixo: 'frente' },
    { osso: 'mao.r', geo: juntar([[caixa(0.06, 0.5, 0.02, 0, 0.3, 0), METAL]]) },
  ],
  // martelo de duas mãos: cabo longo e cabeça de bloco (lê como martelo de longe)
  martelo: () => [
    { osso: 'mao.r', geo: juntar([[cil(0.04, 0.04, 1.25, 0, 0.42, 0), MADEIRA], [caixa(0.52, 0.32, 0.32, 0, 1.02, 0), METAL], [caixa(0.56, 0.06, 0.36, 0, 1.02, 0), ESCURO]]) },
  ],
  // duas lâminas curvas, uma em cada mão
  laminas: () => [
    // (rodada 3: lâminas largas e grossas, com dorso escuro e guarda em cruz: em cinza, a ligeira lia como de mãos vazias)
    { osso: 'mao.r', geo: juntar([[caixa(0.2, 0.86, 0.07, 0, 0.5, 0.04, 0.22), METAL], [caixa(0.07, 0.84, 0.09, 0.09, 0.5, 0.04, 0.22), ESCURO], [caixa(0.32, 0.07, 0.1, 0, 0.06, 0), ESCURO]]) },
    { osso: 'mao.l', geo: juntar([[caixa(0.2, 0.86, 0.07, 0, 0.5, 0.04, 0.22), METAL], [caixa(0.07, 0.84, 0.09, 0.09, 0.5, 0.04, 0.22), ESCURO], [caixa(0.32, 0.07, 0.1, 0, 0.06, 0), ESCURO]]) },
  ],
  // arco alto: um arco de madeira com a corda, na mão esquerda, de pé
  arco: () => {
    const curva = new THREE.TorusGeometry(0.62, 0.035, 4, 14, Math.PI * 0.9); curva.rotateZ(Math.PI * 0.55); curva.rotateY(Math.PI / 2);
    return [{ osso: 'mao.l', geo: juntar([[curva.translate(0, 0, -0.12), MADEIRA], [caixa(0.012, 1.2, 0.012, 0, 0, 0.42), CLARO]]), fixo: 'alto' }];
  },
  // cajado com lanterna: a lanterna acende (luz: miolo claro, lê como "quem ilumina")
  lanterna: () => [
    { osso: 'mao.l', geo: juntar([[cil(0.035, 0.04, 1.9, 0, 0.55, 0), MADEIRA], [caixa(0.26, 0.05, 0.05, 0.1, 1.5, 0), ESCURO], [caixa(0.32, 0.06, 0.32, 0.22, 1.38, 0), ESCURO], [caixa(0.32, 0.06, 0.32, 0.22, 1.04, 0), ESCURO], [cil(0.02, 0.12, 0.14, 0.22, 1.47, 0, 4), ESCURO]]), fixo: 'alto' },
    { osso: 'mao.l', geo: juntar([[caixa(0.26, 0.3, 0.26, 0.22, 1.21, 0), '#fff2b0']]), fixo: 'alto', luz: true },
  ],
  // carrinho de mão à frente do corpo (caixa, roda e dois braços) e picareta na direita
  carrinho: () => {
    const roda = new THREE.CylinderGeometry(0.2, 0.2, 0.08, 10); roda.rotateZ(Math.PI / 2); roda.translate(0, 0.2, 1.05);
    return [
      { osso: 'raiz', geo: juntar([[caixa(0.62, 0.32, 0.62, 0, 0.52, 0.78, -0.12), COURO], [caixa(0.66, 0.05, 0.66, 0, 0.7, 0.78, -0.12), ESCURO], [roda, ESCURO], [caixa(0.05, 0.05, 0.75, 0.26, 0.62, 0.3, -0.35), MADEIRA], [caixa(0.05, 0.05, 0.75, -0.26, 0.62, 0.3, -0.35), MADEIRA], [caixa(0.5, 0.18, 0.4, 0, 0.78, 0.78), '#8d8a80']]) },
      { osso: 'mao.r', geo: juntar([[cil(0.03, 0.03, 0.8, 0, 0.3, 0), MADEIRA], [caixa(0.5, 0.06, 0.06, 0, 0.66, 0, 0, 0, 0.25), METAL]]), so: 'luta' },
    ];
  },
};

export const CORPOS = {
  feat: { arquivo: 'Knight.glb', ocultar: ['Cape', 'HelmetVisor'], pecas: 'flamula', anda: 'Walking_A', luta: 'Chop', espera: 'Idle_A', escala: 1, passo: 1.5, golpe: 1.3 },
  fix: { arquivo: 'Knight.glb', ocultar: ['Cape'], pecas: 'escudo', anda: 'Walking_B', luta: 'Chop', espera: 'Idle_B', escala: 1, passo: 1.4, golpe: 1.1 },
  refactor: { arquivo: 'Barbarian.glb', ocultar: [], pecas: 'martelo', anda: 'Walking_C', luta: 'Chop', espera: 'Idle_A', escala: 1.12, passo: 1.1, golpe: 0.85 },
  perf: { arquivo: 'Rogue.glb', ocultar: ['Cape'], pecas: 'laminas', anda: 'Running_A', luta: 'Chop', espera: 'Idle_B', escala: 0.9, passo: 2.3, golpe: 1.8 },
  test: { arquivo: 'Ranger.glb', ocultar: ['Cape'], pecas: 'arco', anda: 'Walking_A', luta: 'Throw', espera: 'Idle_A', escala: 1, passo: 1.5, golpe: 1.0 },
  docs: { arquivo: 'Mage.glb', ocultar: [], pecas: 'lanterna', anda: 'Walking_C', luta: 'Use_Item', espera: 'Idle_B', escala: 1, passo: 1.1, golpe: 0.9 },
  chore: { arquivo: 'Rogue_Hooded.glb', ocultar: ['Cape', 'Mask'], pecas: 'carrinho', anda: 'Walking_B', luta: 'Pickaxe', espera: 'Idle_A', escala: 0.97, passo: 1.3, golpe: 1.0 },
};

// (o GLTFLoader tira o ponto dos nomes: 'handslot.r' vira 'handslotr')
const OSSO = { 'mao.r': ['handslotr', 'lowerarmr'], 'mao.l': ['handslotl', 'lowerarml'], 'braco.l': ['lowerarml', 'upperarml'], peito: ['chest', null], raiz: ['root', null] };
// as peças foram desenhadas para um corpo de 1,85; os KayKit têm de 2,2 a 2,6 de altura no modelo
const PECA_K = 1.3;
const matPeca = new THREE.MeshLambertMaterial({ vertexColors: true });
const matLuz = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });

/**
 * Assa um corpo: { quadros: [BufferGeometry], materiais, altura } com os pés em y = 0. A peça entra como mais um
 * grupo de material (madeira e metal; a luz, num grupo de luz).
 */
export async function assarCorpo(tipo, pose, n) {
  const D = CORPOS[tipo], clipe = D[pose];
  const [g, mapa] = await Promise.all([abrir(`characters/${D.arquivo}`), todosClipes()]);
  const modelo = clonarComEsqueleto(g.scene);
  const malhas = [], ossos = {};
  modelo.traverse((o) => {
    if (o.isSkinnedMesh) { const suf = o.name.split('_').pop(); if (!D.ocultar.includes(suf)) malhas.push(o); }
    if (o.isBone) ossos[o.name] = o;
  });
  const mixer = new THREE.AnimationMixer(modelo);
  const c = mapa.get(clipe);
  const acao = c ? mixer.clipAction(c) : null; acao?.play();
  const materiais = [];
  for (const m of malhas) if (!materiais.includes(m.material)) materiais.push(m.material);
  const pecas = PECAS[D.pecas]().filter((p) => !p.so || p.so === pose);
  const temLuz = pecas.some((p) => p.luz);
  let alturaCorpo = 1.85;
  const quadros = [], v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), m4 = new THREE.Matrix4();
  const eixoY = new THREE.Vector3(), eixoZ = new THREE.Vector3(), eixoX = new THREE.Vector3();
  for (let q = 0; q < n; q++) {
    if (acao) mixer.setTime((q / n) * c.duration);
    modelo.updateMatrixWorld(true);
    const porMat = materiais.map(() => []);
    for (const m of malhas) {
      m.skeleton.update();
      const src = m.geometry, cont = src.attributes.position.count, pos = new Float32Array(cont * 3);
      for (let i = 0; i < cont; i++) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); pos.set([v.x, v.y, v.z], i * 3); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('uv', src.attributes.uv ? src.attributes.uv.clone() : new THREE.BufferAttribute(new Float32Array(cont * 2), 2));
      if (src.index) geo.setIndex(src.index.clone());
      geo.computeVertexNormals();
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3));
      porMat[materiais.indexOf(m.material)].push(geo.index ? geo.toNonIndexed() : geo);
    }
    // as peças: o referencial vem dos ossos neste quadro
    const solidas = [], luzes = [];
    for (const p of pecas) {
      const [nomeA, nomeB] = OSSO[p.osso];
      const A = ossos[nomeA]; if (!A) continue;
      A.getWorldPosition(a);
      if (nomeB && !p.fixo) {
        ossos[nomeB].getWorldPosition(b);
        eixoY.subVectors(a, b).normalize();
        eixoZ.set(0, 0, 1).addScaledVector(eixoY, -eixoY.z); if (eixoZ.lengthSq() < 1e-4) eixoZ.set(0, 1, 0); eixoZ.normalize();
        eixoX.crossVectors(eixoY, eixoZ).normalize();
        m4.makeBasis(eixoX, eixoY, eixoZ).setPosition(p.osso === 'braco.l' ? a.clone().add(b).multiplyScalar(0.5) : a);
      } else if (p.fixo === 'frente' && nomeB) {
        ossos[nomeB].getWorldPosition(b);
        m4.makeTranslation(...a.clone().add(b).multiplyScalar(0.5).toArray());
      } else if (p.osso === 'raiz') m4.identity();
      else m4.makeTranslation(a.x, a.y, a.z);
      const geo = p.geo.clone().scale(PECA_K, PECA_K, PECA_K).applyMatrix4(m4);
      geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
      (p.luz ? luzes : solidas).push(geo);
    }
    const partes = porMat.filter((l) => l.length).map((lista) => mergeGeometries(lista, false));
    if (q === 0) { const bb = new THREE.Box3(); for (const pt of partes) { pt.computeBoundingBox(); bb.union(pt.boundingBox); } alturaCorpo = bb.max.y - bb.min.y; }
    if (solidas.length) partes.push(mergeGeometries(solidas, false));
    if (luzes.length) partes.push(mergeGeometries(luzes, false));
    const geo = mergeGeometries(partes, true);
    geo.computeBoundingBox();
    quadros.push(geo);
  }
  const pe = quadros[0].boundingBox.min.y;
  let altura = 0;
  for (const q of quadros) { q.translate(0, -pe, 0); q.computeBoundingSphere(); altura = Math.max(altura, q.boundingBox.max.y - q.boundingBox.min.y); }
  // a altura é a do corpo (sem a peça alta): a escala da tropa é pela pessoa, não pela haste
  const mats = materiais.map((m) => { const k = m.clone(); k.metalness = 0; k.roughness = 0.9; k.vertexColors = false; return k; });
  mats.push(matPeca); if (temLuz) mats.push(matLuz);
  return { quadros, materiais: mats, altura: alturaCorpo, alturaComPeca: altura };
}
