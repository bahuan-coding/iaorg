# Voto da equipe do mapa e do motor · rodada 2 (01/12/2026)

- **Data e hora:** 01/12/2026, gravado às 02h41 (commit `2c9596f`). Cabeçalho do modelo acrescentado pela direção em 01/12/2026, 06h24, no conserto da auditoria.
- **Quem votou:** quem construiu, pré-voto (os quatro papéis de `equipes/mapa.md`). O júri não votou.
- **O que foi julgado:** `AR-MAPA-001` a `AR-MAPA-027`, na pasta de trabalho da madrugada de 01/12/2026, gravada depois no commit `2c9596f`.
- **Régua usada:** este registro não usou a régua de `equipes/mapa-voto.md` critério a critério; cada papel deu uma nota única.
- **Pela conta de `equipes/LEIA.md`, seção 7:** sem a tabela por critério, a conta só se faz com a nota de cada papel arredondada para baixo em meio ponto (8,5, 8,5, 8,5 e 9,0). Assim, este pré-voto dá 8,5, não 8,8.

Mediana **8,8** (mínimo para passar: 9,5 e nenhum voto abaixo de 9). **Não passou.** 10 rodadas de foto e crítica, 5 delas com as doze vistas inteiras (as nove do pedido, o fim de tarde, a torre caída e as lanternas ao anoitecer). Fotos em `/hd/home/obra/iaorg-apoio/fotos/arena/`: as finais são `r2-final-1-mapa-inteiro.png` a `r2-final-13-zoom-medio-silhuetas.png`; as rodadas são `r2-1-` a `r2-10-` (e as de teste, `r2-t*`). Nada gravado no git, nada público.

| Papel | Nota | Motivo |
|---|---|---|
| Diretor de arte de cenário | 8,6 | A mata do nosso lado deixou de ser tapete: bosques de pinheiro, copas redondas em duas variedades, álamos na beira da água, arbustos e samambaias na orla de rotas, trilhas e clareiras (`r2-final-6-selva`, `r2-final-13`). A moldura virou um vale com mata e serra, sem faixa preta; as lanternas deles são postes com lanterna pendurada e chama acesa; a fonte deles é água escura com o brilho só no centro. Ainda não chega: cerca de metade das árvores deles continua sendo o cone recolorido, e de longe o lado deles lê como "campo de cones"; a moldura do lado deles é marrom com pintas vermelhas, sem desenho. |
| Artista de terreno e vegetação | 8,8 | A selva agora fica num patamar acima das trilhas, com barranco de rocha em volta de cada bloco (`r2-final-6-selva`); a encosta das bases tem paredão de rochas e as rampas têm pedras-guia, pilares no alto e no pé e degraus de pedra no chão (`r2-final-4`, `r2-final-5`); pé do barranco escurecido e beirada clareada por curvatura. De longe (mapa inteiro) os degraus da selva ainda quase somem, e a troca perto/longe da vegetação no zoom 2 se nota. |
| Artista de luz | 8,8 | Grama e fonte deles com menos saturação; sombra das árvores não apaga mais o chão (tira 45% da luz do sol, não 100%); fim de tarde fotografado (`r2-final-10`); noite legível, lanternas e fogueiras com poça de luz. O fim de tarde ficou escuro e marrom demais: falta um sol baixo mais claro e um céu com cor; ao meio-dia, a sombra longa das copas ainda forma manchas no lado deles. |
| Engenheiro de renderização | 9,3 | Acabou o pico de sombra: o quadro que refaz a sombra é um quadro só de sombra, sem o desenho normal, e a vegetação faz sombra pela silhueta de longe. Mapa inteiro no modo leve: 177 chamadas (70% de folga) e 445 mil triângulos (26%); quadro de sombra: 124 e 376 mil. Medido em placa de vídeo de verdade (Intel ADL GT2, Chrome com ANGLE): 60 quadros/s em 1600×900, 49,5 em 1920×1080, 44,6 no pesado. Falta medir na RTX 3050 (o Chrome sem tela não abre contexto nela) e o zoom médio passa perto do teto (562 mil a 2,05 de aproximação, quando a mata troca para a versão de perto). |

## Medidas (modo leve, Chrome sem tela, renderização por software, salvo onde diz placa)

| Vista | Chamadas | Triângulos | Quadro de sombra |
|---|---|---|---|
| Mapa inteiro 1600×900 | 177 | 445 mil | 124 / 376 mil |
| Celular 390×844 | 177 | 445 mil | 124 / 376 mil |
| Nossa base (zoom 2,6) | 253 | 564 mil | 150 / 479 mil |
| Base adversária (2,6) | 221 | 536 mil | 132 / 451 mil |
| Rota do meio (4,2) | 188 | 430 mil | 136 / 435 mil |
| Pesado, mapa inteiro | 312 | 1,75 milhão | (a cada quadro) |

Rodada 1, para comparar: 158 chamadas e 596 mil triângulos no mapa inteiro, pico de 1,10 milhão ao refazer a sombra. Quadros por segundo na placa integrada Intel: 60 (1600×900), 49,5 (1920×1080), 60 (nossa base de perto), 44,6 (pesado). Carrega em 4 a 8 s; console sem erros nem avisos em todas as vistas. Modelos copiados: 3,42 MB (teto 4 MB; entrou `post_lantern` do Halloween Bits).

