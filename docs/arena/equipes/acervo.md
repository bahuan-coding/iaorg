# Equipe do acervo e da documentação

Quatro papéis, quem constrói: documentarista (organiza tudo por tópico), redator técnico e conferente de caminhos e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: a escrita em Fable; a conferência dos caminhos, a listagem de arquivos e a redução de fotos são coleta, em Sonnet ou Haiku.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md), [`LEIA.md`](LEIA.md), [`../METODO.md`](../METODO.md), [`../ACERVO.md`](../ACERVO.md), [`../ROADMAP.md`](../ROADMAP.md) e a fase [`../roadmap/17-documentacao-e-acervo.md`](../roadmap/17-documentacao-e-acervo.md). O dono pediu um acervo no feitio de documentário, com um tópico para cada assunto, e um roadmap escrito de modo a não deixar ninguém sem o material de que precisa. A medida do seu trabalho é o tempo que uma pessoa nova leva para achar o que precisa.

**Seus arquivos:** `docs/arena/ACERVO.md`, `docs/arena/METODO.md`, `docs/arena/DECISOES.md`, `docs/arena/fotos/**`, `docs/arena/guias/**`, `docs/arena/observacoes/LEIA.md`, `docs/arena/observacoes/_modelo.md`, `README.md` e `CONTRIBUTING.md`. Não edite mais nada: nem o roadmap, nem as equipes, nem o contrato, nem os votos (são da direção), nem os documentos de cada equipe (são delas). Se um documento alheio está errado, escreva o pedido na resposta final. Pode ler tudo em `docs/`.

## Entregue: tudo achável em um minuto

Itens `AR-DOCS-001`, `AR-DOCS-002`, `AR-DOCS-005`, `AR-DOCS-007` a `AR-DOCS-010`, `AR-DOCS-012`, `AR-DOCS-014` a `AR-DOCS-019` e `AR-DOCS-023`, mais `AR-MULT-015`.

1. **O acervo em dia** (`ACERVO.md`): por tópico, o caminho de cada documento, contrato, foto, estudo e código. O que existe fica separado do que ainda vai nascer. Quando uma equipe cria um documento, ele entra; quando algo muda de lugar, o caminho muda.
2. **O método** (`METODO.md`) em dia, com o modelo de ficha.
3. **As fichas de observação:** confira se as fichas de todas as equipes seguem o modelo e estão no tópico certo. Você não edita ficha de outra equipe: pede.
4. **As fotos de registro** (`docs/arena/fotos/`): pequenas (até 300 KB cada), as aprovadas e as reprovadas de cada voto, com um arquivo de legendas que diz data, câmera, rodada e voto.
5. **O registro das decisões do dono** (`DECISOES.md`): data, a frase, onde a decisão vale e onde está a fonte. Só o que está registrado em algum documento do repositório ou foi dito à direção. Nada deduzido.
6. **"O que foi reprovado e por quê"**, vivo: a cada rodada reprovada, uma entrada com as fotos e as três correções pedidas.
7. **O teste do minuto:** cinco tarefas sorteadas do roadmap; para cada uma, uma pessoa ou agente novo recebe só o caminho do acervo e lista, em até um minuto, tudo o que precisa ler.
8. **Os guias**, em `docs/arena/guias/`: "do zero ao meu time na Arena em cinco minutos"; o de quem liga a estação (o que sai, o que nunca sai, como parar); o de quem assiste (como ler o mapa); como contribuir com a Arena (originalidade, régua, método, donos de arquivo); e o de uma empresa que se instala.
9. **A Arena no `README.md`**, só depois de o dono abrir o portão. Até lá, o README não promete o que está fechado.
10. **A conferência semanal:** uma linha datada no diário do roadmap dizendo o que foi conferido e o que estava fora do lugar.
11. **Os documentos para fora em inglês**, antes do lançamento mundial.

## Regras

