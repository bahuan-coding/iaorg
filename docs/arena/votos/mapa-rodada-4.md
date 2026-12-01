# Voto: `mapa`, rodada 4 (pré-voto)

- **Data e hora:** 01/12/2026, 07h50 (conferidas com `date`).
- **Quem votou:** quem construiu (pré-voto). Os quatro papéis de `equipes/mapa.md`. O júri não votou.
- **O que foi julgado:** `AR-MAPA-001` a `AR-MAPA-027`, na pasta de trabalho de 01/12/2026, 07h50 (sobre o commit `ddcf25e`; nada foi gravado no git).
- **Régua usada:** `docs/arena/equipes/mapa-voto.md`, seção "Régua do voto".
- **Pedido desta rodada:** as sete correções do júri, na ordem dele (`docs/arena/votos/mapa-juri-rodada-3.md`).
- **Fotos:** todas em `/hd/home/obra/iaorg-apoio/fotos/arena/r4/`. As finais são `r4-final-*` (25 vistas). As rodadas são `r4-1-*` a `r4-4-*`, mais as de teste `r4-3t-*`, `r4-4t-*`, `r4-5t-*` e `t*.png`. As medidas de cada rodada estão em `r4-<rodada>-medidas.txt`. As vistas `j1` a `j13` refazem as do júri com a mesma câmera e a mesma hora. As `f1` a `f14` são as vistas do pedido.
- **Como foram tiradas:** `node scripts/foto-arena.mjs --gpu --placa=nvidia --adiantar=75`, salvo onde se diz outra coisa, contra o servidor da porta 4173.

**Pela conta de `equipes/LEIA.md`, seção 7, este pré-voto dá 9,0.** A média dos doze critérios é 9,17, que arredondada para baixo em meio ponto dá 9,0. Nenhum critério ficou abaixo de 9, então nenhum olho trava. **Não passa.**

## Correção do júri → o que mudei → foto

