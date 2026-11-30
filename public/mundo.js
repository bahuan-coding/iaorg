// Visualizador dos mundos: roda sem login e nunca mostra nada além do que recebe. Três fontes de eventos:
//   /mundo.html                  time simulado (demonstração)
//   /mundo.html?repo=dono/nome   reprise dos commits públicos de um repositório do GitHub
//   /mundo.html?v=slug           vitrine pública de uma empresa (server/vitrine.js): só classe, status e tipo de evento
// Parâmetros de apoio: mundo=<id>, n=<pessoas>, zoom=<n>, alvo=<x,z>, cena=<calmo|commit|eventos>, foto=1.
import { Office } from './office.js';
import { MUNDOS } from './worlds/index.js';
import { ARQUETIPOS, TIPOS, arquetipoDe, arquetipoPublico, classificarCommit } from './arquetipos.js';

const Q = new URLSearchParams(location.search);
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
const rnd = (n) => Math.random() * n;
const CORES = ['#1f6b4a', '#2e5e8c', '#8a3b5c', '#b8401c', '#6b5b1f', '#5b4b8a', '#2d7f7a', '#9c5a1a', '#4f6b2a', '#3b3c39'];
const COR_COMMIT = Object.fromEntries(TIPOS.map((t) => [t, ARQUETIPOS[t].cor]));

if (Q.get('foto')) document.body.classList.add('foto');
const office = new Office($('#cena'));
office.setInputEnabled(false);
if (Q.get('zoom')) { office.camera.zoom = Math.max(0.5, Math.min(4, +Q.get('zoom') || 1)); office.camera.updateProjectionMatrix(); }
if (Q.get('alvo')) {
  const [x, z] = Q.get('alvo').split(',').map(Number);
  if (Number.isFinite(x) && Number.isFinite(z)) { office.camera.position.x += x; office.camera.position.z += z; office.controls.target.set(x, 0, z); }
}

// ---------------- estado ----------------
let agentes = [];
const porId = new Map();
const estado = { pronto: false, modo: 'demo', eventos: 0 };
window.__mundo = estado; // usado por scripts/foto-mundo.mjs para saber quando fotografar
estado.office = office;

function definirTime(lista) {
  agentes = lista;
  porId.clear();
  for (const a of agentes) porId.set(a.id, a);
  office.syncAgents(agentes, null);
}

// ---------------- o que aparece escrito (nunca texto livre vindo de fora) ----------------
const ROTULO = {
  sessao_inicio: 'ligou a estação', sessao_fim: 'desligou a estação', pedido: 'recebeu um pedido', pensando: 'pensando',
  lendo: 'lendo o código', buscando: 'procurando no código', editando: 'escrevendo código', terminal: 'rodando comandos',
  web: 'pesquisando', agente: 'chamou um ajudante', push: 'enviou o código', pr: 'abriu um PR', ocioso: 'em pausa',
  tarefa_concluida: 'concluiu uma tarefa', tarefa_bloqueada: 'travou numa tarefa', reuniao: 'entrou em reunião',
};
const rotulo = (ev) => (ev.tipo === 'teste' ? (ev.ok === false ? 'testes falharam' : 'testes passaram')
  : ev.tipo === 'commit' ? `commit ${TIPOS.includes(ev.commit?.tipo) ? ev.commit.tipo : ''}`.trim() : ROTULO[ev.tipo] || '');
const NO_DIARIO = new Set(['sessao_inicio', 'sessao_fim', 'teste', 'commit', 'push', 'pr', 'tarefa_concluida', 'tarefa_bloqueada']);

