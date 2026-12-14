// Mundos e vitrine (Ajustes, só administradores) e a estação ao vivo de cada pessoa (Minha mesa).
// Contrato: docs/estacao/CONTRATO.md (seções 2 e 3).
import { $, $$, esc, api, toast, ic } from './common.js';
import { MUNDOS } from './worlds/index.js';
import { ARQUETIPOS, TIPOS, arquetipoDe } from './arquetipos.js';

const SLUG_RE = /^[a-z0-9-]{3,40}$/;
const NOME_TIPO = { feat: 'funcionalidade', fix: 'conserto', refactor: 'refatoração', perf: 'desempenho', test: 'testes', docs: 'documentação', chore: 'infraestrutura' };
const sugerirSlug = (nome) => String(nome || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const copiar = (texto, aviso) => { navigator.clipboard?.writeText(texto).then(() => toast(aviso), () => toast('Não consegui copiar: selecione e copie à mão', 'err')); };

// ---------------- A Arena: o botão no palco do escritório e, na versão interna, a tela do time ----------------
// Na versão interna, a portaria responde em /interna/arena, por empresa: a tela do time (escritório ou Arena), se os
// membros veem a campanha e a mana. No projeto base essa rota não existe: o botão leva à página da Arena e a seção
// dos Ajustes não aparece. Erros da portaria vêm em `erro`.
let arena = null; // null: ainda não perguntado; false: sem portaria; objeto: o estado da empresa
let arenaEm = 0;
let perguntando = null;

async function pedirArena(metodo = 'GET', corpo) {
  const r = await fetch('/interna/arena', {
    method: metodo, credentials: 'same-origin', cache: 'no-store',
    headers: corpo ? { 'Content-Type': 'application/json' } : {}, body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const d = await r.json().catch(() => null);
  if (!r.ok || !d || (d.tela !== 'arena' && d.tela !== 'escritorio')) throw Object.assign(new Error(d?.erro || 'A Arena não respondeu'), { status: r.status });
  return d;
}
// A portaria marca as páginas que entrega com o cookie iaorg_portaria=1. Sem ele (o projeto base), nem pergunta: um 404
// a cada carga sujaria o console.
const naInterna = () => /(?:^|;\s*)iaorg_portaria=1(?:;|$)/.test(document.cookie);
function perguntarArena() {
  if (!naInterna()) { arena = false; arenaEm = Date.now(); return Promise.resolve(); }
  perguntando ||= pedirArena().then((d) => { arena = d; }, () => { arena = false; })
    .finally(() => { arenaEm = Date.now(); perguntando = null; marcarEntrada(); });
  return perguntando;
}
function marcarEntrada(botao = document.getElementById('arenaBtn')) {
  if (!botao || !arena) return;
  botao.href = '/arena';
  botao.title = arena.verCampanha ? 'Arena: a campanha da empresa' : 'Arena: a partida de demonstração';
}

/** O botão da Arena no palco do escritório: na versão interna, a moldura /arena (a Arena na tela inteira, com a volta ao escritório). */
export function ligarEntradaArena() { perguntarArena(); }

function htmlArena() {
  if (!arena) return '';
  const m = arena.mana;
  const hora = (em) => new Date(em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const mana = m && Number.isFinite(m.fracao)
    ? `Mana do time: <b class="num">${Math.round(m.fracao * 100)}%</b> do orçamento de Claude da semana, lida às ${esc(hora(m.em))}. Da máquina sai só essa fração.`
    : 'Mana do time: sem leitura ainda. Da máquina sai só a fração do orçamento, nada mais.';
  return `
    <section class="mu-sec" aria-labelledby="muArenaT">
      <h3 id="muArenaT">${ic('swords', 'sm')}Arena</h3>
      <p class="hint">O trabalho da empresa como uma partida. ${arena.campanha ? 'A campanha da empresa está carregada nesta instância.' : 'Nenhuma campanha carregada para esta empresa: a Arena mostra a partida de demonstração.'}</p>
      <fieldset class="mu-nomes"><legend>Tela do time</legend>
        <label class="check"><input type="radio" name="muTela" value="escritorio" ${arena.tela !== 'arena' ? 'checked' : ''}> Escritório: quem entra vê o escritório, como sempre</label>
        <label class="check"><input type="radio" name="muTela" value="arena" ${arena.tela === 'arena' ? 'checked' : ''}> Arena: quem vê a campanha entra direto na Arena; o escritório fica na faixa do alto, a um clique</label>
      </fieldset>
      ${arena.tela === 'arena' && !arena.campanha ? '<p class="hint">Sem campanha carregada, a entrada continua no escritório.</p>' : ''}
      <label class="check"><input type="checkbox" id="muMembros" ${arena.membros ? 'checked' : ''}> Membros também veem a campanha. Desmarcado, só o dono e os administradores; quem é de fora da empresa nunca vê.</label>
      <p class="hint">${mana}</p>
      <div class="row"><a class="btn small" href="/arena">${ic('swords', 'sm')}Abrir a Arena</a></div>
    </section>`;
}

function ligarArena(S, root, ajudantes) {
  const salvar = async (corpo, aviso) => {
    try { arena = await pedirArena('PUT', corpo); arenaEm = Date.now(); toast(aviso); marcarEntrada(); } catch (e) { toast(e.message, 'err'); }
    if (root.isConnected) renderMundosAjustes(S, ajudantes);
  };
  $$('input[name="muTela"]', root).forEach((r) => r.onchange = () => {
    if (r.checked) salvar({ tela: r.value }, r.value === 'arena' ? 'A Arena é a tela do time' : 'O escritório é a tela do time');
  });
  const mem = $('#muMembros', root);
  if (mem) mem.onchange = () => salvar({ membros: mem.checked }, mem.checked ? 'Membros veem a campanha' : 'Só o dono e os administradores veem a campanha');
}

// ---------------- Ajustes: mundo do escritório e vitrine pública ----------------
let vit = null; // configuração da vitrine como veio do servidor, mais o rascunho do formulário

/**
 * Seções dos Ajustes (a Arena, só na versão interna). ajudantes = { root, refresh }. Devolve o HTML e, se `root` vier,
 * desenha nele e liga os eventos.
 */
export function renderMundosAjustes(S, ajudantes = {}) {
  const html = htmlAjustes(S);
  const root = ajudantes.root;
  if (!root) return html;
  root.innerHTML = html;
  ligarAjustes(S, root, ajudantes);
  ligarArena(S, root, ajudantes);
  if (!vit) {
    api('GET', '/api/vitrine').then((d) => { vit = d; if (root.isConnected) renderMundosAjustes(S, ajudantes); })
      .catch((e) => { const box = $('#muVit', root); if (box) box.innerHTML = `<p class="error">${esc(e.message)}</p>`; });
  }
  if (arena === null || Date.now() - arenaEm > 15_000) perguntarArena().then(() => { if (root.isConnected) renderMundosAjustes(S, ajudantes); });
  return html;
}

function htmlAjustes(S) {
  const set = S.company?.settings || {};
  const atual = MUNDOS.some((m) => m.id === set.mundo) ? set.mundo : 'escritorio';
  const mundos = MUNDOS.map((m) => `
    <div class="mu-card ${m.id === atual ? 'on' : ''}">
      <button type="button" class="mu-pick" data-mundo="${esc(m.id)}" aria-pressed="${m.id === atual}">
        <b>${esc(m.nome)}</b><span class="hint">${esc(m.resumo)}</span>
        ${m.id === atual ? '<span class="mu-uso">No escritório</span>' : ''}
      </button>
      <a class="mu-ver" href="/mundo.html?mundo=${encodeURIComponent(m.id)}" target="_blank" rel="noopener">${ic('eye', 'sm')}Ver antes</a>
    </div>`).join('');
  return `${htmlArena()}
    <section class="mu-sec" aria-labelledby="muMundoT">
      <h3 id="muMundoT">${ic('map', 'sm')}Mundo do escritório</h3>
      <p class="hint">O cenário 3D onde a equipe trabalha. Muda para todo mundo da empresa na hora; tarefas, pessoas e agentes continuam iguais.</p>
      <div class="mu-grid">${mundos}</div>
      <label class="check"><input type="checkbox" id="muEstacoes" ${set.estacoes === false ? '' : 'checked'}> Permitir estações ao vivo: quem trabalha com o Claude Code pode ligar a própria estação e o personagem acompanha o trabalho. Cada pessoa liga, pausa ou desliga a sua.</label>
    </section>
    <section class="mu-sec" aria-labelledby="muVitT">
      <h3 id="muVitT">${ic('globe', 'sm')}Vitrine pública</h3>
      <p class="hint">Uma página sem login que mostra a empresa trabalhando no mundo 3D. Aparecem o nome da empresa, o progresso do objetivo (com o objetivo público, se você escrever um) e, de cada pessoa e agente de IA, a classe (ou o primeiro nome, se a empresa escolher: de cada pessoa, só se ela também aceitar na Minha mesa), o status, o tipo de cada evento e os gestos, com a energia, a escala, a intenção e a rajada dos pedidos, o paralelo e o tipo e o tamanho dos commits. Nunca aparecem o nível de cada um, o total de aplausos, tarefas, mensagens, arquivos, repositórios, assuntos de commit, clientes ou qualquer outro texto escrito pela equipe.</p>
      <div id="muVit">${vit ? htmlVitrine(S) : '<p class="hint">Carregando…</p>'}</div>
    </section>`;
}

function htmlVitrine(S) {
  const d = vit.rascunho || vit;
  const slug = d.slug || sugerirSlug(S.company?.name);
  const url = `${location.origin}/v/${slug}`;
  const salvo = vit.ligada && vit.slug;
  return `
    <form class="mu-form" id="muVitForm" autocomplete="off">
      <label class="check"><input type="checkbox" name="ligada" ${d.ligada ? 'checked' : ''}> Vitrine ligada: qualquer pessoa com o endereço pode ver</label>
      <label class="field"><span>Endereço</span>
        <span class="mu-slug"><span class="mu-pre">${esc(location.origin)}/v/</span><input name="slug" value="${esc(slug)}" maxlength="40" pattern="[a-z0-9-]{3,40}" spellcheck="false" aria-describedby="muSlugH"></span>
        <span class="hint" id="muSlugH">De 3 a 40 letras minúsculas, números ou hífen. Precisa ser único.</span></label>
      <label class="field"><span>Mundo da vitrine</span>
        <select name="mundo"><option value="">O mesmo do escritório</option>${MUNDOS.map((m) => `<option value="${esc(m.id)}" ${d.mundo === m.id ? 'selected' : ''}>${esc(m.nome)}</option>`).join('')}</select></label>
      <fieldset class="mu-nomes"><legend>Como os nomes aparecem</legend>
        <label class="check"><input type="radio" name="nomes" value="classe" ${d.nomes !== 'primeiro' ? 'checked' : ''}> Só a classe (Baluarte, Arquimago…). Recomendado: ninguém é identificado.</label>
        <label class="check"><input type="radio" name="nomes" value="primeiro" ${d.nomes === 'primeiro' ? 'checked' : ''}> O primeiro nome de cada agente e de cada pessoa que aceitar na própria Minha mesa (quem não aceitar aparece com a classe)</label>
      </fieldset>
      <label class="field"><span>Objetivo público (opcional)</span><input name="objetivoPublico" value="${esc(d.objetivoPublico || '')}" maxlength="120" placeholder="Ex.: Lançar o novo aplicativo">
        <span class="hint">Só este texto aparece na placa da vitrine. O objetivo interno nunca sai; a vitrine mostra apenas quanto dele já foi executado.</span></label>
      <p class="hint">Quem não quiser aparecer desliga na própria Minha mesa.</p>
      <div class="row"><button class="btn small primary" type="submit">${ic('check', 'sm')}Salvar vitrine</button>
        ${salvo ? `<a class="btn small" href="/v/${esc(vit.slug)}" target="_blank" rel="noopener">${ic('external-link', 'sm')}Abrir</a>` : ''}</div>
    </form>
    ${salvo ? `<label class="field mu-link"><span>Link para compartilhar</span><span class="row"><input readonly class="mono" id="muVitUrl" value="${esc(`${location.origin}/v/${vit.slug}`)}"><button type="button" class="btn small" id="muCopiar">${ic('copy', 'sm')}Copiar</button></span></label>`
      : `<p class="hint">Depois de ligar e salvar, o link fica aqui para copiar: <span class="mono">${esc(url)}</span></p>`}`;
}

function ligarAjustes(S, root, ajudantes) {
  const set = (S.company.settings ||= {});
  const salvarMundo = async (body, aviso) => {
    try {
      const r = await api('PUT', '/api/mundo', body);
      set.mundo = r.mundo; set.estacoes = r.estacoes;
      toast(aviso(r));
      renderMundosAjustes(S, ajudantes);
      ajudantes.refresh?.();
    } catch (e) { toast(e.message, 'err'); renderMundosAjustes(S, ajudantes); }
  };
  $$('[data-mundo]', root).forEach((b) => b.onclick = () => {
    const id = b.dataset.mundo;
    if (id === (set.mundo || 'escritorio')) return;
    salvarMundo({ mundo: id }, (r) => `Mundo do escritório: ${MUNDOS.find((m) => m.id === r.mundo)?.nome || r.mundo}`);
  });
  const est = $('#muEstacoes', root);
  if (est) est.onchange = () => salvarMundo({ estacoes: est.checked }, (r) => (r.estacoes ? 'Estações ao vivo permitidas na empresa' : 'Estações ao vivo desligadas na empresa'));

  const form = $('#muVitForm', root);
  if (!form) return;
  const ler = () => ({
    ligada: form.ligada.checked, slug: form.slug.value.trim().toLowerCase(), mundo: form.mundo.value,
    nomes: form.querySelector('input[name="nomes"]:checked')?.value || 'classe', objetivoPublico: form.objetivoPublico.value.trim(),
  });
  form.oninput = () => { vit.rascunho = ler(); };
  form.onsubmit = async (e) => {
    e.preventDefault();
    const body = ler();
    if (!SLUG_RE.test(body.slug)) { toast('Endereço inválido: use de 3 a 40 letras minúsculas, números ou hífen', 'err'); form.slug.focus(); return; }
    try {
      vit = await api('PUT', '/api/vitrine', body);
      toast(vit.ligada ? 'Vitrine ligada' : 'Vitrine salva (desligada)');
      renderMundosAjustes(S, ajudantes);
    } catch (err) { toast(err.message, 'err'); }
  };
  const cp = $('#muCopiar', root);
  if (cp) cp.onclick = () => copiar($('#muVitUrl', root).value, 'Link da vitrine copiado');
}

// ---------------- Minha mesa: a minha estação ao vivo ----------------
let est = null; // { dados, em } | { indisponivel: true, em }
let buscando = null;

/**
 * Seção "Minha estação" da Minha mesa. ajudantes = { root, irAjustes }. Devolve o HTML e, se `root` vier, desenha e liga.
 */
export function renderMinhaEstacao(S, ajudantes = {}) {
  const html = htmlEstacao();
  const root = ajudantes.root;
  if (!root) return html;
  root.innerHTML = html;
  ligarEstacao(S, root, ajudantes);
  if (!est || Date.now() - est.em > 15_000) {
    buscando ||= api('GET', '/api/estacao')
      .then((d) => { est = { dados: d, em: Date.now() }; })
      .catch((e) => { est = e.status === 404 ? { indisponivel: true, em: Date.now() } : { erro: e.message, em: Date.now() }; })
      .finally(() => { buscando = null; if (root.isConnected) { root.innerHTML = htmlEstacao(); ligarEstacao(S, root, ajudantes); } });
  }
  return html;
}

function passos(ligada) {
  return `<ol class="mu-passos">
    <li><b>Crie um token pessoal</b> em Ajustes, na parte "Acesso por IA (MCP)". <button type="button" class="btn small" data-ir-ajustes>${ic('key-round', 'sm')}Ir para Ajustes</button></li>
    <li><b>Instale o plugin do IAORG</b> no Claude Code com o comando que aparece junto do token.</li>
    <li><b>No Claude Code, digite</b> <code>/iaorg:estacao ligar</code>. Para desligar: <code>/iaorg:estacao desligar</code>.</li>
  </ol>
  <p class="hint">${ligada ? 'Está ligada nesta conta.' : 'A estação começa desligada.'} Sai da sua máquina: que a estação está ligada, se você está ativo ou parado e o gesto que você pedir. No nível atividade (o padrão), também o tipo de atividade (lendo, escrevendo, testando e se o teste passou, commit com tipo, tamanho e número de arquivos e de linhas), a assinatura de cada pedido (energia, escala, intenção e rajada, calculadas na sua máquina), quantos subagentes começaram no último minuto e, uma vez por dia em cada repositório, quantos commits seus de cada tipo houve em 90 dias. No nível detalhe, também o foco do pedido (até três temas de uma lista fixa) e o nome do repositório. Nunca saem o texto dos seus pedidos, o assunto e a mensagem dos commits, o conteúdo e o nome dos arquivos, a saída dos comandos nem variáveis de ambiente.</p>`;
}

function divisao(contagem = {}) {
  const total = TIPOS.reduce((n, t) => n + Math.max(0, +contagem[t] || 0), 0);
  if (!total) return '<p class="hint">Ainda sem commits contados. A classe aparece depois dos primeiros commits com a estação ligada.</p>';
  const fatias = TIPOS.filter((t) => +contagem[t] > 0).map((t) => ({ t, n: +contagem[t], p: (+contagem[t] / total) * 100 }));
  return `<div class="mu-barra" role="img" aria-label="${esc(fatias.map((f) => `${NOME_TIPO[f.t]} ${Math.round(f.p)}%`).join(', '))}">${fatias.map((f) => `<i style="width:${f.p.toFixed(2)}%;background:${ARQUETIPOS[f.t].cor}" title="${esc(`${f.t}: ${f.n}`)}"></i>`).join('')}</div>
    <ul class="mu-legenda">${fatias.map((f) => `<li><i style="background:${ARQUETIPOS[f.t].cor}"></i>${esc(f.t)} <span class="hint">${esc(NOME_TIPO[f.t])}</span> <b class="num">${f.n}</b></li>`).join('')}</ul>`;
}

function htmlEstacao() {
  if (!est) return '<p class="hint">Carregando…</p>';
  if (est.indisponivel) return '<p class="hint">Estação ao vivo ainda não disponível neste servidor.</p>';
  if (est.erro) return `<p class="error">${esc(est.erro)}</p>`;
  const d = est.dados || {};
  if (d.permitida === false) return '<p class="hint">As estações ao vivo estão desligadas nesta empresa. Um administrador liga em Ajustes, em "Mundo do escritório".</p>';
  const arq = d.arquetipo?.titulo ? d.arquetipo : arquetipoDe(d.contagem || {});
  const estado = d.pausada ? ['Pausada', 'pausa'] : d.on ? ['Ligada', 'on'] : ['Desligada', 'off'];
  return `
    <div class="mu-est">
      <div class="mu-est-top">
        <span class="mu-estado ${estado[1]}">${estado[0]}</span>
        <div class="mu-classe"><i style="background:${esc(arq.cor || '#8f8d86')}"></i><b>${esc(arq.titulo || 'Aprendiz')}</b></div>
      </div>
      ${arq.significado ? `<p class="hint">${esc(arq.significado)}</p>` : ''}
      ${divisao(d.contagem)}
      <label class="check"><input type="checkbox" id="muPausar" ${d.pausada ? 'checked' : ''}> Pausar a estação: o IAORG recusa e descarta a sua atividade até você desmarcar. Os eventos ainda saem da sua máquina; para não sair nada, use /iaorg:estacao desligar</label>
      <label class="check"><input type="checkbox" id="muNaVitrine" ${d.vitrine === false ? '' : 'checked'}> Aparecer na vitrine pública da empresa (a sua classe, o status, o tipo de cada evento e os gestos, com a energia, a escala, a intenção e a rajada dos pedidos, o paralelo e o tipo e o tamanho dos commits; o seu nível nunca aparece)</label>
      <label class="check"><input type="checkbox" id="muPrimeiroNome" ${d.primeiroNome === true ? 'checked' : ''} ${d.vitrine === false ? 'disabled' : ''}> Aparecer na vitrine com o meu primeiro nome, se a empresa escolher mostrar nomes. A energia e a rajada dos meus pedidos ficam ligadas a ele. Desmarcado, aparece a minha classe</label>
      ${d.on && !d.pausada ? `<details class="mu-como"><summary>Como ligar em outra máquina</summary>${passos(true)}</details>` : `<h4 class="mu-sub">Para ligar</h4>${passos(false)}`}
    </div>`;
}

function ligarEstacao(S, root, ajudantes) {
  $$('[data-ir-ajustes]', root).forEach((b) => b.onclick = () => ajudantes.irAjustes?.());
  const mudar = async (campo, valor, aviso) => {
    try {
      const d = await api('PUT', '/api/estacao', { [campo]: valor });
      est = { dados: d && typeof d === 'object' && 'permitida' in d ? d : { ...est.dados, [campo]: valor }, em: Date.now() };
      toast(aviso);
    } catch (e) { toast(e.status === 404 ? 'Estação ao vivo ainda não disponível neste servidor' : e.message, 'err'); }
    root.innerHTML = htmlEstacao(); ligarEstacao(S, root, ajudantes);
  };
  const p = $('#muPausar', root);
  if (p) p.onchange = () => mudar('pausada', p.checked, p.checked ? 'Estação pausada' : 'Estação retomada');
  const v = $('#muNaVitrine', root);
  if (v) v.onchange = () => mudar('vitrine', v.checked, v.checked ? 'Você aparece na vitrine pública' : 'Você não aparece mais na vitrine pública');
  const pn = $('#muPrimeiroNome', root);
  if (pn) pn.onchange = () => mudar('primeiroNome', pn.checked, pn.checked ? 'Na vitrine, o seu primeiro nome aparece se a empresa mostrar nomes' : 'Na vitrine, você aparece com a sua classe');
}
