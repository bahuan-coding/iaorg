# Voto: versão pública, auditoria de segurança de publicação e privacidade, rodada 1

- **Data e hora:** 03/12/2026, das 01h25 às 01h58 (conferidas com `date`); pasta de trabalho, sem commit, sobre o `00d51e0`.
- **Estado:** fechado.
- **Quem votou:** um auditor independente (segurança de publicação e privacidade), um agente só. Não escreveu este código. Julga, não corrige.
- **O que foi julgado:** `mundos/**` (o `build.mjs`, o `netlify.toml`, o portão, a `publica.json`, a montagem e a guarda, as páginas de texto, a função da ponte, as ferramentas de fechar, de prévia e de critérios), `server/ponte.js`, `scripts/test-ponte.mjs`, [`docs/arena/OPERACAO.md`](../OPERACAO.md) e o pré-voto [`publica-rodada-1.md`](publica-rodada-1.md).
- **Como:**
  - uma cópia fiel da pasta de trabalho fora do repositório, sem `public/arena/local/` (como a hospedagem veria), onde rodaram a montagem fechada, a aberta com capítulo-isca e as iscas de nome;
  - a prévia montada numa pasta de apoio, com o meu teste de vazamento (conta por categoria, nunca mostra o trecho) e o ensaio de acesso da prévia;
  - a ponte atacada com formatos fora do catálogo, e o `test-ponte` rodado de novo;
  - o botão de fechar num repositório de mentira, com a cópia num ramo que não é o do site;
  - os critérios rodados numa cópia, com provas falsas;
  - a configuração do site lida pela API da hospedagem, só leitura, e GET nos endereços.
- **O que não foi feito:** nada publicado; nenhuma configuração de hospedagem ou de DNS mudada; o portão continua fechado; nenhum commit; nenhuma mensagem; nenhum navegador automático aberto.
- **Provas:** fora do repositório, na pasta de apoio da direção, `publica-auditoria/` (lista no fim).
- **Este arquivo é público:** nenhum nome de pessoa, de empresa ou de contraparte; nenhum caminho com nome de usuário; nenhum identificador nem endereço de publicação antiga (ficam só na prova, num arquivo que só o dono da máquina lê). Nenhuma fala do dono: as linhas que levam fala dele são citadas só pelo número.

## Resultado

**Nota 5. Reprovado nesta rodada.**

Regra da nota: média das seis frentes do pedido, arredondada para baixo em meio ponto ((5 + 5 + 6,5 + 6 + 6 + 4) / 6 = 5,4).

O que segura:
- **Com o portão fechado, a montagem é exata.** Saem dois arquivos, `index.html` e `robots.txt`, byte a byte iguais aos do ar (sha256 `e0ae6c2f…` e `331ea909…`). `mundos/dist` e a pasta das funções são apagados antes, e a pasta das funções fica vazia. No ar, `/api/ponte/…` e `/api/vitrine/…` dão 404. O HTML sai com `max-age=0, must-revalidate` (conferido no ar): quem volta depois de um fechamento recebe a página vazia.
- **A ponte do git tem a trava fechada.** Só a montagem aberta, e só com o ao vivo ligado na `publica.json` (hoje desligado), a copia destravada.
- **A montagem aberta de hoje está limpa nas categorias da guarda.** O meu teste de vazamento não achou pasta local, documento, teste, simulação, nome de pessoa do time, marca, domínio nosso, e-mail, telefone nem caminho da máquina. Os 1242 "telefones" são carimbos de hora, e as menções a repositório estão no `vendor` e nas licenças. Política de conteúdo `default-src 'none'`, `noindex` em toda resposta, nenhum pedido para fora, cartão de compartilhar limpo.
- **A ponte segura token, tamanho e chave.** Token conferido em tempo constante, corpo acima de 64 KB recusado, chave fora da lista recusada. O publicador manda a empresa vazia e troca o nome pela classe. O `test-ponte` deu 66 de 66. Queda da rede ou da ponte não segura o servidor interno: o envio roda em segundo plano, com prazo, espera crescente e teto por dia.
- **A prévia local fecha.** Responde só em 127.0.0.1 e deu 40 de 40 no ensaio de acesso, rodado por mim sobre a minha montagem.

