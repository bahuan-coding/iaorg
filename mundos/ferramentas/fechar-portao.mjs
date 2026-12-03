// O botão de emergência (AR-PUBL-004): fecha o portão do site público em um commit e confere que saiu a página vazia.
//
//   node mundos/ferramentas/fechar-portao.mjs --motivo="<por quê, sem nome de pessoa>"
//       escreve mundos/portao.json fechado nesta cópia, monta (node mundos/build.mjs) e confere que sai só a página
//       vazia; imprime os comandos de git. Não grava nada no git.
//   node mundos/ferramentas/fechar-portao.mjs --motivo="…" --enviar [--remoto=<nome>] [--site=<endereço>]
//       o botão inteiro: busca a ponta do ramo DO SITE no remoto, grava em cima dela um commit que muda SÓ
//       mundos/portao.json e envia. Não mexe no ramo local, não leva nenhum outro commit local e não toca na cópia de
//       trabalho; se alguém enviar no meio, tenta de novo (até três vezes). Depois espera a página vazia no endereço do
//       site (no máximo 2 minutos; passado isso, mostra o plano B na tela).
//   --repo=<pasta>   o repositório onde agir (o padrão é este; o ensaio usa um repositório de mentira)
//
// O ramo e o site são fixos (mundos/publica.json, "site": o ramo ligado ao site e o endereço), e não o ramo em que a
// cópia está: rodado de uma cópia de outra equipe, o botão fecha o site do mesmo jeito. --ramo com outro ramo é
// recusado. Um remoto só recebe o fechamento se a ponta dele, nesse ramo, é o site (a publica.json de lá diz o mesmo
// ramo; o endereço que vale para a espera é o de lá, o mais novo, para uma cópia atrasada não travar). A conferência antes de enviar monta, numa pasta temporária, os arquivos de mundos/ da
// PONTA DO REMOTO (o build.mjs e o netlify.toml que a hospedagem vai usar), e nunca escreve no repositório.
//
// O motivo vai para o arquivo e para a mensagem do commit, e os dois repositórios são públicos: sem nome de pessoa,
// sem e-mail, sem telefone. Abrir não tem botão: abrir é um commit do dono (AR-PUBL-003).
import { execFileSync, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const arg = (n) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : null; };
const tem = (n) => process.argv.includes(`--${n}`);
const repo = path.resolve(arg('repo') || path.join(import.meta.dirname, '..', '..'));
const motivo = (arg('motivo') || '').trim();
const enviar = tem('enviar');
const t0 = Date.now();
const ESPERA_MAX_MS = 2 * 60_000;
const marcas = { inicio: new Date(t0).toISOString() };
const hora = () => new Date().toISOString().slice(11, 23);
const dizer = (m) => console.log(`${hora()} ${m}`);
const sair = (codigo, m) => { if (m) console.error(`${hora()} ${m}`); console.log(`MARCAS ${JSON.stringify(marcas)}`); process.exit(codigo); };

// AR-PUBL-001: com o portão fechado, a montagem sai só com isto, byte a byte (o mesmo texto de mundos/build.mjs)
const VAZIA = '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Em obras</title><body style="margin:0;background:#0d0f12"></body></html>\n';

