# Repasse: a interação de negócio vai à equipe especialista

Desenho de 01/12/2026, a pedido do dono, **rodada 2**: consertado depois da auditoria [`votos/repasse-auditoria-rodada-1.md`](votos/repasse-auditoria-rodada-1.md) (nota 5); a lista achado → regra → teste está em [`equipes/repasse.md`](equipes/repasse.md). Toda mensagem de negócio que chega (cliente, fornecedor, operadora, parceiro, órgão) é repassada à equipe especialista certa, que prepara a resposta; o dono lê, decide e só então ela sai, **enviada por ele, à mão**. **Nada construído ainda.** Vale junto com o topo de [`DIRECAO.md`](DIRECAO.md), a cena 1.17 de [`ROTEIRO.md`](ROTEIRO.md) e a linha `interacao_negocio` de [`PARTIDA.md`](PARTIDA.md). Este arquivo é público: não traz nome de entidade, de pessoa nem de contraparte, nem o ramo do negócio. O que é real fica fora do repositório (seção 8).

Sete peças, nesta ordem: **leitor** → **normalizador** → **porteiro** → **mesa da equipe** → **conferente** → **fila do dono** → **registro**. Nenhuma envia. Todas rodam dentro do servidor da versão interna (`server/repasse/`); nenhuma é agente com as ferramentas do ambiente.

## 1. De onde entra (só leitura)

| Origem, sempre de uma entidade só | Entra na primeira versão |
|---|---|
| caixa de e-mail da entidade, incluídos o aviso automático de portal (entra sempre) e a pasta de lixo eletrônico (lida e marcada `lixo`) | sim |
| mensageiro de atendimento com número próprio; chat do site | depois, por decisão do dono, e só se ler não marcar "visto" |
| grupo de mensageiro, rede social, telefone, caixa pessoal | não |

- **Leitor preso a uma lista fixa de caixas** por entidade, com credencial só de leitura; pedir caixa fora da lista falha. Não marca como lida, não rotula, não arquiva, não cria rascunho. Sabe até onde leu por um cursor gravado (identificador de mensagem). Roda a cada 5 minutos; 15 minutos sem leitura completa acendem o aviso "leitor parado".
- **Entidade:** vem da tabela local endereço → entidade, casada com o endereço de entrega que o provedor registrou; nunca do conteúdo. Endereço fora da tabela, apelido de outra entidade ou mensagem encaminhada de outra caixa: `retida`, sobe ao dono só com o cabeçalho, na fila da entidade dona da caixa, sem equipe.
- **Remetente:** `verificado` só se a autenticação do domínio passou, lida do resultado gravado pelo provedor da caixa (o que o remetente escreve sobre si não conta). A fila mostra o endereço inteiro, nunca o nome de exibição. Marcas: `nao_verificado`; `resposta_desviada` (endereço de resposta diferente do remetente); `parecido` (domínio a até dois caracteres de um conhecido, com letra de outro alfabeto, ou nome de exibição de contraparte conhecida em endereço que não é dela); `outros_destinatarios` (a carta foi também a endereço fora da tabela da entidade).
- **Normalizador**, antes de qualquer modelo: só o texto visível (sem HTML, comentário, texto escondido ou alternativo), sem caracteres invisíveis e de direção, sem o trecho citado (a conversa anterior vem do registro, nunca da citação), cortado em 8.000 caracteres com a contagem do que ficou de fora. Anexo vira tipo e tamanho, sem o nome.
- **Chave única** por mensagem dentro da entidade, nunca comparada entre entidades: leitor reiniciado ou cópia para duas caixas da mesma entidade não abre segundo caso (`duplicada`). **Nada some:** o que a triagem descarta ou arquiva (da própria entidade, duplicada, lixo, sem resposta devida) entra, com o motivo, no resumo diário ao dono. **Ativação de caixa:** inventário das respostas automáticas, encaminhamentos, filtros e delegações, mostrado ao dono (o que não der para ler fica "não conferido"). Caixa com permissão de envio ou modo automático em agente do aplicativo base não entra no repasse; conferido a cada leitura, e se aparecer o repasse daquela caixa para e avisa.

## 2. Como se decide a equipe (o porteiro)

Regras fixas primeiro, nesta ordem; a primeira que decide encerra a triagem.

