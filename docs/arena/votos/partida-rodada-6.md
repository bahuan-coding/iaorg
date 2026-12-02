# Voto: `partida`, rodada 6

- **Data e hora:** 01/12/2026, das 21h25 às 21h58 (-03, conferidas com `date`)
- **Quem votou:** quem construiu (pré-voto), com quatro papéis: designer de sistemas, engenheiro de regras, engenheiro de testes e roteirista. Ficou abaixo de 9,5.
- **O que foi julgado:** a direção nova do dono do produto (01/12/2026, 21h20, no topo de [`../DIRECAO.md`](../DIRECAO.md)): as mecânicas da Arena são as nossas ações, não as do jogo. O pedido da rodada: `aplicar()` aceita os dezesseis tipos de ação do contrato e devolve um lance `acao` por envelope válido; as ações que mudam o estado; as frases; a tabela pública; os testes. Pasta de trabalho sem commit.
- **Régua usada:** `docs/arena/equipes/partida.md`, seção "Régua do voto" (os doze critérios)
- **O que se usou de prova:** `/hd/home/obra/iaorg-apoio/partida/r6/` (abaixo, `R6/`): a conferência de sintaxe (`00-check.txt`), o RPG (`01-test-rpg.txt`), a bateria (`02-test-partida.txt`), as assinaturas antes e depois (`05-assinaturas-diff.txt`, `antes/`, `depois/`), o som (`06-test-som.txt`), a sessão das ações (`10-acoes.txt`, `11-acoes-v4.txt`) e a gravação real tocada com o motor novo (`20-…` a `22-…`, só nesta máquina)
- **Modelo e formato:** um agente (Opus) nos quatro papéis de quem constrói. A nota de partida de cada critério é a do júri da rodada 2 ([`partida-juri-rodada-2.md`](partida-juri-rodada-2.md)); um critério só sobe com prova e no máximo um ponto acima do júri. O critério 12 (Roteiro) não tem nota do júri: fica em 9 no máximo.

## Pedido → o que mudei → prova

| Item do pedido | O que mudei | Prova |
|---|---|---|
| a. Os envelopes das ações | `public/arena/partida/acoes.js` (novo): o contrato dos dezesseis tipos (campos, faixas, listas, obrigatórios, padrões) e a porta. `aplicar()` confere a ação inteira antes de o relógio andar e devolve um lance `acao` com `acao` igual ao tipo, os campos na ordem do contrato, `quem`, `causa`, a `rota` da frente e `primeira` na primeira vez do tipo. Só número (aparado à faixa), opção da lista, sim ou não e código opaco (até 32 letras, algarismos, hífen ou sublinhado); texto livre, campo que o tipo não tem e `quem` que não é código recusam o envelope. O teto de 6 lances por minuto não corta ação; a porta recusa só mais de 120 ações num minuto, ou 40 do mesmo tipo | testes "ações: cada tipo…", "ações: texto livre…", "ações: rajada…" |
| b. As que mudam o estado | júri que fecha aprovado é marco: cai a torre de fora ainda de pé na rota da frente, uma por vez, nunca a do Núcleo (sem resultado no envelope, ele sai das notas: mediana 9,5 e nenhum voto abaixo de 9); `incidente` segue com o Guardião; `portao` muda o estado (fechado no começo; repetir não vira lance); `energia` e `troca_de_conta` vão a `retrato().acoes` (a ampulheta e os cristais; na pública, faixas); `convocacao` e `equipe_volta` mantêm as equipes em campo, por frente | testes "ações: júri…", "ações: equipes…", "ações: energia…", "ações: portão…", "ações: o teste antigo…" |
| c. As frases | `fraseDaAcao` em `texto.js`: quem faz primeiro (o nome da configuração; sem ele, o papel, nunca o código), seco; na primeira vez de cada tipo, a linha que explica (`EXPLICA`, exportada à parte para a tela) | teste "ações: frases…"; `R6/10-acoes.txt` |
| d. A tabela pública | `docs/arena/PARTIDA.md` gerado de novo: a seção "As nossas ações", com as dez regras e a tabela dos dezesseis tipos, sai de `regras.js` e `acoes.js`; a densidade das simulações não mudou | teste "tabela pública…" (confere também que cada tipo está na tabela) |
| e. Testes | onze testes novos; a propriedade de dez mil sequências agora sorteia as ações (às vezes com texto livre) e confere que lance `acao` só nasce de envelope de ação, que nenhuma ação vira mecânica do jogo e que a torre do júri nunca é do Núcleo; vinte defeitos plantados novos | `R6/02-test-partida.txt`: 112 testes, 363.188 lances conferidos, 69 defeitos plantados, todos pegos |
| Compatibilidade | as ações só aparecem quando a gravação as traz; o retrato só ganha `acoes` quando houve alguma; a rota da frente tem conta própria e nunca toma a vaga de um projeto | `R6/05-assinaturas-diff.txt` vazio (47 gravações, versões 1, 2 e 3, o git e a demonstração, estado e lances byte a byte); teste "ações: compatibilidade…" (ações enfiadas no meio do trabalho não mudam nenhum lance de jogo) |
| A partida real (outra equipe) | só acréscimo: nenhuma função ou campo saiu ou mudou de nome | a gravação local, já com as ações dela, toca: 616 ações em 13 tipos, nenhuma recusada (`R6/20-…`) |

