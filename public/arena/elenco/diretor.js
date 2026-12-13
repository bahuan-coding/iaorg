// O diretor de câmera (transmissão): a página abre na vista de luta (o herói com 4% ou mais da altura da tela) e
// a câmera vai sozinha ao lance mais importante, fica de 4 a 8 s e volta a acompanhar a luta. Prioridade:
// Núcleo (5) > torre que cai e Guardião (4) > suprema (3) > choque de ondas (2) > mensageiro (1) > acompanhar
// o herói que luta. Um lance mais importante corta o menos importante; um igual ou menor espera o atual acabar
// (no mínimo 4 s). Qualquer gesto de quem assiste (arrastar, rolar, tecla, minimapa) devolve o controle por 20 s.
// Com ?cam= (foto), o diretor não mexe.
// Rodada 4: quem assiste pode mandar acompanhar um herói (o botão da ficha: `seguir(id)`); a câmera fica nele até
// um gesto no mapa ou até ele sair. No acompanhar automático, a pessoa do elenco real vem antes do agente; a
// entrada dela e cada habilidade dela chamam a câmera (prioridade 2,5: abaixo da suprema, acima do choque).
// `seguindo` diz quem a câmera acompanha agora (a ficha curta aparece para ele).
import { TORRES, COVAS } from '../planta.js';

// (rodada 2: o dono não lia a luta a 4,0; o choque fecha a 6,2 e o acompanhar a 5,0)
// (rodada 3: o acompanhar fecha a 7: a tropa lê de perto, com a barra de vida curta)
const ZOOM_LUTA = 7.0, ZOOM_CHOQUE = 8.5, ZOOM_HEROI = 9.5, DEVOLVE = 20_000;

