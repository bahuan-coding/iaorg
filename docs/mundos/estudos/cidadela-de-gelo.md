# Cidadela de Gelo

Uma fortaleza de pedra azulada no topo de uma geleira. O pátio é o escritório; atrás da muralha, sobre um bastião, fica o **farol do norte**, o único fogo quente do mundo. Cada entrega do time sobe até ele e o faz crescer.

## O que estudamos

O norte gelado dos jogos de estratégia de fantasia sombria (com Warcraft III: The Frozen Throne como referência de gênero), olhando o que faz aquele tipo de mundo funcionar, e não o que ele mostra:

- **Escala que esmaga.** Construções humanas pequenas diante de picos e paredões de gelo enormes. O jogador sente que está num lugar antigo e hostil.
- **Silhueta antes de detalhe.** A câmera isométrica de cima pede formas legíveis em recorte: muralha com ameias, torres cilíndricas, picos em dente.
- **Paleta fria com um único ponto quente.** Azul, ardósia e branco dominam; o olho vai direto para a única chama dourada, que vira o objetivo.
- **Subida.** O mapa conta uma ascensão: terraços, escadarias e a geleira escorrendo para baixo. Quem está lá em cima venceu o caminho.
- **Poder antigo em repouso.** Luz azul em janelas, runas apagadas na pedra, aurora no céu: coisas que parecem dormir e acordam com uma ação.

## O que levamos como linguagem de gênero

- Pátio de lajes frias em tom médio, muralha ao fundo e à esquerda, borda baixa na frente e à direita caindo num precipício sobre a geleira e um mar de nuvens.
- Torre de vigia, pedra das crônicas, depósito no adarve: cada lugar do cenário é um **destino** de um tipo de trabalho.
- Fogo do dia a dia queima **azul** (lanternas, lareira, caldeirão). Só o farol queima ouro: o calor é conquistado pelas entregas.
- Neve caindo, neve soprada do alto da muralha, aurora ondulando, brasas subindo do farol, nuvens correndo lá embaixo, estandartes ao vento.

## O que deixamos de fora de propósito

- Nenhum nome, personagem, facção, lugar, mapa ou frase de qualquer obra. "Cidadela de Gelo" e "farol do norte" são nossos.
- Nada de trono, de espada cravada no gelo, de rei morto-vivo, de elmo com chifres, de pináculo único de gelo com alguém no topo, de mortos-vivos, caveiras ou runas copiadas.
- O farol é uma torre de pedra com braseiro aberto, e o pico de fundo é uma cordilheira larga com vários dentes, não um espigão isolado.
- Nada de verde tóxico nem de sangue: o vermelho só aparece como alarme (teste falhou, tarefa travada).

## Paleta

| Papel | Hex |
|---|---|
| Céu e névoa | `#121c30` / `#1b2a44` |
| Piso (lajes, tom médio) | `#7c8899` `#748091` `#838fa0` |
| Caminho do corredor | `#5f6c80` |
| Pedra da muralha | `#5c6a7e` |
| Gelo claro / gelo fundo | `#cfe4f2` / `#8fb3d1` |
| Neve | `#e6eef6` |
| Fogo azul (lanternas, lareira) | `#9fdcff` |
| **Farol do norte (único quente)** | `#ffb24a` |
| Aurora | `#5dffc0` `#7f8bff` `#4fd8ff` |

Cores dos commits (quem assiste aprende a ler): feat `#ffc65a` ouro novo, fix `#5fe8b0` verde-gelo, refactor `#b48cff` violeta, perf `#4fe3ff` ciano, test `#6f9bff` azul de vigia, docs `#f2e6b8` pergaminho, chore `#c9a27a` couro.

## Evento → o que acontece → o que significa

| Evento | O que acontece | O que significa |
|---|---|---|
| `sessao_inicio` | Coluna de fogo azul sobe da mesa e um anel se abre no chão | A estação acendeu a lanterna: alguém entrou de guarda |
| `sessao_fim` | Anel cinza e um punhado de neve cai sobre a mesa | A lanterna apagou; a neve volta a cobrir o posto |
| `pedido` | Três luzes violeta circulam a pessoa | Uma ordem foi dada ao conselheiro |
| `pensando` | Luzes verde-aurora giram devagar sobre a cabeça | O plano se forma como a aurora no céu |
| `lendo`, `buscando` | Brilho pálido sobre a mesa | Runas sendo lidas na pedra |
| `editando` | Lascas de gelo ciano saltam da mesa | Cinzelando o gelo: escrevendo |
| `terminal` | Brilho aço e um anel pequeno na mesa | Uma ordem dada à fortaleza |
| `web` | Fio verde sobe da mesa para o céu | Consulta ao norte distante, além das muralhas |
| `agente` | Um espírito de gelo sai da mesa e volta | Um mensageiro foi enviado |
| `teste` ok | Anel verde-gelo e "passou" | A vigia conferiu: muralha firme |
| `teste` falhou | Anel vermelho, lascas vermelhas e "falhou" | A vigia achou uma rachadura |
| `commit` feat | Cristal ouro se forma na mesa → voa em arco alto até o farol → coluna dourada e clarão | Algo novo: o farol cresce |
| `commit` fix | Cristal verde → desliza baixo até a muralha → lascas de gelo e o selo do muro acende; um fio leva a luz ao farol | Uma brecha foi consertada |
| `commit` refactor | Cristal violeta → três orbes trançados → giram em volta do farol | O mesmo fogo, reorganizado |
| `commit` perf | Cristal ciano → raio reto e orbe rápido → três anéis em sequência no farol | O farol ficou mais rápido |
| `commit` test | Cristal azul → voa para a torre de vigia → a lanterna da torre dispara uma coluna; um fio leva a luz ao farol | Mais um vigia no posto |
| `commit` docs | Pergaminho pálido plana devagar → pedra das crônicas → as runas acendem; um fio leva a luz ao farol | A história foi escrita na pedra |
| `commit` chore | Cristal couro → depósito no adarve → nuvem de neve varrida; um fio leva a luz ao farol | Manutenção: lenha estocada, neve tirada |
| (tamanho) | p, m, g mudam o tamanho do cristal, do orbe e do clarão | O tamanho da mudança |
| `push` | Fio branco-azulado da mesa ao topo do farol | O trabalho saiu da mesa e chegou ao farol |
| `pr` | Fio da mesa ao estrado do conselho e anel no estrado | Levado ao conselho para revisão |
| `ocioso` | "…" pálido sobe e some | A pessoa parou para olhar a neve |
| `tarefa_concluida` | Coluna dourada na pessoa, o farol pulsa, comemoração | Uma entrega: o farol se alimenta |
| `tarefa_bloqueada` | Anel vermelho, lascas e "travou" | O gelo prendeu o caminho |
| `reuniao` | Anel ciano na pessoa e os mapas das mesas redondas acendem | O conselho se reúne sobre o mapa |
| objetivo | Oito faixas da torre do farol acendem de baixo para cima; a chama, as brasas e o facho crescem com o progresso | Quanto falta para a fortaleza inteira brilhar |
