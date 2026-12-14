// A tabela pública das regras da partida e os números que elas usam. Puro: sem Three.js, sem navegador.
// `docs/arena/PARTIDA.md` sai daqui (função `documento`); o teste compara os dois, então mudar a regra muda a
// tabela. Cada regra cabe numa linha: se não couber, a regra está errada.
//
// Vocabulário: os nomes são descritivos ("onda de correção") até a equipe de história entregar o glossário.

/**
 * Versão das regras: a padrão de `novaPartida` (01/12/2026, decisão da direção: a versão 3 vira a padrão). Toda
 * gravação leva a versão com que foi feita e toca com ela (AR-PLAT-022): as da 1 e da 2 seguem tocando como foram
 * feitas, byte a byte.
 */
export const VERSAO_REGRAS = 3;

const SEG = 1000, MIN = 60 * SEG, H = 60 * MIN;

// Os números de cada versão das regras. Uma versão nova entra aqui sem apagar as antigas: uma gravação da
// versão 1 sempre toca com os números da versão 1. As posições são frações da rota, de 0 (o nosso Núcleo)
// a 1 (o deles), medidas em `public/arena/planta.js` (torres de fora em 0,38 e 0,62; o rio em 0,5).
const V1 = Object.freeze({
    VEL: 0.01,                  // fração da rota por segundo: do nosso quartel ao deles em uns 90 s
    QUARTEL: 0.05,              // onde a nossa onda nasce
    ESPERA_RIO: 0.46,           // onde a onda sem push espera, do nosso lado do rio
    SAIDA_ADV: 0.95,            // onde as tropas adversárias nascem (o quartel deles)
    PARADA_ADV: 0.41,           // até onde elas descem: diante da nossa torre de fora, que elas pressionam
    TORRES_ELES: { 1: 0.62, 2: 0.75, 3: 0.9 }, // anel de fora, do meio e de dentro, em cada rota
    NUCLEO_ELES: 0.97,          // o cerco do Núcleo, quando as três torres da rota caíram
    FOLGA: 0.03,                // distância entre quem se segura frente a frente
    CADENCIA: 30 * SEG,         // no máximo uma onda a cada 30 s por herói e rota
    TROPAS: { p: 3, m: 5, g: 7 },
    FORCA: { teste: 3, ci: 4, trava: 3 },
    FORCA_MAX: 6,
    JANELA_SEQ: 15 * MIN, SEQ_MIN: 3,
    JANELA_RAJADA: 3 * MIN, RAJADA_MIN: 3,
    OCIO: 3 * MIN, SAIDA: 15 * MIN, // os tempos do contrato da estação (docs/estacao/CONTRATO.md)
    TRABALHA_CADA: 5 * MIN,
    PRESSAO: [1 * H, 4 * H, 24 * H],
    JANELA_CLASSE: 30, TROCA_CLASSE: 3,
    JANELA_CONJUNTO: 40, TROCA_CONJUNTO: 2, CONJUNTO: 4,
    DIA_DE: 6, DIA_ATE: 18,
    DANO_SEM_PLANO: 0.25, VIDA_MIN: 0.1,
    MANA_PASSO: 0.05,
    MAX_FALHAS_ROTA: 8,         // acima disso, a falha nova reforça a mais antiga da rota (a memória tem teto)
    MAX_REFS: 20,               // commits lembrados por onda, para o desfeito achar a onda certa
    // o que a versão 2 mudou; na versão 1 fica como era
    DESCANSO: 'fonte',          // onde o herói descansa com 3 min parado
    TETO_CERCO: Infinity,       // ondas que o cerco mostra; acima disso as ondas engrossam
    ONDA_CHEGA: false,          // lance quando a onda entra no cerco
    INTERVALO_QUEDA: 0,         // entre duas torres que caem no mesmo marco
    LONGO: null,                // o pedido que segue em andamento vira lance
    PRESSAO_NO_ABATE: false,    // a pressão que sai com o abate vai no próprio lance do abate
    COMPASSO_CERCO: 0,          // o cerco recebe as ondas nesse compasso (como o quartel solta); quem chega espera ao pé da torre
    // o que a versão 3 mudou (rodada 3, o voto do júri); nas versões 1 e 2 fica desligado
    TETO_MINUTO: 0,             // eventos com lance por minuto, por herói (e os do time, juntos); acima, o evento é recusado
    MARCO_INFORMADO: false,     // marco e vitória só pelo evento `objetivo` (a tarefa nunca conta marco)
    TORRE_COM_TRABALHO: false,  // a torre do marco cai numa rota onde uma onda nossa chegou ao cerco, de fora para dentro
    DANO_COM_EFEITO: false,     // `torre_dano` só sai quando a vida da torre muda
    CERCO_POR_HEROI: false,     // o PR entrega ou recua só as ondas do herói dele; mesclado entrega também as que ainda marcham
    SEQ_CRESCE_CADA: 0,         // `sequencia { fase: cresce }` no máximo uma vez nesse intervalo, por herói
    LANTERNA_NA_ARENA: false,   // a lanterna do rio só para quem ainda está na arena quando o Guardião é vencido
    DESFEITO_NO_QUARTEL: false, // o commit desfeito com a onda ainda no quartel sai da onda que se forma
    PAUSA_COM_CAUSA: false,     // a mana fecha só a pausa que ela abriu (a pausa avisada fecha com o aviso)
    HEROI_NA_COVA: false,       // o herói que vai à cova do Guardião tem lance (`heroi_trabalha { modo: guardiao }`)
    RELOGIO_INICIO: false,      // o primeiro `dia`/`noite` diz que é o estado inicial (`inicio: true`), não uma virada
    REF_UMA_VEZ: false,         // o mesmo commit (mesmo `ref`) reenviado não vira onda de novo; a tarefa sem id não conta
    MARCA_DEDUCAO: false,       // o lance leva `deduzido: true` quando o fato foi deduzido pela fonte (o push do git)
    // o que a rodada 4 acrescentou à versão 3; nas versões 1 e 2 fica desligado
    RIO: 0.5,                   // o meio do rio, na fração da rota (public/arena/planta.js)
    CRUZA_NO_RIO: false,        // `onda_cruza` sai quando a onda passa o meio do rio, e não no instante do push
    JANELA_TRAVESSIA: 60 * SEG, // as ondas do mesmo push que passam o rio nessa janela saem num lance só (a hora é a da última)
    COMPASSO_EXATO: false,      // a chegada ao pé da torre conta na hora exata (não no fim do passo do relógio), e a onda que volta a marchar perde a vez
    PASSO_FIXO: 0,              // o movimento anda em passos fixos, alinhados ao relógio (ms): a cadência de quem chama `avancar` não muda nada
    GUARDIAO_NA_FILA: false,    // o terceiro Guardião ao mesmo tempo tem lance: espera a vez no rio (e, se fechar antes, se recolhe)
    // o que a versão 4 acrescentou (rodada 5: o ruído do minuto); nas versões 1, 2 e 3 fica desligado
    MINUTO_DO_TIME: 0,          // lances por minuto no time inteiro: a presença sai no fim do minuto, junta por tipo, no espaço que sobra
    ITEM_JUNTO: false,          // o mesmo item de vários heróis no mesmo instante sai num lance só, com `n` e a lista
    // o que a rodada 7 acrescentou à versão 4 (o voto do júri da rodada 6); nas versões 1, 2 e 3 fica desligado
    ACAO_UMA_VEZ: false,        // a ação com `id` já visto, do mesmo tipo e fase, é recusada (como o `ref` do commit)
    JURI_MINIMO: 0,             // o fecho do júri é conferido (um por júri; o resultado e a mediana saem das notas) e aprova só com esse número de juízes
    MARCO_FINCA: false,         // o marco informado finca uma pedra numerada ao pé da torre; a torre só cai com aprovação, e só a que tem pedra
    PORTA_CODIGO: false,        // `quem` e `projeto` de todo envelope com a forma de código da porta das ações
    PUBLICA_SEM_CODIGO: false,  // na versão pública, o lance da ação vai sem código livre (só opção de lista, número e a rota)
    PRESENCA_POR_ACAO: false,   // a ação de um herói conta como presença dele: quem age está em campo
    PAR_JANELA: 0,              // o mesmo fato pelos dois caminhos (ms): a ação é o lance, o eco do gênero vai ao fundo
    FRENTE_FIXA: false,         // frente e projeto são o mesmo nome: a frente que chega antes fica com a rota que o projeto terá
    ACAO_EM_ORDEM: false,       // o plano e a carta selada andam em ordem; a carta só é enviada depois de aprovada
    TEXTO_FIEL: false,          // a frase diz quem age pelo papel certo e o que de fato aconteceu (o Guardião, a carta)
    // o que o conserto da rodada 7 acrescentou à versão 4 (o voto do júri da rodada 7); nas versões 1, 2 e 3 fica desligado
    GUARDA: 0,                  // júri que refaz: as tropas de guarda param nesta fração da rota (a travessia, do lado deles); 0 desliga
    FORCA_GUARDA: 3,            // a força da guarda quando o fecho não traz a mediana
    VOLTA_DO_JURI: false,       // a aprovação do júri só muda o mapa se a equipe julgada voltou antes (equipe_volta da mesma equipe e frente)
    PEDRA_SO_COM_TRABALHO: false, // a pedra só vai a rota com trabalho (onda que saiu ou ação com frente), nunca à que só tem projeto declarado
    PUSH_SEM_PRESENCA: false,   // o push deduzido pela fonte cruza as ondas e não faz ninguém entrar, descansar nem sair
    PAR_SO_DECLARADO: false,    // o mesmo fato: só a fonte que manda ações (config.acoes, ou uma ação já vista) segura o lance do jogo; um para um
    SEM_ATRASO: false,          // nenhum lance sai atrás de um mais novo: o que esperou sai com a hora em que sai
    ACAO_JUNTA: false,          // a ação que passa do espaço do minuto sai junto com as do mesmo tipo, no fim dele, com `n`
    ROTEIRO: false,             // config.roteiro (a seção 2 do roteiro): a partida não emite o que o roteiro tira do palco
    PUBLICA_SEM_PESSOA: false,  // na versão pública, o lance de ação sem `quem`, e o nível de cada herói fora do retrato e dos lances
    ESTADO_FIXO: false,         // as chaves do estado nascem em novaPartida: a mesma ordem em qualquer cadência
    VOLTA_COM_LANCE: false,     // quem descansava e volta a agir tem lance de trabalho (não volta calado)
    // o que o conserto da rodada 8 acrescentou à versão 4 (o voto do júri da rodada 8); nas versões 1, 2 e 3 fica desligado
    TETO_PROJETOS: 0,           // projetos com rota na partida; do seguinte em diante, o projeto não ganha rota (0: sem teto)
    TETO_FILA: 0,               // objetivos de outro id na fila; o seguinte é recusado (0: sem teto)
    JURIS: 0,                   // júris que a partida lembra; nenhum sai da memória, e o júri novo além disso é recusado (0: sem teto)
});

