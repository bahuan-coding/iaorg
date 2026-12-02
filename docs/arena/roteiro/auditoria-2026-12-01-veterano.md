# Auditoria do roteiro da Arena: o olho do jogador veterano

- **Quando:** 01/12/2026, terminada às 20h15 (hora conferida com `date`).
- **O que foi auditado:** a visão de história em `DIRECAO.md` (commit `bb64d58`); a partida de demonstração (`partidaDeDemonstracao` em `public/arena/partida/fonte-simulada.js`, commit `61934a9`) e o texto dela na pasta de apoio (`partida/r4/11-demonstracao-nomes.txt`, 118 lances); as frases da tela (`public/arena/partida/texto.js`); o catálogo do que aparece (`ELENCO.md`, commit `e0f3655`); os três vídeos entregues ao dono do produto.
- **Os vídeos:**
  - **v1**, `partida-simulada.mp4` (rodada 1 do elenco): o dia comprimido, três heróis sem nome, 69 s em seis trechos (Guardião, torres, choque, suprema, mensageiro, Núcleo), das 9h58 às 21h24 da empresa.
  - **v3**, `partida-simulada-v3.mp4`, e **v4**, `partida-simulada-v4.mp4` (rodadas 2 e 3): a partida de demonstração, 73 s, os mesmos oito trechos nos mesmos instantes (`gravar-v4.sh`). Na v4: 0,0–18,5 s choque no rio do meio e torre de fora de cima; 18,5–24,0 abate; 24,0–44,7 Guardião (surge, luta, cai); 44,7–50,1 suprema; 50,1–59,1 mensageiro; 59,1–73,1 Núcleo.
- **Como:** um quadro a cada 2 s em folhas de contato (v4 em 640×360; v1 e v3 em 480×270) e quadros soltos, em resolução cheia, nos cortes, nas quedas e no fim. Li os arquivos inteiros e contei os lances do texto da demonstração. As provas ficam na pasta de apoio, fora do repositório, em `roteiro/auditoria/veterano/` (`folha-v4-1` a `5`, `folha-v3-1` a `4`, `folha-v1-1` a `3`, `zoom-*`).
- **Quem:** um jogador veterano do gênero de arena de três rotas, que não construiu nada. Julga, não corrige.
- **O que esta auditoria mexeu:** só este arquivo. Nada foi gravado no git.

## Veredito

**Nota do olho: 3,0** (o critério mais baixo, Gancho). Média dos doze critérios: 5,0. **Não passa.**

Em poucas linhas:

- O mapa fala o gênero no primeiro quadro. Quem joga reconhece rotas, rio, torres, placar, minimapa e registro sem explicação.
- A partida não. É um passeio contra ninguém: o adversário só existe nos primeiros dois minutos e meio da demonstração, o nosso placar fica em 11 torres do começo ao fim, onze construções deles caem em 5 min 23 s e o alto da base cai fora do quadro, no corte.
- Quem conta a história é o registro de conferência, e ele conta antes da imagem: o mensageiro "chega" enquanto ainda corre, o Núcleo "cai" de pé.
- Nenhum dos três vídeos tem abertura nem fim. Começam no meio de um lance e acabam num plano aberto parado. Não há narrador, não há gancho, e o nosso lado não tem a marca da empresa em nenhum quadro.
- Da v3 para a v4 o roteiro não mudou: mesmos trechos, mesmos instantes, mesma câmera. Mudou o elenco.

## O que um veterano reconhece (manter)

- **A leitura do mapa:** diagonal, três rotas, rio, o lado vivo contra o lado gasto, a barra do topo com as torres de cada lado e o relógio, minimapa, placas com nível, registro. O gênero se reconhece no primeiro quadro de qualquer um dos vídeos.
- **O placar de torres** (11 a 0) é a melhor preparação dos vídeos: anda, e quem joga lê.
- **O Guardião** (v4, 24–44 s) é a cena mais reconhecível: barra grande no topo, o time chegando de um em um ("0", "1", "2", "4 herói(s) na cova"), a cova no centro do quadro, a faixa "O GUARDIÃO DO RIO FOI VENCIDO".
- **O corte seco para a torre que vai cair** (v4, 11–14 s), com a câmera parada esperando a queda.
- **"SIMULAÇÃO"** em todos os quadros dos três vídeos.
- **As faixas são secas e certas:** "O GUARDIÃO DO RIO DESPERTA", "SUPREMA: LANÇAR", "OBJETIVO CUMPRIDO". Sem tom baboso. "Suprema" é a palavra do gênero em português.
- **O nome antigo da empresa** não aparece em nenhum dos arquivos auditados nem nos vídeos.

