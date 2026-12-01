// O chão da Arena: um terreno contínuo com relevo, barrancos, rampas e o leito do rio, pintado por pixel.
//
// Por que assim: o mapa precisa ler de longe (rotas de terra clara, rio, bases de pedra) e ter textura de
// perto (bordas gastas, lajes, areia molhada). Uma textura pintada ficaria borrada de perto ou pesada demais.
// Então a CPU calcula, numa grade de 1 unidade, as distâncias que importam (à rota, ao rio, às trilhas, às
// bases) e as guarda em duas texturas pequenas; o sombreador do chão usa essas distâncias mais ruído
// procedural para decidir a cor de cada pixel. A mesma grade dá a altura de qualquer ponto (unidades, árvores).
import * as THREE from 'three';
import { R, BORDA, ALTO, AGUA, LEITO, LARG_ROTA, ROTAS, RIO, TRILHAS, ACAMPAMENTOS, COVAS, VAUS, PONTES, PEDRAS, PRAINHAS, TORRES, QUARTEIS, NUCLEO, FONTE, plato, larguraRio, dRio, ladoDe, dBanco } from './planta.js';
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
  // (rodada 5: do lado deles o círculo é menor, 0,7 do raio: a mata do patamar começa logo depois dos túmulos)
  for (const a of ACAMPAMENTOS) {
    const [ax, az] = a.pos;
    for (let j = Math.max(0, Math.floor(az + BORDA - a.raio - 10)); j <= Math.min(N - 1, Math.ceil(az + BORDA + a.raio + 10)); j++)
      for (let i = Math.max(0, Math.floor(ax + BORDA - a.raio - 10)); i <= Math.min(N - 1, Math.ceil(ax + BORDA + a.raio + 10)); i++) {
        const d = Math.max(0, Math.hypot(i - BORDA - ax, j - BORDA - az) - a.raio * (a.lado === 'eles' ? 0.7 : 0.8)), c = idx(i, j);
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
    // os bancos de areia contam como margem (terra baixa dentro do rio); a selva continua medindo pela margem de fora
    const sdB = Math.max(sd, -dBanco(x, z));
    // prainha: a areia vai mais longe da água (pinta areia e afasta as árvores)
    let praia = 0;
    for (const pr of PRAINHAS) praia = Math.max(praia, 1 - smooth(pr.raio * 0.6, pr.raio, Math.hypot(x - pr.pos[0], z - pr.pos[1])));
    bordaRio[c] = lerp(sdB, Math.min(sdB, 0.6 + Math.max(0, sdB) * 0.12), praia);
    // Rodada 4: do lado deles as trilhas são mais estreitas (no máximo metade da rota) e a mata chega mais perto
    // delas; o júri via trilhas da largura das rotas, e a rota só se distinguia por ser reta
    const eles = smooth(-6, 6, ladoDe(x, z)), tr0 = lerp(2.0, 1.25, eles), tr1 = lerp(4.2, 2.8, eles);
    const fatorSelva = smooth(LARG_ROTA / 2 + 2, LARG_ROTA / 2 + 12, dRota[c]) * smooth(1, 9, sd) * (1 - plato(x, z, 0.8, 1.05)) * smooth(1, 6, dTrilha[c]);
    selva[c] = fatorSelva;
    let rel = (fbm(x / 26 + 3.1, z / 26 - 7.7) - 0.47) * 7 + (fbm(x / 9, z / 9) - 0.5) * 1.6;
    const passo = 1.5, k = rel / passo, f = k - Math.floor(k);
    rel = (Math.floor(k) + smooth(0.4, 0.6, f)) * passo; // degraus: patamares com beiradas íngremes
    h += Math.max(-0.6, rel) * fatorSelva;
    // a mata fica num patamar acima das trilhas e das rotas, com barranco curto na beira: na câmera inclinada
    // cada bloco de selva lê como degrau (o caminho corre embaixo, entre paredes de rocha e raiz)
    const bloco = smooth(LARG_ROTA / 2 + 4.5, LARG_ROTA / 2 + 7.5, dRota[c]) * smooth(tr0, tr1, dTrilha[c]) * smooth(2.5, 8, sd) * (1 - plato(x, z, 0.8, 1.05));
    h += 1.7 * bloco;
    // ondulação leve em todo o chão baixo (trilhas e clareiras inclusive), sem os degraus
    h += (fbm(x / 14, z / 14) - 0.5) * 0.6 * (1 - pl);
    // 3) rotas: o chão segue a rota e vira rampa onde ela desce da base
    const ir = argRota[c * 2], kr = argRota[c * 2 + 1], pr = ROTAS[ir].pts[kr];
    const hRota = ALTO * plato(pr[0], pr[1], 0.9, 1.34);
    const wRota = 1 - smooth(LARG_ROTA / 2 + 0.5, LARG_ROTA / 2 + 6, dRota[c]);
    h = lerp(h, hRota + (fbm(x / 5, z / 5) - 0.5) * 0.25, wRota);
    // 4) clareiras dos acampamentos ficam planas
    // (rodada 5: do lado deles a clareira plana acaba logo depois dos túmulos, em barranco curto, e a mata do
    // patamar chega até a beira; antes a terra plana ia até raio + 4 e sobrava uma coroa de chão aberto em volta)
    for (const a of ACAMPAMENTOS) { const d = Math.hypot(x - a.pos[0], z - a.pos[1]), [f0, f1] = a.lado === 'eles' ? [a.raio - 0.6, a.raio + 0.8] : [a.raio, a.raio + 4]; if (d < f1) h = lerp(h, 0.15 + (fbm(x / 4, z / 4) - 0.5) * 0.3, 1 - smooth(f0, f1, d)); }
    // 5) o rio: leito fundo no meio, raso nas margens e nos vaus das rotas
    let leito = lerp(LEITO, AGUA - 0.35, clamp((dR / Math.max(1, meia)) ** 2, 0, 1)) + (fbm(x / 3, z / 3) - 0.5) * 0.35;
    // Rodada 5: o vau era um círculo raso de raio 13, maior que a rota: a ¼ do mapa virava uma mancha clara, não
    // uma travessia. Agora o raso segue a faixa da rota (largura da rota + 2) e é mais raso (0,26 em vez de 0,38),
    // com água funda dos dois lados: a terra da rota atravessa o rio como uma faixa.
    const perVau = VAUS.reduce((m, v) => Math.min(m, Math.hypot(x - v[0], z - v[1])), 99);
    if (perVau < meia + 12) leito = Math.max(leito, lerp(leito, AGUA - 0.26, (1 - smooth(LARG_ROTA / 2 + 1.0, LARG_ROTA / 2 + 3.0, dRota[c])) * (1 - smooth(meia + 3, meia + 9, perVau))));
    for (const p of PEDRAS) {
      const d = Math.hypot(x - p.pos[0], z - p.pos[1]); leito = Math.max(leito, lerp(leito, AGUA - 0.55, 1 - smooth(3, 7, d)));
      // a fileira de pedras é um baixio: a água quebra em espuma em volta delas (lê de longe como linha clara)
      const rx = x - p.pos[0], rz = z - p.pos[1], ao = Math.abs((rx + rz) * Math.SQRT1_2), at = Math.abs((rx - rz) * Math.SQRT1_2);
      // (rodada 5: o baixio alarga com as três fileiras de pedra, de 4,4 para 6: a espuma lê a ¼ do mapa)
      // (rodada 6: as pedras ficaram cinza molhado, não brancas; o baixio de espuma alarga de 6 para 7 e segura a leitura a ¼)
      // (rodada 7: o baixio alarga de novo, de 7 para 9, só debaixo das pedras; a ¼ as duas passagens se contam)
      if (at < meia + 2) leito = Math.max(leito, lerp(leito, AGUA - 0.07, (1 - smooth(5.0, 8.2, ao)) * (1 - smooth(meia - 1, meia + 2, at))));
    }
    // Rodada 5: cada vau ganha duas linhas de corredeira, uma em cada beira da rota, onde a água quebra em espuma.
    // A ¼ do mapa o vau vira uma faixa de terra entre duas riscas brancas atravessando o rio: conta-se de relance
    if (dRota[c] < LARG_ROTA / 2 + 4 && perVau < meia + 4) {
      const riscaV = 1 - smooth(0.3, 0.9, Math.abs(dRota[c] - (LARG_ROTA / 2 + 1.6)));
      leito = Math.max(leito, lerp(leito, AGUA - 0.06, riscaV * (1 - smooth(meia - 0.5, meia + 1.5, dR))));
    }
    const margem = smooth(-1.5, 3.5, sdB);
    h = lerp(leito, Math.max(h * smooth(0, 10, sdB) + (AGUA + 0.55) * (1 - smooth(0, 10, sdB)), AGUA + 0.25), margem);
    // 5b) prainha: chão baixo e quase plano, rente à água (a espuma da beira lambe a areia)
    if (praia > 0 && sd > -1.5) h = lerp(h, Math.min(h, AGUA + 0.1 + 0.06 * Math.max(0, sd)), praia);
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
    let hm = mont * (5 + fbm(x / 16 + 40, z / 16) * 18 + (fbm(x / 5, z / 5) - 0.5) * 3);
    // Rodada 4: do lado deles a encosta de fora vira escarpa (patamar chato e paredão de 4,5), com a borda
    // entortada por ruído. Antes era colina lisa com faixas finas de rocha, e o júri lia curvas de nível.
    const ladoM = smooth(-4, 14, ladoDe(x, z));
    if (ladoM > 0 && mont > 0.02) {
      const passo = 4.5, k = (hm + (fbm(x / 11 + 5, z / 11 - 3) - 0.5) * 5) / passo, f = k - Math.floor(k);
      hm += ((Math.floor(k) + smooth(0.72, 0.95, f)) * passo - hm) * ladoM * smooth(0.05, 0.4, mont);
    }
    h += hm;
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
  // Rodada 4: a rampa terminava numa emenda reta onde a pedra virava terra. A máscara da rampa é borrada
  // (caixa de raio 3, duas passadas) só para baixo do declive: a pedra se desfaz em lajes soltas na terra.
  {
    const m = new Float32Array(N * N), t = new Float32Array(N * N), rr = 3;
    for (let c = 0; c < N * N; c++) m[c] = Cc[c * 4 + 3] / 255;
    for (let passo = 0; passo < 2; passo++) {
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let a = 0; for (let k = -rr; k <= rr; k++) a += m[j * N + clamp(i + k, 0, N - 1)]; t[j * N + i] = a / (2 * rr + 1); }
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let a = 0; for (let k = -rr; k <= rr; k++) a += t[clamp(j + k, 0, N - 1) * N + i]; m[j * N + i] = a / (2 * rr + 1); }
    }
    for (let c = 0; c < N * N; c++) {
      const naRota = 1 - smooth(LARG_ROTA / 2 - 0.5, LARG_ROTA / 2 + 1.5, campos.dRota[c]);
      Cc[c * 4 + 3] = Math.max(Cc[c * 4 + 3] / 255, Math.min(1, m[c] * 1.6) * naRota) * 255;
    }
  }
  const mk = (d) => { const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  return { texA: mk(A), texB: mk(B), texC: mk(Cc) };
}

