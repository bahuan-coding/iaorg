# Voto: `mapa` (júri), rodada 7

Molde: [`_modelo.md`](_modelo.md). Protocolo: [`../equipes/LEIA.md`](../equipes/LEIA.md), seções 7 e 8.

- **Data e hora:** 01/12/2026, 12h26 (conferida com `date`; as fotos do júri foram tiradas das 12h15 às 12h26)
- **Quem votou:** o júri do head de Mapa e arte (o voto que vale). Nenhum dos quatro olhos construiu, corrigiu ou editou nada.
- **O que foi julgado:** a passagem 1 do mapa e do motor (`AR-MAPA-001` a `AR-MAPA-027`) no commit `2292d3d`: `public/arena.html`, os arquivos soltos de `public/arena/`, `public/arena/modelos/` e `scripts/foto-arena.mjs`. A pasta `public/arena/partida/` ficou de fora (é de outra equipe). `git status` às 12h26: nenhum arquivo do mapa alterado depois do commit.
- **Régua usada:** [`../equipes/mapa-voto.md`](../equipes/mapa-voto.md), seção "Régua do voto" (12 critérios)
- **O que o júri recebeu:** só caminhos: a direção, a régua, as regras do voto, o molde, a comparação com a referência do gênero, as 27 fotos `r7-3-*` da equipe, a saída `r7-3-saida.txt` e a ferramenta `scripts/medir-quadro.py`. Não leu os pré-votos, o voto do júri da rodada 3, os pedidos de rodada nem as fichas de observação.
- **Modelo e formato do júri:** um agente (Fable 5.2) com quatro olhos, numa passada só.

**Onde estão as provas.** `r7-3-…` são as fotos da equipe, em `/hd/home/obra/iaorg-apoio/fotos/arena/r7/`. `juri7-…` são as do júri, em `/hd/home/obra/iaorg-apoio/fotos/arena/juri7/`: 59 fotos próprias (59 cargas da página, todas com "console: sem erros nem avisos"), 3 segundos quadros da mesma câmera e 5 recortes ampliados de fotos da equipe (`juri7-x1` a `x5`). As saídas do script estão em `juri7-saida.txt` e `juri7-saida-2.txt`.

**Três avisos sobre os papéis que o júri recebeu.**

1. A régua fala em "seis travessias"; a planta tem sete (3 vaus, 2 pontes, 2 passagens de pedra), como a comparação já registra. O júri julgou as sete.
2. O número do orçamento do modo leve não está na régua nem em nenhum papel do júri. O critério 11 foi julgado pelo que se mede: console, contagem de desenho e quadros por segundo em duas placas.
3. As tropas e os heróis em cima do mapa são da simulação de reserva. O júri não deu nota a eles (`AR-MAPA-011` é voto da equipe de unidades).

## A medida de máquina, refeita pelo júri

`python3 -I scripts/medir-quadro.py` sobre as fotos da equipe e sobre as oito capturas da referência (`/hd/home/obra/iaorg-apoio/comparacao/ref/dota2/`). Medianas. Os números da equipe em `r7-3-medidas-maquina.txt` se repetiram.

| Medida | Referência (8 capturas) | Arena, 8 vistas (f1, f2, f3, f4, f5, f6, f10, f11) | Arena ÷ referência | Arena, 14 vistas de perto de dia (f2 a f6, f11, f12, f14, f15, j2, j3, j5, j7, j8) |
|---|---|---|---|---|
| Contraste (RMS) | 0,178 | 0,172 | 0,97 | 0,172 |
| Cor (colorfulness) | 46,5 | 51,7 | 1,11 | 54,2 |
| Densidade de borda (detalhe) | 0,235 | 0,209 | 0,89 | 0,194 (0,83) |
| Desvio de detalhe entre regiões (foco) | 0,111 | 0,071 | 0,63 | 0,065 (0,58) |
| Detalhe que sobrevive a um quarto | 0,52 | 0,69 | 1,31 | 0,70 |
| Pixels quase pretos (abaixo de 0,08) | 1,8% | 0,8% | 0,44 | 0,6% |
| Pixels de brilho (acima de 0,92) | 0,30% | 0,05% | 0,17 | 0,05% |

