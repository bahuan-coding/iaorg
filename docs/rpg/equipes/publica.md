# Equipe "No ar, pública"

Três papéis: engenheiro de plataforma (Netlify: build, funções, Blobs), engenheiro de front-end de desempenho e engenheiro de privacidade. Heads que dão a nota: 8, 9 e 10.

**Seus arquivos:** `mundos/**`, `server/ponte.js` (hoje um esqueleto) e `scripts/test-ponte.mjs`.

**Leia também:** INTERFACES (seções 9, 10 e 11), o `netlify.toml` e o `site/netlify-build.mjs` da raiz (o site do projeto: **não mexa neles**), `netlify/functions/interesse.mjs` (como o projeto usa funções e `@netlify/blobs`), `server/vitrine.js` (`retratoPublico`, `eventoPublico`, `empresaDaVitrine`, `configVitrine`; não edite), `public/vitrine-fonte.js`, `public/mundo.html` e `public/mundo.js`. Em `mundos/` já existe um esqueleto mínimo que está no ar: evolua sem quebrar a publicação.

## Entregue

1. **O site público dos mundos**, um segundo site Netlify do mesmo repositório, com base em `mundos/`:
   - `mundos/build.mjs` monta `mundos/dist` só com o que `/mundo.html` usa (páginas, módulos, mundos, `hud`, `som` e `narrativa` quando existirem, personagens, three minificado com os addons usados, fontes latinas, ícones);
   - cabeçalhos de cache e de segurança, com uma CSP que permita o que a página usa, inclusive `https://api.github.com` para a reprise;
   - `/` abre o mundo direto: a vitrine de `VITRINE_PADRAO` quando a ponte tem sinal; senão, a demonstração;
   - `/galeria` com os mundos (fotos de `docs/chegada/fotos/`) e o campo "cole o seu repositório do GitHub".
2. **A ponte** (INTERFACES, seção 9), em `mundos/netlify/functions`, com `@netlify/blobs`:
   - receber: `POST /api/ponte/:slug`, com `Bearer PONTE_TOKEN` (variável de ambiente, comparação em tempo constante), corpo de até 64 KB e validação por lista do que pode (revalide o formato do retrato e dos eventos, mesmo vindo do servidor);
   - retrato e eventos: `GET`, com cache curto na CDN, para muitos espectadores custarem pouco;
   - aplauso: `POST`, com limite por IP;
   - 404 quando o último envio tem mais de 90 s.
3. **`server/ponte.js`:** o publicador. Só age com `PONTE_URL` e `PONTE_TOKEN`. Falha de rede nunca derruba nem atrasa o servidor. Nada além de `retratoPublico` e `eventoPublico` sai.
4. **`scripts/test-ponte.mjs`**, sem rede externa: um servidor HTTP local faz o papel da ponte, com as mesmas funções puras de validação e um armazenamento em memória no lugar do Blobs. Empresa de teste cheia de texto sensível. Confira: nada sensível chega à ponte; o cliente de consulta recebe os eventos em ordem; o 404 depois de 90 s; o limite de aplausos; o token errado.
5. **Carga do modo leve:** o tamanho do que `/` baixa até o primeiro mundo (gzip), em `mundos/LEIAME.md`, contra a meta do head 8 (2,5 MB e primeiro quadro em até três segundos).

## Conferência

`node mundos/build.mjs`; sirva `mundos/dist` com um servidor estático simples na porta 4180 e fotografe (`node scripts/foto-mundo.mjs cidadela-de-gelo --porta=4180`, em 1600×900 e 390×844). Fotos em `/hd/home/obra/iaorg-apoio/fotos/publica/`. **Não publique nada e não crie site no Netlify:** a direção de jogo liga o repositório e publica.