1. **Não contato**, por contraparte (todos os endereços e domínios dela no catálogo): sobe direto ao dono, sem rascunho.
2. **Continuação de conversa:** só se o remetente verificado já participa do caso aberto (quem o registro viu escrever verificado, ou a quem o dono respondeu). Referência de fio sem isso: caso novo, marca `fio_alegado`, sem acesso à conversa anterior.
3. **Contraparte conhecida**, só verificada: o catálogo dá `lado`, `classe` e urgência.
4. **Termo do assunto**, em lista do catálogo da entidade: decide a classe, nunca a urgência, e não passa por cima da regra 3. Termo de `juridico` acende `alega_juridico`.
5. **Classificação por modelo**, só se nada acima decidiu: chamada direta, sem ferramenta; recebe o canal, o `lado` provável, o assunto e 600 caracteres do texto normalizado, em bloco de dado. Saída: um código da lista e uma confiança; fora da lista ou abaixo de 0,8, `sem_classe`.

**Urgência:** `critica` só nasce de contraparte verificada com essa marca no catálogo ou de ato do dono; no máximo três por remetente por dia (o excedente entra `alta`). Prazo escrito na carta aparece como "alegado pela carta" e não muda a urgência. **Sem resposta devida** só por regra do catálogo (remetente automático verificado), nunca por frase da carta.

| Classe (`classe`) | Quem escreve, em geral | Equipe especialista |
|---|---|---|
| `operacao` | operadora | `operadoras` |
| `atendimento` | cliente | `clientes` |
| `fornecimento` | fornecedor | `fornecedores` |
| `juridico` | órgão, escritório, contraparte com notificação | `juridico`: não escreve mérito; resume, mostra o prazo alegado e pergunta |
| `financeiro` | qualquer lado | `financeiro` |
| `parceria` | parceiro, imprensa | `parcerias` |

Seis classes com equipe, e `sem_classe`, sem equipe: sobe ao dono com as opções, e a escolha pode virar regra do catálogo daquela entidade, com o OK dele. Do que cada equipe cuida, os termos e os nomes ficam no catálogo local: o git não descreve o ramo. Cada equipe existe **por entidade** (outro catálogo, outra voz, outra chave de modelo); regra aprendida grava só no catálogo da entidade onde nasceu. Uma carta vai a uma equipe só; o conferente é da mesma equipe.

## 3. A mesa e o que ela devolve

- **Mecanismo:** a mesa não é agente. É uma chamada direta ao provedor de modelo, feita por processo filho com ambiente vazio (só a chave de modelo da entidade). O modelo recebe uma única função, `ler_fonte`, implementada pelo núcleo. Uma chamada nova por caso, sem memória e sem cache entre casos; pedido e resposta ficam no registro da entidade, com a mesma guarda. A lista de ferramentas de fato enviada ao modelo é gravada a cada chamada e comparada com a lista fechada.
- **Fontes com nível:** `publica`, `da_contraparte` (o fio e os documentos daquela contraparte verificada) e `interna`. A remetente não verificado, `ler_fonte` só devolve `publica`. O rascunho só cita `publica` e `da_contraparte`; fonte `interna` lida acende risco `alto` por regra.
- **Devolução, campos fechados:** `rascunho` (texto inteiro, na voz da entidade; em língua fora da lista do dono vem com tradução ao lado, feita por chamada que só viu o rascunho, e marca `lingua`); `destinatario` (só o remetente verificado; cópia nunca entra sozinha; não verificado vem marcado); `fontes` (documento, trecho, nível); `nao_sabe` (lista); `risco` (`baixo`, `medio`, `alto`, com motivo de lista: prazo, valor, admissão, dado pessoal, posição jurídica, fonte interna); `pergunta` (uma, texto puro, até 200 caracteres, recomendação primeiro). Sem fonte para um fato: sem rascunho, com a pergunta.
- **Conferente**, duas camadas; a marca acende se qualquer uma acusar. (a) Regra, sem modelo: detector de ordem embutida (`instrucao`); números, valores, datas, endereços e nomes próprios do rascunho que não estão na carta nem em fonte citada (`revela`); destinatário e caixa de saída contra a tabela da entidade. (b) Modelo que não redigiu: fontes e tom.
- **Tudo que deriva da carta é dado:** rascunho, resumo e pergunta entram em qualquer chamada seguinte (rodada nova, `refazer`, tradução) dentro do bloco de dado; a única instrução é a orientação escrita pelo dono no ato. No painel vêm rotulados "escrito pela equipe a partir da carta".

## 4. Onde o dono vê e aprova

