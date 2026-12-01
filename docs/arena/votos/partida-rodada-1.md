# Voto: `partida`, rodada 1

- **Data e hora:** 2026-12-01, 11h20 (-03)
- **Quem votou:** quem construiu (pré-voto). Ficou abaixo de 9,5: a rodada termina aqui, sem gastar o júri.
- **O que foi julgado:** `AR-PART-001` a `AR-PART-046`, `AR-JEIT-007`, `AR-JEIT-009`, `AR-INTR-016`, `AR-DESE-022`, `AR-PLAT-022`, `AR-BASE-014` (parte da partida); pasta de trabalho às 11h20, sem commit
- **Régua usada:** `docs/arena/equipes/partida.md`, seção "Régua do voto"
- **O que se usou de prova:** `node scripts/test-partida.mjs` (saída em `/hd/home/obra/iaorg-apoio/partida/r1/test-partida.txt`), `node scripts/test-rpg.mjs`, as saídas de `scripts/simular-partida.mjs` em `/hd/home/obra/iaorg-apoio/partida/r1/` e as quatro fichas em `docs/arena/observacoes/partida/`
- **Modelo e formato:** um agente (Opus) que encarna os três papéis de quem constrói

## Notas por critério

| Critério | Designer de sistemas | Engenheiro de regras | Engenheiro de testes | Prova (caminho) e o que se viu |
|---|---|---|---|---|
| 1. Verdade | 9,5 | 9,5 | 9,5 | `test-partida.txt`, "verdade (propriedade, 10000 sequências)": todo lance tem `causa` num evento aplicado (só `dia` e `noite` nascem do relógio); tropa abatida só com fechamento; torre só com tarefa ou objetivo; evento que não vira lance traz motivo da lista escrita. Falta conferir a semântica de todos os tipos na propriedade (habilidade ← pedido não é checado) |
| 2. A tabela da direção | 9,5 | 9,5 | 9,5 | `docs/arena/PARTIDA.md`, 14 linhas com regra, exemplo e teste "linha N". Leitura própria onde a direção não diz: a onda espera no rio sem push; a tarefa racha a torre da rota dela |
| 3. O que faltava | 9,5 | 9,5 | 9,5 | push, PR (cinco estados), CI, desfeito, ócio, reunião, pausa, vários objetivos, trégua, itens, agentes, relógio e fuso: cada um com regra e teste nomeado; o que não vira lance está em "O que NÃO vira lance" |
| 4. Cabe numa linha | 9 | 9 | 9 | toda regra é uma linha, mas a da linha 8 carrega fórmula e piso ("0,9 × 11 ÷ tarefas… nunca abaixo de 10%… sem marcos n/12"); o veterano precisa ler duas vezes |
| 5. A língua do gênero | 8,5 | 9 | 8,5 | `partida-curta.txt` e `dia-comprimido.txt`: ondas, cerco, torres de fora para dentro, Guardião nas covas e suprema estão lá; mas o herói volta à fonte a cada 3 min parado (79 vezes no dia), três torres caem no mesmo segundo num marco, o cerco junta 39 ondas (`mes-pequenos-dia3-manha.txt`, linha 18) e a classe "guardião" colide com o Guardião do rio |
| 6. Densidade e ritmo | 8,5 | 8,5 | 8,5 | `densidade.txt`: nenhum minuto com mais de 6 lances; mas 32,6% das janelas de trabalho do perfil "poucos commits grandes" e 27,3% das do agente ficam sem lance de jogo (faixa escrita: menos de 25%); a tabela marca "fora da faixa" |
| 7. Determinismo | 10 | 10 | 10 | dia comprimido tocado duas vezes e por arquivo dá o mesmo sha256; Tóquio, São Paulo e UTC dão a mesma assinatura; o mutante "sorteio sem semente" é pego; nenhuma chamada a `Math.random`, `Date.now` ou `new Date()` no código das regras |
| 8. Sem comparar pessoas | 9 | 9 | 9 | o retrato não tem contagem por herói (teste "sem placar por pessoa"); placar do time; mas cada `onda_sai` traz `heroi`, e quem escuta o fluxo de lances consegue contar ondas por pessoa |
| 9. Contra abuso | 9 | 9 | 9 | `seq` repetido ignorado, tarefa uma vez por id, mil gestos não mudam a partida, campos estranhos aparados, tetos do RPG testados (agora com o teto do agente); mas um `objetivo { fim: vitoria }` forjado derruba o Núcleo: a autenticação da fonte é do servidor e está só escrita |
| 10. Dados reais | 9 | 9 | 9 | `historico-git.txt`: 56 commits, 56 cruzam, sem erro; dez lances batem com o `git log` (ficha do histórico); mas a frente pela pasta mais mexida erra `121a9b2` e o push é dedução |
| 11. Testes e documento | 9,5 | 9,5 | 10 | 62 verificações com nome, toda regra de `REGRAS` aparece num nome de teste, `PARTIDA.md` comparado com `documento()`, 10 de 10 mutantes pegos |

## Nota de cada papel

Média dos critérios arredondada para baixo em meio ponto; com critério abaixo de 9, a nota do papel é a desse critério.

| Papel | Média | Trava | Nota |
|---|---|---|---|
| Designer de sistemas | 9,27 → 9 | 5 e 6 em 8,5 | **8,5** |
| Engenheiro de regras | 9,32 → 9 | 6 em 8,5 | **8,5** |
| Engenheiro de testes | 9,32 → 9 | 5 e 6 em 8,5 | **8,5** |

## Resultado

- **Mediana:** 8,5
- **Menor voto:** 8,5
- **Reprovado na triagem.** A mesma equipe refaz.

## As três correções que mais sobem a nota

1. **Densidade (critério 6).** O trabalho longo de quem faz pouco e grande, e do agente, precisa de lance de jogo sem combate inventado: o pedido que segue em andamento vira "o herói canaliza" uma vez (o fim do turno fecha), e o teste que passa sem falha aberta vira a torre vigiando a rota. Meta: todo perfil abaixo de 25% em `densidade.txt`.
2. **Língua do gênero (critério 5).** Descansar na rota com 3 min e voltar à fonte só com 15 min (pede decisão da direção sobre AR-PART-026); lance `onda_chega` quando a onda entra no cerco, com teto de desenho; o elenco escalona as quedas de um marco; trocar o nome da classe "guardião".
3. **Cabe numa linha (critério 4).** Partir a regra da linha 8 em duas linhas curtas ("a tarefa racha a torre de fora da rota dela" e "o marco derruba a mais rachada do anel de fora") e tirar a fórmula da frase, deixando-a no exemplo.

## Para o dono conferir (prova humana)

| Item | O que falta | A prova de máquina que ficou no lugar |
|---|---|---|
| `AR-JEIT-018` | uma pessoa de fora diz qual herói é de qual perfil | o teste "perfis opostos com o mesmo volume dão partidas diferentes" (classe, conjunto, tamanho das ondas) |
| `AR-PART-035` | foto do relógio na tela | `retrato().relogio` testado 1 para 1; a tela é da interface |

## Para o roadmap

- Contrato (`AR-PART-001`): as correções exatas das seções 2, 3 e 7 de `INTERFACES.md` estão na resposta final da equipe.
- Pedidos às equipes de mapa, dados, unidades, história e privacidade: na resposta final.
