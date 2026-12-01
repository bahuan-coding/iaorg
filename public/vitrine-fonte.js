// Fonte da vitrine: o retrato público e os eventos de uma empresa, por dois transportes com o mesmo formato.
//  - direto: o próprio servidor do IAORG, com eventos em tempo real (Server-Sent Events);
//  - consulta: uma ponte pública (site estático com funções), que guarda o retrato e os últimos eventos.
//    A página consulta de tempos em tempos e reproduz os eventos no ritmo em que aconteceram.
// Quem decide é o retrato: { transporte: 'consulta', seq, intervalo } liga a consulta. Protocolo em docs/rpg/INTERFACES.md.

/**
 * Abre a vitrine de `slug`. Devolve { retrato, fechar() }.
 * aoRetrato(retrato) é chamado já com o primeiro retrato e a cada mudança; aoEvento(msg) a cada evento
 * ({ tipo: 'agente' | 'estacao' | 'evento' | 'nivel' | 'aplauso', ... }); aoEstado('ao-vivo' | 'sem-sinal').
 */
export async function abrirVitrine(slug, { base = '', aoRetrato = () => {}, aoEvento = () => {}, aoEstado = () => {} } = {}) {
  const raiz = `${String(base).replace(/\/+$/, '')}/api/vitrine/${encodeURIComponent(slug)}`;
  const buscar = async () => {
    const r = await fetch(raiz, { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status === 404 ? 'esta vitrine não existe ou está desligada' : `erro ${r.status}`);
    return r.json();
  };
  const fonte = { retrato: await buscar(), fechar: () => {} };
  aoRetrato(fonte.retrato);
  let fechada = false;
  const renovar = async () => { try { fonte.retrato = await buscar(); if (!fechada) aoRetrato(fonte.retrato); } catch { /* tenta na próxima */ } };
  const entregar = (msg) => { if (fechada || !msg?.tipo) return; if (msg.tipo === 'atualizar') renovar(); else { try { aoEvento(msg); } catch (e) { console.warn('[vitrine] evento', e); } } };

  if (fonte.retrato.transporte === 'consulta') {
    let seq = +fonte.retrato.seq || 0, retratoEm = fonte.retrato.retratoEm || 0, falhas = 0, relogio = null;
    const intervalo = Math.max(1000, Math.min(15000, +fonte.retrato.intervalo || 2500));
    const consultar = async () => {
      if (fechada) return;
      try {
        const r = await fetch(`${raiz}/eventos?desde=${seq}`, { cache: 'no-store' });
        if (!r.ok) throw new Error(`erro ${r.status}`);
        const d = await r.json();
        const novos = (d.eventos || []).filter((e) => e.seq > seq).sort((x, y) => x.seq - y.seq);
        if (novos.length) {
          // mesmo ritmo do original: a distância entre os eventos é a de quando aconteceram (no máximo um intervalo e meio)
          const t0 = novos[0].em || 0;
          for (const e of novos) setTimeout(() => entregar(e.msg), Math.max(0, Math.min(intervalo * 1.5, (e.em || t0) - t0)));
          seq = novos.at(-1).seq;
        }
        if (d.seq > seq && !novos.length) seq = d.seq; // a ponte recomeçou a numeração
        if (d.retratoEm && d.retratoEm !== retratoEm) { retratoEm = d.retratoEm; renovar(); }
        if (falhas) aoEstado('ao-vivo');
        falhas = 0;
      } catch { if (++falhas === 3) aoEstado('sem-sinal'); }
      relogio = setTimeout(consultar, document.hidden ? intervalo * 4 : intervalo);
    };
    relogio = setTimeout(consultar, intervalo);
    fonte.fechar = () => { fechada = true; clearTimeout(relogio); };
  } else {
    const es = new EventSource(`${raiz}/eventos`);
    es.onmessage = (m) => { let msg; try { msg = JSON.parse(m.data); } catch { return; } entregar(msg); };
    es.onerror = () => aoEstado('sem-sinal');
    es.onopen = () => aoEstado('ao-vivo');
    fonte.fechar = () => { fechada = true; es.close(); };
  }
  return fonte;
}
