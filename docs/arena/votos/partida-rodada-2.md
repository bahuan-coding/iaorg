# Voto: `partida`, rodada 2

- **Data e hora:** 2026-12-01, tarde (-03)
- **Quem votou:** quem construiu (pré-voto). Ficou abaixo de 9,5: a rodada termina aqui, sem gastar o júri.
- **O que foi julgado:** os três itens de [`../equipes/partida-rodada-2.md`](../equipes/partida-rodada-2.md): densidade (`AR-PART-042`, `AR-PART-043`), a língua do gênero (`AR-PART-026`, `AR-PART-046`, `AR-PART-014`, a classe "Baluarte") e a linha 8 em duas linhas (`AR-PART-014`); regras na versão 2 (a versão 1 segue tocando igual); pasta de trabalho sem commit
- **Régua usada:** `docs/arena/equipes/partida.md`, seção "Régua do voto"
- **O que se usou de prova:** `/hd/home/obra/iaorg-apoio/partida/r2/` (`test-partida-rodada-a.txt` e `test-partida-rodada-b.txt`: a bateria inteira, 70 verificações e 14 de 14 mutantes pegos, nas duas rodadas; `test-rpg.txt`; `densidade.txt`; `sementes-v1-v2.txt`; as leituras `a-*`, `b-*`; `c-historico-git.txt`; `assinatura-*.txt`) e as quatro fichas `docs/arena/observacoes/partida/2026-12-01-partida-r2-*.md`
- **Modelo e formato:** um agente (Opus) que encarna os três papéis de quem constrói

## Notas por critério

| Critério | Designer de sistemas | Engenheiro de regras | Engenheiro de testes | Prova (caminho) e o que se viu |
|---|---|---|---|---|
| 1. Verdade | 9,5 | 9,5 | 9,5 | propriedade em 10 mil sequências, agora também com a semântica dos lances novos (`onda_chega` só de commit, `trabalho_longo` só com pedido aberto do mesmo herói, habilidade só de pedido). Falta conferir `cerco` ← `pr` e `item` ← o seu feito na propriedade |
| 2. A tabela da direção | 9,5 | 9,5 | 9,5 | `docs/arena/PARTIDA.md`: 14 linhas, a 8 em duas (racha; marco derruba). Leitura própria segue: a onda espera no rio sem push |
| 3. O que faltava | 9,5 | 9,5 | 9,5 | o descanso decidido pela direção, a chegada ao cerco e o trabalho longo entram como regra, teste e exemplo |
| 4. Cabe numa linha | 9,5 | 9,5 | 9,5 | nenhuma regra traz fórmula (o teste confere `×`, `÷`, `round(` e `n/n`); as duas da linha 8 têm menos de 120 caracteres; a fórmula está no exemplo. As regras de rota e de encontro ainda passam de 220 caracteres |
| 5. A língua do gênero | 9 | 9,5 | 9 | descansa na rota; `onda_chega` no compasso de 30 s; cerco com teto de 5 ondas que engrossa; torres de um marco caem uma por vez, 8 s entre elas, e o Núcleo por último; "Baluarte" no texto. Mas a reunião da fonte simulada dura zero segundo em toda manhã (ficha dos pequenos), e nenhum veterano de fora leu |
| 6. Densidade e ritmo | 9 | 9 | 9 | `densidade.txt`, semente 7: janelas de trabalho sem lance de jogo 2,0% / 16,8% / 13,6% / 8,4% (eram 8,0 / 32,6 / 27,3 / 18,8); máximo num minuto 5 / 4 / 4 / 6 (era 5 / 4 / 5 / 6). Em oito sementes (`sementes-v1-v2.txt`), o pior deserto é 21,4% e o pior máximo fica igual (7 → 7); mas o máximo sobe 1 em 3 das 32 medidas, e o time passa de 6 lances num minuto em 5 das 8 sementes, já com as regras da versão 1 |
| 7. Determinismo | 10 | 10 | 10 | dia comprimido duas vezes e a gravação da partida curta tocada duas vezes: mesmo sha256; Tóquio igual; mutante "sorteio sem semente" pego; o compasso do cerco e as quedas são do relógio da partida, não da hora de quem chama |
| 8. Sem comparar pessoas | 9 | 9 | 9 | sem mudança: `onda_sai` e agora `trabalho_longo` trazem `heroi`; quem escuta o fluxo conta por pessoa |
| 9. Contra abuso | 9 | 9 | 9 | sem mudança: o `objetivo` forjado ainda derruba o Núcleo; a autenticação é do servidor e está só escrita |
| 10. Dados reais | 9 | 9 | 9 | `c-historico-git.txt`: 59 commits, 59 ondas, sem erro; dez lances batem com o `git log`; o push continua deduzido |
| 11. Testes e documento | 10 | 10 | 10 | 70 verificações com nome; cinco testes novos (onda chega, trabalho longo, quedas, texto, cabe numa linha); 14 de 14 mutantes pegos (4 novos); `PARTIDA.md` sai de `documento()` |

## Nota de cada papel

Média dos critérios arredondada para baixo em meio ponto; com critério abaixo de 9, a nota do papel é a desse critério.

| Papel | Média | Trava | Nota |
|---|---|---|---|
| Designer de sistemas | 103 ÷ 11 = 9,36 → 9 | nenhum abaixo de 9 | **9** |
| Engenheiro de regras | 103,5 ÷ 11 = 9,41 → 9 | nenhum abaixo de 9 | **9** |
| Engenheiro de testes | 103 ÷ 11 = 9,36 → 9 | nenhum abaixo de 9 | **9** |

## Resultado

- **Mediana:** 9
- **Menor voto:** 9
- **Reprovado na triagem** (abaixo de 9,5). Os dois critérios que a rodada 1 travou em 8,5 subiram para 9 (densidade) e 9 a 9,5 (gênero); o critério 4 subiu para 9,5. O que segura agora são os critérios 8, 9 e 10, que esta rodada, fechada em três itens, não tocou.

## As três correções que mais sobem a nota

1. **Sem comparar pessoas (critério 8).** Na fonte pública, os lances de onda e de trabalho levam um código de herói que troca a cada partida e nunca o `quem` estável; e o pedido à equipe de privacidade sobre se a interface pode mostrar quem soltou cada onda.
2. **Contra abuso e dados reais (critérios 9 e 10).** Aceitar `objetivo` só da fonte autenticada (o servidor marca o envelope); o push real da estação no lugar do deduzido; e o teste de propriedade cobrindo `cerco` ← `pr` e `item` ← o feito.
3. **Densidade e gênero (critérios 5 e 6).** Reunião com começo e fim (`reuniao { fase }`) na fonte real e na simulada; e, para o time, um teto de lances por minuto que agrupe o que sai no mesmo segundo (onda, sequência e abate de um mesmo commit) sem esconder fato, para o time ficar em 6 em todas as sementes.

## Para o dono conferir (prova humana)

| Item | O que falta | A prova de máquina que ficou no lugar |
|---|---|---|
| critério 5 | um veterano de fora lê os dez minutos dos três perfis | as quatro fichas da rodada 2 |
