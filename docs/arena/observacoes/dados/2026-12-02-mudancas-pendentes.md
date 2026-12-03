# Ficha de observação: as mudanças não gravadas da estação, da vitrine e do hook

- **Tópico:** dados (com privacidade)
- **Quem observou:** equipe de dados ao vivo, com o engenheiro de privacidade e o roteirista
- **Data e hora:** de 02/12/2026, 22h48, a 03/12/2026, 00h16; o conserto depois da auditoria, em 03/12/2026, das 01h35 às 02h00 e das 11h17 às 11h39 (seção "Depois da auditoria")

## Tela ou momento

`git diff` de `plugins/iaorg/hooks/estacao.mjs`, `server/station.js` e `server/vitrine.js` no ramo `feat/mundos-e-estacao-ao-vivo` (mudanças de 01/12, 11h24, nunca gravadas), mais os testes `scripts/test-station.mjs`, `scripts/test-vitrine.mjs` e `scripts/test-partida.mjs`.

## O que se viu (primeira leitura)

- As três mudanças são a entrega pela metade da equipe da Estação (`docs/rpg/equipes/estacao.md`): assinatura do pedido, gesto, subagentes em paralelo, aplauso, nível na vitrine e limite do diário.
- `server/station.js` e `server/vitrine.js` importam `public/assinatura.js`, que também não está no git. Gravar os dois sem ele derruba o servidor na partida.
- A cópia da assinatura dentro do hook é igual, letra por letra, ao bloco de `public/assinatura.js` (187 linhas).
- `scripts/test-station.mjs` passa, mas não confere nada do que é novo. `scripts/test-vitrine.mjs` falha em 2: as listas de chaves do teste não têm `aplausos` (retrato) nem `nivel` (agente). `scripts/test-assinatura.mjs` não existe.
- `scripts/test-partida.mjs` passa (182 de 182, 1 min 17 s); não carrega nenhum dos três arquivos.

## Andamento (23h)

- Corrida no hook, provada: quatro `SubagentStart` ao mesmo tempo davam `paralelo` 1,1,1,2 / 1,1,1,1 / 1,1,2,3 (nunca 4); um gesto pendente com quatro hooks juntos saía 2, 3 ou 4 vezes. Consertado no hook (marcas por acontecimento e reivindicação exclusiva do gesto): 1,2,3,4 e uma vez só.
- `scripts/test-assinatura.mjs` novo: 33 conferências, todas passam (paridade letra por letra, 206 pedidos sintéticos nos três níveis, régua do vazamento conferida contra segredo plantado).
- 23h20: `scripts/test-vitrine.mjs` posto em dia (92 de 92: nível, aplausos, gesto, assinatura, paralelo, rota do aplauso). Mutantes numa cópia fora do repositório: os 10 da vitrine morrem; na estação, "foco e runas guardados no nível atividade" e "aviso sem refiltrar" passavam vivos, e `scripts/test-station.mjs` ganhou as duas conferências que faltavam.
- 23h40, depois do reinício da máquina (o que estava em disco foi lido, nada recomeçou do zero): `node --check` nos sete arquivos; `test-station` 120 de 120 (12 s), `test-vitrine` 92 de 92 (2 s), `test-assinatura` 33 de 33 (0,5 s), `test-partida` 182 de 182 (1 min 21 s). Prova do import: num clone limpo do HEAD com `server/station.js` e `server/vitrine.js` novos e sem `public/assinatura.js`, o import cai com `ERR_MODULE_NOT_FOUND`; com o arquivo, passa.

## O que se viu (fechamento)

### O que cada mudança faz

**`server/station.js`** (+56 linhas)

- Aceita três campos novos, todos pela lista do que pode: `pedido.assinatura` (energia de 0 a 1, escala, intenção e rajada; foco só no nível `detalhe`; runas em nível nenhum desde o conserto de 03/12; tudo cortado pela própria `assinaturaValida` de `public/assinatura.js`), `agente.paralelo` (inteiro de 1 a 12, só no tipo `agente`) e o tipo novo `gesto` (comemorar, acenar, pensar, forjar), aceito nos três níveis. Gesto fora da lista é recusado.
- O aviso ao escritório refiltra assinatura, gesto e paralelo pelo nível do evento, mesmo num evento que não passou pela validação.
- O gesto não troca o balão: quem estava "lendo" continua "lendo". Se o gesto for o primeiro evento (servidor reiniciado ou estação parada há 15 min), a estação liga com o balão "trabalhando".
- Diário de obra: no máximo 6 linhas por minuto e 60 por hora por pessoa. O que passa do limite ainda conta no arquétipo; só não vira linha.
- `nivel` e `tarefa_concluida` continuam fora do alcance do token pessoal.

**`server/vitrine.js`** (+109 linhas, mais o conserto descrito abaixo)

- Retrato público: `nivel` de cada agente (inteiro de 1 a 60, lido do RPG; fora disso, `null`; sem título nem pontos) e `aplausos` (total da empresa).
- Eventos públicos novos, cada um com forma fixa: `gesto` (só da lista, e só com as estações ligadas na empresa), `pedido` com a assinatura cortada em energia, escala, intenção e rajada, `agente` com `paralelo` até 12, `nivel` (só de quem está visível e com número válido) e `aplauso` (`total` até 10⁹, `n` até 50).
- Torcida: `POST /api/vitrine/:slug/aplauso`. O corpo é ignorado (conta 1); um aplauso a cada 5 s por endereço, 120 por minuto por empresa, mapa de endereços com teto; os aplausos saem em lote a cada 1 s. `receberAplausos` é a entrada da ponte.

**`plugins/iaorg/hooks/estacao.mjs`** (+314 linhas)

