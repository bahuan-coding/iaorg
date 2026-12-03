// A prova de rede da página pública (AR-PUBL-006, 019, 022, 025, 027): abre uma montagem servida só em 127.0.0.1 (como
// a hospedagem serviria: mundos/ferramentas/servir.mjs), num Chrome sem tela, e anota tudo o que a página pede.
// Compara com a lista de arquivos da montagem: o que foi pedido e não existe (erro), o que existe e ninguém pediu (a
// mais), e o que foi pedido fora do próprio site (proibido). Confere também: nenhum cookie, nenhuma recusa da
// política de conteúdo, nenhum erro no console, o peso da primeira visita, ?fonte=simulada e ?fonte=nossa caindo na
// reprise com a data, e as páginas de texto. Tira as fotos em 1600×900 e 390×844.
//
//   node mundos/ferramentas/rede.mjs --pasta=<montagem> --fotos=<pasta das fotos> --relatorio=<arquivo> [--porta=4180]
//
// Regra da máquina: uma captura por vez (a fila de scripts/fila-captura.mjs, a mesma de scripts/foto-arena.mjs), por
// software (sem a placa de vídeo), e o navegador fecha no fim.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { codigoMedido } from './resumo-do-codigo.mjs';
import { WebSocket } from 'ws';
import { listar } from '../montagem/guarda.mjs';

const raiz = path.resolve(import.meta.dirname, '..', '..');
const arg = (n) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : null; };
const pasta = path.resolve(arg('pasta') || path.join(raiz, 'mundos', 'dist'));
const fotos = path.resolve(arg('fotos') || '.');
const destino = arg('relatorio') ? path.resolve(arg('relatorio')) : null;
const porta = +(arg('porta') || 4180);
const origem = `http://127.0.0.1:${porta}`;
for (const p of [fotos, destino].filter(Boolean)) if (p.startsWith(raiz + path.sep)) { console.error('fotos e relatório ficam fora do repositório'); process.exit(2); }
if (!fs.existsSync(path.join(pasta, 'index.html')) || fs.readFileSync(path.join(pasta, 'index.html'), 'utf8').includes('<title>Em obras</title>')) {
  console.error(`${pasta} não tem uma montagem aberta (a página vazia não tem o que provar)`); process.exit(2);
}
fs.mkdirSync(fotos, { recursive: true });
const chrome = process.env.CHROME_BIN || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));
if (!chrome) { console.error('Chrome não encontrado: defina CHROME_BIN.'); process.exit(2); }
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));

// ---------- o servidor local (só 127.0.0.1, com senha: montagem aberta só sobe protegida) ----------
const pastaSenha = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-rede-senha-'));
const arqSenha = path.join(pastaSenha, 'credencial');
process.on('exit', () => { try { fs.rmSync(pastaSenha, { recursive: true, force: true }); } catch { /* temporário */ } });
const servidor = spawn(process.execPath, [path.join(raiz, 'mundos/ferramentas/servir.mjs'), `--pasta=${pasta}`, `--porta=${porta}`, `--senha=${arqSenha}`], { stdio: ['ignore', 'pipe', 'pipe'] });
await new Promise((ok, falha) => {
  let buf = '';
  servidor.stdout.on('data', (d) => { buf += d; if (buf.includes('servindo')) ok(); });
  servidor.stderr.on('data', (d) => { buf += d; });
  servidor.on('exit', (c) => falha(new Error(`o servidor local saiu (${c}): ${buf.slice(0, 300)}`)));
}).catch((e) => { console.error(e.message); process.exit(1); });
// a credencial de teste vai no cabeçalho de cada pedido do Chrome (nunca é impressa)
const autorizacao = `Basic ${Buffer.from(fs.readFileSync(arqSenha, 'utf8').trim()).toString('base64')}`;

// ---------- a vez na fila das capturas ----------
await import(path.join(raiz, 'scripts/fila-captura.mjs'));
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-rede-'));
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--window-size=1600,900', '--hide-scrollbars', '--mute-audio', '--no-first-run',
  '--disable-extensions', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--force-device-scale-factor=1',
  '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-default-apps', '--no-default-browser-check', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let acabando = false;
