// A água do rio: uma faixa que segue o leito, com sombreador próprio.
// Por que própria: a água precisa de três coisas que um material comum não dá barato: cor pela
// profundidade (lida da mesma grade de altura do terreno), espuma onde a água fica rasa (margens, vaus,
// pedras) e correnteza que anda. Tudo por pixel, numa chamada só.
import * as THREE from 'three';
import { RIO, AGUA, larguraRio, dRio, BORDA, PEDRAS } from './planta.js';
import { RUIDO_GLSL } from './ruido.js';

export function criarAgua({ texB }) {
  // faixa ao longo do rio, larga o bastante para cobrir as margens rasas
  const pts = RIO.pts, n = pts.length, ATR = 4;
  const pos = [], ind = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    const meia = larguraRio(dRio(pts[i][0], pts[i][1])) / 2 + 5;
    for (let k = 0; k <= ATR; k++) { const f = (k / ATR - 0.5) * 2 * meia; pos.push(pts[i][0] - tz * f, AGUA, pts[i][1] + tx * f); }
    if (i < n - 1) for (let k = 0; k < ATR; k++) { const q = i * (ATR + 1) + k, r = q + ATR + 1; ind.push(q, r, q + 1, q + 1, r, r + 1); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(ind);

  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      uTempo: { value: 0 }, uCampoB: { value: null }, uBorda: { value: BORDA }, uAgua: { value: AGUA },
      uSolDir: { value: new THREE.Vector3(0.4, 0.8, 0.3) }, uSolCor: { value: new THREE.Color('#fff2d8') }, uCeu: { value: new THREE.Color('#9cc7e8') },
      uAmb: { value: 1 }, uPassagens: { value: PEDRAS.map((p) => new THREE.Vector2(p.pos[0], p.pos[1])) }, uRaso: { value: new THREE.Color('#5cc6c0') }, uFundo: { value: new THREE.Color('#1d5f8a') }, uRasoE: { value: new THREE.Color('#6a8c8f') }, uFundoE: { value: new THREE.Color('#2a3d5a') },
    }]),
    vertexShader: /* glsl */`
      #include <common>
      #include <fog_pars_vertex>
      varying vec3 vMundo;
      void main(){
        vec4 mundo = modelMatrix * vec4(position, 1.0);
        vMundo = mundo.xyz;
        vec4 mvPosition = viewMatrix * mundo;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      #include <common>
      #include <fog_pars_fragment>
      uniform float uTempo, uBorda, uAgua, uAmb; uniform sampler2D uCampoB; uniform vec2 uPassagens[2];
      uniform vec3 uSolDir, uSolCor, uCeu, uRaso, uFundo, uRasoE, uFundoE;
      varying vec3 vMundo;
      ${RUIDO_GLSL}
      void main(){
        vec2 p = vMundo.xz;
        float h = texture2D(uCampoB, (p + uBorda + 0.5) / (2.0 * uBorda + 1.0)).r * 30.0 - 6.0;
        float prof = uAgua - h;
        if (prof < -0.05) discard;
        // correnteza: o rio desce de cima-esquerda para baixo-direita
        vec2 fluxo = vec2(0.7071, 0.7071);
        vec2 q = p + fluxo * uTempo * 1.1;
        float o1 = aFbm(q * 0.35), o2 = aFbm(p * 0.6 - fluxo * uTempo * 0.7 + 7.0);
        vec3 nrm = normalize(vec3((o1 - 0.5) * 0.6 + (o2 - 0.5) * 0.35, 1.0, (aFbm(q * 0.35 + 3.0) - 0.5) * 0.6 + (o2 - 0.5) * 0.3));
        // Rodada 7: de perto, marolas finas que correm com a água (some com a distância, pelo tamanho do pixel)
        float finoA = 1.0 - smoothstep(0.1, 0.19, length(fwidth(p))), marola = 0.0;
        if (finoA > 0.01) {
          vec2 q2 = p * 2.4 + fluxo * uTempo * 2.2;
          float m1 = aRuido(q2) - aRuido(q2 + vec2(0.35, 0.0)), m2 = aRuido(q2) - aRuido(q2 + vec2(0.0, 0.35));
          vec2 q3 = p * 5.1 - fluxo * uTempo * 1.3 + 9.0;
          m1 += (aRuido(q3) - aRuido(q3 + vec2(0.3, 0.0))) * 0.6; m2 += (aRuido(q3) - aRuido(q3 + vec2(0.0, 0.3))) * 0.6;
          finoA *= 1.0 - 0.6 * smoothstep(0.6, 1.6, prof); // a água funda fica calma; a marola é do raso
          nrm = normalize(nrm + vec3(m1, 0.0, m2) * 1.1 * finoA);
          marola = (m1 * 0.7 + m2) * finoA;
        }
        float lado = smoothstep(-6.0, 6.0, (p.x - p.y) * 0.7071 + (aFbm(p * 0.05) - 0.5) * 10.0);
        vec3 raso = mix(uRaso, uRasoE, lado), fundo = mix(uFundo, uFundoE, lado);
        vec3 col = mix(raso, fundo, smoothstep(0.3, 1.5, prof));
        vec3 olho = normalize(cameraPosition - vMundo);
        float fres = pow(1.0 - max(dot(olho, nrm), 0.0), 3.0);
        col = mix(col, uCeu * uAmb, fres * 0.45);
        float dif = max(dot(nrm, uSolDir), 0.0);
        col *= (0.55 + 0.45 * dif) * uAmb * uAmb;
        col *= 1.0 + marola * 0.6; // a marola lê como faixa clara e faixa escura, não só no brilho
        // cáusticas no raso: a luz que a marola junta no fundo, em rede de fios claros (só de perto e de dia)
        if (finoA > 0.01) {
          vec2 c1 = p * 1.25 + fluxo * uTempo * 0.6, c2 = p * 1.6 - fluxo.yx * uTempo * 0.45 + 4.0;
          float r1 = 1.0 - abs(aRuido(c1) - 0.5) * 2.0, r2 = 1.0 - abs(aRuido(c2) - 0.5) * 2.0;
          float caus = pow(min(r1, r2), 7.0);
          col += uSolCor * caus * 0.5 * finoA * (1.0 - smoothstep(0.15, 0.9, prof)) * smoothstep(0.02, 0.1, prof) * uAmb * uAmb;
        }
        vec3 meio = normalize(uSolDir + olho);
        col += uSolCor * pow(max(dot(nrm, meio), 0.0), 160.0) * 0.28;
        // espuma: nas margens, nos vaus e onde a correnteza bate
        float raso2 = 1.0 - smoothstep(0.02, 0.14, prof);
        float bolhas = smoothstep(0.45, 0.75, aRuido(q * 1.6) * 0.6 + aRuido(p * 3.1 - fluxo * uTempo * 2.0) * 0.5);
        float espuma = raso2 * (0.5 + 0.5 * bolhas);
        float riscos = smoothstep(0.7, 0.85, aRuido(vec2(dot(p, vec2(0.7071, -0.7071)) * 1.3, dot(q, fluxo) * 0.18))) * smoothstep(0.2, 0.6, prof) * 0.1;
        // Rodada 6: a jusante de cada passagem de pedra, a água que passou pelos vãos sai em espuma: riscos brancos
        // que nascem nas pedras e se desfazem correnteza abaixo (o rio desce para +x+z)
        float jus = 0.0;
        for (int i = 0; i < 2; i++) {
          vec2 r = p - uPassagens[i];
          float ao = dot(r, fluxo), at = dot(r, vec2(0.7071, -0.7071));
          float faixa = smoothstep(2.2, 3.6, ao) * (1.0 - smoothstep(4.0, 15.0, ao)) * (1.0 - smoothstep(8.0, 11.5, abs(at)));
          float fio = smoothstep(0.5, 0.85, aRuido(vec2(at * 1.15, ao * 0.22 - uTempo * 0.9)));
          jus = max(jus, faixa * (0.35 + 0.65 * fio) * (0.6 + 0.4 * bolhas));
        }
        espuma = max(espuma, jus * 0.85);
        col = mix(col, vec3(0.93, 0.97, 1.0) * uAmb, clamp(espuma + riscos, 0.0, 1.0));
        float alfa = mix(0.45, 0.92, smoothstep(0.25, 1.3, prof)) * smoothstep(-0.05, 0.08, prof);
        gl_FragColor = vec4(col, max(alfa, espuma * 0.95 * smoothstep(-0.05, 0.05, prof)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  mat.uniforms.uCampoB.value = texB;
  const malha = new THREE.Mesh(geo, mat);
  malha.name = 'agua';
  malha.renderOrder = 2;
  return {
    malha, mat,
    atualizar(t, luz) {
      mat.uniforms.uTempo.value = t;
      if (luz) { mat.uniforms.uSolDir.value.copy(luz.solDir); mat.uniforms.uSolCor.value.copy(luz.solCor); mat.uniforms.uCeu.value.copy(luz.ceuCor); mat.uniforms.uAmb.value = luz.ambiente; }
    },
  };
}
