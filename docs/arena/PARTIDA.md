<!-- gerado por public/arena/partida/regras.js (node scripts/simular-partida.mjs --documento); não edite à mão -->
# A partida: as regras que transformam o trabalho em jogo

Versão das regras: **3**, a padrão desde 01/12/2026. Toda gravação leva a versão com que foi feita e toca com ela: as gravações da versão 1 e da 2 seguem tocando como foram feitas, byte a byte. Regra de ferro: **nenhum lance sem fato de trabalho.** Sem ouro, sem loja, sem herói adversário, sem abate de herói, sem placar por pessoa e sem derrota: o nosso Núcleo nunca cai. Nenhum sorteio decide nada: os mesmos eventos dão sempre a mesma partida.

## As nossas ações (direção do dono, 01/12/2026, 21h20)

O que se joga na Arena é o nosso trabalho: o mapa de três rotas é o palco. Cada ação real da empresa entra como um envelope do tipo dela e sai como um lance `acao`, com `acao` igual ao tipo, os campos conferidos, `quem` (código opaco) e `causa` (o `seq`). Valem em todas as versões das regras. Só números, opções de lista e códigos opacos (até 32 letras, algarismos, hífen ou sublinhado; sem espaço, ponto ou arroba): texto de mensagem, de pedido ou de cliente nunca entra.

| Regra | Item |
|---|---|
| Toda ação válida vira um lance `acao`, com `acao` igual ao tipo, os campos conferidos, `quem`, `causa` e, com frente, a `rota` (só o lugar no palco: nunca muda a rota de um projeto); nada vira onda, tropa ou herói. | acao-lance |
| Só número (aparado à faixa), opção da lista, sim ou não e código opaco; texto livre, campo que o tipo não tem ou `quem` que não é código recusam o envelope inteiro antes de o relógio andar. | acao-porta |
| O teto de lances por minuto não corta ação (elas são a história); a porta recusa só a rajada absurda: mais de 120 ações num minuto, ou mais de 40 do mesmo tipo. | acao-teto |
| A primeira ação de cada tipo na partida leva `primeira: true`, e a frase dela ganha a linha que explica o que a empresa está fazendo. | acao-primeira |
| Júri que fecha aprovado é marco: cai a torre de fora ainda de pé na rota da frente, nunca a do Núcleo, e ela conta nas torres do objetivo; sem resultado, ele sai das notas. | acao-juri |
| A convocação põe a equipe em campo na frente dela e a volta a tira; o retrato mostra as equipes em campo, por frente. | acao-equipes |
| A energia (janela, semana, ritmo, conta) e a troca de conta ficam no retrato, para a ampulheta e os cristais; na versão pública, janela e semana vão em faixas. | acao-energia |
| O portão começa fechado; a ação `portao` muda o estado; repetir o estado que ele já tem não vira lance. | acao-portao |
| `teste` com `passou` ou `falhou` é a bateria (ação); `teste { ok }` segue sendo o trabalho do herói, com tropas; `incidente` segue com o Guardião. | acao-antigos |
| Gravação sem ação toca como antes, byte a byte: a demonstração e as gravações antigas dão os mesmos lances, e o retrato só ganha `acoes` quando houve alguma. | acao-compat |

Todo tipo aceita também `id` (código), `frente` (código), `deduzido` (sim ou não). O número fora da faixa é aparado a ela; o campo que não vem fica fora do lance (ou leva o padrão, onde a tabela diz).

| Tipo (`ev.tipo`) | A ação real | Campos | Tem de vir | Padrão | O que muda no estado |
|---|---|---|---|---|---|
| `ordem` | a ordem do dono (mensagem dele, muitas vezes por voz, do celular): só a assinatura | `intencao` (`criar`, `consertar`, `melhorar`, `explorar`, `planejar`, `revisar`, `ensinar`, `lancar`, `conversar`, `simples`); `forca` (0 a 1); `tamanho` (`curta`, `media`, `longa`); `canal` (`voz`, `texto`); `aparelho` (`celular`, `computador`) | - | - | só o lance |
| `reacao` | a reação do dono a uma entrega | `veredito` (`aprova`, `reprova`, `pede_mais`, `neutra`); `forca` (0 a 1); `alvo` (código) | `veredito` | - | só o lance |
| `plano` | o plano da direção: os passos da sessão | `fase` (`abre`, `passo`, `fecha`); `passos` (inteiro, 1 a 99); `passo` (inteiro, 1 a 99) | - | `fase`: `abre` | o plano aberto e o passo aceso |
| `convocacao` | a convocação de uma equipe de agentes especialistas | `equipe` (código); `papeis` (inteiro, 1 a 12); `modelo` (`fable`, `opus`, `sonnet`, `haiku`, `outro`); `oficio` (`codigo`, `roteiro`, `documento`, `fotos`, `medida`, `som`, `dados`, `outro`) | `equipe` | - | a equipe entra em campo, na frente dela |
| `equipe_volta` | a equipe termina e volta: entregou ou caiu, com a nota do pré-voto | `equipe` (código); `resultado` (`entregou`, `caiu`, `parcial`); `nota` (0 a 10); `oficio` (`codigo`, `roteiro`, `documento`, `fotos`, `medida`, `som`, `dados`, `outro`) | `equipe`; `resultado` | - | a equipe sai de campo |
| `juri` | o júri: o voto traz `nota`; o fecho traz `resultado` ou `notas` (a mediana e o resultado saem delas) | `fase` (`voto`, `fecha`); `equipe` (código); `juiz` (inteiro, 1 a 9); `nota` (0 a 10); `notas` (até 9 notas, 0 a 10); `mediana` (0 a 10); `resultado` (`aprovado`, `refaz`) | `fase` | - | aprovado é marco: cai a torre de fora ainda de pé na rota da frente |
| `captura` | a captura de tela, uma por vez, em fila | `fase` (`fila`, `tira`, `pronta`); `fila` (inteiro, 0 a 99); `segundos` (0 a 3600) | - | `fase`: `tira` | só o lance |
| `medida` | a medida de um quadro contra a referência | `metrica` (código); `valor` (-1000000000 a 1000000000); `referencia` (-1000000000 a 1000000000); `unidade` (`ms`, `s`, `fps`, `px`, `pct`, `nota`, `db`, `kb`, `mb`, `n`); `ok` (sim ou não) | `valor` | - | só o lance |
| `teste` | uma bateria de testes: quantos passam e quantos falham | `bateria` (código); `passou` (inteiro, 0 a 1000000); `falhou` (inteiro, 0 a 1000000) | um de `passou`, `falhou` | - | só o lance |
| `envio_git` | o envio ao git, aos dois remotos | `remotos` (inteiro, 1 a 9); `commits` (inteiro, 0 a 10000); `ok` (sim ou não) | - | `ok`: sim | só o lance |
| `energia` | a energia: a janela de 5 horas, a cota da semana e o ritmo | `janela` (0 a 1); `semanal` (0 a 1); `ritmo` (`solta`, `segura`); `conta` (código) | um de `janela`, `semanal`, `ritmo`, `conta` | - | a ampulheta (janela, semana, ritmo) e o cristal da conta |
| `troca_de_conta` | a troca de conta quando a cota de uma acaba | `de` (código); `para` (código); `motivo` (`cota_semanal`, `janela`, `modelo`, `outro`) | `para` | - | a conta atual e os cristais das contas vistas |
| `entrega` | a entrega ao dono: o arquivo que ele recebe para ver | `formato` (`video`, `imagem`, `documento`, `pagina`, `arquivo`, `audio`); `segundos` (0 a 36000) | - | - | só o lance |
| `recado` | o recado entre frentes (o chat geral ordena a fila) | `de` (código); `para` (código); `natureza` (`ordem`, `status`, `pedido`, `aviso`, `resposta`) | - | - | só o lance |
| `portao` | o portão do site: fechado até o dono abrir | `estado` (`fechado`, `aberto`, `interno`) | `estado` | - | o estado do portão (fechado no começo) |
| `interacao_negocio` | a interação de negócio (cliente, fornecedor, operadora): só o tipo e a fase, nunca o conteúdo | `lado` (`cliente`, `fornecedor`, `operadora`, `parceiro`, `outro`); `fase` (`chega`, `na_equipe`, `resposta`, `aprovada`, `enviada`, `recusada`); `equipe` (código) | `lado`; `fase` | - | só o lance |

