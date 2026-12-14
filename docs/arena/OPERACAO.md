# Operação do site público da Arena

Para a direção. Fechar, abrir, ver antes, ligar o ao vivo e vigiar o gasto, cada um com o comando ou a tela. Nenhum valor de segredo aparece aqui: os segredos ficam no cofre da direção e nas variáveis da hospedagem. As provas citadas ficam fora do repositório, na pasta de apoio da direção (`plataforma/r1/`).

## 0. Como o site funciona

- É o segundo site da hospedagem deste repositório (`iaorg-mundos`, endereço `https://iaorg-mundos.netlify.app`), com a pasta base `mundos/`, ligado ao ramo `feat/mundos-e-estacao-ao-vivo` (o ramo e o endereço também estão em `mundos/publica.json`, em `site`). Cada envio a esse ramo monta e publica sozinho: `node build.mjs`, como manda `mundos/netlify.toml`.
- O portão é `mundos/portao.json`. Fechado (`"aberto": false`), a montagem sai com a página "Em obras" e o `robots.txt`, byte a byte como desde 30/11, e nenhuma função.
- **O portão só vale para a produção.** Na hospedagem, o `build.mjs` lê o contexto da publicação: prévia de PR, rascunho de ramo ou contexto nenhum saem sempre com a página vazia, com o portão aberto ou não. Só a produção monta a Arena, e só ela liga a ponte (a loja da ponte leva o contexto no nome).
- **A hospedagem e o portão** (este documento não muda configuração; a leitura mais nova, de 14/12/2026, saiu de `node mundos/ferramentas/ler-hospedagem.mjs`):
  - as prévias de PR estão desligadas desde 14/12/2026 ("Don't deploy pull requests"): o robô da hospedagem não escreve mais endereço no PR, que é público;
  - a publicação de produção fora do Git está bloqueada desde 14/12/2026 ("Prevent non-Git production deploys"): `netlify deploy --prod --dir=…` não publica; a produção vem só do Git, pelo `build.mjs` e pelo portão;
  - as duas publicações de 01/12 que ainda respondiam com a versão reprovada em 30/11 foram apagadas em 14/12/2026: nenhuma publicação anterior ao último fechamento responde com conteúdo;
  - **ainda aberto, à espera do dono:** nada que não é produção tem senha. A senha é do dono: só ele a cria, na hospedagem, só para o que não é produção (Site configuration → Access & security → Password protection; confira o nome na tela). Sem ela, um rascunho publicado pela linha de comando (`netlify deploy` sem `--prod`) sai aberto no endereço próprio dele: o bloqueio de cima vale só para a produção.

  O critério 12 de `criterios.mjs` lê essas três chaves e as publicações antigas pela API de leitura (`node mundos/ferramentas/ler-hospedagem.mjs --provas=<pasta>`, com `NETLIFY_AUTH_TOKEN` no ambiente) e fica vermelho enquanto uma delas estiver aberta: hoje, só a senha.
- A montagem na máquina nunca escreve em `mundos/dist`: a prévia, os ensaios e os critérios montam em pastas fora do repositório (`--saida`, `--funcoes`, `--previa`). Na hospedagem, a montagem não aceita argumento nenhum.
- A montagem confere o `mundos/netlify.toml` inteiro (só `[build]`, `[functions]` e `[[headers]]`, com `publish = "dist"`; nenhum redirecionamento, plugin ou função de borda, e nenhuma pasta `mundos/netlify/edge-functions/`). Fora disso, a montagem falha e o que está no ar continua.
- Envio que não muda nada que o site usa (`mundos/`, `public/`, `package-lock.json`) não monta: a hospedagem cancela e o histórico mostra "Canceled build due to no content change". Isso é o esperado.
- Medido na lista de publicações da hospedagem (só leitura, 03/12/2026): de 53 envios, 22 montaram e 31 foram cancelados por não mudar nada do site. Do pedido ao ar, entre 15 e 34 s, com mediana de 19 s. O fechamento de 30/11 (commit `d482349`) levou 15,6 s.

## 1. Fechar o portão em emergência (AR-PUBL-004)

