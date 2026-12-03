# Voto: estação ao vivo, auditoria de privacidade e confiabilidade, rodada 1

- **Data e hora:** 03/12/2026, das 00h33 às 01h00 (conferidas com `date`); pasta de trabalho, sem commit, sobre o `1c1cca6`.
- **Estado:** fechado.
- **Quem votou:** um auditor independente (privacidade e confiabilidade), um agente só. Não escreveu este código. Julga, não corrige.
- **O que foi julgado:** as mudanças não gravadas em `plugins/iaorg/hooks/estacao.mjs`, `server/station.js` e `server/vitrine.js`, os três testes delas (`scripts/test-station.mjs`, `scripts/test-vitrine.mjs`, `scripts/test-assinatura.mjs`), o laudo [`../observacoes/dados/2026-12-02-mudancas-pendentes.md`](../observacoes/dados/2026-12-02-mudancas-pendentes.md) e a decisão por arquivo da equipe de dados.
- **Como:** uma cópia da pasta de trabalho fora do repositório. Os oito arquivos em jogo (os três, `public/assinatura.js`, os três testes e `server/ponte.js`) foram conferidos por hash no começo e no fim: nenhum mudou durante a auditoria. Na cópia rodaram as baterias, os meus defeitos plantados e os ataques. Rede só em 127.0.0.1, mais um nome `.invalid`, que nunca resolve. Nenhum navegador. Os roteiros e os registros ficam na pasta de apoio da obra, em `estacao-auditoria/`:
  - `ataque-hook.mjs`: tempo, gesto e runas, com o hook de verdade copiado para uma pasta de plugin e rodado com a entrada e as variáveis que o Claude Code passa;
  - `ataque-vitrine.mjs`: o que a vitrine e a ponte entregam, campo a campo;
  - `mutantes.mjs`: os defeitos plantados;
  - os `.log` e os `-resultado.json`.
- **Este arquivo é público:** os pedidos de exemplo são inventados; nenhum nome de pessoa nem de empresa.

## Resultado

**Nota 6,5. Não aprovado nesta rodada.**

O que segurou:
- No nível padrão (`atividade`) e no `presenca`, nada de texto sai. A assinatura é só número e palavra de lista; o gesto e o paralelo entram por lista; a vitrine monta tudo campo a campo e nunca mostra foco nem runas.
- O hook nunca escreveu nada nem saiu com código diferente de 0 em nove cenários de rede ruim, e roda em segundo plano.

O que derruba:
- **No nível `detalhe`, palavras do próprio pedido saem como runas, e o filtro de nome próprio não segura.** Uma senha que é palavra comum sai inteira.
- **A regra dos 2 s não está provada.** O hook vive até 3,2 s no pior pedido com a máquina carregada (2,3 s com carga menor; seção 7).
- **A ponte entrega o nível e o total de aplausos**, que ainda não têm decisão.
- **10 dos meus 12 defeitos plantados passam pelas baterias.**

| Frente do pedido | Nota | O que decide |
|---|---|---|
| 1. Texto, arquivo, caminho, comando ou segredo saindo do hook ou aparecendo na vitrine | 6 | `presenca` e `atividade` limpos; `detalhe` manda palavras do pedido (A1); a vitrine não mostra texto |
| 2. A vitrine mostrando além de classe, status e tipo de evento | 7 | os campos novos entram por lista, mas estão fora do contrato publicado; a ponte não corta o que não tem decisão (A3, A5); o portão está fechado |
| 3. O hook travando ou atrasando o Claude Code | 8 | assíncrono, código 0, sem saída; até 3,2 s de vida no pior pedido com a máquina carregada (A2) |
| 4. Teste que passa sem provar a regra | 5 | 10 de 12 defeitos vivos (A2, A4); os 49 da equipe e os meus 2 de controle morrem |

## Baterias da equipe, antes de atacar

