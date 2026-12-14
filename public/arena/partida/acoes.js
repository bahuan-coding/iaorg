// As nossas ações (direção do dono, 01/12/2026, 21h20: o que se joga é o nosso trabalho; o mapa de três rotas é o palco).
// Pura: sem Three.js, sem navegador, sem relógio. Aqui fica o contrato de cada tipo de ação (os campos, as faixas,
// as listas) e a porta que confere um envelope antes de ele mudar qualquer coisa. O motor (./motor.js) devolve cada
// ação válida como um lance `acao`, com `acao` igual ao tipo, os campos validados, `quem` e `causa`, sem traduzir a
// ação para mecânica do jogo.
//
// Regra de ferro da porta: só números (aparados à faixa), opções de uma lista fixa, sim ou não, e códigos opacos
// curtos (letras, algarismos, hífen e sublinhado; sem espaço, sem ponto, sem arroba). Texto livre, campo que o tipo
// não tem e número que não é número recusam o envelope inteiro, antes de o relógio andar.

export const INTENCOES_ACAO = ['criar', 'consertar', 'melhorar', 'explorar', 'planejar', 'revisar', 'ensinar', 'lancar', 'conversar', 'simples'];
export const OFICIOS = ['codigo', 'roteiro', 'documento', 'fotos', 'medida', 'som', 'dados', 'outro'];
export const MODELOS = ['fable', 'opus', 'sonnet', 'haiku', 'outro'];
export const UNIDADES = ['ms', 's', 'fps', 'px', 'pct', 'nota', 'db', 'kb', 'mb', 'n'];

/** Um código opaco de ação: até 32 letras, algarismos, hífen ou sublinhado, começando por letra ou algarismo. */
export const CODIGO_ACAO = /^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/;
const NOME_INTERNO = (s) => s === '__proto__' || Object.prototype.hasOwnProperty.call(Object.prototype, s) || s === 'prototype';
/** Código de ação válido (string) ou undefined. Aceita inteiro não negativo seguro (vira texto). */
export function codigoDeAcao(v) {
  if (typeof v === 'number' && Number.isSafeInteger(v) && v >= 0) v = String(v);
  if (typeof v !== 'string' || !CODIGO_ACAO.test(v) || NOME_INTERNO(v)) return undefined;
  return v;
}

// os tipos de campo: n (número na faixa), i (inteiro na faixa), o (opção da lista), c (código), b (sim ou não),
// ln (lista de números na faixa, até `max` itens), lo (lista de opções, até `max`, sem repetir)
const n = (min, max) => ({ t: 'n', min, max });
const i = (min, max) => ({ t: 'i', min, max });
const o = (lista) => ({ t: 'o', lista });
const c = { t: 'c' };
const b = { t: 'b' };
const ln = (max, min, maxv) => ({ t: 'ln', max, min, maxv });
// versão 4: lista de opções (as marcas da carta). Aceita o que a porta do repasse aceita (repetida inclusive), com teto
const lo = (max, lista) => ({ t: 'lo', max, lista });

/** Os campos que todo tipo de ação aceita: o id do fato, a frente de trabalho, e se o fato foi deduzido pela fonte. */
export const CAMPOS_COMUNS = { id: c, frente: c, deduzido: b };

/**
 * O contrato de cada ação. `campos`: o que o envelope pode trazer (além de `tipo` e dos comuns), na ordem em que
 * vão ao lance. `obrigatorio`: os que têm de vir. `algum`: pelo menos um destes. `padrao`: o valor que o lance leva
 * quando o campo não vem. `quem`: quem faz a ação quando o envelope não diz (só para o texto). `oQue`: a ação real;
 * `estado`: o que ela muda no retrato (vazio: nada além do lance).
 */
