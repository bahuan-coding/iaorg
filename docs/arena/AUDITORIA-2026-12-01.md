# Auditoria independente do roadmap e das equipes da Arena

- **Quando:** 01/12/2026, das 05h31 às 06h16 (hora conferida com `date`).
- **O que foi auditado:** `ROADMAP.md`, `roadmap/00` a `23`, `equipes/LEIA.md` e os 21 arquivos de equipe, `ACERVO.md`, `METODO.md`, `INTERFACES.md`, `votos/` e `observacoes/`, como gravados no commit `d056cb5`. Tudo foi conferido contra a direção (`DIRECAO.md`) e contra o repositório no commit `d866bdd`, que já tem as três rodadas do mapa.
- **Como:** li a direção e todos os arquivos, inteiros. Passei os 622 itens para uma tabela e conferi por programa as contagens, as dependências e a fila. Rodei os testes. Abri o motor (`public/arena/*.js`), `server/station.js` e `server/vitrine.js`. Olhei de fora o site público e as portas locais.
- **Quem:** um agente que não escreveu o roadmap e recebeu a tarefa de derrubar.
- **O que a auditoria mexeu:** só este arquivo. Nenhum outro foi editado, nada foi gravado no git, nada foi publicado.

## Veredito

**VOLTA.** Nota **7,4**.

PRONTO pede nota 8,5 ou mais e nenhuma falta média ou grave. Há 4 faltas graves, 12 médias e 16 pequenas.

**Taxa de erro do estado:** 5 itens errados em 128 conferidos (3,9%), nas 24 fases. Nos 27 itens marcados "feito", nenhum erro.

Em poucas linhas:

- O que o roadmap diz que existe, existe. Os números batem. As equipes estão bem definidas. Isso é raro e deve ser mantido.
- O que derruba é a ordem. Seguindo a fila e a coluna "Depende de" como estão escritas, a equipe da partida fecha 25 dos seus 53 itens, a da campanha fecha zero, e a regra "só começa quando a outra passou no voto" trava a fila.
- Pela coluna "Depende de", o portão pode ser aberto sem o dono ter visto a versão pública, e a montagem de hoje publicaria a página reprovada.
- O voto geral não exige a campanha, o "seu jeito" nem a interação, que são frentes que o dono pediu.
- Há critérios que só um ouvido humano ou um aparelho de verdade confere, julgados por agentes, com uma trava que reprova qualquer nota abaixo de 9. Do jeito que está, ou alguém inventa prova, ou a equipe nunca passa.
- O roadmap vivo parou no primeiro dia: três rodadas do mapa aconteceram e nenhuma entrou nele.

**Tamanho do conserto:** médio, uma entrada de agente. São cerca de 45 células de "Depende de", 5 itens novos, 2 linhas novas na fila, 10 trechos de regra e 12 pontos de estado velho. Nenhuma fase precisa ser reescrita.

---

## 1. O que está certo (não refazer)

| O que foi conferido | Resultado |
|---|---|
| 24 fases, 121 épicos, 622 itens; 27 feitos, 35 em obra, 552 a fazer, 8 cancelados | bate com os arquivos, fase por fase |
| Códigos repetidos | nenhum |
| Dependência que aponta para item que não existe | nenhuma |
| Ciclo na coluna "Depende de" | nenhum |
| Item sem aceite, sem prova, sem tamanho ou sem estado | nenhum |
| Os 27 itens "feito" | os 27 conferidos: arquivos, commits, testes e o site de fora |
| Caminhos marcados como existentes em `ACERVO.md` | 197 de 197 existem |
| As 20 réguas | todas têm de 10 a 12 critérios, cada um com o que é 10 e o que é 7 |
| Os 20 pedidos de equipe | todos dizem o que ler, o que entregar, as regras, a conferência, o júri e a régua (a exceção é `mapa.md`, falta M2) |
| Os sete júris da direção | iguais aos da direção, olho por olho |
| Nota mínima | 9,5 em todo lugar; nenhuma régua aceita menos |
| Termos de marca de jogo existente nos documentos de `docs/arena` | nenhum achado |
| Testes | `station` passa; `vitrine` falha em 2 conferências na pasta de trabalho e passa no último commit; `rpg` falha em 7; os sete antigos passam com o ambiente da ficha de testes |
| Site público | responde 200 com a página "Em obras", 252 bytes; `/arena.html` responde 404 |
| Versão interna | continua de pé e sem responder (contêiner sem saúde há 8 horas) |
| Vazamento por dedução | tem épico próprio (fase 12, épico B) e auditoria da assinatura (`AR-JEIT-004`) |

## 2. Estado: a amostra

128 itens, de todas as fases: os 27 "feito", 21 "em obra", 3 "cancelado" e 77 "a fazer". Para "feito", conferi o arquivo, o commit e o teste. Para "a fazer", conferi que a entrega não existe (pasta, script, documento) ou li o código.

| Fase | Itens conferidos |
|---|---|
| 00 | `AR-BASE-001` a `012`, `017`, `021`, `025`, `027` a `030` |
| 01 | `AR-MAPA-003`, `005`, `007`, `011`, `014`, `019` a `022`, `024` a `028`, `030`, `031`, `033` a `036` |
| 02 | `AR-UNID-001`, `010`, `026`, `031` |
| 03 | `AR-PART-002`, `004`, `005`, `037`, `041` |
| 04 | `AR-DADO-001`, `002`, `005`, `009`, `023`, `031`, `032` |
| 05 | `AR-JEIT-001`, `003`, `016` |
| 06 | `AR-CAMP-001`, `005`, `006` |
| 07 | `AR-NARR-005`, `007`, `009`, `024` |
| 08 | `AR-HUD-001`, `023`, `027` |
| 09 | `AR-INTR-002`, `008`, `012` |
| 10 | `AR-SOM-001`, `003`, `016` |
| 11 | `AR-DESE-001`, `004`, `023` |
| 12 | `AR-PRIV-001`, `003`, `014`, `023` |
| 13 | `AR-INTE-001`, `003`, `005`, `008`, `009` |
| 14 | `AR-PUBL-001`, `012` a `015` |
| 15 | `AR-PLAT-001`, `002`, `006`, `015`, `020` |
| 16 | `AR-TEST-001`, `004`, `008`, `019` |
| 17 | `AR-DOCS-001` a `006`, `008`, `011`, `020`, `021` |
| 18 | `AR-BIBL-008`, `014`, `020` |
| 19 | `AR-MULT-001`, `004`, `015` |
| 20 | `AR-EDIT-001`, `003`, `013` |
| 21 | `AR-ACES-013`, `019`, `020` |
| 22 | `AR-LANC-001`, `004`, `008` |
| 23 | `AR-POS-004`, `005`, `014` |

Os 5 erros:

| Item | Estado escrito | O que o repositório mostra | Conserto |
|---|---|---|---|
| `AR-BASE-025` | cancelado | o texto diz "Suspensa; só sai com o 'pode enviar' do dono". Suspenso não é cancelado, e a conversa nova já é `AR-BIBL-005` | trocar "O que é" por: "O rascunho antigo do convite ao autor do projeto base. Cancelado: a conversa nova é `AR-BIBL-005`." |
| `AR-DOCS-006` | a fazer | a pasta `votos/`, o modelo e três registros existem | estado: **em obra** |
| `AR-MAPA-031` | a fazer | a torre que cai, com ruína e fumaça, está em `construcoes.js` e `vida.js` desde a rodada 2 | estado: **em obra** |
| `AR-MAPA-033` | a fazer | não há `Math.random` em `public/arena/`: tudo usa semente. Falta só a prova das duas fotos | estado: **em obra** |
| `AR-MAPA-036` | a fazer | a densidade de pixels já é limitada por modo (`main.js`, linha 32) e o celular em pé tem enquadramento próprio (rodada 3) | estado: **em obra** |

Não consegui conferir `AR-BASE-031` (a linha de comando do dono): o comando não existe no ambiente da auditoria. Ficou fora da conta.

Dois "feito" foram conferidos pelo arquivo e pelo registro, sem rodar de novo: o validador oficial do plugin (`AR-DADO-002`: os sete hooks estão em `hooks.json`) e os dez eventos do simulador da estação (`AR-BASE-011`: os dois scripts existem).

Um cuidado para quem repetir: `scripts/test-workbench.mjs` só passa com `RUNNER_URL` e `RUNNER_TOKEN` definidos, como a ficha de testes mostra. E os testes, rodados sem `DATA_DIR`, criam uma pasta `data/` na raiz (ignorada pelo git). A auditoria criou essa pasta sem querer e a apagou.

---

## 3. Faltas graves

### G1 · A fila não fecha com as dependências

**Onde:** `ROADMAP.md`, seção "As próximas dez equipes"; `equipes/LEIA.md`, seção 4; coluna "Depende de" das fases 03, 04, 06, 07, 08 e 15.

**O que se viu.** O roadmap diz que a equipe pega os itens dela "com as dependências feitas". Fiz essa conta, na ordem da fila, dando por feitos na hora os itens da direção e do dono:

| Equipe (ordem) | Itens dela | Fecha na vez dela | Preso atrás de quem vem depois |
|---|---|---|---|
| `partida` (2) | 53 | 25 | 28, entre eles as linhas 2, 3, 4, 5, 8, 9, 10, 11, 12 e 13 da tabela da direção |
| `unidades` (4) | 42 | 19 | 23: ondas, tropas adversárias, encontro, torre que cai, Guardião, mensageiro |
| `interface` (5) | 43 | 15 | 28 |
| `campanha` (7) | 28 | 0 | 28 |
| `reprise` (8) | 27 | 6 | 21 |

No fim de uma volta inteira pela fila, 220 dos 622 itens continuam presos. São 79 dependências que apontam para item de equipe que vem depois.

A causa são poucas células. A regra "rota do projeto" (`AR-PART-008`) depende de `AR-DADO-007`, que é da equipe dos dados, a décima da fila. Tudo o que vem de `AR-PART-008` cai junto: a onda, a tropa adversária, o abate, a torre. O mesmo acontece com a gravação: campanha e reprise dependem de `AR-DADO-024`.

E há trava de verdade: a fila diz que `dados` "só começa quando as regras passaram no voto". As regras não passam no voto sem as linhas da tabela (critério 2 da régua da partida) e sem o histórico do repositório virar partida (critério 10). Essas dependem de `dados`. Uma espera a outra.

