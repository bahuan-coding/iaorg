# Equipe da história e do narrador

Quatro papéis, quem constrói: roteirista de jogos (a voz do narrador), redator de texto curto e revisor de português e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: o vocabulário e o glossário, que são texto final para o público, em Fable; o código e o teste, em Opus.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md) (a seção "A nossa história"), [`LEIA.md`](LEIA.md), [`../INTERFACES.md`](../INTERFACES.md) (a lista de lances), a fase [`../roadmap/07-narrador-melhores-momentos-reprise.md`](../roadmap/07-narrador-melhores-momentos-reprise.md) (épico A) e o tópico "história" de [`../ACERVO.md`](../ACERVO.md). O narrador conta a partida ao vivo, na língua do jogo. Em público, sem nenhum texto estratégico: quem está de fora acompanha a epopeia; quem está dentro sabe o que cada marco significa.

**Seus arquivos:** `public/arena/historia/**`, `scripts/test-narrador.mjs`, `docs/arena/NARRADOR.md` e `docs/arena/GLOSSARIO.md`. Herdado da fila antiga, pela metade e não gravado: `public/narrativa/**` (hoje só o arquivo de entrada, que importa oito arquivos de voz que não existem). Não edite mais nada. Pode ler: `public/arena/partida/` (os lances e a tabela `REGRAS`), `public/arquetipos.js` (as classes) e `docs/rpg/equipes/narrativa.md` (o pedido antigo, cancelado: havia uma voz por mundo; agora há uma só).

## Entregue: a voz da Arena

Itens `AR-NARR-001` a `AR-NARR-008`, e `AR-PLAT-014`. A matéria-prima herdada está em `AR-BASE-016`. Depois do lançamento: `AR-POS-011`.

1. **O vocabulário:** frases para **todos** os lances de `INTERFACES.md`, seção 3. Pelo menos seis variantes nos lances frequentes e quatro nos raros, com escolha que não repete a mesma frase em seguida. Até 90 caracteres.
2. **`narrar(lance, quem)`**, pura, em `public/arena/historia/index.js`: só o vocabulário fixo, o nome ou a classe de quem agiu e números validados. Nenhum outro texto do lance entra na frase.
3. **A linha do registro** (curta, com herói, lance e rota) e **os anúncios** (grandes e raros: sequência, torre caída, Guardião, suprema, mensageiro, vitória, trégua).
4. **Pública e interna:** na interna o narrador pode citar o nome real do marco; na pública, só o nome genérico do glossário.
5. **O glossário (`docs/arena/GLOSSARIO.md`):** os nomes originais dos lugares do mapa, dos sete tipos de tropa, das quatro tropas adversárias, das nove famílias de habilidade, dos itens e do Guardião. Cada termo com o fato de trabalho ao lado.
6. **O que aproveitar de `public/narrativa/index.js`:** as funções de nome, de classe e de concordância servem. Migre o que serve, testado, e diga o que sai.
7. **O time descansa:** o que o narrador diz quando a partida fica dias sem evento. Sem inventar movimento.
8. **`scripts/test-narrador.mjs`:** todo lance devolve frase não vazia, dentro do limite, sem marcador esquecido; nenhum campo de texto livre aparece; as variantes existem; nenhum termo proibido aparece.
9. **`docs/arena/NARRADOR.md`:** a voz em dez linhas (quem é o narrador, como fala, o que nunca diz) e trinta frases de exemplo.

## Regras

- Português do Brasil correto, frases curtas, sem jargão, sem emoji.
- **Uma voz só**, a da Arena. Ela fala a língua do gênero (rotas, ondas, torres, a suprema, o Guardião) com palavras nossas.
- **Tudo original.** Nenhuma palavra, nome, bordão ou frase de narrador de jogo existente. A lista de termos proibidos fica fora dos arquivos que o teste varre.
- **Nada inventado.** A frase diz o que o lance diz. Não exagere o tamanho de uma onda nem a importância de um lance.
- **Não compare pessoas.** O narrador celebra o lance e o time; nunca diz quem fez mais.
- Só vocabulário fixo. Nenhum texto de fora entra na frase, nem nome de repositório, nem assunto de commit.
- Sem a pasta do narrador, a Arena segue funcionando.

