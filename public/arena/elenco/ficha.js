// A ficha do herói (rodada 4 do elenco): quem ele é e o que fez na partida. Abre ao clicar na placa, no disco do
// topo ou no próprio herói; e, sozinha e curta, quando a câmera acompanha um herói.
//
// O que ela mostra: o retrato, o nome grande, o epíteto, o papel, o nível, o perfil e o que ele fez até este
// instante da partida (contado nos lances), com os três últimos lances dele e a hora de cada um.
// Para a pessoa do elenco real, a classe do jogo não aparece: no lugar dela vai o epíteto. Para o agente de IA e
// para o herói da demonstração, a classe vai pequena. O retrato de pessoa é a foto do elenco real, e só ela: o
// arquivo fica na pasta local (public/arena/local/, fora do git e servida só nesta máquina); sem foto, a inicial.
// O agente de IA não tem rosto: o retrato é o capuz com a fenda de luz.
// Nada aqui traz nome, foto ou perfil de ninguém: tudo vem de arena.nossa (o elenco real) e da partida.
import * as THREE from 'three';
import { idsDoLance } from './herois.js';
import { quemE, horaReal, fraseSeca, esc } from './nomes.js';

const ROTA = { cima: 'rota de cima', meio: 'rota do meio', baixo: 'rota de baixo' };
// a direção não sai: sem ação, espera na base ao lado do líder
const ESTADO_DIRECAO = { descansa: 'na base, ao lado do líder', fora: 'na base, ao lado do líder', reuniao: 'na praça da base' };
const ESTADO = { trabalha: (q) => `na ${ROTA[q.rota] || 'arena'}`, descansa: () => 'descansando', reuniao: () => 'na praça da base', fora: () => 'fora da arena' };
const ROTULO = { oficio: 'Ofício', comunidade: 'Comunidade', jogos: 'Jogos' };
const num = (n) => Number(n).toLocaleString('pt-BR');
const plural = (n, um, muitos) => `<b>${num(n)}</b> ${n === 1 ? um : muitos}`;

// o retrato de quem não tem foto: o agente de IA (capuz e fenda de luz) e a inicial do nome
const capuz = (cor) => `<svg viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" fill="#0b0d13"/><path d="M48 10C28 10 16 28 16 50v36h64V50C80 28 68 10 48 10Z" fill="#232735"/><path d="M48 22c-13 0-21 11-21 26v20c5 6 13 9 21 9s16-3 21-9V48c0-15-8-26-21-26Z" fill="#05060a"/><rect x="31" y="44" width="34" height="6" rx="3" fill="${cor}"/><rect x="27" y="40" width="42" height="14" rx="7" fill="${cor}" opacity="0.22"/><path d="M48 66l6 8-6 8-6-8Z" fill="${cor}" opacity="0.85"/></svg>`;
// o retrato da direção: a figura de luz quente (manto claro, capuz, o miolo de luz no lugar do rosto)
const luzQuente = (cor) => `<svg viewBox="0 0 96 96" aria-hidden="true"><defs><radialGradient id="fq" cx="50%" cy="40%" r="55%"><stop offset="0" stop-color="#fff3d2"/><stop offset="0.35" stop-color="${cor}" stop-opacity="0.55"/><stop offset="1" stop-color="${cor}" stop-opacity="0"/></radialGradient></defs><rect width="96" height="96" fill="#120d08"/><path d="M48 18c-12 0-19 9-19 21v4c-6 4-10 12-12 22l-3 21h68l-3-21c-2-10-6-18-12-22v-4c0-12-7-21-19-21Z" fill="#f2dcb0"/><path d="M48 25c-8 0-13 7-13 15s5 14 13 14 13-6 13-14-5-15-13-15Z" fill="#2a1a0c"/><circle cx="48" cy="39" r="22" fill="url(#fq)"/><circle cx="48" cy="40" r="7" fill="#fff3d2"/><rect x="46.5" y="58" width="3" height="28" fill="${cor}"/></svg>`;
const inicial = (nome, cor) => `<svg viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" fill="#161a24"/><circle cx="48" cy="48" r="34" fill="${cor}"/><text x="48" y="62" text-anchor="middle" font-size="42" font-weight="700" font-family="Barlow Condensed, system-ui, sans-serif" fill="#12100c">${esc((nome || '?').trim()[0]?.toUpperCase() || '?')}</text></svg>`;

