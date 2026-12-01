# Medidas: quadros da Arena contra Dota 2

Só números e nomes de arquivo. Ferramenta: `scripts/medir-quadro.py`. Quadros nossos: `/hd/home/obra/iaorg-apoio/fotos/arena/r5/r5-3-*.png` (oito, listados em `/hd/home/obra/iaorg-apoio/comparacao/nosso/`, 1600x900). Referência: oito capturas oficiais da loja Steam do Dota 2 em 1920x1080 (`/hd/home/obra/iaorg-apoio/comparacao/ref/dota2/dota2-01..07,10.png`; URLs em `ref/LEIA.txt`). A segunda referência não foi obtida (ver Limites).

## Como reproduzir

```
C=/hd/home/obra/iaorg-apoio/comparacao
python3 -I scripts/medir-quadro.py --relatorio --nosso="$C/nosso/*.png" --ref=dota2:"$C/ref/dota2/*.png" --recorte-ref=0.15,0.12,1,0.84
```

Um quadro avulso (JSON e tabela): `python3 -I scripts/medir-quadro.py [--recorte=x0,y0,x1,y1] quadro.png ...`.
Cada imagem é levada a 1600 de largura antes de medir. Definições das medidas no cabeçalho do script.
Colunas: "dota2" = quadro inteiro; "dota2 (sem interface)" = recorte `0.15,0.12,1,0.84` (tira o minimapa à esquerda, a barra de heróis no topo e a barra de habilidades e itens embaixo; ficam barras de vida, textos de efeito e efeitos de combate). Os quadros nossos entram sempre inteiros. Razão = mediana nossa / mediana da referência. Saídas brutas: `/hd/home/obra/iaorg-apoio/comparacao/saidas/` (`relatorio.md`, `medidas.json`).

## Limites da medida

- Capturas de loja são quadros escolhidos pela empresa: interface, barras de vida, textos e efeitos de combate (feitiços, brilho, partículas) estão nelas e contam nas bordas, na saturação e nos claros.
- Os nossos quadros ainda não têm interface nem efeitos de combate.
- Os enquadramentos diferem (câmera, distância, o que aparece em cada quadro); oito quadros de cada lado é amostra pequena e a mediana de oito move com um quadro.
- As referências vêm de JPEG de loja reamostrado a 1600 de largura; os nossos, de PNG a 1600x900. A compressão mexe nas bordas finas.
- O recorte sem interface é um retângulo fixo, não uma máscara: tira a moldura, não os textos e barras que ficam dentro do cenário.
- Segunda referência (jogo de três rotas): não obtida. Em League of Legends (site oficial, Wild Rift, 183 imagens 16:9 do site) só havia arte de campeões, ícones e Teamfight Tactics, nenhum quadro de partida. Deadlock e SMITE 2 (lojas Steam) foram baixados e descartados: interiores escuros e arte promocional com marca d'água em terceira pessoa. A instalação local do Dota 2 só tem ícones de ferramentas, sem tela de jogo.

## Cinco linhas

1. Acima: pixels muito escuros 2,35x (4,2% contra 1,8%; 5,08x contra o cenário sem interface), retenção a 1/4 1,36x (0,71 contra 0,52), células vazias 1,67x (1,7% contra 1,0%), saturação 1,15x.
2. Abaixo: desvio entre células 0,65x (0,072 contra 0,111; 0,75x sem interface) e densidade de borda 0,86x (0,203 contra 0,235; 0,91x sem interface).
3. Abaixo: pixels muito claros 0,12x (0,04% contra 0,30%) e luminância p5 0,81x (0,090 contra 0,111).
4. Dentro de 5%: contraste RMS 1,04x, colorfulness 1,01x, luminância p95 1,04x, entropia de matiz 0,96x; luminância média 0,93x.
5. A medida que mais separa os dois conjuntos é a retenção a 1/4 (0,71 contra 0,52, igual com ou sem interface): o detalhe das referências perde mais ao reduzir a imagem a um quarto do que o dos nossos quadros.


## Tabelas

### Resumo das medianas

