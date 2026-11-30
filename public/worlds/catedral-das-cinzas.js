// Catedral das Cinzas: um santuário gótico suspenso sobre o abismo, com forja, relicário e brasas.
// O trabalho do time é forjado nas estações e levado ao Sino do objetivo, à forja, aos vitrais, ao
// arquivo de relíquias ou, quando é só limpeza, às cinzas do abismo. Estudo: docs/mundos/estudos/catedral-das-cinzas.md
import { fosco, aceso, puro, caixa, cilindro, cone, disco, em, grupo, muitos, placa, tocha, semente, Particulas, Efeitos, descartarGrupo, THREE } from './kit.js';

const COR = {
  piso: '#7b726b', rejunte: '#3f3836', pedra: '#6c6369', pedraEscura: '#3b3438', pedraFundo: '#3d3439',
  madeira: '#5c3d29', ferro: '#2f2c2e', tapete: '#6e2622', bronze: '#8a6236',
  brasa: '#ff8a3a', chama: '#ffb347', cinza: '#b9aea6', abismo: '#3a160d', ouro: '#ffc45e',
};
// Uma cor por tipo de commit (as mesmas do diário do site, um pouco mais vivas para brilhar no escuro).
const COMMIT = { feat: '#a493ff', fix: '#5fe0a0', refactor: '#ff8a3d', perf: '#4fd8ea', test: '#7cb6ff', docs: '#f0cf86', chore: '#d98466' };
const CLIPE = { feat: 'Cheering', fix: 'Hammer', refactor: 'Saw', perf: 'Throw', test: 'Lockpick', docs: 'Interact', chore: 'Dig' };
const VITRAL = ['#a3302a', '#c8642a', '#e2a640', '#2f7480', '#523f86', '#7c2c4e', '#3f7c56', '#d88a3a'];

const NADA = new THREE.MeshBasicMaterial();
/** Uma peça para fundir: geometria posicionada (não vai para a cena). */
const peca = (geo, x = 0, y = 0, z = 0, o = {}) => {
  const m = new THREE.Mesh(geo, NADA);
  m.position.set(x, y, z); m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
  if (o.s) m.scale.set(...o.s);
  return m;
};
/** Junta várias peças numa geometria só: uma chamada de desenho por material. */
function fundir(pecas) {
  const geos = []; let total = 0;
  for (const m of pecas) {
    m.updateMatrix();
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    g.applyMatrix4(m.matrix);
    if (!g.attributes.normal) g.computeVertexNormals();
    geos.push(g); total += g.attributes.position.count;
  }
  const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3);
  let o = 0;
  for (const g of geos) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; g.dispose(); }
  for (const m of pecas) m.geometry.dispose();
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.computeBoundingSphere();
  return out;
}
const solido = (pecas, mat, { projeta = true, recebe = true } = {}) => { const m = new THREE.Mesh(fundir(pecas), mat); m.castShadow = projeta; m.receiveShadow = recebe; return m; };

/** Arco ogival (gótico): vão l, trecho reto h0, raio r (r = l é o arco equilátero). */
function ogiva(l, h0, alvo, cx = 0, cy = 0, r = l * 0.8) {
  const ang = Math.acos((l / 2 - r) / r);
  alvo.moveTo(cx - l / 2, cy);
  alvo.lineTo(cx - l / 2, cy + h0);
  alvo.absarc(cx - l / 2 + r, cy + h0, r, Math.PI, ang, true);
  alvo.absarc(cx + l / 2 - r, cy + h0, r, Math.PI - ang, 0, true);
  alvo.lineTo(cx + l / 2, cy);
  return alvo;
}
const alturaOgiva = (l, h0, r = l * 0.8) => h0 + Math.sqrt(r * r - (r - l / 2) ** 2);
/** Parede com empenas no topo e vãos ogivais/rosáceas; espessura cresce em +z. */
function parede(larg, alt, esp, baia, aberturas, rosas = []) {
  const s = new THREE.Shape();
  s.moveTo(-larg / 2, 0); s.lineTo(larg / 2, 0); s.lineTo(larg / 2, alt);
  for (let x = larg / 2; x > -larg / 2 + 0.01; x -= baia) { s.lineTo(x - baia / 2, alt + 3.2); s.lineTo(Math.max(-larg / 2, x - baia), alt); }
  s.closePath();
  for (const a of aberturas) s.holes.push(ogiva(a.l, a.h0, new THREE.Path(), a.x, a.y));
  for (const c of rosas) { const p = new THREE.Path(); p.absarc(c.x, c.y, c.r, 0, Math.PI * 2, false); s.holes.push(p); }
  return new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false, curveSegments: 5 });
}
/** Moldura de tela: retângulo com topo pontudo (low-poly). */
function moldura(w, h, ponta) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(w * 0.22, h + ponta * 0.7); s.lineTo(0, h + ponta); s.lineTo(-w * 0.22, h + ponta * 0.7); s.lineTo(-w / 2, h); s.closePath();
  return s;
}

