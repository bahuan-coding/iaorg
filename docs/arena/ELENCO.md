# O elenco da Arena: o catálogo

Entrada "a partida inteira na tela" ([`equipes/partida-na-tela.md`](equipes/partida-na-tela.md)), 01/12/2026, rodada 1. Código em `public/arena/elenco/`; encaixes no motor em `public/arena/main.js`. Provas (fora do repositório) em `/hd/home/obra/iaorg-apoio/fotos/arena/sim/`.

Regra de ouro: **nada se mexe sem um lance.** O elenco lê o retrato da partida (`partida/index.js`, `retrato()`) e escuta os lances (`arena.aoLance`). Com a fonte parada, as tropas ficam na pose de espera e os heróis na de descanso.

## Os encaixes (número 1)

| O quê | Onde | Como |
|---|---|---|
| `window.__arena` | `main.js` | `cena`, `camera`, `planta` (o módulo inteiro), `alturaEm(x, z)`, `relogio` (`tela`, `agora`, `decorrido`, `vel`, `semente`), `qualidade`, `reduzido`, `aoQuadro(fn)`, `aoLance(fn)`, `aoQueda(fn)`, `aoReinicio(fn)`, `lance(l)`, `retrato()`, `recentes()`, `frase(l)`, `palco()`, `passo(seg)` |
| A partida simulada | `main.js` (`criarPartida`) | `diaComprimido({ semente })` tocado no relógio da tela; 144 s de partida por segundo de tela, e os trechos sem lance de jogo acelerados até 8 vezes (a partida inteira cabe em ~6,5 min). A tabela tela → partida é fixa por semente: a mesma semente dá a mesma partida |
| Parâmetros | página | `?t=` (segundos de tela), `?vel=` (fixa a velocidade), `?semente=`, `?manual=1` (o tempo só anda com `__arena.passo(seg)`: o vídeo a passo fixo), `?fonte=demo` (o simulador antigo), `?elenco=0`, `?movimento=reduzido` |
| O palco | `main.js` | o estado das construções: a vida da torre desce devagar até a do lance (os três níveis de dano aparecem), uma queda por vez (3,2 s entre uma e outra, 6 s depois do Núcleo), escudo da pressão. `construcoes.js`, `vida.js` e o minimapa leem o palco |
| O elenco | `elenco/index.js` | `import()` com `instalar(arena)`; sem a pasta, a página abre com o mapa, o placar e a partida andando. Peça que falha não derruba as outras |
| A partida seguinte | `main.js` | 14 s depois da última queda, a semente seguinte; `construcoes.reiniciar()` ergue as torres e o Núcleo, os faróis reacendem |

## As unidades

| Unidade | Arquivo | Do que é feita | Nasce de | De perto / de longe |
|---|---|---|---|---|
| Tropa nossa | `tropas.js` | Knight assado (andar 6 quadros, golpe 6, espera 1), armadura na cor do tipo; 1,95 de altura | `onda_sai`; espera no rio sem push; `onda_cruza`; `onda_chega` (cerco); `onda_recua` | assada até 80 de distância (no máximo 30, as mais perto); depois boneco de 80 triângulos na cor do tipo |
| Estandarte da onda | `tropas.js` | haste e bandeira de frente para a câmera, com a forma do tipo: estrela (criação), cruz (correção), losango (reforma), seta (ligeira), anel (vigia), livro (escribas), martelo (sapadores) | a onda | cresce até 1,8 vez de longe; lê em tons de cinza |
| Tropa adversária | `tropas.js` | esqueleto por motivo: lacaio (teste), guerreiro (CI), ladino (trava) | `adversarias_surgem`; cai em fila (0,18 s entre uma e outra) com lascas de osso em `adversarias_abatidas` | assada / boneco roxo |
| Cerco | `tropas.js` | as tropas que chegaram, em volta da primeira torre deles de pé na rota; a torre treme a cada golpe | `onda_chega`, `cerco` | quando a torre cai, o cerco anda até a próxima: é o avanço |
| Placa de contagem | `tropas.js` | número da onda na cor do time | a onda | só de longe (câmera acima de 150) |
| Herói | `herois.js` | aventureiro KayKit da classe (`arquetipos.js`), 1,42 vez o tamanho do escritório; anel da classe com borda escura; placa com nível, título (◆ para agente de IA) e barra | `heroi_entra` (surge na fonte), `heroi_trabalha` (na frente da rota, ao lado da onda), luta com as adversárias na rota, `heroi_descansa` (senta), `reuniao` (praça), Guardião aberto (vai à cova), `heroi_sai` (volta à fonte e some), `classe` (troca o personagem) | esqueleto animado até 190; depois um losango na cor da classe |
| Guardião do rio | `guardiao.js` | colosso de seixos do leito presos por veios de brasa, musgo nos ombros, cabeça de laje com olhos de brasa; 12,5 de altura (~4 heróis); por código | `guardiao_surge`: lama onde a água recua, fendas de brasa em raios, chão escurecido, sobe tremendo; bate no chão (onda de choque) quando há herói na cova; `guardiao_vencido`: as brasas apagam e ele se desfaz em seixos que rolam e afundam | placa "Guardião do rio" com barra (a barra desce com a luta, mas só o lance o vence) |
| Mensageiro | `efeitos.js` | Rogue dourado correndo | `mensageiro`: corre da beira do rio pela rota do meio até a praça; fogos se `ok`; `volta`: caminho contrário | |

