// As ondas: a nossa (um commit) e as adversárias (uma falha). Lê a posição de cada onda no retrato da partida
// (`rotas[r].ondas[i].pos`, fração de 0 a 1 ao longo da rota) e anda até lá no passo da tela: a partida pode
// correr 144 vezes mais rápido que a tela, mas a tropa nunca se teletransporta. O que acontece com cada onda vem
// do lance: `onda_sai` (sai do quartel), espera na beira do rio sem push, `onda_cruza`, o choque onde a partida a
// segura, `onda_chega` (entra no cerco da torre), `onda_recua` (volta e some), `adversarias_surgem` (saem do
// quartel deles), `adversarias_abatidas` (caem onde estão, com o golpe do herói ou o tiro da torre).
//
// Custo (modo leve): a tropa de perto é a pose assada (assar.js): uma chamada por quadro de animação para todas;
// no máximo PERTO_MAX tropas assadas (as mais perto da câmera); as outras, um boneco de 80 triângulos. Cada onda
// leva um estandarte com a forma do tipo (sete formas: lê em tons de cinza) e, de longe, uma placa com a contagem.
import * as THREE from 'three';
import { assar } from '../assar.js';
import { ROTAS } from '../planta.js';
import { naRota, TROPA, COR_ADV, semente, ROTA_IDX } from './comum.js';
import { CORPOS, assarCorpo } from './corpos.js';

const VEL_VIS = 0.02;        // fração da rota por segundo de tela (≈ 4 a 6 por segundo: um passo de marcha)
const VEL_VIS_EP = 0.1;      // no episódio (o tempo comprimido): a onda corre até onde a partida a pôs
const PERTO = 80, PERTO_MAX = 30, MAXI = 220;
const ESC_TROPA = 1.95;      // altura da tropa (o herói tem ~2,6)
const FRENTE = 0.0135;       // no choque, quanto cada frente anda além do ponto em que a partida a segura (a folga é 0,03)
const Q_ANDA = 6, Q_LUTA = 8; // (rodada 2: golpe em oito quadros, com a antecipação que os seis comiam)
const ESQ_POR_MOTIVO = { teste: 'Skeleton_Minion.glb', ci: 'Skeleton_Warrior.glb', trava: 'Skeleton_Rogue.glb' };
// rodada 3: a luta tem vida. A linha de contato anda para o lado de quem perde (quantas tropas cada lado tem no
// choque: n das ondas contra a força das falhas, ambos da partida), até LINHA_MAX de cada lado do ponto em que a
// partida segura as duas frentes; quem bate avança no golpe, quem leva dá um tranco e um passo atrás.
const LINHA_MAX = 3.2, LINHA_VEL = 0.55, IMPACTO = 0.52, Q_MORRE = 6;
const BARRA_ZOOM = 4.5;      // a barra de vida curta só aparece na vista de perto (zoom da câmera acima disto)

function boneco() {
  // ~80 triângulos: pernas, corpo na cor do time, cabeça, escudo e lança: lê como soldado a 15 pixels
  const pecas = [
    [new THREE.BoxGeometry(0.46, 0.5, 0.28), 0, 0.25, 0, '#3a3530'],
    [new THREE.CylinderGeometry(0.26, 0.34, 0.62, 6), 0, 0.8, 0, '#ffffff'],
    [new THREE.IcosahedronGeometry(0.25, 0), 0, 1.33, 0, '#eadfce'],
    [new THREE.BoxGeometry(0.1, 0.52, 0.42), 0.36, 0.82, 0.05, '#ffffff'],
    [new THREE.BoxGeometry(0.06, 1.5, 0.06), -0.34, 0.95, 0.1, '#5a4630'],
  ];
  const pos = [], cor = [], c = new THREE.Color();
  for (const [geo, x, y, z, hex] of pecas) {
    const g = geo.index ? geo.toNonIndexed() : geo; g.translate(x, y, z); c.set(hex);
    const a = g.attributes.position.array;
    for (let k = 0; k < a.length; k += 3) { pos.push(a[k], a[k + 1], a[k + 2]); cor.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.computeVertexNormals();
  return g;
}

// rodada 3: o boneco de longe com a silhueta do tipo (o dono lia só cor e estandarte): a mesma base e a peça que
// carrega, exagerada para ler a 10 pixels. O corpo já vem na cor do tipo; ~100 a 160 triângulos cada.
function bonecoTipo(tipo, corTipo) {
  const ESC = '#2e2824', CLARO = '#f4ecd8', MAD = '#6b4a2c', MET = '#d8dde2';
  const cx = (w, h, d, x, y, z, hex, rz = 0, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateZ(rz); g.rotateX(rx); g.translate(x, y, z); return [g, hex]; };
  const pecas = [cx(0.46, 0.5, 0.28, 0, 0.25, 0, '#3a3530'), [new THREE.CylinderGeometry(0.26, 0.34, 0.62, 6).translate(0, 0.8, 0), corTipo], [new THREE.IcosahedronGeometry(0.25, 0).translate(0, 1.33, 0), '#eadfce']];
  switch (tipo) {
    case 'feat': pecas.push(cx(0.07, 2.4, 0.07, 0, 1.2, -0.3, MAD), cx(0.75, 0.5, 0.05, 0.38, 2.15, -0.3, CLARO), cx(0.75, 0.08, 0.07, 0.38, 2.15, -0.3, corTipo)); break; // estandarte alto nas costas
    case 'fix': pecas.push(cx(0.14, 1.15, 0.9, 0.42, 0.85, 0.12, MET), cx(0.16, 1.2, 0.12, 0.42, 0.85, 0.12, ESC)); break; // escudo-torre largo
    case 'refactor': pecas.push(cx(0.07, 1.5, 0.07, 0.38, 1.1, 0.15, MAD, -0.35), cx(0.62, 0.42, 0.42, 0.62, 1.82, 0.15, MET, -0.35)); break; // martelo de duas mãos
    case 'perf': pecas.push(cx(0.14, 0.95, 0.08, 0.55, 1.0, 0.25, MET, -0.75), cx(0.14, 0.95, 0.08, -0.55, 1.0, 0.25, MET, 0.75)); break; // duas lâminas abertas
    case 'test': { const a = new THREE.TorusGeometry(0.85, 0.06, 3, 10, Math.PI); a.rotateZ(-Math.PI / 2); a.rotateY(Math.PI / 2); a.translate(-0.45, 1.0, 0.1); pecas.push([a, MAD], cx(0.03, 1.7, 0.03, -0.45, 1.0, 0.1, CLARO)); break; } // arco alto
    case 'docs': pecas.push(cx(0.07, 2.1, 0.07, -0.4, 1.05, 0.15, MAD), [new THREE.IcosahedronGeometry(0.26, 0).translate(-0.4, 2.2, 0.15), '#ffd890']); break; // cajado com lanterna
    case 'chore': pecas.push(cx(0.8, 0.32, 0.7, 0, 0.55, 0.85, MAD), cx(0.86, 0.06, 0.76, 0, 0.73, 0.85, ESC), [new THREE.CylinderGeometry(0.24, 0.24, 0.12, 8).rotateZ(Math.PI / 2).translate(0, 0.24, 1.3), ESC], cx(0.06, 0.06, 0.9, 0.3, 0.75, 0.3, MAD), cx(0.06, 0.06, 0.9, -0.3, 0.75, 0.3, MAD)); break; // carrinho à frente
  }
  const pos = [], cor = [], c = new THREE.Color();
  for (const [geo, hex] of pecas) {
    const g = geo.index ? geo.toNonIndexed() : geo; c.set(hex);
    const a = g.attributes.position.array;
    for (let k = 0; k < a.length; k += 3) { pos.push(a[k], a[k + 1], a[k + 2]); cor.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.computeVertexNormals();
  return g;
}

// As sete formas do estandarte (bandeira plana na ponta da haste), desenhadas num quadro de 1 × 1.
function formaEstandarte(tipo) {
  const s = new THREE.Shape();
  const poli = (pts) => { s.moveTo(...pts[0]); for (const p of pts.slice(1)) s.lineTo(...p); s.closePath(); };
  switch (tipo) {
    case 'estrela': { const pts = []; for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.22 : 0.55; pts.push([0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r]); } poli(pts); break; }
    case 'cruz': poli([[0.35, 0], [0.65, 0], [0.65, 0.35], [1, 0.35], [1, 0.65], [0.65, 0.65], [0.65, 1], [0.35, 1], [0.35, 0.65], [0, 0.65], [0, 0.35], [0.35, 0.35]]); break;
    case 'losango': poli([[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]]); break;
    case 'seta': poli([[0, 0.2], [0.55, 0.2], [0.55, 0], [1, 0.5], [0.55, 1], [0.55, 0.8], [0, 0.8]]); break;
    case 'olho': { s.absarc(0.5, 0.5, 0.5, 0, Math.PI * 2, false); const h = new THREE.Path(); h.absarc(0.5, 0.5, 0.22, 0, Math.PI * 2, true); s.holes.push(h); break; }
    case 'livro': poli([[0, 0.1], [0.5, 0.25], [1, 0.1], [1, 0.9], [0.5, 1], [0, 0.9]]); break;
    case 'martelo': poli([[0, 0.62], [1, 0.62], [1, 1], [0, 1], [0, 0.62], [0.36, 0.62], [0.36, 0], [0.64, 0], [0.64, 0.62]]); break;
    default: poli([[0, 0], [1, 0.5], [0, 1]]);
  }
  const g = new THREE.ShapeGeometry(s, 6);
  g.translate(-0.5, -0.5, 0);
  return g;
}

function atlasNumeros() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 74px system-ui, sans-serif'; x.lineJoin = 'round';
  for (let n = 1; n <= 16; n++) {
    const cx = ((n - 1) % 4) * 128 + 64, cy = Math.floor((n - 1) / 4) * 128 + 68;
    x.lineWidth = 12; x.strokeStyle = '#000'; x.strokeText(String(n), cx, cy); x.fillStyle = '#fff'; x.fillText(String(n), cx, cy);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; return t;
}
function criarPlacas(max) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, toneMapped: false,
    uniforms: { uAtlas: { value: atlasNumeros() }, uTela: { value: new THREE.Vector2(1600, 900) }, uTam: { value: 22 }, uAlfa: { value: 0 } },
    // rodada 3: a placa da onda tem a forma do lado (nossa: quadrada; deles: losango), para não se confundir com
    // o disco redondo do herói (que leva o nível) no mapa inteiro
    vertexShader: `attribute float aNum; attribute vec3 aCor; attribute float aForma; uniform vec2 uTela; uniform float uTam; varying vec2 vUv; varying vec3 vCor; varying float vNum; varying float vForma;
      void main(){ vec4 c = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(0.0,0.0,0.0,1.0); c.xy += position.xy * uTam * 2.0 / uTela * c.w; gl_Position = c; vUv = uv; vCor = aCor; vNum = aNum; vForma = aForma; }`,
    fragmentShader: `uniform sampler2D uAtlas; uniform float uAlfa; varying vec2 vUv; varying vec3 vCor; varying float vNum; varying float vForma;
      void main(){ vec2 p = vUv * 2.0 - 1.0; float r = vForma > 0.5 ? (abs(p.x) + abs(p.y)) * 0.8 : max(abs(p.x), abs(p.y)) * 0.98; if (r > 1.0) discard;
        float anel = smoothstep(0.66, 0.74, r) * (1.0 - smoothstep(0.88, 0.95, r)); vec3 col = mix(vec3(0.07,0.06,0.09), vCor, anel);
        float n = floor(vNum + 0.5) - 1.0; vec2 cel = vec2(floor(mod(n, 4.0) + 0.01), floor(n / 4.0 + 0.01));
        vec4 g = texture2D(uAtlas, vec2((cel.x + 0.5 + (vUv.x - 0.5) * 0.92) / 4.0, 1.0 - (cel.y + 0.5 - (vUv.y - 0.5) * 0.92) / 4.0));
        col = mix(col, g.rgb, g.a * step(r, 0.7)); gl_FragColor = vec4(col, (1.0 - smoothstep(0.95, 1.0, r)) * uAlfa); }`,
  });
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, max);
  m.geometry.setAttribute('aNum', new THREE.InstancedBufferAttribute(new Float32Array(max), 1));
  m.geometry.setAttribute('aCor', new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3));
  m.geometry.setAttribute('aForma', new THREE.InstancedBufferAttribute(new Float32Array(max), 1));
  m.count = 0; m.frustumCulled = false; m.renderOrder = 12;
  return m;
}