export const VERSOES = {
  1: V1,
  // versão 2 (01/12/2026, decisões da direção): descanso na rota, onda que chega ao cerco, teto do cerco,
  // torres que caem uma por vez, o trabalho longo
  2: Object.freeze({
    ...V1,
    DESCANSO: 'rota',
    TETO_CERCO: 5,
    ONDA_CHEGA: true,
    INTERVALO_QUEDA: 8 * SEG,
    LONGO: Object.freeze({ depois: 5 * MIN, cada: 5 * MIN }),
    PRESSAO_NO_ABATE: true,
    COMPASSO_CERCO: 30 * SEG,
  }),
};
// versão 3 (01/12/2026, o voto do júri da rodada 2): marco e vitória informados, torre só onde houve trabalho,
// lance sem efeito não sai, sem o eco do trabalho longo, cerco por herói, teto de lances por minuto. É a padrão
// desde a rodada 5 (decisão da direção, 01/12/2026, 16h55).
VERSOES[3] = Object.freeze({
  ...VERSOES[2],
  LONGO: null,
  TETO_MINUTO: 6,
  MARCO_INFORMADO: true,
  TORRE_COM_TRABALHO: true,
  DANO_COM_EFEITO: true,
  CERCO_POR_HEROI: true,
  SEQ_CRESCE_CADA: 30 * SEG,
  LANTERNA_NA_ARENA: true,
  DESFEITO_NO_QUARTEL: true,
  PAUSA_COM_CAUSA: true,
  HEROI_NA_COVA: true,
  RELOGIO_INICIO: true,
  REF_UMA_VEZ: true,
  MARCA_DEDUCAO: true,
  CRUZA_NO_RIO: true,
  COMPASSO_EXATO: true,
  PASSO_FIXO: 1000,
  GUARDIAO_NA_FILA: true,
});
// versão 4 (rodada 5, o ruído do minuto): a 3 inteira, mais o minuto do time. Entrou como versão nova, e não dentro
// da 3, porque muda o que uma gravação da 3 dá: a partida de demonstração pede a 3 e tem de dar os mesmos lances,
// nos mesmos instantes (AR-PLAT-022). Pedida por configuração (`novaPartida({ versao: 4 })`).
VERSOES[4] = Object.freeze({
  ...VERSOES[3],
  MINUTO_DO_TIME: 6,
  ITEM_JUNTO: true,
  // rodada 7 (o voto do júri da rodada 6): a camada das ações contra repetir e forjar, uma história só, a torre do roteiro
  ACAO_UMA_VEZ: true,
  JURI_MINIMO: 3,
  MARCO_FINCA: true,
  PORTA_CODIGO: true,
  PUBLICA_SEM_CODIGO: true,
  PRESENCA_POR_ACAO: true,
  PAR_JANELA: 10 * SEG,
  FRENTE_FIXA: true,
  ACAO_EM_ORDEM: true,
  TEXTO_FIEL: true,
  // as torres que caem juntas (a vitória, as aprovações seguidas): uma a cada 20 s, no máximo 3 por minuto, para o
  // minuto caber em 6 lances com o resto do jogo (com 15 s, a semente 8 do time de agentes chegou a 7 num minuto)
  INTERVALO_QUEDA: 20 * SEG,
  // o conserto da rodada 7 (o voto do júri da rodada 7): a outra metade do 1.18, o roteiro da empresa, o minuto das ações
  GUARDA: 0.53,               // a travessia do lado deles: o meio do rio (0,5) mais a folga de quem se encara
  VOLTA_DO_JURI: true,
  PEDRA_SO_COM_TRABALHO: true,
  PUSH_SEM_PRESENCA: true,
  PAR_SO_DECLARADO: true,
  SEM_ATRASO: true,
  ACAO_JUNTA: true,
  ROTEIRO: true,
  PUBLICA_SEM_PESSOA: true,
  ESTADO_FIXO: true,
  VOLTA_COM_LANCE: true,
  // o conserto da rodada 8 (o voto do júri da rodada 8): a memória com teto também para códigos novos de projeto, objetivo e júri
  TETO_PROJETOS: 64,          // como as frentes (a frente é o projeto)
  TETO_FILA: 64,
  JURIS: 128,                 // um mês simulado do time tem até 16; a nossa gravação, 3
});
/** A versão mais nova das regras (a que as provas da rodada usam); a padrão de `novaPartida` é VERSAO_REGRAS. */
export const VERSAO_NOVA = 4;

/** As sete tropas: o tipo do commit. Nomes descritivos até o glossário da história. */
export const TROPAS = {
  feat: 'onda de criação',
  fix: 'onda de correção',
  refactor: 'onda de reforma',
  perf: 'onda ligeira',
  test: 'onda de vigia',
  docs: 'onda de escribas',
  chore: 'onda de sapadores',
};

/** As nove famílias de habilidade: a intenção do pedido (docs/rpg/INTERFACES.md, seção 2). */
export const FAMILIAS = {
  criar: 'habilidade de criar', consertar: 'habilidade de consertar', melhorar: 'habilidade de melhorar',
  explorar: 'habilidade de explorar', planejar: 'habilidade de planejar', revisar: 'habilidade de revisar',
  ensinar: 'habilidade de ensinar', lancar: 'habilidade de lançar', conversar: 'habilidade de conversar',
  simples: 'habilidade simples',
};

/** Itens: cada um é a marca de um feito real, uma vez por partida e por herói. Sem ouro, sem loja. */
export const ITENS = {
  'estandarte-da-travessia': 'a primeira onda do herói que cruzou o rio (push com onda esperando)',
  'escudo-da-linha': 'a primeira falha que o herói fechou (teste que passa ou correção)',
  'selo-da-mescla': 'o primeiro Pull Request do herói mesclado',
  'pedra-da-torre': 'a tarefa do herói que derrubou uma torre',
  'lanterna-do-rio': 'trabalhou com o Guardião aberto e estava lá quando ele foi vencido',
  'fogo-do-mensageiro': 'a primeira publicação do herói que deu certo',
};

/** O vocabulário fixo dos lances (INTERFACES.md, seção 3, mais os que a partida propõe). */
export const LANCES = [
  'heroi_entra', 'heroi_sai', 'heroi_descansa', 'heroi_trabalha', 'reuniao', 'classe', 'nivel', 'item',
  'onda_sai', 'onda_cruza', 'onda_chega', 'onda_recua', 'cerco', 'trabalho_longo',
  'adversarias_surgem', 'adversarias_abatidas', 'pressao',
  'habilidade', 'suprema', 'invocacao', 'sequencia',
  'torre_dano', 'torre_cai', 'nucleo_cai', 'partida_fim',
  'guardiao_surge', 'guardiao_vencido', 'mensageiro', 'mana', 'pausa', 'dia', 'noite',
  'gesto', 'aplauso', 'marca', 'chamado',
  // as nossas ações (direção de 01/12/2026, 21h20): um lance só, com o campo `acao` igual ao tipo do envelope
  'acao',
];
/**
 * Lances que só a versão 4 emite (rodada 7). Ficam fora de LANCES enquanto a equipe do som não tiver o som de cada
 * um (scripts/test-som.mjs pede um som para cada lance da lista); a direção junta quando houver.
 */
export const LANCES_V4 = ['marco'];
/** Lances que nascem da passagem do tempo depois de um fato (a causa é o fato que abriu a contagem). */
export const LANCES_DE_TEMPO = ['heroi_descansa', 'heroi_sai', 'sequencia', 'pressao', 'onda_sai', 'onda_chega', 'torre_cai', 'nucleo_cai', 'partida_fim', 'onda_cruza', 'item'];
/** Lances que nascem só do relógio da empresa: a direção manda (linha 14). */
export const LANCES_DO_RELOGIO = ['dia', 'noite'];
/** Lances de quem assiste ou de gesto: efeito, nunca mudam a partida (AR-INTR-016). */
export const LANCES_DE_EFEITO = ['gesto', 'aplauso', 'marca', 'chamado'];

/**
 * A tabela pública. `linha` é o número da linha na tabela da direção (DIRECAO.md, "O trabalho vira a partida").
 * `teste` é o nome (ou o começo do nome) do teste em scripts/test-partida.mjs: o teste confere que existe.
 */
