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

## Rodada 1 das ações: as nossas ações na tela (primeira de duas entradas)

Pedido da direção (01/12/2026, depois da direção nova do dono, no topo de [`DIRECAO.md`](DIRECAO.md)): o que se joga é o nosso trabalho. Esta entrada faz as pessoas e o núcleo do catálogo de [`ROTEIRO.md`](ROTEIRO.md), de 1.0 a 1.7, com o nome, a cena e a linha que explica de lá. Código em `public/arena/elenco/acoes.js` (novo), com encaixes em `herois.js`, `pessoas.js`, `ficha.js`, `nomes.js`, `efeitos.js`, `guardiao.js`, `lab.js`, `index.js`, `main.js` e `arena.css`. Provas (fora do repositório) em `/hd/home/obra/iaorg-apoio/fotos/arena/acoes/`.

O roteiro desta entrada (cinco linhas, conferidas no fim):

1. Quem assiste vê o dono no alto do Mirante, a direção na Praça ao lado do Quadro, a convocadora no Círculo e a estrategista na Mesa de Mapas, cada um no lugar fixo dele.
2. A ordem do dono desce do Mirante como um anel de luz e ergue o Estandarte na Praça; a força, a escala e a intenção estão na bandeira, e a linha diz que o texto nunca aparece.
3. A direção abre o plano no Quadro, leva a ficha ao Círculo, a convocadora toca o sino e o esquadrão sai com os emblemas, marchando até a oficina da frente.
4. A oficina acende enquanto a equipe trabalha; a equipe volta com o baú lacrado e a nota a giz, ou vira pedra e areia.
5. O júri julga no Tribunal: os juízes sobem com as máscaras, a pedra da nota aparece sobre a água e fica vermelha abaixo de 9,5.

### As pessoas

| Quem | Arquivo | O que mudou |
|---|---|---|
| O líder | `pessoas.js` | a sobrancelha brava do Bárbaro sai do modelo (os triângulos dela somem) e entram duas linhas finas, quase retas, com o meio um pouco mais alto (expressão neutra e simpática); a cabeça encolhe 14% em volta do pescoço, com o brinco, o sorriso e a sobrancelha no mesmo grupo; o cabelo raspado mais escuro; um celular na mão direita, que só aparece no gesto da ordem |
| As pessoas do time que o dono apresentou | `pessoas.js`, `acoes.js` | o corpo sai da aparência em palavras (`elenco-npcs.json`, na pasta local): o Ladino do KayKit, que já tem cabelo, repintado e completado com as peças do vocabulário de `pessoas.js` (pele, roupa, brincos, boca, sardas e cabelo feito aqui). Nenhuma peça de obra de terceiros. Sem a pasta local, cada uma é uma figura de capuz baixo, sem rosto, na cor do papel |
| Placa e ficha | `acoes.js`, `ficha.js` | a placa diz o nome (na versão pública, o papel); na apresentação e no laboratório, "do time" e o gesto ("o sino"; "rumo, pesquisa e código"). O clique abre a ficha curta: retrato (a foto, só da pasta local, quando existir; sem foto, a inicial), nome, "do time · o gesto" e "sem fato com hora nesta partida" |
| O jeito | `acoes.js` | a convocadora fica no Círculo e toca o sino a cada equipe; a estrategista lê na mesa e ergue os olhos quando o dono passa. A personalidade de cada uma na Arena é do roteirista, com o OK do dono: até lá, só o gesto do papel |
| Os lugares fixos | `herois.js`, `acoes.js` | no episódio (a nossa partida), o dono sobe ao Mirante pela escada e não sai de lá; a direção fica na Praça, ao lado do Quadro, e só sai para o gesto de uma ação (levar a ficha, abrir o plano) |

### As ações do núcleo (`acoes.js`)

