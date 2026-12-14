// O publicador da ponte pública (AR-PUBL-013): o servidor interno empurra para fora só o retrato e os eventos
// saneados da vitrine (server/vitrine.js: retratoPublico e eventoPublico), e nunca aceita conexão de fora. A ponte que
// recebe é a função do site público (mundos/netlify/functions/ponte.mjs). Desenho em docs/rpg/INTERFACES.md, seção 9.
//
// Só age com PONTE_URL e PONTE_TOKEN definidos. Sem os dois, não faz nada: nem ouve os avisos.
// Por cima do saneamento da vitrine, um corte a mais (o que ainda não tem decisão do dono não sai pela ponte):
//   - o nome da empresa sai vazio (AR-PRIV-001: a marca só na versão interna, até o dono aprovar);
//   - o nome de cada pessoa é sempre a classe, nunca o primeiro nome, nem de quem aceitou aparecer com ele na vitrine
//     do próprio servidor (docs/arena/INTERFACES.md, seção 6);
//   - o título do objetivo sai vazio, a não ser que esteja em OBJETIVOS_APROVADOS (vazia até a decisão do dono);
//   - o nível de cada pessoa e agente sai null, e o evento de nível não sai;
//   - os aplausos saem 0, no retrato e no evento de aplauso (o `n`, quantos chegaram naquele segundo, continua).
// O nível e o total de aplausos já não saem da vitrine (decisão do dono de 05/12/2026); os dois cortes acima ficam como
// segunda trava, e o `nivel: null` e o `aplausos: 0` são o formato que a função do site confere, campo a campo.
// Sinal é gente trabalhando: o retrato vai quando muda e, enquanto alguém está ativo, a cada 60 s. Ninguém ativo e
// nenhum evento: nada é enviado, a ponte fica 90 s sem notícia e a página pública volta para os melhores momentos.
// Falha de rede nunca derruba nem atrasa o servidor: o envio não é esperado por ninguém, tem tempo-limite, um por vez
// por empresa, fila de no máximo 200 eventos (o mais velho sai) e espera crescente depois de cada falha.
// O registro diz só contagens e o código da resposta: nunca o token, o endereço da ponte nem texto de evento.
// Teto do dia: no máximo PONTE_ENVIOS_POR_DIA envios (padrão 3000) por dia UTC, somando as empresas. Cada envio é uma
// chamada de função na hospedagem, e o plano inclui 125 mil por mês: o teto segura um defeito que mande a cada 2 s o
// dia inteiro. Passou do teto, nada sai até a virada do dia (UTC) e a página pública cai na reprise em 90 s.
import { hub } from './engine.js';
import { configVitrine, retratoPublico, eventoPublico, receberAplausos } from './vitrine.js';

export const PONTE = {
  intervaloMs: 2000, retratoMs: 60_000, tempoLimiteMs: 5000, filaMax: 200, porEnvio: 200,
  esperaMinMs: 2000, esperaMaxMs: 60_000, esperaLongaMs: 300_000, enviosPorDia: 3000,
};
const ATIVOS = new Set(['thinking', 'working', 'meeting', 'presenting']);

/** O endereço da ponte: https, ou http só na própria máquina (para o teste). Devolve a URL base, ou null. */
export function enderecoDaPonte(bruto) {
  let u;
  try { u = new URL(String(bruto || '')); } catch { return null; }
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname);
  if (u.protocol !== 'https:' && !(u.protocol === 'http:' && local)) return null;
  if (u.username || u.password || u.search || u.hash) return null;
  return `${u.origin}${u.pathname.replace(/\/+$/, '')}`;
}

/** Os títulos de objetivo que podem sair (AR-PRIV-001: vazia até o dono decidir). Igual à da ponte, conferido no teste. */
export const OBJETIVOS_APROVADOS = Object.freeze([]);