| medida | nossa (mediana) | dota2 (mediana) | dota2 (sem interface) (mediana) | razão / dota2 | razão / dota2 (sem interface) |
|---|---|---|---|---|---|
| luminância média | 0.3235 | 0.3461 | 0.3707 | 0.93 | 0.87 |
| luminância p5 | 0.0900 | 0.1105 | 0.1208 | 0.81 | 0.74 |
| luminância p95 | 0.6713 | 0.6428 | 0.6501 | 1.04 | 1.03 |
| contraste RMS | 0.1841 | 0.1775 | 0.1747 | 1.04 | 1.05 |
| saturação média | 0.4058 | 0.3540 | 0.3656 | 1.15 | 1.11 |
| colorfulness (H-S) | 47.0073 | 46.4974 | 45.0921 | 1.01 | 1.04 |
| densidade de borda (Sobel) | 0.2030 | 0.2353 | 0.2237 | 0.86 | 0.91 |
| células vazias 16x9 (fração) | 0.0174 | 0.0104 | 0.0139 | 1.67 | 1.25 |
| desvio entre células 16x9 | 0.0720 | 0.1113 | 0.0958 | 0.65 | 0.75 |
| retenção a 1/4 | 0.7131 | 0.5228 | 0.5238 | 1.36 | 1.36 |
| entropia de matiz (bits) | 4.1200 | 4.2705 | 4.1863 | 0.96 | 0.98 |
| pixels < 0,08 (fração) | 0.0424 | 0.0180 | 0.0083 | 2.35 | 5.08 |
| pixels > 0,92 (fração) | 0.0004 | 0.0030 | 0.0030 | 0.12 | 0.12 |

#### luminância média

| quadro | valor |
|---|---|
| nosso: r5-3-f1-mapa-inteiro.png | 0.2913 |
| nosso: r5-3-f11-zoom-medio.png | 0.3527 |
| nosso: r5-3-f2-rota-do-meio.png | 0.3949 |
| nosso: r5-3-f4-nossa-base.png | 0.4270 |
| nosso: r5-3-f5-base-adversaria.png | 0.2394 |
| nosso: r5-3-f7-noite.png | 0.1242 |
| nosso: r5-3-j13-partida-avancada.png | 0.2942 |
| nosso: r5-3-j5-fim-de-tarde-perto.png | 0.4742 |
| **mediana nosso** | **0.3235** |
| dota2: dota2-01.png | 0.3450 |
| dota2: dota2-02.png | 0.2829 |
| dota2: dota2-03.png | 0.3473 |
| dota2: dota2-04.png | 0.4031 |
| dota2: dota2-05.png | 0.2755 |
| dota2: dota2-06.png | 0.4115 |
| dota2: dota2-07.png | 0.3218 |
| dota2: dota2-10.png | 0.4018 |
| **mediana dota2** | **0.3461** |
| dota2 (sem interface): dota2-01.png | 0.3557 |
| dota2 (sem interface): dota2-02.png | 0.2809 |
| dota2 (sem interface): dota2-03.png | 0.3857 |
| dota2 (sem interface): dota2-04.png | 0.4206 |
| dota2 (sem interface): dota2-05.png | 0.2488 |
| dota2 (sem interface): dota2-06.png | 0.4670 |
| dota2 (sem interface): dota2-07.png | 0.3467 |
| dota2 (sem interface): dota2-10.png | 0.4403 |
| **mediana dota2 (sem interface)** | **0.3707** |
| **razão nossa / dota2** | **0.93** |
| **razão nossa / dota2 (sem interface)** | **0.87** |

#### luminância p5

| quadro | valor |
|---|---|
| nosso: r5-3-f1-mapa-inteiro.png | 0.0677 |
| nosso: r5-3-f11-zoom-medio.png | 0.1075 |
| nosso: r5-3-f2-rota-do-meio.png | 0.1287 |
| nosso: r5-3-f4-nossa-base.png | 0.1010 |
| nosso: r5-3-f5-base-adversaria.png | 0.0790 |
| nosso: r5-3-f7-noite.png | 0.0118 |
| nosso: r5-3-j13-partida-avancada.png | 0.0677 |
| nosso: r5-3-j5-fim-de-tarde-perto.png | 0.1321 |
| **mediana nosso** | **0.0900** |
| dota2: dota2-01.png | 0.1101 |
| dota2: dota2-02.png | 0.1056 |
| dota2: dota2-03.png | 0.1127 |
| dota2: dota2-04.png | 0.1331 |
| dota2: dota2-05.png | 0.1070 |
| dota2: dota2-06.png | 0.1333 |
| dota2: dota2-07.png | 0.1048 |
| dota2: dota2-10.png | 0.1108 |
| **mediana dota2** | **0.1105** |
| dota2 (sem interface): dota2-01.png | 0.1285 |
| dota2 (sem interface): dota2-02.png | 0.1121 |
| dota2 (sem interface): dota2-03.png | 0.1191 |
| dota2 (sem interface): dota2-04.png | 0.1533 |
| dota2 (sem interface): dota2-05.png | 0.1104 |
| dota2 (sem interface): dota2-06.png | 0.1638 |
| dota2 (sem interface): dota2-07.png | 0.1104 |
| dota2 (sem interface): dota2-10.png | 0.1224 |
| **mediana dota2 (sem interface)** | **0.1208** |
| **razão nossa / dota2** | **0.81** |
| **razão nossa / dota2 (sem interface)** | **0.74** |

