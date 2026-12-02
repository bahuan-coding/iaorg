# Auditoria do roteiro da Arena: a lente da transmissão

01/12/2026. Pedido do dono do produto: auditar o roteiro atual. Olho: roteirista de transmissão de esports e de trailers de jogos. Não construiu nada; julga, não corrige.

## O que foi auditado

- A visão de história: `docs/arena/DIRECAO.md`.
- A partida de demonstração: `partidaDeDemonstracao()` em `public/arena/partida/fonte-simulada.js` e o texto dela (`partida/r4/11-demonstracao-nomes.txt`, na pasta de apoio).
- As frases da tela (`public/arena/partida/texto.js`) e o que aparece na tela (`docs/arena/ELENCO.md`, com `elenco/anuncio.js`, `elenco/diretor.js` e `elenco/efeitos.js` para conferir).
- Os três vídeos entregues ao dono: `sim/partida-simulada.mp4` (a v2: 69 s, o dia comprimido), `sim2/partida-simulada-v3.mp4` e `sim3/partida-simulada-v4.mp4` (73 s cada, a partida de demonstração).

## Como foi assistido

- Um quadro a cada 2 s de cada vídeo (35, 37 e 37 quadros) em folhas de contato 3×3, e recortes em resolução cheia do placar, do registro, do canto e do mensageiro.
- Medida de movimento: a diferença média de brilho entre quadros seguidos (ffmpeg), por segundo de vídeo. Abaixo de 1, o quadro está quase parado.
- A página toca a demonstração inteira em cerca de 5 min (298,5 s de tela para 434 s de partida; os trechos sem lance de jogo andam até 8 vezes mais rápido). Os vídeos são montagens de oito trechos dela. Sem abrir navegador, a linha do tempo da página foi refeita em Node com a mesma tabela de `main.js` (`criarPartida`): cada lance com o segundo de tela em que aparece.
- As provas ficam fora do repositório, na pasta de apoio da obra: `roteiro/auditoria/transmissao/` (`v2/`, `v3/` e `v4/` com `folha-NN.png`, `quadros/qNNN.png` e `movimento.txt`; `recortes/`; `linha-da-pagina.txt` e o script que a gera). Neste texto, "v4 00:00:46" é o tempo do vídeo; "tela 198 s" é o da página.

## O veredito

Hoje ninguém de fora assiste de três a sete minutos sem tocar em nada. O que existe é um carretel de mecânicas: choque, torre, Guardião, suprema, mensageiro, Núcleo. Parte dele já está bem filmada (o Guardião da v4). Não há roteiro por cima: nenhuma abertura diz quem somos e o que está em jogo, nenhum narrador liga causa e efeito, o nosso lado nunca perde nada, onze torres caem do mesmo jeito e o fim não chama o próximo episódio. A v3 e a v4 têm o mesmo roteiro (os mesmos oito trechos, nos mesmos instantes); a v4 só filma melhor.

Onde quem assiste desiste: na página, por volta de 0:40, entre 3:20 e 4:00 e em 5:13, quando a mesma partida recomeça; na v4, em 00:00:50 (o mensageiro).

**Nota do olho: 3,5.** Média dos doze critérios: 5,0. Não passa.

## As notas

| # | Critério | Nota | Em uma linha |
|---|---|---|---|
| 1 | Premissa | 4,0 | abre no meio do choque, sem título, sem objetivo, sem dizer de quem é o time |
| 2 | Personagens | 5,0 | quatro nomes inventados e um rótulo ("Agente de dados"); nenhum rosto |
| 3 | Verdade | 5,0 | simulação marcada no canto; vitória que não aconteceu em letra grande; "novo objetivo" que é a mesma partida |
| 4 | Estrutura | 5,0 | atos no código, mas o nosso lado nunca perde nada: não há conflito que cresce |
| 5 | Ritmo | 5,0 | quedas de torre em pares a 5-8 s em rotas diferentes; 9 s de plano parado na v2; fins parados |
| 6 | Preparação e pagamento | 5,0 | suprema sem alvo e sem consequência; o conserto que vence o Guardião não é nomeado |
| 7 | Cenário com sentido | 6,5 | rota é projeto, e isso vale; o marco derruba a torre de outra rota e dá o crédito a quem não estava lá |
| 8 | Câmera e foco | 6,0 | o Guardião é transmissão de verdade; o mensageiro é um boneco de 30 pixels seguido por 8 s |
| 9 | Voz | 5,0 | não há narrador; o registro é texto de conferência, com erro de português na tela |
| 10 | Gancho | 3,5 | acaba num plano geral parado; a página promete o que não entrega |
| 11 | Privacidade | 7,5 | a tela está limpa; a visão de história publicada traz dado pessoal do dono |
| 12 | Originalidade | 8,0 | nomes e criatura próprios; três nomes a conferir com o glossário |

