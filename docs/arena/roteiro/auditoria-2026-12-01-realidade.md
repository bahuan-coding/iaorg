# Auditoria do roteiro da Arena: a realidade do trabalho

- **Data e hora:** 01/12/2026, das 20h05 às 20h40.
- **Quem:** auditor independente, com a lente de analista da realidade do trabalho. Não construiu nada: julga, não corrige.
- **O que foi julgado:** a visão de história em [`../DIRECAO.md`](../DIRECAO.md); a partida de demonstração (`partidaDeDemonstracao()`, `public/arena/partida/fonte-simulada.js`, linhas 346 a 470) e o texto dela (`partida/r4/11-demonstracao-nomes.txt`, na pasta de apoio); as frases da tela (`public/arena/partida/texto.js`) e o que aparece na tela ([`../ELENCO.md`](../ELENCO.md)); os três vídeos entregues ao dono do produto: v1 (`fotos/arena/sim/partida-simulada.mp4`, 69 s), v3 (`fotos/arena/sim2/partida-simulada-v3.mp4`, 73 s) e v4 (`fotos/arena/sim3/partida-simulada-v4.mp4`, 73 s).
- **A realidade usada de régua:** o `git log` (74 commits; 56 no ramo, de 30/11 19h28 a 01/12 19h59, um autor só, nenhum merge), os votos em [`../votos/`](../votos/), o quadro do roadmap ([`../ROADMAP.md`](../ROADMAP.md)), a retomada ([`../../chegada/RETOMAR.md`](../../chegada/RETOMAR.md)) e a lista de pendências do projeto (fora do git).
- **Provas, fora do git, na pasta de apoio, em `iaorg-apoio/roteiro/auditoria/realidade/`:** `v1/`, `v3/` e `v4/`, cada uma com `folha-NN.jpg` (folhas de contato 3×3, um quadro a cada 2 s, o tempo do vídeo no canto) e `quadros/q-NNN.jpg` (os mesmos quadros em 1280×720; `q-NNN` é o segundo 2×(NNN−1)); `zoom/` com o placar do topo e o registro ampliados (`v4-topos.png`, `v4-registros.png`, `v4-fim-e-suprema.png`). Feitas com ffmpeg, sem navegador.

## Veredito

A história que o dono assistiu não é a nossa. A demonstração tem cinco heróis inventados, três projetos inventados, um incidente, uma publicação, doze tarefas e seis marcos que não aconteceram, e termina em "OBJETIVO CUMPRIDO" depois de sete minutos, numa gravação datada de 09/12/2026, oito dias depois de hoje. A nossa partida real tem 24 horas e meia (do primeiro commit do ramo, às 19h28 de 30/11, ao último, às 19h59 de 01/12), um dono, um esquadrão de agentes, quatro reprovações de júri e de auditoria, uma versão pública derrubada pelo dono, uma sessão que caiu, uma máquina que travou, e nenhuma torre caída. E as regras de hoje não conseguem contar essa história: não existe derrota, e auditoria fechada vira Guardião vencido, qualquer que seja a nota.

## Notas

