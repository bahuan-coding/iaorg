# Ficha de observação: o quartel feito por código ao lado das peças prontas

- **Tópico:** mapa
- **Quem observou:** o diretor de arte de cenário, equipe do mapa, rodada 5
- **Data e hora:** 01/12/2026, 08h28 (conferida com `date`)

## Tela ou momento

`--cam=-72,52,5 --hora=14` (saída da rota de cima na nossa base, vista `j7` do júri) e `--cam=-62,62,2.6 --hora=14` (nossa base, `f4`). O recorte de perto é a área 560×380 a partir de (330, 280) da `j7`, ampliada 1,8 vez.

## O que se viu

- Antes (rodada 4): o quartel de espada era uma caixa de reboco com telhado de quatro faixas, uma porta e duas janelas. De cima, o que a câmera mais vê, era um telhado liso ao lado do castelo e das torres, que têm ameias, vigas, janelas e telhas.
- Agora o quartel tem o mesmo vocabulário das peças em volta: embasamento com cunhais, barra de pedra, enxaimel com mãos-francesas nos oitões, janelas com folhas abertas, chaminé com capelo, escudos do time na fachada, porta de duas folhas com ferragem, ameias e lanternas no portão, flâmula sobre o portão. No telhado, seis fiadas por água, beirais escuros, duas águas-furtadas e um lanternim com pináculo na cor do time.
- O de arco ganhou cunhais, mãos-francesas, bancada e arcos pendurados, fardos de palha, alvos com aro branco e centro na cor do time, beirais e um respiro com pináculo.
- A chaminé solta fumaça fina (`vida.js` lê as chaminés do quartel), o que liga o prédio à vida do mapa.
- Continua baixo e comprido: não volta a se confundir com o Núcleo.

## Prova

- Antes: `/hd/home/obra/iaorg-apoio/fotos/arena/r5/r5-0-j7-quartel-cima.png`. Depois: `r5-3-j7-quartel-cima.png`. Recortes lado a lado: `r5-cmp-3-quartel.png`.
- Fumaça da chaminé em dois quadros a 1,5 s: `r5-3-v4-fumaca-quartel.png` e `r5-3-v4-fumaca-quartel-q2.png`.
- Peso: `quartel-nos` 7 mil e `arqueiros-nos` 6 mil triângulos na pior vista (`--contar` em `j5`).

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `equipes/mapa-voto.md` | 7. Construções e escala | 9,5 | o quartel tem o detalhe das peças prontas e continua com silhueta própria (`r5-cmp-3-quartel.png`) |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | De perto, o quartel de arco ainda mostra mais telhado liso que o de espada. Se o júri apontar, uma água-furtada também nele. | `AR-MAPA-013` |