Isso contraria a ordem da direção: passo 2, "as unidades e a partida, com dados simulados"; passo 6, "o trabalho real ao vivo". A regra não precisa do dado real para existir. Os próprios pedidos já dizem isso: `partida.md` manda rodar "uma simulação ou uma gravação" e `reprise.md` manda usar "uma gravação fixa da fonte simulada".

**Conserto exato, parte 1: as células.**

| Arquivo | Item | "Depende de" hoje | Pôr |
|---|---|---|---|
| `roadmap/03` | `AR-PART-008` | `AR-PART-002, AR-DADO-007` | `AR-PART-002` |
| `roadmap/03` | `AR-PART-014` | `AR-PART-008, AR-DADO-033` | `AR-PART-008` |
| `roadmap/03` | `AR-PART-016` | `AR-PART-007, AR-DADO-019` | `AR-PART-007` |
| `roadmap/03` | `AR-PART-017` | `AR-PART-002, AR-DADO-017` | `AR-PART-002` |
| `roadmap/03` | `AR-PART-018` | `AR-PART-002, AR-DADO-020` | `AR-PART-002` |
| `roadmap/03` | `AR-PART-022` | `AR-PART-021, AR-DADO-011` | `AR-PART-021` |
| `roadmap/03` | `AR-PART-023` | `AR-PART-010, AR-DADO-016` | `AR-PART-010` |
| `roadmap/03` | `AR-PART-045` | `AR-PART-009, AR-DADO-015` | `AR-PART-009` |
| `roadmap/04` | `AR-DADO-007` | `AR-DADO-004` | `AR-DADO-004, AR-PART-001` |
| `roadmap/04` | `AR-DADO-015` | `—` | `AR-PART-045` |
| `roadmap/06` | `AR-CAMP-001` | `AR-PART-001, AR-DADO-024` | `AR-PART-001, AR-PART-003` |
| `roadmap/06` | `AR-CAMP-005` | `AR-DADO-015, AR-PART-045` | `AR-PART-045` |
| `roadmap/07` | `AR-NARR-009` | `AR-PART-003, AR-DADO-024` | `AR-PART-003` |
| `roadmap/07` | `AR-NARR-013` | `AR-DADO-024` | `AR-PART-003` |
| `roadmap/15` | `AR-PLAT-022` | `AR-PART-003, AR-DADO-024` | `AR-PART-003` |
| `roadmap/08` | `AR-HUD-008` | `AR-NARR-003` | `AR-PART-001` |
| `roadmap/08` | `AR-HUD-009` | `AR-NARR-004` | `AR-PART-001` |

Três frases completam as células:

- `AR-PART-003`, no fim de "O que é": "Inclui o formato de gravação da seção 7 de `INTERFACES.md`: gravar e ler um arquivo, a partir da fonte simulada."
- `AR-DADO-015`, trocar "O que é" por: "Histórico: a fonte `gravada` lê o arquivo de eventos que `AR-PART-045` tira do `git log`. Não reescreve a extração." (Hoje três itens fazem a mesma leitura do `git log`: `AR-PART-045`, `AR-DADO-015` e `AR-CAMP-005`.)
- `AR-HUD-008` e `AR-HUD-009`, no fim de "O que é": "Enquanto o narrador não existir, mostra o nome do lance; a frase do narrador entra quando `historia/` existir."

Com essas células, a mesma conta dá: `partida` fecha 47 de 53 na vez dela (todos os 45 da fase 03), `unidades` 39 de 42, `campanha` 15 (o formato e os dois capítulos, que é o que a fila promete), `reprise` 21 de 27, `som` 22 de 23. Nenhum ciclo novo.

Três acertos menores, do mesmo tipo, para um item sozinho não segurar o voto de uma equipe:

- `roadmap/07`, `AR-NARR-006`, "Depende de": trocar `AR-NARR-002, AR-CAMP-003` por `AR-NARR-002`. A campanha vem depois do narrador e depende dele, não o contrário.
- `AR-MAPA-032` depende de `AR-UNID-001`, que vem depois da passagem 2. Em `equipes/mapa-voto.md`: a passagem 2 fica com "`AR-MAPA-029` a `AR-MAPA-031` e `AR-MAPA-033` a `AR-MAPA-036`"; a passagem 3, com "`AR-MAPA-032` e `AR-MAPA-037` a `AR-MAPA-041`"; o item 8 de "Entregue" da passagem 2 desce para a passagem 3. Em `roadmap/01`, mover a linha de `AR-MAPA-032` do épico H para o épico I.
- `roadmap/10`, `AR-SOM-020` depende de `AR-DESE-010`, do desempenho, que vem quatro equipes depois. No fim de "O que é": "Fecha na vez do desempenho; não segura o voto do som."

**Conserto exato, parte 2: a segunda passagem na fila.** Mesmo com as células certas, sobra o que só fecha depois dos dados e da reprise: quase toda a fase 05 ("seu jeito vira o mundo"), a fase 09 (interação) e metade da interface. Hoje essas frentes não têm vez na fila: cada equipe aparece uma vez só. Pôr em `ROADMAP.md`, depois da linha 10 da tabela "As próximas dez equipes":

```
| 11 | segunda passagem de [`partida`](equipes/partida.md), [`unidades`](equipes/unidades.md), [`interface`](equipes/interface.md), [`reprise`](equipes/reprise.md) e [`campanha`](equipes/campanha.md), uma por vez | o que só fecha com os dados e com a reprise: "seu jeito vira o mundo" (fase 05), a interação (fase 09), a linha do tempo e a câmera do diretor na tela (`AR-HUD-005`, `010` a `013`, `016` a `020`, `026`), o ao vivo na reprise (`AR-NARR-012`), os objetivos como partidas (`AR-CAMP-012`, `013`, `016`, `017`, `019`, `021`, `022`) | `dados` passou no voto |
```

No parágrafo "Depois das dez", depois de `plataforma`, acrescentar: "a segunda passagem da `privacidade` (`AR-PRIV-004`, `017`, `018`, `020`, `021`, `022`, `029` e `030`, que dependem da plataforma e dos testes)".

Na tabela "A ordem", linha do passo 6, coluna "Fases": trocar `04, 05, 13` por `04, 05, 09, 13, e a segunda passagem de 02, 03, 06, 07 e 08`.

Em `equipes/LEIA.md`, seção 4, pôr as mesmas duas linhas na tabela, e na linha da `historia` tirar `interface` da coluna "Entrega para" (a interface vem antes dela).

**Conserto exato, parte 3: para não voltar a acontecer.** Em `roadmap/16`, `AR-TEST-019`, no fim do aceite: "; e a fila fecha: na ordem de `ROADMAP.md`, nenhuma equipe fica com item da própria fase preso atrás de equipe que vem depois".

### G2 · O portão pode abrir sem o dono ver a versão pública, e a montagem de hoje publicaria a página reprovada

**Onde:** `roadmap/14`, itens `AR-PUBL-002`, `AR-PUBL-003` e `AR-PUBL-009`; `mundos/build.mjs`.

**O que se viu.** A direção diz: "nada vai a público antes de o dono ver e aprovar". O roadmap repete a regra em prosa (decisão 5 do dono: "depois das duas sessões privadas"). Mas a coluna "Depende de" não a carrega. Segui as dependências de `AR-PUBL-003` ("abrir é um commit") até o fim. Elas **não** incluem:

- `AR-LANC-002` (o dono vê a versão pública na prévia privada) nem `AR-LANC-003` (a decisão de lançar);
- `AR-PUBL-005` (a prévia privada existir);
- `AR-PUBL-006` (a montagem levar a Arena) nem `AR-PUBL-009` (a página antiga sair da montagem);
- `AR-PUBL-018` (domínio), `AR-PUBL-019` (segurança da página), `AR-PRIV-004` (a montagem barrar capítulo interno), `AR-PRIV-025` (texto de privacidade), `AR-PUBL-004` (fechar de emergência, ensaiado), `AR-PLAT-018` (teto de gasto e alarme).

E hoje `mundos/build.mjs`, com `aberto: true`, monta `/mundo.html`, o escritório e os mundos antigos: exatamente o que o dono reprovou. Um "abre" dito depois da sessão da interna, seguido pela coluna, republicaria a página reprovada.

**Conserto exato.**

- `AR-PUBL-003`, "Depende de": trocar `AR-PUBL-002` por `AR-PUBL-002, AR-LANC-002, AR-LANC-003`.
- `AR-PUBL-002`, "Depende de": trocar por `AR-LANC-001, AR-PRIV-013, AR-PRIV-003, AR-DESE-011, AR-INTE-027, AR-PUBL-004, AR-PUBL-006, AR-PUBL-009, AR-PUBL-018, AR-PUBL-019, AR-PRIV-004, AR-PRIV-025, AR-PLAT-018`. No fim de "O que é": "; a montagem leva a Arena e não a página antiga; o fechamento de emergência foi ensaiado; o teto de gasto e o alarme foram testados".
- `AR-PUBL-009`, a linha inteira passa a ser:

```
| AR-PUBL-009 | O escritório e os mundos antigos saem da montagem agora. Com `aberto: true` e sem a Arena pronta, `mundos/build.mjs` falha com erro em vez de montar `/mundo.html`. | — | plataforma | plataforma | uma montagem de teste com o portão aberto termina com erro e não gera `mundo.html` nem `worlds/` | saída da montagem de teste | P | a fazer |
```

- Em `ROADMAP.md`, antes da tabela "As próximas dez equipes": "Antes de qualquer outra equipe, uma entrada curta da `plataforma` fecha `AR-PUBL-009`: é a trava do portão."
- `roadmap/16`, `AR-TEST-015`, no fim do aceite: "; com o portão aberto e sem a Arena, a montagem falha".

### G3 · O voto geral não exige a campanha, o "seu jeito" nem a interação

**Onde:** `roadmap/22`, item `AR-LANC-001`.

**O que se viu.** `AR-LANC-001` é o passo 7 da direção: "voto de todas as equipes; com 9,5 em tudo, o dono vê em privado". As dependências dele cobrem as fases 00 a 04, 07, 08, 10, 11 e 12. Nenhum item da fase 05 (18 itens), da fase 06 (24 itens) nem da fase 09 (19 itens) está antes do voto geral, nem antes da sessão com o dono (`AR-INTE-027`), nem antes dos critérios do portão (`AR-PUBL-002`). São três frentes que o dono pediu de forma explícita: a trajetória real da empresa narrada no mapa, o estilo de trabalho de cada pessoa dando forma ao mundo, e ações à mão de quem assiste, no lugar de uma interação feita só de falas. Pelo roadmap, dá para dizer "9,5 em tudo" sem nenhuma delas.