export const REGRAS = [
  { id: 'heroi', linha: 1, item: 'AR-PART-007', trabalho: 'pessoa ou agente', partida: 'herói (`heroi_entra`)',
    regra: 'Cada `quem` novo vira um herói, uma vez só; a classe sai do tipo de commit que mais pesa no histórico (aprendiz abaixo de 3 commits) e o nível é o de carreira.',
    exemplo: '`sessao_inicio` de v1a2 → `heroi_entra { heroi: v1a2, classe: guardiao, nivel: 4 }`: entra um herói de classe Baluarte, nível 4', teste: 'linha 1' },
  { id: 'rota', linha: 2, item: 'AR-PART-008', trabalho: 'frente de trabalho ou projeto', partida: 'rota',
    regra: 'O 1º projeto que aparece fica com a rota do meio, o 2º com a de cima, o 3º com a de baixo; do 4º em diante, a rota com menos projetos (empate: meio, cima, baixo); a rota do projeto não muda na partida, e sem projeto é a do meio.',
    exemplo: 'projetos p1, p2, p3, p4 → meio, cima, baixo, meio', teste: 'linha 2' },
  { id: 'onda', linha: 3, item: 'AR-PART-009', trabalho: 'commit', partida: 'onda (`onda_sai`)',
    regra: 'Commit: uma onda sai do quartel da rota do projeto e marcha; a tropa é o tipo do commit (sete) e o tamanho é o do commit (p 3, m 5, g 7 tropas).',
    exemplo: '`commit { tipo: fix, tamanho: m }` → `onda_sai { rota: meio, tropa: fix, tamanho: m, n: 5 }`: onda de correção', teste: 'linha 3' },
  { id: 'adversarias', linha: 4, item: 'AR-PART-010', trabalho: 'teste que falha, tarefa travada', partida: 'tropas adversárias (`adversarias_surgem`)',
    regra: 'Teste que falha ou tarefa travada: tropas adversárias saem do quartel deles e descem a rota (3 tropas); falhar de novo reforça a mesma falha (+1, até 6).',
    exemplo: '`teste { ok: false }` → `adversarias_surgem { rota: meio, motivo: teste, forca: 3 }`', teste: 'linha 4' },
  { id: 'abate', linha: 5, item: 'AR-PART-011', trabalho: 'teste que passa, correção', partida: 'o herói e a torre abatem (`adversarias_abatidas`)',
    regra: 'Teste que passa ou commit `fix` abate as tropas das falhas de teste do mesmo herói na rota; a tarefa destravada abate as da trava; o CI verde, as do CI (pela torre); cada falha leva só as suas tropas.',
    exemplo: '`teste { ok: true }` → `adversarias_abatidas { rota: meio, por: heroi, n: 3 }`', teste: 'linha 5' },
  { id: 'habilidade', linha: 6, item: 'AR-PART-012', trabalho: 'pedido ao Claude', partida: 'habilidade; pedido épico é a suprema',
    regra: 'Pedido ao Claude: habilidade do herói, da família da intenção do pedido; escala épica é a suprema; sem assinatura, habilidade simples.',
    exemplo: '`pedido { assinatura: { intencao: consertar, escala: epica } }` → `suprema { familia: consertar }`', teste: 'linha 6' },
  { id: 'invocacao', linha: 7, item: 'AR-PART-013', trabalho: 'subagentes', partida: 'invocações (`invocacao`)',
    regra: 'Subagentes: o herói invoca `paralelo` aliados (1 a 12); eles se desfazem quando o turno acaba (`ocioso`) ou a estação desliga.',
    exemplo: '`agente { paralelo: 4 }` → `invocacao { n: 4 }`; `ocioso` → `invocacao { n: 0 }`', teste: 'linha 7' },
  { id: 'torre', linha: 8, item: 'AR-PART-014', trabalho: 'tarefa concluída', partida: 'a torre racha (`torre_dano`)',
    regra: 'Tarefa com id racha a torre de fora da rota dela: a sua parte do plano (sem plano, 25%), até 10% da vida; nunca derruba.',
    exemplo: 'objetivo de 44 tarefas e `tarefa_concluida { id: t1 }` na rota do meio → `torre_dano { torre: eles-meio-1, vida: 0,775 }`; a mesma tarefa de novo → nada', teste: 'linha 8' },
  { id: 'marco', linha: 8, item: 'AR-PART-014', trabalho: 'marco cumprido', partida: 'torres caem (`torre_cai`)',
    regra: 'Marco informado derruba a sua parte das 11 torres, uma a cada 8 s, de fora para dentro, onde uma onda chegou ao cerco.',
    exemplo: 'objetivo de 3 marcos, uma onda no cerco do meio e `objetivo { id, cumpridos: 1 }` → `torre_cai` de eles-meio-1, eles-meio-2, eles-meio-3 e eles-nucleo-a, 8 s entre uma e outra', teste: 'linha 8' },
  { id: 'nucleo', linha: 9, item: 'AR-PART-015', trabalho: 'objetivo da empresa', partida: 'o Núcleo adversário',
    regra: 'O Núcleo deles cai só com `objetivo { fim: vitoria }`, depois das torres das rotas com trabalho, e a partida acaba em vitória; o nosso Núcleo nunca cai e não existe derrota.',
    exemplo: '`objetivo { id, fim: vitoria }` → `torre_cai` das que faltam nas rotas com onda no cerco (as rotas vazias ficam de pé), uma por vez, e então `nucleo_cai { lado: eles }`, `partida_fim { resultado: vitoria }`', teste: 'linha 9' },
  { id: 'guardiao', linha: 10, item: 'AR-PART-016', trabalho: 'auditoria, incidente', partida: 'o Guardião do rio',
    regra: 'Incidente ou auditoria aberta: o Guardião surge na primeira cova livre do rio (incidente prefere a nossa, auditoria a deles) ou espera a vez; fechar o vence; quem trabalha com ele aberto vai à cova.',
    exemplo: '`incidente { fase: abre }` → `guardiao_surge { cova: nos }`; o terceiro ao mesmo tempo → `guardiao_surge { espera: true }`; trabalho com ele aberto → `heroi_trabalha { modo: guardiao }`; `{ fase: fecha }` → `guardiao_vencido`', teste: 'linha 10' },
  { id: 'mensageiro', linha: 11, item: 'AR-PART-017', trabalho: 'publicação em produção', partida: 'o mensageiro chega à base',
    regra: 'Publicação que deu certo: o mensageiro chega à base, com fogos; publicação que falhou: ele chega sem fogos.',
    exemplo: '`publicacao { ok: true }` → `mensageiro { ok: true }`', teste: 'linha 11' },
  { id: 'mana', linha: 12, item: 'AR-PART-018', trabalho: 'orçamento de tokens', partida: 'a mana do time',
    regra: 'A mana do time é a fração do orçamento (0 a 1) por dentro e uma de quatro faixas por fora (cheia ≥ 75%, meia ≥ 35%, baixa acima de 0, vazia); a barra muda com a faixa (pública) ou a cada 5 pontos (interna).',
    exemplo: '`mana { fracao: 0.3 }` → pública `mana { faixa: baixa }`; interna `mana { fracao: 0.3 }`', teste: 'linha 12' },
  { id: 'sequencia', linha: 13, item: 'AR-PART-019', trabalho: 'vários commits seguidos', partida: 'sequência (`sequencia`)',
    regra: 'Três commits do mesmo herói com no máximo 15 min entre um e outro abrem uma sequência; cada commit a mais a faz crescer (lance a cada 30 s, no máximo); 15 min sem commit a fecham.',
    exemplo: 'commits às 10:00, 10:06, 10:12 → `sequencia { n: 3, fase: abre }`; às 10:27 → `{ n: 3, fase: fecha }`', teste: 'linha 13' },
  { id: 'dia', linha: 14, item: 'AR-PART-020', trabalho: 'hora do dia', partida: 'dia e noite no mapa',
    regra: 'É dia das 6h às 18h na hora da empresa (o fuso vai gravado na partida); a reprise usa a hora gravada, nunca a de quem assiste.',
    exemplo: 'fuso −180, 21:00 UTC → 18:00 da empresa → `noite`; o primeiro lance do relógio diz o estado de partida (`dia { inicio: true }`)', teste: 'linha 14' },

  // ---- o que faltava na tabela da direção ----
  { id: 'queda', linha: null, item: 'AR-PART-014', trabalho: 'marco cumprido: qual torre', partida: 'a ordem da queda (`torre_cai`)',
    regra: 'Entre as torres que podem cair, a do anel mais de fora, depois a mais rachada (empate: meio, cima, baixo); o Núcleo, só depois de uma rota inteira; sem onda no cerco, a queda espera.',
    exemplo: 'meio-1 rachada e cima-1 inteira, as duas com onda no cerco, marco que derruba uma → `torre_cai { torre: eles-meio-1 }`; nenhuma onda em cerco nenhum → nada, até a primeira `onda_chega`', teste: 'linha 8' },
  { id: 'push', linha: null, item: 'AR-PART-021', trabalho: 'push', partida: 'a onda cruza o rio (`onda_cruza`)',
    regra: 'Sem push, a onda para na beira do rio do nosso lado; o push do herói libera as ondas dele naquela rota, e o lance sai quando cada uma passa o meio do rio.',
    exemplo: '3 commits sem push → 3 ondas esperam; `push` → 4 s depois, `onda_cruza { ondas: 3 }` com a causa no push; a onda presa no choque antes do rio só cruza depois do abate', teste: 'push' },
  { id: 'pr', linha: null, item: 'AR-PART-022', trabalho: 'Pull Request', partida: 'as fases do cerco (`cerco`)',
    regra: 'Pull Request aberto, em revisão e aprovado são as fases do cerco; mesclado entrega as ondas do herói dele (as que ainda marcham, quando chegam); fechado sem mesclar as faz recuar, sem dano.',
    exemplo: '`pr { estado: mesclado }` de v1a2 → `cerco { fase: mesclado, ondas: 4 }` (as 4 de v1a2; as de outro herói ficam no cerco)', teste: 'Pull Request' },
  { id: 'ci', linha: null, item: 'AR-PART-023', trabalho: 'CI', partida: 'tropas do CI',
    regra: 'CI vermelho faz surgir 4 tropas adversárias na rota; CI verde: a torre abate as tropas do CI; CI pendente não vira nada.',
    exemplo: '`ci { fase: fim, ok: false }` → `adversarias_surgem { motivo: ci, forca: 4 }`', teste: 'CI' },
  { id: 'desfeito', linha: null, item: 'AR-PART-024', trabalho: 'commit ou publicação desfeita', partida: 'a onda recua; o mensageiro volta',
    regra: 'Commit desfeito: a onda dele recua (ou o commit sai da onda que ainda se forma no quartel) e sai da sequência e da conta; publicação desfeita: o mensageiro volta.',
    exemplo: '`desfeito { alvo: commit, ref: a1b2 }` → `onda_recua`; ainda no quartel → `onda_recua { de: quartel }`', teste: 'desfeito' },
  { id: 'frequentes', linha: null, item: 'AR-PART-025', trabalho: 'ler, buscar, escrever, terminal, web, pensar', partida: 'o herói trabalha (`heroi_trabalha`)',
    regra: 'Ler, buscar, escrever, terminal, web e pensar: o herói trabalha na rota, um lance quando ele volta ao trabalho e no máximo um a cada 5 min; nunca dano, abate ou onda.',
    exemplo: '40 eventos de leitura e escrita em 10 min → 2 `heroi_trabalha`', teste: 'frequentes' },
  { id: 'presenca', linha: null, item: 'AR-PART-026', trabalho: 'estação liga, fica ociosa, desliga', partida: 'o herói entra, descansa, sai',
    regra: 'Estação liga: o herói entra; 3 min parado: descansa onde está, na rota; 15 min parado ou estação desligada: volta à fonte e sai.',
    exemplo: 'último evento 10:00 → `heroi_descansa { onde: rota }` 10:03 → `heroi_sai` 10:15; um evento às 10:05 o põe de pé na mesma rota', teste: 'entrar e sair' },
  { id: 'reuniao', linha: null, item: 'AR-PART-027', trabalho: 'reunião', partida: 'a praça da base (`reuniao`)',
    regra: 'Reunião: o herói da reunião vai à praça da base e volta à rota no trabalho seguinte; os outros não se movem.',
    exemplo: '`reuniao` de v1a2 → `reuniao { heroi: v1a2 }`', teste: 'reunião' },
  { id: 'pressao', linha: null, item: 'AR-PART-028', trabalho: 'falha que fica aberta', partida: 'pressão na nossa torre (`pressao`)',
    regra: 'Falha aberta há 1 h, 4 h e 24 h põe pressão 1, 2 e 3 na nossa torre de fora da rota; o abate leva a pressão embora; pressão nunca derruba torre.',
    exemplo: 'teste falhou às 9:00 e segue aberto → `pressao { rota: meio, nivel: 1 }` às 10:00; passa às 10:20 → `adversarias_abatidas { pressao: 0 }`', teste: 'falha que fica aberta' },
  { id: 'tregua', linha: null, item: 'AR-PART-029', trabalho: 'objetivo trocado ou abandonado', partida: 'trégua (`partida_fim`)',
    regra: 'Objetivo trocado ou abandonado: a partida acaba em trégua, sem vencedor; a campanha registra e abre a próxima.',
    exemplo: '`objetivo { id, fim: tregua }` → `partida_fim { resultado: tregua }`', teste: 'objetivo trocado' },
  { id: 'pausa', linha: null, item: 'AR-PART-030', trabalho: 'empresa pausada por falta de verba', partida: 'pausa (`pausa`)',
    regra: 'Empresa pausada (mana zero ou aviso de pausa): os heróis descansam onde estão e pedido não vira habilidade até a verba voltar; a pausa avisada só fecha com o aviso; o resto segue.',
    exemplo: '`mana { fracao: 0 }` → `pausa { fase: abre }`; `pedido` → `heroi_trabalha { modo: pedido }`; `pausa { fase: abre }` e depois `mana { fracao: 0.8 }` → segue pausada', teste: 'pausa' },
  { id: 'itens', linha: null, item: 'AR-PART-031', trabalho: 'feitos reais', partida: 'itens do herói (`item`)',
    regra: 'Item é a marca de um feito real, uma vez por partida e por herói; são seis, cada um com o seu feito (tabela de itens); a lanterna só vai a quem ainda está na arena.',
    exemplo: 'primeiro `pr { estado: mesclado }` de v1a2 → `item { item: selo-da-mescla }`', teste: 'itens' },
  { id: 'placar', linha: null, item: 'AR-PART-032', trabalho: 'quem fez quanto', partida: 'nada: o placar é do time',
    regra: 'Sem abate de herói, sem derrota e sem placar por pessoa: o placar é do time (ondas, travessias, entregas, falhas fechadas, torres).',
    exemplo: '`retrato().placar` = `{ ondas, commits, cruzaram (commits), entregues (ondas), recuaram, falhasAbertas, falhasFechadas, torres, publicacoes, guardioes }`', teste: 'sem placar' },
  { id: 'agente', linha: null, item: 'AR-PART-033', trabalho: 'agente de IA', partida: 'herói',
    regra: 'Agente de IA é herói: a classe vem do tipo das tarefas que ele conclui (`tarefa.tipo`); sem histórico, aprendiz.',
    exemplo: 'agente com 5 tarefas `fix` → classe Baluarte (`classe { classe: guardiao }`)', teste: 'agentes' },
  { id: 'fila', linha: null, item: 'AR-PART-034', trabalho: 'vários objetivos', partida: 'uma partida por vez',
    regra: 'Uma partida por arena: objetivo novo com outro em curso espera na fila, em ordem; as torres nunca se misturam.',
    exemplo: '`objetivo { id: o2 }` com o1 em curso → `retrato().objetivo.fila = 1`', teste: 'vários objetivos' },
  { id: 'relogio', linha: null, item: 'AR-PART-035', trabalho: 'relógio', partida: 'o relógio da partida',
    regra: 'O relógio começa quando o objetivo é dado e anda 1 para 1 com o tempo de verdade; quem comprime é a reprise, que mostra a escala.',
    exemplo: '`retrato().relogio.decorrido` = agora − início', teste: 'relógio' },
  { id: 'fuso', linha: null, item: 'AR-PART-036', trabalho: 'fuso', partida: 'a hora do mapa',
    regra: 'O fuso é o da empresa, fixo e gravado na partida; a mesma gravação dá a mesma hora no mapa em qualquer fuso de quem assiste.',
    exemplo: 'TZ=Asia/Tokyo e TZ=America/Sao_Paulo → o mesmo retrato', teste: 'fuso' },
  { id: 'nivel', linha: null, item: 'AR-PART-037', trabalho: 'experiência', partida: 'nível (`nivel`)',
    regra: 'O nível é de carreira: vem do servidor (experiência só por trabalho, com tetos) e na partida só sobe; a partida nunca dá experiência.',
    exemplo: '`nivel { nivel: 5 }` → `nivel { heroi, nivel: 5 }`', teste: 'nível' },
  { id: 'classe', linha: null, item: 'AR-PART-040', trabalho: 'o que a pessoa mais faz agora', partida: 'troca de classe (`classe`)',
    regra: 'A classe é o tipo mais frequente nos últimos 30 commits do herói; troca só quando outro tipo passa o atual por 3 ou mais.',
    exemplo: '30 commits: 14 fix e 16 feat, Baluarte → segue Baluarte; 17 feat e 13 fix → Arquimago', teste: 'classe' },
  { id: 'encontro', linha: null, item: 'AR-PART-046', trabalho: 'o encontro na rota', partida: 'quem se segura e quem cai',
    regra: 'A onda e as tropas adversárias se seguram onde se encontram e ninguém cai sem fato: a adversária cai com a falha fechada; a nossa onda sai do mapa entregue (PR mesclado), recuada (PR fechado, commit desfeito) ou no fim da partida.',
    exemplo: 'teste falha → as adversárias seguram as ondas no rio; teste passa → `adversarias_abatidas` e as ondas seguem ao cerco', teste: 'encontro' },
  { id: 'chegada', linha: null, item: 'AR-PART-046', trabalho: 'a onda que cruzou chega à torre', partida: 'a onda entra no cerco (`onda_chega`)',
    regra: 'A onda que cruzou entra no cerco da torre deles no compasso de 30 s, contado da hora exata em que chega; o cerco mostra até 5 ondas e as outras o engrossam.',
    exemplo: '7 ondas chegam uma a uma → `onda_chega { cerco: 1 }` … `{ cerco: 5 }`, e as duas últimas `{ cerco: 5, engrossa: true }`', teste: 'onda chega' },
  { id: 'longo', linha: null, item: 'AR-PART-042', trabalho: 'pedido que segue em andamento', partida: 'nada (na versão 2, `trabalho_longo`)',
    regra: 'Não há lance próprio: o pedido em andamento aparece no trabalho do herói (`heroi_trabalha`). Na versão 2 havia o `trabalho_longo`, eco do pedido.',
    exemplo: 'pedido às 10:00, leitura às 10:06, turno sem fim → nada além do trabalho; na versão 2, `trabalho_longo { familia: criar, minutos: 6 }`', teste: 'trabalho longo' },
  { id: 'densidade', linha: null, item: 'AR-PART-043', trabalho: 'muitos commits de uma vez', partida: 'onda maior, com contagem',
    regra: 'O quartel solta no máximo uma onda a cada 30 s por herói e rota; os commits do intervalo saem juntos na onda seguinte, que leva a contagem.',
    exemplo: '10 commits em 1 min → 3 ondas, com 1, 5 e 4 commits', teste: 'densidade' },
  { id: 'rajada', linha: null, item: 'AR-JEIT-009', trabalho: 'pedidos em rajada', partida: 'a aura do herói',
    regra: 'Três pedidos em 3 min acendem a aura do herói (`sequencia` de pedidos) e encadeiam as habilidades; 3 min sem pedido a apagam.',
    exemplo: 'pedidos às 10:00, 10:01, 10:02 → `sequencia { de: pedidos, n: 3, fase: abre }`', teste: 'rajada' },
  { id: 'conjunto', linha: null, item: 'AR-JEIT-007', trabalho: 'o jeito de pedir', partida: 'as quatro habilidades do herói',
    regra: 'As quatro habilidades do herói são as intenções mais usadas nos últimos 40 pedidos; uma sai do conjunto só quando outra a passa por 2.',
    exemplo: 'muitos pedidos de consertar e revisar → o conjunto começa por consertar e revisar', teste: 'conjunto' },
  { id: 'torcida', linha: null, item: 'AR-INTR-016', trabalho: 'aplauso, marca, gesto, chamado', partida: 'efeito',
    regra: 'Aplauso, marca, gesto e chamado viram efeito e nunca mudam a partida.',
    exemplo: 'a mesma gravação com e sem torcida dá o mesmo retrato', teste: 'torcida' },
  { id: 'repetido', linha: null, item: 'AR-PART-038', trabalho: 'envelope repetido ou forjado', partida: 'nada',
    regra: 'Envelope com `seq` repetido ou fora de ordem é ignorado; o mesmo commit (mesmo `ref`) não vira onda de novo; tarefa conta uma vez por id, e sem id não conta; campos estranhos são aparados.',
    exemplo: 'o mesmo envelope duas vezes → a segunda não gera lance; 44 `tarefa_concluida` sem id → nenhuma conta', teste: 'abuso' },
  { id: 'porta', linha: null, item: 'AR-PART-038', trabalho: 'envelope forjado', partida: 'nada (recusado antes de mudar o estado)',
    regra: 'Quem, projeto e ids são códigos opacos (texto ou número, sem nome interno do JavaScript); o seq é inteiro seguro que não salta mais de um milhão; o em não salta mais de 400 dias; até 200 heróis.',
    exemplo: '`quem: __proto__` → recusado ("quem inválido"); `seq: 1e300` → recusado, e o envelope seguinte entra', teste: 'abuso, ataque' },
  { id: 'teto', linha: null, item: 'AR-PART-038', trabalho: 'rajada de eventos', partida: 'nada acima do teto',
    regra: 'No máximo 6 lances por minuto por herói, e 6 dos eventos do time; acima, o evento é recusado (sair, fim de turno, frequentes, commit e objetivo passam).',
    exemplo: 'cem testes que passam num minuto → até 6 lances do herói; os commits do minuto seguem contando na onda', teste: 'abuso, ataque rajada' },
  { id: 'juntam', linha: null, item: 'AR-PART-043', trabalho: 'várias ondas paradas do mesmo herói', partida: 'uma onda só',
    regra: 'Ondas paradas do mesmo herói no mesmo ponto da rota (na beira do rio, no choque) viram uma só: os commits somam e a onda ganha uma tropa por onda que entra, até 12.',
    exemplo: 'seis commits grandes, um por minuto, sem push → uma onda na beira do rio, com 6 commits e 12 tropas', teste: 'ondas que se juntam' },
  { id: 'teto-falhas', linha: null, item: 'AR-PART-010', trabalho: 'muitas falhas na mesma rota', partida: 'reforço da falha mais antiga',
    regra: 'Uma rota guarda até 8 falhas abertas; a nona reforça a mais antiga da rota (+1 de força) e é abatida junto com ela.',
    exemplo: 'nove pessoas com teste falhando na rota do meio → 8 falhas; o teste da 1ª passa e abate as tropas das duas', teste: 'teto de falhas' },
  { id: 'apelidos', linha: null, item: 'AR-PART-045', trabalho: 'dois e-mails ou duas estações da mesma pessoa', partida: 'um herói só',
    regra: 'Dois códigos da mesma pessoa (dois e-mails, duas estações) viram um herói só quando a configuração informa os apelidos (`herois[].apelidos`); sem isso, nada muda.',
    exemplo: '`herois: [{ quem: a, apelidos: [b] }]` e um commit de b → `onda_sai { heroi: a }`; b nunca vira herói à parte', teste: 'apelidos' },
  { id: 'etiqueta', linha: null, item: 'AR-PART-045', trabalho: 'etiqueta de versão no git (tag)', partida: 'marco informado (`objetivo`)',
    regra: 'No git, cada etiqueta de versão vira marco informado (`objetivo`); com o objetivo na configuração, a última antes do fim é a vitória; sem etiqueta, nenhuma torre cai, e o texto diz isso.',
    exemplo: 'etiquetas v0.1, v0.2, v0.3 sem objetivo → `objetivo { marcos: 4, cumpridos: 1 }`, `{ cumpridos: 2 }`, `{ cumpridos: 3 }` (o último trecho fica de pé); com `objetivo { id }` → marcos 3, e a v0.3 é `{ fim: vitoria }`', teste: 'etiqueta' },
  { id: 'elenco', linha: null, item: 'AR-PART-007', trabalho: 'quem é cada pessoa ou agente', partida: 'nome, tipo, papel e epíteto do herói',
    regra: 'O herói da configuração leva nome, tipo (pessoa ou agente), papel e epíteto, que vão ao retrato e às frases; a frase diz o nome, e a classe fica na ficha, nunca no lugar dele.',
    exemplo: '`herois: [{ quem: a, nome: Ana, tipo: pessoa, papel: a líder }]` → "Ana entra na arena na rota do meio (a líder): classe Baluarte, nível 4"; `retrato().herois[0]` leva nome, tipo, papel e epíteto', teste: 'elenco' },
  { id: 'time', linha: null, item: 'AR-PART-032', trabalho: 'a empresa', partida: 'o nosso lado',
    regra: 'O nosso lado leva o nome e a marca da empresa que a configuração der (`time`); a partida só os repassa ao retrato, e nenhum lance os leva.',
    exemplo: '`time: { nome, marca: /arena/local/… }` → `retrato().time`; sem `time`, nada de marca', teste: 'elenco' },
  { id: 'versao', linha: null, item: 'AR-PLAT-022', trabalho: 'regra que muda', partida: 'gravação antiga',
    regra: 'Toda gravação leva a versão das regras e toca sempre com os números dela; a padrão é a 3, e as gravações da 1 e da 2 tocam como foram feitas.',
    exemplo: 'gravação da versão 2 de antes da rodada 5 → os mesmos lances, byte a byte; `novaPartida({})` → versão 3; `versao: 4` pede o minuto do time', teste: 'versão' },
];

