# Equipe da acessibilidade e das línguas

Quatro papéis, quem constrói: especialista em acessibilidade na web, programador de interface acessível e redator de outras línguas (inglês e espanhol) e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: o código em Opus; o narrador e a interface nas outras línguas, que são texto final para o público, em Fable.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md), [`LEIA.md`](LEIA.md), [`../INTERFACES.md`](../INTERFACES.md), a fase [`../roadmap/21-acessibilidade-e-linguas.md`](../roadmap/21-acessibilidade-e-linguas.md), `docs/arena/HUD.md`, `docs/arena/NARRADOR.md` e `docs/arena/GLOSSARIO.md` (quando existirem) e o tópico "interface" de [`../ACERVO.md`](../ACERVO.md). Todo mundo acompanha a partida: quem não distingue cores, quem usa leitor de tela, quem só usa o teclado, quem se incomoda com movimento, quem não ouve e quem não lê português.

**Seus arquivos:** `public/arena/acesso/**`, `public/arena/idiomas/**`, `scripts/test-idiomas.mjs` e `docs/arena/ACESSIBILIDADE.md`. Não edite mais nada. Muito do que você acha se corrige em arquivo de outra equipe (o mapa, o elenco, a interface, o som, o narrador): escreva o pedido exato na resposta final. Pode ler tudo em `public/arena/`.

Os critérios de acessibilidade já estão espalhados nas outras fases, como aceite. Aqui eles são fechados e provados juntos, com a ferramenta de verdade.

## Entregue: a partida para todo mundo

Itens `AR-ACES-001` a `AR-ACES-020`.

1. **A descrição em texto do que acontece**, numa região que o leitor de tela anuncia: a crônica ao vivo. Os lances raros são anunciados; os frequentes não inundam.
2. **O modo "só crônica":** a partida inteira em texto, sem carregar o mapa, para leitor de tela e para conexão ruim.
3. **Tudo pelo teclado:** foco visível, ordem lógica, atalhos documentados. **Pausar tudo**, movimento e som, com uma tecla e com um botão.
4. **Sem depender de cor:** os dois lados e os sete tipos de tropa distinguíveis por forma, padrão e ícone. Fotos com os três filtros de simulação de daltonismo.
5. **Movimento reduzido em tudo** e **nada piscando mais de três vezes por segundo:** a análise quadro a quadro das supremas, dos fogos e da queda de torre.
6. **Contraste AA, tamanhos mínimos, alvos de toque de 44 px e ampliação a 200%** sem quebrar.
7. **Sem depender do som:** com o som desligado, nenhuma informação se perde.
8. **O dicionário por língua** (`public/arena/idiomas/`): os textos da interface e do narrador separados do código, começando pelo português do Brasil. Nenhum texto fixo fora do dicionário.
9. **Inglês e espanhol:** a interface e o narrador **reescritos** em cada língua, não traduzidos palavra por palavra. Os nomes do glossário nas três línguas, sem cair em nome de jogo existente em nenhuma delas. Datas, números e plurais certos.
10. **A escolha da língua:** pelo navegador, por um seletor e pelo endereço.
11. **`scripts/test-idiomas.mjs`:** toda chave existe nas três línguas; nenhum marcador esquecido; os limites de tamanho valem nas três; os termos proibidos são barrados nas três.
12. **A auditoria com leitor de tela de verdade**, em cinco tarefas, e **o relatório** (`docs/arena/ACESSIBILIDADE.md`): o que funciona, o que funciona com ressalva e o que falta.

## Regras

- Nenhuma informação só por cor, só por som ou só por movimento.
- Não traduza por máquina e entregue sem a leitura de quem é da língua. O que não foi lido por um leitor nativo é dito como não lido.
- Um nome original em português pode virar, traduzido, o nome de algo de um jogo existente: confira nas três línguas.
- Não prometa acessibilidade que não foi testada com a ferramenta de verdade. O que foi testado só com conferência automática é dito assim.
- Não esconda controle atrás de gesto que só existe no toque.
- O relatório não esconde o que falta.

