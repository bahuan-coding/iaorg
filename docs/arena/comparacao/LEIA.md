# A Arena contra as referências do gênero

Pedido do dono do produto em 01/12/2026: que ferramentas servissem de base para comparar a Arena. Esta página compara o estado da Arena naquele dia (rodada 5 do mapa, commit `7df9ec6`) com a referência do gênero de três rotas, que para o dono é o Dota 2 (quase 12 mil horas jogadas).

Três comparações, da mais objetiva para a menos:

1. **Medidas de máquina** sobre as imagens: [`medidas.md`](medidas.md), tiradas com `scripts/medir-quadro.py`.
2. **A planta em números**, tirada de `public/arena/planta.js`.
3. **A tela**: o que a referência mostra a quem assiste e o que a Arena mostra hoje, conferido no código e nas fotos `r5-3-*`.

As imagens de referência ficam fora do repositório (`/hd/home/obra/iaorg-apoio/comparacao/ref/`) e servem só para medir. Nada delas entra no jogo: a régua é a língua do gênero, e o conteúdo continua nosso.

## 1. Medidas de máquina

Oito quadros nossos (rodada 5) contra oito capturas oficiais do Dota 2 (loja Steam, 1920×1080). Mediana de cada conjunto; a coluna "sem interface" mede só o cenário da referência. Tabelas por quadro, comando e limites em [`medidas.md`](medidas.md).

| Medida | Arena | Dota 2 | Dota 2 sem interface | Arena ÷ referência |
|---|---|---|---|---|
| Contraste (RMS) | 0,184 | 0,178 | 0,175 | 1,04 |
| Cor (colorfulness) | 47,0 | 46,5 | 45,1 | 1,01 |
| Saturação média | 0,406 | 0,354 | 0,366 | 1,15 |
| Densidade de borda (detalhe) | 0,203 | 0,235 | 0,224 | 0,86 |
| Desvio de detalhe entre regiões (foco) | 0,072 | 0,111 | 0,096 | 0,65 |
| Detalhe que sobrevive a um quarto do tamanho | 0,71 | 0,52 | 0,52 | 1,36 |
| Pixels quase pretos (luminância abaixo de 0,08) | 4,2% | 1,8% | 0,8% | 2,35 |
| Pixels de brilho (luminância acima de 0,92) | 0,04% | 0,30% | 0,30% | 0,12 |

O que a direção lê:

- **Contraste e cor estão no nível da referência.** Não é paleta que falta.
- **Falta detalhe fino.** A nossa imagem tem 14% menos borda, e o detalhe que tem é grande: 71% dele sobrevive a um quarto do tamanho, contra 52% na referência. De longe isso ajuda a ler; de perto, o chão e as copas ficam lisos.
- **Falta foco.** O nosso detalhe é espalhado por igual (0,65 da referência). A referência tem lugares cheios ao lado de lugares calmos, e o olho sabe para onde ir.
- **Os escuros fecham.** Temos de duas a cinco vezes mais pixels quase pretos. O pior quadro é a base adversária: contraste 0,126, cor 29 e borda 0,148, cerca de um terço abaixo da referência nas três medidas.
- **Quase não há brilho.** Um oitavo dos pixels de brilho da referência: não há fogo que ilumine, nem efeito de habilidade.
- **O que a medida não pega e a foto mostra:** a referência é vista de perto, com o herói grande, textura pintada à mão e interface em volta. As nossas vistas são afastadas, com unidades pequenas e sem interface.

Limites: as capturas de loja são quadros escolhidos, de luta e de perto; quatro dos nossos oito são vistas afastadas. Só uma referência foi medida: não achamos capturas oficiais de partida de um segundo jogo do gênero. A medida barra nota alta sem lastro; ela não aprova nada sozinha.

Os cinco itens que saem daqui estão no roadmap, fase 01, épico J (`AR-MAPA-044` a `AR-MAPA-048`): chão com detalhe fino, acentos de luz, escuros que não fecham, profundidade e foco, e a vista padrão de luta.

## 2. A planta em números

