// A tela mínima (provisória: a equipe da interface refaz): um disco por herói na barra do topo (cor da classe e
// nível), o registro dos últimos seis lances em palavras (as frases de partida/texto.js, com o título da classe no
// lugar do código do herói) e, no minimapa, as ondas, os heróis e o Guardião. As torres de pé e caídas o motor já
// desenha no placar e no minimapa.
// Rodada 4: o nome primeiro. O disco e o registro dizem só o nome do herói (a classe vai para a ficha: ficha.js); o
// disco abre a ficha. Na partida com elenco real (arena.nossa) o registro escreve também as habilidades da pessoa
// (são os lances dela), a hora de cada linha é a hora real, e sob o selo da tela vão o objetivo por extenso e os
// marcos (cumpridos de quantos). Com a marca da empresa (marca.js), o ícone da família dela abre a linha.
import { COVAS } from '../planta.js';
import { classeDe, TROPA, COR_ADV } from './comum.js';
import { quemE, fraseSeca, horaReal, esc } from './nomes.js';
import { ehDirecao } from './direcao.js';

// o que não entra no registro: o que se repete o tempo todo e não muda o jogo
const FORA = new Set(['heroi_trabalha', 'trabalho_longo', 'habilidade', 'mana', 'dia', 'noite', 'aplauso', 'marca']);

