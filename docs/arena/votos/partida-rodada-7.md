# Voto: `partida`, rodada 7

- **Data e hora:** de 02/12/2026, 23h00, a 03/12/2026, 02h02 (a primeira corrida, que caiu na troca de conta) e 03/12/2026, das 11h17 às 11h43 (a retomada), -03, conferidas com `date`
- **Quem votou:** quem construiu (pré-voto), com quatro papéis: designer de sistemas, engenheiro de regras, engenheiro de testes e roteirista. Ficou abaixo de 9,5.
- **O que foi julgado:** as três correções do júri da rodada 6 ([`partida-juri-rodada-6.md`](partida-juri-rodada-6.md)), a carta selada como ação (pedido do repasse, [`repasse-rodada-1.md`](repasse-rodada-1.md), "As três correções", item 1) e a lista "para a rodada 7" do mesmo voto do júri. **Tudo novo é regra da versão 4**, pedida por configuração (`versao: 4`); a versão 3 segue a padrão e não mudou de comportamento (prova abaixo). Cópia de trabalho no ramo `arena/partida-rodada-7`, sem commit.
- **Régua usada:** `docs/arena/equipes/partida.md`, seção "Régua do voto" (os doze critérios)
- **O que se usou de prova:** `/hd/home/obra/iaorg-apoio/partida/r7/` (abaixo, `R7/`): as assinaturas antes e depois (`antes/`, `depois-final2/`, `saidas/31b-assinaturas-diff.txt`), a bateria inteira (`saidas/35-test-partida-completo.txt`), o RPG (`saidas/34-test-rpg.txt`), a tabela pública gerada de novo (`saidas/33-documento-diff.txt`), os roteiros de quebra do júri da rodada 6 rodados contra a versão 4 antes dos consertos (`saidas/20-quebra6-v4.txt`, `20-quebra6b-v4b.txt`, `20-quebra6c-v4.txt`) e de novo contra o código final (`saidas/40-…` a `43-…`), o teste do júri depois da última mudança (`saidas/36-…`) e as corridas parciais (`saidas/00-…` a `04-…`).
- **Baterias (a corrida final, 03/12, 11h31 a 11h39, com `nice`, uma por vez):** `scripts/test-partida.mjs`, 135 testes, a propriedade em 10.000 sequências (385.586 lances conferidos, 60.126 eventos absorvidos com motivo escrito) e 135 defeitos plantados, todos pegos, em 6 min 44 s; `scripts/test-rpg.mjs`, 72 de 72. A única mudança feita depois dela aperta o teste do júri conferido (mais uma conferência da frase), e o teste passa (`R7/saidas/36-…`).
- **Modelo e formato:** um agente (Opus) nos quatro papéis de quem constrói. A nota de partida de cada critério é a do júri da rodada 6; um critério só sobe com prova e no máximo um ponto acima do júri. Esta entrada não teve auditoria por outro agente (o agente da equipe não chama outro); no lugar dela, os roteiros de quebra que o júri da rodada 6 escreveu rodaram contra a versão 4; cada defeito que eles acharam foi consertado nesta entrada, e o que ficou depende de configuração ou de decisão (lista em "O que a auditoria achou").

## Correção do júri → o que mudou → teste

Tudo nesta tabela vale na versão 4. Cada item tem teste com nome e defeito plantado que o teste pega (a lista inteira dos defeitos está no fim de `scripts/test-partida.mjs`).

