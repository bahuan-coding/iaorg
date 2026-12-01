# Fase 09 · A interação de quem assiste e de quem trabalha (`AR-INTR`)

[← Roadmap](../ROADMAP.md) · Constroem: [`interface`](../equipes/interface.md) (a tela), [`dados`](../equipes/dados.md) (o servidor) e [`unidades`](../equipes/unidades.md) (a cena) · Acervo: [tópico "interface"](../ACERVO.md#interface)

## Objetivo

Dar o que fazer, além de olhar. Quem assiste segue um herói, revê um momento, marca um ponto, aplaude e troca de câmera. Quem trabalha faz o herói gesticular, chama o time para o Guardião e comemora a queda de uma torre. Nenhuma interação de quem assiste muda a partida, e nenhuma interação atrapalha quem trabalha.

## O que o dono vê quando a fase fecha

Assistindo, ele aplaude e vê os fogos; marca um ponto no mapa; manda o endereço de um momento a alguém, e a pessoa abre exatamente naquele instante. Trabalhando, digita um comando e o herói dele comemora na tela de todo mundo.

## Estado em 01/12/2026

- Pela metade, não gravado: a rota do aplauso e a validação do gesto no servidor (`server/vitrine.js`, `server/station.js`). A skill da estação ainda não tem o gesto.
- Já existe, gravado: a pessoa liga, pausa e escolhe aparecer ou não na vitrine (`GET` e `PUT /api/estacao`, em "Minha mesa").
- Na Arena, nada disso existe ainda.

## Épicos e itens

### Épico A · Quem assiste

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-INTR-001 | Seguir um herói pelo endereço: `?seguir=` com o código opaco abre a página já seguindo. | AR-HUD-005 | interface | interface | recarregar a página mantém o herói seguido | teste de recarregar | P | a fazer |
| AR-INTR-002 | Aplaudir: um botão manda um aplauso anônimo, sem corpo, um a cada 5 s por endereço de rede; fogos na cena e total visível. | AR-DADO-004, AR-UNID-028 | interface + dados | privacidade | o servidor responde 204 ou 429; nada sobre quem aplaudiu é guardado | teste da rota e foto dos fogos | M | a fazer |
| AR-INTR-003 | Marcar um ponto no mapa. Na pública a marca é só de quem marcou; na interna, o time inteiro vê. | AR-UNID-030, AR-HUD-007 | interface + dados | privacidade | na pública nenhuma marca sai do navegador de quem marcou | teste de rede e par de fotos | M | a fazer |
| AR-INTR-004 | Compartilhar um momento: o endereço leva o instante (`?t=`) e a câmera. | AR-HUD-010 | interface | interface | abrir o endereço em outro aparelho mostra o mesmo quadro | par de fotos de dois aparelhos | P | a fazer |
| AR-INTR-005 | A torcida visível: quantos estão assistindo agora, em faixas (poucos, dezenas, centenas), sem identificar ninguém. | AR-DADO-025 | interface + dados | privacidade | nenhum número exato e nenhum identificador de espectador sai | teste em `scripts/test-arena-servidor.mjs` | P | a fazer |
| AR-INTR-006 | Reações fixas, sem texto: além do aplauso, mais duas reações de lista, com o mesmo limite. | AR-INTR-002 | interface + dados | interface | só as reações da lista são aceitas; o resto é recusado com 400 | teste em `scripts/test-arena-servidor.mjs` | P | a fazer |
| AR-INTR-007 | Tocar em objetos do mapa (o sino da base, um lampião): efeito curto e só local. | AR-MAPA-029 | interface | interface | o toque não gera nenhuma chamada de rede nem lance | teste de rede | P | a fazer |
| AR-INTR-008 | Sem conversa pública e sem texto livre de espectador: decisão escrita, com o motivo (moderação e privacidade). | — | direção | privacidade | a decisão está em `docs/arena/PRIVACIDADE.md` e nenhum campo de texto existe na tela pública | a decisão está no diário da fase 09 e entra em `docs/arena/PRIVACIDADE.md` com `AR-PRIV-001` | P | a fazer |

### Épico B · Quem trabalha

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-INTR-009 | Gestos do herói pelo comando da estação: comemorar, acenar, pensar e forjar. | AR-JEIT-016 | dados + unidades | dados | o gesto aparece para todos em até 2 s e não altera o balão de atividade | teste e foto | P | a fazer |
| AR-INTR-010 | Chamar o time para o Guardião: um comando acende um sinal sobre a cova e, na interna, avisa quem está com a estação ligada. | AR-PART-016, AR-UNID-026 | dados + unidades | partida | só funciona com o Guardião presente; um chamado por pessoa a cada 10 minutos | teste em `scripts/test-arena-servidor.mjs` | M | a fazer |
| AR-INTR-011 | Comemorar a queda de uma torre: o time recebe o momento, na interna, de forma discreta, e pode responder com um gesto. | AR-UNID-023, AR-INTR-009 | dados + interface | interface | o aviso não abre janela, não toca som e não tira o foco do teclado | teste automatizado do foco | P | a fazer |
| AR-INTR-012 | "Minha estação" ligada à Arena: ligar, pausar, escolher o nível e escolher aparecer ou não, vendo o próprio herói. | AR-INTE-013 | interna | privacidade | pausar tira o herói do mapa na hora; "não aparecer na vitrine" some com ele da pública | teste e par de fotos | M | a fazer |
| AR-INTR-013 | "Minhas partidas": a pessoa vê a própria história, e só ela. | AR-JEIT-013, AR-CAMP-002 | interface | privacidade | outra pessoa não consegue abrir a página de alguém | teste de acesso | M | a fazer |
| AR-INTR-014 | Rotina: regra permanente, que não vira "feito". Nunca pedir atenção: nenhuma interação interrompe, bloqueia ou notifica quem trabalha sem a pessoa ter pedido. | — | direção | dados | nenhum hook escreve na saída nem atrasa a sessão; nenhuma notificação parte da Arena por padrão | leitura do código e teste do hook | P | a fazer |

### Épico C · A segurança das interações

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-INTR-015 | Limites por endereço de rede e por empresa em toda rota de interação. | AR-INTR-002, AR-INTR-003 | dados | privacidade | dez mil aplausos por minuto vindos de cem endereços batem no teto por empresa | teste de abuso | M | a fazer |
| AR-INTR-016 | Nenhuma interação de espectador muda a partida: só efeitos. | AR-INTR-002, AR-PART-003 | partida | partida | a mesma gravação, com e sem torcida, dá o mesmo estado de partida | teste de determinismo | P | a fazer |
| AR-INTR-017 | Proteção contra automação sem serviço de terceiros: limite, resposta barata e cache. | AR-INTR-015 | dados | plataforma | um ataque de um minuto não aumenta o custo nem derruba a página | medida antes e depois | P | a fazer |

### Épico D · O telão e a presença física

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-INTR-018 | No telão, um código QR para abrir no celular e aplaudir. O código é gerado na página, sem serviço de fora. | AR-HUD-013, AR-INTR-002 | interface | interface | o código abre a página certa e nenhuma chamada sai para terceiros | teste de rede e leitura do código com um celular **(prova humana)** | P | a fazer |
| AR-INTR-019 | Controle do telão pelo celular do dono, na interna: trocar de câmera e pausar num momento. | AR-HUD-013, AR-INTE-013 | interface + dados | privacidade | só quem tem sessão de dono ou administrador controla | teste de acesso | M | a fazer |

## Riscos

- Interação pública virar canal de abuso (desenhar com marcas, inundar de aplausos). Por isso a marca pública é só local e tudo tem limite.
- A interação mudar a partida e quebrar a verdade ("tudo o que se move aconteceu no trabalho"). O teste de determinismo com torcida protege.
- Interromper quem trabalha. O jogo nunca pede atenção.
- Guardar dado de espectador sem precisar.

## O que NÃO fazer

- Não abrir conversa pública nem aceitar texto livre de espectador.
- Não deixar espectador mover unidade, dar dano ou criar lance.
- Não identificar nem contar espectador um a um.
- Não mandar notificação a quem trabalha por padrão.
- Não usar serviço de terceiros para QR, captcha ou contagem.

## Diário da fase

- 01/12/2026: fase escrita no roadmap.