| Teste | Resultado | Tempo |
|---|---|---|
| `scripts/test-assinatura.mjs` | 34 de 34 | 2,2 s |
| `scripts/test-vitrine.mjs` | 95 de 95 | 3,2 s |
| `scripts/test-station.mjs` | 121 de 121 | 18,5 s |
| `scripts/test-ponte.mjs` (da plataforma, com a vitrine nova) | 65 de 65 | não medido |

Os números do laudo batem.

## 1. Achados, do mais grave ao menos

### Grave

**A1. No nível `detalhe`, palavras do pedido saem como runas, e o filtro de nome próprio não segura.** Frente 1.

Onde:
- O bloco copiado de `public/assinatura.js`, igual no hook: o trecho das runas em `assinaturaDoPedido` (`plugins/iaorg/hooks/estacao.mjs:207-216`) e `assinaturaDoNivel` (`:247`).
- `server/station.js:87` aceita as runas no `detalhe`.
- `server/station.js:128` as põe no evento em tempo real, que vai ao escritório da empresa.

Problema:
- Três textos dizem que o texto do pedido não sai em nível nenhum: o contrato (seção 1), o cabeçalho do hook (linhas 12 e 13) e `docs/arena/INTERFACES.md` §6 ("texto do pedido": "nunca" nas duas colunas).
- No `detalhe` saem até quatro palavras do pedido, se estiverem no dicionário de 173.
- A única defesa contra nome próprio é a maiúscula no meio da frase. O nome passa em três casos: escrito em minúscula (o jeito comum no chat), abrindo a frase ou gritado.
- Segredo que é palavra comum sai sempre: senha, codinome de projeto, assunto do negócio.
- O laudo já leva as runas ao dono (decisão 3). Mas apresenta o filtro de nome próprio como proteção, e na tabela de decisão escreve, para o hook, "nenhum texto sai".

Prova: `node ataque-hook.mjs <hook> --so=P1`, com o hook de verdade no nível `detalhe`. O que sai:

| Pedido | Runas | Foco |
|---|---|---|
| "a senha do roteador é dragão" | `["dragão"]` | `["seguranca"]` |
| "o codinome do projeto é farol e o da aquisição é tempestade" | `["tempestade","farol","projeto"]` | — |
| dois sobrenomes e um banco que são palavras do dicionário, em minúscula | `["prata","castelo","lobo"]` | — |
| os mesmos sobrenomes abrindo a frase | `["castelo","lobo"]` | — |
| os mesmos sobrenomes gritados | `["castelo"]` | — |
| "confere o contrato do navio no porto antes da auditoria" | `["porto","navio"]` | — |

O teste da equipe só cobre o nome com maiúscula no meio da frase (`NOMES_DE_DICIONARIO`, `scripts/test-assinatura.mjs:56`).

Conserto:
- **Até o dono decidir:** as runas não saem. `assinaturaDoNivel` nunca devolve `runas`, nas duas cópias, pela paridade. O servidor descarta `runas` em `validarEvento` e `eventoPublico`.
- **Se o dono mantiver:** o contrato diz com todas as letras que palavras do próprio pedido saem, com estes exemplos. O teste ganha os casos em minúscula, abrindo a frase e gritado.
- A proposta do laudo para o contrato ("até quatro runas do pedido, palavras de listas fixas") não basta. Não diz que a runa é a própria palavra escrita no pedido, nem que nome e segredo que sejam palavra do dicionário passam.

### Médios

**A2. A regra dos 2 s não está provada, e o hook vive até 3,2 s no pior pedido com a máquina carregada.** Frentes 3 e 4.

Onde:
- `scripts/test-station.mjs:363`, `:476` e `:486`: os três aceitam até 3,5 s.
- `plugins/iaorg/hooks/hooks.json`: o `"async": true` não tem teste.

