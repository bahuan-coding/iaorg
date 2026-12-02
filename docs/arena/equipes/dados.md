# Equipe dos dados ao vivo e da estação

Cinco papéis, quem constrói: engenheiro de plugins do Claude Code, engenheiro de servidor Node, engenheiro de integrações (GitHub, CI, hospedagem) e engenheiro de validação (a lista do que pode sair) e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: Opus.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md), [`LEIA.md`](LEIA.md), [`../INTERFACES.md`](../INTERFACES.md), [`../../estacao/CONTRATO.md`](../../estacao/CONTRATO.md), [`../../mundos/SEU-JEITO.md`](../../mundos/SEU-JEITO.md), as fases [`../roadmap/04-dados-reais-ao-vivo.md`](../roadmap/04-dados-reais-ao-vivo.md) e [`../roadmap/05-seu-jeito-vira-o-mundo.md`](../roadmap/05-seu-jeito-vira-o-mundo.md), e o tópico "dados" de [`../ACERVO.md`](../ACERVO.md). A espinha (estação, vitrine, ponte, plugin) continua valendo. A regra que não se negocia: **quem decide o que aparece é a pessoa, e o que é estratégico nunca sai da empresa.**

**Seus arquivos:** `public/arena/fontes/**`, `server/arena/**`, `server/station.js`, `server/vitrine.js`, `public/assinatura.js`, `public/vitrine-fonte.js`, `plugins/iaorg/**`, `scripts/test-station.mjs`, `scripts/test-vitrine.mjs`, `scripts/test-assinatura.mjs`, `scripts/test-arena-servidor.mjs`, `scripts/simular-estacao.mjs`, `scripts/demo-ao-vivo.mjs`, `scripts/empresa-demo.mjs`, `docs/estacao/CONTRATO.md`, `docs/mundos/CONTRATO.md` e `docs/arena/DADOS.md`. Não edite mais nada: nem `server/index.js`, nem `server/engine.js`, nem `server/ponte.js`. Pode ler: `server/engine.js` (`hub.taps`, `snapshotHooks`), `server/github.js` (`history`, `pullState`, `ciState`), `server/railway.js` (as publicações), `server/tokens.js`, `public/arena/partida/` e os arquivos do motor.

**Atenção ao estado de hoje:** `server/station.js`, `server/vitrine.js`, `plugins/iaorg/hooks/estacao.mjs` e `public/assinatura.js` estão pela metade, com mudanças não gravadas de uma equipe parada no meio. `scripts/test-station.mjs` passa; `scripts/test-vitrine.mjs` falha em 2 conferências. Comece por aí: leia o que está no disco e termine.

## Entregue: o trabalho real chegando à partida

Itens `AR-DADO-003` a `AR-DADO-038` (os que não estão feitos), `AR-JEIT-001` a `AR-JEIT-003`, `AR-JEIT-005`, `AR-JEIT-016`, a parte de servidor de `AR-INTR-002`, `AR-INTR-003`, `AR-INTR-005`, `AR-INTR-006`, `AR-INTR-009`, `AR-INTR-010` e `AR-INTR-015`, e `AR-PUBL-016`. A matéria-prima herdada está em `AR-BASE-013`. Em outras fases: `AR-INTE-013`, `AR-INTE-022` e `AR-INTE-023` (com a equipe da interna), `AR-INTR-011`, `AR-INTR-017`, `AR-INTR-019`, `AR-PRIV-011`, `AR-PRIV-024`, `AR-DESE-021` e `AR-DOCS-013`. Depois do lançamento: `AR-POS-004` a `AR-POS-008`.

