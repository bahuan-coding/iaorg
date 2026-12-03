# Equipe da campanha e da história real

Quatro papéis, quem constrói: roteirista de campanha, pesquisador do histórico (lê o `git log` e os registros e monta a tabela de fatos) e engenheiro de ferramentas e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: a crônica e os títulos, que são texto final para o público, em Fable; a ferramenta e o teste, em Opus; a extração do histórico, em Sonnet ou Haiku.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md) (a seção "A nossa história"), [`LEIA.md`](LEIA.md), [`../INTERFACES.md`](../INTERFACES.md) (seção 7, a gravação), a fase [`../roadmap/06-campanha-e-historia-real.md`](../roadmap/06-campanha-e-historia-real.md) e o tópico "história" de [`../ACERVO.md`](../ACERVO.md). O dono pediu a trajetória real da empresa narrada e aberta ao público na internet, em tempo real. Ela é contada com fatos: cada torre que cai aponta para algo que aconteceu, com data.

**Seus arquivos:** `public/arena/campanha/**`, `scripts/capitulos.mjs`, `scripts/test-campanha.mjs` e `docs/arena/CAMPANHA.md`. Não edite mais nada. Pode ler: `public/arena/partida/` (as regras e a gravação), `public/arena/historia/` (o narrador e o glossário), `docs/chegada/RETOMAR.md` e `docs/arena/DIRECAO.md` (o que aconteceu em 30/11/2026), e o `git log` do ramo.

## Entregue: os capítulos da nossa história

Itens `AR-CAMP-001` a `AR-CAMP-024`. Em outras fases: `AR-INTE-019` (com a equipe da interna), `AR-LANC-020`, `AR-POS-001` e `AR-POS-003`.

1. **O formato do capítulo:** um arquivo com título público (na língua do jogo, do glossário), período, a gravação dos eventos e o resultado (vitória, trégua ou em curso). E o índice da campanha.
2. **Duas camadas de texto:** a pública, sem nada estratégico, e a interna, com o que cada marco significa. A interna vive nos dados da instância interna, **nunca** no repositório nem no site público.
3. **`scripts/capitulos.mjs`:** transforma o histórico de commits de um período em gravação de partida (tipo, tamanho e hora de cada commit; sem assunto na camada pública). O mesmo período dá sempre a mesma gravação.
4. **O capítulo "A chegada"** (30/11/2026): do primeiro commit do ramo (`6bf31ca`) ao fechamento do portão (`d482349`). Com a tabela "marco → fato → prova".
5. **O capítulo "A Arena"**, em curso: começa na direção nova (`bb64d58`). Os votos aprovados são os marcos. Ele se atualiza a cada equipe que fecha.
6. **A reprovação faz parte da história:** o capítulo conta que a primeira versão pública foi reprovada e que o trabalho recomeçou pelo mapa. Na língua do jogo, sem citar ninguém, sem esconder o fato.
7. **Os objetivos como partidas:** o objetivo dado pelo dono abre um capítulo; ele divide o objetivo em até 11 marcos (as torres); o capítulo fecha em vitória ou em trégua, com um resumo tirado dos dados.
8. **A crônica do capítulo:** de 10 a 20 linhas, feitas do vocabulário do narrador e dos fatos. E "onde estamos": a frase de entrada, que diz o capítulo atual e quanto falta para o Núcleo.
9. **Ao vivo, aberto ao público:** o resumo de 20 s para quem chega no meio; os melhores momentos do último capítulo quando ninguém trabalha; o aviso de capítulo novo por arquivo estático; endereços que não mudam.
10. **`scripts/test-campanha.mjs`** e **`docs/arena/CAMPANHA.md`** (o formato, como fechar um capítulo, como conferir os fatos).

O capítulo de abertura com o projeto base (`AR-CAMP-008`) **não** é feito agora: depende do acordo do autor do projeto base, que só o dono pode pedir.

## Regras

- **Nada inventado.** Sem fato, não há marco. Sem marco, a torre não cai.
- **Nada estratégico na camada pública:** nenhum nome de cliente, valor, plano, frase de reunião ou título real de objetivo. O repositório é público: a camada interna não entra nele nem como exemplo.
- **Não compare pessoas.** A história é do time. A crônica pública usa classes, não nomes.
- Não cite o dono nem ninguém por nome na camada pública. Não esconda o que foi reprovado.
- Tudo original: títulos de capítulo e nomes de marco na língua do jogo, sem termo de jogo existente.
- Não escreva assunto de commit na gravação pública, mesmo sendo o repositório público: a regra da versão pública é a mesma para todos.

