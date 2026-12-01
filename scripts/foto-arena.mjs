// Fotografa a Arena (/arena.html) no Chrome sem tela e imprime os erros do console, as chamadas de desenho e
// os triângulos do quadro. Uso:
//   node scripts/foto-arena.mjs [--cam=x,z,zoom] [--hora=0..24] [--modo=pesado] [--adiantar=segundos]
//        [--largura=1600] [--altura=900] [--espera=3000] [--saida=foto.png] [--porta=4173] [--base=http://...]
//        [--contar] [--js=código para rodar na página antes da foto] [--gpu (placa de vídeo de verdade, mede quadros/s)]
//        [--placa=nvidia|intel (com --gpu: escolhe a placa num notebook com duas)] [--semlimite (com --gpu: sem
//        o teto de 60 quadros/s da tela, para medir a folga de verdade)] [--clique=x,y (clica nesse pixel da tela antes
//        da foto, como um dedo ou o mouse: serve para conferir o clique no minimapa; aceita "mini:u,v", com u e v de
//        -1 a 1 dentro do minimapa)] [--minimapa (imprime o retângulo do minimapa na tela)]
//        [--quadros=N --intervalo=ms (mais N-1 fotos da mesma câmera, para provar o que se move)]
// Precisa de um servidor que sirva public/ (node scripts/mundo-dev.mjs 4173 serve). Sem --hora, a foto sai
// com a hora do relógio (como a página). A conta de chamadas e triângulos inclui tudo o que o quadro
// desenha: a passada de sombra (quando o quadro a refaz) e o pós-processamento.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { WebSocket } from 'ws';

const op = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.join('=') || '1']; }));
const W = +op.largura || 1600, H = +op.altura || 900;
const qs = new URLSearchParams({ foto: '1' });
for (const k of ['cam', 'hora', 'modo', 'adiantar']) if (op[k]) qs.set(k, op[k]);
const url = `${(op.base || `http://127.0.0.1:${op.porta || 4173}`).replace(/\/+$/, '')}/arena.html?${qs}`;
const saida = path.resolve(op.saida || `foto-arena-${op.modo || 'leve'}.png`);
const chrome = process.env.CHROME_BIN || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));
if (!chrome) { console.error('Chrome não encontrado: defina CHROME_BIN.'); process.exit(2); }

const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-arena-'));
// --gpu: usa a placa de vídeo de verdade (para medir quadros por segundo); sem ele, renderização por software
const motor = op.gpu ? ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=gl-egl'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
// --semlimite: sem sincronia vertical nem teto de quadros (o Chrome sem tela prende em 60 por padrão)
if (op.gpu && op.semlimite) motor.push('--disable-gpu-vsync', '--disable-frame-rate-limit');
// --placa=nvidia: num notebook híbrido o Chrome abre na placa integrada; o EGL da NVIDIA (glvnd) escolhe a dedicada.
// Testado em 01/12/2026: com essas três variáveis o ANGLE abre "NVIDIA GeForce RTX 3050 Laptop GPU" sem tela.
const ambiente = { ...process.env };
if (op.gpu && op.placa === 'nvidia') Object.assign(ambiente, { __EGL_VENDOR_LIBRARY_FILENAMES: '/usr/share/glvnd/egl_vendor.d/10_nvidia.json', __NV_PRIME_RENDER_OFFLOAD: '1', __GLX_VENDOR_LIBRARY_NAME: 'nvidia' });
if (op.gpu && op.placa === 'intel') Object.assign(ambiente, { __EGL_VENDOR_LIBRARY_FILENAMES: '/usr/share/glvnd/egl_vendor.d/50_mesa.json' });
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, `--window-size=${W},${H}`, '--hide-scrollbars', '--mute-audio', '--no-first-run',
  '--disable-extensions', ...motor, '--force-device-scale-factor=1', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'], env: ambiente });
