# As equipes da Arena

O índice de todas as equipes: quem são, em que ordem entram, de quem dependem, que arquivos são de cada uma, que modelo usa cada papel, como se vota e o que acontece quando o voto reprova. Um arquivo por equipe, para qualquer pessoa ou agente pegar o trabalho sem a conversa de quem coordenou.

Direção: [`../DIRECAO.md`](../DIRECAO.md) (vale por cima de tudo). Roadmap: [`../ROADMAP.md`](../ROADMAP.md). Contrato entre as peças: [`../INTERFACES.md`](../INTERFACES.md). Método: [`../METODO.md`](../METODO.md). Acervo: [`../ACERVO.md`](../ACERVO.md).

## 1. O que é uma equipe

Toda equipe tem duas metades, que nunca se misturam:

- **Quem constrói:** de dois a cinco papéis que escrevem os arquivos da equipe e conferem o próprio trabalho em rodadas de prova. **Em toda equipe um dos papéis é o roteirista da Arena** (seção 1.1).
- **Quem vota (o júri):** quatro olhos diferentes, presididos por um dos sete heads da direção. **Em todo júri um dos olhos é o roteirista da Arena** (seção 1.1). O júri não constrói, não corrige e não recebe a conversa de quem construiu. Recebe os caminhos e a régua.

A **régua** é a lista de 9 a 13 critérios da equipe, cada um com o que vale 10 e o que vale 7. Ela existe para o voto não ser de gosto. **O critério "Roteiro" entra em toda régua** (seção 1.1).

### 1.1. O roteirista em toda equipe e em todo júri (decisão do dono do produto, 01/12/2026)

A bíblia do roteiro é [`../ROTEIRO.md`](../ROTEIRO.md); o papel está na sua seção 6 e a régua do roteiro, na seção 7. O roteirista não escreve os arquivos de código da equipe: lê o que a equipe põe na tela ou no texto e responde pelo que quem assiste vai entender.

- **Antes de construir:** escreve, em até cinco linhas, o que quem assiste vai entender quando a peça estiver pronta; lista os fatos que a peça usa e de onde vem cada um; confere cada mecânica com o catálogo de ações e cada lugar com o glossário; marca o que é simulação. A equipe só começa a construir depois dessas linhas.
- **Durante:** olha cada lance novo como quem nunca viu a empresa. Confere que o nome vem primeiro, que a nossa ação vem antes da mecânica do gênero, que causa e efeito estão no mesmo lugar e no mesmo personagem, que o texto vem atrás da imagem, que não há frase de efeito nem texto de pedido. Escreve uma ficha de observação do que leu (seção 5, regra das fichas).
- **No voto:** o roteirista da equipe vota no pré-voto, como os outros papéis. No júri, o roteirista é um dos olhos e é **outro agente**, que não construiu nada daquela entrega e não recebe a conversa de quem construiu (seção 7, itens 2 e 9). Nos dois casos vota todos os critérios da régua, não só o de Roteiro, com prova de cada nota.
- **Equipe sem tela:** quando a entrega não põe nada na tela nem em texto (infraestrutura, medida, teste), o roteirista confere o que a entrega protege ou alimenta do roteiro: o fato com hora, a marca de simulação, a ausência de texto de pedido e de dado pessoal. A nota de Roteiro dessas equipes é dada pelo que elas deixam passar ou barrar.

**O critério "Roteiro" entra em toda régua**, como último critério, com a mesma redação-base da seção 6 de `ROTEIRO.md`:

> **Roteiro.** A peça conta algo verdadeiro e legível. Quem assiste sabe de quem é a ação, o que a empresa está fazendo e por quê. Cada lance tem um fato real com hora; a simulação é marcada. A nossa ação vem antes da mecânica do gênero. Nenhum texto de pedido aparece. O nome vem primeiro.

Cada pedido de equipe adapta o que vale 10 e o que vale 7 ao que aquela equipe entrega. O protocolo:

1. O roteirista dá a nota de Roteiro com a prova (o quadro, o tempo do vídeo, a linha do texto) e a escala do `ROTEIRO.md`: 9,5 ou mais, alguém de fora conta o que a empresa fez; 8, verdadeiro e limpo, mas pede explicação; 6 a 7, um lance sem fato, um rótulo no lugar do nome ou mecânica do gênero sem causa nossa; abaixo de 6, inventa ou mostra texto de pedido.
2. Entra na conta como qualquer outro critério (seção 7, itens 4 a 6), com a trava de nota abaixo de 9.
3. Nota abaixo de 9 em Roteiro reprova a entrega, mesmo que todos os outros critérios passem, e entra entre as três correções.
4. Na entrega que mostra a partida, o júri aplica também a régua de 13 critérios do roteiro (`ROTEIRO.md`, seção 7) e a prova do critério 13: depois de assistir, cada olho escreve em três linhas, sem olhar de novo, o que a empresa faz e como trabalha. Se as três linhas falarem do jogo e não da empresa, Roteiro fica abaixo de 6.
5. O voto gravado (seção 7, item 8) diz qual olho foi o roteirista e traz a ficha dele.

## 2. Regras que valem para todas

- Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Ninguém faz commit nem mexe em git:** a direção de jogo confere e grava.
- Antes de escrever, leia inteiros: a direção, o seu arquivo de equipe, a fase do roadmap que é sua e o tópico do acervo. Siga o método: observe, anote com prova, insira no contexto, avalie na régua, refaça.
- Mexa **só** nos seus arquivos (seção 5). Se precisar de mudança em arquivo de outra equipe, não mude: descreva a mudança exata na resposta final (seção 9).
- **Grave cedo no disco** uma primeira versão completa dos seus arquivos e melhore por cima. Se a sessão cair, o que está no disco é o que fica.
- Estilo do projeto (`CONTRIBUTING.md`): JavaScript ESM sem etapa de build, sem dependência nova, textos em português do Brasil, frases curtas, comentário que explica o porquê.
- **Tudo original.** As convenções do gênero de arena de três rotas são livres. Nome, herói, item, criatura, mapa, frase, melodia ou termo de marca de jogo existente são proibidos.
- Nada estratégico, nenhuma senha, chave, token ou dado pessoal em código, documento, foto ou resposta. O repositório é público.
- Servidores já no ar (não suba outro na mesma porta, não derrube): **4173** serve a pasta de trabalho inteira. A Arena abre em `/arena.html`.
- Fotos de trabalho fora do repositório, em `/hd/home/obra/iaorg-apoio/fotos/<equipe>/r<rodada>/` (a equipe do mapa usa a pasta `arena`). A pasta temporária do sistema some quando o aplicativo reinicia.
- Nada vai a público. O portão (`mundos/portao.json`) fica fechado; só o dono abre.

## 3. A direção de jogo

É a linha principal de trabalho, não uma equipe da fila. Ela escreve os pedidos, dispara uma equipe por vez, chama o júri, grava no git, envia aos dois remotos, marca os estados no roadmap e leva ao dono o que só ele decide. Os itens que a direção constrói não têm júri próprio: passam por uma auditoria independente, que tenta derrubar o que foi feito, e a direção corrige.

## 4. Ordem de entrada e dependências

Fila indiana: **uma equipe por vez.** A ordem segue a da direção (o mapa; as unidades e a partida com dados simulados; a interface; a história, o narrador e os melhores momentos; a trilha e o som; o trabalho real ao vivo; o voto de todos).