/**
 * A versão 3 (rodada 3, o voto do júri), a padrão desde a rodada 5: o que ela mudou em relação à 2. A tabela da
 * direção e a do que faltava, acima, já dizem a regra da 3; esta tabela diz o que mudou e onde está o teste.
 */
export const VERSAO3 = [
  { id: 'marco-informado', item: 'AR-PART-014', regra: 'Marco e vitória são fato informado: só o evento `objetivo` (com o id do objetivo) derruba torre; o Núcleo cai só com `objetivo { fim: vitoria }`; a tarefa racha e nunca derruba nem vence; tarefa sem id não conta.', teste: 'marco informado' },
  { id: 'torre-com-trabalho', item: 'AR-PART-014', regra: 'A torre do marco cai numa rota onde uma onda nossa chegou ao cerco, de fora para dentro em cada rota; o Núcleo, depois de uma rota inteira; sem rota assim, a queda espera a primeira onda chegar; na vitória as rotas vazias ficam de pé.', teste: 'torre com trabalho' },
  { id: 'efeito', item: 'AR-PART-043', regra: 'Lance sem efeito não sai: `torre_dano` só quando a vida da torre muda; em 10% a tarefa vira trabalho do herói. O trabalho longo (`trabalho_longo`) sai: era eco do pedido.', teste: 'lance com efeito' },
  { id: 'cerco-por-heroi', item: 'AR-PART-022', regra: 'O Pull Request é do herói: mesclado entrega (e fechado faz recuar) só as ondas dele no cerco; mesclado entrega também as dele que já cruzaram e ainda marcham, quando chegam.', teste: 'cerco por herói' },
  { id: 'teto-minuto', item: 'AR-PART-038', regra: 'No máximo 6 lances por minuto por herói, e 6 dos eventos do time; acima, o evento é recusado (sair, fim de turno, frequentes, commit e objetivo passam); a sequência que cresce tem lance a cada 30 s.', teste: 'abuso, ataque rajada' },
  { id: 'ref-uma-vez', item: 'AR-PART-038', regra: 'O mesmo commit (mesmo `ref`) reenviado não vira onda de novo.', teste: 'abuso, ataque mesmo commit' },
  { id: 'git-v3', item: 'AR-PART-045', regra: 'Na importação do git, o tipo pesa as linhas por tipo de arquivo antes das palavras do assunto; "(#N)" no fim do assunto é PR mesclado por squash (push e PR deduzidos); o lance do push deduzido leva `deduzido: true`.', teste: 'git (versão 3)' },
  { id: 'resto-v3', item: 'AR-PART-016', regra: 'A lanterna só para quem está na arena; commit desfeito no quartel sai da onda; a mana não fecha a pausa avisada; ir à cova do Guardião é lance; o primeiro dia ou noite leva `inicio: true`.', teste: 'v3, o resto do voto' },
  // rodada 4
  { id: 'travessia', item: 'AR-PART-021', regra: 'O push libera as ondas; `onda_cruza` sai quando cada onda passa o meio do rio (uma onda por lance, causa no push); a onda presa no choque antes do rio só cruza depois do abate.', teste: 'v3, travessia' },
  { id: 'compasso', item: 'AR-PART-003', regra: 'As ondas andam em passos de 1 s alinhados ao relógio; a vez no compasso do cerco conta da hora exata de chegada; a onda que volta a marchar (a torre da frente caiu) perde a vez e pega a seguinte.', teste: 'v3, o compasso' },
  { id: 'terceiro-guardiao', item: 'AR-PART-016', regra: 'Com as duas covas ocupadas, o Guardião novo espera a vez no rio, com lance (`guardiao_surge { espera: true }`); fechado antes de surgir, ele se recolhe, também com lance.', teste: 'v3, o terceiro' },
];