| # | Correção do júri | O que mudei (arquivo) | Antes → depois |
|---|---|---|---|
| 1a | A selva deles fechada como parede nos blocos internos | No miolo de cada bloco (longe da rota, da trilha e do rio) quase não sobra buraco: as clareirinhas caem para cerca de um terço, os troncos caídos para 3% e as árvores mortas para a orla. A copa torta e a guarda-chuva ficam 30% a 50% mais largas (`floresta.js`) | `r3-final-12` → `r4-final-f12-selva-deles`; `r3-final-14` → `r4-final-f14-moldura-deles` |
| 1b | As trilhas deles com no máximo metade da largura da rota e o chão mais escuro | A trilha pintada tem cerca de 2,7 de largura (antes 4,4; a rota tem 7,5). O chão da trilha é cinza de cinzas, mais escuro que a terra da rota. O patamar da mata e as árvores chegam mais perto da trilha (`terreno.js`, `floresta.js`, `minimapa.js`) | `r3-final-1` → `r4-final-f1-mapa-inteiro`; ¼: `juri3-9b` → `r4-final-9b-mapa-quarto-ampliado` |
| 1c | As árvores meio-vivas nas margens do rio | Três espécies de transição, verde-oliva gasto: a torta, a guarda-chuva e a redonda. Elas cobrem uma faixa de até 14 da água, dos dois lados, e ficam mais densas quanto mais perto da água (`floresta.js`) | `juri3-8` → `r4-final-j8-canto-baixo`; `r4-final-f2-rota-do-meio` |
| 2a | Disco na cor do time e topo que se leia a ¼ e à noite | Cada torre ganha um disco no chão, na cor do time (ouro do nosso lado, vermelho do lado deles), com um anel claro e um contorno escuro. No topo fica um cristal aceso na mesma cor, com um brilho que de dia é fraco e à noite marca a torre. Quando a torre cai, o disco, o cristal e o brilho somem (`construcoes.js`, `luz.js`, `main.js`) | ¼: `juri3-9b` → `r4-final-9b`; noite: `r3-final-7` → `r4-final-f7-noite`; `juri3-6` → `r4-final-j6-celular-noite` |
| 2b | O quartel com silhueta própria, que hoje se confunde com o Núcleo | O quartel agora é feito por código. O de espada é um salão baixo e comprido, com telhado de duas águas em palha (do nosso lado) ou ardósia (do lado deles), e um pátio murado cujo portão dá para a rota. O de arco é um telheiro com alvos de palha. Os pares foram mudados de lugar: quatro dos seis caíam a menos de 4 das torres do Núcleo e uns sobre os outros (`construcoes.js`, `planta.js`) | `juri3-7` → `r4-final-j7-quartel-cima`; `r3-final-4` → `r4-final-f4-nossa-base` |
| 2c | O cristal assentado no castelo | O cristal fica na ponta da torre mais alta do castelo, medida no próprio modelo, com o anel em volta. É menor e saturado: âmbar do nosso lado, ametista do lado deles. O halo quase some de dia e acende à noite (`construcoes.js`) | `juri3-7` → `r4-final-j7-quartel-cima` |
| 2d | Caixotes agrupados | Caixotes, barris e sacos ficam em pilhas encostadas na lateral e no fundo de cada quartel, com caixote sobre caixote (`construcoes.js`) | `r3-final-4` → `r4-final-f4-nossa-base` |
| 2e | A ruína da torre caída visível de longe | O entulho é maior: 18 blocos, até 5,8 de distância. Há brasas no entulho e uma mancha de 19 a 22 de diâmetro. Do lado deles a mancha é um anel de cinza clara em volta do centro queimado, porque o preto sobre o chão escuro sumia (`construcoes.js`) | `juri3-13` → `r4-final-j13-partida-avancada` (as 6 ruínas deles são os círculos claros) |
| 2f | A nossa cova sem a cripta laranja | No lugar da cripta, a nossa cova tem um pavilhão de pedra clara com quatro colunas e friso de ouro. A cripta fica só na cova deles (`construcoes.js`) | `juri3-8`, `r3-final-11` → `r4-final-j8-canto-baixo`, `r4-final-f3-rio-e-cova` |
| 3a | Sem as faixas escuras sobre as rotas adversárias, de dia e à noite | O chão escreve a força da sombra pixel a pixel. Sobre a rota e a trilha a sombra tira no máximo 16% da luz do sol; fora delas tira 45%, como antes. A sombra continua dando volume e não esconde mais o caminho (`luz.js`, `terreno.js`) | `juri3-2` → `r4-final-j2-canto-cima`; `juri3-4` → `r4-final-j4-noite-deles`; `r3-final-5` → `r4-final-f5-base-adversaria` |
| 3b | Contraluz nas copas | Toda a vegetação ganhou uma borda dourada nas faces viradas para o sol baixo. Ela só acende no fim de tarde e vale zero de dia e de noite (`lod.js`, `luz.js`) | `r4-5-contraluz-antes-depois.png` (à esquerda `juri3-5`, à direita a mesma vista agora); `r4-final-j5-fim-de-tarde-perto` |
| 3c | A brasa visível à noite | Há brasa nas fendas dos paredões de fora (`moldura.js`) e, na encosta deles dentro do terreno, brasas soltas e trechos curtos de racha acesos (`terreno.js`). De dia a brasa é quase nada | `juri3-4` → `r4-final-j4-noite-deles` (borda direita); `r4-final-f7-noite` |
| 3d | A fonte sem a mancha ciano estourada | À noite a água da fonte escurece com a cena, o jato e o brilho do centro caem pela metade e a poça de luz é menor (`construcoes.js`, `luz.js`) | `r4-4-fonte-noite-antes-depois.png` (à esquerda `r3-final-7`, à direita a mesma vista agora) |
| 4a | Pedras que se contem a ¼ | As duas passagens têm duas fileiras desencontradas de pedras grandes e claras (19 em cada passagem), sobre um baixio que espuma em volta delas (`construcoes.js`, `terreno.js`) | ¼: `juri3-9b` → `r4-final-9b` (as duas faixas claras de cada lado do vau do meio); `r4-final-f2-rota-do-meio` |
| 4b | Rio menos reto | O rio serpenteia, com desvio de até cerca de 7 (antes 3,2), e a largura vai de 9,5 a 15. Há dois bancos de areia espelhados no meio do canal. Tudo com simetria de giro, para nenhum time sair ganhando (`planta.js`, `terreno.js`) | `r3-final-1` → `r4-final-f1-mapa-inteiro`; `r4-final-f3-rio-e-cova` |
| 5a | Sem os blocos de pixel da areia | As pedrinhas da terra e as florzinhas do jardim eram quadradinhos sorteados por célula. Agora são pontos redondos (`terreno.js`) | `juri3-3` → `r4-final-j3-torre-meio` |
| 5b | Sem a emenda reta da rampa | A máscara da rampa foi borrada para baixo do declive, e a pedra se desfaz laje a laje, cada laje inteira num limiar sorteado (`terreno.js`) | `r4-2-rampa-antes-depois.png` (em cima, rodada 3) e `r4-3t-rampa-zoom.png` (laje a laje) |
| 5c | A praça da base quebrada | A praça tem anéis de lajes em fiadas circulares em volta do Núcleo e da fonte, com uma fiada escura a cada quatro e um meio-fio escuro na borda de cada praça. Os quartéis com pátio e as pilhas encostadas também quebram o plano (`terreno.js`) | `r3-final-4` → `r4-final-f4-nossa-base` |
| 5d | A moldura deles sem parecer curva de nível | Fora do terreno, os patamares passaram de 7,5 para 13, com paredão curto e borda entortada por dois ruídos (`moldura.js`). Na encosta de dentro do terreno, as faixas finas de rocha viraram escarpa de 4,5, com rocha escura quase lisa (`terreno.js`) | `r3-final-14` → `r4-final-f14-moldura-deles` |
| 6 | Celular em pé: os três vaus, ou o minimapa girando junto | O minimapa gira junto com a vista: no celular em pé ele vira um losango com a nossa base embaixo, igual à tela. O clique desfaz o giro e leva ao lugar certo. Clicando no Núcleo deles no losango, a câmera foi a `[56,4; -56,4]` (`minimapa.js`, `camera.js`) | `r3-final-9` → `r4-final-f9-celular`; `juri3-12` → `r4-final-j12-minimapa-clique-celular` |
| 7 | A vista `-40,40,3` às 17h36 perto de 540 mil triângulos | 530 mil (antes 576 mil). A conta: as torres passaram de blocos de 66 para blocos de 30 e os quartéis feitos por código são mais leves que os prontos | `juri3-5` → `r4-final-j5-fim-de-tarde-perto`; `r4-final-medidas.txt` |
| — | Travessias | Ficam sete, como o júri recomendou: três vaus, duas pontes e duas passagens de pedra | `r4-final-f1-mapa-inteiro` |