| Ordem | Equipe | Arquivo | Passo da direção | Entra depois de | Entrega para |
|---|---|---|---|---|---|
| 0 | `plataforma`, entrada curta: só `AR-PUBL-009` (a trava do portão) | [`plataforma.md`](plataforma.md) | 7 | — | todas: a montagem não publica a página antiga |
| 1 | `mapa`, passagem 1 | [`mapa.md`](mapa.md) e [`mapa-voto.md`](mapa-voto.md) | 1 | — | todas |
| 2 | `partida` | [`partida.md`](partida.md) | 2 | a terceira rodada do mapa (usa a planta do mapa) | `mapa`, `unidades`, `interface`, `historia`, `reprise`, `som`, `dados` |
| 3 | `mapa`, passagem 2 | [`mapa-voto.md`](mapa-voto.md) | 2 | `mapa` 1 aprovada e `partida` | `unidades`, `interface`, `reprise`, `som` |
| 4 | `unidades` | [`unidades.md`](unidades.md) | 2 | `mapa` 2 e `partida` | `interface`, `reprise`, `mapa` 3 |
| 5 | `interface` | [`interface.md`](interface.md) | 3 | `mapa` 2, `partida`, `unidades` | `reprise`, `acesso` |
| 6 | `historia` | [`historia.md`](historia.md) | 4 | `partida` | `campanha`, `reprise`, `som` |
| 7 | `campanha` | [`campanha.md`](campanha.md) | 4 | `partida`, `historia` | `reprise`, `plataforma`, `lancamento` |
| 8 | `reprise` | [`reprise.md`](reprise.md) | 4 | `mapa` 2, `partida`, `unidades`, `interface`, `historia` | `som`, `plataforma`, `lancamento` |
| 9 | `som` | [`som.md`](som.md) | 5 | `partida`, `historia`, `reprise` | `acesso` |
| 10 | `dados` | [`dados.md`](dados.md) | 6 | `partida` | `interna`, `plataforma`, `privacidade`, a segunda passagem |
| 11 | segunda passagem de `partida`, `unidades`, `reprise`, `interface` e `campanha`, uma por vez, nesta ordem | cada uma no seu arquivo | 6 | `dados` | o que só fecha com os dados e com a reprise: a fase 05, a fase 09, a linha do tempo e a câmera do diretor na tela (`AR-HUD-005`, `010` a `013`, `016` a `020`, `026`), o ao vivo na reprise (`AR-NARR-012`), os objetivos como partidas (`AR-CAMP-012`, `013`, `016`, `017`, `019`, `021`, `022`) |
| 12 | `interna` | [`interna.md`](interna.md) | 6 | `dados` | o dono, em privado |
| 13 | `mapa`, passagem 3 | [`mapa-voto.md`](mapa-voto.md) | 7 | `unidades` | o voto geral |
| 14 | `desempenho` | [`desempenho.md`](desempenho.md) | 7 | tudo o que se vê | o voto geral |
| 15 | `privacidade` | [`privacidade.md`](privacidade.md) | 7 | `dados`, `interna` | `plataforma`, o voto geral |
| 16 | `testes` | [`testes.md`](testes.md) | 7 | as regras e a tela | todas |
| 17 | `acervo` | [`acervo.md`](acervo.md) | 7 | todas | todas |
| 18 | `plataforma` | [`plataforma.md`](plataforma.md) | 7 | `reprise`, `privacidade` | o dono, na prévia privada |
| 19 | `privacidade`, segunda passagem: `AR-PRIV-004`, `017`, `018`, `020`, `021`, `022`, `029` e `030` | [`privacidade.md`](privacidade.md) | 7 | `plataforma`, `testes` | o voto geral |
| 20 | voto geral e sessão com o dono | [`../roadmap/22-lancamento.md`](../roadmap/22-lancamento.md) | 7 | todas as de cima | o dono decide |
| depois | `acesso`, `biblioteca`, `lancamento`, `multiempresa`, `editor` | cada um no seu arquivo | depois do dono | a decisão do dono | o mundo |

Medir e atacar não esperam a vez: a cada equipe que fecha, uma coleta mede as quatro cenas de desempenho e o atacante de privacidade tenta o que tiver superfície pública. Isso é coleta e auditoria, não uma equipe nova na fila.

## 5. Os arquivos de cada equipe

**Duas equipes nunca escrevem o mesmo arquivo.** Cada linha desta tabela é de uma equipe só, para sempre. A regra que torna isso possível: a equipe do mapa é dona da página e dos arquivos soltos na raiz de `public/arena/`; todas as outras trabalham dentro da própria subpasta e se encaixam pelo contrato de [`../INTERFACES.md`](../INTERFACES.md), seção 4.

