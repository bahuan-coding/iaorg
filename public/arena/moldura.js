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
const FINO = 168;  // até BORDA + FINO a grade é fina (as escarpas precisam de vértices para existir)
const PASSO_FINO = 6; // rodada 6: 6 em vez de 8, para o paredão de 19 de altura caber em ~1 célula (quase vertical)

/** Altura do mundo fora do terreno: colinas que crescem em serras, com o vale do rio na diagonal. */
function alturaFora(x, z) {
  const e = Math.max(Math.abs(x), Math.abs(z));
  const vale = smooth(9, 46, Math.abs(x - z) * Math.SQRT1_2); // 0 no leito do rio, 1 longe dele
  const perto = 6 + fbm(x / 16 + 40, z / 16) * 18;                       // a mesma serra da borda do terreno
  const serra = smooth(BORDA - 6, BORDA + 140, e) * (10 + fbm(x / 70 + 3, z / 70 - 5) * 70 + fbm(x / 22, z / 22) * 14);
  const eles = smooth(-30, 40, ladoDe(x, z));                           // o lado deles é mais alto e escarpado
  let h = (perto + serra * (0.8 + 0.5 * eles)) * vale;
  // Rodada 3: do lado deles a terra sobe em escarpas, patamares chatos e paredões curtos.
  // Rodada 4: degraus de 13, paredão curto e íngreme, borda de cada patamar entortada por dois ruídos.
  // Rodada 6: de longe (o mapa inteiro) a moldura ainda lia lisa: cinza com pintas do lado deles e verde com
  // manchas do nosso. Agora os DOIS lados sobem em degraus de 19, com paredão quase vertical (o degrau inteiro
  // sobe nos últimos 14% do passo) e uma rampa de fundo que garante dois ou três degraus dentro do quadro, até
  // sair dele. Do nosso lado é serra com mata nos patamares; do deles, escarpa rachada com brasa nas fendas
  // (as cores e a quina clara estão no sombreador). A borda de cada patamar é entortada por dois ruídos.
  const fora = smooth(BORDA - 1, BORDA + 12, e);
  if (fora > 0 && vale > 0.02) {
    h += Math.max(0, e - BORDA) * (0.3 + 0.12 * eles) * vale;
    const passo = 19, k = (h + (fbm(x / 21 - 9, z / 21 + 4) - 0.5) * 16 + (fbm(x / 7 + 2, z / 7 - 6) - 0.5) * 5) / passo, f = k - Math.floor(k);
    const degrau = (Math.floor(k) + smooth(0.84, 0.98, f)) * passo;
    h += (degrau - h) * fora * smooth(0.05, 0.5, vale);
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
  for (let v = -BORDA - FINO; v < -BORDA - 1; v += PASSO_FINO) eixo.push(v);
  for (let v = -BORDA; v <= BORDA + 0.01; v += 12) eixo.push(Math.min(v, BORDA));
  if (eixo[eixo.length - 1] !== BORDA) eixo.push(BORDA);
  for (let v = BORDA + PASSO_FINO; v <= BORDA + FINO; v += PASSO_FINO) eixo.push(v);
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
  // Rodada 6: curvatura por vértice (altura menos a média dos vizinhos): positiva na quina de cima de cada
  // paredão (vira a quina clara e larga, que de longe desenha o degrau), negativa no pé (vira sombra de pé)
  const curva = new Float32Array(n * n);
  for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) {
    const q = j * n + i, y = (k) => pos[k * 3 + 1];
    curva[q] = y(q) - (y(q - 1) + y(q + 1) + y(q - n) + y(q + n)) / 4;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aCurva', new THREE.BufferAttribute(curva, 1));
  geo.setIndex(ind);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0, flatShading: false });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, ceu);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMundoM; varying vec3 vNormalM; attribute float aCurva; varying float vCurvaM;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvMundoM = (modelMatrix * vec4(transformed, 1.0)).xyz; vNormalM = normalize(mat3(modelMatrix) * objectNormal); vCurvaM = aCurva;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vMundoM; varying vec3 vNormalM; varying float vCurvaM;\nuniform vec2 uSolXZ; uniform vec3 uCeuSol, uCeuOposto; uniform float uNoiteM;\n${RUIDO_GLSL}\n${MOLDURA_GLSL}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb = corDaMoldura(vMundoM, normalize(vNormalM), vCurvaM);')
      // brasa nas fendas das escarpas deles: fraca de dia, acesa à noite
      // (rodada 4: à noite a brasa quase não se via; agora acende de verdade, nas fendas e nas rachaduras)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += gBrasaCorM * gBrasaM * mix(0.05, 1.2, uNoiteM);')
      .replace('#include <fog_fragment>', `#ifdef USE_FOG
        // além da névoa da câmera, o mundo some no céu conforme se afasta da borda do mapa (perspectiva aérea):
        // o olho fica no mapa e a borda de cima da tela vira céu em degradê
        float eM = max(abs(vMundoM.x), abs(vMundoM.z));
        float fogFactor = max(smoothstep(fogNear, fogFar, vFogDepth), smoothstep(${(BORDA + 30).toFixed(1)}, ${(BORDA + 430).toFixed(1)}, eM) * 0.9);
        // (rodada 5: do lado deles a névoa pesa menos perto do mapa: as escarpas escuras não viram ondas cinza)
        // (rodada 6: perto do mapa a névoa pesa menos dos dois lados, mais ainda do lado deles: é ela que lavava as
        // escarpas em cinza liso no mapa inteiro)
        fogFactor *= mix(1.0, mix(0.55, 0.32, smoothstep(-30.0, 30.0, (vMundoM.x - vMundoM.z) * 0.7071)), 1.0 - smoothstep(${(BORDA + 60).toFixed(1)}, ${(BORDA + 300).toFixed(1)}, eM));
        vec2 dirV = normalize(vMundoM.xz - cameraPosition.xz + 1e-4);
        float paraSol = dot(dirV, uSolXZ) * 0.5 + 0.5;
        gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(uCeuOposto, uCeuSol, smoothstep(0.1, 1.0, paraSol)), fogFactor);
      #endif`);
  };
  // Rodada 6: a moldura em pedaços. Inteira, ela era desenhada toda mesmo quando a câmera de perto via só uma
  // ponta dela (27 mil triângulos com a grade fina das escarpas). Em pedaços (faixas cortadas em ±BORDA, ±(BORDA+90)
  // e no eixo), a câmera só desenha os que vê; as mesmas posições, normais e curvaturas servem a todos.
  const grupo = new THREE.Group(); grupo.name = 'moldura';
  const cortes = [-BORDA - 90, -BORDA, 0, BORDA, BORDA + 90];
  const faixa = (v) => { let k = 0; while (k < cortes.length && v > cortes[k]) k++; return k; };
  const pedacos = new Map();
  for (let q = 0; q < ind.length; q += 6) {
    const a = ind[q], d = ind[q + 5];
    const cx = (pos[a * 3] + pos[d * 3]) / 2, cz = (pos[a * 3 + 2] + pos[d * 3 + 2]) / 2, k = faixa(cx) * 10 + faixa(cz);
    if (!pedacos.has(k)) pedacos.set(k, []);
    const l = pedacos.get(k); for (let t = 0; t < 6; t++) l.push(ind[q + t]);
  }
  const caixa = new THREE.Box3(), v = new THREE.Vector3();
  for (const l of pedacos.values()) {
    const gp = new THREE.BufferGeometry();
    for (const nome of ['position', 'normal', 'aCurva']) gp.setAttribute(nome, geo.getAttribute(nome));
    gp.setIndex(l);
    caixa.makeEmpty(); for (const i of l) caixa.expandByPoint(v.fromArray(pos, i * 3));
    gp.boundingBox = caixa.clone(); gp.boundingSphere = caixa.getBoundingSphere(new THREE.Sphere());
    const m = new THREE.Mesh(gp, mat); m.receiveShadow = false; grupo.add(m);
  }
  return grupo;
}

