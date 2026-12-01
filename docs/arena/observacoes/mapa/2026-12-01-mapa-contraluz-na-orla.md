# Ficha de observação: contraluz só na orla, miolo verde no fim de tarde

- **Tópico:** mapa
- **Quem observou:** o artista de luz, equipe do mapa, rodada 6
- **Data e hora:** 01/12/2026, 10h25 (conferida com `date`)

## Tela ou momento

`--cam=-40,40,3 --hora=17.6` (vista `j5`, fim de tarde de perto) e `--hora=17.6` sem câmera (vista `f10`, mapa inteiro às 17h36). `node scripts/foto-arena.mjs --gpu --placa=nvidia --adiantar=75`.

## O que se viu

- Antes (rodada 5): todas as copas acendiam e ganhavam o banho dourado. Somado ao sol `#ffc27a`, o verde virava amarelo-oliva por igual. No mapa inteiro, a mata dos dois lados lia como outono.
- Agora cada árvore lê, pela própria posição, um mapa de orla (`lod.js`, `definirOrla`, montado pela floresta a partir das distâncias à rota, à trilha, às clareiras e à margem). Só as copas da orla ganham a borda acesa, em laranja (`#ff7430`), com banho quase nulo.
- No miolo da mata não há borda, e a cor da folha volta ao verde das 14h, um pouco mais fundo (`uFrio`, que `luz.js` acende só com o sol baixo).
- Capim e samambaias não ganham borda, só a correção de cor: antes eram tufos amarelos na beira da rota.
- A fim de tarde continua quente no chão, nas construções e no céu. O que mudou foi só a mata.

## Prova

- Antes e depois, mesma câmera e hora: `r6-cmp-1-contraluz-j5.png` (`r6-0-j5` → `r6-3-j5`) e `r6-cmp-1-contraluz-f10.png` (`r6-0-f10` → `r6-3-f10`), em `/hd/home/obra/iaorg-apoio/fotos/arena/r6/`.
- Rodadas intermediárias: `t1` a `t3` (`j5`, `f10`): banho forte demais (outono laranja) em `t2` e o ponto em `t3`.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `equipes/mapa-voto.md` | 8. Luz, sombra, dia e noite | 9,5 | o miolo lê verde e a orla acende em laranja do lado do sol (`r6-cmp-1-contraluz-f10.png`) |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Os pinheiros do pacote (atlas) ainda puxam um pouco para o oliva no miolo do canto de cima: tirar mais amarelo só deles. | `AR-MAPA-018` |