export const ACOES = Object.freeze({
  ordem: { quem: 'o dono', oQue: 'a ordem do dono (mensagem dele, muitas vezes por voz, do celular): só a assinatura',
    campos: { intencao: o(INTENCOES_ACAO), forca: n(0, 1), tamanho: o(['curta', 'media', 'longa']), canal: o(['voz', 'texto']), aparelho: o(['celular', 'computador']) } },
  reacao: { quem: 'o dono', oQue: 'a reação do dono a uma entrega', obrigatorio: ['veredito'],
    campos: { veredito: o(['aprova', 'reprova', 'pede_mais', 'neutra']), forca: n(0, 1), alvo: c } },
  plano: { quem: 'a direção', oQue: 'o plano da direção: os passos da sessão', padrao: { fase: 'abre' }, estado: 'o plano aberto e o passo aceso',
    campos: { fase: o(['abre', 'passo', 'fecha']), passos: i(1, 99), passo: i(1, 99) } },
  convocacao: { quem: 'a direção', oQue: 'a convocação de uma equipe de agentes especialistas', obrigatorio: ['equipe'], estado: 'a equipe entra em campo, na frente dela',
    campos: { equipe: c, papeis: i(1, 12), modelo: o(MODELOS), oficio: o(OFICIOS) } },
  equipe_volta: { quem: 'a equipe', oQue: 'a equipe termina e volta: entregou ou caiu, com a nota do pré-voto', obrigatorio: ['equipe', 'resultado'], estado: 'a equipe sai de campo',
    campos: { equipe: c, resultado: o(['entregou', 'caiu', 'parcial']), nota: n(0, 10), oficio: o(OFICIOS) } },
  juri: { quem: 'o júri', oQue: 'o júri: o voto traz `nota`; o fecho traz `resultado` ou `notas` (a mediana e o resultado saem delas)', obrigatorio: ['fase'], estado: 'aprovado é marco: cai a torre de fora ainda de pé na rota da frente',
    campos: { fase: o(['voto', 'fecha']), equipe: c, juiz: i(1, 9), nota: n(0, 10), notas: ln(9, 0, 10), mediana: n(0, 10), resultado: o(['aprovado', 'refaz']) } },
  captura: { quem: 'o drone de captura', oQue: 'a captura de tela, uma por vez, em fila', padrao: { fase: 'tira' },
    campos: { fase: o(['fila', 'tira', 'pronta']), fila: i(0, 99), segundos: n(0, 3600) } },
  medida: { quem: 'a régua', oQue: 'a medida de um quadro contra a referência', obrigatorio: ['valor'],
    campos: { metrica: c, valor: n(-1e9, 1e9), referencia: n(-1e9, 1e9), unidade: o(UNIDADES), ok: b } },
  teste: { quem: 'o campo de provas', oQue: 'uma bateria de testes: quantos passam e quantos falham', algum: ['passou', 'falhou'],
    campos: { bateria: c, passou: i(0, 1_000_000), falhou: i(0, 1_000_000) } },
  envio_git: { quem: 'a direção', oQue: 'o envio ao git, aos dois remotos', padrao: { ok: true },
    campos: { remotos: i(1, 9), commits: i(0, 10_000), ok: b } },
  energia: { quem: 'a energia', oQue: 'a energia: a janela de 5 horas, a cota da semana e o ritmo', algum: ['janela', 'semanal', 'ritmo', 'conta'], estado: 'a ampulheta (janela, semana, ritmo) e o cristal da conta',
    campos: { janela: n(0, 1), semanal: n(0, 1), ritmo: o(['solta', 'segura']), conta: c } },
  troca_de_conta: { quem: 'o dono', oQue: 'a troca de conta quando a cota de uma acaba', obrigatorio: ['para'], estado: 'a conta atual e os cristais das contas vistas',
    campos: { de: c, para: c, motivo: o(['cota_semanal', 'janela', 'modelo', 'outro']) } },
  entrega: { quem: 'a direção', oQue: 'a entrega ao dono: o arquivo que ele recebe para ver',
    campos: { formato: o(['video', 'imagem', 'documento', 'pagina', 'arquivo', 'audio']), segundos: n(0, 36_000) } },
  recado: { quem: 'o arauto', oQue: 'o recado entre frentes (o chat geral ordena a fila)',
    campos: { de: c, para: c, natureza: o(['ordem', 'status', 'pedido', 'aviso', 'resposta']) } },
  portao: { quem: 'o portão', oQue: 'o portão do site: fechado até o dono abrir', obrigatorio: ['estado'], estado: 'o estado do portão (fechado no começo)',
    campos: { estado: o(['fechado', 'aberto', 'interno']) } },
  interacao_negocio: { quem: 'a carta selada', oQue: 'a interação de negócio (cliente, fornecedor, operadora): só o tipo e a fase, nunca o conteúdo', obrigatorio: ['lado', 'fase'],
    campos: { lado: o(['cliente', 'fornecedor', 'operadora', 'parceiro', 'outro']), fase: o(['chega', 'na_equipe', 'resposta', 'aprovada', 'enviada', 'recusada']), equipe: c } },
});
export const TIPOS_ACAO = Object.freeze(Object.keys(ACOES));

