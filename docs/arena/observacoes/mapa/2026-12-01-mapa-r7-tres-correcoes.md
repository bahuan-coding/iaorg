# Ficha de observação: as três correções da rodada 6

- **Tópico:** mapa
- **Quem observou:** o artista técnico de terreno e vegetação e o diretor de arte de cenário, equipe do mapa, rodada 7
- **Data e hora:** 01/12/2026, 12h10 (conferida com `date`)

## Tela ou momento

`--hora=14` (`f1`, recortes das duas bordas e `f1q` a ¼), `--largura=390 --altura=844 --hora=14` (`f9`), `--cam=-62,62,2.6 --hora=14` (`f4`).

## O que se viu

- **Quina da escarpa:** agora vem da altura do degrau (a fração de 19 em que o pixel está, só onde o chão é íngreme), somada a 30% da quina antiga pela curvatura (`moldura.js`, `quinaDoDegrau`). A rocha nossa tem veio escuro e veio claro, como a deles. No mapa inteiro a foto quase não mudou: os dentes da quina antiga continuam nos paredões em diagonal (`r7-cmp-5-moldura-direita.png`), e a faixa nova pela altura quase não aparece. O patamar deles ficou um tom mais claro. Uma quina mais clara foi tentada e voltou à cor da rodada 6, porque no celular em pé lia como neve.
- **Passagens a ¼:** o baixio de espuma alargou de 7 para 9 só debaixo das pedras, e a fileira do meio tem o topo seco mais claro. A ¼ a diferença é pequena: a faixa de espuma ficou do mesmo tamanho na foto.
- **Cristal nosso:** contorno de bronze escuro no aro e halo mais quente e mais forte de dia, com uma estrela de brilho na ponta. A ¼ o cristal se destaca da praça clara.

## Prova

- `r7-cmp-5-moldura-direita.png`, `r7-cmp-5-moldura-esquerda.png`, `r7-cmp-5-celular.png`, `r7-cmp-5-passagens-quarto.png`, `r7-cmp-5-cristal-quarto.png` e `r7-cmp-3-nucleo-f4.png`, em `/hd/home/obra/iaorg-apoio/fotos/arena/r7/`.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `equipes/mapa-voto.md` | 4. Terreno e chão | 9,0 (diretor de arte) | a quina segue a curva de nível no código, mas a foto não mudou: o defeito continua |
| `equipes/mapa-voto.md` | 2. Leitura das rotas de longe | 9,0 (terreno) | as passagens a ¼ estão iguais às da rodada 6 |
| `equipes/mapa-voto.md` | 7. Construções e escala | 9,5 | o cristal nosso lê a ¼ |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Baixio da passagem mais raso (água a 0,03 do leito em vez de 0,07), para a espuma ficar branca cheia a ¼ | `AR-MAPA-005` |
| 2 | Quina da escarpa mais larga, de 0,62 para 0,5 da fração do degrau, conferida num recorte ampliado da `f9` | `AR-MAPA-003` |
