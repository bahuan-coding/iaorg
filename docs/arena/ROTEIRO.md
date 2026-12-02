# A bíblia do roteiro da Arena

Escrita em 01/12/2026 pelo roteirista-chefe, com um diretor de câmera de transmissão e um assistente de continuidade, sob a direção nova do dono do produto (topo de [`DIRECAO.md`](DIRECAO.md)): **as mecânicas da Arena são as nossas ações; o gênero de três rotas é o palco; a direção entra no jogo como personagem.** Vale para todos os times que põem alguma coisa na tela.

Este arquivo vai para o git, que é público: aqui ninguém tem nome, a empresa não tem marca e nenhum fato tem hora. As pessoas aparecem pelo papel (o dono do produto, o fundador, a direção, as equipes, os júris). O episódio com os nomes, a marca e as horas fica só na pasta local da partida, fora do git.

O que este roteiro responde às três auditorias do roteiro anterior e ao júri do roteiro (rodada 1, notas 7, 7, 6 e 6, reprovado; [`votos/roteiro-juri-rodada-1.md`](votos/roteiro-juri-rodada-1.md) e [`votos/roteiro-juri-rodada-1-espectador.md`](votos/roteiro-juri-rodada-1-espectador.md)) está em [`roteiro/RESPOSTAS.md`](roteiro/RESPOSTAS.md). Esta é a revisão 1.

## Em uma frase

Quem assiste vê uma empresa de pagamentos de verdade trabalhando com uma direção de IA e equipes de agentes: o dono manda, a direção planeja e chama as equipes, as equipes constroem, os júris julgam, e nada sai sem o dono. O mapa de três rotas é o estádio onde isso acontece. A Arena existe para que quem é de fora conheça a empresa por dentro; por isso o que está em jogo em cada episódio é sempre um passo real da empresa, e o primeiro passo é abrir a própria Arena ao público.

## 1. O catálogo das nossas ações

O coração do roteiro. Cada ação real da empresa vira uma mecânica com nome próprio, lugar no mapa, personagem e regra. A mecânica do gênero (onda, torre, rio) nunca ocupa a câmera sozinha: ela é a consequência visível, no fundo, de uma ação nossa.

Cada ficha diz:

- **Cena:** o que se vê, onde e quem faz.
- **A linha que explica:** o texto curto que aparece na primeira vez que a ação surge no episódio. Da segunda vez em diante, a ação só se mostra.
- **Câmera e narrador:** como se filma e o que a voz diz.
- **O fato que dispara:** o envelope do contrato dos dados (topo de `DIRECAO.md`) e o que ele leva.
- **Nunca aparece:** o que fica fora da tela em qualquer versão.

### 1.0 O Balcão (o que a empresa faz)

- **Cena:** do lado de fora do Portão, no limite do mapa, o **Balcão**: a loja de um cliente da empresa. Um cartão passa na maquininha; o dinheiro da venda volta para a loja na hora, antes do prazo, com o pictograma da marca. É a única cena que mostra o negócio, e não o trabalho por dentro.
- **A linha que explica:** a frase do que a empresa faz, numa linha, aprovada pelo dono (na versão pública, sem o nome da empresa até o dono aprovar).
- **Câmera e narrador:** 4 s com tempo próprio, logo depois da abertura fria, e o escudo de volta no último quadro do fecho. O narrador diz a frase da empresa e nada mais.
- **O fato que dispara:** nenhum, enquanto não houver dado: é ilustração, marcada "ilustração" no canto (regra 18). Quando houver `interacao_negocio` (1.17) ou um número agregado de venda que o dono autorize, o Balcão passa a mostrar o fato, com hora.
- **Nunca aparece:** loja, cliente, valor, taxa, prazo ou número real que o dono não tenha autorizado.

### 1.1 A Voz (a ordem do dono)

- **Cena:** o dono está no **Mirante**, o terraço no canto mais alto da nossa base, acima da Fonte, e não sai de lá (regra 20). Ele ergue o celular (é o gesto dele: a ordem vem do celular); a Voz desce do Mirante como um anel de luz que rola degraus abaixo até a **Praça**. No mastro da Praça sobe o **Estandarte da Ordem**: a altura é a energia da mensagem; a borda (fina, dupla, coroada) é a escala (pequena, média, épica); o emblema bordado é a intenção (criar, melhorar, revisar, consertar, lançar, explorar, conversar). Na versão interna, o rosto do dono aparece no alto do quadro.
- **A Voz Forte:** só a energia decide: de 0,75 para cima. A tela inteira escurece por meio segundo, o anel de luz atravessa o mapa inteiro e todas as oficinas viram para o Mirante, com 3 s de aviso antes (o dono se levanta). A escala épica não faz Voz Forte: coroa a borda do Estandarte e mais nada. Uma leitura só, para a tela, o narrador e a partida. A Voz Forte não é a suprema do gênero: não tem golpe, alvo nem dano.
- **A linha que explica:** "O dono manda pelo celular, muitas vezes por voz. A tela mostra a força e a intenção da ordem, nunca o texto."
- **Câmera e narrador:** na Voz Forte, corte para o Mirante 3 s antes (o dono se levanta: é o aviso); na Voz comum, sem aviso. A câmera desce com o anel até a Praça e para na direção, que recebe. O narrador diz quem mandou, a força e a intenção ("ordem de criar, escala épica"), e o que a direção faz em seguida. Nunca o que foi pedido.
- **O fato que dispara:** `ordem`: a assinatura da mensagem digitada (energia de 0 a 1, escala, intenção), calculada na máquina.
- **Nunca aparece:** o texto da mensagem, um trecho dele, um resumo dele ou uma paráfrase. Também não aparece se foi voz ou texto, se a assinatura não guardar isso.

