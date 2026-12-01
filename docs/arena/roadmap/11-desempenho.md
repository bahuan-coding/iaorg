# Fase 11 · Desempenho (`AR-DESE`)

[← Roadmap](../ROADMAP.md) · Constrói: [`desempenho`](../equipes/desempenho.md) · Júri e régua: no mesmo arquivo · Acervo: [tópico "desempenho"](../ACERVO.md#desempenho)

## Objetivo

A Arena roda bem no aparelho fraco, brilha no aparelho forte e carrega rápido para quem chega. O modo leve é o padrão, sempre. O modo pesado é uma escolha de quem assiste e nunca liga sozinho. Toda afirmação de desempenho vem com a medida.

## O que o dono vê quando a fase fecha

Abre no celular de entrada e a partida cheia roda lisa. Abre no computador de jogo, liga o modo pesado, e vê sombras finas, brilho e mais floresta. Uma tabela mostra, com data e aparelho, os números de cada cena.

## Estado em 01/12/2026

- Orçamento do mapa pedido à equipe do mapa: até 600 chamadas de desenho e 600 mil triângulos no modo leve, com o mapa inteiro na tela.
- Primeira medida do mapa novo, registrada no voto da rodada 1 (Chrome sem tela, renderização por software): modo leve, 158 chamadas e 596 mil triângulos, só 1% abaixo do teto de triângulos; no quadro que refaz a sombra, 252 chamadas e 1,10 milhão de triângulos, acima do teto; modo pesado, 265 e 1,34 milhão; carrega em cerca de 5,5 s. Na rodada 3 (05h20): 237 chamadas e 481 mil triângulos no mapa inteiro, com 20% de folga; 248 quadros por segundo numa placa dedicada e 73 na integrada. Ainda nada em celular de verdade.
- Metas antigas que continuam valendo como alvo (`docs/rpg/COMITE.md`, head 8): primeiro quadro em até 3 s numa conexão 4G e até 2,5 MB baixados até a primeira imagem útil.
- Medida antiga, do site reprovado: 6,2 MB até o primeiro mundo (registrada em `docs/chegada/RETOMAR.md`).
- A pasta `public/assets/kaykit/`, que já está no repositório, soma 7,8 MB: 3,5 MB de personagens, 3,7 MB de animações e o resto de móveis e itens do escritório.
- Nenhum aparelho fraco de referência foi escolhido.

## Épicos e itens

### Épico A · Medir

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-DESE-001 | `scripts/medir-arena.mjs`: abre a Arena sem tela, roda uma cena fixa de 60 s e imprime quadros por segundo (mediana e o pior 1%), chamadas de desenho, triângulos, tempo até o primeiro quadro e bytes baixados. | AR-MAPA-026 | desempenho | desempenho | duas execuções seguidas dão números com menos de 5% de diferença | duas saídas do script | M | a fazer |
| AR-DESE-002 | Quatro cenas de medida fixas: mapa parado; partida cheia (200 tropas, 10 heróis, 3 habilidades); suprema com torre caindo; noite no modo pesado. | AR-DESE-001, AR-PART-006 | desempenho | desempenho | as quatro cenas são reproduzíveis por semente | saída das quatro cenas | M | a fazer |
| AR-DESE-003 | Medidor na tela (`?medidor=1`), para quem testa no aparelho de verdade. | AR-MAPA-030 | desempenho | desempenho | o medidor custa menos de 1% dos quadros | medida com e sem o medidor | P | a fazer |
| AR-DESE-004 | Registro das medidas em `docs/arena/DESEMPENHO.md`: uma linha por data, commit, aparelho e cena. | AR-DESE-002 | desempenho | acervo | toda medida citada num voto está na tabela | leitura da tabela | P | a fazer |

### Épico B · Orçamentos

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-DESE-005 | Orçamento do modo leve com a partida cheia (mapa, elenco e interface juntos): os tetos de chamadas de desenho e de triângulos, decididos com medida. | AR-DESE-002, AR-UNID-015 | desempenho | desempenho | os tetos estão escritos e a cena "partida cheia" fica dentro deles | saída da medida | M | a fazer |
| AR-DESE-006 | Orçamento do modo pesado, próprio, e a garantia de que ele nunca liga sozinho. | AR-DESE-002, AR-MAPA-024 | desempenho | desempenho | sem `?modo=pesado` e sem o botão, nenhum recurso do pesado é carregado | medida de rede e leitura do código | P | a fazer |
| AR-DESE-007 | Peso de rede: até 2,5 MB baixados e até 3 s numa conexão 4G até a primeira imagem útil. | AR-DESE-017 | desempenho | desempenho | os dois números medidos com a rede limitada | saída da medida com a rede limitada | G | a fazer |
| AR-DESE-008 | Orçamento de memória no celular, decidido com medida. | AR-DESE-010 | desempenho | desempenho | dez minutos de partida cheia sem a aba ser recarregada pelo sistema | registro do teste no aparelho **(prova humana)** | M | a fazer |
| AR-DESE-009 | Orçamento de tempo por quadro para cada parte: regras, elenco, interface e som. | AR-DESE-001 | desempenho | desempenho | a soma cabe em 33 ms no aparelho fraco; cada equipe sabe o seu teto | tabela por parte | M | a fazer |

### Épico C · O aparelho fraco

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-DESE-010 | Aparelho fraco de referência: um celular de entrada de verdade, escolhido com o dono, e a emulação equivalente (processador quatro vezes mais lento) como prova mínima. | — | desempenho | desempenho | o aparelho e a configuração da emulação estão escritos em `DESEMPENHO.md` | registro no documento **(prova humana)** | P | a fazer |
| AR-DESE-011 | Trinta quadros por segundo estáveis no aparelho fraco, no modo leve, com a partida cheia. | AR-DESE-005, AR-DESE-010 | desempenho | desempenho | mediana de 30 ou mais e o pior 1% acima de 20 | saída da medida no aparelho **(prova humana)** | G | a fazer |
| AR-DESE-012 | Redução automática dentro do modo leve: se cair abaixo de 24 quadros por 5 s, diminui a densidade de pixels, a vegetação e as partículas. Nunca sobe sozinho para o pesado. | AR-DESE-011 | desempenho + mapa | desempenho | forçar a lentidão aciona a redução em até 6 s; a leitura das rotas se mantém | par de fotos e registro | M | a fazer |
| AR-DESE-013 | Bateria e calor: dez minutos no celular, com o consumo anotado. | AR-DESE-010 | desempenho | desempenho | o consumo está registrado e comparado com um vídeo comum de mesma duração | registro do teste **(prova humana)** | P | a fazer |
| AR-DESE-014 | Matriz de navegadores: os três motores principais no computador e no celular. | AR-DESE-001 | desempenho | desempenho | cada combinação tem uma linha: funciona, funciona com ressalva ou não funciona | tabela da matriz **(prova humana)** | M | a fazer |

### Épico D · O aparelho forte

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-DESE-015 | Modo pesado em 1440p e em 4K, a 60 quadros por segundo, numa placa de vídeo dedicada. | AR-DESE-006 | desempenho | desempenho | os números medidos nas duas resoluções | saída da medida | M | a fazer |
| AR-DESE-016 | Telão ligado o dia inteiro: oito horas sem vazamento de memória. | AR-HUD-013 | desempenho | desempenho | a memória depois de oito horas fica a até 10% da memória depois de uma hora | registro do teste longo | M | a fazer |

### Épico E · Carga e rede

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-DESE-017 | Carga em etapas: a silhueta do mapa, depois o cenário, as unidades, a interface e o som. | AR-MAPA-030 | desempenho + mapa | desempenho | a primeira imagem útil aparece antes de os modelos terminarem de baixar | gravação do carregamento com a rede limitada | G | a fazer |
| AR-DESE-018 | Modelos e atlas: só o usado, comprimido, dentro do teto de 4 MB do pedido do mapa; o total baixado medido. | AR-MAPA-014 | desempenho | desempenho | a lista do que é baixado bate com a lista do que é usado | relatório de rede | M | a fazer |
| AR-DESE-019 | Cache com nomes de arquivo por versão: a segunda visita baixa quase nada. | AR-PUBL-006 | plataforma | desempenho | a segunda visita baixa menos de 300 KB | relatório de rede da segunda visita | P | a fazer |
| AR-DESE-020 | Muitos espectadores: mil pessoas assistindo custam quase o mesmo que uma, com a vitrine por consulta e cache na borda. | AR-PUBL-014 | plataforma | desempenho | teste de carga contra a ponte local: o número de chamadas ao armazenamento não cresce com os espectadores | relatório do teste de carga | M | a fazer |
| AR-DESE-021 | Carga no servidor: 200 conexões de eventos por empresa e 1.000 no total (os limites do contrato da vitrine), de verdade. | AR-DADO-025 | dados | desempenho | com os tetos atingidos, o servidor continua respondendo e recusa o excedente | relatório do teste de carga | M | a fazer |
| AR-DESE-022 | Partida longa: cinco semanas de eventos sem o estado crescer sem limite. | AR-NARR-010 | partida | desempenho | a memória da partida de cinco semanas fica dentro do teto escrito | medida da memória, registrada em `DESEMPENHO.md` | M | a fazer |

### Épico F · Guardas

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-DESE-023 | Guarda de orçamento (`scripts/orcamento-arena.mjs`): falha se passar do teto de chamadas, de triângulos ou de bytes. | AR-DESE-005, AR-DESE-007 | desempenho | testes | um commit de teste que estoura o teto é barrado | saída do guarda com o commit de teste | M | a fazer |
| AR-DESE-024 | Rotina: regra permanente, que não vira "feito". Relatório de antes e depois a cada equipe que fecha. | AR-DESE-004 | desempenho | desempenho | cada voto de equipe traz as quatro cenas medidas antes e depois | os relatórios anexados aos votos | P | a fazer |

## Riscos

- Medir só na máquina de quem constrói. O aparelho fraco de verdade é obrigatório para o voto.
- A floresta e as 200 tropas estourarem juntas. O orçamento é do conjunto, não de cada parte.
- O modo pesado virar o padrão "porque fica mais bonito". O padrão é o leve, sempre.
- A redução automática estragar a leitura das rotas. A foto depois da redução é julgada pelo júri do mapa.
- Peso de rede crescer sem ninguém ver. O guarda de bytes barra.

## O que NÃO fazer

- Não ligar o modo pesado sozinho, nem com detecção de aparelho forte.
- Não afirmar desempenho sem a medida e sem o aparelho.
- Não cortar o que dá leitura (rotas, torres, lados) para ganhar quadros.
- Não acrescentar dependência no navegador para "otimizar".

## Diário da fase

- 01/12/2026: fase escrita no roadmap.
