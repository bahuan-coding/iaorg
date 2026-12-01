// O motor de regras da partida: eventos de trabalho entram, lances saem. Puro: sem Three.js, sem navegador,
// sem Math.random e sem relógio escondido (o tempo é sempre o `em` do envelope ou o `agora` de quem chama).
// A tabela pública está em ./regras.js; este arquivo só a cumpre.
//
// Forma da partida: um objeto JSON simples (sem Map, sem Set, sem função), para que a gravação, a reprise e a
// comparação byte a byte funcionem com JSON.stringify.
import { VERSOES, VERSAO_REGRAS, ITENS, LANCES } from './regras.js';
import { arquetipoDe, normalizarTipo, TIPOS } from '../../arquetipos.js';

export const ROTAS = ['cima', 'meio', 'baixo'];
const ORDEM_EMPATE = [1, 0, 2]; // meio, cima, baixo
const FREQUENTES = ['pensando', 'lendo', 'buscando', 'editando', 'terminal', 'web'];
const INTENCOES = ['criar', 'consertar', 'melhorar', 'explorar', 'planejar', 'revisar', 'ensinar', 'lancar', 'conversar'];
const ESTADOS_PR = ['aberto', 'revisao', 'aprovado', 'mesclado', 'fechado'];
const GESTOS = ['comemorar', 'acenar', 'pensar', 'forjar'];
const DIA_MS = 86_400_000;

const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
const limita = (v, a, b) => Math.max(a, Math.min(b, v));
const r4 = (v) => Math.round(v * 10000) / 10000;
const curto = (v, n = 64) => (v == null ? null : String(v).slice(0, n));

/** Faixa pública da mana. */
export const faixaDaMana = (f) => (f >= 0.75 ? 'cheia' : f >= 0.35 ? 'meia' : f > 0 ? 'baixa' : 'vazia');

/**
 * Partida nova. config = { objetivo: { id, marcos, tarefas, titulo? }, herois: [{ quem, agente, historico }],
 * projetos: [códigos, na ordem], semente, inicioEm, fuso (minutos em relação ao UTC; Brasília = -180),
 * publica (true na vitrine), simulacao (true quando a fonte é simulada), versao (das regras) }.
 */
export function novaPartida(config = {}) {
  const versao = VERSOES[config.versao] ? config.versao : VERSAO_REGRAS;
  const inicioEm = Math.floor(num(config.inicioEm, 0));
  const obj = config.objetivo || {};
  const p = {
    versao,
    semente: Math.floor(num(config.semente, 1)) >>> 0,
    publica: !!config.publica,
    simulacao: !!config.simulacao,
    fuso: limita(Math.round(num(config.fuso, -180)), -14 * 60, 14 * 60),
    inicioEm, agora: inicioEm, ultimoSeq: null,
    proximoId: 1,
    rotaDe: {}, projetosPorRota: [0, 0, 0], ordemProjetos: 0,
    herois: {}, ordemHerois: [],
    ondas: [], formando: {}, ultimaOnda: {},
    cerco: ROTAS.map(() => ({ ondas: 0, chegadas: 0, commits: 0, tropas: 0, fase: null, refs: [] })),
    entreguesPorRota: [0, 0, 0],
    falhas: [],
    torres: torresIniciais(), quedas: [], ultimaQueda: null, vitoriaPendente: false,
    nucleo: { nos: { caido: false }, eles: { caido: false } },
    pressao: [0, 0, 0],
    guardiao: [null, null], filaGuardiao: [],
    mana: null, pausa: false,
    objetivo: { id: curto(obj.id) || 'objetivo', marcos: limita(Math.floor(num(obj.marcos, 0)), 0, 99), cumpridos: 0, progresso: 0,
      tarefas: Math.max(0, Math.floor(num(obj.tarefas, 0))), feitas: 0, tarefasVistas: [] },
    fila: [],
    fim: null,
    dia: null,
    placar: { ondas: 0, commits: 0, cruzaram: 0, entregues: 0, recuaram: 0, falhasAbertas: 0, falhasFechadas: 0, torres: 0, publicacoes: 0, guardioes: 0 },
  };
  for (const [i, q] of (config.projetos || []).entries()) if (i < 64) rotaDoProjeto(p, String(q));
  for (const h of (config.herois || []).slice(0, 200)) if (h && h.quem != null) heroiNovo(p, String(h.quem), h);
  return p;
}

function torresIniciais() {
  const t = [];
  for (const tier of [1, 2, 3]) for (const [ir, r] of ROTAS.entries()) t.push({ id: `eles-${r}-${tier}`, lado: 'eles', rota: ir, tier, vida: 1, caida: false });
  t.push({ id: 'eles-nucleo-a', lado: 'eles', rota: -1, tier: 4, vida: 1, caida: false });
  t.push({ id: 'eles-nucleo-b', lado: 'eles', rota: -1, tier: 4, vida: 1, caida: false });
  return t;
}

// ---------------- heróis ----------------
function heroiNovo(p, quem, info = {}) {
  if (p.herois[quem]) return p.herois[quem];
  const historico = info.historico && typeof info.historico === 'object' ? info.historico : {};
  const a = arquetipoDe(historico);
  const h = {
    id: quem, agente: !!info.agente, classe: a.id, tipoClasse: a.tipo || null,
    janela: [], janelaTarefas: [], pedidos: [], conjunto: [],
    nivel: limita(Math.floor(num(info.nivel, 1)), 1, 60),
    estado: 'fora', modo: null, rota: 1, ultimo: null, ultimoTrabalha: null,
    invocacoes: 0, itens: [], pedidoAberto: null, ultimoLongo: null,
    seq: { n: 0, ultimo: null, aberta: false, causa: null },
    rajada: { n: 0, ultimo: null, aberta: false, causa: null },
    guardiao: false, causaUltimo: null,
  };
  p.herois[quem] = h;
  p.ordemHerois.push(quem);
  return h;
}

function rotaDoProjeto(p, projeto) {
  if (projeto == null || projeto === '') return 1;
  const k = curto(projeto);
  if (p.rotaDe[k] != null) return p.rotaDe[k];
  let rota;
  const n = p.ordemProjetos;
  if (n < 3) rota = ORDEM_EMPATE[n];
  else rota = ORDEM_EMPATE.reduce((m, r) => (p.projetosPorRota[r] < p.projetosPorRota[m] ? r : m), ORDEM_EMPATE[0]);
  p.rotaDe[k] = rota; p.projetosPorRota[rota]++; p.ordemProjetos++;
  return rota;
}

// ---------------- a API pública ----------------
/**
 * Aplica um envelope { seq, em, quem, projeto, ev } e devolve os lances gerados (os de tempo vêm antes, porque
 * o relógio anda até `em` primeiro). Nunca lança erro. Quando o evento não vira lance, o vetor devolvido traz
 * `absorvido` com o motivo (vai para o teste de verdade; não muda o estado).
 */