| Equipe | Só ela escreve |
|---|---|
| `mapa` | `public/arena.html`; os arquivos soltos na raiz de `public/arena/` (não as subpastas das outras equipes); `public/arena/modelos/**`; `public/arena/_exemplo/**` (pasta de teste, apagada no fim); `scripts/foto-arena.mjs` |
| `partida` | `public/arena/partida/**`; `scripts/test-partida.mjs`; `scripts/simular-partida.mjs`; `docs/arena/PARTIDA.md`; herdados da fila antiga: `public/rpg.js`, `server/rpg.js`, `scripts/test-rpg.mjs` |
| `unidades` | `public/arena/elenco/**`; `docs/arena/ELENCO.md` |
| `interface` | `public/arena/hud/**`; `docs/arena/HUD.md` |
| `historia` | `public/arena/historia/**`; `scripts/test-narrador.mjs`; `docs/arena/NARRADOR.md`; `docs/arena/GLOSSARIO.md`; herdado: `public/narrativa/**` |
| `campanha` | `public/arena/campanha/**`; `scripts/capitulos.mjs`; `scripts/test-campanha.mjs`; `docs/arena/CAMPANHA.md` |
| `reprise` | `public/arena/diretor/**`; `scripts/gravar-reprise.mjs`; `scripts/test-reprise.mjs`; `docs/arena/REPRISE.md` |
| `som` | `public/arena/som/**`; `scripts/ouvir-arena.mjs`; `docs/arena/SOM.md`; herdado: `public/som/**` |
| `dados` | `public/arena/fontes/**`; `server/arena/**`; `server/station.js`; `server/vitrine.js`; `public/assinatura.js`; `public/vitrine-fonte.js`; `plugins/iaorg/**`; `scripts/test-station.mjs`; `scripts/test-vitrine.mjs`; `scripts/test-assinatura.mjs`; `scripts/test-arena-servidor.mjs`; `scripts/simular-estacao.mjs`; `scripts/demo-ao-vivo.mjs`; `scripts/empresa-demo.mjs`; `docs/estacao/CONTRATO.md`; `docs/mundos/CONTRATO.md`; `docs/arena/DADOS.md` |
| `interna` | `docker-compose.interna.yml`; `scripts/interna.sh`; `scripts/foto-interna.mjs`; `docs/arena/INTERNA.md`; `public/mundos-ui.js`; em `public/app.js` e `public/index.html`, só as linhas da entrada da Arena |
| `desempenho` | `scripts/medir-arena.mjs`; `scripts/orcamento-arena.mjs`; `public/arena/medidor/**`; `docs/arena/DESEMPENHO.md` |
| `privacidade` | `scripts/test-vazamento.mjs`; `scripts/atacar-arena.mjs`; `docs/arena/PRIVACIDADE.md`; `docs/arena/AMEACAS.md` |
| `plataforma` | `mundos/**`; `server/ponte.js`; `scripts/test-ponte.mjs`; `scripts/vigia-arena.mjs`; `docs/arena/OPERACAO.md`; `docs/chegada/CUSTOS.md` |
| `testes` | `.github/workflows/**`; `scripts/conferir.mjs`; `scripts/test-arena-fumaca.mjs`; `scripts/fotos-de-regressao.mjs`; `scripts/guardas/**`; `docs/arena/TESTES.md` |
| `acervo` | `docs/arena/ACERVO.md`; `docs/arena/METODO.md`; `docs/arena/DECISOES.md`; `docs/arena/fotos/**`; `docs/arena/guias/**`; `docs/arena/observacoes/LEIA.md`; `docs/arena/observacoes/_modelo.md`; `README.md`; `CONTRIBUTING.md` |
| `biblioteca` | `pacotes/**`; `docs/arena/BIBLIOTECA.md`; `docs/arena/CREDITOS.md`; `.github/ISSUE_TEMPLATE/**`; `SECURITY.md` |
| `multiempresa` | `server/multiempresa/**`; `public/arena/empresa/**`; `scripts/test-multiempresa.mjs`; `docs/arena/MULTIEMPRESA.md` |
| `editor` | `public/arena/vestes/**`; `public/arena/editor/**`; `scripts/validar-veste.mjs`; `scripts/criar-veste.mjs`; `docs/arena/EDITOR.md` |
| `acesso` | `public/arena/acesso/**`; `public/arena/idiomas/**`; `scripts/test-idiomas.mjs`; `docs/arena/ACESSIBILIDADE.md` |
| `lancamento` | `docs/arena/lancamento/**` |
| direção de jogo | `docs/arena/DIRECAO.md` (só por ordem do dono); `docs/arena/ROADMAP.md`; `docs/arena/roadmap/**`; `docs/arena/equipes/**`; `docs/arena/INTERFACES.md`; `docs/arena/votos/**`; `docs/arena/termos-proibidos.txt`; `docs/chegada/RETOMAR.md`; `docs/chegada/ROTEIRO.md`; `docs/rpg/**` (só os ponteiros); `server/index.js`; `server/engine.js`; `scripts/mundo-dev.mjs`; `scripts/foto-mundo.mjs`; `package.json`; `package-lock.json`; `public/worlds/**` (só a limpeza dos itens `AR-BASE-017` e `AR-BASE-026`); o git |

