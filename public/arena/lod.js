// Nível de detalhe por distância da câmera, para o mapa inteiro caber no orçamento do modo leve com folga.
//
// Por que existe: de longe (mapa inteiro na tela) uma árvore tem 12 a 20 pixels de altura e uma caixa no chão,
// dois. Desenhar a árvore com 250 triângulos ou a caixa com 130 é trabalho que ninguém vê. Então:
//   - a vegetação tem duas versões: "perto" (o modelo inteiro, em blocos do mapa para a câmera próxima só
//     desenhar os blocos que vê) e "longe" (uma silhueta barata, um só desenho para o mapa todo);
//   - objetos pequenos (caixotes, barris, capim, samambaias, lampiões) somem de longe.
// O quadro só de sombra (main.js) chama atualizar(zoom, 'sombra'): a vegetação faz sombra pela silhueta de
// longe (uma copa de 20 triângulos faz quase a mesma sombra macia que a de 90) e os objetos pequenos
// aparecem, para a sombra ficar certa quando a câmera se aproxima. Assim o quadro que refaz a sombra também
// cabe no orçamento.
const perto = [], longe = [], pequenos = [];
let estado = null; // 'perto' | 'longe'
let pequenosVisiveis = null;

export const lod = {
  /** Aproximação (1 = mapa inteiro) abaixo da qual a vegetação troca para a versão de longe. */
  zoomLonge: 2.0,
  /** Aproximação abaixo da qual objetos pequenos somem. */
  zoomPequenos: 1.45,
  /** No modo pesado tudo fica sempre perto. */
  sempre: false,
  registrar({ perto: p = [], longe: l = [], pequeno = false }) {
    if (pequeno) { pequenos.push(...p); return; }
    perto.push(...p); longe.push(...l);
  },
  /** Chamado a cada quadro com a aproximação da câmera (camera.zoom). */
  atualizar(zoom, forcar = false) {
    const quer = forcar === 'sombra' ? 'longe' : forcar || lod.sempre || zoom > lod.zoomLonge ? 'perto' : 'longe';
    if (quer !== estado) {
      estado = quer;
      for (const m of perto) m.visible = quer === 'perto';
      for (const m of longe) m.visible = quer === 'longe';
    }
    const vp = forcar || lod.sempre || zoom > lod.zoomPequenos;
    if (vp !== pequenosVisiveis) { pequenosVisiveis = vp; for (const m of pequenos) m.visible = vp; }
  },
  get estado() { return estado; },
};
