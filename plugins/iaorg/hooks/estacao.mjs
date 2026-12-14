#!/usr/bin/env node
// Estação ao vivo do IAORG: transforma cada evento do Claude Code num evento mínimo e manda para o IAORG,
// para o personagem da pessoa trabalhar junto no escritório. Contrato: docs/estacao/CONTRATO.md.
//
// Este arquivo é AUTOCONTIDO: o plugin é instalado sozinho, sem o resto do repositório. Por isso leva uma
// cópia de classificarCommit e tamanhoCommit (de public/arquetipos.js); scripts/test-station.mjs confere que
// as duas cópias dão o mesmo resultado.
//
// Regras que não se negociam (a estação nunca atrasa nem quebra a sessão de quem trabalha):
//  - como hook, nunca escreve na saída e sempre termina com código 0;
//  - desiste da rede em 2 segundos; na linha de comando, sai em no máximo 3;
//  - só manda para https, ou para http na própria máquina, e não segue redirecionamento;
//  - o que sai é montado por lista do que pode. O texto do pedido, o assunto e a mensagem dos commits, o conteúdo e o
//    nome dos arquivos, a saída de comandos, caminhos completos e variáveis de ambiente nunca saem, em nível nenhum.
//    Nem palavras soltas do pedido: as runas são calculadas aqui e ficam aqui (RUNAS_SAEM, no bloco copiado). Do
//    commit saem só o tipo, o tamanho e as contagens; no nível detalhe, também o nome do repositório, sem a pasta
//    (decisões do dono de 05/12/2026: o detalhe deixou de mandar o assunto do commit na versão 0.4.0);
//  - o que a versão 0.3.0 passou a mandar (a assinatura do pedido, o paralelo e o gesto) só sai com o aceite novo
//    (ACEITE), que a skill grava quando a pessoa liga a estação ou muda o nível.
//
// Uso na linha de comando (pela skill /iaorg:estacao): --ligar, --desligar, --nivel=<presenca|atividade|detalhe>, --estado,
// --gesto=<comemorar|acenar|pensar|forjar>.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';

export const NIVEIS = ['presenca', 'atividade', 'detalhe'];
const FREQUENTES = ['lendo', 'buscando', 'editando', 'terminal', 'web', 'ativo'];
const INTERVALO_MS = 2000;
const REDE_MS = 2000;
export const GESTOS = ['comemorar', 'acenar', 'pensar', 'forjar'];
const RAJADA_MS = 3 * 60_000; // a rajada conta os pedidos dos últimos 3 minutos
const PARALELO_MS = 60_000; // o paralelo conta os subagentes iniciados no último minuto
const MAX_PARALELO = 12;
const GESTO_VALE_MS = 2 * 60_000; // gesto pendente mais velho que isto não sai mais (a pessoa já esqueceu)
const FOLGA_RELOGIO_MS = 1000; // horário gravado mais à frente que isto é lixo (relógio que voltou, arquivo escrito à mão)
const LINHA_DE_COMANDO_MS = 3000; // a skill termina em no máximo 3 s, mesmo com uma consulta de DNS presa depois do prazo da rede
// O aceite sobe quando um nível passa a mandar mais; a decisão guarda o último que a pessoa deu (estacao.json, `aceite`).
// 3 = plugin 0.3.0: a assinatura do pedido (e, no detalhe, o foco), o paralelo dos subagentes e o gesto. Quem ligou numa
// versão anterior continua ligado, mas essas três coisas só saem depois de um novo /iaorg:estacao ligar (ou nivel).
// A 0.4.0 manda menos (o detalhe deixou de mandar o assunto do commit): por isso o aceite continua 3.
export const ACEITE = 3;

