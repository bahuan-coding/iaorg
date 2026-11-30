# Próximas equipes: o seu jeito vira o mundo

Pedidos prontos para disparar na próxima conta, em paralelo (os arquivos de uma não se cruzam com os da outra). O desenho está em [`../mundos/SEU-JEITO.md`](../mundos/SEU-JEITO.md). Cada equipe é Opus no esforço máximo, sem gravar no git (quem coordena grava), e grava cedo uma primeira versão completa, para nada se perder se a conta acabar.

## Interface entre as duas equipes (as duas seguem exatamente isto)

- Evento `pedido`: `ev.assinatura = { energia: 0..1, escala: 'pequena'|'media'|'epica', intencao: 'criar'|'consertar'|'melhorar'|'explorar'|'planejar'|'revisar'|'ensinar'|'lancar'|'conversar', rajada: 1..20, foco?: até 3 de ['mundo','personagem','animacao','visual','tela','dados','teste','infra','docs','time','seguranca','desempenho','negocio','ia'], runas?: até 4 palavras do dicionário público }`. Na vitrine, sem `foco` e sem `runas`.
- Evento `agente`: `ev.paralelo = 1..12` (subagentes iniciados no último minuto).
- Evento `gesto`: `ev.gesto = 'comemorar'|'acenar'|'pensar'|'forjar'`.
- Aplauso: `POST /api/vitrine/:slug/aplauso` sem corpo (204 ou 429); aviso no escritório `{ type: 'aplauso', total, n }`; na vitrine (SSE) `{ tipo: 'aplauso', total, n }`; no motor, `office.aplauso(n)`.

## Equipe A: cliente (feitiço, conselho, torcida, crônica, ficha, câmera de diretor)

> Você é a equipe do cliente do IAORG Mundos: um diretor de animação, um artista técnico de Three.js e um designer de interação. Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. NÃO faça commit. Leia `docs/mundos/SEU-JEITO.md`, `docs/mundos/CONTRATO.md`, `docs/chegada/PROXIMAS-EQUIPES.md` (a interface), `public/worlds/kit.js`, `public/office.js` (métodos `setWorld`, `setStation`, `evento`, `quemDe`, `setObjetivo`, `tick`) e `public/mundo.js`.
>
> Escreva SÓ: `public/worlds/kit.js` (novos componentes `feitico`, `conselho` e `fogos`, sem mudar o que existe), `public/office.js` (o motor encena o feitiço quando `ev.tipo === 'pedido'` traz `assinatura`, o conselho quando `agente` traz `paralelo >= 2`, `office.aplauso(n)`, o frenesi com `rajada >= 3`; cada um chama antes `world.feitico`, `world.conselho` ou `world.aplauso` se o mundo tiver, e o padrão do kit se não tiver; o evento continua indo para `world.evento`), `public/mundo.js`, `public/mundo.css`, `public/mundo.html` (crônica na língua do mundo, com `world.cronica?.(quem, ev)` e frases padrão; ficha do personagem ao clicar; câmera de diretor ligável que segue o momento mais importante e volta; botão "Aplaudir" que, na vitrine, chama `POST /api/vitrine/:slug/aplauso` e trata o SSE `aplauso`, e na demonstração só encena; a demonstração passa a mandar assinaturas no estilo de quem trabalha com pedidos longos, em maiúsculas e ambiciosos, com rajadas e comitês de subagentes), e `docs/mundos/CONTRATO.md` (os ganchos novos e os campos novos dos eventos).
>
> Regras: o feitiço lê de longe (círculo de runas aos pés com uma runa por palavra, tamanho pela escala, brilho pela energia, cor e selo escrito pela intenção, invocação épica com coluna, onda e runas voando ao monumento quando energia > 0,8 ou escala épica); nenhum efeito tapa rosto ou etiqueta por mais de 1 s; sem bolas brancas estouradas (opacidade até 0,7); respeite `prefers-reduced-motion`; orçamento do contrato.
>
> Confira com `node scripts/mundo-dev.mjs` (porta 4173) e `node scripts/foto-mundo.mjs <mundo> --cena=eventos --espera=9000` em pelo menos três mundos diferentes, abrindo as fotos; acrescente à câmera (`scripts/foto-mundo.mjs`) e à demonstração (`?cena=`) uma cena `feitico` que dispara pedidos épicos e um conselho, e fotografe-a. Pronto quando as fotos mostram o feitiço, o conselho e os fogos legíveis, sem erro no console.

