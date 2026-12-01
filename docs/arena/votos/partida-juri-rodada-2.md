# Voto: `partida`, rodada 2 (júri)

O protocolo está em [`../equipes/LEIA.md`](../equipes/LEIA.md), seções 7 e 8.

- **Data e hora:** 01/12/2026, das 14h10 às 14h36 (conferidas com `date`)
- **Quem votou:** o júri do head de Partida e sistemas (o voto que vale). Não construiu nada, não corrigiu nada e não leu os pré-votos, os pedidos de rodada nem as fichas de observação.
- **O que foi julgado:** `AR-PART-001` a `AR-PART-045` no commit `32c7909`: `public/arena/partida/**`, `scripts/test-partida.mjs`, `scripts/simular-partida.mjs`, `docs/arena/PARTIDA.md` e as regras de nível em `public/rpg.js`, `server/rpg.js` e `scripts/test-rpg.mjs`. Os arquivos não mudaram depois desse commit (`git diff --stat 32c7909` vazio, em `J/00-inicio.txt`). É código puro: nenhuma imagem foi julgada.
- **Régua usada:** `docs/arena/equipes/partida.md`, seção "Régua do voto"
- **O que o júri recebeu:** só caminhos (a direção, a régua, o contrato, a tabela pública e o código)
- **Modelo e formato do júri:** um agente (Fable) com quatro olhos. Olho 1: designer de sistemas, que preside. Olho 2: designer de combate legível. Olho 3: analista de dados do trabalho real. Olho 4: jogador veterano do gênero.

**Resultado: reprovado. Mediana 6,75; menor voto 6,5.**

`J/` é `/hd/home/obra/iaorg-apoio/partida/juri2/`: as saídas dos testes, as partidas em texto, os roteiros de quebra que o júri escreveu (`quebra1.mjs`, `quebra2.mjs`, `quebra3.mjs`, `densidade.mjs`) e o que eles imprimiram. Nada ali mexe no repositório.

## O que o júri rodou

| O quê | Resultado | Onde |
|---|---|---|
| `node scripts/test-rpg.mjs` | 71 verificações, tudo certo | `J/01-test-rpg.txt` |
| `node scripts/test-partida.mjs` | 55 testes com nome, a conferência do teste de nível e 14 defeitos plantados pela equipe, todos pegos; 3 min 25 s. A propriedade conferiu 460.547 lances em 10.000 sequências | `J/02-test-partida.txt` |
| Partida curta, dia comprimido, mês de cada perfil, mês do time, histórico do git | rodam sem erro: 105, 753, 3.804, 3.052, 11.628, 18.554 e 282 lances | `J/10-curta.txt` a `J/13-git.txt` |
| A mesma gravação duas vezes, em três fusos, por arquivo, com as chaves em outra ordem e com o estado guardado em JSON no meio | estado e lances iguais, byte a byte | `J/22-cadencia-fracionada.txt` |
| A mesma gravação com o relógio chamado em outras cadências (como os quadros de uma página) | estado final igual; na partida curta, um `onda_chega` muda de hora em até 317 ms | `J/21-cadencia.txt`, `J/22-cadencia-fracionada.txt` |
| Evento forjado, fora de ordem, repetido, um mês sem trabalho, rajada de cem | cinco caminhos de abuso abertos (critério 9); o mês vazio e o ano vazio passam bem (66 e 731 lances, 1 ms ou menos) | `J/20-quebra.txt`, `J/23-bordas.txt` |
| Dez lances do git contra o `git log` (o júri conferiu quinze) | hora, tamanho, rota e sequência certos nos quinze; o tipo errado em três; 13 commits com a marca de Pull Request mesclado por squash, que a partida não vê | `J/31-dez-lances-git.txt`, `J/13-git.txt` |
| A densidade medida por fora, em 23 cenários | o deserto do perfil de commits grandes sobe de 16,8% para 32,6% quando `trabalho_longo` deixa de contar como lance de jogo | `J/40-densidade-juri.md` |
| A tabela de densidade do documento, gerada de novo | igual à que está em `PARTIDA.md` | `J/41-diff.txt` |
| Vinte defeitos plantados pelo júri numa cópia fora do repositório | 16 pegos, 3 escaparam, 1 não mediu | `J/50-mutantes-do-juri.txt` |