Mudança de planta que vem junto: as torres do Núcleo chegaram 0,9 mais perto do Núcleo, para os quartéis do meio caberem ao lado (`planta.js`). O simulador lê só a posição `s` de cada quartel na rota, e ela não mudou.

## Medidas (modo leve, RTX 3050 pelo ANGLE, sem tela; `--adiantar=75` salvo onde dito)

| Vista (`r4-final-…`) | Câmera e hora | Chamadas | Triângulos | Júri na rodada 3 |
|---|---|---|---|---|
| j1 mapa 10h | mapa inteiro, 10h | 278 | 453 mil | 237 / 481 mil |
| j2 canto de cima | `-72,-72,3`, 14h | 268 | 382 mil | 248 / 366 mil |
| j3 torre do meio | `-17,17,6`, 14h | 207 | 347 mil | 195 / 371 mil |
| j4 noite deles | `60,-60,2.6`, 22h | 338 | 457 mil | 326 / 452 mil |
| **j5 fim de tarde de perto** | `-40,40,3`, 17h36 | 360 | **530 mil** | 337 / **576 mil** |
| j6 celular à noite | 390×844, 22h | 278 | 452 mil | 235 / 481 mil |
| j7 quartel de cima | `-72,52,5`, 14h | 218 | 412 mil | 206 / 432 mil |
| j8 canto de baixo | `72,72,3`, 14h | 304 | 411 mil | 268 / 404 mil |
| j13 partida avançada | mapa inteiro, `--adiantar=600` | 297 | 453 mil | 246 / 480 mil |
| f4 nossa base | `-62,62,2.6` | 314 | 453 mil | — |
| f5 base deles | `62,-62,2.6` | 338 | 457 mil | — |
| f11 zoom médio | `0,0,1.9` | 397 | 504 mil | — |
| f8 pesado | mapa inteiro | 519 | 1,76 milhão | — |

