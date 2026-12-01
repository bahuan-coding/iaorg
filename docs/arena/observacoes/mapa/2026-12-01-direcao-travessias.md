# Ficha de observação: as travessias do rio, contadas na planta

- **Tópico:** mapa
- **Quem observou:** a direção de jogo, no conserto pedido pela auditoria independente
- **Data e hora:** 01/12/2026, 06h24 (conferida com `date`)

## Tela ou momento

O comando, rodado na raiz do repositório, contra a pasta de trabalho de 01/12/2026 (planta igual à do commit `d866bdd`):

```
node --input-type=module -e "const p = await import('./public/arena/planta.js'); console.log(p.ROTAS.length, p.VAUS.length, p.PONTES.length, p.PEDRAS.length, p.COVAS.length)"
```

## O que se viu

- A planta tem 3 rotas e uma travessia por rota: o vau raso onde cada rota cruza o rio (`VAUS`, uma entrada por rota).
- Fora das rotas, há 4 travessias na selva: 2 pontes (`PONTES`, em `d = -82` e `d = 82`) e 2 passagens de pedra (`PEDRAS`, em `d = -24` e `d = 24`).
- No total são 7 travessias. As covas são 2, uma de cada lado do meio, como a direção pede.
- A direção pede "duas travessias por rota" (seis nas rotas). O aceite de `AR-MAPA-003` pede "seis travessias contadas na foto". A planta não cumpre nenhum dos dois ao pé da letra: são três nas rotas e quatro na selva.
- Nenhum dos três pré-votos do mapa conferiu isso. O da rodada 3 deu 9,3 ao critério 5 (rio, travessias e covas) com a frase "o rio não mudou".

## Prova

Saída do comando acima: `3 3 2 2 2` (rotas, vaus, pontes, pedras, covas). As linhas 105 a 108 de `public/arena/planta.js` definem `VAUS`, `PONTES` e `PEDRAS`.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `equipes/mapa-voto.md` | 5. Rio, travessias e covas | sem nota | a direção não vota; a ficha só registra a contagem para o júri e para a decisão abaixo |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Decidir, antes do voto do júri, se muda a planta (duas travessias por rota) ou se muda o aceite (uma por rota e quatro na selva, sete no total). Pedido à equipe do mapa na próxima rodada. | `AR-MAPA-003` |