export async function instalar(arena) {
  const { cena, alturaEm } = arena, cam = arena.camera.cam;
  const g = new THREE.Group(); g.name = 'elenco-tropas'; cena.add(g);
  const o3 = new THREE.Object3D(), cor = new THREE.Color(), v = new THREE.Vector3();
  const fr = new THREE.Frustum(), pv = new THREE.Matrix4();
  const rnd = semente(arena.relogio.semente || 5);

  // ---------- poses assadas ----------
  const ocultar = ['Cape', 'HelmetVisor'];
  const esqArquivos = [...new Set(Object.values(ESQ_POR_MOTIVO))];
  // rodada 2: um corpo por tipo de onda (corpos.js): o que carrega, a postura e o passo
  const tipos = Object.keys(CORPOS);
  const assados = await Promise.all(tipos.flatMap((tp) => [assarCorpo(tp, 'anda', Q_ANDA), assarCorpo(tp, 'luta', Q_LUTA), assarCorpo(tp, 'espera', 1)]));
  const esq = await Promise.all([
    // (júri da rodada 1 do episódio: a tropa de guarda fica de pé, parada, e não batendo no ar: a pose de espera)
    ...esqArquivos.flatMap((f) => [assar(f, { clipe: 'Walking_A', n: Q_ANDA }), assar(f, { clipe: 'Chop', n: Q_LUTA }), assar(f, { clipe: 'Death_A', n: Q_MORRE, inicio: 0.05, fim: 0.8 }), assar(f, { clipe: 'Idle_B', n: 4 })]),
  ]);
  const malhas = [];
  const quadros = (a, escala, tint) => a.quadros.map((geo) => {
    const mats = a.materiais.map((m) => { const c = m.clone(); if (tint) c.color = new THREE.Color(tint); return c; });
    const m = new THREE.InstancedMesh(geo, mats.length > 1 ? mats : mats[0], MAXI);
    m.count = 0; m.frustumCulled = false; m.castShadow = arena.pesado; m.visible = false;
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAXI * 3).fill(1), 3);
    g.add(m); const q = { m, escala: escala / a.altura, n: 0 }; malhas.push(q); return q;
  });
  const corpo = {};
  tipos.forEach((tp, k) => { const e = ESC_TROPA * CORPOS[tp].escala; corpo[tp] = { anda: quadros(assados[k * 3], e), luta: quadros(assados[k * 3 + 1], e), espera: quadros(assados[k * 3 + 2], e) }; });
  void ocultar;
  // (rodada 1: o esqueleto tingido de lilás virava um borrão roxo; agora fica osso, e o lado vem do disco roxo no chão)
  esqArquivos.forEach((f, k) => { corpo[f] = { anda: quadros(esq[k * 4], ESC_TROPA * 1.05), luta: quadros(esq[k * 4 + 1], ESC_TROPA * 1.05), morre: quadros(esq[k * 4 + 2], ESC_TROPA * 1.05), espera: quadros(esq[k * 4 + 3], ESC_TROPA * 1.05) }; });
  const matLonge = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, flatShading: true });
  const longe = new THREE.InstancedMesh(boneco(), matLonge, MAXI * 2);
  longe.count = 0; longe.frustumCulled = false; longe.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAXI * 6).fill(1), 3); g.add(longe);
  // rodada 3: um boneco de longe por tipo (as nossas); o genérico fica para as adversárias
  const longeTipo = {};
  for (const tp of Object.keys(TROPA)) { const m = new THREE.InstancedMesh(bonecoTipo(tp, TROPA[tp].cor), matLonge, MAXI); m.count = 0; m.frustumCulled = false; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAXI * 3).fill(1), 3); g.add(m); longeTipo[tp] = { m, n: 0 }; }
  const BRANCA = new THREE.Color('#ffffff');

  // sombras de disco e a mancha do time (de longe, o bloco que marcha e o choque leem no mapa inteiro)
  const texDisco = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 3, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const discoGeo = new THREE.PlaneGeometry(1, 1); discoGeo.rotateX(-Math.PI / 2);
  const discos = new THREE.InstancedMesh(discoGeo, new THREE.MeshBasicMaterial({ map: texDisco, transparent: true, depthWrite: false, toneMapped: false }), MAXI * 2);
  discos.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAXI * 6).fill(0), 3);
  discos.count = 0; discos.frustumCulled = false; discos.renderOrder = 1; g.add(discos);

  // estandartes: haste e bandeira na forma do tipo
  const hastes = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 4).translate(0, 0.5, 0), new THREE.MeshLambertMaterial({ color: '#4a3826' }), 64);
  hastes.count = 0; hastes.frustumCulled = false; g.add(hastes);
  const bandeiras = {};
  for (const [tipo, d] of Object.entries(TROPA)) {
    const m = new THREE.InstancedMesh(formaEstandarte(d.estandarte), new THREE.MeshBasicMaterial({ color: d.cor, side: THREE.DoubleSide, toneMapped: false }), 32);
    const contorno = new THREE.InstancedMesh(formaEstandarte(d.estandarte), new THREE.MeshBasicMaterial({ color: '#1a120c', side: THREE.DoubleSide }), 32);
    for (const x of [m, contorno]) { x.count = 0; x.frustumCulled = false; g.add(x); }
    bandeiras[tipo] = { m, contorno, n: 0 };
  }
  // (júri da rodada 1 do episódio: a tropa de guarda leva um estandarte alto, roxo, que nenhuma pedra do vau tem)
  {
    const m = new THREE.InstancedMesh(formaEstandarte('losango'), new THREE.MeshBasicMaterial({ color: COR_ADV, side: THREE.DoubleSide, toneMapped: false }), 32);
    const contorno = new THREE.InstancedMesh(formaEstandarte('losango'), new THREE.MeshBasicMaterial({ color: '#1a120c', side: THREE.DoubleSide }), 32);
    for (const x of [m, contorno]) { x.count = 0; x.frustumCulled = false; g.add(x); }
    bandeiras.adv = { m, contorno, n: 0 };
  }
  // faíscas do golpe e lascas de osso de quem cai
  const faiscas = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: '#fff0b0', toneMapped: false }), 160);
  faiscas.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(480).fill(1), 3);
  faiscas.count = 0; faiscas.frustumCulled = false; faiscas.renderOrder = 6; g.add(faiscas);
  const particulas = []; // { x, y, z, vx, vy, vz, vida, dur, tam, cor }
  const soltar = (x, y, z, n, cor0, forca = 3, tam = 0.16, dur = 0.6) => { for (let k = 0; k < n && particulas.length < 160; k++) particulas.push({ x, y, z, vx: (rnd() - 0.5) * forca, vy: rnd() * forca * 0.9 + 1, vz: (rnd() - 0.5) * forca, vida: 0, dur: dur * (0.7 + rnd() * 0.6), tam, cor: new THREE.Color(cor0) }); };
  const placas = criarPlacas(48); g.add(placas);
  // rodada 3: a barra de vida curta sobre cada tropa em luta (desenho de apoio: desce com os golpes que a tropa
  // leva; quem cai é o lance que diz). Tamanho fixo em pixels, uma chamada para todas.
  const MAXB = 96, barrasLista = [];
  const barras = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, toneMapped: false,
    uniforms: { uTela: { value: new THREE.Vector2(1600, 900) } },
    vertexShader: `attribute float aVida; attribute vec3 aCor; uniform vec2 uTela; varying vec2 vUv; varying float vVida; varying vec3 vCor;
      void main(){ vec4 c = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(0.0,0.0,0.0,1.0); c.xy += position.xy * vec2(26.0, 6.0) * 2.0 / uTela * c.w; gl_Position = c; vUv = uv; vVida = aVida; vCor = aCor; }`,
    fragmentShader: `varying vec2 vUv; varying float vVida; varying vec3 vCor;
      void main(){ vec2 px = vUv * vec2(26.0, 6.0); float borda = step(px.x, 1.0) + step(25.0, px.x) + step(px.y, 1.0) + step(5.0, px.y);
        float f = (px.x - 1.0) / 24.0; vec3 c = f < vVida ? vCor : vec3(0.16, 0.12, 0.12); if (borda > 0.0) c = vec3(0.03, 0.03, 0.04); gl_FragColor = vec4(c, 0.95); }`,
  }), MAXB);
  barras.geometry.setAttribute('aVida', new THREE.InstancedBufferAttribute(new Float32Array(MAXB), 1));
  barras.geometry.setAttribute('aCor', new THREE.InstancedBufferAttribute(new Float32Array(MAXB * 3), 3));
  barras.count = 0; barras.frustumCulled = false; barras.renderOrder = 13; g.add(barras);
  // a marca da linha de contato: uma faixa de chão pisado, de través na rota, onde as frentes se encontram
  const texRisco = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 32; const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 0, 32); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 32); const g2 = x.createLinearGradient(0, 0, 128, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.2, 'rgba(0,0,0,0)'); g2.addColorStop(0.8, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g2; x.fillRect(0, 0, 128, 32); return new THREE.CanvasTexture(c); })();
  const riscoGeo = new THREE.PlaneGeometry(1, 1); riscoGeo.rotateX(-Math.PI / 2);
  const riscos = [0, 1, 2].map(() => { const m = new THREE.Mesh(riscoGeo, new THREE.MeshBasicMaterial({ map: texRisco, color: '#3a2a1c', transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); m.renderOrder = 1; m.visible = false; g.add(m); return m; });
  const COR_BARRA = { nos: new THREE.Color('#ffd23a'), eles: new THREE.Color('#c77dff') };
  // rodada 2: o brilho com significado. Golpe, projétil, batida e habilidade carregam luz: um miolo quase branco e
  // um halo na cor de quem bate, somados à cena (aditivo), sempre virados para a câmera e curtos (até 0,6 s),
  // para nada tapar a rota. A medida da rodada 1 deu 0,09% de pixels claros contra 0,30% da referência.
  const texHalo = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.42, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const MAXH = 220;
  const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texHalo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), MAXH);
  halos.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAXH * 3).fill(1), 3);
  halos.count = 0; halos.frustumCulled = false; halos.renderOrder = 9; g.add(halos);
  const BRANCO = new THREE.Color('#ffffff'), brilhos = [], doQuadro = []; // { x, y, z, tam, cor, t, dur }
  const brilho = (x, y, z, tam, cor0, dur = 0.35) => { if (brilhos.length < 160) brilhos.push({ x, y, z, tam: tam * 1.35, cor: new THREE.Color(cor0).lerp(BRANCO, 0.45), t: 0, dur }); };
  const brilhoQuadro = (x, y, z, tam, cor0) => { if (doQuadro.length < 120) doQuadro.push({ x, y, z, tam, cor: cor0 }); };

  // ---------- as ondas na tela ----------
  const ondas = new Map();   // id → onda nossa
  const advs = new Map();    // id → bloco adversário
  const recuadas = new Set(); // onda id → onda_recua (commit desfeito)
  const chegadas = new Map(); // onda id → rota (onda_chega: a onda some da partida porque entrou no cerco)
  const cercos = [0, 1, 2].map(() => ({ tropas: [], tipos: [], ativo: 0 }));
  let ultimoRetrato = null;
  const linha = [0, 0, 0];     // deslocamento da linha de contato em cada rota (unidades do mundo, + = para o lado deles)
  const vantagem = [0, 0, 0];  // (nós − eles) / (nós + eles) no choque de cada rota, da partida

  function novaUnidade(i, n, lado) {
    const fila = Math.floor(i / 3), col = i % 3, nCol = Math.min(3, n - fila * 3);
    return { lat: (col - (nCol - 1) / 2) * 1.35 + (rnd() - 0.5) * 0.25, atras: fila * 1.75 + (rnd() - 0.5) * 0.3, fase: rnd(), golpe: 0, x: 0, z: 0, lado, fila, col, vida: 1, tranco: 0, ph: 0, av: 0 };
  }
  const compDe = (r) => ROTAS[r].comp;
  function criaOnda(o, r, imediato) {
    const n = Math.min(12, o.n || 3);
    const w = { id: o.id, rota: r, tropa: o.tropa, n, f: imediato ? o.pos : 0.05, fAlvo: o.pos, estado: o.estado, heroi: o.heroi, unidades: Array.from({ length: n }, (_, i) => novaUnidade(i, n, 'nos')), saindo: null, alfa: imediato ? 1 : 0 };
    ondas.set(o.id, w); return w;
  }
  function criaAdv(a, r, imediato) {
    const n = Math.min(8, a.forca || 3);
    // (júri da rodada 1 do episódio: a tropa da reprovação nasce de pé na travessia, subindo do chão, e não depois de 20 s
    // de marcha desde o quartel deles: a reprovação e a tropa ficam na mesma cena)
    const b = { id: a.id, rota: r, motivo: a.motivo, n, f: ep ? fGuarda(r) : imediato ? a.pos : 0.95, fAlvo: ep ? fGuarda(r) : a.pos, estado: a.estado, unidades: Array.from({ length: n }, (_, i) => novaUnidade(i, n, 'eles')), morte: null, alfa: imediato ? 1 : 0, surge: ep && !imediato ? 0 : 1, arquivo: ESQ_POR_MOTIVO[a.motivo] || ESQ_POR_MOTIVO.teste };
    advs.set(a.id, b); return b;
  }
  // (o episódio do roteiro, regra 26: ninguém luta) a onda que a partida põe em choque para diante da tropa, e a tropa
  // fica de guarda; a tropa das auditorias que fecham na mesma cena não aparece; sem cerco às torres deles
  const ep = !!arena.episodio, semTropa = new Set((arena.episodio?.roteiro?.semTropa || []).map(Number));
  // (júri da rodada 1 do episódio: a guarda da reprovação fica de pé na travessia, do lado deles, logo depois da água, e
  // não onde o motor da partida a deixa, perto das torres deles; a nossa onda para do nosso lado, diante dela)
  const fGuarda = (r) => 0.5 + 7.5 / compDe(r), fParada = (r) => 0.5 - 6.5 / compDe(r);
  const temGuarda = (r) => { for (const b of advs.values()) if (b.rota === r && !b.morte) return true; return false; };
  function sincronizar(ret, imediato) {
    if (!ret) return;
    ultimoRetrato = ret;
    ret.rotas.forEach((R, r) => {
      const vistos = new Set();
      for (const o of R.ondas) {
        vistos.add(o.id);
        const w = ondas.get(o.id) || criaOnda(o, r, imediato);
        const estO = ep && o.estado === 'choque' ? 'espera' : o.estado;
        w.fAlvo = o.pos + (estO === 'choque' ? FRENTE : ep && o.estado === 'choque' ? -0.014 : 0); w.estado = estO; w.cruzou = o.cruzou;
        if (w.n < Math.min(12, o.n)) { for (let i = w.n; i < Math.min(12, o.n); i++) w.unidades.push(novaUnidade(i, o.n, 'nos')); w.n = w.unidades.length; }
      }
      for (const w of ondas.values()) if (w.rota === r && !vistos.has(w.id) && !w.saindo) {
        // a onda saiu da partida: entrou no cerco (onda_chega) ou recuou (PR fechado, commit desfeito)
        w.saindo = recuadas.has(w.id) ? 'recua' : chegadas.has(w.id) || w.cruzou ? 'cerco' : 'recua';
      }
      const vistasA = new Set();
      for (const a of R.adversarias) {
        if (ep && semTropa.has(Number(a.id))) continue;
        vistasA.add(a.id);
        const b = advs.get(a.id) || criaAdv(a, r, imediato);
        const estA = ep && a.estado === 'choque' ? 'pressiona' : a.estado;
        b.fAlvo = ep ? fGuarda(r) : a.pos - (estA === 'choque' ? FRENTE : 0); b.estado = estA;
        const n = Math.min(8, a.forca || 3); if (b.n < n) { for (let i = b.n; i < n; i++) b.unidades.push(novaUnidade(i, n, 'eles')); b.n = n; }
      }
      for (const b of advs.values()) if (b.rota === r && !vistasA.has(b.id) && !b.morte) b.morte = { t: 0, por: 'heroi' };
      const c = cercos[r]; c.alvo = ep ? 0 : Math.min(14, R.cerco.tropas || 0); c.fase = R.cerco.fase; if (imediato) c.imediato = true;
    });
    if (imediato) for (const w of ondas.values()) w.f = w.fAlvo;
  }
  const desliga = [];
  desliga.push(arena.aoLance((l) => {
    if (l.tipo === 'onda_recua' && l.onda != null) recuadas.add(l.onda);
    if (l.tipo === 'onda_chega') { chegadas.set(l.onda, l.rota); const c = cercos[ROTA_IDX[l.rota]]; if (l.tropa) c.tipos.push(l.tropa); if (c.tipos.length > 14) c.tipos.shift(); }
    if (l.tipo === 'adversarias_abatidas') {
      // o lance diz quem abateu: a torre (o CI verde) ou o herói (teste que passa, correção, tarefa destravada)
      const r = ROTA_IDX[l.rota];
      api.ultimoAbate[r] = { por: l.por, heroi: l.heroi, t: arena.relogio.tela };
    }
  }));
  desliga.push(arena.aoReinicio((ret) => { ondas.clear(); advs.clear(); chegadas.clear(); for (const c of cercos) { c.tropas.length = 0; c.tipos.length = 0; } sincronizar(ret, true); }));
  sincronizar(arena.retrato(), true);

  // o alvo do cerco de cada rota: a primeira torre deles de pé na rota (de fora para dentro); sem torre, o Núcleo
  const torresDe = (r) => arena.construcoes.torres.filter((t) => t.lado === 'eles' && t.rota === r).sort((a, b) => a.tier - b.tier);
  function alvoCerco(r) {
    const est = arena.palco().estado;
    for (const T of torresDe(r)) { const e = est.torres.find((x) => x.id === T.id); if (e && !e.caida) return { x: T.pos[0], z: T.pos[1], id: T.id, raio: 4.2 }; }
    const tn = arena.construcoes.torres.filter((t) => t.lado === 'eles' && t.rota === -1).map((T) => ({ T, e: est.torres.find((x) => x.id === T.id) })).find((x) => !x.e.caida);
    if (tn) return { x: tn.T.pos[0], z: tn.T.pos[1], id: tn.T.id, raio: 4.2 };
    const n = arena.planta.NUCLEO.eles; return { x: n[0], z: n[1], id: 'nucleo-eles', raio: 9 };
  }

  // ---------- o quadro ----------
  let nQ = 0;
  const desenha = { lista: [] };
  function poe(lado, arquivo, pose, fase, x, y, z, rumo, k, corU, dist, inclina = 0, esc = 1) {
    // nossas tropas: `arquivo` é o tipo da onda (feat, fix…): o corpo e o passo dele
    desenha.lista.push({ lado, arquivo, pose, fase, x, y, z, rumo, k, cor: corU, dist, inclina, esc });
  }
  function atualizar(dt, t) {
    const ret = arena.retrato();
    if (ret && ret !== ultimoRetrato) sincronizar(ret, false);
    const est = arena.palco().estado;
    pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pv);
    const cp = cam.position;
    desenha.lista.length = 0;
    // frentes por rota (para o choque: cada unidade da frente olha e bate na do outro lado)
    const frenteNossa = [-1, -1, -1], frenteDeles = [2, 2, 2];
    for (const w of ondas.values()) if (!w.saindo) frenteNossa[w.rota] = Math.max(frenteNossa[w.rota], w.f);
    for (const b of advs.values()) if (!b.morte) frenteDeles[b.rota] = Math.min(frenteDeles[b.rota], b.f);
    // rodada 3: a linha de contato de cada rota. O centro é o meio das duas frentes da partida; ele anda para o lado
    // de quem tem menos tropas no choque (as ondas e as falhas, da partida), devagar, até LINHA_MAX
    const nosC = [0, 0, 0], elesC = [0, 0, 0], pNos = [-1, -1, -1], pEles = [2, 2, 2], centro = [null, null, null];
    for (const w of ondas.values()) if (w.estado === 'choque' && !w.saindo) { nosC[w.rota] += w.n; pNos[w.rota] = Math.max(pNos[w.rota], w.fAlvo - FRENTE); }
    for (const b of advs.values()) if (b.estado === 'choque' && !b.morte) { elesC[b.rota] += b.n; pEles[b.rota] = Math.min(pEles[b.rota], b.fAlvo + FRENTE); }
    for (let r = 0; r < 3; r++) {
      if (nosC[r] && elesC[r]) {
        const vt = (nosC[r] - elesC[r]) / (nosC[r] + elesC[r]); vantagem[r] = vt;
        linha[r] = Math.max(-LINHA_MAX, Math.min(LINHA_MAX, linha[r] + Math.sign(vt) * (0.35 + Math.abs(vt)) * LINHA_VEL * dt));
        centro[r] = (pNos[r] + pEles[r]) / 2 + linha[r] / compDe(r);
      } else { vantagem[r] = 0; linha[r] *= Math.max(0, 1 - dt * 0.8); }
    }
    for (let r = 0; r < 3; r++) {
      const m = riscos[r];
      if (centro[r] == null) { m.material.opacity = Math.max(0, m.material.opacity - dt); m.visible = m.material.opacity > 0.01; continue; }
      const q = naRota(r, centro[r], 0), y = alturaEm(q.x, q.z);
      m.position.set(q.x, y + 0.06, q.z); m.rotation.y = Math.atan2(q.dx, q.dz); m.scale.set(7.5, 1, 1.6);
      m.material.opacity = Math.min(0.42, m.material.opacity + dt); m.visible = true;
    }
    // o golpe acerta alguém: a tropa da frente do outro lado mais perto do ponto do golpe
    const oponente = (lado, r, x, z) => {
      let m = null, md = 16;
      for (const B of lado === 'nos' ? advs.values() : ondas.values()) {
        if (B.rota !== r || B.estado !== 'choque' || B.morte || B.saindo) continue;
        for (const u of B.unidades) { if (u.fila !== 0 || u.caiu) continue; const d = (u.x - x) ** 2 + (u.z - z) ** 2; if (d < md) { md = d; m = u; } }
      }
      return m;
    };
    // a fase do golpe passou pelo instante do impacto neste quadro?
    const passouImpacto = (u, ph) => { const d = (ph - u.ph + 1) % 1; return d < 0.5 && ((ph - IMPACTO + 1) % 1) < d; };
    const avanco = (ph) => (ph > 0.3 && ph < 0.68 ? 0.42 * Math.sin(((ph - 0.3) / 0.38) * Math.PI) : 0); // o passo à frente do golpe
    barrasLista.length = 0;
    const comBarra = arena.camera.zoom >= BARRA_ZOOM;
    // rodada 2: várias ondas no mesmo choque ficam lado a lado na rota (cada uma com a sua frente e o seu
    // estandarte), em vez de empilhadas no mesmo ponto: duas ondas contra duas falhas se leem como duas brigas
    const faixa = (lista) => { const porRota = [[], [], []]; for (const x of lista) porRota[x.rota].push(x); for (const L of porRota) { L.sort((a, b) => String(a.id).localeCompare(String(b.id))); L.forEach((x, k) => { const alvoLat = L.length > 1 ? (k - (L.length - 1) / 2) * Math.min(3.4, 7 / L.length) : 0; x.latOff = x.latOff == null ? alvoLat : x.latOff + (alvoLat - x.latOff) * Math.min(1, dtFaixa * 1.5); x.latK = L.length > 1 ? 0.62 : 1; }); } };
    const dtFaixa = dt;
    faixa([...ondas.values()].filter((w) => w.estado === 'choque' && !w.saindo));
    faixa([...advs.values()].filter((b) => b.estado === 'choque' && !b.morte));
    for (const w of ondas.values()) if (!(w.estado === 'choque' && !w.saindo)) { w.latOff = (w.latOff || 0) * Math.max(0, 1 - dt * 1.5); w.latK = 1; }

    // nossas ondas
    // (episódio: com a guarda na travessia, as ondas que iam além param do nosso lado, uma atrás da outra)
    const paradaEp = new Map();
    // (todas as da rota, as que esperavam longe da água também: o trabalho novo se junta diante da guarda, 3:12)
    if (ep) for (let r = 0; r < 3; r++) { if (!temGuarda(r)) continue; [...ondas.values()].filter((w) => w.rota === r && !w.saindo && w.f < 0.5).sort((a, b) => String(a.id).localeCompare(String(b.id), 'pt', { numeric: true })).forEach((w, k) => paradaEp.set(w, fParada(r) - k * 4.2 / compDe(r))); }
    for (const w of [...ondas.values()]) {
      const comp = compDe(w.rota);
      let alvo = paradaEp.has(w) ? paradaEp.get(w) : w.fAlvo, ac = null;
      // no choque as duas frentes se encontram de verdade (a partida as segura a 0,03 uma da outra): cada uma anda até a outra
      if (w.estado === 'choque' && !w.saindo && centro[w.rota] != null) alvo = centro[w.rota] - 1.1 / comp;
      else if (w.estado === 'choque' && !w.saindo && frenteDeles[w.rota] < 2) alvo = frenteDeles[w.rota] - 1.6 / comp;
      if (w.saindo === 'cerco') { ac = alvoCerco(w.rota); }
      if (w.saindo === 'recua') alvo = 0.04;
      // (júri da rodada 1 do episódio: o episódio comprime horas em segundos; a onda alcança a partida mais depressa e chega
      // à travessia dentro do plano que a mostra, 3:12)
      if (!ac) { const d = alvo - w.f; w.f += Math.sign(d) * Math.min(Math.abs(d), (ep ? VEL_VIS_EP : VEL_VIS) * (w.saindo === 'recua' ? 1.4 : 1) * dt); }
      w.alfa = Math.min(1, w.alfa + dt * 2);
      if (w.saindo === 'recua') { w.fade = (w.fade || 0) + dt / 3; if (w.fade >= 1) { ondas.delete(w.id); continue; } }
      const lutando = w.estado === 'choque' && !w.saindo && Math.abs(w.f - alvo) < 0.004;
      const parado = !w.saindo && Math.abs(w.f - (paradaEp.has(w) ? alvo : w.fAlvo)) < 0.002;
      let chegaram = 0;
      w.unidades.forEach((u, i) => {
        let p;
        if (ac) {
          // a caminho do cerco: cada tropa vai para o seu lugar em volta da torre
          const lugar = cercos[w.rota].tropas.length + i, a = (lugar * 2.39996) % (Math.PI * 2), rr = ac.raio + 0.8 + (lugar % 3) * 0.9;
          const ax = ac.x + Math.cos(a) * rr, az = ac.z + Math.sin(a) * rr;
          if (u.x === 0 && u.z === 0) { const q = naRota(w.rota, w.f - u.atras / comp, u.lat); u.x = q.x; u.z = q.z; }
          const dx = ax - u.x, dz = az - u.z, d = Math.hypot(dx, dz), passo = VEL_VIS * comp * dt;
          if (d > 0.3) { u.x += dx / d * Math.min(d, passo); u.z += dz / d * Math.min(d, passo); u.rumo = Math.atan2(dx, dz); } else chegaram++;
          p = { x: u.x, z: u.z };
        } else {
          const q = naRota(w.rota, w.f - (w.saindo === 'recua' ? -1 : 1) * u.atras / comp, u.lat * (w.latK || 1) + (w.latOff || 0));
          p = q; u.x = q.x; u.z = q.z; u.rumo = Math.atan2(q.dx, q.dz) + (w.saindo === 'recua' ? Math.PI : 0);
        }
        const y = alturaEm(p.x, p.z);
        u.golpe = Math.max(0, u.golpe - dt * 3);
        const pose = lutando && i < 6 ? 'luta' : parado && !lutando ? 'espera' : 'anda';
        const corU = cor.set(TROPA[w.tropa]?.cor || '#ffffff'), D = CORPOS[w.tropa] || CORPOS.feat;
        // rodada 3: a frente bate e avança no golpe; quem leva dá um tranco e um passo atrás (u.tranco)
        u.tranco = Math.max(0, u.tranco - dt * 2.6);
        if (pose !== 'luta') u.vida = Math.min(1, u.vida + dt * 0.08);
        let inclina = 0;
        if (pose === 'luta') {
          const ph = (t * D.golpe + u.fase) % 1;
          if (u.fila === 0) {
            if (passouImpacto(u, ph)) {
              const fx = p.x + Math.sin(u.rumo) * 1.2, fz = p.z + Math.cos(u.rumo) * 1.2;
              soltar(fx, y + 1.0, fz, 3, '#fff0b0', 3.2, 0.13, 0.35); brilho(fx, y + 1.1, fz, 1.5, TROPA[w.tropa]?.cor || '#fff0b0', 0.3);
              const o = oponente('nos', w.rota, fx, fz); if (o) { o.tranco = 1; o.vida = Math.max(0.12, o.vida - 0.08 - 0.12 * Math.max(0, vantagem[w.rota])); }
            }
            const emp = avanco(ph) - 0.62 * Math.sin(Math.min(1, u.tranco) * Math.PI * 0.5);
            p = { ...p, x: p.x + Math.sin(u.rumo) * emp, z: p.z + Math.cos(u.rumo) * emp }; u.x = p.x; u.z = p.z;
            inclina = -0.38 * u.tranco;
            if (comBarra && barrasLista.length < MAXB) barrasLista.push({ x: p.x, y: y + 2.75, z: p.z, vida: u.vida, lado: 'nos' });
          }
          u.ph = ph;
        }
        if (w.tropa === 'docs' && (w.fade || 0) < 0.5) brilhoQuadro(p.x, y + 2.7, p.z, 1.1, '#ffd890'); // a lanterna dos escribas acesa
        poe('nos', w.tropa, pose, (t * (pose === 'luta' ? D.golpe : D.passo) + u.fase) % 1, p.x, y, p.z, u.rumo, (1 - (w.fade || 0)) * w.alfa, corU.clone(), cp.distanceTo(v.set(p.x, y + 1, p.z)), inclina);
      });
      if (ac && chegaram >= w.unidades.length) {
        // juntou-se ao cerco
        for (const u of w.unidades) cercos[w.rota].tropas.push({ x: u.x, z: u.z, fase: u.fase, tropa: w.tropa, golpe: 0 });
        ondas.delete(w.id); chegadas.delete(w.id); continue;
      }
      // estandarte da onda: na primeira fila, no meio
      const u0 = w.unidades[Math.min(1, w.unidades.length - 1)];
      if (u0 && (1 - (w.fade || 0)) > 0.3) api._estandartes.push({ tipo: w.tropa, x: u0.x, z: u0.z, rumo: u0.rumo, n: w.n, rota: w.rota, s: w.f, dir: 1 });
    }

    // cerco: as tropas que chegaram batem na torre da rota; a torre treme a cada golpe
    const imediatoCerco = false;
    cercos.forEach((c, r) => {
      // o cerco recua (PR fechado sem mesclar) ou encolhe: as tropas a mais voltam e somem
      while (c.tropas.length > Math.max(c.alvo, 0) && c.tropas.length) { const u = c.tropas.pop(); u.recua = 0; (c.recuando ||= []).push(u); }
      const ac = alvoCerco(r);
      const tr = est.torres.find((x) => x.id === ac.id);
      // o cerco que a partida já tem e a tela não (pulo com ?t=, ou ondas que engrossaram o cerco sem andar até lá):
      // depois de 2 s de diferença, as tropas que faltam entram pela rota, atrás do cerco
      const aCaminho = [...ondas.values()].filter((w) => w.rota === r && w.saindo === 'cerco').reduce((s2, w) => s2 + w.unidades.length, 0);
      const falta = c.alvo - c.tropas.length - aCaminho;
      c.faltaDesde = falta > 0 ? (c.faltaDesde ?? arena.relogio.tela) : null;
      if (falta > 0 && (c.imediato || arena.relogio.tela - c.faltaDesde > 2)) {
        const tipos = c.tipos.length ? c.tipos : ['feat'];
        for (let k = 0; k < falta; k++) { const i = c.tropas.length, a = (i * 2.39996) % (Math.PI * 2), rr = ac.raio + 0.8 + (i % 3) * 0.9; const px = c.imediato ? ac.x + Math.cos(a) * rr : naRota(r, 0.62, 0).x, pz = c.imediato ? ac.z + Math.sin(a) * rr : naRota(r, 0.62, 0).z; c.tropas.push({ x: px + (rnd() - 0.5) * 2, z: pz + (rnd() - 0.5) * 2, fase: rnd(), tropa: tipos[k % tipos.length], golpe: 0 }); }
        c.faltaDesde = null;
      }
      c.imediato = false;
      // rodada 2: a torre caiu e o alvo mudou: o cerco avança passando por cima do entulho dela (cada tropa vai
      // primeiro ao monte, um pouco espalhada, sobe nele e desce do outro lado, a caminho da torre seguinte)
      if (c.alvoId && c.alvoId !== ac.id && !imediatoCerco) { const T0 = arena.construcoes.torres.find((x) => x.id === c.alvoId); if (T0) { c.entulho = { x: T0.pos[0], z: T0.pos[1] }; c.tropas.forEach((u, i) => { u.via = { x: T0.pos[0] + ((i % 5) - 2) * 0.9, z: T0.pos[1] + (Math.floor(i / 5) - 1) * 0.9, espera: 2.1 + i * 0.07 }; }); } }
      c.alvoId = ac.id;
      c.tropas.forEach((u, i) => {
        const a = (i * 2.39996) % (Math.PI * 2), rr = ac.raio + 0.8 + (i % 3) * 0.9;
        let ax = ac.x + Math.cos(a) * rr, az = ac.z + Math.sin(a) * rr;
        // a torre ainda está tombando (2,1 s): a tropa recua um passo e espera; depois vai ao entulho
        if (u.via) { u.via.espera -= dt; if (u.via.espera > 0) { ax = u.x; az = u.z; } else { ax = u.via.x; az = u.via.z; if (Math.hypot(ax - u.x, az - u.z) < 0.6) u.via = null; } }
        const dx = ax - u.x, dz = az - u.z, d = Math.hypot(dx, dz), passo = VEL_VIS * (u.via ? 200 : 260) * dt;
        let pose = 'luta';
        if (d > 0.3) { u.x += dx / d * Math.min(d, passo); u.z += dz / d * Math.min(d, passo); pose = 'anda'; u.rumo = Math.atan2(dx, dz); }
        else if (u.via) pose = 'espera';
        else u.rumo = Math.atan2(ac.x - u.x, ac.z - u.z);
        let y = alturaEm(u.x, u.z);
        // em cima do monte de entulho, o passo sobe (o monte não está no relevo)
        if (c.entulho) { const de = Math.hypot(u.x - c.entulho.x, u.z - c.entulho.z); if (de < 4.5) y += 1.1 * (1 - de / 4.5) ** 0.7; }
        if (pose === 'luta' && ((t * 1.1 + u.fase) % 1) < dt * 1.1 + 0.001) {
          if (tr) tr.golpe = Math.min(1, (tr.golpe || 0) + 0.25);
          soltar(u.x + Math.sin(u.rumo) * 1.1, y + 1.2, u.z + Math.cos(u.rumo) * 1.1, 2, '#ffe2a0', 2.6, 0.12, 0.3);
          brilho(u.x + Math.sin(u.rumo) * 1.1, y + 1.3, u.z + Math.cos(u.rumo) * 1.1, 1.3, '#ffd88a', 0.28);
        }
        poe('nos', u.tropa, pose, (t * (pose === 'luta' ? CORPOS[u.tropa]?.golpe || 1.1 : CORPOS[u.tropa]?.passo || 1.5) + u.fase) % 1, u.x, y, u.z, u.rumo, 1, cor.set(TROPA[u.tropa]?.cor || '#ffffff').clone(), cp.distanceTo(v.set(u.x, y + 1, u.z)));
      });
      if (c.tropas.length) api._estandartes.push({ tipo: c.tropas[0].tropa, x: c.tropas[0].x, z: c.tropas[0].z, rumo: c.tropas[0].rumo || 0, n: c.tropas.length, rota: r, cerco: true });
      if (c.recuando) c.recuando = c.recuando.filter((u) => {
        u.recua += dt / 3; if (u.recua >= 1) return false;
        const p = naRota(r, 0.3, 0), dx = p.x - u.x, dz = p.z - u.z, d = Math.hypot(dx, dz) || 1;
        u.x += dx / d * 5 * dt; u.z += dz / d * 5 * dt; u.rumo = Math.atan2(dx, dz);
        const y = alturaEm(u.x, u.z);
        poe('nos', u.tropa, 'anda', (t * 1.5 + u.fase) % 1, u.x, y, u.z, u.rumo, 1 - u.recua, cor.set(TROPA[u.tropa]?.cor || '#fff').clone(), cp.distanceTo(v.set(u.x, y + 1, u.z)));
        return true;
      });
    });

    // adversárias
    for (const b of [...advs.values()]) {
      const comp = compDe(b.rota);
      if (!b.morte) { const fa = b.estado === 'choque' && centro[b.rota] != null ? centro[b.rota] + 1.1 / comp : b.estado === 'choque' && frenteNossa[b.rota] > -1 ? frenteNossa[b.rota] + 1.6 / comp : b.fAlvo; const d = fa - b.f; b.f += Math.sign(d) * Math.min(Math.abs(d), VEL_VIS * dt); }
      b.alfa = Math.min(1, b.alfa + dt * 2);
      if (ep) b.surge = Math.min(1, (b.surge ?? 1) + dt / 1.1);
      // (episódio: quando a regra destrava, a tropa se desfaz em areia, sem golpe nem tiro: ninguém luta no episódio)
      if (b.morte && ep && b.morte.t === 0) b.morte.desfaz = true;
      if (b.morte && b.morte.desfaz) b.morte.t += dt;
      else if (b.morte) {
        if (b.morte.t === 0) {
          // quem abateu: a torre (CI verde) manda os tiros (torres.js lê `api.abatidas`); o herói, o golpe (herois.js)
          const ab = api.ultimoAbate[b.rota];
          b.morte.por = ab && arena.relogio.tela - ab.t < 2 ? ab.por : 'heroi';
          api.abatidas.push({ rota: b.rota, por: b.morte.por, heroi: ab?.heroi, x: b.unidades[0]?.x, z: b.unidades[0]?.z, t: arena.relogio.tela, ids: b.unidades });
        }
        b.morte.t += dt;
      }
      const lutando = !ep && b.estado === 'choque' && !b.morte && frenteNossa[b.rota] > -1 && Math.abs(b.f - frenteNossa[b.rota]) < 0.03;
      const pressiona = !ep && b.estado === 'pressiona' && !b.morte && Math.abs(b.f - b.fAlvo) < 0.004;
      const deGuarda = ep && !b.morte && Math.abs(b.f - b.fAlvo) < 0.004;
      const sobe = ep ? 1 - Math.pow(1 - Math.min(1, b.surge ?? 1), 3) : 1;
      if (ep && (b.surge ?? 1) < 1 && !b.poeira) { b.poeira = true; for (const u of b.unidades) { const q0 = naRota(b.rota, b.f + u.atras / comp, -u.lat); soltar(q0.x, alturaEm(q0.x, q0.z) + 0.3, q0.z, 4, '#9a7ab8', 2.2, 0.16, 0.9); } }
      let mortos = 0;
      // rodada 3: no abate a fila da frente cai primeiro, para trás, e a fila de trás dá um passo e ocupa o lugar
      // antes de cair também (0,6 s entre uma fila e a outra, 0,12 s dentro da fila)
      const inicioQueda = (u) => 0.25 + u.fila * 0.6 + u.col * 0.12;
      let primeiraViva = 9;
      if (b.morte) for (const u of b.unidades) if (b.morte.t < inicioQueda(u)) primeiraViva = Math.min(primeiraViva, u.fila);
      b.unidades.forEach((u, i) => {
        if (b.morte?.desfaz) {
          // a areia: cada uma afunda e some, a da frente primeiro; uns grãos sobem no começo
          const kd = Math.min(1, Math.max(0, (b.morte.t - 0.08 * i) / 1.4));
          if (kd >= 1) { mortos++; return; }
          const y = alturaEm(u.x, u.z);
          if (kd > 0 && !u.caiu) { u.caiu = true; soltar(u.x, y + 1.0, u.z, 6, '#c9b48e', 2.4, 0.15, 1.1); }
          poe('eles', b.arquivo, 'espera', 0, u.x, y - kd * kd * 1.8, u.z, u.rumo, b.alfa * (1 - kd), cor.set('#e0b0ff').clone(), cp.distanceTo(v.set(u.x, y + 1, u.z)), 0, 1.25);
          return;
        }
        const km = b.morte ? Math.min(1, Math.max(0, (b.morte.t - inicioQueda(u)) / 1.3)) : 0;
        if (km >= 1) { mortos++; return; }
        u.tranco = Math.max(0, u.tranco - dt * 2.6);
        u.av += ((b.morte && primeiraViva < 9 ? primeiraViva * 1.75 : 0) - u.av) * Math.min(1, dt * 5);
        const q = naRota(b.rota, b.f + (u.atras - u.av) / comp, -u.lat * (b.latK || 1) + (b.latOff || 0));
        if (!b.morte || km === 0) { u.x = q.x; u.z = q.z; u.rumo = Math.atan2(-q.dx, -q.dz); }
        const y = alturaEm(u.x, u.z);
        if (km > 0 && !u.caiu) { u.caiu = true; soltar(u.x, y + 1.0, u.z, 7, '#f2ead8', 4.5, 0.15, 0.8); soltar(u.x, y + 1.2, u.z, 4, '#c58bff', 3, 0.12, 0.5); brilho(u.x, y + 1.1, u.z, 2.6, '#d9a8ff', 0.5); }
        const pose = km > 0 ? 'morre' : deGuarda ? 'espera' : (lutando && i < 6) || pressiona ? 'luta' : 'anda';
        let px = u.x, pz = u.z, inclina = 0;
        const ph = (t * 1.3 + u.fase) % 1;
        if (pose === 'luta' && lutando && u.fila === 0) {
          if (passouImpacto(u, ph)) {
            const fx = u.x + Math.sin(u.rumo) * 1.2, fz = u.z + Math.cos(u.rumo) * 1.2;
            soltar(fx, y + 1.0, fz, 2, '#d9b0ff', 2.8, 0.12, 0.3); brilho(fx, y + 1.1, fz, 1.2, '#c07cff', 0.25);
            const o = oponente('eles', b.rota, fx, fz); if (o) { o.tranco = 1; o.vida = Math.max(0.3, o.vida - 0.06 - 0.1 * Math.max(0, -vantagem[b.rota])); }
          }
          const emp = avanco(ph) - 0.62 * Math.sin(Math.min(1, u.tranco) * Math.PI * 0.5);
          px += Math.sin(u.rumo) * emp; pz += Math.cos(u.rumo) * emp; inclina = -0.38 * u.tranco;
          if (comBarra && barrasLista.length < MAXB) barrasLista.push({ x: px, y: y + 2.85, z: pz, vida: u.vida, lado: 'eles' });
        } else if (pose === 'luta' && pressiona && ((t * 1.2 + u.fase) % 1) < dt * 1.2 + 0.001) { soltar(u.x + Math.sin(u.rumo), y + 1.0, u.z + Math.cos(u.rumo), 2, '#d9b0ff', 2.8, 0.12, 0.3); brilho(u.x + Math.sin(u.rumo), y + 1.1, u.z + Math.cos(u.rumo), 1.2, '#c07cff', 0.25); }
        u.ph = ph;
        // a queda: o golpe joga para trás (escorrega 0,7), deita e só no fim afunda e some
        let afunda = 0, k = b.alfa;
        if (km > 0) { const atras = 0.7 * Math.min(1, km / 0.35); px -= Math.sin(u.rumo) * atras; pz -= Math.cos(u.rumo) * atras; afunda = Math.max(0, (km - 0.72) / 0.28) ** 2 * 0.7; k *= 1 - Math.max(0, (km - 0.72) / 0.28); }
        if (ep) { afunda += (1 - sobe) * 2.4; k *= Math.min(1, sobe * 1.6); }
        poe('eles', b.arquivo, pose, km > 0 ? Math.min(0.999, km / 0.6) : ph, px, y - afunda, pz, u.rumo, k, cor.set(ep ? '#e0b0ff' : COR_ADV).clone(), cp.distanceTo(v.set(px, y + 1, pz)), inclina, ep ? 1.25 : 1);
      });
      // (episódio: o estandarte da guarda, na fila do meio, de pé enquanto a tropa está)
      if (ep && !b.morte && sobe > 0.3) { const u0 = b.unidades[Math.min(1, b.unidades.length - 1)]; if (u0) api._estandartes.push({ tipo: 'adv', x: u0.x, z: u0.z, rumo: u0.rumo, n: b.n, adv: true, alto: 1.35 }); }
      if (b.morte && mortos >= b.unidades.length) advs.delete(b.id);
    }

    // vitrine (laboratório, ?lab=): unidades postas à mão para as fotos de prova; não vem da partida
    for (const u of api.vitrine) { const y = alturaEm(u.x, u.z); poe(u.lado || 'nos', u.tipo, u.pose || 'anda', u.fase ?? ((t * (u.pose === 'luta' ? CORPOS[u.tipo]?.golpe || 1.2 : CORPOS[u.tipo]?.passo || 1.5) + (u.f0 || 0)) % 1), u.x, y, u.z, u.rumo || 0, 1, cor.set(u.lado === 'eles' ? '#ffffff' : TROPA[u.tipo]?.cor || '#fff').clone(), cp.distanceTo(v.set(u.x, y + 1, u.z))); if (u.estandarte) api._estandartes.push({ tipo: u.tipo, x: u.x, z: u.z, rumo: u.rumo || 0, n: u.n || 1 }); }

    // ---------- desenhar: as mais perto assadas, as outras o boneco ----------
    for (const q of malhas) q.n = 0;
    for (const LT of Object.values(longeTipo)) LT.n = 0;
    let nl = 0, nd = 0;
    const L = desenha.lista;
    const perto = L.filter((d) => d.dist < PERTO && fr.containsPoint(v.set(d.x, d.y + 1, d.z))).sort((a, b) => a.dist - b.dist).slice(0, api.perto_max);
    const setPerto = new Set(perto);
    for (const d of L) {
      if (d.k <= 0.01) continue;
      if (!fr.containsPoint(v.set(d.x, d.y + 1, d.z)) && !fr.containsPoint(v.set(d.x, d.y, d.z))) continue;
      if (setPerto.has(d)) {
        const C = d.lado === 'nos' ? corpo[d.arquivo] || corpo.feat : corpo[d.arquivo];
        const lista = C[d.pose] || C.anda;
        const q = lista[Math.floor(d.fase * lista.length) % lista.length];
        if (q.n >= MAXI) continue;
        o3.position.set(d.x, d.y, d.z); o3.rotation.set(d.inclina || 0, d.rumo, 0, 'YXZ'); o3.scale.setScalar(q.escala * (d.esc || 1) * (d.pose === 'morre' ? 1 : 0.4 + 0.6 * d.k)); o3.updateMatrix(); o3.rotation.order = 'XYZ';
        q.m.setMatrixAt(q.n, o3.matrix);
        // nossas tropas: a armadura ganha a cor do tipo (mistura com o branco para o modelo não virar borrão)
        // (no episódio, a guarda deles leva o lilás: de perto ela não se confunde com a pedra do vau)
        q.m.setColorAt(q.n, d.lado === 'nos' ? cor.set('#ffffff').lerp(d.cor, 0.85) : ep ? cor.set('#e0b0ff') : cor.set('#ffffff'));
        q.n++;
      } else {
        o3.position.set(d.x, d.y - (1 - d.k) * 0.8, d.z); o3.rotation.set(d.pose === 'morre' ? -Math.min(1.4, d.fase * 1.6) : 0, d.rumo, 0, 'YXZ'); o3.scale.setScalar(1.25 * (0.5 + 0.5 * d.k)); o3.updateMatrix(); o3.rotation.order = 'XYZ';
        const LT = d.lado === 'nos' ? longeTipo[d.arquivo] || longeTipo.feat : null;
        if (LT) { if (LT.n < MAXI) { LT.m.setMatrixAt(LT.n, o3.matrix); LT.m.setColorAt(LT.n, cor.copy(BRANCA).multiplyScalar(0.55 + 0.45 * d.k)); LT.n++; } }
        else if (nl < longe.instanceMatrix.count) { longe.setMatrixAt(nl, o3.matrix); longe.setColorAt(nl, d.cor); nl++; }
      }
      // disco: sombra de contato de perto; de longe, a mancha na cor do time
      if (nd < discos.instanceMatrix.count) {
        const longeK = Math.min(1, Math.max(0, (cp.y - 120) / 80));
        const advEp = ep && d.lado === 'eles';
        o3.position.set(d.x, d.y + 0.08, d.z); o3.rotation.set(0, 0, 0); o3.scale.setScalar((advEp ? 2.4 : 1.6 + longeK * 1.8) * d.k); o3.updateMatrix();
        discos.setMatrixAt(nd, o3.matrix); discos.setColorAt(nd, cor.set(d.lado === 'nos' ? '#ffc83a' : '#b060ff').multiplyScalar(advEp ? 1.15 : 0.55 + 0.45 * longeK)); nd++; // o disco do time sob cada tropa: o lado se lê de perto e de longe
      }
    }
    discos.material.blending = cp.y > 120 ? THREE.NormalBlending : THREE.NormalBlending;
    for (const q of malhas) { q.m.count = q.n; q.m.visible = q.n > 0; if (q.n) { q.m.instanceMatrix.needsUpdate = true; q.m.instanceColor.needsUpdate = true; } }
    longe.count = nl; longe.visible = nl > 0; longe.instanceMatrix.needsUpdate = true; longe.instanceColor.needsUpdate = true;
    for (const LT of Object.values(longeTipo)) { LT.m.count = LT.n; LT.m.visible = LT.n > 0; if (LT.n) { LT.m.instanceMatrix.needsUpdate = true; LT.m.instanceColor.needsUpdate = true; } }
    discos.count = nd; discos.visible = nd > 0; discos.instanceMatrix.needsUpdate = true; discos.instanceColor.needsUpdate = true;

    // estandartes
    let nh = 0;
    for (const b of Object.values(bandeiras)) b.n = 0;
    for (const e of api._estandartes) {
      const B = bandeiras[e.tipo]; if (!B || nh >= 64 || B.n >= 32) continue;
      const y = alturaEm(e.x, e.z), longeK = Math.min(1.8, Math.max(1, cp.distanceTo(v.set(e.x, y, e.z)) / 90)) * (e.alto || 1);
      const hx = e.x - Math.cos(e.rumo) * 0.55, hz = e.z + Math.sin(e.rumo) * 0.55;
      o3.position.set(hx, y, hz); o3.rotation.set(0, 0, 0); o3.scale.set(longeK, 3.6 * longeK, longeK); o3.updateMatrix(); hastes.setMatrixAt(nh++, o3.matrix);
      const balanca = Math.sin(t * 3 + e.x) * 0.12;
      o3.position.set(hx + 0.66 * longeK, y + 3.05 * longeK, hz); o3.rotation.set(0, balanca, 0); o3.scale.setScalar(1.25 * longeK); o3.updateMatrix();
      B.m.setMatrixAt(B.n, o3.matrix);
      o3.scale.setScalar(1.25 * longeK * 1.18); o3.position.z -= 0.03; o3.updateMatrix();
      B.contorno.setMatrixAt(B.n, o3.matrix); B.n++;
    }
    hastes.count = nh; hastes.visible = nh > 0; hastes.instanceMatrix.needsUpdate = true;
    for (const B of Object.values(bandeiras)) { for (const m of [B.m, B.contorno]) { m.count = B.n; m.visible = B.n > 0; m.instanceMatrix.needsUpdate = true; } }

    // barras de vida (vista de perto)
    {
      barras.material.uniforms.uTela.value.set(innerWidth, innerHeight);
      const aV = barras.geometry.attributes.aVida, aC = barras.geometry.attributes.aCor;
      let nb = 0;
      for (const b of barrasLista) {
        v.set(b.x, b.y, b.z); if (!fr.containsPoint(v)) continue;
        o3.position.copy(v); o3.rotation.set(0, 0, 0); o3.scale.setScalar(1); o3.updateMatrix(); barras.setMatrixAt(nb, o3.matrix);
        aV.setX(nb, b.vida); const c = COR_BARRA[b.lado]; aC.setXYZ(nb, c.r, c.g, c.b); nb++;
      }
      barras.count = nb; barras.visible = nb > 0; barras.instanceMatrix.needsUpdate = true; aV.needsUpdate = aC.needsUpdate = true;
    }

    // placas de contagem (de longe): uma por onda, atrás do estandarte
    const alfa = Math.min(1, Math.max(0, (cp.y - 150) / 50));
    placas.material.uniforms.uAlfa.value = alfa; placas.material.uniforms.uTela.value.set(innerWidth, innerHeight);
    let np = 0;
    if (alfa > 0) {
      const aNum = placas.geometry.attributes.aNum, aCor = placas.geometry.attributes.aCor;
      const blocos = [...api._estandartes.filter((e) => !e.adv).map((e) => ({ x: e.x, z: e.z, n: e.n, c: '#ffc83a', f: 0 })), ...[...advs.values()].filter((b) => !b.morte).map((b) => { const u = b.unidades[0]; return { x: u.x, z: u.z, n: b.n, c: '#b77cff', f: 1 }; })];
      const aForma = placas.geometry.attributes.aForma;
      for (const bl of blocos) {
        if (np >= 48) break;
        const y = alturaEm(bl.x, bl.z) + 4.4; v.set(bl.x, y, bl.z); if (!fr.containsPoint(v)) continue;
        o3.position.copy(v); o3.rotation.set(0, 0, 0); o3.scale.setScalar(1); o3.updateMatrix(); placas.setMatrixAt(np, o3.matrix);
        aNum.setX(np, Math.min(16, bl.n)); aForma.setX(np, bl.f); cor.set(bl.c); aCor.setXYZ(np, cor.r, cor.g, cor.b); np++;
      }
      aNum.needsUpdate = aCor.needsUpdate = aForma.needsUpdate = true;
    }
    placas.count = np; placas.visible = np > 0; placas.instanceMatrix.needsUpdate = true;
    api._estandartes.length = 0;

    // partículas
    let nf = 0;
    for (let i = particulas.length - 1; i >= 0; i--) {
      const p = particulas[i]; p.vida += dt; if (p.vida >= p.dur) { particulas.splice(i, 1); continue; }
      p.vy -= 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const k = 1 - p.vida / p.dur;
      o3.position.set(p.x, p.y, p.z); o3.rotation.set(p.vida * 9, p.vida * 7, 0); o3.scale.setScalar(p.tam * (0.4 + k)); o3.updateMatrix();
      faiscas.setMatrixAt(nf, o3.matrix); faiscas.setColorAt(nf, p.cor); nf++;
    }
    faiscas.count = nf; faiscas.visible = nf > 0; faiscas.instanceMatrix.needsUpdate = true; faiscas.instanceColor.needsUpdate = true;
    // halos: os que duram (golpes) e os de um quadro (projéteis), virados para a câmera
    let nh2 = 0; o3.quaternion.copy(cam.quaternion);
    for (let i = brilhos.length - 1; i >= 0; i--) {
      const b = brilhos[i]; b.t += dt; if (b.t >= b.dur) { brilhos.splice(i, 1); continue; }
      const k = b.t / b.dur, sc = b.tam * (0.6 + 0.6 * Math.sin(Math.min(1, k * 2.5) * Math.PI / 2)) * (1 - k * 0.3);
      if (nh2 < MAXH) { o3.position.set(b.x, b.y, b.z); o3.scale.setScalar(sc); o3.updateMatrix(); halos.setMatrixAt(nh2, o3.matrix); halos.setColorAt(nh2, cor.copy(b.cor).multiplyScalar(1 - k * k)); nh2++; }
    }
    for (const b of doQuadro) { if (nh2 >= MAXH) break; o3.position.set(b.x, b.y, b.z); o3.scale.setScalar(b.tam); o3.updateMatrix(); halos.setMatrixAt(nh2, o3.matrix); halos.setColorAt(nh2, cor.set(b.cor)); nh2++; }
    doQuadro.length = 0; o3.quaternion.identity();
    halos.count = nh2; halos.visible = nh2 > 0; halos.instanceMatrix.needsUpdate = true; halos.instanceColor.needsUpdate = true;
    nQ++;
  }
  desliga.push(arena.aoQuadro(atualizar));

  const api = {
    linha, vantagem, _estandartes: [], vitrine: [], perto_max: PERTO_MAX, ultimoAbate: [null, null, null], abatidas: [],
    soltar, novaUnidade, brilho, brilhoQuadro,
    /** Unidades vivas perto de (x, z), para a torre atirar e o herói bater. lado: 'nos' ou 'eles'. */
    perto(x, z, raio, lado) {
      const out = [];
      if (lado === 'eles') { for (const b of advs.values()) if (!b.morte) for (const u of b.unidades) if ((u.x - x) ** 2 + (u.z - z) ** 2 < raio * raio) out.push(u); }
      else {
        for (const w of ondas.values()) for (const u of w.unidades) if ((u.x - x) ** 2 + (u.z - z) ** 2 < raio * raio) out.push(u);
        for (const c of cercos) for (const u of c.tropas) if ((u.x - x) ** 2 + (u.z - z) ** 2 < raio * raio) out.push(u);
      }
      return out;
    },
    /** Para o minimapa e o diretor: os blocos na tela. */
    blocos() {
      const out = [];
      for (const w of ondas.values()) { const u = w.unidades[0]; if (u) out.push({ lado: 'nos', x: u.x, z: u.z, n: w.n, tipo: w.tropa, estado: w.estado, rota: w.rota, f: w.f }); }
      for (const b of advs.values()) { const u = b.unidades[0]; if (u && !b.morte) out.push({ lado: 'eles', x: u.x, z: u.z, n: b.n, estado: b.estado, rota: b.rota, f: b.f }); }
      cercos.forEach((c, r) => { if (c.tropas.length) out.push({ lado: 'nos', x: c.tropas[0].x, z: c.tropas[0].z, n: c.tropas.length, cerco: true, rota: r }); });
      return out;
    },
    frentes() { return { ondas, advs, cercos }; },
    descartar() { for (const d of desliga) d(); cena.remove(g); },
  };
  return api;
}