## Notas por critério

Cada nota tem a prova: o caminho da saída e o que cada olho viu (O1 sistemas, O2 combate legível, O3 analista, O4 veterano).

| Critério | Olho 1 | Olho 2 | Olho 3 | Olho 4 | Prova (caminho) e o que se viu |
|---|---|---|---|---|---|
| 1. Verdade | 8,5 | 8,5 | 8 | 8,5 | `J/02-test-partida.txt`, `J/23-bordas.txt`. O1: a propriedade é forte (todo lance tem `causa` que aponta um evento), mas o marco e a vitória são contados pelas tarefas e não informados: com 4 de 12 tarefas caem 4 torres, e o servidor dizer depois "0 marcos cumpridos" não muda nada (caso f); 3 tarefas de um projeto qualquer derrubam o Núcleo sem nenhum evento `objetivo` (caso g). O2: `onda_cruza` sai quando o push acontece, e não quando a onda cruza (`J/20-quebra.txt`, legível 1 e 2). O3: três fatos somem: commit desfeito com a onda ainda no quartel segue marchando (caso b), o terceiro incidente simultâneo abre e fecha sem lance (caso c), e a lanterna vai para quem saiu da arena 8 h antes (caso a). O4: o Guardião "vencido" com zero herói entra no placar (caso j). |
| 2. A tabela da direção | 8,5 | 8 | 8,5 | 8,5 | `docs/arena/PARTIDA.md`, `docs/arena/INTERFACES.md` seção 3, `J/02-test-partida.txt`. As 14 linhas têm regra, teste com "linha N" no nome e exemplo. O1: a linha 8 não diz que o marco é contado (tarefas feitas × marcos ÷ tarefas do plano): é uma leitura que a direção não faz. O2: na linha 10 a direção diz "o time se junta para enfrentar"; aqui o herói entra na lista da cova sem lance e, no mesmo segundo, "descansa onde está, na rota do meio" (`J/11-dia.txt`, 11:10:00). O3: cinco lances divergem do contrato: `reuniao` (o contrato diz vários heróis parados, campo `n`; o código, um herói, campo `heroi`), `pressao` (`forca` no contrato, `nivel` no código), `partida_fim` (`fim` e `resultado`), `onda_recua` de Pull Request fechado (o código só emite `cerco`), e o descanso na fonte aos 15 min (o código emite `heroi_sai`). O4: a linha 3 (o tamanho da onda é o do commit) não vale para a onda que junta: 50 commits saem com 3 tropas (`J/20-quebra.txt`, rajada). |
| 3. O que faltava | 9 | 9 | 8,5 | 9 | `docs/arena/PARTIDA.md`, `J/02-test-partida.txt`, `J/20-quebra.txt`. Push, Pull Request, CI, desfeito, ócio, reunião, pausa, vários objetivos e trégua estão decididos, escritos e testados. O1: a pausa tem duas causas e uma chave só: uma pausa de feriado fecha com o primeiro aviso de mana acima de zero (forjado 7). O3: o cerco é da rota e não do Pull Request: o PR do Beto entrega a onda da Ana (forjado 8). O2 e O4: sem reparo além desses. |
| 4. Cabe numa linha | 8,5 | 8,5 | 9 | 8,5 | `public/arena/partida/regras.js`, `public/arena/partida/motor.js`. O1: há regra no código que não está em linha nenhuma: ondas paradas do mesmo herói se juntam (seis commits grandes viram uma onda de 12 tropas; `J/23-bordas.txt`, caso e), o teto de 8 falhas por rota (a nona entra na mais antiga e só fecha com ela; caso d), o marco contado. O2: a linha 10 tem exceção dentro de exceção (incidente na nossa cova, auditoria na outra; ocupada, a outra; as duas ocupadas, espera). O3: o teste proíbe fórmula na regra e ela foi para a coluna do exemplo (0,9 × 11 ÷ 44): cabe, mas a regra de verdade está no exemplo. O4: explico de volta commit, push, cerco, falha, suprema e Guardião sem ler o código; "por que aquela torre caiu" pede cinco passos. |
| 5. A língua do gênero | 8,5 | 8 | 8,5 | 7,5 | `J/10-curta.txt`, `J/11-dia.txt`, `J/40-densidade-juri.md`, `J/20-quebra.txt` (legível 3). O4: o esqueleto é o do gênero (ondas do quartel, travessia, cerco, torres por anel, Núcleo por último, cova no rio, sequência, dia e noite) e nenhum termo é de jogo existente. Mas quatro coisas o gênero não reconhece: (a) torre que cai em rota vazia: numa empresa de um projeto só, 6 ou 7 das 9 torres de rota caem onde nunca saiu uma onda; na partida curta a torre de fora da rota de cima cai 19 s antes de a primeira onda sair do quartel de cima; (b) um cerco de 28 a 60 tropas diante de uma torre com 10% de vida que não cai; "a muralha cede" e "o cerco entra" não mudam a torre; (c) com marcos, as torres caem em salva (no dia comprimido: três, três, duas e três), 8 s entre elas; (d) as tropas adversárias atravessam o nosso cerco, que é só contagem. O2: o herói que enfrenta o Guardião segue "trabalhando na rota". O1 e O3: a ordem de fora para dentro é por anel no mapa inteiro, mais dura que a do gênero (que é por rota), e é ela que derruba torre onde não há ninguém. |
| 6. Densidade e ritmo | 7,5 | 7 | 7 | 7 | `J/40-densidade-juri.md`, `J/20-quebra.txt` (rajada), `docs/arena/PARTIDA.md`. O3: de 56% a 69% dos lances de um mês são o eco pedido, sustenta, trabalha, descansa; `trabalho_longo` segue 543 de 545 pedidos no perfil de commits grandes. Ele toma o lugar de um `heroi_trabalha` e conta como lance de jogo; sem ele o deserto desse perfil é 32,6% (34,9% na pior semente) e o do agente 27,1%, fora da faixa escrita (menos de 25%). Uma hora inteira do perfil (dia 3, das 14h às 15h) tem 14 lances e nenhum de onda, tropa, torre ou cerco. O1: o teto de lances só existe para commit (onda) e para os eventos frequentes: cem testes que passam num minuto dão cem lances, cem commits dão 99 lances de sequência, cem pedidos dão 199. O2: de 37% a 51% dos `torre_dano` não mudam nada (a torre já está em 10%), e o cerco satura em 60 tropas. O4: a frase "todos os perfis dentro da faixa" vale para a semente 7; em cinco das outras sete o time passa de 6 lances num minuto. A partida de cinco minutos se lê bem; a de cinco semanas cabe em 8,9 kB. |
| 7. Determinismo | 9 | 9,5 | 9,5 | 9,5 | `J/22-cadencia-fracionada.txt`, `J/21-cadencia.txt`. O mesmo sha256 do estado e dos lances em três fusos (São Paulo, Tóquio e Kiritimati), por arquivo, com as chaves dos envelopes em ordem inversa e com o estado guardado em JSON no meio. Não há sorteio no motor. O1: uma fonte de variação pequena: quando a torre cai com uma onda esperando o compasso, a onda entra no cerco seguinte fora do compasso, e a hora do `onda_chega` passa a depender de quantas vezes `avancar` foi chamado (até 317 ms de diferença; 1 lance em 105 na partida curta, nenhum no dia e no mês). `ganhar` e `hojeDe`, em `public/rpg.js`, têm `Date.now()` como valor padrão, e o teste de relógio escondido não lê esse arquivo. |
| 8. Sem comparar pessoas | 8,5 | 9 | 8,5 | 9 | `public/arena/partida/motor.js` (`retrato`), `docs/arena/PARTIDA.md` (tabela do ano), `J/11-dia.txt`. Não há abate de herói, derrota nem placar por pessoa; o placar é do time. O1: o retrato leva `nivel` por herói, e o nível é função da experiência, que é volume com teto. O3: a própria tabela do ano ordena os três perfis: 37, 34 e 44. Os lances levam `heroi` com contagem (`onda_sai.commits`, `sequencia.n`, `adversarias_abatidas.n`): quem escuta monta um placar por pessoa com uma soma. O2 e O4: no gênero, nível é normal, e aqui não há abates nem ouro; é contido. O nível vem da direção (linha 1): é decisão do dono. |
| 9. Contra abuso | 6,5 | 7 | 6,5 | 7 | `J/20-quebra.txt`, `J/23-bordas.txt`. Os tetos comuns existem e têm teste (seq repetido, tarefa por id, força até 6, invocações de 1 a 12, campos aparados). O júri achou cinco caminhos que não estão documentados: (1) um envelope com `quem` igual a `__proto__` e um evento comum escreve cinco propriedades em `Object.prototype` do processo inteiro (`({}).estado` passa a valer `trabalha`); com `constructor`, na função `Object`; com `projeto` igual a `__proto__`, o estado vivo e o estado que passou por JSON divergem no evento seguinte; (2) um `seq` de 1e300 deixa a partida surda para sempre; (3) um `em` 200 anos à frente leva o relógio para 2226 e nenhum lance volta; com `em` de 8,64e15 são 1,9 s de processador, o erro é engolido e o relógio fica no ano 8871; (4) `tarefa_concluida` sem `id`, repetida 44 vezes, vence a partida; o mesmo commit reenviado com `seq` novo vira onda nova; (5) nenhum teto de lances por minuto fora de commit e frequentes. O teste de abuso não cobre nenhum deles. "Só fonte autenticada" é promessa de outra camada: no motor não há o que conferir. |
| 10. Dados reais | 7,5 | 7,5 | 7 | 7,5 | `J/13-git.txt`, `J/31-dez-lances-git.txt`, `J/30-gitlog.txt`. O histórico (64 commits) vira partida sem erro. O3 conferiu quinze lances: a hora (a do commit, no fuso da empresa), o tamanho, a rota e a sequência batem nos quinze. Três tipos errados: `00f9823` (seis mundos novos, 3.689 linhas) sai como onda de sapadores porque o assunto diz "primeira versão"; `ecd1ebd` (o motor da partida inteiro, 3.594 linhas) e `ed9ce73` (README) saem como onda de vigia porque o assunto diz "testes". Treze commits têm no assunto a marca de Pull Request mesclado por squash ("(#12)", "(#17)"…) e a partida não vê nenhum: `entregues: 0`, nenhum `cerco`. O push é deduzido e o lance não diz (a marca fica só no envelope). O4: a partida do git nunca derruba torre (o git não tem tarefa): 19 dias de ondas num cerco que não muda. O1: dois e-mails são dois heróis. |
| 11. Testes e documento | 8,5 | 9 | 8,5 | 9 | `J/02-test-partida.txt`, `J/41-diff.txt`, `J/50-mutantes-do-juri.txt`. Cada regra tem teste com nome (o teste confere), a tabela pública sai do código (o teste compara) e os 14 defeitos da equipe são pegos. A tabela de densidade do documento confere com a gerada de novo. O1 e O3: dos 19 defeitos do júri que a bateria mediu, 16 foram pegos e 3 escaparam, dois deles na linha 5 da direção ("cada falha leva só as suas tropas"); faltam testes para os caminhos do critério 9 e para a rajada que não é de commit. O2 e O4: o nome de cada teste diz a regra em português, e a bateria roda em três minutos e meio. |

