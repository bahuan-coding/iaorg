# Voto: `mapa`, rodada 3 (júri)

- **Data e hora:** 01/12/2026, 06h43 (conferidas com `date`).
- **Quem votou:** o júri do head de Mapa e arte. É o voto que vale. Nenhum dos quatro olhos construiu o mapa.
- **O que foi julgado:** `AR-MAPA-001` a `AR-MAPA-027`, na pasta de trabalho de 01/12/2026 (último commit `7ea1812`; a planta é a mesma do commit `d866bdd`).
- **Régua usada:** `docs/arena/equipes/mapa-voto.md`, seção "Régua do voto".
- **O que o júri recebeu:** só caminhos: a direção, o protocolo, a régua, o pedido, os três pré-votos, a ficha das travessias e as fotos `r3-final-1` a `r3-final-14`.
- **Modelo e formato do júri:** um agente com quatro olhos, um de cada vez: o diretor de arte de cenário (DA, preside), o artista de terreno e vegetação (TV), o artista de luz (LZ) e o jogador veterano do gênero (VT).

## As fotos que o júri tirou

Todas em `/hd/home/obra/iaorg-apoio/fotos/arena/`, com `node scripts/foto-arena.mjs --gpu --placa=nvidia --adiantar=75` (salvo onde diz), contra o servidor da porta 4173. O console ficou **sem erros nem avisos nas 13 fotos**.

| Foto | Câmera e hora | Medida (modo leve) |
|---|---|---|
| `juri3-1-mapa-10h.png` | mapa inteiro, 10h | 237 chamadas, 481 mil triângulos |
| `juri3-2-canto-cima.png` | canto de cima, onde a rota de cima cruza o rio (`-72,-72,3`), 14h | 248, 366 mil |
| `juri3-3-torre-meio.png` | a nossa torre 1 do meio de perto (`-17,17,6`), 14h | 195, 371 mil |
| `juri3-4-noite-deles.png` | base adversária (`60,-60,2.6`), 22h | 326, 452 mil |
| `juri3-5-fim-de-tarde-perto.png` | a nossa selva de cima (`-40,40,3`), 17h36 | 337, **576 mil** |
| `juri3-6-celular-noite.png` | 390×844, 22h | 235, 481 mil |
| `juri3-7-quartel-cima.png` | saída da rota de cima na nossa base (`-72,52,5`), 14h | 206, 432 mil |
| `juri3-8-canto-baixo.png` | canto de baixo, onde a rota de baixo cruza o rio (`72,72,3`), 14h | 268, 404 mil |
| `juri3-9-mapa-quarto.png` | `r3-final-1` reduzida a ¼ (400×225) | — |
| `juri3-10-mapa-cinza.png` | `r3-final-1` em tons de cinza | — |
| `juri3-11-minimapa-clique.png` | clique no minimapa sobre o Núcleo deles (1600×900) | câmera foi a `[58,3; -54,7]`, zoom 2,6 |
| `juri3-12-minimapa-clique-celular.png` | o mesmo clique em 390×844 | câmera foi a `[56,4; -56,4]`, zoom 2,6 |
| `juri3-13-partida-avancada.png` | mapa inteiro com `--adiantar=600` (10 min de partida) | 246, 480 mil; o placar diz 6 torres deles |

## Notas por critério

