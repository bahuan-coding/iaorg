# Mapa e motor: pedido da rodada 8

Para a mesma equipe de [`mapa.md`](mapa.md) (cinco papéis, com o roteirista, Opus). **Não faça commit nem mexa em git.** Seus arquivos são os mesmos de `mapa.md`. Não toque em `public/arena/partida/`.

## O que aconteceu

O júri votou a rodada 7 e **reprovou: mediana 8,5, menor voto 8,0** ([`../votos/mapa-juri-rodada-7.md`](../votos/mapa-juri-rodada-7.md)). Os pré-votos da equipe vinham dando 9,0 a 9,25: de meio a um ponto acima do olho de fora. Planta, leitura de longe e as duas paletas ficaram entre 9,0 e 9,5. O que segura a nota é o acabamento de perto.

**Leia o voto do júri inteiro antes de tudo, abra as fotos que ele cita** (`/hd/home/obra/iaorg-apoio/fotos/arena/juri7/` e `r7/r7-3-*`) e conserte o que ele viu. Nesta rodada o pedido é o voto do júri: nada além dele.

## Os itens, na ordem do júri

1. **A mata do lado adversário (critério 6).** Hoje lê como pilha de lajes de pedra e ocupa metade do mapa. Copas que leiam como árvore vista de cima, com tronco e galho; trilhas internas mais claras que o chão da mata, que se achem de relance. Provas do júri: `r7-3-f12`, `juri7-a7`, `juri7-z3`.
2. **A noite e a virada do dia (critério 8).** Tirar o reticulado laranja da escarpa (a brasa das fendas vira linhas e pontos); a virada escurece sem clarear de novo às 18h00 e às 6h00; a noite deixa de ser um quadro só das 18h15 às 5h45 (a lua anda, a luz muda). Provas: `juri7-x2`, `juri7-x3`, `juri7-t1` a `t3`.
3. **Bordas de régua e peças mal assentadas (critérios 4, 5 e 7).** O terreno alto da base adversária acaba em linha reta; a água funda dos três vaus é um paralelogramo; o disco da cova de cima é cortado pelo barranco; o pavilhão branco é liso; a moldura vira caixa fora do 16:9. Provas: `r7-3-f5`, `juri7-x5`, `juri7-m5`, `juri7-m4`, `juri7-d2`.
4. **Barato e fora das três:** ao clicar na base adversária no minimapa, a câmera trava antes de centralizar e o Núcleo fica colado no placar (`r7-3-j11`).
5. **Todo outro defeito que o voto do júri aponta com foto**, na ordem em que ele aparece, enquanto couber sem estragar o que está bom.

## Conferência

- Servidor da pasta de trabalho na porta **4173** (não suba outro, não derrube). Fotos em `/hd/home/obra/iaorg-apoio/fotos/arena/r8/`.
- Para cada defeito: a foto do júri (antes) e a sua, **com a mesma câmera e a mesma hora** (depois), lado a lado (`r8-cmp-*`). Defeito sem par de fotos não conta como consertado.
- As 24 vistas de sempre de novo (`r8-N-*`), com a medida de máquina (`python3 -I scripts/medir-quadro.py`). Nada do que o júri deixou em 9,0 ou mais pode piorar.
- Console sem erro nem aviso. Modo leve: até 600 chamadas de desenho e 600 mil triângulos.
- Pelo menos quatro rodadas de foto e crítica.

## Pré-voto calibrado

O seu pré-voto parte das notas do júri, critério a critério. Um critério só sobe com o par de fotos que mostra o defeito consertado, e sobe no máximo meio ponto por defeito. Sem isso, a nota do critério é a do júri.

## Resposta final

No formato da seção 10 de [`LEIA.md`](LEIA.md), curta. Pré-voto em `docs/arena/votos/mapa-rodada-8.md`, com a tabela "defeito do júri → o que mudei → par de fotos". Uma ficha de observação por item.
