# Mapa e motor: o júri, a régua e as passagens 2 e 3

Este arquivo completa [`mapa.md`](mapa.md), que é o pedido da passagem 1 e está em uso pela equipe que constrói agora. Por isso `mapa.md` só recebeu, em 01/12/2026, os consertos da auditoria independente (o que ler, os arquivos, as fichas de observação e o formato da resposta): o júri, a régua e as duas passagens seguintes ficam aqui.

Fase do roadmap: [`../roadmap/01-mapa-e-motor.md`](../roadmap/01-mapa-e-motor.md). Regras de todas as equipes e protocolo do voto: [`LEIA.md`](LEIA.md).

## Quem constrói

Os cinco papéis de `mapa.md`: diretor de arte de cenário, artista técnico de terreno e vegetação em Three.js, artista de luz, engenheiro de renderização e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: Opus.

**Arquivos, só dela:** `public/arena.html`, os arquivos soltos na raiz de `public/arena/`, `public/arena/modelos/**`, `public/arena/_exemplo/**` (pasta de teste, apagada no fim) e `scripts/foto-arena.mjs`.

Itens da passagem 1: `AR-MAPA-001` a `AR-MAPA-027`. Em outras fases, a equipe do mapa também constrói `AR-DESE-012` e `AR-DESE-017` (com a equipe do desempenho) e, depois do lançamento, `AR-POS-014`.

## Onde a passagem 1 está (01/12/2026, 05h20)

Três rodadas foram votadas pelos quatro papéis que construíram e **nenhuma passou**: medianas 8,25, 8,8 e 9,15 ([`../votos/mapa-rodada-1.md`](../votos/mapa-rodada-1.md), [`../votos/mapa-rodada-2.md`](../votos/mapa-rodada-2.md), [`../votos/mapa-rodada-3.md`](../votos/mapa-rodada-3.md)). Pela conta de [`LEIA.md`](LEIA.md), seção 7, a rodada 3 dá 9,0. As três correções da rodada 3, em ordem de ganho:

1. **Mata do lado adversário mais densa e mais desenhada:** adensar os blocos internos com a árvore torta, para ela voltar a ser parede; quebrar a copa em guarda-chuva em pedaços pendentes; pôr árvores meio-vivas nas duas margens do rio, para a passagem ser gradual.
2. **Luz do fim de tarde e da noite:** contraluz dourado nas copas e nas quinas; brasa das fendas mais viva à noite; no celular em pé, uma faixa de céu de verdade.
3. **Tropa de distância média:** uma versão simplificada da tropa assada, para a pose animada valer até 150 de distância sem estourar o orçamento.

Pela seção 7, item 1, de [`LEIA.md`](LEIA.md), depois de três pré-votos seguidos abaixo de 9,5 a direção chama o júri abaixo assim mesmo, para um olhar de fora: **é o próximo passo do mapa.** Antes, a direção decide com a equipe a contagem das travessias (ficha [`../observacoes/mapa/2026-12-01-direcao-travessias.md`](../observacoes/mapa/2026-12-01-direcao-travessias.md)). O que o voto lista como não pronto entra na conta do júri.

## Quem vota: o júri do head de Mapa e arte

Quatro olhos, nenhum deles construiu. Modelo: Fable.

| Olho | O que ele julga |
|---|---|
| **Diretor de arte de cenário** (preside) | composição, paletas, foco, identidade, originalidade |
| **Artista de terreno e vegetação** | relevo, chão, água, floresta, apoio e escala das peças |
| **Artista de luz** | sol, sombra, dia e noite, névoa, brilho com significado |
| **Jogador veterano do gênero** | a planta, as proporções e a leitura do mapa, como quem tem milhares de horas de arena de três rotas |