| Ação | Lugar | O que se vê | O fato |
|---|---|---|---|
| 1.0 o Balcão | do lado de fora do Portão, na quina da base | balcão em traço de desenho (branco com contorno de tinta): quem vende, quem compra, a moeda que vai de um ao outro e o pictograma da loja que passa de contorno a cheio; "ilustração" no canto; o escudo da empresa no Portão só na versão interna | nenhum (ilustração). Abre o episódio, 4,8 s depois da cartela |
| 1.1 a Voz | Mirante, escada, Praça | o dono ergue o celular; o anel de luz rola escada abaixo até o mastro; o Estandarte sobe até a altura da força, com a borda da escala (fina, dupla, coroada) e o emblema da intenção; o rosto do dono no alto do quadro (só a versão interna); Voz Forte (0,75 ou mais): 3 s antes o dono já ergue o celular e a câmera vai a ele, meio segundo de escuro, a onda corre o mapa | `ordem` |
| 1.2 o Veredito | Mirante | a peça entregue espera ao lado do dono (Silêncio); "De novo": a bandeirola sobe baixo sobre a peça e ela desce a escada até a oficina que a fez; "Sol": o cone de luz sobre a oficina e a peça no pedestal da Praça; "Tremor": o chão racha do Mirante à oficina e treme | `entrega`, `reacao` |
| 1.3 o Quadro | Praça | lousa de pedra escura, inclinada para a câmera; um sulco por passo, claros; o passo em curso pulsa; o feito acende em ouro; plano novo: os sulcos deslizam para o lugar novo; placa "plano · N passos" | `plano` |
| 1.4 o Chamado | Praça, Círculo | a direção leva a ficha (o emblema e o número) até a convocadora; um toque de sino por equipe; o anel acende; o esquadrão sobe do chão, um por papel, com o emblema no peito (martelo, pena, lente, régua, olho); placa "equipe do Mapa · cinco especialistas" (sem nome no código da equipe, só quantos são); a fila marcha até a oficina, a Mesa de Mapas ou a rota do Tribunal | `convocacao` |
| 1.5 a Obra | oficina de cada frente, na beira da rota, antes do rio | alpendre com a placa da frente; na frente, a forja (bigorna, brasa, martelo, fagulhas), o tripé (o flash) e o instrumento (a agulha no arco); a lâmpada acende enquanto há equipe; a estação do ofício trabalha | `convocacao` até `equipe_volta` |
| 1.6 o Retorno | rota, Praça | entregou: o primeiro da fila carrega o baú lacrado até os pés da direção, e a nota a giz aparece na tampa; parcial: volta de mãos vazias; caiu: os especialistas viram pedra e se desfazem em areia onde estão | `equipe_volta` |
| 1.7 a nota | Tribunal (a cova do lado deles) | giz na tampa; Lente: o auditor com a lente no assento (no episódio, a auditoria é a Lente, e o colosso do lado deles não sobe); Pedra: os quatro juízes sobem dos assentos com a máscara do olho, o baú se abre com o giz, as placas sobem (sem número: o envelope não traz a nota de cada um), a pedra lavrada com a nota sobe da água e fica vermelha abaixo de 9,5; o júri repetido com o mesmo resultado só acende a pedra | `juri`, auditoria |

- **A linha que explica**, na primeira vez, embaixo e sozinha, com as palavras do roteiro; na versão interna, o nome no lugar de "o dono" e "a direção". O registro não repete a explicação da partida (`nomes.js`).
- **No episódio**, a habilidade, a suprema e as luzes em órbita do gênero ficam fora da tela (o pedido é a Voz; as equipes saem do Círculo), e torre só cai com júri aprovado: o marco sem aprovação fica no estado da torre (`main.js`), e o dano não passa das rachaduras.
- **Os degraus da Casa** são peças, não relevo: o que pousa na Praça mede a altura do degrau por um raio de cima, guardado por quadradinho.
- **Câmera:** as cenas chamam o diretor pela ordem do roteiro (regra 6): Voz Forte 4,8; Veredito 4,6; júri 4,2; auditoria 3,8; Voz 3,2; Chamado 3; Retorno 2,9; Quadro 2,7; o Balcão 2,4.

### O laboratório

`?lab=acoes&acao=pessoas|balcao|voz|veredito|quadro|chamado|obra|retorno|nota` (com `?fonte=nossa`, `?t=01/12-09h58` e `?manual=1`): a partida fica congelada no instante de `?t=` (`main.js`), cada cena repete sozinha num ciclo, com números de exemplo iguais aos da gravação, e o canto diz "laboratório". `?lab=grade` mostra a grade da base de 5 em 5 (onde cada lugar foi pousado).

### Provas (fora do repositório)

