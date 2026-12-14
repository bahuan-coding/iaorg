// Assinatura do pedido: o pedido ao Claude vira um feitiço sem o texto nunca sair da máquina.
// Contrato: docs/mundos/SEU-JEITO.md (seção 1) e docs/rpg/INTERFACES.md (seção 2).
//
// Função pura, sem import: serve no navegador e no Node. O hook do plugin (plugins/iaorg/hooks/estacao.mjs) leva
// uma cópia deste bloco inteiro, porque o plugin é instalado sozinho; scripts/test-assinatura.mjs confere que as
// duas cópias são iguais, letra por letra.
//
// O que sai é feito só de números e de opções fixas. Qualquer palavra do pedido fora dos dicionários é descartada, e
// palavra com número, @, barra, ponto no meio ou sublinhado nem é lida (e-mail, chave, caminho, valor e nome de
// arquivo). As runas (as palavras do próprio pedido que estão no dicionário) são calculadas, mas não saem: veja
// RUNAS_SAEM.
// ==== início do bloco copiado no hook ====

export const INTENCOES = ['criar', 'consertar', 'melhorar', 'explorar', 'planejar', 'revisar', 'ensinar', 'lancar', 'conversar'];
export const FOCOS = ['mundo', 'personagem', 'animacao', 'visual', 'tela', 'dados', 'teste', 'infra', 'docs', 'time', 'seguranca', 'desempenho', 'negocio', 'ia'];
export const ESCALAS = ['pequena', 'media', 'epica'];
export const MAX_FOCO = 3;
export const MAX_RUNAS = 4;
export const MAX_RAJADA = 20;
// As runas não saem da máquina, em nível nenhum (auditoria da estação de 03/12/2026, achado A1; o dono decidiu cortá-las
// em 05/12/2026). A runa é a própria palavra escrita no pedido, só filtrada pelo dicionário: um nome em minúscula,
// abrindo a frase ou gritado, e uma senha ou um codinome que seja palavra comum passariam. Com `false`,
// assinaturaValida descarta as runas, e com ela o hook, o servidor e a vitrine. O cálculo fica em assinaturaDoPedido,
// só na máquina: voltar a mandá-las pede outra decisão do dono e um aceite novo.
export const RUNAS_SAEM = false;

// Dicionário público de runas: palavras genéricas, sem nome de gente, de lugar ou de marca (por isso não há
// "aurora", "vitória", "luz", "rosa", "rio" nem "fênix"). A runa sai sempre na forma escrita aqui, com acento,
// venha a palavra com ou sem acento no pedido.
export const RUNAS = [
  // elementos e natureza
  'fogo', 'água', 'terra', 'ar', 'vento', 'gelo', 'neve', 'chama', 'brasa', 'raio', 'trovão', 'tempestade', 'névoa',
  'sombra', 'céu', 'mar', 'onda', 'pedra', 'ferro', 'aço', 'ouro', 'prata', 'cobre', 'estrela', 'sol', 'floresta',
  'árvore', 'raiz', 'semente', 'folha', 'montanha', 'vale', 'caverna', 'ilha', 'deserto', 'campo', 'jardim', 'nascente',
  // tempo
  'dia', 'noite', 'manhã', 'amanhecer', 'crepúsculo', 'inverno', 'verão', 'primavera', 'outono',
  // lugares e obras
  'mundo', 'torre', 'ponte', 'portal', 'muralha', 'castelo', 'fortaleza', 'cidadela', 'templo', 'salão', 'oficina',
  'forja', 'bigorna', 'biblioteca', 'mapa', 'caminho', 'estrada', 'trilha', 'farol', 'porto', 'navio', 'nave', 'estação',
  // objetos
  'espada', 'escudo', 'arco', 'flecha', 'martelo', 'machado', 'tocha', 'sino', 'livro', 'pergaminho', 'runa', 'cajado',
  'coroa', 'anel', 'baú', 'tesouro', 'bússola', 'lanterna', 'relógio', 'engrenagem', 'alavanca',
  // jogo e grupo
  'equipe', 'grupo', 'conselho', 'herói', 'guardião', 'mago', 'missão', 'campanha', 'aventura', 'jornada', 'desafio',
  'conquista', 'feitiço', 'magia', 'poder', 'energia', 'força', 'coragem', 'sabedoria', 'memória', 'sonho', 'ideia',
  'plano', 'história', 'crônica', 'lenda', 'canção', 'música', 'ritmo', 'dança', 'festa', 'nível', 'troféu', 'monumento',
  'criatura', 'dragão', 'lobo', 'águia', 'coruja',
  // trabalho
  'código', 'tela', 'botão', 'teste', 'dados', 'servidor', 'página', 'jogo', 'som', 'cor', 'tema', 'motor', 'peça',
  'ferramenta', 'máquina', 'painel', 'rede', 'nuvem', 'robô', 'agente', 'projeto', 'tarefa', 'entrega', 'versão', 'ajuda',
  // qualidades
  'novo', 'grande', 'pequeno', 'rápido', 'forte', 'bonito', 'simples', 'claro', 'vivo', 'livre', 'primeiro', 'final',
  'épico', 'lendário', 'antigo', 'brilhante', 'mágico', 'dourado',
];

