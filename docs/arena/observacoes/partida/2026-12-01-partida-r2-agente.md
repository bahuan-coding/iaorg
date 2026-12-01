# Ficha de observação: dez minutos do perfil "um agente de IA" (partida, rodada 2)

- **Tópico:** partida
- **Quem observou:** equipe de partida e sistemas, pelo olho do jogador veterano
- **Data e hora:** 2026-12-01, tarde (-03)

## Tela ou momento

`node scripts/simular-partida.mjs --cenario=mes --perfil=agente --dia=3`: leitura A das 14:00 às 14:10 e leitura B das 09:30 às 09:40.

## O que se viu

Leitura A (antes):

- Seis lances: "sustenta a habilidade de consertar (há 5 min)", a onda de sapadores sai, cruza com o push, "chega ao cerco: o cerco engrossa (5 ondas)", o agente "descansa onde está, na rota do meio" e o pedido seguinte. Causa e efeito em ordem: commit → onda → push → chegada → cerco. A rodada 1 não tinha o lance da chegada; quem só escuta lances agora sabe que o cerco engrossou.
- **Estranho:** "descansa" para um agente que espera de 1 a 10 min entre tarefas. É a regra (3 min parado), e agora ele descansa na rota, sem a ida e volta à fonte que a rodada 1 mostrava 79 vezes por dia.

Leitura B (depois):

- Dois lances: "trabalha (pensando)" e "descansa onde está". É uma das janelas sem lance de jogo que sobram (13,6% no mês; eram 27,3%). O agente trabalha 23 h por dia; uma janela quieta de vez em quando lê como uma rota calma, não como deserto.
- Nada soou falso nesta janela.

## Prova

- `/hd/home/obra/iaorg-apoio/partida/r2/a-agente-dia3-1400.txt`, `/hd/home/obra/iaorg-apoio/partida/r2/b-agente-dia3-0930.txt`, `/hd/home/obra/iaorg-apoio/partida/r2/densidade.txt`, `/hd/home/obra/iaorg-apoio/partida/r2/sementes-v1-v2.txt`.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `docs/arena/equipes/partida.md` | 6. Densidade e ritmo | 9 | 13,6% sem lance de jogo; mas em 2 de 8 sementes o máximo num minuto sobe 1 (4→5), sem passar de 5 |
| `docs/arena/equipes/partida.md` | 5. A língua do gênero | 9,5 | onda, travessia, chegada e cerco na ordem do gênero |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Decidir se o agente de IA "descansa" entre tarefas ou só fica de guarda (é texto e pose do elenco, não regra) | AR-UNID (pedido) |
