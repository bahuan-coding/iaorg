# Ilhas de Artilharia

Um arquipélago flutuante num céu de dia. O piso é a ilha principal e cada estação tem um **morteiro**. Cada commit é um disparo em arco, desviado pelo vento do momento, até a **Ilha-Alvo**, onde a torre do objetivo cresce andar por andar.

## O que estudamos

A artilharia por turnos em cenários de céu aberto, olhando o que torna cada disparo legível:

- **O arco é o assunto.** Ângulo e força desenham uma curva que todo mundo acompanha com os olhos.
- **O vento é um personagem.** Muda de força e de direção, entorta o tiro e obriga a mirar contra ele.
- **Terreno de brinquedo.** Ilhas coloridas, formas simples, luz alta e clara.
- **Alvo claro.** Um círculo pintado no chão diz onde o tiro deve cair.
- **Resposta imediata.** Cada acerto tem fumaça, faísca e um sinal no lugar do impacto.

## O que levamos como linguagem de gênero

- Morteiro em cada bancada, com cano que se eleva, recua e mostra a força de carga.
- Birutas, cata-vento grande e riscos de vento que mostram para onde o vento sopra.
- Ilhas flutuando em camadas, mar de nuvens embaixo e nuvens que passam com o vento.
- A Ilha-Alvo com o alvo pintado e sete bandeiras, uma por tipo de commit, cada uma no seu setor.
- Palco com bandeirolas, mesas de reunião com mapa de céu e ilhotas, barraca de limonada, mesa de mira.

## O que deixamos de fora de propósito

- Nenhum nome, personagem, veículo, mapa ou frase de qualquer jogo do gênero.
- Nada de tanque, de avatar, de item ou de placar. Os projéteis são peças de oficina (bloco, porca, caixote, papel).
- Não há turnos nem adversário: o vento e a Ilha-Alvo são o que o mundo mostra.
- O vermelho só aparece como alarme e no desenho do alvo.

## Paleta

| Papel | Hex |
|---|---|
| Céu / névoa | `#9fd8ff` / `#b9e3ff` |
| Grama / grama escura | `#7fb35e` / `#679a4b` |
| Terra (três camadas) / rocha | `#b07a4b` `#8f5f3b` `#734a2f` / `#9a8b7c` |
| Deck / trilha | `#c99862` `#b5844f` / `#e3c793` |
| Madeira / latão | `#c08a52` `#8e5d35` / `#e2b04a` |
| Ferro / branco | `#4a5361` / `#f7f3ea` |
| Alvo e sinais (vermelho, amarelo, azul) | `#e2574c` `#ffd25e` `#4f8fe0` |

Cores dos commits: feat `#9a86ff` violeta, fix `#34c784` verde, refactor `#ff8a3d` laranja, perf `#22c3db` ciano, test `#4f95ff` azul, docs `#f0bf55` âmbar, chore `#e0603f` telha.

## O monumento do objetivo: a torre e o balão

Na Ilha-Alvo, uma torre de 10 andares, cada um na cor de um tipo de commit. Os andares **crescem do chão** conforme o progresso; um contorno translúcido mostra o que falta. Um **balão listrado** preso ao topo sobe junto. Aos 100% aparece uma coroa dourada no balão. Uma placa mostra o percentual.

## Evento → o que acontece → o que significa

| Evento | O que acontece | O que significa |
|---|---|---|
| `sessao_inicio` | O morteiro se ergue, anel azul e um balãozinho sobe com o vento | Chegou alguém ao posto |
| `sessao_fim` | O morteiro desce, anel cinza e fumaça | O posto fechou |
| `pedido` | Um envelope pula da pessoa para a bancada | Uma ordem chegou |
| `pensando` | Pontos brancos desenham o começo do arco e somem | Calculando a mira |
| `lendo` | Brilho amarelo-claro na luneta | Olhando pela luneta |
| `buscando` | Um reflexo corre pela luneta | Varrendo o horizonte |
| `editando` | Faíscas de madeira na bancada | Ajustando a peça |
| `terminal` | Fumaça branca na boca do morteiro | Uma ordem ao canhão |
| `web` | Uma semente sai da mesa e voa com o vento | Olhando o tempo lá fora |
| `agente` | Uma ave sai da estação | Um ajudante foi chamado |
| `teste` ok | Anel verde, "passou" e uma flâmula verde na bancada | A mira conferiu |
| `teste` falhou | Anel vermelho, "falhou", flâmula vermelha, fumaça escura e o cano baixa | O disparo falhou |
| `commit` (preparo, todos) | O cano mira, o morteiro enche na cor do tipo, o tipo aparece escrito e sai fumaça no disparo | Mira e carga |
| `commit` feat | Um bloco voa em arco alto; no alvo ele cresce no chão e um brilho sobe ao topo da torre | Peça nova que se encaixa |
| `commit` fix | Uma porca gira no ar; no alvo, selo verde, rebites e "✓" | Remendo no setor |
| `commit` refactor | Uma hélice se parte em três no alto e as três caem em leque | O mesmo código, reorganizado |
| `commit` perf | Uma bala reta e rápida com risco; no alvo, três anéis em sequência | Mais rápido |
| `commit` test | A trajetória pontilhada aparece antes do tiro; no alvo, anéis, coluna e "na mosca" | Acerto exato |
| `commit` docs | Um papel plana em arco muito alto; no alvo, uma flâmula fica fincada por segundos | Registro no setor |
| `commit` chore | Um barril em arco baixo; no alvo, poeira grossa e a ilha estremece | Manutenção |
| (tamanho) | p, m, g valem 1, 1,45 e 2: projétil, fumaça, anéis e luz maiores | O tamanho da mudança |
| `push` | Um caixote com balão azul viaja até a Ilha-Alvo, com anel e fumaça | Carga enviada |
| `pr` | Sinalizador sobe, estoura numa estrela dourada com "revisão" e um fio ao alvo | Pedido de revisão |
| `ocioso` | O morteiro desce e aparece "zz" | A pessoa parou |
| `tarefa_concluida` | Fagulhas amarelas, laranja e azuis, anel verde e comemoração | Uma entrega |
| `tarefa_bloqueada` | Nuvem cinza sobre a pessoa, um risco vermelho e anel vermelho | Vento contrário |
| `reuniao` | Anel de latão e quatro luzes amarelas giram na pessoa | O grupo se reúne |
| objetivo | Os andares crescem, o balão sobe, a coroa aparece aos 100% | Quanto falta para a torre |
