<!-- gerado por public/arena/partida/regras.js (node scripts/simular-partida.mjs --documento); não edite à mão -->
# A partida: as regras que transformam o trabalho em jogo

Versão das regras: **2**. Regra de ferro: **nenhum lance sem fato de trabalho.** Sem ouro, sem loja, sem herói adversário, sem abate de herói, sem placar por pessoa e sem derrota: o nosso Núcleo nunca cai. Nenhum sorteio decide nada: os mesmos eventos dão sempre a mesma partida.

## A tabela da direção, linha a linha

| Linha | No trabalho | Na partida | A regra | Exemplo | Item |
|---|---|---|---|---|---|
| 1 | pessoa ou agente | herói (`heroi_entra`) | Cada `quem` novo vira um herói, uma vez só; a classe sai do tipo de commit que mais pesa no histórico (aprendiz abaixo de 3 commits) e o nível é o de carreira. | `sessao_inicio` de v1a2 → `heroi_entra { heroi: v1a2, classe: guardiao, nivel: 4 }`: entra um Baluarte de nível 4 | AR-PART-007 |
| 2 | frente de trabalho ou projeto | rota | O 1º projeto que aparece fica com a rota do meio, o 2º com a de cima, o 3º com a de baixo; do 4º em diante, a rota com menos projetos (empate: meio, cima, baixo); a rota do projeto não muda na partida, e sem projeto é a do meio. | projetos p1, p2, p3, p4 → meio, cima, baixo, meio | AR-PART-008 |
| 3 | commit | onda (`onda_sai`) | Commit: uma onda sai do quartel da rota do projeto e marcha; a tropa é o tipo do commit (sete) e o tamanho é o do commit (p 3, m 5, g 7 tropas). | `commit { tipo: fix, tamanho: m }` → `onda_sai { rota: meio, tropa: fix, tamanho: m, n: 5 }`: onda de correção | AR-PART-009 |
| 4 | teste que falha, tarefa travada | tropas adversárias (`adversarias_surgem`) | Teste que falha ou tarefa travada: tropas adversárias saem do quartel deles e descem a rota (3 tropas); falhar de novo reforça a mesma falha (+1, até 6). | `teste { ok: false }` → `adversarias_surgem { rota: meio, motivo: teste, forca: 3 }` | AR-PART-010 |
| 5 | teste que passa, correção | o herói e a torre abatem (`adversarias_abatidas`) | Teste que passa ou commit `fix` abate as tropas das falhas de teste do mesmo herói na rota; a tarefa destravada abate as da trava; o CI verde, as do CI (pela torre); cada falha leva só as suas tropas. | `teste { ok: true }` → `adversarias_abatidas { rota: meio, por: heroi, n: 3 }` | AR-PART-011 |
| 6 | pedido ao Claude | habilidade; pedido épico é a suprema | Pedido ao Claude: habilidade do herói, da família da intenção do pedido; escala épica é a suprema; sem assinatura, habilidade simples. | `pedido { assinatura: { intencao: consertar, escala: epica } }` → `suprema { familia: consertar }` | AR-PART-012 |
| 7 | subagentes | invocações (`invocacao`) | Subagentes: o herói invoca `paralelo` aliados (1 a 12); eles se desfazem quando o turno acaba (`ocioso`) ou a estação desliga. | `agente { paralelo: 4 }` → `invocacao { n: 4 }`; `ocioso` → `invocacao { n: 0 }` | AR-PART-013 |
| 8 | tarefa concluída | a torre racha (`torre_dano`) | Tarefa concluída racha a torre deles mais de fora na rota da tarefa; rachar nunca derruba. | plano de 44 tarefas: cada uma tira 0,9 × 11 ÷ 44 = 22,5% da vida, que para em 10%; sem plano, 25% por tarefa | AR-PART-014 |
| 8 | marco cumprido | torres caem (`torre_cai`) | Marco cumprido derruba a parte dele das 11 torres, uma por vez, de fora para dentro, a mais rachada primeiro. | objetivo de 3 marcos: o 1º derruba 4 torres (11 ÷ 3, arredondado), as 3 de fora e uma do meio, 8 s entre uma e outra; empate: meio, cima, baixo; sem marcos, uma torre a cada 1/12 do objetivo | AR-PART-014 |
| 9 | objetivo da empresa | o Núcleo adversário | O Núcleo deles cai só com o objetivo em 100%, depois da última torre, e a partida acaba em vitória; o nosso Núcleo nunca cai e não existe derrota. | `objetivo { progresso: 1, fim: vitoria }` → `torre_cai` das que faltam, uma por vez, e então `nucleo_cai { lado: eles }`, `partida_fim { resultado: vitoria }` | AR-PART-015 |
| 10 | auditoria, incidente | o Guardião do rio | Incidente ou auditoria aberta: o Guardião surge numa cova do rio (incidente na do nosso lado, auditoria na outra; ocupada, a outra; as duas ocupadas, espera a vez); fechar o vence; quem trabalha com ele aberto vai à cova. | `incidente { fase: abre }` → `guardiao_surge { cova: nos }`; `{ fase: fecha }` → `guardiao_vencido` | AR-PART-016 |
| 11 | publicação em produção | o mensageiro chega à base | Publicação que deu certo: o mensageiro chega à base, com fogos; publicação que falhou: ele chega sem fogos. | `publicacao { ok: true }` → `mensageiro { ok: true }` | AR-PART-017 |
| 12 | orçamento de tokens | a mana do time | A mana do time é a fração do orçamento (0 a 1) por dentro e uma de quatro faixas por fora (cheia ≥ 75%, meia ≥ 35%, baixa acima de 0, vazia); a barra muda com a faixa (pública) ou a cada 5 pontos (interna). | `mana { fracao: 0.3 }` → pública `mana { faixa: baixa }`; interna `mana { fracao: 0.3 }` | AR-PART-018 |
| 13 | vários commits seguidos | sequência (`sequencia`) | Três commits do mesmo herói com no máximo 15 min entre um e outro abrem uma sequência; cada commit a mais a faz crescer; 15 min sem commit a fecham. | commits às 10:00, 10:06, 10:12 → `sequencia { n: 3, fase: abre }`; às 10:27 → `{ n: 3, fase: fecha }` | AR-PART-019 |
| 14 | hora do dia | dia e noite no mapa | É dia das 6h às 18h na hora da empresa (o fuso vai gravado na partida); a reprise usa a hora gravada, nunca a de quem assiste. | fuso −180, 21:00 UTC → 18:00 da empresa → `noite` | AR-PART-020 |

