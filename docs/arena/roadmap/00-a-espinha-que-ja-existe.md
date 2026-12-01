# Fase 00 · A espinha que já existe (`AR-BASE`)

[← Roadmap](../ROADMAP.md) · Constrói: direção de jogo · Acervo: [tópicos "dados", "interna", "pública" e "o que foi reprovado"](../ACERVO.md)

## Objetivo

Dizer com precisão o que está feito e continua valendo, o que ficou pela metade e que destino tem, e o que morreu com a direção nova. Esta fase não constrói nada novo. Ela fecha quando a pasta de trabalho está limpa e cada arquivo tem dono.

## O que o dono vê quando a fase fecha

Nada na tela. Vê um `git status` limpo e esta página: uma lista curta do que existe de verdade, cada linha com a prova.

## Estado em 01/12/2026 (conferido entre 00h48 e 01h06)

- Ramo `feat/mundos-e-estacao-ao-vivo`, 24 commits à frente da `main` e nenhum atrás. Os dois remotos (`origin` e o fork) estão no commit `4455725`.
- Testes rodados na pasta de trabalho: `station` passa; os sete antigos (`access`, `customer`, `routines`, `whatsapp-ads`, `social-images`, `economy`, `workbench`) passam; `vitrine` falha em 2 conferências e `rpg` falha em 7, por causa dos arquivos pela metade.
- Site público: responde 200 com a página vazia "Em obras" (252 bytes). Portão fechado.
- Versão interna: os três contêineres estão de pé, mas o aplicativo não responde (ver `AR-INTE-001`).
- A equipe do mapa está escrevendo `public/arena/` agora.

## Épicos e itens

### Épico A · O que está feito e continua valendo

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-BASE-001 | Motor de mundos trocáveis e kit visual (`public/office.js`, `public/worlds/kit.js`). Fica como está. | — | direção | — | `/mundo.html` abre os mundos sem erro no console | commits `6bf31ca`, `a938b0f`; porta 4173 responde 200 | G | feito |
| AR-BASE-002 | Classe pelo tipo de commit (`public/arquetipos.js`): sete classes e o aprendiz. É a classe do herói. | — | direção | — | regra pública, sem ranking, usada pela estação e pela vitrine | commit `6bf31ca`; `test-station` passa | M | feito |
| AR-BASE-003 | Estação ao vivo: API, estado por pessoa, três níveis de privacidade, sete hooks no plugin 0.2.0 e a skill `/iaorg:estacao`. | — | direção | — | cada evento do Claude Code vira um evento mínimo; nada de texto sai | commits `91b44ad`, `b4c43c5`; `scripts/test-station.mjs` passa em 01/12 | G | feito |
| AR-BASE-004 | Vitrine pública: retrato saneado por lista do que pode, eventos em tempo real, limites contra abuso. | — | direção | — | empresa de teste cheia de segredos: nenhum aparece | commits `bf98536`, `b4c43c5`; o teste passava no commit e volta a passar com `AR-DADO-004` | G | feito |
| AR-BASE-005 | Ganchos do servidor: `snapshotHooks`, `hub.taps` e o aviso `estacao`. | — | direção | — | estação, vitrine e regras ouvem o trabalho sem mexer no motor do servidor | commit `0c096f8` | M | feito |
| AR-BASE-006 | Fonte da vitrine no navegador com dois transportes, direto e consulta (`public/vitrine-fonte.js`). | AR-BASE-004 | direção | — | a mesma página lê do servidor ou de uma ponte, no mesmo formato | commit `ab7a523` | P | feito |
| AR-BASE-007 | Câmera de fotos sem tela (`scripts/foto-mundo.mjs`) e servidor de desenvolvimento (`scripts/mundo-dev.mjs`). | — | direção | — | fotografa e imprime erros do console e medidas da cena | commits `6bf31ca`, `a938b0f`, `ab7a523`, `51608b4` | M | feito |
| AR-BASE-008 | Portão do site público: `mundos/portao.json` com `aberto: false` publica só uma página vazia. | — | direção | — | o endereço público responde 200 com a página "Em obras" e mais nada | commit `d482349`; conferido em 01/12 (252 bytes) | P | feito |
| AR-BASE-009 | Site público publicado por Git (segundo site Netlify, pasta base `mundos/`, a partir do fork). | — | direção | — | um commit que muda o site publica sozinho; commit só de documento não gasta build | commits `51608b4`, `238504f` | M | feito |
| AR-BASE-010 | Três pacotes de modelos CC0 baixados fora do repositório, com licença conferida. | — | direção | — | cada pacote tem `LICENSE.txt`; só o que o mapa usar entra no repositório | commit `4455725`; pasta `/hd/home/obra/iaorg-apoio/kaykit/` | P | feito |
| AR-BASE-011 | Simulador da estação com commits de verdade e demonstração ao vivo sem login. | AR-BASE-003 | direção | — | dez eventos aceitos (204) e três pessoas ao vivo pela API | commits `91b44ad`, `a33e973`; registro em `docs/chegada/RETOMAR.md` | M | feito |
| AR-BASE-012 | Estimativa de custo mensal em três versões. | — | direção | — | preços lidos nas páginas oficiais em 30/11/2026, com o que falta confirmar | commit `238504f`; `docs/chegada/CUSTOS.md` | P | feito |

