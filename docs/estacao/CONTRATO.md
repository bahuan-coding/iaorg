# Contrato da estação ao vivo e da vitrine pública

Duas coisas novas. A estação começa desligada e só liga pela máquina da própria pessoa, no nível que ela escolhe (seção 1). A vitrine mostra só o que está numa lista fixa (seção 3).

- **Estação ao vivo:** quem trabalha com o Claude Code pode ligar a própria estação. A partir daí o personagem dela trabalha no escritório no mesmo ritmo que ela: lê, escreve, roda testes, faz commit.
- **Vitrine pública:** uma página sem login (`/v/<slug>`), servida pelo próprio IAORG da empresa, que mostra a empresa trabalhando. De cada pessoa e agente de IA: a classe, o estado e o tipo de cada evento. Da empresa: o progresso do objetivo. De cada pedido ao Claude: a energia, a escala, a intenção e a rajada. Os únicos textos livres são o endereço (`slug`) e o nome da empresa, o título do objetivo escrito pelo administrador e, se a empresa escolher, o primeiro nome de cada agente de IA e de cada pessoa que aceitar aparecer com ele. Nunca o nível de cada um, o total de aplausos, nome de tarefa, de arquivo ou de repositório. Quem não quer aparecer pode sair dela (seção 2). A lista completa está na seção 3.
- **A vitrine na internet:** passa pela ponte (`server/ponte.js`), que corta mais. Lá também não saem o nome da empresa, o primeiro nome nem o título do objetivo; o `slug` vai junto, como endereço (seção 3).

## 1. O que sai da máquina de quem liga a estação

O plugin do Claude Code (`plugins/iaorg/hooks/`) transforma cada evento do Claude Code num evento mínimo e manda para o IAORG. Há três níveis, escolhidos pela pessoa:

| Nível | O que envia |
|---|---|
| `presenca` | que a estação está ligada, se está ativa ou parada, e o gesto pedido pela skill |
| `atividade` (padrão) | o **tipo** de atividade (lendo, escrevendo, testando…), se o teste passou e o gesto; no commit, o tipo, o tamanho, quantos arquivos e quantas linhas entraram e saíram; no pedido, a assinatura (abaixo); no subagente, o paralelo (abaixo); ao abrir a sessão, uma vez por dia por repositório, a contagem dos commits da pessoa por tipo nos últimos 90 dias |
| `detalhe` | o anterior, mais o foco do pedido (abaixo) e o nome do repositório, sem a pasta. Vai só para o IAORG da empresa, nunca para a vitrine |

A **assinatura do pedido** é calculada na máquina, sobre os primeiros 20 mil caracteres do pedido. O texto não sai: saem só números e opções de listas fixas.

- `energia`: de 0 a 1, pelas maiúsculas, pelas exclamações, por palavras de intensidade (como "urgente" e "agora") e pelo tamanho do pedido.
- `escala`: `pequena`, `media` ou `epica`, pelo tamanho do pedido e por palavras como "ajuste" e "inteiro".
- `intencao`: uma de nove (`criar`, `consertar`, `melhorar`, `explorar`, `planejar`, `revisar`, `ensinar`, `lancar`, `conversar`), por palavras de uma lista fixa (como "corrige", "cria", "bug" e "plano"). A palavra que abre a frase vale o dobro; sem nenhuma, vira `conversar`.
- `rajada`: quantos pedidos a pessoa fez nos últimos 3 minutos, de 1 a 20.
- `foco`, só no nível `detalhe`: até três temas de uma lista fixa de 14 (`mundo`, `personagem`, `animacao`, `visual`, `tela`, `dados`, `teste`, `infra`, `docs`, `time`, `seguranca`, `desempenho`, `negocio`, `ia`). Nunca uma palavra copiada do pedido.

A máquina também calcula as runas (palavras do pedido que estão num dicionário), mas elas não saem em nível nenhum: o hook e o servidor as cortam (decisão do dono de 05/12/2026). Voltar a mandá-las pediria outra decisão e um aceite novo.

O **paralelo** é quantos subagentes começaram no último minuto, de 1 a 12. O **gesto** é `comemorar`, `acenar`, `pensar` ou `forjar`, e só sai pelo comando `/iaorg:estacao gesto <nome>`.

Em nível nenhum o hook manda o texto do pedido ao Claude, o assunto e a mensagem dos commits, o conteúdo e o nome dos arquivos (nem o do arquivo lido ou editado, nem os do commit), os comandos e a saída deles, ou variáveis de ambiente. O assunto e os nomes dos arquivos do commit são lidos na máquina só para classificar o commit (`feat`, `fix`…); do commit saem só o tipo, o tamanho e as contagens. De caminho, só o nome do repositório, sem a pasta, e só no nível `detalhe`: o nome da pasta do repositório principal, também num worktree (o nome da pasta de um worktree é texto livre, muitas vezes a tarefa, e não sai).

