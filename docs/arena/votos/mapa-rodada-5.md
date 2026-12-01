# Voto: `mapa`, rodada 5 (pré-voto)

- **Data e hora:** 01/12/2026, de 07h43 a 08h36 (conferidas com `date`).
- **Quem votou:** quem construiu (pré-voto). Os quatro papéis de `equipes/mapa.md`. O júri não votou.
- **O que foi julgado:** `AR-MAPA-001` a `AR-MAPA-027`, na pasta de trabalho de 01/12/2026, 08h36, sobre o commit `5f1b73e` (rodada 4). Nada foi gravado no git.
- **Régua usada:** `docs/arena/equipes/mapa-voto.md`, seção "Régua do voto".
- **Pedido desta rodada:** levar a 9,5 os critérios que o pré-voto da rodada 4 deixou em 9,0 (`docs/arena/votos/mapa-rodada-4.md`, "O que não ficou pronto" e "O que espero que o júri ainda aponte"), em sete itens: o vau de fora, as travessias a ¼, o quartel, a coroa dos acampamentos e o pé da rampa, as brasas, a vida e as fichas de observação.
- **Fotos:** todas em `/hd/home/obra/iaorg-apoio/fotos/arena/r5/`.
  - `r5-0-*` é o "antes": as 24 vistas tiradas no começo da rodada, com o código da rodada 4, antes de qualquer mudança. Mais `r5-0-v2` a `v4`, tiradas com o código da rodada 4 servido de uma cópia (`--base=http://127.0.0.1:4191`). A conferência `f11-confere` deu os mesmos números da `r5-0-f11` (398 chamadas, 504 mil triângulos).
  - `r5-3-*` é o "depois": as 24 vistas finais, mais `v1` a `v4` (vida). As `r5-1`, `r5-2` e `t*` são rodadas intermediárias.
  - `r5-cmp-*` são as montagens antes e depois, recortadas da mesma câmera e da mesma hora.
  - As medidas estão em `r5-0-medidas.txt` e `r5-3-medidas.txt`.
- **Como foram tiradas:** `node scripts/foto-arena.mjs --gpu --placa=nvidia --adiantar=75`, salvo onde se diz outra coisa, contra o servidor da porta 4173. As vistas `j1` a `j13` refazem as do júri e as `f1` a `f14` são as do pedido, com as mesmas câmeras e horas da rodada 4.

**Pela conta de `equipes/LEIA.md`, seção 7, este pré-voto dá 9,0.** Três papéis têm média 9,46, que arredondada para baixo em meio ponto dá 9,0. O jogador veterano dá 9,5. A mediana fica em 9,0. Nenhum critério ficou abaixo de 9. **Não passa.** O que segura são dois critérios: a luz (8), com contraluz e brasa refeitas mas ainda sem prova de que não lê como banho amarelo, e o chão (4), porque a moldura deles, longe, ainda ondula.

## Pedido → o que mudei → foto

