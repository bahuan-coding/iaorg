// Onde cada lance acontece no mapa e como isso soa: o que está à esquerda da tela soa à esquerda; o que está
// fora da tela soa baixo (o motor garante um piso por prioridade: o raro nunca some). Puro: a câmera entra como
// um objeto com projetar(x, y, z) → { x, y, w } (coordenadas de tela de -1 a 1), que a página monta a partir da
// câmera do Three (cameraDaArena) e o script do vídeo monta a partir do enquadramento gravado.

import { TORRES, QUARTEIS, VAUS, COVAS, NUCLEO, PRACA, ROTAS, naCurva } from '../planta.js';

const ROTA = { cima: 0, meio: 1, baixo: 2 }, NOME = ['cima', 'meio', 'baixo'];
const torre = (id) => TORRES.find((t) => t.id === id)?.pos || null;
const rotaDe = (l) => (typeof l.rota === 'number' ? l.rota : ROTA[l.rota] ?? null);
/** O ponto a uma fração da rota (0 na nossa base, 1 na deles), como a partida conta (retrato.rotas[].pos). */
const naRota = (r, f) => { const R = ROTAS[r]; if (!R || !Number.isFinite(+f)) return null; const p = naCurva(R, Math.max(0, Math.min(1, +f)) * R.comp); return [p.x, p.z]; };

/**
 * O ponto do mapa [x, z] de um lance, ou null quando não há como saber (o motor o trata como no centro).
 * Com o retrato da partida, o choque e as tropas adversárias ficam onde a partida diz que estão na rota.
 */
export function ondeDoLance(l, ret) {
  if (!l || typeof l !== 'object') return null;
  const r = rotaDe(l), rr = r != null ? ret?.rotas?.[r] : null;
  switch (l.tipo) {
    case 'torre_dano': case 'torre_cai': case 'torre': return torre(l.torre || l.id);
    case 'nucleo_cai': case 'nucleo': return NUCLEO[l.lado] || null;
    case 'guardiao_surge': case 'guardiao_vencido': return COVAS.find((c) => c.lado === l.cova)?.pos || null;
    case 'onda_sai': return r != null ? QUARTEIS.find((q) => q.lado === 'nos' && q.rota === r)?.saida || null : null;
    case 'adversarias_surgem': case 'adversarias_abatidas': case 'pressao': {
      // as que surgem: a mais nova da rota; o abate: onde as nossas ondas estão segurando (o choque)
      const adv = rr?.adversarias || [], ondas = rr?.ondas || [];
      const alvo = l.tipo === 'adversarias_abatidas' ? (ondas.find((o) => o.estado === 'choque') || ondas[0] || adv[0]) : adv.at(-1);
      return (alvo && naRota(r, alvo.pos)) || (r != null ? VAUS[r] : null);
    }
    case 'onda_cruza': case 'onda_recua': return r != null ? VAUS[r] : null;
    case 'onda_chega': case 'cerco': {
      if (r == null) return null;
      const em = ret?.torres?.filter?.((t) => t.lado === 'eles' && t.rota === NOME[r] && !t.caida).sort((a, b) => a.tier - b.tier)[0];
      return torre(em?.id || `eles-${NOME[r]}-1`);
    }
    case 'mensageiro': case 'reuniao': return PRACA.nos;
    default: return null;
  }
}

/**
 * Onde está um herói, pelo retrato da partida (a rota e o estado; o elenco é quem sabe o ponto exato): na reunião,
 * a praça; com o Guardião, a cova; trabalhando, entre a nossa torre de fora e a travessia da rota dele.
 */
export function ondeDoHeroi(id, ret) {
  const h = ret?.herois?.find?.((x) => x.id === id);
  if (!h) return null;
  if (h.estado === 'reuniao') return PRACA.nos;
  // quem está na cova do Guardião (a partida guarda a lista) está lá, faça o que fizer
  const g = (ret.guardiao || []).find((x) => x && x.herois?.includes?.(id)), c = g && COVAS.find((k) => k.lado === g.cova);
  if (c) return c.pos;
  const r = ROTA[h.rota]; if (r == null) return null;
  const t = torre(`nos-${h.rota}-1`), v = VAUS[r];
  return t ? [(t[0] + v[0]) / 2, (t[1] + v[1]) / 2] : v;
}

/** Panorama (-1 a 1) e proximidade (0 a 1) de um ponto visto pela câmera. Sem câmera ou sem ponto: centro, perto. */
export function ouvir(pos, cam) {
  if (!pos || !cam || typeof cam.projetar !== 'function') return { pan: 0, perto: 1 };
  const p = cam.projetar(pos[0], 0, pos[1]);
  if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return { pan: 0, perto: 1 };
  if (p.w != null && p.w <= 0) return { pan: 0, perto: 0.2 };
  const pan = Math.max(-0.8, Math.min(0.8, p.x * 0.8));
  const fora = Math.max(Math.abs(p.x), Math.abs(p.y));
  const perto = fora <= 1 ? 1 : 1 / (1 + 1.6 * (fora - 1));
  return { pan: +pan.toFixed(3), perto: +perto.toFixed(3) };
}

/** A câmera do Three (window.__arena.camera.cam) vista como projetar(); as matrizes são as do último quadro. */
export function cameraDaArena(arena) {
  const cam = arena?.camera?.cam;
  if (!cam?.matrixWorldInverse?.elements || !cam?.projectionMatrix?.elements) return null;
  return {
    projetar(x, y, z) {
      const e = cam.matrixWorldInverse.elements, q = cam.projectionMatrix.elements;
      const vx = e[0] * x + e[4] * y + e[8] * z + e[12], vy = e[1] * x + e[5] * y + e[9] * z + e[13];
      const vz = e[2] * x + e[6] * y + e[10] * z + e[14], vw = e[3] * x + e[7] * y + e[11] * z + e[15];
      const cx = q[0] * vx + q[4] * vy + q[8] * vz + q[12] * vw, cy = q[1] * vx + q[5] * vy + q[9] * vz + q[13] * vw;
      const cw = q[3] * vx + q[7] * vy + q[11] * vz + q[15] * vw;
      return { x: cx / cw, y: cy / cw, w: cw };
    },
  };
}

/**
 * Uma câmera aproximada para o vídeo (sem navegador): a câmera da Arena olha para o norte, inclinada; a meia
 * largura da tela no chão é perto de 100/zoom unidades do mapa (16:9), e a meia altura, perto de 0,68 disso.
 */
export function cameraAproximada(alvo, zoom) {
  const W = 100 / Math.max(0.5, zoom || 1);
  return { projetar: (x, y, z) => ({ x: (x - alvo[0]) / W, y: -(z - alvo[1]) / (0.68 * W), w: 1 }) };
}
