// A luz da Arena: sol (ou lua) com sombra macia, céu, névoa leve no fundo e dia/noite pelo relógio.
//
// O sol nasce a leste (+x), passa pelo sul (atrás da câmera) e se põe a oeste: as sombras caem para o
// norte, para dentro da tela, onde quem assiste as vê. A sombra das coisas paradas (árvores, prédios) é
// calculada só quando o sol anda; no modo leve, as unidades usam sombra de disco (unidades.js), e o mapa
// não paga um segundo desenho de tudo a cada quadro. No modo pesado a sombra é refeita a cada quadro.
import * as THREE from 'three';
import { BORDA } from './planta.js';
import { smooth, lerp } from './ruido.js';
import { ceu } from './moldura.js';
import { contraluz } from './lod.js';

const C = (h) => new THREE.Color(h);
const mistura = (a, b, t) => a.clone().lerp(b, t);

export function horaDoRelogio(param) {
  if (param != null && param !== '' && !Number.isNaN(+param)) return ((+param % 24) + 24) % 24;
  // hora de Brasília, para o mapa acompanhar o dia de quem trabalha
  const agora = new Date(), h = (agora.getUTCHours() - 3 + 24) % 24;
  return h + agora.getUTCMinutes() / 60;
}

// A sombra não apaga a luz do sol inteira: o que está à sombra de uma árvore continua legível (na rodada 1 as
// sombras longas viravam faixas pretas na base adversária). O sombreador de luz padrão multiplica a luz direta
// pela sombra; aqui ela só tira uma parte (FORCA_SOMBRA).
// Rodada 4: um material pode definir SOMBRA_VARIAVEL e escrever a força por pixel em gForcaSombraV (o chão faz
// isso: sobre rota e trilha a sombra só dá volume, não esconde o caminho).
const FORCA_SOMBRA = 0.45;
THREE.ShaderChunk.lights_fragment_begin = `#ifndef SOMBRA_VARIAVEL
  float gForcaSombraV = ${FORCA_SOMBRA.toFixed(3)};
#endif
` + THREE.ShaderChunk.lights_fragment_begin.replace(
  'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]',
  'directLight.color *= ( directLight.visible && receiveShadow ) ? ( 1.0 - gForcaSombraV ) + gForcaSombraV * getShadow( directionalShadowMap[ i ]');