const fim = (codigo) => { try { proc.kill('SIGKILL'); } catch { /* já saiu */ } try { fs.rmSync(perfil, { recursive: true, force: true }); } catch { /* temporário */ } process.exit(codigo); };
const limite = setTimeout(() => { console.error('Tempo esgotado (150 s).'); fim(1); }, 150_000);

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
  await s('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 700 });
  const t0 = Date.now();
  await s('Page.navigate', { url });
  let pronto = false;
  while (Date.now() - t0 < 110_000) {
    const r = await s('Runtime.evaluate', { expression: 'JSON.stringify({ p: !!window.__arena?.pronto, e: window.__arena?.erro || null })', returnByValue: true });
    const v = JSON.parse(r.result.value || '{}');
    if (v.e) { erros.push(`ERRO a página falhou: ${v.e}`); break; }
    if (erros.some((x) => x.startsWith('ERRO SyntaxError') || x.startsWith('ERRO TypeError'))) break;
    if (v.p) { pronto = true; break; }
    await dormir(300);
  }
  const carga = ((Date.now() - t0) / 1000).toFixed(1);
  if (!pronto) erros.push('ERRO a Arena não ficou pronta');
  await dormir(+op.espera || 3000);
  // --js=código: roda na página antes da foto (diagnóstico: desligar uma luz, esconder um grupo…)
  if (op.js) { const j = await s('Runtime.evaluate', { expression: op.js, returnByValue: true }); if (j.exceptionDetails) erros.push(`ERRO --js: ${j.exceptionDetails.text}`); else if (j.result?.value !== undefined) console.log(`--js: ${String(j.result.value).slice(0, 2000)}`); await dormir(+op.esperajs || 800); }
  if (op.clique) {
    let [cx, cy] = op.clique.replace('mini:', '').split(',').map(Number);
    if (op.clique.startsWith('mini:')) {
      const r = await s('Runtime.evaluate', { returnByValue: true, expression: "JSON.stringify(document.querySelector('.mini canvas').getBoundingClientRect())" });
      const b = JSON.parse(r.result.value); cx = b.left + b.width * (0.5 + cx / 2); cy = b.top + b.height * (0.5 + cy / 2);
    }
    for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await s('Input.dispatchMouseEvent', { type, x: cx, y: cy, button: 'left', clickCount: 1 });
    console.log(`clique em ${cx.toFixed(0)},${cy.toFixed(0)}`);
    await dormir(+op.esperaclique || 1500);
  }
  if (op.minimapa) { const r = await s('Runtime.evaluate', { returnByValue: true, expression: "JSON.stringify(document.querySelector('.mini canvas').getBoundingClientRect())" }); console.log(`minimapa: ${r.result.value}`); }
  const info = await s('Runtime.evaluate', { returnByValue: true, expression: 'JSON.stringify(window.__arena?.info || {})' });
  if (op.contar) {
    const c = await s('Runtime.evaluate', { returnByValue: true, expression: 'window.__arena?.contar?.()' }); console.log(`triângulos por grupo (o que está visível): ${c.result.value}`);
    const c2 = await s('Runtime.evaluate', { returnByValue: true, expression: 'window.__arena?.contar?.(true)' }); console.log(`quem faz sombra (versões de perto): ${c2.result.value}`);
  }
  const { data } = await s('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(saida, Buffer.from(data, 'base64'));
  // --quadros=N --intervalo=ms: mais N-1 fotos da mesma câmera, uma a cada intervalo (prova de movimento:
  // pássaros, fumaça, vaga-lumes e vento mudam de lugar entre um quadro e o outro). Saem como <saida>-q2.png…
  for (let k = 2; k <= (+op.quadros || 1); k++) {
    await dormir(+op.intervalo || 700);
    const q = await s('Page.captureScreenshot', { format: 'png' });
    const nome = saida.replace(/\.png$/, '') + `-q${k}.png`; fs.writeFileSync(nome, Buffer.from(q.data, 'base64')); console.log(`quadro ${k}: ${nome}`);
  }
  const i = JSON.parse(info.result.value || '{}');
  console.log(`foto: ${saida}`);
  console.log(`carregou em ${carga} s · ${W}x${H} · ${url.split('?')[1]}`);
  console.log(`quadro: ${i.chamadas} chamadas de desenho, ${i.triangulos} triângulos`);
  if (i.chamadasComSombra != null) console.log(`quadro que refaz a sombra: ${i.chamadasComSombra} chamadas, ${i.triangulosComSombra} triângulos`);
  console.log(`memória: ${i.geometrias} geometrias, ${i.texturas} texturas · câmera zoom ${i.zoom} alvo ${JSON.stringify(i.alvo)} · ${i.fps ?? '?'} quadros/s`);
  if (op.gpu) { const g = await s('Runtime.evaluate', { returnByValue: true, expression: "(() => { const c = document.createElement('canvas').getContext('webgl2'); const e = c && c.getExtension('WEBGL_debug_renderer_info'); return e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'sem informação'; })()" }); console.log(`placa: ${g.result.value}`); }
  const unicos = [...new Set(erros)];
  console.log(unicos.length ? `console (${unicos.length}):\n${unicos.slice(0, 25).join('\n')}` : 'console: sem erros nem avisos');
  clearTimeout(limite);
  fim(unicos.some((e) => e.startsWith('ERRO')) ? 1 : 0);
} catch (e) { console.error(`Falhou: ${e.message}`); fim(1); }