`/hd/home/obra/iaorg-apoio/fotos/arena/acoes/`: `pessoas-1-lider-e-direcao.png`, `pessoas-2-estrategista.png`, `pessoas-3-convocadora.png`, `pessoas-lider-com-foto.png` (só local); três quadros por ação, `1.0-balcao-1..3.png` a `1.7-nota-1..3.png`, e a tira de cada uma (`*-tira.png`); em `trabalho/`, as rodadas de conferência (a partida real das 09h56 às 10h04, a demonstração sem a pasta local e o laboratório na versão pública). Console sem erro nem aviso em todas.

### O roteiro conferido

1, 3 e 5 batem com as fotos. O 2 bate, mas o Estandarte lê pequeno no plano da Praça. O 4 bate; o giz da tampa e os emblemas no peito leem só de perto.

### O que falta (segunda entrada)

- As ações de 1.8 a 1.20: o Drone e a fila no ar, a Régua, o Campo de Provas, os dois Faróis, a Ampulheta e os Cristais, o Apagão (no episódio, o incidente ainda é o colosso da cova nossa), o Estafeta (a peça hoje aparece ao lado do dono, sem a corrida), o Pombo, o Portão com as fechaduras, a Carta Selada, o marco fincado (a pedra ao pé da torre), o Rumo e o Estudo.
- A direção descendo à rota (3.1): no episódio ela ainda não sai do alto da base.
- A personalidade da convocadora na Arena (do roteirista, com o OK do dono) e a conferência dos emblemas antes de soltar a equipe.
- A copa das árvores sobre quem a câmera segue (da rodada 4).

## Rodada 2 das ações: segunda entrada (de 1.8 a 1.20)

Pedido da direção (02/12/2026): no mesmo padrão da primeira entrada, as ações de 1.8 a 1.20 do catálogo de [`ROTEIRO.md`](ROTEIRO.md), a direção fazendo as ações dela em cena, o laboratório completo e três quadros por ação. Código em `public/arena/elenco/acoes2.js` (novo; usa o que `acoes.js` passa em `util`), com encaixes em `acoes.js` (a linha que explica diz se entrou; `util` passa as oficinas, os juízes e o auditor), `direcao.js` (a luz e a pedra da direção), `lab.js` (as cenas novas), `index.js` (`acoes2` logo depois de `acoes`), `arena.css` e `scripts/foto-arena.mjs` (a captura que perde o Chrome no meio agora termina na hora e diz por quê).

O roteiro desta entrada (cinco linhas, escritas antes de mexer):

1. As máquinas do trabalho aparecem pelas peças delas: o drone sobe do Tripé e volta, os outros esperam no ar; a régua varre o quadro e a agulha para entre o nosso número e o da referência; os alvos acendem atrás da Forja; os dois faróis acendem quando a direção ergue as mãos.
2. A cota é uma ampulheta no Mirante, ao alcance do dono, e no canto da tela; quando segura, a cinta fecha e a luz da direção baixa.
3. No Apagão, a Fonte seca, as lâmpadas apagam em onda e os agentes viram pedra; o dono e a convocadora ficam em cor.
4. O Estafeta corre da oficina ao Mirante com o rolo; o pombo pousa no Quadro; o Portão fecha com a barra e as fechaduras; o marco é uma pedra numerada ao pé da torre deles, que fica de pé.
5. A Carta Selada é desenho, com o selo do estado no canto; o Rumo e o Estudo são da estrategista, só no laboratório, sem hora.

### As ações (`acoes2.js`)

