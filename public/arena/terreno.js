// O chão da Arena: um terreno contínuo com relevo, barrancos, rampas e o leito do rio, pintado por pixel.
//
// Por que assim: o mapa precisa ler de longe (rotas de terra clara, rio, bases de pedra) e ter textura de
// perto (bordas gastas, lajes, areia molhada). Uma textura pintada ficaria borrada de perto ou pesada demais.
// Então a CPU calcula, numa grade de 1 unidade, as distâncias que importam (à rota, ao rio, às trilhas, às
// bases) e as guarda em duas texturas pequenas; o sombreador do chão usa essas distâncias mais ruído
// procedural para decidir a cor de cada pixel. A mesma grade dá a altura de qualquer ponto (unidades, árvores).
import * as THREE from 'three';
import { R, BORDA, ALTO, AGUA, LEITO, LARG_ROTA, ROTAS, RIO, TRILHAS, ACAMPAMENTOS, COVAS, VAUS, PONTES, PEDRAS, TORRES, QUARTEIS, NUCLEO, FONTE, plato, larguraRio, dRio, ladoDe } from './planta.js';
import { fbm, ruido, smooth, lerp, clamp, RUIDO_GLSL } from './ruido.js';

const N = 2 * BORDA + 1; // pontos da grade (passo de 1 unidade)
const idx = (i, j) => j * N + i;

/** Carimba a distância mínima de cada ponto de uma polilinha nas células em volta (muito mais rápido que testar todos os segmentos). */
function carimbar(dist, arg, pts, raio, id = 0) {
  for (let k = 0; k < pts.length; k++) {
    const [px, pz] = pts[k];
    const i0 = Math.max(0, Math.floor(px + BORDA - raio)), i1 = Math.min(N - 1, Math.ceil(px + BORDA + raio));
    const j0 = Math.max(0, Math.floor(pz + BORDA - raio)), j1 = Math.min(N - 1, Math.ceil(pz + BORDA + raio));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = i - BORDA - px, dz = j - BORDA - pz, d = Math.sqrt(dx * dx + dz * dz);
      const c = idx(i, j);
      if (d < dist[c]) { dist[c] = d; if (arg) { arg[c * 2] = id; arg[c * 2 + 1] = k; } }
    }
  }
}

