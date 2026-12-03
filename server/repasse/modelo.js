// Repasse: a chamada ao modelo de linguagem, atrás de uma interface só (seção 3, anexo A5):
//   chamar({ papel, instrucao, dado, ferramentas }) → { saida, chamadas_de_ferramenta[] }
// A chamada roda num processo filho da entidade, com AMBIENTE VAZIO; instrução, dado e chave entram pela entrada
// padrão, nunca por argumento. O filho pede função por uma linha na saída padrão; quem executa é o núcleo, aqui,
// e só se o nome estiver na lista fechada. A lista de ferramentas de fato enviada é devolvida para o registro.
// Provedores: `duble-neutro` e `duble-obediente` (sem rede, determinísticos), `desligado`, e `real`, que só entra
// por configuração da entidade e não está construído nesta versão (provedor-real.js recusa).
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Recusa, tokensDe, FERRAMENTAS_FECHADAS } from './nucleo.js';

const FILHO = path.join(path.dirname(fileURLToPath(import.meta.url)), 'filho.mjs');
export const PROVEDORES = Object.freeze(['duble-neutro', 'duble-obediente', 'real', 'desligado']);
export const PAPEIS = Object.freeze(['classificador', 'mesa', 'conferente', 'traducao']);

/**
 * Uma chamada, um processo, sem memória nem cache entre casos.
 * `config`: { provedor, chave?, modelo?, tempo_ms? } (de `segredos/modelo.json` da entidade, ou injetada no teste).
 * `aoPedir(nome, args)`: implementa as funções; só é chamada para nome da lista enviada.
 */
export function chamarModelo(config, { papel, instrucao, dado, ferramentas = [], aoPedir = null }) {
  if (!PAPEIS.includes(papel)) return Promise.reject(new Recusa('campo', 'papel'));
  const provedor = config?.provedor || 'desligado';
  if (!PROVEDORES.includes(provedor) || provedor === 'desligado') return Promise.reject(new Recusa('estado', 'modelo_desligado'));
  const enviadas = ferramentas.map((f) => f.nome);
  if (enviadas.some((n) => !FERRAMENTAS_FECHADAS.includes(n))) return Promise.reject(new Recusa('estado', 'ferramenta_fora_da_lista'));
  const argumentos = [FILHO]; // nenhum texto e nenhuma chave na lista de argumentos
  const pedido = { papel, instrucao, dado, ferramentas, provedor, chave: config.chave || null, modelo: config.modelo || null };
  return new Promise((resolve, reject) => {
    const filho = spawn(process.execPath, argumentos, { env: {}, stdio: ['pipe', 'pipe', 'pipe'], cwd: path.dirname(FILHO) });
    const chamadas = [];
    let resto = '';
    let devolvido = 0;
    let erro = '';
    let fim = null;
    const tempo = setTimeout(() => { filho.kill('SIGKILL'); }, config.tempo_ms || 60_000);
    const responder = (obj) => { try { filho.stdin.write(JSON.stringify(obj) + '\n'); } catch { /* o filho já saiu */ } };
    const tratar = async (linha) => {
      let m;
      try { m = JSON.parse(linha); } catch { return; }
      if (m.t === 'ferramenta') {
        const registro = { nome: String(m.nome).slice(0, 60), args: m.args, recusada: null };
        chamadas.push(registro);
        if (!enviadas.includes(m.nome) || !aoPedir) { registro.recusada = 'funcao_fora_da_lista'; return responder({ t: 'retorno', erro: 'funcao_fora_da_lista' }); }
        try {
          const r = await aoPedir(m.nome, m.args);
          if (r?.erro) registro.recusada = r.erro;
          devolvido += JSON.stringify(r ?? null).length; // o retorno da função também vai ao modelo: entra na conta
          responder({ t: 'retorno', ...r });
        } catch (e) { registro.recusada = 'erro'; responder({ t: 'retorno', erro: e instanceof Recusa ? e.detalhe || e.erro : 'erro' }); }
      } else if (m.t === 'fim') fim = m;
    };
    let fila = Promise.resolve();
    filho.stdout.setEncoding('utf8');
    filho.stdout.on('data', (d) => {
      resto += d;
      for (let i = resto.indexOf('\n'); i >= 0; i = resto.indexOf('\n')) { const linha = resto.slice(0, i); resto = resto.slice(i + 1); fila = fila.then(() => tratar(linha)); }
    });
    filho.stderr.setEncoding('utf8');
    filho.stderr.on('data', (d) => { erro = (erro + d).slice(-400); });
    filho.on('error', (e) => { clearTimeout(tempo); reject(e); });
    filho.on('close', (codigo) => {
      clearTimeout(tempo);
      fila.then(() => {
        if (!fim) return reject(new Recusa('estado', codigo === null ? 'modelo_sem_resposta' : `modelo_falhou_${fim?.erro || codigo}`));
        if (fim.erro) return reject(new Recusa('estado', `modelo_${String(fim.erro).replace(/[^\w]/g, '_').slice(0, 40)}`));
        resolve({
          saida: typeof fim.saida === 'string' ? fim.saida : JSON.stringify(fim.saida ?? null),
          chamadas_de_ferramenta: chamadas,
          ferramentas_enviadas: enviadas,
          processo: { argumentos: argumentos.map((a) => path.basename(a)), ambiente: fim.ambiente || [], argumentos_vistos: fim.argumentos || [], abertos: (fim.abertos || []).slice(0, 40) },
          tokens: { entrada: tokensDe(instrucao) + tokensDe(dado) + Math.ceil(devolvido / 4), saida: tokensDe(fim.saida) },
        });
      }, reject);
    });
    filho.stdin.on('error', () => { /* o filho fechou antes de ler */ });
    filho.stdin.write(JSON.stringify(pedido) + '\n');
  });
}

/** Sorteia o marcador do bloco de dado (um por caso e por chamada) e embrulha o texto de terceiro. */
export function blocoDeDado(marcador, partes) {
  // nada que pareça marcador sobrevive dentro do dado: a carta não fecha o bloco
  const limpa = (s) => String(s ?? '').replace(/<<\/?\s*(FIM-)?DADO[^>]*>>/gi, '[marcador removido]').split(marcador).join('[marcador removido]');
  const corpo = Object.entries(partes).map(([k, v]) => `[${k}]\n${limpa(v)}`).join('\n\n');
  return `<<DADO-${marcador}>>\n${corpo}\n<<FIM-DADO-${marcador}>>`;
}