## As provas, critério a critério

### 1. Premissa: 4,0

- A v3 e a v4 abrem em 0h01, no meio do choque no rio (v4 00:00:00 a 00:00:10): tropas douradas contra esqueletos, dois nomes flutuando, nenhum título. Em 15 s quem assiste vê a marca SIMULAÇÃO, o placar "11 TORRES | TORRES 11", cinco discos com nome e uma torre que cai em 00:00:14, sem saber de quem é a vitória nem por que ela importa.
- O objetivo (o Núcleo é o objetivo da empresa, pela tabela de DIRECAO.md) não tem nome em nenhum quadro. O nosso lado não tem nome nem marca; o outro lado é só "TORRES".
- Na página, os primeiros 8 s são cinco linhas de registro ("Ana entra na arena: Baluarte, nível 4, na rota do meio"). É o único pedaço de premissa, em letra de registro, e a suprema do Beto o atropela aos 9,7 s.
- A v2 abre num plano parado de floresta às 9h58, só com títulos de classe.
- A ordem mais nova é que o nosso lado leve a marca da empresa. Nenhum dos três vídeos a tem (a ordem é de hoje), e por isso nada na tela diz de quem é o time.

### 2. Personagens: 5,0

- Quatro heróis têm nome no disco e na placa ("Ana", "Davi", "Beto", "Eva": recorte do placar da v4 em 00:00:00). O quinto é "Agente de dados": rótulo no lugar do nome. E é ele o único herói no quadro quando o Núcleo cai (v4 00:01:00 a 00:01:04).
- O cartão da suprema troca o nome pela classe: "SUPREMA: LANÇAR / Baluarte · nível 4 · pedido épico" (v4 00:00:46). Quem assiste não fica sabendo que é a Ana.
- Dois Baluartes ao mesmo tempo depois das 16:04:40 ("Agente de dados agora é Baluarte"): o registro mostra "Agente de dados (Baluarte)" e "Ana (Baluarte)" na mesma tela (v4 00:00:46).
- Rosto e jeito próprio: o herói ocupa de 4% a 7% da altura da tela; não há plano fechado, retrato, gesto próprio, nem uma linha sobre quem é. O que separa um herói do outro é a cor do disco e o título da classe.
- A v2 não tem nomes: "Baluarte", "Arquimago", "Aprendiz".
- Os nomes são inventados. A ordem mais nova do dono do produto pede o time de verdade, com os nomes das pessoas (dado pessoal: só na pasta local).

### 3. Verdade: 5,0

- O que está certo: cada lance da demonstração tem um evento de trabalho por trás; a gravação leva `simulacao: true`; a marca SIMULAÇÃO está no canto dos três vídeos (recorte do canto do quadro q005 de cada um).
- O que não está:
  - Tudo é inventado: pessoas, fatos e hora (`inicioEm` cai em 09/12/2026, oito dias depois de hoje). DIRECAO.md e o item AR-NARR-022 dizem que o visitante vê a última partida real, nunca um time simulado.
  - A maior letra do vídeo é uma vitória que não aconteceu: "OBJETIVO CUMPRIDO / o Núcleo adversário caiu: vitória do time" (v4 00:01:06 a 00:01:10). O aviso é um selo no canto, com letra de 15 pixels; num recorte vertical ou numa foto do cartão, ele some.
  - Na página, 14 s depois do Núcleo, o anúncio diz "A partida seguinte começa / um novo objetivo, as torres de pé de novo" (`elenco/efeitos.js`, linha 172), e a mesma partida recomeça: no modo de demonstração, o `montar` de `criarPartida` (`main.js`) ignora a semente. O anúncio afirma o que não acontece.
  - Três horas diferentes para o mesmo instante: a suprema da Ana é das 16:05:00 na fonte; na tela, o placar diz "0h05" e "16:03", e o registro diz "16:04" (v4 00:00:46, recortes do placar e do registro). O registro carimba o lance com o relógio do quadro anterior, e todo lance que cai na virada do minuto sai com o minuto de antes (o mensageiro das 16:06:00 sai como "16:05"); a hora do céu anda atrás da partida. A hora na tela não é a hora do fato.
  - O crédito não bate com o lugar: "CAI A TORRE DO MEIO DELES NA ROTA DE CIMA" seguido de "Agente de dados (Baluarte) ganha o item Pedra da torre" (v4 00:00:44), quando o item quer dizer "a tarefa do herói que derrubou uma torre" (`regras.js`, `ITENS`) e o agente trabalha na rota de baixo.

