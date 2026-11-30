# Contrato da estação ao vivo e da vitrine pública

Duas coisas novas, com uma regra em comum: **quem decide o que aparece é a pessoa, e o que é estratégico nunca sai da empresa.**

- **Estação ao vivo:** quem trabalha com o Claude Code pode ligar a própria estação. A partir daí o personagem dela trabalha no escritório no mesmo ritmo que ela: lê, escreve, roda testes, faz commit.
- **Vitrine pública:** uma página sem login (`/v/<slug>`) que mostra a empresa trabalhando, só com classe, status e tipo de evento. Sem nomes de tarefa, de arquivo, de repositório, de cliente, sem texto livre.

## 1. O que sai da máquina de quem liga a estação

O plugin do Claude Code (`plugins/iaorg/hooks/`) transforma cada evento do Claude Code num evento mínimo e manda para o IAORG. Há três níveis, escolhidos pela pessoa:

| Nível | O que envia |
|---|---|
| `presenca` | que a estação está ligada e se está ativa ou parada |
| `atividade` (padrão) | o **tipo** de atividade (lendo, escrevendo, testando…) e, no commit, o tipo e o tamanho |
| `detalhe` | o anterior, mais o assunto do commit, o nome do repositório e o nome do arquivo. Só aparece dentro da empresa, nunca na vitrine |

Nunca sai, em nível nenhum: o texto do pedido ao Claude, o conteúdo de arquivos, a saída de comandos, caminhos completos, variáveis de ambiente.

A estação começa **desligada**. Liga com `/iaorg:estacao ligar` na máquina da pessoa e desliga com `/iaorg:estacao desligar`.

O estado local fica na pasta de dados do plugin, a que o Claude Code dá ao hook em `CLAUDE_PLUGIN_DATA` (`<plugins>/data/<plugin>-<marketplace>`), em dois arquivos com um dono cada, para um nunca desfazer o outro:

- `estacao.json`: a decisão da pessoa (`{ ligada, nivel, decididoEm }`). Só a linha de comando da skill grava. Só `ligada: true` liga; arquivo estragado ou escrito à mão fica desligado, e nível desconhecido vira `presenca`.
- `estacao-uso.json`: o que o hook lembra (`ultimos`, `historico` e `ultimoEnvio`, que é só o código da última resposta). Só o hook grava.

A skill passa a pasta em `--dados="${CLAUDE_PLUGIN_DATA}"` (o Claude Code troca a variável no texto da skill; conferido no código do Claude Code 2.1.330). Para não depender dessa troca, a pasta também é deduzida de onde o hook está instalado (`<plugins>/cache/<marketplace>/<plugin>/<versão>/hooks/`), a decisão é gravada em todas as pastas conhecidas e quem lê fica com a decisão mais recente (`decididoEm`). `/iaorg:estacao estado` mostra o último envio do hook, o que prova que a skill e o hook leem a mesma pasta.

### Do evento do Claude Code para o evento do IAORG

| Evento do Claude Code | Evento enviado |
|---|---|
| `SessionStart` | `sessao_inicio` (+ `historico`: contagem de commits por tipo dos últimos 90 dias do autor, uma vez por dia por repositório) |
| `UserPromptSubmit` | `pedido` (sem o texto) |
| `PostToolUse` Read | `lendo` |
| `PostToolUse` Grep, Glob | `buscando` |
| `PostToolUse` Edit, Write, NotebookEdit | `editando` |
| `PostToolUse` WebFetch, WebSearch | `web` |
| `SubagentStart` | `agente` |
| `PostToolUse` Bash com `git commit` | `commit` (lê o último commit com `git log -1 --numstat`) |
| `PostToolUse` Bash com `git push` | `push` |
| `PostToolUse` Bash com `gh pr create` | `pr` |
| `PostToolUse` / `PostToolUseFailure` Bash com comando de teste | `teste` com `ok: true` / `ok: false` |
| `PostToolUse` Bash, outros | `terminal` |
| `Stop` | `ocioso` |
| `SessionEnd` | `sessao_fim` |

Os hooks rodam com `"async": true`, têm um prazo único de 2 segundos de rede para todos os envios de um evento (um comando com commit, push e PR não passa disso), nunca escrevem na saída e sempre terminam com código 0: a estação nunca atrasa nem quebra a sessão de quem trabalha. Eventos frequentes (`lendo`, `buscando`, `editando`, `terminal`, `web`) saem no máximo um a cada 2 segundos por tipo. No nível `presenca`, toda atividade vira `ativo`.

Os valores do plugin chegam ao hook como `CLAUDE_PLUGIN_OPTION_IAORG_URL` e `CLAUDE_PLUGIN_OPTION_IAORG_TOKEN`.

## 2. API da estação (`server/station.js`)

### `POST /api/estacao/evento`

Autenticação: `Authorization: Bearer iaorg_…` (o token pessoal de sempre, de qualquer nível). O evento vale só para a pessoa dona do token.

```json
{ "v": 1, "nivel": "atividade", "tipo": "commit", "ok": true,
  "commit": { "tipo": "fix", "tamanho": "m", "arquivos": 3, "mais": 120, "menos": 30, "assunto": "…", "repo": "…" },
  "detalhe": "…", "historico": { "feat": 12, "fix": 30 } }
```

