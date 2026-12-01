# Ficha de observação: passagens de pedra de perto

- **Tópico:** mapa
- **Quem observou:** o artista técnico de terreno e vegetação, equipe do mapa, rodada 6
- **Data e hora:** 01/12/2026, 10h25 (conferida com `date`)

## Tela ou momento

`--cam=0,0,4.2 --hora=14` (`f2`, rota do meio de perto, com as duas passagens) e o mapa inteiro reduzido a ¼ (`f1q`).

## O que se viu

- Antes (rodada 5): pedras grandes, claras (cor × 1,42) e encostadas. De perto, um aterro de blocos brancos.
- Agora as pedras são um pouco menores e mais espaçadas (passo de 2,1 em vez de 1,75), com a água correndo nos vãos.
- O material (`pedraDaPassagem`, em `construcoes.js`) pinta a pedra de cinza molhado: escura e lisa na linha d'água e topo seco mais claro. É o topo claro que conta a passagem a ¼. Há musgo do nosso lado e fuligem do lado deles, em manchas.
- A jusante de cada passagem, riscos de espuma nascem nas pedras e se desfazem correnteza abaixo (`agua.js`).
- A ¼ as duas passagens ainda se contam: uma faixa cinza clara com espuma branca ao lado. Contam menos de relance que as pedras brancas da rodada 5. A espuma a jusante é o que segura a leitura.

## Prova

- `r6-cmp-5-passagens.png` (recortes de `r6-0-f2` → `r6-3-f2`, as duas passagens) e `r6-cmp-5-quarto.png` (`f1q` a ¼, ampliada 3 vezes), em `/hd/home/obra/iaorg-apoio/fotos/arena/r6/`.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `equipes/mapa-voto.md` | 5. Rio, travessias e covas | 9,5 | de perto, pedra molhada com água nos vãos e espuma a jusante (`r6-cmp-5-passagens.png`) |
| `equipes/mapa-voto.md` | 2. Leitura das rotas de longe | 9,0 | a ¼ as passagens se contam, mas com menos contraste que na rodada 5 (`r6-cmp-5-quarto.png`) |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | A ¼, reforçar a passagem sem voltar ao branco: o baixio de espuma um pouco mais largo debaixo das pedras. | `AR-MAPA-005` |
