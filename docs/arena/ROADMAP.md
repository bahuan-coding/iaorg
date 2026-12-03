# IAORG Arena: o roadmap vivo

A página de entrada de tudo o que falta para a Arena ir do mapa ao lançamento mundial, e ao que vem depois. Escrito em 01/12/2026, por ordem do dono do produto (01/12/2026, 00h35): ele pediu um roadmap de tamanho enorme e que nenhuma equipe ficasse com o desenho pela metade. O estado de cada item foi conferido no repositório entre 00h48 e 01h56 daquele dia e refeito às 06h28, no conserto pedido pela auditoria independente ([`AUDITORIA-2026-12-01-conserto.md`](AUDITORIA-2026-12-01-conserto.md)).

- A direção de jogo, que vale por cima de tudo: [`DIRECAO.md`](DIRECAO.md).
- As equipes, os júris, as réguas e o protocolo do voto: [`equipes/LEIA.md`](equipes/LEIA.md).
- O acervo, por tópico: [`ACERVO.md`](ACERVO.md). O método de trabalho: [`METODO.md`](METODO.md). O contrato entre as peças: [`INTERFACES.md`](INTERFACES.md).

**Em números:** 24 fases, 122 épicos e 633 itens. Hoje (01/12/2026, 11h40): 28 feitos, 87 em obra, 509 a fazer e 9 cancelados.

## Como este roadmap vive

**O que é.** Esta página tem o quadro de estado, a ordem, as próximas equipes e o que só o dono decide. O detalhe de cada fase fica num arquivo em [`roadmap/`](roadmap/): objetivo, o que o dono vê quando a fase fecha, o estado medido, os épicos, os itens, os riscos e o que não fazer.

**Como ler um item.** Cada item é uma linha com nove colunas:

| Coluna | O que diz |
|---|---|
| Código | o nome do item, que nunca muda nem é reaproveitado (`AR-MAPA-012`) |
| O que é | o item em uma frase |
| Depende de | os itens que precisam estar feitos antes |
| Constrói | a equipe que escreve (ou a direção, ou o dono) |
| Vota | a equipe cujo júri julga (ou o dono; "—" quando não há voto) |
| Aceite | o critério, que qualquer pessoa consegue conferir. Os números são alvos da direção, escritos em 01/12/2026 sem medida. A equipe dona confirma ou corrige o alvo na primeira rodada, por escrito. |
| Prova | o que tem que existir para mostrar que passou: foto, medida, teste, gravação; a marca (prova humana) diz que só um ouvido ou um aparelho de verdade confere: ver `equipes/LEIA.md`, seção 7, item 11 |
| Tam | o tamanho: P (um pedaço de uma entrada de equipe), M (boa parte de uma entrada), G (uma entrada inteira, ou mais) |
| Estado | um de quatro: feito, em obra, a fazer, cancelado |

**Os quatro estados.**

- **feito:** aprovado e provado. Depois de 01/12/2026, um item só vira "feito" com o voto do júri aprovado e gravado em `docs/arena/votos/`. Os itens marcados "feito" hoje são os gravados no git antes dessa data, com o commit e o teste na coluna "Prova". Os itens sem júri (coluna "Vota" com "—" ou com o dono) viram "feito" com a prova da própria linha e, quando são do dono, com a decisão dele registrada.
- **em obra:** uma equipe está construindo agora, ou o trabalho foi escrito e falta o voto ou a auditoria. Regra permanente não vira "feito": fica "em obra" enquanto vale (os itens que começam com "Rotina").
- **a fazer:** ninguém começou.
- **cancelado:** não será feito. O motivo fica na linha.

**Quem atualiza.** Só a direção de jogo edita o roadmap. As equipes não editam: dizem na resposta final os códigos do que entregaram. A equipe do acervo confere tudo uma vez por semana e deixa uma linha datada no diário, no fim desta página.

**Quando atualiza.**

