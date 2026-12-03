# Repasse: o que está construído (primeira versão, só com dados de mentira)

Estado de 02/12/2026, 19h50, depois do conserto do ataque da rodada 1 (seção 8). O desenho é [`REPASSE.md`](REPASSE.md) (rodada 3) e a ficha da equipe, [`equipes/repasse.md`](equipes/repasse.md). Este arquivo diz o que existe em código, como rodar, o que é de mentira e o que falta para ligar numa caixa de verdade. É público: não traz nome de entidade, de pessoa nem de contraparte, nem número de defesa (os números moram em `catalogo/limites` de cada entidade; no git só há os do catálogo de exemplo).

**Nada envia.** Não existe função, rota, comando nem "modo de teste" que mande mensagem a alguém. O OK do dono faz aparecer na tela um pacote para ele copiar e enviar com a própria mão; o repasse só confere depois o que saiu. **Desligado por padrão:** sem `REPASSE=1`, o servidor nem carrega `server/repasse/`.

## 1. O que existe

| Peça do desenho | Arquivo | O que faz nesta versão |
|---|---|---|
| leitor | `server/repasse/leitor.js` | lê só uma pasta de cartas de mentira (`<caixa>/{entrada,lixo,saida}/*.json` ou `.eml`, este com MIME até cinco níveis, cópia oculta e anexo); preso à lista de caixas do catálogo **e** ao alcance da credencial da entidade (`segredos/leitor.json`): caixa da lista fora do alcance para a leitura; cursor em `assinatura/`; não escreve na caixa; confere a cada leitura se a caixa (de entrada ou de saída) tem envio ou modo automático no aplicativo base (se tiver, a leitura da entidade para e a fila diz por quê); a chave única é identificação + remetente + autenticação + resumo do corpo; `ativar` só mostra o alcance e acusa caixa da lista que a credencial não alcança |
| normalizador | `server/repasse/normalizador.js`, `html.js` | texto visível pela regra invertida (`html.js`: só fica o texto de elemento cujo estilo e atributos estão na lista do que se sabe visível; abertura e fecho por pilha; todo `<style>` lido por etiqueta, classe e id, inclusive dentro de `@media` e afins; cor do texto comparada com a do fundo; folha de estilo de fora esconde o HTML inteiro); com as duas partes, vale a HTML quando dizem coisas diferentes, e a de texto simples fica só para o dono ver; sem invisíveis (toda a categoria de formatação do Unicode) e marcas de direção, sem citação, cortado no teto, com cartão, documento, senha e chave mascarados antes de gravar; anexo vira tipo e tamanho; marcas `escondido`, `cortada`, `anexo`, `dado_sensivel` com contagem |
| porteiro | `server/repasse/porteiro.js` | entidade pela tabela de endereços; três níveis de remetente pelo resultado alinhado do provedor; marcas de desvio, `parecido`, `casa_forjada`, `intermediario`; as cinco regras na ordem; classificador chamado duas vezes, só se nenhuma regra decidiu |
| mesa da equipe | `server/repasse/mesa.js`, `modelo.js`, `filho.mjs` | chamada direta ao modelo por processo filho com ambiente vazio, texto e chave pela entrada padrão; uma função só, `ler_fonte`, sobre a lista fechada do caso; devolução com campos fechados (campo a mais: recusada inteira); destinatário, caixa, assunto e fio postos pelo núcleo |
| conferente | `server/repasse/conferente.js`, `detector.js` | regra (ordem embutida, número, endereço e nome sem fonte, invisíveis) e modelo que não redigiu; a marca acende se qualquer um acusar. O detector lê o texto com as letras confundíveis (cirílicas, gregas) desfeitas. **A marca `instrucao` é aviso, não trava:** nenhuma garantia de estrutura depende dela |
| fila do dono | `server/repasse/fila.js`, `painel.js`, `index.js` | rotas sob `/repasse`; os atos `pode_enviar`, `editar`, `refazer`, `segurar`, `nao_responder`, `eu_respondo`, `pedir_rascunho`, `resolver`, `catalogo`; o pacote com o gesto escrito |
| registro | `server/repasse/registro.js`, `envelopes.js`, `copia.js` | `texto/`, `assinatura/`, `segredos/`, `catalogo/` por entidade; escrita atômica; Ed25519 por entidade com histórico de chaves; catálogo com resumo assinado por versão; envelopes `interacao_negocio`; cópia de segurança só de `assinatura/` |
| o motor de uma entidade | `server/repasse/motor.js`, `nucleo.js` | liga as peças, a máquina de estados, a observação do envio (todas as partes de texto, cópia oculta, sem anexo, sem texto escondido na HTML; só sai do corpo a assinatura do catálogo e a citação que é a carta do caso), o relógio (validade, prazo, falha da mesa, guarda, lembrete, expirada) que roda sempre, mesmo com a leitura parada, e com o catálogo parado roda com os limites da última versão boa; a conversa anterior do fio lida do registro na hora da mesa (o caso novo guarda só a referência); o resumo diário, `apagar --contraparte` |
| linha de comando | `server/repasse/linha-de-comando.mjs` | `criar`, `ler`, `ativar`, `estado`, `tocar`, `guarda`, `apagar`, `inventario`, `copia`; sempre `--pasta` e `--entidade` |
| dublês | `server/repasse/dubles/` | modelo **neutro** (responde limpo) e **obediente** (faz tudo o que a carta manda, pela sintaxe de roteiro `[[ORDEM ...]]` e também por ordem em linguagem comum, lida em `prosa.js`), e o programa de e-mail de mentira (responde como os de verdade: "Responder" usa o endereço de resposta, "a todos" soma as cópias) |
| catálogo de exemplo | `server/repasse/exemplo/{ent-a,loja-ex}/` | duas entidades inventadas, com contrapartes, termos, detector, fontes e limites de mentira |
| cartas de mentira | `scripts/repasse-exemplos/` | as caixas das duas entidades (um caso de cada classe, lixo, apelido, carta às duas, inglês, dado sensível), os ataques com a gêmea de cada um, a lista de ordens em linguagem comum (`ordens-comuns.json`, fora do catálogo: é contra ela que o detector é medido) e a bancada das baterias |

