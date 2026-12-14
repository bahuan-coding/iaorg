// Teste de scripts/interna.sh sem Docker de verdade e sem tocar na interna principal. Um docker, um curl, um ss, um sleep,
// um date, um notificar e um systemctl de mentira (numa pasta à frente no PATH) simulam os quatro contêineres de um
// projeto de teste numa pasta de estado; a origem do clone, a instância, as cópias, a marca, a trava e as unidades ficam
// numa pasta temporária. O docker de mentira recusa qualquer outro projeto e nunca chama o docker de verdade.
// Confere (auditoria do item 24, 14/12/2026):
//  - parar durante um restaurar: o parar vale (a marca fica, e a instância termina parada), e o restaurar tira só a marca
//    dele;
//  - subir e parar na mesma fila, com o subir pegando a trava primeiro: o parar grava a marca de novo depois da trava;
//  - parar no meio de uma rodada do vigia (durante a segunda olhada): o vigia não sobe a instância;
//  - o Keycloak parado com o /healthz respondendo: o vigia sobe de novo; o Keycloak travado: reinicia só ele; o app
//    travado: reinicia só o app;
//  - os volumes de dados sumiram: o vigia não sobe uma instância vazia e avisa;
//  - o atualizar reinicia o coletor da mana da rotina; o instalar das rotinas recusa com o login fora e sem a marca;
//  - o estado confere a exclusão da pasta local da Arena com o próprio rclone (uma linha que só parece excluir não engana).
// Uso: node scripts/test-interna.mjs   (IAORG_TESTE_INTERNA_SH=<arquivo> testa outra versão do script)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';

let fail = 0, n = 0;
const check = (label, ok) => { n++; console.log(`${ok ? 'OK    ' : 'FALHOU'} ${label}`); if (!ok) fail++; };
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));
const raiz = path.resolve(import.meta.dirname, '..');
const SCRIPT = path.resolve(process.env.IAORG_TESTE_INTERNA_SH || path.join(raiz, 'scripts/interna.sh'));
const real = (cmd) => execFileSync('sh', ['-c', `command -v ${cmd}`], { encoding: 'utf8' }).trim();
const DATE = real('date'), SLEEP = real('sleep');
let temRclone = true;
try { real('rclone'); } catch { temRclone = false; }

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-teste-interna-'));
const PROJETO = 'iaorg-teste-interna';
const d = (...p) => path.join(tmp, ...p);
const BIN = d('bin'), STUB = d('stub'), ORIGEM = d('origem'), TRABALHO = d('trabalho'), PASTA = d('instancia');
const CASA = d('casa'), UNIDADES = d('unidades'), COPIAS = d('copias'), ESTADO = d('estado');
const ESTADO_DIR = path.join(ESTADO, 'iaorg-interna', PROJETO);
const MARCA = path.join(ESTADO_DIR, 'parada-de-proposito');
for (const p of [BIN, STUB, path.join(STUB, 'c'), path.join(STUB, 'v'), CASA, UNIDADES, COPIAS, ESTADO, path.join(TRABALHO, 'scripts')]) fs.mkdirSync(p, { recursive: true });

