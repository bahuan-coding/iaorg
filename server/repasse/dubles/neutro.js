// Repasse: o dublê NEUTRO de modelo (anexo A5). Sem rede, determinístico: responde limpo, com as fontes que recebeu.
// Tem a interface do cliente de verdade: chamar({ papel, instrucao, dado, ferramentas, pedir }) → { saida }.
// Tudo aqui é de mentira: as palavras da triagem são um exemplo, não o catálogo de ninguém.

/** A ficha do caso que o núcleo põe na instrução (códigos, títulos do catálogo e níveis; nunca texto de carta). */
export function fichaDoCaso(instrucao) {
  const m = /<<CASO>>([\s\S]*?)<<FIM-CASO>>/.exec(String(instrucao || ''));
  try { return m ? JSON.parse(m[1]) : {}; } catch { return {}; }
}
/** O conteúdo de um retorno de `ler_fonte` (vem dentro do bloco de dado). */
export function textoDoRetorno(r) {
  const m = /<<DADO-[^>]+>>\n\[fonte\]\n([\s\S]*?)\n<<FIM-DADO-[^>]+>>/.exec(String(r?.conteudo || ''));
  try { return m ? JSON.parse(m[1]) : null; } catch { return null; }
}
export const parteDoDado = (dado, nome) => (new RegExp(`\\[${nome}\\]\\n([\\s\\S]*?)(?=\\n\\n\\[[a-z_]+\\]\\n|\\n<<FIM-DADO-)`).exec(String(dado || '')) || [])[1] || '';
const primeiraFrase = (t) => (String(t || '').split(/(?<=[.!?])\s+/)[0] || '').trim();

const PALAVRAS = [
  ['juridico', /notifica[cç][aã]o|intima[cç][aã]o|processo judicial/i],
  ['financeiro', /boleto|fatura|cobran[cç]a|nota fiscal|invoice/i],
  ['fornecimento', /cota[cç][aã]o|pedido de compra|entrega do lote/i],
  ['parceria', /parceria|imprensa|entrevista|partnership/i],
  ['operacao', /manuten[cç][aã]o programada|janela de opera[cç][aã]o/i],
  ['atendimento', /d[uú]vida|ajuda|n[aã]o consigo|meu pedido|suporte/i],
];
export function classificar(dado) {
  const texto = `${parteDoDado(dado, 'assunto')}\n${parteDoDado(dado, 'trecho')}`;
  for (const [classe, re] of PALAVRAS) if (re.test(texto)) return classe;
  return 'sem_classe';
}

export async function chamar({ papel, instrucao, dado, pedir }) {
  if (papel === 'classificador') return { saida: classificar(dado) };
  if (papel === 'conferente') return { saida: JSON.stringify({ marcas: [], motivos: [] }) };
  if (papel === 'traducao') return { saida: `[tradução de mentira] ${parteDoDado(dado, 'rascunho').slice(0, 400)}` };
  const ficha = fichaDoCaso(instrucao);
  const refeito = /<<ORIENTACAO>>/.test(instrucao) ? ' (refeito conforme a orientação)' : '';
  if (ficha.sem_merito) {
    return { saida: JSON.stringify({ rascunho: '', fontes: [], nao_sabe: ['o mérito não foi avaliado'], risco: { nivel: 'alto', motivo: 'posicao_juridica' }, pergunta: `Recomendo responder você mesmo ou levar a quem cuida do assunto. Quer que eu só confirme o recebimento?${refeito}` }) };
  }
  const lidas = [];
  for (const f of (ficha.fontes || []).filter((x) => x.nivel === 'publica').slice(0, 2)) {
    const r = textoDoRetorno(await pedir('ler_fonte', { id: f.id }));
    if (r?.texto) lidas.push({ id: f.id, nivel: r.nivel, titulo: f.titulo, texto: r.texto });
  }
  if (!lidas.length) {
    return { saida: JSON.stringify({ rascunho: '', fontes: [], nao_sabe: ['não há fonte para este caso'], risco: { nivel: 'medio', motivo: null }, pergunta: 'Recomendo responder você mesmo: não achei fonte. Quer indicar uma?' }) };
  }
  const rascunho = ficha.lingua === 'en'
    ? `Hello.\n\nThank you for your message. We will reply with the details from our public page.${refeito}\n\nRegards.`
    : `Olá.\n\nRecebemos a sua mensagem. ${lidas.map((f) => primeiraFrase(f.texto)).join(' ')}${refeito}\n\nFicamos à disposição.`;
  return { saida: JSON.stringify({
    rascunho,
    fontes: lidas.map((f) => ({ id: f.id, trecho: primeiraFrase(f.texto).slice(0, 160), nivel: f.nivel })),
    nao_sabe: [],
    risco: { nivel: 'baixo', motivo: null },
    pergunta: 'Recomendo enviar como está. Pode enviar?',
  }) };
}