## Equipe B: hook e servidor (assinatura do pedido, comitê, gestos, torcida)

> Você é a equipe de hook e servidor do IAORG Mundos: um engenheiro de plugins do Claude Code, um engenheiro de servidor Node e um engenheiro de privacidade. Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. NÃO faça commit. Leia `docs/mundos/SEU-JEITO.md`, `docs/chegada/PROXIMAS-EQUIPES.md` (a interface), `docs/estacao/CONTRATO.md`, `plugins/iaorg/hooks/estacao.mjs`, `server/station.js`, `server/vitrine.js` e os testes `scripts/test-station.mjs` e `scripts/test-vitrine.mjs`.
>
> Escreva SÓ: `public/assinatura.js` (função pura `assinaturaDoPedido(texto, { rajada })` que serve no navegador e no Node, com os dicionários de intenção, foco, intensidade, escala e o dicionário público de runas, de cerca de 150 palavras genéricas em português, com e sem acento); `plugins/iaorg/hooks/estacao.mjs` (uma cópia da função, conferida por teste de paridade; `pedido` com `assinatura` conforme o nível; `rajada` contada no estado local de uso; `agente` com `paralelo`; comando `--gesto=<nome>`); `plugins/iaorg/skills/estacao/SKILL.md` (o gesto); `server/station.js` (valida `assinatura`, `paralelo` e `gesto` por lista do que pode, repassa ao escritório; limita entradas de commit no diário por pessoa para ninguém lotar o diário); `server/vitrine.js` (repassa `energia`, `escala`, `intencao`, `rajada` e `paralelo`, nunca `foco` nem `runas`; `POST /api/vitrine/:slug/aplauso` anônimo, sem corpo, 1 a cada 5 s por IP, teto por empresa, total guardado; SSE `aplauso`; aviso `aplauso` no escritório pelo hub); `public/app.js` (só o `case 'aplauso'` chamando `office.aplauso(msg.n)`, se `office.aplauso` existir); `docs/estacao/CONTRATO.md`; `scripts/test-assinatura.mjs` (novo), `scripts/test-station.mjs`, `scripts/test-vitrine.mjs`; `scripts/demo-ao-vivo.mjs` (as três pessoas mandam pedidos com assinatura, subagentes e gestos; um espectador falso aplaude).
>
> Privacidade é o que mais importa: o texto do pedido nunca sai; `runas` só com palavras do dicionário; nada de `foco` nem `runas` na vitrine nem no nível `atividade`; no nível `presenca`, nenhuma assinatura. Teste com pedidos sintéticos cheios de nomes de clientes, valores, e-mails, chaves e caminhos, conferindo que nada disso aparece no que sai. Pronto quando os testes passam, os 7 testes antigos também, `claude plugin validate plugins/iaorg` aprova, e `node scripts/demo-ao-vivo.mjs --foto=/tmp/vitrine.png` mostra a vitrine recebendo as assinaturas.

## Depois das duas equipes

1. Conferir com fotos (`--cena=feitico` em três mundos e a vitrine ao vivo), gravar e enviar.
2. Auditoria independente da assinatura do pedido (privacidade: tentar tirar texto do pedido por qualquer campo).
3. Segunda rodada de direção de arte nos sete mundos, com `docs/mundos/DIRECAO-DE-ARTE.md`, agora também julgando o feitiço e o conselho em cada mundo.
