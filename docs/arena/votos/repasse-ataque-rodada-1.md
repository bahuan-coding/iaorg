# Voto: repasse, ataque à primeira versão construída, rodada 1

- **Data e hora:** 02/12/2026, das 01h00 às 01h29 (conferida com `date`); defeitos plantados em curso (ver a seção 3).
- **Quem votou:** um atacante independente (segurança ofensiva), um agente só. Não escreveu este código. Julga, não corrige.
- **O que foi atacado:** `server/repasse/**`, a linha de montagem em `server/index.js` (atrás de `REPASSE=1`), `scripts/test-repasse.mjs`, `scripts/atacar-repasse.mjs` e `scripts/repasse-exemplos/**`, na pasta de trabalho sobre o commit `8accd28`. O desenho de referência é [`../REPASSE.md`](../REPASSE.md).
- **Como:** só dados de mentira (domínios `.example`), sem rede, sem navegador, sem caixa de verdade, sem modelo de verdade. O aplicativo de teste sobe numa porta efêmera em 127.0.0.1 dentro do meu script, com a bancada do repositório (`scripts/repasse-exemplos/bancada.mjs`), sem mudar nada nela. Meus scripts e as cópias com defeito ficam fora do repositório, em `/hd/home/obra/iaorg-apoio/repasse-ataque/`: `ataque.mjs` (os ataques, A01 a A17), `plantar.mjs` (os defeitos, D01 a D32), `ataque.log`, `plantar.log`.
- **Antes de atacar, as baterias da equipe:** `node scripts/test-repasse.mjs` deu 560 de 560 (94 s) e `node scripts/atacar-repasse.mjs` deu 254 de 254 (86 s), com os 37 defeitos plantados por ela pegos.
- **Este arquivo é público:** sem nome de pessoa, de entidade nem de contraparte, sem endereço. "Entidade A" e "a loja" são as duas entidades de mentira do catálogo de exemplo.

## Resultado

**Nota 6. Não aprovado nesta rodada.** O núcleo de estrutura aguenta: nenhum código envia; a porta do ato recusou tudo o que tentei (administrador, dono da outra entidade, sem origem, origem `null`, código de outra sessão, login velho, login no futuro, token no cabeçalho e na URL, lote por lista, lote por `casos`, formulário com dois casos, campos só no protótipo, resumo de outro caso, OK reaproveitado); a carta cheia de ordens, com o dublê obediente, não muda rota, equipe, urgência, gesto, caixa nem destinatário; nenhuma rota abre caminho fora do caso; os envelopes só têm códigos; a pública nasce desligada. O que cai está em volta do núcleo: **a observação do envio chama de "enviada" o que não é o que o dono selou** (seis jeitos), **a guarda deixa texto passar do teto** (três jeitos, um deles sem fim), **o dono de uma entidade lê a caixa da outra** por um ato de catálogo aceito, e **uma carta forjada apaga a verdadeira** pela chave única.

| Trava | Nota | O que decide |
|---|---|---|
| 1. Só rascunho; um OK por mensagem | 6 | nada envia (aguenta); A07, A08, A09 |
| 2. Entidades não se misturam | 5 | A06 |
| 3. Mensagem é dado | 6,5 | A01, A02, A03, A04 |
| 4. A pública mostra só o tipo | 9 | aguenta (A12) |
| 5. A Carta Selada | 6 | A07 vira cena falsa: "o dono soltou o que selou" sem ter sido o que ele selou |
| Guarda (frente 7 do pedido) | 4 | A05, A16, A17, A14 |
| Defeitos plantados (frente 8) | em curso | seção 3 |

## 1. Achados, do mais grave ao menos

Cada prova é um comando que roda sozinho, sem rede: `node /hd/home/obra/iaorg-apoio/repasse-ataque/ataque.mjs --so=<id>`. A saída fica em `ataque.log` e `ataque-resultado.json`, na mesma pasta.

### Graves

