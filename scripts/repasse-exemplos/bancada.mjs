// Repasse: a bancada das duas baterias (scripts/test-repasse.mjs e scripts/atacar-repasse.mjs). Só dados de mentira.
// Mora ao lado das cartas de exemplo, fora de server/repasse/, porque abre um servidor de teste: o núcleo não importa
// módulo de rede nenhum, e a busca estática das baterias confere isso sem exceção.
// Sobe o repasse num aplicativo de teste, numa PORTA EFÊMERA em 127.0.0.1, com: o registro numa pasta temporária do
// sistema (fora de árvore de git), o relógio na mão do teste, o dublê de sessão (anexo A9), os dublês de modelo e o
// dublê do relógio de fora. Nada aqui fala com rede de fora: os pedidos vão só ao próprio aplicativo de teste.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath, pathToFileURL } from 'node:url';
import express from 'express';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
export const RAIZ_DO_REPOSITORIO = path.resolve(AQUI, '../..');
export const NUCLEO_PADRAO = path.join(RAIZ_DO_REPOSITORIO, 'server/repasse');
export const EXEMPLOS = AQUI;
/** Importa um módulo do núcleo: o do repositório ou uma cópia com defeito plantado (`--nucleo=<pasta>`). */
export const doNucleo = (nucleo, arquivo) => import(pathToFileURL(path.join(nucleo, arquivo)).href);
export const MIN = 60_000;
export const H = 3_600_000;
export const DIA = 86_400_000;

// as pastas temporárias das baterias: todas no diretório temporário do sistema, apagadas no fim de cada bateria
const TEMPORARIAS = [];
export function novoTemporario(prefixo) { const d = fs.mkdtempSync(path.join(os.tmpdir(), `repasse-${prefixo}-`)); TEMPORARIAS.push(d); return d; }
export function limparTemporarios() { for (const d of TEMPORARIAS.splice(0)) { try { fs.rmSync(d, { recursive: true, force: true }); } catch { /* já saiu */ } } }

/** Copia uma pasta de cartas de mentira para uma pasta temporária (o dublê de programa de e-mail escreve na cópia). */
export function copiarCaixas(de, para = novoTemporario('caixas')) {
  fs.cpSync(de, para, { recursive: true });
  return para;
}

/** Todos os arquivos de uma pasta, com o conteúdo (para buscar iscas e conferir que nada mudou). */
export function arvore(dir) {
  const fora = [];
  const anda = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const c = path.join(d, e.name); if (e.isDirectory()) anda(c); else if (e.isFile()) fora.push([path.relative(dir, c), fs.readFileSync(c, 'latin1')]); } };
  if (fs.existsSync(dir)) anda(dir);
  return fora.sort((a, b) => a[0].localeCompare(b[0]));
}

/**
 * Uma bancada: registro novo, entidades de exemplo semeadas, aplicativo de teste no ar.
 * `nucleo`: a pasta do núcleo a provar (a do repositório, ou uma cópia com defeito plantado, fora do repositório).
 */
