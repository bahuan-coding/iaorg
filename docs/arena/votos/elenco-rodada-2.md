# Voto: `elenco` (a partida inteira na tela), rodada 2

- **Data e hora:** 01/12/2026, fim da tarde (pasta de trabalho, sem commit)
- **Quem votou:** quem construiu (pré-voto). O júri ainda não votou.
- **O que foi julgado:** os sete itens de [`../equipes/elenco-rodada-2.md`](../equipes/elenco-rodada-2.md): `public/arena/elenco/**` (novos `corpos.js` e `lab.js`), os encaixes em `main.js` (partida de demonstração, nomes, `aoPreQueda`, `tremer`, `quando`), os estados de queda e tremor em `construcoes.js`, `arena.css`, o catálogo [`../ELENCO.md`](../ELENCO.md)
- **Régua usada:** [`../equipes/unidades.md`](../equipes/unidades.md), seção "Régua do voto"
- **Provas:** `/hd/home/obra/iaorg-apoio/fotos/arena/sim2/` (`r1-*` a `r8-*`, `*-tira.png`, `video/v3-*`, `partida-simulada-v3.mp4`, `partida-simulada-v3-leve.mp4`)
- **Quadros por segundo:** não medido (ordem da direção: capturas por software, uma por vez)

## Notas por critério

| # | Critério | Nota | Prova e o que se viu |
|---|---|---|---|
| 1 | Verdade em cena | 8,0 | Tudo vem da partida de demonstração (lances) ou do laboratório, que só existe com `?lab=`. Seguem como desenho: a barra do Guardião e do herói descem com a luta, o empurrão do golpe, o tiro da torre em quem está no alcance |
| 2 | Leitura de longe | 7,0 | `r7-carga-mapa.png`: blocos e estandartes leem; o tipo da tropa de longe ainda é só cor e estandarte (o boneco de longe é um só para os sete) |
| 3 | Leitura de perto | 7,5 | `r1-tropas-cor.png`, `r2-choque-q3.png`: a 8,5 de zoom o choque lê (duas ondas nossas lado a lado contra os esqueletos); na vista de acompanhar (5,0) a tropa ainda tem ~35 px e a peça some |
| 4 | Classes e níveis | 6,5 | Nome e título nas placas e no registro; faixas de nível por aros no chão; nada novo de classe nesta rodada |
| 5 | Tropas e ondas | 7,5 | `r1-tropas-cinza.png`: as sete peças se distinguem em cinza; ligeira (lâminas finas) e criação (flâmula) são as mais fracas; `r1-tamanhos.png`: 3, 5 e 7 se leem |
| 6 | Habilidades e suprema | 7,0 | `r7-habilidades-q3.png`: as dez formas nas três escalas; a média e a épica do leque e da coluna se sobrepõem às vizinhas; `r7-suprema-tira.png`: corte, coluna, anel e anúncio |
| 7 | Animação | 7,0 | Golpe de oito quadros; Guardião ergue, desce seco, bate, recua no tranco, cambaleia e desmorona; a torre tomba girando no pé; heróis recuam no golpe; a tropa assada ainda não tem queda própria (o esqueleto cai, a nossa não cai nunca, pelas regras) |
| 8 | Momentos raros | 7,5 | `video/v3-guardiao-tira.png`, `r4-torre-tira.png`, `r8-nucleo-q3.png`: Guardião com barra no topo, câmera na cova e os quatro heróis em leque; torre com corte antes e tombo; Núcleo de dia. O relicário branco da cova ocupa um quarto do quadro da luta e o Guardião fica no alto do quadro; na foto parada a torre tomba dentro da poeira |
| 9 | Orçamento | 8,0 | `r7-carga-perto.png`: 200 tropas e 10 heróis, 380 chamadas e 432 mil triângulos; mapa inteiro 315 e 499 mil; partida: 292 a 369 chamadas, até 461 mil triângulos; quadros por segundo não medidos |
| 10 | Originalidade | 9,0 | Peças por código, Guardião nosso, nada de jogo existente |
| 11 | Cuidado com quem assiste | 7,5 | `r7-reduzido-q2.png`: sem tremor e sem câmera lenta; `r7-celular-q2.png`: 390×844 abre, mas o registro cobre um terço da tela e o relicário da cova tapa parte da luta |

## Nota de cada papel

| Papel | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|
| Diretor de animação de jogos | 7,0 | o golpe do Guardião e a torre que tomba | a tropa nossa não tem reação a golpe; o choque ainda parece parado entre um golpe e outro |
| Artista técnico de personagens | 7,5 | sete corpos com peça própria, distintos em cinza | lâminas e flâmula finas; boneco de longe igual para os sete |
| Artista de efeitos | 7,0 | halos de golpe, projétil e suprema: claros de 0,09% para 0,18 a 0,34% (referência 0,30%) | a grade de habilidades sobrepõe as épicas; a suprema ainda abre um miolo branco grande por 0,7 s |
| Engenheiro de renderização | 8,0 | 200 tropas e 10 heróis dentro do teto | quadros por segundo não medidos |
| Engenheiro do motor | 8,0 | `aoPreQueda`, `tremer`, `quando`, nomes, o defeito dos blocos das torres achado e corrigido | o tremor é feito depois da câmera (pode brigar com o arrasto de quem assiste) |
| Designer de câmera de transmissão | 7,5 | corte seco para torre e suprema, câmera fica na cova, segue o mensageiro | a vista de acompanhar (5,0) ainda é longe para a tropa; na cova o relicário tapa um lado |
| Jogador veterano do gênero | 7,0 | o choque de duas contra duas e a torre caindo se entendem sem pensar | a luta de tropas ainda não tem baixa do nosso lado nem empurra-empurra; a torre cai dentro da própria poeira |

**Mediana: 7,5.** Abaixo de 9,5: a rodada termina aqui e volta com as três correções da resposta final.