### Os quinze lances conferidos com o `git log` (olho 3)

| Commit | No `git log` | Na partida | Confere |
|---|---|---|---|
| `54ae99b` | 13/11 13:08:27, 19.303 linhas, `public` | 13:08:27, onda de criação, grande, rota do meio | sim |
| `eedc685` | 17/11 10:27:23, 2 linhas, `.github/CODEOWNERS` | 10:27:23, onda de sapadores, pequena, rota de baixo | sim |
| `951991c` | 17/11 18:13:03, README, 1.022 linhas | 18:13:03, onda de escribas, grande, rota de cima | sim |
| `121a9b2` | 19/11 17:38:22, "bem mais rápido", 140 linhas | 17:38:22, onda ligeira, média | sim |
| `81834e6` | 19/11 17:38:27, 36 linhas | 17:38:27, onda de criação, média | sim |
| `e44da80` | 19/11 17:38:33, 26 linhas, terceiro commit em 11 s | sequência começa (3) às 17:38:33; a onda sai às 17:38:57 (cadência de 30 s) | sim, pela regra |
| `91b44ad`, `bf98536` | 30/11 20:10:46 os dois (mesmo segundo), `plugins` e `server` | duas ondas de criação grandes às 20:10:46, rotas de cima e do meio | sim |
| `00f9823` | 30/11 20:10:46, "Mundos: primeira versão de seis mundos", 3.689 linhas em `public` | 20:11:16, onda de **sapadores** (chore) | hora e tamanho sim; **tipo não** (é criação) |
| `ed9ce73` | 30/11 20:28:35, "README: seção 14 … testes novos no CI", 118 linhas | 20:28:35, onda de **vigia** (test) | **tipo não** (é documento) |
| `b4c43c5` | 30/11 20:49:57, "nove achados corrigidos", 398 linhas | 20:49:57, onda de correção, grande | sim |
| `d056cb5` | 01/12 02:00:57, 5.151 linhas em `docs` | 02:00:57, onda de escribas, grande; o herói vira Escriba | sim |
| `ecd1ebd` | 01/12 11:24:46, "regras da partida, rodada 1 … 51 testes", 3.594 linhas | 11:24:46, onda de **vigia** (test) | **tipo não** (é criação) |
| `32c7909` | 01/12 12:35:09, 762 linhas | 12:35:09, onda de criação, grande | sim |
| `427f62a` | 01/12 10:00:40, 66 linhas, `mundos` | 10:00:40, onda de criação, média, rota de baixo | sim |