Campos que o motor acrescenta ao lance: `rota` (com frente ou projeto), `primeira` (a primeira vez do tipo), `convocadaEm` ou `semConvocacao` (na volta da equipe), `mediana`, `resultado` e `calculado` (no fecho do júri sem eles), `marco` e `semTorre` (no júri aprovado). Recusas da porta das ações: `ação: campo que o tipo não tem`, `ação: texto livre ou opção fora da lista`, `ação: número inválido`, `ação: valor inválido`, `ação: campo obrigatório ausente`, `ação: rajada de ações`, `ação: quem não é código`, `ação: portão sem mudança` (as da versão 4 estão na seção dela).

## A tabela da direção, linha a linha

| Linha | No trabalho | Na partida | A regra | Exemplo | Item |
|---|---|---|---|---|---|
| 1 | pessoa ou agente | herói (`heroi_entra`) | Cada `quem` novo vira um herói, uma vez só; a classe sai do tipo de commit que mais pesa no histórico (aprendiz abaixo de 3 commits) e o nível é o de carreira. | `sessao_inicio` de v1a2 → `heroi_entra { heroi: v1a2, classe: guardiao, nivel: 4 }`: entra um herói de classe Baluarte, nível 4 | AR-PART-007 |
| 2 | frente de trabalho ou projeto | rota | O 1º projeto que aparece fica com a rota do meio, o 2º com a de cima, o 3º com a de baixo; do 4º em diante, a rota com menos projetos (empate: meio, cima, baixo); a rota do projeto não muda na partida, e sem projeto é a do meio. | projetos p1, p2, p3, p4 → meio, cima, baixo, meio | AR-PART-008 |
| 3 | commit | onda (`onda_sai`) | Commit: uma onda sai do quartel da rota do projeto e marcha; a tropa é o tipo do commit (sete) e o tamanho é o do commit (p 3, m 5, g 7 tropas). | `commit { tipo: fix, tamanho: m }` → `onda_sai { rota: meio, tropa: fix, tamanho: m, n: 5 }`: onda de correção | AR-PART-009 |
| 4 | teste que falha, tarefa travada | tropas adversárias (`adversarias_surgem`) | Teste que falha ou tarefa travada: tropas adversárias saem do quartel deles e descem a rota (3 tropas); falhar de novo reforça a mesma falha (+1, até 6). | `teste { ok: false }` → `adversarias_surgem { rota: meio, motivo: teste, forca: 3 }` | AR-PART-010 |
| 5 | teste que passa, correção | o herói e a torre abatem (`adversarias_abatidas`) | Teste que passa ou commit `fix` abate as tropas das falhas de teste do mesmo herói na rota; a tarefa destravada abate as da trava; o CI verde, as do CI (pela torre); cada falha leva só as suas tropas. | `teste { ok: true }` → `adversarias_abatidas { rota: meio, por: heroi, n: 3 }` | AR-PART-011 |
| 6 | pedido ao Claude | habilidade; pedido épico é a suprema | Pedido ao Claude: habilidade do herói, da família da intenção do pedido; escala épica é a suprema; sem assinatura, habilidade simples. | `pedido { assinatura: { intencao: consertar, escala: epica } }` → `suprema { familia: consertar }` | AR-PART-012 |
| 7 | subagentes | invocações (`invocacao`) | Subagentes: o herói invoca `paralelo` aliados (1 a 12); eles se desfazem quando o turno acaba (`ocioso`) ou a estação desliga. | `agente { paralelo: 4 }` → `invocacao { n: 4 }`; `ocioso` → `invocacao { n: 0 }` | AR-PART-013 |
| 8 | tarefa concluída | a torre racha (`torre_dano`) | Tarefa com id racha a torre de fora da rota dela: a sua parte do plano (sem plano, 25%), até 10% da vida; nunca derruba. | objetivo de 44 tarefas e `tarefa_concluida { id: t1 }` na rota do meio → `torre_dano { torre: eles-meio-1, vida: 0,775 }`; a mesma tarefa de novo → nada | AR-PART-014 |
| 8 | marco cumprido | torres caem (`torre_cai`) | Marco informado derruba a sua parte das 11 torres, uma a cada 8 s, de fora para dentro, onde uma onda chegou ao cerco. | objetivo de 3 marcos, uma onda no cerco do meio e `objetivo { id, cumpridos: 1 }` → `torre_cai` de eles-meio-1, eles-meio-2, eles-meio-3 e eles-nucleo-a, 8 s entre uma e outra | AR-PART-014 |
| 9 | objetivo da empresa | o Núcleo adversário | O Núcleo deles cai só com `objetivo { fim: vitoria }`, depois das torres das rotas com trabalho, e a partida acaba em vitória; o nosso Núcleo nunca cai e não existe derrota. | `objetivo { id, fim: vitoria }` → `torre_cai` das que faltam nas rotas com onda no cerco (as rotas vazias ficam de pé), uma por vez, e então `nucleo_cai { lado: eles }`, `partida_fim { resultado: vitoria }` | AR-PART-015 |
| 10 | auditoria, incidente | o Guardião do rio | Incidente ou auditoria aberta: o Guardião surge na primeira cova livre do rio (incidente prefere a nossa, auditoria a deles) ou espera a vez; fechar o vence; quem trabalha com ele aberto vai à cova. | `incidente { fase: abre }` → `guardiao_surge { cova: nos }`; o terceiro ao mesmo tempo → `guardiao_surge { espera: true }`; trabalho com ele aberto → `heroi_trabalha { modo: guardiao }`; `{ fase: fecha }` → `guardiao_vencido` | AR-PART-016 |
| 11 | publicação em produção | o mensageiro chega à base | Publicação que deu certo: o mensageiro chega à base, com fogos; publicação que falhou: ele chega sem fogos. | `publicacao { ok: true }` → `mensageiro { ok: true }` | AR-PART-017 |
| 12 | orçamento de tokens | a mana do time | A mana do time é a fração do orçamento (0 a 1) por dentro e uma de quatro faixas por fora (cheia ≥ 75%, meia ≥ 35%, baixa acima de 0, vazia); a barra muda com a faixa (pública) ou a cada 5 pontos (interna). | `mana { fracao: 0.3 }` → pública `mana { faixa: baixa }`; interna `mana { fracao: 0.3 }` | AR-PART-018 |
| 13 | vários commits seguidos | sequência (`sequencia`) | Três commits do mesmo herói com no máximo 15 min entre um e outro abrem uma sequência; cada commit a mais a faz crescer (lance a cada 30 s, no máximo); 15 min sem commit a fecham. | commits às 10:00, 10:06, 10:12 → `sequencia { n: 3, fase: abre }`; às 10:27 → `{ n: 3, fase: fecha }` | AR-PART-019 |
| 14 | hora do dia | dia e noite no mapa | É dia das 6h às 18h na hora da empresa (o fuso vai gravado na partida); a reprise usa a hora gravada, nunca a de quem assiste. | fuso −180, 21:00 UTC → 18:00 da empresa → `noite`; o primeiro lance do relógio diz o estado de partida (`dia { inicio: true }`) | AR-PART-020 |

## O que faltava na tabela

