# Voto: `plataforma` (versão pública), rodada `1`

- **Data e hora:** 03/12/2026, 00h55 (conferida com `date`); a primeira entrada caiu às 00h23 na troca de conta e foi retomada às 00h27, do que estava em disco.
- **Quem votou:** quem construiu (pré-voto). Os três papéis da equipe (engenheiro de publicação, engenheiro de carga leve no navegador, engenheiro de operação) e o roteirista, que constrói junto e vota. A mediana fica abaixo de 9,5: a rodada termina aqui.
- **O que foi julgado:** `AR-PUBL-002`, `AR-PUBL-004` a `AR-PUBL-006`, `AR-PUBL-009` a `AR-PUBL-011`, `AR-PUBL-013` a `AR-PUBL-015`, `AR-PUBL-017` e `AR-PUBL-027`, com `AR-PUBL-019` e `AR-PUBL-025` de passagem. Arquivos: `mundos/**`, `server/ponte.js`, `scripts/test-ponte.mjs`, `docs/arena/OPERACAO.md` e `docs/chegada/CUSTOS.md` (pasta de trabalho, 03/12 00h55, em cima do commit `1c1cca6`). O portão (`mundos/portao.json`) não foi tocado: continua `aberto: false`.
- **Régua usada:** `docs/arena/equipes/plataforma.md`, seção "Régua do voto".
- **O que o júri recebeu:** nada ainda (pré-voto). Na pasta de apoio da direção, fora do repositório: `plataforma/r1/` (relatórios em JSON, com data e hora: `ensaio-montagem.json`, `rede.json`, `ensaio-previa.json`, `ensaio-fechar.json`, `publicacoes-reais.json`, `criterios.json`; a gravação pública `gravacao-publica.json`; a prévia montada em `previa/`) e `fotos/plataforma/r1/` (fotos).
- **Modelo e formato do júri:** um agente com os quatro olhos da régua, quando a direção chamar.

**Nada foi publicado.** Nenhum site criado, nenhuma configuração da hospedagem mudada, nenhum envio ao git. A montagem aberta só existiu em pastas de ensaio e na prévia local.

## Item → estado → prova

