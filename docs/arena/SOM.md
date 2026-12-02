# A trilha e o som da Arena

Rodada 1 da equipe de trilha e som, fechada em 01/12/2026, 21h40. Régua: [`equipes/som.md`](equipes/som.md). Direção: [`DIRECAO.md`](DIRECAO.md) (a seção do topo, de 01/12/2026, 21h20: as mecânicas são as nossas ações).

**Ninguém ouviu nada disto.** Tudo o que está abaixo foi medido por máquina. O ouvido é do dono do produto: a prova humana está pendente em cada critério que depende de ouvir (seção 9).

## 1. O que existe

Nenhum arquivo de som, nenhuma amostra, nenhum instrumento de terceiros: tudo é síntese, número a número.

| Arquivo | O que faz |
|---|---|
| `public/arena/som/motor.js` | o motor: lê os lances, decide as camadas da música, põe as vozes nos dois barramentos (música e efeitos), sala, cola, limitador. Puro: roda igual no navegador e no Node, amostra por amostra, em qualquer tamanho de bloco. |
| `public/arena/som/partitura.js` | o tema, as quatro seções, o respiro, as camadas, as deixas de vitória e de trégua e as variações por volta. |
| `public/arena/som/lances.js` | um motivo por lance do jogo (`SONS`), os momentos com hora própria (as quedas, os fogos) e o motivo de cada uma das nossas ações (`ACOES_SOM`). |
| `public/arena/som/instrumentos.js` | 39 instrumentos por síntese (cordas de serras, flauta com sopro, metal com filtro que abre, coro de formantes, harpa de corda dedilhada, sinos de parciais, tambores que afundam, ruído filtrado, grãos, FM). |
| `public/arena/som/dsp.js`, `teoria.js`, `espaco.js` | filtros, envelope, sala por rede de atrasos, limitador; modos e graus; posição e distância do lance na tela. |
| `public/arena/som/processador.js` | o motor dentro do AudioWorklet (o teste 9 prova que dá as mesmas amostras). |
| `public/arena/som/index.js` | `instalar(arena)`: liga o som à página. Começa mudo, liga no primeiro toque, para com a aba escondida, lembra a escolha. **Ainda não está ligado em `main.js`** (seção 10). |
| `scripts/som-render.mjs` | o motor fora do navegador: escreve WAV, mede (BS.1770, pico verdadeiro, estalos), gera as prévias e a trilha do vídeo v4 da partida simulada. |
| `scripts/test-som.mjs` | 48 testes, todos passando (saída da rodada em `/hd/home/obra/iaorg-apoio/som/r1/testes-som.txt`). |

## 2. A ficha do tema

1. **Tom e andamento:** ré dórico, 90 batidas por minuto, compasso de quatro.
2. **A cabeça:** Ré, Lá (a quinta que sobe), Si (a sexta maior, a cor do dórico), Lá; depois Sol, Lá, Si sustentado sobre Sol maior. É o nosso lado.
3. **O lado deles:** o mesmo desenho em ré frígio (Mi bemol e Si bemol). Com o Guardião, o bordão ganha o trítono.
4. **Seções de oito compassos:** A (exposição), B (a cabeça uma terça acima), C (o rio: pedal em Lá, arpejos, só fragmentos da melodia), D (retorno: a cabeça invertida, depois inteira, e a cadência do quarto grau maior para o primeiro). A cada três voltas, depois do rio, quatro compassos de respiro só com o chão.
5. **Fim:** vitória em ré maior e trégua em ré mixolídio, três compassos cada, que tomam o lugar da música.

## 3. Como a trilha segue os atos e os lances

**Três camadas verticais, sempre no mesmo compasso.** A calma (bordão, cordas, harpa, a melodia revezando flauta, celesta e harpa clara, e gotas) toca sempre. A tensão (o baixo em 3+3+2, tambores graves, trompas baixas, cordas em trêmulo) entra quando há tropas adversárias abertas, com o Guardião ou com o mensageiro correndo. O clímax (taiko, caixa, metais com o tema, cordas em semicolcheias, prato; no Núcleo, coro) entra nos lances grandes.

**Os cinco estados da régua:**