| No trabalho | Na partida | A regra | Exemplo | Item |
|---|---|---|---|---|
| marco cumprido: qual torre | a ordem da queda (`torre_cai`) | Entre as torres que podem cair, a do anel mais de fora, depois a mais rachada (empate: meio, cima, baixo); o Núcleo, só depois de uma rota inteira; sem onda no cerco, a queda espera. | meio-1 rachada e cima-1 inteira, as duas com onda no cerco, marco que derruba uma → `torre_cai { torre: eles-meio-1 }`; nenhuma onda em cerco nenhum → nada, até a primeira `onda_chega` | AR-PART-014 |
| push | a onda cruza o rio (`onda_cruza`) | Sem push, a onda para na beira do rio do nosso lado; o push do herói libera as ondas dele naquela rota, e o lance sai quando cada uma passa o meio do rio. | 3 commits sem push → 3 ondas esperam; `push` → 4 s depois, `onda_cruza { ondas: 3 }` com a causa no push; a onda presa no choque antes do rio só cruza depois do abate | AR-PART-021 |
| Pull Request | as fases do cerco (`cerco`) | Pull Request aberto, em revisão e aprovado são as fases do cerco; mesclado entrega as ondas do herói dele (as que ainda marcham, quando chegam); fechado sem mesclar as faz recuar, sem dano. | `pr { estado: mesclado }` de v1a2 → `cerco { fase: mesclado, ondas: 4 }` (as 4 de v1a2; as de outro herói ficam no cerco) | AR-PART-022 |
| CI | tropas do CI | CI vermelho faz surgir 4 tropas adversárias na rota; CI verde: a torre abate as tropas do CI; CI pendente não vira nada. | `ci { fase: fim, ok: false }` → `adversarias_surgem { motivo: ci, forca: 4 }` | AR-PART-023 |
| commit ou publicação desfeita | a onda recua; o mensageiro volta | Commit desfeito: a onda dele recua (ou o commit sai da onda que ainda se forma no quartel) e sai da sequência e da conta; publicação desfeita: o mensageiro volta. | `desfeito { alvo: commit, ref: a1b2 }` → `onda_recua`; ainda no quartel → `onda_recua { de: quartel }` | AR-PART-024 |
| ler, buscar, escrever, terminal, web, pensar | o herói trabalha (`heroi_trabalha`) | Ler, buscar, escrever, terminal, web e pensar: o herói trabalha na rota, um lance quando ele volta ao trabalho e no máximo um a cada 5 min; nunca dano, abate ou onda. | 40 eventos de leitura e escrita em 10 min → 2 `heroi_trabalha` | AR-PART-025 |
| estação liga, fica ociosa, desliga | o herói entra, descansa, sai | Estação liga: o herói entra; 3 min parado: descansa onde está, na rota; 15 min parado ou estação desligada: volta à fonte e sai. | último evento 10:00 → `heroi_descansa { onde: rota }` 10:03 → `heroi_sai` 10:15; um evento às 10:05 o põe de pé na mesma rota | AR-PART-026 |
| reunião | a praça da base (`reuniao`) | Reunião: o herói da reunião vai à praça da base e volta à rota no trabalho seguinte; os outros não se movem. | `reuniao` de v1a2 → `reuniao { heroi: v1a2 }` | AR-PART-027 |
| falha que fica aberta | pressão na nossa torre (`pressao`) | Falha aberta há 1 h, 4 h e 24 h põe pressão 1, 2 e 3 na nossa torre de fora da rota; o abate leva a pressão embora; pressão nunca derruba torre. | teste falhou às 9:00 e segue aberto → `pressao { rota: meio, nivel: 1 }` às 10:00; passa às 10:20 → `adversarias_abatidas { pressao: 0 }` | AR-PART-028 |
| objetivo trocado ou abandonado | trégua (`partida_fim`) | Objetivo trocado ou abandonado: a partida acaba em trégua, sem vencedor; a campanha registra e abre a próxima. | `objetivo { id, fim: tregua }` → `partida_fim { resultado: tregua }` | AR-PART-029 |
| empresa pausada por falta de verba | pausa (`pausa`) | Empresa pausada (mana zero ou aviso de pausa): os heróis descansam onde estão e pedido não vira habilidade até a verba voltar; a pausa avisada só fecha com o aviso; o resto segue. | `mana { fracao: 0 }` → `pausa { fase: abre }`; `pedido` → `heroi_trabalha { modo: pedido }`; `pausa { fase: abre }` e depois `mana { fracao: 0.8 }` → segue pausada | AR-PART-030 |
| feitos reais | itens do herói (`item`) | Item é a marca de um feito real, uma vez por partida e por herói; são seis, cada um com o seu feito (tabela de itens); a lanterna só vai a quem ainda está na arena. | primeiro `pr { estado: mesclado }` de v1a2 → `item { item: selo-da-mescla }` | AR-PART-031 |
| quem fez quanto | nada: o placar é do time | Sem abate de herói, sem derrota e sem placar por pessoa: o placar é do time (ondas, travessias, entregas, falhas fechadas, torres). | `retrato().placar` = `{ ondas, commits, cruzaram (commits), entregues (ondas), recuaram, falhasAbertas, falhasFechadas, torres, publicacoes, guardioes }` | AR-PART-032 |
| agente de IA | herói | Agente de IA é herói: a classe vem do tipo das tarefas que ele conclui (`tarefa.tipo`); sem histórico, aprendiz. | agente com 5 tarefas `fix` → classe Baluarte (`classe { classe: guardiao }`) | AR-PART-033 |
| vários objetivos | uma partida por vez | Uma partida por arena: objetivo novo com outro em curso espera na fila, em ordem; as torres nunca se misturam. | `objetivo { id: o2 }` com o1 em curso → `retrato().objetivo.fila = 1` | AR-PART-034 |
| relógio | o relógio da partida | O relógio começa quando o objetivo é dado e anda 1 para 1 com o tempo de verdade; quem comprime é a reprise, que mostra a escala. | `retrato().relogio.decorrido` = agora − início | AR-PART-035 |
| fuso | a hora do mapa | O fuso é o da empresa, fixo e gravado na partida; a mesma gravação dá a mesma hora no mapa em qualquer fuso de quem assiste. | TZ=Asia/Tokyo e TZ=America/Sao_Paulo → o mesmo retrato | AR-PART-036 |
| experiência | nível (`nivel`) | O nível é de carreira: vem do servidor (experiência só por trabalho, com tetos) e na partida só sobe; a partida nunca dá experiência. | `nivel { nivel: 5 }` → `nivel { heroi, nivel: 5 }` | AR-PART-037 |
| o que a pessoa mais faz agora | troca de classe (`classe`) | A classe é o tipo mais frequente nos últimos 30 commits do herói; troca só quando outro tipo passa o atual por 3 ou mais. | 30 commits: 14 fix e 16 feat, Baluarte → segue Baluarte; 17 feat e 13 fix → Arquimago | AR-PART-040 |
| o encontro na rota | quem se segura e quem cai | A onda e as tropas adversárias se seguram onde se encontram e ninguém cai sem fato: a adversária cai com a falha fechada; a nossa onda sai do mapa entregue (PR mesclado), recuada (PR fechado, commit desfeito) ou no fim da partida. | teste falha → as adversárias seguram as ondas no rio; teste passa → `adversarias_abatidas` e as ondas seguem ao cerco | AR-PART-046 |
| a onda que cruzou chega à torre | a onda entra no cerco (`onda_chega`) | A onda que cruzou entra no cerco da torre deles no compasso de 30 s, contado da hora exata em que chega; o cerco mostra até 5 ondas e as outras o engrossam. | 7 ondas chegam uma a uma → `onda_chega { cerco: 1 }` … `{ cerco: 5 }`, e as duas últimas `{ cerco: 5, engrossa: true }` | AR-PART-046 |
| pedido que segue em andamento | nada (na versão 2, `trabalho_longo`) | Não há lance próprio: o pedido em andamento aparece no trabalho do herói (`heroi_trabalha`). Na versão 2 havia o `trabalho_longo`, eco do pedido. | pedido às 10:00, leitura às 10:06, turno sem fim → nada além do trabalho; na versão 2, `trabalho_longo { familia: criar, minutos: 6 }` | AR-PART-042 |
| muitos commits de uma vez | onda maior, com contagem | O quartel solta no máximo uma onda a cada 30 s por herói e rota; os commits do intervalo saem juntos na onda seguinte, que leva a contagem. | 10 commits em 1 min → 3 ondas, com 1, 5 e 4 commits | AR-PART-043 |
| pedidos em rajada | a aura do herói | Três pedidos em 3 min acendem a aura do herói (`sequencia` de pedidos) e encadeiam as habilidades; 3 min sem pedido a apagam. | pedidos às 10:00, 10:01, 10:02 → `sequencia { de: pedidos, n: 3, fase: abre }` | AR-JEIT-009 |
| o jeito de pedir | as quatro habilidades do herói | As quatro habilidades do herói são as intenções mais usadas nos últimos 40 pedidos; uma sai do conjunto só quando outra a passa por 2. | muitos pedidos de consertar e revisar → o conjunto começa por consertar e revisar | AR-JEIT-007 |
| aplauso, marca, gesto, chamado | efeito | Aplauso, marca, gesto e chamado viram efeito e nunca mudam a partida. | a mesma gravação com e sem torcida dá o mesmo retrato | AR-INTR-016 |
| envelope repetido ou forjado | nada | Envelope com `seq` repetido ou fora de ordem é ignorado; o mesmo commit (mesmo `ref`) não vira onda de novo; tarefa conta uma vez por id, e sem id não conta; campos estranhos são aparados. | o mesmo envelope duas vezes → a segunda não gera lance; 44 `tarefa_concluida` sem id → nenhuma conta | AR-PART-038 |
| envelope forjado | nada (recusado antes de mudar o estado) | Quem, projeto e ids são códigos opacos (texto ou número, sem nome interno do JavaScript); o seq é inteiro seguro que não salta mais de um milhão; o em não salta mais de 400 dias; até 200 heróis. | `quem: __proto__` → recusado ("quem inválido"); `seq: 1e300` → recusado, e o envelope seguinte entra | AR-PART-038 |
| rajada de eventos | nada acima do teto | No máximo 6 lances por minuto por herói, e 6 dos eventos do time; acima, o evento é recusado (sair, fim de turno, frequentes, commit e objetivo passam). | cem testes que passam num minuto → até 6 lances do herói; os commits do minuto seguem contando na onda | AR-PART-038 |
| várias ondas paradas do mesmo herói | uma onda só | Ondas paradas do mesmo herói no mesmo ponto da rota (na beira do rio, no choque) viram uma só: os commits somam e a onda ganha uma tropa por onda que entra, até 12. | seis commits grandes, um por minuto, sem push → uma onda na beira do rio, com 6 commits e 12 tropas | AR-PART-043 |
| muitas falhas na mesma rota | reforço da falha mais antiga | Uma rota guarda até 8 falhas abertas; a nona reforça a mais antiga da rota (+1 de força) e é abatida junto com ela. | nove pessoas com teste falhando na rota do meio → 8 falhas; o teste da 1ª passa e abate as tropas das duas | AR-PART-010 |
| dois e-mails ou duas estações da mesma pessoa | um herói só | Dois códigos da mesma pessoa (dois e-mails, duas estações) viram um herói só quando a configuração informa os apelidos (`herois[].apelidos`); sem isso, nada muda. | `herois: [{ quem: a, apelidos: [b] }]` e um commit de b → `onda_sai { heroi: a }`; b nunca vira herói à parte | AR-PART-045 |
| etiqueta de versão no git (tag) | marco informado (`objetivo`) | No git, cada etiqueta de versão vira marco informado (`objetivo`); com o objetivo na configuração, a última antes do fim é a vitória; sem etiqueta, nenhuma torre cai, e o texto diz isso. | etiquetas v0.1, v0.2, v0.3 sem objetivo → `objetivo { marcos: 4, cumpridos: 1 }`, `{ cumpridos: 2 }`, `{ cumpridos: 3 }` (o último trecho fica de pé); com `objetivo { id }` → marcos 3, e a v0.3 é `{ fim: vitoria }` | AR-PART-045 |
| quem é cada pessoa ou agente | nome, tipo, papel e epíteto do herói | O herói da configuração leva nome, tipo (pessoa ou agente), papel e epíteto, que vão ao retrato e às frases; a frase diz o nome, e a classe fica na ficha, nunca no lugar dele. | `herois: [{ quem: a, nome: Ana, tipo: pessoa, papel: a líder }]` → "Ana entra na arena na rota do meio (a líder): classe Baluarte, nível 4"; `retrato().herois[0]` leva nome, tipo, papel e epíteto | AR-PART-007 |
| a empresa | o nosso lado | O nosso lado leva o nome e a marca da empresa que a configuração der (`time`); a partida só os repassa ao retrato, e nenhum lance os leva. | `time: { nome, marca: /arena/local/… }` → `retrato().time`; sem `time`, nada de marca | AR-PART-032 |
| regra que muda | gravação antiga | Toda gravação leva a versão das regras e toca sempre com os números dela; a padrão é a 3, e as gravações da 1 e da 2 tocam como foram feitas. | gravação da versão 2 de antes da rodada 5 → os mesmos lances, byte a byte; `novaPartida({})` → versão 3; `versao: 4` pede o minuto do time | AR-PLAT-022 |

