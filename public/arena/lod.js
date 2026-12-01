// Nível de detalhe por distância da câmera, para o mapa inteiro caber no orçamento do modo leve com folga.
//
// Por que existe: de longe (mapa inteiro na tela) uma árvore tem 12 a 20 pixels de altura e uma caixa no chão,
// dois. Desenhar a árvore com 250 triângulos ou a caixa com 130 é trabalho que ninguém vê. Então:
//   - a vegetação tem duas versões: "perto" (o modelo inteiro, em blocos do mapa para a câmera próxima só
//     desenhar os blocos que vê) e "longe" (uma silhueta barata, um só desenho para o mapa todo);
//   - objetos pequenos (caixotes, barris, capim, samambaias, lampiões) somem de longe.
//
// Rodada 3: a troca não é mais "o mapa todo de uma vez" num valor de aproximação (na rodada 2 a mata inteira
// pulava de versão no zoom 2, e o júri via o pulo). Agora cada árvore escolhe a versão pela própria distância
// à câmera: dentro de uma faixa [d0, d1] cada uma tem o seu ponto de troca, sorteado pela posição. Ao
// aproximar, a fronteira entre perto e longe varre a tela de baixo para cima e as árvores trocam uma a uma,
// salteadas, em vez de a mata toda pular. (Um pontilhado por pixel foi tentado e descartado: deixava uma
// faixa de chuvisco na foto parada.) A faixa é medida em pixels (pela distância focal da tela), então o
// celular em pé, que vê o mapa menor, troca mais tarde, como deve.
//
// O quadro só de sombra (main.js) chama atualizar(camera, 'sombra'): a vegetação faz sombra pela silhueta de
// longe (uma copa de 20 triângulos faz quase a mesma sombra macia que a de 90) e os objetos pequenos aparecem,
// para a sombra ficar certa quando a câmera se aproxima. A passada de sombra usa o material de profundidade
// do Three.js, que não tem o pontilhado: a silhueta inteira faz sombra.
import * as THREE from 'three';

const perto = [], longe = [], longeBlocos = [], pequenos = [];
const esfera = new THREE.Sphere();
// faixas de mistura em unidades do mundo: x,y = árvores (perto ↔ longe); z,w = objetos pequenos (somem)
const uFaixa = { value: new THREE.Vector4(1e6, 1e6 + 1, 1e6, 1e6 + 1) };
// Rodada 4: contraluz nas copas no fim de tarde. Toda a vegetação passa por comLod, então é aqui que ela ganha
// uma borda dourada nas faces viradas para o sol baixo (luz.js acende pela hora; de dia e de noite é zero).
// Rodada 6: a borda acesa fica só nas copas da orla (rota, trilha, clareira, margem). Na rodada 5 todas as copas
// acendiam e ganhavam o banho dourado, e a mata inteira lia como outono. Agora cada árvore lê, pela própria
// posição, um mapa de orla (uOrla, 0 no miolo da mata e 1 na beira do que é aberto; definirOrla, chamada pela
// floresta). Na orla: borda laranja larga e o banho quente. No miolo: nada de borda, e a cor da folha é puxada
// de volta para o verde das 14h, um pouco mais fundo (uFrio, que luz.js acende só com o sol baixo): é o sol
// rasante que não entra na mata.
const orlaVazia = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
orlaVazia.needsUpdate = true;
export const contraluz = {
  uContraluz: { value: new THREE.Color(0, 0, 0) }, uSolMundo: { value: new THREE.Vector3(0, 1, 0) },
  uOrla: { value: orlaVazia }, uOrlaBorda: { value: 1 }, uFrio: { value: new THREE.Vector3(1, 1, 1) },
};

