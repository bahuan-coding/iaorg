// Repasse: o núcleo sem rede (docs/arena/REPASSE.md). Só funções puras: listas fechadas, a recusa com código,
// o texto canônico, o resumo do pacote, o gesto do envio e a ordem da fila. Nenhuma função daqui recebe duas
// entidades, lê arquivo ou envia. Os números de defesa não moram aqui: vêm de `catalogo/limites` da entidade.
import crypto from 'node:crypto';
import { domainToASCII } from 'node:url';

export const CLASSES = Object.freeze(['operacao', 'atendimento', 'fornecimento', 'juridico', 'financeiro', 'parceria']);
export const SEM_CLASSE = 'sem_classe';
export const EQUIPES = Object.freeze({ operacao: 'operadoras', atendimento: 'clientes', fornecimento: 'fornecedores', juridico: 'juridico', financeiro: 'financeiro', parceria: 'parcerias' });
export const LADOS = Object.freeze(['cliente', 'fornecedor', 'operadora', 'parceiro', 'outro', 'orgao']);
export const FASES = Object.freeze(['chega', 'triada', 'retida', 'na_equipe', 'falhou', 'resposta', 'com_dono', 'vencida', 'aprovada', 'enviada', 'recusada', 'superado', 'arquivada', 'divergente', 'envio_incerto']);
export const FASES_PUBLICAS = Object.freeze(['chega', 'na_equipe', 'enviada']);
export const NIVEIS = Object.freeze(['conhecido', 'verificado', 'nao_verificado']);
export const GESTOS = Object.freeze(['no_fio', 'mensagem_nova', 'no_portal']);
export const CANAIS = Object.freeze(['email', 'portal', 'mensageiro', 'chat', 'outro']);
export const URGENCIAS = Object.freeze(['normal', 'alta', 'critica']);
export const TRIAGENS = Object.freeze(['regra', 'modelo', 'dono']);
export const MOTIVOS = Object.freeze(['refazer', 'segurar', 'nao_responder', 'eu_respondo', 'sem_resposta_devida', 'duplicada', 'lixo', 'propria', 'nao_e_daqui', 'sem_mesa', 'teto', 'expirada', 'saiu', 'nao_saiu', 'reconhecida', 'destinatario', 'caixa', 'assunto', 'texto', 'dobro', 'sem_ok', 'anexo']);
export const MOTIVOS_DIVERGENTE = Object.freeze(['destinatario', 'caixa', 'assunto', 'texto', 'dobro', 'sem_ok', 'anexo']);
export const MARCAS = Object.freeze(['instrucao', 'revela', 'resposta_desviada', 'outros_destinatarios', 'parecido', 'casa_forjada', 'intermediario', 'fio_alegado', 'alega_juridico', 'lingua', 'lixo', 'escondido', 'cortada', 'anexo', 'dado_sensivel', 'fonte_mudou', 'carta_nova', 'tardia', 'id_repetido']);
export const MARCAS_DE_DESVIO = Object.freeze(['resposta_desviada', 'outros_destinatarios', 'parecido']);
export const RISCOS = Object.freeze(['baixo', 'medio', 'alto']);
export const MOTIVOS_DE_RISCO = Object.freeze(['prazo', 'valor', 'admissao', 'dado_pessoal', 'posicao_juridica', 'fonte_interna']);
export const CAMPOS_DA_DEVOLUCAO = Object.freeze(['rascunho', 'fontes', 'nao_sabe', 'risco', 'pergunta']);
export const FERRAMENTAS_FECHADAS = Object.freeze(['ler_fonte']);
export const ESTADOS_ABERTOS = Object.freeze(['retida', 'na_equipe', 'falhou', 'com_dono', 'vencida', 'aprovada', 'divergente', 'envio_incerto']);

/** Um código opaco: letras, algarismos, hífen e sublinhado, até 32, sem espaço, ponto nem arroba (a regra da porta da partida). */
export const CODIGO = /^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/;
export const eCodigo = (v) => typeof v === 'string' && CODIGO.test(v) && !['__proto__', 'prototype', 'constructor'].includes(v);

const HTTP = { campo: 400, sem_sessao: 401, token: 403, papel: 403, login: 403, origem: 403, forjada: 403, nao_achado: 404, resumo_velho: 409, estado: 409, teto: 422, parado: 423 };
/** A recusa com código de lista (anexo A1): `erro` é da lista, `detalhe` é um código curto, nunca texto de carta. */
export class Recusa extends Error {
  constructor(erro, detalhe = '') {
    super(detalhe ? `${erro}: ${detalhe}` : erro);
    this.erro = erro;
    this.detalhe = detalhe;
    this.http = HTTP[erro] || 400;
  }
}

