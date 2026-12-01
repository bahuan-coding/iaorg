// Minimapa no canto: o mapa inteiro de cima, com as rotas, o rio, a mata, as torres, os heróis, as tropas
// e o retângulo do que a câmera mostra. Clicar (ou arrastar) leva a câmera ao lugar.
// O fundo é pintado uma vez a partir das mesmas grades do terreno; por quadro só se desenham os pontos.
//
// Rodada 4: no celular em pé a câmera gira 45° (a nossa base embaixo, a deles em cima) e o minimapa ficava reto,
// com a nossa base no canto de baixo à esquerda. Agora ele gira junto com a vista: vira um losango com a nossa
// base embaixo, igual ao que se vê na tela, e o clique desfaz o giro para levar ao lugar certo.
import { R, LARG_ROTA, NUCLEO, VAUS, PONTES, PEDRAS, larguraRio, dRio, ladoDe } from './planta.js';
import { amostrar } from './terreno.js';

const W = R + 5; // meia largura mostrada

export function criarMinimapa({ campos, arvores, sim, construcoes, camera }) {
  const caixa = document.createElement('div'); caixa.className = 'mini';
  const cv = document.createElement('canvas'); caixa.appendChild(cv);
  document.body.appendChild(caixa);
  const fundo = document.createElement('canvas');
  const ctx = cv.getContext('2d');
  let S = 0;
  const px = (x) => ((x + W) / (2 * W)) * S, pz = (z) => ((z + W) / (2 * W)) * S;

  function pintarFundo() {
    const T = 256; fundo.width = fundo.height = T;
    const f = fundo.getContext('2d'), img = f.createImageData(T, T), d = img.data;
    for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
      const x = -W + ((i + 0.5) / T) * 2 * W, z = -W + ((j + 0.5) / T) * 2 * W, k = (j * T + i) * 4;
      const eles = ladoDe(x, z) > 0;
      let c = eles ? [92, 90, 84] : [86, 128, 62];
      const sel = amostrar(campos.selva, x, z);
      if (sel > 0.5) c = eles ? [64, 58, 66] : [48, 86, 44];
      if (amostrar(campos.dTrilha, x, z) < (eles ? 1.0 : 1.6)) c = eles ? [92, 84, 88] : [170, 146, 104];
      if (amostrar(campos.dRota, x, z) < LARG_ROTA / 2 + 0.3) c = eles ? [150, 130, 120] : [222, 190, 132];
      const pl = amostrar(campos.mascPlato, x, z);
      if (pl > 0.6) c = eles ? [78, 70, 86] : [214, 204, 180];
      const br = amostrar(campos.bordaRio, x, z);
      if (br < 0) c = eles ? [62, 96, 140] : [70, 150, 196];
      d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
    }
    f.putImageData(img, 0, 0);
    // copas: um ponto escuro por árvore, para a mata ler como parede
    for (const [x, z, l] of arvores) {
      f.fillStyle = l ? 'rgba(40,32,44,0.55)' : 'rgba(26,60,30,0.55)';
      f.beginPath(); f.arc(((x + W) / (2 * W)) * T, ((z + W) / (2 * W)) * T, 1.6, 0, 6.3); f.fill();
    }
    // Rodada 5: as 7 travessias ganham marca própria: uma barra atravessando o rio, com contorno escuro
    // (terra nos três vaus, madeira nas duas pontes, pedra clara tracejada nas duas passagens). Contam-se de relance.
    const tx = (x) => ((x + W) / (2 * W)) * T;
    const marca = ([x, z], cor, tracejada) => {
      const meia = (larguraRio(dRio(x, z)) / 2 + 3.2) * T / (2 * W), ux = Math.SQRT1_2 * meia, uz = -Math.SQRT1_2 * meia;
      const cx = tx(x), cz = tx(z);
      f.lineCap = 'butt'; f.setLineDash([]);
      f.strokeStyle = 'rgba(14,12,10,0.85)'; f.lineWidth = 9; f.beginPath(); f.moveTo(cx - ux, cz - uz); f.lineTo(cx + ux, cz + uz); f.stroke();
      f.strokeStyle = cor; f.lineWidth = 5.4; if (tracejada) f.setLineDash([3.2, 1.6]);
      f.beginPath(); f.moveTo(cx - ux, cz - uz); f.lineTo(cx + ux, cz + uz); f.stroke(); f.setLineDash([]);
    };
    for (const v of VAUS) marca(v, '#f0d496');
    for (const p of PONTES) marca(p.pos, '#b07a44');
    for (const p of PEDRAS) marca(p.pos, '#f4f2ea', true);
  }
  function redimensionar() {
    const lado = caixa.clientWidth, dpr = Math.min(2, devicePixelRatio || 1);
    S = Math.round(lado * dpr); cv.width = cv.height = S;
  }
  pintarFundo();
  redimensionar();
  addEventListener('resize', redimensionar);

  const irPara = (e) => {
    const r = cv.getBoundingClientRect();
    let u = ((e.clientX - r.left) / r.width) * 2 - 1, v = ((e.clientY - r.top) / r.height) * 2 - 1;
    const g = camera.giro || 0;
    // desfaz o giro do desenho (e a escala 1/√2 do losango) para achar o ponto do mapa
    if (g) { const k = Math.SQRT2, c = Math.cos(-g), s = Math.sin(-g); [u, v] = [(u * c - v * s) * k, (u * s + v * c) * k]; }
    camera.irPara(u * W, v * W, Math.max(camera.zoom, 2.6));
  };
  let segurando = false;
  cv.addEventListener('pointerdown', (e) => { segurando = true; cv.setPointerCapture(e.pointerId); irPara(e); e.stopPropagation(); });
  cv.addEventListener('pointermove', (e) => { if (segurando) irPara(e); });
  cv.addEventListener('pointerup', () => { segurando = false; });

  const corTorre = { nos: '#ffd76a', eles: '#ff5a6e' };
  const extras = new Set();
  function desenhar() {
    if (!S) return;
    ctx.imageSmoothingEnabled = true;
    ctx.clearRect(0, 0, S, S);
    ctx.save();
    // em pé o desenho gira com a câmera (camera.giro, -45°) e encolhe 1/√2 para o losango caber no quadrado
    const giro = camera.giro || 0;
    if (giro) { ctx.translate(S / 2, S / 2); ctx.rotate(giro); ctx.scale(Math.SQRT1_2, Math.SQRT1_2); ctx.translate(-S / 2, -S / 2); }
    ctx.beginPath(); ctx.rect(0, 0, S, S); ctx.clip(); // o retângulo da câmera não passa da borda do mapa
    ctx.drawImage(fundo, 0, 0, S, S);
    const u = S / 220; // unidade de traço
    const est = sim.estado;
    // tropas
    for (const tp of est.tropas) {
      if (tp.estado === 'morta') continue;
      const p = sim.posTropa(tp);
      ctx.fillStyle = tp.lado === 'nos' ? '#ffe9a0' : '#c58bff';
      ctx.fillRect(px(p.x) - 1.3 * u, pz(p.z) - 1.3 * u, 2.6 * u, 2.6 * u);
    }
    // torres e Núcleos
    for (const t of est.torres) {
      const x = px(t.pos[0]), z = pz(t.pos[1]), s = (t.tier === 4 ? 4 : 3.4) * u;
      if (t.caida) { ctx.strokeStyle = 'rgba(30,30,30,0.8)'; ctx.lineWidth = 1.2 * u; ctx.beginPath(); ctx.moveTo(x - s, z - s); ctx.lineTo(x + s, z + s); ctx.moveTo(x + s, z - s); ctx.lineTo(x - s, z + s); ctx.stroke(); continue; }
      ctx.fillStyle = '#111'; ctx.fillRect(x - s - u, z - s - u, 2 * s + 2 * u, 2 * s + 2 * u);
      ctx.fillStyle = corTorre[t.lado]; ctx.globalAlpha = 0.45 + 0.55 * t.vida; ctx.fillRect(x - s, z - s, 2 * s, 2 * s); ctx.globalAlpha = 1;
    }
    for (const l of ['nos', 'eles']) {
      const [x, z] = NUCLEO[l], s = 6 * u;
      ctx.save(); ctx.translate(px(x), pz(z)); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#111'; ctx.fillRect(-s - u, -s - u, 2 * s + 2 * u, 2 * s + 2 * u);
      ctx.fillStyle = corTorre[l]; ctx.fillRect(-s, -s, 2 * s, 2 * s); ctx.restore();
    }
    // heróis: círculo com a cor de cada um
    for (const h of est.herois) {
      ctx.beginPath(); ctx.arc(px(h.x), pz(h.z), 4.2 * u, 0, 6.3);
      ctx.fillStyle = h.cor; ctx.fill(); ctx.lineWidth = 1.4 * u; ctx.strokeStyle = '#fff'; ctx.stroke();
    }
    // o que o elenco põe no minimapa (ondas, heróis, o Guardião): cada um desenha com as mesmas medidas
    for (const fn of extras) { try { fn(ctx, px, pz, u); } catch { /* o minimapa nunca quebra por um extra */ } }
    // o que a câmera mostra
    const c = camera.cantosNoChao();
    if (c.every(Boolean)) {
      ctx.beginPath(); c.forEach(([x, z], i) => (i ? ctx.lineTo(px(x), pz(z)) : ctx.moveTo(px(x), pz(z)))); ctx.closePath();
      ctx.lineWidth = 1.5 * u; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke();
    }
    ctx.restore();
  }
  return { desenhar, redimensionar, /** fn(ctx, px, pz, u): desenha por cima, antes do retângulo da câmera. */ aoDesenhar(fn) { extras.add(fn); return () => extras.delete(fn); } };
}
