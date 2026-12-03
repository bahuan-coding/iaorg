# Voto: `acoes` (as nossas ações na tela, segunda entrada: 1.8 a 1.20), rodada 2

- **Data e hora:** 02/12/2026, noite; refeito em 03/12/2026, 01h, com as fotos (pasta de trabalho, sem commit)
- **Quem votou:** quem construiu (pré-voto do time do elenco e dos encaixes: diretor de animação, artista técnico de personagens, artista de efeitos, engenheiro de renderização, engenheiro do motor, designer de câmera de transmissão, jogador veterano do gênero, roteirista). O júri ainda não votou.
- **O que foi julgado:** `public/arena/elenco/acoes2.js` (novo), os encaixes em `acoes.js`, `direcao.js` (a luz e a pedra da direção), `lab.js` (as cenas de 1.8 a 1.20), `index.js`, `arena.css`, `diretor.js` (no episódio, a câmera do incidente fica na Fonte; o plano novo de uma cena do laboratório corta seco), `camera.js` (a folga para os lugares da base na beira do mapa), e `scripts/foto-arena.mjs` (a captura que perde o Chrome termina na hora e diz por quê)
- **Réguas usadas:** [`../ROTEIRO.md`](../ROTEIRO.md), seção 7 (os treze critérios do roteiro), e [`../equipes/unidades.md`](../equipes/unidades.md), "Régua do voto" (doze critérios)
- **Provas:** `/hd/home/obra/iaorg-apoio/fotos/arena/acoes/` (fora do repositório)
- **Quadros por segundo:** não medidos (captura por software, regra de máquina)

**Estado das provas (03/12/2026, 01h): as fotos existem.** Três quadros por ação em `/hd/home/obra/iaorg-apoio/fotos/arena/acoes/` (`<ação>-1..3.png` e a tira `<ação>-tira.png`), tiradas pelo laboratório (`?lab=acoes&acao=…&fonte=nossa&manual=1`), uma captura por vez, por software; e uma prova da partida de verdade (não do laboratório): o primeiro incidente da gravação, `partida-1.13-apagao-tira.png`. Todas as capturas: console sem erros nem avisos. As notas abaixo valem as fotos; o júri ainda não votou.

Consertos feitos depois de olhar as fotos (03/12, madrugada):
- **A câmera do incidente na partida de verdade ia ao rio.** O diretor (`diretor.js`) pedia a cova do Guardião com prioridade maior que a do Apagão; no episódio o colosso não sobe, e a câmera mostrava o rio vazio enquanto a base apagava. Agora, no episódio, o diretor não pede a cova: a câmera fica na Fonte seca, com a placa da duração e a linha que explica (prova: a tira da partida).
- **Os Dois Faróis:** a luz que sai da direção não se via sobre o chão claro da base. Entrou o arco do envio, um fio cheio na cor da luz da direção, que se desenha da direção até cada farol e some depois que ele acende (vermelho, se o envio falhou). O laboratório troca o plano de perto (um clarão sem gesto) por um plano médio com a direção e o farol do oeste.
- **O Marco:** a câmera mirava ao sul da pedra e a torre saía cortada no alto do quadro; agora mira entre a pedra e a torre (no episódio e no laboratório).
- **O Portão:** os três quadros não pegavam a linha que explica; os instantes foram trocados (aberto por dedução, fechado pela regra com a linha, a fechadura do júri acendendo um encaixe).

## O roteiro desta entrada (cinco linhas)

1. As máquinas do trabalho aparecem pelas peças delas: o drone sobe do Tripé e volta, os outros esperam no ar; a régua varre o quadro e a agulha para entre o nosso número e o da referência; os alvos acendem ao lado da Forja; os dois faróis acendem quando a direção ergue as mãos.
2. A cota é uma ampulheta no Mirante, ao alcance do dono, e no canto da tela; quando segura, a cinta fecha e a luz da direção baixa.
3. No Apagão, a Fonte seca, as lâmpadas apagam em onda e os agentes viram pedra; o dono e a convocadora ficam em cor.
4. O Estafeta corre da oficina ao Mirante com o rolo; o pombo pousa no Quadro; o Portão fecha com a barra e as fechaduras; o marco é uma pedra numerada ao pé da torre deles, que fica de pé.
5. A Carta Selada é desenho, com o selo do estado no canto; o Rumo e o Estudo são da estrategista, só no laboratório, sem hora.

Conferido nas fotos: 1, 3 e 4 batem. O 2 bate em parte: a ampulheta está no Mirante e no canto, mas a cinta não se lê na distância da foto e o nome do dono, quando ele está no Mirante, cobre o bulbo de baixo. O 5 bate (a Carta com o selo no canto do começo ao fim; o Rumo e o Estudo só no laboratório).

