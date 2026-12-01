# IAORG Arena: direção de jogo

Decidida em 30/11/2026, depois de o dono do produto reprovar a versão pública. Vale por cima de `docs/rpg/VISAO.md` onde os dois discordarem.

## O que foi reprovado, e por quê

- **O escritório:** uma plataforma de ladrilhos com mesas, com o mundo pequeno ao fundo. O que era bonito ficava longe e o que ficava perto era sem graça.
- **A interação:** só conversa e etiquetas. Nada para fazer.
- **O processo:** publicar uma primeira versão para cumprir prazo.

O único mapa aprovado foi a **Arena das Três Rotas**. O pedido: mais detalhe, reprogramar tudo, a nossa história contada e acompanhada ao vivo pela internet.

## Decisões

1. **O jogo é um mapa só, a Arena, na tela inteira.** Sem plataforma, sem mesas. As pessoas e os agentes vivem no mapa.
2. **A língua é a do gênero de arena de três rotas**, que o dono do produto joga há quase 12 mil horas. Quem joga entende sem explicação: o mapa em diagonal, as rotas, o rio, as torres, a selva, a barra do topo com o relógio, o minimapa, o registro de eventos, o painel do herói, a câmera de espectador. O acabamento é julgado por esse olho.
3. **Tudo o que se move aconteceu no trabalho.** Nenhum combate inventado.
4. **Tudo original.** As convenções do gênero são livres. Nomes, heróis, itens, criaturas, o desenho exato de um mapa e a arte de qualquer jogo existente são proibidos.
5. **Nota mínima de 9,5**, votada pela equipe de cada head. Abaixo disso, refaz.
6. **Nada vai a público antes de o dono ver e aprovar.** O portão do site (`mundos/portao.json`) fica fechado.
7. **Sem pressa.** Uma equipe por vez, com rodadas de fotos e crítica.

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

## O que dá para fazer, além de conversar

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