export function aplicar(p, env) {
  const saida = [];
  try {
    if (!p || !env || typeof env !== 'object') { saida.absorvido = 'envelope inválido'; return saida; }
    const seq = Math.floor(num(env.seq, NaN));
    const ev = env.ev && typeof env.ev === 'object' ? env.ev : null;
    const tipo = ev ? String(ev.tipo || '') : '';
    // efeitos de quem assiste: ficam fora da ordem dos fatos e não mudam a partida (nem o relógio, nem o seq)
    if (tipo === 'aplauso' || tipo === 'marca') {
      saida.push({ tipo, em: Math.max(p.agora, Math.floor(num(env.em, p.agora))), causa: seq, ...(tipo === 'aplauso' ? { n: limita(Math.floor(num(ev.n, 1)), 1, 99) } : { x: r4(limita(num(ev.x), -1, 1)), z: r4(limita(num(ev.z), -1, 1)) }) });
      return saida;
    }
    if (!Number.isFinite(seq) || (p.ultimoSeq != null && seq <= p.ultimoSeq)) { saida.absorvido = 'seq repetido ou fora de ordem'; return saida; }
    p.ultimoSeq = seq;
    const em = Math.max(p.agora, Math.floor(num(env.em, p.agora)));
    saida.push(...avancar(p, em));
    if (p.fim) { saida.absorvido = 'partida encerrada'; return saida; }
    const antes = saida.length;
    const motivo = traduzir(p, seq, em, env, ev, tipo, saida);
    if (saida.length === antes) saida.absorvido = motivo || 'sem tradução';
  } catch (e) {
    saida.absorvido = 'erro: ' + (e && e.message);
  }
  return saida;
}

/** O tempo passou até `agora`: ondas marcham, encontros acontecem, contagens vencem. Devolve os lances. */
export function avancar(p, agora) {
  const out = [];
  if (!p) return out;
  const fimT = Math.floor(num(agora, p.agora));
  if (p.dia == null) mudaDia(p, out);
  // partida encerrada: o relógio para e nada mais acontece (a campanha abre a próxima)
  if (p.fim) return out;
  let guarda = 0;
  while (p.agora < fimT && guarda++ < 5_000_000) {
    const movendo = algoSeMove(p);
    const prazo = proximoPrazo(p);
    let t = movendo ? Math.min(fimT, p.agora + 1000) : Math.min(fimT, prazo);
    if (prazo < t) t = prazo;
    if (t <= p.agora) t = p.agora + 1;
    const dt = (t - p.agora) / 1000;
    p.agora = t;
    if (movendo) mover(p, dt, out);
    prazos(p, out);
    if (p.fim) break; // o Núcleo caiu na contagem: o relógio para
  }
  return out;
}

/** O estado para desenhar. Só números, listas fixas e códigos opacos; nenhuma contagem por pessoa. */
export function retrato(p) {
  const P = VERSOES[p.versao];
  const hora = horaLocal(p, p.agora);
  return {
    versao: p.versao, simulacao: p.simulacao, publica: p.publica,
    relogio: { inicio: p.inicioEm, agora: p.agora, decorrido: p.agora - p.inicioEm, escala: 1, hora: Math.floor(hora / 3600_000), minuto: Math.floor((hora % 3600_000) / 60_000), dia: p.dia },
    rotas: ROTAS.map((id, ir) => ({
      id,
      ondas: p.ondas.filter((o) => o.rota === ir).map((o) => ({ id: o.id, heroi: o.heroi, tropa: o.tropa, tamanho: o.tamanho, n: o.n, commits: o.commits, pos: r4(o.pos), cruzou: o.cruzou, estado: o.estado })),
      formando: Object.values(p.formando).filter((f) => f.rota === ir).length,
      adversarias: p.falhas.filter((f) => f.rota === ir).map((f) => ({ id: f.id, motivo: f.motivo, forca: f.forca, pos: r4(f.pos), estado: f.estado })),
      cerco: { ondas: p.cerco[ir].ondas, tropas: p.cerco[ir].tropas, commits: p.cerco[ir].commits, fase: p.cerco[ir].fase },
      pressao: p.pressao[ir],
    })),
    quedasNaFila: p.quedas.filter((q) => !q.nucleo).length,
    torres: p.torres.map((t) => ({ id: t.id, lado: t.lado, rota: t.rota >= 0 ? ROTAS[t.rota] : 'nucleo', tier: t.tier, vida: r4(t.vida), caida: t.caida, proxima: proximaACair(p)?.id === t.id })),
    nucleos: { nos: { caido: p.nucleo.nos.caido }, eles: { caido: p.nucleo.eles.caido } }, // o nosso nunca cai: o teste de propriedade confere
    herois: p.ordemHerois.map((q) => {
      const h = p.herois[q];
      return { id: h.id, agente: h.agente, classe: h.classe, nivel: h.nivel, estado: h.estado, rota: ROTAS[h.rota], modo: h.modo,
        invocacoes: h.invocacoes, aura: h.rajada.aberta, sequencia: h.seq.aberta, itens: [...h.itens], conjunto: [...h.conjunto] };
    }),
    guardiao: p.guardiao.map((g, i) => (g ? { cova: i === 0 ? 'nos' : 'eles', motivo: g.motivo, desde: g.desde, herois: [...g.herois] } : null)),
    guardiaoEsperando: p.filaGuardiao.length,
    mana: p.mana == null ? null : p.publica ? { faixa: faixaDaMana(p.mana) } : { fracao: r4(p.mana), faixa: faixaDaMana(p.mana) },
    pausa: p.pausa,
    objetivo: { progresso: r4(p.objetivo.progresso), marcos: p.objetivo.marcos, cumpridos: p.objetivo.cumpridos, fila: p.fila.length },
    fim: p.fim,
    placar: { ...p.placar },
    regras: { tropasPorTamanho: { ...P.TROPAS } },
  };
}