/**
 * A versão 4 (rodada 5, o ruído do minuto; rodada 7, a camada das ações e as pedras): a 3 inteira, mais o minuto
 * do time e as linhas abaixo. Pedida por configuração (`novaPartida({ versao: 4 })`); é versão nova porque muda o
 * que uma gravação da 3 dá. Virar a padrão é decisão da direção depois do episódio.
 */
export const VERSAO4 = [
  { id: 'minuto-do-time', item: 'AR-PART-043', regra: 'No máximo 6 lances por minuto no time: trabalhar fora da cova, descansar, a troca de classe e a sequência que fecha saem no fim do minuto, juntados por tipo (`n`), no espaço que sobra.', teste: 'minuto do time' },
  { id: 'presenca-que-volta', item: 'AR-PART-026', regra: 'A presença que o próprio minuto desmente não sai: quem descansa e volta no mesmo minuto não tem lance de descanso, e quem vai à cova do Guardião não "trabalha na rota" no mesmo minuto.', teste: 'minuto do time' },
  { id: 'itens-juntos', item: 'AR-PART-031', regra: 'O mesmo item ganho por vários heróis no mesmo instante sai num lance só, com `n` e a lista dos heróis.', teste: 'minuto do time' },
  // rodada 7 (o voto do júri da rodada 6 e o roteiro 1.18): a camada das ações, as pedras e o mesmo fato
  { id: 'pedra-e-queda', item: 'AR-PART-014', regra: 'Marco informado finca uma pedra numerada (de 11) ao pé da torre seguinte, de fora para dentro, só em rota com trabalho (onda ou ação com frente) e no Núcleo; a torre cai só quando um júri passa ou o dono aprova um marco, e só a de pedra.', teste: 'v4, pedra e queda' },
  { id: 'vitoria-v4', item: 'AR-PART-015', regra: 'A vitória informada finca as pedras que faltam nas rotas com trabalho e no Núcleo e derruba as torres com pedra, uma a cada 20 s, e o Núcleo por último; a rota sem trabalho fica de pé, mesmo com projeto declarado.', teste: 'v4, pedra só com trabalho' },
  { id: 'pedra-que-espera', item: 'AR-PART-014', regra: 'A pedra que o marco conta e não acha torre livre numa rota com trabalho espera o trabalho: é fincada quando uma rota ganha trabalho (a onda que sai, a ação com frente), com a causa no marco, e não só no marco seguinte.', teste: 'v4, a pedra que espera o trabalho' },
  // conserto da rodada 7 (o voto do júri da rodada 7): a outra metade do 1.18, a guarda do júri
  { id: 'guarda', item: 'AR-PART-046', regra: 'Júri que refaz (de 3 juízes ou mais, ou só com o resultado) põe tropas de guarda na travessia da rota da frente, com força pela distância até 9,5 (meio ponto, uma tropa; até 6): a onda que não cruzou para ali, do nosso lado, e ninguém luta; com menos de 3 juízes, é só o lance; refazer com a guarda de pé é só registro.', teste: 'v4, guarda do júri' },
  { id: 'aprovacao', item: 'AR-PART-014', regra: 'Júri que passa sobre a equipe que voltou antes (`equipe_volta` da mesma equipe e frente) desfaz a guarda da rota (o acumulado cruza) e derruba a torre de pedra dela; sem essa volta, nada muda; o Sol do dono derruba e não abre a travessia.', teste: 'v4, aprovação com a volta' },
  { id: 'acao-uma-vez', item: 'AR-PART-038', regra: 'Ação com o mesmo `id`, do mesmo tipo e na mesma fase, entra uma vez só: a repetida é recusada na porta, antes de o relógio andar. A carta selada tem a ordem dela, por `id`: a fase que a ordem do repasse não deixa repetir é recusada.', teste: 'v4, ação repetida' },
  { id: 'juri-conferido', item: 'AR-PART-038', regra: 'O júri é o `id` do fecho (sem ele, a equipe e a frente, e a volta dela com o baú abre um júri novo): cada juiz vota uma vez e o júri fecha uma vez, sem sair da memória (até 128 júris; o novo além disso é recusado); resultado ou mediana que as notas desmentem e aprovação com menos de 3 juízes são recusados.', teste: 'v4, júri conferido' },
  { id: 'porta-codigo', item: 'AR-PART-038', regra: '`quem` e `projeto` de qualquer evento passam pela mesma forma de código das ações (até 32 letras, algarismos, hífen ou sublinhado); fora dela, a porta recusa.', teste: 'v4, porta geral' },
  { id: 'publica-sem-codigo', item: 'AR-PART-032', regra: 'Na versão pública, o lance de ação não leva código livre (id, frente, equipe, bateria, métrica, de, para, conta, alvo), e o retrato das ações só conta.', teste: 'v4, pública sem código' },
  { id: 'publica-sem-pessoa', item: 'AR-PART-032', regra: 'Na versão pública, o lance de ação não leva `quem` (o papel, `por`, fica) e a ação não mexe na presença de ninguém (nenhum lance de herói leva a causa de uma ação); o nível de cada herói fica por dentro: fora do retrato, da entrada e do lance `nivel`.', teste: 'v4, pública sem pessoa' },
  { id: 'presenca-por-acao', item: 'AR-PART-026', regra: 'Quem age está em campo: na versão interna, a ação de um herói renova a presença dele e o faz entrar, se estava fora (o lance vem logo depois da ação).', teste: 'v4, presença por ação' },
  { id: 'volta-com-lance', item: 'AR-PART-026', regra: 'Quem descansava, ou estava na praça, e volta a agir tem o lance de trabalho (`heroi_trabalha`, modo `acao`) logo depois da ação, mesmo com o minuto cheio: não volta calado (na versão interna).', teste: 'v4, quem volta a agir' },
  { id: 'mesmo-fato', item: 'AR-PART-012', regra: 'O mesmo fato por dois caminhos (pedido e ordem, subagentes e convocação, push e envio, teste e bateria), do mesmo quem, a até 10 s: a ação é o lance e o do jogo sai ao fundo, depois dela e nunca antes, um para um (a ação casa com o evento mais perto dela, um só).', teste: 'v4, o mesmo fato' },
  { id: 'espera-declarada', item: 'AR-PART-012', regra: 'Só a fonte que declara as ações (`acoes: true`, ou uma ação já vista) faz o lance do jogo esperar a ação par, até 10 s: com ela, sai ao fundo logo depois dela; sem ela, sai na frente no fim da espera; sem a declaração, nada espera.', teste: 'v4, o mesmo fato, um para um' },
  { id: 'teto-da-espera', item: 'AR-PART-038', regra: 'A espera do mesmo fato tem teto (64 eventos e 128 lances guardados): o evento que sai da fila solta os lances dele na hora, na frente, e nada fica preso no estado.', teste: 'v4, a espera do mesmo fato tem teto' },
  { id: 'sem-atraso', item: 'AR-PART-003', regra: 'Nenhum lance de fato sai atrás de um mais novo: o que esperou sai com a hora em que sai (logo depois da ação, ou no fim da espera), e a travessia fechada pela janela, na hora em que fecha. O efeito de quem assiste (aplauso, marca) fica fora dessa ordem: sai com a hora dele e não empurra a de ninguém.', teste: 'v4, sem atraso' },
  { id: 'minuto-das-acoes', item: 'AR-PART-043', regra: 'A ação que chega com o minuto já cheio (6 lances) sai no fim dele, junta com as do mesmo tipo num lance só (`n`, `causas`), nunca cortada; saem na hora a primeira de cada tipo, as que decidem (ordem, reação, júri, portão, conta, carta) e a que traz outro lance consigo (o do jogo do mesmo fato, a presença de quem age, a pedra que esperava): a causa antes do que ela causa.', teste: 'v4, o minuto das ações' },
  { id: 'vaga-sem-eco', item: 'AR-PART-003', regra: 'O fim do minuto não guarda vaga para o lance do jogo que ainda espera a ação par: ele conta no minuto em que sai; a mesma gravação dá os mesmos lances com o relógio a cada 1 s ou só nos envelopes, também com a fonte que declara as ações.', teste: 'v4, a cadência com a fonte que declara as ações' },
  { id: 'frente-fixa', item: 'AR-PART-008', regra: 'A frente é o projeto: a ação que chega antes do projeto fixa a rota dele pela regra da linha 2 (do 4º em diante, a rota com menos projetos), e o projeto que chega depois a segue.', teste: 'v4, frente fixa' },
  { id: 'acao-em-ordem', item: 'AR-PART-038', regra: 'Plano: passo só com o plano aberto, adiante e até o total (só a gravação que começa no meio dele o abre pelo passo com o total). Carta: fase só na ordem do repasse, nunca começando pelo dono ou depois dele; enviada só depois de aprovada pelo dono.', teste: 'v4, em ordem' },
  { id: 'so-o-dono', item: 'AR-PART-038', regra: 'Com `dono` na configuração, ordem, reação, troca de conta, portão e as decisões do dono sobre a carta (aprovada, recusada) só valem vindas desses códigos; enviada é a observação do repasse e vale de quem a registra, sempre depois de aprovada.', teste: 'v4, só o dono' },
  { id: 'quem-fala', item: 'AR-PART-007', regra: 'A frase diz quem agiu pelo papel: o dono, um herói ou, sem `quem`, o papel do tipo (a direção convoca e a convocadora toca o sino; na carta, a convocadora recebe e entrega, a equipe escreve, o dono aprova e envia); código desconhecido nunca vira o dono.', teste: 'v4, quem fala' },
  { id: 'cova-vazia', item: 'AR-PART-016', regra: 'O Guardião que se recolhe sem ninguém na cova diz quantos heróis estão na arena, em vez de "sem herói na arena".', teste: 'v4, quem fala' },
  { id: 'carta-publica', item: 'AR-PART-032', regra: 'Na versão pública, a carta é a do lote público do repasse: só as fases chega, na_equipe e enviada, uma por carta, sem ordem a conferir; o lance leva só lado e fase, e o órgão público vira "outro". Fase de dentro é recusada.', teste: 'v4, carta pública' },
  { id: 'git-v4', item: 'AR-PART-045', regra: 'Na importação do git, o push deduzido fecha no fim do bloco de 2 h do relógio da empresa (importar mais tarde não muda o passado) e o projeto vira código (`.github` vira `github`; `minha.app`, `minha-app`).', teste: 'v4, git' },
  // conserto da rodada 7: o fato e a hora do fato, o roteiro da empresa, a ordem do estado
  { id: 'push-deduzido', item: 'AR-PART-026', regra: 'O push deduzido pela fonte (o fim do bloco de 2 h do git) cruza as ondas que esperavam e não faz ninguém entrar, voltar ao trabalho, trocar de rota, descansar nem sair.', teste: 'v4, push deduzido' },
  { id: 'frases-da-torre', item: 'AR-PART-014', regra: 'A frase da torre por um fio diz que só a aprovação a derruba (`queda: aprovacao`), e a do marco da vitória, que as torres caem com ela (`vitoria`), e não que esperam a aprovação.', teste: 'v4, o sentido das frases da torre' },
  { id: 'roteiro', item: 'AR-PART-046', regra: 'Com `roteiro: true` (o roteiro da empresa, seção 2) não saem o Guardião, a suprema, o item, a classe de jogo (nem na entrada, nem no retrato), a troca de classe nem a reunião na praça, e a tropa nasce só do júri que refaz (tarefa travada e teste que falha são trabalho); sem ela, como antes.', teste: 'v4, roteiro da empresa' },
  { id: 'estado-fixo', item: 'AR-PART-003', regra: 'As chaves do estado nascem com a partida: o estado cru é o mesmo, byte a byte, em qualquer cadência de quem chama o relógio.', teste: 'v4, estado em ordem fixa' },
  // conserto da rodada 8 (o voto do júri da rodada 8): a memória dos códigos novos, as juntas que dizem o fato
  { id: 'teto-da-memoria', item: 'AR-PART-038', regra: 'A partida lembra até 64 projetos com rota e 64 objetivos na fila: o projeto seguinte não ganha rota (o evento fica na rota do herói; o do time, na do meio) e o objetivo seguinte de outro id é recusado; código novo não faz o estado crescer.', teste: 'v4, a memória dos códigos novos' },
  { id: 'juntas-fieis', item: 'AR-PART-043', regra: 'A junta do envio soma só os commits dos envios que deram certo e diz quantos falharam (`falharam`); a da captura de fases diferentes diz quantas em cada fase (`fases`): a frase da junta diz o que aconteceu.', teste: 'v4, as frases das juntas' },
];

