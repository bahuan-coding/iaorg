# Equipe dos testes e do CI

Quatro papéis, quem constrói: engenheiro de testes (regras e propriedades), engenheiro de testes de tela (navegador sem tela, fotos de regressão) e engenheiro de integração contínua e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: Opus. Rodar os testes e juntar as saídas é coleta: Sonnet ou Haiku.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md), [`LEIA.md`](LEIA.md) (a tabela de arquivos da seção 5 é a base de um dos guardas), [`../INTERFACES.md`](../INTERFACES.md), a fase [`../roadmap/16-testes-e-ci.md`](../roadmap/16-testes-e-ci.md), o `.github/workflows/ci.yml` de hoje e o tópico "testes" de [`../ACERVO.md`](../ACERVO.md). O que dá para conferir por máquina tem que ser conferido por máquina, para o voto dos júris ficar com o que só o olho julga.

**Seus arquivos:** `.github/workflows/**`, `scripts/conferir.mjs`, `scripts/test-arena-fumaca.mjs`, `scripts/fotos-de-regressao.mjs`, `scripts/guardas/**` e `docs/arena/TESTES.md`. Não edite mais nada. **Os testes de cada regra são da equipe dona da regra** (`scripts/test-partida.mjs` é da partida, `scripts/test-vazamento.mjs` é da privacidade, e assim por diante): você os reúne, roda e liga ao CI; não os reescreve. Defeito num teste alheio vira pedido na resposta final. Pode ler todos os `scripts/test-*.mjs`, `scripts/foto-arena.mjs`, `scripts/medir-arena.mjs` e `scripts/orcamento-arena.mjs`.

**O estado de hoje, rodado em 01/12/2026:** o CI confere a sintaxe e roda nove testes, mas só em `main` e em Pull Request; o ramo não tem Pull Request, então nada o confere sozinho. À mão: `station` e os sete antigos passam; `vitrine` falha em 2 conferências; `rpg`, que não está no CI, falha em 7. Esses dois consertos são das equipes donas (`dados` e `partida`).

## Entregue: o que a máquina confere

Itens `AR-TEST-002` a `AR-TEST-025`, mais `AR-PLAT-004`. Com a equipe da privacidade: `AR-PRIV-029`.

1. **O comando único** (`scripts/conferir.mjs`): sintaxe, todos os testes de regra, a fumaça, os guardas, o orçamento, o vazamento e o estado do portão. Uma linha por conferência, em português, com o que fazer quando falha. Sai com erro se qualquer uma falhar ou faltar.
2. **O ramo conferido:** o mesmo conjunto rodando antes de cada gravação, e o CI ligado para o ramo no fork. Proponha a mudança no arquivo do CI; não a aplique na origem sem a direção.
3. **Determinismo como teste permanente**, o **teste de mutação** das regras da partida (pelo menos 85% dos defeitos plantados pegos) e o **teste de propriedade** (dez mil sequências sorteadas de eventos: nunca quebra, nunca gera lance sem evento).
4. **A fumaça sem tela** (`scripts/test-arena-fumaca.mjs`): abre `/arena.html` com cada fonte, espera o primeiro quadro e falha com qualquer erro ou aviso no console. Pasta de equipe ausente não é erro.
5. **As fotos de regressão** (`scripts/fotos-de-regressao.mjs`): doze câmeras fixas, semente fixa, relógio parado, comparadas com as fotos aprovadas. A diferença gera relatório; quem decide é o júri do mapa.
6. **A interface por teclado e por toque**, automatizada, e a **acessibilidade automática** (contraste e rótulos) em três telas.
7. **Os guardas**, em `scripts/guardas/`:
   - originalidade: a lista de termos proibidos (nomes e marcas de jogos existentes) nunca aparece no código, nos textos nem nos documentos da Arena. A lista fica fora dos arquivos varridos;
   - portão: com o portão fechado, a montagem publica só a página vazia;
   - licenças: todo modelo tem a licença do pacote ao lado e está no `LEIAME.md`; a pasta respeita o teto de 4 MB;
   - dono de arquivo: uma mudança de equipe só toca os arquivos da equipe, pela tabela de `equipes/LEIA.md`;
   - dependências: nenhuma dependência nova sem aprovação;
   - roadmap: códigos únicos, dependências que existem, estados válidos, equipes com arquivo, caminhos do acervo que existem;
   - segredos: chave, token ou senha nunca entram no repositório.
8. **O CI:** tudo acima em menos de 10 minutos, com o que precisa de navegador sem tela num trabalho à parte; o validador oficial do plugin; a imagem da versão interna; as duas versões do Node que o projeto aceita.
9. **`docs/arena/TESTES.md`:** o que cada conferência garante, o que ela **não** garante e como rodar.

## Regras

