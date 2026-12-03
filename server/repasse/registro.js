// Repasse: o registro (seção 8 e anexo A7). Uma pasta por entidade, fora de `public/` e fora do repositório,
// escrita só pelo servidor, um arquivo JSON por objeto, escrita atômica e permissão só do dono do processo.
// Quatro partes: `texto/` (expira e não entra em cópia), `assinatura/` (códigos, horas, OK, chaves públicas,
// envelopes), `segredos/` (fora do catálogo e de qualquer cópia) e `catalogo/` (só muda pela porta do ato;
// o resumo assinado de cada versão é conferido a cada leitura). Um registro aberto é de UMA entidade.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Recusa, canonico, sha256, hmac, eCodigo, endereco, dominioAscii, diaDe, horaDe, defeitosDosLimites, CLASSES, LADOS, URGENCIAS, DIA_MS } from './nucleo.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
export const PASTA_EXEMPLO = path.join(AQUI, 'exemplo');
export const RAIZ_PADRAO = '/hd/home/obra/iaorg-apoio/repasse-dados';
export const raizDoRegistro = () => process.env.REPASSE_DADOS || RAIZ_PADRAO;
export const PARTES_DO_CATALOGO = Object.freeze(['enderecos', 'contrapartes', 'intermediarios', 'dominios_publicos', 'nao_contato', 'termos', 'linguas', 'limites', 'detector', 'nomes']);

const realDoQueExiste = (p) => {
  let atual = path.resolve(p);
  const resto = [];
  while (!fs.existsSync(atual)) { resto.unshift(path.basename(atual)); const pai = path.dirname(atual); if (pai === atual) break; atual = pai; }
  return path.join(fs.realpathSync(atual), ...resto);
};
const dentroDe = (filho, pai) => { const r = path.relative(pai, filho); return r === '' || (!r.startsWith('..') && !path.isAbsolute(r)); };

/**
 * A pasta do registro não pode ficar dentro de árvore de git nem de pasta servida. Confere pelo caminho real
 * (ligação simbólica não engana) e falha antes de criar qualquer arquivo.
 */
export function conferirRaiz(pasta, servidas = []) {
  if (!pasta || typeof pasta !== 'string') throw new Recusa('campo', 'pasta');
  const real = realDoQueExiste(pasta);
  for (let d = real; ; d = path.dirname(d)) {
    if (fs.existsSync(path.join(d, '.git'))) throw new Recusa('campo', 'pasta_em_arvore_de_git');
    if (path.dirname(d) === d) break;
  }
  // public/ e a pasta de dados do aplicativo base (as áreas de trabalho das empresas são servidas a token e a agente)
  for (const s of [path.resolve(AQUI, '../../public'), process.env.DATA_DIR || path.resolve('data'), path.resolve(AQUI, '../../data'), ...servidas]) if (dentroDe(real, realDoQueExiste(s))) throw new Recusa('campo', 'pasta_servida');
  if (/\/companies\/[^/]+\/workspace(\/|$)/.test(real)) throw new Recusa('campo', 'pasta_servida'); // a forma da área de trabalho de empresa, onde quer que esteja
  return real;
}