Qualquer pessoa da direção fecha, sem pedir: vazamento, suspeita de vazamento, conteúdo errado, gasto disparando ou ordem do dono. Fechar nunca espera ninguém. Abrir é do dono (seção 2).

### Plano A: o botão, um comando

```bash
node mundos/ferramentas/fechar-portao.mjs --motivo="<por quê, sem nome de pessoa>" --enviar
```

- O ramo e o endereço do site vêm de `mundos/publica.json` (`site`), e não do ramo em que a sua cópia está: rodado de qualquer cópia, o botão fecha o site. `--ramo` com outro ramo é recusado.
- Busca a ponta desse ramo em cada remoto e só envia ao remoto cuja ponta é o site (a `publica.json` de lá diz o mesmo ramo; para esperar a página vazia, vale o endereço de lá, o mais novo, para uma cópia atrasada não travar o botão). Grava em cima dela um commit que muda só `mundos/portao.json` (`"aberto": false`) e envia. Com `--remoto=<nome>`, só esse, e recusa se a ponta dele não for o site.
- Antes de enviar, monta numa pasta temporária, com os arquivos de `mundos/` da ponta do remoto (o `build.mjs` e o `netlify.toml` que a hospedagem vai usar), e confere que sai só a página vazia. Nada é escrito no repositório.
- Não mexe no seu ramo local, não leva nenhum outro commit seu e não toca na sua cópia de trabalho. Se alguém enviar no meio, tenta de novo, até três vezes.
- O motivo vai para o arquivo e para a mensagem do commit, e o repositório é público: sem nome de pessoa, sem e-mail e sem telefone. O botão recusa e-mail, telefone e endereço.
- Depois de enviar, espera a página vazia no endereço do site por no máximo 2 minutos. Termina com `FECHADO: … serve a página vazia (N s depois do envio …)`; costuma levar de 20 a 40 s. Passados os 2 minutos, ou se a montagem ou o envio falharem, mostra o plano B na tela.
- Depois, na sua cópia: `git pull --rebase <remoto> feat/mundos-e-estacao-ao-vivo`.

Sem `--enviar`, o botão só fecha o arquivo na sua cópia, confere a montagem e imprime os comandos de git.

### À mão, sem o botão

1. Em `mundos/portao.json`, ponha `"aberto": false` e o motivo.
2. `git commit -m "Portão fechado em emergência" -- mundos/portao.json`
3. `git push <remoto ligado ao site> HEAD:feat/mundos-e-estacao-ao-vivo` (o remoto certo é o que aparece em Site configuration → Build & deploy → Continuous deployment → Repository)
4. Confira (abaixo).

### Plano B: a montagem não sai

Use quando o plano A falhar: montagem com erro, fila da hospedagem parada ou envio recusado.

1. No painel da hospedagem, abra o site e vá em Deploys.
2. Abra a publicação mais recente que mostra "Em obras" (a de 30/11, commit `d482349`, serve) e clique em "Publish deploy". Não monta nada: só troca o que está no ar, em segundos.
3. Confira, na mesma tela, que a publicação automática ficou parada (o painel avisa quando está parada). Se não ficou, pare-a ali mesmo, no botão de parar a publicação automática. Parada, nenhum envio novo vai ao ar.
4. Feche o portão no git (plano A ou à mão) e só então volte a ligar a publicação automática.

### O ao vivo, se estiver ligado

Fechar tira a ponte na mesma publicação: a pasta das funções sai vazia, e `/api/…` passa a responder 404. O publicador da interna recebe 404 e só tenta de novo a cada 5 min. Para cortar a saída de dados na hora, sem esperar a publicação, tire `PONTE_URL` da interna e reinicie o servidor dela: sem a variável, o publicador nem liga.

### Conferir e registrar

```bash
curl -s https://iaorg-mundos.netlify.app/ | grep -c "<title>Em obras</title>"   # 1 = fechado
```

Anote no diário da direção a data, a hora, o motivo e quanto tempo levou até a página vazia.

### Depois de fechar: o que já foi publicado continua no endereço dele