O que derruba:
- **O portão só vale para a publicação de produção feita pelo Git.** A prévia de PR e a publicação pela linha de comando passam por fora dele (A1).
- **A montagem publica os comentários do código como estão.** São 189 KB, com orientações datadas do dono, reações dele e a aparência de uma pessoa real do time (A2).
- **Os critérios de abrir ficam verdes sem prova**, e a montagem não depende deles (A6).
- **Fechar não tira do ar o que já foi publicado.** A versão que o dono reprovou em 30/11 ainda responde, sem senha, nos endereços permanentes (A3).

| Frente do pedido | Nota | O que decide |
|---|---|---|
| 1. Portão fechado publicando além da página vazia | 5 | A montagem fechada é exata: nenhum arquivo esquecido, função, cabeçalho ou redirecionamento. Mas a prévia de PR e a publicação pela linha de comando ignoram o portão (A1), as publicações antigas continuam servidas (A3) e o `netlify.toml` só é conferido no `[functions]` (B1). |
| 2. Portão aberto levando o que não devia | 5 | Hoje não sai pasta local, documento, teste, simulação, nome, marca nem caminho. Mas 189 KB de comentários vão junto, com falas atribuídas ao dono e a aparência de uma pessoa real (A2); nome em valor de código passa (A4); a pasta do elenco entra inteira (A9). |
| 3. A ponte | 6,5 | Token, tamanho e formato seguram, e a queda não segura a interna. Mas texto fora do catálogo passa, 8 de 8 (A5); a loja é a mesma para toda publicação do site e a leitura não confere de novo (A8); o custo pode ser puxado de fora (A10). |
| 4. Fechar em emergência no tempo dito | 6 | O fechamento de 30/11 levou 15,6 s (medida da equipe). Mas o botão, rodado como o documento manda, fecha o ramo em que a cópia está, e não o do site, e leva 10 min para dizer que falhou, contra a meta de 5 (A7). Fechar não apaga as publicações antigas (A3). |
| 5. Prévia: buscador e credencial | 6 | A prévia local segura: 40 de 40, `noindex`, só 127.0.0.1. Mas, na hospedagem, a prévia de PR e as publicações permanentes abrem sem credencial (A1, A3), e a local também roda sem senha e sem conferir o `Host` (B2). |
| 6. Critérios dizendo verde sem prova | 4 | Quatro critérios ficam verdes com uma palavra trocada no roadmap; um relatório escrito à mão com data futura vale para sempre; a montagem não exige critério nenhum (A6). |

## 1. Achados, do mais grave ao menos

### Grave

#### A1. O portão só governa a publicação de produção feita pelo Git

- **Gravidade:** grave.
- **Onde:**
  - `mundos/build.mjs`: lê `NETLIFY`, `COMMIT_REF` e `URL`, nunca `CONTEXT`;
  - a configuração do site `iaorg-mundos` na hospedagem;
  - `docs/arena/OPERACAO.md`, seção 0, que diz que nada vai ao site por montagem local.
- **Problema:** há três caminhos para pôr arquivo no site, e o portão está em um só.
  1. **As prévias de PR estão ligadas.** Basta um PR para o ramo do site, vindo de um ramo em que `portao.json` está aberto. Um exemplo é o próprio commit de abrir, mostrado num PR antes do OK do dono. A prévia monta a Arena inteira, com a gravação, num endereço `deploy-preview-<n>--iaorg-mundos.netlify.app`, sem senha. Se o ramo também ligar o ao vivo na `publica.json`, a ponte vai destravada. Por padrão, o robô da hospedagem escreve esse endereço no PR, que é público. O fluxo de revisão (`untrusted_flow: review`) só segura PR de quem não colabora no repositório.
  2. **A publicação fora do Git está liberada.** Quem tem a conta da hospedagem na linha de comando publica em produção qualquer pasta (`netlify deploy --prod --dir=…`), sem portão e sem guarda. Sem `--prod`, sai um rascunho com endereço aberto.
  3. **Nada que não é produção tem senha.**