Leitura do júri: os escuros de dia deixaram de fechar (era 4,2% na rodada 5, segundo a comparação; agora 0,8%). O detalhe fino subiu um pouco e ainda falta de perto. **O foco e o brilho não saíram do lugar:** o detalhe continua espalhado por igual e há um sexto dos pixels de brilho da referência. À noite, no mapa inteiro, 47% dos pixels ficam abaixo de 0,08 (44% a 49% nas três vistas de noite da equipe, f7, j4 e j6). Ao todo o júri mediu 99 imagens: 8 da referência, 30 da equipe e 61 próprias. Por isso nenhum critério de aparência de perto (4, 6, 8 e 9) recebeu 9,5 de olho nenhum.

Calibragem do olho: `dota2-03.png` e `dota2-06.png` ao lado de `r7-3-j3`, `r7-3-f2` e `juri7-z1`. A referência tem chão pintado à mão, silhueta de árvore que se reconhece folha a folha e lugares cheios ao lado de lugares calmos. A Arena é um diorama facetado, limpo e coerente, bonito a meia distância e simples de perto.

## Notas por critério

Olho 1: diretor de arte de cenário (preside). Olho 2: artista de terreno e vegetação. Olho 3: artista de luz. Olho 4: jogador veterano do gênero.

| Critério | Olho 1 | Olho 2 | Olho 3 | Olho 4 | Prova (caminho) e o que se viu |
|---|---|---|---|---|---|
| 1. Planta e proporções | 9,5 | 9,0 | 9,5 | 9,5 | `r7-3-f1-mapa-inteiro.png`, `public/arena/planta.js`, `juri7-b7-limite-nordeste-z1p4.png`. Bases nos cantos certos, rio na outra diagonal, rota do meio ÷ rota de fora 0,70 (o gênero pede 0,71), 11 torres por lado, 2 covas, 7 travessias: o veterano reconhece de relance e "dá para jogar". As covas (uma metida em cada margem), as prainhas e os acampamentos são desenho nosso. Lastro do 9,5: os números da planta contra a convenção, seção 2 da comparação. Olho 2: a selva é o mesmo quarto espelhado quatro vezes (`planta.js`, `QUARTOS`) e cada base é um quadrado de lado 47; de perto lê como carimbo. |
| 2. Leitura das rotas de longe | 9,5 | 9,5 | 9,0 | 9,5 | `r7-3-f1q-mapa-quarto.png`, `r7-3-f1q-mapa-quarto-ampliado.png`, `juri7-x1-noite-a-um-quarto-ampliada.png`. A 400×225 leem-se as três rotas, os discos de torre dos dois lados (ouro e vermelho) e contam-se as 7 travessias; nenhuma copa invade rota. Lastro do 9,5: 0,67 do detalhe do mapa inteiro sobrevive a um quarto (referência 0,52). Olho 3: de noite, a um quarto, as nossas rotas (terra sobre verde escuro) perdem contraste; ainda se leem, as deles (lilás claro) leem melhor. |
| 3. Dois lados, duas paletas | 9,5 | 9,0 | 9,5 | 9,5 | `r7-3-f1g-mapa-cinza.png`, `r7-3-f5g-base-adversaria-cinza.png`, `juri7-b2-limite-noroeste-z3.png` (as duas margens). Em cinza o lado se sabe pela base (clara contra escura) e pelo contraste da mata. Lastro do 9,5: nossa selva (f6) luminância 0,426 e cor 60,4; selva deles (f12) 0,356 e 28,1; nossa base contraste 0,208, a deles 0,147. No rio há árvores meio-vivas nas duas margens e o chão passa aos poucos: a passagem é de propósito. Olho 2: o relevo é o mesmo espelhado; o que muda de um lado para o outro é pintura e espécie, não a forma da terra. |
| 4. Terreno e chão | 8,5 | 8,0 | 8,5 | 8,5 | `r7-3-f5-base-adversaria.png`, `juri7-b1-limite-nordeste-z2.png`, `juri7-m3-fonte-deles-perto.png`: o terreno alto da base adversária acaba em linha de régua a leste e a norte. `juri7-d2-tablet-1024.png`, `juri7-d1-ultralargo-2560.png`: fora do 16:9 a moldura lê como uma caixa de degraus retangulares. `juri7-a4-rampa-base-chao-de-perto.png`: no pé da rampa, emenda macia mas reta, com um retângulo mais claro. `juri7-a9-nucleo-zoom-maximo.png`, `juri7-m1-nucleo-nosso-perto.png`: de perto a praça é chapa lisa. Medida de perto: borda 0,194 contra 0,235 (0,83). O que está bom: degraus de rocha na selva (`juri7-m7`), rampas de pedra, três chãos com borda gasta, rachas, sulcos de carroça e seixos (`juri7-a2`, `juri7-b4`). A régua pede "nenhuma emenda reta": há emenda reta. |
| 5. Rio, travessias e covas | 8,5 | 8,5 | 9,0 | 9,0 | `juri7-a1-cova-de-cima-manha.png`, `r7-3-f3-rio-e-cova.png`, `juri7-m6-ponte-de-baixo-perto.png`, `juri7-m9-passagem-de-pedra-perto.png`: cor pela profundidade, espuma na margem, marolas de perto, pedras e pontes bem apoiadas. É o trecho mais bonito do mapa. Dois quadros da mesma câmera a 1,5 s (`juri7-g1-agua-dois-quadros.png` e `-q2.png`) diferem em 45,9% dos pixels na margem com espuma e em 15,7% no canal, contra 2,3% na areia ao lado. As 7 travessias e as 2 covas se acham a um quarto. Defeito: nos três vaus a água funda acaba em poças de borda reta, em paralelogramo (`juri7-x5-recorte-pocas-retas-do-vau.png`, recorte de `r7-3-f2`; `r7-3-f11`; `juri7-b2`). Em 4:3 o rio sai do quadro como faixa reta cortada no canto (`juri7-d2`). As covas estão vazias (o Guardião é de outra fase) e o júri não descontou isso. |
| 6. Selva | 8,5 | 8,0 | 8,5 | 8,5 | Nossa: `r7-3-f6-selva.png`, `juri7-a2-rota-de-baixo-amanhecer.png`, `juri7-m7-acampamento-nosso-perto.png`, `juri7-n1-noite-nossa-selva-dois-quadros.png`. Quatro espécies em bosques, orla de arbusto e capim, acampamentos com tenda, cerca e fogueira: densa e com cara própria. Dois quadros (`juri7-g2-selva-dois-quadros.png` e `-q2.png`) diferem em 27,7% dos pixels nas copas e em 1,5% no chão da clareira. Deles: `r7-3-f12-selva-deles.png`, `juri7-a7-selva-deles-perto-10h.png`, `juri7-b6-limite-leste-z4.png`, `juri7-z3-selva-deles-zoom-12.png`. De cima as copas leem como pilhas de lajes facetadas (pedra, não árvore), tronco e galho quase não aparecem e as trilhas internas se confundem com o chão da mata. Medida de f12: cor 28,1, contraste 0,151, desvio entre regiões 0,055 (metade da referência). Olho 4: do nosso lado as árvores desenham o caminho; do lado deles não sei por onde se passa. |
| 7. Construções e escala | 8,5 | 8,5 | 9,0 | 9,0 | `r7-3-f1q-mapa-quarto-ampliado.png`: torre, quartel, Núcleo e fonte se distinguem a um quarto. `juri7-z1-torre-meio-zoom-12.png`: a torre tem cerca de quatro alturas de herói. `juri7-m1-nucleo-nosso-perto.png`, `juri7-m2-nucleo-deles-perto.png`: torres, quartéis e Núcleo assentam com sombra de contato; os quartéis feitos por código têm o vocabulário das peças prontas. Defeitos: em `juri7-m5-cova-de-cima-perto.png` o disco de pedra da cova de cima é cortado pelo barranco a leste, com borda serrilhada, e o santuário fica na beira do declive; em `juri7-m4-cova-de-baixo-perto.png` o pavilhão branco é um bloco liso, sem o vocabulário das outras peças, e a laje de baixo parece passar da borda do patamar. Olho 1: o que há "de nosso" sobre o Núcleo é um octaedro com um aro de placas lisas (`construcoes.js`, linhas 519 a 536): cumpre a letra da régua, não tem marca própria. |
| 8. Luz, sombra, dia e noite | 8,5 | 8,5 | 8,5 | 8,5 | De dia e no sol baixo: `r7-3-j3-torre-meio.png`, `r7-3-j5-fim-de-tarde-perto.png`, `juri7-a2-rota-de-baixo-amanhecer.png`. Sombra macia que dá volume e não esconde rota; ouro com contraluz só na orla. De noite: `juri7-n1-noite-nossa-selva-dois-quadros.png` (fogueiras, tochas e pontos de vaga-lume: legível e bonita), `juri7-a5-nossa-base-madrugada.png`, `juri7-a6-selva-deles-noite-perto.png`. Nenhum brilho estourado (no máximo 0,33% de pixels acima de 0,92 nas 91 fotos medidas da equipe e do júri). Defeitos: (a) à noite a brasa das fendas vira um reticulado de linhas e pontos laranja na escarpa, nos cantos de cima da vista padrão, no computador e no celular (`juri7-x3-recorte-noite-canto-direito.png`, de `r7-3-f7`; `juri7-x2-recorte-celular-noite-topo.png`, de `r7-3-j6`; repete em `juri7-e1`, `e2` e `e3`); (b) a virada não é contínua: luminância média 0,300 às 17h36, 0,241 às 17h54, **0,274 às 18h00**, 0,223 às 18h06 e 0,136 de noite (`r7-3-f10`, `juri7-t1`, `t2`, `t3`): o mapa escurece, clareia de novo quando a luz troca de sol para lua e escurece outra vez; às 6h00 é igual (`juri7-t4`); (c) a noite é um quadro só das 18h15 às 5h45: 5h23, 19h17 e 0h00 medem o mesmo 0,136 (`juri7-e1`, `e2`, `e3`); (d) de dia há um sexto dos pixels de brilho da referência. Olho 3: é brilho próprio com defeito visível; não chega a 9. |
| 9. Vida e detalhe | 8,5 | 8,5 | 8,5 | 9,0 | `juri7-m7-acampamento-nosso-perto.png`, `juri7-m8-acampamento-deles-perto.png`, `juri7-a4-rampa-base-chao-de-perto.png`, `juri7-n1…`, `juri7-a6…`, `r7-3-f8-pesado.png`. Dentro do mapa todo recorte tem algo para olhar (tendas, fogueira, cerca, carrinho, ruína, estátua, túmulos, cristal, tocha, pontos de vaga-lume, brasa, fumaça) e nada tapa rota. Mas o detalhe é espalhado por igual, sem lugar cheio ao lado de lugar calmo (desvio entre regiões 0,065 de perto, contra 0,111); a moldura, que ocupa cerca de um terço do quadro em 16:9 e perto da metade em 4:3 e 21:9, não tem vida nenhuma; na foto parada as aves leem como lascas brancas sobre as copas (`r7-3-f6`, `r7-3-f11`). Olho 4: para quem joga, o que conta é que nada atrapalha a leitura. |
| 10. Câmera e minimapa | 8,5 | 9,0 | 9,0 | 8,5 | Clique no minimapa (`juri7-saida.txt`, `juri7-h1` a `h4`): em (−0,4; 0,3) a câmera vai a [−38; 28,5], o ponto exato; no centro, a [0; 0]; em pé o minimapa gira com a vista e o clique na ponta de baixo leva à nossa base. Limites: 11 fotos forçando a câmera para fora (`juri7-b1` a `b7`, `c2`, `c4`, `h3`, `r7-3-f15`) e nenhuma mostra fundo vazio. Celular: `r7-3-f9-celular.png`, `juri7-c1`, `c2`, `c3`: em pé o mapa vira losango com a nossa base embaixo, a melhor solução do conjunto; na vista padrão os dois vaus das rotas de fora ficam cortados pela borda lateral do quadro. Defeitos: (a) na aproximação do clique (2,6) o alvo trava em z = −54,7 ao norte e em 61,9 ao sul: a nossa base centraliza e a adversária não; o cristal do Núcleo deles fica a menos de 10 px da borda de cima, encostado no placar (`r7-3-j11-minimapa-clique.png`, `juri7-x4-recorte-nucleo-deles-sob-o-placar.png`, `juri7-p2`); (b) em 4:3 e 21:9 o mapa ocupa pouco mais da metade da largura e o resto é moldura (`juri7-d2`, `juri7-d1`); (c) na aproximação máxima (20×) a praça é só chapa lisa e o disco da torre mostra serrilhado (`juri7-a9`); até 16× a imagem segura (`juri7-z2`). Suavidade de arrastar e aproximar: só leitura de código (`camera.js`, linhas 158 e 159: alvo e distância seguem por 1 − e^(−9·dt)); vai para o dono. |
| 11. Orçamento e limpeza | 9,0 | 9,0 | 9,0 | 9,0 | Console sem erro nem aviso nas 59 cargas do júri e nas 27 da equipe (`juri7-saida.txt`, `juri7-saida-2.txt`, `r7-3-saida.txt`). Modo leve: 300 chamadas e 464 mil triângulos no mapa inteiro; o pior quadro de perto, 403 chamadas e 534 mil. Modo pesado: 540 chamadas e 1,82 milhão, com mata mais densa, fumaça e brilho (`r7-3-f8`, `juri7-p1`, `juri7-p2`): diferença clara. Quadros por segundo no modo leve, 1600×900: RTX 3050 sem teto, 219 no mapa inteiro e 192 de perto (`q1`, `q2`); placa integrada Intel (ADL GT2), 53 com o teto de 60 e 68 sem teto (`q3`, `q4`, `q6`), e 60 em 390×844 (`q5`). Folga larga na placa dedicada, justa na integrada. Na viagem do clique no minimapa a média de 2 s caiu de cerca de 57 para 39 a 40 na RTX 3050 (`h1`, `h2`, `h3`). Sem o número do orçamento nos papéis, o júri não dá mais que 9. |
| 12. Originalidade | 9,0 | 9,5 | 9,5 | 9,0 | Busca por nomes de jogos, heróis e criaturas conhecidos em `public/arena/*.js` e `public/arena.html`: nenhum. `public/arena/modelos/LEIAME.md`: peças prontas de licença CC0, autorizadas pelo dono em 30/11/2026. `planta.js`: a planta não repete mapa conhecido. Chão, água, mata, quartéis, pontes, fontes e covas são feitos por código. Olho 1: torre, castelo, tenda e túmulo têm a cara do pacote pronto, que quem conhece reconhece; não é jogo existente, mas a identidade é emprestada. Olho 4: lado vivo verde e ouro contra lado gasto roxo e brasa é a divisão clássica do gênero; é convenção e foi pedida na direção, mas falta um traço que só a Arena tenha. |