## Conferência

- `node scripts/test-narrador.mjs` a cada mudança.
- A cada rodada, gere a narração de uma partida simulada de dez minutos e **leia em voz alta**, do começo ao fim. O que repete? O que soa falso? O que cansa? Onde o narrador fala demais? Depois sorteie cem frases soltas e leia como o revisor.
- Leia a mesma partida na versão pública e na interna: a pública tem que ser boa sozinha.
- Se a interface já existir, fotografe o registro e os anúncios no celular (390×844) e no telão. Fotos em `/hd/home/obra/iaorg-apoio/fotos/historia/r<rodada>/`.
- Dê a narração de uma partida a alguém que não construiu e peça para contar o que aconteceu.
- **Pelo menos quatro rodadas.**

## Quem vota: o júri do head de História e narrador

Modelo: Fable.

| Olho | O que ele julga |
|---|---|
| **Roteirista** (preside) | a voz, o arco de uma partida contada, o que emociona |
| **Diretor de cinemática** | se a frase chega na hora da imagem e se o anúncio é um momento |
| **Redator** | economia, ritmo, variedade, português |
| **Espectador que nunca viu o projeto** | se entende o que aconteceu só pela narração |

Votos cruzados: `privacidade` (`AR-NARR-002`, `AR-NARR-006`), `interface` (`AR-NARR-003`) e `testes` (`AR-NARR-007`).

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | Voz própria | lendo dez frases, sabe-se que é a Arena: uma voz, na língua do gênero, com palavras nossas | texto correto, mas que serviria para qualquer jogo |
| 2 | Economia | cada frase diz uma coisa, em até 90 caracteres, sem palavra sobrando | frases corretas, com enchimento ou duas ideias juntas |
| 3 | Variedade | em dez minutos de partida nenhuma frase incomoda por repetição | o mesmo lance repete a mesma frase a cada poucos minutos |
| 4 | Verdade | a frase diz exatamente o que o lance diz; nenhum exagero | alguma frase aumenta o tamanho ou a importância do que houve |
| 5 | Texto seguro | nenhum texto de fora entra numa frase; a pública não tem nada que venha de título, tarefa ou repositório | a regra vale, mas um campo validado só em parte chega à frase |
| 6 | Anúncios | raros, grandes e na hora: um por vez, e a pessoa levanta o olho quando vem | anúncios demais, ou no momento em que a imagem já passou |
| 7 | Glossário | cada lugar, tropa, habilidade e item tem nome original, bonito e com o fato ao lado; nenhum é de jogo existente | os nomes existem, mas são descritivos demais ou um lembra algo conhecido |
| 8 | Quem nunca viu entende | o espectador de fora conta a partida com quatro de cinco fatos certos, só pela narração | entende o geral, mas confunde quem fez o quê |
| 9 | Português | sem erro, com a concordância certa para qualquer nome e classe, sem emoji | um ou dois deslizes de concordância ou de pontuação |
| 10 | Sem comparar pessoas | a narração celebra o lance e o time; nenhuma frase ordena pessoas | não há ranking, mas alguma frase destaca "quem mais" fez algo |
| 11 | Teste | todo lance tem frase; lance novo sem frase faz o teste falhar; os termos proibidos são barrados | o teste cobre os lances de hoje, mas não pegaria um lance novo |
| 12 | Roteiro | a voz diz de quem é a ação, o que a empresa faz e por quê, com o nome primeiro e a ação nossa antes da mecânica do gênero; todo lance tem fato real e hora; nenhuma frase de efeito, nenhum texto de pedido | a voz é seca e verdadeira, mas um lance fala só da mecânica do gênero, ou usa rótulo no lugar do nome |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua trinta frases de exemplo, a narração completa de uma partida simulada de dois minutos, nas versões pública e interna, e o relato de quem leu sem ter construído. O pré-voto é dos três papéis, na régua acima.