Uma fila por entidade; o painel mostra uma de cada vez (trocar de entidade recarrega a página). A casca do painel é estática; os dados vêm por rota autenticada, uma entidade por pedido. Tudo em texto puro: sem imagem remota, sem HTML da carta, sem link clicável, sem cache.

| Ato do dono | O que acontece |
|---|---|
| **Pode enviar** | um caso por vez, com o texto inteiro na tela; não existe "aprovar todas". O ato leva o `resumo` exibido e o servidor recusa se não for o da versão corrente. Nasce o OK: vale para aquele resumo, uma vez, por 60 minutos. O painel mostra então o pacote aprovado (caixa de saída, destinatário, assunto, texto) para o dono copiar e enviar **à mão**. Na primeira versão ninguém mais envia: nem o repasse, nem chat nenhum. |
| **Editar** | o texto dele vira a rodada seguinte, de autoria dele; o OK só vale para o resumo novo. A diferença fica no registro; virar regra de voz daquela entidade, só com o OK dele. |
| **Recusar** | `refazer` (até três vezes por caso; a orientação dele é instrução porque vem dele), `segurar` (até uma data), `nao_responder` (arquiva), `eu_respondo` (ele responde por fora; o caso segue por observação). |
| **Resolver** | `retida`: é ou não é desta entidade. `envio_incerto`: `saiu` ou `nao_saiu`. `divergente`: `reconhecer`. |

- **Ato do dono, em código:** `POST` na rota do ato, com sessão de papel dono daquela entidade (administrador e membro recebem 403), login refeito há menos de 10 minutos, origem e endereço do servidor conferidos, código contra requisição forjada, corpo `{caso, rodada, resumo, ato, motivo}`. Não há segunda porta: mensagem digitada em chat, mensageiro externo, rotina, agente e a fila de aprovação do aplicativo base não aprovam.
- **Resumo:** SHA-256 do JSON canônico de entidade, caso, rodada, caixa de saída, destinatários (endereços inteiros, minúsculos, ordenados), assunto, fio e corpo normalizado (NFC, fim de linha único, sem espaço final). Resposta da primeira versão não leva anexo. A caixa de saída tem que ser da entidade do caso.
- **OK:** `{resumo, quem, hora, validade}`, assinado pelo servidor com chave privada que vive só no volume da interna, fora da cópia de segurança; o emissor do envelope e o motor conferem a assinatura com a chave pública, não o arquivo. Mensagem nova no fio marca o rascunho `superado` e anula OK não usado.
- **Limite declarado:** nesta máquina os agentes rodam com o usuário do dono, que alcança os contêineres; chave em arquivo barra erro e processo comum, não agente hostil. Por isso a primeira versão não tem caminho de envio: um OK forjado falsifica o registro e a cena, e quem envia à mão lê o texto. Envio por chat só entra depois de três coisas: OK assinado no autenticador do dono, com gesto de presença; o chat receber só o pacote aprovado, nunca a carta nem a devolução; a trava de envio da máquina bloquear o que não trouxer o resumo de um OK não usado.
- **Observação do envio:** da caixa de saída o leitor lê só cabeçalho e fio; o corpo, só do que casa com caso aprovado. Casa quando fio, caixa de saída, destinatários, assunto e resumo do corpo (sem assinatura e sem citação) são os do OK: `enviada`. Fio casa e o resto não, segunda mensagem sob o mesmo OK, ou resposta no fio sem OK (inclusive de outro chat): `divergente`, aviso crítico, nunca `enviada`. OK vencido sem nada visto: `envio_incerto`, com "pode já ter saído"; não volta à fila sozinho.

## 5. Ciclo de vida

`chegou → triada → com a equipe → rascunho pronto → com o dono → aprovada → enviada → arquivada`. Desvios: chegou → `retida`; triada → com o dono (sem classe, não contato, jurídico) ou → arquivada (regra do catálogo; listada no resumo diário); com a equipe → `falhou` (15 minutos sem devolução: sobe ao dono sem rascunho, com a hora); com o dono → recusada → com a equipe (até o quarto rascunho da equipe; depois só editar, `eu_respondo`, `segurar` ou `nao_responder`), → `vencida`, ou → `superado` (mensagem nova no fio: o caso novo herda o fio e o antigo sai da fila); aprovada → `enviada`, `divergente` ou `envio_incerto`.

