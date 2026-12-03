// Repasse: a montagem no servidor e a PORTA de todas as rotas (seção 4, anexos A1, A2 e A9).
// Entra por UMA linha em server/index.js, atrás de REPASSE=1; desligado, este arquivo nem é carregado.
// Não importa nada do aplicativo base nem biblioteca de fora: só o Node. NENHUMA ROTA ENVIA.
//
// A porta, nesta ordem, dentro de server/repasse/ (sem depender da lista do aplicativo base):
//   1. pedido com cabeçalho de autorização (token de qualquer nível) é recusado antes de qualquer leitura: 403 `token`;
//   2. uma entidade por pedido (duas: 400);
//   3. sessão de navegador (401), de papel DONO daquela entidade (administrador e membro: 403 `papel`);
//   4. no ato: origem e endereço do servidor conferidos (403 `origem`), código contra requisição forjada
//      (403 `forjada`), login refeito dentro da janela do catálogo (hora de login ausente reprova: 403 `login`).
import crypto from 'node:crypto';
import path from 'node:path';
import { Recusa, eCodigo, hmac } from './nucleo.js';
import { raizDoRegistro, entidadesDe, abrirRegistro, PARTES_DO_CATALOGO } from './registro.js';
import { criarMotor } from './motor.js';
import { tocar } from './envelopes.js';
import { pagina, paginaDeEntidades, paginaDaFila, paginaDoCaso, paginaDoResumo } from './painel.js';

const LOCAL = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
const MIN = 60_000;
// a janela de login do ato de CATÁLOGO quando o catálogo (assinado) ainda não tem os limites exigidos: só assim a
// entidade nova recebe os números pela porta do ato. Curta de propósito; com os limites no catálogo, vale a dele.
const JANELA_DO_CATALOGO_SEM_LIMITES_MIN = 5;

/** A sessão vinda do aplicativo base (A9). Hoje ele não grava a hora do login: `login_em` vem vazio e todo ato é recusado. */
function sessaoDoAplicativo({ sessionFromRequest, getCompany }) {
  return (req, reg) => {
    const s = typeof sessionFromRequest === 'function' ? sessionFromRequest(req) : null;
    if (!s) return null;
    const empresa = reg.origem().empresa;
    const membro = empresa && typeof getCompany === 'function' ? getCompany(empresa)?.memberBySub?.(s.sub) : null;
    const papel = membro?.appRole === 'owner' ? 'dono' : membro?.appRole === 'admin' ? 'administrador' : membro ? 'membro' : null;
    return { papel, entidade: papel ? reg.entidade : null, login_em: Number.isFinite(s.login_em) ? s.login_em : null, por_token: !!s.viaToken, sid: s.sid || null };
  };
}

/** Lê um corpo de formulário simples, quando o analisador de JSON do aplicativo não o leu. */
function corpoDeFormulario(req) {
  return new Promise((ok, falha) => {
    if (req.body && typeof req.body === 'object' && Object.keys(req.body).length) return ok({ ...req.body });
    if (!/application\/x-www-form-urlencoded/i.test(req.headers['content-type'] || '')) return ok({});
    let bruto = '';
    req.setEncoding('utf8');
    req.on('data', (d) => { bruto += d; if (bruto.length > 262_144) { falha(new Recusa('campo', 'corpo_grande')); req.destroy(); } });
    req.on('end', () => {
      const o = {};
      for (const [k, v] of new URLSearchParams(bruto)) o[k] = k in o ? [].concat(o[k], v) : v;
      ok(o);
    });
    req.on('error', falha);
  });
}

/**
 * Monta o repasse num aplicativo Express. `deps`:
 *   sessionFromRequest, getCompany  o que o aplicativo base já tem (a sessão dele);
 *   sessaoDoPedido(req, reg)        nos testes, o dublê de sessão: { papel, entidade, login_em, por_token, sid };
 *   raiz, relogio, modelo, origens  nos testes: pasta do registro, relógio, provedor de modelo, origens aceitas;
 *   relogios: false                 não liga os relógios do servidor (os testes dão o tique à mão).
 */