### Épico B · O que ficou pela metade na pasta de trabalho

Estes arquivos foram escritos por equipes paradas no meio. Nenhum foi gravado no git. Cada um vira matéria-prima de uma equipe nova; o trabalho de terminar está no item indicado.

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-BASE-013 | `server/station.js`, `server/vitrine.js`, `plugins/iaorg/hooks/estacao.mjs` e `public/assinatura.js`: assinatura do pedido, gesto, subagentes em paralelo, aplauso, limite do diário. Matéria-prima de `AR-DADO-004`. | AR-DADO-004, AR-DADO-005 | dados | privacidade | os três testes da estação passam e nada novo vaza | `test-station`, `test-vitrine`, `test-assinatura` | M | a fazer |
| AR-BASE-014 | `public/rpg.js`, `server/rpg.js` e `scripts/test-rpg.mjs`: experiência e nível. Matéria-prima de `AR-PART-037`. | AR-PART-037 | partida | partida | o teste passa inteiro (hoje falha em 7 verificações) | `scripts/test-rpg.mjs` | M | a fazer |
| AR-BASE-015 | `public/som/motor.js` e `public/som/teoria.js`: motor de áudio por síntese. Matéria-prima de `AR-SOM-001`. | AR-SOM-001 | som | som | o que servir migra para `public/arena/som/`; o resto sai | medidas de `scripts/ouvir-arena.mjs` | P | a fazer |
| AR-BASE-016 | `public/narrativa/index.js`: importa oito arquivos de voz que não existem, por isso não carrega. Matéria-prima de `AR-NARR-008`. | AR-NARR-008 | historia | historia | as funções de nome, classe e concordância migram testadas | `scripts/test-narrador.mjs` | P | a fazer |
| AR-BASE-017 | `public/worlds/kit.js`, `ilhas-de-artilharia.js` e `posto-orbital.js` com mudanças de equipes canceladas. Guardar o remendo fora do repositório e voltar os três ao último commit. | — | direção | — | `git status` não lista mais os três; o remendo existe na pasta de apoio | arquivo `.patch` em `/hd/home/obra/iaorg-apoio/` e `git status` | P | a fazer |
| AR-BASE-018 | `docker-compose.interna.yml` e `scripts/interna.sh`: a instância interna subiu com eles. Matéria-prima de `AR-INTE-001` a `AR-INTE-006`. | AR-INTE-007 | interna | interna | a instância responde e fica saudável | `git log` dos dois arquivos | M | a fazer |

