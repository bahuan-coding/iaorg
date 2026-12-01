# Equipe "No ar, interna"

Dois papéis: engenheiro de infraestrutura (Docker, Keycloak) e engenheiro de testes de ponta a ponta. Head que dá a nota: 10 (plataforma e custo).

**Seus arquivos:** `docker-compose.interna.yml`, `scripts/interna.sh`, `scripts/foto-escritorio.mjs`, `docs/chegada/INTERNA.md` e `public/mundos-ui.js` (só correções).

**Leia também:** `README.md` (seções 2, 12, 13 e 14), `docker-compose.yml`, `.env.example`, `keycloak/`, `server/auth.js`, `scripts/foto-mundo.mjs`, `scripts/simular-estacao.mjs`.

## Objetivo

A versão **interna** no ar nesta máquina: o IAORG com login, só em `127.0.0.1` (fora da internet aberta e fora da rede local), pronta para o dono criar a conta dele, e conferida de ponta a ponta com um usuário de teste.

## Entregue

1. **`docker-compose.interna.yml`**, por cima do `docker-compose.yml`: projeto `iaorg-interna`, portas presas em `127.0.0.1` (aplicativo em 3900 e Keycloak em 8981), volumes próprios, sem runner e sem workbench por enquanto. As portas 3000, 8080 e 8081 e os contêineres que já existem nesta máquina são de outros projetos: **não mexa neles**.
2. **`scripts/interna.sh subir|parar|estado|atualizar|registros|copia`**: sobe a partir de uma cópia limpa do ramo em `/hd/home/obra/iaorg-interna` (`git clone` do repositório local na primeira vez; `atualizar` faz `git pull` e reconstrói, que é a publicação por Git); cria o `.env` com segredos gerados e permissão 600 na primeira vez; `copia` guarda os volumes em `/hd/backup/iaorg-interna/`. Enquanto os seus arquivos não estiverem gravados no git, passe o `docker-compose.interna.yml` da pasta de trabalho com `-f`.
3. **Usuário de teste, só local:** criado pela API de administração do Keycloak, com senha gerada, registrado em `keycloak/dev-test-users.md` (o arquivo já está no `.gitignore`). Nunca escreva a senha na resposta.
4. **`scripts/foto-escritorio.mjs`:** entra pela tela de login com o usuário de teste no Chrome sem tela, abre o escritório e fotografa. Opções: `--mundo`, `--aba`, `--espera`, `--antes`, `--js`, `--largura`, `--altura`.
5. **Ponta a ponta com o usuário de teste:** o onboarding completo de uma empresa de teste, um mundo escolhido em Ajustes, um token criado em Ajustes, eventos da estação com `node scripts/simular-estacao.mjs --url=http://127.0.0.1:3900 --token=<token>`, e as fotos: o escritório no mundo escolhido com o personagem trabalhando e o commit encenado, os Ajustes (mundo do escritório e vitrine pública) e a Minha mesa (minha estação ao vivo). Fotos em `/hd/home/obra/iaorg-apoio/fotos/interna/`. Abra e confira.
6. **`docs/chegada/INTERNA.md`:** como o dono usa, em passos curtos: subir, criar a conta, escolher o mundo, ligar a estação, parar, atualizar e guardar a cópia.

## Cuidados

- Antes de construir, confira o espaço (`df -h`, `docker system df`). Se faltar espaço no disco do Docker, pare e relate. Não apague nada de outros projetos.
- A imagem sai da cópia limpa do ramo (o último commit enviado), não da pasta de trabalho, que está em obra.
- Defeito em `public/app.js`, `public/office.js` ou `server/*`: não edite. Descreva o defeito e a correção exata na resposta.
- Deixe a instância **no ar** ao terminar (ela é a entrega) e diga o endereço.
