# Retomar daqui

Estado em 30/11/2026, 20h55. Quem abrir esta sessão em outra conta lê este arquivo e continua, sem perguntar.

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

## Estado às 20h55 (conta gtempaccount com 1 ponto)

- **Gravado depois das 20h45:** os estudos escritos de cinco mundos (`c429e45`), a auditoria da estação e da vitrine com nove achados corrigidos e testados (`b4c43c5`), e o desenho novo pedido pelo André às 20h50 ("quero que minha atividade dê o entretenimento, que meus prompts sirvam de alimento para as animações"): [`../mundos/SEU-JEITO.md`](../mundos/SEU-JEITO.md), com os pedidos prontos das duas equipes em [`PROXIMAS-EQUIPES.md`](PROXIMAS-EQUIPES.md).
- **Ainda rodando:** a Biblioteca Arcana do zero (`public/worlds/biblioteca-arcana.js` e `docs/mundos/estudos/biblioteca-arcana.md`). Se a conta acabou antes, o arquivo pode estar incompleto: `node --check` e as três fotos; se passar, gravar; se não, relançar com "o arquivo já existe; continue a partir dele".

## O que falta, em ordem

1. Receber a Biblioteca Arcana, conferir com fotos, gravar e enviar.
2. **Disparar as duas equipes de `PROXIMAS-EQUIPES.md`** em paralelo (cliente e hook/servidor): o pedido vira feitiço, o comitê é convocado, torcida, crônica, ficha do personagem, câmera de diretor e gestos.
3. Conferir com fotos (`--cena=feitico` em três mundos) e a vitrine ao vivo (`node scripts/demo-ao-vivo.mjs --foto=<arquivo>`), gravar e enviar.
4. Auditoria independente da assinatura do pedido.
5. Segunda rodada de direção de arte nos sete mundos (`docs/mundos/DIRECAO-DE-ARTE.md`), julgando também o feitiço e o conselho.
6. Prova com uma sessão real do Claude Code: depende do login da linha de comando (decisão registrada para o André).
7. `fila-indiana fim iaorg "<resultado>"` e fazer o que a saída mandar.

## Como conferir o que já existe

```bash
node scripts/mundo-dev.mjs
```

Abrir `http://localhost:4173/mundo.html?mundo=cidadela-de-gelo` (ou outro id), trocar de mundo no seletor, ou `?repo=dono/nome` para a reprise de um repositório público.
