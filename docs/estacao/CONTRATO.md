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

A estação começa **desligada**. Liga com `/iaorg:estacao ligar` na máquina da pessoa e desliga com `/iaorg:estacao desligar`. O estado local fica em `${CLAUDE_PLUGIN_DATA}/estacao.json`.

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

Os hooks rodam com `"async": true`, têm limite de 2 segundos de rede, nunca escrevem na saída e sempre terminam com código 0: a estação nunca atrasa nem quebra a sessão de quem trabalha. Eventos frequentes (`lendo`, `buscando`, `editando`, `terminal`, `web`) saem no máximo um a cada 2 segundos por tipo. No nível `presenca`, toda atividade vira `ativo`.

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
- Números são limitados; textos têm no máximo 120 caracteres, sem caracteres de controle; `assunto`, `repo` e `detalhe` só são guardados se `nivel` for `detalhe`.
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
- `nome`: com `nomes: "classe"` (padrão), o título do arquétipo para pessoas e "Agente de IA" para agentes; com `nomes: "primeiro"`, o primeiro nome.
- Pessoas com `vitrine: false` não aparecem.
- `status`: só `idle`, `thinking`, `working`, `meeting`, `presenting`, `online`, `away`. Sem balão, sem "com quem".
- `estacao.label`: texto de uma tabela fixa, nunca texto livre.
- `objetivo.progresso`: tarefas concluídas sobre o total do objetivo atual. `objetivo.titulo`: só o texto que o dono escreveu em `vitrine.objetivoPublico`, ou vazio.
- Eventos em tempo real: `{ tipo: "agente", id, status }`, `{ tipo: "estacao", id, ev: { tipo, ok, commit: { tipo, tamanho } } }`, `{ tipo: "evento", id, ev: { tipo: "tarefa_concluida" | "tarefa_bloqueada" } }` e `{ tipo: "atualizar" }`.
- Limites: 60 consultas por minuto por IP, 5 conexões de eventos por IP e 200 por empresa, `Cache-Control: no-store`.

O cliente da vitrine já existe em `public/mundo.js` (função `vitrine`).

## 4. Testes

`scripts/test-station.mjs` (sem rede) cobre: a redução de cada evento do Claude Code nos três níveis, a classificação de commit, as recusas do `POST`, e o saneamento do retrato público com uma empresa de teste cheia de texto sensível, conferindo que nenhum trecho sensível aparece na resposta.