/** Mapa de orla (0 miolo, 1 beira do aberto), na grade do terreno: lido por árvore no sombreador. */
export function definirOrla(campos, { BORDA, LARG_ROTA }) {
  const N = campos.N, px = new Uint8Array(N * N * 4);
  const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let c = 0; c < N * N; c++) {
    const rota = 1 - sm(LARG_ROTA / 2 + 4.5, LARG_ROTA / 2 + 7.5, campos.dRota[c]);
    const trilha = 1 - sm(2.8, 5.2, campos.dTrilha[c]);
    const margem = 1 - sm(3.5, 7.5, campos.bordaRio[c]);
    px[c * 4] = Math.round(255 * Math.max(rota, trilha, margem)); px[c * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(px, N, N);
  t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  contraluz.uOrla.value = t; contraluz.uOrlaBorda.value = BORDA;
}

// Distância (unidades do mundo) por pixel de distância focal: d = focal × K. Calibrado em 1600×900 (focal
// 1569 px, câmera a DIST_MAX do chão no mapa inteiro) para a mata ficar toda de longe no mapa inteiro e toda
// de perto a partir da aproximação ~2,8 (a troca agora é árvore a árvore, então pode ir mais para perto sem pulo).
const DIST_MAX_1600 = 323, FOCAL_1600 = 1569;
const K_ARVORE = [0.37 * DIST_MAX_1600 / FOCAL_1600, 0.48 * DIST_MAX_1600 / FOCAL_1600];
const K_PEQUENO = [0.35 * DIST_MAX_1600 / FOCAL_1600, 0.46 * DIST_MAX_1600 / FOCAL_1600];

/** Encaixa a troca por distância num material (versão 'perto', 'longe' ou 'pequeno'), sem perder outro remendo que ele já tenha. */
export function comLod(mat, papel) {
  const ant = mat.onBeforeCompile, chaveAnt = mat.customProgramCacheKey;
  const temChave = Object.prototype.hasOwnProperty.call(mat, 'customProgramCacheKey');
  mat.onBeforeCompile = (sh, r) => {
    ant.call(mat, sh, r);
    sh.uniforms.uLodFaixa = uFaixa;
    sh.uniforms.uContraluz = contraluz.uContraluz; sh.uniforms.uSolMundo = contraluz.uSolMundo;
    sh.uniforms.uOrla = contraluz.uOrla; sh.uniforms.uOrlaBorda = contraluz.uOrlaBorda; sh.uniforms.uFrio = contraluz.uFrio;
    const faixa = papel === 'pequeno' ? 'uLodFaixa.zw' : 'uLodFaixa.xy';
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec4 uLodFaixa; varying float vLodF; uniform sampler2D uOrla; uniform float uOrlaBorda; varying float vOrla;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 lodP = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz;
        #else
          vec3 lodP = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        #endif
        // cada árvore tem o seu ponto de troca dentro da faixa (sorteado pela posição): a árvore troca inteira,
        // de uma vez, e as vizinhas trocam em distâncias diferentes. (Um pontilhado por pixel deixava uma
        // faixa de chuvisco visível na foto parada.)
        float lodH = fract(sin(dot(lodP.xz, vec2(12.9898, 78.233))) * 43758.5453);
        vLodF = step(mix(${faixa}.x, ${faixa}.y, lodH), distance(cameraPosition, lodP));
        // orla: lida na posição da árvore (a árvore inteira é orla ou miolo, sem degradê dentro da copa)
        vOrla = texture2D(uOrla, (lodP.xz + uOrlaBorda + 0.5) / (2.0 * uOrlaBorda + 1.0)).r;`);
    // a versão de perto some exatamente onde a de longe aparece (as duas nunca se sobrepõem)
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vLodF; uniform vec3 uContraluz; uniform vec3 uSolMundo; uniform vec3 uFrio; varying float vOrla;')
      // miolo da mata: a folha volta ao verde do meio da tarde, mais fundo (o sol rasante não entra)
      .replace('#include <color_fragment>', '#include <color_fragment>\n        diffuseColor.rgb *= mix(uFrio, vec3(1.0), vOrla * 0.4);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          // borda da copa da orla virada para o sol baixo: acende em laranja (rodada 6: só na orla, e laranja,
          // não ouro: no miolo a borda acesa em todas as copas lia como mata de outono)
          vec3 lv = normalize((viewMatrix * vec4(uSolMundo, 0.0)).xyz), vv = normalize(vViewPosition);
          float borda = pow(1.0 - clamp(dot(normal, vv), 0.0, 1.0), 1.4), virada = smoothstep(0.1, 0.7, dot(normal, lv));
          float lum = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
          totalEmissiveRadiance += uContraluz * (0.3 + 0.9 * lum) * (borda * virada + 0.05 * virada * virada) * vOrla * ${papel === 'pequeno' ? '0.0' : '1.0'};
        }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if (${papel === 'longe' ? 'vLodF < 0.5' : 'vLodF > 0.5'}) discard;`);
  };
  const base = temChave ? chaveAnt.call(mat) : 'simples';
  mat.customProgramCacheKey = () => `${base}-lod-${papel}`;
  return mat;
}

