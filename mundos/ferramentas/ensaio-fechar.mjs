// O ensaio do botão de emergência (AR-PUBL-004), todo nesta máquina e longe do repositório do projeto:
//   - um repositório de mentira, numa pasta temporária, faz o papel do GitHub (e uma cópia dele, o da direção);
//   - um anfitrião local faz o papel da hospedagem: percebe o envio (olha o ramo a cada 500 ms), clona do zero, roda o
//     comando "ignore" do mundos/netlify.toml, monta com o "command" na pasta base e publica a pasta de uma vez;
//   - um visitante pede a página a cada 100 ms e anota a última vez que viu a Arena e a primeira que viu a vazia.
// No começo, o site no ar é a Arena (a prévia local, montada com mundos/build.mjs --previa). O ensaio aperta o botão
// (mundos/ferramentas/fechar-portao.mjs --enviar --site=…) e anota os horários. Depois confere duas coisas: apertar
// de novo não grava nada, e um commit só de documento depois do fechamento não muda o que está no ar. A cópia da
// direção está noutro ramo (o de outra equipe, que também existe no remoto): o botão fecha o ramo do site, que vem de
// mundos/publica.json, e não o da cópia; --ramo com outro ramo é recusado (A7 da auditoria de 03/12/2026). A
// hospedagem de mentira monta com CONTEXT=production, como a de verdade.
//
//   node mundos/ferramentas/ensaio-fechar.mjs --previa=<pasta da prévia> [--relatorio=<arquivo fora do repositório>]
//
// O repositório do projeto não é tocado: o ensaio lê dele só os arquivos de mundos/ que a hospedagem usa.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { codigoMedido } from './resumo-do-codigo.mjs';