/** A regra única da torre na versão 4: a torre do júri e a do marco numa linha só (o voto do júri da rodada 6). */
export const REGRA_DA_TORRE_V4 = VERSAO4.find((r) => r.id === 'pedra-e-queda').regra;
/** A regra única da tropa na versão 4: a guarda do júri que refaz (ROTEIRO.md, 1.18; o voto do júri da rodada 7). */
export const REGRA_DA_TROPA_V4 = VERSAO4.find((r) => r.id === 'guarda').regra;

/**
 * Histórico: o que a versão 2 (a padrão até a rodada 5) deixava aberto, e onde a versão 3 fechou. Segue valendo
 * para quem toca uma gravação da 2, que toca como foi feita.
 */
export const ABERTO_NA_V2 = [
  ['Tarefa sem `id`, repetida, conta: 44 envios iguais vencem a partida', 'tarefa sem id não conta; marco e vitória só pelo `objetivo` informado', 'ref-uma-vez, marco-informado'],
  ['O marco é contado pelas tarefas da partida, e o servidor dizer depois "0 marcos" não desfaz', 'marco e vitória só pelo `objetivo { id }`; o Núcleo só com `objetivo { fim: vitoria }`', 'marco-informado'],
  ['O mesmo commit (mesmo `ref`) reenviado com `seq` novo vira onda nova', 'o commit já visto não vira onda', 'ref-uma-vez'],
  ['Sem teto de lances por minuto fora do commit e dos frequentes: cem testes num minuto dão cem lances', 'até 6 lances por minuto por herói, e 6 dos eventos do time', 'teto-minuto'],
  ['A torre do marco cai em rota onde nunca chegou onda', 'a torre cai só em rota com onda no cerco, de fora para dentro em cada rota', 'torre-com-trabalho'],
  ['O Pull Request de uma pessoa entrega as ondas de outra no mesmo cerco', 'o PR entrega e faz recuar só as ondas do herói dele', 'cerco-por-heroi'],
  ['`onda_cruza` sai no instante do push, mesmo com a onda presa antes do rio', 'o lance sai quando a onda passa o meio do rio', 'travessia'],
  ['A hora de `onda_chega` depende de quantas vezes `avancar` é chamado (até 317 ms)', 'passos fixos alinhados ao relógio; compasso pela hora exata', 'compasso'],
  ['O terceiro incidente ao mesmo tempo abre e fecha sem lance', 'o Guardião espera a vez no rio, com lance', 'terceiro-guardiao'],
  ['A lanterna vai para quem saiu da arena; a mana fecha a pausa de feriado; o commit desfeito no quartel segue marchando', 'consertados na versão 3', 'resto-v3'],
];