## Ação → cena → prova

A última coluna é a resposta do roteirista do time, quadro por quadro, à pergunta do pedido: alguém de fora entende, só pela tela, o que a empresa está fazendo? Na gravação local, os envelopes que viram estes lances: `captura` 242, `teste` 81, `envio_git` 54, `energia` 27, `recado` 9, `objetivo` 7 (os marcos), `entrega` 5, `incidente` 4 (dois incidentes), `juri` 3 (os três "refaz"), `portao` 2.

| Ação | Cena (o que a tela mostra) | Lance que toca | Prova (três quadros) | Alguém de fora entende? |
|---|---|---|---|---|
| 1.8 o Drone | drones sobre o Tripé da oficina; um sai, para sobre a rota, dispara o flash e volta; os outros esperam no ar de luz apagada; a linha "Cada drone é uma foto da tela. Uma por vez." | `captura` (chega) | `1.8-drone-1..3`; o antes da fila, cinco juntos fora de compasso: `1.8-drones-1..3` | sim, com a linha: "fotos da tela, uma por vez". O Tripé não se lê como tripé (é uma caixa laranja com pernas) |
| a Fila (1.18), consequência do Apagão (1.13) | quatro drones saem juntos com a placa "drone: uma foto da tela"; depois do conserto, a placa "as fotos em fila" e um por vez | `captura`; a hora da fila vem da pasta local, "do documento" | `1.13-conserto-1..3` | sim: o antes e o depois estão lado a lado na tira |
| 1.9 a Régua | o quadro no cavalete, a barra que varre, o mostrador com a marca da referência, a agulha, "nosso 0,86 · referência 1 · 14% abaixo"; a direção diante do Instrumento; a linha que explica | `medida` não chega (o envelope veio sem valor); no episódio, a medida do documento, com "do documento" | `1.9-regua-1..3` | sim: "medem contra um número". "Referência" é palavra de dentro na placa; o narrador diz "o jogo de referência" |
| 1.10 o Campo de Provas | dezesseis alvos na beira da rota, ao lado da Forja; "9 de 10 testes" com um alvo apagado; depois "51 de 51 testes"; a linha que explica | `teste` (chega) | `1.10-provas-1..3` | sim: alvo aceso passa, apagado falha, e a placa conta |
| 1.11 os Dois Faróis | o arco de luz sai da direção até o farol do oeste, que acende o facho; depois o do sul; a linha que explica | `envio_git` (chega) | `1.11-farois-1..3` (refeitas depois do arco) | sim, depois do arco: "o trabalho sai daqui para dois lugares". O gesto das mãos da direção não se lê a essa distância; o arco é que diz quem envia |
| 1.12 a Ampulheta e os Cristais | a ampulheta no Mirante, ao lado do dono; no canto, "cota 65% · segura"; a virada com "dedução: a cota renovou"; os Cristais no parapeito; a linha que explica | `energia` (chega); `troca_de_conta` não chega (nenhuma na gravação): Cristais só no laboratório | `1.12-ampulheta-1..3` | em parte: a ampulheta e o canto dizem "há uma cota"; a cinta não se lê, e o nome do dono cobre o bulbo de baixo |
| 1.13 o Apagão | a Fonte seca (o leito rachado), a base escurece, os agentes viram pedra, o dono, a convocadora e a estrategista ficam em cor; a direção de pedra com "caiu · do documento"; a água volta com "apagão · 1 h 25 min"; a linha que explica, quando a luz volta | o incidente (`guardiao_surge`/`guardiao_vencido`, motivo `incidente`): chega | laboratório `1.13-apagao-1..3`; partida de verdade, primeiro incidente (30/11, quatro minutos): `partida-1.13-apagao-tira.png` | sim: a fonte seca e o "apagão · 4 min" dizem que algo caiu e voltou. De noite, o escurecer pesa menos; os agentes de pedra são pequenos |
| 1.14 o Estafeta | a figura de capuz com o rolo e a placa "estafeta · vídeo" sai da oficina, sobe ao Mirante, entrega ao dono e desce com o rolo anterior; a linha do Veredito | `entrega` (chega) | `1.14-estafeta-1..3` | sim: "alguém leva o trabalho ao dono". No primeiro quadro ele está na borda esquerda |
| 1.15 o Pombo | o pombo com o rolo de selo vermelho pousa no Quadro, ao lado da direção, e volta; a linha que explica | `recado` (chega) | `1.15-pombo-1..3` | sim, com a linha: "outra frente mandou recado" |
| 1.16 o Portão | aberto por dedução ("dedução: portão aberto"); fechado pela regra: a barra, a fechadura do dono e a linha "Agora, nada vai a público sem o dono."; a placa do júri acende um encaixe, "fechadura do júri · 1 de 3" | `portao` (chega: aberto por dedução, depois fechado pela regra); a hora da fechadura do júri, da pasta local | `1.16-portao-1..3` (refeitas) | sim: "o que vai a público passa por esta porta, e quem abre é o dono". O Portão lê como porta, não como portão da cidade |
| 1.17 a Carta Selada | o mapa escurece e o selo "desenho, sem dado real" fica no canto do começo ao fim; "selo: cliente" no postigo, com a convocadora; "o rascunho, sem selo" vai à oficina; "o selo do dono" e o fio da cor dele descendo do Mirante ao postigo; a linha que explica | nenhum (o repasse ainda não tem dado): cena desenhada | `1.17-carta-1..3` | em parte: as placas contam a história; a carta é pequena e o sino não entra nos três quadros |
| 1.18 o Marco fincado | a pedra cai e se finca ao pé da torre deles, "3 de 11", com a placa; a torre fica de pé; a linha que explica | `torre_cai` sem júri aprovado (chega; os marcos vêm do `objetivo`) | `1.18-marco-1..3` (refeitas) | sim: "uma parte do objetivo foi feita; a torre espera a aprovação" |
| 1.18 a Torre que cai | só com júri aprovado; na gravação os três júris deram "refaz": nenhuma torre cai no Episódio 1 | `juri` aprovado (não há na gravação) | não há quadro (não acontece) | não se aplica |
| 1.19 o Rumo (a estrategista) | a mesa de mapas com as bandeirolas numeradas, "rumo · 3 itens"; os fios de luz nas três rotas, com o número e a frente na ponta; a linha que explica | nenhum (`roadmap` não existe): só no laboratório, sem hora | `1.19-rumo-1..3` | em parte: os fios nas rotas leem no plano aberto; a mesa é pequena no primeiro quadro |
| 1.19 a pilha do documento (não é o Rumo) | a direção leva a folha à Mesa e a pousa; a pilha cresce a cada versão do roteiro de trabalho da obra, "622 itens · do documento", "escrito pela direção" | as três versões da pasta local (`rumo_do_documento`), com a hora de cada uma: entra no episódio | `1.19-pilha-1..3` | sim, pelas placas: "a direção escreveu a lista de trabalho" |
| 1.20 o Estudo (a estrategista) | ela sai da mesa com a lanterna apagada, estuda nas ruínas (a lanterna acende), volta e entrega à direção, "resposta à direção"; a linha que explica | nenhum (`pesquisa` não existe): só no laboratório, sem hora | `1.20-estudo-1..3` | em parte: a caminhada e a lanterna acesa leem; o que é "pesquisa" vem só da linha |
| a direção entra no jogo | o aviso; a descida pela frente da Casa até a rota do meio, "deixa a base: desce a rota" | a hora da pasta local (`entrada_no_jogo`) e o `convocacao` seguinte | `direcao-descida-1..3` | em parte: vê-se a direção descer; por que ela desce só a placa diz |