export async function instalar(arena, pecas) {
  const caixa = document.createElement('aside'); caixa.className = 'ficha'; caixa.setAttribute('aria-label', 'Ficha do herói'); caixa.hidden = true;
  document.body.appendChild(caixa);
  let aberta = null, curta = null, desenhada = '', acum = 1;

  /** O endereço da foto de uma pessoa do elenco real: só um arquivo de imagem da pasta local da partida. */
  function fotoDe(q) {
    const f = q.real?.foto, base = arena.nossa?.base;
    if (q.tipo !== 'pessoa' || typeof f !== 'string' || !/^[\w\-.]+\.(png|jpe?g|webp)$/i.test(f) || typeof base !== 'string' || !base.startsWith('/arena/local/')) return null;
    return base + f;
  }
  const retrato = (q) => { const f = fotoDe(q); return f ? `<img src="${esc(f)}" alt="Foto de ${esc(q.nome)}">` : q.direcao ? luzQuente(q.cor) : q.tipo === 'agente' ? capuz('#dff1ff') : inicial(q.nome, q.cor); };

  /** O que o herói fez até este instante da partida, contado nos lances dele. */
  function feitos(id) {
    const ate = arena.relogio.agora ?? Infinity, c = {}, meus = [];
    let tropas = 0, pico = 0, abatidas = 0;
    for (const l of arena.lances?.() || []) {
      if (l.em > ate || !idsDoLance(l).includes(id)) continue;
      c[l.tipo] = (c[l.tipo] || 0) + 1;
      if (l.tipo === 'onda_sai') tropas += l.n || 0;
      if (l.tipo === 'invocacao') pico = Math.max(pico, l.n || 0);
      if (l.tipo === 'adversarias_abatidas') abatidas += l.n || 0;
      if (['suprema', 'habilidade', 'onda_sai', 'onda_cruza', 'adversarias_abatidas', 'item', 'heroi_entra', 'nivel'].includes(l.tipo) || (l.tipo === 'invocacao' && l.n > 0)) meus.push(l);
    }
    const linhas = [];
    if (c.heroi_entra) linhas.push(plural(c.heroi_entra, 'entrada na arena', 'entradas na arena'));
    if (c.habilidade || c.suprema) linhas.push(plural((c.habilidade || 0) + (c.suprema || 0), 'habilidade lançada', 'habilidades lançadas'));
    if (c.suprema) linhas.push(plural(c.suprema, 'suprema', 'supremas'));
    if (c.onda_sai) linhas.push(`${plural(c.onda_sai, 'onda enviada', 'ondas enviadas')} (${num(tropas)} tropas)`);
    if (c.onda_cruza) linhas.push(plural(c.onda_cruza, 'travessia do rio', 'travessias do rio'));
    if (pico) linhas.push(`até ${plural(pico, 'equipe de agentes', 'equipes de agentes')} de uma vez`);
    if (abatidas) linhas.push(plural(abatidas, 'tropa adversária abatida', 'tropas adversárias abatidas'));
    if (c.item) linhas.push(plural(c.item, 'item', 'itens'));
    return { linhas, ultimos: meus.slice(-3).reverse() };
  }

  /** O perfil do elenco real, em linhas: texto simples, lista, ou lista de jogos com as horas. */
  function perfil(q) {
    const p = q.real?.perfil; if (!p || typeof p !== 'object') return '';
    const out = [];
    for (const [k, v] of Object.entries(p)) {
      const rot = ROTULO[k] || k.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
      if (typeof v === 'string' && v.trim()) out.push(`<dt>${esc(rot)}</dt><dd>${esc(v.trim().slice(0, 160))}</dd>`);
      else if (Array.isArray(v) && v.length) {
        const itens = v.slice(0, 6).map((x) => (typeof x === 'string' ? esc(x.slice(0, 80)) : x && typeof x === 'object' && typeof x.jogo === 'string' ? `${esc(x.jogo.slice(0, 40))}${Number.isFinite(+x.horas) ? ` <b>${num(+x.horas)} h</b>` : ''}` : '')).filter(Boolean);
        if (itens.length) out.push(`<dt>${esc(rot)}</dt><dd>${itens.join('<br>')}</dd>`);
      }
    }
    return out.length ? `<dl class="perfil">${out.join('')}</dl>` : '';
  }

  // (rodada 1 das ações) a ficha de uma pessoa do time que o dono apresentou (a convocadora, a estrategista): o retrato
  // (a foto só da pasta local; sem foto, a inicial), o nome, "do time" e o papel em substantivos. Sem fato com hora.
  let npcAberta = null;
  function desenharNpc(N) {
    const ret = N.foto ? `<img src="${esc(N.foto)}" alt="Foto de ${esc(N.nome)}">` : inicial(N.nome, N.cor);
    const html = `<div class="cabeca"><i class="retrato">${ret}</i><div class="quem"><b class="nome">${esc(N.nome)}</b><span class="papel-curto">${esc(N.linha)}</span>${N.papel ? `<span class="epiteto">${esc(N.papel)}</span>` : ''}</div><button type="button" class="fechar" aria-label="Fechar a ficha">×</button></div><p class="papel">${esc(N.semFato)}</p>`;
    const chave = `npc|${html}`; if (chave === desenhada) return; desenhada = chave;
    caixa.className = 'ficha pessoa'; caixa.style.setProperty('--cor', N.cor); caixa.innerHTML = html; caixa.hidden = false;
  }
  function desenhar() {
    if (npcAberta && aberta == null) { desenharNpc(npcAberta); return; }
    const id = aberta ?? curta; if (id == null) { if (!caixa.hidden) { caixa.hidden = true; desenhada = ''; } return; }
    const q = quemE(arena, id), inteira = aberta != null, F = feitos(id);
    const classe = q.pessoaReal ? '' : `<span class="classe">classe ${esc(q.classe.titulo)}</span>`;
    const estado = q.direcao && ESTADO_DIRECAO[q.estado] ? ESTADO_DIRECAO[q.estado] : (ESTADO[q.estado] || ESTADO.fora)(q);
    const ult = F.ultimos.map((l) => { const h = horaReal(arena, l.em); let t = fraseSeca(arena, l) || ''; if (t.startsWith(q.nome)) t = t.slice(q.nome.length).replace(/^[\s,:]+/, ''); if (q.epiteto && t.startsWith(q.epiteto)) t = t.slice(q.epiteto.length).replace(/^[\s,:]+/, ''); t = t.replace(new RegExp(` · ${q.nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), ''); return `<li><time>${h.hora}</time>${esc(t)}</li>`; }).join('');
    const html = `<div class="cabeca"><i class="retrato">${retrato(q)}</i><div class="quem"><b class="nome">${esc(q.nome)}</b>${q.papelCurto ? `<span class="papel-curto">${esc(q.papelCurto)}</span>` : ''}${q.epiteto ? `<span class="epiteto">${esc(q.epiteto)}</span>` : ''}<span class="linha"><em class="nv">nível ${q.nivel ?? '?'}</em>${classe}${q.tipo === 'agente' ? '<span class="tipo">agente de IA</span>' : ''}<span class="estado">${esc(estado)}</span></span></div>${inteira ? '<button type="button" class="fechar" aria-label="Fechar a ficha">×</button>' : ''}</div>`
      + (inteira && q.papel ? `<p class="papel">${esc(q.papel)}</p>` : '')
      + (inteira ? perfil(q) : '')
      + (F.linhas.length ? `<h4>Nesta partida, até agora</h4><ul class="feitos">${(inteira ? F.linhas : F.linhas.slice(0, 3)).map((x) => `<li>${x}</li>`).join('')}</ul>` : inteira ? '<h4>Nesta partida, até agora</h4><p class="papel">Ainda não entrou na arena.</p>' : '')
      + (inteira && ult ? `<ol class="ultimos">${ult}</ol>` : '')
      + (inteira ? `<button type="button" class="seguir"${q.estado === 'fora' && !q.direcao ? ' disabled' : ''}>${pecas.diretor?.fixo === id ? 'Acompanhando' : 'Acompanhar'}</button>` : '');
    const chave = `${id}|${inteira}|${html}`;
    if (chave === desenhada) return;
    desenhada = chave;
    caixa.className = `ficha${inteira ? '' : ' curta'}${q.tipo === 'agente' ? ' ia' : q.pessoaReal ? ' pessoa' : ''}${q.direcao ? ' direcao' : ''}`;
    caixa.style.setProperty('--cor', q.cor);
    caixa.innerHTML = html; caixa.hidden = false;
  }
  function abrir(id) { if (id == null || !arena.retrato?.()?.herois?.some((h) => h.id === id)) return false; aberta = id; npcAberta = null; desenhar(); return true; }
  function fechar() { if (pecas.diretor?.fixo === aberta) pecas.diretor.seguir?.(null); aberta = null; npcAberta = null; desenhar(); }
  function abrirNpc(N) { if (!N) return false; aberta = null; npcAberta = N; desenhada = ''; desenhar(); return true; }
  /** Abre a ficha pelo nome de exibição (as fotos de prova e quem digita no console). */
  const abrirPorNome = (nome) => { const n = String(nome).toLowerCase(); const h = arena.retrato?.()?.herois?.find((x) => (arena.nomeDe?.(x.id) || '').toLowerCase() === n); return h ? abrir(h.id) : false; };

  caixa.addEventListener('pointerdown', (e) => e.stopPropagation());
  caixa.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target.closest('.fechar')) fechar();
    else if (e.target.closest('.seguir') && aberta != null) { pecas.diretor?.seguir?.(pecas.diretor.fixo === aberta ? null : aberta); desenhada = ''; desenhar(); }
  });
  const tecla = (e) => { if (e.key === 'Escape' && aberta != null) fechar(); };
  addEventListener('keydown', tecla);

  // o clique no próprio herói: um toque curto, sem arrastar, perto do corpo dele na tela
  const canvas = arena.renderer?.domElement, v = new THREE.Vector3();
  let toque = null;
  const baixou = (e) => { toque = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const soltou = (e) => {
    if (!toque || performance.now() - toque.t > 400 || Math.hypot(e.clientX - toque.x, e.clientY - toque.y) > 6) { toque = null; return; }
    toque = null;
    let melhor = null, md = 1e9;
    for (const H of pecas.herois?.herois.values() || []) {
      if (H.y == null || !H.corpo?.root.visible) continue;
      v.set(H.x, H.y + 1.6, H.z).project(arena.camera.cam); if (v.z > 1) continue;
      const px = (v.x + 1) / 2 * innerWidth, py = (1 - v.y) / 2 * innerHeight;
      // o tamanho do herói na tela (a altura dele, 3,2, projetada): o alvo do clique é o corpo inteiro
      const topo = new THREE.Vector3(H.x, H.y + 3.2, H.z).project(arena.camera.cam), alt = Math.abs((1 - topo.y) / 2 * innerHeight - py) * 2;
      const d = Math.hypot(e.clientX - px, e.clientY - py);
      if (d < Math.max(22, alt * 0.75) && d < md) { md = d; melhor = H; }
    }
    if (melhor) abrir(melhor.id);
  };
  canvas?.addEventListener('pointerdown', baixou); canvas?.addEventListener('pointerup', soltou);

  const desliga = [];
  desliga.push(arena.aoQuadro((dt) => {
    acum += dt || 1 / 30; if (acum < 0.25) return; acum = 0;
    // a ficha curta: quem a câmera acompanha (sem ficha aberta); some quando a câmera vai a outro lance
    curta = aberta == null && !npcAberta ? (pecas.diretor?.seguindo ?? null) : null;
    desenhar();
  }));
  desliga.push(arena.aoReinicio(() => { aberta = null; curta = null; desenhar(); }));
  // ?ficha=<nome>: abre a ficha de quem tem esse nome (as fotos de prova)
  const pedida = new URLSearchParams(location.search).get('ficha');
  if (pedida) abrirPorNome(pedida);
  return {
    abrir, fechar, abrirPorNome, abrirNpc, feitos,
    get aberta() { return aberta; },
    descartar() { for (const d of desliga) d(); removeEventListener('keydown', tecla); canvas?.removeEventListener('pointerdown', baixou); canvas?.removeEventListener('pointerup', soltou); caixa.remove(); },
  };
}
