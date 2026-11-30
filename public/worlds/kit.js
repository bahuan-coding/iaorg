// Kit dos mundos: materiais, formas, partículas e efeitos prontos, para que cada mundo seja curto e
// todos tenham o mesmo acabamento (low-poly facetado, luz quente/fria, brilho só onde há significado).
// Tudo aqui é original e gerado por código: nenhum mundo depende de arquivo de arte externo.
import * as THREE from 'three';

// ---------------- materiais ----------------
/** Material facetado padrão dos mundos. */
export const fosco = (cor, o = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.88, flatShading: true, ...o });
/** Material que emite luz (cristais, runas, brasas). Não ilumina a cena: use pulsoLuz ou tocha para isso. */
export const aceso = (cor, forca = 1.6, o = {}) => new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: forca, roughness: 0.4, flatShading: true, ...o });
/** Cor pura, sem sombra nem tom de cena (feixes, telas, céu). */
export const puro = (cor, o = {}) => new THREE.MeshBasicMaterial({ color: cor, toneMapped: false, ...o });
/** Vidro, gelo e água. */
export const translucido = (cor, opacidade = 0.45, o = {}) => new THREE.MeshStandardMaterial({ color: cor, transparent: true, opacity: opacidade, roughness: 0.15, metalness: 0.1, flatShading: true, ...o });

// ---------------- formas ----------------
const sombra = (m, projeta = true) => { m.castShadow = projeta; m.receiveShadow = true; return m; };
export const caixa = (l, a, p, m) => sombra(new THREE.Mesh(new THREE.BoxGeometry(l, a, p), m));
export const cilindro = (rTopo, rBase, a, m, lados = 8) => sombra(new THREE.Mesh(new THREE.CylinderGeometry(rTopo, rBase, a, lados), m));
export const cone = (r, a, m, lados = 6) => sombra(new THREE.Mesh(new THREE.ConeGeometry(r, a, lados), m));
export const esfera = (r, m, detalhe = 1) => sombra(new THREE.Mesh(new THREE.IcosahedronGeometry(r, detalhe), m));
/** Cristal: octaedro esticado na vertical. */
export const cristal = (r, a, m) => { const c = sombra(new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), m)); c.scale.y = a / (2 * r); return c; };
export const disco = (r, m, lados = 24) => { const d = new THREE.Mesh(new THREE.CircleGeometry(r, lados), m); d.rotation.x = -Math.PI / 2; d.receiveShadow = true; return d; };
export const plano = (l, a, m) => new THREE.Mesh(new THREE.PlaneGeometry(l, a), m);
/** Posiciona e devolve o próprio objeto: em(caixa(...), x, y, z, giroY). */
export const em = (o, x = 0, y = 0, z = 0, ry = 0) => { o.position.set(x, y, z); if (ry) o.rotation.y = ry; return o; };
export const grupo = (...filhos) => { const g = new THREE.Group(); if (filhos.length) g.add(...filhos); return g; };

/** Números pseudoaleatórios repetíveis: o mesmo mundo sai igual em toda máquina. */
export function semente(s = 1) {
  let a = (s >>> 0) || 1;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Muitas cópias da mesma forma numa única chamada de desenho. itens: [{x,y,z,ry,sx,sy,sz,cor}] */
export function muitos(geometria, material, itens) {
  const mesh = new THREE.InstancedMesh(geometria, material, itens.length);
  const o = new THREE.Object3D(), c = new THREE.Color();
  itens.forEach((it, i) => {
    o.position.set(it.x || 0, it.y || 0, it.z || 0);
    o.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
    o.scale.set(it.sx ?? it.s ?? 1, it.sy ?? it.s ?? 1, it.sz ?? it.s ?? 1);
    o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
    if (it.cor) mesh.setColorAt(i, c.set(it.cor));
  });
  mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return mesh;
}

/** Placa com texto (canvas): títulos de monumento, nomes de lugar. Devolve { malha, escrever(texto) }. */
export function placa(largura, altura, { fundo = 'rgba(0,0,0,0)', cor = '#ffffff', fonte = '700 64px "Barlow Condensed", Archivo, sans-serif', px = 512 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = px; canvas.height = Math.max(32, Math.round(px * altura / largura));
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
  const malha = new THREE.Mesh(new THREE.PlaneGeometry(largura, altura), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, side: THREE.DoubleSide }));
  const escrever = (texto, sub = '') => {
    const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
    g.clearRect(0, 0, W, H);
    if (fundo !== 'rgba(0,0,0,0)') { g.fillStyle = fundo; g.fillRect(0, 0, W, H); }
    g.fillStyle = cor; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = fonte;
    let t = String(texto || '');
    while (t.length > 3 && g.measureText(t).width > W * 0.92) t = `${t.slice(0, -2).trimEnd()}…`;
    g.fillText(t, W / 2, sub ? H * 0.4 : H / 2);
    if (sub) { g.globalAlpha = 0.8; g.font = fonte.replace(/\d+px/, (m) => `${Math.round(parseInt(m, 10) * 0.5)}px`); g.fillText(String(sub), W / 2, H * 0.78); g.globalAlpha = 1; }
    tex.needsUpdate = true;
  };
  escrever('');
  return { malha, escrever, descartar: () => { tex.dispose(); malha.geometry.dispose(); malha.material.dispose(); } };
}

