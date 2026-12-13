// O elenco da Arena: tudo o que se mexe no mapa nasce de um lance da partida (public/arena/partida/), tocada
// pelo motor (main.js). Contrato: INTERFACES.md, seção 4. `instalar(arena)` monta as peças e devolve
// { descartar() }. Uma peça que falha não derruba as outras nem o motor.
import { tique } from './anuncio.js';
// (rodada 4: os rastros de luz, a marca da empresa e a ficha do herói; a marca vem antes da tela, que usa os ícones dela)
// (rodada 1 das ações: as nossas ações, logo depois dos heróis; o Guardião e os efeitos do gênero perguntam a elas se
// a partida é o episódio)
// (segunda entrada das ações: acoes2, de 1.8 a 1.20, logo depois das do núcleo, que ela usa)
// (o episódio do roteiro: episodio.js, logo depois das ações, que ele encena; sem ?episodio= ele não monta nada)
const PECAS = ['tropas', 'torres', 'herois', 'acoes', 'acoes2', 'episodio', 'guardiao', 'efeitos', 'rastros', 'marca', 'ficha', 'tela', 'diretor', 'lab'];

export async function instalar(arena) {
  const vivas = [], pecas = {};
  const desligaTique = arena.aoQuadro(() => tique(arena.relogio.tela));
  for (const nome of PECAS) {
    try { const m = await import(`./${nome}.js`); const p = await m.instalar(arena, pecas); pecas[nome] = p; vivas.push(p); }
    catch (e) { console.error(`elenco/${nome}: ${e.stack || e.message}`); }
  }
  return { pecas, descartar() { desligaTique(); for (const p of vivas) p?.descartar?.(); } };
}
