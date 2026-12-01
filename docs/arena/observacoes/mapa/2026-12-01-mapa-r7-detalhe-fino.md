# Ficha de observação: detalhe fino do chão, das copas e da água de perto

- **Tópico:** mapa
- **Quem observou:** o artista técnico de terreno e vegetação, equipe do mapa, rodada 7
- **Data e hora:** 01/12/2026, 12h10 (conferida com `date`)

## Tela ou momento

`--cam=0,0,4.2 --hora=14` (`f2`) e `--cam=-40,40,3 --hora=17.6` (`j5`), `node scripts/foto-arena.mjs --gpu --placa=nvidia --adiantar=75`.

## O que se viu

- Antes: terra das rotas, areia, raso e copas lisos de perto (`r7-0-f2`).
- Agora, só quando o pixel do chão é menor que 0,2 unidade (some sozinho no mapa inteiro, pelo `fwidth`): sulcos de roda em dois pares, que somem e voltam; rachas de terra seca em placas; pegadas aos pares; seixos com sombra para o norte; cascalho (só abaixo de 0,09 por pixel); folhas em montes e raízes na beira da mata; cinza de borda rasgada e ossos raros do lado deles; marolas e gravetos na areia; líquen nas lajes; estrias na rocha (`terreno.js`, `detalheFino`).
- Copas da orla ganham tufos de borda firme, claros em cima e com meia-lua escura embaixo; no miolo da mata o efeito cai para 40% (`lod.js`).
- Água rasa: marolas que correm e cáusticas em fios claros no fundo; a água funda fica calma (`agua.js`).
- Tentativas descartadas: folhas em confete por igual (t1, liam como pétalas), cores não lineares (t1 e t2, pontos brancos), tufos de copa em mancha de camuflagem (t3).
- A `f2` não chegou ao alvo: a água e a areia ainda ocupam um terço do quadro com pouca borda.

## Prova

- `r7-cmp-1-chao-f2.png`, `r7-cmp-1-chao-f2-rota-nossa.png`, `r7-cmp-1-chao-f2-rota-deles.png`, `r7-cmp-1-chao-j5.png` em `/hd/home/obra/iaorg-apoio/fotos/arena/r7/`.
- Densidade de borda (`scripts/medir-quadro.py`): `f2` 0,153 → 0,185 (alvo 0,22); `j5` 0,228 → 0,236. A ¼ (`f1q`), retenção 0,903 → 0,905: a leitura de longe não caiu.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `equipes/mapa-voto.md` | 4. Terreno e chão | 9,5 | de perto o chão tem desenho, sem chuvisco no mapa inteiro (`r7-cmp-1-chao-f2-rota-nossa.png`) |
| `equipes/mapa-voto.md` | 9. Vida e detalhe | 9,5 | `f2` e `j5` têm o que olhar no chão; a `f2` ainda fica em 0,185 |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Raso do vau e areia: pegadas molhadas e a linha de espuma com bolhas desenhadas, para a `f2` chegar a 0,22 | `AR-MAPA-044` |
