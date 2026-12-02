# Equipe da reprise dirigida e dos melhores momentos

Cinco papéis, quem constrói: diretor de fotografia de jogos (planos e enquadramento), programador de câmera, montador técnico (seleção e cortes) e engenheiro de gravação e reprodução e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: Opus.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md) (a seção "A nossa história": melhores momentos e ao vivo), [`LEIA.md`](LEIA.md), [`../INTERFACES.md`](../INTERFACES.md) (seções 3, 4 e 7), a fase [`../roadmap/07-narrador-melhores-momentos-reprise.md`](../roadmap/07-narrador-melhores-momentos-reprise.md) (épicos B a E) e o tópico "história" de [`../ACERVO.md`](../ACERVO.md). O dono pediu uma história que determina e controla os movimentos, para assistir por alguns minutos. É o que o visitante vê primeiro, e é o que aparece quando ninguém está trabalhando.

**Seus arquivos:** `public/arena/diretor/**`, `scripts/gravar-reprise.mjs`, `scripts/test-reprise.mjs` e `docs/arena/REPRISE.md`. Não edite mais nada. Pode ler: os arquivos do motor na raiz de `public/arena/` (a câmera, o relógio, a pausa e o instante), `public/arena/partida/` (a gravação e o determinismo), `public/arena/elenco/`, `public/arena/historia/` (o narrador), `public/arena/hud/` (a barra da linha do tempo) e `scripts/foto-arena.mjs`.

## Entregue: o diretor, a linha do tempo e os melhores momentos

Itens `AR-NARR-009` a `AR-NARR-028`, mais `AR-JEIT-015`. Com outras equipes: `AR-CAMP-021`, `AR-PUBL-021`, `AR-LANC-004` e `AR-LANC-005`. Depois do lançamento: `AR-POS-002` e `AR-POS-012`.

1. **O tocador de gravação:** 1×, 8×, 60× e salto, sempre com o mesmo resultado. Ir para qualquer instante em menos de 1 s, com pontos de controle. Voltar ao vivo sem recarregar.
2. **A pontuação dos momentos:** uma tabela pública de pesos por lance (a vitória pesa mais que o Guardião, que pesa mais que a torre, que pesa mais que a suprema…). As marcas de momento saem dela e ficam com a gravação.
3. **O modo diretor, ao vivo:** segue o momento de maior peso, com quatro planos (geral, rota, herói, torre), e volta ao plano geral. Cada plano dura pelo menos 2,5 s. Nenhum corte no meio de uma suprema nem da queda de uma torre.
4. **As regras de enquadramento:** o assunto inteiro na tela, nunca atrás de árvore nem de interface; movimento suave.
5. **O controle:** quem assiste assume a câmera com um gesto e a devolve ao diretor com um botão.
6. **Os melhores momentos:** de uma partida de qualquer duração para 2 a 4 minutos. Seleção automática, com o contexto antes e depois de cada momento. Roteiro em três atos, com o narrador entre os cortes.
7. **É o que abre a página**, e toca em laço quando ninguém trabalha, com a data do que se vê. Nunca um time simulado.
8. **A reprise do dia em um minuto.**
9. **O roteiro ajustado à mão:** um arquivo por capítulo deixa a direção trocar, cortar e ordenar os momentos. Só momentos reais.
10. **`scripts/gravar-reprise.mjs`:** exporta a reprise em vídeo 1080p, sem tela, e a foto de 1200×630 do momento de maior peso. Os arquivos ficam fora do repositório.
11. **`scripts/test-reprise.mjs`** (determinismo do tocador, seleção, saltos) e **`docs/arena/REPRISE.md`** (a tabela de pesos, as regras de plano e de corte, o formato do roteiro, o tamanho da gravação por hora).

A trilha da reprise (`AR-NARR-020`) é da equipe do som: deixe as marcas de corte disponíveis para ela.

## Regras

- **Nada inventado.** A reprise corta, ordena e enquadra o que aconteceu. Não cria momento.
- **Determinística:** o mesmo roteiro dá o mesmo vídeo, quadro a quadro.
- Plano mínimo de 2,5 s. A câmera acelera e freia; não dá tranco.
- Com `prefers-reduced-motion`, a câmera do diretor corta em vez de viajar.
- Sem a pasta do diretor, a Arena segue funcionando com a câmera livre.
- Nenhuma técnica, vinheta ou enquadramento que seja a marca de uma transmissão de jogo existente.

