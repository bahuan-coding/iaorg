# Voto: `partida`, rodada 3

- **Data e hora:** 01/12/2026, noite (-03)
- **Quem votou:** quem construiu (pré-voto). Ficou abaixo de 9,5. É a terceira rodada seguida com pré-voto abaixo de 9,5: pela seção 7, item 1, de [`../equipes/LEIA.md`](../equipes/LEIA.md), a direção chama o júri assim mesmo.
- **O que foi julgado:** o pedido [`../equipes/partida-rodada-3.md`](../equipes/partida-rodada-3.md), que é o voto do júri ([`partida-juri-rodada-2.md`](partida-juri-rodada-2.md)): `AR-PART-010`, `AR-PART-014`, `AR-PART-016`, `AR-PART-022`, `AR-PART-038`, `AR-PART-043`, `AR-PART-045`. Pasta de trabalho sem commit. Regras na versão 3, pedida por configuração; a padrão segue a 2 e toca byte a byte igual (estado e lances de 15 cenários, `r3/antes/assinaturas-v2.txt` contra `r3/depois/assinaturas-v2.txt`).
- **Régua usada:** `docs/arena/equipes/partida.md`, seção "Régua do voto"
- **O que se usou de prova:** `/hd/home/obra/iaorg-apoio/partida/r3/` (abaixo, `R3/`): os roteiros do júri rodados antes (`antes/`) e depois (`depois-v2/`, `depois-v3/`), a bateria inteira (`02-test-partida.txt`), o RPG (`01-test-rpg.txt`), o histórico do git na versão 3 (`13-git-v3.txt`, `31-dez-lances-git-v3.txt`), a densidade gerada (`41-densidade-gerada.txt`) e as assinaturas
- **Modelo e formato:** um agente (Opus) nos três papéis de quem constrói. A nota de partida de cada critério é a do júri; um critério só sobe com o roteiro do júri rodado antes e depois, e no máximo um ponto.

## Defeito do júri → o que mudei → prova