A estação começa **desligada**. Liga com `/iaorg:estacao ligar` na máquina da pessoa e desliga com `/iaorg:estacao desligar`.

Na versão 0.3.0 do plugin, os níveis `atividade` e `detalhe` passaram a mandar também a assinatura do pedido e o paralelo, e o `detalhe`, o foco; em todos os níveis, o gesto que a pessoa pedir. O `detalhe` deixou de mandar o nome do arquivo lido ou editado. Na versão 0.4.0, o `detalhe` deixou de mandar o assunto do commit (decisão do dono de 05/12/2026): do commit saem só o tipo, o tamanho e as contagens, em todo nível.

**O aceite novo.** Quem ligou a estação numa versão anterior à 0.3.0 continua ligado, no mesmo nível, mas a assinatura do pedido (e com ela o foco), o paralelo e o gesto só saem depois de um aceite novo. A pessoa dá o aceite rodando `/iaorg:estacao ligar` com a versão 0.3.0 ou mais nova (escolher o nível com `/iaorg:estacao nivel <nível>` também vale); a skill mostra em seguida o que sai. A 0.4.0 manda menos que a 0.3.0 e não pede outro aceite: o `aceite: 3` continua valendo. O `estacao.json` guarda o aceite (`aceite: 3`). Sem ele, o hook manda o pedido e o subagente só com o tipo, não conta pedidos nem subagentes e não manda o gesto pendente; a linha de comando recusa o gesto sem mandar nada; e `/iaorg:estacao estado` mostra a linha "Aceite novo: falta". A skill nunca dá o aceite sozinha: só roda o `ligar` quando a pessoa pede.

O estado local fica na pasta de dados do plugin, a que o Claude Code dá ao hook em `CLAUDE_PLUGIN_DATA` (`<plugins>/data/<plugin>-<marketplace>`), em três arquivos e três pastas. Cada um tem um dono só, para um nunca desfazer o outro, e nenhum guarda texto do pedido:

- `estacao.json`: a decisão da pessoa (`{ ligada, nivel, decididoEm, aceite }`). Só a linha de comando da skill grava; `aceite` é gravado ao ligar ou ao escolher o nível e é o número do que a pessoa aceitou (3 desde a versão 0.3.0). Só `ligada: true` liga; arquivo estragado ou escrito à mão fica desligado, nível desconhecido vira `presenca` e `aceite` que não é inteiro vale 0.
- `estacao-uso.json`: o que o hook lembra. `ultimos` é a hora do último evento frequente de cada tipo; `historico`, o dia da última contagem de commits de cada repositório, com o caminho trocado por um hash; `gestoVisto`, a hora do último gesto pendente já visto; `ultimoEnvio`, a hora e o resultado do último envio (o código da resposta, "sem resposta", "sem endereço ou token" ou "endereço sem https"). Só o hook grava.
- `estacao-gesto.json`: o gesto pendente (`{ gesto, em }`), quando o IAORG não aceita o gesto na hora. Só a linha de comando da skill grava. Vale 2 minutos.
- `estacao-pedidos/` e `estacao-agentes/`: um arquivo vazio por pedido e por subagente, para contar a rajada e o paralelo. O nome de cada um é a hora, o número do processo e uma parte sorteada. No nível `presenca` e sem o aceite novo, nada se conta. Só o hook grava. Cada vez que conta uma marca nova, apaga as que estão fora da janela (3 minutos e 1 minuto), com hora no futuro ou estragadas; com a estação desligada, no nível `presenca` ou sem o aceite novo, as que existem ficam.
- `estacao-gestos-feitos/`: um arquivo vazio por gesto pendente que o hook pegou para mandar. Só um hook consegue criar cada um, e só quem cria manda o gesto: com vários hooks ao mesmo tempo, só um manda. A marca nasce antes do envio, então um gesto que falha na rede não sai de novo. Quando pega um gesto novo, o hook apaga as marcas estragadas e as que estão a mais de 4 minutos da hora atual.

A skill passa a pasta em `--dados="${CLAUDE_PLUGIN_DATA}"` (o Claude Code troca a variável no texto da skill; conferido no código do Claude Code 2.1.330). Para não depender dessa troca, a pasta também é deduzida de onde o hook está instalado (`<plugins>/cache/<marketplace>/<plugin>/<versão>/hooks/`), a decisão e o gesto pendente são gravados em todas as pastas conhecidas e quem lê fica com o mais recente (`decididoEm` na decisão, `em` no gesto). `/iaorg:estacao estado` mostra o último envio do hook, o que prova que a skill e o hook leem a mesma pasta.

