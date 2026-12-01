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
  const NF = pesado ? 420 : 240;
  const fumaca = pontos({ n: NF, cor: '#d9d4cc' }); fumaca.renderOrder = 3; g.add(fumaca);
  const fontesF = ACAMPAMENTOS.map((a) => ({ x: a.pos[0], z: a.pos[1], y: altura(a.pos[0], a.pos[1]) + 0.8, forca: a.tipo === 'grande' ? 1.4 : 1 }));
  const part = Array.from({ length: NF }, (_, i) => ({ f: i % fontesF.length, vida: r() * 6, dur: 5 + r() * 3, dx: (r() - 0.5) * 0.5, dz: (r() - 0.5) * 0.5 }));
  // torres feridas soltam fumaça do topo; as que caíram, das ruínas, por um minuto e meio
  const torresFeridas = () => sim.estado.torres.filter((t) => (!t.caida && t.vida < 0.65) || (t.caida && sim.estado.tempo - (t.caidaT || 0) < 90)).map((t) => {
    const c = construcoes.torres.find((x) => x.id === t.id);
    return t.caida ? { topo: { x: c.pos[0], y: c.y + 3.2, z: c.pos[1] } } : c;
  });

  // ---------- vaga-lumes ----------
  const NV = pesado ? 500 : 260;
  const vagalumes = pontos({ n: NV, aditivo: true, cor: '#d9ff7a' }); g.add(vagalumes);
  const vl = [];
  for (let i = 0; vl.length < NV && i < NV * 20; i++) {
    const x = (r() * 2 - 1) * R, z = (r() * 2 - 1) * R;
    if (amostrar(campos.selva, x, z) < 0.3 && amostrar(campos.dTrilha, x, z) > 3) continue;
    vl.push({ x, z, y: altura(x, z) + 0.6 + r() * 2.2, f: r() * 10, eles: ladoDe(x, z) > 0 });
  }

  // ---------- pássaros ----------
  const asa = new THREE.BufferGeometry();
  asa.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.35, -1.1, 0.25, -0.1, 0, 0, -0.25, 0, 0, 0.35, 1.1, 0.25, -0.1, 0, 0, -0.25], 3));
  asa.computeVertexNormals();
  const NB = 24;
  const passaros = new THREE.InstancedMesh(asa, new THREE.MeshLambertMaterial({ color: '#efe9de', side: THREE.DoubleSide }), NB);
  passaros.frustumCulled = false; g.add(passaros);
  const bandos = [0, 1, 2].map((k) => ({ cx: (r() - 0.5) * 120, cz: (r() - 0.5) * 120, raio: 18 + r() * 22, vel: 0.12 + r() * 0.06, alt: 13 + r() * 5, fase: r() * 6 }));
  const o3 = new THREE.Object3D();

  function atualizar(dt, t, luz, camDist) {
    const escala = innerHeight * 0.9;
    fumaca.material.uniforms.uEscala.value = escala; vagalumes.material.uniforms.uEscala.value = escala;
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
    vagalumes.visible = noite > 0.05;
    if (vagalumes.visible) {
      const vp = vagalumes.geometry.attributes.position, va = vagalumes.geometry.attributes.alfa, vt = vagalumes.geometry.attributes.tam;
      vl.forEach((p, i) => {
        vp.setXYZ(i, p.x + Math.sin(t * 0.4 + p.f) * 1.5, p.y + Math.sin(t * 0.9 + p.f * 2) * 0.5, p.z + Math.cos(t * 0.33 + p.f) * 1.5);
        va.setX(i, noite * Math.max(0, Math.sin(t * 2.2 + p.f * 5)) * 0.95);
        vt.setX(i, 0.5);
      });
      vagalumes.material.uniforms.uCor.value.set(vagalumes ? '#d9ff7a' : '#d9ff7a');
      vp.needsUpdate = va.needsUpdate = vt.needsUpdate = true;
    }
    // pássaros: de dia, em roda, batendo asa
    passaros.visible = noite < 0.7;
    let i = 0;
    for (const b of bandos) for (let k = 0; k < NB / bandos.length; k++, i++) {
      const a = t * b.vel + b.fase + k * 0.12, rr = b.raio + Math.sin(k * 1.7) * 4;
      o3.position.set(b.cx + Math.cos(a) * rr + Math.sin(k) * 2, b.alt + Math.sin(t + k) * 1.2, b.cz + Math.sin(a) * rr + Math.cos(k) * 2);
      o3.rotation.set(0, -a, 0);
      o3.scale.set(0.42, 0.15 + Math.abs(Math.sin(t * 9 + k * 1.3)) * 0.7, 0.42);
      o3.updateMatrix(); passaros.setMatrixAt(i, o3.matrix);
    }
    passaros.instanceMatrix.needsUpdate = true;
  }
  return { grupo: g, atualizar };
}