export function criarLuz({ cena, renderer, pesado }) {
  const hemi = new THREE.HemisphereLight('#cfe3ff', '#5b4f3a', 1);
  const sol = new THREE.DirectionalLight('#fff1d6', 2.6);
  sol.castShadow = true;
  const tam = pesado ? 4096 : 2048;
  sol.shadow.mapSize.set(tam, tam);
  const cam = sol.shadow.camera;
  cam.left = -BORDA * 0.82; cam.right = BORDA * 0.82; cam.top = BORDA * 0.82; cam.bottom = -BORDA * 0.82; cam.near = 1; cam.far = 600;
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.35; sol.shadow.radius = 3;
  cena.add(hemi, sol, sol.target);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = !!pesado;
  renderer.shadowMap.needsUpdate = true;
  cena.fog = new THREE.Fog('#b9cde0', 200, 600);

  const estado = { hora: 12, solDir: new THREE.Vector3(), solCor: new THREE.Color(), ceuCor: new THREE.Color(), ambiente: 1, noite: 0 };
  let ultimaSombra = -99;

  function aplicarHora(h) {
    estado.hora = h;
    const el = Math.sin(((h - 6) / 12) * Math.PI);           // >0 de dia
    // o dia vai até o sol tocar o horizonte; o fim de tarde (sol baixo) é dourado e ainda claro, com sombra longa
    const dia = smooth(-0.1, 0.12, el), dourado = (1 - smooth(0.04, 0.4, el)) * dia;
    estado.noite = 1 - dia;
    estado.dourado = dourado;
    const az = Math.PI * Math.min(1, Math.max(0, (h - 6) / 12));
    const dirSol = new THREE.Vector3(Math.cos(az) * 0.85, Math.max(0.3, el) * 1.5, 0.75 + 0.3 * Math.sin(az)).normalize();
    // Rodada 8 (júri da rodada 7: "a noite é um quadro só das 18h15 às 5h45"): a lua anda. Nasce a leste perto
    // das 18h, passa alta pelo sul à meia-noite e se põe a oeste perto das 6h, como o sol; a sombra das coisas
    // gira com ela e a força dela sobe e desce com a altura. fN vai de 0 (18h) a 1 (6h).
    const fN = (((h - 18) % 24) + 24) % 24 / 12, fNc = Math.min(1, fN), azL = Math.PI * fNc, elL = Math.sin(Math.PI * fNc);
    const dirLua = new THREE.Vector3(Math.cos(azL) * 0.8, 0.45 + elL * 1.0, 0.7 + 0.25 * Math.sin(azL)).normalize();
    const dir = dia > 0.5 ? dirSol : dirLua;
    // (rodada 8: a troca do sol pela lua era um salto: a lua alta acendia o chão de uma vez e o mapa clareava às
    // 18h00 e às 6h00. Agora a luz direta se apaga na troca e volta devagar do outro lado: o crepúsculo é só céu)
    // kSol cai com o dia até a troca; kLua sobe depois dela: as duas chegam perto de zero juntas, sem salto
    const kSol = smooth(0.45, 1.0, dia), kLua = 1 - smooth(0.0, 0.55, dia);
    estado.solDir.copy(dir);
    sol.position.copy(dir).multiplyScalar(260); sol.target.position.set(0, 0, 0);
    // Rodada 3: o fim de tarde da rodada 2 ficou escuro e marrom. O sol baixo agora é ouro claro (não laranja),
    // mais forte para compensar o ângulo raso, e o céu de ambiente é lilás-pêssego claro: as sombras ficam
    // frias e legíveis, o lado aceso fica quente, e a cena continua clara.
    const corSol = mistura(mistura(C('#fff3dc'), C('#ffc27a'), dourado), C('#9cb2ff'), estado.noite);
    sol.color.copy(corSol); estado.solCor.copy(corSol);
    // à noite a lua acende com a altura dela (0,7 a 1,25), não fica num valor só
    const forcaLua = lerp(0.95, 1.35, elL);
    sol.intensity = dia > 0.5 ? 3.1 * (1 + dourado * 0.62) * kSol : forcaLua * kLua;
    // céu da noite: violeta no começo (resto do poente), anil fundo à meia-noite, azul-cinza antes de clarear
    // (rodada 8: era uma cor só das 18h15 às 5h45)
    const crepNoite = 1 - smooth(0.0, 0.16, fN), madrugada = smooth(0.8, 1.0, fNc);
    const ceuNoite = mistura(mistura(C('#5a6cb0'), C('#7466ac'), crepNoite), C('#66749f'), madrugada);
    const chaoNoite = mistura(mistura(C('#1e2436'), C('#2c2638'), crepNoite), C('#262e3a'), madrugada);
    hemi.color.copy(mistura(mistura(C('#d4e6ff'), C('#e4cfe6'), dourado), ceuNoite, estado.noite));
    hemi.groundColor.copy(mistura(mistura(C('#5e5340'), C('#7a6050'), dourado), chaoNoite, estado.noite));
    // (rodada 8: o céu escurece junto com o dia na virada, sem o "+ dourado" que segurava a luz às 18h00)
    hemi.intensity = lerp(lerp(0.84, 1.0, Math.max(crepNoite, madrugada * 0.8)), 1.0, dia) * (1 + dourado * 0.3 * dia);
    estado.ambiente = lerp(0.5, 1, dia);
    const nevoa = mistura(mistura(C('#bcd0e2'), C('#f2c9a4'), dourado), C('#141c33'), estado.noite);
    cena.fog.color.copy(nevoa);
    cena.background = nevoa;
    estado.ceuCor.copy(mistura(mistura(C('#a9cff0'), C('#f2c49c'), dourado * 0.7), C('#2c3a66'), estado.noite));
    // céu do horizonte em degradê (pintado na névoa das serras, moldura.js): ouro para o lado do sol, lilás do outro
    ceu.uSolXZ.value.set(dirSol.x, dirSol.z).normalize();
    ceu.uCeuSol.value.copy(mistura(mistura(C('#c6d8ea'), C('#ffcf8c'), dourado), C('#1c2644'), estado.noite));
    ceu.uCeuOposto.value.copy(mistura(mistura(C('#adc3dc'), C('#a99ccc'), dourado), C('#0f1630'), estado.noite));
    ceu.uNoiteM.value = estado.noite;
    // contraluz dourado nas copas (lod.js): só com o sol baixo
    contraluz.uSolMundo.value.copy(dirSol);
    // (rodada 6: laranja em vez de ouro, e só nas copas da orla, lod.js; no miolo, uFrio devolve à folha o verde
    // das 14h: tira o amarelo que o sol #ffc27a põe no verde e escurece um pouco)
    contraluz.uContraluz.value.set('#ff7430').multiplyScalar(dourado * 2.3 * dia);
    const fr = dourado * dia;
    contraluz.uFrio.value.set(1 - 0.46 * fr, 1 - 0.17 * fr, 1 + 0.42 * fr);
    // preenchimento da vegetação (rodada 7, lod.js): de dia a face longe do sol não fecha em preto; à noite,
    // um pouco, para a mata não sumir sob a lua. Do nosso lado é pouco (a mata verde não fechava, e mais que
    // isso lavava o volume das copas: t1 a t16); do lado deles e na moldura é o que tira a mancha preta
    contraluz.uPreench.value.set(lerp(0.03, 0.08, dia), lerp(0.08, 0.34, dia), 0.9);
    // (rodada 8: a exposição subia ao entardecer, 1,0 → 1,35, enquanto a luz caía, e o mapa clareava às 18h00;
    // agora ela só sobe depois que a luz direta já se apagou, e a meia-noite é a hora mais funda)
    renderer.toneMappingExposure = lerp(lerp(1.32, 1.4, Math.max(crepNoite, madrugada)), 1.0 + dourado * 0.36, smooth(0.0, 1.0, dia));
    if (Math.abs(h - ultimaSombra) > 0.05) { renderer.shadowMap.needsUpdate = true; ultimaSombra = h; }
  }

  /** A névoa acompanha a distância da câmera: de longe o mapa inteiro fica nítido e só o fundo some. */
  // no fim de tarde a névoa chega mais perto: é ela que pinta o céu em degradê sobre as serras do fundo
  function ajustarNevoa(distancia) { const d = estado.dourado || 0; cena.fog.near = distancia * (1.2 - 0.3 * d); cena.fog.far = distancia * (3.4 - 1.1 * d) + 160; }

  return { hemi, sol, estado, aplicarHora, ajustarNevoa };
}