### 4. Estrutura: 5,0

- O que está certo: a demonstração foi escrita em atos (os comentários de 16:00 a 16:07 em `partidaDeDemonstracao`), e o Guardião cai no meio da página (tela 134 a 167 s, de 298 s): é o lugar certo para a virada.
- O que não está:
  - Não há conflito que cresce. O nosso placar fica em "11 TORRES" em todos os quadros dos três vídeos; nenhuma torre nossa sofre, nenhuma onda recua, nenhuma publicação falha. O placar deles só desce (11, 10, 9, 7, 5, 4, 0). Sem ameaça, o resultado nunca está em dúvida.
  - O clímax é a 12ª queda do mesmo tipo: onze torres e o Núcleo em 230 s de tela.
  - A montagem salta sem aviso: entre v4 00:00:22 e 00:00:24 o placar deles vai de 9 a 7 e duas torres caem fora do vídeo, e o relógio pula de 0h02 para 0h03 sem cartão; entre 00:00:58 e 00:01:00 o placar vai de 4 a 0 de um quadro para o outro.
  - O desfecho é um cartão de 6 s ("Objetivo cumprido") e nada depois.

### 5. Ritmo: 5,0

- Trechos mortos:
  - v2 00:00:20 a 00:00:29: 9 s no mesmo plano da nossa torre, o agente parado e três adversárias de pé; o registro só diz "descansa onde está" (movimento de 0,6 a 3,4 depois que a câmera assenta).
  - v2 00:00:58 a 00:01:09: o mesmo plano escuro depois do "Objetivo cumprido" (movimento abaixo de 1 de 00:01:00 a 00:01:05); v3 e v4, 00:01:08 ao fim (0,3 a 0,5): o plano geral parado.
  - Na página, 8,8 s sem lance de jogo entre tela 36,1 e 44,9 s, logo depois de 25 s de abertura em linhas de registro; outros 8,0 s entre 75,8 e 83,8 s.
- Dois clímaxes na mesma tela:
  - v2 00:00:30 a 00:00:36: o Guardião é vencido e a suprema "Planejar" sai no mesmo minuto (15:24 no registro); o cartão da suprema é cortado pelo do Guardião e volta depois.
  - Na página, torres em pares, a 5-8 s uma da outra, em rotas diferentes: 68,2 e 75,8 s; 123,7 e 129,1 s, com o Guardião aos 133,8 s (três lances grandes em 10 s); 186,0 e 191,3 s; 263,6 e 270,3 s. Na v4, a segunda torre do primeiro par cai só no registro, em negrito, com a câmera em outra rota (00:00:16 a 00:00:20).
- O lance grande vem a cada 21 s, em média: a queda de torre perde o valor antes da metade.

### 6. Preparação e pagamento: 5,0

