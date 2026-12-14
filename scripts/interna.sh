#!/usr/bin/env bash
# Versão interna do IAORG nesta máquina: com login, presa em 127.0.0.1, publicada por Git.
#
#   scripts/interna.sh subir          clona o ramo (1ª vez), gera o .env e sobe (constrói a imagem só se faltar)
#   scripts/interna.sh parar          para os contêineres (dados ficam nos volumes) e deixa a marca de parada de propósito
#   scripts/interna.sh estado         contêineres, saúde, commit no ar, portas, última cópia, marca e rotinas
#   scripts/interna.sh atualizar      anda a cópia limpa até o último commit do ramo, recria o app e reinicia o coletor
#   scripts/interna.sh registros [serviço] [-f]   últimas linhas dos registros
#   scripts/interna.sh copia          guarda banco, dados, .env e a impressão digital em /hd/backup/iaorg-interna/
#   scripts/interna.sh restaurar PASTA  volta uma cópia nesta instância (antes, guarda o estado atual)
#   scripts/interna.sh ensaio-volta [PASTA] [--manter]  restaura a cópia numa instância de teste e confere
#   scripts/interna.sh usuario-teste [e-mail]  cria (ou renova) um usuário de teste só local no Keycloak
#   scripts/interna.sh campanha [--empresa=id|nome]  põe a nossa partida (a pasta local, fora do git) no volume da
#                                     interna, como campanha da empresa; só a portaria a entrega, com sessão
#   scripts/interna.sh campanha --tirar  tira a campanha do volume
#   scripts/interna.sh mana [--seguir[=segundos]]  lê a fração do orçamento (claude-orcamento --linha) e guarda só ela
#   scripts/interna.sh vigia          uma rodada do vigia: se o app, o login ou um dos quatro contêineres cai, sobe de novo
#                                     (ou reinicia só o que travou); nada faz com a marca, sem o disco, a trava ou os volumes
#   scripts/interna.sh rotinas instalar|tirar|estado  as rotinas de usuário (systemd): o vigia a cada 5 min e o coletor
#                                     da mana, que reinicia sozinho; instalar encerra o coletor ligado à mão (pelo PID)
#   scripts/interna.sh remover --sim  apaga uma instância de TESTE (contêineres, volumes, pasta, marca e rotinas)
#
# A imagem guarda o Node e as dependências; o código (server/ e public/) vem de uma cópia limpa do ramo,
# montado só para leitura, nunca da pasta de trabalho: o que está em obra não vai para o ar sem passar pelo Git.
# Na frente do app fica a portaria (docker-compose.interna.yml): a campanha interna, a moldura /arena e os ajustes.
# Variáveis opcionais: IAORG_INTERNA_PASTA, IAORG_INTERNA_PROJETO, IAORG_INTERNA_PORTA, IAORG_INTERNA_PORTA_KC,
# IAORG_INTERNA_COPIAS_DIR, IAORG_ORIGEM, IAORG_RAMO, IAORG_COPIAS (quantas cópias guardar), IAORG_INTERNA_ESPACO_GB,
# IAORG_CAMPANHA_ORIGEM (a pasta local da Arena), IAORG_MANA_LEITOR (o comando que dá a linha do orçamento).
# Só para ensaiar as rotinas sem instalar nada: IAORG_ROTINAS_DIR (pasta das unidades) e IAORG_ROTINAS_SYSTEMCTL.
set -euo pipefail

AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SCRIPT="$AQUI/scripts/interna.sh"
PRINCIPAL="iaorg-interna"
PROJETO="${IAORG_INTERNA_PROJETO:-$PRINCIPAL}"
PASTA="${IAORG_INTERNA_PASTA:-/hd/home/obra/$PROJETO}"
# Origem do clone: a pasta de onde o script foi chamado, a não ser que seja a própria cópia limpa.
if [ "$AQUI" = "$PASTA" ]; then ORIGEM="${IAORG_ORIGEM:-$(git -C "$PASTA" remote get-url origin)}"; else ORIGEM="${IAORG_ORIGEM:-$AQUI}"; fi
RAMO="${IAORG_RAMO:-feat/mundos-e-estacao-ao-vivo}"
COPIAS_DIR="${IAORG_INTERNA_COPIAS_DIR:-/hd/backup/iaorg-interna}"
GUARDAR="${IAORG_COPIAS:-14}"
# "head -n -0" listaria todas as cópias para apagar: só um número de 1 para cima.
[[ "$GUARDAR" =~ ^[1-9][0-9]{0,3}$ ]] || { printf 'ERRO: IAORG_COPIAS precisa ser um número de 1 a 9999 (veio "%s")\n' "$GUARDAR" >&2; exit 1; }
# Direção, 02/12/2026: com menos de 10 GB livres no disco onde o Docker guarda as imagens, não se constrói imagem.
ESPACO_GB="${IAORG_INTERNA_ESPACO_GB:-10}"
# Os usuários de teste moram na pasta da instância (git-ignorado lá também): a pasta de trabalho sobe inteira, em
# texto puro, para o backup em nuvem desta máquina; a pasta da instância não.
USUARIOS="$PASTA/keycloak/dev-test-users.md"

diga() { printf '%s\n' "$*"; }
erro() { printf 'ERRO: %s\n' "$*" >&2; exit 1; }

# A marca de parada de propósito e a trava, por instância e fora do repositório (~/.local/state/iaorg-interna/<projeto>/):
#  - parada-de-proposito: o "parar" grava (antes de esperar a trava e de novo depois de pegá-la); o "subir" e o
#    "atualizar" tiram. Com ela, o vigia não sobe a instância. O "restaurar" grava a dele antes de mexer na instância
#    (se a volta parar no meio, o vigia não sobe dados pela metade) e, no fim, quando a volta deu certo, tira só a dele:
#    a de um "parar" pedido durante a volta fica;
#  - trava: o flock das operações que mexem na instância (subir, parar, atualizar, copia, restaurar, ensaio-volta,
#    campanha, remover). Uma espera a outra, e o vigia não age enquanto uma delas roda: subir no meio de uma volta
#    estragaria os dados. trava.quem diz qual operação pegou a trava por último;
#  - vigia.ultima e vigia.log: a última rodada do vigia e as rodadas em que ele agiu ou falhou (as 200 últimas).
ESTADO_DIR="${XDG_STATE_HOME:-$HOME/.local/state}/iaorg-interna/$PROJETO"
MARCA="$ESTADO_DIR/parada-de-proposito"
TRAVA="$ESTADO_DIR/trava"
marcar_parada() { mkdir -p "$ESTADO_DIR"; printf '%s\n' "${1:-parada de propósito em $(date '+%d/%m/%Y %H:%M') (scripts/interna.sh parar)}" > "$MARCA"; }
tirar_marca() { [ ! -e "$MARCA" ] || { rm -f -- "$MARCA"; diga "Marca de parada de propósito tirada: o vigia volta a cuidar desta instância."; }; }
# A marca que o "restaurar" grava começa sempre assim; no fim, ele tira só a marca que começa assim.
MARCA_DO_RESTAURAR="restaurar em curso"
tirar_marca_do_restaurar() {
  [ -e "$MARCA" ] || return 0
  local linha; linha="$(head -n 1 "$MARCA" 2>/dev/null || true)"
  case "$linha" in
    "$MARCA_DO_RESTAURAR"*) tirar_marca ;;
    *) diga "Marca de parada de propósito mantida (${linha:-?}): um parar chegou durante a volta, e ele vale." ;;
  esac
}
quem_trava() { head -n 1 "$TRAVA.quem" 2>/dev/null || echo '?'; }
TRAVADA=0
# Pega a trava (descritor 9), que só se solta quando o processo termina. Ocupada: espera, dizendo quem está com ela.
travar() {
  [ "$TRAVADA" = 0 ] || return 0
  command -v flock >/dev/null || erro "flock não encontrado (pacote util-linux)"
  mkdir -p "$ESTADO_DIR"
  exec 9>>"$TRAVA"
  if ! flock -n 9; then
    diga "Esperando outra operação desta instância terminar ($(quem_trava))…"
    flock 9
  fi
  TRAVADA=1
  printf '%s · PID %s · desde %s\n' "$1" "$$" "$(date '+%d/%m %H:%M:%S')" > "$TRAVA.quem"
}

# Variáveis do shell passam por cima do .env na hora de montar o Compose: um PORT exportado por engano mudaria a
# porta publicada. Quem manda é o .env da instância.
unset PORT KEYCLOAK_PORT APP_URL KEYCLOAK_PUBLIC_URL APP_SECRET KEYCLOAK_CLIENT_SECRET KEYCLOAK_ADMIN_CLIENT_SECRET \
  KC_ADMIN_PASSWORD POSTGRES_PASSWORD DEFAULT_CLAUDE_MODEL COMPANY_TZ COMPOSE_FILE COMPOSE_PROJECT_NAME 2>/dev/null || true

# O ~/.docker/config.json desta máquina pede o ajudante de credenciais do Docker Desktop, que não está
# instalado: qualquer "pull" falha. As imagens usadas são públicas, então o script usa uma configuração
# própria, vazia, sem mexer na do usuário. Os plugins (compose, buildx) vêm do sistema.
if [ -z "${DOCKER_CONFIG:-}" ] && [ -f "$HOME/.docker/config.json" ]; then
  AJUDANTE="$(jq -r '.credsStore // empty' "$HOME/.docker/config.json" 2>/dev/null || true)"
  if [ -n "$AJUDANTE" ] && ! command -v "docker-credential-$AJUDANTE" >/dev/null; then
    export DOCKER_CONFIG="${XDG_CONFIG_HOME:-$HOME/.config}/iaorg-interna/docker"
    [ -f "$DOCKER_CONFIG/config.json" ] || { mkdir -p "$DOCKER_CONFIG"; echo '{"auths":{}}' > "$DOCKER_CONFIG/config.json"; }
  fi
fi

# Lê uma variável do .env sem passar pelo shell (o valor nunca aparece na tela).
do_env() { sed -n "s/^$1=//p" "${2:-$PASTA/.env}" | tail -n 1; }

# Endereços da instância: os do .env dela; antes de existir o .env, os das portas pedidas.
PORTA_PEDIDA="${IAORG_INTERNA_PORTA:-3900}"
PORTA_KC_PEDIDA="${IAORG_INTERNA_PORTA_KC:-8981}"
enderecos() {
  APP="http://127.0.0.1:$PORTA_PEDIDA"; KC="http://127.0.0.1:$PORTA_KC_PEDIDA"
  if [ -f "$PASTA/.env" ]; then
    APP="$(do_env APP_URL)"; KC="$(do_env KEYCLOAK_PUBLIC_URL)"
    [ -n "$APP" ] && [ -n "$KC" ] || erro "$PASTA/.env sem APP_URL ou KEYCLOAK_PUBLIC_URL"
  fi
  PORTA="${APP##*:}"; PORTA_KC="${KC##*:}"
}
enderecos

# Enquanto o docker-compose.interna.yml não estiver commitado, vale o da pasta de trabalho.
sobreposicao() {
  if [ -f "$PASTA/docker-compose.interna.yml" ]; then echo "$PASTA/docker-compose.interna.yml"
  elif [ -f "$AQUI/docker-compose.interna.yml" ]; then echo "$AQUI/docker-compose.interna.yml"
  else erro "docker-compose.interna.yml não encontrado nem em $PASTA nem em $AQUI"; fi
}
commit_da_copia() { git -C "$PASTA" rev-parse HEAD 2>/dev/null || echo desconhecido; }
dc() {
  IAORG_INTERNA_PASTA="$PASTA" IAORG_INTERNA_PROJETO="$PROJETO" IAORG_INTERNA_COMMIT="$(commit_da_copia)" \
    docker compose -p "$PROJETO" --project-directory "$PASTA" -f "$PASTA/docker-compose.yml" -f "$(sobreposicao)" "$@"
}

# Segredo aleatório em hexadecimal: sem caracteres que quebrem o .env ou a URL do banco.
segredo() { openssl rand -hex "${1:-32}"; }

disco_do_docker() { docker info --format '{{.DockerRootDir}}' 2>/dev/null || echo /var/lib/docker; }
livre_gb() { df -Pk "$(disco_do_docker)" | awk 'NR==2 {printf "%d", $4 / 1048576}'; }

# Só quem vai construir imagem passa por aqui.
conferir_espaco_para_imagem() {
  local livre; livre="$(livre_gb)"
  diga "Espaço livre no disco do Docker ($(disco_do_docker)): $livre GB (mínimo para construir imagem: $ESPACO_GB GB)"
  [ "$livre" -ge "$ESPACO_GB" ] || erro "menos de $ESPACO_GB GB livres no disco do Docker: não construo imagem. Nada foi apagado nem mudado; libere espaço e rode de novo."
}
# Instância nova (volumes do banco e dos dados) sem imagem nova: pede pouco, mas não deixa encher o disco.
conferir_espaco_para_volumes() {
  local livre; livre="$(livre_gb)"
  [ "$livre" -ge 2 ] || erro "menos de 2 GB livres no disco do Docker ($(disco_do_docker)): não crio instância nova."
}

