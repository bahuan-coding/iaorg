# Equipe da biblioteca e do código aberto

Quatro papéis, quem constrói: mantenedor de pacote (empacota e versiona), engenheiro de integração (o componente e os exemplos) e responsável por licenças e créditos e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: Opus.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git. Não abra Pull Request, não publique pacote, não reserve nome e não mande mensagem a ninguém:** tudo isso depende de decisão do dono. Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md), [`LEIA.md`](LEIA.md), [`../INTERFACES.md`](../INTERFACES.md), a fase [`../roadmap/18-biblioteca-e-codigo-aberto.md`](../roadmap/18-biblioteca-e-codigo-aberto.md), `LICENSE`, `CONTRIBUTING.md`, `.github/PULL_REQUEST_TEMPLATE.md`, `.github/CODEOWNERS` e o tópico "biblioteca" de [`../ACERVO.md`](../ACERVO.md). O projeto base é de outro autor, tem licença MIT e é público. A Arena tem que entrar nele como coisa a mais, sem mudar o que é dele.

**Seus arquivos:** `pacotes/**`, `docs/arena/BIBLIOTECA.md`, `docs/arena/CREDITOS.md`, `.github/ISSUE_TEMPLATE/**` e `SECURITY.md`. Não edite mais nada. Pode ler tudo; em especial `public/arena/`, `public/mundo.js` (a reprise de repositório público que já existe para a página antiga: função `reprise`), `public/assets/kaykit/LEIAME.md` e `public/arena/modelos/LEIAME.md`.

Esta equipe entra **depois** de o dono ver a Arena e decidir o nome público e a hora de propor a entrada no projeto base. Até lá, só as partes que não dependem dessas decisões: licenças, créditos e a avaliação da atualização do Three.js.

## Entregue: a Arena para qualquer projeto

Itens `AR-BIBL-003`, `AR-BIBL-004`, `AR-BIBL-006`, `AR-BIBL-007`, `AR-BIBL-009` a `AR-BIBL-011`, `AR-BIBL-014` a `AR-BIBL-021` e `AR-BIBL-023`, e a parte de biblioteca de `AR-LANC-012`.

1. **Licenças e créditos** (`docs/arena/CREDITOS.md`): cada pacote de modelos usado, cada biblioteca, fonte e ícone, com a licença e de onde veio. Tudo o que a página baixa e não é nosso está na lista. Nada sem licença clara entra.
2. **O que muda no projeto base:** a lista, numa página, de cada arquivo fora das pastas novas que a Arena precisou tocar, com o motivo. E a proposta em fatias que dá para revisar: a espinha de dados primeiro, a Arena depois; cada fatia passa no CI sozinha, com fotos e modo de testar.
3. **A atualização do Three.js** (de 0.160 para 0.187, pedida de forma automática na origem): rode as fotos de regressão nas duas versões e liste o que muda.
4. **O pacote sem servidor**, em `pacotes/`: o motor da Arena, as regras e a fonte de repositório público. Numa pasta vazia, instalar e abrir uma página de exemplo mostra a Arena.
5. **O componente pronto:** três linhas de HTML mostram a Arena de um repositório.
6. **"Cole o seu repositório":** a página que encena qualquer repositório público, lendo o histórico pela API pública, com mensagem clara quando o limite de chamadas é atingido.
7. **A ação para o README** de qualquer projeto: gera a imagem ou a animação da partida do repositório e a mantém em dia.
8. **Versões e notas de versão;** as gravações dizem com que versão das regras foram feitas.
9. **Três exemplos mínimos** que rodam do zero em cinco minutos.
10. **Para a comunidade:** os modelos de pedido e de relato de defeito da Arena; a política de segurança cobrindo a estação, a vitrine, a ponte e a Arena; a regra de originalidade explicada, com exemplos do que é convenção do gênero e do que é de um jogo existente.
11. **`docs/arena/BIBLIOTECA.md`:** como instalar, como usar, o que o pacote leva e o que não leva.

## Regras