## As construções vivas (estados no motor, `construcoes.js`)

| Estado | Lê como | Vem de |
|---|---|---|
| Rachadura (vida < 0,8) | fendas escuras em zigue-zague na base | `torre_dano` |
| Fumaça (vida < 0,6) | a fumaça de `vida.js` | `torre_dano` |
| Fogo (vida < 0,32) | cinco chamas no topo; as fendas acendem em brasa | `torre_dano` |
| Golpe | o topo treme | o cerco batendo |
| Escudo | véu dourado sobre a nossa torre de fora | `pressao` (some com o abate) |
| Queda | o topo desaba (1,4 s), poeira, lascas, o entulho e o chão queimado ficam | `torre_cai`, uma por vez |
| Núcleo | treme 1,4 s, o cristal apaga, afunda inclinado, fica o entulho com brasas | `nucleo_cai` |
| Tiro | projétil de luz em arco com rastro, na cor do time, em quem está no alcance (14) | a partida pôs a tropa ali; o abate pela torre (`por: 'torre'`) manda um tiro forte em cada tropa que cai |

## Os efeitos (`efeitos.js`), todos com fim em até 2,4 s

| Família | Cor | Forma |
|---|---|---|
| criar | ouro | coluna que sobe |
| consertar | verde | cruz que sobe e anel |
| melhorar | laranja | três anéis em espiral subindo |
| explorar | ciano | leque à frente do herói |
| planejar | anil | quadro e quadro girado no chão |
| revisar | lilás | olho (elipse) com pupila |
| ensinar | creme | três orbes em órbita |
| lançar | vermelho | flecha que corre à frente |
| conversar | rosa | duas ondas |
| simples | branco quente | anel |

Escala: pequena 1, média 1,45, épica 2,4 (a suprema, 3,2). A energia dá a força. `trabalho_longo` repete a habilidade da família.

| Lance | Efeito |
|---|---|
| `suprema` | a forma da família em 3,2, onda de choque até 70 de raio, coluna de 60 de altura, 0,9 s de câmera lenta, anúncio "Suprema: <família>" |
| `invocacao` | `n` luzes na cor da classe em órbita do herói (até 12); `n: 0` as desfaz |
| `sequencia` | aura (anel) na cor da classe no chão, enquanto aberta |
| `nivel` | três anéis que sobem; o número do nível acende |
| `item` | orbe dourado sobre a cabeça e o nome do feito na placa |
| `nucleo_cai` | poeira, a onda de luz dourada que corre o mapa, "Objetivo cumprido", fogos sobre a nossa base |
| reinício | "A partida seguinte começa" |

## A tela mínima (`tela.js`, provisória) e a câmera (`diretor.js`)