// Os dicionários de leitura usam a palavra já sem acento e em minúscula. Raiz com 5 letras ou mais vale como
// começo de palavra ("corrig" pega corrige, corrigir, corrigindo); raiz mais curta só vale a palavra exata.
const RAIZES_INTENCAO = {
  criar: ['cria', 'criar', 'crie', 'criando', 'faz', 'faca', 'fazer', 'monta', 'monte', 'montar', 'gera', 'gere', 'gerar', 'construa', 'constroi', 'construir', 'adicion', 'acrescent', 'implement', 'novo', 'nova', 'escreva', 'escreve', 'escrever', 'desenhe', 'desenha', 'invente', 'inventa', 'bota', 'coloca', 'coloque'],
  consertar: ['consert', 'corrig', 'corrij', 'arruma', 'arrume', 'arrumar', 'fix', 'bug', 'bugs', 'erro', 'erros', 'quebr', 'falha', 'falhou', 'falhando', 'resolv', 'proble', 'crash', 'trava', 'travou', 'travando'],
  melhorar: ['melhor', 'otimiz', 'refator', 'aceler', 'limpa', 'limpe', 'simplific', 'aprimor', 'polir', 'pole', 'refin', 'reorganiz', 'evolu', 'turbin', 'ajusta', 'ajuste', 'ajustar'],
  explorar: ['explor', 'investig', 'procur', 'busca', 'busque', 'buscar', 'pesquis', 'descobr', 'analis', 'entend', 'onde', 'olha', 'olhe', 'verifiq', 'verific', 'encontr', 'acha', 'ache', 'mapei', 'leia', 'ler'],
  planejar: ['planej', 'plano', 'planos', 'estrateg', 'roadmap', 'organiz', 'prioriz', 'propost', 'propon', 'decid', 'arquitet', 'cronograma', 'etapas', 'fases'],
  revisar: ['revis', 'audit', 'confer', 'review', 'avali', 'critiq', 'valid', 'checa', 'cheque', 'inspecion', 'testa', 'teste', 'testar'],
  ensinar: ['explic', 'ensin', 'document', 'tutorial', 'mostra', 'mostre', 'porque', 'aprend', 'descrev', 'resum', 'guia'],
  lancar: ['lanca', 'lance', 'lancar', 'public', 'deploy', 'sobe', 'suba', 'subir', 'release', 'entreg', 'push', 'ship', 'merge', 'libera', 'producao'],
  conversar: ['oi', 'ola', 'obrigad', 'valeu', 'tchau', 'beleza', 'bom', 'boa', 'opa'],
};
const RAIZES_FOCO = {
  mundo: ['mundo', 'mundos', 'cenario', 'mapa', 'terreno', 'monumento', 'cidade', 'ceu'],
  personagem: ['personag', 'avatar', 'heroi', 'herois', 'boneco', 'npc', 'arquetip'],
  animacao: ['animac', 'anima', 'animar', 'movimento', 'gesto', 'gestos', 'transic', 'pulo', 'andar'],
  visual: ['visual', 'cor', 'cores', 'tema', 'estilo', 'design', 'icone', 'fonte', 'luz', 'sombra', 'textura', 'shader', 'bonit', 'brilho', 'particula'],
  tela: ['tela', 'telas', 'pagina', 'botao', 'botoes', 'interface', 'layout', 'menu', 'formulario', 'modal', 'hud', 'painel', 'frontend', 'css', 'html'],
  dados: ['dados', 'banco', 'tabela', 'consulta', 'sql', 'planilha', 'json', 'migrac', 'schema', 'relatorio', 'metrica', 'postgres'],
  teste: ['teste', 'testes', 'testar', 'cobertura', 'spec', 'regress'],
  infra: ['deploy', 'servidor', 'docker', 'dns', 'infra', 'nuvem', 'pipeline', 'build', 'porta', 'container', 'hospedag', 'dominio'],
  docs: ['document', 'docs', 'readme', 'guia', 'manual', 'comentario', 'leiame'],
  time: ['time', 'equipe', 'pessoa', 'pessoas', 'reuniao', 'comite', 'conselho', 'socio', 'socios', 'grupo'],
  seguranca: ['seguranc', 'senha', 'token', 'chave', 'privacid', 'vazament', 'permiss', 'login', 'autentic', 'ataque', 'abuso'],
  desempenho: ['desempenh', 'perform', 'lento', 'lenta', 'velocidad', 'cache', 'memoria', 'otimiz', 'fps'],
  negocio: ['negocio', 'venda', 'vendas', 'cliente', 'clientes', 'preco', 'receita', 'custo', 'custos', 'marketing', 'contrato', 'empresa', 'pagament'],
  ia: ['ia', 'claude', 'modelo', 'agente', 'agentes', 'prompt', 'llm', 'subagent', 'ai'],
};
const INTENSIDADE = ['maximo', 'maxima', 'absurdo', 'absurda', 'agora', 'tudo', 'urgente', 'urgencia', 'ja', 'imediatamente', 'sempre', 'nunca', 'completo', 'completa', 'total', 'totalmente', 'muito', 'demais', 'extremamente', 'insano', 'incrivel', 'perfeito', 'perfeita', 'obrigatorio', 'critico', 'critica', 'socorro'];
const ESCALA_PEQUENA = { ajuste: 2, ajusta: 2, ajustar: 2, so: 1, apenas: 1, pequeno: 2, pequena: 2, pequenininho: 2, simples: 1, detalhe: 1, rapidinho: 2, minimo: 1, leve: 1, linha: 1, typo: 2, virgula: 2 };
const ESCALA_EPICA = { enorme: 2, gigante: 2, gigantesco: 2, global: 2, mega: 2, epico: 2, epica: 2, colossal: 2, imenso: 2, universo: 2, mundial: 2, lendario: 2, ultra: 2, reescrever: 2, reescreva: 2, arquitetura: 2, plataforma: 1, sistema: 1, inteiro: 1, inteira: 1, completo: 1, tudo: 1, todos: 1, todas: 1, zero: 1, maximo: 1 };
// Peso de uma palavra numa das tabelas de escala: só chave própria. Num objeto comum, "constructor" acharia a função
// Object no protótipo, a conta viraria NaN e a escala sairia "media" fosse qual fosse o pedido (achado A7).
const pesoDe = (tabela, palavra) => (Object.hasOwn(tabela, palavra) ? tabela[palavra] : 0);
// Sinais tirados das duas pontas de cada pedaço do texto (pontuação e marcação de markdown).
const PONTAS = '.-*`#~';

