# Catedral das Cinzas

Um santuário gótico suspenso sobre um abismo de brasas. O piso é a nave; ao fundo, entre dois pilares, fica o **Sino**, o monumento do objetivo. Cada entrega é forjada na estação e levada a um lugar da catedral, conforme o tipo.

## O que estudamos

O santuário gótico da fantasia sombria, olhando o que faz esse tipo de lugar funcionar:

- **Verticalidade.** Arcos de ponta, contrafortes e pináculos fazem as pessoas parecerem pequenas diante da pedra.
- **Escuro com luz de dentro.** A pedra é sombria; quem manda no olhar são as chamas, as brasas e os vitrais.
- **Ruína e ritual.** Cinza que cai, abismo que sobe brasa, ofícios antigos (forja, arquivo, sino).
- **Silhueta.** Torres, arcobotantes e rosáceas recortadas contra um céu quase preto.

## O que levamos como linguagem de gênero

- Nave de lajes em tom médio, parede do fundo com sete baias, parede da esquerda com contrafortes e arcobotantes.
- Cada ofício é um **destino**: o sino (entregas novas), a forja com bigorna (conserto e reforma), os vitrais da nave (testes), o arquivo de relíquias (documentação) e o braseiro da beira do abismo (limpeza).
- Brasas subindo do abismo, cinza caindo, faíscas na chaminé da forja, lanternas balançando, velas que tremem.
- Passadeira vermelha no corredor, púlpito de pedra com retábulo no palco, mesas redondas de pedra com candelabro.

## O que deixamos de fora de propósito

- Nenhum nome, personagem, lugar, mapa ou frase de qualquer obra do gênero.
- Nada de símbolo religioso real: o medalhão da rosácea é feito só de anéis e pétalas abstratos.
- Nada de demônio, caveira, esqueleto, portal infernal nem sangue. O vermelho só aparece como alarme.
- O sino e a catedral são desenho nosso, sem silhueta copiada de nenhum mapa.

## Paleta

| Papel | Hex |
|---|---|
| Céu / abismo | `#170f14` / `#3a160d` |
| Piso (lajes, tom médio) | `#7b726b` (rejunte `#3f3836`) |
| Pedra / pedra escura | `#6c6369` / `#3b3438` |
| Madeira / ferro | `#5c3d29` / `#2f2c2e` |
| Passadeira | `#6e2622` |
| Bronze do sino | `#8a6236` |
| Brasa / chama das velas | `#ff8a3a` / `#ffb347` |
| Ouro (canais do sino, push, PR, entrega) | `#ffc45e` |
| Cinza | `#b9aea6` |
| Vitrais | `#a3302a` `#c8642a` `#e2a640` `#2f7480` `#523f86` `#7c2c4e` `#3f7c56` `#d88a3a` |

Cores dos commits: feat `#a493ff` violeta, fix `#5fe0a0` verde, refactor `#ff8a3d` laranja, perf `#4fd8ea` ciano, test `#7cb6ff` azul, docs `#f0cf86` pergaminho, chore `#d98466` telha.

## O monumento do objetivo: o Sino

Um sino de bronze sob um arco de pedra, entre dois pilares. Com o progresso, o bronze acende, a luz do sino cresce e dois **canais de brasa** nos pilares enchem de baixo para cima. Aos 100% aparece uma coroa dourada girando no alto do arco. Quando o progresso sobe, o sino balança. Uma placa mostra o percentual.

## Evento → o que acontece → o que significa

| Evento | O que acontece | O que significa |
|---|---|---|
| `sessao_inicio` | A vela da mesa acende; coluna de chama e anel | A estação foi acesa |
| `sessao_fim` | A vela apaga; anel e fagulhas cinza | O posto esfriou |
| `pedido` | Uma brasa dourada sobe da mesa | Uma ordem chegou |
| `pensando` | Três brasas âmbar giram sobre a cabeça | O plano se forma |
| `lendo` | Brilho cor de pergaminho sobre a mesa | Folheando páginas |
| `buscando` | Brilho menor e anel pálido no tampo | Procurando nas estantes |
| `editando` | Fagulhas de chama saltam da mesa | Escrevendo no papel quente |
| `terminal` | Brilho de brasa ao lado da mesa | Uma ordem dada à pedra |
| `web` | Fio azul-claro sobe da mesa | Consulta ao mundo lá fora |
| `agente` | Faísca violeta clara voa para o lado e brilha | Um ajudante foi enviado |
| `teste` ok | Anel verde e "passou" | A prova passou |
| `teste` falhou | Anel vermelho, estilhaços e "falhou" | A prova rachou |
| `commit` (preparo, todos) | Brasas giram, o tipo aparece escrito, fagulhas e a pessoa faz o gesto do tipo | O trabalho toma forma |
| `commit` feat | Arco alto até o sino → badalo forte, coluna violeta e anel | Relíquia nova: o sino soa |
| `commit` fix | Peça vai à bigorna → três marteladas → volta à mesa por um fio | Conserto: peça temperada |
| `commit` refactor | Entra na forja → a chaminé cospe brasa → uma peça dourada volta à mesa | Reforja: mesmo metal, outra forma |
| `commit` perf | Raio reto ao sino e três brasas rápidas → batidas curtas e anéis | Mais veloz |
| `commit` test | Três fagulhas acendem um vitral da nave | A luz passou pelo vidro |
| `commit` docs | Página plana até o arquivo → as velas do arquivo se avivam | Escrito guardado |
| `commit` chore | Cinza varrida da mesa → braseiro do abismo → cai no fundo | Limpeza: cinza ao abismo |
| (tamanho) | p, m, g valem 1, 1,6 e 2,4: mais brasas, fagulhas, brilho, anel e badalo | O tamanho da mudança |
| `push` | Fio dourado até o sino e batida leve | O trabalho subiu |
| `pr` | Brasa ao retábulo do palco, que acende, e "PR" | Posto em revisão |
| `ocioso` | Poucas fagulhas cinza sobem da mesa | A pessoa parou |
| `tarefa_concluida` | Coluna dourada, anel, fagulhas e comemoração | Uma entrega |
| `tarefa_bloqueada` | Anel vermelho e "travou" | O caminho fechou |
| `reuniao` | Anel e brilho cor de chama na pessoa | O conselho se reúne |
| objetivo | O bronze acende, os canais enchem, a coroa aparece aos 100% | Quanto falta para o sino |