| # | Pedido | O que mudei (arquivo) | Antes → depois |
|---|---|---|---|
| 1 | O vau nas rotas de cima e de baixo sai da curva de 90° | O canto das rotas de fora foi cortado em dois cotovelos de 45°, um em cada metade. Agora a rota cruza o rio num trecho reto e de través: nos 12 de cada lado do vau ela gira no máximo 4° (antes, 51° nos 12 antes do vau). O vau foi para `(-63,6; -64,4)`, sobre a linha do rio. Perto dos vaus de fora o rio se endireita e passa no meio da rota; no resto as curvas ficaram um pouco mais fechadas (6,6 em vez de 6,0). As pontes vieram de ±82 para ±72, a 18,5 do vau. Continuam 7 travessias, e a rota de baixo é o espelho da de cima (`planta.js`) | `r5-cmp-1-vau-cima.png`, `r5-cmp-1-vau-baixo.png` (`r5-0-j2` → `r5-3-j2`, `r5-0-j8` → `r5-3-j8`) |
| 1b | (junto) Rio | O raso do vau segue a faixa da rota, com água funda dos lados e uma risca de espuma em cada beira; antes era um círculo raso de raio 13. Há duas prainhas, uma em cada margem (`d = ±14`, o mesmo par girado), entre o vau do meio e as pedras (`planta.js`, `terreno.js`) | `r5-cmp-7-prainha.png` (`r5-0-f2` → `r5-3-f2`) |
| 2 | No mapa a ¼, as 7 travessias se contam de relance | As passagens de pedra têm três fileiras (as de fora maiores), numa faixa de ~6 sobre um baixio de espuma que passou de 4,4 para 6. O vau é uma faixa rasa entre duas riscas brancas. No minimapa, cada travessia tem marca própria: uma barra atravessando o rio, com contorno escuro (terra nos vaus, madeira nas pontes, pedra tracejada nas passagens) (`construcoes.js`, `terreno.js`, `minimapa.js`) | ¼: `r5-cmp-2-quarto.png`; minimapa ×3: `r5-cmp-2-minimapa.png` |
| 3 | O quartel feito por código com o detalhe das peças prontas em volta | Quartel de espada: cunhais, barra de pedra, enxaimel com mãos-francesas nos oitões, janelas com folhas, chaminé, escudos do time, porta de duas folhas com ferragem, ameias e lanternas no portão, flâmula, cavalete de lanças, boneco de treino, cocho. No telhado, seis fiadas por água, beirais escuros, duas águas-furtadas e um lanternim com pináculo na cor do time. Quartel de arco: cunhais, mãos-francesas, bancada, arcos, fardos, alvos com aro e centro na cor do time, beirais e um respiro. A chaminé solta fumaça (`construcoes.js`, `vida.js`) | `r5-cmp-3-quartel.png` (`r5-0-j7` → `r5-3-j7`); fumaça: `r5-cmp-6-fumaca.png` |
| 4a | Some a coroa de terra aberta em volta dos acampamentos deles | Do lado deles a clareira plana acaba no raio + 0,8 (antes, + 4). O círculo que conta como trilha caiu para 0,7 do raio, a mata nasce a partir do raio + 0,5 e pode descer o barranco curto, os túmulos ficam dentro de 0,85 do raio, e um anel de 26 espinheiros e samambaias secas cobre a beira (`terreno.js`, `floresta.js`, `construcoes.js`) | `r5-cmp-4-acampamento.png` (`r5-0-f12` → `r5-3-f12`) |
| 4b | Some a faixa irregular no pé da rampa | O fim da pedra ondula em escala grande, as lajes do pé ficam encardidas da cor da terra e manchas de terra cobrem as lajes por cima da junta: a pedra se desfaz ao longo de metros, sem linha (`terreno.js`) | `r5-cmp-4-rampa.png` (`r5-0-f4` → `r5-3-f4`, recorte ×2) |
| 5 | As brasas da moldura leem como brasa de longe | Brasa virou leito: miolo quente pequeno (laranja), halo largo de rocha aquecida (vermelho fundo) e focos em grupos, com trechos apagados entre eles. A cor da emissão vai do miolo ao halo. De dia, a cor de rocha aquecida cai pela metade. Vale para as fendas dos paredões (`moldura.js`) e para as covas e rachas da encosta (`terreno.js`) | `r5-cmp-5-brasa.png` (`r5-0-j4` → `r5-3-j4`, faixa da direita) |
| 5b | (junto) Luz e moldura | Contraluz: a borda dourada ficou mais larga e a face da copa virada para o sol baixo ganhou um banho quente fraco (`lod.js`, `luz.js`). Moldura deles: a névoa pesa menos perto do mapa, o patamar é mais escuro perto da borda e as rachas saem em trechos curtos, que antes liam como curva de nível (`moldura.js`) | `r5-cmp-8-contraluz.png` (`j5`), `r5-cmp-8-contraluz-mapa.png` (`f10`), `r5-cmp-8-moldura-deles.png` (`f1`, terço direito) |
| 6 | Vida: o que faltava para 9,5 | Pássaros: 30 em três bandos sobre os lugares onde o olho está, com 2 de envergadura e ponta da asa escura, escuros sobre a selva deles, cada um com a sua sombra no chão. Vaga-lumes: 320, maiores (1,4), juntos na orla e piscando curto. Do lado deles, 320 brasas que sobem da mata seca. Fumaça das 12 chaminés. `foto-arena.mjs` ganhou `--quadros=N --intervalo=ms` para provar o movimento (`vida.js`, `construcoes.js`, `scripts/foto-arena.mjs`) | `r5-cmp-6-aves.png` (antes `r5-0-f11`; depois, os quadros 1 e 3 de `r5-3-v1`, 3 s entre eles), `r5-cmp-6-vagalumes.png`, `r5-cmp-6-brasas.png`, `r5-cmp-6-fumaca.png` |
| 7 | As fichas de observação | Sete fichas novas em `docs/arena/observacoes/mapa/`: `vau-de-fora`, `travessias-a-um-quarto`, `quartel`, `acampamentos-deles`, `pe-da-rampa`, `brasa-da-moldura` e `vida`, todas de 01/12/2026, no molde de `_modelo.md`. Cada uma descreve o estado da rodada 4 e o desta. O índice de `observacoes/LEIA.md` lista as sete e a ficha das travessias da direção | as fichas citam as mesmas fotos |

