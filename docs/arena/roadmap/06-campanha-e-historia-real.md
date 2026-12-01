# Fase 06 · A campanha e a nossa história real (`AR-CAMP`)

[← Roadmap](../ROADMAP.md) · Constrói: [`campanha`](../equipes/campanha.md) · Júri e régua: no mesmo arquivo · Acervo: [tópico "história"](../ACERVO.md#historia)

## Objetivo

Contar a nossa história de verdade como uma campanha: cada objetivo da empresa é uma partida, e as partidas em ordem são os capítulos. Quem está de fora acompanha a epopeia, na língua do jogo, sem nenhum texto estratégico. Quem está dentro sabe o que cada marco significa. Nada é inventado: cada torre que cai aponta para um fato com data.

## O que o dono vê quando a fase fecha

Uma linha do tempo com os capítulos da nossa história. Ele clica no primeiro e assiste, em poucos minutos, à chegada ao projeto: as ondas saindo, a primeira versão pública sendo reprovada, o recomeço pelo mapa. Na versão interna, cada marco tem o nome real. Na pública, só a epopeia.

## Estado em 01/12/2026

- Nada desta fase foi construído.
- A matéria existe: o ramo `feat/mundos-e-estacao-ao-vivo` tem 24 commits desde a `main` (de `6bf31ca` a `4455725`), todos de 30/11/2026, e a história do que foi feito, reprovado e recomeçado está em `docs/chegada/RETOMAR.md` e em `DIRECAO.md`.
- O objetivo da empresa já existe no servidor (`POST /api/goal`) e o progresso já é calculado para a vitrine.

## Épicos e itens

### Épico A · O formato

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-CAMP-001 | O capítulo: um arquivo com título público (na língua do jogo), período, a gravação dos eventos e o resultado (vitória, trégua ou em curso). | AR-PART-001, AR-PART-003 | campanha | campanha | um capítulo de exemplo abre na Arena e toca do começo ao fim | `scripts/test-campanha.mjs` e foto | M | a fazer |
| AR-CAMP-002 | O índice da campanha: os capítulos em ordem, com data, duração e resultado. | AR-CAMP-001 | campanha | campanha | o índice bate com os arquivos; capítulo que falta ou sobra reprova o teste | teste em `scripts/test-campanha.mjs` | P | a fazer |
| AR-CAMP-003 | Duas camadas de texto por capítulo: a pública, sem nada estratégico, e a interna, com o que cada marco significa. | AR-CAMP-001 | campanha | privacidade | a montagem do site público falha se achar um arquivo da camada interna | teste da montagem com um capítulo interno de isca | M | a fazer |
| AR-CAMP-004 | Onde a camada interna vive: nos dados da instância interna, fora do repositório e fora do site público. | AR-CAMP-003 | campanha | privacidade | nenhuma busca no repositório acha texto da camada interna | busca registrada em ficha | P | a fazer |

### Épico B · A nossa história real

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-CAMP-005 | Ferramenta `scripts/capitulos.mjs`: transforma o histórico de commits de um período em gravação de partida, com tipo, tamanho e hora. | AR-PART-045 | campanha | campanha | rodar no ramo gera os 24 commits como eventos, na ordem certa, sem assunto na camada pública | arquivo gerado e contagem | M | a fazer |
| AR-CAMP-006 | Capítulo "A chegada" (30/11/2026): do primeiro commit do ramo (`6bf31ca`) ao fechamento do portão (`d482349`). | AR-CAMP-005 | campanha | campanha | o número de ondas bate com o de commits do período; os marcos estão na ordem dos fatos | gravação e tabela de marcos | M | a fazer |
| AR-CAMP-007 | Capítulo "A Arena": a construção do mapa novo e do jogo, a partir da direção nova (`bb64d58`). Em curso até o dono ver. | AR-CAMP-006 | campanha | campanha | o capítulo se atualiza a cada equipe que fecha; os votos aprovados são os marcos | gravação atualizada e tabela de marcos | M | a fazer |
| AR-CAMP-008 | Capítulo de abertura com o projeto base antes da nossa chegada (histórico público até `ad93baa`). Só entra com o acordo do autor do projeto base. | AR-CAMP-005, AR-BIBL-005 | campanha | campanha | o acordo está registrado; só dados públicos do repositório entram | registro do acordo e gravação | P | a fazer |
| AR-CAMP-009 | Marcos de verdade: tabela "marco → fato → prova" de cada capítulo. O que derruba uma torre é um fato com data (commit, voto aprovado, publicação). | AR-CAMP-006 | campanha | campanha | toda torre caída de um capítulo tem uma linha na tabela, com hash ou data; a tabela com hash fica em `docs/arena/CAMPANHA.md` e na camada interna; a camada pública do capítulo leva só a data do marco | tabela conferida pelo júri, linha a linha | M | a fazer |
| AR-CAMP-010 | Conferência de fatos: cada frase da crônica aponta para um fato conferível. | AR-CAMP-009, AR-CAMP-018 | campanha | campanha | o conferente sorteia dez frases e acha o fato de cada uma em até um minuto | ficha com as dez conferências | P | a fazer |
| AR-CAMP-011 | A reprovação faz parte da história: o capítulo conta que a primeira versão pública foi reprovada e que o trabalho recomeçou pelo mapa. | AR-CAMP-006 | campanha | historia | o momento existe no capítulo, na língua do jogo, sem citar ninguém e sem esconder o fato | trecho da crônica e o corte nos melhores momentos | P | a fazer |

### Épico C · Os objetivos da empresa como partidas

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-CAMP-012 | O objetivo dado pelo dono abre uma partida. O título real aparece só na versão interna. | AR-DADO-033, AR-PART-015 | campanha | privacidade | dar um objetivo cria um capítulo "em curso"; a pública mostra só o título genérico | teste e par de fotos | M | a fazer |
| AR-CAMP-013 | Os marcos do objetivo: o dono divide o objetivo em até 11 marcos, e cada marco é uma torre adversária. | AR-CAMP-012, AR-PART-014 | campanha | campanha | com 1, 5 e 11 marcos as torres caem na ordem que o dono escreveu | teste com os três casos | M | a fazer |
| AR-CAMP-014 | O fim do capítulo: vitória quando o objetivo é cumprido, trégua quando é trocado. Nunca "derrota". | AR-PART-029 | campanha | campanha | os dois fins têm cena e texto próprios | duas gravações curtas | P | a fazer |
| AR-CAMP-015 | As frentes de trabalho do dono viram as três rotas: ele escolhe o agrupamento, na versão interna. Fecha na vez da `interna`; não segura o voto da campanha. | AR-PART-008, AR-INTE-021 | campanha | campanha | a escolha fica guardada e vale para o capítulo inteiro | teste e foto da tela de escolha | P | a fazer |
| AR-CAMP-016 | O capítulo fecha sozinho com um resumo: duração, ondas, torres e o momento mais importante. | AR-CAMP-014, AR-NARR-014 | campanha | campanha | o resumo sai dos dados da gravação, sem número digitado à mão | teste em `scripts/test-campanha.mjs` | P | a fazer |
| AR-CAMP-017 | A tela da campanha: os capítulos em ordem; clicar abre os melhores momentos do capítulo. | AR-CAMP-002, AR-NARR-018, AR-HUD-018 | campanha + interface | interface | do primeiro clique ao primeiro quadro do capítulo em até 3 s | foto da tela e medida | M | a fazer |

### Épico D · A crônica

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-CAMP-018 | A crônica do capítulo: de 10 a 20 linhas, na língua do jogo, feitas do vocabulário do narrador e dos fatos. | AR-NARR-001, AR-CAMP-009 | campanha | historia | um leitor de fora conta a história do capítulo com quatro de cinco fatos certos | ficha com o relato do leitor | M | a fazer |
| AR-CAMP-019 | A crônica interna: cada marco com o significado real, escrito pelo dono ou aprovado por ele. | AR-CAMP-003, AR-CAMP-013 | campanha | privacidade | o texto interno só é lido com sessão; a montagem pública não o contém | teste de acesso | P | a fazer |
| AR-CAMP-020 | "Onde estamos": a entrada diz em uma frase qual é o capítulo atual e quanto falta para o Núcleo. | AR-CAMP-007, AR-NARR-002 | campanha | historia | a frase vem do estado da partida e muda quando uma torre cai | par de fotos antes e depois | P | a fazer |

### Épico E · Acompanhar ao vivo pela internet

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-CAMP-021 | Quem chega no meio entende: um resumo de 20 s com "até aqui" antes do ao vivo. | AR-CAMP-020, AR-NARR-018 | campanha + reprise | reprise | um espectador que nunca viu diz em que ponto a partida está depois do resumo | ficha com a resposta | M | a fazer |
| AR-CAMP-022 | Quando ninguém está trabalhando, a tela mostra os melhores momentos do último capítulo, com a data do que se vê. Nunca um time simulado. | AR-NARR-022 | campanha | historia | sem sinal ao vivo, a página toca o último capítulo e diz a data | foto com a data na tela | P | a fazer |
| AR-CAMP-023 | Aviso de capítulo novo por arquivo de assinatura estático (sem e-mail e sem lista de contatos). | AR-CAMP-002 | campanha | plataforma | fechar um capítulo acrescenta uma entrada ao arquivo; nenhum dado de leitor é guardado | teste em `scripts/test-campanha.mjs` | P | a fazer |
| AR-CAMP-024 | Arquivo permanente: cada capítulo tem um endereço que não muda. Fecha na vez da `plataforma`; não segura o voto da campanha. | AR-CAMP-002, AR-PUBL-020 | campanha | plataforma | o endereço de um capítulo antigo abre depois de três capítulos novos | teste de ligações | P | a fazer |

## Riscos

- Texto estratégico escapar para a camada pública. A montagem pública tem que falhar se achar a camada interna.
- A história virar propaganda. O conferente de fatos reprova frase sem fato.
- Contar a história de outra pessoa sem pedir. O capítulo de abertura depende do acordo do autor do projeto base.
- Capítulo sem graça por falta de eventos. A regra de densidade e a seleção dos melhores momentos resolvem; inventar evento, nunca.

## O que NÃO fazer

- Não inventar marco, torre ou vitória.
- Não pôr nome de cliente, valor, plano ou frase de reunião na camada pública.
- Não comparar pessoas na crônica: a história é do time.
- Não guardar a camada interna no repositório.
- Não esconder o que foi reprovado.

## Diário da fase

- 01/12/2026: fase escrita no roadmap.