#### luminância p95

| quadro | valor |
|---|---|
| nosso: r5-3-f1-mapa-inteiro.png | 0.6607 |
| nosso: r5-3-f11-zoom-medio.png | 0.6698 |
| nosso: r5-3-f2-rota-do-meio.png | 0.7076 |
| nosso: r5-3-f4-nossa-base.png | 0.7895 |
| nosso: r5-3-f5-base-adversaria.png | 0.5396 |
| nosso: r5-3-f7-noite.png | 0.3852 |
| nosso: r5-3-j13-partida-avancada.png | 0.6728 |
| nosso: r5-3-j5-fim-de-tarde-perto.png | 0.7521 |
| **mediana nosso** | **0.6713** |
| dota2: dota2-01.png | 0.6102 |
| dota2: dota2-02.png | 0.4583 |
| dota2: dota2-03.png | 0.6440 |
| dota2: dota2-04.png | 0.6915 |
| dota2: dota2-05.png | 0.5317 |
| dota2: dota2-06.png | 0.7856 |
| dota2: dota2-07.png | 0.6415 |
| dota2: dota2-10.png | 0.6915 |
| **mediana dota2** | **0.6428** |
| dota2 (sem interface): dota2-01.png | 0.6397 |
| dota2 (sem interface): dota2-02.png | 0.4430 |
| dota2 (sem interface): dota2-03.png | 0.6605 |
| dota2 (sem interface): dota2-04.png | 0.6392 |
| dota2 (sem interface): dota2-05.png | 0.4874 |
| dota2 (sem interface): dota2-06.png | 0.8292 |
| dota2 (sem interface): dota2-07.png | 0.6645 |
| dota2 (sem interface): dota2-10.png | 0.7012 |
| **mediana dota2 (sem interface)** | **0.6501** |
| **razão nossa / dota2** | **1.04** |
| **razão nossa / dota2 (sem interface)** | **1.03** |

#### contraste RMS

| quadro | valor |
|---|---|
| nosso: r5-3-f1-mapa-inteiro.png | 0.1823 |
| nosso: r5-3-f11-zoom-medio.png | 0.1829 |
| nosso: r5-3-f2-rota-do-meio.png | 0.1863 |
| nosso: r5-3-f4-nossa-base.png | 0.2183 |
| nosso: r5-3-f5-base-adversaria.png | 0.1257 |
| nosso: r5-3-f7-noite.png | 0.1275 |
| nosso: r5-3-j13-partida-avancada.png | 0.1853 |
| nosso: r5-3-j5-fim-de-tarde-perto.png | 0.1865 |
| **mediana nosso** | **0.1841** |
| dota2: dota2-01.png | 0.1665 |
| dota2: dota2-02.png | 0.1218 |
| dota2: dota2-03.png | 0.1795 |
| dota2: dota2-04.png | 0.1776 |
| dota2: dota2-05.png | 0.1378 |
| dota2: dota2-06.png | 0.2088 |
| dota2: dota2-07.png | 0.1774 |
| dota2: dota2-10.png | 0.1988 |
| **mediana dota2** | **0.1775** |
| dota2 (sem interface): dota2-01.png | 0.1669 |
| dota2 (sem interface): dota2-02.png | 0.1086 |
| dota2 (sem interface): dota2-03.png | 0.1825 |
| dota2 (sem interface): dota2-04.png | 0.1545 |
| dota2 (sem interface): dota2-05.png | 0.1149 |
| dota2 (sem interface): dota2-06.png | 0.2083 |
| dota2 (sem interface): dota2-07.png | 0.1887 |
| dota2 (sem interface): dota2-10.png | 0.1940 |
| **mediana dota2 (sem interface)** | **0.1747** |
| **razão nossa / dota2** | **1.04** |
| **razão nossa / dota2 (sem interface)** | **1.05** |

