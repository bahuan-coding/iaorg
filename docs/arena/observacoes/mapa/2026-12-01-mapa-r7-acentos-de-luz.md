# Ficha de observação: acentos de luz com significado

- **Tópico:** mapa
- **Quem observou:** o artista de luz, equipe do mapa, rodada 7
- **Data e hora:** 01/12/2026, 12h10 (conferida com `date`)

## Tela ou momento

`--cam=-62,62,2.6 --hora=14` (`f4`), `--cam=-40,40,3 --hora=17.6` (`j5`), `--cam=-72,52,5 --hora=14` (`j7`) e `--hora=14` (`f1`).

## O que se viu

- Cada fogo (tocha, lanterna, fogueira) e cada farol de torre tem um miolo quente quase branco, pequeno, aceso de dia e de noite, nunca menor que 4,5 pixels (`luz.js`). Os fogos acendem uma poça de luz quente no chão também de dia, mais fraca que a da noite.
- A fogueira tem uma língua de chama clara saindo da brasa (`construcoes.js`).
- Núcleo: estrela de brilho na ponta do cristal, que anda e encolhe com ele; runas do patamar e do chão com miolo claro; cristal mais aceso de dia.
- Runas das covas mais claras e mais vivas.
- Os pixels acima de 0,92 estão todos em fogo, farol, cristal, runa e no relógio e nos números da barra (a barra entra na conta: cerca de 0,02% do quadro).
- No mapa inteiro (`f1`) os miolos são pontos de 4 a 5 pixels e ficam abaixo do alvo.
- Nenhum clarão estourado: o miolo branco tem 2 a 3 pixels e o halo segue a cor da luz.

## Prova

- `r7-cmp-3-nucleo-f4.png`, `r7-cmp-3-fogueira-j5.png`, `r7-cmp-3-base-deles-f5.png`, em `/hd/home/obra/iaorg-apoio/fotos/arena/r7/`.
- Pixels acima de 0,92: `f4` 0,03% → 0,12%; `j7` 0,03% → 0,18%; `j5` 0,05% → 0,10%; `f1` 0,03% → 0,05%; `f5` 0,02% → 0,03% (alvo 0,1% a 0,5%).

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `equipes/mapa-voto.md` | 8. Luz, sombra, dia e noite | 9,5 no detalhe | o brilho está onde há significado; de longe ainda é pouco |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Do lado deles, brasa viva nos braseiros e nas lanternas com miolo maior; no mapa inteiro, miolo dos faróis acima do telhado, para a `f1` e a `f5` chegarem a 0,1% | `AR-MAPA-045` |
