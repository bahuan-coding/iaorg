# Voto: `mapa`, rodada 7 (pré-voto)

- **Data e hora:** 01/12/2026, de 11h20 a 12h15 (conferidas com `date`).
- **Quem votou:** quem construiu (pré-voto). Os quatro papéis de `equipes/mapa.md`. O júri não votou.
- **O que foi julgado:** `AR-MAPA-001` a `AR-MAPA-027` e os itens da medida (`AR-MAPA-044` a `AR-MAPA-047`), na pasta de trabalho de 01/12/2026, 12h15, sobre o commit `48bed26`. Nada foi gravado no git.
- **Régua usada:** `docs/arena/equipes/mapa-voto.md`, seção "Régua do voto". Medida de máquina: `scripts/medir-quadro.py`.
- **Pedido desta rodada:** `docs/arena/equipes/mapa-rodada-7.md`, os seis itens: detalhe fino de perto, escuros que não fecham, acentos de luz, profundidade e foco, as três correções da rodada 6 e orçamento.
- **Fotos:** todas em `/hd/home/obra/iaorg-apoio/fotos/arena/r7/`.
  - `r7-0-*` é o "antes": as 24 vistas, com o código da rodada 6. `r7-0-saida.txt` vale até a `f9`; de `f10` em diante vale `r7-0-saida-b.txt` (essas vistas foram refeitas porque a primeira tirada pegou uma edição no meio).
  - `r7-1-*` e `r7-2-*` (as 24 vistas) e `t1` a `t22` são as rodadas intermediárias de foto e crítica.
  - `r7-3-*` é o "depois": as 24 vistas, com as mesmas câmeras e horas, mais `f15`, `f1g`, `f1q` e `f5g`.
  - `r7-cmp-*` são as montagens antes e depois (`r7-0` contra `r7-3`), recortadas da mesma câmera e da mesma hora. As `r7-cmp-9-*` são as vistas que estavam em 9,5 (`f1`, `f1q`, `f2`, `f4`, `j2`, `j7`, `j8`), mais `f1g` e `f5g`.
  - Medidas de máquina: `r7-0-medidas-maquina.txt`, `r7-1-medidas-maquina.txt`, `r7-2-medidas-maquina.txt` e `r7-3-medidas-maquina.txt`. Chamadas e triângulos: `r7-*-saida.txt`.
- **Como foram tiradas:** `node scripts/foto-arena.mjs --gpu --placa=nvidia --adiantar=75`, contra o servidor da porta 4173. `f1g` e `f5g` saem com `convert -colorspace Gray`; `f1q` sai com `-resize 25%` e é ampliada 3 vezes sem filtro.

**Pela conta de `equipes/LEIA.md`, seção 7, este pré-voto dá 9,0 e não passa.** O jogador veterano dá 9,5. O diretor de arte, o artista de terreno e o artista de luz dão 9,0. O que segura são três critérios: a luz (8), porque a `f5` não chegou ao contraste pedido e o nosso lado perdeu um pouco de contraste de perto; a moldura (4), porque a quina pela altura entrou no código e a foto não mudou; e as passagens a ¼ (2), que estão iguais às da rodada 6.

## Medidas de máquina: antes, depois e alvo

Antes = `r7-0`; depois = `r7-3`. Os números de "brilho" incluem o relógio e os números da barra (cerca de 0,02% do quadro, em todas as vistas).

