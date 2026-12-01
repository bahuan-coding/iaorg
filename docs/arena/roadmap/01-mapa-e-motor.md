# Fase 01 · O mapa e o motor (`AR-MAPA`)

[← Roadmap](../ROADMAP.md) · Constrói: [`mapa`](../equipes/mapa.md) · Júri e régua: [`mapa-voto`](../equipes/mapa-voto.md) · Acervo: [tópico "mapa"](../ACERVO.md#mapa)

## Objetivo

A Arena das Três Rotas inteira, na tela inteira, com o detalhe que a direção pede e um motor novo por baixo. É o que se vê primeiro, por isso vem primeiro. A fase tem três passagens: a primeira entrega o mapa com vida simulada; a segunda abre os encaixes para as outras equipes; a terceira dá o acabamento depois que as unidades de verdade estiverem em cima do mapa.

## O que o dono vê quando a fase fecha

Abre `/arena.html` e vê o mapa em diagonal, as três rotas, o rio, a selva e as duas bases, de dia ou de noite conforme a hora. Arrasta, aproxima, clica no minimapa. Os dois lados se distinguem de relance. Nada vazio, nada chapado, nada flutuando. O júri do mapa deu 9,5 ou mais.

## Estado em 01/12/2026, 05h20

- A equipe do mapa fez três rodadas da passagem 1: a primeira por volta de 01h30, a segunda gravada às 02h41 (`2c9596f`) e a terceira às 05h20 (`d866bdd`).
- **Nenhuma passou.** As três são pré-votos dos quatro papéis que construíram: medianas 8,25, 8,8 e 9,15, contra o mínimo de 9,5 ([`../votos/mapa-rodada-1.md`](../votos/mapa-rodada-1.md), [`../votos/mapa-rodada-2.md`](../votos/mapa-rodada-2.md), [`../votos/mapa-rodada-3.md`](../votos/mapa-rodada-3.md)). Pela conta de [`../equipes/LEIA.md`](../equipes/LEIA.md), seção 7, a rodada 3 dá 9,0. O júri, que não construiu, ainda não foi chamado. Pela seção 7, item 1, depois de três pré-votos seguidos abaixo de 9,5 a direção chama o júri assim mesmo: **é o próximo passo do mapa.**
- As três correções da rodada 3: mata do lado adversário mais densa e passagem gradual no rio; luz do fim de tarde e da noite; tropa de distância média.
- O que a rodada 3 diz que **não** ficou pronto: céu aberto e contraluz dourado nas copas; mata do lado adversário rala nos blocos internos; a mata muda de uma vez na margem do rio; tropa assada pesada (5.288 triângulos); dois estilos de árvore no zoom médio; brasa da moldura adversária apagada à noite. A torre que cai já tem ruína e fumaça desde a rodada 2.
- Medidas da rodada 3 (modo leve, com a partida cheia): mapa inteiro com 237 chamadas e 481 mil triângulos; no pior caso das 14 vistas, 343 chamadas e 538 mil triângulos (zoom médio, 10% de folga); quadro de sombra até 486 mil. Em placa de vídeo: 248 quadros por segundo no mapa inteiro numa placa dedicada e 73 numa integrada. Console sem erro; modelos copiados, 3,42 MB.
- O que existe: `public/arena.html`, os módulos na raiz de `public/arena/`, `public/arena/modelos/` e `scripts/foto-arena.mjs`, gravados no git como "em obra" (`2c9596f` e `d866bdd`). As fotos estão em `/hd/home/obra/iaorg-apoio/fotos/arena/` (as `r3-final-…` são as da rodada 3), ainda sem a pasta por rodada.
- Por isso a passagem 1 segue "em obra" e nada está "feito". Antes do júri, falta decidir a contagem das travessias (ver o diário).

## Épicos e itens

### Épico A · A planta

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-MAPA-001 | Mapa quadrado visto em diagonal: nossa base embaixo à esquerda, a adversária em cima à direita. | — | mapa | mapa | na foto do mapa inteiro, as bases estão nos cantos certos e a diagonal se lê sem legenda | foto "mapa inteiro" | M | em obra |
| AR-MAPA-002 | Três rotas: a de cima sobe pela esquerda e cruza o topo; a do meio corta em diagonal; a de baixo corre pela base e sobe pela direita. | AR-MAPA-001 | mapa | mapa | o jogador veterano traça as três rotas na foto de longe, sem ajuda | foto "mapa inteiro" com as rotas marcadas pelo júri | M | em obra |
| AR-MAPA-003 | O rio na outra diagonal, com duas travessias por rota e duas covas, uma de cada lado do meio. | AR-MAPA-001 | mapa | mapa | seis travessias e duas covas contadas na foto | foto "rio e cova" | M | em obra |
| AR-MAPA-004 | Bases em terreno alto, com rampas; Núcleo, duas torres do Núcleo e a fonte atrás dele. | AR-MAPA-001 | mapa | mapa | as rampas existem nas três rotas e a base se lê como lugar alto | fotos "nossa base" e "base adversária" | M | em obra |
| AR-MAPA-005 | De cada lado: três torres por rota e um quartel por rota no alto da base. | AR-MAPA-002 | mapa | mapa | 18 torres de rota, 4 torres de Núcleo e 6 quartéis contados | foto "mapa inteiro" e lista impressa da planta | M | em obra |
| AR-MAPA-006 | Selva entre as rotas, com trilhas, clareiras e acampamentos. As árvores são paredes. | AR-MAPA-002 | mapa | mapa | nenhuma trilha termina em parede; as clareiras se veem de longe | foto "selva" | M | em obra |
| AR-MAPA-007 | A planta como dados: coordenadas das rotas, torres, quartéis, travessias, covas, acampamentos e bases num módulo sem Three.js. | AR-MAPA-001, AR-MAPA-002, AR-MAPA-003, AR-MAPA-005 | mapa | partida | um teste em Node importa a planta e confere contagens e que cada rota liga as duas bases | saída do teste | P | em obra |

### Épico B · O terreno e a água

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-MAPA-008 | Terreno contínuo feito por código, com relevo, degraus e barrancos. Sem ladrilho hexagonal. | AR-MAPA-001 | mapa | mapa | de perto se veem barranco e degrau; de longe o relevo não confunde as rotas | fotos "rota do meio de perto" e "mapa inteiro" | G | em obra |
| AR-MAPA-009 | Chão que varia: grama, terra batida nas rotas com as bordas gastas, pedra nas bases. | AR-MAPA-008 | mapa | mapa | três tipos de chão reconhecíveis; nenhuma emenda reta visível | foto de perto de uma borda de rota | M | em obra |
| AR-MAPA-010 | Rio com água animada, espuma nas margens, pedras e pontes. | AR-MAPA-003, AR-MAPA-008 | mapa | mapa | em duas fotos com 2 s de diferença a água mudou; a espuma acompanha a margem | duas fotos "rio" em sequência | M | em obra |
| AR-MAPA-011 | Altura do terreno consultável, `alturaEm(x, z)`, para tudo pisar no chão. | AR-MAPA-008 | mapa | unidades | em 50 pontos sorteados a altura devolvida bate com a malha; nenhuma unidade flutua nem afunda | saída do teste e foto de perto | P | em obra |

### Épico C · Vegetação, construções e objetos

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-MAPA-012 | Floresta densa em instâncias, com várias espécies e vento. | AR-MAPA-006 | mapa | mapa | pelo menos quatro espécies do nosso lado; nenhuma fileira repetida visível | foto "selva" e contagem de instâncias | M | em obra |
| AR-MAPA-013 | Construções dos pacotes CC0: torre de rota, torre do Núcleo, quartel, Núcleo com algo nosso por cima e as covas. | AR-MAPA-005 | mapa | mapa | nenhuma construção flutua, afunda ou está fora de escala em relação a um herói | fotos de perto de cada tipo | M | em obra |
| AR-MAPA-014 | Só os modelos usados copiados para `public/arena/modelos/`, com a licença de cada pacote e o `LEIAME.md`. | AR-MAPA-013 | mapa | plataforma | a pasta soma até 4 MB; todo arquivo listado no `LEIAME.md`; a licença está ao lado | `du -sh` e leitura do `LEIAME.md` | P | em obra |
| AR-MAPA-015 | Lado adversário gasto: atlas recolorido no carregamento, árvores secas, túmulos e cripta. | AR-MAPA-013 | mapa | mapa | o arquivo do atlas não foi editado; o lado adversário puxa para cinza, roxo e brasa | foto "base adversária" | M | em obra |
| AR-MAPA-016 | Objetos de vida: ruínas, estátuas, lampiões, estandartes, cercas, carroças, fumaça nos acampamentos, pássaros, vaga-lumes. | AR-MAPA-012 | mapa | mapa | em qualquer recorte de um quarto do mapa há pelo menos três tipos de objeto | quatro fotos de quadrante | M | em obra |
| AR-MAPA-017 | Dois lados, duas paletas, com a passagem no rio. | AR-MAPA-015 | mapa | mapa | a foto em tons de cinza ainda distingue os dois lados | foto "mapa inteiro" colorida e em cinza | P | em obra |

### Épico D · Luz e clima

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-MAPA-018 | Sol com sombra macia, névoa leve no fundo e brilho só onde há significado (fonte, Núcleo). | AR-MAPA-008 | mapa | mapa | nenhum clarão branco estourado; a sombra não esconde rota nem torre | fotos "mapa inteiro" e "modo pesado" | M | em obra |
| AR-MAPA-019 | Dia e noite pelo relógio de verdade, com `?hora=` para forçar. | AR-MAPA-018 | mapa | mapa | fotos às 6h, 12h, 18h e 23h; rotas e torres legíveis nas quatro | quatro fotos com `?hora=` | M | em obra |

### Épico E · Câmera e minimapa

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-MAPA-020 | Câmera de espectador: perspectiva inclinada, arrastar, aproximar, limites do mapa; `?cam=x,z,zoom` para a foto. | AR-MAPA-001 | mapa | mapa | a câmera nunca mostra o fim do mundo; a mesma `?cam=` dá a mesma foto | fotos com três valores de `?cam=` | M | em obra |
| AR-MAPA-021 | Minimapa no canto, com as rotas, as torres e os heróis; o clique leva ao lugar. | AR-MAPA-007, AR-MAPA-020 | mapa | interface | clicar em cinco pontos do minimapa leva a câmera aos cinco lugares certos | gravação curta ou cinco fotos | M | em obra |

### Épico F · Vida simulada, para julgar o conjunto

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-MAPA-022 | Simulador simples, separado do desenho: ondas saem dos quartéis, tropas adversárias vêm do outro lado, encontro no meio, uma torre leva dano. | AR-MAPA-007 | mapa | mapa | o desenho roda com o simulador desligado; o simulador não importa Three.js | leitura do código e foto com e sem simulador | M | em obra |
| AR-MAPA-023 | Heróis (os aventureiros que já estão no repositório) pelas rotas e pela selva; esqueletos como tropas adversárias. | AR-MAPA-011, AR-MAPA-022 | mapa | mapa | pés no chão; ninguém atravessa árvore, torre ou água | foto "rota do meio de perto" | M | em obra |
| AR-MAPA-043 | Os heróis de demonstração do simulador (`public/arena/simulador.js`, linhas 15 a 19) usam as classes de `public/arquetipos.js` conforme o personagem (`knight`: Guardião; `mage`: Arquimago; `ranger`: Batedor; `barbarian`: Desbravador; `rogue_hooded`: Escriba). Sai a classe que repete a palavra que um jogo conhecido do gênero usa para o jogador. Pedido da auditoria de 01/12/2026 para a próxima rodada do mapa. | AR-MAPA-022 | mapa | historia | as cinco classes do simulador estão em `public/arquetipos.js` e batem com o personagem | leitura de `simulador.js` contra `arquetipos.js` | P | a fazer |

### Épico G · Qualidade, medida e voto

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-MAPA-024 | Modo leve por padrão e modo pesado em `?modo=pesado` (sombras finas, brilho, mais vegetação e partículas). O pesado nunca liga sozinho. | AR-MAPA-018 | mapa | desempenho | a diferença se vê lado a lado; sem o parâmetro, é sempre leve | par de fotos leve e pesado | M | em obra |
| AR-MAPA-025 | Orçamento do modo leve com o mapa inteiro na tela: até 600 chamadas de desenho e 600 mil triângulos. | AR-MAPA-024 | mapa | desempenho | os dois números dentro do teto, impressos pela câmera | saída de `scripts/foto-arena.mjs` | M | em obra |
| AR-MAPA-026 | `scripts/foto-arena.mjs`: fotografa `/arena.html` com as opções de câmera e imprime erros do console, chamadas de desenho e triângulos. | AR-MAPA-020 | mapa | testes | roda sem tela e sai com erro se a página tiver erro no console | execução do script | P | em obra |
| AR-MAPA-027 | As nove fotos da conferência, em pelo menos cinco rodadas: mapa inteiro, rota do meio de perto, rio e cova, nossa base, base adversária, selva, noite, modo pesado e 390×844. | AR-MAPA-026 | mapa | mapa | nove fotos por rodada em `/hd/home/obra/iaorg-apoio/fotos/arena/`, com a crítica de cada rodada | pastas `r1` a `r5` e as fichas de observação | M | em obra |
| AR-MAPA-028 | Voto do júri do mapa sobre a passagem 1. Três rodadas votadas por quem construiu (8,25, 8,8 e 9,15; a terceira dá 9,0 pela conta de `equipes/LEIA.md`) não passaram; pela seção 7, item 1, a direção chama o júri agora. | AR-MAPA-027 | direção | mapa | mediana 9,5 ou mais e nenhum voto abaixo de 9 na régua do mapa | `docs/arena/votos/mapa-rodada-<n>.md`, com o voto do júri | P | a fazer |

### Épico H · Passagem 2: os encaixes do motor

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-MAPA-029 | `window.__arena` documentado: cena, câmera, planta, `alturaEm`, relógio, qualidade, `aoQuadro` e `aoLance`. | AR-MAPA-028, AR-PART-001 | mapa | partida | a seção 4 de `INTERFACES.md` bate com o código, linha a linha | um módulo de exemplo se instala sem editar o motor | M | a fazer |
| AR-MAPA-030 | Carga opcional dos módulos das outras equipes por `import()`; a página segue sem eles. | AR-MAPA-029 | mapa | testes | apagar uma pasta de equipe por vez: a página abre sem erro no console | saída do teste de fumaça para cada caso | M | a fazer |
| AR-MAPA-031 | Estados das construções: torre com dano em três níveis, torre caída, Núcleo com escudo e Núcleo caído, acionados por lance. | AR-MAPA-029 | mapa | mapa | sete fotos por lado: torre inteira, três níveis de dano, torre caída e Núcleo (com escudo e caído), legíveis de longe | catorze fotos | M | em obra |
| AR-MAPA-033 | Cenário determinístico: a mesma semente dá a mesma floresta e os mesmos objetos. | AR-MAPA-012 | mapa | reprise | duas fotos da mesma câmera, em dois carregamentos com `?pausa=1`, são idênticas | comparação das duas imagens | P | em obra |
| AR-MAPA-034 | Pausa e instante do relógio (`?pausa=1`, `?t=`) para foto e reprise. | AR-MAPA-029 | mapa | reprise | com `?pausa=1` nada se move; `?t=` leva ao mesmo quadro sempre | duas fotos com o mesmo `?t=` | P | a fazer |
| AR-MAPA-035 | Perda de contexto gráfico e aba escondida: o mapa volta sem recarregar e a animação para com a aba escondida. | AR-MAPA-029 | mapa | desempenho | forçar a perda de contexto e recuperar sem erro; com a aba escondida, nenhum quadro é desenhado: o contador de quadros para | registro do teste | P | a fazer |
| AR-MAPA-036 | De 390×844 a 3840×2160 sem distorção, com a densidade de pixels limitada por modo. | AR-MAPA-020 | mapa | desempenho | fotos em quatro tamanhos sem esticar nem cortar o mapa | quatro fotos | P | em obra |

### Épico I · Passagem 3: acabamento com as unidades de verdade

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-MAPA-032 | A vida simulada sai do motor quando a partida e o elenco existem; o simulador simples vira reserva de desenvolvimento. | AR-MAPA-030, AR-PART-006, AR-UNID-001 | mapa | partida | com as duas pastas presentes, nenhuma unidade nasce do simulador antigo | leitura do código e foto | P | a fazer |
| AR-MAPA-037 | Leitura das rotas com o elenco em cima: nenhuma árvore, estandarte ou efeito de cenário tapa a rota na vista padrão. | AR-UNID-013 | mapa | mapa | com uma partida cheia, o veterano acompanha as três rotas sem mover a câmera | foto "mapa inteiro" com partida cheia | M | a fazer |
| AR-MAPA-038 | As duas covas prontas para o Guardião: espaço de combate, entrada e marca no chão. | AR-UNID-026 | mapa | mapa | o Guardião e cinco heróis cabem na cova sem atravessar parede | foto "cova com o Guardião" | P | a fazer |
| AR-MAPA-039 | A nossa base pronta para o mensageiro e os fogos: caminho de chegada e praça. | AR-UNID-027 | mapa | mapa | o mensageiro entra pela rota e para na praça sem atravessar construção | sequência de três fotos | P | a fazer |
| AR-MAPA-040 | Os lugares do mapa com nome original, para o narrador citar: lista na planta. | AR-MAPA-007, AR-NARR-005, AR-DOCS-024 | mapa | historia | todo nome está no glossário e nenhum é nome de lugar de jogo existente | busca da lista de termos proibidos | P | a fazer |
| AR-MAPA-041 | Céu ligado a fato real: enquanto há incidente aberto, o céu sobre o rio fecha. | AR-PART-016 | mapa | partida | o céu só muda com o lance do Guardião; sem lance, céu normal | par de fotos com e sem o lance | P | a fazer |
| AR-MAPA-042 | Quando `hud/` existe, o placar do topo e o minimapa simples do motor saem da tela; sem `hud/`, continuam como reserva de desenvolvimento. | AR-MAPA-030, AR-HUD-001, AR-HUD-007 | mapa | interface | com a pasta `hud/` presente há um placar só e um minimapa só; sem ela, a página abre como hoje | par de fotos, com e sem a pasta | P | a fazer |

### Épico J · O que a comparação com a referência pediu

Itens nascidos em 01/12/2026 de [`../comparacao/LEIA.md`](../comparacao/LEIA.md) e das medidas de [`../comparacao/medidas.md`](../comparacao/medidas.md). Entram depois de a passagem 1 passar no júri. A medida acompanha a foto e barra nota alta sem lastro; ela não aprova nada sozinha, e subir um número com ruído, sem ganho na foto, reprova.

| Código | O que é | Depende de | Constrói | Vota | Aceite | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-MAPA-044 | Chão com detalhe fino de perto: tufos, seixos, rachas, manchas de uso e marcas de roda junto às rotas, para o chão não ser cor lisa na vista de luta. | AR-MAPA-027 | mapa | mapa | nas vistas de zoom 3 ou mais, densidade de borda de 0,22 ou mais (referência sem interface: 0,224; hoje 0,203 na mediana), sem perder a leitura a um quarto | `scripts/medir-quadro.py` em `f2`, `j5` e `f11`, antes e depois, com as fotos | M | a fazer |
| AR-MAPA-045 | Acentos de luz com significado: fogo de tocha e braseiro que ilumina o chão em volta, brilho nos cristais dos Núcleos e nas fontes. | AR-MAPA-027 | mapa | mapa | pixels com luminância acima de 0,92 entre 0,1% e 0,5% do quadro (referência: 0,30%; hoje 0,04%), todos em lugar com significado | `scripts/medir-quadro.py` e as fotos de dia e de noite | P | a fazer |
| AR-MAPA-046 | Escuros que não fecham: sombra e lado adversário com leitura dentro do escuro. | AR-MAPA-027 | mapa | mapa | de dia, pixels com luminância abaixo de 0,08 em até 2% do quadro (referência: 0,8% a 1,8%; hoje 4,2% na mediana e 5% a 7% no lado adversário); na base adversária, contraste RMS de 0,16 ou mais (hoje 0,126) | `scripts/medir-quadro.py` em `f1`, `f5` e `f12`, com as fotos | P | a fazer |
| AR-MAPA-047 | Profundidade e foco: névoa nos cantos do quadro, e lugares densos ao lado de lugares calmos, em vez de detalhe espalhado por igual. | AR-MAPA-027 | mapa | mapa | desvio entre células de 0,09 ou mais nas vistas de luta (referência: 0,096 a 0,111; hoje 0,072) | `scripts/medir-quadro.py` e as fotos | P | a fazer |
| AR-MAPA-048 | A vista padrão de quem assiste é a de luta, não a do mapa inteiro: a página abre perto, com o herói grande o bastante para se ler; o mapa inteiro vira a vista afastada. | AR-MAPA-027, AR-UNID-001 | mapa | interface | na vista padrão, em 1600×900, um herói ocupa 4% ou mais da altura da tela; a vista afastada continua a um gesto | foto da vista padrão com a medida do herói em pixels | P | a fazer |

## Riscos

- Modelo pronto mal colocado, flutuando ou fora de escala vale menos que nenhum. Só as fotos de perto mostram isso.
- Mapa bonito e ilegível: detalhe demais em cima da rota. A leitura da rota manda no detalhe.
- O motor nascer sem encaixes e as outras equipes precisarem editar os arquivos do mapa. Por isso a passagem 2 existe e vem antes do elenco.
- Estourar o orçamento com a floresta. A conta é feita a cada rodada, não no fim.
- Parecer o mapa de um jogo existente. As convenções são livres; o desenho exato é nosso.

## O que NÃO fazer

- Não usar as peças de ladrilho hexagonal dos pacotes como chão.
- Não copiar a planta, as proporções exatas nem os nomes de lugares de nenhum jogo.
- Não ligar o modo pesado sozinho, nem em aparelho forte.
- Não baixar mais modelos sem o dono autorizar.
- Não mexer no escritório nem nos mundos antigos para "aproveitar".

## Diário da fase

- 30/11/2026, 23h45: o dono autorizou baixar os modelos; pedido da equipe escrito.
- 01/12/2026, 00h46: passagem 1 começou.
- 01/12/2026, cerca de 01h30: primeira entrega; voto de quem construiu, mediana 8,25: não passou. Três correções pedidas: vegetação, relevo legível, luz e cor com o pico de sombra.
- 01/12/2026: fase escrita no roadmap.
- 01/12/2026, 02h41: rodada 2; pré-voto de quem construiu, mediana 8,8: não passou. Correções pedidas: a mata do lado adversário, o celular em pé, a luz do fim de tarde e o relevo de longe.
- 01/12/2026, 05h20: rodada 3; pré-voto, mediana 9,15: não passou. Correções pedidas: mata do lado adversário mais densa e passagem gradual no rio; luz do fim de tarde e da noite; tropa de distância média. Medido em placa de vídeo: 248 quadros por segundo no mapa inteiro, 481 mil triângulos e 237 chamadas no modo leve.
- 01/12/2026, 06h24: a direção pede duas travessias por rota; a planta tem uma por rota e quatro na selva (sete no total). `AR-MAPA-003` pede seis. A decidir antes do voto do júri: muda a planta ou muda o aceite. Contagem na ficha [`../observacoes/mapa/2026-12-01-direcao-travessias.md`](../observacoes/mapa/2026-12-01-direcao-travessias.md).
- 01/12/2026, 06h32: conserto da auditoria independente. `AR-MAPA-032` passou para o épico I (depende do elenco); `AR-MAPA-031`, `033` e `036` passaram a "em obra" (o trabalho começou); itens novos `AR-MAPA-042` (o placar e o minimapa do motor saem quando a interface chega) e `AR-MAPA-043` (as classes do simulador). Próximo passo: chamar o júri.
- 01/12/2026, 07h42 e 08h37: rodadas 4 e 5; pré-voto 9,0 nas duas: não passaram ([`../votos/mapa-rodada-4.md`](../votos/mapa-rodada-4.md), [`../votos/mapa-rodada-5.md`](../votos/mapa-rodada-5.md)).
- 01/12/2026, 10h32: rodada 6, pedida pela direção com diagnóstico ([`../equipes/mapa-rodada-6.md`](../equipes/mapa-rodada-6.md)); pré-voto 9,25: não passou ([`../votos/mapa-rodada-6.md`](../votos/mapa-rodada-6.md)). Correções pedidas: a quina da escarpa, as passagens a um quarto e o cristal nosso a um quarto.
- 01/12/2026, 10h45: **decisão da direção** (seção 8, item 6, de `equipes/LEIA.md`: seis pré-votos seguidos abaixo de 9,5). A medida de máquina da rodada 6 contra a 5 mudou pouco (base adversária: contraste de 0,126 para 0,138, contra o alvo de 0,16), e a comparação com a referência ([`../comparacao/LEIA.md`](../comparacao/LEIA.md)) mostra que a distância que resta no mapa está no épico J (detalhe fino, acentos de luz, escuros, foco, vista de luta), não nas três correções. Por isso: a passagem 1 fica gravada como "em obra" na rodada 6; a rodada 7 junta as três correções com o épico J e é ela que vai ao júri; a vaga de construção vai antes para a equipe da `partida`, que está no caminho crítico (unidades e interface dependem dela).
- 01/12/2026, 12h10: rodada 7 ([`../equipes/mapa-rodada-7.md`](../equipes/mapa-rodada-7.md)); pré-voto 9,0: não passou ([`../votos/mapa-rodada-7.md`](../votos/mapa-rodada-7.md)). Medida de máquina da direção, rodada 6 → 7: pixels quase pretos no mapa inteiro de 7,1% para 1,8% (referência: 1,8%); densidade de borda na rota do meio de 0,153 para 0,185 e na base adversária de 0,160 para 0,189 (referência: 0,224); contraste de 0,187 para 0,180 no mapa inteiro (referência: 0,178). O foco não fechou. Leitura da direção nas fotos: o lado adversário passou a se ler como paisagem e o chão ganhou detalhe de perto; a queda de contraste que a equipe se cobrou fica dentro da faixa da referência. Gravada como "em obra" e enviada ao júri.
- 01/12/2026, 12h35: **o júri votou a rodada 7 e reprovou: mediana 8,5, menor voto 8,0** ([`../votos/mapa-juri-rodada-7.md`](../votos/mapa-juri-rodada-7.md)). Planta, leitura de longe e paletas entre 9,0 e 9,5; o acabamento de perto segura. Correções: a mata do lado adversário (lê como pilha de lajes), a noite e a virada do dia (reticulado laranja na escarpa), e bordas de régua e peças mal assentadas. Diagnóstico da direção: o pré-voto da equipe vinha de meio a um ponto acima do olho de fora; na rodada 8 o pedido é o próprio voto do júri e o pré-voto parte das notas dele ([`../equipes/mapa-rodada-8.md`](../equipes/mapa-rodada-8.md)). A régua passou a dizer sete travessias e o número do orçamento, a pedido do júri.

