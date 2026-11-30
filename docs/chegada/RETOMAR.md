# Retomar daqui

Estado em 30/11/2026, 19h40. Quem abrir esta sessão em outra conta lê este arquivo e continua, sem perguntar.

## Onde está tudo

- Pasta: `/games/dev/GitHub/iaorg`. Ramo: `feat/mundos-e-estacao-ao-vivo`, enviado para `origin` (o repositório do Leandro; o André tem permissão de escrita).
- Plano inteiro: [`ROTEIRO.md`](ROTEIRO.md). Contratos: [`../mundos/CONTRATO.md`](../mundos/CONTRATO.md) e [`../estacao/CONTRATO.md`](../estacao/CONTRATO.md).
- Regra do André: gravar e enviar a cada etapa (`git add` dos arquivos da etapa, `git commit`, `git push`).

## Primeiro passo de quem retoma

1. `git status --short`: arquivos de mundo (`public/worlds/<id>.js`) e estudos (`docs/mundos/estudos/<id>.md`) que os times deixaram sem gravar.
2. Subir o servidor de desenvolvimento, se não estiver no ar: `node scripts/mundo-dev.mjs` (porta 4173).
3. Para cada mundo que existir: `node --check public/worlds/<id>.js` e as três fotos do contrato (`calmo`, `commit`, `eventos`). Abrir as fotos e conferir.
4. Gravar e enviar os mundos que passarem. Os que não passarem voltam para o time com o defeito descrito.

## O que estava rodando quando esta nota foi escrita

Sete times de mundo em paralelo (Opus 5.5), um por arquivo, sem permissão de gravar no git:
`cidadela-de-gelo`, `biblioteca-arcana`, `catedral-das-cinzas`, `arena-das-tres-rotas`, `ilhas-de-artilharia`, `salao-da-montanha`, `posto-orbital`. As fotos de cada time ficam em `/tmp/claude-1000/fotos/<id>/`.
Dois times a mais, lançados às 19h50 (também Opus 5.5, também sem gravar no git):
- **Estação ao vivo:** `server/station.js`, `plugins/iaorg/hooks/`, `plugins/iaorg/skills/estacao/`, `scripts/empresa-demo.mjs`, `scripts/simular-estacao.mjs`, `scripts/test-station.mjs`.
- **Vitrine e telas:** `server/vitrine.js`, `public/mundos-ui.js`, duas chamadas em `public/app.js`, `scripts/test-vitrine.mjs`.

As ligações do item 2 da lista abaixo **já estão feitas e enviadas** (commit `0c096f8`).

Se a conta caiu no meio, o arquivo de cada mundo fica como o time deixou: pode estar incompleto. O time é relançado com o mesmo pedido, acrescido de "o arquivo já existe; continue a partir dele".

## O que falta, em ordem

1. **Mundos:** receber, conferir, gravar e enviar os sete. Depois, a segunda rodada de direção de arte (fase 1 do roteiro).
2. **Ligações no servidor** (pequenas, feitas por quem coordena, antes de lançar os times 3 e 4):
   - `server/engine.js`: `export const snapshotHooks = []` (cada função recebe `(store, agente)` e devolve campos a somar ao agente no retrato) e `hub.taps = []` (cada função recebe `(companyId, msg)` a cada aviso em tempo real).
   - `server/index.js`: `mountStation(app, …)`, `mountVitrine(app, …)` e a rota `/mundo`.
   - `public/app.js`: tratar o aviso `estacao` (chamar `office.setStation` e `office.evento`), aplicar `S.company.settings.mundo` com `office.setWorld`, e passar o objetivo atual para `office.setObjetivo`.
3. **Time da estação ao vivo:** `server/station.js`, `plugins/iaorg/hooks/hooks.json`, `plugins/iaorg/hooks/estacao.mjs`, `plugins/iaorg/skills/estacao/SKILL.md`, `scripts/simular-estacao.mjs`, `scripts/test-station.mjs`. Tudo conforme `docs/estacao/CONTRATO.md`.
4. **Time da vitrine e das telas:** `server/vitrine.js`, `public/mundos-ui.js` (ajustes do mundo e da vitrine; "Minha estação" na Minha mesa). O cliente da vitrine já existe em `public/mundo.js`.
5. **Simulação com o Claude de verdade:** servidor no ar com uma empresa de teste e um token; `claude -p` com `--plugin-dir plugins/iaorg` num repositório de teste, fazendo um commit; conferir no navegador que o personagem encenou.
6. **Auditoria independente** da estação e da vitrine (privacidade e abuso), e correções.
7. **Documentação:** seção nova no `README.md`, os testes novos no `ci.yml`, e o Pull Request para a `main` quando o André mandar.

## Como conferir o que já existe

```bash
node scripts/mundo-dev.mjs
```

Abrir `http://localhost:4173/mundo.html?mundo=_modelo` (mundo de referência), trocar de mundo no seletor, ou `?repo=dono/nome` para a reprise de um repositório público.
