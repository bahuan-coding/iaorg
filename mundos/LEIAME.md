# Site público dos mundos

Um segundo site Netlify deste repositório, com a pasta base `mundos/`. Mostra os mundos do IAORG rodando no navegador de quem visita, sem login e sem servidor: a demonstração com um time simulado e a reprise de qualquer repositório público do GitHub (`/?repo=dono/nome`).

- `build.mjs` monta `dist/` só com o que a página usa.
- `netlify.toml` é a configuração deste site (o da raiz é o da landing do projeto).
- Publicação por Git: cada commit no ramo ligado ao site publica sozinho.
- Enquanto o endereço e o nome não forem decididos, o site fica fora dos buscadores (`noindex`).

Para ver antes de publicar:

```bash
node mundos/build.mjs
```

```bash
npx --yes serve mundos/dist -l 4180
```