Com a variável de ambiente `IAORG_ESTACAO_REGISTRO`, o `estacao.mjs` também anota nesse arquivo cada evento já cortado pelo nível e o que houve com ele (o código da resposta, ou por que não saiu), para depurar. Nunca a entrada que vem do Claude Code. No nível `detalhe` o registro guarda o nome do repositório, por isso o arquivo nasce só com leitura e escrita para o dono (modo 0600).

### Do evento do Claude Code para o evento do IAORG

| Evento do Claude Code | Evento enviado |
|---|---|
| `SessionStart` | `sessao_inicio` (+ `historico`: contagem de commits por tipo dos últimos 90 dias do autor, uma vez por dia por repositório) |
| `UserPromptSubmit` | `pedido` (sem o texto; com a assinatura a partir do nível `atividade`) |
| `PostToolUse` Read | `lendo` |
| `PostToolUse` Grep, Glob | `buscando` |
| `PostToolUse` Edit, MultiEdit, Write, NotebookEdit | `editando` |
| `PostToolUse` WebFetch, WebSearch | `web` |
| `SubagentStart` | `agente` (com o `paralelo`, de 1 a 12, a partir do nível `atividade`) |
| `PostToolUse` Bash com `git commit` | `commit` (lê o último commit com `git log -1 --numstat`, no repositório da sessão ou, com `git -C <pasta> commit`, no dessa pasta; sem um commit dos últimos 2 minutos, vira `terminal`) |
| `PostToolUse` Bash com `git push` | `push` |
| `PostToolUse` Bash com `gh pr create` | `pr` |
| `PostToolUse` / `PostToolUseFailure` Bash com comando de teste | `teste` com `ok: true` / `ok: false` |
| `PostToolUse` / `PostToolUseFailure` Bash, outros | `terminal` |
| `Stop` | `ocioso` |
| `SessionEnd` | `sessao_fim` |
| `/iaorg:estacao gesto <nome>` (a skill roda `estacao.mjs --gesto=<nome>`; não é evento do Claude Code) | `gesto`, em qualquer nível |

`git commit`, `git push` e `gh pr create` só contam quando o `git` (ou o `gh`) é o comando de um trecho: no começo, ou depois de `;`, `&`, `|`, `(`, `{` ou de uma quebra de linha, com variáveis de ambiente ou palavras como `then`, `do`, `sudo` e `time` antes, se houver. `echo git commit` vira `terminal`.

O gesto só sai com a estação ligada e com o aceite novo. A skill tenta mandá-lo na hora. Se o IAORG não aceitar (em geral porque a linha de comando da skill não tem o endereço e o token, que o hook recebe), o gesto fica pendente no estado local e o hook o manda uma vez, junto com o próximo evento, até 2 minutos depois do pedido. A skill espera a resposta por 2 segundos e termina em no máximo 3, mesmo com uma consulta de DNS presa: se o IAORG recebeu o gesto e respondeu depois dos 2 segundos, ele fica pendente do mesmo jeito e sai duas vezes.

Os hooks rodam com `"async": true`, têm um prazo único de 2 segundos de rede para todos os envios de um evento (um comando com commit, push e PR, mais um gesto pendente, não passa disso), nunca escrevem na saída e sempre terminam com código 0: a estação nunca atrasa nem quebra a sessão de quem trabalha. O hook desiste de ler a entrada em 1,5 segundo e cada leitura do git tem 1,5 segundo. O processo sai à força em 6 segundos, mas esse relógio não corre durante uma leitura do git: um git que não para quando o tempo dele acaba (preso num disco lento, por exemplo) segura o hook, que sai assim que ele solta. O prazo que o `hooks.json` dá a cada hook é de 10 segundos. Eventos frequentes (`lendo`, `buscando`, `editando`, `terminal`, `web` e, no nível `presenca`, `ativo`) saem no máximo um a cada 2 segundos por tipo; a conta fica no estado local, sem trava, e hooks que rodam ao mesmo tempo podem mandar mais de um. No nível `presenca`, toda atividade vira `ativo` e o gesto continua gesto; o hook não usa o texto do pedido, não lê o git e não conta pedidos nem subagentes.

Os valores do plugin chegam ao hook como `CLAUDE_PLUGIN_OPTION_IAORG_URL` e `CLAUDE_PLUGIN_OPTION_IAORG_TOKEN`. O hook aceita `https://` e, só na própria máquina (`localhost`, `127.0.0.1`, `[::1]`), `http://`. Com outro endereço `http://`, nada sai da máquina e o último envio aparece como "endereço recusado". Ele não segue redirecionamento: uma resposta 3xx conta como falha, e o evento não vai ao outro endereço.