const fim = (codigo) => { acabando = true; try { proc.kill('SIGKILL'); } catch { /* já saiu */ } try { servidor.kill(); } catch { /* já saiu */ } try { fs.rmSync(perfil, { recursive: true, force: true }); } catch { /* temporário */ } process.exit(codigo); };
proc.on('exit', (c, s) => { if (!acabando) { console.error(`o Chrome fechou no meio da captura (${c ?? s}); veja o guardião de memória`); fim(4); } });
setTimeout(() => { console.error('Tempo esgotado (8 min).'); fim(1); }, 8 * 60_000).unref();
const wsUrl = await new Promise((ok, falha) => {
  let buf = '';
  proc.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) ok(m[1]); });
  proc.on('exit', () => falha(new Error('o Chrome fechou antes de abrir')));
}).catch((e) => { console.error(e.message); fim(1); });
const ws = new WebSocket(wsUrl);
await new Promise((ok) => ws.once('open', ok));
let seq = 0;
const espera = new Map();
const pedidos = new Map(); // requestId -> { url, tipo, status, bytes }
const avisos = [];
ws.on('message', (raw) => {
  const m = JSON.parse(raw);
  if (m.id && espera.has(m.id)) { const { ok, falha } = espera.get(m.id); espera.delete(m.id); m.error ? falha(new Error(m.error.message)) : ok(m.result); return; }
  const p = m.params || {};
  if (m.method === 'Network.requestWillBeSent') pedidos.set(p.requestId, { url: p.request.url, tipo: p.type, status: null, bytes: 0, etapa: etapaAtual, t: Date.now() - inicioEtapa });
  if (m.method === 'Network.responseReceived' && pedidos.has(p.requestId)) pedidos.get(p.requestId).status = p.response.status;
  if (m.method === 'Network.loadingFinished' && pedidos.has(p.requestId)) pedidos.get(p.requestId).bytes = p.encodedDataLength;
  if (m.method === 'Network.loadingFailed' && pedidos.has(p.requestId)) pedidos.get(p.requestId).falhou = p.canceled ? 'cancelado' : p.errorText;
  if (m.method === 'Runtime.exceptionThrown') avisos.push({ etapa: etapaAtual, tipo: 'exceção', texto: String(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text).slice(0, 300) });
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(p.type)) avisos.push({ etapa: etapaAtual, tipo: p.type, texto: p.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300) });
  if (m.method === 'Log.entryAdded' && ['error', 'warning'].includes(p.entry.level)) avisos.push({ etapa: etapaAtual, tipo: `log:${p.entry.source}`, texto: String(p.entry.text).slice(0, 300) });
});
const cdp = (method, params = {}, sessionId) => new Promise((ok, falha) => { const id = ++seq; espera.set(id, { ok, falha }); ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); });
let etapaAtual = 'inicio';
let inicioEtapa = Date.now();
const rel = { quando: new Date().toISOString(), codigo: codigoMedido(path.resolve(import.meta.dirname, '..', '..'), 'rede'), pasta, origem, etapas: {} };