### 1.2 O Veredito (a reação do dono a uma entrega)

- **Cena:** depois de uma Entrega (1.14), o dono no Mirante, com a peça nas mãos. Três desfechos:
  - **Sol:** aprova. As nuvens abrem sobre a oficina que fez a peça; a peça vai para o pedestal da Praça.
  - **Tremor:** reprova. O chão racha do Mirante até a oficina; a peça volta à Forja; as tropas adversárias saem do quartel deles nas rotas atingidas (a força vem da energia da reação).
  - **De novo:** pede mais. O Estandarte da Ordem sobe sobre a mesma peça, e ela desce de volta à oficina que a fez.
  - **Silêncio:** o dono recebeu e não respondeu ainda. O Mirante fica quieto; nada abre, nada treme; a peça fica ao lado dele. O Silêncio não é desfecho: é a espera, e todo Silêncio mostrado num episódio paga no Veredito que veio, com a hora e a demora ("duas horas e meia depois"). Se a reação não veio até o fim do episódio, o Silêncio é o gancho.
- **A linha que explica:** "O dono vê o que foi feito e decide: aprova, reprova ou pede mais."
- **Câmera e narrador:** plano do Mirante, depois o efeito, depois a oficina. A encenação segue a energia da reação: aviso de 3 s e efeito grande só de 0,75 para cima; abaixo disso, sem aviso, o Estandarte baixo. O narrador diz o desfecho, a demora e o que acontece com a peça.
- **O fato que dispara:** `reacao`: a primeira mensagem do dono depois da entrega, classificada na máquina numa opção de lista (aprova, reprova, pede mais), com a energia.
- **Nunca aparece:** o que o dono disse, nem o motivo da reprovação em palavras dele. O motivo, quando a direção o escreveu num documento público, entra por papel e por tema ("o cenário, a interação, o processo"), nunca por citação.

### 1.3 O Quadro (o plano da direção)

- **Cena:** na Praça, ao lado do mastro, a direção ergue um **Quadro** de pedra, de pé. Cada passo do plano é um sulco apagado; o passo em curso pulsa; o passo feito acende em ouro. Quando o plano muda, o Quadro se reordena à vista (os sulcos deslizam), e quem assiste vê que o plano mudou.
- **A linha que explica:** "A direção transforma a ordem num plano de passos."
- **Câmera e narrador:** o Quadro em plano médio, com a direção ao lado. O narrador diz quantos passos e quantos feitos.
- **O fato que dispara:** `plano`: o número de passos, os feitos, o passo em curso. O Quadro só mostra esses números. Um plano escrito num documento (um roadmap, a lista de um conserto) não vai ao Quadro: vai à Mesa de Mapas (1.5), como pilha de folhas, com o número do documento e a marca "do documento" na placa.
- **Nunca aparece:** o texto dos passos. Na versão interna, só rótulos genéricos que a direção aprovar ("o mapa", "a partida").

### 1.4 O Chamado (a convocação de uma equipe)

- **Cena:** a direção vai ao **Círculo do Chamado**, ao pé da Fonte, e bate o cajado no chão. Um anel de pedras sobe; de dentro sai o esquadrão: um especialista por papel, cada um com o emblema do papel no peito (martelo: quem constrói; pena: quem escreve; lente: quem fotografa; régua: quem mede; olho: quem critica). O esquadrão marcha em fila até a oficina da frente dele. Uma placa sobre o anel diz a frente e o número de papéis.
- **O Chamado em massa:** muitas equipes de uma vez. O anel transborda, os esquadrões saem em várias direções, e a Ampulheta (1.12) começa a correr à vista.
- **A Fila:** a regra da casa desde que o paralelo travou a máquina. As equipes esperam em fila no Círculo e só uma marcha por vez; a seguinte dá um passo à frente quando a anterior volta.
- **A linha que explica:** "A direção chama uma equipe de agentes especialistas para cada frente de trabalho."
- **Câmera e narrador:** a direção em plano médio, o anel em plano aberto, depois a marcha acompanhada até a oficina. O narrador diz a frente e quantos papéis ("equipe da partida, quatro papéis").
- **O fato que dispara:** `convocacao`: a frente, o número de papéis, o modelo.
- **Nunca aparece:** o encargo da equipe, a descrição da tarefa, o texto do pedido.

### 1.5 A Obra (a equipe trabalhando)

- **Cena:** cada frente tem a sua oficina no nosso lado do mapa, na rota dela, antes do rio. A oficina acende com o tipo de trabalho:
  - **Forja:** código. O martelo sobe e desce; a fagulha é o tamanho da mudança.
  - **Mesa de Mapas:** roteiro e documentos. As folhas se empilham; a pena corre.
  - **Tripé:** fotos e vídeos (a captura, 1.8, sai daqui).
  - **Instrumento:** medidas (a Régua, 1.9, sai daqui).
  - **Campo de Provas:** testes (1.10), atrás da Forja.
- **A linha que explica:** "Enquanto a equipe trabalha, a oficina da frente acende."
- **Câmera e narrador:** a Obra é fundo. Só ganha a câmera na primeira vez e quando nada mais acontece (é o respiro natural). O narrador quase nunca fala dela.
- **O fato que dispara:** o trabalho da equipe (ler, buscar, editar, terminal), no máximo um lance a cada 5 minutos por oficina.
- **Nunca aparece:** arquivo, código, texto, nome de pasta.

