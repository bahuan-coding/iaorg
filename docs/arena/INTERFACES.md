# Contrato da Arena: como as peças se encaixam

Proposta da direção de jogo, escrita em 01/12/2026. É o ponto de partida de todas as equipes.

- A equipe de partida e sistemas confirma ou corrige as seções 2, 3 e 7 na primeira entrega (item `AR-PART-001`).
- A equipe do mapa confirma a seção 4 quando o motor estiver pronto (item `AR-MAPA-029`).
- **O que ainda não foi conferido contra o código está marcado "a confirmar".**
- Mudou? Mude aqui primeiro, e só depois no código. Quem muda é a direção de jogo.

Direção: [`DIRECAO.md`](DIRECAO.md). Dono de cada arquivo: [`equipes/LEIA.md`](equipes/LEIA.md). Roadmap: [`ROADMAP.md`](ROADMAP.md).

## 1. As camadas

O trabalho entra por uma **fonte**, vira **lances** na **partida**, e os lances movem tudo o que se vê e se ouve.

```
fonte ──eventos de trabalho──▶ partida ──lances──▶ motor e elenco (o que se vê)
                                   │               interface, narrador, som, diretor
                                   └──────────────▶ gravação (a partida guardada)
```

| Camada | Onde fica | O que faz | Equipe dona |
|---|---|---|---|
| Fonte | `public/arena/fontes/` | entrega eventos de trabalho, sempre no mesmo formato | `dados` |
| Partida | `public/arena/partida/` | transforma eventos de trabalho em lances e guarda o estado; código puro | `partida` |
| Motor | `public/arena.html` e os arquivos na raiz de `public/arena/` | cena, mapa, luz, câmera, relógio, carga dos módulos | `mapa` |
| Elenco | `public/arena/elenco/` | heróis, tropas, habilidades, Guardião, mensageiro | `unidades` |
| Interface | `public/arena/hud/` | barra do topo, painel do herói, minimapa, registro, linha do tempo | `interface` |
| Narrador | `public/arena/historia/` | a frase de cada lance e os anúncios | `historia` |
| Campanha | `public/arena/campanha/` | os capítulos e a crônica | `campanha` |
| Diretor | `public/arena/diretor/` | câmera que segue a ação, melhores momentos, reprise | `reprise` |
| Som | `public/arena/som/` | trilha adaptativa e efeitos | `som` |
| Acesso | `public/arena/acesso/`, `public/arena/idiomas/` | descrição em texto, teclado, línguas | `acesso` |

Regra de ouro: **a partida não sabe desenhar e o desenho não sabe regra.** A partida roda no Node, sem navegador. O elenco só encena lances; nunca inventa um.

## 2. Eventos de trabalho (o que entra)

São os eventos de [`docs/mundos/CONTRATO.md`](../mundos/CONTRATO.md) (tabela `ev.tipo`), que a estação já envia. **O envelope abaixo foi confirmado pela equipe da partida em 01/12/2026 (rodada 1) e é o que `aplicar` recebe; a fonte ao vivo ainda não o envia (itens da fase 04).** O que a vitrine entrega hoje (`server/vitrine.js`, função `eventoPublico`) é `{ tipo: 'estacao', id, ev }`, `{ tipo: 'agente', id, status }`, `{ tipo: 'evento', id, ev }` (tarefa concluída ou bloqueada; a subida de nível não sai), `{ tipo: 'aplauso', n }` (só quantos chegaram naquele segundo; o total fica na empresa) e `{ tipo: 'atualizar' }`: sem `seq`, sem `em`, sem `projeto`, e com `id` no lugar de `quem`. O envelope proposto:

```js
{ seq: 412, em: 1764558000000, quem: 'v1a2b3c4d5e', projeto: 'p7f3a', ev: { tipo: 'commit', commit: { tipo: 'fix', tamanho: 'm' } } }
```

- `seq`: número que só cresce, por partida. Serve para retomar a conexão sem pular nem repetir.
- `em`: hora do servidor, em milissegundos.
- `quem`: código opaco da pessoa ou do agente.
- `projeto`: código opaco da frente de trabalho. **A confirmar:** hoje a estação não envia o projeto (item `AR-DADO-007`).

Campos já desenhados e pela metade na pasta de trabalho (contrato em [`docs/rpg/INTERFACES.md`](../rpg/INTERFACES.md), seção 2): `pedido.assinatura`, `agente.paralelo`, `gesto.gesto`, `nivel`.

Eventos que a Arena precisa e que **ainda não existem** (cada um tem item no roadmap):

