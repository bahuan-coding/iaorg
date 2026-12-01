# Conserto da auditoria independente de 01/12/2026

- **Quando:** 01/12/2026, das 06h17 às 06h35 (hora conferida com `date`).
- **O que foi consertado:** os 17 passos da lista ordenada de [`AUDITORIA-2026-12-01.md`](AUDITORIA-2026-12-01.md), seção 8, na ordem.
- **Quem:** a direção de jogo, num agente que não escreveu o roadmap nem a auditoria.
- **O que este conserto mexeu:** só documentos em `docs/arena/` e o ponteiro do topo de `docs/chegada/RETOMAR.md`. Nenhum código, nada em `public/arena/`, nada no git, nada publicado, nenhuma mensagem.
- **Como foi conferido:** dois roteiros fora do repositório leem as tabelas dos 24 arquivos de fase. Um simula a fila. O outro refaz a conferência automática (códigos, dependências, ligações, caminhos, termos proibidos e números). As saídas estão na seção 3 e na seção 4.

## 1. Os 17 passos

| # | Passo | Feito? | O que mudou (arquivo e item) |
|---|---|---|---|
| 1 | G2, a trava do portão | feito | `roadmap/14`: `AR-PUBL-009` reescrito com a linha exata da auditoria (a montagem falha com o portão aberto e sem a Arena); `AR-PUBL-002` com as 13 dependências e a frase nova no fim; `AR-PUBL-003` depende de `AR-PUBL-002, AR-LANC-002, AR-LANC-003`. `roadmap/16`: aceite de `AR-TEST-015`. `ROADMAP.md`: a frase "Antes de qualquer outra equipe, uma entrada curta da `plataforma` fecha `AR-PUBL-009`" antes da fila. A mudança em `mundos/build.mjs` não foi feita: é o próprio item `AR-PUBL-009`, da `plataforma`. |
| 2 | G1, as células | feito | As 17 células da tabela de G1 (`AR-PART-008`, `014`, `016`, `017`, `018`, `022`, `023`, `045`; `AR-DADO-007`, `015`; `AR-CAMP-001`, `005`; `AR-NARR-009`, `013`; `AR-PLAT-022`; `AR-HUD-008`, `009`). As três frases (`AR-PART-003`, `AR-DADO-015`, `AR-HUD-008` e `009`). Os três acertos: `AR-NARR-006` sem `AR-CAMP-003`; `AR-MAPA-032` movido para o épico I em `roadmap/01` e para a passagem 3 em `equipes/mapa-voto.md` (o item 8 de "Entregue" da passagem 2 desceu, e o voto cruzado da partida foi junto); `AR-SOM-020` com "Fecha na vez do desempenho". |
| 3 | M4 e M5, as células | feito | As 10 setas de M4 invertidas (`AR-DADO-004`/`AR-BASE-013`, `AR-PART-037`/`AR-BASE-014`, `AR-SOM-001`/`AR-BASE-015`, `AR-NARR-008`/`AR-BASE-016`, `AR-INTE-001`/`AR-BASE-018`); prova de `AR-BASE-018`; aceite de `AR-UNID-015`. M5: `AR-INTE-022` depende de `AR-DADO-030, AR-INTE-013, AR-INTE-017`; `AR-DADO-038` depende de `AR-DADO-030, AR-DADO-016`, com a frase nova. `AR-BASE-026` sem `AR-BASE-021`. |
| 4 | G3, o voto geral | feito | `roadmap/22`, `AR-LANC-001`: mais `AR-CAMP-010, AR-CAMP-022, AR-JEIT-018, AR-INTR-011, AR-INTR-016`. |
| 5 | G1, a fila | feito, com um ajuste | `ROADMAP.md`: linha 11 da fila, a segunda passagem da `privacidade` em "Depois das dez", a linha do passo 6. `equipes/LEIA.md`, seção 4: a tabela refeita com a linha 0 (`plataforma`, só `AR-PUBL-009`), a linha 11, a segunda passagem da `privacidade` (linha 19) e a `historia` sem `interface` em "Entrega para". `roadmap/16`, `AR-TEST-019`: a frase da fila. **Ajuste:** na linha 11, a ordem passou a ser `partida`, `unidades`, `reprise`, `interface` e `campanha`. Na ordem da auditoria (`interface` antes de `reprise`), a simulação deixa três itens presos (`AR-HUD-010`, `AR-HUD-011`, `AR-INTR-004`), porque a linha do tempo na tela depende do ao vivo na reprise (`AR-NARR-012`). |
| 6 | Itens novos | feito | `AR-PUBL-027` (`roadmap/14`, épico B, e em `AR-PUBL-002`); `AR-PART-046` (`roadmap/03`, épico C, e em `AR-UNID-014`, com o aceite novo); `AR-PRIV-031` (`roadmap/12`, épico B, e em `AR-PRIV-013`); `AR-DOCS-024` (`roadmap/17`, épico A, e nos oito itens que usam a lista; `AR-NARR-005` com a frase do Guardião; `equipes/LEIA.md`, seção 5, com `docs/arena/termos-proibidos.txt`); `AR-MAPA-042` (`roadmap/01`, épico I). As linhas são as da auditoria, letra por letra. |
| 7 | G4, prova humana | feito | `equipes/LEIA.md`, seção 7, item 11, com o texto da auditoria e mais uma linha que diz, com todas as letras, o que o júri de agentes pode e não pode atestar, e que a prova humana é do dono ou de quem ele indicar. `equipes/som.md`, critérios 2 e 4. `equipes/desempenho.md`, critérios 2 e 9. `votos/_modelo.md`: a seção "Para o dono conferir (prova humana)". `ROADMAP.md`: a linha "Prova" de "Como ler um item". A marca **(prova humana)** na coluna "Prova" dos 13 itens: `AR-SOM-005`, `006`, `008`, `010`, `018`, `020`; `AR-DESE-008`, `010`, `011`, `013`, `014`; `AR-INTR-018`; `AR-JEIT-017`. |
| 8 | M6 e M11 | feito, com um ajuste | `equipes/LEIA.md`, seção 7, item 1 (o pré-voto usa a mesma régua e a mesma conta; na terceira rodada abaixo de 9,5 o júri é chamado) e item 7 (o júri da própria equipe vota sempre). O cabeçalho do modelo em `votos/mapa-rodada-2.md` e `votos/mapa-rodada-3.md`. `roadmap/01`, diário: a linha das travessias. Ficha nova: [`observacoes/mapa/2026-12-01-direcao-travessias.md`](observacoes/mapa/2026-12-01-direcao-travessias.md) (conferida por comando: 3 rotas, 3 vaus, 2 pontes, 2 passagens de pedra, 2 covas). **Ajuste:** a rodada 3 recebeu a linha "dá 9,0" (média dos 12 critérios, 9,28, arredondada para baixo em meio ponto). A rodada 2 não tem tabela por critério; escrever "9,0" nela seria inventar. A linha dela diz como a conta sai sem a tabela: notas dos papéis arredondadas (8,5, 8,5, 8,5 e 9,0), pré-voto 8,5. |
| 9 | M2, o pedido do mapa | feito | `equipes/mapa.md`: o que ler (linha 5), os arquivos só da raiz (linha 7), "o dono" no lugar do primeiro nome (linha 19), as fichas e a pasta de fotos por rodada (linha 47), o formato da resposta (linha 51). `equipes/LEIA.md`, seção 2: a equipe do mapa usa a pasta `arena`. `equipes/mapa-voto.md`: a frase "por isso `mapa.md` não foi alterado" ficou falsa e foi corrigida. |
| 10 | M3, o contrato | feito | `INTERFACES.md`: seção 2 (o envelope é proposta; o que a vitrine entrega hoje), seção 4 (a tabela "O que existe em 01/12/2026", conferida contra `public/arena/main.js`), seção 5 (`?foto` e `?info=1`; o sentido de hoje de `?foto`; a hora de Brasília fixa em `luz.js`, linha 18), seção 6 (os campos que a vitrine já entrega sem decisão). |
| 11 | M8, privacidade | feito | `AR-PRIV-002` (nome só com o aceite da pessoa; título real do objetivo), `AR-PRIV-001` (parte de `retratoPublico`), `AR-PRIV-005` (vale para as gravações públicas), `AR-PART-032` (aceite com o nível), `AR-BIBL-016` (heróis sem nome do autor), `AR-CAMP-009` (hash só na interna), `INTERFACES.md`, seção 6, linha "quem", e a decisão 3 do dono em `ROADMAP.md`. |
| 12 | M12, as decisões do dono | feito | `ROADMAP.md`, "O que só o dono decide": linhas 10 a 15, com o texto da auditoria. |
| 13 | M1, o estado | feito | `ROADMAP.md`: a frase de estado (com "o próximo passo do mapa é chamar o júri"), o quadro da fase 01, a linha 1 da fila, quatro linhas no diário e mais uma deste conserto. `roadmap/01`: o bloco "Estado em 01/12/2026, 05h20" reescrito com a rodada 3 (sem "sem gravar no git") e três linhas no diário; `AR-MAPA-028`, que ainda dizia "a rodada 1 deu 8,25", agora cita as três rodadas e o júri. `roadmap/11`: a medida da rodada 3 no lugar de "nada foi medido em placa de vídeo". `roadmap/17`: a linha dos votos (diz "os três pré-votos", não só a rodada 1, porque os três existem) e a linha que dizia "sem auditoria e sem gravação no git". `equipes/mapa-voto.md`: "Onde a passagem 1 está", com as três correções da rodada 3 e o júri como próximo passo. `equipes/LEIA.md`, seção 7, item 8. `ACERVO.md`: as linhas das rodadas 2 e 3 e da ficha das travessias no tópico Mapa, duas linhas em "O que foi reprovado e por quê", e a frase do tópico Desempenho. |
| 14 | As pequenas e os genéricos | em parte | Feitas: P1 (os cinco estados), P3 ("depois da terceira rodada do mapa", igual em `ROADMAP.md` e `LEIA.md`), P4 ("o fork" em `roadmap/00`, `14`, `15` e em `AR-PLAT-001`), P5 (passo 6), P6, P7, P8, P9, P10, P11, P12 (`planta.js` nos tópicos Mapa e Partida), P13 (o estado de 01/12 no topo de `docs/chegada/RETOMAR.md`), P15 e os 16 genéricos. **Não feitas ou feitas em parte:** P14 só nos quatro pares que a auditoria nomeia (`AR-DADO-001`/`AR-BASE-003`, `AR-PUBL-001`/`AR-BASE-008`, `AR-PLAT-002`/`AR-BASE-009`, `AR-PLAT-015`/`AR-BASE-012`); para os outros 33 repetidos a auditoria não diz qual é o par, e chutar o par seria inventar. P16 não foi feita: é opcional e muda o protocolo do voto, que entrou na lista do dono (decisão 13). Os 21 itens "só de olho ou de ouvido" da seção 6 não estão na lista ordenada e pedem um "N de M" que a auditoria não fixou: ficaram como estão. |
| 15 | Os números | feito, com diferença | O topo e o quadro de `ROADMAP.md` foram refeitos a partir das tabelas: **24 fases, 121 épicos, 628 itens; 26 feitos, 40 em obra, 553 a fazer, 9 cancelados.** A auditoria previa 627 itens, 27 feitos e 39 em obra. As duas diferenças: (a) a regra de P15 ("regra permanente não vira 'feito': fica 'em obra' enquanto vale") vale para `AR-PLAT-001`, que a própria auditoria cita como regra marcada "feito", e por isso ele passou a "em obra"; (b) o item novo `AR-MAPA-043` (passo 17). |
| 16 | Conferir | feito | A fila fecha (seção 3). A conferência automática fecha sem erro (seção 4). |
| 17 | Pedidos a equipes | feito | À `plataforma`: `AR-PUBL-009` é a linha 0 da fila, nos dois documentos. À equipe do mapa, na próxima rodada: as classes de `simulador.js` viraram o item novo `AR-MAPA-043` (épico F, dono `mapa`, júri `historia`), porque é mudança em código; as fichas e a pasta por rodada estão no pedido (`equipes/mapa.md`); a decisão das travessias está no diário da fase 01, em `mapa-voto.md` e na ficha. |