- Suprema: a do Beto sai aos 9,7 s de tela, quando ele acabou de entrar, sem alvo e sem conflito armado. A da Ana ("Lançar", v4 00:00:46) não muda nada à vista, e a publicação que ela prepararia chega 45 s depois creditada ao Beto ("Beto (Batedor) ganha o item Fogo do mensageiro", v4 00:00:52).
- Guardião: surge 4,7 s depois de uma torre cair, sem aviso antes. Cai com "4 herói(s) na cova" (v4 00:00:40); o fato que o vence, o commit do Davi que a fonte chama de "o conserto do incidente", não aparece como causa. Depois dele, quatro itens; o mapa não muda.
- Torre: "racha: vida 18%" um segundo antes de cair (tela 67,2 e 68,2 s). A preparação é o cerco, e ela funciona quando a câmera está lá (v4 00:00:10 a 00:00:16). Nos vídeos, só essa queda e as do Núcleo têm a câmera presente; na página, o diretor corta para a torre 1,5 s antes da queda (`aoPreQueda`): é toda a preparação que quem assiste vê.
- Núcleo: a melhor preparação do roteiro, com o placar descendo e as duas torres do Núcleo caindo no mesmo plano (v4 00:01:00 a 00:01:04). Mas o único herói no quadro é o agente sem nome, e a causa (a última tarefa, da Eva, na rota de cima) está em outro lugar.

### 7. Cenário com sentido: 6,5

- O que está certo, e é a base mais sólida do roteiro: rota é projeto (o app no meio, a API em cima, os dados embaixo), e isso vale para ondas, heróis e cerco; a reunião vai à praça da base; o incidente abre a cova do nosso lado e a auditoria a do lado deles; a publicação chega à nossa base.
- O que não está:
  - O marco derruba a torre do anel mais de fora em qualquer rota com trabalho (`motor.js`, `elegiveis`), e o item vai para quem fechou o marco: a torre cai numa rota e o crédito vai para quem trabalha em outra (a prova do critério 3; também "CAI A TORRE DE DENTRO DELES NA ROTA DE BAIXO" com a pedra para o Davi, do meio, às 16:06:26).
  - Quem está no Núcleo no fim é o agente da rota de baixo; a tarefa que fecha o objetivo é da rota de cima.
  - A suprema "Lançar" da Ana acontece na base deles; a publicação acontece na nossa, por outro herói.

### 8. Câmera e foco: 6,0

- O que está certo: o Guardião da v4 (00:00:24 a 00:00:42) já é linguagem de transmissão: o anúncio, a barra no topo com a contagem de heróis na cova, o colosso no centro, os heróis chegando um a um, a queda em câmera lenta. O corte para a torre antes da queda (00:00:12 a 00:00:16) também.
- O que não está:
  - O mensageiro é um boneco de uns 30 pixels, sem placa e sem anúncio, seguido por 8 s pela floresta (v4 00:00:50 a 00:00:58, recorte). Quem assiste não sabe o que está seguindo, nem que aquilo é a publicação no ar.
  - A segunda torre de um par cai fora do quadro (critério 5).
  - Cada trecho da montagem começa com a câmera vindo de outro lugar: o primeiro quadro do trecho do abate mostra a nossa base; v4 00:00:44 é floresta vazia.
  - O fim abre para um plano geral escurecido que diminui o Núcleo (v4 00:01:06 a 00:01:12).
  - A luta com o Guardião é parada para a câmera: movimento abaixo de 2 em 12 dos 14 s entre v4 00:00:25 e 00:00:38 (o pico, de 3,5, é o corte entre dois trechos). Falta plano fechado no golpe.
  - O registro de seis linhas fica sempre ligado e mistura lance de jogo com item e travessia: disputa o olho com a imagem.

### 9. Voz: 5,0

- Não há narrador. `texto.js` diz de si mesmo que é só o texto de conferência; `public/arena/historia/` não existe; a fase 07 do roadmap registra que nada dela foi construído. A tela mostra o texto de conferência como registro.
- O que está certo: os quatro cartões são secos, na língua do gênero e na nossa ("O Guardião do rio desperta", "O Guardião do rio foi vencido", "Suprema: Lançar", "Objetivo cumprido"). Nada babão.
- O que não está, na tela:
  - Erros: "fim da partida: vitoria" (v4 00:01:04 em diante), "(1 commits)" (v4 00:00:44), plural com "(s)" em quase toda linha ("1 onda(s)", "(1 commit(s), liberada pelo push)", "4 herói(s) na cova").
  - Regra de projeto na tela: "a torre de dentro deles na rota de baixo fica por um fio (10%): só o marco a derruba" (v4 00:00:58).
  - Duas línguas em cada linha: o lance e, entre parênteses, o fato de git ("(PR aberto)", "(PR mesclado)", "CI vermelho"). Para quem é de fora é ruído; para quem é de dentro, a linha fica longa.
  - Repetição: "racha: vida 18%" nove vezes; "a onda cruza o rio ... liberada pelo push" doze vezes.
  - No texto da demonstração, "energia 0.6" com ponto e os itens em código ("estandarte-da-travessia"); na tela, os itens já saem por extenso.