| Item | Estado proposto | Prova (caminho) e o que se viu |
|---|---|---|
| `AR-PUBL-002` critérios para abrir | pronto para o júri; os critérios estão vermelhos, como devem | `node mundos/ferramentas/criterios.mjs --provas=<r1> --json=<r1>/criterios.json`: onze critérios, cada um com a prova (o estado do item no roadmap, uma conferência que roda na hora ou um relatório desta máquina, recusado quando é mais velho que o código que prova). Sai com 0 só com todos verdes. Resultado em `r1/criterios.json` (00h55): dez vermelhos e um que não se aplica (o ao vivo, desligado). O `rede.json` de 00h48 aparece como velho porque a guarda ganhou uma regra depois; a guarda passa a prévia sem achado, e o relatório é refeito na rodada do júri |
| `AR-PUBL-004` fechar em um commit | pronto nesta máquina; o ensaio num site de teste da hospedagem é decisão do dono | `r1/ensaio-fechar.json`: 8 de 8; do botão à página vazia em 0,52 s, com um repositório de mentira no papel do remoto e um anfitrião local que clona, roda o `ignore` e o `command` do `mundos/netlify.toml` e publica de uma vez. Na hospedagem, `r1/publicacoes-reais.json`: 22 montagens reais de 15,3 a 33,7 s (mediana 19,2 s); o fechamento de 30/11 levou 15,6 s |
| `AR-PUBL-005` prévia protegida | desenhada e ensaiada nesta máquina; o acesso de fora é decisão do dono | `r1/ensaio-previa.json`: 40 de 40. Sem credencial, 11 endereços em GET e HEAD dão 401 com 17 bytes, sem nenhum pedaço da página; tudo com "não indexar" e `Cache-Control: private, no-store`; pela rede da casa, a porta não responde; um endereço com escape quebrado dá 400 e a prévia segue de pé. O desenho de fora está em `docs/arena/OPERACAO.md`, seção 3 |
| `AR-PUBL-006` só o que a página usa | pronto | `r1/rede.json` e a lista de `r1/previa-relatorio.json`: 214 arquivos, 12,56 MB; nada de fora, nenhum erro, nenhum cookie. O que a página não pediu nas sete etapas (primeira visita, celular, endereço da simulação, sem a pasta local, modo pesado, as duas páginas de texto) está explicado nas notas (critério 2) |
| `AR-PUBL-009` sem a página antiga | pronto | `r1/ensaio-montagem.json`, passo 2: portão aberto sem capítulo aprovado termina com erro e não sai `mundo.html` nem `worlds/` |
| `AR-PUBL-010` páginas de texto | rascunho; falta a linha do dono, a leitura do acervo e a página de licenças (vez da biblioteca) | `mundos/pagina/sobre.html` (cinco frases) e `privacidade.html`, com a regra de cada frase em comentário que não vai ao site. A promessa de nada guardado no navegador tem trava: a guarda da montagem recusa código da página com `localStorage`, `sessionStorage`, `indexedDB`, cookie, `caches.open` ou `sendBeacon`; fotos `sobre-390x844.png` e `privacidade-390x844.png` |
| `AR-PUBL-011` cartão de compartilhar | pronto na montagem; a prova "colado numa conversa" só existe com o endereço aberto | `mundos/pagina/cartao.jpg`: 1200×630, recorte de uma foto da Arena já tirada (o rio, a ponte e a cova do meio), sem metadado, sem gente, nome ou marca; `og:image`, `og:title`, `og:description` e `twitter:card` na página montada |
| `AR-PUBL-013` publicador | pronto | `node scripts/test-ponte.mjs`: 66 de 66. A empresa de segredos passa pelo publicador e nada sensível chega; com a ponte parada ou sem ninguém escutando, o passo volta em menos de 3 ms e o servidor responde normal |
| `AR-PUBL-014` ponte no site | pronta no código; não vai ao ar enquanto `mundos/publica.json` tiver `aoVivo: false` | o mesmo teste: token errado (5 formas), corpo acima de 64 KB (declarado e em pedaços), 15 formatos errados, ordem, os últimos 200, 404 depois de 90 s, aplausos com limite, cache curto: mil espectadores por 10 s custam 8 chamadas |
| `AR-PUBL-015` teste sem rede externa | pronto | o próprio teste derruba qualquer pedido fora de `127.0.0.1` |
| `AR-PUBL-017` sem sinal, cai na reprise | pronto no teste; a gravação num navegador espera a fonte ao vivo da Arena (`AR-PUBL-016`) | o teste da ponte, parte 10: a interna para no meio do ao vivo e a página volta para a reprise em 110 s (meta: 120 s); sem sinal, o botão do ao vivo não aparece |
| `AR-PUBL-027` sem simulação | pronto | a lista da montagem não tem `simulador.js`, `unidades.js` nem a fonte simulada; `?fonte=simulada&lab=acoes` cai na reprise com a data (foto `simulada-1600x900.png`) |

## Notas por critério

