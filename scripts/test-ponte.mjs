// Teste da ponte pública (AR-PUBL-013 a 015, 017), sem rede externa: um servidor HTTP local, em 127.0.0.1, faz o papel
// da ponte do site (a mesma função de mundos/netlify/functions/ponte.mjs, com um armazenamento em memória e um relógio
// de teste), e o publicador de verdade (server/ponte.js) empurra para ela os dados de uma empresa cheia de segredo.
// Confere: token, corpo grande, formato, ordem dos eventos, os últimos 200, o 404 depois de 90 s, o limite de
// aplausos, o cache curto da borda, a trava do portão, o corte do publicador (nada sensível sai), a falha de rede que
// não atrasa o servidor e a queda da página para os melhores momentos em até 2 minutos. Depois da auditoria de
// 03/12/2026: só texto de catálogo passa (conferido contra public/arquetipos.js, server/vitrine.js e
// public/worlds/index.js), a loja leva o contexto da publicação e só a produção liga a ponte, a leitura passa o que está
// guardado pela regra de hoje, "desde" estrito, o limite do aplauso antes da loja e nenhuma conexão para fora (fetch,
// http, https, net e tls).
// Uso: node scripts/test-ponte.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import net from 'node:net';
import tls from 'node:tls';
import https from 'node:https';
import { Readable } from 'node:stream';
import { monitorEventLoopDelay } from 'node:perf_hooks';

const dadosProprios = !process.env.DATA_DIR;
process.env.DATA_DIR ||= fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-ponte-'));
process.env.APP_SECRET ||= 'segredo-de-teste-da-ponte';
delete process.env.PONTE_URL; delete process.env.PONTE_TOKEN;
const raiz = path.resolve(import.meta.dirname, '..');
const { createCompany } = await import('../server/companies.js');
const { hub, snapshotHooks } = await import('../server/engine.js');
const V = await import('../server/vitrine.js');
const P = await import('../server/ponte.js');
const F = await import('../mundos/netlify/functions/ponte.mjs');

let fail = 0, n = 0;
const check = (label, ok) => { n++; console.log(`${ok ? 'OK    ' : 'FALHOU'} ${label}`); if (!ok) fail++; };
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));
// nada de rede de fora: qualquer fetch para fora de 127.0.0.1 derruba o teste, e qualquer conexão TCP ou TLS (http,
// https, net e tls passam todos por net.Socket.prototype.connect) para fora da própria máquina é recusada na hora
const fetchOriginal = globalThis.fetch;
globalThis.fetch = (u, o) => { const h = new URL(String(u)).hostname; if (h !== '127.0.0.1') throw new Error(`rede externa: ${h}`); return fetchOriginal(u, o); };
const LOCAIS = new Set(['127.0.0.1', 'localhost', '::1', undefined, '']);
const conectarOriginal = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const o = Array.isArray(args[0]) ? args[0][0] : args[0];
  const host = o && typeof o === 'object' ? (o.path ? '127.0.0.1' : o.host) : typeof args[1] === 'string' ? args[1] : undefined;
  if (!LOCAIS.has(host)) throw new Error(`rede externa: ${host}`);
  return conectarOriginal.apply(this, args);
};