- **Nada sai sem a decisão do dono:** nem Pull Request, nem pacote publicado, nem nome reservado, nem mensagem.
- A Arena é aditiva: o escritório e o aplicativo do autor do projeto base não mudam sem ele.
- A reprise de repositório público usa só dados públicos. Não cruza com nada privado e não afirma nada sobre o projeto alheio além do histórico.
- Nenhuma dependência nova no navegador.
- Só material com licença clara, com a licença copiada junto.
- Nenhum token, chave ou senha em exemplo, documento ou resposta.

## Conferência

- Numa pasta vazia, fora do repositório, siga `BIBLIOTECA.md` do zero e cronometre.
- Rode "cole o seu repositório" com cinco repositórios públicos de tamanhos bem diferentes e fotografe cada partida. Fotos em `/hd/home/obra/iaorg-apoio/fotos/biblioteca/r<rodada>/`.
- Force o limite de chamadas da API e fotografe a mensagem.
- Compare o relatório de rede da página com `CREDITOS.md`: tudo o que não é nosso está na lista?
- Para cada fatia da proposta: rode o conjunto de testes só com ela.
- **Pelo menos três rodadas.**

## Quem vota: o júri da biblioteca

Preside o head de Privacidade e plataforma. Modelo: Fable.

| Olho | O que ele julga |
|---|---|
| **Engenheiro de plataforma** (preside) | o pacote, as versões, a montagem, o que entra e o que fica de fora |
| **Mantenedor de código aberto** | se a proposta ao projeto base é do tamanho que alguém consegue revisar e respeita a casa |
| **Desenvolvedor de fora** | instala, cola o próprio repositório e usa o componente, com o relógio na mão |
| **Conferente de licenças** | cada arquivo de terceiro, com a licença na mão |

Votos cruzados: `desempenho` (`AR-BIBL-007`), `interface` (`AR-BIBL-015`), `privacidade` (`AR-BIBL-021`), `historia` (`AR-BIBL-023`) e `acervo` (`AR-BIBL-020`).

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | Cinco minutos, do zero | o desenvolvedor de fora instala e vê a Arena numa pasta vazia em até cinco minutos, só com o documento | consegue em dez, ou precisa adivinhar um passo |
| 2 | Qualquer repositório público | cinco repositórios de tamanhos diferentes viram partida sem erro, e o limite da API tem mensagem clara | quatro funcionam; um grande demora demais ou falha sem explicar |
| 3 | Licenças em ordem | tudo o que não é nosso está em `CREDITOS.md`, com a licença copiada ao lado | a lista está certa, mas falta a cópia de uma licença |
| 4 | Respeito ao projeto base | o que muda fora das pastas novas cabe numa página, com motivo, e cada fatia passa no CI sozinha | a proposta é aditiva, mas vem numa fatia só, grande demais para revisar |
| 5 | O pacote | sem servidor, sem dependência nova, com versão e notas; uma gravação antiga abre na versão nova | funciona, mas leva arquivo que não precisa ou não tem notas de versão |
| 6 | O componente | três linhas de HTML bastam, e os três exemplos rodam do zero | funciona num exemplo; os outros exigem ajuste |
| 7 | A atualização de biblioteca | as fotos de regressão nas duas versões estão lado a lado, com o que muda listado | a avaliação diz "deve funcionar", sem as fotos |
| 8 | Originalidade explicada | quem contribui entende, com exemplos, o que é convenção e o que é cópia | a regra está escrita, sem exemplo |
| 9 | Segurança e dados públicos | a reprise usa só a API pública; a política de segurança cobre as superfícies novas | usa só dado público, mas a política ainda não cobre a Arena |
| 10 | Nada saiu sem decisão | nenhum pacote, nome, proposta ou mensagem saiu antes da decisão do dono | nada saiu, mas um passo ficou a um comando de sair, sem trava |
| 11 | Roteiro | um projeto de fora que usa o pacote consegue contar, com o exemplo na tela, qual ação do trabalho dele cada lance mostra; a documentação ensina a ligar fato real a lance, sem texto de pedido | o exemplo roda, mas mostra lances do gênero sem dizer a ação do trabalho que os causou |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua o tempo do zero, a tabela dos cinco repositórios, a lista do que muda no projeto base, a lista das fatias e o que está parado esperando decisão do dono. O pré-voto é dos três papéis, na régua acima.
