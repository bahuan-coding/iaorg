# Ficha de observação: o portão do site público está fechado

- **Tópico:** pública
- **Quem observou:** direção de jogo, ao escrever o roadmap
- **Data e hora:** 01/12/2026, por volta de 00h50

## Tela ou momento

O endereço público do site, visto de fora, com `curl` (só leitura), e os arquivos `mundos/portao.json`, `mundos/build.mjs`, `mundos/netlify.toml` e `mundos/dist/index.html` na pasta de trabalho.

## O que se viu

- O endereço público responde com o código 200 e uma página de 252 bytes, com o título "Em obras", fundo escuro e mais nada. A página pede para não ser indexada.
- O que está no ar é igual, byte a byte, ao `mundos/dist/index.html` gerado com o portão fechado.
- `mundos/portao.json` tem `aberto: false` e o motivo: fechado pelo dono em 30/11/2026; só reabre com o OK dele, depois de ele ver.
- `mundos/build.mjs` lê o portão antes de tudo: fechado, grava a página vazia e o `robots.txt` e termina.
- Com o portão aberto, o mesmo script montaria a página antiga (`/mundo.html`), que foi reprovada. Ele ainda não conhece a Arena.
- Os cabeçalhos de segurança básicos estão em `mundos/netlify.toml` (inclusive o que pede para não indexar). Não há política de segurança de conteúdo.
- Não existe ensaio registrado de fechar o portão com o site aberto, nem vigia que avise se ele abrir por engano.

## Prova

- `curl` no endereço público: `HTTP 200, 252 bytes`; o corpo começa com `<!doctype html><html lang="pt-BR">…<title>Em obras</title>`.
- `mundos/portao.json`: `"aberto": false`.
- `mundos/build.mjs`, linhas 16 a 24: o bloco do portão.
- Commit `d482349` ("Site público fechado: portão no build, só reabre com o OK do dono do produto").

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| [`equipes/plataforma.md`](../../equipes/plataforma.md) | 1. O portão | 7 | fechado, sai só a página vazia, e abrir depende do dono; falta o ensaio de fechar em menos de 5 minutos |
| [`equipes/plataforma.md`](../../equipes/plataforma.md) | 2. O que a montagem leva | 3 | aberta, a montagem levaria a página reprovada: ainda não foi refeita para a Arena |
| [`equipes/plataforma.md`](../../equipes/plataforma.md) | 9. Segurança da página | 7 | os cabeçalhos básicos estão; falta a política de segurança de conteúdo |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Refazer a montagem aberta para levar a Arena, e só o que a página usa, sem a página antiga. | `AR-PUBL-006`, `AR-PUBL-009` |
| 2 | Ensaiar o fechamento do portão num site de teste e pôr vigia do estado do portão. | `AR-PUBL-004`, `AR-PLAT-006` |
| 3 | Acrescentar a política de segurança de conteúdo. | `AR-PUBL-019` |
