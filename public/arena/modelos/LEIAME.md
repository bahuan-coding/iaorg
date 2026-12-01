# Modelos da Arena (KayKit, CC0)

Peças prontas de Kay Lousberg (o mesmo autor dos personagens em `public/assets/kaykit/`), copiadas de
`/hd/home/obra/iaorg-apoio/kaykit/` (fora do repositório) com autorização do André em 30/11/2026.
Licença CC0 nos três pacotes: uso livre, inclusive comercial, sem atribuição obrigatória; não revender
cópias sem modificação. O `LICENSE.txt` de cada pacote está na sua pasta.

Só entra o que o mapa usa. Total: 3,42 MB (teto: 4 MB). Os arquivos não são editados: o lado adversário
recolore o atlas numa cópia em canvas no carregamento (`public/arena/modelos.js`).

| Pasta | Pacote de origem | Formato | Peças copiadas |
|---|---|---|---|
| `medieval/` | KayKit Medieval Hexagon Pack 1.0 (`addons/kaykit_medieval_hexagon_pack/Assets/gltf/`) | `.gltf` + `.bin`, um atlas `hexagons_medieval.png` (o mesmo para todas as cores) | torres (`building_tower_A`, `_B`, `_base`, `_catapult`), quartéis (`building_barracks`, `building_archeryrange`) e Núcleo (`building_castle`), em `green` (nosso lado) e `red` (lado deles); `building_well_green`, `building_destroyed`, `wall_straight`, `fence_wood_straight`; natureza: `tree_single_A`, `tree_single_B`, `rock_single_A` a `_E`, `waterplant_A`/`_B`, `waterlily_A`/`_B`; objetos: `tent`, `crate_A_big`, `barrel`, `sack`, `weaponrack`, `wheelbarrow`, `resource_lumber` |
| `masmorra/` | KayKit Dungeon Remastered 1.0 (`addons/kaykit_dungeon_remastered/Assets/gltf/`) | `.glb` (renomeado de `.gltf.glb`) | `torch_lit`, `banner_patternA_yellow`, `banner_patternC_red`, `pillar`, `pillar_decorated`, `column`, `rubble_half` |
| `assombrado/` | KayKit Halloween Bits 1.0 (`addons/kaykit_halloween_bits/Assets/gltf/`) | `.gltf` + `.bin`, atlas `halloweenbits_texture.png` | `tree_dead_large`/`_medium`/`_small`, `tree_pine_orange_large`/`_medium`, `crypt`, `shrine`, `shrine_candles`, `pillar`, `arch`, `grave_A`, `gravestone`, `gravemarker_A`, `fence_broken`, `lantern_standing`, `post_lantern` (o poste com lanterna pendurada das rotas deles, desde a rodada 2), `skull`, `bone_A` |

As peças de ladrilho hexagonal (`tiles/`) não entram: o chão é um terreno contínuo feito por código
(`public/arena/terreno.js`). Ponte, fonte, cristal e anel do Núcleo, fogueiras e círculo de runas das covas
também são feitos por código, e, desde a rodada 2, as espécies de árvore e arbusto que não vêm dos pacotes
(`public/arena/especies.js`), a ruína das torres que caem, o chão de lajes das covas e a moldura além da borda.
