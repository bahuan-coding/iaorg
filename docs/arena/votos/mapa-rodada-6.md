# Voto: `mapa`, rodada 6 (pré-voto)

- **Data e hora:** 01/12/2026, de 09h58 a 10h32 (conferidas com `date`).
- **Quem votou:** quem construiu (pré-voto). Os quatro papéis de `equipes/mapa.md`. O júri não votou.
- **O que foi julgado:** `AR-MAPA-001` a `AR-MAPA-027`, na pasta de trabalho de 01/12/2026, 10h32, sobre o commit `503d775`. Nada foi gravado no git.
- **Régua usada:** `docs/arena/equipes/mapa-voto.md`, seção "Régua do voto".
- **Pedido desta rodada:** `docs/arena/equipes/mapa-rodada-6.md`, os seis itens: contraluz no ponto, Núcleos que mandam na cena, base deles legível de dia, escarpa na moldura dos dois lados, passagens de pedra e folga do orçamento. Junto: o telhado do quartel de arco.
- **O que o júri receberá:** só caminhos (os arquivos de `public/arena/`, as fotos de `r6/`, `r6-3-medidas.txt` e a régua).
- **Fotos:** todas em `/hd/home/obra/iaorg-apoio/fotos/arena/r6/`.
  - `r6-0-*` é o "antes": as vistas que os seis itens citam (`f1`, `f1g`, `f1q`, `f2`, `f4`, `f5`, `f5g`, `f10`, `f14`, `j4`, `j5`) e a vista nova da borda esquerda `f15` (`--cam=-95,0,2`), tiradas com o código da rodada 5, antes de qualquer mudança.
  - `r6-1-*` (as 24 vistas), `r6-2-*` (seis vistas) e `t1` a `t15` são as rodadas intermediárias de foto e crítica.
  - `r6-3-*` é o "depois": as 24 vistas da rodada 5, com as mesmas câmeras e horas, mais `f15`, `f1g`, `f1q` e `f5g`.
  - `r6-cmp-*` são as montagens antes e depois, recortadas da mesma câmera e da mesma hora. As `r6-cmp-9-r5-*` comparam `r5-3` com `r6-3` nas vistas que estavam em 9,5 (`f1`, `f2`, `f4`, `j2`, `j7`, `j8`).
  - As medidas estão em `r6-0-medidas.txt`, `r6-1-medidas.txt` e `r6-3-medidas.txt`.
- **Como foram tiradas:** `node scripts/foto-arena.mjs --gpu --placa=nvidia --adiantar=75`, contra o servidor da porta 4173. `f1g` e `f5g` saem da `f1` e da `f5` com `convert -colorspace Gray`; `f1q` sai com `-resize 25%` e é ampliada 3 vezes sem filtro.

**Pela conta de `equipes/LEIA.md`, seção 7, este pré-voto dá 9,25 e não passa.** O artista de luz e o jogador veterano dão 9,5. O diretor de arte e o artista de terreno dão 9,0: a média deles é 9,46 e 9,42, que arredondadas para baixo em meio ponto dão 9,0. Nenhum critério ficou abaixo de 9. O que segura são dois critérios: a moldura (4), que agora tem degrau, paredão e quina dos dois lados, mas com a quina serrilhada e o nosso lado macio demais de longe; e a leitura a ¼ das passagens de pedra (2), que se contam, mas com menos contraste que as pedras brancas da rodada 5.

## Pedido → o que mudei → foto