// ---------------- versão 4 (rodada 7): a carta selada inteira e o Sol sobre um marco ----------------
/** As fases da carta selada (as do repasse, server/repasse/nucleo.js): quem recebe, quem responde, quem aprova e envia. */
export const FASES_CARTA = Object.freeze(['chega', 'triada', 'retida', 'na_equipe', 'falhou', 'resposta', 'com_dono', 'vencida', 'aprovada', 'enviada', 'recusada', 'superado', 'arquivada', 'divergente', 'envio_incerto']);
export const LADOS_CARTA = Object.freeze(['cliente', 'fornecedor', 'operadora', 'parceiro', 'outro', 'orgao']);
/** A ordem das fases da carta: de cada fase, para onde ela pode ir (a mesma tabela do repasse). */
export const ORDEM_CARTA = Object.freeze({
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
});
/**
 * As decisões do dono sobre a carta: com `dono` na configuração, só valem vindas dele (no repasse, `aprovada` só sai
 * com o OK assinado pelo dono). `enviada` não está aqui: quem a registra é a observação do repasse, que viu sair o
 * que o dono selou; o que a protege é a ordem (só depois de `aprovada`).
 */
export const FASES_DO_DONO = Object.freeze(['aprovada', 'recusada']);
/** As fases que nunca são a primeira vista de uma carta: pressupõem que ela passou pelo dono nesta partida. */
export const FASES_DEPOIS_DO_DONO = Object.freeze(['aprovada', 'recusada', 'enviada', 'envio_incerto']);
/** As três fases do lote público do repasse (uma fase por carta, `id` novo por lance): as únicas da versão pública. */
export const FASES_PUBLICAS_CARTA = Object.freeze(['chega', 'na_equipe', 'enviada']);
// As listas do envelope interno do repasse (server/repasse/nucleo.js, copiadas: a partida é pura e não importa do
// servidor; o teste confere que seguem iguais). Só opções de lista: nenhum texto de carta entra.
export const CLASSES_CARTA = Object.freeze(['operacao', 'atendimento', 'fornecimento', 'juridico', 'financeiro', 'parceria', 'sem_classe']);
export const NIVEIS_CARTA = Object.freeze(['conhecido', 'verificado', 'nao_verificado']);
export const GESTOS_CARTA = Object.freeze(['no_fio', 'mensagem_nova', 'no_portal']);
export const CANAIS_CARTA = Object.freeze(['email', 'portal', 'mensageiro', 'chat', 'outro']);
export const URGENCIAS_CARTA = Object.freeze(['normal', 'alta', 'critica']);
export const TRIAGENS_CARTA = Object.freeze(['regra', 'modelo', 'dono']);
export const MOTIVOS_CARTA = Object.freeze(['refazer', 'segurar', 'nao_responder', 'eu_respondo', 'sem_resposta_devida', 'duplicada', 'lixo', 'propria', 'nao_e_daqui', 'sem_mesa', 'teto', 'expirada', 'saiu', 'nao_saiu', 'reconhecida', 'destinatario', 'caixa', 'assunto', 'texto', 'dobro', 'sem_ok', 'anexo']);
export const MARCAS_CARTA = Object.freeze(['instrucao', 'revela', 'resposta_desviada', 'outros_destinatarios', 'parecido', 'casa_forjada', 'intermediario', 'fio_alegado', 'alega_juridico', 'lingua', 'lixo', 'escondido', 'cortada', 'anexo', 'dado_sensivel', 'fonte_mudou', 'carta_nova', 'tardia', 'id_repetido']);
/** Os campos da carta que a versão pública leva ao lance (os outros ficam por dentro): o lado e a fase. */
export const CARTA_PUBLICA = Object.freeze(['lado', 'fase']);
/**
 * O contrato da versão 4, por cima do de cima: a carta com as quinze fases, o lado `orgao` e os campos do envelope
 * interno do repasse (o `id` da carta tem de vir: a ordem é por carta), e a reação do dono que diz se a peça é um
 * marco (`marco`: o Sol sobre um marco derruba a torre dele). Os outros tipos ficam iguais.
 */
