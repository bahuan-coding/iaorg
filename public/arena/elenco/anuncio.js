// O anúncio no meio da tela (o Guardião surge e cai, a suprema, o Núcleo): uma faixa por vez, que some sozinha.
// Nunca tapa a rota: fica no alto, abaixo do placar, e some em até 6 s. Anda no relógio da tela da Arena (não no
// relógio do computador): a câmera lenta e o vídeo a passo fixo mostram o anúncio pelo tempo certo.
let caixa = null, fila = [], ate = -1, agora = 0, atual = null;
const tarefas = [];
function mostrar() {
  if (!caixa) { caixa = document.createElement('div'); caixa.className = 'anuncio'; document.body.appendChild(caixa); }
  const a = fila.shift(); atual = a || null; if (!a) { caixa.classList.remove('vivo'); ate = -1; return; }
  caixa.innerHTML = `<b>${a.titulo}</b>${a.sub ? `<small>${a.sub}</small>` : ''}`;
  caixa.style.setProperty('--cor', a.cor || '#ffd76a');
  caixa.classList.toggle('grande', !!a.grande);
  caixa.classList.add('vivo');
  ate = agora + a.seg;
}
/** anunciar('O Guardião do rio desperta', { sub, cor, seg, grande }) */
export function anunciar(titulo, { sub = '', cor, seg = 3.2, grande = false } = {}) {
  // o mais importante passa na frente (o grande corta o pequeno)
  // o grande corta o que está na tela, e o cortado volta logo depois dele (com 2 s)
  if (grande) { const cortado = ate >= 0 && atual && !atual.grande ? { ...atual, seg: 2 } : null; fila.unshift({ titulo, sub, cor, seg, grande }); if (cortado) fila.splice(1, 0, cortado); ate = -1; mostrar(); return; }
  fila.push({ titulo, sub, cor, seg, grande });
  if (ate < 0) mostrar();
}
/** Roda fn depois de `seg` segundos de tela. */
export function depois(seg, fn) { tarefas.push({ em: agora + seg, fn }); }
/** Chamado a cada quadro com o relógio da tela. */
export function tique(t) {
  agora = t;
  if (ate >= 0 && t >= ate) mostrar();
  for (let i = tarefas.length - 1; i >= 0; i--) if (t >= tarefas[i].em) { const { fn } = tarefas.splice(i, 1)[0]; try { fn(); } catch (e) { console.error(e); } }
}
export function limparAnuncios() { fila = []; ate = -1; caixa?.classList.remove('vivo'); }
