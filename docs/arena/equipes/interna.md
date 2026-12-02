# Equipe da versão interna

Quatro papéis, quem constrói: engenheiro de infraestrutura (Docker e Keycloak), engenheiro de testes de ponta a ponta e engenheiro de integração do aplicativo (a entrada da Arena no aplicativo logado) e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: Opus.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md), [`LEIA.md`](LEIA.md), [`../INTERFACES.md`](../INTERFACES.md) (seção 6, pública e interna), a fase [`../roadmap/13-versao-interna.md`](../roadmap/13-versao-interna.md), a ficha [`../observacoes/interna/2026-12-01-direcao-conteiner-sem-saude.md`](../observacoes/interna/2026-12-01-direcao-conteiner-sem-saude.md) e o tópico "interna" de [`../ACERVO.md`](../ACERVO.md). É na versão interna que o dono vê a Arena pela primeira vez, com o trabalho real dele. Nada do que é interno sai desta máquina.

**Seus arquivos:** `docker-compose.interna.yml`, `scripts/interna.sh`, `scripts/foto-interna.mjs`, `docs/arena/INTERNA.md`, `public/mundos-ui.js` e, em `public/app.js` e `public/index.html`, só as linhas da entrada da Arena. Não edite mais nada. Pode ler: `README.md` (seções 2, 12, 13 e 14), `docker-compose.yml`, `.env.example`, `keycloak/`, `server/auth.js`, `Dockerfile`, `scripts/foto-arena.mjs` e `scripts/simular-estacao.mjs`.

**O estado de hoje, medido em 01/12/2026, 00h55:** os três contêineres estão de pé, mas o aplicativo **não responde**. O contêiner `iaorg-interna` está "unhealthy". Dentro dele o aplicativo escuta na porta 3900 (a variável `PORT=3900` do arquivo de ambiente chega a ele), e a porta publicada e a checagem de saúde apontam para a 3000. A cópia limpa está cinco commits atrás do ramo. A pasta de cópias de segurança não existe. O usuário de teste nunca foi criado. Comece consertando isso.

## Entregue: a versão com login, conferida de ponta a ponta

Itens `AR-INTE-001` a `AR-INTE-016`, `AR-INTE-018` a `AR-INTE-026` e `AR-INTE-030` (os itens `AR-INTE-017`, `AR-INTE-027`, `AR-INTE-028` e `AR-INTE-029` são do dono e da direção), mais `AR-INTR-012` e `AR-PLAT-012`. A matéria-prima herdada está em `AR-BASE-018`. Com o dono, na interna: `AR-JEIT-017`.

1. **De pé de verdade:** o defeito de porta corrigido em `docker-compose.interna.yml`; `curl http://127.0.0.1:3900/healthz` devolvendo `{"ok":true}`; os três contêineres saudáveis; a cópia limpa no último commit do ramo.
2. **Cada comando de `scripts/interna.sh` conferido:** `subir`, `parar`, `estado`, `atualizar`, `registros`, `copia`, `usuario-teste`. A cópia de segurança guardada **e restaurada** numa instância de teste.
3. **Só nesta máquina:** nada escuta fora de `127.0.0.1`.
4. **O usuário de teste**, só local, criado pela administração do Keycloak, com senha gerada e guardada só num arquivo ignorado pelo git. Nunca escreva a senha na resposta.
5. **`scripts/foto-interna.mjs`:** entra pela tela de login sem tela e fotografa qualquer página logada. Opções: `--pagina`, `--espera`, `--antes`, `--js`, `--largura`, `--altura`.
6. **A ponta a ponta com o usuário de teste:** login, cadastro de uma empresa de teste, token criado em Ajustes, o simulador da estação apontado para a interna, e o herói na Arena interna, com o commit virando onda. Uma foto de cada passo.
7. **A Arena dentro do aplicativo logado:** a página com sessão, usando a fonte interna (nomes reais, título real do objetivo); um botão na tela principal; os três papéis (dono, administrador, membro); a escolha da Arena como tela do time, em Ajustes.
8. **"Minha estação" ligada à Arena:** ligar, pausar, escolher o nível, aparecer ou não, vendo o próprio herói.
9. **Pronta para o trabalho real do dono** (que só entra depois de ele criar a própria conta): os repositórios ligados só para leitura; o histórico como partidas passadas, guardadas só no volume da interna; a tela de objetivo e marcos; a escolha das três frentes; a mana por leitura local; a publicação trazendo o mensageiro.
10. **"Ninguém trabalhando agora":** a tela mostra a última partida e a campanha.
11. **`docs/arena/INTERNA.md`:** como o dono usa, em passos curtos: subir, criar a conta, ligar a estação, parar, atualizar, guardar a cópia.

## Cuidados

