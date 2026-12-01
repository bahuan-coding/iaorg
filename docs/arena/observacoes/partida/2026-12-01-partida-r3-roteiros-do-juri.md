# Ficha: os roteiros de quebra do júri, antes e depois (partida, rodada 3)

- **Quem observou:** a equipe da partida (um agente, Opus), nos três papéis. Não é olho de fora.
- **O que se rodou:** cópias dos roteiros do júri (`/hd/home/obra/iaorg-apoio/partida/juri2/quebra1.mjs`, `quebra2.mjs`, `quebra3.mjs`, `densidade.mjs`) em `/hd/home/obra/iaorg-apoio/partida/r3/`, com uma única mudança: a variável `V` escolhe a versão das regras (e, na 3, a fonte simulada informa o marco, como o servidor). `rodar.sh <pasta> [V]` roda tudo.
- **Antes:** `r3/antes/` (o código do commit `c1a60c5`, igual ao que o júri julgou). **Depois:** `r3/depois-v2/` (a padrão) e `r3/depois-v3/`.

| Caso do júri | Antes | Depois, versão 2 (padrão) | Depois, versão 3 |
|---|---|---|---|
| `quem` = `__proto__`, `constructor`… | cinco propriedades novas em `Object.prototype` | recusado ("quem inválido"), `Object.prototype` limpo | igual à 2 |
| `projeto` = `__proto__` | estado vivo e estado por JSON divergem | recusado ("projeto inválido") | igual à 2 |
| `seq` = 1e300 | a partida fica surda para sempre | recusado ("seq inválido"); o seq 2 seguinte entra | igual à 2 |
| `em` + 200 anos; `em` = 8,64e15 | relógio em 2226; 1,9 s a 3,5 s de processador e o relógio no ano 8871 | recusados em 0 ms; relógio parado | igual à 2 |
| 44 `tarefa_concluida` sem id | vitória | vitória (a 2 ficou como era) | nada cai, nenhuma vitória |
| o mesmo commit 5 vezes | 5 ondas | 5 ondas | 1 onda |
| cem eventos num minuto | de 100 a 198 lances | igual (a 2 ficou como era) | no máximo 6 do herói, mais os do último aceito (máximo medido no roteiro do júri: 6 num minuto, em todos os tipos) |
| (f) servidor diz 0 marcos | 4 torres caídas | 4 | 0 |
| (g) 3 tarefas, nenhum objetivo | vitória | vitória | nada |
| legível 3: um projeto só | 4 torres caem, 3 em rotas sem onda | igual | nenhuma (não houve onda nem marco informado) |
| PR do Beto e a onda da Ana | entrega as duas | igual | entrega só a do Beto; a da Ana fica |
| (a) lanterna 8 h depois de sair | item para quem saiu | igual | sem item, `herois: 0`, fora do placar |
| (b) desfeito no quartel | sem lance, a onda sai | igual | `onda_recua { de: quartel }`, a onda não sai |
| pausa de feriado e mana | a mana fecha a pausa | igual | a pausa segue até o aviso |
| incidente e a Ana edita | nenhum lance diz que ela foi à cova | igual | `heroi_trabalha { modo: guardiao, cova: nos }` |
| relógio às 17:52 | "amanhece no mapa" | igual | "é dia no mapa" (`inicio: true`) |
| (c) terceiro incidente | sem lance | **sem mudança** | **sem mudança** |
| legível 1: `onda_cruza` presa | lance no push | **sem mudança** | **sem mudança** |
| compasso do cerco (317 ms) | 1 lance em 105 muda de hora | **sem mudança** | não apareceu na partida curta da 3 (acaso do roteiro, não conserto) |

O que se viu de novo: na versão 3, a empresa de um projeto só derruba as três torres da rota com trabalho e as duas do Núcleo, e as outras seis ficam de pé até o fim (mês dos grandes: 5 torres e o Núcleo). Isso é a decisão "uma frente só" que o voto deixou para o dono: está como opção da versão 3, não como padrão.
