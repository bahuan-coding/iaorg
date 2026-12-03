// O teste de acesso da prévia protegida (AR-PUBL-005): sem a credencial, a prévia não entrega nada; nenhum buscador
// a alcança.
//
//   node mundos/ferramentas/ensaio-previa.mjs --previa=<pasta da prévia> [--relatorio=<arquivo fora do repositório>]
//       nesta máquina: sobe mundos/ferramentas/servir.mjs com --senha (usuário e senha de teste ao acaso, num arquivo
//       temporário que some no fim) e confere cada endereço sem credencial, com a credencial errada e com a certa.
//   node mundos/ferramentas/ensaio-previa.mjs --endereco=<https://endereço da prévia> --previa=<pasta> [--relatorio=…]
//       no endereço de verdade, quando a direção o criar: só os pedidos SEM credencial (nada é digitado em lugar
//       nenhum); cada um tem de ser recusado ou mandado para o login, sem nenhum pedaço da página.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { codigoMedido } from './resumo-do-codigo.mjs';

const raiz = path.resolve(import.meta.dirname, '..', '..');
const arg = (n) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : null; };
const previa = arg('previa') ? path.resolve(arg('previa')) : null;
const endereco = arg('endereco');
const destino = arg('relatorio') ? path.resolve(arg('relatorio')) : null;
if (!previa || !fs.existsSync(path.join(previa, 'index.html'))) { console.error('diga --previa=<pasta da prévia montada>'); process.exit(2); }
if (destino && (destino === raiz || destino.startsWith(raiz + path.sep))) { console.error('o relatório fica fora do repositório'); process.exit(2); }

// os endereços que a prévia tem (a página, as de texto, um módulo, um modelo, o cartão) e os que nunca podem sair
const arquivos = fs.readdirSync(previa, { recursive: true }).map(String).filter((f) => !f.startsWith('.') && fs.statSync(path.join(previa, f)).isFile());
const um = (re) => arquivos.find((f) => re.test(f));
const caminhos = ['/', '/index.html', '/sobre', '/privacidade', '/robots.txt', `/${um(/^arena\/.*\.js$/)}`, `/${um(/\.(gltf|glb)$/)}`, `/${um(/^cartao\..*\.jpg$/)}`, '/_headers', '/.previa-arena', '/api/vitrine/arena'];
// pedaços que só a página tem: se um deles aparece numa resposta sem credencial, a prévia vazou
const indice = fs.readFileSync(path.join(previa, 'index.html'), 'utf8');
const marcas = ['id="marcaSim"', 'importmap', '<canvas', ...(/<title>([^<]{4,})<\/title>/.exec(indice) ? [/<title>([^<]{4,})<\/title>/.exec(indice)[1]] : [])];

const conferencias = [];
const conferir = (nome, ok, detalhe = '') => { conferencias.push({ nome, ok, detalhe }); console.log(`${ok ? 'OK   ' : 'FALHA'} ${nome}${detalhe ? `: ${detalhe}` : ''}`); };
const pedir = async (base, c, opcoes = {}) => {
  const r = await fetch(new URL(c, base), { redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(10_000), ...opcoes });
  const corpo = opcoes.method === 'HEAD' ? '' : await r.text();
  return { status: r.status, corpo, robots: r.headers.get('x-robots-tag') || '', local: r.headers.get('location') || '', cache: r.headers.get('cache-control') || '' };
};
const vazou = (corpo) => marcas.filter((m) => corpo.includes(m));
const recusado = (s) => [401, 403].includes(s) || [301, 302, 303, 307, 308].includes(s);