O mesmo endereço e o mesmo token servem ao MCP do plugin (`plugins/iaorg/.mcp.json`), que liga o Claude Code às ferramentas do IAORG com a estação ligada ou desligada. Por ali vai o que o Claude manda a essas ferramentas (contratar agentes, criar tarefas, ler conversas, aprovar envios), com o texto que tiver; isso não passa pelo hook nem pelos níveis acima.

## 2. API da estação (`server/station.js`)

### `POST /api/estacao/evento`

Autenticação: `Authorization: Bearer iaorg_…` (o token pessoal de sempre, de qualquer nível). O evento vale só para a pessoa dona do token.

```json
{ "v": 1, "nivel": "detalhe", "tipo": "commit",
  "commit": { "tipo": "fix", "tamanho": "m", "arquivos": 3, "mais": 120, "menos": 30, "repo": "…" } }
```

```json
{ "v": 1, "nivel": "atividade", "tipo": "sessao_inicio", "historico": { "feat": 12, "fix": 30 } }
```

```json
{ "v": 1, "nivel": "detalhe", "tipo": "pedido",
  "assinatura": { "energia": 0.35, "escala": "media", "intencao": "consertar", "rajada": 2, "foco": ["tela", "teste"] } }
```

- Tipos aceitos: `sessao_inicio`, `sessao_fim`, `pedido`, `pensando`, `lendo`, `buscando`, `editando`, `terminal`, `web`, `agente`, `teste`, `commit`, `push`, `pr`, `ocioso`, `ativo` e `gesto`. Outro tipo é recusado com 400. `tarefa_concluida`, `tarefa_bloqueada`, `reuniao` e `nivel` ficam de fora: quem gera esses é o servidor.
- No nível `presenca`, só passam `sessao_inicio`, `sessao_fim`, `ocioso`, `ativo` e `gesto`; os outros tipos viram `ativo`, e o `historico` é ignorado.
- Números são limitados; textos têm no máximo 120 caracteres (texto maior é recusado), sem caracteres de controle, quebras de linha Unicode (U+2028, U+2029) nem controles de direção do texto (U+202A–202E, U+2066–2069). `commit.repo` é conferido sempre que vem `commit`; texto fora da regra recusa o evento inteiro. O repositório só vale no nível `detalhe`, e mesmo nele vai só para o diário de obra (veja Estado, abaixo). Dois campos de plugins antigos são conferidos pela mesma regra e descartados em todo nível (o servidor não os guarda nem os mostra): `commit.assunto`, o assunto do commit, que o plugin até a versão 0.3.0 mandava no `detalhe`, e `detalhe`, o nome do arquivo, até a 0.2.0.
- `assinatura`, só no `pedido`: passa por `assinaturaValida` (`public/assinatura.js`). Ficam a energia (de 0 a 1, com duas casas), a escala, a intenção e a rajada (de 1 a 20). A energia e a rajada são convertidas em número e presas aos limites; escala ou intenção fora da lista, e energia ou rajada que não vira número, viram o padrão (escala `media`, intenção `conversar`, energia 0,15, rajada 1). O foco, até três temas da lista, só no nível `detalhe`. Qualquer outro campo é descartado. Assinatura que não é objeto é descartada, e o pedido passa.
- `paralelo`, só no `agente`: convertido em inteiro e preso entre 1 e 12; o que não vira número vira 1.
- `gesto`, só no tipo `gesto`: `comemorar`, `acenar`, `pensar` ou `forjar`. Outro valor, ou nenhum, é recusado com 400. O tipo `gesto` é aceito nos três níveis.
- `sessao_inicio` só conta sessão e só sai como `sessao_inicio` quando a estação passa de desligada para ligada. Com a estação já ligada (o `--ligar` da skill logo depois do `SessionStart`, ou o `SessionStart` de `/clear`, `/compact` e `resume`), vale como `ativo`; o `historico` que vier junto vale do mesmo jeito.
- Respostas: `204` aceito; `400` evento recusado; `401` token ausente, inválido, revogado ou de quem não está mais na empresa; `403` estações desligadas na empresa ou pausada pela pessoa; `429` excesso de chamadas (mais de 90 eventos por minuto da mesma pessoa, ou mais de 120 chamadas por minuto do mesmo token).

### Estado