### Os defeitos que o júri plantou (critério 11)

Numa cópia fora do repositório, com a bateria em modo rápido (`--rapido`, 2.000 sequências). A lista completa está em `J/50-mutantes-do-juri.txt`.

| Defeito plantado | A bateria |
|---|---|
| a falha reforça sem teto; tarefa repetida conta de novo; a sequência abre com 2 commits; o mesmo item sai duas vezes; o nível pode descer; rachar leva a torre a zero; publicação que falhou chega com fogos; na pausa o pedido segue virando habilidade; objetivo de outro id mexe nas torres; dia e noite sem o fuso da empresa; frequentes a cada minuto; incidente e auditoria nas covas trocadas; quartel sem cadência; Pull Request fechado conta como entregue; a trégua vira vitória; a torre mais rachada não cai primeiro | pegou os 16 |
| o CI verde abate também as tropas de teste e de trava | **escapou** |
| o commit de correção de uma pessoa abate a falha de teste de outra | **escapou** (a equipe plantou o mesmo defeito no teste que passa, e não no commit) |
| as ondas paradas do mesmo herói não se juntam mais | **escapou** (a regra não está na tabela pública nem tem teste) |
| o herói só sai com 30 min parado | não mediu: a bateria não terminou em 60 s, porque o prazo de saída ficou diferente em `prazos` e em `proximoPrazo` e o relógio do motor passou a andar de 1 em 1 ms |

