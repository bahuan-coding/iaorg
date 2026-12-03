# Equipe da interface e da interação

Quatro papéis, quem constrói: desenhista de interface de jogo, programador de interface (HTML, CSS e JavaScript sem framework) e desenhista de movimento de interface e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: Opus.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md) (as seções "Decisões" e "O que cada um pode fazer na tela"), [`LEIA.md`](LEIA.md), [`../INTERFACES.md`](../INTERFACES.md), as fases [`../roadmap/08-interface-de-espectador.md`](../roadmap/08-interface-de-espectador.md) e [`../roadmap/09-interacao.md`](../roadmap/09-interacao.md), e o tópico "interface" de [`../ACERVO.md`](../ACERVO.md). A interação anterior foi reprovada por ser só de leitura, com falas e rótulos. Quem julga tem quase 12 mil horas na tela de espectador do gênero: a barra do topo, o minimapa, o registro e o painel do herói têm que estar onde a mão dele procura.

**Seus arquivos:** `public/arena/hud/**` e `docs/arena/HUD.md`. Não edite mais nada. Pode ler: os arquivos do motor na raiz de `public/arena/`, `public/arena/partida/` (o retrato e os lances), `public/arena/historia/` (o narrador, se existir), `public/arena/diretor/` (a câmera do diretor e a linha do tempo, se existirem), `DESIGN.md` (sem emoji, ícones do sprite local `/vendor/lucide/sprite.svg`, fontes locais) e `scripts/foto-arena.mjs`.

## Entregue: a tela de quem assiste e o que dá para fazer nela

Itens `AR-HUD-001` a `AR-HUD-027`; a parte de tela dos itens `AR-INTR-001` a `AR-INTR-007`, `AR-INTR-011`, `AR-INTR-013`, `AR-INTR-018` e `AR-INTR-019`; e `AR-JEIT-012` e `AR-JEIT-013`. Com a equipe da campanha: `AR-CAMP-017`. Depois do lançamento: `AR-POS-009` e `AR-POS-010`.

1. **A barra do topo:** relógio da partida, placar do time (torres de pé de cada lado, ondas, progresso do objetivo), dia e noite, retratos dos heróis e a barra da mana. Nunca placar por pessoa.
2. **O painel do herói**, ao clicar nele ou no retrato: classe e significado, nível, experiência, as quatro habilidades, os itens e o histórico recente. Cada campo aponta para um fato de trabalho.
3. **Seguir um herói**, inclusive pelo endereço (`?seguir=`).
4. **O minimapa final** (rotas, torres de pé e caídas, heróis, ondas, Guardião, marcas; clicar leva, arrastar move) e **o registro de eventos**, com as linhas do narrador.
5. **Os anúncios do narrador** no centro do topo, sem tapar a ação.
6. **A linha do tempo:** arrastar, ver as marcas dos momentos, velocidades, pausa e "voltar ao vivo".
7. **Câmera livre e diretor**, com indicação clara de quem está no controle.
8. **Modo telão** (`?telao=1`), **celular em pé** (390×844, com o dedo), celular deitado e tablet, tela cheia e atalhos de teclado com ajuda em `?`.
9. **Controles** de som, de modo (leve e pesado) e de movimento reduzido, que lembram a escolha.
10. **A entrada e os estados:** a primeira tela com os melhores momentos, "ao vivo agora" quando houver, carregamento com barra verdadeira e cada estado sem dado com imagem e texto.
11. **"Como ler o mapa"** em vinte segundos, e a **legenda sob demanda**: apontar para qualquer coisa diz o que é e de que fato veio.
12. **As interações de quem assiste:** aplaudir, marcar um ponto, compartilhar um momento, ver a torcida em faixas, as reações fixas, tocar em objetos do mapa e o código QR do telão.
13. **`docs/arena/HUD.md`:** o sistema visual (tipos, tamanhos, cores, ícones, espaçamentos), o mapa das telas e a lista de atalhos.

## Regras

- **O mapa é o assunto.** A interface vive nas bordas e se recolhe. No celular, pelo menos 60% da tela fica livre.
- A disposição da tela é convenção do gênero e é livre. O desenho, os ícones, as molduras e os nomes são nossos: nada que seja a marca de um jogo existente.
- Sem conversa pública e sem campo de texto livre para quem assiste.
- Nenhum texto de fora entra na página sem escapar. Nenhum dado de evento vai direto para o HTML.
- Módulo `public/arena/hud/index.js` com `instalar(arena)`. Sem a pasta, o mapa segue funcionando. Os módulos opcionais (narrador, diretor, som) entram se existirem; sem eles, a interface mostra o que tem.
- Sem emoji, sem fonte de fora, sem serviço de terceiros (nem para o QR).
- Contraste AA. Alvos de toque com 44 px ou mais. Tudo o que o mouse faz, o teclado faz. Respeite `prefers-reduced-motion`.
- Com `?foto=1` a interface some; com `?foto=2` ela aparece na foto.