### 1.6 O Retorno (a equipe volta)

- **Cena:** o esquadrão volta da oficina à Praça carregando um **baú lacrado** com o trabalho. Três desfechos:
  - **Entregou:** põe o baú aos pés da direção; a nota que a própria equipe se deu (o pré-voto) acende na tampa.
  - **Parou:** volta de mãos vazias; o baú fica na oficina.
  - **Caiu:** um incidente a derrubou; os especialistas se desfazem em fumaça no meio da estrada.
- **A linha que explica:** "A equipe volta com o trabalho e a nota que ela mesma se deu. Quem decide é o júri."
- **Câmera e narrador:** a chegada à Praça em plano médio; o pré-voto em plano fechado. O narrador diz a nota da equipe e, se for o caso, que o júri vem depois.
- **O fato que dispara:** `equipe_volta`: o desfecho (entregou, parou, caiu) e o pré-voto.
- **Nunca aparece:** o relatório da equipe.

### 1.7 O Júri (e a Auditoria)

- **Cena:** o **Tribunal** fica na cova do rio do lado deles: o rio é a fronteira entre o que foi feito e o que foi aprovado. O baú vai até lá. Quatro juízes, agentes que não construíram nada, sobem de assentos de pedra em volta da cova. O baú se abre no meio. Cada juiz ergue uma placa com a nota. A mediana acende sobre a água.
  - **Passa** (mediana de 9,5 ou mais e nenhum juiz abaixo de 9): uma ponte de luz cruza o rio até a torre deles e o Marco cai (2, "As torres deles").
  - **Volta à Forja:** abaixo disso. As placas ficam vermelhas, o baú volta fechado para a oficina, e as tropas adversárias saem do quartel deles naquela rota, com força pela distância até 9,5. Elas ficam de pé até um júri passar.
- **A Auditoria:** a mesma cova, um só juiz, de fora, com uma lente. O resultado é passa ou VOLTA, e os achados caem na margem como pedras, uma por achado. O conserto (1.13) as recolhe.
- **A linha que explica:** "Um júri de quatro agentes que não construiu dá a nota. Abaixo de 9,5, volta para a forja."
- **Câmera e narrador:** os juízes subindo (é o aviso), as placas uma a uma, a mediana em plano fechado, o desfecho na rota. O narrador diz sempre as duas notas: a da equipe e a do júri ("a equipe se deu 9; o júri, 8,5"). Sem número de rodada nem a palavra "mediana" na fala.
- **O júri repetido:** a mesma frente com o mesmo resultado entra como registro (regra 19): só a placa da mediana acende, sem os juízes subindo e sem aviso.
- **O fato que dispara:** `juri`: a frente, a rodada, a hora, a nota, passou ou não. Para auditoria, os achados ou a nota.
- **Nunca aparece:** os comentários do voto, o nome dos documentos julgados.

### 1.8 O Drone (a captura de tela)

- **Cena:** do Tripé sobe um drone de captura. Ele para sobre o lugar, dispara o flash e volta. Os outros esperam no ar, enfileirados, cada um com a luz apagada até a vez dele.
- **A linha que explica:** "Cada foto da tela é tirada uma por vez. Em paralelo, a máquina trava."
- **Câmera e narrador:** a fila no ar é quase sempre fundo. Ganha a câmera quando a fila cresce e quando ela nasce (depois do incidente que a criou).
- **O fato que dispara:** `captura`: cada captura, com a frente.
- **Nunca aparece:** o conteúdo de tela de outro sistema.

### 1.9 A Régua (a medida contra a referência)

- **Cena:** no Instrumento, um arco de régua varre o quadro de uma ponta à outra. Dois números aparecem lado a lado: o nosso e o da referência, com a agulha entre eles.
- **A linha que explica:** "A equipe mede a tela contra a referência, com número, e não no olho."
- **Câmera e narrador:** plano fechado na agulha. O narrador diz a distância.
- **O fato que dispara:** `medida`: um código opaco da métrica, o nosso valor, o da referência.
- **Nunca aparece:** o nome da referência, a imagem dela.

### 1.10 O Campo de Provas (os testes)

- **Cena:** atrás da Forja, uma fileira de alvos. Cada teste é um alvo: aceso passa, apagado falha. Uma placa conta ("51 de 51").
- **A linha que explica:** "Cada mudança passa por testes automáticos antes de seguir."
- **Câmera e narrador:** varredura lateral pela fileira; para no alvo apagado, se houver.
- **O fato que dispara:** `teste`: o total, os que passaram, o tempo.
- **Nunca aparece:** o nome dos testes, a saída de comando.

### 1.11 Os Dois Faróis (o envio ao git)

- **Cena:** nas duas bordas do mapa, um farol de cada lado. Cada envio acende os dois, um depois do outro: o trabalho guardado em dois lugares fora da máquina.
- **A linha que explica:** "Todo trabalho gravado vai para dois lugares fora da máquina."
- **Câmera e narrador:** fundo. Um plano de 1 s só na primeira vez.
- **O fato que dispara:** `envio_git`: a frente e o número de gravações.
- **Nunca aparece:** o nome do repositório, o assunto da gravação.

### 1.12 A Ampulheta e os Cristais (a energia)

