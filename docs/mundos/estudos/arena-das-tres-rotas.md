# Arena das Três Rotas

O piso é a base do time, num platô. Lá embaixo, no fundo, fica um campo de batalha em miniatura: três rotas, um rio, torres e o **núcleo adversário** protegido por um escudo. Cada commit forma um esquadrão que desce pela rota do seu tipo.

## O que estudamos

A arena de três rotas dos jogos de estratégia em equipe, olhando o que faz o mapa ser legível:

- **Três caminhos, três papéis.** Esquerda, meio e direita têm funções diferentes; quem olha entende o lance só pela rota.
- **Dois lados, duas cores.** O time é frio e claro, o adversário é quente e escuro.
- **Torres que caem em ordem.** O avanço aparece como estruturas que desaparecem, uma depois da outra.
- **Selva entre as rotas.** O trabalho de manutenção acontece fora dos caminhos principais.
- **Visão de cima.** Tudo se lê em planta: rotas, rio, pontes e acampamentos.

## O que levamos como linguagem de gênero

- Base no alto do platô, com portão e escada que descem ao campo; ondas de peões marchando em fila.
- Rotas que acendem na cor do commit que passa; ponte no meio e vaus de pedra nos lados.
- Torres do time (uma por rota) e torres adversárias (duas por rota); acampamentos neutros na selva.
- Palco como tribuna, mesas de reunião com o desenho das três rotas, fonte de cura, barraca de poções.

## O que deixamos de fora de propósito

- Nenhum nome, herói, item, facção, mapa ou frase de qualquer jogo do gênero.
- Nada de herói com habilidade conhecida, de loja, de ouro ou de nível. As unidades são peões simples.
- O campo é um desenho nosso, sem a forma de nenhum mapa existente.
- O vermelho forte só aparece como alarme (teste falhou, tarefa travada); o adversário é carmim.

## Paleta

| Papel | Hex |
|---|---|
| Céu e névoa | `#3a4466` |
| Piso da base | `#7e8777` `#78816f` `#848c7b` |
| Pedra / madeira | `#7a7a78` / `#6e5038` |
| Time (verde-mar, pedra clara, tecido) | `#33c2b0` `#c9c3b2` `#2a9a8c` |
| Adversário (carmim, basalto, tecido) | `#e0466e` `#3d3340` `#9c2a4c` |
| Campo / campo adversário | `#4f5f41` / `#4c4049` |
| Rota / rio | `#b39a6e` / `#3f9cc4` |
| Selva | `#3f6b3a` `#4b7a3f` `#365f37` `#56803f` |

Cores dos commits (e a rota de cada um): feat `#ffd23f` e perf `#5cd8ff` pelo **meio**; fix `#86e86a` e test `#a9b6ff` pela **esquerda**; refactor `#ff9447` e docs `#f3e3b5` pela **direita**; chore `#d0965c` pela **selva**.

## O monumento do objetivo: o núcleo adversário

No fundo do campo, um cristal carmim sobre um pedestal, cercado por um **escudo** e por oito pilares. Com o progresso: as seis torres adversárias caem em ordem (as de fora, depois as de dentro); o escudo encolhe e esmaece; os pilares se apagam; um anel no chão enche de verde-mar. Aos 100% o escudo some e o cristal vira verde-mar. Uma placa mostra o percentual.

## Evento → o que acontece → o que significa

| Evento | O que acontece | O que significa |
|---|---|---|
| `sessao_inicio` | Coluna e anel verde-mar na estação | Mais um comandante na base |
| `sessao_fim` | Anel cinza | A estação saiu do ar |
| `pedido` | Duas luzes verde-mar giram na pessoa | Uma ordem chegou |
| `pensando` | Três luzes violeta giram na pessoa | O plano se forma |
| `lendo` | Brilho cor de pergaminho na mesa | Lendo o mapa |
| `buscando` | Anel azul-claro no tampo | Procurando no mapa |
| `editando` | Fagulhas verde-mar saltam da mesa | Escrevendo ordens |
| `terminal` | Brilho laranja pequeno na mesa | Uma ordem rápida |
| `web` | Fio azul-claro sobe da mesa | Olheiro no horizonte |
| `agente` | Faísca verde-mar salta da mesa ao portão | Um reforço foi enviado |
| `teste` ok | Anel verde e "passou" | Reconhecimento limpo |
| `teste` falhou | Anel vermelho, estilhaços e "falhou" | O reconhecimento achou problema |
| `commit` (preparo, todos) | Peões orbitam a mesa, o tipo aparece escrito, coluna e anel, depois salto até o portão | O esquadrão se forma e parte |
| `commit` feat | Esquadrão marcha pelo meio até o núcleo; o escudo pisca e a coluna cai nele | Ataque: algo novo bate no núcleo |
| `commit` perf | Um corredor veloz risca o meio e acerta a primeira torre adversária de pé | Golpe rápido e preciso |
| `commit` fix | Curandeiros vão pela esquerda até a torre do time, que acende | Conserto da defesa |
| `commit` test | Um batedor vai pela esquerda e finca uma sentinela no vau do rio | Visão do campo: teste feito |
| `commit` refactor | Esquadrão repavimenta a rota da direita; a torre do time cresce | Reconstrução da rota |
| `commit` docs | Um porta-estandarte finca uma bandeira no vau da direita, com "docs" | Registro no mapa |
| `commit` chore | Um projétil limpa um acampamento da selva e traz o saque ao portão | Manutenção fora das rotas |
| (tamanho) | p, m, g formam 3, 5 e 7 peões e aumentam anéis, brilhos e luz | O tamanho da mudança |
| `push` | Fio até o portão e coluna; as três rotas acendem | O trabalho chegou à base |
| `pr` | Coluna violeta, fio até o palco e anel no palco | Levado ao comando |
| `ocioso` | Brilho cinza fraco na mesa | A pessoa parou |
| `tarefa_concluida` | Coluna dourada e um projétil até o portão; as três rotas acendem | Uma entrega reforça a base |
| `tarefa_bloqueada` | Anel vermelho e estilhaços | A rota fechou |
| `reuniao` | Anel e brilho violeta na mesa de reunião mais próxima | O comando se reúne |
| objetivo | Torres caem, escudo encolhe, pilares apagam, anel enche, cristal muda de cor aos 100% | Quanto falta para vencer |
