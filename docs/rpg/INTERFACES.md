# Interfaces entre as equipes

Cada equipe mexe só nos próprios arquivos e fala com as outras por aqui. Se a interface não servir, não mude: descreva a mudança na resposta final, e a direção de jogo decide.

## 1. Quem é dono de quê

| Equipe | Arquivos (só estes) |
|---|---|
| Encenação | `public/worlds/kit.js`, `public/office.js` |
| Interface de jogo | `public/mundo.html`, `public/mundo.js`, `public/mundo.css`, `public/hud/**` |
| Sistemas de RPG | `public/rpg.js`, `server/rpg.js`, `scripts/test-rpg.mjs`, `docs/rpg/SISTEMA.md` |
| Trilha sonora e som | `public/som/**`, `scripts/ouvir-mundo.mjs`, `docs/som/**` |
| Narrativa | `public/narrativa/**`, `scripts/test-narrativa.mjs`, `docs/rpg/NARRATIVA.md` |
| Estação | `public/assinatura.js`, `plugins/iaorg/**`, `server/station.js`, `server/vitrine.js`, `public/app.js` (só os avisos novos), `docs/estacao/CONTRATO.md`, `scripts/test-station.mjs`, `scripts/test-vitrine.mjs`, `scripts/test-assinatura.mjs`, `scripts/demo-ao-vivo.mjs`, `scripts/empresa-demo.mjs`, `scripts/simular-estacao.mjs` |
| No ar, pública | `mundos/**`, `server/ponte.js`, `scripts/test-ponte.mjs` |
| No ar, interna | `docker-compose.interna.yml`, `scripts/interna.sh`, `scripts/foto-escritorio.mjs`, `docs/chegada/INTERNA.md`, `public/mundos-ui.js` |
| Mundos | `public/worlds/<id>.js`, `docs/mundos/estudos/<id>.md` (cada equipe, só o seu) |
| Direção de jogo | `server/index.js`, `server/engine.js`, `public/vitrine-fonte.js`, `scripts/foto-mundo.mjs`, `scripts/mundo-dev.mjs`, contratos, `README.md`, CI |

Ninguém grava no git: a direção de jogo confere e grava. Grave cedo uma primeira versão completa dos seus arquivos e melhore por cima.

## 2. Eventos (campos novos)

Os eventos são os de `docs/mundos/CONTRATO.md`, mais:

| Evento | Campo novo |
|---|---|
| `pedido` | `assinatura: { energia: 0..1, escala: 'pequena'\|'media'\|'epica', intencao, rajada: 1..20, foco?: [..até 3], runas?: [..até 4] }` |
| `agente` | `paralelo: 1..12` (subagentes iniciados no último minuto) |
| `gesto` | `gesto: 'comemorar'\|'acenar'\|'pensar'\|'forjar'` |
| `nivel` | `nivel: 1..60`, `titulo` (subiu de nível) |

`intencao` é uma de `criar`, `consertar`, `melhorar`, `explorar`, `planejar`, `revisar`, `ensinar`, `lancar`, `conversar`. `foco` vem da lista de `docs/mundos/SEU-JEITO.md`. `runas` são palavras do dicionário público de `public/assinatura.js`. Na vitrine, `foco` e `runas` nunca chegam.

## 3. Motor (`public/office.js`)

Já existe:
- `office.evento(id, ev)`, `office.setStation(id, st)`, `office.setWorld(id)`, `office.setObjetivo(o)`, `office.quemDe(av)`;
- observadores: `office.aoEvento(fn(id, ev, quem))`, `office.aoMundo(fn(idDoMundo))`, `office.aoEstacao(fn(id, estacao | null))`. Som, interface e regras ouvem por aqui e **não** mexem no motor;
- `window.__mundo` em `/mundo.html`: `{ office, aplicar(id, ev), pronto, vistos }`.

A Encenação acrescenta, dentro de `office.evento`:

| Quando | O motor chama |
|---|---|
| `pedido` com `assinatura` | `world.feitico(quem, assinatura)` se existir; senão, o evento normal do mundo e o feitiço padrão do kit |
| `agente` com `paralelo >= 2` | `world.conselho(quem, n)` ou o conselho padrão |
| `teste` com `ok: false` | `world.criatura(quem, 'surge')` ou a criatura padrão (uma por pessoa, fica até ser vencida) |
| `teste` com `ok: true`, ou `commit` do tipo `fix`, com criatura viva | `world.criatura(quem, 'vencida')` ou o padrão |
| `nivel` | `world.nivel(quem, n)` ou a subida de nível padrão |
| `gesto` | a animação do personagem (`Cheering`, `Waving`, `Interact`, `Hammer`) |