### Notas de "Fecha na vez de" que não estavam na auditoria

A auditoria usou essa frase em `AR-SOM-020`. Para a simulação fechar sem sobra, a mesma frase entrou em mais oito itens, todos cuja dependência só fecha na vez de uma equipe posterior:

| Item | Frase acrescentada no fim de "O que é" | Por quê |
|---|---|---|
| `AR-CAMP-015` | "Fecha na vez da `interna`; não segura o voto da campanha." | depende de `AR-INTE-021`, da interna |
| `AR-CAMP-024` | "Fecha na vez da `plataforma`; não segura o voto da campanha." | depende de `AR-PUBL-020`, da plataforma |
| `AR-PUBL-016` | "Fecha na vez da `plataforma`, depois de `AR-PUBL-014`; não segura o voto dos dados." | depende de `AR-PUBL-014` |
| `AR-PUBL-010` | "Fecha na vez da `biblioteca`, depois das licenças (`AR-BIBL-010`)." | depende das licenças |
| `AR-DOCS-015`, `AR-DOCS-023`, `AR-MULT-015` | "Fecha na vez da `biblioteca`, depois de `AR-BIBL-016`; não segura o voto do acervo." | dependem de "cole o seu repositório" |
| `AR-INTE-029` | "Fecha depois da decisão 8 do dono, fora da fila de antes da sessão." | depende de `AR-INTE-028`, que espera o dono |