O júri recebe só: os caminhos de `public/arena.html`, de `public/arena/` e de `scripts/foto-arena.mjs`; as nove fotos da última rodada em `/hd/home/obra/iaorg-apoio/fotos/arena/`; a saída do script de foto com as medidas; a direção; esta régua. Ele tira as próprias fotos, com as câmeras que quiser.

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | Planta e proporções | o veterano reconhece de relance uma arena de três rotas em que "dá para jogar": bases nos cantos certos, rotas com comprimentos coerentes, rio na outra diagonal; e nada repete a planta de um jogo específico | a planta está certa no papel, mas uma rota ficou curta ou larga demais, ou o rio não separa dois lados claros |
| 2 | Leitura das rotas de longe | na foto do mapa inteiro reduzida a um quarto, as três rotas, as travessias e as torres ainda se leem | lê-se em tamanho cheio, mas some reduzida, ou a selva invade a rota em algum trecho |
| 3 | Dois lados, duas paletas | de relance, e em tons de cinza, se sabe de que lado se está; a passagem no rio é gradual e de propósito | os lados se distinguem só pela cor das construções; terreno e vegetação são iguais dos dois lados |
| 4 | Terreno e chão | relevo com degraus, barrancos e rampas que se entendem; três tipos de chão com transição natural; nenhuma emenda reta, nenhum plano chapado | há relevo e tipos de chão, mas com emenda visível ou áreas grandes sem variação |
| 5 | Rio, travessias e covas | a água se move, tem espuma na margem, pedras e pontes; as sete travessias (três vaus, duas pontes, duas passagens de pedra) e as duas covas são lugares que se reconhecem | água animada, mas uniforme; uma cova ou uma travessia é difícil de achar |
| 6 | Selva | densa, com várias espécies e vento; as árvores definem os caminhos; trilhas, clareiras e acampamentos têm cara própria | floresta repetida ou rala; trilhas que não se distinguem do resto |
| 7 | Construções e escala | cada tipo se reconhece de longe; nada flutua, afunda ou atravessa; tudo na escala de um herói; o Núcleo tem algo nosso por cima | um tipo se confunde com outro, ou há uma peça fora de escala ou mal apoiada |
| 8 | Luz, sombra, dia e noite | sombra macia que dá volume sem esconder; noite legível e bonita; brilho só onde há significado; nenhum clarão estourado | luz correta, mas chapada; ou noite escura demais num trecho; ou um brilho estourado |
| 9 | Vida e detalhe | em qualquer recorte há algo para olhar (ruína, estandarte, fumaça, pássaros, vaga-lumes), e nada disso atrapalha a leitura | o detalhe se concentra em poucos pontos; há quadrantes vazios |
| 10 | Câmera e minimapa | arrastar e aproximar são suaves; os limites nunca mostram o fim do mundo; o minimapa leva ao lugar certo; funciona em 390×844 | funciona, mas com tranco, limite frouxo ou minimapa impreciso |
| 11 | Orçamento e limpeza | dentro do orçamento do modo leve (até 600 chamadas de desenho e 600 mil triângulos com o mapa inteiro na tela), com folga; console sem erro nem aviso; o modo pesado mostra diferença clara | no limite do orçamento, ou com um aviso no console, ou o pesado é quase igual ao leve |
| 12 | Originalidade | nada lembra nome, símbolo, criatura ou desenho de mapa de jogo existente; a composição é nossa | um elemento lembra algo conhecido e precisa ser trocado |
| 13 | Roteiro | o mapa dá lugar a cada ação nossa (as oficinas, a praça, o Núcleo, o rio) e quem assiste sabe onde cada ação acontece; nome de lugar vem do glossário, nenhum texto de pedido | o mapa tem os lugares, mas uma oficina ou a praça não se acha de relance, ou um lugar leva rótulo de gênero |

Votos cruzados da passagem 1: o júri de `desempenho` vota os itens `AR-MAPA-024` e `AR-MAPA-025`; o de `partida` vota `AR-MAPA-007`; o de `unidades` vota `AR-MAPA-011`; o de `interface` vota `AR-MAPA-021`.

## Passagem 2: os encaixes do motor

Entra depois de a passagem 1 ser aprovada e de a equipe da partida entregar o contrato. Itens `AR-MAPA-029` a `AR-MAPA-031` e `AR-MAPA-033` a `AR-MAPA-036`.

**Leia também:** [`../INTERFACES.md`](../INTERFACES.md) inteiro e `public/arena/partida/` (as regras e os lances, se já existirem).

### Entregue

