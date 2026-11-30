# Direção de arte: como revisar um mundo

Todo mundo passa por uma revisão feita por quem **não** o construiu. O revisor tenta derrubar o mundo; depois corrige o que for real. Este é o pedido usado nas equipes de revisão, para qualquer pessoa ou agente repetir.

## O pedido

> Você é a equipe de revisão do mundo `<id>`: diretor de arte que não fez o mundo e tenta derrubá-lo, artista técnico de Three.js low-poly e coreógrafo de animação. Leia `docs/mundos/CONTRATO.md`, `public/worlds/planta.js`, `public/worlds/kit.js` e `public/worlds/<id>.js`. Mexa só em `public/worlds/<id>.js` e em `docs/mundos/estudos/<id>.md`.

1. **Fotografe as cinco cenas** (com `node scripts/mundo-dev.mjs` no ar):

   ```bash
   node scripts/foto-mundo.mjs <id> --cena=calmo --saida=/tmp/<id>-calmo.png
   ```

   ```bash
   node scripts/foto-mundo.mjs <id> --cena=commit --espera=4300 --saida=/tmp/<id>-commit.png
   ```

   ```bash
   node scripts/foto-mundo.mjs <id> --cena=eventos --espera=9000 --saida=/tmp/<id>-eventos.png
   ```

   ```bash
   node scripts/foto-mundo.mjs <id> --cena=commit --espera=3000 --zoom=1.8 --alvo=-12,-8 --saida=/tmp/<id>-perto.png
   ```

   ```bash
   node scripts/foto-mundo.mjs <id> --cena=commit --n=16 --saida=/tmp/<id>-lotado.png
   ```

2. **Critique contra a lista abaixo.**
3. **Corrija e fotografe de novo**, de 2 a 4 rodadas, com `node --check` a cada mudança.
4. **Atualize o estudo** para bater com o que o mundo faz.

## A lista

- Personagens e etiquetas sempre legíveis. Nada alto na frente (z > 16) ou à direita (x > 23) perto do piso.
- O commit em três tempos (preparo na estação, travessia, resposta no destino), com os 7 tipos distinguíveis por cor **e** por forma ou trajeto, e proporcional ao tamanho (`p`, `m`, `g`).
- O monumento do objetivo lendo o progresso de longe.
- Pelo menos três elementos vivos no ambiente.
- Os cinco pontos de descanso, o palco e as quatro mesas de reunião vestidos.
- Nada flutuando sem apoio nem atravessando outra coisa; assentos com o topo em 0,64.
- Eventos frequentes discretos; nenhum efeito tapando rosto ou etiqueta por mais de 1 segundo.
- **Sem bolas brancas estouradas:** efeitos aditivos que se sobrepõem saturam em branco. Use cores saturadas, opacidade até 0,7 e não empilhe brilhos no mesmo ponto.
- **Originalidade:** nada que lembre nome, personagem, símbolo, lugar, mapa ou silhueta da obra estudada.
- **Orçamento:** até 450 chamadas de desenho, 350 mil triângulos, 6 luzes fixas e 1.200 partículas, e nenhum erro ou aviso no console.

## O que as fotos de 30/11/2026 mostraram

As fotos estão em [`../chegada/fotos/`](../chegada/fotos/).

| Mundo | Bom | A revisar |
|---|---|---|
| Cidadela de Gelo | paleta fria, muralhas, o farol dourado | centro do piso sem vida; glifos e trajetos do commit quase invisíveis |
| Catedral das Cinzas | vitrais, sino, tapete vermelho, forja | esfera ciano e branca estourada perto da forja; anel roxo flutuando no meio do piso; lado esquerdo escuro |
| Arena das Três Rotas | floresta, rio, rotas, núcleo | núcleo e campo de batalha pequenos e longe; clarão branco perto da ponte; centro do piso vazio |
| Ilhas de Artilharia | o mais alegre: ilhas, moinho, balão, alvo | o disparo do commit não aparece; placa do objetivo é uma caixa branca simples; ilhas do primeiro plano podem tapar a vista |
| Salão da Montanha | lareira, fogueiras de sinal nos picos, feixes de luz | duas bolas brancas enormes perto da mesa-mapa; piso monótono; a cordilheira só aparece num canto |
| Posto Orbital | anel orbital com o progresso, planeta, módulos | bola branca estourada no meio do convés; o planeta e o anel podiam dominar o fundo; drones levando os commits não aparecem |
