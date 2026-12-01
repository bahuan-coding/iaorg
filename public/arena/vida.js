// A vida do cenário: fumaça dos acampamentos e das torres feridas, vaga-lumes na mata à noite e bandos de
// pássaros. Partículas em poucos objetos (uma chamada cada), animadas na CPU porque são poucas centenas.
import * as THREE from 'three';
import { ACAMPAMENTOS, R, ladoDe } from './planta.js';
import { amostrar } from './terreno.js';
import { semente } from './ruido.js';

function pontos({ n, aditivo, cor }) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('alfa', new THREE.BufferAttribute(new Float32Array(n), 1));
  geo.setAttribute('tam', new THREE.BufferAttribute(new Float32Array(n), 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: aditivo ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { uCor: { value: new THREE.Color(cor) }, uEscala: { value: 600 } },
    vertexShader: /* glsl */`attribute float alfa, tam; uniform float uEscala; varying float vA;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vA = alfa; gl_PointSize = tam * uEscala / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`uniform vec3 uCor; varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.2, d) * vA; if (a < 0.01) discard; gl_FragColor = vec4(uCor, a); }`,
  });
  const p = new THREE.Points(geo, mat); p.frustumCulled = false;
  return p;
}

export function criarVida({ cena, campos, altura, construcoes, sim, pesado }) {
  const r = semente(77);
  const g = new THREE.Group(); g.name = 'vida'; cena.add(g);

  // ---------- fumaça ----------
  // (rodada 5: as chaminés dos quartéis também soltam fumaça, mais fina que a das fogueiras)
  const NF = pesado ? 480 : 300;
  const fumaca = pontos({ n: NF, cor: '#d9d4cc' }); fumaca.renderOrder = 3; g.add(fumaca);
  const fontesF = ACAMPAMENTOS.map((a) => ({ x: a.pos[0], z: a.pos[1], y: altura(a.pos[0], a.pos[1]) + 0.8, forca: a.tipo === 'grande' ? 1.4 : 1 }))
    .concat((construcoes.chamines || []).map((c) => ({ x: c.x, z: c.z, y: c.y, forca: 0.6 })));
  const part = Array.from({ length: NF }, (_, i) => ({ f: i % fontesF.length, vida: r() * 6, dur: 5 + r() * 3, dx: (r() - 0.5) * 0.5, dz: (r() - 0.5) * 0.5 }));
  // torres feridas soltam fumaça do topo; as que caíram, das ruínas, por um minuto e meio
  const torresFeridas = () => sim.estado.torres.filter((t) => (!t.caida && t.vida < 0.65) || (t.caida && sim.estado.tempo - (t.caidaT || 0) < 90)).map((t) => {
    const c = construcoes.torres.find((x) => x.id === t.id);
    return t.caida ? { topo: { x: c.pos[0], y: c.y + 3.2, z: c.pos[1] } } : c;
  });

  // ---------- vaga-lumes (nosso lado) e brasas que sobem da mata seca (lado deles) ----------
  // Rodada 5: o júri não via vaga-lume em foto nenhuma. Agora são maiores, juntam-se nas clareiras e trilhas da
  // mata (onde o olho está à noite) e, do lado deles, viram brasas laranja que sobem devagar: a mesma vida com a
  // paleta de cada lado.
  const NV = pesado ? 560 : 320;
  const vagalumes = pontos({ n: NV, aditivo: true, cor: '#d9ff7a' }); g.add(vagalumes);
  const brasasV = pontos({ n: NV, aditivo: true, cor: '#ff8a3a' }); g.add(brasasV);
  const vl = [], vb = [];
  for (let i = 0; (vl.length < NV || vb.length < NV) && i < NV * 40; i++) {
    const x = (r() * 2 - 1) * R, z = (r() * 2 - 1) * R, sel = amostrar(campos.selva, x, z), dTr = amostrar(campos.dTrilha, x, z);
    // na orla (mata perto de trilha e clareira) há mais deles; no miolo fechado, poucos
    if (sel < 0.3 && dTr > 3) continue;
    if (dTr > 7 && r() < 0.6) continue;
    const p = { x, z, y: altura(x, z) + 0.6 + r() * 2.2, f: r() * 10 };
    if (ladoDe(x, z) > 0) { if (vb.length < NV) vb.push(p); } else if (vl.length < NV) vl.push(p);
  }

  // ---------- pássaros ----------
  // (rodada 5: bandos maiores, com a sombra correndo no chão embaixo deles: de cima, a sombra é o que se lê)
  const asa = new THREE.BufferGeometry();
  asa.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.35, -1.1, 0.25, -0.1, 0, 0, -0.25, 0, 0, 0.35, 1.1, 0.25, -0.1, 0, 0, -0.25], 3));
  // pontas das asas mais escuras: de cima a ave lê como ave (corpo claro, asa que escurece), não como lasca branca
  asa.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 0.38, 0.36, 0.34, 0.9, 0.9, 0.9, 1, 1, 1, 0.38, 0.36, 0.34, 0.9, 0.9, 0.9], 3));
  asa.computeVertexNormals();
  const NB = 30;
  const passaros = new THREE.InstancedMesh(asa, new THREE.MeshLambertMaterial({ color: '#ffffff', vertexColors: true, side: THREE.DoubleSide }), NB);
  passaros.frustumCulled = false; g.add(passaros);
  const sombras = new THREE.InstancedMesh(asa, new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }), NB);
  sombras.frustumCulled = false; sombras.renderOrder = 1; g.add(sombras);
  // do nosso lado, aves claras; sobre a selva deles, corvos escuros (a mesma vida na paleta de cada lado)
  for (let k = 0; k < NB; k++) passaros.setColorAt(k, new THREE.Color(k >= NB * 2 / 3 ? '#3a3440' : '#ece6da'));
  passaros.instanceColor.needsUpdate = true;
  // cada bando roda sobre um lugar onde o olho está: a nossa selva, o meio do rio e a selva deles
  const bandos = [[-42, 18], [6, -4], [42, -22]].map(([cx, cz]) => ({ cx: cx + (r() - 0.5) * 10, cz: cz + (r() - 0.5) * 10, raio: 14 + r() * 12, vel: 0.12 + r() * 0.06, alt: 13 + r() * 5, fase: r() * 6 }));
  const o3 = new THREE.Object3D();

  function atualizar(dt, t, luz, camDist) {
    const escala = innerHeight * 0.9;
    fumaca.material.uniforms.uEscala.value = escala; vagalumes.material.uniforms.uEscala.value = escala; brasasV.material.uniforms.uEscala.value = escala;
    // fumaça: sobe, abre e some; as torres feridas soltam fumaça preta (somam às fontes)
    const feridas = torresFeridas();
    const fp = fumaca.geometry.attributes.position, fa = fumaca.geometry.attributes.alfa, ft = fumaca.geometry.attributes.tam;
    part.forEach((p, i) => {
      p.vida += dt;
      if (p.vida > p.dur) { p.vida = 0; p.f = Math.floor(r() * (fontesF.length + feridas.length * 3)); }
      const k = p.vida / p.dur;
      let f = fontesF[p.f];
      if (!f) { const tt = feridas[(p.f - fontesF.length) % Math.max(1, feridas.length)]; f = tt ? { x: tt.topo.x, z: tt.topo.z, y: tt.topo.y - 1, forca: 1.2 } : fontesF[0]; }
      fp.setXYZ(i, f.x + p.dx * k * 6 + k * k * 3, f.y + k * 9 * f.forca, f.z + p.dz * k * 6 - k * k * 2);
      fa.setX(i, Math.sin(k * Math.PI) * 0.38);
      ft.setX(i, (0.8 + k * 3.2) * f.forca);
    });
    fp.needsUpdate = fa.needsUpdate = ft.needsUpdate = true;
    // vaga-lumes: só à noite (e um pouco no fim de tarde)
    const noite = luz.estado.noite;
    vagalumes.visible = brasasV.visible = noite > 0.05;
    if (vagalumes.visible) {
      const vp = vagalumes.geometry.attributes.position, va = vagalumes.geometry.attributes.alfa, vt = vagalumes.geometry.attributes.tam;
      vl.forEach((p, i) => {
        vp.setXYZ(i, p.x + Math.sin(t * 0.4 + p.f) * 1.5, p.y + Math.sin(t * 0.9 + p.f * 2) * 0.5, p.z + Math.cos(t * 0.33 + p.f) * 1.5);
        // acende e apaga como vaga-lume (pisca curto, fica um tempo apagado), nunca todos juntos
        va.setX(i, noite * Math.pow(Math.max(0, Math.sin(t * 1.6 + p.f * 5)), 3) * 1.0);
        vt.setX(i, 1.4);
      });
      vp.needsUpdate = va.needsUpdate = vt.needsUpdate = true;
      // brasas: sobem devagar da mata seca e somem, depois recomeçam do chão
      const bp = brasasV.geometry.attributes.position, ba = brasasV.geometry.attributes.alfa, bt = brasasV.geometry.attributes.tam;
      vb.forEach((p, i) => {
        const k = ((t * 0.12 + p.f * 0.37) % 1 + 1) % 1;
        bp.setXYZ(i, p.x + Math.sin(t * 0.5 + p.f) * 0.8 + k * 1.5, p.y - 0.4 + k * 4.5, p.z + Math.cos(t * 0.4 + p.f) * 0.8 - k * 1.0);
        ba.setX(i, noite * Math.sin(k * Math.PI) * (0.55 + 0.45 * Math.sin(t * 7 + p.f * 3)));
        bt.setX(i, 1.3);
      });
      bp.needsUpdate = ba.needsUpdate = bt.needsUpdate = true;
    }
    // pássaros: de dia, em roda, batendo asa; a sombra de cada um corre no chão, deslocada pela direção do sol
    passaros.visible = sombras.visible = noite < 0.7;
    const sd = luz.estado.solDir, sy = Math.max(0.25, sd.y || 1);
    let i = 0;
    for (const b of bandos) for (let k = 0; k < NB / bandos.length; k++, i++) {
      const a = t * b.vel + b.fase + k * 0.12, rr = b.raio + Math.sin(k * 1.7) * 4;
      const x = b.cx + Math.cos(a) * rr + Math.sin(k) * 2, z = b.cz + Math.sin(a) * rr + Math.cos(k) * 2, y = b.alt + Math.sin(t + k) * 1.2;
      const bater = 0.15 + Math.abs(Math.sin(t * 9 + k * 1.3)) * 0.7;
      o3.position.set(x, y, z); o3.rotation.set(0, -a, 0); o3.scale.set(1.0, bater * 1.3, 1.0);
      o3.updateMatrix(); passaros.setMatrixAt(i, o3.matrix);
      const chao = altura(x, z), dh = y - chao, sx = x - (sd.x / sy) * dh, sz = z - (sd.z / sy) * dh;
      o3.position.set(sx, Math.max(chao, -0.85) + 0.15, sz); o3.scale.set(1.0, 0.02, 1.0);
      o3.updateMatrix(); sombras.setMatrixAt(i, o3.matrix);
    }
    passaros.instanceMatrix.needsUpdate = true; sombras.instanceMatrix.needsUpdate = true;
  }
  return { grupo: g, atualizar };
}