function gravarAtomico(arquivo, conteudo, modo = 0o600) {
  fs.mkdirSync(path.dirname(arquivo), { recursive: true, mode: 0o700 });
  const tmp = `${arquivo}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmp, conteudo, { mode: modo });
  fs.renameSync(tmp, arquivo);
}

/** As entidades que existem neste registro (só códigos). */
export function entidadesDe(raiz) {
  if (!fs.existsSync(raiz)) return [];
  return fs.readdirSync(raiz, { withFileTypes: true }).filter((d) => d.isDirectory() && eCodigo(d.name) && fs.existsSync(path.join(raiz, d.name, 'assinatura'))).map((d) => d.name).sort();
}

function lerFonte(arquivo) {
  const bruto = fs.readFileSync(arquivo, 'utf8');
  const corte = bruto.indexOf('\n\n');
  const cab = Object.fromEntries((corte < 0 ? bruto : bruto.slice(0, corte)).split('\n').map((l) => { const i = l.indexOf(':'); return i > 0 ? [l.slice(0, i).trim().toLowerCase(), l.slice(i + 1).trim()] : null; }).filter(Boolean));
  return { titulo: cab.titulo || path.basename(arquivo), nivel: cab.nivel === 'publica' ? 'publica' : 'interna', equipes: String(cab.equipes || '').split(',').map((s) => s.trim()).filter(Boolean), texto: corte < 0 ? '' : bruto.slice(corte + 2).trim(), resumo: sha256(bruto) };
}

/** O catálogo tem forma válida? Domínio público nunca entra como domínio de contraparte; segredo nunca entra aqui. */
export function validarCatalogo(cat) {
  const lista = (v) => Array.isArray(v);
  if (!cat.enderecos || !lista(cat.enderecos.caixas) || !lista(cat.enderecos.caixas_saida) || !lista(cat.enderecos.dominios_proprios)) return 'enderecos';
  if (cat.enderecos.caixas.some((e) => !endereco(e)) || cat.enderecos.caixas_saida.some((e) => !endereco(e))) return 'enderecos';
  // as assinaturas da entidade (texto exato): é a única coisa que a observação tira depois de "-- " numa resposta
  if (cat.enderecos.assinaturas != null && (!lista(cat.enderecos.assinaturas) || cat.enderecos.assinaturas.length > 20 || cat.enderecos.assinaturas.some((a) => typeof a !== 'string' || !a.trim() || a.length > 500))) return 'assinaturas';
  if (!lista(cat.contrapartes) || !lista(cat.intermediarios) || !lista(cat.dominios_publicos) || !lista(cat.nao_contato) || !lista(cat.linguas)) return 'lista';
  const publicos = new Set(cat.dominios_publicos.map(dominioAscii));
  for (const c of [...cat.contrapartes, ...cat.intermediarios]) {
    if (!c || !eCodigo(c.codigo)) return 'codigo';
    if (!lista(c.enderecos || []) || (c.enderecos || []).some((e) => !endereco(e))) return 'endereco_de_contraparte';
    if ((c.dominios || []).some((d) => publicos.has(dominioAscii(d)))) return 'dominio_publico_como_contraparte';
    if (!LADOS.includes(c.lado) || !CLASSES.includes(c.classe)) return 'lado_ou_classe';
    if (c.urgencia != null && !URGENCIAS.includes(c.urgencia)) return 'urgencia';
  }
  if (cat.nao_contato.some((c) => !eCodigo(c))) return 'nao_contato';
  if (!cat.limites || typeof cat.limites !== 'object' || !cat.detector || typeof cat.detector !== 'object' || !cat.termos || typeof cat.termos !== 'object') return 'parte';
  if (/-----BEGIN [A-Z ]*PRIVATE KEY-----|"(chave|senha|credencial|segredo|token)"\s*:\s*"[^"]{8,}"/i.test(JSON.stringify(cat))) return 'segredo_no_catalogo';
  return null;
}

/**
 * Abre o registro de UMA entidade. `relogio` devolve a hora em milissegundos (os testes adiantam o relógio).
 * Nada aqui recebe duas entidades: quem precisa de outra abre outro registro.
 */
export function abrirRegistro(raiz, entidade, { relogio = Date.now, servidas = [] } = {}) {
  if (!eCodigo(entidade)) throw new Recusa('campo', 'entidade');
  const real = conferirRaiz(raiz, servidas);
  const dir = path.join(real, entidade);
  const p = (...rel) => {
    const alvo = path.resolve(dir, ...rel);
    if (!dentroDe(alvo, dir)) throw new Recusa('campo', 'caminho');
    return alvo;
  };
  const lerJson = (rel, padrao = null) => { try { return JSON.parse(fs.readFileSync(p(rel), 'utf8')); } catch { return padrao; } };
  const gravarJson = (rel, v) => gravarAtomico(p(rel), JSON.stringify(v, null, 1));
  const anexarLinha = (rel, obj) => { fs.mkdirSync(path.dirname(p(rel)), { recursive: true, mode: 0o700 }); fs.appendFileSync(p(rel), JSON.stringify(obj) + '\n', { mode: 0o600 }); };
  const lerLinhas = (rel) => { try { return fs.readFileSync(p(rel), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)); } catch { return []; } };

  const reg = { entidade, dir, raiz: real, agora: () => relogio(), p, lerJson, gravarJson, anexarLinha, lerLinhas };
  reg.existe = () => fs.existsSync(p('assinatura'));

  // ---------------- chaves (anexo A6): Ed25519, uma por entidade ----------------
  reg.chaveId = () => {
    const arq = p('segredos/id.key');
    if (!fs.existsSync(arq)) gravarAtomico(arq, crypto.randomBytes(32).toString('hex'));
    return fs.readFileSync(arq, 'utf8').trim();
  };
  const chavesPublicas = () => { try { return fs.readdirSync(p('assinatura/chaves')).filter((f) => /^\d+\.json$/.test(f)).map((f) => lerJson(`assinatura/chaves/${f}`)).filter(Boolean).sort((a, b) => a.n - b.n); } catch { return []; } };
  reg.chavesPublicas = chavesPublicas;
  reg.novaChave = () => {
    const antigas = chavesPublicas();
    const em = reg.agora();
    const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
    const ultima = antigas.at(-1);
    if (ultima && ultima.ate == null) gravarJson(`assinatura/chaves/${ultima.n}.json`, { ...ultima, ate: em });
    const n = (ultima?.n || 0) + 1;
    gravarAtomico(p('segredos/ok.pem'), privateKey.export({ type: 'pkcs8', format: 'pem' }));
    gravarJson(`assinatura/chaves/${n}.json`, { n, publica: publicKey.export({ type: 'spki', format: 'pem' }), de: em, ate: null });
    return n;
  };
  /** Assina com a chave privada da entidade (só o servidor a lê, de `segredos/ok.pem`). */
  reg.assinar = (obj) => {
    const pem = fs.readFileSync(p('segredos/ok.pem'), 'utf8');
    const n = chavesPublicas().at(-1).n;
    return { n, assinatura: crypto.sign(null, Buffer.from(canonico(obj)), crypto.createPrivateKey(pem)).toString('base64') };
  };
  /** Confere a assinatura com a chave pública de número `n`, dentro do período dela. */
  reg.conferirAssinatura = (obj, selo, em = null) => {
    const ch = chavesPublicas().find((c) => c.n === selo?.n);
    if (!ch || typeof selo.assinatura !== 'string') return false;
    if (em != null && (em < ch.de || (ch.ate != null && em > ch.ate))) return false;
    try { return crypto.verify(null, Buffer.from(canonico(obj)), crypto.createPublicKey(ch.publica), Buffer.from(selo.assinatura, 'base64')); } catch { return false; }
  };

  // ---------------- catálogo ----------------
  const arquivosDoCatalogo = () => {
    const base = p('catalogo');
    const fora = [];
    const anda = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) { const c = path.join(d, e.name); if (e.isDirectory()) anda(c); else if (!e.name.endsWith('.tmp')) fora.push(c); } };
    if (fs.existsSync(base)) anda(base);
    return fora;
  };
  reg.resumoDoCatalogo = () => sha256(arquivosDoCatalogo().map((a) => `${path.relative(p('catalogo'), a)}\0${sha256(fs.readFileSync(a))}`).join('\n'));
  reg.assinarCatalogo = () => {
    const anterior = lerJson('assinatura/catalogo-versao.json');
    const corpo = { entidade, versao: (anterior?.versao || 0) + 1, resumo: reg.resumoDoCatalogo(), em: reg.agora() };
    gravarJson('assinatura/catalogo-versao.json', { ...corpo, selo: reg.assinar(corpo) });
    // a última versão boa: se o catálogo parar depois (mexido por fora), a guarda, a validade e o prazo seguem com estes números
    try { const lim = lerJson('catalogo/limites.json'); if (!defeitosDosLimites(lim).length) gravarJson('segredos/limites-bons.json', { versao: corpo.versao, limites: lim }); } catch { /* sem limites ainda */ }
    return corpo.versao;
  };
  /**
   * O catálogo desta entidade com o resumo assinado da versão conferido, SEM conferir a forma: é o que a porta do
   * catálogo lê. Se o resumo não bater (catálogo mexido por fora), nada anda, nem o ato de catálogo.
   */
  reg.catalogoAssinado = () => {
    const v = lerJson('assinatura/catalogo-versao.json');
    const { selo, ...corpo } = v || {};
    if (!v || corpo.entidade !== entidade || corpo.resumo !== reg.resumoDoCatalogo() || !reg.conferirAssinatura(corpo, selo)) throw new Recusa('parado', 'catalogo');
    const cat = { versao: corpo.versao };
    for (const parte of PARTES_DO_CATALOGO) cat[parte] = lerJson(`catalogo/${parte}.json`);
    try { cat.voz = fs.readFileSync(p('catalogo/voz.txt'), 'utf8').trim(); } catch { cat.voz = ''; }
    cat.fontes = [];
    try { for (const f of fs.readdirSync(p('catalogo/fontes')).sort()) if (f.endsWith('.txt')) cat.fontes.push({ arquivo: f, ...lerFonte(p('catalogo/fontes', f)) }); } catch { /* sem fontes */ }
    return cat;
  };
  /** O catálogo desta entidade: assinado, com forma válida e com todos os limites exigidos. Senão o repasse dela para, e diz por quê. */
  reg.catalogo = () => {
    const cat = reg.catalogoAssinado();
    const defeito = validarCatalogo(cat);
    if (defeito) throw new Recusa('parado', `catalogo_${defeito}`);
    if (defeitosDosLimites(cat.limites).length) throw new Recusa('parado', 'limites'); // a fila e a rota `avisos` dizem "parado"
    return cat;
  };
  /** Por que esta entidade está parada (ou null). */
  reg.parado = () => {
    try { reg.catalogo(); } catch (e) { return e instanceof Recusa ? e.detalhe : 'erro'; }
    return lerJson('assinatura/parada.json')?.motivo || null; // a leitura achou caixa com envio no aplicativo base, ou fora do alcance
  };
  /** O alcance da credencial de leitura desta entidade (só a pasta `segredos/` diz; nenhum ato o muda). */
  reg.alcance = () => (lerJson('segredos/leitor.json', {}).alcance || []).map(endereco).filter(Boolean);
  /** Os limites da última versão boa do catálogo (em `segredos/`, fora de toda cópia): com o catálogo parado, a guarda roda com eles. */
  reg.limitesBons = () => { const l = lerJson('segredos/limites-bons.json'); return l && !defeitosDosLimites(l.limites).length ? l.limites : null; };
  /**
   * Uma mudança de catálogo por ato: `antes` é o resumo do valor exibido; `depois`, o valor novo. Só a porta do ato
   * chama isto. Recusa o que deixaria o catálogo sem forma, o que tiraria (ou estragaria) um limite exigido que
   * estava bom (achado A17), e caixa que a credencial da entidade não alcança (achado A06).
   */
  reg.mudarCatalogo = ({ parte, chave, antes, depois }) => {
    if (parte === 'fontes') return mudarFonte({ chave, antes, depois });
    if (!PARTES_DO_CATALOGO.includes(parte) || typeof chave !== 'string' || !chave || chave.length > 200) throw new Recusa('campo', 'parte_ou_chave');
    const atualCat = reg.catalogoAssinado(); // mexido por fora não muda
    const doc = lerJson(`catalogo/${parte}.json`);
    const passos = chave.split('.');
    if (passos.some((s) => !/^[\w@+-]{1,80}$/.test(s) || ['__proto__', 'prototype', 'constructor'].includes(s))) throw new Recusa('campo', 'chave');
    let alvo = doc;
    for (const s of passos.slice(0, -1)) { alvo = alvo?.[s]; if (alvo == null || typeof alvo !== 'object') throw new Recusa('campo', 'chave'); }
    const ultimo = passos.at(-1);
    const atual = ultimo === '+' ? undefined : alvo[ultimo];
    if (antes !== sha256(canonico(atual ?? null))) throw new Recusa('resumo_velho', 'catalogo');
    if (ultimo === '+') { if (!Array.isArray(alvo)) throw new Recusa('campo', 'chave'); alvo.push(depois); } else if (depois === null && Array.isArray(alvo)) alvo.splice(+ultimo, 1); else if (depois === null) delete alvo[ultimo]; else alvo[ultimo] = depois;
    const cat = {};
    for (const outra of PARTES_DO_CATALOGO) cat[outra] = outra === parte ? doc : lerJson(`catalogo/${outra}.json`);
    const defeito = validarCatalogo(cat);
    if (defeito) throw new Recusa('campo', defeito);
    const tinha = new Set(defeitosDosLimites(atualCat.limites));
    const estraga = defeitosDosLimites(cat.limites).filter((k) => !tinha.has(k));
    if (estraga.length) throw new Recusa('campo', `limite_exigido_${estraga[0]}`);
    const alc = reg.alcance();
    const jaTinha = new Set([...(atualCat.enderecos?.caixas || []), ...(atualCat.enderecos?.caixas_saida || [])].map(endereco));
    if ([...cat.enderecos.caixas, ...cat.enderecos.caixas_saida].map(endereco).some((c) => !jaTinha.has(c) && !alc.includes(c))) throw new Recusa('campo', 'caixa_fora_do_alcance'); // a caixa nova só entra no alcance da credencial
    gravarJson(`catalogo/${parte}.json`, doc);
    const versao = reg.assinarCatalogo();
    reg.diario('catalogo', { parte, chave, antes: atual ?? null, depois, versao });
    return { versao, antes: atual ?? null, depois };
  };

  /** Uma fonte por ato: `chave` é o nome do arquivo em `catalogo/fontes/`; `antes`, o resumo do texto exibido; `depois`, o texto novo (com cabeçalho) ou null para tirar. */
  function mudarFonte({ chave, antes, depois }) {
    if (typeof chave !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,58}\.txt$/.test(chave)) throw new Recusa('campo', 'chave');
    if (depois !== null && (typeof depois !== 'string' || depois.length > 20_000 || !/^titulo:.*\nnivel: (publica|interna)\nequipes:.*\n\n/.test(depois))) throw new Recusa('campo', 'fonte');
    reg.catalogoAssinado(); // mexido por fora não muda
    const arq = p('catalogo/fontes', chave);
    const atual = fs.existsSync(arq) ? fs.readFileSync(arq, 'utf8') : null;
    if (antes !== sha256(canonico(atual))) throw new Recusa('resumo_velho', 'catalogo');
    if (/-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(depois || '')) throw new Recusa('campo', 'segredo_no_catalogo');
    if (depois === null) { try { fs.unlinkSync(arq); } catch { /* já saiu */ } } else gravarAtomico(arq, depois);
    const versao = reg.assinarCatalogo();
    reg.diario('catalogo', { parte: 'fontes', chave, antes: atual == null ? null : sha256(atual), depois: depois == null ? null : sha256(depois), versao });
    return { versao, antes: atual == null ? null : sha256(atual), depois: depois == null ? null : sha256(depois) };
  }

  // ---------------- casos, eventos, diário, contadores ----------------
  reg.caso = (id) => (eCodigo(id) ? lerJson(`texto/casos/${id}.json`) : null);
  reg.salvarCaso = (c) => gravarJson(`texto/casos/${c.caso}.json`, c);
  reg.casos = () => { try { return fs.readdirSync(p('texto/casos')).filter((f) => f.endsWith('.json')).map((f) => lerJson(`texto/casos/${f}`)).filter(Boolean); } catch { return []; } };
  reg.apagarCaso = (id) => { try { fs.unlinkSync(p(`texto/casos/${id}.json`)); } catch { /* já saiu */ } };
  /** A chave única da mensagem, dentro da entidade (nunca comparada entre entidades): devolve o caso que já a tem. */
  reg.visto = (chaveUnica) => { const v = (lerJson('assinatura/vistos.json', {}))[hmac(reg.chaveId(), `visto:${chaveUnica}`).slice(0, 32)]; return (v && typeof v === 'object' ? v.caso : v) || null; };
  // com a hora: a guarda da assinatura tira a chave vista depois do prazo do catálogo, como os eventos
  reg.marcarVisto = (chaveUnica, caso) => { const v = lerJson('assinatura/vistos.json', {}); v[hmac(reg.chaveId(), `visto:${chaveUnica}`).slice(0, 32)] = { caso, em: reg.agora() }; gravarJson('assinatura/vistos.json', v); };
  reg.codigoDoCaso = (chaveUnica) => `c${hmac(reg.chaveId(), `caso:${chaveUnica}`).slice(0, 18)}`;
  /** Código opaco e estável de um remetente, para contar sem guardar o endereço em `assinatura/`. */
  reg.codigoDe = (prefixo, texto) => `${prefixo}${hmac(reg.chaveId(), `${prefixo}:${texto}`).slice(0, 14)}`;
  /** Uma linha por mudança de estado: só códigos, números e horas. É daqui que nasce o envelope. */
  reg.evento = (linha) => anexarLinha('assinatura/eventos.jsonl', { em: reg.agora(), ...linha });
  reg.eventos = () => lerLinhas('assinatura/eventos.jsonl');
  /** O resumo diário (no painel, por entidade). Pode trazer endereço: mora em `texto/` e sai na guarda. */
  reg.diario = (tipo, dados = {}) => anexarLinha(`texto/diario/${diaDe(reg.agora())}.jsonl`, { em: reg.agora(), tipo, ...dados });
  reg.lerDiario = (dia) => (/^\d{4}-\d{2}-\d{2}$/.test(dia) ? lerLinhas(`texto/diario/${dia}.jsonl`) : []);
  reg.contar = (chave, n = 1) => { const c = lerJson('assinatura/contadores.json', {}); c[chave] = (c[chave] || 0) + n; gravarJson('assinatura/contadores.json', c); return c[chave]; };
  reg.contagem = (chave) => lerJson('assinatura/contadores.json', {})[chave] || 0;
  reg.chaveDoDia = (nome, ms = reg.agora()) => `${diaDe(ms)}|${nome}`;
  reg.chaveDaHora = (nome, ms = reg.agora()) => `${horaDe(ms)}|${nome}`;
  reg.limparContadores = () => { const c = lerJson('assinatura/contadores.json', {}); const corte = diaDe(reg.agora() - 3 * DIA_MS); for (const k of Object.keys(c)) if (k.slice(0, 10) < corte) delete c[k]; gravarJson('assinatura/contadores.json', c); };
  reg.origem = () => lerJson('assinatura/origem.json', {});
  return reg;
}

function copiarPasta(de, para) {
  fs.mkdirSync(para, { recursive: true, mode: 0o700 });
  for (const e of fs.readdirSync(de, { withFileTypes: true })) {
    const a = path.join(de, e.name), b = path.join(para, e.name);
    if (e.isDirectory()) copiarPasta(a, b); else gravarAtomico(b, fs.readFileSync(a));
  }
}

/**
 * Cria a entidade no registro: pastas, chave de assinatura e catálogo vazio e assinado. Tudo o que entra depois
 * entra por ato. Com `exemplo`, copia o catálogo de mentira de `server/repasse/exemplo/<exemplo>/` (só dados e
 * números de mentira) e marca o registro como de mentira.
 */
export function criarEntidade(raiz, entidade, { relogio = Date.now, exemplo = null, empresa = null, servidas = [] } = {}) {
  const reg = abrirRegistro(raiz, entidade, { relogio, servidas });
  if (reg.existe()) return reg;
  for (const d of ['texto/casos', 'texto/bruto', 'texto/diario', 'assinatura/ok', 'assinatura/chaves', 'segredos', 'catalogo/fontes']) fs.mkdirSync(reg.p(d), { recursive: true, mode: 0o700 });
  reg.novaChave();
  reg.chaveId();
  if (exemplo) {
    if (!eCodigo(exemplo) || !fs.existsSync(path.join(PASTA_EXEMPLO, exemplo, 'catalogo'))) throw new Recusa('campo', 'exemplo');
    copiarPasta(path.join(PASTA_EXEMPLO, exemplo, 'catalogo'), reg.p('catalogo'));
    reg.gravarJson('segredos/modelo.json', { provedor: 'duble-neutro' });
    const enderecos = reg.lerJson('catalogo/enderecos.json');
    reg.gravarJson('segredos/leitor.json', { tipo: 'pasta-de-mentira', alcance: [...new Set([...enderecos.caixas, ...enderecos.caixas_saida])] });
  } else {
    const vazio = { enderecos: { caixas: [], caixas_saida: [], dominios_proprios: [], apelidos_de_fora: [] }, contrapartes: [], intermediarios: [], dominios_publicos: [], nao_contato: [], termos: {}, linguas: ['pt'], limites: {}, detector: { familias: {} }, nomes: {} };
    for (const [parte, v] of Object.entries(vazio)) reg.gravarJson(`catalogo/${parte}.json`, v);
    reg.gravarJson('segredos/modelo.json', { provedor: 'desligado' });
  }
  reg.gravarJson('assinatura/origem.json', { de_mentira: !!exemplo, empresa, criada_em: reg.agora(), semente: crypto.randomBytes(8).toString('hex') });
  reg.assinarCatalogo();
  return reg;
}

/** Onde o texto vive (o inventário da seção 5). Só nomes de lugar e prazos, sem conteúdo. */
export function inventario(reg) {
  const lim = reg.parado() ? {} : reg.catalogo().limites;
  return {
    registro: { onde: 'texto/', prazo: lim.guarda || 'catálogo parado' },
    assinatura: { onde: 'assinatura/', o_que: 'códigos, horas, OK, chaves públicas e envelopes; sem endereço e sem texto' },
    segredos: { onde: 'segredos/', o_que: 'fora do catálogo e de qualquer cópia' },
    provedor_de_modelo: reg.lerJson('segredos/modelo.json', {}).provedor || 'desligado',
    painel: 'sem cache',
    aviso_e_registro_do_servidor: 'só códigos',
    copia_de_seguranca: 'não leva texto/ nem segredos/; catalogo/ só entra cifrado, por decisão do dono',
    transcricao_de_agente: 'nenhuma: a mesa não é agente',
    ferramentas_oferecidas_ao_modelo: ['ler_fonte'],
  };
}