- Guardado por pessoa em `state.estacoes[<id>]`: `{ pausada, vitrine, primeiroNome, nivel, ultimoEm, sessoes, commits: { feat, fix, … } }`. `commits` começa pelo `historico` e soma cada commit ao vivo. É dele que sai o arquétipo (`public/arquetipos.js`). A assinatura, o paralelo e o gesto não são guardados: só passam pelo aviso em tempo real.
- Em memória: `{ on, kind, label, desde, visto }`. Sem evento por 3 minutos, vira `ocioso`; por 15 minutos, desliga.
- O gesto não troca o balão: quem estava lendo continua lendo. Se o gesto for o primeiro evento (servidor reiniciado ou estação desligada), a estação liga com o balão "trabalhando".
- Aviso em tempo real para o escritório: `{ type: 'estacao', id, estacao: { on, kind, label } | null, ev }`. O `ev` leva só o tipo, `ok` no teste, o gesto, o `paralelo`, a assinatura (com o foco só se o evento veio no nível `detalhe`; nunca outro campo) e, no commit, `{ tipo, tamanho, arquivos, mais, menos }`. Nunca texto: o repositório não vai no aviso (o assunto do commit e o nome do arquivo nem são guardados).
- O retrato do escritório (`/api/state`) ganha, em cada pessoa, `estacao` e `arquetipo` (por `snapshotHooks`, em `server/engine.js`).
- O RPG (`server/rpg.js`) também ouve esse aviso: cada evento da pessoa (o mesmo `ev`, sem texto) pode render pontos de experiência, com tetos por hora e por dia. Fica guardado em `state.rpg[<id>]`, de cada pessoa e agente de IA: os pontos, os contadores da hora e do dia de cada fonte de pontos, se há um teste falhando (`criatura`), as últimas 300 tarefas contadas e, nas pessoas, os commits ao vivo por tipo e os pontos que vieram do histórico. O retrato do escritório leva `rpg: { nivel, fracao, titulo }` de cada pessoa e agente de IA. Quem sobe de nível gera um aviso ao escritório (`{ type: 'rpg', id, nivel, titulo }`) e uma linha no diário de obra com o nome e o título. A ficha completa (`GET /api/rpg`) só a própria pessoa vê; a de um agente de IA, qualquer membro.
- Commit, push e PR entram no diário de obra: do commit, o tipo, o tamanho e as contagens; o nome do repositório, só no nível `detalhe`. No máximo 6 linhas por minuto e 60 por hora por pessoa. O que passa do limite ainda conta no arquétipo e aparece no escritório; só não vira linha no diário.
- O diário de obra é interno: os últimos 500 eventos da empresa, guardados no estado (o escritório recebe cada um na hora e os 150 mais recentes ao abrir), e o registro de atividade de cada pessoa (`activity/<id>.jsonl`, que gira em 5 MB e guarda o anterior), que qualquer membro da empresa pode ler.

### `GET /api/estacao` e `PUT /api/estacao` (sessão do navegador)

A pessoa vê a própria estação (`permitida`, `pausada`, `vitrine`, `primeiroNome`, `nivel`, `on`, `kind`, `label`, `arquetipo`, `contagem`, `sessoes`, `ultimoEm`) e muda `pausada` (para de aceitar eventos e desliga a estação na hora), `vitrine` (aparecer ou não na vitrine pública) e `primeiroNome` (o aceite dela para aparecer na vitrine com o primeiro nome, quando a empresa escolhe mostrar nomes). `primeiroNome` começa desligado, e um estado de antes do campo vale como desligado: sem o aceite, a pessoa aparece com a classe. Os três valem só para a própria pessoa. `primeiroNome` só muda pela sessão dela no navegador (a Minha mesa): com token de API, a mudança é recusada com 403, para nenhum agente aceitar por ela.

## 3. API da vitrine e dos mundos (`server/vitrine.js`)

Configuração em `company.settings`: `mundo` (o mundo do escritório interno), `estacoes` (liga ou desliga as estações na empresa) e `vitrine: { ligada, slug, mundo, nomes, objetivoPublico }`.

| Rota | Quem | Para quê |
|---|---|---|
| `PUT /api/mundo` | administrador | `{ mundo, estacoes }`: mundo do escritório interno e chave geral das estações |
| `GET /api/vitrine`, `PUT /api/vitrine` | administrador | ler e mudar a configuração; `slug` é único e tem o formato `^[a-z0-9-]{3,40}$` |
| `GET /api/vitrine/:slug` | público | retrato saneado |
| `GET /api/vitrine/:slug/eventos` | público | eventos saneados em tempo real (Server-Sent Events) |
| `POST /api/vitrine/:slug/aplauso` | público | um aplauso anônimo; o corpo é ignorado |
| `GET /v/:slug` | público | redireciona para `/mundo.html?v=<slug>` |

### O retrato público

