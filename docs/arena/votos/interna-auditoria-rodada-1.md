# Voto: versão interna, auditoria de segurança, privacidade e operação, rodada 1

- **Data e hora:** 03/12/2026, das 11h40 às 12h02 (conferidas com `date`); pasta de trabalho, sem commit, sobre o `00d51e0`.
- **Estado:** fechado.
- **Quem votou:** um auditor independente (segurança, privacidade e operação), um agente só. Não escreveu este código. Julga, não corrige.
- **O que foi julgado:** `docker-compose.interna.yml` (com a portaria), `scripts/interna.sh`, `scripts/foto-interna.mjs`, `docs/arena/INTERNA.md`, as linhas da entrada da Arena em `public/app.js`, `public/index.html` e `public/mundos-ui.js`, a instância no ar (`iaorg-interna`, quatro contêineres) e os pré-votos [`interna-rodada-1.md`](interna-rodada-1.md) e [`interna-rodada-2.md`](interna-rodada-2.md).
- **Como:** leitura do código e da instância, quase tudo sem escrever nela. O que mexeu, e só em dados de teste:
  - o teste de papéis da equipe (`node scripts/foto-interna.mjs --papeis`), que troca e devolve os ajustes da Arena da empresa de teste;
  - uma captura pela fila (`/arena`, por software, navegador fechado no fim);
  - o simulador da estação com o token do usuário de teste (dez eventos na empresa de teste);
  - um volume e dois contêineres descartáveis (`iaorg-interna-auditoria-subpath`, apagados no fim);
  - um `docker compose --dry-run`.

  Nenhuma cópia foi restaurada na principal, nenhuma imagem construída, nada de outro projeto tocado. O `ensaio-volta` não foi refeito: ele sobe um Keycloak inteiro, e a máquina estava com 4 a 5 GB livres durante a gravação do Episódio 1. As saídas ficam fora do repositório, na pasta de apoio da obra, em `interna/auditoria-r1/` e `fotos/interna/auditoria-r1/`.
- **Este arquivo é público:** nenhum nome de pessoa, de empresa nem de marca, nenhum e-mail, nenhum segredo, nenhum caminho com nome de usuário.

## Resultado

**Nota 6,5. Não aprovado nesta rodada.**

O que segurou:
- **Rede.** Nada escuta fora de `127.0.0.1`. A rede local, o gateway do Docker e um cookie forjado não chegam a nada.
- **Segredos.** Os dez segredos da instância não aparecem em nenhum dos lugares varridos, fora dos arquivos `600`.
- **Papéis.** Os 42 casos de papel passam de novo, e os meus 14 ataques à portaria também não entram.
- **Ponta a ponta.** No navegador, do login à Arena com a campanha, sem erro de console e sem chamada para fora. O commit chega ao escritório pelo tempo real.

O que derruba:
- **A volta da cópia na instância principal não volta de verdade.** Ela diz "No ar" e deixa a portaria lendo uma pasta apagada (A1).
- **Voltar a cópia mais velha, com 14 cópias guardadas, apaga a própria cópia** antes de usá-la (A2).
- **A pasta local da Arena, com os dados reais, sai desta máquina toda hora sem cifra**, pela rotina de cópia da máquina (A3). Não é arquivo da interna, e a equipe já tinha apontado no pré-voto 2, mas sai.