## 2. O que fica para o dono decidir

- As seis decisões novas da lista (linhas 10 a 15 de "O que só o dono decide"): qual história vai a público; contar a reprovação; não existir derrota; o protocolo do voto, agora com a prova humana; que modelo constrói e que modelo julga; e se a lista de decisões e a fase 22 saem deste repositório público.
- A linha 13 inclui a P16 (cada olho pode se abster fora do seu olhar), que não foi aplicada.
- Antes do voto do júri do mapa: duas travessias por rota (muda a planta) ou uma por rota e quatro na selva (muda o aceite de `AR-MAPA-003`). A recomendação fica com a direção e a equipe do mapa; se mudar a direção, é do dono.

## 3. A prova de que a fila fecha

**O roteiro.** `fila.py`, fora do repositório. Ele lê as linhas `| AR-…` dos 24 arquivos de `roadmap/` e anda pela fila na ordem escrita em `ROADMAP.md` e em `equipes/LEIA.md`, seção 4: 0 `plataforma` (só `AR-PUBL-009`); 1 a 10; a linha 11 (`partida`, `unidades`, `reprise`, `interface`, `campanha`); `interna`; mapa 3; `desempenho`; `privacidade`; `testes`; `acervo`; `plataforma`; a segunda passagem da `privacidade`; o voto geral e a sessão com o dono; `acesso`, `biblioteca`, `lancamento`, `multiempresa`, `editor`; e uma volta final só para a fase 23 e para o que espera uma decisão do dono depois da sessão. Em cada vez, a equipe fecha, até não sobrar nada, todo item em que aparece em "Constrói" (ou que diz "Fecha na vez da <equipe>") com todas as dependências fechadas. "feito" e "cancelado" contam como fechados desde o início. Dois modelos: o da auditoria (direção e dono dados por feitos na hora) e o estrito (direção e dono só fecham quando as dependências deles fecharam).

