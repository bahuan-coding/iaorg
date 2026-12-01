# Ficha de observação: os Núcleos mandam na cena

- **Tópico:** mapa
- **Quem observou:** o diretor de arte de cenário, equipe do mapa, rodada 6
- **Data e hora:** 01/12/2026, 10h25 (conferida com `date`)

## Tela ou momento

Nossa base `--cam=-62,62,2.6 --hora=14` (`f4`), base deles `--cam=62,-62,2.6 --hora=14` (`f5`), mapa inteiro `--hora=14` (`f1`) e a mesma reduzida a ¼ (`f1q`). Para conferir que nada tapou a praça: `--cam=-72,52,5 --hora=14` (`j7`).

## O que se viu

- Antes (rodada 5): o castelo assentava direto na praça. De cima, tinha a presença de uma torre, e o cristal era um losango de 3,7 de altura, quase invisível no mapa inteiro.
- Agora o Núcleo assenta num patamar próprio: um embasamento octogonal de 2,2 de altura, com cornija clara e oito runas acesas na parede, sobre os três degraus da praça. Do chão ao alto do castelo são 18 unidades, contra cerca de 10 de uma torre de rota: 1,8 vez.
- Por cima, o que é nosso ficou grande: cristal de 7,6 de altura, um anel de runas (aro e oito placas) que flutua em volta dele, halo de 11 e um feixe de luz fraco que sobe dele. De dia, halo e feixe são discretos (sem clarão). À noite, acendem.
- O cristal encolhe com a aproximação, como um marcador: é inteiro a partir do zoom ~3 e tem metade do tamanho no zoom 5, sempre com a base na ponta da torre. Inteiro, no zoom do quartel, ele tapava o quartel de espada (rodada intermediária `t13`, antes do ajuste). Com o ajuste, a `j7` volta a ser igual à da rodada 5.
- Runas do patamar, runas do chão e placas do anel vão em instâncias: no mapa inteiro, a cena tem praticamente as mesmas chamadas de desenho de antes.

## Prova

- `r6-cmp-2-nucleo-nosso.png` (`f4`), `r6-cmp-2-nucleo-deles.png` (`f5`), `r6-cmp-2-nucleo-mapa.png` (recortes de `f1` nos dois Núcleos), `r6-cmp-2-quarto.png` (`f1q`), `r6-cmp-2-j7.png` (`r5-3-j7` → `r6-3-j7`), em `/hd/home/obra/iaorg-apoio/fotos/arena/r6/`.
- Alturas medidas nos modelos: castelo 3,98 × 3,77 = 15,0; torre de rota (base + topo A ou B) × 2,6 = 9,6 a 10,4; patamar e degraus 3,36.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `equipes/mapa-voto.md` | 7. Construções e escala | 9,5 | o Núcleo é a maior silhueta de cada base e o cristal se vê no mapa inteiro (`r6-cmp-2-nucleo-mapa.png`) |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | A ¼, o cristal de ouro sobre a praça clara se lê menos que o roxo do lado deles: um contorno mais escuro no anel nosso. | `AR-MAPA-014` |
| 2 | A altura do corpo ficou em 1,8 torre (o pedido dizia cerca de 1,6). Se o júri achar alto, o patamar pode baixar de 2,2 para 1,4. | `AR-MAPA-014` |
