# Fase 10 · Trilha e som (`AR-SOM`)

[← Roadmap](../ROADMAP.md) · Constrói: [`som`](../equipes/som.md) · Júri e régua: no mesmo arquivo · Acervo: [tópico "som"](../ACERVO.md#som)

## Objetivo

Uma trilha original que acompanha a partida e um som curto para cada lance, de modo que dê para acompanhar o trabalho de ouvido. Tudo gerado por código, sem arquivo de som e sem licença. Começa desligado. Não cansa numa sessão longa.

## O que o dono vê (e ouve) quando a fase fecha

Liga o som com um clique. A música é calma quando o time está calmo, cresce quando as ondas se encontram, muda quando o Guardião surge e explode na queda de uma torre. De olhos fechados, ele reconhece um commit de correção, uma suprema e uma publicação. Depois de uma hora, não quer desligar.

## Estado em 01/12/2026

- Matéria-prima, não gravada: `public/som/motor.js` (410 linhas: síntese em Web Audio, compressor, limitador, teto suave, até 32 vozes no leve e 64 no pesado) e `public/som/teoria.js` (61 linhas). Não existe o arquivo de entrada (`index.js`), então nada toca.
- `scripts/ouvir-mundo.mjs` (o medidor pedido à equipe antiga) nunca foi escrito.
- O pedido antigo previa uma trilha por mundo. Agora há uma trilha: a da Arena.

## Épicos e itens

### Épico A · O motor de áudio

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-SOM-001 | Motor de áudio por síntese em `public/arena/som/`, a partir da matéria-prima: instrumentos, agendador com antecedência, reverberação por código, compressor e limitador. | AR-MAPA-030 | som | som | nenhum arquivo de som no repositório; o motor roda ao vivo e fora do tempo real | `scripts/ouvir-arena.mjs` | G | a fazer |
| AR-SOM-002 | Começa desligado; liga com um clique; pausa com a aba escondida; lembra a escolha. | AR-SOM-001 | som | interface | sem clique, nenhum som; com a aba escondida, uso de CPU do áudio perto de zero | teste e medida | P | a fazer |
| AR-SOM-003 | `scripts/ouvir-arena.mjs`: toca uma sequência fixa de lances sem tela, mede pico, volume médio, amostras cortadas, silêncio e centro do espectro, e grava o WAV quando pedido. | AR-SOM-001 | som | testes | o script sai com erro se o áudio cortar ou ficar mudo | execução do script | M | a fazer |
| AR-SOM-004 | Volume confortável: pico até −3 dBFS e volume médio perto de −20 dBFS, em todos os estados. | AR-SOM-003 | som | som | nenhuma amostra cortada em 10 minutos de partida cheia | tabela de medidas | P | a fazer |

### Épico B · A trilha

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-SOM-005 | O tema da Arena, original: tom, modo, andamento, instrumentos e pelo menos quatro seções. | AR-SOM-001 | som | som | o ouvinte de sessão longa escuta 60 minutos e não aponta cansaço nem laço evidente | ficha do ouvinte e o WAV **(prova humana)** | G | a fazer |
| AR-SOM-006 | Dois lados na música: o nosso tema e o do lado adversário, misturados conforme o lugar da câmera e o estado da partida. | AR-SOM-005 | som | som | levar a câmera de uma base à outra muda o clima sem tranco | gravação com o som **(prova humana)** | M | a fazer |
| AR-SOM-007 | Trilha adaptativa em camadas: calmaria, marcha, confronto, Guardião e vitória. As camadas entram no compasso. | AR-SOM-005, AR-PART-001 | som | som | cinco estados reconhecíveis; nenhuma entrada fora do compasso | cinco WAVs e a medida das entradas | G | a fazer |
| AR-SOM-008 | Dia e noite na música: a instrumentação muda com a hora do mapa. | AR-SOM-007, AR-PART-020 | som | som | meio-dia e meia-noite soam diferentes e são a mesma música | par de WAVs **(prova humana)** | P | a fazer |
| AR-SOM-009 | Mana baixa: a música afina, com menos camadas. | AR-SOM-007, AR-PART-018 | som | som | a mudança se ouve nas quatro faixas de mana | quatro WAVs curtos | P | a fazer |
| AR-SOM-010 | Tema da vitória e tema da trégua. | AR-SOM-005, AR-PART-015, AR-PART-029 | som | som | os dois fins têm músicas que não se confundem | par de WAVs **(prova humana)** | M | a fazer |
| AR-SOM-011 | A trilha da reprise: segue as marcas de corte do roteiro. | AR-SOM-007, AR-NARR-019 | som | reprise | as entradas caem nos cortes; o fecho coincide com o último quadro | gravação da reprise com o som | M | a fazer |

### Épico C · Os efeitos

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-SOM-012 | Um motivo curto por lance, na escala da trilha: os sete tipos de onda, tropas adversárias, abate, habilidade (cresce com a energia e a escala), suprema, invocação, torre com dano, torre caindo, Guardião, mensageiro, fogos, nível, sequência e aplauso. | AR-SOM-001, AR-PART-001 | som | som | todo lance da tabela tem um som ou está marcado como mudo de propósito | lista conferida contra a tabela de lances | G | a fazer |
| AR-SOM-013 | Som com posição: o que está à esquerda da tela soa à esquerda; o que está fora da tela soa baixo. | AR-SOM-012, AR-MAPA-029 | som | som | mover a câmera muda a posição e o volume do mesmo lance | gravação com o som | M | a fazer |
| AR-SOM-014 | Prioridade e teto de vozes: os lances frequentes ficam mudos ou quase; os raros nunca são cortados. | AR-SOM-012 | som | som | numa partida cheia, a queda de torre sempre se ouve inteira | medida numa partida cheia | M | a fazer |
| AR-SOM-015 | A música abaixa quando o narrador anuncia. | AR-SOM-007, AR-NARR-004 | som | som | o abaixamento começa com o anúncio e volta suave | forma de onda do trecho | P | a fazer |

### Épico D · A prova

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-SOM-016 | `docs/arena/SOM.md`: a ficha da trilha e de cada motivo, e a tabela das medidas. | AR-SOM-005, AR-SOM-012 | som | acervo | cada motivo tem nome, lance, notas e a medida | leitura do documento | P | a fazer |
| AR-SOM-017 | Um WAV de 60 s de cada estado, guardado fora do repositório, em `/hd/home/obra/iaorg-apoio/som/`. | AR-SOM-003 | som | som | os arquivos existem e nenhum está no git | `ls` da pasta e `git status` | P | a fazer |
| AR-SOM-018 | Teste de reconhecimento: dez motivos tocados sem imagem. | AR-SOM-012 | som | som | o ouvinte acerta oito de dez depois de cinco minutos de uso | ficha com as respostas **(prova humana)** | P | a fazer |
| AR-SOM-019 | Originalidade: nenhuma melodia, progressão característica ou timbre que seja assinatura de obra existente. O compositor escreve de onde veio cada ideia. | AR-SOM-005 | som | som | o parecer de originalidade está em `SOM.md`, tema por tema | leitura do parecer | P | a fazer |
| AR-SOM-020 | Custo do áudio medido no aparelho fraco. Fecha na vez do desempenho; não segura o voto do som. | AR-SOM-014, AR-DESE-010 | som | desempenho | no modo leve o áudio fica dentro do orçamento de CPU escrito em `AR-DESE-009` | medida no aparelho fraco, registrada em `DESEMPENHO.md` **(prova humana)** | P | a fazer |
| AR-SOM-021 | Ninguém depende do som: tudo o que o som diz, a tela também diz. | AR-SOM-012, AR-HUD-008 | som | acesso | com o som desligado, nenhuma informação se perde | conferência lance a lance | P | a fazer |

## Riscos

- Música que cansa em meia hora. O ouvinte de sessão longa é quem decide.
- Efeitos demais numa partida cheia. A prioridade de vozes e o silêncio dos lances frequentes resolvem.
- Parecer a trilha de um jogo conhecido. O parecer de originalidade é obrigatório.
- Áudio pesado no celular. O orçamento de CPU é medido.
- O navegador não toca sem clique: a conferência tem que ser feita pelo script, fora do tempo real.

## O que NÃO fazer

- Não usar arquivo de som, amostra ou instrumento de terceiros.
- Não citar, imitar ou parafrasear melodia de obra existente.
- Não tocar nada antes do clique.
- Não fazer som para os lances frequentes que canse em um minuto.

## Diário da fase

- 01/12/2026: fase escrita no roadmap.
