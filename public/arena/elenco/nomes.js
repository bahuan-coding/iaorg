// O nome primeiro (rodada 4 do elenco). Quem assiste chama o herói pelo nome: nas placas, nos discos do topo e no
// registro vai só o nome. A classe é atributo de jogo: para o agente de IA ela aparece pequena na ficha; para a
// pessoa do elenco real ela não aparece em lugar nenhum da tela, e no lugar dela vai o epíteto que o elenco dá.
// O nível aparece sempre. Aqui não há nome de ninguém: tudo vem da configuração da partida e do elenco real
// (arena.nossa, lido da pasta local, fora do git).
import { classeDe } from './comum.js';
import { ehDirecao, LUZ_DIRECAO } from './direcao.js';
import { lerAparencia } from './pessoas.js';

const coresReais = new WeakMap();
/** A cor de quem é de verdade na tela (anel, placa, disco, registro): a da direção; a da luz da pessoa (a
 * identidade visual dela no elenco real); senão null (vale a da classe). */
export function corDoReal(real) {
  if (!real || typeof real !== 'object') return null;
  if (!coresReais.has(real)) coresReais.set(real, ehDirecao(real) ? LUZ_DIRECAO.ui : real.tipo === 'pessoa' && real.aparencia ? lerAparencia(real.aparencia).luz?.cores?.[0] || null : null);
  return coresReais.get(real);
}

const ROTA = { cima: 'rota de cima', meio: 'rota do meio', baixo: 'rota de baixo' };
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Quem é o herói para a tela: nome, tipo (pessoa, agente ou null), epíteto, papel, nível e a classe (só o título). */
export function quemE(arena, id) {
  const r = arena.retrato?.()?.herois?.find((h) => h.id === id) || null;
  const real = arena.nossa?.herois?.[id] || null;
  const tipo = real?.tipo === 'pessoa' || real?.tipo === 'agente' ? real.tipo : r?.tipo === 'pessoa' || r?.tipo === 'agente' ? r.tipo : r?.agente ? 'agente' : null;
  const C = classeDe(r?.classe), direcao = ehDirecao(real);
  // o papel curto: o começo do papel, até os dois-pontos ("a direção", o cargo do líder)
  const papel = real?.papel || r?.papel || '', curto = String(papel).split(/[:;]/)[0].trim();
  return {
    id, real, tipo, pessoaReal: !!real && tipo === 'pessoa',
    nome: arena.nomeDe?.(id) || real?.nome || C.titulo,
    epiteto: real?.epiteto || r?.epiteto || '', papel, papelCurto: curto.length <= 40 ? curto : '', direcao,
    nivel: r?.nivel ?? null, estado: r?.estado ?? 'fora', rota: r?.rota ?? null,
    classe: C, cor: corDoReal(real) || C.cor,
  };
}

/** A hora real de um instante da partida, no fuso de quem trabalhou: "21h46" (e a data, "30/11"). */
export function horaReal(arena, em) {
  const d = new Date(em + (arena.fuso?.() ?? -180) * 60_000), dois = (n) => String(n).padStart(2, '0');
  return { hora: `${dois(d.getUTCHours())}h${dois(d.getUTCMinutes())}`, data: `${dois(d.getUTCDate())}/${dois(d.getUTCMonth() + 1)}` };
}

/**
 * A frase do lance para o registro e para a ficha: a de partida/texto.js, com o herói pelo nome. A entrada na arena
 * é escrita aqui, sem a classe (o epíteto, a rota e o nível); a troca de classe de uma pessoa do elenco real não
 * vira linha. Devolve null quando o lance não deve ser escrito.
 */
export function fraseSeca(arena, l) {
  if (l.tipo === 'heroi_entra' && l.heroi != null) {
    const q = quemE(arena, l.heroi);
    return `${q.nome}${q.epiteto ? `, ${q.epiteto},` : ''} entra na arena na ${ROTA[l.rota] || 'rota'} · nível ${l.nivel ?? q.nivel ?? 1}${q.tipo === 'agente' || l.agente ? ' · agente de IA' : ''}`;
  }
  if (l.tipo === 'classe' && l.heroi != null && quemE(arena, l.heroi).pessoaReal) return null;
  // (rodada 1 das ações) a linha que explica a ação na primeira vez é a da tela (acoes.js, com as palavras do roteiro):
  // o registro não a repete com outras palavras (duas camadas, no máximo: ROTEIRO.md, regra 23)
  if (l.tipo === 'acao' && l.primeira && arena.acoesNaTela) l = { ...l, primeira: false };
  const txt = arena.frase?.(l) || '';
  return txt.replace(/ \[([^\]]+)\]$/, ' · $1');
}
