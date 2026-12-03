# Fase 05 · Seu jeito vira o mundo (`AR-JEIT`)

[← Roadmap](../ROADMAP.md) · Constroem: [`dados`](../equipes/dados.md), [`partida`](../equipes/partida.md), [`unidades`](../equipes/unidades.md) e [`interface`](../equipes/interface.md) · Acervo: [tópicos "dados" e "partida"](../ACERVO.md)

## Objetivo

Encenar **como** cada pessoa trabalha, e não só **o que** ela fez. A energia dos pedidos, o tamanho da ambição, a pressa e o hábito de convocar vários ajudantes passam a decidir as habilidades do herói. É o que o dono pediu: que o trabalho dele divirta quem assiste e que cada ordem dele se veja em movimento na tela. O texto do pedido nunca sai da máquina; sai só a assinatura, feita de números, opções fixas e palavras de um dicionário público.

O desenho original está em [`docs/mundos/SEU-JEITO.md`](../../mundos/SEU-JEITO.md). Aqui ele é levado para a língua da Arena: o feitiço vira habilidade, o pedido épico vira a suprema, o comitê vira invocações.

## O que o dono vê quando a fase fecha

O herói dele não é igual ao dos outros. Quem pede coisas grandes, em sequência e com vários ajudantes ao mesmo tempo, tem um herói que solta supremas em cadeia, cercado de invocações. Quem trabalha em ajustes pequenos e contínuos tem um herói de golpes curtos e constantes. Ele reconhece o próprio jeito na tela.

## Estado em 01/12/2026

- O desenho está escrito (`docs/mundos/SEU-JEITO.md`, gravado em `543c70a`).
- Pela metade, não gravado: `public/assinatura.js` (197 linhas, com os dicionários de intenção, foco, escala e runas), a cópia no hook e a validação no servidor. O teste de paridade não existe.
- A skill `/iaorg:estacao` ainda não tem o gesto.
- Nada disso está ligado à Arena.

## Épicos e itens

### Épico A · A assinatura do pedido

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-JEIT-001 | Função pura `assinaturaDoPedido`: energia (0 a 1), escala (pequena, média, épica), intenção (nove opções), foco (até 3), runas (até 4) e rajada (1 a 20). | AR-DADO-004 | dados | privacidade | a mesma frase dá sempre a mesma assinatura; palavra fora do dicionário nunca vira runa | `scripts/test-assinatura.mjs` | M | a fazer |
| AR-JEIT-002 | Os três níveis: `presenca` não leva assinatura; `atividade` leva sem foco e sem runas; `detalhe` leva completa, e só dentro da empresa. | AR-JEIT-001 | dados | privacidade | em cada nível, o que sai é exatamente o que a tabela diz | teste por nível | P | a fazer |
| AR-JEIT-003 | Dicionário público de runas revisado: cerca de 150 palavras genéricas, sem nome de gente, de lugar, de marca ou de cliente; regra para acrescentar palavra. | AR-JEIT-001 | dados | privacidade | nenhuma palavra do dicionário identifica assunto de trabalho; a regra está escrita | revisão linha a linha registrada em ficha | P | a fazer |
| AR-JEIT-004 | Auditoria de inferência: o atacante recebe só as assinaturas de uma semana e tenta adivinhar o assunto dos pedidos. | AR-JEIT-002 | privacidade | privacidade | cada dedução que der certo vira mudança na assinatura ou risco aceito pelo dono | relatório do ataque | M | a fazer |
| AR-JEIT-005 | Desligar o "seu jeito" por pessoa: quem quiser aparece só com a classe e os eventos, sem assinatura. | AR-JEIT-002 | dados | privacidade | com a opção desligada, nenhum campo da assinatura sai daquela pessoa | teste em `scripts/test-assinatura.mjs` | P | a fazer |