// ---------------- os dublês ----------------
const escrever = (nome, texto) => fs.writeFileSync(path.join(BIN, nome), texto, { mode: 0o755 });
// O docker: o estado de cada contêiner num arquivo (running, exited, paused, created; sem arquivo, sem contêiner), os
// volumes como arquivos. "up" cria os volumes, como o Compose. Uma pausa marcada (pausar-em: um trecho dos argumentos)
// segura a chamada até o teste mandar continuar.
escrever('docker', `#!/usr/bin/env bash
S="\${IAORG_TESTE_STUB:?}"; P="\${IAORG_TESTE_PROJETO:?}"
printf '%s\\n' "$*" >> "$S/docker.log"
if [ -f "$S/pausar-em" ]; then
  padrao="$(cat "$S/pausar-em")"
  case "$*" in *"$padrao"*) rm -f "$S/pausar-em"; : > "$S/pausado"; i=0; while [ ! -e "$S/continuar" ] && [ $i -lt 1200 ]; do ${SLEEP} 0.05; i=$((i + 1)); done; rm -f "$S/continuar" ;; esac
fi
SERVICOS="postgres keycloak iaorg portaria"
st() { cat "$S/c/$1" 2>/dev/null || true; }
por() { printf '%s\\n' "$2" > "$S/c/$1"; }
svc() { case "$1" in id-*) echo "\${1#id-}" ;; "$P-portaria") echo portaria ;; "$P") echo iaorg ;; *) echo "" ;; esac; }
case "$1" in
  info) [ -e "$S/docker-fora" ] && exit 1; [ "\${2:-}" = --format ] && echo "$S"; exit 0 ;;
  compose)
    shift
    if [ "$1" != -p ] || [ "$2" != "$P" ]; then echo "docker de mentira: projeto recusado ($2)" >&2; exit 99; fi
    shift 2
    while [ $# -gt 0 ]; do case "$1" in --project-directory|-f) shift 2 ;; *) break ;; esac; done
    sub="$1"; shift
    case "$sub" in
      ps)
        alvo=""; pula=0
        for a in "$@"; do if [ "$pula" = 1 ]; then pula=0; continue; fi; case "$a" in --format) pula=1 ;; -*) ;; *) alvo="$a" ;; esac; done
        for s in $SERVICOS; do { [ -z "$alvo" ] || [ "$alvo" = "$s" ]; } && [ -n "$(st "$s")" ] && echo "id-$s"; done; exit 0 ;;
      up)
        semstart=0; lista=""
        for a in "$@"; do case "$a" in --no-start) semstart=1 ;; -*) ;; *) lista="$lista $a" ;; esac; done
        [ -n "$lista" ] || lista="$SERVICOS"
        : > "$S/v/\${P}_pg-data"; : > "$S/v/\${P}_iaorg-data"
        for s in $lista; do if [ "$semstart" = 1 ]; then [ -n "$(st "$s")" ] || por "$s" created; else por "$s" running; fi; done; exit 0 ;;
      stop)
        lista=""; for a in "$@"; do case "$a" in -*) ;; *) lista="$lista $a" ;; esac; done
        [ -n "$lista" ] || lista="$SERVICOS"
        for s in $lista; do [ -z "$(st "$s")" ] || por "$s" exited; done; exit 0 ;;
      exec)
        case "$*" in
          *pg_dump*) cat "$S/dump.sql" ;;
          *pg_isready*) [ "$(st postgres)" = running ] ;;
          *) cat > /dev/null ;;
        esac ;;
      config) echo '{}' ;;
      down) rm -f "$S/c/"*; case " $* " in *" -v "*) rm -f "$S/v/"* ;; esac ;;
      *) exit 0 ;;
    esac ;;
  inspect)
    shift; f=""; if [ "$1" = -f ]; then f="$2"; shift 2; fi
    for id in "$@"; do
      s="$(svc "$id")"; e="$(st "$s")"
      { [ -n "$s" ] && [ -n "$e" ]; } || exit 1
      case "$f" in
        *State.Status*) echo "$e" ;;
        *State.StartedAt*) echo 2026-01-01T00:00:00Z ;;
        "") echo '[{"Config":{"Env":[]}}]' ;;
        *) echo "" ;;
      esac
    done ;;
  image) exit 0 ;;
  volume)
    case "$2" in
      inspect) shift 2; for v in "$@"; do [ -e "$S/v/$v" ] || exit 1; done ;;
      ls) ls "$S/v" ;;
      rm) shift 2; for v in "$@"; do rm -f "$S/v/$v"; done ;;
    esac ;;
  run) for a in "$@"; do [ "$a" = -i ] && cat > /dev/null; done; exit 0 ;;
  exec)
    shift; [ "$1" = -i ] && { shift; cat > /dev/null; }
    s="$(svc "$1")"; shift
    [ "$(st "$s")" = running ] || exit 1
    case "$*" in *wget*healthz*) [ -e "$S/travado-$s" ] && exit 1; echo '{"ok":true}' ;; *) echo '0||' ;; esac ;;
  restart) s="$(svc "\${@: -1}")"; rm -f "$S/travado-$s"; por "$s" running ;;
  unpause) s="$(svc "$2")"; por "$s" running ;;
  *) exit 0 ;;
esac
`);
// O curl: o app responde (pela portaria) com o app e a portaria de pé e destravados; o login, com o Keycloak e o banco.
escrever('curl', `#!/usr/bin/env bash
S="\${IAORG_TESTE_STUB:?}"
url=""; for a in "$@"; do case "$a" in http://*) url="$a" ;; esac; done
printf '%s\\n' "$url" >> "$S/curl.log"
st() { cat "$S/c/$1" 2>/dev/null || true; }
ok() { for s in "$@"; do [ "$(st "$s")" = running ] && [ ! -e "$S/travado-$s" ] || return 1; done; }
case "$url" in
  */healthz) ok iaorg portaria && { echo '{"ok":true}'; exit 0; } ;;
  */portaria/saude) ok portaria && { echo '{"ok":true}'; exit 0; } ;;
  */.well-known/openid-configuration) ok keycloak postgres && { echo '{}'; exit 0; } ;;
esac
exit 7
`);
// O sleep: imediato. "sleep 10" (a segunda olhada do vigia) para quando o teste pede (pausar-sono) e espera "acordar".
escrever('sleep', `#!/usr/bin/env bash
S="\${IAORG_TESTE_STUB:?}"
if [ "\${1:-}" = 10 ] && [ -e "$S/pausar-sono" ]; then rm -f "$S/pausar-sono"; : > "$S/dormindo"; i=0; while [ ! -e "$S/acordar" ] && [ $i -lt 1200 ]; do ${SLEEP} 0.05; i=$((i + 1)); done; rm -f "$S/acordar"; fi
exit 0
`);
// O date: o de verdade. Com pausar-date, a primeira chamada com o formato da trava ('+%d/%m %H:%M:%S', logo depois de
// pegá-la) para até "date-continuar": quem pegou a trava fica com ela, antes de tirar a marca.
escrever('date', `#!/usr/bin/env bash
S="\${IAORG_TESTE_STUB:?}"
if [ "$*" = '+%d/%m %H:%M:%S' ] && mv "$S/pausar-date" "$S/date-pausado" 2>/dev/null; then i=0; while [ ! -e "$S/date-continuar" ] && [ $i -lt 1200 ]; do ${SLEEP} 0.05; i=$((i + 1)); done; rm -f "$S/date-continuar"; fi
exec ${DATE} "$@"
`);
escrever('ss', '#!/bin/sh\nexit 0\n');
escrever('notificar', `#!/bin/sh\nprintf '%s\\n' "$*" >> "\${IAORG_TESTE_STUB:?}/notificar.log"\n`);
escrever('systemctl', `#!/bin/sh\nprintf '%s\\n' "$*" >> "\${IAORG_TESTE_STUB:?}/systemctl.log"\ncase "$*" in *is-active*|*is-enabled*) echo active ;; esac\nexit 0\n`);