#### saturação média

| quadro | valor |
|---|---|
| nosso: r5-3-f1-mapa-inteiro.png | 0.4058 |
| nosso: r5-3-f11-zoom-medio.png | 0.3963 |
| nosso: r5-3-f2-rota-do-meio.png | 0.4058 |
| nosso: r5-3-f4-nossa-base.png | 0.5160 |
| nosso: r5-3-f5-base-adversaria.png | 0.2227 |
| nosso: r5-3-f7-noite.png | 0.6656 |
| nosso: r5-3-j13-partida-avancada.png | 0.4036 |
| nosso: r5-3-j5-fim-de-tarde-perto.png | 0.5582 |
| **mediana nosso** | **0.4058** |
| dota2: dota2-01.png | 0.4111 |
| dota2: dota2-02.png | 0.1951 |
| dota2: dota2-03.png | 0.3862 |
| dota2: dota2-04.png | 0.3449 |
| dota2: dota2-05.png | 0.2880 |
| dota2: dota2-06.png | 0.2962 |
| dota2: dota2-07.png | 0.3630 |
| dota2: dota2-10.png | 0.3717 |
| **mediana dota2** | **0.3540** |
| dota2 (sem interface): dota2-01.png | 0.4618 |
| dota2 (sem interface): dota2-02.png | 0.1763 |
| dota2 (sem interface): dota2-03.png | 0.3936 |
| dota2 (sem interface): dota2-04.png | 0.3696 |
| dota2 (sem interface): dota2-05.png | 0.2765 |
| dota2 (sem interface): dota2-06.png | 0.2727 |
| dota2 (sem interface): dota2-07.png | 0.3615 |
| dota2 (sem interface): dota2-10.png | 0.3708 |
| **mediana dota2 (sem interface)** | **0.3656** |
| **razão nossa / dota2** | **1.15** |
| **razão nossa / dota2 (sem interface)** | **1.11** |

#### colorfulness (H-S)

| quadro | valor |
|---|---|
| nosso: r5-3-f1-mapa-inteiro.png | 43.9087 |
| nosso: r5-3-f11-zoom-medio.png | 50.1058 |
| nosso: r5-3-f2-rota-do-meio.png | 53.9162 |
| nosso: r5-3-f4-nossa-base.png | 56.2172 |
| nosso: r5-3-f5-base-adversaria.png | 29.1488 |
| nosso: r5-3-f7-noite.png | 32.1590 |
| nosso: r5-3-j13-partida-avancada.png | 43.2841 |
| nosso: r5-3-j5-fim-de-tarde-perto.png | 66.0594 |
| **mediana nosso** | **47.0073** |
| dota2: dota2-01.png | 71.5538 |
| dota2: dota2-02.png | 25.0857 |
| dota2: dota2-03.png | 46.0929 |
| dota2: dota2-04.png | 47.6423 |
| dota2: dota2-05.png | 34.2480 |
| dota2: dota2-06.png | 41.5981 |
| dota2: dota2-07.png | 46.9019 |
| dota2: dota2-10.png | 49.6744 |
| **mediana dota2** | **46.4974** |
| dota2 (sem interface): dota2-01.png | 83.4159 |
| dota2 (sem interface): dota2-02.png | 20.0204 |
| dota2 (sem interface): dota2-03.png | 44.3319 |
| dota2 (sem interface): dota2-04.png | 45.8523 |
| dota2 (sem interface): dota2-05.png | 32.0738 |
| dota2 (sem interface): dota2-06.png | 40.4283 |
| dota2 (sem interface): dota2-07.png | 48.2980 |
| dota2 (sem interface): dota2-10.png | 48.4827 |
| **mediana dota2 (sem interface)** | **45.0921** |
| **razão nossa / dota2** | **1.01** |
| **razão nossa / dota2 (sem interface)** | **1.04** |

#### densidade de borda (Sobel)

