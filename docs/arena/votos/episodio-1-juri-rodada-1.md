# Voto: `episodio-1` (júri), rodada 1

Molde: [`_modelo.md`](_modelo.md). Régua: [`../ROTEIRO.md`](../ROTEIRO.md), seção 7. Direção: [`../DIRECAO.md`](../DIRECAO.md).

- **Data e hora:** 13/12/2026, 16h19 (conferida com `date`).
- **Quem votou:** o júri do Episódio 1 (o voto que vale). Quatro olhos que não construíram nada: um roteirista de transmissão de esports e de trailers de jogo; um diretor de câmera; um engenheiro de áudio; um espectador de fora, que nunca viu a Arena nem conhece a empresa.
- **O que foi julgado:** o vídeo do Episódio 1, versão interna, rodada 2 da construção: 5 min 59 s, 1280x720, 12 quadros por segundo, 4308 quadros, com som, gravado em 13/12/2026 às 15h27 (na pasta de apoio, `fotos/arena/episodio1/episodio-1.mp4`, fora do git). O roteiro local do episódio (fora do git) serviu para saber o que cada cena prometia.
- **Régua usada:** os treze critérios da seção 7 da bíblia, com a leitura do critério 6 que vem logo abaixo da tabela de lá.
- **O que o júri recebeu e fez:** o vídeo e as folhas de contato. Tirou 180 quadros (um a cada 2 s) e 118 quadros de corte (o detector de cena do `ffmpeg`, limiar 0,25), mais quadros exatos e ampliações nos pontos de dúvida, tudo em `fotos/arena/episodio1/juri-r1/` (pasta de apoio). Mediu o som (EBU R128) e conferiu os fatos, a privacidade e a trilha como descrito abaixo. Não leu o pré-voto de quem construiu.
- **Modelo e formato do júri:** um agente com quatro olhos, numa passada só.

Este arquivo vai para o git: as pessoas aparecem pelo papel, a empresa não tem nome, e as cenas são citadas pelo tempo do vídeo, não pela hora do fato. Fala da tela que leva nome aparece aqui com o papel entre colchetes.

**Resultado: reprovado. Mediana 6,25; menor voto 6,0.**

## O que se conferiu, e como

- **Os fatos, contra a linha do tempo local:** as 19 ordens (energia, escala, intenção), as 2 reações e as entregas a que respondem; as convocações por leva (7, depois 2 no registro, 7 de mundo, 1 auditor, 15 em um minuto, de 1 a 8 especialistas); as 8 quedas da primeira queda do aplicativo e as 15 paradas pela cota; as 5 entregas; os 6 registros de júri; os 7 marcos; o portão; as capturas por hora (50, 12, 12 e 17); o prólogo (29 gravações, 27 com coautoria). As durações ditas foram refeitas pela conta (3 min 46 s; 1 h 25 min; 2 h 33 min; "duas horas e meia"; "dez minutos").
- **Contra o `git log`:** os 27 assuntos de gravação que o roteiro cita, com hash e hora (entre eles `bb64d58`, `d482349`, `d056cb5`, `2c9596f`, `ecd1ebd`, `5863c9e`, `e8f1066`, `c1a60c5`, `c76d771`).
- **Contra os documentos:** os votos dos júris (8,5; 8,5; 6,75), a medida contra o jogo de referência (densidade de borda 0,86, os "14%"), as três auditorias do roteiro dos vídeos (3,0; 3,0; 3,5).
- **Resultado:** tudo o que as legendas, as linhas e os cartões afirmam confere com as fontes. Nenhuma torre cai e o placar diz "Aprovadas: 0". O que não confere está na imagem e no som (critério 3).
- **A privacidade:** cada texto que vai à tela (166: falas, partes de fala, placas e cartões) foi comparado, só em memória, com as 25 mensagens digitadas pelo dono na transcrição da sessão, em janelas de 10 caracteres, com e sem acento. Só coincidem palavras soltas de uso comum (a mais longa tem 17 caracteres, um substantivo com artigo); nenhum trecho de mensagem. A prova do repositório (`scripts/test-nossa-historia.mjs`, contra a mesma transcrição) deu 10 de 11: a que falha é a prova 8 (trecho de 32 caracteres de saída de comando ou de resultado de equipe) em cinco arquivos da pasta local (o roteiro do episódio, o gerador, as notas, os fatos e o elenco). O arquivo cujo texto vai à tela não está entre eles: é limpeza da pasta local, não da tela.
- **O som:** volume integrado de −16,1 LUFS, pico verdadeiro de −1,3 dBTP, faixa de volume (LRA) de 7,7 LU. Antes de cada pico a música cai de verdade (volume momentâneo medido): 0:47 a 0:49,5 (−23 a −27 LUFS), 1:57 a 2:00,5 (−27 a −34), 3:52 a 4:05 (−26 a −31), 5:28 a 5:30,5 (−24 a −27). Os golpes em 0:50 e 2:01 chegam a −8,8 e −8,5. Não há silêncio de fato: nada fica abaixo de −45 dB por 0,4 s. A lista de deixas da própria trilha (pasta de apoio, `fotos/arena/episodio1/som/linha-do-episodio-1.json`) tem deixas do gênero que o episódio proíbe: "tropas surgem" em 1:26 e 2:55, duas cenas que o roteiro faz sem tropa; "dano em torre" nove vezes (0:36, 1:42, 3:32, 3:40, 3:47, 4:37, 4:43, 4:48 e 5:16), num episódio em que nada toca em torre; "tropas abatidas" em 1:33 e 2:21; "nível" em 0:53 e "item" cinco vezes. Não há narrador falado: o Cronista existe só na legenda.
- **Os quadros de corte, ampliados:** em 3:57,0 a placa "caiu às 12h38 · do documento" sai, por um quadro, escrita por cima do cartão de hora; em 4:37,5, 4:43,42, 4:47,08 e 4:55,08 a câmera dá um salto um quadro depois do corte (em 4:55,0 o dono ainda não está no Mirante e aparece no quadro seguinte).

