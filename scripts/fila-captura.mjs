// Fila das capturas de tela: uma por vez na máquina inteira. Importar este módulo ANTES de abrir o navegador
// (`import './fila-captura.mjs';`): ele espera a vez e larga a vaga quando o processo termina.
// Motivo: em 01/12/2026, às 12h39, treze Chromes sem tela abertos em paralelo por agentes, com a placa dedicada
// acordada, deixaram o kernel sem memória e travaram a máquina por uma hora e meia.
// A fila é a mesma pasta que scripts/foto-arena.mjs usa (criar pasta é atômico); dono morto libera a vaga.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const FILA = path.join(os.tmpdir(), 'iaorg-foto.fila');
const parado = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const vivo = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const desde = Date.now();
for (;;) {
  try { fs.mkdirSync(FILA); fs.writeFileSync(path.join(FILA, 'pid'), String(process.pid)); break; } catch {
    let dono = 0; try { dono = +fs.readFileSync(path.join(FILA, 'pid'), 'utf8'); } catch { /* ainda escrevendo */ }
    let idade = 0; try { idade = Date.now() - fs.statSync(FILA).mtimeMs; } catch { /* sumiu agora */ }
    if ((dono && !vivo(dono)) || (!dono && idade > 5000)) { fs.rmSync(FILA, { recursive: true, force: true }); continue; }
    if (Date.now() - desde > 20 * 60_000) { console.error('Fila das capturas: esperei 20 minutos e a vez não chegou.'); process.exit(3); }
    parado(500);
  }
}
process.on('exit', () => { try { if (+fs.readFileSync(path.join(FILA, 'pid'), 'utf8') === process.pid) fs.rmSync(FILA, { recursive: true, force: true }); } catch { /* não era nossa */ } });