let servidor = null;
let tmp = null;
const fim = (codigo) => { try { servidor?.kill(); } catch { /* já saiu */ } if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); process.exit(codigo); };
try {
  let base = endereco;
  let credencial = null;
  if (!endereco) {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-previa-'));
    const arqSenha = path.join(tmp, 'credencial');
    const porta = 4190 + Math.floor(Math.random() * 400);
    servidor = spawn(process.execPath, [path.join(raiz, 'mundos/ferramentas/servir.mjs'), `--pasta=${previa}`, `--porta=${porta}`, `--senha=${arqSenha}`], { stdio: ['ignore', 'pipe', 'pipe'] });
    await new Promise((ok, falha) => { let b = ''; servidor.stdout.on('data', (d) => { b += d; if (b.includes('servindo')) ok(); }); servidor.on('exit', () => falha(new Error(`o servidor saiu: ${b}`))); });
    base = `http://127.0.0.1:${porta}/`;
    credencial = fs.readFileSync(arqSenha, 'utf8').trim();
    conferir('o arquivo da credencial só o dono da máquina lê', (fs.statSync(arqSenha).mode & 0o077) === 0, (fs.statSync(arqSenha).mode & 0o777).toString(8));
    // escuta só em 127.0.0.1: pelo endereço da máquina na rede, a porta não responde
    const ipRede = Object.values(os.networkInterfaces()).flat().find((i) => i && i.family === 'IPv4' && !i.internal)?.address;
    if (ipRede) {
      const responde = await new Promise((ok) => { const s = net.connect({ host: ipRede, port: porta, timeout: 2000 }); s.on('connect', () => { s.destroy(); ok(true); }); s.on('error', () => ok(false)); s.on('timeout', () => { s.destroy(); ok(false); }); });
      conferir('pela rede da casa, a prévia local não responde (só 127.0.0.1)', !responde, `porta ${porta} no endereço de rede da máquina`);
    }
  }

  // 1. sem credencial: nada da página, em endereço nenhum, e o pedido para não indexar
  for (const c of caminhos) {
    for (const metodo of ['GET', 'HEAD']) {
      const r = await pedir(base, c, { method: metodo });
      const v = vazou(r.corpo);
      conferir(`sem credencial, ${metodo} ${c}: recusado e sem nenhum pedaço da página`, recusado(r.status) && v.length === 0 && r.corpo.length < 2000,
        `${r.status}${r.local ? ` → ${r.local.replace(/\?.*/, '')}` : ''}, ${r.corpo.length} bytes${v.length ? `, VAZOU: ${v.join(', ')}` : ''}`);
    }
  }
  if (!endereco) {
    const semCred = await pedir(base, '/');
    conferir('a recusa também pede para não indexar e para ninguém guardar', /noindex/.test(semCred.robots) && /\bno-store\b/.test(semCred.cache), `${semCred.robots}, ${semCred.cache}`);
    // 2. com a credencial errada: o mesmo
    const errada = { authorization: `Basic ${Buffer.from('previa:nao-e-esta').toString('base64')}` };
    for (const c of ['/', '/sobre']) {
      const r = await pedir(base, c, { headers: errada });
      conferir(`com a credencial errada, ${c}: recusado`, r.status === 401 && vazou(r.corpo).length === 0, String(r.status));
    }
    // 3. com a certa: a página inteira, e ainda pedindo para não indexar
    const certa = { authorization: `Basic ${Buffer.from(credencial).toString('base64')}` };
    for (const c of caminhos.slice(0, 8)) {
      const r = await pedir(base, c, { headers: certa });
      conferir(`com a credencial, ${c}: entrega, pede para não indexar e para ninguém no caminho guardar`, r.status === 200 && /noindex/.test(r.robots) && /\bno-store\b/.test(r.cache) && /\bprivate\b/.test(r.cache), `${r.status}, ${r.robots}, ${r.cache}`);
    }
    for (const c of ['/_headers', '/.previa-arena', '/api/vitrine/arena']) {
      const r = await pedir(base, c, { headers: certa });
      conferir(`com a credencial, ${c}: não existe para quem visita`, r.status === 404, String(r.status));
    }
    const rb = await pedir(base, '/robots.txt', { headers: certa });
    conferir('o robots.txt da prévia pede para nenhum buscador entrar', /Disallow: \/\s*$/m.test(rb.corpo), rb.corpo.trim().replace(/\n/g, ' / '));
    // 3b. Host de outro site (religação de DNS): recusado, mesmo com a credencial
    const outroHost = await new Promise((ok) => {
      const u = new URL(base);
      const req = http.request({ host: '127.0.0.1', port: u.port, path: '/', headers: { host: 'site-de-outro.example', ...certa } }, (r) => { let b = ''; r.on('data', (d) => { b += d; }); r.on('end', () => ok({ status: r.statusCode, corpo: b, cache: r.headers['cache-control'] || '' })); });
      req.on('error', () => ok({ status: 0, corpo: '' })); req.end();
    });
    conferir('Host de outro site (religação de DNS): recusado mesmo com a credencial, sem nenhum pedaço da página, e sem guardar', outroHost.status === 421 && vazou(outroHost.corpo).length === 0 && /\bno-store\b/.test(outroHost.cache), `${outroHost.status}, ${outroHost.cache}`);
    // 3c. a montagem aberta sem --senha não sobe; o arquivo de senha que já existe é recusado
    const subir = (args) => new Promise((ok) => { const p = spawn(process.execPath, [path.join(raiz, 'mundos/ferramentas/servir.mjs'), `--pasta=${previa}`, `--porta=${4600 + Math.floor(Math.random() * 300)}`, ...args], { stdio: ['ignore', 'pipe', 'pipe'] }); let b = ''; p.stdout.on('data', (d) => { b += d; if (b.includes('servindo')) { p.kill(); ok({ codigo: 'subiu', saida: b }); } }); p.stderr.on('data', (d) => { b += d; }); p.on('exit', (c) => ok({ codigo: c, saida: b })); });
    const semSenha = await subir([]);
    conferir('a prévia de uma montagem aberta não sobe sem --senha', semSenha.codigo === 2 && /--senha/.test(semSenha.saida), String(semSenha.codigo));
    const velho = path.join(tmp, 'senha-que-ja-existia');
    fs.writeFileSync(velho, 'x\n', { mode: 0o644 });
    const jaExiste = await subir([`--senha=${velho}`]);
    conferir('arquivo de senha que já existe: recusado (a permissão antiga não fica com a senha nova)', jaExiste.codigo === 2 && fs.readFileSync(velho, 'utf8') === 'x\n', String(jaExiste.codigo));
    // 4. endereço com escape quebrado: recusa, e a prévia continua de pé (antes, um pedido assim derrubava o servidor)
    const quebrado = await pedir(base, '/%E0%A4%A', { headers: certa });
    const depois = await pedir(base, '/', { headers: certa });
    conferir('endereço com escape quebrado: 400, e a prévia continua respondendo', quebrado.status === 400 && depois.status === 200, `${quebrado.status}, depois ${depois.status}`);
  }
  const ok = conferencias.every((c) => c.ok);
  console.log(`\n${ok ? 'Tudo certo' : 'FALHOU'}: ${conferencias.filter((c) => c.ok).length} de ${conferencias.length} conferências${endereco ? ` em ${endereco}` : ' nesta máquina'}`);
  if (destino) { fs.mkdirSync(path.dirname(destino), { recursive: true }); fs.writeFileSync(destino, JSON.stringify({ quando: new Date().toISOString(), codigo: codigoMedido(raiz, 'previa'), onde: endereco || 'nesta máquina (servir.mjs --senha)', conferencias }, null, 1) + '\n'); }
  fim(ok ? 0 : 1);
} catch (e) {
  console.error(`o ensaio parou: ${e.message}`);
  fim(1);
}