Problema:
- **O teste aceita 3,5 s.** A conferência chamada "no máximo 2 s de rede no total" aceita 3,5 s. Com o prazo de rede trocado de 2 s para 3 s (R1), as baterias passam.
- **O pior pedido passa de 2,3 s.** Com o IAORG pendurado e o pior pedido (uma letra, 19.998 sinais, outra letra), o hook termina em 2,9 a 3,2 s. A limpeza das pontas da palavra, quadrática, gasta 0,76 s sozinha antes de a rede começar. O laudo diz 2,1 a 2,3 s.
- **O teste de 30 mil caracteres não exercita o pior caso.** O pedido desse teste (`:476`) começa pelos sinais, e aí a expressão é linear (0,2 ms). O pior caso é sinal entre duas letras.
- **Nada testa o `async`.** O Claude Code não espera porque os sete hooks têm `"async": true`; o Claude Code 2.1.334 aceita a opção em hook de comando (conferido no executável). Sem ela (R10), as três baterias passam, e cada pedido passaria a esperar de 2,2 a 3,2 s com o IAORG pendurado.
- **Dois tetos de tempo passam sem ser vistos:** a saída forçada em 60 s em vez de 6 s (R6) e a espera da entrada de 15 s em vez de 1,5 s (R7). São de antes destas mudanças, mas o laudo os cita entre os limites que continuam valendo.

Prova:
- `mutantes.mjs`: R1, R6, R7 e R10 vivos. Com R1, as três conferências deram 3261, 3275 e 3166 ms e passaram.
- `ataque-hook.mjs --so=T2`: 2891, 3055 e 3228 ms.

Conserto:
- Medir só a rede. A mesma entrada com a porta fechada dá a base; o tempo com o IAORG pendurado, menos a base, fica abaixo de 2,2 s.
- Pôr o pior pedido (sinais entre duas letras) no teste do IAORG pendurado.
- Um teste que lê `hooks.json` e exige, em todos os hooks, `async: true` e um `timeout` acima do teto de saída.
- Um teste com a entrada que nunca fecha, que termina em menos de 2 s.
- A troca da limpeza das pontas (`AR-DADO-005`, já descrita no laudo), que tira o segundo a mais.

**A3. A ponte não corta o nível nem o total de aplausos, que ainda não têm decisão.** Frente 2. Arquivo da plataforma.

Onde:
- `server/ponte.js`, em `corteDaPonte`: `:57` (`nivel: a.nivel ?? null`) e `:61` (`aplausos: r.aplausos`).
- O evento `{ tipo: 'evento', ev: { tipo: 'nivel' } }` sai pela ponte.
- `scripts/test-ponte.mjs:291` exige `evento:nivel` na sequência que chega à ponte.

Problema:
- **O cabeçalho da ponte promete um corte que ela não faz.** A linha 6 diz que o que ainda não tem decisão do dono não sai por ela. A ponte corta o nome da empresa e o primeiro nome, mas não o nível nem o total de aplausos.
- **Os dois não têm decisão.** É o que dizem o laudo (decisão 2) e `docs/arena/INTERFACES.md` §6 (`AR-PRIV-001`; o nível, também `AR-PRIV-031`).
- **O plano do laudo depende do portão.** O laudo conta com o portão fechado até essa decisão. Se o portão abrir por outro motivo, os dois saem sem decisão, e o teste da ponte trava esse comportamento.
- **O nível sai também de quem nunca ligou a estação.** Ele vem das tarefas concluídas no IAORG (`server/rpg.js`, `ouvir`). Assim, o volume de trabalho de uma pessoa iria a público sem o aceite dela.
- Hoje é latente: o portão está fechado (`mundos/portao.json`).

Prova: `ataque-vitrine.mjs`.
- `corteDaPonte(retratoPublico(store))` traz `nivel` 12, 31 e 44 (o 31 é de quem nunca ligou a estação) e `aplausos` 4242.
- `eventoPublico` entrega `{ tipo: 'evento', ev: { tipo: 'nivel', nivel: 31 } }`.

Conserto (plataforma e dados juntas):
- Até a decisão, `corteDaPonte` manda `nivel: null` e `aplausos: 0`, e o `tap` descarta o evento de nível.
- `test-ponte` passa a exigir a ausência dos dois.
- Se o dono mantiver o nível, só de quem aceitou aparecer com ele.