- **Prova:**
  - `hospedagem-lida.json`, lido pela API de leitura às 01h40: `skip_prs` vazio, `untrusted_flow` "review", `prevent_non_git_prod_deploys` falso, `has_password` falso;
  - `grep -n CONTEXT mundos/build.mjs` não acha nada.

  Não publiquei nada para provar, porque o pedido proíbe: a prova é a configuração somada ao código.
- **Conserto:**
  - No `build.mjs`, antes de ler o portão: com `NETLIFY=true` e `CONTEXT` diferente de `production`, sai a página vazia e nenhuma função, com o portão aberto ou não. O `ensaio-montagem` prova os contextos `production`, `deploy-preview` e `branch-deploy`.
  - Para o dono ou a direção, na hospedagem (este voto não muda configuração): desligar as prévias de PR do `iaorg-mundos`, ligar o bloqueio de publicação de produção fora do Git e pôr senha em tudo que não é produção.
  - O `criterios.mjs` lê essas três chaves pela API de leitura e fica vermelho se uma delas estiver aberta.
  - A seção 0 do `OPERACAO.md` passa a dizer o que vale de fato.

#### A2. A montagem publica os comentários do código, com falas atribuídas ao dono e a aparência de uma pessoa real

- **Gravidade:** grave.
- **Onde:**
  - `mundos/montagem/arena.mjs`, linha 197: os módulos são escritos com `m.texto`, comentários inclusos;
  - `mundos/montagem/guarda.mjs`: nenhuma regra para comentário, fala ou aparência;
  - nos arquivos de outras equipes, as linhas da lista abaixo.
- **Problema:** os 46 módulos da página, sem o `vendor`, somam 1067 KB. Desses, 189 KB (18%) são linhas inteiras de comentário, publicadas como estão. Os arquivos montados mencionam o dono ou a direção 151 vezes, em 19 arquivos, em comentário e em texto. A maioria descreve as mecânicas e é neutra. Estas linhas não são:
  - **orientações do dono com data e hora, e a regra dele em palavras próximas das dele:** `public/arena/partida/regras.js` 416 (e a 454, que é texto em código e não comentário), `partida/acoes.js` 1, `partida/motor.js` 1219, `partida/texto.js` 2 e 3, `elenco/acoes.js` 1, `elenco/direcao.js` 1;
  - **reações do dono ao que viu:** `elenco/pessoas.js` 144, `elenco/diretor.js` 13, `elenco/tropas.js` 51;
  - **a aparência de uma pessoa real do time:** a linha 4 de `elenco/pessoas.js` dá como exemplo três traços (barba, roupa, brinco) iguais, letra por letra, aos de um herói em `elenco-real.json`, da pasta local. O comentário seguinte diz que ali não há pessoa nenhuma.

  A regra da direção é que fala do dono nunca aparece, nem parafraseada de perto, e que da pessoa real só o papel vai ao git. A página de privacidade promete que nunca sai texto de mensagem, nem o nome ou o rosto de alguém. Essas linhas já estão no histórico público do git.
- **Prova:**
  - `comentarios.txt`: a medida e os números de linha;
  - `vazamento-aberta.txt`: o teste de vazamento sobre a prévia, com as menções e os textos da pasta local achados no módulo montado do elenco.

  A igualdade com `elenco-real.json` foi conferida sem copiar os valores.
- **Conserto:**
  - Na montagem, cada módulo da Arena sai por `varrer(texto).codigo`, com as linhas vazias recolhidas. O `mundos/montagem/ler-js.mjs` já tira os comentários sem confundir com texto ou expressão regular.
  - A guarda reprova módulo da Arena que ainda tenha comentário.
  - Isso não pega texto em código, como a linha 454: as equipes donas trocam as linhas da lista (pedidos na seção 3).
  - A direção decide se reescreve o histórico ou aceita o que já foi enviado.

### Média

#### A3. Fechar não tira do ar o que já foi publicado

- **Gravidade:** média.
- **Onde:**
  - a hospedagem: cada publicação fica no seu endereço permanente por 90 dias, sem senha;
  - `docs/arena/OPERACAO.md`, seção 1: os planos A e B não falam disso.