| Critério | Publicação | Carga leve | Operação | Roteirista | Prova (caminho) e o que se viu |
|---|---|---|---|---|---|
| 1. O portão | 9 | 9 | 9 | 9 | com o portão fechado, a montagem desta pasta sai igual, byte a byte, à do commit `1c1cca6` e à que está no ar (sha256 `e0ae6c2f…` e `331ea909…`; o site, lido às 00h50, devolve os mesmos bytes, e `/sobre` e `/api/ponte/arena` dão 404), e sem função nenhuma. Abrir pede um commit no portão e um capítulo aprovado no git. O botão de fechar foi ensaiado (0,52 s nesta máquina) e as montagens reais levam de 15 a 34 s. Falta o ensaio num site de teste da hospedagem |
| 2. O que a montagem leva | 9 | 9 | 9 | 9 | 214 arquivos; nenhum documento, teste, simulação, página antiga, pasta local ou capítulo interno (a guarda pega 13 iscas plantadas, duas delas código que guarda no navegador ou manda por `sendBeacon`, e a regra da gravação recusa 7 capítulos de isca). Fora o que a hospedagem lê e as licenças, sobram modelos que a página só pede quando a partida chega neles (quartel e campo de tiro, a caneca e o livro, o esqueleto mago) |
| 3. A primeira visita | 7,5 | 7 | 7,5 | 7 | sem nenhum clique, a reprise começa, com o selo "REPRISE · 30/11 a 01/12/2026" e a linha que explica a primeira ação. A primeira imagem leva de 10 s (00h41) a 40 s (00h50, com a máquina em carga 64) por software, sem placa de vídeo. Ninguém de fora assistiu os dez primeiros segundos (`AR-PUBL-021`) |
| 4. A ponte | 9 | 9 | 9 | 9 | o teste da ponte, 66 de 66. A borda da hospedagem foi simulada pelos cabeçalhos que ela documenta; não foi medida no ar |
| 5. Sem sinal | 9 | 9 | 9 | 9 | a pública toca a gravação que vai dentro dela e não depende da interna; com o ao vivo desligado, nem procura sinal. A volta do ao vivo para a reprise só foi provada no teste (110 s) |
| 6. Publicação por Git | 9 | 9 | 9 | 9 | um commit publica: o `mundos/netlify.toml` roda só `node build.mjs`, que instala o que precisa quando o portão está aberto. Os dois remotos no mesmo commit dependem de quem envia; o botão de fechar envia a todos os remotos do ramo |
| 7. Vigia | — | — | — | — | não foi pedida nesta entrada: `scripts/vigia-arena.mjs` não existe. Os critérios e o teste da ponte não substituem o aviso |
| 8. Custo | 7,5 | 7,5 | 7,5 | 7,5 | `docs/chegada/CUSTOS.md`: as três versões com fonte e data; o plano da hospedagem confirmado; mil primeiras visitas dão 9,7 GB (1% do mês); no ao vivo, o teto de 3000 envios por dia está no código e testado. O alarme da conta não foi ligado nem testado (decisão do dono) |
| 9. Segurança da página | 9,5 | 9,5 | 9,5 | 9,5 | política de conteúdo `default-src 'none'`, com o mapa de importação por resumo; na prova de rede, nenhum pedido de fora, nenhum cookie, nada guardado no navegador e nenhuma recusa da política no console; a guarda recusa código da página que guarde no navegador. Os cabeçalhos da hospedagem foram servidos pelo servidor local, não pela hospedagem |
| 10. Passo a passo | 8 | 8 | 8 | 8 | `docs/arena/OPERACAO.md`: fechar (botão, à mão e plano B), abrir, prévia, ao vivo, teto, voltar atrás e restaurar a interna. Ninguém que não escreveu seguiu o documento |
| 11. Prévia privada | 8 | 8 | 8 | 8 | nesta máquina, a prévia inteira atrás de usuário e senha, só em `127.0.0.1`, 40 de 40. O dono ainda não consegue ver no celular: o acesso de fora espera a decisão dele |
| 12. Roteiro | 7 | 7 | 7 | 6,5 | a primeira tela mostra o nosso trabalho (a ordem do dono, com a força e nunca o texto) e só papéis, sem nome, rosto ou texto de pedido. Mas não diz quem somos: o nome da empresa na pública espera o dono (`AR-PRIV-001`) |

## Nota de cada olho

Média dos critérios julgados, arredondada para baixo em meio ponto; com algum critério abaixo de 9, a nota é a do menor. O critério 7 (vigia) não entra porque não foi pedido nesta entrada; com ele, a nota de todos seria a mais baixa possível, porque a vigia não existe.

| Olho | Papel | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|---|
| 1 | engenheiro de publicação | 7 | a montagem fechada igual, byte a byte, à que está no ar | a página não diz quem somos |
| 2 | engenheiro de carga leve | 7 | nada de fora, nenhum cookie e a lista da montagem conferida contra a rede | primeira visita de 9,7 MB, contra a meta de 2,5 MB (`AR-DESE-007`) |
| 3 | engenheiro de operação | 7,5 | o botão de fechar ensaiado com a hospedagem e o visitante simulados | o alarme de gasto não existe e a vigia não existe |
| 4 | roteirista | 6,5 | a primeira ação se explica numa linha, com o papel e sem o texto | o nome da empresa e a linha "quem somos" não estão na primeira tela |

## Resultado

- **Mediana:** 7 (pré-voto).
- **Menor voto:** 6,5.
- **Reprovado no pré-voto:** a rodada termina aqui; o júri é chamado quando a direção decidir.

## As três correções que mais sobem a nota

1. **Quem somos, antes do jogo** (critérios 3 e 12): com a decisão do dono sobre o nome na pública (`AR-PRIV-001`), a linha dele entra na primeira tela e no "o que é isto"; depois, um espectador que nunca viu assiste os dez primeiros segundos (`AR-PUBL-021`).
2. **A prévia no celular do dono** (critério 11): com o sim dele à opção A de `OPERACAO.md`, seção 3, o túnel com login na frente; o teste de acesso roda no endereço de verdade.
3. **O gasto vigiado** (critérios 7 e 8): `scripts/vigia-arena.mjs` e o alarme da conta ligado e testado, com o dono.

