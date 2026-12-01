# Voto: `partida`, rodada 4

- **Data e hora:** 01/12/2026, das 15h37 às 16h00 (-03, conferidas com `date`)
- **Quem votou:** quem construiu (pré-voto). Ficou abaixo de 9,5. Ao fim desta rodada a direção chama o júri (pedido da rodada 4).
- **O que foi julgado:** o pedido [`../equipes/partida-rodada-4.md`](../equipes/partida-rodada-4.md): a partida de demonstração, os nomes para quem assiste, a travessia de fato, `classificarCommit` e o resto do voto do júri (terceiro incidente, compasso do cerco, `Date.now()` em `public/rpg.js`, a tabela do que a versão 2 deixa aberto). Pasta de trabalho sem commit. A padrão segue a 2.
- **Régua usada:** `docs/arena/equipes/partida.md`, seção "Régua do voto"
- **O que se usou de prova:** `/hd/home/obra/iaorg-apoio/partida/r4/` (abaixo, `R4/`): a bateria (`02-test-partida.txt`), o RPG (`01-test-rpg.txt`), a estação (`03-test-station.txt`), a vitrine (`04-test-vitrine.txt`), a demonstração em texto (`10-demonstracao.txt`, `11-demonstracao-nomes.txt`), os roteiros do júri rodados de novo (`depois-v2/`, `depois-v3/`, comparados com `../r3/depois-v2/` e `../r3/depois-v3/`), as assinaturas da 2 (`assinaturas-v2.txt` contra `../r3/depois/assinaturas-v2.txt`), a classificação contra o `git log` (`32-classificar-commit-git.txt`) e a densidade gerada (`41-densidade-gerada.txt`)
- **Modelo e formato:** um agente (Opus) nos três papéis de quem constrói. A nota de partida de cada critério é a do júri da rodada 2; um critério só sobe com prova e no máximo um ponto acima do júri.

## Pedido → o que mudei → prova

| Item do pedido | O que mudei | Prova |
|---|---|---|
| 1. A partida de demonstração (**pronta às 15h42**) | `partidaDeDemonstracao()` em `fonte-simulada.js`, exportada pelo `index.js` com `ESCALA_DEMONSTRACAO` (1). Versão 3 na gravação; cinco heróis com nome de exibição em três projetos; 7 min 12 s, das 16h00 às 16h07; choque 2 contra 2 no rio do meio; 2 a 3 ondas por rota ao mesmo tempo; 11 torres por 6 marcos informados, de fora para dentro em cada rota; Guardião com 4 heróis; 2 supremas; mensageiro; reunião; Núcleo às 16h07. Determinística | `R4/11-demonstracao-nomes.txt`; nove testes "demonstração: …" |
| 2. Nomes para quem assiste | `frase(l, opcoes)` com `{ nome, heroiTitulo }` (mapa ou função); `nomeDoHeroi` e `nomesDaGravacao(g, retrato)`; com nome ou título, o código não aparece; sem eles, a frase de antes (1 734 frases iguais) | teste "nomes para quem assiste" |
| 3. `onda_cruza` quando cruza | versão 3: o push libera as ondas; o lance sai quando a onda passa o meio do rio (0,5), na hora exata, causa no push; as do mesmo push em 60 s saem num lance; presa no choque, só depois do abate | `R4/depois-v3/20-quebra.txt`, legível 1 (antes: lance no push com a onda presa em 0,38; depois: nenhum); teste "v3, travessia"; mutante |
| 4. `classificarCommit` | `doc(?!ker)`; terceiro argumento opcional `{ mais, menos }`: num commit grande, "testes" e "versão" no assunto não decidem. A cópia do hook segue igual na tabela de paridade | `R4/03-test-station.txt` (tudo certo); `R4/32-classificar-commit-git.txt` (`cb93f90` deixa de ser documento); teste "classificarCommit" |
| 5a. Terceiro incidente | versão 3: `guardiao_surge { espera: true, fila }` e, fechado antes de surgir, `guardiao_vencido { espera: true }` | `R4/depois-v3/20-quebra.txt`, caso (c); teste "v3, o terceiro"; mutante |
| 5b. Compasso do cerco | versão 3: as ondas andam em passos fixos de 1 s alinhados ao relógio; a vez no compasso conta da chegada exata; a onda que volta a marchar perde a vez | a demonstração tinha 0,4 s de diferença entre cadências; agora 0 em 16, 333, 1 000 e 7 919 ms; `R4/depois-v3/22-cadencia-fracionada.txt` (0 diferenças em todos os cenários); teste "v3, o compasso"; dois mutantes |
| 5c. `Date.now()` em `public/rpg.js` | `ganhar` e `hojeDe` sem valor padrão; sem a hora, nada entra e a ficha não muda | `R4/01-test-rpg.txt`, verificação nova |
| 5d. O que a versão 2 deixa aberto | seção nova em `PARTIDA.md`, gerada de `ABERTO_NA_V2`: dez caminhos, cada um com a linha da versão 3 que o fecha | `docs/arena/PARTIDA.md` |
| Densidade | o veredito usa a faixa da direção (time 25%, herói sozinho 40%) | `R4/41-densidade-gerada.txt`: desertos dentro da faixa nas oito sementes; fora só os minutos com mais de 6 lances |

## Notas por critério

A partida de cada papel é o olho do júri mais perto dele: designer de sistemas ← o menor entre o olho 1 e o olho 4; engenheiro de regras ← olho 3; engenheiro de testes ← olho 2. Entre parênteses, a nota do júri.