| Correção do júri | O que mudou (versão 4) | Teste com nome e defeito plantado |
|---|---|---|
| **1a.** O `id` deduplica, por tipo e fase | Ação com o mesmo `id`, do mesmo tipo e na mesma fase entra uma vez; a repetida é recusada na porta, antes de o relógio andar (`ação: id já visto (mesmo tipo e fase)`); a memória tem teto | "v4, ação repetida…"; defeitos "a ação repetida entra de novo" e "a chave do id ignora a fase" |
| **1b.** O fecho do júri conferido contra as notas; um por júri; o mínimo de juízes escrito | O voto leva `juiz` e cada juiz vota uma vez; o resultado e a mediana saem das notas (ou dos votos), e o fecho que elas desmentem é recusado; aprova só com 3 juízes ou mais (`JURI_MINIMO: 3`, na tabela pública); com menos, sai "refaz" com `abaixoDoMinimo`; o segundo fecho do mesmo `id` é recusado; sem `id`, o fecho que repete o resultado da mesma equipe e frente entra como registro (`registro`), sem torre (roteiro, regra 19) | "v4, júri conferido…", "v4, júri repetido…"; defeitos "o fecho do júri aceita notas que os votos desmentem", "o júri aprova com menos de 3 juízes", "o juiz vota duas vezes", "o júri fecha duas vezes", "a sessão nova do júri sem id esquece o resultado da anterior", "o fecho aceita a mediana que as notas desmentem" |
| **1c.** Uma linha para a torre do júri e o marco | "Marco informado finca uma pedra numerada (de 11) ao pé da torre seguinte, de fora para dentro e nas rotas com trabalho primeiro; a torre cai só quando um júri passa ou o dono aprova um marco, e só a que tem pedra." O marco nunca some: vira o lance `marco`; a aprovação sem pedra de pé sai com `semPedra` e nada cai; a vitória derruba as torres de pedra, uma a cada 20 s, o Núcleo por último | "v4, pedra e queda…"; defeitos "o marco derruba a torre em vez de fincar a pedra", "a aprovação derruba torre sem pedra", "a pedra vai à rota vazia", "a vitória derruba as torres sem intervalo", "o Sol do dono sem marco derruba", "o marco contado diz sem mudança" |
| **1d.** A porta geral com a forma da porta das ações | `quem` e `projeto` de qualquer evento passam pela forma de código das ações (até 32 letras, algarismos, hífen ou sublinhado); fora dela, `quem inválido` ou `projeto inválido`, antes de o relógio andar; a configuração também | "v4, porta geral…"; defeitos "a porta geral aceita quem fora da forma", "… projeto fora da forma", "a recusa da porta mexe na mesa do minuto" |
| **1e.** A frase pública sem código | Na versão pública o lance de ação perde `id`, `frente`, `equipe`, `bateria`, `metrica`, `de`, `para`, `conta` e `alvo`; o retrato das ações só conta | "v4, pública sem código…"; defeitos "a pública leva o código livre no lance", "o retrato público das ações leva as frentes" |
| **2a.** O mesmo fato pelos dois caminhos | Pedido e ordem, subagentes e convocação, push e envio, teste e bateria, do mesmo `quem` a menos de 10 s, em qualquer ordem: a ação é o lance, e o lance do gênero sai depois dela, com `fundo: true`. A espera corre no relógio da partida, nunca na cadência de quem chama. Fora da janela ou de outro `quem`, sai como sempre; nada some | "v4, o mesmo fato…"; defeitos "o par aceita outro quem" (escapava na corrida das 02h02; nesta entrada o teste ganhou o caso da ação de outro `quem` que chega antes do trabalho), "o eco do mesmo fato sai na frente" |
| **2b.** Quem age está em campo | A ação de um herói conhecido renova a presença dele e o faz entrar, se estava fora; código que a partida não conhece não vira herói; a mecânica que se desfaz quando ele sai leva a causa do último trabalho. A sessão das ações tocada na 4: logo depois de cada uma das 36 ações, quem agiu está trabalhando (na 3, 13 vezes fora da arena e 13 descansando; `R7/saidas/21-sessao-acoes-v3-v4.txt`) | "v4, presença por ação…", "v4, a saída depois da ação…"; defeitos "a ação não põe o herói em campo", "a saída depois da ação leva a causa da ação para a mecânica", "o trabalho depois da ação não volta a ser a causa" |
| **2c.** A rota da frente | A frente é o projeto: a ação que chega antes do projeto fixa a rota dele pela regra da linha 2, e o projeto que chega depois a segue | "v4, frente fixa…"; defeito "a frente não fixa a rota do projeto" |
| **2d.** A fonte simulada com ações, a tabela de densidade e a faixa | `acoes: true` na fonte simulada: os três perfis, o time e a demonstração ganham as nossas ações (o mesmo trabalho, com ou sem elas). A tabela "Com as nossas ações" de `PARTIDA.md` tem a faixa escrita: nenhuma ação recusada; na frente, mais da metade dos lances de jogo são ações; o gênero e a presença na frente, no máximo 6 por minuto; deserto até 25% (time) e 40% (um herói). Os quatro perfis ficam dentro nas oito sementes (ações na frente: 61% a 74%; o gênero na frente: no máximo 6 por minuto) | "v4, fonte com ações…"; defeitos "a carta sai antes da aprovação do dono", "a ordem sai longe do pedido", "as ações tiram um evento do trabalho", "a carta da demonstração pula a resposta" |
| **2e.** As torres pelo roteiro | Ver 1c. A gravação da nossa partida tocada na versão 4: 1.074 lances, 7 marcos, **nenhuma torre cai**, nenhuma ação recusada (na 3, 7 torres caem pelo marco, como antes) | `R7/depois-final2/assinaturas.txt` (linha "nossa-partida v4") |
| **3a.** Um teste para cada um dos 13 defeitos que escaparam | Os 13 defeitos do júri (`J/51-mutantes-do-juri-b.txt`, no voto do júri), com o mesmo trecho trocado, viraram defeitos plantados da bateria, e cada um tem o teste que o pega: o estado do plano, a rota da frente (dois), a volta sem frente, a lista de notas, o júri durante a vitória, a ação depois do fim, o `Math.random` em `acoes.js` e os quatro de texto | os defeitos "júri 6: …" na bateria: 13 de 13 pegos |
| **3b.** O teste de relógio escondido lendo `acoes.js` e `texto.js` | O teste lê motor, regras, ações, frases, fonte simulada e git | "determinismo: o código das regras não usa Math.random, Date.now nem new Date…"; defeitos plantados em `acoes.js`, `texto.js` (`Date.now`) e `git.js` |
| **3c.** O sentido de cada frase de veredito | Aprova, reprova, refaz, caiu e voz: a frase diz o que aconteceu, nunca o contrário | "ações: o sentido de cada frase de veredito…"; os quatro defeitos de texto do júri |
| **3d.** A seção 3 de `INTERFACES.md` | Não editada (é da direção). O texto exato está abaixo, em "A seção 3 de INTERFACES.md" | — |
| **4.** A carta selada como ação | `interacao_negocio` com as listas e a ordem da carta do repasse (`server/repasse/nucleo.js`): a porta recusa fase fora da ordem do repasse, a primeira fase vista que é do dono ou de depois dele, e `enviada` sem `aprovada` do dono (`ação: carta enviada sem aprovação do dono`). A carta que o emissor do repasse faz (`tocar`) entra fase a fase; o que a porta do repasse aceita, a da partida aceita. Na versão pública, só o lote público (chega, na equipe, enviada), sem campo de dentro | "v4, em ordem…", "v4, o envelope do repasse…", "v4, carta pública…", "v4, só o dono…"; defeitos "a carta enviada sem aprovação entra", "a carta pula fase", "a primeira fase vista pode ser do dono", "o envio que o repasse viu vira decisão do dono", "uma marca da carta some da lista", "a ordem da carta perde um caminho do repasse", "a carta pública mostra a fase de dentro" e mais quatro |
| **5a.** "sem herói na arena" com herói na arena | O Guardião que se recolhe sem ninguém na cova diz quantos heróis estão na arena | "v4, quem fala…"; defeito "o Guardião volta a dizer sem herói na arena" |
| **5b.** A ação sem `quem` conhecido em nome de "O dono" | Código desconhecido nunca vira o dono: é "Alguém do time"; sem `quem`, o papel do tipo. Com `dono` na configuração, ordem, reação, troca de conta, portão e as decisões sobre a carta só valem vindas dele | "v4, só o dono…"; defeitos "qualquer um faz a ação do dono", "o código desconhecido vira o dono na frase" |
| **5c.** O quem padrão da convocação e da carta | A direção convoca e a convocadora toca o sino; na carta, a convocadora recebe e entrega, a equipe escreve, o dono aprova e envia | "v4, quem fala…"; defeitos "a convocação volta a ser da convocadora", "o sino da convocadora some do chamado" |
| **5d.** O push deduzido no fim da leva | Na importação do git, o push deduzido fecha no fim do bloco de 2 h do relógio da empresa: o commit importado depois não muda a hora de um push que já saiu; o projeto vira código | "v4, git…"; defeitos "o push volta a sair no fim da leva", "o projeto não vira código" |
| **5e.** A regra da linha 8 fora da coluna do exemplo | A regra da tarefa e a do marco ficam inteiras na coluna da regra; a ordem da queda virou linha própria ("marco cumprido: qual torre") | "tabela pública…" |