## A versão 4: o minuto do time, as pedras e a camada das ações (pedida por configuração)

É a versão 3 inteira, mais as linhas abaixo. Entrou como versão nova, e não dentro da 3, porque muda o que uma gravação da 3 dá: a partida de demonstração e as gravações feitas na 3 tocam com a 3 e dão os mesmos lances, nos mesmos instantes. Virar a padrão é uma linha (`VERSAO_REGRAS` em `public/arena/partida/regras.js`), e a decisão é da direção.

**A torre, numa linha:** Marco informado finca uma pedra numerada (de 11) ao pé da torre seguinte, de fora para dentro, só em rota com trabalho (onda ou ação com frente) e no Núcleo; a torre cai só quando um júri passa ou o dono aprova um marco, e só a de pedra. No Episódio 1 nenhuma torre cai: os marcos fincam pedra.

**A tropa, numa linha:** Júri que refaz (de 3 juízes ou mais, ou só com o resultado) põe tropas de guarda na travessia da rota da frente, com força pela distância até 9,5 (meio ponto, uma tropa; até 6): a onda que não cruzou para ali, do nosso lado, e ninguém luta; com menos de 3 juízes, é só o lance; refazer com a guarda de pé é só registro. Só o júri que passa a desfaz; com o roteiro da empresa, é a única tropa que nasce.

