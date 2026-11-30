// Salão da Montanha: um grande salão escavado na rocha, com a forja acesa à esquerda e a boca do salão
// abrindo para uma cordilheira ao fundo. O objetivo da empresa é a jornada: uma trilha de fogueiras de
// sinal em picos cada vez mais distantes, que acendem uma a uma conforme o progresso.
// Cada commit é uma peça de trabalho que sai da bancada e vai para o lugar do salão que corresponde ao
// tipo dela (forja, tina de têmpera, rebolo, mesa-mapa, lareira). Estudo: docs/mundos/estudos/salao-da-montanha.md
import { fosco, aceso, puro, translucido, caixa, cilindro, em, grupo, muitos, placa, tocha, semente, Particulas, Efeitos, descartarGrupo, THREE } from './kit.js';

const COR = {
  piso: '#8a7f70', rejunte: '#4c463f', foraPiso: '#302b27',
  pedra: '#5d636e', pedraClara: '#737985', pedraEscura: '#3a3e47', nicho: '#1e2027',
  madeira: '#6b4a32', madeiraEscura: '#4a3324', bronze: '#a8743a', ferro: '#3b3d42',
  fogo: '#ff9a3c', brasa: '#ff5a1f', ouro: '#ffc65a', neve: '#d6dfec', monte: '#2c3448', monteLonge: '#3a4560',
  nevoa: '#353c5a', ceu: '#1c2440', estandarte: '#7a2a24',
};
// Uma cor por tipo de commit (quem assiste aprende a ler): ouro de forja, verde de têmpera, brasa de reforja,
// azul de aço afiado, violeta do sino de prova, pergaminho da crônica, cinza de cinza varrida.
const COMMIT = { feat: '#ffb52e', fix: '#58e0b4', refactor: '#ff6f3a', perf: '#5cd2ff', test: '#a98cff', docs: '#efe6c8', chore: '#b0aaa0' };
const PALAVRA = { feat: 'forjado', fix: 'temperado', refactor: 'reforjado', perf: 'afiado', test: 'provado', docs: 'crônica', chore: 'varrido' };

// Ponto da cena a partir da tela: H para a direita, V para cima, D para longe da câmera isométrica.
// Câmera ortográfica: o que está longe não diminui, então "longe" é empurrar para trás e para baixo.
const R2 = Math.SQRT2, R6 = Math.sqrt(6), R3 = Math.sqrt(3);
const naTela = (H, V, D) => new THREE.Vector3(H / R2 - V / R6 - D / R3, (2 * V) / R6 - D / R3, -H / R2 - V / R6 - D / R3);
const PARA_CAMERA = new THREE.Vector3(1, 1, 1).normalize();

const _o = new THREE.Object3D();
function pose(m, i, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
  _o.position.set(x, y, z); _o.rotation.set(rx, ry, rz); _o.scale.set(sx, sy, sz); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix);
}
const semSombra = (m) => { m.castShadow = false; m.receiveShadow = false; return m; };