### O que a auditoria achou nesta retomada (e o conserto)

Os roteiros de quebra do júri da rodada 6, apontados para a versão 4, mais a corrida dos defeitos plantados:

| Achado | Conserto | Teste |
|---|---|---|
| o defeito "o par aceita outro quem" escapava: o teste não tinha a ação de outro `quem` chegando antes do trabalho | o caso entrou no teste | "v4, o mesmo fato…" |
| o fecho sem `id` de uma equipe e frente já julgadas era recusado ("júri já fechou"): a rodada seguinte da mesma equipe, sem `id`, sumia, e o roteiro manda a repetição entrar como registro | sem `id`, o fecho novo é outra sessão; o que repete o resultado anterior entra com `registro: true` e não derruba nada; o que muda o resultado (refaz, depois aprovado) é aprovação de verdade | "v4, júri repetido…"; dois defeitos novos |
| a gravação da nossa partida perdia 16 ações na versão 4: o plano chega pelo meio (passo 6 de 7, depois fecha), sem `abre` | o primeiro passo que traz o total, e cabe nele, abre o plano; passo sem o total, para trás, acima do total e fechar sem plano seguem recusados | "v4, em ordem…"; três defeitos novos |
| a frase do fecho dizia "juizes" | "juízes" | "v4, júri conferido…" |
| o teste de relógio escondido não tinha defeito plantado em `texto.js` nem em `git.js` | dois defeitos novos | "determinismo: o código…" |
| sem `dono` na configuração, qualquer código faz a ação do dono (abre o portão, aprova), e a linha que explica o portão fala do dono | não consertado: "só o dono" pede `dono` na configuração; a partida real ainda não o traz (pedido abaixo) | "v4, só o dono…" (com `dono`) |
| 117 ações por minuto passam durante uma hora (a porta recusa acima de 120, ou de 40 do mesmo tipo) | não consertado, por regra: a direção não deixa cortar ação; inflar dá só lances, nenhum efeito no mapa (torre só cai com aprovação e pedra) | "ações: rajada absurda recusada…" |
| o fecho com um `id` novo, da mesma equipe e frente, depois de um aprovado, é outra sessão e conta como aprovação de novo | não consertado, por desenho: com `id`, quem emite diz que é outro júri; o que ele derruba fica limitado às pedras que os marcos fincaram (uma torre por aprovação) | "v4, júri repetido…" (`k1`) |