const raiz = path.resolve(import.meta.dirname, '..', '..');
const arg = (n) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : null; };
const previa = arg('previa') ? path.resolve(arg('previa')) : null;
const destino = arg('relatorio') ? path.resolve(arg('relatorio')) : null;
const dentro = (p) => p === raiz || p.startsWith(raiz + path.sep);
if (!previa || !fs.existsSync(path.join(previa, '.previa-arena'))) { console.error('diga --previa=<pasta de uma prévia montada com mundos/build.mjs --previa>'); process.exit(2); }
if (destino && dentro(destino)) { console.error('o relatório fica fora do repositório'); process.exit(2); }

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-ensaio-fechar-'));
if (dentro(tmp)) { console.error('a pasta temporária caiu dentro do repositório'); process.exit(2); }
const T = Date.now();
const ms = () => Date.now() - T;
const linha = [];
const anotar = (quem, oque, quando = ms()) => { linha.push({ ms: quando, hora: new Date(T + quando).toISOString().slice(11, 23), quem, oque }); };
// todo git do ensaio roda com o diretório explícito e sem herdar variáveis que apontem para outro repositório
const envGit = { ...process.env, GIT_AUTHOR_NAME: 'ensaio', GIT_AUTHOR_EMAIL: 'ensaio@ensaio.invalid', GIT_COMMITTER_NAME: 'ensaio', GIT_COMMITTER_EMAIL: 'ensaio@ensaio.invalid' };
for (const k of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE']) delete envGit[k];
const git = (cwd, ...a) => { if (dentro(path.resolve(cwd))) throw new Error('o ensaio nunca roda git no repositório do projeto'); return execFileSync('git', ['-C', cwd, ...a], { encoding: 'utf8', env: envGit, stdio: ['ignore', 'pipe', 'pipe'] }).trim(); };
const rel = { quando: new Date().toISOString(), codigo: codigoMedido(raiz, 'botao'), node: process.version, linha, etapas: {} };
let servidor = null;
const acabar = (codigo) => { try { servidor?.close(); } catch { /* já fechou */ } fs.rmSync(tmp, { recursive: true, force: true }); process.exit(codigo); };

try {
  // ---------- o "GitHub": um repositório de mentira, com o site aberto (só dentro da pasta temporária) ----------
  const remoto = path.join(tmp, 'remoto.git');
  const direcao = path.join(tmp, 'direcao');
  execFileSync('git', ['init', '--quiet', '--bare', '-b', 'publico', remoto], { env: envGit });
  execFileSync('git', ['init', '--quiet', '-b', 'publico', direcao], { env: envGit });
  for (const f of ['build.mjs', 'netlify.toml', 'ferramentas/fechar-portao.mjs', 'ferramentas/nomes-reais.mjs']) {
    fs.mkdirSync(path.dirname(path.join(direcao, 'mundos', f)), { recursive: true });
    fs.copyFileSync(path.join(raiz, 'mundos', f), path.join(direcao, 'mundos', f));
  }
  // a publica.json do ensaio: a mesma, com o ramo do site trocado para o do repositório de mentira
  const pub = JSON.parse(fs.readFileSync(path.join(raiz, 'mundos', 'publica.json'), 'utf8'));
  pub.site = { ...pub.site, ramo: 'publico' };
  fs.writeFileSync(path.join(direcao, 'mundos', 'publica.json'), JSON.stringify(pub, null, 2) + '\n');
  fs.writeFileSync(path.join(direcao, 'mundos', 'portao.json'), JSON.stringify({ aberto: true, motivo: 'ensaio: o site no ar é a Arena' }, null, 2) + '\n');
  fs.mkdirSync(path.join(direcao, 'docs'));
  fs.writeFileSync(path.join(direcao, 'docs', 'nota.md'), 'documento do ensaio\n');
  fs.writeFileSync(path.join(direcao, '.gitignore'), 'mundos/dist/\n.netlify/\n');
  git(direcao, 'add', '-A');
  git(direcao, 'commit', '--quiet', '-m', 'ensaio: o site aberto');
  git(direcao, 'remote', 'add', 'origin', remoto);
  git(direcao, 'push', '--quiet', 'origin', 'publico');
  // a cópia da direção fica noutro ramo, que também existe no remoto (como o ramo de outra equipe)
  git(direcao, 'checkout', '--quiet', '-b', 'outro');
  fs.appendFileSync(path.join(direcao, 'docs', 'nota.md'), 'trabalho de outra equipe\n');
  git(direcao, 'commit', '--quiet', '-am', 'ensaio: outro ramo');
  git(direcao, 'push', '--quiet', 'origin', 'outro');
  const outroAntes = git(remoto, 'rev-parse', 'outro');
  const toml = fs.readFileSync(path.join(raiz, 'mundos', 'netlify.toml'), 'utf8');
  const doBuild = (chave) => /^\[build\]\s*$([\s\S]*?)(?=^\[)/m.exec(toml)?.[1].match(new RegExp(`^\\s*${chave}\\s*=\\s*"(.*)"\\s*$`, 'm'))?.[1];
  const comando = doBuild('command');
  const publicar = doBuild('publish');
  const ignorar = doBuild('ignore');
  if (!comando || !publicar || !ignorar) throw new Error('o mundos/netlify.toml não tem command, publish e ignore no [build]');
  rel.hospedagem = { comando, publicar, ignorar };

  // ---------- a "hospedagem": publica a prévia (a Arena) como o que está no ar ----------
  const deploys = path.join(tmp, 'deploys');
  fs.mkdirSync(deploys);
  fs.cpSync(previa, path.join(deploys, '0'), { recursive: true });
  let noAr = path.join(deploys, '0');
  let jaMontado = git(remoto, 'rev-parse', 'publico');
  let montando = false;
  let nDeploy = 0;
  const montagens = [];
  servidor = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let arq = path.join(noAr, u === '/' ? 'index.html' : u);
    if (!arq.startsWith(noAr + path.sep) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); res.end('não existe'); return; }
    res.writeHead(200, { 'content-type': arq.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(arq).pipe(res);
  });
  await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
  const site = `http://127.0.0.1:${servidor.address().port}/`;
  anotar('hospedagem', `no ar: a Arena (a prévia), em ${site}`);

  const rodar = (cmd, args, opcoes) => new Promise((ok) => {
    const p = spawn(cmd, args, { ...opcoes, stdio: ['ignore', 'pipe', 'pipe'] });
    let saida = '';
    p.stdout.on('data', (d) => { saida += d; }); p.stderr.on('data', (d) => { saida += d; });
    p.on('exit', (codigo) => ok({ codigo, saida }));
  });
  const vigiarRamo = setInterval(async () => {
    if (montando) return;
    const ponta = git(remoto, 'rev-parse', 'publico');
    if (ponta === jaMontado) return;
    montando = true;
    const m = { commit: ponta.slice(0, 9), percebeu: ms() };
    anotar('hospedagem', `percebeu o envio ${m.commit}`);
    const pasta = path.join(tmp, `montagem-${++nDeploy}`);
    execFileSync('git', ['clone', '--quiet', '--no-local', remoto, pasta], { env: envGit });
    m.clonou = ms();
    const base = path.join(pasta, 'mundos');
    const env = { ...envGit, NETLIFY: 'true', CONTEXT: 'production', CACHED_COMMIT_REF: jaMontado, COMMIT_REF: ponta };
    const ig = await rodar('sh', ['-c', ignorar], { cwd: base, env });
    m.ignorar = ig.codigo;
    if (ig.codigo === 0) {
      m.resultado = 'cancelada: nada que o site usa mudou (o que está no ar continua)';
      anotar('hospedagem', `montagem ${m.commit} ${m.resultado}`);
    } else {
      const b = await rodar('sh', ['-c', comando], { cwd: base, env });
      m.montou = ms();
      m.saida = b.saida.trim().split('\n').slice(-3);
      if (b.codigo !== 0) {
        m.resultado = `falhou (${b.codigo}): o que está no ar continua`;
        anotar('hospedagem', `montagem ${m.commit} ${m.resultado}`);
      } else {
        const novo = path.join(deploys, String(nDeploy));
        fs.cpSync(path.join(base, publicar), novo, { recursive: true });
        const funcoes = path.join(base, '.netlify', 'funcoes-arena');
        m.funcoes = fs.existsSync(funcoes) ? fs.readdirSync(funcoes) : [];
        noAr = novo; // a troca de uma vez, como a publicação atômica da hospedagem
        m.publicou = ms();
        m.arquivos = fs.readdirSync(novo).sort();
        m.resultado = 'publicada';
        anotar('hospedagem', `publicou ${m.commit}: ${m.arquivos.join(', ')}; funções: ${m.funcoes.length || 'nenhuma'}`);
      }
    }
    jaMontado = ponta;
    montagens.push(m);
    montando = false;
  }, 500);

  // ---------- o visitante ----------
  const visitante = { ultimaArena: null, primeiraVazia: null, pedidos: 0, falhas: 0 };
  const olhar = setInterval(async () => {
    try {
      const corpo = await (await fetch(site, { cache: 'no-store' })).text();
      visitante.pedidos++;
      if (corpo.includes('<title>Em obras</title>')) { if (visitante.primeiraVazia === null) { visitante.primeiraVazia = ms(); anotar('visitante', 'viu a página vazia'); } }
      else if (visitante.primeiraVazia === null) visitante.ultimaArena = ms();
      else visitante.voltouArena = ms();
    } catch { visitante.falhas++; }
  }, 100);
  await new Promise((ok) => setTimeout(ok, 1200));

  // ---------- 1. o botão ----------
  const botao = async (motivo, extra = []) => {
    const inicio = ms();
    anotar('direção', `aperta o botão: fechar-portao.mjs --enviar ${extra.join(' ')} (motivo "${motivo}")`);
    const r = await rodar(process.execPath, [path.join(direcao, 'mundos', 'ferramentas', 'fechar-portao.mjs'), `--repo=${direcao}`, `--motivo=${motivo}`, '--enviar', '--remoto=origin', `--site=${site}`, ...extra], { env: envGit });
    const marcas = JSON.parse(/MARCAS (.*)/.exec(r.saida)?.[1] || '{}');
    const fim = ms();
    // as linhas do botão trazem a hora em que aconteceram: entram na linha do tempo nessa hora
    for (const l of r.saida.trim().split('\n').filter((x) => !x.startsWith('MARCAS'))) {
      const h = /^(\d\d:\d\d:\d\d\.\d{3}) (.*)$/.exec(l);
      anotar('botão', h ? h[2] : l, h ? Date.parse(`${new Date(T).toISOString().slice(0, 11)}${h[1]}Z`) - T : fim);
    }
    return { inicio, fim, codigo: r.codigo, marcas, saida: r.saida.trim().split('\n') };
  };
  const headAntes = git(direcao, 'rev-parse', 'HEAD');
  const pontaAntes = git(remoto, 'rev-parse', 'publico');
  // 0. --ramo com o ramo da cópia (o errado): recusado, nada enviado
  const b0 = await botao('ensaio: ramo errado', ['--ramo=outro']);
  rel.etapas.ramoErrado = { codigo: b0.codigo, nadaEnviado: git(remoto, 'rev-parse', 'publico') === pontaAntes && git(remoto, 'rev-parse', 'outro') === outroAntes, saida: b0.saida.filter((l) => !l.startsWith('MARCAS')) };
  const b1 = await botao('ensaio do botão de emergência');
  await new Promise((ok) => setTimeout(ok, 1500));
  const ts = (iso) => (iso ? Date.parse(iso) - T : null);
  rel.etapas.fechar = {
    codigo: b1.codigo,
    apertou: b1.inicio,
    conferiu: ts(b1.marcas.conferido),
    enviou: ts(b1.marcas.enviado),
    oBotaoViuAVazia: ts(b1.marcas.noAr),
    visitanteViuAVazia: visitante.primeiraVazia,
    ultimaVezQueOVisitanteViuAArena: visitante.ultimaArena,
    doBotaoAPaginaVaziaMs: visitante.primeiraVazia !== null ? visitante.primeiraVazia - b1.inicio : null,
    doEnvioAPaginaVaziaMs: visitante.primeiraVazia !== null && b1.marcas.enviado ? visitante.primeiraVazia - ts(b1.marcas.enviado) : null,
    commitSoComOPortao: git(remoto, 'diff', '--name-only', pontaAntes, 'publico').split('\n').filter(Boolean),
    umCommitSo: git(remoto, 'rev-list', '--count', `${pontaAntes}..publico`) === '1',
    ramoLocalIntacto: git(direcao, 'rev-parse', 'HEAD') === headAntes && git(direcao, 'symbolic-ref', '--short', 'HEAD') === 'outro',
    oRamoDaOutraEquipeFicou: git(remoto, 'rev-parse', 'outro') === outroAntes,
    copiaDeTrabalhoIntacta: git(direcao, 'status', '--porcelain') === '',
  };

  // ---------- 2. apertar de novo: nada a enviar ----------
  const antes = git(remoto, 'rev-parse', 'publico');
  const b2 = await botao('ensaio: apertar de novo');
  rel.etapas.apertarDeNovo = { codigo: b2.codigo, nadaEnviado: git(remoto, 'rev-parse', 'publico') === antes, saida: b2.saida.filter((l) => !l.startsWith('MARCAS')) };

  // ---------- 3. um commit só de documento depois do fechamento: o site continua vazio ----------
  git(direcao, 'checkout', '--quiet', 'publico');
  git(direcao, 'pull', '--quiet', '--rebase', 'origin', 'publico');
  fs.appendFileSync(path.join(direcao, 'docs', 'nota.md'), 'mais uma linha\n');
  git(direcao, 'commit', '--quiet', '-am', 'ensaio: só documento');
  git(direcao, 'push', '--quiet', 'origin', 'publico');
  anotar('direção', 'envia um commit só de documento');
  const ateDoc = Date.now() + 15_000;
  while (Date.now() < ateDoc && (montando || git(remoto, 'rev-parse', 'publico') !== jaMontado)) await new Promise((ok) => setTimeout(ok, 100));
  await new Promise((ok) => setTimeout(ok, 600));
  rel.etapas.documentoDepois = { montagem: montagens.at(-1)?.resultado, continuaVazia: visitante.voltouArena === undefined && fs.readFileSync(path.join(noAr, 'index.html'), 'utf8').includes('<title>Em obras</title>') };

  clearInterval(vigiarRamo); clearInterval(olhar);
  rel.montagens = montagens;
  rel.visitante = visitante;
  const f = rel.etapas.fechar;
  const conferencias = [
    ['--ramo com outro ramo que não o do site: recusado, nada enviado', b0.codigo === 2 && rel.etapas.ramoErrado.nadaEnviado],
    ['o botão terminou sem erro', b1.codigo === 0],
    ['com a cópia noutro ramo, o botão fechou o ramo do site (mundos/publica.json) e não tocou no outro', f.oRamoDaOutraEquipeFicou && f.umCommitSo],
    ['um commit só, que muda só mundos/portao.json', f.umCommitSo && f.commitSoComOPortao.length === 1 && f.commitSoComOPortao[0] === 'mundos/portao.json'],
    ['o ramo local e a cópia de trabalho da direção ficaram como estavam', f.ramoLocalIntacto && f.copiaDeTrabalhoIntacta],
    ['a hospedagem montou e publicou só a página vazia e o robots.txt, sem função', montagens[0]?.resultado === 'publicada' && montagens[0].arquivos.join(',') === 'index.html,robots.txt' && montagens[0].funcoes.length === 0],
    ['o visitante viu a página vazia', f.visitanteViuAVazia !== null],
    ['do botão à página vazia em menos de 5 minutos', f.doBotaoAPaginaVaziaMs !== null && f.doBotaoAPaginaVaziaMs < 300_000],
    ['apertar de novo não envia nada', b2.codigo === 0 && rel.etapas.apertarDeNovo.nadaEnviado],
    ['um commit só de documento depois não muda o que está no ar', /cancelada/.test(rel.etapas.documentoDepois.montagem || '') && rel.etapas.documentoDepois.continuaVazia],
  ];
  rel.conferencias = conferencias.map(([nome, ok]) => ({ nome, ok }));
  linha.sort((a, b) => a.ms - b.ms);
  for (const l of linha) console.log(`${(l.ms / 1000).toFixed(3).padStart(8)} s  ${l.quem.padEnd(10)} ${l.oque}`);
  console.log('');
  for (const [nome, ok] of conferencias) console.log(`${ok ? 'OK   ' : 'FALHA'} ${nome}`);
  console.log(`\ndo botão à página vazia: ${(f.doBotaoAPaginaVaziaMs / 1000).toFixed(2)} s (do envio: ${(f.doEnvioAPaginaVaziaMs / 1000).toFixed(2)} s; a montagem da hospedagem: ${((montagens[0].publicou - montagens[0].percebeu) / 1000).toFixed(2)} s)`);
  if (destino) { fs.mkdirSync(path.dirname(destino), { recursive: true }); fs.writeFileSync(destino, JSON.stringify(rel, null, 1) + '\n'); console.log(`registro em ${destino}`); }
  acabar(conferencias.every(([, ok]) => ok) ? 0 : 1);
} catch (e) {
  console.error(`o ensaio parou: ${e.stack || e.message}`);
  acabar(1);
}