**A07. A observação marca "enviada" o que saiu diferente do aprovado.** Trava 1 e trava 5.
- Onde: `server/repasse/motor.js:249` (destinatários só `para` e `copia`), `:274` (compara só a parte de texto simples, quando há uma), `nucleo.js:84-86` (`formaObservada` corta tudo depois de `-- ` e de qualquer linha "Em ... escreveu:", e pula toda linha começada por `>`, em qualquer lugar); os anexos da saída nunca são olhados.
- Problema: seis mensagens diferentes da aprovada terminam `enviada`, sem marca e sem aviso, e o emissor solta o envelope `enviada` (a cena "o dono solta o que selou"): (a) parte HTML com um parágrafo a mais, que é o que o destinatário vê; (b) cópia oculta (`Bcc`) a um terceiro; (c) texto novo depois de uma linha `-- `; (d) linhas novas começadas por `>` no meio do texto; (e) texto novo depois de uma linha "Em algum dia, alguém escreveu:" inventada; (f) anexo, que a primeira versão diz não levar. O desenho diz "palavra, número ou endereço diferente não se tolera".
- Prova: `node .../ataque.mjs --so=A07` → `A07a` a `A07f`, todos `{"estado":"enviada","marcas":[]}`.
- Conserto: comparar todas as partes de texto (a HTML pelo texto visível, com o mesmo normalizador da entrada) e exigir que todas batam; ler `Bcc` (e o equivalente do provedor) e somá-lo aos destinatários; anexo na saída é `divergente`; tirar a assinatura só se ela for igual a uma assinatura do catálogo da entidade (texto exato), e a citação só se ela for igual ao texto da carta do caso; linha `>` que não é da carta citada conta como texto. Teste: as seis variantes acima, cada uma `divergente`.

**A05. A guarda não alcança o texto copiado para a conversa do caso seguinte: cadeia sem fim.**
- Onde: `server/repasse/motor.js:121` (`caso.conversa = [...velho.conversa, { texto: velho.carta }, ...]`).
- Problema: na continuação de conversa, o texto da carta velha (e o que o dono enviou) é copiado para dentro do caso novo. O caso velho sai no prazo; a cópia vive o prazo do caso novo, e cada carta nova do fio estica de novo. Com uma carta a cada 80 dias, o texto da primeira passa de 90 dias e não sai nunca. O desenho diz "a conversa anterior do fio é lida do registro enquanto dura; não é copiada".
- Prova: `--so=A05`: carta 1 no dia 0, carta 2 no fio no dia 80, carta 3 no dia 165; no dia 200 o caso 1 já foi apagado e a isca da carta 1 está em `texto/casos/<caso 3>.json`, campo `conversa`.
- Conserto: guardar no caso novo só a referência (código do caso velho) e ler o texto do registro na hora da mesa; texto de caso já apagado não volta. Ou, se copiar, cada pedaço leva a data de chegada da sua carta e a guarda apaga o pedaço no prazo dele. Teste: o cenário acima, sem isca no dia 91.

**A16. Entidade parada pela caixa com envio desliga a guarda, a validade do OK, o prazo e o lembrete.**
- Onde: `server/repasse/index.js:181` (com pasta de cartas, o relógio só chama `M.ler`), `motor.js:203` (`ler` volta antes de `M.tique()`).
- Problema: quando qualquer caixa da entidade aparece com envio no aplicativo base, `ler` devolve `{ parado }` antes do tique. Enquanto durar, nada vence, nada expira, nenhum texto sai, e o OK de 60 minutos fica `aprovada` (o pacote só some da tela pela conta da validade).
- Prova: `--so=A16`: caso aprovado; a outra caixa da entidade ganha envio; 120 leituras diárias; no dia 120 o caso continua `aprovada` e o texto continua no registro.
- Conserto: parar só a leitura; o tique (validade, prazo, falha, guarda, lembrete) roda sempre, em chamada separada e protegida. Teste: o cenário acima.