- **Cena:** sobre a nossa base, uma **Ampulheta** (a janela de uso de 5 horas) e uma fileira de **Cristais** (as contas). A areia cai com o gasto. Quando o ritmo pede, a Ampulheta trava: as oficinas esfriam, os esquadrões sentam onde estão, a direção senta no degrau da Praça. Quando a janela vira, a Ampulheta gira e a areia volta.
- **A Troca de Cristal:** o cristal da vez se apaga e desce; o dono põe outro, que acende. Só o dono troca.
- **A linha que explica:** "O trabalho gasta uma cota de uso. Quando a cota pede, tudo espera."
- **Câmera e narrador:** a Ampulheta entra no quadro quando a areia despenca ou trava; o resto do tempo fica no canto, como o relógio. O narrador diz o quanto foi gasto e quanto tempo se esperou.
- **O fato que dispara:** `energia` (as leituras do controle de ritmo) e `troca_de_conta`.
- **Nunca aparece:** o nome da conta, endereço de e-mail, o plano, valor em dinheiro. Na versão pública, a Ampulheta mostra só o estado (corre, segura, gira) e quanto tempo se esperou; a porcentagem da janela e os Cristais ficam na versão interna, até o dono autorizar.

### 1.13 O Guardião do rio (o incidente) e o Conserto

- **Cena:** a água recua na cova do nosso lado (é o aviso); o colosso de seixos e brasa sobe. As equipes que o incidente derrubou viram fumaça onde estiverem. A direção desce até a cova. O Guardião cai quando o incidente fecha. Se o que o fechou foi um **Conserto**, o golpe final é de quem consertou, e o narrador diz qual foi (por tipo: "nove correções, cada uma com teste"). Se a máquina ou o aplicativo só voltou, ele afunda sozinho, sem golpe, e o conserto que impede a volta, quando vier, entra depois como consequência ("as capturas em fila").
- **A linha que explica:** "Incidente: algo quebrou na máquina ou no aplicativo. Tudo para até consertar."
- **Câmera e narrador:** a cova no centro, a barra do Guardião no topo, os golpes em plano fechado, a queda em câmera lenta. Depois, a consequência: o que mudou no mapa ou na regra por causa dele.
- **O fato que dispara:** `incidente`: abre, fecha, quantas equipes derrubou e, se houver, o conserto. Se a direção também caiu (a sessão principal), a figura dela fica cinza, de pedra, na Praça, até voltar.
- **Nunca aparece:** mensagem de erro, registro de sistema.

### 1.14 O Estafeta (a entrega ao dono)

- **Cena:** o Estafeta sai da oficina com um rolo lacrado (vídeo) ou uma folha (imagem, documento) e corre pela rota da frente, sobe os degraus da base e entrega no Mirante. Tem tamanho de herói e placa com o tipo da entrega. Depois dele vem o Veredito (1.2).
- **A linha que explica:** "O que fica pronto é levado ao dono para ele ver."
- **Câmera e narrador:** a saída da oficina e a chegada ao Mirante; o caminho entre as duas, comprimido. O narrador diz o que é ("o primeiro vídeo").
- **O fato que dispara:** `entrega`: o tipo do arquivo e a frente.
- **Nunca aparece:** o arquivo.

### 1.15 O Pombo (o recado de outra frente)

- **Cena:** um pombo chega da borda do mapa e pousa no Quadro. A direção o recebe; ele volta.
- **A linha que explica:** "Outras frentes da empresa mandam recado à direção."
- **Câmera e narrador:** fundo, com 1 s de plano na primeira vez.
- **O fato que dispara:** `recado`.
- **Nunca aparece:** o conteúdo do recado, nem de que frente ele veio.

### 1.16 O Portão

- **Cena:** o portão da nossa base dá para fora do mapa, onde fica o público. Fechado, uma barra de ferro atravessa as folhas. Aberto, sem barra; o que vai a público sai pelo vão como luz. O Portão só muda de estado com um envelope `portao`; se o estado veio de dedução, a cena não mostra a mudança, mostra o estado. A regra "só o dono abre" só vale na tela a partir do fato em que ela foi escrita.
- **A linha que explica:** quando o Portão fecha pela regra: "Daqui em diante, nada vai a público sem o dono abrir o portão."
- **Câmera e narrador:** o Portão em plano fechado quando muda de estado; o resto do tempo, a barra se vê ao fundo.
- **O fato que dispara:** `portao`: aberto ou fechado, e se é dedução.
- **Nunca aparece:** o endereço do site. Fogos sem publicação aprovada pelo dono.

### 1.17 A Carta Selada (a interação de negócio)

- **Cena:** uma carta selada chega ao Portão vinda de fora. O selo diz só o tipo de quem escreve (cliente, fornecedor, operadora). A carta vai à oficina especialista; a resposta sobe ao Mirante; só sai pelo Portão com o selo do dono.
- **A linha que explica:** "Clientes e parceiros escrevem. Os agentes preparam a resposta. Só sai com o OK do dono."
- **Câmera e narrador:** a carta chegando, a oficina, o Mirante, a saída. O narrador diz só o tipo e o desfecho.
- **O fato que dispara:** `interacao_negocio` (item 38 da fila: desenho primeiro, dados depois, só na versão interna).
- **Nunca aparece:** nome de cliente ou de parceiro, valor, conteúdo, documento. Enquanto não houver dado, a ação não entra em episódio nenhum.

### 1.18 Ações que os dados mostraram além da tabela