## O que mudou

- **Vegetação** (`floresta.js`, novo `especies.js`): bosques por manchas de ruído, não sorteio árvore a árvore. Nosso lado: pinheiro (o modelo), copa grande (o modelo) e três espécies por código (duas copas redondas, álamo). Lado deles: copa seca, árvores mortas em três tamanhos, pinheiro de brasa e a copa murcha por código. Arbustos (com e sem flor) e espinheiros na orla das rotas, trilhas, margens e clareiras; samambaias no sub-bosque. Árvores fora da face dos degraus.
- **Nível de detalhe** (novo `lod.js`, `modelos.js`): a mata de perto é dividida em blocos de 44 (a câmera próxima só desenha o que vê); de longe vira silhueta barata com a cor média do próprio modelo (copa em duas bolas macias, cone, árvore seca); capim, samambaias e plantas d'água somem no mapa inteiro.
- **Relevo** (`terreno.js`, novo `relevo.js`): inclinação e curvatura numa terceira textura; pé do barranco escurecido e beirada clareada; rocha nos degraus; selva num patamar acima das trilhas; degraus de pedra só nas rampas das bases; paredões de rocha na encosta das bases, pedras-guia e pilares nas rampas, lascas de rocha nos degraus da selva.
- **Luz e cor** (`luz.js`, `terreno.js`, `construcoes.js`): sombra parcial (45%), grama e copas menos saturadas, fim de tarde dourado com céu e névoa quentes, névoa de distância mais longa; fonte com ondas em anéis e o brilho só no meio; quadro só de sombra no modo leve (`main.js`).
- **Torre que cai** (`construcoes.js`, `simulador.js`, `vida.js`): o topo afunda e tomba em 1,4 s, a base some, aparece a ruína por código (anel de pedra quebrado, blocos caídos, chão queimado) e sai fumaça por um minuto e meio; a torre que caiu antes de a página abrir já aparece no chão.
- **Encontros** (`simulador.js`, `unidades.js`): ondas de 4 a 8 em fileiras de três, tropas 15% maiores, faísca nos golpes, anel na cor do time debaixo de cada tropa no mapa inteiro.
- **Lanternas deles**: poste com lanterna pendurada sobre a beira da rota, chama roxa acesa de dia e poça de luz à noite.
- **Moldura** (novo `moldura.js`): o vale continua além da borda (mata em células, serras de rocha, o rio seguindo pelo vale), emendado na borda do terreno, sem degrau nem buraco.
- **Celular em pé**: começa sempre com o mapa inteiro; câmera mais de cima em retrato; o minimapa só limita o canto que cai na altura dele.
- **`scripts/foto-arena.mjs`**: `--contar` mostra também quem faz sombra; `--js=` roda código na página antes da foto (diagnóstico); `--gpu` usa a placa de vídeo e imprime quadros por segundo e a placa.

## O que NÃO ficou pronto

- O lado deles ainda tem cerca de metade das árvores no cone recolorido: de longe lê como campo de cones.
- Celular em pé: mapa inteiro e sem faixa preta, mas o mapa ocupa só uns 45% da altura; o resto é moldura.
- Fim de tarde escuro e marrom; falta luz baixa clara e céu com cor.
- Degraus da selva quase invisíveis no mapa inteiro (aparecem de perto).
- A troca da mata entre versão de longe e de perto (aproximação 2) se nota.
- Quadros por segundo só na placa integrada Intel; a RTX 3050 não foi medida.
- No mapa inteiro as tropas ainda são pontos (o anel do time ajuda; o choque lê, a contagem não).

## As três correções que mais sobem a nota

1. **Mata do lado deles:** trocar o cone recolorido por espécies próprias de terra gasta (árvores tortas, copas murchas em guarda-chuva, troncos caídos, tocos), deixando o pinheiro de brasa como destaque, e dar desenho à moldura do lado deles (escarpas e mata seca, não pintas).
2. **Celular em pé:** um enquadramento próprio para retrato (girar a câmera para o losango do mapa ocupar a altura, ou começar no mapa inteiro com aproximação que corte só a moldura), e a moldura do topo com desenho.
3. **Luz do fim de tarde e relevo de longe:** sol baixo mais claro com céu em degradê e contraluz dourado nas copas; beirada dos patamares da selva mais forte no mapa inteiro (linha clara ou paredão em malha); e medir quadros por segundo na RTX.

## O que existe (arquivos novos, sem commit)

`public/arena.html`, os módulos em `public/arena/` (planta, terreno, relevo, água, floresta, espécies, nível de detalhe, construções, moldura, luz, câmera, minimapa, unidades, simulador, vida, modelos) e os modelos em `public/arena/modelos/`, e `scripts/foto-arena.mjs` (`--cam= --hora= --modo= --adiantar= --largura= --altura= --contar --js= --gpu`). A página aceita `?hora=`, `?cam=x,z,zoom`, `?modo=pesado`, `?adiantar=`, `?info=1`.
