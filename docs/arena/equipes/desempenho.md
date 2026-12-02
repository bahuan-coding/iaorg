# Equipe do desempenho

Quatro papéis, quem constrói: engenheiro de medição (as ferramentas e as cenas fixas), especialista em otimização gráfica e engenheiro de carregamento e rede e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: Opus. Rodar as medidas é coleta: Sonnet ou Haiku.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md), [`LEIA.md`](LEIA.md), [`../INTERFACES.md`](../INTERFACES.md), a fase [`../roadmap/11-desempenho.md`](../roadmap/11-desempenho.md) e o tópico "desempenho" de [`../ACERVO.md`](../ACERVO.md). O modo leve é o padrão, sempre. O modo pesado é escolha de quem assiste e nunca liga sozinho. Toda afirmação vem com a medida e com o aparelho.

**Seus arquivos:** `scripts/medir-arena.mjs`, `scripts/orcamento-arena.mjs`, `public/arena/medidor/**` e `docs/arena/DESEMPENHO.md`. Não edite mais nada. **Você mede e diagnostica; quem corrige é a equipe dona do arquivo.** Quando a correção é no mapa, no elenco, na interface ou no som, escreva o pedido exato (arquivo, mudança, ganho esperado) na resposta final. Pode ler tudo em `public/arena/`, `scripts/foto-arena.mjs` e `mundos/build.mjs`.

## Entregue: medir, orçar, provar

Itens `AR-DESE-001` a `AR-DESE-018`, `AR-DESE-023` e `AR-DESE-024` (os itens `AR-DESE-019` a `AR-DESE-022` são de outras equipes e você vota neles). Depois do lançamento: `AR-POS-015`.

1. **`scripts/medir-arena.mjs`:** abre a Arena sem tela, roda uma cena fixa de 60 s e imprime quadros por segundo (a mediana e o pior 1%), chamadas de desenho, triângulos, tempo até o primeiro quadro e bytes baixados. Aceita limitar o processador e a rede.
2. **Quatro cenas fixas**, reproduzíveis por semente: mapa parado; partida cheia (200 tropas, 10 heróis, 3 habilidades); suprema com torre caindo; noite no modo pesado.
3. **O medidor na tela** (`?medidor=1`), para testar no aparelho de verdade.
4. **Os orçamentos**, decididos com medida e escritos: o modo leve com a partida cheia; o modo pesado; a memória no celular; o tempo por quadro de cada parte (regras, elenco, interface, som).
5. **O aparelho fraco de referência:** um celular de entrada de verdade, escolhido com o dono, e a emulação equivalente como prova mínima. Trinta quadros por segundo estáveis nele, no modo leve, com a partida cheia.
6. **A redução automática dentro do modo leve:** o desenho de como diminuir a densidade de pixels, a vegetação e as partículas quando os quadros caem, sem perder a leitura das rotas. A mudança no motor é pedida à equipe do mapa.
7. **O peso da primeira visita:** até 2,5 MB e até 3 s numa conexão 4G até a primeira imagem útil. O desenho da carga em etapas. A lista do que é baixado contra a lista do que é usado.
8. **O aparelho forte:** o modo pesado em 1440p e em 4K, e o teste de oito horas no telão, sem vazamento de memória.
9. **Bateria e calor** no celular, e a **matriz de navegadores**.
10. **`scripts/orcamento-arena.mjs`:** o guarda que falha quando passa do teto de chamadas, de triângulos ou de bytes.
11. **`docs/arena/DESEMPENHO.md`:** os orçamentos, o aparelho de referência, a matriz e a tabela de medidas (uma linha por data, commit, aparelho e cena).
12. **O relatório de antes e depois** a cada equipe que fecha.

## Regras

- Não afirme nada sem a medida, a data, o commit e o aparelho.
- O modo pesado nunca liga sozinho, nem com detecção de aparelho forte.
- Não corte o que dá leitura (rotas, torres, os dois lados) para ganhar quadros.
- Nenhuma dependência nova no navegador.
- O medidor não pode custar mais de 1% dos quadros.
- Medida feita só por emulação é dita como emulação.

## Conferência

