// Cidadela de Gelo: uma fortaleza no topo de uma geleira. O pátio é o escritório; atrás da muralha, o farol
// do norte é o único fogo quente do mundo e cresce com cada entrega. Estudo: docs/mundos/estudos/cidadela-de-gelo.md
import { fosco, aceso, puro, translucido, caixa, cilindro, cone, esfera, cristal, disco, em, grupo, muitos, placa, tocha, semente, Particulas, Efeitos, descartarGrupo, THREE } from './kit.js';

const COR = {
  ceu: '#121c30', nevoa: '#1b2a44', piso: '#7a8697', caminho: '#5f6c80', muro: '#5c6a7e', muroClaro: '#74839a',
  gelo: '#cfe4f2', geloFundo: '#8fb3d1', neve: '#e6eef6', fogoAzul: '#9fdcff', farol: '#ffb24a', ferro: '#2f3644',
  pele: '#8a7766', ardosia: '#55637a', estandarte: '#2c3f73',
};
// Uma cor por tipo de commit (a mesma do estudo).
const COMMIT = { feat: '#ffc65a', fix: '#5fe8b0', refactor: '#b48cff', perf: '#4fe3ff', test: '#6f9bff', docs: '#f2e6b8', chore: '#c9a27a' };
const CLIPE = { feat: 'Hammer', fix: 'Lockpick', refactor: 'Saw', perf: 'Throw', test: 'Use_Item', docs: 'Interact', chore: 'Dig' };
const PESO = { p: 1, m: 1.5, g: 2.2 };
const V = THREE.Vector3;

