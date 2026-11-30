// Posto Orbital: uma base avançada em órbita de um planeta. O convés é o piso da planta; atrás e à esquerda
// crescem módulos, antenas e painéis solares. Drones coletores levam cada commit das estações ao reator,
// e o anel orbital em construção (o monumento do objetivo) ganha segmentos conforme o progresso.
// Estudo e tabela de eventos: docs/mundos/estudos/posto-orbital.md. Contrato: docs/mundos/CONTRATO.md.
import { fosco, aceso, puro, translucido, caixa, cilindro, esfera, cristal, disco, em, grupo, muitos, placa, semente, Particulas, Efeitos, descartarGrupo, THREE } from './kit.js';

const COR = {
  espaco: '#070b18', chao: '#5a6371', placaA: '#7d8796', placaB: '#768090', casco: '#aab3bf', cascoEsc: '#465060', cascoMedio: '#6e7887',
  ambar: '#f2a33a', ciano: '#56e3ff', verde: '#4dffa0', vermelho: '#ff4a3d', violeta: '#b98cff', painel: '#1d3358', quente: '#ffb46a',
};
// Uma cor e uma forma de carga por tipo de commit (o estudo explica o significado de cada uma).
const COMMIT = { feat: '#4de8ff', fix: '#5dff9a', refactor: '#ff9a3c', perf: '#ffe14d', test: '#8c8dff', docs: '#f4e7c6', chore: '#a9b2bd' };
const CLIPE = { feat: 'Cheering', fix: 'Hammer', refactor: 'Saw', perf: 'Throw', test: 'Interact', docs: 'Use_Item', chore: 'Dig' };
const PESO = { p: 1, m: 1.5, g: 2.2 };