function diario(a, ev) {
  if (!NO_DIARIO.has(ev.tipo)) return;
  const li = document.createElement('li');
  const cor = ev.tipo === 'commit' ? COR_COMMIT[ev.commit?.tipo] || '#f2c200' : ev.tipo === 'teste' ? (ev.ok === false ? '#ff5d4d' : '#4fbf8a') : a?.arquetipo?.cor || '#f2c200';
  const classe = a?.arquetipo?.titulo ? ` (${a.arquetipo.titulo})` : '';
  li.innerHTML = `<i style="background:${esc(cor)}"></i><span><b>${esc(a?.name || 'Alguém')}</b>${esc(classe)} · ${esc(rotulo(ev))}</span><time>${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</time>`;
  const ol = $('#mDiario');
  ol.append(li);
  while (ol.children.length > 6) ol.firstChild.remove();
}

/** Ponto único de entrada de eventos, igual para demonstração, reprise e vitrine. */
function aplicar(id, ev) {
  const a = porId.get(id);
  if (!a || !ev?.tipo) return;
  estado.eventos++;
  (estado.vistos ||= {})[ev.tipo] = (estado.vistos[ev.tipo] || 0) + 1; // a câmera (scripts/foto-mundo.mjs --ate=commit) espera por isto
  // Só os eventos da estação mexem na estação: tarefa concluída ou bloqueada não "liga" ninguém.
  if (a.kind === 'human' && !['tarefa_concluida', 'tarefa_bloqueada', 'reuniao'].includes(ev.tipo)) {
    if (ev.tipo === 'sessao_fim') office.setStation(id, null);
    else office.setStation(id, { on: true, kind: ev.tipo, label: rotulo(ev) });
  }
  office.evento(id, ev);
  diario(a, ev);
}
estado.aplicar = aplicar;

// ---------------- legenda e escolha do mundo ----------------
function legenda() {
  $('#mLegenda').innerHTML = `<h2>Classes: o que cada pessoa mais faz</h2>${TIPOS.map((t) => { const q = ARQUETIPOS[t]; return `<div title="${esc(q.significado)}"><i style="background:${q.cor}"></i><span><b>${esc(q.titulo)}</b> <small>${esc(t)}</small></span></div>`; }).join('')}`;
}
async function trocarMundo(id) {
  const ficou = await office.setWorld(id);
  const m = MUNDOS.find((x) => x.id === ficou) || { nome: ficou, resumo: '' };
  $('#mNome').textContent = m.nome; $('#mResumo').textContent = m.resumo;
  $('#mMundo').value = MUNDOS.some((x) => x.id === ficou) ? ficou : 'escritorio';
  document.title = `${m.nome} — IAORG`;
  if (ficou !== id && id !== 'escritorio') aviso('Este mundo ainda está em construção: mostrando o escritório.');
  return ficou;
}
let avisoT;
function aviso(texto) { $('#mModo').textContent = texto; clearTimeout(avisoT); if (estado.modoTexto !== texto) avisoT = setTimeout(() => { $('#mModo').textContent = estado.modoTexto || ''; }, 6000); }
function modo(texto) { estado.modoTexto = texto; $('#mModo').textContent = texto; }

$('#mMundo').innerHTML = MUNDOS.map((m) => `<option value="${esc(m.id)}">${esc(m.nome)}</option>`).join('');
$('#mMundo').onchange = async (e) => {
  const id = await trocarMundo(e.target.value);
  const u = new URL(location.href); u.searchParams.set('mundo', id); history.replaceState(null, '', u);
};

// ---------------- 1) demonstração: um time simulado ----------------
const NOMES = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fábio', 'Gabi', 'Hugo', 'Íris', 'João', 'Karen', 'Léo', 'Marta', 'Nuno', 'Olga', 'Paulo'];
const PAPEIS_IA = ['CEO', 'CTO', 'Produto', 'Marketing', 'Atendimento', 'DevOps'];