1. Ao disparar uma equipe: os itens dela passam de "a fazer" para "em obra".
2. Ao gravar um voto aprovado: os itens passam para "feito", e a coluna "Prova" ganha o caminho do voto.
3. Ao reprovar: os itens seguem "em obra", e o diário da fase ganha uma linha com a nota e as três correções.
4. Ao nascer um item novo (de uma ficha de observação, de uma reprovação, de uma decisão do dono): ele ganha o próximo número livre da fase.
5. A cada atualização: o quadro de estado desta página e os números do topo são refeitos.

**Onde fica a prova.**

| Prova | Onde |
|---|---|
| O voto de cada rodada, aprovado ou reprovado | `docs/arena/votos/<equipe>-rodada-<n>.md` |
| As fotos e gravações de trabalho | fora do repositório, em `/hd/home/obra/iaorg-apoio/fotos/<equipe>/r<rodada>/` |
| As fotos de registro, pequenas | `docs/arena/fotos/` |
| As medidas de desempenho | `docs/arena/DESEMPENHO.md` |
| Os testes | o script no repositório e a saída colada no voto |
| As observações | `docs/arena/observacoes/<tópico>/` |
| O que foi reprovado e por quê | [`ACERVO.md`](ACERVO.md), no tópico de mesmo nome |

**Como uma equipe pega o próximo item.**

1. A direção olha a fila ("As próximas dez equipes", abaixo) e dispara **uma** equipe, com o arquivo dela.
2. A equipe segue o método: lê a direção, o arquivo dela, a fase e o tópico do acervo.
3. Ela pega os itens em que aparece na coluna "Constrói", com o estado "a fazer" e as dependências feitas, na ordem em que estão na fase.
4. Trabalha em rodadas de prova e entrega com os códigos, as provas e o pré-voto.
5. O júri vota. Aprovou: a direção grava no git, envia aos dois remotos e marca "feito". Reprovou: três correções e nova rodada.

**A regra do voto.** Cada equipe tem um júri de quatro olhos, que não construiu. Cada olho dá nota de 0 a 10, com a prova do que viu, numa régua de 8 a 12 critérios. A nota da equipe é a mediana. **Passa com 9,5 ou mais e nenhum voto abaixo de 9.** Abaixo disso, o júri diz as três correções que mais sobem a nota e quem constrói refaz. O protocolo inteiro está em [`equipes/LEIA.md`](equipes/LEIA.md), seções 7 e 8.

**O portão.** Nada vai a público antes de o dono ver e aprovar. O site público está fechado e só ele abre.

## Quadro de estado por fase

Em 01/12/2026, 06h28, depois do conserto da auditoria independente.