```json
{ "empresa": { "nome": "…" }, "mundo": "biblioteca-arcana",
  "agentes": [ { "id": "v1a2b3c4d5e", "nome": "Guardião", "humano": true, "online": true, "cor": "#1f6b4a",
                 "look": null, "arquetipo": { "id": "guardiao", "titulo": "Guardião", "personagem": "knight", "cor": "#4fbf8a", "significado": "…" },
                 "estacao": { "on": true, "kind": "editando", "label": "escrevendo código" }, "status": "idle" } ],
  "objetivo": { "titulo": "", "progresso": 0.4 } }
```

O saneamento é por **lista do que pode**, nunca por lista do que não pode:

- `id`: código opaco, derivado do id real com HMAC e o segredo do servidor. Estável, mas não reversível.
- `nome`: com `nomes: "classe"` (padrão), o título do arquétipo para pessoas e "Agente de IA" para agentes; com `nomes: "primeiro"`, o primeiro nome (a primeira palavra do nome) de cada agente de IA e de cada pessoa que deu o próprio aceite na Minha mesa (`primeiroNome`, seção 2); quem não deu aparece com a classe. O nome só sai se parecer nome (letras, apóstrofo e hífen): quem entrou sem nome no Keycloak tem como nome o login ou o e-mail, e isso cai para a classe.
- `look`: personagem e acessórios só do catálogo (`public/avatars.js`); o resto sai vazio.
- `online`: a pessoa está conectada ao IAORG ou com a estação ligada; agente de IA, sempre. `cor`: só no formato `#rrggbb`; fora disso, a cor padrão.
- Pessoas com `vitrine: false` não aparecem, nem os eventos delas. Funções automáticas e quem está inativo também não.
- `status`: só `idle`, `thinking`, `working`, `meeting`, `presenting`, `online`, `away`. Sem balão, sem "com quem".
- `estacao.label`: texto de uma tabela fixa, nunca texto livre.
- O nível de cada pessoa e agente de IA no RPG (`server/rpg.js`) não sai, nem no retrato nem em evento (decisão do dono de 05/12/2026): ele ordena as pessoas por volume de trabalho e vem também de quem nunca ligou a estação (das tarefas no IAORG). O nível exato fica no escritório. Se a vitrine um dia mostrar faixas de nível, quem nunca ligou a estação continua sem nenhuma.
- `objetivo.progresso`: tarefas concluídas sobre o total do objetivo atual. `objetivo.titulo`: só o texto que o administrador escreveu em `vitrine.objetivoPublico`, ou vazio. Sem objetivo atual e sem título, `objetivo` é `null`.
- O total de aplausos não sai (a mesma decisão): fica guardado na empresa (`state.torcida`) e vai só no aviso interno ao escritório.
- Eventos em tempo real, cada um com forma fixa:
  - `{ tipo: "agente", id, status }`, só quando o status muda;
  - `{ tipo: "estacao", id, ev }`, só de pessoas e só com as estações ligadas na empresa. O `ev` tem o `tipo` (de uma tabela fixa) e, conforme o tipo: `ok` no teste; `gesto` (só da lista; fora dela, o evento não sai); no pedido, `assinatura` só com energia, escala, intenção e rajada (nunca o foco); no subagente, `paralelo`, de 1 a 12; no commit, `commit: { tipo, tamanho }`;
  - `{ tipo: "evento", id, ev: { tipo: "tarefa_concluida" | "tarefa_bloqueada" } }` (a subida de nível não sai);
  - `{ tipo: "aplauso", n }`: os aplausos de cada segundo, juntos; `n` até 50, sem o total;
  - `{ tipo: "atualizar" }`: o retrato mudou. No máximo um a cada 10 segundos por empresa. Quando o administrador muda a configuração da vitrine, sai na hora; se ela foi desligada ou mudou de endereço, as conexões abertas são fechadas.
