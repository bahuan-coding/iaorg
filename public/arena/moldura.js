// A moldura: o mundo além da borda do mapa. Na rodada 1 era um plano escuro que, no celular em pé, aparecia
// como duas faixas pretas em cima e embaixo do mapa (que ficava parecendo uma ilha).
//
// Agora o vale da Arena continua: do nosso lado (sul e oeste) a mata baixa sobe em colinas verdes até serras
// de pedra clara; do lado deles (norte e leste) a terra sobe em escarpas em patamares (paredões de rocha em
// camadas, brasa nas fendas), com chão de cinza e bosques de mata seca nos patamares; o rio segue
// pelo vale nas duas pontas, até sumir na névoa. É uma malha só, com um sombreador que pinta copas (células
// de ruído: a mata vista de longe), rocha nas encostas e a névoa de distância. A malha começa exatamente na
// borda do terreno (mesma altura na emenda), então não há degrau nem buraco entre o mapa e o mundo.
import * as THREE from 'three';
import { R, BORDA, AGUA, ladoDe } from './planta.js';
import { amostrar } from './terreno.js';
import { fbm, smooth, RUIDO_GLSL } from './ruido.js';

const LONGE = 760; // meio lado do mundo desenhado
const FINO = 168;  // até BORDA + FINO a grade é fina (as escarpas deles precisam de vértices para existir)

/** Altura do mundo fora do terreno: colinas que crescem em serras, com o vale do rio na diagonal. */
function alturaFora(x, z) {
  const e = Math.max(Math.abs(x), Math.abs(z));
  const vale = smooth(9, 46, Math.abs(x - z) * Math.SQRT1_2); // 0 no leito do rio, 1 longe dele
  const perto = 6 + fbm(x / 16 + 40, z / 16) * 18;                       // a mesma serra da borda do terreno
  const serra = smooth(BORDA - 6, BORDA + 140, e) * (10 + fbm(x / 70 + 3, z / 70 - 5) * 70 + fbm(x / 22, z / 22) * 14);
  const eles = smooth(-30, 40, ladoDe(x, z));                           // o lado deles é mais alto e escarpado
  let h = (perto + serra * (0.8 + 0.5 * eles)) * vale;
  // Rodada 3: do lado deles a terra sobe em escarpas, patamares chatos e paredões curtos (terra rachada,
  // não colina macia). O degrau é a altura quantizada com a quina suavizada; a borda dos patamares é
  // rasgada por ruído para não virar curva de nível de mapa.
  // Rodada 4: o júri leu os patamares de 7,5 como curvas de nível chapadas. Agora são escarpas de verdade:
  // degraus de 13, paredão curto e íngreme, e a borda de cada patamar entortada por dois ruídos (não anel)
  if (eles > 0.01) {
    const passo = 13, k = (h + (fbm(x / 21 - 9, z / 21 + 4) - 0.5) * 14 + (fbm(x / 7 + 2, z / 7 - 6) - 0.5) * 4) / passo, f = k - Math.floor(k);
    const degrau = (Math.floor(k) + smooth(0.8, 0.97, f)) * passo;
    h += (degrau - h) * eles * smooth(BORDA - 2, BORDA + 10, e) * vale;
  }
  return Math.max(AGUA - 1.4, h + (1 - vale) * (AGUA - 1.2));
}

// Céu do horizonte, pintado na névoa da moldura: a câmera do gênero quase não vê céu, então o "céu" que se vê
// é a névoa sobre as serras do fundo. Ela ganha cor pela direção: quente para o lado do sol, fria do outro
// (no fim de tarde, ouro a oeste e lilás a leste). luz.js atualiza estes valores a cada mudança de hora.
export const ceu = {
  uSolXZ: { value: new THREE.Vector2(0, 1) },
  uCeuSol: { value: new THREE.Color('#bcd0e2') },
  uCeuOposto: { value: new THREE.Color('#bcd0e2') },
  uNoiteM: { value: 0 },
};