**Conserto exato.** `AR-LANC-001`, "Depende de": acrescentar `AR-CAMP-010, AR-CAMP-022, AR-JEIT-018, AR-INTR-011, AR-INTR-016`.

### G4 · Prova que só um humano dá, julgada por agentes, com a trava do 9

**Onde:** `equipes/LEIA.md`, seção 7; `equipes/som.md` (régua, critérios 2 e 4); `equipes/desempenho.md` (régua, critérios 2 e 9); cerca de 60 itens (lista abaixo).

**O que se viu.** O júri é sempre um agente (`LEIA.md`, seção 6). Um agente não ouve, não segura um celular e não usa leitor de tela de verdade. E ninguém de fora pode ver nada antes do dono. Mesmo assim:

- A régua do som pede "sessenta minutos sem laço evidente" (critério 2) e "de olhos fechados, o ouvinte acerta oito de dez" (critério 4). O item `AR-SOM-005` tem como prova a "ficha do ouvinte".
- A régua do desempenho dá 7 a quem prova "só por emulação" (critério 2). Com a trava da seção 7 ("se algum critério ficou abaixo de 9, a nota do olho é a nota desse critério"), um 7 reprova a equipe.
- A direção só deixa o dono ver depois do 9,5 em tudo. Então o único humano que poderia ouvir e segurar o aparelho só entra depois da nota que depende dele.

Do jeito que está, há duas saídas, as duas ruins: o agente escreve que ouviu (prova inventada, o contrário de "nota sem prova não vale"), ou o som e o desempenho nunca passam. `som.md` já percebeu metade do problema ("diga o que só um ouvido humano pode conferir e não foi conferido"), mas a regra geral não existe.

Itens que pedem pessoa de fora, ouvido, aparelho ou o próprio dono: 61 achados por busca, 46 deles nas fases 00 a 17. Os de ouvido, de aparelho e do próprio dono: `AR-SOM-005`, `006`, `008`, `010`, `018`, `020`; `AR-DESE-008`, `010`, `011`, `013`, `014`; `AR-INTR-018`; `AR-JEIT-017`. Os de "pessoa de fora": `AR-MAPA-002`, `037`; `AR-UNID-002`, `014`, `032`; `AR-JEIT-006`, `018`; `AR-CAMP-010`, `018`, `021`; `AR-NARR-019`, `027`; `AR-HUD-001`, `007`, `010`, `021`; `AR-INTE-012`; `AR-PUBL-021`; `AR-PLAT-020`; `AR-TEST-025`; `AR-DOCS-002`, `010`, `015`, `017`.

**Conserto exato.** É mudança de protocolo: a direção aplica e leva ao dono na lista de decisões (falta M12).

1. Em `equipes/LEIA.md`, seção 7, acrescentar o item 11:

```
11. **Prova de máquina e prova humana.** O júri é feito de agentes. Um agente não ouve, não segura um celular e não usa leitor de tela de verdade; e ninguém de fora vê nada antes do dono. Por isso:
    - "Pessoa de fora", "espectador que nunca viu" e "quem não construiu" são sempre um agente novo, sem contexto, que recebe só a tela (foto, quadros da gravação, texto) e responde por escrito. A ficha diz que foi um agente.
    - O que só um ouvido humano ou um aparelho de verdade confere leva, na coluna "Prova" do roadmap, a marca **(prova humana)**. Antes da sessão com o dono, o item vira "feito" com a prova de máquina escrita na própria linha, ganha a marca "prova humana pendente" e entra na lista "Para o dono conferir" do voto. Se o dono, ou quem ele indicar, conferir e reprovar, o item volta para "em obra".
    - Nenhum olho escreve que ouviu, que testou num aparelho ou que usou uma ferramenta que não usou. Nota dada assim é nota sem prova: não vale.
    - A lista "Para o dono conferir" de todos os votos é o roteiro da sessão privada (`AR-INTE-027`).
```

2. Em `equipes/som.md`, régua:
   - critério 2, "10 é": trocar por "em sessenta minutos gerados fora do tempo real, a medida não acha o mesmo trecho voltando igual além do limite que a equipe escreveu em `SOM.md` na primeira rodada; há pelo menos quatro seções, com variação e respiro. (prova humana pendente: o dono ouve na sessão privada)";
   - critério 4, "10 é": trocar por "os motivos se separam por medida (duração, altura e timbre: nenhum par com a mesma assinatura), e um agente sem contexto, lendo só a medida de cada som, liga oito de dez ao lance certo. (prova humana pendente: de olhos fechados, o dono acerta oito de dez)".
3. Em `equipes/desempenho.md`, régua:
   - critério 2, "10 é": acrescentar no fim "; enquanto o aparelho de `AR-DESE-010` não existir, vale a emulação quatro vezes mais lenta com a mesma meta, e o critério fica marcado 'aparelho pendente'"; "7 é": tirar "; ou só provado por emulação";
   - critério 9, "10 é": trocar por "a matriz dos três motores está preenchida com medida no computador; no celular, fica marcada 'aparelho pendente' até a sessão com o dono".
4. Em `votos/_modelo.md`, antes de "Para o roadmap", acrescentar a seção "## Para o dono conferir (prova humana)", com uma tabela de três colunas: item, o que falta ouvir ou testar, a prova de máquina que ficou no lugar.
5. Em `ROADMAP.md`, "Como ler um item", na linha "Prova": acrescentar "; a marca (prova humana) diz que só um ouvido ou um aparelho de verdade confere: ver `equipes/LEIA.md`, seção 7, item 11".
6. Marcar com **(prova humana)** a coluna "Prova" dos 13 itens de ouvido, de aparelho e do dono listados acima.

---

## 4. Faltas médias

### M1 · O roadmap vivo parou no primeiro dia

**Onde:** `ROADMAP.md`; `roadmap/01`, `11` e `17`; `equipes/mapa-voto.md`; `equipes/LEIA.md`, seção 7, item 8; `ACERVO.md`.

**O que se viu.** A regra 3 de "Quando atualiza" diz: ao reprovar, o diário da fase ganha uma linha com a nota e as três correções. As rodadas 2 e 3 do mapa foram gravadas (`2c9596f`, às 02h41, e `d866bdd`, às 05h20) e nenhuma linha entrou. Todo o conjunto ainda diz "primeiro voto, 8,25". Também ficou falso: "sem gravar no git" (fase 01), "nada foi medido em placa de vídeo" (fases 01 e 11; a rodada 3 mediu em duas placas), "ainda não há medida" (acervo, tópico desempenho). E uma frase já nasceu errada: `roadmap/17`, linha 17, diz "`docs/arena/votos/` está vazia: nenhum voto foi dado", quando o mesmo commit grava `votos/mapa-rodada-1.md`.

**Conserto exato.**

- `ROADMAP.md`, "O estado em uma frase": trocar "o mapa novo teve a primeira entrega e não passou no primeiro voto (mediana 8,25, contra 9,5), por isso volta para a mesma equipe" por "o mapa novo teve três rodadas (pré-votos de 8,25, 8,8 e 9,15, contra 9,5) e ainda não foi ao júri".
- `ROADMAP.md`, quadro de estado, linha 01, "O que falta para fechar": trocar por "as três correções da rodada 3 (mata do lado adversário, luz do fim de tarde e da noite, tropa de distância média); o voto do júri; depois os encaixes e o acabamento".
- `ROADMAP.md`, fila, linha 1, coluna "O que entrega": trocar a segunda frase por "Três rodadas de pré-voto: 8,25, 8,8 e 9,15. Falta o júri."
- `ROADMAP.md`, "Diário do roadmap", acrescentar:

```
- 01/12/2026, 02h00: roadmap, equipes, acervo, método e contrato gravados no git (`d056cb5`), antes da auditoria independente.
- 01/12/2026, 02h41: segunda rodada do mapa; pré-voto 8,8, não passou ([`votos/mapa-rodada-2.md`](votos/mapa-rodada-2.md)). Passagem 1 gravada como "em obra" (`2c9596f`).
- 01/12/2026, 05h20: terceira rodada do mapa; pré-voto 9,15, não passou ([`votos/mapa-rodada-3.md`](votos/mapa-rodada-3.md), `d866bdd`). Terceira reprovação seguida.
- 01/12/2026, 06h16: auditoria independente ([`AUDITORIA-2026-12-01.md`](AUDITORIA-2026-12-01.md)): VOLTA, nota 7,4.
```

- `roadmap/01`, "Diário da fase", acrescentar:

```
- 01/12/2026, 02h41: rodada 2; pré-voto de quem construiu, mediana 8,8: não passou. Correções pedidas: a mata do lado adversário, o celular em pé, a luz do fim de tarde e o relevo de longe.
- 01/12/2026, 05h20: rodada 3; pré-voto, mediana 9,15: não passou. Correções pedidas: mata do lado adversário mais densa e passagem gradual no rio; luz do fim de tarde e da noite; tropa de distância média. Medido em placa de vídeo: 248 quadros por segundo no mapa inteiro, 481 mil triângulos e 237 chamadas no modo leve.
```

- `roadmap/01`, bloco "Estado": trocar o título por "Estado em 01/12/2026, 05h20" e reescrever as seis frases com os números da rodada 3; tirar "sem gravar no git".
- `roadmap/11`, "Estado", segunda frase: acrescentar "Na rodada 3 (05h20): 237 chamadas e 481 mil triângulos no mapa inteiro, com 20% de folga; 248 quadros por segundo numa placa dedicada e 73 na integrada. Ainda nada em celular de verdade."
- `roadmap/17`, linha 17: trocar por "`docs/arena/votos/` tem o modelo e o pré-voto da rodada 1 do mapa. `docs/arena/fotos/` não existe."
- `equipes/mapa-voto.md`, seção "Onde a passagem 1 está": trocar a data por "01/12/2026, 05h20" e as três correções pelas da rodada 3.
- `equipes/LEIA.md`, seção 7, item 8, última frase: trocar por "Os registros que existem são os três pré-votos do mapa: 8,25, 8,8 e 9,15. Nenhum passou."
- `ACERVO.md`: no tópico Mapa, duas linhas novas para `votos/mapa-rodada-2.md` e `votos/mapa-rodada-3.md`; em "O que foi reprovado e por quê", duas linhas novas, com as três correções de cada rodada; no tópico Desempenho, trocar "Ainda não há medida nem aparelho fraco de referência" por "As medidas do mapa estão nos três votos; ainda não há aparelho fraco de referência".

