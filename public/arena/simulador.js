// Simulador simples da partida, separado do desenho. Hoje inventa a vida do mapa para julgar o conjunto;
// depois será trocado pelos dados reais (commits viram ondas, testes que falham viram tropas adversárias,
// pessoas e agentes viram heróis). O desenho (unidades.js) só lê `estado` e os `eventos`; não sabe de onde vêm.
//
// Regras, em poucas linhas:
//  - cada quartel solta uma onda de tempos em tempos; o tamanho e o tipo vêm do "commit" sorteado;
//  - a onda marcha pela rota; ao encontrar a onda adversária, para e luta; quem zera a vida cai;
//  - a torre atira em quem chega perto; tropas sem inimigo à frente batem na torre;
//  - os heróis escolhem uma tarefa (rota, acampamento da selva, voltar à fonte) e andam pelo grafo de trilhas.
import { ROTAS, TRILHAS, ACAMPAMENTOS, TORRES, QUARTEIS, FONTE, NUCLEO, PONTES, PEDRAS, naCurva } from './planta.js';
import { semente } from './ruido.js';

export const TIPOS_COMMIT = { feat: '#ffd23f', fix: '#86e86a', refactor: '#ff9447', perf: '#5cd8ff', test: '#a9b6ff', docs: '#f3e3b5' };
export const HEROIS_DEMO = [
  { id: 'h1', nome: 'Ana', classe: 'Construtora', char: 'knight', cor: '#ffd27a' },
  { id: 'h2', nome: 'Bruno', classe: 'Arcanista', char: 'mage', cor: '#9fd0ff' },
  { id: 'h3', nome: 'Caio', classe: 'Batedor', char: 'ranger', cor: '#a8e07a' },
  { id: 'h4', nome: 'Duda', classe: 'Guardiã', char: 'barbarian', cor: '#ffb08a' },
  { id: 'h5', nome: 'Agente 7', classe: 'Invocador', char: 'rogue_hooded', cor: '#c9b3ff' },
];

const VEL_TROPA = 3.4, VEL_HEROI = 5.2, VIDA_TROPA = 100, ALCANCE_TORRE = 12, ALCANCE_LUTA = 2.4;

/** Grafo de caminhos: rotas e trilhas amostradas, ligadas onde se encontram. */
function grafo() {
  const nos = [], arestas = [];
  const add = (x, z) => { nos.push([x, z]); arestas.push([]); return nos.length - 1; };
  const liga = (a, b) => { const d = Math.hypot(nos[a][0] - nos[b][0], nos[a][1] - nos[b][1]); arestas[a].push([b, d]); arestas[b].push([a, d]); };
  const cadeia = (pts, passo) => { const ids = []; for (let i = 0; i < pts.length; i += passo) ids.push(add(...pts[i])); if ((pts.length - 1) % passo) ids.push(add(...pts[pts.length - 1])); for (let i = 1; i < ids.length; i++) liga(ids[i - 1], ids[i]); return ids; };
  const cadeias = [];
  for (const r of ROTAS) cadeias.push(cadeia(r.pts, 6));
  for (const t of TRILHAS) cadeias.push(cadeia(t.pts, 4));
  // pontas de trilha se ligam ao nó mais perto de outra cadeia (rota, outra trilha, o outro lado da ponte)
  const maisPerto = (id, fora) => { let m = -1, md = 1e9; for (let k = 0; k < nos.length; k++) { if (fora.has(k)) continue; const d = Math.hypot(nos[k][0] - nos[id][0], nos[k][1] - nos[id][1]); if (d < md) { md = d; m = k; } } return [m, md]; };
  for (const c of cadeias.slice(3)) for (const ponta of [c[0], c[c.length - 1]]) { const [m, d] = maisPerto(ponta, new Set(c)); if (m >= 0 && d < 16) liga(ponta, m); }
  const fonte = { nos: add(...FONTE.nos), eles: add(...FONTE.eles) };
  for (const l of ['nos', 'eles']) for (const c of cadeias.slice(0, 3)) liga(fonte[l], l === 'nos' ? c[0] : c[c.length - 1]);
  return { nos, arestas, fonte };
}

function caminho(G, de, para) {
  const n = G.nos.length, dist = new Float64Array(n).fill(Infinity), ant = new Int32Array(n).fill(-1), feito = new Uint8Array(n);
  dist[de] = 0;
  for (;;) {
    let u = -1, md = Infinity;
    for (let i = 0; i < n; i++) if (!feito[i] && dist[i] < md) { md = dist[i]; u = i; }
    if (u < 0 || u === para) break;
    feito[u] = 1;
    for (const [v, d] of G.arestas[u]) if (dist[u] + d < dist[v]) { dist[v] = dist[u] + d; ant[v] = u; }
  }
  const out = []; for (let u = para; u >= 0; u = ant[u]) out.unshift(G.nos[u]);
  return out;
}
const noMaisPerto = (G, x, z) => { let m = 0, md = 1e9; G.nos.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < md) { md = d; m = i; } }); return m; };