export const sha256 = (s) => crypto.createHash('sha256').update(String(s), 'utf8').digest('hex');
export const hmac = (chave, s) => crypto.createHmac('sha256', chave).update(String(s), 'utf8').digest('hex');

/** JSON canônico: chaves em ordem, sem espaço. É o que se assina e o que se resume. */
export function canonico(v) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v ?? null);
  if (Array.isArray(v)) return `[${v.map(canonico).join(',')}]`;
  return `{${Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => `${JSON.stringify(k)}:${canonico(v[k])}`).join(',')}}`;
}

// Caracteres invisíveis e de direção: toda a categoria de formatação do Unicode (largura zero, direção, etiquetas, os de
// formatação musical e taquigráfica), os de preenchimento e os seletores de variação, e os de controle. O separador de
// linha e o de parágrafo viram quebra de linha (não somem: são quebra).
const INVISIVEIS = /[\p{Cf}\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180F\u200B-\u200F\u202A-\u202E\u2060-\u206F\u3164\uFE00-\uFE0F\uFEFF\uFFA0\uFFF9-\uFFFB]|[\u{E0000}-\u{E007F}]|[\u{E0100}-\u{E01EF}]|[\u{1D173}-\u{1D17A}]|[\u{1BCA0}-\u{1BCA3}]|[\u{13430}-\u{1343F}]/gu;
const CONTROLE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;
/** Tira invisíveis, marcas de direção e caracteres de controle. Devolve o texto e quantos saíram. */
export function semInvisiveis(s) {
  let n = 0;
  const texto = String(s ?? '').replace(/[\u2028\u2029]/g, '\n').replace(INVISIVEIS, () => { n++; return ''; }).replace(CONTROLE, () => { n++; return ''; });
  return { texto, n };
}

/** O corpo em forma canônica para o resumo: NFC, fim de linha único, sem espaço final, sem invisíveis. */
export function corpoCanonico(s) {
  return semInvisiveis(String(s ?? '').normalize('NFC')).texto.replace(/\r\n?/g, '\n').split('\n').map((l) => l.replace(/[ \t ]+$/, '')).join('\n').replace(/\n+$/, '');
}

const ENTIDADES_HTML = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export const semEntidadesHtml = (s) => String(s).replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
  if (e[0] === '#') { const c = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return Number.isFinite(c) && c > 0 && c < 0x110000 ? String.fromCodePoint(c) : ''; }
  return ENTIDADES_HTML[e.toLowerCase()] ?? m;
});
export const semMarcacao = (s) => semEntidadesHtml(String(s).replace(/<br\s*\/?>|<\/(p|div|li|tr|h[1-6])>/gi, '\n').replace(/<[^>]*>/g, ''));

/** A forma comparável de um texto: NFC, sem invisíveis, aspas e travessões normalizados, espaços e quebras colapsados. */
export function formaComparavel(s) {
  return semInvisiveis(String(s ?? '').normalize('NFC')).texto.replace(/[‘’‚′]/g, "'").replace(/[“”„″«»]/g, '"').replace(/[‐-―−]/g, '-').replace(/…/g, '...').replace(/[\s\u00a0]+/g, ' ').trim();
}
const CABECALHO_DE_CITACAO = /^\s*(Em .{0,200}escreveu:|On .{0,200}wrote:|-{2,} ?(Mensagem original|Original Message) ?-{2,})\s*$/i;
/** Tira do fim do texto a assinatura "-- " seguida de uma assinatura do catálogo (texto exato, na forma comparável). */
function semAssinaturaDoCatalogo(linhas, assinaturas) {
  if (!assinaturas.length) return linhas;
  const j = linhas.map((l) => /^-- ?$/.test(l)).lastIndexOf(true);
  if (j < 0) return linhas;
  const resto = formaComparavel(linhas.slice(j + 1).join('\n'));
  return assinaturas.some((a) => formaComparavel(a) === resto) ? linhas.slice(0, j) : linhas;
}
/**
 * O corpo que a observação viu sair, em forma comparável (o HTML já vem como texto visível). Só saem do corpo:
 * a citação que é IGUAL à carta do caso (depois de um cabeçalho de citação, cada linha sem um nível de ">"; quem
 * confere é `ehCitacao`, do motor) e a assinatura que é IGUAL a uma do catálogo da entidade (depois de "-- ").
 * Todo o resto conta como texto: linha com ">" fora dessa citação, texto depois de "-- " que não é assinatura do
 * catálogo, texto depois de cabeçalho de citação que não é a carta. Palavra, número ou endereço diferente muda o resultado.
 */