### M2 · O pedido em uso, `equipes/mapa.md`, contradiz a tabela de arquivos e não aplica o método

**Onde:** `equipes/mapa.md`, linhas 5, 7, 19, 47 e 51.

**O que se viu.** É o único pedido em execução. Ele dá à equipe do mapa `public/arena/**`, a pasta inteira. A tabela de `LEIA.md`, seção 5, dá só os arquivos soltos na raiz: as subpastas são das outras equipes. Ele manda ler só a direção: não cita `LEIA.md`, `mapa-voto.md`, o método nem a fase. E não pede fichas de observação. O resultado está no disco: três rodadas, nenhuma ficha (`docs/arena/observacoes/mapa/` não existe), e 217 fotos numa pasta só, sem a pasta por rodada que o roadmap manda. Sobre o método, o dono deixou claro que é obrigatório e não tem exceção. O título da linha 19 traz o primeiro nome do dono, num repositório público.

**Conserto exato.**

- Linha 5, depois de "Leia inteiro, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md).": acrescentar "Leia também, inteiros: [`LEIA.md`](LEIA.md), [`mapa-voto.md`](mapa-voto.md) (o júri, a régua e as passagens 2 e 3), [`../METODO.md`](../METODO.md) e a fase [`../roadmap/01-mapa-e-motor.md`](../roadmap/01-mapa-e-motor.md)."
- Linha 7: trocar "`public/arena.html`, `public/arena/**` e `scripts/foto-arena.mjs`" por "`public/arena.html`, os arquivos soltos na raiz de `public/arena/` (não as subpastas das outras equipes), `public/arena/modelos/**` e `scripts/foto-arena.mjs`".
- Linha 19: trocar o primeiro nome por "o dono".
- Linha 47, no fim: "A cada rodada, uma ficha de observação por vista que mudou, em `docs/arena/observacoes/mapa/` (modelo em [`../observacoes/_modelo.md`](../observacoes/_modelo.md)), e as fotos em `/hd/home/obra/iaorg-apoio/fotos/arena/r<rodada>/`."
- Linha 51: trocar por "No formato de [`LEIA.md`](LEIA.md), seção 10, com os códigos dos itens (`AR-MAPA-001` a `AR-MAPA-027`) e o pré-voto pela régua de `mapa-voto.md`, de meio em meio ponto."
- Em `LEIA.md`, seção 2, na regra das fotos: acrescentar "(a equipe do mapa usa a pasta `arena`)".

### M3 · `INTERFACES.md` diz que existe o que é proposta

**Onde:** `INTERFACES.md`, seções 2, 4, 5 e 6.

**O que se viu.** A seção 4 é honesta: avisa que não foi conferida. A seção 2 não: diz que "cada evento chega num envelope" com `seq`, `em`, `quem` e `projeto`, e só marca `projeto` como "a confirmar". O envelope inteiro não existe. As diferenças exatas, contra o código de `d866bdd`:

| O contrato diz | No código | É o quê |
|---|---|---|
| envelope `{ seq, em, quem, projeto, ev }` (seção 2) | a vitrine entrega `{ tipo: 'estacao', id, ev }`, `{ tipo: 'agente', id, status }`, `{ tipo: 'evento', id, ev }`, `{ tipo: 'aplauso', total, n }` e `{ tipo: 'atualizar' }` (`server/vitrine.js`, `eventoPublico`) | proposta; `id` no lugar de `quem`; sem `seq`, sem `em`, sem `projeto` |
| `window.__arena` com a cena | `__arena.cena` | existe |
| a câmera | `__arena.camera` é o objeto de `criarCamera`; a câmera do Three é `__arena.camera.cam` | existe, com outro formato |
| a planta | não está em `__arena`; é o módulo `public/arena/planta.js` (`ROTAS`, `TORRES`, `QUARTEIS`, `VAUS`, `PONTES`, `PEDRAS`, `COVAS`, `NUCLEO`, `FONTE`, `ACAMPAMENTOS`, `TRILHAS`) | existe, em outro lugar |
| `alturaEm(x, z)` | `__arena.terreno.altura(x, z)` | existe, com outro nome |
| o relógio | não há; o tempo da partida é `__arena.sim.estado.tempo` e a hora do dia é `__arena.luz.estado.hora` | proposta |
| a qualidade (`leve` ou `pesado`) | `__arena.pesado`, verdadeiro ou falso | existe, com outro nome |
| `aoQuadro(fn)` | não existe | proposta |
| `aoLance(fn)` | não existe; o simulador guarda uma lista `__arena.sim.eventos`, com outros nomes (`onda`, `tropa_caiu`, `torre_caiu`) | proposta |
| `instalar(arena)` e carga por `import()` | não existe; `main.js` importa tudo de forma fixa | proposta |
| (não cita) | `__arena.pronto`, `erro`, `info`, `contar()`, `sim`, `renderer`, `luz`, `terreno`, `lod`. O script de foto depende de `pronto`, `erro`, `info` e `contar` | existe e falta no contrato |
| `?hora=`, `?cam=`, `?modo=pesado`, `?adiantar=` já existem (seção 5) | existem | certo |
| `?foto=1` e `?foto=2` propostos | `?foto`, com qualquer valor, já existe: esconde as dicas e prepara a tela para a foto. `?foto=2` hoje faz o mesmo que `?foto=1` | existe, com outro sentido |
| (não cita) | `?info=1` mostra os contadores na tela | existe e falta no contrato |
| `?fonte=`, `?partida=`, `?t=`, `?pausa=1`, `?telao=1`, `?seguir=`, `?medidor=1` | não existem | proposta, como o contrato diz |
| tabela "pública e interna" (seção 6) | o retrato público já entrega campos que a tabela não lista: nome da empresa, pessoa ou agente, ligado ou não, estado, cor, aparência, classe com o significado, nível e total de aplausos | incompleto |
| dia e noite "pelo relógio de verdade" | `luz.js` usa a hora de Brasília, fixa | falta no contrato (o item `AR-PART-036` pede o fuso da empresa) |

Além disso, a página do motor já tem um placar no topo (relógio, torres de cada lado, sol ou lua) e um minimapa. O contrato e o roadmap dão a barra do topo e o minimapa final à equipe da interface, e não dizem o que acontece com os do motor (falta P5).

**Conserto exato.**

- Seção 2, primeiro parágrafo: trocar "Cada evento chega num envelope:" por "**O envelope abaixo é proposta (a confirmar): hoje não existe.** O que a vitrine entrega hoje (`server/vitrine.js`, função `eventoPublico`) é `{ tipo: 'estacao', id, ev }`, `{ tipo: 'agente', id, status }`, `{ tipo: 'evento', id, ev }`, `{ tipo: 'aplauso', total, n }` e `{ tipo: 'atualizar' }`: sem `seq`, sem `em`, sem `projeto`, e com `id` no lugar de `quem`. O envelope proposto:"
- Seção 4: pôr a tabela acima (linhas de `window.__arena`) logo depois do primeiro parágrafo, com o título "O que existe em 01/12/2026 (commit `d866bdd`)".
- Seção 5, primeiro parágrafo: acrescentar "`?foto` (qualquer valor: esconde as dicas) e `?info=1` (contadores na tela)". No segundo parágrafo, depois de "`?foto=2` (mostra)": "(hoje `?foto` já existe com outro sentido: a equipe do mapa ajusta quando a interface chegar)".
- Seção 6: acrescentar uma linha: "| o que a vitrine já entrega hoje e ainda não tem decisão | nome da empresa, pessoa ou agente, ligado ou não, estado, cor, aparência, classe com o significado, nível, total de aplausos: cada um entra na lista do que pode ou sai da rota (`AR-PRIV-001`) | — |"
- Seção 5, no fim: "A hora do dia hoje é a de Brasília, fixa em `luz.js`. O fuso da empresa é o item `AR-PART-036`."

### M4 · Seis aceites em círculo

**Onde:** `roadmap/00` (épico B), `02`, `03`, `04`, `07`, `10` e `13`.

**O que se viu.** A coluna "Depende de" não tem ciclo. Os aceites têm. Cinco itens de "matéria-prima" da fase 00 só fecham quando o item que depende deles fecha: `AR-BASE-013` (aceite: "os três testes da estação passam") é dependência de `AR-DADO-004`, que é quem faz os testes passarem. O mesmo com `AR-BASE-014` e `AR-PART-037`, `AR-BASE-015` e `AR-SOM-001`, `AR-BASE-016` e `AR-NARR-008`, `AR-BASE-018` e `AR-INTE-001`. O sexto: `AR-UNID-015` é aceito contra "o orçamento definido em `AR-DESE-005`", e `AR-DESE-005` depende de `AR-UNID-015`.

**Conserto exato.** Inverter as cinco setas e trocar um aceite:

| Item | "Depende de" hoje | Pôr |
|---|---|---|
| `AR-DADO-004` | `AR-BASE-013` | `—` |
| `AR-BASE-013` | `—` | `AR-DADO-004, AR-DADO-005` |
| `AR-PART-037` | `AR-BASE-014` | `—` |
| `AR-BASE-014` | `—` | `AR-PART-037` |
| `AR-SOM-001` | `AR-BASE-015, AR-MAPA-030` | `AR-MAPA-030` |
| `AR-BASE-015` | `—` | `AR-SOM-001` |
| `AR-NARR-008` | `AR-BASE-016` | `AR-NARR-001` |
| `AR-BASE-016` | `—` | `AR-NARR-008` |
| `AR-INTE-001` | `AR-BASE-018` | `—` |
| `AR-BASE-018` | `—` | `AR-INTE-007` |

`AR-BASE-018`, coluna "Prova": trocar "ver fase 13" por "`git log` dos dois arquivos". `AR-UNID-015`, aceite: trocar por "200 tropas e 10 heróis dentro do orçamento do mapa (`AR-MAPA-025`: 600 chamadas de desenho e 600 mil triângulos); o teto da partida cheia sai depois, desta medida, em `AR-DESE-005`".

