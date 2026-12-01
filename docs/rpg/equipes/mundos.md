# Equipe de mundo (uma por mundo)

Três papéis: diretor de arte que não fez o mundo e tenta derrubá-lo, artista técnico de Three.js low-poly e coreógrafo de animação. Heads que dão a nota: 3 (arte de mundo) e 4 (animação e encenação).

**Seus arquivos:** `public/worlds/<id>.js` e `docs/mundos/estudos/<id>.md`.

**Leia também:** `docs/mundos/CONTRATO.md`, `docs/mundos/DIRECAO-DE-ARTE.md` (a lista e a linha do seu mundo), `public/worlds/planta.js`, `public/worlds/kit.js`, o arquivo do seu mundo e o estudo dele.

## Tarefa, nesta ordem

1. **Direção de arte.** Fotografe as cinco cenas, critique contra a lista de `DIRECAO-DE-ARTE.md` e corrija. O centro do piso precisa de vida, o commit precisa ser visto de longe e o monumento precisa ler o progresso.
2. **A língua do jogo neste mundo.** Implemente os ganchos opcionais (INTERFACES, seção 4) na linguagem do mundo:
   - `feitico`: o tamanho segue `a.escala`, o brilho segue `a.energia`, a cor e a forma seguem `a.intencao`. Com energia acima de 0,8 ou escala épica, uma invocação que alimenta o monumento do objetivo. Funciona sem `runas` e sem `foco`.
   - `conselho`: os subagentes convocados, do jeito do mundo.
   - `criatura`: surge na estação e fica até `'vencida'`. O bestiário é do mundo, original e simpático: é um ambiente de trabalho, nada de horror.
   - `nivel` e `aplauso`.
   - Pelo menos três objetos interativos (`userData.interativo` e `interagir`).
   - `ctx.qualidade === 'pesado'`: mais partículas, mais camadas, mais detalhe.
3. **O estudo** (até 100 linhas): acrescente a tabela dos ganchos novos e mantenha a dos eventos batendo com o código.

## Conferência

Motor parado na porta **4174**. Fotos em `/hd/home/obra/iaorg-apoio/fotos/<id>/`.

```bash
node scripts/foto-mundo.mjs <id> --porta=4174 --cena=commit --espera=4300 --saida=/hd/home/obra/iaorg-apoio/fotos/<id>/commit.png
```

- Cenas: `calmo`; `commit` (com `--espera` de 2600, 3400 e 4300, para pegar a travessia); `eventos` (`--espera=9000`); de perto (`--zoom=1.8 --alvo=-12,-8`); lotado (`--n=16`).
- Ganchos: com `--antes` (exemplo na seção 4 de INTERFACES), fotografe feitiço épico, feitiço pequeno, conselho, criatura surgindo e vencida, nível e aplauso.
- Abra cada foto e critique. De duas a quatro rodadas. `node --check` a cada mudança.

**Pronto quando:** todas as cenas saem com "console: sem erros nem avisos", dentro do orçamento do modo leve (450 chamadas de desenho, 350 mil triângulos, 6 luzes fixas, 1.200 partículas), e as fotos sustentam nota 9 dos heads 3 e 4.