| # | Pedido | O que mudei (arquivo) | Antes → depois |
|---|---|---|---|
| 1 | Contraluz no ponto (critério 8) | Cada árvore lê, pela própria posição, um mapa de orla (distância à rota, à trilha, à clareira e à margem, montado pela floresta). Só as copas da orla ganham a borda acesa, agora laranja (`#ff7430`), com banho quase nulo. No miolo não há borda, e a folha volta ao verde das 14h, um pouco mais fundo (`uFrio`, aceso só com o sol baixo). Capim e samambaias não ganham borda (`lod.js`, `luz.js`, `floresta.js`) | `r6-cmp-1-contraluz-j5.png`, `r6-cmp-1-contraluz-f10.png` |
| 2 | Os Núcleos mandam na cena (critério 7) | Patamar próprio: embasamento octogonal de 2,2 com cornija clara e oito runas acesas, sobre os três degraus da praça. Do chão ao alto do castelo: 18,0, contra 9,6 a 10,4 de uma torre de rota (1,8 vez). Cristal de 7,6 de altura (antes 3,7), anel de runas de raio 3,6 com oito placas flutuando em volta, halo de 11 e um feixe de luz fraco que sobe dele: discretos de dia, acesos à noite. O cristal encolhe com a aproximação, como um marcador: inteiro a partir do zoom ~3, metade no zoom 5. Sem isso ele tapava o quartel na `j7` (`t13`). Runas e placas vão em instâncias (`construcoes.js`) | `r6-cmp-2-nucleo-nosso.png` (`f4`), `r6-cmp-2-nucleo-deles.png` (`f5`), `r6-cmp-2-nucleo-mapa.png` (`f1`), `r6-cmp-2-quarto.png` (`f1q`), `r6-cmp-2-j7.png` |
| 3 | A base deles se lê de dia (critérios 3, 7 e 8) | Piso das bases deles um degrau mais claro e mais frio (`#7a7b8e`/`#646678`, antes `#625a6c`/`#4d4757`). Quartéis deles: cumeeira e beirais em quina de brasa acesa; janelas, portas, águas-furtadas e lanternim com luz quente de dentro. Uma cor de vértice acima de 1 vira emissão no mesmo material, sem chamada a mais, e a emissão desce à noite, para não virar risco branco (`t5`). Sombra de contato firme no pé dos quartéis deles; patamar do Núcleo deles escuro sobre o piso claro (`terreno.js`, `construcoes.js`) | `r6-cmp-3-base-deles.png` (`f5`), `r6-cmp-3-base-deles-cinza.png` (`f5g`), `r6-cmp-3-mapa-cinza.png` (`f1g`), `r6-cmp-3-noite.png` (`j4`) |
| 4 | Escarpa na moldura, dos dois lados (critério 4) | Os dois lados sobem em degraus de 19, com paredão quase vertical (o degrau sobe nos últimos 14% do passo) e uma rampa de fundo que põe dois ou três degraus no quadro, até sair dele. A grade fina passou de 8 para 6 de passo. A curvatura de cada vértice dá a quina clara e larga no alto do paredão e o pé escuro. Nosso lado: serra com mata nos patamares, com copas em cúpula acesas do lado do sol. Lado deles: patamar de queimada mais escuro, mata seca mais cheia, fendas verticais no paredão e brasa no fundo delas. A névoa perto do mapa pesa menos (`moldura.js`) | `r6-cmp-4-moldura-direita.png`, `r6-cmp-4-moldura-esquerda.png` (recortes de `f1`), `r6-cmp-4-f14.png`, `r6-cmp-4-f15.png` (vista nova da borda esquerda), `r6-cmp-4-celular.png` |
| 5 | Passagens de pedra (critério 5) | Pedras um pouco menores e mais espaçadas (passo 2,1 em vez de 1,75), com água nos vãos. O material pinta pedra cinza molhada: escura na linha d'água, topo seco mais claro, musgo do nosso lado e fuligem do lado deles. A jusante, riscos de espuma que nascem nas pedras e se desfazem correnteza abaixo (`agua.js`). O baixio de espuma alargou de 6 para 7 (`construcoes.js`, `agua.js`, `terreno.js`) | `r6-cmp-5-passagens.png` (`f2`), `r6-cmp-5-quarto.png` (`f1q`, recorte ×4) |
| 6 | Folga do orçamento (critério 11) | A moldura foi cortada em pedaços (faixas em ±132, ±222 e no eixo), e a câmera só desenha os que vê. Na `j5`, a moldura caiu de 27 mil para 0. Runas e placas do Núcleo em instâncias (`moldura.js`, `construcoes.js`) | `r6-3-medidas.txt`, linha `j5-contar`: 532 mil (antes 550 mil) |
| + | Telhado do quartel de arco | Duas águas-furtadas com janela, verga e telhadinho de duas águas na água de trás, como no quartel de espada (`construcoes.js`). Custo: `arqueiros-nos` continua em 6 mil na `j5` | `r6-3-j7-quartel-cima.png` |