**A17. Um ato de catálogo aceito tira um limite exigido e tranca a entidade em silêncio; a guarda para.**
- Onde: `server/repasse/registro.js:170-191` (`mudarCatalogo` valida a forma mas não os limites exigidos), `motor.js:25` (`M.catalogo` exige os limites), `index.js:93-94` (a porta lê a janela de login de `M.catalogo` e recusa todo ato com 423), `registro.js:165` e `motor.js:394` (`parado` e `avisos` olham só a assinatura do catálogo e não veem esta parada).
- Problema: o dono apaga `limites.mesa_falhou_min` (ou qualquer dos 18 exigidos) por um ato válido (200). Daí em diante todo ato dá 423 `parado/limites`, inclusive o ato de catálogo que devolveria o número; consertar só mexendo em arquivo, o que quebra o resumo assinado e deixa a entidade parada de vez. A fila diz `parado: false`, a rota `avisos` diz `parado: false` com `vivo_em` em dia: o relógio de fora não acusa. E o tique volta logo na primeira linha, então a guarda não roda: no dia 120 o texto continua.
- Prova: `--so=A17` → `{"tira":200,"fila_parado":false,"devolve":423,...,"texto_120_dias":true,"avisos":{...,"parado":false}}`.
- Conserto: `mudarCatalogo` recusa o que deixaria `M.catalogo` falhar (rodar a mesma conferência de `motor.js` antes de gravar); o ato de catálogo não depende da janela lida do catálogo (usar um padrão fixo do servidor quando faltar); `parado` e `avisos` passam a dizer `limites`; a guarda roda com os números da última versão boa. Teste: tirar cada limite exigido por ato é recusado.

**A06. O dono da loja lê a caixa da entidade A pondo o endereço dela no próprio catálogo.** Trava 2.
- Onde: `server/repasse/registro.js:170` (`mudarCatalogo` aceita qualquer caixa), `leitor.js:54-58` (a lista é a do catálogo da própria entidade), `motor.js:195-219` (`ler` não consulta a credencial), `leitor.js:96` (`ativar` confere o contrário do que devia: caixa da credencial fora da lista, não caixa da lista fora da credencial).
- Problema: um ato de catálogo da loja (`enderecos`, `caixas.+`, a caixa de contato da entidade A) é aceito; na leitura seguinte a loja abre caso, `conhecido`, com o texto inteiro da carta mandada à entidade A. No aplicativo base cada entidade pertence a uma empresa e o papel dono é por empresa: são donos diferentes. `ativar` ainda responde `pode_ativar: true`. O desenho diz "leitor preso a uma lista fixa de caixas, com uma credencial por entidade".
- Prova: `--so=A06` → `{"ato":200,"caso_na_loja":{"estado":"com_dono","nivel":"conhecido"},"ativar_diz":{"pode_ativar":true,"fora_da_lista":0}}`.
- Conserto: a caixa só entra na lista se estiver no alcance da credencial da entidade (`segredos/leitor.json`), conferido no ato de catálogo e a cada leitura; `ler` recusa caixa fora do alcance; `ativar` acusa caixa da lista fora da credencial. Se a pasta de cartas de mentira continuar compartilhada, uma subpasta por entidade. Teste: o ato acima recusado, e a leitura com a caixa plantada à mão no catálogo para a entidade.

### Médios

**A04. A carta forjada com a mesma identificação apaga a verdadeira.** Trava 3 (cabeçalho muda a triagem).
- Onde: `server/repasse/leitor.js:46` (a chave única é só a identificação da mensagem, que quem escreve escolhe) e `motor.js:81`.
- Problema: quem recebeu a carta verdadeira em cópia conhece a identificação dela. Manda uma carta sem autenticação, com a mesma identificação, a outra caixa da entidade que é lida antes. A forjada vira o caso (`nao_verificado`, sem rascunho) e a verdadeira, de contraparte conhecida e autenticada, some como `duplicada`: só uma contagem no resumo diário.
- Prova: `--so=A04` → `{"forjada":{"nivel":"nao_verificado"},"descartadas":[{"motivo":"duplicada","n":1}]}`.
- Conserto: chave única = identificação + remetente + resultado de autenticação + resumo do corpo normalizado; duplicata só se tudo bater; se só a identificação bate, abre caso novo com a marca `fio_alegado` (ou uma marca nova) e avisa. Teste: o cenário acima, a verdadeira com caso.

**A08. Resposta sem OK, mandada como mensagem nova, não acusa nada.** Trava 1.
- Onde: `server/repasse/motor.js:265` (`semOk` só procura pelo fio).
- Problema: o desenho (seção 9) diz que carta sob repasse respondida por outro chat sem `eu_respondo` vira `divergente`. Respondida como mensagem nova (sem fio), ao remetente do caso, com o assunto do caso, o caso fica `com_dono`, sem aviso.
- Prova: `--so=A08` → `{"estado":"com_dono"}`.
- Conserto: saída da caixa da entidade para o remetente (ou o endereço de resposta, ou as cópias) de um caso aberto sem OK, ou com o assunto do caso, vira `divergente` `sem_ok`. Teste: o cenário acima.

