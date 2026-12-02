# Voto: `partida`, rodada 5

- **Data e hora:** 01/12/2026, das 19h59 às 20h53 (-03, conferidas com `date`)
- **Quem votou:** quem construiu (pré-voto), agora com quatro papéis: designer de sistemas, engenheiro de regras, engenheiro de testes e roteirista. Ficou abaixo de 9,5. Ao fim desta rodada a direção chama o júri (pedido da rodada 5).
- **O que foi julgado:** o pedido [`../equipes/partida-rodada-5.md`](../equipes/partida-rodada-5.md) (a versão 3 vira a padrão, a tabela pública, o ruído do minuto, os apelidos, a etiqueta do git) e as três ordens do dono do produto da mesma noite: o nome vem sempre primeiro nas frases; o herói da configuração aceita nome, tipo, papel e epíteto, que vão ao retrato e às frases; a partida real de outra equipe usa esta API, só com acréscimo. Pasta de trabalho sem commit.
- **Régua usada:** `docs/arena/equipes/partida.md`, seção "Régua do voto" (o critério "Roteiro" ainda não estava na régua; o roteirista votou nos onze)
- **O que se usou de prova:** `/hd/home/obra/iaorg-apoio/partida/r5/` (abaixo, `R5/`): a bateria (`02-test-partida.txt`), o RPG (`01-test-rpg.txt`), a estação (`03-test-station.txt`), a vitrine (`04-test-vitrine.txt`), as assinaturas antes e depois (`05-assinaturas.txt`, `antes/`, `depois/`), os roteiros do júri sem pedir versão (`juri2-padrao/`), a demonstração com nomes (`10-demonstracao-nomes.txt`), a partida curta na 3 e na 4 (`11-curta-v3.txt`, `11-curta-v4.txt`), o dia comprimido (`12-dia.txt`), o git (`13-git.txt`), o ruído do minuto (`30-ruido-v3.txt`, `30-ruido-v4.txt`, `31-jogo-por-minuto-v3.txt`) e a densidade gerada (`41-densidade-gerada.txt`)
- **Modelo e formato:** um agente (Opus) nos quatro papéis de quem constrói. A nota de partida de cada critério é a do júri da rodada 2; um critério só sobe com prova e no máximo um ponto acima do júri.

## Pedido → o que mudei → prova

| Item do pedido | O que mudei | Prova |
|---|---|---|
| 1. A 3 é a padrão | `VERSAO_REGRAS = 3`: `novaPartida({})`, `gravar` sem versão e as fontes simuladas sem versão dão a 3. O dia comprimido traz a 2 por extenso (`regras: 2`, `config.versao: 2`); toda gravação da fonte simulada leva a versão por extenso. A importação do git, sem versão, é a da 3 | `R5/05-assinaturas.txt`: as 45 gravações das versões 1, 2 e 3 dão o mesmo estado e os mesmos lances que antes; teste "padrão: …" com as assinaturas gravadas às 20h05, antes da primeira mudança |
| Compatibilidade: a demonstração | nada nela mudou | os mesmos 118 lances nas mesmas horas (sha256 `b77df052…`, gravado às 20h02); só o estado dela guarda agora os nomes de exibição. Teste "demonstração: os mesmos lances…" |
| 2. A tabela pública | `REGRAS` descreve a 3 (marco informado, torre onde houve trabalho, travessia no rio, cerco por herói, o terceiro Guardião, a pausa avisada); a tabela da versão 2 que ficava aberta virou "Histórico"; `NAO_VIRA` da padrão | `docs/arena/PARTIDA.md`, gerado; teste "tabela pública" |
| 3. O ruído do minuto | versão 4 (a 3 inteira, mais o minuto do time): a presença (trabalhar fora da cova, descansar), a troca de classe e a sequência que fecha saem no fim do minuto, juntadas por tipo (`n`, `herois`, `causas`), só no espaço que sobra dos 6; o mesmo item de vários heróis no mesmo instante é um lance; o lance de jogo nunca é cortado. Não entrou na 3: mudaria a demonstração (13 a 18 lances por minuto) | na 4, 0 minuto com mais de 6 nos 32 meses (pior 6); na 3, 10 (pior 8): `R5/30-ruido-v4.txt`, `R5/30-ruido-v3.txt`; testes "minuto do time (versão 4): …" (cinco) e "meta do minuto (versão 4)" |
| 4. Dois e-mails, um herói | `herois[].apelidos` na configuração (todas as versões; sem ela, o estado é o de antes, byte a byte); no git, `gitParaEnvelopes(commits, { herois })` com os e-mails do elenco, que nunca saem da importação (a gravação leva só os códigos) | testes "apelidos: …" e "apelidos no git: …" |
| 5. A etiqueta derruba torre | no git (3 em diante): cada etiqueta de versão de um commit do histórico vira `objetivo` informado; com o objetivo na configuração, a dada em `objetivo.etiqueta` ou a última é a vitória; sem objetivo, o último trecho fica de pé; sem etiqueta, `nota` diz que nenhuma torre cai, e a partida em texto a imprime | este repositório não tem etiqueta: `R5/13-git.txt` (a nota na segunda linha); teste "etiqueta de versão no git: …" |
| a. O nome primeiro | `nomeDoHeroi` devolve só o nome, sempre; a entrada diz "Ana entra na arena na rota do meio: classe Baluarte, nível 4"; a troca diz "Ana passa à classe Arquimago" | `R5/10-demonstracao-nomes.txt`; teste "nomes para quem assiste: …"; defeito plantado "Nome (Classe)" pego |
| b. O elenco real | `config.herois[]` aceita `nome`, `tipo` (pessoa ou agente; agente liga `agente`), `papel` e `epiteto`, que vão ao retrato e às frases (`nomesDaGravacao` traz papel e epíteto); `config.time` (o nome e a marca da empresa, caminho do próprio site) vai a `retrato().time`, nunca a lance | teste "elenco: …" |
| c. A partida real | só acréscimo: nenhuma função ou campo saiu ou mudou de nome | a partida real (fora do git) toca com a API nova: 587 envelopes, 440 lances, nenhum recusado pela porta, nenhuma frase com código cru ou com a classe entre parênteses |
| Conferência | `node --check` em cada arquivo; os roteiros do júri sem pedir versão | `R5/00-check.txt`; `R5/02-test-partida.txt` (101 testes com nome, a propriedade com 451.481 lances em 10.000 sequências das versões 2, 3 e 4, 49 defeitos plantados, todos pegos, 56 s); `R5/01-test-rpg.txt` (72); `R5/03-test-station.txt` (78); `R5/juri2-padrao/` |

