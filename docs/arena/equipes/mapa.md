# Equipe do mapa e do motor da Arena

Quatro papéis: diretor de arte de cenário, artista técnico de terreno e vegetação em Three.js, artista de luz e engenheiro de renderização.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiro, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md). Quem julga é um jogador com quase 12 mil horas de arena de três rotas: a planta, as proporções e a leitura do mapa têm que estar certas para esse olho.

**Seus arquivos (todos novos):** `public/arena.html`, `public/arena/**` e `scripts/foto-arena.mjs`. Não edite mais nada. Pode ler, como referência do que foi aprovado, `public/worlds/arena-das-tres-rotas.js` (o estilo), `public/worlds/kit.js`, `public/avatars.js` (como carregar os personagens KayKit de `public/assets/kaykit/`) e `scripts/foto-mundo.mjs` (como fotografar no Chrome sem tela).

## Entregue: o mapa, o motor e a vida do mapa

1. **O mapa inteiro, na tela inteira**, como a seção "O mapa" da direção descreve: planta em diagonal, três rotas, rio, selva, bases em terreno alto, torres, quartéis, Núcleos, fontes, as duas covas, os dois lados com as duas paletas.
2. **Detalhe de verdade:** relevo, barrancos e rampas; chão que varia; rio com água animada e espuma; floresta densa com várias espécies, em instâncias, com vento; ruínas, estátuas, lampiões, estandartes, cercas; fumaça, pássaros e vaga-lumes; sombra macia; névoa no fundo; dia e noite pelo relógio (com `?hora=` para forçar).
3. **Câmera de espectador:** perspectiva inclinada, arrastar, aproximar, limites do mapa; `?cam=x,z,zoom` para a foto.
4. **Minimapa** no canto, com as rotas, as torres e os heróis; o clique leva ao lugar.
5. **Vida simulada, para julgar o conjunto:** heróis (os aventureiros KayKit) andando pelas rotas e pela selva; ondas de tropas saindo dos quartéis e marchando pelas rotas; tropas adversárias (os esqueletos KayKit) vindo do outro lado; encontros no meio da rota; uma torre que leva dano. Tudo por um simulador simples, separado do desenho (`public/arena/simulador.js`), que depois será trocado pelos dados reais.
6. **Modo leve por padrão** e modo pesado (`?modo=pesado`): no pesado, sombras finas, brilho, mais vegetação e partículas.
7. **`scripts/foto-arena.mjs`:** fotografa `/arena.html` com as mesmas opções de câmera e imprime erros do console, chamadas de desenho e triângulos.

## Regras

- JavaScript ESM sem etapa de build e sem dependência nova. Three.js em `/vendor/three/` (versão 0.160), com os complementos em `/vendor/three/examples/jsm/`.
- Tudo original: nenhum nome, símbolo, criatura ou desenho de mapa de jogo existente.
- Código em módulos pequenos (`terreno.js`, `agua.js`, `floresta.js`, `construcoes.js`, `luz.js`, `camera.js`, `minimapa.js`, `unidades.js`, `simulador.js`), com comentário que explica o porquê.
- Orçamento do modo leve, com o mapa inteiro na tela: até 600 chamadas de desenho e 600 mil triângulos.
- **Grave cedo** uma primeira versão que já mostra o mapa inteiro e melhore por cima.

## Conferência

O servidor da pasta de trabalho já está no ar na porta **4173** (não suba outro, não derrube). Fotos em `/hd/home/obra/iaorg-apoio/fotos/arena/`. Fotografe: o mapa inteiro; a rota do meio de perto; o rio e uma cova; a nossa base; a base adversária; a selva; de noite; o modo pesado; e 390×844. Abra cada foto e critique como o jogador veterano e como o diretor de arte: a planta está certa? as rotas leem de longe? os dois lados se distinguem? o que está vazio, chapado, repetido ou fora de escala? Corrija e fotografe de novo. **Pelo menos cinco rodadas.**

## Resposta final

Curta: o que ficou pronto; as medidas; o que **não** ficou pronto; os caminhos das fotos finais; e o voto de cada um dos quatro papéis, de 0 a 10, com o motivo. Se a mediana ficar abaixo de 9,5, diga as três correções que mais sobem a nota.