export async function instalar(arena, pecas) {
  const topo = document.querySelector('.topo');
  const discos = document.createElement('div'); discos.className = 'discos'; topo?.after(discos);
  const reg = document.createElement('ol'); reg.className = 'registro'; reg.setAttribute('aria-live', 'polite'); document.body.appendChild(reg);
  const linhas = [];

  // o herói no registro: o nome de exibição e o título da classe (texto.js), na cor da classe; nunca o código
  const corDe = (id) => quemE(arena, id).cor;
  const NOME_ITEM = { 'estandarte-da-travessia': 'Estandarte da travessia', 'escudo-da-linha': 'Escudo da linha', 'selo-da-mescla': 'Selo da mescla', 'pedra-da-torre': 'Pedra da torre', 'lanterna-do-rio': 'Lanterna do rio', 'fogo-do-mensageiro': 'Fogo do mensageiro' };
  const pessoaReal = (id) => arena.nossa?.herois?.[id]?.tipo === 'pessoa';
  function escrever(l) {
    // as habilidades ficam fora (repetem-se o tempo todo), menos as da pessoa do elenco real: são os lances dela
    if (FORA.has(l.tipo) && !(l.tipo === 'habilidade' && pessoaReal(l.heroi))) return;
    let txt = fraseSeca(arena, l); if (txt == null) return;
    txt = esc(txt);
    if (l.item) txt = txt.split(l.item).join(NOME_ITEM[l.item] || l.item.replace(/-/g, ' '));
    if (l.heroi) {
      // só o nome, na cor do herói; o código nunca aparece
      const cor = corDe(l.heroi), nome = esc(quemE(arena, l.heroi).nome);
      if (nome && txt.includes(nome)) txt = txt.split(nome).join(`<b style="color:${cor}">${nome}</b>`);
      txt = txt.split(l.heroi).join(`<b style="color:${cor}">${nome || classeDe().titulo}</b>`);
    }
    const forte = ['torre_cai', 'nucleo_cai', 'guardiao_surge', 'guardiao_vencido', 'suprema', 'partida_fim', 'mensageiro'].includes(l.tipo);
    const d = arena.retrato()?.relogio;
    const hora = arena.nossa && l.em ? horaReal(arena, l.em).hora : d ? `${String(d.hora).padStart(2, '0')}:${String(d.minuto).padStart(2, '0')}` : '';
    const icone = pecas.marca?.picto?.(l.item ? `item:${l.item}` : l.tipo) || '';
    linhas.push({ html: `<time>${hora}</time>${icone}${txt}`, forte });
    while (linhas.length > 6) linhas.shift();
    reg.innerHTML = linhas.map((x) => `<li${x.forte ? ' class="forte"' : ''}>${x.html}</li>`).join('');
  }
  const desliga = [];
  desliga.push(arena.aoLance(escrever));
  desliga.push(arena.aoReinicio(() => { linhas.length = 0; reg.innerHTML = ''; }));
  for (const l of arena.recentes().slice(-20)) escrever(l);

  // o disco abre a ficha
  discos.addEventListener('pointerdown', (e) => e.stopPropagation());
  discos.addEventListener('click', (e) => { const b = e.target.closest('[data-heroi]'); if (b) pecas.ficha?.abrir(b.dataset.heroi); });

  // o objetivo e os marcos (a partida com elenco real): por extenso, com uma barra por marco (cheia: cumprido)
  const alvo = document.createElement('div'); alvo.className = 'objetivo'; alvo.hidden = true; document.body.appendChild(alvo);
  let alvoHtml = '';
  function objetivo() {
    const O = arena.nossa?.objetivo, r = arena.retrato()?.objetivo;
    if (!O || !r || !(r.marcos > 0)) { alvo.hidden = true; return; }
    const feitos = Math.min(r.marcos, r.cumpridos || 0);
    const barras = Array.from({ length: r.marcos }, (_, i) => `<i${i < feitos ? ' class="feito"' : ''}></i>`).join('');
    const dica = [...(O.feitos || []).slice(0, feitos).map((t) => `feito: ${t}`), ...(O.pendentes || []).map((t) => `falta: ${t}`)].join('\n');
    const html = `<small>Objetivo</small>${O.titulo ? `<b>${esc(O.titulo)}</b>` : ''}<span class="marcos" title="${esc(dica)}"><span class="barras" aria-hidden="true">${barras}</span><em>${feitos} de ${r.marcos} marcos</em></span>`;
    if (html !== alvoHtml) { alvoHtml = html; alvo.innerHTML = html; }
    alvo.hidden = false;
  }
  // o nome do time no topo, em texto, só quando não há a marca da empresa (com ela, vai o logotipo: marca.js)
  let nomeTime = null;
  { const t = arena.retrato()?.time?.nome || arena.nossa?.time?.nome; const lado = document.querySelector('.topo .lado.nos');
    if (t && lado && !pecas.marca?.ativa) { nomeTime = document.createElement('span'); nomeTime.className = 'time-nome'; nomeTime.textContent = String(t).slice(0, 40); lado.prepend(nomeTime); } }

  let acum = 1;
  desliga.push(arena.aoQuadro((dt) => {
    acum += dt; if (acum < 0.3) return; acum = 0;
    // (a direção fica sempre: ela não sai da arena, espera na base ao lado do líder)
    const hs = arena.retrato()?.herois.filter((h) => h.estado !== 'fora' || ehDirecao(arena.nossa?.herois?.[h.id])) || [];
    // o disco: o nível e o nome, só o nome (a dica diz o epíteto da pessoa; a classe fica na ficha)
    const html = hs.map((h) => { const q = quemE(arena, h.id); return `<button type="button" class="disco${h.estado !== 'trabalha' && h.estado !== 'reuniao' && !q.direcao ? ' dorme' : ''}${q.tipo === 'agente' ? ' ia' : ''}${q.direcao ? ' direcao' : ''}" data-heroi="${esc(h.id)}" style="--cor:${q.cor}" title="${esc(q.nome)}${q.epiteto ? `, ${esc(q.epiteto)}` : ''}, nível ${h.nivel}"><b>${h.nivel}</b><small>${esc(q.nome)}</small></button>`; }).join('');
    objetivo();
    if (discos.innerHTML !== html) discos.innerHTML = html;
  }));

  // minimapa: ondas (quadrado na cor do tipo), adversárias (roxo), heróis (disco da classe com borda) e o Guardião
  const tira = arena.mini?.aoDesenhar?.((ctx, px, pz, u) => {
    for (const b of pecas.tropas?.blocos() || []) {
      ctx.fillStyle = '#111'; ctx.fillRect(px(b.x) - 3 * u, pz(b.z) - 3 * u, 6 * u, 6 * u);
      ctx.fillStyle = b.lado === 'nos' ? (TROPA[b.tipo]?.cor || '#ffe9a0') : COR_ADV; ctx.fillRect(px(b.x) - 2.2 * u, pz(b.z) - 2.2 * u, 4.4 * u, 4.4 * u);
    }
    for (const G of pecas.guardiao?.vivos.values() || []) {
      ctx.beginPath(); ctx.arc(px(G.x), pz(G.z), 7 * u, 0, 6.3); ctx.fillStyle = '#ff7a2a'; ctx.fill(); ctx.lineWidth = 1.6 * u; ctx.strokeStyle = '#1a0c04'; ctx.stroke();
    }
    for (const H of pecas.herois?.herois.values() || []) {
      if (H.y == null) continue;
      ctx.beginPath(); ctx.arc(px(H.x), pz(H.z), 4.6 * u, 0, 6.3); ctx.fillStyle = quemE(arena, H.id).cor; ctx.fill(); ctx.lineWidth = 1.5 * u; ctx.strokeStyle = '#fff'; ctx.stroke();
    }
    void COVAS;
  });
  return { descartar() { for (const d of desliga) d(); tira?.(); discos.remove(); reg.remove(); alvo.remove(); nomeTime?.remove(); } };
}
