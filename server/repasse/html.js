// Repasse: o texto VISÍVEL de um HTML de carta (seção 1 do desenho; achados A01 e A02 do ataque da rodada 1).
// Puro: não lê arquivo, não chama nada, não importa nada. A regra é INVERTIDA: só fica o texto de elemento cujo estilo
// e atributos estão na lista do que se sabe visível; o que a lista não conhece sai, com a contagem `escondido`.
//   - abertura e fecho casam por pilha, como no navegador (o fecho é o do elemento aberto, não a primeira etiqueta igual);
//   - todo `<style>` do documento vale (lido antes, por etiqueta, classe e id); o que esconde GRUDA: basta uma regra,
//     um atributo ou um estilo que esconda. Esconder demais só tira texto da carta, com a marca, e o dono lê a carta
//     na caixa; o contrário (o navegador esconde e o texto chega ao modelo) é o que não pode acontecer;
//   - a cor do texto é comparada com a do fundo (o fundo de quem está por cima; sem fundo, branco): texto da cor do
//     fundo, ou quase, sai; cor que não se sabe ler também sai;
//   - folha de estilo de fora (`<link rel=stylesheet>`, `@import`): não se sabe o que ela esconde, então nada do HTML fica.
// Devolve { texto, escondido, escondido_com_texto }. As linhas dentro de `<blockquote>` saem com "> " (é assim que a citação
// aparece). `escondido_com_texto` não conta texto alternativo nem de dica: é o que a observação do envio não tolera.