// ---------------- a ponte, num servidor local ----------------
const relogio = { t: Date.UTC(2026, 11, 2, 15, 0, 0) };
const agora = () => relogio.t;
const avancar = (ms) => { relogio.t += ms; };
function memoria() {
  const m = new Map(); let k = 0; const cont = { leituras: 0, escritas: 0 };
  return {
    cont, mapa: m,
    async ler(ch) { cont.leituras++; const x = m.get(ch); return x ? { valor: structuredClone(x.valor), etag: x.etag } : null; },
    async gravar(ch, v, etag) { cont.escritas++; const x = m.get(ch); if (etag ? !x || x.etag !== etag : !!x) return false; m.set(ch, { valor: structuredClone(v), etag: `e${++k}` }); return true; },
  };
}
const TOKEN = 'token-de-teste-da-ponte-com-32-letras';
const recebidos = []; // os corpos crus que chegaram à ponte (para procurar vazamento)
async function servir(handler, { guardarCorpo = false } = {}) {
  const srv = http.createServer(async (req, res) => {
    try {
      const h = {};
      for (const k of ['content-type', 'content-length', 'authorization']) if (req.headers[k]) h[k] = req.headers[k];
      let body;
      if (!['GET', 'HEAD'].includes(req.method)) {
        if (guardarCorpo) { const partes = []; for await (const p of req) partes.push(p); const b = Buffer.concat(partes); recebidos.push(b.toString('utf8')); body = b; }
        else body = Readable.toWeb(req);
      }
      const r = await handler(new Request(`http://127.0.0.1${req.url}`, { method: req.method, headers: h, body, duplex: 'half' }), req.headers['x-ip-teste'] || '127.0.0.1');
      res.writeHead(r.status, Object.fromEntries(r.headers));
      res.end(req.method === 'HEAD' ? undefined : Buffer.from(await r.arrayBuffer()));
    } catch (e) { if (!res.headersSent) res.writeHead(500); res.end(String(e.message)); }
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  return { srv, base: `http://127.0.0.1:${srv.address().port}` };
}
const arm = memoria();
const registros = [];
const ponte = F.criarPonte({ armazenamento: arm, token: TOKEN, portaoAberto: true, slugs: ['arena'], agora, registrar: (l) => registros.push(l) });
const { srv, base } = await servir(ponte, { guardarCorpo: true });
const pedir = (p, o = {}) => fetch(`${base}${p}`, o);
const postar = (corpo, { token = TOKEN, slug = 'arena', tipo = 'application/json' } = {}) => pedir(`/api/ponte/${slug}`, { method: 'POST', headers: { 'content-type': tipo, ...(token != null ? { authorization: `Bearer ${token}` } : {}) }, body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo) });
const ler = async (p) => { const r = await pedir(p); return { r, j: r.headers.get('content-type')?.includes('json') ? await r.json() : null }; };

// um retrato e eventos válidos, no formato do corte do publicador (o arquétipo é o do catálogo, letra por letra)
const ARQ = { ...F.CATALOGO.arquetipos.find((q) => q.id === 'arquimago') };
const AG = (i, extra = {}) => ({ id: `v${String(i).padStart(10, '0')}`, nome: 'Arquimago', humano: true, online: true, cor: '#8f7fd0', look: { char: 'mage', parts: { Hat: true }, outfit: '', item: '', scale: 1 }, arquetipo: ARQ, estacao: { on: true, kind: 'editando', label: 'escrevendo código' }, status: 'working', nivel: null, ...extra });
const RETRATO = { empresa: { nome: '' }, mundo: 'arena-das-tres-rotas', agentes: [AG(1), AG(2, { humano: false, nome: 'Agente de IA', arquetipo: null, estacao: null, look: null, nivel: null })], objetivo: { titulo: '', progresso: 0.5 }, aplausos: 0 };
const EV = (i) => ({ em: agora(), msg: { tipo: 'estacao', id: AG(1).id, ev: { tipo: 'commit', commit: { tipo: 'feat', tamanho: i % 3 === 0 ? 'g' : 'p' } } } });

// ---------------- 0. o catálogo da ponte é o mesmo do servidor e das páginas; a barreira de rede funciona ----------------
{
  const { ARQUETIPOS, APRENDIZ } = await import('../public/arquetipos.js');
  const { MUNDOS } = await import('../public/worlds/index.js');
  const pub = (a) => ({ id: a.id, titulo: a.titulo, personagem: a.personagem, cor: a.cor, significado: a.significado });
  const ord = (l) => JSON.stringify([...l].sort((x, y) => x.id.localeCompare(y.id)));
  check('o catálogo de arquétipos da ponte é igual ao de public/arquetipos.js (título, personagem, cor e significado)', ord(Object.values(ARQUETIPOS).map(pub)) === ord(F.CATALOGO.arquetipos) && JSON.stringify(pub(APRENDIZ)) === JSON.stringify(F.CATALOGO.aprendiz));
  const pat = /PATENTES\s*=\s*(\[[^;]*\]);/.exec(fs.readFileSync(path.join(raiz, 'public/arquetipos.js'), 'utf8'));
  check('as patentes da ponte são as de public/arquetipos.js', !!pat && JSON.stringify(Function(`return ${pat[1]}`)().map((x) => x[1]).filter(Boolean)) === JSON.stringify(F.CATALOGO.patentes));
  const rot = /const ROTULO_ESTACAO = (\{[\s\S]*?\n\});/.exec(fs.readFileSync(path.join(raiz, 'server/vitrine.js'), 'utf8'));
  check('os rótulos de estação da ponte são os de server/vitrine.js', !!rot && JSON.stringify(Function(`return ${rot[1]}`)()) === JSON.stringify(F.CATALOGO.rotulos));
  check('os mundos da ponte são os de public/worlds/index.js', JSON.stringify(MUNDOS.map((m) => m.id)) === JSON.stringify(F.CATALOGO.mundos));
  check('a lista de títulos de objetivo aprovados é a mesma no publicador e na ponte (e vazia até a decisão do dono)', JSON.stringify(P.OBJETIVOS_APROVADOS) === JSON.stringify(F.OBJETIVOS_APROVADOS) && F.OBJETIVOS_APROVADOS.length === 0);
  const barrou = (fn) => { try { const s = fn(); s?.destroy?.(); return false; } catch (e) { return /rede externa/.test(e.message); } };
  check('a barreira de rede do teste recusa conexão para fora por net, tls, http e https (não só por fetch)',
    barrou(() => new net.Socket().connect(9, '192.0.2.1')) && barrou(() => tls.connect({ host: '192.0.2.1', port: 9 })) && barrou(() => http.get('http://192.0.2.1:9/')) && barrou(() => https.get('https://192.0.2.1:9/')));
}

// ---------------- 1. a trava do portão e os endereços ----------------
{
  const a2 = memoria();
  const fechada = F.criarPonte({ armazenamento: a2, token: TOKEN, portaoAberto: false, slugs: ['arena'], agora });
  const rotas = [['/api/ponte/arena', 'POST'], ['/api/vitrine/arena', 'GET'], ['/api/vitrine/arena/eventos?desde=0', 'GET'], ['/api/vitrine/arena/aplauso', 'POST']];
  const st = [];
  for (const [p, m] of rotas) st.push((await fechada(new Request(`http://x${p}`, { method: m, headers: { authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' }, body: m === 'POST' ? JSON.stringify({ retrato: RETRATO }) : undefined }))).status);
  check('portão fechado na montagem: as quatro rotas respondem 404 e o armazenamento nem é tocado', st.every((s) => s === 404) && a2.cont.leituras === 0 && a2.cont.escritas === 0);
  const fonte = fs.readFileSync(path.join(raiz, 'mundos/netlify/functions/ponte.mjs'), 'utf8');
  check('o arquivo da função, como está no git, tem a trava fechada, nenhum endereço e nenhum contexto', fonte.includes('const PORTAO_ABERTO_NA_MONTAGEM = false;') && fonte.includes('const SLUGS_DA_MONTAGEM = [];') && fonte.includes("const CONTEXTO_DA_MONTAGEM = '';"));
  // a cópia que a montagem faz (mesmas trocas de mundos/montagem/arena.mjs), em três contextos: só a produção liga
  const { semComentarios } = await import('../mundos/montagem/ler-js.mjs');
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-ponte-copia-'));
  const ligada = {};
  process.env.PONTE_TOKEN = TOKEN;
  for (const ctx of ['production', 'deploy-preview', 'branch-deploy']) {
    const arq = path.join(pasta, `ponte-${ctx}.mjs`);
    fs.writeFileSync(arq, semComentarios(fonte.replace('const PORTAO_ABERTO_NA_MONTAGEM = false;', 'const PORTAO_ABERTO_NA_MONTAGEM = true;').replace('const SLUGS_DA_MONTAGEM = [];', 'const SLUGS_DA_MONTAGEM = ["arena"];').replace("const CONTEXTO_DA_MONTAGEM = '';", `const CONTEXTO_DA_MONTAGEM = ${JSON.stringify(ctx)};`)));
    const mod = await import(arq);
    // sem token no envio: a ponte ligada responde 401 (antes de tocar na loja); a desligada, 404
    ligada[ctx] = (await mod.default(new Request('http://x/api/ponte/arena', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }), {})).status;
  }
  delete process.env.PONTE_TOKEN;
  fs.rmSync(pasta, { recursive: true, force: true });
  check(`a cópia da montagem só liga na produção (produção ${ligada.production}, prévia de PR ${ligada['deploy-preview']}, rascunho de ramo ${ligada['branch-deploy']})`, ligada.production === 401 && ligada['deploy-preview'] === 404 && ligada['branch-deploy'] === 404);
  check('a loja leva o contexto no nome: a prévia nunca escreve no que a produção lê', F.nomeDaLoja('production') === 'ponte-arena-production' && F.nomeDaLoja('deploy-preview') !== F.nomeDaLoja('production') && F.nomeDaLoja('') === 'ponte-arena-sem-contexto' && F.nomeDaLoja('../x') === 'ponte-arena-sem-contexto');
  const semToken = F.criarPonte({ armazenamento: memoria(), token: '', portaoAberto: true, slugs: ['arena'], agora });
  check('sem PONTE_TOKEN na hospedagem: o envio responde 404 (ponte desligada)', (await semToken(new Request('http://x/api/ponte/arena', { method: 'POST', headers: { authorization: 'Bearer ', 'content-type': 'application/json' }, body: '{}' }))).status === 404);
  check('endereço fora da lista da montagem: 404', (await postar({ retrato: RETRATO }, { slug: 'outra-empresa' })).status === 404 && (await pedir('/api/vitrine/outra-empresa')).status === 404);
  check('caminho estranho: 404', (await pedir('/api/ponte/arena/eventos', { method: 'POST' })).status === 404 && (await pedir('/api/vitrine/arena/x')).status === 404 && (await pedir('/api/vitrine/..%2Farena')).status === 404);
}

// ---------------- 2. token ----------------
{
  const casos = [['sem token', null], ['token errado do mesmo tamanho', TOKEN.replace(/.$/, 'X')], ['token curto', 'abc'], ['token longo', TOKEN + TOKEN], ['token vazio', '']];
  const st = [];
  for (const [, tk] of casos) st.push((await postar({ retrato: RETRATO }, { token: tk })).status);
  check(`token errado recusado (${casos.map((c) => c[0]).join(', ')}): 401`, st.every((s) => s === 401) && arm.mapa.size === 0);
  const r = await pedir('/api/ponte/arena', { method: 'POST', headers: { authorization: `bearer ${TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify({ retrato: RETRATO }) });
  check('"bearer" minúsculo não vale (formato exato do cabeçalho)', r.status === 401);
  check('token comparado por resumo e timingSafeEqual (tempo constante)', /timingSafeEqual\(sha\(/.test(fs.readFileSync(path.join(raiz, 'mundos/netlify/functions/ponte.mjs'), 'utf8')) && F.tokenConfere(`Bearer ${TOKEN}`, TOKEN) && !F.tokenConfere(`Bearer ${TOKEN} `, TOKEN));
  check('GET no endereço do publicador: 405', (await pedir('/api/ponte/arena')).status === 405);
}

// ---------------- 3. corpo grande e formato ----------------
{
  const grande = JSON.stringify({ retrato: RETRATO, eventos: [], x: 'a'.repeat(70 * 1024) });
  check('corpo acima de 64 KB (com tamanho declarado): 413', (await postar(grande)).status === 413);
  // sem tamanho declarado: o corpo chega em pedaços e a ponte para de ler no 64º KB
  const pedacos = new ReadableStream({ start(c) { for (let i = 0; i < 80; i++) c.enqueue(new TextEncoder().encode('x'.repeat(1024))); c.close(); } });
  const r = await fetch(`${base}/api/ponte/arena`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${TOKEN}` }, body: pedacos, duplex: 'half' });
  check('corpo acima de 64 KB em pedaços (sem tamanho declarado): 413', r.status === 413);
  check('tipo que não é JSON: 415', (await postar('{}', { tipo: 'text/plain' })).status === 415);
  check('JSON quebrado: 400', (await postar('{"retrato":')).status === 400);
  const ruins = {
    'chave a mais no corpo': { retrato: RETRATO, eventos: [], extra: 1 },
    'retrato com chave a mais': { retrato: { ...RETRATO, email: 'x' } },
    'nome da empresa no retrato': { retrato: { ...RETRATO, empresa: { nome: 'Empresa Sigilosa' } } },
    'e-mail no nome do herói': { retrato: { ...RETRATO, agentes: [AG(1, { nome: 'canarina@sigilosa.example' })] } },
    'caminho no rótulo da estação': { retrato: { ...RETRATO, agentes: [AG(1, { estacao: { on: true, kind: 'editando', label: 'editando /cofre/planilha.csv' } })] } },
    'id real em vez do opaco': { retrato: { ...RETRATO, agentes: [AG(1, { id: 'canarina' })] } },
    'nível fora de 1 a 60': { retrato: { ...RETRATO, agentes: [AG(1, { nivel: 99 })] } },
    // o nível e o total de aplausos não saem da empresa (decisão do dono de 05/12/2026): só null e 0, e o evento de nível não passa
    'nível de uma pessoa (3)': { retrato: { ...RETRATO, agentes: [AG(1, { nivel: 3 })] } },
    'nível de um agente de IA (1)': { retrato: { ...RETRATO, agentes: [AG(2, { humano: false, nome: 'Agente de IA', arquetipo: null, estacao: null, look: null, nivel: 1 })] } },
    'total de aplausos no retrato (4242)': { retrato: { ...RETRATO, aplausos: 4242 } },
    'total de aplausos no evento de aplauso (7)': { eventos: [{ em: agora(), msg: { tipo: 'aplauso', total: 7, n: 1 } }] },
    'evento de nível': { eventos: [{ em: agora(), msg: { tipo: 'evento', id: AG(1).id, ev: { tipo: 'nivel', nivel: 4 } } }] },
    'objetivo com caractere de controle': { retrato: { ...RETRATO, objetivo: { titulo: 'a\u0000b', progresso: 0.1 } } },
    // os oito formatos do ataque da auditoria (texto que não é de catálogo, com letras e espaços que a regra antiga aceitava)
    'nome de gente no nome do herói': { retrato: { ...RETRATO, agentes: [AG(1, { nome: 'Canarina Segredina' })] } },
    'nome de arquivo no rótulo da estação (sem barra nem número)': { retrato: { ...RETRATO, agentes: [AG(1, { estacao: { on: true, kind: 'editando', label: 'planilha sigilosa de cobrança' } })] } },
    'domínio da empresa no significado do arquétipo': { retrato: { ...RETRATO, agentes: [AG(1, { arquetipo: { ...ARQ, significado: 'Empresa Sigilosa ponto com' } })] } },
    'cargo e empresa no título do arquétipo': { retrato: { ...RETRATO, agentes: [AG(1, { nome: 'Diretora da Sigilosa', arquetipo: { ...ARQ, titulo: 'Diretora da Sigilosa' } })] } },
    'id de arquétipo com nome de pessoa': { retrato: { ...RETRATO, agentes: [AG(1, { arquetipo: { ...ARQ, id: 'canarina' } })] } },
    'mundo com o nome da empresa': { retrato: { ...RETRATO, mundo: 'empresa-sigilosa' } },
    'texto livre no título do objetivo': { retrato: { ...RETRATO, objetivo: { titulo: 'Projeto Cofre da Sigilosa', progresso: 0.1 } } },
    'nome da pessoa no nome do agente de IA': { retrato: { ...RETRATO, agentes: [AG(2, { humano: false, nome: 'Canarina', arquetipo: null, estacao: null, look: null, nivel: null })] } },
    'patente inventada no título': { retrato: { ...RETRATO, agentes: [AG(1, { nome: 'Arquimago Sigiloso', arquetipo: { ...ARQ, titulo: 'Arquimago Sigiloso' } })] } },
    'cor do arquétipo trocada': { retrato: { ...RETRATO, agentes: [AG(1, { arquetipo: { ...ARQ, cor: '#000000' } })] } },
    'agente de IA com arquétipo': { retrato: { ...RETRATO, agentes: [AG(2, { humano: false, nome: 'Agente de IA', estacao: null, look: null, nivel: null })] } },
    'evento de tipo desconhecido': { eventos: [{ em: agora(), msg: { tipo: 'mensagem', texto: 'pedido sigiloso' } }] },
    'evento com texto a mais': { eventos: [{ em: agora(), msg: { tipo: 'agente', id: AG(1).id, status: 'working', balao: 'sigiloso' } }] },
    'pedido com foco e runas': { eventos: [{ em: agora(), msg: { tipo: 'estacao', id: AG(1).id, ev: { tipo: 'pedido', assinatura: { energia: 0.5, escala: 'media', intencao: 'criar', rajada: 1, foco: ['negocio'] } } } }] },
    'rajada acima de 20 (o contrato diz de 1 a 20)': { eventos: [{ em: agora(), msg: { tipo: 'estacao', id: AG(1).id, ev: { tipo: 'pedido', assinatura: { energia: 0.5, escala: 'media', intencao: 'criar', rajada: 21 } } } }] },
    'commit com assunto': { eventos: [{ em: agora(), msg: { tipo: 'estacao', id: AG(1).id, ev: { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p', assunto: 'feat: cobrança sigilosa' } } } }] },
    'hora de evento absurda': { eventos: [{ em: 1, msg: EV(1).msg }] },
    'mais de 200 eventos num envio': { eventos: Array.from({ length: 201 }, (_, i) => EV(i)) },
    'envio vazio': { eventos: [] },
  };
  const falhos = [];
  for (const [nome, corpo] of Object.entries(ruins)) { const s = (await postar(corpo)).status; if (s !== 400) falhos.push(`${nome}: ${s}`); }
  check(`formato errado recusado com 400 (${Object.keys(ruins).length} casos)`, falhos.length === 0 || (console.log('   passaram:', falhos), false));
  check('nada foi guardado depois das recusas', arm.mapa.size === 0);
  check('a resposta da recusa não repete o valor recusado', !(await (await postar(ruins['nome da empresa no retrato'])).text()).includes('Sigilosa'));
  // o formato que o publicador manda passa: nivel null em cada agente, aplausos 0, o aplauso com total 0 e o n
  const p3 = F.criarPonte({ armazenamento: memoria(), token: TOKEN, portaoAberto: true, slugs: ['arena'], agora });
  const certo = { retrato: RETRATO, eventos: [{ em: agora(), msg: { tipo: 'aplauso', total: 0, n: 3 } }, { em: agora(), msg: { tipo: 'evento', id: AG(1).id, ev: { tipo: 'tarefa_concluida' } } }] };
  const r3 = await p3(new Request('http://x/api/ponte/arena', { method: 'POST', headers: { authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify(certo) }));
  check('o formato do publicador passa: nivel null em cada agente, aplausos 0 no retrato e o aplauso com total 0 (só o n conta)', r3.status === 200);
}

// ---------------- 4. ordem, os últimos 200, cache curto ----------------
{
  const r1 = await postar({ retrato: RETRATO, eventos: [EV(1), EV(2), EV(3)] });
  const j1 = await r1.json();
  check('envio certo: 200 com { ok, seq, aplausos }', r1.status === 200 && j1.ok === true && j1.seq === 3 && j1.aplausos === 0);
  avancar(1000);
  await postar({ eventos: [EV(4), EV(5)] });
  const { r, j } = await ler('/api/vitrine/arena/eventos?desde=0');
  check('eventos na ordem em que chegaram, com seq 1 a 5', r.status === 200 && j.eventos.map((e) => e.seq).join() === '1,2,3,4,5' && j.eventos.map((e) => e.msg.ev.commit.tamanho).join() === 'p,p,g,p,p');
  check('desde=3 devolve só o 4 e o 5', (await ler('/api/vitrine/arena/eventos?desde=3')).j.eventos.map((e) => e.seq).join() === '4,5');
  const leiturasAntes = arm.cont.leituras;
  const estritos = [];
  for (const q of ['desde=abc', 'desde=007', 'desde=1e3', 'desde=-1', 'desde=', 'desde=1&desde=2', 'desde=1&x=2', 'x=1', 'desde=1.5', 'desde=9999999999999999']) estritos.push((await pedir(`/api/vitrine/arena/eventos?${q}`)).status);
  check(`"desde" estrito: fora de inteiro sem zero à esquerda (ou com outra chave), 400, sem ler a loja (${estritos.join(',')})`, estritos.every((st) => st === 400) && arm.cont.leituras === leiturasAntes);
  check('sem "desde", vale 0; consulta no retrato, 400', (await ler('/api/vitrine/arena/eventos')).j.eventos.length === 5 && (await pedir('/api/vitrine/arena?t=1')).status === 400);
  const { r: rr, j: jr } = await ler('/api/vitrine/arena');
  check('retrato com o transporte por consulta (seq, retratoEm, intervalo) e o formato do contrato', rr.status === 200 && jr.transporte === 'consulta' && jr.seq === 5 && jr.intervalo === 2500 && Number.isInteger(jr.retratoEm) && jr.agentes.length === 2 && jr.empresa.nome === '');
  check('cache curto na borda: o navegador não guarda e a borda guarda 2 s', rr.headers.get('cache-control') === 'public, max-age=0, must-revalidate' && /s-maxage=2\b/.test(rr.headers.get('netlify-cdn-cache-control') || ''));
  check('eventos: a borda separa só pelo "desde"', r.headers.get('netlify-vary') === 'query=desde');
  check('o envio do publicador nunca fica em cache', r1.headers.get('cache-control') === 'no-store');
  for (let i = 0; i < 3; i++) await postar({ eventos: Array.from({ length: 100 }, (_, k) => EV(k)) });
  const { j: j2 } = await ler('/api/vitrine/arena/eventos?desde=0');
  check('guarda só os últimos 200 eventos (seq segue contando)', j2.eventos.length === 200 && j2.seq === 305 && j2.eventos[0].seq === 106 && j2.eventos.at(-1).seq === 305);
}

// ---------------- 5. muitos espectadores custam quase o mesmo que um (a borda simulada) ----------------
{
  // Uma borda de mentira na frente da função, que obedece ao Netlify-CDN-Cache-Control (s-maxage e
  // stale-while-revalidate) e ao Netlify-Vary: mil espectadores consultando a cada 2,5 s por 10 s.
  const cache = new Map();
  let chamadas = 0;
  const borda = async (p) => {
    const chave = p.replace(/[?&](?!desde=)[^&]*/g, '');
    const c = cache.get(chave);
    if (c && agora() < c.ate) return c.r;
    chamadas++;
    const r = await ponte(new Request(`http://x${p}`));
    const cc = r.headers.get('netlify-cdn-cache-control') || '';
    const s = +(/s-maxage=(\d+)/.exec(cc)?.[1] || 0) * 1000;
    if (s) cache.set(chave, { r, ate: agora() + s });
    return r;
  };
  const leituras0 = arm.cont.leituras;
  for (let tick = 0; tick < 4; tick++) {
    for (let k = 0; k < 1000; k++) { await borda('/api/vitrine/arena'); await borda('/api/vitrine/arena/eventos?desde=305'); }
    avancar(2500);
    await postar({ eventos: [EV(1)] }); // o publicador segue mandando
  }
  check(`mil espectadores por 10 s: ${chamadas} chamadas à função e ${arm.cont.leituras - leituras0 - 4 * 2} leituras do armazenamento, contra 8000 consultas`, chamadas <= 8 && arm.cont.leituras - leituras0 <= 16);
}

// ---------------- 6. 404 depois de 90 s sem sinal ----------------
{
  avancar(89_000);
  check('89 s depois do último envio: ainda 200', (await pedir('/api/vitrine/arena')).status === 200);
  avancar(2000);
  const r = await pedir('/api/vitrine/arena');
  check('91 s sem sinal: retrato 404, com a borda guardando o 404 por 5 s', r.status === 404 && /s-maxage=5\b/.test(r.headers.get('netlify-cdn-cache-control') || ''));
  check('91 s sem sinal: eventos 404 e aplauso 404', (await pedir('/api/vitrine/arena/eventos?desde=0')).status === 404 && (await pedir('/api/vitrine/arena/aplauso', { method: 'POST' })).status === 404);
  await postar({ retrato: RETRATO });
  check('o sinal volta com o próximo envio', (await pedir('/api/vitrine/arena')).status === 200);
}

// ---------------- 7. aplausos com limite ----------------
{
  const ap = (ip) => pedir('/api/vitrine/arena/aplauso', { method: 'POST', headers: { 'x-ip-teste': ip } });
  const a1 = await ap('198.51.100.1');
  const a2 = await ap('198.51.100.1');
  check('aplauso aceito (204); o segundo do mesmo endereço em menos de 5 s é 429', a1.status === 204 && a2.status === 429 && a2.headers.get('retry-after') === '5');
  const leit = arm.cont.leituras;
  const a3 = await ap('198.51.100.1');
  check('o aplauso recusado pelo limite do endereço não lê a loja', a3.status === 429 && arm.cont.leituras === leit);
  avancar(5000);
  await postar({ eventos: [EV(1)] });
  check('depois de 5 s, o mesmo endereço aplaude de novo', (await ap('198.51.100.1')).status === 204);
  let aceitos = 2, recusados = 0;
  for (let i = 2; i < 130; i++) { const s = (await ap(`198.51.100.${i}`)).status; if (s === 204) aceitos++; else if (s === 429) recusados++; }
  check(`teto de 120 aplausos por minuto no total: ${aceitos} aceitos, ${recusados} recusados de 130`, aceitos === 120 && recusados === 10);
  const env = await (await postar({ eventos: [EV(1)] })).json();
  const env2 = await (await postar({ eventos: [EV(1)] })).json();
  // o primeiro aplauso já foi no envio de depois dos 5 s; os outros 119 esperam o próximo envio
  check(`os aplausos vão para o publicador no envio seguinte, uma vez só (${env.aplausos}, depois ${env2.aplausos})`, env.aplausos === 119 && env2.aplausos === 0);
  const antesDeLimpar = ponte.marcasNaMemoria();
  avancar(60_000);
  await postar({ retrato: RETRATO });
  const depoisDeLimpar = ponte.marcasNaMemoria();
  check('a janela de um minuto vira e o aplauso volta', (await ap('198.51.100.200')).status === 204);
  check(`a marca embaralhada de quem aplaudiu some da memória na primeira chamada depois dos 5 s (${antesDeLimpar} marcas, depois ${depoisDeLimpar}; e a do novo aplauso)`,
    antesDeLimpar >= 100 && depoisDeLimpar === 0 && ponte.marcasNaMemoria() === 1);
  check('o registro da ponte não guarda endereço de rede nem texto', registros.length > 0 && !registros.some((l) => /\d+\.\d+\.\d+\.\d+|Sigilos|canarina/i.test(l)));
}

// ---------------- 7b. o que está guardado passa de novo pela regra de hoje na leitura ----------------
{
  // um estado gravado por uma regra mais frouxa (antes desta versão): nome de gente, objetivo livre e um evento com texto
  const velho = memoria();
  const t0 = agora();
  const ruim = { ...RETRATO, agentes: [AG(1, { nome: 'Canarina Segredina' })], objetivo: { titulo: 'Projeto Cofre', progresso: 0.2 } };
  await velho.gravar('estado/arena', { v: 1, seq: 2, retrato: ruim, retratoEm: t0, ultimoSinal: t0, eventos: [{ seq: 1, em: t0, msg: { tipo: 'mensagem', texto: 'pedido sigiloso' } }, { seq: 2, em: t0, msg: EV(1).msg }] }, null);
  const p6 = F.criarPonte({ armazenamento: velho, token: TOKEN, portaoAberto: true, slugs: ['arena'], agora });
  const r = await p6(new Request('http://x/api/vitrine/arena'));
  const corpo = await r.text();
  check('retrato guardado fora da regra de hoje: a leitura responde 404 e não mostra o nome', r.status === 404 && !/Canarina|Cofre/.test(corpo));
  const bom = { ...RETRATO };
  await velho.gravar('estado/arena', { v: 1, seq: 2, retrato: bom, retratoEm: t0, ultimoSinal: t0, eventos: [{ seq: 1, em: t0, msg: { tipo: 'mensagem', texto: 'pedido sigiloso' } }, { seq: 2, em: t0, msg: EV(1).msg }] }, (await velho.ler('estado/arena')).etag);
  const re = await p6(new Request('http://x/api/vitrine/arena/eventos?desde=0'));
  const je = await re.json();
  check('evento guardado fora da regra de hoje: sai da leitura, o válido fica', re.status === 200 && je.eventos.length === 1 && je.eventos[0].seq === 2 && !JSON.stringify(je).includes('sigiloso'));
  const rr = await p6(new Request('http://x/api/vitrine/arena'));
  const jr = await rr.json();
  check('o retrato que sai é a cópia campo a campo (chave estranha guardada não sai)', rr.status === 200 && Object.keys(jr).sort().join() === 'agentes,aplausos,empresa,intervalo,mundo,objetivo,retratoEm,seq,transporte');
  // gravado antes da decisão de 05/12 (o nível e o total ainda passavam): o retrato não sai, e os eventos de nível e o
  // aplauso com o total também não
  const antigo = memoria();
  await antigo.gravar('estado/arena', { v: 1, seq: 3, retrato: { ...RETRATO, agentes: [AG(1, { nivel: 31 })], aplausos: 4242 }, retratoEm: t0, ultimoSinal: t0,
    eventos: [{ seq: 1, em: t0, msg: { tipo: 'evento', id: AG(1).id, ev: { tipo: 'nivel', nivel: 31 } } }, { seq: 2, em: t0, msg: { tipo: 'aplauso', total: 4242, n: 2 } }, { seq: 3, em: t0, msg: EV(1).msg }] }, null);
  const p7 = F.criarPonte({ armazenamento: antigo, token: TOKEN, portaoAberto: true, slugs: ['arena'], agora });
  const ra = await p7(new Request('http://x/api/vitrine/arena'));
  check('retrato guardado com o nível e o total de aplausos (regra de antes de 05/12): a leitura responde 404', ra.status === 404 && !(await ra.text()).includes('4242'));
  await antigo.gravar('estado/arena', { ...(await antigo.ler('estado/arena')).valor, retrato: { ...RETRATO } }, (await antigo.ler('estado/arena')).etag);
  const ea = await (await p7(new Request('http://x/api/vitrine/arena/eventos?desde=0'))).json();
  check('eventos guardados de nível e de aplauso com o total: saem da leitura, o válido fica', ea.eventos.length === 1 && ea.eventos[0].seq === 3 && !JSON.stringify(ea).includes('4242') && !JSON.stringify(ea).includes('"nivel"'));
}

// ---------------- 8. o publicador de verdade, com a empresa de segredos ----------------
const SENSIVEL = [
  'Canarina', 'Sigilosa', 'Segredina', 'Bartolomeu', 'Escondido', 'canarina@empresa-sigilosa.example', 'Empresa Sigilosa Ltda',
  'sigilosa/cofre-pagamentos', 'cofre-pagamentos', 'planilha-sigilosa.csv', 'Projeto Cofre', 'migrar o cofre', 'feat: cobrança sigilosa',
  'iaorg_tokenFalsoSigiloso123', 'sk-ant-api03-FALSO', 'Prompt sigiloso', 'balão sigiloso', 'rm -rf /cofre', 'sub-canarina', 'Missão sigilosa',
];
const ID_REAL = ['canarina', 'bartolomeu', 'agente-cofre', 'funcao-noturna'];
const vazou = (t) => SENSIVEL.filter((s) => t.toLowerCase().includes(s.toLowerCase())).concat(ID_REAL.filter((id) => t.includes(`"${id}"`)));
const store = createCompany('empresa-sigilosa-teste', 'Empresa Sigilosa Ltda');
Object.assign(store.company, { description: 'Projeto Cofre', mission: 'Missão sigilosa' });
store.company.settings.vitrine = { ligada: true, slug: 'arena', mundo: '', nomes: 'primeiro', objetivoPublico: 'Abrir a Arena' };
store.state.agents.push(
  { id: 'canarina', kind: 'human', name: 'Canarina Sigilosa Segredina', email: 'canarina@empresa-sigilosa.example', appRole: 'owner', role: 'Projeto Cofre', userSub: 'sub-canarina', color: '#1f6b4a', look: { char: 'knight', parts: { Hat: true, 'planilha-sigilosa.csv': true }, outfit: 'javascript:alert(1)', item: 'Projeto Cofre', scale: 9 } },
  { id: 'bartolomeu', kind: 'human', name: 'Bartolomeu Escondido', appRole: 'member', role: 'migrar o cofre', userSub: 'sub-bartolomeu', color: '#2e5e8c' },
  { id: 'agente-cofre', kind: 'ai', name: 'Agente do Projeto Cofre', role: 'Prompt sigiloso', prompt: 'Prompt sigiloso', color: '#8a3b5c', bubble: 'balão sigiloso' },
  { id: 'funcao-noturna', kind: 'function', name: 'funcao-noturna', role: 'função' },
);
// A Canarina aceitou aparecer com o primeiro nome (primeiroNome): a vitrine do servidor a mostra assim, e a ponte não.
store.state.estacoes = { canarina: { pausada: false, vitrine: true, primeiroNome: true, nivel: 'detalhe', commits: { feat: 20, fix: 3 }, ultimo: { assunto: 'feat: cobrança sigilosa', repo: 'sigilosa/cofre-pagamentos', detalhe: 'planilha-sigilosa.csv' } } };
store.state.messages.push({ id: 'm1', ts: Date.now() - 5000, from: 'canarina', to: 'agente-cofre', content: 'Projeto Cofre: migrar o cofre até sexta, planilha-sigilosa.csv' });
store.state.tasks.push({ id: 'T1', title: 'Projeto Cofre', description: 'rm -rf /cofre', assigneeId: 'agente-cofre', creatorId: 'canarina', status: 'done', result: 'iaorg_tokenFalsoSigiloso123', createdAt: Date.now() - 4000, updatedAt: Date.now() });
store.state.secrets.claudeKey = 'sk-ant-api03-FALSO';
let estacaoViva = { on: true, kind: 'editando', label: 'editando planilha-sigilosa.csv em sigilosa/cofre-pagamentos' };
snapshotHooks.push((s, a) => (s.id === store.id && a.id === 'canarina' ? { estacao: estacaoViva, email: 'canarina@empresa-sigilosa.example' } : null));
const empresas = [store];

check('sem PONTE_URL nem PONTE_TOKEN: o publicador não liga e não ouve nada', P.iniciarPonte({ allCompanies: () => empresas }) === null && !hub.taps.some((f) => f.name === 'tap'));
{
  const tapsAntes = hub.taps.length;
  const ruins = ['http://ponte.example', 'ftp://127.0.0.1/x', 'https://u:s@ponte.example', 'https://ponte.example/?t=1', 'nada'];
  const desligados = ruins.every((url) => P.iniciarPonte({ url, token: TOKEN, allCompanies: () => empresas, registrar: () => {} }) === null);
  const curto = P.iniciarPonte({ url: base, token: 'curto', allCompanies: () => empresas, registrar: () => {} }) === null;
  check('endereço inválido (http de fora, ftp, usuário na URL, consulta) ou token curto: não liga', desligados && curto && hub.taps.length === tapsAntes);
}

// a ponte de verdade para o publicador: endereço permitido "arena"
recebidos.length = 0;
const logPub = [];
const pub = P.iniciarPonte({ url: base, token: TOKEN, allCompanies: () => empresas, getCompany: (id) => empresas.find((s) => s.id === id), agora, registrar: (l) => logPub.push(l) });
const esperarEnvio = async () => { for (let i = 0; i < 200 && pub.estado().filas.some((f) => f.emVoo); i++) await dormir(10); };
check('com endereço e token: o publicador liga', !!pub);
// avisos internos cheios de segredo (o hub é o mesmo que o escritório usa)
const AVISOS = [
  { type: 'agent', id: 'canarina', status: 'working', bubble: 'balão sigiloso' },
  { type: 'estacao', id: 'canarina', estacao: { on: true, kind: 'commit', label: 'feat: cobrança sigilosa' }, ev: { tipo: 'commit', nivel: 'detalhe', commit: { tipo: 'feat', tamanho: 'm', assunto: 'feat: cobrança sigilosa', repo: 'sigilosa/cofre-pagamentos' }, detalhe: 'planilha-sigilosa.csv' } },
  { type: 'estacao', id: 'canarina', estacao: { on: true, kind: 'pedido' }, ev: { tipo: 'pedido', assinatura: { energia: 0.9, escala: 'epica', intencao: 'criar', rajada: 3, foco: ['negocio'], runas: ['x'] }, texto: 'Projeto Cofre: migrar o cofre' } },
  { type: 'estacao', id: 'canarina', estacao: { on: true, kind: 'teste' }, ev: { tipo: 'teste', ok: false, detalhe: 'rm -rf /cofre' } },
  { type: 'event', event: { type: 'task', agentId: 'agente-cofre', text: 'Agente do Projeto Cofre marcou T1 como concluída: iaorg_tokenFalsoSigiloso123' } },
  { type: 'rpg', id: 'canarina', nivel: 4, titulo: 'Projeto Cofre' },
  { type: 'agent', id: 'agente-cofre', status: 'thinking', bubble: 'Prompt sigiloso' },
  { type: 'refresh' },
  { type: 'desconhecido', segredo: 'iaorg_tokenFalsoSigiloso123' },
  { type: 'estacao', id: 'funcao-noturna', estacao: { on: true, kind: 'commit' } },
  { type: 'agent', id: 'canarina', status: 'working', bubble: 'repetido: o mesmo status não sai de novo' },
];
for (const a of AVISOS) hub.broadcast(store.id, a);
pub.passo();
await esperarEnvio();
{
  const { j: ret } = await ler('/api/vitrine/arena');
  const { j: evs } = await ler('/api/vitrine/arena/eventos?desde=0');
  const bruto = recebidos.join('\n') + JSON.stringify(ret) + JSON.stringify(evs);
  check(`o envio do publicador chegou e foi aceito (${pub.estado().enviados} envio)`, pub.estado().enviados === 1 && pub.estado().recusados === 0);
  check('nada sensível chegou à ponte (corpo cru, retrato e eventos)', vazou(bruto).length === 0 || (console.log('   vazou:', vazou(bruto)), false));
  const doServidor = V.retratoPublico(store).agentes.map((a) => a.nome).join('|');
  check(`nome da empresa vazio e nomes sempre a classe, mesmo com a vitrine em "primeiro nome" e o aceite da pessoa (no servidor: ${doServidor})`, doServidor.startsWith('Canarina|') && ret.empresa.nome === '' && ret.agentes.map((a) => a.nome).join('|') === 'Arquimago|Aprendiz|Agente de IA');
  check('o título do objetivo que a empresa escreveu não sai (vazio até a lista aprovada)', ret.objetivo && ret.objetivo.titulo === '' && !bruto.includes('Abrir a Arena'));
  const meus = evs.eventos.filter((e) => e.seq > 0).slice(-6).map((e) => `${e.msg.tipo}:${e.msg.ev?.tipo || e.msg.status}`);
  check(`eventos saneados na mesma ordem dos avisos (${meus.join(', ')})`, meus.join() === 'agente:working,estacao:commit,estacao:pedido,estacao:teste,evento:tarefa_concluida,agente:thinking');
  check('nível e aplausos ficam na empresa: nenhum evento de nível, todo agente com nivel null e aplausos 0 no retrato', !evs.eventos.some((e) => e.msg.ev?.tipo === 'nivel') && ret.agentes.length > 0 && ret.agentes.every((a) => a.nivel === null) && ret.aplausos === 0);
  const ped = evs.eventos.find((e) => e.msg.ev?.tipo === 'pedido');
  check('do pedido, só energia, escala, intenção e rajada', JSON.stringify(ped.msg.ev.assinatura) === '{"energia":0.9,"escala":"epica","intencao":"criar","rajada":3}');
}
{
  // ninguém trabalhando e nada aconteceu: o publicador fica quieto e a ponte cai para "sem sinal" em 90 s
  estacaoViva = null;
  const env0 = pub.estado().enviados;
  for (let i = 0; i < 50; i++) { avancar(2000); pub.passo(); await esperarEnvio(); }
  check('ninguém ativo: nenhum envio em 100 s, e a ponte responde 404 (a página volta para os melhores momentos)', pub.estado().enviados === env0 && (await pedir('/api/vitrine/arena')).status === 404);
  estacaoViva = { on: true, kind: 'lendo', label: 'lendo planilha-sigilosa.csv' };
  pub.passo(); await esperarEnvio();
  check('alguém volta a trabalhar: o retrato vai de novo e o sinal volta', pub.estado().enviados === env0 + 1 && (await pedir('/api/vitrine/arena')).status === 200);
  avancar(30_000); pub.passo(); await esperarEnvio();
  const env1 = pub.estado().enviados;
  avancar(31_000); pub.passo(); await esperarEnvio();
  check('com alguém ativo e nada novo, o retrato vai a cada 60 s (sinal dentro dos 90 s)', env1 === env0 + 1 && pub.estado().enviados === env0 + 2);
}
{
  // o aplauso de quem assiste chega à empresa (receberAplausos), e volta à ponte como evento saneado
  const antes = V.totalDeAplausos(store);
  await pedir('/api/vitrine/arena/aplauso', { method: 'POST', headers: { 'x-ip-teste': '203.0.113.9' } });
  hub.broadcast(store.id, { type: 'agent', id: 'agente-cofre', status: 'working' });
  pub.passo(); await esperarEnvio();
  await dormir(1200); // o lote de aplausos da vitrine sai em 1 s
  pub.passo(); await esperarEnvio();
  const { j: evs } = await ler('/api/vitrine/arena/eventos?desde=0');
  const okAp = V.totalDeAplausos(store) === antes + 1 && evs.eventos.some((e) => e.msg.tipo === 'aplauso' && e.msg.total === 0 && e.msg.n >= 1);
  check('aplauso de quem assiste soma na empresa e volta à ponte como evento { tipo, total: 0, n } (o total fica na empresa; o lote de 1 s junta os que chegam juntos)', okAp || (console.log('   total', antes, '→', V.totalDeAplausos(store), 'aplausos na ponte:', JSON.stringify(evs.eventos.filter((e) => e.msg.tipo === 'aplauso')), JSON.stringify(pub.estado())), false));
}

// ---------------- 9. falha de rede nunca derruba nem atrasa o servidor ----------------
{
  P.PONTE.tempoLimiteMs = 400;
  // uma "ponte" que aceita a conexão e nunca responde, e um endereço onde ninguém escuta
  const parada = net.createServer(() => {}); await new Promise((ok) => parada.listen(0, '127.0.0.1', ok));
  const livre = net.createServer(); await new Promise((ok) => livre.listen(0, '127.0.0.1', ok)); const portaMorta = livre.address().port; await new Promise((ok) => livre.close(ok));
  for (const [nome, url] of [['ponte que não responde', `http://127.0.0.1:${parada.address().port}`], ['ninguém escutando', `http://127.0.0.1:${portaMorta}`]]) {
    const p2 = P.iniciarPonte({ url, token: TOKEN, allCompanies: () => empresas, agora, registrar: () => {} });
    for (let i = 0; i < 30; i++) hub.broadcast(store.id, { type: 'agent', id: 'canarina', status: i % 2 ? 'working' : 'idle' });
    const atraso = monitorEventLoopDelay({ resolution: 5 }); atraso.enable();
    const t0 = performance.now();
    p2.passo();
    const tPasso = performance.now() - t0;
    // o "servidor" segue respondendo enquanto o envio está pendurado
    const { srv: s2, base: b2 } = await servir(async () => new Response('ok'));
    const t1 = performance.now(); const resp = await fetchOriginal(`${b2}/healthz`); const tResp = performance.now() - t1;
    await dormir(600);
    atraso.disable();
    const e = p2.estado();
    check(`${nome}: o passo volta em ${tPasso.toFixed(1)} ms, o servidor responde em ${tResp.toFixed(1)} ms e o laço de eventos não trava (pior atraso ${(atraso.max / 1e6).toFixed(0)} ms)`, tPasso < 50 && resp.status === 200 && tResp < 200 && atraso.max / 1e6 < 100);
    check(`${nome}: depois do tempo-limite, a falha conta, a fila fica (no máximo 200) e a próxima tentativa espera`, e.falhas >= 1 && e.filas[0].eventos > 0 && e.filas[0].eventos <= 200 && e.filas[0].espera >= 2000 && !e.filas[0].emVoo);
    const enviadosAntes = e.enviados; p2.passo(); await dormir(50);
    check(`${nome}: durante a espera, nenhum envio novo`, p2.estado().enviados === enviadosAntes && p2.estado().falhas === e.falhas);
    p2.parar(); s2.close();
  }
  parada.close();
  P.PONTE.tempoLimiteMs = 5000;
  // 300 avisos sem ponte: a fila guarda no máximo 200 e descarta os mais velhos
  const p3 = P.iniciarPonte({ url: `http://127.0.0.1:${portaMorta}`, token: TOKEN, allCompanies: () => empresas, agora, registrar: () => {} });
  for (let i = 0; i < 300; i++) hub.broadcast(store.id, { type: 'agent', id: 'canarina', status: i % 2 ? 'working' : 'idle' });
  check('fila de no máximo 200 eventos por empresa (memória limitada)', p3.estado().filas[0].eventos === 200 && p3.estado().descartados === 100);
  p3.parar();
  // a ponte recusa o lote (400): ele sai da fila, sem laço de reenvio
  const recusa = await servir(async () => new Response(JSON.stringify({ erro: 'x' }), { status: 400 }));
  const p4 = P.iniciarPonte({ url: recusa.base, token: TOKEN, allCompanies: () => empresas, agora, registrar: () => {} });
  hub.broadcast(store.id, { type: 'agent', id: 'canarina', status: 'meeting' });
  p4.passo(); for (let i = 0; i < 100 && p4.estado().filas.some((f) => f.emVoo); i++) await dormir(10);
  check('lote recusado pela ponte (400) sai da fila: nada de reenviar para sempre', p4.estado().recusados === 1 && p4.estado().filas[0].eventos === 0);
  p4.parar(); recusa.srv.close();
}

// ---------------- 9b. o teto do dia: um defeito que mande sem parar não gasta a cota de funções ----------------
{
  const guardado = relogio.t;
  let chamadas = 0;
  const conta = await servir(async () => { chamadas++; return new Response(JSON.stringify({ ok: true, aplausos: 0 }), { status: 200, headers: { 'content-type': 'application/json' } }); });
  const logTeto = [];
  const p5 = P.iniciarPonte({ url: conta.base, token: TOKEN, allCompanies: () => empresas, agora, registrar: (l) => logTeto.push(l), enviosPorDia: 5 });
  const esperar5 = async () => { for (let i = 0; i < 200 && p5.estado().filas.some((f) => f.emVoo); i++) await dormir(10); };
  relogio.t = Date.UTC(2026, 11, 3, 23, 59, 0);
  for (let i = 0; i < 12; i++) { hub.broadcast(store.id, { type: 'agent', id: 'canarina', status: i % 2 ? 'working' : 'thinking' }); avancar(2000); p5.passo(); await esperar5(); }
  const noDia = chamadas;
  check(`teto do dia: com o teto em 5, doze passos com evento fazem ${noDia} chamadas, e o registro avisa uma vez, sem endereço nem token`,
    noDia === 5 && logTeto.filter((l) => l.startsWith('teto do dia')).length === 1 && p5.estado().enviosHoje === 5 && !logTeto.some((l) => l.includes(TOKEN) || l.includes(conta.base)));
  relogio.t = Date.UTC(2026, 11, 4, 0, 0, 1);
  hub.broadcast(store.id, { type: 'agent', id: 'canarina', status: 'meeting' }); p5.passo(); await esperar5();
  check('teto do dia: na virada do dia (UTC), o envio volta', chamadas === noDia + 1 && p5.estado().enviosHoje === 1);
  p5.parar();
  const padrao = P.iniciarPonte({ url: conta.base, token: TOKEN, allCompanies: () => empresas, agora, registrar: () => {} });
  const lixo = P.iniciarPonte({ url: conta.base, token: TOKEN, allCompanies: () => empresas, agora, registrar: () => {}, enviosPorDia: 'muitos' });
  check('teto do dia: o padrão é 3000 (cabe 30 dias em 125 mil chamadas, com folga para quem assiste), e um valor sem sentido volta ao padrão', padrao.estado().teto === 3000 && lixo.estado().teto === 3000);
  padrao.parar(); lixo.parar(); conta.srv.close();
  relogio.t = guardado;
}

// ---------------- 10. a página cai para os melhores momentos (mundos/pagina/entrada.js) ----------------
{
  const codigo = fs.readFileSync(path.join(raiz, 'mundos/pagina/entrada.js'), 'utf8');
  new Function(codigo)(); // define globalThis.__entradaPublica sem window
  const E = globalThis.__entradaPublica;
  // um navegador de mentira: relógio simulado, fetch que vai à ponte (o mesmo handler, mesmo relógio)
  const montar = (busca, aoVivo = '1') => {
    const timers = [];
    const amb = {
      location: { search: busca, pathname: '/', hash: '', replace(u) { amb.voltouEm = relogio.t; amb.destino = u; } },
      history: { state: null, replaceState(s, t, u) { amb.endereco = u; } },
      document: { readyState: 'complete', body: { appendChild(el) { amb.els.push(el); } }, getElementById: () => null, createElement: () => ({ setAttribute() {}, hidden: false }), addEventListener() {} },
      script: { dataset: { slug: 'arena', aoVivo, parametros: 'modo,movimento,t,cam,foto,info' } },
      URLSearchParams, els: [],
      fetch: async (u) => { const r = await ponte(new Request(`http://x${u}`)); return { status: r.status, json: () => r.json() }; },
      setTimeout: (fn, ms) => timers.push({ em: relogio.t + ms, fn }),
    };
    amb.rodarAte = async (ate) => {
      for (;;) {
        await dormir(5); // deixa a consulta em curso terminar e marcar a próxima
        timers.sort((a, b) => a.em - b.em);
        const prox = timers[0];
        if (!prox || prox.em > ate || amb.voltouEm != null) { relogio.t = Math.max(relogio.t, Math.min(ate, prox ? prox.em : ate)); break; }
        timers.shift(); relogio.t = prox.em; prox.fn();
      }
    };
    return amb;
  };
  const sem = montar('?fonte=simulada&lab=acoes&t=120&x=1', '0');
  const est0 = E.nucleo(sem);
  check('na pública, ?fonte=simulada, ?lab= e o que não está na lista saem do endereço antes do motor ler (fica t=120)', sem.endereco === '/?t=120' && est0.tirados.join() === 'fonte,lab,x');
  check('montagem sem o ao vivo: nenhuma consulta à ponte, nenhum botão', est0.consultas === 0 && sem.els.length === 1);
  // com sinal: a ponte viva (alguém trabalhando)
  await postar({ retrato: RETRATO });
  const vivo = montar('?fonte=vitrine');
  const est = E.nucleo(vivo);
  await vivo.rodarAte(relogio.t + 1);
  const botao = vivo.els[1];
  check('com sinal, no ao vivo: o botão "voltar à reprise" aparece e a página consulta a cada 10 s', est.noAoVivo && est.sinal === 'ao-vivo' && botao && botao.hidden === false);
  // a interna para agora: o último envio foi há pouco; ninguém mais manda nada
  const parou = relogio.t;
  await vivo.rodarAte(parou + 180_000);
  const s = (vivo.voltouEm - parou) / 1000;
  check(`a interna para no meio do ao vivo: a página volta para a reprise ("/") em ${s} s (meta: até 120 s)`, vivo.destino === '/' && s <= 120);
  const rep = montar('');
  E.nucleo(rep);
  await rep.rodarAte(relogio.t + 1);
  check('sem sinal, na reprise: o botão do ao vivo não aparece', rep.els[1]?.hidden === true);
  check('a decisão só aceita 200 com o retrato do transporte por consulta', E.decidir(200, { transporte: 'consulta' }) === 'ao-vivo' && E.decidir(200, {}) === 'sem-sinal' && E.decidir(404, null) === 'sem-sinal' && E.decidir(0, null) === 'sem-sinal');
}

pub.parar();
srv.close();
globalThis.fetch = fetchOriginal;
net.Socket.prototype.connect = conectarOriginal;
if (dadosProprios) fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true });
console.log(fail ? `\n${fail} de ${n} conferências falharam` : `\nTudo certo: ${n} conferências`);
process.exit(fail ? 1 : 0);