- **Problema:** o fechamento troca só a publicação de produção. As duas publicações anteriores ao fechamento de 30/11, a versão que o dono reprovou, respondem agora sem credencial: a página e `/mundo.html` dão 200. Hoje o dano é pequeno:
  - o endereço não é adivinhável;
  - não o achei em lugar público, nem nos status de commit do GitHub;
  - os arquivos que li dessas publicações não trazem nome nem marca.

  Num vazamento de verdade, a versão vazada continuaria no ar, no endereço dela, por 90 dias, e o documento de emergência dá o caso por fechado.
- **Prova:** `hospedagem-lida.json`: o identificador, a data e o commit de cada uma, e a conferência das 01h40. Só o dono da máquina lê esse arquivo.
- **Conserto:**
  - Para o dono ou a direção: apagar essas duas publicações.
  - No `OPERACAO.md`, seção 1, um passo depois de fechar: listar as publicações com o conteúdo errado, inclusive as prévias de PR, e apagá-las.
  - Os critérios, ou a vigia, conferem que nenhuma publicação anterior ao último fechamento ainda responde.

#### A4. Nome de gente ou de empresa em valor de código passa pela regra da gravação e pela guarda

- **Gravidade:** média.
- **Onde:**
  - `mundos/montagem/gravacao.mjs`, linha 9: `CODIGO` aceita qualquer palavra de até 40 letras, números, `_` e `-`; a lista é só das chaves;
  - `mundos/montagem/guarda.mjs`: sem lista de nomes.
- **Problema:** com o portão aberto, sai no módulo da fonte pública todo capítulo cuja gravação traga nome real em `config.projetos`, `envelopes[].projeto`, `ev.equipe`, `ev.agente`, `ev.modelo` ou numa chave de `historico`. A página de privacidade promete que uma partida só sai depois da regra da página pública, e a regra não olha o valor.
- **Prova:** `isca-nomes-em-valores.txt`. Na cópia, um capítulo-isca com nomes inventados nesses campos: `node build.mjs` saiu com 0, e cada nome aparece uma vez em `publica/fonte-publica.*.js`.
- **Conserto:**
  - Na própria camada pública, cada valor sai por lista: projeto e equipe viram rótulo opaco (`projeto-1`, `equipe-a`), agente vira a classe, modelo vem de uma lista fechada de famílias, chave de `historico` vem de uma enumeração.
  - Na máquina, a guarda também confere a montagem contra os nomes reais da pasta local, e os critérios exigem essa conferência.

#### A5. A ponte aceita texto que não é de catálogo

- **Gravidade:** média. O ao vivo está desligado; o achado vale no dia em que ligar.
- **Onde:**
  - `mundos/netlify/functions/ponte.mjs`, linhas 36 e 37: o comentário diz que nome de arquivo e e-mail são recusados;
  - a mesma função, linha 53 (`texto()`), linhas 65 a 79 (`agenteValido`) e linhas 81 a 92 (`retratoValido`, com `objetivo.titulo` livre até 120 caracteres);
  - `server/ponte.js`, linha 60: o publicador copia o título do objetivo como está.
- **Problema:** `TEXTO_FIXO` aceita letra, espaço, ponto e hífen. Passam `contrato-cliente.pdf`, nome e sobrenome, nome de empresa e cargo. O título do objetivo aceita tudo que não é caractere de controle, até e-mail e caminho. O publicador corta empresa e nome, mas o título do objetivo vai inteiro, e é texto digitado por alguém da empresa.
- **Prova:** `ataque-ponte.txt`: a ponte aceitou os 8 formatos com dado fora do catálogo:
  - nome de gente no herói e no agente de IA;
  - nome de arquivo no rótulo da estação;
  - domínio e empresa no arquétipo;
  - nome de pessoa no id do arquétipo;
  - empresa no mundo;
  - e-mail e caminho no título do objetivo.
- **Conserto:**
  - Na ponte, cada texto confere com o catálogo, que já é público:
    - nome: um dos títulos dos arquétipos, "Aprendiz" ou "Agente de IA";
    - rótulo da estação: um dos rótulos fixos;
    - arquétipo: igual ao do catálogo (id, título, cor e significado);
    - mundo: um da lista dos mundos;
    - objetivo: vazio ou de uma lista aprovada, até a decisão `AR-PRIV-001`.
  - O publicador manda o mesmo.
  - O comentário das linhas 36 e 37 é corrigido.

