# Voto da equipe do mapa e do motor · rodada 3 (01/12/2026)

- **Data e hora:** 01/12/2026, gravado às 05h20 (commit `d866bdd`). Cabeçalho do modelo acrescentado pela direção em 01/12/2026, 06h24, no conserto da auditoria.
- **Quem votou:** quem construiu, pré-voto (os quatro papéis de `equipes/mapa.md`). O júri não votou.
- **O que foi julgado:** `AR-MAPA-001` a `AR-MAPA-027`, na pasta de trabalho de 01/12/2026, gravada no commit `d866bdd`.
- **Régua usada:** `docs/arena/equipes/mapa-voto.md`, seção "Régua do voto" (tabela "Pré-voto pela régua do júri", abaixo).
- **Pela conta de `equipes/LEIA.md`, seção 7, este pré-voto dá 9,0.** A média dos doze critérios da tabela abaixo é 9,28, que arredondada para baixo em meio ponto dá 9,0. A mediana de 9,15 escrita abaixo saiu das notas soltas de cada papel, que não são de meio em meio ponto.

Mediana **9,15** (mínimo para passar: 9,5 e nenhum voto abaixo de 9). **Não passou.** Foram 5 rodadas inteiras de foto e crítica, cada uma com as 14 vistas (as nove do pedido, o fim de tarde, o zoom médio, a selva deles, o celular no fim de tarde e a moldura deles), mais as fotos de teste. As fotos estão em `/hd/home/obra/iaorg-apoio/fotos/arena/`: as finais vão de `r3-final-1-mapa-inteiro.png` a `r3-final-14-moldura-deles.png`, e as rodadas são `r3-1-` a `r3-4-`. As fotos `r3-celular`, `r3-cova` etc., sem número, são da rodada 1 e ficaram como estavam. Nada foi gravado no git e nada foi publicado.

| Papel | Nota | Motivo |
|---|---|---|
| Diretor de arte de cenário | 9,1 | A mata deles deixou de ser cone recolorido: agora tem árvore torta, copa murcha em guarda-chuva, árvores mortas, troncos caídos e tocos, com o pinheiro de brasa como destaque raro (`r3-final-12`). A moldura deles virou escarpa em patamares, com chão de cinza, bosques de mata seca e brasa nas fendas (`r3-final-14`, topo de `r3-final-9`). O celular em pé tem enquadramento próprio, em losango (`r3-final-9`). Ainda não chega a 9,5: de perto, a copa em guarda-chuva lê como prato chato; a mata deles ficou rala e, nos blocos internos, as árvores definem menos o caminho que do nosso lado; as placas de contagem são um elemento de interface pintado sobre o mapa. |
| Artista de terreno e vegetação | 9,2 | No mapa inteiro, os degraus da selva agora aparecem como faixas de rocha em volta dos blocos: as árvores começam no alto do barranco das trilhas, e a faixa de rocha alarga de longe (`r3-final-1`, comparar com `r2-final-1`). A troca entre a mata de longe e a de perto não salta mais: cada árvore troca sozinha, num ponto sorteado dentro de uma faixa de distância (`r3-final-11`, sem pulo nem chuvisco). Ainda falta: a silhueta de longe da copa redonda é lisa e a de perto é facetada, e no zoom médio as duas convivem; a mata deles é mais aberta que paredes. |
| Artista de luz | 9,0 | O fim de tarde ficou claro, com sol baixo cor de ouro, sombras frias legíveis e céu de ambiente lilás-pêssego (`r3-final-10`, comparar com `r2-final-10`). A névoa das serras pinta um degradê do ouro, para o lado do sol, ao lilás do outro lado, e o mundo some no céu conforme se afasta do mapa (`r3-final-13`). O que segura a nota: a câmera do gênero quase não vê o céu, e por isso o degradê só aparece na névoa do fundo, sem nenhum céu aberto; não há contraluz dourado nas copas; à noite, a brasa das fendas da moldura deles quase não se vê (`r3-final-7`). |
| Engenheiro de renderização | 9,5 | Medido na RTX 3050, que antes não abria: 248 quadros por segundo no mapa inteiro em 1600×900, 203 em 1920×1080, 263 no zoom médio, 185 no pesado e 521 no celular, sem teto. Na Intel: 73, 58, 87, 52 e 165. Todas as 14 vistas cabem no orçamento do modo leve: no máximo 538 mil triângulos (zoom médio, 10% de folga) e 343 chamadas (43% de folga), e o quadro de sombra vai a no máximo 486 mil. O console fica sem erros e sem avisos em todas. As placas de contagem custam uma chamada só. |

