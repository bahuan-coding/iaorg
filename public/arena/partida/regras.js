// A tabela pública das regras da partida e os números que elas usam. Puro: sem Three.js, sem navegador.
// `docs/arena/PARTIDA.md` sai daqui (função `documento`); o teste compara os dois, então mudar a regra muda a
// tabela. Cada regra cabe numa linha: se não couber, a regra está errada.
//
// Vocabulário: os nomes são descritivos ("onda de correção") até a equipe de história entregar o glossário.

/** Versão das regras. Toda gravação leva a versão com que foi feita e toca com ela (AR-PLAT-022). */
export const VERSAO_REGRAS = 2;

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
];
/** Lances que nascem da passagem do tempo depois de um fato (a causa é o fato que abriu a contagem). */
export const LANCES_DE_TEMPO = ['heroi_descansa', 'heroi_sai', 'sequencia', 'pressao', 'onda_sai', 'onda_chega', 'torre_cai', 'nucleo_cai', 'partida_fim'];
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
    exemplo: '`sessao_inicio` de v1a2 → `heroi_entra { heroi: v1a2, classe: guardiao, nivel: 4 }`: entra um Baluarte de nível 4', teste: 'linha 1' },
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
    regra: 'Tarefa concluída racha a torre deles mais de fora na rota da tarefa; rachar nunca derruba.',
    exemplo: 'plano de 44 tarefas: cada uma tira 0,9 × 11 ÷ 44 = 22,5% da vida, que para em 10%; sem plano, 25% por tarefa', teste: 'linha 8' },
  { id: 'marco', linha: 8, item: 'AR-PART-014', trabalho: 'marco cumprido', partida: 'torres caem (`torre_cai`)',
    regra: 'Marco cumprido derruba a parte dele das 11 torres, uma por vez, de fora para dentro, a mais rachada primeiro.',
    exemplo: 'objetivo de 3 marcos: o 1º derruba 4 torres (11 ÷ 3, arredondado), as 3 de fora e uma do meio, 8 s entre uma e outra; empate: meio, cima, baixo; sem marcos, uma torre a cada 1/12 do objetivo', teste: 'linha 8' },
  { id: 'nucleo', linha: 9, item: 'AR-PART-015', trabalho: 'objetivo da empresa', partida: 'o Núcleo adversário',
    regra: 'O Núcleo deles cai só com o objetivo em 100%, depois da última torre, e a partida acaba em vitória; o nosso Núcleo nunca cai e não existe derrota.',
    exemplo: '`objetivo { progresso: 1, fim: vitoria }` → `torre_cai` das que faltam, uma por vez, e então `nucleo_cai { lado: eles }`, `partida_fim { resultado: vitoria }`', teste: 'linha 9' },
  { id: 'guardiao', linha: 10, item: 'AR-PART-016', trabalho: 'auditoria, incidente', partida: 'o Guardião do rio',
    regra: 'Incidente ou auditoria aberta: o Guardião surge numa cova do rio (incidente na do nosso lado, auditoria na outra; ocupada, a outra; as duas ocupadas, espera a vez); fechar o vence; quem trabalha com ele aberto vai à cova.',
    exemplo: '`incidente { fase: abre }` → `guardiao_surge { cova: nos }`; `{ fase: fecha }` → `guardiao_vencido`', teste: 'linha 10' },
  { id: 'mensageiro', linha: 11, item: 'AR-PART-017', trabalho: 'publicação em produção', partida: 'o mensageiro chega à base',
    regra: 'Publicação que deu certo: o mensageiro chega à base, com fogos; publicação que falhou: ele chega sem fogos.',
    exemplo: '`publicacao { ok: true }` → `mensageiro { ok: true }`', teste: 'linha 11' },
  { id: 'mana', linha: 12, item: 'AR-PART-018', trabalho: 'orçamento de tokens', partida: 'a mana do time',
    regra: 'A mana do time é a fração do orçamento (0 a 1) por dentro e uma de quatro faixas por fora (cheia ≥ 75%, meia ≥ 35%, baixa acima de 0, vazia); a barra muda com a faixa (pública) ou a cada 5 pontos (interna).',
    exemplo: '`mana { fracao: 0.3 }` → pública `mana { faixa: baixa }`; interna `mana { fracao: 0.3 }`', teste: 'linha 12' },
  { id: 'sequencia', linha: 13, item: 'AR-PART-019', trabalho: 'vários commits seguidos', partida: 'sequência (`sequencia`)',
    regra: 'Três commits do mesmo herói com no máximo 15 min entre um e outro abrem uma sequência; cada commit a mais a faz crescer; 15 min sem commit a fecham.',
    exemplo: 'commits às 10:00, 10:06, 10:12 → `sequencia { n: 3, fase: abre }`; às 10:27 → `{ n: 3, fase: fecha }`', teste: 'linha 13' },
  { id: 'dia', linha: 14, item: 'AR-PART-020', trabalho: 'hora do dia', partida: 'dia e noite no mapa',
    regra: 'É dia das 6h às 18h na hora da empresa (o fuso vai gravado na partida); a reprise usa a hora gravada, nunca a de quem assiste.',
    exemplo: 'fuso −180, 21:00 UTC → 18:00 da empresa → `noite`', teste: 'linha 14' },

  // ---- o que faltava na tabela da direção ----
  { id: 'push', linha: null, item: 'AR-PART-021', trabalho: 'push', partida: 'a onda cruza o rio (`onda_cruza`)',
    regra: 'Sem push, a onda para na beira do rio do nosso lado; o push do herói faz cruzar todas as ondas dele que esperam naquela rota.',
    exemplo: '3 commits sem push → 3 ondas esperam; `push` → `onda_cruza { ondas: 3 }`', teste: 'push' },
  { id: 'pr', linha: null, item: 'AR-PART-022', trabalho: 'Pull Request', partida: 'as fases do cerco (`cerco`)',
    regra: 'Pull Request aberto, em revisão e aprovado são as fases do cerco na torre da rota; mesclado entrega as ondas do cerco; fechado sem mesclar as faz recuar, sem dano.',
    exemplo: '`pr { estado: mesclado }` → `cerco { fase: mesclado, ondas: 4 }`', teste: 'Pull Request' },
  { id: 'ci', linha: null, item: 'AR-PART-023', trabalho: 'CI', partida: 'tropas do CI',
    regra: 'CI vermelho faz surgir 4 tropas adversárias na rota; CI verde: a torre abate as tropas do CI; CI pendente não vira nada.',
    exemplo: '`ci { fase: fim, ok: false }` → `adversarias_surgem { motivo: ci, forca: 4 }`', teste: 'CI' },
  { id: 'desfeito', linha: null, item: 'AR-PART-024', trabalho: 'commit ou publicação desfeita', partida: 'a onda recua; o mensageiro volta',
    regra: 'Commit desfeito: a onda dele recua e sai da sequência e da conta; publicação desfeita: o mensageiro volta.',
    exemplo: '`desfeito { alvo: commit, ref: a1b2 }` → `onda_recua`', teste: 'desfeito' },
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
    exemplo: '`objetivo { fim: tregua }` → `partida_fim { resultado: tregua }`', teste: 'objetivo trocado' },
  { id: 'pausa', linha: null, item: 'AR-PART-030', trabalho: 'empresa pausada por falta de verba', partida: 'pausa (`pausa`)',
    regra: 'Empresa pausada (mana zero ou aviso de pausa): os heróis descansam onde estão e pedido não vira habilidade até a verba voltar; o resto segue.',
    exemplo: '`mana { fracao: 0 }` → `pausa { fase: abre }`; `pedido` → `heroi_trabalha { modo: pedido }`', teste: 'pausa' },
  { id: 'itens', linha: null, item: 'AR-PART-031', trabalho: 'feitos reais', partida: 'itens do herói (`item`)',
    regra: 'Item é a marca de um feito real, uma vez por partida e por herói; são seis, cada um com o seu feito (tabela de itens), e nada mais dá item.',
    exemplo: 'primeiro `pr { estado: mesclado }` de v1a2 → `item { item: selo-da-mescla }`', teste: 'itens' },
  { id: 'placar', linha: null, item: 'AR-PART-032', trabalho: 'quem fez quanto', partida: 'nada: o placar é do time',
    regra: 'Sem abate de herói, sem derrota e sem placar por pessoa: o placar é do time (ondas, travessias, entregas, falhas fechadas, torres).',
    exemplo: '`retrato().placar` = `{ ondas, commits, cruzaram (commits), entregues (ondas), recuaram, falhasAbertas, falhasFechadas, torres, publicacoes, guardioes }`', teste: 'sem placar' },
  { id: 'agente', linha: null, item: 'AR-PART-033', trabalho: 'agente de IA', partida: 'herói',
    regra: 'Agente de IA é herói: a classe vem do tipo das tarefas que ele conclui (`tarefa.tipo`); sem histórico, aprendiz.',
    exemplo: 'agente com 5 tarefas `fix` → Baluarte (`classe { classe: guardiao }`)', teste: 'agentes' },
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
    regra: 'A onda que cruzou entra no cerco da torre deles no compasso de 30 s; o cerco mostra até 5 ondas e as outras o engrossam.',
    exemplo: '7 ondas chegam uma a uma → `onda_chega { cerco: 1 }` … `{ cerco: 5 }`, e as duas últimas `{ cerco: 5, engrossa: true }`', teste: 'onda chega' },
  { id: 'longo', linha: null, item: 'AR-PART-042', trabalho: 'pedido que segue em andamento', partida: 'o herói sustenta a habilidade (`trabalho_longo`)',
    regra: 'Pedido ainda em andamento depois de 5 min, com o herói trabalhando nele: ele sustenta a habilidade, uma vez por pedido e no máximo uma a cada 5 min.',
    exemplo: 'pedido às 10:00, leitura às 10:06, turno sem fim → `trabalho_longo { familia: criar, minutos: 6 }`; o fim do turno (`ocioso`) fecha o pedido', teste: 'trabalho longo' },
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
    regra: 'Envelope com `seq` repetido ou fora de ordem é ignorado; tarefa conta uma vez por id; campos estranhos são aparados; a partida só aceita o que a fonte autenticada entregou.',
    exemplo: 'o mesmo envelope duas vezes → a segunda não gera lance', teste: 'abuso' },
  { id: 'versao', linha: null, item: 'AR-PLAT-022', trabalho: 'regra que muda', partida: 'gravação antiga',
    regra: 'Toda gravação leva a versão das regras e toca sempre com os números daquela versão.',
    exemplo: 'gravação da versão 1 toca igual depois que a versão 2 existir', teste: 'versão' },
];