Fechar troca só a publicação de produção. Cada publicação anterior continua respondendo no endereço permanente dela (`https://<id>--iaorg-mundos.netlify.app`), sem senha, pelo tempo de retenção do site (90 dias). Num vazamento, a versão vazada continuaria no ar ali. Por isso, logo depois de fechar:

1. Liste o que ainda responde com conteúdo: `node mundos/ferramentas/ler-hospedagem.mjs --provas=<pasta>` (só leitura, com `NETLIFY_AUTH_TOKEN` no ambiente). A lista `antigasNoAr` do `hospedagem.json` traz as publicações anteriores ao último fechamento, e as prévias de PR, que ainda respondem com outra coisa que não a página vazia.
2. Apague cada uma na hospedagem (painel do site → Deploys → a publicação → apagar; ou `DELETE /api/v1/deploys/<id>` com o token da direção). Apagar não tem volta: é da direção, e a publicação no ar nunca está nessa lista.
3. Leia de novo e confira que a lista ficou vazia. O critério 12 fica vermelho enquanto ela não estiver.

Em 03/12/2026, a leitura achou duas publicações de 01/12 (UTC), anteriores ao fechamento, ainda servindo a versão que o dono reprovou. Com a confirmação do dono, a direção as apagou em 14/12/2026, e a leitura do mesmo dia achou a lista vazia.

### O ensaio

```bash
node mundos/ferramentas/ensaio-fechar.mjs --previa=<pasta da prévia> --relatorio=<arquivo fora do repositório>
```

O ensaio roda todo nesta máquina, sem tocar no repositório do projeto:

- um repositório de mentira, numa pasta temporária, faz o papel do remoto;
- um anfitrião local faz o papel da hospedagem: percebe o envio, clona do zero, roda o `ignore` e o `command` do `mundos/netlify.toml` e publica de uma vez;
- um visitante pede a página a cada 100 ms.

O site começa no ar com a Arena (a prévia). A cópia da direção está noutro ramo, que também existe no remoto (como o de outra equipe). O ensaio aperta o botão com `--ramo` errado (tem de recusar), aperta sem `--ramo` (tem de fechar o ramo do site e não tocar no outro), aperta de novo (não pode enviar nada) e depois envia um commit só de documento (não pode mudar o que está no ar). A hospedagem de mentira monta com `CONTEXT=production`, como a de verdade.

Em 03/12/2026, depois da auditoria: 10 conferências de 10, e do botão à página vazia em 0,9 s nesta máquina. Na hospedagem, o tempo é o da montagem real, de 15 a 34 s. Falta o ensaio num site de teste da hospedagem: é um site novo, e isso é decisão do dono.

## 2. Abrir o portão: só o dono (AR-PUBL-002, AR-PUBL-003)

1. Os critérios têm de estar todos verdes:

   ```bash
   node mundos/ferramentas/criterios.mjs --provas=<pasta das provas> --json=<arquivo fora do repositório>
   ```

   O script roda o que é desta máquina (a montagem fechada, numa pasta temporária, e o teste da ponte) e confere a prova de cada item do roadmap: "feito" só conta com o arquivo que a coluna da prova cita, e o voto geral e o relatório de dedução são lidos (as sete medianas de 9,5 ou mais e nenhuma nota abaixo de 9; nenhuma dedução com o destino "aberto"). Cada relatório de prova grava o resumo (sha256) do código que mediu: resumo diferente do código de hoje, data no futuro, ou relatório com simulação, não vale. Sai com 0 só com todos os critérios verdes. Em 03/12/2026, depois da auditoria, 1 de 12 (o ao vivo, que não se aplica). Vermelhos:
   - os júris;
   - a dedução;
   - o teste de vazamento da Arena;
   - o aparelho fraco e o peso da primeira visita;
   - o dono ter visto;
   - o domínio;
   - os textos;
   - o capítulo aprovado;
   - o ensaio num site de teste;
   - o teto de gasto;
   - a hospedagem (critério 12): em 03/12, prévias de PR ligadas, publicação fora do Git liberada, nada com senha e duas publicações antigas no ar; desde 14/12, só a senha do que não é produção, que é do dono (seção 0).