| Defeito do júri (critério) | O que mudei | Prova (antes → depois) |
|---|---|---|
| `quem`/`projeto` = `__proto__` escrevem em `Object.prototype` e em `Object` (9) | a porta do envelope, em todas as versões: `quem`, `projeto` e ids são códigos opacos (texto ou número, aparados, nunca nome interno do JavaScript); nada muda antes de o envelope inteiro valer; o mesmo na configuração | `R3/antes/20-quebra.txt` (cinco propriedades em `Object.prototype`) → `R3/depois-v2/20-quebra.txt` ("quem inválido", nada sujo); teste "abuso, ataque __proto__" |
| `seq` 1e300 deixa a partida surda (9) | `seq` inteiro seguro, não negativo, salto máximo de um milhão, gravado só depois de o envelope valer | "A PARTIDA FICA SURDA" → "seq inválido … segue"; teste "abuso, ataque seq 1e300" |
| `em` 200 anos à frente; 8,64e15 custa 1,9 s (9) | `em` número; salto máximo de 400 dias à frente do relógio; os lances do tempo entram sem espalhar argumentos (o estouro de pilha some) | 186 ms e 3 463 ms → 0 ms, relógio parado; teste "abuso, ataque em 200 anos" |
| heróis forjados sem teto (9, achado da equipe) | no máximo 200 heróis por partida | teste "abuso, ataque heróis forjados" |
| `tarefa_concluida` sem id, 44 vezes, vence (9, 10, 1) | versão 3: tarefa sem id não conta; marco e vitória só pelo `objetivo` informado, com o id do objetivo; o Núcleo só com `objetivo { fim: vitoria }` | `R3/depois-v3/20-quebra.txt` casos 3, 4, 4b, (f), (g): nada cai sem objetivo; testes "abuso, ataque tarefa sem id", "marco informado" |
| o mesmo commit com seq novo vira onda nova (9) | versão 3: commit com `ref` já visto não vira onda | 5 ondas → 1; teste "abuso, ataque mesmo commit" |
| nenhum teto por minuto fora de commit e frequentes (9, 6) | versão 3: 6 lances por minuto por herói e 6 dos eventos do time; a sequência que cresce tem lance a cada 30 s | `R3/antes/20-quebra.txt` rajada: de 100 a 198 lances num minuto → `R3/depois-v3/20-quebra.txt`: no máximo 6 em todos os tipos; teste "abuso, ataque rajada" |
| a torre cai em rota vazia (5, 1, 2) | versão 3: a torre do marco cai numa rota onde uma onda nossa chegou ao cerco, de fora para dentro em cada rota; o Núcleo depois de uma rota inteira; sem rota assim, a queda espera a primeira onda; na vitória as rotas vazias ficam de pé | `R3/antes/40-densidade.md` (6 ou 7 torres sem onda nos perfis sozinhos) → `R3/depois-v3/40-densidade.md` (0 nas 23 linhas); teste "torre com trabalho"; propriedade com a regra |
| `trabalho_longo` é eco (6) | versão 3: sai; a densidade de todas as versões é medida sem ele, nas oito sementes, e o veredito sai das oito | `docs/arena/PARTIDA.md`, seção de densidade; `R3/41-densidade-gerada.txt` |
| 37% a 51% dos `torre_dano` não mudam a vida (6, 10) | versão 3: `torre_dano` só sai quando a vida muda | "9 de 22", "94 de 185" → "0 de …" em todas as linhas de `R3/depois-v3/40-densidade.md`; teste "lance com efeito"; propriedade |
| PR mesclado por squash invisível; três tipos errados; push deduzido sem marca (10) | versão 3 do git: o tipo pesa as linhas por tipo de arquivo antes das palavras do assunto; "(#N)" é squash (push e PR deduzidos, marcados); o lance do push leva `deduzido: true`; o PR entrega a onda que ainda marcha quando ela chega | `R3/31-dez-lances-git-v3.txt`: `00f9823` e `ecd1ebd` saem como criação, `ed9ce73` como escribas; 13 squash, `entregues: 18`; teste "git (versão 3)" |
| o PR do Beto entrega a onda da Ana (3) | versão 3: o cerco guarda quem trouxe cada onda; o PR entrega ou faz recuar só as do herói dele | "entregues=2; Ana 0" → "entregues=1; Ana 1"; teste "cerco por herói" |
| 3 defeitos plantados escaparam (11) | testes que os pegam (CI verde abate só as do CI; o fix de um não abate o teste do outro; ondas que se juntam) e os três entram nos defeitos plantados da bateria | `R3/02-test-partida.txt`, "mutante pego: júri: …" |
| regras escondidas (4) | duas linhas novas na tabela pública: ondas que se juntam; teto de 8 falhas por rota; e a linha da porta | `docs/arena/PARTIDA.md`; testes "ondas que se juntam", "teto de falhas" |
| lanterna para quem saiu (1); Guardião vencido sem ninguém no placar (1) | versão 3: lanterna só para quem está na arena; sem herói, fora do placar | casos (a) e (j) |
| commit desfeito no quartel (1) | versão 3: sai da onda que se forma | caso (b) |
| a mana fecha a pausa de feriado (3) | versão 3: a mana só fecha a pausa que ela abriu | forjado 7 |
| ninguém vê o herói ir à cova (2, 5) | versão 3: `heroi_trabalha { modo: guardiao, cova }` | legível 5 |
| o defeito plantado "o herói só sai com 30 min" não mediu: o relógio andava de 1 em 1 ms (11, 7) | o próximo prazo só conta prazos à frente do relógio (todas as versões; a 2 segue byte a byte igual) | o mutante parecido da bateria ("descanso com o dobro do tempo") levava 1 021 s e agora leva 0,4 s; a bateria inteira caiu de 18 min para 27 s (`R3/02-test-partida.txt`) |
| "amanhece no mapa" às 17:52 (item 6) | versão 3: o primeiro `dia`/`noite` leva `inicio: true` ("é dia no mapa") | legível 7 |

