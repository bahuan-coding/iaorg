// O relevo vestido: paredões de rocha na encosta das bases, meio-fio e pilares nas rampas e pedras na beira
// dos degraus da selva.
//
// Por que existe: na rodada 1 o terreno alto quase não aparecia na câmera do gênero. A câmera olha do sul,
// inclinada; o barranco da nossa base que dá para o norte fica de costas para ela, e um degrau de 1,5 de
// altura some debaixo das copas. O chão já escurece o pé e clareia a beirada (terreno.js); aqui entram as
// peças que fazem volume: rochas altas e ásperas ao longo da encosta (uma parede que se vê de qualquer
// lado), pedras-guia nas bordas das rampas e pilares no alto e no pé de cada rampa, e lascas de rocha onde
// a selva dá um degrau.
import * as THREE from 'three';
import { R, LARG_ROTA, ROTAS, ALTO, naCurva, plato, S1 } from './planta.js';
import { amostrar } from './terreno.js';
import { semente } from './ruido.js';
import { pecas, instanciar, materialDeles } from './modelos.js';

export async function criarRelevo({ campos, altura }) {
  const g = new THREE.Group(); g.name = 'relevo';
  const r = semente(23);
  const rochas = await Promise.all(['A', 'B', 'C', 'D', 'E'].map((k) => pecas(`medieval/rock_single_${k}.gltf`)));
  const itens = { nos: [[], [], [], [], []], eles: [[], [], [], [], []] };
  const por = (lado, it) => itens[lado][Math.floor(r() * 5)].push(it);

  // ---------- paredões na encosta das bases ----------
  // a borda do terreno alto é uma superelipse (planta.js: plato); a encosta vai de 0,93 a 1,0 do raio 47
  for (const fila of [{ A: 45.2, s: [2.6, 3.6], sy: [3.2, 5.2] }, { A: 46.6, s: [2.2, 3.2], sy: [2.4, 3.8] }]) {
    let ultimo = null;
    for (let k = 0; k <= 900; k++) {
      const th = (k / 900) * Math.PI / 2, u = fila.A * Math.sqrt(Math.cos(th)), v = fila.A * Math.sqrt(Math.sin(th));
      const x = -R + u, z = R - v;
      if (ultimo && Math.hypot(x - ultimo[0], z - ultimo[1]) < 2.1 + r() * 0.8) continue;
      ultimo = [x, z];
      if (u < 3 || v < 3) continue; // na borda do mapa
      if (amostrar(campos.dRota, x, z) < LARG_ROTA / 2 + 2.2) continue; // a rampa fica aberta
      const s = fila.s[0] + r() * (fila.s[1] - fila.s[0]), sy = fila.sy[0] + r() * (fila.sy[1] - fila.sy[0]);
      const it = { x, y: altura(x, z) - 0.6, z, ry: r() * 6.3, s, sx: s * (0.9 + r() * 0.4), sy, sz: s, cor: ['#e6e0d2', '#d6cfbf', '#f0eadc'][Math.floor(r() * 3)] };
      por('nos', it);
      const [ex, ez] = S1([x, z]);
      por('eles', { ...it, x: ex, z: ez, y: altura(ex, ez) - 0.6, ry: r() * 6.3, cor: '#ffffff' });
    }
  }

  // ---------- lascas de rocha nos degraus da selva ----------
  for (let z = -R; z < R; z += 1.7) for (let x = -R; x < R; x += 1.7) {
    const px = x + (r() - 0.5) * 1.4, pz = z + (r() - 0.5) * 1.4;
    const inc = amostrar(campos.inclinacao, px, pz), sel = amostrar(campos.selva, px, pz);
    if (inc < 0.5 || sel < 0.5 || r() < 0.3) continue;
    if (amostrar(campos.dTrilha, px, pz) < 2.2 || amostrar(campos.dRota, px, pz) < LARG_ROTA / 2 + 3) continue;
    const s = 1.4 + r() * 1.4;
    const lado = px - pz > 0 ? 'eles' : 'nos';
    por(lado, { x: px, y: altura(px, pz) - 0.35, z: pz, ry: r() * 6.3, s, sy: s * (0.8 + r() * 0.7), cor: lado === 'nos' ? '#d8d2c4' : '#ffffff' });
  }
  for (let k = 0; k < 5; k++) {
    g.add(instanciar(rochas[k], itens.nos[k], { nome: 'paredao' }));
    g.add(instanciar(rochas[k], itens.eles[k], { nome: 'paredao-eles', material: materialDeles }));
  }

  // ---------- rampas: pedras-guia nas duas bordas e pilares no alto e no pé ----------
  const guia = [], pilares = { nos: [], eles: [] };
  const pedraG = new THREE.BoxGeometry(0.9, 0.7, 1.15);
  for (const rota of ROTAS) {
    for (const deTras of [false, true]) {
      // trecho da rota em que a altura cai de ALTO para o chão (planta.js: a rampa usa plato(…, 0.9, 1.34))
      const L = rota.comp, alt = (s) => { const p = naCurva(rota, s); return plato(p.x, p.z, 0.9, 1.34); };
      let s0 = null, s1 = null;
      for (let t = 0; t < L / 2; t += 0.5) { const s = deTras ? L - t : t, h = alt(s); if (s0 == null && h < 0.97) s0 = t; if (h < 0.03) { s1 = t; break; } }
      if (s0 == null || s1 == null) continue;
      const lado = deTras ? 'eles' : 'nos';
      for (let t = s0 - 1; t <= s1 + 1; t += 1.35) {
        const s = deTras ? L - t : t, p = naCurva(rota, s);
        for (const sg of [-1, 1]) {
          const off = LARG_ROTA / 2 + 0.35, x = p.x - p.dz * off * sg, z = p.z + p.dx * off * sg;
          guia.push({ x, y: altura(x, z) + 0.1, z, ry: Math.atan2(p.dx, p.dz) + (r() - 0.5) * 0.25, s: 0.9 + r() * 0.25, sy: 0.8 + r() * 0.5, cor: lado === 'nos' ? ['#d4ccba', '#c6bea9', '#e0d8c6'][Math.floor(r() * 3)] : ['#5c5466', '#4e475a', '#665d6e'][Math.floor(r() * 3)] });
        }
      }
      for (const t of [s0 - 1.5, s1 + 1.5]) {
        const s = deTras ? L - t : t, p = naCurva(rota, s);
        for (const sg of [-1, 1]) {
          const off = LARG_ROTA / 2 + 1.1, x = p.x - p.dz * off * sg, z = p.z + p.dx * off * sg;
          pilares[lado].push({ x, y: altura(x, z) - 0.1, z, ry: Math.atan2(p.dx, p.dz), s: 0.75 });
        }
      }
    }
  }
  const pedraMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, flatShading: true });
  g.add(instanciar([{ geo: pedraG, mat: pedraMat }], guia, { nome: 'rampas' }));
  const pilar = await pecas('masmorra/pillar.glb');
  g.add(instanciar(pilar, pilares.nos, { nome: 'rampas' }), instanciar(pilar, pilares.eles, { nome: 'rampas', material: materialDeles }));
  void ALTO;
  return { grupo: g };
}