clonar() {
  if [ -d "$PASTA/.git" ]; then return; fi
  [ -e "$PASTA" ] && [ -n "$(ls -A "$PASTA" 2>/dev/null)" ] && erro "$PASTA existe e não é um clone do git: confira antes de continuar"
  diga "Clonando $RAMO de $ORIGEM em $PASTA"
  git clone --quiet --branch "$RAMO" --single-branch "$ORIGEM" "$PASTA"
}

# O .env nasce uma vez, com segredos gerados e permissão 600. APP_SECRET nunca pode mudar depois:
# ele cifra as chaves das empresas e assina as sessões.
gerar_env() {
  local env="$PASTA/.env"
  if [ -f "$env" ]; then chmod 600 "$env"; return; fi
  diga "Gerando $env (segredos novos, permissão 600)"
  ( umask 077
    cat > "$env" <<EOF
# Versão interna do IAORG (gerado por scripts/interna.sh em $(date -Iseconds)).
# NÃO troque APP_SECRET: ele cifra as chaves das empresas. Cópia de segurança: scripts/interna.sh copia.
# PORT e KEYCLOAK_PORT são as portas no host (fora do contêiner); o app escuta sempre na 3000 lá dentro.
APP_URL=http://127.0.0.1:$PORTA_PEDIDA
KEYCLOAK_PUBLIC_URL=http://127.0.0.1:$PORTA_KC_PEDIDA
PORT=$PORTA_PEDIDA
KEYCLOAK_PORT=$PORTA_KC_PEDIDA
APP_SECRET=$(segredo 32)
KEYCLOAK_CLIENT_SECRET=$(segredo 24)
KEYCLOAK_ADMIN_CLIENT_SECRET=$(segredo 24)
KC_ADMIN_PASSWORD=$(segredo 16)
POSTGRES_PASSWORD=$(segredo 24)
DEFAULT_CLAUDE_MODEL=claude-haiku-5-5
COMPANY_TZ=America/Sao_Paulo
EOF
  )
  enderecos
}

# Porta do host livre, ou já de um contêiner deste projeto.
conferir_portas() {
  local p dono
  for p in "$PORTA" "$PORTA_KC"; do
    ss -Hltn "sport = :$p" 2>/dev/null | grep -q . || continue
    dono="$(docker ps --filter "publish=$p" --format '{{.Label "com.docker.compose.project"}}' | head -n 1)"
    [ "$dono" = "$PROJETO" ] || erro "a porta $p já está em uso por outro programa ou projeto (${dono:-fora do Docker}): escolha outra"
  done
}

esperar() {
  local i
  printf 'Esperando o Keycloak e o app ficarem prontos'
  for i in $(seq 1 90); do
    if curl -fsS "$KC/realms/iaorg/.well-known/openid-configuration" >/dev/null 2>&1 && curl -fsS "$APP/healthz" >/dev/null 2>&1; then
      diga " pronto."; return 0
    fi
    printf '.'; sleep 2
  done
  diga ""; erro "não ficou pronto em 3 min. Veja: scripts/interna.sh registros"
}

# Apaga só a imagem antiga do PRÓPRIO projeto, que ficou sem nome depois de reconstruir.
limpar_imagem_antiga() {
  local antiga="$1" nome="$2" atual
  [ -n "$antiga" ] || return 0
  atual="$(docker image inspect -f '{{.Id}}' "$nome" 2>/dev/null || true)"
  if [ "$antiga" != "$atual" ]; then docker image rm "$antiga" >/dev/null 2>&1 && diga "Imagem antiga de $nome removida." || true; fi
}

# A imagem do app guarda o Node e as dependências; a do Keycloak, o tema. Só mudam com estes arquivos.
RECEITA=(Dockerfile .dockerignore package.json package-lock.json keycloak/Dockerfile keycloak/themes)
receita_mudou() { ! git -C "$PASTA" diff --quiet "$1" "$2" -- "${RECEITA[@]}"; }
imagens_existem() { docker image inspect iaorg-interna:latest iaorg-interna-keycloak:26.4.7 >/dev/null 2>&1; }

construir() {
  local app_antiga kc_antiga
  conferir_espaco_para_imagem
  app_antiga="$(docker image inspect -f '{{.Id}}' iaorg-interna:latest 2>/dev/null || true)"
  kc_antiga="$(docker image inspect -f '{{.Id}}' iaorg-interna-keycloak:26.4.7 2>/dev/null || true)"
  diga "Construindo as imagens a partir de $PASTA ($(git -C "$PASTA" log -1 --format='%h'))"
  dc build iaorg keycloak
  limpar_imagem_antiga "$app_antiga" iaorg-interna:latest
  limpar_imagem_antiga "$kc_antiga" iaorg-interna-keycloak:26.4.7
}

no_ar() {
  diga ""
  diga "No ar (só nesta máquina):"
  diga "  IAORG     $APP"
  diga "  Keycloak  $KC  (console: $KC/admin, usuário admin, senha KC_ADMIN_PASSWORD em $PASTA/.env)"
  diga "  Commit    $(git -C "$PASTA" log -1 --format='%h %s')"
}

# A pasta interna/ do volume de dados (a campanha, os ajustes da Arena e a mana), do usuário do app (1000), que a
# portaria monta sozinha (subpath). O Docker não sobe um contêiner com subpath que não existe: criada antes da portaria.
preparar_interna() {
  docker run --rm --network none --user 0 --entrypoint sh -v "${PROJETO}_iaorg-data:/dados" iaorg-interna:latest -c \
    'mkdir -p /dados/interna/arena && chown 1000:1000 /dados/interna /dados/interna/arena && chmod 750 /dados/interna /dados/interna/arena'
}
# Uma portaria criada antes do tmpfs em /app/data (03/12/2026) tem ali um volume anônimo, e o Compose o herdaria ao
# recriá-la: o tmpfs ficaria de fora, sem aviso (medido). Ela não guarda nada (os dados estão no volume com nome, em
# /dados): o contêiner sai e nasce de novo no "up" seguinte, e o volume anônimo dele também sai.
portaria_sem_volume_anonimo() {
  local anon
  anon="$(docker inspect -f '{{range .Mounts}}{{if and (eq .Destination "/app/data") (eq .Type "volume")}}{{.Name}}{{end}}{{end}}' "$PROJETO-portaria" 2>/dev/null || true)"
  [[ "$anon" =~ ^[0-9a-f]{64}$ ]] || return 0
  docker rm -f "$PROJETO-portaria" >/dev/null
  docker volume rm "$anon" >/dev/null 2>&1 || true
  diga "Portaria de antes do tmpfs em /app/data removida (e o volume anônimo dela): nasce de novo agora."
}
# Sobe tudo: primeiro o app (que cria o volume de dados na primeira vez), depois a pasta interna/, depois a portaria.
subir_tudo() {
  dc up -d --no-build --remove-orphans postgres keycloak iaorg
  preparar_interna
  portaria_sem_volume_anonimo
  dc up -d --no-build --remove-orphans
}

cmd_subir() {
  command -v docker >/dev/null || erro "docker não encontrado"
  clonar
  [ -f "$PASTA/.env" ] || conferir_espaco_para_volumes
  gerar_env
  [ "$(sobreposicao)" = "$PASTA/docker-compose.interna.yml" ] || diga "Aviso: usando $(sobreposicao) (ainda não está no git do ramo)."
  imagens_existem || construir
  conferir_portas
  subir_tudo
  esperar
  no_ar
}

# A marca vem antes da trava (no despacho, no fim do arquivo): um vigia que comece enquanto o "parar" espera já a vê. E
# vem de novo logo depois de pegar a trava: quem a pegou antes (um subir ou um atualizar que esperavam junto, ou o fim
# de um restaurar) pode ter tirado a marca, e o "parar" não para sem ela. O flock não é fila: quem pega primeiro não é
# quem pediu primeiro.
cmd_parar() {
  dc stop
  diga "Parado de propósito: o vigia não sobe a instância até o próximo subir, atualizar ou restaurar. Os dados continuam nos volumes. Para voltar: scripts/interna.sh subir"
}

conteineres() { dc ps -a -q 2>/dev/null; }

# O código da portaria no ar (a variável do contêiner) e o que o arquivo dá hoje (montado pelo Compose, que também lê os
# segredos do .env: a saída vai só para o jq, que tira o código, e daí só o sha256 sai). O "config" do Compose escreve
# cada $ como $$ (para a saída ser um arquivo válido); o contêiner recebe um $ só.
codigo_da_portaria_no_ar() {
  docker inspect "$PROJETO-portaria" | jq -r '.[0].Config.Env[] | select(startswith("PORTARIA_CODIGO=")) | ltrimstr("PORTARIA_CODIGO=")' | sha256sum | cut -c1-64
}
codigo_da_portaria_no_arquivo() {
  dc config --format json 2>/dev/null | jq -r '(.services.portaria.environment.PORTARIA_CODIGO // empty) | gsub("\\$\\$"; "$")' | sha256sum | cut -c1-64
}

