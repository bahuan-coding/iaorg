# Ficha de observação: o estado dos testes na pasta de trabalho

- **Tópico:** testes
- **Quem observou:** direção de jogo, ao escrever o roadmap
- **Data e hora:** 01/12/2026, por volta de 00h52

## Tela ou momento

Os dez testes do projeto que rodam sem rede, na pasta de trabalho do ramo `feat/mundos-e-estacao-ao-vivo` (com os arquivos pela metade que ainda não foram gravados). Cada um rodado assim, com uma pasta de dados temporária:

```bash
APP_SECRET=ci-somente-teste-0000000000000000000000000000000000000000 RUNNER_URL=http://r RUNNER_TOKEN=x DATA_DIR=<pasta temporária> node scripts/test-<nome>.mjs
```

E a leitura de `.github/workflows/ci.yml`.

## O que se viu

- Passam: `station`, `access`, `customer`, `routines`, `whatsapp-ads`, `social-images`, `economy` e `workbench`.
- `vitrine` falha: "2 conferência(s) falharam".
- `rpg` falha: "7 verificação(ões) falharam". Uma das que falham é "nenhuma rota escreve experiência".
- O CI roda nove desses testes (todos menos `rpg`), a sintaxe de todos os arquivos JavaScript, o JSON do plugin e a construção de duas imagens.
- O CI só dispara em `push` na `main` e em Pull Request. O ramo não tem Pull Request aberto. Então nenhum commit do ramo é conferido sozinho.
- Não existem: `scripts/test-assinatura.mjs`, `scripts/test-ponte.mjs`, `scripts/test-narrativa.mjs`, nem teste algum da Arena.

As duas falhas vêm dos arquivos pela metade, deixados por equipes paradas no meio (`server/vitrine.js`, `server/station.js`, `server/rpg.js`, `public/rpg.js`). No último commit gravado, `vitrine` passava (registro em `docs/chegada/RETOMAR.md`).

## Prova

- A saída dos dez testes, rodados em sequência: oito linhas "PASSA" e duas "FALHA", com as mensagens acima.
- `.github/workflows/ci.yml`, linhas `on: push: branches: [main]` e `pull_request:`; a lista `for t in access customer routines whatsapp-ads social-images economy workbench station vitrine`.
- `ls scripts/`: os três arquivos de teste citados não existem.
- `git status -s`: `server/station.js`, `server/vitrine.js`, `server/rpg.js` e `plugins/iaorg/hooks/estacao.mjs` modificados; `public/rpg.js` e `scripts/test-rpg.mjs` não gravados.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| [`equipes/testes.md`](../../equipes/testes.md) | 3. O ramo é conferido | 4 | só se alguém rodar à mão; o CI não olha o ramo |
| [`equipes/testes.md`](../../equipes/testes.md) | 8. Os guardas do roadmap | 0 | nenhum dos sete existe |
| [`equipes/dados.md`](../../equipes/dados.md) | 11. Testes e contrato | 6 | os testes existem e pegaram o trabalho pela metade; falta o teste de paridade da assinatura, que ainda não foi escrito |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Terminar os arquivos pela metade da estação e da vitrine, até `test-vitrine` passar inteiro. | `AR-DADO-004` |
| 2 | Fechar as regras de nível até `test-rpg` passar inteiro, e pôr o teste no conjunto. | `AR-PART-037`, `AR-TEST-002` |
| 3 | Fazer o ramo ser conferido a cada gravação, sem depender de alguém lembrar. | `AR-TEST-003` |