| Evento | Campos | Item |
|---|---|---|
| `ci` | `ok: true \| false`, `fase: 'pendente' \| 'fim'` | `AR-DADO-016` |
| `pr` com estado | `estado: 'aberto' \| 'revisao' \| 'aprovado' \| 'mesclado' \| 'fechado'` | `AR-DADO-011` |
| `publicacao` | `ok: true \| false`, `volta?: true` | `AR-DADO-017` |
| `incidente`, `auditoria` | `fase: 'abre' \| 'fecha'` | `AR-DADO-019` |
| `mana` | `fracao: 0..1` (na pública, só a faixa) | `AR-DADO-020` |
| `objetivo` | `progresso: 0..1`, `marcos: n`, `cumpridos: n`, `fim?: 'vitoria' \| 'tregua'` | `AR-DADO-033` |
| `desfeito` | `alvo: 'commit' \| 'publicacao'`, `ref` (código opaco do que foi desfeito) | `AR-PART-024` |
| `tarefa_destravada` | `id` | `AR-PART-022` |
| `pausa` | `fase: 'abre' \| 'fecha'` (a empresa parou: feriado, fim de turno geral) | `AR-PART-031` |

Campos acrescentados em 01/12/2026, a pedido da equipe da partida (rodada 1):

- `commit.ref`: código opaco do commit, para o `desfeito` achar a onda. Na fonte pública ele é opaco e sem relação com o hash.
- `tarefa_concluida.tipo_tarefa`: a opção de lista que decide a torre.
- `ev.agente: true` quando quem trabalha é um agente de IA.
- `id` em `objetivo`, `incidente` e `auditoria`, para abrir e fechar o mesmo.
- `aplauso` e `marca` ficam **fora da ordem de `seq`**: a torcida nunca muda a partida.

Nenhum evento leva texto livre na fonte pública. Na fonte interna, só os campos do nível `detalhe` de [`docs/estacao/CONTRATO.md`](../estacao/CONTRATO.md).

## 3. Lances (o que sai da partida)

O lance é a única coisa que o elenco, a interface, o narrador, o som e o diretor escutam. Vocabulário fixo. Cada lance tem `tipo`, `em`, e só números, opções de lista e códigos opacos.