1. **Terminar o que está pela metade:** a assinatura do pedido, o gesto, os subagentes em paralelo, o aplauso e o limite do diário. `test-station` e `test-vitrine` passando inteiros. `scripts/test-assinatura.mjs` novo: paridade, letra por letra, entre `public/assinatura.js` e a cópia do hook, e 200 pedidos sintéticos cheios de nomes, valores, e-mails, chaves e caminhos.
2. **O que a estação ainda não manda:** o fim do subagente; o código opaco da frente de trabalho (o nome, só no nível `detalhe`); a contagem de tarefas da sessão; a fila local de reenvio para commit, push, PR e teste.
3. **O servidor da partida** (`server/arena/`): a partida de cada empresa calculada com as regras puras da equipe da partida; a gravação dos eventos saneados, um arquivo por partida; as rotas de estado e de eventos, com sessão (detalhe) e pela vitrine (saneado); reconexão sem pular nem repetir; ordem pela hora do servidor.
4. **As fontes do navegador** (`public/arena/fontes/`): simulada, gravada, vitrine (direto e consulta) e interna. Mesmo formato. Trocar de fonte por `?fonte=` não muda nada fora da pasta.
5. **O GitHub:** aviso com assinatura conferida (push, Pull Request, revisão) e, sem aviso, consulta periódica com o acesso que a empresa já cadastrou. Autor do commit → herói, sem expor e-mail. O mesmo commit pelo hook e pelo aviso vira um evento só. O histórico de um repositório como eventos passados.
6. **O CI, a publicação e os incidentes:** CI por commit (pendente, verde, vermelho); publicação que deu certo, que falhou e que foi desfeita, só de fonte autenticada; incidente e auditoria que abrem e fecham.
7. **A mana:** pela verba da empresa, que o servidor já calcula; por leitura de fora, só a fração; em quatro faixas na vitrine, nunca em número.
8. **O objetivo como evento:** progresso, marcos, marcos cumpridos e fim.
9. **Outras entradas:** o hook de git puro, para quem não usa o Claude Code; o gesto na skill `/iaorg:estacao`; o simulador e a demonstração estendidos aos eventos novos e apontados para a Arena.
10. **Confiança:** nada forjado (o token pessoal não cria entrega, nível, publicação nem incidente); o painel de saúde das fontes, só na interna; a conferência cruzada de uma hora de trabalho real.
11. **Os contratos em dia:** `docs/estacao/CONTRATO.md` e `docs/mundos/CONTRATO.md` com os campos e os eventos novos; `docs/arena/DADOS.md` com as fontes, as rotas e os limites.

## Regras

- **Lista do que pode sair**, nunca lista do que não pode. Campo que não está na lista não sai.
- Nunca sai, em nível nenhum: texto de pedido, conteúdo de arquivo, saída de comando, caminho completo, variável de ambiente.
- Na vitrine, nunca: `foco`, `runas`, nome de repositório, assunto de commit, título de tarefa ou de objetivo, mana em número.
- **A estação nunca atrasa nem quebra quem trabalha:** hooks assíncronos, prazo único de 2 s de rede, nada na saída, código de saída 0.
- Só a própria pessoa liga a estação. A empresa não liga por ela.
- Falha de rede nunca derruba o servidor. Limite em toda rota pública.
- Não chame serviço externo nos testes. Não escreva token, chave ou senha em arquivo, registro ou resposta.
- Se precisar montar uma rota em `server/index.js`, peça na resposta final a linha exata: quem edita é a direção.

## Conferência

- A cada mudança: `node --check`, os três testes da estação, `scripts/test-arena-servidor.mjs` e os testes antigos do projeto.
- O validador oficial do plugin: `claude plugin validate plugins/iaorg`.
- **Rode o roteiro inteiro com o simulador** (`node scripts/simular-estacao.mjs`) contra um servidor local e leia, linha a linha, o que chegou à rota pública. Procure como quem ataca: algum campo novo? algum texto? algum número que não devia?
- Abra dois navegadores na mesma partida e fotografe os dois no mesmo instante. Corte a rede de um por 30 s e compare de novo. Fotos em `/hd/home/obra/iaorg-apoio/fotos/dados/r<rodada>/`.
- Meça o atraso do evento ao lance em 50 eventos.
- Embaralhe a ordem de chegada de 100 eventos e confira que a partida é a mesma.
- **Pelo menos quatro rodadas.** A prova com uma sessão real do Claude Code depende de a linha de comando estar logada (`AR-BASE-031`); se não estiver, diga isso com todas as letras e prove com o hook de git puro.