| Fase | Frente | Épicos | Itens | Feito | Em obra | A fazer | Cancelado | Quem constrói | O que falta para fechar |
|---|---|---|---|---|---|---|---|---|---|
| [00](roadmap/00-a-espinha-que-ja-existe.md) | A espinha que já existe | 4 | 31 | 16 | 1 | 7 | 7 | direção | limpar a pasta de trabalho e dar destino a cada arquivo pela metade |
| [01](roadmap/01-mapa-e-motor.md) | O mapa e o motor | 10 | 48 | 0 | 30 | 18 | 0 | `mapa` | a rodada 6 (seis acertos de aparência, em [`equipes/mapa-rodada-6.md`](equipes/mapa-rodada-6.md)) e o voto do júri; depois os encaixes, o acabamento e os cinco itens que a comparação com a referência pediu (épico J) |
| [02](roadmap/02-unidades-herois-classes-niveis.md) | As unidades, os heróis, as classes e os níveis | 6 | 34 | 0 | 0 | 34 | 0 | `unidades` | tudo; depende dos encaixes do motor e das regras |
| [03](roadmap/03-partida-e-sistemas.md) | A partida e os sistemas | 5 | 46 | 0 | 46 | 0 | 0 | `partida` | a rodada 2 (densidade, língua do gênero, regra que cabe numa linha) e o voto do júri |
| [04](roadmap/04-dados-reais-ao-vivo.md) | Os dados reais ao vivo | 7 | 38 | 5 | 0 | 33 | 0 | `dados` | terminar o que está pela metade; GitHub, CI, publicação, mana; o servidor da partida |
| [05](roadmap/05-seu-jeito-vira-o-mundo.md) | Seu jeito vira o mundo | 3 | 18 | 0 | 0 | 18 | 0 | `dados`, `partida`, `unidades`, `interface` | a assinatura do pedido e as habilidades que nascem dela |
| [06](roadmap/06-campanha-e-historia-real.md) | A campanha e a nossa história real | 5 | 24 | 0 | 0 | 24 | 0 | `campanha` | o formato, a ferramenta e os dois primeiros capítulos |
| [07](roadmap/07-narrador-melhores-momentos-reprise.md) | O narrador, os melhores momentos e a reprise dirigida | 5 | 28 | 0 | 0 | 28 | 0 | `historia`, `reprise` | a voz, o diretor de câmera e os três minutos que abrem a página |
| [08](roadmap/08-interface-de-espectador.md) | A interface de espectador | 7 | 27 | 0 | 0 | 27 | 0 | `interface` | tudo; depende do motor, das regras e do elenco |
| [09](roadmap/09-interacao.md) | A interação de quem assiste e de quem trabalha | 4 | 19 | 0 | 0 | 19 | 0 | `interface`, `dados`, `unidades` | aplauso, marca, gestos e os limites |
| [10](roadmap/10-trilha-e-som.md) | Trilha e som | 4 | 21 | 0 | 0 | 21 | 0 | `som` | o motor, o tema e um som por lance |
| [11](roadmap/11-desempenho.md) | Desempenho | 6 | 24 | 0 | 0 | 24 | 0 | `desempenho` | medir, orçar e provar no aparelho fraco |
| [12](roadmap/12-privacidade-e-seguranca.md) | Privacidade e segurança | 5 | 31 | 1 | 0 | 30 | 0 | `privacidade` | a lista do que pode, o ataque e o relatório de dedução |
| [13](roadmap/13-versao-interna.md) | A versão interna, com login | 5 | 30 | 0 | 0 | 30 | 0 | `interna` | consertar a porta, conferir de ponta a ponta e pôr o trabalho real do dono |
| [14](roadmap/14-versao-publica.md) | A versão pública | 5 | 27 | 2 | 1 | 24 | 0 | `plataforma` | a montagem da Arena, a ponte, a prévia privada; o portão segue fechado |
| [15](roadmap/15-plataforma-custos-operacao.md) | Plataforma, custos e operação | 5 | 24 | 2 | 1 | 21 | 0 | `plataforma` | a vigia, o passo a passo e os custos confirmados |
| [16](roadmap/16-testes-e-ci.md) | Testes e CI | 5 | 25 | 1 | 0 | 24 | 0 | `testes` | o comando único, os guardas e o ramo conferido |
| [17](roadmap/17-documentacao-e-acervo.md) | Documentação e acervo | 4 | 24 | 0 | 8 | 16 | 0 | `acervo` | a auditoria do que foi escrito hoje; os guias; o registro das decisões |
| [18](roadmap/18-biblioteca-e-codigo-aberto.md) | A biblioteca e o código aberto | 4 | 23 | 1 | 0 | 22 | 0 | `biblioteca` | as decisões do dono (nome e Pull Request); depois o pacote |
| [19](roadmap/19-multiempresa.md) | Multiempresa | 4 | 17 | 0 | 0 | 17 | 0 | `multiempresa` | depois do lançamento |
| [20](roadmap/20-editor-e-comunidade.md) | Editor e mundos da comunidade | 4 | 13 | 0 | 0 | 12 | 1 | `editor` | depois do lançamento |
| [21](roadmap/21-acessibilidade-e-linguas.md) | Acessibilidade e línguas | 5 | 20 | 0 | 0 | 19 | 1 | `acesso` | a prova com ferramenta de verdade; inglês e espanhol |
| [22](roadmap/22-lancamento.md) | Lançamento | 5 | 20 | 0 | 0 | 20 | 0 | `lancamento` | o voto geral, a sessão com o dono e a decisão dele |
| [23](roadmap/23-depois-do-lancamento.md) | O depois do lançamento | 5 | 21 | 0 | 0 | 21 | 0 | várias | depois do lançamento |
| | **Total** | **122** | **633** | **28** | **87** | **509** | **9** | | |

