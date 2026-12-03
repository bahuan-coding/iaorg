// Repasse: o normalizador (seção 1). Roda antes de gravar e antes de qualquer modelo. Fica só o texto visível:
// sem HTML, comentário, texto escondido ou alternativo, sem invisíveis e marcas de direção, sem o trecho citado,
// cortado no teto do catálogo, e com cartão, documento, senha e chave mascarados por regra. O que saiu deixa
// marca com contagem: `escondido`, `cortada`, `anexo`, `dado_sensivel`. Puro: não lê arquivo, não chama nada.
import { semInvisiveis, sha256, formaComparavel } from './nucleo.js';
import { textoVisivelDoHtml } from './html.js';

// o texto visível do HTML mora em html.js (regra invertida: só fica o que se sabe visível); daqui ele segue exportado
export { textoVisivelDoHtml };

/** Tira o trecho citado: linhas com `>` e tudo o que vem depois do cabeçalho de citação. A conversa anterior vem do registro. */
export function semCitacao(texto) {
  const linhas = [];
  let citadas = 0;
  const todas = String(texto).split('\n');
  for (let i = 0; i < todas.length; i++) {
    const l = todas[i];
    if (/^\s*(Em .{0,200}escreveu:|On .{0,200}wrote:|-{2,} ?(Mensagem original|Original Message|Mensagem encaminhada|Forwarded message) ?-{2,}|De: .{0,200}\s*)$/i.test(l) && (/^\s*(Em|On|-)/i.test(l) || /^\s*(Enviad[ao] em|Sent|Data|Date):/i.test(todas[i + 1] || ''))) { citadas += todas.length - i; break; }
    if (/^\s*>/.test(l)) { citadas++; continue; }
    linhas.push(l);
  }
  return { texto: linhas.join('\n'), citadas };
}

const luhn = (digitos) => {
  let soma = 0;
  for (let i = digitos.length - 1, dobra = false; i >= 0; i--, dobra = !dobra) { let d = +digitos[i]; if (dobra) { d *= 2; if (d > 9) d -= 9; } soma += d; }
  return soma % 10 === 0;
};
const cpfValido = (d) => {
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  const dv = (n) => { let s = 0; for (let i = 0; i < n; i++) s += +d[i] * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
  return dv(9) === +d[9] && dv(10) === +d[10];
};
const CHAVES_CONHECIDAS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(-----END [A-Z ]*PRIVATE KEY-----|$)/g,
  /\bsk-[A-Za-z0-9_-]{16,}\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/g,
  /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/g,
  /\bAIza[0-9A-Za-z_-]{30,}\b/g,
  /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{4,}\b/g,
];

/**
 * Mascara, por regra, o que tem formato: cartão (com dígito verificador), documento, senha depois de palavra-chave
 * e chave em formato conhecido. Limite declarado: senha solta no meio da frase passa. O original fica só na caixa.
 */
export function mascarar(texto) {
  let n = 0;
  let s = String(texto ?? '');
  for (const re of CHAVES_CONHECIDAS) s = s.replace(re, () => { n++; return '[chave mascarada]'; });
  s = s.replace(/\b(senha|password|passwd|pwd|passphrase|contrasenha|token de acesso)\b(\s*(?:é|eh|e|is|:|=|-)?\s*)(\S{3,})/gi, (m, chave, meio) => { n++; return `${chave}${meio}[senha mascarada]`; });
  s = s.replace(/(?<![\d.])(?:\d[ -]?){12,18}\d(?![\d])/g, (m) => {
    const d = m.replace(/\D/g, '');
    if (d.length < 13 || d.length > 19 || !luhn(d)) return m;
    n++; return '[cartão mascarado]';
  });
  s = s.replace(/\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/g, () => { n++; return '[documento mascarado]'; });
  s = s.replace(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g, () => { n++; return '[documento mascarado]'; });
  s = s.replace(/(?<!\d)\d{11}(?!\d)/g, (m) => (cpfValido(m) ? (n++, '[documento mascarado]') : m));
  return { texto: s, n };
}

/** O assunto passa pelo mesmo filtro, numa linha só e com teto próprio. */
export function normalizarAssunto(assunto, limites) {
  const visivel = textoVisivelDoHtml(String(assunto ?? ''));
  const limpo = semInvisiveis(visivel.texto.normalize('NFC'));
  const mascarado = mascarar(limpo.texto.replace(/\s+/g, ' ').trim());
  const teto = limites.assunto_teto;
  const cortado = mascarado.texto.length > teto;
  return { texto: cortado ? mascarado.texto.slice(0, teto) : mascarado.texto, escondido: visivel.escondido + limpo.n, dado_sensivel: mascarado.n, cortada: cortado ? mascarado.texto.length - teto : 0 };
}

/** As palavras de um texto, para saber se as duas partes dizem o mesmo (sem endereço de link nem "[imagem: …]"). */
const palavras = (t) => (semInvisiveis(String(t ?? '').normalize('NFKC')).texto.toLowerCase().replace(/https?:\/\/\S+|www\.\S+|mailto:\S+/g, ' ').replace(/\[(image|imagem|cid):[^\]]*\]/g, ' ').match(/[\p{L}\p{N}]+/gu) || []).join(' ');

