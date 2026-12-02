# Ficha: o roteirista lê a partida (partida, rodada 5)

- **Tópico:** partida
- **Quem observou:** o roteirista da equipe da partida (papel novo desde 01/12/2026: confere se cada lance conta algo verdadeiro e legível). Não é olho de fora: é quem construiu, lendo como quem assiste.
- **Data e hora:** 01/12/2026, das 20h40 às 20h52 (-03, conferidas com `date`)

## Tela ou momento

Três textos, gerados por comando (provas em `/hd/home/obra/iaorg-apoio/partida/r5/`, abaixo `R5/`):

- a partida de demonstração com os nomes de exibição: `node /hd/home/obra/iaorg-apoio/partida/r4/demonstracao-nomes.mjs` → `R5/10-demonstracao-nomes.txt`;
- a partida curta na regra padrão (a 3): `node scripts/simular-partida.mjs --cenario=curta` → `R5/11-curta-v3.txt`, e na 4: `R5/11-curta-v4.txt`;
- meia hora de um mês do time, na 3 e na 4: `--cenario=mes --dia=1 --de=10:00 --ate=10:30` → `R5/14-mes-time-v3-janela.txt` e `R5/14-mes-time-v4-janela.txt`.

E a partida real da equipe, que outra equipe monta fora do git: tocada com a API nova só para contar (nenhum nome nem hora dela entra aqui).

## O que se viu

- **O nome vem primeiro.** Na demonstração, nenhuma frase traz mais "Nome (Classe)": "Beto solta a SUPREMA", e não "Beto (Batedor) solta a SUPREMA". A classe aparece só onde o lance é sobre ela, como atributo: "Ana entra na arena na rota do meio: classe Baluarte, nível 4" e "Ana passa à classe Arquimago" (antes, "Ana agora é Arquimago", que dizia que a pessoa *é* a classe).
- **A entrada apresenta a pessoa.** Com o elenco real (nome, papel, epíteto), a entrada diz o nome, o epíteto e o papel antes da classe: "Fulana, a que fecha torres, entra na arena na rota do meio (a líder): classe Aprendiz, nível 1".
- **Os lances e as horas da demonstração são os mesmos da rodada 4**, linha a linha: só o texto mudou (`diff` das horas, vazio).
- **A partida real toca sem erro** com a API nova: 587 envelopes, 440 lances, nenhum envelope recusado pela porta; das 342 frases com herói, nenhuma traz o código cru e nenhuma traz a classe entre parênteses.
- **Soa falso na regra padrão (a 3):** o mesmo evento dá "Fulano sai da rota do meio e vai à cova do Guardião" e, no mesmo segundo, "Fulano trabalha na rota do meio (terminal)". O herói está em dois lugares. A 3 fica como é (uma gravação da 3 tem de tocar igual); na 4, quem vai à cova não "trabalha na rota" no mesmo minuto.
- **Soa falso na 3 e na 4:** a torre de fora da rota de cima cai às 18:01:19 da partida curta, depois de o cerco daquela rota recuar sem dano (Pull Request fechado às 17:59:25). A regra conta a rota onde uma onda *chegou* ao cerco, mesmo que ela tenha recuado depois. Quem assiste vê a torre cair numa rota sem ninguém.
- **Na 4, a presença diz o minuto e não o segundo:** "h-agente trabalha na rota de baixo (editando)" sai às 10:01:59, e o evento foi às 10:01:47. Está escrito na regra; no registro da tela se lê bem; num texto com segundos, o leitor estranha.
- **Na 4, os heróis juntos se leem:** "h-pequenos e h-agente trabalham nas suas rotas"; "a, b e c ganham o item lanterna-do-rio".

## Prova

- `R5/10-demonstracao-nomes.txt` contra `../r4/11-demonstracao-nomes.txt`: as mesmas 118 linhas nas mesmas horas; o teste "demonstração: os mesmos lances, nos mesmos instantes" confere o sha256 gravado antes da rodada (`b77df052…`).
- `R5/11-curta-v3.txt`, linhas das 17:57:20 e 17:57:24 (a cova e a rota no mesmo segundo); teste "minuto do time (versão 4): quem vai à cova do Guardião não trabalha na rota no mesmo minuto" (na 3, `guardiao,terminal`; na 4, `guardiao`).
- `R5/11-curta-v3.txt`, 17:59:25 (o cerco de cima recua) e 18:01:19 (cai a torre de fora de cima).
- `R5/14-mes-time-v4-janela.txt`, 10:01:59 e 10:23:59.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `equipes/partida.md` | 1. Verdade | 8,5 | o nome certo em toda frase; dois lances que se contradizem no mesmo segundo (cova e rota) seguem na 3 |
| `equipes/partida.md` | 5. A língua do gênero | 8,5 | a torre que cai numa rota cujo cerco recuou |
| `equipes/partida.md` | 2. A tabela da direção | 8,5 | a linha 1 ("pessoa ou agente vira herói") agora tem a pessoa com nome, papel e epíteto |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Na próxima versão: a rota cujo cerco recuou (PR fechado, commit desfeito) deixa de contar como rota com trabalho, e a torre do marco não cai nela | `AR-PART-014` |
| 2 | Virar a padrão para a 4 quando o elenco ler os lances juntados (`herois`, `n`): some a contradição da cova e da rota | `AR-PART-043`, `AR-PART-016` |
| 3 | A placa do herói na tela (equipe do elenco) mostra "Nome · Classe": com a ordem do dono, a placa mostra o nome, e a classe fica na ficha | `AR-PART-007` |