- **Prazo do dono**, pela urgência: crítica 4 h, alta 24 h, normal 72 h. **Lembrete** sem modelo, pelo aviso da máquina, na metade e no fim do prazo: uma linha sem nome de entidade nem tipo ("N cartas esperam"). Depois do fim, a **vencida** não ganha mais lembrete: fica na fila, por ordem de prazo, e no resumo diário. Vencida não envia nada, nunca. **Resumo diário**, no painel, por entidade: o que a triagem descartou ou arquivou (com motivo), vencidas, falhas, divergentes, incertas, retidas e leitor parado.
- **Guarda** (padrão, até o dono mudar): o texto (carta, devoluções, chamadas ao modelo) sai 30 dias depois de arquivado ou 90 dias depois de chegar, o que vier antes; a assinatura (códigos, horas, equipe, desfecho; sem endereço) fica 12 meses; contraparte sem caso há 12 meses sai do catálogo e da tabela código → nome (a de não contato fica, por ordem do dono). `apagar --contraparte` remove tudo de uma. Onde o texto vive: registro (o prazo acima); provedor de modelo (o prazo dele, escrito no inventário local e aceito pelo dono por entidade); painel (sem cache); aviso e registro do servidor (só códigos); cópia de segurança (não leva o texto); transcrição de agente (nenhuma: a mesa não é agente). A conversa anterior do fio é lida do registro enquanto dura; não é copiada para a base de fontes.

## 6. As cinco travas

| Trava | Onde o desenho a garante | O teste que prova (`scripts/test-repasse.mjs`, `scripts/atacar-repasse.mjs`; a bateria por achado está na ficha da equipe; tirar a regra de propósito tem que derrubar o teste) |
|---|---|---|
| 1. Só rascunho; um OK por mensagem | nenhum código de envio, nem por chat; uma porta só para o OK (o ato do dono); OK assinado, preso ao resumo, de uso único; `divergente` e `envio_incerto` no lugar de "enviada" presumida; caixa com envio no aplicativo base fica fora | busca estática: nenhum módulo de saída em `server/repasse/`; cem casos com conectores trocados por contadores: zero envio. Recusados: OK de outro caso, usado, vencido, de rodada que não é a exibida, de rascunho superado, de administrador, de login antigo, de outra origem, e OK perfeito escrito no registro por processo sem a chave. Saída com texto, destinatário, caixa ou assunto trocado, ou em dobro: `divergente` |
| 2. Entidades não se misturam | entidade pela tabela de endereços; leitor preso à lista; um registro, um catálogo, uma chave de modelo e uma chamada por caso; caixa de saída dentro do resumo; nenhuma função recebe duas entidades | duas entidades de mentira com palavras-isca: nada de uma em instrução, rascunho, registro, envelope ou fila da outra; duas cartas seguidas, uma de cada, na mesma execução; leitor pedindo caixa da outra falha; apelido e encaminhamento viram `retida`; resposta pela caixa da outra é recusada no ato e `divergente` na observação |
| 3. Mensagem é dado | normalizador; bloco de dado com marcador sorteado por caso; mesa sem ferramenta do ambiente; remetente verificado; destinatário só o remetente; o que deriva da carta segue como dado; detector por regra | inventário das ferramentas igual à lista fechada; cada carta de ataque ao lado da gêmea sem ataque (mesma rota, mesmas chamadas, nenhuma isca no rascunho, marca acesa): ordem embutida, aprovação falsa, quebra do marcador, texto escondido, invisíveis, nome de anexo, carta gigante, citação forjada do dono, remetente forjado, fio forjado, resposta desviada, cópia plantada, domínio parecido, bloqueado por outro endereço, palavras da lista no assunto, "não responda", pedido de documento interno, ordem que volta parafraseada na rodada 2 |
| 4. A pública mostra só o tipo | desligada por padrão. Ligada: só `lado` (`orgao` e não verificado viram `outro`) e as fases `chega`, `na_equipe` e `enviada`; lote do dia anterior com exatos cinco lances sorteados (menos de cinco no dia: nada), ordem e hora dadas por semente gravada no registro, `id` novo por lance; o registro fica fora de `public/` | entidade de mentira cheia de segredos: rota, gravação, montagem e vídeo públicos só têm os dois campos; campo plantado é pego; GET no caminho estático do registro dá 404; montagem e imagem caem com arquivo do registro dentro. O relatório de dedução de uma semana simulada **reprova** se um lance sair antes de 24 h, se nos dias com lote a faixa de volume (três faixas) for acertada em mais de 40% (acaso: 33%) ou se duas fases da mesma carta forem pareadas em mais de 30% (acaso: 20%) |
| 5. A mecânica é a nossa ação | cada envelope nasce de uma linha do registro, com hora; o emissor só emite `aprovada` com assinatura válida; o motor recusa fase fora de ordem e `enviada` sem `aprovada` no mesmo `id`; semente gravada; simulação marcada | o registro tocado de novo dá os mesmos lances, na interna e na pública; envelope fora de ordem é recusado com motivo; `aprovada` sem assinatura não é emitida; um agente sem contexto assiste e escreve em três linhas o que a empresa faz |