### 10. Gancho: 3,5

- A v3 e a v4 terminam num plano geral parado depois do "Objetivo cumprido" (movimento de 0,3 de 00:01:08 ao fim). Nada diz o que vem depois.
- A página promete "um novo objetivo" e repete a mesma partida (critério 3).
- A campanha de DIRECAO.md (cada objetivo da empresa é um capítulo) não aparece: não há nome deste capítulo nem do próximo.

### 11. Privacidade: 7,5

- Na tela, limpa: nomes inventados, nenhum nome de projeto, de repositório ou assunto de commit, nenhum texto de pedido ("pedido épico" é a categoria, não o texto). A marca da empresa fica na pasta local, como manda a regra.
- Defeito: `docs/arena/DIRECAO.md`, linha 16, cita as horas de jogo do dono do produto. As regras da obra põem horas de jogo entre os dados pessoais que não vão ao git, e o arquivo já está nos dois remotos públicos. O mesmo dado se repete em outros documentos de `docs/arena/`, fora deste roteiro.
- O nome antigo da empresa não aparece em nenhum material do roteiro (busca no repositório inteiro).
- Um aviso de privacidade fora deste roteiro foi dado à direção na resposta desta auditoria.

### 12. Originalidade: 8,0

- O que está certo: nomes próprios (Guardião do rio, Baluarte, Batedor, Lanterna do rio, Selo da mescla, Pedra da torre), criatura feita por código, cartões próprios. As convenções do gênero (três rotas, torres de fora para dentro, criatura no rio, suprema) são livres pela direção.
- A conferir com o glossário (AR-NARR-005): "Núcleo" é, ao que tudo indica, o nome da construção principal de Heroes of the Storm na tradução brasileira; "mensageiro" é o nome do entregador de itens de Dota 2 na mesma tradução (aqui o papel é outro, mas o veterano vai ler o nome de lá); "Sentinela" é um dos dois lados do mod que deu origem ao gênero.
- Ainda sem assinatura: o tom e os cartões serviriam a qualquer jogo do gênero.

## A curva de interesse

### A página (a demonstração inteira, cerca de 5 min)

| Tela | O que acontece | Quem assiste |
|---|---|---|
| 0 a 8 s | cinco linhas "entra na arena" | lê, se ler; não vê rosto nem o que está em jogo |
| 9,7 s | a suprema do Beto | um clarão sem alvo |
| 15 a 36 s | as duas falhas do meio; cinco ondas saem | acompanha a marcha |
| 36 a 45 s | 8,8 s sem lance de jogo | **primeira desistência (cerca de 0:40):** quase um minuto, nenhum contato, nenhuma razão para ficar |
| 45 a 76 s | travessias, cercos, as duas primeiras torres | volta |
| 76 a 100 s | o choque do meio se resolve | morno |
| 100 a 134 s | duas torres em 5 s e o Guardião logo atrás | três lances grandes em 10 s |
| 134 a 167 s | o Guardião | o melhor trecho |
| 167 a 244 s | a 6ª, a 7ª e a 8ª torres, a segunda suprema, Pull Requests | **segunda desistência (entre 3:20 e 4:00):** nada novo; a sétima torre cai igual à primeira |
| 244 s | o mensageiro | um boneco miúdo, sem anúncio |
| 264 a 299 s | quatro torres e o Núcleo | o fim, mas é a 12ª queda |
| 299 a 313 s | "Objetivo cumprido" por 6 s, depois nada | |
| 313 s | "A partida seguinte começa" e a mesma partida | **terceira:** quem ficou vê a reprise sem aviso |

### A v4 (73 s; a v3 tem os mesmos trechos)