## Pré-voto pela régua do júri (`mapa-voto.md`)

| # | Critério | Nota | A foto que prova | Conserto, se abaixo de 9,5 |
|---|---|---|---|---|
| 1 | Planta e proporções | 9,4 | `r3-final-1`, `r3-final-9` | A planta não mudou nesta rodada. No losango do celular, as curvas das rotas de cima e de baixo saem da tela (todas as torres ficam dentro). Falta conferir com o veterano se a rota do meio está curta em relação às de fora. |
| 2 | Leitura das rotas de longe | 9,3 | `r3-final-1` reduzida a ¼ (rotas, rio, travessias e placas leem; as torres viram pontos) | Faltam um anel ou uma sombra de contato em cada torre, para ela ler a ¼. |
| 3 | Dois lados, duas paletas | 9,4 | `r3-final-1` em tons de cinza: o nosso lado é claro e de copas redondas; o deles é escuro, aberto e de galhos. Ver também `r3-final-12` e `r3-final-14` | No rio, a passagem do terreno é gradual, mas a da mata é seca. Faltam árvores de transição (meio-vivas) nas duas margens. |
| 4 | Terreno e chão | 9,2 | `r3-final-1` (faixas de rocha dos degraus visíveis de longe), `r3-final-6`, `r3-final-14` (escarpas) | Do lado das rotas, o barranco continua debaixo da primeira fileira de árvores. O conserto é recuar as árvores ou pôr um paredão em malha nos trechos que dão para o sul. |
| 5 | Rio, travessias e covas | 9,3 | `r3-final-3`, `r3-final-2` | O rio não mudou. A cova ainda não tem a marca no chão para o Guardião (é da passagem 3). |
| 6 | Selva | 9,1 | `r3-final-6` (nossa), `r3-final-12` (deles), `r3-final-11` | Adensar a mata deles nos blocos internos com a árvore torta, para ela voltar a ser parede, e quebrar a copa em guarda-chuva em mais pedaços pendentes, para não ler como prato. |
| 7 | Construções e escala | 9,1 | `r3-final-4`, `r3-final-5` | As construções não mudaram. A torre do Núcleo e a torre de rota ainda se parecem de longe. |
| 8 | Luz, sombra, dia e noite | 9,0 | `r3-final-10`, `r3-final-13`, `r3-final-7` | Contraluz dourado nas copas no fim de tarde, brasa mais viva nas fendas à noite e, no celular em pé, uma faixa de céu de verdade em cima. |
| 9 | Vida e detalhe | 9,2 | `r3-final-1` (placas de contagem: "6 contra 4" lê no mapa inteiro), `r3-final-12` (troncos caídos e tocos) | Os quadrantes da moldura do nosso lado continuam sem vida (sem pássaros nem fumaça fora do mapa). |
| 10 | Câmera e minimapa | 9,4 | `r3-final-9`, `r3-final-13` (o losango ocupa cerca de 85% da altura; o minimapa cai no canto vazio) | Em pé, o retângulo da câmera no minimapa fica girado. Falta conferir com quem é do celular se isso confunde. |
| 11 | Orçamento e limpeza | 9,5 | Saída do `foto-arena.mjs` (tabela abaixo); console limpo nas 14 vistas | — |
| 12 | Originalidade | 9,5 | Todas: planta, nomes, espécies, moldura e placas são nossos | — |

## Medidas (modo leve; placa NVIDIA RTX 3050 pelo ANGLE, sem tela; os triângulos e as chamadas são os mesmos na renderização por software)

| Vista (`r3-final-…`) | Chamadas | Triângulos | Quadro de sombra |
|---|---|---|---|
| 1 Mapa inteiro 1600×900 | 237 | 481 mil | 182 / 399 mil |
| 2 Rota do meio (4,2) | 248 | 390 mil | 192 / 449 mil |
| 3 Rio e cova (3,2) | 285 | 394 mil | 182 / 396 mil |
| 4 Nossa base (2,6) | 288 | 485 mil | 195 / 412 mil |
| 5 Base adversária (2,6) | 326 | 452 mil | 179 / 396 mil |
| 6 Selva (3,4) | 277 | 444 mil | 203 / 486 mil |
| 9 Celular 390×844 | 236 | 481 mil | 182 / 399 mil |
| 11 Zoom médio (1,9) | 343 | 538 mil | 182 / 398 mil |
| 12 Selva deles (3,4) | 289 | 430 mil | 192 / 460 mil |
| 8 Pesado, mapa inteiro | 441 | 1,74 milhão | (a cada quadro) |