function timeSimulado(n) {
  const humanos = Math.ceil(n * 0.6);
  return Array.from({ length: n }, (_, i) => {
    if (i < humanos) {
      const tipo = TIPOS[i % TIPOS.length];
      const arquetipo = arquetipoPublico(arquetipoDe({ [tipo]: 20 + i * 23, feat: 4, fix: 3 }));
      return { id: `p${i}`, name: NOMES[i % NOMES.length], role: '', color: CORES[i % CORES.length], kind: 'human', online: true, look: null, arquetipo, tipoForte: tipo };
    }
    return { id: `a${i}`, name: NOMES[i % NOMES.length], role: PAPEIS_IA[(i - humanos) % PAPEIS_IA.length], color: CORES[i % CORES.length], kind: 'agent', look: null, runtime: { status: 'idle' } };
  });
}
const commitSimulado = (a) => {
  const tipo = Math.random() < 0.65 ? a.tipoForte : TIPOS[Math.floor(rnd(TIPOS.length))];
  const mais = Math.floor(rnd(rnd(1) < 0.2 ? 600 : 90)) + 2, menos = Math.floor(rnd(mais));
  return { tipo, tamanho: mais + menos <= 30 ? 'p' : mais + menos <= 300 ? 'm' : 'g', arquivos: 1 + Math.floor(rnd(6)), mais, menos };
};
let progresso = 0.18;
const avancar = (quanto) => { progresso = progresso + quanto > 1 ? 0.12 : progresso + quanto; office.setObjetivo({ titulo: estado.objetivoTitulo ?? 'Lançar a versão 2', progresso }); };

async function turnoPessoa(a, i) {
  await espera(900 + i * 700);
  aplicar(a.id, { tipo: 'sessao_inicio' });
  for (;;) {
    await espera(1500 + rnd(2500)); aplicar(a.id, { tipo: 'pedido' });
    await espera(2200 + rnd(2000)); aplicar(a.id, { tipo: 'pensando' });
    for (let k = 0; k < 2; k++) { await espera(1600 + rnd(1800)); aplicar(a.id, { tipo: k ? 'buscando' : 'lendo' }); }
    for (let k = 0; k < 2 + Math.floor(rnd(2)); k++) { await espera(1800 + rnd(2000)); aplicar(a.id, { tipo: 'editando' }); }
    await espera(1500 + rnd(1500)); aplicar(a.id, { tipo: 'terminal' });
    await espera(2200 + rnd(1500));
    const ok = Math.random() > 0.22; aplicar(a.id, { tipo: 'teste', ok });
    if (!ok) { await espera(2500 + rnd(2000)); aplicar(a.id, { tipo: 'editando' }); await espera(2500); aplicar(a.id, { tipo: 'teste', ok: true }); }
    await espera(1400 + rnd(1200)); aplicar(a.id, { tipo: 'commit', commit: commitSimulado(a) }); avancar(0.03);
    if (Math.random() < 0.45) { await espera(2600); aplicar(a.id, { tipo: 'push' }); if (Math.random() < 0.5) { await espera(1800); aplicar(a.id, { tipo: 'pr' }); } }
    await espera(3500 + rnd(5000)); aplicar(a.id, { tipo: 'ocioso' });
    await espera(4000 + rnd(9000));
  }
}
async function turnoAgente(a, i) {
  await espera(2500 + i * 1100);
  for (;;) {
    office.setAgentState(a.id, { status: 'thinking' });
    await espera(3000 + rnd(3000));
    office.setAgentState(a.id, { status: 'working' });
    for (let p = 0; p <= 4; p++) { office.setWork(a.id, { active: true, label: 'Trabalhando', progress: p / 4 }); await espera(2600 + rnd(2200)); }
    office.setWork(a.id, null);
    aplicar(a.id, { tipo: 'tarefa_concluida' }); avancar(0.05);
    office.setAgentState(a.id, { status: Math.random() < 0.3 ? 'presenting' : 'idle' });
    await espera(6000 + rnd(3000));
    office.setAgentState(a.id, { status: 'idle' });
    await espera(15000 + rnd(25000));
  }
}
// Cenas fixas para fotografar um mundo (scripts/foto-mundo.mjs): sem sorteio, sempre iguais.
async function cenaFixa(qual) {
  const gente = agentes.filter((a) => a.kind === 'human');
  for (const a of gente) aplicar(a.id, { tipo: 'sessao_inicio' });
  if (qual === 'calmo') return;
  await espera(2600);
  for (;;) {
    if (qual === 'commit') {
      gente.forEach((a, i) => setTimeout(() => aplicar(a.id, { tipo: 'commit', commit: { tipo: TIPOS[i % TIPOS.length], tamanho: ['p', 'm', 'g'][i % 3], arquivos: 3, mais: 120, menos: 30 } }), i * 260));
      avancar(0.2);
      await espera(5200);
    } else {
      const fila = ['pedido', 'pensando', 'lendo', 'buscando', 'editando', 'terminal', 'web', 'agente', 'teste', 'teste_falhou', 'commit', 'push', 'pr'];
      for (const t of fila) {
        gente.forEach((a, i) => aplicar(a.id, t === 'teste_falhou' ? { tipo: 'teste', ok: false } : t === 'teste' ? { tipo: 'teste', ok: true } : t === 'commit' ? { tipo: 'commit', commit: { tipo: TIPOS[i % TIPOS.length], tamanho: 'm', arquivos: 3, mais: 120, menos: 30 } } : { tipo: t }));
        await espera(1700);
      }
      for (const a of agentes.filter((x) => x.kind !== 'human')) aplicar(a.id, { tipo: 'tarefa_concluida' });
      await espera(2500);
    }
  }
}
function demonstracao() {
  const n = Math.max(2, Math.min(16, +Q.get('n') || 10));
  definirTime(timeSimulado(n));
  office.setObjetivo({ titulo: 'Lançar a versão 2', progresso });
  const cena = Q.get('cena');
  if (cena) { modo(''); cenaFixa(cena); return; }
  modo('Demonstração: time simulado');
  agentes.forEach((a, i) => (a.kind === 'human' ? turnoPessoa(a, i) : turnoAgente(a, i)));
}

