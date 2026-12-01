# Equipe de Narrativa

Três papéis: roteirista de jogos, redator de texto de interface e revisor de português. Head que dá a nota: 6 (narrativa).

**Seus arquivos:** `public/narrativa/**`, `scripts/test-narrativa.mjs` e `docs/rpg/NARRATIVA.md`.

**Leia também:** `docs/mundos/estudos/*.md` (a língua de cada mundo; a Biblioteca Arcana ainda não tem estudo: use `docs/rpg/equipes/biblioteca-arcana.md`), `public/worlds/index.js`, `docs/mundos/CONTRATO.md` (os eventos), `public/arquetipos.js` (as classes).

## Entregue (INTERFACES, seção 6)

1. `public/narrativa/index.js` com `narrar`, `nomeDeMissao` e `lema`, e um arquivo de voz por mundo (`public/narrativa/<id>.js`, os sete mundos e o escritório).
2. Cada mundo com voz própria. O mesmo commit de correção é "selou a brecha na muralha" na cidadela e "remendou a página rasgada" na biblioteca. Use os lugares e objetos que o estudo de cada mundo descreve.
3. Frases para **todos** os eventos do contrato e de INTERFACES (seção 2): os sete tipos de commit, os três tamanhos, teste que passa e que falha, criatura, feitiço (pela intenção e pela escala), conselho, nível, missão, aplauso, estação que liga e desliga.
4. Variedade: pelo menos quatro variantes para os eventos raros e seis para os frequentes, com escolha que não repete a mesma frase em seguida.
5. `scripts/test-narrativa.mjs`: todo evento de todo mundo devolve frase não vazia de até 90 caracteres, sem marcador esquecido; nenhum campo de texto livre do evento aparece na frase; as variantes existem.
6. `docs/rpg/NARRATIVA.md`: a voz de cada mundo em três linhas e dez frases de exemplo.

## Regras

- Português correto, frases curtas, sem jargão, sem emoji.
- Só vocabulário fixo, mais `quem.nome` e `quem.classe`. Nenhum texto de fora entra na frase.
- Nenhuma palavra, nome ou bordão de obra existente.