/** O que NÃO vira lance, e por quê (na versão padrão). Tudo o que entra e não está aqui gera pelo menos um lance. */
export const NAO_VIRA = [
  ['`commit` com a onda do herói ainda se formando no quartel (menos de 30 s da anterior)', 'ele sai na onda seguinte, que leva a contagem de commits'],
  ['`commit` com um `ref` já visto', 'o mesmo commit reenviado não vira onda de novo'],
  ['`ocioso` sem invocações', 'o fim do turno não é descanso: o herói descansa depois de 3 min sem evento'],
  ['`push` sem onda esperando', 'nada a cruzar; o push já está contado nas ondas que cruzaram'],
  ['`push` com onda esperando', 'o lance `onda_cruza` sai depois, quando a onda passa o meio do rio, com a causa no push'],
  ['`ci` pendente', 'ainda não é fato: só o fim do CI conta'],
  ['`ci` verde sem tropas de CI na rota', 'nada a abater'],
  ['eventos frequentes a menos de 5 min do último lance de trabalho do herói', 'densidade: o herói já está trabalhando ali (o modo novo vai para o retrato)'],
  ['`sessao_inicio` com o herói já em campo', 'ele já entrou'],
  ['`ativo` com o herói trabalhando no mesmo modo', 'sinal de presença; só renova a contagem do descanso'],
  ['`nivel` igual ou menor que o atual', 'o nível só sobe'],
  ['`mana` sem mudar a faixa (pública) ou 5 pontos (interna)', 'a barra não pisca à toa'],
  ['`tarefa_concluida` com um id já contado, ou sem id', 'cada tarefa conta uma vez; sem id não há como saber se é repetida'],
  ['`reuniao` com o herói já na praça', 'ele já está lá'],
  ['`objetivo` sem id, sem mudança, ou de outro objetivo (vai para a fila)', 'nada mudou nesta partida'],
  ['`objetivo` com marco e nenhuma onda nossa em cerco nenhum', 'a queda espera a primeira onda chegar ao cerco; o lance sai nessa hora, com a causa no objetivo'],
  ['`objetivo` que derruba torres enquanto as de um marco anterior ainda caem', 'a queda espera a vez: o lance sai na hora dela, com a causa no objetivo'],
  ['`objetivo` depois que a vitória foi informada', 'a vitória já está a caminho: as torres e o Núcleo caem na contagem'],
  ['envelope com `seq` repetido ou menor', 'repetição ou ataque'],
  ['evento acima de 6 lances no minuto do mesmo herói (ou dos eventos do time)', 'o teto contra rajada; sair, fim de turno, frequentes, commit e objetivo passam'],
  ['qualquer evento depois do fim da partida', 'a campanha abre a próxima'],
  ['tipo de evento desconhecido', 'sem tradução boa, não vira nada (e nunca quebra)'],
  ['texto do pedido, arquivos, saídas de comando, nomes de projeto', 'nunca entram na partida'],
  ['na versão 4: presença num minuto que já tem 6 lances, ou desfeita no mesmo minuto (o trabalho de quem volta a agir não é cortado)', 'o retrato mostra o herói; os lances de jogo nunca são cortados'],
  ['ação com texto livre, campo que o tipo não tem, número que não é número, opção fora da lista ou `quem` que não é código', 'a porta recusa o envelope inteiro, antes de o relógio andar'],
  ['ação acima de 120 no minuto, ou de 40 do mesmo tipo', 'rajada absurda; abaixo disso, nenhuma ação é cortada'],
  ['`portao` com o estado que o portão já tem', 'nada mudou'],
  ['na versão 4: ação com `id` já visto, do mesmo tipo e na mesma fase', 'a repetição não rende: a porta recusa'],
  ['na versão 4: fecho do júri que as notas desmentem, segundo fecho do mesmo júri, voto depois do fecho do júri (com ou sem `id`; sem `id`, até a equipe voltar com o baú), juiz que vota duas vezes, aprovação com menos de 3 juízes', 'a porta recusa; com menos de 3 notas e sem resultado, o fecho sai como refaz (`abaixoDoMinimo`)'],
  ['na versão 4: voto ou fecho de um júri novo com 128 júris na partida', 'a porta recusa: nenhum júri sai da memória, então nenhum fecho entra duas vezes'],
  ['na versão 4: júri que refaz com menos de 3 juízes', 'sai só o lance da ação (`abaixoDoMinimo`): sem o mínimo de juízes, nenhuma guarda'],
  ['na versão 4: júri que refaz numa rota que já tem a guarda de pé', 'entra como registro (`registro`): a guarda segue, sem tropa nova (roteiro, regra 19)'],
  ['na versão 4: júri que passa sem a volta da equipe julgada (`equipe_volta` da mesma equipe e frente, antes do fecho)', 'sai só o lance da ação, com `semVolta`: nada muda no mapa'],
  ['na versão 4: passo do plano sem plano aberto (o que chega depois do fecho, inclusive) e sem ser o primeiro plano da partida, para trás ou acima do total; fechar o plano sem plano aberto; carta fora da ordem do repasse, ou vista pela primeira vez numa fase do dono ou de depois dele; `enviada` sem `aprovada`', 'a porta recusa'],
  ['na versão 4, pública: fase da carta que o lote público do repasse não tem', 'a porta recusa; o que é de dentro fica dentro'],
  ['na versão 4: ação do dono vinda de outro código (com `dono` na configuração)', 'a porta recusa'],
  ['na versão 4: júri que passa ou Sol do dono num marco sem torre com pedra de pé', 'sai só o lance da ação, com `semPedra`: nenhuma torre cai'],
  ['na versão 4: ação que chega com o minuto já cheio (6 lances), sem outro lance consigo', 'sai junta com as do mesmo tipo no fim do minuto (`n`, `causas`), ou antes, logo antes do lance do jogo do mesmo fato, se o evento de trabalho chega depois dela no mesmo minuto; nunca é cortada'],
  ['na versão 4: marco sem torre livre numa rota com trabalho (nenhuma onda saiu, nenhuma ação com frente, ou as torres delas já com pedra)', 'a pedra espera uma rota com trabalho e é fincada quando o trabalho chega, com a causa no marco; a vitória finca as do Núcleo assim mesmo'],
  ['na versão 4: objetivo de outro id com 64 na fila', 'a fila de objetivos tem teto: ele fica de fora, com o motivo'],
  ['na versão 4: push deduzido pela fonte de quem não está na partida', 'nada a cruzar, e ninguém entra por causa dele'],
  ['na versão 4, pública: `nivel`', 'o nível de cada herói fica por dentro (sem comparar pessoas)'],
  ['na versão 4, com o roteiro da empresa: incidente, auditoria e CI vermelho', 'o Guardião e a tropa que não nasce do júri que refaz ficam fora do palco; a tarefa travada, o teste que falha e a reunião são trabalho do herói'],
];

import { ARQUETIPOS } from '../../arquetipos.js';
import { ACOES, ACOES_V4, CAMPOS_COMUNS, MOTIVOS_ACAO, MOTIVOS_SO_V4, FASES_DO_DONO, FASES_DEPOIS_DO_DONO, FASES_PUBLICAS_CARTA, CARTA_PUBLICA } from './acoes.js';

/**
 * As nossas ações (direção do dono, 01/12/2026, 21h20: o que se joga é o nosso trabalho; o mapa de três rotas é o palco).
 * Valem em todas as versões das regras: uma ação é fato da empresa, e não regra do jogo. O contrato de cada tipo
 * (campos, faixas, listas) está em ./acoes.js e vira a tabela do documento; estas são as regras.
 */
export const ACOES_REGRAS = [
  { id: 'acao-lance', regra: 'Toda ação válida vira um lance `acao`, com `acao` igual ao tipo, os campos conferidos, `quem`, `causa` e, com frente, a `rota` (só o lugar no palco: nunca muda a rota de um projeto); nada vira onda, tropa ou herói.', teste: 'ações: cada tipo' },
  { id: 'acao-porta', regra: 'Só número (aparado à faixa), opção da lista, sim ou não e código opaco; texto livre, campo que o tipo não tem ou `quem` que não é código recusam o envelope inteiro antes de o relógio andar.', teste: 'ações: texto livre' },
  { id: 'acao-teto', regra: 'O teto de lances por minuto não corta ação (elas são a história); a porta recusa só a rajada absurda: mais de 120 ações num minuto, ou mais de 40 do mesmo tipo.', teste: 'ações: rajada' },
  { id: 'acao-primeira', regra: 'A primeira ação de cada tipo na partida leva `primeira: true`, e a frase dela ganha a linha que explica o que a empresa está fazendo.', teste: 'ações: frases' },
  { id: 'acao-juri', regra: 'Júri que fecha aprovado é marco: cai a torre de fora ainda de pé na rota da frente, nunca a do Núcleo, e ela conta nas torres do objetivo; sem resultado, ele sai das notas.', teste: 'ações: júri' },
  { id: 'acao-equipes', regra: 'A convocação põe a equipe em campo na frente dela e a volta a tira; o retrato mostra as equipes em campo, por frente.', teste: 'ações: equipes' },
  { id: 'acao-energia', regra: 'A energia (janela, semana, ritmo, conta) e a troca de conta ficam no retrato, para a ampulheta e os cristais; na versão pública, janela e semana vão em faixas.', teste: 'ações: energia' },
  { id: 'acao-portao', regra: 'O portão começa fechado; a ação `portao` muda o estado; repetir o estado que ele já tem não vira lance.', teste: 'ações: portão' },
  { id: 'acao-antigos', regra: '`teste` com `passou` ou `falhou` é a bateria (ação); `teste { ok }` segue sendo o trabalho do herói, com tropas; `incidente` segue com o Guardião.', teste: 'ações: o teste antigo' },
  { id: 'acao-compat', regra: 'Gravação sem ação toca como antes, byte a byte: a demonstração e as gravações antigas dão os mesmos lances, e o retrato só ganha `acoes` quando houve alguma.', teste: 'ações: compatibilidade' },
];

const LISTA = (l) => l.map((x) => `\`${x}\``).join(', ');
const faixa = (a, b) => `${String(a).replace('.', ',')} a ${String(b).replace('.', ',')}`;
function descreverCampo(k, sp) {
  if (sp.t === 'n') return `\`${k}\` (${faixa(sp.min, sp.max)})`;
  if (sp.t === 'i') return `\`${k}\` (inteiro, ${faixa(sp.min, sp.max)})`;
  if (sp.t === 'o') return `\`${k}\` (${LISTA(sp.lista)})`;
  if (sp.t === 'c') return `\`${k}\` (código)`;
  if (sp.t === 'b') return `\`${k}\` (sim ou não)`;
  if (sp.t === 'ln') return `\`${k}\` (até ${sp.max} notas, ${faixa(sp.min, sp.maxv)})`;
  if (sp.t === 'lo') return `\`${k}\` (lista de até ${sp.max}, de ${LISTA(sp.lista)})`;
  return `\`${k}\``;
}

const esc = (s) => String(s).replace(/\|/g, '\\|');