E mais: `office.aplauso(n)` (chama `world.aplauso(n)` ou os fogos padrão) e o **frenesi** (com `rajada >= 3`, aura acesa no personagem enquanto a rajada durar). O mundo continua recebendo `evento(quem, ev)` para todo o resto.

Também da Encenação:
- **Modo leve e modo pesado:** `office.qualidade` (`'leve'` por padrão, sempre) e `office.setQualidade('leve' | 'pesado')`, que recria o mundo com `ctx.qualidade`. Leve: sem pós-processamento, sombras baratas, densidade de pixels até 1,25. Pesado: sombras finas, brilho (bloom), densidade até 2, partículas em dobro. `/mundo.html?modo=pesado` liga o pesado.
- **Objetos interativos:** clique num objeto do mundo com `userData.interativo` chama `world.interagir(nome, ponto)`.
- **Equipamento por nível:** `equipamentoDe(nivel)` de `public/rpg.js`, se existir, decide capa, elmo e aura do personagem (o agente traz `rpg.nivel` no retrato).

## 4. Ganchos opcionais de um mundo

No objeto devolvido por `criar()`, todos opcionais. Se o mundo tiver, o motor chama no lugar do padrão.

```js
feitico(quem, a)        // a = assinatura do pedido (seção 2). Sem foco e sem runas, encene só com energia, escala e intenção.
conselho(quem, n)       // n subagentes convocados (2 a 12)
criatura(quem, fase)    // fase = 'surge' | 'vencida'. A criatura fica na estação de quem.estacao até ser vencida.
nivel(quem, n)          // subiu para o nível n
aplauso(n)              // n aplausos da torcida (1 a 50)
interagir(nome, ponto)  // alguém clicou num objeto com userData.interativo = nome
```

Interação com o cenário: marque um objeto do mundo com `userData.interativo = 'sino'` e implemente `interagir(nome, ponto)`. Quando alguém clica no objeto, o motor chama o gancho. O efeito é local, curto e não muda nada no trabalho (tocar o sino, acender a tocha, disparar o canhão de festa).

Modo leve e modo pesado: `criar(ctx)` recebe `ctx.qualidade`, `'leve'` (padrão) ou `'pesado'`. O orçamento do contrato vale para o leve. No pesado o mundo pode dobrar partículas e acrescentar camadas distantes e detalhes, até 900 chamadas de desenho e 700 mil triângulos. Sem `ctx.qualidade`, é leve.

Para testar um gancho com o motor parado (porta 4174), dispare à mão com a câmera:

```bash
node scripts/foto-mundo.mjs <id> --porta=4174 --cena=calmo --espera=1500 --antes='(() => { const o = window.__mundo.office, av = [...o.avatars.values()][1]; o.world.feitico(o.quemDe(av), { energia: 1, escala: "epica", intencao: "criar", rajada: 4, runas: ["mundo", "equipe"] }); })()'
```

## 5. Regras de RPG

`public/rpg.js` (puro, serve no navegador e no Node):

```js
export function xpDoEvento(ev)        // inteiro >= 0, a partir de um evento do contrato
export function xpInicial(contagem)   // inteiro, a partir de { feat: n, fix: n, … } (histórico de commits)
export function nivelDe(xp)           // { nivel, xp, base, proximo, fracao }  (fracao 0..1 dentro do nível)
export function tituloDe(nivel)       // texto curto, ex.: "Veterano"
export function equipamentoDe(nivel)  // { capa, elmo, aura }  (o que o personagem ganha a cada faixa)
```

`server/rpg.js`:
- guarda `store.state.rpg[<id>] = { xp }` para pessoas e agentes;
- ouve o trabalho por `hub.taps`: `{ type: 'estacao', id, ev }` (pessoas) e `{ type: 'tarefa', id, status, por, responsavel }` (tarefa mudou de estado);
- soma ao retrato, por `snapshotHooks`: `rpg: { nivel, fracao, titulo }`;
- ao subir de nível, avisa: `{ type: 'rpg', id, nivel, titulo }`;
- `GET /api/rpg` (sessão): a ficha de quem pede.

