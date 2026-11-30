// Demonstração ao vivo, sem Keycloak e sem dados reais: cria a empresa de demonstração numa pasta temporária,
// sobe o servidor e põe três pessoas trabalhando pela API da estação (como se estivessem no Claude Code).
// Abra a vitrine no navegador e assista; Ctrl+C derruba o servidor e apaga a pasta.
//
// Uso: node scripts/demo-ao-vivo.mjs [--porta=3100] [--mundo=cidadela-de-gelo] [--foto=arquivo.png] [--ciclos=0]
//   --foto   fotografa a vitrine no primeiro commit (scripts/foto-mundo.mjs) e encerra
//   --ciclos quantas voltas de trabalho cada pessoa dá (0 = sem fim)
import { spawn, execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const op = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.join('=') || '1']; }));
const PORTA = +op.porta || 3100;
const MUNDO = op.mundo || 'cidadela-de-gelo';
const CICLOS = op.foto ? 1 : Math.max(0, +op.ciclos || 0);
const BASE = `http://127.0.0.1:${PORTA}`;
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));
const sorte = (a, b) => a + Math.random() * (b - a);

const dados = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-demo-'));
const env = { ...process.env, DATA_DIR: dados, APP_SECRET: crypto.randomBytes(24).toString('hex'), PORT: String(PORTA), APP_URL: BASE };
let servidor = null;
const encerrar = (codigo = 0) => {
  try { servidor?.kill('SIGTERM'); } catch { /* já saiu */ }
  try { fs.rmSync(dados, { recursive: true, force: true }); } catch { /* pasta temporária */ }
  process.exit(codigo);
};
process.on('SIGINT', () => encerrar(0));
process.on('SIGTERM', () => encerrar(0));

// 1) empresa de demonstração (seis pessoas, três agentes, um token por pessoa, vitrine "demo" ligada)
const empresa = JSON.parse(execFileSync(process.execPath, [path.join(ROOT, 'scripts/empresa-demo.mjs')], { env, encoding: 'utf8' }));
const tokens = empresa.tokens;

// 2) servidor
servidor = spawn(process.execPath, [path.join(ROOT, 'server/index.js')], { env, stdio: ['ignore', 'ignore', 'pipe'] });
let errosServidor = '';
servidor.stderr.on('data', (d) => { errosServidor = (errosServidor + d).slice(-2000); });
servidor.on('exit', (c) => { if (c) { console.error(`O servidor saiu com código ${c}.\n${errosServidor}`); encerrar(1); } });
for (let i = 0; ; i++) {
  try { if ((await fetch(`${BASE}/healthz`)).ok) break; } catch { /* ainda subindo */ }
  if (i > 60) { console.error(`O servidor não respondeu em ${BASE}.\n${errosServidor}`); encerrar(1); }
  await dormir(250);
}
const vitrine = `${BASE}/mundo.html?v=demo&mundo=${encodeURIComponent(MUNDO)}`;
console.log(`Vitrine ao vivo: ${vitrine}\nCtrl+C para encerrar (o servidor cai e a pasta temporária some).`);

// 3) três pessoas trabalhando, cada uma com o seu histórico (é dele que sai a classe)
const evento = async (quem, corpo) => {
  try {
    const r = await fetch(`${BASE}/api/estacao/evento`, { method: 'POST', headers: { authorization: `Bearer ${tokens[quem]}`, 'content-type': 'application/json' }, body: JSON.stringify({ v: 1, nivel: 'atividade', ...corpo }) });
    if (r.status !== 204) console.log(`${quem}: ${corpo.tipo} → ${r.status}`);
  } catch (e) { console.log(`${quem}: ${corpo.tipo} → ${e.message}`); }
};
const PESSOAS = [
  { id: 'bruno', historico: { fix: 40, feat: 12 }, tipos: ['fix', 'fix', 'feat', 'test'] },
  { id: 'carla', historico: { docs: 30, feat: 5 }, tipos: ['docs', 'docs', 'feat', 'refactor'] },
  { id: 'davi', historico: { perf: 28, fix: 6 }, tipos: ['perf', 'perf', 'refactor', 'chore'] },
];
const tamanho = () => { const r = Math.random(); return r < 0.5 ? 'p' : r < 0.85 ? 'm' : 'g'; };

async function trabalhar(p, atraso) {
  await dormir(atraso);
  await evento(p.id, { tipo: 'sessao_inicio', historico: p.historico });
  for (let volta = 0; CICLOS === 0 || volta < CICLOS; volta++) {
    await dormir(sorte(1500, 3000)); await evento(p.id, { tipo: 'pedido' });
    await dormir(sorte(1500, 2500)); await evento(p.id, { tipo: 'lendo' });
    await dormir(sorte(1500, 2500)); await evento(p.id, { tipo: 'editando' });
    await dormir(sorte(2000, 3000)); await evento(p.id, { tipo: 'teste', ok: Math.random() > 0.25 });
    await dormir(sorte(2000, 3000)); await evento(p.id, { tipo: 'teste', ok: true });
    await dormir(sorte(1000, 2000));
    const t = p.tipos[Math.floor(Math.random() * p.tipos.length)], tam = tamanho();
    await evento(p.id, { tipo: 'commit', commit: { tipo: t, tamanho: tam, arquivos: tam === 'p' ? 1 : tam === 'm' ? 3 : 8, mais: tam === 'p' ? 12 : tam === 'm' ? 120 : 600, menos: tam === 'p' ? 3 : 30 } });
    if (Math.random() < 0.4) { await dormir(2500); await evento(p.id, { tipo: 'push' }); }
    await dormir(sorte(5000, 9000)); await evento(p.id, { tipo: 'ocioso' });
  }
}
const trabalho = Promise.all(PESSOAS.map((p, i) => trabalhar(p, 2500 + i * 700)));

// 4) foto: espera o primeiro commit chegar à vitrine
if (op.foto) {
  const saida = path.resolve(op.foto);
  const foto = spawn(process.execPath, [path.join(ROOT, 'scripts/foto-mundo.mjs'), MUNDO, '--v=demo', `--porta=${PORTA}`, '--ate=commit', '--espera=1400', `--saida=${saida}`], { stdio: 'inherit' });
  const codigo = await new Promise((ok) => foto.on('exit', ok));
  encerrar(codigo || 0);
} else {
  await trabalho;
  if (CICLOS) encerrar(0);
}