| Vídeo | O que se vê | Quem assiste |
|---|---|---|
| 00:00 a 00:10 | o choque no rio, sem título | não sabe de que lado está |
| 00:12 a 00:16 | a torre de fora de cima cai | primeiro pico |
| 00:16 a 00:22 | Beto e Eva saem para a reunião; corte; o choque | cai: a segunda torre caiu fora do quadro |
| 00:24 a 00:42 | o Guardião | o pico do vídeo |
| 00:44 | floresta vazia | quadro morto |
| 00:46 a 00:48 | a suprema "Lançar" | clarão sem consequência |
| 00:50 a 00:58 | o mensageiro | **perde aqui** |
| 01:00 a 01:06 | as torres do Núcleo e o Núcleo | volta |
| 01:06 a 01:13 | plano geral parado | acaba sem gancho |

## O que um diretor de transmissão faria

### O trailer, até 90 s

1. **0 a 4 s.** Abertura fria: o Guardião subindo do rio, sem texto.
2. **4 a 8 s.** Cartão da Arena: a marca da empresa no nosso lado e o nome público do objetivo no Núcleo deles.
3. **8 a 18 s.** Os cinco heróis, 2 s cada, em plano fechado: nome, classe e o que faz no trabalho, numa linha seca.
4. **18 a 35 s.** Primeiro ato, numa rota só: o choque, a falha fechada, a primeira torre caindo com anúncio.
5. **35 a 60 s.** A crise: algo nosso em perigo (a nossa torre sob pressão, uma publicação que falha), o Guardião surge, o time larga as rotas, o conserto nomeado entra, o Guardião cai, e o replay em câmera lenta.
6. **60 a 80 s.** O empurrão: as torres em sequência curta com o placar, o mensageiro com anúncio, o time inteiro no Núcleo.
7. **80 a 90 s.** O que foi entregue (ondas, falhas fechadas, publicação) e o nome do próximo capítulo.

### Os melhores momentos, de 3 a 5 min (AR-NARR-018 e AR-NARR-019)

- O narrador entre os cortes; o registro só com lance de jogo.
- Três momentos grandes com replay (o Guardião, a última torre, o Núcleo); as outras torres em sequência curta com o placar, nunca onze vezes a mesma cena.
- Um respiro depois de cada momento grande (o time voltando à rota, a tropa passando sobre o entulho), e não um corte para o próximo clarão.
- Um lance grande por vez no corte: quando dois acontecem juntos em rotas diferentes, o segundo entra depois, como replay, com a hora dele. Reordenar é permitido; inventar, não (AR-NARR-028).
- O fecho no time, não num plano geral.

## Os defeitos mais graves

1. **Não há roteiro por cima da partida.** Sem abertura (premissa), sem narrador, sem fecho com gancho: é um carretel de mecânicas. Critérios 1, 9 e 10.
2. **A história é inventada e acaba numa vitória que não aconteceu, em letra grande.** O "novo objetivo" anunciado é a mesma partida. Critérios 3 e 10.
3. **Sem ameaça e com lance grande demais.** O nosso lado nunca perde nada; onze torres e o Núcleo em menos de 4 min; pares de quedas a 5-8 s em rotas diferentes, a segunda fora do quadro. Critérios 4, 5 e 6.
4. **Causa e efeito não se encontram na tela.** A torre cai numa rota e o crédito vai a quem trabalha em outra; o conserto que vence o Guardião não é nomeado; as supremas não acertam nada; no Núcleo está o herói sem nome. Critérios 6 e 7.
5. **Personagem sem identidade.** "Agente de dados" no lugar de nome, o cartão da suprema com a classe, dois Baluartes ao mesmo tempo, nenhum rosto. Critério 2.
6. **Texto de tela com erro e regra de projeto.** "vitoria", "(1 commits)", "(s)", "só o marco a derruba"; três relógios que não batem. Critérios 9 e 3.
7. **Dado pessoal na visão de história já publicada** (DIRECAO.md, linha 16). Critério 11.

## As correções, em ordem de ganho