## Medidas (modo leve, RTX 3050 pelo ANGLE, sem tela; `--adiantar=75` salvo onde dito)

| Vista | Câmera e hora | Rodada 4 (`r5-0`) | Rodada 5 (`r5-3`) |
|---|---|---|---|
| j1 mapa 10h | mapa inteiro, 10h | 278 / 452 mil | 278 / 473 mil |
| j2 canto de cima | `-72,-72,3`, 14h | 268 / 382 mil | 277 / 397 mil |
| j3 torre do meio | `-17,17,6`, 14h | 208 / 347 mil | 207 / 349 mil |
| j4 noite deles | `60,-60,2.6`, 22h | 338 / 457 mil | 340 / 483 mil |
| **j5 fim de tarde de perto** | `-40,40,3`, 17h36 | 360 / 530 mil | 366 / **550 mil** |
| j7 quartel de cima | `-72,52,5`, 14h | 218 / 411 mil | 225 / 431 mil |
| j8 canto de baixo | `72,72,3`, 14h | 304 / 411 mil | 303 / 404 mil |
| j13 partida avançada | mapa inteiro, `--adiantar=600` | 297 / 453 mil | 295 / 473 mil |
| f5 base deles | `62,-62,2.6`, 14h | 338 / 457 mil | 341 / 484 mil |
| **f11 zoom médio** | `0,0,1.9`, 14h | **398** / 504 mil | **386** / 507 mil |
| f14 moldura deles | `35,-38,1.9`, 14h | 386 / 439 mil | 383 / 457 mil |
| f8 pesado | mapa inteiro | 519 / 1,76 milhão | 510 / 1,82 milhão |

- **Máximo do modo leve, nas 24 vistas e nas 4 de vida:** 550 mil triângulos (8% de folga, na `j5`) e 387 chamadas (35% de folga, na `v1`, a mesma câmera da `f11`). Na rodada 4 eram 530 mil e 397.
- **Para onde foram os 20 mil triângulos a mais da `j5`** (`--contar`, em `r5-3-medidas.txt`): quartéis e arqueiros mais detalhados (`quartel-nos` 7 mil, `arqueiros-nos` 6 mil) e mais mata no canto que o corte da rota abriu (`carvalho` de 15 para 20 mil).
- **Console:** sem erros nem avisos em todas as 30 fotos finais e nas rodadas antes delas.
- **Planta:** `3 3 2 2 2` (rotas, vaus, pontes, pedras, covas). Rotas de fora com 283,3 (antes 294,8); a do meio com 198,1, ou 0,70 das de fora.
- **Clique no minimapa:** em 1600×900, sobre o Núcleo deles, a câmera foi a `[58,3; -54,7]` (`r5-3-j11`); em 390×844, a `[56,4; -56,4]` (`r5-3-j12`). Igual à rodada 4.

## Pré-voto pela régua do júri