| # | Critério | Nota | Prova |
|---|---|---|---|
| 1 | Premissa | 4,5 | v1 abre num quadro preto (0 s) e, aos 2 s, em "O GUARDIÃO DO RIO DESPERTA · na cova do lado deles (auditoria)", com três heróis chamados pela classe. v3 e v4 abrem às 16h01, no meio do choque (`v4/quadros/q-001.jpg`): os cinco nomes estão no placar, mas nada diz de quem é o time, qual é o objetivo (o Núcleo deles nunca tem nome, nem genérico) e por que importa. O nosso lado não leva a marca da empresa em nenhum quadro dos três vídeos. |
| 2 | Personagens | 3,5 | v1: só rótulos ("Baluarte", "Arquimago", "Aprendiz"), justamente o que o dono já recusou. v3 e v4: Ana, Davi, Beto e Eva não são ninguém da empresa; o quinto é "Agente de dados", rótulo no lugar de nome, que às 16:04:40 vira Baluarte (texto, linha 77): ficam dois Baluartes em campo. No maior momento da Ana, a faixa diz "SUPREMA: LANÇAR · Baluarte · nível 4" (v4, 46 a 50 s; `zoom/v4-fim-e-suprema.png`): a classe no lugar do nome. Rosto: o boneco da classe, igual para quem tem a mesma classe. Jeito próprio: nenhum; o comportamento vem do perfil. Até a proporção é inventada: quatro pessoas e um agente, quando o nosso time é um dono e um esquadrão de agentes. |
| 3 | Verdade | 3,0 | Tudo inventado (tabela "O que é inventado"). A simulação está marcada (selo SIMULAÇÃO em todo quadro; `simulacao: true` em cada envelope), mas o clímax é uma vitória que não aconteceu, em letra grande ("OBJETIVO CUMPRIDO · o Núcleo adversário caiu: vitória do time": v3 e v4, 68 a 72 s; v1, 58 a 62 s), contra um selo pequeno no canto. A gravação é das 16h00 de 09/12/2026 (`Date.UTC(2026, 11, 9, 19, 0)`, linha 359): uma vitória com dia marcado no futuro. A hora não fecha: no mesmo quadro há três relógios (v4, 46 s: placar "0h05", relógio do mapa "16:03" e registro "16:04" para a suprema que o texto põe às 16:05:00; v4, 52 s: "0h06", "16:04" e "16:05" para o mensageiro das 16:06:00; `zoom/v4-topos.png`, `zoom/v4-registros.png`). E as regras invertem fatos reais: incidente e auditoria só têm `fase: abre \| fecha` ([`../INTERFACES.md`](../INTERFACES.md), seção 2, linha 59), então um júri que reprova vira "O GUARDIÃO DO RIO FOI VENCIDO · auditoria fechada" (v1, 16 a 18 s), com item de prêmio; e "sem derrota: o nosso Núcleo nunca cai", "pressão nunca derruba torre" ([`../PARTIDA.md`](../PARTIDA.md), linha 4; `regras.js`, linha 233). |
| 4 | Estrutura | 5,5 | O roteiro da demonstração é uma lista de recursos, um por minuto (16:00 suprema, 16:01 choque, 16:02 conserto, 16:03 Guardião, 16:05 suprema, 16:06 mensageiro, 16:07 Núcleo; comentários de `fonte-simulada.js`, linhas 371 a 450), encomendada assim no pedido da rodada 4 da partida ("um Guardião…, duas supremas, um mensageiro, uma reunião"; [`../equipes/partida-rodada-4.md`](../equipes/partida-rodada-4.md), item 1). O conflito não cresce: a única oposição (o teste da Ana e o CI vermelho) acaba às 16:02, e dali em diante as torres caem em compasso, onze em cinco minutos, sem nada que resista; o nosso placar fica em "11 TORRES" do primeiro ao último quadro. v3 e v4 cortam a abertura (as entradas e a primeira suprema, de 16:00:02 a 16:00:10). v1 é uma montagem de trechos de um dia (10h01, 12h22, 15h25, 16h53, 21h24) com dois cortes em preto (0 e 30 s). |
| 5 | Ritmo | 6,0 | Trechos parados de cerca de 10 s: v3 e v4, de 2 a 12 s, o mesmo plano do choque, em que o próprio pré-voto do elenco diz que "não dá para ver, sem pensar, quem está ganhando" ([`../votos/elenco-rodada-3.md`](../votos/elenco-rodada-3.md)); v1, de 20 a 28 s, o mesmo plano do Aprendiz diante de uma torre, e de 62 a 68 s um herói andando nas ruínas depois da vitória. Grandes colados: v3 e v4, "GUARDIÃO FOI VENCIDO" (42 a 44 s) e "SUPREMA: LANÇAR" (46 a 50 s); v1, "GUARDIÃO FOI VENCIDO" (32 a 36 s) e "SUPREMA: PLANEJAR" (38 s). No texto, quatro grandes em 45 s (16:04:15 a 16:05:00) e cinco quedas em 46 s (16:06:26 a 16:07:12). |
| 6 | Preparação e pagamento | 5,0 | O Guardião é anunciado ("DESPERTA", v3 e v4, 26 s) e enfrentado, mas o pagamento é só um item para cada herói (texto, linhas 69 a 72): a queda dele não muda nada na partida. Torres: três delas racham (18%) e caem 1 s depois (linhas 31 e 32, 52 e 53, 93 e 94), e nenhum marco é anunciado antes de uma queda. A suprema "lançar" é da Ana (16:05:00, linha 85), e quem colhe a publicação é o Beto (16:06:00, linhas 101 e 102): a preparação é de um herói, o pagamento é de outro. O Núcleo é o mais bem preparado (a torre esquerda dele racha às 16:06:25 e fica por um fio às 16:06:40, linhas 107 e 113), mas o objetivo nunca foi dito, então a queda não significa nada para quem assiste. |
| 7 | Cenário com sentido | 4,0 | As rotas são três projetos que não existem (`p-app` no meio, `p-api` em cima, `p-dados` embaixo; linha 361), e nenhum quadro diz que rota é que frente. A "reunião da API na praça da base" (16:01:45) não tem par no nosso trabalho. As nossas frentes reais (o mapa e o motor, as regras da partida, o elenco, os documentos e os júris, a estação e a vitrine) não estão em lugar nenhum do mapa. Nenhum herói faz no cenário o trabalho que faz de verdade, que é o que o dono pediu. |
| 8 | Câmera e foco | 6,0 | O diretor segue a ordem certa em v3 e v4 (choque, torre, Guardião no centro, suprema, mensageiro, Núcleo). Mas: aos 24 s a câmera está na nossa base vazia enquanto o registro anuncia duas torres deles caindo (`v4/quadros/q-013.jpg`); aos 52 s o registro diz que o mensageiro chegou e a câmera está em Davi e Ana diante de uma torre, com o portão de luz visto de cima lendo como uma letra "A" sobre o rio (`v4/quadros/q-027.jpg`), e a corrida do mensageiro só aparece de 54 a 58 s; aos 66 s, um quadro de passagem borrado sobre a mata deles. Nenhum plano mostra quem somos ou o que é o Núcleo antes do fim. v1: preto aos 0 e aos 30 s; um Guardião vencido (32 s) que não se viu surgir. |
| 9 | Voz | 5,0 | Não há narrador: a tela mostra o texto de conferência, que o próprio `texto.js` diz não ser a voz ("isto é só o texto de conferência", linha 2). É seco e usa a língua do gênero ("as escadas sobem (PR em revisão)" e "a muralha cede (PR aprovado)" leem bem nos dois sentidos). Mas tem erro à vista: "fim da partida: vitoria", sem acento (v4, 72 s, `zoom/v4-fim-e-suprema.png`; texto, linha 120); "1 onda(s) no cerco (1 commits)" (v4, 46 s; texto, linha 83); plural entre parênteses em quase toda linha ("onda(s)", "commit(s)", "herói(s)", "aliado(s)"); "energia 0.6" com ponto (texto, linha 12); jargão de git na linha de quem assiste ("liberada pelo push"). |
| 10 | Gancho | 3,0 | Os três vídeos acabam em "OBJETIVO CUMPRIDO" e param (v3 e v4 aos 73 s; v1 depois de 6 s de ruínas): nada em aberto, nenhuma ameaça, nenhum próximo capítulo. A partida seguinte ("A partida seguinte começa", [`../ELENCO.md`](../ELENCO.md)) não entra no vídeo. A realidade tem o gancho pronto e ele não foi usado (seção "A nossa história, com hora"). |
| 11 | Privacidade | 7,0 | Na tela, limpo: nomes inventados, nenhum texto de pedido (a suprema mostra a intenção e "pedido épico", nunca o texto), nada estratégico. No papel do roteiro, não: [`../DIRECAO.md`](../DIRECAO.md), linha 16, traz as horas de jogo do dono, dado pessoal, num documento que já está nos dois remotos públicos. Ver também "Fora do roteiro, mas grave". |
| 12 | Originalidade | 8,5 | Nada copiado de jogo, série ou marca: o Guardião de seixos com veios de brasa, as tropas pelo tipo de commit (sapadores com carrinho de mão, escribas com lanterna), o vocabulário próprio. O nome antigo da empresa não aparece em nenhum arquivo da Arena fora da pasta local. Sem brilho próprio no enredo: "um time entrega uma funcionalidade" serve para qualquer empresa; a nossa história é a parte original, e ficou de fora. Os heróis são os aventureiros do pacote de licença livre, com anel e placa, sem rosto próprio. |