- Placar do topo (motor): relógio da partida (decorrido), torres de pé de cada lado, hora do mapa e a velocidade (×144). Abaixo, um disco por herói (cor da classe, nível, título; apagado quando descansa).
- Registro dos últimos seis lances em palavras (`partida/texto.js`), com o título da classe no lugar do código do herói; os lances de jogo em negrito.
- Minimapa: ondas (cor do tipo), adversárias (roxo), heróis (disco da classe), Guardião (laranja), torres caídas (X).
- Diretor: abre na vista de luta (zoom 3,7: o herói com ~6% da altura da tela a 720 linhas) seguindo o herói que luta; vai ao Núcleo (5), torre que cai e Guardião (4), suprema (3), choque de ondas (2), mensageiro (1); fica de 4 a 8 s; quedas seguidas seguram a câmera. Qualquer gesto devolve o controle por 20 s. Com `?cam=`, o diretor não mexe.

## Movimento reduzido

Sem câmera lenta, sem fogos, onda de luz mais fraca, aura sem pulsar, Guardião sobe sem tremer.

## As fotos (rodada 1)

`/hd/home/obra/iaorg-apoio/fotos/arena/sim/`: `r1-choque*` (choque na rota de baixo), `r2-heroi*` (o herói e o escudo da pressão), `r2-guardiao*` (o Guardião surge), `r3-queda*` (torres caindo, câmera do diretor), `r3-nucleo2*` (o Núcleo cai), `video/` (os quadros do vídeo) e `partida-simulada.mp4`.

## As rodadas de prova e crítica (rodada 1 desta entrada)

1. `r1-choque*`: as tropas paravam a 3 unidades uma da outra (a folga da partida) e não se tocavam; a bandeira virava uma barra branca deitada. Corrigido: as frentes andam até a outra no choque; a bandeira olha para a câmera.
2. `r2-heroi*`, `r2-guardiao*`: herói sem posição ao pular com `?t=` (descansando); o herói dentro da onda; o Guardião pequeno, com musgo demais e um disco escuro no céu que lia como defeito. Corrigido: posição na rota, herói ao lado da onda, Guardião de 12,5, sem o disco do céu.
3. `r3-queda*`, `r3-nucleo*`: a câmera voltava ao herói entre duas quedas seguidas; a fumaça das ruínas (90 s em `vida.js`) cobria a base deles; a onda de luz passava de 2 s. Corrigido: a câmera segura quedas seguidas; 12 s de fumaça por ruína; a onda dura 2,2 s.
4. `video/v1-*` (vídeo v1): o esqueleto lilás virava borrão; o anúncio da suprema sumia quando o Guardião caía no mesmo instante; o anel de cinza das ruínas deles brilhava branco à noite; depois de um pulo, o cerco da base deles ficava vazio; o herói ficava para trás quando as ondas entravam no cerco. Corrigido: esqueleto cor de osso com disco roxo, anúncio cortado volta depois do grande, anel de cinza mais escuro, o cerco se completa pela rota, o herói avança com o cerco.
5. `r4-cerco*`, `video/v2-*` (vídeo v2): conferência das correções e o mensageiro.

A medida de máquina (`python3 -I scripts/medir-quadro.py`) nas vistas de luta `r2-heroi-q3`, `r1-choque-q3`, `r3-queda-q2`, `r3-queda-q4`, `r2-guardiao-q4` (medianas; entre parênteses o Dota 2 de `comparacao/LEIA.md`): contraste 0,188 (0,178), cor 53,6 (46,5), borda 0,198 (0,235), desvio entre regiões 0,074 (0,111), retenção a um quarto 0,70 (0,52), escuros 0,9% (1,8%), claros 0,09% (0,30%).

## Rodada 2 (pedido: [`equipes/elenco-rodada-2.md`](equipes/elenco-rodada-2.md))

Provas em `/hd/home/obra/iaorg-apoio/fotos/arena/sim2/`. A página abre com a partida de demonstração da equipe da partida (`partidaDeDemonstracao()`, 16h00 a 16h07, de dia; cinco heróis com nome); `?fonte=dia` toca o dia comprimido da rodada 1. `__arena.quando(tipo, n)` dá o segundo de tela do n-ésimo lance de um tipo (as fotos e o vídeo vão ao instante certo).

