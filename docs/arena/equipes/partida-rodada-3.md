# Partida e sistemas: pedido da rodada 3

Para a mesma equipe de [`partida.md`](partida.md) (quatro papéis, com o roteirista, Opus). **Não faça commit nem mexa em git.** Seus arquivos são os mesmos de `partida.md`.

## O que aconteceu

O júri votou a rodada 2 e **reprovou: mediana 6,75, menor voto 6,5** ([`../votos/partida-juri-rodada-2.md`](../votos/partida-juri-rodada-2.md)). O pré-voto da equipe era 9,0: mais de dois pontos acima do olho de fora. Os testes passam e o determinismo se sustenta; o que derrubou a nota foi o que os testes não cobriam.

**Leia o voto do júri inteiro antes de tudo e rode os roteiros de quebra dele** (`/hd/home/obra/iaorg-apoio/partida/juri2/`). Nesta rodada o pedido é o voto do júri: nada além dele.

## Os itens, na ordem do júri

1. **Fechar a porta do envelope (critério 9).** Hoje um envelope forjado estraga o processo: `quem` igual a `__proto__` escreve em `Object.prototype`; um `seq` de 1e300 deixa a partida surda para sempre; um `em` 200 anos à frente leva o relógio junto. Valide `quem`, `projeto`, `seq`, `em` e `id` antes de mudar qualquer estado (tipo, tamanho, faixa, salto máximo), guarde heróis e projetos em `Map` ou em objeto sem protótipo, e ponha teto de lances por minuto em todos os tipos de evento. Cada ataque do júri vira um teste com o nome do ataque.
2. **Marco e vitória são fato informado, não conta de tarefas (critérios 10, 5, 1 e 2).** Hoje uma `tarefa_concluida` sem `id`, repetida 44 vezes, vence a partida, e três tarefas derrubam o Núcleo sem nenhum evento `objetivo`. A torre só cai com marco informado pelo evento `objetivo`; o Núcleo só cai com `objetivo { fim }`; tarefa repetida ou sem `id` não conta duas vezes; a torre que cai é de uma rota onde houve trabalho.
3. **A densidade sem o eco (critério 6).** `trabalho_longo` hoje é um `heroi_trabalha` com outro nome. Ou ele carrega informação própria que quem assiste percebe (quanto tempo, em quê), ou sai; e a faixa de 25% é medida sem contar eco. Se a faixa não fecha com honestidade no perfil de commits grandes, escreva o número verdadeiro e proponha a faixa certa: o júri prefere deserto assumido a lance inventado.
4. **O dado real bate com o `git log` (critério 10).** Pull Request mesclado por squash vira entrega; a classificação pelo assunto do commit acerta os três que o júri achou errados; de 37% a 51% dos `torre_dano` hoje não mudam a vida da torre: lance sem efeito não sai.
5. **Os testes que faltam.** Os 3 defeitos plantados pelo júri que escaparam passam a ser pegos.
6. **Todo outro defeito que o voto aponta com prova**, na ordem em que aparece.

## Compatibilidade: outro time está usando a partida agora

O time do elenco está ligando `public/arena/partida/` à tela e montando um vídeo em cima da versão 2 das regras. Por isso:

- As funções públicas e os campos dos lances **não mudam de nome nem somem**: só acréscimo.
- Tudo o que muda **quando** um lance acontece (itens 2, 3 e 4) entra como `VERSOES[3]`. **A versão padrão de `novaPartida` continua a 2** até a direção virar; a 3 se pede por configuração. A validação do envelope (item 1) vale para todas as versões, porque não muda o que acontece com evento válido.
- `scripts/simular-partida.mjs` ganha a opção de escolher a versão; as provas desta rodada são tiradas com a 3.

## Conferência

- `node --check` em cada arquivo; `node scripts/test-partida.mjs` (em segundo plano, demora mais de dois minutos) e `node scripts/test-rpg.mjs` passam inteiros.
- Cada roteiro de quebra do júri, rodado de novo, com a saída de antes e a de depois.
- Dez lances do histórico deste repositório conferidos com o `git log`, com a versão 3.
- A mesma gravação duas vezes, mesmo estado, nas versões 2 e 3.
- Provas em `/hd/home/obra/iaorg-apoio/partida/r3/`.

## Pré-voto calibrado

O seu pré-voto parte das notas do júri, critério a critério. Um critério só sobe com a prova de que o defeito apontado foi consertado (o roteiro do júri rodado antes e depois), e sobe no máximo um ponto por rodada. Sem isso, a nota do critério é a do júri.

## Resposta final

No formato da seção 10 de [`LEIA.md`](LEIA.md), curta. Pré-voto em `docs/arena/votos/partida-rodada-3.md`, com a tabela "defeito do júri → o que mudei → prova".
