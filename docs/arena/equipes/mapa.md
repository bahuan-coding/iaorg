# Equipe do mapa e do motor da Arena

Cinco papéis: diretor de arte de cenário, artista técnico de terreno e vegetação em Three.js, artista de luz, engenheiro de renderização e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota).

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiro, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md). Leia também, inteiros: [`LEIA.md`](LEIA.md), [`mapa-voto.md`](mapa-voto.md) (o júri, a régua e as passagens 2 e 3), [`../METODO.md`](../METODO.md) e a fase [`../roadmap/01-mapa-e-motor.md`](../roadmap/01-mapa-e-motor.md). Quem julga é um jogador com quase 12 mil horas de arena de três rotas: a planta, as proporções e a leitura do mapa têm que estar certas para esse olho.

**Seus arquivos (todos novos):** `public/arena.html`, os arquivos soltos na raiz de `public/arena/` (não as subpastas das outras equipes), `public/arena/modelos/**` e `scripts/foto-arena.mjs`. Não edite mais nada. Pode ler, como referência do que foi aprovado, `public/worlds/arena-das-tres-rotas.js` (o estilo), `public/worlds/kit.js`, `public/avatars.js` (como carregar os personagens KayKit de `public/assets/kaykit/`) e `scripts/foto-mundo.mjs` (como fotografar no Chrome sem tela).

## Entregue: o mapa, o motor e a vida do mapa

1. **O mapa inteiro, na tela inteira**, como a seção "O mapa" da direção descreve: planta em diagonal, três rotas, rio, selva, bases em terreno alto, torres, quartéis, Núcleos, fontes, as duas covas, os dois lados com as duas paletas.
2. **Detalhe de verdade:** relevo, barrancos e rampas; chão que varia; rio com água animada e espuma; floresta densa com várias espécies, em instâncias, com vento; ruínas, estátuas, lampiões, estandartes, cercas; fumaça, pássaros e vaga-lumes; sombra macia; névoa no fundo; dia e noite pelo relógio (com `?hora=` para forçar).
3. **Câmera de espectador:** perspectiva inclinada, arrastar, aproximar, limites do mapa; `?cam=x,z,zoom` para a foto.
4. **Minimapa** no canto, com as rotas, as torres e os heróis; o clique leva ao lugar.
5. **Vida simulada, para julgar o conjunto:** heróis (os aventureiros KayKit) andando pelas rotas e pela selva; ondas de tropas saindo dos quartéis e marchando pelas rotas; tropas adversárias (os esqueletos KayKit) vindo do outro lado; encontros no meio da rota; uma torre que leva dano. Tudo por um simulador simples, separado do desenho (`public/arena/simulador.js`), que depois será trocado pelos dados reais.
6. **Modo leve por padrão** e modo pesado (`?modo=pesado`): no pesado, sombras finas, brilho, mais vegetação e partículas.
7. **`scripts/foto-arena.mjs`:** fotografa `/arena.html` com as mesmas opções de câmera e imprime erros do console, chamadas de desenho e triângulos.

## Modelos prontos (o dono autorizou em 30/11/2026)

Três pacotes do Kay Lousberg, o mesmo autor dos personagens, todos com licença CC0 conferida no `LICENSE.txt` de cada um. Estão **fora do repositório**, em `/hd/home/obra/iaorg-apoio/kaykit/`:

| Pacote | Pasta dos modelos | Formato | Para quê |
|---|---|---|---|
| Medieval Hexagon Pack | `KayKit-Medieval-Hexagon-Pack-1.0/addons/kaykit_medieval_hexagon_pack/Assets/gltf/` | `.gltf` + `.bin`, um atlas `hexagons_medieval.png` de 15 KB | construções nas quatro cores (`buildings/{blue,green,red,yellow}`: `tower_A`, `tower_B`, `tower_base`, `tower_catapult`, `barracks`, `castle`, `archeryrange`, `blacksmith`, `church`, `well`, `windmill`…), neutras (`buildings/neutral`: pontes, muralhas com portão, cercas, ruína, andaime), natureza (`decoration/nature`: árvores, morros, montanhas, pedras, plantas de água) e objetos (`decoration/props`: bandeiras, tendas, caixotes, suporte de armas) |
| Dungeon Remastered | `KayKit-Dungeon-Remastered-1.0/addons/kaykit_dungeon_remastered/Assets/gltf/` | `.gltf.glb` | tochas (`torch_lit`, `torch_mounted`), estandartes em seis cores e cinco desenhos (`banner_*`), pilares, colunas, entulho, escadas, barris, baús, moedas |
| Halloween Bits | `KayKit-Halloween-Bits-1.0/addons/kaykit_halloween_bits/Assets/gltf/` | `.gltf` + `.bin`, atlas `halloweenbits_texture.png` | o lado adversário: árvores secas (`tree_dead_*`), pinheiros alaranjados, cripta, santuário, túmulos, cercas quebradas, lampiões, ossos, caveiras, arcos |