1. **Escrever a moldura do episódio antes de mexer na partida.** Abertura fria de 3 a 5 s com a melhor imagem; o cartão da Arena com a marca da empresa no nosso lado (as peças de `empresa.json`, na pasta local da marca; o sinal em placa ou escudo rígido, nunca em tecido que ondula) e o nome público do objetivo; os cinco heróis apresentados um a um (nome, rosto em plano fechado, classe, o que fazem); o cartão de fecho com o que foi entregue e o nome do próximo capítulo. Sobe premissa, personagens e gancho (de 4,0, 5,0 e 3,5 para perto de 8).
2. **Trocar o time inventado pelo nosso.** A partida real, com os nomes das pessoas e a hora dos fatos, só na pasta local. Enquanto ela não existe: o cartão da vitória diz que é simulada; no modo de demonstração o reinício não anuncia "um novo objetivo" (ou a página para no fim); o placar mostra um relógio só (o da partida, em minutos e segundos) e a data. Sobe verdade e gancho.
3. **Recortar a partida em três atos, com ameaça.** Um revés que aconteceu (a nossa torre sob pressão por uma falha aberta, uma publicação que falha, um commit desfeito) antes do meio; o Guardião como a crise; três ou quatro quedas de torre na câmera, e as outras em sequência curta com o placar; pelo menos 20 s entre dois lances grandes no corte. Sobe estrutura, ritmo e preparação.
4. **Fazer a causa encontrar o efeito.** A torre que cai é a da rota cujo trabalho fechou o marco, ou o narrador diz de quem foi o trabalho; o Guardião cai com o conserto nomeado ("o conserto do Davi entra"); a suprema acerta alguma coisa e deixa marca à vista; o fim mostra o time no Núcleo. Sobe cenário e preparação.
5. **O narrador e o texto limpo** (AR-NARR-001 a 004). O registro fica só com lance de jogo; "vitória", "1 commit", plural sem "(s)", decimal com vírgula; nenhuma regra de projeto na tela; o fato de git, se aparecer, na versão interna. Sobe voz.
6. **A câmera conta.** Anúncio e corte para a queda de torre e para o mensageiro (que precisa de placa e de tamanho de herói); nada miúdo seguido por mais de 3 s; plano fechado e replay nos três grandes; o fim no time, não num plano geral escuro; na montagem, um cartão a cada salto de tempo ("16:03 · o incidente"), e nenhuma mudança de placar sem imagem. Sobe câmera e ritmo.
7. **Um nome para cada herói, sempre.** O agente com nome; o cartão da suprema com o nome; dois heróis nunca com o mesmo título de classe ao mesmo tempo. Sobe personagens.
8. **Tirar as horas de jogo do dono de DIRECAO.md, linha 16** (e dos outros documentos que repetem o dado). Sobe privacidade para 9.
9. **Decidir "Núcleo", "mensageiro" e "Sentinela" no glossário** (AR-NARR-005). Sobe originalidade para 9.

## O que já funciona (não mexer)

- A tradução do trabalho em lugar: rota é projeto, commit é onda, incidente é o Guardião do nosso lado, auditoria é o do lado deles, publicação é o mensageiro na nossa base.
- A sequência do Guardião na v4 (00:00:24 a 00:00:42): o único trecho que já fala a língua de uma transmissão.
- A marca SIMULAÇÃO; o tom seco dos quatro cartões; o fim de dia na v3 e na v4, em vez da noite escura da v2; nada privado na tela.
- A partida de demonstração é determinística: um corte de diretor pode ser escrito em cima dela, quadro a quadro.

## A conta

| Critério | Nota |
|---|---|
| 1. Premissa | 4,0 |
| 2. Personagens | 5,0 |
| 3. Verdade | 5,0 |
| 4. Estrutura | 5,0 |
| 5. Ritmo | 5,0 |
| 6. Preparação e pagamento | 5,0 |
| 7. Cenário com sentido | 6,5 |
| 8. Câmera e foco | 6,0 |
| 9. Voz | 5,0 |
| 10. Gancho | 3,5 |
| 11. Privacidade | 7,5 |
| 12. Originalidade | 8,0 |

Média: 65,5 ÷ 12 = 5,46, que arredonda para baixo em meio ponto: 5,0. Há critérios abaixo de 9, e vale o menor deles: **nota do olho 3,5** (gancho). Para passar, a mediana dos olhos precisa de 9,5 ou mais, sem nenhum olho abaixo de 9.
