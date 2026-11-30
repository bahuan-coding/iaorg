# Salão da Montanha

Um grande salão escavado na rocha, com a forja acesa à esquerda e a boca aberta para uma cordilheira ao entardecer. O objetivo é uma **jornada**: uma trilha de fogueiras de sinal em picos cada vez mais distantes.

## O que estudamos

Os salões de pedra e a jornada da fantasia épica, olhando o que dá peso a esses lugares:

- **Pedra e fogo.** Colunas colossais, paredes sem fim e uma luz quente que vem da forja e das lareiras.
- **Ofício à mão.** Forja, bigorna, tina, rebolo e mesa de mapa: cada trabalho tem o seu lugar.
- **A estrada.** O horizonte é um destino distante; o mapa mostra quanto já se andou.
- **Fogueiras de aviso.** Uma chama acesa num pico chama a seguinte, até a cordilheira toda brilhar.
- **Escala.** Montes em camadas, névoa no vale e aves lá longe fazem o salão parecer pequeno.

## O que levamos como linguagem de gênero

- Piso de pedra com faixa clara no eixo do conselho, colunas, frisos e nichos escuros nas paredes.
- Lugares que dizem o tipo: forja (peça nova e reforma), tina de têmpera (conserto), rebolo (afiar), mesa-mapa (prova e crônica), lareira (limpeza).
- Feixes de luz da boca do salão, poeira, faíscas da forja, neve, nuvens baixas e estandartes.
- Estrado do conselho com a mesa-mapa atrás, mesas redondas de carvalho com velas, bancos e barris.

## O que deixamos de fora de propósito

- Nenhum nome, personagem, povo, lugar, mapa, inscrição ou frase de qualquer obra do gênero.
- Nada de artefato mágico, de torre inimiga, de montanha com marca conhecida nem de criatura.
- A cordilheira é uma massa de picos genéricos; a trilha de fogueiras é desenho nosso.
- O vermelho só aparece como alarme (teste falhou, tarefa travada) e no brasão dos estandartes.

## Paleta

| Papel | Hex |
|---|---|
| Céu / névoa | `#1c2440` / `#353c5a` |
| Piso / rejunte | `#8a7f70` / `#4c463f` |
| Pedra (média, clara, escura) | `#5d636e` `#737985` `#3a3e47` |
| Nicho | `#1e2027` |
| Madeira / madeira escura | `#6b4a32` / `#4a3324` |
| Bronze / ferro | `#a8743a` / `#3b3d42` |
| Fogo / brasa | `#ff9a3c` / `#ff5a1f` |
| Ouro (conselho, tarefa concluída) | `#ffc65a` |
| Neve / montes / montes ao longe | `#d6dfec` / `#2c3448` / `#3a4560` |
| Estandarte | `#7a2a24` |

Cores dos commits: feat `#ffb52e` ouro, fix `#58e0b4` verde de têmpera, refactor `#ff6f3a` brasa, perf `#5cd2ff` azul de aço, test `#a98cff` violeta, docs `#efe6c8` pergaminho, chore `#b0aaa0` cinza.

## O monumento do objetivo: as oito fogueiras de sinal

A primeira fica no terraço; as outras sete ficam em picos cada vez mais longe. Cada fogueira acende quando o progresso passa de mais um oitavo (coluna de fogo e clarão ao acender). A rota da mesa-mapa mostra os mesmos oito pontos acesos. A placa diz o percentual e "N de 8 fogueiras".

## Evento → o que acontece → o que significa

| Evento | O que acontece | O que significa |
|---|---|---|
| `sessao_inicio` | O lampião acende; coluna e anel cor de brasa | Alguém chegou ao salão |
| `sessao_fim` | O lampião quase apaga; anel e brilho cinza | A bancada foi deixada |
| `pedido` | Três luzes âmbar giram na pessoa | Uma ordem chegou |
| `pensando` | Duas luzes azul-claras giram devagar | O plano se forma |
| `lendo` | Brilho pálido na moldura da tela | Lendo o pergaminho |
| `buscando` | Dois brilhos pálidos na moldura | Procurando nos rolos |
| `editando` | Fagulhas âmbar saltam da bancada | Martelando a peça |
| `terminal` | Brilho e fagulhas de brasa na bancada | Uma ordem à forja |
| `web` | Uma faísca azul-clara sobe da mesa para fora do salão | Notícia de longe |
| `agente` | Quatro luzes verdes giram e uma coluna sobe | Um ajudante foi chamado |
| `teste` ok | Anel verde, "passou" e brilho na tela | A prova passou |
| `teste` falhou | Anel vermelho, "falhou", pedras cinza caem e a pessoa reage a um golpe | A prova rachou |
| `commit` (preparo, todos) | A peça brilha na bancada, o verbo do tipo aparece escrito e luzes orbitam | A peça toma forma; ao fim, a pessoa comemora |
| `commit` feat | Arco alto até a forja, que se inflama; uma centelha voa à primeira fogueira | Peça nova: o primeiro fogo recebe |
| `commit` fix | Arco baixo até a tina; anel, vapor e faíscas claras | Peça temperada |
| `commit` refactor | Vai à forja e volta à bancada em outra cor, com anel | Reforja |
| `commit` perf | Risco reto até o rebolo, que acelera e cospe faíscas azuis | Afiado |
| `commit` test | Arco até a mesa-mapa; três anéis e "✓" | Provado como num sino |
| `commit` docs | O pergaminho flutua devagar até a mesa-mapa, que se ilumina | Crônica registrada |
| `commit` chore | Projétil até a lareira, que reaviva com brasas e fumaça | Cinza varrida |
| (tamanho) | p, m, g valem 1, 1,5 e 2,2: peça, brilho, faíscas e luz maiores | O tamanho da mudança |
| `push` | Arco alto até a primeira fogueira, com brilho e anel | O trabalho saiu pelo terraço |
| `pr` | Fio ao estrado, anel dourado e "conselho" | Levado ao conselho |
| `ocioso` | Brilho cinza fraco sobre a pessoa | A pessoa parou |
| `tarefa_concluida` | Coluna dourada, fagulhas e comemoração | Uma entrega |
| `tarefa_bloqueada` | Anel vermelho, pedras cinza e "travou" | O caminho fechou |
| `reuniao` | Anel âmbar na pessoa e brilho dourado na mesa de reunião mais próxima | O conselho se reúne |
| objetivo | Fogueiras acendem uma a uma; a rota do mapa acompanha | Quanto falta na jornada |