- **A Volta à Forja** (reprovação de júri, auditoria ou dono): descrita em 1.7 e 1.2; é o único lugar onde as tropas adversárias nascem.
- **A Fila** (uma equipe por vez): descrita em 1.4; nasce de um incidente e de uma ordem de ritmo, e por isso se mostra a primeira vez como consequência deles.
- **O Marco** (a prova de que uma parte do objetivo foi cumprida): a torre deles cai (seção 2). O marco tem prova (uma gravação, uma entrega); sem prova, não cai nada.
- **O Manto** (a troca de modelo da direção): o manto da direção muda de tom quando o modelo de IA que assina o trabalho muda. Detalhe de figurino, sem câmera própria.

## 2. A língua do gênero como palco

Todo mundo conhece o gênero; ninguém conhece a empresa. O gênero fica porque prende o olho e porque quem joga lê sem explicação. Ele fica em segundo plano: cada peça dele passa a significar uma coisa nossa, e nenhuma ganha a câmera sem que uma ação nossa a tenha mexido.

| Peça do gênero | Fica? | O que passa a significar | Plano |
|---|---|---|---|
| O mapa em diagonal, as três rotas | fica | as frentes de trabalho do objetivo em curso (neste objetivo: em cima, o mapa, o motor e as fotos; no meio, as regras e os dados; embaixo, o elenco e a tela) | fundo; o plano aberto de abertura e de fecho |
| A nossa base, no alto, com rampas | fica | a empresa: o Mirante (o dono), a Praça com o Quadro (a direção), o Círculo do Chamado, a Fonte (por onde se entra), o Portão (o público), e a **Casa** no centro | onde começa e termina cada episódio |
| As nossas oficinas, nas rotas, antes do rio | novo | onde as equipes trabalham (1.5) | fundo vivo |
| O rio | fica | a fronteira entre o que foi feito e o que foi aprovado | passagem obrigatória de toda peça |
| A cova do lado deles | fica | o **Tribunal**: júri e auditoria (1.7) | primeiro plano no voto |
| A cova do nosso lado | fica | o **Guardião do rio**: incidente (1.13) | primeiro plano no incidente |
| O lado deles, gasto | fica | o que falta fazer | fundo |
| As torres deles | ficam | os **marcos** do objetivo: caem uma por marco com prova, depois de um júri que passa ou de uma entrega que conta como marco | a queda é consequência, filmada depois da causa |
| A construção final deles | fica, com outro nome | a **Coroa**: o objetivo da empresa | cai só com o objetivo cumprido de verdade |
| As nossas torres | ficam | o que já está de pé; a pressão nelas é uma falha aberta há horas | fundo |
| As ondas de tropas | ficam | as gravações de trabalho (commits): tamanho, tipo e rota | sempre fundo; nunca a câmera sozinha |
| As tropas adversárias | ficam | as reprovações e as falhas abertas, com força pela distância até a nota | nascem da Volta à Forja; ficam até um júri passar |
| Selva, acampamentos, pássaros, fogueiras | ficam | nada: é o cenário vivo | o respiro, e o que se vê quando nada acontece |
| Dia e noite, o relógio | ficam | a hora real do fato, no fuso da empresa | um relógio só, sempre a hora do fato |
| Os heróis | ficam, outros | pessoas e a direção, com nome. A classe vira um epíteto pequeno sob o nome | o nome é a primeira coisa que se lê |

O que sai do palco do nosso episódio: a suprema como golpe (vira a Voz Forte), o item por rotina, a classe de jogo e a troca de classe, a reunião na praça, Pull Request e CI quando a empresa não os tem naquele trabalho, e qualquer "Guardião vencido" num júri ou auditoria que reprovou. As regras da partida continuam sabendo fazer tudo isso para outras empresas; na gravação da nossa partida, que alimenta a tela, a partida não emite nenhum deles, para que a tela e o roteiro digam a mesma coisa.

## 3. A direção como personagem

A direção é o agente de IA que orquestra o trabalho. Entra em cena com corpo e lugar próprios, ao lado do dono, e só faz o que faz de verdade.

- **Corpo:** uma figura de capuz, sem rosto, com um cajado e o manto (1.18). Do tamanho de um herói. Na versão interna, o figurino é o que o elenco definir.
- **Lugar:** a Praça, de pé ao lado do Quadro, um degrau abaixo do Mirante. O dono fica acima; a direção, entre o dono e as equipes.
- **Os verbos dela:** receber a Voz; abrir e reordenar o Quadro; ir ao Círculo e chamar equipes; mandar uma equipe por vez quando a Ampulheta pede; receber o baú; levar o baú ao Tribunal e esperar as placas; ir às oficinas olhar as fotos (como diretor de arte, de braços cruzados diante do Tripé); descer à cova com o conserto; despachar o Estafeta; acender os Faróis; sentar no degrau quando a Ampulheta trava.
- **O que ela nunca faz:** lutar; aprovar o próprio trabalho (quem aprova é o júri); abrir o Portão (quem abre é o dono); mandar qualquer coisa para fora sem o selo do dono; falar frases inventadas. Quando a direção "fala", é o que fez: uma placa curta ("plano de 7 passos", "4 papéis"), nunca diálogo.
- **A relação com o dono:** o dono manda e decide; a direção transforma a ordem em plano e equipes. Quando o dono reprova, o tremor chega à Praça antes de chegar às oficinas: a direção recebe primeiro.
- **A entrada no jogo:** na partida em texto, a direção já andava pelas rotas, mas como herói de classe, com placa de jogo. No roteiro, até a direção nova, ela trabalha da Praça, e a placa de jogo anda ao lado do nome. A partir da direção nova (a direção entra no jogo como personagem), a placa de jogo cai e fica o nome, e ela desce as rampas e anda pelas rotas: até as oficinas, até o Tribunal, até a cova, com o esquadrão que chamou atrás dela. A caminhada dela é a transição entre as cenas. O narrador nunca diz "a primeira vez no mapa": diz que ela entra.