| Item | Medida | Vista | Antes | Depois | Alvo | Fechou? |
|---|---|---|---|---|---|---|
| 1. Detalhe fino | densidade de borda | `f2` | 0,153 | 0,185 | 0,22 ou mais | **não** |
| 1. Detalhe fino | densidade de borda | `j5` | 0,228 | 0,236 | 0,22 ou mais | sim |
| 1. Detalhe fino | retenção a ¼ (leitura de longe) | `f1q` | 0,903 | 0,905 | não cair | sim |
| 2. Escuros | pixels abaixo de 0,08 | `f1` | 7,07% | 1,83% | até 2% | sim |
| 2. Escuros | pixels abaixo de 0,08 | `f5` | 5,01% | 1,32% | até 2% | sim |
| 2. Escuros | contraste RMS | `f5` | 0,138 | 0,147 | 0,16 ou mais | **não** |
| 2. Escuros (fora do pedido) | pixels abaixo de 0,08 | `j1`, `f10`, `f9`, `f13` | 8,45%, 10,77%, 7,29%, 8,68% | 3,73%, 2,89%, 2,59%, 3,33% | até 2% de dia | **não** |
| 3. Acentos de luz | pixels acima de 0,92 | `f4`, `j7`, `j5` | 0,03%, 0,03%, 0,05% | 0,12%, 0,18%, 0,10% | 0,1% a 0,5% | sim |
| 3. Acentos de luz | pixels acima de 0,92 | `f1`, `f5` | 0,03%, 0,02% | 0,05%, 0,03% | 0,1% a 0,5% | **não** |
| 4. Foco | desvio entre células | `f11` | 0,059 | 0,061 | 0,09 ou mais | **não** |
| 4. Foco | desvio entre células | `j5` | 0,071 | 0,071 | 0,09 ou mais | **não** |
| 6. Orçamento | triângulos, máximo do modo leve | `j5` | 532 mil | 533 mil | até 552 mil (8% de folga) | sim (11,2% de folga) |
| 6. Orçamento | chamadas, máximo do modo leve | `f11` | 398 | 403 | até 552 | sim (32,8% de folga) |

Contraste RMS das vistas que estavam em 9,5 (o que não podia piorar): `f1` 0,187 → 0,180; `f2` 0,183 → 0,171; `f4` 0,218 → 0,208; `j2` 0,172 → 0,166; `j7` 0,222 → 0,214; `j8` 0,187 → 0,180. Caiu de 4% a 7%. Nas fotos (`r7-cmp-9-*`) o volume das copas e a leitura das rotas continuam; o que se perdeu é um pouco de fundo escuro, trocado por detalhe. É a conta que pesa no critério 8.

## Pedido → o que mudei → foto