## Notas por critério

A partida de cada papel é o olho do júri mais perto dele: designer de sistemas ← o menor entre o olho 1 e o olho 4; engenheiro de regras ← olho 3; engenheiro de testes ← olho 2. Entre parênteses, a nota do júri.

| Critério | Designer de sistemas | Engenheiro de regras | Engenheiro de testes | Por que sobe (ou não) |
|---|---|---|---|---|
| 1. Verdade | 9 (8,5) | 8,5 (8) | 8,5 (8,5) | marco e vitória informados, lanterna e desfeito no quartel consertados (antes e depois); `onda_cruza` ainda sai no push e o terceiro incidente segue sem lance |
| 2. A tabela da direção | 9 (8,5) | 8,5 (8,5) | 8,5 (8) | a linha 8 deixa de ser conta de tarefas na versão 3, e ir à cova tem lance; os cinco lances que divergem de `INTERFACES.md` seguem (é da direção) |
| 3. O que faltava | 9,5 (9) | 9 (8,5) | 9 (9) | pausa com causa e cerco por herói, antes e depois |
| 4. Cabe numa linha | 9 (8,5) | 9 (9) | 8,5 (8,5) | as regras escondidas entraram na tabela; a linha 10 segue com exceção dentro de exceção |
| 5. A língua do gênero | 8 (7,5) | 9 (8,5) | 8,5 (8) | torre em rota vazia: 0 em 23 cenários, e a ordem é por rota; o cerco de 60 tropas que não muda a torre e as tropas que atravessam o cerco seguem |
| 6. Densidade e ritmo | 7,5 (7) | 7,5 (7) | 7,5 (7) | eco fora, `torre_dano` sem efeito 0, teto por minuto, veredito nas oito sementes; mas a faixa NÃO fecha: deserto do herói de commits grandes de 32,9% (pior semente 35,5%) e do agente 27,7% (30,5%), o eco ainda é perto de 67% dos lances, e o time passa de 6 lances num minuto em até 2 minutos |
| 7. Determinismo | 9 (9) | 9,5 (9,5) | 9,5 (9,5) | sem mudança na 2 (o relógio não anda mais de 1 em 1 ms com prazo vencido); a 3 dá o mesmo estado duas vezes, por JSON e em três fusos (`R3/depois/assinaturas-v3.txt`, `R3/depois-v3/22-cadencia-fracionada.txt`). O compasso do cerco e o `Date.now()` padrão de `public/rpg.js` não foram mexidos |
| 8. Sem comparar pessoas | 8,5 (8,5) | 8,5 (8,5) | 9 (9) | sem mudança |
| 9. Contra abuso | 7,5 (6,5) | 7,5 (6,5) | 8 (7) | os cinco caminhos fechados com teste com o nome do ataque e defeito plantado; mas tarefa sem id, commit repetido e o teto por minuto só valem na versão 3, que não é a padrão; "só fonte autenticada" segue sendo de outra camada |
| 10. Dados reais | 8 (7,5) | 8 (7) | 8,5 (7,5) | squash, os três tipos e a marca do push, antes e depois; o git segue sem derrubar torre (não tem objetivo) e dois e-mails seguem sendo dois heróis |
| 11. Testes e documento | 9 (8,5) | 9 (8,5) | 9,5 (9) | os 3 defeitos do júri pegos; 33 defeitos plantados (14 antigos, 3 do júri, 16 novos); `PARTIDA.md` gerado, com a seção da versão 3 e a densidade das oito sementes |

## Nota de cada papel

Média dos critérios, arredondada para baixo em meio ponto; com critério abaixo de 9, a nota do papel é a desse critério (o mais baixo).

| Papel | Média | Trava | Nota |
|---|---|---|---|
| Designer de sistemas | 8,55 → 8,5 | critério 6 (7,5) e 9 (7,5) | **7,5** |
| Engenheiro de regras | 8,55 → 8,5 | critério 6 (7,5) e 9 (7,5) | **7,5** |
| Engenheiro de testes | 8,64 → 8,5 | critério 6 (7,5) | **7,5** |