| quadro | valor |
|---|---|
| nosso: r5-3-f1-mapa-inteiro.png | 0.2351 |
| nosso: r5-3-f11-zoom-medio.png | 0.2080 |
| nosso: r5-3-f2-rota-do-meio.png | 0.1471 |
| nosso: r5-3-f4-nossa-base.png | 0.1980 |
| nosso: r5-3-f5-base-adversaria.png | 0.1483 |
| nosso: r5-3-f7-noite.png | 0.1427 |
| nosso: r5-3-j13-partida-avancada.png | 0.2351 |
| nosso: r5-3-j5-fim-de-tarde-perto.png | 0.2703 |
| **mediana nosso** | **0.2030** |
| dota2: dota2-01.png | 0.1922 |
| dota2: dota2-02.png | 0.1699 |
| dota2: dota2-03.png | 0.2426 |
| dota2: dota2-04.png | 0.2414 |
| dota2: dota2-05.png | 0.1492 |
| dota2: dota2-06.png | 0.2525 |
| dota2: dota2-07.png | 0.2295 |
| dota2: dota2-10.png | 0.2410 |
| **mediana dota2** | **0.2353** |
| dota2 (sem interface): dota2-01.png | 0.1788 |
| dota2 (sem interface): dota2-02.png | 0.1546 |
| dota2 (sem interface): dota2-03.png | 0.2439 |
| dota2 (sem interface): dota2-04.png | 0.2393 |
| dota2 (sem interface): dota2-05.png | 0.1254 |
| dota2 (sem interface): dota2-06.png | 0.2553 |
| dota2 (sem interface): dota2-07.png | 0.2084 |
| dota2 (sem interface): dota2-10.png | 0.2390 |
| **mediana dota2 (sem interface)** | **0.2237** |
| **razão nossa / dota2** | **0.86** |
| **razão nossa / dota2 (sem interface)** | **0.91** |

#### células vazias 16x9 (fração)

| quadro | valor |
|---|---|
| nosso: r5-3-f1-mapa-inteiro.png | 0.0347 |
| nosso: r5-3-f11-zoom-medio.png | 0.0000 |
| nosso: r5-3-f2-rota-do-meio.png | 0.0278 |
| nosso: r5-3-f4-nossa-base.png | 0.0000 |
| nosso: r5-3-f5-base-adversaria.png | 0.0069 |
| nosso: r5-3-f7-noite.png | 0.0417 |
| nosso: r5-3-j13-partida-avancada.png | 0.0347 |
| nosso: r5-3-j5-fim-de-tarde-perto.png | 0.0000 |
| **mediana nosso** | **0.0174** |
| dota2: dota2-01.png | 0.0139 |
| dota2: dota2-02.png | 0.0208 |
| dota2: dota2-03.png | 0.0069 |
| dota2: dota2-04.png | 0.0000 |
| dota2: dota2-05.png | 0.0208 |
| dota2: dota2-06.png | 0.0833 |
| dota2: dota2-07.png | 0.0000 |
| dota2: dota2-10.png | 0.0000 |
| **mediana dota2** | **0.0104** |
| dota2 (sem interface): dota2-01.png | 0.0000 |
| dota2 (sem interface): dota2-02.png | 0.0139 |
| dota2 (sem interface): dota2-03.png | 0.0139 |
| dota2 (sem interface): dota2-04.png | 0.0000 |
| dota2 (sem interface): dota2-05.png | 0.0208 |
| dota2 (sem interface): dota2-06.png | 0.0278 |
| dota2 (sem interface): dota2-07.png | 0.0000 |
| dota2 (sem interface): dota2-10.png | 0.0139 |
| **mediana dota2 (sem interface)** | **0.0139** |
| **razão nossa / dota2** | **1.67** |
| **razão nossa / dota2 (sem interface)** | **1.25** |

#### desvio entre células 16x9

