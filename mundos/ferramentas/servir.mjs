// Serve uma montagem (a prévia ou mundos/dist) em 127.0.0.1, como a hospedagem serviria: os cabeçalhos do
// mundos/netlify.toml e do _headers da pasta, endereço bonito (/sobre → sobre.html), 404 para o que não existe e
// nada de arquivo com ponto ou do controle da hospedagem. Só na máquina: nunca escuta fora de 127.0.0.1.
//
//   node mundos/ferramentas/servir.mjs --pasta=<montagem> --senha=<arquivo novo, fora do repositório> [--porta=4180]
//       [--host=<nome do túnel>]
//
// --senha: a prévia protegida (AR-PUBL-005). Gera usuário e senha de teste ao acaso, grava num arquivo NOVO (recusa
// arquivo que já existe; permissão só do dono da máquina) e pede autenticação básica em todo endereço. Não mostra a
// senha. É obrigatória para qualquer montagem que não seja a página vazia (B2 da auditoria de 03/12/2026).
// --host: o nome do túnel, quando houver. O servidor só responde a pedido cujo Host é 127.0.0.1:<porta>,
// localhost:<porta> ou esse nome: uma página de outro site aberta nesta máquina não alcança a prévia (religação de DNS).
// Toda resposta leva Cache-Control: private, no-store.
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const raiz = path.resolve(import.meta.dirname, '..', '..');
const arg = (n) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : null; };
const pasta = path.resolve(arg('pasta') || path.join(raiz, 'mundos', 'dist'));
const porta = +(arg('porta') || 4180);
if (!fs.existsSync(path.join(pasta, 'index.html'))) { console.error(`sem index.html em ${pasta}`); process.exit(2); }
// a página vazia de sempre (a única que pode ser servida sem senha)
const VAZIA = 'e0ae6c2f0ef4f61f086dc3ed90db6f31e6ba5393200edee9dd1c6f01558e713c';
const eVazia = crypto.createHash('sha256').update(fs.readFileSync(path.join(pasta, 'index.html'))).digest('hex') === VAZIA;
if (!eVazia && !arg('senha')) { console.error('esta montagem não é a página vazia: a prévia só sobe com --senha=<arquivo novo, fora do repositório>'); process.exit(2); }
const hostTunel = arg('host') ? String(arg('host')).toLowerCase() : null;
if (hostTunel && !/^[a-z0-9.-]{1,253}$/.test(hostTunel)) { console.error('--host é só o nome (sem esquema, porta nem caminho)'); process.exit(2); }
const HOSTS = new Set([`127.0.0.1:${porta}`, `localhost:${porta}`, ...(hostTunel ? [hostTunel, `${hostTunel}:443`] : [])]);

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.gltf': 'model/gltf+json', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ktx2': 'image/ktx2',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml',
};

// os cabeçalhos: [[headers]] do netlify.toml (só o pedaço que ele usa) e o _headers da pasta
const regras = [];
const toml = fs.readFileSync(path.join(raiz, 'mundos', 'netlify.toml'), 'utf8');
for (const bloco of toml.split(/^\[\[headers\]\]\s*$/m).slice(1)) {
  const para = /^\s*for\s*=\s*"([^"]+)"/m.exec(bloco);
  const valores = bloco.split(/^\s*\[headers\.values\]\s*$/m)[1] || '';
  const h = {};
  for (const l of valores.split('\n')) { const m = /^\s*([A-Za-z-]+)\s*=\s*"([^"]*)"/.exec(l); if (m) h[m[1]] = m[2]; else if (/^\s*\[/.test(l)) break; }
  if (para) regras.push({ padrao: para[1], h });
}
if (fs.existsSync(path.join(pasta, '_headers'))) {
  let atual = null;
  for (const l of fs.readFileSync(path.join(pasta, '_headers'), 'utf8').split('\n')) {
    if (/^\S/.test(l)) { atual = { padrao: l.trim(), h: {} }; regras.push(atual); continue; }
    const m = /^\s+([A-Za-z-]+):\s*(.*)$/.exec(l);
    if (m && atual) atual.h[m[1]] = m[2];
  }
}
const casa = (padrao, url) => (padrao.endsWith('/*') ? url.startsWith(padrao.slice(0, -1)) : padrao === url);