if (!motivo) sair(2, 'diga o motivo: --motivo="…" (sem nome de pessoa, sem e-mail, sem telefone)');
const pareceTelefone = (motivo.match(/[\d\s().+-]+/g) || []).some((r) => (r.match(/\d/g) || []).length >= 10);
if (motivo.length > 200 || motivo.includes('@') || pareceTelefone || /https?:\/\//.test(motivo)) sair(2, 'o motivo vai para um repositório público: curto (até 200 letras), sem e-mail, telefone ou endereço');
if (!fs.existsSync(path.join(repo, 'mundos', 'build.mjs'))) sair(2, `${repo} não tem mundos/build.mjs`);
let cfgSite = null;
try { cfgSite = JSON.parse(fs.readFileSync(path.join(repo, 'mundos', 'publica.json'), 'utf8')).site; } catch { /* abaixo */ }
const RAMO = cfgSite?.ramo;
const ENDERECO = cfgSite?.endereco;
if (typeof RAMO !== 'string' || !RAMO || typeof ENDERECO !== 'string' || !/^https?:\/\//.test(ENDERECO)) sair(2, 'mundos/publica.json sem "site": { "ramo", "endereco" } (o ramo ligado ao site e o endereço dele)');
if (arg('ramo') && arg('ramo') !== RAMO) sair(2, `NÃO FECHOU: o ramo do site é ${RAMO} (mundos/publica.json); --ramo=${arg('ramo')} fecharia outro ramo`);
let site = arg('site') || ENDERECO;
const PLANO_B = [
  'PLANO B (docs/arena/OPERACAO.md, seção 1): no painel da hospedagem, site iaorg-mundos → Deploys:',
  '  1. abra a publicação mais recente que mostra "Em obras" e clique em "Publish deploy" (troca o que está no ar em segundos);',
  '  2. confira que a publicação automática ficou parada; se não ficou, pare-a ali;',
  '  3. só depois feche o portão no git e volte a ligar a publicação automática.',
].join('\n');

const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const gitEntrada = (entrada, ...a) => execFileSync('git', ['-C', repo, ...a], { input: entrada, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();

function portaoFechado(atual) {
  let base = {};
  try { base = JSON.parse(atual); } catch { /* arquivo ilegível: o fechado substitui */ }
  const novo = { ...base, aberto: false, motivo: `${motivo} (fechado pelo botão de emergência em ${new Date(t0).toISOString().slice(0, 16).replace('T', ' ')} UTC)` };
  return JSON.stringify(novo, null, 2) + '\n';
}

// A conferência: monta com o portão novo numa pasta temporária e olha a saída. Com `ponta`, os arquivos de mundos/ são
// os da ponta do remoto (git archive), os mesmos que a hospedagem vai montar; sem, os da cópia de trabalho. Nada é
// escrito no repositório (a montagem sai em <temporária>/mundos/dist). Leva cerca de um segundo.
function conferir(conteudo, ponta = null) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-fechar-'));
  try {
    const copia = path.join(tmp, 'copia');
    fs.mkdirSync(copia);
    if (ponta) {
      const tar = execFileSync('git', ['-C', repo, 'archive', '--format=tar', ponta, 'mundos'], { maxBuffer: 1 << 30 });
      execFileSync('tar', ['-x', '-C', copia], { input: tar });
    } else {
      fs.cpSync(path.join(repo, 'mundos'), path.join(copia, 'mundos'), { recursive: true, filter: (f) => !/[\\/](dist|\.netlify|node_modules)$/.test(f) });
    }
    const arq = path.join(tmp, 'portao.json');
    fs.writeFileSync(arq, conteudo);
    const env = { ...process.env, NETLIFY: '' };
    const r = spawnSync(process.execPath, [path.join(copia, 'mundos', 'build.mjs'), `--portao=${arq}`], { encoding: 'utf8', env, cwd: path.join(copia, 'mundos') });
    if (r.status !== 0) return `a montagem falhou: ${(r.stderr || r.stdout).trim().slice(0, 300)}`;
    const dist = path.join(copia, 'mundos', 'dist');
    const arquivos = fs.readdirSync(dist).sort();
    if (arquivos.join(',') !== 'index.html,robots.txt') return `a montagem fechada saiu com ${arquivos.join(', ')}`;
    if (fs.readFileSync(path.join(dist, 'index.html'), 'utf8') !== VAZIA) return 'a página vazia não é a de sempre';
    const funcoes = path.join(copia, 'mundos', '.netlify', 'funcoes-arena');
    if (fs.existsSync(funcoes) && fs.readdirSync(funcoes).length) return 'a pasta das funções não ficou vazia';
    return null;
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

// ---------- sem --enviar: só a cópia de trabalho ----------
if (!enviar) {
  const arq = path.join(repo, 'mundos', 'portao.json');
  const conteudo = portaoFechado(fs.readFileSync(arq, 'utf8'));
  const erro = conferir(conteudo);
  if (erro) sair(1, `NÃO FECHOU: ${erro}.\n${PLANO_B}`);
  fs.writeFileSync(arq, conteudo);
  marcas.conferido = new Date().toISOString();
  dizer('mundos/portao.json fechado nesta cópia; a montagem sai só com a página vazia.');
  console.log(`Para valer, grave e envie só este arquivo para o ramo ligado ao site (${RAMO}):`);
  console.log(`  git -C ${JSON.stringify(repo)} commit -m "Portão fechado em emergência" -- mundos/portao.json`);
  console.log(`  git push <remoto ligado ao site> HEAD:${RAMO}`);
  console.log('Ou rode de novo com --enviar, que faz os dois sem levar mais nada.');
  sair(0);
}

// ---------- com --enviar: um commit só com o portão, em cima da ponta do remoto ----------
const ramo = RAMO;
const remotos = arg('remoto') ? [arg('remoto')] : git('remote').split('\n').filter(Boolean);
if (!remotos.length) sair(2, 'este repositório não tem remoto');
const enviados = [];
for (const remoto of remotos) {
  let feito = false;
  for (let tentativa = 1; tentativa <= 3 && !feito; tentativa++) {
    try {
      git('fetch', '--quiet', remoto, ramo);
    } catch (e) {
      if (!arg('remoto')) { dizer(`${remoto}: não tem o ramo ${ramo} (ou não respondeu); pulado`); break; }
      sair(1, `NÃO FECHOU: não consegui ler ${remoto}/${ramo}: ${String(e.stderr || e.message).trim().slice(0, 200)}`);
    }
    const ponta = git('rev-parse', 'FETCH_HEAD');
    // a ponta é o site? a publica.json de lá diz o mesmo ramo; senão, este remoto não é o do site
    let siteDeLa = null;
    try { siteDeLa = JSON.parse(git('show', `${ponta}:mundos/publica.json`)).site; } catch { /* sem a publica.json */ }
    if (siteDeLa?.ramo !== RAMO) {
      if (arg('remoto')) sair(1, `NÃO FECHOU: ${remoto}/${ramo} não é o site (a publica.json de lá não diz o ramo ${RAMO})\n${PLANO_B}`);
      dizer(`${remoto}: a ponta de ${ramo} não é o site; pulado`);
      break;
    }
    if (!arg('site') && typeof siteDeLa.endereco === 'string' && /^https:\/\//.test(siteDeLa.endereco) && siteDeLa.endereco !== site) { dizer(`o endereço do site na ponta de ${remoto} é outro (${siteDeLa.endereco}): a espera usa esse`); site = siteDeLa.endereco; }
    let atual = '';
    try { atual = git('show', `${ponta}:mundos/portao.json`); } catch { /* sem portão no remoto: o fechado cria */ }
    try { if (JSON.parse(atual).aberto !== true && !tem('forcar')) { dizer(`${remoto}/${ramo}: o portão já está fechado (${ponta.slice(0, 9)}); nada a enviar`); enviados.push({ remoto, commit: ponta, jaFechado: true }); feito = true; break; } } catch { /* ilegível: fecha */ }
    const conteudo = portaoFechado(atual);
    if (!marcas.conferido) {
      const erro = conferir(conteudo, ponta);
      if (erro) sair(1, `NÃO FECHOU: ${erro}.\n${PLANO_B}`);
      marcas.conferido = new Date().toISOString();
      dizer(`conferido na ponta de ${remoto}/${ramo}: com este portão, a montagem sai só com a página vazia`);
    }
    // o commit: a árvore da ponta do remoto com só o portão trocado (um índice temporário; o da cópia fica intacto)
    const indice = path.join(os.tmpdir(), `iaorg-fechar-${crypto.randomBytes(6).toString('hex')}.index`);
    let commit;
    try {
      const blob = gitEntrada(conteudo, 'hash-object', '-w', '--stdin');
      const env = { ...process.env, GIT_INDEX_FILE: indice };
      execFileSync('git', ['-C', repo, 'read-tree', ponta], { env, stdio: 'ignore' });
      execFileSync('git', ['-C', repo, 'update-index', '--add', '--cacheinfo', `100644,${blob},mundos/portao.json`], { env, stdio: 'ignore' });
      const arvore = execFileSync('git', ['-C', repo, 'write-tree'], { env, encoding: 'utf8' }).trim();
      commit = gitEntrada(`Portão fechado em emergência: ${motivo}\n\nSó mundos/portao.json muda (aberto: false). A montagem pública passa a sair com a página vazia.\n`, 'commit-tree', arvore, '-p', ponta);
    } finally { fs.rmSync(indice, { force: true }); }
    const r = spawnSync('git', ['-C', repo, 'push', '--quiet', remoto, `${commit}:refs/heads/${ramo}`], { encoding: 'utf8' });
    if (r.status === 0) {
      marcas[`enviado_${remoto}`] = new Date().toISOString();
      marcas.enviado ||= marcas[`enviado_${remoto}`];
      dizer(`${remoto}/${ramo}: enviado o commit ${commit.slice(0, 9)} (só o portão)`);
      enviados.push({ remoto, commit });
      feito = true;
    } else {
      dizer(`${remoto}: o envio foi recusado (tentativa ${tentativa}): ${(r.stderr || '').trim().split('\n').at(-1)}`);
    }
  }
  if (!feito && arg('remoto')) sair(1, `NÃO FECHOU: o envio para ${remoto} falhou três vezes.\n${PLANO_B}`);
}
if (!enviados.length) sair(1, `NÃO FECHOU: nenhum remoto recebeu o commit.\n${PLANO_B}`);
console.log(`Na sua cópia, para ficar igual ao remoto: git pull --rebase <remoto> ${ramo}`);

// ---------- espera a página vazia no ar (no máximo 2 minutos) ----------
if (site) {
  const ate = Date.now() + ESPERA_MAX_MS;
  const desde = Date.now();
  for (;;) {
    let corpo = '';
    try { corpo = await (await fetch(site, { cache: 'no-store', redirect: 'follow', signal: AbortSignal.timeout(5000) })).text(); } catch { /* ainda não respondeu */ }
    if (corpo.includes('<title>Em obras</title>')) {
      marcas.noAr = new Date().toISOString();
      const novo = enviados.some((e) => !e.jaFechado);
      dizer(`FECHADO: ${site} serve a página vazia${novo ? ` (${((Date.now() - desde) / 1000).toFixed(1)} s depois do envio; ${((Date.now() - t0) / 1000).toFixed(1)} s desde o botão)` : ''}`);
      break;
    }
    if (Date.now() > ate) sair(1, `NÃO FECHOU NO AR: ${site} ainda não serve a página vazia 2 minutos depois do envio.\n${PLANO_B}`);
    await new Promise((ok) => setTimeout(ok, site.startsWith('http://127.0.0.1') ? 100 : 3000));
  }
}
sair(0);
