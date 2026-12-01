// As construções e os objetos do mapa: torres, quartéis, Núcleos, fontes, muralhas das bases, pontes,
// covas do rio, acampamentos, ruínas, estátuas, lampiões, estandartes e cercas.
//
// Peças KayKit (CC0) em instâncias, com a escala de um mesmo mundo: herói ~2,1 de altura, torre ~9,
// quartel ~5, Núcleo ~15. Do nosso lado, construções verdes com ouro; do lado deles, as vermelhas com o
// atlas recolorido (gastas, roxo e brasa). O que é nosso de verdade (fonte, cristal do Núcleo, anel de
// runas) é feito por código, porque é onde mora o brilho com significado.
import * as THREE from 'three';
import { ESCALA_QUARTEL, R, ALTO, AGUA, LARG_ROTA, TORRES, QUARTEIS, NUCLEO, FONTE, COVAS, ACAMPAMENTOS, RUINAS, PONTES, PEDRAS, VAUS, ROTAS, naCurva, plato, S1, ladoDe } from './planta.js';
import { amostrar } from './terreno.js';
import { semente, RUIDO_GLSL } from './ruido.js';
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

// ---------- geometria por código: caixas e telhados com cor por vértice (quartel, pavilhão, canteiros) ----------
// Rodada 4: o quartel pronto (castelinho de telhado verde) se confundia com o Núcleo. O quartel agora é feito
// aqui: um salão baixo e comprido, de telhado de duas águas, com um pátio murado e o portão virado para a rota.
function pintar(g, cor) {
  const n = g.attributes.position.count, c = new THREE.Color(cor), a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
function caixa(w, h, d, x, y, z, cor, ry = 0) {
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
  if (ry) g.rotateY(ry);
  g.translate(x, y, z);
  return pintar(g, cor);
}
/** Viga entre dois pontos do plano da fachada (x, y), na profundidade z: as mãos-francesas do enxaimel. */
function viga(x0, y0, x1, y1, z, esp, prof, cor) {
  const g = new THREE.BoxGeometry(Math.hypot(x1 - x0, y1 - y0), esp, prof).toNonIndexed();
  g.rotateZ(Math.atan2(y1 - y0, x1 - x0)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, z);
  return pintar(g, cor);
}
/** Janela na fachada que olha para +z (ou -z com sz = -1): vão escuro, moldura, peitoril e duas folhas abertas. */
function janela(x, y, z, sz, c, w = 0.62, h = 0.72) {
  const P = [], e = 0.07 * sz;
  P.push(caixa(w, h, 0.1, x, y, z + e, c.vao || c.porta));
  P.push(caixa(w + 0.2, 0.12, 0.16, x, y + h / 2 + 0.06, z + e * 1.4, c.madeira), caixa(w + 0.32, 0.12, 0.24, x, y - h / 2 - 0.06, z + e * 1.6, c.pedraE));
  for (const sx of [-1, 1]) P.push(caixa(0.1, h + 0.12, 0.14, x + sx * (w / 2 + 0.05), y, z + e * 1.4, c.madeira), caixa(w * 0.5, h, 0.06, x + sx * (w * 0.75 + 0.12), y, z + e * 1.8, c.folha));
  return P;
}
/** Escudo redondo na cor do time, com aro escuro e bossa clara, pendurado na fachada (+z). */
function escudo(x, y, z, c, r = 0.44) {
  return [cilindro(r, r, 0.08, 10, x, y, z + 0.06, c.madeira, Math.PI / 2), cilindro(r * 0.84, r * 0.84, 0.06, 10, x, y, z + 0.11, c.destaque, Math.PI / 2), cilindro(r * 0.24, r * 0.3, 0.12, 6, x, y, z + 0.16, c.pedra, Math.PI / 2)];
}
function cilindro(rt, rb, h, lados, x, y, z, cor, rx = 0) {
  const g = new THREE.CylinderGeometry(rt, rb, h, lados).toNonIndexed();
  if (rx) g.rotateX(rx);
  g.translate(x, y, z);
  return pintar(g, cor);
}
/** Telhado de duas águas: cumeeira ao longo de x, beirais em ±(D/2 + beiral). Cada água em quatro faixas de
 * tom alternado (fiadas de telha ou palha), para o telhado não ler como chapa lisa de cima. */
function telhado(L, D, H, y0, beiral, cor, corOitao) {
  const x0 = -L / 2 - beiral, x1 = L / 2 + beiral, z0 = D / 2 + beiral, y1 = y0 + H, ye = y0 - beiral * H / (D / 2);
  const v = [], cs = [], base = new THREE.Color(cor), cc = new THREE.Color();
  // (rodada 5: seis fiadas por água em vez de quatro, como as telhas das peças prontas em volta)
  for (const sz of [1, -1]) for (let k = 0; k < 6; k++) {
    const a = k / 6, b = (k + 1) / 6, za = z0 * (1 - a) * sz, zb = z0 * (1 - b) * sz, ya = ye + (y1 - ye) * a, yb = ye + (y1 - ye) * b;
    const q = sz > 0 ? [x0, ya, za, x1, ya, za, x1, yb, zb, x0, ya, za, x1, yb, zb, x0, yb, zb] : [x1, ya, za, x0, ya, za, x0, yb, zb, x1, ya, za, x0, yb, zb, x1, yb, zb];
    v.push(...q);
    cc.copy(base).multiplyScalar(k % 2 ? 0.86 : 1.02);
    for (let i = 0; i < 6; i++) cs.push(cc.r, cc.g, cc.b);
  }
  const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); t.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
  const xo = L / 2 + 0.02, o = [xo, y0, D / 2, xo, y0, -D / 2, xo, y1, 0, -xo, y0, -D / 2, -xo, y0, D / 2, -xo, y1, 0];
  const og = new THREE.BufferGeometry(); og.setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); pintar(og, corOitao);
  return [t, og];
}
function juntarGeo(partes) {
  let n = 0; for (const p of partes) n += p.attributes.position.count;
  const pos = new Float32Array(n * 3), cor = new Float32Array(n * 3); let k = 0;
  for (const p of partes) { pos.set(p.attributes.position.array, k * 3); cor.set(p.attributes.color.array, k * 3); k += p.attributes.position.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}
const CORES_QUARTEL = {
  nos: { pedra: '#e4dccb', pedraE: '#b5ab95', madeira: '#7a5a3c', telhado: '#c8923a', oitao: '#9a6a34', porta: '#4a3424', destaque: '#ffd27a', palha: '#d9c48a', folha: '#4f7a3c', reboco: '#efe6d2', ferro: '#5a5856' },
  eles: { pedra: '#5f5768', pedraE: '#3e3846', madeira: '#2e252b', telhado: '#46384f', oitao: '#33283a', porta: '#1b1418', destaque: '#ff6a3d', palha: '#6a5a50', folha: '#5a2430', reboco: '#6c6474', ferro: '#2a262c' },
};
// Rodada 6: de dia a base deles era uma mancha só (piso, muralha, quartéis e telhados no mesmo roxo escuro).
// Cada quartel deles agora se recorta por valor: a cumeeira e os beirais são uma quina de brasa acesa, e as
// janelas, as portas e o lanternim soltam luz quente de dentro. Cores acima de 1 (só aqui) são lidas pelo
// sombreador do prédio (matPredio) como emissão: um material só, sem chamada a mais.
const BRASA = (r, g, b) => new THREE.Color(r, g, b);
Object.assign(CORES_QUARTEL.nos, { cumeeira: CORES_QUARTEL.nos.madeira, beiral: CORES_QUARTEL.nos.oitao, vao: CORES_QUARTEL.nos.porta, portaVao: CORES_QUARTEL.nos.porta });
Object.assign(CORES_QUARTEL.eles, { cumeeira: BRASA(2.2, 0.4, 0.12), beiral: BRASA(1.6, 0.26, 0.08), vao: BRASA(2.2, 0.95, 0.3), portaVao: BRASA(1.9, 0.7, 0.2) });
// Rodada 5: o quartel feito por código era mais simples que as peças prontas em volta (castelo, torres, muralha:
// ameias, vigas, janelas, telhas). Agora tem o mesmo vocabulário: embasamento com cunhais, enxaimel com
// mãos-francesas, janelas com folhas abertas, chaminé, escudos do time na fachada, ameias no portão, porta de
// duas folhas, flâmula sobre o portão, e no pátio um cavalete de lanças, um boneco de treino e um cocho.
/** Quartel de espada: salão comprido e pátio murado na frente, portão virado para a rota (+z local). */
function geoQuartel(c) {
  const L = 7.2, D = 3.6, P = [], zf = D / 2;
  P.push(caixa(L + 0.7, 0.45, D + 0.7, 0, 0.22, 0, c.pedraE));             // embasamento
  P.push(caixa(L, 2.3, D, 0, 0.45 + 1.15, 0, c.reboco));                   // paredes (reboco entre as vigas)
  P.push(caixa(L + 0.12, 0.6, D + 0.12, 0, 0.75, 0, c.pedra));             // barra de pedra no pé da parede
  // cunhais: pedras alternadas nos quatro cantos
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let k = 0; k < 3; k++) P.push(caixa(k % 2 ? 0.55 : 0.4, 0.36, k % 2 ? 0.4 : 0.55, sx * (L / 2 + 0.02), 0.62 + k * 0.38, sz * (D / 2 + 0.02), c.pedraE));
  P.push(caixa(L + 0.06, 0.22, D + 0.06, 0, 2.72, 0, c.madeira));          // viga de cinta
  P.push(caixa(L + 0.04, 0.16, D + 0.04, 0, 1.62, 0, c.madeira));          // frechal do meio (enxaimel)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.push(caixa(0.32, 2.3, 0.32, sx * L / 2, 1.6, sz * D / 2, c.madeira));
  for (const x of [-1.9, 1.9]) P.push(caixa(0.26, 2.3, 0.1, x, 1.6, zf + 0.03, c.madeira)); // esteios da fachada
  // mãos-francesas em X nos dois oitões, de cada lado da seteira do meio
  for (const sx of [1, -1]) for (const [a, b] of [[-1.62, -0.42], [0.42, 1.62]]) for (const [ya, yb] of [[1.7, 2.62], [2.62, 1.7]]) P.push(viga(a, ya, b, yb, 0, 0.12, 0.08, c.madeira).rotateY(Math.PI / 2).translate(sx * (L / 2 + 0.05), 0, 0));
  for (const x of [-2.6, 0, 2.6]) P.push(caixa(0.22, 2.3, 0.1, x, 1.6, -zf - 0.03, c.madeira));
  P.push(...telhado(L, D, 1.85, 2.83, 0.45, c.telhado, c.oitao));
  P.push(caixa(L + 1.1, 0.2, 0.22, 0, 2.83 + 1.85, 0, c.cumeeira));         // cumeeira
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.push(viga(sz * (D / 2 + 0.45), 2.83 - 0.45 * 1.85 / (D / 2), 0, 2.83 + 1.85, 0, 0.14, 0.14, c.madeira).rotateY(Math.PI / 2).translate(sx * (L / 2 + 0.47), 0, 0)); // peitoris do oitão
  // chaminé de pedra atravessando o telhado, com capelo
  P.push(caixa(0.8, 2.2, 0.8, -2.3, 4.0, -0.75, c.pedra), caixa(1.0, 0.18, 1.0, -2.3, 5.15, -0.75, c.pedraE), caixa(0.5, 0.3, 0.5, -2.3, 5.35, -0.75, c.ferro));
  // o que se lê de cima (a câmera do gênero vê mais telhado que parede): beirais escuros, duas águas-furtadas na
  // água da frente e um lanternim no meio da cumeeira, com pináculo na cor do time
  const ye = 2.83 - 0.45 * 1.85 / (D / 2);
  for (const sz of [1, -1]) P.push(caixa(L + 0.95, 0.14, 0.14, 0, ye - 0.05, sz * (D / 2 + 0.45), c.beiral));
  for (const x of [-1.0, 2.2]) {
    P.push(caixa(0.9, 0.85, 1.1, x, 3.35, 1.1, c.reboco), caixa(0.5, 0.45, 0.08, x, 3.3, 1.67, c.vao), caixa(0.66, 0.08, 0.12, x, 3.56, 1.68, c.madeira));
    for (const gq of telhado(1.1, 0.9, 0.5, 3.77, 0.1, c.telhado, c.oitao)) P.push(gq.rotateY(Math.PI / 2).translate(x, 0, 1.1));
  }
  {
    const xl = 0.6, yl = 2.83 + 1.85;
    P.push(caixa(1.0, 0.9, 1.0, xl, yl + 0.35, 0, c.reboco));
    for (const [dx, dz, w, d] of [[0, 0.51, 0.5, 0.06], [0, -0.51, 0.5, 0.06], [0.51, 0, 0.06, 0.5], [-0.51, 0, 0.06, 0.5]]) P.push(caixa(w, 0.5, d, xl + dx, yl + 0.4, dz, c.vao));
    const pir = new THREE.ConeGeometry(0.88, 0.9, 4).toNonIndexed(); pir.rotateY(Math.PI / 4); pir.translate(xl, yl + 1.25, 0); P.push(pintar(pir, c.telhado));
    P.push(caixa(0.12, 0.6, 0.12, xl, yl + 1.9, 0, c.ferro), caixa(0.3, 0.3, 0.3, xl, yl + 2.2, 0, c.destaque));
  }
  // porta de duas folhas com moldura e degrau
  P.push(caixa(1.9, 1.95, 0.12, 0, 0.45 + 0.98, zf + 0.03, c.madeira), caixa(1.6, 1.75, 0.12, 0, 0.45 + 0.88, zf + 0.07, c.portaVao));
  P.push(caixa(0.06, 1.7, 0.14, 0, 1.33, zf + 0.1, c.madeira), caixa(1.62, 0.1, 0.14, 0, 1.0, zf + 0.1, c.ferro), caixa(1.62, 0.1, 0.14, 0, 1.7, zf + 0.1, c.ferro));
  P.push(caixa(2.2, 0.18, 0.6, 0, 0.5, zf + 0.5, c.pedraE));
  // janelas: duas na frente, três atrás, uma em cada oitão
  for (const x of [-2.75, 2.75]) P.push(...janela(x, 2.05, zf, 1, c));
  for (const x of [-1.3, 1.3]) P.push(...janela(x, 2.05, -zf, -1, c));
  for (const sx of [-1, 1]) P.push(caixa(0.12, 0.62, 0.34, sx * (L / 2 + 0.05), 2.15, 0, c.porta), caixa(0.14, 0.12, 0.6, sx * (L / 2 + 0.08), 1.8, 0, c.pedraE));
  // escudos do time entre a porta e as janelas
  for (const x of [-1.45, 1.45]) P.push(...escudo(x, 2.25, zf + 0.04, c, 0.36));
  // pátio: mureta baixa dos lados e na frente, com o portão de pedra no meio (é por ele que a onda sai)
  const zF = zf + 2.8;
  for (const sx of [-1, 1]) {
    P.push(caixa(0.45, 1.0, 2.8, sx * (L / 2 - 0.3), 0.5, zf + 1.4, c.pedraE), caixa(0.58, 0.14, 2.9, sx * (L / 2 - 0.3), 1.06, zf + 1.4, c.pedra));
    P.push(caixa(L / 2 - 2.0, 1.0, 0.45, sx * (L / 4 + 0.85), 0.5, zF, c.pedraE), caixa(L / 2 - 1.9, 0.14, 0.58, sx * (L / 4 + 0.85), 1.06, zF, c.pedra));
    P.push(caixa(0.75, 2.7, 0.75, sx * 1.55, 1.35, zF, c.pedra));          // pilares do portão
    P.push(caixa(0.9, 0.25, 0.9, sx * 1.55, 2.8, zF, c.pedraE));
    for (const [ax, az] of [[-0.25, -0.25], [0.25, 0.25], [-0.25, 0.25], [0.25, -0.25]]) P.push(caixa(0.26, 0.34, 0.26, sx * 1.55 + ax, 3.08, zF + az, c.pedra)); // ameias
    // folha do portão, aberta para dentro
    P.push(caixa(0.1, 1.6, 1.15, sx * 1.12, 0.9, zF - 0.62, c.madeira), caixa(0.14, 0.1, 1.15, sx * 1.12, 1.35, zF - 0.62, c.ferro), caixa(0.14, 0.1, 1.15, sx * 1.12, 0.5, zF - 0.62, c.ferro));
    // lanterna pendurada no pilar, virada para a rota
    P.push(caixa(0.08, 0.08, 0.5, sx * 1.55, 2.25, zF + 0.6, c.ferro), caixa(0.26, 0.34, 0.26, sx * 1.55, 2.0, zF + 0.82, c.destaque));
  }
  P.push(caixa(3.9, 0.45, 0.85, 0, 2.6, zF, c.pedraE));                    // verga do portão
  P.push(caixa(1.1, 1.25, 0.06, 0, 1.95, zF + 0.46, c.destaque), caixa(1.3, 0.12, 0.12, 0, 2.6, zF + 0.48, c.madeira)); // flâmula sobre o portão
  P.push(...escudo(0, 2.6, zF + 0.43, c, 0.42).map((g) => g.translate(0, 0, 0.06)));
  // pátio: cavalete de lanças, boneco de treino e cocho
  P.push(caixa(0.12, 1.3, 0.12, -2.4, 0.65, zf + 1.0, c.madeira), caixa(0.12, 1.3, 0.12, -1.5, 0.65, zf + 1.0, c.madeira), caixa(1.1, 0.1, 0.12, -1.95, 1.2, zf + 1.0, c.madeira));
  for (let k = 0; k < 4; k++) P.push(viga(-2.3 + k * 0.24, 0.05, -2.25 + k * 0.24, 2.1, zf + 0.9, 0.06, 0.06, c.madeira), caixa(0.1, 0.22, 0.1, -2.27 + k * 0.24, 2.15, zf + 0.9, c.ferro));
  P.push(caixa(0.14, 1.7, 0.14, 2.2, 0.85, zf + 1.6, c.madeira), caixa(1.0, 0.12, 0.12, 2.2, 1.4, zf + 1.6, c.madeira), cilindro(0.3, 0.26, 0.7, 7, 2.2, 1.35, zf + 1.6, c.palha), cilindro(0.2, 0.2, 0.3, 6, 2.2, 1.85, zf + 1.6, c.palha));
  P.push(caixa(1.4, 0.4, 0.6, 2.2, 0.2, zf + 0.6, c.madeira), caixa(1.2, 0.06, 0.4, 2.2, 0.38, zf + 0.6, '#4a7f93'));
  // mastro com flâmula na ponta do telhado
  P.push(caixa(0.12, 2.4, 0.12, L / 2 - 0.4, 4.7, 0, c.madeira));
  P.push(caixa(0.06, 0.7, 1.3, L / 2 - 0.4, 5.55, 0.66, c.destaque));
  return juntarGeo(P);
}
/** Quartel de arco: telheiro aberto com uma sala na ponta, alvos de palha no pátio e cerca baixa. */
function geoArqueiros(c) {
  const L = 6.4, D = 3.2, P = [], zf = D / 2;
  P.push(caixa(L + 0.6, 0.35, D + 0.6, 0, 0.17, 0, c.pedraE));
  P.push(caixa(2.6, 2.2, D, -L / 2 + 1.3, 0.35 + 1.1, 0, c.reboco));       // sala fechada na ponta
  P.push(caixa(2.7, 0.5, D + 0.1, -L / 2 + 1.3, 0.6, 0, c.pedra));
  for (const sz of [-1, 1]) for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) P.push(caixa(k % 2 ? 0.5 : 0.36, 0.34, k % 2 ? 0.36 : 0.5, -L / 2 + 1.3 + sx * 1.32, 0.55 + k * 0.36, sz * (zf + 0.02), c.pedraE));
  P.push(caixa(2.64, 0.16, D + 0.04, -L / 2 + 1.3, 1.5, 0, c.madeira), caixa(2.64, 0.2, D + 0.06, -L / 2 + 1.3, 2.5, 0, c.madeira));
  P.push(caixa(1.15, 1.55, 0.1, -L / 2 + 1.3, 1.12, zf + 0.04, c.madeira), caixa(0.95, 1.4, 0.12, -L / 2 + 1.3, 1.05, zf + 0.07, c.portaVao), caixa(0.97, 0.08, 0.14, -L / 2 + 1.3, 1.3, zf + 0.1, c.ferro));
  P.push(...janela(-L / 2 + 1.3, 1.95, -zf, -1, c, 0.6, 0.6));
  P.push(caixa(0.12, 0.5, 0.5, -L / 2 - 0.02, 1.9, 0, c.porta), caixa(0.14, 0.1, 0.66, -L / 2 - 0.06, 1.62, 0, c.pedraE));
  for (const x of [-0.4, 1.3, 2.95]) for (const sz of [-1, 1]) {
    P.push(caixa(0.28, 2.2, 0.28, x, 1.45, sz * (zf - 0.1), c.madeira));
    P.push(viga(x - 0.55, 2.55, x, 1.95, sz * (zf - 0.1), 0.1, 0.1, c.madeira)); // mão-francesa sob a viga
    if (x < 2.9) P.push(viga(x + 0.55, 2.55, x, 1.95, sz * (zf - 0.1), 0.1, 0.1, c.madeira));
  }
  P.push(caixa(L - 2.6, 0.2, D + 0.05, 1.3, 2.62, 0, c.madeira));
  P.push(...telhado(L, D, 1.5, 2.72, 0.4, c.telhado, c.oitao));
  P.push(caixa(L + 0.9, 0.18, 0.2, 0, 2.72 + 1.5, 0, c.cumeeira));
  // chaminé pequena na sala
  P.push(caixa(0.6, 1.6, 0.6, -L / 2 + 0.7, 3.7, -0.7, c.pedra), caixa(0.78, 0.16, 0.78, -L / 2 + 0.7, 4.55, -0.7, c.pedraE));
  // beirais escuros e um respiro de telhado com pináculo (o que se lê de cima)
  for (const sz of [1, -1]) P.push(caixa(L + 0.85, 0.12, 0.12, 0, 2.72 - 0.4 * 1.5 / (D / 2) - 0.04, sz * (D / 2 + 0.4), c.beiral));
  // rodada 6: o mesmo trabalho de telhado do quartel de espada: duas águas-furtadas na água de trás, com janela,
  // verga e telhadinho de duas águas (de cima, o telhado deixa de ser uma chapa lisa)
  for (const x of [-1.9, 0.9]) {
    P.push(caixa(0.8, 0.75, 1.0, x, 3.2, -0.95, c.reboco), caixa(0.46, 0.4, 0.08, x, 3.16, -1.46, c.vao), caixa(0.6, 0.08, 0.12, x, 3.4, -1.47, c.madeira));
    for (const gq of telhado(1.0, 0.8, 0.45, 3.57, 0.1, c.telhado, c.oitao)) P.push(gq.rotateY(Math.PI / 2).translate(x, 0, -0.95));
  }
  {
    const xr = 1.5, yr = 2.72 + 1.5;
    P.push(caixa(0.8, 0.5, 0.8, xr, yr + 0.15, 0, c.madeira));
    const pir = new THREE.ConeGeometry(0.7, 0.7, 4).toNonIndexed(); pir.rotateY(Math.PI / 4); pir.translate(xr, yr + 0.75, 0); P.push(pintar(pir, c.telhado));
    P.push(caixa(0.22, 0.22, 0.22, xr, yr + 1.2, 0, c.destaque));
  }
  // dentro do telheiro: bancada de arcos, cavaletes com arcos pendurados e feixes de flechas
  P.push(caixa(2.6, 0.12, 0.7, 1.3, 1.0, -zf + 0.6, c.madeira));
  for (const x of [0.3, 2.3]) P.push(caixa(0.1, 1.0, 0.1, x, 0.5, -zf + 0.4, c.madeira), caixa(0.1, 1.0, 0.1, x, 0.5, -zf + 0.8, c.madeira));
  // arcos pendurados na parede de trás: a vara curva (dois segmentos) e a corda reta
  for (const x of [0.5, 1.0, 1.5, 2.0]) P.push(viga(x, 1.15, x - 0.16, 1.7, -zf + 0.2, 0.07, 0.07, c.madeira), viga(x - 0.16, 1.7, x, 2.25, -zf + 0.2, 0.07, 0.07, c.madeira), caixa(0.03, 1.1, 0.03, x + 0.02, 1.7, -zf + 0.22, c.palha));
  for (const x of [0.2, 0.8, 2.6]) P.push(cilindro(0.22, 0.22, 1.1, 6, x, 0.9, -zf + 1.3, c.palha), cilindro(0.24, 0.24, 0.12, 6, x, 1.48, -zf + 1.3, c.destaque));
  // fardos de palha empilhados no canto do pátio
  P.push(caixa(1.2, 0.6, 0.75, -2.3, 0.3, zf + 1.1, c.palha), caixa(1.2, 0.6, 0.75, -2.3, 0.3, zf + 1.9, c.palha), caixa(1.2, 0.6, 0.75, -2.3, 0.9, zf + 1.5, c.palha));
  // alvos de palha no pátio, virados para o telheiro: palha, aro branco e o centro na cor do time
  for (const x of [-0.6, 1.2, 2.8]) {
    P.push(viga(x - 0.5, 0, x - 0.3, 1.6, zf + 2.4, 0.12, 0.12, c.madeira), viga(x + 0.5, 0, x + 0.3, 1.6, zf + 2.4, 0.12, 0.12, c.madeira), viga(x, 0, x, 1.3, zf + 2.75, 0.1, 0.1, c.madeira));
    P.push(cilindro(0.64, 0.64, 0.24, 12, x, 1.45, zf + 2.3, c.palha, Math.PI / 2));
    P.push(cilindro(0.46, 0.46, 0.06, 12, x, 1.45, zf + 2.44, '#f2ead8', Math.PI / 2), cilindro(0.3, 0.3, 0.07, 10, x, 1.45, zf + 2.46, c.destaque, Math.PI / 2), cilindro(0.12, 0.12, 0.08, 8, x, 1.45, zf + 2.48, c.porta, Math.PI / 2));
  }
  // cerca baixa do pátio, aberta no meio para a rota
  for (const sx of [-1, 1]) {
    P.push(caixa(0.18, 0.8, 3.4, sx * (L / 2 + 0.2), 0.4, zf + 1.7, c.madeira), caixa(0.12, 0.12, 3.4, sx * (L / 2 + 0.2), 0.5, zf + 1.7, c.palha));
    P.push(caixa(L / 2 - 1.4, 0.18, 0.14, sx * (L / 4 + 0.75), 0.75, zf + 3.4, c.madeira), caixa(L / 2 - 1.4, 0.14, 0.12, sx * (L / 4 + 0.75), 0.35, zf + 3.4, c.madeira));
    P.push(caixa(0.22, 1.4, 0.22, sx * 1.4, 0.7, zf + 3.4, c.madeira), caixa(0.32, 0.18, 0.32, sx * 1.4, 1.45, zf + 3.4, c.destaque));
  }
  P.push(caixa(0.12, 2.1, 0.12, L / 2 - 0.3, 4.1, 0, c.madeira));
  P.push(caixa(0.06, 0.6, 1.1, L / 2 - 0.3, 4.85, 0.56, c.destaque));
  return juntarGeo(P);
}
/** Pavilhão de pedra da nossa cova: degraus, quatro colunas e um teto de laje (no lugar da cripta assombrada).
 *  Rodada 3 do elenco: rebaixado. Na luta do Guardião o pavilhão alto tapava um quarto do quadro; ficam os mesmos
 *  degraus (cobrem o mesmo chão, nada de buraco), o altar e quatro tocos de coluna com o friso de ouro, até 1,9 de altura. */