**O estado em uma frase.** A espinha de dados está feita e continua valendo; o mapa novo teve três rodadas (pré-votos de 8,25, 8,8 e 9,15, contra 9,5) e ainda não foi ao júri; o próximo passo do mapa é chamar o júri; todo o resto do jogo está por fazer; o site público está fechado; a versão interna está de pé, mas não responde.

## A ordem

A ordem é a da direção: sete passos, uma equipe por vez. As fases deste roadmap são frentes de trabalho; a tabela diz em que passo cada uma entra e o que o dono vê quando o passo fecha.

| Passo da direção | Fases | O que o dono vê quando o passo fecha |
|---|---|---|
| 1. O mapa e o motor | 00, 01 | o mapa inteiro na tela inteira, votado 9,5 ou mais pelo júri do mapa |
| 2. As unidades e a partida, com dados simulados | 03, 02 | uma partida simulada que ele entende sem explicação: ondas, torres, a suprema, o Guardião |
| 3. A interface de espectador | 08, 09 | a tela que ele conhece, com o que fazer nela, do celular ao telão |
| 4. A história, o narrador e os melhores momentos | 07, 06 | três minutos da nossa história real, assistidos sem tocar em nada |
| 5. A trilha e o som | 10 | a partida acompanhada de ouvido |
| 6. O trabalho real ao vivo | 04, 05, 09, 13, e a segunda passagem de 02, 03, 06, 07 e 08 | o trabalho dele virando partida, na versão interna |
| 7. O voto de todas as equipes; com 9,5 em tudo, o dono vê em privado; só ele abre o portão | 11, 12, 16, 17, 14, 15, 22 (épico A) | a sessão privada: a interna e a prévia da pública |
| Depois do dono | 14 (abrir), 22, 18, 21, 19, 20, 23 | o lançamento, na ordem que ele decidir |

## Índice das fases

