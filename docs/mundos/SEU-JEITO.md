# Seu jeito de trabalhar vira o mundo

Até aqui, o mundo encenava **o que** a pessoa fez (leu, escreveu, testou, fez commit). Isso é igual para todo mundo. O próximo passo é encenar **como** cada pessoa trabalha: a energia dos pedidos, o tamanho da ambição, a pressa, o hábito de convocar um comitê de especialistas. É isso que deixa o mundo pessoal e faz alguém querer ficar assistindo.

A regra de ouro continua valendo: **o texto do pedido nunca sai da máquina.** O que sai é a *assinatura* do pedido, calculada na própria máquina, feita só de números, de opções fixas e de palavras de um dicionário público.

## 1. O pedido vira feitiço

Cada pedido ao Claude ganha uma assinatura, calculada pelo hook a partir do texto (`public/assinatura.js`; o hook leva uma cópia, conferida por teste):

| Campo | Valores | De onde sai |
|---|---|---|
| `energia` | 0 a 1 | proporção de letras maiúsculas, exclamações, palavras de intensidade ("máximo", "absurdo", "agora", "tudo") e tamanho do pedido |
| `escala` | `pequena`, `media`, `epica` | palavras de tamanho ("ajuste", "só" contra "enorme", "gigante", "global", "mega") e tamanho do pedido |
| `intencao` | `criar`, `consertar`, `melhorar`, `explorar`, `planejar`, `revisar`, `ensinar`, `lancar`, `conversar` | os verbos do pedido |
| `foco` | até 3 de uma lista fixa: `mundo`, `personagem`, `animacao`, `visual`, `tela`, `dados`, `teste`, `infra`, `docs`, `time`, `seguranca`, `desempenho`, `negocio`, `ia` | palavras do pedido, por dicionário |
| `runas` | até 4 palavras | só palavras que estão no dicionário público de runas (cerca de 150 palavras genéricas, como "mundo", "equipe", "forja", "épico"); qualquer outra palavra do pedido é descartada |
| `rajada` | 1 a 20 | quantos pedidos a pessoa fez nos últimos 3 minutos |

O mundo encena:
- **Círculo de runas** aos pés do personagem, com uma runa por palavra de `runas`, girando. O tamanho do círculo segue a `escala` e o brilho segue a `energia`.
- **Cor e selo da intenção:** cada intenção tem uma cor e um selo escrito que sobe ("CRIAR", "CONSERTAR"…).
- **Invocação épica** quando a energia passa de 0,8 ou a escala é `epica`: coluna de luz, onda de choque, e as runas voam até o monumento do objetivo. O pedido ambicioso alimenta o objetivo da empresa.
- **Frenesi** quando a `rajada` chega a 3: o personagem fica com uma aura acesa enquanto a rajada durar e o ambiente acelera de leve. Pedidos em sequência rápida se veem de longe.

## 2. O comitê é convocado

Quem trabalha com vários agentes ao mesmo tempo (subagentes do Claude Code) ganha a **convocação**: cada subagente vira um espírito que sai do personagem e vai até uma mesa de reunião, e fica orbitando enquanto trabalha. O evento `agente` passa a levar `paralelo` (quantos subagentes começaram no último minuto). Com 3 ou mais, a cena vira **conselho**: as quatro mesas se acendem.

## 3. Componentes de interação

| Componente | Quem usa | O que faz |
|---|---|---|
| **Crônica** | quem assiste | o diário da tela narra na língua do mundo ("Bruno, o Guardião, conjurou um feitiço épico de criação"), a partir só da classe, do tipo de evento e da assinatura |
| **Ficha do personagem** | quem assiste | clicar num personagem mostra a classe, o significado e a patente; dentro da empresa, também a divisão do trabalho por tipo de commit e as intenções mais frequentes |
| **Câmera de diretor** | telão, transmissão | segue sozinha o momento mais importante (invocação épica, commit grande, tarefa concluída) e volta para a vista geral |
| **Torcida** | quem assiste a vitrine | o botão "Aplaudir" manda um aplauso anônimo; fogos sobem sobre o monumento e, dentro do escritório, a equipe vê quantos aplausos recebeu |
| **Gestos** | quem trabalha | `/iaorg:estacao gesto comemorar` (ou `acenar`, `pensar`, `forjar`) faz o personagem fazer o gesto na hora |

## 4. O que aparece onde

| Campo | Escritório (dentro da empresa) | Vitrine pública |
|---|---|---|
| `energia`, `escala`, `intencao`, `rajada` | sim | sim |
| `foco`, `runas` | sim | **não** (podem sugerir o assunto do trabalho) |
| `paralelo` | sim | sim |
| aplausos | total recebido | total e o efeito |

No nível `presenca`, nada disso sai. No nível `atividade`, sai a assinatura sem `foco` e sem `runas`. No nível `detalhe`, sai a assinatura completa (e só dentro da empresa).

## 5. Contrato com os mundos

O motor já encena o feitiço, o conselho e a torcida em todos os mundos com o kit (`public/worlds/kit.js`). Um mundo pode fazer a sua versão implementando, no objeto devolvido por `criar()`:

- `feitico(quem, assinatura)`: substitui o feitiço padrão;
- `conselho(quem, n)`: substitui a convocação padrão;
- `aplauso(n)`: substitui os fogos padrão;
- `cronica(quem, ev)`: devolve a frase da crônica na língua do mundo, ou nada para usar a frase padrão.

O evento `pedido` continua chegando ao `evento()` do mundo, agora com `ev.assinatura`.