// ---------------- a origem (um ramo pequeno, com o mínimo que o vigia confere) e a pasta de trabalho ----------------
const git = (cwd, ...a) => execFileSync('git', ['-C', cwd, '-c', 'user.name=Teste', '-c', 'user.email=teste@exemplo.invalid', '-c', 'commit.gpgsign=false', ...a], { stdio: 'ignore', env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' } });
fs.mkdirSync(path.join(ORIGEM, 'server'), { recursive: true });
fs.mkdirSync(path.join(ORIGEM, 'public'), { recursive: true });
fs.mkdirSync(path.join(ORIGEM, 'scripts'), { recursive: true });
fs.writeFileSync(path.join(ORIGEM, 'server/x.js'), '// teste\n');
fs.writeFileSync(path.join(ORIGEM, 'public/x.js'), '// teste\n');
fs.writeFileSync(path.join(ORIGEM, 'docker-compose.yml'), 'services: {}\n');
fs.writeFileSync(path.join(ORIGEM, 'docker-compose.interna.yml'), 'services: {}\n');
fs.copyFileSync(SCRIPT, path.join(ORIGEM, 'scripts/interna.sh'));
git(ORIGEM, 'init', '-q', '-b', 'teste'); git(ORIGEM, 'add', '-A'); git(ORIGEM, 'commit', '-q', '-m', 'origem do teste');
fs.copyFileSync(SCRIPT, path.join(TRABALHO, 'scripts/interna.sh'));
fs.chmodSync(path.join(TRABALHO, 'scripts/interna.sh'), 0o755);

const ENV = {
  PATH: `${BIN}${path.delimiter}${process.env.PATH}`, HOME: CASA, XDG_STATE_HOME: ESTADO, XDG_CONFIG_HOME: path.join(CASA, '.config'),
  LANG: process.env.LANG || 'C.UTF-8', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  IAORG_TESTE_STUB: STUB, IAORG_TESTE_PROJETO: PROJETO,
  IAORG_INTERNA_PROJETO: PROJETO, IAORG_INTERNA_PASTA: PASTA, IAORG_INTERNA_PORTA: '39911', IAORG_INTERNA_PORTA_KC: '39912',
  IAORG_INTERNA_COPIAS_DIR: COPIAS, IAORG_ORIGEM: ORIGEM, IAORG_RAMO: 'teste',
  IAORG_ROTINAS_DIR: UNIDADES, IAORG_ROTINAS_SYSTEMCTL: path.join(BIN, 'systemctl'),
  IAORG_CAMPANHA_ORIGEM: d('fonte/GitHub/iaorg/public/arena/local'),
};
// O systemd-analyze de verdade confere as unidades do instalar, e pede a pasta de execução do usuário. Sem ela (numa
// máquina sem sessão de usuário), um dublê que aceita tudo: o teste fica com o resto do instalar.
if (process.env.XDG_RUNTIME_DIR && fs.existsSync(process.env.XDG_RUNTIME_DIR)) ENV.XDG_RUNTIME_DIR = process.env.XDG_RUNTIME_DIR;
else escrever('systemd-analyze', '#!/bin/sh\nexit 0\n');
const qual = execFileSync('sh', ['-c', 'command -v docker'], { encoding: 'utf8', env: ENV }).trim();
if (qual !== path.join(BIN, 'docker')) { console.error(`o docker do teste não é o de mentira (${qual}): parei antes de rodar qualquer coisa`); process.exit(2); }

/** Roda o script. Devolve { saida, codigo, pronto } (pronto: a promessa do fim) e vai juntando a saída. */
function rodar(...args) {
  const r = { saida: '', codigo: null };
  const p = spawn('bash', [path.join(TRABALHO, 'scripts/interna.sh'), ...args], { env: ENV, cwd: tmp });
  p.stdout.on('data', (c) => { r.saida += c; });
  p.stderr.on('data', (c) => { r.saida += c; });
  r.pronto = new Promise((ok) => p.on('close', (c) => { r.codigo = c; ok(r); }));
  return r;
}
const rodarAteOFim = (...args) => rodar(...args).pronto;
async function esperarQue(fn, ms = 30_000) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return true; await dormir(50); } return false; }
const existe = (f) => fs.existsSync(path.join(STUB, f));
const toque = (f, texto = '') => fs.writeFileSync(path.join(STUB, f), texto);
const estados = () => Object.fromEntries(['postgres', 'keycloak', 'iaorg', 'portaria'].map((s) => [s, fs.existsSync(path.join(STUB, 'c', s)) ? fs.readFileSync(path.join(STUB, 'c', s), 'utf8').trim() : '']));
const todos = (e) => Object.values(estados()).every((x) => x === e);
const por = (s, e) => (e ? fs.writeFileSync(path.join(STUB, 'c', s), `${e}\n`) : fs.rmSync(path.join(STUB, 'c', s), { force: true }));
const marca = () => (fs.existsSync(MARCA) ? fs.readFileSync(MARCA, 'utf8').trim() : null);
const linhasDoDocker = () => (fs.existsSync(path.join(STUB, 'docker.log')) ? fs.readFileSync(path.join(STUB, 'docker.log'), 'utf8').split('\n').filter(Boolean) : []);
const ups = (desde) => linhasDoDocker().slice(desde).filter((l) => /^compose .* up( |$)/.test(l) && !/--no-start/.test(l)).length;
const vigiaLog = () => (fs.existsSync(path.join(ESTADO_DIR, 'vigia.log')) ? fs.readFileSync(path.join(ESTADO_DIR, 'vigia.log'), 'utf8') : '');
const limparVigiaLog = () => fs.rmSync(path.join(ESTADO_DIR, 'vigia.log'), { force: true });
const deDentro = (r) => r.saida.replace(/\s+/g, ' ').slice(-400);
// Cada caso do vigia começa do mesmo lugar: nada travado, sem a marca, os quatro de pé (pelo subir).
async function dePe() {
  for (const f of fs.readdirSync(STUB)) if (f.startsWith('travado-')) fs.rmSync(path.join(STUB, f));
  await rodarAteOFim('subir');
  limparVigiaLog();
}

