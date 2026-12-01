// O desenho de quem se move: heróis (aventureiros KayKit animados de verdade), tropas (poses assadas em
// instâncias), disparos das torres, barras de vida e sombras de disco. Só lê o estado do simulador.
//
// Custos pensados para o modo leve: as tropas de perto usam a pose assada (uma chamada por quadro de
// animação, para todas); as de longe, um boneco simples de 40 triângulos. Quem está fora da câmera não é
// desenhado. Os heróis são poucos e merecem o esqueleto animado.
import * as THREE from 'three';
import { buildCharacter } from '/avatars.js';
import { assar } from './assar.js';
import { ROTAS, naCurva } from './planta.js';
import { TIPOS_COMMIT } from './simulador.js';

// distância da câmera até onde a tropa usa a pose assada (5.288 triângulos por tropa!). Na rodada 3 caiu de
// 150 para 115 (a tropa tem ~24 pixels de altura nesse ponto): com a partida cheia, a base vista de perto
// passava de 600 mil triângulos. Mais longe, o boneco simples de 70 triângulos.
const LOD_PERTO = 115;
const Q_ANDA = 6, Q_LUTA = 4;

function bonecoSimples() {
  // boneco de longe (~70 triângulos): pernas escuras, corpo na cor do time, cabeça clara e um escudo.
  // Lê como soldado a 15 pixels de altura; o cone de antes lia como cone de trânsito.
  const pecas = [
    [new THREE.BoxGeometry(0.46, 0.5, 0.28), 0, 0.25, 0, '#3a3530'],
    [new THREE.CylinderGeometry(0.26, 0.34, 0.62, 6), 0, 0.8, 0, '#ffffff'],
    [new THREE.IcosahedronGeometry(0.25, 0), 0, 1.33, 0, '#eadfce'],
    [new THREE.BoxGeometry(0.1, 0.52, 0.42), 0.36, 0.82, 0.05, '#ffffff'],
  ];
  const pos = [], cor = [], c = new THREE.Color();
  for (const [geo, x, y, z, hex] of pecas) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.translate(x, y, z); c.set(hex);
    const a = g.attributes.position.array;
    for (let k = 0; k < a.length; k += 3) { pos.push(a[k], a[k + 1], a[k + 2]); cor.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.computeVertexNormals();
  return g;
}

// Placas de contagem (rodada 3): no mapa inteiro uma tropa tem 6 pixels; o choque lia, a contagem não. De
// longe, cada bloco de tropas que marcha junto ganha uma placa redonda com o número, na cor do time, um pouco
// atrás do bloco (no choque, as duas placas ficam uma de cada lado: "6 contra 4"). Somem ao aproximar, quando
// os bonecos já se contam sozinhos. Uma chamada de desenho para todas: quadrados instanciados que sempre
// olham para a tela, com o mesmo tamanho em pixels em qualquer distância, e os números num atlas de canvas.
function atlasNumeros() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 74px system-ui, sans-serif'; x.lineJoin = 'round';
  for (let n = 1; n <= 16; n++) {
    const cx = ((n - 1) % 4) * 128 + 64, cy = Math.floor((n - 1) / 4) * 128 + 68;
    x.lineWidth = 12; x.strokeStyle = 'rgba(0,0,0,1)'; x.strokeText(String(n), cx, cy);
    x.fillStyle = '#ffffff'; x.fillText(String(n), cx, cy);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4;
  return t;
}
function criarPlacas(max) {
  const geo = new THREE.PlaneGeometry(1, 1);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, toneMapped: false,
    uniforms: { uAtlas: { value: atlasNumeros() }, uTela: { value: new THREE.Vector2(1600, 900) }, uTam: { value: 22 }, uAlfa: { value: 0 } },
    vertexShader: /* glsl */`
      attribute float aNum; attribute vec3 aCor; uniform vec2 uTela; uniform float uTam;
      varying vec2 vUv; varying vec3 vCor; varying float vNum;
      void main(){
        vec4 c = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        c.xy += position.xy * uTam * 2.0 / uTela * c.w;
        gl_Position = c; vUv = uv; vCor = aCor; vNum = aNum;
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uAtlas; uniform float uAlfa; varying vec2 vUv; varying vec3 vCor; varying float vNum;
      void main(){
        vec2 p = vUv * 2.0 - 1.0; float r = length(p);
        if (r > 1.0) discard;
        // miolo escuro, anel na cor do time, borda escura: lê sobre a terra clara e sobre a mata escura
        float anel = smoothstep(0.66, 0.74, r) * (1.0 - smoothstep(0.88, 0.95, r));
        vec3 col = mix(vec3(0.07, 0.06, 0.09), vCor, anel);
        // arredonda: o número chega interpolado (4,99999 caía na célula errada e a placa saía vazia)
        float n = floor(vNum + 0.5) - 1.0; vec2 cel = vec2(mod(n, 4.0) , floor(n / 4.0 + 0.01));
        cel.x = floor(cel.x + 0.01);
        vec2 uvA = vec2((cel.x + 0.5 + (vUv.x - 0.5) * 0.92) / 4.0, 1.0 - (cel.y + 0.5 - (vUv.y - 0.5) * 0.92) / 4.0);
        vec4 g = texture2D(uAtlas, uvA);
        col = mix(col * (1.0 - g.a * 0.0), g.rgb, g.a * step(r, 0.7));
        gl_FragColor = vec4(col, (1.0 - smoothstep(0.95, 1.0, r)) * uAlfa);
      }`,
  });
  const m = new THREE.InstancedMesh(geo, mat, max);
  m.geometry.setAttribute('aNum', new THREE.InstancedBufferAttribute(new Float32Array(max), 1));
  m.geometry.setAttribute('aCor', new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3));
  m.count = 0; m.frustumCulled = false; m.renderOrder = 12;
  return m;
}