| Fase | Código | O que cobre |
|---|---|---|
| [00 · A espinha que já existe](roadmap/00-a-espinha-que-ja-existe.md) | `AR-BASE` | o que está feito, o que ficou pela metade e que destino tem, o que morreu |
| [01 · O mapa e o motor](roadmap/01-mapa-e-motor.md) | `AR-MAPA` | a planta, o terreno, a água, a selva, as construções, a luz, a câmera, os encaixes |
| [02 · As unidades, os heróis, as classes e os níveis](roadmap/02-unidades-herois-classes-niveis.md) | `AR-UNID` | heróis, tropas, habilidades, torres que caem, o Guardião, o mensageiro |
| [03 · A partida e os sistemas](roadmap/03-partida-e-sistemas.md) | `AR-PART` | a tabela "o trabalho vira a partida", linha a linha, e o que falta nela |
| [04 · Os dados reais ao vivo](roadmap/04-dados-reais-ao-vivo.md) | `AR-DADO` | a estação, os hooks do Claude Code, o GitHub, o CI, a publicação, a mana |
| [05 · Seu jeito vira o mundo](roadmap/05-seu-jeito-vira-o-mundo.md) | `AR-JEIT` | a atividade e os pedidos de cada pessoa decidem as habilidades do herói |
| [06 · A campanha e a nossa história real](roadmap/06-campanha-e-historia-real.md) | `AR-CAMP` | os capítulos, os objetivos como partidas, a crônica |
| [07 · O narrador, os melhores momentos e a reprise dirigida](roadmap/07-narrador-melhores-momentos-reprise.md) | `AR-NARR` | a voz, o diretor de câmera, a linha do tempo, os três minutos |
| [08 · A interface de espectador](roadmap/08-interface-de-espectador.md) | `AR-HUD` | o painel do herói, a linha do tempo, o minimapa, o telão, o celular |
| [09 · A interação](roadmap/09-interacao.md) | `AR-INTR` | o que faz quem assiste e quem trabalha |
| [10 · Trilha e som](roadmap/10-trilha-e-som.md) | `AR-SOM` | a trilha adaptativa e um som por lance |
| [11 · Desempenho](roadmap/11-desempenho.md) | `AR-DESE` | o modo leve e o pesado, o aparelho fraco, os orçamentos |
| [12 · Privacidade e segurança](roadmap/12-privacidade-e-seguranca.md) | `AR-PRIV` | o que a pública nunca mostra, o ataque, o vazamento por dedução |
| [13 · A versão interna, com login](roadmap/13-versao-interna.md) | `AR-INTE` | a conferência de ponta a ponta e o trabalho real do dono |
| [14 · A versão pública](roadmap/14-versao-publica.md) | `AR-PUBL` | o portão, os critérios para abrir, o domínio, a primeira visita |
| [15 · Plataforma, custos e operação](roadmap/15-plataforma-custos-operacao.md) | `AR-PLAT` | a publicação por Git, a vigia, quando ninguém trabalha, a conta do mês |
| [16 · Testes e CI](roadmap/16-testes-e-ci.md) | `AR-TEST` | o que a máquina confere a cada mudança |
| [17 · Documentação e acervo](roadmap/17-documentacao-e-acervo.md) | `AR-DOCS` | o acervo por tópico, o método, os guias |
| [18 · A biblioteca e o código aberto](roadmap/18-biblioteca-e-codigo-aberto.md) | `AR-BIBL` | o nome público, as licenças, a relação com o projeto base |
| [19 · Multiempresa](roadmap/19-multiempresa.md) | `AR-MULT` | outras empresas contando a própria história |
| [20 · Editor e mundos da comunidade](roadmap/20-editor-e-comunidade.md) | `AR-EDIT` | as vestes da Arena e, bem depois, plantas novas |
| [21 · Acessibilidade e línguas](roadmap/21-acessibilidade-e-linguas.md) | `AR-ACES` | leitor de tela, teclado, cores, movimento, inglês e espanhol |
| [22 · Lançamento](roadmap/22-lancamento.md) | `AR-LANC` | o que mostrar, a quem e em que ordem |
| [23 · O depois do lançamento](roadmap/23-depois-do-lancamento.md) | `AR-POS` | manter a história viva, mais fontes, mais jeitos de assistir |

## O roteiro antigo: o que continua valendo, o que mudou e o que morreu

O roteiro de dez fases ([`docs/chegada/ROTEIRO.md`](../chegada/ROTEIRO.md)) foi escrito em 30/11/2026, antes de o dono reprovar a versão pública. A direção nova vale por cima dele.