## Régua das unidades (`equipes/unidades.md`), com as fotos

| # | Critério | Nota | O que sustenta e o que falta |
|---|---|---|---|
| 1 | Verdade em cena | 8,0 | cada cena nasce de um lance; o que só um documento dá vem da pasta local com "do documento"; a Carta leva o selo do estado do começo ao fim; o Rumo e o Estudo não entram sem envelope |
| 2 | Leitura de longe | 6,0 | no plano aberto leem os faróis com o arco, a Fonte seca e os fios do Rumo; drones, alvos, a pedra do marco e o Portão só leem do zoom 6 para perto |
| 3 | Leitura de perto | 7,0 | a Régua, o Campo, o Portão, o Marco e o Pombo leem de perto; a ampulheta tem o nome do dono por cima do bulbo de baixo; a carta é pequena |
| 4 | Classes e níveis | (não se aplica) | |
| 5 | Tropas e ondas | (não se aplica) | |
| 6 | Habilidades e suprema | (não se aplica) | |
| 7 | Animação | 6,5 | o drone sai e volta, a agulha anda, os alvos acendem em ordem, a pedra cai e bate, a água volta; os gestos da direção (as mãos de luz) não se leem na distância da transmissão |
| 8 | Momentos raros | 7,0 | o Apagão na partida de verdade: a Fonte seca, "apagão · 4 min", a volta ao trabalho; de noite o escurecer pesa pouco |
| 9 | Orçamento | 7,0 | o que repete vai em instâncias; o que some com opacidade zero sai do quadro; nos quadros do laboratório, de 207 a 420 chamadas e de 250 mil a 372 mil triângulos; quadros por segundo não medidos |
| 10 | Originalidade | 8,0 | peças feitas aqui; nada da obra que o dono citou para o jeito da estrategista |
| 11 | Cuidado com quem assiste | 7,0 | o aviso pisca três vezes em 3 s; o tremor do marco é curto e respeita o movimento reduzido |
| 12 | Roteiro | 7,5 | o catálogo inteiro tem cena e foto; a linha que explica aparece na primeira vez |