## Medidas (modo leve, RTX 3050 pelo ANGLE, sem tela; `--adiantar=75` salvo `j13`)

| Vista | Câmera e hora | Rodada 5 (`r6-0` ou `r5-3`) | Rodada 6 (`r6-3`) |
|---|---|---|---|
| f1 mapa inteiro | 14h | 277 / 474 mil | 292 / 464 mil |
| f2 rota do meio | `0,0,4.2` | 279 / 408 mil | 287 / 388 mil |
| f4 nossa base | `-62,62,2.6` | 303 / 463 mil | 308 / 445 mil |
| f5 base deles | `62,-62,2.6` | 341 / 484 mil | 348 / 469 mil |
| f10 fim de tarde | 17h36 | 277 / 474 mil | 293 / 464 mil |
| f11 zoom médio | `0,0,1.9` | 386 / 507 mil (`r5-3`) | **398** / 486 mil |
| f14 moldura deles | `35,-38,1.9` | 383 / 458 mil | 391 / 443 mil |
| j4 noite deles | `60,-60,2.6`, 22h | 340 / 484 mil | 347 / 468 mil |
| **j5 fim de tarde de perto** | `-40,40,3`, 17h36 | 366 / **550 mil** | 373 / **532 mil** |
| j7 quartel de cima | `-72,52,5` | 225 / 431 mil (`r5-3`) | 221 / 404 mil |
| f8 pesado | mapa inteiro | 510 / 1,82 milhão (`r5-3`) | 533 / 1,82 milhão |

- **Máximo do modo leve nas 25 vistas finais:** 532 mil triângulos (11% de folga, na `j5`) e 398 chamadas (34% de folga, na `f11`).
- **`--contar` na `j5`:** total 532 mil. A moldura saiu da conta (era 27 mil na rodada intermediária, com a grade fina, e 20 mil na rodada 5). O resto ficou igual: unidades 70 mil, terreno 51 mil, quartéis 7 + 6 mil.
- **Chamadas:** de 15 a 16 a mais no mapa inteiro (pedaços da moldura, patamar, cornija, anel, feixe e sombra de contato). O teto continua longe.
- **Console:** sem erros nem avisos nas 25 vistas finais (`r6-3-medidas.txt`) e em todas as intermediárias.

## Pré-voto pela régua do júri

