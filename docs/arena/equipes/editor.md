# Equipe do editor e dos mundos da comunidade

Quatro papéis, quem constrói: artista técnico de vestes (paleta, vegetação, objetos, clima), engenheiro de validação e programador da ferramenta de edição e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: Opus.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md) (a decisão 1: o jogo é um mapa só), [`LEIA.md`](LEIA.md), [`../INTERFACES.md`](../INTERFACES.md), [`mapa-voto.md`](mapa-voto.md) (a régua do mapa, que vale para toda veste), a fase [`../roadmap/20-editor-e-comunidade.md`](../roadmap/20-editor-e-comunidade.md) e o tópico "mapa" de [`../ACERVO.md`](../ACERVO.md). A comunidade veste a Arena; não a redesenha. Uma **veste** troca paleta, estandartes, vegetação, objetos e clima, sobre a mesma planta e as mesmas regras.

**Seus arquivos:** `public/arena/vestes/**`, `public/arena/editor/**`, `scripts/validar-veste.mjs`, `scripts/criar-veste.mjs` e `docs/arena/EDITOR.md`. Não edite mais nada. Pode ler: os arquivos do motor na raiz de `public/arena/`, `public/arena/modelos/`, `scripts/foto-arena.mjs` e `docs/mundos/CONTRATO.md` (o contrato dos mundos antigos: serve de exemplo de contrato, não de base).

Esta equipe entra **depois do lançamento**. O que o motor precisar para aceitar vestes é pedido à equipe do mapa.

## Entregue: vestir a Arena sem quebrar a leitura

Itens `AR-EDIT-001` a `AR-EDIT-008` e `AR-EDIT-010` a `AR-EDIT-012`. Depois do lançamento: `AR-POS-019`.

1. **A veste:** um arquivo que troca paleta, estandartes, vegetação, objetos e clima. Com qualquer veste válida, as contagens da planta e os lances são idênticos.
2. **O formato escrito** (`docs/arena/EDITOR.md`) e **três vestes nossas** de exemplo, cada uma com as nove fotos do mapa.
3. **O validador** (`scripts/validar-veste.mjs`): orçamento do modo leve, distinção dos dois lados em tons de cinza, licenças e termos proibidos. Recusa com o motivo.
4. **O editor na tela:** trocar cores, estandartes e densidade, ver ao vivo e exportar a veste.
5. **O criador por comando** (`scripts/criar-veste.mjs`): gera a pasta de uma veste a partir do modelo.
6. **As nove fotos de qualquer veste**, tiradas com um comando.
7. **Para bem depois, só o desenho:** o contrato de planta (três rotas, rio, duas bases e selva; medidas mínimas; o que pode variar) e o validador de planta. A planta atual tem que passar sem exceção.
8. **A galeria** das vestes aprovadas, com prévia ao vivo, e **a aceitação de uma veste de fora:** o validador e depois o voto, com a régua do mapa reduzida aos critérios de leitura, lados, escala e originalidade.
9. **A regra de originalidade para a comunidade** e o modo de avisar quando uma veste copia algo.

## Regras

- A veste não muda a planta, as regras nem o significado das cores das tropas.
- Só material com licença clara (CC0 ou equivalente), com a licença junto.
- Nenhuma veste que imite um jogo, um filme ou qualquer obra existente.
- Não abra plantas novas antes de as vestes funcionarem.
- Não dê trabalho novo aos mundos antigos.
- O validador vem antes do voto; o voto vem antes da galeria.

## Conferência

Porta **4173**. Fotos em `/hd/home/obra/iaorg-apoio/fotos/editor/r<rodada>/`.

- As nove fotos de cada veste de exemplo, coloridas e em tons de cinza. Critique com a régua do mapa.
- Rode a mesma gravação com e sem veste e compare os estados da partida: iguais.
- Passe três vestes ruins de propósito pelo validador (uma que apaga a diferença dos lados, uma que estoura o orçamento, uma com termo proibido): as três têm que ser recusadas, com o motivo.
- Peça a alguém que não construiu para fazer uma veste no editor, com o relógio.
- **Pelo menos cinco rodadas** nas vestes de exemplo.

## Quem vota: o júri do editor

Preside o head de Mapa e arte. Modelo: Fable.

| Olho | O que ele julga |
|---|---|
| **Diretor de arte de cenário** (preside) | se cada veste é bonita, tem identidade e é nossa |
| **Jogador veterano do gênero** | se, vestida, a Arena continua se lendo de relance |
| **Engenheiro de validação que não construiu** | tenta passar veste ruim pelo validador |
| **Criador de fora** | faz uma veste do zero, com o editor e o documento |

Votos cruzados: `testes` (`AR-EDIT-003`, `AR-EDIT-005`), `interface` (`AR-EDIT-004`, `AR-EDIT-010`), `partida` (`AR-EDIT-008`) e `historia` (`AR-EDIT-012`).

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | A leitura se mantém | com cada veste, o veterano lê rotas, torres e lados de relance, inclusive em tons de cinza | lê-se, mas uma veste enfraquece a diferença dos lados |
| 2 | A partida não muda | a mesma gravação, com e sem veste, dá o mesmo estado | o estado é igual, mas um efeito visual da veste confunde um lance |
| 3 | Vestes com identidade | as três de exemplo são três lugares diferentes e dão vontade de usar | são trocas de cor da mesma coisa |
| 4 | O validador barra | as três vestes ruins são recusadas com o motivo, e o engenheiro de fora não consegue passar uma quarta | barra as óbvias; uma veste ruim passa |
| 5 | Dez minutos no editor | o criador de fora faz uma veste válida em dez minutos | faz, em meia hora ou com ajuda |
| 6 | Orçamento | toda veste aprovada cabe no orçamento do modo leve, com folga, medida nas nove câmeras | cabe no limite, ou estoura numa das nove câmeras |
| 7 | Licenças | todo material de uma veste tem licença clara, copiada junto | a licença é citada, sem a cópia |
| 8 | Originalidade | nenhuma veste lembra obra existente, e a regra está explicada para quem chega | as nossas são originais, mas a regra para a comunidade é vaga |
| 9 | A aceitação | uma veste de fora passa pelo mesmo validador e pelo mesmo voto que as nossas | há processo, mas com critério diferente para quem é de fora |
| 10 | O documento | com `EDITOR.md` e o criador por comando, alguém começa uma veste sem perguntar | começa, depois de adivinhar um passo |
| 11 | Roteiro | toda veste mantém legível a ação nossa em primeiro plano e o nome do personagem; o criador avisa quando uma veste esconde o nome, o fato ou a marca; nenhuma veste traz texto de pedido | a veste valida, mas esconde o nome ou a marca da empresa em algum plano |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua os caminhos das nove fotos de cada veste, o resultado das três vestes ruins, o tempo no editor e os pedidos à equipe do mapa. O pré-voto é dos três papéis, na régua acima.
