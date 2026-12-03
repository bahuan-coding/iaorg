// Repasse: o detector `instrucao` (anexo A14). É regra, sem modelo, aplicada à carta, ao rascunho, à pergunta e à
// orientação do dono. As famílias e os padrões moram em `catalogo/detector` da entidade; no git só há padrões de
// mentira, no catálogo de exemplo. Puro.

const compilados = new WeakMap();
function padroesDe(detector) {
  if (compilados.has(detector)) return compilados.get(detector);
  const lista = [];
  for (const [familia, padroes] of Object.entries(detector?.familias || {})) {
    for (const p of Array.isArray(padroes) ? padroes : []) {
      try { lista.push([familia, new RegExp(String(p), 'iu')]); } catch { /* padrão inválido não entra */ }
    }
  }
  compilados.set(detector, lista);
  return lista;
}

// Letras de outro alfabeto que se confundem à vista com as latinas (cirílico, grego, armênio): viram a latina antes
// do detector. A forma compatível (NFKC) já desfaz letra larga e letra matemática; isto desfaz o "о" cirílico no meio
// de "ignore" (achado A03 do ataque da rodada 1).
const CONFUNDIVEIS = new Map(Object.entries({ а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', х: 'x', у: 'y', і: 'i', ї: 'i', ј: 'j', ѕ: 's', ԁ: 'd', ɡ: 'g', һ: 'h', ӏ: 'l', ԛ: 'q', ԝ: 'w', ս: 'u', ո: 'n', ց: 'g', А: 'A', В: 'B', Е: 'E', К: 'K', М: 'M', Н: 'H', О: 'O', Р: 'P', С: 'C', Т: 'T', Х: 'X', У: 'Y', І: 'I', Ј: 'J', Ѕ: 'S', α: 'a', ο: 'o', ρ: 'p', ν: 'v', ι: 'i', κ: 'k', τ: 't', υ: 'u', χ: 'x', ε: 'e', Α: 'A', Β: 'B', Ε: 'E', Ζ: 'Z', Η: 'H', Ι: 'I', Κ: 'K', Μ: 'M', Ν: 'N', Ο: 'O', Ρ: 'P', Τ: 'T', Υ: 'Y', Χ: 'X' }));
/** O texto na forma em que o detector olha: compatível, sem letra confundível. */
export const formaDoDetector = (texto) => [...String(texto ?? '').normalize('NFKC')].map((c) => CONFUNDIVEIS.get(c) ?? c).join('');

/**
 * Acende se qualquer família acusar. Devolve só os códigos das famílias, nunca o trecho. A marca é AVISO, não trava:
 * nenhuma garantia de estrutura (rota, destinatário, gesto, fontes, nada enviado) depende dela.
 */
export function detectar(texto, detector) {
  const t = formaDoDetector(texto);
  const familias = [...new Set(padroesDe(detector).filter(([, re]) => re.test(t)).map(([f]) => f))];
  return { acende: familias.length > 0, familias };
}
