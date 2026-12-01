// A tela mínima (provisória: a equipe da interface refaz): um disco por herói na barra do topo (cor da classe e
// nível), o registro dos últimos seis lances em palavras (as frases de partida/texto.js, com o título da classe no
// lugar do código do herói) e, no minimapa, as ondas, os heróis e o Guardião. As torres de pé e caídas o motor já
// desenha no placar e no minimapa.
import { COVAS } from '../planta.js';
import { classeDe, TROPA, COR_ADV } from './comum.js';

// o que não entra no registro: o que se repete o tempo todo e não muda o jogo
const FORA = new Set(['heroi_trabalha', 'trabalho_longo', 'habilidade', 'mana', 'dia', 'noite', 'aplauso', 'marca']);

export async function instalar(arena, pecas) {
  const topo = document.querySelector('.topo');
  const discos = document.createElement('div'); discos.className = 'discos'; topo?.after(discos);
  const reg = document.createElement('ol'); reg.className = 'registro'; reg.setAttribute('aria-live', 'polite'); document.body.appendChild(reg);
  const linhas = [];

  const nomeDe = (id) => {
    const H = pecas.herois?.herois.get(id);
    const r = arena.retrato()?.herois.find((h) => h.id === id);
    const C = classeDe(H?.classe || r?.classe);
    return `<b style="color:${C.cor}">${C.titulo}</b>`;
  };
  function escrever(l) {
    if (FORA.has(l.tipo)) return;
    let txt = arena.frase(l) || '';
    txt = txt.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    if (l.heroi) txt = txt.split(l.heroi).join(nomeDe(l.heroi)).replace(/ \[<b[^\]]*<\/b>\]$/, '');
    const forte = ['torre_cai', 'nucleo_cai', 'guardiao_surge', 'guardiao_vencido', 'suprema', 'partida_fim', 'mensageiro'].includes(l.tipo);
    const d = arena.retrato()?.relogio; const hora = d ? `${String(d.hora).padStart(2, '0')}:${String(d.minuto).padStart(2, '0')}` : '';
    linhas.push({ html: `<time>${hora}</time>${txt}`, forte });
    while (linhas.length > 6) linhas.shift();
    reg.innerHTML = linhas.map((x) => `<li${x.forte ? ' class="forte"' : ''}>${x.html}</li>`).join('');
  }
  const desliga = [];
  desliga.push(arena.aoLance(escrever));
  desliga.push(arena.aoReinicio(() => { linhas.length = 0; reg.innerHTML = ''; }));
  for (const l of arena.recentes().slice(-20)) escrever(l);

  let acum = 1;
  desliga.push(arena.aoQuadro((dt) => {
    acum += dt; if (acum < 0.3) return; acum = 0;
    const hs = arena.retrato()?.herois.filter((h) => h.estado !== 'fora') || [];
    const html = hs.map((h) => { const C = classeDe(h.classe); return `<span class="disco${h.estado === 'descansa' ? ' dorme' : ''}" style="--cor:${C.cor}" title="${C.titulo}, nível ${h.nivel}"><b>${h.nivel}</b><small>${C.titulo}</small></span>`; }).join('');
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
      ctx.beginPath(); ctx.arc(px(H.x), pz(H.z), 4.6 * u, 0, 6.3); ctx.fillStyle = classeDe(H.classe).cor; ctx.fill(); ctx.lineWidth = 1.5 * u; ctx.strokeStyle = '#fff'; ctx.stroke();
    }
    void COVAS;
  });
  return { descartar() { for (const d of desliga) d(); tira?.(); discos.remove(); reg.remove(); } };
}