## O espectador de fora

- **Nos primeiros 15 s, o que entendeu:** que a empresa faz checkout de loja com o dinheiro adiantado (0:03, ilustração); que um homem manda e uma IA dirige equipes (0:07 e 0:09, cada um com nome e cargo na placa); que há um portão fechado e que atrás dele fica "a Arena: a empresa trabalhando" (cartela, 0:11). Os 3 s de abertura (0:00) são uma fonte que seca vista do alto, de dia: não leu ali nenhum incidente. Ficou sem saber o que abre o portão e por que isso importa; isso só chega em 2:12 a 2:24.
- **Onde se perdeu:** de 0:37 a 1:42, as legendas falam de ficha, sino, esquadrões, baús com giz, seis cenários, pedras na margem e alvos acesos, e a tela mostra a base do alto, com bonecos do tamanho de um grão. Em 1:16 lê "Os agentes viram pedra" e não vê ninguém virar pedra. Em 2:40 vê uma moça sentada a uma mesa com a placa "escrito por [a direção]" sobre a cabeça e pensou que ela fosse a direção. Em 2:48 ouve falar do "primeiro mapa inteiro", e o mapa inteiro estava na tela desde 0:18. Nunca viu as tropas de que o episódio fala: nas travessias só viu pedras.
- **Onde quis continuar:** a nota que a equipe se dá contra a nota do júri (3:00 a 3:12: "se deu nove e quinze", "o júri: oito e meio"); a reprovação do dono, com o close e as rachaduras (1:58 a 2:10); o portão que fecha e as duas fechaduras (2:16 e 2:24); as notas "3, 3, 3,5" sobre o Tribunal (5:10); a direção sozinha diante do rio (5:43 a 5:46); a pergunta do fim.
- **O que achou falso:** as tropas que a legenda promete e a tela não mostra; os agentes que viram pedra sem aparecer; os "seis cenários" que ninguém vê; a moça de 2:40 levando o crédito da lista; o celular que o dono nunca levanta.
- **As três linhas do critério 13, sem rever:** "É uma empresa de pagamento: checkout de loja, com o dinheiro adiantado. O chefe manda pelo celular; uma IA transforma a ordem em plano e chama equipes de agentes; as equipes se dão nota, mas quem decide é um júri de agentes que não construiu, e só passa com 9,5; o chefe aprova, reprova ou pede mais, e nada vai a público sem ele. Neste episódio constroem a própria Arena: em um dia e meio, sete obras feitas, nenhuma aprovada, portão fechado." As três linhas falam da empresa, e não do jogo; quase tudo veio das legendas, e não da imagem.

## Notas por critério

Olho 1: roteirista de transmissão. Olho 2: diretor de câmera. Olho 3: engenheiro de áudio. Olho 4: espectador de fora.