const VAZIOS = new Set(['area', 'base', 'basefont', 'bgsound', 'br', 'col', 'embed', 'frame', 'hr', 'image', 'img', 'input', 'keygen', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
// conteúdo que o navegador não mostra como texto da página (ou que não se sabe mostrar): sai inteiro
const CRUS = new Set(['script', 'style', 'textarea', 'title', 'xmp', 'iframe', 'noembed', 'noframes', 'noscript', 'plaintext']);
// (o parêntese de rubi, `rp`, e o conteúdo de `progress` e `meter` o navegador não mostra)
const ESCONDE_POR_SI = new Set(['head', 'template', 'object', 'applet', 'audio', 'video', 'canvas', 'select', 'datalist', 'svg', 'math', 'map', 'rp', 'progress', 'meter', 'frameset']);
const ESCONDE_SEM_OPEN = new Set(['details', 'dialog']);
const BLOCOS = new Set(['address', 'article', 'aside', 'blockquote', 'center', 'dd', 'details', 'dialog', 'dir', 'div', 'dl', 'dt', 'fieldset', 'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hgroup', 'hr', 'li', 'main', 'menu', 'nav', 'ol', 'p', 'pre', 'section', 'summary', 'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'tr', 'ul', 'caption', 'legend', 'body', 'html']);
// quem fecha quem sem etiqueta de fecho (o mínimo do navegador; fechar a mais só esconderia demais)
const FECHA_SOZINHO = { p: new Set(['address', 'article', 'aside', 'blockquote', 'center', 'details', 'dialog', 'dir', 'div', 'dl', 'fieldset', 'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hgroup', 'hr', 'main', 'menu', 'nav', 'ol', 'p', 'pre', 'section', 'table', 'ul']), li: new Set(['li']), dt: new Set(['dt', 'dd']), dd: new Set(['dt', 'dd']), td: new Set(['td', 'th', 'tr']), th: new Set(['td', 'th', 'tr']), tr: new Set(['tr']), option: new Set(['option']) };

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', shy: '\u00ad', zwj: '\u200d', zwnj: '\u200c', lrm: '\u200e', rlm: '\u200f', ensp: '\u2002', emsp: '\u2003', thinsp: '\u2009', copy: '©', reg: '®', trade: '™', hellip: '…', mdash: '—', ndash: '–', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', laquo: '«', raquo: '»', bull: '•', middot: '·', euro: '€', deg: '°', ordf: 'ª', ordm: 'º', sect: '§', para: '¶', times: '×', divide: '÷', iexcl: '¡', iquest: '¿', aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', agrave: 'à', egrave: 'è', igrave: 'ì', ograve: 'ò', ugrave: 'ù', acirc: 'â', ecirc: 'ê', icirc: 'î', ocirc: 'ô', ucirc: 'û', atilde: 'ã', otilde: 'õ', ntilde: 'ñ', ccedil: 'ç', auml: 'ä', euml: 'ë', iuml: 'ï', ouml: 'ö', uuml: 'ü', Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Agrave: 'À', Acirc: 'Â', Ecirc: 'Ê', Ocirc: 'Ô', Atilde: 'Ã', Otilde: 'Õ', Ntilde: 'Ñ', Ccedil: 'Ç' };
/** As entidades de HTML, como o navegador as lê (nomeadas da lista, decimais e hexadecimais). */
export function semEntidades(s) {
  return String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);?/gi, (m, e) => {
    if (e[0] === '#') {
      const c = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(c) && c > 0 && c < 0x110000 && !(c >= 0xd800 && c <= 0xdfff) ? String.fromCodePoint(c) : '�';
    }
    if (!m.endsWith(';') && !['amp', 'lt', 'gt', 'quot', 'nbsp'].includes(e.toLowerCase())) return m; // sem ponto e vírgula, só as clássicas
    return ENTIDADES[e] ?? ENTIDADES[e.toLowerCase()] ?? m;
  });
}

// ---------------- CSS: o mínimo para saber o que esconde ----------------
const semComentarioCss = (s) => String(s).replace(/\/\*[\s\S]*?(\*\/|$)/g, ' ');
/** Os escapes do CSS (`d\isplay`, `\64 isplay`) viram o caractere: o navegador lê assim. */
const semEscapeCss = (s) => String(s).replace(/\\([0-9a-f]{1,6})\s?|\\\n|\\(.)/gi, (m, hex, ch) => {
  if (hex) { const c = parseInt(hex, 16); return c > 0 && c < 0x110000 && !(c >= 0xd800 && c <= 0xdfff) ? String.fromCodePoint(c) : '�'; }
  return ch ?? '';
});
/** As declarações de um bloco de estilo: [[propriedade, valor], ...], com comentário, escape e `!important` tirados. */
export function declaracoes(css) {
  const s = semComentarioCss(css);
  const fora = [];
  let atual = '';
  let aspas = null;
  let par = 0;
  for (const ch of s) {
    if (aspas) { if (ch === aspas) aspas = null; atual += ch; continue; }
    if (ch === '"' || ch === "'") { aspas = ch; atual += ch; continue; }
    if (ch === '(') par++;
    if (ch === ')') par = Math.max(0, par - 1);
    if (ch === ';' && !par) { fora.push(atual); atual = ''; continue; }
    atual += ch;
  }
  fora.push(atual);
  const lista = [];
  for (const d of fora) {
    const i = d.indexOf(':');
    if (i < 0) { if (d.trim()) lista.push(['', d.trim()]); continue; } // declaração que não se lê: conta como desconhecida
    const p = semEscapeCss(d.slice(0, i)).trim().toLowerCase();
    const v = semEscapeCss(d.slice(i + 1)).replace(/!\s*important\s*$/i, '').trim().toLowerCase();
    if (p) lista.push([p, v]);
  }
  return lista;
}

const NOMES_DE_COR = { black: '000000', silver: 'c0c0c0', gray: '808080', grey: '808080', white: 'ffffff', maroon: '800000', red: 'ff0000', purple: '800080', fuchsia: 'ff00ff', magenta: 'ff00ff', green: '008000', lime: '00ff00', olive: '808000', yellow: 'ffff00', navy: '000080', blue: '0000ff', teal: '008080', aqua: '00ffff', cyan: '00ffff', orange: 'ffa500', aliceblue: 'f0f8ff', antiquewhite: 'faebd7', aquamarine: '7fffd4', azure: 'f0ffff', beige: 'f5f5dc', bisque: 'ffe4c4', blanchedalmond: 'ffebcd', blueviolet: '8a2be2', brown: 'a52a2a', burlywood: 'deb887', cadetblue: '5f9ea0', chartreuse: '7fff00', chocolate: 'd2691e', coral: 'ff7f50', cornflowerblue: '6495ed', cornsilk: 'fff8dc', crimson: 'dc143c', darkblue: '00008b', darkcyan: '008b8b', darkgoldenrod: 'b8860b', darkgray: 'a9a9a9', darkgrey: 'a9a9a9', darkgreen: '006400', darkkhaki: 'bdb76b', darkmagenta: '8b008b', darkolivegreen: '556b2f', darkorange: 'ff8c00', darkorchid: '9932cc', darkred: '8b0000', darksalmon: 'e9967a', darkseagreen: '8fbc8f', darkslateblue: '483d8b', darkslategray: '2f4f4f', darkslategrey: '2f4f4f', darkturquoise: '00ced1', darkviolet: '9400d3', deeppink: 'ff1493', deepskyblue: '00bfff', dimgray: '696969', dimgrey: '696969', dodgerblue: '1e90ff', firebrick: 'b22222', floralwhite: 'fffaf0', forestgreen: '228b22', gainsboro: 'dcdcdc', ghostwhite: 'f8f8ff', gold: 'ffd700', goldenrod: 'daa520', greenyellow: 'adff2f', honeydew: 'f0fff0', hotpink: 'ff69b4', indianred: 'cd5c5c', indigo: '4b0082', ivory: 'fffff0', khaki: 'f0e68c', lavender: 'e6e6fa', lavenderblush: 'fff0f5', lawngreen: '7cfc00', lemonchiffon: 'fffacd', lightblue: 'add8e6', lightcoral: 'f08080', lightcyan: 'e0ffff', lightgoldenrodyellow: 'fafad2', lightgray: 'd3d3d3', lightgrey: 'd3d3d3', lightgreen: '90ee90', lightpink: 'ffb6c1', lightsalmon: 'ffa07a', lightseagreen: '20b2aa', lightskyblue: '87cefa', lightslategray: '778899', lightslategrey: '778899', lightsteelblue: 'b0c4de', lightyellow: 'ffffe0', limegreen: '32cd32', linen: 'faf0e6', mediumaquamarine: '66cdaa', mediumblue: '0000cd', mediumorchid: 'ba55d3', mediumpurple: '9370db', mediumseagreen: '3cb371', mediumslateblue: '7b68ee', mediumspringgreen: '00fa9a', mediumturquoise: '48d1cc', mediumvioletred: 'c71585', midnightblue: '191970', mintcream: 'f5fffa', mistyrose: 'ffe4e1', moccasin: 'ffe4b5', navajowhite: 'ffdead', oldlace: 'fdf5e6', olivedrab: '6b8e23', orangered: 'ff4500', orchid: 'da70d6', palegoldenrod: 'eee8aa', palegreen: '98fb98', paleturquoise: 'afeeee', palevioletred: 'db7093', papayawhip: 'ffefd5', peachpuff: 'ffdab9', peru: 'cd853f', pink: 'ffc0cb', plum: 'dda0dd', powderblue: 'b0e0e6', rebeccapurple: '663399', rosybrown: 'bc8f8f', royalblue: '4169e1', saddlebrown: '8b4513', salmon: 'fa8072', sandybrown: 'f4a460', seagreen: '2e8b57', seashell: 'fff5ee', sienna: 'a0522d', skyblue: '87ceeb', slateblue: '6a5acd', slategray: '708090', slategrey: '708090', snow: 'fffafa', springgreen: '00ff7f', steelblue: '4682b4', tan: 'd2b48c', thistle: 'd8bfd8', tomato: 'ff6347', turquoise: '40e0d0', violet: 'ee82ee', wheat: 'f5deb3', whitesmoke: 'f5f5f5', yellowgreen: '9acd32' };
const HERDA = 'herda';
const num = (s, max) => { const m = /^(-?\d*\.?\d+(?:e[-+]?\d+)?)(%?)$/.exec(String(s).trim()); if (!m) return NaN; const n = +m[1]; return m[2] ? (n / 100) * max : n; };
const hsl = (h, s, l) => { const k = (n) => (n + h / 30) % 12; const a = s * Math.min(l, 1 - l); return [0, 8, 4].map((n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))))); };
/** Uma cor de CSS: { r, g, b, a }, 'herda', ou null (não se sabe ler: quem chama esconde). */
export function lerCor(valor) {
  const v = String(valor || '').trim().toLowerCase();
  if (!v) return null;
  if (['inherit', 'unset', 'currentcolor', 'revert', 'revert-layer'].includes(v)) return HERDA;
  if (v === 'initial') return { r: 0, g: 0, b: 0, a: 1 };
  if (v === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  if (NOMES_DE_COR[v]) return lerCor(`#${NOMES_DE_COR[v]}`);
  let m = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(v);
  if (m) {
    const h = m[1].length <= 4 ? [...m[1]].map((c) => c + c).join('') : m[1];
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
  }
  m = /^(rgba?|hsla?)\(\s*([^)]*)\)$/.exec(v);
  if (!m) return null;
  const partes = m[2].replace(/\s*\/\s*/, ',').split(/\s*,\s*|\s+/).filter(Boolean);
  if (partes.length < 3 || partes.length > 4) return null;
  const a = partes[3] == null ? 1 : num(partes[3], 1);
  if (m[1].startsWith('rgb')) {
    const [r, g, b] = partes.slice(0, 3).map((p) => num(p, 255));
    if ([r, g, b, a].some((x) => !Number.isFinite(x))) return null;
    return { r: Math.max(0, Math.min(255, r)), g: Math.max(0, Math.min(255, g)), b: Math.max(0, Math.min(255, b)), a: Math.max(0, Math.min(1, a)) };
  }
  const hm = /^(-?\d*\.?\d+)(deg|turn|rad|grad)?$/.exec(partes[0]);
  if (!hm) return null;
  const graus = { turn: 360, rad: 180 / Math.PI, grad: 0.9 }[hm[2]] || 1;
  const h = (((+hm[1] * graus) % 360) + 360) % 360;
  const s = num(partes[1].endsWith('%') ? partes[1] : `${partes[1]}%`, 1);
  const l = num(partes[2].endsWith('%') ? partes[2] : `${partes[2]}%`, 1);
  if ([s, l, a].some((x) => !Number.isFinite(x))) return null;
  const [r, g, b] = hsl(h, Math.max(0, Math.min(1, s)), Math.max(0, Math.min(1, l)));
  return { r, g, b, a: Math.max(0, Math.min(1, a)) };
}
const sobre = (c, fundo) => ({ r: c.r * c.a + fundo.r * (1 - c.a), g: c.g * c.a + fundo.g * (1 - c.a), b: c.b * c.a + fundo.b * (1 - c.a), a: 1 });
const luz = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
/** O contraste entre a cor do texto e a do fundo (1 = iguais; 21 = preto no branco). */
export const contraste = (texto, fundo) => { const t = sobre(texto, fundo); const [a, b] = [luz(t), luz(fundo)].sort((x, y) => y - x); return (a + 0.05) / (b + 0.05); };
const CONTRASTE_MINIMO = 1.5; // abaixo disto o texto some no fundo (cinza claro de rodapé fica acima)
const BRANCO = { r: 255, g: 255, b: 255, a: 1 };
const PRETO = { r: 0, g: 0, b: 0, a: 1 };
const AZUL_DE_LINK = { r: 0, g: 0, b: 238, a: 1 };