// ---------------- 2) reprise de um repositório público do GitHub ----------------
async function reprise(repo) {
  if (!/^[\w.-]{1,60}\/[\w.-]{1,100}$/.test(repo)) { aviso('Repositório inválido: use dono/nome.'); return demonstracao(); }
  modo(`Carregando ${repo}…`);
  let commits = [];
  try {
    const r = await fetch(`https://api.github.com/repos/${repo}/commits?per_page=100`, { headers: { accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error(r.status === 403 ? 'limite de consultas do GitHub atingido; tente daqui a uma hora' : r.status === 404 ? 'repositório não encontrado ou privado' : `GitHub respondeu ${r.status}`);
    commits = (await r.json()).filter((c) => c?.commit?.message).reverse();
  } catch (e) { aviso(`Não deu para ler ${repo}: ${e.message}.`); return demonstracao(); }
  if (!commits.length) { aviso(`${repo} não tem commits públicos.`); return demonstracao(); }
  // uma pessoa por autor (os 12 que mais aparecem); a classe sai dos próprios commits
  const autores = new Map();
  for (const c of commits) {
    const chave = c.author?.login || c.commit.author?.name || 'anônimo';
    const tipo = classificarCommit(c.commit.message.split('\n')[0]);
    const a = autores.get(chave) || { chave, nome: (c.commit.author?.name || chave).split(' ')[0].slice(0, 18), contagem: {}, total: 0 };
    a.contagem[tipo] = (a.contagem[tipo] || 0) + 1; a.total++;
    autores.set(chave, a); c._chave = chave; c._tipo = tipo;
  }
  const top = [...autores.values()].sort((x, y) => y.total - x.total).slice(0, 12);
  const idDe = new Map(top.map((a, i) => [a.chave, `g${i}`]));
  definirTime(top.map((a, i) => ({ id: `g${i}`, name: a.nome, role: '', color: CORES[i % CORES.length], kind: 'human', online: true, look: null, arquetipo: arquetipoPublico(arquetipoDe(a.contagem)) })));
  const fila = commits.filter((c) => idDe.has(c._chave));
  modo(`Reprise de ${repo} · ${fila.length} commits`);
  estado.objetivoTitulo = repo;
  for (const a of agentes) aplicar(a.id, { tipo: 'sessao_inicio' });
  await espera(2500);
  for (;;) {
    progresso = 0;
    for (const c of fila) {
      const id = idDe.get(c._chave), linhas = c.commit.message.length; // sem as estatísticas (custariam uma consulta por commit), o tamanho sai do texto
      aplicar(id, { tipo: 'editando' });
      await espera(900);
      aplicar(id, { tipo: 'commit', commit: { tipo: c._tipo, tamanho: linhas < 60 ? 'p' : linhas < 400 ? 'm' : 'g', arquivos: 1, mais: 0, menos: 0 } });
      progresso = Math.min(1, progresso + 1 / fila.length); office.setObjetivo({ titulo: repo, progresso });
      await espera(1700);
    }
    await espera(6000);
  }
}

// ---------------- 3) vitrine pública de uma empresa ----------------
// O servidor já entrega tudo saneado (server/vitrine.js). Aqui nada é inventado nem enriquecido.
async function vitrine(slug) {
  if (!/^[a-z0-9-]{3,40}$/.test(slug)) { aviso('Endereço de vitrine inválido.'); return demonstracao(); }
  let dados;
  try {
    const r = await fetch(`/api/vitrine/${slug}`);
    if (!r.ok) throw new Error(r.status === 404 ? 'esta vitrine não existe ou está desligada' : `erro ${r.status}`);
    dados = await r.json();
  } catch (e) { aviso(`Vitrine indisponível: ${e.message}.`); return demonstracao(); }
  const receber = (d) => {
    definirTime((d.agentes || []).map((a, i) => ({ id: a.id, name: a.nome || '', role: '', color: a.cor || CORES[i % CORES.length], kind: a.humano ? 'human' : 'agent', online: !!a.online, look: a.look || null, arquetipo: a.arquetipo || null, estacao: a.estacao || null, runtime: { status: a.status || 'idle' } })));
    office.setObjetivo(d.objetivo || null);
    estado.objetivoTitulo = d.objetivo?.titulo || '';
  };
  receber(dados);
  modo(`${dados.empresa?.nome || 'Empresa'} · ao vivo`);
  if (!Q.get('mundo') && dados.mundo) await trocarMundo(dados.mundo);
  const es = new EventSource(`/api/vitrine/${slug}/eventos`);
  es.onmessage = async (m) => {
    let msg; try { msg = JSON.parse(m.data); } catch { return; }
    if (msg.tipo === 'agente') office.setAgentState(msg.id, { status: msg.status || 'idle' });
    else if (msg.tipo === 'estacao') aplicar(msg.id, msg.ev);
    else if (msg.tipo === 'evento') aplicar(msg.id, msg.ev);
    else if (msg.tipo === 'atualizar') { try { const r = await fetch(`/api/vitrine/${slug}`); if (r.ok) { const d = await r.json(); receber(d); if (!Q.get('mundo') && d.mundo && d.mundo !== office.worldId) trocarMundo(d.mundo); } } catch { /* tenta no próximo aviso */ } }
  };
}

// ---------------- início ----------------
legenda();
const inicial = Q.get('mundo') || 'escritorio';
estado.modo = Q.get('v') ? 'vitrine' : Q.get('repo') ? 'reprise' : 'demo';
await trocarMundo(inicial);
if (estado.modo === 'vitrine') await vitrine(Q.get('v'));
else if (estado.modo === 'reprise') reprise(Q.get('repo'));
else demonstracao();
// pronto para foto quando os personagens carregaram (ou depois de 8 s, o que vier primeiro)
const t0 = performance.now();
(function conferir() {
  const todos = [...office.avatars.values()].every((av) => av.model);
  if (todos || performance.now() - t0 > 8000) estado.pronto = true; else setTimeout(conferir, 150);
})();
