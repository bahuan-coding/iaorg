# Ficha de observação: o dia comprimido lido como partida (rodadas 1 e 3)

- **Tópico:** partida
- **Quem observou:** equipe de partida e sistemas (designer de sistemas lendo como jogador veterano; engenheiro de testes lendo como analista de dados)
- **Data e hora:** 2026-12-01, 10h40 e 11h05 (-03)

## Tela ou momento

`node scripts/simular-partida.mjs` (o dia comprimido: um dia inteiro do time de três perfis, reprise 144:1), lido em janelas de dez minutos de reprise: `--de=09:00 --ate=10:30` (rodada 1) e `--de=14:00 --ate=15:40` (rodada 3). Fonte simulada, regras v1.

## O que se viu

Rodada 1 (antes das correções):

- **Ruído:** 1.232 lances `heroi_trabalha` num dia (o modo mudava a cada evento frequente e cada troca virava lance). Era 79% de tudo. Corrigido: um lance quando o herói volta ao trabalho e no máximo um a cada 5 min. Agora 241 no dia.
- **Falso:** o herói "pequenos" virou arquimago com 3 commits de 3 tipos diferentes (empate resolvido pela ordem da lista). Corrigido: o herói simulado chega com o histórico de 90 dias, como manda a estação, e a troca de classe pede 3 de vantagem.
- **Falso:** "volta à fonte para descansar" e "usa habilidade" no mesmo milissegundo (o prazo de 3 min vencia junto com o evento seguinte). Corrigido: o descanso vem só depois de 3 min sem evento.
- **Vazio:** faltavam `sequencia` (os commits pequenos raramente vinham a menos de 15 min) e `onda_recua`, `mensageiro` (a partida acabava antes da publicação). Corrigido no perfil e no roteiro do dia.

Rodada 3 (depois):

- Os 34 tipos de lance aparecem no dia (contagem no fim de `dia-comprimido.txt`).
- Na tarde, uma falha de CI aberta às 14:11 vira pressão 1 às 15:11; a trava das 10:05 vira pressão 2 às 14:05. O analista confere: os dois fatos estão nos envelopes daquela hora.
- O incidente das 14:10 é vencido às 15:25 com 3 heróis na cova: os três trabalharam enquanto ele estava aberto.
- **Ainda soa estranho ao veterano:** três torres do anel de fora caem no mesmo segundo (10:56:58), porque o 1º marco de 4 derruba round(11/4) = 3 torres. A regra está certa; o elenco precisa escalonar a queda.
- **Ainda soa estranho ao veterano:** o herói volta à fonte a cada pausa de 3 min (79 vezes no dia). É o tempo do contrato da estação (AR-PART-026), mas no gênero o herói não volta à base a cada respiro.

## Prova

- `/hd/home/obra/iaorg-apoio/partida/r1/dia-comprimido.txt` (737 linhas; contagem por tipo e "tipos de lance que não apareceram: nenhum" no fim).
- Quedas simultâneas: linhas 265 a 268 do mesmo arquivo.
- `node scripts/test-partida.mjs`: "a fonte simulada: o dia comprimido gera todos os tipos de lance".

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `docs/arena/equipes/partida.md` | 5. A língua do gênero | 8,5 | ondas, torres de fora para dentro e Guardião no rio estão lá; a volta à fonte a cada 3 min e as quedas simultâneas o gênero não reconhece |
| `docs/arena/equipes/partida.md` | 6. Densidade e ritmo | 9 | no dia comprimido não há minuto com mais de 6 lances; o ruído de trabalho caiu de 1.232 para 241 |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Descansar no lugar (na rota) com 3 min e voltar à fonte só com 15 min; pede decisão da direção, porque muda AR-PART-026 | AR-PART-026 |
| 2 | O elenco escalona as quedas de um mesmo marco (uma a cada poucos segundos, na ordem do lance) | AR-UNID (pedido à equipe de unidades) |
| 3 | Narrador com frase própria para `guardiao_vencido` com 0 herói na cova (a auditoria fechou sem ninguém da arena) | AR-NARR (pedido à equipe de história) |