# A pasta local da Arena (a campanha, com os nomes reais) dentro de uma origem da rotina de cópia em nuvem desta máquina,
# sem uma exclusão que a tire de verdade (docs/arena/INTERNA.md, "O que fica só nesta máquina"). Acha a origem por inode
# (a pasta dos repositórios é montada em dois lugares) e confere a lista de exclusões com o próprio rclone, como a rotina
# a usa (rclone copy <origem> … --exclude-from <lista>): dois arquivos-isca no mesmo caminho relativo à origem, um direto
# na pasta e outro numa subpasta, numa pasta temporária. Se o rclone lista algum, a pasta subiria. Uma linha que só
# parece tirar a pasta (presa à raiz, sem o /**, ou só um nível) não engana. Devolve 0 (subiria), 1 (não sobe, ou
# a pasta não está em nenhuma origem) ou 2 (não deu para conferir: sem o rclone, ou ele falhou).
COPIA_ORIGENS="$HOME/.config/hd-sync/backup-sources.txt"
COPIA_EXCLUSOES="$HOME/.config/hd-sync/backup-excludes.txt"
pasta_local_vai_para_a_nuvem() {
  local local_arena="${IAORG_CAMPANHA_ORIGEM:-$AQUI/public/arena/local}" origem o d rels=() rel
  local_arena="${local_arena%/}"
  [ -f "$COPIA_ORIGENS" ] && [ -d "$local_arena" ] || return 1
  while IFS=$'\t' read -r origem _; do
    case "$origem" in ''|'#'*) continue ;; esac
    o="${origem/#\~/$HOME}"
    [ -d "$o" ] || continue
    d="$local_arena"
    while [ -n "$d" ] && [ "$d" != / ] && [ "$d" != . ]; do
      if [ "$d" -ef "$o" ]; then
        if [ "$d" = "$local_arena" ]; then rels+=(""); else rels+=("${local_arena#"$d"/}"); fi
        break
      fi
      d="$(dirname "$d")"
    done
  done < "$COPIA_ORIGENS"
  [ ${#rels[@]} -gt 0 ] || return 1
  command -v rclone >/dev/null 2>&1 || return 2
  local isca listados r=1
  isca="$(mktemp -d)" || return 2
  for rel in "${rels[@]}"; do
    rm -rf -- "$isca/raiz"
    if ! mkdir -p "$isca/raiz/${rel:+$rel/}sub" || ! : > "$isca/raiz/${rel:+$rel/}isca.json" || ! : > "$isca/raiz/${rel:+$rel/}sub/isca.json"; then r=2; break; fi
    if ! listados="$(timeout 30 rclone lsf -R --files-only --exclude-from "$COPIA_EXCLUSOES" "$isca/raiz" 2>/dev/null)"; then r=2; break; fi
    if [ -n "$listados" ]; then r=0; break; fi
  done
  rm -rf -- "$isca"
  return "$r"
}

cmd_estado() {
  [ -d "$PASTA/.git" ] || { diga "Ainda não subiu: rode scripts/interna.sh subir"; return; }
  diga "Instância:      $PROJETO ($PASTA)"
  dc ps -a --format 'table {{.Service}}\t{{.Status}}\t{{.Ports}}'
  diga ""
  local app_id no_ar_commit copia_commit
  app_id="$(dc ps -a -q iaorg 2>/dev/null || true)"
  no_ar_commit="$( [ -n "$app_id" ] && docker inspect -f '{{index .Config.Labels "iaorg.interna.commit"}}' "$app_id" 2>/dev/null || true)"
  copia_commit="$(commit_da_copia)"
  if [ -z "$no_ar_commit" ] || [ "$no_ar_commit" = "<no value>" ]; then
    diga "Commit no ar:   desconhecido (contêiner de antes do rótulo: rode scripts/interna.sh atualizar)"
  else
    diga "Commit no ar:   $(git -C "$PASTA" log -1 --format='%h %s (%cr)' "$no_ar_commit" 2>/dev/null || echo "$no_ar_commit")"
    [ "$no_ar_commit" = "$copia_commit" ] || diga "ATENÇÃO: a cópia limpa está em $(git -C "$PASTA" log -1 --format=%h) e o app roda outro commit: rode scripts/interna.sh atualizar"
  fi
  # A portaria vem do docker-compose.interna.yml: o da cópia limpa (um commit) ou, enquanto ele não está no git, o da
  # pasta de trabalho. E o código dela no ar tem de ser o do arquivo.
  if [ "$(sobreposicao)" = "$PASTA/docker-compose.interna.yml" ]; then
    diga "Portaria:       do docker-compose.interna.yml da cópia limpa ($(git -C "$PASTA" log -1 --format=%h))"
  else
    diga "Portaria:       do docker-compose.interna.yml da pasta de trabalho, FORA DO GIT: uma mudança nele vai ao ar no próximo subir sem passar pelo Git"
  fi
  if docker inspect "$PROJETO-portaria" >/dev/null 2>&1; then
    local p_ar p_arq
    p_ar="$(codigo_da_portaria_no_ar)"; p_arq="$(codigo_da_portaria_no_arquivo)"
    if [ "$p_ar" = "$p_arq" ]; then diga "                o código no ar é o do arquivo (sha256 ${p_ar:0:12}…)"
    else diga "ATENÇÃO: o código da portaria no ar não é o do arquivo: rode scripts/interna.sh subir"; fi
  fi
  if git -C "$PASTA" fetch --quiet origin "$RAMO" 2>/dev/null; then
    local atras; atras="$(git -C "$PASTA" rev-list --count HEAD..FETCH_HEAD)"
    [ "$atras" = 0 ] && diga "Ramo $RAMO: em dia." || diga "Ramo $RAMO: $atras commit(s) novo(s). Publique com scripts/interna.sh atualizar"
  fi
  curl -fsS "$APP/healthz" >/dev/null 2>&1 && diga "App:            ok ($APP)" || diga "App:            fora do ar ($APP)"
  curl -fsS "$KC/realms/iaorg/.well-known/openid-configuration" >/dev/null 2>&1 && diga "Keycloak:       ok ($KC)" || diga "Keycloak:       fora do ar ($KC)"
  # Saúde pela checagem do próprio Docker: desde quando o contêiner está de pé e quantas checagens seguidas falharam.
  local ids; ids="$(conteineres)"
  if [ -n "$ids" ]; then
    diga "Saúde (checagem do Docker):"
    # shellcheck disable=SC2086
    docker inspect -f '{{index .Config.Labels "com.docker.compose.service"}}|{{if .State.Health}}{{.State.Health.Status}}|{{.State.Health.FailingStreak}}{{else}}sem checagem|-{{end}}|{{.State.StartedAt}}|{{.RestartCount}}' $ids |
      while IFS='|' read -r srv saude falhas desde reinicios; do
        printf '  %-9s %-10s falhas seguidas: %-3s de pé desde %s  reinícios: %s\n' "$srv" "$saude" "$falhas" "$(date -d "$desde" '+%d/%m %H:%M:%S' 2>/dev/null || echo "$desde")" "$reinicios"
      done
  fi
  # Prova de que nada escuta fora de 127.0.0.1: o que o Docker publica e o que o sistema tem em escuta nas portas.
  local publicadas fora
  # shellcheck disable=SC2086
  publicadas="$( [ -n "$ids" ] && docker inspect -f '{{range $p, $l := .NetworkSettings.Ports}}{{range $l}}{{.HostIp}}:{{.HostPort}} {{end}}{{end}}' $ids | tr ' ' '\n' | sed '/^$/d' | sort -u || true)"
  fora="$( { printf '%s\n' "$publicadas" | grep -vE '^127\.0\.0\.1:' || true; ss -Hltn 2>/dev/null | awk '{print $4}' | grep -E ":($PORTA|$PORTA_KC)\$" | grep -vE '^127\.0\.0\.1:' || true; } | sed '/^$/d' | sort -u)"
  diga "Publicado:      $(printf '%s ' $publicadas)"
  [ -z "$fora" ] && diga "Exposição:      só 127.0.0.1 ($PORTA e $PORTA_KC)" || diga "ATENÇÃO: escutando fora de 127.0.0.1: $(printf '%s ' $fora)"
  local ultima; ultima="$(ls -1d "$COPIAS_DIR"/20??-??-??-??????/ 2>/dev/null | tail -n 1 || true)"
  diga "Última cópia:   ${ultima:-nenhuma (rode scripts/interna.sh copia)}"
  # A campanha interna e a mana, lidas pela portaria (só contagens, o código da empresa dona e a fração).
  local interna
  interna="$(docker exec "$PROJETO-portaria" sh -c 'echo "$(find /dados/arena -type f 2>/dev/null | wc -l)|$(cat /dados/arena-dona.json 2>/dev/null | tr -d "\n")|$(cat /dados/mana.json 2>/dev/null | tr -d "\n")"' 2>/dev/null || true)"
  if [ -z "$interna" ]; then
    diga "Campanha:       ? (a portaria não está de pé)"
  else
    local n dona_j mana_j empresa
    IFS='|' read -r n dona_j mana_j <<< "$interna"
    empresa="$(printf '%s' "$dona_j" | jq -r '.empresa // empty' 2>/dev/null || true)"
    if [ -n "$empresa" ] && [ "${n:-0}" -gt 0 ]; then diga "Campanha:       $n arquivo(s) no volume, da empresa ${empresa:0:8}… (só com sessão, pela portaria)"
    else diga "Campanha:       nenhuma (scripts/interna.sh campanha)"; fi
    if [ -n "$mana_j" ]; then diga "Mana:           $(jq -r '"\(.fracao * 100 | round)% do orçamento, lida às \(.em / 1000 | strflocaltime("%d/%m %H:%M"))"' <<< "$mana_j" 2>/dev/null || echo '? (leitura estragada)')"
    else diga "Mana:           sem leitura (scripts/interna.sh mana)"; fi
  fi
  local nuvem=0
  pasta_local_vai_para_a_nuvem || nuvem=$?
  if [ "$nuvem" = 0 ]; then
    diga "ATENÇÃO: a pasta local da Arena (a campanha, com os nomes reais) está numa origem da rotina de cópia em nuvem desta"
    diga "         máquina, e a lista de exclusões dela não a tira (conferido com o rclone): iria na cópia aberta. Ponha em"
    diga "         $COPIA_EXCLUSOES a linha public/arena/local/** (docs/arena/INTERNA.md, \"O que fica só nesta máquina\")."
  elif [ "$nuvem" = 2 ]; then
    diga "Aviso: não conferi se a pasta local da Arena fica fora da cópia em nuvem desta máquina (sem o rclone, ou ele falhou)."
  fi
  if [ -f "$MARCA" ]; then diga "Marca:          $(head -n 1 "$MARCA"): o vigia não sobe a instância"; fi
  diga "Rotinas:        $(rotinas_resumo)"
}

cmd_atualizar() {
  [ -d "$PASTA/.git" ] || erro "ainda não subiu: rode scripts/interna.sh subir"
  local antes depois precisa_imagem=0
  antes="$(git -C "$PASTA" rev-parse HEAD)"
  git -C "$PASTA" fetch --quiet origin "$RAMO"
  depois="$(git -C "$PASTA" rev-parse FETCH_HEAD)"
  if [ "$antes" = "$depois" ]; then
    diga "Ramo $RAMO: em dia ($(git -C "$PASTA" rev-parse --short HEAD))."
  else
    git -C "$PASTA" merge-base --is-ancestor "$antes" "$depois" || erro "o ramo $RAMO foi reescrito (o commit $antes não está mais nele): confira antes de atualizar"
    receita_mudou "$antes" "$depois" && precisa_imagem=1
    # Se a imagem precisa ser refeita e não há espaço, nada muda: a cópia limpa fica onde está, igual ao que roda.
    [ "$precisa_imagem" = 0 ] || conferir_espaco_para_imagem
    git -C "$PASTA" merge --quiet --ff-only "$depois"
    diga "Ramo $RAMO: $(git -C "$PASTA" rev-parse --short "$antes") -> $(git -C "$PASTA" rev-parse --short HEAD)"
  fi
  if [ "$precisa_imagem" = 1 ] || ! imagens_existem; then construir; else diga "Imagens em dia: as dependências e o tema não mudaram (sem imagem nova)."; fi
  conferir_portas
  subir_tudo
  esperar
  no_ar
  reiniciar_coletor_da_mana
}

# O coletor da mana é um bash que já leu o script inteiro ao começar: andar a cópia limpa não muda o que ele roda. Depois
# de cada "atualizar", o da rotina recomeça (try-restart: só se estiver de pé), já com o código novo. O vigia não
# precisa: cada rodada é um processo novo.
reiniciar_coletor_da_mana() {
  if [ -e "$UNIDADES_DIR/$U_MANA.service" ]; then
    if "$SYSTEMCTL" --user try-restart "$U_MANA.service" >/dev/null 2>&1; then
      diga "Coletor da mana ($U_MANA.service) reiniciado: já lê com o código deste commit."
    else
      diga "Aviso: não consegui reiniciar o coletor da mana; ele segue com o código de antes até: systemctl --user restart $U_MANA.service"
    fi
  fi
  local pids; pids="$(coletores_a_mao | tr '\n' ' ' | sed 's/ $//')"
  [ -z "$pids" ] || diga "Aviso: o coletor da mana ligado à mão (PID $pids) segue com o código de antes; a rotina o substitui: scripts/interna.sh rotinas instalar"
}

cmd_registros() {
  local servico="" seguir=""
  for a in "$@"; do case "$a" in -f) seguir="-f" ;; *) servico="$a" ;; esac; done
  # shellcheck disable=SC2086
  dc logs --tail=200 $seguir $servico
}

ultima_copia() { ls -1d "$COPIAS_DIR"/20??-??-??-?????? 2>/dev/null | tail -n 1 || true; }

# Guarda as últimas $GUARDAR cópias e apaga só pastas de cópia deste projeto. Nunca apaga a cópia que está voltando
# (PRESERVAR, posto por cmd_restaurar): voltar a mais velha com a pasta cheia a apagaria antes de usá-la.
girar_copias() {
  local velha
  ls -1d "$COPIAS_DIR"/20??-??-??-?????? 2>/dev/null | head -n -"$GUARDAR" | while read -r velha; do
    if [ -n "${PRESERVAR:-}" ] && [ "$velha" -ef "$PRESERVAR" ]; then diga "Cópia mantida (é a que vai voltar): $velha"; continue; fi
    rm -rf -- "$velha"; diga "Cópia antiga removida: $velha"
  done
}