Três regras completam a tabela:

- **Fichas de observação:** qualquer equipe cria uma ficha **nova** em `docs/arena/observacoes/<tópico>/`, com o nome `AAAA-MM-DD-<equipe>-<tela>.md`. Ninguém edita a ficha de outra equipe.
- **O resto do repositório é o projeto base**, de outro autor. Ninguém edita sem item no roadmap e sem a direção decidir.
- **O escritório e os mundos antigos** (`public/office.js`, `public/mundo.*`, `public/worlds/`, `docs/mundos/estudos/`) estão parados: sem trabalho novo.

## 6. Que modelo usa cada papel

Construção em Opus. Síntese, direção e auditoria (o júri) em Fable. Coleta em Sonnet ou Haiku. **Sempre uma equipe por vez; agentes Fable, um de cada vez.**

| Papel | Modelo | Como |
|---|---|---|
| Quem constrói, em todas as equipes | Opus | um agente por equipe, que encarna os papéis; recebe o arquivo da equipe e os caminhos, não a conversa |
| O júri, em todas as equipes | Fable | um agente que vota como os quatro olhos, um de cada vez, cada um com a própria lista de provas |
| O júri na rodada geral e em tudo o que vai a público | Fable | quatro agentes em fila, um por olho, sem ler o voto do anterior |
| A direção de jogo: pedidos, síntese, decisão, texto final, gravação | Fable | a linha principal |
| Auditoria independente dos itens da direção | Fable | um agente que recebe só os caminhos e tenta derrubar |
| Coleta: tirar fotos, rodar testes e medidas, extrair o histórico, listar arquivos | Sonnet ou Haiku | resumo curto com os caminhos; sem julgamento |

Exceções por equipe: em `historia`, `campanha` e `lancamento`, o texto final que vai ao público (vocabulário do narrador, crônica, texto de lançamento) é escrito em Fable. Em `privacidade`, o atacante é Fable. Em `acervo`, a escrita é Fable e a conferência dos caminhos é coleta.

Antes de disparar qualquer equipe, a direção confere o ritmo de uso da conta, como descreve [`../../chegada/RETOMAR.md`](../../chegada/RETOMAR.md). Se o ritmo mandar segurar, espera.

## Regra de máquina: capturas de tela (vale para todas as equipes, desde 01/12/2026)

Em 01/12/2026, às 12h39, treze navegadores sem tela abertos em paralelo por agentes desta frente, com a placa de vídeo dedicada acordada, deixaram a máquina sem memória e ela travou por uma hora e meia. O dono mandou limitar. Por isso:

1. **Uma captura por vez.** Nunca dispare duas em paralelo (nada de `&` nem de laço em segundo plano). `scripts/foto-arena.mjs` e `scripts/foto-mundo.mjs` têm uma fila que segura a segunda, mas a regra vale também para qualquer script novo: importe `scripts/fila-captura.mjs` antes de abrir o navegador.
2. **Sem a placa dedicada.** A captura sai por software. `--gpu` é ignorado sem `FOTO_GPU=1`, e só a direção mede quadros por segundo, sozinha na máquina.
3. **Só uma equipe que abre navegador roda por vez.** Júri e equipe que fotografam a mesma página não rodam juntos.
4. Tire menos fotos e escolha melhor. A captura por software leva perto de 20 segundos.
5. Há um guardião de memória na máquina que fecha navegadores automáticos em excesso. Se uma captura morrer sem motivo, espere e refaça, uma por vez.

## 7. O protocolo do voto

1. **Pré-voto de quem construiu.** Ao fim de cada entrega, os próprios papéis votam na régua. Com mediana abaixo de 9,5, a rodada termina ali: o pré-voto é gravado, com as três correções, e a mesma equipe refaz, sem gastar o júri. Com 9,5 ou mais, a direção chama o júri. O pré-voto serve de triagem. **Nunca aprova nada sozinho.** O pré-voto usa a mesma régua, o mesmo modelo de arquivo e a mesma conta do júri: notas de meio em meio ponto e nota de cada papel pela média dos critérios, com a trava. Na terceira rodada seguida com pré-voto abaixo de 9,5, a direção chama o júri assim mesmo, para um olhar de fora, e aplica a seção 8, item 6: pré-voto reprovado conta como reprovação.
2. **O júri recebe só os caminhos:** os arquivos, as fotos da última rodada, as medidas, os testes e a régua. Não recebe a conversa nem o pré-voto.
3. **Cada olho confere por conta própria:** abre as fotos, tira as suas, roda os testes, mede. **Nota sem prova não vale.**
4. **Cada olho dá uma nota a cada critério da régua**, de 0 a 10, de meio em meio ponto, com o caminho da prova e uma frase do que viu.
5. **A nota do olho** é a média das notas dos critérios, arredondada para baixo em meio ponto. Trava: se algum critério ficou abaixo de 9, a nota do olho é a nota desse critério. Um defeito visível não se esconde na média.
6. **A nota da equipe** é a mediana das quatro notas (a média das duas do meio). **Passa com 9,5 ou mais e nenhum voto abaixo de 9.**
7. **Votos cruzados:** o júri da própria equipe vota sempre a entrega inteira, pela régua da equipe. A coluna 'Vota' do roadmap diz, item a item, que júri fecha o item; quando é outro (desempenho, privacidade, acesso…), a direção chama esse júri só para esses itens, com os critérios da régua dele que se aplicam. O item só fecha com os dois aprovados.
8. **Todo voto é gravado** em `docs/arena/votos/<equipe>-rodada-<n>.md`, no modelo de [`../votos/_modelo.md`](../votos/_modelo.md), dizendo quem votou: quem construiu (pré-voto) ou o júri. Só com o voto do júri aprovado a direção grava no git e marca "feito" no roadmap, com o caminho do voto. Os registros que existem são os três pré-votos do mapa: 8,25, 8,8 e 9,15. Nenhum passou.
9. **O júri nunca corrige.** Quem corrigiu não vota aquilo.
10. **A régua não muda no meio de uma rodada.** Só a direção muda a régua, por escrito, entre rodadas.
11. **Prova de máquina e prova humana.** O júri é feito de agentes. Um agente não ouve, não segura um celular e não usa leitor de tela de verdade; e ninguém de fora vê nada antes do dono. Por isso:
    - "Pessoa de fora", "espectador que nunca viu" e "quem não construiu" são sempre um agente novo, sem contexto, que recebe só a tela (foto, quadros da gravação, texto) e responde por escrito. A ficha diz que foi um agente.
    - O que só um ouvido humano ou um aparelho de verdade confere leva, na coluna "Prova" do roadmap, a marca **(prova humana)**. Antes da sessão com o dono, o item vira "feito" com a prova de máquina escrita na própria linha, ganha a marca "prova humana pendente" e entra na lista "Para o dono conferir" do voto. Se o dono, ou quem ele indicar, conferir e reprovar, o item volta para "em obra".
    - Nenhum olho escreve que ouviu, que testou num aparelho ou que usou uma ferramenta que não usou. Nota dada assim é nota sem prova: não vale.
    - A lista "Para o dono conferir" de todos os votos é o roteiro da sessão privada (`AR-INTE-027`).
    - O que o júri de agentes pode atestar: medida, foto, quadros de gravação, saída de teste, leitura de código, emulação e a resposta escrita de um agente sem contexto. O que não pode: o que se ouve, o que se sente com um aparelho de verdade na mão, o uso de um leitor de tela de verdade e a reação de uma pessoa de verdade. Isso é prova do dono ou de pessoa indicada por ele, registrada com data e a frase dele; nunca é escrita por um agente.