## O que soa falso para quem joga

1. **A partida contra ninguém.** As únicas tropas adversárias da demonstração surgem aos 13 s e aos 39 s e caem aos 131 s e 149 s (linhas 13, 20, 37 e 41 do texto). Dos 431 s, 282 seguidos não têm adversário: nenhuma defesa da base, nenhuma ameaça a nós. O placar do nosso lado fica em "11 TORRES" do primeiro ao último quadro. A tensão do gênero vem de poder perder; aqui não se perde nada.
2. **Torre que cai por decreto.** "Racha: vida 18%" e cai um segundo depois (linhas 31–32, 52–53 e 93–94). Onze construções caem em 5 min 23 s (das 16:01:41 às 16:07:04), uma a cada 32 s em média. No gênero a primeira torre cai perto dos dez minutos e o alto da base é a fase mais difícil; aqui o alto cai no corte (v4, 59,0 → 59,2 s, o placar pula de 4 para 1).
3. **Suprema sem alvo.** Ana solta "SUPREMA: LANÇAR" no chão vazio do meio deles (v4, 44,7–50,1 s): nada é atingido, nada muda. Na demonstração, a primeira suprema sai aos 8 s de partida (linha 10), antes de qualquer luta.
4. **Item por rotina.** 18 das 118 linhas do texto são "ganha o item"; "Estandarte da travessia" sai cinco vezes, por atravessar o rio. No gênero item tem função; aqui é medalha de presença, e quatro linhas iguais de "Lanterna do rio" ocupam quatro das seis linhas do registro na morte do Guardião (v4, 40–44 s).
5. **O Guardião sem golpe final.** Os quatro ganham a mesma lanterna. O conserto que fechou o incidente é o commit do Davi (código, linha 424), e a tela não diz. A barra desce, mas quem vence é o lance (regra certa), e nada na tela mostra isso: parece que a luta não decide nada.
6. **O mensageiro ao contrário.** No vocabulário do gênero em português, "mensageiro" é a unidade que sai da base para levar coisas ao herói. Aqui ele volta para casa com fogos (v4, 50–59 s), e o crédito é do Beto, que não está lá (linha 102).
7. **Troca de classe no meio da partida** ("Agente de dados agora é Baluarte", linha 77) e, com ela, dois Baluartes no mesmo time.
8. **O Núcleo cai sem o time.** No alto deles só estão o agente de IA e uma onda (v4, 59–66 s); Ana e Davi fora do quadro, Beto e Eva na beira esquerda (72,9 s). Quem fecha o objetivo é a tarefa da Eva (código, linha 450), que não está no Núcleo. O Núcleo cai com heróis de nível 2 a 5: para quem joga, lê como partida contra robôs.

## As notas