| O que muda | A regra na versão 4 | Item |
|---|---|---|
| minuto-do-time | No máximo 6 lances por minuto no time: trabalhar fora da cova, descansar, a troca de classe e a sequência que fecha saem no fim do minuto, juntados por tipo (`n`), no espaço que sobra. | AR-PART-043 |
| presenca-que-volta | A presença que o próprio minuto desmente não sai: quem descansa e volta no mesmo minuto não tem lance de descanso, e quem vai à cova do Guardião não "trabalha na rota" no mesmo minuto. | AR-PART-026 |
| itens-juntos | O mesmo item ganho por vários heróis no mesmo instante sai num lance só, com `n` e a lista dos heróis. | AR-PART-031 |
| pedra-e-queda | Marco informado finca uma pedra numerada (de 11) ao pé da torre seguinte, de fora para dentro, só em rota com trabalho (onda ou ação com frente) e no Núcleo; a torre cai só quando um júri passa ou o dono aprova um marco, e só a de pedra. | AR-PART-014 |
| vitoria-v4 | A vitória informada finca as pedras que faltam nas rotas com trabalho e no Núcleo e derruba as torres com pedra, uma a cada 20 s, e o Núcleo por último; a rota sem trabalho fica de pé, mesmo com projeto declarado. | AR-PART-015 |
| pedra-que-espera | A pedra que o marco conta e não acha torre livre numa rota com trabalho espera o trabalho: é fincada quando uma rota ganha trabalho (a onda que sai, a ação com frente), com a causa no marco, e não só no marco seguinte. | AR-PART-014 |
| guarda | Júri que refaz (de 3 juízes ou mais, ou só com o resultado) põe tropas de guarda na travessia da rota da frente, com força pela distância até 9,5 (meio ponto, uma tropa; até 6): a onda que não cruzou para ali, do nosso lado, e ninguém luta; com menos de 3 juízes, é só o lance; refazer com a guarda de pé é só registro. | AR-PART-046 |
| aprovacao | Júri que passa sobre a equipe que voltou antes (`equipe_volta` da mesma equipe e frente) desfaz a guarda da rota (o acumulado cruza) e derruba a torre de pedra dela; sem essa volta, nada muda; o Sol do dono derruba e não abre a travessia. | AR-PART-014 |
| acao-uma-vez | Ação com o mesmo `id`, do mesmo tipo e na mesma fase, entra uma vez só: a repetida é recusada na porta, antes de o relógio andar. A carta selada tem a ordem dela, por `id`: a fase que a ordem do repasse não deixa repetir é recusada. | AR-PART-038 |
| juri-conferido | O júri é o `id` do fecho (sem ele, a equipe e a frente, e a volta dela com o baú abre um júri novo): cada juiz vota uma vez e o júri fecha uma vez, sem sair da memória (até 128 júris; o novo além disso é recusado); resultado ou mediana que as notas desmentem e aprovação com menos de 3 juízes são recusados. | AR-PART-038 |
| porta-codigo | `quem` e `projeto` de qualquer evento passam pela mesma forma de código das ações (até 32 letras, algarismos, hífen ou sublinhado); fora dela, a porta recusa. | AR-PART-038 |
| publica-sem-codigo | Na versão pública, o lance de ação não leva código livre (id, frente, equipe, bateria, métrica, de, para, conta, alvo), e o retrato das ações só conta. | AR-PART-032 |
| publica-sem-pessoa | Na versão pública, o lance de ação não leva `quem` (o papel, `por`, fica) e a ação não mexe na presença de ninguém (nenhum lance de herói leva a causa de uma ação); o nível de cada herói fica por dentro: fora do retrato, da entrada e do lance `nivel`. | AR-PART-032 |
| presenca-por-acao | Quem age está em campo: na versão interna, a ação de um herói renova a presença dele e o faz entrar, se estava fora (o lance vem logo depois da ação). | AR-PART-026 |
| volta-com-lance | Quem descansava, ou estava na praça, e volta a agir tem o lance de trabalho (`heroi_trabalha`, modo `acao`) logo depois da ação, mesmo com o minuto cheio: não volta calado (na versão interna). | AR-PART-026 |
| mesmo-fato | O mesmo fato por dois caminhos (pedido e ordem, subagentes e convocação, push e envio, teste e bateria), do mesmo quem, a até 10 s: a ação é o lance e o do jogo sai ao fundo, depois dela e nunca antes, um para um (a ação casa com o evento mais perto dela, um só). | AR-PART-012 |
| espera-declarada | Só a fonte que declara as ações (`acoes: true`, ou uma ação já vista) faz o lance do jogo esperar a ação par, até 10 s: com ela, sai ao fundo logo depois dela; sem ela, sai na frente no fim da espera; sem a declaração, nada espera. | AR-PART-012 |
| teto-da-espera | A espera do mesmo fato tem teto (64 eventos e 128 lances guardados): o evento que sai da fila solta os lances dele na hora, na frente, e nada fica preso no estado. | AR-PART-038 |
| sem-atraso | Nenhum lance de fato sai atrás de um mais novo: o que esperou sai com a hora em que sai (logo depois da ação, ou no fim da espera), e a travessia fechada pela janela, na hora em que fecha. O efeito de quem assiste (aplauso, marca) fica fora dessa ordem: sai com a hora dele e não empurra a de ninguém. | AR-PART-003 |
| minuto-das-acoes | A ação que chega com o minuto já cheio (6 lances) sai no fim dele, junta com as do mesmo tipo num lance só (`n`, `causas`), nunca cortada; saem na hora a primeira de cada tipo, as que decidem (ordem, reação, júri, portão, conta, carta) e a que traz outro lance consigo (o do jogo do mesmo fato, a presença de quem age, a pedra que esperava): a causa antes do que ela causa. | AR-PART-043 |
| vaga-sem-eco | O fim do minuto não guarda vaga para o lance do jogo que ainda espera a ação par: ele conta no minuto em que sai; a mesma gravação dá os mesmos lances com o relógio a cada 1 s ou só nos envelopes, também com a fonte que declara as ações. | AR-PART-003 |
| frente-fixa | A frente é o projeto: a ação que chega antes do projeto fixa a rota dele pela regra da linha 2 (do 4º em diante, a rota com menos projetos), e o projeto que chega depois a segue. | AR-PART-008 |
| acao-em-ordem | Plano: passo só com o plano aberto, adiante e até o total (só a gravação que começa no meio dele o abre pelo passo com o total). Carta: fase só na ordem do repasse, nunca começando pelo dono ou depois dele; enviada só depois de aprovada pelo dono. | AR-PART-038 |
| so-o-dono | Com `dono` na configuração, ordem, reação, troca de conta, portão e as decisões do dono sobre a carta (aprovada, recusada) só valem vindas desses códigos; enviada é a observação do repasse e vale de quem a registra, sempre depois de aprovada. | AR-PART-038 |
| quem-fala | A frase diz quem agiu pelo papel: o dono, um herói ou, sem `quem`, o papel do tipo (a direção convoca e a convocadora toca o sino; na carta, a convocadora recebe e entrega, a equipe escreve, o dono aprova e envia); código desconhecido nunca vira o dono. | AR-PART-007 |
| cova-vazia | O Guardião que se recolhe sem ninguém na cova diz quantos heróis estão na arena, em vez de "sem herói na arena". | AR-PART-016 |
| carta-publica | Na versão pública, a carta é a do lote público do repasse: só as fases chega, na_equipe e enviada, uma por carta, sem ordem a conferir; o lance leva só lado e fase, e o órgão público vira "outro". Fase de dentro é recusada. | AR-PART-032 |
| git-v4 | Na importação do git, o push deduzido fecha no fim do bloco de 2 h do relógio da empresa (importar mais tarde não muda o passado) e o projeto vira código (`.github` vira `github`; `minha.app`, `minha-app`). | AR-PART-045 |
| push-deduzido | O push deduzido pela fonte (o fim do bloco de 2 h do git) cruza as ondas que esperavam e não faz ninguém entrar, voltar ao trabalho, trocar de rota, descansar nem sair. | AR-PART-026 |
| frases-da-torre | A frase da torre por um fio diz que só a aprovação a derruba (`queda: aprovacao`), e a do marco da vitória, que as torres caem com ela (`vitoria`), e não que esperam a aprovação. | AR-PART-014 |
| roteiro | Com `roteiro: true` (o roteiro da empresa, seção 2) não saem o Guardião, a suprema, o item, a classe de jogo (nem na entrada, nem no retrato), a troca de classe nem a reunião na praça, e a tropa nasce só do júri que refaz (tarefa travada e teste que falha são trabalho); sem ela, como antes. | AR-PART-046 |
| estado-fixo | As chaves do estado nascem com a partida: o estado cru é o mesmo, byte a byte, em qualquer cadência de quem chama o relógio. | AR-PART-003 |
| teto-da-memoria | A partida lembra até 64 projetos com rota e 64 objetivos na fila: o projeto seguinte não ganha rota (o evento fica na rota do herói; o do time, na do meio) e o objetivo seguinte de outro id é recusado; código novo não faz o estado crescer. | AR-PART-038 |
| juntas-fieis | A junta do envio soma só os commits dos envios que deram certo e diz quantos falharam (`falharam`); a da captura de fases diferentes diz quantas em cada fase (`fases`): a frase da junta diz o que aconteceu. | AR-PART-043 |

Os contratos que mudam na versão 4 (os outros tipos ficam iguais):

| Tipo | Campos | Tem de vir | O que muda no estado |
|---|---|---|---|
| `interacao_negocio` | `lado` (`cliente`, `fornecedor`, `operadora`, `parceiro`, `outro`, `orgao`); `fase` (`chega`, `triada`, `retida`, `na_equipe`, `falhou`, `resposta`, `com_dono`, `vencida`, `aprovada`, `enviada`, `recusada`, `superado`, `arquivada`, `divergente`, `envio_incerto`); `equipe` (código); `entidade` (código); `classe` (`operacao`, `atendimento`, `fornecimento`, `juridico`, `financeiro`, `parceria`, `sem_classe`); `canal` (`email`, `portal`, `mensageiro`, `chat`, `outro`); `urgencia` (`normal`, `alta`, `critica`); `triagem` (`regra`, `modelo`, `dono`); `nivel` (`conhecido`, `verificado`, `nao_verificado`); `rodada` (inteiro, 0 a 8); `marcas` (lista de até 64, de `instrucao`, `revela`, `resposta_desviada`, `outros_destinatarios`, `parecido`, `casa_forjada`, `intermediario`, `fio_alegado`, `alega_juridico`, `lingua`, `lixo`, `escondido`, `cortada`, `anexo`, `dado_sensivel`, `fonte_mudou`, `carta_nova`, `tardia`, `id_repetido`); `gesto` (`no_fio`, `mensagem_nova`, `no_portal`); `motivo` (`refazer`, `segurar`, `nao_responder`, `eu_respondo`, `sem_resposta_devida`, `duplicada`, `lixo`, `propria`, `nao_e_daqui`, `sem_mesa`, `teto`, `expirada`, `saiu`, `nao_saiu`, `reconhecida`, `destinatario`, `caixa`, `assunto`, `texto`, `dobro`, `sem_ok`, `anexo`); `prazo_h` (0 a 100000); `espera_min` (0 a 10000000) | `id`; `lado`; `fase` | a fase de cada carta, para conferir a ordem; na versão pública, só o lado e as três fases do lote público |
| `reacao` | `veredito` (`aprova`, `reprova`, `pede_mais`, `neutra`); `forca` (0 a 1); `alvo` (código); `marco` (sim ou não) | `veredito` | com `aprova` e `marco`, derruba a torre com pedra da rota da frente, ou a de pedra mais antiga |
| `juri` | `fase` (`voto`, `fecha`); `equipe` (código); `juiz` (inteiro, 1 a 9); `nota` (0 a 10); `notas` (até 9 notas, 0 a 10); `mediana` (0 a 10); `resultado` (`aprovado`, `refaz`) | `fase`; no voto, `juiz` | refaz põe a guarda na travessia da rota da frente; aprovado (3 juízes ou mais, sobre a equipe que voltou) desfaz a guarda e derruba a torre com pedra da rota da frente, ou a de pedra mais antiga |