| Critério | Olho 1 | Olho 2 | Olho 3 | Olho 4 | Prova (tempo do vídeo) e o que se viu |
|---|---|---|---|---|---|
| 1. Premissa | 7,5 | 7,5 | 8,0 | 7,5 | 0:03 a 0:11: a empresa, o dono e a direção ficam claros (a ilustração, os dois rostos com placa, as duas frases). 0:11 a 0:15: a cartela diz o que o Portão guarda, mas não o que o abre nem por que importa (isso vem em 2:12 a 2:24); tem três linhas, a marca e mais duas, onde a bíblia pede duas. 0:00 a 0:03: a abertura fria é a Fonte secando vista do alto, de dia, com as lâmpadas acesas e sem drone caindo; não se lê como incidente nem é "a melhor imagem do episódio". O olho 3 ouviu a deixa do apagão em 0:00,8 segurar a abertura. |
| 2. Personagens | 7,5 | 7,0 | 8,0 | 7,0 | O dono e a direção têm nome, rosto e jeito (0:07 a 0:11; a luz da direção em 0:09 e 5:43). Defeitos: o dono nunca levanta o celular, o gesto que a linha de 0:26 explica: em 0:07 a 0:09, 0:47 a 0:50 e 1:58 a 2:01 está de punhos fechados. Em 2:40 a 2:44 a placa "escrito por [a direção]" flutua sobre a cabeça da estrategista, sentada com duas folhas, e não sobre uma pilha posta pela direção; em 2:58 ela é outra vez quem está à mesa enquanto a voz fala do conserto. Ela, que não tem fato, aparece em cenas de fato além da apresentação (0:27 a 0:33, 1:39 a 1:44 em primeiro plano, 4:49 a 4:52, 5:21). As placas das equipes nascem sobre a cabeça da convocadora (0:40, 1:37, 3:28 e 3:36), e ela parece levar o nome da equipe. Os juízes com a máscara do olho (3:02 a 3:06) são o melhor desenho de personagem do episódio. |
| 3. Verdade | 7,5 | 7,5 | 7,0 | 7,5 | O que se diz confere (seção acima). O que a imagem e o som dizem, não: em 2:06 a 2:09, o plano que devia mostrar "a travessia do meio tomada pelas tropas de guarda" mostra só as pedras do vau, as mesmas que estão ali em 0:52, antes de qualquer reprovação, e que continuam lá em 2:23 a 2:32, depois que o fato destrava as rotas: a tela diz que a travessia nunca mudou. O escudo da empresa está no Portão, e a placa da marca nas nossas torres, desde 0:20, quando a marca só chega com o fato de 5:06; ali "o escudo sobe" não se vê como mudança. Em 2:40 a obra da direção vai para a mão de quem não a fez. Em 0:18 a base inteira do mapa aparece em sépia como obra do fundador, e o primeiro mapa inteiro é fato do Ato 2 (2:48). O som põe luta e dano que não houve: "tropas surgem" em 1:26 e 2:55, "dano em torre" nove vezes, "tropas abatidas" em 1:33 e 2:21. Nenhuma vitória falsa. |
| 4. Estrutura | 7,5 | 8,0 | 8,0 | 8,0 | Os atos se leem pelos cartões; o clímax 1 (1:58 a 2:26) tem aviso, golpe e consequência; a cena desenhada (3:17) fica entre atos; o gancho fecha na pergunta. O Ato 3 é uma crônica de registros: 22 cenas em 1 min 46 s (3:27 a 5:13). O clímax 2 (3:53 a 4:07) é pequeno na tela (uma fonte seca, um vulto cinza, um plano aberto parado). |
| 5. Ritmo | 8,0 | 7,5 | 8,5 | 8,0 | Nenhum trecho morto de mais de 8 s; o plano parado do Apagão (3:59 a 4:05) é de propósito; os picos não disputam a tela. Defeitos: 16 legendas duram menos de 2 s, e três menos de 1 s ("Mais equipes." em 1:10; "[a direção] cai." em 4:06; "Nenhuma aprovada." em 5:51), que piscam; os saltos de câmera de um quadro em 4:37,5, 4:43,42, 4:47,08 e 4:55,08. No som, o ritmo funciona: as quedas antes dos picos e os golpes estão no lugar. |
| 6. Preparação e pagamento | 6,5 | 6,5 | 7,5 | 7,0 | Pagam: a Voz Forte (aviso de 0:47 a 0:50, o anel cruzando o mapa em 0:50 a 0:51); o clímax 1 (aviso e queda da música de 1:57 a 2:00, o portão que fecha em 2:16, as fechaduras em 2:24); a abertura fria, que volta igual em 3:53 a 3:54; os juízes que sobem (3:02) e a pedra do 8,5 (3:06 e 3:47). Não pagam: as três reprovações não deixam tropa à vista (2:06 só pedras; 3:08 a 3:17 a travessia de cima vazia, e o respiro "a onda e a tropa" não mostra nem uma nem outra; 3:45 vazia; 4:32 a 4:36 só pedras), e por isso o "até onde o júri barrou" do clímax 3 (5:40 a 5:47) não tem o que mostrar do outro lado do rio. Em 1:16 a linha diz que os agentes viram pedra e a tela mostra só a Fonte secando, sem escuro, de lâmpadas acesas: o texto vem antes da imagem. Em 4:14 a 4:21 a consequência do Apagão ("uma por vez") está só na legenda; nenhuma fila de drones no quadro. O olho 3 vê o som preparando bem cada pico, e mal em 1:26 e 2:55 (anuncia tropa que não vem). |
| 7. Cenário com sentido | 7,5 | 7,5 | 8,5 | 8,0 | Cada um no seu lugar: o dono no Mirante (1:39, 4:49), a direção na Praça, a convocadora no Círculo, a Fonte como a máquina, o Tribunal na cova, o Portão, a Ampulheta, os marcos ao pé das torres de lá. Defeitos: os "seis cenários" da primeira versão nunca se veem na borda (0:58 a 1:06; 2:18); a mesa da estrategista vira o lugar da lista da direção (2:40); o Estafeta corre da base para a oficina (5:16 a 5:20), ao contrário do "da oficina ao Mirante"; o Balcão fica dentro da base, ao lado da Fonte, e as figuras brancas da ilustração ficam na tela em cenas de fato o episódio inteiro, sem a marca "ilustração" (0:20 a 0:47, 2:12 a 2:14, 4:54, 5:06). |
| 8. Câmera e foco | 6,5 | 6,0 | 7,0 | 6,0 | Bons planos: os rostos (0:07 a 0:11), o dono antes da Voz Forte (0:47) e da reprovação (1:58), a Ampulheta (1:39 a 1:44), o Portão fechando (2:16), as fechaduras (2:24), os juízes (3:02 a 3:06), as notas grandes (5:10 a 5:12), a direção diante do rio (5:43 a 5:46). Mas a câmera fica alta demais para a ação que a legenda nomeia: a ficha, o sino e os esquadrões (0:37 a 0:47, 1:36 a 1:42), os baús com giz (1:00 a 1:06), as pedras na margem e os alvos (1:23 a 1:33, 3:36 a 3:43), o terreno que se ergue (2:47 a 2:51), a agulha da Régua, sem número na tela (3:30 a 3:36), "drones demais" com dois drones (3:49), a fila de drones (4:14 a 4:21), o Estafeta com o rolo (4:43 a 4:51). As placas têm uns 14 px de altura (0:21 a 0:26, 0:40, 1:06, 3:28, 4:09). Os fachos dos faróis cortam o primeiro plano no meio de uma cena (0:56, 2:18, 3:50 a 3:54, que é o aviso do Apagão, 4:16 a 4:20, 5:24). O travelling do clímax 3 (5:35 a 5:40) tem branco estourado (5:35,75 e 5:38,0), um facho laranja no centro (5:37 a 5:38,3) e a câmera entrando na parede (5:38,3 a 5:38,7, quadro só de parede); o Portão com as fechaduras não se lê na passagem. Mais o quadro com texto sobreposto (3:57,0) e os saltos de 4:37,5, 4:43,42, 4:47,08 e 4:55,08. |
| 9. Voz | 8,5 | 8,5 | 7,5 | 8,5 | Frases secas, curtas, em português, na língua do gênero e na nossa, uma por legenda; nada baboso. Defeitos: sem narrador falado, a legenda ocupa 199 s dos 359 (55%), quando a bíblia dá ao narrador no máximo 40%; "Duas e quarenta: o primeiro mapa inteiro." (2:48) briga com o mapa inteiro na tela desde 0:18; "Lá dentro, a empresa à vista de todos." (5:53) soa estranha com o portão fechado no quadro. O olho 3 dá 7,5 porque o episódio não tem voz: quem só ouve não recebe nada. |
| 10. Gancho | 8,0 | 8,0 | 8,5 | 8,0 | 5:47 a 5:59: o placar numa linha, a pergunta "O portão abre?", "Continua" sozinho; a direção sozinha diante do rio (5:43 a 5:46) é a melhor imagem do episódio. Mas o que barra o portão não se vê do outro lado do rio: a barreira é dita, não mostrada. |
| 11. Privacidade | 9,5 | 9,5 | 9,5 | 9,5 | Nenhum texto de mensagem do dono na tela (comparação acima, 166 textos contra 25 mensagens). Nomes, rostos e marca só porque esta é a versão interna. Nenhum cliente, valor, prazo ou nome do jogo de referência (3:31 diz "o jogo de referência"). A prova 8 falha em arquivos da pasta local, não na tela: fica para a limpeza da pasta. |
| 12. Originalidade | 9,0 | 9,0 | 9,0 | 9,0 | O mapa de três rotas, o rio, as torres e a cova são convenções do gênero, que a direção libera; nomes de lugar e de ação são nossos (Mirante, Balcão, Carta Selada, Cota); os modelos são de licença livre. Nenhum nome, herói, item ou desenho de jogo existente reconhecido. As insígnias numeradas sobre as rotas (2:20 a 2:22) e os sons de nível e de item são interface de gênero, sem sentido nosso. |
| 13. A empresa em primeiro plano | 8,5 | 8,0 | 8,5 | 8,5 | As três linhas do espectador falam da empresa (seção acima). Mas o "como" vem quase todo da legenda: no quadro, o gênero toma o primeiro plano muitas vezes (os fachos dos faróis, as pedras das travessias no lugar das tropas, as insígnias numeradas de 2:20, os sons de dano em torre e de nível). |