## 4. As regras do diretor

Protegem o roteiro sem trair a realidade. Valem para o corte, o narrador, a câmera e o texto da tela.

1. **A realidade decide o quê; o roteiro decide o como** (câmera, ordem, ritmo, música, narrador). Nenhum fato inventado, nenhum fato mudado de lugar, de pessoa ou de resultado.
2. **Todo lance aponta para a fonte.** No registro interno, cada lance leva a hora, o tipo e a prova (gravação, voto, entrega). O que não tem fonte não entra. O que vem de dedução entra marcado como dedução.
3. **Um relógio só.** O placar, o céu e o registro mostram a mesma hora, a do fato. A simulação é marcada no quadro e em todo cartão grande; a gravação real leva a data real.
4. **Cada atividade tem um lugar** (glossário, seção 8), e a caminhada entre lugares é a transição. Ninguém se teletransporta. Salto grande de tempo ou de lugar: corte com cartão de hora ("dia/mês · hora").
5. **Tempo morto é comprimido, e a escala é dita** ("1 h 25 min depois"). Quando nada acontece, o cenário vive (vento, pássaros, fogueiras, a areia da Ampulheta), sem lance inventado. Nenhum trecho parado de mais de 8 s.
6. **Um foco por vez, com prioridade:** (1) incidente e Guardião; (2) Voz Forte e Veredito do dono; (3) júri e auditoria; (4) marco e torre; (5) Chamado e Retorno; (6) Estafeta; (7) Ampulheta e Cristais; (8) Obra e ondas. O que perde a vez vai para o registro e, se for grande, entra depois como replay, com a hora dele.
7. **A nossa ação na frente; o gênero, atrás.** A torre cai porque o júri passou, e a câmera mostra o júri antes da torre. Nenhuma mecânica do gênero ocupa a câmera sem uma ação nossa como causa.
8. **Todo clímax é anunciado pela imagem** (pelo menos 3 s antes: o dono se levanta, a água recua, os juízes sobem, os alvos acendem) **e tem consequência depois** (algo muda no mapa ou na regra, e a câmera mostra). O tamanho da encenação vem do fato: ordem ou reação abaixo de 0,75 de energia não ganha aviso de clímax; o clímax, nesse caso, é a cadeia (a entrega, a torre que racha, a resposta), não a mensagem.
9. **O pagamento é de quem preparou, no lugar onde preparou.** O crédito vai a quem fez, na rota em que fez.
10. **A reprovação é contada.** Júri abaixo de 9,5 tem lance próprio (a Volta à Forja). Nenhuma reprovação vira vitória, prêmio ou Guardião vencido.
11. **O episódio termina onde a realidade está.** Sem o objetivo cumprido, gancho. Nunca vitória que não aconteceu, nunca "objetivo cumprido" de mentira.
12. **Texto de mensagem, de pedido ou de cliente nunca aparece:** só a assinatura (força, escala, intenção) e o resultado.
13. **O nome vem sempre primeiro.** A classe nunca substitui o nome; dois personagens nunca com o mesmo rótulo na mesma tela.
14. **O texto vem atrás da imagem.** O registro e o placar só dizem o que o palco já mostrou. Nos clímaxes, o registro cala e a faixa fala.
15. **A primeira vez de cada ação se explica numa linha**; da segunda em diante, só se mostra.
16. **Duas versões.** A pública mostra o tipo da ação e o papel de quem a faz, nunca o conteúdo, o nome, o rosto ou a marca. A interna leva nome, rosto e marca, e só sai desta máquina com o OK do dono.
17. **Cada imagem presa ao seu envelope.** Todo número e todo estado na tela (passos do Quadro, areia da Ampulheta, estado do Portão, nota do júri, desfecho de uma equipe) vem do envelope daquele tipo. O que vem de documento entra noutra imagem, com "do documento"; o que vem de dedução entra com a dedução dita. Uma equipe que parou volta de mãos vazias, mesmo que a cena pedisse outra coisa.
18. **A ilustração do que a empresa faz** (o Balcão, 1.0) é a única cena sem fato com hora. Vai marcada "ilustração", dura no máximo 4 s e não mostra loja, cliente ou valor real.
19. **A repetição vira registro.** Um júri que repete o resultado da mesma frente, uma ordem fraca, um Retorno igual ao anterior: entram sem aviso, em 2 a 6 s, e não contam como pico. Entre o fim de um pico e o aviso do seguinte, pelo menos 20 s.
20. **Cada personagem tem o seu lugar fixo** (o dono no Mirante, a direção na Praça até entrar no jogo, o júri no Tribunal) e só sai dele quando um fato o move. A Voz desce; o dono não desce.

## 5. O formato do episódio

- **Duração:** de 4 a 6 minutos. O trailer (de 60 a 90 s) é cortado do episódio, nunca escrito à parte.
- **Os primeiros 15 s:** quatro peças, nesta ordem.
  - **Abertura fria (3 s):** a melhor imagem do episódio, sem texto, com o cartão de hora no canto. Ela é paga mais tarde no mesmo episódio.
  - **A empresa (4 s, tempo próprio):** o Balcão (1.0) e a frase do que a empresa faz, numa linha, aprovada pelo dono. Volta no último quadro do fecho.
  - **Cartela de título (3 s):** duas linhas, e só: "Episódio N · título" e o objetivo, que já diz por que importa ("abrir ao público a Arena da empresa; só abre com 9,5 no júri e o OK do dono"). Datas e contagem de marcos ficam para o fecho.
  - **Apresentação (5 s):** o dono, a direção e o Círculo com o Tribunal ao fundo, cada um em plano fechado com o nome e o papel. Fala de no máximo 12 palavras.