| # | Pedido | O que mudei (arquivo) | Antes → depois |
|---|---|---|---|
| 1 | Chão com detalhe fino de perto (`AR-MAPA-044`) | No sombreador do chão, só onde o pixel do chão mede menos de 0,2 unidade (some sozinho no mapa inteiro): sulcos de roda, rachas de terra seca, pegadas aos pares, seixos com sombra, cascalho, folhas em montes e raízes na beira da mata, cinza e ossos do lado deles, marolas e gravetos na areia, líquen nas lajes, estrias na rocha (`terreno.js`). Tufos de folha com borda firme nas copas da orla (`lod.js`). Marolas e cáusticas no raso (`agua.js`). Sem textura baixada | `r7-cmp-1-chao-f2.png`, `r7-cmp-1-chao-f2-rota-nossa.png`, `r7-cmp-1-chao-f2-rota-deles.png`, `r7-cmp-1-chao-j5.png` |
| 2 | Escuros que não fecham (`AR-MAPA-046`) | Preenchimento de céu e rebote na vegetação, mais na face à sombra e na face de cima, forte do lado deles e na moldura, fraco do nosso (`lod.js`, `luz.js`). Troncos deles de madeira morta clara (`floresta.js`). Rota e lajes deles meio tom acima (`terreno.js`). Patamar e paredão da escarpa deles um tom acima (`moldura.js`) | `r7-cmp-2-escuros-f1.png`, `r7-cmp-2-escuros-f5.png`, `r7-cmp-2-mata-deles-f12.png` |
| 3 | Acentos de luz (`AR-MAPA-045`) | Miolo quente quase branco em cada fogo e farol, de dia e de noite; poça de luz quente dos fogos também de dia (`luz.js`, `main.js`). Língua de chama clara na fogueira; estrela na ponta do cristal; runas do Núcleo com miolo claro; runas das covas mais vivas (`construcoes.js`) | `r7-cmp-3-nucleo-f4.png`, `r7-cmp-3-fogueira-j5.png`, `r7-cmp-3-base-deles-f5.png` |
| 4 | Profundidade e foco (`AR-MAPA-047`) | Miolo da mata e água funda calmos (o detalhe fino é da orla e do raso). Um véu de névoa nos cantos foi tentado e tirado: não mudou a medida e tirou contraste (`t17` contra `t19`) | ficha `2026-12-01-mapa-r7-foco.md` |
| 5a | Quina da escarpa pela altura | Faixa clara pela fração do degrau de 19, só no íngreme, mais 30% da quina antiga; rocha nossa com veio escuro e claro (`moldura.js`) | `r7-cmp-5-moldura-direita.png`, `r7-cmp-5-moldura-esquerda.png`, `r7-cmp-5-celular.png` |
| 5b | Baixio largo só debaixo das pedras | Baixio de espuma de 7 para 9 só debaixo das pedras; fileira do meio com o topo seco mais claro (`terreno.js`, `construcoes.js`) | `r7-cmp-5-passagens-quarto.png` |
| 5c | Contorno no anel e halo quente | Aro de bronze escuro por trás do aro aceso, só do nosso lado; halo nosso mais quente e mais forte de dia (`construcoes.js`) | `r7-cmp-5-cristal-quarto.png`, `r7-cmp-3-nucleo-f4.png` |
| 6 | Orçamento | O detalhe fino é sombreador, sem triângulo a mais; a chama da fogueira e o contorno do aro somam 4 chamadas e cerca de 1 mil triângulos | `r7-3-saida.txt` (`j5-contar`: 532 mil) |

## Pré-voto pela régua do júri

| # | Critério | DA | TV | LZ | VT | Foto que prova | O que falta |
|---|---|---|---|---|---|---|---|
| 1 | Planta e proporções | 9,5 | 9,5 | 9,5 | 9,5 | `r7-cmp-9-j2-canto-cima.png`, `r7-cmp-9-j8-canto-baixo.png` (planta igual) | — |
| 2 | Leitura das rotas de longe | 9,5 | 9,0 | 9,5 | 9,5 | `r7-cmp-9-f1q-mapa-quarto-ampliado.png`, `r7-cmp-5-passagens-quarto.png` | A ¼ as passagens de pedra estão iguais às da rodada 6: o baixio mais largo não aparece na foto |
| 3 | Dois lados, duas paletas | 9,5 | 9,5 | 9,5 | 9,5 | `r7-cmp-9-f1g-mapa-cinza.png`, `r7-cmp-9-f5g-base-deles-cinza.png` | Em cinza, a mata deles agora é mais clara que a nossa (antes era igual ou mais escura). Os lados seguem distintos, pela textura e pela cor |
| 4 | Terreno e chão | 9,0 | 9,5 | 9,5 | 9,5 | `r7-cmp-1-chao-f2-rota-nossa.png`, `r7-cmp-5-moldura-direita.png` | De perto o chão ganhou desenho. A quina da escarpa pela altura não aparece na foto: os dentes da grade de 6 continuam |
| 5 | Rio, travessias e covas | 9,5 | 9,5 | 9,5 | 9,5 | `r7-cmp-1-chao-f2.png` (marolas, cáusticas) | — |
| 6 | Selva | 9,5 | 9,5 | 9,5 | 9,5 | `r7-cmp-2-mata-deles-f12.png`, `r7-cmp-1-chao-j5.png` | — |
| 7 | Construções e escala | 9,5 | 9,5 | 9,5 | 9,5 | `r7-cmp-3-nucleo-f4.png`, `r7-cmp-5-cristal-quarto.png` | — |
| 8 | Luz, sombra, dia e noite | 9,5 | 9,5 | 9,0 | 9,5 | `r7-cmp-2-escuros-f5.png`, `r7-cmp-3-fogueira-j5.png`, `r7-cmp-9-j7-quartel-cima.png` | `f5` em 0,147 de contraste (alvo 0,16); contraste do nosso lado de perto caiu de 4% a 7%; brilho no mapa inteiro em 0,05% (alvo 0,1%); de manhã (`j1`) ainda 3,7% de preto |
| 9 | Vida e detalhe | 9,5 | 9,5 | 9,5 | 9,5 | `r7-cmp-1-chao-j5.png` | Foco: o detalhe ainda é espalhado por igual (desvio 0,061 e 0,071) |
| 10 | Câmera e minimapa | 9,5 | 9,5 | 9,5 | 9,5 | `r7-3-j11-minimapa-clique.png`, `r7-3-j12-minimapa-clique-celular.png` | Não mudou nesta rodada |
| 11 | Orçamento e limpeza | 9,5 | 9,5 | 9,5 | 9,5 | `r7-3-saida.txt` | — |
| 12 | Originalidade | 9,5 | 9,5 | 9,5 | 9,5 | todas | — |

