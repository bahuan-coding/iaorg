# Fase 23 · O depois do lançamento (`AR-POS`)

[← Roadmap](../ROADMAP.md) · Constroem: as equipes de cada tópico, uma por vez · Acervo: [todos os tópicos](../ACERVO.md)

## Objetivo

Manter a história viva e a qualidade no mesmo nível depois que o mundo viu. Novos capítulos, mais fontes de trabalho, mais jeitos de assistir, custo sob controle e a régua revista. O método continua o mesmo: observar, anotar por tópico, refazer até ser excelente.

## O que o dono vê quando a fase fecha

Esta fase não fecha: ela é o ritmo depois do lançamento. O que ele vê é um capítulo novo a cada objetivo, um resumo que se faz sozinho, e a nota de cada júri se mantendo em 9,5 ou mais a cada mudança.

## Estado em 01/12/2026

- Nada desta fase começa antes do lançamento.
- Algumas ideias vêm do roteiro antigo (outras fontes de trabalho, componente para qualquer página) e continuam valendo.
- O projeto usa o Three.js 0.160 e há um pedido automático de atualização para a 0.187 na origem (`AR-BIBL-007`).

## Épicos e itens

### Épico A · Manter a história viva

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-POS-001 | Rotina: regra permanente, que não vira "feito". Um capítulo por objetivo, com o resumo do mês feito dos capítulos. | AR-CAMP-016 | campanha | campanha | todo objetivo cumprido ou trocado tem capítulo em até um dia | o índice da campanha | P | a fazer |
| AR-POS-002 | Temporadas: a cada conjunto de capítulos, um filme da temporada. | AR-POS-001, AR-NARR-019 | reprise | historia | o filme sai dos melhores momentos dos capítulos, sem cena nova inventada | o filme e a lista dos momentos | M | a fazer |
| AR-POS-003 | Rotina: regra permanente, que não vira "feito". O arquivo permanente conferido: capítulos antigos continuam abrindo depois de cada mudança de regra. | AR-PLAT-022, AR-CAMP-024 | campanha | reprise | todos os capítulos abrem depois de cada versão nova | teste de todos os capítulos | P | a fazer |

### Épico B · Mais fontes de trabalho

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-POS-004 | Extensão para os editores de código mais usados: liga a estação sem o Claude Code. | AR-DADO-030 | dados | privacidade | a extensão envia os mesmos eventos, com os mesmos três níveis | teste de paridade com a estação | G | a fazer |
| AR-POS-005 | O hook de git puro empacotado para instalar com um comando. | AR-DADO-030 | dados | dados | numa máquina limpa, um comando instala e um commit aparece na Arena | registro do teste | P | a fazer |
| AR-POS-006 | Ideia, sem data. Outros serviços de hospedagem de código além do GitHub. | AR-DADO-011 | dados | dados | push, pedido de mudança e CI de um segundo serviço viram os mesmos eventos | teste com respostas gravadas | M | a fazer |
| AR-POS-007 | Trabalho que não é código (documentos, atendimento, vendas): eventos genéricos por uma rota com token, com a mesma regra de lista do que pode. | AR-DADO-036 | dados | privacidade | nenhum texto livre entra; cada tipo novo de evento tem linha na tabela pública | teste de vazamento com os eventos novos | G | a fazer |
| AR-POS-008 | Ideia, sem data. Outras ferramentas de IA para código, além do Claude Code. | AR-POS-004 | dados | privacidade | a ferramenta nova envia só o que o contrato permite | teste de paridade | M | a fazer |