1. **`window.__arena` documentado** e igual ao que a seção 4 de `INTERFACES.md` diz: cena, câmera, planta, `alturaEm(x, z)`, relógio, qualidade, `aoQuadro(fn)` e `aoLance(fn)`. Se o contrato proposto não servir, proponha a mudança na resposta final; não mude o documento.
2. **Carga opcional dos módulos das outras equipes** (`partida/`, `elenco/`, `hud/`, `historia/`, `campanha/`, `diretor/`, `som/`, `fontes/`, `acesso/`, `idiomas/`, `medidor/`): cada um entra por `import()` e exporta `instalar(arena)`. A página segue sem a pasta que não existir.
3. **Os estados das construções**, acionados por lance: torre com dano em três níveis, torre caída, Núcleo com escudo e Núcleo caído.
4. **Cenário determinístico:** a mesma semente dá a mesma floresta e os mesmos objetos.
5. **Pausa e instante:** `?pausa=1` e `?t=`.
6. **Perda de contexto gráfico e aba escondida:** volta sem recarregar; para de animar com a aba escondida.
7. **De 390×844 a 3840×2160** sem distorção.
8. Um módulo de exemplo, na pasta de teste da própria equipe (`public/arena/_exemplo/`), que se instala sem editar nenhum arquivo do motor. Apague a pasta no fim.

### Conferência

- Apague, uma por vez, cada pasta de equipe que existir e fotografe: nenhuma pode gerar erro no console.
- Duas fotos da mesma câmera em dois carregamentos, com `?pausa=1`: têm que ser idênticas.
- Catorze fotos dos estados das construções, sete de cada lado (torre inteira, três níveis de dano, torre caída, Núcleo com escudo e Núcleo caído).
- As nove fotos da passagem 1 de novo: nada pode ter piorado. Meça chamadas de desenho e triângulos antes e depois.
- Pelo menos três rodadas.

Votos cruzados da passagem 2: `partida` (`AR-MAPA-029`), `testes` (`AR-MAPA-030`), `reprise` (`AR-MAPA-033`, `AR-MAPA-034`) e `desempenho` (`AR-MAPA-035`, `AR-MAPA-036`). O júri do mapa vota `AR-MAPA-031` com os critérios 7, 8 e 11.

## Passagem 3: acabamento com as unidades de verdade

Entra depois de a equipe das unidades fechar. Itens `AR-MAPA-032` e `AR-MAPA-037` a `AR-MAPA-041`.

### Entregue

1. **A leitura das rotas com a partida cheia:** nenhuma árvore, estandarte ou efeito de cenário tapa a rota na vista padrão.
2. **As duas covas prontas para o Guardião:** espaço de combate, entrada e marca no chão.
3. **A nossa base pronta para o mensageiro e os fogos:** caminho de chegada e praça.
4. **Os lugares do mapa com os nomes do glossário**, na planta, para o narrador citar.
5. **O céu sobre o rio fecha enquanto o Guardião está presente.** Só com o lance; sem lance, céu normal.
6. **A vida simulada sai** quando `partida/` e `elenco/` estão presentes. O simulador simples fica como reserva de desenvolvimento (`AR-MAPA-032`, que depende do elenco; o júri da partida vota este item).

### Conferência

As nove fotos com uma partida cheia (fonte simulada da equipe da partida), mais a cova com o Guardião e a base com o mensageiro. Pelo menos três rodadas. O júri do mapa vota a régua inteira de novo, com o elenco em cima: é o voto que vale para a rodada geral.

## Regras das três passagens

- As de `mapa.md` continuam valendo: sem etapa de build, sem dependência nova, Three.js 0.160, módulos pequenos com comentário que explica o porquê, orçamento do modo leve.
- Não edite as subpastas das outras equipes. Se um módulo de outra equipe quebrar o motor, o motor tem que aguentar: capture o erro, siga sem o módulo e relate.
- O modo pesado nunca liga sozinho.
- Não baixe modelo novo sem o dono autorizar.

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10: o que ficou pronto (com os códigos dos itens), as medidas, o que **não** ficou pronto, os caminhos das fotos finais, o pré-voto de cada um dos quatro papéis com o motivo, as três correções se a mediana ficar abaixo de 9,5, os pedidos a outras equipes e as fichas de observação.