| Fase antiga | Continua valendo | Mudou | Morreu |
|---|---|---|---|
| 1. Os sete mundos | a Arena das Três Rotas | de cenário ao fundo do escritório, ela virou o jogo inteiro (fase 01) | os outros seis mundos como produto (ficam no repositório, sem trabalho novo); a Biblioteca Arcana; a segunda rodada de direção de arte |
| 2. A estação ao vivo | inteira: é a espinha de dados | o hook de git puro e os avisos do GitHub agora têm item (fase 04); a extensão de editor ficou para depois do lançamento (fase 23) | nada |
| 3. A vitrine pública e a visão interna | o retrato saneado por lista do que pode; as telas de ajuste; a auditoria de privacidade | o endereço público passa a abrir a Arena; os objetivos deixam de ser monumentos e viram o Núcleo e as torres | a página antiga como vitrine |
| 4. Personagens com significado | a classe pelo que a pessoa faz; nada de ranking; agentes de IA também | classe e patente viram classe e nível do herói; as marcas de feito viram os itens; a ficha vira o painel do herói | nada |
| 5. A linguagem das coreografias | a câmera de diretor; a reprise do dia; o som original, desligado por padrão | em vez de uma coreografia por mundo, uma língua só: a da partida (fase 03) | o catálogo de coreografias por mundo |
| 6. Editor de mundos e mundos da comunidade | o validador automático; a galeria; a regra de originalidade | a comunidade veste a Arena (vestes), em vez de criar mundos de vários gêneros (fase 20) | o criador de mundos de vários gêneros |
| 7. A biblioteca | o pacote, o componente, a ação para o README, "cole o seu repositório" | o conteúdo é a Arena, não os mundos; o nome precisa ser revisto (fase 18) | nada |
| 8. Alcance | celular, modo leve, acessibilidade, línguas, medir em aparelho de verdade | "times grandes com salas" vira a regra de densidade da partida | o mapa da empresa com salas |
| 9. Segurança e privacidade | inteira | cresce com o vazamento por dedução (fase 12) | nada |
| 10. Lançamento mundial | a documentação em inglês, a demonstração, o vídeo de um minuto | nada sai antes de o dono ver; a ordem passa a ser dono, autor do projeto base, círculo pequeno, Brasil, mundo (fase 22) | o lançamento com data marcada |

Do resto do roteiro antigo: a tabela de times e "os próximos sete dias" morreram com a fila antiga. Das cinco decisões listadas lá, quatro continuam abertas (o nome público, como os nomes aparecem na vitrine, se a estação fica no plugin atual, quando abrir o Pull Request) e uma morreu: qual mundo abre a vitrine. É a Arena.

## As próximas dez equipes, em ordem

Fila indiana: uma por vez. Antes de cada disparo, a direção confere o ritmo de uso da conta (como descreve [`docs/chegada/RETOMAR.md`](../chegada/RETOMAR.md)). Construção em Opus; júri em Fable; coleta em Sonnet ou Haiku.

Antes de qualquer outra equipe, uma entrada curta da `plataforma` fecha `AR-PUBL-009`: é a trava do portão.

| # | Equipe | O que entrega | Só começa quando |
|---|---|---|---|
| 1 | [`mapa`](equipes/mapa.md), passagem 1 (**em obra**) e o [júri do mapa](equipes/mapa-voto.md) | o mapa inteiro com vida simulada. Três rodadas de pré-voto: 8,25, 8,8 e 9,15. Falta o júri: é o próximo passo (`equipes/LEIA.md`, seção 7, item 1) | já começou |
| 2 | [`partida`](equipes/partida.md) | as regras puras, a tabela pública, a fonte simulada, os níveis | depois da terceira rodada do mapa |
| 3 | [`mapa`](equipes/mapa-voto.md), passagem 2 | os encaixes do motor e os estados das construções | o mapa passou no voto e a partida entregou o contrato |
| 4 | [`unidades`](equipes/unidades.md) | heróis, tropas, habilidades, torres que caem, o Guardião, o mensageiro | os encaixes e as regras passaram no voto |
| 5 | [`interface`](equipes/interface.md) | a tela de espectador e as interações de quem assiste | o elenco passou no voto |
| 6 | [`historia`](equipes/historia.md) | o narrador, os anúncios e o glossário dos nomes originais | as regras passaram no voto |
| 7 | [`campanha`](equipes/campanha.md) | o formato dos capítulos e os dois primeiros capítulos da nossa história | o narrador passou no voto |
| 8 | [`reprise`](equipes/reprise.md) | o diretor de câmera, a linha do tempo e os melhores momentos | o elenco, a interface e o narrador passaram no voto |
| 9 | [`som`](equipes/som.md) | a trilha da Arena e um som por lance | a reprise entregou as marcas de corte |
| 10 | [`dados`](equipes/dados.md) | o trabalho real chegando à partida: estação, GitHub, CI, publicação, mana | as regras passaram no voto |
| 11 | segunda passagem de [`partida`](equipes/partida.md), [`unidades`](equipes/unidades.md), [`reprise`](equipes/reprise.md), [`interface`](equipes/interface.md) e [`campanha`](equipes/campanha.md), uma por vez, nesta ordem (a linha do tempo na tela depende do ao vivo na reprise) | o que só fecha com os dados e com a reprise: "seu jeito vira o mundo" (fase 05), a interação (fase 09), a linha do tempo e a câmera do diretor na tela (`AR-HUD-005`, `010` a `013`, `016` a `020`, `026`), o ao vivo na reprise (`AR-NARR-012`), os objetivos como partidas (`AR-CAMP-012`, `013`, `016`, `017`, `019`, `021`, `022`) | `dados` passou no voto |