| Critério | DA | TV | LZ | VT | Prova (caminho) e o que se viu |
|---|---|---|---|---|---|
| 1. Planta e proporções | 9,5 | 9,0 | 9,5 | 9,0 | `r3-final-1`, `r3-final-9`, `juri3-2`, `juri3-8` e `public/arena/planta.js`. Bases nos cantos certos, rio na outra diagonal, 11 torres por lado (3×3 + 2), a rota do meio com cerca de dois terços do comprimento das de fora (≈198 contra ≈300 unidades): dá para jogar. TV e VT seguram em 9: o rio lê como canal reto de largura quase igual (desvio de 3,2 num mapa de 180), e a curva de 90° das rotas de fora acontece dentro do próprio rio, com a torre 1 deles colada na margem (`juri3-2`, `juri3-8`). |
| 2. Leitura das rotas de longe | 8,5 | 9,0 | 8,5 | 8,5 | `juri3-9` (¼): as três rotas, o rio, as duas pontes e as duas covas leem; **as torres somem** (as nossas, verde sobre verde, viram nada; as deles, um pixel vermelho) e **as duas passagens de pedra somem**. `r3-final-14` e `r3-final-1`: do lado deles, as trilhas da selva têm a mesma cor e quase a mesma largura das rotas, e a rota só se distingue por ser reta. `r3-final-7` (noite): as torres dos dois lados desaparecem. |
| 3. Dois lados, duas paletas | 9,0 | 9,0 | 9,0 | 9,5 | `r3-final-1`: num relance, verde e ouro contra cinza, roxo e brasa. `juri3-10` (cinza): ainda se separa, mais pela textura que pelo valor; a areia das rotas tem o mesmo cinza dos dois lados. Na margem, a mata troca de uma vez (`r3-final-2`, `juri3-8`): o chão é gradual, a vegetação não. |
| 4. Terreno e chão | 8,5 | 8,5 | 9,0 | 9,0 | `juri3-3`: a areia da rota tem blocos quadrados de pixel visíveis de perto. `r3-final-4`: emenda reta onde a rampa de pedra vira terra (lado direito, perto de x 1190), e a praça da base é um plano grande de ladrilho igual, com caixotes soltos. `r3-final-14`, terço direito: a moldura deles lê como mapa de curvas de nível cinza, chapado. Os degraus da selva e as rampas das bases se entendem (`r3-final-6`, `juri3-7`). |
| 5. Rio, travessias e covas | 9,0 | 8,5 | 9,0 | 8,5 | `r3-final-2`, `r3-final-3`, `juri3-2`, `juri3-8`: água que corre, espuma na margem, pedras, vitórias-régias, vaus claros e pontes de madeira bem apoiadas; as duas covas são lugares que se reconhecem. Mas são 7 travessias e não 6 (seção "Travessias", abaixo), e na foto do mapa inteiro só 5 se contam: as pedras são uma linha pontilhada que some (`r3-final-1`, `juri3-9`). Canal reto de largura quase uniforme. |
| 6. Selva | 8,5 | 8,5 | 9,0 | 8,5 | `r3-final-6`: a nossa é densa, de várias espécies, com acampamentos de cara própria (tendas, fogueira, cerca). `r3-final-3`, `r3-final-12`, `r3-final-5`: a deles é areia aberta com ilhas de mata; as árvores não fazem parede, as trilhas são largas como rotas e a planta da selva deles vira labirinto de manchas. |
| 7. Construções e escala | 8,5 | 9,0 | 9,0 | 8,5 | `juri3-7` e `r3-final-4`: o quartel é um castelinho de telhado verde e se confunde com o Núcleo; caixotes, barris e varas soltos pela praça sem composição; o cristal do Núcleo fica longe do castelo e, de dia, de perto, é um losango pálido e borrado. `r3-final-11` e `juri3-8`: a nossa cova usa a cripta de telhado laranja do lado assombrado. `juri3-13`: com 5 torres deles caídas, nada se vê no mapa inteiro (só o placar muda). Nada flutua nem afunda (`juri3-3`: a torre assenta na base). |
| 8. Luz, sombra, dia e noite | 9,0 | 9,0 | 8,5 | 9,0 | `r3-final-1`, `juri3-1`: sombra macia de dia. `r3-final-7`, `juri3-6`: noite legível e bonita, fogueiras e lampiões com poça de luz. `r3-final-10`, `juri3-5`: fim de tarde dourado e claro. O que derruba: `r3-final-5`, `juri3-2` e `juri3-4` mostram faixas largas de sombra escura atravessando as rotas e trilhas deles, de dia e sob a lua (a sombra esconde, não dá volume); sem contraluz nas copas; a brasa da moldura deles não aparece à noite (`juri3-4`, borda direita); a fonte nossa à noite é uma mancha ciano forte (`r3-final-7`). |
| 9. Vida e detalhe | 9,0 | 9,0 | 9,0 | 9,0 | `r3-final-1`: placas de contagem leem no mapa inteiro, choque no vau do meio (`r3-final-2`), heróis com barra de vida (`r3-final-4`, `juri3-8`), túmulos, arcos e covas acesas do lado deles (`r3-final-12`). Falta: a torre caída não se lê de longe (`juri3-13`); a moldura verde do canto de cima à esquerda é tapete liso (`r3-final-1`). Pássaros e vaga-lumes não aparecem em nenhuma foto parada: não foram vistos. |
| 10. Câmera e minimapa | 9,0 | 9,0 | 9,0 | 9,0 | `juri3-11` e `juri3-12`: o clique no minimapa leva ao lugar certo, nos dois tamanhos. Nenhuma foto mostra o fim do mundo. `r3-final-9`: o losango em pé funciona, mas corta as curvas das rotas de fora, e com elas dois dos três vaus; o minimapa fica reto enquanto a vista está girada 45°. A suavidade de arrastar e aproximar não se prova com foto parada: fica para o dono (abaixo). |
| 11. Orçamento e limpeza | 9,0 | 9,0 | 9,0 | 9,0 | Console limpo nas 13 fotos do júri. O pesado é claramente diferente (`r3-final-8`: mais mata, fumaça). Mas `juri3-5` (`-40,40,3`, 17h36) chega a 576 mil triângulos e 337 chamadas: 96% do teto de 600 mil, não "com folga". O pré-voto dizia máximo de 538 mil. |
| 12. Originalidade | 9,5 | 9,5 | 9,5 | 9,5 | Todas as fotos: peças genéricas de licença livre, planta feita por espelho na diagonal, nomes nossos, placas de contagem nossas. As convenções (bases nos cantos, rio na diagonal, uma cova em cada metade) são do gênero, não o desenho de um mapa específico. Nada lembra nome, símbolo ou criatura de jogo existente. |