A carta selada anda na ordem do repasse: de `chega` a `triada` ou `retida`; de `com_dono` a `aprovada`, `recusada` ou de volta à equipe; `enviada` só depois de `aprovada` (ou `envio_incerto`). A primeira fase vista de uma carta pode ser qualquer uma, menos as do dono e as de depois dele (`aprovada`, `recusada`, `enviada`, `envio_incerto`). Com `dono` na configuração, as decisões do dono (`aprovada`, `recusada`) só valem vindas dele; `enviada` é a observação do repasse, que viu sair o que o dono selou. Na versão pública, a carta é a do lote público: só as fases `chega`, `na_equipe`, `enviada`, uma por carta, e o lance leva só os campos `lado`, `fase` (o órgão público vira `outro`).

Recusas da porta que só a versão 4 tem: `ação: id já visto (mesmo tipo e fase)`, `ação: fecho do júri que as notas desmentem`, `ação: júri já fechou`, `ação: júri sem o mínimo de juízes para aprovar`, `ação: juiz que já votou neste júri`, `ação: fora de ordem`, `ação: carta enviada sem aprovação do dono`, `ação: só o dono faz esta ação`, `ação: fase da carta que a versão pública não mostra`, `ação: júris demais na partida`. Todas antes de o relógio andar: a recusa não gasta `seq` nem muda o estado.

Na versão 4 o lance ganha: `por` (quem agiu, pelo papel: `dono`, `heroi`, `time` ou o papel do tipo), `fundo` (o lance do jogo de um fato que a ação já conta), `substitui` e `passo` (plano), `juizes`, `abaixoDoMinimo` e `registro` (fecho do júri), `guarda` (a força da guarda que o fecho que refaz põe), `abre` (o fecho que passa desfaz a guarda), `semVolta` (o fecho que passa sem a volta da equipe julgada), `torre` ou `semPedra` (júri que passa, Sol do dono num marco), `naArena` (o Guardião que se recolhe com a cova vazia), `junto`, `n` e `causas` (as ações do mesmo tipo que saíram juntas no fim do minuto; a que esperou sozinha sai com `junto`, sem `n` e `causas`), `falharam` (a junta do envio com envios que falharam) e `fases` (a junta da captura de fases diferentes), `queda: aprovacao` (a torre por um fio) e `vitoria` (o marco da vitória). A guarda do júri sai como `adversarias_surgem` e `adversarias_abatidas` com `motivo: juri`, `guarda: true` (e `por: juri` quando se desfaz); no retrato, ela fica nas `adversarias` da rota, com `guarda: true`. Lance novo: `marco` (`torres`, `pedras`, `de`, `cumpridos`, `marcos`, `primeira`). Na versão pública, o lance de ação perde os códigos livres e o `quem`; a entrada e o retrato perdem o nível.

## O que a versão 3 mudou em relação à 2

| O que muda | A regra na versão 3 | Item |
|---|---|---|
| marco-informado | Marco e vitória são fato informado: só o evento `objetivo` (com o id do objetivo) derruba torre; o Núcleo cai só com `objetivo { fim: vitoria }`; a tarefa racha e nunca derruba nem vence; tarefa sem id não conta. | AR-PART-014 |
| torre-com-trabalho | A torre do marco cai numa rota onde uma onda nossa chegou ao cerco, de fora para dentro em cada rota; o Núcleo, depois de uma rota inteira; sem rota assim, a queda espera a primeira onda chegar; na vitória as rotas vazias ficam de pé. | AR-PART-014 |
| efeito | Lance sem efeito não sai: `torre_dano` só quando a vida da torre muda; em 10% a tarefa vira trabalho do herói. O trabalho longo (`trabalho_longo`) sai: era eco do pedido. | AR-PART-043 |
| cerco-por-heroi | O Pull Request é do herói: mesclado entrega (e fechado faz recuar) só as ondas dele no cerco; mesclado entrega também as dele que já cruzaram e ainda marcham, quando chegam. | AR-PART-022 |
| teto-minuto | No máximo 6 lances por minuto por herói, e 6 dos eventos do time; acima, o evento é recusado (sair, fim de turno, frequentes, commit e objetivo passam); a sequência que cresce tem lance a cada 30 s. | AR-PART-038 |
| ref-uma-vez | O mesmo commit (mesmo `ref`) reenviado não vira onda de novo. | AR-PART-038 |
| git-v3 | Na importação do git, o tipo pesa as linhas por tipo de arquivo antes das palavras do assunto; "(#N)" no fim do assunto é PR mesclado por squash (push e PR deduzidos); o lance do push deduzido leva `deduzido: true`. | AR-PART-045 |
| resto-v3 | A lanterna só para quem está na arena; commit desfeito no quartel sai da onda; a mana não fecha a pausa avisada; ir à cova do Guardião é lance; o primeiro dia ou noite leva `inicio: true`. | AR-PART-016 |
| travessia | O push libera as ondas; `onda_cruza` sai quando cada onda passa o meio do rio (uma onda por lance, causa no push); a onda presa no choque antes do rio só cruza depois do abate. | AR-PART-021 |
| compasso | As ondas andam em passos de 1 s alinhados ao relógio; a vez no compasso do cerco conta da hora exata de chegada; a onda que volta a marchar (a torre da frente caiu) perde a vez e pega a seguinte. | AR-PART-003 |
| terceiro-guardiao | Com as duas covas ocupadas, o Guardião novo espera a vez no rio, com lance (`guardiao_surge { espera: true }`); fechado antes de surgir, ele se recolhe, também com lance. | AR-PART-016 |

## Histórico: o que a versão 2 deixava aberto

A versão 2 foi a padrão até 01/12/2026; a 3 fechou estes caminhos. Quem toca uma gravação da versão 2 toca com eles, como ela foi feita. "Só a fonte autenticada entra" é de outra camada (o servidor e a vitrine): o motor confere a forma do envelope, não quem o mandou.

| Aberto na versão 2 | Como a versão 3 fecha | Linha da versão 3 |
|---|---|---|
| Tarefa sem `id`, repetida, conta: 44 envios iguais vencem a partida | tarefa sem id não conta; marco e vitória só pelo `objetivo` informado | ref-uma-vez, marco-informado |
| O marco é contado pelas tarefas da partida, e o servidor dizer depois "0 marcos" não desfaz | marco e vitória só pelo `objetivo { id }`; o Núcleo só com `objetivo { fim: vitoria }` | marco-informado |
| O mesmo commit (mesmo `ref`) reenviado com `seq` novo vira onda nova | o commit já visto não vira onda | ref-uma-vez |
| Sem teto de lances por minuto fora do commit e dos frequentes: cem testes num minuto dão cem lances | até 6 lances por minuto por herói, e 6 dos eventos do time | teto-minuto |
| A torre do marco cai em rota onde nunca chegou onda | a torre cai só em rota com onda no cerco, de fora para dentro em cada rota | torre-com-trabalho |
| O Pull Request de uma pessoa entrega as ondas de outra no mesmo cerco | o PR entrega e faz recuar só as ondas do herói dele | cerco-por-heroi |
| `onda_cruza` sai no instante do push, mesmo com a onda presa antes do rio | o lance sai quando a onda passa o meio do rio | travessia |
| A hora de `onda_chega` depende de quantas vezes `avancar` é chamado (até 317 ms) | passos fixos alinhados ao relógio; compasso pela hora exata | compasso |
| O terceiro incidente ao mesmo tempo abre e fecha sem lance | o Guardião espera a vez no rio, com lance | terceiro-guardiao |
| A lanterna vai para quem saiu da arena; a mana fecha a pausa de feriado; o commit desfeito no quartel segue marchando | consertados na versão 3 | resto-v3 |