## Notas por critério

A partida de cada papel é o olho do júri mais perto dele: designer de sistemas ← o menor entre o olho 1 e o olho 4; engenheiro de regras ← olho 3; engenheiro de testes ← olho 2; roteirista ← o menor entre o olho 2 e o olho 3. Entre parênteses, a nota do júri.

| Critério | Designer de sistemas | Engenheiro de regras | Engenheiro de testes | Roteirista | Por que sobe (ou não) |
|---|---|---|---|---|---|
| 1. Verdade | 9 (8,5) | 9 (8) | 9 (8,5) | 8,5 (8) | na padrão, os casos a, b, c, f, g e j do júri fecham; seguem dois lances que se contradizem no mesmo segundo ("vai à cova" e "trabalha na rota"), que só a 4 tira |
| 2. A tabela da direção | 9 (8,5) | 9 (8,5) | 8,5 (8) | 8,5 (8) | a tabela pública descreve a regra que roda por padrão; `reuniao`, `pressao` e `partida_fim` seguem divergindo do contrato |
| 3. O que faltava | 9,5 (9) | 9,5 (8,5) | 9,5 (9) | 9 (8,5) | apelidos, etiqueta, elenco real e a marca da empresa, cada um decidido, escrito e testado |
| 4. Cabe numa linha | 9 (8,5) | 9,5 (9) | 9 (8,5) | 9 (8,5) | a linha 10 sem exceção dentro de exceção ("a primeira cova livre, ou espera a vez"); as linhas novas cabem |
| 5. A língua do gênero | 8,5 (7,5) | 9 (8,5) | 8,5 (8) | 8,5 (8) | na padrão a torre só cai onde houve onda; mas cai também onde o cerco recuou, e o cerco que engrossa segue sem mexer na torre |
| 6. Densidade e ritmo | 8 (7) | 8 (7) | 8 (7) | 8 (7) | desertos dentro da faixa nas oito sementes, sem o eco; o ruído do minuto (até 2 minutos com 7 ou 8 lances) só sai na 4 |
| 7. Determinismo | 9,5 (9) | 9,5 (9,5) | 9,5 (9,5) | 9,5 (9,5) | a padrão não depende mais da cadência de `avancar` (os roteiros do júri: 0 diferença em todas as cadências) |
| 8. Sem comparar pessoas | 8,5 (8,5) | 8,5 (8,5) | 9 (9) | 8,5 (8,5) | sem mudança: o nível por herói segue (linha 1 da direção); o retrato ganhou nome e papel, não contagem |
| 9. Contra abuso | 7,5 (6,5) | 7,5 (6,5) | 8 (7) | 7,5 (6,5) | os cinco caminhos do júri fecham na padrão, sem pedir versão; a nota não passa de um ponto acima da do júri; a rajada de muitos heróis no mesmo segundo segue sem teto do time |
| 10. Dados reais | 8,5 (7,5) | 8 (7) | 8,5 (7,5) | 8 (7) | a importação padrão pesa as linhas, vê o squash, a etiqueta e os apelidos; este repositório não tem etiqueta, então a partida do git segue sem torre caída, e diz isso |
| 11. Testes e documento | 9,5 (8,5) | 9,5 (8,5) | 9,5 (9) | 9 (8,5) | 49 defeitos plantados, todos pegos (12 novos); as assinaturas antigas e a da demonstração no teste; a propriedade nas três versões |