// cores em sRGB; o THREE.Color converte para o espaço linear do sombreador
export const PALETA = {
  gramaNos: ['#5f8445', '#6d904e', '#50743f'], gramaEles: ['#4e4a52', '#59535c', '#45414a'],
  terraNos: ['#cdab78', '#b48f5e'], terraEles: ['#b9ab9f', '#a2948a'] /* rodada 7: um tom acima (era '#a99b90', '#94867c'): a rota deles é a faixa clara que dá contraste à mata escura */,
  pedraNos: ['#ddd5c1', '#c5bca6'], pedraEles: ['#878899', '#6e7083'] /* rodada 7: mais um meio tom (era '#7a7b8e', '#646678') */ /* rodada 6: um degrau mais claro e mais frio (era '#625a6c', '#4d4757'): as construções deles se recortam no piso */,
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
    uNoiteT: { value: 0 }, // 0 de dia, 1 de noite (main.js): a brasa das encostas deles acende à noite
    uLonge: { value: 0 }, // 1 no mapa inteiro, 0 de perto: a beirada dos patamares engrossa de longe (main.js)
    // centros do Núcleo e da fonte de cada lado: a praça da base ganha anéis de pedra em volta deles
    uP2NucN: { value: new THREE.Vector2(...NUCLEO.nos) }, uP2NucE: { value: new THREE.Vector2(...NUCLEO.eles) },
    uP2FonN: { value: new THREE.Vector2(...FONTE.nos) }, uP2FonE: { value: new THREE.Vector2(...FONTE.eles) },
  };
  const cor = (k, v) => { u[k] = { value: new THREE.Color(v) }; };
  PALETA.gramaNos.forEach((c, i) => cor(`uGN${i}`, c)); PALETA.gramaEles.forEach((c, i) => cor(`uGE${i}`, c));
  PALETA.terraNos.forEach((c, i) => cor(`uTN${i}`, c)); PALETA.terraEles.forEach((c, i) => cor(`uTE${i}`, c));
  PALETA.pedraNos.forEach((c, i) => cor(`uPN${i}`, c)); PALETA.pedraEles.forEach((c, i) => cor(`uPE${i}`, c));
  PALETA.rochaNos.forEach((c, i) => cor(`uRN${i}`, c)); PALETA.rochaEles.forEach((c, i) => cor(`uRE${i}`, c));
  cor('uAreia', PALETA.areia); cor('uLodo', PALETA.lodo); cor('uMusgo', PALETA.musgo); cor('uCinza', PALETA.cinzaEles);

  // Lambert e não Standard: o chão é fosco de qualquer jeito e cobre a tela toda; a luz mais simples pesa menos
  const mat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  // a força da sombra varia por pixel (luz.js): menor sobre rota e trilha, para a sombra não esconder o caminho
  mat.defines = { SOMBRA_VARIAVEL: '' };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMundo; varying vec3 vNormalMundo;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz; vNormalMundo = normalize(mat3(modelMatrix) * objectNormal);');
    const decl = Object.keys(u).map((k) => (k.startsWith('uCampo') ? `uniform sampler2D ${k};` : k.startsWith('uP2') ? `uniform vec2 ${k};` : k === 'uBorda' || k === 'uLargRota' || k === 'uLonge' || k === 'uNoiteT' ? `uniform float ${k};` : `uniform vec3 ${k};`)).join('\n');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vMundo; varying vec3 vNormalMundo;\n${decl}\n${RUIDO_GLSL}\n${CHAO_GLSL}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb = corDoChao(vMundo, normalize(vNormalMundo));')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += gBrasaCorT * gBrasaT * mix(0.03, 1.1, uNoiteT);');
  };
  const malha = new THREE.Mesh(geo, mat);
  malha.receiveShadow = true;
  malha.name = 'terreno';

  // o mundo além da borda (a moldura) fica em moldura.js

  const altura = (x, z) => amostrar(campos.altura, x, z);
  return { malha, campos, altura, texA, texB, texC, uLonge: u.uLonge, uNoite: u.uNoiteT };
}

