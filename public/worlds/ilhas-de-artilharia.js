// Ilhas de Artilharia: arquipélago flutuante num céu de dia. Cada estação tem um pequeno morteiro; cada commit
// é um disparo em arco, desviado pelo vento do momento, até a Ilha-Alvo, onde a torre do objetivo se ergue
// bloco a bloco e um balão sobe preso ao topo. Estudo: docs/mundos/estudos/ilhas-de-artilharia.md.
import { fosco, aceso, puro, translucido, caixa, em, grupo, muitos, placa, semente, Particulas, Efeitos, descartarGrupo, THREE } from './kit.js';

const COR = {
  grama: '#7fb35e', gramaEscura: '#679a4b', terra: '#b07a4b', terra2: '#8f5f3b', terra3: '#734a2f', rocha: '#9a8b7c',
  deck: '#c99862', deck2: '#b5844f', trilha: '#e3c793', madeira: '#c08a52', madeiraEsc: '#8e5d35', latao: '#e2b04a',
  ferro: '#4a5361', branco: '#f7f3ea', vermelho: '#e2574c', amarelo: '#ffd25e', azul: '#4f8fe0', nuvem: '#ffffff',
};
// Uma cor por tipo de commit (mesmos matizes da legenda do IAORG, mais vivos para o dia claro).
const COMMIT = { feat: '#9a86ff', fix: '#34c784', refactor: '#ff8a3d', perf: '#22c3db', test: '#4f95ff', docs: '#f0bf55', chore: '#e0603f' };
const TIPOS = Object.keys(COMMIT);
const PESO = { p: 1, m: 1.45, g: 2 };
const BANQUETA = ['#f28b82', '#7cc6fe', '#ffd166', '#a0e7a0', '#d7a6ff', '#ffb38a', '#8ee3d6', '#f7a8c8'];

// Câmera isométrica: direita da tela, cima da tela e "para a câmera". Ajuda a pôr ilhas e nuvens só onde não tapam o piso.
const RT = new THREE.Vector3(1, 0, -1).normalize(), UP = new THREE.Vector3(-1, 2, -1).normalize(), DC = new THREE.Vector3(1, 1, 1).normalize();
const tela = (r, v, t) => new THREE.Vector3().addScaledVector(RT, r).addScaledVector(UP, v).addScaledVector(DC, t);

// Junta muitas peças estáticas numa malha só (uma chamada de desenho), com a cor em cada vértice.
class Fusao {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.k = new THREE.Color(); }
  add(geo, cor, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    this.m.compose(new THREE.Vector3(x, y, z), this.q.setFromEuler(this.e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
    g.applyMatrix4(this.m);
    const P = g.attributes.position.array, N = g.attributes.normal.array;
    this.k.set(cor);
    for (let i = 0; i < P.length; i++) { this.p.push(P[i]); this.n.push(N[i]); }
    for (let i = 0; i < P.length / 3; i++) this.c.push(this.k.r, this.k.g, this.k.b);
    if (g !== geo) g.dispose();
    geo.dispose();
    return this;
  }
  caixa(l, a, p, cor, x, y, z, ry = 0) { return this.add(new THREE.BoxGeometry(l, a, p), cor, x, y, z, 0, ry); }
  cil(rt, rb, a, cor, x, y, z, lados = 8, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.CylinderGeometry(rt, rb, a, lados), cor, x, y, z, rx, ry, rz); }
  cone(r, a, cor, x, y, z, lados = 6, rx = 0, ry = 0) { return this.add(new THREE.ConeGeometry(r, a, lados), cor, x, y, z, rx, ry); }
  bola(r, cor, x, y, z, sx = 1, sy = sx, sz = sx, det = 0) { return this.add(new THREE.IcosahedronGeometry(r, det), cor, x, y, z, 0, 0, 0, sx, sy, sz); }
  pedra(r, cor, x, y, z, ry = 0, sy = 1) { return this.add(new THREE.DodecahedronGeometry(r, 0), cor, x, y, z, 0, ry, 0, 1, sy, 1); }
  malha(material, sombra = true) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    const m = new THREE.Mesh(g, material); m.castShadow = sombra; m.receiveShadow = true;
    return m;
  }
}