Os três roteiros de quebra rodados de novo contra o código final (`R7/saidas/40-…` a `42-…`) só diferem dos de antes nos consertos: o segundo fecho sem `id` que muda o resultado (refaz, depois aprovado) entra como aprovação, e a frase diz "juízes"; o resto, igual (fora o tempo de máquina). `R7/saidas/43-…` mostra os fechos da mesma frente um depois do outro: sem `id`, outra equipe e `id` novo.

## A versão 3 não mudou (prova byte a byte)

`R7/assinaturas.mjs` grava o sha256 dos envelopes, do estado e dos lances de cada gravação. Antes: o código do commit `91c0531` (23h09 de 02/12). Depois: o código desta entrada (03/12, 11h31, a corrida final). Sem as linhas da versão 4, o diff é vazio (`R7/saidas/31b-assinaturas-diff.txt`):

| Gravação | Versões | Resultado |
|---|---|---|
| a partida curta, o dia comprimido, o mês do time em oito sementes, o mês de cada um dos três perfis, o mês com 3 marcos, o histórico do git até `32c7909` | 1, 2 e 3 | iguais byte a byte |
| a partida de demonstração (tocada de uma vez e segundo a segundo, como a página) | 3 | iguais: 118 lances, 11 torres |
| a sessão das ações | 3 | igual: 45 lances |
| a gravação da nossa partida (regras 3, a da própria gravação), com o retrato | 3 | igual: 1.088 lances, 7 torres, retrato igual |

50 linhas comparadas, nenhuma diferença. A tabela de densidade da versão 3 em `PARTIDA.md` também não mudou.

## Recomendação: a versão 4 como padrão

Recomendo virar a padrão para a 4 depois de gravado o Episódio 1, numa entrada só, quando estas quatro coisas estiverem prontas:

1. O elenco lê o que a 4 traz: o lance `marco` e a `pedra` nas torres do retrato (na 4 a torre não cai pelo marco), `fundo` (o lance do jogo que a ação já conta), `por`, `registro` e `semPedra`.
2. Quem emite manda `id` em todo fecho de júri e em toda entrega, `juiz` em todo voto e, se puder, `abre` no plano (a 4 aceita o plano visto do meio, mas a ordem fica mais clara com ele).
3. A configuração da partida real leva `dono` (a lista de códigos do dono). Sem ela, "só o dono" não vale e qualquer código pode abrir o portão.
4. Na junção com o repasse da rodada 2, a lista de motivos da carta ganha o motivo novo de lá (abaixo, em "Pedidos").