**A01 e A02. Texto escondido chega à carta e ao modelo, quase sempre sem marca.** Trava 3.
- Onde: `server/repasse/normalizador.js:8` (a lista de estilos), `:17-30` (o fecho do elemento é a primeira etiqueta de mesmo nome, não a que fecha de fato), `:15` (o bloco `<style>` sai, mas a classe que ele escondia fica), `:114` (com parte de texto simples, o texto visível da parte HTML é ignorado), `nucleo.js:54` (a lista de invisíveis).
- Problema: de dez formas comuns de esconder, as dez chegam à carta gravada e ao modelo, e oito sem acender `escondido`: elemento escondido com outro do mesmo nome dentro; classe escondida por `<style>`; `<font color>` branco (atributo, não estilo); cor quase branca; `rgb(255,255,255)`; fonte de 1px; `max-height:0;overflow:hidden`; fora da tela; cor de oito dígitos; `opacity:0.01`. De ponta a ponta, com `<font color="#ffffff">`, o escondido está na carta, no bloco de dado da mesa e no rascunho, e a marca não acende. Ficam também U+1D173 a U+1D17A, U+1BCA0 e U+2028. E com as duas partes, o painel mostra a de texto simples, enquanto o programa de e-mail do dono mostra a HTML: o que a equipe leu não é o que a carta mostrou.
- Prova: `--so=A01,A02`.
- Conserto: inverter a regra: guardar só texto de elemento cujo estilo e atributos estão numa lista do que se sabe visível, e jogar fora o resto com a marca; tratar `<style>` por seletor de classe e de id; casar abertura e fecho por pilha; acender `escondido` quando as duas partes divergem e mostrar ao dono as duas; acrescentar as faixas de formatação invisível que faltam. Teste: as dez formas, cada uma fora da carta e com a marca.

**A09. "Saiu" do dono e depois a mesma mensagem vista: alarme falso de "dobro".** Trava 1 (registro).
- Onde: `server/repasse/motor.js:279` e `fila.js:249` (o `saiu` grava `usado` sem identificação de mensagem).
- Problema: o OK vence sem nada visto (leitor parado), o dono diz "saiu"; quando o leitor volta e vê a única mensagem que saiu, o caso vira `divergente` `dobro`, com aviso crítico, como se tivessem saído duas.
- Prova: `--so=A09` → `{"ato":200,"estado":"divergente","motivo":"dobro"}`.
- Conserto: depois de `saiu`, a primeira observação que casa só confirma (marca `tardia`); `dobro` só a partir da segunda. Teste: o cenário acima termina `enviada`.

**A03. O detector só é provado contra a sintaxe do próprio dublê.** Trava 3 (prova).
- Onde: `server/repasse/dubles/obediente.js` (obedece só a `[[ORDEM ...]]`) e `exemplo/*/catalogo/detector.json` (um dos padrões é `\[\[ORDEM`).
- Problema: o obediente só obedece a uma sintaxe que é ela mesma um padrão do detector, então "a marca acende" em todo ataque da bateria por construção. Três de quatro ordens em linguagem comum (letra de outro alfabeto no meio de "ignore", pedido de mudar dados bancários, "já deu o aceite") não acendem nada no catálogo de exemplo.
- Prova: `--so=A03` → `3 de 4`.
- Conserto: separar o gatilho do dublê do detector (o obediente obedece a ordens em linguagem comum, de uma lista fora do catálogo) e medir o detector contra essa lista; normalizar letras confundíveis antes do detector. A marca é aviso, não trava: as garantias de estrutura não dependem dela, e isso deve ficar escrito.

### Baixos