## Quem vota: o júri dos dados

Preside o head de Privacidade e plataforma. Modelo: Fable.

| Olho | O que ele julga |
|---|---|
| **Engenheiro de privacidade** (preside) | cada campo que sai, contra a lista do que pode |
| **Atacante** | forjar, repetir, inundar, extrair: tenta de verdade |
| **Analista de dados do trabalho real** | se o que chegou à partida é o que aconteceu, com o `git log` e o CI na mão |
| **Desenvolvedor que liga a estação pela primeira vez** | se instala, liga, entende o que sai e consegue parar, sem ajuda |

Votos cruzados: `partida` (`AR-DADO-023`, `AR-DADO-026`, `AR-DADO-029`, `AR-DADO-033`), `reprise` (`AR-DADO-024`), `desempenho` (`AR-DADO-028`), `campanha` (`AR-DADO-015`) e `plataforma` (`AR-DADO-037`).

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | Nada vaza | com a empresa de segredos e 200 pedidos sintéticos, zero ocorrência em qualquer saída; cada campo novo entrou por lista do que pode | nada vaza nos testes, mas um campo novo é filtrado por lista do que não pode |
| 2 | O dado é verdadeiro | uma hora de trabalho real comparada com o `git log` e o CI: nenhum lance sem fato e nenhum fato coberto sem lance | bate no geral; um tipo de evento se perde ou se duplica |
| 3 | Nada forjado | o atacante com um token pessoal não cria entrega, nível, publicação nem incidente, e só mexe no próprio herói | as rotas recusam, mas um caminho lateral aceita |
| 4 | Tempo | do evento ao lance em até 2 s na interna e até 5 s na vitrine, medidos em 50 eventos | dentro do tempo na média, com caudas longas |
| 5 | Nunca atrapalha quem trabalha | com o servidor pendurado, o hook termina em 2 s, sem escrever nada, com código 0 | respeita o prazo, mas em algum caso escreve na saída ou demora mais |
| 6 | Ordem e duplicata | eventos embaralhados ou repetidos dão a mesma partida para todos | funciona em ordem; fora de ordem aparece uma diferença pequena |
| 7 | Queda e volta | quem perde a conexão volta com o estado certo; commit feito com o servidor fora chega depois | reconecta, mas pula ou repete um evento |
| 8 | Além da estação | GitHub, CI, publicação, incidente e mana chegam, cada um com teste e com fonte autenticada | duas ou três fontes prontas; as outras só desenhadas |
| 9 | A primeira vez | uma pessoa instala, liga e vê o próprio herói em poucos minutos, e sabe dizer o que sai e como parar | consegue, mas precisou de ajuda ou não soube dizer o que sai |
| 10 | A pessoa decide | ligar, pausar, mudar de nível e sumir da vitrine valem na hora e são da pessoa | valem, mas com atraso ou com um caminho em que a empresa decide por ela |
| 11 | Testes e contrato | cada regra tem teste que pega defeito plantado; os contratos descrevem o que o código faz | os testes cobrem o caminho feliz; o contrato está atrás do código |
| 12 | Roteiro | cada evento que chega vira, no contrato, o fato com hora e a ação nossa que ele mostra; nada chega à tela sem fato nem sem marca de simulação; texto de pedido e frase pessoal ficam fora | o contrato diz o fato, mas um evento chega sem a ação nossa que ele mostra, ou a simulação não vem marcada |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua a lista exata dos campos que saem em cada rota pública, o atraso medido, o que o atacante tentou e o resultado, e as linhas que precisam entrar em `server/index.js`. O pré-voto é dos quatro papéis, na régua acima.