export function criarCampos() {
  const T = N * N;
  const dRota = new Float32Array(T).fill(99), argRota = new Float32Array(T * 2);
  const dRioC = new Float32Array(T).fill(99), argRio = new Float32Array(T * 2);
  const dTrilha = new Float32Array(T).fill(99);
  ROTAS.forEach((r, ir) => carimbar(dRota, argRota, r.pts, 22, ir));
  carimbar(dRioC, argRio, RIO.pts, 34, 0);
  for (const t of TRILHAS) carimbar(dTrilha, null, t.pts, 10);
  // clareiras dos acampamentos contam como trilha (distância até a borda do círculo)
  for (const a of ACAMPAMENTOS) {
    const [ax, az] = a.pos;
    for (let j = Math.max(0, Math.floor(az + BORDA - a.raio - 10)); j <= Math.min(N - 1, Math.ceil(az + BORDA + a.raio + 10)); j++)
      for (let i = Math.max(0, Math.floor(ax + BORDA - a.raio - 10)); i <= Math.min(N - 1, Math.ceil(ax + BORDA + a.raio + 10)); i++) {
        const d = Math.max(0, Math.hypot(i - BORDA - ax, j - BORDA - az) - a.raio * 0.8), c = idx(i, j);
        if (d < dTrilha[c]) dTrilha[c] = d;
      }
  }

  const altura = new Float32Array(T), bordaRio = new Float32Array(T), mascPlato = new Float32Array(T), selva = new Float32Array(T), pavimento = new Float32Array(T);
  // calçada das bases: só nas rotas e em volta das construções; o resto do terreno alto é jardim
  const pracas = [];
  for (const t of TORRES) pracas.push([t.pos[0], t.pos[1], t.tier === 4 ? 6 : 4.8]);
  for (const q of QUARTEIS) { pracas.push([q.pos[0], q.pos[1], 7]); pracas.push([q.pos2[0], q.pos2[1], 7]); }
  for (const l of ['nos', 'eles']) { pracas.push([...NUCLEO[l], 15.5]); pracas.push([...FONTE[l], 11.5]); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const c = idx(i, j), x = i - BORDA, z = j - BORDA;
    // 1) terreno alto das bases, com barranco íngreme
    const pl = plato(x, z);
    mascPlato[c] = pl;
    let pv = 1 - smooth(LARG_ROTA / 2 + 1.5, LARG_ROTA / 2 + 4.5, dRota[c]);
    for (const [px, pz, pr] of pracas) { const d = Math.hypot(x - px, z - pz); if (d < pr + 3) pv = Math.max(pv, 1 - smooth(pr - 1, pr + 2, d)); }
    pavimento[c] = pv * plato(x, z, 0.85, 0.95);
    let h = ALTO * pl;
    // 2) relevo da selva em degraus (barrancos baixos), sumindo perto das rotas, do rio e das bases
    const dR = dRioC[c];
    const meia = larguraRio(dRio(x, z)) / 2, sd = dR - meia; // distância assinada à margem (negativa dentro da água)
    bordaRio[c] = sd;
    const fatorSelva = smooth(LARG_ROTA / 2 + 2, LARG_ROTA / 2 + 12, dRota[c]) * smooth(1, 9, sd) * (1 - plato(x, z, 0.8, 1.05)) * smooth(1, 6, dTrilha[c]);
    selva[c] = fatorSelva;
    let rel = (fbm(x / 26 + 3.1, z / 26 - 7.7) - 0.47) * 7 + (fbm(x / 9, z / 9) - 0.5) * 1.6;
    const passo = 1.5, k = rel / passo, f = k - Math.floor(k);
    rel = (Math.floor(k) + smooth(0.4, 0.6, f)) * passo; // degraus: patamares com beiradas íngremes
    h += Math.max(-0.6, rel) * fatorSelva;
    // a mata fica num patamar acima das trilhas e das rotas, com barranco curto na beira: na câmera inclinada
    // cada bloco de selva lê como degrau (o caminho corre embaixo, entre paredes de rocha e raiz)
    const bloco = smooth(LARG_ROTA / 2 + 4.5, LARG_ROTA / 2 + 7.5, dRota[c]) * smooth(2.0, 4.2, dTrilha[c]) * smooth(2.5, 8, sd) * (1 - plato(x, z, 0.8, 1.05));
    h += 1.7 * bloco;
    // ondulação leve em todo o chão baixo (trilhas e clareiras inclusive), sem os degraus
    h += (fbm(x / 14, z / 14) - 0.5) * 0.6 * (1 - pl);
    // 3) rotas: o chão segue a rota e vira rampa onde ela desce da base
    const ir = argRota[c * 2], kr = argRota[c * 2 + 1], pr = ROTAS[ir].pts[kr];
    const hRota = ALTO * plato(pr[0], pr[1], 0.9, 1.34);
    const wRota = 1 - smooth(LARG_ROTA / 2 + 0.5, LARG_ROTA / 2 + 6, dRota[c]);
    h = lerp(h, hRota + (fbm(x / 5, z / 5) - 0.5) * 0.25, wRota);
    // 4) clareiras dos acampamentos ficam planas
    for (const a of ACAMPAMENTOS) { const d = Math.hypot(x - a.pos[0], z - a.pos[1]); if (d < a.raio + 4) h = lerp(h, 0.15 + (fbm(x / 4, z / 4) - 0.5) * 0.3, 1 - smooth(a.raio, a.raio + 4, d)); }
    // 5) o rio: leito fundo no meio, raso nas margens e nos vaus das rotas
    let leito = lerp(LEITO, AGUA - 0.35, clamp((dR / Math.max(1, meia)) ** 2, 0, 1)) + (fbm(x / 3, z / 3) - 0.5) * 0.35;
    for (const v of VAUS) { const d = Math.hypot(x - v[0], z - v[1]); leito = Math.max(leito, lerp(leito, AGUA - 0.38, 1 - smooth(7, 13, d))); }
    for (const p of PEDRAS) { const d = Math.hypot(x - p.pos[0], z - p.pos[1]); leito = Math.max(leito, lerp(leito, AGUA - 0.55, 1 - smooth(3, 7, d))); }
    const margem = smooth(-1.5, 3.5, sd);
    h = lerp(leito, Math.max(h * smooth(0, 10, sd) + (AGUA + 0.55) * (1 - smooth(0, 10, sd)), AGUA + 0.25), margem);
    // 6) covas do rio: fundo seco cercado por uma borda de pedra, aberta para o lado da água
    for (const cv of COVAS) {
      const dx = x - cv.pos[0], dz = z - cv.pos[1], d = Math.hypot(dx, dz);
      if (d > cv.raio + 8) continue;
      const rx = cv.rioPos[0] - cv.pos[0], rz = cv.rioPos[1] - cv.pos[1], rl = Math.hypot(rx, rz);
      const virado = d > 0.01 ? (dx * rx + dz * rz) / (d * rl) : 0; // 1 = de frente para o rio
      const aberto = smooth(0.35, 0.8, virado);
      const fundo = AGUA + 0.3;
      h = lerp(h, fundo, 1 - smooth(cv.raio - 0.5, cv.raio + 0.5, d));
      h += (1 - aberto) * smooth(cv.raio - 0.6, cv.raio + 0.8, d) * (1 - smooth(cv.raio + 2.2, cv.raio + 5.5, d)) * 2.6;
    }
    // 7) moldura: montanhas fora da área jogável (o rio sai por um desfiladeiro)
    const e = Math.max(Math.abs(x), Math.abs(z));
    const mont = smooth(R + 1, R + 24, e) * smooth(4, 16, sd);
    h += mont * (5 + fbm(x / 16 + 40, z / 16) * 18 + (fbm(x / 5, z / 5) - 0.5) * 3);
    altura[c] = h;
  }
  // Relevo legível: inclinação e curvatura da altura, calculadas na grade de 1 unidade (mais fina que a malha).
  // Na câmera inclinada do gênero um barranco que olha para o norte nem aparece; o que o olho lê é o pé do
  // barranco escurecido no chão baixo e a beirada clara do patamar. A curvatura (altura menos a média em volta)
  // dá exatamente isso: negativa no pé (côncavo), positiva na beirada (convexo).
  const inclinacao = new Float32Array(T), curva = new Float32Array(T), curvaLarga = new Float32Array(T);
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
    const c = idx(i, j);
    inclinacao[c] = Math.hypot(altura[c + 1] - altura[c - 1], altura[c + N] - altura[c - N]) / 2;
  }
  const media = (raio) => {
    // caixa separável, duas passadas (aproxima uma gaussiana)
    let a = Float32Array.from(altura), b = new Float32Array(T);
    for (let passo = 0; passo < 2; passo++) {
      for (let j = 0; j < N; j++) { let acc = 0; for (let i = -raio; i <= raio; i++) acc += a[idx(clamp(i, 0, N - 1), j)]; for (let i = 0; i < N; i++) { b[idx(i, j)] = acc / (2 * raio + 1); acc += a[idx(Math.min(N - 1, i + raio + 1), j)] - a[idx(Math.max(0, i - raio), j)]; } }
      for (let i = 0; i < N; i++) { let acc = 0; for (let j = -raio; j <= raio; j++) acc += b[idx(i, clamp(j, 0, N - 1))]; for (let j = 0; j < N; j++) { a[idx(i, j)] = acc / (2 * raio + 1); acc += b[idx(i, Math.min(N - 1, j + raio + 1))] - b[idx(i, Math.max(0, j - raio))]; } }
    }
    return a;
  };
  const m2 = media(2), m6 = media(6);
  for (let c = 0; c < T; c++) { curva[c] = altura[c] - m2[c]; curvaLarga[c] = altura[c] - m6[c]; }
  return { N, altura, dRota, dRioC, bordaRio, dTrilha, mascPlato, selva, pavimento, argRio, inclinacao, curva, curvaLarga };
}