### M5 · O login do dono trava 24 itens

**Onde:** `roadmap/13`, `AR-INTE-022`; `roadmap/04`, `AR-DADO-038`.

**O que se viu.** O texto de `AR-INTE-022` diz "precisa da linha de comando logada **ou** do hook de git puro". A coluna diz `AR-BASE-031, AR-DADO-030`: as duas. Por isso `AR-BASE-031`, que só o dono faz, fica antes de 24 itens, entre eles o voto geral, a sessão privada e os critérios do portão. A decisão 6 do dono oferece "não fazer" como alternativa: pela coluna, essa alternativa não existe. E falta em `AR-INTE-022` a conta do dono (`AR-INTE-017`), sem a qual não há token.

**Conserto exato.**

- `AR-INTE-022`, "Depende de": trocar por `AR-DADO-030, AR-INTE-013, AR-INTE-017`.
- `AR-DADO-038`, "Depende de": trocar `AR-DADO-003, AR-DADO-016` por `AR-DADO-030, AR-DADO-016`; no fim de "O que é": "Com a sessão real de `AR-DADO-003`, se o dono tiver entrado na linha de comando; senão, com o hook de git puro."

### M6 · Os votos gravados não seguem o protocolo, e o júri nunca foi chamado

**Onde:** `votos/mapa-rodada-2.md` e `mapa-rodada-3.md`; `equipes/LEIA.md`, seções 7 e 8.

**O que se viu.**

- Os dois registros não usam o modelo: faltam a data e a hora, quem votou, o que foi julgado e a régua usada.
- As notas não são de meio em meio ponto (9,1; 9,2; 9,4).
- A nota de cada papel não sai da régua. Pela conta da seção 7 (média dos critérios, arredondada para baixo em meio ponto), a tabela por critério da rodada 3 dá **9,0**, não 9,15.
- A seção 8, item 6, manda a direção parar depois de três reprovações seguidas. Já são três. O texto não diz se pré-voto conta.
- O júri do dono nunca viu o mapa: o pré-voto de quem construiu segura a porta. E o pré-voto deixou passar coisa objetiva. Exemplo: a direção pede "duas travessias por rota" e o aceite de `AR-MAPA-003` pede "seis travessias contadas". A planta (`public/arena/planta.js`) tem uma travessia por rota, mais duas pontes e duas passagens de pedra na selva: sete, e uma por rota. Nenhum dos três pré-votos conferiu. O da rodada 3 deu 9,3 ao critério do rio, com a frase "o rio não mudou", e no critério da planta escreveu "falta conferir com o veterano".

**Conserto exato.**

- `equipes/LEIA.md`, seção 7, item 1, acrescentar no fim: "O pré-voto usa a mesma régua, o mesmo modelo de arquivo e a mesma conta do júri: notas de meio em meio ponto e nota de cada papel pela média dos critérios, com a trava. Na terceira rodada seguida com pré-voto abaixo de 9,5, a direção chama o júri assim mesmo, para um olhar de fora, e aplica a seção 8, item 6: pré-voto reprovado conta como reprovação."
- Nos dois registros de voto, a direção acrescenta o cabeçalho do modelo (data e hora, quem votou: "quem construiu, pré-voto", o que foi julgado, a régua) e uma linha: "Pela conta de `LEIA.md`, seção 7, este pré-voto dá 9,0."
- `roadmap/01`, "Diário da fase": "A direção pede duas travessias por rota; a planta tem uma por rota e quatro na selva (sete no total). `AR-MAPA-003` pede seis. A decidir antes do voto do júri: muda a planta ou muda o aceite." E uma ficha de observação nova, em `observacoes/mapa/`, com a contagem.

### M7 · A lista de termos proibidos não existe, não tem dono nem caminho

**Onde:** `AR-MAPA-040`, `AR-NARR-005`, `AR-NARR-007`, `AR-TEST-014`, `AR-MULT-010`, `AR-ACES-018`, `AR-EDIT-003`, `AR-BIBL-023`; `equipes/LEIA.md`, seção 5.

**O que se viu.** Oito itens usam "a lista de termos proibidos". Nenhum a cria. A tabela de arquivos não diz de quem ela é nem onde fica. O primeiro uso é da equipe da história, a sexta da fila; o guarda que a "tem" é da equipe dos testes, a décima quinta. E já há trabalho a fazer com ela:

- `public/arena/simulador.js`, linhas 15 a 19: as classes dos heróis de demonstração não são as de `public/arquetipos.js` (o item `AR-BASE-002`, feito). Uma delas, `Invocador`, é a palavra que um jogo conhecido do gênero usa, em português, para o jogador.
- A classe `Guardião` (`public/arquetipos.js`) e o "Guardião do rio" da direção têm o mesmo nome. O narrador diria que o Guardião enfrenta o Guardião.

**Conserto exato.**

- Item novo em `roadmap/17`, épico A:

```
| AR-DOCS-024 | A lista de termos proibidos: nomes, marcas e termos próprios de jogos existentes do gênero, em português, inglês e espanhol, num arquivo só, que os guardas não varrem. | — | direção | historia | o arquivo `docs/arena/termos-proibidos.txt` existe, com a data e a origem de cada grupo de termos; o teste do narrador e o guarda de originalidade leem dele | o arquivo e a saída dos dois testes | P | a fazer |
```

- Acrescentar `AR-DOCS-024` ao "Depende de" dos oito itens acima.
- `equipes/LEIA.md`, seção 5, linha da direção de jogo: acrescentar `docs/arena/termos-proibidos.txt`.
- `AR-NARR-005`, no fim de "O que é": "Resolve a colisão de nomes entre a classe `Guardião` e o Guardião do rio."
- Pedido à equipe do mapa, na próxima rodada: em `public/arena/simulador.js`, linhas 15 a 19, usar as classes de `public/arquetipos.js` conforme o personagem (`knight`: Guardião; `mage`: Arquimago; `ranger`: Batedor; `barbarian`: Desbravador; `rogue_hooded`: Escriba).

### M8 · Privacidade: sete buracos

**Onde:** `roadmap/12`, `03`, `06`, `14`, `18`; `INTERFACES.md`, seção 6; `ROADMAP.md`, decisão 3 do dono.

O roadmap trata a dedução, e trata bem. O que falta:

| # | O que se viu | Conserto exato |
|---|---|---|
| a | **Nome de pessoa por escolha do dono.** `AR-PRIV-002` deixa sair o primeiro nome "se o dono escolher". Quem decide é a empresa, não a pessoa. O próprio roadmap diz, em `dados.md`: "quem decide o que aparece é a pessoa". | `AR-PRIV-002`: trocar "nome de pessoa (salvo se o dono escolher o primeiro nome)" por "nome de pessoa (o primeiro nome só sai se o dono ligar a opção **e** a própria pessoa aceitar; sem o aceite dela, sai a classe)". Mesma troca em `INTERFACES.md`, seção 6, linha "quem", e em `ROADMAP.md`, decisão 3, alternativa: "primeiro nome no lugar da classe, só de quem aceitar". |
| b | **O nível ordena as pessoas.** Classe e nível vêm da direção. Mas o nível sai do volume de trabalho: quem lê os níveis ordena as pessoas. O épico da dedução não cita o nível, e o aceite de `AR-PART-032` ("nenhum campo do retrato permite ordenar pessoas por volume") é impossível com ele. | Item novo `AR-PRIV-031` em `roadmap/12`, épico B (a linha está logo abaixo desta tabela). Acrescentar `AR-PRIV-031` às dependências de `AR-PRIV-013`. `AR-PART-032`, aceite: "fora o nível, que a direção pede, nenhum campo do retrato permite ordenar pessoas por volume; o nível na pública segue `AR-PRIV-031`". |
| c | **A lista do que pode não cobre o que já sai.** `AR-PRIV-001` diz "mais nada", mas o retrato público de hoje já entrega nome da empresa, pessoa ou agente, estado, cor, aparência, significado da classe e total de aplausos. | `AR-PRIV-001`, no fim de "O que é": "A lista parte do que a vitrine já entrega (`retratoPublico`, em `server/vitrine.js`): cada campo de hoje entra na lista ou sai da rota. Nenhum fica sem decisão." |
| d | **Três textos sobre o título do objetivo.** `AR-PRIV-002` diz que o título nunca sai; `AR-DADO-033` e `INTERFACES.md` dizem que sai se o dono escrever um texto público; `AR-CAMP-012` fala em "título genérico". | `AR-PRIV-002`: trocar "título de tarefa e de objetivo" por "título de tarefa e título real de objetivo (o texto público que o dono escrever é outro campo, da lista do que pode)". |
| e | **Heróis com nome em "cole o seu repositório".** `AR-BIBL-016`, `AR-LANC-012` e `AR-LANC-013` encenam repositórios de terceiros. Nada diz se os autores aparecem com nome ou usuário. | `AR-BIBL-016`, no fim do aceite: "; os heróis aparecem pela classe, sem nome nem usuário do autor". |
| f | **A hora exata nas gravações públicas.** `AR-PRIV-005` propõe atraso só para o ao vivo. As gravações dos capítulos (`AR-PUBL-008`) levam a hora de cada evento: a rotina de quem trabalhou fica num arquivo estático. | `AR-PRIV-005`, no fim de "O que é": "Vale também para as gravações públicas dos capítulos (`AR-PUBL-008`): sai a ordem e a duração; a hora exata de cada evento, não." |
| g | **O hash do commit na camada pública.** `campanha.md` proíbe o assunto do commit na gravação pública. Mas `AR-CAMP-009` pede "hash ou data" na tabela de marcos, e o hash leva ao assunto em um clique. | `AR-CAMP-009`, no fim do aceite: "; a tabela com hash fica em `docs/arena/CAMPANHA.md` e na camada interna; a camada pública do capítulo leva só a data do marco". |

A linha do item novo da letra b:

```
| AR-PRIV-031 | Nível: o nível de cada herói ordena as pessoas por volume de trabalho, mesmo sem placar. Avaliar faixas na pública (por exemplo, três) e o nível exato só na interna. | AR-PRIV-001, AR-PART-037 | privacidade | privacidade | o atacante não consegue ordenar as pessoas por volume com o que a pública mostra; a decisão do dono está registrada | relatório do ataque e o registro da decisão | P | a fazer |
```

### M9 · "Nunca um time simulado" só existe em prosa