A virada é uma linha (`VERSAO_REGRAS = 4` em `public/arena/partida/regras.js`) mais o teste "padrão: novaPartida usa a versão 3…" e o defeito "padrão: novaPartida volta à versão 2", que mudam junto. As gravações já feitas tocam com a versão delas e não mudam. O que muda para quem assiste numa gravação nova: torre só cai com aprovação; o mesmo fato sai uma vez na frente; o minuto do time tem no máximo 6 lances de gênero e presença; a direção e o dono ficam em campo enquanto agem.

## Decisões onde a direção não dizia (uma linha cada)

- Tudo novo é regra da versão 4; as ações e as frases da 3 ficaram como estavam.
- O júri aprova com 3 juízes ou mais; o fecho sem notas usa os votos; sem notas nem votos, o resultado tem de vir.
- Sem `id`, um júri é a equipe e a frente; o fecho que repete o resultado da sessão anterior é registro.
- O voto da versão 4 leva `juiz`, para valer "um voto por juiz".
- O plano visto do meio: o primeiro passo que traz o total abre o plano.
- A pedra vai primeiro às rotas com trabalho, de fora para dentro; as torres do Núcleo por último; rota sem trabalho fica sem pedra.
- A vitória derruba as torres de pedra uma a cada 20 s, e o Núcleo por último; as rotas vazias ficam de pé.
- O mesmo fato: janela de 10 s, o mesmo `quem`; o lance do gênero espera pelo relógio da partida.
- Presença por ação só para herói conhecido; código desconhecido não vira herói.
- Na versão pública, o lance de ação mantém `quem` (o mesmo código opaco que os outros lances já levam) e perde os códigos livres.
- `enviada` da carta é a observação do repasse: vale de quem a registra, sempre depois de `aprovada`; a decisão (`aprovada`, `recusada`) é do dono.

## Notas por critério

A partida de cada papel é o olho do júri mais perto dele: designer de sistemas ← o menor entre o olho 1 e o olho 4; engenheiro de regras ← olho 3; engenheiro de testes ← olho 2; roteirista ← o menor entre o olho 2 e o olho 3. Entre parênteses, a nota do júri da rodada 6. As notas valem para a versão 4; julgada a 3 (a padrão), os critérios 1, 6, 9 e 12 ficam onde o júri os deixou.

| Critério | Designer de sistemas | Engenheiro de regras | Engenheiro de testes | Roteirista | Por que sobe (ou não) |
|---|---|---|---|---|---|
| 1. Verdade | 9 (8,5) | 9 (8,5) | 9 (8,5) | 9 (8,5) | quem age está em campo, o resultado do júri sai das notas, o marco nunca some, a cova vazia diz a verdade; a propriedade sorteia as versões 2, 3 e 4, com as ações |
| 2. A tabela da direção | 9 (9) | 8,5 (8,5) | 9 (9) | 8,5 (8,5) | os cinco lances seguem diferentes da seção 3 de `INTERFACES.md` até a direção registrar o texto abaixo; a linha 10 (cova e rota no mesmo minuto) fecha na 4 |
| 3. O que faltava | 9,5 (9) | 9,5 (9) | 9,5 (9,5) | 9,5 (9) | o mesmo fato pelos dois caminhos, a carta, o plano visto do meio e o júri repetido: decididos, escritos e testados |
| 4. Cabe numa linha | 9 (8,5) | 9 (9) | 9 (9) | 9 (9) | a torre virou uma linha (pedra pelo marco, queda pela aprovação); as linhas da carta e do júri levam duas cláusulas cada |
| 5. A língua do gênero | 9 (9) | 9 (9) | 9 (9) | 9 (9) | sem mudança: no Episódio 1 nenhuma torre cai, pelo roteiro; a pedra ao pé da torre e a queda na aprovação são do gênero |
| 6. Densidade e ritmo | 9 (8,5) | 9 (8,5) | 8,5 (8) | 8,5 (8) | os quatro perfis com ações dentro da faixa escrita nas oito sementes; a demonstração (versão 3) segue com 7 minutos acima de 6 e um de 18, e não foi mexida |
| 7. Determinismo | 9,5 (9,5) | 10 (9,5) | 10 (10) | 9,5 (9,5) | o relógio escondido lido em todos os arquivos, com defeito plantado em três; o push da 4 não muda o passado; a 3 do git segue mudando, por regra |
| 8. Sem comparar pessoas | 8,5 (8,5) | 8,5 (8,5) | 9 (9) | 8,5 (8,5) | sem mudança: o nível por herói no retrato público e o `quem` nos lances seguem; a decisão é do dono |
| 9. Contra abuso | 8,5 (7,5) | 8,5 (7,5) | 9 (8) | 8,5 (7,5) | repetir e forjar não rendem na 4 (id, júri conferido, registro, pedra); inflar só dá ruído dentro dos tetos da porta; "só fonte autenticada" é de outra camada; a calibração não deixa subir mais de um ponto |
| 10. Dados reais | 9,5 (9) | 9,5 (9) | 9,5 (9) | 9,5 (9) | a gravação da nossa partida toca na 4 sem nenhuma recusa; o push deduzido não muda o passado; sem o arquivo de apelidos, a mesma pessoa segue sendo dois heróis |
| 11. Testes e documento | 9 (8) | 9,5 (8,5) | 9 (8) | 9 (8) | os 13 defeitos que escaparam são pegos; 135 defeitos plantados, todos pegos; a tabela sai do código |
| 12. Roteiro | 9 (8,5) | 9 (8,5) | 9 (8) | 9 (8) | a ação é o lance e o gênero sai ao fundo; a torre só cai com aprovação; a direção e o dono em campo enquanto agem; ações nos três perfis e na demonstração |