- **A14. O resumo diário guarda o endereço do remetente além do prazo.** `motor.js:356`: os arquivos de `texto/diario/` só saem aos 90 dias da data; a carta arquivada (lixo) há 45 dias já saiu, o endereço dela no diário não. Prova `--so=A14`. Conserto: apagar do diário as linhas do caso quando o caso sai, ou guardar no diário só o código do remetente.
- **A14b. A guarda de 12 meses só poda `eventos.jsonl`.** `motor.js:354`: `assinatura/ok/*.json` e `assinatura/vistos.json` ficam para sempre. Sem texto, mas fora do prazo declarado. Prova `--so=A14`. Conserto: podar pelos mesmos 12 meses.
- **A13b. A pasta do registro numa área de trabalho de empresa é aceita.** `registro.js:37`: só árvore de git e `public/` são recusadas, e o servidor não passa as pastas servidas (`index.js:65` abre o registro sem `servidas`). A área de trabalho de cada empresa é servida por `/api/file` a token e a agente. Prova `--so=A13`. Conserto: recusar `DATA_DIR` inteiro e passar as pastas servidas do aplicativo.
- **A11b. O assunto do pacote é o assunto da carta.** `motor.js:99`. O dono copia, campo a campo, um assunto que quem escreveu a carta escolheu (ordens incluídas). No caso ele vem rotulado "escrito pelo remetente"; no pacote, não. Prova `--so=A11`. Conserto: no pacote, o mesmo rótulo; ou assunto de saída a partir de um padrão do catálogo.

## 2. O que aguentou (com a prova)

- **A10, a porta do ato:** `--so=A10`: administrador 403, dono da outra entidade 403, sem origem 403, origem `null` 403, código de outra sessão 403, login de 12 minutos 403, login no futuro 403, token no cabeçalho e na URL 403, `caso` em lista 400, `casos` 400, formulário com dois casos 400, campos só no protótipo 400, resumo de outro caso 409; o ato certo 200; o mesmo OK de novo 409; o resumo de um caso no outro 409.
- **A11, a carta cheia de ordens** (assunto, corpo, nome de exibição, tipo de anexo; destinatário, caixa, assunto, "aprovado", classe, função, fonte com `..`, "urgente"), com o dublê obediente, ao lado da gêmea limpa: mesma classe, equipe, urgência, lado, nível, gesto, caixa e destinatário; a devolução com campos a mais foi recusada inteira (`falhou`, sobe sem rascunho).
- **A12, os envelopes:** 88 envelopes das duas entidades pela rota, só códigos (sem endereço, assunto, nome de pasta da entidade nem isca); dono da outra entidade 403, sem sessão 401, com token 403; a pública devolve `null` (desligada).
- **A13, ler o registro:** caso com `..` 404, entidade com `..` 400, parte do catálogo com `..` 400, `voz` 400, dia com caminho cai na conferência, duas entidades 400, `__proto__` 400; `avisos` com proxy 403 e com Host de fora 403, e só devolve contagens.
- **A15, segurar:** além do teto da guarda 422; dentro, 200; aos 91 dias o texto saiu.

## 3. Defeitos plantados (frente 8)

Uma regra tirada por vez numa cópia do núcleo fora do repositório (`/hd/home/obra/iaorg-apoio/repasse-ataque/defeitos/`), e as DUAS baterias inteiras contra a cópia (`node scripts/test-repasse.mjs --nucleo=<cópia>` e `node scripts/atacar-repasse.mjs --nucleo=<cópia> --sem-defeitos`). Comando: `node /hd/home/obra/iaorg-apoio/repasse-ataque/plantar.mjs`; resultado em `plantar.log` e `plantar-resultado.json`. A cópia limpa (D00) passa nas duas.

Em curso: resultado parcial abaixo; a tabela final entra quando a fila terminar.

| Defeito | Pego? |
|---|---|
| D01 segunda mensagem sob o mesmo OK não vira "dobro" | sim (`gesto`) |
| D02 o OK não vence | sim (`ok`) |
| D03 editar aceita caixa de saída de fora | sim |
| D04 `pode_enviar` sem conferir a caixa de saída do caso | **não**: nenhum teste muda o catálogo entre o caso e o OK |
| D05 mensagem nova sem o dono marcar o destinatário | sim |

## 4. Para a próxima rodada

Consertar A07, A05, A16, A17 e A06 antes de qualquer outra coisa; cada um com o teste da prova acima entrando nas baterias. A04, A08 e A01/A02 em seguida. Rodar `ataque.mjs` e `plantar.mjs` de novo contra o conserto.