### 1. Um corpo por tipo de tropa (`elenco/corpos.js`)

| Tropa | Corpo KayKit | O que carrega (por código, preso ao osso da mão a cada quadro assado) | Passo e golpe |
|---|---|---|---|
| criação (feat) | Knight | flâmula alta nas costas e espada curta | marcha firme; golpe de cima |
| correção (fix) | Knight | escudo-torre no braço esquerdo, inclinado para a câmera | passo largo; golpe curto |
| reforma (refactor) | Barbarian, 1,12× | martelo de duas mãos, cabeça de bloco | passo pesado, lento |
| ligeira (perf) | Rogue, 0,9× | duas lâminas | corre em vez de marchar; golpe rápido |
| vigia (test) | Ranger | arco alto | gesto de soltar (de longe) |
| escribas (docs) | Mage | cajado com lanterna acesa (luz) | passo lento |
| sapadores (chore) | Rogue_Hooded | carrinho de mão à frente; picareta no golpe | passo médio |

O golpe tem oito quadros (eram seis). Provas: `r1-tropas-cor.png`, `r1-tropas-cinza.png` (o mesmo quadro em tons de cinza: as sete peças se distinguem), `r1-tamanhos.png` (3, 5 e 7). O laboratório (`?lab=tropas|tamanhos|habilidades|carga`, `elenco/lab.js`) monta as cenas de prova fora da partida.

### 2 a 6

- **Choque:** várias ondas no mesmo choque ficam lado a lado na rota, cada uma com a sua frente e o seu estandarte; os heróis lutam no flanco. A câmera fecha a 8,5 no choque (era 4). `r2-choque*`.
- **Guardião:** barra grande no topo com o nome e quantos heróis estão na cova; a câmera fica na cova enquanto ele está de pé (prioridade 4,5: só o Núcleo a tira de lá); os heróis chegam um a um (1,6 s entre um e outro) e ficam em leque do lado da câmera; o golpe ergue o braço em 1,1 s com o punho aceso, desce em 0,18 s, bate (anel, lascas, tremor) e quem está perto recua com o gesto de levar o golpe; cada acerto dos heróis dá um tranco nele. A queda dura 3,9 s: cambaleia 0,9 s (brasas fulguram, câmera lenta 0,5×, tremor), a barra se esvazia, ele se desfaz. `r3-guardiao-tira.png`.
- **Torre:** o motor avisa 1,5 s antes (`aoPreQueda`) e o diretor corta seco para a torre (corte, não viagem, quando o lance está a mais de 30 de distância); a queda leva 2,4 s: estremece, tomba girando no pé para o lado da rota e de onde a onda veio, a base some na batida, segunda nuvem e tremor; o cerco espera a torre cair e passa por cima do entulho a caminho da próxima. **Defeito antigo corrigido em `construcoes.js`:** com as torres em blocos de 30, a queda e o tremor escreviam o índice errado (a torre que caía não tombava). `r4-torre-tira.png`.
- **Mensageiro:** carregado na instalação; a câmera vai com ele (prioridade 3,5, sem média de posição) da beira do rio até a praça; rastro dourado. `r5-mensageiro-tira.png`.
- **Nomes:** registro, placas e discos usam `nomesDaGravacao` e `frase(l, opcoes)` de `partida/texto.js`: "Ana (Baluarte)", nunca `h-ana`; o item também sai por extenso.
- **Brilho:** halos aditivos virados para a câmera (miolo quase branco, halo na cor de quem bate, até 0,6 s): golpe das tropas e dos heróis, queda das adversárias, projétil e impacto da torre, batida do Guardião, miolo das habilidades, lanterna dos escribas.

### 7. As provas que faltavam

`r7-habilidades-q3.png` (as dez formas nas três escalas), `r7-suprema-tira.png`, `r7-celular-q2.png` (390×844), `r7-reduzido-q2.png` (`?movimento=reduzido`: sem tremor, sem câmera lenta), `r7-carga-perto.png` e `r7-carga-mapa.png` (200 tropas e 10 heróis).

