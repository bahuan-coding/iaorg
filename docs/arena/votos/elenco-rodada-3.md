# Voto: `elenco` (a partida inteira na tela), rodada 3

- **Data e hora:** 01/12/2026, 17h10 (pasta de trabalho, sem commit)
- **Quem votou:** quem construiu (pré-voto). O júri ainda não votou.
- **O que foi julgado:** os sete itens de [`../equipes/elenco-rodada-3.md`](../equipes/elenco-rodada-3.md): `tropas.js` (linha de contato, empurra-empurra, queda para trás, barra de vida, bonecos de longe por tipo, placas por lado), `diretor.js` e `guardiao.js` (câmera), `efeitos.js` (suprema, formas épicas, portão do mensageiro), `lab.js`, `corpos.js` (lâminas), `torres.js` (poeira), o pavilhão em `construcoes.js`, `arena.css` (celular)
- **Régua usada:** [`../equipes/unidades.md`](../equipes/unidades.md), seção "Régua do voto"
- **Provas:** `/hd/home/obra/iaorg-apoio/fotos/arena/sim3/` (`r1-*` a `r13-*`, `*-tira.png`, `video/v4-*`, `partida-simulada-v4.mp4`, `partida-simulada-v4-leve.mp4`)
- **Quadros por segundo:** não medidos (ordem da direção)

## Notas por critério

| # | Critério | Nota | Prova e o que se viu |
|---|---|---|---|
| 1 | Verdade em cena | 8,0 | A linha anda pela vantagem do choque (n das ondas contra força das falhas, da partida); queda só no abate; a barra de vida é apoio e não decide nada |
| 2 | Leitura de longe | 7,5 | `r13-mapa-q2.png`: onda nossa quadrada de ouro, deles losango roxo, herói redondo; contam-se as ondas por rota. A um quarto (`r13-mapa-quarto.png`) a placa da onda do choque some sob os discos dos heróis |
| 3 | Leitura de perto | 7,5 | `r12-choque-tira.png` (zoom 14): frentes, tranco e barras se leem; no vídeo (diretor a 8,5) a tropa tem ~25 px e o choque ainda é um bolo |
| 4 | Classes e níveis | 6,5 | nada novo nesta rodada |
| 5 | Tropas e ondas | 8,0 | sete bonecos de longe com a peça do tipo; lâminas da ligeira grossas |
| 6 | Habilidades e suprema | 7,5 | `r11-suprema-tira.png`: sem clarão branco, herói visível no anel; `r8-habilidades-q2.png`: épicas sem sobrepor por conta (raio máximo 9,1 contra 19 de passo), mas a grade não lê como grade na foto |
| 7 | Animação | 7,5 | golpe com passo à frente, tranco e passo atrás, queda para trás em seis quadros, a fila de trás ocupa o lugar; a linha anda 0,48 → 2,13 em 7,2 s |
| 8 | Momentos raros | 8,0 | `r7-guardiao-tira.png`: Guardião no centro, pavilhão baixo, quatro heróis em leque; `r6-torre-tira.png`: torre inteira inclinada no meio do tombo; mensageiro sai do portão de luz |
| 9 | Orçamento | 8,0 | vídeo v4: 292 a 365 chamadas, até 454 mil triângulos (teto 600/600 mil); console sem erro nem aviso em todas as capturas |
| 10 | Originalidade | 9,0 | tudo por código, nada de jogo existente |
| 11 | Cuidado com quem assiste | 8,0 | `r10-celular-q2.png`: registro em três linhas (~7% da tela), barra do Guardião inteira, minimapa acima do registro |

## Medida de máquina (vistas de luta, mesmos quadros da v3 e da v4)

| Quadro | contraste antes → depois | cor | escuros | claros |
|---|---|---|---|---|
| choque (a-q60) | 0,186 → 0,185 | 50,8 → 51,0 | 1,33% → 1,34% | 0,24% → 0,15% |
| abate (b-q20) | 0,181 → 0,181 | 53,5 → 53,6 | 1,47% → 1,49% | 0,18% → 0,17% |
| Guardião (d-q50) | 0,183 → 0,177 | 51,5 → 48,5 | 2,03% → 2,40% | 0,21% → 0,19% |
| suprema (f-q20) | 0,172 → 0,171 | 34,8 → 35,3 | 2,53% → 2,49% | 0,35% → 0,23% |

## Nota de cada papel

| Papel | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|
| Diretor de animação de jogos | 7,5 | tranco, passo atrás e queda para trás com a fila que avança | as duas ondas nossas e as duas falhas ainda se misturam no choque: a linha é um bolo, não uma frente |
| Artista técnico de personagens | 8,0 | sete silhuetas de longe e as lâminas grossas | a ligeira e a correção de longe ainda dependem da cor a 10 px |
| Artista de efeitos | 7,5 | suprema anel e coluna, sem miolo branco; poeira rasteira | a grade das habilidades não lê como grade na foto; a marca da linha de contato quase não aparece |
| Engenheiro de renderização | 8,0 | barras e placas numa chamada cada; v4 dentro do teto | quadros por segundo não medidos |
| Engenheiro do motor | 8,0 | linha de contato e impacto pareado com a tropa de frente | o tremor segue depois da câmera |
| Designer de câmera de transmissão | 7,5 | Guardião no centro; acompanhar a 7 | o choque no vídeo fica a 8,5 e a tropa segue pequena; a câmera do choque não fecha mais |
| Jogador veterano do gênero | 7,0 | a torre caindo inteira e o Guardião no meio se entendem sem pensar | no choque do vídeo não dá para ver, sem pensar, quem está ganhando |

**Mediana: 7,5.** Abaixo de 9,5: a rodada termina aqui e volta com as três correções da resposta final.
