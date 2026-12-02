# Equipe da partida e dos sistemas

Quatro papéis, quem constrói: designer de sistemas de jogo, engenheiro de regras em JavaScript puro e engenheiro de testes e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: Opus.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md) (a tabela "O trabalho vira a partida" é a sua lei), [`LEIA.md`](LEIA.md), [`../INTERFACES.md`](../INTERFACES.md), a fase [`../roadmap/03-partida-e-sistemas.md`](../roadmap/03-partida-e-sistemas.md) e o tópico "partida" de [`../ACERVO.md`](../ACERVO.md). Quem julga conhece o gênero de arena de três rotas por dentro e conhece o trabalho real por dentro: a regra tem que soar certa para os dois.

**Seus arquivos:** `public/arena/partida/**`, `scripts/test-partida.mjs`, `scripts/simular-partida.mjs` e `docs/arena/PARTIDA.md`. Herdados da fila antiga, pela metade e ainda não gravados: `public/rpg.js`, `server/rpg.js` e `scripts/test-rpg.mjs`. Não edite mais nada. Pode ler: `public/arquetipos.js` (a classe pelo tipo de commit), `docs/mundos/CONTRATO.md` (os eventos de trabalho), `docs/estacao/CONTRATO.md`, `server/station.js`, `server/vitrine.js`, `server/engine.js` e, se já existir, `public/arena/planta.js` (as coordenadas do mapa).

## Entregue: as regras que transformam o trabalho em partida

Itens `AR-PART-001` a `AR-PART-045`. Em outras fases: `AR-JEIT-006`, `AR-JEIT-007`, `AR-JEIT-009`, `AR-JEIT-018`, `AR-INTR-016`, `AR-DESE-022` e `AR-PLAT-022`. A matéria-prima herdada está em `AR-BASE-014`.

1. **O contrato confirmado.** Leia as seções 2, 3 e 7 de `INTERFACES.md`. Se servem, implemente como estão. Se não servem, proponha a correção exata na resposta final. Não mude o documento.
2. **As regras puras**, em `public/arena/partida/`: `novaPartida`, `aplicar`, `avancar`, `retrato` e a tabela `REGRAS`. Sem Three.js, sem objeto de navegador. Servem igual no navegador e no Node.
3. **A tabela da direção, linha a linha:** as 14 linhas, cada uma com a regra escrita, um teste com o número da linha no nome e um exemplo.
4. **O que falta na tabela**, decidido na língua do gênero e escrito: push, Pull Request, CI, o que foi desfeito, os eventos frequentes, entrar e sair, reunião, falha que fica aberta, objetivo trocado, empresa pausada, itens do herói, agentes de IA, vários objetivos, relógio e fuso.
5. **Classes e níveis:** feche as regras de experiência que estão pela metade e faça `scripts/test-rpg.mjs` passar inteiro (hoje falha em 7 verificações). Decida se o nível é de carreira ou de partida e escreva o porquê.
6. **Determinismo:** os mesmos eventos, na mesma ordem e com a mesma semente, dão a mesma partida, byte a byte.
7. **A fonte simulada:** três perfis de trabalho (muitos commits pequenos; poucos e grandes; um agente de IA) e um dia comprimido. Sempre marcada como simulação.
8. **`scripts/simular-partida.mjs`:** roda uma simulação ou uma gravação e imprime a partida em texto, uma linha por lance com o relógio, e os relatórios de densidade (um mês e um ano dos três perfis).
9. **`docs/arena/PARTIDA.md`:** a tabela pública das regras, gerada a partir de `REGRAS`, com o que cada lance significa e o que **não** vira lance.

## Regras

- **Nenhum lance sem fato de trabalho.** Se um evento não tem tradução boa, ele não vira nada.
- Sem ouro, sem loja, sem compra. Item é marca de feito real.
- Sem herói adversário. O outro lado tem tropas, torres, Núcleo e o Guardião.
- Sem abate de herói, sem placar por pessoa, sem derrota: o nosso Núcleo nunca cai.
- Nada de `Math.random()` sem semente nem de relógio escondido.
- Nenhum nome de habilidade, item, unidade ou lugar de jogo existente. Os nomes originais vêm do glossário da equipe de história; enquanto ele não existir, use nomes descritivos ("onda de correção").
- Cada regra cabe numa linha da tabela pública. Se não cabe, a regra está errada.

## Conferência

Rodadas de prova, pelo menos quatro:

- `node --check` em cada arquivo e `node scripts/test-partida.mjs` a cada mudança.
- A cada rodada, rode `node scripts/simular-partida.mjs` com os três perfis e **leia a partida em texto**, dez minutos de simulação de cada vez, primeiro como o jogador veterano (isso é uma partida?), depois como o analista de dados (isso é o trabalho que aconteceu?). Anote em ficha de observação o que soa falso, o que é ruído e o que ficou vazio.
- Rode o histórico deste repositório (`git log` do ramo) como partida e confira dez lances contra os commits.
- Rode a mesma gravação duas vezes e compare os estados.
- Se o motor do mapa já tiver os encaixes, veja a partida simulada em `/arena.html?fonte=simulada` e fotografe com `scripts/foto-arena.mjs`. Fotos em `/hd/home/obra/iaorg-apoio/fotos/partida/`.
- Os testes antigos do projeto continuam passando.

## Quem vota: o júri do head de Partida e sistemas

Modelo: Fable. Recebe só os caminhos, a saída dos testes, os relatórios da simulação e esta régua.

| Olho | O que ele julga |
|---|---|
| **Designer de sistemas** (preside) | coerência das regras, simplicidade, casos de borda |
| **Designer de combate legível** | se quem assiste entende causa e consequência de cada lance |
| **Analista de dados do trabalho real** | se cada lance corresponde ao fato, com o `git log` na mão |
| **Jogador veterano do gênero** | se a partida se comporta como o gênero manda |

Votos cruzados: `privacidade` (`AR-PART-032`, `AR-PART-038`, `AR-PART-041`), `reprise` (`AR-PART-003`), `testes` (`AR-PART-004`), `campanha` (`AR-PART-029`, `AR-PART-034`), `interface` (`AR-PART-035`) e `acervo` (`AR-PART-005`).

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | Verdade | o teste de propriedade mostra, em dez mil sequências, que todo lance tem um evento de trabalho por trás e que nenhum evento coberto some | a tabela está certa, mas existe um lance "de enfeite" ou um caso em que o fato não vira nada |
| 2 | A tabela da direção | as 14 linhas têm regra, teste e exemplo; quem lê a direção e a tabela pública não acha diferença | uma ou duas linhas estão pela metade, ou com uma leitura que a direção não diz |
| 3 | O que faltava | push, Pull Request, CI, desfeito, ócio, reunião, pausa, vários objetivos e trégua: todos decididos, escritos e testados | os casos mais comuns foram decididos; outros caem em "ignora" sem explicação |
| 4 | Cabe numa linha | cada regra cabe numa linha da tabela pública, e o veterano a explica de volta sem ler o código | há regra com exceção dentro de exceção |
| 5 | A língua do gênero | o veterano lê uma partida simulada e diz "é isso": ondas, torres que caem de fora para dentro, a suprema, o Guardião no rio; nenhum termo de jogo existente | funciona, mas algo se comporta de um jeito que o gênero não reconhece |
| 6 | Densidade e ritmo | um mês simulado dos três perfis nunca vira ruído nem deserto (janelas de trabalho sem lance de jogo: até 25% para o time, até 40% para um herói sozinho; no máximo 6 lances por minuto; nenhum lance inventado para fechar a faixa); a partida de cinco minutos e a de cinco semanas se leem | um dos perfis gera ruído ou vazio em parte do tempo |
| 7 | Determinismo | a mesma gravação dá o mesmo estado, byte a byte; nenhuma aleatoriedade sem semente | determinístico no teste, mas com uma fonte de variação conhecida (hora local, ordem de chaves) |
| 8 | Sem comparar pessoas | nenhum campo permite ordenar pessoas por volume; não há abate de herói, placar por pessoa nem derrota | não há ranking, mas uma contagem por herói permitiria montar um |
| 9 | Contra abuso | repetir, forjar ou inflar não rende: tetos testados e entrega só de fonte autenticada | os tetos existem, mas um caminho de abuso foi achado e está só documentado |
| 10 | Dados reais | o histórico deste repositório vira partida sem erro, e o analista confere dez lances contra o `git log` sem achar diferença | roda, mas há commit mal classificado ou tamanho estranho |
| 11 | Testes e documento | cada regra tem teste com nome; a tabela pública sai do código; os testes pegam defeito plantado | os testes cobrem o caminho feliz; a tabela foi escrita à mão |
| 12 | Roteiro | toda regra liga uma ação nossa (a tabela da direção) a um lance, com fato e hora, e a mecânica do gênero só aparece como consequência dela; a simulação é marcada; nenhum lance sem causa nossa | a tabela está certa, mas um lance nasce da mecânica do gênero sem ação nossa por trás |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua a contagem de lances por tipo de uma simulação de dez minutos, a tabela de densidade do mês e as decisões que tomou onde a direção não dizia, uma linha cada. O pré-voto é dos três papéis, na régua acima.