function texDisco() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 4, 32, 32, 32);
  gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export async function criarUnidades({ cena, altura, sim, construcoes, pesado, camera }) {
  const g = new THREE.Group(); g.name = 'unidades'; cena.add(g);
  const o3 = new THREE.Object3D(), cor = new THREE.Color(), v = new THREE.Vector3();
  const frustum = new THREE.Frustum(), pv = new THREE.Matrix4();

  // ---------- tropas: poses assadas ----------
  const [nosAnda, nosLuta, elesAnda, elesLuta] = await Promise.all([
    assar('Knight.glb', { clipe: 'Walking_A', n: Q_ANDA, ocultar: ['Cape', 'HelmetVisor'] }),
    assar('Knight.glb', { clipe: 'Chop', n: Q_LUTA, ocultar: ['Cape', 'HelmetVisor'] }),
    assar('Skeleton_Minion.glb', { clipe: 'Walking_A', n: Q_ANDA }),
    assar('Skeleton_Minion.glb', { clipe: 'Chop', n: Q_LUTA }),
  ]);
  const MAX = 160;
  const criarQuadros = (a, escala, tint) => a.quadros.map((geo) => {
    const mats = a.materiais.map((m) => { const c = m.clone(); if (tint) c.color = new THREE.Color(tint); return c; });
    const m = new THREE.InstancedMesh(geo, mats.length > 1 ? mats : mats[0], MAX);
    m.count = 0; m.castShadow = pesado; m.receiveShadow = false; m.frustumCulled = false;
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3).fill(1), 3);
    g.add(m); return { m, escala: escala / a.altura, n: 0 };
  });
  const tropasMalhas = {
    // tropas um pouco maiores que na rodada 1 (85% do herói): no encontro do meio da rota se conta quantas há
    nos: { anda: criarQuadros(nosAnda, 1.8), luta: criarQuadros(nosLuta, 1.8) },
    eles: { anda: criarQuadros(elesAnda, 1.85, '#d9c8ff'), luta: criarQuadros(elesLuta, 1.85, '#d9c8ff') },
  };
  const simples = bonecoSimples();
  const longe = {
    nos: new THREE.InstancedMesh(simples, new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.6, flatShading: true }), MAX),
    eles: new THREE.InstancedMesh(simples, new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.6, flatShading: true }), MAX),
  };
  for (const m of Object.values(longe)) { m.count = 0; m.frustumCulled = false; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3).fill(1), 3); g.add(m); }

  // ---------- sombras de disco (modo leve: as unidades não entram no mapa de sombra) ----------
  const discoGeo = new THREE.PlaneGeometry(1, 1); discoGeo.rotateX(-Math.PI / 2);
  const discos = new THREE.InstancedMesh(discoGeo, new THREE.MeshBasicMaterial({ map: texDisco(), transparent: true, depthWrite: false }), MAX + 20);
  discos.count = 0; discos.frustumCulled = false; discos.renderOrder = 1; g.add(discos);

  // ---------- marcas de time (de longe) e faíscas dos golpes ----------
  // anel de time com borda escura: lê sobre a terra clara da rota (o ouro chapado sumia no bege)
  const marcaTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.72, 'rgba(255,255,255,0.95)');
    gr.addColorStop(0.8, 'rgba(0,0,0,0.7)'); gr.addColorStop(0.9, 'rgba(0,0,0,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
  })();
  const marcas = new THREE.InstancedMesh(discoGeo, new THREE.MeshBasicMaterial({ map: marcaTex, transparent: true, depthWrite: false, toneMapped: false }), MAX * 2);
  marcas.count = 0; marcas.frustumCulled = false; marcas.renderOrder = 1; marcas.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 6).fill(1), 3); g.add(marcas);
  const corMarcaNos = new THREE.Color('#ffc83a'), corMarcaEles = new THREE.Color('#c070ff');
  const faiscas = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: '#fff3c4', toneMapped: false }), 60);
  faiscas.count = 0; faiscas.frustumCulled = false; g.add(faiscas);

  const placas = criarPlacas(48); g.add(placas);
  const corPlacaNos = new THREE.Color('#ffc83a'), corPlacaEles = new THREE.Color('#b77cff');

  // ---------- disparos das torres ----------
  const bolaGeo = new THREE.IcosahedronGeometry(0.42, 1);
  const disparosM = new THREE.InstancedMesh(bolaGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), 40);
  disparosM.count = 0; disparosM.frustumCulled = false; disparosM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(120).fill(1), 3); g.add(disparosM);

  // ---------- barras de vida (torres e heróis): planos que sempre olham para a câmera ----------
  const barraGeo = new THREE.PlaneGeometry(1, 1);
  const NB = 64;
  const barraFundo = new THREE.InstancedMesh(barraGeo, new THREE.MeshBasicMaterial({ color: '#141414', transparent: true, opacity: 0.75, depthWrite: false, toneMapped: false }), NB);
  const barraCheia = new THREE.InstancedMesh(barraGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, depthTest: false, toneMapped: false }), NB);
  barraFundo.material.depthTest = false;
  barraCheia.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NB * 3).fill(1), 3);
  barraFundo.renderOrder = 10; barraCheia.renderOrder = 11;
  for (const b of [barraFundo, barraCheia]) { b.count = 0; b.frustumCulled = false; g.add(b); }

  // ---------- heróis ----------
  const herois = new Map();
  await Promise.all(sim.estado.herois.map(async (h) => {
    try {
      const c = await buildCharacter({ char: h.char, outfit: h.cor, parts: { HelmetVisor: false } }, h.id, h.cor);
      c.root.traverse((o) => { if (o.isMesh) { o.castShadow = pesado; o.receiveShadow = false; } });
      c.play('Idle_A', { fade: 0 });
      // anel do time no chão: quem é herói se distingue da tropa de longe
      const anel = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.1, 24), new THREE.MeshBasicMaterial({ color: h.cor, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }));
      anel.rotation.x = -Math.PI / 2; anel.position.y = 0.08; anel.renderOrder = 2;
      c.root.add(anel);
      c.root.scale.setScalar(1.05);
      g.add(c.root);
      herois.set(h.id, { c, anim: 'Idle_A' });
    } catch (e) { console.warn(`herói ${h.id}: ${e.message}`); }
  }));

  const torresPorId = new Map(construcoes.torres.map((t) => [t.id, t]));
  const corTipo = Object.fromEntries(Object.entries(TIPOS_COMMIT).map(([k, c]) => [k, new THREE.Color('#ffffff').lerp(new THREE.Color(c), 0.6)]));
  const corEles = new THREE.Color('#e7dcff'), corEhGrande = new THREE.Color('#ffb0a0');
  const corLongeNos = new THREE.Color('#ffe08a'), corLongeEles = new THREE.Color('#b06cff');

  function atualizar(dt, t) {
    pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(pv);
    const camPos = camera.position;
    for (const lado of ['nos', 'eles']) for (const k of ['anda', 'luta']) for (const q of tropasMalhas[lado][k]) q.n = 0;
    const nLonge = { nos: 0, eles: 0 };
    let nd = 0, nm = 0, nf = 0;
    const est = sim.estado;
    for (const tp of est.tropas) {
      const p = sim.posTropa(tp), y = altura(p.x, p.z);
      v.set(p.x, y + 0.8, p.z);
      if (!frustum.containsPoint(v)) continue;
      const morta = tp.estado === 'morta', k = morta ? Math.min(1, (est.tempo - tp.morteT) / 1.2) : 0;
      const rumo = tp.estado === 'cerco' && tp.torre ? Math.atan2(tp.torre.pos[0] - p.x, tp.torre.pos[1] - p.z) : Math.atan2(p.dx, p.dz);
      const dist = camPos.distanceTo(v);
      const escalaBase = tp.grande ? 1.35 : 1;
      if (dist < LOD_PERTO) {
        const lutando = tp.estado === 'luta' || tp.estado === 'cerco';
        const lista = tropasMalhas[tp.lado][lutando ? 'luta' : 'anda'];
        const fase = (t * (lutando ? 1.4 : 1.6) + tp.fase) % 1;
        const q = lista[Math.floor(fase * lista.length) % lista.length];
        if (q.n >= MAX) continue;
        o3.position.set(p.x, y - k * 0.9, p.z);
        o3.rotation.set(morta ? k * 1.4 : 0, rumo, 0);
        o3.scale.setScalar(q.escala * escalaBase * (1 - k * 0.3));
        o3.updateMatrix(); q.m.setMatrixAt(q.n, o3.matrix);
        q.m.setColorAt(q.n, tp.lado === 'nos' ? (corTipo[tp.tipo] || cor.set('#ffffff')) : tp.grande ? corEhGrande : corEles);
        q.n++;
      } else {
        const m = longe[tp.lado], i = nLonge[tp.lado]++;
        if (i >= MAX) continue;
        o3.position.set(p.x, y - k, p.z); o3.rotation.set(0, rumo, 0); o3.scale.setScalar(escalaBase * (1 - k * 0.5) * 1.75);
        o3.updateMatrix(); m.setMatrixAt(i, o3.matrix);
        m.setColorAt(i, tp.lado === 'nos' ? (corTipo[tp.tipo] ? cor.copy(corLongeNos).lerp(corTipo[tp.tipo], 0.5) : corLongeNos) : corLongeEles);
      }
      if (!pesado && nd < discos.instanceMatrix.count) { o3.position.set(p.x, y + 0.06, p.z); o3.rotation.set(0, 0, 0); o3.scale.setScalar(1.7 * escalaBase); o3.updateMatrix(); discos.setMatrixAt(nd++, o3.matrix); }
      // de longe, uma mancha na cor do time debaixo de cada tropa: o bloco que marcha e o choque leem no mapa inteiro
      if (camPos.y > 210 && nm < MAX * 2) { o3.position.set(p.x, y + 0.1, p.z); o3.rotation.set(0, 0, 0); o3.scale.setScalar(3.0 * escalaBase * (1 - k)); o3.updateMatrix(); marcas.setMatrixAt(nm, o3.matrix); marcas.setColorAt(nm, tp.lado === 'nos' ? corMarcaNos : corMarcaEles); nm++; }
      // faísca do golpe no choque
      if (tp.estado === 'luta' && !morta && nf < 60 && ((t * 2.2 + tp.fase) % 1) < 0.18) {
        o3.position.set(p.x + Math.sin(rumo) * 0.9, y + 1.15, p.z + Math.cos(rumo) * 0.9); o3.rotation.set(t * 7, t * 5, 0); o3.scale.setScalar(dist < LOD_PERTO ? 0.32 : 0.7); o3.updateMatrix();
        faiscas.setMatrixAt(nf++, o3.matrix);
      }
    }
    for (const lado of ['nos', 'eles']) for (const k of ['anda', 'luta']) for (const q of tropasMalhas[lado][k]) { q.m.count = q.n; q.m.instanceMatrix.needsUpdate = true; if (q.m.instanceColor) q.m.instanceColor.needsUpdate = true; }

    // heróis
    for (const h of est.herois) {
      const x = herois.get(h.id); if (!x) continue;
      const y = altura(h.x, h.z);
      x.c.root.position.set(h.x, y, h.z);
      x.c.root.rotation.y = h.rumo;
      const anim = h.estado === 'andando' ? 'Running_A' : h.estado === 'lutando' ? (h.char === 'mage' ? 'Throw' : 'Chop') : h.estado === 'farmando' ? 'Chopping' : 'Idle_A';
      if (anim !== x.anim) { x.c.play(anim); x.anim = anim; }
      v.set(h.x, y + 1, h.z);
      // de longe o herói vira o boneco simples com o anel: o esqueleto animado (5,6 mil triângulos) só aparece
      // até a mesma distância das tropas assadas (na rodada 2 era pela altura da câmera, e o zoom médio pagava
      // os cinco esqueletos com o herói a 15 pixels)
      const dentro = frustum.containsPoint(v);
      const visivel = dentro && camPos.distanceTo(v) < LOD_PERTO + 15;
      if (!visivel && dentro) {
        const i = nLonge.nos++;
        if (i < MAX) { o3.position.set(h.x, y, h.z); o3.rotation.set(0, h.rumo, 0); o3.scale.setScalar(1.8); o3.updateMatrix(); longe.nos.setMatrixAt(i, o3.matrix); longe.nos.setColorAt(i, cor.set(h.cor)); }
      }
      x.c.root.visible = visivel;
      if (visivel) x.c.update(dt);
      if (visivel && !pesado && nd < discos.instanceMatrix.count) { o3.position.set(h.x, y + 0.07, h.z); o3.rotation.set(0, 0, 0); o3.scale.setScalar(2.1); o3.updateMatrix(); discos.setMatrixAt(nd++, o3.matrix); }
    }
    discos.count = nd; discos.instanceMatrix.needsUpdate = true;
    marcas.count = nm; marcas.instanceMatrix.needsUpdate = true; if (marcas.instanceColor) marcas.instanceColor.needsUpdate = true;
    faiscas.count = nf; faiscas.instanceMatrix.needsUpdate = true;
    for (const lado of ['nos', 'eles']) { longe[lado].count = Math.min(MAX, nLonge[lado]); longe[lado].instanceMatrix.needsUpdate = true; longe[lado].instanceColor.needsUpdate = true; }

    // placas de contagem: aparecem quando a câmera sobe (mapa inteiro), somem de perto
    const alfa = Math.min(1, Math.max(0, (camPos.y - 165) / 50));
    placas.material.uniforms.uAlfa.value = alfa;
    placas.material.uniforms.uTela.value.set(innerWidth, innerHeight);
    placas.material.uniforms.uTam.value = innerWidth < 700 ? 18 : 22;
    let np = 0;
    if (alfa > 0) {
      // blocos: tropas vivas do mesmo lado e da mesma rota, a menos de 4,5 de distância uma da outra na rota
      const grupos = new Map();
      for (const tp of est.tropas) {
        if (tp.estado === 'morta') continue;
        const k = `${tp.lado}${tp.rota}`;
        if (!grupos.has(k)) grupos.set(k, []);
        grupos.get(k).push(tp);
      }
      const aNum = placas.geometry.attributes.aNum, aCor = placas.geometry.attributes.aCor;
      for (const lista of grupos.values()) {
        lista.sort((a, b) => a.s - b.s);
        let ini = 0;
        for (let i = 1; i <= lista.length; i++) {
          if (i < lista.length && lista[i].s - lista[i - 1].s < 4.5) continue;
          const bloco = lista.slice(ini, i); ini = i;
          if (np >= 48) break;
          const tp0 = bloco[0], sm = bloco.reduce((a, b) => a + b.s, 0) / bloco.length;
          // um pouco atrás do bloco (para o lado da própria base): no choque, as duas placas não se cobrem
          const p = naCurva(ROTAS[tp0.rota], sm - tp0.dir * 4.5);
          const y = altura(p.x, p.z) + 3.4;
          v.set(p.x, y, p.z); if (!frustum.containsPoint(v)) continue;
          o3.position.copy(v); o3.rotation.set(0, 0, 0); o3.scale.setScalar(1); o3.updateMatrix();
          placas.setMatrixAt(np, o3.matrix);
          aNum.setX(np, Math.min(16, bloco.length));
          const c = tp0.lado === 'nos' ? corPlacaNos : corPlacaEles; aCor.setXYZ(np, c.r, c.g, c.b);
          np++;
        }
      }
      aNum.needsUpdate = true; aCor.needsUpdate = true;
    }
    placas.count = np; placas.instanceMatrix.needsUpdate = true;

    // disparos: bola de luz em arco da ponta da torre até o alvo
    let ndp = 0;
    for (const d of est.disparos) {
      const torre = torresPorId.get(d.torre), alvo = est.tropas.find((x) => x.id === d.alvo);
      if (!torre || !alvo || ndp >= 40) continue;
      const p = sim.posTropa(alvo), ya = altura(p.x, p.z) + 1, k = Math.min(1, d.t / d.dur);
      o3.position.set(torre.topo.x + (p.x - torre.topo.x) * k, torre.topo.y + (ya - torre.topo.y) * k + Math.sin(k * Math.PI) * 2.2, torre.topo.z + (p.z - torre.topo.z) * k);
      o3.rotation.set(0, 0, 0); o3.scale.setScalar(1); o3.updateMatrix();
      disparosM.setMatrixAt(ndp, o3.matrix); disparosM.setColorAt(ndp, cor.set(d.lado === 'nos' ? '#ffe9a8' : '#d38bff'));
      ndp++;
    }
    disparosM.count = ndp; disparosM.instanceMatrix.needsUpdate = true; disparosM.instanceColor.needsUpdate = true;

    // barras de vida das torres que levaram dano (e dos heróis), viradas para a câmera
    let nb = 0;
    const q = camera.quaternion;
    const longeDemais = camera.position.y > 150; // mapa inteiro: as barras somem
    const barra = (x, y, z, f, c, larg = 3.2) => {
      if (nb >= NB || longeDemais) return;
      v.set(x, y, z); if (!frustum.containsPoint(v)) return;
      const esc = Math.min(1.6, Math.max(1, camPos.distanceTo(v) / 70));
      o3.position.copy(v); o3.quaternion.copy(q); o3.scale.set(larg * esc, 0.38 * esc, 1); o3.updateMatrix(); barraFundo.setMatrixAt(nb, o3.matrix);
      o3.position.copy(v).addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(q), -(1 - f) * larg * esc / 2); o3.scale.set(Math.max(0.001, larg * f) * esc * 0.96, 0.26 * esc, 1); o3.updateMatrix();
      o3.position.addScaledVector(new THREE.Vector3(0, 0, 1).applyQuaternion(q), 0.02);
      o3.updateMatrix(); barraCheia.setMatrixAt(nb, o3.matrix); barraCheia.setColorAt(nb, cor.set(c));
      nb++;
    };
    for (const tr of est.torres) {
      if (tr.caida || tr.vida > 0.995) continue;
      const tt = torresPorId.get(tr.id);
      barra(tt.topo.x, tt.topo.y + 1.6, tt.topo.z, tr.vida, tr.lado === 'nos' ? '#7ee05a' : '#e0475a', 4.2);
    }
    for (const h of est.herois) { const y = altura(h.x, h.z); barra(h.x, y + 2.9, h.z, h.vida, '#7ee05a', 2.2); }
    barraFundo.count = barraCheia.count = nb;
    barraFundo.instanceMatrix.needsUpdate = barraCheia.instanceMatrix.needsUpdate = true; barraCheia.instanceColor.needsUpdate = true;
  }

  return { grupo: g, atualizar, herois };
}