### Medidas e vídeo (rodada 2)

- Medida de máquina nas vistas de luta (`python3 -I scripts/medir-quadro.py`, quadros do vídeo v3: choque, abate, Guardião, suprema): **claros de 0,18% a 0,34%** (rodada 1: 0,09%; referência: 0,30%); contraste 0,17 a 0,19; cor 33 a 53; escuros 1,3% a 2,7%.
- Orçamento (modo leve): partida de 292 a 369 chamadas e até 461 mil triângulos; 200 tropas e 10 heróis de perto, 380 e 432 mil; mapa inteiro com a carga, 315 e 499 mil. Console sem erro nem aviso em todas as capturas. Quadros por segundo não medidos.
- Vídeo: `partida-simulada-v3.mp4` (73 s, 1280×720, 12 q/s, 16h00 a 16h07, de dia) e `partida-simulada-v3-leve.mp4` (crf 27, 12 MB). Quadros em `video/v3-*`; o roteiro de gravação em `video/gravar-v3.sh`.

## Rodada 3 (pedido: [`equipes/elenco-rodada-3.md`](equipes/elenco-rodada-3.md))

Provas em `/hd/home/obra/iaorg-apoio/fotos/arena/sim3/`.

1. **A luta das tropas** (`tropas.js`). A linha de contato de cada rota é o meio das duas frentes que a partida segura; ela anda para o lado de quem tem menos tropas no choque (soma de `n` das ondas contra a força das falhas, ambos do retrato da partida), a até 0,55 por segundo, no máximo 3,2 de cada lado. Uma faixa de chão pisado marca onde ela está. A fila da frente bate e avança 0,42 no golpe; no instante do impacto (fase 0,52 do golpe) a tropa da frente do outro lado mais perto leva um tranco: recua 0,62 e inclina para trás. No abate (`adversarias_abatidas`) a fila da frente cai para trás (escorrega 0,7, morte assada em seis quadros) e a fila de trás dá um passo e ocupa o lugar antes de cair (0,6 s entre filas). As nossas não caem (regra). Barra de vida curta (26×6 pixels, ouro para nós, roxo para eles) sobre cada tropa da frente em luta, só com zoom da câmera a partir de 4,5; desenho de apoio: desce com os golpes levados, não decide quem cai. O diretor acompanha a 7 (era 5). Prova: `r12-choque-tira.png` (câmera fixa, zoom 14, 1,8 s entre quadros; a linha mede 0,48 → 2,13 com vantagem nossa 0,07).
2. **Guardião no centro.** O pavilhão branco da nossa cova foi rebaixado em `construcoes.js` (mesmos degraus e mesmo chão, altar e quatro tocos de coluna com friso de ouro, 1,9 de altura; era 5,2). A câmera mira o corpo dele (cova + 1,6, −0,8), não a cova + (3, 4,5). Prova: `r7-guardiao-tira.png`, mesma sequência da rodada 2.
3. **Torre à vista.** A poeira do racho é rasteira (0,35 a 0,7, sobe 0,1 a 0,35/s) e a da batida corre pelo chão com teto de 1,6 e achatada; o meio do tombo fica limpo. Prova: `r6-torre-tira.png` (quadros 4 e 5).
4. **Leitura de longe.** Sete bonecos de longe, um por tipo, com a peça exagerada (estandarte alto, escudo largo, martelo, duas lâminas abertas, arco, cajado com lanterna, carrinho); as adversárias seguem com o boneco de lança. A placa de contagem da onda tem a forma do lado (nossa quadrada com borda de ouro, deles losango roxo); o disco redondo fica só para o herói. Prova: `r13-mapa-q2.png` e `r13-mapa-quarto.png`.
5. **Habilidades.** A fila das épicas tem espaço próprio (19 entre uma e outra, era 13; 30 abaixo da média) e as formas largas encolheram (leque 3,8, losango 3,6, olho 3,6, ondas 3,6 vezes a escala): nenhuma passa de 9,1 de raio na épica. A suprema não tem mais o miolo de luz: anel no chão em volta do herói, coluna que nasce 4,2 acima dele, a forma da família na escala épica e a onda de choque. Provas: `r8-habilidades-q2.png`, `r11-suprema-tira.png`.
6. **Celular** (390×844): o registro mostra as três últimas linhas, uma linha cada, até um sexto da tela; o minimapa sobe acima delas; a barra do Guardião usa a largura da tela e quebra o subtítulo se faltar espaço. Prova: `r10-celular-q2.png`.
7. **Lâminas da ligeira** mais largas e grossas, com guarda em cruz; **mensageiro** sai de um portão de luz (arco dourado que sobe do chão em 0,35 s e se apaga em 2 s).

