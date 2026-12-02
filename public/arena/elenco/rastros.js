// Os rastros de luz (rodada 4 do elenco): o herói que tem uma luz própria na identidade visual (o elenco real:
// `aparencia.identidade_visual.luz`, lida em pessoas.js) deixa fitas de luz atrás de si quando anda, e solta riscos
// de luz em alta velocidade quando lança uma habilidade: a luz em longa exposição sobre o fundo escuro. As cores são
// as da identidade (âmbar, dourado…); sem identidade, nada.
//
// Como se desenha: uma geometria só para todas as fitas (uma chamada de desenho), refeita a cada quadro, cada fita
// uma tira virada para a câmera, a cor somada (aditiva) e apagando para o rabo. Nada tapa o herói: as fitas ficam
// atrás do passo e os riscos saem para fora e para cima, e somem em até 0,8 s. Tudo no relógio da tela (o vídeo a
// passo fixo repete igual); nenhum sorteio sem semente.
import * as THREE from 'three';
import { semente, suave } from './comum.js';
import { idsDoLance } from './herois.js';

const PONTOS = 30, VIDA_FITA = 0.62, MAX_VERT = 9000;
// as fitas do passo: no quadril (a larga) e nas duas mãos (as finas), em relação ao herói (altura, lado)
const FITAS = [{ dy: 1.05, lat: 0, w: 0.34 }, { dy: 1.55, lat: 0.62, w: 0.13 }, { dy: 1.55, lat: -0.62, w: 0.13 }];