**Onde:** `roadmap/14`, `07`, `06`; `public/arena/main.js`.

**O que se viu.** A direção diz que, sem ninguém trabalhando, o site mostra os melhores momentos "e não um time simulado". O roadmap repete em "o que não fazer", e três itens falam do caso sem sinal. Mas hoje `/arena.html` nasce simulada: `main.js` sempre cria o simulador. E nenhum item nem guarda impede a montagem pública de levar o simulador ou a fonte `simulada`.

**Conserto exato.** Item novo em `roadmap/14`, épico B:

```
| AR-PUBL-027 | A montagem pública não leva simulação: o simulador do motor e a fonte `simulada` ficam de fora; `?fonte=simulada` na pública cai nos melhores momentos. | AR-PUBL-006, AR-MAPA-032 | plataforma | historia | a lista de arquivos da montagem não tem `simulador.js` nem a fonte simulada; a página montada, aberta com `?fonte=simulada`, mostra a reprise com a data | lista de arquivos e foto da página montada | P | a fazer |
```

Acrescentar `AR-PUBL-027` às dependências de `AR-PUBL-002`.

### M10 · Combate com vencedor, sem regra de fato

**Onde:** `roadmap/02`, `AR-UNID-014`; `roadmap/03`.

**O que se viu.** A direção diz: "nenhum combate inventado". `AR-UNID-014` descreve o encontro assim: "as duas ondas param, trocam golpes", e o aceite pede que quem assiste diga "quem venceu". Nenhuma regra diz o que decide o vencedor. `AR-PART-011` só cobre um lado: falha fechada, as adversárias caem. Não há regra para a nossa onda: se ela cai, quando para, onde some. Sem a regra, alguém vai sortear.

**Conserto exato.** Item novo em `roadmap/03`, épico C:

```
| AR-PART-046 | O fim de uma onda e o resultado de um encontro: a regra diz, só com fatos, o que acontece com a nossa onda quando encontra tropas adversárias e quando chega à torre. Nenhum sorteio decide quem vence. | AR-PART-010, AR-PART-011 | partida | partida | toda tropa que cai, nossa ou adversária, tem um evento de trabalho por trás; o teste de propriedade não acha queda sem evento | teste de propriedade em `scripts/test-partida.mjs` | M | a fazer |
```

`AR-UNID-014`: acrescentar `AR-PART-046` às dependências e trocar o aceite por "quem assiste diz, em 4 de 5 casos, que fato decidiu o encontro (a falha fechou ou segue aberta)".

### M11 · Dois júris que nunca votam, e a regra não diz quando o júri da própria equipe vota

**Onde:** `equipes/editor.md`, `equipes/lancamento.md`, `equipes/LEIA.md` (seção 7, item 7), coluna "Vota" das fases 20 e 22.

**O que se viu.** Os dois arquivos definem um júri e uma régua. A coluna "Vota" do roadmap nunca cita `editor` nem `lancamento`: todos os itens das duas equipes são votados por outros júris. O júri da `multiempresa` vota 3 itens de 15; o da `interna`, 6 de 30. A regra dos votos cruzados diz "o item só fecha com os dois aprovados", mas não diz se o júri da própria equipe vota sempre. Hoje, pela coluna, as réguas do editor e do lançamento nunca são usadas.

**Conserto exato.** `equipes/LEIA.md`, seção 7, item 7: trocar a primeira frase por "**Votos cruzados:** o júri da própria equipe vota sempre a entrega inteira, pela régua da equipe. A coluna 'Vota' do roadmap diz, item a item, que júri fecha o item; quando é outro (desempenho, privacidade, acesso…), a direção chama esse júri só para esses itens, com os critérios da régua dele que se aplicam."

### M12 · Decisões que a direção tomou sozinha e que não estão na lista do dono

**Onde:** `ROADMAP.md`, seção "O que só o dono decide".

**O que se viu.** A lista tem 9 decisões. Faltam pelo menos seis, todas tomadas dentro do roadmap sem aparecer nela: qual história vai a público, contar a reprovação, não existir derrota, o protocolo do voto, o modelo de cada papel e onde o próprio roadmap fica guardado.

**Conserto exato.** Acrescentar as linhas 10 a 15:

```
| 10 | Qual é a "nossa história" que vai a público | só a história deste projeto, tirada do repositório, que já é público; o trabalho real das empresas do dono fica só na interna | levar também o ao vivo do trabalho real, saneado, de uma empresa que ele escolher | `AR-CAMP-006`, `AR-CAMP-007`, `AR-INTE-018`, `AR-PUBL-013` |
| 11 | Contar em público que a primeira versão foi reprovada | contar, na língua do jogo, sem citar ninguém | não contar | `AR-CAMP-011` |
| 12 | Não existe derrota: o nosso Núcleo nunca cai, herói não cai, o fim sem vitória é trégua | manter | as nossas torres caem quando a falha fica aberta | `AR-PART-028`, `AR-PART-029`, `AR-PART-032` |
| 13 | O protocolo do voto: pré-voto de quem construiu; nota de cada olho pela média dos critérios, com trava; prova de máquina e prova humana; doze júris além dos sete da direção | manter, com os consertos da auditoria | só os sete júris da direção votam, cada pessoa com a nota dela | `equipes/LEIA.md`, seção 7 |
| 14 | Que modelo constrói e que modelo julga | conferir com a ordem vigente do dono sobre modelos; a regra de hoje veio do ponto de retomada, não da direção | — | `equipes/LEIA.md`, seção 6 |
| 15 | O roadmap, a lista de decisões e a ordem do lançamento ficam neste repositório, que é público e é do autor do projeto base | manter o roadmap; levar para fora do repositório esta tabela e a fase 22 | manter tudo aqui | `AR-DOCS-003` |
```

Sobre a linha 15: `equipes/LEIA.md`, seção 2, proíbe "nada estratégico" em documento do repositório. A tabela "O que só o dono decide" fala de quando avisar o autor do projeto base, e está no repositório dele.

---

## 5. Faltas pequenas

| # | Onde | O que se viu | Conserto exato |
|---|---|---|---|
| P1 | `roadmap/00`, `AR-BASE-025`; `roadmap/17`, `AR-DOCS-006`; `roadmap/01`, `AR-MAPA-031`, `033`, `036` | os cinco erros de estado da seção 2 | os da tabela da seção 2 |
| P2 | `ROADMAP.md`, topo e quadro | depois dos consertos os números mudam | refazer: 627 itens; 27 feitos, 39 em obra, 552 a fazer, 9 cancelados. Fase 01: 42 itens (30 em obra, 12 a fazer); 03: 46; 12: 31; 14: 27; 17: 24 (8 em obra, 16 a fazer); 21: 19 a fazer e 1 cancelado |
| P3 | `ROADMAP.md`, fila, linha 2; `equipes/LEIA.md`, seção 4, linha 2 | um diz que a partida "só começa quando o mapa foi entregue ao júri"; o outro, que ela entra depois de "—" | escolher um e copiar no outro. Sugestão, para a fila não ficar presa no mapa: "depois da terceira rodada do mapa" |
| P4 | `roadmap/00`, linha 15; `roadmap/14`, linha 16; `roadmap/15`, linhas 15 e 27 | o nome do segundo remoto do git é o usuário de uma pessoa | trocar por "o fork" |
| P5 | `public/arena.html`, `public/arena/minimapa.js`; `roadmap/01` | o motor já tem placar e minimapa; nenhum item diz que eles saem quando a interface chega. O placar usa os símbolos de sol e de lua, que muitos aparelhos desenham como emoji | item novo `AR-MAPA-042` em `roadmap/01`, épico I (a linha está logo abaixo desta tabela) |
| P6 | `roadmap/22`, `AR-LANC-019` | "corrigir em 72 horas" é prazo inventado; a direção diz "sem pressa" | trocar "Corrigir em 72 horas" por "Corrigir primeiro" e o aceite por "a correção de maior ganho está no ar e votada; se for vazamento, o portão fecha antes (`AR-PRIV-030`)" |
| P7 | `roadmap/20`, `AR-EDIT-007` e `AR-EDIT-008` | plantas novas contrariam "o jogo é um mapa só" enquanto o dono não mudar a direção | acrescentar `AR-POS-021` ao "Depende de" dos dois |
| P8 | `roadmap/13`, `AR-INTE-016` | na interna, o escritório continua sendo a tela de entrada e a Arena é opção. É onde o dono vai ver pela primeira vez | no fim do aceite: "; na nossa instância interna, a Arena é a tela de entrada" |
| P9 | `roadmap/14`, `AR-PUBL-004`; `roadmap/12`, `AR-PRIV-030`; `roadmap/22`, `AR-LANC-016` | ensaiar "fechar o portão" exige um portão aberto; não está dito onde | no fim do aceite dos três: "; o ensaio é num site de teste, nunca no endereço público" |
| P10 | `roadmap/09`, `AR-INTR-008`; `roadmap/20`, `AR-EDIT-009` | a direção escreve em arquivo que a tabela dá a outra equipe (`PRIVACIDADE.md`, guia de contribuição) | `AR-INTR-008`, prova: "a decisão está no diário da fase 09 e entra em `docs/arena/PRIVACIDADE.md` com `AR-PRIV-001`". `AR-EDIT-009`, aceite: "a regra está no diário da fase 20 e entra no guia com `AR-DOCS-018`" |
| P11 | `ROADMAP.md`, "Como ler um item" | os números de aceite (2 s, 30 quadros, 2,5 MB, 4 de 5, 85%) são alvos da direção, sem medida | acrescentar na linha "Aceite": "Os números são alvos da direção, escritos em 01/12/2026 sem medida. A equipe dona confirma ou corrige o alvo na primeira rodada, por escrito." |
| P12 | `ACERVO.md`, tópicos Mapa e Partida | `public/arena/planta.js` (as coordenadas que a partida, o elenco e a interface vão ler) não está no acervo | linha nova nos dois tópicos: "A planta como dados: rotas, torres, quartéis, travessias, covas \| `public/arena/planta.js`" |
| P13 | `docs/chegada/RETOMAR.md` | o topo diz "Estado em 30/11/2026, 21h35" e o próximo passo ainda é "nada do mapa novo foi construído". O acervo manda todo mundo ler | a direção põe o estado de 01/12 no topo (`AR-DOCS-022`) |
| P14 | fases 04, 14, 15, 16, 17, 18, 21 | 37 itens repetem o aceite de outro item (lista na seção 6, pergunta 3). Cinco dos 27 "feito" são a mesma entrega contada duas vezes: `AR-DADO-001` e `AR-BASE-003`; `AR-PUBL-001` e `AR-BASE-008`; `AR-PLAT-002` e `AR-BASE-009`; `AR-PLAT-015` e `AR-BASE-012` | não apagar. No começo de "O que é" do item repetido: "Mesmo aceite de `<código>`: fecham juntos." |
| P15 | 20 itens (lista na seção 6, pergunta 3) | regras e rotinas que nunca fecham contadas como item; `AR-PLAT-001` é regra e está "feito" | marcar o tamanho como "rotina" numa frase no começo de "O que é" e dizer em `ROADMAP.md`, "Os quatro estados": "regra permanente não vira 'feito': fica 'em obra' enquanto vale" |
| P16 | `equipes/LEIA.md`, seção 7, item 4 | cada olho dá nota aos 12 critérios, mesmo fora do que ele julga; com a trava, um 8,5 de quem não é do assunto reprova a equipe | opcional: "cada olho dá nota aos critérios do seu olhar (coluna 'o que ele julga') e pode se abster nos outros; a média é sobre os que julgou" |