export function formaObservada(s, { assinaturas = [], ehCitacao = () => false } = {}) {
  let linhas = semInvisiveis(String(s ?? '').normalize('NFC')).texto.replace(/\r\n?/g, '\n').split('\n');
  linhas = semAssinaturaDoCatalogo(linhas, assinaturas); // a assinatura posta depois da citação
  for (let i = 0; i < linhas.length; i++) {
    if (!CABECALHO_DE_CITACAO.test(linhas[i])) continue;
    if (ehCitacao(linhas.slice(i + 1).map((l) => l.replace(/^[ \t]?>[ \t]?/, '')).join('\n'))) { linhas = linhas.slice(0, i); break; }
  }
  return formaComparavel(semAssinaturaDoCatalogo(linhas, assinaturas).join('\n'));
}

/** Endereço de e-mail em minúsculas, ou null se não tem forma de endereço. */
export function endereco(v) {
  const s = semInvisiveis(String(v ?? '')).texto.trim().toLowerCase();
  return /^[^\s@<>"',;:()[\]\\]{1,64}@[^\s@<>"',;:()[\]\\]{1,253}$/.test(s) ? s : null;
}
export const dominioDe = (end) => { const e = endereco(end); return e ? e.slice(e.lastIndexOf('@') + 1) : null; };
/** O domínio na forma sem letras de outro alfabeto (punycode), para mostrar e comparar. */
export const dominioAscii = (d) => domainToASCII(String(d || '').toLowerCase()) || String(d || '').toLowerCase().replace(/[^\x21-\x7e]/g, '?');
export function enderecoAscii(end) {
  const e = endereco(end);
  if (!e) return null;
  const i = e.lastIndexOf('@');
  return `${e.slice(0, i).replace(/[^\x21-\x7e]/g, '?')}@${dominioAscii(e.slice(i + 1))}`;
}
/** Há letra de outro alfabeto no domínio? (ou a forma codificada dele) */
export const misturaAlfabetos = (d) => /[^\x00-\x7f]/.test(String(d || '')) || /(^|\.)xn--/.test(dominioAscii(d));
// Caracteres que se confundem à vista, reduzidos a uma forma só.
const CONFUNDIVEIS = [[/rn/g, 'm'], [/vv/g, 'w'], [/0/g, 'o'], [/[1|]/g, 'l'], [/5/g, 's'], [/-/g, '']];
export const formaConfundivel = (d) => CONFUNDIVEIS.reduce((s, [de, para]) => s.replace(de, para), dominioAscii(d));
export function distanciaDeEdicao(a, b) {
  a = String(a); b = String(b);
  let linha = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const nova = [i];
    for (let j = 1; j <= b.length; j++) nova[j] = Math.min(linha[j] + 1, nova[j - 1] + 1, linha[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    linha = nova;
  }
  return linha[b.length];
}

/**
 * O resumo do pacote (seção 4): SHA-256 do JSON canônico de entidade, caso, rodada, gesto, caixa de saída,
 * destinatários (inteiros, minúsculos, ordenados), assunto, fio e corpo normalizado. É a ele que o OK fica preso.
 */
export function resumoDoPacote({ entidade, caso, rodada, gesto, caixa_saida, destinatarios, assunto, fio, corpo }) {
  return sha256(canonico({
    entidade, caso, rodada, gesto,
    caixa_saida: endereco(caixa_saida),
    destinatarios: (destinatarios || []).map(endereco).filter(Boolean).sort(),
    assunto: corpoCanonico(assunto),
    fio: fio || null,
    corpo: corpoCanonico(corpo),
  }));
}

/**
 * O gesto do envio, escrito no pacote: `no_portal` para intermediário; `no_fio` só para remetente conhecido, sem
 * marca de desvio e sem destinatário trocado; `mensagem_nova` em todos os outros casos.
 */
export function gestoDoCaso({ nivel, marcas = {}, trocado = false }) {
  if (marcas.intermediario) return 'no_portal';
  if (nivel === 'conhecido' && !trocado && !MARCAS_DE_DESVIO.some((m) => marcas[m])) return 'no_fio';
  return 'mensagem_nova';
}

const PESO_URGENCIA = { critica: 0, alta: 1, normal: 2 };
/** A ordem da fila: urgência, depois conhecido antes dos demais, depois prazo. */
export function ordemDaFila(a, b) {
  return (PESO_URGENCIA[a.urgencia] ?? 9) - (PESO_URGENCIA[b.urgencia] ?? 9)
    || (a.nivel === 'conhecido' ? 0 : 1) - (b.nivel === 'conhecido' ? 0 : 1)
    || (a.prazo_em || Infinity) - (b.prazo_em || Infinity)
    || String(a.caso).localeCompare(String(b.caso));
}

// A ordem das fases (seção 5): de cada fase, para onde se pode ir. O emissor recusa o que sair daqui com o motivo `ordem`.
const ORDEM = {
  '': ['chega'],
  chega: ['triada', 'retida'],
  retida: ['triada', 'arquivada', 'divergente'],
  triada: ['na_equipe', 'com_dono', 'arquivada'],
  na_equipe: ['resposta', 'falhou', 'superado', 'arquivada', 'divergente'],
  falhou: ['na_equipe', 'com_dono', 'recusada', 'arquivada', 'superado', 'vencida', 'divergente'],
  resposta: ['com_dono', 'superado'],
  com_dono: ['aprovada', 'recusada', 'vencida', 'superado', 'arquivada', 'com_dono', 'na_equipe', 'divergente'],
  vencida: ['aprovada', 'recusada', 'superado', 'arquivada', 'com_dono', 'na_equipe', 'divergente'],
  recusada: ['na_equipe', 'com_dono', 'arquivada'],
  aprovada: ['enviada', 'divergente', 'envio_incerto'],
  envio_incerto: ['enviada', 'divergente', 'com_dono', 'arquivada'],
  divergente: ['arquivada'],
  enviada: ['arquivada', 'divergente'],
  superado: ['arquivada'],
  arquivada: [],
};
export const podeIr = (de, para) => (ORDEM[de || ''] || []).includes(para);

const inteiro = (v, min = 0) => Number.isInteger(v) && v >= min;
const positivo = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0;
const objetoCom = (v, chaves, ok) => !!v && typeof v === 'object' && !Array.isArray(v) && chaves.every((c) => ok(v[c]));
/** Os limites que o motor exige, com a forma de cada um (os números moram no catálogo da entidade, nunca aqui). */
export const LIMITES_EXIGIDOS = Object.freeze({
  corpo_teto: (v) => inteiro(v, 1), assunto_teto: (v) => inteiro(v, 1), classificador_trecho: (v) => inteiro(v, 1), parecido_distancia: (v) => inteiro(v, 0),
  janela_leitura_min: positivo, leitor_parado_min: positivo, mesa_falhou_min: positivo, login_janela_min: positivo, ok_validade_min: positivo,
  prazo_h: (v) => objetoCom(v, ['critica', 'alta', 'normal'], positivo), criticas_por_remetente_dia: (v) => inteiro(v, 0),
  teto: (v) => objetoCom(v, ['remetente_hora', 'remetente_dia', 'dominio_hora', 'dominio_dia', 'entidade_hora', 'entidade_dia', 'modelo_chamadas_triagem_dia', 'modelo_chamadas_mesa_dia', 'modelo_tokens_dia'], (x) => inteiro(x, 0)),
  ler_fonte: (v) => objetoCom(v, ['chamadas', 'caracteres', 'por_fonte'], (x) => inteiro(x, 0)),
  refazer_max: (v) => inteiro(v, 0), rodada_max: (v) => inteiro(v, 1) && v <= 8, rascunhos_equipe_max: (v) => inteiro(v, 0), rascunho_velho_h: positivo,
  guarda: (v) => objetoCom(v, ['texto_dias_apos_arquivar', 'texto_dias_teto', 'assinatura_meses'], positivo),
});
/** Os limites que faltam ou estão fora da forma (lista de chaves; vazia: tudo certo). */
export function defeitosDosLimites(limites) {
  const l = limites && typeof limites === 'object' && !Array.isArray(limites) ? limites : {};
  return Object.entries(LIMITES_EXIGIDOS).filter(([k, ok]) => !ok(l[k])).map(([k]) => k);
}

/** Estimativa de tokens de um texto (quatro caracteres por token): serve ao teto de gasto e à medida por carta. */
export const tokensDe = (s) => Math.ceil(String(s ?? '').length / 4);

export const DIA_MS = 86_400_000;
export const diaDe = (ms) => new Date(ms).toISOString().slice(0, 10);
export const horaDe = (ms) => new Date(ms).toISOString().slice(0, 13);