// O sombreador do chão. Toda a pintura acontece aqui: grama dos dois lados, terra das rotas com borda gasta,
// lajes das bases, areia e lodo do rio, rocha nas encostas.
const CHAO_GLSL = /* glsl */`
float gForcaSombraV = 0.45; // lido pela luz (luz.js); corDoChao baixa sobre rota e trilha
float gBrasaT = 0.0;        // brasa nas fendas das encostas deles, fora da área jogável
vec3 gBrasaCorT = vec3(1.0, 0.32, 0.08); // cor da brasa: laranja no miolo, vermelho fundo no halo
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
// anéis de lajes em volta de um centro (Núcleo, fonte): fiadas circulares, cada uma cortada em lajes do mesmo
// comprimento, com uma fiada escura a cada quatro. Quebra o plano de ladrilho igual da praça (júri, rodada 3).
vec3 aneis(vec2 q, vec3 a, vec3 b, out float rejunte){
  float r = length(q), fi = r / 1.55, id = floor(fi), fr = fract(fi);
  float n = max(6.0, floor(6.2831 * (id + 0.5) * 1.55 / 2.6));
  float ang = (atan(q.y, q.x) / 6.2831 + 0.5) * n + aHash(vec2(id, 3.0)) * n;
  float ia = floor(ang), fa = fract(ang);
  float e = min(min(fr, 1.0 - fr) * 1.55, min(fa, 1.0 - fa) * 6.2831 * max(r, 0.5) / n);
  rejunte = 1.0 - smoothstep(0.05, 0.12, e);
  float escura = step(3.0, mod(id, 4.0));
  vec3 c = mix(a, b, aHash(vec2(id, ia))) * (0.9 + 0.18 * aHash(vec2(ia, id + 7.0)));
  return mix(c, c * 0.78, escura) * (0.95 + 0.1 * aRuido(q * 1.7));
}
// Rodada 7: rachas de terra seca. Distância à borda da célula de Voronoi mais próxima (F2 - F1).
float aRachas(vec2 p){
  vec2 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), o = vec2(aHash(i + g), aHash(i + g + 7.3)) * 0.8 + 0.1, r = g + o - f;
    float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
  }
  return sqrt(d2) - sqrt(d1);
}
// Uma mancha pequena e alongada numa célula (pegada, folha, osso, seixo): devolve 0..1 dentro dela.
// tam = meio comprimento e meia largura em unidades do mundo; prob = chance de a célula ter uma.
float aMarca(vec2 p, float celula, vec2 tam, float prob, float semente, out float hashOut){
  vec2 c = p / celula, ic = floor(c);
  float h = aHash(ic + semente); hashOut = aHash(ic + semente + 3.1);
  if (h > prob) return 0.0;
  vec2 centro = (vec2(aHash(ic + semente + 1.7), aHash(ic + semente + 5.3)) * 0.5 + 0.25) * celula;
  float a = aHash(ic + semente + 9.1) * 6.2831, ca = cos(a), sa = sin(a);
  vec2 r = fract(c) * celula - centro; r = vec2(ca * r.x + sa * r.y, -sa * r.x + ca * r.y) / tam;
  return 1.0 - smoothstep(0.7, 1.0, length(r));
}
vec3 detalheFino(vec2 p, vec3 col, float rota, float gasto, float trilha, float pedra, float areia, float selva, float lado, float plato, float rocha, float dRota, float bordaRio){
  // tamanho do pixel no chão: o detalhe aparece entre 0,2 e 0,11 unidade por pixel (zoom ~1,7 a ~2,8);
  // o miúdo (cascalho, conchinhas) só abaixo de 0,09 (zoom 3,5 ou mais), para nunca virar chuvisco
  float px = length(fwidth(p));
  float fino = 1.0 - smoothstep(0.11, 0.2, px), miudo = 1.0 - smoothstep(0.06, 0.09, px);
  if (fino < 0.01) return col;
  float hm;
  float terraFina = max(rota, gasto * 0.6) * (1.0 - pedra) * (1.0 - areia);
  if (terraFina > 0.05) {
    // sulcos de roda: dois pares de trilhos ao longo da rota, que somem e voltam (a carroça não passa sempre igual)
    float ond = (aRuido(p * 0.35) - 0.5) * 0.5;
    float g1 = abs(dRota - 0.85 + ond), g2 = abs(dRota - 2.35 + ond * 0.7);
    float sulco = max(1.0 - smoothstep(0.07, 0.19, g1), (1.0 - smoothstep(0.06, 0.16, g2)) * 0.7) * smoothstep(0.35, 0.55, aRuido(p * 0.09 + 4.0));
    float lombo = max(1.0 - smoothstep(0.05, 0.12, abs(g1 - 0.27)), 1.0 - smoothstep(0.05, 0.1, abs(g2 - 0.24)) * 0.6) * smoothstep(0.35, 0.55, aRuido(p * 0.09 + 4.0));
    col *= 1.0 - 0.38 * sulco * terraFina * fino;
    col = mix(col, col * 1.12, lombo * 0.6 * terraFina * fino);
    // rachas de terra seca, em placas, nos trechos secos longe dos sulcos
    float seco = smoothstep(0.42, 0.58, aRuido(p * 0.12 + 21.0));
    float rr = aRachas(p * 1.15 + (aRuido(p * 2.0) - 0.5) * 0.25);
    float racha = (1.0 - smoothstep(0.015, 0.06, rr)) * seco;
    col *= 1.0 - 0.34 * racha * terraFina * fino;
    col = mix(col, col * 1.1, smoothstep(0.08, 0.3, rr) * seco * 0.5 * terraFina * fino); // a placa de terra seca é mais clara
    // cascalho: grãos claros e escuros soltos na terra batida (mais na beira, onde ninguém pisa)
    float hg; float gr = aMarca(p, 0.42, vec2(0.075, 0.06), 0.3 + 0.3 * smoothstep(1.5, 3.5, dRota), 15.0, hg);
    col = mix(col, col * mix(0.62, 1.3, step(0.5, hg)), gr * terraFina * miudo * 0.85);
    // manchas de uso: terra mais escura e úmida onde a tropa para, mais clara e fofa onde o sol bate
    col *= 1.0 + (smoothstep(0.35, 0.65, aRuido(p * 0.7 + 33.0)) - 0.5) * 0.14 * terraFina * fino;
    // pegadas: ovais pequenos e escuros, mais no meio da rota, de dois em dois
    // (de dois em dois: o pé esquerdo e o direito, lado a lado, numa célula de passada)
    float pg = aMarca(p, 1.0, vec2(0.17, 0.075), 0.38 * (1.0 - smoothstep(1.2, 3.2, dRota)), 2.0, hm);
    float pg2 = aMarca(p + vec2(0.26, 0.12), 1.0, vec2(0.17, 0.075), 0.38 * (1.0 - smoothstep(1.2, 3.2, dRota)), 2.0, hm);
    col *= 1.0 - 0.2 * max(pg, pg2) * terraFina * fino;
    // seixos com sombra: topo claro, sombra para o norte (as sombras do sol da tarde caem para dentro da tela)
    float hs; float sx = aMarca(p, 1.5, vec2(0.17, 0.13), 0.3, 7.0, hs);
    float sxS = aMarca(p + vec2(-0.05, -0.12), 1.5, vec2(0.2, 0.15), 0.3, 7.0, hm);
    col *= 1.0 - 0.38 * max(0.0, sxS - sx) * terraFina * fino;
    vec3 corSx = mix(vec3(0.33, 0.27, 0.2), vec3(0.2, 0.19, 0.23), lado) * (0.8 + 0.35 * hs); // (cores lineares, como a paleta depois da conversão)
    col = mix(col, corSx, sx * terraFina * fino * 0.95);
  }
  // trilha: pegadas e raízes atravessadas
  if (trilha * (1.0 - rota) > 0.1) {
    float pg = aMarca(p, 0.5, vec2(0.11, 0.055), 0.45, 12.0, hm);
    col *= 1.0 - 0.22 * pg * trilha * fino;
  }
  // beira da mata e chão da mata: folhas caídas e raízes
  float chaoMata = clamp(selva * 1.4 + trilha * 0.6, 0.0, 1.0) * (1.0 - rota) * (1.0 - pedra) * (1.0 - areia) * (1.0 - rocha);
  if (chaoMata > 0.05) {
    // (folhas em montes, onde o vento junta; fora deles, quase nenhuma: não é confete por igual)
    float monte = smoothstep(0.45, 0.7, aRuido(p * 0.3 + 70.0));
    float hf; float fo = aMarca(p, 0.5, vec2(0.15, 0.075), 0.12 + 0.5 * monte, 31.0, hf);
    vec3 folhaN = mix(vec3(0.2, 0.12, 0.03), vec3(0.3, 0.19, 0.04), hf);   // folha seca, palha e ocre
    vec3 folhaE = mix(vec3(0.1, 0.075, 0.08), vec3(0.14, 0.06, 0.045), hf); // folha morta, cinza e ferrugem apagada
    col = mix(col, mix(folhaN, folhaE, lado), fo * chaoMata * fino * 0.7);
    // raízes: veios escuros sinuosos com o lombo claro do lado do sol
    float rz = abs(aRuido(p * 0.9 + vec2(aRuido(p * 2.3) * 0.8)) - 0.5);
    float raiz = (1.0 - smoothstep(0.012, 0.035, rz)) * smoothstep(0.55, 0.72, aRuido(p * 0.25 + 40.0));
    col = mix(col, mix(vec3(0.07, 0.04, 0.016), vec3(0.035, 0.025, 0.03), lado), raiz * chaoMata * fino * 0.7);
  }
  // capim: fiapos de lâmina (claro e escuro) no gramado aberto e no jardim
  float grama = (1.0 - rota) * (1.0 - pedra) * (1.0 - areia) * (1.0 - rocha) * (1.0 - trilha);
  if (grama > 0.05) {
    vec2 q = vec2(p.x * 7.0 + aRuido(p * 1.3) * 3.0, p.y * 2.2);
    float fi = aRuido(q) - 0.5;
    col *= 1.0 + fi * 0.28 * grama * fino;
    // touceiras escuras com a ponta clara
    float ht; float tc = aMarca(p, 0.75, vec2(0.16, 0.16), 0.35, 44.0, ht);
    col = mix(col, col * mix(0.72, 1.18, smoothstep(0.3, 0.9, tc + (ht - 0.5) * 0.3)), tc * grama * fino * 0.7);
  }
  // lado deles: manchas de cinza clara e ossos pequenos (no chão aberto, na beira das rotas e nas trilhas)
  if (lado > 0.5) {
    // (só dentro do mapa: na moldura, vista de longe, a cinza lia como mancha de névoa)
    float elesF = smoothstep(0.5, 0.9, lado) * (1.0 - pedra) * (1.0 - areia) * fino * (1.0 - smoothstep(88.0, 94.0, max(abs(p.x), abs(p.y))));
    // cinza: manchas de borda rasgada (não discos), com a fuligem mais escura na beira
    float czN = aRuido(p * 0.5 + 60.0) + (aRuido(p * 2.6) - 0.5) * 0.18;
    float cz = smoothstep(0.62, 0.66, czN);
    col = mix(col, vec3(0.24, 0.23, 0.235) * (0.85 + 0.3 * aRuido(p * 6.0)), cz * 0.6 * elesF * (1.0 - rocha));
    col *= 1.0 - 0.18 * (smoothstep(0.57, 0.62, czN) - cz) * elesF;
    // ossos: um osso comprido com as duas pontas mais grossas, raro, na terra aberta e na beira das rotas
    float ho; float os = aMarca(p, 2.6, vec2(0.3, 0.05), 0.35 * max(gasto, max(trilha, rota * 0.5)), 77.0, ho);
    col = mix(col, vec3(0.5, 0.46, 0.38), os * elesF * (1.0 - rocha));
    // carvão: pedaços pretos com brilho de brasa no meio do lado queimado, só onde há cinza
    float hc; float ca = aMarca(p, 1.1, vec2(0.12, 0.08), 0.4 * cz, 88.0, hc);
    col = mix(col, vec3(0.014, 0.011, 0.012), ca * elesF * 0.8);
  }
  // areia da margem: marolas secas paralelas à água e conchinhas
  if (areia > 0.3) {
    float seca = smoothstep(0.2, 1.5, bordaRio);
    float mar = sin(dot(p, vec2(0.7071, 0.7071)) * 0.4 + (p.x - p.y) * 0.7071 * 5.5 + aRuido(p * 0.8) * 4.0);
    col *= 1.0 + mar * 0.1 * areia * seca * fino;
    // linha de detrito na areia molhada: gravetos e algas que a água deixou
    float hd; float dt = aMarca(p, 0.7, vec2(0.22, 0.035), 0.5 * (1.0 - smoothstep(0.3, 1.2, abs(bordaRio - 0.9))), 66.0, hd);
    col = mix(col, mix(vec3(0.09, 0.06, 0.03), vec3(0.06, 0.08, 0.03), hd), dt * areia * fino * 0.8);
    float hc; float cc = aMarca(p, 0.6, vec2(0.05, 0.04), 0.3, 99.0, hc);
    col = mix(col, mix(vec3(0.72, 0.66, 0.55), vec3(0.17, 0.15, 0.14), step(0.5, hc)), cc * areia * miudo * 0.8);
  }
  // lajes: gastas no meio, com manchas de terra trazida nos cantos e pontinhos de líquen
  if (pedra > 0.3) {
    float hl; float li = aMarca(p, 0.45, vec2(0.06, 0.06), 0.4, 55.0, hl);
    col = mix(col, col * mix(vec3(0.75, 0.82, 0.62), vec3(0.8, 0.74, 0.82), lado), li * pedra * fino * 0.7);
    col *= 1.0 + (aRuido(p * 5.0) - 0.5) * 0.12 * pedra * fino;
  }
  // rocha: estrias finas e lascas
  if (rocha > 0.3) col *= 1.0 + (aRuido(vec2(p.x * 2.0, p.y * 9.0) + p.yx * 0.5) - 0.5) * 0.2 * rocha * fino;
  return col;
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
  // pedrinhas redondas (rodada 4: eram quadradinhos de pixel, que o júri via de perto na areia da rota)
  { vec2 cp = p * 1.6, ic = floor(cp), oc = vec2(aHash(ic + 1.3), aHash(ic + 4.1)) * 0.6 + 0.2;
    float dp = length(fract(cp) - oc), rp = 0.12 + 0.12 * aHash(ic + 8.7);
    terra = mix(terra, terra * 1.22, (1.0 - smoothstep(rp * 0.6, rp, dp)) * step(0.78, aHash(ic + 2.2))); }
  // trilhas da selva, mais estreitas e com grama no meio
  // do lado deles a trilha é mais estreita (até ~3 de largura, menos da metade da rota) e de cinza de cinzas,
  // mais escura que a rota: a rota é sempre a faixa mais clara do lado deles (júri, rodada 3)
  float tA = mix(1.1, 0.8, lado), tB = mix(2.2, 1.65, lado); // (rodada 8: a deles um pouco mais larga, 0,55-1,35 → 0,8-1,65)
  float trilha = (1.0 - smoothstep(tA, tB, dTrilha + (aRuido(p * 0.7) - 0.5) * mix(1.4, 0.8, lado))) * (1.0 - plato);
  // jardim do terreno alto: grama baixa e mais clara do nosso lado, cinza de cinzas do lado deles
  vec3 jardim = mix(mix(uGN1, vec3(0.40, 0.50, 0.25), 0.3), mix(uGE1, uCinza, 0.4), lado) * (0.92 + 0.16 * aRuido(p * 1.3));
  { vec2 cf = p * 2.2, iff = floor(cf); float df = length(fract(cf) - 0.3 - 0.4 * vec2(aHash(iff + 0.7), aHash(iff + 5.9)));
    jardim = mix(jardim, jardim * vec3(1.3, 1.18, 0.65), (1.0 - smoothstep(0.08, 0.16, df)) * step(0.9, aHash(iff)) * (1.0 - lado)); } // florzinhas
  col = mix(col, jardim, smoothstep(0.6, 0.95, plato) * (1.0 - selva));
  // Rodada 8 (júri: "as trilhas internas se confundem com o chão da mata"): do lado deles a trilha passa a ser
  // um tom ACIMA do chão da mata (cinza de terra batida, entre a mata e a rota, que segue a faixa mais clara), com
  // a borda desenhada: um friso escuro estreito onde a terra encontra a mata (pisada contra folha podre).
  vec3 terraTrilha = mix(terra, mix(uCinza, terra, 0.68) * 0.9, lado);
  col = mix(col, terra * 0.95, max(rota, gasto * 0.75));
  float friso = smoothstep(0.08, 0.35, trilha) * (1.0 - smoothstep(0.35, 0.7, trilha)) * lado * (1.0 - rota) * (1.0 - plato);
  col *= 1.0 - 0.28 * friso;
  col = mix(col, terraTrilha * 0.95, mix(trilha * 0.85, smoothstep(0.35, 0.75, trilha) * 0.95, lado) * (1.0 - rota));
  // lajes das bases (a rota dentro da base vira calçada mais clara)
  float pedra = 0.0;
  if (pav > 0.2) {
    pedra = smoothstep(0.45, 0.75, pav + (aFbm(p * 0.25) - 0.5) * 0.45);
    float rej;
    vec3 la = lado < 0.5 ? uPN0 : uPE0, lb = lado < 0.5 ? uPN1 : uPE1;
    vec2 nuc = lado < 0.5 ? uP2NucN : uP2NucE, fon = lado < 0.5 ? uP2FonN : uP2FonE;
    float dn = length(p - nuc), df = length(p - fon);
    vec3 laje;
    if (dn < 15.0) laje = aneis(p - nuc, la, lb, rej);
    else if (df < 11.0) laje = aneis(p - fon, lb, la, rej);
    else laje = lajes(p, la, lb, rej);
    laje *= 1.0 - rej * 0.45;
    // meio-fio de pedra escura em volta da praça do Núcleo e da fonte, e na beira da calçada
    float meioFio = max(1.0 - smoothstep(0.35, 0.7, abs(dn - 15.4)), 1.0 - smoothstep(0.3, 0.6, abs(df - 11.4)));
    laje = mix(laje, mix(la, lb, 0.5) * 0.62, meioFio * 0.85);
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
    // a pedra se desfaz em lajes soltas no pé da rampa (sem emenda reta): limiar com ruído
    // (laje a laje: cada laje inteira some num limiar sorteado, sem quadradinhos de pixel nem emenda reta)
    vec2 qr = p * 1.3 / vec2(3.4, 2.3); qr.x += floor(qr.y) * 0.5;
    // Rodada 5: ainda sobrava uma faixa onde a pedra acabava (irregular, mas uma linha). Agora o fim da rampa
    // tem três coisas por cima: o limite ondula em escala grande (não corre de través na rota), as lajes do pé
    // ficam encardidas da cor da terra, e manchas de terra trazida pelos pés cobrem as lajes, por cima da junta.
    float fim = rampa + (aFbm(p * 0.11 + 2.0) - 0.5) * 0.55;
    float laje = smoothstep(0.0, 0.06, fim + (aFbm(p * 0.35) - 0.5) * 0.4 - 0.18 - aHash(floor(qr)) * 0.3);
    float coberta = (1.0 - smoothstep(0.2, 0.62, fim)) * smoothstep(0.4, 0.62, aFbm(p * 0.7 + 4.0));
    pedraRampa = mix(pedraRampa, terra * vec3(1.06, 1.0, 0.92), (1.0 - smoothstep(0.25, 0.75, fim)) * 0.5);
    float desfaz = laje * (1.0 - coberta);
    col = mix(col, pedraRampa, desfaz * rota);
  }
  // encostas íngremes viram rocha em camadas (pela malha e pela grade fina, que pega os degraus da selva)
  float inclin = 1.0 - n.y;
  float rocha = smoothstep(0.28, 0.5, inclin + (aRuido(p * 0.5) - 0.5) * 0.12);
  // (de longe a faixa de rocha dos degraus da selva alarga: no mapa inteiro ela é a linha que desenha o patamar)
  rocha = max(rocha, smoothstep(0.62 - 0.3 * uLonge, 1.0 - 0.3 * uLonge, incl + (aRuido(p * 0.9) - 0.5) * 0.25) * (1.0 - rota) * (1.0 - pedra));
  float camada = fract(w.y * 0.9 + aRuido(p * 0.4) * 0.6);
  // do lado deles, fora do mapa, o paredão é rocha escura quase lisa (camadas finas ali liam como curva de nível)
  float foraE = smoothstep(94.0, 104.0, max(abs(p.x), abs(p.y))) * lado;
  float camadaE = mix(camada, 0.35 + 0.3 * aRuido(p * 0.15 + w.y * 0.1), foraE);
  vec3 corRocha = mix(mix(uRN0, uRN1, camada), mix(uRE0, uRE1, camadaE) * (1.0 - 0.25 * foraE), lado) * (0.85 + 0.25 * aRuido(p * 2.0 + w.y));
  col = mix(col, corRocha, rocha);
  // Rodada 7: detalhe fino de perto (sulcos, pegadas, rachas, seixos, folhas, cinza e ossos). Só onde o
  // pixel é pequeno o bastante para o detalhe ser desenho e não chuvisco: some sozinho com a distância.
  col = detalheFino(p, col, rota, gasto, trilha, pedra, areia, selva, lado, plato, rocha, dRota, bordaRio);
  // fora da área jogável: chão de mata fechada, mais escuro (o olho fica no mapa)
  // (a moldura é um vale de verdade, não um fundo preto: escurece só um pouco e perde cor, como longe)
  float fora = smoothstep(92.0, 112.0, max(abs(p.x), abs(p.y)) + (aRuido(p * 0.2) - 0.5) * 6.0);
  float cinzaFora = dot(col, vec3(0.3, 0.55, 0.15));
  col = mix(col, mix(col, vec3(cinzaFora), 0.3) * vec3(0.74, 0.78, 0.8), fora);
  // Rodada 4: a moldura deles tem brasa nas fendas das encostas, como as escarpas de fora (moldura.js): à
  // noite o júri não via brasa nenhuma na borda do lado deles
  if (lado > 0.5 && fora > 0.01) {
    // brasas soltas (covas acesas espalhadas) e trechos curtos de racha, nunca faixas contínuas
    // Rodada 5: as covas acesas eram pontos pequenos e duros (faísca solta, de longe). Agora cada uma é um leito
    // de brasa: miolo quente pequeno e um halo largo de rocha aquecida; as rachas acesas também ganham halo, e
    // tudo aparece em grupos (trechos de encosta queimando), não espalhado por igual.
    vec2 cb = p * 0.22, ib = floor(cb);
    float dB = length(fract(cb) - 0.25 - 0.5 * vec2(aHash(ib + 2.0), aHash(ib + 6.0)));
    float temB = step(0.8, aHash(ib + 11.0));
    float miolo = (1.0 - smoothstep(0.03, 0.1, dB)) * temB, haloB = (1.0 - smoothstep(0.06, 0.36, dB)) * temB;
    float dR2 = abs(aRuido(p * 0.2) - 0.5), trecho = smoothstep(0.7, 0.84, aRuido(p * 0.5 + 9.0));
    float veioT = (1.0 - smoothstep(0.0, 0.025, dR2)) * trecho, haloR = (1.0 - smoothstep(0.01, 0.09, dR2)) * trecho;
    float grupoT = 0.15 + 0.85 * smoothstep(0.32, 0.52, aRuido(p * 0.045 + 13.0));
    float quente = max(miolo, veioT * 0.8);
    gBrasaT = (miolo + veioT * 0.8 + (haloB + haloR * 0.8) * 0.45) * grupoT * fora * smoothstep(0.5, 1.0, lado);
    gBrasaCorT = mix(vec3(0.6, 0.1, 0.025), vec3(1.0, 0.42, 0.1), quente);
    // (de dia a brasa é só rocha escurecida e um pouco de vermelho no miolo: quase nada; acende à noite)
    col = mix(col, mix(vec3(0.16, 0.05, 0.035), vec3(0.32, 0.11, 0.04), quente * uNoiteT), min(1.0, gBrasaT) * mix(0.3, 0.6, uNoiteT));
  }
  // pé de barranco escurecido (oclusão) e beirada do patamar clareada: o relevo aparece de cima
  // de longe (mapa inteiro) os degraus da selva sumiam: a beirada clara e o pé escuro engrossam com uLonge,
  // e a curvatura larga (que pega o patamar inteiro, não só a quina) pesa mais
  float kL = 1.0 + 1.4 * uLonge;
  float pe = clamp((-cl * (0.14 + 0.1 * uLonge) - cf * 0.32) * kL, 0.0, 0.34 + 0.18 * uLonge) * (1.0 - 0.75 * rota) * (1.0 - 0.5 * trilha);
  float beirada = clamp((cf * 0.45 + cl * (0.08 + 0.08 * uLonge)) * kL, 0.0, 0.28 + 0.2 * uLonge) * (1.0 - areia) * (1.0 - 0.6 * foraE);
  col *= 1.0 - pe;
  col = mix(col, col * 1.22 + vec3(0.025, 0.022, 0.015), beirada);
  col *= 1.0 - 0.12 * smoothstep(0.12, 0.3, inclin) * (1.0 - rocha);
  // Rodada 4: sombra limitada sobre rota e trilha. As copas lançavam faixas escuras contínuas sobre as rotas
  // e trilhas deles, de dia e sob a lua; agora a sombra só dá volume ali (tira no máximo 16% da luz do sol).
  gForcaSombraV = mix(0.45, 0.16, max(rota, trilha * 0.85) * (1.0 - plato * 0.5));
  return col;
}
`;
