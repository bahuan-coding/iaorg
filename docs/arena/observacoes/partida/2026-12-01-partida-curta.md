# Ficha de observação: a partida curta de dez minutos (rodada 2)

- **Tópico:** partida
- **Quem observou:** equipe de partida e sistemas (designer de combate legível pelo olho do designer de sistemas; analista de dados pelo engenheiro de testes)
- **Data e hora:** 2026-12-01, 10h55 (-03)

## Tela ou momento

`node scripts/simular-partida.mjs --cenario=curta`: dez minutos de tempo de verdade, das 17:52 às 18:02 da empresa, time de três, objetivo de 6 tarefas e 3 marcos. Fonte simulada.

## O que se viu

Antes das correções:

- **Falso:** depois de "fim da partida: vitoria" ainda saíam lances (heróis descansando e saindo, sequência fechando 13 min depois). Corrigido: com a partida encerrada o relógio para.
- **Causa ilegível:** o agente concluiu uma tarefa na rota de baixo e a torre que rachou foi a do meio (a regra escolhia a torre pela rota com mais ondas entregues). Corrigido: a tarefa racha a torre de fora da rota dela, e o marco derruba a mais danificada do anel de fora. Agora "o agente conclui na rota de baixo" e "a torre eles-baixo-1 leva dano" vêm juntos.
- **Ambíguo:** "h-agente agora é guardiao" e, cinco linhas abaixo, "o Guardião surge na cova". A classe de quem mais conserta (`public/arquetipos.js`) tem o mesmo nome do chefe do rio. Não é arquivo da equipe: vai como pedido.
- **Estranho:** "o Guardião é vencido (auditoria), 0 herói(s) na cova". O fato é verdadeiro (a auditoria fechou sem ninguém da arena trabalhar nela), a frase não é. Vai como pedido ao narrador.

Depois:

- 101 lances em dez minutos, todos os tipos menos `pressao` (que pede uma falha aberta por 1 h, e é a regra).
- A leitura de causa e efeito fecha: teste falha (17:52:25) → tropas na rota do meio → commit `fix` (17:53:10) → "h-pequenos abate 3 tropas" no mesmo segundo; push (17:54:00) → 3 ondas cruzam; PR aberto, em revisão, aprovado, mesclado → o cerco entra com 4 ondas; a última tarefa (18:01:50) → as torres que faltam, o Núcleo e o fim.

## Prova

- `/hd/home/obra/iaorg-apoio/partida/r1/partida-curta.txt`.
- `node scripts/test-partida.mjs`: "linha 8: a tarefa racha a torre da rota dela…", "linha 9: o Núcleo deles só cai com o objetivo em 100%…".

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `docs/arena/equipes/partida.md` | 1. Verdade | 9,5 | cada linha tem o fato; o teste de propriedade confere em 10 mil sequências |
| `docs/arena/equipes/partida.md` | 5. A língua do gênero | 9 | a partida de dez minutos se lê; o nome "guardião" duplo atrapalha |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Trocar o nome da classe de quem conserta (hoje "Guardião"), para não colidir com o Guardião do rio | pedido à direção (`public/arquetipos.js` é do projeto base) |
| 2 | Frase do narrador para o Guardião que se retira sem heróis | AR-NARR |
| 3 | Um lance de chegada da onda à torre, para quem só escuta lances saber que o cerco engrossou | AR-PART (rodada 2) |