export async function instalar(arena, pecas) {
  const { cena } = arena, cam = arena.camera.cam;
  const red = arena.reduzido, rnd = semente(97);
  const g = new THREE.Group(); g.name = 'elenco-rastros'; cena.add(g);
  const pos = new Float32Array(MAX_VERT * 3), cor = new Float32Array(MAX_VERT * 3), indice = new Uint32Array(MAX_VERT * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('color', new THREE.BufferAttribute(cor, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setIndex(new THREE.BufferAttribute(indice, 1).setUsage(THREE.DynamicDrawUsage));
  const malha = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  malha.frustumCulled = false; malha.renderOrder = 6; g.add(malha);

  const estado = new Map(); // id → { fitas: [[{x,y,z,t}]], riscos: [{ p, v, hist, t0, dur, cor }] }
  const agora = () => arena.relogio.tela;
  const cores = (H) => (H.identidade?.cores || []).map((c) => new THREE.Color(c));
  const de = (H) => { let e = estado.get(H.id); if (!e) { e = { fitas: FITAS.map(() => []), riscos: [], ultimo: null, faisca: 0 }; estado.set(H.id, e); } return e; };

  // o lance: os riscos de luz saem do herói (8 na habilidade, 16 na suprema; metade com movimento reduzido)
  function lancar(H, forte) {
    const cs = cores(H); if (!cs.length || H.y == null) return;
    const e = de(H), n = (forte ? 16 : 8) / (red ? 2 : 1), t = agora();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd() * 0.4, sobe = (forte ? 7 : 5) + rnd() * 4, rapido = (forte ? 15 : 11) + rnd() * 6;
      e.riscos.push({ p: new THREE.Vector3(H.x + Math.cos(a) * 0.6, H.y + 1.2, H.z + Math.sin(a) * 0.6), v: new THREE.Vector3(Math.cos(a) * rapido, sobe, Math.sin(a) * rapido), curva: (i % 2 ? 1 : -1) * (2.5 + rnd() * 2), hist: [], t0: t, dur: forte ? 0.8 : 0.6, cor: cs[i % cs.length], w: forte ? 0.16 : 0.12 });
    }
    // as partículas (quando a identidade pede): faíscas douradas no lugar do lance
    if (H.identidade?.particulas) pecas.tropas?.soltar?.(H.x, H.y + 1.3, H.z, forte ? 14 : 7, `#${cs[cs.length - 1].getHexString()}`, forte ? 6 : 4.5, 0.12, 0.7);
  }
  const desliga = [];
  desliga.push(arena.aoLance((l) => {
    if (l.tipo !== 'habilidade' && l.tipo !== 'suprema' && l.tipo !== 'trabalho_longo') return;
    for (const id of idsDoLance(l)) { const H = pecas.herois?.herois.get(id); if (H?.identidade) lancar(H, l.tipo === 'suprema'); }
  }));
  desliga.push(arena.aoReinicio(() => estado.clear()));

  const v = new THREE.Vector3(), lado = new THREE.Vector3(), olho = new THREE.Vector3();
  const ct = new THREE.Color();
  function atualizar(dt) {
    const t = agora();
    let nv = 0, ni = 0;
    // uma tira: pontos do mais novo ao mais velho; cada ponto vira dois vértices (largura virada para a câmera)
    const tira = (pts, w, corDe) => {
      if (pts.length < 2) return;
      const base = nv;
      for (let i = 0; i < pts.length && nv + 2 <= MAX_VERT; i++) {
        const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
        v.set(q.x - o.x, q.y - o.y, q.z - o.z); if (v.lengthSq() < 1e-8) v.set(1, 0, 0);
        olho.set(cam.position.x - p.x, cam.position.y - p.y, cam.position.z - p.z);
        lado.crossVectors(v, olho).normalize().multiplyScalar(w * (1 - i / pts.length * 0.6) / 2);
        const c = corDe(i, p);
        pos.set([p.x + lado.x, p.y + lado.y, p.z + lado.z, p.x - lado.x, p.y - lado.y, p.z - lado.z], nv * 3);
        cor.set([c.r, c.g, c.b, c.r, c.g, c.b], nv * 3); nv += 2;
      }
      for (let k = base; k + 3 < nv && ni + 6 <= indice.length; k += 2) { indice.set([k, k + 1, k + 2, k + 1, k + 3, k + 2], ni); ni += 6; }
    };
    for (const H of pecas.herois?.herois.values() || []) {
      if (!H.identidade || H.y == null || !H.corpo?.root.visible) { estado.delete(H.id); continue; }
      const e = de(H), cs = cores(H); if (!cs.length) continue;
      // o passo: um ponto novo por fita quando o herói andou; os velhos vencem em VIDA_FITA
      const andou = e.ultimo ? Math.hypot(H.x - e.ultimo.x, H.z - e.ultimo.z) : 0;
      if (andou > 6) { e.fitas = FITAS.map(() => []); e.ultimo = null; } // um pulo (?t=, a partida que recomeça) não vira fita
      const vida = red ? VIDA_FITA * 0.55 : VIDA_FITA;
      if (!e.ultimo || andou > 0.12) {
        const sn = Math.sin(H.rumo || 0), cs0 = Math.cos(H.rumo || 0);
        FITAS.forEach((F, k) => { const bob = Math.sin(t * 9 + k) * 0.06; e.fitas[k].unshift({ x: H.x + cs0 * F.lat, y: H.y + F.dy + bob, z: H.z - sn * F.lat, t }); if (e.fitas[k].length > PONTOS) e.fitas[k].length = PONTOS; });
        e.ultimo = { x: H.x, z: H.z };
        // as partículas do passo: uma faísca a cada 0,18 s de caminhada
        if (H.identidade.particulas && !red && t - e.faisca > 0.18 && andou > 0.12) { e.faisca = t; pecas.tropas?.soltar?.(H.x, H.y + 1.1, H.z, 1, `#${cs[cs.length - 1].getHexString()}`, 1.2, 0.09, 0.5); }
      }
      FITAS.forEach((F, k) => {
        const pts = e.fitas[k] = e.fitas[k].filter((p) => t - p.t < vida);
        // a ponta presa ao herói (a fita não se descola dele enquanto ele anda)
        tira(pts, F.w, (i, p) => { const f = 1 - Math.min(1, (t - p.t) / vida), m = i / Math.max(1, pts.length - 1); return ct.copy(cs[0]).lerp(cs[cs.length - 1], m).multiplyScalar(0.85 * f * f); });
      });
      // os riscos do lance: um ponto que corre rápido, curva e sobe; a tira é o caminho dele
      for (let i = e.riscos.length - 1; i >= 0; i--) {
        const r = e.riscos[i], k = (t - r.t0) / r.dur;
        if (k >= 1) { e.riscos.splice(i, 1); continue; }
        const passo = Math.min(dt, 1 / 20);
        r.v.applyAxisAngle(THREE.Object3D.DEFAULT_UP, r.curva * passo); r.v.y -= 9 * passo; r.p.addScaledVector(r.v, passo);
        r.hist.unshift({ x: r.p.x, y: r.p.y, z: r.p.z, t }); if (r.hist.length > 16) r.hist.length = 16;
        const brilho = 0.9 * suave(0, 0.08, k) * (1 - k);
        tira(r.hist, r.w, (j) => ct.copy(r.cor).multiplyScalar(brilho * (1 - j / r.hist.length)));
      }
    }
    geo.setDrawRange(0, ni);
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.index.needsUpdate = true;
    malha.visible = ni > 0;
  }
  desliga.push(arena.aoQuadro(atualizar));
  return { lancar, descartar() { for (const d of desliga) d(); cena.remove(g); } };
}