## Nota de cada papel

| Papel | Média | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|---|
| Diretor de arte de cenário | 9,46 | **9,0** | `r7-cmp-2-escuros-f5.png`: a mata deles deixou de ser mancha e continua fria | a quina da escarpa, que não mudou na foto (`r7-cmp-5-moldura-direita.png`) |
| Artista de terreno e vegetação | 9,46 | **9,0** | `r7-cmp-1-chao-f2-rota-nossa.png`: sulcos, rachas, pegadas e seixos de perto, nada disso no mapa inteiro | as passagens a ¼ iguais às da rodada 6 |
| Artista de luz | 9,46 | **9,0** | `r7-cmp-3-fogueira-j5.png`: fogo com miolo claro e poça quente de dia | `f5` abaixo de 0,16 e o contraste do nosso lado de perto um pouco menor |
| Jogador veterano | 9,50 | **9,5** | `r7-cmp-1-chao-j5.png`: a rota de perto tem marca de uso, a mata da orla tem folha | nenhum abaixo de 9,5 |

## Resultado

- **Mediana:** 9,0 (as duas do meio são 9,0 e 9,0). **Menor voto:** 9,0. **Não passa** (precisa de mediana 9,5).
- Nenhum critério ficou abaixo de 9. Dos 48 votos de critério, 45 estão em 9,5. Os três 9,0 estão em três critérios: a moldura (4: DA), a leitura a ¼ (2: TV) e a luz (8: LZ).
- Conta honesta: dos seis itens, fecharam no alvo o 6 (orçamento), o 2 nos escuros da `f1` e da `f5`, o 1 na `j5` e o 3 na `f4`, na `j7` e na `j5`. Ficaram abaixo do alvo: a borda da `f2`, o contraste da `f5`, o brilho no mapa inteiro e o foco inteiro. Das três correções da rodada 6, só a do cristal aparece na foto.
- Em relação à rodada 6 (9,25), o pré-voto caiu meio ponto: o artista de luz passou de 9,5 a 9,0, pelo contraste do nosso lado de perto que esta rodada tirou.

## O que não ficou pronto

- **Item 1, `f2`:** 0,185 de borda, alvo 0,22. Água e areia ainda ocupam um terço do quadro com pouco desenho.
- **Item 2, contraste da `f5`:** 0,147, alvo 0,16. O preto de dia caiu; de manhã (`j1`, 3,7%) e no fim de tarde (`f10`, 2,9%) ainda passa de 2%.
- **Item 3, mapa inteiro:** 0,05% de pixels de brilho na `f1` e 0,03% na `f5`, alvo 0,1%. De perto fechou.
- **Item 4, foco:** não atingido (desvio 0,061 e 0,071, alvo 0,09). O véu de névoa foi tentado e tirado.
- **Item 5a, quina da escarpa:** está no código, mas a foto não mudou. **5b, passagens a ¼:** a foto não mudou.
- **Contraste das vistas em 9,5:** caiu de 4% a 7% (lista acima).
- **Movimento:** as marolas, as cáusticas e o pisca dos miolos só foram vistos em foto parada, não em vídeo.
- **Índice das fichas:** as cinco fichas novas não entraram no índice de `docs/arena/observacoes/LEIA.md`, que não é da equipe.