| quadro | valor |
|---|---|
| nosso: r5-3-f1-mapa-inteiro.png | 0.0926 |
| nosso: r5-3-f11-zoom-medio.png | 0.0560 |
| nosso: r5-3-f2-rota-do-meio.png | 0.0657 |
| nosso: r5-3-f4-nossa-base.png | 0.0768 |
| nosso: r5-3-f5-base-adversaria.png | 0.0615 |
| nosso: r5-3-f7-noite.png | 0.0818 |
| nosso: r5-3-j13-partida-avancada.png | 0.0903 |
| nosso: r5-3-j5-fim-de-tarde-perto.png | 0.0671 |
| **mediana nosso** | **0.0720** |
| dota2: dota2-01.png | 0.0940 |
| dota2: dota2-02.png | 0.1051 |
| dota2: dota2-03.png | 0.0935 |
| dota2: dota2-04.png | 0.1176 |
| dota2: dota2-05.png | 0.1119 |
| dota2: dota2-06.png | 0.1162 |
| dota2: dota2-07.png | 0.1193 |
| dota2: dota2-10.png | 0.1107 |
| **mediana dota2** | **0.1113** |
| dota2 (sem interface): dota2-01.png | 0.0706 |
| dota2 (sem interface): dota2-02.png | 0.0832 |
| dota2 (sem interface): dota2-03.png | 0.0952 |
| dota2 (sem interface): dota2-04.png | 0.1320 |
| dota2 (sem interface): dota2-05.png | 0.0818 |
| dota2 (sem interface): dota2-06.png | 0.0969 |
| dota2 (sem interface): dota2-07.png | 0.1232 |
| dota2 (sem interface): dota2-10.png | 0.0964 |
| **mediana dota2 (sem interface)** | **0.0958** |
| **razão nossa / dota2** | **0.65** |
| **razão nossa / dota2 (sem interface)** | **0.75** |

#### retenção a 1/4

| quadro | valor |
|---|---|
| nosso: r5-3-f1-mapa-inteiro.png | 0.6615 |
| nosso: r5-3-f11-zoom-medio.png | 0.7316 |
| nosso: r5-3-f2-rota-do-meio.png | 0.7900 |
| nosso: r5-3-f4-nossa-base.png | 0.7318 |
| nosso: r5-3-f5-base-adversaria.png | 0.6945 |
| nosso: r5-3-f7-noite.png | 0.6504 |
| nosso: r5-3-j13-partida-avancada.png | 0.6658 |
| nosso: r5-3-j5-fim-de-tarde-perto.png | 0.7425 |
| **mediana nosso** | **0.7131** |
| dota2: dota2-01.png | 0.5612 |
| dota2: dota2-02.png | 0.5248 |
| dota2: dota2-03.png | 0.5141 |
| dota2: dota2-04.png | 0.5194 |
| dota2: dota2-05.png | 0.5700 |
| dota2: dota2-06.png | 0.5403 |
| dota2: dota2-07.png | 0.5208 |
| dota2: dota2-10.png | 0.5106 |
| **mediana dota2** | **0.5228** |
| dota2 (sem interface): dota2-01.png | 0.5851 |
| dota2 (sem interface): dota2-02.png | 0.5298 |
| dota2 (sem interface): dota2-03.png | 0.5178 |
| dota2 (sem interface): dota2-04.png | 0.4934 |
| dota2 (sem interface): dota2-05.png | 0.5890 |
| dota2 (sem interface): dota2-06.png | 0.5491 |
| dota2 (sem interface): dota2-07.png | 0.5133 |
| dota2 (sem interface): dota2-10.png | 0.5083 |
| **mediana dota2 (sem interface)** | **0.5238** |
| **razão nossa / dota2** | **1.36** |
| **razão nossa / dota2 (sem interface)** | **1.36** |

#### entropia de matiz (bits)

| quadro | valor |
|---|---|
| nosso: r5-3-f1-mapa-inteiro.png | 4.3779 |
| nosso: r5-3-f11-zoom-medio.png | 4.4186 |
| nosso: r5-3-f2-rota-do-meio.png | 4.3064 |
| nosso: r5-3-f4-nossa-base.png | 3.3966 |
| nosso: r5-3-f5-base-adversaria.png | 3.9336 |
| nosso: r5-3-f7-noite.png | 3.5109 |
| nosso: r5-3-j13-partida-avancada.png | 4.3670 |
| nosso: r5-3-j5-fim-de-tarde-perto.png | 3.4344 |
| **mediana nosso** | **4.1200** |
| dota2: dota2-01.png | 4.3038 |
| dota2: dota2-02.png | 4.1986 |
| dota2: dota2-03.png | 4.2373 |
| dota2: dota2-04.png | 4.4561 |
| dota2: dota2-05.png | 4.0944 |
| dota2: dota2-06.png | 4.6225 |
| dota2: dota2-07.png | 4.4648 |
| dota2: dota2-10.png | 4.0407 |
| **mediana dota2** | **4.2705** |
| dota2 (sem interface): dota2-01.png | 4.0102 |
| dota2 (sem interface): dota2-02.png | 4.1861 |
| dota2 (sem interface): dota2-03.png | 3.9678 |
| dota2 (sem interface): dota2-04.png | 4.1980 |
| dota2 (sem interface): dota2-05.png | 4.1864 |
| dota2 (sem interface): dota2-06.png | 4.5212 |
| dota2 (sem interface): dota2-07.png | 4.3788 |
| dota2 (sem interface): dota2-10.png | 3.6908 |
| **mediana dota2 (sem interface)** | **4.1863** |
| **razão nossa / dota2** | **0.96** |
| **razão nossa / dota2 (sem interface)** | **0.98** |