/** Um comprimento em pixels (a base da letra é 16); NaN se não se sabe ler. `rel` é a base do % e do em. */
function px(valor, rel = 16) {
  const v = String(valor).trim();
  if (v === '0') return 0;
  const m = /^(-?\d*\.?\d+(?:e[-+]?\d+)?)(px|pt|pc|em|rem|ex|ch|%|vw|vh|vmin|vmax|cm|mm|in|q)$/.exec(v);
  if (!m) return NaN;
  const n = +m[1];
  return n * { px: 1, pt: 4 / 3, pc: 16, em: rel, rem: 16, ex: rel / 2, ch: rel / 2, '%': rel / 100, vw: 10, vh: 10, vmin: 10, vmax: 10, cm: 37.8, mm: 3.78, in: 96, q: 0.945 }[m[2]];
}
const TAMANHOS = { 'xx-small': 9, 'x-small': 10, small: 13, medium: 16, large: 18, 'x-large': 24, 'xx-large': 32, 'xxx-large': 48 };
function tamanhoDaLetra(valor, pai) {
  const v = String(valor).trim();
  if (TAMANHOS[v]) return TAMANHOS[v];
  if (v === 'smaller') return pai * 0.83;
  if (v === 'larger') return pai * 1.2;
  if (['inherit', 'unset', 'revert', 'initial'].includes(v)) return v === 'initial' ? 16 : pai;
  return px(v, pai);
}
const LETRA_MINIMA = 6; // em pixels: abaixo disto a letra não se lê
const OPACIDADE_MINIMA = 0.5;
const LONGE = 2000; // deslocamento em pixels que tira o texto da tela
const NEGATIVO = -50;