## Nota de cada papel

Média dos critérios, arredondada para baixo em meio ponto; com critério abaixo de 9, a nota do papel é a desse critério (o mais baixo).

| Papel | Média | Trava | Nota |
|---|---|---|---|
| Designer de sistemas | 9,04 → 9 | critérios 8 e 9 (8,5) | **8,5** |
| Engenheiro de regras | 9,08 → 9 | critérios 2, 8 e 9 (8,5) | **8,5** |
| Engenheiro de testes | 9,13 → 9 | critério 6 (8,5) | **8,5** |
| Roteirista | 8,96 → 8,5 | critérios 2, 6, 8 e 9 (8,5) | **8,5** |

## Resultado

- **Mediana:** 8,5
- **Menor voto:** 8,5
- **Reprovado no pré-voto.** O pedido da rodada está entregue na versão 4. O que segura a nota: a calibração do critério 9 (só o júri tira a trava de um ponto), o nível por pessoa à vista (decisão do dono), a demonstração densa (versão 3, não mexida) e a seção 3 de `INTERFACES.md` (da direção).

## As três correções que mais sobem a nota

1. **Chamar o júri na versão 4 (critérios 9, 1, 12 e 6).** As correções estão atrás da chave; julgada a 3, nada disso conta. A calibração não deixa o critério 9 passar de 8,5 sem o júri.
2. **Registrar a seção 3 de `INTERFACES.md` (critério 2).** O texto está abaixo.
3. **A decisão do dono sobre o nível por pessoa (critério 8)** e, depois do Episódio 1, a virada da padrão.

## A seção 3 de INTERFACES.md: o texto pedido à direção

Trocar estas linhas da tabela "Lances" (o que o código emite hoje, nas versões 3 e 4):

| Lance | Nasce de | Campos principais |
|---|---|---|
| `heroi_entra`, `heroi_sai`, `heroi_descansa` | estação liga, desliga, fica ociosa | `heroi`; na entrada, `classe`, `nivel`, `agente` e `rota`; no descanso, `rota` e `onde` (`rota`: descansa onde está, com 3 minutos parado; `praca`: na reunião); com 15 minutos parado, `heroi_sai` (volta à fonte e sai da arena) |
| `cerco` | Pull Request aberto, em revisão, aprovado, mesclado, fechado sem mesclar | `heroi`, `rota`, `fase` (`aberto`, `revisao`, `aprovado`, `mesclado`, `fechado`), `ondas`, `commits`; no mesclado, `aCaminho` (as ondas que ainda marcham); no fechado, as ondas do herói recuam sem dano |
| `torre_dano`, `torre_cai` | tarefa concluída; marco cumprido (na versão 4: a aprovação, que é o júri que passa ou o Sol do dono sobre um marco, e a vitória) | `rota`, `torre`, `lado` (`eles`); no dano, `vida` |
| `onda_recua` | commit desfeito | `heroi`, `rota`, `onda` (a onda que marcha; `null` no quartel e no cerco), `commits` (na marcha e no quartel, os que sobram; no cerco, 1); fora da marcha, `de` (`quartel`: desfeito antes de a onda sair; `cerco`: já no cerco) |
| `reuniao` | vários heróis parados ao mesmo tempo no horário de trabalho | `heroi` (um lance por herói que vai à reunião) |
| `pressao` | falha aberta há muito tempo | `rota`, `nivel` (1, 2 ou 3: aberta há 1 h, 4 h ou 24 h); a pressão que cai com o abate sai no próprio `adversarias_abatidas` (`pressao`, o nível novo) |
| `partida_fim` | objetivo cumprido ou trégua | `resultado` (`vitoria` ou `tregua`) |