#### pixels < 0,08 (fração)

| quadro | valor |
|---|---|
| nosso: r5-3-f1-mapa-inteiro.png | 0.0695 |
| nosso: r5-3-f11-zoom-medio.png | 0.0274 |
| nosso: r5-3-f2-rota-do-meio.png | 0.0192 |
| nosso: r5-3-f4-nossa-base.png | 0.0336 |
| nosso: r5-3-f5-base-adversaria.png | 0.0512 |
| nosso: r5-3-f7-noite.png | 0.5185 |
| nosso: r5-3-j13-partida-avancada.png | 0.0689 |
| nosso: r5-3-j5-fim-de-tarde-perto.png | 0.0195 |
| **mediana nosso** | **0.0424** |
| dota2: dota2-01.png | 0.0206 |
| dota2: dota2-02.png | 0.0202 |
| dota2: dota2-03.png | 0.0120 |
| dota2: dota2-04.png | 0.0103 |
| dota2: dota2-05.png | 0.0182 |
| dota2: dota2-06.png | 0.0107 |
| dota2: dota2-07.png | 0.0179 |
| dota2: dota2-10.png | 0.0195 |
| **mediana dota2** | **0.0180** |
| dota2 (sem interface): dota2-01.png | 0.0112 |
| dota2 (sem interface): dota2-02.png | 0.0143 |
| dota2 (sem interface): dota2-03.png | 0.0070 |
| dota2 (sem interface): dota2-04.png | 0.0037 |
| dota2 (sem interface): dota2-05.png | 0.0090 |
| dota2 (sem interface): dota2-06.png | 0.0024 |
| dota2 (sem interface): dota2-07.png | 0.0077 |
| dota2 (sem interface): dota2-10.png | 0.0147 |
| **mediana dota2 (sem interface)** | **0.0083** |
| **razão nossa / dota2** | **2.35** |
| **razão nossa / dota2 (sem interface)** | **5.08** |

#### pixels > 0,92 (fração)

| quadro | valor |
|---|---|
| nosso: r5-3-f1-mapa-inteiro.png | 0.0003 |
| nosso: r5-3-f11-zoom-medio.png | 0.0004 |
| nosso: r5-3-f2-rota-do-meio.png | 0.0004 |
| nosso: r5-3-f4-nossa-base.png | 0.0004 |
| nosso: r5-3-f5-base-adversaria.png | 0.0002 |
| nosso: r5-3-f7-noite.png | 0.0004 |
| nosso: r5-3-j13-partida-avancada.png | 0.0003 |
| nosso: r5-3-j5-fim-de-tarde-perto.png | 0.0004 |
| **mediana nosso** | **0.0004** |
| dota2: dota2-01.png | 0.0033 |
| dota2: dota2-02.png | 0.0015 |
| dota2: dota2-03.png | 0.0020 |
| dota2: dota2-04.png | 0.0087 |
| dota2: dota2-05.png | 0.0013 |
| dota2: dota2-06.png | 0.0144 |
| dota2: dota2-07.png | 0.0027 |
| dota2: dota2-10.png | 0.0041 |
| **mediana dota2** | **0.0030** |
| dota2 (sem interface): dota2-01.png | 0.0044 |
| dota2 (sem interface): dota2-02.png | 0.0012 |
| dota2 (sem interface): dota2-03.png | 0.0023 |
| dota2 (sem interface): dota2-04.png | 0.0026 |
| dota2 (sem interface): dota2-05.png | 0.0009 |
| dota2 (sem interface): dota2-06.png | 0.0196 |
| dota2 (sem interface): dota2-07.png | 0.0034 |
| dota2 (sem interface): dota2-10.png | 0.0052 |
| **mediana dota2 (sem interface)** | **0.0030** |
| **razão nossa / dota2** | **0.12** |
| **razão nossa / dota2 (sem interface)** | **0.12** |
