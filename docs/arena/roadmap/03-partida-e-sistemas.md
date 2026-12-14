# Fase 03 · A partida e os sistemas (`AR-PART`)

[← Roadmap](../ROADMAP.md) · Constrói: [`partida`](../equipes/partida.md) · Júri e régua: no mesmo arquivo · Acervo: [tópico "partida"](../ACERVO.md#partida)

## Objetivo

Escrever as regras que transformam o trabalho em partida, como código puro e testado: cada evento de trabalho entra, os lances saem. A tabela "o trabalho vira a partida" da direção é cumprida linha a linha, e o que falta nela é decidido aqui. Regra de ferro: **nenhum lance sem fato de trabalho.**

## O que o dono vê quando a fase fecha

Uma tabela pública, curta, que ele lê e reconhece: "commit vira onda, teste que falha vira tropa adversária…". E uma partida simulada de um dia de trabalho que ele assiste e entende sem explicação, porque é a língua do gênero que ele joga.

## Estado em 01/12/2026

- A tabela da direção tem 14 linhas ([`DIRECAO.md`](../DIRECAO.md), seção "O trabalho vira a partida"). Nenhuma está implementada como regra da Arena.
- Existe matéria-prima: `public/rpg.js` (212 linhas, regras puras de experiência e nível), `server/rpg.js` (125 linhas) e `scripts/test-rpg.mjs` (284 linhas), não gravados; o teste falha em 7 verificações.
- A classe pelo tipo de commit está feita (`public/arquetipos.js`).
- O contrato proposto está em [`INTERFACES.md`](../INTERFACES.md), seções 2, 3 e 7.

## Épicos e itens

### Épico A · O contrato e o motor de regras

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PART-001 | Contrato da partida confirmado ou corrigido: eventos de entrada, lances de saída e gravação. | — | partida | partida | `INTERFACES.md` (seções 2, 3 e 7) sem nenhum "a confirmar" da partida | leitura do contrato contra o código | M | em obra |
| AR-PART-002 | Regras puras em `public/arena/partida/`: `novaPartida`, `aplicar`, `avancar`, `retrato`. Sem Three.js; servem no navegador e no Node. | AR-PART-001 | partida | partida | o módulo roda em Node sem nenhum objeto de navegador | `node scripts/test-partida.mjs` | G | em obra |
| AR-PART-003 | Determinismo: os mesmos eventos, na mesma ordem e com a mesma semente, dão a mesma partida. Inclui o formato de gravação da seção 7 de `INTERFACES.md`: gravar e ler um arquivo, a partir da fonte simulada. | AR-PART-002 | partida | reprise | a mesma gravação rodada duas vezes dá o mesmo estado, byte a byte | teste de determinismo | M | em obra |
| AR-PART-004 | `scripts/test-partida.mjs`, sem rede: cada linha da tabela tem pelo menos um teste; evento desconhecido nunca quebra. | AR-PART-002 | partida | testes | toda regra da tabela pública aparece no nome de um teste | saída do teste | M | em obra |
| AR-PART-005 | Tabela pública das regras (`docs/arena/PARTIDA.md`), gerada a partir do código. | AR-PART-002 | partida | acervo | a tabela sai de `REGRAS`; mudar a regra muda a tabela | comparação automática no teste | P | em obra |
| AR-PART-006 | Fonte simulada com três perfis de trabalho e um dia comprimido, sempre marcada como simulação. | AR-PART-002 | partida | partida | a simulação gera todos os tipos de lance em 10 minutos | contagem de lances por tipo | M | em obra |

### Épico B · A tabela da direção, linha a linha

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PART-007 | Linha 1. Pessoa ou agente vira um **herói**, com classe (o que mais faz) e nível. | AR-PART-002 | partida | partida | cada `quem` novo gera um herói; a classe vem de `arquetipoDe`; dois eventos do mesmo `quem` não criam dois heróis | teste da linha 1 | P | em obra |
| AR-PART-008 | Linha 2. Frente de trabalho ou projeto vira uma **rota**. Regra para mais de três projetos; a rota do projeto não muda durante a partida. | AR-PART-002 | partida | partida | com 1, 3 e 7 projetos a regra dá sempre a mesma rota para o mesmo projeto | teste da linha 2 e a regra escrita | M | em obra |
| AR-PART-009 | Linha 3. Commit vira uma **onda** que sai do quartel e marcha pela rota do projeto. O tamanho da onda é o tamanho do commit; o tipo de tropa é o tipo do commit. | AR-PART-008 | partida | partida | sete tipos e três tamanhos dão 21 ondas diferentes, cada uma na rota certa | teste da linha 3 | M | em obra |
| AR-PART-010 | Linha 4. Teste que falha e tarefa travada viram **tropas adversárias** que avançam pela rota. | AR-PART-008 | partida | partida | a força segue o que está aberto; não nasce tropa sem falha aberta | teste da linha 4 | M | em obra |
| AR-PART-011 | Linha 5. Teste que passa e correção: o herói e a torre abatem as tropas adversárias. | AR-PART-010 | partida | partida | toda falha fechada abate as tropas daquela falha, e só elas | teste da linha 5 | M | em obra |
| AR-PART-012 | Linha 6. Pedido ao Claude vira uma **habilidade** do herói; pedido épico vira a **suprema**. | AR-PART-007 | partida | partida | a família vem da intenção; `escala: epica` gera `suprema`; sem assinatura, habilidade simples | teste da linha 6 | M | em obra |
| AR-PART-013 | Linha 7. Subagentes viram **invocações** do herói. | AR-PART-007 | partida | partida | `paralelo` de 1 a 12 gera de 1 a 12 invocações; o fim do subagente as desfaz | teste da linha 7 | P | em obra |
| AR-PART-014 | Linha 8. Tarefa concluída: uma torre adversária leva dano. Marco cumprido: a torre cai. Regra de quantas tarefas valem uma torre. | AR-PART-008 | partida | partida | com qualquer número de marcos (1 a 11), as torres caem em ordem, de fora para dentro | teste da linha 8 com cinco tamanhos de objetivo | M | em obra |
| AR-PART-015 | Linha 9. O objetivo da empresa é o **Núcleo adversário**. Objetivo cumprido: o Núcleo cai e a partida é vencida. | AR-PART-014 | partida | partida | o Núcleo só cai com progresso 1; a partida fecha com o resultado "vitória" | teste da linha 9 | M | em obra |
| AR-PART-016 | Linha 10. Auditoria e incidente viram o **Guardião do rio**: o time se junta para enfrentar. | AR-PART-007 | partida | partida | o Guardião surge ao abrir e é vencido ao fechar; dois abertos ao mesmo tempo ocupam as duas covas | teste da linha 10 | M | em obra |
| AR-PART-017 | Linha 11. Publicação em produção: o mensageiro chega à base; fogos. | AR-PART-002 | partida | partida | publicação que deu certo e que falhou geram lances diferentes | teste da linha 11 | P | em obra |
| AR-PART-018 | Linha 12. O orçamento de tokens é a **mana do time**. | AR-PART-002 | partida | partida | a fração de 0 a 1 vira a barra; na pública vira uma de quatro faixas | teste da linha 12 | P | em obra |
| AR-PART-019 | Linha 13. Vários commits seguidos viram uma **sequência**, anunciada pelo narrador. | AR-PART-009 | partida | partida | a regra de janela está escrita; a sequência abre, cresce e fecha em lances | teste da linha 13 | P | em obra |
| AR-PART-020 | Linha 14. A hora do dia vira dia e noite no mapa. | AR-PART-002 | partida | partida | a hora vem do relógio da empresa; a reprise usa a hora gravada, não a de quem assiste | teste da linha 14 | P | em obra |

### Épico C · O que falta na tabela

A direção não cobriu estes casos. Cada item decide a regra, escreve na tabela pública e testa.

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PART-021 | Push: a onda cruza o rio. Enquanto o commit é só local, a onda fica do nosso lado. | AR-PART-009 | partida | partida | sem push, nenhuma onda passa da travessia | teste em `scripts/test-partida.mjs` | P | em obra |
| AR-PART-022 | Pull Request: aberto, em revisão, aprovado, mesclado e fechado sem mesclar viram as fases do cerco. | AR-PART-021 | partida | partida | cada estado do PR tem um lance; fechado sem mesclar desfaz o cerco sem dano | teste com os cinco estados | M | em obra |
| AR-PART-023 | CI: vermelho num commit faz surgir tropas adversárias na rota; verde abate. | AR-PART-010 | partida | partida | CI pendente não gera nada; vermelho e verde geram os lances certos | teste em `scripts/test-partida.mjs` | P | em obra |
| AR-PART-024 | Commit ou publicação desfeita: a onda recua, o mensageiro volta. | AR-PART-009, AR-PART-017 | partida | partida | o que foi desfeito não conta mais para dano nem para sequência | teste em `scripts/test-partida.mjs` | P | em obra |
| AR-PART-025 | Ler, buscar, escrever, terminal, web e pensar: o herói trabalha na rota, de forma discreta, sem combate inventado. | AR-PART-007 | partida | partida | esses eventos só geram `heroi_trabalha`; nunca dano, abate ou onda | teste em `scripts/test-partida.mjs` | P | em obra |
| AR-PART-026 | Estação liga, fica ociosa e desliga: o herói entra; com 3 minutos parado, descansa onde está, na rota; com 15, volta à fonte e sai (decisão da direção em 01/12/2026: pausa curta não tira o herói da rota). | AR-PART-007 | partida | partida | os tempos de ócio e de desligar são os do contrato da estação (3 e 15 minutos) | teste em `scripts/test-partida.mjs` | P | em obra |
| AR-PART-027 | Reunião: os heróis da reunião se juntam na praça da base. | AR-PART-007 | partida | partida | só quem está na reunião se move | teste em `scripts/test-partida.mjs` | P | em obra |
| AR-PART-028 | Falha que fica aberta: as nossas torres mostram pressão com o tempo. Não existe derrota: o nosso Núcleo nunca cai. | AR-PART-010 | partida | partida | a regra de tempo está escrita; nenhuma sequência de eventos derruba o nosso Núcleo | teste de propriedade | M | em obra |
| AR-PART-029 | Objetivo trocado ou abandonado: a partida termina em trégua, sem vencedor, e a campanha registra. | AR-PART-015 | partida | campanha | trocar o objetivo fecha a partida com o resultado "trégua" e abre outra | teste em `scripts/test-partida.mjs` | P | em obra |
| AR-PART-030 | Empresa pausada por falta de verba: mana zerada; os heróis descansam até a verba voltar. | AR-PART-018 | partida | partida | com a pausa, nenhuma habilidade nova; ao voltar, tudo segue | teste em `scripts/test-partida.mjs` | P | em obra |
| AR-PART-031 | Itens do herói são marcas de feito reais (o primeiro PR aceito, um incidente resolvido). Sem ouro e sem loja. | AR-PART-007 | partida | partida | todo item tem um fato que o deu; não existe como ganhar item sem o fato | teste e a lista de itens com nomes originais | M | em obra |
| AR-PART-032 | Sem abate de herói e sem placar por pessoa: o placar é do time (torres, ondas, objetivo). | AR-PART-007 | partida | privacidade | fora o nível, que a direção pede, nenhum campo do retrato permite ordenar pessoas por volume; o nível na pública segue `AR-PRIV-031` | teste que varre o retrato | P | em obra |
| AR-PART-033 | Os agentes de IA da empresa são heróis: a classe vem do tipo de tarefa que mais concluem. | AR-PART-007 | partida | partida | um agente com tarefas concluídas ganha classe; sem histórico, é aprendiz | teste em `scripts/test-partida.mjs` | P | em obra |
| AR-PART-034 | Vários objetivos: uma partida ativa por arena; os outros esperam em fila, em ordem. | AR-PART-015 | partida | campanha | dar um objetivo com outro em curso não mistura torres | teste em `scripts/test-partida.mjs` | P | em obra |
| AR-PART-035 | O relógio da partida: começa quando o objetivo é dado e mostra o tempo de verdade; na reprise, o tempo é comprimido. | AR-PART-002 | partida | interface | ao vivo o relógio anda 1 para 1; na reprise a escala está escrita na tela | teste e foto do relógio | P | em obra |
| AR-PART-036 | Fuso: o dia, a noite e a virada do dia seguem o fuso da empresa. | AR-PART-020 | partida | partida | a mesma gravação vista em dois fusos mostra a mesma hora no mapa | teste com dois fusos | P | em obra |
| AR-PART-046 | O fim de uma onda e o resultado de um encontro: a regra diz, só com fatos, o que acontece com a nossa onda quando encontra tropas adversárias e quando chega à torre. Nenhum sorteio decide quem vence. | AR-PART-010, AR-PART-011 | partida | partida | toda tropa que cai, nossa ou adversária, tem um evento de trabalho por trás; o teste de propriedade não acha queda sem evento | teste de propriedade em `scripts/test-partida.mjs` | M | em obra |

### Épico D · Classes e níveis

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PART-037 | Nível do herói pelas regras de experiência que estão pela metade em `public/rpg.js`: revisar, decidir se o nível é de carreira ou de partida, fechar o teste. | — | partida | partida | `scripts/test-rpg.mjs` passa inteiro; a decisão está na tabela pública | saída do teste | M | em obra |
| AR-PART-038 | Regras contra abuso mantidas: teto por hora e por dia, tarefa própria vale menos, tarefa fechada na hora não conta. | AR-PART-037 | partida | privacidade | repetir o mesmo gesto mil vezes não sobe um nível a mais que o teto | teste de abuso | P | em obra |
| AR-PART-039 | Ritmo dos níveis conferido com simulação de um ano de três perfis. | AR-PART-037 | partida | partida | os três perfis sobem; nenhum fica parado um mês; nenhum chega ao topo em um ano | tabela da simulação em `PARTIDA.md` | P | em obra |
| AR-PART-040 | A classe acompanha o tempo: vale o que a pessoa mais fez numa janela recente, e a troca gera um lance. | AR-PART-007 | partida | partida | a janela está escrita; a classe não fica trocando a cada commit | teste de estabilidade | P | em obra |
| AR-PART-041 | Servidor das regras de nível (`server/rpg.js`): guarda a experiência, põe o nível no retrato e avisa a subida. Nenhuma rota escreve experiência. | AR-PART-037 | partida | privacidade | não existe requisição que aumente experiência sem trabalho | teste que tenta todas as rotas | M | em obra |

### Épico E · Equilíbrio com dados reais

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PART-042 | Um mês simulado de três perfis (muitos commits pequenos; poucos e grandes; um agente de IA): a partida não vira ruído nem fica vazia. | AR-PART-006 | partida | partida | o número de ondas vivas por rota fica dentro da faixa escrita na tabela | relatório da simulação | M | em obra |
| AR-PART-043 | Densidade: teto de lances por minuto na tela; rajadas viram uma onda maior com contagem. | AR-PART-009 | partida | partida | dez commits em um minuto geram no máximo o teto de ondas, sem perder a contagem | teste em `scripts/test-partida.mjs` | M | em obra |
| AR-PART-044 | A partida de cinco minutos e a de cinco semanas: as duas se leem. | AR-PART-014 | partida | partida | objetivo de 3 tarefas e de 300 tarefas derrubam as torres em ordem e fecham no Núcleo | dois relatórios | M | em obra |
| AR-PART-045 | Qualquer repositório vira partida: o histórico de commits (`git log`) entra como eventos, sem servidor. | AR-PART-009 | partida | partida | o histórico deste repositório gera uma partida que termina sem erro | gravação gerada e contagem de lances | M | em obra |

## Riscos

- Regra que "fica bonita" mas não vem de fato. O teste de propriedade procura lance sem evento.
- Partida ilegível com muito trabalho, ou morta com pouco. As simulações decidem a densidade.
- Regra que expõe ou compara pessoas (placar, abate, ritmo). O júri de privacidade vota os itens marcados.
- Regra difícil de explicar. Se não cabe numa linha da tabela pública, a regra está errada.
- Quebrar gravações antigas ao mudar regra. Toda gravação leva a versão das regras.

## O que NÃO fazer

- Não criar ouro, loja, compra de item nem qualquer economia inventada.
- Não criar herói adversário: o outro lado tem tropas, torres, Núcleo e o Guardião.
- Não derrubar o nosso Núcleo nem "matar" herói.
- Não usar nome de habilidade, item ou unidade de jogo existente.
- Não pôr número aleatório sem semente nem relógio escondido nas regras.

## Diário da fase

- 01/12/2026: fase escrita no roadmap.
- 01/12/2026, 11h20: rodada 1 da equipe da partida; pré-voto 8,5: não passou ([`../votos/partida-rodada-1.md`](../votos/partida-rodada-1.md)). As regras rodam no Node, `scripts/test-partida.mjs` e `scripts/test-rpg.mjs` passam (conferido pela direção). Seguram a nota: densidade (dois perfis com mais de 25% de janelas de trabalho sem lance de jogo) e a língua do gênero. A direção confirmou o contrato com os campos pedidos (`INTERFACES.md`, seções 2, 3 e 7), decidiu a regra de descanso (`AR-PART-026`) e trocou o título da classe de correção para "Baluarte", que deixava de colidir com o Guardião do rio. Pedido da rodada 2: [`../equipes/partida-rodada-2.md`](../equipes/partida-rodada-2.md).
- 01/12/2026, 12h55: rodada 2; pré-voto 9,0: não passou ([`../votos/partida-rodada-2.md`](../votos/partida-rodada-2.md)). Densidade dentro da meta em todos os perfis (pior deserto em oito sementes: 21,4%, contra 34,9%); descanso na rota, teto do cerco, torres que caem uma por vez, regras na versão 2 com a versão 1 ainda tocando. Seguram: comparação entre pessoas na fonte pública, abuso e dados reais, e a reunião sem duração. A direção pôs no contrato os lances `onda_chega` e `trabalho_longo` e os campos novos, e chamou o júri, como o pedido da rodada dizia.
- 01/12/2026, 14h45: **o júri votou a rodada 2 e reprovou: mediana 6,75, menor voto 6,5** ([`../votos/partida-juri-rodada-2.md`](../votos/partida-juri-rodada-2.md)). Os testes passam e o determinismo se sustenta, mas: um envelope forjado escreve em `Object.prototype`, cala a partida ou leva o relógio 200 anos à frente; marco e vitória saem de uma conta de tarefas, não de um fato; `trabalho_longo` é eco; três tipos de commit classificados errado e Pull Request por squash sem entrega. O pré-voto da equipe (9,0) estava mais de dois pontos acima. Pedido da rodada 3: [`../equipes/partida-rodada-3.md`](../equipes/partida-rodada-3.md), que é o próprio voto do júri, com as mudanças de comportamento em `VERSOES[3]` e a versão padrão ainda na 2, porque o time do elenco está ligando a partida à tela.
- 01/12/2026, 15h50: rodada 3; pré-voto calibrado 7,5 ([`../votos/partida-rodada-3.md`](../votos/partida-rodada-3.md)). A porta do envelope fecha em todas as versões; marco e vitória só por evento `objetivo`, torre que cai onde houve onda, cerco por herói e teto de 6 lances por minuto entraram como versão 3 (a padrão segue a 2, por causa do elenco). A bateria de testes caiu de 18 minutos para 27 segundos. Decisões da direção: faixa de densidade honesta (25% para o time, 40% para herói sozinho), a versão 3 vira padrão depois da rodada 2 do elenco, campos da versão 3 no contrato. Pedido da rodada 4: [`../equipes/partida-rodada-4.md`](../equipes/partida-rodada-4.md), que começa pelo perfil de demonstração para o elenco.
- 01/12/2026, 16h05: rodada 4; pré-voto calibrado 7,5 ([`../votos/partida-rodada-4.md`](../votos/partida-rodada-4.md)). Entregue o perfil de demonstração `partidaDeDemonstracao()` (cinco heróis, três projetos, 7 min 12 s, várias ondas por rota, 11 torres por 6 marcos informados, o Guardião enfrentado por quatro heróis, duas supremas, o Núcleo caindo às 16h07, de dia; versão 3 pedida na própria gravação); nomes de exibição nas frases; `onda_cruza` quando a onda cruza; `classificarCommit` sem o engano do Docker; compasso do cerco em passos fixos; a lista do que a versão 2 deixa aberto em `PARTIDA.md`. Trava a nota: a versão 3 ainda não é a padrão (a direção vira depois da rodada 2 do elenco) e o ruído do minuto. O júri é chamado depois da virada.
- 01/12/2026, 20h50: rodada 5; pré-voto calibrado 7,5 ([`../votos/partida-rodada-5.md`](../votos/partida-rodada-5.md)). **A versão 3 das regras é a padrão**; as gravações das versões 1 e 2 seguem tocando; o nome do herói vem sempre primeiro nas frases (a classe não substitui o nome); teto de lances por minuto também para os lances de tempo; etiqueta de versão no git vira marco. Testes passam (conferido pela direção). O critério de abuso só sobe com o voto do júri: chamar o júri da partida.
- 01/12/2026, 22h20: rodada 6; pré-voto calibrado 7,5 ([`../votos/partida-rodada-6.md`](../votos/partida-rodada-6.md)). Direção nova do dono (o que se joga é o nosso trabalho): `aplicar()` aceita os 16 tipos de ação do contrato e devolve lances `acao`, sem traduzir para mecânica de jogo; texto livre é recusado na porta. Testes passam (conferido pela direção). O júri da partida começou e caiu com a sessão: chamar de novo.
- 01/12/2026, 23h21: o júri votou a rodada 6 e reprovou: mediana 7,75, menor voto 7,5 ([`../votos/partida-juri-rodada-6.md`](../votos/partida-juri-rodada-6.md)). Pedidos: fechar a camada das ações contra repetir e forjar; uma história só, com as ações e o palco na mesma gravação; os testes da camada nova no nível da antiga.
- 03/12/2026: o júri votou a rodada 7 e reprovou: mediana 8,25, menor voto 8 ([`../votos/partida-juri-rodada-7.md`](../votos/partida-juri-rodada-7.md)). Pedidos: a nossa partida como o roteiro manda e o minuto com as ações; o abuso que sobra, com uma linha que diga tudo; o fato na hora do fato.
- 13/12/2026: o júri votou a rodada 8 e reprovou: mediana 8,5, menor voto 8 ([`../votos/partida-juri-rodada-8.md`](../votos/partida-juri-rodada-8.md)). Os treze defeitos foram consertados na versão 4 (14/12, ainda não julgados); a padrão segue a 3. Pedidos: o minuto com as ações sem depender da cadência; os tetos que faltavam e a pública sem pessoa; as linhas e as frases que dizem o fato.