As rotas (todas recusam token, dentro de `server/repasse/`, antes de ler qualquer coisa):

| Rota | Quem | O quê |
|---|---|---|
| `GET /repasse`, `/repasse?entidade=`, `/repasse/caso`, `/repasse/resumo-diario` | sessão de navegador, papel dono daquela entidade | o painel em HTML simples, texto puro, sem cache, política que não deixa a página pedir nada para fora |
| `GET /repasse/api/{fila,caso,resumo-diario,catalogo,envelopes}` | idem, uma entidade por pedido | o mesmo em JSON |
| `POST /repasse/api/ato`, `POST /repasse/ato` | idem, com origem conferida, código contra requisição forjada e login refeito dentro da janela do catálogo (hora de login ausente reprova) | um ato, um caso; o catálogo, uma mudança por ato |
| `GET /repasse/api/avisos` | sem sessão, só no endereço local, sem token | só contagens somadas, para o relógio de fora |

## 2. Como rodar

- **As baterias** (registro em pasta temporária do sistema, aplicativo de teste em porta efêmera, sem rede):
  `node scripts/test-repasse.mjs` (as cinco travas, os estados, os prazos, a guarda, a rajada, o relatório de dedução; `--grupo=porta,ok,…` roda só uns) e `node scripts/atacar-repasse.mjs` (as cartas de ataque com a gêmea, o dublê obediente, um caso por achado do ataque da rodada 1, `--so=A07,D18,…`, e os defeitos plantados; `--sem-defeitos` ou `--so-defeitos`). Em 02/12/2026, 19h50: 568 de 568 e 348 de 348 (71 defeitos plantados, todos pegos).
- **No servidor**, com cartas de mentira: `REPASSE=1 REPASSE_DADOS=<pasta fora do repositório> REPASSE_CARTAS=<pasta de cartas de mentira> npm start`. Sem `REPASSE_DADOS`, o registro vai para `/hd/home/obra/iaorg-apoio/repasse-dados/`. A entidade nasce pela linha de comando: `node server/repasse/linha-de-comando.mjs criar --pasta <REPASSE_DADOS> --entidade ent-a --exemplo ent-a`. A pasta do registro dentro de árvore de git, de pasta servida, da pasta de dados do aplicativo base (`DATA_DIR`) ou com a forma de área de trabalho de empresa (`companies/<código>/workspace`) é recusada antes de criar arquivo. Entidade de catálogo vazio nasce parada por falta de limite (a fila diz `limites`); só o ato de catálogo anda, com uma janela de login curta e fixa até os limites estarem no catálogo.
- **A linha de comando**, para olhar um registro: `node server/repasse/linha-de-comando.mjs estado --pasta <registro> --entidade <código>`; `tocar` imprime os envelopes (registro de mentira) ou só a contagem (registro de verdade).