export default {
  id: 'salao-da-montanha',
  nome: 'Salão da Montanha',
  resumo: 'O grande salão escavado na rocha: cada commit é uma peça que vai à forja, à têmpera ou ao mapa, e o objetivo acende fogueiras de sinal até o pico mais distante.',
  ambiente: {
    ceu: COR.ceu,
    nevoa: { cor: COR.nevoa, perto: 96, longe: 175 },
    sol: { cor: '#cfdcff', forca: 1.35, pos: [28, 42, -22] }, // a luz fria do dia entra pela boca do salão
    hemisferio: { ceu: '#aebde2', chao: '#5e4a3a', forca: 1.3 },
    preenchimento: { cor: '#ff9450', forca: 0.6 }, // o calor da forja, que fica à esquerda
    exposicao: 1.12,
  },

  criar({ planta, reduzido }) {
    const g = grupo();
    const fx = new Efeitos(g, { reduzido });
    const vivos = [];
    const r = semente(23);
    const extras = []; // texturas e objetos com descarte próprio
    const v = (x, y, z) => new THREE.Vector3(x, y, z);

    // materiais compartilhados (criados uma vez)
    const M = {
      pedra: fosco('#ffffff'), // cor por instância
      pedraMesa: fosco('#6f6a63'), pedraBase: fosco('#4f4b47'),
      madeira: fosco(COR.madeira), madeiraEscura: fosco(COR.madeiraEscura), bronze: fosco(COR.bronze, { metalness: 0.4, roughness: 0.55 }),
      ferro: fosco(COR.ferro, { metalness: 0.5, roughness: 0.5 }), branco: fosco('#ffffff'), tela: puro('#101317'),
    };
    const BOX = new THREE.BoxGeometry(1, 1, 1), CIL = new THREE.CylinderGeometry(1, 1, 1, 8), CONE = new THREE.ConeGeometry(1, 1, 6);

    // ================= piso do salão e terraço da boca =================
    const base = em(caixa(46, 0.4, 32, fosco(COR.rejunte)), 0, -0.22, 0); base.castShadow = false; g.add(base);
    const ladrilhos = [];
    const lad = (x, z) => { const t = r(); ladrilhos.push({ x, y: -0.03, z, sx: 1.9, sy: 0.06, sz: 1.9, cor: t < 0.33 ? '#8e8374' : t < 0.66 ? '#857a6b' : '#7f7466' }); };
    for (let x = -22; x <= 22; x += 2) for (let z = -15; z <= 15; z += 2) lad(x, z);
    for (let x = -2; x <= 30; x += 2) for (let z = -17; z >= -23; z -= 2) lad(x, z); // terraço além do fundo, aberto para a cordilheira
    const pisoM = muitos(BOX, M.branco, ladrilhos); pisoM.castShadow = false; g.add(pisoM);
    // faixa de pedra mais clara marcando o eixo do conselho (rejunte de bronze ao redor do estrado)
    g.add(em(caixa(34, 1.6, 8.5, fosco(COR.rejunte)), 14, -0.82, -19.5)); // base do terraço
    // chão escuro do salão que continua na frente e à direita, sumindo na penumbra
    const fora = fosco(COR.foraPiso);
    g.add(semSombra(em(caixa(60, 0.4, 70, fora), 53, -0.45, 20)));
    g.add(semSombra(em(caixa(70, 0.4, 60, fora), -12, -0.45, 46)));
    // mureta baixa nas bordas da frente e da direita (abaixo de 1,2) com braseiros pequenos sem luz
    const mureta = [], brasM = [];
    for (let z = -14; z <= 15; z += 3.2) mureta.push({ x: 24, y: 0.3, z, sx: 0.7, sy: 0.6, sz: 2.6, cor: '#4d5059' });
    for (let x = -21; x <= 22; x += 3.2) mureta.push({ x, y: 0.3, z: 17, sx: 2.6, sy: 0.6, sz: 0.7, cor: '#4d5059' });
    for (const [x, z] of [[24, -8], [24, 3], [24, 13], [-12, 17], [0, 17], [12, 17]]) { mureta.push({ x, y: 0.75, z, sx: 0.5, sy: 0.3, sz: 0.5, cor: '#2d2f35' }); brasM.push({ x, y: 1.0, z, s: 0.22, sy: 0.3 }); }
    g.add(muitos(BOX, M.pedra, mureta));
    const brasinhas = semSombra(muitos(new THREE.OctahedronGeometry(1, 0), aceso(COR.fogo, 2.2), brasM)); g.add(brasinhas);

    // ================= paredes da montanha, colunas colossais =================
    const pedras = [];
    // parede esquerda (x < -23), alta e escura, e parede do fundo à esquerda da boca
    g.add(em(caixa(10, 30, 90, fosco(COR.pedra)), -29.5, 14.6, 5));
    g.add(em(caixa(32, 30, 8, fosco(COR.pedra)), -19.5, 14.6, -21));
    // frisos horizontais e nichos escuros entalhados na rocha
    for (const y of [5.2, 11.5]) { pedras.push({ x: -24.2, y, z: 5, sx: 0.8, sy: 0.5, sz: 90, cor: COR.pedraClara }); pedras.push({ x: -19.5, y, z: -16.7, sx: 32, sy: 0.5, sz: 0.8, cor: COR.pedraClara }); }
    for (const z of [-9, -1, 22]) pedras.push({ x: -24.35, y: 8.4, z, sx: 0.3, sy: 5.6, sz: 3.2, cor: COR.nicho });
    for (const x of [-16.6, -9.6]) pedras.push({ x, y: 8.4, z: -16.85, sx: 3.2, sy: 5.6, sz: 0.3, cor: COR.nicho });
    // degraus largos que sobem para o escuro no canto do fundo
    for (let k = 0; k < 4; k++) pedras.push({ x: -23.6 + k * 0.01, y: 0.2 + k * 0.4, z: -16.4 - k * 0.6, sx: 3 + k, sy: 0.4, sz: 0.6, cor: k % 2 ? '#5a5f69' : '#646a75' });
    g.add(muitos(BOX, M.pedra, pedras));
    // colunas: base, fuste, anéis e capitel, todas numa chamada
    const col = [];
    const coluna = (x, z, raio, alt) => {
      col.push({ x, y: 0.7, z, sx: raio * 1.35, sy: 1.4, sz: raio * 1.35, cor: '#4a4f58' });
      col.push({ x, y: 1.4 + alt / 2, z, sx: raio, sy: alt, sz: raio, cor: COR.pedra });
      for (const y of [4.2, 9.5, 16]) col.push({ x, y, z, sx: raio * 1.1, sy: 0.45, sz: raio * 1.1, cor: '#6a707b' });
    };
    for (const z of [-13, -5, 3, 18]) coluna(-24.6, z, 1.3, 28); // embutidas na parede esquerda
    for (const x of [-20, -13, -6]) coluna(x, -17.4, 1.25, 28); // embutidas no fundo
    coluna(-2.6, -18.6, 2.3, 30); coluna(31.8, -19.4, 2.3, 30); // as duas colunas colossais da boca
    g.add(muitos(CIL, M.pedra, col));
    // terraço: balaustrada baixa na beira do abismo
    const bal = [];
    for (let x = -1; x <= 31; x += 1.3) bal.push({ x, y: 0.45, z: -23.6, sx: 0.32, sy: 0.9, sz: 0.32, cor: '#5a5f69' });
    bal.push({ x: 15, y: 0.95, z: -23.6, sx: 33, sy: 0.18, sz: 0.5, cor: '#6a707b' });
    g.add(muitos(BOX, M.pedra, bal));

    // ================= lá fora: céu de entardecer, cordilheira, névoa =================
    const ceuCanvas = document.createElement('canvas'); ceuCanvas.width = 64; ceuCanvas.height = 256;
    {
      const c = ceuCanvas.getContext('2d'), gr = c.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, '#141a30'); gr.addColorStop(0.45, '#2b3658'); gr.addColorStop(0.72, '#6a5a6e'); gr.addColorStop(0.86, '#d98a52'); gr.addColorStop(1, '#f2b46a');
      c.fillStyle = gr; c.fillRect(0, 0, 64, 256);
    }
    const ceuTex = new THREE.CanvasTexture(ceuCanvas); ceuTex.colorSpace = THREE.SRGBColorSpace; extras.push(ceuTex);
    const ceu = semSombra(new THREE.Mesh(new THREE.PlaneGeometry(70, 30), puro('#ffffff', { map: ceuTex, fog: false, depthWrite: false })));
    ceu.position.copy(naTela(18, 15.8, 150)); ceu.lookAt(ceu.position.clone().add(PARA_CAMERA)); ceu.renderOrder = -10; g.add(ceu);
    // fogueiras de sinal: a primeira no terraço, as outras em picos cada vez mais distantes
    const FAROIS = [v(16.5, 2.3, -19.6), naTela(20, 5.6, 8), naTela(26.5, 7.4, 16), naTela(16.5, 9.2, 25), naTela(23.5, 11, 34), naTela(14, 12.6, 44), naTela(20.5, 14, 54), naTela(15.5, 15.3, 64)];
    const montes = [], neves = [];
    const monte = (topo, alt, larg, cor, neve = true) => {
      montes.push({ x: topo.x, y: topo.y - alt / 2, z: topo.z, sx: alt * larg, sy: alt, sz: alt * larg, ry: r() * 6, cor });
      if (neve) neves.push({ x: topo.x, y: topo.y - alt * 0.04, z: topo.z, sx: alt * larg * 0.08 * 1.05, sy: alt * 0.08, sz: alt * larg * 0.08 * 1.05, ry: montes.at(-1).ry, cor: COR.neve });
    };
    FAROIS.forEach((f, i) => { if (i > 0) monte(v(f.x, f.y - 0.55, f.z), 40, i === 1 ? 0.3 : 0.5, i < 3 ? '#262d3e' : i % 2 ? COR.monte : '#323b52', i > 2); });
    for (let i = 0; i < 34; i++) { // camadas: crista escura perto, picos no meio, serras pálidas ao longe
      const D = 6 + (i / 34) * 110 + r() * 8, topo = naTela(9 + r() * 22, 3.2 + D * 0.085 + r() * 3, D);
      monte(topo, 30 + r() * 20, 0.55 + r() * 0.35, D > 80 ? COR.monteLonge : D > 40 ? '#333d56' : D > 18 ? COR.monte : '#232a3a', D > 30 && r() > 0.3);
    }
    const montesM = semSombra(muitos(CONE, fosco('#ffffff'), montes)); g.add(montesM);
    g.add(semSombra(muitos(CONE, fosco('#ffffff', { roughness: 0.7 }), neves)));
    // véus de névoa no vale, abaixo do terraço
    for (const [y, op] of [[-26, 0.55], [-36, 0.7]]) {
      const veu = semSombra(new THREE.Mesh(new THREE.PlaneGeometry(240, 240), translucido(COR.nevoa, op, { depthWrite: false })));
      veu.rotation.x = -Math.PI / 2; veu.position.set(-10, y, -80); g.add(veu);
    }
    // nuvens baixas que passam entre os picos
    const nuvens = [];
    for (let i = 0; i < 14; i++) { const p = naTela(10 + r() * 20, 3 + r() * 12, 12 + r() * 60); nuvens.push({ x: p.x, y: p.y - 2, z: p.z, sx: 4 + r() * 4, sy: 0.9, sz: 2.2 + r() * 2, vel: 0.4 + r() * 0.5 }); }
    const nuvensM = semSombra(muitos(new THREE.IcosahedronGeometry(1, 1), translucido('#c4cde4', 0.14, { depthWrite: false, roughness: 1 }), nuvens)); g.add(nuvensM);
    // aves que circulam sobre o abismo
    const aveGeo = new THREE.BufferGeometry();
    aveGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -0.9, 0.25, -0.25, 0, 0.05, -0.35, 0, 0, 0, 0, 0.05, -0.35, 0.9, 0.25, -0.25], 3));
    aveGeo.computeVertexNormals();
    const aves = semSombra(new THREE.InstancedMesh(aveGeo, puro('#151821', { side: THREE.DoubleSide }), 6)); g.add(aves);
    const centroAves = naTela(23, 9, 26);

    // ================= o monumento: fogueiras de sinal =================
    const cairns = [], bacias = [];
    FAROIS.forEach((f, i) => {
      const s = i === 0 ? 1.2 : 1 - i * 0.04;
      cairns.push({ x: f.x, y: f.y - 1.3 * s, z: f.z, sx: 0.9 * s, sy: 1.1 * s, sz: 0.9 * s, ry: i, cor: '#4b4f58' });
      bacias.push({ x: f.x, y: f.y - 0.55 * s, z: f.z, sx: 0.75 * s, sy: 0.35 * s, sz: 0.75 * s, cor: '#2c2a29' });
    });
    cairns.push({ x: FAROIS[0].x, y: 0.35, z: FAROIS[0].z, sx: 1.5, sy: 0.7, sz: 1.5, cor: '#555a64' }); // pedestal do primeiro farol, no terraço
    g.add(semSombra(muitos(new THREE.DodecahedronGeometry(1, 0), fosco('#ffffff'), cairns)));
    g.add(semSombra(muitos(new THREE.CylinderGeometry(1, 0.6, 1, 7), fosco('#ffffff'), bacias)));
    const NF = FAROIS.length;
    const chamas = semSombra(new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), puro('#ffffff', { fog: false }), NF * 2));
    const halos = semSombra(new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), puro('#ffffff', { fog: false, transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending }), NF));
    const cc = new THREE.Color();
    for (let i = 0; i < NF; i++) { chamas.setColorAt(i, cc.set('#ff8a2a')); chamas.setColorAt(NF + i, cc.set('#ffe27a')); halos.setColorAt(i, cc.set('#ff9a3c')); }
    chamas.frustumCulled = false; halos.frustumCulled = false;
    g.add(chamas, halos);
    const luzFarol = new THREE.PointLight('#ff9a3c', 0, 13, 1.8); luzFarol.position.copy(FAROIS[0]).add(v(0, 0.8, 1.5)); g.add(luzFarol);
    const titulo = placa(9, 1.6, { cor: '#ffdcaa' });
    g.add(em(titulo.malha, 11, 3.9, -17.5, Math.PI / 4)); extras.push(titulo);
    let progresso = 0, acesas = 0, conhecido = false;
    const acender = new Float32Array(NF); // brilho extra de quando uma fogueira acaba de acender

    // ================= a grande forja (parede esquerda) =================
    const FZ = 10.5;
    const forja = [];
    forja.push({ x: -24.2, y: 0.45, z: FZ, sx: 2.2, sy: 0.9, sz: 6.4, cor: '#45484f' }); // leito
    forja.push({ x: -24.0, y: 2.6, z: FZ - 2.75, sx: 2.4, sy: 3.4, sz: 0.9, cor: '#555a64' }); // ombreiras
    forja.push({ x: -24.0, y: 2.6, z: FZ + 2.75, sx: 2.4, sy: 3.4, sz: 0.9, cor: '#555a64' });
    forja.push({ x: -24.0, y: 4.7, z: FZ, sx: 2.6, sy: 0.9, sz: 6.8, cor: '#626874' }); // verga
    forja.push({ x: -24.6, y: 7.2, z: FZ, sx: 1.8, sy: 4.2, sz: 5.2, cor: '#4b4f58' }); // coifa
    forja.push({ x: -24.9, y: 13, z: FZ, sx: 1.4, sy: 8, sz: 3.2, cor: '#434750' }); // chaminé
    forja.push({ x: -24.9, y: 2.4, z: FZ, sx: 0.4, sy: 3.2, sz: 4.6, cor: '#1b1310' }); // fundo da boca
    g.add(muitos(BOX, M.pedra, forja));
    const matFogo = aceso('#ff7a26', 2.2);
    const fogoForja = semSombra(em(caixa(1.3, 0.5, 4.4, matFogo), -23.9, 1.15, FZ)); g.add(fogoForja);
    const lingua = [];
    for (let k = 0; k < 5; k++) lingua.push(semSombra(em(new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.2, 5), aceso(k % 2 ? '#ffb347' : '#ff7a26', 2.6)), -23.8, 1.9, FZ - 1.6 + k * 0.8)));
    g.add(...lingua);
    const luzForja = new THREE.PointLight('#ff8a3a', 30, 15, 1.7); luzForja.position.set(-22.4, 2.2, FZ); g.add(luzForja);
    // bigorna diante da forja, fole que respira, tina de têmpera, rebolo de afiar
    g.add(em(caixa(0.5, 0.55, 0.5, M.ferro), -21.6, 0.28, FZ - 0.2), em(caixa(0.45, 0.22, 1.05, M.ferro), -21.6, 0.66, FZ - 0.2));
    const fole = em(caixa(0.9, 0.5, 1.3, fosco('#5a3a26')), -22.4, 0.55, FZ + 3.8); g.add(fole);
    g.add(em(caixa(1.0, 0.62, 2.2, M.madeiraEscura), -21.8, 0.31, 14.3), semSombra(em(caixa(0.8, 0.04, 2.0, translucido('#4a7fa0', 0.85)), -21.8, 0.6, 14.3)));
    g.add(em(caixa(0.3, 0.9, 0.9, M.madeiraEscura), -21.8, 0.45, 6.2), em(caixa(0.3, 0.9, 0.9, M.madeiraEscura), -21.8, 0.45, 7.3));
    const rebolo = em(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.22, 12), fosco('#9a958c')), -21.8, 1.05, 6.75); rebolo.rotation.x = Math.PI / 2; rebolo.castShadow = true; g.add(rebolo);
    const faiscas = new Particulas({ n: 220, cor: '#ffa24a', tamanho: 0.16, caixa: [-25.4, 1.4, FZ - 2.2, -22.8, 16, FZ + 2.2], vel: [0, 1.5, 0], espalha: 0.35, aditivo: true, semente: 5 });
    g.add(faiscas.objeto);
    let brasaForja = 0, giroRebolo = 0, brasaLareira = 0;

    // ================= descanso =================
    const d = planta.descanso;
    const bancos = [];
    // conversa: bancos de pedra dos dois lados da lareira de chão
    for (const zb of [12.65, 8.35]) bancos.push({ x: -10.5, y: planta.alturaAssento / 2, z: zb, sx: 2.3, sy: planta.alturaAssento, sz: 0.6, cor: '#6b665f' });
    // passatempo: banco olhando para a forja
    bancos.push({ x: -18.75, y: planta.alturaAssento / 2, z: 10.5, sx: 0.62, sy: planta.alturaAssento, sz: 2.2, cor: '#6b665f' });
    g.add(muitos(BOX, M.pedra, bancos));
    const anelPedras = [];
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; anelPedras.push({ x: d.conversa.centro.x + Math.cos(a) * 0.95, y: 0.14, z: d.conversa.centro.z + Math.sin(a) * 0.95, s: 0.24 + r() * 0.06, sy: 0.18, ry: a, cor: '#5a5650' }); }
    g.add(muitos(new THREE.DodecahedronGeometry(1, 0), M.pedra, anelPedras));
    g.add(em(caixa(1.1, 0.16, 0.18, M.madeiraEscura), d.conversa.centro.x, 0.1, d.conversa.centro.z, 0.6), em(caixa(1.1, 0.16, 0.18, M.madeiraEscura), d.conversa.centro.x, 0.12, d.conversa.centro.z, -0.7));
    const lareira = [];
    for (let k = 0; k < 3; k++) lareira.push(semSombra(em(new THREE.Mesh(new THREE.ConeGeometry(0.22 - k * 0.04, 0.8 - k * 0.15, 5), aceso(k ? '#ffc060' : '#ff8030', 2.4)), d.conversa.centro.x + (k - 1) * 0.2, 0.45, d.conversa.centro.z + (k === 1 ? 0.15 : -0.05))));
    g.add(...lareira);
    const luzLareira = new THREE.PointLight('#ff9a48', 16, 10, 1.8); luzLareira.position.set(d.conversa.centro.x, 1.1, d.conversa.centro.z); g.add(luzLareira);
    // bebida: balcão de pedra e madeira, barris deitados na parede, canecas
    g.add(em(caixa(1, 1.0, 4, M.madeira), d.bebida.balcao.x, 0.5, d.bebida.balcao.z), em(caixa(1.2, 0.12, 4.2, M.pedraMesa), d.bebida.balcao.x, 1.06, d.bebida.balcao.z));
    const barris = [];
    for (let k = 0; k < 4; k++) for (const y of [0.45, 1.3]) barris.push({ x: -22.4, y, z: 1.2 + k * 0.9 + (y > 1 ? 0.45 : 0), sx: 0.42, sy: 0.8, sz: 0.42, rx: Math.PI / 2, cor: k % 2 ? '#6f4b30' : '#7c5536' });
    for (let k = 0; k < 3; k++) barris.push({ x: d.bebida.balcao.x, y: 1.22, z: 2 + k * 0.85, sx: 0.09, sy: 0.2, sz: 0.09, cor: COR.bronze });
    g.add(muitos(CIL, M.branco, barris));
    const lampiao = tocha({ altura: 1.15, luz: true, forca: 12, alcance: 9, cor: '#ffb347' }); g.add(em(lampiao.grupo, d.bebida.balcao.x - 0.25, 1.12, d.bebida.balcao.z + 1.7)); vivos.push(lampiao);
    // duelo: mesa de queda de braço de carvalho grosso; jogo: tabuleiro de pedra com peças
    g.add(em(caixa(d.duelo.tamanho.x, 0.18, d.duelo.tamanho.z, M.madeira), d.duelo.centro.x, 0.92, d.duelo.centro.z), em(caixa(d.duelo.tamanho.x - 0.6, 0.83, d.duelo.tamanho.z - 0.6, M.madeiraEscura), d.duelo.centro.x, 0.42, d.duelo.centro.z));
    g.add(em(caixa(d.jogo.tamanho.x, 0.16, d.jogo.tamanho.z, M.pedraMesa), d.jogo.centro.x, 0.82, d.jogo.centro.z), em(caixa(d.jogo.tamanho.x - 0.7, 0.74, d.jogo.tamanho.z - 0.5, M.pedraBase), d.jogo.centro.x, 0.37, d.jogo.centro.z));
    const pecas = [];
    for (let a = 0; a < 6; a++) for (let b = 0; b < 3; b++) pecas.push({ x: d.jogo.centro.x - 0.9 + a * 0.36, y: 0.905, z: d.jogo.centro.z - 0.36 + b * 0.36, sx: 0.17, sy: 0.01, sz: 0.17, cor: (a + b) % 2 ? '#3a3632' : '#a69c8c' });
    for (const [a, b, c2] of [[0, 0, '#c9a44a'], [1, 2, '#c9a44a'], [4, 1, '#7a2a24'], [5, 0, '#7a2a24'], [3, 2, '#c9a44a']]) pecas.push({ x: d.jogo.centro.x - 0.9 + a * 0.36, y: 0.99, z: d.jogo.centro.z - 0.36 + b * 0.36, sx: 0.1, sy: 0.16, sz: 0.1, cor: c2 });
    pecas.push({ x: d.duelo.centro.x - 0.9, y: 1.1, z: d.duelo.centro.z + 0.3, sx: 0.12, sy: 0.2, sz: 0.12, cor: COR.bronze }, { x: d.duelo.centro.x + 0.9, y: 1.1, z: d.duelo.centro.z - 0.3, sx: 0.12, sy: 0.2, sz: 0.12, cor: COR.bronze });
    g.add(muitos(BOX, M.branco, pecas));
    const luzCanto = new THREE.PointLight('#ffb070', 10, 11, 1.8); luzCanto.position.set(14.5, 2.2, -8.5); g.add(luzCanto);

    // ================= estrado do conselho, mesa-mapa e mesas de reunião =================
    const P = planta.palco;
    g.add(semSombra(em(new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.8, 0.06, 20), fosco('#9a8a6e')), P.x, 0.03, P.z)));
    g.add(semSombra(em(new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 0.07, 20), fosco('#7d7466')), P.x, 0.04, P.z)));
    const braseiroE = tocha({ altura: 1.0, cor: '#ffa040', haste: '#2e2a26' }), braseiroD = tocha({ altura: 1.0, cor: '#ffa040', haste: '#2e2a26' });
    g.add(em(braseiroE.grupo, P.x - 2.9, 0, P.z + 1.2), em(braseiroD.grupo, P.x + 2.9, 0, P.z + 1.2)); vivos.push(braseiroE, braseiroD);
    const luzEstrado = new THREE.PointLight('#ffb060', 12, 10, 1.8); luzEstrado.position.set(P.x, 2.0, P.z + 0.6); g.add(luzEstrado);
    // a grande mesa-mapa atrás de quem reporta: relevo de montes, um rio e a rota da jornada
    const MZ = -8.75;
    g.add(em(caixa(4.8, 0.16, 1.9, M.madeira), P.x, 1.02, MZ), em(caixa(4.2, 0.94, 1.3, M.madeiraEscura), P.x, 0.47, MZ));
    g.add(semSombra(em(caixa(4.5, 0.02, 1.65, fosco('#cdbb94')), P.x, 1.11, MZ)));
    const relevo = [];
    for (let k = 0; k < 9; k++) relevo.push({ x: P.x - 1.9 + r() * 3.8, y: 1.18, z: MZ - 0.65 + r() * 0.6, sx: 0.12 + r() * 0.1, sy: 0.16 + r() * 0.12, sz: 0.12 + r() * 0.1, cor: '#7e7466' });
    g.add(semSombra(muitos(CONE, M.branco, relevo)));
    g.add(semSombra(em(caixa(3.6, 0.015, 0.07, puro('#4a86a8')), P.x - 0.2, 1.125, MZ + 0.45, 0.12)));
    const rota = semSombra(new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), puro('#ffffff'), NF));
    for (let i = 0; i < NF; i++) { const t = i / (NF - 1); pose(rota, i, P.x - 2 + t * 4, 1.18, MZ + 0.55 - t * 1.0 + Math.sin(t * 7) * 0.12, 0.07); rota.setColorAt(i, cc.set('#3b332c')); }
    g.add(rota);
    // mesas redondas de reunião: tampo de carvalho sobre tambor de pedra, velas no meio
    const tampos = [], tambores = [], velas = [];
    for (const m of planta.reunioes) {
      tampos.push({ x: m.x, y: 0.95, z: m.z, sx: 1.08, sy: 0.12, sz: 1.08, cor: COR.madeira });
      tambores.push({ x: m.x, y: 0.45, z: m.z, sx: 0.6, sy: 0.9, sz: 0.6, cor: '#5b5752' });
      for (let k = 0; k < 3; k++) velas.push({ x: m.x + Math.cos(k * 2.1) * 0.18, y: 1.12, z: m.z + Math.sin(k * 2.1) * 0.18, sx: 0.04, sy: 0.18 + k * 0.05, sz: 0.04, cor: '#efe2c4' });
    }
    g.add(muitos(new THREE.CylinderGeometry(1, 1, 1, 12), M.branco, [...tampos, ...tambores]), muitos(CIL, M.branco, velas));
    const chamasVela = semSombra(muitos(new THREE.OctahedronGeometry(1, 0), aceso(COR.ouro, 2.4), velas.map((c) => ({ x: c.x, y: c.y + c.sy / 2 + 0.05, z: c.z, s: 0.035, sy: 0.07 })))); g.add(chamasVela);
    const luzReuniao = tocha({ altura: 1.1, luz: true, forca: 10, alcance: 10, cor: '#ffb050', haste: '#2e2a26' }); g.add(em(luzReuniao.grupo, 11.5, 0, 6.9)); vivos.push(luzReuniao);

    // ================= clima: feixes de luz da boca, poeira, estandartes =================
    const dirSol = v(-28, -42, 22).normalize();
    const feixeMat = puro('#ffe6b8', { transparent: true, opacity: 0.06, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const feixes = semSombra(new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 10, 1, true), feixeMat, 3));
    const qF = new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), dirSol);
    [[2, -8.4, 1.5], [6.5, -9.8, 1.1], [9.5, -6.8, 0.8]].forEach(([x, z, rr], i) => {
      const fim = v(x, 0, z), L = 30, meio = fim.clone().addScaledVector(dirSol, -L / 2);
      _o.position.copy(meio); _o.quaternion.copy(qF); _o.scale.set(rr, L, rr); _o.updateMatrix(); feixes.setMatrixAt(i, _o.matrix);
    });
    feixes.frustumCulled = false; g.add(feixes);
    const poeira = new Particulas({ n: 220, cor: '#ffe8c0', tamanho: 0.09, caixa: [-2, 0.4, -13, 14, 9, -3], vel: [-0.08, -0.04, 0.05], espalha: 0.18, opacidade: 0.55, aditivo: true, semente: 9 });
    const neve = new Particulas({ n: 300, cor: '#dfe7f5', tamanho: 0.16, caixa: [-14, -12, -60, 36, 22, -24], vel: [0.3, -0.7, 0.1], espalha: 0.4, opacidade: 0.7, semente: 13 });
    g.add(poeira.objeto, neve.objeto);
    const estCanvas = document.createElement('canvas'); estCanvas.width = 64; estCanvas.height = 256;
    {
      const c = estCanvas.getContext('2d');
      c.fillStyle = COR.estandarte; c.beginPath(); c.moveTo(0, 0); c.lineTo(64, 0); c.lineTo(64, 236); c.lineTo(32, 200); c.lineTo(0, 236); c.closePath(); c.fill();
      c.fillStyle = '#c9a44a'; for (const y of [18, 30]) c.fillRect(0, y, 64, 5);
      c.fillRect(6, 0, 4, 200); c.fillRect(54, 0, 4, 200);
      c.beginPath(); c.moveTo(32, 70); c.lineTo(46, 110); c.lineTo(32, 150); c.lineTo(18, 110); c.closePath(); c.fill(); // losango simples
      c.fillStyle = COR.estandarte; c.beginPath(); c.moveTo(32, 88); c.lineTo(39, 110); c.lineTo(32, 132); c.lineTo(25, 110); c.closePath(); c.fill();
    }
    const estTex = new THREE.CanvasTexture(estCanvas); estTex.colorSpace = THREE.SRGBColorSpace; extras.push(estTex);
    const estGeo = new THREE.PlaneGeometry(2.2, 8); estGeo.translate(0, -4, 0);
    const ESTANDARTES = [[-24.1, 13.5, -9, Math.PI / 2], [-24.1, 13.5, -1, Math.PI / 2], [-16.6, 13.5, -16.6, 0], [-9.6, 13.5, -16.6, 0]];
    const estandartes = new THREE.InstancedMesh(estGeo, fosco('#ffffff', { map: estTex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }), ESTANDARTES.length);
    estandartes.castShadow = false; estandartes.receiveShadow = true;
    const posEstandartes = (t) => { ESTANDARTES.forEach(([x, y, z, ry], i) => pose(estandartes, i, x, y, z, 1, 1, 1, Math.sin(t * 0.7 + i * 1.7) * 0.035, ry, 0)); estandartes.instanceMatrix.needsUpdate = true; };
    posEstandartes(0); g.add(estandartes);

    // pontos de destino das peças de trabalho (o lugar diz o tipo)
    const DEST = { forja: v(-23.2, 1.5, FZ), tina: v(-21.8, 0.75, 14.3), rebolo: v(-21.8, 1.1, 6.75), mapa: v(P.x, 1.35, MZ), lareira: v(d.conversa.centro.x, 0.7, d.conversa.centro.z), estrado: v(P.x, 0.1, P.z) };
    const FAROL = FAROIS[0].clone().add(v(0, 0.4, 0));

    // estações: lampião de cada uma acende quando a pessoa liga a sessão
    const lampadas = new Map();
    let mapaClarao = 0;

    function desenharFarois(agora) {
      const t = agora / 1000, n = progresso * NF;
      for (let i = 0; i < NF; i++) {
        const f = FAROIS[i], s = (i === 0 ? 1.3 : 1.05 - i * 0.05);
        const fogo = Math.max(0, Math.min(1, n - i)); // 1 = acesa, entre 0 e 1 = brasa crescendo
        const tremor = reduzido ? 1 : 0.88 + Math.sin(t * 9 + i * 2.3) * 0.08 + Math.sin(t * 23 + i) * 0.05;
        const extra = 1 + acender[i] * 0.8;
        const k = fogo >= 1 ? 1 : fogo * 0.35;
        const alto = (fogo >= 1 ? 1.35 : 0.5) * s * tremor * extra;
        pose(chamas, i, f.x, f.y + alto * 0.5 - 0.3, f.z, Math.max(0.001, 0.55 * s * k * extra), Math.max(0.001, alto * k), Math.max(0.001, 0.55 * s * k * extra), 0, t * (i % 2 ? 1 : -1) * 0.6, 0);
        pose(chamas, NF + i, f.x, f.y + alto * 0.3 - 0.3, f.z, Math.max(0.001, 0.3 * s * k * extra), Math.max(0.001, alto * 0.62 * k), Math.max(0.001, 0.3 * s * k * extra), 0, -t * 0.8, 0);
        pose(halos, i, f.x, f.y + 0.2, f.z, Math.max(0.001, (fogo >= 1 ? 2.1 : 0.9 * fogo) * s * tremor * extra));
      }
      chamas.instanceMatrix.needsUpdate = true; halos.instanceMatrix.needsUpdate = true;
      luzFarol.intensity = acesas > 0 ? 22 * (reduzido ? 1 : 0.9 + Math.sin(t * 11) * 0.1) * (1 + acender[0]) : 0;
    }
    desenharFarois(0);

    return {
      grupo: g,

      estacao(i, vaga) {
        const e = grupo(), x = vaga.mesa.x, z = vaga.mesa.z, a = vaga.assento;
        const lamp = aceso('#ffb347', 0.15);
        const tampo = em(caixa(2.6, 0.14, 1.2, M.pedraMesa), x, planta.alturaTampo - 0.07, z);
        const pe = em(caixa(2.0, planta.alturaTampo - 0.14, 0.8, M.pedraBase), x, (planta.alturaTampo - 0.14) / 2, z - 0.1);
        const banco = em(cilindro(0.36, 0.42, planta.alturaAssento, M.madeira, 8), a.x, planta.alturaAssento / 2, a.z);
        const moldura = em(caixa(1.24, 0.9, 0.07, M.bronze), x, 1.46, z - 0.35);
        const tela = em(new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.6), M.tela), x, 1.5, z - 0.31);
        const lampiao = em(new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), lamp), x + 1.05, 1.16, z + 0.2); lampiao.scale.y = 1.6;
        const rolo = em(cilindro(0.07, 0.07, 0.7, fosco('#d9c9a0'), 6), x - 0.8, 1.04, z + 0.25); rolo.rotation.z = Math.PI / 2; rolo.rotation.y = 0.3;
        e.add(tampo, pe, banco, moldura, tela, lampiao, rolo);
        lampadas.set(i, lamp);
        return {
          grupo: e, tela,
          descartar() { lampadas.delete(i); e.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); lamp.dispose(); rolo.material.dispose(); if (tela.material !== M.tela) tela.material?.dispose?.(); },
        };
      },

      atualizar(dt, agora) {
        fx.atualizar(dt);
        const t = agora / 1000;
        for (const x of vivos) x.atualizar(agora);
        if (!reduzido) { faiscas.atualizar(dt, agora); poeira.atualizar(dt, agora); neve.atualizar(dt, agora); }
        // forja: respira com o fole e se inflama quando recebe uma peça
        brasaForja = Math.max(0, brasaForja - dt * 0.9); brasaLareira = Math.max(0, brasaLareira - dt * 0.9);
        const resp = 0.5 + 0.5 * Math.sin(t * 1.4);
        const fl = 0.86 + Math.sin(agora / 80) * 0.07 + Math.sin(agora / 33) * 0.05;
        luzForja.intensity = 30 * fl * (0.85 + resp * 0.25) + brasaForja * 60;
        matFogo.emissiveIntensity = 1.8 + resp * 0.8 + brasaForja * 2;
        lingua.forEach((c, k) => { const f = 0.75 + Math.sin(t * 8 + k * 1.9) * 0.18 + resp * 0.2 + brasaForja * 0.9; c.scale.set(1, f, 1); });
        if (!reduzido) fole.scale.y = 0.65 + resp * 0.5;
        lareira.forEach((c, k) => { c.scale.y = 0.85 + Math.sin(t * 7 + k * 2) * 0.15 + brasaLareira * 1.2; });
        luzLareira.intensity = 16 * fl + brasaLareira * 30;
        // rebolo gira devagar; acelera quando afia um perf
        giroRebolo = Math.max(0, giroRebolo - dt * 1.2);
        if (!reduzido) rebolo.rotation.y += dt * (0.6 + giroRebolo * 14);
        // mesa-mapa: a rota mostra o mesmo progresso das fogueiras
        mapaClarao = Math.max(0, mapaClarao - dt * 0.8);
        for (let i = 0; i < NF; i++) rota.setColorAt(i, cc.set(i < acesas ? '#ffb347' : '#3b332c').lerp(cc.clone().set('#fff4cf'), mapaClarao * (i < acesas ? 0.6 : 0.25)));
        rota.instanceColor.needsUpdate = true;
        for (let i = 0; i < NF; i++) acender[i] = Math.max(0, acender[i] - dt * 0.5);
        desenharFarois(agora);
        if (!reduzido) {
          posEstandartes(t);
          feixeMat.opacity = 0.05 + Math.sin(t * 0.25) * 0.015;
          nuvens.forEach((n, i) => { n.x += n.vel * dt; n.z -= n.vel * dt * 0.3; if (n.x > 30) { n.x -= 40; n.z += 12; } pose(nuvensM, i, n.x, n.y, n.z, n.sx, n.sy, n.sz); });
          nuvensM.instanceMatrix.needsUpdate = true;
          for (let i = 0; i < 6; i++) {
            const a = t * (0.22 + i * 0.02) + i * 1.05, raio = 5 + (i % 3) * 1.6;
            pose(aves, i, centroAves.x + Math.cos(a) * raio, centroAves.y + Math.sin(t * 0.5 + i) * 0.8 + (i % 2) * 1.2, centroAves.z + Math.sin(a) * raio, 0.6, 0.6 + Math.sin(t * 6 + i) * 0.35, 0.6, 0, -a, 0);
          }
          aves.instanceMatrix.needsUpdate = true;
        } else if (!aves.userData.parado) {
          aves.userData.parado = true;
          for (let i = 0; i < 6; i++) pose(aves, i, centroAves.x + Math.cos(i) * 5, centroAves.y + (i % 2), centroAves.z + Math.sin(i) * 5, 0.6);
          aves.instanceMatrix.needsUpdate = true;
        }
      },

      evento(quem, ev) {
        if (!quem || !ev) return;
        const est = quem.estacao || quem.pos;
        const mesa = { x: est.x, y: 1.35, z: est.z };
        const tela = { x: est.x, y: 1.5, z: est.z - 0.25 };
        const lamp = lampadas.get(quem.indice);
        switch (ev.tipo) {
          case 'sessao_inicio':
            if (lamp) lamp.emissiveIntensity = 2.4;
            fx.coluna(est, { cor: '#ffb347', altura: 5, raio: 0.45 }); fx.anel(est, { cor: '#ffb347', ate: 2.2 }); fx.brilho({ x: est.x + 1.05, y: 1.16, z: est.z + 0.2 }, { cor: '#ffd27a', raio: 0.5, dur: 0.9 });
            break;
          case 'sessao_fim':
            if (lamp) lamp.emissiveIntensity = 0.15;
            fx.anel(est, { cor: '#8f8a82', ate: 1.8 }); fx.brilho({ x: est.x + 1.05, y: 1.3, z: est.z + 0.2 }, { cor: '#6c6a66', raio: 0.3, dur: 1 });
            break;
          case 'pedido': fx.orbitas(() => quem.pos, { cor: '#ffcf7a', n: 3, raio: 0.55, altura: 1.9, dur: 1.6 }); break;
          case 'pensando': fx.orbitas(() => quem.pos, { cor: '#a9c1ff', n: 2, raio: 0.7, altura: 2.1, dur: 2.2, voltas: 1 }); break;
          case 'lendo': fx.brilho(tela, { cor: '#f2e2b0', raio: 0.35, dur: 0.6 }); break;
          case 'buscando': fx.brilho(tela, { cor: '#f2e2b0', raio: 0.25, dur: 0.5 }); fx.brilho({ ...tela, x: tela.x + 0.35 }, { cor: '#f2e2b0', raio: 0.2, dur: 0.7 }); break;
          case 'editando': fx.estilhacos(mesa, { cor: '#ffb347', n: 4, forca: 1, tamanho: 0.04, dur: 0.7 }); break;
          case 'terminal': fx.brilho({ ...mesa, y: 1.1 }, { cor: '#ff6a2a', raio: 0.3, dur: 0.5 }); fx.estilhacos(mesa, { cor: '#ff6a2a', n: 3, forca: 0.8, tamanho: 0.035, dur: 0.6 }); break;
          case 'web': fx.projetil(mesa, { x: est.x + 2.5, y: 4, z: est.z - 3.5 }, { cor: '#bfe3ff', raio: 0.06, arco: 1, dur: 0.8 }); break;
          case 'agente': fx.orbitas(() => quem.pos, { cor: '#9be37a', n: 4, raio: 0.8, altura: 1.2, dur: 1.8 }); fx.coluna(quem.pos, { cor: '#9be37a', altura: 3, raio: 0.3, dur: 0.9 }); break;
          case 'teste': {
            const ok = ev.ok !== false, cor = ok ? '#5fe08a' : '#ff5d4d';
            fx.anel(est, { cor, ate: 2.4 }); fx.glifo({ ...mesa, y: 2.5 }, ok ? 'passou' : 'falhou', { cor });
            if (ok) fx.brilho(tela, { cor, raio: 0.6, dur: 0.8 });
            else { fx.estilhacos({ ...mesa, y: 1.8 }, { cor: '#6b6660', n: 8, forca: 1.2, tamanho: 0.08 }); quem.tocar?.('Hit_A'); }
            break;
          }
          case 'commit': commit(quem, ev.commit || {}, mesa, est); break;
          case 'push':
            fx.projetil(mesa, FAROL, { cor: '#ffd27a', raio: 0.12, arco: 7, dur: 1.4, aoChegar: (p) => { fx.brilho(p, { cor: '#ffd27a', raio: 1.6, dur: 0.9 }); fx.anel({ x: p.x, z: p.z }, { cor: '#ffd27a', ate: 2.6, y: 0.75 }); acender[0] = Math.max(acender[0], 0.6); } });
            break;
          case 'pr':
            fx.feixe(mesa, { x: DEST.estrado.x, y: 1.4, z: DEST.estrado.z }, { cor: COR.ouro, dur: 0.9 });
            fx.depois(0.4, () => { fx.anel(DEST.estrado, { cor: COR.ouro, ate: 3, y: 0.1 }); fx.glifo({ x: P.x, y: 2.6, z: P.z }, 'conselho', { cor: COR.ouro }); });
            break;
          case 'ocioso': fx.brilho({ x: quem.pos.x, y: 2.2, z: quem.pos.z }, { cor: '#8a8784', raio: 0.3, dur: 1 }); break;
          case 'tarefa_concluida':
            fx.coluna(quem.pos, { cor: COR.ouro, altura: 6 }); fx.estilhacos({ x: quem.pos.x, y: 1.4, z: quem.pos.z }, { cor: COR.ouro, n: 10, forca: 2.2 }); quem.tocar?.('Cheering');
            break;
          case 'tarefa_bloqueada':
            fx.anel(quem.pos, { cor: '#ff5d4d', ate: 1.8 }); fx.estilhacos({ x: quem.pos.x, y: 3, z: quem.pos.z }, { cor: '#77736c', n: 7, forca: 0.6, tamanho: 0.12 }); fx.glifo({ x: quem.pos.x, y: 2.5, z: quem.pos.z }, 'travou', { cor: '#ff5d4d' });
            break;
          case 'reuniao': {
            let perto = planta.reunioes[0], dm = Infinity;
            for (const m of planta.reunioes) { const dd = (m.x - quem.pos.x) ** 2 + (m.z - quem.pos.z) ** 2; if (dd < dm) { dm = dd; perto = m; } }
            fx.anel(quem.pos, { cor: '#ffcf7a', ate: 1.6 }); fx.brilho({ x: perto.x, y: 1.3, z: perto.z }, { cor: COR.ouro, raio: 0.8, dur: 1.2 });
            break;
          }
          default: break; // evento desconhecido: ignora
        }
      },

      objetivo(o) {
        progresso = Math.max(0, Math.min(1, o?.progresso || 0));
        const novas = Math.min(NF, Math.floor(progresso * NF + 1e-6));
        if (conhecido && novas > acesas) {
          for (let i = acesas; i < novas; i++) { acender[i] = 1.5; const f = FAROIS[i]; fx.depois((i - acesas) * 0.6, () => { fx.coluna({ x: f.x, y: f.y, z: f.z }, { cor: '#ffb347', altura: 6, raio: 0.6 }); fx.brilho(f, { cor: '#ffd27a', raio: 2.5, dur: 1.2 }); }); }
        }
        acesas = novas; conhecido = !!o;
        const pct = `${Math.round(progresso * 100)}%`, sub = `${acesas} de ${NF} fogueiras`;
        if (!o) titulo.escrever('', '');
        else if (o.titulo) titulo.escrever(o.titulo, `${pct} · ${sub}`);
        else titulo.escrever(pct, sub);
      },

      descartar() {
        fx.descartar(); faiscas.descartar(); poeira.descartar(); neve.descartar();
        for (const x of extras) x.dispose ? x.dispose() : x.descartar?.();
        BOX.dispose(); CIL.dispose(); CONE.dispose();
        descartarGrupo(g);
      },
    };

    // ---------- o commit: preparo na bancada → travessia → resposta do lugar de destino ----------
    function commit(quem, c, mesa, est) {
      const tipo = COMMIT[c.tipo] ? c.tipo : 'feat', cor = COMMIT[tipo];
      const peso = { p: 1, m: 1.5, g: 2.2 }[c.tamanho] || 1;
      const raio = 0.11 * peso;
      const chegou = (p, n = 10) => { fx.estilhacos(p, { cor, n: Math.round(n * peso), forca: 2.4 + peso }); fx.pulsoLuz(p, { cor, forca: 24 * peso, alcance: 9 + 3 * peso }); };
      fx.roteiro([
        // 1) preparo: a peça toma forma na bancada, com a cor do tipo
        [0, () => {
          fx.brilho(mesa, { cor, raio: 0.45 * peso, dur: 0.8 });
          fx.estilhacos(mesa, { cor, n: 3 + 3 * peso, forca: 1.4, tamanho: 0.05, sobe: 0.8 });
          fx.orbitas(() => mesa, { cor, n: 2 + Math.round(peso), raio: 0.5, altura: 0.25, dur: 1.0 });
          fx.glifo({ ...mesa, y: 2.5 }, PALAVRA[tipo], { cor });
        }],
        // 2) travessia e 3) resposta, conforme o destino de cada tipo
        [0.8, () => {
          switch (tipo) {
            case 'feat': // peça nova: arco alto até a forja, que se inflama e manda uma centelha à primeira fogueira
              fx.projetil(mesa, DEST.forja, { cor, raio, arco: 6, dur: 1.2, aoChegar: (p) => {
                brasaForja = Math.min(2, brasaForja + 0.7 * peso); chegou(p, 12);
                fx.coluna({ x: -24.2, y: 4.5, z: FZ }, { cor, altura: 5 + 3 * peso, raio: 0.9, dur: 1.3 });
                fx.depois(0.35, () => fx.projetil({ x: -22.8, y: 3, z: FZ }, FAROL, { cor, raio: 0.08, arco: 9, dur: 1.0, aoChegar: (q) => { fx.brilho(q, { cor, raio: 1.4, dur: 0.7 }); acender[0] = Math.max(acender[0], 0.5); } }));
              } });
              break;
            case 'refactor': // reforja: vai à forja e volta para a bancada com outra forma
              fx.projetil(mesa, DEST.forja, { cor, raio, arco: 4, dur: 0.9, aoChegar: (p) => {
                brasaForja = Math.min(2, brasaForja + 0.5 * peso); chegou(p, 8);
                fx.depois(0.3, () => fx.projetil(p, mesa, { cor: '#ffd0a8', raio: raio * 0.9, arco: 3, dur: 0.8, aoChegar: (q) => { fx.anel(est, { cor, ate: 2.2 * peso }); fx.brilho(q, { cor, raio: 0.7, dur: 0.6 }); } }));
              } });
              break;
            case 'fix': // reparo: arco baixo até a tina; a peça é temperada e sobe vapor
              fx.projetil(mesa, DEST.tina, { cor, raio, arco: 2.5, dur: 1.0, aoChegar: (p) => {
                fx.anel({ x: p.x, z: p.z }, { cor, ate: 1.6 * peso, y: 0.65 });
                for (let k = 0; k < 3; k++) fx.depois(k * 0.18, () => fx.brilho({ x: p.x, y: 1.0 + k * 0.6, z: p.z }, { cor: '#e6f6ff', raio: 0.5 + k * 0.25 * peso, dur: 1.1 }));
                fx.estilhacos({ x: p.x, y: 0.8, z: p.z }, { cor: '#dff7ef', n: Math.round(8 * peso), forca: 0.7, gravidade: 1.2, sobe: 1.3, dur: 1.4, tamanho: 0.07 });
                fx.pulsoLuz(p, { cor, forca: 14 * peso });
              } });
              break;
            case 'perf': // afiar: risco reto e rápido até o rebolo, que dispara e cospe faíscas azuis
              fx.feixe(mesa, DEST.rebolo, { cor, largura: 0.04 * peso, dur: 0.5 });
              fx.projetil(mesa, DEST.rebolo, { cor, raio: raio * 0.7, arco: 0.4, dur: 0.45, aoChegar: (p) => {
                giroRebolo = 1;
                for (let k = 0; k < 3; k++) fx.depois(k * 0.25, () => fx.estilhacos(p, { cor, n: Math.round(8 * peso), forca: 4.5, tamanho: 0.045, sobe: 0.5, dur: 0.7 }));
                fx.pulsoLuz(p, { cor, forca: 18 * peso, dur: 1.2 });
              } });
              break;
            case 'test': // prova: a peça bate na mesa-mapa como num sino; três anéis respondem
              fx.projetil(mesa, DEST.mapa, { cor, raio, arco: 3.5, dur: 1.1, aoChegar: (p) => {
                for (let k = 0; k < 3; k++) fx.depois(k * 0.22, () => fx.anel({ x: p.x, z: p.z }, { cor, ate: (1.6 + k) * peso, y: 1.15 }));
                fx.pulsoLuz(p, { cor, forca: 18 * peso }); fx.glifo({ x: p.x, y: 2.4, z: p.z }, '✓', { cor });
              } });
              break;
            case 'docs': // crônica: um pergaminho flutua devagar até o mapa, que se ilumina e registra a rota
              fx.projetil(mesa, DEST.mapa, { cor, raio: raio * 0.8, arco: 2, dur: 1.5, aoChegar: (p) => {
                mapaClarao = 1; fx.brilho(p, { cor, raio: 1.8 * peso, dur: 1.2, opacidade: 0.6 });
                fx.estilhacos({ x: p.x, y: 1.4, z: p.z }, { cor, n: Math.round(6 * peso), forca: 1, tamanho: 0.08, gravidade: 3, dur: 1.2 });
              } });
              break;
            case 'chore': // manutenção: a cinza é varrida até a lareira, que reaviva
            default:
              fx.projetil(mesa, DEST.lareira, { cor, raio: raio * 0.9, arco: 2, dur: 0.9, aoChegar: (p) => {
                brasaLareira = Math.min(1.5, brasaLareira + 0.5 * peso);
                fx.estilhacos({ x: p.x, y: 0.6, z: p.z }, { cor: '#ffb070', n: Math.round(8 * peso), forca: 1.2, sobe: 1.4 });
                fx.brilho({ x: p.x, y: 1.6, z: p.z }, { cor: '#8d8780', raio: 0.7 * peso, dur: 1.3, opacidade: 0.5 });
                fx.anel({ x: p.x, z: p.z }, { cor, ate: 1.8 * peso });
              } });
              break;
          }
        }],
        [2.6, () => quem.tocar?.('Cheering')],
      ]);
    }
  },
};