## Conferência

- `node scripts/test-idiomas.mjs`.
- As cinco tarefas com o leitor de tela: saber quem está trabalhando; o estado da partida; o que acabou de acontecer; abrir o painel de um herói; rever um momento. Grave cada uma.
- As mesmas cinco tarefas só com o teclado.
- Fotos do mapa inteiro e da rota de perto com os três filtros de daltonismo e em tons de cinza. Fotos em `/hd/home/obra/iaorg-apoio/fotos/acesso/r<rodada>/`.
- A análise quadro a quadro dos três efeitos mais fortes.
- Leia cem frases do narrador em cada língua, em voz alta.
- A tela a 200% de ampliação, no computador e no celular.
- **Pelo menos três rodadas.**

## Quem vota: o júri do acesso

Preside o head de Interface e interação. Modelo: Fable.

| Olho | O que ele julga |
|---|---|
| **Designer de interação** (preside) | se cada caminho alternativo é tão bom quanto o principal |
| **Quem usa leitor de tela** | as cinco tarefas, de olhos fechados |
| **Especialista em visão de cores e em movimento** | as fotos com filtro, as piscadas, o movimento reduzido |
| **Leitor nativo das outras línguas** | se o inglês e o espanhol soam naturais e na voz do narrador |

Este júri é chamado em votos cruzados sempre que um item do roadmap diz `acesso` na coluna "Vota".

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | Leitor de tela | as cinco tarefas terminam sem ajuda, e o anúncio dos lances não inunda | quatro terminam; ou os lances frequentes atropelam os raros |
| 2 | Só o teclado | as cinco tarefas só com o teclado, com foco sempre visível e nunca preso | funciona, mas o foco some ou a ordem salta em algum ponto |
| 3 | Sem depender de cor | com os três filtros, os dois lados e pelo menos cinco tipos de tropa se distinguem | os lados se distinguem; os tipos de tropa, não |
| 4 | Movimento e piscadas | com o pedido de movimento reduzido, nada automático dura mais de 1 s; nenhum efeito pisca acima de três vezes por segundo | o movimento reduzido vale para a câmera, mas não para todos os efeitos |
| 5 | Contraste, tamanho e ampliação | contraste AA em tudo, alvos de 44 px, e a 200% nada some nem se sobrepõe | passa na conferência automática, mas a 200% algo se sobrepõe |
| 6 | Sem depender do som | com o som desligado, dez lances acompanhados e dez acertos | um tipo de informação só existe no som |
| 7 | Só crônica | sem carregar o mapa, sabe-se o estado da partida e o que aconteceu, e isso pesa quase nada | existe, mas falta o estado atual ou a ordem dos fatos |
| 8 | As outras línguas | o leitor nativo lê cem frases e não aponta frase estranha; a voz é a do narrador | correto e compreensível, mas com cara de tradução |
| 9 | Nenhum texto fora do dicionário | a varredura não acha texto de interface no código; toda chave existe nas três línguas | uma ou duas frases ficaram no código |
| 10 | Originalidade nas três línguas | nenhum nome do glossário, em nenhuma língua, é de jogo existente | certo em português; nas outras, não conferido |
| 11 | Relatório honesto | o relatório diz o que funciona, o que tem ressalva e o que falta, e o que foi testado com ferramenta de verdade | o relatório lista o que funciona e se cala sobre o resto |
| 12 | Roteiro | o texto lido em voz alta e o das outras línguas conta a ação nossa antes da mecânica do gênero, com o nome primeiro e o fato real marcado; a tradução não perde nem inventa fato | a tradução fica fiel, mas um rótulo entra no lugar do nome, ou a língua nova só fala da mecânica do jogo |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua o resultado das cinco tarefas com o leitor de tela e com o teclado, as fotos com filtro, a análise das piscadas, dez frases do narrador em cada língua e os pedidos às outras equipes, em ordem de gravidade. Diga com todas as letras o que não foi testado com ferramenta de verdade nem lido por leitor nativo. O pré-voto é dos três papéis, na régua acima.
