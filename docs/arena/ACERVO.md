# Acervo da Arena

O índice de tudo o que existe sobre a IAORG Arena, no feitio de um documentário, com um tópico para cada assunto. Serve para quem vai trabalhar na Arena, gente ou agente, achar em um minuto o que precisa ler antes de começar. É o passo 1 do método ([`METODO.md`](METODO.md)).

**Como ler.** Cada tópico conta a história dele em poucas linhas e depois traz duas listas. "O que existe" só tem caminhos conferidos em 01/12/2026. "O que vai nascer" diz o caminho combinado e a equipe que cria: não procure esses arquivos antes de a equipe entregar. Os caminhos são a partir da raiz do repositório; os que começam com `/hd/` ficam fora dele.

**Quem mantém.** A equipe do acervo ([`equipes/acervo.md`](equipes/acervo.md)). Quando uma equipe cria um documento, ele sobe de "vai nascer" para "existe".

## Tópicos

[Para começar](#comecar) · [Mapa](#mapa) · [Unidades](#unidades) · [Partida](#partida) · [Dados](#dados) · [História](#historia) · [Interface](#interface) · [Som](#som) · [Desempenho](#desempenho) · [Privacidade](#privacidade) · [Interna](#interna) · [Pública](#publica) · [Custos](#custos) · [Testes](#testes) · [Biblioteca](#biblioteca) · [Multiempresa](#multiempresa) · [Decisões do dono](#decisoes) · [O que foi reprovado e por quê](#reprovado) · [Fora do repositório](#fora)

---

<a id="comecar"></a>
## Para começar: o que todo mundo lê

| O quê | Onde |
|---|---|
| A direção de jogo. Vale por cima de tudo | `docs/arena/DIRECAO.md` |
| O roadmap vivo: a página de entrada, o quadro de estado, as próximas equipes, o que só o dono decide | `docs/arena/ROADMAP.md` |
| O detalhe de cada fase, um arquivo por fase | `docs/arena/roadmap/` |
| As equipes: ordem, arquivos de cada uma, modelos, protocolo do voto | `docs/arena/equipes/LEIA.md` |
| O contrato entre as peças: fonte, partida, lances, motor, gravação | `docs/arena/INTERFACES.md` |
| O método de trabalho e a ficha de observação | `docs/arena/METODO.md` |
| As fichas de observação, por tópico | `docs/arena/observacoes/LEIA.md` |
| O modelo de registro de voto | `docs/arena/votos/_modelo.md` |
| O ponto de retomada: onde está tudo e o que aconteceu | `docs/chegada/RETOMAR.md` |
| O estilo do projeto: código, textos, comentários | `CONTRIBUTING.md` |
| As regras de desenho da interface (sem emoji, ícones e fontes locais) | `DESIGN.md` |
| O que o produto base é e o que nunca se inventa (depoimento, métrica, preço) | `PRODUCT.md` |

---

<a id="mapa"></a>
## Mapa

**A história.** Seis mundos foram feitos em 30/11/2026. O dono reprovou a versão pública e salvou um mapa só: a Arena das Três Rotas. Pediu um nível de detalhe maior e o código refeito do zero. A Arena deixou de ser um cenário ao fundo do escritório e virou o jogo inteiro, na tela inteira. O dono autorizou baixar três pacotes de modelos de licença livre. A equipe do mapa começou a construir em 01/12/2026, às 00h46. A primeira entrega, por volta de 01h30, não passou no primeiro voto: 8,25, contra o mínimo de 9,5. A segunda (02h41) e a terceira (05h20) também não: 8,8 e 9,15, todas no pré-voto de quem construiu. O júri ainda não foi chamado.

| O que existe | Onde |
|---|---|
| Como o mapa tem que ser: planta, construções, selva, dois lados, detalhe, luz, câmera | `docs/arena/DIRECAO.md`, seção "O mapa" |
| O pedido da equipe (passagem 1), com os modelos a usar | `docs/arena/equipes/mapa.md` |
| O júri, a régua de 12 critérios e as passagens 2 e 3 | `docs/arena/equipes/mapa-voto.md` |
| A fase do roadmap | `docs/arena/roadmap/01-mapa-e-motor.md` |
| O estudo da Arena antiga: o que foi estudado, a paleta, a tabela de eventos | `docs/mundos/estudos/arena-das-tres-rotas.md` |
| A foto da Arena antiga, o mapa que o dono aprovou | `docs/chegada/fotos/arena-das-tres-rotas.jpg` |
| O código da Arena antiga, referência do estilo aprovado | `public/worlds/arena-das-tres-rotas.js` |
| A lista de crítica de arte e o que as fotos de 30/11 mostraram | `docs/mundos/DIRECAO-DE-ARTE.md` |
| O motor novo, em obra | `public/arena.html` e `public/arena/` |
| A câmera de fotos da Arena | `scripts/foto-arena.mjs` |
| A planta como dados: rotas, torres, quartéis, travessias, covas | `public/arena/planta.js` |
| O primeiro voto do mapa, de quem construiu: 8,25, não passou; as medidas e as três correções pedidas | `docs/arena/votos/mapa-rodada-1.md` |
| O segundo pré-voto do mapa: 8,8, não passou; as medidas e as três correções pedidas | `docs/arena/votos/mapa-rodada-2.md` |
| O terceiro pré-voto do mapa: 9,15 (9,0 pela conta de `equipes/LEIA.md`), não passou; a régua critério a critério, as medidas em placa de vídeo e as três correções pedidas | `docs/arena/votos/mapa-rodada-3.md` |
| A contagem das travessias do rio na planta | `docs/arena/observacoes/mapa/2026-12-01-direcao-travessias.md` |
| A câmera de fotos antiga, de onde a nova partiu | `scripts/foto-mundo.mjs` |
| As vestes e as plantas da comunidade (bem depois) | `docs/arena/roadmap/20-editor-e-comunidade.md` e `docs/arena/equipes/editor.md` |
| Os três pacotes de modelos, fora do repositório | `/hd/home/obra/iaorg-apoio/kaykit/` |
| As fotos de trabalho da equipe do mapa, fora do repositório | `/hd/home/obra/iaorg-apoio/fotos/arena/` |

| O que vai nascer | Onde | Quem cria |
|---|---|---|
| O voto do júri do mapa, quando ele for chamado | `docs/arena/votos/mapa-rodada-<n>.md` | direção, com o júri |
| As fotos de registro, pequenas | `docs/arena/fotos/` | `acervo` |
| As fichas de observação do mapa | `docs/arena/observacoes/mapa/` | `mapa` |
| As vestes e o editor | `public/arena/vestes/`, `public/arena/editor/`, `docs/arena/EDITOR.md` | `editor` |

---

<a id="unidades"></a>
## Unidades

**A história.** No escritório, as pessoas eram personagens sentados em mesas. Na Arena, cada pessoa e cada agente é um herói no mapa, com classe e nível, e o trabalho move tropas, torres e habilidades. Os personagens já estão no repositório: seis aventureiros e quatro esqueletos, com as animações. A equipe do mapa faz uma vida simulada simples, só para julgar o mapa. O elenco de verdade vem depois.

| O que existe | Onde |
|---|---|
| A fase do roadmap | `docs/arena/roadmap/02-unidades-herois-classes-niveis.md` |
| O pedido da equipe, o júri e a régua | `docs/arena/equipes/unidades.md` |
| O que são os personagens, de onde vieram e a licença | `public/assets/kaykit/LEIAME.md` |
| Os dez personagens e os quatro arquivos de animação | `public/assets/kaykit/characters/` e `public/assets/kaykit/animations/` |
| Como carregar os personagens e tocar os clipes | `public/avatars.js` |
| A classe pelo tipo de commit: classe, personagem, cor e significado | `public/arquetipos.js` |
| Ideias antigas de encenação (feitiço, conselho, criatura), como matéria-prima | `docs/rpg/INTERFACES.md`, seções 3 e 4 |

| O que vai nascer | Onde | Quem cria |
|---|---|---|
| O elenco | `public/arena/elenco/` | `unidades` |
| O catálogo de cada unidade e efeito | `docs/arena/ELENCO.md` | `unidades` |

---

<a id="partida"></a>
## Partida

**A história.** A direção trouxe uma tabela de 14 linhas: o commit vira onda, o teste que falha vira tropa adversária, o objetivo é o Núcleo. Antes dela havia outra língua, a do RPG (feitiço, criatura, golpe), que foi substituída. Sobraram dela regras de experiência e nível, pela metade, que servem de matéria-prima. As regras da Arena ainda não foram escritas.

| O que existe | Onde |
|---|---|
| A tabela "O trabalho vira a partida" | `docs/arena/DIRECAO.md` |
| A fase do roadmap: a tabela linha a linha e o que falta nela | `docs/arena/roadmap/03-partida-e-sistemas.md` |
| O pedido da equipe, o júri e a régua | `docs/arena/equipes/partida.md` |
| O contrato proposto: eventos que entram, lances que saem, gravação | `docs/arena/INTERFACES.md` |
| Os eventos de trabalho que já existem | `docs/mundos/CONTRATO.md` |
| A língua antiga, do RPG: o que mudou de nome | `docs/rpg/VISAO.md` |
| "Seu jeito vira o mundo": o desenho original e a fase | `docs/mundos/SEU-JEITO.md` e `docs/arena/roadmap/05-seu-jeito-vira-o-mundo.md` |
| Regras de experiência e nível, pela metade (o teste falha em 7 verificações) | `public/rpg.js`, `server/rpg.js`, `scripts/test-rpg.mjs` |
| A classe pelo tipo de commit | `public/arquetipos.js` |
| A planta como dados: rotas, torres, quartéis, travessias, covas | `public/arena/planta.js` |

| O que vai nascer | Onde | Quem cria |
|---|---|---|
| As regras puras | `public/arena/partida/` | `partida` |
| O teste e o simulador em texto | `scripts/test-partida.mjs`, `scripts/simular-partida.mjs` | `partida` |
| A tabela pública das regras | `docs/arena/PARTIDA.md` | `partida` |

---

<a id="dados"></a>
## Dados

**A história.** A espinha de dados foi a primeira coisa que ficou pronta e é a que continua valendo: a estação ao vivo do Claude Code, o plugin com sete hooks, a vitrine saneada por lista do que pode e os ganchos do servidor. Uma auditoria corrigiu nove achados, cada um com teste. Depois veio o desenho "seu jeito vira o mundo", e uma equipe começou a levar a assinatura do pedido para o código; foi parada no meio. Faltam o GitHub, o CI, a publicação, os incidentes e a mana, e falta ligar tudo à Arena.

| O que existe | Onde |
|---|---|
| A fase do roadmap | `docs/arena/roadmap/04-dados-reais-ao-vivo.md` |
| O pedido da equipe, o júri e a régua | `docs/arena/equipes/dados.md` |
| O contrato da estação e da vitrine: o que sai, o que nunca sai, as rotas, os limites | `docs/estacao/CONTRATO.md` |
| A estação no servidor | `server/station.js` |
| A vitrine no servidor | `server/vitrine.js` |
| Os ganchos do servidor (`hub.taps`, `snapshotHooks`) | `server/engine.js` |
| O hook da estação e a lista dos sete eventos | `plugins/iaorg/hooks/estacao.mjs` e `plugins/iaorg/hooks/hooks.json` |
| A skill `/iaorg:estacao` | `plugins/iaorg/skills/estacao/SKILL.md` |
| A fonte da vitrine no navegador, com dois transportes | `public/vitrine-fonte.js` |
| A assinatura do pedido, pela metade | `public/assinatura.js` |
| Os campos novos desenhados pela fila antiga | `docs/rpg/INTERFACES.md`, seção 2, e `docs/chegada/PROXIMAS-EQUIPES.md` |
| Leitura do GitHub que já existe (histórico, pedidos de mudança, CI) | `server/github.js` |
| Leitura de publicações que já existe | `server/railway.js` |
| Os testes | `scripts/test-station.mjs` e `scripts/test-vitrine.mjs` |
| O simulador da estação e a demonstração ao vivo | `scripts/simular-estacao.mjs`, `scripts/demo-ao-vivo.mjs`, `scripts/empresa-demo.mjs` |
| A explicação para quem usa | `README.md`, seções 14.3 e 14.4 |
| A ficha: a linha de comando sem login | `docs/arena/observacoes/dados/2026-12-01-direcao-linha-de-comando-sem-login.md` |

| O que vai nascer | Onde | Quem cria |
|---|---|---|
| O servidor da partida e as gravações | `server/arena/` | `dados` |
| As fontes do navegador | `public/arena/fontes/` | `dados` |
| Os testes novos | `scripts/test-assinatura.mjs`, `scripts/test-arena-servidor.mjs` | `dados` |
| As fontes, as rotas e os limites da Arena | `docs/arena/DADOS.md` | `dados` |

---

<a id="historia"></a>
## História

**A história.** O dono pediu a trajetória real da empresa narrada e aberta ao público na internet, em tempo real, e um enredo no comando de tudo o que se move, para ser visto em poucos minutos. A direção respondeu com três coisas: a campanha (cada objetivo é uma partida; as partidas são os capítulos), o narrador (a crônica ao vivo, na língua do jogo) e os melhores momentos (uma reprise dirigida, que é o que o visitante vê primeiro). Da fila antiga sobrou um começo de narrador, com uma voz por mundo, que não carrega.

| O que existe | Onde |
|---|---|
| O que a direção pede: campanha, narrador, melhores momentos, ao vivo | `docs/arena/DIRECAO.md`, seção "A nossa história" |
| A fase da campanha e da história real | `docs/arena/roadmap/06-campanha-e-historia-real.md` |
| A fase do narrador, dos melhores momentos e da reprise | `docs/arena/roadmap/07-narrador-melhores-momentos-reprise.md` |
| Os pedidos das três equipes, com júri e régua | `docs/arena/equipes/historia.md`, `docs/arena/equipes/campanha.md`, `docs/arena/equipes/reprise.md` |
| O começo de narrador da fila antiga, pela metade | `public/narrativa/index.js` |
| O pedido antigo de narrativa (cancelado), como matéria-prima | `docs/rpg/equipes/narrativa.md` |
| O que aconteceu em 30/11/2026, a matéria do primeiro capítulo | `docs/chegada/RETOMAR.md` |
| Os 24 commits do ramo | `git log --oneline origin/main..HEAD` |

| O que vai nascer | Onde | Quem cria |
|---|---|---|
| O narrador | `public/arena/historia/`, `scripts/test-narrador.mjs`, `docs/arena/NARRADOR.md` | `historia` |
| O glossário dos nomes originais | `docs/arena/GLOSSARIO.md` | `historia` |
| A campanha e os capítulos | `public/arena/campanha/`, `scripts/capitulos.mjs`, `scripts/test-campanha.mjs`, `docs/arena/CAMPANHA.md` | `campanha` |
| O diretor, a linha do tempo e os melhores momentos | `public/arena/diretor/`, `scripts/gravar-reprise.mjs`, `scripts/test-reprise.mjs`, `docs/arena/REPRISE.md` | `reprise` |

---

<a id="interface"></a>
## Interface

**A história.** A interface antiga tinha um diário, um seletor de mundo e etiquetas sobre os personagens. O dono reprovou: a interação não passava de falas. A direção pede a tela de espectador do gênero (barra do topo com o relógio, minimapa, registro de eventos, painel do herói, câmera de espectador) e o que fazer nela: seguir um herói, rever um momento, marcar um ponto, aplaudir, trocar de câmera. Do celular ao telão. A acessibilidade e as línguas entram aqui.

| O que existe | Onde |
|---|---|
| O que cada um pode fazer na tela | `docs/arena/DIRECAO.md`, seção "O que cada um pode fazer na tela" |
| A fase da interface de espectador | `docs/arena/roadmap/08-interface-de-espectador.md` |
| A fase da interação | `docs/arena/roadmap/09-interacao.md` |
| A fase da acessibilidade e das línguas | `docs/arena/roadmap/21-acessibilidade-e-linguas.md` |
| Os pedidos das equipes, com júri e régua | `docs/arena/equipes/interface.md` e `docs/arena/equipes/acesso.md` |
| As regras de desenho do projeto | `DESIGN.md` |
| A interface antiga, reprovada, que fica como está | `public/mundo.html`, `public/mundo.css`, `public/mundo.js` |
| O pedido antigo de interface (cancelado), como matéria-prima | `docs/rpg/equipes/interface.md` |
| As telas de ajuste que já existem (mundo, vitrine, minha estação) | `public/mundos-ui.js` |

| O que vai nascer | Onde | Quem cria |
|---|---|---|
| A interface de espectador | `public/arena/hud/`, `docs/arena/HUD.md` | `interface` |
| A descrição em texto, o teclado e as línguas | `public/arena/acesso/`, `public/arena/idiomas/`, `scripts/test-idiomas.mjs`, `docs/arena/ACESSIBILIDADE.md` | `acesso` |

---

<a id="som"></a>
## Som

**A história.** O dono pediu uma experiência que envolva por inteiro, com pessoas da equipe responsáveis pela trilha sonora. A fila antiga começou um motor de áudio por síntese, sem nenhum arquivo de som, com uma trilha por mundo; foi parada com o motor pela metade e sem nada tocando. Agora a trilha é uma só, a da Arena, e cada lance tem o seu som.

| O que existe | Onde |
|---|---|
| A fase do roadmap | `docs/arena/roadmap/10-trilha-e-som.md` |
| O pedido da equipe, o júri e a régua | `docs/arena/equipes/som.md` |
| O motor de áudio da fila antiga, pela metade | `public/som/motor.js` e `public/som/teoria.js` |
| O pedido antigo de som (cancelado), como matéria-prima | `docs/rpg/equipes/som.md` |

| O que vai nascer | Onde | Quem cria |
|---|---|---|
| A trilha e os efeitos | `public/arena/som/` | `som` |
| O medidor de áudio sem tela | `scripts/ouvir-arena.mjs` | `som` |
| A ficha da trilha e as medidas | `docs/arena/SOM.md` | `som` |
| Os WAVs de conferência, fora do repositório | `/hd/home/obra/iaorg-apoio/som/` | `som` |

---

<a id="desempenho"></a>
## Desempenho

**A história.** Os mundos antigos tinham um orçamento por mundo. O site reprovado baixava 6,2 MB até o primeiro mundo, contra uma meta de 2,5 MB. Para a Arena, o pedido do mapa fixou o orçamento do modo leve e a regra de que o modo pesado nunca liga sozinho. As medidas do mapa estão nos três votos; ainda não há aparelho fraco de referência.

| O que existe | Onde |
|---|---|
| A fase do roadmap | `docs/arena/roadmap/11-desempenho.md` |
| O pedido da equipe, o júri e a régua | `docs/arena/equipes/desempenho.md` |
| O orçamento do modo leve do mapa (600 chamadas de desenho, 600 mil triângulos) e o teto de 4 MB dos modelos | `docs/arena/equipes/mapa.md` |
| As metas antigas de carga (3 s em 4G, 2,5 MB) | `docs/rpg/COMITE.md`, head 8 |
| A medida antiga de 6,2 MB | `docs/chegada/RETOMAR.md` |
| O orçamento dos mundos antigos | `docs/mundos/CONTRATO.md`, seção 4 |

| O que vai nascer | Onde | Quem cria |
|---|---|---|
| O medidor e o guarda de orçamento | `scripts/medir-arena.mjs`, `scripts/orcamento-arena.mjs`, `public/arena/medidor/` | `desempenho` |
| Os orçamentos, o aparelho de referência e a tabela de medidas | `docs/arena/DESEMPENHO.md` | `desempenho` |

---

<a id="privacidade"></a>
## Privacidade

**A história.** Desde o começo a regra é a mesma: quem decide o que aparece é a pessoa, e o que é estratégico nunca sai da empresa. A vitrine é montada por lista do que pode sair. Uma auditoria corrigiu nove achados. Com a Arena aparece um risco novo: sem vazar texto nenhum, a partida mostra hora, volume, rotas e incidentes, e disso se deduz muita coisa.

| O que existe | Onde |
|---|---|
| A fase do roadmap, com o épico do vazamento por dedução | `docs/arena/roadmap/12-privacidade-e-seguranca.md` |
| O pedido da equipe, o júri e a régua | `docs/arena/equipes/privacidade.md` |
| O que sai e o que nunca sai, hoje | `docs/estacao/CONTRATO.md` |
| Pública e interna, campo por campo (proposta) | `docs/arena/INTERFACES.md`, seção 6 |
| Os testes com a empresa de segredos | `scripts/test-station.mjs` e `scripts/test-vitrine.mjs` |
| A política de segurança do projeto base | `SECURITY.md` |
| A página de privacidade do produto base | `public/privacidade.html` |

| O que vai nascer | Onde | Quem cria |
|---|---|---|
| A lista do que pode sair e o texto de privacidade | `docs/arena/PRIVACIDADE.md` | `privacidade` |
| O modelo de ameaças | `docs/arena/AMEACAS.md` | `privacidade` |
| O teste de vazamento e os ataques | `scripts/test-vazamento.mjs`, `scripts/atacar-arena.mjs` | `privacidade` |

---

<a id="interna"></a>
## Interna

**A história.** A versão com login foi posta de pé em 30/11/2026, presa nesta máquina, e a equipe foi parada antes de conferir. Em 01/12/2026 a medida mostrou que ela está de pé, mas não responde: o aplicativo escuta numa porta e a publicação aponta para outra. É na interna que o dono vai ver a Arena pela primeira vez, com o trabalho real dele.

| O que existe | Onde |
|---|---|
| A fase do roadmap, com o estado medido | `docs/arena/roadmap/13-versao-interna.md` |
| O pedido da equipe, o júri e a régua | `docs/arena/equipes/interna.md` |
| A ficha: os contêineres de pé e o aplicativo sem responder | `docs/arena/observacoes/interna/2026-12-01-direcao-conteiner-sem-saude.md` |
| A sobreposição da interna e o script, não gravados no git | `docker-compose.interna.yml` e `scripts/interna.sh` |
| A base sobre a qual ela sobe | `docker-compose.yml`, `Dockerfile`, `.env.example`, `keycloak/` |
| O login no servidor | `server/auth.js` |
| O pedido antigo da interna (cancelado), como matéria-prima | `docs/rpg/equipes/interna.md` |
| A cópia limpa do ramo, de onde a imagem sai, fora do repositório | `/hd/home/obra/iaorg-interna/` |

| O que vai nascer | Onde | Quem cria |
|---|---|---|
| A câmera que entra pelo login | `scripts/foto-interna.mjs` | `interna` |
| Como o dono usa | `docs/arena/INTERNA.md` | `interna` |
| As cópias de segurança, fora do repositório | `/hd/backup/iaorg-interna/` | `interna` |

---

<a id="publica"></a>
## Pública

**A história.** Em 30/11/2026 o site público foi ao ar com os mundos antigos (às 21h35 já estava no ar). Naquela noite o dono viu e reprovou; o portão foi fechado no commit das 21h48. O site foi fechado por um portão na montagem: publica só uma página vazia, e só o dono reabre, depois de ver. A ponte que levaria o ao vivo para fora nunca passou de um esqueleto. O que o visitante vai ver primeiro, quando abrir, são os melhores momentos da nossa história.

| O que existe | Onde |
|---|---|
| A fase da versão pública | `docs/arena/roadmap/14-versao-publica.md` |
| A fase do lançamento | `docs/arena/roadmap/22-lancamento.md` |
| Os pedidos das equipes, com júri e régua | `docs/arena/equipes/plataforma.md` e `docs/arena/equipes/lancamento.md` |
| O portão, com o motivo do fechamento | `mundos/portao.json` |
| A montagem do site e a configuração da hospedagem | `mundos/build.mjs` e `mundos/netlify.toml` |
| O que é o site público | `mundos/LEIAME.md` |
| O esqueleto do publicador da ponte | `server/ponte.js` |
| O desenho da ponte, que continua valendo | `docs/rpg/INTERFACES.md`, seção 9 |
| O pedido antigo da pública (cancelado), como matéria-prima | `docs/rpg/equipes/publica.md` |
| A ficha: o portão fechado, visto de fora | `docs/arena/observacoes/publica/2026-12-01-direcao-portao-fechado.md` |
| As fotos do site reprovado, no ar e local, fora do repositório | `/hd/home/obra/iaorg-apoio/fotos/publica/` |

| O que vai nascer | Onde | Quem cria |
|---|---|---|
| A ponte no site e o teste | `mundos/netlify/functions/`, `scripts/test-ponte.mjs` | `plataforma` |
| A vigia e o passo a passo de operação | `scripts/vigia-arena.mjs`, `docs/arena/OPERACAO.md` | `plataforma` |
| Os materiais de lançamento | `docs/arena/lancamento/` | `lancamento` |

---

<a id="custos"></a>
## Custos

**A história.** A conta do mês foi estimada em 30/11/2026 em três versões: enxuta, sempre no ar para o time e aberta ao mundo. A recomendação é ficar na enxuta até o time querer entrar. Três pontos ficaram por confirmar.

| O que existe | Onde |
|---|---|
| As três versões, de onde saem os números e o que falta confirmar | `docs/chegada/CUSTOS.md` |
| A fase de plataforma, custos e operação | `docs/arena/roadmap/15-plataforma-custos-operacao.md` |
| O pedido da equipe da plataforma | `docs/arena/equipes/plataforma.md` |

---

<a id="testes"></a>
## Testes

**A história.** O projeto base tinha sete testes sem rede e um CI. A chegada acrescentou os testes da estação e da vitrine. O CI só roda na `main` e em Pull Request, e o ramo não tem Pull Request: nada o confere sozinho. Os arquivos pela metade deixaram dois testes falhando na pasta de trabalho.

| O que existe | Onde |
|---|---|
| A fase do roadmap | `docs/arena/roadmap/16-testes-e-ci.md` |
| O pedido da equipe, o júri e a régua | `docs/arena/equipes/testes.md` |
| O CI de hoje | `.github/workflows/ci.yml` |
| Os testes que passam | `scripts/test-station.mjs`, `scripts/test-access.mjs`, `scripts/test-customer.mjs`, `scripts/test-routines.mjs`, `scripts/test-whatsapp-ads.mjs`, `scripts/test-social-images.mjs`, `scripts/test-economy.mjs`, `scripts/test-workbench.mjs` |
| Os testes que falham na pasta de trabalho | `scripts/test-vitrine.mjs` (2 conferências) e `scripts/test-rpg.mjs` (7 verificações) |
| A ficha: o estado dos testes | `docs/arena/observacoes/testes/2026-12-01-direcao-testes-na-pasta-de-trabalho.md` |

| O que vai nascer | Onde | Quem cria |
|---|---|---|
| O comando único e os guardas | `scripts/conferir.mjs`, `scripts/guardas/` | `testes` |
| A fumaça e as fotos de regressão | `scripts/test-arena-fumaca.mjs`, `scripts/fotos-de-regressao.mjs` | `testes` |
| O que cada conferência garante | `docs/arena/TESTES.md` | `testes` |

---

<a id="biblioteca"></a>
## Biblioteca

**A história.** O projeto base é de outro autor, público, com licença MIT. O nosso trabalho vive num ramo do repositório dele, 24 commits à frente da `main`. Abrir o Pull Request e escolher o nome público são decisões do dono. A ideia de qualquer pessoa colar o próprio repositório e ver a própria história já funcionava na página antiga e será refeita para a Arena.

| O que existe | Onde |
|---|---|
| A fase do roadmap | `docs/arena/roadmap/18-biblioteca-e-codigo-aberto.md` |
| O pedido da equipe, o júri e a régua | `docs/arena/equipes/biblioteca.md` |
| A licença do código e a nota sobre materiais de terceiros | `LICENSE` |
| As regras da casa: contribuição, conduta, segurança | `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md` |
| O modelo de proposta e os donos de código | `.github/PULL_REQUEST_TEMPLATE.md` e `.github/CODEOWNERS` |
| As dependências e a versão do Three.js (0.160) | `package.json` |
| A reprise de repositório público da página antiga (função `reprise`) | `public/mundo.js` |

| O que vai nascer | Onde | Quem cria |
|---|---|---|
| O pacote | `pacotes/` | `biblioteca` |
| Como instalar e os créditos de terceiros | `docs/arena/BIBLIOTECA.md`, `docs/arena/CREDITOS.md` | `biblioteca` |

---

<a id="multiempresa"></a>
## Multiempresa

**A história.** O projeto base já separa as empresas, e a vitrine já tem endereço e configuração por empresa. Outras empresas contarem a própria história na Arena é para depois do nosso lançamento.

| O que existe | Onde |
|---|---|
| A fase do roadmap | `docs/arena/roadmap/19-multiempresa.md` |
| O pedido da equipe, o júri e a régua | `docs/arena/equipes/multiempresa.md` |
| Como o projeto base separa as empresas | `server/companies.js` |
| A configuração da vitrine por empresa | `server/vitrine.js` |

| O que vai nascer | Onde | Quem cria |
|---|---|---|
| A separação na Arena, o teste e o documento | `server/multiempresa/`, `scripts/test-multiempresa.mjs`, `docs/arena/MULTIEMPRESA.md` | `multiempresa` |

---

<a id="decisoes"></a>
## Decisões do dono

Só o que está registrado. Nada deduzido.

| Quando | A decisão | Onde está registrada |
|---|---|---|
| 30/11/2026, à noite (portão fechado às 21h48) | A versão pública foi reprovada. O site fica fechado e só reabre com o OK dele, depois de ele ver | `docs/chegada/RETOMAR.md` (seção da direção nova) e `mundos/portao.json` |
| 30/11/2026 | A Arena das Três Rotas é o único mapa aprovado: nível de detalhe maior, código refeito do zero | `docs/chegada/RETOMAR.md` |
| 30/11/2026 | A trajetória real da empresa, narrada no mapa e aberta ao público na internet; um enredo no comando de tudo o que se move, para ser visto em poucos minutos | `docs/chegada/RETOMAR.md` |
| 30/11/2026 | Nota mínima de 9,5, votada pela equipe de cada head; abaixo disso, refaz. Sem pressa: qualidade | `docs/arena/DIRECAO.md` (decisões 5 e 7) |
| 30/11/2026 | As sete decisões da direção de jogo | `docs/arena/DIRECAO.md`, seção "Decisões" |
| 30/11/2026 | Uma equipe por vez (fila indiana) | `docs/chegada/RETOMAR.md` |
| 30/11/2026 (registrado às 23h45) | Autorizou baixar os três pacotes de modelos de licença livre | `docs/arena/equipes/mapa.md` e `docs/chegada/RETOMAR.md` |
| 01/12/2026 | O método de trabalho: acervo no feitio de documentário, um tópico para cada assunto; o que se nota na passagem de uma tela para outra vai para o tópico certo; refazer até ser excelente; roadmap enorme e sempre em dia; nenhuma equipe com o desenho pela metade | `docs/arena/METODO.md` e `docs/arena/ROADMAP.md` |

As decisões que ainda são dele estão em `docs/arena/ROADMAP.md`, seção "O que só o dono decide". O registro único, com data e frase de cada decisão (`docs/arena/DECISOES.md`), vai nascer pela equipe do acervo.

---

<a id="reprovado"></a>
## O que foi reprovado e por quê

Guardar o que foi reprovado evita repetir. A cada rodada de voto reprovada, a equipe do acervo acrescenta uma linha aqui, com as fotos e as três correções pedidas.

| O quê | Quando | Por quê | Onde está a prova |
|---|---|---|---|
| A versão pública com os mundos antigos | 30/11/2026, à noite, pelo dono | não tinha qualidade para ser pública; foi publicada com pressa | `docs/chegada/RETOMAR.md`; `mundos/portao.json`; fotos em `/hd/home/obra/iaorg-apoio/fotos/publica/` |
| O escritório como palco | 30/11/2026, pelo dono | um piso quadriculado tomado de mesas, com o mundo miúdo lá atrás: a parte bonita ficava distante e a parte próxima não prendia o olho | `docs/arena/DIRECAO.md`, seção "O que foi reprovado, e por quê" |
| A interação | 30/11/2026, pelo dono | só de leitura, com falas e rótulos e nenhuma ação ao alcance de quem assiste | `docs/arena/DIRECAO.md` |
| O processo de publicar uma primeira versão para cumprir prazo | 30/11/2026, pelo dono | ele prefere qualidade à pressa | `docs/arena/DIRECAO.md` |
| Os outros cinco mundos como produto | 30/11/2026, pelo dono | só a Arena prestava | `docs/chegada/RETOMAR.md`; as fotos em `docs/chegada/fotos/`; a crítica de arte em `docs/mundos/DIRECAO-DE-ARTE.md` |
| Quinze equipes disparadas ao mesmo tempo | 30/11/2026, 21h25 a 21h32 | o ritmo de uso subiu depressa demais e todas foram paradas no meio, deixando arquivos pela metade; desde então, uma equipe por vez | `docs/chegada/RETOMAR.md`; `docs/arena/roadmap/00-a-espinha-que-ja-existe.md`, épico B |
| A primeira entrega do mapa novo | 01/12/2026, cerca de 01h30, no voto dos quatro papéis que construíram (mediana 8,25) | a mata do nosso lado repete o mesmo modelo de árvore; o relevo quase não aparece na câmera inclinada; grama saturada, sombras em faixas e um pico de triângulos ao refazer a sombra | `docs/arena/votos/mapa-rodada-1.md`; fotos `final-…` em `/hd/home/obra/iaorg-apoio/fotos/arena/` |
| A segunda rodada do mapa | 01/12/2026, 02h41, no pré-voto dos quatro papéis que construíram (mediana 8,8) | a mata do lado adversário ainda era o cone recolorido; o celular em pé mostrava o mapa em só 45% da altura; o fim de tarde escuro e marrom e os degraus da selva invisíveis de longe. Correções pedidas: a mata do lado adversário, o celular em pé, a luz do fim de tarde e o relevo de longe | `docs/arena/votos/mapa-rodada-2.md`; fotos `r2-final-…` em `/hd/home/obra/iaorg-apoio/fotos/arena/` |
| A terceira rodada do mapa | 01/12/2026, 05h20, no pré-voto dos quatro papéis que construíram (mediana 9,15; 9,0 pela conta de `equipes/LEIA.md`) | a mata do lado adversário rala nos blocos internos; o fim de tarde sem contraluz e a noite sem brasa; a tropa de distância média pesada. Correções pedidas: mata do lado adversário mais densa e passagem gradual no rio; luz do fim de tarde e da noite; tropa de distância média | `docs/arena/votos/mapa-rodada-3.md`; fotos `r3-final-…` em `/hd/home/obra/iaorg-apoio/fotos/arena/` |
| Dar por "no ar" a versão interna sem conferir | visto em 01/12/2026 | os contêineres estavam de pé, mas o aplicativo não respondia | `docs/arena/observacoes/interna/2026-12-01-direcao-conteiner-sem-saude.md` |

---

<a id="fora"></a>
## Fora do repositório

O que é grande, o que é de trabalho e o que é interno não entra no git.

| O quê | Onde |
|---|---|
| A pasta de apoio | `/hd/home/obra/iaorg-apoio/` |
| As fotos de trabalho, uma pasta por equipe e por rodada | `/hd/home/obra/iaorg-apoio/fotos/` |
| Os três pacotes de modelos de licença livre, com a licença de cada um | `/hd/home/obra/iaorg-apoio/kaykit/` |
| Uma cópia de `public/` feita em 30/11/2026 pela fila antiga (para que serve hoje: a confirmar) | `/hd/home/obra/iaorg-apoio/base/` |
| A cópia limpa do ramo, de onde sai a imagem da versão interna | `/hd/home/obra/iaorg-interna/` |