## O que faltava na tabela

| No trabalho | Na partida | A regra | Exemplo | Item |
|---|---|---|---|---|
| push | a onda cruza o rio (`onda_cruza`) | Sem push, a onda para na beira do rio do nosso lado; o push do herói faz cruzar todas as ondas dele que esperam naquela rota. | 3 commits sem push → 3 ondas esperam; `push` → `onda_cruza { ondas: 3 }` | AR-PART-021 |
| Pull Request | as fases do cerco (`cerco`) | Pull Request aberto, em revisão e aprovado são as fases do cerco na torre da rota; mesclado entrega as ondas do cerco; fechado sem mesclar as faz recuar, sem dano. | `pr { estado: mesclado }` → `cerco { fase: mesclado, ondas: 4 }` | AR-PART-022 |
| CI | tropas do CI | CI vermelho faz surgir 4 tropas adversárias na rota; CI verde: a torre abate as tropas do CI; CI pendente não vira nada. | `ci { fase: fim, ok: false }` → `adversarias_surgem { motivo: ci, forca: 4 }` | AR-PART-023 |
| commit ou publicação desfeita | a onda recua; o mensageiro volta | Commit desfeito: a onda dele recua e sai da sequência e da conta; publicação desfeita: o mensageiro volta. | `desfeito { alvo: commit, ref: a1b2 }` → `onda_recua` | AR-PART-024 |
| ler, buscar, escrever, terminal, web, pensar | o herói trabalha (`heroi_trabalha`) | Ler, buscar, escrever, terminal, web e pensar: o herói trabalha na rota, um lance quando ele volta ao trabalho e no máximo um a cada 5 min; nunca dano, abate ou onda. | 40 eventos de leitura e escrita em 10 min → 2 `heroi_trabalha` | AR-PART-025 |
| estação liga, fica ociosa, desliga | o herói entra, descansa, sai | Estação liga: o herói entra; 3 min parado: descansa onde está, na rota; 15 min parado ou estação desligada: volta à fonte e sai. | último evento 10:00 → `heroi_descansa { onde: rota }` 10:03 → `heroi_sai` 10:15; um evento às 10:05 o põe de pé na mesma rota | AR-PART-026 |
| reunião | a praça da base (`reuniao`) | Reunião: o herói da reunião vai à praça da base e volta à rota no trabalho seguinte; os outros não se movem. | `reuniao` de v1a2 → `reuniao { heroi: v1a2 }` | AR-PART-027 |
| falha que fica aberta | pressão na nossa torre (`pressao`) | Falha aberta há 1 h, 4 h e 24 h põe pressão 1, 2 e 3 na nossa torre de fora da rota; o abate leva a pressão embora; pressão nunca derruba torre. | teste falhou às 9:00 e segue aberto → `pressao { rota: meio, nivel: 1 }` às 10:00; passa às 10:20 → `adversarias_abatidas { pressao: 0 }` | AR-PART-028 |
| objetivo trocado ou abandonado | trégua (`partida_fim`) | Objetivo trocado ou abandonado: a partida acaba em trégua, sem vencedor; a campanha registra e abre a próxima. | `objetivo { fim: tregua }` → `partida_fim { resultado: tregua }` | AR-PART-029 |
| empresa pausada por falta de verba | pausa (`pausa`) | Empresa pausada (mana zero ou aviso de pausa): os heróis descansam onde estão e pedido não vira habilidade até a verba voltar; o resto segue. | `mana { fracao: 0 }` → `pausa { fase: abre }`; `pedido` → `heroi_trabalha { modo: pedido }` | AR-PART-030 |
| feitos reais | itens do herói (`item`) | Item é a marca de um feito real, uma vez por partida e por herói; são seis, cada um com o seu feito (tabela de itens), e nada mais dá item. | primeiro `pr { estado: mesclado }` de v1a2 → `item { item: selo-da-mescla }` | AR-PART-031 |
| quem fez quanto | nada: o placar é do time | Sem abate de herói, sem derrota e sem placar por pessoa: o placar é do time (ondas, travessias, entregas, falhas fechadas, torres). | `retrato().placar` = `{ ondas, commits, cruzaram (commits), entregues (ondas), recuaram, falhasAbertas, falhasFechadas, torres, publicacoes, guardioes }` | AR-PART-032 |
| agente de IA | herói | Agente de IA é herói: a classe vem do tipo das tarefas que ele conclui (`tarefa.tipo`); sem histórico, aprendiz. | agente com 5 tarefas `fix` → Baluarte (`classe { classe: guardiao }`) | AR-PART-033 |
| vários objetivos | uma partida por vez | Uma partida por arena: objetivo novo com outro em curso espera na fila, em ordem; as torres nunca se misturam. | `objetivo { id: o2 }` com o1 em curso → `retrato().objetivo.fila = 1` | AR-PART-034 |
| relógio | o relógio da partida | O relógio começa quando o objetivo é dado e anda 1 para 1 com o tempo de verdade; quem comprime é a reprise, que mostra a escala. | `retrato().relogio.decorrido` = agora − início | AR-PART-035 |
| fuso | a hora do mapa | O fuso é o da empresa, fixo e gravado na partida; a mesma gravação dá a mesma hora no mapa em qualquer fuso de quem assiste. | TZ=Asia/Tokyo e TZ=America/Sao_Paulo → o mesmo retrato | AR-PART-036 |
| experiência | nível (`nivel`) | O nível é de carreira: vem do servidor (experiência só por trabalho, com tetos) e na partida só sobe; a partida nunca dá experiência. | `nivel { nivel: 5 }` → `nivel { heroi, nivel: 5 }` | AR-PART-037 |
| o que a pessoa mais faz agora | troca de classe (`classe`) | A classe é o tipo mais frequente nos últimos 30 commits do herói; troca só quando outro tipo passa o atual por 3 ou mais. | 30 commits: 14 fix e 16 feat, Baluarte → segue Baluarte; 17 feat e 13 fix → Arquimago | AR-PART-040 |
| o encontro na rota | quem se segura e quem cai | A onda e as tropas adversárias se seguram onde se encontram e ninguém cai sem fato: a adversária cai com a falha fechada; a nossa onda sai do mapa entregue (PR mesclado), recuada (PR fechado, commit desfeito) ou no fim da partida. | teste falha → as adversárias seguram as ondas no rio; teste passa → `adversarias_abatidas` e as ondas seguem ao cerco | AR-PART-046 |
| a onda que cruzou chega à torre | a onda entra no cerco (`onda_chega`) | A onda que cruzou entra no cerco da torre deles no compasso de 30 s; o cerco mostra até 5 ondas e as outras o engrossam. | 7 ondas chegam uma a uma → `onda_chega { cerco: 1 }` … `{ cerco: 5 }`, e as duas últimas `{ cerco: 5, engrossa: true }` | AR-PART-046 |
| pedido que segue em andamento | o herói sustenta a habilidade (`trabalho_longo`) | Pedido ainda em andamento depois de 5 min, com o herói trabalhando nele: ele sustenta a habilidade, uma vez por pedido e no máximo uma a cada 5 min. | pedido às 10:00, leitura às 10:06, turno sem fim → `trabalho_longo { familia: criar, minutos: 6 }`; o fim do turno (`ocioso`) fecha o pedido | AR-PART-042 |
| muitos commits de uma vez | onda maior, com contagem | O quartel solta no máximo uma onda a cada 30 s por herói e rota; os commits do intervalo saem juntos na onda seguinte, que leva a contagem. | 10 commits em 1 min → 3 ondas, com 1, 5 e 4 commits | AR-PART-043 |
| pedidos em rajada | a aura do herói | Três pedidos em 3 min acendem a aura do herói (`sequencia` de pedidos) e encadeiam as habilidades; 3 min sem pedido a apagam. | pedidos às 10:00, 10:01, 10:02 → `sequencia { de: pedidos, n: 3, fase: abre }` | AR-JEIT-009 |
| o jeito de pedir | as quatro habilidades do herói | As quatro habilidades do herói são as intenções mais usadas nos últimos 40 pedidos; uma sai do conjunto só quando outra a passa por 2. | muitos pedidos de consertar e revisar → o conjunto começa por consertar e revisar | AR-JEIT-007 |
| aplauso, marca, gesto, chamado | efeito | Aplauso, marca, gesto e chamado viram efeito e nunca mudam a partida. | a mesma gravação com e sem torcida dá o mesmo retrato | AR-INTR-016 |
| envelope repetido ou forjado | nada | Envelope com `seq` repetido ou fora de ordem é ignorado; tarefa conta uma vez por id; campos estranhos são aparados; a partida só aceita o que a fonte autenticada entregou. | o mesmo envelope duas vezes → a segunda não gera lance | AR-PART-038 |
| regra que muda | gravação antiga | Toda gravação leva a versão das regras e toca sempre com os números daquela versão. | gravação da versão 1 toca igual depois que a versão 2 existir | AR-PLAT-022 |