## Nota de cada olho

Média dos critérios, arredondada para baixo em meio ponto. Se algum critério ficou abaixo de 9, a nota do olho é a desse critério.

| Olho | Papel | Média | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|---|---|
| 1 | roteirista de transmissão | 7,5 | 6,5 | o clímax 1 com aviso, golpe e consequência (1:58 a 2:26) | as reprovações sem tropa à vista, e o clímax 3 sem o que mostrar (2:06, 3:08 a 3:17, 4:32, 5:43) |
| 2 | diretor de câmera | 7,5 | 6,0 | a direção sozinha diante do rio (5:43 a 5:46) | a câmera alta demais para a ação nomeada, e o travelling do clímax 3 com branco estourado e parede (5:35 a 5:39) |
| 3 | engenheiro de áudio | 8,0 | 7,0 | as quedas da música antes de cada pico e os golpes em 0:50 e 2:01 | as deixas de luta e de dano em torre que o episódio proíbe (1:26, 2:55, nove vezes "dano em torre") |
| 4 | espectador de fora | 7,5 | 6,0 | a nota que a equipe se dá contra a nota do júri (3:00 a 3:12) | não via o que a legenda dizia; a moça com a placa da direção (2:40) |

## Resultado

- **Mediana:** 6,25 (a média das duas notas do meio, 6,0 e 6,5).
- **Menor voto:** 6,0.
- **Reprovado:** passa com mediana de 9,5 ou mais e nenhum olho abaixo de 9.