| Estado | Quando | O que muda |
|---|---|---|
| calmaria | nada aberto | só a calma, em dórico |
| marcha | o mensageiro corre (até a chegada, 7,35 s) | a tensão em dórico, sem inimigo |
| confronto | tropas adversárias abertas | a tensão, e a música vira frígio no compasso seguinte |
| Guardião | um Guardião em campo | tensão máxima, frígio e o trítono no bordão |
| vitória ou trégua | o Núcleo cai, ou a partida fecha sem vencedor | a deixa de três compassos |

**A passagem é no tempo, nunca no meio.** O que sobe entra no próximo tempo, numa rampa de um tempo; o que desce sai no próximo compasso, numa rampa de um compasso. Desde esta rodada as rampas são em curva suave (partem e chegam com inclinação zero). No corte de cena, as duas no próximo tempo.

**Os lances grandes batem com a tela.** A torre: aviso de 1,5 s (a subida de ruído e a música abrindo espaço), racha na queda e bate 1,85 s depois, quando o clímax entra na mesma amostra. O Guardião vencido: o clímax entra quando ele desmorona (1,8 s, com a câmera lenta do elenco). A suprema: o clímax entra no mesmo instante. O Núcleo: a deixa da vitória entra na queda e os fogos depois. Na subida para a batida, a melodia, a harpa e os tambores se calam (o vazio antes do estrondo).

**Dia e noite, mana e pausa.** A noite é a mesma música com outro timbre (brilho medido de 1248 para 1090 Hz). Com a mana baixa a música afina (−25,7, −26,2 e −29,2 LUFS para cheia, baixa e vazia). Na pausa da empresa só o chão toca.

**Posição, distância e prioridade.** O que está à esquerda da câmera soa à esquerda; o que está longe soa baixo, com um piso: o frequente pode quase sumir (12%), o raro nunca (55%). Três prioridades: 0 (frequente, −12 dB, o primeiro a sair quando falta voz), 1 (normal, −7 dB), 2 (raro, −3 dB, nunca cortado, abaixa a música enquanto soa). O teto é de 48 vozes no modo leve e 72 no pesado; o raro rouba a voz mais velha de menos prioridade, numa descida suave de 12 ms.

**As nossas ações também mudam o som, não só a tela.** Cada tipo de ação do contrato (`public/arena/partida/acoes.js`) tem o seu motivo, na escala da trilha, com prioridade e intervalo próprios (o voto de um juiz não cala a ordem do dono que chega junto). Quem manda e quem julga é raro e passa por cima da música; o trabalho miúdo quase não se ouve. A música ainda não muda de camada com as ações (só com os lances do jogo): fica para a rodada 2, depois que o roteiro der a cena de cada ação.

## 4. Os motivos

### As nossas ações (lance `acao`)

| Ação | Prioridade | O motivo | A ideia |
|---|---|---|---|
| `ordem` | 2 | trompas graves na quinta que cai (Lá a Ré) e um gongo grave; com voz, o coro em "o" dobra; ordem longa ganha uma terceira nota | a voz desce sobre a praça |
| `reacao` aprova | 2 | arpejo claro de harpa até a oitava, sino e coro, em ré maior | o sol abre sobre a obra |
| `reacao` reprova | 2 | dois baques graves com rumor e duas batidas de bigorna na segunda menor | o chão treme; a obra volta para a forja |
| `reacao` pede mais | 1 | três notas de trompa que sobem e não resolvem | a pergunta que fica no ar |
| `plano` abre / passo / fecha | 1 / 0 / 1 | uma nota curta de cordas por passo, até seis; um ping no grau do passo; a cadência do quarto ao primeiro na harpa | os passos acendem um a um |
| `convocacao` | 1 | um golpe de tom por especialista (até seis) e o chamado de quinta da trompa | o tambor da reunião e a direção chamando |
| `equipe_volta` | 1 | marimba que sobe (entregou), desce no lado deles (caiu) ou fica (parcial) | a volta traz o resultado |
| `juri` voto | 1 | madeira na altura da nota | a placa erguida |
| `juri` fecha | 2 | aprovado: taiko, prato e o acorde das trompas; refaz: taiko e cordas curtas que descem no lado deles | o marco cai, ou a obra volta |
| `captura` | 0 | obturador seco (aro e chimbal); pronta, um ping alto; na fila, mudo | o drone fotografa |
| `medida` | 0 | um apito que sobe e para: na quinta (certo) ou na segunda menor (fora) | a régua varre o quadro |
| `teste` | 1 | três notas curtas que sobem (tudo passa) ou descem no lado deles (alguma falha) | os alvos acendem ou apagam |
| `envio_git` | 1 | dois brilhos, um na borda esquerda e outro na direita; falha, um só e grave | dois faróis nas bordas do mapa |
| `energia` | 0 | areia fina e um sino: grave quando o ritmo segura, agudo quando solta | a ampulheta |
| `troca_de_conta` | 1 | o sino que cai e o brilho que sobe | o cristal vazio, o cristal cheio |
| `entrega` | 2 | quatro toques que aceleram e a chegada da trompa na oitava | o mensageiro corre até o dono |
| `recado` | 0 | três notas de flauta, a do meio mais alta | o arauto |
| `portao` | 2 aberto, 1 os outros | aberto: a madeira range e o arpejo sobe; fechado: baque e pedra; interno: duas batidas | o portão da base |
| `interacao_negocio` | 1, enviada 2 | chega: selo (ping e aro); na equipe: madeira; resposta: flauta; aprovada: sino; enviada: o brilho que sobe; recusada: desce | a carta selada, que só sai com o OK do dono |