## Conferência

Porta **4173**, com a fonte simulada. Fotos em `/hd/home/obra/iaorg-apoio/fotos/interface/r<rodada>/`, nos três tamanhos (1600×900, 390×844 e 1920×1080 com `?telao=1`), em seis momentos: calmaria, ondas em marcha, encontro, suprema, queda de torre e fim da partida. São dezoito fotos por rodada, mais o painel do herói aberto, a linha do tempo em uso e cada estado sem dado.

Abra cada foto e critique como o jogador veterano (cada coisa está onde ele procura? lê em três segundos?) e como quem nunca jogou (entende alguma coisa?). O que tapa a cena? O que é decorativo? O que ficou pequeno no celular? Corrija e fotografe de novo. **Pelo menos cinco rodadas.**

Faça três testes com alguém que não construiu: ler o estado da partida em três segundos; achar e rever a queda de uma torre em dez segundos; e responder três perguntas depois dos vinte segundos de "como ler o mapa". Anote em ficha de observação.

## Quem vota: o júri do head de Interface e interação

Modelo: Fable.

| Olho | O que ele julga |
|---|---|
| **Designer de interface de espectador** (preside) | hierarquia, leitura de relance, sistema visual |
| **Designer de interação** | se há o que fazer, se cada gesto responde e se nada exige manual |
| **Especialista em celular e telão** | o dedo, o tamanho, a distância, a tela que se dirige sozinha |
| **Jogador veterano do gênero** | se a tela é a que ele conhece e se a informação certa está no lugar certo |

Votos cruzados: `privacidade` (`AR-HUD-006`, `AR-HUD-024`, `AR-INTR-002`, `AR-INTR-003`, `AR-INTR-005`, `AR-INTR-013`, `AR-INTR-019`, `AR-JEIT-012`, `AR-JEIT-013`), `acesso` (`AR-HUD-016`), `desempenho` (`AR-HUD-020`) e `testes` (`AR-HUD-025`, `AR-HUD-027`).

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | Leitura em três segundos | o veterano olha três segundos e diz o estado da partida: tempo, torres, onde está a ação | a informação está toda lá, mas é preciso procurar |
| 2 | A língua do gênero, sem cópia | a tela é a que quem joga conhece, e nenhum ícone, moldura ou nome é de jogo existente | a disposição está certa, mas algum elemento imita um jogo conhecido ou foge do que o gênero ensina |
| 3 | Nada tapa a cena | em qualquer momento a ação está visível; painéis se recolhem; no celular, 60% ou mais da tela livre | um painel ou um anúncio cobre a ação em algum momento |
| 4 | O painel do herói | cada campo aponta para um fato de trabalho e tem legenda; nada decorativo; abre e fecha num gesto | há campo sem fato por trás, ou o painel é uma lista sem hierarquia |
| 5 | Minimapa e registro | só pelo minimapa se sabe onde está a ação; o registro não deixa o lance raro sumir | o minimapa mostra posições, mas não a ação; o registro vira ruído |
| 6 | Linha do tempo | quem nunca usou acha e revê um momento em menos de dez segundos e volta ao vivo com um toque | funciona, mas as marcas não ajudam ou voltar ao vivo não é evidente |
| 7 | Câmera | sempre se sabe se a câmera é de quem assiste ou do diretor; trocar é um gesto | a troca funciona, mas a tela não diz quem está no controle |
| 8 | Celular | com o dedo, tudo se faz; alvos de 44 px; girar o aparelho não perde nada | usa-se no celular, com alvos pequenos ou painéis que não cabem |
| 9 | Telão | a cinco metros se leem o relógio e o placar; a tela se dirige sozinha e nunca fica parada | funciona no telão, com texto pequeno ou momentos mortos |
| 10 | Quem nunca jogou | depois de vinte segundos, a pessoa explica rotas, ondas e torres | a explicação existe, mas a pessoa ainda não entende o que vê |
| 11 | Acabamento | tipos, ícones, espaços e movimento formam um sistema; contraste AA; nada desalinhado | correto, mas sem sistema: tamanhos e espaços variam sem motivo |
| 12 | Segurança e limpeza | nenhum texto de fora sem escapar; console limpo; sem a pasta, o mapa segue; nenhuma chamada a terceiros | um aviso no console, ou um dado de evento escrito direto na página |
| 13 | Roteiro | o texto da tela vem atrás da imagem, o nome vem primeiro e cada painel diz de quem é a ação e qual; quem assiste acha a ordem do dono, o plano, a entrega e o júri sem ajuda; nenhum texto de pedido | a tela é clara, mas um painel mostra número do gênero sem a ação nossa, ou alguém precisa de explicação para achar a ordem do dono |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua os tempos dos três testes com pessoa de fora e a lista do que você precisou do motor, da partida, do narrador ou do diretor e não achou. O pré-voto é dos três papéis, na régua acima.