## As correções que mais sobem a nota

Em ordem de ganho. A nota de três olhos é a do critério 8 ou do 6; as duas primeiras correções mexem nos dois.

1. **A câmera na ação que a legenda nomeia** (critérios 8, 6, 7 e 2). Refazer o enquadramento das cenas em que a legenda diz o que o quadro não mostra: 0:37 a 0:47 (a ficha, o sino, os esquadrões saindo), 1:00 a 1:06 (os baús com o giz), 1:23 a 1:33 (as pedras na margem, os alvos), 1:36 a 1:42, 3:30 a 3:36 (a agulha e os dois números da Régua), 3:36 a 3:43 (os alvos), 3:47 a 3:50 (muitos drones de fato), 4:14 a 4:21 (a fila de drones, um flash por vez), 4:43 a 4:51 (o Estafeta com o rolo). Medida: quem age ocupa pelo menos um sexto da altura do quadro, e a placa tem pelo menos a altura do cartão de hora. O que não couber na imagem sai da legenda.
2. **As tropas da reprovação na imagem, e o som sem luta** (critérios 6, 3 e 10). Depois da reprovação do dono (2:01 a 2:23), do júri do Mapa (3:00 a 3:17 e 3:43 a 3:47, travessia de cima) e do júri das Regras (4:30 a 4:37 e 5:40 a 5:47, travessia do meio), pôr tropas que não se confundam com as pedras do vau (que estão lá desde 0:52), de pé por pelo menos 8 s, desfeitas quando o fato destrava as rotas (2:18 a 2:23), com as ondas parando diante delas em 3:12 a 3:17. Na trilha, tirar a deixa "tropas surgem" de 1:26 e 2:55, as nove de "dano em torre" (de 0:36 a 5:16), as de "tropas abatidas" (1:33 e 2:21) e as de nível e item (0:53).
3. **O travelling do clímax 3 e os defeitos de quadro** (critérios 8 e 5). Em 5:35 a 5:40, sem branco estourado (5:35,75 e 5:38,0), sem o facho laranja no centro (5:37 a 5:38,3) e sem a câmera entrar na parede (5:38,3 a 5:38,7), com o Portão e as fechaduras legíveis quando a direção passa. Corrigir o quadro com texto sobreposto em 3:57,0 e os saltos de câmera de um quadro em 4:37,5, 4:43,42, 4:47,08 e 4:55,08. Deixar os fachos dos faróis no fundo nas cenas de história (0:56, 2:18, 3:50 a 3:54, 4:16 a 4:20, 5:24).
4. **Quem é quem** (critérios 2, 3 e 13). Em 2:40 a 2:47 e 2:58 a 3:00, a estrategista fora do quadro, e a placa "escrito por [a direção]" sobre a pilha de folhas que a direção põe na mesa; a estrategista só na apresentação (0:23 a 0:26), e não em 1:39 a 1:44, 4:49 a 4:52 e 5:21; as placas das equipes presas ao esquadrão, e não sobre a cabeça da convocadora (0:40, 1:37, 3:28, 3:36); o celular na mão do dono em 0:07 a 0:09, 0:47 a 0:50 e 1:58 a 2:01.
5. **O Apagão que se vê, e a marca no tempo do fato** (critérios 1, 6 e 3). Em 0:00 a 0:03, 1:13 a 1:23 e 3:53 a 4:05, as lâmpadas apagando em onda, a cor escorrendo do nosso lado e pelo menos um esquadrão e o auditor virando pedra em plano médio, antes da linha "Os agentes viram pedra" (1:16). O escudo da empresa e as placas da marca fora do Portão e das torres até o fato de 5:06, para que o escudo subindo se veja. No prólogo (0:18 a 0:20), o mapa atrás do escritório antigo vazio, ou fora do sépia, já que o primeiro mapa inteiro é fato de 2:48.

