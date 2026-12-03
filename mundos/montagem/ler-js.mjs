// Lê um módulo JavaScript sem executar e sem dependência: tira os comentários (sem confundir com texto entre aspas,
// expressão regular ou modelo de texto) e devolve o que o módulo pede. A montagem pública usa isto para levar só o
// que a página usa (AR-PUBL-006): os imports estáticos, os import() com texto fixo, os import() com modelo de texto
// (como `./${nome}.js`, que vira "todos os .js da pasta") e os textos que nomeiam arquivos (modelos 3D, imagens).
//
// Não é um analisador completo de JavaScript: é o bastante para o código da Arena, e a prova de rede da montagem
// (mundos/ferramentas/rede.mjs) confere o resultado contra o que a página pede de verdade.

// Antes de uma barra, estes sinais e palavras querem dizer "começa uma expressão regular" (não uma divisão).
const ANTES_DE_REGEX = new Set(['(', ',', '=', ':', '[', '!', '&', '|', '?', '{', '}', ';', '+', '-', '*', '%', '<', '>', '~', '^']);
const PALAVRAS_ANTES_DE_REGEX = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await']);

/**
 * Percorre o código e devolve { codigo, textos, moldes, comentarios }:
 *  - codigo: o mesmo texto com cada comentário trocado por espaços (as posições não mudam);
 *  - comentarios: o começo e o fim de cada comentário no texto original;
 *  - textos: o valor de cada texto entre aspas simples ou duplas, e de cada modelo de texto sem `${`;
 *  - moldes: cada modelo de texto com `${...}`, como lista de pedaços fixos (o que está entre as interpolações).
 */
export function varrer(src) {
  const out = src.split('');
  const textos = [];
  const moldes = [];
  const comentarios = []; // [início, fim) de cada comentário, no texto original
  let i = 0;
  let ultimo = ''; // o último sinal que não é espaço nem comentário (para decidir se "/" abre uma regex)
  let palavra = '';
  const n = src.length;
  const apagar = (a, b) => { comentarios.push([a, b]); for (let k = a; k < b; k++) if (out[k] !== '\n') out[k] = ' '; };
  const lerTexto = (q) => { // i aponta para a aspa de abertura; devolve o valor e deixa i depois da aspa de fechamento
    let v = '';
    i++;
    while (i < n && src[i] !== q) {
      if (src[i] === '\\') { v += src[i + 1] ?? ''; i += 2; continue; }
      if (src[i] === '\n') break; // texto sem fechar: para na linha
      v += src[i++];
    }
    i++;
    return v;
  };
  // modelo de texto: devolve a lista de pedaços fixos; as interpolações são percorridas como código (com pilha de chaves)
  const lerModelo = () => {
    const pedacos = [''];
    i++;
    while (i < n && src[i] !== '`') {
      if (src[i] === '\\') { pedacos[pedacos.length - 1] += src[i + 1] ?? ''; i += 2; continue; }
      if (src[i] === '$' && src[i + 1] === '{') {
        i += 2;
        let fundo = 1;
        while (i < n && fundo > 0) {
          const c = src[i];
          if (c === '{') { fundo++; i++; continue; }
          if (c === '}') { fundo--; i++; continue; }
          if (c === "'" || c === '"') { textos.push(lerTexto(c)); continue; }
          if (c === '`') { const p = lerModelo(); if (p.length === 1) textos.push(p[0]); else moldes.push(p); continue; }
          i++;
        }
        pedacos.push('');
        continue;
      }
      pedacos[pedacos.length - 1] += src[i++];
    }
    i++;
    return pedacos;
  };
  while (i < n) {
    const c = src[i];
    const d = src[i + 1];
    if (c === '/' && d === '/') { const a = i; while (i < n && src[i] !== '\n') i++; apagar(a, i); continue; }
    if (c === '/' && d === '*') { const a = i; const f = src.indexOf('*/', i + 2); i = f < 0 ? n : f + 2; apagar(a, i); continue; }
    if (c === "'" || c === '"') { textos.push(lerTexto(c)); ultimo = 'texto'; palavra = ''; continue; }
    if (c === '`') { const p = lerModelo(); if (p.length === 1) textos.push(p[0]); else moldes.push(p); ultimo = 'texto'; palavra = ''; continue; }
    if (c === '/') {
      const ehRegex = ultimo === '' || ANTES_DE_REGEX.has(ultimo) || PALAVRAS_ANTES_DE_REGEX.has(palavra);
      if (ehRegex) {
        i++;
        let classe = false;
        while (i < n) {
          const r = src[i];
          if (r === '\\') { i += 2; continue; }
          if (r === '\n') break;
          if (r === '[') classe = true;
          else if (r === ']') classe = false;
          else if (r === '/' && !classe) { i++; break; }
          i++;
        }
        while (i < n && /[a-z]/i.test(src[i])) i++; // as bandeiras
        ultimo = 'regex'; palavra = '';
        continue;
      }
    }
    if (/\s/.test(c)) { i++; continue; }
    if (/[A-Za-z0-9_$]/.test(c)) {
      let w = '';
      while (i < n && /[A-Za-z0-9_$]/.test(src[i])) w += src[i++];
      palavra = w; ultimo = 'palavra';
      continue;
    }
    // ")" e "]" terminam expressões: a barra depois deles é divisão
    ultimo = c; palavra = '';
    i++;
  }
  return { codigo: out.join(''), textos, moldes, comentarios };
}