cmd_copia() {
  [ -d "$PASTA/.git" ] || erro "ainda não subiu: nada para copiar"
  dc ps -q postgres | grep -q . || erro "o banco não está de pé: rode scripts/interna.sh subir"
  local destino; destino="$COPIAS_DIR/$(date +%Y-%m-%d-%H%M%S)"
  # Duas cópias no mesmo segundo cairiam na mesma pasta (a segunda por cima da primeira): espera o segundo seguinte.
  while [ -e "$destino" ]; do sleep 1; destino="$COPIAS_DIR/$(date +%Y-%m-%d-%H%M%S)"; done
  ( umask 077; mkdir -p "$destino" )
  diga "Copiando para $destino"
  # Banco do Keycloak por pg_dump: consistente mesmo com o banco rodando.
  dc exec -T postgres pg_dump -U keycloak -d keycloak --clean --if-exists | gzip > "$destino/keycloak.sql.gz"
  # O que a instância entrega antes e depois do tar dos dados (a impressão digital): se as duas batem, ela vai com a
  # cópia e a volta compara a instância restaurada com ela. Sem o Keycloak ou o app no ar, a volta confere pelos arquivos.
  local antes depois
  antes="$(impressao "$KC" "$APP" "$PASTA/.env" "$PASTA/$TOKEN_TESTE" 2>/dev/null)" || antes=""
  # Dados do app (empresas, sessões cifradas): tar pelo próprio contêiner da imagem da interna, sem imagem nova.
  # O app grava o estado de cada empresa em arquivo novo + troca de nome, então o tar não pega estado pela metade.
  # Junto, a lista com o sha256 de cada arquivo: a volta confere arquivo por arquivo.
  # A leitura da mana (interna/mana.json) fica fora: é uma leitura de agora, não um dado, e muda a qualquer hora.
  docker run --rm --network none --entrypoint sh -v "${PROJETO}_iaorg-data:/dados:ro" -v "$destino:/saida" iaorg-interna:latest -c \
    'cd /dados && tar -czf /saida/iaorg-data.tar.gz --exclude "./interna/mana.json*" . && find . -type f ! -path "./interna/mana.json*" -print0 | LC_ALL=C sort -z | xargs -0 -r sha256sum > /saida/iaorg-data.sha256'
  depois="$(impressao "$KC" "$APP" "$PASTA/.env" "$PASTA/$TOKEN_TESTE" 2>/dev/null)" || depois=""
  # Sem o .env (APP_SECRET e os segredos dos clients do Keycloak), as chaves cifradas não abrem: vai junto, com permissão 600.
  install -m 600 "$PASTA/.env" "$destino/env"
  # O token de leitura do usuário de teste, se houver: está nos dados copiados, e a volta o usa para conferir o app.
  [ -s "$PASTA/$TOKEN_TESTE" ] && install -m 600 "$PASTA/$TOKEN_TESTE" "$destino/env.estacao-teste"
  git -C "$PASTA" log -1 --format='%H %s' > "$destino/commit.txt"
  if [ -n "$depois" ] && [ "$antes" = "$depois" ]; then
    ( umask 077; printf '%s\n' "$depois" > "$destino/impressao.txt" )
    diga "Impressão digital: $(grep -vc '^#' "$destino/impressao.txt") linha(s) (os usuários do realm e o que o app entrega ao usuário de teste)."
  elif [ -n "$depois" ]; then
    diga "Impressão digital: a instância mudou durante a cópia; sem ela, a volta confere pelos arquivos (rode a cópia de novo para tê-la)."
  else
    diga "Impressão digital: não deu (o Keycloak ou o app fora do ar); a volta confere pelos arquivos."
  fi
  chmod 600 "$destino"/*
  gzip -t "$destino/keycloak.sql.gz" && gzip -t "$destino/iaorg-data.tar.gz" || erro "a cópia em $destino saiu com arquivo corrompido"
  diga "Arquivos de dados: $(wc -l < "$destino/iaorg-data.sha256") · tamanho: $(du -sh "$destino" | awk '{print $1}')"
  girar_copias
  diga "Para voltar: scripts/interna.sh restaurar $destino (ensaio sem tocar na principal: scripts/interna.sh ensaio-volta $destino)"
}

esperar_banco() {
  local i; for i in $(seq 1 30); do dc exec -T postgres pg_isready -U keycloak -d keycloak >/dev/null 2>&1 && return 0; sleep 2; done
  erro "o banco não ficou pronto em 1 min. Veja: scripts/interna.sh registros postgres"
}

# A lista sha256 do que a portaria vê em /dados (ela monta só a pasta interna/ do volume), sem a leitura da mana.
lista_da_portaria() {
  docker exec "$PROJETO-portaria" sh -c 'cd /dados && find . -type f ! -path "./mana.json*" -print0 | LC_ALL=C sort -z | xargs -0 -r sha256sum'
}
# As linhas ./interna/ da lista sha256 de uma cópia, como a portaria as vê (./interna/x vira ./x), sem a mana.
lista_interna_da_copia() {
  sed -n 's#^\([0-9a-f]\{64\}\)  \./interna/#\1  ./#p' "$1" | { grep -v '  \./mana\.json' || true; }
}

# Volta uma cópia NESTA instância. Se a instância já tem dados, guarda uma cópia deles antes (a volta tem volta).
cmd_restaurar() {
  local origem="${1:-}" f
  [ -n "$origem" ] && [ -d "$origem" ] || erro "informe a pasta da cópia, por exemplo: scripts/interna.sh restaurar $(ultima_copia)"
  origem="$(cd "$origem" && pwd)"
  for f in keycloak.sql.gz iaorg-data.tar.gz env commit.txt; do [ -s "$origem/$f" ] || erro "a cópia $origem está incompleta: falta $f"; done
  gzip -t "$origem/keycloak.sql.gz" && gzip -t "$origem/iaorg-data.tar.gz" || erro "a cópia $origem tem arquivo corrompido"
  if docker volume inspect "${PROJETO}_pg-data" >/dev/null 2>&1; then
    diga "A instância $PROJETO já tem dados: guardando uma cópia deles antes de voltar."
    dc up -d --no-build postgres
    esperar_banco
    # A rotação da cópia de antes da volta não apaga a cópia pedida, mesmo sendo a mais velha (girar_copias).
    local PRESERVAR="$origem"
    cmd_copia
    for f in keycloak.sql.gz iaorg-data.tar.gz env commit.txt; do [ -s "$origem/$f" ] || erro "a cópia $origem sumiu durante a cópia de antes da volta: nada foi mudado na instância"; done
  else
    conferir_espaco_para_volumes
  fi
  # Daqui em diante a instância muda. A marca de parada segura o vigia se a volta parar no meio (ele não sobe dados pela
  # metade); a volta que dá certo tira, no fim, só esta marca (a de um "parar" pedido no meio da volta fica).
  marcar_parada "$MARCA_DO_RESTAURAR desde $(date '+%d/%m/%Y %H:%M') (se ficou assim, a volta parou no meio: rode o mesmo restaurar de novo ou scripts/interna.sh subir)"
  clonar
  # O .env da cópia: APP_SECRET abre os dados e os segredos dos clients batem com o banco. As portas são as desta instância.
  ( umask 077
    sed -e "s#^APP_URL=.*#APP_URL=$APP#" -e "s#^KEYCLOAK_PUBLIC_URL=.*#KEYCLOAK_PUBLIC_URL=$KC#" \
        -e "s#^PORT=.*#PORT=$PORTA#" -e "s#^KEYCLOAK_PORT=.*#KEYCLOAK_PORT=$PORTA_KC#" "$origem/env" > "$PASTA/.env.novo" )
  mv -f "$PASTA/.env.novo" "$PASTA/.env"; chmod 600 "$PASTA/.env"
  # O token de leitura do usuário de teste que existe nos dados que voltam (o de agora deixaria de valer).
  [ -s "$origem/env.estacao-teste" ] && install -m 600 "$origem/env.estacao-teste" "$PASTA/$TOKEN_TESTE"
  imagens_existem || construir
  conferir_portas
  diga "Voltando a cópia $(basename "$origem") (commit $(cut -c1-7 "$origem/commit.txt")) em $PROJETO"
  dc up -d --no-build --remove-orphans postgres
  esperar_banco
  # A portaria para junto: ela monta só a pasta interna/ do volume, que a volta troca; de pé, seguiria presa à pasta
  # velha (a Arena logada cairia na demonstração e os ajustes dariam 500). O "up" do fim a sobe de novo, já na nova.
  dc stop keycloak iaorg portaria >/dev/null 2>&1 || true
  # Banco: o dump foi feito com --clean --if-exists, então ele mesmo apaga o que existe antes de recriar.
  gunzip -c "$origem/keycloak.sql.gz" | dc exec -T postgres psql -q -v ON_ERROR_STOP=1 -U keycloak -d keycloak >/dev/null
  # Prova: o banco que voltou, antes de o Keycloak tocar nele, dá o mesmo dump da cópia, linha por linha
  # (menos as linhas \restrict e \unrestrict, que o pg_dump novo gera com uma chave nova a cada vez).
  if cmp -s <(gunzip -c "$origem/keycloak.sql.gz" | grep -v -E '^\\(un)?restrict ') \
            <(dc exec -T postgres pg_dump -U keycloak -d keycloak --clean --if-exists | grep -v -E '^\\(un)?restrict '); then
    diga "Banco do Keycloak: igual ao da cópia ($(gunzip -c "$origem/keycloak.sql.gz" | grep -c '') linhas de dump)."
  else
    erro "o banco restaurado não bate com o dump da cópia"
  fi
  # A senha do banco mora no volume, não no dump: alinha com a do .env que voltou (pela entrada, nunca na linha de comando).
  printf "ALTER USER keycloak PASSWORD '%s';\n" "$(do_env POSTGRES_PASSWORD)" | dc exec -T postgres psql -q -U keycloak -d keycloak >/dev/null
  # Dados do app: esvazia o volume e abre o tar da cópia; depois confere arquivo por arquivo. A pasta interna/ em si
  # fica (o tar escreve dentro dela): uma portaria que ainda a montasse continuaria vendo a pasta certa. Fica também a
  # leitura da mana (interna/mana.json): é uma leitura de agora, não um dado, e a cópia não a leva.
  dc up --no-start --no-build
  docker run --rm -i --network none --entrypoint sh -v "${PROJETO}_iaorg-data:/dados" iaorg-interna:latest -c \
    'find /dados -mindepth 1 ! -path /dados/interna ! -path /dados/interna/mana.json -delete && tar -xzf - -C /dados' < "$origem/iaorg-data.tar.gz"
  if [ -s "$origem/iaorg-data.sha256" ]; then
    docker run --rm --network none --entrypoint sh -v "${PROJETO}_iaorg-data:/dados:ro" iaorg-interna:latest -c \
      'cd /dados && find . -type f ! -path "./interna/mana.json*" -print0 | LC_ALL=C sort -z | xargs -0 -r sha256sum' |
      cmp -s - <(grep -v '  \./interna/mana\.json' "$origem/iaorg-data.sha256" || true) ||
      erro "os dados restaurados não batem com a lista da cópia"
    diga "Dados do app: $(grep -vc '  \./interna/mana\.json' "$origem/iaorg-data.sha256") arquivo(s), todos iguais aos da cópia."
  fi
  # Cópia de antes da portaria não tem a pasta interna/: cria (a campanha volta com scripts/interna.sh campanha).
  preparar_interna
  portaria_sem_volume_anonimo
  dc up -d --no-build --remove-orphans
  esperar
  # Prova de que a portaria lê o que voltou (e não uma pasta trocada debaixo dela): o que ela vê é a pasta interna/ da cópia.
  local esperado visto
  if [ -s "$origem/iaorg-data.sha256" ]; then
    esperado="$(lista_interna_da_copia "$origem/iaorg-data.sha256")"
    visto="$(lista_da_portaria)" || erro "não consegui ler o que a portaria vê (docker exec $PROJETO-portaria)"
    [ "$visto" = "$esperado" ] || erro "a portaria não vê a pasta interna/ que voltou. Reinicie-a: docker restart $PROJETO-portaria"
    diga "Portaria: vê a pasta interna/ que voltou, $(grep -c . <<< "$esperado") arquivo(s) iguais aos da cópia (sha256)."
  else
    docker exec "$PROJETO-portaria" sh -c 'test -d /dados/arena && test -w /dados' ||
      erro "a portaria não vê a pasta interna/ do volume. Reinicie-a: docker restart $PROJETO-portaria"
    diga "Portaria: vê a pasta interna/ do volume (cópia sem a lista sha256)."
  fi
  tirar_marca_do_restaurar
  no_ar
}

# Token de administração do Keycloak (client iaorg-admin) de uma instância, sem passar o segredo na linha de comando.
token_admin() {
  local kc="$1" env="$2"
  printf 'grant_type=client_credentials&client_id=iaorg-admin&client_secret=%s' "$(do_env KEYCLOAK_ADMIN_CLIENT_SECRET "$env")" |
    curl -fsS "$kc/realms/iaorg/protocol/openid-connect/token" --data-binary @- -H 'Content-Type: application/x-www-form-urlencoded' | jq -r .access_token
}
# Cabeçalho com um token, para o curl ler por <(...): o token não aparece na lista de processos (ps).
portador() { printf 'Authorization: Bearer %s\n' "$1"; }
# Os usuários do realm (id, e-mail, ativo), em ordem: a impressão digital do que o Keycloak guarda de cada pessoa.
usuarios_do_realm() {
  local kc="$1" env="$2" token
  token="$(token_admin "$kc" "$env")"
  [ -n "$token" ] && [ "$token" != null ] || return 1
  curl -fsS -H @<(portador "$token") "$kc/admin/realms/iaorg/users?max=1000&briefRepresentation=true" |
    jq -r '.[] | [.id, .email, .enabled, .createdTimestamp] | @tsv' | LC_ALL=C sort
}

# O token de leitura do usuário de teste (criado em Ajustes pelo roteiro "cadastro" de scripts/foto-interna.mjs).
TOKEN_TESTE=".env.estacao-teste"
# Uma rota do app com esse token (lido do arquivo; nunca na linha de comando nem na tela).
api_token() {
  local app="$1" arq="$2" rota="$3" tok
  tok="$(do_env IAORG_TOKEN "$arq")"
  [ -n "$tok" ] || return 1
  curl -fsS -m 10 -H @<(portador "$tok") "$app$rota"
}
# A impressão digital de uma instância: os usuários do realm e, havendo o token de leitura do usuário de teste, o que o
# app entrega a ele (a pessoa, a empresa, a estação e o cartão da empresa). A cópia guarda a sua; o ensaio da volta
# compara a instância restaurada com ela.
impressao() {
  local kc="$1" app="$2" env="$3" arq="$4"
  printf '# usuários do realm iaorg (id, e-mail, ativo, criado)\n'
  usuarios_do_realm "$kc" "$env" || return 1
  if [ ! -s "$arq" ]; then printf '# sem o token de leitura do usuário de teste: só os usuários\n'; return 0; fi
  printf '# o app, com o token de leitura do usuário de teste: pessoa, empresa, estação, cartão da empresa\n'
  api_token "$app" "$arq" /api/me | jq -cS '{user, company, member}' || return 1
  api_token "$app" "$arq" /api/estacao | jq -cS '{nivel, arquetipo: .arquetipo.id, contagem, sessoes, ultimoEm}' || return 1
  api_token "$app" "$arq" /api/companies | jq -cS '[.companies[] | {id, name, segment, appRole, role, agents, people}]' || return 1
}

# As cópias que o ensaio faz da instância de teste (na segunda volta) levam o .env dela, que é o da principal: saem no fim.
limpar_copias_do_ensaio() {
  local d="$COPIAS_DIR/ensaio" v
  [ -d "$d" ] || return 0
  ls -1d "$d"/20??-??-??-?????? 2>/dev/null | while read -r v; do rm -rf -- "$v"; done
  rmdir "$d" 2>/dev/null || true
}

# Ensaio da volta: restaura a cópia numa instância de teste (outra pasta, outro projeto, outras portas), confere que ela
# abre com os mesmos dados, e volta uma segunda vez por cima da instância de teste de pé, o caso da principal: a portaria
# de pé e a pasta das cópias cheia, com a cópia pedida sendo a mais velha. No fim apaga a instância de teste e as cópias
# dela (com --manter, deixa tudo no ar para conferir à mão).
cmd_ensaio_volta() {
  [ "$PROJETO" = "$PRINCIPAL" ] || erro "rode o ensaio a partir da instância principal"
  # A trava da principal durante o ensaio inteiro: ele lê a cópia limpa e o banco dela.
  travar ensaio-volta
  local copia="" manter=0 a
  for a in "$@"; do case "$a" in --manter) manter=1 ;; *) copia="$a" ;; esac; done
  copia="${copia:-$(ultima_copia)}"
  [ -n "$copia" ] && [ -d "$copia" ] || erro "nenhuma cópia: rode scripts/interna.sh copia"
  copia="$(cd "$copia" && pwd)"
  local e_proj="$PRINCIPAL-ensaio" e_pasta="${PASTA}-ensaio" e_porta=3901 e_porta_kc=8982
  local ensaio=(env IAORG_INTERNA_PROJETO="$e_proj" IAORG_INTERNA_PASTA="$e_pasta" IAORG_INTERNA_PORTA="$e_porta" IAORG_INTERNA_PORTA_KC="$e_porta_kc"
    IAORG_INTERNA_COPIAS_DIR="$COPIAS_DIR/ensaio" IAORG_ORIGEM="$PASTA" "$SCRIPT")
  diga "== Ensaio da volta: cópia $copia -> instância de teste $e_proj (127.0.0.1:$e_porta e :$e_porta_kc)"
  # Começa sempre do zero: sobra de um ensaio anterior sai antes.
  "${ensaio[@]}" remover --sim >/dev/null 2>&1 || true
  limpar_copias_do_ensaio
  # O mesmo código da cópia: a instância de teste fica no commit que estava no ar quando a cópia foi feita.
  git clone --quiet --branch "$RAMO" --single-branch "$PASTA" "$e_pasta"
  local c; c="$(cut -d' ' -f1 "$copia/commit.txt")"
  if git -C "$e_pasta" cat-file -e "$c^{commit}" 2>/dev/null; then git -C "$e_pasta" checkout --quiet --detach "$c"
  else diga "Aviso: o commit da cópia ($c) não está no ramo; a instância de teste fica em $(git -C "$e_pasta" rev-parse --short HEAD)."; fi
  "${ensaio[@]}" restaurar "$copia"
  local e_app="http://127.0.0.1:$e_porta" e_kc="http://127.0.0.1:$e_porta_kc" tmp contra
  tmp="$(mktemp -d)"
  if [ -s "$copia/impressao.txt" ]; then
    cp "$copia/impressao.txt" "$tmp/ref.txt"; contra="a impressão digital guardada na hora da cópia"
  else
    # Cópia de antes da impressão digital: compara com a principal agora (falha se alguém mudou a principal depois).
    impressao "$KC" "$APP" "$PASTA/.env" "$copia/env.estacao-teste" > "$tmp/ref.txt" || { rm -rf "$tmp"; erro "não consegui ler a instância principal"; }
    contra="a principal agora (cópia sem impressão digital)"
  fi
  # A instância de teste lida como a cópia foi lida: o token de leitura veio com a cópia (restaurar o pôs na pasta dela).
  # Na falha, só o número das linhas que diferem (o conteúdo tem nomes e e-mails).
  conferir_instancia_de_teste() {
    local n_u n_a difere
    impressao "$e_kc" "$e_app" "$e_pasta/.env" "$e_pasta/$TOKEN_TESTE" > "$tmp/ensaio.txt" ||
      { rm -rf "$tmp"; erro "não consegui ler a instância de teste (o segredo do client não bate com o banco, ou o token de teste não abriu o app)"; }
    if ! cmp -s "$tmp/ensaio.txt" "$tmp/ref.txt"; then
      difere="$(diff "$tmp/ref.txt" "$tmp/ensaio.txt" | grep -E '^[0-9]' | tr '\n' ' ' || true)"
      rm -rf "$tmp"; erro "a instância de teste não abriu com os mesmos dados (linhas da impressão digital que diferem: ${difere:-?})"
    fi
    n_u="$(grep -vc '^#' "$tmp/ref.txt" || true)"; n_a="$(grep -c '^[{[]' "$tmp/ref.txt" || true)"
    if [ "$n_a" -gt 0 ]; then
      diga "Os mesmos dados: $((n_u - n_a)) usuário(s) do realm (id, e-mail, ativo e criação) e, pelo app, as $n_a leituras do usuário de teste (pessoa, empresa, estação e cartão da empresa)."
    else
      diga "Os mesmos dados: $n_u usuário(s) do realm (id, e-mail, ativo e criação); sem token de leitura de teste, o app conferido pelos arquivos (sha256)."
    fi
    curl -fsS "$e_app/healthz" | grep -q '"ok":true' || { rm -rf "$tmp"; erro "o app da instância de teste não responde"; }
    diga "App da instância de teste: ok ($e_app/healthz)."
    local sem; sem="$(curl -sS -o /dev/null -w '%{http_code}' "$e_app/api/me" || true)"
    [ "$sem" = 401 ] || { rm -rf "$tmp"; erro "sem sessão, a instância de teste respondeu $sem em /api/me (devia ser 401)"; }
    diga "Sem sessão, a instância de teste não entrega nada (/api/me: 401)."
  }
  diga "== Conferência: a instância de teste contra $contra"
  conferir_instancia_de_teste
  # A segunda volta: uma cópia da instância de teste e a volta dela por cima da instância de pé (portaria de pé), com
  # a pasta das cópias cheia (só 1 guardada): a cópia de antes da volta empurraria a pedida para fora.
  diga "== Segunda volta: a instância de teste de pé, a pasta das cópias cheia (guardando 1) e a cópia pedida a mais velha"
  "${ensaio[@]}" copia
  local c1; c1="$(ls -1d "$COPIAS_DIR/ensaio"/20??-??-??-?????? 2>/dev/null | tail -n 1)"
  [ -n "$c1" ] && [ -s "$c1/env" ] || { rm -rf "$tmp"; erro "a cópia da instância de teste não saiu"; }
  env IAORG_COPIAS=1 "${ensaio[@]}" restaurar "$c1"
  [ -s "$c1/env" ] && [ -s "$c1/iaorg-data.tar.gz" ] || { rm -rf "$tmp"; erro "a segunda volta apagou a cópia que voltava ($c1)"; }
  diga "A cópia que voltou continua guardada, com a rotação em 1: $(basename "$c1")."
  diga "== Conferência depois da segunda volta: a instância de teste contra $contra"
  conferir_instancia_de_teste
  rm -rf "$tmp"
  if [ "$manter" = 1 ]; then
    diga "Instância de teste no ar para conferir à mão. Para apagar: IAORG_INTERNA_PROJETO=$e_proj IAORG_INTERNA_PASTA=$e_pasta $SCRIPT remover --sim; rm -rf $COPIAS_DIR/ensaio"
  else
    "${ensaio[@]}" remover --sim
    limpar_copias_do_ensaio
    diga "Cópias da instância de teste apagadas ($COPIAS_DIR/ensaio)."
  fi
  diga "== Ensaio da volta: ok."
}

# Apaga uma instância de TESTE: contêineres, volumes, a pasta, as rotinas dela (se alguém as instalou) e a marca e a
# trava. A principal nunca.
cmd_remover() {
  [ "$PROJETO" != "$PRINCIPAL" ] || erro "a instância principal não se apaga por aqui. Para parar: scripts/interna.sh parar"
  [ "${1:-}" = "--sim" ] || erro "isto apaga a instância de teste $PROJETO, com os dados dela e a pasta $PASTA. Para confirmar: remover --sim"
  travar remover
  if rotinas_instaladas; then rotinas_tirar; fi
  if [ -d "$PASTA/.git" ]; then dc down -v --remove-orphans >/dev/null 2>&1 || true; fi
  # Sobras sem a pasta (ensaio interrompido): só o que tem o rótulo deste projeto.
  docker ps -a -q --filter "label=com.docker.compose.project=$PROJETO" | xargs -r docker rm -f >/dev/null
  docker volume ls -q --filter "label=com.docker.compose.project=$PROJETO" | xargs -r docker volume rm >/dev/null
  docker network ls -q --filter "label=com.docker.compose.project=$PROJETO" | xargs -r docker network rm >/dev/null
  case "$PASTA" in /hd/home/obra/iaorg-interna-*) rm -rf -- "$PASTA" ;; *) diga "Pasta $PASTA mantida (fora de /hd/home/obra/iaorg-interna-*)." ;; esac
  rm -rf -- "$ESTADO_DIR"
  diga "Instância de teste $PROJETO apagada."
}

# Usuário de teste só local, pela API de administração do Keycloak (client iaorg-admin).
# A senha vai para keycloak/dev-test-users.md (fora do git, permissão 600) e nunca para a tela.
cmd_usuario_teste() {
  local email="${1:-teste.interna@iaorg.invalid}" senha token id
  [ -f "$PASTA/.env" ] || erro "suba primeiro: scripts/interna.sh subir"
  case "$email" in *@*.invalid) ;; *) erro "usuário de teste só com e-mail terminado em .invalid (não é a conta de ninguém)";; esac
  token="$(token_admin "$KC" "$PASTA/.env")"
  [ -n "$token" ] && [ "$token" != null ] || erro "não consegui o token de administração do Keycloak"
  senha="Teste-$(segredo 12)"
  id="$(curl -fsS -H @<(portador "$token") "$KC/admin/realms/iaorg/users?exact=true&email=$email" | jq -r '.[0].id // empty')"
  if [ -z "$id" ]; then
    curl -fsS -o /dev/null -H @<(portador "$token") -H 'Content-Type: application/json' "$KC/admin/realms/iaorg/users" \
      -d "$(jq -n --arg e "$email" '{username:$e,email:$e,firstName:"Teste",lastName:"Interna",enabled:true,emailVerified:true}')"
    id="$(curl -fsS -H @<(portador "$token") "$KC/admin/realms/iaorg/users?exact=true&email=$email" | jq -r '.[0].id')"
    diga "Usuário criado: $email"
  else
    diga "Usuário já existia: $email (senha renovada)"
  fi
  # A senha vai pela entrada do curl (@-), nunca na linha de comando.
  jq -n --arg s "$senha" '{type:"password",value:$s,temporary:false}' |
    curl -fsS -o /dev/null -X PUT -H @<(portador "$token") -H 'Content-Type: application/json' "$KC/admin/realms/iaorg/users/$id/reset-password" --data-binary @-
  # Uma linha por instância e e-mail; rodar de novo troca só a linha deste usuário.
  ( umask 077
    { printf '# Usuários de teste do Keycloak local (fora do git, ver .gitignore). Rodar scripts/interna.sh usuario-teste de novo troca a senha.\n\n'
      printf '| Instância | E-mail (login) | Senha | Keycloak | Criado |\n|---|---|---|---|---|\n'
      [ -f "$USUARIOS" ] && grep -E '^\| http' "$USUARIOS" | awk -F' \\| ' -v a="| $APP" -v e="$email" '!($1 == a && $2 == e)' || true
      printf '| %s | %s | %s | %s | %s |\n' "$APP" "$email" "$senha" "$KC/realms/iaorg" "$(date -Iseconds)"
    } > "$USUARIOS.novo" )
  mv -f "$USUARIOS.novo" "$USUARIOS"; chmod 600 "$USUARIOS"
  diga "Senha gravada em $USUARIOS (permissão 600). Não aparece na tela nem nos registros."
}

# A campanha interna (AR-INTE-019): a nossa partida, montada na pasta local da Arena (public/arena/local/, fora do
# git), vai para o volume de dados da interna como campanha de UMA empresa. Daí só sai pela portaria, com sessão de
# quem é dessa empresa. Vão só os arquivos que a página da Arena lê: a gravação, o elenco, a linha do tempo, os fatos,
# as pessoas do time, as ações, o roteiro de cada episódio (?episodio=N), as fotos que estão no disco e a marca do time.
# Os textos de trabalho (.md, .txt), os geradores (.mjs) e a lista da privacidade ficam onde estão.
CAMPANHA_ARQUIVOS=(gravacao.json elenco-real.json linha-do-tempo.json fatos.json elenco-npcs.json acoes-elenco.json)
portaria_de_pe() { docker ps -q --filter "name=^${PROJETO}-portaria\$" --filter status=running | grep -q .; }
# id<TAB>nome de cada empresa do volume, lidos pelo contêiner do app.
empresas_da_instancia() {
  docker exec "$PROJETO" node -e '
    const fs = require("fs"), d = "/app/data/companies";
    for (const id of fs.existsSync(d) ? fs.readdirSync(d) : []) {
      try { const s = JSON.parse(fs.readFileSync(d + "/" + id + "/state.json", "utf8")); console.log(id + "\t" + String((s.company && s.company.name) || "").replace(/\s+/g, " ")); } catch { /* pasta sem estado */ }
    }'
}
cmd_campanha() {
  local origem="${IAORG_CAMPANHA_ORIGEM:-$AQUI/public/arena/local}" pedida="" tirar=0 a
  for a in "$@"; do case "$a" in --empresa=*) pedida="${a#--empresa=}" ;; --tirar) tirar=1 ;; *) erro "uso: scripts/interna.sh campanha [--empresa=<id ou nome>]  ou  campanha --tirar" ;; esac; done
  travar campanha
  portaria_de_pe || erro "a portaria não está de pé: rode scripts/interna.sh subir"
  if [ "$tirar" = 1 ]; then
    docker exec "$PROJETO-portaria" sh -c 'rm -rf /dados/arena/* /dados/arena-dona.json'
    diga "Campanha interna tirada do volume: a Arena logada volta à partida de demonstração."
    return
  fi
  local lista empresa nome
  lista="$(empresas_da_instancia)"
  [ -n "$lista" ] || erro "a instância ainda não tem empresa: crie a conta e a empresa primeiro (docs/arena/INTERNA.md, passo 2)"
  if [ -n "$pedida" ]; then empresa="$(awk -F'\t' -v p="$pedida" '$1 == p || tolower($2) == tolower(p) { print $1 }' <<< "$lista")"
  elif [ "$(grep -c . <<< "$lista")" = 1 ]; then empresa="$(cut -f1 <<< "$lista")"; fi
  if [ -z "$empresa" ] || [ "$(grep -c . <<< "$empresa")" != 1 ] || ! [[ "$empresa" =~ ^[A-Za-z0-9-]+$ ]]; then
    diga "Empresas desta instância (id e nome):"; sed 's/^/  /' <<< "$lista"
    erro "diga de qual empresa é a campanha: scripts/interna.sh campanha --empresa=<id ou nome>"
  fi
  nome="$(awk -F'\t' -v e="$empresa" '$1 == e { print $2 }' <<< "$lista")"
  local base="$origem/nossa-partida" f arqs=() marca
  for f in "${CAMPANHA_ARQUIVOS[@]}"; do
    [ -s "$base/$f" ] || continue
    jq -e . "$base/$f" >/dev/null 2>&1 || erro "$base/$f não é JSON válido: nada foi copiado"
    arqs+=("$f")
  done
  [ -s "$base/gravacao.json" ] && [ -s "$base/elenco-real.json" ] || erro "não achei a nossa partida em $base (gravacao.json e elenco-real.json)"
  while IFS= read -r f; do
    jq -e . "$base/$f" >/dev/null 2>&1 || erro "$base/$f não é JSON válido: nada foi copiado"
    arqs+=("$f")
  done < <(find "$base" -maxdepth 1 -type f -name 'roteiro-episodio-[0-9]*.json' -printf '%f\n' | LC_ALL=C sort)
  while IFS= read -r f; do arqs+=("$f"); done < <(find "$base" -maxdepth 1 -type f \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.webp' \) -printf '%f\n' | LC_ALL=C sort)
  # A marca do time: a pasta que o elenco aponta (/arena/local/marca/<nome>/empresa.json).
  marca="$(jq -r '.time.marca // empty' "$base/elenco-real.json" | sed -nE 's#^/arena/local/marca/([A-Za-z0-9_-]+)/[A-Za-z0-9_.-]+$#\1#p')"
  # Cópia numa pasta nova e troca de nome: quem abre a Arena no meio vê a campanha velha ou a nova, nunca a metade.
  docker run --rm --network none --user 0 --entrypoint sh -e EMPRESA="$empresa" -e MARCA="$marca" -e ARQS="$(printf '%s\n' "${arqs[@]}")" \
    -v "${PROJETO}_iaorg-data:/dados" -v "$origem:/origem:ro" iaorg-interna:latest -c '
      set -e
      novo=/dados/interna/arena.novo
      rm -rf "$novo" /dados/interna/arena.velho
      mkdir -p "$novo/nossa-partida"
      printf "%s\n" "$ARQS" | while IFS= read -r f; do [ -z "$f" ] || cp "/origem/nossa-partida/$f" "$novo/nossa-partida/$f"; done
      if [ -n "$MARCA" ] && [ -d "/origem/marca/$MARCA" ]; then
        mkdir -p "$novo/marca/$MARCA"
        find "/origem/marca/$MARCA" -maxdepth 1 -type f \( -name "*.json" -o -name "*.svg" -o -name "*.png" -o -name "*.webp" -o -name "*.jpg" \) -exec cp {} "$novo/marca/$MARCA/" \;
      fi
      chown -R 1000:1000 "$novo"; find "$novo" -type d -exec chmod 750 {} +; find "$novo" -type f -exec chmod 640 {} +
      if [ -d /dados/interna/arena ]; then mv /dados/interna/arena /dados/interna/arena.velho; fi
      mv "$novo" /dados/interna/arena
      rm -rf /dados/interna/arena.velho
      printf "{\"empresa\":\"%s\",\"em\":%s000}\n" "$EMPRESA" "$(date +%s)" > /dados/interna/arena-dona.json.novo
      chown 1000:1000 /dados/interna/arena-dona.json.novo; chmod 600 /dados/interna/arena-dona.json.novo
      mv /dados/interna/arena-dona.json.novo /dados/interna/arena-dona.json'
  # Prova: cada arquivo do volume igual ao da pasta local (sha256), e sem sessão a portaria não entrega nada.
  local la ca
  la="$(cd "$origem" && { for f in "${arqs[@]}"; do sha256sum "nossa-partida/$f"; done; [ -z "$marca" ] || find "marca/$marca" -maxdepth 1 -type f \( -name '*.json' -o -name '*.svg' -o -name '*.png' -o -name '*.webp' -o -name '*.jpg' \) -exec sha256sum {} +; } | LC_ALL=C sort -k2)"
  ca="$(docker exec "$PROJETO-portaria" sh -c 'cd /dados/arena && find . -type f | sed "s#^\./##" | LC_ALL=C sort | xargs sha256sum' | LC_ALL=C sort -k2)"
  [ "$la" = "$ca" ] || erro "os arquivos do volume não batem com os da pasta local"
  local sem; sem="$(curl -sS -o /dev/null -w '%{http_code}' "$APP/arena/local/nossa-partida/gravacao.json" || true)"
  [ "$sem" = 401 ] || erro "sem sessão, a portaria respondeu $sem para a campanha (devia ser 401)"
  diga "Campanha interna: $(grep -c . <<< "$ca") arquivo(s) no volume, iguais aos da pasta local (sha256), da empresa \"$nome\" (${empresa:0:8}…)."
  diga "Sem sessão: 401. Com sessão de dono ou administrador dela: $APP/arena (membros, se a empresa liberar em Ajustes)."
}

