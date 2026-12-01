# Ficha de observação: escuros que não fecham

- **Tópico:** mapa
- **Quem observou:** o artista de luz, equipe do mapa, rodada 7
- **Data e hora:** 01/12/2026, 12h10 (conferida com `date`)

## Tela ou momento

`--hora=14` (`f1`), `--cam=62,-62,2.6 --hora=14` (`f5`), `--hora=10` (`j1`) e `--cam=50,-10,3.4 --hora=14` (`f12`).

## O que se viu

- A máscara dos pixels abaixo de 0,08 (`r7-0`) mostrou de onde vinha o preto: a face das copas longe do sol e os galhos secos, na mata deles e na mata da moldura (os pinheiros nossos de fora e a mata seca de fora), e não o chão do mapa.
- Agora a vegetação tem preenchimento de céu e rebote (`lod.js`, `uPreench`): mais na face que o sol não pega, mais em cima (a copa lê com luz de cima), forte do lado deles e na moldura, fraco do nosso lado (forte do nosso lado lavava o volume das copas: t16 a t18). Os troncos das árvores deles são de madeira morta cinza clara (`floresta.js`). Rota e lajes deles meio tom acima (`terreno.js`). O patamar da escarpa deles, um tom acima (`moldura.js`).
- A mata deles continua cinza-roxa e fria; deixou de ser mancha: copas, troncos e chão se separam.
- Um chão de mata deles mais claro foi tentado (t10) e tirado: baixou o contraste.
- Custo: do nosso lado, perto, o contraste caiu de 4% a 6% (`j7` 0,222 → 0,214; `f2` 0,183 → 0,171).

## Prova

- `r7-cmp-2-escuros-f1.png`, `r7-cmp-2-escuros-f5.png`, `r7-cmp-2-mata-deles-f12.png`, em `/hd/home/obra/iaorg-apoio/fotos/arena/r7/`.
- Pixels abaixo de 0,08: `f1` 7,07% → 1,83%; `f5` 5,01% → 1,32%; `j1` 8,45% → 3,73%; `f10` 10,77% → 2,89%. Contraste RMS da `f5`: 0,138 → 0,147 (alvo 0,16).

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `equipes/mapa-voto.md` | 3. Dois lados, duas paletas | 9,5 | a mata deles lê e continua fria; em cinza, ela ficou mais clara que a nossa (`r7-cmp-9-f1g-mapa-cinza.png`) |
| `equipes/mapa-voto.md` | 8. Luz, sombra, dia e noite | 9,0 | o preto fecha menos, mas a `f5` não chegou a 0,16 e o nosso lado perdeu um pouco de contraste |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Preenchimento só nas faces à sombra, e nenhum do nosso lado dentro do mapa; a face acesa deles um pouco mais clara, para a `f5` subir de contraste | `AR-MAPA-046` |
