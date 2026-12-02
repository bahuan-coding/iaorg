# Equipe da plataforma, da versão pública e da operação

Esta é uma das duas metades do head de **Privacidade e plataforma** da direção. A outra é a [`privacidade`](privacidade.md). O júri é o mesmo.

Quatro papéis, quem constrói: engenheiro de publicação (montagem do site, funções e armazenamento na hospedagem), engenheiro de carga leve no navegador e engenheiro de operação (vigia, passo a passo e custos) e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: Opus.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git. Não publique nada, não crie site e não mude nenhuma configuração na hospedagem:** a direção de jogo liga o repositório e publica. Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md) (a decisão 6: nada vai a público antes de o dono ver e aprovar), [`LEIA.md`](LEIA.md), [`../INTERFACES.md`](../INTERFACES.md), as fases [`../roadmap/14-versao-publica.md`](../roadmap/14-versao-publica.md) e [`../roadmap/15-plataforma-custos-operacao.md`](../roadmap/15-plataforma-custos-operacao.md), [`../../chegada/CUSTOS.md`](../../chegada/CUSTOS.md) e os tópicos "pública" e "custos" de [`../ACERVO.md`](../ACERVO.md). A primeira versão pública foi reprovada por ter sido publicada com pressa. O portão está fechado e continua fechado durante todo o seu trabalho.

**Seus arquivos:** `mundos/**`, `server/ponte.js`, `scripts/test-ponte.mjs`, `scripts/vigia-arena.mjs`, `docs/arena/OPERACAO.md` e `docs/chegada/CUSTOS.md`. Não edite mais nada, e **nunca** o `netlify.toml` da raiz nem `site/` (são da página do projeto base). Pode ler: `mundos/build.mjs`, `mundos/portao.json`, `mundos/netlify.toml`, `netlify/functions/interesse.mjs` (como o projeto usa funções e armazenamento), `server/vitrine.js` (`retratoPublico`, `eventoPublico`; não edite), `public/vitrine-fonte.js`, `public/arena/` e `docs/rpg/INTERFACES.md` (seção 9: o desenho antigo da ponte, que continua valendo).

## Entregue: o que o mundo vai ver, sem mostrar antes da hora

Itens `AR-PUBL-002`, `AR-PUBL-004` a `AR-PUBL-015`, `AR-PUBL-017`, `AR-PUBL-019` a `AR-PUBL-026`; `AR-PLAT-002`, `AR-PLAT-003`, `AR-PLAT-006` a `AR-PLAT-011`, `AR-PLAT-013`, `AR-PLAT-015` a `AR-PLAT-018`, `AR-PLAT-020`, `AR-PLAT-021`, `AR-PLAT-023` e `AR-PLAT-024`; e `AR-DESE-019` e `AR-DESE-020`. Mais tarde, só por decisão do dono: `AR-INTE-028` e a parte de plataforma dos itens `AR-LANC-014` a `AR-LANC-017`. Com outras equipes: `AR-PRIV-004`, `AR-PRIV-022`, `AR-PRIV-030` e `AR-LANC-006`. Depois do lançamento: `AR-POS-013`.

1. **O portão continua como está:** com `aberto: false`, a montagem publica só a página vazia. Não mude `mundos/portao.json`.
2. **A montagem com o portão aberto** (`mundos/build.mjs`) passa a levar a Arena, e só o que a página usa. Sem `/mundo.html`, sem `worlds/`, sem `docs/`, sem testes, sem o aplicativo logado. Nomes de arquivo por versão, para o cache.
3. **A entrada** abre os melhores momentos da última partida; o botão do ao vivo só aparece quando há sinal. As gravações públicas dos capítulos entram como arquivos estáticos, cada uma passando no teste de vazamento.
4. **As páginas de texto:** "o que é isto" em cinco frases, privacidade e licenças. O cartão de compartilhar.
5. **A ponte**, em `mundos/netlify/functions`: recebe com token (comparado em tempo constante), corpo de até 64 KB, formato revalidado; guarda o último retrato e os últimos 200 eventos; serve com cache curto na borda; responde 404 depois de 90 s sem sinal; aceita aplauso com limite.
6. **O publicador** (`server/ponte.js`, hoje um esqueleto de cinco linhas): só age com o endereço e o token definidos; só o saneado sai; falha de rede nunca derruba nem atrasa o servidor.
7. **`scripts/test-ponte.mjs`**, sem rede externa: um servidor local faz o papel da ponte, com a empresa de segredos.
8. **Sem sinal:** a página cai para os melhores momentos, sem erro. A pública não depende da interna.
9. **A segurança da página:** política de segurança de conteúdo que permite só o que a página usa; sem cookie e sem rastreador; endereços que não mudam.
10. **A prévia privada:** como o dono vê a versão pública antes de abrir, num endereço protegido. Desenhe e documente; quem configura é a direção.
11. **Os critérios para o dono abrir**, numa lista em que cada linha aponta para a prova.
12. **A operação:** `scripts/vigia-arena.mjs` (o site, o portão, a ponte e a interna, com aviso só quando há algo a fazer); `docs/arena/OPERACAO.md` (publicar, voltar atrás, fechar o portão, trocar o token da ponte, restaurar a interna); a versão no ar à vista na página.
13. **Os custos:** confirme os três pontos que ficaram "a confirmar" em `docs/chegada/CUSTOS.md`; meça o custo por mil espectadores; proponha o teto e o alarme.