// ---------------- tradução de cada evento ----------------
function traduzir(p, seq, em, env, ev, tipo, out) {
  const P = VERSOES[p.versao];
  const quem = env.quem != null && env.quem !== '' ? curto(env.quem, 40) : null;
  const rota = env.projeto != null && env.projeto !== '' ? rotaDoProjeto(p, env.projeto) : null;
  const L = (o) => { out.push({ em, causa: seq, ...o }); };
  const base = out.length;

  // ---- eventos do time (sem herói) ----
  if (tipo === 'ci') {
    if (ev.fase !== 'fim') return 'ci pendente';
    const r = rota ?? 1;
    if (ev.ok === false) { abrirFalha(p, { rota: r, motivo: 'ci', chave: `ci:${r}`, heroi: null, seq, em }, out); return null; }
    if (ev.ok === true) return fecharFalhas(p, (f) => f.rota === r && f.motivo === 'ci', 'torre', null, seq, em, out) ? null : 'ci verde sem tropas de CI';
    return 'ci sem resultado';
  }
  if (tipo === 'publicacao') {
    if (ev.volta === true) { L({ tipo: 'mensageiro', ok: false, volta: true }); return null; }
    const ok = ev.ok !== false;
    if (ok) p.placar.publicacoes++;
    L({ tipo: 'mensageiro', ok });
    if (ok && quem && p.herois[quem]) darItem(p, p.herois[quem], 'fogo-do-mensageiro', seq, em, out);
    return null;
  }
  if (tipo === 'incidente' || tipo === 'auditoria') return guardiao(p, tipo, ev, seq, em, out);
  if (tipo === 'mana') return mana(p, ev, seq, em, out);
  if (tipo === 'pausa') return pausa(p, ev.fase === 'abre', seq, em, out);
  if (tipo === 'objetivo') return objetivo(p, ev, seq, em, out, quem);
  if (tipo === 'desfeito' && ev.alvo === 'publicacao') { L({ tipo: 'mensageiro', ok: false, volta: true }); return null; }

  // ---- eventos de um herói ----
  if (!quem) return 'evento sem herói';
  const conhecido = tipo === 'sessao_inicio' || tipo === 'sessao_fim' || tipo === 'ativo' || tipo === 'ocioso' || FREQUENTES.includes(tipo)
    || ['pedido', 'agente', 'teste', 'commit', 'push', 'pr', 'tarefa_concluida', 'tarefa_bloqueada', 'tarefa_destravada', 'reuniao', 'gesto', 'nivel', 'chamado', 'desfeito'].includes(tipo);
  if (!conhecido) return 'tipo desconhecido';
  const novo = !p.herois[quem];
  if (novo && tipo === 'sessao_fim') return 'sessao_fim de quem nunca entrou';
  if (novo && (tipo === 'gesto' || tipo === 'chamado')) return 'gesto de quem não está na partida';
  const h = heroiNovo(p, quem, { agente: !!ev.agente });
  if (novo && ev.agente) h.agente = true;
  if (tipo === 'nivel') {
    const n = limita(Math.floor(num(ev.nivel, 0)), 1, 60);
    if (n <= h.nivel) return 'nível não sobe';
    h.nivel = n; L({ tipo: 'nivel', heroi: h.id, nivel: n }); return null;
  }
  if (tipo === 'gesto') { if (!GESTOS.includes(ev.gesto)) return 'gesto desconhecido'; L({ tipo: 'gesto', heroi: h.id, gesto: ev.gesto }); return null; }
  if (tipo === 'chamado') { L({ tipo: 'chamado', heroi: h.id }); return null; }
  if (tipo === 'sessao_fim') {
    if (h.estado === 'fora') return 'já fora';
    sair(p, h, seq, em, out); return null;
  }
  // qualquer outro evento do herói é presença: renova a contagem do descanso
  h.ultimo = em; h.causaUltimo = seq;
  if (rota != null) h.rota = rota;
  const r = rota ?? h.rota;
  if (h.estado === 'fora') { h.estado = 'trabalha'; h.modo = null; h.ultimoTrabalha = em; L({ tipo: 'heroi_entra', heroi: h.id, classe: h.classe, nivel: h.nivel, agente: h.agente, rota: ROTAS[r] }); }
  if (p.guardiao.some(Boolean) && tipo !== 'sessao_inicio') juntarAoGuardiao(p, h);

  switch (tipo) {
    case 'sessao_inicio':
      if (out.length > base) return null;
      if (h.estado !== 'trabalha') return trabalhar(p, h, 'presenca', r, seq, em, out, true);
      return 'herói já em campo';
    case 'ativo':
      return trabalhar(p, h, 'presenca', r, seq, em, out);
    case 'ocioso':
      h.pedidoAberto = null; // o turno acabou: o pedido terminou
      if (h.invocacoes > 0) { h.invocacoes = 0; L({ tipo: 'invocacao', heroi: h.id, n: 0 }); return null; }
      return 'ocioso sem invocações';
    case 'reuniao':
      if (h.estado === 'reuniao') return 'já na praça';
      h.estado = 'reuniao'; L({ tipo: 'reuniao', heroi: h.id }); return null;
    case 'pedido': return pedido(p, h, ev, r, seq, em, out);
    case 'agente': {
      const n = limita(Math.floor(num(ev.paralelo, 1)), 1, 12);
      h.invocacoes = n; volta(h); L({ tipo: 'invocacao', heroi: h.id, n }); return null;
    }
    case 'teste':
      volta(h);
      if (ev.ok === false) { abrirFalha(p, { rota: r, motivo: 'teste', chave: `teste:${h.id}:${r}`, heroi: h.id, seq, em }, out); return null; }
      if (ev.ok === true) {
        if (fecharFalhas(p, (f) => f.rota === r && f.motivo === 'teste' && f.heroi === h.id, 'heroi', h, seq, em, out)) return null;
        return longo(p, h, 'teste', r, seq, em, out, true) || trabalhar(p, h, 'teste', r, seq, em, out, true);
      }
      return 'teste sem resultado';
    case 'commit': return commit(p, h, ev, r, seq, em, out);
    case 'push': return push(p, h, r, seq, em, out);
    case 'pr': return pr(p, h, ev, r, seq, em, out);
    case 'desfeito': return desfazer(p, h, ev, r, seq, em, out);
    case 'tarefa_bloqueada': {
      volta(h);
      const id = curto(ev.id) || `s${seq}`;
      abrirFalha(p, { rota: r, motivo: 'trava', chave: `trava:${id}`, heroi: h.id, seq, em }, out); return null;
    }
    case 'tarefa_destravada': {
      const id = curto(ev.id);
      if (id && fecharFalhas(p, (f) => f.chave === `trava:${id}`, 'heroi', h, seq, em, out)) return null;
      return trabalhar(p, h, 'tarefa', r, seq, em, out, true);
    }
    case 'tarefa_concluida': return tarefa(p, h, ev, r, seq, em, out);
    default:
      if (FREQUENTES.includes(tipo)) return longo(p, h, tipo, r, seq, em, out) || trabalhar(p, h, tipo, r, seq, em, out);
      return 'tipo desconhecido';
  }
}

/** O herói que descansava, estava na praça ou na pausa volta à rota (o lance vem do trabalho). */
function volta(h) { if (h.estado !== 'trabalha') { h.estado = 'trabalha'; h.modo = null; } }

function trabalhar(p, h, modo, r, seq, em, out, forcar = false) {
  const P = VERSOES[p.versao];
  const parado = h.estado !== 'trabalha';
  volta(h);
  if (!forcar && !parado && h.ultimoTrabalha != null && em - h.ultimoTrabalha < P.TRABALHA_CADA) { h.modo = modo; return 'frequente: o herói já trabalha ali'; }
  h.modo = modo; h.ultimoTrabalha = em;
  out.push({ tipo: 'heroi_trabalha', em, causa: seq, heroi: h.id, rota: ROTAS[r], modo });
  return null;
}

/**
 * O trabalho longo: o pedido do herói segue em andamento (o turno não acabou) e chega mais trabalho dele. Um
 * lance por pedido, no mínimo `depois` depois do pedido e no máximo um a cada `cada` por herói. É fato de
 * trabalho: há um pedido aberto e o herói continua nele.
 */
function longo(p, h, modo, r, seq, em, out, forcar = false) {
  const P = VERSOES[p.versao], L = P.LONGO;
  const a = h.pedidoAberto;
  if (!L || !a || a.longo || p.pausa || em - a.em < L.depois) return null;
  if (h.ultimoLongo != null && em - h.ultimoLongo < L.cada) return null;
  // ele toma o lugar do lance de trabalho que sairia agora (nunca soma um lance ao herói)
  if (!forcar && h.estado === 'trabalha' && h.ultimoTrabalha != null && em - h.ultimoTrabalha < P.TRABALHA_CADA) return null;
  volta(h);
  a.longo = true; h.ultimoLongo = em; h.modo = modo; h.ultimoTrabalha = em;
  out.push({ tipo: 'trabalho_longo', em, causa: seq, heroi: h.id, rota: ROTAS[r], familia: a.familia, pedido: a.seq, minutos: Math.floor((em - a.em) / 60_000) });
  return 'trabalho longo'; // (há lance: o texto não é motivo de absorção)
}

function sair(p, h, seq, em, out) {
  h.estado = 'fora'; h.modo = null; h.pedidoAberto = null;
  if (h.invocacoes > 0) { h.invocacoes = 0; out.push({ tipo: 'invocacao', em, causa: seq, heroi: h.id, n: 0 }); }
  if (h.rajada.aberta) { h.rajada.aberta = false; out.push({ tipo: 'sequencia', em, causa: seq, heroi: h.id, de: 'pedidos', n: h.rajada.n, fase: 'fecha' }); h.rajada.n = 0; }
  out.push({ tipo: 'heroi_sai', em, causa: seq, heroi: h.id });
}

