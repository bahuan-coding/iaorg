// A fonte da página pública: só a gravação pública, os melhores momentos de uma partida real. Nenhuma simulação.
// A montagem (mundos/montagem/arena.mjs) põe este módulo no lugar de public/arena/partida/fonte-simulada.js pelo mapa
// de importação, sem mexer no motor, e escreve a gravação aqui dentro (já conferida pela regra da pública).
// Por isso os nomes são os da fonte simulada: o motor e a partida pedem estes, e todos devolvem a mesma gravação.
// Com ?fonte=simulada (ou qualquer outra), a pública toca a mesma reprise (AR-PUBL-027).
const GRAVACAO = /*GRAVACAO*/null;
const copia = () => JSON.parse(JSON.stringify(GRAVACAO));

export const PUBLICA = true;
/** Segundos da partida por segundo de tela (a mesma escala da nossa partida no motor). */
export const ESCALA_DEMONSTRACAO = /*ESCALA*/75;
export const ESCALA_DIA_COMPRIMIDO = ESCALA_DEMONSTRACAO;
export function partidaDeDemonstracao() { return copia(); }
export function partidaDeAcoes() { return copia(); }
export function diaComprimido() { return copia(); }
