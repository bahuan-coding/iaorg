# Voto: `elenco` (a partida inteira na tela), rodada 1

- **Data e hora:** 01/12/2026, tarde (pasta de trabalho, sem commit)
- **Quem votou:** quem construiu (pré-voto). O júri ainda não votou.
- **O que foi julgado:** os nove números de [`../equipes/partida-na-tela.md`](../equipes/partida-na-tela.md): encaixes do motor (`main.js`), `public/arena/elenco/**`, os estados de dano, queda, escudo e reinício em `construcoes.js`, o catálogo [`../ELENCO.md`](../ELENCO.md)
- **Régua usada:** [`../equipes/unidades.md`](../equipes/unidades.md), seção "Régua do voto"
- **Provas:** `/hd/home/obra/iaorg-apoio/fotos/arena/sim/` (`r1-*` a `r4-*`, `v1-*-tira.png`, `v2-*-tira.png`, `video/`, `partida-simulada.mp4` = v2, 69 s; `partida-simulada-v1.mp4`, 55 s)
- **Quadros por segundo:** não medido (ordem da direção: capturas por software, uma por vez)

## Notas por critério

| # | Critério | Nota | Prova e o que se viu |
|---|---|---|---|
| 1 | Verdade em cena | 8,0 | Tudo nasce de lance ou do retrato (ondas, adversárias, cerco, heróis, Guardião, quedas). Dois pontos fracos: a barra do herói e a do Guardião descem com a luta sem lance que diga (é desenho, não regra), e a torre atira em quem está no alcance (a partida pôs a tropa ali, mas o tiro em si é do desenho) |
| 2 | Leitura de longe | 7,0 | `r3-queda-tira.png`: estandartes e placas leem; a partida simulada é rala (uma onda contra um bloco por rota), e à noite (o fim do dia comprimido) o mapa escurece demais |
| 3 | Leitura de perto | 7,0 | `r2-heroi-q3.png`, `r1-choque-zoom.png`: o herói lê (anel, placa, título); as tropas a 3,7 de zoom têm ~25 px; o esqueleto tingido vira um borrão roxo; o herói ainda encosta na onda |
| 4 | Classes e níveis | 6,5 | Classe pelo personagem e pela cor, título na placa; as três faixas de nível (equipamento) NÃO foram feitas; a partida simulada só tem três heróis |
| 5 | Tropas e ondas | 6,5 | Sete estandartes com sete formas e sete cores; o corpo é o mesmo (Knight) nos sete tipos; o teste em tons de cinza não foi feito; 3, 5 e 7 não foram conferidos lado a lado |
| 6 | Habilidades e suprema | 7,0 | Dez formas (nove famílias e a simples), três escalas e a suprema com onda, coluna e câmera lenta; a grade família × escala não foi fotografada |
| 7 | Animação | 7,0 | Clipes certos por estado (andar, golpe, espera, sentar, correr, surgir); a tropa assada tem seis quadros (golpe seco); o Guardião é animado por código (sobe, respira, ergue e bate, desmorona) |
| 8 | Momentos raros | 8,0 | `r3-nucleo2-tira.png`: o Núcleo treme, afunda, a onda de luz corre e "Objetivo cumprido"; `r2-guardiao-*`: o Guardião sobe da cova; a queda da torre tem poeira, lascas e entulho; no vídeo v2 (`video/v2-f-*`) o mensageiro quase não se vê: ele carrega na hora do lance e a câmera sai cedo |
| 9 | Orçamento | 7,5 | Vistas de luta: 298 a 341 chamadas e 350 a 432 mil triângulos (o teto é 600 e 600 mil); 200 tropas não foram testadas (a partida simulada não chega a 40 vivas); quadros por segundo não medidos |
| 10 | Originalidade | 9,0 | O Guardião é seixo de rio com brasa, sem forma de criatura conhecida; estandartes e efeitos são formas simples nossas |
| 11 | Cuidado com quem assiste | 7,5 | `prefers-reduced-motion` e `?movimento=reduzido` tiram câmera lenta, fogos e tremor; os fogos e as brasas não piscam acima de 3 vezes por segundo; não fotografado em movimento reduzido nem em 390×844 |

## Nota de cada papel

| Papel | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|
| Diretor de animação de jogos | 7,0 | a queda do Núcleo e do Guardião | tropa com golpe de seis quadros, sem antecipação |
| Artista técnico de personagens | 7,0 | heróis da classe com anel e placa | um corpo só para as sete tropas; sem faixas de nível |
| Artista de efeitos | 7,5 | dez formas de habilidade e a suprema | a grade de habilidades não foi conferida em foto |
| Engenheiro de renderização | 7,5 | 341 chamadas e 432 mil triângulos na vista de luta | 200 tropas e quadros por segundo não medidos |
| Engenheiro do motor | 8,0 | encaixes, `?t=`, `?vel=`, `?manual=1`, reinício, página sem a pasta | a vida da torre "desce devagar" é desenho, não lance |
| Designer de câmera de transmissão | 7,0 | o diretor segura as quedas seguidas e vai ao Núcleo | ainda corta de volta ao herói cedo; o zoom de luta deixa a tropa pequena |
| Jogador veterano do gênero | 7,0 | dá para ver onda, choque, torre caindo, chefe e vitória | a partida é rala: quase nunca há duas ondas se chocando; de noite não se lê |

**Mediana: 7,0.** Abaixo de 9,5: a rodada termina aqui e volta com as três correções da resposta final.