// ---- pedido, rajada e conjunto ----
function pedido(p, h, ev, r, seq, em, out) {
  const P = VERSOES[p.versao];
  if (p.pausa) return trabalhar(p, h, 'pedido', r, seq, em, out, true);
  volta(h);
  const a = ev.assinatura && typeof ev.assinatura === 'object' ? ev.assinatura : null;
  const familia = a && INTENCOES.includes(a.intencao) ? a.intencao : 'simples';
  const escala = a && ['pequena', 'media', 'epica'].includes(a.escala) ? a.escala : 'pequena';
  const energia = a ? r4(limita(num(a.energia, 0.5), 0, 1)) : 0.5;
  out.push({ tipo: escala === 'epica' ? 'suprema' : 'habilidade', em, causa: seq, heroi: h.id, familia, escala, energia });
  h.modo = 'pedido'; h.ultimoTrabalha = em;
  h.pedidoAberto = { seq, em, familia, longo: false };
  // conjunto: as quatro intenções mais usadas nos últimos 40 pedidos, com folga para não trocar à toa
  if (familia !== 'simples') {
    h.pedidos.push(familia); if (h.pedidos.length > P.JANELA_CONJUNTO) h.pedidos.shift();
    h.conjunto = conjuntoNovo(h.conjunto, h.pedidos, P);
  }
  // rajada: três pedidos em 3 minutos acendem a aura
  const R = h.rajada;
  if (R.ultimo != null && em - R.ultimo <= P.JANELA_RAJADA) R.n++; else { R.n = 1; R.causa = seq; }
  R.ultimo = em;
  if (!R.aberta && R.n >= P.RAJADA_MIN) { R.aberta = true; out.push({ tipo: 'sequencia', em, causa: seq, heroi: h.id, de: 'pedidos', n: R.n, fase: 'abre' }); }
  else if (R.aberta) out.push({ tipo: 'sequencia', em, causa: seq, heroi: h.id, de: 'pedidos', n: R.n, fase: 'cresce' });
  return null;
}

export function conjuntoNovo(atual, janela, P) {
  const c = {};
  for (const f of janela) c[f] = (c[f] || 0) + 1;
  const ordem = INTENCOES.filter((f) => c[f]).sort((a, b) => c[b] - c[a] || INTENCOES.indexOf(a) - INTENCOES.indexOf(b));
  const novo = atual.filter((f) => c[f]);
  for (const f of ordem) {
    if (novo.includes(f)) continue;
    if (novo.length < P.CONJUNTO) { novo.push(f); continue; }
    // troca o mais fraco do conjunto só se o de fora o passa por 2 ou mais
    let fraco = novo[0];
    for (const g of novo) if ((c[g] || 0) < (c[fraco] || 0) || ((c[g] || 0) === (c[fraco] || 0) && INTENCOES.indexOf(g) > INTENCOES.indexOf(fraco))) fraco = g;
    if ((c[f] || 0) - (c[fraco] || 0) >= P.TROCA_CONJUNTO) novo[novo.indexOf(fraco)] = f;
  }
  return novo.sort((a, b) => (c[b] || 0) - (c[a] || 0) || INTENCOES.indexOf(a) - INTENCOES.indexOf(b));
}

// ---- commit, onda, sequência, classe ----
function commit(p, h, ev, r, seq, em, out) {
  const P = VERSOES[p.versao];
  volta(h); h.modo = 'commit'; h.ultimoTrabalha = em;
  const c = ev.commit && typeof ev.commit === 'object' ? ev.commit : {};
  const tropa = TIPOS.includes(c.tipo) ? c.tipo : normalizarTipo(c.tipo);
  const tamanho = ['p', 'm', 'g'].includes(c.tamanho) ? c.tamanho : 'p';
  const ref = curto(c.ref, 40);
  const chave = `${r}|${h.id}`;
  const ult = p.ultimaOnda[chave];
  const f = p.formando[chave];
  if (f) {
    // o quartel ainda não pode soltar: o commit engrossa a onda que está se formando
    f.commits++; if (rankTam(tamanho) > rankTam(f.tamanho)) f.tamanho = tamanho; if (ref) f.refs.push(ref); if (f.refs.length > P.MAX_REFS) f.refs.shift();
    f.tipos[tropa] = (f.tipos[tropa] || 0) + 1;
  } else if (ult != null && em - ult < P.CADENCIA) {
    p.formando[chave] = { rota: r, heroi: h.id, tropa, tamanho, commits: 1, refs: ref ? [ref] : [], saiEm: ult + P.CADENCIA, causa: seq, cruzou: false, tipos: { [tropa]: 1 } };
  } else {
    // (o quartel está livre: a onda sai na hora)
    soltarOnda(p, { rota: r, heroi: h.id, tropa, tamanho, commits: 1, refs: ref ? [ref] : [], causa: seq, cruzou: false }, em, out);
  }
  // sequência de commits
  const S = h.seq;
  if (S.ultimo != null && em - S.ultimo <= P.JANELA_SEQ) S.n++; else { S.n = 1; S.causa = seq; S.aberta = false; }
  S.ultimo = em; S.causa = seq;
  if (!S.aberta && S.n >= P.SEQ_MIN) { S.aberta = true; out.push({ tipo: 'sequencia', em, causa: seq, heroi: h.id, de: 'commits', n: S.n, fase: 'abre' }); }
  else if (S.aberta) out.push({ tipo: 'sequencia', em, causa: seq, heroi: h.id, de: 'commits', n: S.n, fase: 'cresce' });
  // correção: o commit fix abate as falhas de teste do herói na rota
  if (tropa === 'fix') fecharFalhas(p, (x) => x.rota === r && x.motivo === 'teste' && x.heroi === h.id, 'heroi', h, seq, em, out);
  // classe pela janela dos últimos commits (o agente de IA usa as tarefas)
  if (!h.agente) {
    h.janela.push(tropa); if (h.janela.length > P.JANELA_CLASSE) h.janela.shift();
    trocarClasse(p, h, h.janela, seq, em, out);
  }
  // sem lance na hora: o commit entrou na onda que se forma no quartel e sai nela, na contagem
  return 'commit entra na próxima onda (cadência do quartel)';
}
const rankTam = (t) => ({ p: 0, m: 1, g: 2 })[t] ?? 0;

function soltarOnda(p, o, em, out) {
  const P = VERSOES[p.versao];
  const onda = { id: p.proximoId++, rota: o.rota, heroi: o.heroi, tropa: o.tropa, tamanho: o.tamanho, n: P.TROPAS[o.tamanho], commits: o.commits, refs: o.refs.slice(-P.MAX_REFS),
    pos: P.QUARTEL, cruzou: !!o.cruzou, estado: 'marcha', causa: o.causa };
  p.ondas.push(onda);
  p.ultimaOnda[`${o.rota}|${o.heroi}`] = em;
  p.placar.ondas++; p.placar.commits += o.commits;
  out.push({ tipo: 'onda_sai', em, causa: o.causa, onda: onda.id, rota: ROTAS[o.rota], heroi: o.heroi, tropa: o.tropa, tamanho: o.tamanho, n: onda.n, commits: o.commits });
}

/** O tipo que mais aparece na janela, com histerese: troca só quando outro passa o atual por 3 ou mais. */
export function classeDaJanela(atualTipo, janela, P) {
  const c = {};
  for (const t of janela) c[t] = (c[t] || 0) + 1;
  if (janela.length < 3) return atualTipo;
  const melhor = TIPOS.reduce((m, t) => ((c[t] || 0) > (c[m] || 0) ? t : m), TIPOS[0]);
  if (!atualTipo) return melhor;
  if (melhor !== atualTipo && (c[melhor] || 0) - (c[atualTipo] || 0) >= P.TROCA_CLASSE) return melhor;
  return atualTipo;
}

