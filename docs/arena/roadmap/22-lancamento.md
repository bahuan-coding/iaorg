# Fase 22 · Lançamento (`AR-LANC`)

[← Roadmap](../ROADMAP.md) · Constrói: [`lancamento`](../equipes/lancamento.md) · Júri e régua: no mesmo arquivo · Acervo: [tópico "pública"](../ACERVO.md#publica)

## Objetivo

Mostrar a Arena ao mundo na ordem certa e só quando estiver excelente: primeiro o dono, em privado; depois o autor do projeto base; depois um círculo pequeno; depois as comunidades de desenvolvedores do Brasil; por fim o mundo. Cada passo depende do passo anterior e do OK do dono para aquela mensagem. Sem pressa: a pressa já foi reprovada uma vez.

## O que o dono vê quando a fase fecha

A nossa história real, em três minutos de filme, aberta para quem quiser assistir. Qualquer pessoa cola o próprio repositório e vê a própria história. A página aguentou as visitas, a conta ficou dentro do teto e nada estratégico apareceu.

## Estado em 01/12/2026

- Nada pode ser lançado: o portão está fechado, o mapa está em obra e nenhum júri votou.
- O convite ao autor do projeto base, que estava em rascunho, está suspenso.
- Não há depoimento, cliente, métrica nem preço reais para citar (`PRODUCT.md`), e nenhum material pode inventar esses dados.

## Épicos e itens

### Épico A · Antes de qualquer pessoa de fora

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-LANC-001 | A rodada geral de voto: todos os júris votam o conjunto, cada olho num agente separado. É o passo 7 da ordem da direção. | AR-MAPA-037, AR-UNID-032, AR-PART-044, AR-HUD-026, AR-NARR-027, AR-SOM-018, AR-DADO-038, AR-DESE-011, AR-PRIV-013, AR-CAMP-010, AR-CAMP-022, AR-JEIT-018, AR-INTR-011, AR-INTR-016 | direção | mapa + partida + historia + interface + som + desempenho + privacidade | em todos os sete júris, mediana 9,5 ou mais e nenhum voto abaixo de 9 | `docs/arena/votos/geral-rodada-<n>.md` | G | a fazer |
| AR-LANC-002 | O dono vê a versão pública na prévia privada, depois de ter visto a interna. | AR-INTE-027, AR-PUBL-005 | direção | dono | o dono viu a prévia e disse o que aprova e o que não aprova | registro da sessão, com data e as frases dele | P | a fazer |
| AR-LANC-003 | A decisão de lançar: o dono diz quando, para quem e com que texto. | AR-LANC-002, AR-PUBL-002 | dono | — | a decisão está registrada, com data | registro | P | a fazer |

### Épico B · O que mostrar

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-LANC-004 | O filme de abertura: os melhores momentos da nossa história real, de dois a quatro minutos. | AR-NARR-019, AR-CAMP-006, AR-CAMP-007 | lancamento + reprise | historia | o espectador que nunca viu conta a história com quatro de cinco fatos certos | ficha e o arquivo do filme | M | a fazer |
| AR-LANC-005 | O vídeo de um minuto, cortado do filme. | AR-LANC-004, AR-NARR-024 | lancamento + reprise | historia | sem som e sem legenda, ainda se entende o que é | ficha de quem assistiu mudo | P | a fazer |
| AR-LANC-006 | A página de lançamento: o que é, o filme, o ao vivo, os capítulos e como ver a sua. | AR-PUBL-007, AR-PUBL-010 | lancamento + plataforma | interface | em dez segundos o visitante sabe o que é e o que pode fazer | ficha com a resposta | M | a fazer |
| AR-LANC-007 | Três fotos oficiais e o cartão de compartilhar. | AR-NARR-025 | lancamento | mapa | as três passam na régua do mapa e representam o que se vê de verdade | as três fotos e o voto | P | a fazer |
| AR-LANC-008 | O texto de lançamento, em português e em inglês: sem nada estratégico, sem prometer o que não existe, sem depoimento nem número inventado. | AR-LANC-003 | lancamento | privacidade | cada afirmação do texto aponta para algo que existe e foi medido | o texto, com a prova de cada afirmação | M | a fazer |

### Épico C · A quem, e em que ordem

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-LANC-009 | A ordem: o dono; o autor do projeto base; um círculo pequeno escolhido pelo dono, na prévia privada; as comunidades de desenvolvedores do Brasil; o mundo, em inglês. | AR-LANC-003 | dono | — | cada passo só começa depois de o anterior fechar e de o dono dizer "segue" | registro de cada passo | P | a fazer |
| AR-LANC-010 | Rotina: regra permanente, que não vira "feito". Nenhuma mensagem sai sem o OK do dono para aquela mensagem: destinatário, assunto e texto inteiro mostrados antes. | AR-LANC-009 | direção | dono | toda mensagem enviada tem a aprovação registrada | registro das aprovações | P | a fazer |
| AR-LANC-011 | Roteiro de demonstração ao vivo, de cinco minutos. | AR-LANC-004 | lancamento | historia | o roteiro foi ensaiado três vezes sem estourar o tempo | registro dos três ensaios | P | a fazer |
| AR-LANC-012 | "Cole o seu repositório" pronto no dia: é o que faz a pessoa ficar. | AR-BIBL-016 | lancamento + biblioteca | biblioteca | cem repositórios públicos sorteados: nenhum quebra a página | relatório dos cem | M | a fazer |
| AR-LANC-013 | Repositórios conhecidos de código aberto como demonstração, só com dados públicos. | AR-LANC-012, AR-PRIV-012 | lancamento | privacidade | cada demonstração usa só a API pública e não afirma nada sobre o projeto alheio além do histórico | relatório de rede e leitura dos textos | P | a fazer |

### Épico D · O dia

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-LANC-014 | Ensaio geral: carga simulada de cinco mil espectadores, com o custo previsto e o plano de volta. | AR-DESE-020, AR-PLAT-018 | lancamento + plataforma | plataforma | a página responde durante todo o ensaio e o custo fica dentro do previsto | relatório do ensaio | M | a fazer |
| AR-LANC-015 | As primeiras 48 horas: o que a vigia olha sozinha, o que avisa o dono e o que fazer em cada alarme. | AR-PLAT-020 | lancamento | plataforma | cada alarme da lista tem dono e ação | a escala e o passo a passo | P | a fazer |
| AR-LANC-016 | O fechamento de emergência do portão testado na véspera. | AR-PUBL-004 | plataforma | privacidade | do commit à página vazia em menos de 5 minutos, na véspera; o ensaio é num site de teste, nunca no endereço público | registro com os horários | P | a fazer |
| AR-LANC-017 | As medidas do lançamento, sem rastreador de terceiros: visitas, tempo assistindo e repositórios colados, só em números agregados. | AR-PUBL-025 | lancamento + plataforma | privacidade | nenhum dado por pessoa é guardado | relatório de rede e leitura do que é guardado | M | a fazer |

### Épico E · Depois do dia

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-LANC-018 | O retorno das pessoas guardado em fichas de observação, por tópico. | AR-LANC-009 | lancamento | acervo | cada retorno relevante vira ficha com o que se viu e o que subir | as fichas | P | a fazer |
| AR-LANC-019 | Corrigir primeiro o que o retorno apontar de mais grave, com o voto do júri do tópico. | AR-LANC-018 | lancamento | acervo | a correção de maior ganho está no ar e votada; se for vazamento, o portão fecha antes (`AR-PRIV-030`) | os votos das correções | M | a fazer |
| AR-LANC-020 | O lançamento vira um capítulo da nossa história. | AR-LANC-009, AR-CAMP-007 | campanha | campanha | o capítulo existe, com os marcos e as datas de verdade | a gravação e a tabela de marcos | P | a fazer |

## Riscos

- Lançar por ansiedade, antes de estar excelente. A rodada geral e a sessão privada com o dono vêm antes de tudo.
- Prometer no texto o que o produto não faz, ou citar número que ninguém mediu.
- A página não aguentar as visitas, ou aguentar e custar caro.
- Mandar mensagem a alguém sem o dono ter aprovado aquela mensagem.
- Expor o projeto de outra pessoa numa demonstração de um jeito que ela não gostaria.

## O que NÃO fazer

- Não mostrar a ninguém de fora antes de o dono ver e aprovar.
- Não enviar nada sem o OK do dono para aquela mensagem.
- Não inventar depoimento, cliente, métrica ou preço.
- Não pôr rastreador para medir o lançamento.
- Não pular a ordem.

## Diário da fase

- 30/11/2026: a primeira versão pública foi reprovada pelo dono e o portão foi fechado.
- 01/12/2026: fase escrita no roadmap.