## Votos cruzados

| Júri chamado | Itens | Resultado | Onde está o voto |
|---|---|---|---|
| desempenho | `AR-PUBL-006`, `AR-PUBL-022` | não chamado | — |
| interface | `AR-PUBL-011`, `AR-PUBL-017` | não chamado | — |
| historia | `AR-PUBL-021` | não chamado | — |
| testes | `AR-PUBL-015` | não chamado | — |
| acervo | `AR-PUBL-010` | não chamado | — |

## Para o dono conferir (prova humana)

| Item | O que falta ver ou testar | A prova de máquina que ficou no lugar |
|---|---|---|
| `AR-PUBL-005` | a prévia no celular dele, pelo endereço protegido | o teste de acesso nesta máquina, 40 de 40 |
| `AR-PUBL-011` | o endereço colado numa conversa mostra a foto e o título | as marcas `og:` da página montada e o cartão de 1200×630 |
| `AR-PUBL-010` | as cinco frases do "o que é isto" e o texto de privacidade | a regra de cada frase, em comentário no arquivo |

## Para o roadmap

- Itens que podem passar a "feito" depois do júri: `AR-PUBL-006`, `AR-PUBL-009`, `AR-PUBL-013`, `AR-PUBL-014`, `AR-PUBL-015`, `AR-PUBL-027`.
- Itens que seguem "em obra": `AR-PUBL-002` (a lista está pronta; abrir espera os critérios), `AR-PUBL-004` (falta a decisão sobre o site de teste), `AR-PUBL-005` (falta o acesso de fora), `AR-PUBL-010`, `AR-PUBL-011`, `AR-PUBL-017`.
- Pedidos a outras equipes: na resposta desta entrada.
- Gasto da equipe nesta rodada: uma entrada, sem júri.

## Depois da auditoria

A auditoria independente (`docs/arena/votos/publica-auditoria-rodada-1.md`) deu nota 5. Cada achado grave e médio foi consertado com uma prova que falhava antes e passa agora; as baixas também. As provas ficam fora do repositório, na pasta de apoio da direção (`plataforma/r2/`). Nada foi publicado, nenhuma configuração da hospedagem mudou e o portão continua fechado.