A linha do item novo de P5:

```
| AR-MAPA-042 | Quando `hud/` existe, o placar do topo e o minimapa simples do motor saem da tela; sem `hud/`, continuam como reserva de desenvolvimento. | AR-MAPA-030, AR-HUD-001, AR-HUD-007 | mapa | interface | com a pasta `hud/` presente há um placar só e um minimapa só; sem ela, a página abre como hoje | par de fotos, com e sem a pasta | P | a fazer |
```

Os 16 itens genéricos têm conserto um a um na seção 6, pergunta 3.

---

## 6. As nove perguntas da tarefa

**1. Estado falso.** Taxa de erro de 3,9% (5 em 128). Nenhum "feito" falso. Os erros são um "cancelado" que é suspenso e quatro "a fazer" com trabalho começado. O problema maior não é o item: é a prosa de estado, que ficou velha com as rodadas 2 e 3 (falta M1).

**2. Contradição com a direção.**

| O que procurar | Resultado |
|---|---|
| Volta do escritório | nenhum trabalho novo no escritório. Fica o detalhe de `AR-INTE-016` (falta P8) |
| Interação feita só de falas | não volta: fases 08 e 09 têm o que fazer, e a conversa pública está proibida por escrito |
| Combate inventado | o roadmap proíbe em seis lugares, mas `AR-UNID-014` pede vencedor sem regra de fato (falta M10) e a montagem pública não tem guarda contra simulação (falta M9) |
| Publicação antes de o dono ver | possível pela coluna "Depende de" (falta G2) |
| Nota abaixo de 9,5 | nenhuma |
| Nome ou termo de jogo existente | nenhum nos documentos. No código do mapa, uma classe (falta M7) |
| Outras | prazo de 72 horas contra "sem pressa" (P6); plantas novas contra "um mapa só" (P7); "duas travessias por rota" não cumprido na planta (M6) |

**3. Itens genéricos.** Critério: o item não diz o que entregar, ou o aceite não dá para conferir como está escrito, ou a prova é só "registro" ou "leitura".

| Fase | Itens | Genéricos | Só de olho ou de ouvido | Regra ou rotina | Decisão do dono | Repetem outro item | Cancelados |
|---|---|---|---|---|---|---|---|
| 00 | 31 | 1 | 0 | 0 | 1 | 0 | 7 |
| 01 | 41 | 2 | 6 | 0 | 0 | 0 | 0 |
| 02 | 34 | 0 | 8 | 0 | 0 | 0 | 0 |
| 03 | 45 | 0 | 0 | 0 | 0 | 0 | 0 |
| 04 | 38 | 0 | 0 | 0 | 0 | 4 | 0 |
| 05 | 18 | 0 | 2 | 0 | 0 | 2 | 0 |
| 06 | 24 | 0 | 0 | 0 | 0 | 2 | 0 |
| 07 | 28 | 1 | 0 | 0 | 0 | 0 | 0 |
| 08 | 27 | 1 | 1 | 0 | 0 | 1 | 0 |
| 09 | 19 | 1 | 0 | 1 | 0 | 1 | 0 |
| 10 | 21 | 0 | 4 | 0 | 0 | 0 | 0 |
| 11 | 24 | 0 | 0 | 1 | 0 | 0 | 0 |
| 12 | 30 | 1 | 0 | 1 | 0 | 3 | 0 |
| 13 | 30 | 1 | 0 | 0 | 1 | 0 | 0 |
| 14 | 26 | 0 | 0 | 0 | 2 | 3 | 0 |
| 15 | 24 | 0 | 0 | 4 | 0 | 4 | 0 |
| 16 | 25 | 0 | 0 | 0 | 0 | 4 | 0 |
| 17 | 23 | 1 | 0 | 4 | 0 | 2 | 0 |
| 18 | 23 | 0 | 0 | 1 | 5 | 3 | 0 |
| 19 | 17 | 1 | 0 | 0 | 1 | 1 | 0 |
| 20 | 13 | 0 | 0 | 0 | 0 | 0 | 1 |
| 21 | 20 | 1 | 0 | 0 | 0 | 6 | 0 |
| 22 | 20 | 2 | 0 | 1 | 2 | 1 | 0 |
| 23 | 21 | 3 | 0 | 7 | 1 | 0 | 0 |
| **Total** | **622** | **16** | **21** | **20** | **13** | **37** | **8** |

Somando sem repetir, 94 dos 622 itens (15%) não são entrega própria com aceite conferível. O resto, 528, é.

Os 16 genéricos e o conserto de cada um:

| Item | O que falta | Conserto |
|---|---|---|
| `AR-BASE-018` | prova "ver fase 13" | prova: "`git log` dos dois arquivos" |
| `AR-MAPA-031` | o aceite só fala das torres; o item promete também o Núcleo com escudo e o Núcleo caído | aceite: "seis fotos por lado: torre inteira, três níveis de dano, torre caída e Núcleo (com escudo e caído), legíveis de longe"; prova: "doze fotos" |
| `AR-MAPA-035` | "uso de CPU perto de zero" | "com a aba escondida, nenhum quadro é desenhado: o contador de quadros para" |
| `AR-NARR-023` | "um minuto que se entende" | aceite: "o agente sem contexto conta três de quatro fatos do dia depois de assistir" |
| `AR-HUD-015` | "celular deitado e tablet", sem aceite para o tablet | "O que é": "Celular deitado (844×390) e tablet (1024×768): os painéis se rearranjam"; aceite: acrescentar "; nas duas telas, 60% ou mais livre para o mapa" |
| `AR-INTR-011` | "não rouba o foco" provado por uma foto | aceite: "o aviso não abre janela, não toca som e não tira o foco do teclado"; prova: "teste automatizado do foco" |
| `AR-PRIV-006` | "o risco está avaliado" | aceite: "o parecer diz o que se deduz do número de ondas e termina em uma de duas linhas: proteção com teste, ou risco aceito pelo dono, com data" |
| `AR-INTE-023` | "a fila de trabalho como ordem de turno" não está na direção nem no aceite | tirar essa parte do item, ou abrir item novo com aceite próprio |
| `AR-DOCS-021` | "ninguém o toma por atual" | aceite: "cada arquivo de `docs/rpg/` tem, na primeira linha depois do título, o aviso com o caminho de `docs/arena/`" |
| `AR-MULT-011` | "a marca da empresa na base": que marca, de que arquivo, quem modera | "O que é": "As iniciais ou a cor da empresa num estandarte da base. Sem envio de imagem." |
| `AR-ACES-012` | "se um dia houver" | marcar como cancelado, com o motivo na linha; a legenda entra como aceite de `AR-POS-011` |
| `AR-LANC-015` | "plantão": de quem | "O que é": "As primeiras 48 horas: o que a vigia olha sozinha, o que avisa o dono e o que fazer em cada alarme" |
| `AR-LANC-019` | prazo de 72 horas | falta P6 |
| `AR-POS-006` | "outros serviços": qual | nomear o primeiro, ou marcar "ideia, sem data" |
| `AR-POS-008` | "outras ferramentas": qual | o mesmo |
| `AR-POS-015` | "quando ela fizer diferença" | marcar "ideia, sem data" |

Os 21 "só de olho ou de ouvido" (aceite sem número e sem dizer quem julga): `AR-MAPA-001`, `004`, `008`, `009`, `015`, `024`; `AR-UNID-001`, `006`, `008`, `012`, `016`, `017`, `024`, `028`; `AR-JEIT-008`, `010`; `AR-HUD-012`; `AR-SOM-006`, `007`, `008`, `010`. Conserto: no fim do aceite de cada um, "julgado pelo agente sem contexto, que acerta N de M", como já fazem `AR-UNID-002` e `AR-UNID-014`.

As 20 regras e rotinas: `AR-INTR-014`; `AR-DESE-024`; `AR-PRIV-028`; `AR-PLAT-001`, `003`, `005`, `019`; `AR-DOCS-009`, `012`, `019`, `022`; `AR-BIBL-001`; `AR-LANC-010`; `AR-POS-001`, `003`, `013`, `016`, `017`, `018`, `021`.

Os 37 repetidos: `AR-DADO-001`, `002`, `009`, `015`; `AR-JEIT-001`, `016`; `AR-CAMP-015`, `022`; `AR-HUD-018`; `AR-INTR-009`; `AR-PRIV-022`, `029`, `030`; `AR-PUBL-001`, `007`, `017`; `AR-PLAT-002`, `011`, `015`, `024`; `AR-TEST-005`, `012`, `013`, `016`; `AR-DOCS-016`, `017`; `AR-BIBL-009`, `011`, `018`; `AR-MULT-006`; `AR-ACES-001`, `002`, `003`, `007`, `008`, `011`; `AR-LANC-016`.

**As fases 19 a 23 se sustentam?** Em dois terços. Dos 91 itens, 28 são genéricos, rotina, decisão do dono, repetição ou cancelados. A fase 19 se sustenta (14 de 17 são entrega de verdade). A 20 é ideia da direção, não pedido do dono: vale como reserva. A 21 tem 6 itens que só reprovam aceite de outras fases. A 22 se sustenta e põe a ordem certa. A 23 é metade rotina: deveria ser uma lista de rotinas, não 21 itens. Nada disso atrapalha as dez próximas equipes.