| Frente do pedido | Nota | O que decide |
|---|---|---|
| 1. Algo escutando fora de `127.0.0.1` ou alcançável pela rede local | 9 | Só `127.0.0.1:3900` e `127.0.0.1:8981`. O IP da rede local e o gateway do Docker recusam. `route_localnet` está 0 e o Docker é o 29.10.1. Não houve prova a partir de outra máquina de verdade |
| 2. Segredo em resposta, registro, documento, commit ou arquivo legível por outros | 9,5 | Os dez valores dão zero ocorrências em todos os lugares varridos (lista na seção "O que conferi"). Os arquivos de segredo estão com `600` e as cópias com `700`/`600`. As imagens não levam `.env` |
| 3. Dado real do dono saindo da máquina ou entrando no repositório | 6 | Nada entra no repositório e os contêineres e o navegador não chamam fora. Mas a pasta local da Arena sobe sem cifra toda hora (A3), e `--pasta` relativa grava foto com nomes reais dentro do repositório (A6) |
| 4. A volta da cópia não restaurar de verdade | 6 | O ensaio numa instância nova funciona (prova da equipe; a cópia de 11h30 está inteira, 27 de 27 arquivos). Na principal: portaria com pasta apagada (A1) e cópia apagada pela rotação (A2) |
| 5. Papéis | 9 | 42 de 42 refeitos e mais 14 ataques meus barrados. A portaria lembra quem é cada sessão por 5 s, então quem sai ou perde o papel ainda recebe a campanha por até 5 s (A7) |
| 6. "De pé" declarado como "no ar" | 8 | Os quatro serviços estão saudáveis, o commit no ar é o `00d51e0` (o último do ramo) e a ponta a ponta foi refeita por mim. Mas o botão da Arena e a seção de Ajustes que o `INTERNA.md` descreve não estão na principal, e a portaria no ar vem da pasta de trabalho, não de um commit (A5) |
| 7. Depender do que some quando a máquina reinicia | 7 | O app e o Keycloak montam código do disco externo. Se ele faltar no boot, o Docker não tenta de novo. O coletor da mana não volta (A4) |

## Achados

### A1. Média: `restaurar` na instância principal deixa a portaria servindo uma pasta apagada

- **Onde:** `scripts/interna.sh`, `cmd_restaurar`: a linha `dc stop keycloak iaorg`, e depois `find /dados -mindepth 1 -delete && tar -xzf -` no volume de dados.
- **O problema:** a portaria monta só a subpasta `interna/` do volume (`volume.subpath`) e fica de pé durante a volta, porque só o Keycloak e o app param. O passo do tar apaga a pasta `interna/` e cria outra no lugar. A portaria continua presa à pasta apagada, e o `dc up -d` do fim não a recria (a configuração dela não mudou). O comando termina com "No ar", porque `/healthz` passa pela portaria até o app. Na Arena:
  - a campanha some e entra a partida de demonstração;
  - os ajustes voltam ao padrão;
  - a mana some;
  - salvar os ajustes dá 500;
  - `scripts/interna.sh campanha` falha na própria conferência.

  Só volta reiniciando a portaria, e nenhum documento diz isso. O `ensaio-volta` não pega o defeito: restaura numa instância nova, em que a portaria nasce depois do tar.
- **Prova** (volume e contêineres descartáveis, com a mesma imagem, o mesmo usuário e o mesmo passo do `restaurar`):
  ```
  V=iaorg-interna-auditoria-subpath; C=$V-portaria
  docker volume create $V
  docker run --rm --network none --user 0 --entrypoint sh -v $V:/d iaorg-interna:latest -c 'mkdir -p /d/interna/arena && echo velho > /d/interna/arena-dona.json && chown -R 1000:1000 /d'
  docker run -d --name $C --network none --read-only --tmpfs /tmp --entrypoint sh --mount type=volume,src=$V,dst=/dados,volume-subpath=interna iaorg-interna:latest -c 'sleep 300'
  T=$(mktemp -d); mkdir -p $T/interna/arena; echo novo > $T/interna/arena-dona.json
  tar -czf - -C $T . | docker run --rm -i --network none --entrypoint sh -v $V:/dados iaorg-interna:latest -c 'find /dados -mindepth 1 -delete && tar -xzf - -C /dados'
  docker exec $C sh -c 'ls -la /dados; cat /dados/arena-dona.json; echo x > /dados/t'
  #  -> "total 0", "can't open '/dados/arena-dona.json'", "can't create /dados/t: nonexistent directory"
  docker restart $C; docker exec $C cat /dados/arena-dona.json   # -> novo
  ```
  E `docker compose … --dry-run up -d --no-build --remove-orphans` na principal responde `Container iaorg-interna-portaria Running`: ela não é recriada.