let credencial = null;
if (arg('senha')) {
  const arq = path.resolve(arg('senha'));
  if (arq.startsWith(raiz + path.sep)) { console.error('o arquivo da senha fica fora do repositório'); process.exit(2); }
  const usuario = 'previa', senha = crypto.randomBytes(18).toString('base64url');
  // um arquivo novo (flag wx): num arquivo que já existia, a permissão antiga ficaria (e a senha, legível)
  try { fs.writeFileSync(arq, `${usuario}:${senha}\n`, { mode: 0o600, flag: 'wx' }); } catch (e) { console.error(e.code === 'EEXIST' ? 'o arquivo da senha já existe: diga um arquivo novo' : `não consegui criar o arquivo da senha (${e.code})`); process.exit(2); }
  fs.chmodSync(arq, 0o600);
  credencial = Buffer.from(`${usuario}:${senha}`);
  console.log(`prévia protegida: usuário e senha de teste em ${arq}`);
}
const autorizado = (req) => {
  if (!credencial) return true;
  const m = /^Basic (.+)$/.exec(req.headers.authorization || '');
  if (!m) return false;
  const dado = Buffer.from(m[1], 'base64');
  return dado.length === credencial.length && crypto.timingSafeEqual(dado, credencial);
};

const servidor = http.createServer((req, res) => {
  // endereço com escape quebrado (%E0%A4%A…) vira 400, sem derrubar o servidor
  let url = null;
  try { url = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { /* fica null */ }
  const fim = (status, corpo, tipo = 'text/plain; charset=utf-8', extra = {}) => {
    res.writeHead(status, { 'Content-Type': tipo, 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'private, no-store', ...extra });
    res.end(req.method === 'HEAD' ? undefined : corpo);
  };
  if (!HOSTS.has(String(req.headers.host || '').toLowerCase())) return fim(421, 'endereço não atendido\n');
  if (req.method !== 'GET' && req.method !== 'HEAD') return fim(405, 'método não aceito\n');
  if (!autorizado(req)) return fim(401, 'prévia protegida\n', undefined, { 'WWW-Authenticate': 'Basic realm="previa", charset="UTF-8"' });
  if (url === null) return fim(400, 'endereço inválido\n');
  if (url.includes('..') || url.includes('\0') || /\/[._]/.test(url)) return fim(404, 'não existe\n');
  let rel = url === '/' ? '/index.html' : url;
  let arq = path.join(pasta, rel);
  if (!fs.existsSync(arq) && !path.extname(rel) && fs.existsSync(arq + '.html')) { rel += '.html'; arq += '.html'; }
  let st = null; try { st = fs.statSync(arq); } catch { /* não existe */ }
  if (!st || !st.isFile() || !arq.startsWith(pasta + path.sep)) return fim(404, 'não existe\n');
  const h = { 'Content-Type': TIPOS[path.extname(arq).toLowerCase()] || 'application/octet-stream', 'Content-Length': st.size };
  for (const r of regras) if (casa(r.padrao, url) || casa(r.padrao, rel)) Object.assign(h, r.h);
  h['X-Robots-Tag'] = h['X-Robots-Tag'] || 'noindex, nofollow';
  // nada fica guardado no caminho (nem na borda de um túnel, nem num proxy), só no navegador de quem entrou
  h['Cache-Control'] = 'private, no-store';
  res.writeHead(200, h);
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(arq).pipe(res);
});
servidor.listen(porta, '127.0.0.1', () => console.log(`servindo ${pasta} em http://127.0.0.1:${porta}/`));