- **Cada guarda é provado com um defeito plantado.** Guarda que nunca falhou não vale.
- Nenhum teste chama serviço externo nem gasta dinheiro. Nenhum segredo de verdade em teste.
- Não desligue um guarda para "passar". Conserta-se o defeito ou muda-se a regra, por escrito, com a direção.
- As fotos de regressão só valem com cenário determinístico e relógio parado. Se acusarem diferença à toa, conserte a causa; não aumente a tolerância.
- O CI inteiro em menos de 10 minutos.
- Teste verde não é qualidade: é o mínimo. O voto continua sendo do júri.

## Conferência

- Rode `node scripts/conferir.mjs` na pasta de trabalho e leia a saída como quem não programa: dá para saber o que quebrou e o que fazer?
- Para **cada** guarda e cada teste novo: plante o defeito, rode, confira que falhou com a mensagem certa, tire o defeito, confira que passou. Guarde as duas saídas em `/hd/home/obra/iaorg-apoio/fotos/testes/r<rodada>/`.
- Rode as fotos de regressão duas vezes sem mudar nada: zero diferença. Mude a cor de uma torre numa cópia: o relatório tem que mostrar.
- Meça o tempo total.
- **Pelo menos três rodadas.**

## Quem vota: o júri dos testes

Preside o head de Desempenho. Modelo: Fable.

| Olho | O que ele julga |
|---|---|
| **Engenheiro de renderização** (preside, pelo head de Desempenho) | a fumaça, as fotos de regressão, o orçamento no CI |
| **Engenheiro de testes que não construiu** | se cada teste pega o defeito que diz pegar |
| **Sabotador** | planta defeitos por conta própria e tenta passar pelo CI |
| **Contribuidor de fora** | roda tudo do zero, só com o documento, e lê o relatório |

Votos cruzados: `partida` (`AR-TEST-007`), `mapa` (`AR-TEST-009`), `interface` (`AR-TEST-010`), `acesso` (`AR-TEST-011`), `desempenho` (`AR-TEST-012`), `privacidade` (`AR-TEST-013`, `AR-TEST-018`, `AR-TEST-020`), `historia` (`AR-TEST-014`), `plataforma` (`AR-TEST-003`, `AR-TEST-015`, `AR-TEST-016`, `AR-TEST-023`), `acervo` (`AR-TEST-017`, `AR-TEST-019`, `AR-TEST-025`), `reprise` (`AR-TEST-005`) e `dados` (`AR-TEST-022`).

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | Pega o que diz pegar | cada guarda e cada teste novo foi provado com um defeito plantado, e as duas saídas estão guardadas | os testes passam, mas ninguém mostrou que falham quando devem |
| 2 | O sabotador não passa | dez defeitos plantados pelo júri, de tipos diferentes, e pelo menos nove são barrados | sete ou oito são barrados |
| 3 | O ramo é conferido | um commit com defeito no ramo é apontado em minutos, sem depender de alguém lembrar | confere-se, mas só se alguém rodar o comando |
| 4 | Um comando | `scripts/conferir.mjs` roda tudo e diz, por linha, o que passou, o que falhou e o que fazer | roda tudo, mas a saída exige ler o código para entender |
| 5 | Rápido | o conjunto inteiro em menos de 10 minutos | entre 10 e 20 minutos |
| 6 | Fotos de regressão confiáveis | duas execuções sem mudança dão zero diferença; uma mudança pequena aparece no relatório | funcionam, com diferenças à toa que alguém precisa ignorar |
| 7 | Regras bem cercadas | mutação com 85% ou mais; o teste de propriedade roda dez mil sequências sem lance órfão | mutação entre 70% e 85%, ou a propriedade com poucas sequências |
| 8 | Os guardas do roadmap | originalidade, portão, licenças, dono de arquivo, dependências, roadmap e segredos: os sete existem e barram | cinco ou seis existem; os outros só avisam |
| 9 | Sem custo e sem rede | nenhum teste chama serviço externo; nenhum segredo de verdade | um teste depende da rede, com alternativa |
| 10 | Qualquer um roda | o contribuidor de fora roda tudo do zero só com `TESTES.md` | roda, depois de adivinhar um passo |
| 11 | Honestidade do verde | o documento diz o que cada conferência **não** garante | o documento lista o que é testado, sem dizer os limites |
| 12 | Roteiro | os testes e as fotos de regressão pegam o que o roteiro proíbe: texto de pedido, nome trocado por rótulo, lance sem fato, simulação sem marca e mecânica do gênero sem ação nossa; defeito plantado de roteiro faz o teste falhar | os testes pegam texto de pedido, mas não pegam um rótulo no lugar do nome nem lance sem fato |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua a saída do comando único, o tempo total, a tabela "defeito plantado → pego ou não" e os pedidos às equipes donas de testes com defeito. O pré-voto é dos três papéis, na régua acima.