Envelopes recusados em todas as versões (a porta): `quem inválido`, `projeto inválido`, `seq inválido`, `seq salta demais`, `em inválido`, `em salta demais à frente do relógio`, `heróis demais na partida`. Da versão 3 em diante: `teto de lances por minuto`, `tarefa sem id não conta`, `commit já visto (mesmo ref)`, `objetivo sem id`, `o marco espera uma onda chegar ao cerco`. Na versão 4: `presença: sai no fim do minuto`, `mesmo fato: a ação par decide` (com a fonte que declara as ações, o lance do jogo espera até 10 s pela ação do mesmo fato: sai ao fundo, logo depois dela, se ela vem; na frente, no fim da espera, se não vem), `ação: sai junta no fim do minuto`, `marco contado: a pedra espera uma rota com trabalho`, `push deduzido de quem não está na partida`, `nível: fica por dentro na versão pública`, `objetivo novo: a fila de objetivos está cheia` e, com o roteiro da empresa, `roteiro da empresa: o Guardião fica fora do palco` e `roteiro da empresa: a tropa nasce só da Volta à Forja`.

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

## As classes: o lance leva o id, a ficha do herói mostra o título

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

"Guardião" é só o do rio (linha 10); a classe de quem mais conserta é o Baluarte. A classe é um atributo do herói, na ficha: a frase diz o nome de quem joga, nunca a classe no lugar dele.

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
| `commit` com um `ref` já visto | o mesmo commit reenviado não vira onda de novo |
| `ocioso` sem invocações | o fim do turno não é descanso: o herói descansa depois de 3 min sem evento |
| `push` sem onda esperando | nada a cruzar; o push já está contado nas ondas que cruzaram |
| `push` com onda esperando | o lance `onda_cruza` sai depois, quando a onda passa o meio do rio, com a causa no push |
| `ci` pendente | ainda não é fato: só o fim do CI conta |
| `ci` verde sem tropas de CI na rota | nada a abater |
| eventos frequentes a menos de 5 min do último lance de trabalho do herói | densidade: o herói já está trabalhando ali (o modo novo vai para o retrato) |
| `sessao_inicio` com o herói já em campo | ele já entrou |
| `ativo` com o herói trabalhando no mesmo modo | sinal de presença; só renova a contagem do descanso |
| `nivel` igual ou menor que o atual | o nível só sobe |
| `mana` sem mudar a faixa (pública) ou 5 pontos (interna) | a barra não pisca à toa |
| `tarefa_concluida` com um id já contado, ou sem id | cada tarefa conta uma vez; sem id não há como saber se é repetida |
| `reuniao` com o herói já na praça | ele já está lá |
| `objetivo` sem id, sem mudança, ou de outro objetivo (vai para a fila) | nada mudou nesta partida |
| `objetivo` com marco e nenhuma onda nossa em cerco nenhum | a queda espera a primeira onda chegar ao cerco; o lance sai nessa hora, com a causa no objetivo |
| `objetivo` que derruba torres enquanto as de um marco anterior ainda caem | a queda espera a vez: o lance sai na hora dela, com a causa no objetivo |
| `objetivo` depois que a vitória foi informada | a vitória já está a caminho: as torres e o Núcleo caem na contagem |
| envelope com `seq` repetido ou menor | repetição ou ataque |
| evento acima de 6 lances no minuto do mesmo herói (ou dos eventos do time) | o teto contra rajada; sair, fim de turno, frequentes, commit e objetivo passam |
| qualquer evento depois do fim da partida | a campanha abre a próxima |
| tipo de evento desconhecido | sem tradução boa, não vira nada (e nunca quebra) |
| texto do pedido, arquivos, saídas de comando, nomes de projeto | nunca entram na partida |
| na versão 4: presença num minuto que já tem 6 lances, ou desfeita no mesmo minuto (o trabalho de quem volta a agir não é cortado) | o retrato mostra o herói; os lances de jogo nunca são cortados |
| ação com texto livre, campo que o tipo não tem, número que não é número, opção fora da lista ou `quem` que não é código | a porta recusa o envelope inteiro, antes de o relógio andar |
| ação acima de 120 no minuto, ou de 40 do mesmo tipo | rajada absurda; abaixo disso, nenhuma ação é cortada |
| `portao` com o estado que o portão já tem | nada mudou |
| na versão 4: ação com `id` já visto, do mesmo tipo e na mesma fase | a repetição não rende: a porta recusa |
| na versão 4: fecho do júri que as notas desmentem, segundo fecho do mesmo júri, voto depois do fecho do júri (com ou sem `id`; sem `id`, até a equipe voltar com o baú), juiz que vota duas vezes, aprovação com menos de 3 juízes | a porta recusa; com menos de 3 notas e sem resultado, o fecho sai como refaz (`abaixoDoMinimo`) |
| na versão 4: voto ou fecho de um júri novo com 128 júris na partida | a porta recusa: nenhum júri sai da memória, então nenhum fecho entra duas vezes |
| na versão 4: júri que refaz com menos de 3 juízes | sai só o lance da ação (`abaixoDoMinimo`): sem o mínimo de juízes, nenhuma guarda |
| na versão 4: júri que refaz numa rota que já tem a guarda de pé | entra como registro (`registro`): a guarda segue, sem tropa nova (roteiro, regra 19) |
| na versão 4: júri que passa sem a volta da equipe julgada (`equipe_volta` da mesma equipe e frente, antes do fecho) | sai só o lance da ação, com `semVolta`: nada muda no mapa |
| na versão 4: passo do plano sem plano aberto (o que chega depois do fecho, inclusive) e sem ser o primeiro plano da partida, para trás ou acima do total; fechar o plano sem plano aberto; carta fora da ordem do repasse, ou vista pela primeira vez numa fase do dono ou de depois dele; `enviada` sem `aprovada` | a porta recusa |
| na versão 4, pública: fase da carta que o lote público do repasse não tem | a porta recusa; o que é de dentro fica dentro |
| na versão 4: ação do dono vinda de outro código (com `dono` na configuração) | a porta recusa |
| na versão 4: júri que passa ou Sol do dono num marco sem torre com pedra de pé | sai só o lance da ação, com `semPedra`: nenhuma torre cai |
| na versão 4: ação que chega com o minuto já cheio (6 lances), sem outro lance consigo | sai junta com as do mesmo tipo no fim do minuto (`n`, `causas`), ou antes, logo antes do lance do jogo do mesmo fato, se o evento de trabalho chega depois dela no mesmo minuto; nunca é cortada |
| na versão 4: marco sem torre livre numa rota com trabalho (nenhuma onda saiu, nenhuma ação com frente, ou as torres delas já com pedra) | a pedra espera uma rota com trabalho e é fincada quando o trabalho chega, com a causa no marco; a vitória finca as do Núcleo assim mesmo |
| na versão 4: objetivo de outro id com 64 na fila | a fila de objetivos tem teto: ele fica de fora, com o motivo |
| na versão 4: push deduzido pela fonte de quem não está na partida | nada a cruzar, e ninguém entra por causa dele |
| na versão 4, pública: `nivel` | o nível de cada herói fica por dentro (sem comparar pessoas) |
| na versão 4, com o roteiro da empresa: incidente, auditoria e CI vermelho | o Guardião e a tropa que não nasce do júri que refaz ficam fora do palco; a tarefa travada, o teste que falha e a reunião são trabalho do herói |

## Os lances

Todo lance traz `tipo`, `em` (hora do servidor, em ms) e `causa`: o `seq` do evento de trabalho que o gerou. Os lances de tempo (`heroi_descansa`, `heroi_sai`, `sequencia`, `pressao`, `onda_sai`, `onda_chega`, `torre_cai`, `nucleo_cai`, `partida_fim`, `onda_cruza`, `item`) levam a causa do fato que abriu a contagem. Só `dia` e `noite` têm causa `relogio`. Na versão 4, o lance que junta vários heróis leva `heroi` (o primeiro), `herois` (todos), `n` e `causas`.

`heroi_entra`, `heroi_sai`, `heroi_descansa`, `heroi_trabalha`, `reuniao`, `classe`, `nivel`, `item`, `onda_sai`, `onda_cruza`, `onda_chega`, `onda_recua`, `cerco`, `trabalho_longo`, `adversarias_surgem`, `adversarias_abatidas`, `pressao`, `habilidade`, `suprema`, `invocacao`, `sequencia`, `torre_dano`, `torre_cai`, `nucleo_cai`, `partida_fim`, `guardiao_surge`, `guardiao_vencido`, `mensageiro`, `mana`, `pausa`, `dia`, `noite`, `gesto`, `aplauso`, `marca`, `chamado`, `acao`. Só na versão 4: `marco`.