### Épico C · Mais jeitos de assistir

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-POS-009 | Página de telão 24 horas, para escritório: liga sozinha, alterna ao vivo e melhores momentos, nunca trava. | AR-HUD-013, AR-DESE-016 | interface | desempenho | uma semana ligada sem recarregar e sem vazar memória | registro da semana | M | a fazer |
| AR-POS-010 | Saída limpa para transmissão: a partida sem interface de controle, em formato de vídeo comum. | AR-HUD-025 | interface | interface | a saída entra num programa de transmissão sem recorte | foto da saída no programa | P | a fazer |
| AR-POS-011 | Narrador em voz, opcional e desligado por padrão, com a fala do próprio navegador. | AR-NARR-004 | historia | som | a voz não atropela a música nem repete frase; desligada, nada muda; com a voz ligada, toda fala tem legenda no mesmo instante | gravação com e sem a voz | M | a fazer |
| AR-POS-012 | Resumo semanal em vídeo, feito sozinho. | AR-NARR-024, AR-NARR-023 | reprise | historia | o vídeo da semana sai sem ninguém editar e passa na régua da reprise | o vídeo e o voto | M | a fazer |

### Épico D · Escala e sustentação

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-POS-013 | Rotina: regra permanente, que não vira "feito". O custo por espectador revisto a cada trimestre, com a medida. | AR-PLAT-017 | plataforma | plataforma | a tabela de custos tem uma linha por trimestre | `docs/chegada/CUSTOS.md` | P | a fazer |
| AR-POS-014 | Atualizar o Three.js, com as fotos de regressão como rede. | AR-BIBL-007, AR-TEST-009 | mapa | mapa | depois da atualização, as doze fotos fixas não mudam ou a mudança foi votada | relatório das fotos | G | a fazer |
| AR-POS-015 | Ideia, sem data. Avaliar a tecnologia gráfica nova dos navegadores quando ela fizer diferença no aparelho fraco. | AR-POS-014 | desempenho | desempenho | a avaliação tem medida nos dois caminhos, no mesmo aparelho | tabela de medidas | M | a fazer |
| AR-POS-016 | Rotina: regra permanente, que não vira "feito". Aviso responsável de falhas de segurança: prazo de resposta e de correção, cumpridos. | AR-BIBL-021 | privacidade | privacidade | todo aviso tem resposta dentro do prazo escrito | registro dos avisos | P | a fazer |
| AR-POS-017 | Rotina: regra permanente, que não vira "feito". Revisão anual da régua de cada equipe: o que virou fácil sobe; o que ninguém consegue julgar é reescrito. | AR-DOCS-004 | direção | acervo | cada régua tem data de revisão e o que mudou | os arquivos das equipes | M | a fazer |

### Épico E · O produto depois

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-POS-018 | Rotina: regra permanente, que não vira "feito". O que as empresas pedem: as observações de quem usa viram itens novos do roadmap, pelo método. | AR-MULT-017, AR-LANC-018 | direção | acervo | todo item novo aponta para a ficha que o motivou | cruzamento dos itens com as fichas | P | a fazer |
| AR-POS-019 | Abrir o editor e a galeria para a comunidade. | AR-EDIT-011 | editor | mapa | a primeira veste de fora foi aceita pelo voto | registro do voto | M | a fazer |
| AR-POS-020 | Oferecer hospedagem paga, se houver procura: decisão do dono, com o autor do projeto base. | AR-MULT-012 | dono | — | a decisão está registrada | registro | P | a fazer |
| AR-POS-021 | Rotina: regra permanente, que não vira "feito". Revisão da direção: o que a experiência ensinou, levado ao dono como proposta. Só ele muda a direção. | AR-POS-018 | direção | dono | a proposta lista o que manter, o que mudar e por quê, com as fichas | a proposta e a resposta do dono | M | a fazer |

## Riscos

- A qualidade cair depois do lançamento, por pressa de entregar novidade. O voto de 9,5 vale para toda mudança.
- Fonte nova de trabalho trazer texto ou dado que a lista do que pode não previa.
- O custo subir aos poucos, sem ninguém rever.
- A história parar: capítulos deixarem de sair e a página virar um museu.

## O que NÃO fazer

- Não acrescentar fonte de trabalho sem teste de vazamento.
- Não abrir a comunidade sem júri para julgar.
- Não mudar a direção sem o dono.
- Não deixar a régua envelhecer.

## Diário da fase

- 01/12/2026: fase escrita no roadmap.
