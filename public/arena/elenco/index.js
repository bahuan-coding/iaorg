// O elenco da Arena: tudo o que se mexe no mapa nasce de um lance da partida (public/arena/partida/), tocada
// pelo motor (main.js). Contrato: INTERFACES.md, seção 4. `instalar(arena)` monta as peças e devolve
// { descartar() }. Uma peça que falha não derruba as outras nem o motor.
import { tique } from './anuncio.js';
const PECAS = ['tropas', 'torres', 'herois', 'guardiao', 'efeitos', 'tela', 'diretor', 'lab'];

export async function instalar(arena) {
  const vivas = [], pecas = {};
  const desligaTique = arena.aoQuadro(() => tique(arena.relogio.tela));
  for (const nome of PECAS) {
    try { const m = await import(`./${nome}.js`); const p = await m.instalar(arena, pecas); pecas[nome] = p; vivas.push(p); }
    catch (e) { console.error(`elenco/${nome}: ${e.stack || e.message}`); }
  }
  return { pecas, descartar() { desligaTique(); for (const p of vivas) p?.descartar?.(); } };
}