/** A tabela pública em Markdown, gerada da tabela acima. `docs/arena/PARTIDA.md` começa por ela. */
export function documento() {
  const L = [];
  L.push('<!-- gerado por public/arena/partida/regras.js (node scripts/simular-partida.mjs --documento); não edite à mão -->');
  L.push('# A partida: as regras que transformam o trabalho em jogo', '');
  L.push(`Versão das regras: **${VERSAO_REGRAS}**, a padrão desde 01/12/2026. Toda gravação leva a versão com que foi feita e toca com ela: as gravações da versão 1 e da 2 seguem tocando como foram feitas, byte a byte. Regra de ferro: **nenhum lance sem fato de trabalho.** Sem ouro, sem loja, sem herói adversário, sem abate de herói, sem placar por pessoa e sem derrota: o nosso Núcleo nunca cai. Nenhum sorteio decide nada: os mesmos eventos dão sempre a mesma partida.`, '');
  L.push('## As nossas ações (direção do dono, 01/12/2026, 21h20)', '');
  L.push('O que se joga na Arena é o nosso trabalho: o mapa de três rotas é o palco. Cada ação real da empresa entra como um envelope do tipo dela e sai como um lance `acao`, com `acao` igual ao tipo, os campos conferidos, `quem` (código opaco) e `causa` (o `seq`). Valem em todas as versões das regras. Só números, opções de lista e códigos opacos (até 32 letras, algarismos, hífen ou sublinhado; sem espaço, ponto ou arroba): texto de mensagem, de pedido ou de cliente nunca entra.', '');
  L.push('| Regra | Item |', '|---|---|');
  for (const r of ACOES_REGRAS) L.push(`| ${esc(r.regra)} | ${r.id} |`);
  L.push('', `Todo tipo aceita também ${Object.entries(CAMPOS_COMUNS).map(([k, sp]) => descreverCampo(k, sp)).join(', ')}. O número fora da faixa é aparado a ela; o campo que não vem fica fora do lance (ou leva o padrão, onde a tabela diz).`, '');
  L.push('| Tipo (`ev.tipo`) | A ação real | Campos | Tem de vir | Padrão | O que muda no estado |', '|---|---|---|---|---|---|');
  for (const [tipo, A] of Object.entries(ACOES)) {
    const vem = [...(A.obrigatorio || []).map((k) => `\`${k}\``), ...(A.algum ? [`um de ${LISTA(A.algum)}`] : [])].join('; ') || '-';
    const pad = A.padrao ? Object.entries(A.padrao).map(([k, v]) => `\`${k}\`: ${typeof v === 'boolean' ? (v ? 'sim' : 'não') : `\`${v}\``}`).join(', ') : '-';
    L.push(`| \`${tipo}\` | ${esc(A.oQue)} | ${esc(Object.entries(A.campos).map(([k, sp]) => descreverCampo(k, sp)).join('; '))} | ${esc(vem)} | ${esc(pad)} | ${esc(A.estado || 'só o lance')} |`);
  }
  L.push('', 'Campos que o motor acrescenta ao lance: `rota` (com frente ou projeto), `primeira` (a primeira vez do tipo), `convocadaEm` ou `semConvocacao` (na volta da equipe), `mediana`, `resultado` e `calculado` (no fecho do júri sem eles), `marco` e `semTorre` (no júri aprovado). Recusas da porta das ações: ' + Object.entries(MOTIVOS_ACAO).filter(([k]) => !MOTIVOS_SO_V4.includes(k)).map(([, m]) => `\`${m}\``).join(', ') + ' (as da versão 4 estão na seção dela).', '');
  L.push('## A tabela da direção, linha a linha', '');
  L.push('| Linha | No trabalho | Na partida | A regra | Exemplo | Item |', '|---|---|---|---|---|---|');
  for (const r of REGRAS.filter((x) => x.linha)) L.push(`| ${r.linha} | ${esc(r.trabalho)} | ${esc(r.partida)} | ${esc(r.regra)} | ${esc(r.exemplo)} | ${r.item} |`);
  L.push('', '## O que faltava na tabela', '');
  L.push('| No trabalho | Na partida | A regra | Exemplo | Item |', '|---|---|---|---|---|');
  for (const r of REGRAS.filter((x) => !x.linha)) L.push(`| ${esc(r.trabalho)} | ${esc(r.partida)} | ${esc(r.regra)} | ${esc(r.exemplo)} | ${r.item} |`);
  L.push('', `## A versão ${VERSAO_NOVA}: o minuto do time, as pedras e a camada das ações (pedida por configuração)`, '');
  L.push('É a versão 3 inteira, mais as linhas abaixo. Entrou como versão nova, e não dentro da 3, porque muda o que uma gravação da 3 dá: a partida de demonstração e as gravações feitas na 3 tocam com a 3 e dão os mesmos lances, nos mesmos instantes. Virar a padrão é uma linha (`VERSAO_REGRAS` em `public/arena/partida/regras.js`), e a decisão é da direção.', '');
  L.push(`**A torre, numa linha:** ${REGRA_DA_TORRE_V4} No Episódio 1 nenhuma torre cai: os marcos fincam pedra.`, '');
  L.push(`**A tropa, numa linha:** ${REGRA_DA_TROPA_V4} Só o júri que passa a desfaz; com o roteiro da empresa, é a única tropa que nasce.`, '');
  L.push('| O que muda | A regra na versão 4 | Item |', '|---|---|---|');
  for (const r of VERSAO4) L.push(`| ${r.id} | ${esc(r.regra)} | ${r.item} |`);
  L.push('', 'Os contratos que mudam na versão 4 (os outros tipos ficam iguais):', '');
  L.push('| Tipo | Campos | Tem de vir | O que muda no estado |', '|---|---|---|---|');
  for (const [tipo, A] of Object.entries(ACOES_V4)) L.push(`| \`${tipo}\` | ${esc(Object.entries(A.campos).map(([k, sp]) => descreverCampo(k, sp)).join('; '))} | ${esc((A.obrigatorio || []).map((k) => `\`${k}\``).join('; ') + (tipo === 'juri' ? '; no voto, `juiz`' : ''))} | ${esc(A.estado || 'só o lance')} |`);
  L.push('', 'A carta selada anda na ordem do repasse: de `chega` a `triada` ou `retida`; de `com_dono` a `aprovada`, `recusada` ou de volta à equipe; `enviada` só depois de `aprovada` (ou `envio_incerto`). A primeira fase vista de uma carta pode ser qualquer uma, menos as do dono e as de depois dele (' + LISTA(FASES_DEPOIS_DO_DONO) + '). Com `dono` na configuração, as decisões do dono (' + LISTA(FASES_DO_DONO) + ') só valem vindas dele; `enviada` é a observação do repasse, que viu sair o que o dono selou. Na versão pública, a carta é a do lote público: só as fases ' + LISTA(FASES_PUBLICAS_CARTA) + ', uma por carta, e o lance leva só os campos ' + LISTA(CARTA_PUBLICA) + ' (o órgão público vira `outro`).', '');
  L.push('Recusas da porta que só a versão 4 tem: ' + MOTIVOS_SO_V4.map((k) => `\`${MOTIVOS_ACAO[k]}\``).join(', ') + '. Todas antes de o relógio andar: a recusa não gasta `seq` nem muda o estado.', '');
  L.push('Na versão 4 o lance ganha: `por` (quem agiu, pelo papel: `dono`, `heroi`, `time` ou o papel do tipo), `fundo` (o lance do jogo de um fato que a ação já conta), `substitui` e `passo` (plano), `juizes`, `abaixoDoMinimo` e `registro` (fecho do júri), `guarda` (a força da guarda que o fecho que refaz põe), `abre` (o fecho que passa desfaz a guarda), `semVolta` (o fecho que passa sem a volta da equipe julgada), `torre` ou `semPedra` (júri que passa, Sol do dono num marco), `naArena` (o Guardião que se recolhe com a cova vazia), `junto`, `n` e `causas` (as ações do mesmo tipo que saíram juntas no fim do minuto; a que esperou sozinha sai com `junto`, sem `n` e `causas`), `falharam` (a junta do envio com envios que falharam) e `fases` (a junta da captura de fases diferentes), `queda: aprovacao` (a torre por um fio) e `vitoria` (o marco da vitória). A guarda do júri sai como `adversarias_surgem` e `adversarias_abatidas` com `motivo: juri`, `guarda: true` (e `por: juri` quando se desfaz); no retrato, ela fica nas `adversarias` da rota, com `guarda: true`. Lance novo: `marco` (`torres`, `pedras`, `de`, `cumpridos`, `marcos`, `primeira`). Na versão pública, o lance de ação perde os códigos livres e o `quem`; a entrada e o retrato perdem o nível.');
  L.push('', '## O que a versão 3 mudou em relação à 2', '');
  L.push('| O que muda | A regra na versão 3 | Item |', '|---|---|---|');
  for (const r of VERSAO3) L.push(`| ${r.id} | ${esc(r.regra)} | ${r.item} |`);
  L.push('', '## Histórico: o que a versão 2 deixava aberto', '');
  L.push('A versão 2 foi a padrão até 01/12/2026; a 3 fechou estes caminhos. Quem toca uma gravação da versão 2 toca com eles, como ela foi feita. "Só a fonte autenticada entra" é de outra camada (o servidor e a vitrine): o motor confere a forma do envelope, não quem o mandou.', '');
  L.push('| Aberto na versão 2 | Como a versão 3 fecha | Linha da versão 3 |', '|---|---|---|');
  for (const [a, f, id] of ABERTO_NA_V2) L.push(`| ${esc(a)} | ${esc(f)} | ${id} |`);
  L.push('', 'Envelopes recusados em todas as versões (a porta): `quem inválido`, `projeto inválido`, `seq inválido`, `seq salta demais`, `em inválido`, `em salta demais à frente do relógio`, `heróis demais na partida`. Da versão 3 em diante: `teto de lances por minuto`, `tarefa sem id não conta`, `commit já visto (mesmo ref)`, `objetivo sem id`, `o marco espera uma onda chegar ao cerco`. Na versão 4: `presença: sai no fim do minuto`, `mesmo fato: a ação par decide` (com a fonte que declara as ações, o lance do jogo espera até 10 s pela ação do mesmo fato: sai ao fundo, logo depois dela, se ela vem; na frente, no fim da espera, se não vem), `ação: sai junta no fim do minuto`, `marco contado: a pedra espera uma rota com trabalho`, `push deduzido de quem não está na partida`, `nível: fica por dentro na versão pública`, `objetivo novo: a fila de objetivos está cheia` e, com o roteiro da empresa, `roteiro da empresa: o Guardião fica fora do palco` e `roteiro da empresa: a tropa nasce só da Volta à Forja`.');
  L.push('', '## As sete tropas e as famílias de habilidade', '');
  L.push('| Tipo do commit | Tropa |', '|---|---|');
  for (const [k, v] of Object.entries(TROPAS)) L.push(`| \`${k}\` | ${v} |`);
  L.push('', '| Intenção do pedido | Família |', '|---|---|');
  for (const [k, v] of Object.entries(FAMILIAS)) L.push(`| \`${k}\` | ${v} |`);
  L.push('', '## As classes: o lance leva o id, a ficha do herói mostra o título', '');
  L.push('| Tipo de commit que mais pesa | `id` no lance | Título |', '|---|---|---|');
  for (const [k, a] of Object.entries(ARQUETIPOS)) L.push(`| \`${k}\` | \`${a.id}\` | ${a.titulo} |`);
  L.push('| (menos de 3 commits) | `aprendiz` | Aprendiz |');
  L.push('', '"Guardião" é só o do rio (linha 10); a classe de quem mais conserta é o Baluarte. A classe é um atributo do herói, na ficha: a frase diz o nome de quem joga, nunca a classe no lugar dele.');
  L.push('', '## Os itens (marcas de feitos reais)', '');
  L.push('| Item | O feito |', '|---|---|');
  for (const [k, v] of Object.entries(ITENS)) L.push(`| \`${k}\` | ${v} |`);
  L.push('', '## O que NÃO vira lance', '');
  L.push('| Evento | Por quê |', '|---|---|');
  for (const [e, p] of NAO_VIRA) L.push(`| ${esc(e)} | ${esc(p)} |`);
  L.push('', '## Os lances', '');
  L.push('Todo lance traz `tipo`, `em` (hora do servidor, em ms) e `causa`: o `seq` do evento de trabalho que o gerou. Os lances de tempo (' + LANCES_DE_TEMPO.map((t) => `\`${t}\``).join(', ') + ') levam a causa do fato que abriu a contagem. Só `dia` e `noite` têm causa `relogio`. Na versão 4, o lance que junta vários heróis leva `heroi` (o primeiro), `herois` (todos), `n` e `causas`.', '');
  L.push(LANCES.map((t) => `\`${t}\``).join(', ') + '. Só na versão 4: ' + LANCES_V4.map((t) => `\`${t}\``).join(', ') + '.');
  return L.join('\n') + '\n';
}