Vídeo: `partida-simulada-v4.mp4` e `partida-simulada-v4-leve.mp4`, os mesmos segmentos e instantes da v3 (roteiro em `video/gravar-v4.sh`).

## Rodada 4: a nossa partida (pedido da direção, 01/12/2026, 19h44 e 21h20)

Pedido: tocar a partida real da pasta local (`?fonte=nossa`), com o elenco real, o nome sempre primeiro e a marca da empresa no nosso lado; e, pela direção nova do dono (21h20, topo de [`DIRECAO.md`](DIRECAO.md)), a direção entra no jogo como personagem. Os dados reais e a marca ficam só em `public/arena/local/` (fora do git, servidos só nesta máquina); o código lê o que estiver lá e, sem a pasta, a página segue como antes. Nenhum nome, foto, perfil ou cor de marca está no código: tudo vem do elenco real e de `empresa.json` da pasta local.

O roteiro (cinco linhas, escritas antes de mexer; conferidas no fim desta seção):

1. Abre a cartela: o logotipo da empresa, a partida, as horas de começo e fim, e o elenco pelo nome, com o papel da direção e os epítetos.
2. O dono do produto entra pela fonte com o rosto dele (pele, cabelo, barba, camiseta, brinco, da aparência do elenco real) e deixa um rastro na luz da identidade visual dele a cada passo; a placa diz só o nome.
3. Ele pede: o pedido vira habilidade, a suprema corta a tela, e o registro escreve o nome dele, sem a classe.
4. A direção, figura de luz quente sem rosto, espera ao lado dele na base e anda até onde a ação dela acontece; as equipes de agentes que ela chama são figuras de capuz sem rosto, cada uma na cor da sua frente; os quartéis e as torres nossas levam a marca da empresa.
5. Quem clica num herói (ou a câmera que o segue) vê a ficha: a foto (só a da pasta local), o nome grande, o papel curto, o epíteto, o perfil e o que ele fez na partida.

### O que entrou

