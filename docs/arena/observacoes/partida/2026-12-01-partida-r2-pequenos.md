# Ficha de observação: dez minutos do perfil "muitos commits pequenos" (partida, rodada 2)

- **Tópico:** partida
- **Quem observou:** equipe de partida e sistemas, pelo olho do jogador veterano (o analista confere o fato de cada linha)
- **Data e hora:** 2026-12-01, tarde (-03)

## Tela ou momento

`node scripts/simular-partida.mjs --cenario=mes --perfil=pequenos --dia=3`: leitura A das 14:00 às 14:10 (antes das correções da rodada B) e leitura B das 09:30 às 09:40; de apoio, a manhã inteira do mesmo dia (09:00 às 12:30), a janela em que a rodada 1 viu o cerco juntar 39 ondas. Fonte simulada, regras v2.

## O que se viu

Leitura A (antes):

- **Falso:** "abate 3 tropas … (tarefa travada resolvido)": concordância errada. Corrigido: "(a tarefa destravou)", "(o teste voltou a passar)", "(o CI ficou verde)".
- **Ruído:** às 09:21:00 "trabalha (teste)" e, 20 s depois, "sustenta a habilidade": dois lances de trabalho do mesmo herói em seguida. Corrigido: o trabalho longo toma o lugar do lance de trabalho que sairia naquela hora (nunca soma um lance ao herói), e o teste que passa sem falha aberta também conta como prova de que o pedido segue.
- **Vazio de informação:** "o cerco engrossa (5 ondas, mais tropas)" a manhã inteira. Corrigido: o lance leva o total de tropas do cerco ("5 ondas, 34 tropas").

Leitura B (depois):

- O cerco da rota do meio fica em 5 ondas e engrossa (34 tropas) em vez de chegar a 39 ondas; cada chegada cai no compasso de 30 s (09:39:30).
- O descanso não tira o herói da rota: "descansa onde está, na rota do meio" e, no evento seguinte, ele trabalha ali mesmo, sem entrar de novo.
- **Soa falso, fica anotado:** "09:32:00 vai à praça (reunião)" e, no mesmo segundo, "trabalha na rota do meio (pensando)". A reunião da fonte simulada não tem duração. Tentei dar duração à reunião simulada: mudou o sorteio do mês inteiro e criou um minuto de 7 lances que não tinha nada a ver com a reunião; desfiz. Vai como correção da fonte (simulada e real: `reuniao` com `fase: abre | fecha`).

## Prova

- `/hd/home/obra/iaorg-apoio/partida/r2/a-pequenos-dia3-1400.txt`, `/hd/home/obra/iaorg-apoio/partida/r2/a-pequenos-dia3-manha.txt` (leitura A), `/hd/home/obra/iaorg-apoio/partida/r2/b-pequenos-dia3-0930.txt`, `/hd/home/obra/iaorg-apoio/partida/r2/b-pequenos-dia3-manha.txt` (leitura B).
- `node scripts/test-partida.mjs`: "onda chega: …", "trabalho longo: …", "entrar e sair: …".

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `docs/arena/equipes/partida.md` | 5. A língua do gênero | 9 | descanso, cerco e chegada se leem; a reunião instantânea ainda soa falsa |
| `docs/arena/equipes/partida.md` | 6. Densidade e ritmo | 9,5 | 2,0% de janelas sem lance de jogo; máximo de 5 lances num minuto, o mesmo da rodada 1 |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Reunião com começo e fim na fonte (`reuniao { fase }`), e a fonte simulada com reunião que dura | AR-DADO (pedido) e AR-PART-027 |