/**
 * O que um módulo pede. Devolve:
 *  - estaticos: especificadores de import/export ... from '...' e import '...';
 *  - dinamicos: import('...') com texto fixo;
 *  - dinamicosPorModelo: import(`...${x}...`) como { antes, depois } (o pedaço fixo antes e depois da interpolação);
 *  - textos e moldes, para achar os arquivos que o módulo carrega por nome.
 */
export function lerModulo(src) {
  const { codigo, textos, moldes } = varrer(src);
  const estaticos = new Set();
  const dinamicos = new Set();
  const dinamicosPorModelo = [];
  // Os textos voltam ao código sem comentário pela posição: aqui basta procurar no código com os textos dentro.
  for (const m of codigo.matchAll(/\b(?:import|export)\s*(?:[\w*${}\s,]+?\s*from\s*)?(['"])([^'"\n]+)\1/g)) {
    // `import x from 'y'`, `import 'y'`, `export { a } from 'y'`, `export * from 'y'`
    estaticos.add(m[2]);
  }
  for (const m of codigo.matchAll(/\bimport\s*\(\s*(['"])([^'"\n]+)\1\s*\)/g)) dinamicos.add(m[2]);
  for (const m of codigo.matchAll(/\bimport\s*\(\s*`([^`]*)`\s*\)/g)) {
    const corpo = m[1];
    const a = corpo.indexOf('${');
    if (a < 0) { dinamicos.add(corpo); continue; }
    const f = corpo.lastIndexOf('}');
    dinamicosPorModelo.push({ antes: corpo.slice(0, a), depois: corpo.slice(f + 1) });
  }
  // Código que carrega outro arquivo fora do import: um worker, um worklet (o som da Arena usa um) ou um endereço
  // relativo ao próprio módulo. A montagem põe a marca do conteúdo no nome de cada módulo e liga os nomes pelo mapa de
  // importação, que não vale dentro de worker nem de worklet: esses arquivos sairiam quebrados. Quem monta falha
  // em vez de publicar uma página que perde um pedaço sem avisar.
  // A única forma que a montagem sabe levar: o worklet com endereço fixo e relativo ao próprio módulo,
  // addModule(new URL('./x.js', import.meta.url)). Vai em `worklets`; o grafo dele sai com o nome de sempre.
  const WORKLET = /\.addModule\s*\(\s*new\s+URL\s*\(\s*(['"])(\.{1,2}\/[^'"\n]+)\1\s*,\s*import\.meta\.url\s*\)\s*\)/g;
  const worklets = [...codigo.matchAll(WORKLET)].map((m) => m[2]);
  const resto = codigo.replace(WORKLET, '');
  const porFora = [];
  if (/\bnew\s+URL\s*\([^)]*\bimport\.meta\.url/.test(resto)) porFora.push('new URL(…, import.meta.url)');
  if (/\bnew\s+(Shared)?Worker\s*\(/.test(resto)) porFora.push('worker');
  if (/\.addModule\s*\(/.test(resto)) porFora.push('worklet (addModule)');
  if (/\bimportScripts\s*\(/.test(resto)) porFora.push('importScripts');
  if (/\bserviceWorker\s*\.\s*register\s*\(/.test(resto)) porFora.push('service worker');
  return { estaticos: [...estaticos], dinamicos: [...dinamicos], dinamicosPorModelo, textos, moldes, porFora, worklets };
}

/** As url(...) de uma folha de estilo (sem as de dados). */
export function urlsDoCss(css) {
  const semComentario = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  const urls = [];
  for (const m of semComentario.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) if (!/^data:/i.test(m[2])) urls.push(m[2]);
  for (const m of semComentario.matchAll(/@import\s+(['"])([^'"]+)\1/g)) urls.push(m[2]);
  return urls;
}

/**
 * O módulo sem nenhum comentário, para a página pública (os comentários são notas de quem escreve: ficam no git, não
 * vão ao site). Não muda o que o código faz:
 *  - o comentário no meio da linha vira espaço (nada se cola);
 *  - a linha que era só comentário sai inteira; uma quebra de linha sempre sobra entre duas linhas de código, então a
 *    inserção automática de ponto e vírgula vê o mesmo que antes;
 *  - o fim de linha que era comentário sai, com os espaços antes dele (ali não há texto nem modelo de texto aberto:
 *    um comentário só começa fora deles);
 *  - linha que já era vazia fica (pode estar dentro de um modelo de texto).
 * Quem monta confere depois que cada módulo ainda é JavaScript válido (mundos/montagem/arena.mjs).
 */
export function semComentarios(src) {
  const { comentarios } = varrer(src);
  if (!comentarios.length) return src;
  const mascara = new Uint8Array(src.length);
  for (const [a, b] of comentarios) for (let k = a; k < b; k++) if (src[k] !== '\n') mascara[k] = 1;
  const linhas = [];
  let ini = 0;
  for (;;) {
    const fim = src.indexOf('\n', ini);
    const f = fim < 0 ? src.length : fim;
    let tinhaComentario = false, ultimoCodigo = -1, temCodigo = false;
    let t = '';
    for (let k = ini; k < f; k++) {
      if (mascara[k]) { tinhaComentario = true; t += ' '; continue; }
      t += src[k];
      if (!/\s/.test(src[k])) { temCodigo = true; ultimoCodigo = k - ini; }
    }
    const linhaOriginalVazia = !/\S/.test(src.slice(ini, f));
    if (!(tinhaComentario && !temCodigo && !linhaOriginalVazia)) {
      // o que vem depois do último sinal de código, se tem comentário, é só comentário e espaço: sai
      let depois = false;
      for (let k = ini + ultimoCodigo + 1; k < f; k++) if (mascara[k]) { depois = true; break; }
      linhas.push(depois ? t.slice(0, ultimoCodigo + 1) : t);
    }
    if (fim < 0) break;
    ini = fim + 1;
  }
  return linhas.join('\n');
}

/** A folha de estilo sem comentário (fora dos textos entre aspas). */
export function cssSemComentarios(css) {
  let out = '', i = 0, q = null;
  while (i < css.length) {
    const c = css[i];
    if (q) { out += c; if (c === '\\') { out += css[i + 1] ?? ''; i += 2; continue; } if (c === q) q = null; i++; continue; }
    if (c === '"' || c === "'") { q = c; out += c; i++; continue; }
    if (c === '/' && css[i + 1] === '*') { const f = css.indexOf('*/', i + 2); i = f < 0 ? css.length : f + 2; out += ' '; continue; }
    out += c; i++;
  }
  return out.split('\n').map((l) => l.replace(/[ \t]+$/, '')).filter((l, k, a) => l !== '' || (k > 0 && a[k - 1] !== '')).join('\n');
}