- Traz, letra por letra, o bloco de `public/assinatura.js` e calcula a assinatura do pedido na própria máquina. O texto do pedido não sai; saem os números e o foco (temas de uma lista fixa), cortados pelo nível (`atividade` sem foco; `presenca` nem lê o pedido). As runas, palavras do próprio pedido, ficam na máquina desde o conserto de 03/12 (achado A1 da auditoria).
- Conta a rajada (pedidos em 3 min) e o paralelo (subagentes iniciados no último minuto) com um arquivo-marca vazio por acontecimento. No nível `presenca`, nada se conta.
- Gesto: `--gesto=<nome>` manda na hora, com o mesmo prazo de 2 s. Sem endereço ou token à mão, fica pendente por 2 min e sai uma vez só, no próximo evento do hook (reivindicação exclusiva do arquivo).
- Os limites de antes continuam: entrada em 1,5 s, prazo único de rede de 2 s, git em 1,5 s, saída forçada em 6 s, nada na saída, código 0 sempre.

### Testes (antes da auditoria; os de depois estão em "Depois da auditoria")

| Teste | Resultado | Tempo | O que mudou nesta rodada |
|---|---|---|---|
| `scripts/test-station.mjs` | 121 de 121 | 12 a 18 s | gesto como primeiro evento; o "já visto" do hook zerado antes da conferência do gesto velho |
| `scripts/test-vitrine.mjs` | 95 de 95 | 2 a 3 s | torcida estragada no estado (ponte e rota); o aplauso pede para gravar e o total chega ao disco; a pasta temporária do teste é apagada no fim |
| `scripts/test-assinatura.mjs` (novo) | 34 de 34 | 0,5 a 1,4 s | pior caso da limpeza das pontas da palavra, com prazo de 2 s |
| `scripts/test-partida.mjs` | 182 de 182 | 1 min 21 s a 1 min 48 s | nada; não carrega os três arquivos |

### Mutantes (antes da auditoria)

Quarenta e nove defeitos plantados, um por vez, numa cópia fora do repositório: 14 na estação, 18 na vitrine, 14 no hook e 3 no bloco copiado (o mesmo defeito nas duas cópias, para a paridade não denunciar sozinha).

- Primeira rodada, com os testes de 23h40: 46 pegos e 3 vivos. Vivos: o gesto como primeiro evento deixava a estação sem balão; o total de aplausos não era gravado; o gesto pendente com mais de 2 min ainda saía (o teste passava porque o gesto velho era mais antigo que o último já visto, não pela validade de 2 min).
- Os três ganharam conferência e agora morrem. Rodada final, com o código e os testes finais (03/12, 00h08): 49 pegos, 0 vivos, 0 inválidos.
- O "0 vivos" valia só para estes 49. A auditoria plantou mais 12, em regras que nenhum deles tocava (prazos, janelas, limpezas, tetos e o `async`), e 10 passaram pelas baterias. Os 12 morrem depois do conserto (veja "Depois da auditoria").

### Defeito achado e consertado em `server/vitrine.js`

Torcida estragada no arquivo da empresa (texto, número ou lista no lugar do objeto): `aplaudir` caía com `TypeError`, a rota pública respondia 500 com a mensagem do erro, que repete o valor estragado, e a ponte (`receberAplausos`) lançava o erro; com lista, o total sumia na gravação. Agora a torcida que não é objeto vira um objeto novo e o total soma o que já havia. Com o conserto desfeito, as conferências novas de `test-vitrine` falham.

### Privacidade, de ponta a ponta

Hook de verdade, estação e vitrine (fluxo público), com pedido, commit, nomes de arquivo e caminhos cheios de segredo plantado (nome de cliente, valor, chave falsa, senha, comando, caminho com pasta de usuário, palavra de busca):

| Nível | O que saiu da máquina | Segredo plantado que saiu |
|---|---|---|
| `presenca` | `sessao_inicio`, `ativo`, `gesto`, `ocioso`, `sessao_fim` | nenhum |
| `atividade` (padrão) | também `pedido` com a assinatura {energia, escala, intenção, rajada}, `commit` {tipo, tamanho, arquivos, mais, menos}, `agente` com `paralelo`, `teste` e `historico` | nenhum |
| `detalhe` | também o foco (temas de uma lista fixa), o nome do arquivo sem pasta, o assunto do commit e o nome do repositório; até o conserto de 03/12, também as runas, até quatro palavras do próprio pedido | os que estavam no nome do arquivo, no assunto e no nome do repositório: previstos no contrato para este nível desde antes destas mudanças, só dentro da empresa. As runas deixavam sair senha, codinome ou sobrenome que fosse palavra do dicionário (achado A1); estes segredos plantados não eram palavras do dicionário, por isso a tabela dizia "nenhum" |

- O texto do pedido não saiu inteiro em nível nenhum; no `detalhe`, até o conserto de 03/12, saíam até quatro palavras dele (as runas). Nos 206 pedidos sintéticos de `test-assinatura` (nomes, valores, e-mails, chaves, caminhos, endereços, comandos), nada passou pela assinatura, em nível nenhum.
- Vitrine: 40 eventos em 14 formas, nenhum segredo. No retrato, o único texto que não é fixo é o nome da empresa (já existia; `AR-PRIV-001`).
- Estado local do plugin: nenhum texto do pedido.
- O hook nunca segura o Claude Code: com a rede fora (endereço sem rota, nome que não resolve, porta fechada), termina em menos de 0,7 s (pior caso: quatro subagentes juntos, 629 ms), código 0, sem saída; com o servidor pendurado, em 2,1 a 2,3 s com pedido curto e a máquina folgada (2 s de rede mais a partida do processo). Essa frase não valia para o pior pedido com a máquina carregada: a auditoria mediu 2,9 a 3,2 s, por causa da limpeza quadrática das pontas (achado A2; consertado e medido de novo em "Depois da auditoria"). Os sete hooks rodam com `async: true`, e só passaram a ter teste no conserto.
- A vitrine passa a mostrar mais do que "classe, estado e tipo de evento", a frase da linha 6 de `docs/estacao/CONTRATO.md`: a assinatura cortada, o paralelo, o gesto, o nível e o total de aplausos. A assinatura cortada está na coluna pública de `docs/arena/INTERFACES.md` §6; o nível e o total de aplausos estão lá como "sem decisão" (`AR-PRIV-001`; o nível, também `AR-PRIV-031`). O portão segue fechado: hoje nada disso é público.