export default {
  id: 'cidadela-de-gelo',
  nome: 'Cidadela de Gelo',
  resumo: 'Uma fortaleza no topo de uma geleira: cada commit vira um cristal que voa para o seu destino e acende o farol do norte.',
  ambiente: {
    ceu: COR.ceu,
    nevoa: { cor: COR.nevoa, perto: 100, longe: 240 },
    sol: { cor: '#c9dcff', forca: 1.65, pos: [-24, 44, 26] },
    hemisferio: { ceu: '#b4cbef', chao: '#4a566a', forca: 1.25 },
    preenchimento: { cor: '#d9c9ff', forca: 0.35 },
    exposicao: 1.15,
  },

  criar({ planta, reduzido }) {
    const g = grupo();
    const fx = new Efeitos(g, { reduzido });
    const vivos = [];
    const r = semente(41);
    const M = { // materiais reaproveitados
      muro: fosco(COR.muro), muroClaro: fosco(COR.muroClaro), neve: fosco(COR.neve), gelo: fosco(COR.gelo), geloFundo: fosco(COR.geloFundo),
      ferro: fosco(COR.ferro, { roughness: 0.6, metalness: 0.4 }), ardosia: fosco(COR.ardosia), pele: fosco(COR.pele), branco: fosco('#ffffff'),
      fogoAzul: aceso(COR.fogoAzul, 1.6), janela: puro('#ffffff'), mapa: aceso('#3f86b8', 0.3), estandarte: fosco(COR.estandarte, { side: THREE.DoubleSide }),
      tampo: fosco('#64748a'), banco: fosco('#9cc0d6'),
    };
    const realce = { torre: 0, estela: 0, muro: 0, deposito: 0, mapa: 0, clarao: 0 };

    // ================= chão: o pátio da cidadela =================
    const piso = em(caixa(46, 0.4, 32, fosco(COR.piso)), 0, -0.25, 0); piso.castShadow = false; g.add(piso);
    const lajes = [];
    for (let x = -22; x < 23; x += 2.3) {
      for (let z = -15; z < 16; z += 2) {
        const corredor = z + 1 > 4.2 && z - 1 < 5.8;
        const t = r();
        lajes.push({ x: x + 0.15 + (r() - 0.5) * 0.08, y: -0.06, z: z + (r() - 0.5) * 0.08, sx: 2.1, sy: 0.12, sz: 1.84,
          cor: corredor ? (t > 0.5 ? '#5f6c80' : '#66748a') : ['#7c8899', '#748091', '#838fa0', '#7a8597'][Math.floor(t * 4)] });
      }
    }
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), fosco('#ffffff'), lajes));
    // montes de neve rasos encostados na muralha (baixos: nunca tapam ninguém)
    const neveChao = [];
    for (let i = 0; i < 26; i++) neveChao.push({ x: -22 + r() * 44, y: 0, z: -15.6 + r() * 0.5, sx: 0.8 + r() * 1.6, sy: 0.12 + r() * 0.16, sz: 0.5 + r() * 0.5 });
    for (let i = 0; i < 18; i++) { const z = -15 + r() * 30; if (Math.abs(z - 10.5) < 1.6 || Math.abs(z - 3) < 2.5) continue; neveChao.push({ x: -22.6 + r() * 0.4, y: 0, z, sx: 0.5 + r() * 0.5, sy: 0.12 + r() * 0.14, sz: 0.8 + r() * 1.4 }); }
    for (let i = 0; i < 16; i++) neveChao.push({ x: -22 + r() * 44, y: 0, z: 15.7, sx: 0.6 + r() * 1.2, sy: 0.1 + r() * 0.1, sz: 0.4 });
    g.add(muitos(new THREE.IcosahedronGeometry(1, 1), M.neve, neveChao));

    // rosa dos ventos embutida no piso (rente ao chão): aponta o norte, onde fica o farol
    const rosa = [], RX = -1, RZ = 11;
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, c = k % 2 ? 1.3 : 2.6; rosa.push({ x: RX + Math.cos(a) * c / 2, y: 0.006, z: RZ + Math.sin(a) * c / 2, sx: c, sy: 0.012, sz: k % 2 ? 0.16 : 0.26, ry: -a, cor: k === 6 ? '#e7c27a' : k % 2 ? '#56647a' : '#b9c8d8' }); }
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), fosco('#ffffff'), rosa));
    g.add(em(new THREE.Mesh(new THREE.RingGeometry(1.55, 1.75, 32), fosco('#b9c8d8', { side: THREE.DoubleSide })), RX, 0.008, RZ).rotateX(-Math.PI / 2));
    // rocha sob o pátio: a frente e a direita caem num precipício
    g.add(em(caixa(48, 18, 34, fosco('#5d6b80')), 0, -9.45, 0));
    const rochas = []; // blocos de rocha e gelo quebram a face do precipício
    for (let i = 0; i < 70; i++) {
      const frente = i % 2 === 0, t = -23 + r() * 47, s = 0.9 + r() * 1.3, sy = s * (0.6 + r() * 0.6), y = -1.2 - sy - r() * 13;
      rochas.push({ x: frente ? t : 24 - s * 0.35, y, z: frente ? 17 - s * 0.35 : t * 0.7, s, sy, ry: r() * 6, cor: ['#5d6b80', '#6c7a8f', '#8eabc4', '#a9c6dc', '#56647a'][Math.floor(r() * 5)] });
    }
    g.add(muitos(new THREE.DodecahedronGeometry(1, 0), fosco('#ffffff'), rochas));
    const pingentes = [];
    for (let x = -23; x <= 24; x += 0.7 + r() * 1.4) pingentes.push({ x, y: -0.7 - r() * 0.3, z: 17.1, sx: 0.12 + r() * 0.14, sy: 0.4 + r() * 1.1, sz: 0.12, rx: Math.PI });
    for (let z = -16; z <= 17; z += 0.7 + r() * 1.4) pingentes.push({ x: 24.1, y: -0.7 - r() * 0.3, z, sx: 0.12, sy: 0.4 + r() * 1.1, sz: 0.12 + r() * 0.14, rx: Math.PI });
    g.add(muitos(new THREE.ConeGeometry(1, 1, 5), M.gelo, pingentes));
    // parapeito baixo na frente e na direita (abaixo de 1,2)
    g.add(em(caixa(47.6, 0.55, 0.7, M.muroClaro), 0.3, 0.27, 16.6), em(caixa(0.7, 0.55, 33.4, M.muroClaro), 23.6, 0.27, 0.2));
    const ameiasBaixas = [];
    for (let x = -22.5; x <= 23; x += 1.6) ameiasBaixas.push({ x, y: 0.75, z: 16.6, sx: 0.8, sy: 0.4, sz: 0.7 });
    for (let z = -15.5; z <= 16; z += 1.6) ameiasBaixas.push({ x: 23.6, y: 0.75, z, sx: 0.7, sy: 0.4, sz: 0.8 });
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), M.muroClaro, ameiasBaixas));

    // lá embaixo: a geleira escorrendo e um mar de nuvens correndo
    g.add(em(disco(260, fosco('#8ea8c0'), 32), 40, -26, 40));
    const fendas = [];
    for (let i = 0; i < 40; i++) fendas.push({ x: 20 + r() * 110, y: -25.8, z: 20 + r() * 110, sx: 6 + r() * 14, sy: 0.2, sz: 0.5 + r() * 0.8, ry: 0.6 + r() * 0.5, cor: r() > 0.5 ? '#2c3d55' : '#3c5070' });
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), fosco('#ffffff'), fendas));
    const nuvens = [];
    for (let i = 0; i < 18; i++) nuvens.push({ x: -20 + r() * 120, y: -9 - r() * 6, z: -10 + r() * 110, sx: 7 + r() * 9, sy: 1.2 + r() * 1.2, sz: 5 + r() * 6, vel: 0.6 + r() * 0.8 });
    const nuvemMalha = muitos(new THREE.IcosahedronGeometry(1, 1), translucido('#dfe9f5', 0.55, { roughness: 0.9, metalness: 0 }), nuvens);
    nuvemMalha.castShadow = false; g.add(nuvemMalha);
    const nuvemObj = new THREE.Object3D();

    // ================= fundo: chão nevado além das muralhas =================
    g.add(em(caixa(90, 1, 160, fosco('#9fb0c4')), -68, -0.6, -40));
    g.add(em(caixa(150, 1, 90, fosco('#9fb0c4')), 10, -0.6, -62));

    // ================= muralhas, torres e o torreão =================
    g.add(em(caixa(48.6, 4.6, 1.4, M.muro), 0, 2.3, -16.9));
    g.add(em(caixa(1.4, 3.8, 33, M.muro), -23.9, 1.9, 0));
    g.add(em(caixa(48.6, 0.18, 1.5, M.neve), 0, 4.68, -16.9), em(caixa(1.5, 0.18, 33, M.neve), -23.9, 3.88, 0));
    const ameias = [], gelos = [];
    for (let x = -23.4; x <= 24; x += 1.5) { if (Math.abs(x + 4) < 2.2) continue; ameias.push({ x, y: 5.15, z: -16.5, sx: 0.8, sy: 0.8, sz: 0.5 }); }
    for (let z = -15.5; z <= 16; z += 1.5) ameias.push({ x: -23.45, y: 4.3, z, sx: 0.5, sy: 0.8, sz: 0.8 });
    for (let x = -22.8; x <= 23.5; x += 0.55 + r() * 0.5) gelos.push({ x, y: 4.25 - r() * 0.2, z: -16.18, sx: 0.08 + r() * 0.08, sy: 0.4 + r() * 0.9, sz: 0.08, rx: Math.PI });
    for (let z = -15; z <= 16; z += 0.55 + r() * 0.5) gelos.push({ x: -23.18, y: 3.45 - r() * 0.2, z, sx: 0.08, sy: 0.4 + r() * 0.9, sz: 0.08 + r() * 0.08, rx: Math.PI });
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), M.muro, ameias));
    g.add(muitos(new THREE.ConeGeometry(1, 1, 4), M.gelo, gelos));
    // portão para os terraços, no meio da muralha do fundo
    g.add(em(caixa(3.6, 3.4, 0.3, M.ferro), -4, 1.7, -16.15), em(caixa(4.6, 0.7, 1.6, M.muroClaro), -4, 3.7, -16.85));
    const grade = [];
    for (let k = -1.4; k <= 1.4; k += 0.46) grade.push({ x: -4 + k, y: 1.7, z: -15.98, sx: 0.07, sy: 3.3, sz: 0.07 });
    for (let y = 0.6; y < 3.3; y += 0.7) grade.push({ x: -4, y, z: -15.96, sx: 3.5, sy: 0.07, sz: 0.07 });
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), fosco('#56606f', { metalness: 0.5, roughness: 0.5 }), grade));

    // torres: canto de trás-esquerda (vigia), meio da esquerda, canto de trás-direita
    const telhado = fosco('#3d4c66');
    const torre = (x, z, raio, alt) => {
      g.add(em(cilindro(raio, raio * 1.08, alt, M.muro, 10), x, alt / 2, z));
      g.add(em(cilindro(raio * 1.18, raio * 1.18, 0.7, M.muroClaro, 10), x, alt + 0.35, z));
      g.add(em(cone(raio * 1.3, raio * 1.7, telhado, 10), x, alt + 0.7 + raio * 0.85, z));
      g.add(em(cone(raio * 0.62, raio * 0.8, M.neve, 10), x, alt + 0.7 + raio * 1.3, z));
    };
    torre(-24.4, -17.6, 2.3, 6.4);
    torre(-24.6, 1.5, 1.8, 7);
    torre(24.6, -17.6, 2, 7.5);
    // lanterna da torre de vigia (destino dos commits de teste)
    const matTorreLuz = aceso(COMMIT.test, 1.2);
    const lanternaTorre = em(cristal(0.5, 1.4, matTorreLuz), -23.2, 7.6, -15.4);
    g.add(lanternaTorre, em(caixa(0.25, 1.4, 0.25, M.ferro), -23.4, 6.6, -15.7));
    const P_TORRE = new V(-23.2, 7.6, -15.4);

    // torreão (o salão principal) ao fundo, com janelas de fogo azul
    g.add(em(caixa(15, 13, 10, M.muro), -11, 6.5, -27));
    g.add(em(caixa(9, 6, 7, M.muroClaro), -11, 16, -27.5));
    g.add(em(caixa(15.6, 0.3, 10.6, M.neve), -11, 13.1, -27), em(caixa(9.4, 0.3, 7.4, M.neve), -11, 19.1, -27.5));
    for (const [x, z] of [[-18.2, -22.4], [-3.8, -22.4]]) {
      g.add(em(cilindro(1.4, 1.5, 18, M.muro, 8), x, 9, z), em(cone(1.9, 3.4, telhado, 8), x, 19.7, z), em(cone(0.9, 1.2, M.neve, 8), x, 20.9, z));
    }
    const janelas = [];
    for (const y of [4.5, 8.5]) for (let x = -16.5; x <= -5.5; x += 2.2) janelas.push({ x, y, z: -21.95, sx: 0.5, sy: 1.6, sz: 0.1, cor: r() > 0.3 ? '#7cc8ff' : '#26344c' });
    for (let x = -14; x <= -8; x += 2) janelas.push({ x, y: 16, z: -23.95, sx: 0.45, sy: 1.5, sz: 0.1, cor: '#9fdcff' });
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), M.janela, janelas));

    // terraços subindo atrás da muralha: a sensação de subida
    const degraus = [];
    for (let k = 0; k < 6; k++) degraus.push({ x: 8 + k * 1.5, y: 1 + k * 1.4, z: -20 - k * 3.4, sx: 26 - k * 2, sy: 2 + k * 2.8, sz: 3.6, cor: k % 2 ? '#62718a' : '#5a6880' });
    for (let k = 0; k < 6; k++) degraus.push({ x: 8 + k * 1.5, y: 2.1 + k * 2.8, z: -20 - k * 3.4, sx: 26 - k * 2, sy: 0.2, sz: 3.7, cor: COR.neve });
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), fosco('#ffffff'), degraus));

    // depósito no adarve (destino dos commits de manutenção): caixotes, toras e uma lanterna
    const caixotes = [];
    for (let k = 0; k < 7; k++) caixotes.push({ x: -15 + (k % 4) * 0.9, y: 5.05 + Math.floor(k / 4) * 0.8, z: -17.2 + (k % 2) * 0.15, s: 0.75, ry: r() * 0.4, cor: k % 3 ? '#6f5a48' : '#7d6853' });
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), fosco('#ffffff'), caixotes));
    const matDeposito = aceso(COMMIT.chore, 0.6);
    g.add(em(cristal(0.22, 0.6, matDeposito), -11.6, 5.4, -17.0));
    const P_DEPOSITO = new V(-13.6, 5.6, -17.1);

    // selo da muralha (destino dos fixes): uma pedra rúnica encaixada no muro
    const matSelo = aceso(COMMIT.fix, 0.35);
    g.add(em(caixa(1.3, 1.3, 0.12, M.muroClaro), 3.5, 3.1, -16.15, 0));
    const selo = em(cristal(0.42, 0.9, matSelo), 3.5, 3.1, -16.05); selo.scale.z = 0.25; g.add(selo);
    const P_MURO = new V(3.5, 3.1, -15.9);

    // pedra das crônicas (destino dos docs): estela à esquerda, além do piso
    const estela = grupo(em(caixa(1.4, 4.2, 0.7, M.ardosia), 0, 2.1, 0), em(caixa(1.7, 0.4, 1, M.muroClaro), 0, 0.2, 0));
    const matRunas = aceso(COMMIT.docs, 0.25);
    const runas = [];
    for (let k = 0; k < 6; k++) runas.push({ x: 0.36, y: 1.0 + k * 0.48, z: (k % 2 ? 0.18 : -0.18), sx: 0.06, sy: 0.3, sz: 0.36 });
    estela.add(muitos(new THREE.BoxGeometry(1, 1, 1), matRunas, runas));
    em(estela, -22.4, 0, -6.5); g.add(estela);
    const P_ESTELA = new V(-22.0, 2.4, -6.5);

    // estandartes na muralha do fundo, balançando ao vento
    const estandartes = [];
    const matEmblema = aceso('#cfe4f2', 0.5);
    for (const x of [-17, -10, 8.5]) {
      const pivo = em(grupo(), x, 4.3, -16.12);
      const pano = em(new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.1, 1, 4), M.estandarte), 0, -1.55, 0);
      const emblema = em(cristal(0.32, 1.0, matEmblema), 0, -1.4, 0.04); emblema.scale.z = 0.12;
      pivo.add(pano, emblema, em(caixa(1.8, 0.1, 0.1, M.ferro), 0, 0, 0));
      g.add(pivo); estandartes.push({ pivo, fase: r() * 6 });
    }

    // ================= o farol do norte (monumento do objetivo) =================
    const FX = 12.5, FZ = -20.5;
    const farol = grupo();
    farol.add(em(caixa(7, 4.8, 6, M.muro), 0, 2.4, 0), em(caixa(7.4, 0.3, 6.4, M.neve), 0, 4.9, 0));
    farol.add(em(cilindro(1.25, 1.6, 6.2, fosco('#8d9bb0'), 8), 0, 7.9, 0));
    const faixas = [];
    for (let k = 0; k < 8; k++) {
      const y = 5.3 + k * 0.72, raio = 1.6 - (y - 4.8) / 6.2 * 0.35 + 0.07;
      const mat = fosco('#34445a', { emissive: '#000000' });
      farol.add(em(cilindro(raio, raio, 0.34, mat, 8), 0, y, 0));
      faixas.push(mat);
    }
    farol.add(em(cilindro(2.1, 1.8, 0.5, M.muroClaro, 8), 0, 11.25, 0));
    const pilares = [];
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; pilares.push({ x: Math.cos(a) * 1.75, y: 12.1, z: Math.sin(a) * 1.75, sx: 0.22, sy: 1.3, sz: 0.22 }); }
    farol.add(muitos(new THREE.BoxGeometry(1, 1, 1), M.muroClaro, pilares));
    farol.add(em(cilindro(1.3, 0.8, 0.8, M.ferro, 8), 0, 11.9, 0));
    const chama = grupo();
    const matChama = aceso(COR.farol, 2.6), matMiolo = aceso('#fff0c2', 3);
    const linguas = [em(cone(0.8, 2.2, matChama, 6), 0, 1.1, 0), em(cone(0.5, 1.6, matChama, 5), 0.45, 0.8, 0.2), em(cone(0.5, 1.5, matChama, 5), -0.4, 0.75, -0.25), em(cone(0.35, 1.3, matMiolo, 5), 0, 0.75, 0)];
    for (const l of linguas) { l.castShadow = false; chama.add(l); }
    em(chama, 0, 12.25, 0); farol.add(chama);
    const luzFarol = new THREE.PointLight(COR.farol, 30, 34, 1.6); luzFarol.position.set(0, 13.5, 0); farol.add(luzFarol);
    // facho que varre o norte (sempre para trás e para cima: nunca passa sobre o pátio)
    const pivoFacho = em(grupo(), 0, 13.2, 0);
    const geoFacho = new THREE.ConeGeometry(3.2, 34, 16, 1, true); geoFacho.translate(0, -17, 0);
    const matFacho = puro(COR.farol, { transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false });
    const facho = new THREE.Mesh(geoFacho, matFacho); facho.rotation.x = Math.PI / 2 + 0.32; pivoFacho.add(facho); farol.add(pivoFacho);
    const titulo = placa(7.5, 1.4, { cor: '#ffe7b8' });
    farol.add(em(titulo.malha, -4.4, 9.6, 4.4, Math.PI / 4)); // ao lado da torre: legível sem sair do quadro
    em(farol, FX, 0, FZ); g.add(farol);
    const TOPO = new V(FX, 13.2, FZ);
    let progresso = 0, progressoVisto = 0;

    // ================= fundo épico: cordilheira, paredão de gelo à esquerda, aurora =================
    const montes = [], picos = [];
    const monte = (x, z, raio, alt, cor) => {
      montes.push({ x, y: alt / 2 - 1, z, sx: raio, sy: alt, sz: raio * (0.8 + r() * 0.4), ry: r() * 6, cor });
      const h = alt * 0.36;
      picos.push({ x, y: alt - 1 - h / 2 + 0.05, z, sx: raio * 0.37, sy: h, sz: raio * 0.37 * (0.8 + r() * 0.4), ry: r() * 6, cor: r() > 0.5 ? '#e8f1fa' : '#d2e2f0' });
    };
    for (let i = 0; i < 16; i++) monte(-95 + i * 11 + r() * 6, -60 - r() * 30, 14 + r() * 12, 26 + r() * 26, r() > 0.5 ? '#3c4b64' : '#465670');
    for (let i = 0; i < 10; i++) monte(-62 - r() * 30, -50 + i * 10 + r() * 5, 12 + r() * 10, 20 + r() * 22, r() > 0.5 ? '#3c4b64' : '#4a5a74');
    monte(-40, -62, 26, 64, '#40506a'); // o maciço que coroa a cidadela (vários dentes, não um espigão)
    monte(-22, -70, 20, 52, '#3a4962');
    g.add(muitos(new THREE.ConeGeometry(1, 1, 7), fosco('#ffffff'), montes));
    g.add(muitos(new THREE.ConeGeometry(1, 1, 7), fosco('#ffffff'), picos));
    // paredão de gelo à esquerda: lajes inclinadas e agulhas, logo atrás da muralha
    const lajesGelo = [], agulhas = [];
    for (let i = 0; i < 22; i++) {
      const z = -34 + i * 2.6 + r(), x = -29 - r() * 9, alt = 6 + r() * 12 + (z < -10 ? 6 : 0);
      lajesGelo.push({ x, y: alt / 2 - 0.5, z, sx: 3 + r() * 4, sy: alt, sz: 2 + r() * 3, ry: r() * 0.8, rz: (r() - 0.5) * 0.25, cor: ['#a8c8e0', '#8fb3d1', '#c4dced', '#7fa3c4'][Math.floor(r() * 4)] });
    }
    for (let i = 0; i < 26; i++) agulhas.push({ x: -27 - r() * 14, y: 2 + r() * 6, z: -30 + r() * 46, sx: 0.7 + r() * 0.8, sy: 4 + r() * 8, sz: 0.7 + r() * 0.8, ry: r() * 3, rz: (r() - 0.5) * 0.4, cor: r() > 0.5 ? '#cfe4f2' : '#9cc4e2' });
    for (let i = 0; i < 12; i++) agulhas.push({ x: -20 + r() * 44, y: 1 + r() * 4, z: -32 - r() * 10, sx: 0.8 + r(), sy: 4 + r() * 6, sz: 0.8 + r(), ry: r() * 3, rz: (r() - 0.5) * 0.3, cor: '#b8d6ec' });
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), fosco('#ffffff', { roughness: 0.5 }), lajesGelo));
    g.add(muitos(new THREE.OctahedronGeometry(0.5, 0), fosco('#ffffff', { roughness: 0.35, emissive: '#1d3550' }), agulhas));
    // aurora: fitas que ondulam no céu do norte (a base acende, o topo some no escuro)
    const auroras = [];
    for (const [cor, y, z, x, ry] of [['#5dffc0', 46, -120, -20, 0.1], ['#7f8bff', 56, -135, 10, -0.08], ['#4fd8ff', 40, -105, -60, 0.5]]) {
      const geo = new THREE.PlaneGeometry(170, 18, 60, 1);
      const c = new THREE.Color(cor), cores = new Float32Array(geo.attributes.position.count * 3);
      for (let k = 0; k < geo.attributes.position.count; k++) { const base = geo.attributes.position.getY(k) < 0 ? 1 : 0; cores.set([c.r * base, c.g * base, c.b * base], k * 3); }
      geo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
      const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, toneMapped: false });
      const malha = em(new THREE.Mesh(geo, mat), x, y, z, ry); malha.frustumCulled = false;
      g.add(malha);
      auroras.push({ malha, mat, base: Float32Array.from(geo.attributes.position.array), fase: r() * 10 });
    }
    const atualizarAuroras = (t) => {
      for (const a of auroras) {
        const p = a.malha.geometry.attributes.position, arr = p.array;
        for (let k = 0; k < p.count; k++) {
          const bx = a.base[k * 3], by = a.base[k * 3 + 1];
          arr[k * 3 + 1] = by + Math.sin(bx * 0.045 + t * 0.35 + a.fase) * 4 + (by > 0 ? Math.sin(bx * 0.08 + t * 0.5) * 2 : 0);
          arr[k * 3 + 2] = Math.sin(bx * 0.03 + t * 0.22 + a.fase) * 9;
        }
        p.needsUpdate = true;
        a.mat.opacity = 0.38 + Math.sin(t * 0.4 + a.fase) * 0.14;
      }
    };
    atualizarAuroras(0);

    // ================= palco: o estrado do conselho =================
    const P = planta.palco;
    g.add(em(cilindro(2.5, 2.6, 0.12, M.muroClaro, 12), P.x, 0.06, P.z));
    g.add(em(new THREE.Mesh(new THREE.RingGeometry(1.9, 2.15, 32), aceso('#8fd6ff', 0.6, { side: THREE.DoubleSide })), P.x, 0.13, P.z).rotateX(-Math.PI / 2));
    const painel = grupo(
      em(caixa(0.22, 2.9, 0.22, M.ferro), -1.6, 1.45, 0), em(caixa(0.22, 2.9, 0.22, M.ferro), 1.6, 1.45, 0),
      em(caixa(3.6, 0.14, 0.14, M.ferro), 0, 2.85, 0),
      em(new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.2), M.estandarte), 0, 1.7, 0.02),
    );
    const emblemaPalco = em(cristal(0.4, 1.3, aceso(COR.farol, 1.4)), 0, 1.75, 0.08); emblemaPalco.scale.z = 0.12; painel.add(emblemaPalco);
    em(painel, P.x, 0, -8.7); g.add(painel);
    const lanternaPalco = tocha({ cor: COR.fogoAzul, altura: 1.1, haste: COR.ferro, luz: true, forca: 10, alcance: 8 });
    g.add(em(lanternaPalco.grupo, P.x + 2.4, 0, P.z - 1.2)); vivos.push(lanternaPalco);
    const lanternaPalco2 = tocha({ cor: COR.fogoAzul, altura: 1.1, haste: COR.ferro });
    g.add(em(lanternaPalco2.grupo, P.x - 2.4, 0, P.z - 1.2)); vivos.push(lanternaPalco2);
    const P_PALCO = new V(P.x, 0.3, P.z);

    // ================= mesas de reunião: mesas de mapa de pedra =================
    const pes = [], tampos = [], mapas = [];
    for (const m of planta.reunioes) {
      pes.push({ x: m.x, y: 0.45, z: m.z, sx: 0.5, sy: 0.9, sz: 0.5 });
      tampos.push({ x: m.x, y: 0.92, z: m.z, sx: 1.05, sy: 0.16, sz: 1.05 });
      mapas.push({ x: m.x, y: 1.005, z: m.z, s: 0.82, rx: -Math.PI / 2 });
    }
    g.add(muitos(new THREE.CylinderGeometry(1, 1.2, 1, 8), M.muroClaro, pes));
    g.add(muitos(new THREE.CylinderGeometry(1, 1, 1, 12), M.ardosia, tampos));
    const mapaMalha = muitos(new THREE.CircleGeometry(1, 12), M.mapa, mapas); mapaMalha.castShadow = false; g.add(mapaMalha);
    const marcos = []; // marcadores de campanha sobre os mapas
    for (const m of planta.reunioes) for (let k = 0; k < 4; k++) { const a = r() * 6.3, d = 0.2 + r() * 0.5; marcos.push({ x: m.x + Math.cos(a) * d, y: 1.1, z: m.z + Math.sin(a) * d, sx: 0.07, sy: 0.18, sz: 0.07, cor: ['#e6eef6', '#9fdcff', '#c9a27a', '#ffc65a'][k] }); }
    g.add(muitos(new THREE.ConeGeometry(1, 1, 4), fosco('#ffffff'), marcos));

    // ================= descanso =================
    const D = planta.descanso, AS = planta.alturaAssento;
    // conversa: lareira de fogo azul em roda de pedras, quatro blocos de gelo com pele
    const blocos = [], peles = [];
    for (const a of [...D.conversa.assentos, ...D.passatempo.assentos]) {
      blocos.push({ x: a.x, y: (AS - 0.07) / 2, z: a.z, sx: 0.78, sy: AS - 0.07, sz: 0.7 });
      peles.push({ x: a.x, y: AS - 0.035, z: a.z, sx: 0.8, sy: 0.07, sz: 0.72 });
    }
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), M.banco, blocos));
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), M.pele, peles));
    const C = D.conversa.centro, pedrasRoda = [];
    for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2; pedrasRoda.push({ x: C.x + Math.cos(a) * 0.75, y: 0.12, z: C.z + Math.sin(a) * 0.75, s: 0.24 + r() * 0.08, ry: r() * 6 }); }
    g.add(muitos(new THREE.DodecahedronGeometry(1, 0), M.muro, pedrasRoda));
    const lareira = tocha({ cor: COR.fogoAzul, altura: 0.12, haste: COR.ferro, luz: true, forca: 18, alcance: 9 });
    lareira.grupo.scale.setScalar(2.2); g.add(em(lareira.grupo, C.x, 0, C.z)); vivos.push(lareira);
    // passatempo: espelho de gelo na parede esquerda, onde a aurora aparece por dentro
    const espelho = grupo(em(caixa(0.3, 3, 2.6, M.geloFundo), 0, 1.5, 0), em(caixa(0.4, 0.3, 3, M.muroClaro), 0, 3.1, 0), em(caixa(0.4, 0.3, 3, M.muroClaro), 0, 0.15, 0));
    const matReflexo = aceso('#5dffc0', 0.6, { transparent: true, opacity: 0.85 });
    const reflexo = em(new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.5), matReflexo), 0.17, 1.6, 0, Math.PI / 2);
    espelho.add(reflexo); em(espelho, -22.75, 0, D.passatempo.olhaPara.z); g.add(espelho);
    // bebida: balcão de gelo, tampo de madeira, caldeirão de hidromel aquecido no fogo azul
    const B = D.bebida.balcao;
    g.add(em(caixa(0.9, 1.0, 3.8, M.banco), B.x, 0.5, B.z), em(caixa(1.1, 0.1, 4.0, fosco('#6b5646')), B.x, 1.05, B.z));
    const canecas = [];
    for (let k = 0; k < 5; k++) canecas.push({ x: B.x + 0.1 + (r() - 0.5) * 0.3, y: 1.2, z: B.z - 1.6 + k * 0.5, sx: 0.09, sy: 0.18, sz: 0.09, cor: k % 2 ? '#8a6e52' : '#a4b2c2' });
    g.add(muitos(new THREE.CylinderGeometry(1, 1, 1, 6), fosco('#ffffff'), canecas));
    g.add(em(cilindro(0.5, 0.38, 0.6, M.ferro, 8), B.x - 1.1, 0.75, B.z - 2.6));
    const fogoCaldeirao = tocha({ cor: COR.fogoAzul, altura: 0.1, haste: COR.ferro, luz: true, forca: 9, alcance: 7 });
    g.add(em(fogoCaldeirao.grupo, B.x - 1.1, 0.05, B.z - 2.6)); vivos.push(fogoCaldeirao);
    // duelo: mesa de tática com tabuleiro e peças
    const T = D.duelo;
    g.add(em(caixa(T.tamanho.x, 0.86, T.tamanho.z, M.muroClaro), T.centro.x, 0.43, T.centro.z));
    const casas = [], pecas = [];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) casas.push({ x: T.centro.x - 1.25 + i * 0.5, y: 0.89, z: T.centro.z - 0.75 + j * 0.5, sx: 0.48, sy: 0.04, sz: 0.48, cor: (i + j) % 2 ? '#2f3a4c' : '#c6d6e6' });
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), fosco('#ffffff'), casas));
    for (let k = 0; k < 8; k++) pecas.push({ x: T.centro.x - 1.25 + (k % 6) * 0.5, y: 1.08, z: T.centro.z + (k < 4 ? -0.75 : 0.75) + (k % 2) * (k < 4 ? 0.5 : -0.5), sx: 0.12, sy: 0.32, sz: 0.12, cor: k < 4 ? '#9fdcff' : '#e6eef6' });
    g.add(muitos(new THREE.CylinderGeometry(0.6, 1, 1, 6), fosco('#ffffff'), pecas));
    // jogo: mesa de dados de osso sobre pele
    const J = D.jogo;
    g.add(em(caixa(J.tamanho.x, 0.76, J.tamanho.z, M.banco), J.centro.x, 0.38, J.centro.z), em(caixa(J.tamanho.x * 0.75, 0.04, J.tamanho.z * 0.7, M.pele), J.centro.x, 0.78, J.centro.z));
    const dados = [];
    for (let k = 0; k < 5; k++) dados.push({ x: J.centro.x - 0.6 + r() * 1.2, y: 0.88, z: J.centro.z - 0.3 + r() * 0.6, s: 0.16, ry: r() * 6, cor: '#efe8d8' });
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), fosco('#ffffff'), dados));

    // lanternas de fogo azul no pátio (sem luz própria: o orçamento de luzes fica com o farol e os fogos)
    const postes = [[-21.8, -14.8], [-21.8, 6.8], [1.5, -14.8], [21.8, -14.8], [21.8, 13.8], [-1, 14.8]];
    const gaiolas = [];
    for (const [x, z] of postes) {
      const t = tocha({ cor: COR.fogoAzul, altura: 0.95, haste: COR.ferro }); t.grupo.scale.setScalar(1.25); g.add(em(t.grupo, x, 0, z)); vivos.push(t);
      gaiolas.push({ x, y: 0.12, z, sx: 0.5, sy: 0.24, sz: 0.5 }, { x, y: 1.17, z, sx: 0.36, sy: 0.05, sz: 0.36 });
    }
    g.add(muitos(new THREE.BoxGeometry(1, 1, 1), M.ferro, gaiolas));

    // ================= ambiente vivo =================
    const neve = new Particulas({ n: 640, cor: '#f2f7ff', tamanho: 0.13, caixa: [-34, 0, -26, 30, 20, 20], vel: [0.45, -1.1, 0.2], espalha: 0.35, opacidade: 0.85, semente: 3 });
    const sopro = new Particulas({ n: 190, cor: '#e6f0ff', tamanho: 0.09, caixa: [-44, 4.6, -34, 30, 10, -17], vel: [4, 0.1, 0.5], espalha: 0.7, opacidade: 0.6, semente: 5 });
    const brasas = new Particulas({ n: 130, cor: '#ffc266', tamanho: 0.16, caixa: [FX - 3, 12.6, FZ - 3, FX + 3, 21, FZ + 3], vel: [0.25, 1.1, 0], espalha: 0.45, aditivo: true, semente: 9 });
    const vapor = new Particulas({ n: 50, cor: '#e8f0f8', tamanho: 0.26, caixa: [B.x - 1.5, 1.1, B.z - 2.9, B.x - 0.7, 3.2, B.z - 2.3], vel: [0, 0.55, 0], espalha: 0.15, opacidade: 0.35, semente: 13 });
    for (const p of [neve, sopro, brasas, vapor]) g.add(p.objeto);

    // ================= coreografia =================
    const geoCristal = new THREE.OctahedronGeometry(1, 0);
    const matCommit = Object.fromEntries(Object.entries(COMMIT).map(([k, c]) => [k, aceso(c, 1.8)]));
    const geoFolha = new THREE.PlaneGeometry(0.5, 0.36);
    const matFolha = puro(COMMIT.docs, { side: THREE.DoubleSide });
    const clamp = (x) => Math.max(0, Math.min(1, x));

    // tempo 1: um cristal da cor do tipo se forma sobre a mesa
    const forjar = (mesa, tipo, peso) => {
      const m = new THREE.Mesh(geoCristal, matCommit[tipo]); m.castShadow = false;
      m.position.copy(mesa);
      fx.objeto(m, 0.85, (k, dt, o) => { const s = 0.08 + 0.17 * peso * Math.min(1, k * 1.6); o.scale.set(s * 0.7, s * 1.6, s * 0.7); o.rotation.y += dt * 6; o.position.y = mesa.y + k * 0.5; });
      fx.orbitas(() => mesa, { cor: COMMIT[tipo], n: 3 + Math.round(peso), raio: 0.55, altura: 0.25, dur: 0.85, tamanho: 0.06 });
    };
    // tempo 3 no farol: o fogo dourado cresce
    const acenderFarol = (cor, peso, forte = false) => {
      realce.clarao = Math.min(2.5, realce.clarao + 0.5 * peso);
      fx.estilhacos(TOPO, { cor, n: Math.round(5 * peso), forca: 2.5, tamanho: 0.12, gravidade: 4 });
      fx.pulsoLuz(TOPO, { cor: COR.farol, forca: 30 * peso, alcance: 18, dur: 1 });
      if (forte) fx.coluna(TOPO, { cor, altura: 6 + 3 * peso, raio: 0.5 + 0.2 * peso, dur: 1.3 });
    };
    // destinos fora do farol devolvem um fio de luz ao farol: toda entrega o alimenta
    const levarAoFarol = (de, peso) => fx.depois(0.45, () => { fx.feixe(de, TOPO, { cor: COR.farol, largura: 0.03 + 0.015 * peso, dur: 0.6, opacidade: 0.7 }); fx.depois(0.25, () => { realce.clarao = Math.min(2.5, realce.clarao + 0.25 * peso); fx.brilho(TOPO, { cor: COR.farol, raio: 0.6 * peso, dur: 0.5 }); }); });

    const travessia = (tipo, mesa, peso) => {
      const cor = COMMIT[tipo];
      switch (tipo) {
        case 'fix': // desliza baixo até o selo da muralha
          fx.projetil(mesa, P_MURO, { cor, raio: 0.18 * peso, arco: 1.2, dur: 1.15, aoChegar: (p) => { realce.muro = 1.6; fx.estilhacos(p, { cor: COR.gelo, n: Math.round(8 * peso), forca: 2, tamanho: 0.1 }); fx.brilho(p, { cor, raio: 0.55 * peso, dur: 0.6 }); fx.anel({ x: p.x, z: -15.4 }, { cor, ate: 2 * peso }); levarAoFarol(p, peso); } });
          break;
        case 'test': // voa para a torre de vigia
          fx.projetil(mesa, P_TORRE, { cor, raio: 0.18 * peso, arco: 5, dur: 1.2, aoChegar: (p) => { realce.torre = 2; fx.coluna({ x: p.x, y: p.y + 0.6, z: p.z }, { cor, altura: 5 + 2 * peso, raio: 0.4, dur: 1.1 }); fx.pulsoLuz(p, { cor, forca: 25 * peso, alcance: 14 }); fx.anel({ x: p.x + 1.4, z: p.z + 1 }, { cor, ate: 2.4 * peso }); levarAoFarol(p, peso); } });
          break;
        case 'docs': { // pergaminho que plana devagar até a pedra das crônicas
          const a = mesa.clone(), b = P_ESTELA.clone();
          const folha = new THREE.Mesh(geoFolha, matFolha); folha.scale.setScalar(0.8 + 0.4 * peso);
          if (reduzido) { fx.brilho(b, { cor, raio: 0.8, dur: 0.5 }); fx.depois(0.05, () => { realce.estela = 1.6; levarAoFarol(b, peso); }); break; }
          fx.objeto(folha, 1.5, (k, dt, o) => { const q = k * k * (3 - 2 * k); o.position.lerpVectors(a, b, q); o.position.y += Math.sin(q * Math.PI) * 2.2 + Math.sin(k * 18) * 0.12; o.rotation.set(Math.sin(k * 12) * 0.5, k * 8, Math.cos(k * 10) * 0.4); }, () => { realce.estela = 1.8; fx.brilho(b, { cor, raio: 1 * peso, dur: 0.7 }); fx.glifo({ x: b.x, y: b.y + 2.4, z: b.z }, 'docs', { cor }); levarAoFarol(b, peso); });
          break;
        }
        case 'chore': // leva ao depósito no adarve; a neve é varrida
          fx.projetil(mesa, P_DEPOSITO, { cor, raio: 0.17 * peso, arco: 3, dur: 1.1, aoChegar: (p) => { realce.deposito = 1.6; fx.estilhacos(p, { cor: COR.neve, n: Math.round(10 * peso), forca: 2.2, tamanho: 0.09, sobe: 0.6 }); fx.brilho(p, { cor, raio: 0.7 * peso }); levarAoFarol(p, peso); } });
          break;
        case 'refactor': // três orbes trançados giram em volta do farol
          for (let k = 0; k < 3; k++) fx.depois(k * 0.12, () => fx.projetil(mesa, TOPO, { cor, raio: 0.13 * peso, arco: 3 + k * 2.5, dur: 1.2, aoChegar: k === 2 ? () => { fx.orbitas(TOPO, { cor, n: 3 + Math.round(peso), raio: 2.4, altura: 0, dur: 1.4, tamanho: 0.18 }); acenderFarol(cor, peso); } : null }));
          break;
        case 'perf': // raio reto e orbe rápido; três anéis em sequência
          fx.feixe(mesa, TOPO, { cor, largura: 0.04, dur: 0.4 });
          fx.projetil(mesa, TOPO, { cor, raio: 0.17 * peso, arco: 1, dur: 0.55, aoChegar: () => { for (let k = 0; k < 3; k++) fx.depois(k * 0.13, () => fx.anel({ x: FX, z: FZ }, { cor, y: 11.6 + k * 0.6, de: 1, ate: 2.6 + peso, dur: 0.6 })); acenderFarol(cor, peso); } });
          break;
        default: // feat: arco alto até o farol, coluna dourada
          fx.projetil(mesa, TOPO, { cor, raio: 0.24 * peso, arco: 8, dur: 1.35, aoChegar: () => { acenderFarol(cor, peso, true); fx.anel({ x: FX, z: FZ }, { cor, y: 11.6, ate: 3 * peso }); } });
      }
    };

    return {
      grupo: g,

      estacao(i, vaga) {
        const e = grupo(), x = vaga.mesa.x, z = vaga.mesa.z;
        e.add(em(caixa(2.6, 0.12, 1.2, M.tampo), x, planta.alturaTampo - 0.06, z));
        e.add(em(caixa(2.0, 0.94, 0.8, M.banco), x, 0.47, z - 0.05));
        e.add(em(caixa(1.24, 0.78, 0.08, M.gelo), x, 1.5, z - 0.36));
        const tela = em(new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.6), puro('#0c1420')), x, 1.5, z - 0.31);
        e.add(tela);
        e.add(em(cristal(0.09, 0.4, M.gelo), x - 0.66, 1.95, z - 0.36), em(cristal(0.09, 0.4, M.gelo), x + 0.66, 1.95, z - 0.36));
        e.add(em(caixa(0.76, AS - 0.07, 0.62, M.banco), vaga.assento.x, (AS - 0.07) / 2, vaga.assento.z));
        e.add(em(caixa(0.78, 0.07, 0.64, M.pele), vaga.assento.x, AS - 0.035, vaga.assento.z));
        e.add(em(cristal(0.08, 0.3, M.fogoAzul), x + 1.0, planta.alturaTampo + 0.16, z + 0.25));
        return { grupo: e, tela };
      },

      atualizar(dt, agora) {
        const t = agora / 1000;
        fx.atualizar(dt);
        for (const v of vivos) v.atualizar(agora);
        if (!reduzido) {
          neve.atualizar(dt, agora); sopro.atualizar(dt, agora); vapor.atualizar(dt, agora);
          atualizarAuroras(t);
          for (const s of estandartes) s.pivo.rotation.x = Math.sin(t * 1.3 + s.fase) * 0.06 + 0.04;
          for (let k = 0; k < nuvens.length; k++) {
            const n = nuvens[k]; n.x += n.vel * dt; if (n.x > 100) n.x -= 120;
            nuvemObj.position.set(n.x, n.y, n.z); nuvemObj.scale.set(n.sx, n.sy, n.sz); nuvemObj.updateMatrix(); nuvemMalha.setMatrixAt(k, nuvemObj.matrix);
          }
          nuvemMalha.instanceMatrix.needsUpdate = true;
          pivoFacho.rotation.y = 0.5 + Math.sin(t * 0.18) * 1.0;
        }
        brasas.atualizar(dt * (0.3 + progressoVisto) * (reduzido ? 0 : 1), agora);
        // farol: faixas acendem de baixo para cima; a chama, o facho e a luz crescem com o progresso
        progressoVisto += (progresso - progressoVisto) * Math.min(1, dt * 2);
        realce.clarao = Math.max(0, realce.clarao - dt * 1.2);
        const cheio = progressoVisto * 8;
        for (let k = 0; k < 8; k++) {
          const f = clamp(cheio - k), m = faixas[k];
          m.emissive.set(COR.farol); m.emissiveIntensity = f >= 1 ? 1.5 : f * (1.1 + Math.sin(t * 4) * 0.4);
          m.color.set(f > 0 ? '#c99a5a' : '#34445a');
        }
        const tremor = reduzido ? 1 : 0.92 + Math.sin(t * 9) * 0.05 + Math.sin(t * 23) * 0.04;
        chama.scale.setScalar((0.55 + progressoVisto * 0.75 + realce.clarao * 0.25) * tremor);
        luzFarol.intensity = (14 + progressoVisto * 30 + realce.clarao * 20) * tremor;
        matFacho.opacity = 0.03 + progressoVisto * 0.09 + realce.clarao * 0.03;
        // destinos que acenderam voltam ao repouso
        for (const k of ['torre', 'estela', 'muro', 'deposito', 'mapa']) realce[k] = Math.max(0, realce[k] - dt * (k === 'mapa' ? 0.25 : 0.8));
        matTorreLuz.emissiveIntensity = 1.2 + realce.torre * 1.5 + Math.sin(t * 2) * 0.15;
        matRunas.emissiveIntensity = 0.25 + realce.estela * 1.6;
        matSelo.emissiveIntensity = 0.35 + realce.muro * 1.8;
        matDeposito.emissiveIntensity = 0.6 + realce.deposito * 1.8;
        M.mapa.emissiveIntensity = 0.3 + realce.mapa * 1.6 + Math.sin(t * 1.5) * 0.08;
        if (!reduzido) { matReflexo.color.setHSL(0.42 + Math.sin(t * 0.25) * 0.12, 0.8, 0.55); matReflexo.emissive.copy(matReflexo.color); }
      },

      evento(quem, ev) {
        const mesa = new V(quem.estacao.x, 1.55, quem.estacao.z);
        switch (ev.tipo) {
          case 'sessao_inicio': fx.coluna(quem.estacao, { cor: COR.fogoAzul, altura: 6, raio: 0.45 }); fx.anel(quem.estacao, { cor: COR.fogoAzul, ate: 2.4 }); break;
          case 'sessao_fim': fx.anel(quem.estacao, { cor: '#8b96a6', ate: 2 }); fx.estilhacos({ x: mesa.x, y: 2.6, z: mesa.z }, { cor: COR.neve, n: 8, forca: 0.6, sobe: 0.1, tamanho: 0.06, gravidade: 3 }); break;
          case 'pedido': fx.orbitas(() => quem.pos, { cor: '#c8b4ff', n: 3, raio: 0.6, altura: 1.9, dur: 1.4, tamanho: 0.07 }); break;
          case 'pensando': fx.orbitas(() => quem.pos, { cor: '#5dffc0', n: 4, raio: 0.5, altura: 2.3, dur: 2.2, tamanho: 0.07, voltas: 1 }); break;
          case 'lendo': case 'buscando': fx.brilho(mesa, { cor: '#dceaff', raio: 0.4, dur: 0.7 }); break;
          case 'editando': fx.estilhacos({ x: mesa.x, y: 1.1, z: mesa.z + 0.1 }, { cor: '#8ff0ff', n: 5, forca: 1.2, tamanho: 0.05, dur: 0.8 }); break;
          case 'terminal': fx.brilho(mesa, { cor: '#9fb6d6', raio: 0.3, dur: 0.5 }); fx.anel({ x: mesa.x, z: mesa.z }, { cor: '#9fb6d6', y: 1.02, ate: 0.8, dur: 0.6 }); break;
          case 'web': fx.feixe(mesa, { x: mesa.x - 2, y: 9, z: mesa.z - 3 }, { cor: '#5dffc0', largura: 0.03, dur: 0.7 }); break;
          case 'agente': { const ida = new V(mesa.x - 1.4, 3.4, mesa.z - 1.4); fx.projetil(mesa, ida, { cor: '#dff4ff', raio: 0.09, arco: 0.8, dur: 0.45, aoChegar: (p) => fx.projetil(p, mesa, { cor: '#dff4ff', raio: 0.07, arco: 0.6, dur: 0.45 }) }); break; }
          case 'teste': {
            const ok = ev.ok !== false, cor = ok ? COMMIT.fix : '#ff5d4d';
            fx.anel(quem.estacao, { cor, ate: 2.4 }); fx.glifo({ x: mesa.x, y: 2.4, z: mesa.z }, ok ? 'passou' : 'falhou', { cor });
            if (!ok) fx.estilhacos(mesa, { cor, n: 7, forca: 1.6, tamanho: 0.07 });
            break;
          }
          case 'commit': {
            const tipo = COMMIT[ev.commit?.tipo] ? ev.commit.tipo : 'feat';
            const peso = PESO[ev.commit?.tamanho] || 1.3;
            fx.roteiro([
              [0, () => { forjar(mesa, tipo, peso); fx.glifo({ x: mesa.x, y: 2.5, z: mesa.z }, tipo, { cor: COMMIT[tipo] }); fx.anel(quem.estacao, { cor: COMMIT[tipo], ate: 1.3 + 0.4 * peso, dur: 0.8 }); }],
              [0.85, () => travessia(tipo, new V(mesa.x, mesa.y + 0.5, mesa.z), peso)],
            ]);
            quem.tocar(CLIPE[tipo]);
            break;
          }
          case 'push': fx.feixe(mesa, TOPO, { cor: '#dff4ff', largura: 0.05, dur: 0.9 }); fx.depois(0.3, () => fx.brilho(TOPO, { cor: '#dff4ff', raio: 0.8, dur: 0.6 })); break;
          case 'pr': fx.feixe(mesa, { x: P_PALCO.x, y: 1.6, z: P_PALCO.z }, { cor: '#c8b4ff', largura: 0.05, dur: 0.9 }); fx.depois(0.35, () => fx.anel(P_PALCO, { cor: '#c8b4ff', y: 0.16, ate: 2.6 })); break;
          case 'ocioso': fx.glifo({ x: quem.pos.x, y: 2.3, z: quem.pos.z }, '…', { cor: '#c4d2e2', tamanho: 0.5 }); break;
          case 'tarefa_concluida': fx.coluna(quem.pos, { cor: COR.farol, altura: 6 }); fx.depois(0.4, () => acenderFarol(COR.farol, 1.4, true)); quem.tocar('Cheering'); break;
          case 'tarefa_bloqueada': fx.anel(quem.pos, { cor: '#ff5d4d', ate: 1.8 }); fx.estilhacos({ x: quem.pos.x, y: 1.2, z: quem.pos.z }, { cor: '#ff5d4d', n: 6, forca: 1.2, tamanho: 0.06 }); fx.glifo({ x: quem.pos.x, y: 2.4, z: quem.pos.z }, 'travou', { cor: '#ff5d4d' }); break;
          case 'reuniao': fx.anel(quem.pos, { cor: '#8fd6ff', ate: 2 }); realce.mapa = 1.5; break;
          default: break;
        }
      },

      objetivo(o) {
        progresso = clamp(o?.progresso || 0);
        titulo.escrever(o?.titulo || '', o ? `${Math.round(progresso * 100)}%` : '');
      },

      descartar() {
        fx.descartar();
        for (const p of [neve, sopro, brasas, vapor]) p.descartar();
        titulo.descartar();
        geoCristal.dispose(); geoFolha.dispose(); matFolha.dispose();
        for (const m of Object.values(matCommit)) m.dispose();
        descartarGrupo(g);
      },
    };
  },
};

void esfera;