function geoPavilhao() {
  const P = [], claro = '#e8e1cf', medio = '#cfc6b0', ouro = '#d9b25a';
  P.push(caixa(6.6, 0.3, 6.6, 0, 0.15, 0, medio), caixa(5.8, 0.3, 5.8, 0, 0.45, 0, claro));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    P.push(cilindro(0.38, 0.45, 0.95, 8, sx * 2.25, 0.6 + 0.47, sz * 2.25, claro));
    P.push(caixa(0.85, 0.18, 0.85, sx * 2.25, 1.62, sz * 2.25, ouro));
  }
  P.push(caixa(1.4, 1.0, 0.9, 0, 1.1, 0, medio), caixa(1.6, 0.14, 1.1, 0, 1.66, 0, ouro)); // altar
  return juntarGeo(P);
}

const o3rTmp = new THREE.Object3D();
export async function criarConstrucoes({ campos, altura, pesado }) {
  const g = new THREE.Group(); g.name = 'construcoes';
  const r = semente(19);
  const alt = (x, z) => altura(x, z);
  const S = ESCALA_PREDIO;
  const animados = []; // coisas que giram ou pulsam (cristais, anéis, chamas)
  const luzes = [];   // pontos de luz noturna: { pos: Vector3, cor, tam }
  const ceu = { noite: 0 }; // atualizado a cada quadro (main.js): o brilho de alguns objetos muda com a noite
  let apagarLuz = () => {}; // main.js liga isto aos brilhos (luz.js): a torre que cai apaga o seu farol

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
    // Rodada 4: blocos de 30 (antes 66): de perto a câmera desenhava torres que nem estavam na tela
    for (const k of ['base', 'A', 'B', 'cat']) { const grp = instanciar(pc[k], L[k], { material: m, nome: `torre-${lado}-${k}`, blocos: 30 }); g.add(grp); malhasTorre[`${lado}-${k}`] = { grupo: grp, itens: L[k], nPecas: pc[k].length, mapa: mapaBlocos(L[k], 30) }; }
  }
  // rodada 2 do elenco: com blocos de 30, cada bloco é uma malha com os seus próprios índices. A queda e o tremor
  // escreviam o índice da torre na lista inteira em todas as malhas: mexiam na torre errada (ou em nenhuma).
  // O mapa diz, para a torre i da lista, o bloco (as malhas dele) e o índice dentro do bloco.
  function mapaBlocos(itens, blocos) {
    const grupos = new Map();
    itens.forEach((it, i) => { const k = `${Math.floor(it.x / blocos)},${Math.floor(it.z / blocos)}`; if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(i); });
    const mapa = []; let b = 0;
    for (const lista of grupos.values()) { lista.forEach((i, j) => { mapa[i] = { b, j }; }); b++; }
    return mapa;
  }
  function cadaMalha(chave, i, fn) {
    const M = malhasTorre[chave], pos = M.mapa[i]; if (!pos) return;
    for (let k = 0; k < M.nPecas; k++) { const m = M.grupo.children[pos.b * M.nPecas + k]; if (m) { fn(m, pos.j); m.instanceMatrix.needsUpdate = true; } }
  }

  // ---------- disco do time e farol no topo de cada torre ----------
  // Rodada 4: a ¼ do mapa as nossas torres (verde sobre verde) sumiam e as deles viravam um pixel; à noite
  // sumiam as duas. Cada torre ganha um disco no chão na cor do time (anel claro com contorno escuro) e um
  // cristal aceso no topo, com um brilho que de dia é discreto e à noite marca onde cada torre está.
  const COR_TIME = { nos: '#ffc93c', eles: '#ff3a5c' };
  const discoTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), m = 64;
    x.fillStyle = 'rgba(255,255,255,0.30)'; x.beginPath(); x.arc(m, m, 52, 0, 7); x.fill();
    x.lineWidth = 13; x.strokeStyle = 'rgba(20,14,10,0.55)'; x.beginPath(); x.arc(m, m, 56, 0, 7); x.stroke();
    x.lineWidth = 8; x.strokeStyle = 'rgba(255,255,255,1)'; x.beginPath(); x.arc(m, m, 52, 0, 7); x.stroke();
    // quatro marcas na borda (lê como peça do jogo, não como mancha)
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; x.fillStyle = '#fff'; x.beginPath(); x.arc(m + Math.cos(a) * 52, m + Math.sin(a) * 52, 7, 0, 7); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const discoGeo = new THREE.PlaneGeometry(1, 1); discoGeo.rotateX(-Math.PI / 2);
  const faroGeo = new THREE.OctahedronGeometry(0.5, 0); faroGeo.scale(1, 1.8, 1);
  const discoTorre = {}, faroTorre = {}, matDisco = {};
  for (const lado of ['nos', 'eles']) {
    const ts = torres.filter((t) => t.lado === lado);
    matDisco[lado] = new THREE.MeshBasicMaterial({ map: discoTex, color: COR_TIME[lado], transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, toneMapped: false });
    const d = new THREE.InstancedMesh(discoGeo, matDisco[lado], ts.length), f = new THREE.InstancedMesh(faroGeo, new THREE.MeshBasicMaterial({ color: COR_TIME[lado], toneMapped: false }), ts.length);
    ts.forEach((t, i) => {
      o3rTmp.position.set(t.pos[0], t.y + 0.06, t.pos[1]); o3rTmp.rotation.set(0, 0, 0); o3rTmp.scale.setScalar(t.tier === 4 ? 8.0 : 8.4); o3rTmp.updateMatrix(); d.setMatrixAt(i, o3rTmp.matrix);
      o3rTmp.position.set(t.topo.x, t.topo.y + 1.1, t.topo.z); o3rTmp.scale.setScalar(1); o3rTmp.updateMatrix(); f.setMatrixAt(i, o3rTmp.matrix);
      t.iTime = i;
      t.iLuz = luzes.length;
      luzes.push({ pos: new THREE.Vector3(t.topo.x, t.topo.y + 1.1, t.topo.z), cor: COR_TIME[lado], tam: 3.0, noite: false, chao: t.y + 0.12, poca: 0.7, miolo: 0.95, dyMiolo: 0.7 }); // (rodada 7: o farol tem miolo aceso, luz.js)
    });
    for (const m of [d, f]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); }
    d.name = `disco-${lado}`; f.name = `farol-${lado}`; d.renderOrder = 1;
    g.add(d, f); discoTorre[lado] = d; faroTorre[lado] = f;
  }
  animados.push((t) => { const k = 1 - 0.3 * ceu.noite; for (const l of ['nos', 'eles']) matDisco[l].color.set(COR_TIME[l]).multiplyScalar(k); });

  // ---------- ruínas das torres que caem ----------
  // Cada torre já nasce com a sua ruína pronta e escondida (entulho e chão queimado em instâncias, escala zero).
  // Quando a torre cai, o topo desaba em pouco mais de um segundo (afunda e tomba), a base fica pela metade,
  // inclinada, e a ruína aparece em volta: quem olha o mapa vê onde houve batalha. vida.js solta a fumaça.
  // a ruína é feita por código: o anel de pedra quebrado do pé da torre (topo serrilhado) e blocos caídos em
  // volta, na pedra de cada lado, mais o chão queimado. Cada torre tem a sua, escondida até a queda.
  const ruinaDe = new Map(), itQueimado = [];
  const matBrasaRuina = new THREE.MeshBasicMaterial({ color: '#ff7a2a', toneMapped: false });
  // (rodada 4: do lado deles o entulho é de cinza clara: pedra escura sobre chão escuro sumia no mapa inteiro)
  const pedraRuina = { nos: new THREE.MeshStandardMaterial({ color: '#b8ae9a', roughness: 0.95, flatShading: true }), eles: new THREE.MeshStandardMaterial({ color: '#a69aa4', roughness: 0.95, flatShading: true }) };
  for (const t of torres) {
    const grupo = new THREE.Group(); grupo.visible = false; grupo.name = 'ruina';
    const anel = new THREE.CylinderGeometry(2.05, 2.4, 2, 9, 1, true), pa = anel.attributes.position;
    for (let i = 0; i < pa.count; i++) if (pa.getY(i) > 0) pa.setY(i, -1 + 0.8 + r() * 3.0); // topo quebrado em alturas diferentes
    anel.computeVertexNormals(); anel.translate(0, 1, 0);
    const m = new THREE.Mesh(anel, pedraRuina[t.lado]); m.material.side = THREE.DoubleSide; m.castShadow = true; m.receiveShadow = true; grupo.add(m);
    // Rodada 4: entulho maior e mais espalhado, para a ruína ler no mapa inteiro (o júri não via as 5 caídas)
    const blocos = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), pedraRuina[t.lado], 18);
    for (let k = 0; k < 18; k++) {
      const a = r() * 6.3, d = k < 5 ? 0.6 + r() * 0.9 : 2.4 + r() * 3.4, x = Math.cos(a) * d, z = Math.sin(a) * d;
      const sx = 0.8 + r() * 0.75, sy = 0.55 + r() * 0.5;
      o3rTmp.position.set(x, alt(t.pos[0] + x, t.pos[1] + z) - t.y + sy * 0.3 + (k < 4 ? 0.4 : 0), z); o3rTmp.rotation.set(r() * 0.6, r() * 6.3, r() * 0.6); o3rTmp.scale.set(sx, sy, sx * (0.8 + r() * 0.5)); o3rTmp.updateMatrix();
      blocos.setMatrixAt(k, o3rTmp.matrix);
    }
    blocos.instanceMatrix.needsUpdate = true; blocos.castShadow = true; blocos.receiveShadow = true; blocos.computeBoundingSphere(); grupo.add(blocos);
    // brasas no entulho: pontos acesos que de longe dizem "aqui caiu uma torre"
    const brasas = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.28, 0), matBrasaRuina, 9);
    for (let k = 0; k < 9; k++) { const a = r() * 6.3, d = 0.8 + r() * 3.2, x = Math.cos(a) * d, z = Math.sin(a) * d; brasas.setMatrixAt(k, new THREE.Matrix4().makeTranslation(x, alt(t.pos[0] + x, t.pos[1] + z) - t.y + 0.25, z)); }
    brasas.instanceMatrix.needsUpdate = true; brasas.computeBoundingSphere(); grupo.add(brasas);
    grupo.position.set(t.pos[0], t.y - 0.1, t.pos[1]);
    g.add(grupo);
    ruinaDe.set(t.id, { grupo, queimado: itQueimado.length });
    itQueimado.push({ x: t.pos[0], y: t.y + 0.07, z: t.pos[1], ry: r() * 6.3, s: 19 + r() * 3, cor: t.lado === 'nos' ? '#ffffff' : '#ffffff', lado: t.lado });
  }
  // do lado deles a mancha é um anel de cinza clara em volta do centro queimado (preto sobre chão escuro sumia)
  const cinzaTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 32);
    gr.addColorStop(0, 'rgba(12,10,10,0.95)'); gr.addColorStop(0.28, 'rgba(30,24,22,0.9)'); gr.addColorStop(0.42, 'rgba(150,140,146,0.55)'); gr.addColorStop(0.7, 'rgba(130,122,128,0.3)'); /* (entrada do elenco: o anel claro brilhava como um disco branco à noite, com onze torres caídas) */ gr.addColorStop(1, 'rgba(160,150,156,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  })();
  const queimadoTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 32);
    gr.addColorStop(0, 'rgba(14,11,10,0.95)'); gr.addColorStop(0.5, 'rgba(22,17,14,0.8)'); gr.addColorStop(0.8, 'rgba(30,24,20,0.35)'); gr.addColorStop(1, 'rgba(30,24,20,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  })();
  const discoG = new THREE.PlaneGeometry(1, 1); discoG.rotateX(-Math.PI / 2);
  // um disco por torre, com as duas texturas: cada torre mostra só a do seu lado (a outra fica com escala zero)
  const itQN = itQueimado.map((q) => (q.lado === 'nos' ? q : { ...q, s: 0 })), itQE = itQueimado.map((q) => (q.lado === 'eles' ? q : { ...q, s: 0 }));
  const matQ = (map) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const grpQueimado = new THREE.Group(); grpQueimado.name = 'queimado';
  for (const m of [...instanciar([{ geo: discoG, mat: matQ(queimadoTex) }], itQN, { sombra: false }).children, ...instanciar([{ geo: discoG, mat: matQ(cinzaTex) }], itQE, { sombra: false }).children]) grpQueimado.add(m);
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0), mtx = new THREE.Matrix4(), o3r = new THREE.Object3D();
  const guardar = (grp) => grp.children.map((m) => Float32Array.from(m.instanceMatrix.array));
  const origQueimado = guardar(grpQueimado);
  // nada da ruína é desenhado antes de a torre cair: a contagem começa em zero e cresce a cada queda
  for (const m of grpQueimado.children) m.count = 0;
  const restaurar = (grp, orig, i) => grp.children.forEach((m, k) => { mtx.fromArray(orig[k], i * 16); m.setMatrixAt(m.count, mtx); m.count++; m.instanceMatrix.needsUpdate = true; });
  g.add(grpQueimado);
  const quedas = new Map(), caidas = new Set(); // id -> instante em que caiu; as que já terminaram de cair
  // rodada 2 do elenco: a queda com peso. 0 a 0,45 s: estremece e começa a inclinar (a base racha); 0,45 a
  // 1,8 s: tomba para o lado da rota, girando no pé e acelerando; 1,8 a 2,4 s: bate no chão e afunda no entulho.
  const DUR_QUEDA = 2.4, CIMA = new THREE.Vector3(0, 1, 0), qBase = new THREE.Quaternion(), qQueda = new THREE.Quaternion(), eixoQ = new THREE.Vector3();
  const ladoDaQueda = (t) => {
    if (t._dirQ) return t._dirQ;
    let dx = 0, dz = 1;
    // para o lado da rota e, ao longo dela, para o lado de onde a onda veio (o nosso): a câmera olha para o norte,
    // e uma torre que tomba só para a rota (para perto ou longe da câmera) parecia afundar, não cair
    if (t.rota >= 0) { const R = ROTAS[t.rota], p = naCurva(R, t.s), sinal = t.lado === 'eles' ? -1 : 1; let lx = p.x - t.pos[0], lz = p.z - t.pos[1]; const dl = Math.hypot(lx, lz) || 1; lx /= dl; lz /= dl; dx = 0.55 * lx + sinal * p.dx; dz = 0.55 * lz + sinal * p.dz; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d; }
    else { const n = NUCLEO[t.lado]; dx = t.pos[0] - n[0]; dz = t.pos[1] - n[1]; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d; }
    return (t._dirQ = [dx, dz]);
  };
  function poseTopo(t, k) {
    const it = malhasTorre[`${t.lado}-${t.inst.tipo}`].itens[t.inst.i];
    const tr = k * DUR_QUEDA, [dx, dz] = ladoDaQueda(t);
    let th, afunda = 0;
    if (tr < 0.45) th = 0.06 * (tr / 0.45) + 0.025 * Math.sin(tr * 70);
    else { const u = Math.min(1, (tr - 0.45) / 1.35); th = 0.06 + 1.42 * u * u; }
    if (tr > 1.8) afunda = (tr - 1.8) / 0.6;
    eixoQ.set(dz, 0, -dx); // cima × direção: girar "cima" para o lado da rota
    qQueda.setFromAxisAngle(eixoQ, th); qBase.setFromAxisAngle(CIMA, it.ry);
    o3r.quaternion.copy(qQueda).multiply(qBase);
    o3r.position.set(it.x + dx * Math.sin(th) * 0.9 * it.s, it.y - afunda * afunda * it.s * 2.2 - Math.max(0, th - 1) * 0.6 * it.s, it.z + dz * Math.sin(th) * 0.9 * it.s);
    o3r.scale.setScalar(it.s); o3r.updateMatrix();
    cadaMalha(`${t.lado}-${t.inst.tipo}`, t.inst.i, (m, j) => m.setMatrixAt(j, k >= 1 ? ZERO : o3r.matrix));
    if (tr >= 1.8 && !t._baseOculta) { t._baseOculta = true; cadaMalha(`${t.lado}-base`, t.inst.iBase, (m, j) => m.setMatrixAt(j, ZERO)); }
  }
  function derrubar(id, agora) {
    const t = torres.find((x) => x.id === id);
    if (!t || quedas.has(id)) return;
    quedas.set(id, agora);
    // a base desaparece debaixo do monte de entulho (o modelo da base tem telhado: pela metade, parecia um chapéu);
    // rodada 2: ela fica de pé enquanto o topo tomba e some quando ele bate no chão (poseTopo)
    const rd = ruinaDe.get(id);
    rd.grupo.visible = true;
    restaurar(grpQueimado, origQueimado, rd.queimado);
    // o disco do time e o farol saem com a torre
    for (const m of [discoTorre[t.lado], faroTorre[t.lado]]) { m.setMatrixAt(t.iTime, ZERO); m.instanceMatrix.needsUpdate = true; }
    apagarLuz(t.iLuz);
  }
  animados.push((t, estado) => {
    if (!estado) return;
    for (const tr of estado.torres) if (tr.caida && !quedas.has(tr.id)) {
      derrubar(tr.id, t);
      // caiu antes de a página abrir (partida adiantada): já aparece no chão, sem a animação da queda
      if (estado.tempo - (tr.caidaT ?? estado.tempo) > DUR_QUEDA + 0.5) { poseTopo(torres.find((x) => x.id === tr.id), 1); caidas.add(tr.id); }
    }
    for (const [id, t0] of quedas) { if (caidas.has(id)) continue; const k = Math.min(1, (t - t0) / DUR_QUEDA); poseTopo(torres.find((x) => x.id === id), k); if (k >= 1) caidas.add(id); }
  });

  // ---------- quartéis ----------
  // Rodada 4: feitos por código (geoQuartel, geoArqueiros): baixos e compridos, telhado de duas águas em palha
  // dourada do nosso lado e ardósia do lado deles, pátio murado com o portão virado para a rota
  const matPredio = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9, metalness: 0 });
  // rodada 6: cor de vértice acima de 1 = brasa ou luz de dentro (só os quartéis deles usam): vira emissão
  const noitePredio = { value: 0 };
  matPredio.onBeforeCompile = (sh) => {
    sh.uniforms.uNoiteP = noitePredio;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uNoiteP;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float acesa = step(1.15, vColor.r);
        vec3 emAcesa = vColor * mix(0.42, 0.3, uNoiteP) * acesa; // (à noite a exposição sobe: a emissão desce, para a quina não virar risco branco)
        diffuseColor.rgb = mix(diffuseColor.rgb, vColor * 0.22, acesa);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n        totalEmissiveRadiance += emAcesa;');
  };
  matPredio.customProgramCacheKey = () => 'predio-acesa';
  animados.push(() => { noitePredio.value = ceu.noite; });
  const itQuartel = { nos: [], eles: [] }, itArco = { nos: [], eles: [] }, chamines = [];
  for (const lado of ['nos', 'eles']) {
    const qs = QUARTEIS.filter((q) => q.lado === lado);
    for (const q of qs) {
      itQuartel[lado].push({ x: q.pos[0], y: alt(q.pos[0], q.pos[1]) - 0.15, z: q.pos[1], ry: Math.atan2((q.frente || q.saida)[0] - q.pos[0], (q.frente || q.saida)[1] - q.pos[1]), s: ESCALA_QUARTEL[q.rota] });
      itArco[lado].push({ x: q.pos2[0], y: alt(q.pos2[0], q.pos2[1]) - 0.15, z: q.pos2[1], ry: Math.atan2((q.frente2 || q.saida)[0] - q.pos2[0], (q.frente2 || q.saida)[1] - q.pos2[1]), s: ESCALA_QUARTEL[q.rota] });
    }
    g.add(instanciar([{ geo: geoQuartel(CORES_QUARTEL[lado]), mat: matPredio }], itQuartel[lado], { nome: `quartel-${lado}` }));
    // a boca de cada chaminé no mundo (vida.js solta a fumaça dali)
    for (const it of itQuartel[lado]) { const cs = Math.cos(it.ry), sn = Math.sin(it.ry), lx = -2.3 * it.s, lz = -0.75 * it.s; chamines.push({ x: it.x + lx * cs + lz * sn, y: it.y + 5.5 * it.s, z: it.z - lx * sn + lz * cs }); }
    g.add(instanciar([{ geo: geoArqueiros(CORES_QUARTEL[lado]), mat: matPredio }], itArco[lado], { nome: `arqueiros-${lado}` }));
  }
  // Rodada 6: sombra de contato firme no pé das construções deles (o piso claro e frio pede um pé escuro para a
  // construção assentar e se recortar); um retângulo de cantos macios, uma chamada para todas
  const sombraContato = [];
  {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    x.filter = 'blur(6px)'; x.fillStyle = '#000'; x.fillRect(12, 12, 40, 40);
    const tex = new THREE.CanvasTexture(c);
    const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    const lista = [];
    for (const it of itQuartel.eles) lista.push([it.x, it.y + 0.2, it.z, it.ry, 7.2 * it.s * 1.5, 3.6 * it.s * 1.7, 0.4 * it.s]);
    for (const it of itArco.eles) lista.push([it.x, it.y + 0.2, it.z, it.ry, 6.4 * it.s * 1.5, 3.2 * it.s * 1.7, 0]);
    const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: '#000', transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), lista.length + 1);
    lista.forEach(([px, py, pz, ry, sx, sz, dz], i) => { o3rTmp.position.set(px + Math.sin(ry) * dz, py, pz + Math.cos(ry) * dz); o3rTmp.rotation.set(0, ry, 0); o3rTmp.scale.set(sx, 1, sz); o3rTmp.updateMatrix(); m.setMatrixAt(i, o3rTmp.matrix); });
    m.count = lista.length; m.name = 'sombra-contato'; m.renderOrder = 1; sombraContato.push(m); g.add(m);
  }

  // ---------- Núcleos: castelo + cristal + anel de runas ----------
  const [casteloV, casteloR] = await Promise.all([pecas('medieval/building_castle_green.gltf'), pecas('medieval/building_castle_red.gltf')]);
  const nucleos = {};
  // Rodada 6: o Núcleo não mandava na cena: de cima, o castelo tinha a presença de uma torre e o cristal era um
  // losango pequeno. Agora ele é a maior silhueta de cada base: assenta num patamar próprio (um embasamento de
  // pedra de 2,2 sobre os degraus da praça, com cornija clara e sombra de contato no pé), o corpo chega a ~1,6
  // vez a altura de uma torre, e o que é nosso por cima é grande: um cristal de 7,6 de altura cercado por um anel
  // de runas que flutua, e um feixe de luz fraco que sobe dele. O feixe e o halo é o que se vê no mapa inteiro e a
  // ¼; de dia são discretos (não estouram), à noite acendem.
  const feixeGeo = new THREE.CylinderGeometry(1.0, 2.4, 46, 18, 1, true); feixeGeo.translate(0, 23, 0);
  for (const lado of ['nos', 'eles']) {
    const nAntes = g.children.length; // (entrada do elenco: tudo o que o Núcleo põe na cena vai para um grupo, que pode cair)
    const [x, z] = NUCLEO[lado], y = alt(x, z), sc = S * 1.45, ALT_PATAMAR = 2.2;
    const ry = lado === 'nos' ? Math.PI * 0.75 : -Math.PI * 0.25;
    const cor = lado === 'nos' ? COR.nos : COR.eles;
    // degraus da praça (os três de antes) e, por cima, o patamar próprio do Núcleo
    const pedraMat = new THREE.MeshStandardMaterial({ color: lado === 'nos' ? '#d8cfb8' : '#5a5262', roughness: 0.92, flatShading: true });
    for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(9.5 - k * 1.3, 10 - k * 1.3, 0.45, 10), pedraMat); m.position.set(x, y + 0.1 + k * 0.42, z); m.receiveShadow = true; m.castShadow = true; g.add(m); }
    const yBase = y + 1.1; // topo do terceiro degrau
    const paredeMat = new THREE.MeshStandardMaterial({ color: lado === 'nos' ? '#857a66' : '#3e3746', roughness: 0.95, flatShading: true });
    const cornijaMat = new THREE.MeshStandardMaterial({ color: lado === 'nos' ? '#ece4d0' : '#7a6e84', roughness: 0.85, flatShading: true });
    const embas = new THREE.Mesh(new THREE.CylinderGeometry(5.9, 6.4, ALT_PATAMAR, 8), paredeMat); embas.position.set(x, yBase + ALT_PATAMAR / 2, z); embas.rotation.y = Math.PI / 8; embas.castShadow = embas.receiveShadow = true; g.add(embas);
    const cornija = new THREE.Mesh(new THREE.CylinderGeometry(6.25, 6.0, 0.42, 8), cornijaMat); cornija.position.set(x, yBase + ALT_PATAMAR + 0.05, z); cornija.rotation.y = Math.PI / 8; cornija.castShadow = cornija.receiveShadow = true; g.add(cornija);
    // faixa de runas acesas na parede do patamar (o mesmo cristal do topo, em pequeno)
    const yC = yBase + ALT_PATAMAR + 0.26; // chão do castelo
    g.add(instanciar(lado === 'nos' ? casteloV : casteloR, [{ x, y: yC - 0.2, z, ry, s: sc }], { material: lado === 'eles' ? materialDeles : undefined, nome: `nucleo-${lado}` }));
    // o cristal assenta no alto da torre mais alta do castelo (a ponta medida no próprio modelo)
    let topo = null;
    for (const pc of (lado === 'nos' ? casteloV : casteloR)) { const pa = pc.geo.attributes.position; for (let i = 0; i < pa.count; i++) if (!topo || pa.getY(i) > topo.y) topo = new THREE.Vector3(pa.getX(i), pa.getY(i), pa.getZ(i)); }
    const ponta = topo.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).multiplyScalar(sc).add(new THREE.Vector3(x, yC - 0.2, z));
    const cx0 = ponta.x, cz0 = ponta.z, yCr = ponta.y + 3.5; // centro do cristal: a base encosta na ponta
    // cristal saturado e facetado (ouro âmbar do nosso lado, ametista do lado deles)
    const cristalMat = new THREE.MeshStandardMaterial({ color: lado === 'nos' ? '#f0a81c' : '#a83cf0', emissive: lado === 'nos' ? '#b86a00' : '#6a14c0', emissiveIntensity: 0.5, roughness: 0.22, metalness: 0.15, flatShading: true });
    const cristal = new THREE.Mesh(new THREE.OctahedronGeometry(2.0, 0), cristalMat); cristal.scale.y = 1.9; cristal.frustumCulled = false; cristal.position.set(cx0, yCr, cz0); cristal.castShadow = true; g.add(cristal);
    // (as runas vão em instâncias: uma chamada de desenho por grupo, não uma por pedra)
    const runasI = (geo, mat, lista) => { const m = new THREE.InstancedMesh(geo, mat, lista.length); lista.forEach(([px, py, pz, rr], i) => { o3rTmp.position.set(px, py, pz); o3rTmp.rotation.set(0, rr, 0); o3rTmp.scale.setScalar(1); o3rTmp.updateMatrix(); m.setMatrixAt(i, o3rTmp.matrix); }); m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); return m; };
    // (rodada 7: as runas do patamar e do chão acendem com miolo claro, sem tom de cena: são o brilho que marca o
    // Núcleo de longe; a cor puxa para o branco, mas segue a do lado)
    const runaAcesa = new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).lerp(new THREE.Color('#ffffff'), 0.6), toneMapped: false });
    g.add(runasI(new THREE.BoxGeometry(0.55, 0.8, 0.14), runaAcesa, Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * Math.PI * 2 + Math.PI / 8; return [x + Math.cos(a) * 6.2, yBase + ALT_PATAMAR * 0.5, z + Math.sin(a) * 6.2, -a + Math.PI / 2]; })));
    // anel de runas que flutua em volta do cristal: aro fino e oito placas de runa
    const anelMat = new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.9, toneMapped: false });
    const anelChaoMat = new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.32, toneMapped: false, depthWrite: false });
    const anel = new THREE.Group(); anel.position.set(cx0, yCr - 0.6, cz0); g.add(anel);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.13, 6, 48), anelMat); aro.rotation.x = Math.PI / 2; anel.add(aro);
    // Rodada 7: contorno escuro no aro nosso (ouro sobre praça clara sumia a ¼ do mapa): um aro mais grosso, de
    // bronze escuro, desenhado antes e por trás do aceso
    if (lado === 'nos') { const contorno = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.26, 6, 48), new THREE.MeshBasicMaterial({ color: '#3a2508', side: THREE.BackSide })); contorno.rotation.x = Math.PI / 2; contorno.renderOrder = -1; anel.add(contorno); }
    { const pl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.9, 0.12).rotateZ(Math.PI / 4), anelMat, 8); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; o3rTmp.position.set(Math.cos(a) * 3.6, 0, Math.sin(a) * 3.6); o3rTmp.rotation.set(0, -a + Math.PI / 2, 0); o3rTmp.scale.setScalar(1); o3rTmp.updateMatrix(); pl.setMatrixAt(k, o3rTmp.matrix); } pl.instanceMatrix.needsUpdate = true; pl.computeBoundingSphere(); anel.add(pl); }
    anel.rotation.x = 0.16;
    const anel2 = new THREE.Mesh(new THREE.TorusGeometry(10.4, 0.1, 3, 64), anelChaoMat); anel2.rotation.x = Math.PI / 2; anel2.position.set(x, y + 1.42, z); g.add(anel2);
    // runas no chão: oito pedras acesas na borda da praça
    g.add(runasI(new THREE.BoxGeometry(0.35, 0.12, 0.8), runaAcesa, Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * Math.PI * 2; return [x + Math.cos(a) * 7.6, y + 1.32, z + Math.sin(a) * 7.6, -a]; })));
    const halo = brilho(cor, 11, 0.3); halo.position.set(cx0, yCr, cz0); g.add(halo);
    const corHalo = new THREE.Color(cor);
    // rodada 7: uma estrela de brilho na ponta do cristal, do lado da câmera; anda e encolhe com ele
    const estrela = brilho(new THREE.Color(cor).lerp(new THREE.Color('#ffffff'), 0.75), 2.4, 1.0); estrela.renderOrder = 7; g.add(estrela);
    // feixe: um cone aberto, aditivo, que some para cima (degradê pela altura)
    const feixeMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
      uniforms: { uCor: { value: new THREE.Color(cor) }, uForca: { value: 0.2 } },
      vertexShader: 'varying float vY; varying vec3 vN, vV; void main(){ vY = position.y / 46.0; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 uCor; uniform float uForca; varying float vY; varying vec3 vN, vV; void main(){ float centro = pow(abs(dot(normalize(vN), vV)), 1.5); float a = uForca * centro * pow(1.0 - vY, 1.6) * smoothstep(0.0, 0.05, vY); gl_FragColor = vec4(uCor * a, a); }',
    });
    const feixe = new THREE.Mesh(feixeGeo, feixeMat); feixe.position.set(cx0, yCr + 1.5, cz0); feixe.renderOrder = 6; g.add(feixe);
    // O cristal é grande para ler no mapa inteiro, mas de perto (o zoom do quartel, ~5) ele tapava a praça. Então
    // ele encolhe com a aproximação, como um marcador: inteiro a partir do zoom ~3, metade no zoom 5 (o tamanho
    // da rodada 5), sempre com a base na ponta da torre. A distância vem da câmera que vai desenhá-lo.
    let kCr = 1;
    cristal.onBeforeRender = (_r, _c, cam) => { if (!cam.isPerspectiveCamera) return; const d = cam.position.distanceTo(cristal.position); if (d > 2000) return; kCr = 0.5 + 0.5 * THREE.MathUtils.smoothstep(d, 56, 98); };
    // o cristal gira devagar sem sair do lugar; o halo e o feixe são discretos de dia e acendem à noite
    animados.push((t) => {
      const yy = ponta.y - 0.15 + 3.8 * kCr + Math.sin(t * 1.3) * 0.15;
      cristal.scale.set(kCr, 1.9 * kCr, kCr); anel.scale.setScalar(kCr); halo.scale.setScalar(11 * kCr); feixe.position.y = yy + 1.5 * kCr;
      cristal.rotation.y = t * 0.5; cristal.position.y = yy; estrela.position.set(cx0, yy + 3.3 * kCr, cz0 + 0.6 * kCr); estrela.scale.setScalar((2.4 + 0.3 * Math.sin(t * 3.1)) * kCr); anel.rotation.y = t * 0.35; anel.position.y = yy - 0.6 * kCr; halo.position.y = yy;
      // (rodada 7: de dia o halo nosso é mais quente e um pouco mais forte, e o cristal acende mais: é o brilho
      // que diz onde está o coração da base)
      halo.material.opacity = (lado === 'nos' ? 0.3 : 0.22) + 0.25 * ceu.noite + Math.sin(t * 2) * 0.03; cristalMat.emissiveIntensity = 0.95 + 0.4 * ceu.noite;
      if (lado === 'nos') halo.material.color.set('#ff9a2a').lerp(corHalo, ceu.noite);
      feixeMat.uniforms.uForca.value = (0.22 + 0.4 * ceu.noite) * (0.92 + 0.08 * Math.sin(t * 1.7));
    });
    // o grupo do Núcleo: o que ele pôs na cena (degraus, patamar, castelo, cristal, anéis, halo, feixe) cai junto
    const grupoN = new THREE.Group(); grupoN.name = `nucleo-${lado}`; grupoN.position.set(x, y, z);
    const internoN = new THREE.Group(); internoN.position.set(-x, -y, -z); grupoN.add(internoN);
    for (const o of g.children.slice(nAntes)) internoN.add(o);
    g.add(grupoN);
    nucleos[lado] = { pos: new THREE.Vector3(x, y, z), topo: new THREE.Vector3(cx0, yCr, cz0), cristalMat, anelMat, grupo: grupoN, cristal, anel, halo, feixe, estrela, iLuz: luzes.length, yBase };
    luzes.push({ pos: new THREE.Vector3(cx0, yCr, cz0), cor, tam: 6, chao: yC + 0.1, noite: true });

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
        uBrilho: { value: new THREE.Color(cor) }, uForca: { value: lado === 'nos' ? 0.55 : 0.4 }, uLuz: { value: 1 },
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uT, uForca, uLuz; uniform vec3 uBase, uClaro, uBrilho; varying vec2 vUv;
        void main(){
          vec2 q = vUv - 0.5; float r = length(q) * 2.0, a = atan(q.y, q.x);
          float onda = 0.5 + 0.5 * sin(r * 24.0 - uT * 2.6 + sin(a * 5.0 + uT) * 0.6);
          float anel = smoothstep(0.82, 1.0, onda) * (1.0 - r * 0.55);
          // a água não recebe luz da cena: uLuz escurece à noite (senão a fonte ficava clara como de dia)
          vec3 c = mix(uBase, uClaro, anel * 0.45 + smoothstep(0.82, 1.0, r) * 0.3) * uLuz;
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
    const jato = brilho(cor, lado === 'nos' ? 7 : 6, 0.6); jato.position.set(x, y + 3.6, z); g.add(jato);
    // Rodada 4: à noite a fonte nossa era uma mancha ciano estourada (jato, poça de luz e brilho da água somados).
    // Agora o jato e o brilho da água baixam à noite, e a poça é menor: a fonte acende sem estourar
    const forca0 = aguaMat.uniforms.uForca.value;
    animados.push((t) => { aguaMat.uniforms.uT.value = t; jato.material.opacity = ((lado === 'nos' ? 0.42 : 0.3) + Math.sin(t * 3) * 0.08) * (1 - 0.55 * ceu.noite); aguaMat.uniforms.uForca.value = forca0 * (1 - 0.5 * ceu.noite); aguaMat.uniforms.uLuz.value = 1 - 0.62 * ceu.noite; });
    luzes.push({ pos: new THREE.Vector3(x, y + 2.5, z), cor, tam: lado === 'nos' ? 5.5 : 6, chao: y + 0.95, poca: 0.55 });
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
        luzes.push({ pos: new THREE.Vector3(x, y + 2.4, z), cor: '#ffb347', tam: 3.2, noite: true, chao: y + 0.1, fogo: true, miolo: 0.75 });
      } else {
        // o braço do poste aponta para o meio da rota; a lanterna fica a 1 unidade do poste, a 2,4 de altura
        const dx = p.x - x, dz = p.z - z, l = Math.hypot(dx, dz) || 1, sl = 1.05;
        lamps.eles.push({ x, y: y - 0.05, z, s: sl, ry: Math.atan2(dx, dz) });
        luzes.push({ pos: new THREE.Vector3(x + dx / l * sl, y + 2.5 * sl, z + dz / l * sl), cor: '#c58cff', tam: 4.2, noite: true, chao: y + 0.1, chama: true, fogo: true, miolo: 0.7, dyMiolo: -0.25 });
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
    // Rodada 4: caixotes, barris e sacos em pilhas encostadas no fundo de cada quartel (antes, soltos pela praça)
    const altCaixote = medir(caixoteB).max.y * 6.5;
    for (const q of QUARTEIS) for (const [pos, L, fr] of [[q.pos, 7.2 * ESCALA_QUARTEL[q.rota], q.frente || q.saida], [q.pos2, 6.4 * ESCALA_QUARTEL[q.rota], q.frente2 || q.saida]]) {
      const l = q.lado, ry = Math.atan2(fr[0] - pos[0], fr[1] - pos[1]), cs = Math.cos(ry), sn = Math.sin(ry);
      // local (x ao longo do salão, z para a rota) -> mundo
      const mundo = (lx, lz) => [pos[0] + lx * cs + lz * sn, pos[1] - lx * sn + lz * cs];
      const lado0 = r() < 0.5 ? -1 : 1;
      const pilha = [[lado0 * (L / 2 + 1.0), -0.9, 'c', 0], [lado0 * (L / 2 + 1.0), -0.9, 'c', 1], [lado0 * (L / 2 + 1.0), 0.45, 'c', 0], [lado0 * (L / 2 + 2.2), -1.0, 'b', 0], [lado0 * (L / 2 + 2.0), 0.2, 'b', 0], [lado0 * (L / 2 + 0.9), 1.6, 's', 0], [-lado0 * 1.5, -2.9, 'b', 0], [-lado0 * 0.5, -3.0, 'b', 0], [-lado0 * 2.5, -3.0, 's', 0]];
      for (const [lx, lz, tipo, andar] of pilha) {
        const [x, z] = mundo(lx, lz), y = alt(...mundo(lx, lz)) + andar * altCaixote * 0.98;
        if (amostrar(campos.dRota, x, z) < LARG_ROTA / 2 + 0.5) continue;
        (tipo === 'c' ? itC : tipo === 'b' ? itB : itS)[l].push({ x, y, z, ry: ry + (r() - 0.5) * 0.3 + (andar ? 0.35 : 0), s: tipo === 's' ? 6 : 6.5 });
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
    const lado = q.lado, [x, z] = q.pos, fr = q.frente || q.saida, dx = fr[0] - x, dz = fr[1] - z, l = Math.hypot(dx, dz) || 1;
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
  // Rodada 4: as passagens de pedra somiam no mapa inteiro (linha pontilhada). Agora são nove pedras grandes e
  // claras, quase encostadas, sobre um baixio com espuma (terreno.js): de longe, uma faixa clara atravessando o rio
  const pedrasPassagem = [];
  // duas fileiras desencontradas (uma faixa de ~4 de largura), para a passagem ler a ¼ do mapa
  // Rodada 5: a ¼ as passagens ainda eram riscos curtos (contavam-se as 7 travessias com atenção). Agora são três
  // fileiras, as de fora com pedras maiores, numa faixa de ~6 de largura que passa da água para as duas margens
  // Rodada 6: de perto as passagens pareciam um aterro de blocos brancos (pedras claras demais e encostadas umas
  // nas outras). Agora as pedras são um pouco menores e mais espaçadas, com água correndo nos vãos, e o material
  // (pedraDaPassagem) as pinta de pedra cinza molhada: escura e lisa na linha d'água, topo seco mais claro (é o
  // topo claro que conta a passagem a ¼ do mapa), musgo do nosso lado e fuligem do lado deles.
  for (const p of PEDRAS) for (const [f, k0, s0] of [[-1.8, -5, 6.4], [0, -4, 5.2], [1.8, -5, 6.4]]) for (let k = k0; k <= -k0; k++) { const x = p.pos[0] + k * 2.1 * Math.SQRT1_2 + f * Math.SQRT1_2 + (r() - 0.5) * 0.45, z = p.pos[1] - k * 2.1 * Math.SQRT1_2 + f * Math.SQRT1_2 + (r() - 0.5) * 0.45; pedrasPassagem.push({ x, y: AGUA - 0.3, z, s: s0 + r() * 1.4, sy: 4.6 + r() * 1.6, ry: r() * 6.3 }); }
  for (const v of VAUS) for (let k = 0; k < 16; k++) { const a = r() * 6.3, d = 5 + r() * 6; pedrasVau.push({ x: v[0] + Math.cos(a) * d, y: AGUA - 0.4, z: v[1] + Math.sin(a) * d, s: 3 + r() * 4, sy: 2 + r() * 3, ry: r() * 6.3 }); }
  const rochaC = await pecas('medieval/rock_single_C.gltf');
  g.add(instanciar(rochaC, pedrasVau, { nome: 'pedras-vau' }));
  const pedraDaPassagem = (m) => {
    const c = m.clone(); c.color = new THREE.Color(1.12, 1.12, 1.14); c.roughness = 0.75;
    c.onBeforeCompile = (sh) => {
      sh.uniforms.uPassagemA = { value: new THREE.Vector2(...PEDRAS[0].pos) }; sh.uniforms.uPassagemB = { value: new THREE.Vector2(...PEDRAS[1].pos) };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundoP; varying vec3 vNormP;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvMundoP = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz; vNormP = normalize(mat3(modelMatrix * instanceMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMundoP; varying vec3 vNormP; uniform vec2 uPassagemA, uPassagemB;\n${RUIDO_GLSL}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          {
            vec3 nP = normalize(vNormP); vec2 q = vMundoP.xz;
            float lado = smoothstep(-3.0, 3.0, (q.x - q.y) * 0.7071);      // 0 nosso, 1 deles
            float topo = smoothstep(0.55, 0.85, nP.y);
            float molhada = 1.0 - smoothstep(${(AGUA + 0.15).toFixed(2)}, ${(AGUA + 0.75).toFixed(2)}, vMundoP.y + (aRuido(q * 2.0) - 0.5) * 0.3);
            vec3 cinza = mix(vec3(0.5, 0.51, 0.52), vec3(0.64, 0.64, 0.62), aRuido(q * 1.3)) * mix(0.82, 1.6, topo); // topo seco claro: é o que conta a passagem a ¼
            // (rodada 7: a fileira do meio, a de pisar, tem o topo ainda mais claro: gasto de tanto pé)
            float meioP = 1.0 - smoothstep(0.5, 1.1, min(abs(dot(q - uPassagemA, vec2(0.7071, 0.7071))), abs(dot(q - uPassagemB, vec2(0.7071, 0.7071)))));
            cinza *= 1.0 + 0.22 * meioP * topo;
            cinza = mix(cinza, vec3(0.2, 0.22, 0.24), molhada * 0.85);           // pedra molhada: escura na linha d'água
            float mancha = smoothstep(0.38, 0.58, aFbm(q * 0.9 + vMundoP.y));
            vec3 musgo = mix(vec3(0.16, 0.33, 0.08), vec3(0.26, 0.44, 0.12), aRuido(q * 3.0));
            vec3 fuligem = vec3(0.09, 0.075, 0.085);
            cinza = mix(cinza, mix(musgo, fuligem, lado), mancha * mix(1.0, 0.45, topo) * (1.0 - molhada * 0.7) * 0.9);
            diffuseColor.rgb *= cinza * 1.25;
          }`);
    };
    c.customProgramCacheKey = () => 'pedra-passagem';
    return c;
  };
  g.add(instanciar(rochaC, pedrasPassagem, { nome: 'pedras-passagem', material: pedraDaPassagem }));

  // ---------- covas do rio: cripta, santuários e pilares ----------
  const [cripta, santuario, pilarH, caveira, osso, velas] = await Promise.all(['crypt', 'shrine', 'pillar', 'skull', 'bone_A', 'shrine_candles'].map((n) => pecas(`assombrado/${n}.gltf`)));
  const itCripta = [], itSant = [], itPilar = [], itCav = [], itOsso = [], itVelas = [], itPavilhao = [];
  for (const cv of COVAS) {
    const [x, z] = cv.pos, rx = cv.rioPos[0] - x, rz = cv.rioPos[1] - z, l = Math.hypot(rx, rz);
    const ux = rx / l, uz = rz / l, fundo = alt(x, z);
    // cripta no fundo da cova, de costas para a mata e de frente para o rio
    const cx = x - ux * (cv.raio + 1.2), cz = z - uz * (cv.raio + 1.2);
    // Rodada 4: a nossa cova usava a cripta de telhado laranja do lado assombrado; agora é um pavilhão de pedra
    // clara com friso de ouro (a cripta fica só na cova deles)
    if (cv.lado === 'eles') itCripta.push({ x: cx, y: alt(cx, cz) - 0.3, z: cz, ry: Math.atan2(ux, uz), s: 0.95 });
    else itPavilhao.push({ x: cx, y: alt(cx, cz) - 0.25, z: cz, ry: Math.atan2(ux, uz), s: 1 });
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
    const runaMat = new THREE.MeshBasicMaterial({ color: '#b8f4ff', transparent: true, opacity: 0.5, toneMapped: false, depthWrite: false }); // (rodada 7: mais clara, quase branca no miolo)
    const runa = new THREE.Mesh(new THREE.RingGeometry(cv.raio * 0.55, cv.raio * 0.6, 40), runaMat); runa.rotation.x = -Math.PI / 2; runa.position.set(x, fundo + 0.08, z); g.add(runa);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.4), runaMat); m.rotation.set(-Math.PI / 2, 0, -a); m.position.set(x + Math.cos(a) * cv.raio * 0.72, fundo + 0.08, z + Math.sin(a) * cv.raio * 0.72); g.add(m); }
    animados.push((t) => { runaMat.opacity = 0.7 + Math.sin(t * 1.2 + x) * 0.2; runa.rotation.z = t * 0.1; });
    luzes.push({ pos: new THREE.Vector3(x, fundo + 1.5, z), cor: '#8be0ff', tam: 4.2, noite: false, chao: fundo + 0.12, poca: 0.6 });
  }
  g.add(instanciar([{ geo: geoPavilhao(), mat: matPredio }], itPavilhao, { nome: 'pavilhao' }));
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
      const ang = r() * 6.3, d = rr * (0.3 + r() * (nosso ? 0.75 : 0.55)), px = x + Math.cos(ang) * d, pz = z + Math.sin(ang) * d, y = alt(px, pz); // (rodada 5: do lado deles os túmulos ficam dentro da clareira, que agora é menor)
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
    // Rodada 7: a chama tem miolo quase branco (o único ponto que estoura), dentro da brasa colorida
    const mioloF = new THREE.ConeGeometry(0.32, 1.2, 5);
    g.add(ms(mioloF, new THREE.MeshBasicMaterial({ color: '#fff0c4', toneMapped: false }), fogueiras.filter((f) => f.lado === 'nos'), 0.8), ms(mioloF, new THREE.MeshBasicMaterial({ color: '#f4e4ff', toneMapped: false }), fogueiras.filter((f) => f.lado === 'eles'), 0.8));
    for (const f of fogueiras) luzes.push({ pos: new THREE.Vector3(f.x, f.y + 1, f.z), cor: f.lado === 'nos' ? '#ff9a4a' : '#b07cff', tam: 4.5, noite: true, chao: f.y + 0.1, fogo: true, miolo: 1.5, dyMiolo: -0.35 });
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

  // ---------- estados das construções (entrada do elenco, 01/12/2026): dano, queda do Núcleo, escudo, reinício ----------
  // Dano em três níveis que se leem de relance, pela vida que o palco (main.js) desce devagar até a do lance:
  //   rachadura (vida < 0,8): fendas escuras na base; fumaça (< 0,6): vida.js já solta a fumaça do topo;
  //   fogo (< 0,32): chamas no topo e as fendas acendem em brasa. A torre balança um pouco quando leva golpe.
  const FENDAS = 4, CHAMAS = 5;
  const fendaGeo = new THREE.BoxGeometry(0.2, 1, 0.12); fendaGeo.translate(0, 0.5, 0);
  const fendas = new THREE.InstancedMesh(fendaGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), torres.length * FENDAS * 2);
  fendas.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(torres.length * FENDAS * 2 * 3).fill(0.08), 3);
  fendas.frustumCulled = false; fendas.name = 'fendas'; fendas.count = 0; g.add(fendas);
  const chamaGeo = new THREE.ConeGeometry(0.55, 1.9, 6, 1, true); chamaGeo.translate(0, 0.95, 0);
  const chamaMat = new THREE.MeshBasicMaterial({ color: '#ff8a2a', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const chamas = new THREE.InstancedMesh(chamaGeo, chamaMat, torres.length * CHAMAS);
  chamas.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(torres.length * CHAMAS * 3).fill(1), 3);
  chamas.frustumCulled = false; chamas.name = 'chamas'; chamas.count = 0; chamas.renderOrder = 5; g.add(chamas);
  // escudo: a nossa torre de fora sob pressão (falha aberta há tempo) ganha um véu de runas; nunca cai por isso
  const escudoGeo = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const escudoMat = new THREE.MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0.11, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const escudos = new THREE.InstancedMesh(escudoGeo, escudoMat, torres.length); escudos.count = 0; escudos.frustumCulled = false; escudos.renderOrder = 4; escudos.name = 'escudos'; g.add(escudos);
  const fendaDe = torres.map((t) => Array.from({ length: FENDAS }, (_, k) => ({ a: (k / FENDAS) * 6.28 + r() * 0.9, h: 1.6 + r() * 1.6, y0: 0.3 + r() * 1.2, inc: (r() - 0.5) * 0.9 })));
  const cBrasa = new THREE.Color('#ff6a1a'), cEscura = new THREE.Color('#140c0a'), cTmp = new THREE.Color();
  const porId = new Map(torres.map((t, i) => [t.id, i]));
  animados.push((t, estado) => {
    if (!estado?.torres) return;
    let nf = 0, nc = 0, ne = 0;
    for (const tr of estado.torres) {
      const i = porId.get(tr.id); if (i == null || tr.caida) continue;
      const T = torres[i], v = tr.vida ?? 1;
      if (tr.escudo > 0) { o3rTmp.position.set(T.pos[0], T.y, T.pos[1]); o3rTmp.rotation.set(0, t * 0.3, 0); o3rTmp.scale.set(4.3, 9.5 + Math.sin(t * 2) * 0.3, 4.3); o3rTmp.updateMatrix(); escudos.setMatrixAt(ne++, o3rTmp.matrix); }
      if (v >= 0.8) continue;
      const fogo = v < 0.32, k = Math.min(1, (0.8 - v) / 0.25);
      cTmp.copy(cEscura).lerp(cBrasa, fogo ? 0.75 + 0.25 * Math.sin(t * 9 + i) : 0);
      for (const f of fendaDe[i]) {
        // uma fenda em zigue-zague: dois traços tortos, um sobre o outro, na face da base
        for (let s2 = 0; s2 < 2; s2++) {
          const rr = 2.32, a = f.a + s2 * 0.12;
          o3rTmp.position.set(T.pos[0] + Math.cos(a) * rr, T.y + f.y0 + s2 * f.h * 0.5 * k, T.pos[1] + Math.sin(a) * rr);
          o3rTmp.rotation.set(0, -a + Math.PI / 2, (s2 ? -1 : 1) * (0.35 + f.inc * 0.3)); o3rTmp.scale.set(1, f.h * 0.55 * k, 1); o3rTmp.updateMatrix();
          fendas.setMatrixAt(nf, o3rTmp.matrix); fendas.setColorAt(nf, cTmp); nf++;
        }
      }
      if (fogo) for (let c = 0; c < CHAMAS; c++) {
        const a = c * 1.26 + i, d = c ? 1.1 : 0, fl = 0.75 + 0.35 * Math.sin(t * (7 + c) + i * 3) + 0.15 * Math.sin(t * 17 + c);
        o3rTmp.position.set(T.topo.x + Math.cos(a) * d, T.topo.y - 1.6 + (c ? -0.4 : 0), T.topo.z + Math.sin(a) * d);
        o3rTmp.rotation.set(Math.sin(t * 3 + c) * 0.15, a, Math.cos(t * 2.5 + c) * 0.15); o3rTmp.scale.set(c ? 0.8 : 1.25, fl * (c ? 1.1 : 1.7), c ? 0.8 : 1.25); o3rTmp.updateMatrix();
        chamas.setMatrixAt(nc, o3rTmp.matrix); chamas.setColorAt(nc, cTmp.set(c ? '#ff5a1a' : '#ffb03a')); nc++;
      }
    }
    fendas.count = nf; fendas.instanceMatrix.needsUpdate = true; fendas.instanceColor.needsUpdate = true;
    chamas.count = nc; chamas.instanceMatrix.needsUpdate = true; chamas.instanceColor.needsUpdate = true;
    escudos.count = ne; escudos.instanceMatrix.needsUpdate = true;
    // a torre que leva golpe treme (o topo, um instante)
    for (const tr of estado.torres) {
      if (tr.caida || !(tr.golpe > 0.05) || quedas.has(tr.id)) continue;
      const T = torres[porId.get(tr.id)]; if (!T) continue;
      const it = malhasTorre[`${T.lado}-${T.inst.tipo}`].itens[T.inst.i], sacode = Math.sin(t * 60) * 0.08 * tr.golpe;
      o3r.position.set(it.x + sacode, it.y, it.z); o3r.rotation.set(0, it.ry, sacode * 0.4); o3r.scale.setScalar(it.s); o3r.updateMatrix();
      cadaMalha(`${T.lado}-${T.inst.tipo}`, T.inst.i, (m, j) => m.setMatrixAt(j, o3r.matrix));
    }
  });

  // queda do Núcleo: treme, o cristal apaga e despenca, o castelo afunda inclinando e o entulho fica no lugar
  const ruinaNucleo = {};
  for (const lado of ['nos', 'eles']) {
    const N = nucleos[lado]; if (!N) continue;
    const grupo = new THREE.Group(); grupo.visible = false; grupo.name = 'ruina-nucleo';
    const blocos = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), pedraRuina[lado], 34);
    for (let k = 0; k < 34; k++) {
      const a = r() * 6.3, d = k < 10 ? r() * 3.5 : 3 + r() * 8, x = Math.cos(a) * d, z = Math.sin(a) * d, sc = k < 10 ? 1.6 + r() * 1.6 : 0.6 + r() * 1.1;
      o3rTmp.position.set(x, alt(N.pos.x + x, N.pos.z + z) - N.pos.y + sc * 0.35 + (k < 10 ? 1.2 + r() * 1.8 : 0), z); o3rTmp.rotation.set(r() * 3, r() * 3, r() * 3); o3rTmp.scale.set(sc, sc * 0.7, sc * 0.9); o3rTmp.updateMatrix(); blocos.setMatrixAt(k, o3rTmp.matrix);
    }
    blocos.instanceMatrix.needsUpdate = true; blocos.castShadow = blocos.receiveShadow = true; blocos.computeBoundingSphere(); grupo.add(blocos);
    const brasas = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.35, 0), matBrasaRuina, 16);
    for (let k = 0; k < 16; k++) { const a = r() * 6.3, d = r() * 8; brasas.setMatrixAt(k, new THREE.Matrix4().makeTranslation(Math.cos(a) * d, alt(N.pos.x + Math.cos(a) * d, N.pos.z + Math.sin(a) * d) - N.pos.y + 0.4, Math.sin(a) * d)); }
    brasas.instanceMatrix.needsUpdate = true; brasas.computeBoundingSphere(); grupo.add(brasas);
    grupo.position.copy(N.pos); g.add(grupo);
    ruinaNucleo[lado] = grupo;
  }
  const quedaNucleo = {};
  animados.push((t, estado) => {
    if (!estado?.nucleos) return;
    for (const lado of ['nos', 'eles']) {
      const N = nucleos[lado], en = estado.nucleos[lado]; if (!N || !en) continue;
      if (en.caido && quedaNucleo[lado] == null) { quedaNucleo[lado] = (estado.tempo - (en.caidoT ?? estado.tempo)) > 10 ? -1e9 : t; apagarLuz(N.iLuz); }
      if (quedaNucleo[lado] == null) continue;
      const e = t - quedaNucleo[lado];
      // 0 a 1,4 s: treme; 1,4 a 4 s: afunda e inclina; depois some e fica o entulho
      const tremor = e < 1.4 ? Math.sin(e * 55) * 0.25 * (e / 1.4) : 0, k = Math.min(1, Math.max(0, (e - 1.4) / 2.6));
      N.grupo.position.set(N.pos.x + tremor, N.pos.y - k * k * 16, N.pos.z + tremor * 0.6);
      N.grupo.rotation.set(k * 0.32, 0, -k * 0.22);
      N.cristalMat.emissiveIntensity = Math.max(0, 1 - e / 1.2) * 1.2;
      N.feixe.visible = N.halo.visible = N.estrela.visible = e < 1.0;
      if (e > 1.6) ruinaNucleo[lado].visible = true;
      if (k >= 1) N.grupo.visible = false;
    }
  });

  // a partida seguinte: tudo de pé de novo (torres, discos, faróis, ruínas escondidas, Núcleos inteiros)
  const origDisco = {}, origFarol = {};
  for (const l of ['nos', 'eles']) { origDisco[l] = Float32Array.from(discoTorre[l].instanceMatrix.array); origFarol[l] = Float32Array.from(faroTorre[l].instanceMatrix.array); }
  function reiniciar() {
    for (const id of quedas.keys()) {
      const T = torres.find((x) => x.id === id);
      T._baseOculta = false; poseTopo(T, 0);
      const it = malhasTorre[`${T.lado}-base`].itens[T.inst.iBase];
      o3r.position.set(it.x, it.y, it.z); o3r.rotation.set(0, it.ry, 0); o3r.scale.setScalar(it.s); o3r.updateMatrix();
      cadaMalha(`${T.lado}-base`, T.inst.iBase, (m, j) => m.setMatrixAt(j, o3r.matrix));
      ruinaDe.get(id).grupo.visible = false;
    }
    quedas.clear(); caidas.clear();
    for (const m of grpQueimado.children) m.count = 0;
    for (const l of ['nos', 'eles']) { discoTorre[l].instanceMatrix.array.set(origDisco[l]); discoTorre[l].instanceMatrix.needsUpdate = true; faroTorre[l].instanceMatrix.array.set(origFarol[l]); faroTorre[l].instanceMatrix.needsUpdate = true; }
    for (const lado of ['nos', 'eles']) {
      const N = nucleos[lado]; if (!N) continue;
      quedaNucleo[lado] = null; N.grupo.visible = true; N.grupo.position.copy(N.pos); N.grupo.rotation.set(0, 0, 0);
      N.feixe.visible = N.halo.visible = N.estrela.visible = true; ruinaNucleo[lado].visible = false;
    }
  }

  return {
    reiniciar,
    grupo: g, torres, nucleos, luzes, malhasTorre, chamines,
    /** Para onde a torre tomba ([dx, dz], unitário): o elenco põe a poeira da batida no chão lá. */
    ladoDaQueda(id) { const t = torres.find((x) => x.id === id); return t ? ladoDaQueda(t) : [0, 1]; },
    /** main.js liga o farol de cada torre aos brilhos (luz.js), para a torre que cai apagar o seu. */
    set aoApagarLuz(fn) { apagarLuz = fn; },
    atualizar(t, estado, noite = 0) { ceu.noite = noite; for (const f of animados) f(t, estado); },
  };
}
