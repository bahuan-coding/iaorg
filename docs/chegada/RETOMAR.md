# Retomar daqui

Estado em 30/11/2026, 20h45. Quem abrir esta sessão em outra conta lê este arquivo e continua, sem perguntar.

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

## O que mudou depois das 20h25

- O aplicativo reiniciou às 20h20 e derrubou as oito equipes (as sete de mundo e a auditoria) antes de qualquer mudança em arquivo. Nada se perdeu do que estava gravado. A pasta temporária foi apagada junto.
- Gravado depois: correções do motor (`a938b0f`: etiqueta sem classe repetida, balão só quando a atividade muda, câmera com `--v`, `--ate` e `--js`), a seção 14 do `README.md`, os testes novos no CI e as fotos de registro em `docs/chegada/fotos/`.
- **Ponta a ponta conferida às 20h15:** empresa de demonstração, servidor real, o simulador da estação com commits de verdade (10 eventos, todos 204) e três pessoas trabalhando ao vivo pela API. A vitrine recebeu só código opaco, tipo de evento e, no commit, tipo e tamanho. O Claude Code de linha de comando desta máquina não está logado (`claude auth status`), então uma sessão real com modelo não rodou; o validador oficial (`claude plugin validate plugins/iaorg`) aprova o plugin e reconhece os 7 hooks.

## O que estava rodando às 20h45 (conta gtempaccount, 5 pontos)

- **Biblioteca Arcana do zero** (Opus, esforço máximo): `public/worlds/biblioteca-arcana.js` e `docs/mundos/estudos/biblioteca-arcana.md`. Fotos em `/tmp/claude-1000/fotos/biblioteca-arcana/`.
- **Auditoria da estação e da vitrine** (Opus, esforço máximo): pode mexer em `server/station.js`, `server/vitrine.js`, `plugins/iaorg/**`, `public/mundos-ui.js`, `scripts/test-station.mjs`, `scripts/test-vitrine.mjs`, `scripts/simular-estacao.mjs`, `scripts/empresa-demo.mjs`, `docs/estacao/CONTRATO.md`.
- **Estudos escritos dos outros mundos** (Sonnet): `docs/mundos/estudos/<id>.md` de catedral, arena, ilhas, salão e posto; e a conferência do estudo da cidadela.

Se a conta caiu no meio: conferir cada arquivo acima (`node --check`, os testes, as fotos) e gravar o que passar. Relançar o que faltar com o mesmo pedido, acrescido de "o arquivo já existe; continue a partir dele".

## O que falta, em ordem

1. Receber as três entregas acima, conferir e gravar.
2. **Refazer a foto da vitrine ao vivo** depois da auditoria: `DATA_DIR=<pasta> APP_SECRET=dev node scripts/empresa-demo.mjs`, o servidor na porta 3100 com o mesmo `DATA_DIR`, e `node scripts/foto-mundo.mjs cidadela-de-gelo --v=demo --porta=3100 --ate=commit --espera=1400` enquanto três pessoas mandam eventos para `POST /api/estacao/evento` (os tokens saem do `empresa-demo.mjs`).
3. **Conferir a tabela do README (seção 14.1)** contra os estudos escritos: o que cada mundo faz no commit e no objetivo.
4. **Segunda rodada de direção de arte nos seis mundos** (uma equipe por mundo, Opus): ver as fotos em `docs/chegada/fotos/`. Defeito comum: efeitos aditivos que se sobrepõem estouram em bolas brancas. O pedido de cada equipe está no histórico desta sessão; em resumo: fotografar as cinco cenas, criticar como diretor de arte, corrigir de 2 a 4 rodadas, mexer só nos arquivos do próprio mundo.
5. **Prova com uma sessão real do Claude Code:** precisa do Claude Code de linha de comando logado nesta máquina (decisão registrada para o André).
6. `fila-indiana fim iaorg "<resultado>"` e fazer o que a saída mandar.

## Como conferir o que já existe

```bash
node scripts/mundo-dev.mjs
```

Abrir `http://localhost:4173/mundo.html?mundo=cidadela-de-gelo` (ou outro id), trocar de mundo no seletor, ou `?repo=dono/nome` para a reprise de um repositório público.