| Critério | Designer de sistemas | Engenheiro de regras | Engenheiro de testes | Por que sobe (ou não) |
|---|---|---|---|---|
| 1. Verdade | 9 (8,5) | 9 (8) | 9 (8,5) | a travessia na hora em que acontece e o terceiro incidente com lance, além do que a rodada 3 consertou; tudo só na versão 3 |
| 2. A tabela da direção | 9 (8,5) | 8,5 (8,5) | 8,5 (8) | sem mudança nesta rodada; o contrato ganhou os campos da 3, mas `reuniao`, `pressao` e `partida_fim` seguem divergindo do código |
| 3. O que faltava | 9,5 (9) | 9 (8,5) | 9 (9) | sem mudança |
| 4. Cabe numa linha | 9 (8,5) | 9 (9) | 8,5 (8,5) | as três linhas novas cabem; a linha 10 segue com exceção dentro de exceção |
| 5. A língua do gênero | 8,5 (7,5) | 9 (8,5) | 8,5 (8) | a demonstração tem o esqueleto do gênero inteiro de dia; o cerco que não mexe na torre e o primeiro marco aos 1:41 seguem |
| 6. Densidade e ritmo | 8 (7) | 8 (7) | 8 (7) | desertos dentro da faixa decidida nas oito sementes; ainda há até 2 minutos com mais de 6 lances no time (e 1 no perfil de pequenos, na 3), máximo 8 |
| 7. Determinismo | 9,5 (9) | 9,5 (9,5) | 9,5 (9,5) | na 3, a cadência não muda nada; sem `Date.now()` em `rpg.js`; mas a 2, a padrão, segue com os 317 ms do júri |
| 8. Sem comparar pessoas | 8,5 (8,5) | 8,5 (8,5) | 9 (9) | sem mudança |
| 9. Contra abuso | 7,5 (6,5) | 7,5 (6,5) | 8 (7) | os caminhos abertos na 2 estão escritos na tabela pública, mas seguem abertos na padrão |
| 10. Dados reais | 8,5 (7,5) | 8 (7) | 8,5 (7,5) | `classificarCommit` acertou o Docker e os commits grandes; o git segue sem derrubar torre e dois e-mails seguem dois heróis |
| 11. Testes e documento | 9 (8,5) | 9 (8,5) | 9,5 (9) | 37 defeitos plantados, todos pegos (4 novos); um teste por item; `PARTIDA.md` gerado |

## Nota de cada papel

Média dos critérios, arredondada para baixo em meio ponto; com critério abaixo de 9, a nota do papel é a desse critério (o mais baixo).

| Papel | Média | Trava | Nota |
|---|---|---|---|
| Designer de sistemas | 8,73 → 8,5 | critério 9 (7,5) | **7,5** |
| Engenheiro de regras | 8,64 → 8,5 | critério 9 (7,5) | **7,5** |
| Engenheiro de testes | 8,73 → 8,5 | critério 6 e 9 (8) | **8** |

## Resultado

- **Mediana:** 7,5
- **Menor voto:** 7,5
- **Reprovado no pré-voto.** Igual à rodada 3 na mediana: o que trava é o critério 9, e ele só sobe quando a versão 3 virar a padrão.

## As três correções que mais sobem a nota

1. **A versão 3 como padrão (critérios 9, 1, 7 e 10).** Tudo o que esta rodada e a anterior fecharam (tarefa sem id, commit repetido, teto por minuto, marco informado, travessia, compasso, terceiro incidente) vale só quando a configuração pede a 3. É decisão da direção, depois da rodada 2 do elenco.
2. **O ruído do minuto (critério 6).** Na pior das oito sementes, o time ainda passa de 6 lances num minuto em 2 minutos de um mês (máximo 8), e o perfil de pequenos em 1 na versão 3. A causa é o encontro de lances de tempo de três heróis (onda que sai, travessia, abate) no mesmo minuto; o teto por minuto só segura os lances de evento.
3. **Dados reais e gênero (critérios 10 e 5).** O git não derruba torre (não tem `objetivo`), dois e-mails da mesma pessoa são dois heróis, e o cerco que engrossa não muda a torre.

## Pedidos a outras equipes

- À direção: decidir quando a versão 3 vira a padrão; registrar na seção 3 de `INTERFACES.md` os campos novos da versão 3 desta rodada: `onda_cruza.onda` (o lance sai quando a onda passa o rio), `guardiao_surge.espera` e `fila` (sem `cova`), `guardiao_vencido.espera`.
- Ao time do elenco: a demonstração é `partidaDeDemonstracao()`, versão 3, escala 1 (`ESCALA_DEMONSTRACAO`); os nomes vêm de `nomesDaGravacao(g, () => retrato)` em `texto.js`, ou de `frase(l, { nome, heroiTitulo })`. Na 3, `onda_cruza` chega segundos depois do push.
- A quem cuida da vitrine: `node scripts/test-vitrine.mjs` falha em 2 conferências ("retrato só com as chaves do contrato", "cada agente só com as chaves permitidas") também com `rpg.js` e `arquetipos.js` do HEAD: vem do trabalho em curso em `server/`, não da partida.
- A quem cuida do hook da estação: a cópia de `classificarCommit` em `plugins/iaorg/hooks/estacao.mjs` não tem o conserto do Docker nem o terceiro argumento; a tabela de paridade não cobre esses casos.

## Para o roadmap

- Itens que passam a "feito": nenhum (o pré-voto não aprova).
- Seguem "em obra": `AR-PART-001` a `AR-PART-045`.
