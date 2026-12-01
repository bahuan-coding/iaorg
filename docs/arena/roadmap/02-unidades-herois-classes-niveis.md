# Fase 02 · As unidades, os heróis, as classes e os níveis (`AR-UNID`)

[← Roadmap](../ROADMAP.md) · Constrói: [`unidades`](../equipes/unidades.md) · Júri e régua: no mesmo arquivo · Acervo: [tópico "unidades"](../ACERVO.md#unidades)

## Objetivo

Dar corpo a tudo o que se move: os heróis (pessoas e agentes), as ondas de tropas, as tropas adversárias, as habilidades, as torres que atiram e caem, o Guardião do rio e o mensageiro. O elenco só encena lances da partida. Não inventa nenhum movimento.

## O que o dono vê quando a fase fecha

Com a fonte simulada, vê heróis de classes diferentes andando pelas rotas, ondas saindo dos quartéis, o encontro no meio da rota, uma habilidade pequena e uma suprema, uma torre caindo e o Guardião na cova. De longe ele diz o que está acontecendo; de perto, nada flutua nem atravessa.

## Estado em 01/12/2026

- Nada desta fase foi construído. A equipe do mapa está fazendo uma vida simulada simples (`AR-MAPA-022` e `AR-MAPA-023`), que serve para julgar o mapa e depois sai.
- Já existe no repositório: seis aventureiros e quatro esqueletos em `public/assets/kaykit/characters/`, quatro arquivos de animação em `public/assets/kaykit/animations/` e o carregador em `public/avatars.js`. A tabela classe → personagem está em `public/arquetipos.js`.

## Épicos e itens

### Épico A · Os heróis

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-UNID-001 | Um herói por pessoa e por agente, com o personagem da classe (tabela de `public/arquetipos.js`). | AR-MAPA-030, AR-PART-007 | unidades | unidades | as sete classes e o aprendiz se distinguem de perto pelo personagem e de longe pelo anel de cor | fotos de perto e de longe com os oito | M | a fazer |
| AR-UNID-002 | Pessoa e agente de IA se distinguem sem texto, por uma marca no anel do herói. | AR-UNID-001 | unidades | unidades | uma pessoa de fora aponta quem é agente em 4 de 5 fotos | ficha de observação com as respostas | P | a fazer |
| AR-UNID-003 | Movimento: andar pelas rotas e trilhas seguindo o terreno, virar suave, parar sem deslizar. | AR-UNID-001, AR-MAPA-011 | unidades | unidades | sequência de seis fotos: pés no chão, nenhum herói atravessa árvore, torre ou água funda | seis fotos em sequência | M | a fazer |
| AR-UNID-004 | Animações do herói só com os clipes que já estão no repositório: parado, andando, correndo, golpe, conjurar, comemorar, descansar. | AR-UNID-001 | unidades | unidades | cada estado tem um clipe certo; nenhuma pose em T; troca de clipe sem tranco | sete fotos, uma por estado | M | a fazer |
| AR-UNID-005 | Barra sobre o herói: nome ou classe (conforme a fonte), nível e cor do time. | AR-UNID-001 | unidades | interface | legível na vista padrão; nunca tapa o rosto; duas barras vizinhas não se sobrepõem | foto com dez heróis juntos | P | a fazer |
| AR-UNID-006 | Nível visível no corpo: equipamento por faixa de nível, com peças do catálogo de `public/avatars.js`. | AR-UNID-001, AR-PART-037 | unidades | unidades | três faixas de nível reconhecíveis lado a lado, sem ler a barra | foto com três heróis da mesma classe | M | a fazer |
| AR-UNID-007 | A classe muda quando o que a pessoa mais faz muda: troca de personagem com uma cena curta. | AR-UNID-001 | unidades | partida | a troca só acontece quando a regra de classe muda; dura até 2 s | par de fotos antes e depois | P | a fazer |
| AR-UNID-008 | Entrar e sair: o herói chega pela fonte quando a estação liga, descansa na fonte quando fica ocioso e some quando desliga. | AR-UNID-003, AR-PART-026 | unidades | unidades | os três lances têm três cenas diferentes, reconhecíveis | três fotos | P | a fazer |
| AR-UNID-009 | O lugar do herói diz o que ele faz: na rota do projeto, na selva quando procura, na base quando está parado. | AR-UNID-003, AR-PART-025 | unidades | partida | para cada modo de `heroi_trabalha` o herói está no lugar que a regra manda | cinco fotos com o lance impresso | M | a fazer |

### Épico B · As tropas

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-UNID-010 | Sete tipos de tropa nossa, um por tipo de commit, distinguíveis por cor e por silhueta. | AR-MAPA-030, AR-PART-009 | unidades | unidades | em foto em tons de cinza ainda se distinguem pelo menos cinco dos sete tipos | foto das sete lado a lado, colorida e em cinza | M | a fazer |
| AR-UNID-011 | Tamanho da onda: commit pequeno, médio e grande formam 3, 5 e 7 tropas, em formação. | AR-UNID-010 | unidades | partida | a contagem de tropas bate com o tamanho do lance | três fotos com o lance impresso | P | a fazer |
| AR-UNID-012 | Tropas adversárias com os quatro esqueletos, um tipo por motivo (teste que falha, tarefa travada, CI vermelho, incidente). | AR-MAPA-030, AR-PART-010 | unidades | unidades | os quatro motivos se distinguem na foto de perto | foto dos quatro tipos | M | a fazer |
| AR-UNID-013 | Marcha pela rota: velocidade constante, formação que contorna a curva, espera na travessia. | AR-UNID-011, AR-MAPA-007 | unidades | unidades | uma onda percorre a rota inteira sem sair dela nem se embolar | sequência de oito fotos de uma rota | M | a fazer |
| AR-UNID-014 | Encontro: as duas ondas param, trocam golpes e o abate tem resposta clara, sem sangue. | AR-UNID-012, AR-UNID-013, AR-PART-011, AR-PART-046 | unidades | unidades | quem assiste diz, em 4 de 5 casos, que fato decidiu o encontro (a falha fechou ou segue aberta) | cinco sequências curtas e a ficha | M | a fazer |
| AR-UNID-015 | Muitas tropas baratas: até 200 na tela, no modo leve, dentro do orçamento. | AR-UNID-013 | unidades | desempenho | 200 tropas e 10 heróis dentro do orçamento do mapa (`AR-MAPA-025`: 600 chamadas de desenho e 600 mil triângulos); o teto da partida cheia sai depois, desta medida, em `AR-DESE-005` | saída da medida | G | a fazer |
| AR-UNID-016 | Máquina de cerco que acompanha a onda quando há Pull Request aberto. | AR-UNID-013, AR-PART-022 | unidades | unidades | as fases do cerco (espera, dispara, some) se distinguem | três fotos | P | a fazer |

### Épico C · As habilidades

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-UNID-017 | Habilidade: efeito no herói e à frente dele. O tamanho segue a escala, o brilho segue a energia, a família segue a intenção. | AR-UNID-001, AR-PART-012 | unidades | unidades | as nove famílias se distinguem; pequena, média e épica se distinguem | 27 fotos em grade (família × escala) | G | a fazer |
| AR-UNID-018 | Suprema: a habilidade do pedido épico, de 2 a 4 s, vista do mapa inteiro. | AR-UNID-017 | unidades | unidades | visível na foto "mapa inteiro"; sem clarão branco; opacidade até 0,7 | fotos de longe e de perto | M | a fazer |
| AR-UNID-019 | Invocações: um ajudante por subagente, até 12, que sai do herói, trabalha perto e some quando termina. | AR-UNID-001, AR-PART-013 | unidades | unidades | com 1, 3 e 12 a cena continua legível e o herói continua visível | três fotos | M | a fazer |
| AR-UNID-020 | Sequência: aura no herói enquanto a sequência dura. | AR-UNID-001, AR-PART-019 | unidades | unidades | a aura começa e termina com os lances da sequência | par de fotos | P | a fazer |
| AR-UNID-021 | Nenhum efeito tapa herói ou barra por mais de 1 s; nenhum brilho empilhado estoura em branco. | AR-UNID-017, AR-UNID-018 | unidades | unidades | dez fotos sorteadas no pico dos efeitos: herói e barra sempre legíveis | dez fotos | P | a fazer |

### Épico D · As construções vivas

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-UNID-022 | A torre atira nas tropas adversárias ao alcance, com projétil legível. | AR-MAPA-031, AR-PART-011 | unidades | unidades | o projétil sai da torre certa e acerta a tropa certa | sequência de três fotos | P | a fazer |
| AR-UNID-023 | A torre adversária leva dano e cai: poeira, pedaços e ruína, usando os estados do motor. | AR-MAPA-031, AR-PART-014 | unidades | unidades | de longe se vê qual torre caiu e em qual rota | sequência de quatro fotos | M | a fazer |
| AR-UNID-024 | A queda do Núcleo adversário: a cena da vitória, de 5 a 8 s. | AR-UNID-023, AR-PART-015 | unidades | reprise | a cena inteira se lê sem interface; termina num quadro que serve de foto | gravação da cena | M | a fazer |
| AR-UNID-025 | O quartel solta a onda: o portão abre e o estandarte sobe. | AR-UNID-011 | unidades | unidades | o lance `onda_sai` começa sempre no quartel da rota certa | foto com o lance impresso | P | a fazer |

### Épico E · Os eventos raros

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-UNID-026 | O Guardião do rio: criatura original, feita de peças por código, que surge na cova e é vencida quando o trabalho resolve. Sem horror. | AR-MAPA-030, AR-PART-016 | unidades | unidades | não lembra criatura de nenhum jogo; lê de longe; a luta junta os heróis presentes | fotos de longe e de perto e parecer de originalidade | G | a fazer |
| AR-UNID-027 | O mensageiro chega à nossa base na publicação em produção; fogos sobre a base. | AR-MAPA-030, AR-PART-017 | unidades | unidades | chegada e fogos em até 6 s; publicação que falha tem cena diferente | duas sequências | M | a fazer |
| AR-UNID-028 | Fogos e comemoração para a queda de torre e para os aplausos da torcida. | AR-UNID-023 | unidades | unidades | os fogos da torcida e os da torre se distinguem | par de fotos | P | a fazer |
| AR-UNID-029 | Gestos do herói: comemorar, acenar, pensar e forjar. | AR-UNID-004 | unidades | unidades | os quatro gestos têm clipes diferentes | quatro fotos | P | a fazer |
| AR-UNID-030 | A marca no mapa: um sinal curto no chão, no ponto que alguém marcou. | AR-MAPA-030 | unidades | interface | o sinal dura até 3 s e aparece no minimapa | foto do sinal e do minimapa | P | a fazer |

### Épico F · Leitura e prova

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-UNID-031 | Catálogo do elenco (`docs/arena/ELENCO.md`): cada unidade, o que significa, foto de perto e de longe. | AR-UNID-010, AR-UNID-012, AR-UNID-017 | unidades | acervo | toda unidade que aparece na tela está no catálogo | leitura do catálogo contra a lista de lances | P | a fazer |
| AR-UNID-032 | Teste de leitura: dez fotos de momentos; uma pessoa de fora diz o que está acontecendo. | AR-UNID-014, AR-UNID-018, AR-UNID-023 | unidades | unidades | pelo menos oito respostas certas em dez | ficha de observação com as dez respostas | P | a fazer |
| AR-UNID-033 | Movimento reduzido: sem tremor de câmera e com efeitos curtos quando o aparelho pede. | AR-UNID-018 | unidades | acesso | com `prefers-reduced-motion`, nenhum efeito dura mais de 1 s nem pisca | par de fotos e leitura do código | P | a fazer |
| AR-UNID-034 | Modo pesado do elenco: sombra nas unidades, partículas em dobro e rastros. | AR-UNID-015 | unidades | desempenho | a diferença se vê lado a lado e o leve não ficou mais lento | par de fotos e medida | P | a fazer |

## Riscos

- Ruído: muitas unidades e efeitos ao mesmo tempo deixam a partida ilegível. O teste de leitura (`AR-UNID-032`) decide.
- O Guardião parecer a criatura de um jogo conhecido. O parecer de originalidade é obrigatório.
- Animação por unidade ser cara demais para 200 tropas. A técnica barata vem antes do acabamento.
- Classe distinguível só pela cor. A foto em tons de cinza decide.

## O que NÃO fazer

- Não criar combate que não veio de um lance. Unidade parada é melhor que unidade inventando luta.
- Não matar herói nem mostrar placar por pessoa.
- Não usar modelo, nome ou silhueta de personagem de jogo existente.
- Não acrescentar arquivo de arte novo sem autorização do dono.
- Não editar os arquivos do mapa: pedir a mudança à equipe dona.

## Diário da fase

- 01/12/2026: fase escrita no roadmap.