Nenhum critério teve dois olhos com dois pontos ou mais de diferença.

## Nota de cada olho

Média dos critérios, arredondada para baixo em meio ponto. Como todos os olhos têm critério abaixo de 9, vale a trava: a nota do olho é a do critério mais baixo.

| Olho | Papel | Média | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|---|---|
| 1 | Diretor de arte de cenário (preside) | 8,83 → 8,5 | **8,5** | `r7-3-f1q-mapa-quarto-ampliado.png`: a um quarto o mapa inteiro se lê e os dois lados se separam | `r7-3-f12-selva-deles.png` e `juri7-d2-tablet-1024.png`: metade do mapa é uma mata que lê como pedra, e fora do 16:9 a moldura vira caixa |
| 2 | Artista de terreno e vegetação | 8,75 → 8,5 | **8,0** | `juri7-a1-cova-de-cima-manha.png`: rio, margem, ponte e acampamento a meia distância | `juri7-a7-selva-deles-perto-10h.png` (copas em laje) e `juri7-m3-fonte-deles-perto.png` (terreno alto cortado a régua) |
| 3 | Artista de luz | 8,96 → 8,5 | **8,5** | `juri7-n1-noite-nossa-selva-dois-quadros.png`: noite legível, com fogo, tocha e vaga-lume | `juri7-x3-recorte-noite-canto-direito.png`: reticulado laranja na escarpa, na vista padrão da noite |
| 4 | Jogador veterano do gênero | 8,96 → 8,5 | **8,5** | `r7-3-f1-mapa-inteiro.png` com `planta.js`: a planta confere em todos os números | `r7-3-j11-minimapa-clique.png`: clico na base deles e o Núcleo fica colado no placar; e na mata deles não leio as trilhas |