export function criarSimulador({ semente: sem = 3, intervaloOnda = 24 } = {}) {
  const r = semente(sem);
  const G = grafo();
  const estado = {
    tempo: 0,
    tropas: [],
    torres: TORRES.map((t) => ({ id: t.id, lado: t.lado, rota: t.rota, tier: t.tier, pos: t.pos, vida: 1, vidaMax: 1, golpe: 0, recarga: r() * 1.5, caida: false })),
    herois: HEROIS_DEMO.map((h, i) => ({ ...h, nivel: 6 + i * 2, x: FONTE.nos[0] + (i - 2) * 1.6, z: FONTE.nos[1] - 3 + (i % 2) * 2, rumo: 0, estado: 'parado', rota: [], tarefa: null, espera: 1 + i * 1.3, golpeT: 0, vida: 1 })),
    disparos: [], // { de:[x,y,z], ate: alvo, t, dur, lado }
  };
  const eventos = []; // consumidos pelo desenho e, no futuro, pelo narrador
  let seq = 0, proxOnda = 3;

  function soltarOnda() {
    for (const q of QUARTEIS) {
      const nos = q.lado === 'nos';
      const tipos = Object.keys(TIPOS_COMMIT);
      const tipo = nos ? tipos[Math.floor(r() * tipos.length)] : 'falha';
      // onda legível: de 4 a 8 tropas (o tamanho do commit), em fileiras de três, como um bloco que marcha
      const n = nos ? 4 + Math.floor(r() * 5) : 4 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++) {
        estado.tropas.push({ id: ++seq, lado: q.lado, rota: q.rota, s: q.s + (nos ? -1 : 1) * Math.floor(i / 3) * 1.9 - (nos ? 1 : -1) * (i % 3 === 1 ? 0.5 : 0), dir: nos ? 1 : -1, lat: ((i % 3) - 1) * 1.4 + (r() - 0.5) * 0.3, vida: VIDA_TROPA, estado: 'marcha', alvo: null, tipo, morteT: 0, fase: r() * 10, grande: !nos && i === 0 && r() < 0.35 });
      }
      eventos.push({ tipo: 'onda', lado: q.lado, rota: q.rota, n, commit: tipo, t: estado.tempo });
    }
  }

  function posTropa(tp) { const p = naCurva(ROTAS[tp.rota], tp.s); return { x: p.x - p.dz * tp.lat, z: p.z + p.dx * tp.lat, dx: p.dx * tp.dir, dz: p.dz * tp.dir }; }

  function passoTropas(dt) {
    const vivos = estado.tropas.filter((t) => t.estado !== 'morta');
    for (const tp of vivos) {
      // inimigo mais perto à frente, na mesma rota
      let alvo = null, md = 1e9;
      for (const o of vivos) { if (o.lado === tp.lado || o.rota !== tp.rota || o.estado === 'morta') continue; const d = (o.s - tp.s) * tp.dir; if (d > -1 && d < md) { md = d; alvo = o; } }
      tp.alvo = alvo && md < ALCANCE_LUTA + 0.6 ? alvo : null;
      if (tp.alvo) {
        tp.estado = 'luta';
        tp.alvo.vida -= (16 + r() * 10) * dt * (tp.lado === 'nos' ? 1.06 : 1) * (tp.grande ? 1.6 : 1);
      } else {
        // torre adversária no caminho?
        const torre = estado.torres.find((t) => !t.caida && t.lado !== tp.lado && t.rota === tp.rota && Math.abs((naCurvaS(t) - tp.s)) < 7.5 && (naCurvaS(t) - tp.s) * tp.dir > -2);
        if (torre) { tp.estado = 'cerco'; tp.torre = torre; torre.vida -= 0.0055 * dt; torre.golpe = Math.max(torre.golpe, 0.5); }
        else { tp.estado = 'marcha'; tp.torre = null; tp.s += tp.dir * VEL_TROPA * dt; }
      }
    }
    for (const tp of vivos) if (tp.vida <= 0) { tp.estado = 'morta'; tp.morteT = estado.tempo; eventos.push({ tipo: 'tropa_caiu', lado: tp.lado, rota: tp.rota, t: estado.tempo }); }
    // quem chegou ao fim da rota some; os mortos somem depois da animação
    estado.tropas = estado.tropas.filter((t) => (t.estado !== 'morta' || estado.tempo - t.morteT < 1.6) && t.s > 2 && t.s < ROTAS[t.rota].comp - 2);
  }
  const sTorre = new Map();
  function naCurvaS(t) {
    if (!sTorre.has(t.id)) { const rota = ROTAS[t.rota]; let m = 0, md = 1e9; rota.pts.forEach((p, i) => { const d = (p[0] - t.pos[0]) ** 2 + (p[1] - t.pos[1]) ** 2; if (d < md) { md = d; m = i; } }); sTorre.set(t.id, m * rota.passo); }
    return sTorre.get(t.id);
  }

  function passoTorres(dt) {
    for (const t of estado.torres) {
      t.golpe = Math.max(0, t.golpe - dt * 1.5);
      if (t.caida) continue;
      if (t.vida <= 0) { t.caida = true; t.caidaT = estado.tempo; t.vida = 0; eventos.push({ tipo: 'torre_caiu', id: t.id, lado: t.lado, t: estado.tempo }); continue; }
      t.recarga -= dt;
      if (t.recarga > 0) continue;
      let alvo = null, md = ALCANCE_TORRE;
      for (const tp of estado.tropas) { if (tp.lado === t.lado || tp.estado === 'morta') continue; const p = posTropa(tp); const d = Math.hypot(p.x - t.pos[0], p.z - t.pos[1]); if (d < md) { md = d; alvo = tp; } }
      if (alvo) { t.recarga = 1.3; estado.disparos.push({ id: ++seq, torre: t.id, alvo: alvo.id, t: 0, dur: 0.55, lado: t.lado }); }
    }
    for (const d of estado.disparos) {
      d.t += dt;
      if (d.t >= d.dur && !d.feito) { d.feito = true; const a = estado.tropas.find((x) => x.id === d.alvo); if (a) a.vida -= 42; }
    }
    estado.disparos = estado.disparos.filter((d) => d.t < d.dur + 0.05);
  }

  // ---------- heróis ----------
  function novaTarefa(h) {
    const k = r();
    let alvo;
    if (h.vida < 0.35) { alvo = FONTE.nos; h.tarefa = { tipo: 'fonte' }; }
    else if (k < 0.55) {
      // vai para a frente de batalha de uma rota
      const rota = Math.floor(r() * 3), frente = estado.tropas.filter((t) => t.lado === 'nos' && t.rota === rota && t.estado !== 'morta').sort((a, b) => b.s - a.s)[0];
      const s = frente ? frente.s - 3 : ROTAS[rota].comp * 0.38;
      const p = naCurva(ROTAS[rota], s); alvo = [p.x, p.z]; h.tarefa = { tipo: 'rota', rota };
    } else if (k < 0.92) {
      const camps = ACAMPAMENTOS.filter((a) => a.lado === 'nos'); const a = camps[Math.floor(r() * camps.length)];
      alvo = a.pos; h.tarefa = { tipo: 'selva', camp: a.id };
    } else { alvo = FONTE.nos; h.tarefa = { tipo: 'fonte' }; }
    h.rota = caminho(G, noMaisPerto(G, h.x, h.z), noMaisPerto(G, alvo[0], alvo[1]));
    h.rota.push([alvo[0] + (r() - 0.5) * 3, alvo[1] + (r() - 0.5) * 3]);
    h.estado = 'andando';
  }
  function passoHerois(dt) {
    for (const h of estado.herois) {
      h.golpeT = Math.max(0, h.golpeT - dt);
      if (h.estado === 'parado' || h.estado === 'lutando' || h.estado === 'farmando') {
        h.espera -= dt;
        if (h.estado === 'lutando') {
          // bate na tropa adversária mais perto
          let alvo = null, md = 6;
          for (const tp of estado.tropas) { if (tp.lado === 'nos' || tp.estado === 'morta') continue; const p = posTropa(tp); const d = Math.hypot(p.x - h.x, p.z - h.z); if (d < md) { md = d; alvo = { tp, p }; } }
          if (alvo) { h.rumo = Math.atan2(alvo.p.x - h.x, alvo.p.z - h.z); alvo.tp.vida -= 30 * dt; h.vida = Math.max(0.2, h.vida - 0.012 * dt); }
          else if (h.espera > 2) h.espera = 2;
        }
        if (h.espera <= 0) novaTarefa(h);
        continue;
      }
      const prox = h.rota[0];
      if (!prox) { h.estado = h.tarefa?.tipo === 'rota' ? 'lutando' : h.tarefa?.tipo === 'selva' ? 'farmando' : 'parado'; h.espera = h.estado === 'lutando' ? 14 + r() * 10 : 6 + r() * 6; if (h.tarefa?.tipo === 'fonte') h.vida = 1; continue; }
      const dx = prox[0] - h.x, dz = prox[1] - h.z, d = Math.hypot(dx, dz);
      if (d < 0.6) { h.rota.shift(); continue; }
      const v = Math.min(d, VEL_HEROI * dt);
      h.x += dx / d * v; h.z += dz / d * v;
      const alvoRumo = Math.atan2(dx, dz);
      let dr = alvoRumo - h.rumo; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
      h.rumo += dr * Math.min(1, dt * 8);
    }
  }

  return {
    estado, eventos, posTropa, grafo: G,
    passo(dt) {
      dt = Math.min(dt, 0.1);
      estado.tempo += dt;
      if (estado.tempo >= proxOnda) { soltarOnda(); proxOnda = estado.tempo + intervaloOnda; }
      passoTropas(dt); passoTorres(dt); passoHerois(dt);
      if (eventos.length > 200) eventos.splice(0, eventos.length - 200);
    },
    /** Avança a simulação sem desenhar (para a foto já sair com a partida andando). */
    adiantar(seg, passo = 0.1) { for (let t = 0; t < seg; t += passo) this.passo(passo); },
  };
}