A escala é a mesma para todos:

| Nota | Significa |
|---|---|
| 10 | referência mundial: alguém de fora mostraria para outras pessoas |
| 9 | excelente, só com detalhes de gosto |
| 8 | bom e sem defeito visível, mas sem brilho próprio |
| 6 a 7 | funciona, com defeitos que qualquer pessoa nota |
| 4 a 5 | incompleto ou confuso |
| 0 a 3 | quebrado ou ausente |

Exemplos: votos 9, 9,5, 10 e 10 dão mediana 9,75 e passam. Votos 9, 9, 10 e 10 dão 9,5 e passam. Votos 9, 9, 9,5 e 10 dão 9,25 e reprovam. Votos 8,5, 10, 10 e 10 reprovam, porque há um voto abaixo de 9.

## 8. Quando o voto reprova

1. O júri diz **as três correções que mais sobem a nota**, em ordem de ganho, cada uma ligada a um critério da régua e a uma prova.
2. A direção transforma as três em um pedido curto para **a mesma equipe**. Quem constrói refaz.
3. Na rodada seguinte o júri vota **todos** os critérios de novo, com provas novas. Não só os corrigidos.
4. A rodada reprovada fica guardada: o arquivo do voto, as fotos da rodada e uma entrada em "o que foi reprovado e por quê", no acervo.
5. Nada reprovado é marcado "feito" nem vai a público. A direção pode gravar no git como "em obra" o que não quebra nada, para não perder trabalho.
6. **Três reprovações seguidas:** a direção para e revê o próprio pedido. O problema pode estar no pedido, na régua ou no tamanho da entrega. Ela escreve o diagnóstico, divide a entrega ou muda o caminho.
7. Se o que falta é uma decisão que só o dono toma, vai para a lista "O que só o dono decide", no roadmap, com a recomendação.
8. Dois olhos com dois pontos ou mais de diferença no mesmo critério: os dois escrevem o que viram, a prova é refeita com a mesma câmera, e vale a nota mais baixa até a prova mostrar o contrário.

## 9. Pedidos entre equipes

A equipe que precisa de algo num arquivo que não é dela escreve, na resposta final, o pedido exato: o arquivo, a mudança e o motivo. A direção transforma em item do roadmap para a equipe dona. Ninguém "dá um jeito" no arquivo do outro, nem para consertar.

## 10. O formato da resposta final (todas as equipes)

Curta, nesta ordem:

1. O que ficou pronto, com os códigos dos itens do roadmap.
2. As medidas.
3. O que **não** ficou pronto ou não foi conferido, dito com todas as letras.
4. Os caminhos das provas da última rodada (fotos, saídas de teste, medidas, gravações).
5. O pré-voto de cada papel de quem construiu, de 0 a 10, com o motivo.
6. Se a mediana do pré-voto ficou abaixo de 9,5: as três correções que mais sobem a nota.
7. Os pedidos a outras equipes.
8. As fichas de observação que escreveu.