### Os lances do jogo

Os sete tipos de onda têm cada um o seu timbre (celesta, marimba, madeira, harpa clara, sino, flauta, harpa grave) e o mesmo volume entre si; as tropas adversárias são as trompas graves na segunda menor sobre tambor; o abate é caixa, taiko e arpejo claro; a habilidade cresce com a energia e a escala, com o desenho da família do pedido; a suprema é o acorde das trompas, o coro e o arpejo; a torre tem aviso, racha e batida; o Guardião é água, rumor, taiko e o trítono; o mensageiro é o chamado de trompa. Mudos de propósito, com o motivo escrito no código: `heroi_trabalha`, `heroi_descansa`, `trabalho_longo` (frequentes demais), `torre_cai`, `nucleo_cai` e `partida_fim` (o som vem da queda ou da deixa). A tabela completa, com notas e graus, é `public/arena/som/lances.js`.

## 5. Como reproduzir

```sh
node scripts/test-som.mjs                       # os 48 testes (cerca de um minuto)
node scripts/som-render.mjs --video --previas   # a trilha do vídeo v4, o vídeo com som e todas as prévias
node scripts/som-render.mjs --previas[=pasta]   # o tema, as camadas e cada som de lance, em WAV
node scripts/som-render.mjs --lista=l.json --saida=x.wav   # qualquer lista de lances
node scripts/som-render.mjs --medir=x.wav       # sonoridade, picos e a medida do ffmpeg
```

As saídas vão para a pasta de apoio da obra, fora do repositório (`IAORG_APOIO` muda o lugar; o padrão é `/hd/home/obra/iaorg-apoio`), em `som/r1/`. A trilha do vídeo refaz, quadro a quadro, o que a página fez em cada trecho da gravação v4, com a partida do commit `bd3ffb3` (a da hora da gravação). O vídeo com som junta essa trilha à imagem com ffmpeg, sem recodificar a imagem.

## 6. As medidas (rodada 1, 01/12/2026, 21h39)

**A trilha do vídeo v4** (73 s, masterizada para −15 LUFS e teto de −1,5 dBTP):

| Medida | Valor |
|---|---|
| sonoridade integrada | −15,08 LUFS (ffmpeg: −15,1; faixa 5,8 LU) |
| curto prazo máximo / momentânea máxima | −9,98 / −8,76 LUFS |
| pico de amostra / pico verdadeiro | −1,5 / −1,5 dBFS (ffmpeg no MP4: −1,3) |
| amostras cortadas | 0 |
| limitador | até −5,8 dB; 3,3 s acima de 1 dB, 0,7 s acima de 3 dB |
| vozes | 1186 tocadas, pico de 69; cortadas por prioridade 2/3/0 (nenhuma rara); 9 roubadas |
| estalos nas emendas (medida 2) | 0 em 684 emendas |
| estalos (medida 1, a antiga) | 17 em 684 (eram 18 antes das rampas suaves; seção 7) |
| custo | 25 vezes mais rápido que o tempo real nesta máquina |

