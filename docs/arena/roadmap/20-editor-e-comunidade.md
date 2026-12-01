# Fase 20 · Editor e mundos da comunidade (`AR-EDIT`)

[← Roadmap](../ROADMAP.md) · Constrói: [`editor`](../equipes/editor.md) · Júri e régua: no mesmo arquivo · Acervo: [tópico "mapa"](../ACERVO.md#mapa)

## Objetivo

Deixar a comunidade vestir a Arena sem quebrar o que a faz legível. A direção é um mapa só; por isso o que a comunidade cria primeiro são **vestes**: paleta, estandartes, vegetação, objetos e clima, sobre a mesma planta e as mesmas regras. Plantas novas vêm bem depois, com contrato e validador. Esta fase é para depois do lançamento.

## O que o dono vê quando a fase fecha

Três vestes nossas (por exemplo, uma de inverno, uma de deserto e uma noturna) e a primeira veste feita por alguém de fora, aprovada pelo mesmo voto. Um editor na tela onde se troca cor e estandarte e se vê o resultado na hora.

## Estado em 01/12/2026

- Nada desta fase foi construído.
- O roteiro antigo previa um editor de mundos de vários gêneros. Com a direção nova (um mapa só), essa ideia mudou: ver o quadro "roteiro antigo" em [`ROADMAP.md`](../ROADMAP.md).
- Os seis mundos antigos seguem no repositório, sob o contrato antigo (`docs/mundos/CONTRATO.md`), sem trabalho novo.

## Épicos e itens

### Épico A · As vestes da Arena

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-EDIT-001 | A veste: um arquivo que troca paleta, estandartes, vegetação, objetos e clima, sem tocar na planta nem nas regras. | AR-MAPA-029, AR-MAPA-033 | editor | mapa | com qualquer veste válida, as contagens da planta e os lances são idênticos | teste que compara a partida com e sem veste | G | a fazer |
| AR-EDIT-002 | O formato da veste escrito (`docs/arena/EDITOR.md`) e três vestes de exemplo nossas. | AR-EDIT-001 | editor | mapa | as três passam na régua do mapa nos critérios de leitura e de dois lados | nove fotos de cada veste | M | a fazer |
| AR-EDIT-003 | Validador de veste (`scripts/validar-veste.mjs`): orçamento, distinção dos dois lados em tons de cinza, licenças e termos proibidos. | AR-EDIT-002, AR-TEST-014, AR-TEST-016, AR-DOCS-024 | editor | testes | uma veste que apaga a diferença entre os lados é recusada, com o motivo | saída do validador com três vestes ruins | M | a fazer |

### Épico B · O editor

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-EDIT-004 | Editor na tela: trocar cores, estandartes e densidade, ver ao vivo e exportar a veste. | AR-EDIT-001 | editor | interface | uma pessoa de fora faz uma veste válida em dez minutos | ficha com o tempo e a veste feita | G | a fazer |
| AR-EDIT-005 | Criador de veste por comando: gera a pasta a partir do modelo, com o servidor de desenvolvimento e a câmera. | AR-EDIT-002 | editor | testes | numa pasta vazia, o comando deixa uma veste que abre sem erro | registro do teste | M | a fazer |
| AR-EDIT-006 | As nove fotos da veste tiradas sozinhas, com as câmeras do mapa. | AR-EDIT-001, AR-MAPA-026 | editor | mapa | um comando gera as nove fotos de qualquer veste | as nove fotos de uma veste de exemplo | P | a fazer |

### Épico C · Plantas novas, bem depois

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-EDIT-007 | Contrato de planta: três rotas, rio, duas bases e selva; medidas mínimas; o que pode e o que não pode variar. | AR-MAPA-007, AR-POS-021 | editor | mapa | a planta atual passa no contrato sem exceção | teste da planta atual | M | a fazer |
| AR-EDIT-008 | Validador de planta: cada rota liga as duas bases, as travessias existem, os dois lados têm o mesmo número de construções. | AR-EDIT-007, AR-POS-021 | editor | partida | uma planta com rota interrompida é recusada | saída do validador com três plantas ruins | M | a fazer |
| AR-EDIT-009 | Um mapa só, por enquanto: a decisão registrada, para ninguém propor outro gênero de mundo antes de a direção mudar. | — | direção | — | a regra está no diário da fase 20 e entra no guia com `AR-DOCS-018` | leitura do guia | P | a fazer |

### Épico D · A comunidade

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-EDIT-010 | Galeria das vestes aprovadas, com prévia ao vivo. | AR-EDIT-002, AR-PUBL-020 | editor | interface | a prévia abre em até 3 s e deixa trocar de veste sem recarregar | foto e medida | M | a fazer |
| AR-EDIT-011 | Aceitação de uma veste de fora: o validador e depois o voto do júri, com a régua do mapa reduzida aos critérios de leitura, lados, escala e originalidade. | AR-EDIT-003 | editor | mapa | a primeira veste de fora passa pelo mesmo voto que as nossas | registro do voto | M | a fazer |
| AR-EDIT-012 | Regra de originalidade para a comunidade e modo de avisar quando uma veste copia algo. | AR-BIBL-023 | editor | historia | um aviso tem resposta e destino em até uma semana | ensaio com um aviso de teste | P | a fazer |
| AR-EDIT-013 | O criador de mundos de vários gêneros previsto no roteiro antigo. | — | direção | — | não é construído; a ideia virou as vestes | `ROADMAP.md`, quadro do roteiro antigo | M | cancelado |

## Riscos

- Veste bonita que destrói a leitura do mapa. O validador confere os dois lados em tons de cinza.
- Material com licença duvidosa vindo de fora. Só CC0 ou equivalente, com a licença junto.
- Veste que imita um jogo existente. A regra de originalidade vale para a comunidade.
- Abrir para a comunidade antes de ter júri para julgar.

## O que NÃO fazer

- Não deixar veste mudar planta, regra ou significado de cor de tropa.
- Não aceitar veste sem as nove fotos e sem o validador.
- Não abrir plantas novas antes das vestes funcionarem.
- Não dar trabalho novo aos mundos antigos.

## Diário da fase

- 01/12/2026: fase escrita no roadmap.