/** O que NÃO vira lance, e por quê. Tudo o que entra e não está aqui gera pelo menos um lance. */
export const NAO_VIRA = [
  ['`commit` com a onda do herói ainda se formando no quartel (menos de 30 s da anterior)', 'ele sai na onda seguinte, que leva a contagem de commits'],
  ['`ocioso` sem invocações', 'o fim do turno não é descanso: o herói descansa depois de 3 min sem evento'],
  ['`push` sem onda esperando', 'nada a cruzar; o push já está contado nas ondas que cruzaram'],
  ['`ci` pendente', 'ainda não é fato: só o fim do CI conta'],
  ['`ci` verde sem tropas de CI na rota', 'nada a abater'],
  ['eventos frequentes a menos de 5 min do último lance de trabalho do herói', 'densidade: o herói já está trabalhando ali (o modo novo vai para o retrato)'],
  ['`sessao_inicio` com o herói já em campo', 'ele já entrou'],
  ['`ativo` com o herói trabalhando no mesmo modo', 'sinal de presença; só renova a contagem do descanso'],
  ['`nivel` igual ou menor que o atual', 'o nível só sobe'],
  ['`mana` sem mudar a faixa (pública) ou 5 pontos (interna)', 'a barra não pisca à toa'],
  ['`tarefa_concluida` com um id já contado', 'cada tarefa conta uma vez'],
  ['`reuniao` com o herói já na praça', 'ele já está lá'],
  ['`objetivo` sem mudança, ou de outro objetivo (vai para a fila)', 'nada mudou nesta partida'],
  ['`objetivo` que derruba torres enquanto as de um marco anterior ainda caem', 'a queda espera a vez: o lance sai na hora dela, com a causa no objetivo'],
  ['`objetivo` depois que o último marco já foi cumprido', 'a vitória já está a caminho: as torres e o Núcleo caem na contagem'],
  ['envelope com `seq` repetido ou menor', 'repetição ou ataque'],
  ['qualquer evento depois do fim da partida', 'a campanha abre a próxima'],
  ['tipo de evento desconhecido', 'sem tradução boa, não vira nada (e nunca quebra)'],
  ['texto do pedido, arquivos, saídas de comando, nomes de projeto', 'nunca entram na partida'],
];