| # | Critério | Nota | Prova |
|---|---|---|---|
| 1 | Premissa | 4 | v4, 0–15 s: a imagem é o choque no rio do meio (Davi e Ana); o registro fala de outra rota ("rota de cima: o cerco começa (PR aberto)", "a onda cruza o rio na rota de cima (1 commit(s), liberada pelo push)") e de itens. Nada diz que os heróis são pessoas e agentes de uma empresa, que a onda é um commit, que o Núcleo é o objetivo, nem de quem é o time: o nosso lado não tem a marca da empresa em nenhum quadro dos três vídeos. As entradas dos cinco heróis (linhas 5–9) e a primeira suprema (linha 10) ficaram fora do vídeo. v1, 0–2 s: floresta, um "Arquimago" parado e o Guardião acordando do lado deles. Quem joga entende o gênero; ninguém entende o que está em jogo. |
| 2 | Personagens | 5 | v3 e v4: quatro de cinco com nome ("Ana, Davi, Beto, Eva" na barra do topo), título e nível. O quinto é "Agente de dados", rótulo, e é ele quem carrega o fim (v4, 59–66 s, único herói no alto deles). Linha 77: dois Baluartes no time. v1: ninguém tem nome ("Baluarte", "Arquimago", "Aprendiz"); aos 35,5 s duas placas dizem "Baluarte" e "Baluarte ◆". Na distância de transmissão o herói é um aventureiro de catálogo com cerca de 6% da altura da tela (`ELENCO.md`, diretor); nenhum traço, fala ou golpe de assinatura: a habilidade vem da família do pedido ("habilidade de consertar"), não de quem é o herói. |
| 3 | Verdade | 6 | A favor: "SIMULAÇÃO" em todos os quadros; `sim: true` em cada envelope (`fonte-simulada.js`, linhas 2 e 356). Contra, a tela afirma o que a imagem ainda não mostrou: v4 56,5 s, "o mensageiro chega à base: fogos" com ele ainda correndo (chega perto dos 59 s); v4 59,2 s, placar "TORRES 1" e o registro já com as duas torres do Núcleo caídas, com uma torre de pé no quadro; v4 64–65 s, "O NÚCLEO ADVERSÁRIO CAI" e "fim da partida" com o Núcleo de pé; v1 48,5 s, o registro dá a última torre, as duas do Núcleo, o Núcleo e o fim, com o placar em "TORRES 2". A dianteira do texto é de 1 a 3 s na v4 e de cerca de 10 s na v1. Crédito a quem não estava: linhas 80–81 (torre do meio da rota de cima para o agente, que está embaixo) e 108–109 (torre de dentro da rota de baixo para o Davi, que está no meio). A faixa "OBJETIVO CUMPRIDO: vitória do time" (v4, 66–73 s) ocupa a tela sem a marca de simulação nela: um recorte desse quadro lê como vitória de verdade. |
| 4 | Estrutura | 4 | A v4 é a lista dos oito trechos do motor, não um roteiro. Sem abertura (começa às 16:01, no meio do choque). O conflito encolhe em vez de crescer: 282 dos 431 s sem adversário. Nenhuma virada, nenhum perigo para o nosso lado. Clímax de um herói só; desfecho de 7 s parado. Picos: torre (12 s), Guardião (24–44 s), Núcleo (59–66 s). Respiros não desenhados, só cortes secos. A v1 mostra o Guardião duas vezes em 69 s (auditoria aos 2 s, incidente aos 30 s). |
| 5 | Ritmo | 5 | Trechos mortos: v4 50,1–59,1 s (9 s seguindo um mensageiro pequeno demais para ler, pelo nosso lado, sem mais nada); v1 19–30 s (cerca de 10 s do mesmo plano: um "Aprendiz" diante da nossa torre com três esqueletos, quase sem mudança entre os quadros). Clímaxes na mesma tela: v4 12–24 s, a torre de fora de cima cai no quadro e a de baixo cai fora dele logo depois; v4 59–66 s, as duas torres do Núcleo, o Núcleo e o fim em 7 s, com o registro adiantado; v1 32–36 s, "O GUARDIÃO DO RIO FOI VENCIDO" e "SUPREMA: PLANEJAR" coladas. Na demonstração, 17 grandes momentos em 7 min (11 quedas, o Núcleo, o Guardião que surge e cai, duas supremas, o mensageiro): um a cada 25 s. Quando tudo é grande, nada é. |
| 6 | Preparação e pagamento | 4 | Guardião: corte seco para "O GUARDIÃO DO RIO DESPERTA" (v4, 24 s), sem aviso antes; vencido, quatro placas iguais e nada muda no mapa (as torres seguem caindo no mesmo passo). Torre: "racha: vida 18%" um segundo antes de cair; não há torre ferida que alguém defenda. Suprema: sem alvo nem efeito; o "lançamento" que ela prepara vira um mensageiro creditado a outro herói. Núcleo: o placar de 11 a 0 é a única preparação que funciona; as últimas quatro torres caem no corte (59,0 → 59,2 s) e, na queda, a câmera sai do Núcleo (65,8–66,1 s, um quadro de selva vazia) e só volta de longe. |
| 7 | Cenário com sentido | 6 | A favor: cada projeto numa rota (app no meio com Ana e Davi, API em cima com Beto e Eva, dados embaixo com o agente), o incidente na cova do nosso lado, a reunião na praça da base. Contra: a pedra da torre vai para herói de outra rota (linhas 80–81 e 108–109); a publicação é do Beto (API, rota de cima), mas o mensageiro corre a rota do meio; o objetivo fecha com a tarefa da Eva (API) e o Núcleo cai empurrado pelo agente que vem de baixo; a suprema de "lançar" acontece no lado deles, perto do alto da base, onde não há nada a lançar. |
| 8 | Câmera e foco | 5 | A favor: corte para a torre antes da queda (v4, 11–14 s); o Guardião no centro, com a barra no topo (24–39 s). Contra: a abertura mostra uma rota e o registro fala de outra; copas tomam metade do quadro (8–10 s); a torre de fora de baixo cai fora do quadro (18,6 s: o registro anuncia a queda e a câmera está no nosso lado, a caminho do rio do meio); na morte do Guardião os heróis ficam embaixo do minimapa (44,0 s, a placa lê "to - Batedor"); o mensageiro é pequeno demais; as últimas quatro torres caem no corte; na queda do Núcleo a câmera passa por selva vazia (66,08 s) e volta em plano aberto, com o Núcleo pequeno no alto do quadro. |
| 9 | Voz | 4 | Não há narrador em nenhum dos três vídeos. O que fala é o registro de conferência, e o próprio `texto.js` diz que ele não é a voz do narrador (linha 2). Na tela: "(1 commit(s), liberada pelo push)", "2 onda(s) no cerco (2 commits)", "4 herói(s) na cova", "fim da partida: vitoria" sem acento (v4, 64–73 s; `texto.js`, linha 83, imprime o código do resultado), "(PR aberto)", "CI vermelho". No texto da demonstração, que sai da mesma `frase()`: 28 "(s)" e "energia 0.6", com ponto. As faixas são secas e certas. Secura não falta; falta voz, e sobra jargão. |
| 10 | Gancho | 3 | Os três vídeos acabam num plano aberto parado: v4 66–73 s, "OBJETIVO CUMPRIDO" e "fim da partida: vitoria"; v1 62–69 s, um "Baluarte" sozinho na base deles, no escuro. Todos os fios se fecham (incidente fechado, PRs mesclados, publicação no ar). Não sobra ameaça, próximo objetivo, partida seguinte (o motor tem "A partida seguinte começa" 14 s depois da última queda, fora do corte) nem a marca de quem joga. |
| 11 | Privacidade | 7 | Os vídeos e a demonstração estão limpos: nomes inventados, nenhum texto de pedido ("pedido épico" é só a escala), nada estratégico. Nos documentos do roteiro, que vão para o repositório público: `DIRECAO.md`, linha 16, publica as horas de jogo do dono do produto; `ELENCO.md`, linhas 3, 84, 98 e 135, publica o caminho absoluto de uma pasta pessoal da máquina. |
| 12 | Originalidade | 7 | Nenhum nome de herói, item ou criatura de outro jogo; os modelos vêm de um pacote livre, não da arte de um jogo. Mas o glossário anda colado ao português de jogos existentes: "Mensageiro" é o nome, no Dota 2 em português, da unidade que leva itens ao herói (aqui faz outra coisa); "Sentinela" traduz o nome de um dos dois lados do mapa que deu origem ao gênero; "Arquimago" é herói do Warcraft III; "Núcleo" é o nome em português da construção final do Heroes of the Storm. A planta junta base embaixo à esquerda contra base em cima à direita, lado vivo contra lado gasto, onze torres por lado e duas covas no rio. Cada peça é convenção; juntas, leem como um jogo específico com outra pele. |