// ---------------- cópia de public/arquetipos.js (manter igual; o teste confere) ----------------
const TIPOS = ['feat', 'fix', 'refactor', 'perf', 'test', 'docs', 'chore'];
function normalizarTipo(t) {
  const k = String(t || '').toLowerCase().trim();
  if (TIPOS.includes(k)) return k;
  return { feature: 'feat', bugfix: 'fix', hotfix: 'fix', bug: 'fix', refactoring: 'refactor', style: 'refactor', tests: 'test', doc: 'docs', build: 'chore', ci: 'chore', deps: 'chore', revert: 'fix' }[k] || 'chore';
}
export function classificarCommit(assunto = '', arquivos = []) {
  const s = String(assunto).trim();
  const m = s.match(/^(\w+)(?:\([^)]*\))?!?:\s/);
  if (m) {
    const bruto = m[1].toLowerCase();
    if (TIPOS.includes(bruto) || ['feature', 'bugfix', 'hotfix', 'style', 'tests', 'doc', 'build', 'ci', 'deps', 'revert'].includes(bruto)) return normalizarTipo(bruto);
  }
  const fs_ = arquivos.map((f) => String(f).toLowerCase());
  if (fs_.length) {
    const todos = (re) => fs_.every((f) => re.test(f));
    if (todos(/(^|\/)(test|tests|__tests__|spec)\/|\.(test|spec)\.[a-z]+$|(^|\/)test[-_][^/]+$/)) return 'test';
    if (todos(/\.(md|mdx|rst|txt)$|(^|\/)docs?\//)) return 'docs';
    if (todos(/(^|\/)(package(-lock)?\.json|pnpm-lock\.yaml|yarn\.lock|dockerfile|docker-compose[^/]*|\.github\/.*|\.gitignore|[^/]*\.ya?ml|[^/]*\.toml|makefile)$/)) return 'chore';
  }
  const t = s.toLowerCase();
  if (/\b(fix|corrig|conserta|bug|hotfix|erro|falha|quebra|regress)/.test(t)) return 'fix';
  if (/\b(refactor|refator|reorganiz|renome|simplific|limpa|cleanup|extrai)/.test(t)) return 'refactor';
  if (/\b(perf|otimiz|optimi|mais rápid|cache|lento)/.test(t)) return 'perf';
  if (/\b(test|teste|spec|cobertura)/.test(t)) return 'test';
  if (/\b(doc|readme|leiame|coment|guia)/.test(t)) return 'docs';
  if (/\b(bump|deps|depend|ci\b|build|docker|config|lint|chore|vers[aã]o)/.test(t)) return 'chore';
  return 'feat';
}
export const tamanhoCommit = (mais = 0, menos = 0) => { const n = (+mais || 0) + (+menos || 0); return n <= 30 ? 'p' : n <= 300 ? 'm' : 'g'; };

// ---------------- cópia de public/assinatura.js (manter igual; scripts/test-assinatura.mjs confere letra por letra) ----------------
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

// ---------------- do evento do Claude Code para o tipo do IAORG ----------------
// O git (ou o gh) precisa ser o comando de um trecho: no começo, ou depois de ; & | ( { ou de uma quebra de linha, com
// variáveis de ambiente e palavras como then, do, sudo ou time antes, se houver. "echo git commit" não é commit (antes
// casava e reenviava o último commit, se ele tivesse menos de 2 minutos).
const INICIO = String.raw`(?:^|[\n;&|({])\s*(?:(?:[A-Za-z_]\w*=\S*|then|do|else|if|while|until|!|time|nohup|command|exec|env|sudo)\s+)*`;
// Opções do git antes do subcomando: -C <pasta> e -c <chave=valor>, o valor com ou sem aspas.
const VALOR = String.raw`(?:"[^"\n]*"|'[^'\n]*'|[^\s;&|()]+)`;
const OPCOES = String.raw`(?:\s+-[Cc]\s+${VALOR})*`;
const RE_COMMIT = new RegExp(String.raw`${INICIO}git${OPCOES}\s+commit\b(?![^;&|\n]*--dry-run)`);
const RE_PUSH = new RegExp(String.raw`${INICIO}git${OPCOES}\s+push\b`);
const RE_PR = new RegExp(String.raw`${INICIO}gh\s+pr\s+create\b`);
const RE_PASTA = new RegExp(String.raw`\s-C\s+(${VALOR})`, 'g');
/** As pastas dos -C do git que fez o commit, na ordem (o git lê cada uma a partir da anterior), sem as aspas. */
const pastasDoC = (trecho) => [...trecho.matchAll(RE_PASTA)].map((m) => m[1].replace(/^(["'])([\s\S]*)\1$/, '$2'));
const semTil = (p) => p.replace(/^~(?=\/|$)/, os.homedir());
const RE_TESTE = /\b(npm|pnpm|yarn|bun)\s+(run\s+)?test\b|\bnode\s+--test\b|\b(jest|vitest|mocha|pytest|rspec|phpunit)\b|\bgo\s+test\b|\bcargo\s+test\b|\bplaywright\s+test\b|\bmake\s+(test|check)\b|\bdeno\s+test\b|\bpython3?\s+-m\s+(pytest|unittest)\b|\bnode\s+\S*test[\w.-]*\.[cm]?[jt]s\b/;

/** Que tipos (um comando pode fazer commit e push de uma vez) este evento do Claude Code vira. */
export function tiposDoEvento(e) {
  const nome = e?.hook_event_name;
  if (nome === 'SessionStart') return [{ tipo: 'sessao_inicio' }];
  if (nome === 'SessionEnd') return [{ tipo: 'sessao_fim' }];
  if (nome === 'Stop') return [{ tipo: 'ocioso' }];
  if (nome === 'UserPromptSubmit') return [{ tipo: 'pedido' }];
  if (nome === 'SubagentStart') return [{ tipo: 'agente' }];
  if (nome !== 'PostToolUse' && nome !== 'PostToolUseFailure') return [];
  const falhou = nome === 'PostToolUseFailure';
  const ferramenta = String(e.tool_name || '');
  if (ferramenta === 'Bash') {
    const cmd = String(e.tool_input?.command || '');
    const interrompido = !!e.tool_response?.interrupted;
    if (RE_TESTE.test(cmd)) return [{ tipo: 'teste', ok: !falhou && !interrompido }];
    if (falhou) return [{ tipo: 'terminal' }];
    const out = [];
    // Com git -C <pasta> commit, o commit é lido nessa pasta (fica só aqui: montarEvento não copia `pastas`).
    const commit = cmd.match(RE_COMMIT);
    if (commit) { const pastas = pastasDoC(commit[0]); out.push(pastas.length ? { tipo: 'commit', pastas } : { tipo: 'commit' }); }
    if (RE_PUSH.test(cmd)) out.push({ tipo: 'push' });
    if (RE_PR.test(cmd)) out.push({ tipo: 'pr' });
    return out.length ? out : [{ tipo: 'terminal' }];
  }
  if (falhou) return [];
  if (ferramenta === 'Read') return [{ tipo: 'lendo' }];
  if (ferramenta === 'Grep' || ferramenta === 'Glob') return [{ tipo: 'buscando' }];
  if (['Edit', 'Write', 'NotebookEdit', 'MultiEdit'].includes(ferramenta)) return [{ tipo: 'editando' }];
  if (ferramenta === 'WebFetch' || ferramenta === 'WebSearch') return [{ tipo: 'web' }];
  return [];
}

// Texto curto e sem caracteres de controle nem de dire\u00e7\u00e3o do texto (o servidor recusa esses e o que passar de 120).
// eslint-disable-next-line no-control-regex
const curto = (s) => String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, 120);

/**
 * Monta o que sai da máquina, por lista do que pode.
 * extras (lidos do git pela parte impura): { commit: { assunto, arquivos: [{ arquivo, mais, menos }], repo? }, repo, historico }.
 * Do commit saem o tipo, o tamanho e as contagens (arquivos, linhas que entraram e que saíram). Só no nível detalhe vai
 * também o nome do repositório (o do commit, se veio, ou o da sessão). O assunto do commit e o nome de arquivo não saem
 * em nível nenhum: nem o lido ou editado, nem os do commit. Os dois servem só para classificar o commit, aqui.
 */
export function montarEvento(base, nivel, entrada = {}, extras = {}) {
  const n = NIVEIS.includes(nivel) ? nivel : 'atividade';
  // O gesto é a pessoa escolhendo aparecer: não diz nada do trabalho, então sai em qualquer nível.
  if (base.tipo === 'gesto') return GESTOS.includes(base.gesto) ? { v: 1, nivel: n, tipo: 'gesto', gesto: base.gesto } : null;
  if (n === 'presenca') {
    const tipo = ['sessao_inicio', 'sessao_fim', 'ocioso'].includes(base.tipo) ? base.tipo : 'ativo';
    return { v: 1, nivel: n, tipo };
  }
  const ev = { v: 1, nivel: n, tipo: base.tipo };
  const detalhe = n === 'detalhe';
  if (base.tipo === 'teste') ev.ok = base.ok === true;
  // A assinatura já vem calculada (extras.assinatura); aqui só se corta conforme o nível: atividade sem foco; runas em nível nenhum.
  if (base.tipo === 'pedido' && extras.assinatura) { const a = assinaturaDoNivel(extras.assinatura, n); if (a) ev.assinatura = a; }
  if (base.tipo === 'agente' && extras.paralelo) ev.paralelo = Math.min(MAX_PARALELO, Math.max(1, Math.floor(+extras.paralelo || 1)));
  if (base.tipo === 'commit' && extras.commit) {
    const lista = extras.commit.arquivos || [];
    const mais = lista.reduce((s, a) => s + (+a.mais || 0), 0);
    const menos = lista.reduce((s, a) => s + (+a.menos || 0), 0);
    ev.commit = { tipo: classificarCommit(extras.commit.assunto, lista.map((a) => a.arquivo)), tamanho: tamanhoCommit(mais, menos), arquivos: lista.length, mais, menos };
    if (detalhe) { const repo = extras.commit.repo || extras.repo; if (repo) ev.commit.repo = curto(repo); }
  }
  if (detalhe && (base.tipo === 'push' || base.tipo === 'pr') && extras.repo) ev.commit = { repo: curto(extras.repo) };
  if (base.tipo === 'sessao_inicio' && extras.historico) {
    const h = {};
    for (const t of TIPOS) if (extras.historico[t] > 0) h[t] = Math.floor(extras.historico[t]);
    if (Object.keys(h).length) ev.historico = h;
  }
  return ev;
}

/** Evento do Claude Code → lista de eventos do IAORG (puro: o git entra por `extras`). */
export const reduzir = (entrada, nivel, extras = {}) => tiposDoEvento(entrada).map((b) => montarEvento(b, nivel, entrada, extras)).filter(Boolean);

// ---------------- git (só leitura, no repositório onde a sessão roda) ----------------
const git = (cwd, args) => execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', timeout: 1500, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 4 << 20 });
const raizDoRepo = (cwd) => { try { return git(cwd, ['rev-parse', '--show-toplevel']).trim(); } catch { return null; } };
/**
 * O nome do repositório, sem a pasta (só no nível detalhe): o nome da pasta do repositório principal. Num worktree, a
 * raiz (--show-toplevel) é a pasta do worktree, e o nome dela é texto livre (muitas vezes, a tarefa); o --git-common-dir
 * aponta para o .git do principal. Sem área de trabalho ("nome.git") ou num submódulo (.git/modules/<nome>), o nome
 * dessa pasta, sem o ".git".
 */
export function nomeDoRepo(raiz) {
  try {
    const comum = path.resolve(raiz, git(raiz, ['rev-parse', '--git-common-dir']).trim());
    const nome = path.basename(comum) === '.git' ? path.basename(path.dirname(comum)) : path.basename(comum).replace(/\.git$/, '');
    if (nome) return nome;
  } catch { /* sem o git: a pasta da raiz */ }
  return path.basename(raiz);
}

/** Último commit: assunto e linhas por arquivo. Só vale se for recente (o commit que acabou de acontecer). */
export function lerUltimoCommit(cwd) {
  const bruto = git(cwd, ['log', '-1', '--numstat', '--no-color', '--format=%ct%x00%s']);
  const [cabeca, ...linhas] = bruto.split('\n');
  const [quando, assunto] = cabeca.split('\0');
  if (Date.now() / 1000 - (+quando || 0) > 120) return null;
  const arquivos = linhas.filter(Boolean).map((l) => { const [mais, menos, ...nome] = l.split('\t'); return { arquivo: nome.join('\t'), mais: +mais || 0, menos: +menos || 0 }; });
  return { assunto, arquivos };
}

/** Contagem por tipo dos commits do autor nos últimos 90 dias (fica na máquina; sai só a contagem). */
export function lerHistorico(cwd) {
  let email = '';
  try { email = git(cwd, ['config', 'user.email']).trim(); } catch { return null; }
  if (!email) return null;
  const bruto = git(cwd, ['log', '--since=90.days', '--no-merges', '-n', '2000', `--author=${email}`, '--no-color', '--name-only', '--format=%x1e%s']);
  const h = {};
  for (const bloco of bruto.split('\x1e').slice(1)) {
    const [assunto, ...arquivos] = bloco.split('\n');
    const t = classificarCommit(assunto, arquivos.filter(Boolean));
    h[t] = (h[t] || 0) + 1;
  }
  return h;
}

// ---------------- estado local ----------------
// Dois arquivos, cada um com um único dono, para um nunca desfazer o outro:
//  - estacao.json: a decisão da pessoa ({ ligada, nivel, decididoEm, aceite }). Só a linha de comando (a skill) grava.
//  - estacao-uso.json: o que o hook lembra ({ ultimos, historico, ultimoEnvio }). Só o hook grava.
// (Antes o hook regravava o arquivo inteiro e podia trazer "ligada" de volta logo depois de a pessoa desligar.)
//
// A pasta é a de dados do plugin, a que o Claude Code dá ao hook em CLAUDE_PLUGIN_DATA: <plugins>/data/<plugin>-<marketplace>.
// A skill passa a mesma em --dados (o Claude Code troca ${CLAUDE_PLUGIN_DATA} no texto da skill). Para não depender
// dessa troca, a pasta também é deduzida de onde este arquivo está instalado, a decisão é gravada em todas as pastas
// conhecidas e quem lê fica com a decisão mais recente. Estado estragado ou escrito à mão fica desligado.
const ARQ_DECISAO = 'estacao.json';
const ARQ_USO = 'estacao-uso.json';
// Terceiro arquivo, também com um dono só: o gesto pedido pela skill quando ela não alcança o IAORG
// ({ gesto, em }). Só a linha de comando grava; o hook lê e lembra em estacao-uso.json o `em` que já mandou.
const ARQ_GESTO = 'estacao-gesto.json';
// Três pastas de marcas, só do hook, feitas de arquivos vazios com o horário no nome (nenhum texto):
//  - estacao-pedidos/ e estacao-agentes/: um arquivo por pedido e por subagente, para contar a rajada e o paralelo.
//    Subagentes em paralelo disparam vários hooks no mesmo instante, cada um num processo; se todos lessem e
//    regravassem uma lista em estacao-uso.json, um apagaria a marca do outro (medido em 02/12: quatro subagentes
//    juntos davam paralelo 1, 2 ou 3, nunca 4). Com um arquivo por acontecimento ninguém regrava o do outro, e o
//    último a contar vê todos.
//  - estacao-gestos-feitos/: um arquivo por gesto que já saiu, criado em modo exclusivo. Com vários hooks ao mesmo
//    tempo, só quem cria a marca manda o gesto (antes saía duas a quatro vezes).
const PASTA_PEDIDOS = 'estacao-pedidos';
const PASTA_AGENTES = 'estacao-agentes';
const PASTA_GESTOS_FEITOS = 'estacao-gestos-feitos';
const obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
const absoluta = (d) => typeof d === 'string' && d !== '' && !d.includes('$') && path.isAbsolute(d);

/** Pasta de dados que o Claude Code dá a este plugin, deduzida de <plugins>/cache/<marketplace>/<plugin>/<versão>/hooks/estacao.mjs. */
export function pastaDeduzida(arquivo) {
  const p = path.resolve(arquivo).split(path.sep);
  const i = p.lastIndexOf('cache');
  if (i < 1 || p.length !== i + 6 || p[i + 4] !== 'hooks') return null;
  return path.join(p.slice(0, i).join(path.sep) || path.sep, 'data', `${p[i + 2]}@${p[i + 1]}`.replace(/[^a-zA-Z0-9\-_]/g, '-'));
}
const pastaAntiga = () => path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'plugins', 'data', 'iaorg-iaorg');
function pastasConhecidas() {
  const arg = process.argv.find((a) => a.startsWith('--dados='))?.slice(8);
  let aqui = null;
  try { aqui = pastaDeduzida(fileURLToPath(import.meta.url)); } catch { /* fora da instalação do Claude Code */ }
  return [...new Set([arg, process.env.CLAUDE_PLUGIN_DATA, aqui].filter(absoluta).map((d) => path.resolve(d)))];
}
const pastasParaGravar = () => { const l = pastasConhecidas(); return l.length ? l : [pastaAntiga()]; };
const pastasParaLer = () => [...new Set([...pastasConhecidas(), pastaAntiga()])];

/**
 * A decisão, sempre válida: só `ligada: true` liga; nível desconhecido vira o que menos manda; `aceite` que não é
 * inteiro (a decisão gravada antes da 0.3.0 não tem) vale 0, e com ele não sai o que é novo na 0.3.0.
 */
export function normalizarDecisao(bruto) {
  const o = obj(bruto);
  return {
    ligada: o.ligada === true,
    nivel: o.nivel == null ? 'atividade' : NIVEIS.includes(o.nivel) ? o.nivel : 'presenca',
    decididoEm: Number.isFinite(o.decididoEm) ? o.decididoEm : 0,
    aceite: Number.isInteger(o.aceite) ? o.aceite : 0,
  };
}
/** A pessoa já aceitou o que a versão de agora manda (a assinatura, o paralelo e o gesto)? */
export const aceitou = (decisao) => decisao.aceite >= ACEITE;
const lerJson = (arquivo) => { try { return JSON.parse(fs.readFileSync(arquivo, 'utf8')); } catch { return undefined; } };
/** A decisão mais recente entre as pastas conhecidas: { decisao, pasta }. */
function lerDecisao() {
  let melhor = null;
  for (const pasta of pastasParaLer()) {
    const bruto = lerJson(path.join(pasta, ARQ_DECISAO));
    if (bruto === undefined) continue;
    const decisao = normalizarDecisao(bruto);
    if (!melhor || decisao.decididoEm > melhor.decisao.decididoEm) melhor = { decisao, pasta };
  }
  return melhor || { decisao: normalizarDecisao({}), pasta: pastasParaGravar()[0] };
}
// O uso guarda só horários e códigos de resposta: nunca texto do pedido nem nada que veio dele. Um "já visto" no futuro
// (gravado pela versão de antes do conserto do achado A6, ou à mão) vale 0: a marca exclusiva do gesto feito continua
// impedindo que um gesto já mandado saia de novo.
function lerUso(pasta) {
  const o = obj(lerJson(path.join(pasta, ARQ_USO)));
  const e = obj(o.ultimoEnvio);
  return {
    ultimos: obj(o.ultimos), historico: obj(o.historico),
    gestoVisto: Number.isFinite(o.gestoVisto) && o.gestoVisto <= Date.now() + FOLGA_RELOGIO_MS ? o.gestoVisto : 0,
    ultimoEnvio: Number.isFinite(e.em) ? { em: e.em, status: e.status } : null,
  };
}
/** Quantos horários caem na janela que termina em `agora` (puro). Horário mais de 1 s no futuro é lixo. */
export function contarNaJanela(horarios, agora, janelaMs) {
  return horarios.filter((t) => Number.isFinite(t) && agora - t < janelaMs && t <= agora + FOLGA_RELOGIO_MS).length;
}
/**
 * Marca um acontecimento e conta os que caem na janela, apagando as marcas velhas ou estragadas. Devolve de 1 a `max`.
 * A hora da contagem é lida depois de gravar a marca: assim a contagem de quem grava por último inclui todos.
 */
export function marcarEContar(pasta, janelaMs, max) {
  fs.mkdirSync(pasta, { recursive: true, mode: 0o700 });
  fs.writeFileSync(path.join(pasta, `${Date.now()}-${process.pid}-${crypto.randomBytes(4).toString('hex')}`), '', { mode: 0o600 });
  const agora = Date.now();
  let n = 0;
  for (const nome of fs.readdirSync(pasta)) {
    if (contarNaJanela([Number(nome.split('-')[0])], agora, janelaMs)) { n++; continue; }
    try { fs.unlinkSync(path.join(pasta, nome)); } catch { /* outro hook já apagou */ }
  }
  return Math.min(max, Math.max(1, n));
}
/** Fica com o gesto `em` para mandar: só um hook consegue, mesmo com vários rodando juntos. Erro de disco: ninguém manda. */
function reivindicarGesto(pasta, em, agora) {
  const dir = path.join(pasta, PASTA_GESTOS_FEITOS);
  try {
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    fs.writeFileSync(path.join(dir, String(em)), '', { flag: 'wx', mode: 0o600 });
  } catch { return false; }
  // Marcas com mais do dobro da validade do gesto não servem mais: o gesto delas já venceu.
  try {
    for (const nome of fs.readdirSync(dir)) {
      if (Math.abs(agora - Number(nome)) <= 2 * GESTO_VALE_MS) continue;
      try { fs.unlinkSync(path.join(dir, nome)); } catch { /* outro hook já apagou */ }
    }
  } catch { /* a limpeza fica para a próxima */ }
  return true;
}
/**
 * O gesto pendente mais recente entre as pastas conhecidas, se ainda vale e ainda não saiu. Gesto com hora mais de 1 s
 * no futuro (relógio que voltou, arquivo escrito à mão) não sai: viraria o "já visto" e calaria todo gesto de verdade
 * até o relógio chegar lá (achado A6 da auditoria de 03/12).
 */
function gestoPendente(visto, agora) {
  let melhor = null;
  for (const pasta of pastasParaLer()) {
    const g = obj(lerJson(path.join(pasta, ARQ_GESTO)));
    if (!GESTOS.includes(g.gesto) || !Number.isFinite(g.em) || g.em <= visto || agora - g.em > GESTO_VALE_MS || g.em > agora + FOLGA_RELOGIO_MS) continue;
    if (!melhor || g.em > melhor.em) melhor = { gesto: g.gesto, em: g.em };
  }
  return melhor;
}
function gravarJson(arquivo, dado) {
  fs.mkdirSync(path.dirname(arquivo), { recursive: true });
  const tmp = `${arquivo}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(dado, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, arquivo);
}

// ---------------- rede ----------------
const opcoes = () => ({ url: String(process.env.CLAUDE_PLUGIN_OPTION_IAORG_URL || '').replace(/\/+$/, ''), token: String(process.env.CLAUDE_PLUGIN_OPTION_IAORG_TOKEN || '') });

// Registro local opcional (para o simulador e para depurar): só o que já foi reduzido, nunca a entrada bruta. No nível
// detalhe ele guarda o nome do repositório, então o arquivo nasce só para o dono (0600).
function registrar(obj) {
  const f = process.env.IAORG_ESTACAO_REGISTRO;
  if (!f) return;
  try { fs.appendFileSync(f, `${JSON.stringify({ em: Date.now(), ...obj })}\n`, { mode: 0o600 }); } catch { /* sem registro, segue */ }
}

/** https, ou http só na própria máquina (a mesma regra de server/ponte.js): o token e os eventos nunca viajam abertos. */
export const enderecoAceito = (url) => {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' || (u.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname));
  } catch { return false; }
};

/** Manda um evento. `prazo` é um AbortSignal único para todos os envios da vez: a rede nunca passa de 2 s no total. */
async function enviar(ev, prazo) {
  const { url, token } = opcoes();
  if (!/^https?:\/\//.test(url) || !/^iaorg_/.test(token)) { registrar({ pulado: 'sem endereço ou token', ev }); return 'sem endereço ou token'; }
  if (!enderecoAceito(url)) { registrar({ pulado: 'endereço sem https', ev }); return 'endereço sem https'; }
  try {
    // Redirecionamento não é seguido (redirect: 'error'): um 3xx conta como falha, e o evento não vai a outro endereço.
    const r = await fetch(`${url}/api/estacao/evento`, {
      method: 'POST', redirect: 'error', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify(ev), signal: prazo,
    });
    registrar({ enviado: ev, status: r.status });
    return r.status;
  } catch (e) { registrar({ enviado: ev, status: null, erro: e.name }); return 'sem resposta'; }
}
const descreverEnvio = (s) => (s === 204 ? 'aceito' : s === 401 ? 'token inválido ou revogado' : s === 403 ? 'recusado (estação pausada no IAORG ou desligada na empresa)'
  : s === 429 ? 'eventos demais em pouco tempo' : s === 'sem endereço ou token' ? 'sem endereço ou token'
    : s === 'endereço sem https' ? 'endereço recusado: use https (http só em localhost)'
      : Number.isInteger(s) ? `o IAORG respondeu ${s}` : 'sem resposta do IAORG (endereço errado ou fora do ar)');

// ---------------- modo hook ----------------
function lerEntrada() {
  return new Promise((resolve) => {
    let dados = '';
    const fim = () => resolve(dados);
    setTimeout(fim, 1500).unref();
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (c) => { dados += c; if (dados.length > 4 << 20) fim(); });
    process.stdin.on('end', fim);
    process.stdin.on('error', fim);
  });
}

async function comoHook() {
  const { decisao, pasta } = lerDecisao();
  if (!decisao.ligada) return; // desligada: nada é lido além disto, nada sai
  let entrada;
  try { entrada = JSON.parse(await lerEntrada()); } catch { return; }
  const nivel = decisao.nivel;
  // O que é novo na 0.3.0 (a assinatura do pedido, o paralelo e o gesto) só sai com o aceite novo. Sem ele, o pedido e o
  // subagente saem como na versão anterior (só o tipo), nada se conta e o gesto pendente não sai.
  const novo = aceitou(decisao);
  const agora = Date.now();
  const st = lerUso(pasta);
  const bases = tiposDoEvento(entrada);
  // Gesto pedido pela skill que não alcançou o IAORG: sai junto com o próximo evento (em geral o do próprio comando).
  // Sai uma vez só: com vários hooks ao mesmo tempo, manda quem reivindica primeiro; os outros só anotam que viram.
  const gesto = novo ? gestoPendente(st.gestoVisto, agora) : null;
  if (gesto) {
    st.gestoVisto = gesto.em;
    if (reivindicarGesto(pasta, gesto.em, agora)) bases.push({ tipo: 'gesto', gesto: gesto.gesto });
  }
  if (!bases.length) return;
  const cwd = typeof entrada.cwd === 'string' && entrada.cwd ? entrada.cwd : process.cwd();
  const raiz = nivel === 'presenca' ? null : raizDoRepo(cwd);
  const extras = {};
  if (raiz && nivel === 'detalhe') extras.repo = nomeDoRepo(raiz);
  // No nível presença nada disto sai: nem se conta, nem se lê o pedido. Sem o aceite novo, também não.
  if (novo && nivel !== 'presenca' && bases.some((b) => b.tipo === 'pedido')) {
    let rajada = 1;
    try { rajada = marcarEContar(path.join(pasta, PASTA_PEDIDOS), RAJADA_MS, MAX_RAJADA); } catch { /* sem disco: rajada 1 */ }
    // O texto do pedido só é lido aqui, nesta máquina, e vira a assinatura.
    extras.assinatura = assinaturaDoPedido(typeof entrada.prompt === 'string' ? entrada.prompt : '', { rajada });
  }
  if (novo && nivel !== 'presenca' && bases.some((b) => b.tipo === 'agente')) {
    try { extras.paralelo = marcarEContar(path.join(pasta, PASTA_AGENTES), PARALELO_MS, MAX_PARALELO); } catch { extras.paralelo = 1; }
  }
  // O commit é lido no repositório onde aconteceu: o da sessão ou, com git -C <pasta> commit, o dessa pasta.
  const baseCommit = nivel === 'presenca' ? null : bases.find((b) => b.tipo === 'commit');
  if (baseCommit) {
    const r = baseCommit.pastas ? raizDoRepo(path.resolve(cwd, ...baseCommit.pastas.map(semTil))) : raiz;
    if (r) {
      try {
        extras.commit = lerUltimoCommit(r);
        if (extras.commit && nivel === 'detalhe') extras.commit.repo = nomeDoRepo(r);
      } catch { /* sem commit legível */ }
    }
  }
  if (raiz && bases.some((b) => b.tipo === 'sessao_inicio')) {
    // uma vez por dia por repositório; a chave local é um hash, para o arquivo de estado não guardar caminhos
    const id = crypto.createHash('sha256').update(raiz).digest('hex').slice(0, 16);
    const hoje = new Date().toISOString().slice(0, 10);
    if (st.historico[id] !== hoje) { try { extras.historico = lerHistorico(raiz); st.historico[id] = hoje; } catch { /* sem histórico */ } }
  }
  const saida = [];
  for (const b of bases) {
    const ev = b.tipo === 'commit' && !extras.commit ? montarEvento({ tipo: 'terminal' }, nivel, entrada, extras) : montarEvento(b, nivel, entrada, extras);
    if (ev) saida.push(ev);
  }
  const enviar_ = [];
  for (const ev of saida) {
    if (FREQUENTES.includes(ev.tipo)) {
      if (agora - (st.ultimos[ev.tipo] || 0) < INTERVALO_MS) { registrar({ pulado: 'limite de 2 s por tipo', ev }); continue; }
      st.ultimos[ev.tipo] = agora;
    }
    enviar_.push(ev);
  }
  const arqUso = path.join(pasta, ARQ_USO);
  try { gravarJson(arqUso, st); } catch { /* sem disco gravável: segue sem o espaçamento */ }
  if (!enviar_.length) return;
  const prazo = AbortSignal.timeout(REDE_MS); // um prazo só para todos os envios desta vez
  let status = null;
  for (const ev of enviar_) status = await enviar(ev, prazo);
  // Só o resultado (código ou "sem resposta"): serve para /iaorg:estacao estado mostrar que a estação chega ao IAORG.
  try { gravarJson(arqUso, { ...lerUso(pasta), ultimoEnvio: { em: Date.now(), status } }); } catch { /* segue */ }
}

// ---------------- linha de comando ----------------
/** --gesto=<nome>: o personagem faz o gesto na hora. Só com a estação ligada. */
async function comoGesto(nome) {
  const { decisao } = lerDecisao();
  if (!GESTOS.includes(nome)) { console.log(`Gesto desconhecido: ${nome}. Use ${GESTOS.join(', ')}.`); return; }
  if (!decisao.ligada) { console.log('A estação está desligada: ninguém vê o gesto. Ligue com /iaorg:estacao ligar.'); return; }
  if (!aceitou(decisao)) { console.log('Nada saiu: o gesto é novo na versão 0.3.0 do plugin e só sai depois do seu aceite novo. Para dar o aceite, rode /iaorg:estacao ligar de novo.'); return; }
  // Com endereço e token à mão, manda na hora. Sem eles (o caso comum na skill), deixa o gesto pendente e o hook,
  // que sempre os tem, manda no próximo evento: o do próprio comando que rodou isto.
  const status = await enviar({ v: 1, nivel: decisao.nivel, tipo: 'gesto', gesto: nome }, AbortSignal.timeout(REDE_MS));
  if (status === 204) { console.log(`Gesto: ${nome}. O seu personagem já está fazendo.`); return; }
  const pendente = { gesto: nome, em: Date.now() };
  let gravou = false;
  for (const p of pastasParaGravar()) { try { gravarJson(path.join(p, ARQ_GESTO), pendente); gravou = true; } catch { /* tenta as outras */ } }
  console.log(gravou ? `Gesto: ${nome}. Sai em instantes, junto com o próximo evento da estação.` : 'ATENÇÃO: não consegui gravar o gesto no estado local.');
}

async function comoComando(args) {
  const gesto = args.find((a) => a.startsWith('--gesto='))?.slice(8);
  if (gesto != null) return comoGesto(gesto);
  const { decisao, pasta } = lerDecisao();
  const nova = { ...decisao };
  const nivelArg = args.find((a) => a.startsWith('--nivel='))?.slice(8);
  if (nivelArg != null) {
    if (!NIVEIS.includes(nivelArg)) { console.log(`Nível desconhecido: ${nivelArg}. Use presenca, atividade ou detalhe.`); return; }
    nova.nivel = nivelArg;
  }
  const liga = args.includes('--ligar');
  const desliga = args.includes('--desligar');
  if (liga) nova.ligada = true;
  if (desliga) nova.ligada = false;
  // Ligar ou escolher o nível com esta versão é o aceite do que ela manda (a skill explica o que sai logo em seguida).
  if (liga || nivelArg != null) nova.aceite = ACEITE;
  let gravadas = [];
  if (liga || desliga || nivelArg != null) {
    nova.decididoEm = Date.now();
    for (const p of pastasParaGravar()) { try { gravarJson(path.join(p, ARQ_DECISAO), nova); gravadas.push(p); } catch { /* tenta as outras */ } }
    if (!gravadas.length) { console.log(`ATENÇÃO: não consegui gravar o estado local em ${pastasParaGravar().join(', ')}. Nada mudou: a estação continua ${decisao.ligada ? 'LIGADA' : 'desligada'}.`); return; }
  }
  const final = gravadas.length ? nova : decisao;
  // Avisa o IAORG na hora só quando a estação muda de fato (e só se o endereço e o token estiverem à mão: na skill,
  // em geral não estão, e o aviso sai no próximo evento do hook, que sempre os tem).
  if (decisao.ligada && !final.ligada) await enviar({ v: 1, nivel: final.nivel, tipo: 'sessao_fim' }, AbortSignal.timeout(REDE_MS));
  if (!decisao.ligada && final.ligada) await enviar({ v: 1, nivel: final.nivel, tipo: 'sessao_inicio' }, AbortSignal.timeout(REDE_MS));
  const uso = pastasParaLer().map(lerUso).filter((u) => u.ultimoEnvio).sort((a, b) => b.ultimoEnvio.em - a.ultimoEnvio.em)[0];
  const linhas = [
    `Estação: ${final.ligada ? 'LIGADA' : 'desligada'}`,
    `Nível: ${final.nivel}`,
    `Estado local: ${path.join(gravadas[0] || pasta, ARQ_DECISAO)}`,
    uso ? `Último envio ao IAORG: ${descreverEnvio(uso.ultimoEnvio.status)} (${new Date(uso.ultimoEnvio.em).toLocaleString('pt-BR')})`
      : 'Último envio ao IAORG: nenhum ainda. O primeiro sai no próximo pedido ao Claude.',
  ];
  if (final.ligada && !aceitou(final)) {
    linhas.push('Aceite novo: falta. A assinatura de cada pedido, o paralelo dos subagentes e o gesto (novos na versão 0.3.0) só saem depois de você rodar /iaorg:estacao ligar de novo.');
  }
  console.log(linhas.join('\n'));
}

async function principal() {
  const args = process.argv.slice(2).filter((a) => !a.startsWith('--dados='));
  if (args.some((a) => ['--ligar', '--desligar', '--estado'].includes(a) || a.startsWith('--nivel=') || a.startsWith('--gesto='))) {
    // A skill espera este comando: ele termina em no máximo 3 s. Depois do prazo da rede (2 s), uma consulta de DNS
    // ainda presa seguraria o processo até responder (8 s com um DNS lento, na auditoria de 04/12).
    setTimeout(() => process.exit(0), LINHA_DE_COMANDO_MS).unref();
    return comoComando(args);
  }
  // Modo hook: nada de saída, nunca falha, e um teto de tempo para nunca ficar pendurado.
  const sair = () => process.exit(0);
  process.on('uncaughtException', sair);
  process.on('unhandledRejection', sair);
  setTimeout(sair, 6000).unref();
  try { await comoHook(); } catch { /* nunca quebra a sessão */ }
  process.exit(0);
}

// Só roda quando chamado como programa (o teste importa as funções puras sem disparar nada).
let direto = false;
try { direto = !!process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href; } catch { /* importado */ }
if (direto) principal();