/** Amostra bilinear de uma grade da Arena em qualquer ponto do mundo. */
export function amostrar(grade, x, z) {
  const fx = clamp(x + BORDA, 0, N - 1.001), fz = clamp(z + BORDA, 0, N - 1.001);
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
  const a = grade[idx(i, j)], b = grade[idx(i + 1, j)], c = grade[idx(i, j + 1)], d = grade[idx(i + 1, j + 1)];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Duas texturas RGBA8 com as distâncias, para o sombreador do chão e da água. */
function texturas(campos) {
  const { altura, dRota, bordaRio, dTrilha, mascPlato, selva, pavimento } = campos;
  const A = new Uint8Array(N * N * 4), B = new Uint8Array(N * N * 4);
  for (let c = 0; c < N * N; c++) {
    A[c * 4] = clamp(dRota[c] / 24, 0, 1) * 255;
    A[c * 4 + 1] = clamp((bordaRio[c] + 12) / 48, 0, 1) * 255;
    A[c * 4 + 2] = clamp(dTrilha[c] / 12, 0, 1) * 255;
    A[c * 4 + 3] = pavimento[c] * 255;
    B[c * 4] = clamp((altura[c] + 6) / 30, 0, 1) * 255;
    B[c * 4 + 1] = selva[c] * 255;
    B[c * 4 + 2] = mascPlato[c] * 255; B[c * 4 + 3] = 255;
  }
  // terceira textura: inclinação, curvatura fina, curvatura larga e rampa (onde a rota desce da base)
  const Cc = new Uint8Array(N * N * 4), { inclinacao, curva, curvaLarga } = campos;
  for (let c = 0; c < N * N; c++) {
    Cc[c * 4] = clamp(inclinacao[c] / 2, 0, 1) * 255;
    Cc[c * 4 + 1] = clamp(0.5 + curva[c] * 0.5, 0, 1) * 255;
    Cc[c * 4 + 2] = clamp(0.5 + curvaLarga[c] * 0.22, 0, 1) * 255;
    // rampa só onde a rota desce da base (perto da borda do terreno alto), não onde ela desce até o vau do rio
    const naRota = 1 - smooth(LARG_ROTA / 2 - 0.5, LARG_ROTA / 2 + 1.5, dRota[c]);
    const pl = plato((c % N) - BORDA, Math.floor(c / N) - BORDA, 0.8, 1.45), pertoDaBase = smooth(0.0, 0.06, pl);
    Cc[c * 4 + 3] = naRota * smooth(0.12, 0.3, inclinacao[c]) * pertoDaBase * 255;
  }
  const mk = (d) => { const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  return { texA: mk(A), texB: mk(B), texC: mk(Cc) };
}

// cores em sRGB; o THREE.Color converte para o espaço linear do sombreador
export const PALETA = {
  gramaNos: ['#5f8445', '#6d904e', '#50743f'], gramaEles: ['#4e4a52', '#59535c', '#45414a'],
  terraNos: ['#cdab78', '#b48f5e'], terraEles: ['#a99b90', '#94867c'],
  pedraNos: ['#ddd5c1', '#c5bca6'], pedraEles: ['#625a6c', '#4d4757'],
  rochaNos: ['#8d8579', '#a69d8d'], rochaEles: ['#4f4652', '#625866'],
  areia: '#d8c695', lodo: '#5f6448', musgo: '#3f5f35', cinzaEles: '#4a4450',
};

export function criarTerreno({ pesado = false } = {}) {
  const campos = criarCampos();
  const { texA, texB, texC } = texturas(campos);
  // malha: mais fina no meio (área jogável), mais grossa na moldura; 1 unidade por quadrado no modo pesado
  const seg = pesado ? 264 : 160;
  const geo = new THREE.PlaneGeometry(2 * BORDA, 2 * BORDA, seg, seg);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let k = 0; k < pos.count; k++) pos.setY(k, amostrar(campos.altura, pos.getX(k), pos.getZ(k)));
  geo.computeVertexNormals();

  const u = {
    uCampoA: { value: texA }, uCampoB: { value: texB }, uCampoC: { value: texC }, uBorda: { value: BORDA }, uLargRota: { value: LARG_ROTA },
    uLonge: { value: 0 }, // 1 no mapa inteiro, 0 de perto: a beirada dos patamares engrossa de longe (main.js)
  };
  const cor = (k, v) => { u[k] = { value: new THREE.Color(v) }; };
  PALETA.gramaNos.forEach((c, i) => cor(`uGN${i}`, c)); PALETA.gramaEles.forEach((c, i) => cor(`uGE${i}`, c));
  PALETA.terraNos.forEach((c, i) => cor(`uTN${i}`, c)); PALETA.terraEles.forEach((c, i) => cor(`uTE${i}`, c));
  PALETA.pedraNos.forEach((c, i) => cor(`uPN${i}`, c)); PALETA.pedraEles.forEach((c, i) => cor(`uPE${i}`, c));
  PALETA.rochaNos.forEach((c, i) => cor(`uRN${i}`, c)); PALETA.rochaEles.forEach((c, i) => cor(`uRE${i}`, c));
  cor('uAreia', PALETA.areia); cor('uLodo', PALETA.lodo); cor('uMusgo', PALETA.musgo); cor('uCinza', PALETA.cinzaEles);

  // Lambert e não Standard: o chão é fosco de qualquer jeito e cobre a tela toda; a luz mais simples pesa menos
  const mat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMundo; varying vec3 vNormalMundo;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz; vNormalMundo = normalize(mat3(modelMatrix) * objectNormal);');
    const decl = Object.keys(u).map((k) => (k.startsWith('uCampo') ? `uniform sampler2D ${k};` : k === 'uBorda' || k === 'uLargRota' || k === 'uLonge' ? `uniform float ${k};` : `uniform vec3 ${k};`)).join('\n');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vMundo; varying vec3 vNormalMundo;\n${decl}\n${RUIDO_GLSL}\n${CHAO_GLSL}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb = corDoChao(vMundo, normalize(vNormalMundo));');
  };
  const malha = new THREE.Mesh(geo, mat);
  malha.receiveShadow = true;
  malha.name = 'terreno';

  // o mundo além da borda (a moldura) fica em moldura.js

  const altura = (x, z) => amostrar(campos.altura, x, z);
  return { malha, campos, altura, texA, texB, texC, uLonge: u.uLonge };
}