export const ACOES_V4 = Object.freeze({
  interacao_negocio: { ...ACOES.interacao_negocio, obrigatorio: ['id', 'lado', 'fase'], oQue: 'a carta selada (cliente, fornecedor, operadora, órgão): o lado e a fase, em ordem, e as marcas do repasse, nunca o conteúdo',
    campos: { lado: o(LADOS_CARTA), fase: o(FASES_CARTA), equipe: c, entidade: c, classe: o(CLASSES_CARTA), canal: o(CANAIS_CARTA), urgencia: o(URGENCIAS_CARTA), triagem: o(TRIAGENS_CARTA),
      nivel: o(NIVEIS_CARTA), rodada: i(0, 8), marcas: lo(64, MARCAS_CARTA), gesto: o(GESTOS_CARTA), motivo: o(MOTIVOS_CARTA), prazo_h: n(0, 100_000), espera_min: n(0, 10_000_000) },
    estado: 'a fase de cada carta, para conferir a ordem; na versão pública, só o lado e as três fases do lote público' },
  reacao: { ...ACOES.reacao, campos: { ...ACOES.reacao.campos, marco: b }, estado: 'com `aprova` e `marco`, derruba a torre com pedra da rota da frente, ou a de pedra mais antiga' },
  juri: { ...ACOES.juri, oQue: 'o júri: o voto traz `juiz` e `nota`; o fecho traz `resultado` ou `notas`, conferidos contra os votos', estado: 'refaz põe a guarda na travessia da rota da frente; aprovado (3 juízes ou mais, sobre a equipe que voltou) desfaz a guarda e derruba a torre com pedra da rota da frente, ou a de pedra mais antiga' },
});
/** O contrato de um tipo na versão das regras (`v4`: a da rodada 7 em diante). */
export const contratoDaAcao = (tipo, v4 = false) => (v4 && Object.prototype.hasOwnProperty.call(ACOES_V4, tipo) ? ACOES_V4[tipo] : ACOES[tipo]);

/**
 * Versão 4: quem faz cada ação pelo roteiro (o papel), para a frase quando o envelope não traz `quem`. A convocação
 * é da direção (ROTEIRO.md, 1.4: o registro credita o chamado a ela); a convocadora faz o gesto (toca o sino), que a
 * frase diz. Na carta, o papel é o da fase (ROTEIRO.md, 1.17; REPASSE.md, seção 7): a convocadora recebe, carimba a
 * classe e entrega à equipe; a equipe responde; o dono aprova, segura e envia com a própria mão; o resto é da carta.
 */
const PAPEL = { ordem: 'dono', reacao: 'dono', troca_de_conta: 'dono', portao: 'dono', plano: 'direcao', convocacao: 'direcao', equipe_volta: 'equipe', juri: 'juri',
  captura: 'drone', medida: 'regua', teste: 'campo', envio_git: 'direcao', energia: 'energia', entrega: 'direcao', recado: 'arauto' };