## Nota de cada olho

Média dos doze critérios, arredondada para baixo em meio ponto; se algum critério ficou abaixo de 9, vale o desse critério.

| Olho | Papel | Média | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|---|---|
| 1 | Diretor de arte de cenário (preside) | 8,92 → 8,5 | **8,5** | `r3-final-1`: os dois lados se distinguem num relance | quartel igual ao Núcleo e praça chapada (`juri3-7`, `r3-final-4`); a selva deles não é parede |
| 2 | Artista de terreno e vegetação | 8,92 → 8,5 | **8,5** | `r3-final-6`: a nossa selva, com degraus e acampamentos | a selva deles em ilhas sobre areia aberta (`r3-final-12`); blocos de pixel na areia (`juri3-3`) |
| 3 | Artista de luz | 9,0 | **8,5** (trava) | `r3-final-7` e `juri3-6`: noite legível | faixas de sombra escura sobre as rotas deles (`r3-final-5`, `juri3-2`, `juri3-4`) |
| 4 | Jogador veterano do gênero | 8,88 → 8,5 | **8,5** | a planta é jogável e as rotas do nosso lado leem a ¼ | torres e pedras somem a ¼ (`juri3-9`); trilhas deles da largura das rotas (`r3-final-14`) |

## Resultado

- **Mediana:** 8,5 (as duas do meio são 8,5 e 8,5).
- **Menor voto:** 8,5.
- **Reprovado.** Passa com 9,5 ou mais e nenhum voto abaixo de 9. Sem a trava, as médias ficariam entre 8,9 e 9,0, perto da conta do próprio pré-voto (9,0): o que separa o mapa de 9,5 não é o conjunto, são defeitos visíveis em seis critérios.

## Travessias

Contadas na planta (`public/arena/planta.js`, linhas 105 a 108) e nas fotos:

- **3 vaus**, um por rota, onde cada rota cruza o rio. Nas rotas de fora, o vau fica na própria curva de 90° (`juri3-2`, `juri3-8`).
- **2 pontes** de madeira na selva (`d = -82` e `d = 82`), uma perto de cada rota de fora.
- **2 passagens de pedra** (`d = -24` e `d = 24`), uma de cada lado do vau do meio.
- **Total: 7.** Por área de rota: cima 2 (vau e ponte), meio 3 (vau e duas pedras), baixo 2 (vau e ponte).

O que vale, para o veterano: o que conta no gênero é que cada rota tenha o seu vau e que existam passagens de selva para a rotação, e a distribuição 2, 3 e 2 faz isso, com o meio como lugar de mais giro, como o gênero ensina. Forçar 6 quebraria o espelho de cima para baixo (as duas pedras são o par espelhado uma da outra) ou deixaria o meio com uma só. **Recomendação do júri à direção:** mudar o aceite de `AR-MAPA-003` para "sete travessias: um vau por rota, duas pontes e duas passagens de pedra", porque a DIREÇÃO é lei e só a direção (ou o dono) muda o texto. O que pesa na nota não é o número, é a leitura: **na foto do mapa inteiro se contam 5, não 7**, porque as duas passagens de pedra somem.

## Se reprovou: as correções que mais sobem a nota

Em ordem de ganho. Há 13 notas de critério abaixo de 9 (critério 2: três; 4: duas; 5: duas; 6: três; 7: duas; 8: uma). As três primeiras correções atacam nove delas.