| # | Critério | DA | TV | LZ | VT | Foto que prova | O que falta |
|---|---|---|---|---|---|---|---|
| 1 | Planta e proporções | 9,5 | 9,5 | 9,5 | 9,5 | `r5-cmp-1-vau-cima.png`, `r5-cmp-1-vau-baixo.png`, `r5-3-f9-celular` | O tempo de rotação depois do corte do canto, só jogando. |
| 2 | Leitura das rotas de longe | 9,5 | 9,5 | 9,5 | 9,5 | `r5-cmp-2-quarto.png`: a ¼, as 7 travessias de relance; `r5-cmp-2-minimapa.png` | A ¼, o vau do meio divide a faixa com o choque das tropas: lê, mas é o menos limpo. |
| 3 | Dois lados, duas paletas | 9,5 | 9,5 | 9,5 | 9,5 | `r5-3-f1g-mapa-cinza`, `r5-3-j8` | — |
| 4 | Terreno e chão | 9,5 | 9,0 | 9,5 | 9,5 | `r5-cmp-4-rampa.png` (sem faixa), `r5-cmp-8-moldura-deles.png` | Longe, além da borda, a moldura deles ainda ondula em cinza liso. Está mais escura e sem as riscas, mas não é escarpa. |
| 5 | Rio, travessias e covas | 9,5 | 9,5 | 9,5 | 9,5 | `r5-cmp-1-vau-cima.png`, `r5-cmp-7-prainha.png`, `r5-3-f3-rio-e-cova` | — |
| 6 | Selva | 9,5 | 9,5 | 9,5 | 9,5 | `r5-cmp-4-acampamento.png`, `r5-3-f12`, `r5-3-f14` | — |
| 7 | Construções e escala | 9,5 | 9,5 | 9,5 | 9,5 | `r5-cmp-3-quartel.png`, `r5-3-f4`, `r5-3-f5` | De perto, o quartel de arco tem mais telhado liso que o de espada. |
| 8 | Luz, sombra, dia e noite | 9,0 | 9,5 | 9,0 | 9,5 | `r5-cmp-5-brasa.png`, `r5-cmp-8-contraluz.png`, `r5-cmp-8-contraluz-mapa.png` | A brasa lê como brasa. A contraluz agora aparece no mapa inteiro, mas o banho dourado deixa as copas mais amarelas e iguais entre si; o olho de luz não dá 9,5 sem ver o júri aceitar esse equilíbrio. |
| 9 | Vida e detalhe | 9,5 | 9,5 | 9,5 | 9,5 | `r5-cmp-6-aves.png` (o bando muda de lugar em 3 s), `r5-cmp-6-vagalumes.png`, `r5-cmp-6-brasas.png`, `r5-cmp-6-fumaca.png` | Vento nas copas e suavidade do voo: só em vídeo. |
| 10 | Câmera e minimapa | 9,5 | 9,5 | 9,5 | 9,5 | `r5-3-j11`, `r5-3-j12`, `r5-cmp-2-minimapa.png` | A suavidade do arraste fica para o dono. |
| 11 | Orçamento e limpeza | 9,5 | 9,5 | 9,5 | 9,5 | `r5-3-medidas.txt` | A folga dos triângulos caiu de 12% para 8% (550 mil). Ainda é folga, mas é a menor até aqui. |
| 12 | Originalidade | 9,5 | 9,5 | 9,5 | 9,5 | todas | — |

## Nota de cada papel

| Papel | Média | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|---|
| Diretor de arte de cenário | 9,46 | **9,0** | `r5-cmp-3-quartel.png`: o quartel fala a língua das peças prontas e continua baixo e comprido | a contraluz deixa as copas amarelas por igual no fim de tarde (`r5-cmp-8-contraluz-mapa.png`) |
| Artista de terreno e vegetação | 9,46 | **9,0** | `r5-cmp-1-vau-cima.png`: a rota atravessa o rio reta, entre duas riscas de espuma | a moldura deles, longe, ainda ondula lisa (`r5-cmp-8-moldura-deles.png`) |
| Artista de luz | 9,46 | **9,0** | `r5-cmp-5-brasa.png`: leito de brasa com halo, em grupos, no lugar das faíscas | a contraluz no limite entre "pouca" e "banho" |
| Jogador veterano | 9,50 | **9,5** | `r5-cmp-2-quarto.png`: a ¼ contam-se as sete travessias e as 22 torres | o vau do meio a ¼ fica embaixo do choque das tropas |

## Resultado