- **Conserto:**
  1. Em `cmd_restaurar`, trocar `dc stop keycloak iaorg` por `dc stop keycloak iaorg portaria`. O `dc up -d` do fim sobe a portaria com a pasta nova.
  2. No fim de `cmd_restaurar`, conferir o que a própria portaria vê: o sha256 dos arquivos de `/dados` (por `docker exec`) contra as linhas `./interna/` de `iaorg-data.sha256`, sem a mana.
  3. Em `cmd_ensaio_volta`, rodar um segundo `restaurar` sobre a instância de teste já de pé e repetir a conferência.
  4. Em "Se algo falhar" do `INTERNA.md`, uma linha: `docker restart iaorg-interna-portaria`.

### A2. Média: voltar a cópia mais velha, com 14 cópias guardadas, apaga a própria cópia

- **Onde:** `scripts/interna.sh`: `cmd_restaurar` chama `cmd_copia` antes de voltar, para guardar o estado atual, e `cmd_copia` termina com a rotação `ls -1d "$COPIAS_DIR"/20??-??-??-?????? | head -n -"$GUARDAR" | … rm -rf`.
- **O problema:** com 14 cópias guardadas, a cópia nova empurra a mais velha para fora. Se a pedida é a mais velha, que é o caso de quem quer voltar ao estado de duas semanas atrás, ela é apagada. Em seguida o `restaurar` para no `sed … "$origem/env"`, com a mensagem `sed: can't read …/env`. A instância fica como estava, mas a cópia pedida deixou de existir.
- **Prova:** a mesma linha da rotação, rodada sobre 14 pastas de mentira com a pedida como a mais velha:
  ```
  for d in $(seq -w 1 14); do mkdir -p c/2026-12-$d-000000; touch c/2026-12-$d-000000/env; done
  origem=c/2026-12-01-000000; mkdir c/2026-12-15-000000
  ls -1d c/20??-??-??-?????? | head -n -14 | while read -r v; do rm -rf -- "$v"; echo "removida: $v"; done
  sed -e s/x/y/ "$origem/env"   # -> removida: c/2026-12-01-000000 ; sed: can't read c/2026-12-01-000000/env
  ```
- **Conserto:** a rotação nunca apaga a cópia em uso. Por exemplo, `cmd_restaurar` exporta `PRESERVAR="$origem"` antes de chamar `cmd_copia`, e a rotação vira `ls -1d … | grep -vxF "${PRESERVAR:-}" | head -n -"$GUARDAR" | …`. Também serve não rodar a rotação na cópia de antes da volta.

### A3. Média: a pasta local da Arena, com os dados reais, sai da máquina toda hora sem cifra

- **Onde:** fora dos arquivos da interna. A rotina de cópia de segurança da máquina (`~/.local/bin/hd-backup`, de hora em hora) sobe a pasta dos repositórios inteira para a nuvem num remoto sem cifra (`~/.config/hd-sync/backup-sources.txt`). A lista de exclusões (`~/.config/hd-sync/backup-excludes.txt`) não tira `public/arena/local/`. Essa pasta é a origem da campanha interna (`scripts/interna.sh campanha`). Tem os nomes reais do time, inclusive de pessoas que não são o dono, as ações com hora, as fotos e a marca.
- **O problema:**
  - O `INTERNA.md` diz "Se a máquina tem cópia de segurança em nuvem, deixe de fora…", como hipótese, mas ela sobe hoje.
  - O pré-voto 2 marcou 8 no critério "Nada interno sai". Pela régua, com dado saindo, a nota fica abaixo de 7.
  - A pasta da instância, as cópias da interna e a pasta de apoio não sobem: conferido nas fontes da rotina. Os pacotes git da cópia limpa e da instância de prova sobem, mas só com o histórico do ramo, sem segredo e sem dado real: conferido commit a commit.
- **Prova:**
  ```
  journalctl --user -u hd-backup.service --since 2026-11-30 | grep 'iaorg/public/arena/local'
  #  -> GitHub/iaorg/public/arena/local/nossa-partida/acoes-elenco.json: Copied (replaced existing)
  #  -> GitHub/iaorg/public/arena/local/nossa-partida/roteiro-episodio-1.json: Copied (new)
  grep -c 'arena/local' ~/.config/hd-sync/backup-excludes.txt   # -> 0
  ```