## O que a rodada 2 acertou

- Os rostos com placa, logo acima da cabeça, e uma direção só por quadro (0:07 a 0:11).
- O Portão visto do Balcão (2:33) e a volta ao Balcão quando a vitrine vai ao ar (1:53).
- Uma frase por legenda, sem fala acima de 2,5 palavras por segundo; as linhas que explicam a 3 palavras por segundo, no limite da bíblia.
- O respiro de 2:51 a 2:54, sem voz.
- O dono no Mirante desde o quadro do corte do clímax 1 (1:58).
- Restam saltos de um quadro depois de quatro cortes do Ato 3 (4:37,5; 4:43,42; 4:47,08; 4:55,08) e o texto sobreposto em 3:57,0: a conferência quadro a quadro pegou os quadros de corte, e esses defeitos estão um quadro depois.

## Para o dono conferir (prova humana)

| Item | O que falta ouvir ou ver | A prova de máquina que ficou no lugar |
|---|---|---|
| As deixas de luta e de dano em torre | se se ouvem como golpe, dano ou morte em 0:36, 1:26, 1:33, 2:21, 2:55, 3:32 a 3:47, 4:37 a 4:48 e 5:16 | a lista de deixas da própria trilha, na pasta de apoio |
| Os saltos de um quadro | se, em velocidade normal, se percebem em 3:57,0, 4:43,42 e 4:55,08 | os quadros exatos, ampliados, em `fotos/arena/episodio1/juri-r1/` |
| O narrador só em legenda | se o episódio fica sem voz, ou se o Cronista ganha uma | a medida: 55% do tempo com legenda na tela |

## Depois do conserto

O que a equipe do episódio fez em cada uma das cinco correções, sem mudar uma palavra do roteiro. Quem aprova é o júri: esta seção só conta o que mudou, o que ficou de fora e onde está a prova.

As provas são fotos soltas de cada cena, com a medida de cada quadro: onde a câmera olha, a altura em pixels de quem age e onde cai cada placa. Estão na pasta de apoio, em `fotos/arena/episodio1/conserto-juri-r1/` (rodadas de fotos p2 a p9). O vídeo foi regravado inteiro, do zero: 4.308 quadros, 5:59. O vídeo, a cópia leve (24,2 MB) e as folhas de contato estão em `fotos/arena/episodio1/`; os quadros de antes ficaram em `video/quadros-r2-juri-antes/`.

### 1. A câmera na ação que a legenda nomeia: feito, com duas ressalvas de medida

- **0:37 a 0:47.**
  - O sino de perto, com a convocadora, a ficha na mão dela (na altura da mão, e não na frente do rosto) e a direção ao lado, e não na frente.
  - De cima, os esquadrões surgindo no Círculo, com a placa presa a eles; depois, os esquadrões saindo pela estrada.
  - Em 0:44,75 a 0:47, quando a legenda diz que ela toca o sino, o quadro volta ao sino, que ela bate para a sexta e a sétima equipe.