- **Mediana:** 9,0 (as duas do meio são 9,0 e 9,0). **Menor voto:** 9,0. **Não passa** (precisa de mediana 9,5 e nenhum voto abaixo de 9).
- Nenhum critério ficou abaixo de 9. Dos 48 votos de critério, 45 estão em 9,5. Os três 9,0 estão em dois critérios: luz (DA e LZ) e chão (TV).
- Conta honesta: a pedida da rodada era 9,5 de verdade, com a foto que prova. Os sete itens têm a foto. A contraluz e a moldura distante entraram nesta rodada além dos sete itens, mas as fotos delas ainda não fecham a discussão.

## O que não ficou pronto

- **Contraluz (critério 8):** ficou visível no mapa inteiro, mas o banho dourado iguala as copas. Falta achar o ponto em que a borda acende sem amarelar a copa toda: por exemplo, um banho só nas copas da beira das rotas e das clareiras, ou a cor da contraluz mais laranja e menos amarela.
- **Moldura deles, longe (critério 4):** além da borda do terreno os patamares continuam lisos. A escarpa de verdade pede degraus mais altos e paredões que apareçam de cima, não só cor.
- **Quartel de arco:** tem menos telhado trabalhado que o de espada.
- **Orçamento:** 550 mil na `j5` (8% de folga). Para voltar a ~540 mil, dá para baixar os lados dos cilindros dos quartéis (escudos e alvos) e a densidade da mata no canto cortado.
- **`AR-MAPA-043`** (classes dos heróis de demonstração do simulador): fica fora do pedido desta rodada e não foi tocado.

## O que eu espero que o júri ainda aponte

- O banho dourado da contraluz em `r5-3-f10` e `r5-3-j5`, que pode ler como copa amarela.
- A moldura do lado deles no terço direito de `r5-3-f1`.
- As passagens de pedra, agora grandes e claras, que de perto (`r5-3-f2`) podem parecer um aterro de blocos brancos.
- As aves de dia são pequenas no mapa inteiro: provam-se no zoom médio (`r5-3-v1`), não no `f1`.

## As três correções que mais sobem a nota

1. **Contraluz no ponto (critério 8, tira dois 9,0):** acender a borda só nas copas da orla (rota, trilha, clareira) e puxar a cor para laranja. Como conferir: `r5-3-f10` e `r5-3-j5` com a mesma câmera, as copas do miolo com o verde de antes e a orla acesa.
2. **Escarpa na moldura distante (critério 4, tira um 9,0):** degraus de 18 a 20 com paredão quase vertical e a quina clara mais larga, fora do terreno do lado deles. Como conferir: o terço direito de `r5-3-f1` e `r5-3-f14`.
3. **Folga do orçamento (critério 11):** voltar a `j5` para perto de 540 mil (cilindros mais simples nos quartéis). Como conferir: `j5` com `--contar`.

## Para o dono conferir (prova humana)

| Item | O que falta ver ou testar | A prova de máquina que ficou no lugar |
|---|---|---|
| Planta nova das rotas de fora | se o corte do canto muda o tempo de rotação entre a selva e as rotas | `r5-cmp-1-vau-cima.png`; a medida da curva na ficha `mapa/2026-12-01-mapa-vau-de-fora.md` |
| Câmera | arrastar, aproximar e a pinça num celular de verdade | `r5-3-j11`, `r5-3-j12` |
| Vida em movimento | voo dos pássaros, vaga-lumes piscando, brasas subindo, vento | quadros em sequência: `r5-3-v1` (3 quadros), `v2`, `v3` e `v4` (2 quadros cada) |
| Leitura do veterano | a leitura final do dono | este pré-voto |

## Para o roadmap

- Itens que passam a "feito": nenhum (pré-voto).
- Itens que seguem "em obra": `AR-MAPA-001` a `AR-MAPA-027`.
- Pedidos a outras equipes: nenhum.
- Fichas de observação: sete, em `docs/arena/observacoes/mapa/` (lista acima), com o índice em `docs/arena/observacoes/LEIA.md`.
- Arquivos alterados: `public/arena/planta.js`, `terreno.js`, `construcoes.js`, `floresta.js`, `minimapa.js`, `moldura.js`, `lod.js`, `luz.js`, `vida.js` e `scripts/foto-arena.mjs`; mais as fichas, o índice das fichas e este voto. Nenhum outro arquivo da pasta de trabalho foi tocado. A cópia dos arquivos de antes desta rodada está em `/tmp/claude-1000/mapa-r5-antes/`.