**O tema e as camadas** (cada um levado a −15 LUFS; depois os três ao mesmo ganho, para comparar):

| Trecho | LUFS | pico verdadeiro | ao mesmo ganho |
|---|---|---|---|
| tema (volta inteira, com o clímax e a vitória, 97 s) | −15,04 | −1,5 | |
| calma (60 s) | −15,00 | −1,75 | −19,0 LUFS |
| tensão (60 s) | −15,07 | −1,5 | −16,7 LUFS |
| clímax (60 s) | −15,05 | −1,5 | −14,6 LUFS |
| Guardião (30 s) | −15,11 | −1,5 | |

Ao mesmo ganho, a calma fica 4,4 dB abaixo do clímax: de propósito (o clímax tem que se destacar), e a calma é a que toca o dia inteiro.

**Os sons de lance**, cada um sozinho no ganho do vídeo: os raros de −10 a −19 LUFS (suprema −9,9; ordem do dono −14,5; júri aprovado −13,2; queda da torre −16,4), os normais de −19 a −30, os frequentes de −30 a −44 (captura −43,8; passo do plano −42,3). Nenhum par dos 65 sons comparados tem a mesma assinatura (duração, altura e brilho). Tabela inteira: `/hd/home/obra/iaorg-apoio/som/r1/medidas-previas.json`.

**A partida de dez minutos** (100 lances, 22 raros): nenhuma voz rara cortada pelo teto (cortadas 10/0/0, roubadas 3, pico de 51 vozes); pico antes da masterização −0,87 dBFS; custo 2,7% de um núcleo no modo leve, nesta máquina. **Não medido:** o aparelho fraco.

**Não cansa:** em 60 minutos de calma gerados fora do tempo real, nenhuma janela de 8 compassos volta igual, e a de 4 compassos (10,7 s) volta uma vez só, 32,5 minutos depois. O limite escrito nesta rodada: nenhuma janela de 4 compassos volta antes de 20 minutos nem mais de duas vezes por hora; nenhuma de 8 volta.

## 7. Os estalos: o que foi achado e o que mudou

A primeira parte da rodada acusou 18 estalos audíveis no vídeo, os piores em "sai baixo" e no corte da suprema, com salto de 18 dB no agudo. A investigação desta parte:

1. **A medida 1 acusava o ciclo da trompa.** Nos instantes acusados, a energia acima de 6 kHz, em fatias de 0,5 ms, tem um pico a cada período de uma nota de metal (a serra do metal brilhante, que é o timbre, não uma emenda). A prova: calando só a trompa, o pico sobre a mediana nos mesmos três instantes cai de 21, 19 e 21 dB para 9, 13 e 8 dB; calar qualquer um de outros 13 instrumentos muda no máximo 1,6 dB. A trompa sozinha, numa nota longa, em 200 instantes quaisquer: a medida 1 acusa 61 estalos (teste 12).
2. **O resto era o brilho de um ataque logo antes.** Nos outros acusados (marimba roubada, celesta e harpa que saem), uma harpa ou cordas curtas tinham atacado de 9 a 20 ms antes; a medida comparava o agudo do ataque com a mediana do silêncio de antes.
3. **O motor antigo, medido pela medida nova, já dava 0.** As rampas não eram a causa. Mesmo assim, o motor mudou onde havia quina: o roubo de voz desce numa curva suave de 12 ms (era uma reta de 8 ms), as rampas das camadas são curvas suaves (eram retas, a mais curta de 10 ms), e as solturas retas da harpa, da nota abafada e da subida de ruído viraram curvas.

**A medida 2** (a que vale daqui em diante, `estalos` em `scripts/som-render.mjs`): a emenda estala quando o agudo do 1,5 ms seguinte passa 12 dB acima do agudo de antes (de 40 a 5 ms antes) **e** do de depois (de 5 a 40 ms depois), cada lado pela mediana dos máximos de 1,5 ms. Um estalo é um pico isolado; um ataque continua depois e o ciclo de um metal está dos dois lados.