/** Tocha, braseiro ou vela: chama que treme. luz=true acende uma PointLight (use no máximo 6 por mundo). */
export function tocha({ cor = '#ffb347', altura = 1.6, haste = '#3a2c20', luz = false, alcance = 9, forca = 14 } = {}) {
  const g = grupo(em(cilindro(0.05, 0.07, altura, fosco(haste), 6), 0, altura / 2, 0));
  const chama = em(cone(0.14, 0.42, aceso(cor, 2.4), 5), 0, altura + 0.2, 0);
  chama.castShadow = false;
  g.add(chama);
  let ponto = null;
  if (luz) { ponto = new THREE.PointLight(cor, forca, alcance, 1.8); ponto.position.y = altura + 0.3; g.add(ponto); }
  const fase = Math.random() * 10;
  return { grupo: g, atualizar(agora) { const f = 0.85 + Math.sin(agora / 90 + fase) * 0.08 + Math.sin(agora / 37 + fase * 2) * 0.07; chama.scale.set(f, 0.8 + f * 0.35, f); if (ponto) ponto.intensity = forca * f; } };
}

// ---------------- partículas de ambiente ----------------
/** Nuvem de pontos que vaga dentro de uma caixa e reaparece do outro lado: neve, brasas, poeira mágica, vagalumes. */
export class Particulas {
  constructor({ n = 300, cor = '#ffffff', tamanho = 0.12, caixa: c = [-24, 0, -17, 24, 14, 17], vel = [0, -0.6, 0], espalha = 0.3, opacidade = 0.8, aditivo = false, semente: s = 7 } = {}) {
    this.c = c; this.vel = vel; this.espalha = espalha; this.n = n;
    const r = semente(s);
    const pos = new Float32Array(n * 3);
    this.fase = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = c[0] + r() * (c[3] - c[0]); pos[i * 3 + 1] = c[1] + r() * (c[4] - c[1]); pos[i * 3 + 2] = c[2] + r() * (c[5] - c[2]);
      this.fase[i] = r() * 100;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.pontos = new THREE.Points(geo, new THREE.PointsMaterial({ color: cor, size: tamanho, transparent: true, opacity: opacidade, depthWrite: false, sizeAttenuation: true, blending: aditivo ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: !aditivo }));
    this.pontos.frustumCulled = false;
  }
  get objeto() { return this.pontos; }
  atualizar(dt, agora) {
    const a = this.pontos.geometry.attributes.position, p = a.array, c = this.c, t = agora / 1000;
    for (let i = 0; i < this.n; i++) {
      const j = i * 3, f = this.fase[i];
      p[j] += (this.vel[0] + Math.sin(t * 0.7 + f) * this.espalha) * dt;
      p[j + 1] += (this.vel[1] + Math.sin(t * 0.9 + f * 1.3) * this.espalha * 0.4) * dt;
      p[j + 2] += (this.vel[2] + Math.cos(t * 0.6 + f) * this.espalha) * dt;
      for (let k = 0; k < 3; k++) { const lo = c[k], hi = c[k + 3]; if (p[j + k] < lo) p[j + k] += hi - lo; else if (p[j + k] > hi) p[j + k] -= hi - lo; }
    }
    a.needsUpdate = true;
  }
  descartar() { this.pontos.geometry.dispose(); this.pontos.material.dispose(); }
}

