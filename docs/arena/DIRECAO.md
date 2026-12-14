# IAORG Arena: direção de jogo

Decidida em 30/11/2026, depois de o dono do produto reprovar a versão pública. Vale por cima de `docs/rpg/VISAO.md` onde os dois discordarem.

## Direção do dono, 01/12/2026, 21h20: o que se joga é o nosso trabalho (vale por cima de todo o resto deste arquivo)

Resumo nosso do recado do dono, depois de ver os vídeos. A Arena melhorou bastante, mas, do jeito que está, o que se vê é uma empresa fazendo a sua versão do jogo de referência, e não é para a Arena sair copiando os jogos em geral: o esforço deixa as regras do jogo de referência e vai para a mecânica que nasce do nosso trabalho real. Esse jogo dispensa apresentação, e por isso mesmo o pouco da mecânica dele que já vinha entrando agradou ao dono; já da empresa e do que ela faz ninguém ouviu falar; a vitrine, então, é dela: é a empresa que quem assiste precisa descobrir. E, a partir de agora, o dono quer a direção (o Claude) em campo, como mais um do time.

O que isso decide:

1. **A língua do gênero é o palco, não o assunto.** O mapa de três rotas, as torres, o rio e o Guardião ficam: são o que todo mundo reconhece e o que prende o olho. Mas o que acontece em primeiro plano são as nossas ações de verdade, com nome, cara e regra próprios. A onda de commit e a torre do marco viram pano de fundo.
2. **Quem assiste sai sabendo quem somos e como trabalhamos.** Cada ação nossa, na primeira vez que aparece, se explica numa linha na tela ("o dono manda pelo celular; a direção divide o trabalho em equipes de especialistas"). O critério do voto: alguém de fora consegue contar, depois de três minutos, o que essa empresa faz e como.
3. **A direção (o Claude) entra no jogo como personagem**, ao lado do dono: com o que faz de verdade (planejar, convocar equipes, julgar fotos, medir, gravar e enviar, esperar o ritmo da janela), não com golpes de herói.
4. **Nada é inventado.** Cada ação vem de um fato real com hora. Texto de mensagem, de pedido ou de cliente nunca aparece: só o tipo, a força e o resultado.
5. **A versão pública mostra o tipo da ação, nunca o conteúdo.** Nome, rosto e marca só na versão interna, até o dono aprovar.

### As nossas ações, como mecânicas (proposta da direção; o roteiro dá o nome final e a cena)

| Ação real | O que se vê na Arena | De onde vem o fato |
|---|---|---|
| A ordem do dono (mensagem dele, muitas vezes por voz, do celular) | a voz desce sobre a praça; o estandarte da ordem sobe com a força da mensagem; o rosto dele no topo | mensagem digitada, só a assinatura (força, tamanho, intenção) |
| A reação do dono a uma entrega | aprova: o sol abre sobre a obra; reprova: o chão treme e a obra volta para a forja; pede mais: o estandarte sobe de novo | a primeira mensagem dele depois da entrega, classificada aqui na máquina |
| O plano da direção | o Claude abre o quadro do plano na praça; os passos acendem um a um | a lista de passos da sessão |
| A convocação de uma equipe | o Claude ergue o santuário; sai um esquadrão de especialistas, cada um com o emblema do seu papel, e marcha para a frente da equipe | cada equipe de agentes chamada: frente, número de papéis, modelo |
| A equipe trabalha e volta | forja (código), mesa de mapas (roteiro e documentos), tripé (fotos), instrumento (medida); a volta traz o resultado | a equipe termina: entregou ou caiu, e a nota do pré-voto |
| O júri | o tribunal na cova do rio: quatro juízes erguem placas com as notas; a mediana aparece; com 9,5 o marco cai; abaixo, a equipe volta para a forja | os votos, com hora e nota |
| A captura de tela | um drone de captura fotografa; os outros esperam na fila, no ar, um por vez | cada captura |
| A medida contra a referência | a régua: um instrumento varre o quadro e mostra o número ao lado do da referência | cada medida |
| Os testes | o campo de provas: alvos acesos (passa) ou apagados (falha) | cada bateria de testes |
| O envio ao git (dois remotos) | dois faróis acendem nas bordas do mapa | cada envio |
| A energia (janela de 5 horas e contas) | a ampulheta e os cristais das contas sobre a base; quando o ritmo pede, a ampulheta segura; o cristal que esvazia, o dono troca | as leituras do controle de ritmo e as trocas de conta |
| O travamento da máquina, o reinício do aplicativo | o Guardião do rio (incidente) | os incidentes, com hora |
| A entrega ao dono | o mensageiro corre até o dono, com o vídeo | cada arquivo enviado a ele |
| O recado do chat geral | o arauto chega com a ordem de outra frente | cada recado entre sessões |
| O portão do site | o portão da base, fechado até o dono abrir | o estado do portão |
| A interação de negócio (cliente, fornecedor, operadora) | chega ao portão como carta selada; vai à equipe especialista; a resposta volta ao dono; só sai com o OK dele | item 38 da fila: desenho primeiro; dados depois, só na versão interna |