#### A6. Os critérios de abrir ficam verdes sem prova, e a montagem não depende deles

- **Gravidade:** média.
- **Onde:**
  - `mundos/ferramentas/criterios.mjs`, linha 40 (`feitos`): verde se a última coluna do roadmap diz "feito";
  - o mesmo arquivo, linhas 56 a 59: um relatório só perde a validade se o código mudou depois da data que ele mesmo declara;
  - o mesmo arquivo, linha 88: página de texto pronta é a que não tem `class="rascunho"`;
  - `mundos/build.mjs`, linha 114: o capítulo vale por existir em `mundos/capitulos/`.
- **Problema:**
  - quatro critérios ficam verdes com uma palavra trocada no roadmap, sem que o arquivo da prova exista;
  - um relatório com data futura nunca perde a validade;
  - "capítulo aprovado pelo dono" é só um arquivo na pasta;
  - abrir o portão não exige rodar os critérios.
- **Prova:** `criterios-sem-prova.txt`. Na cópia:
  - quatro linhas do roadmap trocadas para "feito" (AR-PUBL-018, AR-PLAT-018, AR-LANC-001, AR-PRIV-013);
  - um `ensaio-previa.json` escrito à mão, com data de 2099 e uma única conferência, "nada foi conferido";
  - o servidor da prévia mudado depois.

  Os critérios 1, 2, 6 e 10 viraram verdes só pela palavra no roadmap, e o relatório falso contou como "1 de 1 conferências certas".
- **Conserto:**
  - cada critério confere o artefato, não a palavra: o arquivo de voto existe e cada nota é 9,5 ou mais; o relatório de dedução existe e não tem achado aberto;
  - relatório com data no futuro é inválido;
  - a validade do relatório vai pelo resumo do código que ele mediu, não pela hora dos arquivos;
  - o commit de abrir grava no `portao.json` o sha256 do capítulo aprovado, e o `build.mjs` recusa capítulo com outro resumo.

#### A7. O botão de fechar, rodado como o documento manda, pode fechar o ramo errado e leva 10 minutos para dizer

- **Gravidade:** média.
- **Onde:**
  - `mundos/ferramentas/fechar-portao.mjs`, linha 87: sem `--ramo`, usa o ramo em que a cópia está;
  - o mesmo arquivo, linha 88: sem `--remoto`, envia a todos;
  - o mesmo arquivo, linhas 140 e 151: espera até 10 minutos;
  - `docs/arena/OPERACAO.md`, seção 1, plano A: o comando não tem `--ramo`.
- **Problema:** nesta máquina há cópias e ramos de outras equipes. Quem roda o plano A de uma delas grava o fechamento no ramo errado do remoto, e o site continua aberto. O botão só avisa que falhou depois de 10 minutos, o dobro da meta de 5 (`AR-PUBL-004`, `AR-PRIV-030`). A conferência antes de enviar usa o `build.mjs` e o `netlify.toml` da cópia local, não os da ponta do remoto, e escreve no `mundos/dist` do repositório.
- **Prova:** `ramo-errado-mock/`. Num repositório de mentira, o ramo do site é `publico` e a cópia está no ramo `outro`. O plano A gravou o commit "Portão fechado em emergência" em `outro`, e `publico` ficou com o site aberto.
- **Conserto:**
  - o ramo e o remoto do site ficam fixos no botão, que se recusa a fechar outro;
  - a espera do `--site` vai até 2 minutos; passado esse prazo, mostra o plano B na tela;
  - a conferência monta, numa pasta temporária, os arquivos da ponta do remoto (`git show <remoto>/<ramo>:mundos/…`);
  - o plano A do documento ganha `--ramo`;
  - o ensaio cobre o ramo errado e, como pede a meta, é feito num site de teste.

#### A8. A loja da ponte é a mesma para toda publicação do site, e a leitura não confere de novo

- **Gravidade:** média.
- **Onde:** `mundos/netlify/functions/ponte.mjs`:
  - linhas 142 e 143: `getStore({ name: 'ponte-arena' })`, uma loja do site inteiro;
  - a resposta do GET: o retrato guardado sai como está, sem passar de novo por `retratoValido`.