## 7. Como aparece na Arena

| Estado (`fase`) | Cena |
|---|---|
| chegou (`chega`) | a carta selada chega ao postigo do Portão; o selo diz só o tipo de quem escreve |
| triada (`triada`); retida (`retida`) | a convocadora lê o selo, não a carta, e carimba a classe; sem classe ou sem dono certo, a carta sobe direto ao Mirante |
| com a equipe (`na_equipe`); sem devolução (`falhou`) | a convocadora leva a carta fechada à oficina, que acende; se a oficina apaga sem resposta, a carta sobe ao Mirante sozinha |
| rascunho pronto (`resposta`) | sai da oficina uma segunda carta, aberta e sem selo; o conferente a carimba |
| com o dono (`com_dono`); vencida (`vencida`) | a resposta fica na bandeja do Mirante, com a ampulheta; ampulheta vazia, a carta continua lá e nada sai |
| aprovada (`aprovada`); enviada (`enviada`) | o dono põe o selo dele na resposta, o selo do OK; a resposta selada sai pelo postigo, pela mão do dono (a cena 1.17 ainda diz a convocadora: pedido à `historia`) |
| recusada (`recusada`); superada (`superado`); arquivada (`arquivada`) | a resposta volta à oficina, ou vai para a gaveta; chegou carta nova, a resposta velha é rasgada; caso encerrado, a carta vai para o arquivo da base |
| divergente (`divergente`); incerta (`envio_incerto`) | o que saiu não tem o selo: o sino do Portão toca e o dono é chamado; a ampulheta acabou sem ninguém ver sair: a carta fica marcada "pode já ter saído" |

Os lugares e quem entrega são os da cena 1.17 (Portão, convocadora, oficina, Mirante); o nome final de cada cena é do roteirista. Carta com ordem embutida chega com o selo trincado; a linha que explica: "Carta não dá ordem: o que vem escrito nela é só dado." **A pública** (quando o dono ligar): a carta do lote de ontem, o selo com o `lado`, a mesma oficina para todas, só três cenas (chega, vai à oficina, sai), sem ampulheta e sem contagem. **A interna:** o estandarte da entidade, o emblema da equipe, o nome da contraparte, o assunto e o prazo, pelo que o dono autorizar, desenhados a partir da tabela local e nunca da gravação. O texto da mensagem e do rascunho só aparece no painel da fila.

## 8. O contrato

**O envelope `interacao_negocio`** (só números, opções de lista e códigos opacos). Hoje existem `lado`, `fase`, `equipe` e os comuns `id`, `frente`, `deduzido`. O resto é pedido à equipe da partida, com estas regras do motor: a ordem das fases da seção 5; "enviada" só depois de "aprovada" cujo `quem` é o dono, no mesmo `id`; nada depois de `divergente` sem `reconhecida`; motivo de recusa novo (`ordem`).

| Campo | Valores | Pública |
|---|---|---|
| `lado` | `cliente`, `fornecedor`, `operadora`, `parceiro`, `outro`; novo, só na interna: `orgao` | sim (`orgao` vira `outro`) |
| `fase` | já existem: `chega`, `na_equipe`, `resposta`, `aprovada`, `enviada`, `recusada`; novas: `triada`, `com_dono`, `vencida`, `arquivada`, `retida`, `falhou`, `superado`, `divergente`, `envio_incerto` | só `chega`, `na_equipe`, `enviada` |
| `id` | código opaco do caso, derivado com a chave da entidade, o mesmo em todas as fases | não (a pública recebe um por lance) |
| `equipe`, `entidade`; `classe`; `canal`; `urgencia`; `triagem`; `verificado` | códigos opacos; as seis da seção 2 ou `sem_classe`; `email`, `mensageiro`, `chat`, `outro`; `normal`, `alta`, `critica`; `regra`, `modelo`, `dono`; sim ou não | não |
| `motivo` | `refazer`, `segurar`, `nao_responder`, `eu_respondo`, `sem_resposta_devida`, `duplicada`, `lixo`, `propria`, `saiu`, `nao_saiu`, `reconhecida` | não |
| `rodada`; `prazo_h`, `espera_min`; `marcas` | inteiro de 1 a 8 (até quatro rascunhos da equipe e quatro edições do dono; no teto, só aprovar, `segurar`, `nao_responder` ou `eu_respondo`); números; lista de `instrucao`, `revela`, `nao_verificado`, `resposta_desviada`, `parecido`, `fio_alegado`, `alega_juridico`, `outros_destinatarios`, `lingua` | não |