### Personagens fixos do mundo (NPC), por ordem do dono em 01/12/2026, 22h20

Nem todo mundo da equipe deixa rastro em git ou em sessão. Quem o dono apresentar assim entra como **NPC**: personagem fixo de todos os mundos, com nome, rosto e papel próprios, lidos da pasta local (`elenco-npcs.json`), e nunca com ação inventada a partir de dados.

- **A convocadora:** em todos os mundos, uma figura que marca presença, com um feitio próprio em cada um, escrito pelo roteirista com respeito e aprovado pelo dono. Na Arena, a direção decide e planeja, e é a convocadora quem põe a decisão em marcha: soa o chamado no santuário, recebe a carta selada no portão e entrega cada caso à equipe especialista.
- Outras pessoas apresentadas pelo dono entram no elenco, na base, com nome e rosto; o papel de cada uma é o que ele disser.
- Na versão pública, NPC aparece só como papel ("a convocadora"), sem nome nem rosto, até o dono e a própria pessoa aprovarem.

**O contrato dos dados** (para a equipe de dados, a da partida e a do elenco): a gravação passa a ter envelopes destes tipos, além dos do trabalho: `ordem`, `reacao`, `plano`, `convocacao`, `equipe_volta`, `juri`, `captura`, `medida`, `teste`, `envio_git`, `energia`, `troca_de_conta`, `entrega`, `recado`, `portao`, `interacao_negocio`, e o `incidente` que já existe. A partida devolve cada um como lance `acao`, com o campo `acao` igual ao tipo, os campos do envelope e a `causa`, sem traduzir para mecânica do jogo. Só números, opções de lista e códigos opacos.

## O que foi reprovado, e por quê

- **O escritório:** um piso quadriculado tomado de mesas, com o mundo miúdo lá atrás. A parte bonita ficava distante e a parte próxima não prendia o olho.
- **A interação:** só de leitura, com falas e rótulos e nenhuma ação ao alcance de quem assiste.
- **O processo:** publicar uma primeira versão para cumprir prazo.

O único mapa aprovado foi a **Arena das Três Rotas**. O pedido: um nível de detalhe maior, o código refeito do zero, e a trajetória real da empresa narrada e aberta ao público na internet, em tempo real.

## Decisões