- **1:00 a 1:06.**
  - Os seis cenários ficam no quadro enquanto a legenda os nomeia, com os esquadrões passando diante deles.
  - A giz nas tampas dos baús escreve "mundos", "estação" e "vitrine" em letra grande, que gira com o baú para se ler de onde a câmera olha.
  - Cada baú pousa aos pés da direção, numa vaga só dele. Antes, a equipe passava da volta à saída no mesmo quadro: os baús ficavam um sobre o outro no fim do caminho e as palavras se misturavam.
- **1:23 a 1:33.** O auditor no assento, em plano médio (265 px). As pedras dos achados na margem do tribunal: uma some a cada alvo que acende. Os nove alvos acendem um por um.
- **1:36 a 1:42.** O sino e as quinze equipes saindo, com a placa presa aos esquadrões.
- **3:30 a 3:36.** A Régua de perto: a agulha e os dois números ("nosso 0,203", "referência 0,235", "14% abaixo").
- **3:36 a 3:43.** Os 51 alvos acendendo em fila no Campo de Provas, de perto.
- **3:47 a 3:50.** Um enxame de doze drones juntos sobre a oficina.
- **4:14 a 4:21.** A fila de seis drones no ar, de perto: um desce de cada vez e acende o flash.
- **4:43 a 4:51.**
  - O Estafeta aparece de perto (320 a 440 px), com o rolo lacrado na mão, agora 1,7 vez maior.
  - A câmera, mais alta, passa por cima das moitas da beira da estrada.
  - O plano começa na oficina de onde a entrega sai no vídeo corrido. Antes, a câmera ia até o Estafeta atravessando a mata e o quadro de 4:43,9 era só folha.
- **As placas** têm 27 px de letra; o cartão de hora tem 26.
- **A medida de um sexto do quadro (120 px a 720p), nas fotos soltas.**
  - Passam de 120 px: a convocadora (240 a 450 px), o auditor (265 px), o Estafeta (320 a 440 px) e os esquadrões quando trabalham e voltam (120 a 310 px).
  - **Ressalva 1.** Os esquadrões ficam abaixo de 120 px em quatro momentos. Medem de 100 a 115 px no instante em que surgem no Círculo (0:43 a 0:47, 3:28 e 3:36). Medem de 80 a 100 px nos dois planos de cima do Chamado, abertos para caber o Círculo e a fila das quinze equipes (0:40 a 0:43 e 1:37 a 1:42); ali, a convocadora que bate o sino está no mesmo quadro. A guarda da reprovação mede de 115 a 155 px nos planos do vau e 94 px no plano largo de 3:12 a 3:17, que mostra a guarda e as nossas ondas paradas diante dela.
  - **Ressalva 2.** Cada drone mede de 45 a 60 px de altura, porque é chato e largo. O que passa de um sexto do quadro é o enxame e a fila, e não um drone só.
- **Nenhuma palavra saiu da legenda.** Tudo o que ela nomeia foi posto na imagem.

### 2. As tropas da reprovação na imagem, e o som sem luta: feito

- **A guarda.**
  - A tropa da reprovação nasce de pé, subindo do chão, na travessia: do lado deles, logo depois da água.
  - São esqueletos rosados, 1,25 vez maiores, com disco roxo aos pés e um estandarte roxo em losango, alto, que nenhuma pedra do vau tem.
  - Ficam parados, em pose de espera, sem luta e sem faísca.
  - Quando o fato destrava a rota, afundam e viram areia em 1,8 s.
- **Onde e quando.**
  - Travessia do meio, de 2:01 a 2:23: de pé até 2:21, desfeita de 2:21 a 2:23.
  - Travessia de cima, de 3:00 a 3:17 e de 3:43 a 3:47.
  - Travessia do meio, de 4:30 a 4:37 e de 5:40 a 5:47.
  - Os planos do vau ficaram mais altos, sem árvore na frente e centrados na guarda.
- **As nossas ondas** param do nosso lado da água, uma atrás da outra, diante da guarda (3:12 a 3:17).
- **A trilha** (`public/arena/som/episodio.js`). No episódio não tocam mais "dano em torre", "tropas abatidas", nível e item. "Tropas surgem" também não toca nas falhas que a tela não mostra (a lista `semTropa` do roteiro).
  - Na lista de deixas da trilha nova não há "dano em torre" (eram 9), nem "tropas abatidas" (eram 4), nem nível e item (eram 6).
  - "Tropas surgem" saiu de 1:26 e de 2:55. Ficou só em 2:01, 3:03, 3:43 e 4:30, quando a guarda sobe na tela.
  - A masterização ficou em −16,0 LUFS, com pico de −1,5 dBFS.