export function criarMoldura(campos) {
  // grade com uma fileira de vértices exatamente em ±BORDA (a emenda com o terreno)
  const eixo = [];
  for (let v = -LONGE; v < -BORDA - FINO - 1; v += 24) eixo.push(v);
  for (let v = -BORDA - FINO; v < -BORDA - 1; v += 8) eixo.push(v);
  for (let v = -BORDA; v <= BORDA + 0.01; v += 12) eixo.push(Math.min(v, BORDA));
  if (eixo[eixo.length - 1] !== BORDA) eixo.push(BORDA);
  for (let v = BORDA + 6; v <= BORDA + FINO; v += 8) eixo.push(v);
  for (let v = BORDA + FINO + 24; v <= LONGE; v += 24) eixo.push(v);
  const n = eixo.length, pos = new Float32Array(n * n * 3), ind = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = eixo[i], z = eixo[j], e = Math.max(Math.abs(x), Math.abs(z)), k = (j * n + i) * 3;
    // dentro do terreno a moldura fica escondida logo abaixo dele; na emenda, a mesma altura
    const y = e < BORDA - 0.5 ? amostrar(campos.altura, x, z) - 1.5 : e <= BORDA + 0.5 ? amostrar(campos.altura, x, z) - 0.05 : alturaFora(x, z);
    pos[k] = x; pos[k + 1] = y; pos[k + 2] = z;
  }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    const a = j * n + i, b = a + 1, c = a + n, d = c + 1;
    // pula os quadrados inteiramente debaixo do terreno (economia: ninguém os vê)
    const dentro = [a, b, c, d].every((q) => Math.max(Math.abs(pos[q * 3]), Math.abs(pos[q * 3 + 2])) < BORDA - 0.5);
    if (!dentro) ind.push(a, c, b, b, c, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setIndex(ind);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0, flatShading: false });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, ceu);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMundoM; varying vec3 vNormalM;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvMundoM = (modelMatrix * vec4(transformed, 1.0)).xyz; vNormalM = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vMundoM; varying vec3 vNormalM;\nuniform vec2 uSolXZ; uniform vec3 uCeuSol, uCeuOposto; uniform float uNoiteM;\n${RUIDO_GLSL}\n${MOLDURA_GLSL}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb = corDaMoldura(vMundoM, normalize(vNormalM));')
      // brasa nas fendas das escarpas deles: fraca de dia, acesa à noite
      // (rodada 4: à noite a brasa quase não se via; agora acende de verdade, nas fendas e nas rachaduras)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += gBrasaCorM * gBrasaM * mix(0.05, 1.2, uNoiteM);')
      .replace('#include <fog_fragment>', `#ifdef USE_FOG
        // além da névoa da câmera, o mundo some no céu conforme se afasta da borda do mapa (perspectiva aérea):
        // o olho fica no mapa e a borda de cima da tela vira céu em degradê
        float eM = max(abs(vMundoM.x), abs(vMundoM.z));
        float fogFactor = max(smoothstep(fogNear, fogFar, vFogDepth), smoothstep(${(BORDA + 30).toFixed(1)}, ${(BORDA + 430).toFixed(1)}, eM) * 0.9);
        // (rodada 5: do lado deles a névoa pesa menos perto do mapa: as escarpas escuras não viram ondas cinza)
        fogFactor *= mix(1.0, 0.62, smoothstep(-30.0, 30.0, (vMundoM.x - vMundoM.z) * 0.7071) * (1.0 - smoothstep(${(BORDA + 60).toFixed(1)}, ${(BORDA + 260).toFixed(1)}, eM)));
        vec2 dirV = normalize(vMundoM.xz - cameraPosition.xz + 1e-4);
        float paraSol = dot(dirV, uSolXZ) * 0.5 + 0.5;
        gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(uCeuOposto, uCeuSol, smoothstep(0.1, 1.0, paraSol)), fogFactor);
      #endif`);
  };
  const malha = new THREE.Mesh(geo, mat);
  malha.name = 'moldura'; malha.receiveShadow = false;
  return malha;
}

