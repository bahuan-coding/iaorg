// A moldura: o mundo além da borda do mapa. Na rodada 1 era um plano escuro que, no celular em pé, aparecia
// como duas faixas pretas em cima e embaixo do mapa (que ficava parecendo uma ilha).
//
// Agora o vale da Arena continua: do nosso lado (sul e oeste) a mata baixa sobe em colinas verdes até serras
// de pedra clara; do lado deles (norte e leste) a terra sobe em escarpas escuras, com mata seca; o rio segue
// pelo vale nas duas pontas, até sumir na névoa. É uma malha só, com um sombreador que pinta copas (células
// de ruído: a mata vista de longe), rocha nas encostas e a névoa de distância. A malha começa exatamente na
// borda do terreno (mesma altura na emenda), então não há degrau nem buraco entre o mapa e o mundo.
import * as THREE from 'three';
import { R, BORDA, AGUA, ladoDe } from './planta.js';
import { amostrar } from './terreno.js';
import { fbm, smooth, RUIDO_GLSL } from './ruido.js';

const LONGE = 760; // meio lado do mundo desenhado

/** Altura do mundo fora do terreno: colinas que crescem em serras, com o vale do rio na diagonal. */
function alturaFora(x, z) {
  const e = Math.max(Math.abs(x), Math.abs(z));
  const vale = smooth(9, 46, Math.abs(x - z) * Math.SQRT1_2); // 0 no leito do rio, 1 longe dele
  const perto = 6 + fbm(x / 16 + 40, z / 16) * 18;                       // a mesma serra da borda do terreno
  const serra = smooth(BORDA - 6, BORDA + 140, e) * (10 + fbm(x / 70 + 3, z / 70 - 5) * 70 + fbm(x / 22, z / 22) * 14);
  const eles = smooth(-60, 60, ladoDe(x, z));                           // o lado deles é mais alto e escarpado
  const h = (perto + serra * (0.8 + 0.5 * eles)) * vale;
  return Math.max(AGUA - 1.4, h + (1 - vale) * (AGUA - 1.2));
}

export function criarMoldura(campos) {
  // grade com uma fileira de vértices exatamente em ±BORDA (a emenda com o terreno)
  const eixo = [];
  for (let v = -LONGE; v < -BORDA - 1; v += 24) eixo.push(v);
  for (let v = -BORDA; v <= BORDA + 0.01; v += 12) eixo.push(Math.min(v, BORDA));
  if (eixo[eixo.length - 1] !== BORDA) eixo.push(BORDA);
  for (let v = BORDA + 24; v <= LONGE; v += 24) eixo.push(v);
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
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMundoM; varying vec3 vNormalM;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvMundoM = (modelMatrix * vec4(transformed, 1.0)).xyz; vNormalM = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vMundoM; varying vec3 vNormalM;\n${RUIDO_GLSL}\n${MOLDURA_GLSL}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb = corDaMoldura(vMundoM, normalize(vNormalM));');
  };
  const malha = new THREE.Mesh(geo, mat);
  malha.name = 'moldura'; malha.receiveShadow = false;
  return malha;
}

const MOLDURA_GLSL = /* glsl */`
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
  float e = max(abs(p.x), abs(p.y));
  float lado = smoothstep(-30.0, 30.0, (p.x - p.y) * 0.7071 + (aFbm(p * 0.01) - 0.5) * 60.0);
  float id; float c = copas(p / 2.8, id);
  float copa = 1.0 - smoothstep(0.2, 0.75, c);
  vec3 mataN = mix(vec3(0.035, 0.075, 0.03), vec3(0.07, 0.13, 0.045), id) * (0.62 + 0.42 * copa) * (0.85 + 0.3 * aRuido(p * 0.07));
  vec3 mataE = mix(vec3(0.05, 0.04, 0.06), vec3(0.085, 0.065, 0.09), id) * (0.6 + 0.55 * copa);
  // a mata deles rala: entre as copas aparece chão cinza
  mataE = mix(vec3(0.075, 0.068, 0.072), mataE, smoothstep(0.35, 0.6, aFbm(p * 0.05)) * 0.6 + copa * 0.4);
  // algumas copas fora do tom: álamo claro do nosso lado, pinheiro de brasa do lado deles (o mesmo vocabulário da mata do mapa)
  mataN = mix(mataN, vec3(0.08, 0.11, 0.04) * (0.7 + 0.5 * copa), step(0.94, id));
  mataE = mix(mataE, vec3(0.085, 0.04, 0.04) * (0.7 + 0.5 * copa), step(0.93, id));
  vec3 col = mix(mataN, mataE, lado);
  // encostas: rocha em camadas (clara do nosso lado, escura do lado deles), e a mata some no alto
  float incl = 1.0 - n.y;
  float alto = smoothstep(40.0, 70.0, w.y + (aRuido(p * 0.05) - 0.5) * 18.0);
  float rocha = max(smoothstep(0.38, 0.62, incl + (aRuido(p * 0.08) - 0.5) * 0.2), alto);
  float camada = fract(w.y * 0.35 + aRuido(p * 0.03) * 0.8);
  vec3 rN = mix(vec3(0.16, 0.15, 0.13), vec3(0.25, 0.235, 0.2), camada), rE = mix(vec3(0.055, 0.048, 0.065), vec3(0.095, 0.08, 0.1), camada);
  col = mix(col, mix(rN, rE, lado), rocha);
  // cume claro do nosso lado (pedra ao sol); brasa fraca nas fendas do lado deles
  col = mix(col, vec3(0.45, 0.45, 0.43), smoothstep(70.0, 92.0, w.y) * (1.0 - lado));
  // o rio segue pelo vale até a névoa
  float rio = 1.0 - smoothstep(0.0, 1.2, w.y - ${(AGUA - 1.0).toFixed(2)});
  col = mix(col, mix(vec3(0.03, 0.13, 0.2), vec3(0.05, 0.07, 0.12), lado), rio);
  return col;
}
`;
void R;