1. **A selva e as trilhas do lado deles (critérios 6, 2 e 3; tira 3 votos 8,5 no 6 e ajuda o 2).** Adensar os blocos internos até a copa cobrir quase todo o bloco no mapa inteiro, deixando areia só nas trilhas e nas clareiras dos acampamentos. Afinar as trilhas deles para no máximo metade da largura da rota (hoje ficam perto de 7,5) e dar a elas um chão mais escuro (cinza de cinzas), para a rota ser sempre a faixa mais clara do lado deles. Na margem do rio, uma faixa de árvores meio-vivas dos dois lados. **Como o júri confere:** `r3-final-1` e `r3-final-14` com as mesmas câmeras; na redução a ¼, a rota deles tem que se separar da trilha sem ajuda da reta; em `r3-final-12`, a mata tem que fechar o bloco.
2. **Torres e construções que se leem (critérios 7 e 2; tira os dois 8,5 do 7 e, com a correção 1, os três do 2).** (a) Um disco de contato na cor do time sob cada torre e um topo que leia a ¼ e à noite (uma chama ou cristal pequeno na cor do time, brilho com significado). (b) O quartel com silhueta própria, baixa e comprida, com portão virado para a rota, e não um castelinho de telhado igual ao do Núcleo. (c) O cristal assentado no alto do castelo, com o anel em volta do topo, sem o borrão pálido de dia. (d) Caixotes e barris agrupados junto aos quartéis e às muralhas, não espalhados pela praça. (e) A ruína da torre caída legível no mapa inteiro (mancha queimada escura e entulho maiores). (f) A nossa cova sem a cripta de telhado laranja. **Como o júri confere:** `juri3-9` refeita (contar as 22 torres a ¼), `r3-final-7` (contar as torres à noite), `juri3-7`, e `juri3-13` com `--adiantar=600` (ver as 5 ruínas no mapa inteiro).
3. **As sombras sobre as rotas deles (critério 8, e ajuda o 2).** As faixas largas e escuras que atravessam as rotas e trilhas deles, de dia e sob a lua, têm que sair: ou a silhueta de longe para de lançar sombra no chão jogável, ou a sombra sobre rota e trilha tem um limite de escuridão. Junto: contraluz quente nas copas no fim de tarde, brasa da moldura visível à noite e a fonte nossa à noite sem a mancha ciano estourada. **Como o júri confere:** `r3-final-5`, `juri3-2` e `juri3-4` com as mesmas câmeras e horas: nenhuma rota pode ficar coberta por uma faixa escura contínua; `juri3-5` às 17h36 com borda dourada nas copas.
4. **Rio e travessias (critério 5).** As duas passagens de pedra com pedras maiores, mais claras e com espuma, que se contem a ¼; mais sinuosidade e variação de largura no rio (bancos de areia, uma prainha), para não ler como canal. **Como o júri confere:** contar 7 travessias em `r3-final-1` e em `juri3-9`.
5. **Chão (critério 4).** Tirar os blocos quadrados de pixel da areia (`juri3-3`), apagar a emenda reta da rampa (`r3-final-4`), quebrar a praça das bases com desenho de piso, canteiros ou degraus, e trocar as curvas de nível da moldura deles por escarpas de verdade. **Como o júri confere:** as mesmas três câmeras.
6. **Celular em pé (critério 10).** O losango tem que mostrar os três vaus, ou o minimapa tem que girar junto com a vista. **Como o júri confere:** `r3-final-9` e `juri3-6`.
7. **Folga do orçamento (critério 11).** A vista `-40,40,3` às 17h36 deve voltar para perto de 540 mil triângulos. **Como o júri confere:** `juri3-5` com `--contar`.

## Votos cruzados

| Júri chamado | Itens | Resultado | Onde está o voto |
|---|---|---|---|
| desempenho | `AR-MAPA-024`, `AR-MAPA-025` | não chamado nesta rodada | — |
| partida | `AR-MAPA-007` | não chamado nesta rodada | — |
| unidades | `AR-MAPA-011` | não chamado nesta rodada | — |
| interface | `AR-MAPA-021` | não chamado nesta rodada | — |

## Para o dono conferir (prova humana)

| Item | O que falta ver ou testar | A prova de máquina que ficou no lugar |
|---|---|---|
| Câmera (critério 10) | arrastar, aproximar e a pinça com o dedo num celular de verdade: se são suaves e sem tranco | o código de `public/arena/camera.js` limita o alvo; `juri3-11` e `juri3-12` provam o clique no minimapa |
| Celular em pé | o losango num aparelho de verdade, na mão, e se o minimapa reto confunde | `r3-final-9`, `r3-final-13`, `juri3-6` (emulação 390×844) |
| Leitura do veterano | a leitura final do dono, com as quase 12 mil horas | este voto de agente |
| Vida em movimento | pássaros, vaga-lumes, vento e fumaça em movimento | nenhuma foto parada mostra pássaros ou vaga-lumes; precisa de quadros de gravação |

## Para o roadmap

- Itens que passam a "feito": nenhum.
- Itens que seguem "em obra": `AR-MAPA-001` a `AR-MAPA-027`.
- Decisão para a direção: o aceite de `AR-MAPA-003` (sete travessias; ver "Travessias").
- Pedidos a outras equipes: nenhum.