## Nota de cada olho

Média dos critérios, arredondada para baixo em meio ponto (entre parênteses, a média antes de arredondar). Com critério abaixo de 9, a nota do olho é a desse critério; com mais de um abaixo de 9, o júri usou o mais baixo.

| Olho | Papel | Média | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|---|---|
| 1 | Designer de sistemas (preside) | 8,0 (8,23) | **6,5** | o determinismo: o mesmo estado em três fusos, por arquivo e por JSON (`J/22-cadencia-fracionada.txt`) | um envelope com `quem` igual a `__proto__` suja `Object.prototype` do processo, e um `seq` gigante cala a partida (`J/20-quebra.txt`) |
| 2 | Designer de combate legível | 8,0 (8,27) | **7** | a partida curta: 105 lances, cada um com causa, da primeira onda ao Núcleo (`J/10-curta.txt`) | a torre cai onde não há ninguém e de 37% a 51% dos "a torre racha" não mudam a torre (`J/40-densidade-juri.md`) |
| 3 | Analista de dados do trabalho real | 8,0 (8,14) | **6,5** | quinze lances do git com hora, tamanho, rota e sequência certos (`J/31-dez-lances-git.txt`) | a vitória e o marco saem de uma conta de tarefas, e uma tarefa sem `id` repetida vence a partida (`J/20-quebra.txt`, `J/23-bordas.txt`) |
| 4 | Jogador veterano do gênero | 8,0 (8,27) | **7** | o fim do dia comprimido: a última torre de dentro, as duas do Núcleo e o Núcleo, uma por vez (`J/11-dia.txt`, 21:24) | um mês do perfil de commits grandes é um herói usando habilidade e "sustentando": numa hora, nenhum lance no mapa |