## O que eu espero que o júri ainda aponte

- A mata deles mais clara que a nossa em cinza (`r7-cmp-9-f1g-mapa-cinza.png`).
- As poças roxas das lanternas deles de dia, na beira das rotas (`r7-3-f5-base-adversaria.png`), que podem ler como mancha.
- Os gravetos escuros na areia molhada da `f2`, que de perto podem ler como pontos soltos.

## As três correções que mais sobem a nota

1. **Luz do nosso lado e contraste da `f5` (critério 8, tira o 9,0 do artista de luz):** preenchimento só nas faces à sombra, zerado do nosso lado dentro do mapa; a face acesa das copas deles um pouco mais clara; os miolos dos faróis acima do telhado da torre e um pouco maiores no mapa inteiro. Como conferir: contraste das vistas em 9,5 de volta ao da rodada 6, `f5` em 0,16 e `f1` com 0,1% de brilho.
2. **Quina da escarpa que se vê (critério 4, tira o 9,0 do diretor de arte):** a faixa pela altura mais larga (de 0,62 para 0,5 da fração do degrau) e a quina antiga pela curvatura tirada; conferir num recorte ampliado de `f1` e de `f9`, lado a lado com a rodada 6.
3. **Passagens a ¼ (critério 2, tira o 9,0 do artista de terreno):** o baixio debaixo das pedras mais raso (a água a 0,03 do leito em vez de 0,07), para a espuma ficar branca cheia a ¼. Como conferir: `r7-cmp-5-passagens-quarto.png` refeita.

## Para o dono conferir (prova humana)

| Item | O que falta ver ou testar | A prova de máquina que ficou no lugar |
|---|---|---|
| Detalhe fino de perto | se a troca do liso para o detalhe, ao aproximar, se nota na mão (é contínua, entre o zoom ~1,7 e ~2,8) | `r7-3-f11-zoom-medio.png` (meio caminho) e `r7-3-f2-rota-do-meio.png` (inteiro) |
| Marolas e cáusticas | se o movimento da água rasa agrada na tela de verdade | `r7-cmp-1-chao-f2.png` (foto parada) |
| Miolos de luz | se o pisca dos fogos de dia distrai | `r7-cmp-3-fogueira-j5.png` |

## Para o roadmap

- Itens que passam a "feito": nenhum (pré-voto).
- Itens que seguem "em obra": `AR-MAPA-001` a `AR-MAPA-027` e `AR-MAPA-044` a `AR-MAPA-047`.
- Pedidos a outras equipes: nenhum. À direção: as cinco fichas novas no índice de `docs/arena/observacoes/LEIA.md`.
- Fichas de observação: cinco, em `docs/arena/observacoes/mapa/`: `2026-12-01-mapa-r7-detalhe-fino.md`, `2026-12-01-mapa-r7-escuros.md`, `2026-12-01-mapa-r7-acentos-de-luz.md`, `2026-12-01-mapa-r7-foco.md` e `2026-12-01-mapa-r7-tres-correcoes.md`.
- Arquivos alterados: `public/arena/terreno.js`, `lod.js`, `luz.js`, `agua.js`, `floresta.js`, `construcoes.js`, `moldura.js` e `main.js`; mais as fichas e este voto. A cópia dos módulos de `public/arena/` de antes desta rodada está em `/hd/home/obra/iaorg-apoio/mapa-r7-antes/`.