| Achado | Conserto | Prova (antes → depois) |
|---|---|---|
| A1. O portão só valia na produção feita pelo Git | `mundos/build.mjs` lê `CONTEXT` antes do portão: fora da produção, sai a página vazia e nenhuma função, com o portão aberto ou não. Os três ajustes da hospedagem ficam com a direção; o critério 12 (`criterios.mjs`) lê essas chaves pela API de leitura (`mundos/ferramentas/ler-hospedagem.mjs`) e fica vermelho enquanto uma estiver aberta. `OPERACAO.md`, seção 0, diz o que vale de fato | antes: nenhuma leitura de `CONTEXT`. Depois: `14-ensaio-montagem-real.txt`, portão aberto numa cópia, na hospedagem: prévia de PR, rascunho de ramo, "dev", contexto vazio e ausente saem com a página vazia e nenhuma função; `hospedagem.json` e `19-criterios.txt`: critério 12 vermelho (prévias de PR ligadas, produção fora do Git liberada, nenhuma senha) |
| A2. A montagem publicava os comentários (189 KB) | todo módulo e folha de estilo fora do `vendor` sai sem comentário (a ponte também); a guarda recusa módulo, folha de estilo ou página com comentário; a sintaxe de cada módulo limpo é conferida | `13-ensaio-montagem-simulado.txt`: 0 bytes de comentário na montagem aberta; a guarda acha as iscas de comentário em `.js`, `.css` e `.html` |
| A3. Fechar não tirava do ar o que já foi publicado | `OPERACAO.md`, seção 1: passo depois de fechar (listar e apagar as publicações antigas); `ler-hospedagem.mjs` lista as que ainda respondem com conteúdo; o critério 12 exige a lista vazia | `hospedagem.json`: as duas publicações de 01/12 (UTC) ainda servem a versão reprovada (o mesmo da auditoria). Apagar é da direção |
| A4. Nome em valor de código passava | a camada pública regrava cada valor por lista (projeto e frente em rotas ou p1, p2…; equipe por ofício e número, ou outras-x1; agente só verdadeiro ou falso; modelo e bateria de listas fechadas; histórico por tipo de commit); a guarda procura, nesta máquina, os nomes reais da pasta local em cada arquivo (sem imprimir nenhum); os critérios exigem essa conferência | `13-ensaio-montagem-simulado.txt`: 12 iscas no lugar do capítulo, cinco delas nome em valor de código, todas recusadas; 46 nomes reais procurados; a isca com um nome real plantado numa montagem pronta é achada |
| A5. A ponte aceitava texto fora do catálogo | a ponte só aceita texto de catálogo, letra por letra: o nome é a classe, o arquétipo é o do catálogo (com patente), o rótulo é o fixo do tipo, o mundo é da lista, o título do objetivo é vazio ou de uma lista aprovada (vazia até `AR-PRIV-001`). O publicador manda o título vazio. O teste confere que o catálogo da ponte é igual ao das páginas e do servidor | antes: `ataque-ponte.txt`, 8 de 8 aceitos. Depois: `11-ataque-ponte-depois.txt`, 0 de 8; `10-test-ponte.txt`, 80 de 80, com 11 formatos novos recusados |
| A6. Critérios verdes sem prova | "feito" no roadmap só conta com o arquivo que a prova cita (o voto geral lido: sete medianas de 9,5 ou mais e nenhuma nota abaixo de 9; o relatório de dedução sem destino "aberto"); cada relatório grava o sha256 do código que mediu (`resumo-do-codigo.mjs`), e vale só com o resumo de hoje; data no futuro não vale; relatório com simulação não vale; o commit de abrir grava o sha256 do capítulo e o `build.mjs` recusa outro; o critério 8 exige que o capítulo seja a gravação vista na prévia | antes: `criterios-sem-prova.txt`, quatro critérios verdes pela palavra e o relatório de 2099 aceito. Depois: `16-criterios-sem-prova-depois.txt`, a mesma troca na cópia: os quatro vermelhos, o relatório de 2099 recusado, o sem resumo recusado; `17-criterios-codigo-mudou.txt`: o código muda e a hora do arquivo volta para trás, e o relatório perde a validade |
| A7. O botão podia fechar o ramo errado e levava 10 min | o ramo e o endereço do site vêm de `mundos/publica.json`; `--ramo` com outro é recusado; só recebe o fechamento o remoto cuja ponta é o site; a conferência monta, numa pasta temporária, os arquivos da ponta do remoto; espera no máximo 2 min e mostra o plano B na tela; o plano A do documento não pede mais ramo nem remoto | antes: `ramo-errado-mock/`, o commit foi para o ramo da cópia. Depois: `12-ensaio-fechar.txt`, 10 de 10: com a cópia noutro ramo, o botão fechou o ramo do site e não tocou no outro; `--ramo` errado saiu com 2 e nada enviado; do botão à página vazia em 0,9 s |
| A8. Uma loja só para todo o site, e leitura sem conferir | o nome da loja leva o contexto da montagem; só a cópia de produção liga a ponte; a leitura passa o retrato e cada evento guardado pela regra de hoje e devolve uma cópia campo a campo | `10-test-ponte.txt`: a cópia da montagem responde 401 na produção e 404 na prévia de PR e no rascunho; um retrato guardado com nome de gente sai 404, sem o nome; o evento fora da regra some da leitura |
| A9. A pasta do elenco entrava inteira | o `import()` por modelo leva só os nomes da lista que o módulo declara (`PECAS`, em `listasPorModelo`); arquivo da pasta que a página não usa e que o `fora` não explica para a montagem | `13-ensaio-montagem-simulado.txt`: um arquivo novo na pasta do elenco faz a montagem falhar com o nome dele |
| A10. O custo podia ser puxado de fora | `desde` só como inteiro sem zero à esquerda (400 sem ler a loja), consulta com outra chave recusada, e o limite do aplauso antes de qualquer leitura da loja | `10-test-ponte.txt`: dez formas de `desde` dão 400 sem nenhuma leitura; o aplauso recusado não lê a loja |
| B1. `netlify.toml` conferido só no `[functions]` | o `build.mjs` confere o arquivo inteiro por lista (`[build]`, `[functions]`, `[[headers]]`; `publish = "dist"`) e recusa a pasta de funções de borda | `13-ensaio-montagem-simulado.txt`: redirecionamento, comando de prévia, outra pasta publicada e plugin fazem a montagem falhar, com o portão fechado |
| B2. Prévia sem senha e sem conferir o `Host` | `servir.mjs`: senha obrigatória para montagem que não é a página vazia, arquivo de senha novo (recusa o que existe), `Host` só da própria máquina ou do túnel (`--host`), `private, no-store` em toda resposta; `rede.mjs` passa a usar a prévia protegida | `15-ensaio-previa.txt`: 43 de 43, com as três conferências novas |
| B3. O túnel ligava a Arena a um domínio do dono | `OPERACAO.md`, seção 3: o endereço do próprio túnel, sem marca, ou um domínio neutro, até `AR-PRIV-001` | leitura do documento |
| B4. Os ensaios escreviam em `mundos/dist` | os ensaios rodam numa cópia de ensaio, numa pasta temporária; os critérios e o botão montam em pastas temporárias; o `build.mjs` aceita `--saida` e `--funcoes` só fora do repositório | `14-ensaio-montagem-real.txt`: "o repositório de verdade não foi tocado" |
| B5. Miudezas | o teste da ponte barra também `net`, `tls`, `http` e `https`, e prova a barreira; `docs/chegada/CUSTOS.md`: o trecho trocado da antiga linha 42 não tem mais nenhuma sequência de três palavras no arquivo, nem o nome | `10-test-ponte.txt`; a conta das sequências foi feita na hora, sem imprimir o trecho |