### Decisão por arquivo

| Arquivo | Decisão | Por quê | Como gravar |
|---|---|---|---|
| `server/station.js` | gravar como está | 121 de 121 (133 de 133 depois da auditoria); os 14 mutantes da estação morrem; nenhum campo fora da lista passa; runas, em nível nenhum | no mesmo commit que `public/assinatura.js`: sem ele o servidor não sobe |
| `server/vitrine.js` | consertar e gravar (consertado) | 95 de 95 (96 de 96 depois da auditoria, com a limpeza dos mapas); os 18 mutantes da vitrine morrem; a torcida estragada derrubava a rota pública | igual ao de cima; o portão fica fechado até a decisão sobre nível e aplausos na pública |
| `plugins/iaorg/hooks/estacao.mjs` | consertar e gravar (consertado: a corrida da contagem e do gesto; depois da auditoria, as runas, o gesto do futuro, o "constructor" e a limpeza das pontas) | 121 de 121 e 34 de 34; os 17 mutantes do hook e do bloco copiado morrem; no nível padrão nenhum texto sai, e no `detalhe` saíam as runas até o conserto de 03/12 (A1). Depois da auditoria: 133 de 133 e 41 de 41, e os 21 defeitos plantados morrem | só junto com `public/assinatura.js`, `scripts/test-assinatura.mjs`, o contrato da estação e a skill em dia e a versão nova do plugin, porque no nível padrão o hook manda mais do que o contrato publicado diz. Sem isso, segurar; não desfazer |
| `scripts/test-station.mjs`, `scripts/test-vitrine.mjs`, `scripts/test-assinatura.mjs` | gravar | cada um pega os mutantes do seu arquivo | `test-station` e `test-assinatura` também conferem o hook: vão com ele |

O que se perde se desfizer: na estação, a validação da assinatura, do gesto e do paralelo e o limite do diário (uma rajada de commits volta a encher o diário sem teto); na vitrine, o nível e os aplausos no retrato, as formas públicas dos eventos novos, a rota da torcida e o conserto acima; no hook, a assinatura, a rajada, o paralelo e o gesto do lado de quem trabalha. O servidor novo aceita o hook antigo: gravar o servidor antes do hook não quebra ninguém. Num clone limpo do HEAD só com `server/station.js`, `server/vitrine.js`, `public/assinatura.js` e `scripts/test-vitrine.mjs` novos, o `test-station` do HEAD (hook antigo) passa 78 de 78 e o `test-vitrine` novo, 95 de 95.

O melhor é um commit só: os três arquivos, `public/assinatura.js`, os três testes, o contrato, a skill e a versão do plugin. Se o contrato atrasar, a parte do servidor (os quatro arquivos acima) pode ir antes, sozinha.

### Defeitos em arquivos de outras equipes (descritos aqui, não mexidos)

