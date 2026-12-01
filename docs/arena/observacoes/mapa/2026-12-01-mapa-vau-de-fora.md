# Ficha de observação: o vau das rotas de fora, na curva e fora dela

- **Tópico:** mapa
- **Quem observou:** o artista de terreno e vegetação e o jogador veterano, equipe do mapa, rodada 5
- **Data e hora:** 01/12/2026, 08h20 (conferida com `date`)

## Tela ou momento

`node scripts/foto-arena.mjs --gpu --placa=nvidia --adiantar=75 --cam=-72,-72,3 --hora=14` (canto de cima, vista `j2` do júri) e `--cam=72,72,3 --hora=14` (canto de baixo, `j8`). A medida da curva sai de `node /tmp/claude-1000/mapa-r5-analise.mjs`, que lê `public/arena/planta.js` e mede quanto a rota gira a cada 4 unidades em volta do vau.

## O que se viu

- Antes (rodada 4): o vau de cima ficava em `(-70,8; -77,1)`, a 4,5 depois do canto das rotas. Nos 12 antes do vau a rota girava 51°; no total, 80° em 48 unidades. Quem olhava via a rota virar dentro do rio.
- Agora: o canto foi cortado em dois cotovelos de 45°, um em cada metade. O vau fica em `(-63,6; -64,4)`, sobre a linha do rio. Nos 12 de cada lado do vau a rota gira no máximo 4°: atravessa a água em linha reta e de través.
- O rio se endireita perto dos dois vaus de fora e passa no meio da rota. As pontes vieram de ±82 para ±72, para ficarem a 18,5 do vau.
- O raso do vau agora segue a faixa da rota (largura da rota mais 2), com água funda dos dois lados e uma risca de espuma em cada beira. Antes era um círculo raso de raio 13, maior que a rota.
- Continuam sete travessias, e a planta segue espelhada: a rota de baixo é o espelho da de cima.

## Prova

- Antes: `/hd/home/obra/iaorg-apoio/fotos/arena/r5/r5-0-j2-canto-cima.png`, `r5-0-j8-canto-baixo.png`. Depois: `r5-3-j2-canto-cima.png`, `r5-3-j8-canto-baixo.png`. Lado a lado: `r5-cmp-1-vau-cima.png`, `r5-cmp-1-vau-baixo.png`.
- Saída da medida, antes: `rota cima vau s 151.9 giro … -12:-51 -8:-30 -4:-22 0:-0 4:13 8:17 12:19`. Depois: `rota cima vau s 142.1 giro … -12:2 -8:-0 -4:-0 0:-0 4:-0 8:-0 12:-4`.
- Comprimento das rotas de fora: 294,8 antes, 283,3 agora. O da rota do meio continua 198,1, a 0,70 das de fora.
- Contagem: `3 3 2 2 2` (rotas, vaus, pontes, pedras, covas), com o mesmo comando da ficha `2026-12-01-direcao-travessias.md`.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `equipes/mapa-voto.md` | 1. Planta e proporções | 9,5 | o vau de fora fica num trecho reto (`r5-cmp-1-vau-cima.png`), as proporções seguem (0,70) |
| `equipes/mapa-voto.md` | 5. Rio, travessias e covas | 9,5 | o vau lê como faixa que atravessa o rio, e há uma prainha em cada margem (`r5-cmp-7-prainha.png`) |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Nada a subir nesta tela. Fica para o dono: jogar uma partida e ver se o corte do canto mudou o tempo de rotação entre a selva e as rotas de fora. | `AR-MAPA-003` |