// propriedades que não escondem texto, qualquer que seja o valor
const LIVRES = new Set(['font-family', 'font-weight', 'font-style', 'font-variant', 'font-variant-ligatures', 'font-variant-caps', 'font-variant-numeric', 'font-stretch', 'font-kerning', 'font-feature-settings', 'font-optical-sizing', 'text-decoration', 'text-decoration-line', 'text-decoration-color', 'text-decoration-style', 'text-decoration-thickness', 'text-decoration-skip-ink', 'text-underline-offset', 'text-underline-position', 'text-align', 'text-align-last', 'text-justify', 'vertical-align', 'word-break', 'word-wrap', 'overflow-wrap', 'hyphens', 'tab-size', 'list-style', 'list-style-type', 'list-style-position', 'list-style-image', 'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'padding-block', 'padding-inline', 'background-image', 'background-repeat', 'background-position', 'background-position-x', 'background-position-y', 'background-size', 'background-attachment', 'background-origin', 'border-radius', 'border-top-left-radius', 'border-top-right-radius', 'border-bottom-left-radius', 'border-bottom-right-radius', 'box-shadow', 'box-sizing', 'cursor', 'text-transform', 'direction', 'unicode-bidi', 'table-layout', 'border-collapse', 'border-spacing', 'caption-side', 'empty-cells', 'float', 'clear', 'min-width', 'min-height', 'text-shadow', 'text-overflow', 'text-rendering', 'quotes', 'page-break-before', 'page-break-after', 'page-break-inside', 'break-before', 'break-after', 'break-inside', 'orphans', 'widows', 'user-select', 'pointer-events', 'resize', 'line-height', 'z-index', 'isolation', 'transition', 'transition-property', 'transition-duration', 'transition-delay', 'transition-timing-function', 'will-change', 'contain', 'writing-mode', 'text-orientation', 'object-fit', 'object-position', 'aspect-ratio', 'image-rendering', 'accent-color', 'caret-color', 'color-scheme', 'supported-color-schemes', 'appearance', 'border-image', 'outline', 'outline-color', 'outline-style', 'outline-width', 'outline-offset', 'flex', 'flex-direction', 'flex-wrap', 'flex-flow', 'flex-grow', 'flex-shrink', 'flex-basis', 'align-items', 'align-content', 'align-self', 'justify-content', 'justify-items', 'justify-self', 'place-items', 'place-content', 'place-self', 'gap', 'row-gap', 'column-gap', 'order', 'grid', 'grid-template', 'grid-template-columns', 'grid-template-rows', 'grid-template-areas', 'grid-area', 'grid-column', 'grid-row', 'grid-column-start', 'grid-column-end', 'grid-row-start', 'grid-row-end', 'grid-auto-flow', 'grid-auto-rows', 'grid-auto-columns', 'columns', 'column-count', 'column-width', 'column-rule', 'column-span', 'counter-reset', 'counter-increment', 'speak', 'speak-as', 'perspective', 'perspective-origin', 'backface-visibility', 'transform-origin', 'transform-style', 'backdrop-filter', 'scroll-behavior', 'touch-action', 'text-size-adjust', '-webkit-text-size-adjust', '-ms-text-size-adjust', '-moz-text-size-adjust', '-webkit-font-smoothing', '-moz-osx-font-smoothing', '-ms-interpolation-mode', '-webkit-tap-highlight-color', '-webkit-appearance', '-moz-appearance', '-webkit-text-stroke', '-webkit-text-stroke-width', '-webkit-text-stroke-color', '-webkit-border-radius', '-moz-border-radius', '-webkit-box-shadow', '-webkit-box-sizing', 'mso-line-height-rule', 'mso-table-lspace', 'mso-table-rspace', 'mso-padding-alt', 'mso-margin-top-alt', 'mso-margin-bottom-alt', 'mso-style-priority', 'mso-ansi-language', 'mso-fareast-language', 'mso-bidi-language', 'mso-font-alt', 'mso-generic-font-family', 'mso-ascii-font-family', 'mso-hansi-font-family', 'mso-bidi-font-family', 'mso-fareast-font-family', 'mso-border-alt', 'mso-text-raise', 'mso-color-alt', 'mso-highlight', 'mso-element', 'mso-height-rule', 'mso-width-percent', 'mso-width-relative', 'mso-height-relative', 'mso-position-horizontal', 'mso-position-vertical', 'mso-wrap-style', 'mso-line-height-alt', 'mso-style-type', 'mso-style-name', 'mso-style-link', 'mso-margin-top-alt', 'mso-list', 'mso-level-number-format', 'mso-level-text', 'mso-level-tab-stop', 'mso-level-number-position', 'mso-cellspacing', 'mso-yfti-tbllook', 'mso-yfti-irow', 'mso-yfti-firstrow', 'mso-yfti-lastrow', 'mso-padding-bottom-alt', 'mso-padding-top-alt', 'mso-pagination', 'mso-layout-grid-align', 'mso-ligatures', 'mso-no-proof', 'mso-spacerun', 'mso-tab-count', 'mso-special-character', 'mso-field-code',
  'nbsp-mode', 'line-break', 'user-modify', 'text-decorations-in-effect', 'text-decoration-skip', 'font-synthesis', 'font-display', 'locale', 'print-color-adjust', 'color-adjust', 'forced-color-adjust', 'paint-order', 'overscroll-behavior', 'scrollbar-width', 'scrollbar-color', 'scrollbar-gutter', 'border-horizontal-spacing', 'border-vertical-spacing', 'text-emphasis', 'text-emphasis-style', 'text-emphasis-color', 'text-emphasis-position', 'ruby-position', 'ruby-align', 'hanging-punctuation', 'text-wrap', 'text-wrap-mode', 'text-wrap-style', 'white-space-collapse', 'text-spacing-trim', 'font-variant-east-asian', 'font-variant-position', 'font-variant-alternates', 'font-language-override', 'font-palette', 'font-size-adjust', 'box-decoration-break', 'text-combine-upright', 'min-inline-size', 'min-block-size', 'margin-trim', 'image-orientation', 'shape-outside', 'shape-margin', 'shape-image-threshold']);
