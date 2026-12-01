# Ficha de observação: a base deles se lê de dia

- **Tópico:** mapa
- **Quem observou:** o artista de luz e o diretor de arte de cenário, equipe do mapa, rodada 6
- **Data e hora:** 01/12/2026, 10h25 (conferida com `date`)

## Tela ou momento

`--cam=62,-62,2.6 --hora=14` (`f5`), a mesma em tons de cinza (`f5g`, `convert -colorspace Gray`), o mapa inteiro em cinza (`f1g`) e a noite deles `--cam=60,-60,2.6 --hora=22` (`j4`).

## O que se viu

- Antes (rodada 5): piso, muralha, quartéis e telhados tinham o mesmo roxo escuro. Em cinza, as construções sumiam no chão.
- Piso das bases deles um degrau mais claro e mais frio (`terreno.js`: lajes `#7a7b8e`/`#646678`, antes `#625a6c`/`#4d4757`). Continua gasto e escuro ao lado do nosso.
- Quartéis deles: cumeeira e beirais viraram uma quina de brasa acesa, e janelas, portas, águas-furtadas e lanternim soltam luz quente de dentro. Uma cor de vértice acima de 1 vira emissão no mesmo material, então nenhuma chamada a mais. À noite a emissão desce, porque a exposição sobe. Na rodada intermediária `t5`, a quina virava um risco branco à noite.
- Sombra de contato firme (retângulo escuro de cantos macios) no pé dos quartéis deles; o patamar do Núcleo deles é escuro sobre o piso claro.
- Em cinza, cada construção se recorta: telhado escuro com borda clara sobre piso médio.

## Prova

- `r6-cmp-3-base-deles.png` (`f5`), `r6-cmp-3-base-deles-cinza.png` (`f5g`), `r6-cmp-3-mapa-cinza.png` (`f1g`, recorte da base), `r6-cmp-3-noite.png` (`j4`), em `/hd/home/obra/iaorg-apoio/fotos/arena/r6/`.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `equipes/mapa-voto.md` | 3. Dois lados, duas paletas | 9,5 | o lado deles segue escuro e gasto, mas as construções se recortam em cinza (`r6-cmp-3-base-deles-cinza.png`) |
| `equipes/mapa-voto.md` | 7. Construções e escala | 9,5 | quartel, muralha e Núcleo se distinguem de dia (`r6-cmp-3-base-deles.png`) |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | As torres e o castelo deles (atlas recolorido) não ganharam a quina de brasa: só os quartéis, que são feitos por código. | `AR-MAPA-013` |