Todas as vistas foram fotografadas com `--adiantar=75`, ou seja, com a partida já cheia de ondas. A rodada 2 media sem ondas, por isso a comparação direta não vale: com as ondas, a nossa base passava de 600 mil triângulos antes dos consertos desta rodada.

Quadros por segundo, sem teto (`--gpu --semlimite`):

| Vista | RTX 3050 | Intel ADL GT2 |
|---|---|---|
| Mapa inteiro 1600×900 | 248 | 73 |
| Mapa inteiro 1920×1080 | 203 | 58 |
| Zoom médio | 263 | 87 |
| Nossa base | 272 | 93 |
| Pesado | 185 | 52 |
| Celular 390×844 | 521 | 165 |

A página carrega em 4 a 6 segundos. Os modelos copiados não mudaram: 3,42 MB (3,27 MiB), dentro do teto de 4 MB.

**A RTX no Chrome sem tela:** num notebook híbrido, o Chrome abre na placa Intel. Com `__EGL_VENDOR_LIBRARY_FILENAMES=/usr/share/glvnd/egl_vendor.d/10_nvidia.json`, `__NV_PRIME_RENDER_OFFLOAD=1` e `__GLX_VENDOR_LIBRARY_NAME=nvidia`, mais `--use-angle=gl-egl`, o ANGLE abre "NVIDIA GeForce RTX 3050 Laptop GPU". Para medir a folga de verdade, `--disable-gpu-vsync --disable-frame-rate-limit` tiram o teto de 60 quadros. Tudo isso ficou em `foto-arena.mjs --gpu --placa=nvidia --semlimite`.

## O que mudou