1. `public/assinatura.js` não está no git e é importado por `server/station.js`, `server/vitrine.js` e `scripts/nossa-historia.mjs` (este já gravado). Entra no mesmo commit que a estação e a vitrine.
2. **Feito no conserto de 03/12, nas duas cópias** (veja "Depois da auditoria"). Na mesma função, a limpeza das pontas de cada palavra (`public/assinatura.js`, linha 100, e a cópia no hook, linha 156) era `` const limpo = pedaco.replace(/^[.\-*`#~]+|[.\-*`#~]+$/g, ''); ``. O tempo cresce ao quadrado numa palavra feita só desses sinais: 20 mil sinais levam de 0,2 a 0,8 s. Não trava o hook (o teto é de 6 s), mas a troca é simples e vai nas duas cópias ao mesmo tempo, porque a paridade exige. Dá o mesmo resultado em 200 mil cadeias aleatórias e o pior caso cai para menos de 1 ms:

   ```js
   let i = 0, j = pedaco.length;
   while (i < j && '.-*`#~'.includes(pedaco[i])) i++;
   while (j > i && '.-*`#~'.includes(pedaco[j - 1])) j--;
   const limpo = pedaco.slice(i, j);
   ```

3. `docs/estacao/CONTRATO.md`, a política de privacidade do plugin (o `privacyPolicyUrl` de `plugin.json` aponta para a seção 1 no ramo principal), está atrás do código:
   - linha 6: "só com classe, status e tipo de evento" passa a listar o que a vitrine mostra (depende da decisão sobre nível e aplausos);
   - seção 1, tabela dos níveis: `presenca` ganha "o gesto pedido pela skill"; `atividade` ganha "a assinatura do pedido (energia, escala, intenção e rajada, calculadas na máquina; o texto não sai), quantos subagentes rodam juntos e o gesto"; `detalhe` ganha "o foco do pedido (até três temas de uma lista fixa; nenhuma palavra do pedido)". Desde o conserto de 03/12, as runas não saem em nível nenhum, e a frase de abertura da seção 1 ("o texto do pedido nunca sai") volta a valer sem exceção;
   - seção 1, tabela dos eventos: `UserPromptSubmit` → `pedido` (sem o texto; com a assinatura a partir do nível `atividade`); `SubagentStart` → `agente` (com `paralelo`, de 1 a 12); linha nova para `--gesto=<nome>` → `gesto`;
   - seção 1, estado local: as pastas de marcas vazias `estacao-pedidos/`, `estacao-agentes/` e `estacao-gestos-feitos/`, o gesto pendente em `estacao-gesto.json` (vale 2 min) e `gestoVisto` em `estacao-uso.json`;
   - seção 2: os campos `assinatura`, `paralelo` e `gesto` no corpo, o tipo `gesto` aceito em todos os níveis e o limite do diário (6 por minuto, 60 por hora por pessoa);
   - seção 3: `nivel` e `aplausos` no retrato, os eventos públicos `gesto`, `pedido`, `agente`, `nivel` e `aplauso`, a rota do aplauso e os seus limites;
   - seção 3, com todas as letras (auditoria, A5): o evento público do pedido leva a energia e a rajada de cada pessoa, que dizem o tom e o ritmo dos pedidos dela ("SOCORRO!!! O SITE CAIU, CONSERTA AGORA" sai com energia 0,85 e intenção `consertar`; a rajada diz quantos pedidos ela fez em 3 min). Com `nomes: "primeiro"`, os dois ficam presos ao primeiro nome. Depende da decisão 5 abaixo;
   - seção 3, limites: os dois mapas por endereço são limpos a cada minuto (quem aplaudiu sai passados 5 s; quem consultou, passado o minuto da janela);
   - seção 4: `scripts/test-assinatura.mjs` e o que os outros dois testes passaram a cobrir.
4. `plugins/iaorg/skills/estacao/SKILL.md`: o `argument-hint` não tem `gesto <comemorar|acenar|pensar|forjar>`; falta a linha da tabela de comandos `gesto <nome>` → `node "${CLAUDE_PLUGIN_ROOT}/hooks/estacao.mjs" --gesto=<nome> --dados="${CLAUDE_PLUGIN_DATA}"`; a linha 23 ("O que sai") não fala da assinatura, do paralelo nem do gesto, nem, no `detalhe`, do foco (as runas não saem desde o conserto de 03/12).
5. `plugins/iaorg/.claude-plugin/plugin.json`: versão `0.2.0`; com o que sai no nível padrão mudando, vai para `0.3.0`.
6. `public/mundo.js`, linha 71: `if (a.kind === 'human' && !['tarefa_concluida', 'tarefa_bloqueada', 'reuniao'].includes(ev.tipo))` precisa também de `'gesto'` e `'nivel'` na lista. Sem isso, na vista antiga, um gesto apaga o rótulo do balão e uma subida de nível liga a estação de quem estava desligado.
7. `public/app.js` não trata `aplauso` nem `rpg` (`docs/rpg/INTERFACES.md` §10, `office.aplauso`): o escritório interno não mostra a torcida.
8. `server/ponte.js` e `scripts/test-ponte.mjs` (plataforma): a ponte entrega o nível e o total de aplausos, que ainda não têm decisão do dono (achado A3 da auditoria). O corte, linha por linha, está em "Depois da auditoria".

### Decisões do dono

1. No nível padrão, a assinatura do pedido (intenção, escala, energia, rajada), o número de subagentes e o gesto passam a sair também para quem ligou a estação com o contrato antigo. Basta o contrato novo e a versão nova do plugin, ou a estação pede o aceite de novo?
2. `AR-PRIV-001` e `AR-PRIV-031`: o nível exato de cada pessoa e o total de aplausos na vitrine (o nível ordena as pessoas por volume de trabalho). O nível sai também de quem nunca ligou a estação: vem das tarefas concluídas no IAORG (`server/rpg.js`). Hoje a ponte entrega os dois (achado A3); o corte até esta decisão está pedido à plataforma em "Depois da auditoria". Cortar na vitrine também é tirar `nivel` e `aplausos` de `retratoPublico` e o evento `nivel` de `eventoPublico`. Se o nível ficar, só de quem aceitou aparecer com ele.
3. Runas no `detalhe`: desde o conserto de 03/12 não saem em nível nenhum (`RUNAS_SAEM = false` no bloco copiado; o cálculo fica na máquina). Para voltarem, o dono decide sabendo que uma senha, um codinome ou um sobrenome que seja palavra do dicionário de 173 sai como runa, mesmo em minúscula, abrindo a frase ou gritado (a auditoria mostrou "dragão", "farol", "castelo"). Se voltarem, o contrato diz isso com exemplos e o teste ganha esses casos.
4. O nível `detalhe`, de antes destas mudanças, manda o nome do arquivo, o assunto do commit e o nome do repositório para dentro da empresa. Se a regra é "nenhum nome de arquivo sai da máquina", quem muda é o `detalhe` inteiro, não estas mudanças.
5. A energia e a rajada de cada pessoa na vitrine (achado A5). `docs/arena/INTERFACES.md` §6 as pôs na coluna pública, mas elas mostram a um estranho quem está apagando incêndio, e quando. Três saídas: por pessoa, como hoje; só a média da empresa; ou nada. Com `nomes: "primeiro"`, ficam presas ao primeiro nome, e a vitrine ainda não registra o aceite da própria pessoa que §6 pede (a ponte corta o nome; a rota da vitrine no servidor, não).

## Prova (antes da auditoria)

- `node scripts/test-station.mjs`: 121 OK, 0 falhas. Linhas: "IAORG pendurado, gesto pendente e pedido de 30 mil caracteres: termina em 2234 ms (até 3,5 s), código 0, sem saída"; "IAORG fora do ar (porta fechada): termina em 216 ms, código 0, sem saída"; "gesto como primeiro evento: a estação liga com o balão "trabalhando", nunca vazio".
- `node scripts/test-vitrine.mjs`: 95 OK, 0 falhas. Linhas: "rota com a torcida estragada: 204, corpo vazio (sem eco do estado) e o total recomeça em 1"; "o aplauso pede para gravar e o total chega ao disco".
- `node scripts/test-assinatura.mjs`: 34 OK, 0 falhas. Linha: "pior caso conhecido (letra, 20 mil sinais, letra): 293.4 ms".
- `node scripts/test-partida.mjs`: 182 de 182.
- Mutantes: "49 pegos, 0 vivos, 0 inválidos" (03/12, 00h08). O roteiro dos mutantes, os registros das duas rodadas e os roteiros de ponta a ponta ficam fora do git, na pasta de apoio da obra (`repasse-dados/2026-12-02-mudancas-pendentes/`).
- Ponta a ponta: "segredos fora do nível detalhe: []", "o texto do pedido inteiro em algum envio: false", "fluxo público (40 eventos)", "segredos no fluxo bruto: []", "segredos no estado local: []"; no retrato, só o nome da empresa.
- Rede fora: pior caso de 629 ms (quatro subagentes juntos, endereço sem rota), código 0, sem saída.
- Clone limpo do HEAD: `ERR_MODULE_NOT_FOUND` sem `public/assinatura.js`; com a parte do servidor, 78 de 78 (`test-station` do HEAD) e 95 de 95 (`test-vitrine` novo).
- Troca da limpeza das pontas: 0 diferença em 200 mil cadeias aleatórias e 8 fixas; pior caso de 20 mil sinais, com a máquina carregada: 331 ms com a expressão regular, menos de 1 ms com a troca.

## Nota na régua (antes da auditoria; alta demais, como a auditoria apontou em A8: a nota nova está em "Depois da auditoria")

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| [`equipes/dados.md`](../../equipes/dados.md) | 1. Nada vaza | 9 | nenhum segredo plantado sai no nível padrão nem chega à vitrine, e cada campo novo entra por lista do que pode; faltam a empresa de segredos da privacidade (`test-vazamento`) e a decisão sobre nível e aplausos na pública |
| [`equipes/dados.md`](../../equipes/dados.md) | 5. Nunca atrapalha quem trabalha | 9 | servidor pendurado: 2,1 a 2,3 s com a partida do processo, sem saída, código 0; rede fora: menos de 0,7 s. O 10 pede 2 s |
| [`equipes/dados.md`](../../equipes/dados.md) | 11. Testes e contrato | 8 | os 49 defeitos plantados morrem; o contrato da estação e a skill ainda não dizem o que o hook novo manda |

## Depois da auditoria

- **Data e hora:** 03/12/2026, das 01h35 às 02h00 e das 11h17 às 11h39 (conferidas com `date`). A conta caiu às 02h00, no meio dos defeitos plantados. A volta das 11h17 conferiu por hash o que estava em disco (o código e os testes eram os mesmos das 01h52), refez só o que faltava e não recomeçou. Mesma pasta de trabalho, sem commit.
- **Quem consertou:** a equipe de dados ao vivo. A auditoria (voto [`../../votos/estacao-auditoria-rodada-1.md`](../../votos/estacao-auditoria-rodada-1.md), nota 6,5) julgou e não escreveu código.
- **Arquivos mexidos:**
  - `public/assinatura.js`: fora da lista desta entrada, mas da equipe de dados pela carta da equipe ([`../../equipes/dados.md`](../../equipes/dados.md)). A1, A7 e `AR-DADO-005` pedem o conserto nas duas cópias, e a paridade com o hook é letra por letra;
  - `plugins/iaorg/hooks/estacao.mjs`: o bloco copiado, de novo igual ao público, e o gesto com hora no futuro;
  - `server/station.js`: só comentários (o corte das runas vem de `assinaturaValida`);
  - `server/vitrine.js`: o cabeçalho e a limpeza dos mapas do limite, que o teste agora chama com o relógio adiantado;
  - os três testes e este laudo.
- **Não mexidos, por não serem desta entrada:** `server/ponte.js` e `scripts/test-ponte.mjs` (plataforma), o contrato `docs/estacao/CONTRATO.md`, a skill e `plugin.json`. O conserto de cada um está descrito linha por linha: o da ponte em A3, abaixo; o do contrato, da skill e de `plugin.json` nos itens 3 a 5 de "Defeitos em arquivos de outras equipes".
- **Antes de mexer:** os nove arquivos foram copiados para a pasta de apoio da obra (`estacao-conserto/antes/`), com os hashes. Batem com os do começo da auditoria.
- **Como se prova cada conserto** (registros na pasta de apoio da obra, `estacao-conserto/r2/`):
  - os testes novos rodaram também numa cópia com o código de antes e os testes de agora (`estacao-conserto/copia-antes/`): o que falha lá e passa aqui é a prova;
  - 21 defeitos plantados, um por vez, numa cópia com o código de agora (`estacao-conserto/copia-depois/`): os 12 da auditoria, 7 nossos (C1 a C7), um para desfazer cada conserto, e 2 prazos pouco acima da regra (R1b e R7b);
  - os ataques da auditoria (`ataque-hook.mjs` e `ataque-vitrine.mjs`), sem mudança, no código de agora.

### Achado por achado

**A1 (grave). Palavras do pedido saíam como runas no `detalhe`.**
- Conserto: `RUNAS_SAEM = false` no bloco copiado, igual nas duas cópias. `assinaturaValida` descarta as runas, e por ela passam o hook (`assinaturaDoNivel`), o servidor (`validarEvento` e `eventoPublico`) e a vitrine. Nenhuma runa sai, em nível nenhum, venha o que vier do hook. O cálculo continua em `assinaturaDoPedido`, na máquina, para a decisão do dono poder voltar sem reescrever nada. O comentário que apresentava o filtro de nome próprio como proteção agora diz que ele não protege.
- Prova:
  - `test-assinatura`: "runas em nível nenhum: o cálculo local acha runas em 156 de 206 pedidos, e nenhuma sai do hook nem do servidor, nem forçada (0)". Com o código de antes, a mesma conta dá 312;
  - `test-assinatura`, o ataque das runas com as seis frases da auditoria: o cálculo local acha "castelo", "dragão", "farol" e "porto", e nada sai, em nível nenhum (hook, servidor e aviso ao escritório);
  - `test-station`: "[detalhe, hook de verdade] senha, codinomes e sobrenomes que são palavras do dicionário não saem", e as quatro conferências do servidor e do aviso ao escritório no `detalhe`;
  - com o código de antes, os testes novos falham: 11 conferências em `test-assinatura` e 8 em `test-station` (as 8 de novo às 11h33, com a versão final do teste);
  - `ataque-hook.mjs --so=P1`, o hook de verdade no `detalhe`: as seis frases saem sem runa nenhuma (antes: "dragão"; "tempestade", "farol" e "projeto"; "prata", "castelo" e "lobo"; e as outras três). O foco, tema de uma lista fixa, continua no `detalhe` (`seguranca` na frase da senha);
  - C1 (`RUNAS_SAEM` de volta a `true`, nas duas cópias): pego por `test-assinatura`.

**A2 (médio). A regra dos 2 s não estava provada.**
- Conserto:
  - os três tetos de 3,5 s de `test-station` viraram medidas só da rede, direto: o IAORG pendurado anota a hora em que o primeiro envio chega, e a rede vai dessa hora ao fim do processo. Tem de ficar entre 1 e 2,2 s, o número da auditoria. O trabalho antes da rede não entra na conta, e a carga da máquina quase não mexe na medida;
  - a primeira versão deste conserto (02h00) subtraía uma base com a porta fechada. O ruído da partida do processo entrava duas vezes, a folga teve de ir a 2,5 s, e um prazo de 2,4 s passava. Trocada às 11h20; R1b (prazo de 2,4 s) prova a troca;
  - o pior pedido entrou no teste do IAORG pendurado: 60 mil caracteres (uma letra, 59.998 sinais, outra letra), com um gesto pendente, para serem dois envios;
  - a entrada que nunca fecha: o hook desiste dela em 1,5 s e termina menos de 2 s depois da base (a mesma entrada, fechada, com a porta fechada);
  - a saída forçada em 6 s: um `git` falso que ignora o SIGTERM segura o hook por 6,5 s antes da rede; passado esse tempo, o hook sai sem abrir a espera de 2 s da rede (IAORG pendurado e porta fechada, lado a lado, terminam juntos);
  - `hooks.json`: os sete hooks, um por evento, com `async: true` e tempo-limite acima de 6 s;
  - a limpeza das pontas em tempo linear (`AR-DADO-005`), nas duas cópias. Mesma saída da expressão regular de antes em 300.016 cadeias (300 mil aleatórias e 16 fixas, as de pior caso entre elas): 0 diferenças.
- Prova (`test-station` às 11h33, carga média da máquina perto de 20):
  - "vários envios com o IAORG pendurado: só a rede leva 1894 ms (da chegada do primeiro envio ao fim do processo; 2190 ms de vida), entre 1 e 2,2 s";
  - "pior pedido (60 mil caracteres) e gesto pendente, IAORG pendurado: só a rede leva 1923 ms (2195 ms de vida)"; o trabalho antes da rede, com a partida do processo, 314 ms;
  - "entrada que nunca fecha: o hook desiste de esperar (1,5 s) e termina 1466 ms depois da base (1780 ms no total), abaixo de 2 s";
  - "git preso por 6,5 s: o hook sai logo depois dele (6848 ms com o IAORG pendurado, 6823 ms com a porta fechada)";
  - "gesto da skill com o IAORG pendurado: desiste 1933 ms depois de o envio chegar (entre 1 e 2,2 s)";
  - `test-assinatura`: o pior caso da limpeza das pontas (letra, 20 mil sinais, letra) cai de 1088,8 ms, com o código de antes, para 0,2 ms; 60 mil caracteres em 9,2 ms;
  - os defeitos plantados: R1 (3 s: a rede leva 2893 ms), R1b (2,4 s: 2318 ms), R6, R7, R7b (entrada em 2,5 s: 2496 ms depois da base) e R10 pegos; C5 (a expressão regular de volta) e C7 (prazo por envio: 5859 ms) pegos;
  - `ataque-hook.mjs` no hook de agora, IAORG pendurado, vida inteira do processo, carga perto de 17: pedido curto (T1) de 2114 a 2126 ms; o pior pedido da auditoria (T2) de 2118 a 2152 ms, antes 2891 a 3228 ms (carga acima de 10) e 2264 a 2328 ms (carga 6,3); oito hooks juntos (T9) em 2256 ms de parede; porta fechada (T7) de 183 a 224 ms. Todos com código 0 e sem saída.
- O que segue aberto: com o IAORG pendurado, o processo inteiro vive 2,1 a 2,2 s (a partida do processo, o trabalho antes da rede e os 2 s de rede). O Claude Code não espera, porque os sete hooks são assíncronos (agora com teste), mas o 10 do critério 5 pede o hook inteiro em 2 s. Para caber, o prazo teria de contar desde a partida do processo, e um IAORG lento mas vivo passaria a perder eventos. Não mudamos: fica para a direção.

**A3 (médio). A ponte entrega o nível e o total de aplausos.** Arquivos da plataforma (`server/ponte.js` e `scripts/test-ponte.mjs`), não mexidos. A plataforma mudou os dois às 11h34 e 11h36, no conserto da pública (o título do objetivo agora sai vazio pela ponte), mas o corte do nível e dos aplausos não entrou: `ataque-vitrine.mjs` no repositório, às 11h38, dá o mesmo de antes. A ponte entrega `nivel` 12, 31 e 44 (o 31 é de quem nunca ligou a estação) e `aplausos` 4242, e o evento de nível sai. O conserto, para a plataforma (as linhas são as de 11h38; os dois arquivos estão mudando):
- `server/ponte.js`, em `corteDaPonte`: `nivel: a.nivel ?? null,` (linha 61) vira `nivel: null,`; no `return` do fim da função (linha 67), `aplausos: r.aplausos` vira `aplausos: 0`;
- `server/ponte.js`, no `tap`: `const ev = eventoPublico(store, msg);` (linha 105) vira `let ev = …`; logo depois de `if (!ev) return;` (linha 106) entram `if (ev.tipo === 'evento' && ev.ev?.tipo === 'nivel') return;` e `if (ev.tipo === 'aplauso') ev = { ...ev, total: 0 };`. O `total` do evento de aplauso é o mesmo total da empresa; o `n`, quantos aplaudiram no lote, continua;
- `scripts/test-ponte.mjs`, na conferência "eventos saneados na mesma ordem dos avisos" (linhas 381 e 382): `.slice(-7)` vira `.slice(-6)`, e a sequência esperada perde `evento:nivel` e fica `'agente:working,estacao:commit,estacao:pedido,estacao:teste,evento:tarefa_concluida,agente:thinking'`. Logo abaixo, uma conferência nova: nenhum evento com `ev.tipo === 'nivel'`, `ret.agentes.every((a) => a.nivel === null)` e `ret.aplausos === 0`;
- `scripts/test-ponte.mjs`, na conferência do aplauso de quem assiste (linha 409): `e.msg.total === antes + 1` vira `e.msg.total === 0`. O total de dentro continua somando (`V.totalDeAplausos(store) === antes + 1`).

Até lá, o portão fechado (`mundos/portao.json`, `aberto: false`) segura: nada disso é público hoje. Se o dono mantiver o nível, só de quem aceitou aparecer com ele (decisão 2).

**A4 (médio). Regras do código sem teste.**
- Conserto (testes novos):
  - marcas plantadas com o horário no nome, em `estacao-pedidos/` e `estacao-agentes/`: uma fora da janela, uma dentro, uma no futuro e uma estragada. A rajada conta a de 165 s e não a de 181 s; o paralelo conta a de 45 s e não a de 61 s; a de fora, a do futuro e a estragada somem na hora (R2, R4, R5);
  - as marcas de gesto feito de 10 e de 5 min e uma estragada somem quando um gesto novo sai (R3);
  - o teto de 20 mil caracteres, pelo efeito: o texto depois do teto não muda nada na assinatura (R8), e um pedido de 60 mil caracteres sai em 9,2 ms;
  - `mountVitrine` devolve `limparMapas(agora)`; com o relógio adiantado, quem aplaudiu sai do mapa passados 5 s e quem consultou, passado o minuto (R9 e C6). `server/index.js` ignora o que a função devolve.
- Prova: R2, R3, R4, R5, R8 e R9 pegos; C6 pego. Com o código de antes, `test-vitrine` cai em `limparMapas`, que não existia.

**A5 (médio). O contrato atrás do código; o tom de cada pessoa na vitrine.**
- Conserto, no que é desta entrada: o cabeçalho de `server/vitrine.js` lista o que o retrato e cada evento levam e o que espera decisão do dono.
- O contrato (`docs/estacao/CONTRATO.md`) não está na lista desta entrada e não foi mexido. A descrição exata é o item 3 de "Defeitos em arquivos de outras equipes", posta em dia: sem runas, e com a energia e a rajada de cada pessoa ditas com todas as letras. Vai no mesmo commit do hook, com a skill e a versão 0.3.0 (itens 4 e 5), e antes de o portão abrir.
- A energia e a rajada de cada pessoa na vitrine, e o primeiro nome sem o aceite da própria pessoa, estão nas decisões do dono (decisão 5). `ataque-hook.mjs --so=P2` no hook de agora dá o mesmo da auditoria ("SOCORRO!!! O SITE CAIU, CONSERTA AGORA" sai com energia 0,85 e intenção `consertar`): nada mudou aí, à espera da decisão.
- Sem teste: é contrato e decisão.

**A6 (baixo). Gesto com hora no futuro travava os seguintes.**
- Conserto: `gestoPendente` recusa gesto com hora mais de 1 s à frente; `lerUso` zera um "já visto" no futuro (o que a versão de antes pode ter gravado); `contarNaJanela` usa a mesma folga de 1 s.
- Prova: `test-station`, "gesto com hora 60 s no futuro: não sai, o "já visto" não vai para o futuro, e o gesto de verdade seguinte sai (pensar)" e ""já visto" uma hora no futuro (gravado pela versão de antes): o gesto de verdade seguinte sai". As duas falham com o código de antes. C2 e C3 pegos. `ataque-hook.mjs --so=G1`: o gesto do futuro não sai, os dois gestos de verdade seguintes saem ("comemorar" e "pensar"), e o "já visto" fica no passado (antes: o do futuro saía, os dois seguintes não, e o "já visto" ficava 58,7 s à frente).

**A7 (baixo). "constructor" levava a escala para `media`.**
- Conserto: `pesoDe(tabela, palavra)`, com `Object.hasOwn`, nas duas cópias. As outras leituras por palavra do pedido já eram por `Map` ou por lista.
- Prova: `test-assinatura`, ""constructor" (em qualquer caixa) não muda a escala, nas duas cópias", que falha com o código de antes. C4 pego.
- Efeito em outro arquivo: `scripts/nossa-historia.mjs` importa `public/assinatura.js`; se for gerado de novo, um pedido com "constructor" pode mudar de escala.

**A8 (baixo). O laudo afirmava mais do que provava.**
- Conserto: as frases foram corrigidas onde estavam (o tempo do pior pedido, as runas no `detalhe`, o "nenhum texto sai" do hook e o "0 vivos", que era só dos 49 da equipe), e a nota antiga ficou marcada como alta demais. Os números novos estão nesta seção, com a carga da máquina de cada medida.

### Baterias depois do conserto

| Teste | Resultado | Tempo |
|---|---|---|
| `scripts/test-assinatura.mjs` | 41 de 41 | 0,9 s |
| `scripts/test-station.mjs` | 133 de 133 | 35 s |
| `scripts/test-vitrine.mjs` | 96 de 96 | 3,2 s |
| `scripts/test-ponte.mjs` (da plataforma), no repositório às 11h37, com os arquivos da plataforma de 11h34 a 11h36 | 80 de 80 | |
| `scripts/test-ponte.mjs`, na cópia com o código de agora e os arquivos da plataforma das 01h52 | 66 de 66 | |
| `claude plugin validate plugins/iaorg` (Claude Code 2.1.334) | passa; um aviso de antes (o plugin não tem ícone) | |

Às 11h33, no meio do conserto da pública, `test-ponte` caía no repositório em 2 conferências da função da ponte pública (`mundos/netlify/functions/ponte.mjs`, mudada pela plataforma às 11h31; "envio certo: 200 com { ok, seq, aplausos }" e a seguinte). Nenhum arquivo desta entrada entra nessa função, e às 11h37, com a plataforma adiante, o teste passou inteiro.

`scripts/test-arena-servidor.mjs` e a empresa de segredos (`test-vazamento`) ainda não existem. O simulador e os dois navegadores da conferência não rodaram nesta entrada: o conserto não mexe no que chega à tela.

### Defeitos plantados depois do conserto

Um por vez, na cópia com o código de agora; a cópia volta igual ao fim (conferido por hash).

| # | Defeito | Pego por |
|---|---|---|
| R1 | prazo de rede de 3 s em vez de 2 s | `test-station`: a rede leva 2893 ms |
| R1b | prazo de rede de 2,4 s (a folga de 2,5 s da primeira versão deixava passar) | `test-station`: 2318 ms |
| R2 | marcas velhas da rajada e do paralelo nunca apagadas | `test-station`: ficaram 5 marcas, em vez de 2 |
| R3 | marcas de gesto feito nunca apagadas | `test-station`: ficaram as quatro |
| R4 | rajada em 30 min em vez de 3 | `test-station`: rajada 3, em vez de 2 |
| R5 | paralelo em 10 min em vez de 1 | `test-station`: paralelo 3, em vez de 2 |
| R6 | saída forçada em 60 s em vez de 6 | `test-station`: 8777 ms com o IAORG pendurado, 6895 ms com a porta fechada |
| R7 | entrada esperada por 15 s em vez de 1,5 | `test-station`: 5964 ms depois da base |
| R7b | entrada esperada por 2,5 s | `test-station`: 2496 ms depois da base |
| R8 | sem o teto de 20 mil caracteres (nas duas cópias) | `test-assinatura` |
| R9 | o mapa de quem aplaudiu nunca é limpo | `test-vitrine`: os 5 aplausos ainda no mapa 6 s depois |
| R10 | os sete hooks síncronos | `test-station`: a conferência do `hooks.json` |
| R11 | vitrine com foco e runas no `detalhe` (controle da auditoria) | `test-vitrine` |
| R13 | diário sem teto por hora (controle da auditoria) | `test-station` |
| C1 | `RUNAS_SAEM` de volta a `true` (nas duas cópias) | `test-assinatura` |
| C2 | gesto com hora no futuro volta a sair | `test-station` |
| C3 | "já visto" no futuro volta a valer | `test-station` |
| C4 | escala lida pelo protótipo, "constructor" (nas duas cópias) | `test-assinatura` |
| C5 | limpeza das pontas pela expressão regular (nas duas cópias) | `test-assinatura`: 743,3 ms no pior caso |
| C6 | o mapa das consultas nunca é limpo | `test-vitrine`: as 14 consultas ainda no mapa passado o minuto |
| C7 | um prazo de rede por envio | `test-station`: a rede leva 5859 ms |

21 pegos, 0 vivos, 0 inválidos (03/12, 11h22 a 11h32, carga média da máquina entre 15 e 19). R1 a R9 já tinham rodado às 02h00, com a primeira versão das medidas de tempo; a conta caiu no R10, com o defeito ainda aplicado na cópia (o `hooks.json` síncrono). A volta das 11h17 achou o defeito pelo hash, restaurou a cópia e rodou os 21 de novo.

### Nota nova

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| [`equipes/dados.md`](../../equipes/dados.md) | 1. Nada vaza | 8 | nenhuma palavra do pedido sai, em nível nenhum: os 206 pedidos sintéticos e as seis frases da auditoria, no hook, no servidor, no aviso ao escritório e na vitrine; cada campo novo entra por lista do que pode. Não é 9: a ponte ainda entrega o nível (até de quem nunca ligou a estação) e o total de aplausos sem decisão do dono (A3, aberto na plataforma), e a energia e a rajada de cada pessoa vão à vitrine sem decisão (A5). Hoje o portão fechado segura os dois. A empresa de segredos (`test-vazamento`) não existe |
| [`equipes/dados.md`](../../equipes/dados.md) | 5. Nunca atrapalha quem trabalha | 8 | nunca escreve, código 0, os sete hooks assíncronos com teste, a rede medida direto em 1,9 s (o teste para em 2,2 s), a entrada aberta e a saída forçada provadas. Mas, com o IAORG pendurado, o processo inteiro vive 2,1 a 2,2 s, e a régua pede 2 s: é o "demora mais" do 7, por pouco |
| [`equipes/dados.md`](../../equipes/dados.md) | 11. Testes e contrato | 7 | os 21 defeitos plantados morrem, e os 49 de antes também. Mas o contrato, que é a política de privacidade do plugin, continua atrás do código: é o 7 da régua ao pé da letra. Com o contrato, a skill e a versão 0.3.0 no commit do hook, vai a 9 |

As quatro frentes da auditoria, pela nossa conta: 1 (texto saindo) 9; 2 (a vitrine além de classe, status e tipo de evento) 7, até o contrato e o corte da ponte; 3 (o hook atrasando) 9; 4 (teste que passa sem provar) 9.

Nota de conjunto desta equipe para a estação, depois do conserto: **7,5**. Pode gravar a parte do servidor (`server/station.js`, `server/vitrine.js`, `public/assinatura.js` e `scripts/test-vitrine.mjs`). `test-station` e `test-assinatura` conferem o hook e vão com ele, que segue segurado até o contrato, a skill e a 0.3.0. Sobe para 8,5 com o corte da ponte (A3) e o contrato em dia (A5); para 9, com as decisões do dono 2 e 5 e a empresa de segredos. Esta nota é da equipe: a reauditoria independente deste conserto ainda não rodou.

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Contrato da estação (linha 6 e seções 1 a 4) e skill em dia, plugin na versão 0.3.0, no mesmo commit do hook. | `AR-DADO-004` |
| 2 | Decisão do dono sobre o nível exato e o total de aplausos na pública, as runas no `detalhe`, a energia e a rajada de cada pessoa na vitrine e o aceite de novo para quem já ligou. | `AR-PRIV-001`, `AR-PRIV-031` |
| 3 | Limpeza das pontas da palavra em tempo linear, nas duas cópias da assinatura ao mesmo tempo. Feito no código em 03/12; falta o commit. | `AR-DADO-005` |
| 4 | A ponte sem o nível e sem o total de aplausos até a decisão 2 (plataforma: `server/ponte.js` e `scripts/test-ponte.mjs`, linha por linha em "Depois da auditoria", A3), antes de o portão abrir. | `AR-PRIV-001`, `AR-PRIV-031` |

Com o commit, `AR-DADO-004` e `AR-DADO-005` cumprem o aceite (os dois testes inteiros e foco e runas fora da vitrine; paridade e 206 pedidos sem vazamento) e passam a feito, com o hash.
