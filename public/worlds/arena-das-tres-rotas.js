// Arena das Três Rotas: o piso é a base do time, no alto de um platô. Lá embaixo, no fundo, fica o campo de
// batalha em miniatura: três rotas, um rio, torres dos dois lados e o núcleo adversário com o seu escudo.
// Cada commit forma um esquadrão na estação, salta até o portão e empurra uma onda pela rota do seu tipo.
// Estudo: docs/mundos/estudos/arena-das-tres-rotas.md. Contrato: docs/mundos/CONTRATO.md.
import { fosco, aceso, puro, translucido, caixa, cilindro, cone, esfera, cristal, disco, em, grupo, muitos, placa, tocha, semente, Particulas, Efeitos, descartarGrupo, THREE } from './kit.js';

const COR = {
  piso: ['#7e8777', '#78816f', '#848c7b'], borda: '#666d60', rejunte: '#5b6156', penhasco: '#615b53',
  madeira: '#6e5038', pedra: '#7a7a78', pedraEscura: '#55555a',
  nos: '#33c2b0', nosPedra: '#c9c3b2', nosTecido: '#2a9a8c',          // o time: verde-mar e pedra clara
  eles: '#e0466e', elesPedra: '#3d3340', elesTecido: '#9c2a4c',      // o adversário: carmim e basalto
  campo: '#4f5f41', campoEles: '#4c4049', rota: '#b39a6e', rio: '#3f9cc4', selva: ['#3f6b3a', '#4b7a3f', '#365f37', '#56803f'],
};
// Uma cor por tipo de commit (e uma rota): é o que quem assiste aprende a ler.
const COMMIT = { feat: '#ffd23f', fix: '#86e86a', refactor: '#ff9447', perf: '#5cd8ff', test: '#a9b6ff', docs: '#f3e3b5', chore: '#d0965c' };
const ROTA_DO_TIPO = { feat: 1, perf: 1, fix: 0, test: 0, refactor: 2, docs: 2, chore: 'selva' };
const H = -1.2; // altura do chão do campo de batalha (o piso da base fica num platô acima)

const V = (x, z, y = H) => new THREE.Vector3(x, y, z);

/** Faixa plana que segue uma lista de pontos (rotas, rio). */
function fita(pts, largura, y, mat) {
  const n = pts.length, pos = new Float32Array(n * 6), idx = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b.x - a.x, tz = b.z - a.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    const w = (typeof largura === 'function' ? largura(i / (n - 1)) : largura) / 2;
    pos.set([pts[i].x - tz * w, y, pts[i].z + tx * w, pts[i].x + tz * w, y, pts[i].z - tx * w], i * 6);
    if (i < n - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; return m;
}

/** Caminho percorrível: pontos igualmente espaçados e at(t) de 0 a 1. */
function caminho(pontosChave, n = 64) {
  const curva = new THREE.CatmullRomCurve3(pontosChave, false, 'centripetal');
  const pts = curva.getSpacedPoints(n);
  return {
    pts, comp: curva.getLength(),
    at(t, alvo = new THREE.Vector3()) {
      const f = Math.max(0, Math.min(1, t)) * n, i = Math.min(n - 1, Math.floor(f));
      return alvo.lerpVectors(pts[i], pts[i + 1], f - i);
    },
  };
}
const distSeg = (p, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz || 1; const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / l)); return Math.hypot(p.x - a.x - dx * t, p.z - a.z - dz * t); };
const perto = (p, pts, d) => { for (let i = 0; i < pts.length - 1; i++) if (distSeg(p, pts[i], pts[i + 1]) < d) return true; return false; };