// ---------------- efeitos de evento (commit, teste, entrega…) ----------------
const GEO = {
  esfera: new THREE.IcosahedronGeometry(1, 1),
  lasca: new THREE.TetrahedronGeometry(1, 0),
  anel: new THREE.RingGeometry(0.82, 1, 40),
  feixe: new THREE.CylinderGeometry(1, 1, 1, 8, 1, true),
};
const suave = (t) => t * t * (3 - 2 * t);
const v3 = (p) => (p?.isVector3 ? p.clone() : new THREE.Vector3(p?.x || 0, p?.y || 0, p?.z || 0));

/**
 * Efeitos passageiros com tempo de vida. Um por mundo: `const fx = new Efeitos(grupoDoMundo)`.
 * Chame fx.atualizar(dt) todo quadro. Tudo se remove sozinho; no máximo `limite` objetos vivos.
 * `reduzido: true` (prefers-reduced-motion) troca voos e explosões por brilhos curtos, sem movimento.
 */
export class Efeitos {
  constructor(pai, { limite = 260, luzes = 4, reduzido = false } = {}) {
    this.pai = pai; this.vivos = []; this.fila = []; this.limite = limite; this.reduzido = reduzido; this.t = 0;
    this.luzes = Array.from({ length: luzes }, () => { const l = new THREE.PointLight('#ffffff', 0, 12, 1.8); l.visible = false; pai.add(l); return { l, ate: 0, de: 0, forca: 0 }; });
  }
  _novo(geo, mat, vida, passo, fim) {
    if (this.vivos.length >= this.limite) { const velho = this.vivos.shift(); this._tirar(velho); }
    const m = new THREE.Mesh(geo, mat); m.castShadow = false; m.frustumCulled = false;
    this.pai.add(m);
    const e = { m, vida, idade: 0, passo, fim };
    this.vivos.push(e);
    return e;
  }
  _tirar(e) { this.pai.remove(e.m); e.m.material.dispose(); if (e.proprio) e.m.geometry.dispose(); }

  /** Roda fn depois de `seg` segundos (para montar coreografias em sequência). */
  depois(seg, fn) { this.fila.push({ em: this.t + seg, fn }); return this; }
  /** Sequência: fx.roteiro([[0, f1], [0.4, f2], [1.2, f3]]) — tempos em segundos a partir de agora. */
  roteiro(passos) { for (const [seg, fn] of passos) this.depois(seg, fn); return this; }