| # | Critério | DA | TV | LZ | VT | Foto que prova | O que falta |
|---|---|---|---|---|---|---|---|
| 1 | Planta e proporções | 9,5 | 9,5 | 9,5 | 9,5 | `r6-cmp-9-r5-j2-canto-cima.png`, `r6-cmp-9-r5-j8-canto-baixo.png` (iguais à rodada 5) | — |
| 2 | Leitura das rotas de longe | 9,5 | 9,0 | 9,5 | 9,5 | `r6-cmp-2-quarto.png`, `r6-cmp-5-quarto.png` | A ¼, as passagens de pedra se contam (faixa cinza clara com espuma a jusante), mas com menos contraste que as pedras brancas da rodada 5. Os Núcleos e a base deles leem melhor. |
| 3 | Dois lados, duas paletas | 9,5 | 9,5 | 9,5 | 9,5 | `r6-cmp-3-mapa-cinza.png`, `r6-cmp-3-base-deles-cinza.png` | — |
| 4 | Terreno e chão | 9,0 | 9,0 | 9,5 | 9,5 | `r6-cmp-4-moldura-direita.png`, `r6-cmp-4-moldura-esquerda.png` | Degrau, paredão e quina existem dos dois lados e saem do quadro, mas a quina serrilha nos paredões diagonais (grade de 6), e o nosso lado, de longe, fica macio, quase borrado. No celular em pé a quina nossa lê um pouco como neve (`r6-cmp-4-celular.png`). |
| 5 | Rio, travessias e covas | 9,5 | 9,5 | 9,5 | 9,5 | `r6-cmp-5-passagens.png`, `r6-3-f3-rio-e-cova.png` | — |
| 6 | Selva | 9,5 | 9,5 | 9,5 | 9,5 | `r6-3-f6-selva.png`, `r6-3-f12-selva-deles.png` | — |
| 7 | Construções e escala | 9,5 | 9,5 | 9,5 | 9,5 | `r6-cmp-2-nucleo-mapa.png`, `r6-cmp-2-nucleo-deles.png`, `r6-cmp-3-base-deles.png`, `r6-cmp-2-j7.png` | O corpo do Núcleo ficou com 1,8 torre (o pedido dizia cerca de 1,6). Torres e castelo deles, que vêm do atlas, não ganharam a quina de brasa. |
| 8 | Luz, sombra, dia e noite | 9,5 | 9,5 | 9,5 | 9,5 | `r6-cmp-1-contraluz-f10.png`, `r6-cmp-1-contraluz-j5.png`, `r6-cmp-3-noite.png` | — |
| 9 | Vida e detalhe | 9,5 | 9,5 | 9,5 | 9,5 | `r6-3-f11-zoom-medio.png`, `r6-3-j13-partida-avancada.png` | Movimento só em vídeo (não refeito nesta rodada: nada da vida mudou). |
| 10 | Câmera e minimapa | 9,5 | 9,5 | 9,5 | 9,5 | `r6-3-j11-minimapa-clique.png`, `r6-3-j12-minimapa-clique-celular.png` | Não mudou nesta rodada. |
| 11 | Orçamento e limpeza | 9,5 | 9,5 | 9,5 | 9,5 | `r6-3-medidas.txt` (`j5-contar`: 532 mil) | — |
| 12 | Originalidade | 9,5 | 9,5 | 9,5 | 9,5 | todas | — |

## Nota de cada papel

| Papel | Média | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|---|
| Diretor de arte de cenário | 9,46 | **9,0** | `r6-cmp-2-nucleo-mapa.png`: no mapa inteiro, o Núcleo é a maior silhueta de cada base, e o cristal se vê | a moldura nossa, de longe, macia e quase borrada (`r6-cmp-4-moldura-esquerda.png`) |
| Artista de terreno e vegetação | 9,42 | **9,0** | `r6-cmp-5-passagens.png`: pedra molhada, água nos vãos, espuma a jusante | a quina serrilhada da escarpa e as passagens a ¼ menos nítidas |
| Artista de luz | 9,50 | **9,5** | `r6-cmp-1-contraluz-f10.png`: miolo verde, orla acesa em laranja, nada de outono | — (a quina de brasa deles passou do risco branco à noite para brasa: `r6-cmp-3-noite.png`) |
| Jogador veterano | 9,50 | **9,5** | `r6-cmp-3-mapa-cinza.png`: a base deles se lê de dia, até em cinza | a ¼, as passagens são o que menos salta |

## Resultado

- **Mediana:** 9,25 (as duas do meio são 9,0 e 9,5). **Menor voto:** 9,0. **Não passa** (precisa de mediana 9,5).
- Nenhum critério ficou abaixo de 9. Dos 48 votos de critério, 45 estão em 9,5. Os três 9,0 estão em dois critérios: a moldura (4: DA e TV) e a leitura a ¼ (2: TV).
- Conta honesta: os seis itens têm foto. Os itens 1, 2, 3 e 6 fecharam no que o pedido descreve. O 4 e o 5 fecharam no que se pediu de perto, mas cada um deixou um resto de longe: a quina serrilhada e o borrado da moldura nossa (4), e o contraste das passagens a ¼ (5, que pesa no critério 2).

## O que não ficou pronto