## A conta

Soma 61,0; média 5,08, que arredonda para baixo em 5,0. Onze critérios ficaram abaixo de 9, e vale o mais baixo: **nota do olho 3,0** (Verdade e Gancho). Não passa.

## O que é inventado, e o que é real

| Na demonstração | No nosso trabalho (fonte) |
|---|---|
| cinco heróis: quatro pessoas e um agente | um dono do produto que pede, aprova e reprova; uma direção (o chat que orquestra); equipes de agentes que constroem (mapa, partida, elenco) e júris de agentes que votam. O `git log` do ramo tem um autor só (56 commits): quem fez o quê está nos pedidos das equipes e nos votos, não no git |
| três projetos: app, API e dados | as frentes do ramo: o mapa e o motor (`public/arena/*.js`), as regras da partida (`public/arena/partida/`), o elenco (`public/arena/elenco/`), os documentos e os votos (`docs/arena/`), a estação e a vitrine (`server/`) |
| Pull Request aberto, em revisão, aprovado e mesclado em quatro minutos | nenhum merge e nenhum Pull Request no ramo |
| CI vermelho e depois verde | nenhum CI rodou no ramo: o `ci.yml` só roda na `main` e em Pull Request. Os testes reais são as baterias locais (`test-partida.mjs`: 55 testes em 3 min 25 s, no voto do júri da partida) |
| reunião na praça da base | não há reunião: há a ordem do dono, a rodada da equipe, o pré-voto e o júri |
| incidente em produção às 16:03, vencido em 55 s | a sessão caiu às 12h38 e a máquina travou às 12h39 (treze navegadores em paralelo); o conserto, as capturas em fila, saiu às 14h14 (`e8f1066`, `5863c9e`): um Guardião de 1 h 35 min |
| publicação às 16:06, com fogos | o site público foi ao ar às 21h28 de 30/11 (`51608b4`) e fechou às 21h48, porque o dono reprovou (`d482349`): o mensageiro chegou e voltou |
| 12 tarefas e 6 marcos em 7 min; 11 torres e o Núcleo caem | desde 01/12 um item só vira "feito" com voto de júri aprovado, e nenhum voto chegou a 9,5. O quadro do roadmap às 11h40 tinha 28 feitos, todos de antes da regra, 87 em obra e 509 a fazer ([`../ROADMAP.md`](../ROADMAP.md), linha 9). Com a regra do próprio roadmap (os votos aprovados são os marcos, `AR-CAMP-007`), a partida real da Arena tem zero torres caídas |
| vitória às 16:07 de 09/12/2026 | não houve vitória; o portão segue fechado |