| O que | Arena (`planta.js`) | Convenção do gênero | Leitura |
|---|---|---|---|
| Rotas | 3 | 3 | igual |
| Rota do meio ÷ rota de fora | 0,70 (198 ÷ 283) | perto de 0,71 (a diagonal de um quadrado contra dois lados) | igual |
| Torres | 22 (11 por lado: três por rota e duas no Núcleo) | 11 por lado | igual |
| Quartéis | 6 pares (um par por rota, por lado) | um par por rota, por lado | igual |
| Acampamentos da selva | 16 (8 por lado) | de 8 a 12 por lado | dentro da faixa |
| Covas no rio | 2 | 1 ou 2 | igual |
| Travessias do rio | 7 (3 vaus, 2 pontes, 2 passagens de pedra) | as três rotas e de 2 a 4 passagens de selva | dentro da faixa |
| Onda de tropas | a cada 24 s (simulador) | a cada 30 s | a decidir pela equipe da partida |
| Heróis | 5, só do nosso lado | 5 contra 5 | **diferente de propósito**: o adversário é o que atrapalha o trabalho (teste que falha, incidente), não outro time de pessoas |

A planta está na língua do gênero. Não é aí que a Arena perde.

## 3. A tela

| Elemento da tela de quem assiste | Na referência | Na Arena hoje | Onde entra |
|---|---|---|---|
| Mapa de três rotas, rio, selva, bases | sim | **sim** | fase 01 (em obra, pré-voto 9,0) |
| Dia e noite | sim | **sim** (pelo relógio) | fase 01 |
| Minimapa com rotas, torres e heróis; o clique leva ao lugar | sim | **sim** | fase 01 |
| Ondas de tropas que se encontram na rota | sim | **sim, simples** (bonecos pequenos, sem golpe que se leia) | fases 02 e 03 |
| Torres que atiram e levam dano | sim | **em parte** (atiram; não caem) | fases 01 (passagem 2) e 02 |
| Barra do topo: retratos dos heróis, placar, relógio | sim | **só o relógio e a conta de torres** | fase 08 |
| Painel do herói: retrato, vida, energia, habilidades com recarga, nível | sim | **não** | fase 08 |
| Barra de vida e anel sobre cada unidade | sim | **em parte** (torres e heróis) | fase 02 |
| Habilidades com efeito próprio, que se reconhecem de longe | sim | **não** | fases 02 e 05 |
| A habilidade suprema, que para a tela | sim | **não** | fases 02 e 03 |
| Guardião neutro do rio | sim | **não** (as covas estão vazias) | fase 02 |
| Registro de abates e de lances | sim | **não** | fase 08 |
| Números que sobem (dano, recompensa) | sim | **não** | fase 08 |
| Gráfico de vantagem e resumo da luta | sim | **não** | fase 08 |
| Câmera dirigida, que corta para a luta, e repetição do lance | sim | **não** (câmera livre) | fase 07 |
| Narração | sim | **não** | fase 07 |
| Trilha e som por lance | sim | **não** | fase 10 |
| Seguir um herói com um clique | sim | **não** | fases 08 e 09 |
| Marcar o mapa, aplaudir | sim (marcar) | **não** | fase 09 |
| Fim de partida com vitória | sim | **não** | fase 03 |

Dos 20 elementos, a Arena tem 3 inteiros e 3 pela metade.

## 4. O que a comparação diz

- **O mapa já fala a língua do gênero.** A planta confere em todos os números, e o que falta nele são seis acertos de aparência (rodada 6).
- **A distância para a referência está no que acontece em cima do mapa.** Quem conhece o gênero olha primeiro a luta: os heróis, os golpes, as habilidades, a torre caindo. Hoje as unidades são pequenas e nada do que elas fazem se lê.
- **Depois vem a tela.** Sem os retratos no topo, o painel do herói e o registro de lances, a imagem lê como um cenário, não como uma partida.
- **Por último, a história:** câmera dirigida, narrador e som são o que faz alguém assistir por minutos.

## 5. O que muda no trabalho

1. O mapa fecha com a rodada 6 e o júri. Depois disso ele só volta na passagem 2 (os encaixes) e na passagem 3 (acabamento com o elenco em cima).
2. A ordem da direção continua: partida, unidades, interface, história, som, trabalho real. É a ordem do que mais aproxima da referência.
3. **A régua de máquina entra no voto.** A partir de agora, todo voto de equipe que muda a imagem leva a saída de `scripts/medir-quadro.py` nas vistas da rodada, ao lado das medidas da referência, e a conta desta tabela de 20 elementos. Nota de aparência sem a medida ao lado não vale.
4. Esta página é refeita a cada passo da direção que fecha.