1. **O jogo é um mapa só, a Arena, na tela inteira.** Sem plataforma, sem mesas. As pessoas e os agentes vivem no mapa.
2. **A língua é a do gênero de arena de três rotas**, que o dono do produto conhece a fundo. Quem joga entende sem explicação: o mapa em diagonal, as rotas, o rio, as torres, a selva, a barra do topo com o relógio, o minimapa, o registro de eventos, o painel do herói, a câmera de espectador. O acabamento é julgado por esse olho.
3. **Tudo o que se move aconteceu no trabalho.** Nenhum combate inventado.
4. **Tudo original.** As convenções do gênero são livres. Nomes, heróis, itens, criaturas, o desenho exato de um mapa e a arte de qualquer jogo existente são proibidos.
5. **Nota mínima de 9,5**, votada pela equipe de cada head. Abaixo disso, refaz.
6. **Nada vai a público antes de o dono ver e aprovar.** O portão do site (`mundos/portao.json`) fica fechado.
7. **Sem pressa.** Uma equipe por vez, com rodadas de fotos e crítica.
8. **Faixa do total do minuto (14/12/2026):** até 12 lances por minuto, contando as nossas ações e o fundo, é a faixa medida para a gravação de verdade e para os meses simulados. A demonstração com ações fica fora por regra escrita: ela mostra o gênero inteiro em poucos minutos (pior minuto 31). Não é teto no código (as ações que decidem nunca esperam); a medida se repete na gravação de verdade a cada rodada do júri.

## A partida na versão 4: pedidos abertos (14/12/2026)

A versão padrão segue a 3. A 4 (as nossas ações) não passou no júri: 8,5 na rodada 8, e o conserto feito depois dela ainda não foi julgado.

- **Aos dados (quem emite as ações):** o fecho do júri com as `notas` (ou os votos antes, com `juiz`) e com `id`; a `equipe_volta` da equipe julgada antes do fecho, com a mesma equipe e frente; o plano com `abre`, ou com `id` por plano.
- **À gravação de verdade, quando tocar na 4:** `dono`, `acoes: true` e `roteiro: true` na configuração.
- **Antes de a partida ir ao público:** o eco ao fundo ainda leva o herói, e pela regra do mesmo fato se liga à ação anônima ao lado. Falta decidir o que a vitrine mostra (júri de privacidade).
- **Ao elenco:** a guarda chega como `adversarias_surgem` e sai como `adversarias_abatidas` com `guarda: true`; a tropa que nasce fica 8 s na tela antes de qualquer mudança (regra 26): isso é da tela.

## O mapa

- **Planta:** o mapa é um quadrado visto em diagonal. A nossa base fica embaixo, à esquerda; a base adversária, em cima, à direita. Três rotas: a de cima sobe pela esquerda e cruza o topo; a do meio corta em diagonal; a de baixo corre pela base e sobe pela direita. O rio cruza o mapa na outra diagonal, com duas travessias por rota e duas covas, uma de cada lado do meio.
- **Construções:** em cada lado, três torres por rota, um quartel por rota no alto da base, duas torres guardando o Núcleo e a fonte atrás dele. As bases ficam em terreno alto, com rampas.
- **Selva:** entre as rotas, com trilhas, clareiras e acampamentos. As árvores são paredes: definem os caminhos.
- **Dois lados, duas paletas:** o nosso lado é vivo (verdes, ouro, pedra clara, água limpa); o lado adversário é gasto (cinza, roxo, brasa, árvores secas). A passagem acontece no rio.
- **Detalhe:** terreno com relevo, degraus e barrancos; chão que varia (grama, terra batida nas rotas com as bordas gastas, pedra nas bases); rio com água animada, espuma nas margens, pedras e pontes; floresta densa com várias espécies e vento; ruínas, estátuas, lampiões, estandartes, cercas, carroças; fumaça nos acampamentos; pássaros e vaga-lumes.
- **Luz:** sol com sombra macia; dia e noite pelo relógio de verdade; névoa leve no fundo; brilho só onde há significado (fonte, Núcleo, habilidades).
- **Câmera:** de espectador, em perspectiva, inclinada. Livre para arrastar e aproximar; o modo diretor segue a ação sozinho; o clique no minimapa leva ao lugar.

## O trabalho vira a partida

