// As torres vivas: o tiro (um projétil de luz em arco, do farol até a tropa do outro lado que entrou no alcance),
// o abate que a partida dá à torre (`adversarias_abatidas` com `por: 'torre'`: CI verde) e a queda (poeira,
// lascas e o entulho que construcoes.js deixa). A queda vem do palco do motor (uma por vez, de fora para dentro,
// na ordem dos lances `torre_cai`); o dano em três níveis (rachadura, fumaça, fogo) também é do motor.
//
// A torre só atira em quem está no alcance porque a partida o pôs ali: a tropa adversária que pressiona a nossa
// torre, a nossa onda no cerco. O tiro não derruba ninguém: quem cai, cai pelo lance.
import * as THREE from 'three';
import { semente } from './comum.js';
import { depois } from './anuncio.js';

const ALCANCE = 14, RECARGA = 1.25, VOO = 0.55;

export async function instalar(arena, pecas) {
  const tropas = pecas.tropas;
  const { cena, alturaEm } = arena;
  const g = new THREE.Group(); g.name = 'elenco-torres'; cena.add(g);
  const rnd = semente(91);
  const o3 = new THREE.Object3D(), cor = new THREE.Color();
  const torres = arena.construcoes.torres;
  const recarga = new Map(torres.map((t) => [t.id, rnd() * RECARGA]));

  // projéteis: miolo claro e três rastros menores, na cor do time
  const bola = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), 160);
  bola.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(480).fill(1), 3);
  bola.count = 0; bola.frustumCulled = false; bola.renderOrder = 7; g.add(bola);
  const tiros = []; // { de: Vector3, alvo: unidade, t, dur, lado, mata }
  // poeira e lascas da queda
  const poeira = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: '#cfc4b0', transparent: true, opacity: 0.62, depthWrite: false }), 140);
  poeira.count = 0; poeira.frustumCulled = false; poeira.renderOrder = 3; g.add(poeira);
  const lascas = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: '#9c907e' }), 80);
  lascas.count = 0; lascas.frustumCulled = false; g.add(lascas);
  const nuvens = [], pedras = [];

  const corTiro = { nos: new THREE.Color('#ffe27a'), eles: new THREE.Color('#d070ff') };
  const desliga = [];
  desliga.push(arena.aoQueda((q) => {
    if (q.tipo !== 'torre') return;
    const T = torres.find((t) => t.id === q.id); if (!T) return;
    // poeira que sobe e abre, lascas que voam e caem: dura 2,4 s e o entulho fica (construcoes.js)
    // a base racha: poeira baixa e menor (rodada 2: a nuvem grande escondia o topo tombando); a grande vem na batida
    // (rodada 3: a poeira do racho é rasteira e pequena, e a da batida corre pelo chão e não sobe: na foto parada
    // do meio do tombo a torre inclinada se vê inteira)
    for (let k = 0; k < 12; k++) { const a = rnd() * 6.28, d = 1.8 + rnd() * 1.2; nuvens.push({ x: T.pos[0] + Math.cos(a) * d, y: T.y + 0.15, z: T.pos[1] + Math.sin(a) * d, vx: Math.cos(a) * (1.5 + rnd() * 2), vy: 0.1 + rnd() * 0.25, vz: Math.sin(a) * (1.5 + rnd() * 2), t: -k * 0.03, dur: 1.0 + rnd() * 0.5, tam: 0.35 + rnd() * 0.35, teto: 0.9 }); }
    // a batida no chão (1,85 s depois, do lado da rota para onde ela tomba): a segunda nuvem, lascas e o tremor
    const [dx, dz] = arena.construcoes.ladoDaQueda?.(T.id) || [0, 1];
    const bx = T.pos[0] + dx * 6, bz = T.pos[1] + dz * 6;
    depois(1.85, () => {
      arena.tremer?.(0.55, 0.6);
      for (let k = 0; k < 26; k++) { const a = rnd() * 6.28, d = rnd() * 2; nuvens.push({ x: bx + Math.cos(a) * d, y: alturaEm(bx, bz) + 0.3 + rnd() * 0.3, z: bz + Math.sin(a) * d, vx: Math.cos(a) * (4 + rnd() * 6), vy: 0.15 + rnd() * 0.45, vz: Math.sin(a) * (4 + rnd() * 6), t: -k * 0.01, dur: 1.6 + rnd() * 0.8, tam: 0.9 + rnd() * 1.0, teto: 1.6 }); }
      for (let k = 0; k < 12; k++) { const a = rnd() * 6.28; pedras.push({ x: bx, y: alturaEm(bx, bz) + 1, z: bz, vx: Math.cos(a) * (3 + rnd() * 4), vy: 2 + rnd() * 4, vz: Math.sin(a) * (3 + rnd() * 4), t: 0, dur: 1.4, tam: 0.35 + rnd() * 0.45, rx: rnd() * 6, ry: rnd() * 6, chao: alturaEm(bx, bz) }); }
    });
    for (let k = 0; k < 18; k++) { const a = rnd() * 6.28; pedras.push({ x: T.topo.x, y: T.topo.y - 1, z: T.topo.z, vx: Math.cos(a) * (3 + rnd() * 5), vy: 3 + rnd() * 6, vz: Math.sin(a) * (3 + rnd() * 5), t: 0, dur: 1.6, tam: 0.35 + rnd() * 0.5, rx: rnd() * 6, ry: rnd() * 6, chao: alturaEm(T.pos[0], T.pos[1]) }); }
  }));
  desliga.push(arena.aoReinicio(() => { tiros.length = 0; nuvens.length = 0; pedras.length = 0; }));

  const v = new THREE.Vector3();
  function atualizar(dt) {
    const est = arena.palco().estado;
    // tiros normais: cada torre de pé, com alguém do outro lado no alcance
    for (const T of torres) {
      const e = est.torres.find((x) => x.id === T.id);
      if (!e || e.caida) continue;
      let r = recarga.get(T.id) - dt;
      if (r <= 0) {
        const alvos = tropas?.perto(T.pos[0], T.pos[1], ALCANCE, T.lado === 'nos' ? 'eles' : 'nos') || [];
        if (alvos.length) {
          const a = alvos[Math.floor(rnd() * alvos.length)];
          tiros.push({ de: T.topo.clone().setY(T.topo.y + 1.0), alvo: a, t: 0, dur: VOO, lado: T.lado });
          r = RECARGA;
        } else r = 0.3;
      }
      recarga.set(T.id, r);
    }
    // o abate pela torre (lance): a torre de pé mais perto na rota manda um tiro em cada tropa que cai
    if (tropas) for (let ia = tropas.abatidas.length - 1; ia >= 0; ia--) {
      const ab = tropas.abatidas[ia];
      if (arena.relogio.tela - ab.t > 3) { tropas.abatidas.splice(ia, 1); continue; } // ninguém pegou: some
      if (ab.por !== 'torre') continue;
      tropas.abatidas.splice(ia, 1);
      const nossas = torres.filter((T) => T.lado === 'nos' && !est.torres.find((x) => x.id === T.id)?.caida);
      const T = nossas.sort((a, b) => ((a.pos[0] - ab.x) ** 2 + (a.pos[1] - ab.z) ** 2) - ((b.pos[0] - ab.x) ** 2 + (b.pos[1] - ab.z) ** 2))[0];
      if (T) ab.ids.forEach((u, i) => tiros.push({ de: T.topo.clone().setY(T.topo.y + 1.0), alvo: u, t: -i * 0.18, dur: 0.45, lado: 'nos', forte: true }));
    }
    let nb = 0;
    for (let i = tiros.length - 1; i >= 0; i--) {
      const d = tiros[i]; d.t += dt;
      if (d.t < 0) continue;
      const k = Math.min(1, d.t / d.dur), ax = d.alvo.x, az = d.alvo.z, ay = alturaEm(ax, az) + 1.1;
      const px = d.de.x + (ax - d.de.x) * k, py = d.de.y + (ay - d.de.y) * k + Math.sin(k * Math.PI) * 3.2, pz = d.de.z + (az - d.de.z) * k;
      if (k >= 1) {
        tropas?.soltar(ax, ay, az, d.forte ? 8 : 5, d.lado === 'nos' ? '#ffe27a' : '#e09aff', d.forte ? 5 : 3.5, 0.17, 0.5);
        tropas?.brilho(ax, ay, az, d.forte ? 3.2 : 2.2, d.lado === 'nos' ? '#ffe27a' : '#e09aff', 0.4);
        d.alvo.golpe = 1;
        tiros.splice(i, 1); continue;
      }
      // miolo e rastro (três esferas menores atrás, no mesmo arco)
      for (let r = 0; r < 4 && nb < 160; r++) {
        const kk = Math.max(0, k - r * 0.06);
        o3.position.set(d.de.x + (ax - d.de.x) * kk, d.de.y + (ay - d.de.y) * kk + Math.sin(kk * Math.PI) * 3.2, d.de.z + (az - d.de.z) * kk);
        o3.rotation.set(0, 0, 0); o3.scale.setScalar((d.forte ? 1.25 : 1) * (1 - r * 0.22)); o3.updateMatrix();
        bola.setMatrixAt(nb, o3.matrix); bola.setColorAt(nb, cor.copy(corTiro[d.lado]).lerp(new THREE.Color('#ffffff'), r ? 0 : 0.5)); nb++;
      }
      tropas?.brilhoQuadro(px, py, pz, d.forte ? 2.6 : 1.9, d.lado === 'nos' ? '#fff0b0' : '#f0c8ff');
    }
    bola.count = nb; bola.visible = nb > 0; bola.instanceMatrix.needsUpdate = true; bola.instanceColor.needsUpdate = true;
    // poeira
    let np = 0;
    for (let i = nuvens.length - 1; i >= 0; i--) {
      const p = nuvens[i]; p.t += dt; if (p.t >= p.dur) { nuvens.splice(i, 1); continue; } if (p.t < 0) continue;
      p.vx *= 1 - dt * 1.6; p.vz *= 1 - dt * 1.6; p.vy *= 1 - dt * 1.2; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const k = p.t / p.dur, s = p.tam * (0.6 + k * 1.8) * (1 - k * k);
      if (p.teto) { const chao = alturaEm(p.x, p.z); p.y = Math.min(p.y, chao + p.teto); }
      o3.position.set(p.x, p.y, p.z); o3.rotation.set(0, p.t * 0.7, 0); o3.scale.set(s, p.teto ? s * 0.5 : s, s); o3.updateMatrix(); poeira.setMatrixAt(np++, o3.matrix);
    }
    poeira.count = np; poeira.visible = np > 0; poeira.instanceMatrix.needsUpdate = true;
    let nl = 0;
    for (let i = pedras.length - 1; i >= 0; i--) {
      const p = pedras[i]; p.t += dt; if (p.t >= p.dur) { pedras.splice(i, 1); continue; }
      p.vy -= 18 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const chao = alturaEm(p.x, p.z) + p.tam * 0.4; if (p.y < chao) { p.y = chao; p.vx *= 0.5; p.vz *= 0.5; p.vy = Math.abs(p.vy) * 0.25; }
      o3.position.set(p.x, p.y, p.z); o3.rotation.set(p.rx + p.t * 6, p.ry + p.t * 4, 0); o3.scale.setScalar(p.tam * Math.min(1, (p.dur - p.t) * 3)); o3.updateMatrix(); lascas.setMatrixAt(nl++, o3.matrix);
    }
    lascas.count = nl; lascas.visible = nl > 0; lascas.instanceMatrix.needsUpdate = true;
    void v;
  }
  desliga.push(arena.aoQuadro(atualizar));
  return { tiros, descartar() { for (const d of desliga) d(); cena.remove(g); } };
}
