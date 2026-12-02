# Equipe da privacidade e da segurança

Esta é uma das duas metades do head de **Privacidade e plataforma** da direção. A outra é a [`plataforma`](plataforma.md). São dois pedidos porque os arquivos e a hora de entrar são diferentes; o júri é o mesmo.

Quatro papéis, quem constrói: analista de privacidade (escreve a lista do que pode sair e o modelo de ameaças), construtor de ataques (escreve os ataques como scripts que se repetem) e engenheiro de testes de vazamento e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: o ataque e o relatório de dedução em Fable; os scripts e os testes em Opus.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md), [`LEIA.md`](LEIA.md), [`../INTERFACES.md`](../INTERFACES.md) (seção 6), [`../../estacao/CONTRATO.md`](../../estacao/CONTRATO.md), a fase [`../roadmap/12-privacidade-e-seguranca.md`](../roadmap/12-privacidade-e-seguranca.md) e o tópico "privacidade" de [`../ACERVO.md`](../ACERVO.md). A regra é uma só: **lista do que pode sair; o que não está na lista não sai.** O risco novo da Arena não é o texto que vaza: é o que se deduz olhando a partida.

**Seus arquivos:** `scripts/test-vazamento.mjs`, `scripts/atacar-arena.mjs`, `docs/arena/PRIVACIDADE.md` e `docs/arena/AMEACAS.md`. Não edite mais nada. **Você acha e prova; quem corrige é a equipe dona do arquivo.** Descreva a correção exata na resposta final. Pode ler tudo: `server/station.js`, `server/vitrine.js`, `server/arena/`, `server/ponte.js`, `mundos/`, `plugins/iaorg/`, `public/arena/`, e os testes `scripts/test-station.mjs` e `scripts/test-vitrine.mjs` (uma auditoria anterior corrigiu nove achados, cada um com teste).

## Entregue: a lista, o ataque e a prova

Itens `AR-PRIV-001` a `AR-PRIV-030` (o `AR-PRIV-023` já está feito), mais `AR-JEIT-004`. Depois do lançamento: `AR-POS-016`.

1. **`docs/arena/PRIVACIDADE.md`:** a lista do que pode sair na versão pública (classe, nível, tipo de lance, tamanho, número da rota, hora, progresso do objetivo, faixa de mana) e a lista do que nunca sai. Campo por campo, rota por rota. E a decisão escrita de não ter conversa pública nem texto livre de espectador.
2. **`scripts/test-vazamento.mjs`:** uma empresa de mentira cheia de segredos (um exemplo de cada item da lista do que nunca sai). Nenhum aparece nas rotas públicas, na gravação pública, no HTML, na montagem do site nem no vídeo exportado. Campo fora da lista do que pode reprova.
3. **`docs/arena/AMEACAS.md`:** o modelo de ameaças. Para cada superfície (estação, plugin, servidor da partida, vitrine, ponte, site público, versão interna): quem ataca, o que quer, que proteção existe e o que falta.
4. **`scripts/atacar-arena.mjs`:** os ataques, de verdade e repetíveis: token roubado, evento repetido, evento em nome de outra pessoa, entrega forjada, inundação de aplausos e de conexões, nomes maliciosos, aviso de fora reenviado, corpo grande demais na ponte.
5. **O relatório de dedução:** receba só o que a versão pública mostra durante uma semana simulada e escreva tudo o que conseguiu deduzir: a rotina de cada pessoa pela hora dos lances; o ritmo da empresa pelo volume; onde ela investe pela divisão das rotas; os incidentes pelo Guardião; a verba pela mana; a identidade numa equipe pequena; a mesma pessoa seguida por meses pelo código opaco. Para cada dedução: a proteção proposta, com teste, ou a pergunta para o dono.
6. **A auditoria de dedução da assinatura do pedido** (`AR-JEIT-004`): dá para adivinhar o assunto pelos campos?
7. **A pessoa decide:** sair das gravações futuras; o prazo de guarda das gravações; se a pública diz quem é pessoa e quem é agente.
8. **O texto claro de privacidade**, em duas páginas curtas: para quem liga a estação e para quem assiste. Cada frase corresponde a um teste ou a uma regra do código.
9. **A rotina:** o parecer do atacante a cada equipe que fecha com superfície pública; o teste de vazamento pronto para o CI; o passo a passo de resposta a vazamento (fechar o portão em um commit), ensaiado.
10. **As perguntas de base legal**, escritas, para quem pode respondê-las. Não dê orientação jurídica.