**O roteiro reproduz a auditoria.** Rodado nas tabelas do commit `d866bdd`, com a fila de antes, ele dá os mesmos números da tabela de G1: `partida` fecha 25 de 53 na vez dela, `unidades` 19 de 42, `campanha` 0 de 28 e `reprise` 6 de 27 (a `interface` dá 17 de 43, contra 15 da auditoria). Ao fim de uma volta, 203 itens presos.

**Depois do conserto:**

| Vez na fila | Equipe | Itens dela fechados até aqui |
|---|---|---|
| 0 | `plataforma`, entrada curta | `AR-PUBL-009` |
| 1 | `mapa`, passagem 1 | 30 de 45 |
| 2 | `partida` | 48 de 54 |
| 3 | `mapa`, passagem 2 | 37 de 45 |
| 4 | `unidades` | 40 de 42 |
| 5 | `interface` | 20 de 43 |
| 6 | `historia` | 11 de 11 |
| 7 | `campanha` | 16 de 28 |
| 8 | `reprise` | 23 de 27 |
| 9 | `som` | 22 de 23 |
| 10 | `dados` | 65 de 68 |
| 11 | `partida`, `unidades`, `reprise`, `interface`, `campanha` | 54 de 54; 42 de 42; 25 de 27; 42 de 43; 24 de 28 |
| depois | `interna`; mapa 3; `desempenho`; `privacidade`; `testes`; `acervo`; `plataforma`; `privacidade` 2 | 29 de 30; 43 de 45; 20 de 21; 23 de 32; 27 de 27; 13 de 16; 50 de 52; 31 de 32 |
| depois do dono | `acesso`, `biblioteca`, `lancamento`, `multiempresa`, `editor` | todos |
| volta final | fase 23 e o que espera o dono | 7 itens: `AR-INTE-029` e seis da fase 23 |

**Itens presos depois de uma volta inteira: 0**, nos dois modelos (no estrito, a volta final fecha 9 itens: também `AR-DOCS-014`, que espera o dono abrir o portão, e `AR-LANC-020`, que espera o lançamento).

**Item da própria fase preso atrás de quem vem depois: 0.** A conta, equipe por equipe, nos itens abertos da fase de cada uma:

| Equipe | Fase | Abertos | Fecham na primeira vez | Na linha 11 | Em outra vez escrita |
|---|---|---|---|---|---|
| `mapa` | 01 | 42 | 36 (passagens 1 e 2) | — | 6 na passagem 3: `AR-MAPA-032`, `037` a `040`, `042` |
| `partida` | 03 | 46 | 46 | — | — |
| `unidades` | 02 | 34 | 34 | — | — |
| `interface` | 08 | 27 | 17 | 10, todos nomeados na linha 11 (`AR-HUD-005`, `010` a `013`, `016` a `019`, `026`) | — |
| `historia` | 07 | 8 | 8 | — | — |
| `campanha` | 06 | 24 | 15 | 7, os nomeados na linha 11 (`AR-CAMP-012`, `013`, `016`, `017`, `019`, `021`, `022`) | `AR-CAMP-015` na `interna`, `AR-CAMP-024` na `plataforma` |
| `reprise` | 07 | 20 | 18 | `AR-NARR-012` (nomeado) | `AR-NARR-020` fecha na vez do `som`, que também o constrói |
| `som` | 10 | 21 | 20 | — | `AR-SOM-020` na vez do `desempenho` |
| `dados` | 04 | 33 | 33 | — | — |

`AR-MAPA-041` é da passagem 3 e fecha antes dela, logo depois da `partida`. Os números batem com a previsão da auditoria (partida 47 de 53, agora 48 de 54 com `AR-PART-046`; unidades 39, agora 40; campanha 15, agora 16; reprise 21, agora 23; som 22 de 23).

**A ordem da linha 11 importa.** Com a ordem que a auditoria escreveu (`interface` antes de `reprise`), o mesmo roteiro deixa 3 itens presos: `AR-HUD-010` espera `AR-NARR-012`, e `AR-HUD-011` e `AR-INTR-004` esperam `AR-HUD-010`. Com a `reprise` antes, sobra zero.

## 4. A conferência final

**O roteiro.** `conferir.py`, fora do repositório, sobre os 63 arquivos `.md` de `docs/arena/` (fora o da auditoria, que não foi tocado; este arquivo entra) e o ponteiro de `docs/chegada/RETOMAR.md`. A saída, rodada às 06h34, depois de gravar este arquivo:

```
1. 628 itens, 628 códigos distintos
2. 812 dependências conferidas
3. 1495 citações de código conferidas
4. 418 ligações conferidas
5. 158 caminhos do acervo conferidos
6. 36 termos e 5 nomes procurados em 63 arquivos: 0 achados
7. topo do ROADMAP.md: 24 fases, 121 épicos, 628 itens; 26 feitos, 40 em obra, 553 a fazer, 9 cancelados

Conferência: nenhum erro.
```

- **1. Códigos:** nenhum repetido; toda linha tem nove colunas, estado e tamanho válidos e nenhuma coluna vazia.
- **2. Dependências:** toda dependência existe; nenhum ciclo; nenhum item aberto depende de item cancelado (o único que dependia, `AR-BASE-026`, foi consertado no passo 3; `AR-ACES-012`, cancelado agora, não tem quem dependa dele).
- **3. Citações:** todo código `AR-` citado nos documentos existe, também nas formas abreviadas (`` `AR-HUD-005`, `010` a `013` ``).
- **4. Ligações:** toda ligação Markdown relativa aponta para arquivo que existe; as âncoras do acervo existem.
- **5. Caminhos:** os caminhos da coluna "Onde" das tabelas "O que existe" do acervo existem (a auditoria contou 197 com outro critério de busca).
- **6. Termos:** nenhum nome ou termo próprio de jogo existente do gênero (36 termos, em português e inglês, entre eles a palavra que a auditoria achou em `simulador.js`) e nenhum nome de pessoa (o primeiro nome do dono, o do autor do projeto base e o usuário do segundo remoto). O código não foi varrido: a classe em `simulador.js` é o item `AR-MAPA-043`.
- **7. Números:** o topo e o quadro de `ROADMAP.md` batem com as tabelas, fase por fase.

## 5. O que ainda não foi conferido

- A segunda auditoria, que confere só esta lista (seção 8 da auditoria).
- A lista de termos de verdade (`docs/arena/termos-proibidos.txt`, item `AR-DOCS-024`) não existe; a busca do item 6 usou uma lista do roteiro, fora do repositório.
- Os 33 pares de itens repetidos e os 21 aceites "só de olho" (passo 14).