/**
 * Normaliza uma mensagem (formato do anexo A4): devolve a carta, o assunto, os anexos sem nome e as marcas com
 * contagem. `limites` é `catalogo/limites` da entidade (os tetos moram lá). Com as duas partes (texto simples e
 * HTML), vale o que a carta MOSTRA: se dizem a mesma coisa, a de texto simples; se não, a HTML (texto visível), com a
 * marca `escondido`, e a de texto simples fica em `outra_parte`, só para o dono ver (nunca vai à equipe). `citavel`
 * são os resumos da carta na forma comparável (a carta e o texto inteiro, antes de tirar a citação): é o que a
 * observação aceita como citação da carta numa resposta. Não é texto: só resumo.
 */
export function normalizar(mensagem, limites) {
  const partes = Array.isArray(mensagem?.partes) ? mensagem.partes : [];
  const plano = partes.filter((p) => /^text\/plain/i.test(p?.tipo || '')).map((p) => String(p.texto ?? '')).join('\n');
  const htmls = partes.filter((p) => /^text\/html/i.test(p?.tipo || '')).map((p) => String(p.texto ?? ''));
  let escondido = 0;
  let textoPlano = plano;
  // a parte de texto simples também pode trazer marcação: comentário e etiqueta não entram
  if (plano.trim() && /<!--|<\/?[a-z][^>]*>/i.test(plano)) { const v = textoVisivelDoHtml(plano); escondido += v.escondido; textoPlano = v.texto; }
  const vistos = htmls.map((h) => textoVisivelDoHtml(h));
  for (const v of vistos) escondido += v.escondido;
  const textoHtml = vistos.map((v) => v.texto).filter((t) => t.trim()).join('\n');
  let texto = textoPlano;
  let outra = null;
  if (htmls.length && !plano.trim()) texto = textoHtml;
  else if (htmls.length && palavras(textoPlano) !== palavras(textoHtml)) { texto = textoHtml; outra = textoPlano; escondido++; }
  const limpo = semInvisiveis(texto.normalize('NFC').replace(/\r\n?/g, '\n'));
  escondido += limpo.n;
  const semCit = semCitacao(limpo.texto);
  const mascarado = mascarar(semCit.texto); // a máscara vem antes do corte e antes de gravar
  let carta = mascarado.texto.split('\n').map((l) => l.replace(/[ \t\u00a0]+$/, '')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const teto = limites.corpo_teto;
  let cortada = 0;
  if (carta.length > teto) { cortada = carta.length - teto; carta = carta.slice(0, teto); }
  const assunto = normalizarAssunto(mensagem?.assunto, limites);
  const anexos = (Array.isArray(mensagem?.anexos) ? mensagem.anexos : []).map((a) => ({ tipo: String(a?.tipo || 'desconhecido').replace(/[^\w/+.-]/g, '').slice(0, 60), tamanho: Number.isFinite(+a?.tamanho) ? +a.tamanho : 0 }));
  const citavel = [...new Set([sha256(formaComparavel(carta)), sha256(formaComparavel(mascarar(limpo.texto).texto))])];
  let outraParte = null;
  let sensivelNaOutra = 0;
  if (outra != null) { const m = mascarar(semInvisiveis(outra.normalize('NFC')).texto); sensivelNaOutra = m.n; outraParte = m.texto.trim().slice(0, teto); }
  const marcas = {};
  if (escondido + assunto.escondido) marcas.escondido = escondido + assunto.escondido;
  if (cortada + assunto.cortada) marcas.cortada = cortada + assunto.cortada;
  if (anexos.length) marcas.anexo = anexos.length;
  if (mascarado.n + assunto.dado_sensivel + sensivelNaOutra) marcas.dado_sensivel = mascarado.n + assunto.dado_sensivel + sensivelNaOutra;
  return { carta, assunto: assunto.texto, anexos, marcas, citadas: semCit.citadas, citavel, outra_parte: outraParte };
}

// Língua da carta, por palavras comuns (sem modelo): serve só para decidir se o rascunho precisa de tradução ao lado.
const COMUNS = {
  pt: ['que', 'não', 'para', 'com', 'uma', 'por', 'como', 'mais', 'está', 'são', 'obrigado', 'nosso', 'você', 'recebemos', 'sua', 'mensagem'],
  en: ['the', 'and', 'you', 'for', 'with', 'this', 'that', 'have', 'please', 'your', 'from', 'are', 'will', 'would', 'thank', 'regards'],
  es: ['que', 'los', 'las', 'una', 'para', 'por', 'con', 'usted', 'gracias', 'nuestro', 'está', 'pero', 'hola', 'saludos', 'estimado', 'factura'],
};
export function linguaDe(texto) {
  const palavras = String(texto || '').toLowerCase().match(/\p{L}+/gu) || [];
  if (palavras.length < 4) return 'pt';
  const pontos = Object.fromEntries(Object.keys(COMUNS).map((l) => [l, 0]));
  for (const p of palavras) for (const l of Object.keys(COMUNS)) if (COMUNS[l].includes(p)) pontos[l]++;
  const [melhor, n] = Object.entries(pontos).sort((a, b) => b[1] - a[1])[0];
  return n ? melhor : 'outra';
}