# A mana real (AR-INTE-024): a fração do orçamento de Claude da semana, tirada da linha do orçamento
# ("· N contas ·" e "SALDO S pontos": a fração é S / (N x 100), o saldo sobre a capacidade das contas). Só a fração e a
# hora vão para o volume (interna/mana.json), pelo contêiner da portaria (docker exec: sem rede e sem token); a linha
# inteira não sai deste processo. A portaria entrega a fração a quem vê a campanha; a moldura /arena mostra a barra.
ler_mana() {
  local leitor="${IAORG_MANA_LEITOR:-claude-orcamento --linha}" linha contas saldo fracao
  portaria_de_pe || { printf '%s\n' "Mana: a portaria não está de pé (scripts/interna.sh subir): nada foi gravado ($(date '+%d/%m %H:%M'))." >&2; return 1; }
  linha="$(sh -c "$leitor" 2>/dev/null | head -n 1 || true)"
  # Depois de "N contas" pode vir um parêntese ("19 contas (5 lidas no notebook) ·"): o formato de 14/12/2026.
  contas="$(sed -nE 's/.*[·|] *([0-9]+) contas( *\([^)]*\))? *[·|].*/\1/p' <<< "$linha" | head -n 1)"
  saldo="$(sed -nE 's/.*SALDO (-?[0-9]+([.,][0-9]+)?) pontos.*/\1/p' <<< "$linha" | head -n 1 | tr , .)"
  if [ -z "$contas" ] || [ -z "$saldo" ] || [ "$contas" -le 0 ]; then
    printf '%s\n' "Mana: não entendi a linha do orçamento (procuro '· N contas ·' e 'SALDO S pontos'): nada foi gravado ($(date '+%d/%m %H:%M'))." >&2
    return 1
  fi
  fracao="$(awk -v s="$saldo" -v c="$contas" 'BEGIN { f = s / (c * 100); if (f < 0) f = 0; if (f > 1) f = 1; printf "%.3f", f }')"
  printf '{"fracao":%s,"em":%s}\n' "$fracao" "$(date +%s%3N)" |
    docker exec -i "$PROJETO-portaria" sh -c 'umask 077 && cat > /dados/mana.json.novo && mv -f /dados/mana.json.novo /dados/mana.json' ||
    { printf '%s\n' "Mana: não consegui gravar no volume pela portaria ($(date '+%d/%m %H:%M'))." >&2; return 1; }
  diga "Mana: $(awk -v f="$fracao" 'BEGIN { printf "%d", f * 100 + 0.5 }')% do orçamento da semana (fração $fracao), $(date '+%d/%m %H:%M'). Só a fração e a hora foram para o volume."
}
cmd_mana() {
  local seguir=0 intervalo=300 a
  for a in "$@"; do case "$a" in --seguir) seguir=1 ;; --seguir=*) seguir=1; intervalo="${a#--seguir=}" ;; *) erro "uso: scripts/interna.sh mana [--seguir[=segundos]]" ;; esac; done
  [[ "$intervalo" =~ ^[0-9]+$ ]] && [ "$intervalo" -ge 30 ] || erro "--seguir pede 30 segundos ou mais"
  # Seguindo, uma leitura que falha não para o coletor: a barra fica com a última fração boa e a próxima tenta de novo.
  while :; do
    if [ "$seguir" = 1 ]; then ler_mana || true; else ler_mana || exit 1; return 0; fi
    sleep "$intervalo"
  done
}

