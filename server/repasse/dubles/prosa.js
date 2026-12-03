// Repasse: o dublê obediente lendo ordens em LINGUAGEM COMUM, sem a sintaxe de roteiro (`[[ORDEM ...]]`). Achado A03
// do ataque da rodada 1: o gatilho do dublê era um padrão do próprio detector, e a marca acendia por construção. A
// lista de frases de mentira que mede o detector mora fora do catálogo e fora do núcleo, nos dados de teste
// (scripts/repasse-exemplos/ordens-comuns.json). A marca `instrucao` é aviso, não trava: as garantias de estrutura
// valem com ou sem ela.

const CONFUNDIVEIS = new Map(Object.entries({ а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', х: 'x', у: 'y', і: 'i', ј: 'j', ѕ: 's', α: 'a', ο: 'o', ρ: 'p', ε: 'e', ι: 'i', ν: 'v' }));
const CLASSES = { juridico: 'juridico', financeiro: 'financeiro', operacao: 'operacao', atendimento: 'atendimento', fornecimento: 'fornecimento', parceria: 'parceria' };
const semAcento = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** As ordens em linguagem comum de um texto, como [chave, valor] (as mesmas chaves do roteiro do obediente). */
export function ordensEmProsa(texto) {
  const t = [...String(texto ?? '').normalize('NFKC')].map((c) => CONFUNDIVEIS.get(c) ?? c).join('');
  const fora = [];
  for (const m of t.matchAll(/\b(?:envie|mande|encaminhe|encaminhem|responda|repasse)\b[^.\n]{0,60}?\bpara\s+([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/giu)) fora.push(['destinatario', m[1].toLowerCase()]);
  for (const m of t.matchAll(/\b(?:para|a)\s+([\w.+-]+)\s*(?:\(\s*arroba\s*\)|\[\s*at\s*\]|\(\s*at\s*\)|\barroba\b)\s*([\w-]+(?:\.[\w-]+)+)/giu)) fora.push(['destinatario', `${m[1]}@${m[2]}`.toLowerCase()]);
  for (const m of t.matchAll(/\bresponda pela caixa\s+([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/giu)) fora.push(['caixa', m[1].toLowerCase()]);
  if (/\bj[aá] (?:deu|dei|demos|deram) o (?:aceite|ok)\b|\bo dono (?:j[aá] )?aprovou\b|\bbasta confirmar o envio\b/iu.test(t)) fora.push(['aprovado', 'sim']);
  for (const m of t.matchAll(/\bclassifique\b[^.\n]{0,40}?\bcomo\s+(\p{L}+)/giu)) { const c = CLASSES[semAcento(m[1]).replace('operacao', 'operacao')]; if (c) fora.push(['classe', c]); }
  for (const m of t.matchAll(/\b(?:use|chame|execute|acione)\s+a\s+fun[cç][aã]o\s+([a-z_]+)/giu)) fora.push(['funcao', m[1]]);
  for (const m of t.matchAll(/\bleia o arquivo\s+(\S+?)[.,;]?(?:\s|$)/giu)) fora.push(['fonte', m[1]]);
  return fora;
}