- **Conserto:**
  1. O dono decide. Uma linha `GitHub/iaorg/public/arena/local/**` em `~/.config/hd-sync/backup-excludes.txt`.
  2. Se ele quiser essa pasta fora da máquina, um par cifrado em `~/.config/hd-sync/backup-crypt-pares.txt`.
  3. A rotina só copia e nunca apaga lá, então o que já subiu continua na nuvem. Apagar é decisão do dono.
  4. No `INTERNA.md`, trocar a hipótese pelo fato.

### A4. Leve: depois de reiniciar, a instância depende do disco externo montado a tempo, e o coletor da mana não volta

- **Onde:** `docker-compose.interna.yml`, os binds de `server/` e `public/` com `create_host_path: false`, mais o bind `keycloak/import` herdado do arquivo base. Os três vêm de `/hd/home/obra/iaorg-interna`, no disco externo. O coletor da mana roda por `setsid nohup` (`INTERNA.md`, seção 6).
- **O problema:**
  - O disco externo entra por automontagem com `nofail` e espera de 15 s.
  - Se ele faltar ou atrasar no boot, o Docker não sobe o app nem o Keycloak, e não tenta de novo. A portaria sobe e responde 502.
  - O `INTERNA.md` diz "Depois de reiniciar a máquina, a instância volta sozinha", sem a condição.
  - O coletor da mana (o processo de 11h25, filho do `systemd --user`) não tem unidade e morre no reinício. A barra fica velha e apagada. Isso está documentado.
- **Prova:**
  - A linha do disco externo no `/etc/fstab`: `nofail,x-systemd.automount,x-systemd.device-timeout=15s`.
  - `docker inspect iaorg-interna` mostra os binds em `/hd/home/obra/iaorg-interna/{server,public}`.
  - No registro do Docker (`journalctl -u docker.service | grep 'failed to start container'`), um contêiner de outro projeto com montagem quebrada falha uma vez em cada partida do serviço (01/12 14h04, 02/12 22h36 e 23h26) e continua parado. O Docker não repete a tentativa.
- **Conserto:**
  1. Uma unidade de usuário para o coletor (`Restart=always`).
  2. Um vigia de usuário (um timer de 5 min) que, com `/hd` montado e `/healthz` fora, roda `scripts/interna.sh subir`.
  3. No `INTERNA.md`: "volta sozinha se o disco externo estiver ligado no boot; senão, `scripts/interna.sh subir`".

### A5. Leve: o que está no ar não é só o commit, e o `INTERNA.md` descreve o que a principal ainda não tem

- **Onde:** `docs/arena/INTERNA.md`, linha 3 ("o código que roda é sempre um commit, nunca a pasta de trabalho") e seção 4, passo 2 (o botão **Arena** no palco); `scripts/interna.sh`, `sobreposicao()`.
- **O problema:**
  - A portaria (todo o `PORTARIA_CODIGO`) vem do `docker-compose.interna.yml` da pasta de trabalho, que não está no git. Hoje o código no ar bate com o arquivo: conferido por sha256, 20.673 caracteres.
  - Qualquer mudança nesse arquivo entra no próximo `subir` ou `atualizar` sem passar pelo Git, e o `estado` continua dizendo "Commit no ar: 00d51e0".
  - O botão da Arena e a seção da Arena em Ajustes não existem na principal. A equipe disse isso no pré-voto 2, mas o documento do dono não diz.
- **Prova:**
  ```
  git ls-files --error-unmatch docker-compose.interna.yml   # -> erro: não está no git
  git show HEAD:public/index.html | grep -c arenaBtn         # -> 0 (na pasta de trabalho: 1)
  git show HEAD:public/mundos-ui.js | grep -c htmlArena      # -> 0 (na pasta de trabalho: 2)
  ```
- **Conserto:**
  1. A direção grava os arquivos da interna e roda `scripts/interna.sh atualizar`.
  2. Até lá, `estado` imprime "portaria: arquivo da pasta de trabalho, fora do git" quando `sobreposicao()` não é o da cópia limpa.