- `tipo` fora da lista do contrato dos mundos (mais `ativo`) é recusado com 400.
- Números são limitados; textos têm no máximo 120 caracteres, sem caracteres de controle nem de direção do texto (U+202A–202E, U+2066–2069); `assunto`, `repo` e `detalhe` só são guardados se `nivel` for `detalhe`.
- `sessao_inicio` só conta sessão e só sai como `sessao_inicio` quando a estação passa de desligada para ligada. Com a estação já ligada (o `--ligar` da skill logo depois do `SessionStart`, ou o `SessionStart` de `/clear`, `/compact` e `resume`), vale como `ativo`; o `historico` que vier junto vale do mesmo jeito.
- Respostas: `204` aceito; `401` token inválido; `403` estações desligadas na empresa ou pausada pela pessoa; `429` excesso de chamadas.

### Estado

- Guardado por pessoa em `state.estacoes[<id>]`: `{ pausada, vitrine, nivel, ultimoEm, sessoes, commits: { feat, fix, … } }`. `commits` começa pelo `historico` e soma cada commit ao vivo. É dele que sai o arquétipo (`public/arquetipos.js`).
- Em memória: `{ on, kind, label, desde, visto }`. Sem evento por 3 minutos, vira `ocioso`; por 15 minutos, desliga.
- Aviso em tempo real para o escritório: `{ type: 'estacao', id, estacao: { on, kind, label } | null, ev }`.
- O retrato do escritório (`/api/state`) ganha, em cada pessoa, `estacao` e `arquetipo` (por `snapshotHooks`, em `server/engine.js`).
- Commit, push e PR entram no diário de obra, sem texto livre fora do nível `detalhe`.

### `GET /api/estacao` e `PUT /api/estacao` (sessão do navegador)

A pessoa vê a própria estação (`permitida`, `pausada`, `vitrine`, `nivel`, `on`, `arquetipo`, `contagem`) e muda `pausada` (para de aceitar eventos) e `vitrine` (aparecer ou não na vitrine pública).

## 3. API da vitrine e dos mundos (`server/vitrine.js`)

Configuração em `company.settings`: `mundo` (o mundo do escritório interno), `estacoes` (liga ou desliga as estações na empresa) e `vitrine: { ligada, slug, mundo, nomes, objetivoPublico }`.

| Rota | Quem | Para quê |
|---|---|---|
| `PUT /api/mundo` | administrador | `{ mundo, estacoes }`: mundo do escritório interno e chave geral das estações |
| `GET /api/vitrine`, `PUT /api/vitrine` | administrador | ler e mudar a configuração; `slug` é único e tem o formato `^[a-z0-9-]{3,40}$` |
| `GET /api/vitrine/:slug` | público | retrato saneado |
| `GET /api/vitrine/:slug/eventos` | público | eventos saneados em tempo real (Server-Sent Events) |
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
- `nome`: com `nomes: "classe"` (padrão), o título do arquétipo para pessoas e "Agente de IA" para agentes; com `nomes: "primeiro"`, o primeiro nome, só se parecer nome (letras, apóstrofo e hífen): quem entrou sem nome no Keycloak tem como nome o login ou o e-mail, e isso cai para a classe.
- `look`: personagem e acessórios só do catálogo (`public/avatars.js`); o resto sai vazio.
- Pessoas com `vitrine: false` não aparecem.
- `status`: só `idle`, `thinking`, `working`, `meeting`, `presenting`, `online`, `away`. Sem balão, sem "com quem".
- `estacao.label`: texto de uma tabela fixa, nunca texto livre.
- `objetivo.progresso`: tarefas concluídas sobre o total do objetivo atual. `objetivo.titulo`: só o texto que o dono escreveu em `vitrine.objetivoPublico`, ou vazio.
- Eventos em tempo real: `{ tipo: "agente", id, status }`, `{ tipo: "estacao", id, ev: { tipo, ok, commit: { tipo, tamanho } } }`, `{ tipo: "evento", id, ev: { tipo: "tarefa_concluida" | "tarefa_bloqueada" } }` e `{ tipo: "atualizar" }`.
- Limites: 60 consultas por minuto por IP, 5 conexões de eventos por IP, 200 por empresa e 1000 no total, `Cache-Control: no-store`. IPv6 conta pelo prefixo /64. O `X-Forwarded-For` só vale quando quem conecta é da rede privada (o proxy) e o último salto é um IP. O mapa do limite guarda no máximo 20 mil endereços por minuto (cheio, endereço novo recebe 429). Quem não lê o fluxo e acumula mais de 256 KB é desligado.
- Limite conhecido: atrás de um proxy na rede privada que não acrescenta o próprio `X-Forwarded-For` (ou com o Docker Desktop, em que todo acesso chega de um IP privado), o último salto vem de quem chama e o limite por IP pode ser contornado; os tetos por empresa, total e do mapa continuam valendo. Em produção, o proxy precisa acrescentar o IP de quem chama ao `X-Forwarded-For`.

O cliente da vitrine já existe em `public/mundo.js` (função `vitrine`).

## 4. Testes

`scripts/test-station.mjs` (sem rede externa) cobre: a redução de cada evento do Claude Code nos três níveis, a classificação de commit, as recusas do `POST`, o `sessao_inicio` repetido, e o hook como processo instalado como o Claude Code instala: a pasta de dados com e sem a troca de `${CLAUDE_PLUGIN_DATA}`, estado estragado, o hook que nunca regrava a decisão, o prazo único de 2 s com o IAORG pendurado e o último envio em `estado`.

`scripts/test-vitrine.mjs` cobre o saneamento do retrato público e dos eventos com uma empresa de teste cheia de texto sensível (inclusive nome que é e-mail), as rotas, e os limites contra abuso (`X-Forwarded-For`, IPv6 /64, mapa cheio, teto global, cliente que não lê).
