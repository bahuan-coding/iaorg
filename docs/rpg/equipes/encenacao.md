# Equipe de Encenação

Três papéis: diretor de animação de jogos, artista técnico de Three.js e engenheiro de renderização. Heads que dão a nota: 4 (animação e encenação) e 8 (desempenho).

**Seus arquivos:** `public/worlds/kit.js` e `public/office.js`.

**Leia também:** `docs/mundos/SEU-JEITO.md`, `docs/mundos/CONTRATO.md`, `public/worlds/_modelo.js`, `public/avatars.js` (peças e acessórios do personagem), `public/worlds/planta.js`.

## Entregue (INTERFACES, seção 3, inteira)

1. **No kit, o padrão que funciona em qualquer mundo e no escritório:**
   - **feitiço:** círculo de runas aos pés, uma runa por palavra de `a.runas` (sem runas, glifos da intenção); tamanho por `a.escala`; brilho por `a.energia`; cor e selo escrito por `a.intencao`; com energia acima de 0,8 ou escala épica, a invocação: coluna, onda e as runas voando até o monumento do objetivo;
   - **conselho:** um espírito por subagente, que sai do personagem, vai a uma mesa de `planta.reunioes` e orbita enquanto trabalha;
   - **criatura:** surge na estação com o teste que falha e fica; é vencida com um efeito claro;
   - **subida de nível**, **fogos da torcida** e **aura de frenesi**.
2. **No motor:** o despacho da tabela (gancho do mundo ou padrão), `office.aplauso(n)`, o frenesi, o gesto, os objetos interativos (clique chama `world.interagir`), o equipamento por nível (com `import()` de `./rpg.js`, tolerando a falta) e os modos leve e pesado (`office.qualidade`, `office.setQualidade`, `ctx.qualidade` para os mundos). No pesado: `EffectComposer` com bloom dos addons do three (`/vendor/three/examples/jsm/postprocessing/`), sombras finas e densidade de pixels até 2.

## Regras

- Não mude o que já existe na API: `aoEvento`, `aoMundo`, `aoEstacao`, `setWorld`, `setStation`, `evento`, `quemDe`, `setObjetivo`, `syncAgents`. Os mundos de hoje continuam funcionando sem mudar uma linha.
- O modo leve é o padrão e não pode ficar mais lento do que está hoje. Meça chamadas de desenho e triângulos antes e depois.
- Nenhum efeito tapa rosto ou etiqueta por mais de um segundo. Sem bolas brancas estouradas: cores saturadas, opacidade até 0,7, sem empilhar brilhos aditivos.
- Respeite `prefers-reduced-motion`. Nenhum erro escapa para fora do motor.

## Conferência

Pasta de trabalho na porta **4173**. Fotos em `/hd/home/obra/iaorg-apoio/fotos/encenacao/`. Dispare com `--antes` e `window.__mundo.aplicar(id, ev)` (exemplo no cabeçalho de `scripts/foto-mundo.mjs`). Fotografe cada componente em `_modelo`, no `escritorio` e em mais dois mundos que estejam carregando (os mundos estão em obra: se um falhar, use outro), no leve e no pesado. Abra as fotos e critique.