function trocarClasse(p, h, janela, seq, em, out) {
  const P = VERSOES[p.versao];
  const tipo = classeDaJanela(h.tipoClasse, janela, P);
  if (tipo && tipo !== h.tipoClasse) {
    const id = arquetipoDe({ [tipo]: 3 }).id;
    h.tipoClasse = tipo;
    if (id !== h.classe) { h.classe = id; out.push({ tipo: 'classe', em, causa: seq, heroi: h.id, classe: id }); }
  }
}

function push(p, h, r, seq, em, out) {
  volta(h);
  let n = 0, k = 0;
  for (const o of p.ondas) if (o.rota === r && o.heroi === h.id && !o.cruzou) { o.cruzou = true; n += o.commits; k++; if (o.estado === 'espera') o.estado = 'marcha'; }
  const f = p.formando[`${r}|${h.id}`];
  if (f && !f.cruzou) { f.cruzou = true; n += f.commits; k++; }
  if (!n) return 'push sem onda esperando';
  p.placar.cruzaram += n;
  out.push({ tipo: 'onda_cruza', em, causa: seq, heroi: h.id, rota: ROTAS[r], ondas: k, commits: n });
  darItem(p, h, 'estandarte-da-travessia', seq, em, out);
  return null;
}

function pr(p, h, ev, r, seq, em, out) {
  volta(h);
  const fase = ESTADOS_PR.includes(ev.estado) ? ev.estado : 'aberto';
  const c = p.cerco[r];
  const ondas = c.ondas, commits = c.commits;
  const esvazia = () => { c.ondas = 0; c.chegadas = 0; c.commits = 0; c.tropas = 0; c.fase = null; c.refs = []; };
  if (fase === 'mesclado') { p.placar.entregues += c.chegadas; p.entreguesPorRota[r] += c.chegadas; esvazia(); }
  else if (fase === 'fechado') { p.placar.recuaram += c.chegadas; esvazia(); }
  else c.fase = fase;
  out.push({ tipo: 'cerco', em, causa: seq, heroi: h.id, rota: ROTAS[r], fase, ondas, commits });
  if (fase === 'mesclado') darItem(p, h, 'selo-da-mescla', seq, em, out);
  return null;
}

function desfazer(p, h, ev, r, seq, em, out) {
  const ref = curto(ev.ref, 40);
  let alvo = null;
  if (ref) alvo = p.ondas.find((o) => o.refs.includes(ref)) || null;
  if (!alvo && !ref) alvo = [...p.ondas].reverse().find((o) => o.heroi === h.id && o.rota === r) || null;
  if (!alvo) {
    // a onda já chegou ao cerco: o cerco daquela rota perde a onda (sem ref, o cerco da rota do herói)
    const rc = ref ? p.cerco.findIndex((c) => c.refs.includes(ref)) : (p.cerco[r].chegadas > 0 ? r : -1);
    if (rc < 0 || p.cerco[rc].chegadas <= 0) return 'desfeito sem onda nesta partida';
    const c = p.cerco[rc];
    c.chegadas--; c.commits = Math.max(0, c.commits - 1); if (c.ondas > c.chegadas) c.ondas = c.chegadas;
    if (ref) c.refs = c.refs.filter((x) => x !== ref);
    p.placar.recuaram++;
    out.push({ tipo: 'onda_recua', em, causa: seq, heroi: h.id, rota: ROTAS[rc], onda: null, commits: 1, de: 'cerco' });
  } else {
    alvo.commits--;
    if (ref) alvo.refs = alvo.refs.filter((x) => x !== ref);
    p.placar.recuaram++;
    out.push({ tipo: 'onda_recua', em, causa: seq, heroi: h.id, rota: ROTAS[alvo.rota], onda: alvo.id, commits: Math.max(0, alvo.commits) });
    if (alvo.commits <= 0) p.ondas.splice(p.ondas.indexOf(alvo), 1);
  }
  // o que foi desfeito sai da sequência
  if (h.seq.n > 0) h.seq.n--;
  return null;
}

// ---- falhas e tropas adversárias ----
function abrirFalha(p, f, out) {
  const P = VERSOES[p.versao];
  const existente = p.falhas.find((x) => x.chave === f.chave);
  if (existente) {
    existente.forca = Math.min(P.FORCA_MAX, existente.forca + 1);
    out.push({ tipo: 'adversarias_surgem', em: f.em, causa: f.seq, rota: ROTAS[f.rota], motivo: f.motivo, forca: existente.forca, reforco: true, falha: existente.id });
    return;
  }
  const daRota = p.falhas.filter((x) => x.rota === f.rota);
  if (daRota.length >= P.MAX_FALHAS_ROTA) {
    // teto de memória: a falha nova reforça a mais antiga da rota, e passa a ser fechada com ela
    const velha = daRota[0];
    velha.forca = Math.min(P.FORCA_MAX, velha.forca + 1); velha.chaves.push(f.chave); if (velha.chaves.length > 16) velha.chaves.shift();
    out.push({ tipo: 'adversarias_surgem', em: f.em, causa: f.seq, rota: ROTAS[f.rota], motivo: f.motivo, forca: velha.forca, reforco: true, falha: velha.id });
    return;
  }
  const nova = { id: p.proximoId++, rota: f.rota, motivo: f.motivo, chave: f.chave, chaves: [f.chave], heroi: f.heroi, forca: P.FORCA[f.motivo], pos: P.SAIDA_ADV, estado: 'marcha', abertaEm: f.em, causa: f.seq, pressao: 0 };
  p.falhas.push(nova);
  p.placar.falhasAbertas = p.falhas.length;
  out.push({ tipo: 'adversarias_surgem', em: f.em, causa: f.seq, rota: ROTAS[f.rota], motivo: f.motivo, forca: nova.forca, falha: nova.id });
}

function fecharFalhas(p, filtro, por, h, seq, em, out) {
  const fechar = p.falhas.filter((f) => filtro(f) || f.chaves.some((k) => filtro({ ...f, chave: k })));
  if (!fechar.length) return false;
  const ultimo = {};
  for (const f of fechar) {
    p.falhas.splice(p.falhas.indexOf(f), 1);
    p.placar.falhasFechadas++;
    const l = { tipo: 'adversarias_abatidas', em, causa: seq, rota: ROTAS[f.rota], motivo: f.motivo, por, n: f.forca, falha: f.id, ...(h ? { heroi: h.id } : {}) };
    out.push(l); ultimo[f.rota] = l;
  }
  p.placar.falhasAbertas = p.falhas.length;
  // a pressão que cai com o abate é parte do abate (um lance só); a de outras rotas segue a regra do tempo
  if (VERSOES[p.versao].PRESSAO_NO_ABATE) for (const [r, l] of Object.entries(ultimo)) {
    const nivel = nivelDePressao(p, +r, em);
    if (nivel < p.pressao[r]) { p.pressao[r] = nivel; l.pressao = nivel; }
  }
  recalcularPressao(p, em, seq, out);
  if (h) darItem(p, h, 'escudo-da-linha', seq, em, out);
  return true;
}

function nivelDePressao(p, r, em) {
  const P = VERSOES[p.versao];
  let nivel = 0;
  for (const f of p.falhas) if (f.rota === r) nivel = Math.max(nivel, P.PRESSAO.filter((x) => em - f.abertaEm >= x).length);
  return nivel;
}

