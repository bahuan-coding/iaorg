# Partida e sistemas: pedido da rodada 5

Para a mesma equipe de [`partida.md`](partida.md) (quatro papéis, com o roteirista, Opus). Leia antes o seu pré-voto da rodada 4 ([`../votos/partida-rodada-4.md`](../votos/partida-rodada-4.md)). **Não faça commit nem mexa em git.** Seus arquivos são os mesmos de `partida.md`. Rodada curta; ao fim dela a direção chama o júri.

## A direção decidiu (01/12/2026, 16h55): a versão 3 das regras vira a padrão

O time do elenco já roda a tela em cima da partida de demonstração, que pede a versão 3 na própria gravação. Por isso:

1. **`novaPartida` passa a usar a versão 3 por padrão.** As gravações antigas continuam tocando com a versão em que foram feitas (a 1 e a 2), byte a byte: é teste. O dia comprimido (`diaComprimido()`), que a página ainda oferece em `?fonte=dia`, continua tocando como antes; se ele não trouxer a versão gravada, passa a trazer a 2.
2. **A tabela pública** (`docs/arena/PARTIDA.md`) passa a descrever a versão 3 como a regra, e a seção do que a versão 2 deixava aberto vira histórico.
3. **O ruído do minuto:** o teto de 6 lances por minuto vale também para os lances de tempo de vários heróis que caem no mesmo minuto (junte os que são do mesmo tipo num lance só, com `n`). Meta: nenhuma das oito sementes passa de 6 num minuto, em nenhum perfil.
4. **Dois e-mails da mesma pessoa** viram um herói só quando a configuração informa os apelidos (`herois[].apelidos`); sem essa informação, nada muda.
5. **O histórico do git derruba torre:** uma etiqueta (tag) de versão no histórico vira marco informado (`objetivo`), e a última etiqueta antes do fim vira vitória se a configuração disser qual é o objetivo. Sem etiqueta, nenhuma torre cai, e o texto diz isso.

## Compatibilidade

O time do elenco está com a página aberta em cima de `public/arena/partida/` agora. A partida de demonstração (`partidaDeDemonstracao()`) tem que dar **exatamente os mesmos lances, nos mesmos instantes**, antes e depois desta rodada: é teste, com a assinatura gravada antes de você começar. Funções públicas e campos dos lances só ganham acréscimo. Nunca deixe um arquivo quebrado em disco.

## Conferência

- `node --check` em cada arquivo; `node scripts/test-partida.mjs`, `node scripts/test-rpg.mjs` e `node scripts/test-station.mjs` passam inteiros.
- Os roteiros de quebra do júri (`/hd/home/obra/iaorg-apoio/partida/juri2/`) rodados com a padrão nova: todos fechados sem pedir versão.
- Provas em `/hd/home/obra/iaorg-apoio/partida/r5/`.

## Resposta final

No formato da seção 10 de [`LEIA.md`](LEIA.md), curta. Pré-voto calibrado em `docs/arena/votos/partida-rodada-5.md`, partindo das notas do júri.