## A nossa história, com hora

Os fatos estão no git, com hash. A última coluna diz se o lance já existe nas regras.

| Quando | Fato | Fonte | Lance |
|---|---|---|---|
| 30/11 19h28 | primeiro commit do ramo: o motor de mundos | `6bf31ca` | heróis entram, primeira onda: existe |
| 30/11, 20h | onze commits na mesma hora (estação ao vivo, vitrine, seis mundos) | `91b44ad`, `bf98536`, `00f9823` | sequência de ondas: existe |
| 30/11 20h20 | o aplicativo reinicia e derruba as oito equipes em curso | `RETOMAR.md`, "O que mudou depois das 20h25" | incidente; heróis saem da arena: existe |
| 30/11 20h49 | auditoria independente da estação e da vitrine: nove achados corrigidos, cada um com teste | `b4c43c5` | Guardião vencido: existe, e aqui é verdade |
| 30/11 21h25 a 21h32 | quinze equipes em paralelo; o orçamento de tokens vai de 15% a 41% em dez minutos; todas param; fila indiana | `RETOMAR.md`, "Estado às 21h35" | a mana despenca, pausa: existe |
| 30/11 21h28 | o site público vai ao ar | `51608b4` | o mensageiro chega, fogos: existe |
| 30/11 21h48 | o dono do produto reprova a versão pública; o portão fecha | `d482349` | o mensageiro volta (publicação desfeita): existe em `texto.js` e nunca foi mostrado |
| 30/11 21h52 | direção nova: um mapa só, nota mínima 9,5 | `bb64d58` | o objetivo é trocado, fim de capítulo em trégua (`AR-CAMP-014`): previsto, não construído |
| 01/12 02h00 | o roadmap: 24 fases e 622 itens, as torres do objetivo novo | `d056cb5` | objetivo com marcos: existe |
| 01/12 05h20 → 06h45 | mapa, rodada 3: pré-voto 9,15; o júri dá 8,5 | `d866bdd`, `ddcf25e` | reprovação: **não existe** (vira Guardião vencido) |
| 01/12 06h35 | auditoria independente do roadmap: VOLTA, 7,4 | `7ea1812` | reprovação: não existe |
| 01/12 12h12 → 12h31 | mapa, rodada 7: pré-voto 9,0; o júri dá 8,5 | `2292d3d`, `3f8b1ce` | reprovação: não existe |
| 01/12 12h38 e 12h39 | a sessão cai; a máquina trava | `e8f1066`, `5863c9e` | incidente, Guardião do nosso lado: existe |
| 01/12 12h35 → 14h34 | regras da partida, rodada 2: pré-voto 9,0; o júri dá 6,75 | `32c7909`, `c1a60c5` | reprovação: não existe |
| 01/12 14h14 | capturas em fila: o travamento não volta | `5863c9e` | Guardião vencido: existe |
| 01/12 15h36, 16h31 e 17h06 | a partida simulada na tela; o elenco fica em 7,0, 7,5 e 7,5; três vídeos entregues ao dono | `ca75b47`, `6a582ac`, `e0f3655` | entrega ao dono: não existe |
| 01/12 17h06 a 19h29 | a fila para pelo orçamento de tokens | `bd3ffb3` | pausa: existe |
| 01/12 19h59 | pasta local para os dados reais e a marca: os heróis vão ser nós | `89c3475` | gancho do próximo capítulo |