/** O corte da ponte por cima do retrato público: campo a campo, nada copiado inteiro. */
export function corteDaPonte(r) {
  if (!r || typeof r !== 'object') return null;
  const agentes = (Array.isArray(r.agentes) ? r.agentes : []).slice(0, 200).map((a) => {
    const humano = a.humano === true;
    const q = a.arquetipo && typeof a.arquetipo === 'object' ? a.arquetipo : null;
    const l = a.look && typeof a.look === 'object' ? a.look : null;
    const parts = {};
    if (l && l.parts && typeof l.parts === 'object') for (const [k, v] of Object.entries(l.parts).slice(0, 12)) parts[k] = v === true;
    return {
      id: a.id,
      // a classe, como retratoPublico a calcula; nunca o primeiro nome
      nome: humano ? (q && typeof q.titulo === 'string' && q.titulo) || 'Aprendiz' : 'Agente de IA',
      humano,
      online: a.online === true,
      cor: a.cor,
      look: l ? { char: l.char, parts, outfit: l.outfit, item: l.item, scale: l.scale } : null,
      arquetipo: q ? { id: q.id, titulo: q.titulo, personagem: q.personagem ?? null, cor: q.cor, significado: q.significado } : null,
      estacao: a.estacao && typeof a.estacao === 'object' ? { on: true, kind: a.estacao.kind, label: a.estacao.label } : null,
      status: a.status,
      nivel: null,
    };
  });
  // o título do objetivo é texto que alguém da empresa digitou: sai vazio, a não ser que esteja na lista aprovada
  const t = r.objetivo && typeof r.objetivo === 'object' && typeof r.objetivo.titulo === 'string' ? r.objetivo.titulo : '';
  const o = r.objetivo && typeof r.objetivo === 'object' ? { titulo: OBJETIVOS_APROVADOS.includes(t) ? t : '', progresso: r.objetivo.progresso } : null;
  return { empresa: { nome: '' }, mundo: r.mundo, agentes, objetivo: o, aplausos: 0 };
}

const algumAtivo = (r) => (r?.agentes || []).some((a) => a.estacao !== null || ATIVOS.has(a.status));

/**
 * Liga o publicador. deps: { allCompanies, getCompany?, fetch?, agora?, registrar? } (os três últimos para o teste).
 * Devolve null (desligado) ou { parar(), passo(), estado() }.
 */