let modoAnt = null;
export const lod = {
  uFaixa,
  /** No modo pesado tudo fica sempre perto. */
  sempre: false,
  registrar({ perto: p = [], longe: l = [], longeBlocos: lb = [], pequeno = false }) {
    if (pequeno) { pequenos.push(...p); return; }
    perto.push(...p); longe.push(...l); longeBlocos.push(...lb);
  },
  /**
   * Chamado a cada quadro. `cam` é a câmera do Three.js; `focal` é a distância focal em pixels
   * (altura da tela / (2·tan(fov/2))). forcar = 'sombra' liga as silhuetas de longe e os pequenos inteiros.
   */
  atualizar(cam, focal, forcar = false) {
    if (forcar === 'sombra') {
      modoAnt = 'sombra';
      for (const m of perto) m.visible = false;
      for (const m of longe) m.visible = true;
      for (const m of longeBlocos) m.visible = false;
      for (const m of pequenos) m.visible = true;
      return;
    }
    if (lod.sempre) {
      if (modoAnt !== 'sempre') { modoAnt = 'sempre'; uFaixa.value.set(1e6, 1e6 + 1, 1e6, 1e6 + 1); for (const m of perto) m.visible = true; for (const m of longe) m.visible = false; for (const m of longeBlocos) m.visible = false; for (const m of pequenos) m.visible = true; }
      return;
    }
    modoAnt = 'dist';
    const a0 = focal * K_ARVORE[0], a1 = focal * K_ARVORE[1], p0 = focal * K_PEQUENO[0], p1 = focal * K_PEQUENO[1];
    uFaixa.value.set(a0, a1, p0, p1);
    const cp = cam.position;
    // um bloco de perto aparece se alguma árvore dele pode estar antes do fim da faixa
    let algumPerto = false;
    for (const m of perto) {
      esfera.copy(m.boundingSphere).applyMatrix4(m.matrixWorld);
      m.visible = cp.distanceTo(esfera.center) - esfera.radius < a1;
      algumPerto ||= m.visible;
    }
    for (const m of pequenos) {
      esfera.copy(m.boundingSphere).applyMatrix4(m.matrixWorld);
      m.visible = cp.distanceTo(esfera.center) - esfera.radius < p1;
    }
    // nada perto (mapa inteiro): a versão de longe inteira, um desenho por espécie. Na faixa de troca: a
    // versão de longe em blocos grandes, só os que ainda têm alguma árvore depois do começo da faixa
    // (a câmera ainda corta os que estão fora da tela)
    for (const m of longe) m.visible = !algumPerto;
    for (const m of longeBlocos) {
      if (!algumPerto) { m.visible = false; continue; }
      esfera.copy(m.boundingSphere).applyMatrix4(m.matrixWorld);
      m.visible = cp.distanceTo(esfera.center) + esfera.radius > a0;
    }
  },
};