## Resultado

- **Mediana:** 6,75 (a média de 6,5 e 7)
- **Menor voto:** 6,5
- **Reprovado.** Passa com mediana 9,5 ou mais e nenhum voto abaixo de 9.

O que está bom e não deve ser mexido: a forma do motor (estado em JSON simples, lance com causa, versões das regras tocando lado a lado), a propriedade de dez mil sequências, os defeitos plantados, a tabela pública que sai do código, o determinismo em fuso, arquivo e ordem de chaves, o mês vazio, a memória com teto.

## Se reprovou: as três correções que mais sobem a nota

Em ordem de ganho. Como a nota de cada olho é a do critério mais baixo, o ganho vem de levantar os critérios 9, 6 e 10, nessa ordem.

1. **Fechar a porta do envelope (critério 9; prova: `J/20-quebra.txt` e `J/23-bordas.txt`).** Validar antes de mudar qualquer estado, com teste com nome e defeito plantado para cada item: `quem`, `projeto` e ids só como código opaco, e os mapas sem protótipo (hoje `__proto__` e `constructor` escrevem em `Object.prototype` e em `Object`); `seq` inteiro seguro, gravado só depois de o envelope valer (hoje 1e300 cala a partida); `em` com salto máximo escrito (hoje 200 anos passam, e 8,64e15 custa 1,9 s e deixa o relógio em 8871); `tarefa_concluida` sem `id` não conta para o objetivo e commit com `ref` já visto não vira onda; um teto de lances por minuto e por herói para todos os tipos (hoje cem testes, cem pedidos ou cem commits num minuto dão de 99 a 198 lances).
2. **Medir a densidade sem o eco e tirar os lances que não mudam nada (critério 6; prova: `J/40-densidade-juri.md`).** `trabalho_longo` é um `heroi_trabalha` com outro nome e sai depois de 76% a 99% dos pedidos, conforme o perfil: ou deixa de contar como lance de jogo, ou deixa de existir como eco. Medido assim, o perfil de commits grandes tem 32,6% de deserto e o agente 27,1%: a faixa escrita não é cumprida, e o perfil precisa de lance de mapa de verdade. `torre_dano` que não muda a vida (37% a 51%) e `onda_chega` num cerco saturado não devem ser lance, ou devem ter efeito. O veredito "dentro da faixa" tem de ser calculado nas oito sementes, e não só na 7.
3. **Fazer o dado real bater com o `git log` e a torre cair onde houve trabalho (critério 10, e junto os critérios 5, 1 e 2; prova: `J/31-dez-lances-git.txt`, `J/13-git.txt`, `J/23-bordas.txt` casos f e g, `J/20-quebra.txt` legível 3).** No git: reconhecer Pull Request mesclado por squash ("(#N)" no assunto: 13 dos 64 commits), corrigir as três classificações (as palavras "versão" e "testes" no assunto decidem o tipo de commits de milhares de linhas de código novo) e marcar no lance o push deduzido. Nas torres: o marco e a vitória como fato informado (ou a conta escrita na linha 8, e nunca contra o que o servidor informou), e a torre caindo só em rota onde uma onda chegou; numa empresa de um projeto só, hoje, dois terços das torres de rota caem em rota vazia.

Em seguida, para a rodada 3 (o júri vota todos os critérios de novo): `onda_cruza` só quando a onda cruza, e não com ela presa a 0,38 da rota por tropas adversárias; um lance quando o herói vai à cova do Guardião; a lanterna só para quem está na arena; o commit desfeito com a onda ainda no quartel; o terceiro incidente simultâneo; as regras escondidas (ondas que se juntam, teto de 8 falhas por rota) na tabela pública; os cinco lances que divergem da seção 3 de `INTERFACES.md`; a pausa de feriado que a mana fecha; o primeiro lance do relógio, que hoje diz "amanhece no mapa" às 17:52 e às 13:07; o compasso do cerco quando a torre cai com a onda esperando.