**A4. Regras do código que nenhum teste prova.** Frente 4.

Onde e problema: um defeito plantado por regra, todos vivos.
- **R8:** sem o teto de 20 mil caracteres na leitura do pedido (nas duas cópias). É o teto que segura a limpeza quadrática. Sem ele, um pedido de 60 mil sinais levaria perto de nove vezes o pior caso de hoje.
- **R2:** as marcas velhas da rajada e do paralelo nunca são apagadas. A pasta ganha um arquivo por pedido e por subagente, para sempre, e cada hook lê a pasta inteira.
- **R3:** as marcas de gesto feito nunca são apagadas.
- **R4 e R5:** a rajada conta 30 min em vez de 3, e o paralelo 10 min em vez de 1. A equipe plantou janelas de 1 ms, que morrem; a janela larga passa.
- **R9:** o mapa de quem aplaudiu nunca é limpo. Depois de 20 mil endereços, todo endereço novo leva 429 para sempre.

Prova: `mutantes.mjs` e `mutantes-resultado.json`. Os dois controles morrem, o que mostra que o roteiro pega o que deve:
- R11: a vitrine com foco e runas no `detalhe`;
- R13: o diário sem teto por hora.

Conserto:
- Plantar marcas com horário velho e conferir que somem (rajada, paralelo e gesto).
- Conferir que dois pedidos separados por 3 min e 1 s dão rajada 1 (a marca leva o horário no nome).
- Rodar o pior pedido com 60 mil caracteres e conferir que fica dentro do tempo.
- Testar a limpeza do mapa de aplausos com relógio de teste.

**A5. O contrato publicado está atrás do código, e a vitrine passa a mostrar o tom de cada pessoa.** Frente 2.

Onde:
- `docs/estacao/CONTRATO.md`: a linha 6 e a seção 3, com as formas de evento da linha 112.
- `server/vitrine.js`: `eventoPublico` (pedido, agente, gesto, rpg, aplauso) e `retratoPublico` (`nivel`, `aplausos`).

Problema:
- O contrato é a política de privacidade do plugin, e a vitrine nova entrega formas que ele não lista. O laudo já aponta isso.
- **A energia mostra o tom do pedido.** Ela sobe com maiúsculas, exclamações e palavras como "socorro" e "urgente". "SOCORRO!!! O SITE CAIU, CONSERTA AGORA" sai como energia 0,85 e intenção `consertar`. A rajada diz quantos pedidos a pessoa fez nos últimos 3 min. Um estranho vê quem está apagando incêndio, e quando.
- **A energia pode ficar presa a um nome.** Com `nomes: "primeiro"`, fica presa ao primeiro nome. A vitrine ainda não registra o aceite da própria pessoa que §6 pede para o primeiro nome. A ponte corta o nome; a rota da vitrine, não.
- Pôr a energia na vitrine é o que `INTERFACES.md` §6 pôs na coluna pública. O dono decide sabendo disso.

Prova: `ataque-hook.mjs --so=P2`; `ataque-vitrine.mjs`.

Conserto:
- Pôr o contrato em dia antes de abrir o portão.
- Pôr a energia por pessoa nas decisões do dono. Na vitrine pública, por exemplo, só a média da empresa.

### Baixos

**A6. Um gesto com hora no futuro trava os gestos seguintes.**

Onde:
- `plugins/iaorg/hooks/estacao.mjs:483`: `gestoPendente` só recusa o passado.
- `:547`: `st.gestoVisto = gesto.em`.

Problema:
- Um gesto pendente com hora à frente sai e vira o "já visto". Isso acontece com um relógio que voltou depois do gesto, ou com um arquivo escrito à mão.
- Todo gesto de verdade com hora anterior é ignorado até o relógio chegar lá.
- `contarNaJanela` já descarta horário no futuro; `gestoPendente` não.

Prova: `ataque-hook.mjs --so=G1`.
- O gesto com hora 60 s à frente sai.
- Os dois gestos seguintes não saem.
- O "já visto" fica 58,7 s no futuro.