## As sete tropas e as famílias de habilidade

| Tipo do commit | Tropa |
|---|---|
| `feat` | onda de criação |
| `fix` | onda de correção |
| `refactor` | onda de reforma |
| `perf` | onda ligeira |
| `test` | onda de vigia |
| `docs` | onda de escribas |
| `chore` | onda de sapadores |

| Intenção do pedido | Família |
|---|---|
| `criar` | habilidade de criar |
| `consertar` | habilidade de consertar |
| `melhorar` | habilidade de melhorar |
| `explorar` | habilidade de explorar |
| `planejar` | habilidade de planejar |
| `revisar` | habilidade de revisar |
| `ensinar` | habilidade de ensinar |
| `lancar` | habilidade de lançar |
| `conversar` | habilidade de conversar |
| `simples` | habilidade simples |

## As classes: o lance leva o id, quem assiste lê o título

| Tipo de commit que mais pesa | `id` no lance | Título |
|---|---|---|
| `feat` | `arquimago` | Arquimago |
| `fix` | `guardiao` | Baluarte |
| `refactor` | `lamina` | Lâmina |
| `perf` | `batedor` | Batedor |
| `test` | `sentinela` | Sentinela |
| `docs` | `escriba` | Escriba |
| `chore` | `desbravador` | Desbravador |
| (menos de 3 commits) | `aprendiz` | Aprendiz |