- **Problema:** a loja com nome é compartilhada pela produção, pelas prévias de PR e pelos rascunhos. Uma prévia (A1) com a ponte mudada escreve na loja que a produção lê, e a produção entrega o que achou sem conferir. E apertar a regra depois não limpa o que já foi guardado com a regra velha.
- **Prova:** leitura do código. Pela documentação da hospedagem, a loja com nome vale para o site inteiro; a loja de cada publicação é outra função (`getDeployStore`).
- **Conserto:**
  - o nome da loja leva o contexto da publicação; a montagem, que já grava a trava e o slug na ponte copiada, grava também o contexto;
  - só a produção liga a ponte (A1);
  - no GET, o retrato passa por `retratoValido` e pelo corte antes de sair; se não passar, a resposta é "sem sinal".

#### A9. A pasta do elenco entra inteira na montagem

- **Gravidade:** média.
- **Onde:**
  - `public/arena/elenco/index.js`, linha 15: `` import(`./${nome}.js`) ``;
  - `mundos/montagem/arena.mjs`, linha 113: o modelo de texto vira "todos os `.js` da pasta";
  - `mundos/publica.json`: o `fora` só tira o `lab.js`.
- **Problema:** todo `.js` posto em `public/arena/elenco/` vai ao site, use-o a página ou não: uma bancada nova, um arquivo de teste com nome que a guarda não reconhece, uma cópia de trabalho. Hoje entram 19 dos 20 arquivos da pasta; só o `lab.js` fica.
- **Prova:** a lista da pasta comparada com a de `previa/arena/elenco/`.
- **Conserto:**
  - a lista das peças sai por nome, exportada pelo elenco e lida pela montagem;
  - a montagem falha se a pasta tiver arquivo fora da lista e fora do `fora`.

#### A10. O custo pode ser puxado de fora

- **Gravidade:** média, com o ao vivo ligado.
- **Onde:** `mundos/netlify/functions/ponte.mjs`:
  - a lista de eventos varia o cache por `desde` (`netlify-vary: query=desde`) e aceita qualquer texto ali;
  - o aplauso lê a loja antes do limite por endereço (linhas 263 e 264);
  - o limite por endereço vive na memória de cada instância.
- **Problema:**
  - cada valor novo de `desde` (`1`, `01`, `1a`…) é uma entrada nova no cache da borda: quem quiser manda todo pedido para a função e para a loja;
  - um aplauso recusado por excesso ainda custa uma leitura na loja;
  - com várias instâncias, o limite de um aplauso a cada 5 s por endereço vale por instância, e um atacante sozinho gasta o teto de 120 por minuto, que está na loja e é de todos os visitantes;
  - o plano tem 125 mil chamadas de função por mês (`OPERACAO.md`), e o alarme de gasto não existe.
- **Prova:** leitura do código; o teto do mês é o do documento.
- **Conserto:**
  - `desde` só como inteiro sem zero à esquerda (fora disso, 400), e o cache por esse valor;
  - o limite por endereço antes de qualquer leitura da loja;
  - nas quatro rotas, o limite de taxa da hospedagem (`rateLimit` na configuração da função), se o plano tiver;
  - o alarme de gasto antes de ligar o ao vivo.

### Baixa

#### B1. O `netlify.toml` só é conferido no `[functions]`

- **Gravidade:** baixa: depende de um commit errado.
- **Onde:** `mundos/build.mjs`, linhas 67 a 76.
- **Problema:** com o portão fechado, publicam sem passar pela montagem:
  - um `publish` trocado para uma pasta do git;
  - um `[[redirects]]` que busca conteúdo de outro endereço;
  - um `[[edge_functions]]`;
  - a pasta `mundos/netlify/edge-functions/`.

  A página vazia depende de ninguém errar nesse arquivo.
- **Prova:** leitura do código e do `netlify.toml`.
- **Conserto:**
  - o build confere o `netlify.toml` inteiro: `publish = "dist"`, nenhum `[[redirects]]`, `[[edge_functions]]` ou `[[plugins]]`;
  - o build confere também que `mundos/netlify/edge-functions/` não existe;
  - fora disso, falha e deixa no ar a publicação anterior.

