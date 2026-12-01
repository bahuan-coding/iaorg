# Fase 04 · Os dados reais ao vivo (`AR-DADO`)

[← Roadmap](../ROADMAP.md) · Constrói: [`dados`](../equipes/dados.md) · Júri e régua: no mesmo arquivo · Acervo: [tópico "dados"](../ACERVO.md#dados)

## Objetivo

Fazer o trabalho de verdade chegar à partida, ao vivo e sem vazar nada: a estação do Claude Code, o GitHub, o CI, a publicação em produção e o orçamento de tokens. A espinha (estação, vitrine, ponte, plugin) continua valendo; esta fase a completa e a liga à Arena.

## O que o dono vê quando a fase fecha

Ele trabalha, e o herói dele trabalha junto no mapa: o commit vira onda em menos de dois segundos, o teste que falha traz tropas adversárias, a publicação traz o mensageiro. Uma hora do trabalho dele, conferida linha a linha com o `git log`, bate com o que o mapa mostrou.

## Estado em 01/12/2026

- Feito e gravado: a estação ao vivo, os sete hooks do plugin 0.2.0, a vitrine saneada, os ganchos do servidor, o simulador da estação e a demonstração sem login. `scripts/test-station.mjs` passa.
- Pela metade, não gravado: a assinatura do pedido, o gesto, os subagentes em paralelo, o aplauso e o limite do diário (`server/station.js`, `server/vitrine.js`, `plugins/iaorg/hooks/estacao.mjs`, `public/assinatura.js`). Por causa disso `scripts/test-vitrine.mjs` falha em 2 conferências. `scripts/test-assinatura.mjs` não existe.
- A prova com uma sessão real do Claude Code nunca rodou: a linha de comando desta máquina não está logada (`loggedIn: false`, conferido em 01/12).
- Para o GitHub e o CI já existem funções de leitura em `server/github.js` (`history`, `pullState`, `ciState`), usadas pelos agentes da empresa; nada disso alimenta a partida ainda. O mesmo vale para as publicações em `server/railway.js`.
- `server/ponte.js` é um esqueleto de cinco linhas (ver fase 14).

## Épicos e itens

### Épico A · A estação do Claude Code

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-DADO-001 | Mesmo aceite de `AR-BASE-003`: fecham juntos. Estação ao vivo com três níveis de privacidade; começa desligada; só a própria pessoa liga. | — | dados | privacidade | nada de texto de pedido, arquivo, comando ou caminho sai em nível nenhum | commits `91b44ad`, `b4c43c5`; `test-station` passa | G | feito |
| AR-DADO-002 | Sete hooks no plugin: `SessionStart`, `UserPromptSubmit`, `PostToolUse`, `PostToolUseFailure`, `SubagentStart`, `Stop`, `SessionEnd`. Assíncronos, com prazo de 2 s, nunca quebram a sessão. | — | dados | dados | o validador oficial do plugin aprova e reconhece os sete | `plugins/iaorg/hooks/hooks.json`; registro em `docs/chegada/RETOMAR.md` | M | feito |
| AR-DADO-003 | Prova com uma sessão real do Claude Code: um commit de verdade, do hook ao mapa. | AR-BASE-031, AR-DADO-023 | dados | dados | do commit ao lance na tela em menos de 2 s, medido | gravação da tela e o registro dos horários | M | a fazer |
| AR-DADO-004 | Terminar a assinatura do pedido, o gesto, os subagentes em paralelo, o aplauso e o limite do diário, a partir dos arquivos pela metade. | — | dados | privacidade | `test-station` e `test-vitrine` passam inteiros; foco e runas nunca chegam à vitrine | saída dos dois testes | M | a fazer |
| AR-DADO-005 | `scripts/test-assinatura.mjs`: a cópia da função no hook é igual à de `public/assinatura.js`; pedidos sintéticos cheios de segredos não vazam. | AR-DADO-004 | dados | privacidade | paridade letra por letra; 200 pedidos com nomes, valores, e-mails, chaves e caminhos: nada disso sai | saída do teste | M | a fazer |
| AR-DADO-006 | O fim do subagente chega à estação, para a invocação sumir na hora certa. | AR-DADO-004 | dados | dados | cada início tem um fim; sessão que cai fecha o que ficou aberto | teste da redução de eventos | P | a fazer |
| AR-DADO-007 | A frente de trabalho da sessão vira um código opaco de projeto: nos níveis `presenca` e `atividade` só o código; o nome só no nível `detalhe`. | AR-DADO-004, AR-PART-001 | dados | privacidade | o código não permite voltar ao nome; o mesmo repositório dá sempre o mesmo código | teste e leitura do código | M | a fazer |
| AR-DADO-008 | A lista de tarefas da sessão vira contagem de tarefas do herói (quantas abertas, quantas concluídas), sem os títulos. | AR-DADO-004 | dados | privacidade | nenhum título de tarefa sai; só números limitados | teste em `scripts/test-station.mjs` | P | a fazer |
| AR-DADO-009 | Instalar o plugin, ligar com `/iaorg:estacao ligar` e ver o último envio com `/iaorg:estacao estado`. | — | dados | dados | a skill mostra o que sai, o que nunca sai e como parar | `plugins/iaorg/skills/estacao/SKILL.md`; commit `91b44ad` | P | feito |
| AR-DADO-010 | Reenvio dos eventos raros (commit, push, PR, teste) quando o servidor está fora: fila local de até 50. Os frequentes podem se perder. | AR-DADO-004 | dados | dados | desligar o servidor por um minuto e religar: os commits desse minuto chegam, em ordem | teste com o servidor parado | M | a fazer |

### Épico B · O GitHub

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-DADO-011 | Webhook do GitHub: push, Pull Request e revisão, com a assinatura conferida e repetição recusada. | AR-DADO-023 | dados | privacidade | corpo com assinatura errada é recusado; o mesmo aviso duas vezes conta uma | teste com corpos reais de exemplo | M | a fazer |
| AR-DADO-012 | Sem webhook: consulta periódica com o acesso que a empresa já cadastrou, usando as funções de `server/github.js`. | AR-DADO-023 | dados | dados | um commit novo aparece em até um ciclo de consulta; o limite de chamadas é respeitado | teste com respostas gravadas | M | a fazer |
| AR-DADO-013 | O autor do commit vira o herói certo, casando o autor com a pessoa da empresa, sem expor e-mail. | AR-DADO-011 | dados | privacidade | commit de quem não é da empresa vira "visitante", sem nome; nenhum e-mail sai | teste em `scripts/test-arena-servidor.mjs` | M | a fazer |
| AR-DADO-014 | Um commit visto pelo hook e pelo webhook vira uma onda só. | AR-DADO-011 | dados | dados | o mesmo commit pelas duas fontes gera um evento | teste em `scripts/test-arena-servidor.mjs` | P | a fazer |
| AR-DADO-015 | Histórico: a fonte `gravada` lê o arquivo de eventos que `AR-PART-045` tira do `git log`. Não reescreve a extração. | AR-PART-045 | dados | campanha | o histórico deste repositório vira uma lista de eventos com tipo, tamanho e hora, sem assunto na versão pública | arquivo gerado e contagem | M | a fazer |

### Épico C · O CI, a publicação e os incidentes

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-DADO-016 | CI por commit: pendente, verde e vermelho, pela função `ciState` que já existe ou pelo webhook. | AR-DADO-011 | dados | dados | os três estados chegam como eventos `ci`; sem CI configurado, nada chega | teste com respostas gravadas | M | a fazer |
| AR-DADO-017 | Publicação em produção: aviso das plataformas de hospedagem que a empresa usa e um endereço genérico com token (`POST /api/arena/publicacao`). | AR-DADO-023 | dados | privacidade | só fonte autenticada cria publicação; o token pessoal da estação não cria | teste com token certo, errado e pessoal | M | a fazer |
| AR-DADO-018 | Publicação que falha e publicação desfeita. | AR-DADO-017 | dados | dados | os dois casos geram eventos diferentes de uma publicação que deu certo | teste em `scripts/test-arena-servidor.mjs` | P | a fazer |
| AR-DADO-019 | Incidente e auditoria: de onde vem o sinal (aviso autenticado, rótulo num pedido de mudança ou um comando da estação que abre e fecha). | AR-DADO-023 | dados | privacidade | abrir e fechar geram um par de eventos; nenhum texto do incidente sai | teste em `scripts/test-arena-servidor.mjs` | M | a fazer |

### Épico D · A mana (orçamento de tokens)

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-DADO-020 | Mana pela verba da empresa: o gasto do mês sobre o limite, que o servidor já calcula, vira uma fração de 0 a 1. | AR-DADO-023 | dados | dados | a fração bate com o painel de custos da empresa | comparação com o painel | P | a fazer |
| AR-DADO-021 | Mana por leitura de fora: um coletor na máquina de quem trabalha manda só a fração, sem valores. | AR-DADO-020 | dados | privacidade | o corpo aceito tem só um número de 0 a 1; qualquer outro campo é recusado | teste em `scripts/test-station.mjs` | P | a fazer |
| AR-DADO-022 | Na vitrine a mana sai em quatro faixas (cheia, meia, baixa, vazia), nunca em número. | AR-DADO-020 | dados | privacidade | nenhuma rota pública devolve a fração | teste de vazamento | P | a fazer |

### Épico E · O servidor da partida

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-DADO-023 | A partida de cada empresa calculada no servidor (`server/arena/`) com as regras puras: todos veem a mesma partida. | AR-PART-002 | dados | partida | dois navegadores abertos mostram o mesmo estado no mesmo instante | par de fotos com o mesmo relógio | G | a fazer |
| AR-DADO-024 | Gravação: os eventos saneados de cada partida guardados em ordem, um arquivo por partida. | AR-DADO-023, AR-PART-003 | dados | reprise | tocar a gravação refaz a partida igual à que foi ao vivo | teste de determinismo com gravação real | M | a fazer |
| AR-DADO-025 | Rotas da partida: estado e eventos para quem tem sessão (com detalhe) e para a vitrine (saneado). | AR-DADO-023 | dados | privacidade | a rota pública passa no teste de vazamento; a interna exige sessão | `scripts/test-arena-servidor.mjs` | M | a fazer |
| AR-DADO-026 | Fontes do navegador (`public/arena/fontes/`): simulada, gravada, vitrine (direto e consulta) e interna, no mesmo formato. | AR-DADO-025, AR-MAPA-030 | dados | partida | trocar de fonte por `?fonte=` não muda nenhuma linha fora da pasta | fumaça com as quatro fontes | M | a fazer |
| AR-DADO-027 | Reconexão: quem cai e volta recebe o estado e os eventos perdidos, sem pular nem repetir. | AR-DADO-025 | dados | dados | cortar a rede por 30 s: a partida de quem voltou é igual à de quem ficou | teste em `scripts/test-arena-servidor.mjs` | M | a fazer |
| AR-DADO-028 | Atraso do ao vivo medido: até 2 s na interna e até 5 s na vitrine direta. | AR-DADO-026 | dados | desempenho | os dois números medidos em 50 eventos | tabela de medidas | P | a fazer |
| AR-DADO-029 | Ordem e hora: vale a hora do servidor; evento fora de ordem é ordenado; evento muito atrasado entra sem a marcha inteira. | AR-DADO-023 | dados | partida | embaralhar a chegada de 100 eventos dá a mesma partida | teste em `scripts/test-arena-servidor.mjs` | M | a fazer |

### Épico F · Outras fontes de trabalho

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-DADO-030 | Hook de git puro, para quem não usa o Claude Code: commit e push viram eventos. | AR-DADO-004 | dados | privacidade | instalado num repositório de teste, um commit gera o mesmo evento que a estação | teste num repositório temporário | M | a fazer |
| AR-DADO-031 | Tarefa concluída e tarefa travada da empresa saem como eventos, sem título. | — | dados | privacidade | a vitrine recebe só `tarefa_concluida` e `tarefa_bloqueada` | commit `bf98536`; `docs/estacao/CONTRATO.md`, seção 3 | P | feito |
| AR-DADO-032 | O estado dos agentes de IA da empresa (parado, pensando, trabalhando, em reunião) sai como evento. | — | dados | privacidade | só os estados da lista saem; sem balão e sem "com quem" | commit `bf98536`; `docs/estacao/CONTRATO.md`, seção 3 | P | feito |
| AR-DADO-033 | O objetivo como evento: progresso, número de marcos, marcos cumpridos e fim (vitória ou trégua). O progresso já existe no retrato da vitrine. | AR-DADO-023 | dados | partida | o título só sai se o dono escreveu um texto público; o progresso bate com as tarefas | teste em `scripts/test-arena-servidor.mjs` | M | a fazer |
| AR-DADO-034 | O simulador da estação estendido aos eventos novos (CI, publicação, incidente, mana, projeto). | AR-DADO-016, AR-DADO-017, AR-DADO-019 | dados | dados | um roteiro fixo gera todos os tipos de evento, com commits de verdade | execução de `scripts/simular-estacao.mjs` | P | a fazer |
| AR-DADO-035 | A demonstração ao vivo sem login apontando para a Arena. | AR-DADO-026 | dados | dados | `scripts/demo-ao-vivo.mjs` abre `/arena.html` com três pessoas ao vivo | foto da demonstração | P | a fazer |

### Épico G · Confiança no dado

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-DADO-036 | Nada forjado: tarefa concluída, nível, publicação e incidente só nascem no servidor ou de fonte autenticada; o token pessoal não cria entrega. | AR-DADO-017, AR-DADO-019 | dados | privacidade | o atacante com um token pessoal não consegue derrubar torre nem trazer mensageiro | relatório do ataque | M | a fazer |
| AR-DADO-037 | Painel de saúde das fontes, só na interna: última leitura, atraso e erros de cada fonte. | AR-DADO-023 | dados | plataforma | desligar uma fonte aparece no painel em até um minuto | foto do painel | P | a fazer |
| AR-DADO-038 | Conferência cruzada: uma hora de trabalho real comparada linha a linha com o `git log` e com o CI. Com a sessão real de `AR-DADO-003`, se o dono tiver entrado na linha de comando; senão, com o hook de git puro. | AR-DADO-030, AR-DADO-016 | dados | dados | nenhum lance sem fato e nenhum fato (dos tipos cobertos) sem lance | ficha de observação com a tabela | M | a fazer |

## Riscos

- Um campo novo vazar texto. Toda entrada é validada por lista do que pode, e o júri de privacidade vota os itens marcados.
- Evento forjado derrubar torre. Entrega e publicação só nascem de fonte autenticada.
- Depender do login da linha de comando para a prova real. O hook de git puro é o caminho de reserva.
- Evento duplicado ou fora de ordem gerar partida diferente para cada espectador.
- A estação atrasar quem trabalha. O prazo único de 2 s e o código de saída 0 continuam valendo.

## O que NÃO fazer

- Não enviar texto de pedido, conteúdo de arquivo, saída de comando, caminho completo ou variável de ambiente, em nível nenhum.
- Não ligar a estação de ninguém pela empresa: só a pessoa liga.
- Não aceitar do token pessoal eventos que só o servidor pode gerar.
- Não mostrar número de mana, de custo ou de verba na vitrine.
- Não guardar gravação interna no repositório.

## Diário da fase

- 30/11/2026: estação, vitrine e auditoria gravadas (`91b44ad`, `bf98536`, `b4c43c5`).
- 01/12/2026: fase escrita no roadmap, com os testes rodados de novo.