const MOLDURA_GLSL = /* glsl */`
float gBrasaM = 0.0;
vec3 gBrasaCorM = vec3(1.0, 0.32, 0.08);
// células: o centro de cada copa clareia, a borda escurece (mata vista de longe)
float copas(vec2 p, out float id){
  vec2 i = floor(p), f = fract(p); float d1 = 9.0, d2 = 9.0; id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), o = vec2(aHash(i + g), aHash(i + g + 7.3));
    float d = length(g + o - f);
    if (d < d1) { d2 = d1; d1 = d; id = aHash(i + g + 3.1); } else if (d < d2) d2 = d;
  }
  return d1;
}
vec3 corDaMoldura(vec3 w, vec3 n){
  vec2 p = w.xz;
  float lado = smoothstep(-30.0, 30.0, (p.x - p.y) * 0.7071 + (aFbm(p * 0.01) - 0.5) * 60.0);
  float incl = 1.0 - n.y;
  float camada = fract(w.y * 0.35 + aRuido(p * 0.03) * 0.8);
  float alto = smoothstep(40.0, 70.0, w.y + (aRuido(p * 0.05) - 0.5) * 18.0);
  vec3 col = vec3(0.0);
  // ---- o nosso lado: mata baixa em copas, rocha clara nas encostas, cume claro ----
  if (lado < 0.999) {
    float id; float c = copas(p / 2.8, id);
    float copa = 1.0 - smoothstep(0.2, 0.75, c);
    vec3 mataN = mix(vec3(0.035, 0.075, 0.03), vec3(0.07, 0.13, 0.045), id) * (0.62 + 0.42 * copa) * (0.85 + 0.3 * aRuido(p * 0.07));
    // rodada 4: a mata do nosso lado era um tapete liso; agora tem bosques mais escuros e campinas abertas
    float bosqueN = smoothstep(0.45, 0.7, aFbm(p * 0.016 + 3.0));
    float campina = smoothstep(0.6, 0.72, aFbm(p * 0.021 - 7.0)) * (1.0 - bosqueN);
    mataN *= mix(1.0, 0.7, bosqueN);
    mataN = mix(mataN, vec3(0.13, 0.19, 0.07) * (0.85 + 0.3 * aRuido(p * 0.3)), campina * 0.85);
    mataN = mix(mataN, vec3(0.08, 0.11, 0.04) * (0.7 + 0.5 * copa), step(0.94, id));
    float rocha = max(smoothstep(0.38, 0.62, incl + (aRuido(p * 0.08) - 0.5) * 0.2), alto);
    vec3 rN = mix(vec3(0.16, 0.15, 0.13), vec3(0.25, 0.235, 0.2), camada);
    col = mix(mataN, rN, rocha);
    col = mix(col, vec3(0.45, 0.45, 0.43), smoothstep(70.0, 92.0, w.y));
  }
  // ---- o lado deles: escarpas em patamares, chão de cinza, mata seca e brasa nas fendas ----
  // (na rodada 2 era marrom com pintas vermelhas, sem desenho)
  if (lado > 0.001) {
    float parede = smoothstep(0.3, 0.55, incl + (aRuido(p * 0.11) - 0.5) * 0.12);
    // patamar: cinza de terra queimada, com manchas de pó mais claro e rachaduras
    float po = aFbm(p * 0.035);
    vec3 cinza = mix(vec3(0.085, 0.078, 0.084), vec3(0.15, 0.135, 0.14), smoothstep(0.35, 0.75, po));
    float racha = 1.0 - smoothstep(0.0, 0.05, abs(aRuido(p * 0.18) - 0.5));
    // (rodada 5: rachas em trechos curtos; contínuas, de longe liam como curva de nível)
    racha *= smoothstep(0.52, 0.68, aRuido(p * 0.09 + 7.0));
    cinza *= 1.0 - 0.35 * racha * smoothstep(0.4, 0.7, aRuido(p * 0.04 + 5.0));
    // mata seca nos patamares, em bosques: tronco nu (ponto escuro com galhos ralos) e a sombra curta ao norte
    float id; float c = copas(p / 3.2, id);
    float idS; float cS = copas((p + vec2(-0.5, 1.3)) / 3.2, idS);
    float bosque = smoothstep(0.42, 0.62, aFbm(p * 0.022 + 9.0));
    float tem = step(id, 0.25 + 0.6 * bosque), temS = step(idS, 0.25 + 0.6 * bosque);
    float galhos = (1.0 - smoothstep(0.1, 0.34, c)) * tem;
    float tronco = (1.0 - smoothstep(0.05, 0.11, c)) * tem;
    float sombra = (1.0 - smoothstep(0.12, 0.36, cS)) * temS;
    vec3 chao = cinza * (1.0 - 0.45 * sombra * (1.0 - parede));
    chao = mix(chao, vec3(0.055, 0.045, 0.05), galhos * 0.55);
    chao = mix(chao, vec3(0.03, 0.024, 0.028), tronco);
    // algumas árvores de brasa no meio da mata seca (o mesmo vocabulário do mapa, apagado)
    chao = mix(chao, vec3(0.11, 0.04, 0.035), (1.0 - smoothstep(0.08, 0.26, c)) * step(0.975, id) * bosque);
    // paredão: rocha escura em camadas, a quina de cima clara (lê como degrau de longe)
    vec3 rE = mix(vec3(0.045, 0.04, 0.052), vec3(0.1, 0.085, 0.1), camada) * (0.85 + 0.3 * aRuido(p * 0.3 + w.y));
    // patamares com manchas de cinza mais clara e de terra queimada (não um cinza chapado por anel)
    chao *= 0.8 + 0.45 * smoothstep(0.3, 0.75, aFbm(p * 0.05 + 21.0));
    // (rodada 5: patamar mais escuro perto do mapa, para o paredão e a quina clara desenharem a escarpa;
    // claro e liso, de longe ele lia como onda suave)
    chao *= mix(0.68, 1.0, smoothstep(220.0, 380.0, length(p)));
    vec3 e = mix(chao, rE, parede);
    float quina = smoothstep(0.2, 0.32, incl) * (1.0 - parede) * smoothstep(0.35, 0.65, aRuido(p * 0.09));
    e = mix(e, e * 1.3 + vec3(0.012), quina * 0.5);
    // fendas com brasa no pé dos paredões (emissão em main: fraca de dia, acesa à noite)
    // (as rachaduras acendem só em trechos curtos: contínuas, à noite viravam raios de lava)
    // (só nas fendas dos paredões e em trechos: nas rachaduras dos patamares, de longe, virava um céu de faíscas)
    // Rodada 5: a 1600 px as fendas acesas eram riscos finos e soltos, liam como faísca. Brasa de verdade é um
    // leito: um veio quente no meio (laranja), um halo largo e escuro em volta (vermelho fundo, a rocha aquecida),
    // e os veios se juntam em grupos ao longo do pé do paredão, com trechos apagados entre um grupo e outro.
    float dv = abs(camada - 0.5);
    float veio = 1.0 - smoothstep(0.0, 0.05, dv), halo = 1.0 - smoothstep(0.03, 0.24, dv);
    float grupo = (0.12 + 0.88 * smoothstep(0.4, 0.6, aRuido(p * 0.03 + 3.0))) * smoothstep(0.38, 0.58, aRuido(p * 0.1 + 1.0));
    float fenda = halo * parede * grupo;
    gBrasaM = (veio * 0.9 + halo * 0.4) * parede * grupo * lado * (1.0 - smoothstep(260.0, 420.0, length(p)));
    gBrasaCorM = mix(vec3(0.55, 0.08, 0.02), vec3(1.0, 0.42, 0.1), veio);
    e = mix(e, mix(vec3(0.15, 0.045, 0.03), vec3(0.3, 0.1, 0.03), veio * uNoiteM), fenda * mix(0.4, 0.75, uNoiteM));
    col = lado >= 0.999 ? e : mix(col, e, lado);
  }
  // o rio segue pelo vale até a névoa
  float rio = 1.0 - smoothstep(0.0, 1.2, w.y - ${(AGUA - 1.0).toFixed(2)});
  col = mix(col, mix(vec3(0.03, 0.13, 0.2), vec3(0.05, 0.07, 0.12), lado), rio);
  return col;
}
`;
void R;