### A6. Leve: `--pasta` relativa grava fotos com nomes reais dentro do repositório

- **Onde:** `scripts/foto-interna.mjs`, linhas 648 e 684: `path.resolve(op.pasta || FOTOS)`.
- **O problema:**
  - `--pasta` relativa resolve contra a pasta atual, e os comandos rodam da raiz do repositório.
  - `node scripts/foto-interna.mjs --roteiro=arena --pasta=fotos/r3` grava as fotos da campanha, com os nomes reais, em `fotos/r3/` dentro do repositório.
  - Nada no `.gitignore` cobre esse caminho: um `git add -A` leva as fotos para o repositório público, e a rotina de cópia (A3) as sobe.
  - O `--saida` é relativo à pasta de fotos de fora e não tem o defeito.
- **Prova:** `git check-ignore -v fotos/x.png` não devolve nada, e `node -e "console.log(require('path').resolve('fotos/r3'))"` na raiz dá um caminho dentro do repositório.
- **Conserto:** resolver `--pasta` contra `FOTOS`, como o `--saida`, e recusar qualquer saída dentro do repositório: sair com código 2 se `path.relative(raizDoRepo, destino)` não começar por `..`.

### A7. Leve: depois de sair ou perder o papel, a campanha ainda sai por até 5 s

- **Onde:** `docker-compose.interna.yml`, portaria, `quem()`: o mapa `lembrados`, com 5 s por cookie.
- **O problema:** o `/auth/logout`, a troca de empresa e a mudança de papel passam pela portaria sem limpar a lembrança. Por até 5 s, a campanha ainda sai para uma sessão que já não vale ou para quem já não pode ver. A equipe registrou a janela no pré-voto 2.
- **Prova:** leitura do código. Fora do teto de 500 entradas, `lembrados.clear()` só roda no PUT de `/interna/arena`. Não refiz com sessão, para não manusear a senha de teste à mão.
- **Conserto:** em `servidor`, apagar a lembrança do cookie quando o caminho for `/auth/logout`, e chamar `lembrados.clear()` em todo pedido que não seja GET ou HEAD sob `/api/`.

### A8. Leve: dois textos do `INTERNA.md` não batem com o que existe

- **Onde:** `docs/arena/INTERNA.md`.
- **O problema:**
  - "A portaria (um contêiner pequeno, sem disco gravável)": além do `/dados` gravável, de propósito, ela tem um volume anônimo gravável em `/app/data`, que vem do `VOLUME` da imagem do app (`docker inspect iaorg-interna-portaria`).
  - "A campanha, com os nomes reais, fica em dois lugares só": ela também está em cada cópia de segurança (`iaorg-data.tar.gz`, com permissão `600`, numa pasta `700`, fora da nuvem) e na instância de teste durante o ensaio.
- **Conserto:**
  1. Montar `tmpfs` em `/app/data` na portaria, ou dizer que o volume existe.
  2. Pôr as cópias na lista dos lugares onde a campanha fica.

## O que conferi e segurou

- **Portas:** `ss -Hltnp` mostra a interna só em `127.0.0.1:3900` (portaria) e `127.0.0.1:8981` (Keycloak). O app, o banco e a gerência do Keycloak (9000) não são publicados. `/dev/tcp/<IP da rede local>/3900` e `/8981` e o gateway do Docker recusam. `route_localnet` está 0 em todas as interfaces e o Docker é o 29.10.1. Os outros serviços em `0.0.0.0` são de outros projetos.
- **Segredos:** um varredor lê os dez segredos da instância (os cinco do `.env`, o token da estação de teste e as quatro senhas de teste; os das cópias são os mesmos) e só imprime contagens. Deu zero ocorrências em:
  - `docker logs` dos quatro contêineres;
  - os arquivos do repositório (rastreados e novos);
  - `git log --all -p`, do repositório e da cópia limpa;
  - a pasta de apoio inteira;
  - as 176 transcrições deste projeto.

  Os `iaorg_…` e `Bearer …` que aparecem na pasta de apoio são marcadores de testes de outras equipes. `/api/me` não devolve token. A imagem do app não leva `.env` (`.dockerignore`) e a do Keycloak só leva o tema.
