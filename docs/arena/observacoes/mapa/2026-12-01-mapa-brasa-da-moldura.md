# Ficha de observação: a brasa da moldura deles, de longe

- **Tópico:** mapa
- **Quem observou:** o artista de luz, equipe do mapa, rodada 5
- **Data e hora:** 01/12/2026, 08h34 (conferida com `date`)

## Tela ou momento

`--cam=60,-60,2.6 --hora=22` (base adversária à noite, vista `j4` do júri), a 1600×900. O recorte é a faixa da direita, 500×900 a partir de (1100, 0), onde começa a moldura.

## O que se viu

- Antes (rodada 4): a brasa aparecia, mas como riscos finos e pontos duros, soltos por igual. A 1600 px liam como faísca solta, não como brasa.
- Agora a brasa é um leito: um miolo quente pequeno (laranja), um halo largo de rocha aquecida (vermelho fundo) e os focos juntos em grupos, com trechos apagados entre um grupo e outro. Vale para as fendas dos paredões de fora (`moldura.js`) e para as covas acesas e rachas da encosta (`terreno.js`).
- A cor da emissão muda do miolo para o halo: deixou de ser uma cor só.
- De dia a brasa continua quase nada: a emissão é 5% da noite na moldura e 3% no terreno, e a cor de rocha aquecida cai para metade (a primeira versão desta rodada deixava pontos laranja visíveis de dia, em `r5-2-j8-canto-baixo.png`; foi corrigido antes das fotos finais).

## Prova

- Antes: `/hd/home/obra/iaorg-apoio/fotos/arena/r5/r5-0-j4-noite-deles.png`. Depois: `r5-3-j4-noite-deles.png`. Faixa da direita lado a lado: `r5-cmp-5-brasa.png`.
- Noite do mapa inteiro: `r5-0-f7-noite.png` → `r5-3-f7-noite.png`.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `equipes/mapa-voto.md` | 8. Luz, sombra, dia e noite | 9,0 | a brasa lê como brasa (`r5-cmp-5-brasa.png`), mas a contraluz do fim de tarde continua discreta |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Contraluz do fim de tarde mais forte nas copas da beira das rotas (hoje é uma borda fina). | `AR-MAPA-018` |
| 2 | Algumas rachas acesas ainda saem como risco comprido. Se o júri apontar, encurtar o trecho aceso. | `AR-MAPA-018` |
