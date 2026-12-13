// Câmera de espectador: perspectiva inclinada olhando para o norte, como no gênero.
// Arrastar move o mapa (o ponto agarrado fica sob o dedo), a roda e a pinça aproximam em direção ao
// cursor, e o alvo nunca sai do mapa. "zoom 1" é o mapa inteiro na tela; ?cam=x,z,zoom posiciona para a foto.
//
// Celular em pé (rodada 3): o quadrado do mapa olhado do sul, numa tela estreita, ocupava só 45% da altura
// (o resto era moldura). Em pé a câmera gira 45° e olha da nossa base para a base deles: o mapa vira um
// losango com a nossa base embaixo, a deles em cima e o rio atravessando a tela; o losango ocupa a altura e as
// duas pontas de lado (as curvas das rotas de cima e de baixo) passam um pouco da borda, com todas as torres
// dentro. O minimapa cai no canto vazio de baixo, ao lado da ponta da nossa base.
import * as THREE from 'three';
import { R, TORRES, FONTE } from './planta.js';

// ângulo acima do horizonte; no celular em pé a câmera fica mais de cima, para o mapa ocupar mais da altura
const INCLINA_DEITADO = THREE.MathUtils.degToRad(56), INCLINA_EM_PE = THREE.MathUtils.degToRad(64);
let INCLINA = INCLINA_DEITADO;
// giro em torno do eixo vertical: 0 = olhando para o norte; -45° = olhando da nossa base (sudoeste) para a deles
let GIRO = 0, emPe = false;
const FOV = 32;