### Épico C · O que morreu com a direção nova

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-BASE-019 | A fila antiga de dez equipes (`docs/rpg/equipes/`). As ideias viram matéria-prima; os pedidos não são mais disparados. | — | direção | — | nenhum pedido antigo é disparado | `docs/chegada/RETOMAR.md`, seção da direção nova | P | cancelado |
| AR-BASE-020 | O escritório como palco e os outros seis mundos como produto. Ficam no repositório como estão, sem trabalho novo. | — | direção | — | nenhum item novo aponta para `public/worlds/` nem para `public/office.js` | `DIRECAO.md`, seção "Motor" | G | cancelado |
| AR-BASE-021 | O mundo Biblioteca Arcana, que nunca foi escrito. | — | direção | — | o arquivo do mundo não existe e ninguém o escreve | `ls public/worlds/` | M | cancelado |
| AR-BASE-022 | Segunda rodada de direção de arte nos seis mundos. | — | direção | — | não é disparada | `DIRECAO.md` | M | cancelado |
| AR-BASE-023 | O comitê de dez heads de `docs/rpg/COMITE.md`. Substituído pelos sete heads com equipe de quatro; a escala de 0 a 10 continua valendo. | — | direção | — | os votos novos seguem `equipes/LEIA.md` | `DIRECAO.md`, seção "As equipes e o voto" | P | cancelado |
| AR-BASE-024 | Publicar uma primeira versão para cumprir prazo. | — | direção | — | nada vai a público antes de o dono ver e aprovar | `mundos/portao.json` | P | cancelado |
| AR-BASE-025 | O rascunho antigo do convite ao autor do projeto base. Cancelado: a conversa nova é `AR-BIBL-005`. | — | dono | — | nenhuma mensagem é enviada sem aprovação | registro em `docs/chegada/RETOMAR.md` | P | cancelado |

### Épico D · Limpeza e base para as equipes

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-BASE-026 | Tirar do registro dos mundos a linha da Biblioteca Arcana, que aponta para um arquivo que não existe. | — | direção | — | o seletor de `/mundo.html` não oferece mundo que não carrega | foto do seletor; `node --check public/worlds/index.js` | P | a fazer |
| AR-BASE-027 | Servidores de desenvolvimento no ar: porta 4173 (pasta de trabalho) e 4174 (motor antigo parado). | — | direção | — | as duas portas respondem 200; `/arena.html` abre na 4173 | conferido em 01/12 com `curl` | P | feito |
| AR-BASE-028 | Pasta de apoio fora do repositório, com as fotos de trabalho por equipe. | — | direção | — | `/hd/home/obra/iaorg-apoio/fotos/<equipe>/` existe e nenhuma foto grande entra no git | `ls` da pasta | P | feito |
| AR-BASE-029 | Pastas do roadmap vivo: `docs/arena/votos/`, `docs/arena/observacoes/` e `docs/arena/fotos/`. | — | direção | — | as três existem e o primeiro voto usa o modelo | `ls docs/arena/` | P | em obra |
| AR-BASE-030 | Pasta de trabalho limpa: todo arquivo novo ou modificado tem item e dono neste roadmap. | AR-BASE-013, AR-BASE-014, AR-BASE-015, AR-BASE-016, AR-BASE-017, AR-BASE-018 | direção | — | `git status -s` lista só arquivos de itens em obra | saída do `git status -s` colada no diário da fase | P | a fazer |
| AR-BASE-031 | Entrar com a conta no Claude Code de linha de comando desta máquina, para a prova real da estação. Só o dono faz. | — | dono | — | `claude auth status` diz `loggedIn: true` | saída do comando (em 01/12 dizia `false`) | P | a fazer |

## Riscos

- Um arquivo pela metade ser gravado por engano junto com outro commit. Por isso cada gravação usa `git add` só dos arquivos da etapa.
- Retomar um pedido antigo sem reler a direção nova. Os pedidos de `docs/rpg/equipes/` estão cancelados.
- Perder as mudanças das equipes canceladas ao limpar. Por isso o remendo é guardado antes (`AR-BASE-017`).

## O que NÃO fazer

- Não dar trabalho novo ao escritório nem aos seis mundos antigos.
- Não gravar arquivo pela metade "para não perder": o que está no disco já está guardado.
- Não reabrir o portão para "ver como fica". Só o dono abre.

## Diário da fase

- 01/12/2026: fase escrita, com o estado conferido no repositório.