### Épico B · O jeito vira habilidade

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-JEIT-006 | As nove intenções viram nove famílias de habilidade, cada uma com nome original, cor e forma. | AR-PART-012, AR-UNID-017 | partida + unidades | unidades | uma pessoa de fora separa as nove famílias em grupos certos em 7 de 9 | grade de fotos e ficha com as respostas | M | a fazer |
| AR-JEIT-007 | O conjunto do herói: as quatro habilidades dele são as intenções que ele mais usa numa janela recente. Muda quando o jeito muda. | AR-JEIT-006 | partida | partida | dois perfis diferentes têm conjuntos diferentes; o conjunto não troca a cada pedido | teste e foto do painel dos dois | M | a fazer |
| AR-JEIT-008 | Escala e energia viram tamanho e brilho; `epica` vira a suprema. | AR-JEIT-006 | unidades | unidades | três escalas e três faixas de energia se distinguem lado a lado | grade de nove fotos | P | a fazer |
| AR-JEIT-009 | Rajada: três ou mais pedidos em três minutos acendem a aura e encadeiam as habilidades. | AR-PART-019, AR-UNID-020 | partida + unidades | unidades | a aura acende no terceiro pedido e apaga quando a rajada acaba | sequência de fotos com os lances impressos | P | a fazer |
| AR-JEIT-010 | Comitê: vários subagentes ao mesmo tempo viram invocações em formação; com três ou mais, a cena cresce. | AR-PART-013, AR-UNID-019 | unidades | unidades | 2, 3 e 8 ajudantes têm três cenas que se distinguem | três fotos | P | a fazer |
| AR-JEIT-011 | Runas como glifos na habilidade, só dentro da empresa e só no nível `detalhe`. | AR-JEIT-002, AR-UNID-017 | unidades | privacidade | na fonte pública o glifo nunca aparece | par de fotos, pública e interna | P | a fazer |
| AR-JEIT-012 | O foco do pedido aparece como selo no painel do herói, só dentro da empresa. | AR-JEIT-002, AR-HUD-004 | interface | privacidade | na fonte pública o selo nunca aparece | par de fotos, pública e interna | P | a fazer |

### Épico C · O estilo de cada um, sem comparar pessoas

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-JEIT-013 | Ficha de estilo no painel do herói: intenções mais frequentes, tamanho típico de commit e hora em que trabalha. Só a própria pessoa e quem ela escolher veem. | AR-JEIT-007, AR-HUD-004 | interface | privacidade | outra pessoa da empresa não consegue abrir a ficha sem permissão; não existe tela que compare duas fichas | teste de acesso e foto | M | a fazer |
| AR-JEIT-014 | O ritmo do herói segue o ritmo real: quem trabalha em rajadas anda em arrancos; quem trabalha contínuo anda constante. | AR-JEIT-009, AR-UNID-003 | unidades | unidades | dois perfis sintéticos opostos têm movimentos que se distinguem em 10 s | duas gravações curtas | P | a fazer |
| AR-JEIT-015 | Suprema em cadeia: pedidos épicos em sequência viram um momento que o diretor de câmera prioriza. | AR-JEIT-008, AR-NARR-014 | reprise | reprise | três supremas em dois minutos geram um corte do diretor para o herói | gravação do momento | P | a fazer |
| AR-JEIT-016 | Gestos pelo comando da estação: comemorar, acenar, pensar e forjar. A skill ganha o gesto. | AR-DADO-004, AR-UNID-029 | dados | dados | o comando faz o herói fazer o gesto em até 2 s; o gesto não muda a partida | teste e foto | P | a fazer |
| AR-JEIT-017 | Prova com um dia de trabalho real do dono, na versão interna: o que ele fez comparado com o que o mapa mostrou. | AR-INTE-022, AR-JEIT-007 | interna | dados | o dono reconhece o próprio dia na reprise; a ficha lista o que bateu e o que não bateu | ficha de observação e a reprise do dia **(prova humana)** | M | a fazer |
| AR-JEIT-018 | Teste de que o jeito aparece: dois perfis sintéticos opostos, com o mesmo volume de trabalho, dão partidas visivelmente diferentes. | AR-JEIT-007, AR-JEIT-014 | partida | partida | uma pessoa de fora diz qual herói é de qual perfil em 4 de 5 tentativas | ficha com as respostas | P | a fazer |

## Riscos

- A assinatura revelar o assunto do trabalho por combinação de campos. Por isso a auditoria de inferência (`AR-JEIT-004`) vem antes de qualquer coisa pública.
- O "jeito" virar julgamento ou comparação entre pessoas. A ficha de estilo é só da pessoa; não existe placar de estilo.
- Efeito demais para quem pede muito. A regra de densidade da partida (`AR-PART-043`) vale aqui.
- O herói mudar de conjunto o tempo todo. A janela de tempo tem que dar estabilidade.

## O que NÃO fazer

- Não mandar para fora da máquina nenhuma palavra do pedido que não esteja no dicionário público.
- Não mostrar foco nem runas na versão pública.
- Não criar ranking, medalha ou comparação de estilo entre pessoas.
- Não dar nome de habilidade de jogo existente às nove famílias.

## Diário da fase

- 30/11/2026: desenho gravado em `docs/mundos/SEU-JEITO.md`.
- 01/12/2026: fase escrita no roadmap, na língua da Arena.