export default {
  id: 'arena-das-tres-rotas',
  nome: 'Arena das Três Rotas',
  resumo: 'A base do time no alto do platô e, lá embaixo, três rotas e um rio: cada commit empurra uma onda até o núcleo adversário.',
  ambiente: {
    ceu: '#3a4466',
    nevoa: { cor: '#3a4466', perto: 100, longe: 250 },
    sol: { cor: '#ffdcae', forca: 1.75, pos: [-24, 42, 22] },
    hemisferio: { ceu: '#c8d4f2', chao: '#4a4436', forca: 1.15 },
    preenchimento: { cor: '#9fb6ff', forca: 0.32 },
    exposicao: 1.12,
  },

  criar({ planta, reduzido }) {
    const g = grupo();
    const fx = new Efeitos(g, { reduzido });
    const r = semente(23);
    const vivos = [];
    const semSombra = (o) => { o.traverse((x) => { x.castShadow = false; }); return o; };

    // materiais únicos, reaproveitados
    const M = {
      madeira: fosco(COR.madeira), pedra: fosco(COR.pedra), pedraEscura: fosco(COR.pedraEscura), branco: fosco('#ffffff'),
      nosPedra: fosco(COR.nosPedra), nosTecido: fosco(COR.nosTecido, { side: THREE.DoubleSide }), nosLuz: aceso(COR.nos, 1.8),
      elesPedra: fosco(COR.elesPedra), elesTecido: fosco(COR.elesTecido, { side: THREE.DoubleSide }), elesLuz: aceso(COR.eles, 1.9),
      rota: fosco(COR.rota, { side: THREE.DoubleSide }), moldura: fosco('#3e4650'),
    };

    // ================= a base do time (o piso) =================
    const plato = em(caixa(46, 1.6, 32, fosco(COR.rejunte)), 0, -0.84, 0); plato.castShadow = false; g.add(plato);
    // ladrilhos de pedra em dois tons (uma chamada só); a volta mais externa é mais escura
    const lad = [];
    for (let ix = 0; ix < 23; ix++) for (let iz = 0; iz < 16; iz++) {
      const borda = ix === 0 || iz === 0 || ix === 22 || iz === 15;
      const trilha = ix === 13 && iz <= 3; // a passarela do palco até a escada do portão
      lad.push({ x: -22 + ix * 2, y: -0.03, z: -15 + iz * 2, sx: 1.9, sy: 0.06, sz: 1.9, cor: trilha ? (iz % 2 ? '#a39a7c' : '#9a9175') : borda ? COR.borda : COR.piso[Math.floor(r() * 3)] });
    }
    const ladrilhos = muitos(new THREE.BoxGeometry(1, 1, 1), M.branco, lad); ladrilhos.castShadow = false; g.add(ladrilhos);
    // face do penhasco que desce até o campo
    const face = em(caixa(46.6, 2.4, 32.6, fosco(COR.penhasco)), 0, -1.9, 0); face.castShadow = false; g.add(face);
    // ameias baixas na borda do fundo e da esquerda (nunca tapam ninguém), com a abertura da escada
    const ameias = [];
    for (let x = -22.6; x <= 22.6; x += 1.05) if (x < 2.4 || x > 5.6) ameias.push({ x, y: 0.22, z: -15.85, sx: 0.8, sy: (Math.round(x * 10) % 2 ? 0.44 : 0.62), sz: 0.3, cor: COR.nosPedra });
    for (let z = -14.8; z <= 15.6; z += 1.05) if (Math.abs(z - 10.5) > 1.6 && Math.abs(z - 3) > 2.4) ameias.push({ x: -22.85, y: 0.2, z, sx: 0.3, sy: 0.4, sz: 0.8, cor: COR.nosPedra });
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), M.branco, ameias));

    // ================= o campo de batalha (fundo, escala reduzida) =================
    const A = V(4, -19.6), C = V(-2, -33.2), meio = A.clone().lerp(C, 0.5);
    const dir = C.clone().sub(A).normalize(), lado = new THREE.Vector3(-dir.z, 0, dir.x); // lado aponta para a esquerda do mapa
    const B = meio.clone().addScaledVector(lado, 7.2), D = meio.clone().addScaledVector(lado, -7.2);
    const rotas = [
      caminho([A, A.clone().lerp(B, 0.55).addScaledVector(lado, 0.4), B, B.clone().lerp(C, 0.45).addScaledVector(lado, 0.4), C]),
      caminho([A, A.clone().lerp(C, 0.3).addScaledVector(lado, 0.35), A.clone().lerp(C, 0.7).addScaledVector(lado, -0.35), C]),
      caminho([A, A.clone().lerp(D, 0.5).addScaledVector(lado, -0.4), D, D.clone().lerp(C, 0.55).addScaledVector(lado, -0.4), C]),
    ];
    const rioCurva = new THREE.CatmullRomCurve3([V(-46, -22), V(-30, -20.5), V(-18, -20.6), B.clone().addScaledVector(dir, 0.3), meio.clone(), D.clone().addScaledVector(dir, -0.3), V(18, -35), V(30, -42), V(46, -50)], false, 'centripetal');
    const rioPts = rioCurva.getSpacedPoints(120);

    g.add(em(disco(140, fosco(COR.campo), 40), 0, H, 0));
    // metade adversária: chão de cinza e ameixa do outro lado do rio
    const forma = new THREE.Shape(rioPts.map((p) => new THREE.Vector2(p.x, -p.z)).concat([new THREE.Vector2(70, 110), new THREE.Vector2(-70, 110)]));
    const metade = new THREE.Mesh(new THREE.ShapeGeometry(forma), fosco(COR.campoEles));
    metade.rotation.x = -Math.PI / 2; metade.position.y = H + 0.01; metade.receiveShadow = true; g.add(metade);
    const agua = fita(rioPts, (t) => 1.7 + Math.sin(t * 9) * 0.35, H + 0.04, translucido(COR.rio, 0.85, { emissive: '#14506a', emissiveIntensity: 0.5, side: THREE.DoubleSide }));
    g.add(agua);
    for (const rt of rotas) g.add(fita(rt.pts, 1.05, H + 0.06, M.rota));
    // cada rota acende na cor do commit que passa por ela
    const luzRota = rotas.map((rt) => { const mat = puro('#ffffff', { transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); const m = fita(rt.pts, 1.5, H + 0.09, mat); m.visible = false; m.receiveShadow = false; g.add(m); return { m, mat, v: 0 }; });
    const acenderRota = (l, cor) => { const x = luzRota[l]; x.mat.color.set(cor); x.v = 1.6; };
    // ponte da rota do meio e vaus de pedra nas rotas dos lados
    g.add(semSombra(em(caixa(1.5, 0.16, 2.6, M.pedra), meio.x, H + 0.12, meio.z, Math.atan2(dir.x, dir.z))));
    const vaus = [];
    for (const p of [B, D]) for (let k = -2; k <= 2; k++) vaus.push({ x: p.x + dir.x * k * 0.42 + (r() - 0.5) * 0.2, y: H + 0.1, z: p.z + dir.z * k * 0.42, s: 0.24 + r() * 0.1, sy: 0.12, ry: r() * 3 });
    g.add(muitos(new THREE.DodecahedronGeometry(1, 0), M.pedra, vaus));

    // selva: árvores baixas entre as rotas (para não tapar as ondas) e mata alta fora do mapa
    const copas = [], troncos = [], todasRotas = rotas.map((x) => x.pts);
    const livre = (p, d) => !todasRotas.some((pts) => perto(p, pts, d)) && !perto(p, rioPts, 1.5) && p.distanceTo(C) > 3.2 && p.distanceTo(A) > 2.6;
    for (let i = 0; i < 520; i++) {
      const p = V(-24 + r() * 50, -17.8 - r() * 30);
      if (!livre(p, 1.0)) continue;
      const dentro = Math.abs(p.clone().sub(meio).dot(lado)) < 8.6 && Math.abs(p.clone().sub(meio).dot(dir)) < 8.4;
      const h = dentro ? 0.45 + r() * 0.4 : (p.x + p.z > -24 ? 0.7 + r() * 0.6 : 1.2 + r() * 1.6);
      if (dentro && r() < 0.35) continue;
      if (p.z > -18.6 && !dentro) continue; // logo atrás da borda, só campo aberto
      copas.push({ x: p.x, y: H + 0.25 + h * 0.6, z: p.z, sx: h * 0.42, sy: h, sz: h * 0.42, ry: r() * 3, cor: COR.selva[Math.floor(r() * 4)] });
      troncos.push({ x: p.x, y: H + 0.15, z: p.z, s: 0.5 });
    }
    // floresta da esquerda (x < -23): mais alta, território do time
    for (let i = 0; i < 260; i++) {
      const p = V(-24.5 - r() * 26, -20 + r() * 40);
      if (perto(p, rioPts, 1.8)) continue;
      const h = 1.6 + r() * 2.6;
      copas.push({ x: p.x, y: H + 0.25 + h * 0.6, z: p.z, sx: h * 0.4, sy: h, sz: h * 0.4, ry: r() * 3, cor: COR.selva[Math.floor(r() * 4)] });
    }
    g.add(semSombra(muitos(new THREE.ConeGeometry(1, 1.2, 6), M.branco, copas)));
    g.add(semSombra(muitos(new THREE.CylinderGeometry(0.12, 0.16, 0.6, 5), M.madeira, troncos)));
    // rochedos e montanhas ao longe
    const rochas = [];
    for (let i = 0; i < 46; i++) {
      const esq = i % 2 === 0;
      rochas.push({ x: esq ? -34 - r() * 22 : -12 + r() * 50, y: H + 0.6, z: esq ? -26 + r() * 46 : -46 - r() * 14, s: 2 + r() * 4.5, sy: 1.4 + r() * 2.4, ry: r() * 6, cor: r() > 0.5 ? '#5f5a62' : '#6e6870' });
    }
    g.add(semSombra(muitos(new THREE.DodecahedronGeometry(1, 0), M.branco, rochas)));

    // ----- o portão do time (início das três rotas), com escada até o platô -----
    const degraus = [];
    for (let k = 0; k < 5; k++) { const topo = -0.2 * (k + 1); degraus.push({ x: 4, y: (topo + H - 0.2) / 2, z: -16.35 - k * 0.66, sx: 2.6, sy: topo - H + 0.2, sz: 0.66, cor: COR.nosPedra }); }
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), M.branco, degraus));
    g.add(em(cilindro(1.9, 2.1, 0.3, M.nosPedra, 8), A.x, H + 0.15, A.z));
    const fonte = em(cristal(0.36, 1.3, M.nosLuz), A.x, H + 1.35, A.z); g.add(fonte);
    g.add(em(cilindro(0.3, 0.42, 0.6, M.nosPedra, 6), A.x, H + 0.6, A.z));
    for (const s of [-1, 1]) {
      const px = A.x + lado.x * 1.6 * s, pz = A.z + lado.z * 1.6 * s;
      g.add(em(cilindro(0.06, 0.06, 2.6, M.madeira, 5), px, H + 1.3, pz));
      g.add(em(caixa(0.7, 1.0, 0.04, M.nosTecido), px + 0.36, H + 2.1, pz, Math.PI / 4));
    }
    const luzPortao = new THREE.PointLight(COR.nos, 16, 9, 1.8); luzPortao.position.set(A.x, H + 2, A.z); g.add(luzPortao);
    const portao = V(A.x, A.z, H + 1.4);

    // ----- torres: uma do time e duas adversárias por rota (caem em ordem com o progresso) -----
    const corpoNos = new THREE.CylinderGeometry(0.26, 0.4, 1.5, 6), corpoEles = new THREE.CylinderGeometry(0.12, 0.42, 1.9, 4);
    const pontaGeo = new THREE.OctahedronGeometry(0.2, 0);
    const torresNos = rotas.map((rt) => rt.at(0.24).clone());
    const torresEles = [0, 1, 2].map((l) => rotas[l].at(0.64).clone()).concat([0, 1, 2].map((l) => rotas[l].at(0.84).clone())); // externas, depois internas
    const ladoDe = (rt, t, d) => { const p = rt.at(t), q = rt.at(Math.min(1, t + 0.02)); const tx = q.x - p.x, tz = q.z - p.z, l = Math.hypot(tx, tz) || 1; return p.add(new THREE.Vector3(-tz / l * d, 0, tx / l * d)); };
    torresNos.forEach((p, l) => p.copy(ladoDe(rotas[l], 0.24, 0.95)));
    torresEles.forEach((p, k) => p.copy(ladoDe(rotas[k % 3], k < 3 ? 0.64 : 0.84, -0.95)));
    const mNosCorpo = semSombra(new THREE.InstancedMesh(corpoNos, M.nosPedra, 3)), mNosPonta = semSombra(new THREE.InstancedMesh(pontaGeo, M.nosLuz, 3));
    const mElesCorpo = semSombra(new THREE.InstancedMesh(corpoEles, M.elesPedra, 6)), mElesPonta = semSombra(new THREE.InstancedMesh(pontaGeo, M.elesLuz, 6));
    const bases = muitos(new THREE.CylinderGeometry(0.55, 0.62, 0.2, 6), M.branco, [...torresNos.map((p) => ({ x: p.x, y: H + 0.1, z: p.z, cor: COR.nosPedra })), ...torresEles.map((p) => ({ x: p.x, y: H + 0.1, z: p.z, cor: '#4a3f4a' }))]);
    g.add(semSombra(bases), mNosCorpo, mNosPonta, mElesCorpo, mElesPonta);
    const o3 = new THREE.Object3D();
    const brilhoNos = [0, 0, 0], quiqueNos = [0, 0, 0], queda = [0, 0, 0, 0, 0, 0], caida = [false, false, false, false, false, false];
    const tremor = [0, 0, 0, 0, 0, 0];
    const posTorres = (agora) => {
      torresNos.forEach((p, l) => {
        const q = 1 + quiqueNos[l] * 0.35 * Math.sin(quiqueNos[l] * 12);
        o3.position.set(p.x, H + 0.95, p.z); o3.rotation.set(0, 0, 0); o3.scale.set(1, q, 1); o3.updateMatrix(); mNosCorpo.setMatrixAt(l, o3.matrix);
        o3.position.set(p.x, H + 1.95 + Math.sin(agora / 700 + l) * 0.06, p.z); o3.rotation.set(0, agora / 900 + l, 0); o3.scale.set(1, 1.6, 1).multiplyScalar(1 + brilhoNos[l] * 0.9); o3.updateMatrix(); mNosPonta.setMatrixAt(l, o3.matrix);
      });
      torresEles.forEach((p, k) => {
        const qd = queda[k], tr = tremor[k] * Math.sin(agora / 25) * 0.08;
        o3.position.set(p.x + tr, H + 0.15 + (1 - qd * 0.62) * 0.95, p.z); o3.rotation.set(qd * 0.9, k, qd * 0.5); o3.scale.set(1, 1 - qd * 0.62, 1); o3.updateMatrix(); mElesCorpo.setMatrixAt(k, o3.matrix);
        o3.position.set(p.x + tr, H + 2.35 - qd * 1.6, p.z); o3.rotation.set(0, -agora / 1100 + k, 0); o3.scale.set(1, 1.7, 1).multiplyScalar(Math.max(0.001, 1 - qd)); o3.updateMatrix(); mElesPonta.setMatrixAt(k, o3.matrix);
      });
      for (const m of [mNosCorpo, mNosPonta, mElesCorpo, mElesPonta]) m.instanceMatrix.needsUpdate = true;
    };
    posTorres(0);

    // ----- o núcleo adversário: o monumento do objetivo (o escudo cai conforme o progresso sobe) -----
    const nucleo = grupo();
    nucleo.add(em(cilindro(2.3, 2.6, 0.35, M.elesPedra, 6), 0, 0.17, 0));
    nucleo.add(em(cilindro(1.5, 1.8, 0.35, M.elesPedra, 6), 0, 0.5, 0));
    const matCristal = aceso(COR.eles, 2.2);
    const cristalNucleo = em(cristal(0.55, 2.1, matCristal), 0, 1.9, 0); nucleo.add(cristalNucleo);
    const matEscudo = translucido(COR.eles, 0.35, { emissive: COR.eles, emissiveIntensity: 0.7, depthWrite: false, side: THREE.DoubleSide });
    const escudo = em(esfera(1.75, matEscudo, 1), 0, 1.55, 0); escudo.castShadow = false; nucleo.add(escudo);
    const matPilar = aceso(COR.eles, 1.6);
    const pilares = [];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2, x = Math.cos(a) * 2.05, z = Math.sin(a) * 2.05;
      nucleo.add(em(cilindro(0.1, 0.16, 0.9, M.elesPedra, 4), x, 0.75, z));
      const c = em(cristal(0.12, 0.42, matPilar), x, 1.4, z); nucleo.add(c); pilares.push(c);
    }
    const matFeixe = puro(COR.eles, { transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending });
    const feixeNucleo = em(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.4, 16, 8, 1, true), matFeixe), 0, 9, 0); nucleo.add(feixeNucleo);
    // anel no chão que enche com a cor do time conforme o progresso sobe
    const matAnel = puro(COR.nos, { transparent: true, opacity: 0.9, side: THREE.DoubleSide });
    const anelProg = new THREE.Mesh(new THREE.RingGeometry(2.7, 3.15, 48, 1, Math.PI / 2, 0.001), matAnel);
    anelProg.rotation.x = -Math.PI / 2; anelProg.position.y = 0.04; nucleo.add(anelProg);
    nucleo.add(em(new THREE.Mesh(new THREE.RingGeometry(2.7, 3.15, 48), puro('#2a2230', { side: THREE.DoubleSide })), 0, 0.03, 0)).children.at(-1).rotation.x = -Math.PI / 2;
    semSombra(nucleo); em(nucleo, C.x, H, C.z); g.add(nucleo);
    const luzNucleo = new THREE.PointLight(COR.eles, 22, 11, 1.8); luzNucleo.position.set(C.x, H + 2.5, C.z); g.add(luzNucleo);
    const topoNucleo = V(C.x, C.z, H + 1.9);
    const rotulo = placa(6, 1.3, { cor: '#ffe9ef' });
    g.add(em(rotulo.malha, C.x + 6.2, H + 2.6, C.z + 1.2, Math.PI / 4));
    let progresso = 0, progAlvo = 0, flashEscudo = 0, anelFeito = -1;

    // ----- acampamentos neutros na selva (o alvo da manutenção) -----
    const campos = [meio.clone().addScaledVector(lado, 3.6).addScaledVector(dir, -2.4), meio.clone().addScaledVector(lado, -3.8).addScaledVector(dir, 2.2), meio.clone().addScaledVector(lado, 3.4).addScaledVector(dir, 3.0), meio.clone().addScaledVector(lado, -3.6).addScaledVector(dir, -2.8)];
    const bichoGeo = new THREE.IcosahedronGeometry(0.2, 0);
    const mBichos = semSombra(new THREE.InstancedMesh(bichoGeo, fosco('#a78bd0'), 12));
    g.add(mBichos, semSombra(muitos(new THREE.CylinderGeometry(0.75, 0.85, 0.08, 7), M.pedraEscura, campos.map((p) => ({ x: p.x, y: H + 0.05, z: p.z })))));
    const sustoCampo = [0, 0, 0, 0];

    // ----- as ondas: unidades dos dois lados marchando e se encontrando nas três rotas -----
    const peao = new THREE.LatheGeometry([[0, 0], [0.17, 0], [0.14, 0.16], [0.08, 0.3], [0.13, 0.38], [0.1, 0.47], [0, 0.52]].map(([x, y]) => new THREE.Vector2(x, y)), 6);
    const K = 5;
    const mOnNos = semSombra(new THREE.InstancedMesh(peao, fosco(COR.nos, { emissive: COR.nos, emissiveIntensity: 0.25 }), 3 * K));
    const mOnEles = semSombra(new THREE.InstancedMesh(peao, fosco(COR.eles, { emissive: COR.eles, emissiveIntensity: 0.25 }), 3 * K));
    g.add(mOnNos, mOnEles);
    const empurrao = [0, 0, 0], frente = [0.46, 0.46, 0.46];
    const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
    let proxFaisca = 0;
    const PERIODO = 11, VEL = 2.1;
    const ondas = (agora, dt) => {
      const t = reduzido ? 7 : agora / 1000;
      for (let l = 0; l < 3; l++) {
        empurrao[l] *= Math.exp(-dt / 16);
        const alvoF = Math.max(0.3, Math.min(0.86, 0.42 + progresso * 0.3 + empurrao[l]));
        frente[l] += (alvoF - frente[l]) * Math.min(1, dt * 1.5);
        const rt = rotas[l], L = rt.comp;
        for (const [mesh, nosso] of [[mOnNos, true], [mOnEles, false]]) {
          for (let i = 0; i < K; i++) {
            const fase = ((t + l * 3.1 + (nosso ? 0 : 1.7)) % PERIODO) - i * 0.42;
            const alvoS = (nosso ? frente[l] * L - 0.45 : (1 - frente[l]) * L - 0.45) - (i % 3) * 0.32;
            const s = Math.max(0, Math.min(alvoS, fase * VEL));
            const lutando = fase * VEL >= alvoS;
            let esc = fase < 0 ? 0 : 1;
            if (fase > PERIODO - 1.2) esc = Math.max(0, (PERIODO - 0.6 - fase) / 0.6);
            const u = nosso ? s / L : 1 - s / L;
            rt.at(u, tmp); rt.at(Math.min(1, u + 0.01), tmp2);
            const tx = tmp2.x - tmp.x, tz = tmp2.z - tmp.z, ll = Math.hypot(tx, tz) || 1;
            const lat = ((i % 3) - 1) * 0.26;
            const pulo = lutando && !reduzido ? Math.abs(Math.sin(t * 9 + i * 1.7)) * 0.14 : (!reduzido ? Math.abs(Math.sin(t * 7 + i)) * 0.05 : 0);
            o3.position.set(tmp.x - tz / ll * lat, H + 0.08 + pulo, tmp.z + tx / ll * lat);
            o3.rotation.set(0, Math.atan2(nosso ? tx : -tx, nosso ? tz : -tz), lutando && !reduzido ? Math.sin(t * 9 + i) * 0.25 : 0);
            o3.scale.setScalar(esc * 1.15); o3.updateMatrix(); mesh.setMatrixAt(l * K + i, o3.matrix);
          }
          mesh.instanceMatrix.needsUpdate = true;
        }
      }
      if (!reduzido && agora > proxFaisca) { // faíscas onde as ondas se chocam
        proxFaisca = agora + 380;
        const l = Math.floor(Math.random() * 3), p = rotas[l].at(frente[l]);
        fx.brilho({ x: p.x + (Math.random() - 0.5) * 0.6, y: H + 0.5, z: p.z + (Math.random() - 0.5) * 0.6 }, { cor: Math.random() < 0.5 ? '#bff6ee' : '#ffc4d2', raio: 0.16, dur: 0.35 });
      }
    };

    // ================= palco, mesas de reunião e descanso =================
    // palco: a tribuna do comando, com o estandarte do time atrás
    g.add(em(cilindro(2.3, 2.45, 0.3, M.nosPedra, 6), planta.palco.x, 0.15, planta.palco.z));
    g.add(em(cilindro(2.5, 2.5, 0.08, M.nosLuz, 6), planta.palco.x, 0.04, planta.palco.z));
    for (const dx of [-1.7, 1.7]) g.add(em(cilindro(0.07, 0.07, 3.0, M.madeira, 5), planta.palco.x + dx, 1.5, -8.7));
    g.add(em(caixa(3.2, 1.5, 0.05, M.nosTecido), planta.palco.x, 2.2, -8.7));
    g.add(em(cristal(0.18, 0.5, M.nosLuz), planta.palco.x, 2.2, -8.66));
    // mesas de reunião: mesas de estratégia com o desenho das três rotas no tampo
    g.add(muitos(new THREE.CylinderGeometry(1.05, 1.05, 0.12, 12), M.madeira, planta.reunioes.map((m) => ({ x: m.x, y: 0.94, z: m.z }))));
    g.add(muitos(new THREE.CylinderGeometry(0.28, 0.42, 0.9, 6), M.pedra, planta.reunioes.map((m) => ({ x: m.x, y: 0.45, z: m.z }))));
    const riscos = [];
    for (const m of planta.reunioes) {
      riscos.push({ x: m.x, y: 1.01, z: m.z, sx: 0.07, sy: 0.02, sz: 1.5, ry: Math.PI / 4, cor: COR.rota });
      riscos.push({ x: m.x - 0.38, y: 1.01, z: m.z - 0.38, sx: 0.07, sy: 0.02, sz: 0.9, ry: -Math.PI / 4, cor: COR.rota });
      riscos.push({ x: m.x + 0.38, y: 1.01, z: m.z + 0.38, sx: 0.07, sy: 0.02, sz: 0.9, ry: -Math.PI / 4, cor: COR.rota });
      riscos.push({ x: m.x, y: 1.01, z: m.z, sx: 1.6, sy: 0.015, sz: 0.12, ry: -Math.PI / 4 + 0.2, cor: COR.rio });
      riscos.push({ x: m.x - 0.5, y: 1.04, z: m.z + 0.5, s: 0.12, sy: 0.08, cor: COR.nos });
      riscos.push({ x: m.x + 0.5, y: 1.04, z: m.z - 0.5, s: 0.12, sy: 0.08, cor: COR.eles });
    }
    g.add(semSombra(muitos(new THREE.BoxGeometry(1, 1, 1), M.branco, riscos)));

    const d = planta.descanso;
    // conversa: a fonte de cura do time, com quatro bancos de pedra
    g.add(em(cilindro(1.0, 1.1, 0.45, M.nosPedra, 8), d.conversa.centro.x, 0.22, d.conversa.centro.z));
    const aguaFonte = em(cilindro(0.82, 0.82, 0.06, translucido('#5fe3d2', 0.8, { emissive: '#2bb6a4', emissiveIntensity: 0.9 }), 8), d.conversa.centro.x, 0.44, d.conversa.centro.z); g.add(aguaFonte);
    const cristalFonte = em(cristal(0.16, 0.6, M.nosLuz), d.conversa.centro.x, 0.85, d.conversa.centro.z); g.add(cristalFonte);
    const luzFonte = new THREE.PointLight('#7ff0e0', 10, 7, 1.8); luzFonte.position.set(d.conversa.centro.x, 1.4, d.conversa.centro.z); g.add(luzFonte);
    const bancos = [...d.conversa.assentos, ...d.passatempo.assentos].map((a) => ({ x: a.x, y: planta.alturaAssento / 2, z: a.z, sx: 0.8, sy: planta.alturaAssento, sz: 0.8, cor: COR.nosPedra }));
    g.add(muitos(new THREE.CylinderGeometry(0.5, 0.56, 1, 6), M.branco, bancos));
    // passatempo: boneco de treino e alvo na parede esquerda
    const alvo = d.passatempo.olhaPara;
    g.add(em(cilindro(0.08, 0.1, 1.5, M.madeira, 5), alvo.x, 0.75, alvo.z));
    const disco1 = em(cilindro(0.55, 0.55, 0.08, fosco('#e9e2cf'), 14), alvo.x + 0.05, 1.25, alvo.z); disco1.rotation.z = Math.PI / 2; g.add(disco1);
    const disco2 = em(cilindro(0.34, 0.34, 0.1, M.elesTecido, 12), alvo.x + 0.06, 1.25, alvo.z); disco2.rotation.z = Math.PI / 2; g.add(disco2);
    const disco3 = em(cilindro(0.13, 0.13, 0.12, fosco('#e9e2cf'), 10), alvo.x + 0.07, 1.25, alvo.z); disco3.rotation.z = Math.PI / 2; g.add(disco3);
    // bebida: a barraca de poções com garrafas coloridas
    g.add(em(caixa(1, 1.1, 4, M.madeira), d.bebida.balcao.x, 0.55, d.bebida.balcao.z));
    g.add(em(caixa(1.1, 0.08, 4.1, M.nosPedra), d.bebida.balcao.x, 1.12, d.bebida.balcao.z));
    const garrafas = [];
    for (let k = 0; k < 9; k++) garrafas.push({ x: d.bebida.balcao.x - 0.15 + (k % 2) * 0.25, y: 1.3, z: d.bebida.balcao.z - 1.7 + k * 0.42, s: 0.13, sy: 0.24, cor: Object.values(COMMIT)[k % 7] });
    g.add(semSombra(muitos(new THREE.CylinderGeometry(0.6, 1, 1, 6), aceso('#ffffff', 0.5), garrafas)));
    for (const dz of [-1.9, 1.9]) g.add(em(cilindro(0.06, 0.06, 2.4, M.madeira, 5), d.bebida.balcao.x - 0.35, 1.2, d.bebida.balcao.z + dz));
    g.add(em(caixa(1.3, 0.06, 4.3, M.nosTecido), d.bebida.balcao.x - 0.2, 2.35, d.bebida.balcao.z));
    // duelo: mesa de táticas com o mapa das três rotas e peças dos dois lados
    g.add(em(caixa(d.duelo.tamanho.x, 0.12, d.duelo.tamanho.z, M.madeira), d.duelo.centro.x, 0.92, d.duelo.centro.z));
    g.add(em(caixa(d.duelo.tamanho.x - 0.6, 0.86, d.duelo.tamanho.z - 0.6, M.pedra), d.duelo.centro.x, 0.43, d.duelo.centro.z));
    const pecas = [];
    for (let k = 0; k < 4; k++) { pecas.push({ x: d.duelo.centro.x - 1.2 + k * 0.25, y: 1.04, z: d.duelo.centro.z + 0.5 - k * 0.3, s: 0.6, cor: COR.nos }); pecas.push({ x: d.duelo.centro.x + 1.2 - k * 0.25, y: 1.04, z: d.duelo.centro.z - 0.5 + k * 0.3, s: 0.6, cor: COR.eles }); }
    g.add(semSombra(muitos(peao, M.branco, pecas)));
    g.add(semSombra(muitos(new THREE.BoxGeometry(1, 1, 1), M.branco, [
      { x: d.duelo.centro.x, y: 0.99, z: d.duelo.centro.z, sx: 3.0, sy: 0.02, sz: 0.1, cor: COR.rota }, { x: d.duelo.centro.x, y: 0.99, z: d.duelo.centro.z, sx: 0.12, sy: 0.02, sz: 1.6, cor: COR.rio },
      { x: d.duelo.centro.x - 0.6, y: 0.99, z: d.duelo.centro.z - 0.55, sx: 1.8, sy: 0.02, sz: 0.08, cor: COR.rota }, { x: d.duelo.centro.x + 0.6, y: 0.99, z: d.duelo.centro.z + 0.55, sx: 1.8, sy: 0.02, sz: 0.08, cor: COR.rota },
    ])));
    // jogo: tabuleiro em xadrez verde-mar e carmim
    g.add(em(caixa(d.jogo.tamanho.x, 0.12, d.jogo.tamanho.z, M.madeira), d.jogo.centro.x, 0.86, d.jogo.centro.z));
    g.add(em(caixa(0.5, 0.82, 0.5, M.pedra), d.jogo.centro.x, 0.41, d.jogo.centro.z));
    const casas = [];
    for (let ix = 0; ix < 8; ix++) for (let iz = 0; iz < 4; iz++) casas.push({ x: d.jogo.centro.x - 1.05 + ix * 0.3, y: 0.93, z: d.jogo.centro.z - 0.45 + iz * 0.3, sx: 0.29, sy: 0.02, sz: 0.29, cor: (ix + iz) % 2 ? '#3a8f86' : '#d9d1bf' });
    g.add(semSombra(muitos(new THREE.BoxGeometry(1, 1, 1), M.branco, casas)));

    // ================= ambiente vivo =================
    // o rio corre: pontos de luz descendo a correnteza
    const NRIO = 170, rioPos = new Float32Array(NRIO * 3), rioU = new Float32Array(NRIO), rioOff = new Float32Array(NRIO);
    for (let i = 0; i < NRIO; i++) { rioU[i] = r(); rioOff[i] = (r() - 0.5) * 1.3; }
    const rioGeo = new THREE.BufferGeometry(); rioGeo.setAttribute('position', new THREE.BufferAttribute(rioPos, 3));
    const rioPontos = new THREE.Points(rioGeo, new THREE.PointsMaterial({ color: '#d6f6ff', size: 0.16, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    rioPontos.frustumCulled = false; g.add(rioPontos);
    const correnteza = (dt) => {
      for (let i = 0; i < NRIO; i++) {
        if (!reduzido) rioU[i] = (rioU[i] + dt * 0.012) % 1;
        const f = rioU[i] * 119, k = Math.floor(f), a = rioPts[k], b = rioPts[k + 1];
        const x = a.x + (b.x - a.x) * (f - k), z = a.z + (b.z - a.z) * (f - k), tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1;
        rioPos.set([x - tz / l * rioOff[i], H + 0.1, z + tx / l * rioOff[i]], i * 3);
      }
      rioGeo.attributes.position.needsUpdate = true;
    };
    const vagalumes = new Particulas({ n: 150, cor: '#e6ff9a', tamanho: 0.14, caixa: [-10, H + 0.3, -36, 14, H + 2.4, -18], vel: [0, 0.04, 0], espalha: 0.45, aditivo: true, semente: 5 });
    const brasas = new Particulas({ n: 90, cor: '#ff7a9a', tamanho: 0.15, caixa: [C.x - 2.4, H + 0.4, C.z - 2.4, C.x + 2.4, H + 6, C.z + 2.4], vel: [0, 0.8, 0], espalha: 0.25, aditivo: true, semente: 9 });
    const polen = new Particulas({ n: 140, cor: '#fff1c4', tamanho: 0.13, caixa: [-48, H + 0.5, -24, -24, H + 6, 18], vel: [0.1, 0.05, 0], espalha: 0.4, aditivo: true, semente: 13 });
    g.add(vagalumes.objeto, brasas.objeto, polen.objeto);
    // estandartes do time na floresta da esquerda, ao vento
    const bandeiras = [];
    for (const [x, z] of [[-26.5, -10], [-27, 0], [-26.2, 8]]) {
      g.add(em(cilindro(0.08, 0.08, 4.2, M.madeira, 5), x, H + 2.1, z));
      const pano = em(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.8, 4, 1), M.nosTecido), x + 0.4, H + 3.2, z + 0.4, Math.PI / 4);
      pano.castShadow = false; g.add(pano); bandeiras.push(pano);
    }
    const tochas = [];
    for (const [x, z] of [[2.2, -15.6], [5.8, -15.6]]) { const t = tocha({ cor: '#7ff0e0', altura: 1.0 }); g.add(em(t.grupo, x, 0, z)); tochas.push(t); }
    const ondaBandeira = (agora) => {
      for (const [k, b] of bandeiras.entries()) {
        const pos = b.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) + 0.55; pos.setZ(i, reduzido ? 0 : Math.sin(agora / 260 + x * 3 + k) * 0.12 * x); }
        pos.needsUpdate = true;
      }
    };

    // ----- efeitos de apoio da coreografia -----
    const pecasEsquadrao = (n, cor) => {
      const mat = fosco(cor, { emissive: cor, emissiveIntensity: 0.6 });
      const gr = grupo(); for (let i = 0; i < n; i++) gr.add(new THREE.Mesh(peao, mat));
      return { gr, mat };
    };
    // n peões em fila percorrendo a rota de t0 a t1 em dur segundos
    const marcha = (rt, t0, t1, cor, n, dur, aoChegar, escala = 1.7) => {
      const l = rotas.indexOf(rt); if (l >= 0) acenderRota(l, cor);
      if (reduzido) { const p = rt.at(t1); fx.brilho({ x: p.x, y: H + 0.5, z: p.z }, { cor, raio: 0.6 }); aoChegar?.(p); return; }
      const { gr, mat } = pecasEsquadrao(n, cor);
      let chegou = false;
      fx.objeto(gr, dur + n * 0.08, (k) => {
        gr.children.forEach((m, i) => {
          const kk = Math.max(0, Math.min(1, (k * (dur + n * 0.08) - i * 0.08) / dur));
          const t = t0 + (t1 - t0) * kk;
          rt.at(t, tmp); rt.at(Math.min(1, t + 0.01), tmp2);
          const lat = ((i % 3) - 1) * 0.25;
          const tx = tmp2.x - tmp.x, tz = tmp2.z - tmp.z, ll = Math.hypot(tx, tz) || 1;
          m.position.set(tmp.x - tz / ll * lat, H + 0.1 + Math.abs(Math.sin(kk * 26 + i)) * 0.18, tmp.z + tx / ll * lat);
          m.rotation.y = Math.atan2(tx, tz); m.scale.setScalar(escala * (kk >= 1 ? Math.max(0, 1 - (k - 0.9) * 10) : 1));
        });
        const lider = gr.children[0];
        if (!chegou && Math.random() < 0.5) fx.brilho({ x: lider.position.x, y: H + 0.35, z: lider.position.z }, { cor, raio: 0.22, dur: 0.4 });
        if (!chegou && k > dur / (dur + n * 0.08)) { chegou = true; const p = rt.at(t1); fx.coluna(p, { cor, altura: 3.5, raio: 0.45, dur: 1 }); aoChegar?.(p); }
      }, () => mat.dispose());
    };
    const bandeirola = (p, cor, dur = 5) => {
      const matT = fosco(cor, { side: THREE.DoubleSide, emissive: cor, emissiveIntensity: 0.3 });
      const gr = grupo(em(cilindro(0.04, 0.04, 1.6, M.madeira, 5), 0, 0.8, 0), em(new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.45), matT), 0.36, 1.35, 0, Math.PI / 4));
      gr.position.set(p.x, H, p.z);
      fx.objeto(gr, dur, (k) => { const s = Math.min(1, k * 8) * (k > 0.9 ? (1 - k) * 10 : 1); gr.scale.set(1, s, 1); gr.children[1].rotation.y = Math.PI / 4 + Math.sin(k * 40) * 0.25; }, () => matT.dispose());
    };
    const sentinela = (p, cor, dur = 5) => {
      const mat = aceso(cor, 2.2);
      const gr = grupo(em(cilindro(0.04, 0.05, 0.9, M.madeira, 5), 0, 0.45, 0), em(cristal(0.12, 0.36, mat), 0, 1.05, 0));
      gr.position.set(p.x, H, p.z);
      fx.objeto(gr, dur, (k) => { gr.children[1].rotation.y = k * 20; gr.scale.setScalar(Math.min(1, k * 8) * (k > 0.9 ? (1 - k) * 10 : 1)); }, () => mat.dispose());
      for (let i = 0; i < 3; i++) fx.depois(i * 1.4, () => fx.anel({ x: p.x, z: p.z }, { cor, ate: 3.6, dur: 1.3, y: H + 0.12, opacidade: 0.7 }));
    };

    // estações: mesa de comando, banco e moldura com a faixa do time
    const matTela = puro('#101317');
    const mundo = {
      grupo: g,

      estacao(i, vaga) {
        const e = grupo(), x = vaga.mesa.x, z = vaga.mesa.z;
        e.add(em(caixa(2.6, 0.12, 1.2, M.madeira), x, planta.alturaTampo, z));
        e.add(em(caixa(2.1, 0.94, 0.6, M.nosPedra), x, 0.47, z - 0.15));
        e.add(em(caixa(0.9, 0.36, 0.04, M.nosTecido), x, 0.62, z + 0.16));
        const tela = em(new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.6), matTela), x, 1.5, z - 0.3);
        e.add(em(caixa(1.24, 0.76, 0.06, M.moldura), x, 1.5, z - 0.34), tela);
        e.add(em(caixa(1.24, 0.05, 0.08, M.nosLuz), x, 1.9, z - 0.34));
        e.add(em(cilindro(0.38, 0.44, planta.alturaAssento, M.madeira, 6), vaga.assento.x, planta.alturaAssento / 2, vaga.assento.z));
        e.add(em(cristal(0.09, 0.3, aceso(Object.values(COMMIT)[i % 7], 1.4)), x + 1.0, 1.22, z + 0.15));
        return { grupo: e, tela };
      },

      atualizar(dt, agora) {
        correnteza(dt); ondas(agora, dt); // antes de fx.atualizar: as faíscas novas já saem no tamanho certo
        fx.atualizar(dt);
        vagalumes.atualizar(dt, agora); brasas.atualizar(dt, agora); polen.atualizar(dt, agora);
        ondaBandeira(agora);
        for (const t of tochas) t.atualizar(agora);
        // progresso suaviza; torres adversárias caem em ordem (externas, depois internas)
        progresso += (progAlvo - progresso) * Math.min(1, dt * 2);
        for (let k = 0; k < 6; k++) {
          const deve = progresso >= 0.14 + k * 0.13;
          if (deve && !caida[k]) { caida[k] = true; tremor[k] = 1; const p = torresEles[k]; fx.depois(0.5, () => { fx.estilhacos({ x: p.x, y: H + 1, z: p.z }, { cor: '#6a5560', n: 12, forca: 2 }); fx.anel({ x: p.x, z: p.z }, { cor: COR.nos, ate: 2, y: H + 0.12 }); }); }
          if (!deve && caida[k]) caida[k] = false;
          tremor[k] = Math.max(0, tremor[k] - dt * 1.4);
          const alvoQ = caida[k] && tremor[k] < 0.6 ? 1 : 0;
          queda[k] += (alvoQ - queda[k]) * Math.min(1, dt * (alvoQ ? 3 : 1.5));
        }
        for (const x of luzRota) { x.v = Math.max(0, x.v - dt * 0.7); x.m.visible = x.v > 0; x.mat.opacity = Math.min(1, x.v) * 0.75; }
        for (let l = 0; l < 3; l++) { brilhoNos[l] = Math.max(0, brilhoNos[l] - dt * 0.8); quiqueNos[l] = Math.max(0, quiqueNos[l] - dt * 1.2); }
        posTorres(agora);
        // escudo: encolhe e esmaece com o progresso; pisca quando leva um golpe
        flashEscudo = Math.max(0, flashEscudo - dt * 1.6);
        const resta = 1 - progresso, ganho = progresso >= 0.995;
        escudo.visible = !ganho;
        escudo.scale.setScalar(0.62 + resta * 0.38 + flashEscudo * 0.12);
        escudo.rotation.y += dt * 0.25;
        matEscudo.opacity = 0.08 + resta * 0.3 + flashEscudo * 0.45;
        matEscudo.emissiveIntensity = 0.5 + flashEscudo * 2.5;
        const acesos = Math.ceil(resta * 8 - 0.001);
        pilares.forEach((p, k) => { p.visible = k < acesos; p.rotation.y += dt; });
        matCristal.color.set(ganho ? COR.nos : COR.eles); matCristal.emissive.set(ganho ? COR.nos : COR.eles);
        matFeixe.color.set(ganho ? COR.nos : COR.eles); matFeixe.opacity = ganho ? 0.5 : 0.12 + resta * 0.3;
        luzNucleo.color.set(ganho ? COR.nos : COR.eles);
        cristalNucleo.rotation.y += dt * 0.6;
        cristalNucleo.position.y = 1.9 + Math.sin(agora / 500) * 0.08;
        if (Math.abs(progresso - anelFeito) > 0.004) { anelFeito = progresso; anelProg.geometry.dispose(); anelProg.geometry = new THREE.RingGeometry(2.7, 3.15, 48, 1, Math.PI / 2, Math.max(0.001, progresso * Math.PI * 2)); }
        fonte.rotation.y += dt * 0.8; cristalFonte.rotation.y -= dt * 0.9;
        // bichos da selva bamboleando (e se encolhendo quando a manutenção passa)
        for (let c = 0; c < 4; c++) {
          sustoCampo[c] = Math.max(0, sustoCampo[c] - dt * 0.5);
          for (let j = 0; j < 3; j++) {
            const a = (j / 3) * Math.PI * 2 + c, p = campos[c];
            o3.position.set(p.x + Math.cos(a) * 0.38, H + 0.22 + (reduzido ? 0 : Math.abs(Math.sin(agora / 380 + j + c)) * 0.12), p.z + Math.sin(a) * 0.38);
            o3.rotation.set(0, agora / 1500 + j, 0); o3.scale.setScalar(Math.max(0.05, 1 - sustoCampo[c] * 1.2)); o3.updateMatrix(); mBichos.setMatrixAt(c * 3 + j, o3.matrix);
          }
        }
        mBichos.instanceMatrix.needsUpdate = true;
      },

      evento(quem, ev) {
        try {
          const base = quem.estacao || quem.pos, mesa = { x: base.x, y: 1.5, z: base.z };
          switch (ev.tipo) {
            case 'sessao_inicio': fx.coluna(base, { cor: COR.nos, altura: 6 }); fx.anel(base, { cor: COR.nos, ate: 2.4 }); break;
            case 'sessao_fim': fx.anel(base, { cor: '#8f8d86', ate: 2 }); break;
            case 'pedido': fx.orbitas(() => quem.pos, { cor: COR.nos, n: 2, raio: 0.6, dur: 1.4 }); break;
            case 'pensando': fx.orbitas(() => quem.pos, { cor: '#c9a8ff', n: 3, raio: 0.7, dur: 1.8 }); break;
            case 'lendo': fx.brilho(mesa, { cor: '#f3e3b5', raio: 0.4, dur: 0.6 }); break;
            case 'buscando': fx.anel({ x: base.x, z: base.z }, { cor: '#a9b6ff', ate: 1.4, dur: 0.7, y: 1.08 }); break;
            case 'editando': fx.estilhacos({ ...mesa, y: 1.15 }, { cor: COR.nos, n: 5, forca: 1.2, tamanho: 0.05, dur: 0.8 }); break;
            case 'terminal': fx.brilho({ x: base.x, y: 1.15, z: base.z + 0.1 }, { cor: '#ffb062', raio: 0.3, dur: 0.5 }); break;
            case 'web': fx.feixe({ x: base.x, y: 1.9, z: base.z - 0.3 }, { x: base.x, y: 3.4, z: base.z - 0.3 }, { cor: '#9fe6ff', dur: 0.7, largura: 0.05 }); break;
            case 'agente': fx.projetil({ x: base.x, y: 1.2, z: base.z }, portao, { cor: COR.nos, raio: 0.1, arco: 2.5, dur: 1.0, rastro: false, aoChegar: (p) => fx.brilho(p, { cor: COR.nos, raio: 0.4 }) }); break;
            case 'teste': {
              const ok = ev.ok !== false, cor = ok ? '#5fe0a0' : '#ff5d4d';
              fx.anel(base, { cor, ate: 2.4 }); fx.glifo({ ...mesa, y: 2.3 }, ok ? 'passou' : 'falhou', { cor });
              if (!ok) fx.estilhacos(mesa, { cor, n: 6, forca: 1.4, tamanho: 0.06 });
              break;
            }
            case 'commit': mundo._commit(quem, base, mesa, ev.commit || {}); break;
            case 'push': fx.feixe(mesa, portao, { cor: COR.nos, dur: 0.9 }); fx.depois(0.3, () => { fx.coluna(portao.clone().setY(H), { cor: COR.nos, altura: 4, raio: 0.6 }); for (let l = 0; l < 3; l++) brilhoNos[l] = 1; }); break;
            case 'pr': fx.coluna(base, { cor: '#c9a8ff', altura: 3, raio: 0.3 }); fx.feixe(mesa, { x: planta.palco.x, y: 1.2, z: planta.palco.z }, { cor: '#c9a8ff', dur: 0.9 }); fx.depois(0.4, () => fx.anel(planta.palco, { cor: '#c9a8ff', ate: 2.8, y: 0.34 })); break;
            case 'ocioso': fx.brilho(mesa, { cor: '#9a9890', raio: 0.25, dur: 0.8, opacidade: 0.5 }); break;
            case 'tarefa_concluida': fx.coluna(quem.pos, { cor: COMMIT.feat, altura: 6 }); fx.projetil({ x: quem.pos.x, y: 1.6, z: quem.pos.z }, portao, { cor: COMMIT.feat, raio: 0.12, arco: 3, dur: 1.1, aoChegar: () => { for (let l = 0; l < 3; l++) brilhoNos[l] = 1; } }); quem.tocar?.('Cheering'); break;
            case 'tarefa_bloqueada': fx.anel(quem.pos, { cor: '#ff5d4d', ate: 1.8 }); fx.estilhacos({ x: quem.pos.x, y: 1.6, z: quem.pos.z }, { cor: '#ff5d4d', n: 5, forca: 1, tamanho: 0.06 }); break;
            case 'reuniao': {
              let m = planta.reunioes[0], dm = Infinity;
              for (const x of planta.reunioes) { const dd = Math.hypot(x.x - quem.pos.x, x.z - quem.pos.z); if (dd < dm) { dm = dd; m = x; } }
              fx.anel({ x: m.x, z: m.z }, { cor: '#c9a8ff', ate: 2.6, y: 1.05 }); fx.brilho({ x: m.x, y: 1.3, z: m.z }, { cor: '#c9a8ff', raio: 0.5 });
              break;
            }
            default: break;
          }
        } catch (err) { console.warn('[arena] evento', err); }
      },

      // O commit em três tempos: o esquadrão se forma na estação → salta ao portão e marcha pela rota → o mapa responde.
      _commit(quem, base, mesa, c) {
        const tipo = COMMIT[c.tipo] ? c.tipo : 'feat', cor = COMMIT[tipo];
        const tam = { p: 1, m: 2, g: 3 }[c.tamanho] || 1, n = 1 + tam * 2; // 3, 5 ou 7 unidades
        const rota = ROTA_DO_TIPO[tipo];
        fx.roteiro([
          // 1) preparo: o esquadrão se reúne em volta da mesa
          [0, () => {
            fx.orbitas(() => mesa, { cor, n, altura: -0.25, raio: 0.75, dur: 0.9, tamanho: 0.1 });
            fx.glifo({ ...mesa, y: 2.5 }, tipo, { cor });
            fx.anel(base, { cor, ate: 1.6 + tam * 0.6, dur: 0.9 });
            fx.coluna(base, { cor, altura: 2.5 + tam, raio: 0.35 + tam * 0.1, dur: 0.9 });
            quem.tocar?.(tipo === 'fix' || tipo === 'refactor' ? 'Hammer' : tipo === 'chore' ? 'Dig' : 'Cheering');
          }],
          // 2) travessia: salto da estação até o portão da base
          [0.75, () => fx.projetil({ ...mesa, y: 2.2 }, portao, { cor, raio: 0.16 + tam * 0.06, arco: 5.5, dur: 0.85, aoChegar: (p) => { fx.anel({ x: p.x, z: p.z }, { cor, ate: 2.2, y: H + 0.35 }); fx.brilho(p, { cor, raio: 0.7 }); } })],
          [1.6, () => mundo._rota(tipo, cor, n, tam, rota)],
        ]);
      },

      _rota(tipo, cor, n, tam, rota) {
        const peso = 0.5 + tam * 0.25;
        if (rota === 'selva') { // manutenção: limpa um acampamento da selva e traz o saque de volta
          const c = Math.floor(Math.random() * 4), p = campos[c];
          fx.projetil(portao, V(p.x, p.z, H + 0.4), { cor, raio: 0.14, arco: 2.4, dur: 0.8, aoChegar: (q) => {
            sustoCampo[c] = 1; fx.estilhacos(q, { cor, n: 6 + tam * 3, forca: 1.6 }); fx.anel({ x: q.x, z: q.z }, { cor, ate: 1.6 * peso + 0.6, y: H + 0.12 });
            fx.depois(0.35, () => fx.projetil(q, portao, { cor: COMMIT.feat, raio: 0.09, arco: 2, dur: 0.8, aoChegar: (z) => fx.brilho(z, { cor: COMMIT.feat, raio: 0.5 }) }));
          } });
          return;
        }
        const rt = rotas[rota];
        switch (tipo) {
          case 'feat': // ataque pela rota do meio até o escudo do núcleo
            marcha(rt, 0.02, 0.9, cor, n, 1.3, () => {
              flashEscudo = 1; empurrao[1] += 0.06 * tam;
              fx.estilhacos(topoNucleo, { cor, n: 8 + tam * 4, forca: 2.4 }); fx.pulsoLuz(topoNucleo, { cor, forca: 30 * peso }); fx.anel({ x: C.x, z: C.z }, { cor, ate: 2.4 + tam, y: H + 0.4 });
            });
            break;
          case 'perf': // um corredor veloz: risca a rota e acerta a primeira torre adversária de pé
            {
              const alvoT = caida[1] ? (caida[4] ? 0.9 : 0.84) : 0.64, pT = rt.at(alvoT).clone();
              marcha(rt, 0.02, alvoT, cor, 1, 0.55, () => {
                empurrao[1] += 0.05 * tam; tremor[caida[1] ? 4 : 1] = Math.max(tremor[caida[1] ? 4 : 1], 0.35);
                for (let i = 0; i < 2 + tam; i++) fx.depois(i * 0.12, () => fx.brilho({ x: pT.x + (Math.random() - 0.5), y: H + 1, z: pT.z + (Math.random() - 0.5) }, { cor, raio: 0.45 }));
                fx.anel({ x: pT.x, z: pT.z }, { cor, ate: 2 + tam * 0.5, y: H + 0.2 });
              }, 1.4);
              for (let i = 0; i < 6; i++) fx.depois(i * 0.09, () => { const a = rt.at(alvoT * i / 6), b = rt.at(alvoT * (i + 1) / 6); fx.feixe({ x: a.x, y: H + 0.3, z: a.z }, { x: b.x, y: H + 0.3, z: b.z }, { cor, dur: 0.7, largura: 0.06 }); });
            }
            break;
          case 'fix': // conserto: curandeiros até a torre do time na rota da esquerda
            marcha(rt, 0.02, 0.22, cor, n, 0.9, () => {
              const p = torresNos[0]; brilhoNos[0] = 1; empurrao[0] += 0.04 * tam;
              fx.coluna({ x: p.x, y: H, z: p.z }, { cor, altura: 4, raio: 0.5 }); fx.anel({ x: p.x, z: p.z }, { cor, ate: 1.6 + tam * 0.4, y: H + 0.12 });
            });
            break;
          case 'test': // batedor: põe uma sentinela de visão no vau do rio
            marcha(rt, 0.02, 0.48, cor, Math.max(1, tam), 1.0, (p) => { sentinela(p, cor, 3 + tam); empurrao[0] += 0.03 * tam; });
            break;
          case 'refactor': // reconstrução: a rota da direita é repavimentada e a torre do time cresce
            marcha(rt, 0.02, 0.24, cor, n, 0.9, () => {
              const p = torresNos[2]; quiqueNos[2] = 1; brilhoNos[2] = 0.7; empurrao[2] += 0.04 * tam;
              fx.estilhacos({ x: p.x, y: H + 1, z: p.z }, { cor: '#bba27a', n: 6 + tam * 3, forca: 1.8 });
              for (let i = 0; i < 8; i++) fx.depois(i * 0.07, () => { const a = rt.at(i / 8), b = rt.at((i + 1) / 8); fx.feixe({ x: a.x, y: H + 0.15, z: a.z }, { x: b.x, y: H + 0.15, z: b.z }, { cor, dur: 0.8, largura: 0.12 }); });
            });
            break;
          case 'docs': // porta-estandarte: finca uma bandeira no vau do rio, marcando o mapa
            marcha(rt, 0.02, 0.5, cor, Math.max(1, tam), 1.0, (p) => { bandeirola(p, cor, 3.5 + tam); fx.glifo({ x: p.x, y: H + 2, z: p.z }, 'docs', { cor, tamanho: 0.6 }); empurrao[2] += 0.03 * tam; });
            break;
          default: break;
        }
      },

      objetivo(o) {
        progAlvo = Math.max(0, Math.min(1, o?.progresso || 0));
        rotulo.escrever(o ? `${Math.round(progAlvo * 100)}%` : '', o?.titulo ? String(o.titulo) : '');
      },

      descartar() {
        fx.descartar(); vagalumes.descartar(); brasas.descartar(); polen.descartar(); rotulo.descartar();
        rioGeo.dispose(); rioPontos.material.dispose(); peao.dispose(); bichoGeo.dispose(); corpoNos.dispose(); corpoEles.dispose(); pontaGeo.dispose();
        descartarGrupo(g);
      },
    };
    return mundo;
  },
};

void cone;