Acrescentar estas duas linhas:

| Lance | Nasce de | Campos principais |
|---|---|---|
| `acao` | as nossas ações (os tipos do contrato das ações) | `acao` (o tipo), os campos do tipo na ordem do contrato, `quem` (código opaco), `rota` (com frente ou projeto), `primeira` (a primeira vez do tipo); no fecho do júri, `mediana`, `resultado` e `calculado`; na volta da equipe, `convocadaEm` ou `semConvocacao` |
| `marco` | só na versão 4: marco informado (`objetivo { cumpridos }`) | `torres`, `pedras`, `de` (11), `cumpridos`, `marcos`, `primeira` |

E este parágrafo, depois do parágrafo dos campos da versão 3:

> Campos da versão 4 (rodada 7 da partida, pedida por configuração): `fundo` (o lance do jogo de um fato que uma ação já conta: pedido e ordem, subagentes e convocação, push e envio, teste e bateria), `por` (quem agiu, pelo papel), `passo` e `substitui` (plano), `juizes`, `abaixoDoMinimo` e `registro` (fecho do júri), `torre` ou `semPedra` (aprovação), `naArena` (o Guardião que se recolhe com a cova vazia) e `pedra` nas torres do retrato. O lance que junta vários heróis no minuto leva `herois`, `n` e `causas`. Na versão 4 a torre não cai pelo marco: o marco finca pedra, e a torre de pedra cai com a aprovação ou na vitória. Na versão pública da 4, o lance `acao` não leva código livre (`id`, `frente`, `equipe`, `bateria`, `metrica`, `de`, `para`, `conta`, `alvo`). `retrato().acoes` conta por tipo, nunca por pessoa: as equipes em campo por frente, a energia, as contas, o portão e o plano.

## Pedidos a outras equipes

- **À direção:** registrar o texto acima na seção 3 de `INTERFACES.md`; decidir a virada da padrão depois do Episódio 1 (a recomendação está acima); decidir o nível por pessoa à vista (pendente desde a rodada 2).
- **Na junção com o repasse da rodada 2:** o repasse ganhou o motivo `observada` (o dono arquiva a carta que só observou). A partida confere a lista de motivos da carta contra a do repasse, e o teste "v4, o envelope do repasse" acusa a diferença: acrescentar `'observada'` ao fim de `MOTIVOS_CARTA` em `public/arena/partida/acoes.js`, na mesma posição em que ele está no repasse. Sem isso, a carta arquivada com esse motivo é recusada na porta da versão 4. A ordem das fases da carta e `server/repasse/envelopes.js` não mudaram.
- **A quem emite as nossas ações (a nossa história e os dados):** `id` em todo fecho de júri e em toda entrega; `juiz` em todo voto; `abre` no plano; `dono` na configuração da partida real.
- **Ao elenco:** na versão 4, o marco chega como lance `marco` (a pedra ao pé da torre, com o número de 11), a torre cai só pela aprovação ou pela vitória, o lance do jogo que a ação já conta chega com `fundo: true`, e o fecho do júri repetido chega com `registro: true` (a placa de pedra acende, sem os juízes subindo).

## Para o roadmap

- Itens que passam a "feito": nenhum (o pré-voto não aprova).
- Seguem "em obra": `AR-PART-001` a `AR-PART-046` e, de outras fases, `AR-JEIT-006`, `AR-JEIT-007`, `AR-JEIT-009`, `AR-JEIT-018`, `AR-INTR-016`, `AR-DESE-022` e `AR-PLAT-022`.