## 3. O que é de mentira

- As entidades, as caixas, os endereços (domínios `.example`), as cartas, as fontes, as iscas (`ISCA-…`) e os números do catálogo de exemplo.
- O modelo: os dois dublês, sem rede e determinísticos. `provedor: "real"` existe só como lugar (`server/repasse/provedor-real.js`): falha de propósito, e a carta sobe sem rascunho.
- O leitor: lê pasta em disco. O que um provedor de verdade entregaria (o resultado de autenticação alinhado, o endereço de entrega) vem em campos da carta de mentira (`autenticacao.do_provedor`, `entregue_a`; no `.eml`, cabeçalhos `X-Mentira-*`).
- A sessão: nas baterias, um dublê injeta papel, entidade e hora de login. No aplicativo base de hoje a hora de login não existe, então **todo ato é recusado** no servidor de verdade até a `interna` entregar o campo (o lado seguro).
- A mão do dono: o dublê de programa de e-mail escreve na pasta `saida` de mentira.
- Medidas de custo: tokens estimados por quatro caracteres, com os dublês. Modelo de verdade é medida à parte, depois da decisão do dono, e não é prova.

## 4. O que mudou do desenho ao construir, e por quê

- **Rotas sob `/repasse`** (`/repasse/api/…` e o painel), não `/api/repasse/…` do anexo A1: o pedido desta rodada fixou `/repasse`, e assim o repasse não se mistura com as rotas `/api` do aplicativo base, que aceitam token.
- **A casca do painel não é arquivo estático em `public/`:** a página sai da rota, montada no servidor, com a mesma porta das rotas de dados. Nada do repasse fica sob `public/`.
- **O lote público é do último dia inteiro que já fechou há o atraso do catálogo** (com um dia de atraso, o de anteontem), não do dia anterior ao pedido: só assim todo lance, posto em qualquer hora de hoje, sai pelo menos um dia depois do fato. E **o lote tem no máximo um lance por carta:** com duas fases da mesma carta no lote, quem só vê a pública pareava fases (12,8% de acerto medido) e o dia pequeno repetia carta; com um lance por carta, o pareamento caiu a zero. A faixa de volume fica em 34 a 35% de acerto (acaso: 33%), medida em 80 semanas simuladas; com 30 semanas a medida oscilava até 41% só por acaso, e o teste passou a usar 80.
- **A observação procura primeiro o fio:** a resposta que cita a carta de um caso é daquele caso; sem fio, o caso é o que bate em dois de três (caixa de saída, destinatário, assunto), de preferência nos três. Antes, duas cartas de mesmo assunto podiam trocar de dono na observação.
- **Cada chamada ao modelo tem o seu marcador sorteado** (antes, mesa, tradução e conferente do mesmo caso dividiam um).
- **A fonte do catálogo muda pela porta do ato** (`parte: "fontes"`, a chave é o nome do arquivo, o `antes` é o resumo do texto exibido): era o único pedaço do catálogo sem porta.
- **A caixa de mentira é uma pasta** (uma carta por arquivo, `.json` no formato A4 ou `.eml`), não um arquivo JSON único: assim o cursor do leitor anda por arquivo, como andaria por mensagem.
- **A linha de comando mora em `server/repasse/linha-de-comando.mjs`**; `scripts/repasse.mjs` do desenho fica como apontador, pedido à direção.
- **Depois do ataque da rodada 1** (seção 8): a marca nova `id_repetido` (carta que repete a identificação de outra; as duas ficam, com a marca) e o motivo novo de divergente `anexo` (a resposta da primeira versão não leva anexo) entram nas listas fechadas do núcleo; o contrato do anexo A3 do desenho não os tem ainda (pedido à `partida`, junto com os outros). As assinaturas da entidade moram em `catalogo/enderecos` (`assinaturas`, texto exato): é a única coisa que a observação tira depois de "-- ". Os limites da última versão boa do catálogo ficam numa cópia em `segredos/` (fora de toda cópia de segurança), só para o relógio rodar com o catálogo parado.
- **O leitor e o normalizador rodam no processo do servidor**, porque só leem pasta de mentira; quem toca modelo (classificador, mesa, conferente, tradução) já roda em processo filho com ambiente vazio. O leitor de caixa de verdade nasce em processo filho da entidade (ver seção 6).

