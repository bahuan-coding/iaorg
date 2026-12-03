# Site público da Arena

É o segundo site Netlify deste repositório, com a pasta base `mundos/` (o `netlify.toml` da raiz é o da página do projeto). Publica o que `build.mjs` monta, por Git: cada commit no ramo ligado ao site publica sozinho. Só a publicação de produção obedece ao portão aberto: prévia de PR e rascunho de ramo saem sempre com a página vazia. A publicação pela linha de comando passa por fora do portão até a direção ligar o bloqueio na hospedagem (`docs/arena/OPERACAO.md`, seção 0).

- **Portão fechado** (`portao.json`, `"aberto": false`): sai a página "Em obras" e o `robots.txt`, mais nada, sem função nenhuma. É o estado de hoje.
- **Portão aberto:** sai a Arena com o capítulo que o dono aprovou (`capitulos/`, nomeado no `portao.json` com o resumo sha256 do arquivo). É a reprise de um dia real, com a data, e o ao vivo entra quando `publica.json` o liga. Sem capítulo, com outro resumo, ou com qualquer achado da guarda (comentário no código, nome real, pasta local, o que guarda no navegador…), a montagem para com erro e a publicação anterior continua no ar.
- Fora dos buscadores (`noindex`) enquanto o nome e o domínio não forem decididos.

Fechar em emergência, abrir, a prévia protegida, o ao vivo e o gasto estão em [`../docs/arena/OPERACAO.md`](../docs/arena/OPERACAO.md).

## As peças

- `build.mjs`: a montagem.
- `montagem/`: a Arena para a pública, com `arena.mjs`, a guarda (`guarda.mjs`), a regra da gravação pública (`gravacao.mjs`) e a leitura dos módulos (`ler-js.mjs`).
- `pagina/`: o que só a pública tem. São o selo da reprise, a entrada (`entrada.js`, que cai na reprise sem sinal), a fonte que toca a gravação, as páginas de texto e o cartão de compartilhar.
- `netlify/functions/ponte.mjs`: a ponte do ao vivo. Só a montagem aberta, com o ao vivo ligado, a copia para a pasta das funções, com a trava destravada. O que está no git nunca é publicado.
- `ferramentas/`: a camada pública da gravação, o servidor local, os ensaios, a prova de rede, os critérios para abrir, a leitura da hospedagem (só leitura), o resumo do código que cada prova mediu e o botão de fechar.

## Ver antes de publicar (só nesta máquina)

```bash
node mundos/build.mjs --previa=<pasta fora do repositório> --gravacao=<gravação pública>
node mundos/ferramentas/servir.mjs --pasta=<a mesma pasta> --senha=<arquivo novo, fora do repositório>
```

Depois, abra `http://127.0.0.1:4180/` com o usuário e a senha de teste do arquivo. A senha é obrigatória para qualquer montagem que não seja a página vazia.