| No trabalho | Na partida |
|---|---|
| pessoa ou agente | um **herói**, com classe (o que mais faz) e nível |
| frente de trabalho ou projeto | uma **rota** |
| commit | uma **onda de tropas** que sai do quartel e marcha pela rota do projeto; o tamanho da onda é o tamanho do commit e o tipo de tropa é o tipo do commit |
| teste que falha, tarefa travada | **tropas adversárias** que avançam pela rota |
| teste que passa, correção | o herói e a torre abatem as tropas adversárias |
| pedido ao Claude | uma **habilidade** do herói; pedido épico é a **suprema** |
| subagentes | invocações do herói |
| tarefa concluída | uma torre adversária leva dano; marco cumprido, a torre cai |
| objetivo da empresa | o **Núcleo adversário**; objetivo cumprido, o Núcleo cai e a partida é vencida |
| auditoria, incidente | o **Guardião do rio**: o time se junta para enfrentar |
| publicação em produção | o mensageiro chega à base; fogos |
| orçamento de tokens | a **mana do time** |
| vários commits seguidos | uma sequência, anunciada pelo narrador |
| hora do dia | dia e noite no mapa |

## A nossa história

- **Campanha:** cada objetivo da empresa é uma partida. As partidas em ordem são os capítulos da nossa história.
- **Narrador:** a crônica conta a partida ao vivo, na língua do jogo. Em público, sem nenhum texto estratégico: quem está de fora acompanha a epopeia; quem está dentro sabe o que cada marco significa.
- **Melhores momentos:** uma reprise dirigida de alguns minutos, com roteiro, câmera, cortes e trilha. É o que o visitante assiste primeiro. Quando ninguém está trabalhando, o site mostra os melhores momentos da última partida, e não um time simulado.
- **Ao vivo:** a partida em curso, alimentada pelo trabalho real (estação, servidor, vitrine e ponte, que continuam valendo).

## O que cada um pode fazer na tela

- **Quem assiste:** seguir um herói; abrir o painel dele (habilidades, itens, nível, histórico); arrastar a linha do tempo da partida e rever um momento; marcar um ponto no mapa; aplaudir; trocar entre câmera livre e diretor; minimapa; modo telão.
- **Quem trabalha:** gestos do herói; chamar o time para o Guardião; comemorar a queda de uma torre.

## Motor

Um cliente novo, em `public/arena/` (página `/arena`). O Three.js continua, por ser leve e não pedir instalação, mas o resto é reescrito: terreno, água, instâncias, pós-processamento, unidades que andam pelas rotas, diretor de câmera e interface de espectador. O escritório e os outros mundos ficam como estão, sem trabalho novo.

Personagens: os aventureiros e os esqueletos que já estão no repositório (heróis e tropas adversárias). Cenário: modelos prontos de licença livre do mesmo autor, se o dono autorizar baixar; senão, por código, no estilo da Arena atual e com muito mais detalhe.

## As equipes e o voto

Cada head forma uma equipe de quatro: o head e três especialistas com olhos diferentes. Cada um vota de 0 a 10, com a prova do que viu. A nota da equipe é a mediana; passa com **9,5 ou mais e nenhum voto abaixo de 9**. Abaixo disso, a equipe diz as três correções que mais sobem a nota e quem constrói refaz.

| Head | Equipe |
|---|---|
| Mapa e arte | diretor de arte de cenário; artista de terreno e vegetação; artista de luz; um jogador veterano do gênero, que julga a leitura do mapa |
| Partida e sistemas | designer de sistemas; designer de combate legível; analista de dados do trabalho real; jogador veterano |
| História e narrador | roteirista; diretor de cinemática; redator; espectador que nunca viu o projeto |
| Interface e interação | designer de interface de espectador; designer de interação; especialista em celular e telão; jogador veterano |
| Trilha e som | compositor; desenhista de som; mixador; ouvinte de sessão longa |
| Desempenho | engenheiro de renderização; engenheiro de carga; testador em aparelho fraco; testador em aparelho forte |
| Privacidade e plataforma | engenheiro de privacidade; atacante; engenheiro de plataforma; revisor de custo |

## Ordem

1. O mapa e o motor (o que se vê primeiro).
2. As unidades e a partida, com dados simulados.
3. A interface de espectador.
4. A história, o narrador e os melhores momentos.
5. A trilha e o som.
6. O trabalho real ao vivo.
7. Voto de todas as equipes. Com 9,5 em tudo, o dono vê em privado. Só ele abre o portão.
