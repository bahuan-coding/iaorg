# Mapa e motor: pedido da rodada 7

Para a mesma equipe de [`mapa.md`](mapa.md) (cinco papéis, com o roteirista, Opus). Leia antes: [`mapa.md`](mapa.md), a régua em [`mapa-voto.md`](mapa-voto.md), o pré-voto da rodada 6 em [`../votos/mapa-rodada-6.md`](../votos/mapa-rodada-6.md) e a comparação com a referência em [`../comparacao/LEIA.md`](../comparacao/LEIA.md), seção 1. **Não faça commit nem mexa em git.** Seus arquivos são os mesmos de `mapa.md`. Não toque em `public/arena/partida/`.

## Por que esta rodada é diferente

Seis rodadas acertaram a planta e a leitura de longe. A medida de máquina contra a referência do gênero mostra onde está a distância que resta, e não é nas correções pequenas: falta **detalhe fino de perto**, **foco**, **brilho com significado**, e **os escuros fecham**. Esta rodada ataca isso. É ela que vai ao júri, com a medida ao lado.

A medida barra nota alta sem lastro; ela não aprova nada sozinha. Subir um número com ruído, sem ganho na foto, reprova. Antes de cada item, abra a foto e diga o que um olho veria melhorar.

## Os itens, em ordem de ganho

1. **Chão com detalhe fino de perto (`AR-MAPA-044`, critérios 4 e 9).** Tufos de capim, seixos, rachas, manchas de uso, marcas de roda e de passo junto às rotas; folhas e raízes na beira da mata; cinza e ossos do lado adversário. Em instâncias e no sombreador do terreno, sem textura baixada. Alvo: nas vistas de zoom 3 ou mais (`f2`, `j5`), densidade de borda de 0,22 ou mais (hoje 0,153 e 0,228), sem perder a leitura a um quarto.
2. **Escuros que não fecham (`AR-MAPA-046`, critérios 3 e 8).** De dia, pixels com luminância abaixo de 0,08 em até 2% do quadro (hoje 7,1% na `f1` e 5,0% na `f5`). A mata do lado adversário tem leitura dentro do escuro: troncos claros, copa com luz de cima, chão que se vê entre as árvores. Na `f5`, contraste RMS de 0,16 ou mais (hoje 0,138). Continua gasta e fria; só deixa de ser mancha.
3. **Acentos de luz com significado (`AR-MAPA-045`, critério 8).** Fogo de tocha e de braseiro que ilumina o chão em volta; brilho nos cristais dos Núcleos, nas fontes e nas runas das covas; brasa viva do lado adversário. Alvo: pixels com luminância acima de 0,92 entre 0,1% e 0,5% do quadro (hoje 0,03%), todos em lugar com significado. Nenhum clarão estourado.
4. **Profundidade e foco (`AR-MAPA-047`, critérios 4 e 9).** Névoa leve nos cantos do quadro e além da borda; lugares cheios (base, cova, acampamento, travessia) ao lado de lugares calmos (miolo da mata, água funda). Alvo: desvio entre células de 0,09 ou mais nas vistas de luta (hoje 0,059 na `f11` e 0,071 na `j5`).
5. **As três correções da rodada 6.** A quina da escarpa calculada pela altura do degrau no sombreador, com mais contraste na rocha do nosso lado; baixio de espuma mais largo só debaixo das passagens de pedra, para se contarem a um quarto; contorno escuro no anel do cristal nosso e halo mais quente de dia.
6. **Orçamento.** Modo leve dentro de 600 chamadas de desenho e 600 mil triângulos em todas as vistas, com folga de 8% ou mais. O detalhe fino some com a distância (nada dele é desenhado no mapa inteiro).

## Conferência

- Servidor da pasta de trabalho na porta **4173** (não suba outro, não derrube). Fotos em `/hd/home/obra/iaorg-apoio/fotos/arena/r7/`.
- "Antes" (`r7-0-*`) das 24 vistas, com as medidas de `python3 -I scripts/medir-quadro.py <fotos>`. "Depois" (`r7-N-*`) das mesmas 24, com as mesmas câmeras e horas, as medidas e as montagens (`r7-cmp-*`).
- **Pelo menos quatro rodadas de foto e crítica.** Nada do que a rodada 6 deixou em 9,5 pode piorar: compare `f1`, `f1q`, `f2`, `f4`, `j2`, `j7` e `j8`.
- Console sem erro nem aviso.

## Resposta final

No formato da seção 10 de [`LEIA.md`](LEIA.md), curta. Grave o pré-voto em `docs/arena/votos/mapa-rodada-7.md`, com uma tabela das medidas de máquina, antes e depois, ao lado dos alvos. Uma ficha de observação por item que mudou de aparência.