## Conferência

- `node scripts/test-campanha.mjs` e `node scripts/capitulos.mjs` a cada mudança. Rode a ferramenta duas vezes no mesmo período e compare as saídas.
- **A conferência de fatos:** sorteie dez frases da crônica de cada capítulo e ache, em até um minuto cada, o commit ou o registro que as sustenta. Anote em ficha.
- Abra o capítulo na Arena (`/arena.html?partida=<arquivo>`) e assista do começo ao fim, na velocidade normal e em 8×. Se a reprise já existir, assista aos melhores momentos. Fotos em `/hd/home/obra/iaorg-apoio/fotos/campanha/r<rodada>/`.
- Dê a crônica pública a alguém que não construiu e peça para contar a história.
- Busque no repositório qualquer texto da camada interna: não pode haver nenhum.
- **Pelo menos quatro rodadas.**

## Quem vota: o júri da campanha

Preside o head de História e narrador. Modelo: Fable.

| Olho | O que ele julga |
|---|---|
| **Roteirista** (preside) | se há história: começo, virada, fim; se dá vontade de ver o próximo capítulo |
| **Conferente de fatos** | cada frase e cada marco contra o `git log` e os registros |
| **Engenheiro de privacidade** | a camada pública, lida como quem procura o que não devia estar ali |
| **Espectador que nunca viu o projeto** | se entende e reconta |

Votos cruzados: `privacidade` (`AR-CAMP-003`, `AR-CAMP-004`, `AR-CAMP-012`, `AR-CAMP-019`), `historia` (`AR-CAMP-011`, `AR-CAMP-018`, `AR-CAMP-020`, `AR-CAMP-022`), `interface` (`AR-CAMP-017`), `reprise` (`AR-CAMP-021`) e `plataforma` (`AR-CAMP-023`, `AR-CAMP-024`).

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | Fato por trás de tudo | cada marco e cada frase da crônica têm um fato com data, achado em até um minuto | a maioria tem; duas ou três frases são "clima", sem fato |
| 2 | Há história | o capítulo tem começo, virada e fim, e o espectador quer o próximo | os fatos estão em ordem, mas é uma lista, não uma história |
| 3 | Quem nunca viu reconta | o espectador de fora conta o capítulo com quatro de cinco fatos certos | entende o tema, mas erra a ordem ou o desfecho |
| 4 | Duas camadas separadas | a camada interna não existe no repositório nem na montagem pública, e a montagem falha com uma isca | estão separadas por convenção, sem nada que barre um engano |
| 5 | Nada estratégico em público | lida por quem procura, a camada pública não entrega nome, valor, plano nem título real | nada grave, mas uma frase permite deduzir algo que não devia |
| 6 | Honestidade | o que foi reprovado está contado, sem enfeite e sem esconder | o fato está lá, mas amaciado até não se entender |
| 7 | Sem comparar pessoas | a história é do time; ninguém é ordenado nem citado por nome em público | não há ranking, mas uma frase destaca alguém de forma que compara |
| 8 | A ferramenta | o mesmo período dá sempre a mesma gravação; o número de ondas bate com o de commits | funciona, mas com ajuste manual depois |
| 9 | A crônica | de 10 a 20 linhas que se leem com gosto, na voz do narrador | correta, mas burocrática |
| 10 | Quem chega no meio | o resumo de 20 s situa a pessoa; sem ninguém trabalhando, a tela toca o último capítulo com a data | há resumo, mas longo ou genérico; ou a tela vazia não diz a data |
| 11 | O fim do capítulo | vitória e trégua têm cena, texto e resumo próprios, tirados dos dados | fecha, mas com resumo escrito à mão |
| 12 | Roteiro | cada capítulo conta o que a empresa fez, quem fez e por quê, com fatos reais datados e simulação marcada, e quem assiste sai sabendo quem somos; título e crônica secos, sem texto de pedido | o capítulo é verdadeiro, mas um título ou um lance é de gênero sem ação nossa, ou alguém de fora pede explicação |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua a tabela "marco → fato → prova" do capítulo "A chegada", a crônica pública inteira, o resultado da conferência de fatos e o resultado da busca pela camada interna no repositório. O pré-voto é dos três papéis, na régua acima.
