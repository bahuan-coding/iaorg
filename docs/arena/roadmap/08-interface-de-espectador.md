# Fase 08 · A interface de espectador (`AR-HUD`)

[← Roadmap](../ROADMAP.md) · Constrói: [`interface`](../equipes/interface.md) · Júri e régua: no mesmo arquivo · Acervo: [tópico "interface"](../ACERVO.md#interface)

## Objetivo

A interface de quem assiste, na língua do gênero: a barra do topo com o relógio, o minimapa, o registro de eventos, o painel do herói, a linha do tempo e a câmera de espectador. Quem joga entende sem explicação. Quem nunca jogou aprende em vinte segundos. Funciona do celular ao telão. A interação reprovada era só de leitura, com falas e rótulos: aqui há o que fazer.

## O que o dono vê quando a fase fecha

A tela que ele conhece bem do gênero: relógio e placar em cima, minimapa no canto, registro passando, e o painel de um herói quando clica nele, com habilidades, itens, nível e histórico. Arrasta a linha do tempo e revê a queda de uma torre. Abre no celular e funciona com o dedo. Liga o modo telão e a tela se dirige sozinha.

## Estado em 01/12/2026

- Nada desta fase foi construído. A equipe do mapa faz um minimapa simples (`AR-MAPA-021`), que serve para julgar o mapa.
- A interface antiga (`public/mundo.html`, `public/mundo.css`, `public/mundo.js`) tinha um diário, um seletor e etiquetas. Fica como está, sem trabalho novo.
- O projeto já tem as fontes locais (Archivo e Barlow Condensed), o sprite de ícones local e as regras de desenho em `DESIGN.md` (sem emoji).

## Épicos e itens

### Épico A · A barra do topo

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-HUD-001 | Relógio da partida, placar do time (torres de pé de cada lado, ondas, progresso do objetivo) e indicador de dia e noite. Nunca placar por pessoa. | AR-MAPA-030, AR-PART-035 | interface | interface | o veterano lê o estado da partida em 3 s, sem clicar | foto do topo em três momentos e a ficha | M | a fazer |
| AR-HUD-002 | Retratos dos heróis no topo, com classe e estado (trabalhando, descansando, fora); o nível, só na interna (decisão do dono de 05/12/2026: o nível de cada pessoa não sai da empresa). | AR-HUD-001, AR-PART-007 | interface | interface | com 3, 10 e 20 heróis a barra continua legível e não tapa a cena | três fotos | M | a fazer |
| AR-HUD-003 | A barra da mana do time. | AR-PART-018 | interface | interface | na fonte pública mostra a faixa; na interna, a fração | par de fotos | P | a fazer |

### Épico B · O painel do herói

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-HUD-004 | Painel do herói, ao clicar nele ou no retrato: classe e o que ela significa, nível, barra de experiência, as quatro habilidades, os itens e o histórico recente. | AR-HUD-002, AR-PART-031, AR-PART-037 | interface | interface | cada campo do painel aponta para um fato de trabalho; nada é decorativo | foto do painel com a legenda de cada campo | M | a fazer |
| AR-HUD-005 | Seguir um herói: a câmera acompanha até o espectador soltar. | AR-HUD-004, AR-NARR-017 | interface | interface | o herói seguido fica no centro por dois minutos de partida cheia | gravação curta | P | a fazer |
| AR-HUD-006 | Pública e interna no painel: fora, classe, habilidades e tipos de lance; dentro, também o nível, o nome e, no nível `detalhe` da estação, o repositório. O assunto do commit não sai da máquina de quem trabalha, nem para dentro da empresa (decisões do dono de 05/12/2026). | AR-HUD-004 | interface | privacidade | na fonte pública nenhum campo do painel tem texto livre | teste e par de fotos | P | a fazer |

### Épico C · O minimapa e o registro

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-HUD-007 | Minimapa final: rotas, torres de pé e caídas, heróis, ondas, Guardião e marcas. O clique leva; arrastar move a câmera. | AR-MAPA-029, AR-MAPA-007 | interface | interface | o veterano diz, só pelo minimapa, onde está a ação | cinco fotos do minimapa com a pergunta respondida | M | a fazer |
| AR-HUD-008 | Registro de eventos no canto: as últimas linhas do narrador, com ícone do tipo de lance; rolável. Enquanto o narrador não existir, mostra o nome do lance; a frase do narrador entra quando `historia/` existir. | AR-PART-001 | interface | interface | lances frequentes não empurram os raros para fora em menos de 5 s | foto numa partida cheia | P | a fazer |
| AR-HUD-009 | Os anúncios do narrador no centro do topo, sem tapar a ação. Enquanto o narrador não existir, mostra o nome do lance; a frase do narrador entra quando `historia/` existir. | AR-PART-001 | interface | interface | o anúncio nunca cobre o herói ou a torre de que fala | três fotos | P | a fazer |

### Épico D · A linha do tempo

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-HUD-010 | Barra da linha do tempo: arrastar, ver as marcas dos momentos e voltar ao vivo com um botão. | AR-NARR-010, AR-NARR-011, AR-NARR-012 | interface | interface | achar e rever a queda de uma torre leva menos de 10 s para quem nunca usou | ficha com o tempo de três pessoas | M | a fazer |
| AR-HUD-011 | Velocidades da reprise (1×, 2×, 8×) e pausa, com o teclado e com o toque. | AR-HUD-010 | interface | interface | a velocidade em uso está sempre escrita na tela | foto e leitura dos atalhos | P | a fazer |

### Épico E · Câmera, modos e tamanhos de tela

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-HUD-012 | Alternar entre câmera livre e diretor, com indicação clara de quem está no controle. | AR-NARR-015 | interface | interface | em qualquer momento o espectador sabe se a câmera é dele ou do diretor | foto dos dois estados | P | a fazer |
| AR-HUD-013 | Modo telão (`?telao=1`): sem controles, diretor ligado, letras maiores. | AR-HUD-012 | interface | interface | a foto 1920×1080 reduzida a um quarto ainda deixa ler relógio e placar | foto original e reduzida | M | a fazer |
| AR-HUD-014 | Celular em pé (390×844), com o dedo: pinça, arrastar, tocar no herói; os painéis viram gavetas. | AR-HUD-004, AR-HUD-007 | interface | interface | pelo menos 60% da tela fica livre para o mapa; todo alvo de toque tem 44 px ou mais | fotos no celular e medida dos alvos | G | a fazer |
| AR-HUD-015 | Celular deitado (844×390) e tablet (1024×768): os painéis se rearranjam. | AR-HUD-014 | interface | interface | girar o aparelho não perde o herói seguido nem o instante da reprise; nas duas telas, 60% ou mais livre para o mapa | par de fotos | P | a fazer |
| AR-HUD-016 | Tela cheia e atalhos de teclado, com uma ajuda em `?`. | AR-HUD-012 | interface | acesso | tudo o que o mouse faz, o teclado faz | lista de atalhos conferida um a um | M | a fazer |
| AR-HUD-017 | Controles de som (botão e volume), de modo (leve e pesado) e de movimento reduzido. | AR-SOM-002, AR-MAPA-024 | interface | interface | a escolha fica guardada e vale na visita seguinte | teste de recarregar a página | P | a fazer |

### Épico F · A entrada e os estados

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-HUD-018 | A primeira tela: os melhores momentos tocando, com "ao vivo agora" quando houver. | AR-NARR-021 | interface | interface | quem chega não precisa decidir nada para começar a assistir | gravação dos primeiros 10 s | M | a fazer |
| AR-HUD-019 | Estados vazios e de erro: sem partida, sem conexão, reconectando, ninguém trabalhando. | AR-DADO-027 | interface | interface | cada estado tem texto que diz o que houve e o que fazer; nenhum mostra tela preta | uma foto por estado | M | a fazer |
| AR-HUD-020 | Carregamento: a silhueta do mapa aparece primeiro e a barra de progresso é verdadeira. | AR-DESE-017 | interface | desempenho | a barra chega a 100% junto com o primeiro quadro completo | gravação do carregamento | P | a fazer |
| AR-HUD-021 | "Como ler o mapa": vinte segundos, dispensáveis, para quem nunca jogou. | AR-HUD-001 | interface | interface | quem nunca jogou responde três perguntas sobre o que vê depois dos vinte segundos | ficha com as respostas | M | a fazer |
| AR-HUD-022 | Legenda sob demanda: apontar para qualquer coisa diz o que é e de que fato veio ("onda de correção, 5 tropas: um commit médio"). | AR-HUD-004 | interface | interface | toda unidade e toda construção têm legenda; a legenda vem da tabela pública | dez fotos de legendas | M | a fazer |

### Épico G · Qualidade da interface

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-HUD-023 | Sistema visual: as fontes locais do projeto, ícones do sprite local, sem emoji, contraste AA. | — | interface | interface | nenhuma fonte ou ícone vem de fora; o contraste passa na conferência automática | `docs/arena/HUD.md` e a saída da conferência | M | a fazer |
| AR-HUD-024 | Nenhum texto de fora entra na página sem escapar; nenhum dado de evento vai direto para o HTML. | AR-HUD-004 | interface | privacidade | nomes maliciosos na fonte não executam nada nem quebram a tela | teste de injeção | P | a fazer |
| AR-HUD-025 | Com `?foto=1` a interface some; com `?foto=2` ela aparece na foto. | AR-MAPA-026 | interface | testes | as duas fotos saem do mesmo comando | par de fotos | P | a fazer |
| AR-HUD-026 | Fotos da interface nos três tamanhos (1600×900, 390×844 e 1920×1080), em seis momentos da partida. | AR-HUD-014, AR-HUD-013 | interface | interface | dezoito fotos por rodada, em pelo menos cinco rodadas | pastas de fotos e fichas | M | a fazer |
| AR-HUD-027 | Sem a pasta da interface, o mapa segue funcionando. | AR-MAPA-030 | interface | testes | apagar `public/arena/hud/` não gera erro no console | fumaça sem a pasta (`scripts/test-arena-fumaca.mjs`) | P | a fazer |

## Riscos

- Interface que tapa a cena. O mapa é o assunto; a interface vive nas bordas e se recolhe.
- Copiar a tela de um jogo existente em vez da língua do gênero. A disposição é convenção; o desenho, os ícones e os nomes são nossos.
- Celular tratado como sobra. O celular é fotografado em toda rodada.
- Placar que compara pessoas. O placar é do time.
- Painel com campos sem fato por trás.

## O que NÃO fazer

- Não fazer conversa pública nem campo de texto livre para quem assiste.
- Não mostrar ranking de heróis.
- Não usar ícone, moldura ou disposição que seja a marca de um jogo existente.
- Não usar emoji nem fonte de fora.
- Não editar os arquivos do mapa nem da partida.

## Diário da fase

- 01/12/2026: fase escrita no roadmap.