- O evento do pedido leva a energia e a rajada de cada pessoa, que dizem o tom e o ritmo dos pedidos dela: "SOCORRO!!! O SITE CAIU, CONSERTA AGORA" sai com energia 0,85 e intenção `consertar`, e a rajada diz quantos pedidos ela fez nos últimos 3 minutos. As duas só ficam presas ao primeiro nome de quem deu o aceite (`primeiroNome`, decisão do dono de 05/12/2026); sem ele, a pessoa aparece com a classe e o `id` opaco. Pela ponte, o nome é sempre a classe, mas o `id` de cada pessoa é o mesmo em todos os eventos.
- Limites: 60 consultas por minuto por IP, 5 conexões de eventos por IP, 200 por empresa e 1000 no total, `Cache-Control: no-store`. IPv6 conta pelo prefixo /64. O `X-Forwarded-For` só vale quando quem conecta é da rede privada (o proxy) e o último salto é um IP. O mapa do limite guarda no máximo 20 mil endereços por minuto (cheio, endereço novo recebe 429). Quem não lê o fluxo e acumula mais de 256 KB é desligado.
- Aplauso: conta também nas 60 consultas por minuto; um a cada 5 segundos por endereço; 120 por minuto por empresa, somando os que chegam pela ponte. O mapa de quem aplaudiu também guarda no máximo 20 mil endereços (cheio, endereço novo recebe 429). Respostas: `204` aceito; `404` vitrine não encontrada; `429`, com `Retry-After`, acima das 60 consultas, cedo demais, mapa cheio ou empresa no teto.
- Os dois mapas por endereço são limpos a cada minuto. Em cada limpeza, sai quem aplaudiu há 5 segundos ou mais e quem consultou com a janela de um minuto já vencida: um endereço fica na memória por até cerca de 2 minutos.
- Limite conhecido: atrás de um proxy na rede privada que não acrescenta o próprio `X-Forwarded-For` (ou com o Docker Desktop, em que todo acesso chega de um IP privado), o último salto vem de quem chama e o limite por IP pode ser contornado; os tetos por empresa, total e do mapa continuam valendo. Em produção, o proxy precisa acrescentar o IP de quem chama ao `X-Forwarded-For`.

O cliente da vitrine já existe em `public/mundo.js` (função `vitrine`).

### A ponte para a internet (`server/ponte.js`)

A vitrine da rota `/v/<slug>` é servida pelo próprio IAORG da empresa. Para a versão na internet, o servidor empurra o retrato e os eventos saneados acima para a ponte do site público, e nunca aceita conexão de fora. Só liga com `PONTE_URL` (https, ou http só na própria máquina) e `PONTE_TOKEN` (24 caracteres ou mais). Só manda de empresa com a vitrine ligada, e só quando há gente ativa ou evento novo; no máximo `PONTE_ENVIOS_POR_DIA` envios por dia (3000, se não for definido), somando as empresas.

Por cima do saneamento acima, a ponte corta mais, campo a campo:

- o nome da empresa sai vazio;
- o nome é sempre a classe ("Agente de IA" para os agentes), nunca o primeiro nome. O `id` é o mesmo da vitrine do servidor: quem vê as duas pode ligar cada `id` ao primeiro nome de quem aceitou aparecer com ele lá;
- o título do objetivo sai vazio (a lista de títulos aprovados está vazia);
- o nível e o total de aplausos, que a vitrine já não manda: a ponte põe `nivel: null` em cada agente, `aplausos: 0` no retrato e `total: 0` no evento `aplauso`, o formato que a função do site confere; o `n` (quantos aplausos chegaram naquele segundo, até 50) continua. A função do site (`mundos/netlify/functions/ponte.mjs`), a última porta, aceita só esses valores e recusa o evento de nível: um envio com o nível ou o total é recusado inteiro.

O nível e o total de aplausos ficam só dentro da empresa: o nível no escritório; o total no estado da empresa e no aviso interno.

O `slug` da empresa vai no endereço de cada envio (`/api/ponte/<slug>`) e é o endereço da vitrine na internet. Cada evento vai com a hora em que o servidor o viu. A função do site guarda, por `slug`, o último retrato e os últimos 200 eventos, com a hora, no armazenamento da hospedagem, e os entrega a quem pedir (`GET /api/vitrine/<slug>` e `GET /api/vitrine/<slug>/eventos`). Depois de 90 segundos sem sinal, responde 404, mas o que está guardado fica lá: só um envio novo o substitui. Lá, cada endereço aplaude no máximo uma vez a cada 5 segundos (o endereço vira um resumo com sal, só na memória) e o site aceita 120 aplausos por minuto. Esses aplausos voltam na resposta da ponte e somam no total da empresa, dentro do mesmo teto de 120 por minuto.

A função do site só é publicada com o portão aberto (`mundos/portao.json`), com o ao vivo ligado em `mundos/publica.json` e na publicação de produção, e só atende o `slug` escrito em `mundos/publica.json`. Hoje o portão está fechado e o ao vivo, desligado: a montagem não põe a função no site.

## 4. Testes