export default {
  id: 'posto-orbital',
  nome: 'Posto Orbital',
  resumo: 'Uma base avançada em órbita: módulos, drones e o reator que o time alimenta.',
  ambiente: {
    ceu: COR.espaco,
    nevoa: { cor: COR.espaco, perto: 110, longe: 330 },
    sol: { cor: '#f4f1ff', forca: 1.75, pos: [-24, 46, 22] },
    hemisferio: { ceu: '#b6ccff', chao: '#40405a', forca: 1.25 },
    preenchimento: { cor: '#5cc8ff', forca: 0.45 },
    exposicao: 1.12,
  },

  criar({ planta, reduzido }) {
    const g = grupo();
    const fx = new Efeitos(g, { reduzido });
    const r = semente(42);
    const descartaveis = []; // geometrias e materiais fora do grupo (estações, drones de evento)
    const M = {
      chao: fosco(COR.chao), casco: fosco(COR.casco), cascoEsc: fosco(COR.cascoEsc), cascoMedio: fosco(COR.cascoMedio),
      branco: fosco('#ffffff'), ambar: aceso(COR.ambar, 1.3), ciano: aceso(COR.ciano, 1.6), cianoFraco: aceso(COR.ciano, 0.7),
      janela: aceso('#ffffff', 1.1), tampo: fosco('#3b4452'), assento: fosco('#2f5d7c'), encosto: fosco('#284e69'),
      vidro: translucido('#7fe6ff', 0.28, { depthWrite: false }), painel: fosco(COR.painel, { roughness: 0.35, metalness: 0.5 }),
    };
    descartaveis.push(...Object.values(M));
    const tirar = (m) => { m.castShadow = false; return m; };

    // ================= convés (o piso da planta) =================
    const deck = em(caixa(48.4, 0.5, 34.4, M.chao), 0, -0.26, 0); deck.castShadow = false; g.add(deck);
    g.add(em(tirar(caixa(46, 1.6, 32, M.cascoEsc)), 0, -1.3, 0));
    const placas = [];
    for (let cx = 0; cx < 12; cx++) for (let cz = 0; cz < 8; cz++) {
      placas.push({ x: -23 + (cx + 0.5) * (46 / 12), y: 0, z: -16 + (cz + 0.5) * 4, sx: 46 / 12 - 0.1, sy: 1, sz: 3.9, cor: (cx + cz) % 2 ? COR.placaA : COR.placaB });
    }
    const mPlacas = muitos(new THREE.BoxGeometry(1, 0.02, 1), M.branco, placas); mPlacas.castShadow = false; g.add(mPlacas);
    // faixa de segurança zebrada em volta do convés
    const zebra = [];
    const borda = (x0, z0, x1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.7); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; zebra.push({ x: x0 + (x1 - x0) * k, y: 0.005, z: z0 + (z1 - z0) * k, ry: Math.PI / 4, sx: 0.32, sz: 0.9, cor: i % 2 ? '#2a2f38' : COR.ambar }); } };
    borda(-23.6, 16.6, 23.6, 16.6); borda(-23.6, -16.6, 23.6, -16.6); borda(23.6, -16.6, 23.6, 16.6); borda(-23.6, -16.6, -23.6, 16.6);
    const mZebra = muitos(new THREE.BoxGeometry(1, 0.012, 1), M.branco, zebra); mZebra.castShadow = false; g.add(mZebra);
    // corredor: duas linhas de luz no chão e setas de rota
    const corredor = aceso(COR.ciano, 0.8); descartaveis.push(corredor);
    for (const z of [4.2, 5.8]) g.add(em(tirar(caixa(46, 0.02, 0.08, corredor)), 0, 0.012, z));
    const setas = [];
    for (let x = -21; x <= 21; x += 3) setas.push({ x, y: 0.012, z: 5, ry: Math.PI / 4, sx: 0.5, sz: 0.12 }, { x: x + 0.25, y: 0.012, z: 5, ry: -Math.PI / 4, sx: 0.5, sz: 0.12 });
    const mSetas = muitos(new THREE.BoxGeometry(1, 0.01, 1), corredor, setas); mSetas.castShadow = false; g.add(mSetas);
    // marcações de pouso e de elevador de carga no chão (planas, ninguém tropeça)
    const marca = aceso(COR.ambar, 0.5); descartaveis.push(marca);
    for (const [x, z, ra] of [[1.5, 11.8, 2.6], [1.5, 11.8, 1.9]]) { const m = em(new THREE.Mesh(new THREE.RingGeometry(ra - 0.08, ra, 40), marca), x, 0.014, z); m.rotation.x = -Math.PI / 2; g.add(m); }
    g.add(em(tirar(caixa(2.2, 0.01, 0.12, marca)), 1.5, 0.014, 11.8), em(tirar(caixa(0.12, 0.01, 2.2, marca)), 1.5, 0.014, 11.8));
    for (const [x, z] of [[-3, -2.2], [-0.6, -2.2], [-3, 0.2], [-0.6, 0.2]]) { g.add(em(tirar(caixa(0.7, 0.01, 0.1, marca)), x + (x < -1 ? 0.3 : -0.3), 0.014, z), em(tirar(caixa(0.1, 0.01, 0.7, marca)), x, 0.014, z + (z < -1 ? 0.3 : -0.3))); }
    // guarda-corpo baixo (frente e direita: abaixo de 1,2) com luzes âmbar
    const postes = [], luzesBorda = [];
    const guarda = (x0, z0, x1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 2.4); for (let i = 0; i <= n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k; postes.push({ x, y: 0.35, z, sx: 0.12, sy: 0.7, sz: 0.12 }); luzesBorda.push({ x, y: 0.74, z, s: 0.09 }); } };
    guarda(-24, 17.1, 24, 17.1); guarda(24, -17.1, 24, 17.1); guarda(-24, -17.1, 24, -17.1); guarda(-24, -17.1, -24, 17.1);
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), M.cascoMedio, postes));
    const mLuzBorda = muitos(new THREE.OctahedronGeometry(1, 0), M.ambar, luzesBorda); mLuzBorda.castShadow = false; g.add(mLuzBorda);
    const corrimao = [[0, 17.1, 48, 0.08], [0, -17.1, 48, 0.08]].map(([x, z, l, e]) => em(tirar(caixa(l, 0.07, e, M.cascoMedio)), x, 0.66, z));
    corrimao.push(em(tirar(caixa(0.08, 0.07, 34.2, M.cascoMedio)), 24, 0.66, 0), em(tirar(caixa(0.08, 0.07, 34.2, M.cascoMedio)), -24, 0.66, 0));
    g.add(...corrimao);
    // quilha embaixo do convés: mostra que a base flutua
    const quilha = [];
    for (let i = 0; i < 26; i++) quilha.push({ x: -20 + r() * 40, y: -3 - r() * 3, z: -13 + r() * 26, sx: 1 + r() * 3, sy: 2 + r() * 5, sz: 1 + r() * 3, cor: r() > 0.5 ? COR.cascoEsc : COR.cascoMedio });
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), M.branco, quilha));

    // ================= cenário: fundo (z < -16) e esquerda (x < -23) =================
    const blocos = [], cilindros = [], tanques = [], janelas = [], trelica = [], solares = [];
    const piscaA = [], piscaB = [], piscaC = [];
    const modulo = (x, y, z, l, a, p, cor = COR.casco) => {
      blocos.push({ x, y, z, sx: l, sy: a, sz: p, cor });
      const nj = Math.floor(l / 1.1);
      for (let i = 0; i < nj; i++) if (r() > 0.3) janelas.push({ x: x - l / 2 + 0.55 + i * 1.1, y: y + a * 0.15, z: z + p / 2 + 0.01, sx: 0.5, sy: 0.22, sz: 0.04, cor: r() > 0.25 ? '#bfefff' : '#ffd59a' });
      const nk = Math.floor(p / 1.1);
      for (let i = 0; i < nk; i++) if (r() > 0.35) janelas.push({ x: x + l / 2 + 0.01, y: y + a * 0.15, z: z - p / 2 + 0.55 + i * 1.1, sx: 0.04, sy: 0.22, sz: 0.5, cor: r() > 0.25 ? '#bfefff' : '#ffd59a' });
    };
    const antena = (x, z, base, alto, fase) => { trelica.push({ x, y: base + alto / 2, z, sx: 0.14, sy: alto, sz: 0.14 }); (fase === 0 ? piscaA : fase === 1 ? piscaB : piscaC).push({ x, y: base + alto + 0.12, z, s: 0.2 }); };
    // espinha estrutural do fundo
    trelica.push({ x: -8, y: -0.9, z: -19, sx: 74, sy: 0.4, sz: 0.4 });
    for (let x = -44; x <= 28; x += 3) trelica.push({ x, y: -1.6, z: -19, sx: 0.12, sy: 1.3, sz: 0.12, rz: (x / 3) % 2 ? 0.6 : -0.6 });
    // módulos do fundo à esquerda do reator
    modulo(-38, 3, -24, 7, 5, 4.5); modulo(-30, 4.5, -21.5, 5, 8, 3.6, '#9aa4b1'); modulo(-22, 2.6, -22.5, 6.5, 4.2, 4); modulo(-14.5, 4, -24, 4.5, 7, 3.4, '#b6bec9');
    modulo(-8, 2.2, -21.5, 5, 3.4, 3); modulo(-12, 6.6, -25.5, 3.4, 4, 3.4, '#8d97a5'); modulo(-26, 8.6, -25.5, 3.8, 3, 3.2, '#c3cad3');
    cilindros.push({ x: -18, y: 3, z: -21.2, s: 1, sx: 1.6, sy: 6, sz: 1.6, cor: '#c9d0d8' }, { x: -34, y: 7.5, z: -26, sx: 2.2, sy: 7, sz: 2.2, cor: '#8e98a6' });
    // à direita do reator: módulos baixos e a asa de painéis solares
    modulo(15, 1.6, -21, 5, 3.2, 3.2); modulo(21, 2.4, -23, 4, 4.8, 3.6, '#9aa4b1'); modulo(27.5, 1.3, -20.5, 4, 2.6, 3);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) solares.push({ x: 30 + i * 3.7, y: 5 + j * 0.05, z: -25 - j * 3.1 + i * 0.4, sx: 3.5, sy: 0.08, sz: 2.9, rx: 0.55 });
    trelica.push({ x: 35.5, y: 4.9, z: -27, sx: 15, sy: 0.18, sz: 0.18 }, { x: 24, y: 4, z: -25, sx: 0.2, sy: 3, sz: 0.2 });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) solares.push({ x: -44 - i * 3.7, y: 9 + j * 0.05, z: -18 - j * 3.1, sx: 3.5, sy: 0.08, sz: 2.9, rx: 0.5 });
    trelica.push({ x: -49, y: 8.9, z: -21, sx: 16, sy: 0.18, sz: 0.18 });
    // lado esquerdo: hangar, tanques, radiadores, guindaste
    modulo(-30, 3, -7, 7, 6, 10, '#a2acb8'); modulo(-29, 1.4, 6, 5, 2.8, 5, '#8d97a5');
    blocos.push({ x: -26.45, y: 2.4, z: -7, sx: 0.06, sy: 3.6, sz: 7.4, cor: '#2a2420' }); for (let i = 0; i < 6; i++) janelas.push({ x: -26.4, y: 0.6 + i * 0.6, z: -7, sx: 0.06, sy: 0.06, sz: 7, cor: '#ffb85c' }); // boca do hangar com faixas de luz
    for (const [x, z, s] of [[-28, 10.5, 1.9], [-28, 14.3, 1.6], [-31.5, 12.4, 2.3]]) tanques.push({ x, y: s + 0.2, z, s, cor: r() > 0.5 ? '#d4d9df' : '#b9c1cb' });
    for (let i = 0; i < 6; i++) trelica.push({ x: -33.5, y: 4.5, z: -1 - i * 1.1, sx: 0.08, sy: 6, sz: 0.9, cor: '#c8ccd2' });
    trelica.push({ x: -26.8, y: 6.5, z: 1.5, sx: 0.3, sy: 13, sz: 0.3 }, { x: -24.5, y: 12.7, z: 1.5, sx: 5, sy: 0.3, sz: 0.3 }, { x: -22.4, y: 11.2, z: 1.5, sx: 0.06, sy: 3, sz: 0.06 });
    piscaC.push({ x: -26.8, y: 13.2, z: 1.5, s: 0.22 });
    // torre de comunicação no canto do fundo (destino de docs e PR)
    const ANTENA = new THREE.Vector3(-31, 12.4, -19.5);
    cilindros.push({ x: -31, y: 5.5, z: -19.5, sx: 0.9, sy: 11, sz: 0.9, cor: '#b0b8c2' });
    const prato = em(cilindro(2.4, 0.4, 0.8, M.casco, 12), ANTENA.x, ANTENA.y - 0.6, ANTENA.z); prato.rotation.set(-0.6, 0.7, 0, 'YXZ'); g.add(prato);
    antena(-31, -19.5, 13, 1.4, 0);
    antena(-30, -21.5, 8.5, 2.6, 1); antena(-14.5, -24, 7.5, 3, 0); antena(-38, -24, 5.5, 2.2, 2); antena(21, -23, 4.8, 2.5, 1); antena(-26, -25.5, 10.1, 2, 2); antena(15, -21, 3.2, 1.6, 0);
    antena(-30, -5, 6, 1.6, 1); antena(-30, -9.5, 6, 2.4, 2);
    const caixaGeo = new THREE.BoxGeometry(1, 1, 1);
    g.add(muitos(caixaGeo, M.branco, blocos));
    g.add(muitos(new THREE.CylinderGeometry(1, 1, 1, 10), M.branco, cilindros));
    g.add(muitos(new THREE.IcosahedronGeometry(1, 1), M.branco, tanques));
    g.add(muitos(caixaGeo, M.cascoEsc, trelica));
    g.add(tirar(muitos(caixaGeo, M.painel, solares)));
    g.add(tirar(muitos(caixaGeo, M.janela, janelas)));
    // nave de carga atracada no hangar (silhueta original: cunha com dois motores)
    const nave = grupo(em(tirar(caixa(3.2, 0.9, 1.8, M.casco)), 0, 0, 0), em(tirar(caixa(1.4, 0.5, 3.4, M.cascoMedio)), -0.6, -0.1, 0), em(tirar(cristal(0.5, 1.6, M.cianoFraco)), 1.75, 0, 0));
    nave.children[2].rotation.z = Math.PI / 2;
    em(nave, -31, 7.2, -7); g.add(nave);
    // luzes de sinalização: três grupos que piscam em fases diferentes
    const mPisca = [[piscaA, COR.vermelho], [piscaB, COR.verde], [piscaC, '#fff4d6']].map(([itens, cor]) => { const m = aceso(cor, 2.4); descartaveis.push(m); const im = tirar(muitos(new THREE.OctahedronGeometry(1, 0), m, itens)); g.add(im); return im; });

    // ================= o planeta, as estrelas e a nebulosa =================
    const D = new THREE.Vector3(-1, -1, -1).normalize(), DIR = new THREE.Vector3(Math.SQRT1_2, 0, -Math.SQRT1_2), CIMA = new THREE.Vector3().crossVectors(DIR, D);
    const naTela = (dx, dy, prof) => new THREE.Vector3().addScaledVector(DIR, dx).addScaledVector(CIMA, dy).addScaledVector(D, prof);
    const geoPlaneta = new THREE.IcosahedronGeometry(58, 9);
    {
      const pos = geoPlaneta.attributes.position, cores = new Float32Array(pos.count * 3), c = new THREE.Color(), v = new THREE.Vector3();
      const ruido = (x, y, z) => Math.sin(x * 3.1 + 1.3) * Math.cos(y * 2.7 - 0.4) + Math.sin(z * 3.7 + x * 1.9) * 0.7 + Math.sin(y * 6.1 + z * 4.3) * 0.35 + Math.cos(x * 8.3 - y * 5.1) * 0.18;
      for (let f = 0; f < pos.count; f += 3) {
        v.set(0, 0, 0); for (let k = 0; k < 3; k++) v.add(new THREE.Vector3().fromBufferAttribute(pos, f + k));
        v.normalize();
        const n = ruido(v.x, v.y, v.z), polo = Math.abs(v.y);
        if (polo > 0.86 + Math.sin(v.x * 9) * 0.04) c.set('#e8f2f8');
        else if (n > 0.72) c.set(n > 1.15 ? '#9b7a4e' : '#c49a5e');
        else if (n > 0.52) c.set('#5f8c62');
        else if (n > 0.2) c.set('#2d7fa0');
        else c.set(n > -0.4 ? '#1f5f86' : '#184a72');
        if (Math.sin(v.x * 13 + v.z * 7) * Math.cos(v.y * 11) > 0.62) c.lerp(new THREE.Color('#f4f8ff'), 0.75); // nuvens
        for (let k = 0; k < 3; k++) c.toArray(cores, (f + k) * 3);
      }
      geoPlaneta.setAttribute('color', new THREE.BufferAttribute(cores, 3));
    }
    const planeta = new THREE.Mesh(geoPlaneta, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9, fog: false }));
    const atmosfera = new THREE.Mesh(new THREE.IcosahedronGeometry(61.5, 4), new THREE.MeshBasicMaterial({ color: '#4fb8ff', transparent: true, opacity: 0.22, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    const eixo = grupo(planeta); eixo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), CIMA.clone().addScaledVector(DIR, 0.35).normalize());
    const sistema = grupo(eixo, atmosfera); sistema.position.copy(naTela(-31, -38, 260)); g.add(sistema);
    const lua = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 1), new THREE.MeshStandardMaterial({ color: '#b3aab8', flatShading: true, fog: false }));
    lua.position.copy(naTela(27, -14, 200)); g.add(lua);
    // estrelas fixas no céu do enquadramento (mais algumas em volta para quem gira a câmera)
    const nEst = 640, pe = new Float32Array(nEst * 3), ce = new Float32Array(nEst * 3), cc = new THREE.Color();
    for (let i = 0; i < nEst; i++) {
      const p = i < 520 ? naTela(-55 + r() * 110, -40 + r() * 80, 330 + r() * 150) : new THREE.Vector3().setFromSphericalCoords(420, 1.2 + r() * 1.3, r() * Math.PI * 2);
      p.toArray(pe, i * 3); cc.set(['#ffffff', '#cfe0ff', '#ffe6c4', '#bfe8ff'][i % 4]).multiplyScalar(0.55 + r() * 0.45); cc.toArray(ce, i * 3);
    }
    const geoEst = new THREE.BufferGeometry(); geoEst.setAttribute('position', new THREE.BufferAttribute(pe, 3)); geoEst.setAttribute('color', new THREE.BufferAttribute(ce, 3));
    const estrelas = new THREE.Points(geoEst, new THREE.PointsMaterial({ size: 2, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, depthWrite: false }));
    estrelas.frustumCulled = false; g.add(estrelas);
    const nebulosas = [[18, 10, '#3a2a6e', 26], [-6, 22, '#16406a', 20], [30, -4, '#4a2050', 16]].map(([dx, dy, cor, raio]) => {
      const geo = new THREE.CircleGeometry(raio, 28), n = geo.attributes.position.count, cols = new Float32Array(n * 3), cn = new THREE.Color(cor);
      for (let i = 0; i < n; i++) (i === 0 ? cn : new THREE.Color(0, 0, 0)).toArray(cols, i * 3);
      geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      m.position.copy(naTela(dx, dy, 470)); m.lookAt(m.position.clone().sub(D)); g.add(m); return m;
    });
    void nebulosas;

    // ================= o reator e o anel orbital (monumento do objetivo) =================
    const RX = 5.5, RZ = -20.8, RY = 6.4, RAIO = 4.3, NSEG = 24;
    const NUCLEO = new THREE.Vector3(RX, RY, RZ);
    g.add(em(tirar(cilindro(3.2, 3.6, 0.6, M.cascoMedio, 8)), RX, -0.3, RZ));
    g.add(em(tirar(caixa(2.4, 0.3, 4.4, M.cascoEsc)), RX - 0.4, -0.15, -17.6)); // passarela do convés até o reator
    g.add(em(cilindro(1.3, 2, 2.4, M.casco, 8), RX, 1.2, RZ), em(cilindro(0.7, 1.1, 0.6, M.cascoEsc, 8), RX, 2.7, RZ));
    g.add(em(tirar(cilindro(2.4, 3.2, 6, M.cascoEsc, 8)), RX, -3.6, RZ)); // pilar que desce do reator
    const coluna = em(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, RY - 3, 8, 1, true), puro(COR.ciano, { transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false })), RX, 3 + (RY - 3) / 2, RZ);
    g.add(coluna);
    const nucleo = em(new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 0), aceso(COR.ciano, 2.2)), RX, RY, RZ); g.add(nucleo);
    const casca = em(new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 0), new THREE.MeshBasicMaterial({ color: '#9ff3ff', wireframe: true, transparent: true, opacity: 0.5, fog: false })), RX, RY, RZ); g.add(casca);
    const luzReator = new THREE.PointLight(COR.ciano, 30, 16, 1.6); luzReator.position.copy(NUCLEO); g.add(luzReator);
    // anel: plano virado para a câmera (giro de 45° e leve inclinação para cima)
    const anel = grupo(); anel.position.copy(NUCLEO); anel.rotation.set(-0.42, Math.PI / 4, 0, 'YXZ'); g.add(anel);
    anel.add(new THREE.Mesh(new THREE.TorusGeometry(RAIO, 0.07, 4, 64), puro('#8091a8')));
    const segItens = [];
    for (let i = 0; i < NSEG; i++) { const a = Math.PI / 2 - (i + 0.5) / NSEG * Math.PI * 2; segItens.push({ x: Math.cos(a) * RAIO, y: Math.sin(a) * RAIO, rz: a, sx: 0.42, sy: (Math.PI * 2 * RAIO / NSEG) * 0.82, sz: 0.5 }); }
    const segMat = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
    const segmentos = muitos(caixaGeo, segMat, segItens); segmentos.castShadow = false; anel.add(segmentos);
    for (const a of [0.3, Math.PI - 0.3, Math.PI * 1.5]) anel.add(em(tirar(caixa(0.12, RAIO - 1.4, 0.12, M.cascoMedio)), Math.cos(a) * (RAIO / 2 + 0.6), Math.sin(a) * (RAIO / 2 + 0.6), 0, 0)).children.at(-1).rotation.z = a - Math.PI / 2;
    const segPos = (i) => { const it = segItens[Math.min(NSEG - 1, Math.max(0, i))]; return anel.localToWorld(new THREE.Vector3(it.x, it.y, 0)); };
    const construtor = grupo(); g.add(construtor);
    const titulo = placa(8, 1.7, { cor: '#e8f7ff' });
    g.add(em(titulo.malha, RX, RY + RAIO + 1.6, RZ, Math.PI / 4));
    let progresso = 0, completos = -1, temObjetivo = false, impulso = 0, giro = 0;
    const corSeg = new THREE.Color();
    const pintarAnel = (destaque = -1) => {
      for (let i = 0; i < NSEG; i++) {
        corSeg.set(i < completos ? (i === destaque ? '#ffffff' : COR.ciano) : i === completos && progresso < 1 ? '#5f8fa8' : '#3a4558');
        segmentos.setColorAt(i, corSeg);
      }
      segmentos.instanceColor.needsUpdate = true;
    };

    // ================= palco, mesas de reunião e descanso =================
    const P = planta.palco;
    g.add(em(tirar(cilindro(2.3, 2.4, 0.06, M.cascoMedio, 6)), P.x, 0.03, P.z));
    g.add(em(tirar(cilindro(2.42, 2.42, 0.03, M.cianoFraco, 6)), P.x, 0.02, P.z));
    g.add(em(caixa(4.4, 0.18, 0.3, M.cascoEsc), P.x, 2.6, -8.7), em(caixa(0.18, 2.6, 0.3, M.cascoEsc), P.x - 2.1, 1.3, -8.7), em(caixa(0.18, 2.6, 0.3, M.cascoEsc), P.x + 2.1, 1.3, -8.7));
    const mapaHolo = em(new THREE.Mesh(new THREE.PlaneGeometry(4, 2), M.vidro), P.x, 1.5, -8.7); g.add(mapaHolo);
    const pontosMapa = []; for (let i = 0; i < 14; i++) pontosMapa.push({ x: P.x - 1.7 + r() * 3.4, y: 0.7 + r() * 1.6, z: -8.66, s: 0.05 + r() * 0.05 });
    g.add(tirar(muitos(new THREE.OctahedronGeometry(1, 0), M.ciano, pontosMapa)));
    const luzPalco = new THREE.PointLight('#8fdcff', 10, 9, 1.8); luzPalco.position.set(P.x, 2.8, -7.4); g.add(luzPalco);
    const holos = [];
    g.add(muitos(new THREE.CylinderGeometry(0.55, 0.8, 1, 8), M.cascoEsc, planta.reunioes.map((m) => ({ x: m.x, y: 0.45, z: m.z, sy: 0.9 }))));
    g.add(muitos(new THREE.CylinderGeometry(1.05, 1.05, 0.1, 12), M.tampo, planta.reunioes.map((m) => ({ x: m.x, y: 0.95, z: m.z }))));
    g.add(tirar(muitos(new THREE.TorusGeometry(0.95, 0.04, 4, 24), M.ciano, planta.reunioes.map((m) => ({ x: m.x, y: 1.01, z: m.z, rx: Math.PI / 2 })))));
    for (const m of planta.reunioes) { const h = em(new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), M.vidro), m.x, 1.55, m.z); g.add(h); holos.push(h); }
    const d = planta.descanso;
    // conversa: sala com quatro poltronas e um holograma do planeta na mesa baixa
    g.add(em(disco(3.4, fosco('#3e5566'), 6), d.conversa.centro.x, 0.015, d.conversa.centro.z));
    const assentos = [...d.conversa.assentos, ...d.passatempo.assentos];
    g.add(muitos(new THREE.CylinderGeometry(0.4, 0.34, 1, 8), M.assento, assentos.map((a) => ({ x: a.x, y: planta.alturaAssento / 2, z: a.z, sy: planta.alturaAssento }))));
    g.add(em(cilindro(0.8, 0.6, 0.42, M.cascoEsc, 8), d.conversa.centro.x, 0.21, d.conversa.centro.z));
    const mini = em(new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 1), new THREE.MeshStandardMaterial({ color: '#5fb6e0', emissive: '#1d6f9a', emissiveIntensity: 0.8, flatShading: true })), d.conversa.centro.x, 0.85, d.conversa.centro.z); g.add(mini);
    const luzSala = new THREE.PointLight('#7fd8ff', 9, 7, 1.8); luzSala.position.set(d.conversa.centro.x, 1.6, d.conversa.centro.z); g.add(luzSala);
    // passatempo: janela de observação com um joguinho de mineração de asteroides na parede esquerda
    const jogoCanvas = document.createElement('canvas'); jogoCanvas.width = 160; jogoCanvas.height = 96;
    const jogoTex = new THREE.CanvasTexture(jogoCanvas); jogoTex.colorSpace = THREE.SRGBColorSpace; jogoTex.magFilter = THREE.NearestFilter;
    const telaJogo = em(new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.1), new THREE.MeshBasicMaterial({ map: jogoTex, toneMapped: false })), -23.45, 1.9, d.passatempo.olhaPara.z, Math.PI / 2);
    g.add(em(caixa(0.3, 2.7, 4.2, M.cascoEsc), -23.75, 1.9, d.passatempo.olhaPara.z), telaJogo);
    const jg = jogoCanvas.getContext('2d'); let jogoT = 0;
    const pintarJogo = (t) => {
      jg.fillStyle = '#060a18'; jg.fillRect(0, 0, 160, 96);
      for (let i = 0; i < 24; i++) { jg.fillStyle = i % 3 ? '#5a6a90' : '#cfe0ff'; jg.fillRect((i * 37 + t * (8 + i % 4 * 6)) % 160 | 0, (i * 23) % 96, 1, 1); }
      const nx = 30 + Math.sin(t * 0.9) * 14, ny = 48 + Math.sin(t * 1.4) * 22;
      for (let k = 0; k < 4; k++) { const ax = (200 - ((t * 22 + k * 47) % 200)) | 0, ay = (18 + k * 21) | 0; jg.fillStyle = '#8f7a62'; jg.fillRect(ax - 4, ay - 3, 8, 6); }
      jg.fillStyle = COR.ciano; jg.fillRect(nx | 0, ny | 0, 7, 3); jg.fillRect((nx + 2) | 0, (ny - 2) | 0, 3, 7);
      jg.fillStyle = COR.ambar; jg.fillRect((nx + 9 + (t * 60) % 40) | 0, (ny + 1) | 0, 3, 1);
      jg.fillStyle = '#4dffa0'; jg.font = '8px monospace'; jg.fillText(`CARGA ${String((t * 7) | 0).padStart(4, '0')}`, 4, 9);
      jogoTex.needsUpdate = true;
    };
    pintarJogo(0);
    // bebida: balcão de abastecimento com tubos acesos
    const B = d.bebida.balcao;
    g.add(em(caixa(1, 1.05, 3, M.casco), B.x, 0.525, 2.75), em(tirar(caixa(1.04, 0.06, 3.04, M.ambar)), B.x, 1.07, 2.75));
    g.add(em(caixa(0.8, 2.6, 3.4, M.cascoEsc), -22.6, 1.3, 2.75));
    const tubos = aceso(COR.quente, 1.4, { transparent: true, opacity: 0.85 }); descartaveis.push(tubos);
    g.add(tirar(muitos(new THREE.CylinderGeometry(0.16, 0.16, 1, 8), tubos, [0, 1, 2].map((i) => ({ x: -22.15, y: 1.8, z: 1.75 + i, sy: 1.4 })))));
    const luzBar = new THREE.PointLight(COR.quente, 9, 7, 1.8); luzBar.position.set(-21, 2.2, 2.8); g.add(luzBar);
    // duelo: mesa tática com peças que manobram
    const Du = d.duelo, Jo = d.jogo;
    g.add(em(caixa(Du.tamanho.x, 0.86, Du.tamanho.z, M.cascoEsc), Du.centro.x, 0.43, Du.centro.z));
    g.add(em(tirar(caixa(Du.tamanho.x - 0.2, 0.03, Du.tamanho.z - 0.2, aceso('#123a52', 0.9))), Du.centro.x, 0.875, Du.centro.z));
    const pecas = new THREE.InstancedMesh(new THREE.ConeGeometry(0.09, 0.22, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), 12);
    for (let i = 0; i < 12; i++) pecas.setColorAt(i, new THREE.Color(i < 6 ? COR.ciano : COR.ambar));
    pecas.castShadow = false; g.add(pecas);
    const o3 = new THREE.Object3D();
    // jogo: mesa de disco flutuante
    g.add(em(caixa(Jo.tamanho.x, 0.76, Jo.tamanho.z, M.casco), Jo.centro.x, 0.38, Jo.centro.z));
    g.add(em(tirar(caixa(Jo.tamanho.x - 0.2, 0.03, Jo.tamanho.z - 0.2, fosco('#1c2c44'))), Jo.centro.x, 0.775, Jo.centro.z));
    const disca = em(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 10), aceso(COR.verde, 2)), Jo.centro.x, 0.81, Jo.centro.z); g.add(disca);

    // ================= ambiente vivo: drones em rota, poeira de energia =================
    const GD = { corpo: new THREE.BoxGeometry(0.62, 0.22, 0.42), asa: new THREE.BoxGeometry(0.2, 0.06, 1.25), motor: new THREE.CylinderGeometry(0.1, 0.13, 0.36, 6), olho: new THREE.OctahedronGeometry(0.09, 0) };
    descartaveis.push(...Object.values(GD));
    const olhoMat = aceso(COR.ambar, 2.4); descartaveis.push(olhoMat);
    const fazerDrone = (escala = 1) => {
      const dr = grupo(new THREE.Mesh(GD.corpo, M.casco), new THREE.Mesh(GD.asa, M.cascoEsc));
      for (const s of [-1, 1]) { const mo = em(new THREE.Mesh(GD.motor, M.cascoMedio), 0, 0, s * 0.62); mo.rotation.z = Math.PI / 2; dr.add(mo); }
      dr.add(em(new THREE.Mesh(GD.olho, olhoMat), 0.34, 0, 0));
      dr.scale.setScalar(escala); return dr;
    };
    construtor.add(fazerDrone(0.9));
    const rotas = [
      { pts: [[-27, 5, -2], [-20, 7, -19], [-2, 8.5, -22.5], [RX, RY + 2.2, RZ - 1], [12, 8, -22], [-8, 9.5, -27], [-29, 7, -12]], vel: 0.035, n: 3 },
      { pts: [[-29, 4, 8], [-36, 6, -4], [-33, 10, -18], [-27, 5, -1]], vel: 0.05, n: 1 },
      { pts: [[28, 6.5, -21], [44, 6, -24], [44, 7.5, -30], [28, 7.2, -28]], vel: 0.04, n: 1 },
      { pts: [[-60, 16, -40], [40, 18, -60], [60, 20, -70], [-50, 15, -55]], vel: 0.008, n: 1, escala: 2.4 },
    ].map((rt) => ({ ...rt, curva: new THREE.CatmullRomCurve3(rt.pts.map((p) => new THREE.Vector3(...p)), true), drones: Array.from({ length: rt.n }, (_, i) => { const dr = fazerDrone(rt.escala || 1.35); g.add(dr); return { dr, t: i / rt.n }; }) }));
    const poeira = new Particulas({ n: 160, cor: '#8feaff', tamanho: 2.2, caixa: [RX - 6, 1, RZ - 4, RX + 6, 12, RZ + 3], vel: [0, 0.35, 0], espalha: 0.25, aditivo: true, semente: 5 });
    poeira.pontos.material.sizeAttenuation = false; g.add(poeira.objeto);
    const faiscas = new Particulas({ n: 120, cor: '#ffd8a0', tamanho: 1.6, caixa: [-34, 0.5, -26, -24, 9, 14], vel: [0, 0.12, 0], espalha: 0.18, aditivo: true, semente: 9 });
    faiscas.pontos.material.sizeAttenuation = false; g.add(faiscas.objeto);

    // ================= cargas e drones de evento =================
    const GC = {
      feat: new THREE.OctahedronGeometry(0.22, 0), fix: new THREE.BoxGeometry(0.32, 0.32, 0.32), refactor: new THREE.TetrahedronGeometry(0.28, 0), perf: new THREE.CylinderGeometry(0.11, 0.11, 0.46, 6),
      test: new THREE.IcosahedronGeometry(0.2, 0), docs: new THREE.BoxGeometry(0.42, 0.08, 0.3), chore: new THREE.CylinderGeometry(0.16, 0.16, 0.3, 8),
    };
    const MC = Object.fromEntries(Object.entries(COMMIT).map(([k, c]) => [k, puro(c)]));
    descartaveis.push(...Object.values(GC), ...Object.values(MC));
    const carga = (tipo, peso) => { const m = new THREE.Mesh(GC[tipo], MC[tipo]); m.scale.setScalar(0.8 + peso * 0.35); return m; };
    const HANGAR = new THREE.Vector3(-26.2, 2.4, -6.5);
    const destinoDe = (tipo) => (tipo === 'docs' ? ANTENA.clone().add(new THREE.Vector3(0.8, 0.4, 0.8)) : tipo === 'chore' ? HANGAR.clone() : NUCLEO.clone());

    // a resposta do mundo no destino: cada tipo tem a sua
    const chegada = (tipo, peso, p) => {
      const cor = COMMIT[tipo];
      fx.pulsoLuz(p, { cor, forca: 26 * peso, alcance: 14 });
      if (tipo !== 'docs' && tipo !== 'chore') impulso = Math.min(2.5, impulso + 0.5 * peso);
      switch (tipo) {
        case 'feat': fx.coluna({ x: p.x, y: p.y, z: p.z }, { cor, altura: 6 + peso * 2, raio: 0.6 }); if (completos >= 0 && completos < NSEG) { const s = segPos(Math.max(0, completos - 1)); fx.brilho(s, { cor: '#ffffff', raio: 0.9, dur: 0.8 }); pintarAnel(Math.max(0, completos - 1)); fx.depois(0.8, () => pintarAnel()); } fx.estilhacos(p, { cor, n: Math.round(6 * peso), forca: 2.5, gravidade: 3, dur: 1 }); break;
        case 'fix': fx.anel(p, { cor, y: p.y, ate: 2.4 * peso, dur: 1 }); fx.estilhacos(p, { cor, n: Math.round(5 * peso), forca: 1.6, tamanho: 0.06, gravidade: 4 }); break;
        case 'refactor': giro = 6; fx.orbitas(p, { cor, n: 3, raio: 1.6, altura: 0, dur: 1.4, voltas: 1.5, tamanho: 0.16 }); break;
        case 'perf': fx.feixe(p, { x: p.x - 4, y: p.y + 22, z: p.z - 4 }, { cor, largura: 0.18 * peso, dur: 0.8 }); fx.brilho(p, { cor, raio: 1.6 * peso, dur: 0.6 }); break;
        case 'test': for (let k = 0; k < 3; k++) fx.depois(k * 0.18, () => fx.anel(p, { cor, y: p.y - 1.2 + k * 1.2, de: 0.4, ate: 1.6 + k * 0.4, dur: 0.7 })); break;
        case 'docs': fx.feixe(p, { x: p.x - 12, y: p.y + 20, z: p.z - 12 }, { cor, largura: 0.1, dur: 1.1 }); fx.brilho(p, { cor, raio: 0.8, dur: 0.7 }); break;
        case 'chore': fx.anel({ x: p.x + 1.5, z: p.z }, { cor, y: 0.1, ate: 3 * peso, dur: 1 }); fx.estilhacos(p, { cor: '#c9ccd2', n: Math.round(5 * peso), forca: 1.2, tamanho: 0.08 }); break;
        default: break;
      }
      if (peso > 2) fx.anel({ x: p.x, z: p.z }, { cor, y: p.y, ate: 4.5, dur: 1.2 });
    };

    // voo do drone coletor: desce do alto, engata a carga no pad e leva em arco até o destino
    const voar = (tipo, peso, pad) => {
      const cor = COMMIT[tipo], alvo = destinoDe(tipo);
      const ini = pad.clone().add(new THREE.Vector3(-1.5, 4.5, 1.5)), pega = pad.clone().add(new THREE.Vector3(0, 0.45, 0));
      if (reduzido) { fx.brilho(pad, { cor, raio: 0.5 }); fx.depois(0.5, () => { fx.brilho(alvo, { cor, raio: 1.2, dur: 0.6 }); chegada(tipo, peso, alvo); }); return; }
      const dr = fazerDrone(0.85), cg = carga(tipo, peso); cg.position.y = -0.38; cg.visible = false; dr.add(cg);
      const desce = 0.35, voo = tipo === 'perf' ? 0.65 : 1.25, arco = tipo === 'perf' ? 0.8 : tipo === 'chore' ? 2.5 : 4 + peso, total = desce + 0.15 + voo;
      let ultimo = 0; const prox = new THREE.Vector3();
      fx.objeto(dr, total, (k, dt, o) => {
        const t = k * total;
        if (t < desce) { o.position.lerpVectors(ini, pega, THREE.MathUtils.smoothstep(t / desce, 0, 1)); o.rotation.y = -Math.PI / 4; return; }
        if (t < desce + 0.15) { o.position.copy(pega); cg.visible = true; return; }
        const q = (t - desce - 0.15) / voo, s = tipo === 'perf' ? q * q : THREE.MathUtils.smoothstep(q, 0, 1);
        o.position.lerpVectors(pega, alvo, s); o.position.y += Math.sin(s * Math.PI) * arco;
        prox.lerpVectors(pega, alvo, Math.min(1, s + 0.03)); prox.y += Math.sin(Math.min(1, s + 0.03) * Math.PI) * arco;
        o.lookAt(prox); o.rotateY(-Math.PI / 2);
        if (q > 0.85) o.scale.setScalar(0.85 * (1 - (q - 0.85) / 0.15 * 0.8));
        if (t - ultimo > 0.07) { ultimo = t; fx.brilho(o.position.clone().add(new THREE.Vector3(0, -0.3, 0)), { cor, raio: 0.07 + 0.03 * peso, dur: 0.3, opacidade: 0.7 }); }
      }, () => chegada(tipo, peso, alvo));
    };

    // ================= estações =================
    const GE = {
      tampo: new THREE.BoxGeometry(2.6, 0.1, 1.15), lado: new THREE.BoxGeometry(0.16, 0.95, 1.05), saia: new THREE.BoxGeometry(2.3, 0.62, 0.06), faixa: new THREE.BoxGeometry(2.3, 0.05, 0.065),
      moldura: new THREE.BoxGeometry(1.24, 0.76, 0.05), haste: new THREE.BoxGeometry(0.1, 0.42, 0.08), tela: new THREE.PlaneGeometry(1.08, 0.6), lampada: new THREE.BoxGeometry(0.16, 0.06, 0.16),
      pad: new THREE.CylinderGeometry(0.24, 0.26, 0.05, 10), assento: new THREE.CylinderGeometry(0.36, 0.3, 0.12, 10), pe: new THREE.CylinderGeometry(0.06, 0.06, 0.52, 6), encosto: new THREE.BoxGeometry(0.62, 0.62, 0.09),
    };
    descartaveis.push(...Object.values(GE));
    const LAMPADA = { ligada: aceso(COR.verde, 2), ocupada: aceso(COR.ciano, 2), ociosa: aceso(COR.ambar, 1.2), desligada: fosco('#2b3038'), alerta: aceso(COR.vermelho, 2.4) };
    descartaveis.push(...Object.values(LAMPADA));
    const estacoes = new Map(); // "x,z" da mesa -> { lampada, pad }
    const chave = (p) => `${p.x.toFixed(1)},${p.z.toFixed(1)}`;
    const lampada = (quem, estado) => { const e = estacoes.get(chave(quem.estacao)); if (e) e.lampada.material = LAMPADA[estado] || LAMPADA.ligada; };
    const padDe = (quem) => estacoes.get(chave(quem.estacao))?.pad.clone() || new THREE.Vector3(quem.estacao.x + 0.85, 1.1, quem.estacao.z + 0.1);
    const malha = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };

    let jogoAcc = 0;
    return {
      grupo: g,

      estacao(i, vaga) {
        const x = vaga.mesa.x, z = vaga.mesa.z, ax = vaga.assento.x, az = vaga.assento.z;
        const e = grupo(
          malha(GE.tampo, M.tampo, x, planta.alturaTampo - 0.05, z),
          malha(GE.lado, M.casco, x - 1.17, 0.475, z), malha(GE.lado, M.casco, x + 1.17, 0.475, z),
          malha(GE.saia, M.cascoMedio, x, 0.62, z - 0.5), malha(GE.faixa, M.ambar, x, 0.36, z - 0.5),
          malha(GE.moldura, M.cascoEsc, x, 1.52, z - 0.38), malha(GE.haste, M.cascoEsc, x, 1.12, z - 0.4),
          malha(GE.pad, M.cascoEsc, x + 0.88, 1.025, z + 0.12),
          malha(GE.assento, M.assento, ax, planta.alturaAssento - 0.06, az), malha(GE.pe, M.cascoEsc, ax, 0.27, az), malha(GE.encosto, M.encosto, ax, 1.02, az + 0.36),
        );
        e.children.at(-1).rotation.x = -0.12;
        const lamp = malha(GE.lampada, LAMPADA.desligada, x - 0.95, 1.03, z - 0.3); e.add(lamp);
        const tela = new THREE.Mesh(GE.tela, puro('#0b1220')); tela.position.set(x, 1.52, z - 0.35); e.add(tela);
        const pad = new THREE.Vector3(x + 0.88, 1.08, z + 0.12);
        estacoes.set(chave(vaga.mesa), { lampada: lamp, pad });
        return { grupo: e, tela, descartar() { estacoes.delete(chave(vaga.mesa)); } };
      },

      atualizar(dt, agora) {
        const t = agora / 1000;
        fx.atualizar(dt);
        poeira.atualizar(dt, agora); faiscas.atualizar(dt, agora);
        planeta.rotation.y += dt * (reduzido ? 0.004 : 0.014);
        lua.rotation.y += dt * 0.05;
        // reator: pulsa, gira e absorve cada entrega
        impulso = Math.max(0, impulso - dt * 1.2); giro = Math.max(0, giro - dt * 4);
        const pulso = reduzido ? 1 : 1 + Math.sin(t * 2.2) * 0.08;
        nucleo.scale.setScalar((0.75 + progresso * 0.55 + impulso * 0.25) * pulso);
        nucleo.rotation.y += dt * (0.8 + giro);
        casca.rotation.y -= dt * (0.3 + giro * 0.5); casca.rotation.x += dt * 0.2;
        coluna.material.opacity = 0.3 + progresso * 0.3 + impulso * 0.15;
        luzReator.intensity = 18 + progresso * 22 + impulso * 25;
        // luzes de sinalização
        mPisca[0].visible = reduzido || Math.sin(t * 3.1) > 0.2;
        mPisca[1].visible = reduzido || Math.sin(t * 2.3 + 2) > 0;
        mPisca[2].visible = reduzido || (t % 1.7) < 0.12;
        // drones em rota
        for (const rt of rotas) for (const dd of rt.drones) {
          dd.t = (dd.t + dt * rt.vel * (reduzido ? 0.3 : 1)) % 1;
          rt.curva.getPointAt(dd.t, dd.dr.position);
          const prox = rt.curva.getPointAt((dd.t + 0.01) % 1);
          dd.dr.lookAt(prox); dd.dr.rotateY(-Math.PI / 2);
        }
        // construtor no próximo segmento do anel, com clarões de solda
        construtor.visible = temObjetivo && progresso < 1;
        if (construtor.visible) {
          const alvo = segPos(Math.max(0, completos));
          construtor.position.set(alvo.x + 0.9, alvo.y + 0.5 + Math.sin(t * 1.7) * 0.15, alvo.z + 0.9);
          if (!reduzido && Math.sin(t * 5.3) > 0.97) fx.brilho(alvo, { cor: '#dff8ff', raio: 0.35, dur: 0.15 });
        }
        // descanso e salas
        mini.rotation.y += dt * 0.6;
        for (let i = 0; i < holos.length; i++) { holos[i].rotation.y += dt * 0.9; holos[i].position.y = 1.55 + Math.sin(t * 1.3 + i) * 0.06; }
        for (let i = 0; i < 12; i++) {
          const lado = i < 6 ? -1 : 1, k = i % 6;
          o3.position.set(d.duelo.centro.x + lado * (1.0 - Math.sin(t * 0.25 + k) * 0.35) + Math.cos(k * 1.7) * 0.2, 0.99, d.duelo.centro.z - 0.6 + k * 0.24 + Math.sin(t * 0.4 + k * 2) * 0.08);
          o3.rotation.set(0, 0, 0); o3.updateMatrix(); pecas.setMatrixAt(i, o3.matrix);
        }
        pecas.instanceMatrix.needsUpdate = true;
        const tri = (v) => Math.abs(((v % 2) + 2) % 2 - 1) * 2 - 1;
        disca.position.x = d.jogo.centro.x + tri(t * 0.55) * (d.jogo.tamanho.x / 2 - 0.25);
        disca.position.z = d.jogo.centro.z + tri(t * 0.83) * (d.jogo.tamanho.z / 2 - 0.25);
        jogoAcc += dt; jogoT += dt;
        if (jogoAcc > 0.2) { jogoAcc = 0; pintarJogo(jogoT); }
      },

      evento(quem, ev) {
        if (!quem || !ev) return;
        const est = quem.estacao, mesa = { x: est.x, y: 1.35, z: est.z }, pad = padDe(quem);
        switch (ev.tipo) {
          case 'sessao_inicio': lampada(quem, 'ligada'); fx.anel(est, { cor: COR.verde, ate: 2.2 }); fx.coluna(pad, { cor: COR.ciano, altura: 3, raio: 0.3, dur: 0.9 }); fx.brilho({ ...mesa, y: 1.52, z: est.z - 0.35 }, { cor: COR.ciano, raio: 0.7, dur: 0.5 }); break;
          case 'sessao_fim': lampada(quem, 'desligada'); fx.anel(est, { cor: '#6c7480', ate: 1.8 }); break;
          case 'ocioso': lampada(quem, 'ociosa'); fx.brilho({ x: est.x - 0.95, y: 1.1, z: est.z - 0.3 }, { cor: COR.ambar, raio: 0.25 }); break;
          case 'pedido': lampada(quem, 'ocupada'); fx.feixe(pad, { x: pad.x, y: pad.y + 2.2, z: pad.z }, { cor: COR.violeta, dur: 0.6, largura: 0.05 }); break;
          case 'pensando': fx.orbitas(() => quem.pos, { cor: COR.violeta, n: 3, raio: 0.55, altura: 2.1, dur: 1.6, tamanho: 0.07 }); break;
          case 'lendo': fx.brilho({ ...mesa, y: 1.52, z: est.z - 0.3 }, { cor: '#bfe8ff', raio: 0.45, dur: 0.45 }); break;
          case 'buscando': fx.anel(mesa, { cor: '#bfe8ff', y: 1.03, de: 0.2, ate: 0.9, dur: 0.6 }); break;
          case 'editando': fx.estilhacos(pad, { cor: COR.ambar, n: 4, forca: 0.9, tamanho: 0.04, dur: 0.6 }); break;
          case 'terminal': fx.brilho({ x: est.x - 0.95, y: 1.1, z: est.z - 0.3 }, { cor: COR.verde, raio: 0.3, dur: 0.4 }); break;
          case 'web': fx.feixe({ x: est.x, y: 1.9, z: est.z - 0.38 }, { x: est.x, y: 2.6, z: est.z - 0.38 }, { cor: '#7fd0ff', dur: 0.5, largura: 0.04 }); fx.brilho({ x: est.x, y: 2.6, z: est.z - 0.38 }, { cor: '#7fd0ff', raio: 0.18, dur: 0.6 }); break;
          case 'agente': fx.orbitas(pad, { cor: '#ffffff', n: 1, raio: 0.7, altura: 0.5, dur: 1, tamanho: 0.1, voltas: 1 }); break;
          case 'teste': {
            const ok = ev.ok !== false, cor = ok ? COR.verde : COR.vermelho;
            for (let k = 0; k < 3; k++) fx.depois(k * 0.15, () => fx.anel(est, { cor, y: 0.3 + k * 0.6, de: 1.6, ate: ok ? 1.9 : 1.5, dur: 0.6 }));
            fx.glifo({ ...mesa, y: 2.5 }, ok ? 'passou' : 'falhou', { cor });
            if (!ok) { lampada(quem, 'alerta'); fx.estilhacos(pad, { cor, n: 6, forca: 1.4, tamanho: 0.05 }); fx.depois(2.2, () => lampada(quem, 'ligada')); }
            break;
          }
          case 'commit': {
            const tipo = COMMIT[ev.commit?.tipo] ? ev.commit.tipo : 'feat', cor = COMMIT[tipo], peso = PESO[ev.commit?.tamanho] || 1;
            lampada(quem, 'ocupada');
            fx.roteiro([
              // 1º tempo: preparo na estação (a carga se forma no pad, cada tipo do seu jeito)
              [0, () => {
                fx.glifo({ ...mesa, y: 2.5 }, tipo, { cor });
                const cg = carga(tipo, peso); cg.position.copy(pad).add(new THREE.Vector3(0, 0.3, 0));
                fx.objeto(cg, 0.85, (k, dt2, o) => { o.scale.setScalar((0.8 + peso * 0.35) * Math.min(1, k * 3)); o.rotation.y += dt2 * 3; o.position.y = pad.y + 0.3 + Math.sin(k * 9) * 0.04; });
                if (tipo === 'feat') fx.coluna(pad, { cor, altura: 2.6, raio: 0.25, dur: 0.8 });
                else if (tipo === 'fix') fx.estilhacos(pad, { cor, n: Math.round(5 * peso), forca: 1.2, tamanho: 0.045, dur: 0.7 });
                else if (tipo === 'refactor') fx.orbitas(pad, { cor, n: 3, raio: 0.45, altura: 0.3, dur: 0.85, voltas: 1.5 });
                else if (tipo === 'perf') { fx.brilho({ ...pad, y: pad.y + 0.3 }, { cor, raio: 0.6, dur: 0.4 }); fx.depois(0.4, () => fx.brilho({ ...pad, y: pad.y + 0.3 }, { cor, raio: 0.9, dur: 0.4 })); }
                else if (tipo === 'test') for (let k = 0; k < 2; k++) fx.depois(k * 0.3, () => fx.anel(pad, { cor, y: pad.y + 0.1 + k * 0.25, de: 0.2, ate: 0.7, dur: 0.5 }));
                else if (tipo === 'docs') fx.brilho({ ...pad, y: pad.y + 0.3 }, { cor, raio: 0.5, dur: 0.8 });
                else fx.anel(est, { cor, ate: 1.6, dur: 0.8 });
                quem.tocar(CLIPE[tipo]);
              }],
              // 2º tempo: o drone coletor engata a carga e atravessa o céu da base
              [0.55, () => voar(tipo, peso, pad)],
              // 3º tempo: a resposta no destino roda ao fim do voo (chegada); a estação volta ao estado normal
              [2.6, () => lampada(quem, 'ligada')],
            ]);
            break;
          }
          case 'push': fx.feixe(pad, NUCLEO, { cor: '#dff8ff', largura: 0.06, dur: 0.8 }); fx.depois(0.25, () => { fx.brilho(NUCLEO, { cor: '#dff8ff', raio: 1.4, dur: 0.6 }); impulso = Math.min(2.5, impulso + 0.6); }); break;
          case 'pr': fx.feixe(pad, ANTENA, { cor: COR.violeta, largura: 0.06, dur: 0.9 }); fx.depois(0.3, () => { fx.brilho(ANTENA, { cor: COR.violeta, raio: 1.2, dur: 0.7 }); fx.glifo({ x: ANTENA.x, y: ANTENA.y + 1, z: ANTENA.z }, 'PR', { cor: COR.violeta, tamanho: 1.1 }); }); break;
          case 'tarefa_concluida': fx.coluna(quem.pos, { cor: COR.verde, altura: 6 }); fx.anel(quem.pos, { cor: COR.verde, ate: 2.2 }); quem.tocar('Cheering'); break;
          case 'tarefa_bloqueada': fx.anel(quem.pos, { cor: COR.vermelho, ate: 1.8 }); fx.depois(0.3, () => fx.anel(quem.pos, { cor: COR.vermelho, ate: 1.8 })); fx.brilho({ x: quem.pos.x, y: 2.4, z: quem.pos.z }, { cor: COR.vermelho, raio: 0.35, dur: 0.9 }); break;
          case 'reuniao': {
            const p = quem.pos, m = planta.reunioes.reduce((a, b) => (Math.hypot(b.x - p.x, b.z - p.z) < Math.hypot(a.x - p.x, a.z - p.z) ? b : a));
            fx.coluna({ x: m.x, y: 1, z: m.z }, { cor: COR.ciano, altura: 2.4, raio: 0.9, dur: 1.4, opacidade: 0.35 }); fx.anel({ x: m.x, z: m.z }, { cor: COR.ciano, y: 1.02, de: 0.4, ate: 1.6 });
            break;
          }
          default: break; // evento desconhecido: ignora
        }
      },

      objetivo(o) {
        temObjetivo = !!o;
        progresso = Math.max(0, Math.min(1, Number(o?.progresso) || 0));
        completos = o ? Math.round(progresso * NSEG) : -1;
        pintarAnel();
        const pct = `${Math.round(progresso * 100)}%`;
        titulo.escrever(o ? (o.titulo || pct) : '', o && o.titulo ? pct : '');
      },

      descartar() {
        fx.descartar(); poeira.descartar(); faiscas.descartar(); titulo.descartar(); jogoTex.dispose();
        for (const x of descartaveis) x.dispose?.();
        descartarGrupo(g);
      },
    };
  },
};

void esfera;