- **Vocabulário:** no máximo nove nomes de ação explicados por episódio, cada um numa linha, na primeira vez. As outras ações se mostram sem nome dito, e o narrador as diz com palavras comuns ("cada correção com o seu teste").
- **Falas:** no máximo 2,5 palavras por segundo de cena; uma fala que não cabe no tempo da cena é cortada, não acelerada. Sem número de rodada, "pré-voto" ou "mediana" na fala.
- **Recapitulação** (a partir do segundo episódio, de 15 a 20 s): três imagens do anterior e o placar dos marcos.
- **Atos:** três atos e o gancho. Cada ato tem um pico; cada pico tem um respiro de 3 a 6 s depois (o time voltando, o cenário vivo). Entre dois picos, pelo menos 20 s.
- **Cartão de hora** a cada salto de tempo, no canto, pequeno ("dia/mês · hora").
- **Fecho (de 7 a 16 s):** o placar real numa linha (marcos cumpridos de quantos, as notas dos júris que faltam, o estado do Portão); a pergunta concreta do próximo episódio, dita pelo narrador: que júri volta e que nota ele precisa bater; o escudo da empresa no Portão e "Continua". O título do próximo episódio só entra quando estiver decidido.
- **Narrador:** uma voz só, o **Cronista**. Frases curtas, com o nome de quem faz. Fala no máximo 40% do tempo; cala nos clímaxes e fala depois da imagem. Explica a ação na primeira vez e depois só diz o que mudou. Não conta torre ("segunda torre"): diz o que o marco entrega.
- **Música:** um tema por ato; silêncio de 1 s antes de cada clímax.
- **Duas versões** (regra 16), do mesmo corte.

## 6. O roteirista em todos os times

Todo time que põe alguma coisa na tela tem um roteirista entre os papéis. Ele constrói junto e vota.

- **Antes de construir:** escreve, em até cinco linhas, o que quem assiste vai entender quando a peça estiver pronta; lista os fatos que a peça usa e de onde vem cada um (o envelope, o documento ou a dedução, regra 17); confere cada mecânica com o catálogo (seção 1) e cada lugar com o glossário (seção 8); marca o que é simulação.
- **Durante:** olha cada lance novo como quem nunca viu a empresa. Confere: o nome vem primeiro; cada número na tela bate com o envelope; a nossa ação vem antes da mecânica do gênero; causa e efeito estão no mesmo lugar e no mesmo personagem; o texto vem atrás da imagem; nenhuma frase de efeito; nenhum texto de pedido. Escreve a ficha de observação do que leu.
- **No voto:** vota todos os critérios da régua do time e dá a nota do critério **Roteiro**, que entra em toda régua, com este texto:

> **Roteiro.** A peça conta algo verdadeiro e legível. Quem assiste sabe de quem é a ação, o que a empresa está fazendo e por quê. Cada lance tem um fato real com hora; a simulação é marcada. A nossa ação vem antes da mecânica do gênero. Nenhum texto de pedido aparece. O nome vem primeiro.
>
> 9,5 ou mais: alguém de fora conta, depois de ver, o que a empresa fez naquela peça e como. 8: verdadeiro e limpo, mas alguém de fora precisa de explicação. 6 a 7: um lance sem fato, um rótulo no lugar do nome ou uma mecânica do gênero sem causa nossa. Abaixo de 6: inventa, ou mostra texto de pedido.

## 7. A régua do roteiro (para o júri)

Cada olho do júri dá a cada critério uma nota de 0 a 10, de meio em meio ponto, com a prova do que viu (o tempo do vídeo, o quadro, a linha).

| # | Critério | O que se pede |
|---|---|---|
| 1 | Premissa | em 15 segundos quem assiste sabe quem são os heróis, o que está em jogo e por que importa |
| 2 | Personagens | cada herói é alguém (nome, rosto, jeito próprio); nenhum rótulo genérico no lugar do nome |
| 3 | Verdade | todo acontecimento nasce de um fato real com hora; nada inventado; simulação marcada; nenhuma vitória que não aconteceu |
| 4 | Estrutura | atos claros (abertura, conflito que cresce, clímax, desfecho ou gancho), com picos e respiros |
| 5 | Ritmo | nenhum trecho morto de mais de 8 segundos; nunca dois clímaxes disputando a mesma tela |
| 6 | Preparação e pagamento | os grandes momentos (Guardião, torre que cai, Voz Forte, Coroa) são anunciados antes e têm consequência depois |
| 7 | Cenário com sentido | o que cada personagem faz acontece num lugar do mapa que corresponde ao trabalho real que ele faz |
| 8 | Câmera e foco | a câmera conta a história; sempre se sabe para onde olhar e por quê |
| 9 | Voz | narrador e textos em português, na língua do gênero e na nossa, secos, sem tom baboso nem jargão técnico vazio |
| 10 | Gancho | quem assiste quer o próximo episódio |
| 11 | Privacidade | nada estratégico nem pessoal além do que o dono autorizou; texto de pedido nunca aparece |
| 12 | Originalidade | nada copiado de jogo, série ou marca existente |
| 13 | Nós, não o jogo | quem assiste aprende quem somos e o que fazemos; as mecânicas em primeiro plano são ações nossas (a ordem do dono, o plano e as equipes da direção, o júri, a medida, a entrega, a energia das contas, as interações de negócio); a língua do gênero é só o palco |

