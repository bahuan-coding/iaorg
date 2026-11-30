# Posto Orbital

Uma base avançada em órbita de um planeta. O convés é o escritório; atrás e à esquerda crescem módulos, antenas e painéis solares. O **reator** do fundo é o monumento: um anel em construção o cerca e ganha segmentos a cada avanço.

## O que estudamos

A estratégia de ficção científica, olhando o que faz uma base espacial ser legível:

- **Base viva.** Drones em rota, luzes que piscam e módulos de funções claras mostram que o lugar trabalha sozinho.
- **Cada recurso tem destino.** Carga sai de um ponto, atravessa o céu e chega a um prédio com função própria.
- **Frio com um ponto de energia.** Cascos cinza e azulados, o planeta ao fundo e um núcleo ciano que puxa o olhar.
- **Construção visível.** Um projeto grande aparece como estrutura que se completa peça por peça.
- **Silhueta técnica.** Hangar, tanques, radiadores, guindaste e antena se leem em recorte contra o espaço.

## O que levamos como linguagem de gênero

- Convés com faixa de segurança zebrada, corredor com setas de rota e marcações de pouso no chão.
- Reator com núcleo e casca em malha, antena de comunicação (destino de docs e PR) e hangar (destino de limpeza).
- Drones coletores que descem, engatam a carga no pad da estação e a levam em arco; cada tipo tem a sua forma de carga.
- Planeta, lua, estrelas e nebulosa ao fundo; poeira de energia no ar; luzes de sinalização em três ritmos.
- Palco, mesas de reunião, holograma do planeta, janela de observação, balcão de abastecimento e mesa tática.

## O que deixamos de fora de propósito

- Nenhum nome, raça, unidade, nave, facção, mapa ou frase de qualquer jogo do gênero.
- Nada de raças, de unidades de combate, de recurso extraído, de arma nem de exército.
- A nave atracada é uma cunha com dois motores, desenho nosso. Não há combate.
- O vermelho só aparece como alarme (teste falhou, tarefa travada).

## Paleta

| Papel | Hex |
|---|---|
| Espaço (céu e névoa) | `#070b18` |
| Convés / placas | `#5a6371` / `#7d8796` `#768090` |
| Casco (claro, médio, escuro) | `#aab3bf` `#6e7887` `#465060` |
| Painel solar | `#1d3358` |
| Âmbar (luzes, alerta leve) | `#f2a33a` |
| Ciano (reator, sessão) | `#56e3ff` |
| Verde (tarefa concluída, teste ok) | `#4dffa0` |
| Vermelho (alarme) | `#ff4a3d` |
| Violeta (pedido, pensando, PR) | `#b98cff` |

Cores dos commits: feat `#4de8ff` ciano, fix `#5dff9a` verde, refactor `#ff9a3c` laranja, perf `#ffe14d` amarelo, test `#8c8dff` azul-violeta, docs `#f4e7c6` pergaminho, chore `#a9b2bd` cinza. Cada tipo tem também uma forma de carga: octaedro, cubo, tetraedro, cilindro fino, esfera facetada, placa e barril.

## O monumento do objetivo: o reator e o anel orbital

Um núcleo ciano flutua sobre o reator, dentro de uma casca em malha. Em volta, um **anel de 24 segmentos**: os prontos ficam ciano, o próximo fica azul-acinzentado e os demais, escuros. Um pequeno construtor solda o próximo segmento. Com o progresso o núcleo cresce e a luz forte. Aos 100% o anel fecha e o construtor some. Uma placa mostra o percentual.

## Evento → o que acontece → o que significa

| Evento | O que acontece | O que significa |
|---|---|---|
| `sessao_inicio` | A lâmpada liga; anel verde, coluna ciano no pad e brilho na tela | A estação conectou |
| `sessao_fim` | A lâmpada desliga; anel cinza | A estação saiu do ar |
| `pedido` | Feixe violeta curto sobe do pad; lâmpada de ocupada | Uma ordem chegou |
| `pensando` | Três luzes violeta giram na pessoa | O plano se forma |
| `lendo` | Brilho azul-claro na tela | Lendo telemetria |
| `buscando` | Anel azul-claro se abre no tampo | Varrendo os sensores |
| `editando` | Fagulhas âmbar saltam do pad | Trabalho no pad |
| `terminal` | Brilho verde ao lado da mesa | Um comando na console |
| `web` | Feixe azul curto sobe da tela, com brilho | Link com o exterior |
| `agente` | Uma luz branca orbita o pad | Um drone auxiliar saiu |
| `teste` ok | Três anéis verdes e "passou" | Diagnóstico limpo |
| `teste` falhou | Três anéis vermelhos, "falhou", estilhaços e lâmpada de alerta por 2 s | Diagnóstico com falha |
| `commit` (preparo, todos) | O tipo aparece escrito, a carga se forma no pad e a pessoa faz o gesto do tipo | A carga fica pronta |
| `commit` feat | Drone leva a carga ao reator: coluna ciano, o último segmento do anel brilha | Módulo novo: o anel cresce |
| `commit` fix | Drone ao reator: anel verde e estilhaços | Reparo no núcleo |
| `commit` refactor | Drone ao reator: o núcleo gira rápido e três esferas orbitam | Reator reconfigurado |
| `commit` perf | Voo curto e reto ao reator; feixe amarelo sobe e brilho forte | Pulso veloz |
| `commit` test | Drone ao reator: três anéis empilhados | Varredura de sensores |
| `commit` docs | Drone à antena: feixe sobe ao céu e brilho | Relatório transmitido |
| `commit` chore | Drone ao hangar, em arco baixo: anel no chão e estilhaços cinza | Carga guardada no hangar |
| (tamanho) | p, m, g valem 1, 1,5 e 2,2: carga, luz e anéis maiores; no g há um anel extra | O tamanho da mudança |
| `push` | Feixe do pad ao reator e brilho; o reator se agita | O trabalho chegou ao reator |
| `pr` | Feixe violeta do pad à antena, brilho e "PR" | Pedido de revisão transmitido |
| `ocioso` | A lâmpada fica de espera; brilho âmbar fraco | A estação parou |
| `tarefa_concluida` | Coluna e anel verdes e comemoração | Uma entrega |
| `tarefa_bloqueada` | Dois anéis vermelhos em sequência e brilho vermelho | Alarme: caminho fechado |
| `reuniao` | Coluna ciano translúcida e anel na mesa de reunião mais próxima | A equipe se reúne |
| objetivo | Segmentos do anel acendem, o núcleo cresce, o construtor avança | Quanto falta para fechar o anel |