- **Máximo do modo leve, nas 24 vistas:** 530 mil triângulos (12% de folga, na `j5`) e 397 chamadas (34% de folga, no zoom médio).
- **Console:** sem erros nem avisos nas 25 vistas finais e nas quatro rodadas antes delas.
- **Modelos copiados:** 3,5 MB (não mudaram).
- **Clique no minimapa:** em 1600×900, sobre o Núcleo deles, a câmera foi a `[58,3; -54,7]`, zoom 2,6 (`j11`). Em 390×844, com o minimapa girado, foi a `[56,4; -56,4]`, zoom 2,6 (`j12`).
- `foto-arena.mjs` ganhou `--clique=x,y` e `--clique=mini:u,v` (clica num pixel da tela ou num ponto do minimapa, de -1 a 1, antes da foto) e `--minimapa`.

## Pré-voto pela régua do júri

| # | Critério | DA | TV | LZ | VT | Foto que prova | O que falta |
|---|---|---|---|---|---|---|---|
| 1 | Planta e proporções | 9,0 | 9,0 | 9,5 | 9,0 | `r4-final-f1`, `r4-final-f9` | O rio serpenteia, mas nas rotas de fora o vau continua na curva de 90° (`j2`, `j8`). Para tirá-lo dali é preciso mexer nas rotas. |
| 2 | Leitura das rotas de longe | 9,0 | 9,0 | 9,5 | 9,0 | `r4-final-9b` (¼): as 22 torres leem pelo disco (anel ouro sobre verde, vermelho sobre cinza), e as trilhas deles são mais finas e mais escuras que as rotas. `r4-final-f7`: as torres dos dois lados se veem à noite | A ¼ as passagens de pedra são riscos claros curtos. Contam-se 7 travessias com atenção, não de relance. |
| 3 | Dois lados, duas paletas | 9,5 | 9,5 | 9,5 | 9,5 | `r4-final-10-mapa-cinza`; `r4-final-j8`, `r4-final-f2` (árvores meio-vivas nas duas margens) | — |
| 4 | Terreno e chão | 9,0 | 9,0 | 9,0 | 9,0 | `r4-final-j3` (sem quadradinhos), `r4-final-f4` (anéis, meio-fio, pátios), `r4-3t-rampa-zoom`, `r4-final-f14` | O pé da rampa ainda mostra uma faixa onde a pedra acaba, agora irregular. A moldura de longe, além das escarpas, ainda tem ondas suaves. |
| 5 | Rio, travessias e covas | 9,0 | 9,0 | 9,5 | 9,0 | `r4-final-f1`, `r4-final-f2`, `r4-final-f3` | O rio já não é canal, mas as curvas são suaves (desvio de ~7). Uma prainha na margem ainda não existe. |
| 6 | Selva | 9,0 | 9,0 | 9,0 | 9,0 | `r4-final-f12`, `r4-final-f14`, `r4-final-f6` | Em volta dos acampamentos deles sobra uma coroa de terra aberta, e a parede de mata deles tem buracos menores que a nossa. |
| 7 | Construções e escala | 9,0 | 9,0 | 9,0 | 9,0 | `r4-final-j7`, `r4-final-f4`, `r4-final-f5`, `r4-final-j13` | O quartel feito por código é mais simples que as peças prontas: lê bem como tipo, mas de perto tem menos detalhe que o castelo. |
| 8 | Luz, sombra, dia e noite | 9,0 | 9,0 | 9,0 | 9,0 | `r4-final-j2`, `r4-final-j4`, `r4-final-f5` (rotas sem faixa escura), `r4-5-contraluz-antes-depois`, `r4-4-fonte-noite-antes-depois` | A contraluz é discreta (borda, não brilho). As brasas da moldura, vistas a 1600 px, lembram um pouco faíscas soltas. |
| 9 | Vida e detalhe | 9,0 | 9,0 | 9,0 | 9,0 | `r4-final-j13` (ruínas visíveis), `r4-final-f1` (moldura verde com bosques e campinas) | Pássaros e vaga-lumes ficam para o dono: nenhuma foto parada os prova. |
| 10 | Câmera e minimapa | 9,5 | 9,5 | 9,5 | 9,5 | `r4-final-f9` (minimapa em losango, a nossa base embaixo), `r4-final-j12`, `r4-final-j11` | A suavidade do arraste fica para o dono. |
| 11 | Orçamento e limpeza | 9,5 | 9,5 | 9,5 | 9,5 | `r4-final-medidas.txt` | — |
| 12 | Originalidade | 9,5 | 9,5 | 9,5 | 9,5 | todas | — |