| Peça | Arquivo | O que faz |
|---|---|---|
| A nossa partida | `main.js` (`lerNossa`) | `?fonte=nossa` lê `gravacao.json` e `elenco-real.json` da pasta local; casa os heróis pelo nome, pelo código ou pelos apelidos; nome, tipo, papel e epíteto vão para a configuração da partida, e aparência, perfil e foto ficam em `arena.nossa`. Toca comprimida (escala 75, os trechos parados até 10 vezes mais rápido: ~8 min de tela para 25 h), com a hora real no relógio do topo; `?t=` aceita a hora (`t=21h46`, `t=01/12-09h56`). Sem os arquivos, a demonstração, como antes. O selo diz DADOS REAIS |
| O nome primeiro | `nomes.js` (`quemE`, `fraseSeca`), `herois.js`, `tela.js` | placa, disco do topo e registro dizem só o nome; a classe da pessoa do elenco real não aparece em lugar nenhum (no lugar, o epíteto); a do agente vai pequena na ficha; o nível aparece sempre. A demonstração segue com os nomes fictícios dela |
| A pessoa com a cara dela | `pessoas.js` (`lerAparencia`, `montarPessoa`) | a aparência em palavras vira cores e peças: o Bárbaro do KayKit repintado triângulo a triângulo (pele, cabelo raspado, barba com uma parte dos fios grisalhos, sobrancelhas suaves, camiseta, calça), brinco e sorriso por código, presos ao osso da cabeça. A cor de base da barba sai sem os "fios grisalhos" (eles são uma parte dos fios, não a cor toda) |
| O rastro de luz | `rastros.js` | três fitas na luz da identidade visual da pessoa, com faíscas, quando ela anda e quando lança habilidade |
| A direção no jogo | `direcao.js` (`montarDirecao`, `ehDirecao`), `herois.js` | o agente do elenco real cujo papel começa por "a direção" ganha corpo próprio, feito por código: manto de pano claro iluminado por dentro, capuz inclinado para trás com o miolo de luz no lugar do rosto, duas mãos de luz soltas que fazem os gestos, pontos de luz em órbita e o brilho no chão; flutua, sem pernas, a 0,9 do tamanho do herói. Sem marca de empresa nenhuma. Sem ação (descansa ou fora), não some nem senta na rota: vai para o lado do líder (a pessoa cujo papel diz "líder") quando ele está na base, ou espera na praça; com ação (rota, cova do Guardião), anda até lá. Na tela, a cor dela é creme; o âmbar fica para o líder |
| As equipes de agentes | `pessoas.js` (`geometriaDoAliado`, `FRENTE`), `efeitos.js` | capuz sem rosto e fenda de luz, na cor da frente da equipe (mapa e motor, partida e dados, elenco e tela), lida da linha do tempo |
| A ficha | `ficha.js` | abre no clique (placa, disco ou corpo) e, curta, quando a câmera acompanha um herói; foto só da pasta local (sem foto: a inicial; agente: o capuz; direção: a figura de luz), nome, papel curto (o começo do papel, até os dois-pontos), epíteto, nível, perfil, o que fez até o instante e os três últimos lances com a hora real; o botão Acompanhar |
| A marca da empresa | `marca.js` | só com `empresa.json` na pasta local: o sinal em papel sobre o ladrilho na cor da marca (disco do time no topo, escudos dos quartéis, placas das torres, marcos da praça e da fonte; nunca em pano), o logotipo (o arquivo) na cartela e no topo, os pictogramas da família da marca no registro. De noite, o ladrilho no tom da noite |
| Câmera | `diretor.js` | a entrada e as habilidades da pessoa chamam a câmera (prioridade 2,5); o pedido espera até 3 s o corpo de quem acabou de entrar (antes, a câmera perdia a entrada) |
| Laboratório | `lab.js` | `?lab=retrato` (com `?fonte=nossa` e `?cam=`): a pessoa, a direção e uma figura de equipe lado a lado, de frente para a câmera, a zoom 18 |

### Provas (fora do repositório)

`/hd/home/obra/iaorg-apoio/fotos/arena/nossa/`: `retrato-lab.png` e `lider-de-perto-com-foto.png` (o herói de perto e, ao lado, a foto: montagem só local), `topo-nomes.png`, `ficha-lider.png`, `ficha-direcao.png`, `direcao-ao-lado-do-lider.png`, `lance-1-*`, `lance-2-*`, `lance-3-*`, `demo-sem-local.png` (a demonstração com os nomes fictícios), `nossa-partida-amostra.mp4` (38 s, 1280×720, 12 q/s, 25 MB) e `nossa-partida-amostra-leve.mp4` (8 MB); roteiro de gravação em `video/gravar-nossa.sh`. Console sem erro nem aviso em todas as capturas.

### O roteiro conferido

1 a 3 e 5 batem com o vídeo e as fotos. O 4 bate em parte: a direção espera ao lado do líder e anda até a cova e as rotas; a marca está nos escudos e torres. As ações da direção (o plano, a convocação, o júri) ainda são as do gênero ou linhas do registro: as mecânicas das nossas ações vêm na próxima etapa, pelo roteiro.

### O que falta

- O "parecido com a pessoa" só o dono confirma.
- Os heróis somem sob a copa das árvores quando a câmera os segue pela mata (a vista fica no chão da floresta).
- De noite, a pessoa de camiseta escura lê pelo anel e pelo rastro, pouco pelo corpo.
- A imagem Docker (`Dockerfile` copia `public/`) levaria a pasta local se fosse montada nesta máquina; o Netlify não a leva (só copia arquivos listados). Falta `public/arena/local` no `.dockerignore`, que não é arquivo desta equipe.