function recalcularPressao(p, em, causa, out) {
  const P = VERSOES[p.versao];
  for (let r = 0; r < 3; r++) {
    const abertas = p.falhas.filter((f) => f.rota === r);
    let nivel = 0, quem = null;
    for (const f of abertas) { const idade = em - f.abertaEm; const n = P.PRESSAO.filter((x) => idade >= x).length; if (n > nivel) { nivel = n; quem = f; } }
    if (nivel !== p.pressao[r]) {
      p.pressao[r] = nivel;
      out.push({ tipo: 'pressao', em, causa: quem ? quem.causa : causa, rota: ROTAS[r], nivel });
    }
  }
}

// ---- tarefas, torres e objetivo ----
function tarefa(p, h, ev, r, seq, em, out) {
  const P = VERSOES[p.versao];
  volta(h);
  const id = curto(ev.id);
  const O = p.objetivo;
  if (id) {
    if (O.tarefasVistas.includes(id)) return 'tarefa já contada';
    O.tarefasVistas.push(id); if (O.tarefasVistas.length > 500) O.tarefasVistas.shift();
  }
  // o agente de IA ganha classe pelo tipo das tarefas que conclui
  if (h.agente && TIPOS.includes(ev.tipo_tarefa || ev.classe)) {
    h.janelaTarefas.push(ev.tipo_tarefa || ev.classe); if (h.janelaTarefas.length > P.JANELA_CLASSE) h.janelaTarefas.shift();
    trocarClasse(p, h, h.janelaTarefas, seq, em, out);
  }
  if (id) fecharFalhas(p, (f) => f.chave === `trava:${id}`, 'heroi', h, seq, em, out);
  O.feitas++;
  if (O.tarefas > 0) {
    O.progresso = Math.min(1, O.feitas / O.tarefas);
    if (O.marcos > 0) O.cumpridos = Math.min(O.marcos, Math.floor((O.feitas * O.marcos) / O.tarefas));
  }
  const antes = out.length;
  danoNaRota(p, r, seq, em, out);
  derrubar(p, seq, em, out, h);
  if (O.tarefas > 0 && O.feitas >= O.tarefas) vitoria(p, seq, em, out);
  if (out.length === antes) out.push({ tipo: 'heroi_trabalha', em, causa: seq, heroi: h.id, rota: ROTAS[r], modo: 'tarefa' });
  return null;
}

const torresQueCaem = (p) => {
  const O = p.objetivo;
  if (p.fim === 'vitoria' || O.progresso >= 1) return 11;
  if (O.marcos > 0) return Math.min(11, Math.round((11 * O.cumpridos) / O.marcos));
  return Math.min(11, Math.floor(12 * O.progresso + 1e-9));
};
const rotaDaTorre = (t) => (t.rota >= 0 ? ROTAS[t.rota] : 'nucleo');

/**
 * A tarefa bate na torre deles mais de fora ainda de pé NA ROTA DA TAREFA (rota sem torre: as do Núcleo).
 * Quem assiste vê a causa: o herói da rota de baixo conclui, a torre da rota de baixo racha. Com plano de T
 * tarefas, cada uma tira 0,9 × 11 ÷ T da vida (as 11 torres repartem o objetivo); sem plano, 25%; nunca abaixo de
 * 10%: só o marco derruba.
 */
function danoNaRota(p, r, seq, em, out) {
  const P = VERSOES[p.versao];
  const de = p.torres.filter((t) => !t.caida);
  const naRota = de.filter((t) => t.rota === r).sort((a, b) => a.tier - b.tier);
  const t = naRota[0] || de.filter((x) => x.rota < 0)[0];
  if (!t) return;
  const T = p.objetivo.tarefas;
  const dano = T > 0 ? Math.min(0.9, (0.9 * 11) / T) : P.DANO_SEM_PLANO;
  t.vida = r4(Math.max(P.VIDA_MIN, t.vida - dano));
  out.push({ tipo: 'torre_dano', em, causa: seq, torre: t.id, rota: rotaDaTorre(t), lado: 'eles', vida: t.vida });
}

/**
 * O marco derruba torres, de fora para dentro: sempre do anel mais de fora que ainda tem torre de pé. No mesmo
 * anel cai a mais danificada (onde o trabalho bateu); empate: meio, cima, baixo; no Núcleo, a de antes a b.
 */
function proximaACair(p) {
  const de = p.torres.filter((t) => !t.caida);
  if (!de.length) return null;
  const tier = Math.min(...de.map((t) => t.tier));
  const ordem = (t) => (t.rota >= 0 ? ORDEM_EMPATE.indexOf(t.rota) : t.id.endsWith('a') ? 0 : 1);
  return de.filter((t) => t.tier === tier).sort((a, b) => a.vida - b.vida || ordem(a) - ordem(b))[0];
}

function derrubar(p, seq, em, out, h) {
  const alvoN = torresQueCaem(p);
  // as que já caíram mais as que esperam a vez
  const conta = () => p.torres.filter((t) => t.caida).length + p.quedas.filter((q) => !q.nucleo).length;
  while (conta() < Math.min(alvoN, p.torres.length)) agendar(p, { causa: seq, heroi: h ? h.id : null }, em, out);
}

/**
 * O que cai no mesmo marco cai uma coisa por vez, com `INTERVALO_QUEDA` entre uma e outra (o Núcleo por último).
 * A primeira cai na hora; as outras esperam a vez. Qual torre cai só se decide na hora da queda (a regra de
 * `proximaACair`): uma tarefa que racha uma torre no intervalo muda qual cai, como quem assiste espera.
 */
function agendar(p, q, em, out) {
  const P = VERSOES[p.versao];
  const quando = P.INTERVALO_QUEDA > 0 && p.ultimaQueda != null ? Math.max(em, p.ultimaQueda + P.INTERVALO_QUEDA) : em;
  p.ultimaQueda = quando;
  if (quando <= p.agora && !p.quedas.length) { cair(p, q, quando, out); return; }
  p.quedas.push({ ...q, em: quando });
}

function cair(p, q, em, out) {
  if (q.nucleo) {
    p.nucleo.eles.caido = true;
    out.push({ tipo: 'nucleo_cai', em, causa: q.causa, lado: 'eles', fim: 'vitoria' });
    p.fim = 'vitoria';
    out.push({ tipo: 'partida_fim', em, causa: q.causa, resultado: 'vitoria' });
    return;
  }
  const t = proximaACair(p);
  if (!t) return;
  t.caida = true; t.vida = 0; p.placar.torres++;
  out.push({ tipo: 'torre_cai', em, causa: q.causa, torre: t.id, rota: rotaDaTorre(t), lado: 'eles' });
  const h = q.heroi ? p.herois[q.heroi] : null;
  if (h) darItem(p, h, 'pedra-da-torre', q.causa, em, out);
}

function vitoria(p, seq, em, out) {
  if (p.fim || p.vitoriaPendente) return;
  p.vitoriaPendente = true;
  p.objetivo.progresso = 1;
  derrubar(p, seq, em, out, null);
  agendar(p, { nucleo: true, causa: seq }, em, out);
}

function objetivo(p, ev, seq, em, out, quem) {
  const O = p.objetivo;
  const id = curto(ev.id);
  if (p.vitoriaPendente) return 'vitória a caminho: as torres já caem';
  if (id && id !== O.id) {
    if (ev.fim) return 'fim de outro objetivo';
    if (!p.fila.includes(id)) p.fila.push(id);
    return 'objetivo novo na fila';
  }
  if (ev.fim === 'tregua') {
    p.fim = 'tregua';
    out.push({ tipo: 'partida_fim', em, causa: seq, resultado: 'tregua' });
    return null;
  }
  const antes = out.length;
  if (ev.marcos != null) O.marcos = limita(Math.floor(num(ev.marcos, O.marcos)), 0, 99);
  if (ev.cumpridos != null) O.cumpridos = limita(Math.floor(num(ev.cumpridos, O.cumpridos)), O.cumpridos, O.marcos || 99);
  if (ev.progresso != null) O.progresso = limita(num(ev.progresso, O.progresso), O.progresso, 1);
  const h = quem && p.herois[quem] ? p.herois[quem] : null;
  const fila = p.quedas.length;
  if (ev.fim === 'vitoria' || O.progresso >= 1) vitoria(p, seq, em, out);
  else derrubar(p, seq, em, out, h);
  if (out.length > antes) return null;
  return p.quedas.length > fila ? 'a queda entra na contagem do marco' : 'objetivo sem mudança';
}