"Guardião" é só o do rio (linha 10); a classe de quem mais conserta é o Baluarte.

## Os itens (marcas de feitos reais)

| Item | O feito |
|---|---|
| `estandarte-da-travessia` | a primeira onda do herói que cruzou o rio (push com onda esperando) |
| `escudo-da-linha` | a primeira falha que o herói fechou (teste que passa ou correção) |
| `selo-da-mescla` | o primeiro Pull Request do herói mesclado |
| `pedra-da-torre` | a tarefa do herói que derrubou uma torre |
| `lanterna-do-rio` | trabalhou com o Guardião aberto e estava lá quando ele foi vencido |
| `fogo-do-mensageiro` | a primeira publicação do herói que deu certo |

## O que NÃO vira lance

| Evento | Por quê |
|---|---|
| `commit` com a onda do herói ainda se formando no quartel (menos de 30 s da anterior) | ele sai na onda seguinte, que leva a contagem de commits |
| `ocioso` sem invocações | o fim do turno não é descanso: o herói descansa depois de 3 min sem evento |
| `push` sem onda esperando | nada a cruzar; o push já está contado nas ondas que cruzaram |
| `ci` pendente | ainda não é fato: só o fim do CI conta |
| `ci` verde sem tropas de CI na rota | nada a abater |
| eventos frequentes a menos de 5 min do último lance de trabalho do herói | densidade: o herói já está trabalhando ali (o modo novo vai para o retrato) |
| `sessao_inicio` com o herói já em campo | ele já entrou |
| `ativo` com o herói trabalhando no mesmo modo | sinal de presença; só renova a contagem do descanso |
| `nivel` igual ou menor que o atual | o nível só sobe |
| `mana` sem mudar a faixa (pública) ou 5 pontos (interna) | a barra não pisca à toa |
| `tarefa_concluida` com um id já contado | cada tarefa conta uma vez |
| `reuniao` com o herói já na praça | ele já está lá |
| `objetivo` sem mudança, ou de outro objetivo (vai para a fila) | nada mudou nesta partida |
| `objetivo` que derruba torres enquanto as de um marco anterior ainda caem | a queda espera a vez: o lance sai na hora dela, com a causa no objetivo |
| `objetivo` depois que o último marco já foi cumprido | a vitória já está a caminho: as torres e o Núcleo caem na contagem |
| envelope com `seq` repetido ou menor | repetição ou ataque |
| qualquer evento depois do fim da partida | a campanha abre a próxima |
| tipo de evento desconhecido | sem tradução boa, não vira nada (e nunca quebra) |
| texto do pedido, arquivos, saídas de comando, nomes de projeto | nunca entram na partida |