O nível fica dentro da empresa (decisão do dono de 05/12/2026): em `public/app.js`, `case 'rpg'` chama `office.evento(msg.id, { tipo: 'nivel', nivel: msg.nivel, titulo: msg.titulo })`, no escritório. O retrato público não leva o nível, e a vitrine descarta o aviso `rpg`; a ponte manda `nivel: null` em cada agente, e a função do site recusa qualquer outro valor e o evento de nível.

Na demonstração sem servidor, a Interface de jogo aplica as mesmas regras puras no navegador.

## 6. Narrativa

`public/narrativa/index.js`:

```js
export function narrar(mundoId, quem, ev)     // frase da crônica. quem = { nome, classe, humano }
export function nomeDeMissao(mundoId, n)      // nome genérico da n-ésima missão, na língua do mundo
export function lema(mundoId)                 // uma frase curta do mundo
```

Só vocabulário fixo, mais `quem.nome` e `quem.classe`. Nenhum texto de fora entra na frase.

## 7. Som

`public/som/index.js`:

```js
export function criarSom(office, opcoes)  // devolve { ligado, alternar(), volume(v), descartar() }
```

Começa desligado. `alternar()` é chamado num clique (o navegador exige). O som se liga sozinho aos observadores do motor (`aoEvento`, `aoMundo`, `aoEstacao`) e troca de trilha quando o mundo troca.

## 8. Interface de jogo

`public/mundo.js` carrega os módulos opcionais com `import()` e segue sem eles se faltarem: `./som/index.js`, `./narrativa/index.js`, `./rpg.js`. O botão do som chama `som.alternar()`.

## 9. Vitrine: fonte e ponte

`public/vitrine-fonte.js` (pronto): `abrirVitrine(slug, { base, aoRetrato, aoEvento, aoEstado })`. Dois transportes, mesmo formato:

- **Direto** (o servidor do IAORG): `GET /api/vitrine/:slug` e eventos por `GET /api/vitrine/:slug/eventos` (Server-Sent Events).
- **Consulta** (a ponte pública): o retrato traz `transporte: 'consulta'`, `seq`, `retratoEm` e `intervalo` (ms). A página chama `GET /api/vitrine/:slug/eventos?desde=<seq>` e recebe `{ seq, retratoEm, eventos: [{ seq, em, msg }] }`, no máximo 200 eventos. `msg` tem o mesmo formato dos eventos do transporte direto.

**A ponte só recebe; o servidor interno só empurra.** `server/ponte.js`, quando `PONTE_URL` e `PONTE_TOKEN` existem:
- monta o retrato com `retratoPublico(store)` e saneia cada aviso com `eventoPublico(store, msg)` (os dois de `server/vitrine.js`);
- a cada 2 s, se houver novidade, `POST {PONTE_URL}/api/ponte/<slug>` com `Authorization: Bearer <PONTE_TOKEN>` e o corpo `{ retrato?, eventos: [{ em, msg }] }`. O retrato vai quando muda e a cada 60 s;
- a resposta `{ ok: true, aplausos: n }` traz os aplausos novos da torcida, entregues a `receberAplausos(store, n)` de `server/vitrine.js`.

A ponte (em `mundos/`) guarda o último retrato e os últimos 200 eventos por endereço, responde 404 quando o último envio tem mais de 90 s (a página volta para a demonstração) e aceita `POST /api/vitrine/:slug/aplauso` (204 ou 429).

## 10. Torcida

`POST /api/vitrine/:slug/aplauso` sem corpo (204 ou 429), no servidor e na ponte. No escritório, o aviso `{ type: 'aplauso', total, n }`; na vitrine, `{ tipo: 'aplauso', n }` (o total fica na empresa: decisão do dono de 05/12/2026; a ponte manda `total: 0`, e a função do site recusa outro valor); no motor, `office.aplauso(n)`.

## 11. Como conferir

- Porta **4173**: a pasta de trabalho inteira, ao vivo. Para as equipes de sistema.
- Porta **4174**: motor, kit e página parados numa cópia; só os arquivos dos mundos ao vivo. Para as equipes de mundo, que assim não quebram quando o motor está em obra.
- Fotos em `/hd/home/obra/iaorg-apoio/fotos/<equipe>/` (a pasta `/tmp` some quando o aplicativo reinicia).
- Câmera: `node scripts/foto-mundo.mjs <mundo> [--porta=4174] [--cena=calmo|commit|eventos] [--espera=ms] [--antes=<js>] [--js=<js>] [--zoom] [--alvo=x,z] [--n] [--largura --altura]`.