## Votos cruzados

Não foram chamados: a entrega reprovou no júri da própria equipe.

| Júri chamado | Itens | Resultado | Onde está o voto |
|---|---|---|---|
| privacidade | `AR-PART-032`, `AR-PART-038`, `AR-PART-041` | não chamado. Para quando for: o `quem` do git é um FNV-1a de 32 bits do e-mail, sem sal (quem tem a lista de e-mails confirma quem é quem); o `ref` do commit na importação do git é o começo do hash de verdade, e o contrato pede código sem relação com o hash; e o achado 1 do critério 9 | não há |
| reprise | `AR-PART-003` | não chamado. Para quando for: a hora de um `onda_chega` depende da cadência de `avancar` (critério 7) | não há |
| testes | `AR-PART-004` | não chamado | não há |
| campanha | `AR-PART-029`, `AR-PART-034` | não chamado | não há |
| interface | `AR-PART-035` | não chamado | não há |
| acervo | `AR-PART-005` | não chamado | não há |

## Para o dono conferir (prova humana)

O júri é um agente: leu texto, rodou teste e mediu. Não assistiu a nada numa tela. O que só o dono, que joga o gênero, confere:

| Item | O que falta ouvir ou testar | A prova de máquina que ficou no lugar |
|---|---|---|
| A partida "é isso"? | Ler dez minutos de `J/11-dia.txt` (das 10:50 às 11:10 e das 21:20 ao fim) e dizer se torres caindo em salva, três por marco, e em rota onde não há onda, é aceitável para quem joga | a leitura do olho 4, que é um agente; a contagem de torres que caem em rota vazia em `J/40-densidade-juri.md` |
| O herói "sustenta a habilidade" | Dizer se esse lance, que vem depois de quase todo pedido, é algo que quer ver no mapa ou é ruído | a contagem: 543 de 545 pedidos no perfil de commits grandes |
| O nível à vista de todos | Decidir se o nível de carreira por pessoa, que a linha 1 da direção pede, pode aparecer em público, já que ele ordena as pessoas (37, 34 e 44 em um ano, nos três perfis) | a tabela do ano em `docs/arena/PARTIDA.md` |
| O marco | Decidir se "marco cumprido" é um fato que a empresa informa (o evento `objetivo`, que ainda não existe) ou se pode ser contado pelas tarefas concluídas, como está | `J/23-bordas.txt`, casos f e g |
| Uma frente só | Decidir o que acontece com as torres das outras duas rotas numa empresa de um projeto só: caem sozinhas (como está) ou ficam de pé e a partida se vence por uma rota | `J/20-quebra.txt`, legível 3 |
| O fluxo real de Pull Request | Confirmar que os PRs deste repositório são mesclados por squash (os assuntos com "(#N)"), para a importação do git passar a contá-los | 13 assuntos com "(#N)" e nenhum commit de merge no `git log` |

## Para o roadmap

- Itens que passam a "feito": nenhum.
- Itens que seguem "em obra": `AR-PART-001` a `AR-PART-045` (e os de outras fases que a equipe carrega: `AR-JEIT-006`, `AR-JEIT-007`, `AR-JEIT-009`, `AR-JEIT-018`, `AR-INTR-016`, `AR-DESE-022`, `AR-PLAT-022`).
- Pedidos a outras equipes: à direção, acertar a seção 3 de `INTERFACES.md` com o que a partida emite, ou mandar a partida seguir o contrato (`reuniao`, `pressao`, `partida_fim`, `onda_recua`, o descanso na fonte); aos dados (`AR-DADO-033`), o evento `objetivo` com marcos informados; a quem cuida de `public/arquetipos.js`, a classificação por palavra do assunto ("versão", "testes"), que hoje erra três de quinze commits deste repositório.
- A contagem de reprovações seguidas (seção 8, item 6, de `LEIA.md`) é da direção: o júri não leu os pré-votos.
- Gasto do júri nesta rodada: um agente Fable, uma sessão de cerca de 26 minutos; os testes, as simulações e os defeitos plantados somaram perto de 10 minutos de máquina.