import { ARQUETIPOS } from '../../arquetipos.js';

const esc = (s) => String(s).replace(/\|/g, '\\|');

/** A tabela pública em Markdown, gerada da tabela acima. `docs/arena/PARTIDA.md` começa por ela. */
export function documento() {
  const L = [];
  L.push('<!-- gerado por public/arena/partida/regras.js (node scripts/simular-partida.mjs --documento); não edite à mão -->');
  L.push('# A partida: as regras que transformam o trabalho em jogo', '');
  L.push(`Versão das regras: **${VERSAO_REGRAS}**. Regra de ferro: **nenhum lance sem fato de trabalho.** Sem ouro, sem loja, sem herói adversário, sem abate de herói, sem placar por pessoa e sem derrota: o nosso Núcleo nunca cai. Nenhum sorteio decide nada: os mesmos eventos dão sempre a mesma partida.`, '');
  L.push('## A tabela da direção, linha a linha', '');
  L.push('| Linha | No trabalho | Na partida | A regra | Exemplo | Item |', '|---|---|---|---|---|---|');
  for (const r of REGRAS.filter((x) => x.linha)) L.push(`| ${r.linha} | ${esc(r.trabalho)} | ${esc(r.partida)} | ${esc(r.regra)} | ${esc(r.exemplo)} | ${r.item} |`);
  L.push('', '## O que faltava na tabela', '');
  L.push('| No trabalho | Na partida | A regra | Exemplo | Item |', '|---|---|---|---|---|');
  for (const r of REGRAS.filter((x) => !x.linha)) L.push(`| ${esc(r.trabalho)} | ${esc(r.partida)} | ${esc(r.regra)} | ${esc(r.exemplo)} | ${r.item} |`);
  L.push('', '## As sete tropas e as famílias de habilidade', '');
  L.push('| Tipo do commit | Tropa |', '|---|---|');
  for (const [k, v] of Object.entries(TROPAS)) L.push(`| \`${k}\` | ${v} |`);
  L.push('', '| Intenção do pedido | Família |', '|---|---|');
  for (const [k, v] of Object.entries(FAMILIAS)) L.push(`| \`${k}\` | ${v} |`);
  L.push('', '## As classes: o lance leva o id, quem assiste lê o título', '');
  L.push('| Tipo de commit que mais pesa | `id` no lance | Título |', '|---|---|---|');
  for (const [k, a] of Object.entries(ARQUETIPOS)) L.push(`| \`${k}\` | \`${a.id}\` | ${a.titulo} |`);
  L.push('| (menos de 3 commits) | `aprendiz` | Aprendiz |');
  L.push('', '"Guardião" é só o do rio (linha 10); a classe de quem mais conserta é o Baluarte.');
  L.push('', '## Os itens (marcas de feitos reais)', '');
  L.push('| Item | O feito |', '|---|---|');
  for (const [k, v] of Object.entries(ITENS)) L.push(`| \`${k}\` | ${v} |`);
  L.push('', '## O que NÃO vira lance', '');
  L.push('| Evento | Por quê |', '|---|---|');
  for (const [e, p] of NAO_VIRA) L.push(`| ${esc(e)} | ${esc(p)} |`);
  L.push('', '## Os lances', '');
  L.push('Todo lance traz `tipo`, `em` (hora do servidor, em ms) e `causa`: o `seq` do evento de trabalho que o gerou. Os lances de tempo (' + LANCES_DE_TEMPO.map((t) => `\`${t}\``).join(', ') + ') levam a causa do fato que abriu a contagem. Só `dia` e `noite` têm causa `relogio`.', '');
  L.push(LANCES.map((t) => `\`${t}\``).join(', ') + '.');
  return L.join('\n') + '\n';
}
