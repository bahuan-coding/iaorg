# Fase 21 · Acessibilidade e línguas (`AR-ACES`)

[← Roadmap](../ROADMAP.md) · Constrói: [`acesso`](../equipes/acesso.md) · Júri e régua: no mesmo arquivo · Acervo: [tópico "interface"](../ACERVO.md#interface)

## Objetivo

Todo mundo acompanha a partida: quem não distingue cores, quem usa leitor de tela, quem só usa o teclado, quem se incomoda com movimento, quem não ouve e quem não lê português. A crônica em texto é uma alternativa completa ao mapa. A interface e o narrador existem em português, inglês e espanhol, reescritos por quem escreve bem em cada língua.

## O que o dono vê quando a fase fecha

Liga o leitor de tela e acompanha a partida de olhos fechados. Troca para inglês e o narrador soa natural, não traduzido palavra por palavra. Vê as fotos do mapa simulando daltonismo e ainda distingue os dois lados.

## Estado em 01/12/2026

- Nada desta fase foi construído para a Arena.
- O projeto base já respeita o pedido de movimento reduzido no escritório e tem a interface só em português do Brasil.
- Alguns itens de acessibilidade já estão espalhados em outras fases como critério de aceite (`AR-MAPA-017`, `AR-UNID-010`, `AR-UNID-033`, `AR-HUD-016`, `AR-SOM-021`). Aqui eles são fechados e provados juntos.

## Épicos e itens

### Épico A · Ver e entender

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-ACES-001 | Movimento reduzido em tudo: câmera sem tremor, efeitos curtos, interface sem animação longa, quando o aparelho pede. | AR-UNID-033, AR-NARR-016 | acesso | acesso | com o pedido ligado, nenhum movimento automático de câmera dura mais de 1 s | gravação com o pedido ligado | M | a fazer |
| AR-ACES-002 | Os dois lados e os sete tipos de tropa distinguíveis sem depender de cor: forma, padrão e ícone. | AR-MAPA-017, AR-UNID-010 | acesso | acesso | nas três simulações de daltonismo, os lados e pelo menos cinco tipos se distinguem | fotos com os três filtros | M | a fazer |
| AR-ACES-003 | Contraste AA e tamanhos mínimos de texto em toda a interface. | AR-HUD-023 | acesso | acesso | zero falha na conferência automática e na leitura a olho em três telas | saída da conferência e as fotos | P | a fazer |
| AR-ACES-004 | Descrição em texto do que acontece, numa região que o leitor de tela anuncia: a crônica ao vivo. | AR-NARR-002 | acesso | acesso | o leitor de tela anuncia os lances raros e não inunda com os frequentes | gravação com o leitor de tela | M | a fazer |
| AR-ACES-005 | Modo "só crônica": a partida inteira em texto, para leitor de tela e para conexão ruim. | AR-ACES-004, AR-CAMP-018 | acesso | acesso | sem carregar o mapa, dá para saber o estado da partida e o que aconteceu | foto do modo e o peso baixado | M | a fazer |
| AR-ACES-006 | Ampliar o navegador até 200% sem quebrar a tela. | AR-HUD-014 | acesso | acesso | a 200% nada se sobrepõe nem some | fotos a 200% | P | a fazer |

### Épico B · Operar

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-ACES-007 | Tudo pelo teclado: foco visível, ordem lógica e atalhos documentados. | AR-HUD-016 | acesso | acesso | cinco tarefas feitas só com o teclado, sem prender o foco | gravação das cinco tarefas | M | a fazer |
| AR-ACES-008 | Alvos de toque com 44 px ou mais no celular. | AR-HUD-014 | acesso | acesso | nenhum controle abaixo do mínimo | medida automática dos alvos | P | a fazer |
| AR-ACES-009 | Nada pisca mais de três vezes por segundo: supremas, fogos e a queda de torre. | AR-UNID-018, AR-UNID-028 | acesso | acesso | a análise quadro a quadro dos efeitos mais fortes não acha piscada acima do limite | relatório da análise | M | a fazer |
| AR-ACES-010 | Pausar tudo, movimento e som, com uma tecla e com um botão. | AR-MAPA-034, AR-SOM-002 | acesso | acesso | uma tecla para tudo; outra retoma do mesmo ponto | gravação | P | a fazer |

### Épico C · Ouvir

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-ACES-011 | Tudo o que o som diz, a tela diz: nenhuma informação só sonora. | AR-SOM-021 | acesso | acesso | com o som desligado, uma pessoa acompanha dez lances e acerta dez | ficha com as respostas | P | a fazer |
| AR-ACES-012 | Legendas do narrador, se um dia houver narração em voz. Cancelado: depende de uma voz que não está decidida; a legenda entra como aceite de `AR-POS-011`. | AR-POS-011 | acesso | acesso | toda fala tem legenda no mesmo instante | gravação | P | cancelado |

### Épico D · Línguas

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-ACES-013 | Os textos da interface e do narrador separados do código, num dicionário por língua (`public/arena/idiomas/`), começando pelo português do Brasil. | AR-NARR-001, AR-HUD-023 | acesso | acesso | trocar de dicionário troca todos os textos, sem mexer em código | `scripts/test-idiomas.mjs` | M | a fazer |
| AR-ACES-014 | Inglês e espanhol: interface e narrador reescritos por redator de cada língua, não traduzidos palavra por palavra. | AR-ACES-013 | acesso | acesso | um leitor nativo de cada língua lê cem frases e não aponta frase estranha | ficha dos dois leitores | G | a fazer |
| AR-ACES-015 | A língua vem do navegador, pode ser trocada num seletor e fica no endereço. | AR-ACES-013 | acesso | interface | o endereço com a língua abre na língua certa em outro aparelho | teste em `scripts/test-idiomas.mjs` | P | a fazer |
| AR-ACES-016 | Datas, números e plurais certos nas três línguas. | AR-ACES-014 | acesso | acesso | "1 tropa" e "5 tropas", datas e horas saem certos nas três | teste com casos de borda | P | a fazer |
| AR-ACES-017 | Nenhum texto fixo fora do dicionário. | AR-ACES-013 | acesso | testes | a varredura não acha texto de interface escrito direto no código | saída da varredura | P | a fazer |
| AR-ACES-018 | Os nomes originais dos lugares, das tropas e das habilidades nas três línguas, sem cair em nome de jogo existente em nenhuma delas. | AR-ACES-014, AR-NARR-005, AR-DOCS-024 | acesso | historia | a lista de termos proibidos é aplicada nas três línguas | saída do guarda de originalidade | M | a fazer |

### Épico E · A prova

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-ACES-019 | Auditoria com leitor de tela de verdade, em cinco tarefas: saber quem está trabalhando, o estado da partida, o que acabou de acontecer, abrir o painel de um herói e rever um momento. | AR-ACES-004, AR-ACES-007 | acesso | acesso | as cinco tarefas terminam sem ajuda | gravação das cinco tarefas | M | a fazer |
| AR-ACES-020 | Relatório de acessibilidade publicado: o que funciona, o que funciona com ressalva e o que falta. | AR-ACES-019 | acesso | acervo | o relatório não esconde o que falta | leitura do relatório | P | a fazer |

## Riscos

- Tratar acessibilidade como etapa final e descobrir que a base não permite. Por isso os critérios já estão nas fases do mapa, das unidades, da interface e do som.
- Tradução literal do narrador, que fica sem graça nas outras línguas.
- Um nome original em português virar, traduzido, o nome de algo de um jogo existente.
- A região do leitor de tela inundar a pessoa com lances frequentes.

## O que NÃO fazer

- Não passar informação só por cor, só por som ou só por movimento.
- Não traduzir por máquina e publicar sem leitor nativo.
- Não esconder controle atrás de gesto que só existe no toque.
- Não prometer acessibilidade que não foi testada com a ferramenta de verdade.

## Diário da fase

- 01/12/2026: fase escrita no roadmap.
