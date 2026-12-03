// O Guardião do rio: criatura nossa, feita por código. Um colosso de seixos do leito, empilhados e presos por
// veios de brasa, com musgo nos ombros e a água escorrendo; a cabeça é uma laje chata com duas brasas por olhos.
// Três vezes a altura de um herói. Não lembra criatura de jogo nenhum: não tem casco, bico, cauda nem asas; é
// pedra de rio que acorda quando o trabalho pega fogo (incidente) ou é auditado.
//
// Lances: guardiao_surge { cova } → a água recua da cova, o chão racha em brasa, o céu sobre a cova escurece e ele
// sobe do leito; enquanto a partida o mantém aberto, ocupa a cova e bate no chão (onda de choque) contra os heróis
// que a partida mandou para lá; guardiao_vencido { cova } → as brasas apagam, ele desmorona em seixos e afunda.
import * as THREE from 'three';
import { COVAS } from '../planta.js';
import { semente, suave } from './comum.js';
import { anunciar } from './anuncio.js';

const ALTURA = 12.5;

function seixo(r, sx, sy, sz, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mat);
  m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true;
  return m;
}

function montarCorpo(rnd) {
  const pedra = new THREE.MeshStandardMaterial({ color: '#56656c', roughness: 0.75, metalness: 0.05, flatShading: true });
  const pedraClara = new THREE.MeshStandardMaterial({ color: '#7d8b8c', roughness: 0.8, flatShading: true });
  const musgo = new THREE.MeshStandardMaterial({ color: '#4f8a3c', roughness: 0.95, flatShading: true });
  const brasa = new THREE.MeshStandardMaterial({ color: '#ff7a1e', emissive: '#ff5a00', emissiveIntensity: 1.6, roughness: 0.6, toneMapped: false });
  const olho = new THREE.MeshBasicMaterial({ color: '#ffd04a', toneMapped: false });
  const raiz = new THREE.Group();
  const corpo = new THREE.Group(); raiz.add(corpo);
  // quadril e pernas curtas e grossas
  const quadril = seixo(1.6, 1.25, 0.8, 1.0, pedra, 0, 2.6, 0); corpo.add(quadril);
  const pernas = [];
  for (const s of [-1, 1]) {
    const perna = new THREE.Group(); perna.position.set(s * 1.25, 2.4, 0);
    perna.add(seixo(1.0, 0.95, 1.2, 0.95, pedra, 0, -0.9, 0), seixo(1.05, 1.15, 0.65, 1.3, pedraClara, 0, -2.0, 0.25));
    corpo.add(perna); pernas.push(perna);
  }
  // tronco: um seixo grande inclinado para a frente, com a corcunda de seixos menores
  const tronco = new THREE.Group(); tronco.position.set(0, 3.3, 0); corpo.add(tronco);
  tronco.add(seixo(2.2, 1.25, 1.05, 0.95, pedra, 0, 1.9, 0.1));
  for (let k = 0; k < 6; k++) tronco.add(seixo(0.7 + rnd() * 0.4, 1, 0.8, 1, k % 2 ? pedraClara : pedra, (rnd() - 0.5) * 2.4, 2.4 + rnd() * 1.4, -1.3 - rnd() * 0.5));
  // musgo nos ombros e nas costas
  for (const s of [-1, 1]) tronco.add(seixo(0.75, 1.2, 0.35, 0.9, musgo, s * 2.1, 3.6, -0.4));
  tronco.add(seixo(0.6, 1.3, 0.3, 0.8, musgo, 0, 3.7, -1.4));
  // veios de brasa: costuras acesas que prendem os seixos (pulsam com a respiração)
  const veios = [];
  for (let k = 0; k < 16; k++) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.0 + rnd() * 1.3, 0.22), brasa);
    const a = (k / 16) * Math.PI * 2;
    v.position.set(Math.sin(a) * 2.35, 1.3 + rnd() * 1.6, Math.cos(a) * 1.9); v.rotation.set(rnd() - 0.5, a, (rnd() - 0.5) * 1.2);
    tronco.add(v); veios.push(v);
  }
  // cabeça: laje chata, baixa entre os ombros, com duas brasas por olhos e um queixo de seixo
  const cabeca = new THREE.Group(); cabeca.position.set(0, 3.7, 1.05); tronco.add(cabeca);
  cabeca.add(seixo(1.0, 1.35, 0.55, 1.05, pedraClara, 0, 0.15, 0.2), seixo(0.7, 1.1, 0.55, 0.8, pedra, 0, -0.45, 0.45));
  for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), olho); o.position.set(s * 0.48, 0.12, 1.12); o.scale.set(1.8, 0.9, 0.8); cabeca.add(o); }
  // braços longos: ombro, antebraço e o punho, um seixo pesado (o golpe é de cima para baixo, no chão)
  const bracos = [];
  for (const s of [-1, 1]) {
    const ombro = new THREE.Group(); ombro.position.set(s * 2.55, 3.1, 0.2); tronco.add(ombro);
    ombro.add(seixo(0.95, 1, 1, 1, pedraClara, 0, 0, 0));
    const ante = new THREE.Group(); ante.position.set(s * 0.35, -1.5, 0.3); ombro.add(ante);
    ante.add(seixo(0.75, 0.85, 1.6, 0.85, pedra, 0, 0, 0));
    const punho = seixo(1.15, 1.1, 1.0, 1.15, pedra, 0, -1.9, 0.2); ante.add(punho);
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.3, 0.14), brasa); v.position.set(s * 0.6, 0, 0.5); ante.add(v); veios.push(v);
    bracos.push({ ombro, ante, punho, s });
  }
  raiz.scale.setScalar(ALTURA / 8.3);
  return { raiz, corpo, tronco, cabeca, bracos, pernas, veios, brasa, olho };
}