## A conta

Soma 60; média 60 ÷ 12 = 5,0; arredondada para baixo em meio ponto, 5,0. Há critérios abaixo de 9, e vale o menor: Gancho, 3,0.

**Nota do olho: 3,0.** Não passa (pede mediana dos olhos de 9,5 ou mais e nenhum olho abaixo de 9).

## Os defeitos mais graves

1. **Sem premissa, sem fim, sem gancho.** Os vídeos são os trechos do motor colados (v4: oito cortes secos). Começam no meio de um lance e acabam parados. O nosso lado não tem a marca da empresa em nenhum quadro. Critérios 1, 4 e 10.
2. **Partida contra ninguém.** O adversário some antes dos 2 min 30 s e não volta; o nosso placar fica em 11; onze quedas em 5 min 23 s; o alto da base cai no corte. Critérios 4, 5 e 6.
3. **O registro é a única voz, e conta antes da imagem.** Mensageiro, torres do Núcleo, Núcleo e fim aparecem escritos antes de aparecerem na tela; o placar também se adianta. Critérios 3, 5 e 9.
4. **Os grandes momentos não têm preparação nem consequência.** Guardião sem aviso e sem efeito; suprema sem alvo; torre a 18% um segundo antes de cair; o Núcleo visto de longe, depois de a câmera sair dele. Critérios 6 e 8.
5. **Crédito para quem não está lá.** A pedra da torre de cima vai para o agente que está embaixo; o mensageiro do Beto corre a rota do meio; o objetivo fecha com a Eva e o Núcleo cai pelo agente. Critérios 7 e 3.
6. **O herói do clímax não tem nome.** "Agente de dados" é rótulo; a v1 inteira não tem nomes. Critério 2.
7. **Texto de conferência na tela:** "(s)", "0.6", "vitoria", "(PR aberto)". Critério 9.
8. **Dado pessoal nos documentos públicos do roteiro:** as horas de jogo do dono em `DIRECAO.md`, o caminho de uma pasta pessoal em `ELENCO.md`. Critério 11.