## Resultado

- **Mediana:** 8,5 (notas 8,0, 8,5, 8,5 e 8,5; a média das duas do meio)
- **Menor voto:** 8,0
- **Reprovado.** Passa com mediana 9,5 ou mais e nenhum voto abaixo de 9. A rodada 7 fica guardada como está; nenhum item vira "feito".

O que o júri diz em uma frase: a planta, a leitura de longe e as duas paletas estão no nível de aprovar (9,0 a 9,5); o que segura a nota é o acabamento de perto, a mata do lado adversário, a noite e uma família de bordas retas.

## As três correções que mais sobem a nota

Em ordem de ganho. Cada uma destrava o critério mais baixo de pelo menos um olho.

1. **A mata do lado adversário tem de ler como árvore, e as trilhas dela como caminho** (critério 6; pesa no 3 e no 9; é a trava do olho 2). Prova: `r7-3-f12-selva-deles.png`, `juri7-a7-selva-deles-perto-10h.png`, `juri7-b6-limite-leste-z4.png`, `juri7-z3-selva-deles-zoom-12.png`; medida de f12: cor 28,1, contraste 0,151, desvio entre regiões 0,055. O que se pede: copa rala e recortada, com tronco e galho à vista de cima, no lugar da laje facetada cheia; menos copas empilhadas; trilha interna um tom acima do chão da mata, com a borda desenhada.
2. **A noite e a virada do dia** (critério 8; é a trava do olho 3). Prova: `juri7-x3-recorte-noite-canto-direito.png` e `juri7-x2-recorte-celular-noite-topo.png` (reticulado); `juri7-t1`, `t2`, `t3` com as luminâncias 0,241, 0,274 e 0,223 (virada); `juri7-e1`, `e2`, `e3` (noite única). O que se pede: tirar o reticulado da brasa nas escarpas da moldura; a virada escurecer sem voltar a clarear às 18h00 e às 6h00; a noite, que dura onze horas e meia no relógio de verdade, não ser um quadro só; a moldura do nosso lado não fechar em preto.
3. **Bordas de régua e peças mal assentadas** (critérios 4, 5 e 7; é a trava do olho 2 no terreno e está na nota dos quatro). Prova: `r7-3-f5-base-adversaria.png`, `juri7-b1`, `juri7-m3` (terreno alto da base adversária em linha reta); `juri7-x5-recorte-pocas-retas-do-vau.png`, `juri7-b2` (água funda em paralelogramo nos três vaus); `juri7-m5` (disco da cova de cima cortado pelo barranco); `juri7-m4` (pavilhão branco liso); `juri7-d2`, `juri7-d1` (moldura em degraus retangulares fora do 16:9). O que se pede: entortar a borda do terreno alto deles; desfazer o corte reto da água funda; dar às duas covas um patamar onde o disco e a construção assentem inteiros, e ao pavilhão o vocabulário das outras peças; quebrar o retângulo da moldura.