const PAPEL_DA_FASE = { chega: 'convocadora', triada: 'convocadora', na_equipe: 'convocadora', resposta: 'equipe', falhou: 'equipe', aprovada: 'dono', recusada: 'dono', enviada: 'dono' };
export function papelDaAcao(tipo, c = {}) {
  if (tipo === 'interacao_negocio') return Object.prototype.hasOwnProperty.call(PAPEL_DA_FASE, c.fase) ? PAPEL_DA_FASE[c.fase] : 'carta';
  return Object.prototype.hasOwnProperty.call(PAPEL, tipo) ? PAPEL[tipo] : 'direcao';
}
/** Versão 4: as ações que só o dono faz (com `dono` na configuração, só valem vindas dele). */
export const eDoDono = (tipo, c = {}) => (tipo === 'interacao_negocio' ? FASES_DO_DONO.includes(c.fase) : PAPEL[tipo] === 'dono');

/**
 * O envelope é de ação? Todos os tipos da lista são; `teste` é ação só quando traz a bateria (`passou` ou `falhou`):
 * o `teste { ok }` antigo segue sendo o evento de trabalho do herói, que faz surgir ou abate tropas.
 */
export function eAcao(tipo, ev) {
  if (!ev || !Object.prototype.hasOwnProperty.call(ACOES, tipo)) return false;
  if (tipo === 'teste') return (Object.prototype.hasOwnProperty.call(ev, 'passou') && ev.passou != null) || (Object.prototype.hasOwnProperty.call(ev, 'falhou') && ev.falhou != null);
  return true;
}

/** Os motivos de recusa da porta das ações (fixos: a propriedade do teste confere que todo envelope recusado diz um). */
export const MOTIVOS_ACAO = Object.freeze({
  campo: 'ação: campo que o tipo não tem',
  texto: 'ação: texto livre ou opção fora da lista',
  numero: 'ação: número inválido',
  valor: 'ação: valor inválido',
  falta: 'ação: campo obrigatório ausente',
  rajada: 'ação: rajada de ações',
  quem: 'ação: quem não é código',
  portao: 'ação: portão sem mudança',
  // versão 4 (rodada 7): recusas da porta, antes de o relógio andar
  repetida: 'ação: id já visto (mesmo tipo e fase)',
  juri: 'ação: fecho do júri que as notas desmentem',
  juriFechado: 'ação: júri já fechou',
  juriMinimo: 'ação: júri sem o mínimo de juízes para aprovar',
  juiz: 'ação: juiz que já votou neste júri',
  ordem: 'ação: fora de ordem',
  carta: 'ação: carta enviada sem aprovação do dono',
  dono: 'ação: só o dono faz esta ação',
  publica: 'ação: fase da carta que a versão pública não mostra',
  // versão 4 (conserto da rodada 8): nenhum júri sai da memória; o júri novo além do teto é recusado
  juris: 'ação: júris demais na partida',
});
/** As recusas que só a versão 4 tem (as outras valem em todas). */
export const MOTIVOS_SO_V4 = Object.freeze(['repetida', 'juri', 'juriFechado', 'juriMinimo', 'juiz', 'ordem', 'carta', 'dono', 'publica', 'juris']);

const r4 = (v) => Math.round(v * 10000) / 10000;

function validarCampo(spec, v) {
  switch (spec.t) {
    case 'n': case 'i': {
      if (typeof v !== 'number' || !Number.isFinite(v)) return { erro: 'numero' };
      const x = Math.max(spec.min, Math.min(spec.max, spec.t === 'i' ? Math.floor(v) : v));
      return { v: spec.t === 'i' ? x : r4(x) };
    }
    case 'o': return typeof v === 'string' && spec.lista.includes(v) ? { v } : { erro: 'texto' };
    case 'c': { const s = codigoDeAcao(v); return s === undefined ? { erro: 'texto' } : { v: s }; }
    case 'b': return typeof v === 'boolean' ? { v } : { erro: 'valor' };
    case 'ln': {
      if (!Array.isArray(v) || v.length > spec.max) return { erro: 'numero' };
      const out = [];
      for (const x of v) { if (typeof x !== 'number' || !Number.isFinite(x)) return { erro: 'numero' }; out.push(r4(Math.max(spec.min, Math.min(spec.maxv, x)))); }
      return { v: out };
    }
    case 'lo': {
      if (!Array.isArray(v) || v.length > spec.max) return { erro: 'texto' };
      for (const x of v) if (typeof x !== 'string' || !spec.lista.includes(x)) return { erro: 'texto' };
      return { v: [...v] };
    }
    default: return { erro: 'valor' };
  }
}

