# Partida e sistemas: pedido da rodada 4

Para a mesma equipe de [`partida.md`](partida.md) (quatro papéis, com o roteirista, Opus). Leia antes o seu pré-voto da rodada 3 ([`../votos/partida-rodada-3.md`](../votos/partida-rodada-3.md)) e o voto do júri ([`../votos/partida-juri-rodada-2.md`](../votos/partida-juri-rodada-2.md)). **Não faça commit nem mexa em git.** Seus arquivos são os mesmos de `partida.md`; nesta rodada a direção empresta também `public/arquetipos.js`, só a função `classificarCommit`.

A rodada 3 fechou a porta do envelope e pôs os consertos de comportamento na versão 3 das regras; pré-voto 7,5. Esta rodada é curta. Ao fim dela a direção chama o júri de novo.

## O que a direção decidiu (01/12/2026, 15h50)

- **Densidade:** fica a faixa honesta. Time: até 25% de janelas de trabalho sem lance de jogo. Herói sozinho: até 40%. Nenhum lance inventado para fechar faixa. A régua de `partida.md` passou a dizer isso.
- **Versão 3 como padrão:** ainda não. O time do elenco está com a tela ligada na versão 2. Quem vira é a direção, depois da rodada 2 do elenco. **Não mude a padrão.**
- **Contrato:** os campos novos da versão 3 entraram em `INTERFACES.md`, seção 3.

## Os itens, em ordem

1. **O perfil de demonstração, para o time do elenco (é o que o dono vai assistir).** `partidaDeDemonstracao()` em `public/arena/partida/fonte-simulada.js`, exportada também pelo `index.js`, **com as regras da versão 3 pedidas na própria configuração**: uma partida de 6 a 8 minutos de reprise, um time de cinco heróis em três projetos, com várias ondas por rota ao mesmo tempo (o choque tem pelo menos duas ondas de cada lado), torres caindo de fora para dentro nas três rotas por marcos informados, um Guardião que surge, é enfrentado por três heróis ou mais e cai, duas supremas, um mensageiro, uma reunião, e o Núcleo caindo **de dia** (antes das 17h no relógio da empresa). Tudo com fato de trabalho por trás e marcado como simulação. Determinística. **Entregue este item primeiro e avise na resposta final a hora em que ficou pronto.**
2. **Nomes para quem assiste.** `texto.js` aceita o nome de exibição e o título da classe de cada herói (`heroiTitulo`), e nunca imprime o código quando eles existem.
3. **`onda_cruza` quando a onda cruza de fato**, não no instante do push (versão 3).
4. **`classificarCommit` em `public/arquetipos.js`:** "doc" não casa com "Docker"; "versão" e "testes" no assunto não decidem o tipo de um commit grande de código. Com teste. Os testes da estação e da vitrine continuam passando (`node scripts/test-station.mjs`).
5. **O resto do voto do júri que ficou de fora:** o terceiro incidente simultâneo, o compasso do cerco, o `Date.now()` padrão em `public/rpg.js`, e os caminhos de abuso que só fecham na versão 3 (escreva na tabela pública, com clareza, o que a versão 2 ainda deixa aberto).

## Compatibilidade

Como na rodada 3: funções públicas e campos dos lances só ganham acréscimo; nunca deixe um arquivo da partida quebrado em disco (o time do elenco está com a página aberta em cima dele).

## Conferência

- `node --check` em cada arquivo; `node scripts/test-partida.mjs` e `node scripts/test-rpg.mjs` passam inteiros.
- O perfil de demonstração lido em texto do começo ao fim, como o jogador veterano: é a partida que você mostraria a quem joga o gênero há 12 mil horas?
- Os roteiros do júri rodados de novo. Provas em `/hd/home/obra/iaorg-apoio/partida/r4/`.

## Resposta final

No formato da seção 10 de [`LEIA.md`](LEIA.md), curta. Pré-voto calibrado em `docs/arena/votos/partida-rodada-4.md`, partindo das notas do júri.