## Nota de cada papel

Média dos critérios, arredondada para baixo em meio ponto; com critério abaixo de 9, a nota do papel é a desse critério (o mais baixo).

| Papel | Média | Trava | Nota |
|---|---|---|---|
| Designer de sistemas | 8,82 → 8,5 | critério 9 (7,5) | **7,5** |
| Engenheiro de regras | 8,82 → 8,5 | critério 9 (7,5) | **7,5** |
| Engenheiro de testes | 8,82 → 8,5 | critérios 6 e 9 (8) | **8** |
| Roteirista | 8,55 → 8,5 | critério 9 (7,5) | **7,5** |

## Resultado

- **Mediana:** 7,5
- **Menor voto:** 7,5
- **Reprovado no pré-voto.** Igual à rodada 4 na mediana: o critério 9 só passa de 7,5 com o voto do júri (a calibração não deixa subir mais de um ponto acima dele), e o 6 só chega à faixa na versão 4.

## As três correções que mais sobem a nota

1. **Chamar o júri (critério 9, e com ele os critérios 1, 7 e 10).** Tudo o que o júri achou aberto na rodada 2 está fechado na padrão, e os roteiros dele, rodados sem pedir versão, mostram isso (`R5/juri2-padrao/`). Só o júri tira a trava de um ponto.
2. **Virar a padrão para a 4 (critério 6, e o 1 com a cova).** Uma linha (`VERSAO_REGRAS`). Antes, o elenco precisa ler o lance que junta heróis (`herois`, `n`) e a presença que sai no fim do minuto; a demonstração e a partida real pedem a 3 na gravação e não mudam.
3. **A rota cujo cerco recuou (critérios 5 e 1).** Numa versão nova: o cerco que recua sem mesclar (e o commit desfeito no cerco) deixa de contar como trabalho na rota, e a torre do marco não cai nela.

## Pedidos a outras equipes

- À direção: (1) decidir se a padrão vira a 4; a regra do minuto entrou como versão nova porque, dentro da 3, mudaria a demonstração (AR-PLAT-022); (2) registrar na seção 3 de `INTERFACES.md` os acréscimos desta rodada: na 4, `herois`, `n` e `causas` nos lances que juntam heróis (`heroi_trabalha`, `heroi_descansa`, `item`), e a presença com a hora do fim do minuto; no retrato, `herois[].nome`, `tipo`, `papel`, `epiteto` e `time`; na configuração, `herois[].tipo`, `papel`, `epiteto`, `apelidos` e `time`; e, na seção 7, que `regras` é obrigatória (toda gravação nossa já a leva).
- Ao elenco: a placa do herói (`public/arena/elenco/herois.js`) mostra "Nome · Classe"; com a ordem do dono, a placa mostra o nome, e a classe fica na ficha. `nomeDoHeroi` já devolve só o nome, com ou sem `comTitulo`. Se a página passar à 4: o lance pode trazer `herois` (vários heróis) e a presença chega no último milissegundo do minuto.
- À equipe da nossa história: para o retrato e as frases terem o elenco real, levar `tipo`, `papel` e `epiteto` em `config.herois[]` e `time: { nome, marca }` em `config` da gravação local; `apelidos` só se dois códigos forem da mesma pessoa; na parte do git, `gitParaEnvelopes(commits, { herois, etiquetas, objetivo })` (o e-mail fica na importação). A gravação de vocês toca sem erro com a API nova.
- A quem cuida da vitrine: `node scripts/test-vitrine.mjs` segue falhando nas mesmas 2 conferências da rodada 4 ("retrato só com as chaves do contrato", "cada agente só com as chaves permitidas"), do trabalho em curso em `server/`, não da partida.
- A quem cuida do hook da estação: a cópia de `classificarCommit` em `plugins/iaorg/hooks/estacao.mjs` segue sem o conserto do Docker e sem o terceiro argumento.

## Para o roadmap

- Itens que passam a "feito": nenhum (o pré-voto não aprova).
- Seguem "em obra": `AR-PART-001` a `AR-PART-046` e, de outras fases, `AR-JEIT-006`, `AR-JEIT-007`, `AR-JEIT-009`, `AR-JEIT-018`, `AR-INTR-016`, `AR-DESE-022` e `AR-PLAT-022`.