- **A mata deles** (`especies.js`, `floresta.js`) ganhou espécies próprias de terra gasta: a árvore torta (tronco em três lances, galho nu, duas copas ralas penduradas), a copa murcha em guarda-chuva (três copas chatas de borda caída, com o galho à vista), o tronco caído (com a placa de raízes em pé) e o toco. Cada uma tem a sua silhueta de longe. O cone recolorido saiu. As árvores mortas dos modelos ficaram, com a silhueta de longe mais grossa. O pinheiro de brasa caiu para cerca de 5% e foi apagado. O pinheiro de longe passou a ser dois cones empilhados, porque um cone só lia como pirâmide.
- **A moldura deles** (`moldura.js`) virou escarpa em patamares: a altura é quantizada em degraus de 7,5 com a quina suavizada e a borda rasgada por ruído, numa grade fina até 168 além da borda. Os patamares têm chão de cinza com rachaduras e bosques de mata seca (tronco nu, galhos e sombra curta). Os paredões são de rocha escura em camadas, com a quina clara e a brasa nas fendas, que é emissão fraca de dia e acesa à noite. As pintas vermelhas saíram.
- **O céu** (`luz.js`, `moldura.js`): a névoa das serras ganhou cor pela direção, ouro para o lado do sol e frio do outro. Além disso, o mundo some no céu conforme se afasta da borda do mapa (perspectiva aérea).
- **O fim de tarde** (`luz.js`): o sol baixo agora é cor de ouro (`#ffc27a`, não laranja) e 62% mais forte, o céu de ambiente é lilás-pêssego mais claro e a exposição subiu. No fim de tarde a névoa chega mais perto.
- **Os degraus da selva de longe** (`terreno.js`, `floresta.js`): a beirada clara e o pé escuro engrossam com a distância, através de `uLonge`, que vale 1 no mapa inteiro. A faixa de rocha dos degraus alarga de longe. As árvores começam no alto do barranco das trilhas (3,0 em vez de 2,3), e assim a rocha fica à vista.
- **A troca entre a mata de longe e a de perto** (`lod.js`, `modelos.js`): cada árvore escolhe a versão pela própria distância à câmera, com um ponto de troca sorteado pela posição dentro de uma faixa. A faixa é medida pela distância focal da tela, e por isso o celular troca mais tarde, como deve. Um pontilhado por pixel foi tentado e descartado, porque deixava uma faixa de chuvisco na foto. A versão de longe existe inteira (no mapa inteiro, uma chamada por espécie) e em blocos de 88 (na faixa de troca). Os objetos pequenos (capim, samambaias, plantas d'água) seguem a mesma regra.
- **As placas de contagem** (`unidades.js`): no mapa inteiro, cada bloco de tropas que marcha junto ganha uma placa redonda com o número, na cor do time, um pouco atrás do bloco. No choque, as duas placas ficam uma de cada lado. As placas aparecem quando a câmera sobe e somem de perto. Todas saem numa chamada só: quadrados instanciados virados para a tela, do mesmo tamanho em pixels, com os números num atlas de canvas. Um erro de arredondamento deixava uma placa vazia; foi corrigido.
- **O celular em pé** (`camera.js`): a câmera gira 45° e olha da nossa base para a deles. O mapa vira um losango, com a nossa base embaixo, a deles em cima e o rio atravessando a tela. O enquadramento cabe as duas fontes e todas as torres, e o losango ocupa cerca de 85% da altura (na rodada 2 eram uns 45%). As setas do teclado andam na direção da tela.
- **O orçamento com a partida cheia** (`modelos.js`, `unidades.js`): as peças pesadas espalhadas pelo mapa (torres, quartéis, cercas, caixotes) também vão em blocos de 66; antes, a câmera de perto desenhava as 22 torres para mostrar duas. A tropa assada tem 5.288 triângulos e agora vale até 115 de distância (antes eram 150). O herói esqueletado passou a seguir a mesma distância, e não mais a altura da câmera.
- **`scripts/foto-arena.mjs`** ganhou três opções: `--placa=nvidia|intel`, `--semlimite` e o resultado de `--js=` impresso. O `--contar` agora só conta o que está no campo de visão.

## O que NÃO ficou pronto

- **Céu aberto:** a câmera do gênero quase não vê o céu, e o degradê aparece só na névoa das serras. Também não há contraluz dourado nas copas.
- **A mata deles:** ficou mais rala que a nossa. Nos blocos internos, as árvores definem menos o caminho. De perto, a copa em guarda-chuva lê como prato.
- **A transição no rio:** não há árvores meio-vivas, e a mata muda de espécie de uma vez na margem.
- **As tropas:** a tropa assada é pesada (5.288 triângulos). Entre 115 e 150 de distância, a tropa virou o boneco simples (na nossa base, vista a 2,6, ela tem uns 20 pixels de altura).
- **No zoom médio:** a silhueta lisa de longe e a árvore facetada de perto convivem lado a lado (não há pulo, mas há dois estilos).
- **À noite:** a brasa das fendas da moldura deles quase não aparece.
- **Os itens da passagem 1** que a rodada 2 já listava como fora desta conta não mudaram nesta rodada: a torre que cai e a cova com a marca do Guardião (passagem 3).

## As três correções que mais sobem a nota

1. **Mata deles mais densa e mais desenhada:** adensar os blocos internos com a árvore torta, para ela voltar a ser parede, mantendo a terra gasta na orla. Quebrar a copa em guarda-chuva em mais pedaços pendentes e irregulares. Pôr uma faixa de árvores meio-vivas nas duas margens do rio, para a passagem da mata ser gradual como a do chão.
2. **Luz do fim de tarde e da noite:** contraluz dourado nas copas e nas quinas (um termo de borda virado para o sol no material da vegetação); brasa das fendas mais viva à noite; no celular em pé, uma faixa de céu de verdade acima das escarpas.
3. **Tropa de distância média:** gerar uma versão simplificada da tropa assada (por agrupamento de vértices, no carregamento), para a pose animada voltar a valer até 150 sem estourar o orçamento. Tirar os triângulos degenerados das silhuetas cônicas (o pinheiro de longe tem 28, e 14 bastam), para recuperar a folga no zoom médio.

## O que existe (arquivos sem commit, além do commit 2c9596f)

Foram alterados, todos dentro do escopo da equipe: `public/arena/camera.js`, `especies.js`, `floresta.js`, `lod.js`, `luz.js`, `main.js`, `modelos.js`, `moldura.js`, `terreno.js`, `unidades.js` e `scripts/foto-arena.mjs`. Nenhum outro arquivo da pasta de trabalho foi tocado.

`foto-arena.mjs` aceita: `--cam= --hora= --modo= --adiantar= --largura= --altura= --contar --js= --gpu --placa=nvidia|intel --semlimite`.