Fora das três, e barato: o alvo da câmera que trava em z = −54,7 na aproximação 2,6 e deixa o Núcleo adversário colado no placar (critério 10, `r7-3-j11`). Menores: o foco (detalhe por igual, 0,58 da referência de perto), o brilho de dia (um sexto da referência), as aves que leem como lascas brancas e uma marca própria sobre o Núcleo.

## Votos cruzados

Este júri votou a entrega inteira pela régua do mapa. Os itens abaixo fecham com outro júri, que a direção chama; as medidas do júri do mapa que servem a eles estão na coluna do meio.

| Júri chamado | Itens | Resultado | Onde está o voto |
|---|---|---|---|
| desempenho | `AR-MAPA-024`, `AR-MAPA-025` | não votado aqui. Medidas à mão: 53 quadros/s na placa integrada em 1600×900, 219 na RTX 3050 sem teto, queda para 39 a 40 na viagem do clique no minimapa | a direção chama |
| partida | `AR-MAPA-007` | não votado aqui | a direção chama |
| unidades | `AR-MAPA-011` | não votado aqui. De perto as tropas simuladas leem como pinos; só o herói tem forma (`juri7-z1`) | a direção chama |
| interface | `AR-MAPA-021` | não votado aqui. O placar encosta no Núcleo adversário na vista do clique (`juri7-x4`) | a direção chama |

