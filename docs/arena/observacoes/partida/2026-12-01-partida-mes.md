# Ficha de observação: um mês e um ano dos três perfis (rodada 3)

- **Tópico:** partida
- **Quem observou:** equipe de partida e sistemas (engenheiro de testes como analista de dados; designer de sistemas como jogador veterano)
- **Data e hora:** 2026-12-01, 11h00 (-03)

## Tela ou momento

`node scripts/simular-partida.mjs --densidade` (a tabela que também vai para `docs/arena/PARTIDA.md`) e a janela `--cenario=mes --perfil=pequenos --dia=2 --de=09:00 --ate=11:00`.

## O que se viu

- **Ritmo de nível, antes:** o agente de IA chegava ao nível 60 em um ano (ele trabalha 24 h, sete dias). Corrigido em `public/rpg.js`: o agente tem teto diário de 400 (a pessoa, 800). Agora 44 em um ano; pessoas 37 e 34; ninguém fica mais de 22 dias sem subir.
- **Ritmo de nível, a regra herdada:** o commit valia 5 + 2·√linhas por commit, e "muitos pequenos" ganhava 65% a mais de experiência de commit que "poucos e grandes" (`scripts/test-rpg.mjs` reprovava). Agora vale a raiz das linhas do dia: dividir o mesmo trabalho não rende.
- **Ruído:** nenhum minuto com mais de 6 lances em nenhum perfil; o máximo num minuto é 6 (o time).
- **Vazio:** com alguém trabalhando, 32,6% das janelas de 10 min do perfil "poucos commits grandes" e 27,3% das do agente não têm nenhum lance de jogo (só trabalho de fundo). O perfil "muitos pequenos" fica em 8,0%; o time, 18,8%. É verdade (quem faz pouco e grande passa tempo pensando), mas o veterano vê trechos parados.
- **Cerco que cresce sem teto:** no 3º dia do mês, "o cerco começa (PR aberto), 39 onda(s) no cerco". O perfil abre PR a cada 2 dias e as ondas de dois dias esperam na torre. Verdade; ilegível na tela se o elenco desenhar todas.
- **Memória:** cinco semanas do time cabem num estado de 8,6 kB (teto escrito: 64 kB).

## Prova

- `/hd/home/obra/iaorg-apoio/partida/r1/densidade.txt`.
- `/hd/home/obra/iaorg-apoio/partida/r1/mes-pequenos-dia3-manha.txt`, linha 18 (o cerco de 39 ondas).
- `node scripts/test-rpg.mjs` (71 verificações, "ritmo: perto do 30 em um ano", "quem faz poucos commits grandes não é punido", "agente de IA o dia inteiro: preso no teto dele").

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `docs/arena/equipes/partida.md` | 6. Densidade e ritmo | 8,5 | um perfil (poucos e grandes) fica sem lance de jogo em um terço das janelas de trabalho |
| `docs/arena/equipes/partida.md` | 9. Contra abuso | 9 | tetos testados; o teto do agente nasceu desta rodada |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Dar lance de jogo ao trabalho longo sem inventar combate: por exemplo, o pedido em andamento há mais de X min vira "o herói canaliza" uma vez, com o fim do turno como fecho | AR-PART-042 |
| 2 | Teto de desenho do cerco (o elenco mostra até N ondas e a contagem) | pedido à equipe de unidades |
| 3 | Medir com um perfil real (a semana do dono, `AR-JEIT-017`) antes de mexer mais no perfil simulado | AR-PART-042 |