/** Palavra sem acento e em minúscula. */
export const semAcento = (s) => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const RUNA_DE = new Map(RUNAS.map((r) => [semAcento(r), r]));
const casa = (palavra, raiz) => (raiz.length >= 5 ? palavra.startsWith(raiz) : palavra === raiz);
const limitar = (n, a, b) => Math.min(b, Math.max(a, n));

/**
 * As palavras limpas do pedido: só letras (com acento). Pedaço com número, @, barra, ponto no meio, sublinhado
 * ou qualquer outro sinal é descartado inteiro. Cada palavra sabe se abre frase e se começa com maiúscula.
 */
export function palavrasDoPedido(texto) {
  const s = String(texto ?? '').slice(0, 20000);
  const out = [];
  let abreFrase = true;
  for (const m of s.matchAll(/[^\s,;:!?()[\]{}"“”'‘’«»<>…]+|[\s,;:!?()[\]{}"“”'‘’«»<>…]+/gu)) {
    const pedaco = m[0];
    if (/^[\s,;:!?()[\]{}"“”'‘’«»<>…]+$/u.test(pedaco)) { if (/[!?\n]/.test(pedaco)) abreFrase = true; continue; }
    const fimDeFrase = /[.]$/.test(pedaco);
    // As pontas, num laço, em tempo linear. A expressão regular de antes voltava atrás a cada posição e ficava
    // quadrática numa palavra feita só desses sinais: uma letra, 20 mil sinais e outra letra levavam de 0,2 a 0,8 s.
    let i = 0, j = pedaco.length;
    while (i < j && PONTAS.includes(pedaco[i])) i++;
    while (j > i && PONTAS.includes(pedaco[j - 1])) j--;
    const limpo = pedaco.slice(i, j);
    if (/^\p{L}+$/u.test(limpo)) {
      const maiuscula = /^\p{Lu}/u.test(limpo);
      out.push({ palavra: semAcento(limpo), abreFrase, maiuscula, gritada: maiuscula && limpo.length > 1 && limpo === limpo.toUpperCase() });
    }
    abreFrase = fimDeFrase;
  }
  return out;
}

/**
 * Assinatura do pedido: { energia: 0..1, escala, intencao, rajada: 1..20, foco?: [..3], runas?: [..4] }.
 * `rajada` é quantos pedidos a pessoa fez nos últimos 3 minutos (quem chama conta; aqui só se limita).
 */
export function assinaturaDoPedido(texto, { rajada = 1 } = {}) {
  const s = String(texto ?? '').slice(0, 20000);
  const ps = palavrasDoPedido(s);
  const n = ps.length;

  // energia: maiúsculas, exclamações, palavras de intensidade e tamanho
  const letras = (s.match(/\p{L}/gu) || []).length;
  const maiusc = (s.match(/\p{Lu}/gu) || []).length;
  const caps = letras >= 6 ? limitar((maiusc / letras - 0.08) / 0.5, 0, 1) : 0;
  const excl = Math.min((s.match(/!/g) || []).length, 3) / 3;
  const intens = Math.min(ps.filter((p) => INTENSIDADE.includes(p.palavra)).length, 3) / 3;
  const tam = Math.min(n / 120, 1);
  const energia = Math.round(limitar(0.15 + 0.35 * caps + 0.2 * excl + 0.25 * intens + 0.05 * tam, 0, 1) * 20) / 20;

  // escala: palavras de tamanho e o tamanho do pedido
  let pontos = n < 6 ? -1 : n > 200 ? 2 : n > 60 ? 1 : 0;
  for (const p of ps) pontos += pesoDe(ESCALA_EPICA, p.palavra) - pesoDe(ESCALA_PEQUENA, p.palavra);
  const escala = pontos <= -1 ? 'pequena' : pontos >= 3 ? 'epica' : 'media';

  // intenção: os verbos; o que abre a frase (o imperativo) vale o dobro. Empate: a que aparece primeiro.
  const placar = new Map();
  ps.forEach((p, i) => {
    for (const intencao of INTENCOES) {
      if (!RAIZES_INTENCAO[intencao].some((r) => casa(p.palavra, r))) continue;
      const atual = placar.get(intencao) || { pontos: 0, primeira: i };
      atual.pontos += p.abreFrase ? 2 : 1;
      placar.set(intencao, atual);
      break;
    }
  });
  const intencao = [...placar.entries()].sort((a, b) => b[1].pontos - a[1].pontos || a[1].primeira - b[1].primeira)[0]?.[0] || 'conversar';

  // foco: até 3, pelo número de palavras de cada um (empate: a ordem da lista)
  const focos = new Map();
  for (const p of ps) for (const f of FOCOS) if (RAIZES_FOCO[f].some((r) => casa(p.palavra, r))) focos.set(f, (focos.get(f) || 0) + 1);
  const foco = [...focos.entries()].sort((a, b) => b[1] - a[1] || FOCOS.indexOf(a[0]) - FOCOS.indexOf(b[0])).slice(0, MAX_FOCO).map(([f]) => f);

  // runas: só palavras do dicionário. Palavra com maiúscula no meio da frase é tratada como nome próprio
  // (de gente, de cliente, de lugar) e descartada, mesmo que esteja no dicionário. A ordem é pela contagem e,
  // no empate, a do dicionário: nunca a ordem do texto. Esse filtro NÃO protege: nome em minúscula, abrindo a frase ou
  // gritado passa, e segredo que é palavra comum também. Por isso as runas ficam aqui e não saem (RUNAS_SAEM).
  const contagem = new Map();
  for (const p of ps) {
    const runa = RUNA_DE.get(p.palavra);
    if (!runa || (p.maiuscula && !p.abreFrase && !p.gritada)) continue;
    contagem.set(runa, (contagem.get(runa) || 0) + 1);
  }
  const runas = [...contagem.entries()].sort((a, b) => b[1] - a[1] || RUNAS.indexOf(a[0]) - RUNAS.indexOf(b[0])).slice(0, MAX_RUNAS).map(([r]) => r);

  const a = { energia, escala, intencao, rajada: limitar(Math.floor(Number(rajada) || 1), 1, MAX_RAJADA) };
  if (foco.length) a.foco = foco;
  if (runas.length) a.runas = runas;
  return a;
}

/**
 * Assinatura conferida por lista do que pode (o servidor usa isto em tudo o que chega). Devolve null se não der
 * para aproveitar nada. `completa: false` tira `foco` (nível atividade e vitrine pública). As runas só passam com
 * `completa` e RUNAS_SAEM; com RUNAS_SAEM em `false`, nunca.
 */
export function assinaturaValida(bruto, { completa = true } = {}) {
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return null;
  const e = Number(bruto.energia);
  const a = {
    energia: Number.isFinite(e) ? Math.round(limitar(e, 0, 1) * 100) / 100 : 0.15,
    escala: ESCALAS.includes(bruto.escala) ? bruto.escala : 'media',
    intencao: INTENCOES.includes(bruto.intencao) ? bruto.intencao : 'conversar',
    rajada: limitar(Math.floor(Number(bruto.rajada) || 1), 1, MAX_RAJADA),
  };
  if (!completa) return a;
  const daLista = (v, lista, max) => (Array.isArray(v) ? [...new Set(v.slice(0, 20).filter((x) => typeof x === 'string' && lista.includes(x)))].slice(0, max) : []);
  const foco = daLista(bruto.foco, FOCOS, MAX_FOCO);
  if (foco.length) a.foco = foco;
  if (RUNAS_SAEM) { const runas = daLista(bruto.runas, RUNAS, MAX_RUNAS); if (runas.length) a.runas = runas; }
  return a;
}

/** O que sai conforme o nível da estação: presenca, nada; atividade, sem foco; detalhe, com foco. Runas: veja RUNAS_SAEM. */
export function assinaturaDoNivel(a, nivel) {
  if (nivel === 'detalhe') return assinaturaValida(a, { completa: true });
  if (nivel === 'atividade') return assinaturaValida(a, { completa: false });
  return null;
}

// ==== fim do bloco copiado no hook ====