// Um teste preso (uma pausa que ninguém soltou) não segura a máquina: os dublês desistem de esperar em 60 s, e o teste
// inteiro em 4 min.
setTimeout(() => { console.log('FALHOU o teste passou de 4 minutos'); process.exit(1); }, 240_000).unref();
try {
  // ---------------- 0. o básico: subir, parar com a marca, o vigia respeita a marca, subir tira a marca ----------------
  const s0 = await rodarAteOFim('subir');
  check(`subir: a instância de teste fica de pé (código ${s0.codigo})`, s0.codigo === 0 && todos('running') && /No ar/.test(s0.saida) || (console.log('   ', deDentro(s0)), false));
  const p0 = await rodarAteOFim('parar');
  check('parar: grava a marca e para os quatro', p0.codigo === 0 && /^parada de propósito/.test(marca() || '') && todos('exited'));
  const n0 = linhasDoDocker().length;
  const v0 = await rodarAteOFim('vigia');
  check('vigia com a marca: nada a fazer, nada sobe', v0.codigo === 0 && /nada a fazer: parada de propósito/.test(v0.saida) && ups(n0) === 0 && todos('exited'));
  const s1 = await rodarAteOFim('subir');
  check('subir de novo tira a marca', s1.codigo === 0 && marca() === null && todos('running'));

  // ---------------- 1. parar durante um restaurar ----------------
  {
    // uma cópia pequena: o dump do banco (o mesmo que o banco "devolve" depois), os dados, o .env e o commit
    const copia = path.join(COPIAS, '2026-12-14-000000');
    fs.mkdirSync(copia, { recursive: true });
    const dump = '-- dump de teste\nCREATE TABLE x ();\n';
    fs.writeFileSync(path.join(STUB, 'dump.sql'), dump);
    fs.writeFileSync(path.join(copia, 'keycloak.sql.gz'), execFileSync('gzip', ['-c'], { input: dump }));
    fs.writeFileSync(path.join(copia, 'iaorg-data.tar.gz'), execFileSync('gzip', ['-c'], { input: 'dados de teste\n' }));
    fs.copyFileSync(path.join(PASTA, '.env'), path.join(copia, 'env'));
    fs.writeFileSync(path.join(copia, 'commit.txt'), `${'a'.repeat(40)} teste\n`);
    // sem os volumes, o restaurar não faz a cópia de antes da volta (que pede o banco e o app de verdade)
    const semVolumes = () => { for (const v of fs.readdirSync(path.join(STUB, 'v'))) fs.rmSync(path.join(STUB, 'v', v)); };
    semVolumes();
    toque('pausar-em', 'stop keycloak iaorg portaria');
    const rest = rodar('restaurar', copia);
    const pausou = await esperarQue(() => existe('pausado'));
    const marcaDoRestaurar = marca();
    const parar = rodar('parar');
    const esperou = await esperarQue(() => /Esperando outra operação/.test(parar.saida));
    const marcaDoParar = marca();
    toque('continuar');
    await rest.pronto; await parar.pronto;
    check(`parar durante o restaurar: o restaurar segura a trava com a marca dele ("${(marcaDoRestaurar || '').slice(0, 18)}…"), e o parar grava a dele e espera`,
      pausou && esperou && /^restaurar em curso/.test(marcaDoRestaurar || '') && /^parada de propósito/.test(marcaDoParar || ''));
    const ultimaCompose = linhasDoDocker().filter((l) => l.startsWith('compose ')).at(-1) || '';
    check(`parar durante o restaurar: os dois terminam bem (${rest.codigo}, ${parar.codigo}); o restaurar mantém a marca do parar, e o parar para tudo depois, com a marca`,
      rest.codigo === 0 && parar.codigo === 0 && /Marca de parada de propósito mantida/.test(rest.saida) && /^parada de propósito/.test(marca() || '') && todos('exited') && /^compose .* stop$/.test(ultimaCompose)
      || (console.log('   restaurar:', deDentro(rest), '\n    parar:', deDentro(parar), '\n    marca:', marca(), estados()), false));
    const n1 = linhasDoDocker().length;
    const v1 = await rodarAteOFim('vigia');
    check('depois disso, o vigia respeita a marca: nada sobe', /nada a fazer: parada de propósito/.test(v1.saida) && ups(n1) === 0 && todos('exited'));
    // e o restaurar sozinho, sem parar no meio, tira a marca dele no fim
    semVolumes();
    const rest2 = await rodarAteOFim('restaurar', copia);
    check('restaurar sem parar no meio: tira a marca dele no fim, e a instância fica de pé', rest2.codigo === 0 && marca() === null && todos('running') && /Marca de parada de propósito tirada/.test(rest2.saida) || (console.log('   ', deDentro(rest2)), false));
  }

  // ---------------- 2. subir e parar na mesma fila, com o subir pegando a trava primeiro ----------------
  {
    toque('pausar-date');
    const sub = rodar('subir');
    const pegou = await esperarQue(() => existe('date-pausado'));
    const parar = rodar('parar');
    const esperou = await esperarQue(() => /Esperando outra operação/.test(parar.saida));
    const marcaNaFila = marca();
    toque('date-continuar');
    await sub.pronto; await parar.pronto;
    check(`subir e parar na fila: o subir pega a trava primeiro e tira a marca que o parar gravou ao chegar (${pegou && esperou && /^parada/.test(marcaNaFila || '') && /Marca de parada de propósito tirada/.test(sub.saida)})`,
      pegou && esperou && /^parada de propósito/.test(marcaNaFila || '') && /Marca de parada de propósito tirada/.test(sub.saida));
    check(`subir e parar na fila: o parar, depois do subir, grava a marca de novo e para (${sub.codigo}, ${parar.codigo}; marca: ${marca() ? 'sim' : 'não'})`,
      sub.codigo === 0 && parar.codigo === 0 && /^parada de propósito/.test(marca() || '') && todos('exited'));
    fs.rmSync(path.join(STUB, 'date-pausado'), { force: true });
  }

  // ---------------- 3. parar no meio de uma rodada do vigia ----------------
  {
    await rodarAteOFim('subir');
    por('iaorg', 'exited'); // o app caiu: o vigia vai querer subir de novo
    limparVigiaLog();
    toque('pausar-sono');
    const n3 = linhasDoDocker().length;
    const vig = rodar('vigia');
    const dormiu = await esperarQue(() => existe('dormindo'));
    const parar = rodar('parar');
    const esperou = await esperarQue(() => /Esperando outra operação/.test(parar.saida));
    toque('acordar');
    await vig.pronto; await parar.pronto;
    fs.rmSync(path.join(STUB, 'dormindo'), { force: true });
    check(`parar durante a segunda olhada do vigia: o vigia vê a marca antes de agir e não sobe nada (${dormiu && esperou}; ups do vigia: ${ups(n3)})`,
      dormiu && esperou && /chegou durante a rodada/.test(vig.saida) && !/agiu/.test(vigiaLog()) && ups(n3) === 0 || (console.log('   vigia:', deDentro(vig)), false));
    check('parar durante a rodada: o parar termina com a marca e tudo parado', parar.codigo === 0 && /^parada de propósito/.test(marca() || '') && todos('exited'));
  }

  // ---------------- 4. o vigia com o /healthz respondendo, mas o login fora ----------------
  {
    await dePe();
    por('keycloak', 'exited');
    const v = await rodarAteOFim('vigia');
    check(`Keycloak parado com o /healthz respondendo: o vigia sobe de novo e o login volta (${v.saida.match(/(ok|agiu|FALHOU)[^\n]*/)?.[0]?.slice(0, 90)})`,
      v.codigo === 0 && /agiu: fora do ar \(keycloak exited\); subir de novo/.test(vigiaLog()) && todos('running'));
    await dePe();
    toque('travado-keycloak');
    const v2 = await rodarAteOFim('vigia');
    check('Keycloak de pé e travado: o vigia reinicia só ele', v2.codigo === 0 && /agiu: .*reiniciar só o Keycloak/.test(vigiaLog()) && /restart -t 10 id-keycloak/.test(linhasDoDocker().join('\n')) && !existe('travado-keycloak'));
    await dePe();
    por('postgres', 'exited');
    const v3 = await rodarAteOFim('vigia');
    check('banco parado: o vigia sobe de novo', v3.codigo === 0 && /agiu: fora do ar \(postgres exited\)/.test(vigiaLog()) && todos('running'));
    await dePe();
    toque('travado-iaorg');
    const v4 = await rodarAteOFim('vigia');
    check('app travado: o vigia reinicia só o app (como antes)', v4.codigo === 0 && /agiu: .*reiniciar só o app/.test(vigiaLog()) && !existe('travado-iaorg'));
    await dePe();
    const v5 = await rodarAteOFim('vigia');
    check('tudo de pé: o vigia só anota ok, não age nem avisa', v5.codigo === 0 && /ok: os quatro contêineres de pé/.test(v5.saida) && !vigiaLog());
  }

  // ---------------- 5. os volumes de dados sumiram ----------------
  {
    for (const s of ['postgres', 'keycloak', 'iaorg', 'portaria']) por(s, null);
    for (const v of fs.readdirSync(path.join(STUB, 'v'))) fs.rmSync(path.join(STUB, 'v', v));
    limparVigiaLog();
    fs.rmSync(path.join(STUB, 'notificar.log'), { force: true });
    const n5 = linhasDoDocker().length;
    const v = await rodarAteOFim('vigia');
    const aviso = fs.existsSync(path.join(STUB, 'notificar.log')) ? fs.readFileSync(path.join(STUB, 'notificar.log'), 'utf8') : '';
    check(`sem os volumes de dados: o vigia não sobe uma instância vazia (ups ${ups(n5)}, volumes ${fs.readdirSync(path.join(STUB, 'v')).length}) e avisa no nível atenção`,
      v.codigo !== 0 && /FALHOU: .*sem os volumes de dados.*não subo uma instância vazia/.test(vigiaLog()) && ups(n5) === 0 && fs.readdirSync(path.join(STUB, 'v')).length === 0 && /--nivel atencao/.test(aviso));
  }

  // ---------------- 6. o atualizar reinicia o coletor da mana da rotina ----------------
  {
    await dePe();
    fs.writeFileSync(path.join(UNIDADES, `${PROJETO}-mana.service`), '# unidade de teste\n');
    fs.writeFileSync(path.join(ORIGEM, 'server/x.js'), '// teste, commit novo\n');
    git(ORIGEM, 'commit', '-q', '-am', 'commit novo');
    fs.rmSync(path.join(STUB, 'systemctl.log'), { force: true });
    const a = await rodarAteOFim('atualizar');
    const sc = fs.existsSync(path.join(STUB, 'systemctl.log')) ? fs.readFileSync(path.join(STUB, 'systemctl.log'), 'utf8') : '';
    check(`atualizar: anda a cópia limpa e reinicia o coletor da mana (${sc.trim().split('\n').at(-1) || 'nenhuma chamada'})`,
      a.codigo === 0 && sc.includes(`--user try-restart ${PROJETO}-mana.service`) && /Coletor da mana .* reiniciado/.test(a.saida) || (console.log('   ', deDentro(a)), false));
    fs.rmSync(path.join(UNIDADES, `${PROJETO}-mana.service`));
    fs.rmSync(path.join(STUB, 'systemctl.log'), { force: true });
    const a2 = await rodarAteOFim('atualizar');
    check('atualizar sem a rotina instalada: não chama o systemctl', a2.codigo === 0 && !fs.existsSync(path.join(STUB, 'systemctl.log')));
  }

  // ---------------- 6b. o instalar das rotinas: a escolha vem antes, também com o login fora ----------------
  {
    await dePe();
    por('keycloak', 'exited');
    fs.rmSync(path.join(STUB, 'systemctl.log'), { force: true });
    const recusa = await rodarAteOFim('rotinas', 'instalar');
    check('rotinas instalar com o login fora e sem a marca: recusa (o vigia subiria na primeira rodada) e não liga nada',
      recusa.codigo !== 0 && /fora do ar e sem a marca/.test(recusa.saida) && !fs.existsSync(path.join(STUB, 'systemctl.log')) && !fs.existsSync(path.join(UNIDADES, `${PROJETO}-vigia.timer`)));
    await dePe();
    const inst = await rodarAteOFim('rotinas', 'instalar');
    const sc = fs.existsSync(path.join(STUB, 'systemctl.log')) ? fs.readFileSync(path.join(STUB, 'systemctl.log'), 'utf8') : '';
    check(`rotinas instalar com tudo de pé: escreve as três unidades e as liga (${inst.codigo})`,
      inst.codigo === 0 && ['vigia.timer', 'vigia.service', 'mana.service'].every((u) => fs.existsSync(path.join(UNIDADES, `${PROJETO}-${u}`))) && sc.includes(`--user enable --now ${PROJETO}-vigia.timer ${PROJETO}-mana.service`)
      || (console.log('   ', deDentro(inst)), false));
    const tirar = await rodarAteOFim('rotinas', 'tirar');
    check('rotinas tirar: apaga as três unidades', tirar.codigo === 0 && !fs.readdirSync(UNIDADES).some((f) => f.startsWith(PROJETO)));
  }

  // ---------------- 7. o estado confere a exclusão da pasta local da Arena com o rclone ----------------
  if (!temRclone) {
    check('estado e a exclusão da pasta local: sem o rclone nesta máquina, o estado diz que não conferiu', /não conferi se a pasta local da Arena/.test((await rodarAteOFim('estado')).saida));
  } else {
    const conf = path.join(CASA, '.config/hd-sync');
    fs.mkdirSync(conf, { recursive: true });
    fs.mkdirSync(path.join(ENV.IAORG_CAMPANHA_ORIGEM, 'nossa-partida'), { recursive: true });
    fs.writeFileSync(path.join(ENV.IAORG_CAMPANHA_ORIGEM, 'nossa-partida/elenco-real.json'), '{}');
    fs.writeFileSync(path.join(conf, 'backup-sources.txt'), `# origem<TAB>destino\n${d('fonte')}\tcode\n`);
    const AVISO = /ATENÇÃO: a pasta local da Arena/;
    const casos = [
      ['public/arena/local/**', false], ['/public/arena/local/**', true], ['iaorg/public/arena/local', true], ['public/arena/local/*', true],
      ['GitHub/iaorg/public/arena/local/**', false], ['', true],
    ];
    const errados = [];
    for (const [linha, avisa] of casos) {
      fs.writeFileSync(path.join(conf, 'backup-excludes.txt'), `.git/**\nnode_modules/**\n${linha}\n`);
      const e = await rodarAteOFim('estado');
      if (e.codigo !== 0 || AVISO.test(e.saida) !== avisa) errados.push(`"${linha || '(nenhuma)'}": ${AVISO.test(e.saida) ? 'avisou' : 'não avisou'} (código ${e.codigo})`);
    }
    check(`estado: avisa quando a linha só parece excluir a pasta local da Arena, e fica quieto quando ela exclui de verdade (${casos.length} casos, conferidos com o rclone)${errados.length ? `: ${errados.join('; ')}` : ''}`, !errados.length);
    fs.writeFileSync(path.join(conf, 'backup-sources.txt'), `${d('outra-origem')}\tcode\n`);
    fs.mkdirSync(d('outra-origem'), { recursive: true });
    fs.writeFileSync(path.join(conf, 'backup-excludes.txt'), '\n');
    check('estado: pasta local fora das origens da rotina, sem aviso', !AVISO.test((await rodarAteOFim('estado')).saida));
  }
} finally {
  // o que tiver ficado de pé (uma pausa esquecida) não segura o teste
  for (const f of ['continuar', 'acordar', 'date-continuar']) try { toque(f); } catch { /* a pasta já saiu */ }
}

if (fail) console.log(`\nA pasta do teste fica para conferir: ${tmp}`);
else fs.rmSync(tmp, { recursive: true, force: true });
console.log(fail ? `\n${fail} de ${n} verificação(ões) falharam` : `\nTudo certo (${n} verificações).`);
process.exit(fail ? 1 : 0);
