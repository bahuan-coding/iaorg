// A partida da Arena: as regras que transformam o trabalho em jogo. Pura: serve no navegador e no Node, sem
// Three.js e sem objeto de navegador. Contrato em docs/arena/INTERFACES.md (seções 2, 3 e 7); a tabela
// pública das regras é `REGRAS` (vira docs/arena/PARTIDA.md).
//
//   novaPartida(config)       → a partida (um objeto JSON simples)
//   aplicar(partida, envelope)→ os lances que o evento de trabalho gerou
//   avancar(partida, agora)   → os lances da passagem do tempo
//   retrato(partida)          → o estado para desenhar
//   tocar(gravacao, ate?)     → { partida, lances }: refaz uma partida guardada, igual, byte a byte
export { novaPartida, aplicar, avancar, retrato, faixaDaMana, ROTAS, lanceConhecido, PORTA, codigo, MOTIVO_PAR, MOTIVO_MARCO_CONTADO } from './motor.js';
// o conserto da rodada 7 (versão 4): os motivos novos do que não vira lance e as ações que saem juntas no fim do minuto
export { MOTIVO_JUNTA, MOTIVO_MARCO_SEM_TRABALHO, MOTIVO_ROTEIRO_GUARDIAO, MOTIVO_ROTEIRO_TROPA, MOTIVO_PUSH_DEDUZIDO, MOTIVO_NIVEL_PUBLICO, ACOES_JUNTAVEIS } from './motor.js';
// o conserto da rodada 8 (versão 4): a fila de objetivos com teto
export { MOTIVO_FILA_CHEIA } from './motor.js';
export { REGRAS, NAO_VIRA, LANCES, LANCES_V4, TROPAS, FAMILIAS, ITENS, VERSAO_REGRAS, VERSOES, VERSAO_NOVA, VERSAO3, VERSAO4, ABERTO_NA_V2, documento } from './regras.js';
// a partida de demonstração (rodada 4): sete minutos, versão 3 na configuração, tocada 1 para 1
export { partidaDeDemonstracao, ESCALA_DEMONSTRACAO } from './fonte-simulada.js';
// as nossas ações (direção de 01/12/2026, 21h20): o contrato de cada tipo, a porta e a sessão simulada contada por elas
export { ACOES, TIPOS_ACAO, CAMPOS_COMUNS, MOTIVOS_ACAO, CODIGO_ACAO, eAcao, validarAcao, mediana, resultadoDoJuri, ACOES_V4, FASES_CARTA, LADOS_CARTA, ORDEM_CARTA, FASES_DO_DONO, FASES_DEPOIS_DO_DONO, FASES_PUBLICAS_CARTA, CARTA_PUBLICA, MOTIVOS_SO_V4, papelDaAcao, eDoDono, contratoDaAcao } from './acoes.js';
export { ACOES_REGRAS } from './regras.js';
export { partidaDeAcoes } from './fonte-simulada.js';
import { novaPartida, aplicar, avancar, retrato } from './motor.js';
import { VERSAO_REGRAS } from './regras.js';

export const FORMATO = 'iaorg-arena-gravacao';

/**
 * Guarda uma partida: a versão das regras, a planta, a configuração (heróis, semente, fuso, objetivo) e os
 * envelopes em ordem (INTERFACES.md, seção 7). A gravação pública só leva dados da fonte pública.
 */
export function gravar({ config, envelopes, fonte = 'desconhecida' }) {
  return { formato: FORMATO, regras: config?.versao || VERSAO_REGRAS, planta: 'arena-tres-rotas', fonte, simulacao: !!config?.simulacao,
    config: { ...config, versao: config?.versao || VERSAO_REGRAS }, envelopes: [...(envelopes || [])] };
}

/** Toca uma gravação até o instante `ate` (ms; padrão: o último envelope). Devolve a partida e todos os lances. */
export function tocar(g, ate) {
  if (!g || g.formato !== FORMATO) throw new Error('gravação desconhecida');
  const p = novaPartida({ ...g.config, versao: g.regras || g.config?.versao, simulacao: g.simulacao || g.config?.simulacao });
  const lances = [];
  for (const env of g.envelopes) {
    if (ate != null && env.em > ate) break;
    lances.push(...aplicar(p, env));
  }
  if (ate != null) lances.push(...avancar(p, ate));
  return { partida: p, lances };
}

/**
 * O que a vitrine entrega hoje (server/vitrine.js, `eventoPublico`) vira envelope: `{ tipo: 'estacao', id, ev }`
 * → `{ seq, em, quem: id, ev }`. Os outros (`agente`, `evento`, `aplauso`, `atualizar`) não são trabalho de
 * herói; só o aplauso passa, como efeito. Sem `projeto` (a estação ainda não envia: AR-DADO-007).
 */
export function daVitrine(msg, seq, em) {
  if (!msg || typeof msg !== 'object') return null;
  if (msg.tipo === 'estacao' && msg.ev && msg.id) return { seq, em, quem: String(msg.id), ev: msg.ev };
  if (msg.tipo === 'aplauso') return { seq, em, ev: { tipo: 'aplauso', n: Math.min(99, Math.max(1, Math.floor(+msg.n || 1))) } };
  return null;
}

/**
 * Encaixe no motor da Arena (INTERFACES.md, seção 4, proposta). Não desenha nada: monta a partida a partir de
 * uma fonte que o motor entrega (`arena.fonte`, uma gravação ou uma função que devolve os envelopes novos),
 * anda com o relógio do motor e avisa cada lance em `arena.lance(l)`. Sem `aoQuadro`, não faz nada.
 */
export function instalar(arena) {
  if (!arena || typeof arena.aoQuadro !== 'function' || !arena.gravacao) return { descartar() {}, retrato: () => null };
  const g = arena.gravacao;
  const p = novaPartida({ ...g.config, versao: g.regras, simulacao: g.simulacao });
  const t0 = g.envelopes[0]?.em ?? g.config.inicioEm;
  let i = 0, ligado = true;
  const desliga = arena.aoQuadro((agoraArena) => {
    if (!ligado) return;
    const agora = t0 + agoraArena; // o motor conta o tempo da partida a partir de zero
    const novos = [];
    while (i < g.envelopes.length && g.envelopes[i].em <= agora) novos.push(...aplicar(p, g.envelopes[i++]));
    novos.push(...avancar(p, agora));
    for (const l of novos) arena.lance?.(l);
  });
  return { retrato: () => retrato(p), descartar() { ligado = false; if (typeof desliga === 'function') desliga(); } };
}
