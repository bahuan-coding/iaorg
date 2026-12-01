# Ficha de observação: as sete travessias contadas no mapa reduzido a ¼

- **Tópico:** mapa
- **Quem observou:** o jogador veterano, equipe do mapa, rodada 5
- **Data e hora:** 01/12/2026, 08h25 (conferida com `date`)

## Tela ou momento

A foto do mapa inteiro (`--hora=14`, 1600×900) reduzida a 400×225 e ampliada de volta a 1200×675 com `convert -resize`, como o júri fez em `juri3-9b`. O minimapa é o do canto da mesma foto.

## O que se viu

- Antes (rodada 4): a ¼ as duas passagens de pedra eram riscos claros curtos, e os vaus de fora se perdiam no canto da rota. As 7 travessias se contavam com atenção.
- Agora, ao longo do rio, de cima para baixo: vau de cima (faixa clara reta), ponte, passagem de pedra (faixa branca larga), vau do meio, passagem de pedra, ponte, vau de baixo. Contam-se as sete de relance.
- O que mudou: as passagens têm três fileiras de pedra (as de fora maiores), numa faixa de ~6 de largura sobre um baixio de espuma que passou de 4,4 para 6. O vau é uma faixa rasa da largura da rota, com água funda dos lados e uma risca de espuma em cada beira.
- No minimapa, cada travessia tem marca própria: uma barra atravessando o rio, com contorno escuro (terra nos três vaus, madeira nas duas pontes, pedra clara tracejada nas duas passagens).

## Prova

- Antes: `/hd/home/obra/iaorg-apoio/fotos/arena/r5/r5-0-f1q-mapa-quarto-ampliado.png`. Depois: `r5-3-f1q-mapa-quarto-ampliado.png`. Os dois juntos: `r5-cmp-2-quarto.png`.
- Minimapa ampliado 3 vezes, antes e depois: `r5-cmp-2-minimapa.png`.
- Rota do meio de perto, com as passagens e o vau: `r5-0-f2-rota-do-meio.png` → `r5-3-f2-rota-do-meio.png`.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `equipes/mapa-voto.md` | 2. Leitura das rotas de longe | 9,5 | a ¼ leem as três rotas, as 22 torres pelo disco e as 7 travessias (`r5-cmp-2-quarto.png`) |
| `equipes/mapa-voto.md` | 5. Rio, travessias e covas | 9,5 | cada travessia é um lugar que se reconhece, também no minimapa |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | A ¼, o vau do meio divide a faixa com o choque das tropas: lê-se, mas é o menos limpo dos sete. Se o júri pedir, uma risca de espuma mais larga só no vau do meio. | `AR-MAPA-003` |