export function montarRepasse(app, deps = {}) {
  const raiz = deps.raiz || raizDoRegistro();
  const relogio = deps.relogio || Date.now;
  const sessaoDoPedido = deps.sessaoDoPedido || sessaoDoAplicativo(deps);
  const segredoDoServidor = crypto.randomBytes(32).toString('hex'); // vive só na memória deste processo
  const motores = new Map();
  const motorDe = (entidade) => {
    if (!motores.has(entidade)) motores.set(entidade, criarMotor(abrirRegistro(raiz, entidade, { relogio }), { modelo: deps.modelo || null, observacao: deps.observacao === true }));
    return motores.get(entidade);
  };
  const origens = () => [].concat(typeof deps.origens === 'function' ? deps.origens() : deps.origens || (process.env.APP_URL || 'http://localhost:3000')).map((o) => String(o).replace(/\/$/, ''));
  const codigoDoAto = (sessao, entidade) => hmac(segredoDoServidor, `${sessao.sid || ''}|${entidade}`).slice(0, 40);

  const temToken = (req) => !!(req.headers.authorization || req.headers['proxy-authorization'] || req.headers['x-api-key'] || req.tokenAuth || req.session?.viaToken || 'token' in (req.query || {}) || 'access_token' in (req.query || {}));
  /** A porta. Devolve { M, sessao, entidade }. */
  function porta(req, entidadePedida, { ato = false, corpo = null } = {}) {
    if (temToken(req)) throw new Recusa('token');
    if (typeof entidadePedida !== 'string' || !eCodigo(entidadePedida)) throw new Recusa('campo', Array.isArray(entidadePedida) ? 'uma_entidade_por_pedido' : 'entidade');
    if (!entidadesDe(raiz).includes(entidadePedida)) throw new Recusa('nao_achado', 'entidade');
    const M = motorDe(entidadePedida);
    const sessao = sessaoDoPedido(req, M.reg);
    if (!sessao) throw new Recusa('sem_sessao');
    if (sessao.por_token) throw new Recusa('token');
    if (sessao.papel !== 'dono' || sessao.entidade !== entidadePedida) throw new Recusa('papel');
    if (ato) {
      const aceitas = origens();
      const origem = String(req.headers.origin || '').replace(/\/$/, '');
      const host = String(req.headers.host || '');
      if (!origem || !aceitas.includes(origem) || !aceitas.some((o) => { try { return new URL(o).host === host; } catch { return false; } })) throw new Recusa('origem');
      const codigo = req.headers['x-repasse-codigo'] || corpo?.codigo;
      const esperado = codigoDoAto(sessao, entidadePedida);
      if (typeof codigo !== 'string' || codigo.length !== esperado.length || !crypto.timingSafeEqual(Buffer.from(codigo), Buffer.from(esperado))) throw new Recusa('forjada');
      // login refeito dentro da janela do catálogo; hora ausente reprova (nunca lida como "agora")
      const agora = relogio();
      let janela = null;
      try { janela = M.catalogo().limites.login_janela_min; } catch { /* catálogo parado */ }
      if (janela == null && corpo?.ato === 'catalogo') { try { M.reg.catalogoAssinado(); janela = JANELA_DO_CATALOGO_SEM_LIMITES_MIN; } catch { /* mexido por fora: nada anda */ } }
      if (janela == null) throw new Recusa('parado', M.reg.parado() || 'limites'); // o repasse desta entidade está parado: nenhum ato de caso anda
      if (typeof sessao.login_em !== 'number' || !Number.isFinite(sessao.login_em) || sessao.login_em > agora || agora - sessao.login_em > janela * MIN) throw new Recusa('login');
    }
    return { M, sessao, entidade: entidadePedida };
  }

  const semCache = (res) => res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY' });
  const erroJson = (res, e) => {
    semCache(res);
    if (e instanceof Recusa) return res.status(e.http).json({ erro: e.erro, detalhe: e.detalhe });
    console.error('[repasse] erro interno', e?.name || 'Erro'); // o registro do servidor só leva códigos, nunca texto de carta
    return res.status(500).json({ erro: 'interno', detalhe: '' });
  };
  const json = (fn) => async (req, res) => { try { const r = await fn(req, res); semCache(res).json(r); } catch (e) { erroJson(res, e); } };
  const html = (fn) => async (req, res) => {
    const nonce = crypto.randomBytes(12).toString('base64');
    semCache(res).set({ 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'` });
    try { const r = await fn(req, res); if (r) res.send(pagina(r.titulo, r.corpo, nonce)); } catch (e) {
      if (e instanceof Recusa) return res.status(e.http).send(pagina('Repasse', `<h1>Recusado</h1><p>${e.erro}${e.detalhe ? ` · ${String(e.detalhe).replace(/[^\w-]/g, '')}` : ''}</p><p><a href="/repasse">voltar</a></p>`, nonce));
      console.error('[repasse] erro interno', e?.name || 'Erro');
      res.status(500).send(pagina('Repasse', '<h1>Erro interno</h1>', nonce));
    }
  };

  // ---------------- rotas de leitura (A2): sessão de papel dono, nunca token, uma entidade por pedido ----------------
  app.get('/repasse/api/fila', json((req) => { const { M, sessao, entidade } = porta(req, req.query.entidade); return { ...M.fila.fila(), codigo_do_ato: codigoDoAto(sessao, entidade) }; }));
  app.get('/repasse/api/caso', json((req) => { const { M, sessao, entidade } = porta(req, req.query.entidade); if (typeof req.query.caso !== 'string') throw new Recusa('campo', 'caso'); return { ...M.fila.verCaso(req.query.caso), codigo_do_ato: codigoDoAto(sessao, entidade) }; }));
  app.get('/repasse/api/resumo-diario', json((req) => { const { M } = porta(req, req.query.entidade); return M.resumoDiario(typeof req.query.dia === 'string' ? req.query.dia : new Date(relogio()).toISOString().slice(0, 10)); }));
  app.get('/repasse/api/catalogo', json((req) => { const { M } = porta(req, req.query.entidade); if (!PARTES_DO_CATALOGO.includes(req.query.parte)) throw new Recusa('campo', 'parte'); return M.fila.verCatalogo(req.query.parte); }));
  // os envelopes internos saem só por aqui (a mesma porta da fila), uma entidade por pedido; nunca viram arquivo sob public/
  app.get('/repasse/api/envelopes', json((req) => { const { M, entidade } = porta(req, req.query.entidade); const r = tocar(M.reg, { desde: +req.query.desde || 0 }); return { entidade, envelopes: r.envelopes, recusados: r.recusados }; }));
  // `avisos`: a única sem sessão. Só no endereço local, recusa token, e só devolve contagens somadas (é o que o relógio de fora lê)
  app.get('/repasse/api/avisos', json((req) => {
    if (temToken(req)) throw new Recusa('token');
    if (!LOCAL.has(req.socket.remoteAddress) || req.headers['x-forwarded-for'] || !/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(String(req.headers.host || ''))) throw new Recusa('origem');
    const soma = { vivo_em: 0, esperando: 0, criticas: 0, vencidas: 0, parado: false };
    for (const e of entidadesDe(raiz)) { const c = motorDe(e).contagens(); soma.vivo_em = Math.max(soma.vivo_em, c.vivo_em); soma.esperando += c.esperando; soma.criticas += c.criticas; soma.vencidas += c.vencidas; soma.parado ||= c.parado; }
    return soma;
  }));

  // ---------------- o ato do dono (A1). Um caso por ato. Nenhum ato envia: `pode_enviar` devolve o pacote ----------------
  const fazerAto = async (req, corpo) => {
    const { M } = porta(req, corpo?.entidade, { ato: true, corpo });
    const { codigo, ...limpo } = corpo;
    return M.fila.ato(limpo);
  };
  app.post('/repasse/api/ato', json(async (req) => fazerAto(req, req.body && typeof req.body === 'object' ? req.body : {})));

  // ---------------- o painel, em HTML simples ----------------
  app.get('/repasse', html((req) => {
    if (temToken(req)) throw new Recusa('token');
    if (req.query.entidade === undefined) {
      const minhas = entidadesDe(raiz).filter((e) => { const s = sessaoDoPedido(req, motorDe(e).reg); return s && !s.por_token && s.papel === 'dono' && s.entidade === e; });
      if (!minhas.length && !entidadesDe(raiz).some((e) => sessaoDoPedido(req, motorDe(e).reg))) throw new Recusa('sem_sessao');
      return { titulo: 'Repasse', corpo: paginaDeEntidades(minhas) };
    }
    const { M } = porta(req, req.query.entidade);
    return { titulo: 'Repasse · fila', corpo: paginaDaFila(M.fila.fila()) };
  }));
  app.get('/repasse/caso', html((req) => {
    const { M, sessao, entidade } = porta(req, req.query.entidade);
    if (typeof req.query.caso !== 'string') throw new Recusa('campo', 'caso');
    let caixas = [];
    try { caixas = M.reg.catalogo().enderecos.caixas_saida; } catch { /* parado */ }
    return { titulo: 'Repasse · caso', corpo: paginaDoCaso(M.fila.verCaso(req.query.caso), { entidade, codigo: codigoDoAto(sessao, entidade), caixasDeSaida: caixas }) };
  }));
  app.get('/repasse/resumo-diario', html((req) => { const { M } = porta(req, req.query.entidade); return { titulo: 'Repasse · resumo diário', corpo: paginaDoResumo(M.resumoDiario(typeof req.query.dia === 'string' ? req.query.dia : new Date(relogio()).toISOString().slice(0, 10))) }; }));
  app.post('/repasse/ato', html(async (req, res) => {
    const f = await corpoDeFormulario(req);
    const corpo = { ...f };
    if (typeof corpo.rodada === 'string' && /^\d+$/.test(corpo.rodada)) corpo.rodada = +corpo.rodada;
    if (corpo.confirmo === 'sim') corpo.confirmo = true;
    for (const k of ['destinatario', 'assunto', 'caixa_saida', 'orientacao', 'caixa']) if (corpo[k] === '') delete corpo[k];
    const r = await fazerAto(req, corpo);
    res.redirect(303, r.caso ? `/repasse/caso?entidade=${encodeURIComponent(corpo.entidade)}&caso=${encodeURIComponent(r.caso)}` : `/repasse?entidade=${encodeURIComponent(corpo.entidade)}`);
    return null;
  }));

  // ---------------- os relógios do servidor: o tique e, se houver pasta de cartas de mentira, a leitura ----------------
  const R = { raiz, motorDe, entidades: () => entidadesDe(raiz), codigoDoAto, parar: () => {} };
  if (deps.relogios !== false) {
    const cartas = deps.cartas || process.env.REPASSE_CARTAS || null; // só pasta de cartas de mentira; não há leitor de caixa de verdade
    let lendo = false;
    const volta = async () => {
      if (lendo) return;
      lendo = true;
      for (const e of entidadesDe(raiz)) {
        // a leitura pode parar (caixa com envio, catálogo); o tique roda sempre: M.ler o chama no fim, protegido (achado A16)
        try { const M = motorDe(e); if (cartas) await M.ler(path.resolve(cartas)); else M.tiqueProtegido(); } catch (err) { console.error('[repasse] tique', err instanceof Recusa ? err.erro : 'erro'); }
      }
      lendo = false;
    };
    const t = setInterval(volta, MIN);
    t.unref();
    setTimeout(volta, 2000).unref();
    R.parar = () => clearInterval(t);
  }
  console.log('[repasse] montado: fila do dono em /repasse (nenhuma rota envia)');
  return R;
}