// ---- Guardião, mana, pausa ----
function guardiao(p, motivo, ev, seq, em, out) {
  const id = curto(ev.id) || motivo;
  if (ev.fase === 'abre') {
    if (p.guardiao.some((g) => g && g.id === id) || p.filaGuardiao.some((g) => g.id === id)) return 'Guardião já aberto';
    const pref = motivo === 'incidente' ? [0, 1] : [1, 0];
    const cova = pref.find((i) => !p.guardiao[i]);
    const g = { id, motivo, desde: em, herois: [], causa: seq };
    if (cova == null) { if (p.filaGuardiao.length < 8) p.filaGuardiao.push(g); return 'as duas covas ocupadas: espera a vez'; }
    p.guardiao[cova] = g;
    out.push({ tipo: 'guardiao_surge', em, causa: seq, cova: cova === 0 ? 'nos' : 'eles', motivo });
    return null;
  }
  if (ev.fase === 'fecha') {
    const fi = p.filaGuardiao.findIndex((g) => g.id === id);
    if (fi >= 0) { p.filaGuardiao.splice(fi, 1); return 'fechou antes de surgir'; }
    let i = p.guardiao.findIndex((g) => g && g.id === id);
    if (i < 0) i = p.guardiao.findIndex((g) => g && g.motivo === motivo);
    if (i < 0) return 'nenhum Guardião aberto';
    const g = p.guardiao[i];
    p.guardiao[i] = null;
    p.placar.guardioes++;
    out.push({ tipo: 'guardiao_vencido', em, causa: seq, cova: i === 0 ? 'nos' : 'eles', motivo: g.motivo, herois: g.herois.length });
    for (const q of g.herois) { const h = p.herois[q]; if (h) { h.guardiao = false; darItem(p, h, 'lanterna-do-rio', seq, em, out); } }
    const prox = p.filaGuardiao.shift();
    if (prox) { p.guardiao[i] = { ...prox, desde: em }; out.push({ tipo: 'guardiao_surge', em, causa: prox.causa, cova: i === 0 ? 'nos' : 'eles', motivo: prox.motivo }); }
    return null;
  }
  return 'fase desconhecida';
}

function juntarAoGuardiao(p, h) {
  if (h.guardiao) return;
  const g = p.guardiao.find(Boolean);
  if (g && !g.herois.includes(h.id)) { g.herois.push(h.id); h.guardiao = true; }
}

function mana(p, ev, seq, em, out) {
  const P = VERSOES[p.versao];
  const f = limita(num(ev.fracao, NaN), 0, 1);
  if (!Number.isFinite(f)) return 'mana sem fração';
  const antes = p.mana;
  const mudou = antes == null || (p.publica ? faixaDaMana(antes) !== faixaDaMana(f) : Math.abs(f - antes) >= P.MANA_PASSO || (f === 0) !== (antes === 0));
  if (mudou) { p.mana = f; out.push(p.publica ? { tipo: 'mana', em, causa: seq, faixa: faixaDaMana(f) } : { tipo: 'mana', em, causa: seq, fracao: r4(f), faixa: faixaDaMana(f) }); }
  if (f === 0 && !p.pausa) pausa(p, true, seq, em, out);
  else if (f > 0 && p.pausa) pausa(p, false, seq, em, out);
  return mudou ? null : 'mana sem mudar a faixa';
}

function pausa(p, abre, seq, em, out) {
  if (abre === p.pausa) return 'pausa sem mudança';
  p.pausa = abre;
  out.push({ tipo: 'pausa', em, causa: seq, fase: abre ? 'abre' : 'fecha' });
  if (abre) for (const q of p.ordemHerois) { const h = p.herois[q]; if (h.estado === 'trabalha' || h.estado === 'reuniao') { h.estado = 'descansa'; h.modo = null; } }
  return null;
}

function darItem(p, h, item, seq, em, out) {
  if (!ITENS[item] || h.itens.includes(item)) return;
  h.itens.push(item);
  out.push({ tipo: 'item', em, causa: seq, heroi: h.id, item });
}

// ---------------- tempo: movimento e prazos ----------------
function alvoDaOnda(p, o) {
  const P = VERSOES[p.versao];
  if (!o.cruzou) return P.ESPERA_RIO;
  const t = p.torres.filter((x) => x.rota === o.rota && !x.caida).sort((a, b) => a.tier - b.tier)[0];
  return (t ? P.TORRES_ELES[t.tier] : P.NUCLEO_ELES) - P.FOLGA;
}
const frenteAdv = (p, r) => p.falhas.filter((f) => f.rota === r).reduce((m, f) => Math.min(m, f.pos), Infinity);
const frenteNossa = (p, r) => p.ondas.filter((o) => o.rota === r).reduce((m, o) => Math.max(m, o.pos), -Infinity);

function algoSeMove(p) {
  const P = VERSOES[p.versao];
  for (const o of p.ondas) {
    const lim = Math.min(alvoDaOnda(p, o), frenteAdv(p, o.rota) - P.FOLGA);
    if (o.pos < lim - 1e-9) return true;
    if (o.pos >= alvoDaOnda(p, o) - 1e-9 && o.cruzou) return true; // chegou ao cerco: entra no passo seguinte
  }
  for (const f of p.falhas) {
    const lim = Math.max(P.PARADA_ADV, frenteNossa(p, f.rota) + P.FOLGA);
    if (f.pos > lim + 1e-9) return true;
  }
  return false;
}