## Para o dono conferir (prova humana)

O júri é um agente: só teve foto, medida, dois quadros da mesma câmera e leitura de código. Não viu nada em movimento, não segurou aparelho e não ouviu nada.

| Item | O que falta ver ou testar | A prova de máquina que ficou no lugar |
|---|---|---|
| Arrastar e aproximar | Se são suaves com o mouse e com o dedo (pinça) num celular de verdade, e se há tranco na viagem do clique no minimapa | `camera.js` (suavização exponencial); 57 quadros/s com o teto de 60 na RTX 3050; média de 39 a 40 durante a viagem do clique |
| Água, vento e aves | Se o movimento agrada e se as aves leem como aves | Dois quadros a 1,5 s diferem em 45,9% (espuma), 27,7% (copas) e 1,5% a 2,3% (chão) |
| A noite numa tela de verdade | Se a mata da esquerda e a moldura fecham em preto no brilho do celular e do monitor dele | 47% dos pixels abaixo de 0,08 no mapa inteiro à noite (`r7-3-f7`, `juri7-e1`) |
| O reticulado laranja da noite | Se cintila quando a câmera anda | `juri7-x3` e `juri7-x2` (foto parada) |
| A virada das 18h | Ver ao vivo, pelo relógio, se o mapa clareia de novo às 18h00 | luminâncias 0,241, 0,274 e 0,223 em `juri7-t1`, `t2`, `t3` |
| O lado adversário para quem tem 12 mil horas | Se a mata deles lê como floresta morta ou como pedra, e se dá para achar as trilhas | `r7-3-f12`, `juri7-a7`; a opinião do júri é que lê como pedra |
| Celular de verdade | Quadros por segundo e toque no minimapa de 148 px num aparelho fraco | 60 quadros/s em 390×844 emulado na placa integrada do notebook (`juri7-q5`); nenhum celular foi medido |
| O mapa fora do 16:9 | Se o enquadramento em tablet e em monitor ultralargo incomoda | `juri7-d2` e `juri7-d1`: o mapa ocupa pouco mais da metade da largura |

