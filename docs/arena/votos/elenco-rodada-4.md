# Voto: `elenco` (a nossa partida, com o elenco real e a direção no jogo), rodada 4

- **Data e hora:** 01/12/2026, 22h00 (pasta de trabalho, sem commit)
- **Quem votou:** quem construiu (pré-voto). O júri ainda não votou.
- **O que foi julgado:** `?fonte=nossa` (`main.js`), o nome primeiro (`nomes.js`, `herois.js`, `tela.js`), a pessoa com a cara dela (`pessoas.js`), o rastro de luz (`rastros.js`), a direção no jogo (`direcao.js`, `herois.js`), as equipes de agentes (`efeitos.js`), a ficha (`ficha.js`), a marca da empresa (`marca.js`), a câmera (`diretor.js`), `?lab=retrato` (`lab.js`), `arena.css`
- **Régua usada:** [`../equipes/unidades.md`](../equipes/unidades.md), seção "Régua do voto", mais o critério 13, "Parecido com a pessoa", que só o dono confirma (prova humana)
- **Provas:** `/hd/home/obra/iaorg-apoio/fotos/arena/nossa/` (fora do repositório; a montagem com a foto e o vídeo da partida real ficam só lá)
- **Quadros por segundo:** não medidos (captura por software, regra de máquina)

## O roteiro desta entrega (cinco linhas, conferido no fim)

1. A cartela abre com o logotipo da empresa, a partida e o elenco pelo nome, a direção com o papel dela.
2. O dono do produto entra pela fonte com o rosto dele e o rastro da luz dele; a placa diz só o nome.
3. O pedido dele vira habilidade e suprema, e o registro escreve o nome dele, sem a classe.
4. A direção, figura de luz quente sem rosto, espera ao lado dele na base e anda até onde a ação dela acontece; as equipes que ela chama são capuzes sem rosto na cor da frente.
5. A ficha mostra a foto (só da pasta local), o nome, o papel curto, o epíteto, o perfil e o que ele fez.

Conferido: 1, 2, 3 e 5 estão no vídeo e nas fotos. O 4 está em parte: a direção espera e anda, mas o que ela faz de verdade (planejar, convocar, julgar) ainda não tem mecânica própria; vem na próxima etapa.

## Notas por critério

| # | Critério | Nota | Prova e o que se viu |
|---|---|---|---|
| 1 | Verdade em cena | 8,0 | tudo o que a pessoa faz é lance da gravação real; a direção sem ação vai para o lado do líder (regra de estado, não lance inventado); a câmera chama a pessoa só na entrada e nas habilidades dela |
| 2 | Leitura de longe | 7,5 | de longe, o anel na luz da pessoa e o creme da direção separam os dois do resto; o losango de longe leva a mesma cor |
| 3 | Leitura de perto | 7,5 | `retrato-lab.png`: pessoa, direção e equipe se distinguem sem texto; `ficha-lider.png`: rastro e anel na fonte. Defeito: o herói some sob a copa das árvores quando a câmera o segue pela mata, e de noite a camiseta escura some |
| 4 | Classes e níveis | 6,5 | para a pessoa do elenco real a classe não aparece de propósito (o epíteto no lugar); o nível aparece na placa, no disco e na ficha |
| 5 | Tropas e ondas | 8,0 | nada novo nesta rodada |
| 6 | Habilidades e suprema | 7,5 | `lance-1-*`, `lance-2-*`: a suprema da pessoa com o nome dela no anúncio; a câmera fecha nela (zoom 6,5) |
| 7 | Animação | 7,0 | a direção flutua, inclina ao andar, ergue as mãos de luz no gesto e na festa, senta baixando a luz; tudo por código, sem clipe: lê, mas é simples ao lado dos corpos assados |
| 8 | Momentos raros | 8,0 | `direcao-ao-lado-do-lider.png`: os dois juntos na base depois da suprema; a direção na cova do Guardião na auditoria |
| 9 | Orçamento | 8,0 | capturas da nossa partida: 202 a 276 chamadas, até 430 mil triângulos com a sombra; console sem erro nem aviso em todas |
| 10 | Originalidade | 8,5 | a figura da direção é feita aqui (manto, capuz inclinado, miolo de luz, mãos soltas), sem marca de empresa; lembra uma lanterna, não um herói de jogo |
| 11 | Cuidado com quem assiste | 7,5 | o rastro corta a metade no movimento reduzido; o halo da direção não pisca (pulso de 0,35 por segundo) |
| 12 | Roteiro | 7,0 | cada herói tem nome, rosto e jeito próprio; a direção está no jogo; mas as animações ainda são as do gênero (habilidade, suprema, golpe), não as nossas ações |
| 13 | Parecido com a pessoa | (o dono confirma) | `lider-de-perto-com-foto.png` (só local): pele, cabelo raspado, barba escura com fios grisalhos, sorriso, camiseta escura e brinco na orelha certa. Quem construiu daria 7,5: o corpo do Bárbaro tem sobrancelhas grossas e cabeça grande, e o estilo do KayKit não guarda traço de rosto |

Mediana dos doze critérios da régua: **7,5**. Não passa (9,5).

## Nota de cada papel

| Papel | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|
| Roteirista | 7,0 | quem assiste sabe quem é quem pelo nome, pela cara e pela luz | a direção ainda não faz as ações dela: espera e anda |
| Diretor de animação de jogos | 7,0 | os gestos da direção leem de cima | sem clipe assado, a direção não tem peso |
| Artista técnico de personagens | 7,5 | a aparência em palavras vira o corpo; a barba saía cinza inteira e foi corrigida (os fios grisalhos são parte) | o Bárbaro é o único corpo que leva barba e cabelo raspado: duas pessoas parecidas sairiam iguais |
| Artista de efeitos | 7,5 | o rastro na luz da pessoa e o halo da direção | o halo da direção clareia o chão de dia mais do que devia |
| Engenheiro de renderização | 8,0 | nada passou de 430 mil triângulos | quadros por segundo não medidos |
| Engenheiro do motor | 8,0 | a nossa partida toca comprimida com a hora real, e sem a pasta local a página segue igual (`demo-sem-local.png`) | a imagem Docker levaria a pasta local se montada nesta máquina |
| Designer de câmera de transmissão | 7,0 | a câmera agora pega a entrada da pessoa (antes chegava tarde) | a copa das árvores tapa quem a câmera segue |
| Jogador veterano do gênero | 7,5 | a ficha curta com a foto quando a câmera segue: lê como o painel do herói do gênero | a classe some da pessoa: quem joga sente falta dela |

## As três correções que mais sobem a nota

1. As mecânicas das nossas ações (o plano, a convocação, o júri, a captura), com a direção fazendo cada uma no lugar certo do mapa (critérios 7, 12).
2. A copa das árvores fica transparente perto de quem a câmera segue (critério 3 e câmera).
3. A prova humana do critério 13: o dono olha `lider-de-perto-com-foto.png` e diz o que muda no rosto.