## Densidade e ritmo (gerado pela simulação, semente fixa)

Faixa escrita: de 0 a 12 ondas e tropas vivas por rota (fora o cerco, que é contagem); nenhum minuto com mais de 6 lances; deserto (janelas de 10 min com alguém trabalhando, não descansando, sem nenhum lance de jogo) **até 25% para o time e até 40% para um herói sozinho** (decisão da direção, 01/12/2026, 15h50: a faixa honesta). Nenhum lance é inventado para fechar a faixa. "Lance de jogo" é todo lance fora de entrar, sair, descansar, trabalhar, sustentar (`trabalho_longo`, o eco do pedido), mana, dia e noite. O veredito é das oito sementes, não só da 7.

Por que o herói sozinho tem faixa própria: o deserto do perfil de poucos commits grandes é o tempo em que ele lê, pensa e escreve sem commit, pedido, teste ou tarefa. Não há fato, e a partida não inventa lance; a tabela mostra o número verdadeiro (o pior das oito sementes).

### Regras da versão 3 (a padrão), semente 7

| Perfil (um mês, 30 dias) | Lances | Horas na arena | Lances por hora | Lances de jogo por hora | Deserto: janelas de 10 min com alguém trabalhando e nenhum lance de jogo (sem contar o eco) | Janelas de 10 min com alguém na arena e nenhum lance | Minutos com mais de 6 lances | Máximo num minuto | Ondas e tropas vivas por rota (média; máximo) | Torres | Resultado | Estado da partida (bytes) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| muitos commits pequenos | 3800 | 177 | 21.4 | 12.7 | 7.8% | 0.4% | 0 | 6 | 0.8; 4 | 5 | vitoria | 6856 |
| poucos commits grandes | 3047 | 189 | 16.1 | 6.5 | 32.9% | 1.1% | 0 | 5 | 0.3; 3 | 5 | vitoria | 4004 |
| um agente de IA | 11622 | 657 | 17.7 | 8.4 | 27.7% | 0.1% | 0 | 4 | 0.3; 3 | 5 | vitoria | 7898 |
| o time dos três | 18544 | 673 | 27.6 | 13.8 | 19.0% | 0.1% | 1 | 7 | 0.7; 4 | 11 | vitoria | 11139 |

### Regras da versão 4 (pedida por configuração: o minuto do time), semente 7

| Perfil (um mês, 30 dias) | Lances | Horas na arena | Lances por hora | Lances de jogo por hora | Deserto: janelas de 10 min com alguém trabalhando e nenhum lance de jogo (sem contar o eco) | Janelas de 10 min com alguém na arena e nenhum lance | Minutos com mais de 6 lances | Máximo num minuto | Ondas e tropas vivas por rota (média; máximo) | Torres | Resultado | Estado da partida (bytes) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| muitos commits pequenos | 3791 | 177 | 21.4 | 12.6 | 7.9% | 0.4% | 0 | 6 | 0.8; 4 | 5 | vitoria | 6695 |
| poucos commits grandes | 3045 | 190 | 16.1 | 6.5 | 33.0% | 1.1% | 0 | 5 | 0.2; 3 | 5 | vitoria | 4253 |
| um agente de IA | 11580 | 657 | 17.6 | 8.4 | 28.0% | 0.1% | 0 | 5 | 0.3; 3 | 5 | vitoria | 8211 |
| o time dos três | 18135 | 673 | 26.9 | 13.7 | 19.2% | 0.1% | 0 | 6 | 0.7; 4 | 11 | vitoria | 11472 |

| Perfil, oito sementes (1 a 8) | Deserto sem o eco, pior semente (v1 → v2 → v3 → v4) | Máximo num minuto, pior semente | Minutos com mais de 6 lances, pior semente | Vivas por rota, pior semente |
|---|---|---|---|---|
| muitos commits pequenos | 9.2% → 9.1% → 9.4% → 9.6% | 6 → 5 → 7 → 6 | 0 → 0 → 1 → 0 | 5 → 5 → 5 → 5 |
| poucos commits grandes | 34.9% → 34.9% → 35.5% → 35.5% | 6 → 5 → 6 → 6 | 0 → 0 → 0 → 0 | 4 → 4 → 4 → 4 |
| um agente de IA | 29.9% → 29.6% → 30.5% → 30.9% | 6 → 5 → 6 → 6 | 0 → 0 → 0 → 0 | 5 → 5 → 5 → 5 |
| o time dos três | 21.7% → 21.2% → 21.7% → 22.3% | 7 → 7 → 8 → 6 | 1 → 2 → 2 → 0 | 5 → 5 → 5 → 5 |

**Versão 3, fora da faixa escrita em alguma das oito sementes:** pequenos: até 1 minuto(s) com mais de 6 lances; time: até 2 minuto(s) com mais de 6 lances.

**Versão 4:** todos os perfis dentro da faixa nas oito sementes.

### Com as nossas ações (versão 4, `acoes: true` na fonte simulada), oito sementes

Faixa escrita para as ações: nenhuma ação da fonte recusada pela porta antes do fim da partida; na frente (sem o fundo do mesmo fato), mais da metade dos lances de jogo são ações nossas; o gênero e a presença na frente, nenhum minuto com mais de 6 (as ações não entram nessa conta, e o fundo é o mesmo fato da ação); deserto até 25% para o time e até 40% para um herói sozinho; nenhum lance atrás de um mais novo. A ação que chega com o minuto já cheio sai junta com as do mesmo tipo no fim dele (conserto da rodada 7): nenhuma é cortada, e o lance que as junta diz quantas (`n`). O total do minuto, com as ações e o fundo, fica medido e escrito, sem faixa: a faixa do total é decisão da direção (a medida na gravação da nossa partida está no voto do conserto).

| Perfil, um mês, sementes 1 a 8 | Ações por hora (menor a maior) | Tipos de ação | Ações recusadas (pior) | Ações na frente, parte dos lances de jogo (pior) | Gênero e presença na frente: máximo num minuto (pior) | Minutos do gênero com mais de 6 (pior) | Deserto (pior) | Total num minuto, com ações e fundo (pior) | Minutos com mais de 6 no total (pior) | Lances atrás de um mais novo (pior) | Torres | Resultado |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| muitos commits pequenos | 9.5 a 10.1 | 12 | 0 | 62% | 5 | 0 | 6.1% | 8 | 2 | 0 | 5 | vitoria |
| poucos commits grandes | 6.6 a 7.0 | 12 | 0 | 74% | 5 | 0 | 28.9% | 8 | 1 | 0 | 5 | vitoria |
| um agente de IA | 7.8 a 8.0 | 12 | 0 | 71% | 5 | 0 | 16.9% | 8 | 2 | 0 | 5 | vitoria |
| o time dos três | 11.8 a 12.0 | 12 | 0 | 69% | 6 | 0 | 13.2% | 10 | 15 | 0 | 11 | vitoria |
| demonstração com ações (uma sessão de minutos) | 57 ações | 10 | 0 | 39% | 14 (sem as ações: 18) | 7 (sem as ações: 7) | (curta demais) | 31 | 8 | 0 | 11 | vitoria |

**Com as ações:** os três perfis e o time dentro da faixa nas oito sementes.

A demonstração não entra na faixa do mês: ela mostra o gênero inteiro em sete minutos e, sem as ações, já tem 7 minuto(s) com mais de 6 (o pior com 18). Com as ações, nenhuma ação recusada, o gênero na frente não fica mais denso, e as ações são 39% da frente: menos da metade.

Cinco semanas do time: 21640 lances, estado da partida com 12337 bytes (teto escrito: 64 kB).

| Perfil (um ano) | Nível no dia 1 | dia 30 | dia 90 | dia 180 | dia 365 | Maior trecho sem subir de nível |
|---|---|---|---|---|---|---|
| muitos commits pequenos | 3 | 12 | 19 | 27 | 37 | 21 dias |
| poucos commits grandes | 3 | 11 | 18 | 25 | 34 | 21 dias |
| um agente de IA | 3 | 13 | 22 | 31 | 44 | 17 dias |