export async function instalar(arena, pecas) {
  const cam = arena.camera;
  // (o episódio do roteiro: a câmera é de episodio.js, plano a plano)
  if (arena.camFixa || arena.episodio) return { descartar() {} };
  let foco = null, seguindo = null, trocaSeguir = 0, fixo = null, fixoDesde = 0, acompanha = null;
  const pessoa = (H) => arena.nossa?.herois?.[H.id]?.tipo === 'pessoa';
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
    foco = { x: e.x, z: e.z, zoom: e.zoom ?? (p >= 5 ? 2.3 : p >= 4 ? 2.9 : p >= 3 ? 2.7 : ZOOM_LUTA), prio: p, desde: t, ate: t + Math.min(8, Math.max(4, e.dur ?? 5)), corte: (!!e.corte || (p >= 3 && longe)) && !arena.reduzido, heroi: e.heroi ?? null, folga: e.folga ?? 0 }; // (e.corte: o plano novo de uma cena do laboratório corta seco; e.folga: o lugar da beira do mapa, camera.js)
  }
  arena.elencoEvento = propor;
  const desliga = [];
  // rodada 2: a câmera chega à torre 1,2 s antes de ela cair (o motor avisa: aoPreQueda), para a queda ser um
  // lance visto do começo, e fica até a onda passar por cima do entulho
  desliga.push((arena.aoPreQueda || arena.aoQueda)((q) => {
    if (q.tipo === 'torre') { const T = TORRES.find((x) => x.id === q.id); if (T) propor({ x: T.pos[0], z: T.pos[1] + 1, prioridade: 4, dur: 6.5, zoom: 5.6 }); }
  }));
  desliga.push(arena.aoLance((l) => {
    // (ações, rodada 2: no episódio o colosso não sobe e o incidente é o Apagão na Fonte, que pede a câmera dele em
    // acoes2.js; com o pedido da cova, de prioridade maior, a câmera ia ao rio vazio enquanto a base apagava)
    if ((l.tipo === 'guardiao_surge' || l.tipo === 'guardiao_vencido') && pecas.acoes?.episodio) return;
    if (l.tipo === 'guardiao_surge' || l.tipo === 'guardiao_vencido') { const C = COVAS.find((k) => k.lado === l.cova); if (C) propor({ x: C.pos[0] + 1.6, z: C.pos[1] - 0.8, prioridade: 4.5, dur: l.tipo === 'guardiao_surge' ? 6 : 5, zoom: 5.8 }); } // (rodada 3: o Guardião no centro do quadro, os heróis em leque abaixo à direita; o pavilhão rebaixado)
  }));
  // a pessoa do elenco real: a entrada e as habilidades dela chamam a câmera para perto (o rosto e o nome se leem)
  // (o corpo de quem acabou de entrar ainda está sendo montado quando o lance chega: o pedido espera até 3 s)
  let pendente = null;
  const chamarPessoa = (id) => {
    const H = pecas.herois?.herois.get(id);
    if (!H || H.y == null) return false;
    if (pessoa(H)) propor({ x: H.x, z: H.z + 2, prioridade: 2.5, dur: 5, zoom: ZOOM_HEROI, heroi: H.id });
    return true;
  };
  desliga.push(arena.aoLance((l) => {
    if (!arena.nossa || (l.tipo !== 'heroi_entra' && l.tipo !== 'habilidade') || arena.nossa.herois?.[l.heroi]?.tipo !== 'pessoa') return;
    if (!chamarPessoa(l.heroi)) pendente = { id: l.heroi, ate: agora() + 3 };
  }));
  desliga.push(arena.aoQuadro(() => { if (pendente && (chamarPessoa(pendente.id) || agora() > pendente.ate)) pendente = null; }));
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
    // acompanhar a pedido (a ficha): a câmera fica no herói; um gesto no mapa ou a saída dele devolve o controle
    if (fixo != null) {
      const F = pecas.herois?.herois.get(fixo);
      if (!F || F.y == null || cam.ultimoGesto > fixoDesde) fixo = null;
      else { foco = null; acompanha = fixo; cam.suavidade = 4; cam.irPara(F.x, F.z + 2, ZOOM_HEROI); return; }
    }
    if (performance.now() - cam.ultimoGesto < DEVOLVE) { foco = null; acompanha = null; return; }
    cam.suavidade = foco?.seguir ? 5 : 1.7;
    if (foco && t < foco.ate) {
      // o foco num herói (a entrada, a habilidade) anda com ele
      const Hf = foco.heroi != null ? pecas.herois?.herois.get(foco.heroi) : null;
      if (Hf && Hf.y != null) { foco.x = Hf.x; foco.z = Hf.z + 2; }
      acompanha = Hf ? Hf.id : null;
      cam.irPara(foco.x, foco.z, foco.zoom, !!foco.corte, foco.folga); foco.corte = false; return;
    }
    foco = null;
    // acompanhar: o herói que luta (ou o que está na frente da rota), trocando no máximo a cada 8 s
    const hs = [...(pecas.herois?.herois.values() || [])].filter((H) => H.y != null && H.alfa > 0.5);
    if (!hs.length) { acompanha = null; const b = (pecas.tropas?.blocos() || [])[0]; if (b) cam.irPara(b.x, b.z, ZOOM_LUTA); return; }
    const atual = hs.find((H) => H.id === seguindo);
    if (!atual || (t > trocaSeguir && !atual.brigando)) {
      const melhor = hs.find((H) => H.brigando) || hs.find((H) => H.estado === 'trabalha' && pessoa(H)) || hs.find((H) => H.estado === 'trabalha') || hs[0];
      if (melhor.id !== seguindo) { seguindo = melhor.id; trocaSeguir = t + 8; }
    }
    const H = hs.find((x) => x.id === seguindo) || hs[0];
    acompanha = H.id;
    cam.irPara(H.x, H.z + 3, ZOOM_LUTA);
  }));
  desliga.push(arena.aoReinicio(() => { foco = null; fixo = null; acompanha = null; }));
  return {
    get foco() { return foco; },
    /** Quem a câmera acompanha agora (id do herói), ou null quando ela está noutro lance ou com quem assiste. */
    get seguindo() { return acompanha; },
    /** Quem assiste mandou acompanhar (id), ou null. */
    get fixo() { return fixo; },
    seguir(id) { fixo = id ?? null; fixoDesde = performance.now(); },
    descartar() { for (const d of desliga) d(); arena.elencoEvento = null; } };
}