| Ação | Lugar | O que se vê | O fato |
|---|---|---|---|
| 1.8 o Drone | o Tripé de cada oficina, o céu sobre a rota | o drone sobe do Tripé, voa até o ponto da rota, dispara o flash e volta; o Tripé pisca junto. Enquanto um está fora, os outros esperam enfileirados sobre o telhado da oficina, de luz apagada, e andam para a frente quando a vez chega. Capturas do mesmo instante saem juntas e piscam fora de compasso (o "drones demais"). A foto voa até a direção, que olha. Placa "drone: uma foto da tela" na primeira vez, quando o episódio não gasta a linha com ele | `captura` (a frente; sem frente, o Tripé de cima, onde está a frente das fotos) |
| 1.9 a Régua | ao lado do Instrumento da oficina | o quadro medido num cavalete; uma barra de luz varre o quadro de ponta a ponta; o mostrador com a marca de ouro da referência, a agulha que para no nosso número, a distância acesa entre as duas, em por cento ("abaixo" ou "acima"); o número sobe até a direção. Sem valor, não há agulha nem câmera | `medida` (`valor`, `referencia`, `unidade`); sem envelope com valor, a medida que só um documento traz vem da pasta local, com "do documento" |
| 1.10 o Campo de Provas | ao lado da Forja, na beira da rota | dezesseis alvos em duas fileiras; acendem da esquerda para a direita (aceso passa, apagado falha); a placa diz a conta exata ("passaram de total"); com mais testes que alvos, cada alvo vale a mesma parte. A câmera vai na primeira vez e quando algum falha | `teste` (`passou`, `falhou`) |
| 1.11 os Dois Faróis | nas duas bordas do mapa do nosso lado (oeste e sul) | a direção ergue as duas mãos; uma luz sai dela até cada farol e, atrás da luz, um arco cheio na cor dela se desenha até o farol e some depois que ele acende (vermelho, se o envio falhou); a lanterna acende e o facho gira, um farol depois do outro; envio que falhou pisca vermelho. Um plano aberto de 2 s na primeira vez | `envio_git` (`remotos`, `ok`) |
| 1.12 a Ampulheta e os Cristais | no Mirante, atrás do dono; e no canto da tela | a areia é a cota gasta; a cinta de ferro fecha no gargalo quando o ritmo segura (o fio de areia afina) e abre quando solta; a leitura baixa depois de uma alta gira a ampulheta, com "dedução: a cota renovou"; quando solta, "esperou" e o tempo entre as duas leituras. Os Cristais (as contas) ficam no parapeito do Mirante; na troca, o da vez apaga e desce e o dono pega outro, que acende. Na versão pública, sem porcentagem e sem Cristais. Quando segura, a luz da direção baixa; com equipes paradas, ela pousa no degrau da Praça até soltar | `energia`, `troca_de_conta` |
| 1.13 o Apagão | a Fonte, as lâmpadas da base e das oficinas, as tochas do nosso lado | o aviso: as lâmpadas piscam três vezes em 3 s. A Fonte seca (o leito rachado, o jato some); as lâmpadas e as canaletas de luz apagam em onda, da Fonte às rotas; a luz do dia baixa. Os esquadrões, os drones, os juízes, o auditor e o Estafeta viram pedra onde estão (quem o incidente derrubou racha e vira areia, pela primeira entrada); a direção vira pedra só se o documento disser que caiu, com a placa "do documento". O dono e a convocadora ficam em cor, com a luz quente no chão. A volta: a água sobe, as lâmpadas acendem em onda, a cor volta; a placa diz a duração, que é o intervalo entre o lance que abre e o que fecha | o lance do incidente (`guardiao_surge`/`guardiao_vencido` com motivo `incidente`); no episódio, o colosso não sobe |
| 1.14 o Estafeta | da oficina ao Mirante, pela rota e pela escada | figura de capuz em tamanho de herói, com o rolo lacrado (vídeo, áudio) ou a folha (o resto); corre a rota, sobe a escada, entrega; o dono recebe; versão nova: deixa o rolo novo e desce com o anterior (fica sempre um). Corridas seguidas esperam a anterior. A direção despacha com um gesto | `entrega` (`formato`) |
| 1.15 o Pombo | da borda oeste do mapa ao alto do Quadro | o pombo com o recado na pata pousa na borda do Quadro; a direção vira para ele; ele volta | `recado` |
| 1.16 o Portão | o portão da base | duas folhas com ferragem; fechado, a barra de ferro atravessa as folhas; aberto, as folhas giram para dentro e a luz sai pelo vão; o postigo na folha da direita; a fechadura do dono (o anel na cor dele) aparece a partir do primeiro fechamento pela regra; a do júri, com um encaixe por júri que o objetivo pede, aparece a partir da hora em que a regra dela foi escrita e acende o encaixe do júri que passa. Estado deduzido: muda sem animação, com "dedução" na placa | `portao` (`estado`, `deduzido`); a hora da fechadura do júri, da pasta local |
| 1.17 a Carta Selada | o Balcão, o postigo, o Círculo, a oficina, o Mirante | cena desenhada: o mapa escurece; o selo "desenho, sem dado real" no canto do começo ao fim; a carta sai do Balcão e chega ao postigo; a convocadora vai ao postigo, lê o selo ("selo: cliente"), leva o caso ao Círculo e toca o sino uma vez; a carta vai à oficina, que acende; o rascunho sem selo sobe ao Mirante; o dono põe o selo (na cor dele) e solta a resposta, que desce num fio da cor dele até o postigo e sai; a convocadora abre a portinhola e não toca na carta. 12 s, o traço em giz por cima do mapa | nenhum (o repasse existe e ainda não há dado); `interacao_negocio` encena a mesma cena |
| 1.18 o Marco fincado | ao pé da torre deles da rota daquele marco | a pedra cai e se finca, com o número gravado ("N de M", os marcos do objetivo) e a placa curta; a torre fica de pé; a câmera vai toda vez, 1,6 s. No pulo, as pedras já fincadas aparecem sem câmera | `torre_cai` sem júri aprovado (a contagem vem do `objetivo` da causa) |
| 1.19 o Rumo | a Mesa de Mapas e as três rotas | a mesa ganha o mapa das três rotas; a estrategista se levanta e finca as bandeirolas numeradas; a cada uma, um fio de luz pontilhada acende na rota de verdade até onde o trabalho vai chegar, com o número na ponta | sem envelope (`roadmap` não existe): só no laboratório, sem hora |
| 1.20 o Estudo | da Mesa de Mapas à Biblioteca das Ruínas (a ruína nossa mais perto da base, com estantes de pedra) | a estrategista sai com a lanterna apagada, anda até as ruínas, estuda (as folhas abertas na pedra, a lanterna acendendo aos poucos) e volta com ela acesa até a direção; só então a oficina acende. Sem resposta, a lanterna volta apagada | sem envelope (`pesquisa` não existe): só no laboratório, sem hora |