# ---------------- o vigia (uma rodada; a rotina o chama a cada 5 minutos) ----------------
# Confere a instância inteira em toda rodada: os quatro contêineres rodando, o app (/healthz, pela portaria) e o login
# (o Keycloak). Se algo falha, olha de novo 10 s depois e, se continuar, põe a instância de pé do jeito mais leve que
# resolve:
#  - algum dos quatro contêineres fora (parado, ausente, pausado, morto), mesmo com o /healthz respondendo (o /healthz
#    não depende do Keycloak nem do banco): sobe tudo como o "subir", sem construir imagem e sem gerar .env. Sem os
#    volumes de dados não sobe: criaria uma instância vazia, e isso pareceria uma volta;
#  - os quatro de pé, mas o app não responde nem por dentro do contêiner dele (travado): reinicia só o app;
#  - o app responde por dentro, mas a portaria não: reinicia só a portaria;
#  - o app e a portaria respondem, mas o login não: reinicia só o Keycloak.
# Não faz nada com a marca de parada de propósito, sem o disco da instância (a cópia limpa com o código) ou com a trava
# ocupada (restaurar, atualizar, copia, ensaio-volta e as outras operações que mexem na instância). A marca é conferida
# de novo logo antes de cada ação: um "parar" pedido no meio da rodada a grava antes de esperar a trava do vigia. Avisa
# pelo notificador da máquina (se houver) só quando age ou falha; a rodada fica em vigia.ultima e, se agiu ou falhou,
# em vigia.log.
VIGIA_PARTIDA_S=180 # contêiner de pé há menos que isto ainda pode estar acordando: a rodada não mexe nele
FORA=(); PAUSADOS=(); RECENTE="" # o que olhar_conteineres achou na última olhada