## Para o roadmap

- **Itens que passam a "feito":** nenhum.
- **Itens que seguem "em obra":** a passagem 1 inteira (`AR-MAPA-001` a `AR-MAPA-027`) e os cinco itens da medida (`AR-MAPA-044` a `AR-MAPA-048`). Pela medida do júri: escuros de dia resolvidos (0,8% contra 1,8% da referência); detalhe fino em parte (0,89 no conjunto, 0,83 de perto); foco e acentos de luz sem ganho (0,63 e 0,17).
- **Pedidos a outras equipes:** unidades (as tropas de perto); interface (a margem do placar sobre o mapa); desempenho (a placa integrada e a viagem do clique).
- **Para a direção:** pôr na régua o número do orçamento do modo leve e trocar "seis travessias" por sete. Nenhuma rodada do mapa chegou a 9,5 até aqui (a régua cita 8,25, 8,8 e 9,15 nas três primeiras; o histórico do git cita pré-voto 9,25 na rodada 6 e 9,0 na 7; este júri dá 8,5, meio ponto abaixo do pré-voto): a direção confere se vale a seção 8, item 6, de `LEIA.md`.
- **Gasto da equipe e do júri nesta rodada:** o júri fez 59 cargas da página (cerca de 10 s cada), mediu 99 imagens e leu 5 documentos, 7 arquivos de código por inteiro e os comentários de outros 7. O gasto em pontos fica para a direção medir.
