# Equipe do mundo Biblioteca Arcana (do zero)

Três papéis: estudioso de mundos de escola de magia, artista técnico de Three.js low-poly e coreógrafo de animação. Heads que dão a nota: 3 e 4.

**Seus arquivos:** `public/worlds/biblioteca-arcana.js` (ainda não existe; a linha no registro `public/worlds/index.js` já existe) e `docs/mundos/estudos/biblioteca-arcana.md`.

**Leia também:** `docs/mundos/CONTRATO.md`, `public/worlds/_modelo.js`, `public/worlds/kit.js`, `public/worlds/planta.js`, `public/worlds/cidadela-de-gelo.js` (exemplo de acabamento) e `docs/mundos/estudos/cidadela-de-gelo.md` (formato do estudo).

## O mundo

O gênero estudado é o da biblioteca e dos salões de uma escola de magia: aconchego de madeira e luz quente, estantes altíssimas, magia discreta no cotidiano, a sensação de estudo. O mundo é **original**. Proibido: nomes, personagens, casas, brasões, cores de casas, óculos redondos, cicatriz, coruja branca mensageira, chapéu falante, velas flutuando sobre mesas de jantar, bola dourada com asas, ou qualquer lugar ou símbolo de obra existente.

Semente: a biblioteca de uma academia arcana. Cada commit vira uma página que voa até o **Grande Tomo**, o monumento do objetivo, que se enche.

## Tarefa

1. **Escreva logo a primeira versão completa** (contrato inteiro: `estacao`, `atualizar`, `evento`, `objetivo`, `descartar`), fotografe e só então refine. Não passe muito tempo planejando antes de o arquivo existir.
2. Barra de qualidade: fundo em camadas com silhueta forte no fundo (z < -16) e à esquerda (x < -23), com estantes, escadas, galerias e janelas altas; luz com clima; pelo menos três elementos vivos; piso em tom médio e personagens sempre legíveis; o commit em três tempos com os sete tipos distinguíveis por cor e por forma ou trajeto; o Grande Tomo legível de longe; estações (atris ou mesas de estudo com a `tela`), palco, quatro mesas de reunião e cinco pontos de descanso vestidos. Sem bolas brancas estouradas: cores saturadas, opacidade até 0,7, sem empilhar brilhos aditivos.
3. Os ganchos opcionais do jogo (INTERFACES, seção 4): `feitico`, `conselho`, `criatura`, `nivel`, `aplauso`, três objetos interativos e `ctx.qualidade`.
4. O estudo (até 100 linhas), no formato do estudo da cidadela.

## Conferência

Igual à das outras equipes de mundo ([`mundos.md`](mundos.md)): porta **4174**, fotos em `/hd/home/obra/iaorg-apoio/fotos/biblioteca-arcana/`, cinco cenas e os ganchos com `--antes`, de três a cinco rodadas.