export async function instalar(arena, pecas) {
  const { cena, alturaEm } = arena;
  const rnd = semente(57);
  const reduzido = arena.reduzido;
  const g = new THREE.Group(); g.name = 'elenco-guardiao'; cena.add(g);
  const vivos = new Map(); // cova → guardião na tela
  const camada = document.querySelector('.rotulos') || (() => { const c = document.createElement('div'); c.className = 'rotulos'; document.body.appendChild(c); return c; })();

  // o chão da cova quando a água recua: lama clara e fendas de brasa em raios
  const texLama = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, 'rgba(120,104,78,1)'); gr.addColorStop(0.7, 'rgba(110,96,72,0.9)'); gr.addColorStop(1, 'rgba(90,80,60,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const texSombra = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 10, 64, 64, 64); gr.addColorStop(0, 'rgba(8,10,24,0.7)'); gr.addColorStop(0.6, 'rgba(8,10,24,0.5)'); gr.addColorStop(1, 'rgba(8,10,24,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const planoChao = new THREE.PlaneGeometry(1, 1); planoChao.rotateX(-Math.PI / 2);
  // rodada 2: a barra grande no topo da tela, com o nome, enquanto ele está de pé (e esvaziando na queda)
  const topo = document.createElement('div'); topo.className = 'chefe-topo';
  topo.innerHTML = '<span class="nome">Guardião do rio <small></small></span><span class="barra"><i></i><b></b></span>';
  document.body.appendChild(topo);
  const topoBarra = topo.querySelector('b'), topoRastro = topo.querySelector('i'), topoSub = topo.querySelector('small');

  function criar(cova, imediato) {
    const C = COVAS.find((k) => k.lado === cova); if (!C) return null;
    const [cx, cz] = C.pos, y0 = Math.max(alturaEm(cx, cz), arena.planta.AGUA);
    const B = montarCorpo(rnd);
    B.raiz.position.set(cx, y0, cz);
    // vira para o meio do mapa (de frente para quem chega pelas rotas)
    B.raiz.rotation.y = Math.atan2(-cx, -cz);
    const lama = new THREE.Mesh(planoChao, new THREE.MeshBasicMaterial({ map: texLama, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
    lama.position.set(cx, y0 + 0.25, cz); lama.renderOrder = 2;
    const sombra = new THREE.Mesh(planoChao, new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false, toneMapped: false }));
    sombra.position.set(cx, y0 + 0.6, cz); sombra.renderOrder = 3;
    // fendas de brasa em raios, do pé dele para fora
    const fendas = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.12, 0.22), B.brasa, 14);
    const o3 = new THREE.Object3D();
    const raios = Array.from({ length: 14 }, (_, k) => ({ a: (k / 14) * 6.28 + rnd() * 0.3, l: 3 + rnd() * 4, d: 2.2 + rnd() * 1.2 }));
    fendas.frustumCulled = false;
    // nuvem sobre a cova: um disco escuro alto que gira devagar (o céu fecha ali)
    const nuvem = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color: '#1a1c30', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    nuvem.rotation.x = -Math.PI / 2; nuvem.position.set(cx, y0 + 34, cz); nuvem.renderOrder = 8;
    // onda de choque do golpe (anel no chão)
    const onda = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 40), new THREE.MeshBasicMaterial({ color: '#ffb050', transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
    onda.rotation.x = -Math.PI / 2; onda.position.set(cx, y0 + 0.5, cz); onda.renderOrder = 6;
    g.add(B.raiz, lama, sombra, fendas, nuvem, onda);
    const el = document.createElement('div'); el.className = 'rotulo chefe'; el.innerHTML = '<span class="nome">Guardião do rio</span><i class="barra"><b></b></i>'; camada.appendChild(el);
    const G = { cova, C, B, lama, sombra, fendas, raios, nuvem, onda, el, x: cx, z: cz, y0, t: imediato ? 99 : 0, golpe: imediato ? 2 : 4.2, vida: 1, caindo: null, pedacos: null, o3 };
    vivos.set(cova, G);
    if (!imediato) anunciar('O Guardião do rio desperta', { sub: cova === 'nos' ? 'na cova do nosso lado (incidente)' : 'na cova do lado deles (auditoria)', cor: '#ff9a3a' });
    return G;
  }
  function vencer(G) {
    if (G.caindo != null) return;
    G.caindo = 0; G.cambaleia = 0;
    // rodada 2: a queda dura 3,6 s e a tela inteira percebe: ele cambaleia (0,9 s, as brasas fulguram), a câmera
    // treme e desacelera um instante, a barra do topo se esvazia, e só então ele se desfaz em seixos
    arena.cameraLenta?.(0.5, 1.1); arena.tremer?.(0.7, 1.4);
    topo.classList.add('cai'); topoSub.textContent = 'vencido';
    arena.elencoEvento?.({ tipo: 'guardiao_cai', x: G.x + 1.6, z: G.z - 0.8, prioridade: 4.6, dur: 5, zoom: 5.4 });
  }
  function desmoronar(G) {
    // o corpo se desfaz: cada seixo vira um pedaço solto que cai e rola
    const pedacos = [];
    G.B.raiz.updateMatrixWorld(true);
    G.B.raiz.traverse((o) => { if (o.isMesh) { const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); o.matrixWorld.decompose(p, q, s); pedacos.push({ o, p, q, s, vx: (p.x - G.x) * 0.9 + (rnd() - 0.5) * 3, vy: 2 + rnd() * 4, vz: (p.z - G.z) * 0.9 + (rnd() - 0.5) * 3, w: (rnd() - 0.5) * 6 }); } });
    for (const pd of pedacos) { G.B.raiz.remove(pd.o); pd.o.parent?.remove(pd.o); g.add(pd.o); pd.o.position.copy(pd.p); pd.o.quaternion.copy(pd.q); pd.o.scale.copy(pd.s); }
    G.pedacos = pedacos;
    arena.tremer?.(1.1, 0.9);
    anunciar('O Guardião do rio foi vencido', { sub: G.cova === 'nos' ? 'incidente fechado' : 'auditoria fechada', cor: '#7fe0ff', grande: true, seg: 3.4 });
  }
  function remover(G) { if (vivos.size <= 1) { topo.classList.remove('vivo', 'cai'); document.body.classList.remove('chefe-vivo'); } for (const o of [G.B.raiz, G.lama, G.sombra, G.fendas, G.nuvem, G.onda, ...(G.pedacos || []).map((p) => p.o)]) g.remove(o); G.el.remove(); vivos.delete(G.cova); }

  const desliga = [];
  desliga.push(arena.aoLance((l) => {
    // (rodada 1 das ações) no episódio, a auditoria é a Lente no Tribunal (acoes.js), e o colosso do lado deles não sobe
    // (segunda entrada) e o incidente é o Apagão, na Fonte (acoes2.js): no episódio, o colosso não sobe em cova nenhuma
    if (l.tipo === 'guardiao_surge' && pecas.acoes?.episodio) return;
    if (l.tipo === 'guardiao_surge') { if (!vivos.has(l.cova)) criar(l.cova, false); }
    if (l.tipo === 'guardiao_vencido') { const G = vivos.get(l.cova); if (G) vencer(G); }
  }));
  const sincronizar = (ret) => { for (const gu of ret?.guardiao || []) if (gu && !vivos.has(gu.cova) && !pecas.acoes?.episodio) criar(gu.cova, true); };
  desliga.push(arena.aoReinicio((ret) => { for (const G of [...vivos.values()]) remover(G); sincronizar(ret); }));
  sincronizar(arena.retrato());

  const v = new THREE.Vector3(), cam = arena.camera.cam;
  function atualizar(dt, t) {
    const herois = pecas.herois?.herois;
    for (const G of [...vivos.values()]) {
      G.t += dt;
      const B = G.B, sobe = Math.min(1, G.t / 2.6), ss = sobe * sobe * (3 - 2 * sobe);
      // a água recua e o chão racha (0 a 1,5 s), o céu fecha (0 a 2 s), ele sobe do leito (0 a 2,6 s, tremendo)
      const kc = G.caindo != null ? Math.max(0, 1 - G.caindo / 3) : 1;
      G.lama.scale.setScalar(19 * Math.min(1, G.t / 1.5) * (0.4 + 0.6 * kc));
      G.sombra.scale.setScalar(34 * Math.min(1, G.t / 2) * kc);
      G.nuvem.scale.setScalar(26 * Math.min(1, G.t / 2)); G.nuvem.rotation.z = t * 0.05; G.nuvem.material.opacity = 0; G.nuvem.visible = false;
      let nf = 0;
      for (const r of G.raios) {
        const l = r.l * Math.min(1, G.t / 1.2) * kc; if (l < 0.05) continue;
        G.o3.position.set(G.x + Math.cos(r.a) * (r.d + l / 2), G.y0 + 0.32, G.z + Math.sin(r.a) * (r.d + l / 2)); G.o3.rotation.set(0, -r.a, 0); G.o3.scale.set(l, 1, 1); G.o3.updateMatrix(); G.fendas.setMatrixAt(nf++, G.o3.matrix);
      }
      G.fendas.count = nf; G.fendas.instanceMatrix.needsUpdate = true;
      const pulso = 0.5 + 0.5 * Math.sin(t * 2.2);
      B.brasa.emissiveIntensity = (1.1 + 0.9 * pulso) * kc;
      if (G.caindo == null) {
        const tremor = sobe < 1 && !reduzido ? Math.sin(G.t * 40) * 0.12 : 0;
        B.raiz.position.set(G.x + tremor, G.y0 - (1 - ss) * 10, G.z);
        // o tranco quando um herói acerta: o tronco recua um pouco e volta
        G.tranco = Math.max(0, (G.tranco || 0) - dt * 3);
        B.tronco.position.y = 3.3 + Math.sin(t * 1.4) * 0.12;
        B.tronco.rotation.x = 0.18 + Math.sin(t * 1.4) * 0.03 - G.tranco * 0.16;
        // o golpe (rodada 2: lê de relance): ergue o braço devagar (1,1 s, o punho brilha), desce seco (0,18 s),
        // bate no chão (anel de choque e lascas), quem está perto recua; volta e espera. Um a cada 4,2 s.
        const ret = arena.retrato(), gu = ret?.guardiao?.find((x) => x && x.cova === G.cova);
        const perto = herois ? [...herois.values()].filter((H) => H.y != null && Math.hypot(H.x - G.x, H.z - G.z) < 14) : [];
        const temHeroi = gu && gu.herois.length > 0 && perto.length > 0;
        if (sobe >= 1) G.golpe -= dt;
        if (G.golpe <= 0 && temHeroi) { G.golpe = 4.2; G.ladoG = (G.ladoG ?? 0) ^ 1; G.bateu = false; }
        const ciclo = 4.2 - G.golpe; // 0 a 4,2
        const ERGUE = 1.1, DESCE = 0.18;
        const ergue = ciclo < ERGUE ? suave(0, 1, ciclo / ERGUE) : ciclo < ERGUE + DESCE ? 1 - (ciclo - ERGUE) / DESCE : ciclo < ERGUE + DESCE + 0.5 ? 0 : 0;
        const pos = ciclo >= ERGUE && ciclo < ERGUE + DESCE + 0.5 ? 1 : 0; // o braço no chão depois da batida
        B.bracos.forEach((b, i) => {
          const ativo = i === (G.ladoG ?? 0) && G.golpe > 0;
          b.ombro.rotation.x = ativo ? -2.5 * ergue + 0.55 * pos : 0.15 + Math.sin(t * 1.4 + i) * 0.08;
          b.ante.rotation.x = ativo ? -0.7 * ergue : -0.1;
        });
        // o tronco acompanha: inclina para trás ao erguer e para a frente na batida
        B.tronco.rotation.x += G.golpe > 0 ? -0.22 * ergue + 0.25 * pos : 0;
        B.brasa.emissiveIntensity *= 1 + ergue * 0.8;
        if (!G.bateu && temHeroi && ciclo >= ERGUE + DESCE) {
          G.bateu = true; G.ondaT = 0;
          const ry = B.raiz.rotation.y, bx = G.x + Math.sin(ry) * 4.5, bz = G.z + Math.cos(ry) * 4.5;
          G.ondaX = bx; G.ondaZ = bz;
          pecas.tropas?.soltar(bx, G.y0 + 0.6, bz, 16, '#ffb050', 7, 0.3, 0.8);
          pecas.tropas?.soltar(bx, G.y0 + 0.6, bz, 10, '#8f8a80', 6, 0.4, 0.9);
          pecas.tropas?.brilho?.(bx, G.y0 + 1, bz, 7, '#ffb050', 0.5);
          arena.tremer?.(0.35, 0.35);
          // quem está perto do punho recua (o golpe pega): empurrão para longe dele, com o gesto de levar o golpe
          for (const H of perto) { const dx = H.x - bx, dz = H.z - bz, d = Math.hypot(dx, dz) || 1; if (d < 9) pecas.herois?.empurrar?.(H, dx / d * 6, dz / d * 6, 0.5); }
          G.vida = Math.max(0.2, G.vida - 0.02);
        }
        if (G.ondaT != null) { G.ondaT += dt; const k = G.ondaT / 0.8; G.onda.position.set(G.ondaX, G.y0 + 0.5, G.ondaZ); G.onda.scale.setScalar(1.5 + k * 13); G.onda.material.opacity = Math.max(0, 0.85 * (1 - k)); if (k >= 1) G.ondaT = null; }
        // os heróis batem: cada golpe dele (herois.js marca H.golpeou) tira um pouco da barra e faz o tranco
        for (const H of perto) if (H.golpeou) { H.golpeou = false; G.tranco = 1; G.vida = Math.max(0.2, G.vida - 0.012); pecas.tropas?.soltar(G.x + (H.x - G.x) * 0.35, G.y0 + 3 + rnd() * 3, G.z + (H.z - G.z) * 0.35, 6, '#ffe6a8', 3.5, 0.2, 0.45); pecas.tropas?.brilho?.(G.x + (H.x - G.x) * 0.35, G.y0 + 4, G.z + (H.z - G.z) * 0.35, 2.6, '#ffe6a8', 0.3); }
        // a câmera fica na cova enquanto ele está de pé (o diretor só sai para o Núcleo)
        // rodada 3: a câmera mira o corpo dele (no centro do quadro), com os heróis em leque abaixo
        if (G.t > 0.2 && t - (G.pediuCam ?? -9) > 1) { G.pediuCam = t; arena.elencoEvento?.({ tipo: 'guardiao', x: G.x + 1.6, z: G.z - 0.8, prioridade: 4.5, dur: 4, zoom: 5.8 }); }
      } else if (!G.pedacos) {
        // cambaleia: inclina para trás e para o lado, as brasas fulguram e os olhos piscam; depois desmorona
        G.caindo += dt;
        const k = Math.min(1, G.caindo / 0.9);
        B.raiz.rotation.z = Math.sin(k * 1.6) * 0.22; B.tronco.rotation.x = 0.18 - 0.5 * k;
        B.raiz.position.y = G.y0 - k * 0.8;
        B.brasa.emissiveIntensity = 1.8 + 2.2 * Math.sin(k * Math.PI);
        B.olho.color.set('#ffd04a').multiplyScalar(0.4 + 0.6 * Math.abs(Math.sin(G.caindo * 9)));
        G.onda.material.opacity = 0;
        if (k >= 1) { desmoronar(G); G.caindo = 0.9; }
      } else {
        G.caindo += dt;
        for (const pd of G.pedacos) {
          pd.vy -= 16 * dt; pd.o.position.x += pd.vx * dt; pd.o.position.y += pd.vy * dt; pd.o.position.z += pd.vz * dt;
          const chao = G.y0 - Math.max(0, G.caindo - 2.6) * 2.5 + 0.4;
          if (pd.o.position.y < chao) { pd.o.position.y = chao; pd.vy = Math.abs(pd.vy) * 0.2; pd.vx *= 0.6; pd.vz *= 0.6; }
          pd.o.rotation.x += pd.w * dt * (pd.vy > 0.5 ? 1 : 0.2);
        }
        const kk = G.caindo - 0.9;
        B.olho.color.set('#ffd04a').multiplyScalar(Math.max(0, 1 - kk));
        if (kk < 1.2) { G.onda.position.set(G.x, G.y0 + 0.5, G.z); G.onda.scale.setScalar(2 + kk * 30); G.onda.material.opacity = 0.7 * (1 - kk / 1.2); G.onda.material.color.set('#7fe0ff'); }
        else G.onda.material.opacity = 0;
        if (G.caindo > 3.9) { remover(G); continue; }
      }
      // a placa do chefe: nome e barra, sobre ele
      v.set(G.x, G.y0 + ALTURA + 2.2, G.z).project(cam);
      const vis = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 && G.t > 1 && G.caindo == null;
      G.el.style.display = vis ? '' : 'none';
      if (vis) { G.el.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px, ${((1 - v.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%, -100%)`; G.el.lastChild.firstChild.style.width = `${Math.round(G.vida * 100)}%`; }
      // a barra grande do topo: a do primeiro Guardião de pé; na queda, esvazia
      if (G === [...vivos.values()][0] && G.t > 1) {
        const vida = G.caindo == null ? G.vida : Math.max(0, G.vida * (1 - G.caindo / 0.9));
        topo.classList.add('vivo'); document.body.classList.add('chefe-vivo');
        if (G.caindo == null) topoSub.textContent = `${G.cova === 'nos' ? 'incidente' : 'auditoria'} · ${(arena.retrato()?.guardiao?.find((x) => x && x.cova === G.cova)?.herois.length) || 0} herói(s) na cova`;
        topoBarra.style.width = `${(vida * 100).toFixed(1)}%`; topoRastro.style.width = `${(vida * 100).toFixed(1)}%`;
      }
    }
  }
  desliga.push(arena.aoQuadro(atualizar));
  return {
    vivos,
    descartar() { for (const d of desliga) d(); for (const G of [...vivos.values()]) remover(G); cena.remove(g); },
  };
}