- **Não escreva estado, número, caminho ou data sem conferir.** O que não der para conferir fica "a confirmar".
- Confira a hora com `date` antes de escrever hora.
- Nada estratégico, nenhuma senha, chave, token ou dado pessoal. O repositório é público.
- Não compare pessoas.
- Português do Brasil simples, frases curtas, sem jargão desnecessário.
- Não apague o que foi reprovado: guarde, com o motivo.
- Não crie documento novo quando cabe numa linha de um que existe.
- Nenhuma foto grande no repositório: as de trabalho ficam em `/hd/home/obra/iaorg-apoio/fotos/`.

## Conferência

- Rode o guarda do roadmap e a conferência dos caminhos do acervo (quando a equipe dos testes tiver entregado; antes disso, confira com um comando simples que testa a existência de cada caminho).
- **Faça o teste do minuto de verdade**, com um agente que não viu nada, e cronometre.
- Abra dez caminhos sorteados do acervo: cada um leva ao que promete?
- Leia três tópicos do começo ao fim como quem vai executar uma tarefa amanhã: falta algo? sobra algo?
- Busque no que você escreveu por nome de pessoa, valor, endereço de e-mail e termo de jogo existente.
- **Pelo menos três rodadas.**

## Quem vota: o júri do acervo

Preside o head de História e narrador. Modelo: Fable.

| Olho | O que ele julga |
|---|---|
| **Redator** (preside, pelo head de História e narrador) | clareza, economia, português |
| **Bibliotecário** | a organização por tópico; se cada coisa está num lugar só e no lugar certo |
| **Agente novo, que nunca viu o projeto** | recebe uma tarefa e o caminho do acervo: começa certo? em quanto tempo? |
| **Revisor de privacidade** | se algum documento do repositório tem o que não devia ser público |

Este júri é chamado em votos cruzados sempre que um item do roadmap diz `acervo` na coluna "Vota".

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | Acha em um minuto | em cinco tarefas sorteadas, o agente novo lista em até um minuto tudo o que precisa, sem faltar nada essencial | acha em dois ou três minutos, ou falta um documento essencial numa das cinco |
| 2 | Nenhum caminho quebrado | todo caminho marcado como existente existe; o que vai nascer está separado | um ou dois caminhos quebrados ou trocados |
| 3 | Nada inventado | cada estado, número e data tem de onde veio; o que não foi conferido está marcado | tudo plausível, mas um número ou um estado sem origem |
| 4 | Por tópico, como num documentário | quem lê um tópico entende a história dele: o que foi pedido, o que existe, o que foi reprovado, o que falta | os caminhos estão lá, mas é uma lista, sem a história |
| 5 | Nada que não devia ser público | nenhum texto estratégico, nome de terceiro, valor ou dado pessoal | nada grave, mas um detalhe que seria melhor fora |
| 6 | O reprovado está guardado | toda rodada reprovada tem entrada, com as fotos e as três correções | as reprovações estão citadas, sem as provas |
| 7 | As decisões do dono | cada decisão tem data, frase e fonte; nenhuma foi deduzida | as decisões estão certas, mas sem a fonte de uma ou duas |
| 8 | Português simples | frases curtas, palavras comuns, nenhuma sigla sem explicação | correto, mas com jargão ou frases longas |
| 9 | Está vivo | a última conferência tem menos de uma semana e deixou linha datada | organizado, mas parado há semanas |
| 10 | Uma coisa, um lugar | nenhuma regra é repetida em dois documentos com textos diferentes | a mesma regra aparece em dois lugares, com palavras que divergem |
| 11 | O método é seguido | as fichas de observação seguem o modelo, têm prova e viraram itens ou correções | há fichas, mas sem prova ou sem destino |
| 12 | Roteiro | a documentação diz de quem é cada ação e o que a empresa fez, com nome e hora, e o acervo guarda o roteiro e as fichas do roteirista por tópico; nenhum texto de pedido nem frase de efeito | o acervo é achável, mas um texto descreve a mecânica do gênero sem dizer qual ação nossa ela mostra |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua os tempos do teste do minuto, a lista de caminhos quebrados que achou (mesmo os que consertou), a busca por texto que não devia ser público e os pedidos aos donos de documentos alheios. O pré-voto é dos três papéis, na régua acima.
