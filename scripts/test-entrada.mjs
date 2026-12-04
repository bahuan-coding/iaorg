import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ler = (rel) => fs.readFileSync(path.join(RAIZ, rel), 'utf8');
let falhas = 0;
const check = (rotulo, ok, extra = '') => {
  console.log(`${ok ? 'OK    ' : 'FALHOU'} ${rotulo}${!ok && extra ? ` (${extra})` : ''}`);
  if (!ok) falhas++;
};

const portaLivre = () => new Promise((ok, erro) => {
  const s = net.createServer();
  s.once('error', erro);
  s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); });
});
const dados = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-teste-entrada-'));
process.env.DATA_DIR = dados;
process.env.APP_SECRET = 'teste-entrada';
const { encrypt, sign } = await import('../server/secrets.js');
fs.writeFileSync(path.join(dados, 'sessions.enc'), encrypt(JSON.stringify({ s1: { sub: 'sessao-de-teste', expiresAt: Date.now() + 3600e3 } })));
const cookie = `iaorg_sid=${encodeURIComponent(sign('s1'))}`;

async function comServidor(landing, corpo) {
  const porta = await portaLivre();
  const env = {
    PATH: process.env.PATH, DATA_DIR: dados, APP_SECRET: 'teste-entrada', PORT: String(porta), APP_URL: `http://127.0.0.1:${porta}`,
    KEYCLOAK_PUBLIC_URL: 'http://127.0.0.1:9', KEYCLOAK_INTERNAL_URL: 'http://127.0.0.1:9',
  };
  if (landing !== undefined) env.LANDING = landing;
  const filho = spawn(process.execPath, [path.join(RAIZ, 'server/index.js')], { cwd: dados, env, stdio: ['ignore', 'ignore', 'pipe'] });
  let erros = '';
  filho.stderr.on('data', (d) => { erros = (erros + d).slice(-2000); });
  const base = `http://127.0.0.1:${porta}`;
  try {
    for (let i = 0; ; i++) {
      try { if ((await fetch(`${base}/healthz`)).ok) break; } catch { await new Promise((ok) => setTimeout(ok, 50)); }
      if (i > 120 || filho.exitCode !== null) throw new Error(`o servidor não respondeu: ${erros}`);
      await new Promise((ok) => setTimeout(ok, 250));
    }
    await corpo((rota, extra = {}) => fetch(base + rota, { redirect: 'manual', ...extra }));
  } finally {
    if (filho.exitCode === null) { filho.kill('SIGTERM'); await new Promise((ok) => filho.once('exit', ok)); }
  }
}

const landing = ler('public/landing.html');
const escritorio = ler('public/index.html');
const paraLogin = (r) => r.status === 302 && r.headers.get('location') === '/login.html';

try {
  await comServidor('0', async (pedir) => {
    for (const rota of ['/', '/site', '/landing.html']) {
      const r = await pedir(rota);
      check(`LANDING=0: ${rota} sem sessão responde 302 para /login.html`, paraLogin(r), `${r.status} ${r.headers.get('location')}`);
    }
    const login = await pedir('/login.html');
    check('LANDING=0: /login.html continua de pé', login.status === 200 && (await login.text()).includes('class="landing-plate"'));
    const dentro = await pedir('/', { headers: { cookie } });
    check('LANDING=0: a raiz com sessão abre o escritório', dentro.status === 200 && (await dentro.text()) === escritorio);
  });
  await comServidor(undefined, async (pedir) => {
    for (const rota of ['/', '/site', '/landing.html']) {
      const r = await pedir(rota);
      check(`sem LANDING: ${rota} sem sessão mostra o site como antes`, r.status === 200 && (await r.text()) === landing, String(r.status));
    }
    const dentro = await pedir('/', { headers: { cookie } });
    check('sem LANDING: a raiz com sessão abre o escritório', dentro.status === 200 && (await dentro.text()) === escritorio);
  });
} catch (e) {
  check('o servidor sobe para o teste', false, e.message.slice(0, 400));
} finally {
  fs.rmSync(dados, { recursive: true, force: true });
}

console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.');
process.exit(falhas ? 1 : 0);
