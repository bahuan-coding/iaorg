// Fotografa um mundo no Chrome sem tela, para conferir o cenário e os efeitos sem abrir o navegador.
// Uso: node scripts/foto-mundo.mjs <mundo> [--cena=calmo|commit|eventos] [--espera=4000] [--saida=arquivo.png]
//        [--zoom=1] [--alvo=x,z] [--n=10] [--largura=1600] [--altura=900] [--porta=4173] [--rotulos=1]
//        [--base=https://site-publicado] [--v=<vitrine>] [--ate=<tipo de evento>] [--js=<expressão para imprimir antes da foto>]
//        [--antes=<expressão que roda assim que a página fica pronta, antes da --espera>]
// --antes serve para disparar eventos à mão, por exemplo um feitiço:
//   --antes='(() => { const m = window.__mundo, id = [...m.office.avatars.keys()][0]; m.aplicar(id, { tipo: "pedido", assinatura: { energia: 1, escala: "epica", intencao: "criar", rajada: 4 } }); })()'
// --v fotografa a vitrine pública de uma empresa (precisa do servidor do IAORG na --porta, não do mundo-dev);
// --ate espera o primeiro evento desse tipo chegar (até 60 s) e só então conta a --espera.
// Precisa do servidor de desenvolvimento no ar (node scripts/mundo-dev.mjs). Mostra também os erros do console da página.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { WebSocket } from 'ws';
import './fila-captura.mjs'; // uma captura por vez na máquina (ver o motivo no arquivo)

const args = process.argv.slice(2);
const mundo = args.find((a) => !a.startsWith('--'));
const op = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.join('=') || '1']; }));
if (!mundo) { console.error('Uso: node scripts/foto-mundo.mjs <mundo> [--cena=commit] [--espera=4000] [--saida=foto.png]'); process.exit(2); }
const W = +op.largura || 1600, H = +op.altura || 900;
const saida = path.resolve(op.saida || `foto-${mundo}-${op.cena || 'demo'}.png`);
const qs = new URLSearchParams({ mundo, foto: op.rotulos === '0' ? '2' : '1', n: op.n || '10', ...(op.cena ? { cena: op.cena } : {}), ...(op.v ? { v: op.v } : {}), ...(op.zoom ? { zoom: op.zoom } : {}), ...(op.alvo ? { alvo: op.alvo } : {}) });
// --base=https://endereco fotografa um site já publicado (em vez do servidor local)
const url = `${(op.base || `http://127.0.0.1:${op.porta || 4173}`).replace(/\/+$/, '')}/mundo.html?${qs}`;
const chrome = process.env.CHROME_BIN || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));
if (!chrome) { console.error('Chrome não encontrado: defina CHROME_BIN.'); process.exit(2); }

const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-foto-'));
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, `--window-size=${W},${H}`, '--hide-scrollbars', '--mute-audio', '--no-first-run',
  '--disable-extensions', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--force-device-scale-factor=1', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const fim = (codigo) => { try { proc.kill('SIGKILL'); } catch { /* já saiu */ } try { fs.rmSync(perfil, { recursive: true, force: true }); } catch { /* perfil temporário */ } process.exit(codigo); };
const limite = setTimeout(() => { console.error('Tempo esgotado (90 s).'); fim(1); }, 90_000);

const wsUrl = await new Promise((ok, falha) => {
  let buf = '';
  proc.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) ok(m[1]); });
  proc.on('exit', () => falha(new Error('o Chrome fechou antes de abrir')));
}).catch((e) => { console.error(e.message); fim(1); });

const ws = new WebSocket(wsUrl);
await new Promise((ok) => ws.once('open', ok));
let seq = 0;
const espera = new Map(), erros = [];
ws.on('message', (raw) => {
  const m = JSON.parse(raw);
  if (m.id && espera.has(m.id)) { const { ok, falha } = espera.get(m.id); espera.delete(m.id); m.error ? falha(new Error(m.error.message)) : ok(m.result); return; }
  if (m.method === 'Runtime.exceptionThrown') erros.push(`ERRO ${m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text}`);
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) erros.push(`${m.params.type === 'error' ? 'ERRO' : 'aviso'} ${m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 400)}`);
  if (m.method === 'Network.loadingFailed' && !m.params.canceled) erros.push(`REDE falhou: ${m.params.errorText}`);
  if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) erros.push(`REDE ${m.params.response.status} ${m.params.response.url}`);
});
const cdp = (method, params = {}, sessionId) => new Promise((ok, falha) => { const id = ++seq; espera.set(id, { ok, falha }); ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); });
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));

try {
  const { targetId } = await cdp('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp('Target.attachToTarget', { targetId, flatten: true });
  const s = (method, params) => cdp(method, params, sessionId);
  await s('Page.enable'); await s('Runtime.enable'); await s('Network.enable');
  await s('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await s('Page.navigate', { url });
  const t0 = Date.now();
  let pronto = false;
  while (Date.now() - t0 < 40_000) {
    const r = await s('Runtime.evaluate', { expression: 'window.__mundo ? [window.__mundo.pronto, window.__mundo.office?.worldId].join("|") : ""', returnByValue: true });
    if (String(r.result.value).startsWith('true')) { pronto = r.result.value.split('|')[1]; break; }
    await dormir(250);
  }
  if (!pronto) erros.push('ERRO a página não ficou pronta em 40 s');
  else if (pronto !== mundo) erros.push(`ERRO o mundo "${mundo}" não carregou: a página ficou em "${pronto}" (veja os erros acima)`);
  if (op.antes) { const r = await s('Runtime.evaluate', { expression: op.antes, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) erros.push(`ERRO --antes: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`); }
  if (op.ate) {
    const t1 = Date.now();
    let visto = false;
    while (Date.now() - t1 < 60_000) {
      const r = await s('Runtime.evaluate', { expression: `!!window.__mundo?.vistos?.[${JSON.stringify(op.ate)}]`, returnByValue: true });
      if (r.result.value) { visto = true; break; }
      await dormir(100);
    }
    if (!visto) erros.push(`ERRO nenhum evento "${op.ate}" chegou em 60 s`);
  }
  await dormir(+op.espera || 4000);
  const info = await s('Runtime.evaluate', { returnByValue: true, expression: '(() => { const o = window.__mundo.office, r = o.renderer.info; return JSON.stringify({ mundo: o.worldId, chamadas: r.render.calls, triangulos: r.render.triangles, geometrias: r.memory.geometries, texturas: r.memory.textures, eventos: window.__mundo.eventos }); })()' });
  if (op.js) { const r = await s('Runtime.evaluate', { expression: op.js, returnByValue: true }); console.log(`js: ${JSON.stringify(r.result.value ?? r.exceptionDetails?.exception?.description ?? null)}`); }
  const { data } = await s('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(saida, Buffer.from(data, 'base64'));
  console.log(`foto: ${saida}`);
  console.log(`cena: ${info.result.value}`);
  const unicos = [...new Set(erros)];
  console.log(unicos.length ? `console (${unicos.length}):\n${unicos.slice(0, 25).join('\n')}` : 'console: sem erros nem avisos');
  clearTimeout(limite);
  fim(unicos.some((e) => e.startsWith('ERRO')) ? 1 : 0);
} catch (e) { console.error(`Falhou: ${e.message}`); fim(1); }