Isto tem o que a demonstração não tem: uma queda (a versão pública derrubada pelo dono), uma virada (a direção nova), uma subida com tropeços de verdade (três júris e uma auditoria reprovando, com o pré-voto de quem constrói sempre acima do júri: 9,15 → 8,5, 9,0 → 8,5, 9,0 → 6,75), um Guardião de 1 h 35 min, picos e respiros com causa (onze commits às 20h de 30/11; nenhum às 13h de 01/12, depois do travamento; nenhum às 18h, na pausa do orçamento) e um gancho (o júri ainda não aprovou nada, o portão está fechado, e os heróis reais e a marca da empresa vão entrar). O roadmap já pedia isto: `AR-CAMP-006` (o capítulo "A chegada"), `AR-CAMP-007` ("A Arena") e `AR-CAMP-011` ("a reprovação faz parte da história"). Nada disso foi construído; construiu-se a demonstração.

Um ponto pesa contra a tabela "o trabalho vira a partida" de [`../DIRECAO.md`](../DIRECAO.md): ela foi escrita para um time de software clássico (commit, Pull Request, CI, publicação, reunião). O nosso trabalho é outro: rodadas de equipes de agentes, pré-voto, júri, reprovação, foto e vídeo para o dono, ordem do dono, pausa por orçamento, queda de sessão. Metade dos nossos fatos não tem lance, e metade dos lances da demonstração não tem fato nosso.

## Defeitos mais graves

