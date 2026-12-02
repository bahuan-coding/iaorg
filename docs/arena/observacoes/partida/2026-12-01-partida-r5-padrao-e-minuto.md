# Ficha: a versão 3 como padrão e o ruído do minuto (partida, rodada 5)

- **Tópico:** partida
- **Quem observou:** a equipe da partida (designer de sistemas, engenheiro de regras, engenheiro de testes e roteirista), lendo as próprias medidas
- **Data e hora:** 01/12/2026, das 20h00 às 20h52 (-03, conferidas com `date`)

## Tela ou momento

Por comando, sem navegador (provas em `/hd/home/obra/iaorg-apoio/partida/r5/`, abaixo `R5/`):

- `node R5/assinaturas.mjs <pasta>`: o sha256 do estado e dos lances de 46 gravações (versões 1, 2 e 3 e a demonstração), antes (`R5/antes/`, com o código da rodada 4, às 20h02) e depois (`R5/depois/`);
- `node R5/ruido.mjs 3 --detalhe` e `node R5/ruido.mjs 4 --detalhe`: os minutos com mais de 6 lances nos 32 meses simulados (4 perfis × 8 sementes) e do que são feitos;
- os roteiros de quebra do júri da rodada 2 (`/hd/home/obra/iaorg-apoio/partida/juri2/`), rodados sem pedir versão: `R5/juri2-padrao/`.

## O que se viu

- **A padrão virou a 3 e nada antigo mudou.** As 45 gravações das versões 1, 2 e 3 dão o mesmo estado e os mesmos lances, byte a byte. A demonstração dá os mesmos 118 lances nas mesmas horas; muda só o estado dela, que agora guarda o nome de exibição de cada herói (vai ao retrato). O dia comprimido traz a versão 2 por extenso (`regras: 2` e `config.versao: 2`) e toca como antes.
- **Os roteiros do júri, sem pedir versão, saem fechados:** tarefa sem id e ids inventados não derrubam torre nem vencem; o mesmo commit vira uma onda só; cem eventos num minuto dão no máximo 6 lances; a torre não cai em rota sem onda; a pausa avisada não fecha com a mana; o PR de uma pessoa não entrega a onda de outra; a travessia sai quando a onda passa o rio; o terceiro incidente tem lance; o Guardião sem ninguém não conta no placar; a cadência não muda nenhum lance. O que segue igual por decisão: o dia comprimido (versão 2) ainda derruba duas torres em rota sem onda.
- **O ruído do minuto não sai na 3.** Os 10 minutos com mais de 6 lances nos 32 meses (pior: 8) misturam lances de evento de heróis diferentes, lances do time e lances de tempo; três deles têm sete tipos diferentes de lance, sem dois do mesmo tipo. Juntar os do mesmo tipo, sozinho, não chega à meta.
- **Por que não entrou na 3:** a demonstração, que pede a 3 na gravação, tem de 13 a 18 lances por minuto, e cada tipo que aparece nos minutos ruidosos (trabalho, item, travessia, sequência) aparece nela. Qualquer teto do time na 3 mudaria a demonstração. Entrou como versão 4 (a 3 inteira, mais o minuto do time), pedida por configuração.
- **Na 4, a meta vale:** 0 minuto com mais de 6 lances nos 32 meses (pior: 6). Os lances de jogo nunca são cortados: nos 32 meses eles nunca passam de 6 num minuto (o histograma vai até 6, dez vezes). A presença (trabalhar fora da cova, descansar), a troca de classe e a sequência que fecha esperam o fim do minuto, juntadas por tipo, e entram só no espaço que sobra.
- **O que a 4 não garante:** numa partida densa de propósito (a curta, a demonstração) ou num momento real com muitos agentes, os lances de jogo passam de 6 num minuto, e a 4 não os corta. Na partida real da equipe, a 4 deixa 1 minuto com mais de 6 (a 3 deixa 2).

## Prova

- `R5/05-assinaturas.txt`: a única linha diferente é o estado da demonstração (`60a15f63…` → `b4de0168…`); os lances dela seguem `b77df052…`.
- `R5/30-ruido-v3.txt` (10 minutos, pior 8) e `R5/30-ruido-v4.txt` (0 minuto, pior 6); `R5/31-jogo-por-minuto-v3.txt` (lances de jogo por minuto: no máximo 6).
- `R5/juri2-padrao/20-quebra.txt`, `21-cadencia.txt`, `22-cadencia-fracionada.txt` (0 diferença em todas as cadências), `40-densidade.md` (torres de rota sem onda: 0 nos meses; 2 no dia comprimido, que segue na 2).
- `R5/41-densidade-gerada.txt`: a tabela da faixa nas oito sementes, das versões 1 a 4; veredito "Versão 4: todos os perfis dentro da faixa nas oito sementes".
- `R5/02-test-partida.txt`: os testes "padrão: …", "demonstração: os mesmos lances…", "minuto do time (versão 4): …" e "meta do minuto (versão 4): …"; 49 defeitos plantados, todos pegos.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `equipes/partida.md` | 6. Densidade e ritmo | 8 | desertos dentro da faixa nas oito sementes, na padrão; o ruído do minuto só sai na 4, pedida por configuração |
| `equipes/partida.md` | 9. Contra abuso | 7,5 | os caminhos do júri fecham na padrão; a nota só sobe um ponto acima da do júri sem o júri ver |
| `equipes/partida.md` | 7. Determinismo | 9,5 | a padrão não depende mais da cadência de quem chama `avancar` |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Chamar o júri: o critério 9 só sobe com o voto dele | `AR-PART-038` |
| 2 | Virar a padrão para a 4 (uma linha, `VERSAO_REGRAS`), quando o elenco ler os lances juntados e a presença no fim do minuto | `AR-PART-043` |
| 3 | A rajada de muitos heróis no mesmo segundo (dez heróis forjados, um commit cada, dão 20 lances num instante): o teto é por herói, e a porta só limita a 200 heróis | `AR-PART-038` |