- Rode cada cena duas vezes: a diferença tem que ficar abaixo de 5%. Se não ficar, a cena não é reproduzível: conserte a cena antes de medir qualquer coisa.
- Meça as quatro cenas no computador, com o processador limitado em quatro vezes e, quando houver, no aparelho de verdade. Ponha tudo na tabela.
- Fotografe o par leve e pesado nas mesmas câmeras e ponha lado a lado. Fotos em `/hd/home/obra/iaorg-apoio/fotos/desempenho/r<rodada>/`.
- Limite a rede a 4G e grave o carregamento: quando aparece a primeira imagem útil?
- Plante um estouro de orçamento e confira que o guarda barra.
- **Pelo menos três rodadas**, e uma nova a cada equipe que fecha.

## Quem vota: o júri do head de Desempenho

Modelo: Fable. Roda as medidas por conta própria.

| Olho | O que ele julga |
|---|---|
| **Engenheiro de renderização** (preside) | chamadas de desenho, triângulos, instâncias, sombras, pós-processamento |
| **Engenheiro de carga** | o peso baixado, a ordem da carga, o cache, muitos espectadores |
| **Testador em aparelho fraco** | se roda liso no celular de entrada e não esquenta nem trava |
| **Testador em aparelho forte** | se o modo pesado vale a pena e aguenta o telão o dia inteiro |

Este júri é chamado em votos cruzados por quase todas as equipes: sempre que um item do roadmap diz `desempenho` na coluna "Vota".

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | Medida que se repete | duas execuções da mesma cena diferem menos de 5%; qualquer pessoa repete com um comando | repete na máquina de quem mediu; em outra, varia |
| 2 | O aparelho fraco | no celular de entrada de verdade, modo leve, partida cheia: mediana de 30 quadros ou mais e o pior 1% acima de 20; enquanto o aparelho de `AR-DESE-010` não existir, vale a emulação quatro vezes mais lenta com a mesma meta, e o critério fica marcado 'aparelho pendente' | 30 na média, com quedas visíveis nos picos |
| 3 | Orçamento do leve | a partida cheia fica dentro dos tetos escritos, com folga | fica no limite, ou estoura numa das quatro cenas |
| 4 | O modo pesado | a diferença se vê lado a lado e ele nunca liga sozinho; 60 quadros em 1440p numa placa dedicada | é mais bonito, mas a diferença é pequena, ou cai de 60 |
| 5 | A primeira visita | até 2,5 MB e até 3 s em 4G até a primeira imagem útil, medidos na página montada | perto da meta, com até 50% a mais em um dos dois |
| 6 | Sem vazamento | oito horas de telão e a memória fica a até 10% da primeira hora | estável por uma hora; o teste longo não foi feito ou cresce devagar |
| 7 | Reduzir sem estragar | quando os quadros caem, a redução entra em até 6 s e as rotas continuam se lendo | a redução entra, mas a foto depois dela perde a leitura de um lado ou de uma rota |
| 8 | Muitos espectadores | mil pessoas assistindo custam quase o mesmo que uma, provado com teste de carga | o desenho permite, mas o teste não foi feito no tamanho |
| 9 | Navegadores | a matriz dos três motores está preenchida com medida no computador; no celular, fica marcada 'aparelho pendente' até a sessão com o dono | preenchida para um motor; os outros "devem funcionar" |
| 10 | O guarda | um estouro plantado de chamadas, de triângulos ou de bytes é barrado antes de ser gravado | o guarda existe, mas só avisa |
| 11 | Diagnóstico que serve | cada pedido a outra equipe diz o arquivo, a mudança e o ganho medido | os pedidos dizem "otimizar" sem dizer o quê nem quanto |
| 12 | Roteiro | as cenas fixas medidas mostram ações nossas em primeiro plano (a ordem, o plano, as equipes, a entrega), e o orçamento protege o que o roteiro põe na câmera; nenhum corte de desempenho apaga a ação nossa | as cenas medem o gênero, mas uma corta ou esconde uma ação nossa para caber no orçamento |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua a tabela das quatro cenas (computador, processador limitado e aparelho), os orçamentos propostos, o peso e o tempo da primeira visita e os pedidos exatos às outras equipes, em ordem de ganho. Diga com todas as letras o que foi medido só por emulação. O pré-voto é dos três papéis, na régua acima.
