# Ficha de observação: a versão interna está de pé, mas o aplicativo não responde

- **Tópico:** interna
- **Quem observou:** direção de jogo, ao escrever o roadmap
- **Data e hora:** 01/12/2026, entre 00h49 e 00h55

## Tela ou momento

A máquina onde a versão interna roda. Os comandos, todos só de leitura:

- `docker ps -a` filtrando por `iaorg`;
- `docker inspect iaorg-interna` (a saúde e a checagem de saúde);
- `curl http://127.0.0.1:3900/` e `curl http://127.0.0.1:8981/`;
- dentro do contêiner do aplicativo: o valor de `PORT` e a lista de portas em escuta;
- as últimas linhas do registro do aplicativo.

## O que se viu

- Três contêineres de pé há três horas: o aplicativo, o Keycloak e o banco. O Keycloak e o banco estão saudáveis.
- O contêiner do aplicativo está marcado "unhealthy", com 400 checagens seguidas falhando.
- A checagem de saúde chama `http://127.0.0.1:3000/healthz` dentro do contêiner e recebe "conexão recusada".
- Dentro do contêiner, `PORT` vale 3900 e o aplicativo escuta na porta 3900. O registro diz "IAORG rodando em http://127.0.0.1:3900".
- A porta publicada é `127.0.0.1:3900 → 3000` do contêiner. Na 3000 não há ninguém escutando.
- Por isso `curl http://127.0.0.1:3900/` não devolve nada. O Keycloak, em `127.0.0.1:8981`, responde (302).
- A cópia limpa de onde a imagem saiu está no commit `51608b4`, cinco commits atrás do ramo.
- `/hd/backup/iaorg-interna/` não existe. `keycloak/dev-test-users.md` não existe, nem na pasta de trabalho nem na cópia limpa.

Conclusão: o arquivo de ambiente da interna define `PORT=3900` para escolher a porta **do lado de fora**, mas a mesma variável chega ao aplicativo e muda a porta **de dentro**. O aplicativo, a porta publicada e a checagem de saúde ficaram cada um num número.

## Prova

- `docker ps`: `iaorg-interna  Up 3 hours (unhealthy)  127.0.0.1:3900->3000/tcp`.
- `docker inspect`: estado de saúde `unhealthy`, 400 falhas seguidas; última saída `wget: can't connect to remote host (127.0.0.1): Connection refused`, às 00h49.
- Dentro do contêiner: `PORT=3900`; em escuta, `:::3900`.
- `curl` em `127.0.0.1:3900`: código 000 (sem resposta). `curl` em `127.0.0.1:8981`: código 302.
- `docker-compose.interna.yml`: `ports: "127.0.0.1:${PORT:-3900}:3000"`. `Dockerfile`: `HEALTHCHECK … http://127.0.0.1:3000/healthz`. `server/index.js`: `const PORT = +process.env.PORT || 3000`.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| [`equipes/interna.md`](../../equipes/interna.md) | 1. De pé de verdade | 3 | os contêineres existem, mas o aplicativo não responde: está quebrado para quem usa |
| [`equipes/interna.md`](../../equipes/interna.md) | 7. Cópia e volta | 2 | a cópia de segurança nunca foi feita |
| [`equipes/plataforma.md`](../../equipes/plataforma.md) | 7. Vigia | 2 | ficou três horas assim e ninguém soube: não há vigia |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | Fazer o aplicativo, a porta publicada e a checagem de saúde usarem a mesma porta de dentro (por exemplo, não deixar `PORT` chegar ao contêiner do aplicativo, ou publicar a mesma porta que ele escuta). | `AR-INTE-001` |
| 2 | Atualizar a cópia limpa para o último commit do ramo e conferir de ponta a ponta com um usuário de teste. | `AR-INTE-003`, `AR-INTE-008` a `AR-INTE-011` |
| 3 | Pôr vigia na interna: contêiner sem saúde vira aviso em minutos. | `AR-PLAT-008` |
