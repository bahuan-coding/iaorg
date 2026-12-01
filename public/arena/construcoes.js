// As construções e os objetos do mapa: torres, quartéis, Núcleos, fontes, muralhas das bases, pontes,
// covas do rio, acampamentos, ruínas, estátuas, lampiões, estandartes e cercas.
//
// Peças KayKit (CC0) em instâncias, com a escala de um mesmo mundo: herói ~2,1 de altura, torre ~9,
// quartel ~5, Núcleo ~15. Do nosso lado, construções verdes com ouro; do lado deles, as vermelhas com o
// atlas recolorido (gastas, roxo e brasa). O que é nosso de verdade (fonte, cristal do Núcleo, anel de
// runas) é feito por código, porque é onde mora o brilho com significado.
import * as THREE from 'three';
import { R, ALTO, AGUA, LARG_ROTA, TORRES, QUARTEIS, NUCLEO, FONTE, COVAS, ACAMPAMENTOS, RUINAS, PONTES, PEDRAS, VAUS, ROTAS, naCurva, plato, S1, ladoDe } from './planta.js';
import { amostrar } from './terreno.js';
import { semente } from './ruido.js';
import { pecas, instanciar, materialDeles, medir } from './modelos.js';
import { assar } from './assar.js';

export const ESCALA_PREDIO = 2.6;
const COR = {
  nos: '#ffd27a', nosLuz: '#ffe7a3', nosAgua: '#7ff3e4',
  eles: '#c25cff', elesLuz: '#ff6a3d', elesAgua: '#9a62c8',
};

/** Disco de brilho que sempre olha para a câmera (fonte, Núcleo, chamas). */
export function brilho(cor, tamanho, opacidade = 0.8) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: cor, transparent: true, opacity: opacidade, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  s.scale.setScalar(tamanho);
  return s;
}

/** Chão da cova do rio: anéis de lajes em volta de um centro, rejunte escuro, musgo e lajes faltando. */
let texCova = null;
function lajesDaCova() {
  if (texCova) return texCova;
  const T = 512, c = document.createElement('canvas'); c.width = c.height = T;
  const x = c.getContext('2d'), r = semente(91), m = T / 2;
  x.fillStyle = '#3c3a36'; x.fillRect(0, 0, T, T); // rejunte
  const aneis = [[0, 34], [38, 92], [96, 152], [156, 206], [210, 256]];
  aneis.forEach(([r0, r1], ia) => {
    const n = ia === 0 ? 1 : 6 + ia * 5, giro = r() * 6.3;
    for (let k = 0; k < n; k++) {
      const a0 = giro + (k / n) * Math.PI * 2 + 0.018, a1 = giro + ((k + 1) / n) * Math.PI * 2 - 0.018;
      const falta = ia > 1 && r() < 0.06;
      const tom = 112 + Math.floor(r() * 34), musgo = r() < 0.22;
      x.fillStyle = falta ? '#4a4638' : musgo ? `rgb(${tom - 22},${tom - 4},${tom - 34})` : `rgb(${tom},${tom - 3},${tom - 10})`;
      x.beginPath();
      if (ia === 0) x.arc(m, m, r1 - 3, 0, Math.PI * 2);
      else { x.arc(m, m, r1 - 3, a0, a1); x.arc(m, m, r0 + 3, a1, a0, true); }
      x.closePath(); x.fill();
    }
  });
  texCova = new THREE.CanvasTexture(c); texCova.colorSpace = THREE.SRGBColorSpace;
  return texCova;
}

