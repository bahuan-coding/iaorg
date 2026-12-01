// O diretor de câmera (transmissão): a página abre na vista de luta (o herói com 4% ou mais da altura da tela) e
// a câmera vai sozinha ao lance mais importante, fica de 4 a 8 s e volta a acompanhar a luta. Prioridade:
// Núcleo (5) > torre que cai e Guardião (4) > suprema (3) > choque de ondas (2) > mensageiro (1) > acompanhar
// o herói que luta. Um lance mais importante corta o menos importante; um igual ou menor espera o atual acabar
// (no mínimo 4 s). Qualquer gesto de quem assiste (arrastar, rolar, tecla, minimapa) devolve o controle por 20 s.
// Com ?cam= (foto), o diretor não mexe.
import { TORRES, COVAS } from '../planta.js';

// (rodada 2: o dono não lia a luta a 4,0; o choque fecha a 6,2 e o acompanhar a 5,0)
// (rodada 3: o acompanhar fecha a 7: a tropa lê de perto, com a barra de vida curta)
const ZOOM_LUTA = 7.0, ZOOM_CHOQUE = 8.5, DEVOLVE = 20_000;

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
      // quem a câmera acompanha correndo (o mensageiro): o foco é a posição dele, sem média
      if (p === foco.prio && e.seguir) { foco.x = e.x; foco.z = e.z; foco.ate = Math.max(foco.ate, t + (e.dur ?? 4)); foco.seguir = true; return; }
      if (p === foco.prio && segurou < 4) { foco.ate = Math.max(foco.ate, t + Math.min(8, Math.max(4, e.dur ?? 5))); foco.x += (e.x - foco.x) * 0.5; foco.z += (e.z - foco.z) * 0.5; return; }
    }
    // rodada 2: um lance grande longe da câmera é um corte seco (como a transmissão faz), não uma viagem de 2 s
    // pelo mapa que chega depois do lance
    const longe = Math.hypot(e.x - cam.alvo.x, e.z - cam.alvo.z) > 30;
    foco = { x: e.x, z: e.z, zoom: e.zoom ?? (p >= 5 ? 2.3 : p >= 4 ? 2.9 : p >= 3 ? 2.7 : ZOOM_LUTA), prio: p, desde: t, ate: t + Math.min(8, Math.max(4, e.dur ?? 5)), corte: p >= 3 && longe && !arena.reduzido };
  }
  arena.elencoEvento = propor;
  const desliga = [];
  // rodada 2: a câmera chega à torre 1,2 s antes de ela cair (o motor avisa: aoPreQueda), para a queda ser um
  // lance visto do começo, e fica até a onda passar por cima do entulho
  desliga.push((arena.aoPreQueda || arena.aoQueda)((q) => {
    if (q.tipo === 'torre') { const T = TORRES.find((x) => x.id === q.id); if (T) propor({ x: T.pos[0], z: T.pos[1] + 1, prioridade: 4, dur: 6.5, zoom: 5.6 }); }
  }));
  desliga.push(arena.aoLance((l) => {
    if (l.tipo === 'guardiao_surge' || l.tipo === 'guardiao_vencido') { const C = COVAS.find((k) => k.lado === l.cova); if (C) propor({ x: C.pos[0] + 1.6, z: C.pos[1] - 0.8, prioridade: 4.5, dur: l.tipo === 'guardiao_surge' ? 6 : 5, zoom: 5.8 }); } // (rodada 3: o Guardião no centro do quadro, os heróis em leque abaixo à direita; o pavilhão rebaixado)
  }));
  // o choque de ondas: quando uma onda nossa encontra as adversárias (o estado vira 'choque')
  const emChoque = new Set();
  desliga.push(arena.aoQuadro(() => {
    const t = agora();
    for (const b of pecas.tropas?.blocos() || []) {
      if (b.lado !== 'nos' || b.cerco) continue;
      const k = `${b.rota}`;
      if (b.estado === 'choque' && !emChoque.has(k)) { emChoque.add(k); propor({ x: b.x, z: b.z, prioridade: 2, dur: 7, zoom: ZOOM_CHOQUE }); }
      if (b.estado !== 'choque') emChoque.delete(k);
    }
    if (performance.now() - cam.ultimoGesto < DEVOLVE) { foco = null; return; }
    cam.suavidade = foco?.seguir ? 5 : 1.7;
    if (foco && t < foco.ate) { cam.irPara(foco.x, foco.z, foco.zoom, !!foco.corte); foco.corte = false; return; }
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