2. As provas que o script lê, cada uma com o seu comando (os relatórios ficam fora do repositório):
   - `node mundos/ferramentas/ensaio-montagem.mjs --gravacao=<gravação pública> --relatorio=<pasta>/ensaio-montagem.json` (tudo numa cópia de ensaio, numa pasta temporária: o repositório não é tocado)
   - `node mundos/build.mjs --previa=<pasta da prévia> --gravacao=<gravação pública>`, e então `node mundos/ferramentas/rede.mjs --pasta=<pasta da prévia> --fotos=<pasta das fotos> --relatorio=<pasta>/rede.json` (abre um navegador: só pela fila de captura)
   - `node mundos/ferramentas/ensaio-fechar.mjs --previa=<pasta da prévia> --relatorio=<pasta>/ensaio-fechar.json`
   - `node mundos/ferramentas/ensaio-previa.mjs --previa=<pasta da prévia> --relatorio=<pasta>/ensaio-previa.json`
   - `NETLIFY_AUTH_TOKEN=… node mundos/ferramentas/ler-hospedagem.mjs --provas=<pasta>` (só leitura; o token vem do cofre, no ambiente, nunca na linha de comando gravada)
   - `node scripts/test-ponte.mjs`, que o próprio script de critérios roda
3. O capítulo aprovado entra em `mundos/capitulos/<AAAA-MM-DD>.json`. É a gravação que passou pela camada pública (`node mundos/ferramentas/camada-publica.mjs`) e que o dono viu na prévia protegida: o resumo (sha256) do arquivo tem de ser o `gravacaoSha256` do relatório da prévia (`<pasta da prévia>-relatorio.json`), e os critérios conferem. Antes da aprovação, a gravação nunca entra no git.
4. O commit de abrir é do dono, ou feito por ordem expressa dele: `"aberto": true`, o motivo, com a data da ordem e onde ela está registrada fora do repositório, e `"capitulo": { "arquivo": "<AAAA-MM-DD>.json", "sha256": "<resumo do arquivo>" }`. A montagem recusa capítulo sem resumo ou com outro resumo (um arquivo trocado depois do OK do dono). O texto da mensagem do dono nunca entra.
5. Com o portão aberto, a montagem instala as dependências, monta a Arena e passa a guarda. Qualquer achado para a montagem, e a página vazia continua no ar.

## 3. A prévia protegida (AR-PUBL-005)

O que se exige: sem a credencial, nada da página sai; nenhum buscador a alcança; a gravação não entra no git antes de o dono aprovar; nada pago ou novo sem o dono.

### Pronto, nesta máquina

```bash
node mundos/build.mjs --previa=<pasta fora do repositório> --gravacao=<gravação pública>
node mundos/ferramentas/servir.mjs --pasta=<pasta da prévia> --senha=<arquivo fora do repositório>
```

- O servidor escuta só em `127.0.0.1`, e só responde a pedido cujo `Host` é `127.0.0.1:<porta>`, `localhost:<porta>` ou o nome do túnel (`--host=<nome>`): uma página de outro site aberta nesta máquina não alcança a prévia.
- `--senha` é obrigatório para qualquer montagem que não seja a página vazia. Ele gera usuário e senha de teste ao acaso, grava os dois num arquivo NOVO (recusa arquivo que já existe) que só o dono da máquina lê, e pede autenticação em todo endereço.
- Toda resposta, e também a recusa, pede para não indexar e para ninguém no caminho guardar (`Cache-Control: private, no-store`).

O teste de acesso:

```bash
node mundos/ferramentas/ensaio-previa.mjs --previa=<pasta da prévia> --relatorio=<arquivo fora do repositório>
```

Em 03/12/2026, depois da auditoria, 43 conferências de 43 (as 39 de antes, mais: `Host` de outro site recusado mesmo com a credencial; a montagem aberta não sobe sem `--senha`; arquivo de senha que já existia é recusado):