## Os lances

Todo lance traz `tipo`, `em` (hora do servidor, em ms) e `causa`: o `seq` do evento de trabalho que o gerou. Os lances de tempo (`heroi_descansa`, `heroi_sai`, `sequencia`, `pressao`, `onda_sai`, `onda_chega`, `torre_cai`, `nucleo_cai`, `partida_fim`) levam a causa do fato que abriu a contagem. Só `dia` e `noite` têm causa `relogio`.

`heroi_entra`, `heroi_sai`, `heroi_descansa`, `heroi_trabalha`, `reuniao`, `classe`, `nivel`, `item`, `onda_sai`, `onda_cruza`, `onda_chega`, `onda_recua`, `cerco`, `trabalho_longo`, `adversarias_surgem`, `adversarias_abatidas`, `pressao`, `habilidade`, `suprema`, `invocacao`, `sequencia`, `torre_dano`, `torre_cai`, `nucleo_cai`, `partida_fim`, `guardiao_surge`, `guardiao_vencido`, `mensageiro`, `mana`, `pausa`, `dia`, `noite`, `gesto`, `aplauso`, `marca`, `chamado`.

## Densidade e ritmo (gerado pela simulação, semente fixa)

Faixa escrita para cada perfil: de 0 a 12 ondas e tropas vivas por rota (fora o cerco, que é contagem); nenhum minuto com mais de 6 lances; menos de 25% das janelas de 10 min com alguém trabalhando (não descansando) sem nenhum lance de jogo. "Lance de jogo" é todo lance fora de entrar, sair, descansar, trabalhar, mana, dia e noite.