1. **A história não é a nossa.** Heróis, projetos, incidente, publicação, marcos e vitória são inventados (critérios 2, 3 e 7). O que o dono assistiu é um time que não existe.
2. **As regras não deixam contar o que aconteceu.** Sem derrota, sem torre nossa caindo e com auditoria que só "fecha", as quatro reprovações reais (7,4; 8,5; 8,5; 6,75) e a versão pública derrubada viram vitórias ou somem (critério 3).
3. **Uma vitória que não aconteceu é o clímax**, em letra grande, com data futura, contra um selo de simulação pequeno (critérios 3 e 10).
4. **A demonstração é uma lista de recursos, não um roteiro.** Foi encomendada como "um de cada" e virou o filme do dono (critérios 4, 5 e 6).
5. **Sem premissa e sem gancho.** Nenhum quadro diz quem somos (nem a marca da empresa no nosso lado), qual é o objetivo e o que vem depois (critérios 1 e 10).
6. **Três relógios no mesmo quadro.** Sem uma hora só, "fato real com hora" não se confere (critério 3).
7. **Não há narrador, e o texto de conferência foi para a tela**, com erro de acento e de plural (critério 9).

## Correções, em ordem de ganho

1. **Trocar a demonstração pelo capítulo real** (`AR-CAMP-006` e `AR-CAMP-007`): a gravação sai dos fatos da tabela acima, com hora e hash, e a demonstração fica só como banco de prova do elenco, fora do vídeo do dono. Sobe Verdade, Personagens, Cenário, Estrutura e Gancho de uma vez.
2. **Dar forma ao revés, sem inventar combate:** auditoria e júri fecham com resultado (aprovado ou reprovado), e a reprovação tem lance próprio (o Guardião fica de pé e os heróis recuam, ou a nossa torre racha); a publicação desfeita entra no vídeo; o fim de capítulo em trégua (`AR-CAMP-014`) existe para o objetivo trocado. Tirar "sem derrota" das regras, ou escrever onde a reprovação aparece.
3. **O elenco real, por papel:** o dono, a direção, as equipes de agentes e os júris. Nome e rosto só do que o dono autorizar e só na camada interna (`AR-CAMP-003`, `AR-CAMP-004`); o autor do projeto base só com o acordo dele (`AR-CAMP-008`). A fonte de quem fez o quê é a estação e o livro das equipes, porque o git tem um autor só.
4. **A tabela "o trabalho vira a partida" para o nosso trabalho:** rodada, pré-voto, voto do júri com nota, entrega ao dono, ordem do dono e pausa por orçamento ganham linha; o que não existe aqui (CI no ramo, reunião) sai do roteiro do nosso capítulo.
5. **Premissa nos primeiros 15 s:** quem somos (o nosso lado com a marca da empresa, lida de `empresa.json` na pasta local, em superfície rígida como pedem as regras da marca, e só com o OK do dono para ir além desta máquina), qual é o objetivo (o nome público genérico) e onde estamos (quantas torres faltam).
6. **Uma hora só na tela:** o placar, o relógio do mapa e o registro mostram a mesma hora, a do fato; a gravação real leva a data real.
7. **Fechar com o gancho de verdade:** nenhum júri aprovou, o portão está fechado, e o próximo capítulo começa com os heróis reais. Nada de "OBJETIVO CUMPRIDO" antes de o objetivo ser cumprido.
8. **O pagamento no mesmo herói da preparação**, e uma consequência na partida para o Guardião vencido.
9. **O narrador no lugar do texto de conferência**, e desde já: "vitória" com acento, plural certo ("1 onda", "1 commit"), vírgula decimal, nenhum plural entre parênteses.

## Fora do roteiro, mas grave (para a direção e para o atacante de privacidade)

- [`../../chegada/RETOMAR.md`](../../chegada/RETOMAR.md), como está no commit `89c3475`, já enviado aos dois remotos públicos, traz o nome do dono, frases dele entre aspas, o caminho da pasta pessoal, nomes de empresa e o nome de uma conta.
- Mensagens de commit já públicas trazem o nome do dono (por exemplo `e8f1bdb`, `4455725`, `e8f1066` e `72f18a9`).
- [`../DIRECAO.md`](../DIRECAO.md), linha 16: as horas de jogo do dono.
- Vários documentos da Arena apontam para as provas por caminhos absolutos do disco pessoal.
