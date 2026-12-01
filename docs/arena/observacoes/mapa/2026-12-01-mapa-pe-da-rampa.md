# Ficha de observação: a faixa onde a pedra da rampa acaba

- **Tópico:** mapa
- **Quem observou:** o artista de terreno e vegetação, equipe do mapa, rodada 5
- **Data e hora:** 01/12/2026, 08h32 (conferida com `date`)

## Tela ou momento

`--cam=-62,62,2.6 --hora=14` (nossa base, vista `f4`). O recorte é a área 420×260 a partir de (900, 520), ampliada 2 vezes: o pé da rampa da rota de baixo.

## O que se viu

- Antes (rodada 4): sem a emenda reta da rodada 3, mas a pedra ainda acabava numa linha. As lajes paravam todas juntas, laje a laje, e a terra começava logo depois: uma faixa irregular de través na rota.
- Agora o fim da rampa tem três camadas por cima da pedra: o limite ondula em escala grande (ruído de 0,11), e não corre de través na rota; as lajes do pé ficam encardidas da cor da terra (até 50%); e manchas de terra trazida pelos pés cobrem as lajes por cima da junta.
- O que se vê: a pedra se desfaz em lajes cada vez mais sujas e cobertas, ao longo de vários metros. Não há uma linha onde ela acaba.

## Prova

- Antes: `/hd/home/obra/iaorg-apoio/fotos/arena/r5/r5-0-f4-nossa-base.png`. Depois: `r5-3-f4-nossa-base.png`. Recortes lado a lado: `r5-cmp-4-rampa.png`.
- Código: `public/arena/terreno.js`, bloco "Rodada 5: ainda sobrava uma faixa onde a pedra acabava".

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `equipes/mapa-voto.md` | 4. Terreno e chão | 9,5 | nenhuma emenda nem faixa no pé da rampa (`r5-cmp-4-rampa.png`); a moldura deles segue em escarpa |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | No alto da rampa, junto da praça, ainda há um trecho de cascalho claro mais liso que o resto. Não incomoda de longe; se o júri apontar, lajes ali também. | `AR-MAPA-009` |