## As correções, em ordem de ganho

1. **Escrever o vídeo como roteiro, em atos, antes de gravar.** Abertura de 15 s: o time é a empresa, com a marca da empresa no nosso lado (estandarte, fonte, nosso Núcleo; as peças vêm do arquivo de marca local, nunca digitadas); os cinco heróis entrando com nome e papel; o Núcleo deles é o objetivo do dia, dito numa linha. Depois o conflito que cresce, o clímax no alto da base com o time, o desfecho com quem fez e o gancho (o próximo objetivo, ou a partida seguinte começando). O motor já tem as peças (as entradas, "A partida seguinte começa"); falta a ordem. Sobe 1, 4 e 10 e puxa o 6.
2. **Dar adversário à demonstração até o fim.** Falhas e travas espalhadas pela partida inteira; uma pressão na nossa torre de fora (o lance `pressao` existe e a demonstração não usa); o alto deles defendido. Menos quedas, e espaçadas, para cada uma ser um momento. Sobe 4, 5 e 6.
3. **Narrador no lugar do registro de conferência** (equipe da história): seco, em português, na língua do gênero; sem "(s)", sem decimal com ponto, sem código cru ("vitoria"). Sobe 9 e ajuda 1 e 10.
4. **Texto atrás da imagem, nunca na frente.** A linha do registro e o placar saem quando o palco mostra o lance, não quando o lance acontece; nos grandes momentos o registro cala e a faixa fala. Sobe 3, 5 e 8.
5. **Câmera nos três pagamentos.** As últimas quatro torres e o Núcleo de perto, com o time no quadro; nunca sair na hora da queda; heróis fora do minimapa; o mensageiro grande o bastante para ler, ou fora do corte. Sobe 8 e 6.
6. **Preparar e pagar.** O Guardião anunciado antes (o rio recua, o time é chamado) e com efeito depois (o golpe final de quem fechou o incidente; algo muda no mapa). Suprema só com alvo e efeito visível, nunca aos 8 s de partida. A torre se fere ao longo do cerco, e não vai a 18% num lance só. Sobe 6.
7. **Crédito só para quem está lá.** Pedra da torre para herói daquela rota; o mensageiro sai da base pela rota do projeto que publicou; a queda do Núcleo creditada ao time, ou com quem fechou o objetivo no quadro. Sobe 7 e 3.
8. **Nome próprio para o agente de IA** (com o ◆) e um traço de cada herói que se veja na tela; nada de troca de classe nem de dois heróis com o mesmo título no mesmo quadro. Sobe 2.
9. **Tirar dos documentos públicos** as horas de jogo do dono (`DIRECAO.md`) e o caminho da pasta pessoal (`ELENCO.md`). Decisão da direção. Sobe 11.
10. **Rever o glossário** contra o português dos jogos do gênero: trocar "Mensageiro"; conferir "Sentinela", "Arquimago" e "Núcleo". Sobe 12.