try {
  const { targetId } = await cdp('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp('Target.attachToTarget', { targetId, flatten: true });
  const s = (method, params) => cdp(method, params, sessionId);
  await s('Page.enable'); await s('Runtime.enable'); await s('Network.enable'); await s('Log.enable');
  await s('Network.setExtraHTTPHeaders', { headers: { Authorization: autorizacao } });
  await s('Network.setCacheDisabled', { cacheDisabled: true });
  const avaliar = async (expr) => (await s('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.value;
  const abrir = async (etapa, caminho, { largura, altura, movel = false, arena = true, foto = null } = {}) => {
    etapaAtual = etapa;
    await s('Emulation.setDeviceMetricsOverride', { width: largura, height: altura, deviceScaleFactor: 1, mobile: movel });
    const t0 = Date.now();
    inicioEtapa = t0;
    await s('Page.navigate', { url: `${origem}${caminho}` });
    let pronto = !arena;
    while (arena && Date.now() - t0 < 150_000) {
      const v = await avaliar('JSON.stringify({ p: !!window.__arena?.pronto, e: window.__arena?.erro || null })');
      const x = JSON.parse(v || '{}');
      if (x.e) { avisos.push({ etapa, tipo: 'exceção', texto: `a página falhou: ${x.e}` }); break; }
      if (x.p) { pronto = true; break; }
      await dormir(400);
    }
    const carga = Date.now() - t0;
    await dormir(arena ? 9000 : 1200); // os modelos que chegam depois da primeira imagem
    const estado = await avaliar(`JSON.stringify({ endereco: location.pathname + location.search, selo: document.getElementById('marcaSim')?.textContent || null,
      links: [...document.querySelectorAll('#publicaLinks a')].map((a) => a.getAttribute('href')), aoVivo: !!document.querySelector('.publica-ao-vivo:not([hidden])'),
      armazenamento: (() => { try { return localStorage.length + sessionStorage.length; } catch { return -1; } })(), cookies: document.cookie })`);
    if (foto) { const img = await s('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(fotos, foto), Buffer.from(img.data, 'base64')); }
    rel.etapas[etapa] = { caminho, pronto, cargaMs: carga, ...JSON.parse(estado || '{}'), foto: foto ? path.join(fotos, foto) : null };
    console.log(`${etapa}: ${pronto ? 'pronta' : 'NÃO ficou pronta'} em ${(carga / 1000).toFixed(1)} s${foto ? `, foto ${foto}` : ''}`);
  };
  await abrir('primeira-visita', '/', { largura: 1600, altura: 900, foto: 'entrada-1600x900.png' });
  await abrir('celular', '/', { largura: 390, altura: 844, movel: true, foto: 'entrada-390x844.png' });
  await abrir('sem-simulacao', '/?fonte=simulada&lab=acoes&x=1', { largura: 1600, altura: 900, foto: 'simulada-1600x900.png' });
  await abrir('sem-pasta-local', '/?fonte=nossa', { largura: 1600, altura: 900 });
  // ?modo=pesado (um parâmetro que a pública aceita): o pós-processamento, que a página só pede nesse modo
  await abrir('pesado', '/?modo=pesado', { largura: 1600, altura: 900 });
  await abrir('sobre', '/sobre', { largura: 390, altura: 844, movel: true, arena: false, foto: 'sobre-390x844.png' });
  await abrir('privacidade', '/privacidade', { largura: 390, altura: 844, movel: true, arena: false, foto: 'privacidade-390x844.png' });
  const cookies = (await s('Network.getAllCookies')).cookies || [];
  rel.cookies = cookies.length;
} catch (e) {
  avisos.push({ etapa: etapaAtual, tipo: 'captura', texto: e.message });
}

// ---------- a comparação ----------
const lista = listar(pasta).map((f) => f.rel).filter((r) => !r.startsWith('.'));
const existe = new Set(lista);
const todos = [...pedidos.values()];
const deFora = todos.filter((p) => !p.url.startsWith(origem) && !/^(data|blob|about|chrome-extension):/.test(p.url));
const doSite = todos.filter((p) => p.url.startsWith(origem)).map((p) => ({ ...p, rel: decodeURIComponent(new URL(p.url).pathname).replace(/^\//, '') || 'index.html' }));
const comoArquivo = (r) => (existe.has(r) ? r : existe.has(`${r}.html`) ? `${r}.html` : r);
const pedidosArq = new Set(doSite.map((p) => comoArquivo(p.rel)));
const erros = doSite.filter((p) => (p.status && p.status >= 400) || (p.falhou && p.falhou !== 'cancelado'));
const naoPedidos = lista.filter((r) => !pedidosArq.has(r));
const classe = (r) => (r === '_headers' || r === 'robots.txt' ? 'da hospedagem' : r.startsWith('licencas/') ? 'licenças (pedidas por quem lê)' : /^cartao\./.test(r) ? 'cartão (pedido por quem recebe o link)' : r.startsWith('publica/vazio') ? 'troca do laboratório (só com ?lab=)' : /\.(gltf|glb|bin|png|jpe?g|webp)$/i.test(r) ? 'modelo ou textura' : /\.js$/.test(r) ? 'módulo' : 'outro');
const porClasse = {};
for (const r of naoPedidos) (porClasse[classe(r)] ||= []).push(r);
const visita = todos.filter((p) => p.etapa === 'primeira-visita' && p.url.startsWith(origem));
// o peso de verdade da primeira visita: cada endereço uma vez (o cache do navegador serve a repetição; aqui o cache
// fica desligado para que todo pedido apareça), e o que a hospedagem comprime (texto: js, json, gltf, css, html, svg)
const unicos = new Map();
for (const p of visita) {
  const u = p.url.split('#')[0]; const a = unicos.get(u);
  if (!a) unicos.set(u, { bytes: p.bytes || 0, t: p.t, n: 1 }); else { a.n += 1; a.bytes = Math.max(a.bytes, p.bytes || 0); a.t = Math.min(a.t, p.t); }
}
const comprimivel = /\.(m?js|json|gltf|css|html?|svg|txt)$/i;
let bytesUnicos = 0, bytesComprimidos = 0, bytesAtePronta = 0;
const prontaEm = rel.etapas['primeira-visita']?.cargaMs ?? Infinity;
for (const [u, v] of unicos) {
  const relArq = comoArquivo(decodeURIComponent(new URL(u).pathname).replace(/^\//, '') || 'index.html');
  const arq = path.join(pasta, relArq);
  const cru = fs.existsSync(arq) ? fs.statSync(arq).size : v.bytes;
  const comp = fs.existsSync(arq) && comprimivel.test(relArq) ? zlib.gzipSync(fs.readFileSync(arq), { level: 6 }).length : cru;
  bytesUnicos += cru; bytesComprimidos += comp; if (v.t <= prontaEm) bytesAtePronta += comp;
}
const repetidos = [...unicos].filter(([, v]) => v.n > 1).sort((a, b) => b[1].n * b[1].bytes - a[1].n * a[1].bytes)
  .map(([u, v]) => `${v.n}× ${decodeURIComponent(new URL(u).pathname)} (${(v.bytes / 1024).toFixed(0)} KB)`);
rel.rede = {
  arquivosNaMontagem: lista.length,
  bytesNaMontagem: listar(pasta).filter((f) => !f.rel.startsWith('.')).reduce((s, f) => s + f.bytes, 0),
  pedidosDoSite: pedidosArq.size,
  deFora: deFora.map((p) => p.url.slice(0, 120)),
  erros: erros.map((p) => `${p.status || p.falhou} ${p.rel}`),
  naoPedidos: Object.fromEntries(Object.entries(porClasse).map(([k, v]) => [k, { n: v.length, arquivos: v }])),
  primeiraVisita: {
    pedidos: visita.length, bytesComCacheDesligado: visita.reduce((s, p) => s + (p.bytes || 0), 0),
    enderecos: unicos.size, bytesUnicos, bytesComCompressao: bytesComprimidos, bytesAteAPrimeiraImagem: bytesAtePronta,
    primeiraImagemMs: Number.isFinite(prontaEm) ? prontaEm : null, repetidos: repetidos.slice(0, 30),
  },
  pedidosSimulacao: doSite.filter((p) => /simulador|fonte-simulada|unidades\.|\/lab\./.test(p.rel)).map((p) => p.rel),
  pedidosLocal: doSite.filter((p) => /(^|\/)local\//.test(p.rel)).map((p) => p.rel),
};
rel.avisos = avisos;
// o que a página de privacidade promete: nada guardado no navegador (cookie ou armazenamento), em nenhuma etapa
rel.armazenamento = Math.max(0, ...Object.values(rel.etapas).map((e) => (e.armazenamento === -1 ? 1 : e.armazenamento || 0)));
rel.cookiesNaPagina = Object.values(rel.etapas).filter((e) => e.cookies).length;
if (destino) { fs.mkdirSync(path.dirname(destino), { recursive: true }); fs.writeFileSync(destino, JSON.stringify(rel, null, 1) + '\n'); console.log(`relatório em ${destino}`); }
const r = rel.rede;
console.log(`montagem: ${r.arquivosNaMontagem} arquivos (${(r.bytesNaMontagem / 1048576).toFixed(2)} MB); a página pediu ${r.pedidosDoSite}`);
const pv = r.primeiraVisita, mb = (b) => (b / 1048576).toFixed(2);
console.log(`primeira visita: ${pv.pedidos} pedidos a ${pv.enderecos} endereços; ${mb(pv.bytesUnicos)} MB sem repetição, ${mb(pv.bytesComCompressao)} MB com a compressão da hospedagem, ${mb(pv.bytesAteAPrimeiraImagem)} MB até a primeira imagem`);
console.log(`pedidos repetidos (o cache do navegador serve a repetição): ${pv.repetidos.length}`);
console.log(`de fora: ${r.deFora.length}; erros: ${r.erros.length}; cookies: ${rel.cookies}; guardado no navegador: ${rel.armazenamento}; avisos do console: ${avisos.length}`);
for (const [k, v] of Object.entries(r.naoPedidos)) console.log(`não pedidos, ${k}: ${v.n}`);
fim(r.deFora.length || r.erros.length || rel.cookies || rel.cookiesNaPagina || rel.armazenamento || avisos.length || r.pedidosSimulacao.length || r.pedidosLocal.length ? 1 : 0);