## Regras

- Lista do que pode, nunca lista do que não pode.
- Ataque só o que é nosso: os servidores locais desta máquina. Nada contra serviço de terceiros nem contra o site no ar.
- Não use segredo de verdade em teste. A empresa de segredos é de mentira.
- Cada proteção é pesada: o que ela custa em dinheiro e em graça da partida. Proteção que mata a partida vai ao dono como pergunta, não como decisão sua.
- Não esconda achado. O que não foi corrigido vai escrito, com o risco.
- Nada vai a público antes de o relatório de dedução existir.

## Conferência

- `node scripts/test-vazamento.mjs` e `node scripts/atacar-arena.mjs` contra um servidor local com a empresa de segredos.
- **Plante um vazamento de propósito** (um campo a mais numa rota pública) e confira que o teste pega. Teste que não pega defeito plantado não vale.
- Leia a saída bruta de cada rota pública, linha a linha, como quem procura.
- Monte o site com um arquivo interno de isca e confira que a montagem falha.
- Ensaie o fechamento do portão num site de teste e anote os horários.
- **Pelo menos três rodadas**, e uma nova a cada equipe que fecha com superfície pública.

## Quem vota: o júri do head de Privacidade e plataforma

Modelo: Fable. Ataca por conta própria.

| Olho | O que ele julga |
|---|---|
| **Engenheiro de privacidade** (preside) | cada campo de cada rota, contra a lista |
| **Atacante** | tenta de novo, por caminhos que quem construiu não pensou |
| **Engenheiro de plataforma** | a ponte, os limites, os segredos, o portão, a montagem |
| **Revisor de custo** | o preço de cada proteção, em dinheiro e em graça da partida |

Este júri é chamado em votos cruzados sempre que um item do roadmap diz `privacidade` na coluna "Vota". É o júri mais chamado do roadmap.

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | A lista do que pode | uma lista só, completa, campo por campo e rota por rota; o código e o teste seguem a mesma lista | a lista existe, mas o código filtra por conta própria em algum ponto |
| 2 | Zero vazamento | com a empresa de segredos, nenhuma ocorrência em nenhuma saída pública, e o defeito plantado é pego | nada vaza hoje, mas o teste não cobre uma das saídas (gravação, montagem ou vídeo) |
| 3 | Dedução | o relatório lista o que um observador paciente deduz em uma semana, e cada dedução tem proteção com teste ou decisão do dono registrada | os riscos estão listados, sem destino para cada um |
| 4 | Ataque de verdade | os ataques rodam, repetem-se com um comando e o resultado de cada um está escrito | os ataques foram pensados e descritos, mas não rodados |
| 5 | Abuso | toda rota pública tem limite por endereço, por empresa e no total, com teste | as rotas antigas têm; uma rota nova ficou sem |
| 6 | Nada forjado | com um token pessoal roubado, só se mexe no próprio herói, dentro do limite | recusa o óbvio; um evento lateral passa |
| 7 | A pessoa decide | ligar, pausar, sumir da vitrine e sair das gravações futuras valem na hora e são da pessoa | valem, mas sair das gravações ainda não existe |
| 8 | O que sai da máquina e do servidor | a ponte só recebe; o servidor interno só empurra; nada além do saneado trafega; token em tempo constante | funciona assim, sem teste para o caso de token errado ou corpo grande |
| 9 | Texto claro | duas páginas que qualquer pessoa entende, e cada frase tem um teste ou uma regra por trás | o texto é claro, mas promete algo que nenhum teste garante |
| 10 | Proteção na medida | cada proteção tem o preço escrito, e nenhuma mata a graça da partida sem o dono decidir | protege bem, mas tirou algo da partida sem perguntar |
| 11 | Rotina e resposta | o atacante entra a cada equipe que fecha; o teste roda a cada mudança; o portão fecha em menos de 5 minutos, ensaiado | a rotina está escrita, mas o ensaio de fechar o portão não foi feito |
| 12 | Roteiro | o roteirista confere cada lance novo contra a lista do que pode sair e prova que contar a ação nossa não expõe dado pessoal nem texto de pedido; o ataque não acha nenhum dos dois na tela | a lista cobre os dados, mas um lance conta a ação nossa de um jeito que deixa pista de pessoa ou de pedido |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua a lista do que pode em uma tabela, cada ataque com o resultado, o relatório de dedução com o destino de cada dedução, e as perguntas que só o dono responde. O pré-voto é dos três papéis, na régua acima.