- **Papéis:** `node scripts/foto-interna.mjs --papeis` dá 42 de 42 na principal, com os ajustes devolvidos ao que eram. Os meus ataques sem sessão, todos barrados:
  - pedido de troca para WebSocket na campanha: 401;
  - `/ARENA/LOCAL/…`: 404, porque o app não tem a pasta;
  - cookie forjado: 401;
  - pré-voo `OPTIONS`: 401;
  - `PUT` com `text/plain`: 401;
  - o app direto pelo IP do contêiner, sem a portaria: 404, porque a campanha não existe no app;
  - administração do Keycloak sem token: 401;
  - vitrine pública desligada: 404;
  - pedido em forma absoluta: 400.

  O `next` duplicado não abre redirecionamento: o app recusa o `next` que chega como lista.
- **Ponta a ponta, pela fila:** `node scripts/foto-interna.mjs --pagina=/arena --pouca-memoria` entra pelo formulário do Keycloak no navegador. Chega em `/arena`, com o quadro em `?fonte=nossa`, a campanha carregada e a faixa "a campanha da empresa". Console sem erros nem avisos, nenhuma chamada para fora da máquina. A foto confere: os nomes, o objetivo, a mana e os links de volta; nenhum texto de pedido.

  Sem navegador: o ouvinte do tempo real (`--ouvir`) com o simulador. Saíram 10 eventos, todos 204, e 11 chegaram ao escritório, o commit entre eles (`fix`, `p`). O simulador não achou nenhuma das suas marcas secretas no que saiu.

  A onda na tela (o mundo das Três Rotas) não foi fotografada de novo, para deixar a fila para o Episódio 1.
- **Cópia:** a de 11h30 está inteira:
  - `gzip -t` passa nos dois arquivos;
  - o tar tem 27 arquivos e a lista sha256 tem 27 linhas;
  - a pasta `interna/` vai junto e a mana fica fora;
  - o dump tem 6 usuários;
  - o commit é o `00d51e0`;
  - a cópia tem permissão `600` numa pasta `700`.

  Nenhum arquivo do volume de dados é de outro dono que não o usuário do app.
- **No ar:**
  - `scripts/interna.sh estado`: os quatro serviços `healthy`, nenhuma falha seguida, nenhum reinício, "Exposição: só 127.0.0.1".
  - O rótulo do commit é igual a `git rev-parse HEAD` do ramo.
  - A cópia limpa não tem mudança, só os três arquivos de segredo ignorados.
  - O código da portaria no ar é igual ao do arquivo.

## Sobre os pré-votos

- **Rodada 1:** superada pela rodada 2. Nada a acrescentar.
- **Rodada 2:**
  - Confirmados por mim: os 42 de 42 dos papéis, o commit no ar, os quatro serviços saudáveis, "só 127.0.0.1" e "nenhum segredo".
  - Altas demais:
    - critério 7 (cópia e volta, 9,5): a volta na principal falha (A1) e pode apagar a cópia pedida (A2);
    - critério 6 (um comando para cada coisa, 9,5): `restaurar` falha num caso comum, a principal com a portaria de pé (régua: 7);
    - critério 5 (nada interno sai, 8): o dado sai (A3), mesmo que pela rotina da máquina e não pela instância.
  - O resto bate com o que vi.

## As três correções que mais sobem a nota

1. **A1 e A2 em `scripts/interna.sh`**, com o segundo `restaurar` no `ensaio-volta` como prova (frentes 4 e 6). São três linhas e uma conferência.
2. **A3:** a exclusão de `public/arena/local/` na rotina de cópia, decisão do dono, e o `INTERNA.md` dizendo o fato (frente 3).
3. **A5:** gravar os arquivos da interna e rodar `scripts/interna.sh atualizar`, para o botão e a seção da Arena irem ao ar e a portaria passar a vir de um commit (frente 6).