### A direção em cena

Além de receber a Voz, abrir o Quadro e levar a ficha (primeira entrada): olha as fotos (a foto voa do drone até ela, que ergue as mãos), lê a medida (o número sobe até ela; no laboratório, ela fica diante do Instrumento), acende os Faróis (as duas mãos no alto e a luz que sai dela), despacha o Estafeta, recebe o pombo, baixa a luz quando a cota segura e pousa no degrau com equipes paradas, vira pedra no Apagão quando o documento diz que caiu. Na versão interna, a partir da hora em que a pasta local diz que ela entrou no jogo, o aviso (vira o capuz para o Portão, a luz sobe) e, no Chamado seguinte, a descida: passa ao lado do Portão fechado com as fechaduras, volta pela frente da Casa, entra na rota do meio entre as torres e para antes da travessia (`ENTRADA` em `acoes2.js`; `lugarDaDirecao` passa a dar o caminho dela).

### Os fatos que só um documento dá (pasta local, `acoes-elenco.json`)

`medidas_do_documento` (a medida cujo envelope veio sem valor), `apagao[<id do incidente>].direcao` (a queda da direção), `portao.fechadura_do_juri_desde` (a hora da regra do júri), `entrada_no_jogo` (a hora e a rota) e `linhas_do_episodio` (as oito linhas que o roteiro do episódio põe na tela; as outras ações se mostram sem linha). Cada um com a fonte ao lado. Sem a pasta, nada disso aparece.

### O laboratório

`?lab=acoes&acao=drone|drones|fila|regua|provas|farois|ampulheta|apagao|estafeta|pombo|portao|carta|marco|rumo|pilha|estudo|descida` (com `?fonte=nossa`, o `?t=` de um instante em que o dono e a direção estão na arena, e `?manual=1`), além das cenas da primeira entrada. Cada cena repete num ciclo, com números de exemplo do tamanho dos da gravação, e o canto diz "laboratório".

### Os tipos que não chegam como lance na nossa gravação

`medida` (o envelope da medida veio sem valor e a porta da partida o recusa: a Régua do episódio vem da pasta local, "do documento"), `troca_de_conta` (nenhuma troca na gravação; os Cristais só aparecem no laboratório), `interacao_negocio` (nenhuma: a Carta é desenho), `roadmap` e `pesquisa` (não existem no contrato). O incidente chega como o lance do Guardião, com o motivo.