**Escala:** 10, referência mundial; 9, excelente, só detalhe de gosto; 8, bom, sem defeito visível, sem brilho próprio; 6 a 7, funciona, com defeitos que qualquer um nota; 4 a 5, incompleto ou confuso.

**Conta:** a nota do olho é a média dos treze critérios, arredondada para baixo em meio ponto; se algum critério ficou abaixo de 9, a nota do olho é a desse critério. **Passa com mediana dos olhos de 9,5 ou mais e nenhum olho abaixo de 9.** Abaixo disso, o júri diz as três correções que mais sobem a nota.

**A prova do critério 13:** depois de assistir, cada olho escreve, em três linhas e sem olhar de novo, o que a empresa faz e como ela trabalha. Se as três linhas falarem do jogo e não da empresa, o critério 13 fica abaixo de 6.

## 8. O glossário

Nomes originais. Os nomes marcados "troca" substituem nomes que colidem com o português de jogos existentes; a troca no código é do time da história (item `AR-NARR-005`).

### Os lugares

| Nome | Onde fica | O que é para nós |
|---|---|---|
| **Mirante** | o terraço no canto mais alto da nossa base, acima da Fonte | o lugar do dono: de onde ele manda e onde recebe as entregas |
| **Praça** | na frente da Casa, sobre os degraus, entre as duas torres que a guardam | o lugar da direção; onde o baú chega e onde a Voz pousa |
| **Quadro** | na Praça, ao lado do mastro | o plano da direção |
| **Mastro da Ordem** | no centro da Praça | onde sobe o Estandarte da Ordem |
| **Círculo do Chamado** | ao pé da Fonte, do lado da Praça | onde a direção chama as equipes e onde elas esperam na Fila |
| **Fonte** | o fundo da nossa base | por onde se entra na arena |
| **Casa** (troca: o nosso "Núcleo") | o centro da nossa base | a empresa; nunca cai |
| **Portão** | a saída da nossa base para fora do mapa | o público; só o dono abre, desde que a regra foi escrita |
| **Balcão** | do lado de fora do Portão, no limite do mapa | a loja de um cliente: o que a empresa faz (1.0) |
| **Oficinas** | no nosso lado de cada rota, antes do rio | onde as equipes trabalham: **Forja** (código), **Mesa de Mapas** (roteiro e documentos), **Tripé** (fotos e vídeos), **Instrumento** (medidas), **Campo de Provas** (testes, atrás da Forja) |
| **Rotas** | as três | as frentes de trabalho do objetivo em curso |
| **Rio** | a outra diagonal | a fronteira entre o feito e o aprovado |
| **Tribunal** | a cova do rio do lado deles | onde o júri e a auditoria julgam |
| **Cova do Guardião** | a cova do rio do nosso lado | onde o incidente se levanta |
| **Faróis** | um em cada borda do mapa | os dois lugares onde o trabalho fica guardado |
| **Ampulheta** e **Cristais** | sobre a nossa base | a janela de uso e as contas |
| **Torres deles** | as onze do lado deles | os marcos do objetivo |
| **Coroa** (troca: o "Núcleo" deles) | o centro da base deles | o objetivo da empresa |
| **Guardas da Coroa** | as duas torres que guardam a Coroa | os últimos marcos antes do objetivo; a primeira rachadura nelas é a entrega que mais perto chegou |

### As ações

| Nome | A ação real | Seção |
|---|---|---|
| **Balcão** | o que a empresa faz, em ilustração marcada até haver dado | 1.0 |
| **Voz**, **Voz Forte** | a ordem do dono; a de energia de 0,75 para cima | 1.1 |
| **Veredito** (**Sol**, **Tremor**, **De novo**, **Silêncio**) | a reação do dono a uma entrega | 1.2 |
| **Quadro** | o plano da direção | 1.3 |
| **Chamado**, **Chamado em massa**, **Fila** | a convocação de equipes; muitas de uma vez; uma por vez | 1.4 |
| **Obra** | a equipe trabalhando | 1.5 |
| **Retorno** | a equipe volta (entregou, parou, caiu) | 1.6 |
| **Júri**, **Auditoria**, **Volta à Forja** | o voto; o olho de fora; a reprovação | 1.7 |
| **Drone** | a captura de tela, uma por vez | 1.8 |
| **Régua** | a medida contra a referência | 1.9 |
| **Campo de Provas** | os testes | 1.10 |
| **Faróis** | o envio aos dois remotos | 1.11 |
| **Ampulheta**, **Troca de Cristal** | a janela de uso; a troca de conta | 1.12 |
| **Guardião do rio**, **Conserto** | o incidente; o que o vence | 1.13 |
| **Estafeta** (troca: "mensageiro") | a entrega ao dono | 1.14 |
| **Pombo** | o recado de outra frente | 1.15 |
| **Portão** | o que vai a público | 1.16 |
| **Carta Selada** | a interação de negócio | 1.17 |
| **Marco** | a parte do objetivo cumprida, com prova: a torre deles cai | 1.18, 2 |
| **Manto** | o modelo de IA que assina o trabalho | 1.18 |

Fora do glossário: "Sentinela" não se usa como nome de lado nem de lugar. A classe "Guardião" dos heróis colide com o Guardião do rio: na tela, a classe aparece pelo título (Baluarte) e só como epíteto, sob o nome.