/**
 * Confere o evento de uma ação. Devolve { ok: true, campos } com os campos na ordem do contrato (os comuns
 * primeiro), ou { ok: false, motivo, campo } (o nome do campo só quando ele mesmo é um código: a recusa nunca
 * repete texto de fora). Não muda nada.
 */
export function validarAcao(tipo, ev, v4 = false) {
  const A = contratoDaAcao(tipo, v4);
  if (!A || !ev || typeof ev !== 'object') return { ok: false, motivo: MOTIVOS_ACAO.valor };
  const specs = { ...CAMPOS_COMUNS, ...A.campos };
  for (const k of Object.keys(ev)) {
    if (k === 'tipo') continue;
    if (!Object.prototype.hasOwnProperty.call(specs, k)) return { ok: false, motivo: MOTIVOS_ACAO.campo, ...(codigoDeAcao(k) ? { campo: k } : {}) };
  }
  const campos = {};
  for (const k of Object.keys(specs)) {
    const v = ev[k];
    if (v == null) { if (A.padrao && Object.prototype.hasOwnProperty.call(A.padrao, k)) campos[k] = A.padrao[k]; continue; }
    const r = validarCampo(specs[k], v);
    if (r.erro) return { ok: false, motivo: MOTIVOS_ACAO[r.erro], campo: k };
    campos[k] = r.v;
  }
  for (const k of A.obrigatorio || []) if (campos[k] == null) return { ok: false, motivo: MOTIVOS_ACAO.falta, campo: k };
  if (A.algum && !A.algum.some((k) => campos[k] != null)) return { ok: false, motivo: MOTIVOS_ACAO.falta, campo: A.algum[0] };
  // o júri: o voto traz a nota; o fecho traz o resultado ou as notas (o resultado sai da regra do voto)
  if (tipo === 'juri' && campos.fase === 'voto' && campos.nota == null) return { ok: false, motivo: MOTIVOS_ACAO.falta, campo: 'nota' };
  if (tipo === 'juri' && campos.fase === 'fecha' && campos.resultado == null && !(campos.notas && campos.notas.length) && !v4) return { ok: false, motivo: MOTIVOS_ACAO.falta, campo: 'resultado' };
  // versão 4: o voto diz o juiz (um voto por juiz em cada júri); o fecho sem notas nem resultado usa os votos
  if (v4 && tipo === 'juri' && campos.fase === 'voto' && campos.juiz == null) return { ok: false, motivo: MOTIVOS_ACAO.falta, campo: 'juiz' };
  return { ok: true, campos };
}

/** A mediana de uma lista de notas (média das duas do meio quando a lista é par). */
export function mediana(notas) {
  const s = [...notas].sort((a, b2) => a - b2), k = s.length;
  if (!k) return null;
  return r4(k % 2 ? s[(k - 1) / 2] : (s[k / 2 - 1] + s[k / 2]) / 2);
}
/** A regra do voto (docs/arena/DIRECAO.md, "As equipes e o voto"): passa com mediana de 9,5 ou mais e nenhum voto abaixo de 9. */
export const NOTA_MINIMA = 9.5, VOTO_MINIMO = 9;
export const resultadoDoJuri = (notas) => (notas.length && mediana(notas) >= NOTA_MINIMA && Math.min(...notas) >= VOTO_MINIMO ? 'aprovado' : 'refaz');
