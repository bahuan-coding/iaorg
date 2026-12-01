# Fase 15 · Plataforma, custos e operação (`AR-PLAT`)

[← Roadmap](../ROADMAP.md) · Constrói: [`plataforma`](../equipes/plataforma.md) · Júri e régua: no mesmo arquivo · Acervo: [tópicos "pública" e "custos"](../ACERVO.md#custos)

## Objetivo

Pôr no ar e manter de pé gastando pouco: publicação só por Git, nos dois remotos; vigia do que está no ar; resposta pronta para quando algo quebra; e uma página que nunca parece morta, mesmo quando ninguém está trabalhando.

## O que o dono vê quando a fase fecha

Um passo a passo de uma página para publicar, voltar atrás e fechar o portão. Um aviso só quando há algo para ele fazer. E a conta do mês escrita, em três versões, com o que já foi confirmado.

## Estado em 01/12/2026

- Publicação por Git funcionando: o ramo vai para `origin` (o repositório do projeto base) e para o fork (de onde o site público é montado). Os dois estão no commit `4455725`.
- O site público só é montado de novo quando muda algo que ele usa (regra no `mundos/netlify.toml`, gravada em `238504f`).
- Custos escritos em três versões (`docs/chegada/CUSTOS.md`, preços lidos em 30/11/2026). Três pontos ficaram "a confirmar": os limites do plano do Netlify da conta, a volta dos planos econômicos do servidor e o preço do domínio.
- Não existe vigia de nada da Arena. O estado da interna só foi descoberto hoje, medindo à mão (`AR-INTE-001`).
- O CI do projeto só roda em `main` e em Pull Request; no ramo, nada confere os commits sozinho (`AR-TEST-003`).

## Épicos e itens

### Épico A · Publicação por Git

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PLAT-001 | Rotina: regra permanente, que não vira "feito". Dois remotos: toda gravação vai para `origin` e para o fork. | — | direção | plataforma | os dois remotos apontam para o mesmo commit depois de cada envio | `git branch -r -v`; em 01/12 os dois estavam em `4455725` | P | em obra |
| AR-PLAT-002 | Mesmo aceite de `AR-BASE-009`: fecham juntos. O site público só é montado quando muda algo que ele usa; commit só de documento não gasta montagem. | — | plataforma | plataforma | um commit só em `docs/` não dispara montagem | commit `238504f`; `mundos/netlify.toml` | P | feito |
| AR-PLAT-003 | Rotina: regra permanente, que não vira "feito". Nunca publicar de uma montagem local: um arquivo de ambiente local pode entrar no pacote e mudar o comportamento. | — | plataforma | privacidade | não existe comando de publicação local nos scripts nem na documentação | busca nos scripts e nos documentos | P | a fazer |
| AR-PLAT-004 | Um comando que confere antes de enviar: sintaxe, testes, orçamento, vazamento e estado do portão. | AR-TEST-021 | testes | plataforma | o comando sai com erro se qualquer guarda falhar e diz qual | execução com um defeito plantado | M | a fazer |
| AR-PLAT-005 | Rotina: regra permanente, que não vira "feito". Regra de ramo e de commit da Arena: um ramo, um commit por etapa, só com os arquivos da etapa, e a mensagem diz o item do roadmap. | — | direção | plataforma | os commits da Arena citam o código do item | leitura do `git log` | P | a fazer |

### Épico B · Vigia

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PLAT-006 | Vigia do site público (`scripts/vigia-arena.mjs`): de fora, confere que responde, que o portão está no estado esperado e quanto a página pesa. | AR-PUBL-001 | plataforma | plataforma | portão aberto por engano gera aviso em até 10 minutos | ensaio com um site de teste | M | a fazer |
| AR-PLAT-007 | Vigia da ponte: último sinal recebido e atraso. | AR-PUBL-014 | plataforma | plataforma | parar o publicador gera aviso em até 5 minutos | ensaio com o publicador parado | P | a fazer |
| AR-PLAT-008 | Vigia da interna: saúde dos contêineres, espaço em disco e data da última cópia de segurança. | AR-INTE-002, AR-INTE-005 | plataforma | plataforma | um contêiner sem saúde gera aviso em até 5 minutos (hoje ficou três horas sem ninguém saber) | ensaio derrubando o aplicativo | M | a fazer |
| AR-PLAT-009 | Aviso ao dono só quando há algo para ele fazer; o resto fica num registro. | AR-PLAT-006, AR-PLAT-008 | plataforma | plataforma | uma semana de vigia gera no máximo os avisos de fatos reais | registro da semana | P | a fazer |
| AR-PLAT-010 | Registros sem dado pessoal: endereço de rede cortado e nenhum texto de evento. | AR-PLAT-006 | plataforma | privacidade | uma busca nos registros não acha endereço inteiro, nome nem texto de evento | busca nos registros | P | a fazer |

### Épico C · Quando ninguém trabalha

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PLAT-011 | Na pública: os melhores momentos da última partida, com a data do que se vê. | AR-NARR-022, AR-PUBL-017 | plataforma | historia | de madrugada e no fim de semana a página toca a reprise e diz a data | foto tirada sem sinal | P | a fazer |
| AR-PLAT-012 | Na interna: "ninguém trabalhando agora", a última partida e a campanha. | AR-INTE-013, AR-CAMP-017 | interna | interface | a tela diz o que houve por último e oferece o que assistir | foto da tela | P | a fazer |
| AR-PLAT-013 | A página nunca parece quebrada: todo estado sem dado tem imagem e texto. | AR-HUD-019 | plataforma | interface | os cinco estados sem dado têm foto e nenhum é tela preta | cinco fotos | P | a fazer |
| AR-PLAT-014 | Partida parada por dias: o narrador diz que o time descansa. Nada é simulado para "dar movimento". | AR-NARR-004 | historia | historia | sete dias sem evento não geram nenhum lance de trabalho | teste com uma semana vazia | P | a fazer |

### Épico D · Custos

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PLAT-015 | Mesmo aceite de `AR-BASE-012`: fecham juntos. A conta do mês em três versões: enxuta, sempre no ar para o time, aberta ao mundo. | — | plataforma | plataforma | cada número tem a fonte e a data em que foi lido | commit `238504f`; `docs/chegada/CUSTOS.md` | P | feito |
| AR-PLAT-016 | Confirmar o que ficou "a confirmar": os limites do plano de hospedagem da conta, os planos econômicos do servidor e o preço do domínio. | AR-PLAT-015 | plataforma | plataforma | os três pontos têm resposta com fonte e data, ou seguem marcados | `docs/chegada/CUSTOS.md` atualizado | P | a fazer |
| AR-PLAT-017 | Custo por mil espectadores, medido com a ponte e o cache. | AR-DESE-020 | plataforma | plataforma | o número sai de um teste de carga, não de estimativa | relatório do teste | M | a fazer |
| AR-PLAT-018 | Teto de gasto e alarme, antes de qualquer lançamento. | AR-PLAT-017 | plataforma | dono | o teto está configurado na plataforma e o alarme foi testado | foto da configuração e o ensaio do alarme | P | a fazer |
| AR-PLAT-019 | Rotina: regra permanente, que não vira "feito". O custo de construir: o gasto de tokens de cada equipe anotado no fechamento. | — | direção | plataforma | cada voto de equipe traz o gasto da equipe | os registros de voto | P | a fazer |

### Épico E · Operação

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PLAT-020 | Passo a passo (`docs/arena/OPERACAO.md`): publicar, voltar atrás, fechar o portão, trocar o token da ponte e restaurar a interna. | AR-PUBL-004, AR-INTE-005 | plataforma | plataforma | uma pessoa que nunca fez segue cada passo e chega ao fim | ficha de quem seguiu | M | a fazer |
| AR-PLAT-021 | A versão no ar à vista: a página diz o commit de que foi montada. | AR-PUBL-006 | plataforma | plataforma | o commit mostrado é o do ramo publicado | foto e comparação com o `git log` | P | a fazer |
| AR-PLAT-022 | Gravações antigas seguem tocando quando as regras mudam: a gravação leva a versão das regras. | AR-PART-003 | partida | reprise | uma gravação da versão anterior toca igual depois de uma mudança de regra | teste com duas versões | M | a fazer |
| AR-PLAT-023 | Trocar a hospedagem do site para uma que não cobre tráfego, no lançamento mundial (a versão 3 dos custos). Decisão do dono. | AR-PLAT-017 | plataforma | dono | a decisão está registrada; se sim, a troca foi ensaiada num endereço de teste | registro e ensaio | M | a fazer |
| AR-PLAT-024 | A pública não depende da interna: com a interna desligada, o site segue de pé. | AR-PUBL-017 | plataforma | plataforma | desligar a interna por uma hora não gera erro para quem visita | registro do teste | P | a fazer |

## Riscos

- Ninguém perceber que algo caiu. A interna ficou três horas sem responder e só a medida à mão mostrou.
- Publicar por engano o que não era para sair. O comando de conferência vem antes de todo envio.
- A conta estourar se a página se espalhar. Teto e alarme vêm antes do lançamento.
- Aviso demais virar ruído e o dono parar de olhar.

## O que NÃO fazer

- Não publicar de montagem local.
- Não enviar para um remoto só.
- Não contratar nada sem a decisão do dono.
- Não simular atividade para a página "parecer viva".
- Não guardar endereço de rede inteiro nem texto de evento em registro.

## Diário da fase

- 30/11/2026: site público por Git e custos gravados (`51608b4`, `238504f`).
- 01/12/2026: fase escrita no roadmap.
