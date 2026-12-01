# Equipe de Sistemas de RPG

Três papéis: designer de sistemas de RPG (progressão e economia), engenheiro de servidor Node e engenheiro de testes. Head que dá a nota: 2 (sistemas de RPG).

**Seus arquivos:** `public/rpg.js`, `server/rpg.js` (hoje um esqueleto), `scripts/test-rpg.mjs` e `docs/rpg/SISTEMA.md`.

**Leia também:** `public/arquetipos.js`, `server/station.js` (o estado por pessoa e os avisos; não edite), `server/engine.js` (`hub.taps`, `snapshotHooks`, `emit`, o aviso `{ type: 'tarefa' }`), `server/companies.js`, `scripts/test-station.mjs` (como montar uma empresa de teste sem rede). `server/index.js` já chama `mountRpg(app, { requireCompany, need, refresh, bad, wrap })`.

## Entregue (INTERFACES, seção 5)

1. **As regras puras** (`public/rpg.js`): experiência por evento, experiência inicial pelo histórico, curva de nível, títulos e equipamento por faixa.
2. **O servidor** (`server/rpg.js`): experiência guardada por pessoa e por agente, retrato com `rpg`, aviso de subida de nível e `GET /api/rpg`.
3. **O teste** (`scripts/test-rpg.mjs`, sem rede).
4. **O documento público das regras** (`docs/rpg/SISTEMA.md`): a tabela de experiência por evento, a curva, os títulos, o equipamento e o que **não** dá experiência.

## Decisões de desenho (suas, dentro dos pilares)

- Toda experiência vem de um evento real. Não existe forma de ganhar sem trabalhar.
- Contra abuso: teto por tipo e por hora; teste que passa conta no máximo uma vez a cada dois minutos; teto diário de commits contados.
- Ritmo: nível 2 no primeiro dia de trabalho normal, perto do nível 10 em um mês, perto do 30 em um ano; o nível 60 é para anos.
- Sem ranking. Quem faz pouco e bem não é punido: o tamanho do commit pesa, a quantidade sozinha não.
- Agentes de IA ganham por tarefa concluída.
- Simule um mês de três perfis (muitos commits pequenos; poucos e grandes; um agente de IA) e ponha o resultado no documento.

## Conferência

`node --check`, `node scripts/test-rpg.mjs` e os testes que já existem:

```bash
for t in station vitrine access customer routines whatsapp-ads social-images economy workbench; do APP_SECRET=ci-somente-teste-0000000000000000000000000000000000000000 RUNNER_URL=http://r RUNNER_TOKEN=x DATA_DIR=$(mktemp -d /tmp/claude-1000/rpg-XXXX) node scripts/test-$t.mjs >/dev/null 2>&1 || echo FALHOU $t; done
```