| Lance | Nasce de | Campos principais |
|---|---|---|
| `heroi_entra`, `heroi_sai`, `heroi_descansa` | estação liga, desliga, fica ociosa | `heroi`; na entrada, `classe`, `nivel`, `agente` e `rota`; no descanso, `rota` e `onde` (`rota`: descansa onde está, com 3 minutos parado; `praca`: na reunião); com 15 minutos parado, `heroi_sai` (volta à fonte e sai da arena) |
| `heroi_trabalha` | ler, buscar, escrever, terminal, web, pensar | `heroi`, `rota`, `modo` |
| `onda_sai` | commit | `rota`, `tropa` (um dos sete tipos), `tamanho` (`p`, `m`, `g`), `heroi` |
| `onda_cruza` | push | `rota` |
| `cerco` | Pull Request aberto, em revisão, aprovado, mesclado, fechado sem mesclar | `heroi`, `rota`, `fase` (`aberto`, `revisao`, `aprovado`, `mesclado`, `fechado`), `ondas`, `commits`; no mesclado, `aCaminho` (as ondas que ainda marcham); no fechado, as ondas do herói recuam sem dano |
| `onda_chega` | a onda entra no cerco, num compasso de 30 s; o cerco mostra no máximo 5 ondas e as seguintes o engrossam | `rota`, `ondas`, `n`, `commits`, `cerco`, `tropas`, `engrossa` |
| `trabalho_longo` | pedido em andamento há mais de 5 minutos (uma vez por pedido, no máximo um a cada 5 minutos por herói) | `heroi`, `rota` |
| `adversarias_surgem` | teste que falha, tarefa travada, CI vermelho | `rota`, `motivo`, `forca` |
| `adversarias_abatidas` | teste que passa, correção, CI verde | `rota`, `por` (`heroi` ou `torre`), `pressao` (a pressão que some junto) |
| `habilidade`, `suprema` | pedido ao Claude; pedido épico | `heroi`, `familia` (a intenção), `escala`, `energia` |
| `invocacao` | subagentes | `heroi`, `n` |
| `sequencia` | vários commits ou pedidos seguidos | `heroi`, `n` |
| `torre_dano`, `torre_cai` | tarefa concluída; marco cumprido (na versão 4: a aprovação, que é o júri que passa ou o Sol do dono sobre um marco, e a vitória) | `rota`, `torre`, `lado` (`eles`); no dano, `vida` |
| `nucleo_cai` | objetivo cumprido | `lado`, `fim` |
| `guardiao_surge`, `guardiao_vencido` | auditoria ou incidente abre e fecha | `cova` |
| `mensageiro` | publicação em produção | `ok` |
| `mana` | orçamento de tokens | `fracao` ou `faixa` |
| `nivel` | o herói subiu de nível | `heroi`, `nivel` |
| `dia`, `noite` | hora do dia | |
| `gesto`, `aplauso`, `marca`, `chamado` | quem trabalha e quem assiste | conforme o caso |
| `onda_recua` | commit desfeito | `heroi`, `rota`, `onda` (a onda que marcha; `null` no quartel e no cerco), `commits` (na marcha e no quartel, os que sobram; no cerco, 1); fora da marcha, `de` (`quartel`: desfeito antes de a onda sair; `cerco`: já no cerco) |
| `reuniao` | vários heróis parados ao mesmo tempo no horário de trabalho | `heroi` (um lance por herói que vai à reunião) |
| `classe` | o herói mudou de classe pelo trabalho recente | `heroi`, `classe` |
| `item` | um feito real, uma vez por partida | `heroi`, `item` |
| `pressao` | falha aberta há muito tempo | `rota`, `nivel` (1, 2 ou 3: aberta há 1 h, 4 h ou 24 h); a pressão que cai com o abate sai no próprio `adversarias_abatidas` (`pressao`, o nível novo) |
| `pausa` | a empresa parou ou voltou | `fase` |
| `partida_fim` | objetivo cumprido ou trégua | `resultado` (`vitoria` ou `tregua`) |
| `acao` | as nossas ações (os tipos do contrato das ações) | `acao` (o tipo), os campos do tipo na ordem do contrato, `quem` (código opaco; não vem na versão pública da 4), `por` (o papel, na 4), `rota` (com frente ou projeto), `primeira` (a primeira vez do tipo); no fecho do júri, `mediana`, `resultado`, `calculado`, `juizes`, `abaixoDoMinimo`, `registro`, `guarda` (a força), `abre` e `semVolta`; no fecho do júri e no Sol do dono sobre um marco (`reacao` com `marco`), `torre` ou `semPedra` (na versão 3, o fecho aprovado leva `marco` e, sem torre para cair, `semTorre`); na volta da equipe, `convocadaEm` ou `semConvocacao`; a que esperou sozinha o fim do minuto sai com `junto` e a hora do fim do minuto, e as do mesmo tipo que saíram juntas, com `junto`, `n` e `causas` |
| `marco` | só na versão 4: marco informado (`objetivo { cumpridos }`) | `torres`, `pedras`, `de` (11), `cumpridos`, `marcos`, `primeira`; na vitória, `vitoria` |
| `adversarias_surgem`, `adversarias_abatidas` (a guarda) | só na versão 4: o júri que refaz põe, o júri que passa desfaz | `rota`, `motivo` (`juri`), `forca` (ao surgir) ou `n` (ao cair), `falha` (o id da guarda), `guarda: true`; ao desfazer, `por` (`juri`) |

Campos que só existem na versão 3 das regras (01/12/2026, rodada 3 da partida): `deduzido` (o push foi deduzido do histórico), `entregue` e `aCaminho` (ondas no cerco), `de: quartel` (o commit desfeito saiu antes de a onda sair), `modo: guardiao` ou `cova` (o herói foi enfrentar o Guardião) e `inicio`. Da rodada 4: `onda_cruza.onda` (o lance sai quando a onda passa o meio do rio, não no push), `guardiao_surge.espera` e `fila` (o terceiro incidente ao mesmo tempo espera a vez no rio; nesse caso o lance vem sem `cova`) e `guardiao_vencido.espera`. Na versão 3 não existem `trabalho_longo` nem `torre_dano` sem efeito, e torre e Núcleo só caem com o evento `objetivo`.