O que não foi feito, e por quê:

- **Ajustes na hospedagem** (A1, A3): desligar as prévias de PR, bloquear a produção fora do Git, senha no que não é produção e apagar as duas publicações antigas. Este pedido proíbe mudar a hospedagem, e apagar não tem volta: é da direção. O critério 12 segura o portão até lá.
- **Limite de taxa da hospedagem nas rotas da ponte e o alarme de gasto** (A10): o plano não foi conferido para o limite de taxa, e a ponte nem é publicada enquanto o ao vivo está desligado. Entram antes de ligar o ao vivo (`OPERACAO.md`, seção 4, passo 7).
- **O histórico do git** (A2, B5): os comentários e a linha antiga de `CUSTOS.md` continuam nos commits públicos. Reescrever o histórico é da direção.
- **A montagem aberta de hoje falha**, e isso é a guarda funcionando: `public/arena/som/index.js` (da equipe do elenco) guarda a escolha do som no navegador, e a página de privacidade promete que nada fica guardado. Com o conserto simulado só na cópia de ensaio (`--como-se-o-elenco-consertou`), os 18 passos passam; sem ele, 9 de 13, e os quatro que falham são esse mesmo motivo. Os critérios recusam relatório com simulação.
- **O ensaio do botão num site de teste da hospedagem** (`AR-PUBL-004`) continua dependendo do dono (é um site novo).
- **A auditoria independente deste conserto** ainda não foi feita: esta entrada não tinha como chamar outro agente. A direção chama antes de fechar.

### Nota nova

| Frente da auditoria | Antes | Agora | O que segura a nota |
|---|---|---|---|
| 1. Portão fechado publicando além da página vazia | 5 | 7 | o código fecha prévia e rascunho, e o `netlify.toml` é conferido inteiro; mas quem tem a conta ainda publica qualquer pasta em produção pela linha de comando, e o endereço da prévia de PR sai no PR público |
| 2. Portão aberto levando o que não devia | 5 | 8,5 | nenhum comentário, nomes reais procurados, valores por lista, pasta do elenco por nome; ainda não há prova de que uma fala do dono em texto de código seja barrada (só nomes) |
| 3. A ponte | 6,5 | 8,5 | catálogo letra por letra, loja por contexto, leitura reconferida, custo sem atalho; o limite de taxa da hospedagem e o alarme não existem |
| 4. Fechar em emergência | 6 | 7,5 | ramo fixo, conferência na ponta do remoto, 2 min e o plano B na tela; mas as duas publicações antigas seguem no ar e o ensaio num site de teste não houve |
| 5. Prévia: buscador e credencial | 6 | 7,5 | a prévia local fechada (43 de 43); na hospedagem, nada fora da produção tem senha |
| 6. Critérios verdes sem prova | 4 | 8 | artefato, resumo do código e data conferidos; o arquivo citado por item ainda vale por existir (só o voto geral e a dedução são lidos por dentro) |

Pela regra da auditoria (média das seis, arredondada para baixo em meio ponto): (7 + 8,5 + 8,5 + 7,5 + 7,5 + 8) / 6 = 7,8, ou seja, **7,5**. Pela regra deste pré-voto (com alguma frente abaixo de 9, vale a menor): **7**. **A nota nova é 7**: reprovado de novo, agora por coisas que dependem da hospedagem, do dono e do elenco, e não mais do código desta equipe.