const SO_NONE = new Set(['line-clamp', 'transform', 'translate', 'scale', 'rotate', '-webkit-transform', '-ms-transform', '-moz-transform', 'filter', '-webkit-filter', 'mask', 'mask-image', '-webkit-mask', '-webkit-mask-image', 'animation', 'animation-name', '-webkit-animation', '-webkit-animation-name']);
const BORDA = /^border(-(top|right|bottom|left|block|inline)(-(start|end))?)?(-(width|style|color))?$/;
const DESLOCA = new Set(['top', 'left', 'right', 'bottom', 'inset', 'inset-block', 'inset-inline', 'margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'margin-block', 'margin-inline', 'margin-block-start', 'margin-block-end', 'margin-inline-start', 'margin-inline-end', 'text-indent']);
const MEDIDA = new Set(['height', 'max-height', 'width', 'max-width', 'block-size', 'inline-size', 'max-block-size', 'max-inline-size']);

/**
 * Uma declaração: aplica ao estado do elemento (cor, fundo, opacidade, letra) e diz se esconde. O que não se sabe
 * ler esconde. `est` já tem `pai` (o estado de quem está por cima).
 */
function aplicar(p, v, est) {
  if (!p) return true; // declaração sem forma
  if (LIVRES.has(p) || BORDA.test(p)) return false;
  if (p === 'content') return !['normal', 'none', 'inherit', 'initial', 'unset'].includes(v); // fora de pseudoelemento, `content` troca o elemento
  // prefixo de navegador: vale a regra da propriedade sem ele (a cor de preenchimento é cor, conferida abaixo)
  if (p !== '-webkit-text-fill-color' && /^-(webkit|moz|ms|o)-/.test(p)) return aplicar(p.replace(/^-(webkit|moz|ms|o)-/, ''), v, est);
  if (p === 'display') return v === 'none';
  if (p === 'visibility') return !['visible', 'inherit', 'initial', 'unset', 'revert'].includes(v);
  if (p === 'content-visibility') return v === 'hidden';
  if (p === 'mso-hide') return v !== 'none';
  if (p === 'opacity' || p === 'zoom') {
    if (['inherit', 'initial', 'unset', 'normal', 'reset', 'revert'].includes(v)) return false;
    const n = num(v, 1);
    if (!Number.isFinite(n)) return true;
    est.opacidade = Math.min(est.opacidade, est.pai.opacidade * n); // multiplica: o filho não fica mais visível que o pai
    return false;
  }
  if (p === 'position') return ['absolute', 'fixed'].includes(v) || !['static', 'relative', 'sticky', 'inherit', 'initial', 'unset', 'revert'].includes(v);
  if (DESLOCA.has(p)) {
    for (const t of v.split(/\s+/)) {
      if (['auto', 'inherit', 'initial', 'unset', 'revert', 'hanging', 'each-line'].includes(t)) continue;
      const n = px(t, est.pai.letra);
      if (!Number.isFinite(n) || n <= NEGATIVO || n >= LONGE) return true;
    }
    return false;
  }
  if (p === 'letter-spacing' || p === 'word-spacing') {
    if (['normal', 'inherit', 'initial', 'unset', 'revert'].includes(v)) return false;
    const n = px(v, est.pai.letra);
    return !Number.isFinite(n) || n <= -2;
  }
  if (MEDIDA.has(p)) {
    if (['auto', 'none', 'inherit', 'initial', 'unset', 'revert', 'fit-content', 'max-content', 'min-content'].includes(v)) return false;
    const n = px(v, 100); // % de algo: fica pelo número
    if (/height|block-size/.test(p)) est.alturaLimitada = true; // com o transbordo cortado, o que passa da altura some
    return !Number.isFinite(n) || n <= 1;
  }
  if (p === 'overflow' || p === 'overflow-x' || p === 'overflow-y' || p === 'overflow-block' || p === 'overflow-inline') {
    if (!v.split(/\s+/).every((t) => ['visible', 'inherit', 'initial', 'unset', 'revert'].includes(t))) est.corta = true;
    return false;
  }
  if (p === 'white-space' || p === 'text-wrap' || p === 'text-wrap-mode') {
    if (/nowrap|pre(?!-wrap|-line)/.test(v)) est.semQuebra = true; // linha que não quebra: com corte, o resto da linha some
    return false;
  }
  if (p === 'font-size' || p === 'font') {
    // o tamanho da letra não gruda: o filho pode voltar a um tamanho que se lê (o "font-size:0" de molde de e-mail)
    let t = v;
    if (p === 'font') {
      if (['inherit', 'initial', 'unset', 'revert', 'caption', 'icon', 'menu', 'message-box', 'small-caption', 'status-bar'].includes(v)) return false;
      t = (v.replace(/"[^"]*"|'[^']*'/g, ' ').split(/\s+/).find((x) => /^(\d|\.\d|xx?x?-(small|large)|small|medium|large|smaller|larger)/.test(x)) || '').split('/')[0];
      if (!t) return true;
    }
    const n = tamanhoDaLetra(t, est.pai.letra);
    if (!Number.isFinite(n)) return true;
    est.letraPropria = est.letraPropria == null ? n : Math.min(est.letraPropria, n);
    return false;
  }
  if (p === 'color' || p === '-webkit-text-fill-color') {
    const c = lerCor(v);
    if (c === null) return true;
    if (c !== HERDA) est.cores.push(c);
    return false;
  }
  if (p === 'background' || p === 'background-color') {
    if (['none', 'inherit', 'initial', 'unset', 'revert', 'transparent'].includes(v)) return false;
    if (/\bcurrentcolor\b/.test(v)) { est.fundoDaCor = true; return false; } // fundo da cor do texto: texto some
    const t = v.replace(/url\([^)]*\)/g, ' ').match(/#[0-9a-f]{3,8}\b|(?:rgba?|hsla?)\([^)]*\)|\b[a-z]+\b/g) || [];
    for (const x of t) {
      const c = lerCor(x);
      if (c && c !== HERDA) { if (c.a > 0) est.fundos.push(c); break; }
    }
    return false;
  }
  if (p === 'clip') return v !== 'auto';
  if (p === 'clip-path' || p === '-webkit-clip-path') return v !== 'none';
  if (p === 'mix-blend-mode') return v !== 'normal';
  if (SO_NONE.has(p)) return v !== 'none';
  if (/^mso-/.test(p)) return false; // as outras do programa de e-mail de mesa não escondem (mso-hide foi conferida acima)
  return true; // propriedade fora da lista: não se sabe se esconde
}

// ---------------- a folha de estilo do documento ----------------
/** As regras de todo `<style>`: [{ alvos: [{ tag, ids, classes }], decls }]. `@media` e afins valem por inteiro. */
function lerFolhas(html) {
  const regras = [];
  let externo = false;
  for (const m of String(html).matchAll(/<style\b[^>]*>([\s\S]*?)(<\/style\s*>|$)/gi)) {
    const css = semComentarioCss(m[1]);
    if (/@import\b/i.test(css)) externo = true;
    blocos(css, regras);
  }
  if (/<link\b[^>]*\brel\s*=\s*["']?[^"'>]*stylesheet/i.test(String(html))) externo = true;
  return { regras, externo };
}
function blocos(css, regras, fundura = 0) {
  if (fundura > 8) return;
  let i = 0;
  while (i < css.length) {
    const abre = css.indexOf('{', i);
    if (abre < 0) break;
    const preludio = css.slice(i, abre).replace(/^[\s;}]+/, '').trim();
    let nivel = 1;
    let j = abre + 1;
    for (; j < css.length && nivel; j++) { if (css[j] === '{') nivel++; else if (css[j] === '}') nivel--; }
    const corpo = css.slice(abre + 1, j - 1);
    i = j;
    if (/^@(font-face|page|(-webkit-|-moz-)?keyframes|counter-style|property|font-feature-values|font-palette-values|namespace|charset)\b/i.test(preludio)) continue; // sem regra de estilo dentro (a animação já esconde por si)
    if (preludio.startsWith('@')) { blocos(corpo, regras, fundura + 1); continue; } // @media, @supports, @layer, @scope, @container e o que vier: vale por inteiro
    const alvos = semEscapeCss(preludio).split(',').map(alvoDoSeletor).filter(Boolean);
    if (alvos.length) regras.push({ alvos, decls: declaracoes(corpo) });
  }
}
/** O último seletor composto (o que casa com o elemento); atributo e pseudoclasse contam como satisfeitos (casa a mais). */
function alvoDoSeletor(s) {
  const limpo = s.replace(/\[[^\]]*\]/g, '').replace(/\([^)]*\)/g, '').trim().toLowerCase();
  if (!limpo) return { tag: null, ids: [], classes: [] };
  const ultimo = limpo.split(/\s*[>+~]\s*|\s+/).filter(Boolean).pop() || '';
  const tag = (/^([a-z][\w-]*|\*)/.exec(ultimo) || [])[1];
  return { tag: tag && tag !== '*' ? tag : null, ids: [...ultimo.matchAll(/#([\w-]+)/g)].map((x) => x[1]), classes: [...ultimo.matchAll(/\.([\w-]+)/g)].map((x) => x[1]) };
}
const casa = (alvo, el) => (!alvo.tag || alvo.tag === el.tag) && alvo.ids.every((i) => el.id === i) && alvo.classes.every((c) => el.classes.includes(c));

// ---------------- a página, em pilha ----------------
function atributos(texto) {
  const fora = [];
  for (const m of String(texto).matchAll(/([^\s"'>\/=]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s>]+))?/g)) {
    const v = m[2] == null ? '' : m[2].replace(/^["']|["']$/g, '');
    fora.push([m[1].toLowerCase(), semEntidades(v)]);
  }
  return fora;
}
const TAMANHO_DA_FONT = { 1: 10, 2: 13, 3: 16, 4: 18, 5: 24, 6: 32, 7: 48 };

/**
 * O estado de um elemento novo: herda do pai e aplica atributos, regras da folha e estilo (o que esconde gruda).
 * A cor, o fundo e o tamanho da letra não grudam: são conferidos na hora do texto, com os do próprio elemento.
 */
function estadoDe(tag, attrs, pai, folha) {
  const est = { pai, escondido: pai.escondido, opacidade: pai.opacidade, letra: pai.letra, letraPropria: null, cores: [], fundos: [], coresDeLink: pai.coresDeLink || [], contado: pai.escondido ? pai.contado : false };
  const esconde = () => { if (!est.escondido) { est.escondido = true; est.contado = false; } };
  if (ESCONDE_POR_SI.has(tag)) esconde();
  const tem = (n) => attrs.some(([k]) => k === n);
  if (ESCONDE_SEM_OPEN.has(tag) && !tem('open')) esconde();
  if (folha.externo) esconde();
  for (const [k, v] of attrs) {
    if (k === 'hidden') esconde();
    else if (k === 'aria-hidden' && v.trim().toLowerCase() === 'true') esconde();
    else if (k === 'color' && tag === 'font') { const c = lerCor(v.trim()) || lerCor(`#${v.trim()}`); if (c === null) esconde(); else if (c !== HERDA) est.cores.push(c); }
    else if (k === 'bgcolor') { const c = lerCor(v.trim()) || lerCor(`#${v.trim()}`); if (c && c !== HERDA && c.a > 0) est.fundos.push(c); }
    else if (k === 'size' && tag === 'font') { const n = TAMANHO_DA_FONT[String(v).trim()]; if (n) est.letraPropria = n; }
    // a cor do texto e a dos links postas no <body> por atributo (o jeito antigo, que os programas de e-mail respeitam)
    else if (k === 'text' && tag === 'body') { const c = lerCor(v.trim()) || lerCor(`#${v.trim()}`); if (c === null) esconde(); else if (c !== HERDA) est.cores.push(c); }
    else if (['link', 'vlink', 'alink'].includes(k) && tag === 'body') { const c = lerCor(v.trim()) || lerCor(`#${v.trim()}`); if (c === null) esconde(); else if (c !== HERDA) est.coresDeLink = [...est.coresDeLink, c]; }
  }
  if (tag === 'small' || tag === 'sub' || tag === 'sup') est.letraPropria = pai.letra * 0.83;
  if (folha.regras.length) {
    const el = { tag, id: (attrs.find(([k]) => k === 'id') || [])[1]?.trim().toLowerCase() || null, classes: ((attrs.find(([k]) => k === 'class') || [])[1] || '').toLowerCase().split(/\s+/).filter(Boolean) };
    for (const r of folha.regras) if (r.alvos.some((a) => casa(a, el))) for (const [p, v] of r.decls) if (aplicar(p, v, est)) esconde();
  }
  for (const [k, v] of attrs) if (k === 'style') for (const [p, val] of declaracoes(v)) if (aplicar(p, val, est)) esconde();
  // transbordo cortado com altura limitada, ou com linha que não quebra: o que passa some (não se sabe o quanto)
  if (est.corta && (est.alturaLimitada || est.semQuebra)) esconde();
  // a cor e o fundo: os do próprio elemento, senão os de cima (o link tem a cor dele, a do navegador ou a do <body>)
  if (!est.cores.length) est.cores = tag === 'a' ? [AZUL_DE_LINK, ...est.coresDeLink] : pai.cores;
  if (est.fundoDaCor) est.fundos.push(...est.cores.map((c) => ({ ...c, a: 1 })));
  est.fundos = est.fundos.length ? est.fundos.flatMap((f) => (f.a < 1 ? pai.fundos.map((pf) => sobre(f, pf)) : [f])) : pai.fundos;
  if (est.letraPropria != null) est.letra = est.letraPropria;
  return est;
}
/** O texto deste elemento se lê? (cor longe do fundo, letra de tamanho que se lê, opacidade). */
function seLe(est) {
  if (est.seLe != null) return est.seLe;
  const cores = est.cores.length * est.fundos.length <= 36 && !est.cores.some((c) => est.fundos.some((f) => contraste(c, f) < CONTRASTE_MINIMO));
  est.seLe = !est.escondido && cores && est.letra >= LETRA_MINIMA && est.opacidade >= OPACIDADE_MINIMA;
  return est.seLe;
}

/** O comentário condicional do Outlook só com os marcadores (`[if !mso]><!`, `<![endif]`) não tem texto. */
const semMarcadorCondicional = (c) => String(c).replace(/\[if [^\]]*\]>|<!\[endif\]|^\s*<!\s*$|<!\s*$/gi, '').replace(/<[^>]*>/g, '');

/**
 * O texto visível do HTML e quantos trechos escondidos saíram (comentário com texto, elemento escondido com texto,
 * texto alternativo e de dica). `<br>` e fim de bloco viram quebra de linha; dentro de `<blockquote>`, "> ".
 */
export function textoVisivelDoHtml(html) {
  const s = String(html ?? '');
  const folha = lerFolhas(s);
  const raiz = { escondido: false, opacidade: 1, letra: 16, cores: [PRETO], fundos: [BRANCO], contado: false };
  raiz.pai = raiz;
  const pilha = [{ tag: '#raiz', est: raiz }];
  let escondido = 0;
  let comTexto = 0; // trechos escondidos que tinham texto (comentário, elemento, conteúdo cru), sem o texto alternativo e de dica
  let saida = '';
  let inicioDeLinha = true;
  let citacao = 0;
  let pre = 0;
  const quebra = () => { saida += '\n'; inicioDeLinha = true; };
  const quebraDeBloco = () => { if (!inicioDeLinha) quebra(); }; // fim e começo de bloco: uma quebra só
  const escrever = (t) => {
    t.split('\n').forEach((parte, n) => {
      if (n > 0) quebra();
      let x = pre ? parte : parte.replace(/[\t\r\f ]+/g, ' ');
      if (inicioDeLinha) { if (!pre) x = x.replace(/^ +/, ''); if (!x) return; saida += '> '.repeat(citacao); inicioDeLinha = false; }
      saida += x;
    });
  };
  const topo = () => pilha[pilha.length - 1];
  const texto = (t) => {
    const est = topo().est;
    if (seLe(est)) { escrever(pre ? t : t.replace(/\s+/g, ' ')); return; }
    if (/\S/.test(t) && !est.contado) { est.contado = true; escondido++; comTexto++; }
  };
  const fechar = (k) => {
    while (pilha.length > k) {
      const e = pilha.pop();
      if (BLOCOS.has(e.tag)) quebraDeBloco();
      if (e.tag === 'blockquote') citacao = Math.max(0, citacao - 1);
      if (e.tag === 'pre') pre = Math.max(0, pre - 1);
    }
  };
  const re = /<!--([\s\S]*?)(?:-->|$)|<!\[CDATA\[([\s\S]*?)(?:\]\]>|$)|<![^>]*>|<\?[^>]*>|<\/([a-zA-Z][^\s/>]*)[^>]*>|<([a-zA-Z][^\s/>]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|<\/[^a-zA-Z>][^>]*>/y;
  let i = 0;
  while (i < s.length) {
    const lt = s.indexOf('<', i);
    const ate = lt < 0 ? s.length : lt;
    if (ate > i) { texto(semEntidades(s.slice(i, ate))); i = ate; continue; }
    re.lastIndex = i;
    const m = re.exec(s);
    if (!m) {
      // "<" seguido de letra, "/", "!" ou "?" que não fecha: o navegador descarta a etiqueta e o que vem nela; o resto
      // não se sabe ler, e sai inteiro (escondido). "<" solto ("preço < 10") é texto.
      if (/[a-zA-Z\/!?]/.test(s[i + 1] || '')) { if (/\S/.test(s.slice(i))) { escondido++; comTexto++; } break; }
      texto('<'); i++; continue;
    }
    i = re.lastIndex;
    if (m[1] != null || m[2] != null) { if (/\S/.test(semMarcadorCondicional(m[1] ?? m[2]))) { escondido++; comTexto++; } continue; } // comentário com texto (o do Outlook também) e CDATA
    if (m[3] != null) { // fecho: fecha até o elemento aberto de mesmo nome, se houver (o primeiro de cima para baixo)
      const nome = m[3].toLowerCase();
      if (nome === 'br') { if (seLe(topo().est)) quebra(); continue; }
      const k = pilha.map((e) => e.tag).lastIndexOf(nome);
      if (k > 0) fechar(k);
      continue;
    }
    if (m[4] == null) continue; // <!DOCTYPE>, <? ?>, fecho sem nome
    const nome = m[4].toLowerCase();
    const attrs = atributos(m[5] || '');
    escondido += attrs.filter(([k, v]) => (k === 'alt' || k === 'title') && v.trim()).length; // texto alternativo e de dica nunca entram
    if (nome === 'br') { if (seLe(topo().est)) quebra(); continue; }
    while (pilha.length > 1 && FECHA_SOZINHO[topo().tag]?.has(nome)) fechar(pilha.length - 1); // o <p> não guarda bloco; o <li> fecha o anterior
    const est = estadoDe(nome, attrs, topo().est, folha);
    if (VAZIOS.has(nome)) { if (nome === 'hr' && seLe(est)) quebraDeBloco(); continue; }
    if (CRUS.has(nome)) {
      const fim = new RegExp(`</${nome}\\s*>`, 'ig');
      fim.lastIndex = i;
      const f = nome === 'plaintext' ? null : fim.exec(s);
      if (nome !== 'style' && /\S/.test(s.slice(i, f ? f.index : s.length))) { escondido++; comTexto++; }
      i = f ? fim.lastIndex : s.length;
      continue;
    }
    if (BLOCOS.has(nome)) quebraDeBloco();
    pilha.push({ tag: nome, est });
    if (nome === 'blockquote') citacao++;
    if (nome === 'pre') pre++;
  }
  return { texto: saida.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim(), escondido, escondido_com_texto: comTexto };
}