export default {
  id: 'ilhas-de-artilharia',
  nome: 'Ilhas de Artilharia',
  resumo: 'Ilhas flutuantes, vento e morteiros: cada commit é um disparo em arco até a Ilha-Alvo, onde a torre do objetivo cresce.',
  ambiente: {
    ceu: '#9fd8ff',
    nevoa: { cor: '#b9e3ff', perto: 110, longe: 330 },
    sol: { cor: '#fff3d6', forca: 2.1, pos: [-24, 50, 22] },
    hemisferio: { ceu: '#d8efff', chao: '#86a868', forca: 1.35 },
    preenchimento: { cor: '#ffd9a8', forca: 0.45 },
    exposicao: 1.05,
  },

  criar({ planta, reduzido }) {
    const g = grupo();
    const fx = new Efeitos(g, { reduzido, limite: 700 });
    const r = semente(23);
    const matV = fosco('#ffffff', { vertexColors: true });
    const matVsemSombra = fosco('#ffffff', { vertexColors: true });
    const geos = []; const mats = [matV, matVsemSombra]; // compartilhados, liberados no fim
    const vento = { ang: 0, forca: 0.6, x: 0.6, z: 0 }; // vento atual: direção no plano e força de -1 a 1
    const giram = []; // cata-ventos: { pivo, eixo, vel }
    const birutas = []; // { pivo }
    const flutuam = []; // ilhas que oscilam: { obj, y, fase, amp }

    // ======================= ilha principal (o piso da planta) =======================
    // topo de grama um pouco maior que o piso, avançando para o fundo e para a esquerda (onde pode haver coisa alta)
    const ilX0 = -30, ilX1 = 24.2, ilZ0 = -19.5, ilZ1 = 17.2;
    const cx = (ilX0 + ilX1) / 2, cz = (ilZ0 + ilZ1) / 2, W = ilX1 - ilX0, D = ilZ1 - ilZ0;
    const topo = em(caixa(W, 0.4, D, fosco(COR.grama)), cx, -0.2, cz); topo.castShadow = false; g.add(topo);
    const base = new Fusao();
    // camadas de terra que afinam para baixo (a ilha flutua): bem visíveis nos cantos de baixo da tela
    const camadas = [[1.0, 1.2, COR.terra], [0.93, 2.2, COR.terra2], [0.8, 2.8, COR.terra], [0.64, 3.2, COR.terra3], [0.46, 3.6, COR.terra2], [0.28, 3.8, COR.terra3], [0.12, 3.6, COR.rocha]];
    let y = -0.4;
    camadas.forEach(([f, a, cor], i) => {
      const sx = (i % 2 ? 0.6 : -0.6);
      base.caixa(W * f, a, D * f, cor, cx + sx * (1 - f) * 6, y - a / 2, cz + (1 - f) * 2.5, (i % 3 - 1) * 0.03);
      y -= a * 0.92;
    });
    // pedras na borda (silhueta irregular) e penduradas embaixo
    for (let i = 0; i < 70; i++) {
      const lado = i % 4, t = r();
      const x = lado === 0 ? ilX0 + t * W : lado === 1 ? ilX1 : lado === 2 ? ilX0 + t * W : ilX0;
      const z = lado === 0 ? ilZ1 : lado === 1 ? ilZ0 + t * D : lado === 2 ? ilZ0 : ilZ0 + t * D;
      base.pedra(0.6 + r() * 0.9, r() > 0.5 ? COR.terra : COR.terra2, x, -0.9 - r() * 0.8, z, r() * 6, 0.7);
    }
    for (let i = 0; i < 26; i++) {
      const f = 0.2 + r() * 0.7;
      base.pedra(0.8 + r() * 1.6, r() > 0.5 ? COR.rocha : COR.terra3, cx + (r() - 0.5) * W * f, -4 - (1 - f) * 12 - r() * 2, cz + (r() - 0.5) * D * f, r() * 6, 1.4);
    }
    g.add(base.malha(matV, false));

    // ----- chão: deck de tábuas na área das estações, trilha no corredor, flores e cerca baixa na borda -----
    const chao = new Fusao();
    const dx0 = -21.6, dx1 = -3.4, dz0 = -14.1, dz1 = 0.5;
    for (let z = dz0, k = 0; z < dz1; z += 0.62, k++) chao.caixa(dx1 - dx0, 0.05, 0.58, k % 2 ? COR.deck : COR.deck2, (dx0 + dx1) / 2, 0.025, z + 0.31);
    chao.caixa(dx1 - dx0 + 0.3, 0.04, 0.2, COR.madeiraEsc, (dx0 + dx1) / 2, 0.02, dz1 + 0.12);
    // trilha de terra batida no corredor (plana, não atrapalha quem passa)
    chao.caixa(46, 0.03, 1.5, COR.trilha, 0, 0.015, planta.corredor.z);
    for (let x = -22; x < 23; x += 1.7) chao.caixa(0.7, 0.04, 0.5, '#d2b27a', x + r() * 0.5, 0.02, planta.corredor.z + (r() - 0.5) * 0.8, r());
    // palco: plataforma de lançamento redonda, de madeira com aro de latão
    const pc = planta.palco;
    chao.cil(2.5, 2.7, 0.3, COR.madeiraEsc, pc.x, 0.15, pc.z, 14).cil(2.2, 2.2, 0.04, COR.deck, pc.x, 0.32, pc.z, 14).cil(0.9, 0.9, 0.02, COR.latao, pc.x, 0.345, pc.z, 14);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.3; chao.cil(0.18, 0.18, 0.03, COMMIT[TIPOS[i]], pc.x + Math.cos(a) * 1.6, 0.345, pc.z + Math.sin(a) * 1.6, 8); }
    // cerca baixa (0,55) na frente e na direita: marca a beira da ilha sem tapar ninguém
    const postes = [];
    for (let x = -22.5; x <= 23.6; x += 1.5) postes.push({ x, y: 0.28, z: 16.75 });
    for (let z = -15.5; z <= 16.7; z += 1.5) postes.push({ x: 23.75, y: 0.28, z });
    g.add(muitos(new THREE.BoxGeometry(0.14, 0.56, 0.14), fosco(COR.madeira), postes));
    chao.caixa(46.4, 0.07, 0.07, COR.madeira, 0.55, 0.46, 16.75).caixa(0.07, 0.07, 32.4, COR.madeira, 23.75, 0.46, 0.55);
    g.add(chao.malha(matV, false));
    // flores e tufos (bem baixos) espalhados fora das áreas de uso
    const flores = [];
    const corFlor = ['#ffffff', '#ffd25e', '#ff8fb1', '#ffffff', '#c9a7ff'];
    for (let i = 0; i < 150; i++) {
      const x = -29 + r() * 53, z = -19 + r() * 36;
      if (x > dx0 - 0.5 && x < dx1 + 0.5 && z > dz0 - 0.5 && z < dz1 + 1) continue;
      if (Math.abs(z - planta.corredor.z) < 1.2) continue;
      flores.push({ x, y: 0.06, z, s: 0.08 + r() * 0.07, cor: corFlor[i % corFlor.length] });
    }
    const tufos = flores.map((f, i) => ({ x: f.x + 0.25, y: 0.1, z: f.z - 0.2, s: 0.14 + (i % 3) * 0.04, sy: 1.4, ry: i, cor: i % 2 ? COR.gramaEscura : '#8cc068' }));
    g.add(muitos(new THREE.IcosahedronGeometry(1, 0), fosco('#ffffff'), flores));
    g.add(muitos(new THREE.ConeGeometry(1, 1, 4), fosco('#ffffff'), tufos));

    // ----- árvores e cata-vento da própria ilha: só no fundo (z < -16) e na esquerda (x < -23) -----
    const arv = new Fusao();
    const arvore = (F, x, y0, z, s, tipo) => {
      F.cil(0.12 * s, 0.18 * s, 1.1 * s, '#8a5a36', x, y0 + 0.55 * s, z, 6);
      if (tipo === 0) { F.cone(0.9 * s, 1.5 * s, '#4f9a40', x, y0 + 1.6 * s, z, 7).cone(0.65 * s, 1.2 * s, '#5fae4a', x, y0 + 2.3 * s, z, 7); }
      else if (tipo === 1) { F.bola(0.95 * s, '#6cbb4f', x, y0 + 1.75 * s, z).bola(0.6 * s, '#82cc5c', x + 0.4 * s, y0 + 2.2 * s, z + 0.2 * s); }
      else F.bola(0.9 * s, tipo === 2 ? '#f6a5c0' : '#f2a541', x, y0 + 1.7 * s, z, 1, 0.9, 1);
    };
    for (let i = 0; i < 9; i++) arvore(arv, -26 - r() * 3.5, 0, -17 + i * 3.6 + r(), 0.9 + r() * 0.5, i % 4);
    for (let i = 0; i < 8; i++) arvore(arv, -19 + i * 5.2 + r(), 0, -17.4 - r() * 1.6, 0.8 + r() * 0.4, (i + 1) % 4);
    // cabana de munição (fundo esquerdo) e caixotes
    arv.caixa(2.4, 1.6, 2, '#f1e3c6', -26.5, 0.8, -16.8).cone(2.1, 1.2, 4, COR.vermelho, -26.5, 2.2, -16.8, 4, 0, Math.PI / 4).caixa(0.6, 1, 0.05, '#7a4d2c', -25.6, 0.5, -15.79);
    for (let i = 0; i < 4; i++) arv.caixa(0.7, 0.7, 0.7, i % 2 ? COR.madeira : COR.deck2, -24.6 + (i % 2) * 0.2, 0.35 + Math.floor(i / 2) * 0.7, -18.2 + (i % 2) * 0.75, i * 0.3);
    g.add(arv.malha(matV));

    // cata-vento grande (moinho) na esquerda da ilha: as pás giram com a força do vento
    const moinho = (F, x, y0, z, s, cor = COR.vermelho) => {
      F.cil(0.55 * s, 0.85 * s, 3 * s, COR.branco, x, y0 + 1.5 * s, z, 8).cone(0.8 * s, 1 * s, cor, x, y0 + 3.5 * s, z, 8).caixa(0.3 * s, 0.5 * s, 0.05, '#6b4a2e', x + 0.5 * s, y0 + 0.4 * s, z + 0.5 * s, Math.PI / 4);
      const pas = new Fusao();
      for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2; pas.add(new THREE.BoxGeometry(0.32 * s, 1.7 * s, 0.04), k % 2 ? COR.branco : '#f4d9a0', Math.sin(a) * 0.95 * s, Math.cos(a) * 0.95 * s, 0, 0, 0, -a); }
      pas.cil(0.14 * s, 0.14 * s, 0.2, COR.madeiraEsc, 0, 0, 0, 8, Math.PI / 2);
      const pivo = grupo(pas.malha(matV));
      pivo.position.set(x, y0 + 2.9 * s, z); pivo.rotation.y = Math.PI / 4;
      const eixo = pivo.children[0]; eixo.position.z = 0.75 * s;
      giram.push({ eixo, vel: 1.2 + r() * 0.6 });
      return pivo;
    };
    const fMoinho = new Fusao();
    g.add(moinho(fMoinho, -27.5, 0, -6, 1.15));
    g.add(fMoinho.malha(matV));

    // birutas: o vento visível. Mastro fixo, saco listrado que vira para onde o vento sopra e enche com a força.
    const biruta = (x, y0, z, s = 1, pai = g) => {
      const F = new Fusao();
      F.cil(0.05 * s, 0.07 * s, 3 * s, '#d8d2c4', x, y0 + 1.5 * s, z, 6).bola(0.09 * s, COR.latao, x, y0 + 3.05 * s, z);
      pai.add(F.malha(matV));
      const saco = new Fusao();
      for (let k = 0; k < 4; k++) { const a0 = 0.32 - k * 0.055, a1 = a0 - 0.055; saco.add(new THREE.CylinderGeometry(a1 * s, a0 * s, 0.38 * s, 8, 1, true), k % 2 ? COR.branco : '#ff6a3d', 0, 0, (0.19 + k * 0.38) * s, Math.PI / 2); }
      const m = saco.malha(fosco('#ffffff', { vertexColors: true, side: THREE.DoubleSide }));
      mats.push(m.material);
      const pivo = grupo(m); pivo.position.set(x, y0 + 2.9 * s, z); pivo.rotation.order = 'YXZ';
      pai.add(pivo); birutas.push({ pivo, fase: r() * 6 });
      return pivo;
    };
    biruta(-24.6, 0, -1.5, 1.1);
    biruta(-7.5, 0, -17.6, 1.1);
    biruta(22.5, 0, -17.6, 1.1);

    // ======================= descanso, palco e reuniões =======================
    const d = planta.descanso, AS = planta.alturaAssento;
    const mob = new Fusao();
    const barril = (x, z, cor) => { mob.cil(0.34, 0.37, AS, cor, x, AS / 2, z, 10).cil(0.38, 0.38, 0.05, COR.madeiraEsc, x, 0.16, z, 10).cil(0.38, 0.38, 0.05, COR.madeiraEsc, x, AS - 0.14, z, 10); };
    // conversa: piquenique, quatro barris em volta de uma mesinha baixa com chaleira e um cata-ventinho
    d.conversa.assentos.forEach((a, i) => barril(a.x, a.z, BANQUETA[i]));
    const cc = d.conversa.centro;
    mob.cil(0.75, 0.6, 0.45, COR.madeira, cc.x, 0.225, cc.z, 10).cil(0.8, 0.8, 0.05, '#f4ead4', cc.x, 0.47, cc.z, 10);
    for (let i = 0; i < 6; i++) mob.caixa(0.27, 0.052, 0.27, i % 2 ? COR.vermelho : '#ffffff', cc.x - 0.4 + (i % 3) * 0.27, 0.476, cc.z - 0.14 + Math.floor(i / 3) * 0.27);
    mob.cil(0.13, 0.16, 0.22, COR.azul, cc.x + 0.35, 0.6, cc.z + 0.2, 8).cil(0.05, 0.05, 0.08, COR.azul, cc.x + 0.35, 0.74, cc.z + 0.2, 6);
    // passatempo: banco de tronco olhando para a parede esquerda, onde há um painel de tiro ao alvo
    const pt = d.passatempo;
    mob.cil(0.36, 0.36, 2.2, '#9a6a40', pt.assentos[0].x, AS - 0.36, (pt.assentos[0].z + pt.assentos[1].z) / 2, 9, Math.PI / 2);
    mob.cil(0.3, 0.3, 0.02, '#e2c08c', pt.assentos[0].x, AS - 0.36, pt.assentos[1].z + 1.1, 9, Math.PI / 2);
    const ox = pt.olhaPara.x - 0.2, oz = pt.olhaPara.z;
    mob.caixa(0.15, 2.4, 0.15, COR.madeiraEsc, ox, 1.2, oz - 1).caixa(0.15, 2.4, 0.15, COR.madeiraEsc, ox, 1.2, oz + 1);
    mob.caixa(0.1, 1.7, 2.3, '#f4ead4', ox, 1.5, oz);
    [[0.75, COR.vermelho], [0.58, '#ffffff'], [0.42, COR.vermelho], [0.26, '#ffffff'], [0.11, COR.amarelo]].forEach(([rr, cor], k) => mob.cil(rr, rr, 0.03, cor, ox + 0.06 + k * 0.012, 1.5, oz, 14, 0, 0, Math.PI / 2));
    // bebida: barraca de limonada com toldo listrado (fica junto à parede esquerda)
    const bb = d.bebida.balcao;
    mob.caixa(1, 1.1, 4, '#f4ead4', bb.x, 0.55, bb.z).caixa(1.08, 0.08, 4.1, COR.madeira, bb.x, 1.12, bb.z);
    for (let i = 0; i < 5; i++) mob.caixa(1.02, 0.9, 0.4, i % 2 ? COR.amarelo : '#ffffff', bb.x + 0.01, 0.5, bb.z - 1.6 + i * 0.8);
    for (const dz of [-1.9, 1.9]) mob.caixa(0.08, 2.5, 0.08, COR.madeiraEsc, bb.x - 0.4, 1.25, bb.z + dz);
    for (let i = 0; i < 8; i++) mob.caixa(1.5, 0.06, 0.5, i % 2 ? '#ffffff' : '#ff6a3d', bb.x + 0.2, 2.5 + (i % 2) * 0.01, bb.z - 1.75 + i * 0.5);
    mob.cil(0.16, 0.16, 0.36, COR.amarelo, bb.x, 1.34, bb.z - 1.1, 8).cil(0.08, 0.08, 0.14, '#ffffff', bb.x, 1.23, bb.z + 0.3, 6).cil(0.08, 0.08, 0.14, '#ffffff', bb.x, 1.23, bb.z + 0.8, 6);
    mob.bola(0.13, '#ffe066', bb.x - 0.1, 1.22, bb.z + 1.4).bola(0.13, '#ffe066', bb.x + 0.12, 1.22, bb.z + 1.6);
    // duelo: mesa com um diorama de artilharia (dois morteirinhos e um morro no meio)
    const du = d.duelo;
    mob.caixa(du.tamanho.x, 0.12, du.tamanho.z, COR.madeira, du.centro.x, 0.86, du.centro.z);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mob.caixa(0.14, 0.82, 0.14, COR.madeiraEsc, du.centro.x + sx * (du.tamanho.x / 2 - 0.2), 0.41, du.centro.z + sz * (du.tamanho.z / 2 - 0.2));
    mob.caixa(du.tamanho.x - 0.2, 0.06, du.tamanho.z - 0.2, '#8fc26a', du.centro.x, 0.95, du.centro.z);
    mob.cone(0.55, 0.5, '#6b9b4a', du.centro.x, 1.22, du.centro.z, 7).cone(0.3, 0.3, '#86b85e', du.centro.x + 0.5, 1.12, du.centro.z + 0.2, 6);
    for (const sx of [-1, 1]) { mob.cil(0.1, 0.12, 0.08, COR.ferro, du.centro.x + sx * 1.2, 1.02, du.centro.z, 8).cil(0.035, 0.045, 0.24, sx < 0 ? COMMIT.test : COMMIT.refactor, du.centro.x + sx * 1.13, 1.1, du.centro.z, 6, 0, 0, sx * 0.9); }
    // jogo: mesa de mira, com transferidor de ângulo (o ponteiro se mexe) e barra de força
    const jg = d.jogo;
    mob.caixa(jg.tamanho.x, 0.12, jg.tamanho.z, '#f4ead4', jg.centro.x, 0.86, jg.centro.z);
    for (const sx of [-1, 1]) mob.caixa(0.18, 0.82, jg.tamanho.z - 0.3, COR.madeira, jg.centro.x + sx * (jg.tamanho.x / 2 - 0.25), 0.41, jg.centro.z);
    mob.add(new THREE.CylinderGeometry(0.6, 0.6, 0.04, 16, 1, false, 0, Math.PI), '#ffffff', jg.centro.x - 0.4, 1.25, jg.centro.z, Math.PI / 2, Math.PI / 4 + Math.PI, 0);
    for (let i = 0; i < 5; i++) mob.caixa(0.16, 0.04, 0.24, ['#34c784', '#a6d65a', '#ffd25e', '#ff9a3d', '#e2574c'][i], jg.centro.x + 0.35 + i * 0.17, 0.94, jg.centro.z + 0.2);
    // reuniões: mesas redondas com tampo de mapa (céu azul e ilhotas) e uma bandeirinha no meio
    planta.reunioes.forEach((m, i) => {
      mob.cil(0.25, 0.4, 0.92, COR.madeiraEsc, m.x, 0.46, m.z, 8).cil(1.05, 1.05, 0.1, COR.madeira, m.x, 0.95, m.z, 14).cil(0.95, 0.95, 0.02, '#a9dbff', m.x, 1.005, m.z, 14);
      for (let k = 0; k < 3; k++) { const a = i + k * 2.1; mob.cil(0.18 + k * 0.05, 0.12, 0.05, k ? '#8fc26a' : '#e3c793', m.x + Math.cos(a) * 0.5, 1.03, m.z + Math.sin(a) * 0.5, 7); }
      mob.cil(0.015, 0.015, 0.45, '#ffffff', m.x, 1.24, m.z, 4).caixa(0.22, 0.13, 0.01, COMMIT[TIPOS[(i * 2) % 7]], m.x + 0.11, 1.4, m.z, Math.PI / 4);
    });
    // palco: bandeirolas entre dois mastros atrás de quem apresenta
    for (const sx of [-1, 1]) mob.cil(0.06, 0.08, 3.2, COR.madeiraEsc, pc.x + sx * 2.6, 1.6, pc.z - 2.1, 6).bola(0.12, COR.latao, pc.x + sx * 2.6, 3.25, pc.z - 2.1);
    for (let i = 0; i < 11; i++) { const t = (i + 0.5) / 11, x = pc.x - 2.6 + t * 5.2, yy = 3 - Math.sin(t * Math.PI) * 0.7; mob.add(new THREE.ConeGeometry(0.16, 0.36, 3), COMMIT[TIPOS[i % 7]], x, yy - 0.2, pc.z - 2.1, Math.PI, 0, 0); }
    g.add(mob.malha(matV));
    // ponteiro do transferidor (vivo)
    const ponteiro = em(caixa(0.03, 0.03, 0.55, fosco(COR.vermelho)), jg.centro.x - 0.4, 1.28, jg.centro.z);
    ponteiro.geometry.translate(0, 0, 0.27); g.add(ponteiro);

    // ======================= Ilha-Alvo: destino dos disparos e monumento do objetivo =======================
    const ALVO = new THREE.Vector3(7.5, -0.6, -26.5);
    const ilhaAlvo = grupo(); ilhaAlvo.position.copy(ALVO); g.add(ilhaAlvo);
    const fa = new Fusao();
    const RA = 5.6;
    fa.cil(RA, RA * 0.97, 0.5, COR.grama, 0, -0.25, 0, 9).cil(RA * 1.02, RA * 0.86, 0.5, COR.gramaEscura, 0, -0.7, 0, 9);
    fa.cone(RA * 0.9, 4.2, COR.terra, 0, -3, 0, 9, Math.PI).cone(RA * 0.55, 3.2, COR.terra2, 0.4, -5.6, 0.2, 7, Math.PI).cone(RA * 0.25, 2.2, COR.rocha, -0.2, -7.6, 0, 6, Math.PI);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; fa.pedra(0.4 + r() * 0.5, COR.terra2, Math.cos(a) * RA * 0.95, -0.9, Math.sin(a) * RA * 0.95, a, 0.8); }
    // alvo pintado no chão e a base de pedra da torre
    [[3.9, '#ffffff'], [3.6, COR.vermelho], [2.9, '#ffffff'], [2.2, COR.vermelho], [1.5, '#ffffff']].forEach(([rr, cor], k) => fa.cil(rr, rr, 0.02, cor, 0, 0.01 + k * 0.004, 0, 18));
    fa.cil(1.35, 1.5, 0.4, '#d9d1c2', 0, 0.2, 0, 8);
    // sete bandeiras em volta: cada tipo de commit cai no seu setor
    const SETOR = {};
    TIPOS.forEach((t, i) => {
      const a = -Math.PI / 2 + (i / 7) * Math.PI * 2 + 0.6, x = Math.cos(a) * 3.25, z = Math.sin(a) * 3.25;
      SETOR[t] = { x, z, a };
      fa.cil(0.035, 0.04, 1.4, '#efe7d6', x + Math.cos(a) * 0.9, 0.7, z + Math.sin(a) * 0.9, 5);
    });
    arvore(fa, -4.3, 0, 2, 0.8, 1); arvore(fa, -3.6, 0, 3.3, 0.6, 2); arvore(fa, 4.4, 0, -1.5, 0.7, 0);
    ilhaAlvo.add(fa.malha(matV));
    // bandeiras (uma malha só, cada uma balança quando é atingida)
    const bandGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.42, 0), new THREE.Vector3(0.62, -0.21, 0)]);
    bandGeo.computeVertexNormals(); geos.push(bandGeo);
    const bandeiras = new THREE.InstancedMesh(bandGeo, fosco('#ffffff', { side: THREE.DoubleSide }), 7);
    const bandPulo = new Float32Array(7);
    TIPOS.forEach((t, i) => bandeiras.setColorAt(i, new THREE.Color(COMMIT[t])));
    bandeiras.instanceColor.needsUpdate = true; bandeiras.castShadow = true;
    ilhaAlvo.add(bandeiras);
    biruta(-2.2, 0, -4.2, 0.9, ilhaAlvo);

    // torre do objetivo: 10 andares que se constroem com o progresso; o contorno mostra o que falta
    const ANDARES = 10, AA = 0.52;
    const torreGeo = new THREE.BoxGeometry(1.7, AA * 0.92, 1.7); geos.push(torreGeo);
    const torre = new THREE.InstancedMesh(torreGeo, fosco('#ffffff'), ANDARES);
    for (let i = 0; i < ANDARES; i++) torre.setColorAt(i, new THREE.Color(COMMIT[TIPOS[i % 7]]));
    torre.instanceColor.needsUpdate = true; torre.castShadow = true;
    ilhaAlvo.add(torre);
    const fantasma = em(new THREE.Mesh(new THREE.BoxGeometry(1.8, ANDARES * AA, 1.8), translucido('#ffffff', 0.22, { depthWrite: false })), 0, 0.4 + (ANDARES * AA) / 2, 0);
    ilhaAlvo.add(fantasma);
    const quinas = new THREE.LineSegments(new THREE.EdgesGeometry(fantasma.geometry), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }));
    fantasma.add(quinas);
    // balão preso ao topo: sobe junto com a torre
    const fb = new Fusao();
    const listras = ['#ff6a3d', '#ffd25e', '#ffffff', '#4f95ff'];
    for (let k = 0; k < 8; k++) fb.add(new THREE.SphereGeometry(1.15, 3, 8, (k / 8) * Math.PI * 2, Math.PI / 4), listras[k % 4], 0, 0, 0, 0, 0, 0, 1, 1.2, 1);
    fb.cone(0.62, 0.7, '#ff6a3d', 0, -1.35, 0, 8, Math.PI);
    for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + 0.4; fb.cil(0.012, 0.012, 0.75, '#6b4a2e', Math.cos(a) * 0.3, -1.85, Math.sin(a) * 0.3, 3); }
    fb.caixa(0.5, 0.36, 0.5, '#a06a3a', 0, -2.35, 0).caixa(0.54, 0.06, 0.54, COR.madeiraEsc, 0, -2.16, 0);
    const balao = fb.malha(matV); ilhaAlvo.add(balao);
    const coroa = em(new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), aceso('#ffd25e', 0.9)), 0, 1.75, 0);
    coroa.visible = false; balao.add(coroa);
    const corda = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 4), fosco('#f4ead4')); ilhaAlvo.add(corda);
    const rotulo = placa(7, 1.7, { cor: '#1f3e60', fundo: 'rgba(255,255,255,0.82)' });
    rotulo.malha.visible = false;
    ilhaAlvo.add(em(rotulo.malha, -2.2, 6.4, 4.2, Math.PI / 4));
    let progresso = 0, prog = 0;
    const balaoTopo = () => 0.4 + ANDARES * AA * Math.max(prog, 0.02) + 3.0;

    // ======================= ilhas ao fundo, à esquerda e em camadas abaixo =======================
    const ilhas = [
      // [r, v, t, raio, enfeite]  (posição na tela: r para a direita, v para cima, t para a câmera)
      [16.5, 13.2, -14, 4, 'casa'], [27.5, 9.4, -28, 4.8, 'moinho'], [29, -1.5, -10, 3.4, 'pinhos'],
      [9.5, 15.6, -26, 3.6, 'pinhos'], [-14.5, 12.8, -10, 4.2, 'moinho'], [-26.5, 12.5, -6, 5, 'casa'],
      [-21.5, 16, -34, 6, 'pinhos'], [-29, 6.5, -2, 3.2, 'flores'], [-25, -9.5, 8, 4.2, 'casa'],
      [-13, -13.8, 10, 3.2, 'flores'], [-30, -15, -18, 6.5, 'pinhos'], [22, -14, 18, 3.6, 'moinho'], [13, -15.5, -6, 5.5, 'flores'],
    ];
    ilhas.forEach(([rr, vv, tt, R, enfeite], i) => {
      const p = tela(rr, vv, tt);
      const F = new Fusao();
      const lados = 7 + (i % 3);
      F.cil(R, R * 0.96, 0.5, i % 2 ? COR.grama : '#86ba63', 0, -0.25, 0, lados).cil(R * 1.02, R * 0.85, 0.5, COR.gramaEscura, 0, -0.7, 0, lados);
      F.cone(R * 0.9, R * 0.85, COR.terra, 0, -0.9 - R * 0.42, 0, lados, Math.PI).cone(R * 0.5, R * 0.75, COR.terra2, R * 0.1, -0.9 - R * 1.05, 0, lados - 1, Math.PI);
      for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + i; F.pedra(R * (0.1 + r() * 0.08), COR.terra2, Math.cos(a) * R * 0.92, -0.85, Math.sin(a) * R * 0.92, a, 0.8); }
      if (enfeite === 'casa') {
        F.caixa(1.6, 1.2, 1.4, '#f4ead4', 0.3, 0.6, -0.2).cone(1.35, 1, 4, ['#4f95ff', COR.vermelho, '#34c784'][i % 3], 0.3, 1.7, -0.2, 4, 0, Math.PI / 4).caixa(0.4, 0.7, 0.05, '#7a4d2c', 0.6, 0.35, 0.51);
        arvore(F, -R * 0.55, 0, R * 0.25, 0.8, 1); arvore(F, R * 0.5, 0, R * 0.4, 0.7, 2);
      } else if (enfeite === 'pinhos') {
        for (let k = 0; k < 5; k++) { const a = k * 1.3 + i; arvore(F, Math.cos(a) * R * 0.5, 0, Math.sin(a) * R * 0.5, 0.7 + (k % 3) * 0.25, k % 2 ? 0 : 3); }
      } else if (enfeite === 'flores') {
        for (let k = 0; k < 18; k++) { const a = r() * 6.3, d2 = r() * R * 0.8; F.bola(0.12 + r() * 0.1, corFlor[k % 5], Math.cos(a) * d2, 0.1, Math.sin(a) * d2); }
        arvore(F, 0, 0, 0, 0.9, 2);
      }
      const ilha = grupo();
      if (enfeite === 'moinho') { ilha.add(moinho(F, 0, 0, 0, 0.85, i % 2 ? '#4f95ff' : COR.vermelho)); arvore(F, R * 0.55, 0, R * 0.2, 0.7, 1); }
      ilha.add(F.malha(matVsemSombra, false));
      ilha.position.copy(p); ilha.rotation.y = i * 0.7;
      g.add(ilha);
      flutuam.push({ obj: ilha, y: p.y, fase: i * 1.7, amp: 0.25 + (i % 3) * 0.12 });
    });
    flutuam.push({ obj: ilhaAlvo, y: ALVO.y, fase: 0.5, amp: 0.12 });
    // os cata-ventos das ilhas não projetam sombra (estão fora da área do sol)
    for (const gi of giram) gi.eixo.castShadow = false;

    // ======================= nuvens (passam com o vento, só por fora do piso) =======================
    const faixas = [
      { v: [10.5, 16.5], r: [-36, -10], t: -30 }, { v: [11, 16.5], r: [12, 36], t: -40 },
      { v: [-16.5, -9], r: [-36, -13], t: -14 }, { v: [-17, -8.5], r: [8, 36], t: -4 },
    ];
    const nuvens = [];
    for (let i = 0; i < 13; i++) {
      const f = faixas[i % 4];
      const n = { f, r0: f.r[0] + r() * (f.r[1] - f.r[0]), v: f.v[0] + r() * (f.v[1] - f.v[0]), t: f.t - r() * 12, s: 1 + r() * 0.9, vel: 0.6 + r() * 0.6, puffs: [] };
      const np = 4 + (i % 3);
      for (let k = 0; k < np; k++) n.puffs.push({ dx: (k - np / 2) * 1.1 + r() * 0.4, dy: r() * 0.5 + (k % 2) * 0.35, dz: (r() - 0.5) * 1.2, s: 0.9 + r() * 0.7 });
      nuvens.push(n);
    }
    const nPuffs = nuvens.reduce((a, n) => a + n.puffs.length, 0);
    const geoPuff = new THREE.IcosahedronGeometry(1, 1); geos.push(geoPuff);
    const puffs = new THREE.InstancedMesh(geoPuff, fosco('#ffffff', { emissive: '#d9ecff', emissiveIntensity: 0.25 }), nPuffs);
    puffs.castShadow = false; puffs.receiveShadow = false; puffs.frustumCulled = false;
    g.add(puffs);
    // mar de nuvens bem abaixo do arquipélago (parado)
    const mar = [];
    for (let i = 0; i < 26; i++) { const p = tela(-34 + i * 2.8 + r(), -14 - r() * 3, -46 - r() * 10); mar.push({ x: p.x, y: p.y, z: p.z, s: 3 + r() * 2.5, sy: 1.1, cor: i % 3 ? '#ffffff' : '#eef7ff' }); }
    const marNuvens = muitos(geoPuff, fosco('#ffffff', { emissive: '#dcefff', emissiveIntensity: 0.3 }), mar); marNuvens.castShadow = false; g.add(marNuvens);

    // ======================= partículas do vento =======================
    const sementes = new Particulas({ n: 220, cor: '#ffffff', tamanho: 0.14, caixa: [-40, 0.5, -40, 30, 12, 22], vel: [0.6, 0.05, 0], espalha: 0.25, opacidade: 0.75, semente: 5 });
    g.add(sementes.objeto);
    // riscos de vento: traços curtos que correm na direção do vento
    const NR = 46, riscos = [], posR = new Float32Array(NR * 6);
    for (let i = 0; i < NR; i++) riscos.push({ x: -38 + r() * 66, y: 2 + r() * 9, z: -36 + r() * 56, fase: r(), comp: 1.2 + r() * 1.6 });
    const geoR = new THREE.BufferGeometry(); geoR.setAttribute('position', new THREE.BufferAttribute(posR, 3)); geos.push(geoR);
    const linhas = new THREE.LineSegments(geoR, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false }));
    linhas.frustumCulled = false; linhas.visible = !reduzido; g.add(linhas);

    // ======================= materiais e formas dos disparos =======================
    const MAT = Object.fromEntries(TIPOS.map((t) => { const m = aceso(COMMIT[t], 0.55, { roughness: 0.5 }); mats.push(m); return [t, m]; }));
    const G = {
      bloco: new THREE.BoxGeometry(0.34, 0.34, 0.34),
      porca: new THREE.CylinderGeometry(0.2, 0.2, 0.14, 6),
      helice: (() => { const F = new Fusao(); for (let k = 0; k < 3; k++) F.add(new THREE.ConeGeometry(0.09, 0.42, 4), '#ffffff', Math.cos(k * 2.09) * 0.16, 0, Math.sin(k * 2.09) * 0.16, Math.PI / 2, -k * 2.09 + Math.PI / 2, 0); const m = F.malha(matV); const geo = m.geometry; geo.deleteAttribute('color'); return geo; })(),
      bala: new THREE.ConeGeometry(0.12, 0.5, 6).rotateX(Math.PI / 2),
      esfera: new THREE.IcosahedronGeometry(0.17, 1),
      papel: new THREE.BoxGeometry(0.4, 0.02, 0.3),
      barril: new THREE.CylinderGeometry(0.16, 0.16, 0.34, 8),
      fumaca: new THREE.IcosahedronGeometry(1, 0),
      envelope: new THREE.BoxGeometry(0.3, 0.04, 0.2),
      caixote: new THREE.BoxGeometry(0.4, 0.34, 0.4),
      flamula: bandGeo,
      haste: new THREE.CylinderGeometry(0.018, 0.018, 0.8, 4),
      ave: new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.3, 0.08, -0.12), new THREE.Vector3(0, 0, -0.16), new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -0.16), new THREE.Vector3(0.3, 0.08, -0.12)]),
    };
    G.ave.computeVertexNormals();
    geos.push(...Object.values(G).filter((x) => x !== bandGeo));
    const matBranco = fosco('#ffffff'); const matPapel = fosco('#fff8e6', { side: THREE.DoubleSide }); const matMadeira = fosco(COR.madeira); const matCinza = fosco('#5d6470', { side: THREE.DoubleSide });
    mats.push(matBranco, matPapel, matMadeira, matCinza);

    // fumacinha opaca (no céu claro, o brilho aditivo some): material próprio, liberado pelo próprio Efeitos
    const fumaca = (pos, { cor = '#ffffff', raio = 0.25, dur = 0.7, sobe = 0.6, opacidade = 0.85, deriva = 0 } = {}) => {
      const p = pos.clone ? pos.clone() : new THREE.Vector3(pos.x, pos.y, pos.z);
      const e = fx._novo(G.fumaca, fosco(cor, { transparent: true, opacity: opacidade, depthWrite: false, emissive: cor, emissiveIntensity: 0.25 }), dur, (k) => {
        e.m.scale.setScalar(raio * (0.6 + k * 0.9)); e.m.material.opacity = opacidade * (1 - k);
        e.m.position.set(p.x + vento.x * deriva * k, p.y + sobe * k, p.z + vento.z * deriva * k);
      });
      e.m.position.copy(p); e.m.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      return e;
    };
    // voo com vento: o atirador mira contra o vento e a curva se inclina a favor dele, chegando no alvo
    const caminho = (a, b, arco, desvio) => {
      const vx = vento.x * desvio, vz = vento.z * desvio;
      return (k, out) => { out.lerpVectors(a, b, k); out.y += Math.sin(k * Math.PI) * arco; const w = (k - k * k * k) * 1.6; out.x += vx * w; out.z += vz * w; return out; };
    };
    const voo = ({ de, para, arco = 6, dur = 1.4, desvio = 3, malha, giro = [4, 3, 0], rastro = '#ffffff', cadencia = 0.06, aoChegar, escala = 1, quebraEm = null, aoQuebrar = null }) => {
      const a = de.clone(), b = para.clone();
      if (reduzido) { fx.brilho(b, { cor: rastro, raio: 0.6, dur: 0.5 }); if (aoChegar) fx.depois(0.05, () => aoChegar(b)); return; }
      const f = caminho(a, b, arco, desvio), aux = new THREE.Vector3(), prev = a.clone();
      let ultimo = 0, quebrou = false;
      malha.scale.setScalar(escala); malha.position.copy(a); malha.castShadow = false;
      fx.objeto(malha, dur, (k, dt) => {
        f(k, aux); prev.copy(malha.position); malha.position.copy(aux);
        malha.rotation.x += giro[0] * dt; malha.rotation.y += giro[1] * dt; malha.rotation.z += giro[2] * dt;
        if (rastro && k - ultimo > cadencia) { ultimo = k; fumaca(aux, { cor: rastro, raio: 0.14 * escala, dur: 0.6, sobe: 0.15, opacidade: 0.7 }); }
        if (quebraEm !== null && !quebrou && k >= quebraEm) { quebrou = true; malha.visible = false; aoQuebrar?.(aux.clone(), f); }
      }, () => { if (!quebrou && aoChegar) aoChegar(b); });
    };
    const noAlvo = (t) => { const s = SETOR[t] || SETOR.feat; return new THREE.Vector3(ALVO.x + s.x, ilhaAlvo.position.y + 0.25, ALVO.z + s.z); };
    const centroAlvo = () => new THREE.Vector3(ALVO.x, ilhaAlvo.position.y + 0.4 + ANDARES * AA * prog, ALVO.z);
    let tremor = 0;
    const o = new THREE.Object3D();

    // ======================= estações (cada uma com seu morteiro) =======================
    const morteiros = new Map(); // chave da mesa -> estado do morteiro
    const chave = (p) => `${Math.round(p.x * 10)},${Math.round(p.z * 10)}`;
    const yawAlvo = (x, z) => Math.atan2(ALVO.x - x, ALVO.z - z);

    return {
      grupo: g,

      estacao(i, vaga) {
        const mx = vaga.mesa.x, mz = vaga.mesa.z, ax = vaga.assento.x, az = vaga.assento.z;
        const e = grupo();
        const F = new Fusao();
        // bancada: tampo de tábuas sobre dois caixotes de munição
        F.caixa(2.6, 0.12, 1.2, '#dcaa6e', mx, planta.alturaTampo - 0.06, mz).caixa(2.66, 0.06, 1.26, '#a8733f', mx, planta.alturaTampo - 0.15, mz);
        for (const sx of [-1, 1]) {
          F.caixa(0.62, 0.82, 1.0, COR.madeira, mx + sx * 0.95, 0.41, mz).caixa(0.64, 0.07, 1.02, COR.madeiraEsc, mx + sx * 0.95, 0.18, mz).caixa(0.64, 0.07, 1.02, COR.madeiraEsc, mx + sx * 0.95, 0.66, mz);
        }
        // banqueta-barril com o topo em alturaAssento
        const AS2 = planta.alturaAssento;
        F.cil(0.33, 0.36, AS2, BANQUETA[i % BANQUETA.length], ax, AS2 / 2, az, 10).cil(0.37, 0.37, 0.05, COR.madeiraEsc, ax, 0.15, az, 10).cil(0.37, 0.37, 0.05, COR.madeiraEsc, ax, AS2 - 0.13, az, 10);
        // luneta de mira (moldura de latão da tela)
        F.caixa(1.24, 0.76, 0.06, COR.latao, mx, 1.5, mz - 0.34).caixa(0.08, 0.16, 0.08, '#9b7a3c', mx, 1.06, mz - 0.36);
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) F.bola(0.04, '#fff1c2', mx + sx * 0.58, 1.5 + sy * 0.34, mz - 0.3);
        // base do morteiro, medidor de força e caixinha de munição
        F.cil(0.2, 0.25, 0.12, '#596273', mx + 0.92, planta.alturaTampo + 0.06, mz + 0.08, 10);
        F.caixa(0.11, 0.6, 0.11, '#3a3f48', mx + 1.2, planta.alturaTampo + 0.3, mz - 0.3);
        F.caixa(0.38, 0.14, 0.3, '#a8743f', mx - 0.92, planta.alturaTampo + 0.07, mz + 0.1);
        for (let k = 0; k < 3; k++) F.bola(0.065, '#4a5361', mx - 1.04 + k * 0.12, planta.alturaTampo + 0.17, mz + 0.1);
        e.add(F.malha(matV));
        const tela = em(new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.6), puro('#14202c')), mx, 1.5, mz - 0.3);
        e.add(tela);
        // cano do morteiro (pivô que mira na Ilha-Alvo)
        const cano = new Fusao();
        cano.cil(0.075, 0.1, 0.46, '#3e4654', 0, 0, 0.17, 10, Math.PI / 2).cil(0.105, 0.105, 0.06, COR.latao, 0, 0, 0.39, 10, Math.PI / 2).bola(0.12, '#3e4654', 0, 0, 0);
        const pivo = grupo(cano.malha(matV));
        pivo.position.set(mx + 0.92, planta.alturaTampo + 0.17, mz + 0.08); pivo.rotation.order = 'YXZ';
        const yaw = yawAlvo(mx, mz);
        pivo.rotation.y = yaw; pivo.rotation.x = -0.15;
        e.add(pivo);
        const enche = em(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.54, 0.07).translate(0, 0.27, 0), fosco('#ffffff')), mx + 1.2, planta.alturaTampo + 0.03, mz - 0.235);
        enche.scale.y = 0.01; e.add(enche);
        const st = { pivo, enche, yaw, elev: 0.15, alvoElev: 0.15, recuo: 0, cheio: 0, alvoCheio: 0, ligado: false, ondula: 0 };
        const k = chave(vaga.mesa);
        morteiros.set(k, st);
        return { grupo: e, tela, descartar() { if (morteiros.get(k) === st) morteiros.delete(k); enche.material.dispose(); } };
      },

      atualizar(dt, agora) {
        const t = agora / 1000;
        // o vento é um personagem: muda devagar de força e às vezes vira de lado
        const s = Math.sin(t / 19) * 0.75 + Math.sin(t / 7.3) * 0.25;
        vento.forca = s; vento.ang = -Math.PI / 4 + Math.sin(t / 31) * 0.5;
        vento.x = Math.cos(vento.ang) * s; vento.z = Math.sin(vento.ang) * s;
        const forte = Math.abs(s);
        fx.atualizar(dt);
        // partículas e riscos seguem o vento
        sementes.vel[0] = vento.x * 2.4; sementes.vel[2] = vento.z * 2.4;
        sementes.atualizar(dt, agora);
        if (!reduzido) {
          const dir = new THREE.Vector3(vento.x, 0, vento.z), L = Math.max(0.2, forte);
          for (let i = 0; i < NR; i++) {
            const rk = riscos[i];
            rk.x += vento.x * 9 * dt; rk.z += vento.z * 9 * dt;
            if (rk.x > 30) rk.x -= 68; else if (rk.x < -38) rk.x += 68;
            if (rk.z > 22) rk.z -= 58; else if (rk.z < -36) rk.z += 58;
            const c = rk.comp * L, j = i * 6;
            posR[j] = rk.x; posR[j + 1] = rk.y + Math.sin(t * 1.3 + rk.fase * 6) * 0.15; posR[j + 2] = rk.z;
            posR[j + 3] = rk.x - (dir.x / Math.max(0.01, forte)) * c; posR[j + 4] = posR[j + 1]; posR[j + 5] = rk.z - (dir.z / Math.max(0.01, forte)) * c;
          }
          geoR.attributes.position.needsUpdate = true;
          linhas.material.opacity = 0.15 + forte * 0.5;
        }
        // birutas: viram para onde o vento vai e enchem com a força
        const yawV = Math.atan2(vento.x, vento.z);
        for (const b of birutas) {
          const alvo = forte > 0.05 ? yawV : b.pivo.rotation.y;
          let dy = alvo - b.pivo.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
          b.pivo.rotation.y += dy * Math.min(1, dt * 2);
          b.pivo.rotation.x = (1 - forte) * 1.1 + (reduzido ? 0 : Math.sin(t * 6 + b.fase) * 0.06 * forte);
        }
        for (const gi of giram) gi.eixo.rotation.z -= dt * (reduzido ? 0.2 : 0.4 + forte * 3) * gi.vel;
        ponteiro.rotation.y = Math.PI / 4 + Math.PI / 2 + (reduzido ? 0 : Math.sin(t * 0.9) * 0.9);
        // ilhas oscilam
        if (!reduzido) for (const f of flutuam) f.obj.position.y = f.y + Math.sin(t * 0.45 + f.fase) * f.amp;
        if (tremor > 0) { tremor = Math.max(0, tremor - dt); ilhaAlvo.position.x = ALVO.x + Math.sin(t * 60) * tremor * 0.25; } else ilhaAlvo.position.x = ALVO.x;
        // nuvens
        let idx = 0;
        for (const n of nuvens) {
          const [a, b] = n.f.r, L = b - a;
          if (!reduzido) n.r0 += ((vento.x - vento.z) * 0.707 * n.vel * 1.4 + 0.08) * dt;
          let rr = ((n.r0 - a) % L + L) % L + a;
          const borda = Math.min(1, Math.min(rr - a, b - rr) / 4);
          const p = tela(rr, n.v, n.t), sc = n.s * (0.25 + 0.75 * borda);
          for (const q of n.puffs) {
            o.position.set(p.x + q.dx * n.s * 0.75, p.y + q.dy * n.s, p.z - q.dx * n.s * 0.75 + q.dz);
            o.scale.set(q.s * sc, q.s * sc * 0.72, q.s * sc); o.updateMatrix(); puffs.setMatrixAt(idx++, o.matrix);
          }
        }
        puffs.instanceMatrix.needsUpdate = true;
        // torre e balão seguem o progresso (suave)
        prog += (progresso - prog) * Math.min(1, dt * 1.5);
        const cheio = prog * ANDARES;
        for (let i = 0; i < ANDARES; i++) {
          const f = Math.max(0, Math.min(1, cheio - i));
          o.position.set(0, 0.4 + AA * i + (AA * 0.92 * f) / 2, 0); o.rotation.set(0, i * 0.12, 0);
          o.scale.set(f > 0 ? 1 - i * 0.025 : 0.0001, Math.max(0.0001, f), f > 0 ? 1 - i * 0.025 : 0.0001); o.updateMatrix(); torre.setMatrixAt(i, o.matrix);
        }
        torre.instanceMatrix.needsUpdate = true;
        o.rotation.set(0, 0, 0);
        const topoT = 0.4 + AA * cheio, yb = balaoTopo() + (reduzido ? 0 : Math.sin(t * 0.8) * 0.15);
        balao.position.set(vento.x * 0.5, yb, vento.z * 0.5); balao.rotation.y += dt * 0.15;
        corda.position.set(vento.x * 0.25, (topoT + yb - 2.4) / 2, vento.z * 0.25); corda.scale.y = Math.max(0.1, yb - 2.4 - topoT);
        coroa.visible = prog > 0.995; coroa.rotation.y += dt;
        // bandeiras do alvo: tremulam com o vento e pulam quando atingidas
        for (let i = 0; i < 7; i++) {
          const sct = SETOR[TIPOS[i]];
          bandPulo[i] = Math.max(0, bandPulo[i] - dt * 1.4);
          const pul = bandPulo[i];
          o.position.set(sct.x + Math.cos(sct.a) * 0.9, 1.4 + Math.sin(pul * Math.PI) * 0.5, sct.z + Math.sin(sct.a) * 0.9);
          o.rotation.set(0, yawV - Math.PI / 2 + (reduzido ? 0 : Math.sin(t * 5 + i) * 0.15), 0);
          o.scale.set(1 + pul, 1 + pul, 1); o.updateMatrix(); bandeiras.setMatrixAt(i, o.matrix);
        }
        bandeiras.instanceMatrix.needsUpdate = true;
        // morteiros das estações: elevação, recuo e medidor de força
        for (const m of morteiros.values()) {
          m.elev += (m.alvoElev - m.elev) * Math.min(1, dt * 5);
          m.recuo = Math.max(0, m.recuo - dt * 2.5);
          m.cheio += (m.alvoCheio - m.cheio) * Math.min(1, dt * 4);
          m.ondula = Math.max(0, m.ondula - dt);
          m.pivo.rotation.x = -m.elev + Math.sin(t * 30) * m.ondula * 0.08;
          m.pivo.rotation.y = m.yaw;
          m.pivo.children[0].position.z = -m.recuo * 0.18;
          m.enche.scale.y = Math.max(0.01, m.cheio);
        }
      },

      evento(quem, ev) {
        const est = quem.estacao || quem.pos;
        const m = morteiros.get(chave(est));
        const mesa = new THREE.Vector3(est.x, 1.5, est.z);
        const boca = () => {
          if (!m) return new THREE.Vector3(quem.pos.x, 1.8, quem.pos.z);
          const p = m.pivo.position, c = Math.cos(m.elev);
          return new THREE.Vector3(p.x + Math.sin(m.yaw) * c * 0.45, p.y + Math.sin(m.elev) * 0.45, p.z + Math.cos(m.yaw) * c * 0.45);
        };
        const ofx = (o) => { if (m) Object.assign(m, o); };
        switch (ev.tipo) {
          case 'sessao_inicio': {
            ofx({ ligado: true, alvoElev: 0.7, ondula: 0.4 });
            fx.anel(est, { cor: '#4f95ff', ate: 2.2 });
            // um balãozinho sobe da estação e vai embora com o vento: "chegou alguém"
            if (!reduzido) {
              const cor = BANQUETA[(quem.indice ?? 0) % BANQUETA.length];
              const bal = grupo(em(new THREE.Mesh(G.esfera, fosco(cor)), 0, 0, 0), em(new THREE.Mesh(G.haste, matBranco), 0, -0.55, 0));
              bal.children[0].scale.set(1.5, 1.8, 1.5);
              const p0 = new THREE.Vector3(est.x - 0.9, 1.6, est.z + 0.2);
              fx.objeto(bal, 3.2, (k) => { bal.position.set(p0.x + vento.x * k * 3, p0.y + k * 6, p0.z + vento.z * k * 3); bal.rotation.z = Math.sin(k * 12) * 0.15; }, () => bal.children[0].material.dispose());
            } else fx.brilho(mesa, { cor: '#4f95ff', raio: 0.5 });
            break;
          }
          case 'sessao_fim':
            ofx({ ligado: false, alvoElev: 0.05, alvoCheio: 0 });
            fx.anel(est, { cor: '#9aa3ad', ate: 1.8 });
            fumaca(boca(), { cor: '#c9ced6', raio: 0.3, dur: 1, sobe: 0.6 });
            break;
          case 'pedido': {
            // a ordem chega: um envelope pula da pessoa para a bancada
            if (reduzido) { fx.brilho(mesa, { cor: '#ffffff', raio: 0.4 }); break; }
            const env = new THREE.Mesh(G.envelope, matPapel);
            const de = new THREE.Vector3(quem.pos.x, 2.1, quem.pos.z), para = new THREE.Vector3(est.x - 0.5, 1.08, est.z + 0.15);
            fx.objeto(env, 0.8, (k) => { env.position.lerpVectors(de, para, k); env.position.y += Math.sin(k * Math.PI) * 0.6; env.rotation.y = k * 3; });
            break;
          }
          case 'pensando': {
            // calculando a mira: o começo do arco aparece pontilhado e some
            ofx({ ondula: 0.5 });
            const f = caminho(boca(), centroAlvo(), 8, 3), aux = new THREE.Vector3();
            for (let i = 1; i <= 5; i++) fx.depois(i * 0.07, () => fx.brilho(f(i * 0.035, aux).clone(), { cor: '#ffffff', raio: 0.09, dur: 0.7 }));
            break;
          }
          case 'lendo': fx.brilho(new THREE.Vector3(est.x, 1.5, est.z - 0.25), { cor: '#fff1b0', raio: 0.35, dur: 0.6 }); break;
          case 'buscando': {
            // varrendo o horizonte: um reflexo corre pela luneta
            const dot = new THREE.Mesh(G.esfera, puro('#ffffff', { transparent: true, opacity: 0.9 }));
            fx.objeto(dot, 0.8, (k) => { dot.position.set(est.x - 0.5 + k, 1.5 + Math.sin(k * 6) * 0.1, est.z - 0.26); dot.scale.setScalar(0.4); dot.material.opacity = Math.sin(k * Math.PI); }, () => dot.material.dispose());
            break;
          }
          case 'editando':
            ofx({ ondula: 0.35 });
            fx.estilhacos(new THREE.Vector3(est.x - 0.2, 1.05, est.z + 0.2), { cor: '#e7c08a', n: 4, forca: 0.9, tamanho: 0.05, dur: 0.7 });
            break;
          case 'terminal': fumaca(boca(), { cor: '#ffffff', raio: 0.16, dur: 0.9, sobe: 0.7, deriva: 0.6 }); break;
          case 'web': {
            // olhar o vento lá fora: uma semente sai da mesa e voa a favor do vento
            const sem = new THREE.Mesh(G.esfera, puro('#bfe6ff', { transparent: true, opacity: 1 }));
            const p0 = new THREE.Vector3(est.x, 1.7, est.z);
            fx.objeto(sem, 1, (k) => { sem.position.set(p0.x + vento.x * k * 2.2, p0.y + k * 0.9, p0.z + vento.z * k * 2.2); sem.scale.setScalar(0.45); sem.material.opacity = 1 - k; }, () => sem.material.dispose());
            break;
          }
          case 'agente': {
            // chamou um ajudante: uma ave sai da estação
            if (reduzido) { fx.brilho(mesa, { cor: '#ffffff', raio: 0.4 }); break; }
            const ave = new THREE.Mesh(G.ave, matCinza);
            const p0 = new THREE.Vector3(est.x + 0.5, 1.6, est.z), dir = Math.atan2(vento.x || 0.5, vento.z || -0.5);
            fx.objeto(ave, 1, (k) => { ave.position.set(p0.x + Math.sin(dir) * k * 3, p0.y + k * 1.8, p0.z + Math.cos(dir) * k * 3); ave.rotation.y = dir; ave.scale.set(1, 1 + Math.sin(k * 40) * 0.6, 1); });
            break;
          }
          case 'teste': {
            const ok = ev.ok !== false, cor = ok ? '#34c784' : '#e2574c';
            fx.anel(est, { cor, ate: 2.2 });
            fx.glifo(new THREE.Vector3(est.x, 2.4, est.z), ok ? 'passou' : 'falhou', { cor });
            const fl = grupo(em(new THREE.Mesh(G.haste, matBranco), 0, 0.4, 0), em(new THREE.Mesh(G.flamula, fosco(cor, { side: THREE.DoubleSide })), 0, 0.8, 0));
            const p0 = new THREE.Vector3(est.x - 1.15, 1.0, est.z - 0.3);
            fx.objeto(fl, 1.6, (k) => { fl.position.copy(p0); fl.scale.setScalar(Math.min(1, k * 6)); fl.children[1].rotation.y = Math.PI / 4 + Math.sin(k * 20) * 0.3; }, () => fl.children[1].material.dispose());
            if (!ok) { ofx({ ondula: 0.6, alvoElev: 0.2 }); fumaca(boca(), { cor: '#4a4f58', raio: 0.3, dur: 1.2, sobe: 0.8 }); fx.depois(1.2, () => ofx({ alvoElev: 0.7 })); }
            break;
          }
          case 'commit': this._commit(quem, ev, m, est, boca); break;
          case 'push': {
            // carga enviada: um caixote preso a um balão azul viaja até a Ilha-Alvo
            const dest = new THREE.Vector3(ALVO.x - 1.5, ilhaAlvo.position.y + 0.3, ALVO.z + 2);
            if (reduzido) { fx.brilho(dest, { cor: '#4f95ff', raio: 0.8 }); break; }
            const cx2 = new THREE.Mesh(G.caixote, matMadeira), bl = em(new THREE.Mesh(G.esfera, fosco('#4f95ff')), 0, 0.85, 0);
            bl.scale.set(2.4, 2.8, 2.4);
            const carga = grupo(cx2, bl), f = caminho(new THREE.Vector3(est.x, 1.6, est.z), dest, 7, 4), aux = new THREE.Vector3();
            fx.objeto(carga, 2.6, (k) => { carga.position.copy(f(k, aux)); carga.rotation.z = Math.sin(k * 10) * 0.12; }, () => { bl.material.dispose(); fx.anel(dest, { cor: '#4f95ff', ate: 2.2 }); fumaca(dest, { cor: '#f1e3c6', raio: 0.5 }); });
            break;
          }
          case 'pr': {
            // pedido de revisão: um sinalizador sobe da estação e estoura numa estrela dourada
            const p0 = new THREE.Vector3(est.x, 1.6, est.z), topoPr = new THREE.Vector3(est.x + vento.x, 6.5, est.z + vento.z);
            fx.projetil(p0, topoPr, { cor: '#ffd25e', raio: 0.12, arco: 0.5, dur: 0.7, aoChegar: (p) => { fx.estilhacos(p, { cor: '#ffd25e', n: 14, forca: 2.5, gravidade: 2, tamanho: 0.08 }); fx.glifo(p, 'revisão', { cor: '#ffb020', tamanho: 0.8 }); fx.feixe(p, centroAlvo(), { cor: '#ffd25e', dur: 0.6, largura: 0.04 }); } });
            break;
          }
          case 'ocioso': ofx({ alvoElev: 0.05 }); fx.glifo(new THREE.Vector3(est.x, 2.2, est.z), 'zz', { cor: '#8a96a3', tamanho: 0.5 }); break;
          case 'tarefa_concluida': {
            const p = new THREE.Vector3(quem.pos.x, 2.6, quem.pos.z);
            fx.estilhacos(p, { cor: '#ffd25e', n: 8, forca: 2.2, tamanho: 0.08 });
            fx.estilhacos(p, { cor: '#ff6a3d', n: 6, forca: 2, tamanho: 0.08 });
            fx.estilhacos(p, { cor: '#4f95ff', n: 6, forca: 2, tamanho: 0.08 });
            fx.anel(quem.pos, { cor: '#34c784', ate: 2.2 });
            quem.tocar('Cheering');
            break;
          }
          case 'tarefa_bloqueada': {
            // vento contrário: uma nuvem carregada para em cima da pessoa
            const nuvem = grupo();
            for (let k = 0; k < 4; k++) nuvem.add(em(new THREE.Mesh(G.fumaca, matCinza), (k - 1.5) * 0.35, (k % 2) * 0.15, 0));
            nuvem.children.forEach((c) => c.scale.setScalar(0.32));
            fx.objeto(nuvem, 2, (k) => { nuvem.position.set(quem.pos.x, 3 + Math.sin(k * 8) * 0.05, quem.pos.z); nuvem.scale.setScalar(Math.min(1, k * 5) * (1 - Math.max(0, k - 0.8) * 5)); });
            fx.depois(0.5, () => fx.feixe(new THREE.Vector3(quem.pos.x, 2.9, quem.pos.z), new THREE.Vector3(quem.pos.x + 0.2, 2.1, quem.pos.z), { cor: '#e2574c', dur: 0.3, largura: 0.05 }));
            fx.anel(quem.pos, { cor: '#e2574c', ate: 1.8 });
            break;
          }
          case 'reuniao':
            fx.anel(quem.pos, { cor: COR.latao, ate: 2.4 });
            fx.orbitas(() => quem.pos, { cor: '#ffd25e', n: 4, raio: 0.7, altura: 2.2, dur: 1.6 });
            break;
          default: break;
        }
      },

      // O commit em três tempos: (1) mira e carga na estação, (2) disparo em arco desviado pelo vento,
      // (3) impacto no setor do tipo, na Ilha-Alvo. Cada tipo tem projétil, voo e resposta próprios.
      _commit(quem, ev, m, est, boca) {
        const tipo = COMMIT[ev.commit?.tipo] ? ev.commit.tipo : 'feat';
        const cor = COMMIT[tipo], peso = PESO[ev.commit?.tamanho] || 1;
        const destino = noAlvo(tipo);
        const perfil = {
          feat: { arco: 8, dur: 1.5, desvio: 3, elev: 0.85 }, fix: { arco: 7, dur: 1.4, desvio: 3, elev: 0.8 },
          refactor: { arco: 9, dur: 1.5, desvio: 3, elev: 0.95 }, perf: { arco: 2.5, dur: 0.75, desvio: 0.8, elev: 0.35 },
          test: { arco: 7.5, dur: 1.5, desvio: 3, elev: 0.82 }, docs: { arco: 11, dur: 2.0, desvio: 6, elev: 1.1 },
          chore: { arco: 5, dur: 1.4, desvio: 2, elev: 0.6 },
        }[tipo];
        const mesa = new THREE.Vector3(est.x, 1.5, est.z);
        quem.tocar('Use_Item');
        fx.roteiro([
          // tempo 1: mira, carga e rótulo
          [0, () => {
            if (m) Object.assign(m, { alvoElev: perfil.elev, alvoCheio: 0.35 + 0.32 * peso, ondula: 0.3 });
            if (m) m.enche.material.color.set(cor);
            fx.glifo(new THREE.Vector3(est.x, 2.5, est.z), tipo, { cor, tamanho: 0.75 });
            fx.anel(est, { cor, ate: 1.4 + peso * 0.5, dur: 0.8 });
            if (tipo === 'test') {
              // o teste mostra a mira inteira antes do tiro: a trajetória pontilhada que vai ser seguida
              fx.depois(0.25, () => { const f = caminho(boca(), destino, perfil.arco, perfil.desvio), aux = new THREE.Vector3(); for (let i = 1; i < 14; i++) fx.depois(i * 0.03, () => fx.brilho(f(i / 14, aux).clone(), { cor, raio: 0.13, dur: 1.6 })); });
            }
          }],
          // tempo 2: disparo
          [0.8, () => {
            const de = boca();
            if (m) Object.assign(m, { recuo: 1, alvoCheio: 0 });
            for (let i = 0; i < 3 + peso * 2; i++) fumaca(de, { cor: '#ffffff', raio: 0.2 + 0.08 * peso, dur: 0.8, sobe: 0.5 + Math.random() * 0.4, deriva: 1 });
            fx.brilho(de, { cor, raio: 0.35 * peso, dur: 0.25 });
            const chegar = (p) => this._impacto(tipo, p, cor, peso);
            const base = { de, para: destino, arco: perfil.arco, dur: perfil.dur, desvio: perfil.desvio, escala: 0.8 + peso * 0.45, aoChegar: chegar };
            if (tipo === 'feat') voo({ ...base, malha: new THREE.Mesh(G.bloco, MAT.feat), giro: [5, 4, 0] });
            else if (tipo === 'fix') voo({ ...base, malha: new THREE.Mesh(G.porca, MAT.fix), giro: [9, 0, 2] });
            else if (tipo === 'perf') {
              voo({ ...base, malha: new THREE.Mesh(G.bala, MAT.perf), giro: [0, 0, 14], rastro: COMMIT.perf, cadencia: 0.03 });
              fx.depois(perfil.dur * 0.15, () => fx.feixe(de, destino, { cor: COMMIT.perf, dur: 0.5, largura: 0.05 * peso, opacidade: 0.5 }));
            } else if (tipo === 'test') voo({ ...base, malha: new THREE.Mesh(G.esfera, MAT.test), giro: [2, 2, 0], rastro: '#cfe2ff' });
            else if (tipo === 'docs') voo({ ...base, malha: new THREE.Mesh(G.papel, MAT.docs), giro: [1.5, 5, 2.5], rastro: '#fff3cf', cadencia: 0.09 });
            else if (tipo === 'chore') voo({ ...base, malha: new THREE.Mesh(G.barril, MAT.chore), giro: [7, 0, 3], rastro: '#e9dccb' });
            else if (tipo === 'refactor') {
              // no alto do arco, a peça se divide em três que caem em leque: o mesmo código, reorganizado
              voo({ ...base, malha: new THREE.Mesh(G.helice, MAT.refactor), giro: [0, 16, 0], quebraEm: 0.5, aoQuebrar: (p) => {
                fx.brilho(p, { cor, raio: 0.5, dur: 0.3 });
                const lado = new THREE.Vector3(-(destino.z - p.z), 0, destino.x - p.x).normalize();
                [-1, 0, 1].forEach((s2, k) => {
                  const para = destino.clone().addScaledVector(lado, s2 * 1.1);
                  voo({ de: p, para, arco: 0.6 + k * 0.2, dur: 0.75, desvio: 0.6, escala: 0.5 + peso * 0.25, malha: new THREE.Mesh(G.esfera, MAT.refactor), giro: [3, 3, 0], aoChegar: (q) => { fumaca(q, { cor: '#ffd9bd', raio: 0.45 * peso, dur: 0.7 }); fx.anel(q, { cor, ate: 1.1 * peso }); if (k === 1) chegar(destino); } });
                });
              } });
            }
          }],
        ]);
      },

      // tempo 3: a Ilha-Alvo responde no setor do tipo
      _impacto(tipo, p, cor, peso) {
        const i = TIPOS.indexOf(tipo);
        if (i >= 0) bandPulo[i] = 1;
        fx.pulsoLuz(p, { cor, forca: 25 * peso, dur: 0.8, alcance: 10 });
        const topoT = centroAlvo();
        if (tipo === 'feat') {
          // uma peça nova se encaixa: o bloco cresce no chão e um brilho sobe até o topo da torre
          const bl = new THREE.Mesh(G.bloco, MAT.feat);
          fx.objeto(bl, 1.1, (k) => { bl.position.set(p.x, p.y + 0.2 + k * 0.3, p.z); bl.scale.setScalar((1.2 + peso) * Math.sin(Math.min(1, k * 2) * Math.PI / 2) * (1 - Math.max(0, k - 0.7) * 3)); bl.rotation.y = k * 2; });
          fx.estilhacos(p, { cor, n: 6 * peso, forca: 2.5, tamanho: 0.08 });
          fx.estilhacos(p, { cor: '#ffd25e', n: 4 * peso, forca: 2.2, tamanho: 0.07 });
          fx.depois(0.6, () => fx.projetil(p, topoT, { cor, raio: 0.12, arco: 1.2, dur: 0.5, rastro: false, aoChegar: (q) => fx.anel(q, { cor, ate: 2, y: q.y }) }));
        } else if (tipo === 'fix') {
          // remendo: um selo verde no chão e faíscas curtas de rebite
          fx.anel(p, { cor, ate: 1.6 * peso, y: p.y + 0.05, dur: 1 });
          fx.anel(p, { cor: '#ffffff', ate: 0.9 * peso, y: p.y + 0.06, dur: 0.7 });
          fx.estilhacos(p, { cor: '#ffe9a0', n: 10 * peso, forca: 1.4, tamanho: 0.05, dur: 0.6 });
          fx.glifo(new THREE.Vector3(p.x, p.y + 1.6, p.z), '✓', { cor, tamanho: 0.7 });
        } else if (tipo === 'perf') {
          // mais rápido: três anéis em sequência, rasantes
          for (let k = 0; k < 3; k++) fx.depois(k * 0.12, () => fx.anel(p, { cor, ate: (1.2 + k * 0.9) * peso, y: p.y + 0.05, dur: 0.5 }));
          fx.estilhacos(p, { cor, n: 6 * peso, forca: 3.5, tamanho: 0.05, sobe: 0.4 });
        } else if (tipo === 'test') {
          // na mosca: o alvinho azul se acende no ponto exato
          fx.anel(p, { cor, de: 0.2, ate: 1.0 * peso, y: p.y + 0.05, dur: 1.2 });
          fx.anel(p, { cor: '#ffffff', de: 0.1, ate: 0.5 * peso, y: p.y + 0.06, dur: 1.2 });
          fx.coluna(p, { cor, altura: 3 * peso, raio: 0.2, dur: 0.9 });
          fx.glifo(new THREE.Vector3(p.x, p.y + 1.8, p.z), 'na mosca', { cor, tamanho: 0.6 });
        } else if (tipo === 'docs') {
          // registro: uma flâmula fica fincada no setor por alguns segundos
          const fl = grupo(em(new THREE.Mesh(G.haste, matBranco), 0, 0.4, 0), em(new THREE.Mesh(G.flamula, MAT.docs), 0, 0.8, 0));
          fx.objeto(fl, 6, (k) => { fl.position.set(p.x + 0.4, ilhaAlvo.position.y, p.z + 0.4); fl.scale.setScalar(Math.min(1, k * 12) * (k > 0.9 ? (1 - k) * 10 : 1) * (0.9 + peso * 0.3)); fl.children[1].rotation.y = Math.atan2(vento.x, vento.z) - Math.PI / 2 + Math.sin(k * 40) * 0.15; });
          fx.estilhacos(p, { cor: '#fff8e6', n: 5 * peso, forca: 1.2, gravidade: 2.5, tamanho: 0.08, dur: 1.4 });
        } else if (tipo === 'chore') {
          // manutenção: poeira grossa e a ilha estremece
          for (let k = 0; k < 4 + peso * 2; k++) { const a = Math.random() * 6.3; fumaca(new THREE.Vector3(p.x + Math.cos(a) * 0.5, p.y + 0.2, p.z + Math.sin(a) * 0.5), { cor: '#d9c8b0', raio: 0.45 + 0.15 * peso, dur: 1.1, sobe: 0.5, deriva: 1.2 }); }
          fx.estilhacos(p, { cor: '#8f5f3b', n: 6 * peso, forca: 1.8, tamanho: 0.07 });
          tremor = Math.max(tremor, 0.35 * peso);
        } else if (tipo === 'refactor') {
          fx.estilhacos(p, { cor, n: 5 * peso, forca: 2, tamanho: 0.06 });
        }
      },

      objetivo(o) {
        progresso = Math.max(0, Math.min(1, o?.progresso || 0));
        const pct = o ? `${Math.round(progresso * 100)}%` : '';
        if (!o) { rotulo.malha.visible = false; return; }
        rotulo.malha.visible = true;
        if (o.titulo) rotulo.escrever(o.titulo, pct); else rotulo.escrever(pct);
      },

      descartar() {
        fx.descartar(); sementes.descartar(); rotulo.descartar();
        for (const x of geos) x.dispose();
        for (const x of mats) x.dispose();
        descartarGrupo(g);
      },
    };
  },
};
