# Ficha de observação: o histórico deste repositório como partida (rodada 4)

- **Tópico:** partida
- **Quem observou:** equipe de partida e sistemas (engenheiro de testes como analista de dados, com o `git log` na mão)
- **Data e hora:** 2026-12-01, 11h10 (-03)

## Tela ou momento

`node scripts/simular-partida.mjs --cenario=git --com-hash` no ramo `feat/mundos-e-estacao-ao-vivo` (56 commits, 2 autores, nenhum merge, nenhum revert). Cada lance leva o commit de origem entre ‹ ›.

## O que se viu

Antes das correções:

- **Errado:** a hora era a do autor (`%at`). Depois de um rebase ela volta no tempo, e uma onda nascia depois do push que a levou: só 20 de 56 commits cruzavam o rio. Corrigido: hora do commit no ramo (`%ct`).
- **Errado:** o push deduzido de uma leva cruzava só a rota do último commit; commits da mesma leva em outras pastas ficavam esperando no rio para sempre. Corrigido: um push por rota que a leva tocou. Agora 56 de 56 commits cruzam.
- **Tamanho estranho:** `ad93baa` (392 linhas) tinha 148 linhas de `package-lock.json`. Corrigido: travas de dependência não contam no tamanho nem na frente de trabalho.

Dez lances conferidos contra o `git log` (tipo, tamanho, rota, hora), depois das correções:

| Commit | O que o git diz | O lance | Bate? |
|---|---|---|---|
| `311c3c6` | "Landing: seção do curso…", 48 linhas, `public/` | onda de criação, média, rota do meio, 11:13:45 | sim |
| `f7f9c8b` | "Página do curso (/curso)…", 315 linhas, `public/` | onda de criação, grande, rota do meio | sim |
| `121a9b2` | "…aparecem bem mais rápido", 140 linhas, `scripts/` 76 e `public/` 71 | onda ligeira, média, rota de baixo | sim pela regra; o analista diria que a frente é a landing (`public/`), não `scripts/` |
| `81834e6` | "Site: tag do Google Ads", 36 linhas, `public/` | onda de criação, média, rota do meio, 17:38:27 | sim |
| `e44da80` | "/curso: links…", 26 linhas, 17:38:33 | entra na onda que sai às 17:38:57 (cadência de 30 s depois da anterior) | sim, com 24 s de atraso escritos na regra |
| `a710a50` | "Conversão… no clique em Comprar", 30 linhas | onda de criação, pequena (até 30 linhas), rota do meio | sim |
| `a710a50` (fim da leva) | último commit antes de 2 h sem commit | push deduzido: 2 ondas (3 commits) no meio e 1 em baixo | sim; é dedução, marcada no envelope |
| `ad93baa` | "Integração PostgreSQL…", 392 linhas, 244 sem a trava de dependências, mais em `server/` | onda de criação, média (até 300), rota do meio (`server/` é o 4º projeto a aparecer e vai para a rota com menos projetos; empate, o meio) | sim |
| `6bf31ca` | "Mundos: motor de cenários…", 1.318 linhas, `public/` | onda de criação, grande, rota do meio | sim |
| `c5f3e1d` | terceiro commit do autor, os três `feat` | "agora é arquimago" | sim |

- O histórico não tem teste, tarefa, CI nem publicação: nenhuma torre cai, nenhum Núcleo. É a regra ("nenhum lance sem fato"), não defeito.
- Quem aparece só como código opaco (`g1sh7k6g`, `g1yupt11`): nenhum nome nem e-mail na saída.

## Prova

- `/hd/home/obra/iaorg-apoio/partida/r1/historico-git.txt` (placar no fim: 56 ondas, 56 commits cruzaram).
- `git show --numstat` dos dez commits acima.
- `node scripts/test-partida.mjs`: "git: o histórico vira commits, PR mesclado, desfeito e um push deduzido por leva, com quem opaco".

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `docs/arena/equipes/partida.md` | 10. Dados reais | 9 | roda sem erro e os dez lances batem; a frente de trabalho pela pasta mais mexida erra o caso `121a9b2`, e o push é dedução |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Frente de trabalho pelo prefixo do assunto quando existir ("Landing:", "Arena:") antes da pasta | AR-PART-045 |
| 2 | Ler a hora real do push do reflog do remoto, quando a fonte tiver acesso, e deixar a dedução só como último recurso | AR-PART-045, AR-DADO |
