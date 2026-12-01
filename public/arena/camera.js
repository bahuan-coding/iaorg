// Câmera de espectador: perspectiva inclinada olhando para o norte, como no gênero.
// Arrastar move o mapa (o ponto agarrado fica sob o dedo), a roda e a pinça aproximam em direção ao
// cursor, e o alvo nunca sai do mapa. "zoom 1" é o mapa inteiro na tela; ?cam=x,z,zoom posiciona para a foto.
import * as THREE from 'three';
import { R } from './planta.js';

// ângulo acima do horizonte; no celular em pé a câmera fica mais de cima, para o mapa ocupar mais da altura
const INCLINA_DEITADO = THREE.MathUtils.degToRad(56), INCLINA_EM_PE = THREE.MathUtils.degToRad(68);
let INCLINA = INCLINA_DEITADO;
const FOV = 32;

export function criarCamera(canvas) {
  const cam = new THREE.PerspectiveCamera(FOV, 1, 1, 3000);
  const alvo = new THREE.Vector3(0, 0, 0), alvoSuave = alvo.clone();
  let dist = 300, distSuave = 300, distMax = 300, centroZ = 0;
  const distMin = 16;
  const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1);
  const ray = new THREE.Raycaster();
  const margens = { esq: 0, topo: 0 };

  function posicionar(a, d) {
    cam.position.set(a.x, a.y + Math.sin(INCLINA) * d, a.z + Math.cos(INCLINA) * d);
    cam.lookAt(a);
    cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  }
  /** Distância em que o mapa inteiro cabe na tela (com folga para a barra do topo e o minimapa). */
  function ajustarEnquadramento() {
    const cantos = [[-R - 6, -R - 6], [R + 6, -R - 6], [R + 6, R + 6], [-R - 6, R + 6]].map(([x, z]) => new THREE.Vector3(x, 0, z));
    const cabe = (d, cz) => {
      posicionar(new THREE.Vector3(0, 0, cz), d);
      let ok = true, topo = -2, base = 2;
      // a metade de baixo não pode ficar sob o minimapa; o topo não pode ficar sob o placar
      const W = canvas.clientWidth || innerWidth, H = canvas.clientHeight || innerHeight;
      // o minimapa só atrapalha o canto que cai na altura dele (no celular em pé o mapa fica acima do minimapa)
      const esq = -1 + 2 * (margens.esq + 8) / W, top = 1 - 2 * (margens.topo + 4) / H, miniTopo = -1 + 2 * ((margens.base || H * 0.375) + 8) / H;
      for (const c of cantos) { const p = c.clone().project(cam); if (p.x > 0.98 || p.x < (p.y < miniTopo ? esq : -0.98) || p.y > top || p.y < -0.98) ok = false; topo = Math.max(topo, p.y); base = Math.min(base, p.y); }
      return { ok, topo, base };
    };
    let cz = 0;
    for (let it = 0; it < 6; it++) {
      let lo = 50, hi = 2000;
      for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (cabe(m, cz).ok) hi = m; else lo = m; }
      const r = cabe(hi, cz);
      cz -= ((r.topo + r.base) / 2 - (1 - 2 * (margens.topo + 4) / (canvas.clientHeight || innerHeight) - 0.98) / 2) * 60; // equilibra a sobra de cima e de baixo
      distMax = hi;
    }
    centroZ = cz;
  }
  function redimensionar(w, h) { cam.aspect = w / h; INCLINA = w / h < 0.8 ? INCLINA_EM_PE : INCLINA_DEITADO; cam.updateProjectionMatrix(); ajustarEnquadramento(); limitar(); }

  function limitar() {
    dist = Math.max(distMin, Math.min(distMax, dist));
    // de longe o alvo volta ao centro; de perto pode ir até a borda
    const z = (dist - distMin) / (distMax - distMin), lim = R * (1 - z) + 0.001;
    alvo.x = Math.max(-lim, Math.min(lim, alvo.x));
    alvo.z = Math.max(-lim + centroZ * z, Math.min(lim + centroZ * z, alvo.z));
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
    e.preventDefault();
    const f = Math.exp(e.deltaY * 0.0012), p = noChao(e.clientX, e.clientY);
    const antes = dist; dist *= f; limitar();
    if (p && dist < antes) alvo.lerp(new THREE.Vector3(p.x, 0, p.z), 1 - dist / antes);
    limitar();
  }, { passive: false });
  const teclas = new Set();
  addEventListener('keydown', (e) => teclas.add(e.key.toLowerCase()));
  addEventListener('keyup', (e) => teclas.delete(e.key.toLowerCase()));

  return {
    cam,
    redimensionar,
    /** Espaço que o placar (topo) e o minimapa (canto de baixo) ocupam, em pixels. */
    margens(m) { Object.assign(margens, m); },
    get zoom() { return distMax / dist; },
    get distancia() { return distSuave; },
    get alvo() { return alvoSuave; },
    /** Vai para um ponto (minimapa, foto). zoom opcional: 1 = mapa inteiro. */
    irPara(x, z, zoom, imediato = false) {
      alvo.set(x, 0, z);
      if (zoom) dist = distMax / zoom;
      // limitar() puxa o alvo para o centro quando a câmera se afasta; para um pedido explícito,
      // primeiro a distância, depois o alvo pedido de novo
      limitar(); alvo.set(x, 0, z); limitar();
      if (imediato) { alvoSuave.copy(alvo); distSuave = dist; }
    },
    atualizar(dt, altura) {
      const pan = dist * 0.9 * dt;
      if (teclas.has('arrowleft') || teclas.has('a')) alvo.x -= pan;
      if (teclas.has('arrowright') || teclas.has('d')) alvo.x += pan;
      if (teclas.has('arrowup') || teclas.has('w')) alvo.z -= pan;
      if (teclas.has('arrowdown') || teclas.has('s')) alvo.z += pan;
      if (teclas.size) limitar();
      const k = 1 - Math.exp(-dt * 9);
      alvoSuave.lerp(alvo, k); distSuave += (dist - distSuave) * k;
      // de perto, o alvo acompanha a altura do chão (subir na base não enfia a câmera no barranco)
      const perto = 1 - Math.min(1, (distSuave - distMin) / 120);
      const a = alvoSuave.clone(); a.y = altura ? altura(a.x, a.z) * perto : 0;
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