**Depois das dez:** [`interna`](equipes/interna.md) (a versão com login, com o trabalho real do dono); a passagem 3 do mapa; [`desempenho`](equipes/desempenho.md); [`privacidade`](equipes/privacidade.md); [`testes`](equipes/testes.md); [`acervo`](equipes/acervo.md); [`plataforma`](equipes/plataforma.md); a segunda passagem da `privacidade` (`AR-PRIV-004`, `017`, `018`, `020`, `021`, `022`, `029` e `030`, que dependem da plataforma e dos testes); o voto geral; e a sessão privada com o dono. Só depois dele: [`acesso`](equipes/acesso.md), [`biblioteca`](equipes/biblioteca.md), [`lancamento`](equipes/lancamento.md), [`multiempresa`](equipes/multiempresa.md) e [`editor`](equipes/editor.md).

Duas coisas não esperam a vez, porque são coleta e auditoria: a cada equipe que fecha, as quatro cenas de desempenho são medidas e o atacante de privacidade tenta tudo o que tem superfície pública.

## O que só o dono decide

A recomendação vem primeiro. Nada disso anda sem ele.

| # | Decisão | Recomendação | Alternativa | Item |
|---|---|---|---|---|
| 1 | Quando abrir o Pull Request para a `main` do projeto base | só depois de ele ver a Arena em privado e aprovar; até lá, o ramo segue enviado aos dois remotos | abrir já, como rascunho, só a espinha de dados (estação e vitrine, que têm testes), para o autor acompanhar | `AR-BIBL-002` |
| 2 | O nome público da biblioteca | decidir na fase 18, com o autor do projeto base, e não reservar nada agora; quando decidir, um nome que diga "arena", porque o plano agora é um mapa só | manter `@iaorg/mundos`, proposto quando o plano era de vários mundos | `AR-BIBL-013` |
| 3 | O que aparece na versão pública | só a lista do que pode: classe no lugar do nome, nível, tipo e tamanho de cada lance, rota sem nome, progresso e mana em faixas; sem título de objetivo; com alguns minutos de atraso; o Guardião só para auditoria planejada, nunca um incidente ao vivo | primeiro nome no lugar da classe, só de quem aceitar; ao vivo sem atraso | `AR-PRIV-005`, `AR-PRIV-008`, `AR-PRIV-010` |
| 4 | O domínio | um subdomínio de um domínio que ele já tem, decidido na hora de abrir (custo zero); domínio próprio só no lançamento mundial | um domínio novo desde já | `AR-PUBL-018` |
| 5 | Abrir o portão | só com todos os critérios de `AR-PUBL-002` conferidos e depois das duas sessões privadas (a interna e a prévia da pública) | — | `AR-PUBL-003` |
| 6 | Entrar com a conta na linha de comando do Claude Code desta máquina | fazer uma vez: destrava a prova real da estação. Enquanto não fizer, a prova usa o hook de git puro | não fazer e ficar só com o hook de git | `AR-BASE-031` |
| 7 | A mensagem ao autor do projeto base | só depois de ele ver a Arena; o rascunho antigo segue suspenso | mandar antes, só para avisar que o ramo existe | `AR-BIBL-005` |
| 8 | Quando o time entra (um servidor sempre no ar, a versão 2 dos custos) | depois de ele ver e aprovar a versão interna | ficar na versão enxuta até o lançamento | `AR-INTE-028` |
| 9 | Baixar mais modelos, se o mapa pedir | só se o júri do mapa apontar uma falta que os três pacotes autorizados não cobrem, pacote por pacote, com a licença conferida | fazer por código o que faltar | fase 01 |
| 10 | Qual é a "nossa história" que vai a público | só a história deste projeto, tirada do repositório, que já é público; o trabalho real das empresas do dono fica só na interna | levar também o ao vivo do trabalho real, saneado, de uma empresa que ele escolher | `AR-CAMP-006`, `AR-CAMP-007`, `AR-INTE-018`, `AR-PUBL-013` |
| 11 | Contar em público que a primeira versão foi reprovada | contar, na língua do jogo, sem citar ninguém | não contar | `AR-CAMP-011` |
| 12 | Não existe derrota: o nosso Núcleo nunca cai, herói não cai, o fim sem vitória é trégua | manter | as nossas torres caem quando a falha fica aberta | `AR-PART-028`, `AR-PART-029`, `AR-PART-032` |
| 13 | O protocolo do voto: pré-voto de quem construiu; nota de cada olho pela média dos critérios, com trava; prova de máquina e prova humana; doze júris além dos sete da direção | manter, com os consertos da auditoria | só os sete júris da direção votam, cada pessoa com a nota dela | `equipes/LEIA.md`, seção 7 |
| 14 | Que modelo constrói e que modelo julga | conferir com a ordem vigente do dono sobre modelos; a regra de hoje veio do ponto de retomada, não da direção | — | `equipes/LEIA.md`, seção 6 |
| 15 | O roadmap, a lista de decisões e a ordem do lançamento ficam neste repositório, que é público e é do autor do projeto base | manter o roadmap; levar para fora do repositório esta tabela e a fase 22 | manter tudo aqui | `AR-DOCS-003` |