Como usar:

- **Copie para `public/arena/modelos/<pacote>/` só os arquivos que o mapa usa** (o `.gltf`, o `.bin` e o atlas, ou o `.glb`), mais o `LICENSE.txt` do pacote. Teto: 4 MB somando tudo. Escreva `public/arena/modelos/LEIAME.md` com a origem, a licença e a lista do que foi copiado.
- **Nosso lado:** construções `green`, com ouro nos estandartes e bandeiras (`yellow`); árvores cheias; pedra clara. **Lado adversário:** construções `red`, escurecidas e puxadas para roxo e brasa por uma cópia do atlas recolorida no carregamento (em canvas, sem editar o arquivo), com árvores secas, túmulos e cripta do Halloween Bits.
- As peças de ladrilho hexagonal (`tiles/`) **não entram**: o chão da Arena é um terreno contínuo feito por código. Dos pacotes vêm as construções, a vegetação e os objetos.
- Torre de rota = `tower_A` ou `tower_B` sobre `tower_base`; torre do Núcleo = `tower_catapult`; quartel = `barracks`; Núcleo = `castle` com algo nosso por cima (cristal, brilho, anel de runas) para não ser só um castelo; cova do rio = `crypt`, `shrine` e pilares.
- Modelo repetido vai em instâncias (`InstancedMesh`), com rotação e escala variadas. Um modelo pronto mal colocado, flutuando ou fora de escala vale menos que nenhum: confira nas fotos.

## Regras

- JavaScript ESM sem etapa de build e sem dependência nova. Three.js em `/vendor/three/` (versão 0.160), com os complementos em `/vendor/three/examples/jsm/`.
- Tudo original: nenhum nome, símbolo, criatura ou desenho de mapa de jogo existente. Os modelos KayKit são peças genéricas de licença livre; a planta, os nomes e a composição são nossos.
- Código em módulos pequenos (`terreno.js`, `agua.js`, `floresta.js`, `construcoes.js`, `luz.js`, `camera.js`, `minimapa.js`, `unidades.js`, `simulador.js`), com comentário que explica o porquê.
- Orçamento do modo leve, com o mapa inteiro na tela: até 600 chamadas de desenho e 600 mil triângulos.
- **Grave cedo** uma primeira versão que já mostra o mapa inteiro e melhore por cima.

## Conferência

O servidor da pasta de trabalho já está no ar na porta **4173** (não suba outro, não derrube). Fotos em `/hd/home/obra/iaorg-apoio/fotos/arena/`. Fotografe: o mapa inteiro; a rota do meio de perto; o rio e uma cova; a nossa base; a base adversária; a selva; de noite; o modo pesado; e 390×844. Abra cada foto e critique como o jogador veterano e como o diretor de arte: a planta está certa? as rotas leem de longe? os dois lados se distinguem? o que está vazio, chapado, repetido ou fora de escala? Corrija e fotografe de novo. **Pelo menos cinco rodadas.** A cada rodada, uma ficha de observação por vista que mudou, em `docs/arena/observacoes/mapa/` (modelo em [`../observacoes/_modelo.md`](../observacoes/_modelo.md)), e as fotos em `/hd/home/obra/iaorg-apoio/fotos/arena/r<rodada>/`.

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10, com os códigos dos itens (`AR-MAPA-001` a `AR-MAPA-027`) e o pré-voto pela régua de `mapa-voto.md`, de meio em meio ponto.
