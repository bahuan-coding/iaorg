# Fase 14 · A versão pública (`AR-PUBL`)

[← Roadmap](../ROADMAP.md) · Constrói: [`plataforma`](../equipes/plataforma.md) · Júri e régua: no mesmo arquivo · Acervo: [tópico "pública"](../ACERVO.md#publica)

## Objetivo

Preparar o que o mundo vai ver, sem mostrar nada antes da hora. O site público continua fechado até o dono ver e aprovar. Quando abrir, o visitante vê primeiro os melhores momentos da nossa história; se houver gente trabalhando, pode ir para o ao vivo. A versão pública nunca depende da interna estar ligada.

## O que o dono vê quando a fase fecha

Um endereço de prévia, protegido, onde só ele entra: a página pública inteira, do jeito que o visitante vai ver. E uma lista de critérios, todos conferíveis, com cada um marcado. Quando todos estiverem verdes e ele quiser, ele abre o portão.

## Estado em 01/12/2026

- O portão está fechado: `mundos/portao.json` tem `aberto: false`, e a montagem publica só uma página vazia. Conferido em 01/12: o endereço público responde 200 com a página "Em obras", de 252 bytes.
- O site é o segundo site Netlify do repositório, com a pasta base `mundos/`, publicado por Git a partir do fork. Está fora dos buscadores (cabeçalho, marcação na página e `robots.txt`).
- `mundos/build.mjs`, com o portão aberto, monta a página antiga (`/mundo.html`), que foi reprovada. Ele ainda não conhece a Arena.
- A ponte não existe: `server/ponte.js` é um esqueleto de cinco linhas, a pasta `mundos/netlify/functions` não existe e `scripts/test-ponte.mjs` não existe.
- Os cabeçalhos de segurança básicos estão em `mundos/netlify.toml`. Não há política de segurança de conteúdo.
- O domínio e o nome público não foram decididos.

## Épicos e itens

### Épico A · O portão

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PUBL-001 | Mesmo aceite de `AR-BASE-008`: fecham juntos. Portão fechado na montagem: com `aberto: false`, sai uma página vazia e mais nada. | — | plataforma | plataforma | o endereço público devolve só a página "Em obras" | commit `d482349`; conferido em 01/12 (200, 252 bytes) | P | feito |
| AR-PUBL-002 | Os critérios para o dono abrir, numa lista conferível: todos os júris com 9,5 ou mais; relatório de dedução sem achado aberto; teste de vazamento verde; desempenho medido no aparelho fraco; o dono viu em privado; domínio decidido; texto de privacidade publicado; a montagem leva a Arena e não a página antiga; o fechamento de emergência foi ensaiado; o teto de gasto e o alarme foram testados. | AR-LANC-001, AR-PRIV-013, AR-PRIV-003, AR-DESE-011, AR-INTE-027, AR-PUBL-004, AR-PUBL-006, AR-PUBL-009, AR-PUBL-018, AR-PUBL-019, AR-PRIV-004, AR-PRIV-025, AR-PLAT-018, AR-PUBL-027 | plataforma | dono | cada critério aponta para a prova; nenhum é "parece bom" | a lista, com a prova de cada linha | P | a fazer |
| AR-PUBL-003 | Abrir é um commit: `aberto: true` e o motivo, feito pelo dono ou por ordem expressa dele, registrada com data e frase. | AR-PUBL-002, AR-LANC-002, AR-LANC-003 | dono | — | o commit de abertura cita a ordem do dono | o commit e o registro da ordem | P | a fazer |
| AR-PUBL-004 | Fechar em um commit, como botão de emergência, ensaiado. | AR-PUBL-001 | plataforma | privacidade | do commit de fechar à página vazia em menos de 5 minutos; o ensaio é num site de teste, nunca no endereço público | registro do ensaio com os horários | P | a fazer |
| AR-PUBL-005 | Prévia privada: um endereço protegido onde o dono vê a versão pública antes de abrir. | AR-PUBL-006 | plataforma | privacidade | sem a credencial, a prévia não entrega nada; nenhum buscador a alcança | teste de acesso sem credencial | M | a fazer |

### Épico B · O que o site publica

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PUBL-006 | A montagem passa a levar a Arena, e só o que a página usa: módulos, modelos copiados, personagens, bibliotecas, fontes e ícones. | AR-MAPA-030 | plataforma | desempenho | a lista de arquivos da montagem bate com o que a página pede; nada de `docs/`, de testes ou do aplicativo logado | lista de arquivos e relatório de rede | M | a fazer |
| AR-PUBL-007 | A entrada (`/`) abre os melhores momentos da última partida; um botão leva ao vivo quando há sinal. | AR-PUBL-006, AR-NARR-021 | plataforma | interface | sem nenhum clique, a reprise começa; sem sinal, o botão do ao vivo não aparece | gravação da entrada, com e sem sinal | M | a fazer |
| AR-PUBL-008 | As gravações públicas dos capítulos como arquivos estáticos, com nome por versão. | AR-CAMP-001, AR-CAMP-003 | plataforma | privacidade | só gravações da camada pública entram; cada uma passa no teste de vazamento | saída do teste por arquivo | M | a fazer |
| AR-PUBL-009 | O escritório e os mundos antigos saem da montagem agora. Com `aberto: true` e sem a Arena pronta, `mundos/build.mjs` falha com erro em vez de montar `/mundo.html`. | — | plataforma | plataforma | uma montagem de teste com o portão aberto termina com erro e não gera `mundo.html` nem `worlds/` | saída da montagem de teste | P | a fazer |
| AR-PUBL-010 | Páginas de texto: "o que é isto" em cinco frases, privacidade e licenças. Sem nada estratégico. Fecha na vez da `biblioteca`, depois das licenças (`AR-BIBL-010`). | AR-PRIV-025, AR-BIBL-010 | plataforma | acervo | nenhuma frase promete o que não existe nem cita número que não foi medido | leitura das três páginas | P | a fazer |
| AR-PUBL-011 | Cartão de compartilhar com uma foto real do mapa. | AR-NARR-025 | plataforma | interface | o endereço colado numa conversa mostra a foto e o título certos | foto da prévia do cartão | P | a fazer |
| AR-PUBL-012 | Fora dos buscadores enquanto o nome e o domínio não forem decididos. | — | plataforma | plataforma | cabeçalho, marcação e `robots.txt` pedem para não indexar | commit `51608b4`; `mundos/netlify.toml` e `mundos/build.mjs` | P | feito |
| AR-PUBL-027 | A montagem pública não leva simulação: o simulador do motor e a fonte `simulada` ficam de fora; `?fonte=simulada` na pública cai nos melhores momentos. | AR-PUBL-006, AR-MAPA-032 | plataforma | historia | a lista de arquivos da montagem não tem `simulador.js` nem a fonte simulada; a página montada, aberta com `?fonte=simulada`, mostra a reprise com a data | lista de arquivos e foto da página montada | P | a fazer |

### Épico C · Ao vivo para fora: a ponte

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PUBL-013 | O publicador (`server/ponte.js`, hoje um esqueleto): só age com o endereço e o token da ponte definidos; só o retrato e os eventos saneados saem; falha de rede nunca derruba nem atrasa o servidor. | AR-DADO-025 | plataforma | privacidade | com a ponte fora do ar, o servidor interno segue normal; nada além do saneado trafega | `scripts/test-ponte.mjs` | M | a fazer |
| AR-PUBL-014 | A ponte no site: recebe com token, guarda o último retrato e os últimos 200 eventos, serve com cache curto e responde 404 depois de 90 s sem sinal. | AR-PUBL-013 | plataforma | privacidade | token errado, corpo acima de 64 KB e formato errado são recusados | `scripts/test-ponte.mjs` | G | a fazer |
| AR-PUBL-015 | `scripts/test-ponte.mjs`, sem rede externa: um servidor local faz o papel da ponte, com a empresa de segredos. | AR-PUBL-013 | plataforma | testes | o teste cobre ordem dos eventos, 404 depois de 90 s, limite de aplausos e token errado | saída do teste | M | a fazer |
| AR-PUBL-016 | O transporte de consulta, que já existe em `public/vitrine-fonte.js`, ligado à fonte "vitrine" da Arena. Fecha na vez da `plataforma`, depois de `AR-PUBL-014`; não segura o voto dos dados. | AR-PUBL-014, AR-DADO-026 | dados | partida | pela ponte, a partida é igual à do transporte direto, com o atraso do intervalo | comparação dos dois estados | M | a fazer |
| AR-PUBL-017 | Sem sinal, a página cai para os melhores momentos, sem erro e sem tela preta. | AR-PUBL-014, AR-NARR-022 | plataforma | interface | desligar a interna no meio do ao vivo leva à reprise em até 2 minutos | gravação do teste | P | a fazer |

### Épico D · Domínio e endereços

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PUBL-018 | O domínio: decisão do dono, com a recomendação e as alternativas escritas no roadmap. | — | dono | — | a decisão está registrada com data | registro da decisão | P | a fazer |
| AR-PUBL-019 | Segurança da página: política de segurança de conteúdo que permite só o que a página usa, somada aos cabeçalhos que já existem. | AR-PUBL-006 | plataforma | privacidade | nenhum recurso de fora carrega; a página segue funcionando com a política ligada | relatório de rede e fumaça | M | a fazer |
| AR-PUBL-020 | Endereços que não mudam: a entrada, o ao vivo, cada capítulo, "sobre" e "privacidade". | AR-PUBL-006 | plataforma | plataforma | a lista de endereços está escrita e todos respondem | teste de ligações | P | a fazer |

### Épico E · A primeira visita

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PUBL-021 | O roteiro dos primeiros dez segundos: o mapa aparece, o narrador diz onde estamos, vem o primeiro corte. | AR-PUBL-007, AR-HUD-018 | plataforma + reprise | historia | o espectador que nunca viu diz o que é a página depois de dez segundos | ficha com a resposta | M | a fazer |
| AR-PUBL-022 | Peso e tempo da primeira visita dentro das metas de `AR-DESE-007`. | AR-DESE-007 | plataforma | desempenho | os dois números medidos na página montada | saída da medida | M | a fazer |
| AR-PUBL-023 | Funciona sem som e sem nenhum clique; o som é um clique. | AR-PUBL-007, AR-SOM-002 | plataforma | interface | com o som bloqueado pelo navegador, a página não mostra erro | fumaça com o som bloqueado pelo navegador | P | a fazer |
| AR-PUBL-024 | O celular como primeira tela: a entrada é desenhada e fotografada primeiro no celular. | AR-HUD-014 | plataforma | interface | as fotos da entrada no celular entram em toda rodada de voto | fotos 390×844 | P | a fazer |
| AR-PUBL-025 | Sem cookie e sem rastreador de terceiros. | AR-PUBL-019 | plataforma | privacidade | a página não grava cookie e não chama nenhum domínio de fora | relatório de rede | P | a fazer |
| AR-PUBL-026 | Depois de aberto e com o nome decidido: sair do "não indexar", com mapa do site. | AR-PUBL-003, AR-PUBL-018 | plataforma | dono | a mudança só acontece depois da decisão do dono | o commit e o registro da decisão | P | a fazer |

## Riscos

- Abrir antes da hora. Foi o que aconteceu em 30/11 e foi reprovado. O portão só abre com a ordem do dono.
- A montagem levar o que não devia (documento, capítulo interno, página antiga). A lista de arquivos é conferida.
- A pública depender da interna e cair junto. Sem sinal, valem os melhores momentos.
- Uma visita pesada demais custar caro se a página se espalhar. O peso é medido antes.
- Prometer no texto o que o produto não faz.

## O que NÃO fazer

- Não mudar `aberto` para `true` sem a ordem do dono.
- Não publicar de uma montagem local: só por Git.
- Não mostrar um time simulado como se fosse ao vivo.
- Não pôr rastreador, cookie ou serviço de terceiros.
- Não mexer no `netlify.toml` da raiz: ele é da página do projeto base.

## Diário da fase

- 30/11/2026, 21h48: portão fechado (`d482349`), depois de o dono reprovar a versão publicada.
- 01/12/2026: portão conferido de fora; fase escrita no roadmap.