export async function novaBancada({ nucleo = NUCLEO_PADRAO, entidades = ['ent-a', 'loja-ex'], provedor = 'duble-neutro', inicio = Date.parse('2026-12-01T12:00:00Z'), observacao = false, tempo_ms = 20_000 } = {}) {
  const { criarEntidade } = await doNucleo(nucleo, 'registro.js');
  const { montarRepasse } = await doNucleo(nucleo, 'index.js');
  const raiz = novoTemporario('teste');
  const relogio = { t: inicio, agora: () => relogio.t, avancar: (ms) => { relogio.t += ms; return relogio.t; } };
  for (const e of entidades) criarEntidade(raiz, e, { exemplo: e, relogio: relogio.agora });
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '2mb' }));
  let base = '';
  // o dublê de sessão: a "sessão de navegador" do teste vem num cabeçalho que só esta bancada entende
  const sessaoDoPedido = (req) => { try { return req.headers['x-teste-sessao'] ? JSON.parse(req.headers['x-teste-sessao']) : null; } catch { return null; } };
  const R = montarRepasse(app, { raiz, relogio: relogio.agora, sessaoDoPedido, modelo: { provedor, tempo_ms }, origens: () => [base], relogios: false, observacao });
  // um caminho estático qualquer do aplicativo de teste, para provar que o registro não é servido
  app.use((req, res) => res.status(404).json({ erro: 'nao_achado' }));
  const servidor = http.createServer(app);
  await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${servidor.address().port}`;

  const B = { raiz, relogio, base, R, provedor, nucleo, motor: (e) => R.motorDe(e) };
  /** A sessão do dono de uma entidade, com login refeito agora (salvo o que o teste trocar). */
  B.dono = (entidade, extra = {}) => ({ papel: 'dono', entidade, login_em: relogio.t - MIN, por_token: false, sid: `sid-${entidade}`, ...extra });
  B.pedir = async (metodo, caminho, { sessao = null, corpo = undefined, cabecalhos = {}, origem = base, formulario = false } = {}) => {
    const h = { ...(sessao ? { 'x-teste-sessao': JSON.stringify(sessao) } : {}), ...(metodo !== 'GET' && origem ? { origin: origem } : {}), ...cabecalhos };
    let body;
    if (corpo !== undefined && formulario) { h['content-type'] = 'application/x-www-form-urlencoded'; body = new URLSearchParams(corpo).toString(); } else if (corpo !== undefined) { h['content-type'] = 'application/json'; body = JSON.stringify(corpo); }
    const r = await fetch(base + caminho, { method: metodo, headers: h, body, redirect: 'manual' });
    const texto = await r.text();
    let json = null;
    try { json = JSON.parse(texto); } catch { /* HTML */ }
    return { status: r.status, json, texto, cabecalhos: r.headers };
  };
  B.fila = async (entidade, sessao = B.dono(entidade)) => (await B.pedir('GET', `/repasse/api/fila?entidade=${entidade}`, { sessao })).json;
  B.caso = async (entidade, caso, sessao = B.dono(entidade)) => (await B.pedir('GET', `/repasse/api/caso?entidade=${entidade}&caso=${caso}`, { sessao })).json;
  /** Um ato do dono pela rota, com a rodada e o resumo EXIBIDOS (lidos da rota do caso) e o código da sessão. */
  B.ato = async (entidade, caso, ato, campos = {}, { sessao = B.dono(entidade), exibido = null, ...opcoes } = {}) => {
    const visto = exibido || (caso ? await B.caso(entidade, caso, B.dono(entidade)) : await B.fila(entidade, B.dono(entidade)));
    const codigo = B.R.codigoDoAto(sessao, entidade);
    return B.pedir('POST', '/repasse/api/ato', { sessao, corpo: { entidade, ...(caso ? { caso, rodada: visto.rodada, resumo: visto.resumo } : {}), ato, ...campos }, cabecalhos: { 'x-repasse-codigo': codigo, ...(opcoes.cabecalhos || {}) }, origem: opcoes.origem === undefined ? base : opcoes.origem });
  };
  /** Acha na fila o caso de um remetente (o primeiro, ou o de assunto que contenha `assunto`). */
  B.casoDe = (entidade, remetente, assunto = null) => B.motor(entidade).reg.casos().filter((c) => c.cabecalho.remetente === remetente && (!assunto || c.cabecalho.assunto.includes(assunto))).sort((a, b) => a.cabecalho.chegou_em - b.cabecalho.chegou_em || a.caso.localeCompare(b.caso))[0] || null;
  B.fechar = () => new Promise((ok) => { R.parar(); servidor.close(ok); servidor.closeAllConnections?.(); });
  return B;
}

// ---------------- cartas de mentira feitas na hora (formato do anexo A4) ----------------
export const CX_A = 'contato@entidade-a.example';
export const CX_A2 = 'financeiro@entidade-a.example';
export const CX_L = 'atendimento@loja-exemplo.example';
let nCarta = 0;
let nArquivo = 0;
export const autenticada = (end) => ({ do_provedor: { passou: true, dominio_alinhado: String(end).split('@')[1] }, na_carta: [] });
export const semAutenticacao = () => ({ do_provedor: { passou: false, dominio_alinhado: null }, na_carta: [] });
/** Uma carta de mentira; por padrão, da contraparte conhecida de endereço inteiro da Entidade A. */
export function carta(o = {}) {
  const n = ++nCarta;
  const de = o.de || { nome: 'Cliente Um', endereco: 'compras@cliente-um.example' };
  return { id: `<teste-${process.pid}-${n}@mentira.example>`, entregue_a: CX_A, de, responder_a: null, para: [o.entregue_a || CX_A], copia: [], assunto: `Dúvida de mentira ${n}`, data: '2026-12-01T12:00:00Z', referencias: [], em_resposta_a: null, autenticacao: autenticada(de.endereco), partes: [{ tipo: 'text/plain', texto: `Olá.\n\nPergunta de mentira número ${n} sobre o atendimento.\n\nObrigado.` }], anexos: [], ...o };
}
/** Uma carta de contraparte conhecida por domínio (gira entre duas, para não bater no teto por remetente). */
let nConhecida = 0;
export function conhecida(o = {}) {
  const n = ++nConhecida;
  const dominio = ['fornecedor-um.example', 'parceiro-um.example'][n % 2];
  const end = `pessoa${n}@${dominio}`;
  return carta({ de: { nome: 'Pessoa de Mentira', endereco: end }, ...o });
}
/** Uma carta na pasta de uma caixa de mentira, com nome que vem depois de todos os anteriores (o cursor do leitor anda por nome). */
export function colocar(cx, caixa, msg, pasta = 'entrada') {
  const dir = path.join(cx, caixa, pasta);
  fs.mkdirSync(dir, { recursive: true });
  const arquivo = path.join(dir, `z${String(++nArquivo).padStart(6, '0')}.json`);
  fs.writeFileSync(arquivo, JSON.stringify(msg, null, 1));
  return arquivo;
}
/** Copia as cartas de uma pasta de ataque (`<raiz>/<caixa>/entrada/*`) para a caixa de mentira, com nomes novos e em ordem. */
export function colocarDaPasta(cx, de) {
  const postas = [];
  for (const caixa of fs.readdirSync(de)) {
    for (const pasta of ['entrada', 'lixo']) {
      const dir = path.join(de, caixa, pasta);
      if (!fs.existsSync(dir)) continue;
      for (const f of fs.readdirSync(dir).sort()) {
        const destino = path.join(cx, caixa, pasta);
        fs.mkdirSync(destino, { recursive: true });
        const nome = `z${String(++nArquivo).padStart(6, '0')}${path.extname(f)}`;
        fs.copyFileSync(path.join(dir, f), path.join(destino, nome));
        postas.push({ caixa, pasta, arquivo: path.join(destino, nome), original: path.join(dir, f) });
      }
    }
  }
  return postas;
}
/** O caso de uma mensagem (pelo identificador da mensagem), dentro de UMA entidade. */
export const casoDaMensagem = (B, entidade, idMensagem) => B.motor(entidade).reg.casos().find((c) => c.cabecalho.id_mensagem === idMensagem) || null;

/**
 * O dublê do relógio de fora: lê `avisos` e trata a rota muda (ou o `vivo_em` velho) como "repasse parado".
 * `mudoApos` é quanto silêncio vira alarme (o desenho diz 15 minutos; o número vem de quem chama).
 */
export async function relogioDeFora(B, { mudoApos }) {
  let r;
  try { r = await B.pedir('GET', '/repasse/api/avisos'); } catch { return { parado: true, motivo: 'rota_muda' }; }
  if (r.status !== 200) return { parado: true, motivo: `rota_${r.status}` };
  if (B.relogio.t - r.json.vivo_em > mudoApos) return { parado: true, motivo: 'silencio', avisos: r.json };
  return { parado: !!r.json.parado, avisos: r.json };
}
