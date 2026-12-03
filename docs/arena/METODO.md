# O método de trabalho da Arena

Fixado pelo dono do produto em 01/12/2026. Vale para todo mundo que trabalha na Arena, gente ou agente; ele deixou claro que é obrigatório e não tem exceção.

O que ele pediu, nas nossas palavras:

- um acervo no feitio de **documentário**, com **um tópico para cada assunto**;
- o que se nota **na passagem de uma tela para outra** vai para o tópico certo;
- cada acréscimo é refeito **no lugar onde vai viver**, volta após volta, até a régua dizer que está **excelente**;
- o roadmap é escrito de modo a não deixar ninguém sem o material de que precisa.

E mais: a qualidade no topo da régua, sem concessão; e, na parte escrita da mesma mensagem, um roadmap sempre em dia e sem nada em aberto e uma equipe trabalhando de cada vez.

## O método em seis passos

```
1. ler o acervo  →  2. observar e anotar  →  3. inserir no contexto
        ↑                                              ↓
6. devolver ao acervo  ←  5. refazer até ser excelente  ←  4. avaliar na régua
```

### 1. Antes de mexer, leia o acervo do tópico

Abra [`ACERVO.md`](ACERVO.md) e vá ao tópico da sua tarefa. Leia o que está lá, nesta ordem: a direção, o pedido da equipe, a fase do roadmap, o contrato, as fichas de observação e o que já foi reprovado.

Você está pronto para começar quando sabe dizer, sem olhar: o que foi pedido; o que já existe; o que já foi reprovado e por quê; quais arquivos são seus; e com que régua o seu trabalho vai ser julgado.

**Não vale:** começar pelo código. Começar pela conversa de alguém. Supor o estado de um arquivo sem abrir.

### 2. Observe tela a tela e anote por tópico, com evidência e data

Antes de mudar qualquer coisa, olhe o que existe. **Tela** é um ponto de vista que dá para repetir: uma câmera, um instante, uma fonte de dados e um modo. Para o mapa, as telas são as nove câmeras do pedido (mapa inteiro, rota do meio de perto, rio e cova, nossa base, base adversária, selva, noite, modo pesado e 390×844). Para o que não é imagem, a tela é a saída que se repete: o resultado de um teste, uma medida, a partida impressa em texto, o som medido.

Para cada tela, anote numa **ficha de observação** (modelo abaixo): o que se viu, com a prova e a data. Uma ficha por tela ou por momento. Sem prova, a observação não vale.

**Não vale:** "está bom", "parece lento", "acho que vaza". Vale: a foto, o número, a linha da saída, o caminho.

### 3. Faça a inserção dentro do contexto

**Inserção** é uma mudança pequena que entra no trabalho: uma peça do mapa, uma regra, uma frase do narrador, um efeito, um som. Faça **uma de cada vez** e olhe o resultado **no lugar onde ela vai viver**: na tela inteira, com tudo o mais ligado, na mesma câmera de antes. Nunca julgue uma peça isolada. Um modelo bonito sozinho pode estar fora de escala no mapa; uma frase boa sozinha pode repetir a anterior.

Guarde o par **antes e depois**, tirado da mesma tela.

### 4. Avalie contra a régua

Cada equipe tem uma régua de 8 a 12 critérios, com o que vale 10 e o que vale 7 (no arquivo da equipe, em [`equipes/`](equipes/LEIA.md)). Dê a nota de cada critério que a sua inserção toca, com a prova. A régua existe para a nota não ser de gosto.

Seja o crítico mais duro do seu próprio trabalho. Se você não sabe dizer por que é 10, não é 10.

### 5. Refaça até ser excelente

Abaixo de 9,5, escreva **as três correções que mais sobem a nota**, em ordem de ganho, e refaça. Volte ao passo 3. Uma rodada é uma volta completa: inserir, olhar todas as telas, avaliar. As equipes de imagem fazem pelo menos cinco rodadas; as de regra, pelo menos quatro; as de infraestrutura, pelo menos três.

O que **não** se refaz: o que já é excelente. Polir o que está pronto é desperdício.

Quando a equipe acha que chegou, entrega. Aí quem julga é o júri, que não construiu (o protocolo está em [`equipes/LEIA.md`](equipes/LEIA.md), seções 7 e 8).

### 6. Devolva a observação ao acervo

Antes de encerrar, deixe no acervo o que você aprendeu:

- as fichas de observação, em `docs/arena/observacoes/<tópico>/`;
- as provas da última rodada, nos caminhos que a resposta final cita;
- na resposta final: o que ficou pronto, o que **não** ficou, e os pedidos a outras equipes.

A direção de jogo transforma o "o que subir" das fichas em correções ou em itens novos do roadmap, grava o voto e marca o estado. Assim a próxima pessoa começa do ponto em que você parou, sem a sua conversa.

## A ficha de observação

Uma ficha é um arquivo curto. O modelo está em [`observacoes/_modelo.md`](observacoes/_modelo.md) e tem seis campos:

| Campo | O que escrever |
|---|---|
| **Tópico** | um dos tópicos do acervo: mapa, unidades, partida, dados, história, interface, som, desempenho, privacidade, interna, pública, custos, testes, biblioteca, multiempresa |
| **Tela ou momento** | o ponto de vista que dá para repetir: câmera, instante, fonte e modo; ou o comando que gera a saída |
| **O que se viu** | fatos, em frases curtas. O que está certo e o que está errado. Sem adjetivo solto |
| **Prova** | o caminho da foto, a medida com a unidade, a linha da saída do teste, o hash do commit. Com a data e a hora |
| **Nota na régua** | o critério da régua e a nota de 0 a 10, com o motivo. Se a tela toca mais de um critério, uma linha para cada |
| **O que subir** | até três correções, em ordem de ganho; para cada uma, qual item do roadmap ela toca (ou "item novo") |

### Onde as fichas ficam

Em `docs/arena/observacoes/<tópico>/`, com o nome `AAAA-MM-DD-<equipe>-<tela>.md`. Exemplo: `docs/arena/observacoes/mapa/2026-12-02-mapa-rota-do-meio.md`.

- Cada ficha é um arquivo novo. Ninguém edita a ficha de outra equipe.
- As fotos grandes não entram no repositório: ficam em `/hd/home/obra/iaorg-apoio/fotos/<equipe>/r<rodada>/`, e a ficha cita o caminho.
- Ficha boa é curta e tem prova. Vinte linhas bastam.
- As regras da pasta estão em [`observacoes/LEIA.md`](observacoes/LEIA.md).

## O que o método proíbe

- Escrever estado, número, caminho ou data sem conferir. O que não dá para conferir fica "a confirmar".
- Escrever hora sem conferir com `date`.
- Dizer "feito" sem prova. Depois de 01/12/2026, "feito" no roadmap é voto aprovado, ou commit com teste.
- Julgar peça isolada, fora da tela onde ela vive.
- Publicar para cumprir prazo. Nada vai a público antes de o dono ver.
- Pôr senha, chave, token, dado pessoal ou texto estratégico em ficha, voto ou documento.
- Comparar pessoas.
- Copiar nome, herói, item, criatura, mapa, frase, melodia ou termo de marca de jogo existente.

## Em uma linha

Leia o que existe, olhe com prova, mude uma coisa por vez no lugar onde ela vive, meça contra a régua, refaça até ser excelente e deixe escrito o que aprendeu.