/** Pontos de luz noturnos (lampiões, fogueiras, fontes): discos aditivos, uma chamada só. */
export function criarBrilhos(lista) {
  const n = lista.length, pos = new Float32Array(n * 3), cor = new Float32Array(n * 3), tam = new Float32Array(n), noite = new Float32Array(n);
  const c = new THREE.Color();
  lista.forEach((l, i) => { pos.set([l.pos.x, l.pos.y, l.pos.z], i * 3); c.set(l.cor); cor.set([c.r, c.g, c.b], i * 3); tam[i] = l.tam; noite[i] = l.noite ? 1 : 0; });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('cor', new THREE.BufferAttribute(cor, 3));
  geo.setAttribute('tam', new THREE.BufferAttribute(tam, 1));
  geo.setAttribute('soNoite', new THREE.BufferAttribute(noite, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uNoite: { value: 0 }, uEscala: { value: 600 }, uTempo: { value: 0 } },
    vertexShader: /* glsl */`
      attribute vec3 cor; attribute float tam, soNoite; uniform float uNoite, uEscala, uTempo; varying vec3 vCor; varying float vA;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float pisca = 0.85 + 0.15 * sin(uTempo * 7.0 + position.x * 3.1 + position.z);
        vA = mix(1.0, uNoite, soNoite) * pisca * mix(0.45, 1.0, uNoite);
        vCor = cor;
        gl_PointSize = tam * uEscala / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vCor; varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 2.2) * vA; if (a < 0.01) discard; gl_FragColor = vec4(vCor * a, a); }`,
  });
  const p = new THREE.Points(geo, mat);
  p.frustumCulled = false; p.renderOrder = 5;
  // poças de luz no chão em volta de cada lampião e fogueira (só à noite): é o que faz a noite ler
  const c2 = document.createElement('canvas'); c2.width = c2.height = 64;
  const x2 = c2.getContext('2d'), gr = x2.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x2.fillStyle = gr; x2.fillRect(0, 0, 64, 64);
  const discoGeo = new THREE.PlaneGeometry(1, 1); discoGeo.rotateX(-Math.PI / 2);
  const pocaMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c2), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const pocas = new THREE.InstancedMesh(discoGeo, pocaMat, n);
  const o3 = new THREE.Object3D();
  // `poca` encolhe a poça de uma luz (a fonte e a cova pediam menos: somadas ao brilho da água, estouravam)
  lista.forEach((l, i) => { o3.position.set(l.pos.x, l.chao ?? l.pos.y - 1.5, l.pos.z); o3.scale.setScalar(l.tam * 2.4 * (l.poca ?? 1)); o3.updateMatrix(); pocas.setMatrixAt(i, o3.matrix); pocas.setColorAt(i, c.set(l.cor)); });
  pocas.instanceMatrix.needsUpdate = true; pocas.renderOrder = 4; pocas.frustumCulled = false;
  p.add(pocas);
  // Rodada 7: acentos de luz com significado. A medida contra a referência do gênero mostrou um oitavo dos pixels
  // de brilho dela: de dia, nada no mapa chegava perto do branco. Agora cada fogo (tocha, lanterna, fogueira),
  // cada farol de torre e cada cristal tem um miolo quente quase branco, pequeno, aceso de dia e de noite; e os
  // fogos acendem uma poça de luz quente no chão também de dia (mais fraca que a da noite). O miolo é o único
  // ponto que estoura, e só nele: o halo em volta continua na cor da luz.
  const acesos = lista.map((l, i) => [l, i]).filter(([l]) => l.fogo || l.miolo);
  const m = acesos.length, posM = new Float32Array(m * 3), corM = new Float32Array(m * 3), tamM = new Float32Array(m);
  acesos.forEach(([l], k) => { posM.set([l.pos.x, l.pos.y + (l.dyMiolo || 0), l.pos.z], k * 3); c.set(l.cor).lerp(new THREE.Color('#fff6e0'), 0.55); corM.set([c.r, c.g, c.b], k * 3); tamM[k] = l.miolo || 0.55; });
  const geoM = new THREE.BufferGeometry();
  geoM.setAttribute('position', new THREE.BufferAttribute(posM, 3));
  geoM.setAttribute('cor', new THREE.BufferAttribute(corM, 3));
  geoM.setAttribute('tam', new THREE.BufferAttribute(tamM, 1));
  const matM = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: mat.uniforms,
    vertexShader: /* glsl */`
      attribute vec3 cor; attribute float tam; uniform float uEscala, uTempo; varying vec3 vCor; varying float vA;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vA = 0.85 + 0.15 * sin(uTempo * 9.0 + position.x * 2.3 + position.z * 1.7);
        vCor = cor;
        // nunca menor que 4,5 pixels: de longe o miolo ainda é um ponto aceso, e não some entre dois pixels
        gl_PointSize = max(4.5, tam * uEscala / -mv.z) * step(0.001, tam);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vCor; varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 1.6) * vA; if (a < 0.02) discard; gl_FragColor = vec4(vCor * a * 2.2, a); }`,
  });
  const nucleos = new THREE.Points(geoM, matM);
  nucleos.frustumCulled = false; nucleos.renderOrder = 6;
  p.add(nucleos);
  // poça de luz de dia, só dos fogos (a de noite é a de cima, que cobre todas as luzes)
  const fogos = acesos.filter(([l]) => l.fogo);
  const pocaDiaMat = pocaMat.clone(); pocaDiaMat.opacity = 0.3;
  const pocasDia = new THREE.InstancedMesh(discoGeo, pocaDiaMat, Math.max(1, fogos.length));
  pocasDia.count = fogos.length;
  fogos.forEach(([l], k) => { o3.position.set(l.pos.x, l.chao ?? l.pos.y - 1.5, l.pos.z); o3.scale.setScalar(l.tam * 1.8); o3.updateMatrix(); pocasDia.setMatrixAt(k, o3.matrix); pocasDia.setColorAt(k, c.set(l.cor)); });
  pocasDia.instanceMatrix.needsUpdate = true; pocasDia.renderOrder = 4; pocasDia.frustumCulled = false;
  p.add(pocasDia);
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  /** Apaga uma luz (a torre que cai leva o seu farol e a poça dele). */
  const apagar = (i) => {
    if (i == null || i < 0 || i >= n) return;
    geo.attributes.tam.array[i] = 0; geo.attributes.tam.needsUpdate = true;
    pocas.setMatrixAt(i, zero); pocas.instanceMatrix.needsUpdate = true;
    const k = acesos.findIndex(([, j]) => j === i);
    if (k >= 0) { geoM.attributes.tam.array[k] = 0; geoM.attributes.tam.needsUpdate = true; }
  };
  return { objeto: p, mat, pocaMat, pocaDiaMat, apagar };
}