**O limite da medida 2, dito com todas as letras: ela ouve menos que a medida 1.** A prova põe, em cada uma de 227 emendas da própria trilha, uma voz falsa (senoide de 110 a 880 Hz, 6 dB abaixo da mistura ali) e mede três finais:

| Voz falsa | corte seco pego | entrada seca pega | saída suave (12 ms) acusada |
|---|---|---|---|
| −6 dB, medida 2 | 52% | 52% | 0% |
| −6 dB, medida 1 | 71% | | 2,6% |
| −12 dB, medida 2 | 29% | 28% | 0% |
| −12 dB, medida 1 | 55% | | 2,6% |

O corte seco que a medida não pega cai onde a mistura já é brilhante; parte dele o ouvido também não pegaria, e parte pegaria. Por isso a prova de que as emendas do motor não estalam não depende só da medida na mistura: o teste 12 rouba sete instrumentos sustentados no meio da nota, sozinhos, e mostra que a descida de 12 ms não estala, no começo nem no fim, enquanto o corte seco da mesma voz estala em seis dos sete (o coro, de formantes, quase não tem agudo). Num limiar de 6 dB em vez de 12, a medida 2 pegaria 70% dos cortes secos e acusaria 15 das 677 emendas reais (2,2%); as duas piores são do tipo do item 2, as outras não foram conferidas uma a uma.

## 8. Parecer de originalidade

O tema foi escrito para este mapa a partir de uma regra (a sexta maior do dórico como cor do nosso lado, a segunda menor do frígio como a do lado deles), não a partir de obra nenhuma. A progressão das seções é diatônica e comum; a cadência do quarto grau maior para o primeiro é a assinatura do modo dórico, não de uma obra. Os motivos das ações nasceram da imagem que a direção pediu para cada ação (a voz que desce, o sol que abre, a bigorna da forja, os dois faróis, a areia da ampulheta) e usam os graus da trilha. Os timbres vêm de receitas de síntese genéricas (serras desafinadas, corda dedilhada, parciais inarmônicos, tambor que afunda). Nenhum trecho foi conferido de ouvido contra obras existentes: essa conferência é humana e está pendente.

## 9. O que só o ouvido confere, e não foi conferido

- Se o tema é reconhecível em dez segundos e combina com o mapa (critério 1).
- Se a sessão longa cansa ou irrita (critério 2): a medida só prova que não há trecho igual voltando.
- Se a troca de estado soa sem tranco (critério 3): a medida prova que ela cai no tempo e no compasso.
- Se o dono, de olhos fechados, liga oito de dez sons ao lance certo (critério 4), incluindo os motivos das ações, que são novos nesta parte.
- Se nada embola nos lances juntos e se os 17 restos da medida 1 e os cortes que a medida 2 não pega são mesmo inaudíveis (critério 5).
- Se algum trecho lembra obra existente (critério 8).
- O vídeo com som (`partida-simulada-v4-com-som.mp4` e a cópia leve) foi gerado de novo e medido, não ouvido.

## 10. O que falta

- **Ligar o som na página:** `index.js` está pronto e testado com um navegador de mentira, mas `main.js` ainda não o importa. É da equipe do elenco (uma linha, `import('./som/index.js')`, e o botão de som na barra).
- **`scripts/ouvir-arena.mjs`** (a régua pede o Chrome sem tela): não feito, pela regra de máquina desta noite (só o elenco abre navegador). `som-render.mjs` faz a mesma conta fora do navegador, com o mesmo motor; o teste 9 prova que o processador do navegador dá as mesmas amostras.
- **As ações na música:** os motivos existem; a camada da música ainda não reage às ações (por exemplo, o júri que reprova abrindo a tensão). Espera o roteiro dar a cena de cada ação.
- **A partida de demonstração com ações:** o vídeo v4 foi gravado antes das ações existirem; nenhuma trilha de vídeo tem ainda os motivos das ações em contexto, só as prévias isoladas (`som/r1/lances/acao_*.wav`).
- **O aparelho fraco:** o custo foi medido só nesta máquina.
- **Rodadas 2 a 5** da régua.