### Depois das fotos (03/12/2026, madrugada)

As fotos de 1.8 a 1.20 estão na pasta das provas, três quadros por ação, e a tabela ação → cena → prova, com a resposta do roteirista a cada uma, está no pré-voto [`votos/acoes-rodada-2.md`](votos/acoes-rodada-2.md). Consertos que as fotos pediram: no episódio, o diretor (`diretor.js`) não pede mais a cova do Guardião no incidente (a câmera ia ao rio vazio enquanto a base apagava; agora fica na Fonte); o arco do envio nos Faróis; a câmera do Marco mira entre a pedra e a torre; o laboratório ganhou `fila` (o antes e o depois da fila de capturas) e `pilha` (a pilha do documento na Mesa, que não é o Rumo), e o plano médio dos Faróis.


## Episódio 1 na tela e em vídeo (03/12/2026)

Pedido da direção: pôr o Episódio 1 do roteiro na tela (`?fonte=nossa&episodio=1`) e em vídeo, com som. O roteiro do episódio fica na pasta local (fora do git); o código só lê caminhos e nomes de campo.

### O modo episódio

- `main.js` lê `roteiro-episodio-1.json` da pasta local (gerado do roteiro por um gerador que também fica lá e confere cada texto letra por letra contra o roteiro). Os segmentos do roteiro levam o segundo de tela à hora da partida: cada cena com a duração escrita, o tempo morto comprimido, e o salto de uma cena para outra é um corte (a partida remonta pelo retrato).
- `elenco/episodio.js` põe por cima: o cartão de hora no canto; a fala do Cronista e a linha que explica, embaixo, com o texto do roteiro sem palavra mudada; as placas sobre o lugar de cada uma; a cartela de título com o logotipo da empresa, lido das peças da pasta local; a câmera de cada plano (o diretor automático não mexe); o "Continua" do fim. O que o roteiro pede e a partida não tem é encenado sem fato novo: o escritório antigo e os seis cenários da primeira versão, o prólogo em sépia, o Tremor, a luz pelo Portão, os caixotes, as notas a giz. Nenhuma torre cai: o marco é a pedra numerada ao pé da torre.
- **Conserto desta entrada:** o corte que sai de dentro de um incidente (a abertura fria mostra o Apagão e corta para a véspera) deixava a Fonte seca e a base escura pelo resto do trecho. No recomeço, `acoes2.js` desfaz o Apagão; se o retrato novo estiver dentro de um incidente, `sincronizar()` apaga de novo.
- **Conserto desta entrada:** no plano fechado do dono antes da Voz Forte (1:58), o retrato dava o líder por fora: a cada quadro ele descia a escada do Mirante, ia à Fonte e sumia, e a câmera que o seguia acabava na Fonte. Agora, nas cenas que o roteiro marca com o dono no Mirante (a lista `lider` do roteiro), `herois.js` o mantém no Mirante mesmo com o retrato o dando por fora; o plano começa no Mirante (`comeco`) enquanto o corpo dele carrega.

### O som

- **Na página:** `main.js` instala o motor de som (`som/index.js`): nada toca antes do primeiro toque de quem assiste; o botão no canto de cima, à direita, diz "Som ligado" ou "Som desligado" e alterna (a escolha vale só enquanto a página está aberta: nada é guardado no navegador). Nas fotos e nos vídeos, a página fica muda e sem o botão.
- **No episódio** (`som/episodio.js`, na página e no vídeo): o Guardião não aparece, então o incidente toca o Apagão (a energia desce, as lâmpadas estalam em onda, a música some até a luz voltar) e a volta da máquina; a auditoria toca a lente no Tribunal e os achados caindo; a torre que a gravação derruba toca a pedra de marco fincada; a suprema e o mensageiro do jogo calam. A lista `som` do roteiro dá as cenas encenadas sem lance (a moeda do Balcão, a cartela, o anel da Voz Forte, o Tremor, os cenários apagando, os caixotes, a carta, o giz, o "Continua") e as ordens para a música (baixa, corta, o silêncio de 1 s antes dos clímaxes, o trecho sem música, o clímax que entra).
- **O sino do Círculo** entrou no motivo da convocação (`som/lances.js`): uma badalada por equipe, antes do tambor e do chamado. Os outros motivos das nossas ações já existiam: a voz do dono (`ordem`), o plano que acende, o esquadrão, o martelo do júri, o drone, os dois faróis, a ampulheta, o mensageiro (`entrega`).
- **No vídeo:** `node scripts/som-render.mjs --episodio=1` refaz o que a página toca, passo a passo (12 quadros por segundo, três passos de 1/36 s por quadro, o corte remontando a partida em silêncio), põe as nossas ações na frente e no centro e os lances do jogo ao fundo, pela rota, e masteriza a -16 LUFS. A bateria do som (`scripts/test-som.mjs`) segue passando inteira.