### 3. O travelling do clímax 3 e os defeitos de quadro: feito, com uma ressalva

- **5:31 a 5:40.**
  - A câmera vai presa na direção do primeiro ao último quadro. Começa com o Portão e as fechaduras no quadro, ao lado do sino, e a deixa sair dele.
  - A grua sobe, de 40 a 66 graus, enquanto ela passa entre a base e o Quadro.
  - Nos quadros conferidos não há branco estourado, nem facho laranja, nem câmera dentro de parede.
  - Ressalva: de 5:37,0 a 5:37,7, o estandarte negro da Mesa passa na frente dela por meio segundo.
- **3:57,0.** A placa "caiu às 12h38" fica sob a direção de pedra, no meio do plano e longe do cartão de hora, já no quadro do corte.
- **Os saltos de um quadro.**
  - Em 4:37,5, quando a equipe passa de "trabalha" a "volta", a câmera vai ao lugar novo em 0,8 s, e não num quadro.
  - Em 4:43,42, o plano começa na oficina e vai ao Estafeta em 0,8 s.
  - Em 4:47,08, a câmera é a mesma do quadro do corte.
  - Em 4:55, o dono já está no Mirante no quadro do corte, e a câmera é a mesma em 4:55,0 e em 4:55,08.
- **O Estafeta nos cortes.** O corte tira do caminho o Estafeta que já entregou e está voltando.
  - Em 5:16, a corrida nova sai da oficina no primeiro quadro do plano. Antes, o plano mostrava a volta velha e pulava para a oficina três segundos depois.
  - O Estafeta que ainda sobe com a versão segue através do corte de 4:48.
- **A página aberta num corte** monta a partida como no meio do vídeo. Por isso, o começo de cada trecho gravado é igual ao do vídeo corrido.
- **Os fachos dos faróis.**
  - No episódio eles são curtos (13 m, e não 40) e só aparecem quando o farol fica a 30 m ou mais do ponto que o plano olha. Assim ficam ao fundo.
  - O arco do envio e a luz que voa até o farol não aparecem.
  - Conferido em 0:56, 2:18, 3:51, 4:15 a 4:17 e 5:24.

### 4. Quem é quem: feito

- **2:40 a 2:47 e 2:58 a 3:00.** A direção põe as folhas na Mesa de Mapas, uma a uma, e a placa "escrito por [a direção]" fica sobre a pilha. A estrategista fica fora do quadro.
- **A estrategista** só aparece na apresentação dela (0:20 a 0:27).
- **As placas das equipes** ficam presas ao esquadrão, e não sobre a cabeça da convocadora: 0:40, 1:06, 1:37, 3:28, 3:36 e 4:09.
- **O celular** fica na mão do dono em 0:07 a 0:09, 0:47 a 0:50 e 1:58 a 2:01. Antes ele nunca aparecia: o carregador tirava o ponto do nome do osso da mão, e o celular não era preso a ela.

### 5. O Apagão que se vê, e a marca no tempo do fato: feito

- **0:00 a 0:03, 1:13 a 1:23 e 3:53 a 4:05.**
  - A Fonte seca, as lâmpadas apagam em onda e a cor escorre do nosso lado. Só o dono e a convocadora ficam em cor.
  - Os drones caem de pedra.
  - Em plano médio, um esquadrão vira estátua, fica de pé uns 3,6 s e vira areia. Em 1:15 o auditor também vira pedra, e em 3:56 a direção.
  - A linha "Os agentes viram pedra" só vem depois (1:16).
- **A marca.** O escudo da empresa e as placas da marca ficam fora do Portão e das torres até 5:06. Em 5:06, num plano de perto, o escudo sobe na folha fechada do Portão.
- **O prólogo (0:15 a 0:20).** O sépia fica só em volta do escritório antigo; o mapa em volta guarda as cores.

### O que ficou de fora, e o que falta conferir

- **As ressalvas acima:**
  - os esquadrões no instante em que surgem e nos dois planos de cima do Chamado, e a guarda no plano largo de 3:12;
  - os drones, um a um;
  - o meio segundo do estandarte em 5:37;
  - um quarto de segundo em 4:45,7, quando o Quadro da Mesa tapa o Estafeta antes do corte.
- **Fora da lista do júri, e não mexido.** A placa "drone: uma foto da tela" de 0:56 fica sobre a plataforma sem drone no quadro. É o mesmo tipo de falha do item 1.
- **Para o dono conferir.** A máquina conferiu a lista de deixas da trilha e quadros soltos de cada cena. Ouvir a trilha e ver os cortes em velocidade normal ficam com o dono, como na tabela acima.