## Conferência

Porta **4173**. Use uma gravação fixa da fonte simulada e, quando existir, o capítulo "A chegada". Material em `/hd/home/obra/iaorg-apoio/fotos/reprise/r<rodada>/`. A cada rodada:

- `node scripts/test-reprise.mjs`.
- Gere os melhores momentos e **assista do começo ao fim, sem tocar em nada**. Anote onde o olho se perdeu, onde o corte veio cedo ou tarde, onde o assunto estava escondido.
- Tire vinte fotos em cortes sorteados: o assunto está inteiro na tela?
- Liste os cortes de cinco minutos do modo diretor ao vivo, com a duração de cada plano.
- Exporte o vídeo duas vezes e compare dez quadros sorteados.
- Meça dez saltos na linha do tempo de uma partida longa.
- Mostre os três minutos a alguém que não construiu e peça para contar a história.
- **Pelo menos cinco rodadas.**

## Quem vota: o júri da reprise

Preside o head de História e narrador. Modelo: Fable.

| Olho | O que ele julga |
|---|---|
| **Diretor de cinemática** (preside) | planos, enquadramento, movimento, o arco dos três minutos |
| **Montador** | a escolha dos momentos, a duração de cada plano, a ordem, o ritmo |
| **Jogador veterano do gênero** | se a câmera vai para onde um bom observador iria |
| **Espectador que nunca viu o projeto** | se assiste até o fim e reconta |

Votos cruzados: `desempenho` (`AR-NARR-010`, `AR-NARR-013`), `interface` (`AR-NARR-012`, `AR-NARR-017`, `AR-NARR-021`, `AR-NARR-025`), `historia` (`AR-NARR-019`, `AR-NARR-022`) e `som` (`AR-NARR-020`).

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | Assiste-se sem tocar | o espectador de fora vê três minutos até o fim e conta a história com quatro de cinco fatos certos | assiste, mas se perde no meio ou erra o desfecho |
| 2 | Os momentos certos | a seleção pega o que um bom observador pegaria; nenhum momento importante fica de fora | os grandes estão lá, mas com um momento fraco no lugar de um forte |
| 3 | Enquadramento | em vinte cortes sorteados, o assunto está inteiro e no lugar certo do quadro | em dois ou três, o assunto está cortado ou atrás de algo |
| 4 | Ritmo dos cortes | cada plano dura o que precisa; nada corta no meio de uma suprema; há respiro entre os atos | o plano mínimo é respeitado, mas o ritmo é uniforme |
| 5 | Movimento | a câmera acelera, freia e pousa; ninguém enjoa | viagens corretas, com um tranco ou uma parada seca |
| 6 | Determinismo | dois vídeos do mesmo roteiro têm dez quadros sorteados idênticos | iguais na ação, com pequenas diferenças de partícula ou de quadro |
| 7 | A linha do tempo | qualquer salto leva menos de 1 s, inclusive numa partida de semanas | salta, mas demora nas partidas longas |
| 8 | O diretor ao vivo | em cinco minutos ao vivo, a câmera esteve onde a ação estava e voltou ao geral | segue a ação com atraso, ou fica preso num plano |
| 9 | Dar e tomar a câmera | um gesto assume, um botão devolve, e a tela sempre diz quem manda | funciona, com um momento de disputa entre a pessoa e o diretor |
| 10 | Verdade | tudo o que aparece está na gravação; o roteiro à mão só corta e ordena | algo foi rearranjado de modo a sugerir o que não houve |
| 11 | Quando ninguém trabalha | a tela toca o último capítulo em laço, diz a data e nunca fica parada | toca, mas sem dizer que é gravação ou de quando é |
| 12 | O vídeo | 1080p, sem quadro perdido, sem interface de depuração, pronto para mostrar | o vídeo sai, com um engasgo ou um elemento de teste na tela |
| 13 | Roteiro | o corte e a câmera contam o que a empresa fez, com a ação nossa no centro do quadro e o nome primeiro; dois clímaxes nunca disputam a tela; o fato real tem hora e a simulação é marcada | a reprise é clara, mas a câmera fica na mecânica do gênero num trecho em que havia ação nossa, ou um fato aparece sem hora |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua a tabela de pesos, a lista de cortes de uma reprise com a duração de cada plano, o tempo dos saltos, o tamanho da gravação por hora e o relato de quem assistiu sem ter construído. O pré-voto é dos quatro papéis, na régua acima.
