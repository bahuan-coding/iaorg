#!/usr/bin/env bash
# Versão interna do IAORG nesta máquina: com login, presa em 127.0.0.1, publicada por Git.
#
#   scripts/interna.sh subir          clona o ramo (1ª vez), gera o .env e sobe (constrói a imagem só se faltar)
#   scripts/interna.sh parar          para os contêineres (dados ficam nos volumes)
#   scripts/interna.sh estado         contêineres, saúde, commit no ar, portas e última cópia
#   scripts/interna.sh atualizar      anda a cópia limpa até o último commit do ramo e recria o app
#   scripts/interna.sh registros [serviço] [-f]   últimas linhas dos registros
#   scripts/interna.sh copia          guarda banco, dados, .env e a impressão digital em /hd/backup/iaorg-interna/
#   scripts/interna.sh restaurar PASTA  volta uma cópia nesta instância (antes, guarda o estado atual)
#   scripts/interna.sh ensaio-volta [PASTA] [--manter]  restaura a cópia numa instância de teste e confere
#   scripts/interna.sh usuario-teste [e-mail]  cria (ou renova) um usuário de teste só local no Keycloak
#   scripts/interna.sh campanha [--empresa=id|nome]  põe a nossa partida (a pasta local, fora do git) no volume da
#                                     interna, como campanha da empresa; só a portaria a entrega, com sessão
#   scripts/interna.sh campanha --tirar  tira a campanha do volume
#   scripts/interna.sh mana [--seguir[=segundos]]  lê a fração do orçamento (claude-orcamento --linha) e guarda só ela
#   scripts/interna.sh remover --sim  apaga uma instância de TESTE (contêineres, volumes e pasta)
#
# A imagem guarda o Node e as dependências; o código (server/ e public/) vem de uma cópia limpa do ramo,
# montado só para leitura, nunca da pasta de trabalho: o que está em obra não vai para o ar sem passar pelo Git.
# Na frente do app fica a portaria (docker-compose.interna.yml): a campanha interna, a moldura /arena e os ajustes.
# Variáveis opcionais: IAORG_INTERNA_PASTA, IAORG_INTERNA_PROJETO, IAORG_INTERNA_PORTA, IAORG_INTERNA_PORTA_KC,
# IAORG_INTERNA_COPIAS_DIR, IAORG_ORIGEM, IAORG_RAMO, IAORG_COPIAS (quantas cópias guardar), IAORG_INTERNA_ESPACO_GB,
# IAORG_CAMPANHA_ORIGEM (a pasta local da Arena), IAORG_MANA_LEITOR (o comando que dá a linha do orçamento).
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

cmd_parar() { dc stop; diga "Parado. Os dados continuam nos volumes. Para voltar: scripts/interna.sh subir"; }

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
# sem exclusão que a tire: sobe sem cifra a cada hora. Compara por inode (a pasta dos repositórios é montada em dois
# lugares). Tirar é decisão do dono (docs/arena/INTERNA.md, "O que fica só nesta máquina").
pasta_local_vai_para_a_nuvem() {
  local fontes="$HOME/.config/hd-sync/backup-sources.txt" excl="$HOME/.config/hd-sync/backup-excludes.txt"
  local local_arena="${IAORG_CAMPANHA_ORIGEM:-$AQUI/public/arena/local}" origem o d
  [ -f "$fontes" ] && [ -d "$local_arena" ] || return 1
  { grep -vE '^[[:space:]]*(#|$)' "$excl" 2>/dev/null || true; } | grep -qE '(^|/)public/arena/local(/|$)' && return 1
  while IFS=$'\t' read -r origem _; do
    case "$origem" in ''|'#'*) continue ;; esac
    o="${origem/#\~/$HOME}"
    [ -d "$o" ] || continue
    d="$local_arena"
    while [ -n "$d" ] && [ "$d" != / ] && [ "$d" != . ]; do
      [ "$d" -ef "$o" ] && return 0
      d="$(dirname "$d")"
    done
  done < "$fontes"
  return 1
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
  if pasta_local_vai_para_a_nuvem; then
    diga "ATENÇÃO: a pasta local da Arena (a campanha, com os nomes reais) está numa origem da rotina de cópia em nuvem desta"
    diga "         máquina, sem exclusão: sobe sem cifra a cada hora. Tirar é decisão do dono (docs/arena/INTERNA.md)."
  fi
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

# Apaga uma instância de TESTE: contêineres, volumes e a pasta. A principal nunca.
cmd_remover() {
  [ "$PROJETO" != "$PRINCIPAL" ] || erro "a instância principal não se apaga por aqui. Para parar: scripts/interna.sh parar"
  [ "${1:-}" = "--sim" ] || erro "isto apaga a instância de teste $PROJETO, com os dados dela e a pasta $PASTA. Para confirmar: remover --sim"
  if [ -d "$PASTA/.git" ]; then dc down -v --remove-orphans >/dev/null 2>&1 || true; fi
  # Sobras sem a pasta (ensaio interrompido): só o que tem o rótulo deste projeto.
  docker ps -a -q --filter "label=com.docker.compose.project=$PROJETO" | xargs -r docker rm -f >/dev/null
  docker volume ls -q --filter "label=com.docker.compose.project=$PROJETO" | xargs -r docker volume rm >/dev/null
  docker network ls -q --filter "label=com.docker.compose.project=$PROJETO" | xargs -r docker network rm >/dev/null
  case "$PASTA" in /hd/home/obra/iaorg-interna-*) rm -rf -- "$PASTA" ;; *) diga "Pasta $PASTA mantida (fora de /hd/home/obra/iaorg-interna-*)." ;; esac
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
  contas="$(sed -nE 's/.*[·|] *([0-9]+) contas *[·|].*/\1/p' <<< "$linha" | head -n 1)"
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

case "${1:-}" in
  subir) cmd_subir ;;
  parar) cmd_parar ;;
  estado) cmd_estado ;;
  atualizar) cmd_atualizar ;;
  registros) shift; cmd_registros "$@" ;;
  copia) cmd_copia ;;
  restaurar) shift; cmd_restaurar "$@" ;;
  ensaio-volta) shift; cmd_ensaio_volta "$@" ;;
  remover) shift; cmd_remover "$@" ;;
  usuario-teste) shift; cmd_usuario_teste "$@" ;;
  campanha) shift; cmd_campanha "$@" ;;
  mana) shift; cmd_mana "$@" ;;
  *) sed -n '2,26p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