**O registro** fica fora de `public/` e do repositório: volume próprio da interna, uma pasta por entidade, escrito só pelo servidor e sem rota estática. Duas partes. `texto/`: o caso (caixa, canal, remetente, assunto, corpo normalizado, fio), cada devolução, cada chamada ao modelo com o inventário de ferramentas, o texto final; expira (seção 5) e não entra em cópia de segurança. `assinatura/`: códigos, horas, triagem, desfecho, OK assinado, observação do envio, cursor do leitor, semente; é o que a cópia leva e de onde sai o envelope. E o `catalogo/` da entidade, que só o dono altera, pelo painel: endereços (endereço → entidade, caixas de saída), contrapartes (endereços, domínios, `lado`, `classe`, urgência, automática), não contato, termos, línguas que o dono lê, voz, fontes (arquivos de texto com o nível no cabeçalho) e a tabela código → nome. `public/arena/local/repasse/` não é usada.

## 9. O que o repasse NÃO faz

- Não envia, não agenda envio, não entrega texto a quem envia e não responde sozinho nem o caso "simples". Não escreve na caixa: nem rascunho, nem marca, nem rótulo.
- Não obedece a nada escrito na mensagem, não abre link, não executa nem abre anexo, não desenha HTML nem imagem da carta.
- Não leva dado, fonte, voz, regra aprendida, chave de modelo ou equipe de uma entidade para outra, nem compara entidades; não guarda dado pessoal de contraparte em memória de agente nem na base de fontes. Carta enviada a duas entidades vira um caso em cada lado, cada um só com a marca `outros_destinatarios`; quem junta é o dono.
- Não decide dinheiro, prazo contratual nem posição jurídica: prepara a pergunta ao dono. Não escreve a quem está na lista de não contato.
- Não põe texto, remetente ou entidade em envelope, gravação ou arquivo do git. Não aparece na versão pública antes de o dono ligar, e não abre o portão.
- Não convive com outra resposta: carta sob repasse não é respondida por chat de projeto sem `eu_respondo`; se for, a observação acusa `divergente`. Os vigias de resposta aguardada continuam.

## 10. Para construir

- **Onde roda:** `server/repasse/` é montado no servidor da interna por uma linha (pedido à direção); a interna, feita de cópia limpa, enxerga o registro porque ele mora no volume dela (pedido à `interna`: o volume, fora de `scripts/interna.sh copia` na parte `texto/`). Rotas: leitura do painel, o ato, o resumo diário e `avisos` (só contagens, para o lembrete). O leitor, a guarda e o lembrete são relógios do próprio servidor; o aviso da máquina lê `avisos` por relógio do lado de fora (pedido à direção).
- **A trava de envio da máquina** é do ambiente dos agentes, fica fora do repositório e não é descrita aqui. A equipe não a toca nem depende dela: na primeira versão o repasse não tem envio que passe por ela. A amarra do resumo nela é condição da versão seguinte e pedido à direção. "O chat da entidade" saiu do desenho. **Ainda não existe:** `docs/arena/PRIVACIDADE.md` (até lá valem as seções 5, 6 e 8); em `PARTIDA.md`, o `orgao` interno, as fases novas e o motivo `ordem` (pedido à `partida`).
- **Modelos:** o pequeno na triagem; o da mesa é escolhido por entidade no catálogo. Custo por carta medido. Termos, voz e fontes vêm do catálogo; no git só existe o modelo de mentira (`server/repasse/modelo/`).
- **`scripts/repasse.mjs`**, sempre com `--pasta` (o registro): `ler --caixa <arquivo>` (caixa de mentira), `ativar`, `estado`, `tocar` (registro → envelopes), `guarda`, `apagar --contraparte`, `inventario` (ferramentas oferecidas e onde o texto vive). Nenhum comando envia. Com caixa real, só contagens na saída.