**4. Dependências.** Nenhum ciclo e nenhuma dependência para item que não existe. Mas: a fila não fecha (G1); o portão e o voto geral têm dependência faltando (G2, G3); seis aceites em círculo (M4); uma dependência "e" onde o texto diz "ou" (M5); um item que depende de item cancelado (`AR-BASE-026` depende de `AR-BASE-021`: tirar a dependência).

**5. Os times.**

| O que procurar | Resultado |
|---|---|
| Duas equipes no mesmo arquivo | as 20 linhas da tabela de `LEIA.md` batem com os pedidos, menos `mapa.md`, que dá a pasta inteira ao mapa (M2). Dois itens da direção escrevem em arquivo de outra equipe (P10) |
| Pedido sem o que ler, entregar, regras e conferência | só `mapa.md` (M2) |
| Júri igual a quem constrói | nenhum. No mapa, três dos quatro papéis de quem constrói têm o mesmo nome dos olhos do júri: são agentes diferentes, mas o registro do voto precisa dizer quem votou (M6) |
| Régua de gosto | nenhuma: 220 critérios em 20 réguas, todos com 10 e 7 |
| Júri sem item para votar | `editor` e `lancamento` (M11) |

As três decisões do autor estão na seção 7.

**6. `INTERFACES.md` contra o motor.** A tabela de diferenças está na falta M3. Em uma frase: da seção 4, existem a cena, a câmera e a altura do terreno (com outros nomes); a planta existe como módulo; relógio, `aoQuadro`, `aoLance`, `instalar` e a carga dos módulos são proposta. O envelope da seção 2 é proposta inteira e está escrito como se existisse.

**7. Privacidade.** Nenhum item manda a versão pública mostrar texto estratégico, repositório ou cliente. Nome de pessoa: sim, o primeiro nome, por escolha do dono e sem o aceite da pessoa (M8a). O vazamento por dedução é tratado: hora, volume, rotas, incidentes, mana, equipe pequena, código estável, pessoa ou agente, e a assinatura do pedido. Faltam o nível, a hora nas gravações e o hash nos marcos (M8b, f, g).

**8. O método.**

Dez perguntas feitas ao `ACERVO.md`, como faria quem recebe uma tarefa:

| # | Pergunta | Achou em um minuto? |
|---|---|---|
| 1 | Qual é a régua do voto do mapa? | sim |
| 2 | Onde está o último voto do mapa? | não: o acervo só cita a rodada 1 |
| 3 | Onde estão as coordenadas das rotas e das torres? | não: `planta.js` não está no acervo |
| 4 | Como tiro uma foto da Arena sem tela? | sim |
| 5 | O que a versão pública pode mostrar? | sim |
| 6 | Existe medida de desempenho do mapa? | não: diz que não há, e há |
| 7 | O que o dono decidiu, e onde está escrito? | sim |
| 8 | Onde fica a lista de termos proibidos? | não: ela não existe (M7) |
| 9 | Como rodo os testes, e quais passam? | sim, com o comando exato na ficha |
| 10 | Qual é o defeito da versão interna? | sim |

Seis de dez. Das quatro falhas, duas são acervo velho (M1), uma é arquivo que falta no índice (P12) e uma é coisa que não existe (M7).

`METODO.md` e as fichas servem para um agente que nunca viu o projeto: os seis passos são claros, o modelo de ficha é curto e as quatro fichas existentes são boas, com comando, saída e nota na régua. Dois reparos: o método não diz quem é a "pessoa de fora" (G4), e a única equipe em obra não o está seguindo, porque o pedido dela não manda (M2).

**9. O que falta.**

| Frente que o dono citou | Itens | Suficiente? | Na ordem certa? |
|---|---|---|---|
| A história real contada no mapa e seguida ao vivo | fase 06 (24), ponte e ao vivo na fase 14 (5), fase 04 | sim | não: a campanha fecha zero itens na vez dela (G1) e não entra no voto geral (G3). Falta decidir qual história é pública (M12, linha 10) |
| O enredo no comando do que se move | fase 07, épicos C, D e E (15) | sim | não: o tocador de gravação depende dos dados (G1) |
| Os melhores momentos | `AR-NARR-018` a `025`, mais 6 itens em outras fases | sim, com repetição | sim, depois de G1 |
| Seu jeito vira o mundo | fase 05 (18) | sim | não: não tem vez na fila e não entra no voto geral (G1, G3) |
| A versão interna com login | fase 13 (30) | sim | sim. O defeito de porta (`AR-INTE-001`) é pequeno e não depende de ninguém: pode entrar antes |
| A versão pública | fases 14 (26) e 22 (20) | sim | não: o portão (G2) |

Tudo o que a direção lista em "o que cada um pode fazer na tela" tem item. As 14 linhas da tabela "o trabalho vira a partida" têm item, uma por linha.

---

## 7. As três decisões do autor

**1. O voto de quem construiu é pré-voto, e só o júri aprova. Defensável: fica.** A direção separa as duas coisas na mesma frase: "a equipe diz as três correções… e quem constrói refaz". A equipe do head vota; quem constrói não é a equipe do head. O pedido antigo do mapa misturava os dois, e o roadmap corrigiu. Dois reparos: o pré-voto não pode segurar o júri para sempre (três rodadas e o júri nunca viu o mapa), e tem que usar a mesma conta do júri (falta M6).

**2. A nota de cada olho é a média dos critérios, e cai para o menor critério se algum ficar abaixo de 9. Defensável, mas muda a mecânica: fica, e o dono precisa saber.** A regra do dono está inteira: mediana, 9,5, nenhum voto abaixo de 9. O que o autor acrescentou é de onde sai o voto de cada um. O efeito é mais duro que a direção: como a trava derruba o olho e "nenhum voto abaixo de 9" derruba a equipe, na prática nenhum critério de nenhum olho pode ficar abaixo de 9. No mapa são 48 notas. Não baixa a régua do dono; sobe. Mas deixa de ser "cada um vota" e vira conta, e por isso entra na lista de decisões (M12, linha 13). E só funciona se todo critério puder ser conferido por quem vota: hoje não pode (G4).

**3. "Privacidade e plataforma" virou duas equipes com o mesmo júri. Defensável: fica.** A direção define os heads e quem vota, não quantas equipes constroem. O júri das duas é o da direção, olho por olho. O reparo é de ordem: oito itens da privacidade dependem da plataforma e dos testes, que vêm depois (G1, parte 2).

O autor tomou outras decisões sem declarar: doze júris além dos sete, "não existe derrota", contar a reprovação em público, as vestes da comunidade, que modelo constrói. Nenhuma contraria a direção de frente. Todas vão para a lista do dono (M12).

---

## 8. Lista ordenada para o agente de conserto

Aplicar nesta ordem. Só a direção de jogo edita estes arquivos.

1. **G2, trava do portão.** `roadmap/14`: reescrever `AR-PUBL-009`; trocar as dependências de `AR-PUBL-002` e `AR-PUBL-003`. `roadmap/16`: `AR-TEST-015`. `ROADMAP.md`: a frase antes da fila.
2. **G1, células.** As 17 células da tabela de G1, as três frases (`AR-PART-003`, `AR-DADO-015`, `AR-HUD-008` e `009`) e os três acertos menores (`AR-NARR-006`, `AR-MAPA-032`, `AR-SOM-020`).
3. **M4 e M5, células.** As 10 células de M4, a prova de `AR-BASE-018`, o aceite de `AR-UNID-015`, e as duas células de M5. Tirar `AR-BASE-021` das dependências de `AR-BASE-026`.
4. **G3.** `roadmap/22`, `AR-LANC-001`: as cinco dependências novas.
5. **G1, fila.** `ROADMAP.md`: a linha 11 da fila, a frase da segunda passagem da privacidade, a linha do passo 6. `equipes/LEIA.md`, seção 4: as mesmas linhas. `roadmap/16`: `AR-TEST-019`.
6. **Itens novos.** `AR-PUBL-027` (M9), `AR-PART-046` (M10), `AR-PRIV-031` (M8b), `AR-DOCS-024` (M7), `AR-MAPA-042` (P5), com as dependências que cada falta manda acrescentar nos outros itens.
7. **G4.** `equipes/LEIA.md`, seção 7, item 11; as réguas de `som.md` e `desempenho.md`; `votos/_modelo.md`; a linha em `ROADMAP.md`; a marca (prova humana) nos 13 itens.
8. **M6 e M11.** `equipes/LEIA.md`, seção 7, itens 1 e 7; o cabeçalho nos dois registros de voto; a linha no diário da fase 01 sobre as travessias, com a ficha.
9. **M2.** `equipes/mapa.md`: as cinco linhas. `equipes/LEIA.md`, seção 2: a pasta das fotos.
10. **M3.** `INTERFACES.md`: seções 2, 4, 5 e 6.
11. **M8.** Os sete textos de privacidade (`AR-PRIV-001`, `002`, `005`; `AR-PART-032`; `AR-BIBL-016`; `AR-CAMP-009`; `INTERFACES.md`, seção 6; decisão 3 do dono).
12. **M12.** `ROADMAP.md`: as linhas 10 a 15 de "O que só o dono decide".
13. **M1, estado.** Diários, frase de estado, quadro, fila, `roadmap/01`, `11` e `17`, `mapa-voto.md`, `LEIA.md` (seção 7, item 8) e `ACERVO.md`.
14. **Pequenas.** P1 e P3 a P16, e os 16 genéricos da seção 6.
15. **Números (P2).** Refazer o topo e o quadro de `ROADMAP.md` depois de tudo: 627 itens; 27 feitos, 39 em obra, 552 a fazer, 9 cancelados.
16. **Conferir.** Refazer a conta da fila (G1): na ordem da fila, nenhuma equipe pode ficar com item da própria fase preso atrás de quem vem depois, fora o que a linha 11 da fila já nomeia. Conferir de novo: códigos únicos, dependências que existem, nenhum ciclo.
17. **Pedidos a equipes (não são da direção).** À `plataforma`, antes da fila: `AR-PUBL-009`. À equipe do mapa, na próxima rodada: as classes de `simulador.js` (M7), as fichas de observação e a pasta de fotos por rodada (M2), a decisão sobre as travessias (M6).

Depois do conserto, uma segunda auditoria confere só esta lista.