### O vídeo

Gravado a passo fixo (`?manual=1`, `__arena.passo(1/12)`), 1280x720, 12 quadros por segundo, por software, em trechos de cerca de 40 s que começam e acabam em cortes do roteiro (no corte a página remonta a partida, como no começo de um trecho: a emenda não se vê). Antes de cada trecho o gravador espera a memória livre passar de 5,6 GB (o guardião de memória da máquina fecha o navegador automático abaixo de 4 GB); o trecho que cai é retomado do último corte antes do primeiro quadro que falta. A fila de captura fica livre entre um trecho e outro. A montagem junta os quadros e a trilha, faz a cópia leve em duas passadas (até 25 MB, sem cortar) e as folhas de contato (um quadro a cada 5 s). Os roteiros de gravação e montagem e todas as saídas ficam fora do repositório, na pasta de apoio da obra (`fotos/arena/episodio1/`).

**Duração:** o roteiro tem 5 min 59 s (a bíblia pede de 4 a 6 minutos); o pedido desta entrada falava de 3 a 5. Vale o roteiro: cortar um minuto é revisão do roteiro, não da tela.

### Segunda leitura do episódio (03/12/2026, tarde)

Depois do pré-voto da primeira gravação (6,5, com a câmera como o defeito mais grave), a mesma entrada refez:

- **O plano de cinema** (`camera.js`, opção `cinema`; `episodio.js`, campos do plano no roteiro): um plano pode trazer inclinação própria em graus (`inclina`, e `inclina2` para a grua), a altura do olhar acima do chão e do degrau (`olho`), a distância mínima (`perto`) e a distância em unidades (`dist`, `dist2`) no lugar do zoom. Fora do episódio nada muda: a câmera segue a 56 graus. Os planos fechados do roteiro usam isso: o dono no Mirante, de frente e quase na altura dos olhos (0:07, 0:47, 1:58); a direção na Praça (0:09); o Balcão e o Portão vistos de baixo (0:03, 0:11, 1:53); os caixotes (2:35); a grua que desce atrás da direção no clímax 3 (5:34); o fecho no Balcão (5:52).
- **O plano novo no próprio quadro do corte:** no episódio, `main.js` posiciona a câmera de novo depois que o episódio escolhe o plano do quadro; antes, o primeiro quadro de cada corte ainda mostrava o plano anterior.
- **Clareiras só no episódio:** as árvores da borda que ficavam entre a câmera baixa e o Balcão, o Portão e a plataforma da primeira versão saem (instâncias zeradas, em coordenadas do mundo); a partida normal mantém a floresta.
- **A noite de transmissão:** no episódio, a exposição sobe com a noite (até 38%) e a luz do céu também (até 55%), para que os planos de noite se leiam; a aparência do mapa (`luz.js`) não mudou.
- **O clímax 3:** a partida mantém a direção na Praça durante o episódio (`herois.js`); o roteiro a faz descer. `episodio.js` a leva do Círculo, contornando a Casa, pelos degraus e pela rota do meio, até parar antes da travessia: anda e depois para.
- **Os caixotes (2:35):** cada um pousa no chão do seu lugar (antes ficavam enterrados no degrau da Praça), em madeira que se lê à noite; como a direção não está na partida nessa hora, a figura dela fica no lugar dela, como na apresentação.
- **Sem pílula:** em `arena.css`, nenhum rótulo é mais cápsula, caixa com borda ou caixa alta espaçada: placas, cartões, a cartela, a ficha, o selo da ação e o placar do fim são texto simples com sombra.
- **O som:** a escolha de quem assiste (ligado ou mudo) fica só na memória da página.