#### B2. A prévia local roda sem senha, sem conferir o `Host`, e a senha pode ficar legível

- **Gravidade:** baixa.
- **Onde:**
  - `mundos/ferramentas/servir.mjs`, linhas 48 a 55, 69 e 85;
  - `docs/arena/OPERACAO.md`, seção da prévia: o túnel sobe "com `--senha`, como segunda tranca, ou sem".
- **Problema:**
  - sem `--senha`, o servidor responde a qualquer `Host`, e uma página aberta no navegador desta máquina alcança a prévia por religação de DNS;
  - sem `--senha`, não manda `Cache-Control: private, no-store`, ao contrário do que o documento diz de toda resposta;
  - com `--senha` num arquivo que já existia, a permissão do arquivo fica como estava.
- **Prova:** `servir-sem-senha-e-permissao.txt`: o arquivo de permissão 644 continuou 644, e um `Host` de outro site recebeu 200, sem `Cache-Control`.
- **Conserto:**
  - `--senha` obrigatório para montagem aberta;
  - `Host` aceito só se for `127.0.0.1:<porta>` ou o endereço do túnel informado;
  - `private, no-store` sempre;
  - o arquivo da senha criado do zero (recusar arquivo que já existe) ou com `chmod 600` depois de escrito;
  - o documento tira o "ou sem".

#### B3. O endereço do túnel liga a Arena a um domínio do dono antes da decisão

- **Gravidade:** baixa.
- **Onde:** `docs/arena/OPERACAO.md`, seção da prévia, opção A: um subdomínio de um domínio que o dono já tem.
- **Problema:** o nome do endereço aparece para quem o recebe e na tela de entrada do acesso. Liga a Arena a uma marca antes da decisão `AR-PRIV-001`.
- **Conserto:** um domínio neutro, ou o endereço sem marca do próprio túnel, até a decisão.

#### B4. Os ensaios escrevem na pasta que a hospedagem publicaria

- **Gravidade:** baixa.
- **Onde:**
  - `mundos/ferramentas/ensaio-montagem.mjs`, linhas 25 e 26: monta aberta em `mundos/dist` e põe a ponte destravada em `mundos/.netlify/funcoes-arena`, desfazendo no `finally`;
  - `mundos/build.mjs`, linha 25: a saída fixa.
- **Problema:** uma queda no meio do ensaio, como o reinício desta noite, deixa a Arena aberta e a ponte destravada dentro do repositório. Com a publicação fora do Git liberada (A1), um `netlify deploy` dali publica as duas.
- **Conserto:** o `build.mjs` aceita uma pasta de saída fora do repositório, só fora da hospedagem, e os ensaios usam essa opção.

#### B5. Miudezas

- **Gravidade:** baixa.
- **Onde e problema:**
  - `scripts/test-ponte.mjs`, linhas 30 a 32: só o `fetch` é barrado para fora de 127.0.0.1. Outro cliente de rede no publicador passaria sem o teste ver.
  - `docs/chegada/CUSTOS.md`: a linha 42 do `HEAD` trazia um nome de pessoa, que saiu na cópia de trabalho (hoje linha 53) mas continua no histórico público (commit `238504f`). A direção apontou às 00h50 um trecho de quatro palavras nessa linha. A frase foi reescrita; confirme com o teste da nossa história que o trecho saiu.
- **Conserto:** barrar também `http`, `https` e `net` no teste. Sobre o histórico, a direção decide.

## 2. Sobre o pré-voto

O pré-voto deu mediana 7, com nota 9 nos critérios 1 (portão), 2 (o que a montagem leva), 4 (ponte) e 6 (publicação por Git). Pelos achados acima:

- **1 e 6:** o "byte a byte" vale para a publicação de produção pelo Git. A prévia de PR e a publicação pela linha de comando passam por fora (A1), e a frase do `OPERACAO.md` de que nada vai ao site por montagem local não é fato da hospedagem. Não passam de 5.
- **2:** as 13 iscas da guarda são todas de caminho, chave ou segredo. Nenhuma pôs nome em valor (A4) nem fala em comentário (A2). Não passa de 5.
- **4:** o 66 de 66 não tenta texto fora do catálogo (A5) nem uma segunda publicação escrevendo na mesma loja (A8). Fica em 6,5.
- **10, passo a passo, nota 8:** o plano A não tem `--ramo` (A7), não há passo para apagar publicações antigas (A3) e o túnel admite subir sem senha (B2). Fica em 6.
- **11, prévia privada, nota 8:** a prévia local segura, mas as publicações da hospedagem que não são de produção não têm senha (A1). Fica em 6.
- **`AR-PUBL-004` "pronto", com 0,52 s:** o ensaio usa um repositório de mentira, com a cópia já no ramo do site. O ramo errado não foi ensaiado (A7), e a meta pede ensaio num site de teste.
- **A página de privacidade** promete que uma partida só sai depois da regra da página pública e que nunca sai texto de mensagem nem o rosto de alguém. Enquanto A2 e A4 não forem consertados, as duas promessas não valem.

## 3. Pedidos

**À equipe da plataforma** (dona de `mundos/**`, `server/ponte.js`, `scripts/test-ponte.mjs`, `docs/arena/OPERACAO.md` e `docs/chegada/CUSTOS.md`): A1 a A10 e B1 a B5, cada um com o conserto acima.

**À equipe do elenco** (dona de `public/arena/**`):
- `public/arena/elenco/pessoas.js`, linha 4: trocar os exemplos de aparência por exemplos inventados; três deles são traços de uma pessoa real.
- `pessoas.js` 144, `diretor.js` 13 e `tropas.js` 51: tirar a menção ao dono e a reação dele, deixando só a regra técnica.
- `elenco/acoes.js` 1 e `elenco/direcao.js` 1: tirar a data, a hora e a atribuição ao dono.
- Conferir as linhas de `acoes2.js` com o dono em comentário (377, 498, 579, 710, 730, 863 e 873), que não li uma a uma.
- `elenco/index.js`, linha 15: exportar a lista das peças, para a montagem ler (A9).

**À equipe da partida** (na cópia da rodada 7, que depois volta a este repositório): `regras.js` 416 e 454, `acoes.js` 1, `motor.js` 1219 e `texto.js` 2 e 3. São as linhas que a direção apontou às 00h50, mais o `texto.js`. Tirar a data e a regra atribuída ao dono, e não só trocar o nome do lema.

**Ao dono ou à direção:**
1. Na hospedagem (A1): desligar as prévias de PR do `iaorg-mundos`, ligar o bloqueio de publicação de produção fora do Git e pôr senha no que não é produção.
2. Apagar as duas publicações de 30/11 anteriores ao fechamento (A3). Os identificadores estão na prova.
3. Decidir sobre o histórico público: as linhas de A2 e o nome de pessoa do `CUSTOS.md` já foram enviados.
4. Exigir o alarme de gasto antes de ligar o ao vivo (A10).

## 4. Provas

Todas na pasta de apoio da direção, em `publica-auditoria/`.

| Arquivo | O que tem |
|---|---|
| `previa/`, `previa-relatorio.json` | a prévia montada (o portão aberto só na montagem de ensaio) e a lista dela |
| `vazamento.py`, `vazamento-aberta.txt` | o teste de vazamento (conta por categoria, nunca mostra o trecho) e o resultado |
| `comentarios.txt` | a medida dos comentários e os números de linha com o dono (A2) |
| `isca-nomes-em-valores.txt` | nomes inventados em valores de código, montados e achados (A4) |
| `ataque-ponte.mjs`, `ataque-ponte.txt`, `test-ponte.txt` | os 8 formatos aceitos (A5) e o 66 de 66 |
| `camada-publica-agora.json` | a camada pública da gravação de hoje (só o dono da máquina lê) |
| `criterios-sem-prova.txt`, `ensaio-previa-falso.json` | os critérios com provas falsas (A6) |
| `ensaio-fechar.json`, `ramo-errado-mock/` | o ensaio do botão e o caso do ramo errado (A7) |
| `hospedagem-lida.json` | a configuração do site, a lista das publicações e a conferência das antigas (A1, A3; só o dono da máquina lê) |
| `ensaio-previa-auditoria.json`, `servir-sem-senha-e-permissao.txt` | a prévia local (40 de 40) e B2 |