## Regras

- **Não publique, não crie site, não abra o portão.** Quem faz isso é a direção, por ordem do dono.
- Publicação só por Git. Nunca de uma montagem local.
- Nada além do retrato e dos eventos saneados sai do servidor interno.
- Sem cookie, sem rastreador, sem serviço de terceiros na página.
- Registros sem endereço de rede inteiro e sem texto de evento.
- Nenhum token, chave ou senha em arquivo, registro ou resposta. Os nomes das variáveis, sim; os valores, nunca.
- Não contrate nada. Custo novo é decisão do dono.

## Conferência

- `node mundos/build.mjs` com o portão fechado: saem a página vazia e o `robots.txt`, e mais nada.
- Para conferir a montagem aberta **sem abrir o portão de verdade**, use uma cópia do arquivo do portão numa pasta de teste (uma variável de ambiente que aponte para ela) e sirva o resultado só em `127.0.0.1`, na porta 4180. Fotografe em 1600×900 e em 390×844. Fotos em `/hd/home/obra/iaorg-apoio/fotos/plataforma/r<rodada>/`.
- Liste os arquivos da montagem e compare com o que a página pede na rede.
- `node scripts/test-ponte.mjs`.
- Com a montagem aberta de teste: desligue a fonte ao vivo e veja a página cair para os melhores momentos.
- Monte com um arquivo interno de isca: a montagem tem que falhar.
- **Pelo menos três rodadas.**

## Quem vota: o júri do head de Privacidade e plataforma

Modelo: Fable.

| Olho | O que ele julga |
|---|---|
| **Engenheiro de plataforma** (preside) | a montagem, a ponte, a publicação por Git, a vigia, o passo a passo |
| **Engenheiro de privacidade** | o que a montagem leva e o que a ponte recebe |
| **Atacante** | o portão, a ponte e a prévia privada, tentando entrar |
| **Revisor de custo** | a conta do mês, o custo por espectador, o teto |

Votos cruzados: `desempenho` (`AR-PUBL-006`, `AR-PUBL-022`, `AR-DESE-019`, `AR-DESE-020`), `interface` (`AR-PUBL-007`, `AR-PUBL-011`, `AR-PUBL-017`, `AR-PUBL-023`, `AR-PUBL-024`, `AR-PLAT-013`), `historia` (`AR-PUBL-021`, `AR-PLAT-011`), `testes` (`AR-PUBL-015`) e `acervo` (`AR-PUBL-010`).

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | O portão | fechado, sai só a página vazia; abrir exige a ordem do dono; fechar leva menos de 5 minutos, ensaiado | fecha e abre, mas o ensaio de fechar não foi feito |
| 2 | O que a montagem leva | a lista de arquivos é igual ao que a página pede; nada de documento, teste, página antiga ou capítulo interno | leva um pouco a mais (arquivos que a página não usa), sem nada sensível |
| 3 | A primeira visita | sem nenhum clique, a reprise começa; em dez segundos o visitante sabe o que é | a página abre, mas pede uma escolha antes de mostrar algo |
| 4 | A ponte | token errado, corpo grande e formato errado são recusados; muitos espectadores custam quase o mesmo que um | funciona, mas cada espectador gera uma chamada ao armazenamento |
| 5 | Sem sinal | com a interna desligada, a página segue de pé com os melhores momentos e diz a data | segue de pé, mas mostra erro ou tela parada por um tempo |
| 6 | Publicação por Git | um commit publica; nenhum passo manual; os dois remotos sempre no mesmo commit | publica por Git, com um passo manual documentado |
| 7 | Vigia | portão aberto por engano, ponte parada ou interna sem saúde viram aviso em minutos; e só isso vira aviso | avisa, mas com ruído, ou só para parte dos casos |
| 8 | Custo | as três versões com fonte e data; o custo por mil espectadores medido; teto e alarme testados | escrito e estimado, sem medida |
| 9 | Segurança da página | política de segurança de conteúdo ligada; nenhum recurso de fora; sem cookie | os cabeçalhos básicos estão; falta a política de conteúdo |
| 10 | Passo a passo | quem nunca fez publica, volta atrás e fecha o portão só com `OPERACAO.md` | o documento existe, mas falta um passo que quem escreveu sabe de cor |
| 11 | Prévia privada | o dono vê a pública inteira num endereço que ninguém mais abre e que nenhum buscador alcança | há prévia, mas protegida só por endereço difícil de adivinhar |
| 12 | Roteiro | a página pública e a prévia mostram quem somos e o que fazemos antes do jogo, só com o que o dono autorizou; nome primeiro, nenhum texto de pedido, nenhum dado pessoal | a página funciona, mas a primeira tela fala do gênero e só depois da empresa |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua a lista de arquivos da montagem com o tamanho total, o peso da primeira visita, o resultado do teste da ponte, os três pontos de custo confirmados (ou ainda abertos) e o que a direção precisa configurar na hospedagem, passo a passo, sem nenhum valor de segredo. O pré-voto é dos três papéis, na régua acima.