const o3rTmp = new THREE.Object3D();
export async function criarConstrucoes({ campos, altura, pesado }) {
  const g = new THREE.Group(); g.name = 'construcoes';
  const r = semente(19);
  const alt = (x, z) => altura(x, z);
  const S = ESCALA_PREDIO;
  const animados = []; // coisas que giram ou pulsam (cristais, anéis, chamas)
  const luzes = [];   // pontos de luz noturna: { pos: Vector3, cor, tam }

  // ---------- torres ----------
  const [baseV, torreAV, torreBV, catV, baseR, torreAR, torreBR, catR] = await Promise.all([
    'building_tower_base_green', 'building_tower_A_green', 'building_tower_B_green', 'building_tower_catapult_green',
    'building_tower_base_red', 'building_tower_A_red', 'building_tower_B_red', 'building_tower_catapult_red',
  ].map((n) => pecas(`medieval/${n}.gltf`)));
  const altBase = medir(baseV).max.y;
  const itensTorre = { nos: { base: [], A: [], B: [], cat: [] }, eles: { base: [], A: [], B: [], cat: [] } };
  const torres = [];
  for (const t of TORRES) {
    const [x, z] = t.pos, y = alt(x, z);
    // a torre olha para a rota (para o lado do inimigo)
    const alvo = t.rota >= 0 ? naCurva(ROTAS[t.rota], t.s) : { x: 0, z: 0 };
    const ry = Math.atan2(alvo.x - x, alvo.z - z) + (t.lado === 'eles' ? Math.PI : 0) * 0;
    const L = itensTorre[t.lado];
    const s = t.tier === 4 ? S * 1.05 : S;
    L.base.push({ x, y: y - 0.1, z, ry, s });
    const topo = t.tier === 4 ? 'cat' : t.tier === 3 ? 'B' : 'A';
    L[topo].push({ x, y: y - 0.1 + altBase * s * 0.98, z, ry, s });
    torres.push({ ...t, y, topo: new THREE.Vector3(x, y + altBase * s + (topo === 'B' ? 2.49 : topo === 'A' ? 2.19 : 1.5) * s, z), inst: { lado: t.lado, tipo: topo, i: L[topo].length - 1, iBase: L.base.length - 1 } });
  }
  const malhasTorre = {};
  for (const lado of ['nos', 'eles']) {
    const m = lado === 'eles' ? materialDeles : undefined, L = itensTorre[lado];
    const pc = lado === 'nos' ? { base: baseV, A: torreAV, B: torreBV, cat: catV } : { base: baseR, A: torreAR, B: torreBR, cat: catR };
    for (const k of ['base', 'A', 'B', 'cat']) { const grp = instanciar(pc[k], L[k], { material: m, nome: `torre-${lado}-${k}` }); g.add(grp); malhasTorre[`${lado}-${k}`] = { grupo: grp, itens: L[k] }; }
  }

  // ---------- ruínas das torres que caem ----------
  // Cada torre já nasce com a sua ruína pronta e escondida (entulho e chão queimado em instâncias, escala zero).
  // Quando a torre cai, o topo desaba em pouco mais de um segundo (afunda e tomba), a base fica pela metade,
  // inclinada, e a ruína aparece em volta: quem olha o mapa vê onde houve batalha. vida.js solta a fumaça.
  // a ruína é feita por código: o anel de pedra quebrado do pé da torre (topo serrilhado) e blocos caídos em
  // volta, na pedra de cada lado, mais o chão queimado. Cada torre tem a sua, escondida até a queda.
  const ruinaDe = new Map(), itQueimado = [];
  const pedraRuina = { nos: new THREE.MeshStandardMaterial({ color: '#cfc7b4', roughness: 0.95, flatShading: true }), eles: new THREE.MeshStandardMaterial({ color: '#5f566b', roughness: 0.95, flatShading: true }) };
  for (const t of torres) {
    const grupo = new THREE.Group(); grupo.visible = false; grupo.name = 'ruina';
    const anel = new THREE.CylinderGeometry(2.05, 2.4, 2, 9, 1, true), pa = anel.attributes.position;
    for (let i = 0; i < pa.count; i++) if (pa.getY(i) > 0) pa.setY(i, -1 + 0.6 + r() * 2.3); // topo quebrado em alturas diferentes
    anel.computeVertexNormals(); anel.translate(0, 1, 0);
    const m = new THREE.Mesh(anel, pedraRuina[t.lado]); m.material.side = THREE.DoubleSide; m.castShadow = true; m.receiveShadow = true; grupo.add(m);
    const blocos = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), pedraRuina[t.lado], 12);
    for (let k = 0; k < 12; k++) {
      const a = r() * 6.3, d = k < 4 ? 0.6 + r() * 0.9 : 2.2 + r() * 2.2, x = Math.cos(a) * d, z = Math.sin(a) * d;
      const sx = 0.55 + r() * 0.5, sy = 0.4 + r() * 0.35;
      o3rTmp.position.set(x, alt(t.pos[0] + x, t.pos[1] + z) - t.y + sy * 0.3 + (k < 4 ? 0.4 : 0), z); o3rTmp.rotation.set(r() * 0.6, r() * 6.3, r() * 0.6); o3rTmp.scale.set(sx, sy, sx * (0.8 + r() * 0.5)); o3rTmp.updateMatrix();
      blocos.setMatrixAt(k, o3rTmp.matrix);
    }
    blocos.instanceMatrix.needsUpdate = true; blocos.castShadow = true; blocos.receiveShadow = true; blocos.computeBoundingSphere(); grupo.add(blocos);
    grupo.position.set(t.pos[0], t.y - 0.1, t.pos[1]);
    g.add(grupo);
    ruinaDe.set(t.id, { grupo, queimado: itQueimado.length });
    itQueimado.push({ x: t.pos[0], y: t.y + 0.07, z: t.pos[1], ry: r() * 6.3, s: 9 + r() * 2 });
  }
  const queimadoTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 32);
    gr.addColorStop(0, 'rgba(20,16,14,0.8)'); gr.addColorStop(0.55, 'rgba(30,24,20,0.5)'); gr.addColorStop(1, 'rgba(30,24,20,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  })();
  const discoG = new THREE.PlaneGeometry(1, 1); discoG.rotateX(-Math.PI / 2);
  const grpQueimado = instanciar([{ geo: discoG, mat: new THREE.MeshBasicMaterial({ map: queimadoTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }) }], itQueimado, { sombra: false, nome: 'queimado' });
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0), mtx = new THREE.Matrix4(), o3r = new THREE.Object3D();
  const guardar = (grp) => grp.children.map((m) => Float32Array.from(m.instanceMatrix.array));
  const origQueimado = guardar(grpQueimado);
  // nada da ruína é desenhado antes de a torre cair: a contagem começa em zero e cresce a cada queda
  for (const m of grpQueimado.children) m.count = 0;
  const restaurar = (grp, orig, i) => grp.children.forEach((m, k) => { mtx.fromArray(orig[k], i * 16); m.setMatrixAt(m.count, mtx); m.count++; m.instanceMatrix.needsUpdate = true; });
  g.add(grpQueimado);
  const quedas = new Map(), caidas = new Set(); // id -> instante em que caiu; as que já terminaram de cair
  function poseTopo(t, k) {
    // k de 0 a 1: o topo afunda na base e tomba para um lado
    const it = malhasTorre[`${t.lado}-${t.inst.tipo}`].itens[t.inst.i];
    o3r.position.set(it.x + k * 1.2, it.y - k * k * it.s * 2.6, it.z); o3r.rotation.set(k * 0.9, it.ry, k * 0.35); o3r.scale.setScalar(it.s); o3r.updateMatrix();
    for (const m of malhasTorre[`${t.lado}-${t.inst.tipo}`].grupo.children) { m.setMatrixAt(t.inst.i, k >= 1 ? ZERO : o3r.matrix); m.instanceMatrix.needsUpdate = true; }
  }
  function derrubar(id, agora) {
    const t = torres.find((x) => x.id === id);
    if (!t || quedas.has(id)) return;
    quedas.set(id, agora);
    // a base desaparece debaixo do monte de entulho (o modelo da base tem telhado: pela metade, parecia um chapéu)
    for (const m of malhasTorre[`${t.lado}-base`].grupo.children) { m.setMatrixAt(t.inst.iBase, ZERO); m.instanceMatrix.needsUpdate = true; }
    const rd = ruinaDe.get(id);
    rd.grupo.visible = true;
    restaurar(grpQueimado, origQueimado, rd.queimado);
  }
  animados.push((t, estado) => {
    if (!estado) return;
    for (const tr of estado.torres) if (tr.caida && !quedas.has(tr.id)) {
      derrubar(tr.id, t);
      // caiu antes de a página abrir (partida adiantada): já aparece no chão, sem a animação da queda
      if (estado.tempo - (tr.caidaT ?? estado.tempo) > 2) { poseTopo(torres.find((x) => x.id === tr.id), 1); caidas.add(tr.id); }
    }
    for (const [id, t0] of quedas) { if (caidas.has(id)) continue; const k = Math.min(1, (t - t0) / 1.4); poseTopo(torres.find((x) => x.id === id), k); if (k >= 1) caidas.add(id); }
  });

  // ---------- quartéis ----------
  const [quartelV, quartelR, arcoV, arcoR] = await Promise.all(['barracks_green', 'barracks_red', 'archeryrange_green', 'archeryrange_red'].map((n) => pecas(`medieval/building_${n}.gltf`)));
  for (const lado of ['nos', 'eles']) {
    const qs = QUARTEIS.filter((q) => q.lado === lado), m = lado === 'eles' ? materialDeles : undefined;
    const it1 = qs.map((q) => ({ x: q.pos[0], y: alt(q.pos[0], q.pos[1]) - 0.15, z: q.pos[1], ry: Math.atan2(q.saida[0] - q.pos[0], q.saida[1] - q.pos[1]), s: S * 1.25 }));
    const it2 = qs.map((q) => ({ x: q.pos2[0], y: alt(q.pos2[0], q.pos2[1]) - 0.15, z: q.pos2[1], ry: Math.atan2(q.saida[0] - q.pos2[0], q.saida[1] - q.pos2[1]), s: S * 1.15 }));
    g.add(instanciar(lado === 'nos' ? quartelV : quartelR, it1, { material: m, nome: `quartel-${lado}` }));
    g.add(instanciar(lado === 'nos' ? arcoV : arcoR, it2, { material: m, nome: `arqueiros-${lado}` }));
  }

  // ---------- Núcleos: castelo + cristal + anel de runas ----------
  const [casteloV, casteloR] = await Promise.all([pecas('medieval/building_castle_green.gltf'), pecas('medieval/building_castle_red.gltf')]);
  const nucleos = {};
  for (const lado of ['nos', 'eles']) {
    const [x, z] = NUCLEO[lado], y = alt(x, z), sc = S * 1.45;
    const ry = lado === 'nos' ? Math.PI * 0.75 : -Math.PI * 0.25;
    g.add(instanciar(lado === 'nos' ? casteloV : casteloR, [{ x, y: y - 0.2, z, ry, s: sc }], { material: lado === 'eles' ? materialDeles : undefined, nome: `nucleo-${lado}` }));
    const topoY = y + 3.98 * sc;
    const cor = lado === 'nos' ? COR.nos : COR.eles;
    // plataforma de pedra em volta, com degraus
    const pedraMat = new THREE.MeshStandardMaterial({ color: lado === 'nos' ? '#d8cfb8' : '#4c4452', roughness: 0.92, flatShading: true });
    for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(9.5 - k * 1.3, 10 - k * 1.3, 0.45, 10), pedraMat); m.position.set(x, y + 0.1 + k * 0.42, z); m.receiveShadow = true; m.castShadow = true; g.add(m); }
    const cristalMat = new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 0.75, roughness: 0.3, flatShading: true });
    const cristal = new THREE.Mesh(new THREE.OctahedronGeometry(1.5, 0), cristalMat); cristal.scale.y = 1.9; cristal.position.set(x, topoY + 3.2, z); g.add(cristal);
    const anelMat = new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.7, toneMapped: false });
    const anelChaoMat = new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.32, toneMapped: false, depthWrite: false });
    const anel = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.12, 6, 48), anelMat); anel.rotation.x = Math.PI / 2; anel.position.set(x, topoY + 3.2, z); g.add(anel);
    const anel2 = new THREE.Mesh(new THREE.TorusGeometry(10.4, 0.1, 3, 64), anelChaoMat); anel2.rotation.x = Math.PI / 2; anel2.position.set(x, y + 1.42, z); g.add(anel2);
    // runas no chão: oito pedras acesas na borda da plataforma
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; const pm = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.8), cristalMat); pm.position.set(x + Math.cos(a) * 7.6, y + 1.32, z + Math.sin(a) * 7.6); pm.rotation.y = -a; g.add(pm); }
    const halo = brilho(cor, 6.5, 0.4); halo.position.set(x, topoY + 3.2, z); g.add(halo);
    animados.push((t) => { cristal.rotation.y = t * 0.6; cristal.position.y = topoY + 3.2 + Math.sin(t * 1.3) * 0.35; anel.rotation.z = t * 0.4; anel.position.y = cristal.position.y; halo.position.y = cristal.position.y; halo.material.opacity = 0.32 + Math.sin(t * 2) * 0.08; });
    nucleos[lado] = { pos: new THREE.Vector3(x, y, z), topo: new THREE.Vector3(x, topoY + 3.2, z), cristalMat, anelMat };
    luzes.push({ pos: new THREE.Vector3(x, topoY + 3.2, z), cor, tam: 7, chao: y + 1.45 });
  }

  // ---------- fontes ----------
  const [pilarDec, pilar] = await Promise.all([pecas('masmorra/pillar_decorated.glb'), pecas('masmorra/pillar.glb')]);
  const pilaresFonte = { nos: [], eles: [] };
  for (const lado of ['nos', 'eles']) {
    const [x, z] = FONTE[lado], y = alt(x, z), cor = lado === 'nos' ? COR.nosAgua : COR.elesAgua;
    const pedraMat = new THREE.MeshStandardMaterial({ color: lado === 'nos' ? '#e2dac6' : '#504858', roughness: 0.9, flatShading: true });
    const bacia = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.6, 1.1, 16, 1, true), pedraMat); bacia.position.set(x, y + 0.5, z); bacia.castShadow = true; bacia.receiveShadow = true; g.add(bacia);
    const borda = new THREE.Mesh(new THREE.TorusGeometry(6.3, 0.4, 5, 24), pedraMat); borda.rotation.x = Math.PI / 2; borda.position.set(x, y + 1.05, z); g.add(borda);
    // água da fonte com ondas em anéis saindo do centro e o brilho só no meio. Na rodada 1 a fonte deles era
    // um disco roxo chapado: agora é água escura de ardósia, com o brilho de brasa contido no centro.
    const aguaMat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uT: { value: 0 }, uBase: { value: new THREE.Color(lado === 'nos' ? '#1f6f74' : '#2a2434') }, uClaro: { value: new THREE.Color(lado === 'nos' ? '#8fe0d6' : '#7a6a88') },
        uBrilho: { value: new THREE.Color(cor) }, uForca: { value: lado === 'nos' ? 0.55 : 0.4 },
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uT, uForca; uniform vec3 uBase, uClaro, uBrilho; varying vec2 vUv;
        void main(){
          vec2 q = vUv - 0.5; float r = length(q) * 2.0, a = atan(q.y, q.x);
          float onda = 0.5 + 0.5 * sin(r * 24.0 - uT * 2.6 + sin(a * 5.0 + uT) * 0.6);
          float anel = smoothstep(0.82, 1.0, onda) * (1.0 - r * 0.55);
          vec3 c = mix(uBase, uClaro, anel * 0.45 + smoothstep(0.82, 1.0, r) * 0.3);
          c += uBrilho * uForca * pow(1.0 - smoothstep(0.0, 0.5, r), 2.0);
          gl_FragColor = vec4(c, 0.94);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    aguaMat.emissiveIntensity = 1;
    const agua = new THREE.Mesh(new THREE.CircleGeometry(6.1, 24), aguaMat); agua.rotation.x = -Math.PI / 2; agua.position.set(x, y + 0.85, z); g.add(agua);
    const colunaCentro = { x, y: y + 0.4, z, s: 0.75, ry: 0.3 };
    pilaresFonte[lado].push(colunaCentro);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + 0.26; pilaresFonte[lado].push({ x: x + Math.cos(a) * 8.6, y: y - 0.05, z: z + Math.sin(a) * 8.6, s: 0.62, ry: -a, simples: true }); }
    const jato = brilho(cor, lado === 'nos' ? 9 : 6, 0.6); jato.position.set(x, y + 3.6, z); g.add(jato);
    animados.push((t) => { aguaMat.uniforms.uT.value = t; jato.material.opacity = (lado === 'nos' ? 0.5 : 0.32) + Math.sin(t * 3) * 0.1; });
    luzes.push({ pos: new THREE.Vector3(x, y + 2.5, z), cor, tam: 8, chao: y + 0.95 });
  }
  for (const lado of ['nos', 'eles']) {
    const m = lado === 'eles' ? materialDeles : undefined;
    g.add(instanciar(pilarDec, pilaresFonte[lado].filter((p) => !p.simples), { material: m }));
    g.add(instanciar(pilar, pilaresFonte[lado].filter((p) => p.simples), { material: m }));
  }

  // ---------- muralhas na beira do terreno alto (abertas nas rampas) ----------
  const muro = await pecas('medieval/wall_straight.gltf');
  const muros = { nos: [], eles: [] };
  {
    const A = 47 * 0.9;
    const pts = [];
    for (let k = 0; k <= 400; k++) { const th = (k / 400) * Math.PI / 2; const u = A * Math.pow(Math.cos(th), 0.5), v = A * Math.pow(Math.sin(th), 0.5); pts.push([-R + u, R - v]); }
    let acum = 0;
    for (let k = 1; k < pts.length; k++) {
      const [x0, z0] = pts[k - 1], [x1, z1] = pts[k];
      acum += Math.hypot(x1 - x0, z1 - z0);
      if (acum < 2 * S * 0.98) continue;
      acum = 0;
      const mx = x1, mz = z1;
      if (amostrar(campos.dRota, mx, mz) < LARG_ROTA / 2 + 2.6) continue;
      if (mx < -R + 1 || mz > R - 1) continue;
      const ry = Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2;
      const it = { x: mx, y: alt(mx, mz) - 0.25, z: mz, ry, s: S * 1.0, sy: S * 1.25 };
      muros.nos.push(it);
      const [ex, ez] = S1([mx, mz]);
      muros.eles.push({ x: ex, y: alt(ex, ez) - 0.25, z: ez, ry: Math.PI / 2 - ry, s: S * 1.0, sy: S * 1.25 });
    }
  }
  g.add(instanciar(muro, muros.nos, { nome: 'muros-nos' }));
  g.add(instanciar(muro, muros.eles, { nome: 'muros-eles', material: materialDeles }));

  // ---------- lampiões ao longo das rotas (tocha do nosso lado, poste com lanterna pendurada do lado deles) ----------
  // A lanterna do lado deles pende de um poste sobre a beira da rota, com a chama roxa de brasa: na rodada 1
  // a lanterna de chão parecia um frasco.
  const [tocha, lanterna] = await Promise.all([pecas('masmorra/torch_lit.glb'), pecas('assombrado/post_lantern.gltf')]);
  const lamps = { nos: [], eles: [] };
  ROTAS.forEach((rota) => {
    for (let s = 16, k = 0; s < rota.comp - 16; s += 15, k++) {
      const p = naCurva(rota, s), lado = k % 2 ? 1 : -1, nosso0 = ladoDe(p.x, p.z) < 0, off = LARG_ROTA / 2 + (nosso0 ? 1.1 : 1.6);
      const x = p.x - p.dz * off * lado, z = p.z + p.dx * off * lado;
      if (Math.abs(ladoDe(x, z)) < 9) continue; // nada de lampião dentro do rio
      if (TORRES.some((t) => Math.hypot(t.pos[0] - x, t.pos[1] - z) < 5)) continue;
      if (plato(x, z, 0.8, 0.95) > 0.5) continue; // dentro da base as três rotas se juntam: lampião ali vira amontoado
      const nosso = ladoDe(x, z) < 0;
      const y = alt(x, z);
      if (nosso) {
        lamps.nos.push({ x, y: y + 0.75, z, s: 1.9, ry: r() * 6.3 });
        luzes.push({ pos: new THREE.Vector3(x, y + 2.4, z), cor: '#ffb347', tam: 3.2, noite: true, chao: y + 0.1 });
      } else {
        // o braço do poste aponta para o meio da rota; a lanterna fica a 1 unidade do poste, a 2,4 de altura
        const dx = p.x - x, dz = p.z - z, l = Math.hypot(dx, dz) || 1, sl = 1.05;
        lamps.eles.push({ x, y: y - 0.05, z, s: sl, ry: Math.atan2(dx, dz) });
        luzes.push({ pos: new THREE.Vector3(x + dx / l * sl, y + 2.5 * sl, z + dz / l * sl), cor: '#c58cff', tam: 4.2, noite: true, chao: y + 0.1, chama: true });
      }
    }
  });
  g.add(instanciar(tocha, lamps.nos, { nome: 'tochas' }));
  g.add(instanciar(lanterna, lamps.eles, { nome: 'lanternas' })); // cores do próprio pacote (madeira escura e vidro)
  // a chama dentro da lanterna: acesa de dia também (fraca), para a peça ler como lanterna e não como enfeite
  {
    const chamas = luzes.filter((l) => l.chama);
    const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.24, 0), new THREE.MeshStandardMaterial({ color: '#f0d8ff', emissive: '#c878ff', emissiveIntensity: 2.6, roughness: 0.4 }), chamas.length);
    chamas.forEach((l, i) => m.setMatrixAt(i, new THREE.Matrix4().makeTranslation(l.pos.x, l.pos.y - 0.25, l.pos.z)));
    m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); m.name = 'chamas'; g.add(m);
  }

  // ---------- vida dentro da base: poço, caixotes e barris junto dos quartéis ----------
  {
    const [poco, caixoteB, barrilB, sacoB] = await Promise.all(['medieval/building_well_green.gltf', 'medieval/crate_A_big.gltf', 'medieval/barrel.gltf', 'medieval/sack.gltf'].map(pecas));
    const itP = { nos: [], eles: [] }, itC = { nos: [], eles: [] }, itB = { nos: [], eles: [] }, itS = { nos: [], eles: [] };
    for (const l of ['nos', 'eles']) {
      const [nx, nz] = NUCLEO[l], f = l === 'nos' ? 1 : -1;
      for (const [dx, dz] of [[-9, -17], [17, 9]]) { const x = nx + dx * f, z = nz + dz * f; itP[l].push({ x, y: alt(x, z) - 0.05, z, ry: r() * 6.3, s: S * 1.15 }); }
    }
    for (const q of QUARTEIS) for (const pos of [q.pos, q.pos2]) {
      const l = q.lado;
      for (let k = 0; k < 5; k++) {
        const a = r() * 6.3, d = 4.2 + r() * 1.6, x = pos[0] + Math.cos(a) * d, z = pos[1] + Math.sin(a) * d;
        if (amostrar(campos.dRota, x, z) < LARG_ROTA / 2 + 0.5) continue;
        (k % 3 === 0 ? itC : k % 3 === 1 ? itB : itS)[l].push({ x, y: alt(x, z), z, ry: r() * 6.3, s: k % 3 === 2 ? 6 : 6.5 });
      }
    }
    for (const l of ['nos', 'eles']) {
      const m = l === 'eles' ? materialDeles : undefined;
      g.add(instanciar(poco, itP[l], { material: m }), instanciar(caixoteB, itC[l], { material: m }), instanciar(barrilB, itB[l], { material: m }), instanciar(sacoB, itS[l], { material: m }));
    }
  }

  // ---------- estandartes: ouro do nosso lado, brasa do lado deles ----------
  const [bandNos, bandEles] = await Promise.all([pecas('masmorra/banner_patternA_yellow.glb'), pecas('masmorra/banner_patternC_red.glb')]);
  const estand = { nos: [], eles: [] };
  for (const q of QUARTEIS) {
    const lado = q.lado, [x, z] = q.pos, dx = q.saida[0] - x, dz = q.saida[1] - z, l = Math.hypot(dx, dz) || 1;
    for (const sgn of [-1, 1]) {
      const px = x + dx / l * 4.5 - dz / l * 3.6 * sgn, pz = z + dz / l * 4.5 + dx / l * 3.6 * sgn;
      estand[lado].push({ x: px, y: alt(px, pz) - 0.6, z: pz, ry: Math.atan2(dx, dz), s: 1.15 });
    }
  }
  for (const lado of ['nos', 'eles']) {
    const [x, z] = NUCLEO[lado];
    for (let k = 0; k < 4; k++) { const a = Math.PI * 0.25 + (k - 1.5) * 0.55 + (lado === 'eles' ? Math.PI : 0); const px = x + Math.cos(a) * 10.8, pz = z + Math.sin(a) * 10.8; estand[lado].push({ x: px, y: alt(px, pz) - 0.6, z: pz, ry: -a + Math.PI / 2, s: 1.3 }); }
  }
  g.add(instanciar(bandNos, estand.nos, { nome: 'estandartes-nos' }));
  g.add(instanciar(bandEles, estand.eles, { nome: 'estandartes-eles', material: materialDeles }));

  // ---------- pontes das travessias de selva, pedras dos vaus e das passagens ----------
  // pontes de madeira feitas por código: tábuas, corrimão e pilares (a peça pronta esticada parecia uma viga)
  {
    const tabuas = [], postes = [], corrimao = [];
    const madeira = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, flatShading: true });
    const tons = ['#8a6544', '#7a583a', '#94704c', '#6e4e34'];
    for (const p of PONTES) {
      const [cx, cz] = p.pos, ux = Math.SQRT1_2, uz = -Math.SQRT1_2; // atravessa o rio (perpendicular à correnteza)
      const vx = Math.SQRT1_2, vz = Math.SQRT1_2, comp = 17, larg = 3.4, ry = Math.atan2(ux, uz);
      for (let k = 0; k < 24; k++) {
        const t = (k / 23 - 0.5) * comp, arco = 0.9 * (1 - (2 * t / comp) ** 2);
        tabuas.push({ x: cx + ux * t, y: AGUA + 0.55 + arco, z: cz + uz * t, ry, sx: larg, sy: 0.16, sz: 0.62, cor: tons[k % 4], rx: -Math.atan(-4 * 0.9 * 2 * t / (comp * comp)) });
      }
      for (const lado of [-1, 1]) for (let k = 0; k < 5; k++) {
        const t = (k / 4 - 0.5) * comp, arco = 0.9 * (1 - (2 * t / comp) ** 2), x = cx + ux * t + vx * lado * larg / 2, z = cz + uz * t + vz * lado * larg / 2;
        postes.push({ x, y: AGUA + (k === 0 || k === 4 ? 0 : -1.2) + arco + 0.7, z, sx: 0.24, sy: k === 0 || k === 4 ? 2.4 : 3.6, sz: 0.24, cor: '#5e4330' });
      }
      for (const lado of [-1, 1]) for (let k = 0; k < 4; k++) {
        const t0 = (k / 4 - 0.5) * comp, t1 = ((k + 1) / 4 - 0.5) * comp, tm = (t0 + t1) / 2;
        const a0 = 0.9 * (1 - (2 * t0 / comp) ** 2), a1 = 0.9 * (1 - (2 * t1 / comp) ** 2);
        corrimao.push({ x: cx + ux * tm + vx * lado * larg / 2, y: AGUA + 1.55 + (a0 + a1) / 2, z: cz + uz * tm + vz * lado * larg / 2, ry, sx: 0.16, sy: 0.16, sz: comp / 4 + 0.1, rx: Math.atan2(a1 - a0, t1 - t0), cor: '#6e4e34' });
      }
    }
    const caixaG = new THREE.BoxGeometry(1, 1, 1);
    g.add(instanciar([{ geo: caixaG, mat: madeira }], [...tabuas, ...postes, ...corrimao], { nome: 'pontes' }));
  }
  const pedrasVau = [];
  for (const p of PEDRAS) for (let k = -6; k <= 6; k++) { const x = p.pos[0] + k * 1.25 * Math.SQRT1_2 + (r() - 0.5) * 0.5, z = p.pos[1] - k * 1.25 * Math.SQRT1_2 + (r() - 0.5) * 0.5; pedrasVau.push({ x, y: AGUA - 0.35, z, s: 4.2 + r() * 1.5, sy: 3 + r() * 2, ry: r() * 6.3 }); }
  for (const v of VAUS) for (let k = 0; k < 16; k++) { const a = r() * 6.3, d = 5 + r() * 6; pedrasVau.push({ x: v[0] + Math.cos(a) * d, y: AGUA - 0.4, z: v[1] + Math.sin(a) * d, s: 3 + r() * 4, sy: 2 + r() * 3, ry: r() * 6.3 }); }
  g.add(instanciar(await pecas('medieval/rock_single_C.gltf'), pedrasVau, { nome: 'pedras-vau' }));

  // ---------- covas do rio: cripta, santuários e pilares ----------
  const [cripta, santuario, pilarH, caveira, osso, velas] = await Promise.all(['crypt', 'shrine', 'pillar', 'skull', 'bone_A', 'shrine_candles'].map((n) => pecas(`assombrado/${n}.gltf`)));
  const itCripta = [], itSant = [], itPilar = [], itCav = [], itOsso = [], itVelas = [];
  for (const cv of COVAS) {
    const [x, z] = cv.pos, rx = cv.rioPos[0] - x, rz = cv.rioPos[1] - z, l = Math.hypot(rx, rz);
    const ux = rx / l, uz = rz / l, fundo = alt(x, z);
    // cripta no fundo da cova, de costas para a mata e de frente para o rio
    const cx = x - ux * (cv.raio + 1.2), cz = z - uz * (cv.raio + 1.2);
    itCripta.push({ x: cx, y: alt(cx, cz) - 0.3, z: cz, ry: Math.atan2(ux, uz), s: 0.95 });
    for (let k = 0; k < 7; k++) {
      const a = Math.atan2(uz, ux) + Math.PI * 0.32 + (k / 6) * Math.PI * 1.36;
      const px = x + Math.cos(a) * (cv.raio + 1.6), pz = z + Math.sin(a) * (cv.raio + 1.6);
      if (k === 3) continue;
      itPilar.push({ x: px, y: alt(px, pz) - 0.2, z: pz, s: 0.85 + r() * 0.3, ry: r() * 6.3 });
    }
    for (const sgn of [-1, 1]) { const px = x - ux * 3 - uz * 5.5 * sgn, pz = z - uz * 3 + ux * 5.5 * sgn; itSant.push({ x: px, y: fundo, z: pz, s: 1.2, ry: Math.atan2(ux, uz) }); itVelas.push({ x: px + ux * 1.2, y: fundo, z: pz + uz * 1.2, s: 1.0, ry: r() * 6 }); }
    for (let k = 0; k < 7; k++) { const a = r() * 6.3, d = r() * cv.raio * 0.8; itCav.push({ x: x + Math.cos(a) * d, y: fundo - 0.1, z: z + Math.sin(a) * d, s: 0.5 + r() * 0.3, ry: r() * 6.3 }); itOsso.push({ x: x + Math.sin(a) * d, y: fundo, z: z + Math.cos(a) * d, s: 0.9, ry: r() * 6.3 }); }
    // chão de lajes da cova e um círculo de runas apagado: aqui acorda o Guardião do rio
    const piso = new THREE.Mesh(new THREE.CircleGeometry(cv.raio - 0.4, 28), new THREE.MeshStandardMaterial({ map: lajesDaCova(), roughness: 1 }));
    piso.rotation.x = -Math.PI / 2; piso.position.set(x, fundo + 0.04, z); piso.receiveShadow = true; g.add(piso);
    const runaMat = new THREE.MeshBasicMaterial({ color: '#7fe6ff', transparent: true, opacity: 0.5, toneMapped: false, depthWrite: false });
    const runa = new THREE.Mesh(new THREE.RingGeometry(cv.raio * 0.55, cv.raio * 0.6, 40), runaMat); runa.rotation.x = -Math.PI / 2; runa.position.set(x, fundo + 0.08, z); g.add(runa);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.4), runaMat); m.rotation.set(-Math.PI / 2, 0, -a); m.position.set(x + Math.cos(a) * cv.raio * 0.72, fundo + 0.08, z + Math.sin(a) * cv.raio * 0.72); g.add(m); }
    animados.push((t) => { runaMat.opacity = 0.35 + Math.sin(t * 1.2 + x) * 0.15; runa.rotation.z = t * 0.1; });
    luzes.push({ pos: new THREE.Vector3(x, fundo + 1.5, z), cor: '#8be0ff', tam: 6, noite: false, chao: fundo + 0.12 });
  }
  g.add(instanciar(cripta, itCripta, { nome: 'criptas' }), instanciar(santuario, itSant), instanciar(pilarH, itPilar), instanciar(caveira, itCav), instanciar(osso, itOsso), instanciar(velas, itVelas));

  // ---------- acampamentos: tendas e caixotes do nosso lado, túmulos e ossos do lado deles ----------
  const [tenda, caixote, barril, suporte, saco, carrinho, lenha, cerca, tumulo, lapide, marco, cercaQ] = await Promise.all([
    'medieval/tent.gltf', 'medieval/crate_A_big.gltf', 'medieval/barrel.gltf', 'medieval/weaponrack.gltf', 'medieval/sack.gltf', 'medieval/wheelbarrow.gltf', 'medieval/resource_lumber.gltf', 'medieval/fence_wood_straight.gltf',
    'assombrado/grave_A.gltf', 'assombrado/gravestone.gltf', 'assombrado/gravemarker_A.gltf', 'assombrado/fence_broken.gltf',
  ].map(pecas));
  const it = { tenda: [], caixote: [], barril: [], suporte: [], saco: [], carrinho: [], lenha: [], cerca: [], tumulo: [], lapide: [], marco: [], cercaQ: [] };
  const fogueiras = [];
  for (const a of ACAMPAMENTOS) {
    const [x, z] = a.pos, rr = a.raio, nosso = a.lado === 'nos';
    fogueiras.push({ x, z, y: alt(x, z), lado: a.lado });
    const n = a.tipo === 'grande' ? 4 : a.tipo === 'medio' ? 3 : 2;
    for (let k = 0; k < n; k++) {
      const ang = (k / n) * Math.PI * 2 + r() * 0.6, d = rr * 0.62;
      const px = x + Math.cos(ang) * d, pz = z + Math.sin(ang) * d, ry = Math.atan2(x - px, z - pz);
      if (nosso) it.tenda.push({ x: px, y: alt(px, pz), z: pz, ry, s: 4.6 + r() });
      else it.tumulo.push({ x: px, y: alt(px, pz), z: pz, ry, s: 1.25 });
    }
    for (let k = 0; k < n + 3; k++) {
      const ang = r() * 6.3, d = rr * (0.3 + r() * 0.75), px = x + Math.cos(ang) * d, pz = z + Math.sin(ang) * d, y = alt(px, pz);
      if (Math.hypot(px - x, pz - z) < 2.2) continue;
      if (nosso) { const t = k % 5; (t === 0 ? it.caixote : t === 1 ? it.barril : t === 2 ? it.suporte : t === 3 ? it.saco : it.lenha).push({ x: px, y, z: pz, ry: r() * 6.3, s: t === 2 ? 6 : t === 4 ? 3.2 : 6.5 }); }
      else { const t = k % 6; (t === 0 || t >= 4 ? it.lapide : it.marco).push({ x: px, y, z: pz, ry: r() * 6.3, s: t === 2 ? 1.1 : 1.0 }); }
    }
    // cerca baixa num arco da clareira e um carrinho
    const a0 = r() * 6.3;
    for (let k = 0; k < 5; k++) {
      const ang = a0 + k * 0.32, px = x + Math.cos(ang) * (rr + 0.8), pz = z + Math.sin(ang) * (rr + 0.8);
      if (nosso) it.cerca.push({ x: px, y: alt(px, pz) - 0.05, z: pz, ry: -ang, s: 2.6 });
      else if (k === 2) it.cercaQ.push({ x: px, y: alt(px, pz) - 0.05, z: pz, ry: -ang + Math.PI / 2, s: 0.7 });
    }
    if (nosso && a.tipo !== 'pequeno') { const ang = a0 + Math.PI, px = x + Math.cos(ang) * rr * 0.7, pz = z + Math.sin(ang) * rr * 0.7; it.carrinho.push({ x: px, y: alt(px, pz), z: pz, ry: r() * 6.3, s: 5.2 }); }
  }
  const pcs = { tenda, caixote, barril, suporte, saco, carrinho, lenha, cerca, tumulo, lapide, marco, cercaQ };
  for (const k of Object.keys(it)) g.add(instanciar(pcs[k], it[k], { nome: k }));
  // fogueira: anel de pedras + brasas acesas (a fumaça sai em vida.js)
  {
    const pedraF = new THREE.MeshStandardMaterial({ color: '#6f6a64', roughness: 1, flatShading: true });
    const brasaN = new THREE.MeshStandardMaterial({ color: '#ff8a3d', emissive: '#ff6a1a', emissiveIntensity: 1.8 });
    const brasaE = new THREE.MeshStandardMaterial({ color: '#b46cff', emissive: '#9a40ff', emissiveIntensity: 1.8 });
    const anelG = new THREE.TorusGeometry(0.9, 0.28, 4, 9); anelG.rotateX(Math.PI / 2);
    const brasaG = new THREE.ConeGeometry(0.55, 0.9, 5);
    const ms = (geo, mat, lst, dy) => { const m = new THREE.InstancedMesh(geo, mat, Math.max(1, lst.length)); m.count = lst.length; lst.forEach((f, i) => m.setMatrixAt(i, new THREE.Matrix4().makeTranslation(f.x, f.y + dy, f.z))); m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); return m; };
    g.add(ms(anelG, pedraF, fogueiras, 0.15), ms(brasaG, brasaN, fogueiras.filter((f) => f.lado === 'nos'), 0.4), ms(brasaG, brasaE, fogueiras.filter((f) => f.lado === 'eles'), 0.4));
    for (const f of fogueiras) luzes.push({ pos: new THREE.Vector3(f.x, f.y + 1, f.z), cor: f.lado === 'nos' ? '#ff9a4a' : '#b07cff', tam: 4.5, noite: true, chao: f.y + 0.1 });
  }

  // ---------- ruínas: casa desabada e colunas do nosso lado, arcos e pilares tombados do lado deles ----------
  const [casaCaida, coluna, arco, entulho] = await Promise.all([pecas('medieval/building_destroyed.gltf'), pecas('masmorra/column.glb'), pecas('assombrado/arch.gltf'), pecas('masmorra/rubble_half.glb')]);
  const itRu = { casa: [], coluna: [], arco: [], entulho: [] };
  for (const ru of RUINAS) {
    const [x, z] = ru.pos, y = alt(x, z), nosso = ru.lado === 'nos';
    if (nosso) {
      itRu.casa.push({ x, y: y - 0.1, z, ry: ru.giro, s: 3.1 });
      for (let k = 0; k < 3; k++) { const a = ru.giro + k * 2.1, px = x + Math.cos(a) * 3.6, pz = z + Math.sin(a) * 3.6; itRu.coluna.push({ x: px, y: alt(px, pz) - 0.1, z: pz, ry: r() * 6, s: 1.2, sy: 0.6 + r() * 1.2 }); }
    } else {
      itRu.arco.push({ x, y: y - 0.1, z, ry: ru.giro, s: 1.05 });
      itRu.entulho.push({ x: x + 2.5, y: y - 0.2, z: z + 1.5, ry: r() * 6, s: 0.5 });
    }
  }
  g.add(instanciar(casaCaida, itRu.casa), instanciar(coluna, itRu.coluna), instanciar(arco, itRu.arco), instanciar(entulho, itRu.entulho, { material: materialDeles }));

  // ---------- estátuas nas rampas das bases: heróis de pedra do nosso lado, guerreiros de osso do lado deles ----------
  try {
    const [heroi, ossudo] = [await assar('Knight.glb', { clipe: 'Idle_B', ocultar: ['HelmetVisor'] }), null];
    const pedraN = new THREE.MeshStandardMaterial({ color: '#d8d2c2', roughness: 0.95, flatShading: true });
    const pedraE = new THREE.MeshStandardMaterial({ color: '#4a4250', roughness: 0.95, flatShading: true });
    const plintoN = [], plintoE = [], estN = [], estE = [];
    for (const q of QUARTEIS) {
      const rota = ROTAS[q.rota], L = rota.comp, nosso = q.lado === 'nos';
      const s = nosso ? Math.min(L / 2, q.s + 17) : Math.max(L / 2, q.s - 17);
      const p = naCurva(rota, s), dir = nosso ? 1 : -1;
      for (const sgn of [q.rota === 1 ? 1 : q.rota === 0 ? 1 : -1]) {
        const off = LARG_ROTA / 2 + 1.8, x = p.x - p.dz * off * sgn, z = p.z + p.dx * off * sgn, y = alt(x, z);
        const ry = Math.atan2(p.dx * dir, p.dz * dir);
        (nosso ? plintoN : plintoE).push({ x, y: y + 0.6, z, ry });
        (nosso ? estN : estE).push({ x, y: y + 1.2, z, ry, s: 1.9 });
      }
    }
    const plintoG = new THREE.BoxGeometry(2.2, 1.4, 2.2);
    const mk = (geo, mat, lst) => instanciar([{ geo, mat }], lst, {});
    g.add(mk(plintoG, pedraN, plintoN), mk(heroi.quadros[0], pedraN, estN));
    // do lado deles, no lugar da estátua, um obelisco de pedra escura com uma caveira (mais barato e mais "gasto")
    g.add(instanciar(pilarH, plintoE.map((p) => ({ x: p.x, y: p.y - 0.7, z: p.z, ry: p.ry, s: 1.0, sy: 1.1 })), { material: (m) => materialDeles(m) }));
    g.add(instanciar(caveira, plintoE.map((p) => ({ x: p.x, y: p.y - 0.7 + 4.84, z: p.z, ry: p.ry + Math.PI, s: 0.7 })), {}));
    void ossudo; void pedraE; void estE;
  } catch (e) { console.warn('estátuas: ' + e.message); }

  return {
    grupo: g, torres, nucleos, luzes, malhasTorre,
    atualizar(t, estado) { for (const f of animados) f(t, estado); },
  };
}