| Perfil (um mês, 30 dias) | Lances | Horas na arena | Lances por hora | Lances de jogo por hora | Deserto: janelas de 10 min com alguém trabalhando e nenhum lance de jogo | Janelas de 10 min com alguém na arena e nenhum lance | Minutos com mais de 6 lances | Máximo num minuto | Ondas e tropas vivas por rota (média; máximo) | Torres | Resultado | Estado da partida (bytes) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| muitos commits pequenos | 3804 | 177 | 21.5 | 16.4 | 2.0% | 0.4% | 0 | 5 | 0.8; 4 | 11 | vitoria | 4002 |
| poucos commits grandes | 3052 | 189 | 16.1 | 9.5 | 16.8% | 1.1% | 0 | 4 | 0.3; 3 | 11 | vitoria | 3452 |
| um agente de IA | 11628 | 657 | 17.7 | 11.6 | 13.6% | 0.1% | 0 | 4 | 0.3; 3 | 11 | vitoria | 4715 |
| o time dos três | 18554 | 673 | 27.6 | 18.7 | 8.4% | 0.1% | 0 | 6 | 0.7; 4 | 11 | vitoria | 7837 |

Todos os perfis dentro da faixa.

| Perfil, oito sementes (1 a 8) | Deserto, pior semente (v1 → v2) | Máximo num minuto, pior semente (v1 → v2) | Sementes em que o máximo sobe / desce |
|---|---|---|---|
| muitos commits pequenos | 9.2% → 3.7% | 6 → 5 | 0 / 2 |
| poucos commits grandes | 34.9% → 21.4% | 6 → 5 | 0 / 1 |
| um agente de IA | 29.9% → 16.4% | 6 → 5 | 2 / 4 |
| o time dos três | 21.7% → 11.6% | 7 → 7 | 1 / 1 |

Cinco semanas do time: 21658 lances, estado da partida com 8912 bytes (teto escrito: 64 kB).

| Perfil (um ano) | Nível no dia 1 | dia 30 | dia 90 | dia 180 | dia 365 | Maior trecho sem subir de nível |
|---|---|---|---|---|---|---|
| muitos commits pequenos | 3 | 12 | 19 | 27 | 37 | 21 dias |
| poucos commits grandes | 3 | 11 | 18 | 25 | 34 | 21 dias |
| um agente de IA | 3 | 13 | 22 | 31 | 44 | 17 dias |
