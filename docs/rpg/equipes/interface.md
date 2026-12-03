# Equipe de Interface de Jogo

Três papéis: designer de interface de jogos, designer de interação e engenheiro de front-end. Head que dá a nota: 7 (interface e interação).

**Seus arquivos:** `public/mundo.html`, `public/mundo.js`, `public/mundo.css` e `public/hud/**`.

**Leia também:** `docs/mundos/SEU-JEITO.md` (seção 3), `public/office.js` (só a API pública: `syncAgents`, `onAgentClick`, `onProximity`, `startWalking`, `stopWalking`, `setInputEnabled`, `focus`, `select`, `screenOf`, os observadores e `setQualidade`, se existir), `public/arquetipos.js`, `public/vitrine-fonte.js`, `DESIGN.md` (sem emoji, ícones do sprite local `/vendor/lucide/sprite.svg`, fontes locais).

## Entregue: a interface de jogo de `/mundo.html`

Vale para a demonstração, a reprise de repositório e a vitrine.

1. **Grupo:** um quadro por pessoa e por agente, com classe, cor, nível, barra de experiência, o que está fazendo agora, criatura viva e frenesi.
2. **Campanha e missões:** o objetivo com a barra de progresso e a lista de missões. Na vitrine e na demonstração, os nomes vêm da Narrativa.
3. **Crônica:** o diário narrado (`narrar`, da Narrativa; sem ela, o rótulo atual).
4. **Ficha do personagem:** ao clicar num personagem ou no quadro dele. Classe, significado, nível, título, experiência e, quando houver, a divisão por tipo de commit.
5. **Nenhuma interação que faça sentido fica de fora:**
   - trocar de mundo;
   - câmera de diretor, que segue sozinha o momento mais importante e volta à vista geral;
   - aplaudir (na vitrine, `POST /api/vitrine/:slug/aplauso`, e encena ao receber `aplauso`; na demonstração, `office.aplauso?.(n)`);
   - som: botão e volume (`criarSom`, do Som);
   - modo leve e pesado: `?modo=` e botão (`office.setQualidade?.()`);
   - explorar o mundo andando com um personagem visitante, só local (teclado, clique e toque); ao chegar perto de alguém, abre a ficha;
   - tela cheia;
   - modo telão (`?telao=1`): sem controles, câmera de diretor ligada, letras maiores;
   - atalhos de teclado, com uma ajuda em `?`.
6. **Demonstração mais rica:** pedidos com assinatura, inclusive rajadas e pedidos épicos em sequência (o jeito de quem trabalha com pedidos longos e ambiciosos), comitês de subagentes, teste que falha e criatura, experiência e nível pelas regras de `./rpg.js` quando existir, aplausos de uma torcida simulada. Cenas fixas novas para a câmera: `?cena=feitico` e `?cena=jogo`.
7. **Carga leve:** os módulos opcionais (`./som/index.js`, `./narrativa/index.js`, `./rpg.js`, `./hud/*`) entram por `import()` e a página segue sem eles. Nada atrasa o primeiro quadro.

## Regras

- Nada tapa a cena: a interface vive nas bordas e se recolhe.
- Funciona em 390×844 com toque, em 1600×900 e em 1920×1080. Funciona só com teclado. Contraste AA. Respeita `prefers-reduced-motion`.
- Mantenha `window.__mundo` (`office`, `aplicar`, `pronto`, `vistos`) e os parâmetros de hoje (`mundo`, `n`, `zoom`, `alvo`, `cena`, `foto`, `v`, `repo`). Com `?foto=1` a interface some, como hoje; com `?foto=2` ela aparece na foto.
- Texto de fora nunca entra na página sem passar por `esc()`.

## Conferência

Porta **4173**. Fotos em `/hd/home/obra/iaorg-apoio/fotos/interface/`, nos três tamanhos (`--largura`, `--altura`), com `--cena=jogo` e a interface visível. Abra e critique.