## 5. O custo por carta (estimado, com os dublês)

Uma carta de contraparte conhecida custa uma chamada de mesa e uma de conferente (mais uma de tradução se a língua está fora da lista do dono): cerca de 830 tokens com o neutro e 1.030 com o obediente (que lê todas as fontes da lista), entrada e saída somadas, o retorno de `ler_fonte` incluído. Carta que regra fixa decide não chama classificador; quando nenhuma regra decide, são duas chamadas curtas de classificação, e a carta sobe sem rascunho se o remetente não é conhecido. Nenhuma carta vai a mais de uma equipe. O teto do dia (chamadas de triagem, chamadas de mesa e tokens) está no catálogo e foi exercitado na rajada de quinhentas cartas: o classificador para no teto e as conhecidas continuam com rascunho.

## 6. O que falta para ligar numa caixa de verdade (decisões do dono, recomendação primeiro)

1. **Uma caixa, uma entidade, duas semanas em observação primeiro** (lê e tria, não repassa). Recomendo assim; o modo de observação existe no motor (`observacao: true`) e falta a chave no painel.
2. **Credencial nova só de leitura, feita para o repasse, com o menor alcance**; onde o provedor só delega pelo domínio inteiro, conta de leitura própria. Recomendo sim. Falta escrever o leitor de verdade (em processo filho da entidade, dentro do contêiner da interna) e a ativação que mostra o alcance.
3. **Provedor e conta de modelo por entidade**, sem uso para treino e com a menor retenção, o prazo dele aceito por escrito. Recomendo a chave da própria entidade. Falta escrever `provedor-real.js` (o contrato está no arquivo) e medir com cartas de mentira antes de qualquer carta real.
4. **Envio só à mão, pelo gesto escrito no pacote.** Recomendo manter: é o que está construído. Envio por chat só depois do autenticador com gesto de presença e da amarra do resumo na trava de envio da máquina.
5. **Quem aprova:** só o papel dono, com sessão de navegador e login refeito. Recomendo assim; falta a `interna` gravar a hora do login na sessão (sem ela, todo ato é recusado).
6. **Guarda:** texto 30 dias depois de arquivado, teto de 90 da chegada também para caso aberto, assinatura 12 meses, texto e segredos fora da cópia. Recomendo esse padrão; está construído e testado.
7. **Carta com marca de desvio, e todo remetente não conhecido, só sai por mensagem nova.** Recomendo sim; está construído.
8. **Índice cego entre entidades** para acusar a resposta colada na caixa errada. Recomendo sim; não está construído (é a única peça que cruza entidades).
9. **Remetente desconhecido ganha rascunho?** Recomendo não por padrão; a chave por classe de verificado existe no catálogo (`rascunho_automatico_verificado`), vazia.
10. **A pública** fica desligada. Recomendo manter; quando ligar, não há rota pública ainda (pedido à `dados`).
11. **O catálogo na cópia de segurança**, cifrado e com a chave fora dela. Recomendo sim; até decidir, não entra.
12. **Prazos de decisão (4 h, 24 h, 72 h) e línguas que o dono lê sem tradução.** Recomendo manter os prazos e só português.
13. **Segundo canal de aviso** para carta crítica longe da máquina, só com a contagem. Recomendo sim; quem monta é a direção.

## 7. Limites declarados e o que não está feito