## Nota de cada papel

| Papel | Média | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|---|
| Diretor de arte de cenário | 9,13 | **9,0** | `r4-final-j7`: o quartel baixo de telhado de palha não se confunde com o castelo, e o cristal assenta na torre | a selva deles ainda é menos parede que a nossa (`r4-final-f12`) |
| Artista de terreno e vegetação | 9,13 | **9,0** | `r4-final-f12`: o miolo dos blocos deles fecha, e as trilhas ficam finas e escuras | o vau das rotas de fora segue na curva (`j2`); a rampa ainda mostra onde a pedra acaba |
| Artista de luz | 9,33 | **9,0** | `r4-final-j4` contra `juri3-4`: nenhuma faixa escura cobre a rota sob a lua, e a borda direita tem brasa | contraluz discreta; brasas da moldura parecem faíscas soltas |
| Jogador veterano | 9,13 | **9,0** | `r4-final-9b`: a ¼ contam-se as 22 torres pelo disco e as duas passagens de pedra | as 7 travessias se contam com atenção, não de relance |

## Resultado

- **Mediana:** 9,0. **Menor voto:** 9,0. **Não passa** (precisa de 9,5 e nenhum voto abaixo de 9).
- Pela primeira vez nenhum critério ficou abaixo de 9: a trava não age em nenhum papel.

## As três correções que mais sobem a nota

1. **Planta das rotas de fora (critérios 1, 2 e 5):** tirar o vau de cima e o de baixo da curva de 90°, recuando o cotovelo das rotas para dentro da metade de cada lado. Assim a rota cruza o rio num trecho reto. Junto, uma prainha em cada margem e curvas do rio um pouco mais fechadas.
2. **Selva deles (critério 6):** fechar a coroa de terra em volta dos acampamentos deles com orla de espinheiro e mata baixa, e dar à mata do miolo a mesma densidade da nossa.
3. **Acabamento das construções e da luz (critérios 7 e 8):** detalhar o quartel feito por código (janelas, chaminé, escudos) e reforçar a contraluz no fim de tarde. Trocar as brasas soltas da moldura por veios curtos nas fendas.

## O que eu espero que o júri ainda aponte

- O vau na curva das rotas de fora (`j2`, `j8`): a planta das rotas não mudou.
- As passagens de pedra a ¼ ainda pequenas, e as 7 travessias contadas "com atenção".
- O quartel por código mais simples que as peças prontas em volta.
- As brasas da moldura deles, que de longe podem ler como faíscas.
- O pé da rampa: já sem emenda reta, mas ainda com uma faixa onde a pedra acaba.

## Para o dono conferir (prova humana)

| Item | O que falta ver ou testar | A prova de máquina que ficou no lugar |
|---|---|---|
| Câmera | arrastar, aproximar e a pinça num celular de verdade | `r4-final-j11`, `r4-final-j12` (clique no minimapa, nos dois tamanhos) |
| Minimapa girado em pé | se o losango girado ajuda ou confunde na mão | `r4-final-f9`, `r4-final-j6`, `r4-final-j12` |
| Vida em movimento | pássaros, vaga-lumes, vento e fumaça | nenhuma foto parada os mostra |
| Leitura do veterano | a leitura final do dono | este pré-voto |

## Para o roadmap

- Itens que passam a "feito": nenhum (pré-voto).
- Itens que seguem "em obra": `AR-MAPA-001` a `AR-MAPA-027`.
- Pedidos a outras equipes: nenhum.
- Fichas de observação: não foram escritas nesta rodada, porque o pedido limitou os arquivos da equipe a `public/arena.html`, `public/arena/**`, `scripts/foto-arena.mjs` e este voto. O antes e o depois de cada vista está na tabela acima.
- Arquivos alterados: `public/arena/camera.js`, `construcoes.js`, `floresta.js`, `lod.js`, `luz.js`, `main.js`, `minimapa.js`, `moldura.js`, `planta.js`, `terreno.js` e `scripts/foto-arena.mjs`. Nenhum outro arquivo da pasta de trabalho foi tocado. Cópia dos arquivos de antes desta rodada (para comparar): a pasta `antes` no rascunho da sessão.