- sem credencial, 11 endereços em GET e HEAD devolvem 401 com 17 bytes, sem nenhum pedaço da página;
- com a credencial errada, 401;
- com a certa, tudo, sempre com o "não indexar";
- `_headers`, a marca da prévia e `/api/` não existem para quem visita;
- pela rede da casa, a porta não responde.

### Para o dono ver no celular, fora desta máquina: decisão do dono

- **A, a recomendada:** túnel da Cloudflare com o Cloudflare Access na frente. A prévia continua saindo só desta máquina e só enquanto a direção a deixa ligada. Até a decisão sobre a marca (AR-PRIV-001), o endereço é o do próprio túnel, sem marca, ou um domínio neutro: um subdomínio de um domínio que o dono já tem mostraria a marca a quem recebe o endereço e na tela de entrada. O login é por código enviado ao e-mail de quem está na lista. É gratuito até 50 pessoas, como já previsto em `docs/chegada/CUSTOS.md` para a interna. A página passa pela borda da Cloudflare só de passagem: o servidor da prévia responde com `Cache-Control: private, no-store`, então nada fica guardado no caminho, e nada entra no git.
- **B:** um terceiro site na hospedagem, com a proteção por senha que o plano inclui. Pede publicar a partir de uma pasta local (a gravação não pode ir ao git antes da aprovação), o que fura a regra de publicar só por Git. Não recomendada.
- **C:** o dono vê nesta máquina, sem nada novo. Não custa nada, mas o celular de verdade fica de fora (só a emulação).

Os passos da opção A, depois do sim do dono:

1. No painel Zero Trust da Cloudflare, crie um túnel para esta máquina e instale o `cloudflared` como serviço, com o comando que o painel dá. O token do túnel fica só na máquina.
2. No túnel, crie o endereço público (o do próprio túnel, sem marca, ou `previa-arena.<domínio neutro>`), apontando para `http://127.0.0.1:4180`.
3. Em Access → Applications, crie uma aplicação "self-hosted" para esse endereço, com uma regra Allow só para os e-mails do dono e da direção (escritos no painel, nunca no git), login "One-time PIN" e sessão de 24 h.
4. Suba a prévia com `servir.mjs --senha=<arquivo novo> --host=<nome do túnel>` (a senha é a segunda tranca, e é obrigatória) e rode o teste no endereço de verdade. O teste faz só pedidos sem credencial e não digita nada:

   ```bash
   node mundos/ferramentas/ensaio-previa.mjs --endereco=https://previa-arena.<domínio>/ --previa=<pasta da prévia>
   ```

5. Acabou a sessão do dono: pare o servidor e o túnel. O endereço deixa de responder.

## 4. O ao vivo: o que configurar, só quando o dono ligar

Antes de ligar, estes itens têm de estar prontos:

- a fonte "vitrine" da Arena (AR-PUBL-016, da equipe de dados);
- a decisão sobre o nome da empresa na pública (AR-PRIV-001; até lá, a ponte manda o nome vazio);
- `"aoVivo": true` em `mundos/publica.json`.

Sem esses três, a montagem não leva a ponte e a página não mostra o botão.

Os passos:

1. Gere o token, com 32 caracteres ou mais: `openssl rand -base64 36`. Guarde-o no cofre da direção.
2. Na hospedagem, abra Site configuration → Environment variables → Add a variable e preencha:
   - chave `PONTE_TOKEN`;
   - marque "Contains secret values";
   - escopo Functions e contexto Production;
   - o valor é o token.

   Pela linha de comando da hospedagem: `netlify env:set PONTE_TOKEN <valor> --secret --context production --scope functions`, com o site ligado à pasta.
3. A função só vê a variável numa publicação nova: Deploys → Trigger deploy → Deploy site. Com o portão fechado, a função nem é publicada.
4. No `.env` da interna, fora do git, ponha:
   - `PONTE_URL=https://iaorg-mundos.netlify.app` (ou o domínio decidido);
   - `PONTE_TOKEN=<o mesmo>`;
   - se quiser outro teto, `PONTE_ENVIOS_POR_DIA` (o padrão é 3000).

   Reinicie o servidor. O registro diz `[ponte] ligada…` ou `[ponte] desligada: …`, e nunca mostra o token nem o endereço.