Conserto: em `gestoPendente`, recusar também `g.em > agora + 1000`; um teste com o arquivo no futuro.

**A7. A palavra "constructor" no pedido leva a escala para `media`.**

Onde: o bloco copiado, em `assinaturaDoPedido` (`public/assinatura.js:130`, igual no hook `:186`). O código faz `ESCALA_EPICA[p.palavra]` e `ESCALA_PEQUENA[p.palavra]` em objeto comum.

Problema:
- "constructor" acha a função `Object` no protótipo, a conta vira NaN, e a escala sai `media` seja qual for o pedido.
- É palavra comum em pedido de programação.

Prova: o mesmo pedido épico dá `epica` sem a palavra e `media` com ela.

Conserto: `Object.hasOwn(ESCALA_EPICA, p.palavra) ? ESCALA_EPICA[p.palavra] : 0`, e o mesmo para a pequena, nas duas cópias.

**A8. O laudo afirma mais do que prova.**

Onde: o laudo, em "Privacidade, de ponta a ponta", na tabela de decisão e na "Nota na régua".

Problema:
- "Com o servidor pendurado, em 2,1 a 2,3 s" não vale para o pior pedido com a máquina carregada (A2).
- "49 pegos, 0 vivos" é verdade para os 49 da equipe, mas dez regras do código seguem sem teste que as prove: prazos, janelas, limpezas, tetos e o `async` (A2, A4).
- "Nenhum texto sai", na linha do hook, contradiz a decisão 3 do próprio laudo (A1).
- Por isso, o 9 no critério 5 e o 8 no 11 ficam altos.

Conserto: corrigir os números e as frases e citar os vivos.

## 2. O que aguentou

| Ataque | Resultado |
|---|---|
| Texto no nível padrão | Só número e palavra de lista. "lança a versão em produção hoje" → intenção `lancar`; "planeja a demissão do time de vendas" → só `planejar`, nada do assunto. Nenhum segredo da bateria da equipe sai. Os campos novos (gesto, paralelo, assinatura) entram por lista no hook, no servidor e na vitrine. |
| Vitrine com foco e runas | Nunca; o controle R11 morre em `test-vitrine`. |
| IAORG pendurado, pedido curto | 2,2 a 2,3 s, código 0, sem saída. |
| TCP que aceita e cala; cabeçalho em 1,9 s; 307 para um servidor pendurado | 2,2 a 2,6 s, código 0, sem saída. |
| Corpo que nunca termina | 0,9 s. |
| Porta fechada; nome `.invalid` | 0,3 a 0,5 s. |
| Oito hooks juntos, IAORG pendurado, um com o pior pedido | 2,8 s de parede, todos com código 0 e sem saída. |
| Token num 307 para outra origem | O `fetch` do Node 22 tira o `Authorization`; o destino recebe só o corpo do evento, sem o token. |
| Custo do hook novo contra o do HEAD (porta fechada, dez de cada, alternados) | Igual no pedido e no `lendo`; 58 ms a mais no subagente (as marcas). |

## 3. Defeitos plantados

Um por vez, na cópia; a cópia volta igual ao fim (conferido por hash).

| # | Defeito | Resultado |
|---|---|---|
| R1 | prazo de rede do hook de 3 s em vez de 2 s | vivo |
| R2 | marcas velhas da rajada e do paralelo nunca apagadas | vivo |
| R3 | marcas de gesto feito nunca apagadas | vivo |
| R4 | rajada em 30 min em vez de 3 | vivo |
| R5 | paralelo em 10 min em vez de 1 | vivo |
| R6 | saída forçada em 60 s em vez de 6 | vivo |
| R7 | espera da entrada de 15 s em vez de 1,5 | vivo |
| R8 | sem o teto de 20 mil caracteres (nas duas cópias) | vivo |
| R9 | mapa de quem aplaudiu nunca limpo | vivo |
| R10 | os sete hooks síncronos | vivo |
| R11 | vitrine com foco e runas no `detalhe` (controle) | pego por `test-vitrine` |
| R13 | diário sem teto por hora (controle) | pego por `test-station` |

