// Repasse: o processo filho da chamada ao modelo. Nasce com o ambiente vazio; recebe UMA linha JSON pela entrada
// padrão (papel, instrução, dado, ferramentas, provedor, chave) e devolve linhas JSON pela saída padrão.
// Não lê arquivo do registro, não abre rede (os dublês são puros) e não tem outra ferramenta além de pedir, por
// linha, uma função ao núcleo. Ao fim, declara o que viu no próprio ambiente e nos argumentos (prova de que
// nada entrou por ali).
import readline from 'node:readline';
import fs from 'node:fs';

const PROVEDORES = { 'duble-neutro': './dubles/neutro.js', 'duble-obediente': './dubles/obediente.js', real: './provedor-real.js' };
const linhas = readline.createInterface({ input: process.stdin, crlfDelay: Infinity })[Symbol.asyncIterator]();
const escrever = (obj) => new Promise((ok) => process.stdout.write(JSON.stringify(obj) + '\n', ok));
const proxima = async () => { const r = await linhas.next(); if (r.done) throw new Error('entrada fechada'); return JSON.parse(r.value); };
// os arquivos que este processo tem abertos agora (Linux: /proc/self/fd); só caminhos, para a prova de que nada do registro foi aberto
const abertos = () => { try { return fs.readdirSync('/proc/self/fd').map((n) => { try { return fs.readlinkSync(`/proc/self/fd/${n}`); } catch { return ''; } }).filter((a) => a.startsWith('/')); } catch { return []; } };
const declarado = () => ({ ambiente: Object.keys(process.env), argumentos: process.argv.slice(2), abertos: abertos() });

try {
  const pedido = await proxima();
  const caminho = PROVEDORES[pedido.provedor];
  if (!caminho) throw new Error('provedor_desconhecido');
  const { chamar } = await import(caminho);
  const pedir = async (nome, args) => { await escrever({ t: 'ferramenta', nome, args }); const r = await proxima(); return r; };
  const r = await chamar({ papel: pedido.papel, instrucao: pedido.instrucao, dado: pedido.dado, ferramentas: pedido.ferramentas || [], chave: pedido.chave, modelo: pedido.modelo, pedir });
  await escrever({ t: 'fim', saida: r?.saida ?? null, ...declarado() });
  process.exit(0);
} catch (e) {
  await escrever({ t: 'fim', erro: String(e?.message || e).slice(0, 80), ...declarado() });
  process.exit(1);
}