- Antes de construir imagem, confira o espaço (`df -h`, `docker system df`). Se faltar, pare e relate. Não apague nada de outros projetos.
- As portas 3000, 8080 e 8081 e os outros contêineres desta máquina são de outros projetos: **não mexa neles.**
- A imagem sai da cópia limpa do ramo (`/hd/home/obra/iaorg-interna`), nunca da pasta de trabalho.
- Mude o mínimo no aplicativo base: a entrada da Arena cabe em poucas linhas. Os sete testes antigos têm que seguir passando.
- Defeito em arquivo que não é seu (`server/*`, `public/office.js`, o motor da Arena): não edite. Descreva o defeito e a correção exata na resposta.
- Nenhuma foto, gravação ou nome do trabalho real do dono entra no repositório. As fotos da interna ficam em `/hd/home/obra/iaorg-apoio/fotos/interna/`.
- Não crie a conta do dono nem digite senha por ele.
- Deixe a instância **no ar e saudável** ao terminar, e diga o endereço.

## Conferência

- A cada mudança: `scripts/interna.sh estado`, `docker ps` (os três "healthy") e `curl` em `/healthz`.
- A lista de portas em escuta: só `127.0.0.1`.
- As fotos de cada passo da ponta a ponta, abertas e conferidas: o que a tela mostra é o que devia?
- O teste de acesso com os três papéis, e sem sessão.
- Com a interna no ar, monitore a rede por dez minutos: nenhuma chamada para fora que leve dado da empresa.
- **Pelo menos três rodadas**, e uma noite inteira de pé antes de entregar (anote o estado de manhã).

## Quem vota: o júri da interna

Preside o head de Privacidade e plataforma. Modelo: Fable.

| Olho | O que ele julga |
|---|---|
| **Engenheiro de plataforma** (preside) | se sobe com um comando, fica de pé, atualiza e volta de uma cópia |
| **Engenheiro de privacidade** | se algo interno sai da máquina ou do repositório |
| **Testador de ponta a ponta que não construiu** | refaz o caminho inteiro, do zero, só com o documento |
| **Quem entra pela primeira vez** | se o dono, sozinho, chega à Arena com o trabalho dele |

Votos cruzados: `dados` (`AR-INTE-011`, `AR-INTE-022`, `AR-INTE-024` a `AR-INTE-026`), `campanha` (`AR-INTE-019`, `AR-INTE-020`), `partida` (`AR-INTE-021`, `AR-INTE-023`), `interface` (`AR-INTE-014`, `AR-INTE-016`), `testes` (`AR-INTE-009`) e `acervo` (`AR-INTE-012`).

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | De pé de verdade | o aplicativo responde; os três contêineres ficam saudáveis por 24 horas; o commit no ar é o último do ramo | responde, mas um contêiner oscila ou a versão no ar está atrás |
| 2 | Só nesta máquina | nenhuma porta fora de `127.0.0.1`; outra máquina da rede não conecta | preso em `127.0.0.1`, mas sem a prova de fora |
| 3 | Ponta a ponta | do login ao commit virando onda, refeito do zero por quem não construiu, sem erro no console | funciona para quem construiu; quem refaz tropeça num passo |
| 4 | O trabalho real aparece certo | objetivo, frentes, heróis e entregas na tela batem com o que aconteceu, conferido num dia inteiro | bate no geral; um tipo de fato não aparece |
| 5 | Nada interno sai | nenhuma chamada para fora com dado da empresa; nada do trabalho real no repositório nem em foto guardada nele | nada saiu, mas falta a prova de rede ou há uma foto em lugar errado |
| 6 | Um comando para cada coisa | subir, parar, atualizar, ver o estado e guardar a cópia: um comando cada, todos conferidos | os comandos existem; um falha num caso comum |
| 7 | Cópia e volta | a cópia de segurança foi restaurada numa instância de teste e abriu com os mesmos dados | a cópia é feita, mas a volta nunca foi testada |
| 8 | Respeito ao que é dos outros | a mudança no aplicativo base cabe em poucas linhas; os sete testes antigos passam; nada de outro projeto da máquina foi tocado | funciona, mas mexeu mais do que precisava no aplicativo base |
| 9 | A primeira vez | o dono, só com `INTERNA.md`, sobe, entra e chega à Arena | chega, com uma dúvida que o documento não responde |
| 10 | Papéis | dono, administrador e membro veem o que a regra diz; sem sessão, nada | os papéis funcionam; um caso de borda mostra mais do que devia |
| 11 | Segredos | nenhuma senha, chave ou token em resposta, registro, documento ou commit; o arquivo de ambiente com permissão restrita | nada vazou, mas um segredo aparece num registro local |
| 12 | Roteiro | o dono vê, na versão com login, as nossas ações com os dados reais, com nome e hora, sem texto de pedido na tela nem no registro; o ensaio de ponta a ponta conta a história inteira | a versão funciona, mas uma tela mostra a mecânica do gênero sem a ação nossa, ou texto de pedido aparece num registro |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua a saída de `scripts/interna.sh estado`, a lista de portas, o commit no ar, os caminhos das fotos da ponta a ponta e o que depende do dono para continuar (a conta dele, o login da linha de comando). O pré-voto é dos três papéis, na régua acima.