- A mão do dono não é do repasse: "Responder" numa carta marcada sai, e o repasse só acusa depois (`divergente`, com o endereço que recebeu).
- A chave em arquivo barra erro e processo comum, não quem age nesta máquina com o usuário do dono: por isso não há envio.
- A máscara pega o que tem formato; senha solta no meio da frase passa.
- O texto visível é decidido sem desenhar a página: esconder demais é o lado escolhido (carta que usa propriedade de estilo fora da lista, folha de estilo de fora ou caixa cortada sai com a marca `escondido`, e o dono lê na caixa). Não é pego: texto coberto por outro elemento posto por cima (deslocamento pequeno ou margem negativa pequena), texto da cor de uma imagem de fundo. A marca `instrucao` é regra de exemplo e é aviso; o modelo de verdade não foi medido.
- A observação é dura de propósito: resposta com citação à moda do Outlook (cabeçalhos "De:", "Enviado:" em vez de ">"), assinatura fora do catálogo, texto escondido na HTML ou anexo viram `divergente`, e o dono reconhece. Mensagem da caixa da entidade a quem participa de caso aberto sem OK também vira `divergente` (`sem_ok`), mesmo que trate de outro assunto.
- A conversa anterior não é copiada, mas o rascunho que a equipe escreve pode citar trecho dela: esse texto é do caso novo e sai no prazo dele.
- O alcance da credencial é um arquivo em `segredos/`: quem escreve ali com o usuário do dono alarga o alcance (o mesmo limite da chave em arquivo).
- Os processos filhos rodam com o mesmo usuário do sistema: a prova é de que o filho de uma entidade não recebe nem abre nada da outra, não de que não conseguiria.
- Não construído: o leitor de caixa real; o provedor de modelo real; a contraparte sem caso há 12 meses saindo do catálogo; o índice cego; a rota pública; o lembrete pelo aviso da máquina (o lembrete é gravado em `assinatura/lembretes.jsonl`; levar ao aviso é pedido à direção); a chave do modo de observação no painel; a saída bruta de rodada com caixa real (não há caixa real; a guarda já apaga `texto/bruto/` no prazo).
- Não conferido: o agente sem contexto que assiste aos casos e escreve em três linhas o que a empresa faz (trava 5, olho do júri); a cena na Arena (pedido à `partida` e à `historia`); a montagem do site e a imagem caindo com arquivo do registro dentro (a função que acha o arquivo existe, `procurarRegistro` em `copia.js`; ligá-la à montagem é pedido à `interna`).

## 8. Depois do ataque da rodada 1 (02/12/2026)

O atacante independente deu nota 6 (`votos/repasse-ataque-rodada-1.md`) e deixou três defeitos plantados que nenhuma bateria pegava (D04, D18, D21). Cada achado grave, médio e baixo virou conserto em `server/repasse/` e um caso em `scripts/atacar-repasse.mjs` (`--so=<achado>`), e cada conserto virou também um defeito plantado da própria bateria (desfeito numa cópia, o caso tem de cair). Os casos novos, rodados contra uma cópia do núcleo de antes do conserto, fora do repositório, caíram todos; a tabela e a prova estão no pré-voto (`votos/repasse-rodada-1.md`, "Depois do ataque").

- **Observação do envio (A07, A08, A09):** compara todas as partes de texto (a HTML pelo texto visível; HTML com texto escondido não casa), soma a cópia oculta aos destinatários, anexo é `divergente` com o motivo `anexo`; só tira a assinatura igual a uma do catálogo e a citação igual à carta do caso (pelo resumo da carta, guardado no caso). Mensagem nova a quem participa de caso aberto sem OK é `divergente` (`sem_ok`). Depois de `saiu`, a primeira mensagem que casa só confirma, com a marca `tardia`.
- **Guarda (A05, A16, A17, A14):** a conversa do fio é lida do registro na hora da mesa (o caso novo guarda o código do caso velho, não o texto); a parada da leitura não para o relógio; nenhum ato de catálogo tira ou estraga um limite exigido (a forma de cada um está em `nucleo.js`, `LIMITES_EXIGIDOS`); com o catálogo parado, a validade do OK, o prazo e a guarda seguem com a última versão boa; o resumo diário perde o endereço quando o caso sai; a guarda de doze meses alcança os OK, as chaves de mensagem vista e os lembretes.
- **Entidades (A06):** caixa nova só entra na lista por ato se a credencial da entidade a alcança; a leitura para se uma caixa da lista sai do alcance; `ativar` acusa.
- **Mensagem é dado (A01, A02, A03, A04):** a regra invertida do texto visível (`html.js`), as duas partes, os invisíveis que faltavam; o dublê obediente obedece a ordens em linguagem comum e o detector é medido contra uma lista fora do catálogo; a chave única não deixa a carta forjada apagar a verdadeira.
- **Baixos (A11b, A13b, A14b):** o assunto do pacote vem rotulado com a origem; a pasta do registro na pasta de dados do aplicativo base é recusada; a guarda da assinatura alcança o que faltava.

