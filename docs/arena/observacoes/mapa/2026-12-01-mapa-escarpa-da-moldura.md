# Ficha de observação: escarpa na moldura, dos dois lados

- **Tópico:** mapa
- **Quem observou:** o artista técnico de terreno e vegetação, equipe do mapa, rodada 6
- **Data e hora:** 01/12/2026, 10h25 (conferida com `date`)

## Tela ou momento

Mapa inteiro `--hora=14` (`f1`): terço direito e borda esquerda. `--cam=35,-38,1.9 --hora=14` (`f14`) e a vista nova da borda esquerda, `--cam=-95,0,2 --hora=14` (`f15`). Os limites da câmera prendem o alvo dentro do mapa, então a borda de fora inteira só aparece no mapa inteiro e no celular em pé (`f9`, `f13`).

## O que se viu

- Antes (rodada 5): no terço direito de `f1`, a moldura era um cinza liso com pintas; na borda esquerda, um verde liso com manchas poligonais.
- Agora os dois lados sobem em degraus de 19, com paredão quase vertical (o degrau sobe nos últimos 14% do passo) e uma rampa de fundo que põe dois ou três degraus dentro do quadro, até sair dele (`moldura.js`, `alturaFora`). A grade fina passou de 8 para 6 de passo, para o paredão caber em uma célula.
- Quina clara e larga no alto de cada paredão e pé escuro, pela curvatura de cada vértice (`aCurva`).
- Nosso lado: serra com mata nos patamares, e cada copa é uma cúpula acesa do lado do sol (lê como mata, não como mancha). Paredão de rocha clara em camadas.
- Lado deles: patamar de cinza de queimada mais escuro, mata seca mais cheia, paredão escuro com fendas verticais (escarpa rachada) e brasa no fundo das fendas, em trechos. A névoa perto do mapa pesa menos dos dois lados: era ela que lavava a escarpa em cinza.
- A moldura foi cortada em pedaços, e a câmera de perto só desenha os que vê (item 6).

## Prova

- `r6-cmp-4-moldura-direita.png` e `r6-cmp-4-moldura-esquerda.png` (recortes de `f1`), `r6-cmp-4-f14.png`, `r6-cmp-4-f15.png` e `r6-cmp-4-celular.png` (`r5-3-f9` → `r6-3-f9`), em `/hd/home/obra/iaorg-apoio/fotos/arena/r6/`.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `equipes/mapa-voto.md` | 4. Terreno e chão | 9,0 | os degraus e a quina se leem dos dois lados (`r6-cmp-4-moldura-direita.png`), mas a quina ainda serrilha na grade de 6 em alguns paredões diagonais |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Quina serrilhada nos paredões diagonais (grade de 6): alinhar a quina à curva de nível no sombreador, não ao vértice. | `AR-MAPA-003` |
| 2 | No celular em pé, a quina clara do nosso lado chega a ler como neve: baixar um pouco mais o valor longe do mapa. | `AR-MAPA-003` |