export function iniciarPonte(deps = {}) {
  const base = enderecoDaPonte(deps.url ?? process.env.PONTE_URL);
  const token = String(deps.token ?? process.env.PONTE_TOKEN ?? '');
  const registrar = deps.registrar || ((linha) => console.log(`[ponte] ${linha}`));
  if (!process.env.PONTE_URL && !deps.url) return null;
  if (!base || token.length < 24) {
    registrar(base ? 'desligada: PONTE_TOKEN ausente ou curto (24 caracteres ou mais)' : 'desligada: PONTE_URL inválido (https, sem usuário, sem consulta)');
    return null;
  }
  const buscar = deps.fetch || globalThis.fetch;
  const agora = deps.agora || Date.now;
  const lista = () => { try { return (deps.allCompanies?.() || []).filter((s) => s && configVitrine(s.company).ligada); } catch { return []; } };
  const achar = (id) => { try { return deps.getCompany ? deps.getCompany(id) : (deps.allCompanies?.() || []).find((s) => s.id === id); } catch { return null; } };

  const filas = new Map(); // companyId -> { eventos, status: Map, sujo, retratoJson, retratoEm, emVoo, espera, proxima, falhas }
  const fila = (id) => {
    let f = filas.get(id);
    if (!f) { f = { eventos: [], status: new Map(), sujo: true, retratoJson: '', retratoEm: 0, emVoo: false, espera: 0, proxima: 0, falhas: 0, perdidos: 0 }; filas.set(id, f); }
    return f;
  };
  const cont = { enviados: 0, eventos: 0, falhas: 0, recusados: 0, descartados: 0 };
  const tetoBruto = Math.floor(Number(deps.enviosPorDia ?? process.env.PONTE_ENVIOS_POR_DIA ?? PONTE.enviosPorDia));
  const teto = Number.isFinite(tetoBruto) && tetoBruto >= 1 ? tetoBruto : PONTE.enviosPorDia;
  const dia = { data: '', envios: 0, avisou: false };

  const tap = (companyId, msg) => {
    try {
      const store = achar(companyId);
      if (!store || !configVitrine(store.company).ligada) return;
      let ev = eventoPublico(store, msg);
      if (!ev) return;
      if (ev.tipo === 'evento' && ev.ev?.tipo === 'nivel') return;
      if (ev.tipo === 'aplauso') ev = { ...ev, total: 0 };
      const f = fila(companyId);
      if (ev.tipo === 'atualizar') { f.sujo = true; return; }
      if (ev.tipo === 'agente') { if (f.status.get(ev.id) === ev.status) return; f.status.set(ev.id, ev.status); }
      f.eventos.push({ em: agora(), msg: ev });
      if (f.eventos.length > PONTE.filaMax) { f.eventos.shift(); f.perdidos++; cont.descartados++; }
    } catch { /* um aviso que não sai não para nada */ }
  };
  hub.taps.push(tap);

  async function enviar(store, f, corpo, nEventos) {
    f.emVoo = true;
    const t0 = agora();
    let status = 0, resposta = null;
    try {
      const r = await buscar(`${base}/api/ponte/${configVitrine(store.company).slug}`, {
        method: 'POST', body: JSON.stringify(corpo), redirect: 'error',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(PONTE.tempoLimiteMs),
      });
      status = r.status;
      if (r.ok) resposta = await r.json().catch(() => null);
    } catch { status = 0; }
    f.emVoo = false;
    if (status === 200 && resposta && resposta.ok === true) {
      f.eventos.splice(0, nEventos);
      if (corpo.retrato) { f.retratoJson = JSON.stringify(corpo.retrato); f.retratoEm = t0; }
      f.falhas = 0; f.espera = 0; f.proxima = 0;
      cont.enviados++; cont.eventos += nEventos;
      const n = Math.floor(Number(resposta.aplausos));
      if (n >= 1) { try { receberAplausos(store, n); } catch { /* o aplauso que não entra não para nada */ } }
      return;
    }
    cont.falhas++; f.falhas++;
    if (status === 400) {
      // a ponte recusou o formato: o mesmo lote nunca vai passar; sai da fila (e o retrato é recalculado)
      f.eventos.splice(0, nEventos); f.sujo = true; cont.recusados++;
      registrar(`a ponte recusou um envio (400): ${nEventos} eventos descartados`);
      f.espera = PONTE.esperaMinMs;
    } else if (status === 401 || status === 404 || status === 405) {
      // token errado, ponte desligada (portão fechado ou endereço fora da montagem): tenta de novo só daqui a 5 min
      if (f.falhas === 1 || f.falhas % 10 === 0) registrar(`a ponte respondeu ${status}: nova tentativa em 5 minutos`);
      f.espera = PONTE.esperaLongaMs;
    } else {
      // rede, tempo-limite, 429, 5xx: espera crescente de 2 s até 60 s
      f.espera = Math.min(PONTE.esperaMaxMs, Math.max(PONTE.esperaMinMs, f.espera * 2 || PONTE.esperaMinMs));
      if (f.falhas === 1 || f.falhas % 30 === 0) registrar(`envio falhou (${status || 'rede'}): ${f.falhas} seguidas; próxima em ${Math.round(f.espera / 1000)} s`);
    }
    f.proxima = agora() + f.espera;
  }

  function passo() {
    const t = agora();
    const vivas = new Set();
    for (const store of lista()) {
      vivas.add(store.id);
      const f = fila(store.id);
      if (f.emVoo || t < f.proxima) continue;
      let retrato = null;
      try { retrato = corteDaPonte(retratoPublico(store)); } catch { retrato = null; }
      const nEventos = Math.min(f.eventos.length, PONTE.porEnvio);
      // sinal é gente trabalhando: ninguém ativo e nada aconteceu, nada sai (a ponte cai para "sem sinal" em 90 s)
      if (!nEventos && !(retrato && algumAtivo(retrato))) continue;
      const comRetrato = !!retrato && (f.sujo || JSON.stringify(retrato) !== f.retratoJson || t - f.retratoEm >= PONTE.retratoMs);
      if (!nEventos && !comRetrato) continue;
      // o teto do dia (UTC): cada tentativa conta, porque cada uma é uma chamada de função na hospedagem
      const hoje = new Date(t).toISOString().slice(0, 10);
      if (hoje !== dia.data) { dia.data = hoje; dia.envios = 0; dia.avisou = false; }
      if (dia.envios >= teto) {
        if (!dia.avisou) { dia.avisou = true; registrar(`teto do dia: ${teto} envios; nada sai até a virada do dia (UTC) e a página pública cai na reprise`); }
        continue;
      }
      dia.envios++;
      const corpo = { eventos: f.eventos.slice(0, nEventos) };
      if (comRetrato) { corpo.retrato = retrato; f.sujo = false; }
      enviar(store, f, corpo, nEventos).catch(() => { f.emVoo = false; });
    }
    for (const id of [...filas.keys()]) if (!vivas.has(id)) filas.delete(id); // vitrine desligada: a fila some
  }

  const relogio = setInterval(() => { try { passo(); } catch { /* nunca derruba o servidor */ } }, PONTE.intervaloMs);
  relogio.unref?.();
  registrar('ligada: empurra o retrato e os eventos saneados a cada 2 s');
  return {
    passo,
    parar() { clearInterval(relogio); const i = hub.taps.indexOf(tap); if (i >= 0) hub.taps.splice(i, 1); },
    estado() { return { ...cont, teto, enviosHoje: dia.envios, filas: [...filas.values()].map((f) => ({ eventos: f.eventos.length, emVoo: f.emVoo, falhas: f.falhas, espera: f.espera })) }; },
  };
}