## Diário do roadmap

- 01/12/2026: escrito, com as 24 fases, as equipes, o acervo, o método e o contrato. Estado conferido no repositório entre 00h48 e 01h56. Falta a auditoria independente e a gravação no git.
- 01/12/2026, cerca de 01h30: primeira entrega do mapa; o voto de quem construiu deu 8,25 e não passou ([`votos/mapa-rodada-1.md`](votos/mapa-rodada-1.md)).
- 01/12/2026, 02h00: roadmap, equipes, acervo, método e contrato gravados no git (`d056cb5`), antes da auditoria independente.
- 01/12/2026, 02h41: segunda rodada do mapa; pré-voto 8,8, não passou ([`votos/mapa-rodada-2.md`](votos/mapa-rodada-2.md)). Passagem 1 gravada como "em obra" (`2c9596f`).
- 01/12/2026, 05h20: terceira rodada do mapa; pré-voto 9,15, não passou ([`votos/mapa-rodada-3.md`](votos/mapa-rodada-3.md), `d866bdd`). Terceira reprovação seguida.
- 01/12/2026, 06h16: auditoria independente ([`AUDITORIA-2026-12-01.md`](AUDITORIA-2026-12-01.md)): VOLTA, nota 7,4.
- 01/12/2026, 06h32: conserto da auditoria aplicado pela direção ([`AUDITORIA-2026-12-01-conserto.md`](AUDITORIA-2026-12-01-conserto.md)): a trava do portão vem antes da fila; a fila fecha (prova por programa); o voto geral exige a campanha, o "seu jeito" e a interação; a prova humana tem regra; 628 itens. Falta a segunda auditoria.