// ---------------- texturas feitas por código ----------------
function texVitral() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256;
  const g = c.getContext('2d'), r = semente(23);
  g.fillStyle = '#140e10'; g.fillRect(0, 0, 128, 256);
  const L = 7, A = 12, w = 128 / L * 1.0, h = 256 / A;
  for (let j = 0; j < A; j++) for (let i = 0; i < L; i++) {
    const x = i * w, y = j * h, d = r() > 0.5;
    const tri = d ? [[[x, y], [x + w, y], [x, y + h]], [[x + w, y], [x + w, y + h], [x, y + h]]] : [[[x, y], [x + w, y + h], [x, y + h]], [[x, y], [x + w, y], [x + w, y + h]]];
    for (const t of tri) {
      g.fillStyle = VITRAL[Math.floor(r() * VITRAL.length)];
      g.beginPath(); g.moveTo(...t[0]); g.lineTo(...t[1]); g.lineTo(...t[2]); g.closePath(); g.fill();
    }
  }
  // medalhão abstrato no meio: anéis e pétalas, nenhum símbolo
  g.lineWidth = 3; g.strokeStyle = '#140e10';
  for (let j = 0; j <= A; j++) { g.beginPath(); g.moveTo(0, j * h); g.lineTo(128, j * h); g.stroke(); }
  for (let i = 0; i <= L; i++) { g.beginPath(); g.moveTo(i * w, 0); g.lineTo(i * w, 256); g.stroke(); }
  g.fillStyle = '#e6b04a'; g.beginPath(); g.arc(64, 118, 30, 0, Math.PI * 2); g.fill();
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; g.fillStyle = k % 2 ? '#2f7480' : '#a3302a'; g.beginPath(); g.arc(64 + Math.cos(a) * 18, 118 + Math.sin(a) * 18, 9, 0, Math.PI * 2); g.fill(); }
  g.lineWidth = 4; g.beginPath(); g.arc(64, 118, 30, 0, Math.PI * 2); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function texRosa() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#120c12'; g.fillRect(0, 0, 256, 256);
  const anel = (r0, r1, n, cores, gira = 0) => {
    for (let k = 0; k < n; k++) {
      const a0 = gira + (k / n) * Math.PI * 2, a1 = gira + ((k + 1) / n) * Math.PI * 2;
      g.fillStyle = cores[k % cores.length];
      g.beginPath(); g.arc(128, 128, r1, a0 + 0.03, a1 - 0.03); g.arc(128, 128, r0, a1 - 0.03, a0 + 0.03, true); g.closePath(); g.fill();
    }
  };
  anel(92, 124, 18, ['#3a2f78', '#2a6672', '#4c3a8a', '#27586a']);
  anel(56, 88, 9, ['#2f7480', '#5a3f92', '#326c7c'], Math.PI / 18);
  for (let k = 0; k < 9; k++) { const a = Math.PI / 2 + k / 9 * Math.PI * 2; g.fillStyle = k % 2 ? '#8a4ab0' : '#3c84a0'; g.beginPath(); g.arc(128 + Math.cos(a) * 38, 128 + Math.sin(a) * 38, 14, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#c88a3a'; g.beginPath(); g.arc(128, 128, 18, 0, Math.PI * 2); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export default {
  id: 'catedral-das-cinzas',
  nome: 'Catedral das Cinzas',
  resumo: 'Um santuário gótico sobre o abismo: cada commit é forjado na estação e levado ao sino, à forja, aos vitrais, ao arquivo ou às cinzas.',
  ambiente: {
    ceu: '#170f14',
    nevoa: { cor: '#1d1418', perto: 100, longe: 250 },
    sol: { cor: '#cfc6ea', forca: 1.35, pos: [-20, 46, 24] },
    hemisferio: { ceu: '#b3a4c8', chao: '#5a3c2c', forca: 1.15 },
    preenchimento: { cor: '#ff9a5a', forca: 0.45 },
    exposicao: 1.12,
  },

  criar({ planta, reduzido }) {
    const g = grupo();
    const fx = new Efeitos(g, { reduzido });
    const vivos = [];
    const r = semente(31);
    const mov = reduzido ? 0 : 1;
    const texturas = [];

    // materiais únicos, reaproveitados
    const M = {
      pedra: fosco(COR.pedra), escura: fosco(COR.pedraEscura), fundo: fosco(COR.pedraFundo), branca: fosco('#ffffff'),
      madeira: fosco(COR.madeira), ferro: fosco(COR.ferro, { roughness: 0.6, metalness: 0.3 }), tapete: fosco(COR.tapete),
      rejunte: fosco(COR.rejunte), brasa: aceso(COR.brasa, 2.2), chama: aceso(COR.chama, 2.6), vela: fosco('#e8dcc0'),
      ouro: fosco('#b88a3c', { roughness: 0.45, metalness: 0.5 }),
    };

    // ================= chão: o santuário suspenso =================
    // laje (vai além do piso para trás e para a esquerda, onde ficam as paredes) e a rocha que a sustenta no abismo
    const laje = em(caixa(54, 0.4, 45, M.rejunte), -3.5, -0.22, -6);
    laje.castShadow = false; g.add(laje);
    const lajes = [];
    for (let ix = 0; ix < 20; ix++) for (let iz = 0; iz < 16; iz++) {
      const v = r();
      const c = new THREE.Color(COR.piso).offsetHSL(0, (r() - 0.5) * 0.04, (v - 0.5) * 0.07);
      lajes.push({ x: -23 + 1.15 + ix * 2.3, y: -0.01, z: -16 + 1 + iz * 2, sx: 2.2, sy: 0.06, sz: 1.9, cor: `#${c.getHexString()}` });
    }
    const pisoLajes = muitos(new THREE.BoxGeometry(1, 1, 1), M.branca, lajes); pisoLajes.castShadow = false; g.add(pisoLajes);
    // passadeira vermelha no corredor (plana: não atrapalha a travessia)
    const tapete = em(caixa(46, 0.02, 1.3, M.tapete), 0, 0.03, planta.corredor.z); tapete.castShadow = false; g.add(tapete);
    const bordas = solido([peca(new THREE.BoxGeometry(46, 0.025, 0.08), 0, 0.035, planta.corredor.z - 0.68), peca(new THREE.BoxGeometry(46, 0.025, 0.08), 0, 0.035, planta.corredor.z + 0.68)], M.ouro, { projeta: false });
    g.add(bordas);
    // fundação: blocos escuros e a raiz de rocha que desce no abismo
    g.add(solido([
      peca(new THREE.BoxGeometry(54, 4, 45), -3.5, -2.45, -6),
      peca(new THREE.BoxGeometry(50, 3, 41), -3.5, -5.8, -6),
      peca(new THREE.ConeGeometry(26, 34, 7), -3.5, -24, -6, { rx: Math.PI }),
    ], M.fundo, { projeta: false }));
    // mureta baixa na frente e na direita (abaixo de 1,2: não tapa ninguém), com o abismo logo depois
    const postes = [];
    for (let x = -23; x <= 23.4; x += 2.1) postes.push({ x, y: 0.42, z: 16.35 });
    for (let z = -16; z < 16; z += 2.1) postes.push({ x: 23.35, y: 0.42, z });
    g.add(muitos(new THREE.BoxGeometry(0.32, 0.84, 0.32), M.escura, postes));
    g.add(solido([peca(new THREE.BoxGeometry(46.8, 0.16, 0.42), 0.2, 0.92, 16.35), peca(new THREE.BoxGeometry(0.42, 0.16, 32.6), 23.35, 0.92, 0.05)], M.pedra));

    // ================= o abismo =================
    g.add(em(disco(260, puro(COR.abismo), 32), 0, -46, 0));
    const fendas = [];
    for (let i = 0; i < 22; i++) { const a = r() * Math.PI * 2, d = 45 + r() * 70; fendas.push({ x: Math.cos(a) * d, y: -45.5, z: Math.sin(a) * d, sx: 5 + r() * 10, sy: 0.2, sz: 0.25 + r() * 0.35, ry: r() * Math.PI }); }
    const fendasM = muitos(new THREE.BoxGeometry(1, 1, 1), puro('#c2401a'), fendas); fendasM.castShadow = false; g.add(fendasM);
    // ilhotas de rocha à deriva, abaixo do piso (balançam devagar)
    const ilhas = [];
    for (let i = 0; i < 9; i++) {
      const frente = i % 2 === 0;
      ilhas.push({ x: frente ? -18 + r() * 52 : 30 + r() * 14, y: -7 - r() * 12, z: frente ? 24 + r() * 14 : -20 + r() * 40, s: 1.2 + r() * 2.2, ry: r() * 6, fase: r() * 10 });
    }
    const ilhasM = muitos(new THREE.DodecahedronGeometry(1, 0), M.escura, ilhas);
    const ilhasBrasa = muitos(new THREE.OctahedronGeometry(0.35, 0), M.brasa, ilhas.map((it) => ({ ...it, y: it.y + it.s * 0.9, s: 1 })));
    ilhasBrasa.castShadow = false; g.add(ilhasM, ilhasBrasa);
    const tmp = new THREE.Object3D();
    vivos.push({ atualizar(agora) {
      if (!mov) return;
      const t = agora / 1000;
      ilhas.forEach((it, i) => {
        const y = it.y + Math.sin(t * 0.4 + it.fase) * 0.6;
        tmp.position.set(it.x, y, it.z); tmp.rotation.set(0, it.ry + t * 0.05, 0); tmp.scale.setScalar(it.s); tmp.updateMatrix(); ilhasM.setMatrixAt(i, tmp.matrix);
        tmp.position.y = y + it.s * 0.9; tmp.scale.setScalar(1); tmp.rotation.y = t * 0.8 + it.fase; tmp.updateMatrix(); ilhasBrasa.setMatrixAt(i, tmp.matrix);
      });
      ilhasM.instanceMatrix.needsUpdate = true; ilhasBrasa.instanceMatrix.needsUpdate = true;
    } });

    // ================= a nave: parede do fundo e parede da esquerda =================
    const texV = texVitral(); texturas.push(texV);
    const vidro = puro('#ffffff', { map: texV });
    const vitrais = []; // posições, para os efeitos
    const janelas = []; // instâncias de vidro
    // parede do fundo (z < -16): sete baias, a do meio com a rosácea atrás do sino
    const XF = [-24, -15, -6, 3, 12, 21, 30], ZF = -26.2, ESP = 1.3;
    const abF = [], rosas = [{ x: 0, y: 7.2, r: 4.4 }];
    for (const x of XF) if (x !== 3) abF.push({ x, y: 2.2, l: 3.6, h0: 6.5 });
    const pF = em(new THREE.Mesh(parede(72, 18, ESP, 9, abF.map((a) => ({ ...a, x: a.x - 3 })), rosas), M.fundo), 3, 0, ZF);
    pF.receiveShadow = true; g.add(pF);
    const hJ = alturaOgiva(3.6, 6.5);
    for (const a of abF) {
      janelas.push({ x: a.x, y: a.y + hJ / 2, z: ZF + 0.6, sx: 4.2, sy: hJ + 0.6, sz: 1 });
      vitrais.push(new THREE.Vector3(a.x, a.y + hJ * 0.55, ZF + 1.4));
    }
    // parede da esquerda (x < -23)
    const ZL = [-20, -11, -2, 7, 16, 25], XL = -31.2;
    const abL = ZL.map((z) => ({ x: -z, y: 2.2, l: 3.6, h0: 6.5 }));
    // girada 90°, o x local vira -z do mundo (por isso as aberturas usam x = -z)
    const pL = em(new THREE.Mesh(parede(56, 18, ESP, 9, abL), M.fundo), XL, 0, 0, Math.PI / 2);
    pL.receiveShadow = true; g.add(pL);
    for (const z of ZL) {
      if (z === -2 || z === 7) continue; // atrás da forja e do arquivo, as janelas ficam fechadas
      janelas.push({ x: XL + 0.6, y: 2.2 + hJ / 2, z, sx: 4.2, sy: hJ + 0.6, sz: 1, ry: Math.PI / 2 });
      vitrais.push(new THREE.Vector3(XL + 1.4, 2.2 + hJ * 0.55, z));
    }
    // vãos fechados com pedra onde a forja e o arquivo encostam
    g.add(solido([peca(new THREE.BoxGeometry(0.6, hJ + 0.4, 4), XL + 0.7, 2.2 + hJ / 2, -2), peca(new THREE.BoxGeometry(0.6, hJ + 0.4, 4), XL + 0.7, 2.2 + hJ / 2, 7)], M.fundo, { projeta: false }));
    const brilhoJ = janelas.map(() => 0);
    const vidros = muitos(new THREE.PlaneGeometry(1, 1), vidro, janelas.map((j) => ({ ...j, cor: '#ffffff' })));
    vidros.castShadow = false; vidros.receiveShadow = false; g.add(vidros);
    // rosácea: vidro frio atrás do sino, para o bronze aceso se destacar
    const texR = texRosa(); texturas.push(texR);
    const rosa = em(new THREE.Mesh(new THREE.CircleGeometry(4.8, 28), puro('#c9c4ff', { map: texR })), 3, 7.2, ZF + 0.6);
    g.add(rosa);
    // contrafortes com pináculos, nas duas paredes
    const contra = [], pinaculos = [];
    for (const x of [-28.5, -19.5, -10.5, -1.5, 7.5, 16.5, 25.5, 34.5]) { contra.push({ x, y: 9.5, z: -24.2, sx: 1.8, sy: 19, sz: 2.2 }); pinaculos.push({ x, y: 21, z: -24.2, s: 1 }); }
    for (const z of [-24.5, -15.5, -6.5, 2.5, 11.5, 20.5, 29.5]) { contra.push({ x: -29.2, y: 9.5, z, sx: 2.2, sy: 19, sz: 1.8 }); pinaculos.push({ x: -29.2, y: 21, z, s: 1 }); }
    const contraM = muitos(new THREE.BoxGeometry(1, 1, 1), M.fundo, contra); contraM.castShadow = false; g.add(contraM);
    g.add(muitos(new THREE.ConeGeometry(1.1, 4, 4), M.fundo, pinaculos));
    // arcobotantes: arcos no topo ligando os contrafortes (silhueta contra o céu)
    g.add(solido([
      ...[-28.5, -19.5, -10.5, 16.5, 25.5].map((x) => peca(new THREE.BoxGeometry(9.2, 0.7, 0.9), x + 4.5, 19.2, -24.2)),
      ...[-24.5, -15.5, -6.5, 2.5, 11.5, 20.5].map((z) => peca(new THREE.BoxGeometry(0.9, 0.7, 9.2), -29.2, 19.2, z + 4.5)),
    ], M.fundo, { projeta: false }));

    // lanternas penduradas nos contrafortes (balançam)
    const lanternas = [];
    for (const [x, z] of [[-19.5, -22.6], [-10.5, -22.6], [16.5, -22.6], [25.5, -22.6], [-27.6, -6.5], [-27.6, 20.5]]) {
      const piv = em(grupo(), x, 15.5, z);
      piv.add(new THREE.Mesh(fundir([peca(new THREE.CylinderGeometry(0.05, 0.05, 6, 4), 0, -3, 0), peca(new THREE.BoxGeometry(0.8, 0.12, 0.8), 0, -6.1, 0), peca(new THREE.BoxGeometry(0.62, 0.12, 0.62), 0, -7.1, 0), peca(new THREE.ConeGeometry(0.55, 0.5, 4), 0, -5.8, 0, { ry: Math.PI / 4 }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => peca(new THREE.BoxGeometry(0.06, 1, 0.06), a * 0.32, -6.6, b * 0.32))]), M.ferro));
      piv.add(em(new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), M.chama), 0, -6.6, 0));
      g.add(piv); lanternas.push({ piv, fase: r() * 6 });
    }
    // braço de ferro que segura cada lanterna
    g.add(solido(lanternas.map(({ piv }) => peca(new THREE.BoxGeometry(0.2, 0.2, 1.6), piv.position.x, 15.5, piv.position.z + (piv.position.z < -20 ? -0.6 : 0))), M.ferro, { projeta: false }));

    // ================= o Sino do objetivo (monumento) =================
    const SX = 7.5, SZ = -19.2;
    g.add(solido([
      peca(new THREE.BoxGeometry(11, 1.2, 5), SX, 0.6, SZ),
      peca(new THREE.BoxGeometry(9.6, 0.5, 4.2), SX, 1.45, SZ),
      peca(new THREE.BoxGeometry(1.6, 10, 1.8), SX - 3.8, 6.7, SZ),
      peca(new THREE.BoxGeometry(1.6, 10, 1.8), SX + 3.8, 6.7, SZ),
      peca(new THREE.BoxGeometry(9.4, 0.8, 1.2), SX, 11.4, SZ),
      peca(new THREE.ConeGeometry(0.9, 3.2, 4), SX - 3.8, 13.4, SZ, { ry: Math.PI / 4 }),
      peca(new THREE.ConeGeometry(0.9, 3.2, 4), SX + 3.8, 13.4, SZ, { ry: Math.PI / 4 }),
    ], M.pedra));
    // arco ogival sobre o sino
    const arcoS = new THREE.Shape(); ogiva(9.2, 0, arcoS, 0, 0, 7.4);
    arcoS.holes.push(ogiva(6, 0, new THREE.Path(), 0, 0.01, 4.8));
    const arcoG = new THREE.ExtrudeGeometry(arcoS, { depth: 1.2, bevelEnabled: false, curveSegments: 6 });
    arcoG.translate(0, 0, -0.6);
    g.add(em(new THREE.Mesh(arcoG, M.pedra), SX, 11.8, SZ));
    // o sino: perfil torneado de bronze; o bronze acende com o progresso
    const perfil = [[0, 0.1], [0.55, 0.1], [0.85, -0.25], [1.0, -1.2], [1.15, -2.3], [1.45, -3.1], [1.95, -3.7], [2.1, -3.95], [1.9, -3.95], [1.4, -3.4]].map(([x, y]) => new THREE.Vector2(x, y));
    const matSino = new THREE.MeshStandardMaterial({ color: COR.bronze, roughness: 0.42, metalness: 0.55, flatShading: true, emissive: '#ff9a2e', emissiveIntensity: 0.1, side: THREE.DoubleSide });
    const pivoSino = em(grupo(), SX, 11.0, SZ);
    const sino = new THREE.Mesh(new THREE.LatheGeometry(perfil, 14), matSino); sino.castShadow = true;
    const badalo = em(new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 0), M.ferro), 0, -3.5, 0);
    pivoSino.add(sino, badalo, em(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.5), M.ferro), 0, 0.3, 0));
    g.add(pivoSino);
    const SINO = new THREE.Vector3(SX, 9, SZ), BOCA = { x: SX, z: SZ };
    // canais de brasa nos pilares: enchem de baixo para cima com o progresso
    const H_CANAL = 8.4;
    const geoCanal = new THREE.BoxGeometry(0.42, H_CANAL, 0.1); geoCanal.translate(0, H_CANAL / 2, 0);
    const matCanal = aceso(COR.ouro, 2.2);
    const canais = [-1, 1].map((l) => { const c = em(new THREE.Mesh(geoCanal, matCanal), SX + l * 3.8, 1.9, SZ + 0.97); c.castShadow = false; g.add(c); return c; });
    g.add(solido([-1, 1].map((l) => peca(new THREE.BoxGeometry(0.62, H_CANAL + 0.3, 0.06), SX + l * 3.8, 1.9 + H_CANAL / 2, SZ + 0.92)), M.ferro, { projeta: false }));
    const marcas = [];
    for (let k = 1; k <= 9; k++) for (const l of [-1, 1]) marcas.push({ x: SX + l * 3.8, y: 1.9 + (H_CANAL * k) / 10, z: SZ + 1.0, sx: 0.8, sy: 0.08, sz: 0.08 });
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), M.ferro, marcas));
    const coroa = em(new THREE.Mesh(new THREE.OctahedronGeometry(0.8, 0), aceso(COR.ouro, 2.6)), SX, 18.6, SZ); coroa.scale.y = 1.6; coroa.visible = false; g.add(coroa);
    const titulo = placa(9, 2.2, { cor: '#ffe2b0' });
    g.add(em(titulo.malha, SX + 2.2, 2.2, SZ + 3.4, Math.PI / 4));
    const luzSino = new THREE.PointLight('#ffb050', 10, 20, 1.6); luzSino.position.set(SX, 6, SZ + 3); g.add(luzSino);
    let progresso = 0, progressoVisto = 0, sinoAmp = 0, sinoFase = 0, sinoFlash = 0;
    const tocarSino = (forca) => { sinoAmp = Math.min(0.42, sinoAmp + forca * mov); sinoFlash = Math.min(2.5, sinoFlash + forca * 4); };

    // ================= a forja (parede esquerda) =================
    const FX0 = -26.6, FZ = -2;
    g.add(solido([
      peca(new THREE.BoxGeometry(3.8, 3.4, 5.2), FX0, 1.7, FZ),
      peca(new THREE.CylinderGeometry(1.4, 3.3, 3, 4), FX0, 4.9, FZ, { ry: Math.PI / 4 }),
      peca(new THREE.BoxGeometry(2, 13, 2), FX0, 12.6, FZ),
      peca(new THREE.BoxGeometry(2.5, 0.6, 2.5), FX0, 19.3, FZ),
      peca(new THREE.BoxGeometry(0.5, 0.5, 5.6), FX0 + 1.9, 3.3, FZ),
    ], M.escura));
    const boca = em(new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.4, 2.8), aceso('#ff6a22', 2.4)), FX0 + 1.85, 1.15, FZ); boca.castShadow = false; g.add(boca);
    const brasasForja = []; for (let i = 0; i < 12; i++) brasasForja.push({ x: FX0 + 1.4 + r() * 0.5, y: 0.6 + r() * 0.25, z: FZ - 1.2 + r() * 2.4, s: 0.18 + r() * 0.15, ry: r() * 6 });
    g.add(muitos(new THREE.DodecahedronGeometry(1, 0), M.brasa, brasasForja));
    // bigorna e fole
    g.add(solido([
      peca(new THREE.CylinderGeometry(0.35, 0.5, 0.75, 6), -24.3, 0.38, 1.4),
      peca(new THREE.BoxGeometry(1.1, 0.3, 0.5), -24.3, 0.9, 1.4),
      peca(new THREE.ConeGeometry(0.25, 0.6, 4), -23.5, 0.9, 1.4, { rz: -Math.PI / 2 }),
    ], M.ferro));
    const fole = em(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 0.9), M.madeira), -24.6, 0.4, -5.2); g.add(fole);
    const luzForja = new THREE.PointLight('#ff7a30', 36, 18, 1.6); luzForja.position.set(-24, 1.8, FZ); g.add(luzForja);
    const FORJA = new THREE.Vector3(FX0 + 1.9, 1.2, FZ), BIGORNA = new THREE.Vector3(-24.3, 1.1, 1.4), CHAMINE = new THREE.Vector3(FX0, 19.8, FZ);
    let forjaClarao = 0;

    // ================= o arquivo de relíquias (docs) =================
    const AX = -24.4, AZ = planta.descanso.passatempo.olhaPara.z;
    g.add(solido([
      peca(new THREE.BoxGeometry(1.3, 5.6, 5.4), AX - 0.2, 2.8, AZ),
      peca(new THREE.ConeGeometry(3.4, 2.2, 4), AX - 0.2, 6.7, AZ, { ry: Math.PI / 4, s: [0.3, 1, 1] }),
    ], M.escura));
    const nichos = [], velasA = [], reliquias = [];
    for (let lin = 0; lin < 3; lin++) for (let col = 0; col < 4; col++) {
      const z = AZ - 1.95 + col * 1.3, y = 1.2 + lin * 1.45;
      nichos.push({ x: AX + 0.47, y, z, sx: 0.06, sy: 1.05, sz: 0.95 });
      velasA.push({ x: AX + 0.6, y: y - 0.2, z: z + 0.25, s: 1 });
      reliquias.push({ x: AX + 0.62, y: y - 0.33, z: z - 0.15, sx: 0.3, sy: 0.32, sz: 0.36, cor: ['#b88a3c', '#6e5a8a', '#8a3a30', '#3c6e72'][(lin + col) % 4] });
    }
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), fosco('#120c0e'), nichos));
    const matVelasA = aceso(COR.chama, 2);
    const velasAM = muitos(new THREE.ConeGeometry(0.08, 0.26, 4), matVelasA, velasA); velasAM.castShadow = false; g.add(velasAM);
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), M.branca, reliquias));
    const ARQUIVO = new THREE.Vector3(AX + 0.7, 3, AZ);
    let arquivoFlash = 0;

    // ================= palco: o púlpito de pedra e o retábulo de revisão =================
    const P = planta.palco;
    g.add(solido([
      peca(new THREE.CylinderGeometry(2.5, 2.6, 0.1, 10), P.x, 0.05, P.z),
      peca(new THREE.CylinderGeometry(2.9, 3.0, 0.05, 10), P.x, 0.025, P.z),
      peca(new THREE.BoxGeometry(3.6, 0.4, 0.6), P.x, 0.2, -8.7),
    ], M.pedra, { projeta: false }));
    const ret = new THREE.ExtrudeGeometry(moldura(3.2, 2.2, 1.1), { depth: 0.35, bevelEnabled: false }); ret.translate(0, 0.4, -0.2);
    g.add(em(new THREE.Mesh(ret, M.escura), P.x, 0, -8.75));
    const vidroRet = new THREE.ExtrudeGeometry(moldura(2.5, 1.7, 0.8), { depth: 0.04, bevelEnabled: false }); vidroRet.translate(0, 0.72, 0.16);
    const matRet = aceso('#e2a640', 0.5);
    g.add(em(new THREE.Mesh(vidroRet, matRet), P.x, 0, -8.75));
    const PAINEL = new THREE.Vector3(P.x, 2.0, -8.5);
    let retFlash = 0;
    for (const dx of [-2.3, 2.3]) { const t = tocha({ altura: 1.5, luz: true, forca: 16, alcance: 11, haste: COR.ferro }); g.add(em(t.grupo, P.x + dx, 0, -8.3)); vivos.push(t); }

    // ================= quatro mesas de reunião: mesas redondas de pedra com candelabro =================
    const pMesas = [], pVelas = [];
    for (const m of planta.reunioes) {
      pMesas.push(peca(new THREE.CylinderGeometry(0.45, 0.6, 0.9, 8), m.x, 0.45, m.z), peca(new THREE.CylinderGeometry(1.05, 1.0, 0.14, 12), m.x, 0.95, m.z));
      pMesas.push(peca(new THREE.CylinderGeometry(0.06, 0.12, 0.35, 5), m.x, 1.2, m.z), peca(new THREE.BoxGeometry(0.5, 0.04, 0.05), m.x, 1.36, m.z));
      for (const d of [-0.25, 0, 0.25]) { pMesas.push(peca(new THREE.CylinderGeometry(0.04, 0.04, 0.16, 5), m.x + d, 1.46, m.z)); pVelas.push(peca(new THREE.ConeGeometry(0.05, 0.16, 4), m.x + d, 1.62 + (d === 0 ? 0.04 : 0), m.z)); }
      pMesas.push(peca(new THREE.BoxGeometry(0.9, 0.012, 0.6), m.x + 0.1, 1.03, m.z + 0.35, { ry: 0.3 })); // mapa aberto
    }
    g.add(solido(pMesas, M.pedra));
    const velasMesas = solido(pVelas, M.chama, { projeta: false }); g.add(velasMesas);

    // ================= os cinco pontos de descanso =================
    const D = planta.descanso, A = planta.alturaAssento;
    // conversa: braseiro no centro e dois bancos de pedra
    const C = D.conversa.centro;
    g.add(solido([
      peca(new THREE.BoxGeometry(2.2, A, 0.62), C.x, A / 2, D.conversa.assentos[0].z),
      peca(new THREE.BoxGeometry(2.2, A, 0.62), C.x, A / 2, D.conversa.assentos[2].z),
      peca(new THREE.CylinderGeometry(0.7, 0.8, 0.45, 8), C.x, 0.22, C.z),
    ], M.pedra));
    g.add(muitos(new THREE.DodecahedronGeometry(1, 0), M.brasa, Array.from({ length: 6 }, (_, i) => ({ x: C.x + Math.cos(i) * 0.35, y: 0.5, z: C.z + Math.sin(i) * 0.35, s: 0.16 }))));
    const fogo = tocha({ altura: 0.4, luz: true, forca: 22, alcance: 12, haste: COR.ferro });
    g.add(em(fogo.grupo, C.x, 0.1, C.z)); vivos.push(fogo);
    // passatempo: dois tamboretes e uma mesinha com um jogo de peças, de frente para o arquivo
    const pa = D.passatempo.assentos;
    g.add(solido([
      ...pa.map((s) => peca(new THREE.CylinderGeometry(0.34, 0.38, A, 7), s.x, A / 2, s.z)),
      peca(new THREE.BoxGeometry(0.8, 0.6, 1.6), -20.4, 0.3, 10.5),
    ], M.madeira));
    // bebida: balcão de pedra com caldeirão de sidra quente, canecas e barris
    const B = D.bebida.balcao;
    g.add(solido([
      peca(new THREE.BoxGeometry(1, 1.0, 4, 1), B.x, 0.5, B.z),
      peca(new THREE.CylinderGeometry(0.42, 0.34, 0.45, 8), B.x, 1.22, B.z - 1.1),
      ...[0.2, 0.8, 1.3].map((dz) => peca(new THREE.CylinderGeometry(0.09, 0.08, 0.18, 6), B.x + 0.15, 1.09, B.z + dz)),
    ], M.pedra));
    g.add(solido([peca(new THREE.BoxGeometry(1.15, 0.08, 4.15), B.x, 1.02, B.z), ...[-1.2, 0, 1.2].map((dz) => peca(new THREE.CylinderGeometry(0.45, 0.45, 0.95, 8), B.x - 1.4, 0.45, B.z + dz, { rx: Math.PI / 2, ry: Math.PI / 2 }))], M.madeira));
    const sidra = em(new THREE.Mesh(new THREE.CircleGeometry(0.36, 8), aceso('#e08a3a', 1.2)), B.x, 1.43, B.z - 1.1); sidra.rotation.x = -Math.PI / 2; g.add(sidra);
    // duelo: mesa de prova com duas lâminas de treino cruzadas
    const DU = D.duelo;
    g.add(solido([peca(new THREE.BoxGeometry(DU.tamanho.x, 0.12, DU.tamanho.z), DU.centro.x, 0.86, DU.centro.z), peca(new THREE.BoxGeometry(DU.tamanho.x - 0.6, 0.8, 0.5), DU.centro.x, 0.4, DU.centro.z)], M.pedra));
    g.add(solido([peca(new THREE.BoxGeometry(2.2, 0.05, 0.14), DU.centro.x, 0.95, DU.centro.z, { ry: 0.45 }), peca(new THREE.BoxGeometry(2.2, 0.05, 0.14), DU.centro.x, 0.96, DU.centro.z, { ry: -0.45 }), peca(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 8), DU.centro.x + 1.1, 0.95, DU.centro.z + 0.5)], M.ferro));
    // jogo: tabuleiro de casas claras e escuras com peças
    const J = D.jogo;
    g.add(solido([peca(new THREE.BoxGeometry(J.tamanho.x, 0.1, J.tamanho.z), J.centro.x, 0.78, J.centro.z), peca(new THREE.BoxGeometry(J.tamanho.x - 0.5, 0.74, 0.5), J.centro.x, 0.37, J.centro.z)], M.madeira));
    const casas = [], pecasJ = [];
    for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) casas.push({ x: J.centro.x - 1.05 + i * 0.3, y: 0.84, z: J.centro.z - 0.45 + k * 0.3, sx: 0.29, sy: 0.02, sz: 0.29, cor: (i + k) % 2 ? '#d8c8a4' : '#3a2a26' });
    for (let i = 0; i < 7; i++) pecasJ.push({ x: J.centro.x - 0.9 + r() * 1.8, y: 0.96, z: J.centro.z - 0.4 + r() * 0.8, s: 1, cor: i % 2 ? '#e8dcc0' : '#8a3a30' });
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), M.branca, casas), muitos(new THREE.ConeGeometry(0.07, 0.22, 5), M.branca, pecasJ));

    // ================= braseiro da beira do abismo (destino das cinzas: chore) =================
    const ABX = 21.7, ABZ = 14.9;
    g.add(solido([peca(new THREE.CylinderGeometry(0.55, 0.3, 0.35, 6), ABX, 0.85, ABZ), peca(new THREE.CylinderGeometry(0.08, 0.2, 0.7, 5), ABX, 0.35, ABZ)], M.ferro));
    const fogoAbismo = tocha({ altura: 0.75, luz: true, forca: 18, alcance: 12, haste: COR.ferro });
    g.add(em(fogoAbismo.grupo, ABX, 0.2, ABZ)); vivos.push(fogoAbismo);
    const ABISMO = new THREE.Vector3(ABX, 1.2, ABZ), QUEDA = new THREE.Vector3(27, -14, 21);

    // ================= ambiente vivo: brasas do abismo, cinza que cai, faíscas da chaminé =================
    const k = reduzido ? 0.3 : 1;
    const parts = [
      new Particulas({ n: 220, cor: '#ff7a2e', tamanho: 0.5, caixa: [-30, -26, 17.5, 46, 0, 40], vel: [0, 1.4 * k, 0], espalha: 0.4 * k, aditivo: true, semente: 3 }),
      new Particulas({ n: 180, cor: '#ff9a3a', tamanho: 0.5, caixa: [24.5, -26, -30, 46, 0, 17.5], vel: [0, 1.4 * k, 0], espalha: 0.4 * k, aditivo: true, semente: 5 }),
      new Particulas({ n: 140, cor: '#ffb057', tamanho: 0.12, caixa: [-23, 0.3, -16, 23, 6, 16], vel: [0, 0.22 * k, 0], espalha: 0.35 * k, aditivo: true, opacidade: 0.7, semente: 9 }),
      new Particulas({ n: 240, cor: COR.cinza, tamanho: 0.08, caixa: [-30, 0, -28, 30, 18, 20], vel: [0.05 * k, -0.28 * k, 0], espalha: 0.25 * k, opacidade: 0.55, semente: 13 }),
      new Particulas({ n: 90, cor: '#ffc066', tamanho: 0.16, caixa: [FX0 - 0.8, 19.5, FZ - 0.8, FX0 + 0.8, 27, FZ + 0.8], vel: [0.1 * k, 2.2 * k, 0], espalha: 0.3 * k, aditivo: true, semente: 17 }),
    ];
    for (const p of parts) g.add(p.objeto);

    // ================= estações =================
    const estacoes = new Map(); // chave da mesa -> { chama, ociosa }
    const chave = (p) => `${Math.round((p?.x || 0) * 10)},${Math.round((p?.z || 0) * 10)}`;
    const matChamaEst = aceso(COR.chama, 2.6);
    const geoMoldura = new THREE.ExtrudeGeometry(moldura(1.32, 0.86, 0.42), { depth: 0.08, bevelEnabled: false });
    const geoChama = new THREE.ConeGeometry(0.06, 0.2, 4);
    const geoPagina = new THREE.PlaneGeometry(0.36, 0.46), matPagina = puro('#f3e3bc', { side: THREE.DoubleSide, transparent: true });

    const posMesa = (quem) => { const e = quem.estacao || quem.pos; return new THREE.Vector3(e?.x || 0, 1.5, e?.z || 0); };
    const idx = (quem) => Math.abs(Math.round((quem.estacao?.x || 0) * 3 + (quem.estacao?.z || 0) * 7));
    const acharEst = (quem) => estacoes.get(chave(quem.estacao));
    const acender = (quem, on) => { const e = acharEst(quem); if (e) { e.chama.visible = on; e.ociosa = false; } };

    function cenaCommit(quem, c) {
      const tipo = COMMIT[c?.tipo] ? c.tipo : 'feat', cor = COMMIT[tipo];
      const peso = { p: 1, m: 1.6, g: 2.4 }[c?.tamanho] || 1.3;
      const mesa = posMesa(quem);
      acender(quem, true);
      // 1º tempo, na estação: a brasa do trabalho se junta sobre a mesa e diz o tipo
      fx.orbitas(() => mesa, { cor, n: 3 + Math.round(peso), altura: 0.3, raio: 0.65, dur: 1.0 });
      fx.glifo({ x: mesa.x, y: mesa.y + 1.1, z: mesa.z }, tipo, { cor, dur: 1.8 });
      fx.estilhacos(mesa, { cor: COR.chama, n: Math.round(3 + 3 * peso), forca: 1.4, tamanho: 0.05, sobe: 0.6 });
      fx.brilho(mesa, { cor, raio: 0.35 * peso, dur: 0.7 });
      quem.tocar(CLIPE[tipo]);
      const chegada = (p, n = 10) => { fx.estilhacos(p, { cor, n: Math.round(n * peso), forca: 2.5, dur: 1.2 }); fx.pulsoLuz(p, { cor, forca: 30 * peso, alcance: 14 }); };
      switch (tipo) {
        case 'feat': // relíquia nova: voa em arco alto até o sino, que badala forte e solta uma coluna violeta
          fx.roteiro([
            [0.8, () => fx.projetil(mesa, SINO, { cor, raio: 0.16 * peso, arco: 7, dur: 1.3, aoChegar: (p) => {
              chegada(p, 12); tocarSino(0.14 * peso);
              fx.coluna({ x: SX, y: 13.5, z: SZ }, { cor, altura: 10, raio: 0.7 * peso, dur: 1.4 });
              fx.anel(BOCA, { cor, y: 7.1, ate: 4 * peso, dur: 1.1 });
            } })],
          ]);
          break;
        case 'perf': // ganho de velocidade: um raio reto e três brasas rápidas, o sino dá batidas curtas
          fx.roteiro([
            [0.6, () => fx.feixe(mesa, SINO, { cor, largura: 0.06 * peso, dur: 0.6 })],
            ...[0.65, 0.8, 0.95].map((t, i) => [t, () => fx.projetil(mesa, SINO, { cor, raio: 0.1 * peso, arco: 1.2, dur: 0.45, aoChegar: (p) => { tocarSino(0.05 * peso); fx.anel(BOCA, { cor, y: 7.1, ate: 2 + i, dur: 0.5 }); if (i === 2) chegada(p, 6); } })]),
          ]);
          break;
        case 'fix': // conserto: a peça vai à bigorna, três marteladas verdes, volta inteira
          fx.roteiro([
            [0.7, () => fx.projetil(mesa, BIGORNA, { cor, raio: 0.14 * peso, arco: 4, dur: 1.0 })],
            ...[1.75, 2.05, 2.35].map((t) => [t, () => { fx.estilhacos(BIGORNA, { cor: t === 2.35 ? '#ffffff' : cor, n: Math.round(6 * peso), forca: 2.2, dur: 0.7 }); fx.brilho(BIGORNA, { cor, raio: 0.5, dur: 0.25 }); }]),
            [2.4, () => { fx.pulsoLuz(BIGORNA, { cor, forca: 26 * peso }); fx.anel(BIGORNA, { cor, ate: 2.2 * peso }); fx.feixe(BIGORNA, mesa, { cor, dur: 0.7, largura: 0.05 }); }],
          ]);
          break;
        case 'refactor': // reforja: entra na fornalha, a chaminé cospe brasa, volta com outra forma
          fx.roteiro([
            [0.7, () => fx.projetil(mesa, FORJA, { cor, raio: 0.16 * peso, arco: 4, dur: 1.0, aoChegar: (p) => {
              forjaClarao = Math.min(2, forjaClarao + 0.8 * peso); chegada(p, 6);
              fx.estilhacos(CHAMINE, { cor, n: Math.round(10 * peso), forca: 2, sobe: 1.6, gravidade: 4, dur: 1.6 });
              fx.brilho(CHAMINE, { cor, raio: 1.2 * peso, dur: 0.8 });
            } })],
            [2.3, () => fx.projetil(FORJA, mesa, { cor: COR.ouro, raio: 0.12 * peso, arco: 3, dur: 0.9, aoChegar: (p) => { fx.anel(p, { cor, ate: 1.6 * peso, y: 1.1 }); fx.brilho(p, { cor: COR.ouro, raio: 0.6 }); } })],
          ]);
          break;
        case 'test': { // prova: três fagulhas acendem um vitral da nave
          const v = idx(quem) % vitrais.length, alvo = vitrais[v];
          fx.roteiro([
            ...[0.7, 0.85, 1.0].map((t, i) => [t, () => fx.projetil(mesa, alvo, { cor, raio: 0.1 * peso, arco: 4 + i, dur: 1.0, aoChegar: (p) => { brilhoJ[v] = Math.min(2.4, brilhoJ[v] + 0.6 * peso); if (i === 2) { chegada(p, 8); fx.brilho(p, { cor, raio: 1.6 * peso, dur: 0.9 }); } } })]),
          ]);
          break;
        }
        case 'docs': // escrito: uma página voa até o arquivo de relíquias e as velas dos nichos se avivam
          fx.roteiro([
            [0.8, () => {
              const pag = new THREE.Mesh(geoPagina, matPagina), de = mesa.clone(), ate = ARQUIVO.clone();
              if (reduzido) { fx.brilho(ate, { cor, raio: 0.8 }); return; }
              fx.objeto(pag, 1.5, (t, _dt, o) => {
                const q = t * t * (3 - 2 * t);
                o.position.lerpVectors(de, ate, q); o.position.y += Math.sin(q * Math.PI) * 4 + Math.sin(t * 20) * 0.15;
                o.rotation.set(Math.sin(t * 9) * 0.6, t * 6, Math.cos(t * 7) * 0.4); o.scale.setScalar(0.8 + peso * 0.4);
                if (Math.random() < 0.3) fx.brilho(o.position, { cor, raio: 0.12, dur: 0.4 });
              });
            }],
            [2.3, () => { arquivoFlash = Math.min(3, arquivoFlash + 1.2 * peso); chegada(ARQUIVO, 5); fx.glifo({ x: ARQUIVO.x + 0.6, y: 6.6, z: ARQUIVO.z }, 'docs', { cor }); }],
          ]);
          break;
        default: // chore: varre as cinzas da mesa e as joga no abismo
          fx.roteiro([
            [0.5, () => { fx.anel(quem.estacao || mesa, { cor: COR.cinza, ate: 1.8, dur: 0.8 }); fx.estilhacos({ x: mesa.x, y: 0.2, z: mesa.z + 0.8 }, { cor: COR.cinza, n: Math.round(8 * peso), forca: 1.8, sobe: 0.3, dur: 0.9 }); }],
            [0.8, () => fx.projetil(mesa, ABISMO, { cor, raio: 0.12 * peso, arco: 4, dur: 1.1, aoChegar: (p) => {
              fx.brilho(p, { cor: COR.brasa, raio: 0.8 * peso }); fx.pulsoLuz(p, { cor: COR.brasa, forca: 20 * peso });
              fx.projetil(p, QUEDA, { cor: COR.cinza, raio: 0.1 * peso, arco: 2, dur: 1.0, aoChegar: (q) => fx.brilho(q, { cor: COR.brasa, raio: 1.5, dur: 0.8 }) });
            } })],
          ]);
      }
    }

    return {
      grupo: g,

      estacao(i, vaga) {
        const x = vaga.mesa.x, z = vaga.mesa.z, sx = vaga.assento.x, sz = vaga.assento.z;
        const e = grupo();
        // bancada de carvalho escuro sobre cavaletes de pedra, com atril e vela
        const madeira = solido([
          peca(new THREE.BoxGeometry(2.6, 0.1, 1.2), x, planta.alturaTampo - 0.03, z),
          peca(new THREE.CylinderGeometry(0.34, 0.38, planta.alturaAssento, 7), sx, planta.alturaAssento / 2, sz),
          peca(new THREE.BoxGeometry(0.5, 0.06, 0.36), x - 0.85, 1.03, z + 0.25, { ry: 0.2 }), // livro aberto
        ], M.madeira);
        const pedra = solido([
          peca(new THREE.BoxGeometry(0.34, 0.92, 1.05), x - 1.05, 0.46, z),
          peca(new THREE.BoxGeometry(0.34, 0.92, 1.05), x + 1.05, 0.46, z),
          peca(new THREE.BoxGeometry(1.8, 0.1, 0.16), x, 0.18, z),
          peca(geoMoldura.clone(), x, 1.08, z - 0.38),
          peca(new THREE.BoxGeometry(0.16, 0.12, 0.3), x, 1.06, z - 0.32),
          peca(new THREE.ConeGeometry(0.07, 0.3, 4), x - 0.66, 2.1, z - 0.34),
          peca(new THREE.ConeGeometry(0.07, 0.3, 4), x + 0.66, 2.1, z - 0.34),
          peca(new THREE.CylinderGeometry(0.11, 0.14, 0.08, 6), x + 0.95, 1.06, z + 0.15),
        ], M.escura);
        const vela = solido([peca(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 6), x + 0.95, 1.2, z + 0.15)], M.vela, { projeta: false });
        const chama = em(new THREE.Mesh(geoChama, matChamaEst), x + 0.95, 1.4, z + 0.15); chama.castShadow = false; chama.visible = false;
        const tela = em(new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.6), puro('#151014')), x, 1.5, z - 0.29);
        e.add(madeira, pedra, vela, chama, tela);
        const k = chave(vaga.mesa);
        estacoes.set(k, { chama, ociosa: false });
        return {
          grupo: e, tela,
          descartar() { estacoes.delete(k); for (const m of [madeira, pedra, vela, tela]) m.geometry.dispose(); tela.material.dispose?.(); e.removeFromParent(); },
        };
      },

      atualizar(dt, agora) {
        fx.atualizar(dt);
        for (const v of vivos) v.atualizar(agora);
        for (const p of parts) p.atualizar(dt, agora);
        const t = agora / 1000;
        // sino: balanço amortecido, brilho do bronze pelo progresso e pelos commits
        progressoVisto += (progresso - progressoVisto) * Math.min(1, dt * 1.5);
        sinoFase += dt * 2.4; sinoAmp *= Math.exp(-dt * 0.55); sinoFlash *= Math.exp(-dt * 1.4);
        pivoSino.rotation.z = sinoAmp * Math.sin(sinoFase) + Math.sin(t * 0.5) * 0.008 * mov;
        badalo.position.x = -Math.sin(sinoFase - 0.6) * sinoAmp * 2.2;
        matSino.emissiveIntensity = 0.08 + progressoVisto * 0.9 + sinoFlash * 0.5;
        luzSino.intensity = 8 + progressoVisto * 26 + sinoFlash * 14;
        for (const c of canais) c.scale.y = Math.max(0.002, progressoVisto);
        matCanal.emissiveIntensity = 1.8 + Math.sin(t * 2) * 0.3;
        coroa.visible = progresso >= 0.999; if (coroa.visible) coroa.rotation.y += dt * 0.6;
        // forja: respira, o fole sobe e desce, clarão quando recebe trabalho
        forjaClarao *= Math.exp(-dt * 1.2);
        const resp = 0.85 + Math.sin(t * 1.3) * 0.08 + Math.sin(t * 7.1) * 0.05 * mov;
        boca.material.emissiveIntensity = 2.2 * resp + forjaClarao * 2;
        luzForja.intensity = 32 * resp + forjaClarao * 40;
        fole.scale.y = 1 - (Math.sin(t * 1.3) * 0.5 + 0.5) * 0.45 * mov;
        // vitrais respiram devagar; o que recebeu um teste brilha e apaga
        const cor = new THREE.Color();
        for (let i = 0; i < brilhoJ.length; i++) {
          brilhoJ[i] *= Math.exp(-dt * 0.8);
          const b = 0.62 + Math.sin(t * 0.45 + i * 1.7) * 0.08 + brilhoJ[i];
          vidros.setColorAt(i, cor.setRGB(b, b * 0.97, b * 0.94));
        }
        if (vidros.instanceColor) vidros.instanceColor.needsUpdate = true;
        // arquivo e retábulo: velas e vidro reagem a docs e PRs
        arquivoFlash *= Math.exp(-dt * 0.9); retFlash *= Math.exp(-dt * 1.1);
        matVelasA.emissiveIntensity = 1.6 + arquivoFlash * 1.5 + Math.sin(t * 9) * 0.15 * mov;
        matRet.emissiveIntensity = 0.45 + retFlash * 1.6;
        // velas das estações tremem juntas (um material só)
        matChamaEst.emissiveIntensity = 2.4 + Math.sin(t * 11) * 0.25 * mov;
        for (const l of lanternas) l.piv.rotation.z = Math.sin(t * 0.7 + l.fase) * 0.05 * mov;
        for (const l of lanternas) l.piv.rotation.x = Math.cos(t * 0.55 + l.fase) * 0.03 * mov;
        fole.position.y = 0.4 * fole.scale.y;
        rosa.material.color.setScalar(0.85 + sinoFlash * 0.05);
      },

      evento(quem, ev) {
        if (!quem || !ev) return;
        const mesa = posMesa(quem), est = quem.estacao || quem.pos;
        switch (ev.tipo) {
          case 'sessao_inicio': acender(quem, true); fx.coluna(est, { cor: COR.chama, altura: 5, raio: 0.45 }); fx.anel(est, { cor: COR.chama, ate: 2 }); break;
          case 'sessao_fim': acender(quem, false); fx.anel(est, { cor: COR.cinza, ate: 1.8 }); fx.estilhacos(mesa, { cor: COR.cinza, n: 5, forca: 0.8, tamanho: 0.05 }); break;
          case 'pedido': fx.projetil(mesa, { x: mesa.x, y: mesa.y + 1.6, z: mesa.z }, { cor: COR.ouro, raio: 0.08, arco: 0.2, dur: 0.6 }); break;
          case 'pensando': fx.orbitas(() => quem.pos, { cor: '#ffcf8a', n: 3, altura: 2.1, raio: 0.5, dur: 1.0, tamanho: 0.07 }); break;
          case 'lendo': fx.brilho({ x: mesa.x, y: 1.5, z: mesa.z - 0.2 }, { cor: '#f3e3bc', raio: 0.45, dur: 0.6 }); break;
          case 'buscando': fx.brilho({ x: mesa.x, y: 1.5, z: mesa.z - 0.2 }, { cor: '#f3e3bc', raio: 0.3, dur: 0.5 }); fx.anel({ x: mesa.x, z: mesa.z }, { cor: '#f3e3bc', y: 1.08, ate: 1.0, dur: 0.6 }); break;
          case 'editando': fx.estilhacos({ x: mesa.x, y: 1.1, z: mesa.z }, { cor: COR.chama, n: 4, forca: 1.1, tamanho: 0.045, dur: 0.7 }); break;
          case 'terminal': fx.brilho({ x: mesa.x + 0.95, y: 1.4, z: mesa.z + 0.15 }, { cor: COR.brasa, raio: 0.35, dur: 0.5 }); break;
          case 'web': fx.feixe({ x: mesa.x, y: 2.2, z: mesa.z - 0.3 }, { x: mesa.x, y: 5, z: mesa.z - 0.3 }, { cor: '#9fd0ff', largura: 0.04, dur: 0.6 }); break;
          case 'agente': fx.projetil(mesa, { x: mesa.x + 1.2, y: 1.2, z: mesa.z + 1.0 }, { cor: '#c9b8ff', raio: 0.08, arco: 1, dur: 0.6, aoChegar: (p) => fx.brilho(p, { cor: '#c9b8ff', raio: 0.3 }) }); break;
          case 'teste': {
            const ok = ev.ok !== false, cor = ok ? '#5fe0a0' : '#ff5d4d';
            fx.anel(est, { cor, ate: 2.2 }); fx.glifo({ x: mesa.x, y: 2.5, z: mesa.z }, ok ? 'passou' : 'falhou', { cor });
            if (!ok) fx.estilhacos(mesa, { cor, n: 8, forca: 1.6, tamanho: 0.06 });
            break;
          }
          case 'commit': cenaCommit(quem, ev.commit); break;
          case 'push': // o trabalho sobe: fio de brasa até o sino e uma batida leve
            fx.feixe(mesa, SINO, { cor: COR.ouro, largura: 0.05, dur: 0.8 }); fx.depois(0.3, () => { tocarSino(0.05); fx.anel(BOCA, { cor: COR.ouro, y: 7.1, ate: 2.5, dur: 0.6 }); }); break;
          case 'pr': // posto em revisão: brasa vai ao retábulo do palco, que acende
            fx.projetil(mesa, PAINEL, { cor: COR.ouro, raio: 0.14, arco: 4, dur: 1.1, aoChegar: (p) => { retFlash = Math.min(2, retFlash + 1.2); fx.brilho(p, { cor: COR.ouro, raio: 1.2 }); fx.glifo({ x: p.x, y: 4.6, z: p.z }, 'PR', { cor: COR.ouro }); } }); break;
          case 'ocioso': { const e = acharEst(quem); if (e) e.ociosa = true; fx.estilhacos(mesa, { cor: COR.cinza, n: 3, forca: 0.5, tamanho: 0.04, sobe: 0.3 }); break; }
          case 'tarefa_concluida':
            fx.coluna(quem.pos, { cor: COR.ouro, altura: 7, raio: 0.6 }); fx.anel(quem.pos, { cor: COR.ouro, ate: 2.6 });
            fx.estilhacos({ x: quem.pos.x, y: 2.2, z: quem.pos.z }, { cor: COR.ouro, n: 12, forca: 2 }); quem.tocar('Cheering'); break;
          case 'tarefa_bloqueada':
            fx.anel(quem.pos, { cor: '#ff5d4d', ate: 1.8 }); fx.glifo({ x: quem.pos.x, y: 2.6, z: quem.pos.z }, 'travou', { cor: '#ff5d4d' }); break;
          case 'reuniao': fx.anel(quem.pos, { cor: COR.chama, ate: 2 }); fx.brilho({ x: quem.pos.x, y: 2, z: quem.pos.z }, { cor: COR.chama, raio: 0.4 }); break;
          default: break; // evento desconhecido: ignora
        }
      },

      objetivo(o) {
        const novo = Math.max(0, Math.min(1, o?.progresso || 0));
        if (novo > progresso + 0.001 && progresso > 0) tocarSino(0.08);
        progresso = novo;
        const pct = o ? `${Math.round(progresso * 100)}%` : '';
        if (o?.titulo) titulo.escrever(o.titulo, pct); else titulo.escrever(pct);
      },

      descartar() {
        fx.descartar(); for (const p of parts) p.descartar(); titulo.descartar();
        for (const t of texturas) t.dispose();
        geoMoldura.dispose(); geoChama.dispose(); geoPagina.dispose(); matPagina.dispose(); matChamaEst.dispose();
        descartarGrupo(g);
      },
    };
  },
};

void cone; void cilindro;