export function criarCamera(canvas) {
  const cam = new THREE.PerspectiveCamera(FOV, 1, 1, 3000);
  const alvo = new THREE.Vector3(0, 0, 0), alvoSuave = alvo.clone();
  let dist = 300, distSuave = 300, distMax = 300, centro = 0;
  const distMin = 16;
  const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1);
  const ray = new THREE.Raycaster();
  const margens = { esq: 0, topo: 0 };
  // o último gesto de quem assiste (o diretor do elenco devolve o controle por 20 s) e a suavidade do movimento
  let ultimoGesto = -1e9, suavidade = 9;
  const gesto = () => { ultimoGesto = performance.now(); suavidade = 9; };
  // o plano de cinema do episódio (elenco/episodio.js): inclinação própria (radianos acima do horizonte), a altura
  // do ponto olhado (o rosto de quem está no alto do Mirante) e uma distância mínima menor que a do jogo, para o
  // plano fechado. null (sempre fora do episódio): a câmera do jogo, como sempre foi.
  let cinema = null;

  // para onde a câmera recua no chão (de costas para onde olha): (sen giro, cos giro); 0 = para o sul
  const recuo = () => [Math.sin(GIRO), Math.cos(GIRO)];
  function posicionar(a, d) {
    const incl = cinema?.inclina ?? INCLINA;
    const [rx, rz] = recuo(), h = Math.cos(incl) * d;
    cam.position.set(a.x + rx * h, a.y + Math.sin(incl) * d, a.z + rz * h);
    cam.lookAt(a);
    cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  }
  /** Distância em que o mapa inteiro cabe na tela (com folga para a barra do topo e o minimapa). */
  function ajustarEnquadramento() {
    const [rx, rz] = recuo();
    // deitado: os quatro cantos do mapa. Em pé: as duas pontas (as fontes, embaixo e em cima) e todas as torres;
    // as pontas de lado do losango podem passar da borda da tela
    const pontos = emPe
      ? [[-R - 4, R + 4], [R + 4, -R - 4], ...TORRES.map((t) => t.pos), ...Object.values(FONTE)].map(([x, z]) => new THREE.Vector3(x, 0, z))
      : [[-R - 6, -R - 6], [R + 6, -R - 6], [R + 6, R + 6], [-R - 6, R + 6]].map(([x, z]) => new THREE.Vector3(x, 0, z));
    const W = () => canvas.clientWidth || innerWidth, H = () => canvas.clientHeight || innerHeight;
    const cabe = (d, c) => {
      posicionar(new THREE.Vector3(rx * c, 0, rz * c), d);
      let ok = true, topo = -2, base = 2;
      // a metade de baixo não pode ficar sob o minimapa; o topo não pode ficar sob o placar
      const esq = -1 + 2 * (margens.esq + 8) / W(), top = 1 - 2 * (margens.topo + 4) / H(), miniTopo = -1 + 2 * ((margens.base || H() * 0.375) + 8) / H();
      // torres em pé ganham folga de lado (a torre tem largura e a barra de vida)
      const lado = emPe ? 0.93 : 0.98;
      for (const c0 of pontos) {
        const p = c0.clone().project(cam);
        // o minimapa só atrapalha o canto que cai na altura dele (em pé, o canto de baixo do losango é vazio)
        const limEsq = !emPe && p.y < miniTopo ? esq : -lado;
        if (p.x > lado || p.x < limEsq || p.y > top || p.y < -0.98) ok = false;
        topo = Math.max(topo, p.y); base = Math.min(base, p.y);
      }
      return { ok, topo, base };
    };
    let c = 0;
    for (let it = 0; it < 6; it++) {
      let lo = 50, hi = 2000;
      for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (cabe(m, c).ok) hi = m; else lo = m; }
      const r = cabe(hi, c);
      c -= ((r.topo + r.base) / 2 - (1 - 2 * (margens.topo + 4) / H() - 0.98) / 2) * 60; // equilibra a sobra de cima e de baixo
      distMax = hi;
    }
    centro = c;
  }
  function redimensionar(w, h) {
    cam.aspect = w / h;
    emPe = w / h < 0.8;
    INCLINA = emPe ? INCLINA_EM_PE : INCLINA_DEITADO;
    GIRO = emPe ? -Math.PI / 4 : 0;
    cam.updateProjectionMatrix(); ajustarEnquadramento(); limitar();
  }

  function limitar(folga = 0) {
    dist = Math.max(cinema?.distMin ?? distMin, Math.min(distMax, dist));
    // de longe o alvo volta ao centro; de perto pode ir até a borda
    // (folga: só o pedido explícito do diretor, para um lugar da base que fica na beira do mapa, como a Mesa de Mapas;
    // o arrasto, a roda e as setas de quem assiste continuam no limite de sempre)
    const z = Math.max(0, (dist - distMin) / (distMax - distMin)), lim = R * (1 - z) + 0.001 + Math.max(0, folga) * (1 - z);
    const [rx, rz] = recuo(), cx = rx * centro * z, cz = rz * centro * z;
    alvo.x = Math.max(-lim + cx, Math.min(lim + cx, alvo.x));
    alvo.z = Math.max(-lim + cz, Math.min(lim + cz, alvo.z));
  }
  function noChao(cx, cy, y = 1) {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), cam);
    plano.constant = -y;
    return ray.ray.intersectPlane(plano, new THREE.Vector3());
  }

  // ---------- entrada ----------
  const toques = new Map();
  let arrasto = null, pinca = null;
  canvas.addEventListener('pointerdown', (e) => {
    gesto();
    canvas.setPointerCapture(e.pointerId);
    toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (toques.size === 1) { posicionar(alvoSuave, distSuave); arrasto = { p: noChao(e.clientX, e.clientY), alvo: alvo.clone() }; }
    if (toques.size === 2) { const [a, b] = [...toques.values()]; pinca = { d: Math.hypot(a.x - b.x, a.y - b.y), dist }; arrasto = null; }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!toques.has(e.pointerId)) return;
    toques.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinca && toques.size === 2) { const [a, b] = [...toques.values()]; dist = pinca.dist * pinca.d / Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)); limitar(); return; }
    if (arrasto && arrasto.p) {
      // o ponto agarrado acompanha o cursor (calculado com a câmera de quando o arrasto começou)
      posicionar(arrasto.alvo, dist);
      const q = noChao(e.clientX, e.clientY);
      posicionar(alvoSuave, distSuave);
      if (q) { alvo.copy(arrasto.alvo).sub(q.sub(arrasto.p)); alvo.y = 0; limitar(); }
    }
  });
  const soltar = (e) => { toques.delete(e.pointerId); if (toques.size < 2) pinca = null; if (!toques.size) arrasto = null; };
  canvas.addEventListener('pointerup', soltar); canvas.addEventListener('pointercancel', soltar);
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault(); gesto();
    const f = Math.exp(e.deltaY * 0.0012), p = noChao(e.clientX, e.clientY);
    const antes = dist; dist *= f; limitar();
    if (p && dist < antes) alvo.lerp(new THREE.Vector3(p.x, 0, p.z), 1 - dist / antes);
    limitar();
  }, { passive: false });
  const teclas = new Set();
  addEventListener('keydown', (e) => { teclas.add(e.key.toLowerCase()); gesto(); });
  addEventListener('keyup', (e) => teclas.delete(e.key.toLowerCase()));

  return {
    cam,
    redimensionar,
    /** Espaço que o placar (topo) e o minimapa (canto de baixo) ocupam, em pixels. */
    margens(m) { Object.assign(margens, m); },
    get zoom() { return distMax / dist; },
    get distMax() { return distMax; },
    get distancia() { return distSuave; },
    get alvo() { return alvoSuave; },
    /** Giro da vista em torno do eixo vertical (0 deitado; -45° no celular em pé): o minimapa gira junto. */
    get giro() { return GIRO; },
    /** Quando foi o último gesto de quem assiste (performance.now). */
    get ultimoGesto() { return ultimoGesto; },
    /** Rapidez com que a câmera chega ao alvo (9: quase na hora; o diretor usa ~2 para um movimento de transmissão). */
    set suavidade(v) { suavidade = v; },
    get suavidade() { return suavidade; },
    /** O plano de cinema do episódio: { inclina (rad), y (altura do ponto olhado), distMin } ou null (o jogo). */
    set cinema(v) { cinema = v || null; },
    get cinema() { return cinema; },
    /** Vai para um ponto (minimapa, foto). zoom opcional: 1 = mapa inteiro. folga: unidades a mais além do limite (o
     * diretor, para um lugar da beira do mapa). */
    irPara(x, z, zoom, imediato = false, folga = 0) {
      alvo.set(x, 0, z);
      if (zoom) dist = distMax / zoom;
      // limitar() puxa o alvo para o centro quando a câmera se afasta; para um pedido explícito,
      // primeiro a distância, depois o alvo pedido de novo
      limitar(folga); alvo.set(x, 0, z); limitar(folga);
      if (imediato) { alvoSuave.copy(alvo); distSuave = dist; }
    },
    atualizar(dt, altura) {
      // as setas andam na direção da tela (em pé a câmera está girada)
      const pan = dist * 0.9 * dt, [rx, rz] = recuo();
      const dir = (fx, fz) => { alvo.x += (fx * rz + fz * rx) * pan; alvo.z += (-fx * rx + fz * rz) * pan; };
      if (teclas.has('arrowleft') || teclas.has('a')) dir(-1, 0);
      if (teclas.has('arrowright') || teclas.has('d')) dir(1, 0);
      if (teclas.has('arrowup') || teclas.has('w')) dir(0, -1);
      if (teclas.has('arrowdown') || teclas.has('s')) dir(0, 1);
      if (teclas.size) limitar();
      const k = 1 - Math.exp(-dt * suavidade);
      alvoSuave.lerp(alvo, k); distSuave += (dist - distSuave) * k;
      // de perto, o alvo acompanha a altura do chão (subir na base não enfia a câmera no barranco)
      const perto = 1 - Math.max(0, Math.min(1, (distSuave - distMin) / 120));
      const a = alvoSuave.clone(); a.y = cinema?.y != null ? cinema.y : altura ? altura(a.x, a.z) * perto : 0;
      posicionar(a, distSuave);
    },
    /** Os quatro cantos da tela projetados no chão (para o retângulo do minimapa). */
    cantosNoChao() {
      const out = [];
      for (const [nx, ny] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
        ray.setFromCamera(new THREE.Vector2(nx, ny), cam); plano.constant = 0;
        const p = ray.ray.intersectPlane(plano, new THREE.Vector3());
        out.push(p ? [p.x, p.z] : null);
      }
      return out;
    },
  };
}