5. Confira com `curl -s -o /dev/null -w "%{http_code}\n" https://iaorg-mundos.netlify.app/api/vitrine/arena`. A resposta é 404 enquanto ninguém trabalha e 200 quando alguém trabalha.
6. Armazenamento: nada a configurar. A loja `ponte-arena-production`, do armazenamento de blobs da hospedagem, nasce no primeiro envio. O nome leva o contexto: só a montagem de produção liga a ponte, e uma prévia nunca escreve no que a produção lê. A leitura passa de novo pela regra de hoje o que estava guardado.
7. Antes de ligar: o alarme de gasto da seção 5 testado (AR-PLAT-018), e, se o plano tiver, o limite de taxa da hospedagem nas quatro rotas da ponte. Do nosso lado, `desde` só aceita inteiro sem zero à esquerda (fora disso, 400, sem ler a loja), e o aplauso recusado pelo limite do endereço não lê a loja; o limite por endereço vive na memória de cada instância, por isso o teto de 120 por minuto, que é da loja, segura o total.

Para trocar o token, ponha o valor novo na hospedagem, faça uma publicação nova e depois troque na interna e reinicie. No intervalo, o publicador recebe 401 e espera 5 min entre as tentativas.

## 5. Teto de gasto e alarme (AR-PLAT-018): decisão do dono

O plano da conta da hospedagem, lido em 03/12/2026 (só leitura):

- Pro, no modelo antigo (não é por créditos);
- 1 TB de tráfego por mês, 125 mil chamadas de função por mês e 25 mil minutos de montagem por mês;
- a proteção por senha de site está incluída;
- a conta acumula excedente (o preço do excedente não foi lido), e as montagens param quando o uso passa do plano.

Do nosso lado, já no código:

- o publicador tem teto de 3000 envios por dia, ou seja, até 90 mil por mês;
- o cache da borda, de 2 s, faz mil espectadores custarem quase o mesmo que um em chamadas de função (no teste, 1000 espectadores por 10 s deram 8 chamadas);
- aplauso limitado a 1 por endereço a cada 5 s e a 120 por minuto no total;
- `desde` estrito na lista de eventos (cada valor diferente seria uma entrada nova no cache da borda) e o limite do aplauso antes da loja.

O alarme recomendado é o aviso de uso por e-mail em 50% e em 80% do tráfego e das chamadas de função, em Team settings → Billing (confira o nome na tela). Para testar o alarme, é preciso cruzar um limite de verdade ou usar o teste do próprio painel: é da direção, com o dono. O teto de emergência é o botão da seção 1.

## 6. Voltar atrás uma publicação ruim

Vale quando o portão está aberto e uma publicação nova saiu errada (página quebrada, capítulo errado, texto errado). Se houver qualquer suspeita de vazamento, não volte atrás: feche o portão (seção 1).

1. **Na hora, pela hospedagem:** Deploys → a última publicação boa → "Publish deploy". Troca o que está no ar em segundos, sem montar nada. A publicação automática fica parada; confira na mesma tela.
2. **No git, para valer:** `git revert <o commit ruim>`, depois `git push <remoto ligado ao site> HEAD:feat/mundos-e-estacao-ao-vivo` e o mesmo envio para o outro remoto, para os dois ficarem no mesmo commit. A montagem roda de novo e publica o estado revertido.
3. Volte a ligar a publicação automática só depois do passo 2, e confira o site como na seção 1 ("Conferir e registrar"), olhando agora a Arena e a data no selo da reprise.
4. Anote no diário da direção a data, a hora, o commit ruim e o motivo.

Montagem que falha nunca derruba o site: com erro, a hospedagem mantém a publicação anterior no ar. Só precisa voltar atrás o que montou sem erro e saiu errado.

## 7. Restaurar a interna

A interna tem o próprio passo a passo, com a cópia e a volta: [`INTERNA.md`](INTERNA.md). O site público não depende dela: com a interna desligada, a pública segue com a reprise (seção 4, e o teste da ponte).