## 4. A decisão da equipe, arquivo por arquivo

| Arquivo | Decisão da equipe | Voto |
|---|---|---|
| `server/station.js` | gravar como está, no mesmo commit que `public/assinatura.js` | De acordo. As runas no `detalhe` seguem A1 quando o dono decidir. |
| `server/vitrine.js` | consertar e gravar (consertado); portão fechado até a decisão sobre nível e aplausos | De acordo, com o portão fechado até as decisões e o contrato, e a ponte cortada como em A3. |
| `plugins/iaorg/hooks/estacao.mjs` | gravar só junto com o contrato, a skill e a versão nova do plugin; sem isso, segurar | De acordo em segurar. Para gravar, mais três condições: sem runas até a decisão (A1), o teste do `async` e o do prazo de rede (A2), e A6 e A7. |
| os três testes | gravar | De acordo, com os testes que faltam de A2 e A4. |

Os defeitos que a equipe descreveu em arquivos de outras equipes conferem onde olhei:
- a expressão regular está em `public/assinatura.js:100` e no hook `:156`;
- `public/mundo.js:71` não exclui `gesto` nem `nivel`.

## 5. Para o dono decidir (somar às quatro do laudo)

1. As runas no `detalhe`: uma senha, um codinome ou um sobrenome que seja palavra comum sai como runa (A1).
2. A energia de cada pessoa na vitrine, presa ao primeiro nome quando o dono liga essa opção (A5).
3. O nível de quem nunca ligou a estação, na vitrine e na ponte (A3).

## 6. As três correções que mais sobem a nota

1. **Sem runas até a decisão do dono** (A1), nas duas cópias e no servidor. Leva a frente 1 de 6 para 9.
2. **Os testes do tempo** (A2): só a rede abaixo de 2,2 s, o pior pedido no teste do IAORG pendurado, o `async` dos sete hooks e a entrada que nunca fecha. Sobem as frentes 3 e 4.
3. **A ponte sem nível e sem total de aplausos até a decisão** (A3), e os testes de A4. Sobem as frentes 2 e 4.

## 7. Reconferência depois da queda da conta (03/12, 01h21 a 01h25)

A auditoria fechou às 01h00, e a conta caiu antes da resposta. A entrada voltou às 01h20 e não recomeçou: conferiu e devolveu.
- **Os mesmos bytes.** Os oito arquivos em jogo e `plugins/iaorg/hooks/hooks.json` têm o mesmo hash do começo da auditoria, no repositório e na cópia. O voto vale como está. A nota segue 6,5.
- **Reproduzidos de novo, com os mesmos resultados:**
  - A1 (`--so=P1`): as mesmas runas nos seis pedidos;
  - A3: a ponte entrega `nivel` 12, 31 e 44 e `aplausos` 4242, e o evento de nível sai;
  - A6 (`--so=G1`): o gesto do futuro sai, os dois seguintes não, e o "já visto" fica 59,5 s à frente;
  - A7: o mesmo pedido épico sai `epica` sem "constructor" e `media` com ela, nas duas cópias;
  - frente 4: R1 e R10 seguem vivos, e o controle R11 morre. A cópia voltou igual (hash).
- **A2 depende da carga da máquina.** Às 01h23, com carga média de 6,3:
  - o IAORG pendurado com pedido curto dá 2,11 s;
  - o pior pedido dá 2,26 a 2,33 s;
  - a limpeza das pontas, sozinha, gasta 0,18 a 0,25 s.

  Os 2,9 a 3,2 s e os 0,76 s de A2 foram medidos às 00h3x, com carga média acima de 10. Três fatos de A2 não dependem da carga: o teste aceita 3,5 s, R1 (prazo de 3 s) e R10 (sem `async`) passam, e o trabalho antes da rede não tem prazo próprio. O conserto de A2 continua o mesmo.

Os registros desta reconferência ficam na mesma pasta de apoio, em `estacao-auditoria/reconferencia/`.
