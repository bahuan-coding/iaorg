# Fase 16 · Testes e CI (`AR-TEST`)

[← Roadmap](../ROADMAP.md) · Constrói: [`testes`](../equipes/testes.md) · Júri e régua: no mesmo arquivo · Acervo: [tópico "testes"](../ACERVO.md#testes)

## Objetivo

Tudo o que o roadmap promete e dá para conferir por máquina passa a ser conferido por máquina, a cada mudança: as regras, a tela, o orçamento, o vazamento, a originalidade, as licenças, o portão e o próprio roadmap. Assim o voto dos júris fica para o que só o olho julga.

## O que o dono vê quando a fase fecha

Uma linha por guarda, em português, verde ou vermelha. Se alguém estourar o orçamento, vazar um segredo ou usar um nome de jogo existente, a mudança é barrada antes de ser gravada.

## Estado em 01/12/2026, 00h55 (rodado na pasta de trabalho)

- O CI do projeto (`.github/workflows/ci.yml`, última mudança em `ed9ce73`) confere a sintaxe de todos os arquivos JavaScript, roda nove testes sem rede (`access`, `customer`, `routines`, `whatsapp-ads`, `social-images`, `economy`, `workbench`, `station`, `vitrine`), confere os arquivos JSON do plugin e constrói as imagens do aplicativo e da página do projeto.
- O CI só roda em `main` e em Pull Request. O ramo `feat/mundos-e-estacao-ao-vivo` não tem Pull Request aberto, então nada o confere sozinho.
- Rodando à mão: `station` e os sete testes antigos passam; `vitrine` falha em 2 conferências; `rpg` (que não está no CI) falha em 7 verificações.
- Não existem: teste da partida, do narrador, da campanha, da reprise, da assinatura, da ponte, de fumaça da Arena, de vazamento da Arena e nenhum dos guardas abaixo.

## Épicos e itens

### Épico A · A base que existe

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-TEST-001 | CI do projeto: sintaxe de todo o JavaScript, nove testes sem rede e sem custo, JSON do plugin e as duas imagens. | — | testes | testes | o arquivo do CI lista os nove testes | commit `ed9ce73`; `.github/workflows/ci.yml` | M | feito |
| AR-TEST-002 | Voltar ao verde: `vitrine` e `rpg` passando inteiros na pasta de trabalho. | AR-DADO-004, AR-PART-037 | testes | testes | os dois testes saem com código 0 | saída dos dois testes | P | a fazer |
| AR-TEST-003 | Conferir o ramo, que hoje ninguém confere: o mesmo conjunto do CI rodando antes de cada gravação, e o CI ligado no fork. | AR-TEST-001 | testes | plataforma | um commit com erro de sintaxe no ramo é apontado em até 10 minutos | ensaio com um commit de teste num ramo descartável | M | a fazer |

### Épico B · Os testes das regras

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-TEST-004 | Um comando (`scripts/conferir.mjs`) roda todos os testes de regra: partida, narrador, campanha, reprise, assinatura, ponte, níveis e servidor da partida. | AR-PART-004, AR-NARR-007 | testes | testes | o comando lista cada teste, o tempo e o resultado; falha se um faltar | saída do comando | M | a fazer |
| AR-TEST-005 | Determinismo como teste permanente: a mesma gravação, duas vezes, dá o mesmo estado. | AR-PART-003 | testes | reprise | plantar um `Math.random()` nas regras faz o teste falhar | saída com o defeito plantado | P | a fazer |
| AR-TEST-006 | Teste de mutação nas regras da partida: defeitos plantados de propósito têm que ser pegos. | AR-PART-004 | testes | testes | pelo menos 85% dos defeitos plantados são pegos; os que sobram estão explicados | relatório de mutação | M | a fazer |
| AR-TEST-007 | Teste de propriedade: milhares de sequências sorteadas de eventos nunca quebram a partida e nunca geram lance sem evento. | AR-PART-002 | testes | partida | dez mil sequências sem erro e sem lance órfão | saída do teste | M | a fazer |

### Épico C · Os testes da tela

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-TEST-008 | Fumaça sem tela (`scripts/test-arena-fumaca.mjs`): abre `/arena.html` com cada fonte, espera o primeiro quadro e falha com qualquer erro ou aviso no console. | AR-MAPA-026, AR-DADO-026 | testes | testes | um erro plantado num módulo é pego; pasta de equipe ausente não é erro | saída do teste nos dois casos | M | a fazer |
| AR-TEST-009 | Fotos de regressão: doze câmeras fixas, com semente fixa, comparadas com as fotos aprovadas. A diferença gera relatório; quem decide é o júri. | AR-MAPA-033, AR-MAPA-034 | testes | mapa | mudar a cor de uma torre aparece no relatório; rodar duas vezes sem mudança não acusa nada | dois relatórios | G | a fazer |
| AR-TEST-010 | Interface por teclado e por toque, automatizada: navegar, abrir o painel, arrastar a linha do tempo. | AR-HUD-016, AR-HUD-014 | testes | interface | os três percursos passam nos dois modos | saída do teste | M | a fazer |
| AR-TEST-011 | Acessibilidade automática em três telas: contraste e rótulos. | AR-HUD-023 | testes | acesso | zero falha de contraste AA e zero controle sem rótulo | saída da conferência | P | a fazer |

### Épico D · Os guardas

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-TEST-012 | Guarda de orçamento ligado ao comando único e ao CI. | AR-DESE-023 | testes | desempenho | estourar o teto barra a mudança | saída com o estouro plantado | P | a fazer |
| AR-TEST-013 | Guarda de vazamento ligado ao comando único e ao CI. | AR-PRIV-003 | testes | privacidade | um segredo da empresa de teste numa rota pública barra a mudança | saída com o vazamento plantado | P | a fazer |
| AR-TEST-014 | Guarda de originalidade: uma lista de termos proibidos (nomes e marcas de jogos existentes) nunca aparece no código, nos textos nem nos documentos da Arena. | AR-NARR-005, AR-DOCS-024 | testes | historia | plantar um termo da lista barra a mudança; a lista fica fora dos arquivos varridos | saída com o termo plantado | P | a fazer |
| AR-TEST-015 | Guarda do portão: com o portão fechado, a montagem publica só a página vazia. | AR-PUBL-001 | testes | plataforma | a montagem de teste com portão fechado tem dois arquivos e nada da Arena; com o portão aberto e sem a Arena, a montagem falha | saída do teste da montagem | P | a fazer |
| AR-TEST-016 | Guarda de licenças: todo arquivo de modelo tem a licença do pacote ao lado e está no `LEIAME.md`; a pasta respeita o teto de 4 MB. | AR-MAPA-014 | testes | plataforma | um modelo sem licença ou fora da lista barra a mudança | saída com o modelo plantado | P | a fazer |
| AR-TEST-017 | Guarda de dono de arquivo: uma mudança de equipe só toca os arquivos da equipe, conforme a tabela de `equipes/LEIA.md`. | — | testes | acervo | uma mudança que toca arquivo de outra equipe é apontada | saída com a mudança plantada | M | a fazer |
| AR-TEST-018 | Guarda de dependências: nenhuma dependência nova no navegador sem aprovação. | — | testes | privacidade | acrescentar um pacote ao `package.json` é apontado | saída com o pacote plantado | P | a fazer |
| AR-TEST-019 | Guarda do roadmap: códigos únicos, dependências que existem, estados válidos, equipes que têm arquivo e caminhos do acervo que existem. | — | testes | acervo | um código repetido, uma dependência que não existe ou um caminho quebrado barra a mudança; e a fila fecha: na ordem de `ROADMAP.md`, nenhuma equipe fica com item da própria fase preso atrás de equipe que vem depois | saída com os três defeitos plantados | M | a fazer |
| AR-TEST-020 | Varredura de segredos: chave, token ou senha nunca entram no repositório. | — | testes | privacidade | um segredo de teste plantado é pego antes da gravação | saída com o segredo plantado | P | a fazer |

### Épico E · O CI

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-TEST-021 | Tudo o que está acima no CI, em menos de 10 minutos; o que precisa de navegador sem tela roda num trabalho à parte. | AR-TEST-004, AR-TEST-008, AR-TEST-012, AR-TEST-013 | testes | testes | o CI inteiro termina em menos de 10 minutos e cada guarda aparece com nome | registro de uma execução | G | a fazer |
| AR-TEST-022 | O validador oficial do plugin no CI (hoje o CI só confere se o JSON é válido). | AR-TEST-021 | testes | dados | um hook com nome de evento errado barra a mudança | saída com o erro plantado | P | a fazer |
| AR-TEST-023 | A imagem da versão interna construída no CI, junto das duas que já são. | AR-INTE-007 | testes | plataforma | um erro no arquivo da interna barra a mudança | saída do CI | P | a fazer |
| AR-TEST-024 | As duas versões do Node que o projeto aceita (20 e 22). | AR-TEST-021 | testes | testes | os testes passam nas duas | registro das duas execuções | P | a fazer |
| AR-TEST-025 | Relatório que qualquer pessoa lê: uma linha por guarda, em português, com o que fazer quando falha. | AR-TEST-021 | testes | acervo | uma pessoa que não programa diz, pelo relatório, o que quebrou | ficha com a resposta | P | a fazer |

## Riscos

- Teste que passa sempre. Por isso cada guarda é provado com um defeito plantado.
- Fotos de regressão que acusam diferença à toa e passam a ser ignoradas. Semente fixa e relógio parado vêm antes.
- CI lento que as pessoas contornam. O teto é de 10 minutos.
- Achar que teste verde é qualidade. O teste confere o que é mecânico; o júri julga o resto.

## O que NÃO fazer

- Não chamar serviço externo nem gastar dinheiro em teste.
- Não desligar um guarda para "passar": conserta-se o defeito ou muda-se a regra, por escrito.
- Não pôr segredo de verdade em teste.
- Não deixar a lista de termos proibidos dentro de um arquivo que o próprio guarda varre.

## Diário da fase

- 30/11/2026: testes da estação e da vitrine entraram no CI (`ed9ce73`).
- 01/12/2026: testes rodados de novo; fase escrita no roadmap.
