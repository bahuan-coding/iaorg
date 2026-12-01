# Voto da equipe do mapa e do motor · rodada 1 (01/12/2026, madrugada)

Mediana **8,25** (mínimo para passar: 9,5 e nenhum voto abaixo de 9). **Não passou.** 7 rodadas de foto e crítica. Fotos em `/hd/home/obra/iaorg-apoio/fotos/arena/` (`final-1-mapa-inteiro.png` a `final-9-celular-390x844.png`; rodadas `r0-` a `r6-`). Nada gravado no git, nada público.

| Papel | Nota | Motivo |
|---|---|---|
| Diretor de arte de cenário | 8,0 | A planta e os dois lados leem de longe; as bases adversárias ficaram boas. A mata do nosso lado é um tapete de copas cônicas iguais, a grama está saturada, a moldura fora do mapa é pobre e as lanternas adversárias parecem frascos. |
| Artista de terreno e vegetação | 8,0 | Chão por pixel, vau, margens, capim e vento funcionam. Os barrancos da nossa base e os degraus da selva quase não aparecem na câmera do gênero; a mata se repete de perto. |
| Artista de luz | 8,5 | Dia e noite pelo relógio, sombra macia, noite legível, brilho só onde há significado. A fonte adversária é um roxo chapado, as sombras das árvores formam faixas pretas na base adversária e o fim de tarde não foi visto. |
| Engenheiro de renderização | 8,5 | Modo leve dentro do orçamento (158 chamadas, 596 mil triângulos), com margem de só 1%; pico de 1,1 milhão de triângulos ao refazer a sombra; nenhum fps medido em placa de vídeo. |

## Medidas (Chrome sem tela, renderização por software)

Leve, mapa inteiro, 1600×900: 158 chamadas, 596 mil triângulos. Quadro que refaz a sombra: 252 e 1,10 milhão. Pesado: 265 e 1,34 milhão. Carrega em cerca de 5,5 s, console sem erros. Modelos copiados: 3,39 MB (teto 4 MB).

## O que NÃO ficou pronto

- A torre que cai: cai na simulação e no minimapa, mas o modelo continua de pé (falta trocar pela ruína).
- Desempenho real: nada medido em placa de vídeo.
- Pico de sombra acima do orçamento.
- Fim de tarde não fotografado.
- Encontros no meio da rota com poucas tropas, e tropas pequenas.
- Lanternas adversárias parecem frascos roxos.
- Celular em pé (390×844): a câmera começa de perto e a borda do mapa mostra faixas escuras em cima e embaixo.

## As três correções que mais sobem a nota

1. **Vegetação:** misturar espécies de verdade (copas redondas, arbustos de borda) e pôr sub-bosque na beira das rotas e trilhas. Hoje 97% das árvores do nosso lado são o mesmo modelo cônico.
2. **Relevo legível:** vestir barrancos e rampas com paredões e rochas, escurecer o pé do barranco e marcar a borda das rampas, para o terreno alto e os degraus da selva aparecerem na câmera inclinada.
3. **Luz, cor e pico de sombra:** baixar a saturação da grama e da fonte adversária, clarear as sombras das árvores, fotografar o fim de tarde e acabar com o pico de sombra (sombra só das construções, ou em cascata); depois medir fps em placa de vídeo de verdade.

## O que existe (arquivos novos, sem commit)

`public/arena.html`, os módulos e modelos em `public/arena/` (planta, terreno, água, floresta, construções, luz, câmera, minimapa, unidades, simulador, modelos) e `scripts/foto-arena.mjs` (`--cam= --hora= --modo= --adiantar= --contar`). A página aceita `?hora=`, `?cam=x,z,zoom`, `?modo=pesado`, `?adiantar=`, `?info=1`. O servidor da pasta de trabalho (porta 4173, `scripts/mundo-dev.mjs`) serve `public/` direto do disco, sem cache.