// O sombreador do chão. Toda a pintura acontece aqui: grama dos dois lados, terra das rotas com borda gasta,
// lajes das bases, areia e lodo do rio, rocha nas encostas.
const CHAO_GLSL = /* glsl */`
vec4 campoA(vec2 p){ return texture2D(uCampoA, (p + uBorda + 0.5) / (2.0 * uBorda + 1.0)); }
vec4 campoB(vec2 p){ return texture2D(uCampoB, (p + uBorda + 0.5) / (2.0 * uBorda + 1.0)); }
vec4 campoC(vec2 p){ return texture2D(uCampoC, (p + uBorda + 0.5) / (2.0 * uBorda + 1.0)); }
// lajes: fileiras desencontradas, cada laje com um tom, rejunte escuro
vec3 lajes(vec2 p, vec3 a, vec3 b, out float rejunte){
  vec2 q = p / vec2(3.4, 2.3);
  q.x += floor(q.y) * 0.5;
  vec2 id = floor(q), f = fract(q);
  float h = aHash(id);
  float e = min(min(f.x, 1.0 - f.x) * 3.4, min(f.y, 1.0 - f.y) * 2.3);
  rejunte = 1.0 - smoothstep(0.05, 0.13, e);
  float racha = smoothstep(0.035, 0.0, abs(f.y - 0.3 - 0.4 * f.x * aHash(id + 9.1))) * step(0.82, aHash(id + 5.3));
  rejunte = max(rejunte, racha * 0.7);
  return mix(a, b, h) * (0.88 + 0.22 * aHash(id + 3.7)) * (0.94 + 0.12 * aRuido(p * 1.7));
}
vec3 corDoChao(vec3 w, vec3 n){
  vec2 p = w.xz;
  vec4 A = campoA(p); vec4 B = campoB(p);
  float dRota = A.r * 24.0, bordaRio = A.g * 48.0 - 12.0, dTrilha = A.b * 12.0, pav = A.a, selva = B.g, plato = B.b;
  // de que lado estamos: a fronteira é o rio, com a borda rasgada por ruído
  float lado = smoothstep(-7.0, 7.0, (p.x - p.y) * 0.7071 + (aRuido(p * 0.06) * 0.65 + aRuido(p * 0.13 + 3.0) * 0.35 - 0.5) * 16.0);
  // (custo: o chão é o que mais pesa na placa de vídeo, porque cobre a tela toda; por isso cada ruído caro
  // só é calculado onde o resultado aparece: lajes só na calçada, borda gasta só perto da rota, e assim por diante)
  float g1 = aRuido(p * 0.045) * 0.65 + aRuido(p * 0.1 + 7.0) * 0.35, g2 = aRuido(p * 0.21 + 5.0) * 0.6 + aRuido(p * 0.43 + 2.0) * 0.4, g3 = aRuido(p * 1.7);
  vec3 gN = mix(mix(uGN0, uGN1, smoothstep(0.35, 0.68, g1)), uGN2, smoothstep(0.5, 0.8, g2) * 0.7);
  vec3 gE = mix(mix(uGE0, uGE1, smoothstep(0.35, 0.68, g1)), uGE2, smoothstep(0.45, 0.8, g2) * 0.8);
  gN = mix(gN, uMusgo, selva * 0.45 * smoothstep(0.3, 0.7, g2));      // chão de mata, mais escuro
  gE = mix(gE, uCinza, selva * 0.3 * smoothstep(0.3, 0.7, g2));
  vec3 col = mix(gN, gE, lado) * (0.92 + 0.16 * g3);
  // terra batida das rotas: borda rasgada e manchas gastas além da borda
  float rota = 0.0, gasto = 0.0;
  if (dRota < uLargRota * 0.5 + 5.5) {
    float borda = dRota + (aFbm(p * 0.33) - 0.5) * 2.8;
    rota = 1.0 - smoothstep(uLargRota * 0.5 - 0.9, uLargRota * 0.5 + 0.5, borda);
    gasto = (1.0 - smoothstep(uLargRota * 0.5, uLargRota * 0.5 + 3.5, borda)) * smoothstep(0.52, 0.62, aFbm(p * 0.9 + 11.0));
  }
  float fT = aRuido(p * 0.15) * 0.6 + aRuido(p * 0.31 + 1.0) * 0.4;
  vec3 terra = mix(mix(uTN0, uTN1, fT), mix(uTE0, uTE1, fT), lado);
  terra *= 0.9 + 0.18 * aRuido(p * 3.1);
  // sulcos de carroça e pedrinhas: a terra não é chapada
  terra *= 1.0 - 0.12 * smoothstep(0.62, 0.7, aRuido(p * 0.8 + vec2(3.0, 9.0))) ;
  terra = mix(terra, terra * 1.25, step(0.93, aHash(floor(p * 2.3))));
  // trilhas da selva, mais estreitas e com grama no meio
  float trilha = (1.0 - smoothstep(1.1, 2.2, dTrilha + (aRuido(p * 0.7) - 0.5) * 1.4)) * (1.0 - plato);
  // jardim do terreno alto: grama baixa e mais clara do nosso lado, cinza de cinzas do lado deles
  vec3 jardim = mix(mix(uGN1, vec3(0.40, 0.50, 0.25), 0.3), mix(uGE1, uCinza, 0.4), lado) * (0.92 + 0.16 * aRuido(p * 1.3));
  jardim = mix(jardim, jardim * vec3(1.25, 1.15, 0.7), step(0.965, aHash(floor(p * 3.0))) * (1.0 - lado)); // florzinhas
  col = mix(col, jardim, smoothstep(0.6, 0.95, plato) * (1.0 - selva));
  col = mix(col, terra * 0.95, max(rota, max(gasto * 0.75, trilha * 0.85)));
  // lajes das bases (a rota dentro da base vira calçada mais clara)
  float pedra = 0.0;
  if (pav > 0.2) {
    pedra = smoothstep(0.45, 0.75, pav + (aFbm(p * 0.25) - 0.5) * 0.45);
    float rej;
    vec3 laje = lado < 0.5 ? lajes(p, uPN0, uPN1, rej) : lajes(p, uPE0, uPE1, rej);
    laje *= 1.0 - rej * 0.45;
    laje = mix(laje, laje * 1.08, rota);
    // musgo e grama nas juntas perto da borda da calçada
    laje = mix(laje, jardim * 0.8, rej * (1.0 - smoothstep(0.6, 0.95, pav)) * 0.8);
    col = mix(col, laje, pedra);
  }
  // margens do rio: areia seca, areia molhada e lodo no fundo
  float areia = 1.0 - smoothstep(0.5, 3.2, bordaRio + (aRuido(p * 0.6) - 0.5) * 2.0);
  vec3 corAreia = mix(uAreia, uAreia * vec3(0.7, 0.72, 0.8), lado);
  col = mix(col, corAreia * (0.9 + 0.15 * g3), areia);
  col = mix(col, corAreia * 0.62, 1.0 - smoothstep(-1.2, 0.6, bordaRio));
  col = mix(col, uLodo * 0.8, (1.0 - smoothstep(-5.0, -1.5, bordaRio)) * (1.0 - rota * 0.85));
  // no vau, a terra da rota segue por baixo da água: quem olha vê que a rota atravessa
  col = mix(col, terra * 0.85, rota * (1.0 - smoothstep(-0.5, 1.5, bordaRio)) * 0.8);
  // rampas: onde a rota desce da base, a terra vira degraus de pedra com a borda marcada (lê na câmera inclinada)
  vec4 Cc = campoC(p);
  float incl = Cc.r * 2.0, cf = (Cc.g - 0.5) * 2.0, cl = (Cc.b - 0.5) / 0.22, rampa = Cc.a;
  if (rampa > 0.02) {
    float e = 0.7;
    vec2 gr = vec2(campoB(p + vec2(e, 0.0)).r - campoB(p - vec2(e, 0.0)).r, campoB(p + vec2(0.0, e)).r - campoB(p - vec2(0.0, e)).r);
    vec2 dir = normalize(gr + 1e-5);
    float deg = fract(dot(p, dir) * 0.95 + aRuido(p * 0.8) * 0.15);
    float rej2; vec3 pedraRampa = (lado < 0.5 ? lajes(p * 1.3, uPN0, uPN1, rej2) : lajes(p * 1.3, uPE0, uPE1, rej2)) * 0.92;
    pedraRampa *= 1.0 - 0.38 * smoothstep(0.78, 0.95, deg) + 0.1 * smoothstep(0.0, 0.12, deg) * (1.0 - smoothstep(0.12, 0.3, deg));
    float bordaR = smoothstep(uLargRota * 0.5 - 1.6, uLargRota * 0.5 - 0.4, dRota);
    pedraRampa *= 1.0 - 0.35 * bordaR;
    col = mix(col, pedraRampa, rampa * rota);
  }
  // encostas íngremes viram rocha em camadas (pela malha e pela grade fina, que pega os degraus da selva)
  float inclin = 1.0 - n.y;
  float rocha = smoothstep(0.28, 0.5, inclin + (aRuido(p * 0.5) - 0.5) * 0.12);
  // (de longe a faixa de rocha dos degraus da selva alarga: no mapa inteiro ela é a linha que desenha o patamar)
  rocha = max(rocha, smoothstep(0.62 - 0.3 * uLonge, 1.0 - 0.3 * uLonge, incl + (aRuido(p * 0.9) - 0.5) * 0.25) * (1.0 - rota) * (1.0 - pedra));
  float camada = fract(w.y * 0.9 + aRuido(p * 0.4) * 0.6);
  vec3 corRocha = mix(mix(uRN0, uRN1, camada), mix(uRE0, uRE1, camada), lado) * (0.85 + 0.25 * aRuido(p * 2.0 + w.y));
  col = mix(col, corRocha, rocha);
  // fora da área jogável: chão de mata fechada, mais escuro (o olho fica no mapa)
  // (a moldura é um vale de verdade, não um fundo preto: escurece só um pouco e perde cor, como longe)
  float fora = smoothstep(92.0, 112.0, max(abs(p.x), abs(p.y)) + (aRuido(p * 0.2) - 0.5) * 6.0);
  float cinzaFora = dot(col, vec3(0.3, 0.55, 0.15));
  col = mix(col, mix(col, vec3(cinzaFora), 0.3) * vec3(0.74, 0.78, 0.8), fora);
  // pé de barranco escurecido (oclusão) e beirada do patamar clareada: o relevo aparece de cima
  // de longe (mapa inteiro) os degraus da selva sumiam: a beirada clara e o pé escuro engrossam com uLonge,
  // e a curvatura larga (que pega o patamar inteiro, não só a quina) pesa mais
  float kL = 1.0 + 1.4 * uLonge;
  float pe = clamp((-cl * (0.14 + 0.1 * uLonge) - cf * 0.32) * kL, 0.0, 0.34 + 0.18 * uLonge) * (1.0 - 0.75 * rota) * (1.0 - 0.5 * trilha);
  float beirada = clamp((cf * 0.45 + cl * (0.08 + 0.08 * uLonge)) * kL, 0.0, 0.28 + 0.2 * uLonge) * (1.0 - areia);
  col *= 1.0 - pe;
  col = mix(col, col * 1.22 + vec3(0.025, 0.022, 0.015), beirada);
  col *= 1.0 - 0.12 * smoothstep(0.12, 0.3, inclin) * (1.0 - rocha);
  return col;
}
`;
