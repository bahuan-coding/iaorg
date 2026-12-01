// O diretor de câmera (transmissão): a página abre na vista de luta (o herói com 4% ou mais da altura da tela) e
// a câmera vai sozinha ao lance mais importante, fica de 4 a 8 s e volta a acompanhar a luta. Prioridade:
// Núcleo (5) > torre que cai e Guardião (4) > suprema (3) > choque de ondas (2) > mensageiro (1) > acompanhar
// o herói que luta. Um lance mais importante corta o menos importante; um igual ou menor espera o atual acabar
// (no mínimo 4 s). Qualquer gesto de quem assiste (arrastar, rolar, tecla, minimapa) devolve o controle por 20 s.
// Com ?cam= (foto), o diretor não mexe.
import { TORRES, COVAS } from '../planta.js';

const ZOOM_LUTA = 4.0, DEVOLVE = 20_000;

export async function instalar(arena, pecas) {
  const cam = arena.camera;
  if (arena.camFixa) return { descartar() {} };
  let foco = null, seguindo = null, trocaSeguir = 0;
  const agora = () => arena.relogio.tela;
  function propor(e) {
    const p = e.prioridade ?? 1, t = agora();
    if (foco && t < foco.ate) {
      const segurou = t - foco.desde;
      if (p < foco.prio) return;
      // o mesmo tipo de lance em seguida (as torres que caem uma depois da outra): a câmera fica e acompanha
      if (p === foco.prio && segurou < 4) { foco.ate = Math.max(foco.ate, t + Math.min(8, Math.max(4, e.dur ?? 5))); foco.x += (e.x - foco.x) * 0.5; foco.z += (e.z - foco.z) * 0.5; return; }
    }
    foco = { x: e.x, z: e.z, zoom: e.zoom ?? (p >= 5 ? 2.3 : p >= 4 ? 2.9 : p >= 3 ? 2.7 : ZOOM_LUTA), prio: p, desde: t, ate: t + Math.min(8, Math.max(4, e.dur ?? 5)) };
  }
  arena.elencoEvento = propor;
  const desliga = [];
  desliga.push(arena.aoQueda((q) => {
    if (q.tipo === 'torre') { const T = TORRES.find((x) => x.id === q.id); if (T) propor({ x: T.pos[0], z: T.pos[1], prioridade: 4, dur: 5 }); }
  }));
  desliga.push(arena.aoLance((l) => {
    if (l.tipo === 'guardiao_surge' || l.tipo === 'guardiao_vencido') { const C = COVAS.find((k) => k.lado === l.cova); if (C) propor({ x: C.pos[0], z: C.pos[1], prioridade: 4, dur: l.tipo === 'guardiao_surge' ? 6 : 5 }); }
  }));
  // o choque de ondas: quando uma onda nossa encontra as adversárias (o estado vira 'choque')
  const emChoque = new Set();
  desliga.push(arena.aoQuadro(() => {
    const t = agora();
    for (const b of pecas.tropas?.blocos() || []) {
      if (b.lado !== 'nos' || b.cerco) continue;
      const k = `${b.rota}`;
      if (b.estado === 'choque' && !emChoque.has(k)) { emChoque.add(k); propor({ x: b.x, z: b.z, prioridade: 2, dur: 4.5 }); }
      if (b.estado !== 'choque') emChoque.delete(k);
    }
    if (performance.now() - cam.ultimoGesto < DEVOLVE) { foco = null; return; }
    cam.suavidade = 1.7;
    if (foco && t < foco.ate) { cam.irPara(foco.x, foco.z, foco.zoom); return; }
    foco = null;
    // acompanhar: o herói que luta (ou o que está na frente da rota), trocando no máximo a cada 8 s
    const hs = [...(pecas.herois?.herois.values() || [])].filter((H) => H.y != null && H.alfa > 0.5);
    if (!hs.length) { const b = (pecas.tropas?.blocos() || [])[0]; if (b) cam.irPara(b.x, b.z, ZOOM_LUTA); return; }
    const atual = hs.find((H) => H.id === seguindo);
    if (!atual || (t > trocaSeguir && !atual.brigando)) {
      const melhor = hs.find((H) => H.brigando) || hs.find((H) => H.estado === 'trabalha') || hs[0];
      if (melhor.id !== seguindo) { seguindo = melhor.id; trocaSeguir = t + 8; }
    }
    const H = hs.find((x) => x.id === seguindo) || hs[0];
    cam.irPara(H.x, H.z + 3, ZOOM_LUTA);
  }));
  desliga.push(arena.aoReinicio(() => { foco = null; }));
  return { get foco() { return foco; }, descartar() { for (const d of desliga) d(); arena.elencoEvento = null; } };
}