const MOLDURA_GLSL = /* glsl */`
float gBrasaM = 0.0;
vec3 gBrasaCorM = vec3(1.0, 0.32, 0.08);
// células: o centro de cada copa clareia, a borda escurece (mata vista de longe)
vec2 gRelCopa = vec2(0.0);
float copas(vec2 p, out float id){
  vec2 i = floor(p), f = fract(p); float d1 = 9.0, d2 = 9.0; id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), o = vec2(aHash(i + g), aHash(i + g + 7.3));
    float d = length(g + o - f);
    if (d < d1) { d2 = d1; d1 = d; id = aHash(i + g + 3.1); gRelCopa = f - g - o; } else if (d < d2) d2 = d;
  }
  return d1;
}
// Rodada 7: a quina do paredão pela altura. Os degraus da moldura têm 19 de altura (alturaFora); o paredão
// ocupa o alto de cada degrau. A faixa clara é o último trecho de altura antes do patamar de cima, só onde o chão
// é íngreme: uma linha que acompanha a curva de nível, larga o bastante para ler no mapa inteiro.
float quinaDoDegrau(float y, float incl, vec2 p){
  float f = fract(y / 19.0);
  float faixa = smoothstep(0.62, 0.8, f) * (1.0 - smoothstep(0.97, 1.0, f));
  return faixa * smoothstep(0.22, 0.42, incl) * (0.8 + 0.2 * aRuido(p * 0.2));
}
vec3 corDaMoldura(vec3 w, vec3 n, float cv){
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
    // (rodada 6: cada copa é uma cúpula, acesa do lado do sol e escura do outro: de longe lê como mata em
    // volume, não como manchas poligonais chapadas)
    float cupula = sqrt(max(0.0, 1.0 - c * c * 1.6));
    float ladoSol = dot(normalize(vec3(gRelCopa, cupula + 0.2)), normalize(vec3(uSolXZ * 0.8, 0.6)));
    mataN *= mix(1.0, 0.55 + 0.75 * clamp(ladoSol, 0.0, 1.0), copa);
    float rocha = max(smoothstep(0.38, 0.62, incl + (aRuido(p * 0.08) - 0.5) * 0.2), alto);
    // (rodada 7: rocha nossa com mais contraste de camada, como a deles: veio escuro e veio claro)
    vec3 rN = mix(vec3(0.1, 0.095, 0.085), vec3(0.27, 0.25, 0.21), smoothstep(0.2, 0.8, camada)) * (0.85 + 0.3 * aRuido(vec2(p.x + p.y, w.y * 2.0) * 0.4));
    col = mix(mataN, rN, rocha);
    // quina clara no alto de cada paredão (a serra lê em degraus) e pé escuro.
    // Rodada 7: a quina vem da altura do degrau (a fração de 19 em que o pixel está), não da curvatura do vértice:
    // segue a curva de nível de verdade, sem os dentes da grade de 6 nos paredões em diagonal.
    float quinaN = quinaDoDegrau(w.y, incl, p) + smoothstep(1.2, 4.0, cv) * 0.3 * (1.0 - 0.6 * rocha);
    col = mix(col, vec3(0.3, 0.285, 0.25) * (0.9 + 0.2 * camada), clamp(quinaN, 0.0, 1.0) * 0.8); // (a cor da rodada 6: mais clara, no celular em pé lia como neve)
    col *= 1.0 - 0.5 * smoothstep(1.5, 5.0, -cv);
    col = mix(col, vec3(0.45, 0.45, 0.43), smoothstep(70.0, 92.0, w.y));
  }
  // ---- o lado deles: escarpas em patamares, chão de cinza, mata seca e brasa nas fendas ----
  // (na rodada 2 era marrom com pintas vermelhas, sem desenho)
  if (lado > 0.001) {
    float parede = smoothstep(0.3, 0.55, incl + (aRuido(p * 0.11) - 0.5) * 0.12);
    // patamar: cinza de terra queimada, com manchas de pó mais claro e rachaduras
    float po = aFbm(p * 0.035);
    // (rodada 6: patamar bem mais escuro, cinza de queimada: a quina clara e o paredão é que desenham o degrau)
    vec3 cinza = mix(vec3(0.068, 0.061, 0.068), vec3(0.11, 0.098, 0.104), smoothstep(0.35, 0.75, po)); // (rodada 7: um tom acima; de manhã, com o paredão contra o sol, a moldura deles fechava em preto)
    float racha = 1.0 - smoothstep(0.0, 0.05, abs(aRuido(p * 0.18) - 0.5));
    // (rodada 5: rachas em trechos curtos; contínuas, de longe liam como curva de nível)
    racha *= smoothstep(0.52, 0.68, aRuido(p * 0.09 + 7.0));
    cinza *= 1.0 - 0.35 * racha * smoothstep(0.4, 0.7, aRuido(p * 0.04 + 5.0));
    // mata seca nos patamares, em bosques: tronco nu (ponto escuro com galhos ralos) e a sombra curta ao norte
    float id; float c = copas(p / 4.2, id);
    float idS; float cS = copas((p + vec2(-0.7, 1.8)) / 4.2, idS);
    float bosque = smoothstep(0.42, 0.62, aFbm(p * 0.022 + 9.0));
    float tem = step(id, 0.45 + 0.5 * bosque), temS = step(idS, 0.45 + 0.5 * bosque); // (rodada 6: mata seca mais cheia nos patamares)
    float galhos = (1.0 - smoothstep(0.1, 0.42, c)) * tem;
    float tronco = (1.0 - smoothstep(0.05, 0.11, c)) * tem;
    float sombra = (1.0 - smoothstep(0.12, 0.36, cS)) * temS;
    vec3 chao = cinza * (1.0 - 0.45 * sombra * (1.0 - parede));
    chao = mix(chao, vec3(0.055, 0.045, 0.05), galhos * 0.55);
    chao = mix(chao, vec3(0.03, 0.024, 0.028), tronco);
    // algumas árvores de brasa no meio da mata seca (o mesmo vocabulário do mapa, apagado)
    chao = mix(chao, vec3(0.11, 0.04, 0.035), (1.0 - smoothstep(0.08, 0.26, c)) * step(0.975, id) * bosque);
    // paredão: rocha escura em camadas, a quina de cima clara (lê como degrau de longe)
    vec3 rE = mix(vec3(0.058, 0.052, 0.066), vec3(0.12, 0.102, 0.12), camada) * (0.85 + 0.3 * aRuido(p * 0.3 + w.y));
    // patamares com manchas de cinza mais clara e de terra queimada (não um cinza chapado por anel)
    chao *= 0.8 + 0.45 * smoothstep(0.3, 0.75, aFbm(p * 0.05 + 21.0));
    // (rodada 5: patamar mais escuro perto do mapa, para o paredão e a quina clara desenharem a escarpa;
    // claro e liso, de longe ele lia como onda suave)
    chao *= mix(0.6, 1.0, smoothstep(220.0, 380.0, length(p)));
    vec3 e = mix(chao, rE, parede);
    // rodada 6: escarpa rachada: fendas verticais nos paredões (ao longo da parede, não em anel)
    vec2 tn = normalize(n.xz + 1e-4); float ao = dot(p, vec2(-tn.y, tn.x));
    float rachaV = (1.0 - smoothstep(0.0, 0.045, abs(aRuido(vec2(ao * 0.16, w.y * 0.035)) - 0.5))) * parede;
    e *= 1.0 - 0.55 * rachaV;
    // quina clara e larga no alto de cada paredão (curvatura do vértice), pé escuro
    float quina = quinaDoDegrau(w.y, incl, p) + smoothstep(1.2, 4.0, cv) * 0.3 * (1.0 - 0.6 * parede);
    e = mix(e, vec3(0.22, 0.2, 0.21) * (0.9 + 0.2 * camada), clamp(quina, 0.0, 1.0) * 0.85);
    e *= 1.0 - 0.45 * smoothstep(1.5, 5.0, -cv);
    // fendas com brasa no pé dos paredões (emissão em main: fraca de dia, acesa à noite)
    // (as rachaduras acendem só em trechos curtos: contínuas, à noite viravam raios de lava)
    // (só nas fendas dos paredões e em trechos: nas rachaduras dos patamares, de longe, virava um céu de faíscas)
    // Rodada 5: a 1600 px as fendas acesas eram riscos finos e soltos, liam como faísca. Brasa de verdade é um
    // leito: um veio quente no meio (laranja), um halo largo e escuro em volta (vermelho fundo, a rocha aquecida),
    // e os veios se juntam em grupos ao longo do pé do paredão, com trechos apagados entre um grupo e outro.
    // Rodada 8 (júri da rodada 7: "à noite a brasa das fendas vira um reticulado de linhas e pontos laranja na
    // escarpa"): o veio aceso seguia a camada da rocha (fract da altura), uma linha por camada, e as fendas
    // verticais cruzavam por cima: de longe, uma grade de riscos paralelos serrilhados. Agora a brasa não segue
    // camada nenhuma: são leitos no pé do paredão (manchas macias, com um miolo quente pequeno), em grupos, e
    // umas poucas fendas acesas soltas, curtas e largas o bastante para não serrilhar. Nada de linha repetida.
    float grupo = (0.12 + 0.88 * smoothstep(0.4, 0.6, aRuido(p * 0.03 + 3.0)));
    float pePar = smoothstep(0.5, 3.5, -cv) * smoothstep(0.2, 0.5, incl);
    float leitoN = aFbm(p * 0.09 + 3.0);
    float halo = smoothstep(0.56, 0.74, leitoN) * pePar;
    float veio = smoothstep(0.7, 0.8, leitoN) * pePar;
    float fenda = halo * grupo;
    // fendas acesas: só uma em cada trecho, curta (some ao longo da parede e na altura)
    float soltas = smoothstep(0.72, 0.82, aRuido(p * 0.05 + 11.0)) * smoothstep(0.55, 0.75, aRuido(vec2(ao * 0.09, w.y * 0.12) + 4.0));
    float brasaRacha = rachaV * soltas;
    gBrasaM = (veio * 0.9 + halo * 0.35) * grupo * lado * (1.0 - smoothstep(260.0, 420.0, length(p))) + brasaRacha * 0.6 * lado;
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