  /** Anel que se abre no chão (ou em `y`). */
  anel(pos, { cor = '#ffffff', de = 0.3, ate = 3, dur = 0.9, y = 0.06, opacidade = 0.9 } = {}) {
    const p = v3(pos);
    const e = this._novo(GEO.anel, puro(cor, { transparent: true, opacity: opacidade, depthWrite: false, side: THREE.DoubleSide }), this.reduzido ? dur * 0.6 : dur, (k) => {
      const s = this.reduzido ? ate * 0.6 : de + (ate - de) * suave(k);
      e.m.scale.setScalar(s); e.m.material.opacity = opacidade * (1 - k);
    });
    e.m.rotation.x = -Math.PI / 2; e.m.position.set(p.x, y, p.z);
    return e;
  }
  /** Coluna de luz que sobe do ponto e some. */
  coluna(pos, { cor = '#ffffff', altura = 9, raio = 0.5, dur = 1.2, opacidade = 0.55 } = {}) {
    const p = v3(pos);
    const e = this._novo(GEO.feixe, puro(cor, { transparent: true, opacity: opacidade, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), dur, (k) => {
      const sobe = this.reduzido ? 1 : Math.min(1, k * 4);
      e.m.scale.set(raio * (1 - k * 0.5), altura * sobe, raio * (1 - k * 0.5));
      e.m.position.set(p.x, p.y + (altura * sobe) / 2, p.z);
      e.m.material.opacity = opacidade * (1 - k) * (1 - k);
    });
    return e;
  }
  /** Feixe reto entre dois pontos (raio, fio de mana, mira). */
  feixe(de, para, { cor = '#ffffff', largura = 0.07, dur = 0.5, opacidade = 0.9 } = {}) {
    const a = v3(de), b = v3(para), meio = a.clone().add(b).multiplyScalar(0.5), comp = a.distanceTo(b);
    const e = this._novo(GEO.feixe, puro(cor, { transparent: true, opacity: opacidade, depthWrite: false, blending: THREE.AdditiveBlending }), dur, (k) => {
      e.m.scale.set(largura * (1 - k * 0.6), comp, largura * (1 - k * 0.6)); e.m.material.opacity = opacidade * (1 - k);
    });
    e.m.position.copy(meio);
    e.m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    return e;
  }
  /** Bola que voa de um ponto a outro em arco, deixando rastro; chama aoChegar(pos) no fim. */
  projetil(de, para, { cor = '#ffffff', raio = 0.16, dur = 1.1, arco = 3, rastro = true, aoChegar = null } = {}) {
    const a = v3(de), b = v3(para);
    if (this.reduzido) { this.brilho(b, { cor, raio: raio * 2.5, dur: 0.5 }); if (aoChegar) this.depois(0.05, () => aoChegar(b)); return null; }
    let ultimo = 0;
    const e = this._novo(GEO.esfera, puro(cor), dur, (k) => {
      const q = suave(k);
      e.m.position.lerpVectors(a, b, q); e.m.position.y += Math.sin(q * Math.PI) * arco;
      e.m.scale.setScalar(raio * (1 + Math.sin(k * 30) * 0.12));
      if (rastro && k - ultimo > 0.035) { ultimo = k; this.brilho(e.m.position, { cor, raio: raio * 0.7, dur: 0.35 }); }
    }, () => { if (aoChegar) aoChegar(b); });
    return e;
  }
  /** Ponto de luz que cresce e some (faísca, rastro, impacto pequeno). */
  brilho(pos, { cor = '#ffffff', raio = 0.3, dur = 0.5, opacidade = 0.95 } = {}) {
    const p = v3(pos);
    const e = this._novo(GEO.esfera, puro(cor, { transparent: true, opacity: opacidade, depthWrite: false, blending: THREE.AdditiveBlending }), dur, (k) => {
      e.m.scale.setScalar(raio * (0.6 + k * 0.8)); e.m.material.opacity = opacidade * (1 - k);
    });
    e.m.position.copy(p);
    return e;
  }
  /** Lascas que saltam do ponto e caem (gelo quebrando, faíscas de forja, páginas). */
  estilhacos(pos, { cor = '#ffffff', n = 14, forca = 4, dur = 1.1, gravidade = 9, tamanho = 0.09, sobe = 1 } = {}) {
    const p = v3(pos);
    if (this.reduzido) { this.brilho(p, { cor, raio: 0.6, dur: 0.5 }); return; }
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2, f = forca * (0.4 + Math.random() * 0.6);
      const vel = new THREE.Vector3(Math.cos(ang) * f, (1.5 + Math.random() * 3) * sobe, Math.sin(ang) * f);
      const giro = new THREE.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8);
      const e = this._novo(GEO.lasca, puro(cor, { transparent: true, opacity: 1 }), dur * (0.7 + Math.random() * 0.5), (k, dt) => {
        vel.y -= gravidade * dt; e.m.position.addScaledVector(vel, dt);
        if (e.m.position.y < 0.05) { e.m.position.y = 0.05; vel.y *= -0.35; vel.x *= 0.6; vel.z *= 0.6; }
        e.m.rotation.x += giro.x * dt; e.m.rotation.y += giro.y * dt; e.m.material.opacity = 1 - k * k;
      });
      e.m.position.copy(p); e.m.scale.setScalar(tamanho * (0.6 + Math.random() * 0.9));
    }
  }
  /** Orbes girando em volta de um ponto vivo (passe um Vector3 que se move ou uma função que devolve um). */
  orbitas(alvo, { cor = '#ffffff', n = 3, raio = 0.9, altura = 1.4, dur = 2.5, tamanho = 0.09, voltas = 2 } = {}) {
    const onde = typeof alvo === 'function' ? alvo : () => alvo;
    for (let i = 0; i < n; i++) {
      const fase = (i / n) * Math.PI * 2;
      const e = this._novo(GEO.esfera, puro(cor, { transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false }), dur, (k) => {
        const c = onde(), ang = fase + (this.reduzido ? 0 : k * Math.PI * 2 * voltas);
        e.m.position.set(c.x + Math.cos(ang) * raio, (c.y || 0) + altura + Math.sin(k * Math.PI * 4 + fase) * 0.15, c.z + Math.sin(ang) * raio);
        e.m.scale.setScalar(tamanho); e.m.material.opacity = Math.sin(k * Math.PI);
      });
    }
  }
  /** Símbolo ou palavra curta que sobe e some (ex.: "feat", "✓", uma runa). */
  glifo(pos, texto, { cor = '#ffffff', dur = 1.6, sobe = 1.6, tamanho = 0.7 } = {}) {
    const p = v3(pos);
    const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 128;
    const g = canvas.getContext('2d');
    g.font = '800 84px "Barlow Condensed", Archivo, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 10; g.fillStyle = cor; g.fillText(String(texto).slice(0, 8), 128, 68);
    const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
    if (this.vivos.length >= this.limite) this._tirar(this.vivos.shift());
    const sp = new THREE.Sprite(mat); sp.scale.set(tamanho * 2, tamanho, 1); sp.position.copy(p);
    this.pai.add(sp);
    const e = { m: sp, vida: dur, idade: 0, passo: (k) => { sp.position.y = p.y + (this.reduzido ? 0.3 : sobe * suave(k)); mat.opacity = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85; }, fim: () => tex.dispose(), sprite: true };
    this.vivos.push(e);
    return e;
  }
  /** Clarão de luz de verdade no ponto (ilumina o cenário). Há poucas luzes: use nos momentos fortes. */
  pulsoLuz(pos, { cor = '#ffffff', forca = 40, dur = 0.8, alcance = 12 } = {}) {
    const p = v3(pos);
    const livre = this.luzes.find((x) => x.ate <= this.t) || this.luzes.reduce((a, b) => (a.ate < b.ate ? a : b));
    livre.l.color.set(cor); livre.l.position.set(p.x, Math.max(p.y, 0.6), p.z); livre.l.distance = alcance; livre.l.visible = true;
    livre.de = this.t; livre.ate = this.t + dur; livre.forca = forca;
  }
  /** Objeto 3D qualquer com vida curta (ex.: um livro que voa). passo(k, dt, objeto) roda todo quadro, k de 0 a 1. */
  objeto(obj, dur, passo, fim) {
    if (this.vivos.length >= this.limite) this._tirar(this.vivos.shift());
    this.pai.add(obj);
    const e = { m: obj, vida: dur, idade: 0, passo: (k, dt) => passo?.(k, dt, obj), fim, livre: true };
    this.vivos.push(e);
    return e;
  }

  atualizar(dt) {
    this.t += dt;
    if (this.fila.length) {
      const agora = this.fila.filter((f) => f.em <= this.t);
      if (agora.length) { this.fila = this.fila.filter((f) => f.em > this.t); for (const f of agora) { try { f.fn(); } catch (err) { console.warn('[mundo] efeito', err); } } }
    }
    for (let i = this.vivos.length - 1; i >= 0; i--) {
      const e = this.vivos[i];
      e.idade += dt;
      const k = Math.min(1, e.idade / e.vida);
      try { e.passo?.(k, dt); } catch (err) { console.warn('[mundo] efeito', err); e.idade = e.vida; }
      if (e.idade >= e.vida) {
        this.vivos.splice(i, 1);
        try { e.fim?.(); } catch (err) { console.warn('[mundo] efeito', err); }
        if (e.sprite) { this.pai.remove(e.m); e.m.material.dispose(); } else if (e.livre) this.pai.remove(e.m); else this._tirar(e);
      }
    }
    for (const x of this.luzes) {
      if (!x.l.visible) continue;
      const k = (this.t - x.de) / Math.max(0.01, x.ate - x.de);
      if (k >= 1) { x.l.visible = false; x.l.intensity = 0; } else x.l.intensity = x.forca * Math.sin(Math.min(1, k * 4) * Math.PI / 2) * (1 - k);
    }
  }
  descartar() {
    for (const e of this.vivos) { if (e.sprite) { this.pai.remove(e.m); e.m.material.map?.dispose(); e.m.material.dispose(); } else if (e.livre) this.pai.remove(e.m); else this._tirar(e); }
    this.vivos = []; this.fila = [];
    for (const x of this.luzes) this.pai.remove(x.l);
  }
}

/** Libera geometrias, materiais e texturas de tudo que está dentro do grupo. */
export function descartarGrupo(g) {
  const fixas = new Set(Object.values(GEO));
  g.traverse((o) => {
    if (o.geometry && !fixas.has(o.geometry)) o.geometry.dispose();
    for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); }
  });
  g.removeFromParent();
}

export { THREE, suave };