## Decisões onde a direção não dizia (uma linha cada)

- `teste` com `passou` ou `falhou` é a bateria (ação); `teste { ok }` segue sendo o trabalho do herói; os dois juntos são recusados.
- Ações valem em todas as versões das regras: são fatos da empresa, não regra do jogo.
- A ação não cria herói nem renova a presença do herói: o elenco desenha o dono e a direção a partir de `config.herois`.
- A torre que o júri derruba conta nas torres do objetivo (o marco do objetivo que vem depois não derruba outra pelo mesmo número).
- A ação depois do fim da partida fica fora, como todo evento.
- Número fora da faixa é aparado; número em texto é recusado.
- Na versão pública, a janela e a semana da energia vão em faixas, como a mana.

## Notas por critério

A partida de cada papel é o olho do júri mais perto dele: designer de sistemas ← o menor entre o olho 1 e o olho 4; engenheiro de regras ← olho 3; engenheiro de testes ← olho 2; roteirista ← o menor entre o olho 2 e o olho 3. Entre parênteses, a nota do júri.

| Critério | Designer de sistemas | Engenheiro de regras | Engenheiro de testes | Roteirista | Por que sobe (ou não) |
|---|---|---|---|---|---|
| 1. Verdade | 9 (8,5) | 9 (8) | 9 (8,5) | 9 (8) | a propriedade cobre as ações: lance `acao` só de envelope de ação, nenhuma ação vira mecânica; segue, na 3, a cova e o "trabalha na rota" no mesmo segundo |
| 2. A tabela da direção | 9 (8,5) | 9 (8,5) | 8,5 (8) | 8,5 (8) | a tabela das ações da direção virou regra, teste e tabela gerada; `reuniao`, `pressao` e `partida_fim` seguem divergindo do contrato |
| 3. O que faltava | 9,5 (9) | 9,5 (8,5) | 9,5 (9) | 9,5 (8,5) | a colisão do `teste`, o portão repetido, a rajada, a frente sem projeto e o júri sem resultado, cada um decidido, escrito e testado |
| 4. Cabe numa linha | 9 (8,5) | 9,5 (9) | 9 (8,5) | 9 (8,5) | as dez regras novas cabem numa linha; a do júri leva uma cláusula (a torre conta no objetivo) |
| 5. A língua do gênero | 8,5 (7,5) | 9 (8,5) | 8,5 (8) | 8,5 (8) | sem mudança: as ações não são língua do gênero, por decisão; o júri que derruba a torre da frente é |
| 6. Densidade e ritmo | 7,5 (7) | 7,5 (7) | 7,5 (7) | 7,5 (7) | as simulações seguem na faixa; a partida real tem 11 minutos com mais de 6 ações (até 24), que a direção não deixa cortar e que ainda não se juntam |
| 7. Determinismo | 9,5 (9) | 9,5 (9,5) | 9,5 (9,5) | 9,5 (9,5) | os campos saem na ordem do contrato: as chaves do evento em outra ordem dão os mesmos lances |
| 8. Sem comparar pessoas | 8,5 (8,5) | 8,5 (8,5) | 9 (9) | 8,5 (8,5) | o retrato conta ações por tipo, não por pessoa; mas o lance leva `quem`, e uma soma dá quantas ordens cada um deu |
| 9. Contra abuso | 7,5 (6,5) | 7,5 (6,5) | 8 (7) | 7,5 (6,5) | a porta das ações recusa texto livre em todo campo, `quem` que não é código e a rajada, sem gastar o `seq`; a nota não passa de um ponto acima da do júri |
| 10. Dados reais | 8,5 (7,5) | 8 (7) | 8,5 (7,5) | 8 (7) | a gravação real entra sem nenhuma recusa; já no teto da calibração |
| 11. Testes e documento | 9,5 (8,5) | 9,5 (8,5) | 9,5 (9) | 9,5 (8,5) | 69 defeitos plantados, todos pegos (20 novos); a tabela das ações sai do código |
| 12. Roteiro | 9 (-) | 9 (-) | 9 (-) | 8,5 (-) | toda ação da tabela da direção liga a um lance com fato e hora; a única mecânica que nasce de ação é a torre do júri; `dia` e `noite` seguem sem ação nossa, e a tela ainda não mostra os lances novos |

