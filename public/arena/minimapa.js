// Minimapa no canto: o mapa inteiro de cima, com as rotas, o rio, a mata, as torres, os heróis, as tropas
// e o retângulo do que a câmera mostra. Clicar (ou arrastar) leva a câmera ao lugar.
// O fundo é pintado uma vez a partir das mesmas grades do terreno; por quadro só se desenham os pontos.
import { R, LARG_ROTA, NUCLEO, ladoDe } from './planta.js';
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
      if (amostrar(campos.dTrilha, x, z) < 1.6) c = eles ? [118, 104, 98] : [170, 146, 104];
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
    const x = -W + ((e.clientX - r.left) / r.width) * 2 * W, z = -W + ((e.clientY - r.top) / r.height) * 2 * W;
    camera.irPara(x, z, Math.max(camera.zoom, 2.6));
  };
  let segurando = false;
  cv.addEventListener('pointerdown', (e) => { segurando = true; cv.setPointerCapture(e.pointerId); irPara(e); e.stopPropagation(); });
  cv.addEventListener('pointermove', (e) => { if (segurando) irPara(e); });
  cv.addEventListener('pointerup', () => { segurando = false; });

  const corTorre = { nos: '#ffd76a', eles: '#ff5a6e' };
  function desenhar() {
    if (!S) return;
    ctx.imageSmoothingEnabled = true;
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
    // o que a câmera mostra
    const c = camera.cantosNoChao();
    if (c.every(Boolean)) {
      ctx.beginPath(); c.forEach(([x, z], i) => (i ? ctx.lineTo(px(x), pz(z)) : ctx.moveTo(px(x), pz(z)))); ctx.closePath();
      ctx.lineWidth = 1.5 * u; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke();
    }
  }
  return { desenhar, redimensionar };
}
