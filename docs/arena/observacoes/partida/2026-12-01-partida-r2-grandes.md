# Ficha de observação: dez minutos do perfil "poucos commits grandes" (partida, rodada 2)

- **Tópico:** partida
- **Quem observou:** equipe de partida e sistemas, pelo olho do jogador veterano
- **Data e hora:** 2026-12-01, tarde (-03)

## Tela ou momento

`node scripts/simular-partida.mjs --cenario=mes --perfil=grandes --dia=3`: leitura A das 14:00 às 14:10 e leitura B das 09:30 às 09:40. Este era o perfil fora da faixa na rodada 1 (32,6% das janelas de trabalho sem lance de jogo).

## O que se viu

Leitura A (antes):

- **Vazio:** três lances em dez minutos ("trabalha (web)", "descansa onde está", "usa habilidade de explorar"). É verdade (o turno desse perfil dura de 8 a 24 min e quase nunca acaba em commit), e é o deserto que a rodada 1 mediu.
- O dia inteiro tem cerca de 24 "sustenta a habilidade": um por pedido longo. Não é ruído (um por turno), mas lido em sequência parece repetido; a frase muda com a família e os minutos.

Leitura B (depois):

- 09:31:00 "vai à praça (reunião)", 09:31:31 "trabalha na rota do meio (terminal)", 09:36:45 "sustenta a habilidade de criar … há 9 min". O pedido épico que dura vira lance de jogo no meio do turno, sem combate inventado: há um pedido aberto e o herói segue nele.
- **Soa falso, fica anotado:** a reunião de 31 s (a fonte simulada não dá duração à reunião; ver a ficha do perfil de commits pequenos).
- Na medida, o perfil passa de 32,6% para 16,8% de janelas de trabalho sem lance de jogo (pior de oito sementes: 21,4%); o máximo num minuto segue 4.

## Prova

- `/hd/home/obra/iaorg-apoio/partida/r2/a-grandes-dia3-1400.txt`, `/hd/home/obra/iaorg-apoio/partida/r2/b-grandes-dia3-0930.txt`, `/hd/home/obra/iaorg-apoio/partida/r2/densidade.txt`.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `docs/arena/equipes/partida.md` | 6. Densidade e ritmo | 9,5 | dentro da faixa em todas as oito sementes, sem subir o máximo por minuto |
| `docs/arena/equipes/partida.md` | 5. A língua do gênero | 9 | o pedido que se sustenta lê como habilidade canalizada; a reunião instantânea não |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Nome do lance `trabalho_longo` e a frase do narrador, quando sair o glossário | AR-NARR / glossário |