- **Moldura (critério 4):** a quina segue os vértices da grade de 6 e serrilha nos paredões diagonais. O nosso lado, de longe, fica macio demais. No celular em pé, a quina nossa lê um pouco como neve.
- **Passagens a ¼ (critério 2):** contam-se, mas a pedra cinza lê menos que a branca. A espuma a jusante é o que segura a leitura.
- **Altura do Núcleo:** 1,8 torre, não 1,6. Ficou assim porque o castelo já tinha 1,5 torre e o patamar próprio somou 2,2. Baixar o patamar para 1,4 dá 1,7.
- **Torres e castelo deles** (atlas recolorido) não ganharam a quina de brasa dos quartéis.
- **Vista nova da borda esquerda:** os limites da câmera prendem o alvo dentro do mapa (`--cam=-95,0,2` vira alvo `[-58; 0]`), então a borda de fora inteira só aparece no mapa inteiro e no celular em pé. A prova da borda esquerda é o recorte de `f1` (`r6-cmp-4-moldura-esquerda.png`), mais a `f15`.
- **Índice das fichas:** as cinco fichas novas não entraram no índice de `docs/arena/observacoes/LEIA.md`, porque esse arquivo não é da equipe.

## O que eu espero que o júri ainda aponte

- A quina serrilhada da escarpa no terço direito de `r6-3-f1`.
- O cristal de ouro sobre a praça clara, a ¼, que se lê menos que o roxo deles.
- O feixe de luz, que de dia quase não aparece. É de propósito (brilho só com significado), mas pode ser lido como "não há feixe".

## As três correções que mais sobem a nota

1. **Quina da escarpa alinhada à curva de nível (critério 4, tira dois 9,0):** calcular a quina no sombreador pela altura quantizada (a fração do degrau), não pela curvatura do vértice, e dar à rocha do nosso lado o mesmo contraste de camada que a deles. Como conferir: terço direito e borda esquerda de `f1`, e `f9`.
2. **Passagens a ¼ (critério 2, tira um 9,0):** um baixio de espuma de 8 de largura só debaixo das pedras e o topo seco um pouco mais claro na fileira do meio. De perto, continua pedra cinza. Como conferir: `r6-cmp-5-quarto.png` refeita e `f2`.
3. **Cristal nosso a ¼ (critério 7):** contorno escuro no aro do anel nosso e halo um pouco mais quente de dia. Como conferir: `f1q` e o recorte `r6-cmp-2-nucleo-mapa.png`.

## Para o dono conferir (prova humana)

| Item | O que falta ver ou testar | A prova de máquina que ficou no lugar |
|---|---|---|
| Cristal que encolhe com a aproximação | se a mudança de tamanho ao aproximar incomoda na mão (é contínua, entre o zoom 3 e o 5) | `r6-3-f4` (inteiro) e `r6-3-j7` (metade) |
| Contraluz no fim de tarde | o equilíbrio do laranja da orla com o verde do miolo na tela de verdade | `r6-cmp-1-contraluz-f10.png` |
| Planta, câmera e vida | iguais à rodada 5 | ver `votos/mapa-rodada-5.md` |

## Para o roadmap

- Itens que passam a "feito": nenhum (pré-voto).
- Itens que seguem "em obra": `AR-MAPA-001` a `AR-MAPA-027`.
- Pedidos a outras equipes: nenhum. À direção: as cinco fichas novas no índice de `docs/arena/observacoes/LEIA.md`.
- Fichas de observação: cinco, em `docs/arena/observacoes/mapa/`: `2026-12-01-mapa-contraluz-na-orla.md`, `2026-12-01-mapa-nucleos.md`, `2026-12-01-mapa-base-deles-de-dia.md`, `2026-12-01-mapa-escarpa-da-moldura.md` e `2026-12-01-mapa-passagens-de-pedra.md`.
- Arquivos alterados: `public/arena/lod.js`, `luz.js`, `floresta.js`, `construcoes.js`, `terreno.js`, `moldura.js` e `agua.js`; mais as fichas e este voto. Nenhum outro arquivo da pasta de trabalho foi tocado. A cópia de `public/arena/` de antes desta rodada está em `/tmp/claude-1000/mapa-r6-antes/`.
