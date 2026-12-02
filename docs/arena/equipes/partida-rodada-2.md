# Partida e sistemas: pedido da rodada 2

Para a mesma equipe de [`partida.md`](partida.md) (quatro papéis, com o roteirista, Opus). Leia antes: [`partida.md`](partida.md), o pré-voto da rodada 1 em [`../votos/partida-rodada-1.md`](../votos/partida-rodada-1.md) e [`../INTERFACES.md`](../INTERFACES.md), seções 2, 3 e 7, que a direção atualizou com o que você pediu. **Não faça commit nem mexa em git.** Seus arquivos são os mesmos de `partida.md`.

A rodada 1 deu 8,5: as regras rodam e os testes passam, mas dois critérios seguraram a nota. Esta rodada é curta e fechada nos três itens abaixo. Ao fim dela a direção chama o júri.

## O que a direção decidiu (01/12/2026)

- **Contrato:** os campos e os lances que você pediu estão em `INTERFACES.md`. Implemente como está lá; se algo ainda não servir, diga na resposta final.
- **Descanso (`AR-PART-026`):** com 3 minutos parado, o herói descansa onde está, na rota. Com 15, volta à fonte e sai. Pausa curta não tira o herói da rota.
- **Classe de correção:** o título de `fix` em `public/arquetipos.js` passou a ser **"Baluarte"** (o `id` continua `guardiao`, para não mexer na espinha de dados). "Guardião" fica só para o do rio. Nos seus arquivos, onde o texto mostra a classe a quem assiste, use o título, não o `id`.
- **Trabalho longo:** aprovado um lance para o pedido que segue em andamento, uma vez por pedido e no máximo um a cada 5 minutos por herói. É fato de trabalho (há um pedido aberto), não combate inventado. O nome fica descritivo até o glossário.

## Os três itens, em ordem de ganho

1. **Densidade (critério 6).** Todo perfil com menos de 25% de janelas de trabalho sem lance de jogo, em um mês simulado (hoje: 32,6% no perfil de poucos commits grandes e 27,3% no agente de IA). Sem virar ruído: o máximo de lances num minuto não sobe. Prova: a tabela de densidade refeita.
2. **A língua do gênero (critério 5).**
   - o descanso como decidido acima;
   - um lance `onda_chega` quando a onda entra no cerco, e um teto para o cerco (hoje ele junta 39 ondas): acima do teto, as ondas engrossam em vez de se multiplicar;
   - as torres que caem no mesmo marco caem uma por vez, de fora para dentro, com intervalo que se lê;
   - a partida em texto mostra o título da classe ("Baluarte"), não o `id`.
   Prova: dez minutos da partida em texto de cada perfil, lidos como o jogador veterano, com o que soa falso anotado em ficha.
3. **Cabe numa linha (critério 4).** A regra da linha 8 em duas linhas curtas, sem fórmula na frase; `docs/arena/PARTIDA.md` gerado de novo.

## Conferência

- `node --check` em cada arquivo; `node scripts/test-partida.mjs` e `node scripts/test-rpg.mjs` passam inteiros. O teste da partida demora mais de dois minutos: rode em segundo plano.
- A mesma gravação duas vezes, com o mesmo estado, byte a byte.
- Provas em `/hd/home/obra/iaorg-apoio/partida/r2/`.
- Pelo menos três rodadas de prova. Nada do que estava em 9,5 pode piorar.

## Resposta final

No formato da seção 10 de [`LEIA.md`](LEIA.md), curta. Grave o pré-voto em `docs/arena/votos/partida-rodada-2.md`. Uma ficha de observação por leitura da partida em texto.