function mover(p, dt, out) {
  const P = VERSOES[p.versao];
  const passo = P.VEL * dt;
  for (let r = 0; r < 3; r++) {
    const ondas = p.ondas.filter((o) => o.rota === r);
    const falhas = p.falhas.filter((f) => f.rota === r);
    // as tropas adversárias descem até a nossa frente ou até a nossa torre de fora
    const nossa = ondas.reduce((m, o) => Math.max(m, o.pos), -Infinity);
    for (const f of falhas) {
      const lim = Math.max(P.PARADA_ADV, nossa + P.FOLGA);
      if (f.pos > lim) f.pos = Math.max(lim, f.pos - passo);
      f.estado = f.pos <= P.PARADA_ADV + 1e-9 ? 'pressiona' : f.pos <= nossa + P.FOLGA + 1e-9 ? 'choque' : 'marcha';
    }
    const adv = falhas.reduce((m, f) => Math.min(m, f.pos), Infinity);
    let chegou = null; // as ondas que chegam ao cerco neste passo (um lance só, na versão 2)
    for (const o of ondas) {
      const alvo = alvoDaOnda(p, o);
      const lim = Math.min(alvo, adv - P.FOLGA);
      if (o.pos < lim) o.pos = Math.min(lim, o.pos + passo);
      if (!o.cruzou && o.pos >= P.ESPERA_RIO - 1e-9) o.estado = 'espera';
      else if (adv < Infinity && o.pos >= adv - P.FOLGA - 1e-6) o.estado = 'choque';
      else o.estado = 'marcha';
      if (o.cruzou && o.pos >= alvo - 1e-9) {
        // chegou à torre: a onda se junta ao cerco da rota (vira contagem: a memória não cresce)
        // acima do teto, a onda engrossa o cerco em vez de somar mais uma onda
        const c = p.cerco[r];
        // o cerco recebe no compasso (a cada 30 s, como o quartel solta): quem chega espera ao pé da torre
        if (P.COMPASSO_CERCO) {
          if (o.entraEm == null) o.entraEm = Math.ceil(p.agora / P.COMPASSO_CERCO) * P.COMPASSO_CERCO;
          if (p.agora < o.entraEm) { o.estado = 'chega'; continue; }
        }
        const engrossa = c.ondas >= P.TETO_CERCO;
        c.chegadas++; c.commits += o.commits; c.refs = c.refs.concat(o.refs).slice(-50);
        if (engrossa) c.tropas = Math.min(P.TETO_CERCO * 12, c.tropas + o.n); else { c.ondas++; c.tropas += o.n; }
        p.ondas.splice(p.ondas.indexOf(o), 1);
        if (P.ONDA_CHEGA) {
          if (chegou) { chegou.ondas++; chegou.n += o.n; chegou.commits += o.commits; chegou.cerco = c.ondas; chegou.tropas = c.tropas; if (engrossa) chegou.engrossa = true; }
          else { chegou = { tipo: 'onda_chega', em: p.agora, causa: o.causa, onda: o.id, rota: ROTAS[r], tropa: o.tropa, ondas: 1, n: o.n, commits: o.commits, cerco: c.ondas, tropas: c.tropas, ...(engrossa ? { engrossa: true } : {}) }; out.push(chegou); }
        }
      }
    }
    // o estado das tropas adversárias depois do passo: pressionam a torre, seguram a nossa onda ou marcham
    const nossaDepois = p.ondas.filter((o) => o.rota === r).reduce((m, o) => Math.max(m, o.pos), -Infinity);
    for (const f of falhas) f.estado = f.pos <= P.PARADA_ADV + 1e-9 ? 'pressiona' : f.pos <= nossaDepois + P.FOLGA + 1e-6 ? 'choque' : 'marcha';
    // ondas paradas do mesmo herói no mesmo ponto se juntam (a espera do rio, o choque)
    const paradas = p.ondas.filter((o) => o.rota === r && o.estado !== 'marcha');
    for (let i = 0; i < paradas.length; i++) for (let j = i + 1; j < paradas.length; j++) {
      const a = paradas[i], b = paradas[j];
      if (!a || !b || a.heroi !== b.heroi || a.cruzou !== b.cruzou || Math.abs(a.pos - b.pos) > 0.005 || !p.ondas.includes(a) || !p.ondas.includes(b)) continue;
      a.commits += b.commits; a.n = Math.min(12, Math.max(a.n, b.n) + 1); a.refs = a.refs.concat(b.refs).slice(-P.MAX_REFS);
      if (rankTam(b.tamanho) > rankTam(a.tamanho)) a.tamanho = b.tamanho;
      p.ondas.splice(p.ondas.indexOf(b), 1); paradas[j] = null;
    }
  }
}

function proximoPrazo(p) {
  const P = VERSOES[p.versao];
  let m = Infinity;
  for (const f of Object.values(p.formando)) m = Math.min(m, f.saiEm);
  for (const q of p.ordemHerois) {
    const h = p.herois[q];
    if (h.seq.aberta && h.seq.ultimo != null) m = Math.min(m, h.seq.ultimo + P.JANELA_SEQ + 1);
    if (h.rajada.aberta && h.rajada.ultimo != null) m = Math.min(m, h.rajada.ultimo + P.JANELA_RAJADA + 1);
    if (h.estado !== 'fora' && h.ultimo != null) {
      if (h.estado !== 'descansa') m = Math.min(m, h.ultimo + P.OCIO + 1);
      m = Math.min(m, h.ultimo + P.SAIDA + 1);
    }
  }
  for (const f of p.falhas) for (const x of P.PRESSAO) if (f.abertaEm + x > p.agora) { m = Math.min(m, f.abertaEm + x); break; }
  if (p.quedas.length) m = Math.min(m, p.quedas[0].em);
  for (const o of p.ondas) if (o.entraEm != null && o.entraEm > p.agora) m = Math.min(m, o.entraEm);
  m = Math.min(m, proximaVirada(p, p.agora));
  return m;
}

function prazos(p, out) {
  const P = VERSOES[p.versao];
  const t = p.agora;
  while (p.quedas.length && p.quedas[0].em <= t) {
    const q = p.quedas.shift();
    cair(p, q, q.em, out);
    if (p.fim) return;
  }
  for (const k of Object.keys(p.formando).sort()) {
    const f = p.formando[k];
    if (f.saiEm <= t) {
      delete p.formando[k];
      const tropa = Object.keys(f.tipos).sort((a, b) => f.tipos[b] - f.tipos[a] || TIPOS.indexOf(a) - TIPOS.indexOf(b))[0] || f.tropa;
      soltarOnda(p, { ...f, tropa }, f.saiEm, out);
    }
  }
  for (const q of p.ordemHerois) {
    const h = p.herois[q];
    if (h.seq.aberta && t > h.seq.ultimo + P.JANELA_SEQ) { h.seq.aberta = false; out.push({ tipo: 'sequencia', em: t, causa: h.seq.causa, heroi: h.id, de: 'commits', n: h.seq.n, fase: 'fecha' }); h.seq.n = 0; }
    if (h.rajada.aberta && t > h.rajada.ultimo + P.JANELA_RAJADA) { h.rajada.aberta = false; out.push({ tipo: 'sequencia', em: t, causa: h.rajada.causa, heroi: h.id, de: 'pedidos', n: h.rajada.n, fase: 'fecha' }); h.rajada.n = 0; }
    if (h.estado !== 'fora' && h.ultimo != null) {
      if (t > h.ultimo + P.SAIDA) sair(p, h, h.causaUltimo, t, out);
      else if (h.estado !== 'descansa' && t > h.ultimo + P.OCIO) {
        const onde = h.estado === 'reuniao' ? 'praca' : P.DESCANSO;
        h.estado = 'descansa'; h.modo = null;
        out.push({ tipo: 'heroi_descansa', em: t, causa: h.causaUltimo, heroi: h.id, rota: ROTAS[h.rota], onde });
      }
    }
  }
  if (p.falhas.length) recalcularPressao(p, t, null, out);
  mudaDia(p, out);
}

// ---------------- relógio da empresa ----------------
const horaLocal = (p, t) => (((t + p.fuso * 60_000) % DIA_MS) + DIA_MS) % DIA_MS;
function eDia(p, t) { const P = VERSOES[p.versao]; const h = horaLocal(p, t) / 3600_000; return h >= P.DIA_DE && h < P.DIA_ATE; }
function proximaVirada(p, t) {
  const P = VERSOES[p.versao];
  const h = horaLocal(p, t), base = t - h;
  const viradas = [P.DIA_DE, P.DIA_ATE, P.DIA_DE + 24].map((x) => base + x * 3600_000).filter((x) => x > t);
  return Math.min(...viradas);
}
function mudaDia(p, out) {
  const d = eDia(p, p.agora);
  if (p.dia === d) return;
  p.dia = d;
  out.push({ tipo: d ? 'dia' : 'noite', em: p.agora, causa: 'relogio' });
}

/** Confere se um tipo de lance é do vocabulário (para o teste e para quem escuta). */
export const lanceConhecido = (t) => LANCES.includes(t);
