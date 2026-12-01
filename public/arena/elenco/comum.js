// O que as peças do elenco dividem: onde fica um ponto da rota, as cores das tropas e das classes, o gerador
// com semente. Sem Three.js pesado aqui: só números.
import { ROTAS, naCurva } from '../planta.js';
import { ARQUETIPOS, APRENDIZ } from '/arquetipos.js';

export const ROTA_IDX = { cima: 0, meio: 1, baixo: 2 };

/** Ponto da rota na fração f (0 = o nosso Núcleo, 1 = o deles), deslocado `lat` para o lado. */
export function naRota(rota, f, lat = 0) {
  const R = ROTAS[typeof rota === 'string' ? ROTA_IDX[rota] : rota];
  const p = naCurva(R, Math.max(0, Math.min(1, f)) * R.comp);
  return { x: p.x - p.dz * lat, z: p.z + p.dx * lat, dx: p.dx, dz: p.dz };
}
/** Fração da rota mais perto de um ponto (busca grossa e depois fina). */
export function fracaoDe(rota, x, z) {
  const R = ROTAS[typeof rota === 'string' ? ROTA_IDX[rota] : rota];
  let m = 0, md = 1e9;
  for (let i = 0; i < R.pts.length; i += 2) { const p = R.pts[i], d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < md) { md = d; m = i; } }
  return m / (R.pts.length - 1);
}

// As sete tropas: cor (lida de longe) e a forma do estandarte (lida em tons de cinza). Os nomes são os de
// PARTIDA.md; as formas são nossas.
export const TROPA = {
  feat: { cor: '#ffcc33', nome: 'criação', estandarte: 'estrela' },
  fix: { cor: '#5ee06a', nome: 'correção', estandarte: 'cruz' },
  refactor: { cor: '#ff8a3a', nome: 'reforma', estandarte: 'losango' },
  perf: { cor: '#38d8ff', nome: 'ligeira', estandarte: 'seta' },
  test: { cor: '#8f9cff', nome: 'vigia', estandarte: 'olho' },
  docs: { cor: '#f4ead0', nome: 'escribas', estandarte: 'livro' },
  chore: { cor: '#c07850', nome: 'sapadores', estandarte: 'martelo' },
};
export const COR_ADV = '#b46cff';

/** A classe do lance (id) → personagem KayKit, cor e título (public/arquetipos.js). */
export const CLASSE = Object.fromEntries([...Object.values(ARQUETIPOS), { ...APRENDIZ, personagem: 'knight' }].map((a) => [a.id, a]));
export const classeDe = (id) => CLASSE[id] || CLASSE.aprendiz;

/** Gerador com semente (mulberry32): a reprise repete igual. */
export function semente(s = 1) {
  let a = s >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