## Resultado

- **Mediana:** 7,5
- **Menor voto:** 7,5
- **Reprovado no pré-voto.** Sobe 0,75 sobre o júri da rodada 2 (6,75), com prova; não chega a 9.

## As três correções que mais sobem a nota

1. **Densidade (critério 6), que trava os três papéis.** A faixa de 25% de deserto não fecha para um herói sozinho (32,9% a 35,5% no perfil de commits grandes, 27,7% a 30,5% no agente), e o eco (habilidade, trabalha, descansa) é perto de 67% dos lances. Ou a direção aceita a faixa proposta (até 40% para herói sozinho, escrita com o número verdadeiro) ou o cerco precisa ter efeito de mapa (a muralha que cede muda a torre). Prova: `R3/41-densidade-gerada.txt`.
2. **A versão 3 como padrão (critérios 9, 1, 5, 10).** A porta vale nas duas versões, mas tarefa sem id, commit repetido, teto por minuto, marco informado e torre só onde houve trabalho estão na 3, que só se pede por configuração. Virar a padrão é decisão da direção, com o time do elenco (que grava em cima da 2).
3. **O que o voto apontou e ficou de fora:** `onda_cruza` quando a onda cruza de fato (e não no push); o terceiro incidente simultâneo; o compasso do cerco quando a torre cai com a onda esperando; o `Date.now()` padrão em `ganhar` e `hojeDe`; dois e-mails da mesma pessoa.

## Para o dono conferir (prova humana)

| Item | O que falta ouvir ou testar | A prova de máquina que ficou no lugar |
|---|---|---|
| Uma frente só | Na versão 3, numa empresa de um projeto só, caem as três torres da rota com trabalho e as duas do Núcleo; as seis das rotas vazias ficam de pé até o fim. É isso, ou elas devem cair na vitória? | `R3/depois-v3/40-densidade.md` (0 torres em rota sem onda); teste "torre com trabalho" |
| O marco | A versão 3 trata o marco como fato informado pelo evento `objetivo`; a simulação faz o papel do servidor | testes "marco informado", "abuso, ataque tarefa sem id" |
| O squash | A importação do git na versão 3 lê "(#N)" no fim do assunto como PR mesclado por squash | `R3/31-dez-lances-git-v3.txt` |
| A faixa do deserto | Aceitar até 40% para herói sozinho, com o número verdadeiro escrito | `docs/arena/PARTIDA.md`, seção de densidade |

## Pedidos a outras equipes

- À direção: decidir quando a versão 3 vira a padrão (`VERSAO_REGRAS` em `public/arena/partida/regras.js`), junto com o time do elenco; decidir a faixa do deserto para herói sozinho; acertar a seção 3 de `docs/arena/INTERFACES.md` com o que a partida emite (`reuniao`, `pressao`, `partida_fim`, `onda_recua`, descanso), e registrar os campos novos da versão 3: `onda_cruza.deduzido`, `onda_chega.entregue`, `cerco.aCaminho`, `onda_recua.de: quartel`, `heroi_trabalha.modo: guardiao` com `cova`, `dia`/`noite` com `inicio`.
- Ao time do elenco: o renderizador recebe, só na versão 3, os campos acima; `heroi_trabalha { modo: guardiao }` quer dizer o herói na cova do rio.
- A quem cuida de `public/arquetipos.js`: em `classificarCommit`, `/\b(doc…)/` casa com "Docker", e "versão"/"testes" decidem commits de milhares de linhas; a importação do git contorna isso na versão 3 (`classificarPorLinhas`, em `git.js`), mas a função original segue igual.
- Aos dados (`AR-DADO-033`): o evento `objetivo { id, marcos, cumpridos, progresso, fim }` informado pelo servidor, que a versão 3 exige.

## Para o roadmap

- Itens que passam a "feito": nenhum (o pré-voto não aprova).
- Seguem "em obra": `AR-PART-001` a `AR-PART-045`.