## Régua do roteiro (`ROTEIRO.md`, seção 7), com as fotos

| # | Critério | Nota | O que sustenta e o que falta |
|---|---|---|---|
| 1 | Premissa | 7,0 | o Portão fechado com a linha "nada vai a público sem o dono" diz o que está em jogo |
| 2 | Personagens | 7,0 | a direção olha as fotos, lê a medida, envia (o arco sai dela), recebe o pombo; a convocadora recebe a carta no postigo; a estrategista só no laboratório; a personalidade da convocadora ainda é só o gesto do papel |
| 3 | Verdade | 8,0 | lance ou documento, sempre marcado; dedução com "dedução" |
| 4 | Estrutura | (não se aplica) | é catálogo de cenas |
| 5 | Ritmo | 6,5 | o Estafeta corre comprimido; a fila de testes espera a anterior; a duração das cenas na partida de verdade só foi vista no Apagão |
| 6 | Preparação e pagamento | 7,0 | os drones juntos e depois a fila; a fechadura do júri que acende com o júri que passa |
| 7 | Cenário com sentido | 7,5 | a Fonte é a máquina; o Mirante guarda a cota; as bordas guardam os faróis |
| 8 | Câmera e foco | 7,0 | cada cena chama a câmera; consertados o rio vazio no Apagão da partida e a torre cortada no Marco; o primeiro quadro do Estafeta pega a figura na borda |
| 9 | Voz | 8,0 | as linhas são as do catálogo; no episódio, só as oito do roteiro dele |
| 10 | Gancho | (não se aplica) | |
| 11 | Privacidade | 8,5 | nada de texto do dono; nome, rosto, marca e hora só da pasta local; nas fotos da pasta local aparecem os nomes, e elas ficam fora do repositório |
| 12 | Originalidade | 8,0 | |
| 13 | A empresa em primeiro plano | 7,5 | o colosso sai do episódio e a câmera não vai mais ao rio no incidente; o incidente é nosso |

Medianas: **7,0** (unidades) e **7,5** (roteiro). Não passa (9,5).

## O que NÃO ficou pronto

- **A Ampulheta:** o nome do dono cobre o bulbo de baixo quando ele está no Mirante, e a cinta não se lê na distância da foto; no laboratório, a estrategista sai cortada pelo minimapa.
- **Leitura de longe:** drones, alvos, a pedra do marco e o Portão leem só de perto; no plano aberto, só os faróis, a Fonte e os fios do Rumo.
- **Os gestos da direção** (as mãos de luz) não se leem na distância da transmissão; quem diz que ela envia é o arco, e quem diz que ela olha as fotos é a foto que voa até ela.
- **Prova da partida de verdade** só do Apagão (`partida-1.13-apagao-tira.png`); as outras ações foram fotografadas no laboratório, que usa os mesmos encaixes dos lances.
- **O Manto (1.18):** a troca de modelo da direção não tem fato na gravação; sem cena.
- **O Conserto com as mãos (1.13):** nenhum incidente da gravação traz o conserto; a água sobe sozinha. A consequência (as fotos em fila) está feita.
- **A Volta à Forja e as tropas de guarda na travessia (1.18):** o movimento das tropas é da partida (`public/arena/partida/`, de outra equipe); esta entrada não mexeu nelas.
- **O Rumo e o Estudo** não entram no episódio (sem envelope `roadmap` e `pesquisa`). A pilha do documento, escrita pela direção, entra, com a hora das três versões.
- **Os tipos que não chegam como lance:** `medida` (o envelope veio sem valor; a Régua do episódio vem do documento), `troca_de_conta` (nenhuma na gravação), `interacao_negocio` (a Carta é desenho).
- **A personalidade da convocadora** segue sendo o gesto do papel (é do roteirista, com o OK do dono).
- **A auditoria independente** desta entrada: o júri da fila ainda não votou.

## As três correções que mais sobem a nota

1. A ampulheta fora do nome do dono (mudar o lugar dela no Mirante sem trombar nos Cristais do parapeito) e a cinta maior (critérios 3 e 7).
2. Ler de longe: drones, alvos, a pedra do marco e o Portão maiores no plano aberto, ou um plano médio por cena no episódio (critério 2).
3. Fotos da partida de verdade para cada ação, como a do Apagão, e não só do laboratório (critérios 5 e 8 do roteiro).
