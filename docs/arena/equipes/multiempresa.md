# Equipe da multiempresa

Quatro papéis, quem constrói: engenheiro de separação de dados entre empresas, desenhista da chegada de uma empresa nova (do cadastro à primeira partida) e engenheiro de limites e custos por empresa e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: Opus.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md), [`LEIA.md`](LEIA.md), [`../INTERFACES.md`](../INTERFACES.md), a fase [`../roadmap/19-multiempresa.md`](../roadmap/19-multiempresa.md), `docs/arena/PRIVACIDADE.md` (quando existir) e o tópico "multiempresa" de [`../ACERVO.md`](../ACERVO.md). Outras empresas vão usar a Arena para contar a própria história. O defeito mais grave possível aqui é um dado de uma empresa aparecer na outra.

**Seus arquivos:** `server/multiempresa/**`, `public/arena/empresa/**`, `scripts/test-multiempresa.mjs` e `docs/arena/MULTIEMPRESA.md`. Não edite mais nada. Pode ler: `server/companies.js` (como o projeto base separa as empresas), `server/vitrine.js` (a configuração da vitrine por empresa e os limites), `server/arena/`, `public/arena/` e `PRODUCT.md`.

Esta equipe entra **depois do lançamento** da nossa própria história. O projeto base já é multiempresa; o seu trabalho é a Arena respeitar isso por inteiro.

## Entregue: cada empresa com a sua história

Itens `AR-MULT-001` a `AR-MULT-011`, `AR-MULT-013`, `AR-MULT-014`, `AR-MULT-016` e `AR-MULT-017`.

1. **Separação:** cada empresa com a sua partida, a sua campanha, as suas gravações e o seu endereço público. `scripts/test-multiempresa.mjs`: duas empresas cheias de segredos, e nenhum segredo de uma aparece na outra, em rota nenhuma, interna ou pública.
2. **Limites e custo por empresa:** conexões, eventos por minuto e tamanho das gravações. Uma empresa no teto não afeta a outra.
3. **Tudo desligado por padrão:** a empresa nova não responde em nenhuma rota pública até alguém ligar.
4. **"Conte a sua história em cinco minutos":** criar a empresa, ligar um repositório e ver a primeira partida, feita do histórico. A tela de escolha das três frentes e do objetivo. O convite ao time, em que cada pessoa liga a própria estação.
5. **A prévia privada:** antes de ligar a vitrine, a empresa vê exatamente o que o público veria.
6. **A cara de cada empresa:** as cores dela nos estandartes e na paleta do lado dela, dentro de limites que mantêm a leitura dos dois lados; os nomes dos lugares e do Núcleo, com a lista de termos proibidos aplicada; a marca na base.
7. **A lista pública de arenas**, só com quem escolher aparecer, e o cuidado com o que as empresas escrevem em público: regras e modo de retirar.
8. **Levar e apagar:** a empresa exporta as próprias gravações e apaga tudo o que é dela.
9. **Uma segunda empresa de verdade usando**, com o acordo dela, por uma semana, com as observações em fichas.
10. **`docs/arena/MULTIEMPRESA.md`:** o que é separado, os limites, os padrões e como uma empresa desliga tudo.

O item `AR-MULT-012` (hospedar para os outros ou cada um hospeda a sua) é decisão do dono, com o autor do projeto base. Não decida por eles.

## Regras

- Nenhuma gravação, herói ou código opaco é compartilhado entre empresas.
- Nada ligado por padrão. A empresa escolhe o que mostra.
- Ninguém liga a estação de outra pessoa.
- A personalização nunca muda a planta, as regras nem o significado das cores das tropas.
- Não cobre, não prometa serviço e não convide empresa nenhuma sem a decisão do dono.
- Nenhum nome de lugar que seja de jogo existente.

## Conferência

- `node scripts/test-multiempresa.mjs` com as duas empresas de segredos.
- Abra as duas arenas lado a lado e fotografe: são duas partidas diferentes? Fotos em `/hd/home/obra/iaorg-apoio/fotos/multiempresa/r<rodada>/`.
- Leve uma empresa ao teto e meça a outra.
- Crie uma empresa nova e chame todas as rotas públicas: nenhuma responde.
- Faça o caminho dos cinco minutos com alguém que não construiu, com o relógio.
- Teste cinco cores extremas na personalização e fotografe em tons de cinza.
- Apague uma empresa e procure qualquer dado dela.
- **Pelo menos três rodadas.**

## Quem vota: o júri da multiempresa

Preside o head de Privacidade e plataforma. Modelo: Fable.

| Olho | O que ele julga |
|---|---|
| **Engenheiro de privacidade** (preside) | a separação: procura dado de uma empresa na outra |
| **Atacante** | tenta, de dentro de uma empresa, ver ou mexer na outra |
| **Dono de outra empresa, que chega agora** | se em cinco minutos vê a própria história e entende o que vai mostrar |
| **Revisor de custo** | o que cada empresa a mais custa e se há teto |

Votos cruzados: `mapa` (`AR-MULT-009`, `AR-MULT-011`), `historia` (`AR-MULT-010`), `interface` (`AR-MULT-006`) e `plataforma` (`AR-MULT-003`).

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | Separação | duas empresas de segredos: zero ocorrência cruzada em rotas internas e públicas, e o atacante não acha caminho | o teste passa, mas falta cobrir uma saída (gravação ou lista pública) |
| 2 | Desligado por padrão | a empresa nova não responde em nenhuma rota pública | a vitrine vem desligada, mas outra rota responde algo |
| 3 | Cinco minutos | quem chega agora vê a primeira partida da própria empresa em até cinco minutos | chega em dez, ou precisa de ajuda num passo |
| 4 | Sabe o que mostra | antes de ligar a vitrine, a empresa vê a prévia exata e entende cada coisa que vai aparecer | há prévia, mas diferente em algum detalhe do que o público vê |
| 5 | Limites | uma empresa no teto não tira nada da outra; os limites estão escritos | há limites, mas um recurso compartilhado sofre |
| 6 | A cara da empresa | cores, nomes e marca dão identidade, e com qualquer escolha os dois lados ainda se leem em tons de cinza | personaliza, mas uma cor extrema apaga a diferença dos lados |
| 7 | Levar e apagar | a exportação tem tudo da empresa; depois de apagar, nada dela resta em rota ou arquivo | apaga os dados principais; sobra algo em gravação ou em cache |
| 8 | Texto público sob cuidado | nomes e objetivos públicos passam pela lista de termos, e um texto retirado some em minutos | há regra, mas a retirada é manual e lenta |
| 9 | Custo | o custo de cada empresa a mais está medido e tem teto | estimado, sem medida |
| 10 | Uma empresa de verdade | uma segunda empresa usou por uma semana e as observações viraram fichas e correções | testado só com empresas de mentira |
| 11 | Roteiro | uma empresa nova vê a própria história em primeiro plano, com as próprias ações e o próprio nome, sem nome nem fato de outra empresa; a mecânica do gênero é só o palco dela | a empresa nova usa, mas os rótulos são genéricos e as ações dela não aparecem em primeiro plano |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua a saída do teste cruzado, o tempo do caminho dos cinco minutos, as medidas com uma empresa no teto e o que está parado esperando decisão do dono. O pré-voto é dos três papéis, na régua acima.