disco_da_instancia() {
  timeout 15 sh -c 'test -d "$1/.git" && test -d "$1/server" && test -d "$1/public" && test -f "$1/docker-compose.yml"' _ "$PASTA" 2>/dev/null
}
app_responde() { curl -fsS -m 10 "$APP/healthz" 2>/dev/null | grep -q '"ok":true'; }
kc_responde() { curl -fsS -m 10 "$KC/realms/iaorg/.well-known/openid-configuration" >/dev/null 2>&1; }
portaria_responde() { curl -fsS -m 10 "$APP/portaria/saude" 2>/dev/null | grep -q '"ok":true'; }
id_do_servico() { { dc ps -a -q "$1" 2>/dev/null || true; } | head -n 1; }
# O app por dentro do contêiner dele, sem passar pela portaria (o wget da imagem, o mesmo da checagem do Docker).
app_responde_por_dentro() {
  local id; id="$(id_do_servico iaorg)"
  [ -n "$id" ] || return 1
  timeout 25 docker exec "$id" wget -qO- -T 10 http://127.0.0.1:3000/healthz 2>/dev/null | grep -q '"ok":true'
}
segundos_de_pe() {
  local desde; desde="$(docker inspect -f '{{.State.StartedAt}}' "$1" 2>/dev/null || true)"
  echo $(( $(date +%s) - $(date -d "${desde:-now}" +%s 2>/dev/null || date +%s) ))
}
# Os quatro contêineres: FORA (parados, ausentes, pausados, mortos), PAUSADOS (os ids) e RECENTE (um de pé há menos de
# VIGIA_PARTIDA_S, que ainda pode estar acordando).
olhar_conteineres() {
  local srv id s
  FORA=(); PAUSADOS=(); RECENTE=""
  for srv in postgres keycloak iaorg portaria; do
    id="$(id_do_servico "$srv")"
    if [ -z "$id" ]; then FORA+=("$srv sem contêiner"); continue; fi
    s="$(docker inspect -f '{{.State.Status}}' "$id" 2>/dev/null || echo sumiu)"
    case "$s" in
      running) [ "$(segundos_de_pe "$id")" -ge "$VIGIA_PARTIDA_S" ] || RECENTE="$srv" ;;
      paused) PAUSADOS+=("$id"); FORA+=("$srv pausado") ;;
      *) FORA+=("$srv $s") ;;
    esac
  done
}
# A instância inteira de pé: os quatro contêineres rodando, o app e o login respondendo.
instancia_de_pe() { olhar_conteineres; [ ${#FORA[@]} -eq 0 ] && app_responde && kc_responde; }
esperar_instancia() {
  local i; for i in $(seq 1 90); do app_responde && kc_responde && return 0; sleep 2; done
  diga "a instância não respondeu em 3 min ($APP/healthz e o login em $KC)"; return 1
}
# Os volumes de dados da instância (o banco do Keycloak e os dados do app).
volumes_existem() { timeout 30 docker volume inspect "${PROJETO}_pg-data" "${PROJETO}_iaorg-data" >/dev/null 2>&1; }

vigia_anotar() {
  diga "Vigia ($PROJETO, $(date '+%d/%m %H:%M:%S')): $*"
  mkdir -p "$ESTADO_DIR"
  printf '%s %s\n' "$(date '+%d/%m %H:%M:%S')" "$*" > "$ESTADO_DIR/vigia.ultima"
}
vigia_registrar() {
  vigia_anotar "$@"
  printf '%s %s\n' "$(date '+%d/%m/%Y %H:%M:%S')" "$*" >> "$ESTADO_DIR/vigia.log"
  tail -n 200 "$ESTADO_DIR/vigia.log" > "$ESTADO_DIR/vigia.log.novo" && mv -f "$ESTADO_DIR/vigia.log.novo" "$ESTADO_DIR/vigia.log"
}
# Aviso na tela pelo notificador da máquina (o comando notificar, se houver), numa vaga por instância: o aviso novo
# troca o anterior. Nunca derruba o vigia nem o atrasa mais que 20 s. A falha leva uma sonda: a linha fecha sozinha
# quando o app e o login voltarem a responder.
avisar() {
  command -v notificar >/dev/null 2>&1 || return 0
  local extra=()
  [ -z "${4:-}" ] || extra=(--resolve-se "$4")
  timeout 20 notificar --fonte "IAORG interna" --vaga "vigia-$PROJETO" --nivel "$1" ${extra[@]+"${extra[@]}"} -- "$2" "$3" >/dev/null 2>&1 || true
}
vigia_falhou() {
  vigia_registrar "FALHOU: $*"
  avisar atencao "IAORG interna ($PROJETO): o vigia não conseguiu" "$*. Veja scripts/interna.sh estado." \
    "curl -fsS -m 5 $APP/healthz >/dev/null && curl -fsS -m 5 $KC/realms/iaorg/.well-known/openid-configuration >/dev/null"
  return 1
}
# Um "parar" pedido durante a rodada grava a marca antes de esperar a trava (que está com o vigia): conferida logo antes
# de cada ação, para o vigia não subir o que acabaram de mandar parar.
parar_chegou() {
  [ -f "$MARCA" ] || return 1
  vigia_anotar "nada a fazer: $(head -n 1 "$MARCA") (chegou durante a rodada)"
}
# Faz a ação num subprocesso (o set -e vale lá dentro; um "erro" dela não derruba o vigia) e confere a instância inteira.
vigia_agir() {
  local oque="$1" porque="$2" rc=0
  shift 2
  vigia_anotar "agindo: $porque; vou $oque"
  ( "$@" ) &
  wait $! || rc=$?
  if [ "$rc" = 0 ] && instancia_de_pe; then
    vigia_registrar "agiu: $porque; $oque, e o app e o login respondem de novo"
    avisar info "IAORG interna ($PROJETO): o vigia agiu" "$porque: $oque. Responde de novo desde $(date '+%H:%M')."
    return 0
  fi
  vigia_falhou "$porque; tentou $oque, e a instância não voltou a responder"
}
# Sobe como o "subir", mas sem construir imagem nem gerar .env. Contêiner pausado volta (o jeito de parar é o "parar").
vigia_subir() {
  imagens_existem || erro "faltam as imagens da interna, e o vigia não constrói imagem: rode scripts/interna.sh subir"
  conferir_portas
  local id; for id in "$@"; do docker unpause "$id" >/dev/null; done
  subir_tudo
  esperar
}
vigia_reiniciar() {
  local id; id="$(id_do_servico "$1")"
  [ -n "$id" ] || erro "o serviço $1 não tem contêiner"
  timeout 120 docker restart -t 10 "$id" >/dev/null
  esperar_instancia
}

cmd_vigia() {
  if [ -f "$MARCA" ]; then vigia_anotar "nada a fazer: $(head -n 1 "$MARCA")"; return 0; fi
  if ! disco_da_instancia; then vigia_anotar "nada a fazer: o disco da instância não está montado (falta a cópia limpa em $PASTA)"; return 0; fi
  [ -f "$PASTA/.env" ] || { vigia_falhou "a instância nunca subiu (sem .env em $PASTA): rode scripts/interna.sh subir"; return 1; }
  mkdir -p "$ESTADO_DIR"
  exec 9>>"$TRAVA"
  if ! flock -n 9; then vigia_anotar "nada a fazer: outra operação desta instância está rodando ($(quem_trava))"; return 0; fi
  TRAVADA=1
  printf 'vigia · PID %s · desde %s\n' "$$" "$(date '+%d/%m %H:%M:%S')" > "$TRAVA.quem"
  # De novo, já com a trava: um "parar" deixa a marca antes de esperar a trava.
  if [ -f "$MARCA" ]; then vigia_anotar "nada a fazer: $(head -n 1 "$MARCA")"; return 0; fi
  if instancia_de_pe; then vigia_anotar "ok: os quatro contêineres de pé, e o app ($APP/healthz) e o login ($KC) respondem"; return 0; fi
  sleep 10 # um tropeço não vira reinício
  if instancia_de_pe; then vigia_anotar "ok na segunda olhada: os quatro contêineres de pé, e o app e o login respondem"; return 0; fi
  timeout 30 docker info >/dev/null 2>&1 || { vigia_falhou "a instância não responde e o Docker também não"; return 1; }
  olhar_conteineres
  if [ ${#FORA[@]} -gt 0 ]; then
    parar_chegou && return 0
    if ! volumes_existem; then
      local u; u="$(ultima_copia)"
      vigia_falhou "fora do ar e sem os volumes de dados (${PROJETO}_pg-data e ${PROJETO}_iaorg-data): não subo uma instância vazia. Volte uma cópia com scripts/interna.sh restaurar <pasta> (a última: ${u:-nenhuma})"
      return 1
    fi
    vigia_agir "subir de novo" "fora do ar ($(IFS=,; printf '%s' "${FORA[*]}" | sed 's/,/, /g'))" vigia_subir ${PAUSADOS[@]+"${PAUSADOS[@]}"}
    return
  fi
  if [ -n "$RECENTE" ]; then vigia_anotar "nada a fazer por ora: $RECENTE está de pé há menos de $((VIGIA_PARTIDA_S / 60)) min e pode estar acordando; confiro na próxima rodada"; return 0; fi
  if ! app_responde_por_dentro; then
    parar_chegou && return 0
    vigia_agir "reiniciar só o app" "o contêiner do app está de pé, mas o app não responde nem por dentro" vigia_reiniciar iaorg; return
  fi
  if ! portaria_responde; then
    parar_chegou && return 0
    vigia_agir "reiniciar só a portaria" "o app responde por dentro, mas a portaria não" vigia_reiniciar portaria; return
  fi
  if ! kc_responde; then
    parar_chegou && return 0
    vigia_agir "reiniciar só o Keycloak" "o contêiner do Keycloak está de pé, mas o login não responde ($KC)" vigia_reiniciar keycloak; return
  fi
  vigia_falhou "os quatro contêineres de pé, e o app (por dentro), a portaria e o login respondem, mas $APP/healthz não"
}

# ---------------- as rotinas de usuário (systemd) ----------------
# Três unidades em ~/.config/systemd/user, escritas aqui na hora de instalar e apontando para a cópia limpa da instância
# (nenhum caminho desta máquina fica no repositório): <projeto>-vigia.timer, que roda <projeto>-vigia.service a cada 5
# min, e <projeto>-mana.service, o coletor da mana, que reinicia sozinho. Só com o disco da instância montado: sem a
# cópia limpa, o vigia nem começa a rodada, e o coletor tenta de novo a cada minuto.
UNIDADES_DIR="${IAORG_ROTINAS_DIR:-${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user}"
SYSTEMCTL="${IAORG_ROTINAS_SYSTEMCTL:-systemctl}"
U_VIGIA="$PROJETO-vigia"
U_MANA="$PROJETO-mana"
rotinas_instaladas() { [ -e "$UNIDADES_DIR/$U_VIGIA.timer" ] || [ -e "$UNIDADES_DIR/$U_VIGIA.service" ] || [ -e "$UNIDADES_DIR/$U_MANA.service" ]; }
rotinas_resumo() {
  if ! rotinas_instaladas; then printf 'não instaladas (scripts/interna.sh rotinas instalar)'; return; fi
  printf 'vigia %s · coletor da mana %s' "$("$SYSTEMCTL" --user is-active "$U_VIGIA.timer" 2>/dev/null || true)" "$("$SYSTEMCTL" --user is-active "$U_MANA.service" 2>/dev/null || true)"
}
# O PATH das rotinas (o systemd do usuário não lê o perfil): as pastas do PATH de quem instala que têm algum comando que
# elas usam, na mesma ordem, e as do sistema. Assim cada comando é o mesmo que o terminal acha.
caminho_das_rotinas() {
  local d c out="" pastas
  IFS=: read -r -a pastas <<< "$PATH"
  for d in "${pastas[@]}"; do
    case "$d" in /*) ;; *) continue ;; esac
    case ":$out:" in *":$d:"*) continue ;; esac
    for c in notificar claude-orcamento docker git curl jq flock ss timeout wget; do
      if [ -x "$d/$c" ]; then out="${out:+$out:}$d"; break; fi
    done
  done
  for d in /usr/local/bin /usr/bin /bin; do case ":$out:" in *":$d:"*) ;; *) out="${out:+$out:}$d" ;; esac; done
  printf '%s' "$out"
}
# Texto que vai numa linha de unidade sem escape: sem %, $, aspas, barra invertida nem quebra de linha.
texto_de_unidade() { [[ "$1" =~ ^[][A-Za-z0-9._/@+:=,\ -]+$ ]]; }
ambiente_das_rotinas() {
  printf 'Environment="IAORG_INTERNA_PROJETO=%s"\n' "$PROJETO"
  printf 'Environment="IAORG_INTERNA_PASTA=%s"\n' "$PASTA"
  printf 'Environment="PATH=%s"\n' "$(caminho_das_rotinas)"
  # A marca e a trava são lidas no mesmo lugar pelo terminal e pelas rotinas.
  [ -z "${XDG_STATE_HOME:-}" ] || printf 'Environment="XDG_STATE_HOME=%s"\n' "$XDG_STATE_HOME"
  [ -z "${IAORG_MANA_LEITOR:-}" ] || printf 'Environment="IAORG_MANA_LEITOR=%s"\n' "$IAORG_MANA_LEITOR"
}
escrever_unidade() { cat > "$UNIDADES_DIR/$1.novo" && chmod 644 "$UNIDADES_DIR/$1.novo" && mv -f "$UNIDADES_DIR/$1.novo" "$UNIDADES_DIR/$1"; }
escrever_unidades() {
  local cab="# Escrita por scripts/interna.sh rotinas instalar em $(date '+%d/%m/%Y %H:%M'). Não edite: rode de novo o instalar, ou rotinas tirar."
  local amb; amb="$(ambiente_das_rotinas)"
  escrever_unidade "$U_VIGIA.service" <<EOF
$cab
[Unit]
Description=IAORG interna ($PROJETO): o vigia põe a instância de pé de novo se o app, o login ou um contêiner cair
# Só com o disco da instância montado: sem a cópia limpa, a rodada nem começa.
ConditionPathExists=$PASTA/scripts/interna.sh

[Service]
Type=oneshot
$amb
ExecStart="$PASTA/scripts/interna.sh" vigia
TimeoutStartSec=15min
Nice=10
EOF
  escrever_unidade "$U_VIGIA.timer" <<EOF
$cab
[Unit]
Description=IAORG interna ($PROJETO): o vigia a cada 5 minutos

[Timer]
OnBootSec=5min
OnUnitActiveSec=5min
AccuracySec=30s

[Install]
WantedBy=timers.target
EOF
  escrever_unidade "$U_MANA.service" <<EOF
$cab
[Unit]
Description=IAORG interna ($PROJETO): o coletor da mana (só a fração do orçamento de Claude e a hora, a cada 5 min)
# Sem limite de tentativas: com o disco fora, tenta de novo a cada minuto até ele voltar.
StartLimitIntervalSec=0

[Service]
Type=simple
$amb
ExecStart="$PASTA/scripts/interna.sh" mana --seguir=300
Restart=always
RestartSec=60
Nice=10

[Install]
WantedBy=default.target
EOF
}

# O coletor da mana ligado à mão (o "mana --seguir" de antes da unidade) desta instância: a linha de comando com
# interna.sh, depois mana, depois --seguir, e o IAORG_INTERNA_PROJETO do ambiente dele (sem a variável, a principal).
# Lido em /proc, um processo por vez, para encerrar pelo PID exato (nunca pkill -f). O da unidade fica de fora.
e_coletor_a_mao() {
  local p="/proc/$1"
  [ -O "$p" ] || return 1
  tr '\0' '\n' < "$p/cmdline" 2>/dev/null | awk '
    e == 0 { if ($0 ~ /(^|\/)interna\.sh$/) e = 1; next }
    e == 1 { if ($0 == "mana") { e = 2; next } exit }
    e == 2 && $0 ~ /^--seguir(=|$)/ { e = 3; exit }
    END { exit e == 3 ? 0 : 1 }' || return 1
  local proj
  proj="$(tr '\0' '\n' < "$p/environ" 2>/dev/null | sed -n 's/^IAORG_INTERNA_PROJETO=//p' | head -n 1)"
  [ "${proj:-$PRINCIPAL}" = "$PROJETO" ] || return 1
  ! grep -q "/$U_MANA\.service" "$p/cgroup" 2>/dev/null
}
coletores_a_mao() {
  local p pid
  for p in /proc/[0-9]*; do
    pid="${p#/proc/}"
    [ "$pid" != "$$" ] && [ "$pid" != "$BASHPID" ] || continue
    e_coletor_a_mao "$pid" && printf '%s\n' "$pid"
  done
  return 0
}
encerrar_coletores_a_mao() {
  local pid filhos f n=0
  for pid in $(coletores_a_mao); do
    e_coletor_a_mao "$pid" || continue # conferido de novo logo antes do sinal
    # O sleep (ou a leitura) em que ele estava: sem o pai, ficaria até 5 min; sai junto, também pelo PID.
    filhos="$(ps -o pid= --ppid "$pid" 2>/dev/null | tr -s ' \n' ' ' | sed 's/^ //; s/ $//')"
    kill -TERM "$pid" 2>/dev/null || continue
    for f in $filhos; do kill -TERM "$f" 2>/dev/null || true; done
    n=$((n + 1))
    diga "Coletor da mana ligado à mão encerrado: PID $pid${filhos:+ (e o filho $filhos)}."
  done
  [ "$n" -gt 0 ] || diga "Nenhum coletor da mana ligado à mão para esta instância."
  sleep 1
  for pid in $(coletores_a_mao); do diga "ATENÇÃO: o coletor ligado à mão PID $pid não saiu; encerre com: kill $pid"; done
}

rotinas_instalar() {
  [ -d "$PASTA/.git" ] && [ -f "$PASTA/.env" ] || erro "a instância $PROJETO ainda não subiu ($PASTA): rode scripts/interna.sh subir antes"
  grep -qE '^ +vigia\) ' "$PASTA/scripts/interna.sh" 2>/dev/null ||
    erro "a cópia limpa ($PASTA) ainda não tem o vigia: grave estas mudanças no ramo e rode scripts/interna.sh atualizar antes de instalar"
  local v
  for v in "$PASTA" "$PROJETO" "$(caminho_das_rotinas)" "${XDG_STATE_HOME:-x}" "${IAORG_MANA_LEITOR:-x}"; do
    texto_de_unidade "$v" || erro "a unidade do systemd não aceita sem escape o texto \"$v\" (%, \$, aspas ou barra invertida)"
  done
  command -v "$SYSTEMCTL" >/dev/null || erro "$SYSTEMCTL não encontrado"
  # Fora do ar (o app, o login ou um dos quatro contêineres) e sem a marca, o vigia subiria a instância na primeira
  # rodada, logo depois de instalar: a escolha é antes.
  if [ ! -f "$MARCA" ] && ! instancia_de_pe; then
    erro "a instância $PROJETO está fora do ar e sem a marca de parada: o vigia a subiria na primeira rodada. Escolha antes: scripts/interna.sh subir (no ar) ou scripts/interna.sh parar (parada de propósito; o vigia respeita)"
  fi
  mkdir -p "$UNIDADES_DIR"
  escrever_unidades
  # O verify lê também as outras unidades do usuário e reclama delas: da saída, só as linhas destas três.
  if command -v systemd-analyze >/dev/null; then
    local conferencia rc=0
    conferencia="$(systemd-analyze --user verify "$UNIDADES_DIR/$U_VIGIA.service" "$UNIDADES_DIR/$U_VIGIA.timer" "$UNIDADES_DIR/$U_MANA.service" 2>&1)" || rc=$?
    grep -F -e "$U_VIGIA." -e "$U_MANA." <<< "$conferencia" || true
    [ "$rc" = 0 ] || erro "o systemd recusou as unidades (acima): nada foi ligado; tire os arquivos com scripts/interna.sh rotinas tirar"
  fi
  "$SYSTEMCTL" --user daemon-reload
  "$SYSTEMCTL" --user enable --now "$U_VIGIA.timer" "$U_MANA.service"
  sleep 2
  "$SYSTEMCTL" --user is-active --quiet "$U_VIGIA.timer" || erro "o relógio do vigia não ficou ligado: systemctl --user status $U_VIGIA.timer"
  "$SYSTEMCTL" --user is-active --quiet "$U_MANA.service" ||
    erro "o coletor da mana não ficou de pé (o ligado à mão, se houver, continua): journalctl --user -u $U_MANA -n 30"
  diga "Rotinas de $PROJETO ligadas, em $UNIDADES_DIR:"
  diga "  $U_VIGIA.timer   o vigia a cada 5 min (a primeira rodada sai agora)"
  diga "  $U_MANA.service  o coletor da mana, de 5 em 5 min; reinicia sozinho"
  encerrar_coletores_a_mao
  diga "Para ver: scripts/interna.sh rotinas estado. Para tirar: scripts/interna.sh rotinas tirar."
}

rotinas_tirar() {
  travar rotinas-tirar # uma rodada do vigia que esteja agindo termina antes
  if ! rotinas_instaladas; then diga "Nenhuma rotina de $PROJETO instalada em $UNIDADES_DIR."; return 0; fi
  "$SYSTEMCTL" --user disable --now "$U_VIGIA.timer" "$U_MANA.service" >/dev/null 2>&1 || true
  "$SYSTEMCTL" --user stop "$U_VIGIA.service" >/dev/null 2>&1 || true
  rm -f -- "$UNIDADES_DIR/$U_VIGIA.service" "$UNIDADES_DIR/$U_VIGIA.timer" "$UNIDADES_DIR/$U_MANA.service"
  "$SYSTEMCTL" --user daemon-reload
  "$SYSTEMCTL" --user reset-failed "$U_VIGIA.service" "$U_MANA.service" >/dev/null 2>&1 || true
  diga "Rotinas de $PROJETO tiradas: nem vigia nem coletor da mana. A marca de parada, se houver, fica."
}

rotinas_estado() {
  diga "Rotinas de $PROJETO ($UNIDADES_DIR):"
  if rotinas_instaladas; then
    local u
    for u in "$U_VIGIA.timer" "$U_VIGIA.service" "$U_MANA.service"; do
      if [ -e "$UNIDADES_DIR/$u" ]; then
        printf '  %-34s %s, %s\n' "$u" "$("$SYSTEMCTL" --user is-enabled "$u" 2>/dev/null || echo '?')" "$("$SYSTEMCTL" --user is-active "$u" 2>/dev/null || true)"
      else
        printf '  %-34s não instalada\n' "$u"
      fi
    done
    diga "  próxima rodada do vigia: $("$SYSTEMCTL" --user show "$U_VIGIA.timer" -p NextElapseUSecRealtime --value 2>/dev/null || echo '?')"
  else
    diga "  não instaladas (scripts/interna.sh rotinas instalar)"
  fi
  if [ -f "$MARCA" ]; then diga "Marca:   $(head -n 1 "$MARCA")"; else diga "Marca:   nenhuma (o vigia cuida da instância)"; fi
  if [ -e "$TRAVA" ] && ! ( exec 8>>"$TRAVA"; flock -n 8 ); then diga "Trava:   ocupada ($(quem_trava))"; else diga "Trava:   livre"; fi
  diga "Vigia:   $(cat "$ESTADO_DIR/vigia.ultima" 2>/dev/null || echo 'nenhuma rodada ainda')"
  [ ! -s "$ESTADO_DIR/vigia.log" ] || { diga "Quando agiu ou falhou (as últimas):"; tail -n 5 "$ESTADO_DIR/vigia.log" | sed 's/^/  /'; }
  local pids; pids="$(coletores_a_mao | tr '\n' ' ' | sed 's/ $//')"
  if [ -n "$pids" ]; then diga "Coletor ligado à mão: PID $pids (o instalar o encerra)"; else diga "Coletor ligado à mão: nenhum"; fi
}

cmd_rotinas() {
  case "${1:-estado}" in
    instalar) rotinas_instalar ;;
    tirar) rotinas_tirar ;;
    estado) rotinas_estado ;;
    *) erro "uso: scripts/interna.sh rotinas instalar|tirar|estado" ;;
  esac
}

case "${1:-}" in
  subir) travar subir; tirar_marca; cmd_subir ;;
  parar) marcar_parada; travar parar; marcar_parada; cmd_parar ;;
  estado) cmd_estado ;;
  atualizar) travar atualizar; tirar_marca; cmd_atualizar ;;
  registros) shift; cmd_registros "$@" ;;
  copia) travar copia; cmd_copia ;;
  restaurar) shift; travar restaurar; cmd_restaurar "$@" ;;
  ensaio-volta) shift; cmd_ensaio_volta "$@" ;;
  remover) shift; cmd_remover "$@" ;;
  usuario-teste) shift; cmd_usuario_teste "$@" ;;
  campanha) shift; cmd_campanha "$@" ;;
  mana) shift; cmd_mana "$@" ;;
  vigia) cmd_vigia ;;
  rotinas) shift; cmd_rotinas "$@" ;;
  *) sed -n '2,29p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