Campos da versão 4 (rodadas 7 e 8 da partida, pedida por configuração): `fundo` (o lance do jogo de um fato que uma ação já conta: pedido e ordem, subagentes e convocação, push e envio, teste e bateria), `por` (quem agiu, pelo papel), `passo` e `substitui` (plano), `juizes`, `abaixoDoMinimo` e `registro` (fecho do júri), `torre` ou `semPedra` (aprovação), `naArena` (o Guardião que se recolhe com a cova vazia) e `pedra` nas torres do retrato. O lance que junta vários heróis no fim do minuto leva `herois`, `n` e `causas`. `torre_dano` traz `queda: aprovacao` quando a torre fica por um fio; `heroi_trabalha` tem o modo `acao` (quem volta a agir: sai logo depois da ação e nunca é cortado); o marco da vitória leva `vitoria`. Na versão 4 a torre não cai pelo marco: o marco finca pedra, e a torre de pedra cai com a aprovação ou na vitória. Na versão pública da 4, o lance `acao` não leva `quem` nem código livre (`id`, `frente`, `equipe`, `bateria`, `metrica`, `de`, `para`, `conta`, `alvo`); a ação não mexe na presença de ninguém (nenhum lance de herói nasce dela nem leva a causa dela); `heroi_entra` vem sem `nivel` e o lance `nivel` não sai. `retrato().acoes` conta por tipo, nunca por pessoa (as equipes em campo por frente, a energia, as contas, o portão e o plano); a guarda fica nas `adversarias` da rota (`guarda: true`), e, na pública, os heróis vêm sem `nivel`.

Todo lance leva `causa`: o `seq` do evento de trabalho que o gerou (ou `relogio`, para o que nasce só do tempo). Lance sem causa não existe.

Funções da partida (confirmadas na rodada 1 da equipe, em 01/12/2026):

```js
// public/arena/partida/index.js — puro: serve no navegador e no Node, sem Three.js
export function novaPartida(config)       // { planta, projetos, herois, objetivo, semente, inicioEm }
export function aplicar(partida, evento)  // recebe um envelope da seção 2, anda o relógio até `em` e devolve os lances; evento que não vira lance volta como `absorvido`, com o motivo
export function avancar(partida, agora)   // o tempo passou: ondas marcham, encontros acontecem; devolve lances
export function retrato(partida)          // o estado para desenhar: heróis, ondas, torres, Núcleos, Guardião, mana, relógio
export const REGRAS                       // a tabela pública das regras (vira docs/arena/PARTIDA.md)
export function gravar(partida)           // a gravação da seção 7
export function tocar(gravacao, ate)      // refaz a partida a partir da gravação, com a versão das regras em que foi feita
```

**Determinismo:** os mesmos eventos, na mesma ordem, com a mesma semente, dão sempre a mesma partida. Nada de `Math.random()` sem semente nem de relógio escondido na partida e no elenco. É isso que permite a linha do tempo, a reprise e o vídeo idêntico.

## 4. O motor e o encaixe dos módulos (a confirmar)

O motor é construído pela equipe do mapa. Em 01/12/2026 a página já expõe um objeto `window.__arena` (em `public/arena/main.js`); a tabela abaixo compara o que ele oferece com esta proposta. A proposta de encaixe, que a equipe confirma no item `AR-MAPA-029`:

**O que existe em 01/12/2026 (commit `d866bdd`)**

| O contrato diz | No código | É o quê |
|---|---|---|
| `window.__arena` com a cena | `__arena.cena` | existe |
| a câmera | `__arena.camera` é o objeto de `criarCamera`; a câmera do Three é `__arena.camera.cam` | existe, com outro formato |
| a planta | não está em `__arena`; é o módulo `public/arena/planta.js` (`ROTAS`, `TORRES`, `QUARTEIS`, `VAUS`, `PONTES`, `PEDRAS`, `COVAS`, `NUCLEO`, `FONTE`, `ACAMPAMENTOS`, `TRILHAS`) | existe, em outro lugar |
| `alturaEm(x, z)` | `__arena.terreno.altura(x, z)` | existe, com outro nome |
| o relógio | não há; o tempo da partida é `__arena.sim.estado.tempo` e a hora do dia é `__arena.luz.estado.hora` | proposta |
| a qualidade (`leve` ou `pesado`) | `__arena.pesado`, verdadeiro ou falso | existe, com outro nome |
| `aoQuadro(fn)` | não existe | proposta |
| `aoLance(fn)` | não existe; o simulador guarda uma lista `__arena.sim.eventos`, com outros nomes (`onda`, `tropa_caiu`, `torre_caiu`) | proposta |
| `instalar(arena)` e carga por `import()` | não existe; `main.js` importa tudo de forma fixa | proposta |
| (não cita) | `__arena.pronto`, `erro`, `info`, `contar()`, `sim`, `renderer`, `luz`, `terreno`, `lod`. O script de foto depende de `pronto`, `erro`, `info` e `contar` | existe e falta no contrato |

A proposta:

- A página expõe `window.__arena` com: a cena, a câmera, a planta (rotas, torres, quartéis, travessias, covas, bases, com coordenadas), `alturaEm(x, z)`, o relógio, a qualidade (`leve` ou `pesado`), `aoQuadro(fn)` e `aoLance(fn)`.
- Cada pasta de equipe tem um `index.js` que exporta `instalar(arena)` e devolve `{ descartar() }`.
- O motor carrega cada módulo com `import()` e **segue sem ele** se a pasta não existir. Apagar a pasta de uma equipe nunca quebra a página.
- Uma equipe nunca edita arquivo de outra. Se o encaixe não servir, descreve a mudança na resposta final, e a direção transforma em item para a equipe dona.

## 5. Parâmetros da página

Já existem na página, feitos pela equipe do mapa: `?hora=` (força a hora do dia), `?cam=x,z,zoom` (câmera para a foto), `?modo=pesado`, `?adiantar=` (adianta a simulação em segundos, para a foto), `?foto` (qualquer valor: esconde as dicas) e `?info=1` (contadores na tela).

Propostos para as próximas equipes (**a confirmar**): `?fonte=simulada|gravada|vitrine|interna`, `?partida=<arquivo de gravação>`, `?t=<segundos>` (instante), `?pausa=1`, `?telao=1`, `?foto=1` (esconde a interface) e `?foto=2` (mostra) (hoje `?foto` já existe com outro sentido: a equipe do mapa ajusta quando a interface chegar), `?seguir=<código opaco>`, `?medidor=1`.

A hora do dia hoje é a de Brasília, fixa em `luz.js`. O fuso da empresa é o item `AR-PART-036`.

## 6. Pública e interna

| Dado | Fonte pública | Fonte interna |
|---|---|---|
| quem | código opaco e classe (o primeiro nome só sai se o dono ligar a opção **e** a própria pessoa aceitar; sem o aceite dela, sai a classe) | nome |
| projeto | número da rota, sem nome | nome do repositório, no nível `detalhe` |
| commit | tipo e tamanho | também as contagens (arquivos e linhas); o assunto não sai da máquina (decisão do dono de 05/12/2026) |
| objetivo | progresso; título só se o dono escrever um texto público | título real e marcos |
| assinatura do pedido | energia, escala, intenção, rajada | também o foco, no nível `detalhe`; as runas não saem da máquina (decisão do dono de 05/12/2026) |
| mana | faixa (cheia, meia, baixa, vazia) | fração |
| texto do pedido, conteúdo de arquivo, saída de comando, caminho | nunca | nunca |
| nível e total de aplausos | não saem (decisão do dono de 05/12/2026); se um dia saírem faixas de nível, quem nunca ligou a estação fica sem nenhuma | o nível exato, no escritório |
| o que a vitrine já entrega hoje e ainda não tem decisão | nome da empresa, pessoa ou agente, ligado ou não, estado, cor, aparência, classe com o significado: cada um entra na lista do que pode ou sai da rota (`AR-PRIV-001`) | — |

A lista do que pode sair é a única regra: o que não está nela não sai. O saneamento continua sendo o de `server/vitrine.js`.

## 7. Gravação

Uma partida guardada é um arquivo `{ formato, regras, planta, fonte, simulacao, config: { semente, inicioEm, fuso, versao, publica, projetos, herois, objetivo }, envelopes }`: a versão do formato e das regras, a planta, de onde vieram os dados, a marca de simulação, a configuração (com o fuso gravado) e os envelopes da seção 2 em ordem. Tocar a gravação refaz a partida igual. A gravação pública só tem dados da fonte pública; a interna nunca vai para o site público nem para o repositório.

Na versão 4 a configuração aceita também `dono` (os códigos do dono), `acoes` (a fonte declara que manda as nossas ações: o lance do jogo do mesmo fato espera a ação par) e `roteiro` (o roteiro da empresa, [`ROTEIRO.md`](ROTEIRO.md), seção 2: sem Guardião, suprema, item, troca de classe, reunião e tropa de falha, e a entrada sem classe; a tropa nasce só da Volta à Forja).

## 8. Como conferir

- Porta **4173**: a pasta de trabalho inteira, ao vivo (`node scripts/mundo-dev.mjs`). A Arena abre em `/arena.html`.
- Fotos de trabalho fora do repositório, em `/hd/home/obra/iaorg-apoio/fotos/<equipe>/`. Fotos de registro, pequenas, em `docs/arena/fotos/`.
- Votos em `docs/arena/votos/`. Fichas de observação em `docs/arena/observacoes/`. O método está em [`METODO.md`](METODO.md).