## Nota de cada papel

Média dos critérios, arredondada para baixo em meio ponto; com critério abaixo de 9, a nota do papel é a desse critério (o mais baixo).

| Papel | Média | Trava | Nota |
|---|---|---|---|
| Designer de sistemas | 8,75 → 8,5 | critérios 6 e 9 (7,5) | **7,5** |
| Engenheiro de regras | 8,79 → 8,5 | critérios 6 e 9 (7,5) | **7,5** |
| Engenheiro de testes | 8,79 → 8,5 | critério 6 (7,5) | **7,5** |
| Roteirista | 8,62 → 8,5 | critérios 6 e 9 (7,5) | **7,5** |

## Resultado

- **Mediana:** 7,5
- **Menor voto:** 7,5
- **Reprovado no pré-voto.** O pedido da rodada está entregue; o que segura a nota é o abuso (só o júri tira a trava de um ponto) e a densidade, que a partida real piorou com as rajadas de ações.

## As três correções que mais sobem a nota

1. **Juntar a rajada de ações sem cortar nenhuma (critério 6).** Numa versão nova: as ações do mesmo tipo e da mesma frente a poucos segundos umas das outras saem num lance só, com `n`, a lista de causas e os campos de cada uma (14 convocações num minuto viram "a direção convoca 14 equipes"). A tela e o som ganham uma cena por rajada, e nenhum fato some.
2. **Chamar o júri (critérios 9 e 10, e com eles o 1 e o 7).** A calibração não deixa subir mais de um ponto acima do júri da rodada 2, e quatro critérios estão nesse teto.
3. **Fechar o contrato (critério 2).** Registrar em `INTERFACES.md` as seções 2 e 3 propostas abaixo, e alinhar `reuniao`, `pressao` e `partida_fim` ao contrato.

## Pedidos a outras equipes

- À direção: registrar na seção 2 de `INTERFACES.md` os dezesseis tipos de ação (os campos estão na tabela de `PARTIDA.md`, gerada de `acoes.js`) e, na seção 3, o lance `acao` e `retrato().acoes`; decidir se o marco que o júri aprova também chega como `objetivo` (hoje, os dois para o mesmo marco derrubam duas torres se o `objetivo` vier antes).
- À equipe da nossa história: a gravação de vocês passa inteira pela porta. Para o marco: mandem o `juri { fase: fecha }` e, se mandarem também o `objetivo`, que ele venha depois do júri. Campo novo só depois de entrar no contrato: a porta recusa campo que o tipo não tem.
- Ao elenco: o lance novo é `acao` (o tipo em `l.acao`); `primeira: true` pede a linha que explica (`EXPLICA` e `explicacaoDaAcao` em `texto.js`); as equipes em campo por frente, a energia, as contas, o portão e o plano estão em `retrato().acoes`; a torre do júri chega como `torre_cai` com a causa no júri. A partida real tem rajadas de até 24 ações num minuto.
- Ao som: `acao` já está no vocabulário (`LANCES`); a bateria do som passa.

## Para o roadmap

- Itens que passam a "feito": nenhum (o pré-voto não aprova).
- Seguem "em obra": `AR-PART-001` a `AR-PART-046` e, de outras fases, `AR-JEIT-006`, `AR-JEIT-007`, `AR-JEIT-009`, `AR-JEIT-018`, `AR-INTR-016`, `AR-DESE-022` e `AR-PLAT-022`.
