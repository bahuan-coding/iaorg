# Retomar daqui

Estado em 30/11/2026, 20h25. Quem abrir esta sessão em outra conta lê este arquivo e continua, sem perguntar.

## Onde está tudo

- Pasta: `/games/dev/GitHub/iaorg`. Ramo: `feat/mundos-e-estacao-ao-vivo`, enviado para `origin` (o repositório do Leandro; o André tem permissão de escrita). **Não abrir Pull Request para a `main` sem o OK do André.**
- Plano inteiro: [`ROTEIRO.md`](ROTEIRO.md). Contratos: [`../mundos/CONTRATO.md`](../mundos/CONTRATO.md) e [`../estacao/CONTRATO.md`](../estacao/CONTRATO.md).
- Regra do André: gravar e enviar a cada etapa (`git add` dos arquivos da etapa, `git commit`, `git push`).
- Item 20 da fila indiana (`~/.config/fila-indiana/fila.tsv`). Ao terminar: `fila-indiana fim iaorg "<resultado>"` e fazer o que a saída mandar. Decisões do André já registradas em `~/pendencias/DECISOES-ANDRE.md` (quando abrir o PR, nome da biblioteca, mundo da vitrine).

## O que já está gravado e enviado

| Parte | Commit |
|---|---|
| Motor de mundos, kit, arquétipos, `/mundo.html`, câmera de fotos, contrato | `6bf31ca` |
| Roteiro, retomada, contrato da estação e da vitrine | `b5eb2c5` |
| Ganchos no servidor e no app (`snapshotHooks`, `hub.taps`, aviso `estacao`) | `0c096f8` |
| Estação ao vivo: `server/station.js`, hooks e skill do plugin, simulador, testes | `91b44ad` |
| Vitrine pública e telas: `server/vitrine.js`, `public/mundos-ui.js`, testes | `bf98536` |
| Seis mundos, primeira versão (todos carregam sem erro, dentro do orçamento) | `00f9823` |

Os testes `scripts/test-station.mjs` e `scripts/test-vitrine.mjs` passam, e os 7 testes antigos do projeto também.

## O que estava rodando às 20h25

Sete equipes de mundo (Opus 5.5, esforço máximo), cada uma mexendo só nos dois arquivos do seu mundo e sem gravar no git:

- **Segunda rodada (direção de arte + estudo escrito):** `cidadela-de-gelo`, `catedral-das-cinzas`, `arena-das-tres-rotas`, `ilhas-de-artilharia`, `salao-da-montanha`, `posto-orbital`. Fotos em `/tmp/claude-1000/fotos/<id>/r2/`.
- **Do zero:** `biblioteca-arcana` (a primeira equipe foi interrompida antes de escrever o arquivo). Fotos em `/tmp/claude-1000/fotos/biblioteca-arcana/`.

Se a conta caiu no meio: o arquivo de cada mundo fica como a equipe deixou. Para cada um, `node --check public/worlds/<id>.js` e as três fotos (`calmo`, `commit`, `eventos`); se passar, grave; se não, relance a equipe com o mesmo pedido, acrescido de "o arquivo já existe; continue a partir dele".

## O que falta, em ordem

1. **Simulação com o Claude de verdade** (feita por quem coordena): servidor com a empresa de demonstração (`scripts/empresa-demo.mjs`), `claude -p --plugin-dir plugins/iaorg` num repositório de teste fazendo um commit, e conferir que o personagem encenou.
2. **Auditoria independente** da estação e da vitrine (privacidade e abuso), com correções e testes de regressão.
3. **Conferir os sete mundos** quando as equipes terminarem (fotos), gravar e enviar.
4. **Motor:** os balões da estação aparecem a cada evento e poluem as estações; mostrar balão só nos eventos raros (commit, teste, push, PR, início).
5. **Documentação:** seção "Mundos" no `README.md` e os testes novos no `.github/workflows/ci.yml`.
6. `fila-indiana fim iaorg "<resultado>"`.

## Como conferir o que já existe

```bash
node scripts/mundo-dev.mjs
```

Abrir `http://localhost:4173/mundo.html?mundo=cidadela-de-gelo` (ou outro id), trocar de mundo no seletor, ou `?repo=dono/nome` para a reprise de um repositório público.