`scripts/test-station.mjs` (sem rede externa) cobre: a redução de cada evento do Claude Code nos três níveis, a classificação de commit, as recusas do `POST`, o `sessao_inicio` repetido, e o hook como processo instalado como o Claude Code instala: a pasta de dados com e sem a troca de `${CLAUDE_PLUGIN_DATA}`, estado estragado, o hook que nunca regrava a decisão, o prazo único de 2 s com o IAORG pendurado e o último envio em `estado`. Cobre também: a assinatura, o paralelo e o gesto em cada nível (no hook, na validação e no aviso ao escritório); o gesto que não troca o balão e o gesto como primeiro evento; o limite do diário (por minuto, por hora e por pessoa); a rajada e o paralelo contados pelo hook, inclusive com quatro subagentes ao mesmo tempo; as marcas fora da janela, do futuro ou estragadas, que são apagadas; o gesto pendente, que sai uma vez só (também com quatro hooks juntos) e não sai com mais de 2 minutos nem com hora no futuro; senha, codinome e sobrenome que são palavras do dicionário, que não saem no `detalhe`; o texto do pedido, que não fica no estado local; o tempo da rede medido direto (o pior pedido, a entrada que nunca fecha, o `git` preso e a saída forçada em 6 s); e os sete hooks assíncronos do `hooks.json`. Depois da auditoria de 04/12, cobre também: um repositório git de verdade nos três níveis (do commit saem só o tipo, o tamanho e as contagens e, no `detalhe`, o nome do repositório; o assunto, o e-mail do autor e os nomes dos arquivos do commit não saem; `git -C <pasta> commit` lê o commit dessa pasta; `echo git commit` é `terminal`; a contagem dos 90 dias sai uma vez por dia); o aceite novo (sem ele, o pedido e o subagente saem só com o tipo, nada se conta, o gesto não sai nem pela skill e o estado avisa; `--ligar` e `--nivel` gravam o aceite); o nome do arquivo, que não sai em nível nenhum; o endereço `http://` fora da máquina, que não recebe nada, e o redirecionamento, que não é seguido; o registro de depuração com modo 0600; a linha de comando, que termina em no máximo 3 s com o DNS preso; e os textos das telas, dos README, da skill e do contrato, que não podem voltar a dizer menos do que sai. Depois das decisões do dono de 05/12, cobre também: o assunto do commit, que não sai em nível nenhum, e o que um plugin antigo ainda mandar no `detalhe` (o assunto e o nome do arquivo), que o servidor descarta e não vai ao diário de obra; o aceite do primeiro nome (`primeiroNome`: começa desligado, só a sessão da pessoa muda, token recebe 403); e os textos, que não podem voltar a dizer que o assunto sai nem que a vitrine mostra o nível ou o total de aplausos. Depois da auditoria de 14/12, cobre também o nome do repositório num worktree (o do principal, nunca o nome da pasta do worktree) e, na mesma trava de textos, os documentos da Arena e do RPG que descrevem a vitrine e a ponte (`docs/arena/INTERFACES.md`, `docs/rpg/INTERFACES.md`, `docs/rpg/VISAO.md` e o roadmap da interface de espectador).

`scripts/test-vitrine.mjs` cobre o saneamento do retrato público e dos eventos com uma empresa de teste cheia de texto sensível (inclusive nome que é e-mail), as rotas, e os limites contra abuso (`X-Forwarded-For`, IPv6 /64, mapa cheio, teto global, cliente que não lê). Cobre também: o nível e o total de aplausos, que não saem nem no retrato nem nos eventos (nem com o RPG dando nível a quem nunca ligou a estação); o primeiro nome de pessoa só com o aceite dela (`primeiroNome`), e o de agente de IA com a escolha da empresa; as formas exatas dos eventos `gesto`, `pedido` (nunca foco nem runas), `agente` (paralelo) e `aplauso` (só o `n`); a rota do aplauso (corpo ignorado, um a cada 5 s por endereço, teto da empresa, mapa cheio, total guardado no disco, torcida estragada no estado); a entrada da ponte (`receberAplausos`); e a limpeza dos dois mapas por endereço.

`scripts/test-assinatura.mjs` (sem rede) cobre a assinatura do pedido: a cópia no hook igual, letra por letra, ao bloco de `public/assinatura.js`; 206 pedidos sintéticos cheios de nomes, valores, e-mails, chaves, caminhos, endereços e comandos, sem nada disso sair, em nível nenhum (hook, servidor e vitrine); só campos e valores das listas; o que cada nível deixa sair, com as runas (palavras do próprio pedido que estão num dicionário, calculadas na máquina) em nível nenhum; o tempo do cálculo com pedidos de 20 mil e de 60 mil caracteres; e a palavra "constructor" (em qualquer caixa), que não muda a escala.

`scripts/test-ponte.mjs` (da ponte) confere, entre outras coisas, que o nível e os aplausos não saem pela ponte: nenhum evento de nível, todo agente com `nivel: null`, `aplausos: 0` no retrato e o evento `aplauso` com `total: 0`; que a função do site recusa o nível de uma pessoa ou de um agente, o total no retrato e no evento de aplauso e o evento de nível, e que o que foi guardado antes com esses valores não sai na leitura; e que o primeiro nome não sai por ela nem de quem aceitou aparecer com ele na vitrine do servidor.
