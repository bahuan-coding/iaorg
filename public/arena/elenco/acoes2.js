// As nossas ações na tela, segunda entrada (de 1.8 a 1.20 do catálogo de docs/arena/ROTEIRO.md). A primeira entrada
// (acoes.js) fez as pessoas e o núcleo (1.0 a 1.7) e passa para cá o que divide (`pecas.acoes.util`): as placas, a
// linha que explica, a câmera, o chão, as oficinas, os esquadrões, o rolo do Mirante.
//   1.8 o Drone e a fila no ar (`captura`)        1.9 a Régua (`medida`)            1.10 o Campo de Provas (`teste`)
//   1.11 os Dois Faróis (`envio_git`)             1.12 a Ampulheta e os Cristais (`energia`, `troca_de_conta`)
//   1.13 o Apagão e a volta (o `incidente`, que a partida entrega como `guardiao_surge`/`guardiao_vencido`)
//   1.14 o Estafeta (`entrega`)                   1.15 o Pombo (`recado`)           1.16 o Portão (`portao`)
//   1.17 a Carta Selada (cena desenhada, sem dado) 1.18 o Marco fincado (a torre que não cai sem aprovação)
//   1.19 o Rumo e 1.20 o Estudo (da estrategista: sem envelope, só no laboratório)
// e os verbos da direção em cena: olha as fotos, lê a medida, acende os Faróis, despacha o Estafeta, baixa a luz quando a
// cota aperta, vira pedra no Apagão (se o documento disser que ela caiu) e, na versão interna, desce à rota.
//
// Tudo nasce de um lance `acao` da partida (ou do lance do Guardião, no incidente); o que não está no envelope não vai à
// tela. Os poucos fatos que só um documento dá (a medida sem valor no envelope, a queda da direção no Apagão, a hora
// em que a regra de cada fechadura foi escrita, a hora em que a direção entrou no jogo) vêm da pasta local
// (`acoes-elenco.json`, fora do git) e vão à tela com "do documento". Sem a pasta, nada disso aparece. As peças são
// feitas aqui, por código, e pousadas no chão (alturaEm). Nada baixado. Nada aqui tem nome, rosto ou marca.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FONTE, TORRES, RUINAS, ladoDe } from '../planta.js';
import { naRota } from './comum.js';
import { FRENTE, montarAgente } from './pessoas.js';
import { LUZ_DIRECAO } from './direcao.js';
import { tela, haloTex, LUGAR, desenharEmblema } from './acoes.js';

const FRENTES = ['cima', 'meio', 'baixo'];
const F_OFICINA = 0.19;
const PEDRA = '#9a958c';
// (os números pequenos, como os da medida, com três casas: 0,203 contra 0,235)
const virgula = (n, c = Math.abs(n) > 0 && Math.abs(n) < 1 ? 3 : 2) => String(Math.round(n * 10 ** c) / 10 ** c).replace('.', ',');
const ms = (iso) => { const t = typeof iso === 'number' ? iso : Date.parse(String(iso || '')); return Number.isFinite(t) ? t : null; };
const duracao = (msd) => { const m = Math.max(1, Math.round(msd / 60000)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; };
const UNID = { ms: ' ms', s: ' s', fps: ' q/s', px: ' px', pct: '%', nota: '', db: ' dB', kb: ' kB', mb: ' MB', n: '' };
const pt = (x, z) => ({ x, z });

export async function instalar(arena, pecas) {
  const A = pecas.acoes;
  if (!A?.util) return { descartar() {} };
  const U = A.util, { cena, alturaEm } = arena;
  const g = new THREE.Group(); g.name = 'elenco-acoes2'; cena.add(g);
  const { lab, episodio, interna } = U;
  const loc = U.localArq || {};
  const agora = () => arena.relogio.tela;
  const desliga = [];
  const tarefas = []; const depoisDe = (s, fn) => tarefas.push({ em: agora() + s, fn });
  const heroi = (id) => (id != null ? pecas.herois?.herois.get(id) : null) || null;
  const idDir = () => U.idDirecao(), idLid = () => U.idLider();
  const frenteDe = (l) => (FRENTES.includes(l?.rota) ? l.rota : FRENTES.includes(l?.frente) ? l.frente : null);
  const OF = U.OF, M = U.M, Mi = LUGAR.mirante, yMi = alturaEm(Mi.x, Mi.z);
  const luzM = U.luzM, somaM = U.somaM;
  const camera = (e) => U.camera(e);
  const LINHA = {
    captura: 'Cada drone é uma foto da tela. Uma por vez.',
    medida: 'A equipe mede contra a referência: com número, não no olho.',
    teste: 'Cada mudança passa por testes automáticos antes de seguir.',
    envio_git: 'Todo trabalho gravado vai para dois lugares fora da máquina.',
    energia: 'A IA tem cota. Quando aperta, o trabalho desacelera.',
    apagao: 'Apagão: máquina ou aplicativo caiu. Os agentes viram pedra.',
    recado: 'Outras frentes da empresa mandam recado à direção.',
    portao: () => `Agora, nada vai a público sem ${U.Q().dono}.`,
    carta: () => `A equipe prepara. Quem envia é ${U.Q().dono}, com a própria mão.`,
    marco: 'Marco: obra com prova. A torre espera a aprovação.',
    rumo: 'Antes de construir, alguém decide o que vem primeiro.',
    estudo: 'Antes de construir, a empresa pesquisa. A equipe espera a resposta.',
  };
  const linha = (k) => (typeof LINHA[k] === 'function' ? LINHA[k]() : LINHA[k]);

  // ---------- o que fica parado: juntado por material ----------
  const pilha = new Map(), o3 = new THREE.Object3D();
  function peca(mat, geo, x, y, z, { ry = 0, rx = 0, rz = 0, s = null } = {}) {
    o3.position.set(x, y, z); o3.rotation.set(rx, ry, rz); s ? o3.scale.set(...(Array.isArray(s) ? s : [s, s, s])) : o3.scale.set(1, 1, 1); o3.updateMatrix();
    const gg = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(o3.matrix); gg.deleteAttribute('uv');
    if (!pilha.has(mat)) pilha.set(mat, []); pilha.get(mat).push(gg);
  }
  function fecharPilha() { for (const [mat, gs] of pilha) { const m = new THREE.Mesh(mergeGeometries(gs, false), M[mat] || mat); m.castShadow = true; m.receiveShadow = true; g.add(m); } pilha.clear(); }
  const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const Cil = (rt, rb, h, n = 8) => new THREE.CylinderGeometry(rt, rb, h, n);
  const juntar = (gs) => mergeGeometries(gs.map((x) => { const n = x.index ? x.toNonIndexed() : x; n.deleteAttribute('uv'); return n; }), false);
  // o topo do que já está no chão (o pilar da Fonte, o degrau): um raio de cima para baixo contra as construções
  const raio = new THREE.Raycaster(), baixoV = new THREE.Vector3(0, -1, 0), deCima = new THREE.Vector3();
  function topoEm(x, z, ate = 12) {
    const base = alturaEm(x, z); if (!arena.construcoes?.grupo) return base;
    deCima.set(x, base + ate, z); raio.set(deCima, baixoV); raio.far = ate + 1; raio.camera = arena.camera.cam;
    let h = null; try { h = raio.intersectObject(arena.construcoes.grupo, true).find((i) => i.object.isMesh && !i.object.material?.transparent); } catch { h = null; }
    return h ? h.point.y : base;
  }
  const temporarios = [];
  const apagaveis = []; // (o que some com opacidade zero não vai ao quadro: cada um é uma chamada de desenho)
  const sprite = (cor, tam, op = 0) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: cor, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.scale.setScalar(tam); g.add(s); apagaveis.push(s); return s; };

  // ---------- o cartão que voa até a direção (as fotos, a medida): ela olha o que a equipe fez ----------
  const fotoTex = tela(96, 72, (x, w, h) => { x.fillStyle = '#f4efe2'; x.fillRect(0, 0, w, h); x.fillStyle = '#5f9a4e'; x.fillRect(6, 6, w - 12, h - 12); x.fillStyle = '#b48a52'; x.beginPath(); x.moveTo(6, h - 6); x.lineTo(w - 6, 6); x.lineTo(w - 6, 22); x.lineTo(24, h - 6); x.fill(); x.fillStyle = '#7fc6e8'; x.beginPath(); x.moveTo(w - 30, h - 6); x.lineTo(w - 6, h - 30); x.lineTo(w - 6, h - 6); x.fill(); });
  const cartoes = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.47), new THREE.MeshBasicMaterial({ map: fotoTex, side: THREE.DoubleSide, toneMapped: false, transparent: true })); m.visible = false; g.add(m); return { m, t0: -99, de: new THREE.Vector3(), id: null }; });
  let ultimoCartao = -99, ultimoOlhar = -99;
  function voarCartao(de, tex = fotoTex) {
    const D = idDir(); if (D == null || agora() - ultimoCartao < 3.5) return;
    const c = cartoes.find((k) => !k.m.visible); if (!c) return;
    ultimoCartao = agora(); c.m.material.map = tex; c.m.material.needsUpdate = true; c.m.visible = true; c.t0 = agora(); c.de.copy(de); c.id = D;
  }
  function andarCartoes(t) {
    for (const c of cartoes) {
      if (!c.m.visible) continue;
      const H = heroi(c.id), k = (t - c.t0) / 1.3;
      if (!H || H.y == null || k > 1.15) { c.m.visible = false; continue; }
      const para = new THREE.Vector3(H.x + Math.sin(H.rumo) * 0.6, H.y + 2.0, H.z + Math.cos(H.rumo) * 0.6), kk = Math.min(1, k);
      c.m.position.lerpVectors(c.de, para, kk); c.m.position.y += Math.sin(Math.PI * kk) * 4;
      c.m.lookAt(arena.camera.cam.position); c.m.material.opacity = k > 1 ? Math.max(0, 1 - (k - 1) * 7) : 1;
      if (k >= 1 && t - ultimoOlhar > 5) { ultimoOlhar = t; pecas.herois?.gesto(c.id, 'Interact', 1.1); }
    }
  }

  // =====================================================================================================
  // 1.8 o Drone e a fila no ar
  // =====================================================================================================
  const ND = 24;
  const geoCorpoD = juntar([B(0.56, 0.16, 0.56), new THREE.SphereGeometry(0.2, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.08, 0), B(1.3, 0.06, 0.09).rotateY(Math.PI / 4), B(1.3, 0.06, 0.09).rotateY(-Math.PI / 4), Cil(0.1, 0.1, 0.14, 8).rotateX(Math.PI / 2).translate(0, -0.06, 0.3)]);
  const geoRotorD = juntar([[0.46, 0.46], [-0.46, 0.46], [0.46, -0.46], [-0.46, -0.46]].map(([a, b]) => Cil(0.27, 0.27, 0.02, 12).translate(a, 0.07, b)));
  const geoLuzD = new THREE.SphereGeometry(0.1, 6, 4).translate(0, 0.21, 0);
  const corpoD = new THREE.InstancedMesh(geoCorpoD, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.4, flatShading: true }), ND);
  const rotorD = new THREE.InstancedMesh(geoRotorD, new THREE.MeshBasicMaterial({ color: '#dfe6ee', transparent: true, opacity: 0.38, depthWrite: false, toneMapped: false }), ND);
  const luzD = new THREE.InstancedMesh(geoLuzD, luzM('#ffffff'), ND);
  for (const m of [corpoD, rotorD, luzD]) { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(ND * 3).fill(1), 3); m.count = 0; m.frustumCulled = false; g.add(m); }
  corpoD.castShadow = true;
  const flashes = Array.from({ length: 6 }, () => ({ s: sprite('#f4fbff', 6), t0: -99 }));
  const TRIPE = {};
  for (const fr of FRENTES) { const O = OF[fr], [x, z] = O.L(0.2, 2.3); TRIPE[fr] = { fr, O, x, z, y: O.y + 2.25, fila: [], fora: [], excedente: 0, ultimaCam: -99 }; }
  const drones = [];
  let primeiraCaptura = true;
  // a fila no ar nasceu de um fato: o conserto depois do Apagão da máquina (1.13, "o conserto que impede a volta entra
  // depois como consequência"). A hora vem da pasta local (`fila_de_capturas`, "do documento"); antes dela as capturas
  // saem todas juntas (drones demais); sem a pasta, a fila vale desde o começo. No laboratório, a cena diz.
  const FILA = { desde: ms(loc.fila_de_capturas?.desde), pendente: false, vista: false, antes: false };
  const emFila = () => (lab ? !FILA.antes : FILA.desde == null || (arena.relogio.agora != null && arena.relogio.agora >= FILA.desde));
  function capturar(l) {
    const fr = frenteDe(l) || 'cima', T = TRIPE[fr];
    if (drones.length >= ND) { T.excedente++; return; }
    const d = { T, em: l.em ?? agora(), estado: 'sobe', t0: agora(), p: new THREE.Vector3(T.x, T.y, T.z), de: new THREE.Vector3(), para: new THREE.Vector3(), atraso: 0, pedra: 0, vy: 0 };
    drones.push(d);
    // os que saem no mesmo instante saem juntos; antes da fila, todos saem; os outros esperam no ar, de luz apagada
    const fila = emFila();
    const junto = T.fora.length > 0 && (!fila || (T.fora[0].em === d.em && T.fora.every((x) => x.estado !== 'volta' && x.estado !== 'pousa')));
    if ((!T.fora.length && !T.fila.length) || junto) lancar(d, T.fora.length);
    else { T.fila.push(d); d.estado = 'espera'; }
    // ("Uma por vez" só é verdade depois da fila: antes dela, a placa curta no Tripé)
    if (primeiraCaptura) { primeiraCaptura = false; if (!(fila && U.explicar('captura', linha('captura')))) U.placa('drone: uma foto da tela', T.x, 3.4, T.z, { seg: 3, cor: FRENTE[fr].cor }); camera({ x: T.x, z: T.z + 2, prioridade: 2.6, dur: 3.5, zoom: 7.5 }); }
    // a consequência do Apagão: a primeira captura depois do conserto mostra a fila nascendo, num plano só (7 s)
    if (fila && FILA.pendente) {
      FILA.pendente = false;
      depoisDe(0.5, () => { U.placa(`as fotos em fila${lab ? '' : ' · do documento'}`, T.x, 4.4, T.z, { seg: 5, cor: FRENTE[fr].cor }); U.explicar('captura', linha('captura')); camera({ x: T.x - 0.6, z: T.z + 3, prioridade: 3.4, dur: 7, zoom: 6.2 }); });
    }
    if (T.fila.length >= 3 && agora() - T.ultimaCam > 18) { T.ultimaCam = agora(); camera({ x: T.x, z: T.z + 3, prioridade: 2.5, dur: 4, zoom: 6.5 }); }
    if (junto && T.fora.length >= 3 && agora() - T.ultimaCam > 12) { T.ultimaCam = agora(); camera({ x: T.x + 2, z: T.z + 4, prioridade: 3.0, dur: 4, zoom: 5.5 }); }
  }
  function lancar(d, k = 0) {
    const T = d.T, i = T.fila.indexOf(d); if (i >= 0) T.fila.splice(i, 1);
    if (!T.fora.includes(d)) T.fora.push(d);
    // (o lugar que ele fotografa: a rota logo adiante da oficina, perto o bastante para a ida e a volta caberem no plano)
    const f = F_OFICINA + 0.014 + (k % 4) * 0.009, lat = ((k % 3) - 1) * 2.2, q = naRota(T.fr, f, lat);
    d.estado = 'vai'; d.t0 = agora(); d.de.copy(d.p); d.para.set(q.x, alturaEm(q.x, q.z) + 5.6 + (k % 2) * 0.8, q.z); d.atraso = k ? Math.random() * 0.6 : 0;
  }
  // (a vaga na fila: um drone inteiro de distância, em ziguezague; com 1,15 entre eles, a fila era um bolo de drones)
  const vagaFila = (T, k, v) => { const [x, z] = T.O.L(-2.2 + k * 2.3, -0.4 + (k % 2) * 0.9); return v.set(x, T.O.y + 5.3 + (k % 2) * 0.25, z); };
  const tmpV = new THREE.Vector3(), cD = new THREE.Color(), oD = new THREE.Object3D();
  function andarDrones(t, dt) {
    let n = 0;
    for (let i = drones.length - 1; i >= 0; i--) {
      const d = drones[i], T = d.T, k0 = t - d.t0;
      if (d.estado === 'cai') { d.vy -= 18 * dt; d.p.y += d.vy * dt; const ch = alturaEm(d.p.x, d.p.z) + 0.15; if (d.p.y < ch) { d.p.y = ch; d.vy = 0; d.chao = (d.chao || 0) + dt; } if ((d.chao || 0) > 1.4) { drones.splice(i, 1); continue; } }
      else if (d.estado === 'sobe') { tmpV.set(T.x, T.y + 1.6, T.z); d.p.lerp(tmpV, Math.min(1, dt * 4)); if (k0 > 0.5) lancar(d, T.fora.indexOf(d) < 0 ? 0 : T.fora.indexOf(d)); }
      else if (d.estado === 'espera') { const k = T.fila.indexOf(d); vagaFila(T, Math.max(0, k), tmpV); d.p.lerp(tmpV, Math.min(1, dt * 2.2)); d.p.y += Math.sin(t * 2.4 + i) * 0.004; }
      else if (d.estado === 'vai') { const k = Math.min(1, k0 / 0.9), e = k * k * (3 - 2 * k); d.p.lerpVectors(d.de, d.para, e); d.p.y += Math.sin(Math.PI * k) * 0.8; if (k >= 1) { d.estado = 'foto'; d.t0 = t; d.flash = false; } }
      else if (d.estado === 'foto') { d.p.y = d.para.y + Math.sin(t * 6) * 0.04; if (!d.flash && k0 > 0.25 + d.atraso) { d.flash = true; const F = flashes.reduce((a, b) => (a.t0 < b.t0 ? a : b)); F.t0 = t; F.s.position.copy(d.p); T.O.flashT = t; voarCartao(d.p); } if (k0 > 0.6 + d.atraso) { d.estado = 'volta'; d.t0 = t; d.de.copy(d.p); } }
      else if (d.estado === 'volta') { const k = Math.min(1, k0 / 0.9), e = k * k * (3 - 2 * k); tmpV.set(T.x, T.y + 1.4, T.z); d.p.lerpVectors(d.de, tmpV, e); if (k >= 1) { d.estado = 'pousa'; d.t0 = t; } }
      else if (d.estado === 'pousa') { d.p.y = T.y + 1.4 - Math.min(1, k0 / 0.35) * 1.2; if (k0 > 0.35) { drones.splice(i, 1); const j = T.fora.indexOf(d); if (j >= 0) T.fora.splice(j, 1); continue; } }
      if (n >= ND) continue;
      const esc = 1.75 * (d.estado === 'pousa' ? Math.max(0.05, 1 - k0 / 0.35) : d.estado === 'sobe' ? Math.min(1, 0.3 + k0 * 2) : 1) * (d.estado === 'cai' && d.chao ? Math.max(0.01, 1 - d.chao / 1.4) : 1);
      oD.position.copy(d.p); oD.rotation.set(d.estado === 'vai' ? 0.18 : d.estado === 'cai' ? t * 3 : 0, d.estado === 'espera' ? 0 : Math.atan2(d.para.x - d.de.x, d.para.z - d.de.z), d.estado === 'cai' ? t * 2 : 0); oD.scale.setScalar(esc); oD.updateMatrix();
      corpoD.setMatrixAt(n, oD.matrix); rotorD.setMatrixAt(n, oD.matrix); luzD.setMatrixAt(n, oD.matrix);
      const pedra = d.estado === 'cai';
      corpoD.setColorAt(n, cD.set(pedra ? PEDRA : '#3a4049')); rotorD.setColorAt(n, cD.set(pedra ? '#8a857c' : '#ffffff'));
      const ativa = d.estado === 'vai' || d.estado === 'foto' || d.estado === 'volta';
      luzD.setColorAt(n, cD.set(pedra ? '#6d685f' : ativa ? (Math.sin(t * 9) > 0 ? '#ff4636' : '#ff9a8a') : d.estado === 'espera' ? '#2b2b2e' : '#9fb4c4'));
      n++;
    }
    for (const m of [corpoD, rotorD, luzD]) { m.count = n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    // a fila anda: quando o que estava fora volta, o primeiro da fila sai (e os do mesmo instante, junto)
    for (const fr of FRENTES) { const T = TRIPE[fr]; if (!T.fora.length && T.fila.length && !apagao.ativo) { const em = T.fila[0].em; let k = 0; for (const d of [...T.fila]) if (d.em === em) lancar(d, k++); } }
    // a hora do conserto passou (no episódio): a próxima captura mostra a fila nascendo
    if (!lab && !FILA.vista && FILA.desde != null && arena.relogio.agora != null && arena.relogio.agora >= FILA.desde) { FILA.vista = true; FILA.pendente = true; }
    for (const F of flashes) { const k = (t - F.t0) / 0.4; F.s.material.opacity = k >= 0 && k <= 1 ? (1 - k * k) : 0; F.s.scale.setScalar(4 + k * 6); }
  }

  // =====================================================================================================
  // 1.9 a Régua: o quadro medido, o arco que varre, a agulha entre o nosso número e o da referência
  // =====================================================================================================
  const regua = new THREE.Group(); regua.visible = false; g.add(regua);
  const quadroR = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.3), new THREE.MeshBasicMaterial({ map: tela(200, 130, (x, w, h) => { x.fillStyle = '#2d5a2a'; x.fillRect(0, 0, w, h); x.fillStyle = '#c9a466'; x.beginPath(); x.moveTo(0, h); x.lineTo(w, 0); x.lineTo(w, 26); x.lineTo(30, h); x.fill(); x.fillStyle = '#4fa3c4'; x.beginPath(); x.moveTo(0, 0); x.lineTo(60, 0); x.lineTo(w, h - 50); x.lineTo(w, h); x.lineTo(w - 50, h); x.fill(); x.strokeStyle = '#f4efe2'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); }), toneMapped: false }));
  quadroR.position.set(0, 1.55, 0); regua.add(quadroR);
  { const pe = new THREE.Mesh(juntar([B(0.08, 1.2, 0.08).translate(-0.7, 0.6, -0.05), B(0.08, 1.2, 0.08).translate(0.7, 0.6, -0.05), B(0.08, 1.3, 0.08).rotateX(0.35).translate(0, 0.62, -0.28)]), M.madeiraEsc); regua.add(pe); }
  const varre = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 1.3), luzM('#fff4c8')); varre.position.set(-1, 1.55, 0.01); regua.add(varre);
  const mostrador = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.625), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false })); mostrador.position.set(0, 3.9, 0); regua.add(mostrador);
  const agulhaR = new THREE.Mesh(B(0.06, 1.0, 0.03).translate(0, 0.5, 0), luzM('#ff5a4a')); agulhaR.position.set(0, 3.24, 0.02); regua.add(agulhaR);
  const mostradorBase = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.625), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false })); mostradorBase.position.set(0, 3.9, -0.01); regua.add(mostradorBase);
  // (o mostrador fica acima da placa de quem lê diante do cavalete: um poste o liga ao cavalete)
  { const poste = new THREE.Mesh(B(0.07, 1.1, 0.07).translate(0, 2.65, -0.06), M.madeiraEsc); regua.add(poste); }
  const REGUA = { t0: -99, ang: 0, fr: null, doc: false };
  function desenharMostrador(nos, ref, unidade, doc) {
    const u = UNID[unidade] ?? '';
    mostrador.material.map?.dispose(); mostrador.material.map = tela(512, 320, (x, w, h) => {
      const cx = w / 2, cy = h - 30, r = 190;
      x.fillStyle = 'rgba(16,14,12,0.78)'; x.beginPath(); x.arc(cx, cy, r + 18, Math.PI, 0); x.lineTo(cx + r + 18, cy + 22); x.lineTo(cx - r - 18, cy + 22); x.closePath(); x.fill();
      x.strokeStyle = '#efe6cf'; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, r, Math.PI + 0.17, -0.17); x.stroke();
      for (let i = 0; i <= 16; i++) { const a = Math.PI + 0.17 + i * (Math.PI - 0.34) / 16, l = i % 4 ? 12 : 24; x.beginPath(); x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.lineTo(cx + Math.cos(a) * (r - l), cy + Math.sin(a) * (r - l)); x.stroke(); }
      x.textAlign = 'center'; x.textBaseline = 'middle';
      if (ref != null) {
        // a marca da referência, em ouro, no alto do arco; a distância acesa entre ela e a agulha
        x.strokeStyle = '#ffd76a'; x.lineWidth = 8; x.beginPath(); x.moveTo(cx, cy - r - 14); x.lineTo(cx, cy - r + 30); x.stroke();
        const aN = -Math.PI / 2 + REGUA.ang; x.strokeStyle = 'rgba(255,120,90,0.85)'; x.lineWidth = 14; x.beginPath(); x.arc(cx, cy, r - 30, Math.min(aN, -Math.PI / 2), Math.max(aN, -Math.PI / 2)); x.stroke();
        x.font = '700 30px "Barlow Condensed", system-ui, sans-serif'; x.fillStyle = '#ffd76a'; x.fillText(`referência ${virgula(ref)}${u}`, cx + 128, cy - 8);
        x.fillStyle = '#f4efe2'; x.fillText(`nosso ${virgula(nos)}${u}`, cx - 128, cy - 8);
        if (ref) { const p = Math.round((nos - ref) / Math.abs(ref) * 100); x.font = '800 40px "Barlow Condensed", system-ui, sans-serif'; x.fillStyle = 'rgba(16,14,12,0.85)'; x.fillRect(cx - 130, 6, 260, 58); x.fillStyle = p < 0 ? '#ff9a7a' : '#9be07a'; x.fillText(`${Math.abs(p)}% ${p < 0 ? 'abaixo' : p > 0 ? 'acima' : 'igual'}`, cx, 36); }
      } else { x.font = '800 44px "Barlow Condensed", system-ui, sans-serif'; x.fillStyle = '#f4efe2'; x.fillText(`${virgula(nos)}${u}`, cx, 36); }
      if (doc) { x.font = '600 24px "Barlow Condensed", system-ui, sans-serif'; x.fillStyle = '#d8cfb8'; x.fillText('do documento', cx, cy + 8); }
    });
    mostrador.material.needsUpdate = true;
  }
  function medir(l, doc = false) {
    const nos = +l.valor; if (!Number.isFinite(nos)) return; // medida sem resultado não ganha a câmera (1.9)
    const fr = frenteDe(l) || 'cima', O = OF[fr], ref = Number.isFinite(+l.referencia) && l.referencia != null ? +l.referencia : null;
    const [x, z] = O.L(4.6, 2.0); regua.position.set(x, alturaEm(x, z), z); regua.rotation.set(-0.3, 0, 0); regua.scale.setScalar(1.7); regua.visible = true;
    REGUA.t0 = agora(); REGUA.fr = fr; REGUA.doc = doc; REGUA.nos = nos; REGUA.ref = ref; REGUA.unidade = l.unidade;
    REGUA.alvo = ref ? Math.max(-1.35, Math.min(1.35, ((nos - ref) / Math.abs(ref)) * 2.7)) : 0; REGUA.ang = 0;
    desenharMostrador(nos, ref, l.unidade, doc); mostrador.material.opacity = 0;
    if (!mostradorBase.material.map) { mostradorBase.material.map = tela(512, 320, (x, w, h) => { const cx = w / 2, cy = h - 30, r = 190; x.fillStyle = 'rgba(16,14,12,0.78)'; x.beginPath(); x.arc(cx, cy, r + 18, Math.PI, 0); x.lineTo(cx + r + 18, cy + 22); x.lineTo(cx - r - 18, cy + 22); x.closePath(); x.fill(); x.strokeStyle = '#efe6cf'; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, r, Math.PI + 0.17, -0.17); x.stroke(); for (let i = 0; i <= 16; i++) { const a = Math.PI + 0.17 + i * (Math.PI - 0.34) / 16, l = i % 4 ? 12 : 24; x.beginPath(); x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.lineTo(cx + Math.cos(a) * (r - l), cy + Math.sin(a) * (r - l)); x.stroke(); } }); mostradorBase.material.needsUpdate = true; }
    mostradorBase.visible = true;
    U.explicar('medida', linha('medida'));
    camera({ x, z: z + 0.4, prioridade: 3.0, dur: 6, zoom: 10.5 });
    // a direção lê a medida: o número sobe até ela (ou, no laboratório, ela está ali, diante do instrumento)
    depoisDe(3.2, () => voarCartao(new THREE.Vector3(x, alturaEm(x, z) + 5, z), mostrador.material.map));
  }
  function andarRegua(t) {
    if (!regua.visible) return;
    const k = t - REGUA.t0;
    varre.visible = k < 1.7; varre.position.x = -1 + Math.min(1, Math.max(0, (k - 0.3) / 1.2)) * 2;
    const ka = Math.min(1, Math.max(0, (k - 1.5) / 1.2)), e = 1 - Math.pow(1 - ka, 3);
    const ang = -1.45 + (REGUA.alvo + 1.45) * e + Math.sin(ka * Math.PI) * 0.08; agulhaR.rotation.z = -ang;
    if (k > 2.6 && mostrador.material.opacity < 1) { if (Math.abs(REGUA.ang - REGUA.alvo) > 1e-3) { REGUA.ang = REGUA.alvo; desenharMostrador(REGUA.nos, REGUA.ref, REGUA.unidade, REGUA.doc); } mostrador.material.opacity = Math.min(1, (k - 2.6) * 3); }
    O_INSTR_ATIVO = REGUA.fr;
    if (k > 9) { const f = Math.max(0, 1 - (k - 9)); regua.scale.setScalar(Math.max(0.01, 1.7 * f)); if (f <= 0) { regua.visible = false; regua.scale.setScalar(1.7); O_INSTR_ATIVO = null; } }
  }
  let O_INSTR_ATIVO = null;

  // =====================================================================================================
  // 1.10 o Campo de Provas: a fileira de alvos ao lado da Forja (aceso passa, apagado falha)
  // =====================================================================================================
  const NA = 16, LADO_CAMPO = { cima: -1, meio: -1, baixo: 1 };
  const alvoTex = tela(64, 64, (x) => { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(32, 32, 30, 0, Math.PI * 2); x.fill(); x.fillStyle = 'rgba(0,0,0,0.35)'; x.beginPath(); x.arc(32, 32, 21, 0, Math.PI * 2); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(32, 32, 14, 0, Math.PI * 2); x.fill(); x.fillStyle = 'rgba(0,0,0,0.45)'; x.beginPath(); x.arc(32, 32, 6, 0, Math.PI * 2); x.fill(); });
  // (os alvos só sobem do chão quando uma bateria corre, e descem depois: parados, eram um enfeite a mais na beira da rota)
  const facesA = new THREE.InstancedMesh(new THREE.CircleGeometry(0.42, 16), new THREE.MeshBasicMaterial({ map: alvoTex, transparent: true, alphaTest: 0.4, toneMapped: false }), NA * 3);
  facesA.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NA * 9).fill(0.4), 3); facesA.frustumCulled = false; g.add(facesA);
  const postesA = new THREE.InstancedMesh(B(0.09, 1, 0.09).translate(0, 0.5, 0), M.madeiraEsc, NA * 3); postesA.frustumCulled = false; postesA.castShadow = true; g.add(postesA);
  const CAMPO = {};
  {
    let i = 0;
    for (const fr of FRENTES) {
      const O = OF[fr], s = LADO_CAMPO[fr], alvos = [];
      for (let k = 0; k < NA; k++) {
        const col = k % 8, row = Math.floor(k / 8), [x, z] = O.L(s * (3.2 + col * 0.86), 1.6 - row * 1.0), y = alturaEm(x, z);
        alvos.push({ i: i++, x, z, y, h: 0.85 + row * 0.5, aceso: 0, alvo: 0, em: 0 });
      }
      const [px, pz] = O.L(s * 6.2, 2.4);
      CAMPO[fr] = { fr, alvos, px, pz, fila: [], t0: -99, ativo: null, sobe: 0 };
    }
  }
  let primeiroTeste = true;
  function testar(l) {
    const fr = frenteDe(l) || 'meio', C = CAMPO[fr];
    const passou = Math.max(0, +l.passou || 0), falhou = Math.max(0, +l.falhou || 0), total = passou + falhou; if (!total) return;
    // (o episódio pede a varredura mais lenta, um alvo por vez à vista: `espaco`, os segundos da fileira; `dura`, o tempo de pé)
    C.fila.push({ passou, falhou, total, doc: !!l.deduzido, espaco: +l.espaco || null, dura: +l.dura || null });
    if (primeiroTeste || falhou > 0) { primeiroTeste = false; camera({ x: C.px, z: C.pz + 0.8, prioridade: falhou ? 3.0 : 2.3, dur: 4, zoom: 9.5 }); }
    U.explicar('teste', linha('teste'));
  }
  const cA = new THREE.Color(), ACESO = new THREE.Color('#b8f06a'), APAGADO = new THREE.Color('#2e2a26'), NEUTRO = new THREE.Color('#77716a');
  function andarCampo(t) {
    for (const fr of FRENTES) {
      const C = CAMPO[fr];
      if (!C.ativo && C.fila.length) {
        const b = C.fila.shift(); C.ativo = b; C.t0 = t;
        // um alvo por teste; com mais testes que alvos, cada alvo vale a mesma parte (a placa diz a conta exata)
        const n = Math.min(NA, b.total), acesos = b.falhou ? Math.min(n - 1, Math.round(n * b.passou / b.total)) : n;
        const esp = b.espaco || 1.6;
        C.alvos.forEach((a, k) => { a.usado = k < n; a.alvo = k < acesos ? 1 : -1; a.em = 0.25 + k * (esp / Math.max(1, n)); a.aceso = 0; });
        // (a conta vem depois da varredura: com a placa antes, "51 de 51" aparecia com alvos ainda apagados)
        const txt = `${b.passou} de ${b.total} testes${b.doc ? ' · do documento' : ''}`, cor = b.falhou ? '#ff9a7a' : '#b8f06a';
        depoisDe(0.25 + esp + 0.35, () => U.placa(txt, C.px, 2.3, C.pz, { seg: 2.8, cor }));
      }
      const k = C.ativo ? t - C.t0 : 99;
      C.sobe += ((C.ativo || C.fila.length ? 1 : 0) - C.sobe) * Math.min(1, 0.18);
      for (const a of C.alvos) {
        const alvo = C.ativo && a.usado && k > a.em ? a.alvo : 0;
        a.aceso += (alvo - a.aceso) * Math.min(1, 0.12 + 0.2);
        cA.copy(NEUTRO); if (a.aceso > 0) cA.lerp(ACESO, a.aceso); else if (a.aceso < 0) cA.lerp(APAGADO, -a.aceso);
        facesA.setColorAt(a.i, cA);
        // o alvo sobe do chão; a face olha para a câmera (que vem de cima e do sul)
        // (só sobe o alvo que tem teste: o que sobrava ficava de pé, meio apagado, e o que falhou se perdia entre eles)
        a.v = (a.v ?? 0) + ((a.usado ? 1 : 0) - (a.v ?? 0)) * 0.2;
        const sb = C.sobe * a.v < 0.02 ? 0.0001 : C.sobe * a.v, hh = a.h * sb;
        oD.position.set(a.x, a.y, a.z); oD.rotation.set(0, 0, 0); oD.scale.set(1, hh, 1); oD.updateMatrix(); postesA.setMatrixAt(a.i, oD.matrix);
        oD.position.set(a.x, a.y + hh + 0.2 * sb, a.z + 0.06); oD.rotation.set(-0.95, 0, 0); oD.scale.setScalar(sb); oD.updateMatrix(); facesA.setMatrixAt(a.i, oD.matrix);
      }
      if (C.ativo && k > (C.ativo.dura || 4.2)) C.ativo = null;
    }
    facesA.instanceColor.needsUpdate = true; facesA.instanceMatrix.needsUpdate = true; postesA.instanceMatrix.needsUpdate = true;
    const algum = FRENTES.some((fr) => CAMPO[fr].sobe > 0.02); facesA.visible = postesA.visible = algum;
  }

  // =====================================================================================================
  // 1.11 os Dois Faróis: nas duas bordas do mapa, do nosso lado; cada envio acende os dois, um depois do outro
  // =====================================================================================================
  // (as duas bordas do mapa do lado da nossa base, oeste e sul, perto dela: a direção na Praça e os dois faróis cabem
  // num plano só da base, e a câmera alcança os dois; na borda de verdade, longe, a câmera não chegava)
  const FS = 1.5;
  const FAROIS = [{ x: -99, z: 62 }, { x: -56, z: 97 }].map((p) => {
    const y = alturaEm(p.x, p.z);
    peca('pedra', Cil(1.0 * FS, 1.55 * FS, 7.2 * FS, 10), p.x, y + 3.5 * FS, p.z); for (const h of [2.1, 4.7]) peca('telhado', Cil((1.18 - h * 0.05) * FS, (1.3 - h * 0.05) * FS, 0.75 * FS, 10), p.x, y + h * FS, p.z);
    peca('pedraEsc', Cil(1.45 * FS, 1.45 * FS, 0.24 * FS, 12), p.x, y + 7.2 * FS, p.z); peca('telhado', new THREE.ConeGeometry(0.95 * FS, 1.1 * FS, 10), p.x, y + 8.95 * FS, p.z);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; peca('metal', B(0.07 * FS, 1.15 * FS, 0.07 * FS), p.x + Math.cos(a) * 0.72 * FS, y + 7.9 * FS, p.z + Math.sin(a) * 0.72 * FS); }
    const yl = y + 7.9 * FS;
    const lanterna = new THREE.Mesh(Cil(0.6 * FS, 0.6 * FS, 1.05 * FS, 10), new THREE.MeshStandardMaterial({ color: '#dfeef2', emissive: '#ffe6a0', emissiveIntensity: 0.05, roughness: 0.2, transparent: true, opacity: 0.85 })); lanterna.position.set(p.x, yl, p.z); g.add(lanterna);
    const facho = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 4.2, 40, 14, 1, true).translate(0, 20, 0).rotateZ(-Math.PI / 2), somaM('#ffe6a0', 0)); facho.position.set(p.x, yl, p.z); facho.material.side = THREE.DoubleSide; g.add(facho);
    const halo = sprite('#ffe6a0', 16); halo.position.set(p.x, yl, p.z); apagaveis.push(facho);
    return { ...p, y, yl, lanterna, facho, halo, t0: -99, ok: true };
  });
  // (a luz que sai da direção até o farol, com um rastro curto: lê como o envio, e não como uma faísca solta)
  const cometas = FAROIS.map(() => ({ s: sprite(LUZ_DIRECAO.luz, 5), rastro: [sprite(LUZ_DIRECAO.luz, 4), sprite(LUZ_DIRECAO.luz, 3), sprite(LUZ_DIRECAO.luz, 2.2)], t0: -99, de: new THREE.Vector3(), alvo: null }));
  // (rodada 2, depois das fotos: o arco do envio, um fio cheio na cor da luz do chão da direção, que se desenha atrás da
  // luz, da direção até o farol, e some um segundo depois que o farol acende; o brilho somado sozinho não se via sobre o
  // chão claro da base nem sobre os telhados)
  const SEG_ARCO = 40, LADOS_ARCO = 5, ALTO_ARCO = 11; // (com 16 de altura, o arco saía pelo alto do plano médio da base)
  for (const C of cometas) { C.arco = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: LUZ_DIRECAO.chao, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); C.arco.frustumCulled = false; C.arco.renderOrder = 4; g.add(C.arco); apagaveis.push(C.arco); }
  function tracarArco(C, F) {
    const pts = []; for (let i = 0; i <= 20; i++) { const kk = i / 20, p = new THREE.Vector3().lerpVectors(C.de, tmpV.set(F.x, F.yl, F.z), kk); p.y += Math.sin(Math.PI * kk) * ALTO_ARCO; pts.push(p); }
    C.arco.geometry.dispose(); C.arco.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), SEG_ARCO, 0.26, LADOS_ARCO, false); C.arco.geometry.setDrawRange(0, 0);
  }
  let primeiroEnvio = true;
  function enviar(l) {
    const n = Math.max(1, Math.min(2, +l.remotos || 1)), ok = l.ok !== false;
    const D = idDir(), H = heroi(D);
    if (D != null) pecas.herois.gesto(D, 'Cheering', 1.3); // a direção acende os Faróis: as duas mãos no alto
    for (let k = 0; k < n; k++) {
      const F = FAROIS[k], C = cometas[k];
      // (um farol depois do outro, com quase um segundo entre eles: com 0,4 s, os dois acendiam como um só)
      depoisDe(0.15 + k * 0.9, () => { C.t0 = agora(); C.alvo = F; C.de.set(H ? H.x : LUGAR.direcao.x, (H?.y ?? alturaEm(LUGAR.direcao.x, LUGAR.direcao.z)) + 2.6, H ? H.z : LUGAR.direcao.z); C.ok = ok; tracarArco(C, F); });
      depoisDe(1.0 + k * 0.9, () => { F.t0 = agora(); F.ok = ok; });
    }
    if (primeiroEnvio) { primeiroEnvio = false; U.explicar('envio_git', linha('envio_git')); camera({ x: -76, z: 75, prioridade: 2.4, dur: 2.6, zoom: 2.4 }); }
  }
  // (júri da rodada 1 do episódio: no episódio os fachos varriam o primeiro plano no meio das cenas, 0:56, 2:18, 3:50,
  // 4:16, 5:24, e o arco do envio cruzava o quadro do clímax 3, 5:37; ali o facho é curto e gira em volta do farol, ao
  // fundo, sem alcançar a Praça, o Mirante nem as oficinas, e só quando o farol fica longe do ponto que o plano olha
  // (30 m ou mais): no plano da plataforma o farol estava no primeiro plano, 0:56; o arco e a luz que voa até o farol
  // não aparecem)
  const semFacho = !!arena.episodio;
  if (semFacho) for (const F of FAROIS) F.facho.scale.set(0.33, 0.6, 0.6);
  function andarFarois(t) {
    const olhado = semFacho ? arena.camera?.alvo : null;
    for (const F of FAROIS) {
      const fundo = !semFacho ? 1 : olhado ? Math.max(0, Math.min(1, (Math.hypot(F.x - olhado.x, F.z - olhado.z) - 30) / 15)) : 0;
      const k = t - F.t0, liga = k >= 0 && k < 6, f = liga ? Math.min(1, k * 4) * (k > 5 ? 6 - k : 1) : 0;
      const pisca = F.ok ? 1 : (Math.sin(k * 20) > 0 ? 1 : 0.2) * (k < 1.4 ? 1 : 0);
      F.lanterna.material.emissiveIntensity = 0.05 + 2.4 * f * pisca; F.lanterna.material.emissive.set(F.ok ? '#ffe6a0' : '#ff6a4a');
      F.facho.material.opacity = fundo * (semFacho ? 0.8 : 1) * 0.32 * f * pisca * (F.ok ? 1 : 0.6); F.facho.rotation.y = t * 1.6 + F.x * 0.01;
      F.halo.material.opacity = 0.75 * f * pisca;
    }
    if (semFacho) { for (const C of cometas) { C.s.material.opacity = 0; for (const r of C.rastro) r.material.opacity = 0; C.arco.material.opacity = 0; } return; }
    for (const C of cometas) {
      const ponto = (kk, o) => { const F = C.alvo; o.position.lerpVectors(C.de, tmpV.set(F.x, F.yl, F.z), kk); o.position.y += Math.sin(Math.PI * kk) * ALTO_ARCO; };
      const k = (t - C.t0) / 0.9; C.s.material.opacity = k >= 0 && k <= 1 ? 0.95 : 0;
      if (k >= 0 && k <= 1 && C.alvo) ponto(k, C.s);
      C.rastro.forEach((r, i) => { const kk = k - (i + 1) * 0.06; r.material.opacity = kk >= 0 && kk <= 1 && C.alvo ? 0.7 - i * 0.18 : 0; if (r.material.opacity > 0) ponto(kk, r); });
      // o arco: desenha-se até onde a luz chegou; cheio, fica 1,2 s e some em 0,6 s (vermelho, se o envio falhou)
      const ka = C.alvo ? k : -1; C.arco.material.opacity = ka < 0 ? 0 : ka <= 2.3 ? 0.85 : ka <= 2.9 ? 0.85 * (2.9 - ka) / 0.6 : 0;
      if (C.arco.material.opacity > 0) { C.arco.geometry.setDrawRange(0, Math.floor(Math.min(1, ka) * SEG_ARCO) * LADOS_ARCO * 6); C.arco.material.color.set(C.ok === false ? '#ff6a4a' : LUZ_DIRECAO.chao); }
    }
  }

  // =====================================================================================================
  // 1.12 a Ampulheta e os Cristais: no Mirante, ao alcance do dono (só ele troca o cristal)
  // =====================================================================================================
  const amp = new THREE.Group(); const ampMiolo = new THREE.Group(); amp.add(ampMiolo); amp.visible = false; g.add(amp);
  // (inclinada para longe de quem assiste: a câmera vem do sul e de cima e, de pé, a ampulheta lia como um aro com
  // areia; deitada para o norte, as duas bolhas e a cinta aparecem de perfil, sem parecer caída na tela)
  { const x = Mi.x + 1.25, z = Mi.z - 1.05; amp.position.set(x, yMi + Mi.h - 0.28, z); amp.scale.setScalar(1.8); amp.rotation.x = -0.55; }
  ampMiolo.position.y = 1.0;
  // (de cima, a câmera via só a tampa: a de cima é um aro, com o vidro e a areia aparecendo por dentro)
  { const m = new THREE.Mesh(Cil(0.56, 0.6, 0.14, 10), M.madeiraEsc); m.position.y = -0.93; ampMiolo.add(m); const aro = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 6, 18).rotateX(Math.PI / 2), M.madeiraEsc); aro.position.y = 0.93; ampMiolo.add(aro); }
  for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3 + 0.4, m = new THREE.Mesh(Cil(0.045, 0.045, 1.8, 5), M.bronze); m.position.set(Math.cos(a) * 0.48, 0, Math.sin(a) * 0.48); ampMiolo.add(m); }
  { const perfil = [[0.02, -0.86], [0.36, -0.72], [0.41, -0.42], [0.29, -0.16], [0.06, 0], [0.29, 0.16], [0.41, 0.42], [0.36, 0.72], [0.02, 0.86]].map(([r, y]) => new THREE.Vector2(r, y)); const vidro = new THREE.Mesh(new THREE.LatheGeometry(perfil, 16), new THREE.MeshStandardMaterial({ color: '#d6eef5', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })); ampMiolo.add(vidro); }
  const areiaMat = new THREE.MeshStandardMaterial({ color: '#f0c46a', emissive: '#7a5410', emissiveIntensity: 0.35, roughness: 0.9, flatShading: true });
  const areiaCima = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.55, 12).rotateX(Math.PI).translate(0, 0.27, 0), areiaMat); areiaCima.position.y = 0.02; ampMiolo.add(areiaCima);
  const areiaBaixo = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.5, 12).translate(0, 0.25, 0), areiaMat); areiaBaixo.position.y = -0.84; ampMiolo.add(areiaBaixo);
  const fio = new THREE.Mesh(Cil(0.016, 0.016, 0.82, 4), areiaMat); fio.position.y = -0.41; ampMiolo.add(fio);
  const cinta = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.065, 6, 16), new THREE.MeshStandardMaterial({ color: '#3d3a38', roughness: 0.5, metalness: 0.6, flatShading: true })); cinta.rotation.x = Math.PI / 2; ampMiolo.add(cinta);
  const AMP = { janela: null, ritmo: null, segurouEm: null, segurouTela: null, giro: -99, nivel: 0.5, faixa: null, ultimo: null };
  // os Cristais: as contas vistas, no parapeito do Mirante (versão interna); o da vez aceso
  // (do lado de quem assiste para trás: a copa da árvore a oeste do Mirante cobre os do outro lado)
  const CRISTAL_A = [22.5, 337.5, 292.5, 157.5, 247.5, 202.5].map((gr) => gr * Math.PI / 180);
  const cristais = CRISTAL_A.map((a) => { const x = Mi.x + Math.cos(a) * (Mi.r - 0.1), z = Mi.z + Math.sin(a) * (Mi.r - 0.1), y = yMi + Mi.h + 0.46; const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.4, 0).scale(1, 1.9, 1), new THREE.MeshStandardMaterial({ color: '#7d7a74', emissive: '#7fe6ff', emissiveIntensity: 0, roughness: 0.3, flatShading: true })); m.position.set(x, y + 0.42, z); m.visible = false; g.add(m); const h = sprite('#7fe6ff', 2.2); h.position.copy(m.position); return { m, h, y: y + 0.42, conta: null, aceso: 0, alvo: 0, desce: 0 }; });
  // o canto da tela: a ampulheta pequena, como o relógio
  const hudAmp = document.createElement('div'); hudAmp.className = 'acao-ampulheta'; hudAmp.hidden = true;
  hudAmp.innerHTML = '<svg viewBox="0 0 34 52" aria-hidden="true"><path class="vidro" d="M5 3h24v4c0 8-8 13-10 19 2 6 10 11 10 19v4H5v-4c0-8 8-13 10-19C13 20 5 15 5 7z"/><clipPath id="amp-c"><rect class="c" x="0" y="3" width="34" height="23"/></clipPath><clipPath id="amp-b"><rect class="b" x="0" y="26" width="34" height="23"/></clipPath><path class="areia" clip-path="url(#amp-c)" d="M6 7h22c0 7-8 12-11 19C14 19 6 14 6 7z"/><path class="areia" clip-path="url(#amp-b)" d="M17 26c3 7 11 12 11 19v2H6v-2c0-7 8-12 11-19z"/><rect class="cinta" x="11" y="24" width="12" height="4" rx="1"/></svg><span class="txt"></span>';
  document.body.appendChild(hudAmp);
  function pintarHud() {
    hudAmp.hidden = false;
    const nivel = interna && typeof AMP.janela === 'number' ? AMP.janela : 0.5;
    hudAmp.querySelector('.c').setAttribute('y', String(3 + 23 * nivel)); hudAmp.querySelector('.b').setAttribute('y', String(49 - 23 * nivel));
    hudAmp.classList.toggle('segura', AMP.ritmo === 'segura');
    const est = AMP.ritmo === 'segura' ? 'segura' : 'corre';
    hudAmp.querySelector('.txt').textContent = interna && typeof AMP.janela === 'number' ? `cota ${Math.round(AMP.janela * 100)}% · ${est}` : `cota · ${est}`;
  }
  let primeiraCota = true;
  function energia(l, silencioso = false) {
    const ant = AMP.janela, antR = AMP.ritmo;
    if (typeof l.janela === 'number') AMP.janela = Math.max(0, Math.min(1, l.janela)); else if (typeof l.janela === 'string') AMP.faixa = l.janela;
    if (l.ritmo) AMP.ritmo = l.ritmo;
    amp.visible = true; pintarHud();
    if (l.conta) contaVista(l.conta, true);
    if (silencioso) return;
    const subiu = typeof ant === 'number' && typeof AMP.janela === 'number' ? AMP.janela - ant : 0;
    // a virada: só com uma leitura que mostre a cota renovada; leitura baixa depois de uma alta é dedução (1.12)
    if (subiu <= -0.25) { AMP.giro = agora(); U.placa('dedução: a cota renovou', amp.position.x, 5.2, amp.position.z, { seg: 3, cor: '#e6c27a' }); }
    const D = idDir(), H = heroi(D);
    if (AMP.ritmo === 'segura' && antR !== 'segura') { AMP.segurouEm = l.em; AMP.segurouTela = agora(); if (H?.corpo) H.corpo.luz = 0.45; }
    if (AMP.ritmo === 'solta' && antR === 'segura') {
      if (H?.corpo) H.corpo.luz = 1; levantar();
      if (AMP.segurouEm != null && l.em != null && l.em - AMP.segurouEm > 60000) U.placa(`esperou ${duracao(l.em - AMP.segurouEm)}`, amp.position.x, 5.2, amp.position.z, { seg: 3, cor: '#e6c27a' });
    }
    if ((AMP.ritmo === 'segura' && antR !== 'segura') || subiu >= 0.15) {
      if (primeiraCota) { primeiraCota = false; U.explicar('energia', linha('energia')); }
      camera({ x: amp.position.x + 0.8, z: amp.position.z + 2.4, prioridade: 3.1, dur: 4, zoom: 9 });
    }
  }
  function contaVista(c, atual) {
    if (!interna && !lab) return; // os Cristais ficam na versão interna, até o dono autorizar (1.12)
    let C = cristais.find((k) => k.conta === c);
    if (!C) { C = cristais.find((k) => k.conta == null) || cristais.reduce((a, b) => (a.alvo <= b.alvo ? a : b)); C.conta = c; C.m.visible = true; C.desce = 0; }
    if (atual) for (const k of cristais) k.alvo = k === C ? 1 : k.conta != null ? 0.12 : 0;
  }
  function trocarConta(l) {
    const velho = cristais.find((k) => k.conta === l.de && k.alvo > 0.5) || cristais.find((k) => k.alvo > 0.5);
    if (velho) { velho.alvo = 0; velho.desce = agora(); }
    const L = idLid(); if (L != null) pecas.herois.gesto(L, 'PickUp', 1.4); // só o dono troca
    depoisDe(1.2, () => contaVista(l.para, true));
    camera({ x: Mi.x + 0.5, z: Mi.z + 3, prioridade: 3.2, dur: 4, zoom: 8.5 });
  }
  let pousada = false, paradas = 0;
  function andarAmpulheta(t, dt) {
    if (amp.visible) {
      const alvo = typeof AMP.janela === 'number' && interna ? AMP.janela : 0.5;
      AMP.nivel += (alvo - AMP.nivel) * Math.min(1, dt * 1.5);
      const kg = (t - AMP.giro) / 1.2; ampMiolo.rotation.z = kg >= 0 && kg <= 1 ? Math.PI * (kg * kg * (3 - 2 * kg)) : 0;
      const nv = kg >= 0 && kg <= 1 ? (kg < 0.5 ? AMP.nivel : 1 - AMP.nivel) : AMP.nivel;
      areiaCima.scale.set(Math.max(0.05, Math.sqrt(1 - nv)), Math.max(0.03, 1 - nv), Math.max(0.05, Math.sqrt(1 - nv)));
      areiaBaixo.scale.set(Math.max(0.05, Math.sqrt(nv)), Math.max(0.03, nv), Math.max(0.05, Math.sqrt(nv)));
      const segura = AMP.ritmo === 'segura', parada = apagao.ativo;
      fio.visible = !parada && nv < 0.995; fio.scale.x = fio.scale.z = segura ? 0.45 : 1;
      cinta.scale.setScalar(segura ? 1 : 2.6); cinta.position.y = segura ? 0 : -0.12;
    }
    for (const C of cristais) {
      if (!C.m.visible) continue;
      C.aceso += (C.alvo - C.aceso) * Math.min(1, dt * 3);
      C.m.material.emissiveIntensity = 1.6 * C.aceso; C.m.material.color.set(C.aceso > 0.5 ? '#bff3ff' : '#7d7a74'); C.h.material.opacity = 0.6 * C.aceso;
      const kd = C.desce ? Math.min(1, (t - C.desce) / 1.2) : 0; C.m.position.y = C.y - kd * 0.5 + Math.sin(t * 1.5) * 0.03 * C.aceso; C.m.rotation.y = t * 0.4;
    }
  }

  // =====================================================================================================
  // 1.13 o Apagão: a Fonte seca, as lâmpadas apagam em onda, os agentes viram pedra; gente fica em cor
  // =====================================================================================================
  const [Fx, Fz] = FONTE.nos, Fy = alturaEm(Fx, Fz);
  const LAMP = [];
  // as lâmpadas da base: no alto dos seis pilares da Fonte (medidos por raio), e no fim de cada canaleta
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + 0.26, x = Fx + Math.cos(a) * 8.6, z = Fz + Math.sin(a) * 8.6; LAMP.push({ x, z, y: topoEm(x, z) + 0.3, d: 8.6 }); }
  const CANAL = [
    [[-80.4, 77.4], [-80.2, 70.5], [-79.6, 64.5], [-78.8, 58.5]],
    [[-77.4, 80.2], [-74.6, 77.1], [-66.8, 76.3], [-63.2, 72.8]],
    [[-76.8, 85.2], [-71.8, 85.4], [-63.5, 82.6], [-57.8, 79.4]],
  ];
  for (const c of CANAL) { const [x, z] = c.at(-1), y = alturaEm(x, z); peca('pedraEsc', Cil(0.13, 0.17, 2.4, 6), x, y + 1.2, z); peca('pedra', Cil(0.3, 0.3, 0.14, 8), x, y + 0.07, z); LAMP.push({ x, z, y: y + 2.55, d: Math.hypot(x - Fx, z - Fz) }); }
  for (const fr of FRENTES) { const O = OF[fr]; LAMP.push({ x: O.lamp.position.x, z: O.lamp.position.z, y: O.lamp.position.y, d: Math.hypot(O.lamp.position.x - Fx, O.lamp.position.z - Fz), oficina: O }); }
  const globos = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 8, 6), luzM('#ffffff'), LAMP.length);
  globos.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(LAMP.length * 3).fill(1), 3); globos.frustumCulled = false; g.add(globos);
  LAMP.forEach((L, i) => { oD.position.set(L.x, L.y, L.z); oD.rotation.set(0, 0, 0); oD.scale.setScalar(L.oficina ? 0.01 : 1); oD.updateMatrix(); globos.setMatrixAt(i, oD.matrix); L.halo = L.oficina ? null : sprite('#9feaff', 2.6, 0.5); if (L.halo) L.halo.position.set(L.x, L.y, L.z); });
  globos.instanceMatrix.needsUpdate = true;
  // as canaletas de luz: a água da Fonte correndo até as lâmpadas (segmentos no chão, uma chamada)
  const segs = [];
  for (const c of CANAL) for (let i = 1; i < c.length; i++) { const [ax, az] = c[i - 1], [bx, bz] = c[i], d = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(d / 0.9)); for (let k = 0; k < n; k++) { const x = ax + (bx - ax) * (k + 0.5) / n, z = az + (bz - az) * (k + 0.5) / n; segs.push({ x, z, ry: Math.atan2(bx - ax, bz - az), comp: d / n, d: Math.hypot(x - Fx, z - Fz) }); } }
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + 0.26; for (const r of [7.1, 7.9]) segs.push({ x: Fx + Math.cos(a) * r, z: Fz + Math.sin(a) * r, ry: Math.atan2(Math.cos(a), Math.sin(a)), comp: 0.8, d: r }); }
  const canais = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.32, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }), segs.length);
  canais.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(segs.length * 3).fill(1), 3); canais.frustumCulled = false; canais.renderOrder = 2; g.add(canais);
  segs.forEach((s, i) => { oD.position.set(s.x, alturaEm(s.x, s.z) + 0.07, s.z); oD.rotation.set(0, s.ry, 0); oD.scale.set(1, 1, s.comp * 1.02); oD.updateMatrix(); canais.setMatrixAt(i, oD.matrix); });
  canais.instanceMatrix.needsUpdate = true;
  // a Fonte que seca: o leito rachado por cima da água; a água e o jato dela (de construcoes.js) somem e voltam
  const leito = new THREE.Mesh(new THREE.CircleGeometry(6.15, 24), new THREE.MeshBasicMaterial({ map: tela(256, 256, (x, w, h) => { x.fillStyle = '#6f6555'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3b342b'; x.lineWidth = 3; for (let k = 0; k < 26; k++) { let px = Math.random() * w, pz = Math.random() * h; x.beginPath(); x.moveTo(px, pz); for (let s = 0; s < 4; s++) { px += (Math.random() - 0.5) * 60; pz += (Math.random() - 0.5) * 60; x.lineTo(px, pz); } x.stroke(); } }), transparent: true, opacity: 0, depthWrite: false }));
  leito.rotation.x = -Math.PI / 2; leito.position.set(Fx, Fy + 0.9, Fz); leito.renderOrder = 3; g.add(leito); apagaveis.push(leito);
  let aguaFonte = null, jatoFonte = null;
  arena.construcoes?.grupo?.traverse((o) => { const p = o.position; if (Math.abs(p.x - Fx) > 0.6 || Math.abs(p.z - Fz) > 0.6) return; if (o.isMesh && o.material?.uniforms?.uBrilho && !aguaFonte) aguaFonte = o; if (o.isSprite && p.y > Fy + 2.5 && !jatoFonte) jatoFonte = o; });
  const aguaY0 = aguaFonte?.position.y ?? 0;
  // gente não vira pedra: o dono e a convocadora ficam em cor, com a luz no chão
  // (uma poça de luz quente no chão, embaixo de cada um: no escuro, lê como gente acesa; o agente fica cinza)
  const emCor = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1.9, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: haloTex(), color: '#ffc46a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.renderOrder = 3; g.add(m); apagaveis.push(m); return m; });
  const apagao = { ativo: false, aviso: -99, t0: -99, volta: -99, em0: null, id: null, direcao: false, k: 0 };
  const idDoIncidente = (l) => { const ev = arena.gravacao?.()?.envelopes?.find((e) => e.seq === l.causa)?.ev; return String(ev?.id || ''); };
  let solBase = null, hemiBase = null, solPosto = null, hemiPosto = null;
  // as luzes da noite do nosso lado (as tochas das rotas, a fonte): apagam na onda e voltam (luz.js, brilhos)
  const brilhosNos = [];
  {
    const bl = arena.brilhos, lz = arena.construcoes?.luzes || [];
    if (bl?.objeto?.geometry?.attributes?.tam) {
      const tam = bl.objeto.geometry.attributes.tam, nuc = bl.objeto.children.find((c) => c.isPoints && c.geometry?.attributes?.tam);
      const acesos = lz.map((l, i) => [l, i]).filter(([l]) => l.fogo || l.miolo).map(([, i]) => i);
      lz.forEach((l, i) => { if (ladoDe(l.pos.x, l.pos.z) < -4) brilhosNos.push({ i, k: acesos.indexOf(i), d: Math.hypot(l.pos.x - Fx, l.pos.z - Fz), tam, nuc }); });
    }
  }
  function apagar(l, silencioso = false) {
    if (apagao.ativo) return;
    const id = l ? idDoIncidente(l) : lab ? 'lab' : '', doc = loc.apagao?.[id];
    Object.assign(apagao, { ativo: true, t0: agora(), volta: -99, em0: l?.em ?? null, id, direcao: !!doc?.direcao, placaDirecao: typeof doc?.direcao === 'string' ? doc.direcao.slice(0, 40) : null });
    for (const B2 of brilhosNos) { B2.v = B2.tam.array[B2.i]; B2.vn = B2.nuc && B2.k >= 0 ? B2.nuc.geometry.attributes.tam.array[B2.k] : null; }
    if (silencioso) return;
    // (a linha que explica vem com a volta: "o narrador cala enquanto está escuro", 1.13)
    // a câmera: a Fonte secando; a onda de lâmpadas, de cima; quem virou pedra
    camera({ x: Fx, z: Fz + 3, prioridade: 4.4, dur: 3, zoom: 7 });
    depoisDe(2.4, () => camera({ x: -72, z: 76, prioridade: 4.3, dur: 3.2, zoom: 3.2 }));
    // (a queda da direção é conferida na hora do plano: o laboratório a marca logo depois do lance)
    depoisDe(5.2, () => { const H = apagao.ativo && apagao.direcao ? heroi(idDir()) : null; if (H) { camera({ x: H.x, z: H.z + 2, prioridade: 4.3, dur: 2.5, zoom: 7.5 }); U.placa(`${apagao.placaDirecao || 'caiu'} · do documento`, H.x, 3.4, H.z, { seg: 2.6, cor: '#d8cfb8' }); } });
    // (júri da rodada 1 do episódio: os drones caem de pedra 0,8 s depois da queda, quando o plano já está neles)
    const cair = () => { for (const d of drones) if (d.estado !== 'pousa' && d.estado !== 'cai') { d.estado = 'cai'; d.vy = 0; d.t0 = agora(); } for (const fr of FRENTES) { TRIPE[fr].fila.length = 0; TRIPE[fr].fora.length = 0; } };
    if (episodio && !lab) depoisDe(0.8, () => { if (apagao.ativo) cair(); }); else cair();
  }
  function voltar(l) {
    if (!apagao.ativo || apagao.volta > 0) return;
    apagao.volta = agora();
    const dur = l?.em != null && apagao.em0 != null ? l.em - apagao.em0 : null;
    if (dur && dur > 0) U.placa(`apagão · ${duracao(dur)}`, Fx, 3.4, Fz, { seg: 3.6, cor: '#9feaff' });
    U.explicar('apagao', linha('apagao'));
    camera({ x: Fx, z: Fz + 3, prioridade: 4.2, dur: 3, zoom: 6.5 });
  }
  function avisoApagao() { apagao.aviso = agora(); camera({ x: -74, z: 79, prioridade: 4.1, dur: 3, zoom: 4 }); }
  let proximoInc = null, ultimoIncChecado = -1;
  function procurarIncidente() { const ag = arena.relogio.agora; if (ag == null) return null; const l = (arena.lances?.() || []).find((x) => x.tipo === 'guardiao_surge' && x.motivo === 'incidente' && !x.espera && x.em > ag); return l ? { l, tela: arena.telaDe?.(l.em) } : null; }
  const PEDRA_C = new THREE.Color(PEDRA), cTmp = new THREE.Color();
  const pedraDe = new Map();
  function pedrificar(obj, k) {
    obj.traverse((o) => { if (!o.isMesh || !o.material?.color) return; if (!pedraDe.has(o.material)) pedraDe.set(o.material, { c: o.material.color.clone(), e: o.material.emissiveIntensity }); const P = pedraDe.get(o.material); o.material.color.copy(P.c).lerp(PEDRA_C, k); if (P.e != null && o.material.emissiveIntensity != null) o.material.emissiveIntensity = P.e * (1 - k); });
  }
  function andarApagao(t, dt) {
    // o aviso: as lâmpadas piscam três vezes em 3 s, antes do incidente
    if (episodio && !lab && t - ultimoIncChecado > 0.5) { ultimoIncChecado = t; proximoInc = procurarIncidente(); }
    if (proximoInc?.tela != null && arena.relogio.partida != null) { const falta = proximoInc.tela - arena.relogio.partida; if (falta > 0 && falta < 3 && !proximoInc.avisado) { proximoInc.avisado = true; avisoApagao(); } }
    const ka = t - apagao.aviso, pisca = ka >= 0 && ka < 3 ? (Math.sin(ka * Math.PI * 2) > 0 ? 1 : 0.15) : 1;
    // a onda: a Fonte seca (1,2 s); a luz apaga pela distância da Fonte (32 por segundo); na volta, acende igual
    // (júri da rodada 1 do episódio: no episódio o Apagão cabe nos 3 s da abertura e chega antes da linha que o explica:
    // a Fonte seca em 0,5 s, a onda de lâmpadas sai 0,35 s depois, a 45 por segundo, e a cor escorre em 1,4 s)
    const EPA = !!arena.episodio && !lab, T_SECA = EPA ? 0.5 : 1.2, ATRASO = EPA ? 0.35 : 1.2, VEL_ONDA = EPA ? 45 : 32, T_COR = EPA ? 1.4 : 2.5;
    const k0 = apagao.ativo ? t - apagao.t0 : -1, kv = apagao.volta > 0 ? t - apagao.volta : -1;
    const seca = apagao.ativo ? Math.min(1, k0 / T_SECA) * (kv >= 0 ? Math.max(0, 1 - kv / 1.2) : 1) : 0;
    const luzEm = (d) => { if (!apagao.ativo) return pisca; const off = Math.min(1, Math.max(0, (k0 - ATRASO - d / VEL_ONDA) * 3)); const on = kv >= 0 ? Math.min(1, Math.max(0, (kv - 1.0 - d / 32) * 3)) : 0; return Math.max(0.04, 1 - off + on); };
    apagao.k = apagao.ativo ? Math.min(1, Math.max(0, (k0 - ATRASO) / T_COR)) * (kv >= 0 ? Math.max(0, 1 - (kv - 0.8) / 2.5) : 1) : 0;
    LAMP.forEach((L, i) => { const f = luzEm(L.d); globos.setColorAt(i, cD.set('#4a4f52').lerp(cTmp.set('#e9fbff'), f)); if (L.halo) L.halo.material.opacity = 0.5 * f; if (L.oficina && f < 0.9) { L.oficina.halo.material.opacity *= f; L.oficina.lamp.material.color.set(f < 0.5 ? '#3a3226' : L.oficina.lamp.material.color); } });
    globos.instanceColor.needsUpdate = true;
    segs.forEach((s, i) => { const f = luzEm(s.d); canais.setColorAt(i, cD.set('#3b4448').lerp(cTmp.set('#7fe6ff'), f)); });
    canais.instanceColor.needsUpdate = true;
    for (const B2 of brilhosNos) { if (!apagao.ativo || B2.v == null) continue; const f = luzEm(B2.d); B2.tam.array[B2.i] = B2.v * f; if (B2.vn != null) B2.nuc.geometry.attributes.tam.array[B2.k] = B2.vn * f; }
    if (apagao.ativo && brilhosNos.length) { brilhosNos[0].tam.needsUpdate = true; if (brilhosNos[0].nuc) brilhosNos[0].nuc.geometry.attributes.tam.needsUpdate = true; }
    leito.material.opacity = seca; if (aguaFonte) { aguaFonte.visible = seca < 0.98; aguaFonte.position.y = aguaY0 - seca * 0.55; } if (jatoFonte) jatoFonte.visible = seca < 0.4;
    // a luz do dia baixa no nosso lado (o sol e o céu, de 100% a 48%); as luzes da cena voltam com a água
    const L0 = arena.luz; if (L0?.sol && L0?.hemi) {
      if (solPosto == null || Math.abs(L0.sol.intensity - solPosto) > 1e-4) solBase = L0.sol.intensity;
      if (hemiPosto == null || Math.abs(L0.hemi.intensity - hemiPosto) > 1e-4) hemiBase = L0.hemi.intensity;
      // (no episódio a cor escorre, elenco/episodio.js, e a luz baixa menos: as estátuas têm de se ler no escuro)
      const f = 1 - (EPA ? 0.5 : 0.72) * apagao.k; L0.sol.intensity = solBase * f; L0.hemi.intensity = hemiBase * (1 - (EPA ? 0.3 : 0.58) * apagao.k); solPosto = L0.sol.intensity; hemiPosto = L0.hemi.intensity;
    }
    // os agentes: de pedra onde estão; quem o incidente derrubou racha e vira areia (acoes.js, `equipe_volta` caiu)
    const kp = apagao.k;
    for (const E of U.esquadroes) {
      if (E.estado === 'pedra' || E.estado === 'some') continue;
      if (kp > 0.02) { if (!E.apagao) { E.apagao = true; E.pedra0 = E.pedra; } E.congelado = true; E.pedra = Math.max(E.pedra0 || 0, kp); }
      else if (E.apagao) { E.apagao = false; E.congelado = false; E.pedra = E.pedra0 || 0; }
    }
    for (const j of U.juizes) if (j.visible) pedrificar(j, kp);
    if (U.auditor?.visible) pedrificar(U.auditor, kp);
    if (estafeta.corpo && estafeta.ativo) pedrificar(estafeta.corpo.root, kp);
    const D = heroi(idDir()); if (D?.corpo && apagao.direcao) D.corpo.pedra = kp > 0.5 ? 1 : kp > 0.02 ? kp : 0;
    // o dono no Mirante e a convocadora no Círculo continuam em cor: a luz quente no chão, embaixo deles
    const Lh = heroi(idLid()), C = U.npc('convocadora');
    const quem = [Lh?.y != null ? { x: Lh.x, y: Lh.y, z: Lh.z } : null, C ? C.corpo.root.position : null];
    emCor.forEach((s, i) => { const p = quem[i]; s.material.opacity = p ? 0.9 * kp : 0; if (p) s.position.set(p.x, p.y + 0.06, p.z); });
    if (apagao.ativo && kv > 4.5) { apagao.ativo = false; apagao.k = 0; for (const B2 of brilhosNos) if (B2.v != null) { B2.tam.array[B2.i] = B2.v; if (B2.vn != null) B2.nuc.geometry.attributes.tam.array[B2.k] = B2.vn; B2.v = null; } if (brilhosNos.length) { brilhosNos[0].tam.needsUpdate = true; if (brilhosNos[0].nuc) brilhosNos[0].nuc.geometry.attributes.tam.needsUpdate = true; } if (D?.corpo) D.corpo.pedra = 0; }
    void dt;
  }

  // =====================================================================================================
  // 1.14 o Estafeta: da oficina ao Mirante, com o rolo lacrado (vídeo) ou a folha; versão nova troca a anterior
  // =====================================================================================================
  const estafeta = { corpo: null, ativo: false, fase: null, s: 0, caminho: null, total: 0, novo: null, velho: null, fr: 'baixo', placa: null };
  try { estafeta.corpo = await montarAgente('estafeta', { luz: '#ffe6a0', tinta: '#c98a45' }); estafeta.corpo.root.scale.setScalar(1.42 * 0.92); estafeta.corpo.root.visible = false; estafeta.corpo.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); g.add(estafeta.corpo.root); } catch (e) { console.warn(`acoes2: estafeta: ${e.message}`); }
  const roloE = new THREE.Group(); { const c = new THREE.Mesh(Cil(0.2, 0.2, 0.7, 10), M.papel); c.rotation.z = Math.PI / 2; roloE.add(c); const se = new THREE.Mesh(Cil(0.11, 0.11, 0.05, 8), luzM('#b3322a')); se.rotation.x = Math.PI / 2; se.position.z = 0.2; roloE.add(se); } roloE.visible = false; g.add(roloE);
  // (júri da rodada 1 do episódio: o rolo lacrado na mão do Estafeta se lê no plano dele, 4:43: no episódio, maior)
  if (episodio && !lab) roloE.scale.setScalar(1.7);
  const folhaE = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.82), new THREE.MeshStandardMaterial({ color: '#f4efe2', side: THREE.DoubleSide, roughness: 0.9 })); folhaE.visible = false; g.add(folhaE);
  const velhoE = roloE.clone(); velhoE.visible = false; g.add(velhoE);
  const FORMATO = { video: 'vídeo', imagem: 'imagem', documento: 'documento', pagina: 'página', arquivo: 'arquivo', audio: 'áudio' };
  function caminhoEstafeta(fr) {
    const O = OF[fr], E = LUGAR.escada, pts = [pt(O.porta.x, O.porta.z)];
    for (let f = F_OFICINA - 0.01; f >= (fr === 'meio' ? 0.085 : 0.055); f -= 0.015) { const p = naRota(fr, f, fr === 'cima' ? 1.6 : -1.6); pts.push(pt(p.x, p.z)); }
    if (fr === 'cima') pts.push(pt(-79.6, 66.5), pt(-79.5, 76.2));
    else if (fr === 'meio') pts.push(pt(-64.5, 71), pt(-69, 76.4), pt(-78.5, 76.2));
    else pts.push(pt(-60, 77.4), pt(-70, 76.6), pt(-78.5, 76.2));
    pts.push(pt(E.x, E.z1 + 0.6), pt(E.x, E.z0 - 0.3), pt(Mi.x + 1.75, Mi.z + 0.5));
    return pts;
  }
  function entregar(l, oficina) {
    if (!estafeta.corpo) return false;
    const fr = FRENTES.includes(oficina) ? oficina : 'baixo', formato = l.formato || 'video', rolo = formato === 'video' || formato === 'audio';
    // já correndo: a corrida nova espera a anterior (cada corrida com a hora dela)
    if (estafeta.ativo) { (estafeta.fila ||= []).push([l, oficina]); return true; }
    Object.assign(estafeta, { ativo: true, fase: 'sobe', s: 0, fr, caminho: caminhoEstafeta(fr), formato, t0: agora() });
    estafeta.total = U.comprimento(estafeta.caminho);
    estafeta.novo = rolo ? roloE : folhaE; roloE.visible = folhaE.visible = false; estafeta.novo.visible = true;
    estafeta.corpo.root.visible = true; estafeta.corpo.play('Running_A', { fade: 0 }); pedrificar(estafeta.corpo.root, 0);
    estafeta.placa = U.placa(`estafeta · ${FORMATO[formato] || formato}`, OF[fr].porta.x, 3.9, OF[fr].porta.z, { seg: 3.2, cor: '#ffe6a0' });
    const D = idDir(); if (D != null) pecas.herois.gesto(D, 'Throw', 1.1); // a direção despacha o Estafeta
    U.explicar('reacao', `Entrega: ${U.Q().dono} aprova, reprova ou pede mais.`);
    camera({ x: OF[fr].porta.x, z: OF[fr].porta.z + 2, prioridade: 3.3, dur: 2.8, zoom: 7 });
    return true;
  }
  function andarEstafeta(t, dt) {
    const E = estafeta; if (!E.corpo || !E.ativo) return;
    E.corpo.update(dt);
    if (apagao.ativo && apagao.k > 0.3) return; // de pedra no Apagão
    const R = E.corpo.root, esc = 1.42 * 0.92;
    if (E.fase === 'sobe' || E.fase === 'desce') {
      const naEscada = (p) => Math.abs(p.x - LUGAR.escada.x) < 1.3 && p.z <= LUGAR.escada.z1 + 0.8 && p.z >= LUGAR.escada.z0 - 0.8;
      const p0 = U.noCaminho(E.caminho, E.fase === 'sobe' ? E.s : E.total - E.s), vel = naEscada(p0) ? 5 : 12;
      E.s = Math.min(E.total, E.s + vel * dt);
      const p = U.noCaminho(E.caminho, E.fase === 'sobe' ? E.s : E.total - E.s);
      const y = alturaEm(p.x, p.z) + U.alturaPalco(p.x, p.z);
      R.position.set(p.x, y + Math.abs(Math.sin(t * 11)) * 0.08, p.z); R.rotation.y = E.fase === 'sobe' ? p.rumo : p.rumo + Math.PI;
      if (E.placa) { E.placa.x = p.x; E.placa.z = p.z; }
      const mao = (obj) => { obj.position.set(p.x + Math.sin(R.rotation.y) * 0.5, y + 1.35 * esc / 1.3, p.z + Math.cos(R.rotation.y) * 0.5); obj.rotation.set(0, R.rotation.y, 0); };
      if (E.fase === 'sobe') mao(E.novo); else if (E.velho) mao(velhoE);
      if (E.fase === 'sobe' && E.s >= E.total) {
        // no Mirante: deixa a peça nova; se uma versão anterior esperava ali, desce com ela (fica sempre uma, a última)
        E.fase = 'entrega'; E.t0 = t; E.corpo.play('Interact', { fade: 0.15, once: true });
        const R0 = U.ROLO, tinha = U.rolo.visible && R0.estado === 'espera';
        E.velho = tinha; if (tinha) { velhoE.visible = true; }
        U.rolo.visible = true; R0.estado = 'espera'; R0.t0 = t; R0.oficina = E.fr; E.novo.visible = false;
        const L = idLid(); if (L != null) pecas.herois.gesto(L, 'Interact', 1.2); // o dono recebe
        E.placa = U.placa(`estafeta · ${FORMATO[E.formato] || E.formato}`, Mi.x + 1.7, 4.6, Mi.z + 0.5, { seg: 2.4, cor: '#ffe6a0' });
        camera({ x: Mi.x + 1.2, z: Mi.z + 2.6, prioridade: 3.5, dur: 3, zoom: 7.5 });
      }
      if (E.fase === 'desce' && E.s >= E.total) { E.fase = 'some'; E.t0 = t; }
    } else if (E.fase === 'entrega') { if (t - E.t0 > 1.1) { E.fase = 'desce'; E.s = 0; E.corpo.play('Running_A', { fade: 0.15 }); } }
    else if (E.fase === 'some') {
      const k = (t - E.t0) / 0.8; R.position.y -= dt * 1.5; velhoE.visible = false;
      if (k >= 1) { E.ativo = false; R.visible = false; E.velho = false; const prox = E.fila?.shift(); if (prox) entregar(...prox); }
    }
  }

  // =====================================================================================================
  // 1.15 o Pombo: chega da borda do mapa e pousa no Quadro; a direção o recebe; ele volta
  // =====================================================================================================
  const Qd = LUGAR.quadro;
  const pombos = Array.from({ length: 3 }, () => {
    // (a forma de pombo-correio, de cima: corpo claro, cabeça escura com o colar verde, a cauda em leque, as asas com
    // ponta e o rolinho no dorso com o lacre vermelho; o de antes, todo cinza e de asas retas, lia como uma mancha)
    const p = new THREE.Group(), claro = new THREE.MeshStandardMaterial({ color: '#d7dde5', roughness: 0.8, flatShading: true });
    const pena = new THREE.MeshStandardMaterial({ color: '#9aa5b4', roughness: 0.8, flatShading: true, side: THREE.DoubleSide });
    const corpo = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 6).scale(0.8, 0.72, 1.45), claro); p.add(corpo);
    const colar = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6).scale(1, 0.95, 0.85), new THREE.MeshStandardMaterial({ color: '#4f9a7e', roughness: 0.5, metalness: 0.3, flatShading: true })); colar.position.set(0, 0.15, 0.28); p.add(colar);
    const cab = new THREE.Mesh(new THREE.SphereGeometry(0.135, 8, 6), new THREE.MeshStandardMaterial({ color: '#6f7a8b', roughness: 0.7, flatShading: true })); cab.position.set(0, 0.27, 0.38); p.add(cab);
    const bico = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.15, 5).rotateX(Math.PI / 2), M.bronze); bico.position.set(0, 0.25, 0.55); p.add(bico);
    const cauda = new THREE.Mesh(new THREE.CircleGeometry(0.36, 5, Math.PI / 2 - 0.5, 1.0).rotateX(-Math.PI / 2), pena); cauda.position.set(0, 0.05, -0.28); p.add(cauda);
    const rolinho = new THREE.Mesh(Cil(0.08, 0.08, 0.38, 8).rotateZ(Math.PI / 2), M.papel); rolinho.position.set(0, 0.2, -0.04); p.add(rolinho);
    const lacre = new THREE.Mesh(Cil(0.075, 0.075, 0.05, 8), luzM('#b3322a')); lacre.position.set(0, 0.29, -0.04); p.add(lacre);
    const asaGeo = new THREE.ShapeGeometry(new THREE.Shape([[0, 0.17], [0.4, 0.2], [0.76, 0.03], [0.5, -0.12], [0.2, -0.16], [0, -0.14]].map(([a, b]) => new THREE.Vector2(a, b))));
    const asas = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 0.17, 0.12, 0.02); const m = new THREE.Mesh(asaGeo.clone().scale(s, 1, 1).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#c3cbd6', roughness: 0.8, flatShading: true, side: THREE.DoubleSide })); a.add(m); p.add(a); return a; });
    p.scale.setScalar(3.0); p.visible = false; g.add(p);
    return { p, asas, t0: -99, fase: null, de: new THREE.Vector3(), pouso: new THREE.Vector3() };
  });
  let primeiroRecado = true;
  function recado() {
    const P = pombos.find((x) => !x.p.visible); if (!P) return;
    const yq = U.chao(Qd.x, Qd.z);
    P.de.set(-128, yq + 18, Qd.z - 18 + Math.random() * 14); P.pouso.set(Qd.x + 0.5, yq + 3.5, Qd.z - 1.7); P.p.visible = true; P.fase = 'vem'; P.t0 = agora();
    if (primeiroRecado) { primeiroRecado = false; U.explicar('recado', linha('recado')); depoisDe(2.4, () => camera({ x: Qd.x, z: Qd.z + 2.5, prioridade: 2.6, dur: 1.8, zoom: 8 })); }
  }
  function andarPombos(t) {
    for (const P of pombos) {
      if (!P.p.visible) continue;
      const k = t - P.t0;
      if (P.fase === 'vem') { const kk = Math.min(1, k / 3), e = 1 - Math.pow(1 - kk, 2); P.p.position.lerpVectors(P.de, P.pouso, e); P.p.position.y += Math.sin(Math.PI * kk) * 3; P.p.rotation.set(0, Math.atan2(P.pouso.x - P.de.x, P.pouso.z - P.de.z), 0); if (kk >= 1) { P.fase = 'pousado'; P.t0 = t; const D = idDir(); if (D != null) pecas.herois.mandar(D, { x: LUGAR.direcao.x, z: LUGAR.direcao.z, anim: 'Interact', seg: 1.6, rumo: Math.atan2(Qd.x - LUGAR.direcao.x, Qd.z - LUGAR.direcao.z) }); } }
      // (pousado, de lado para a câmera e de frente para a direção, que vem buscar o recado)
      else if (P.fase === 'pousado') { P.p.position.copy(P.pouso); P.p.rotation.set(0, Math.atan2(LUGAR.direcao.x - P.pouso.x, LUGAR.direcao.z - P.pouso.z), 0); if (k > 2.0) { P.fase = 'vai'; P.t0 = t; } }
      else if (P.fase === 'vai') { const kk = Math.min(1, k / 2.8); P.p.position.lerpVectors(P.pouso, P.de, kk * kk); P.p.position.y += Math.sin(Math.PI * kk) * 2; P.p.rotation.set(0, Math.atan2(P.de.x - P.pouso.x, P.de.z - P.pouso.z), 0); if (kk >= 1) P.p.visible = false; }
      // (pousado, as asas recolhidas junto ao corpo; no ar, abertas e batendo)
      const pousado = P.fase === 'pousado', bate = pousado ? 0.5 : Math.sin(t * 16) * 0.9;
      P.asas[0].rotation.z = bate; P.asas[1].rotation.z = -bate; for (const a of P.asas) a.scale.x = pousado ? 0.5 : 1;
    }
  }

  // =====================================================================================================
  // 1.16 o Portão: as folhas, a barra, o postigo e as duas fechaduras; aberto, a luz sai pelo vão
  // =====================================================================================================
  const Po = LUGAR.portao, yPo = alturaEm(Po.x, Po.z);
  const folhas = [-1, 1].map((s) => {
    const dob = new THREE.Group(); dob.position.set(Po.x + s * 1.66, yPo, Po.z); g.add(dob);
    const tab = new THREE.Mesh(B(1.64, 3.9, 0.16), M.madeira); tab.position.set(-s * 0.82, 1.95, 0); tab.castShadow = true; dob.add(tab);
    const fer = new THREE.Mesh(juntar([0.7, 1.95, 3.2].map((y) => B(1.66, 0.14, 0.2).translate(-s * 0.82, y, 0))), M.metal); dob.add(fer);
    return { dob, s };
  });
  // o postigo: a portinhola da folha da esquerda (as Cartas Seladas entram e saem por ele)
  const postigo = new THREE.Group(); postigo.position.set(-1.07, 1.0, 0.1); folhas[1].dob.add(postigo);
  { const m = new THREE.Mesh(B(0.62, 0.62, 0.06).translate(0.31, 0.31, 0), M.madeiraEsc); postigo.add(m); const f = new THREE.Mesh(B(0.07, 0.07, 0.06), M.metal); f.position.set(0.52, 0.31, 0.05); postigo.add(f); }
  const barra = new THREE.Mesh(B(3.7, 0.2, 0.2), M.metal); barra.castShadow = true; g.add(barra);
  for (const s of [-1, 1]) peca('metal', B(0.2, 0.42, 0.3), Po.x + s * 1.58, yPo + 2.2, Po.z + 0.24);
  // as fechaduras, do lado de quem está fora (a câmera), as duas acima da barra: a do dono na folha da direita, a do júri
  // na da esquerda (a barra, na altura de 2,2, cobria a do júri)
  const fechDono = new THREE.Group(); fechDono.position.set(-0.85, 3.05, 0.12); fechDono.scale.setScalar(1.5); fechDono.visible = false; folhas[1].dob.add(fechDono);
  const corDonoMat = new THREE.MeshBasicMaterial({ color: '#ffb04a', toneMapped: false });
  { const pl = new THREE.Mesh(B(0.5, 0.62, 0.06), M.bronze); fechDono.add(pl); const an = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 18), corDonoMat); an.position.z = 0.04; fechDono.add(an); const bur = new THREE.Mesh(B(0.06, 0.16, 0.02), M.tinta); bur.position.set(0, -0.03, 0.045); fechDono.add(bur); }
  const fechJuri = new THREE.Group(); fechJuri.position.set(0.85, 3.05, 0.12); fechJuri.scale.setScalar(1.45); fechJuri.visible = false; folhas[0].dob.add(fechJuri);
  const encaixes = [];
  const placaJuri = new THREE.Mesh(B(1.02, 0.5, 0.06), M.bronze); fechJuri.add(placaJuri);
  const luzVao = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 4.3), somaM('#fff1c8', 0)); luzVao.position.set(Po.x, yPo + 2.15, Po.z); g.add(luzVao);
  const fachoVao = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.6, 9, 12, 1, true).translate(0, 4.5, 0).rotateX(Math.PI / 2), somaM('#fff1c8', 0)); fachoVao.material.side = THREE.DoubleSide; fachoVao.position.set(Po.x, yPo + 2.0, Po.z + 0.2); g.add(fachoVao); apagaveis.push(luzVao, fachoVao);
  const PORTAO = { estado: 'fechado', abre: 0, alvo: 0, barra: 1, t0: -99, regraDono: false, juriDesde: ms(loc.portao?.fechadura_do_juri_desde), juriVisto: false, postigo: 0, postigoAlvo: 0, passou: new Set() };
  function encaixesDoJuri() {
    const pend = arena.nossa?.objetivo?.pendentes || [];
    const n = lab ? 3 : Math.min(6, pend.filter((p) => /j[úu]ri/i.test(String(p))).length);
    if (encaixes.length === n) return;
    for (const e of encaixes.splice(0)) fechJuri.remove(e.m);
    // (até três por fileira; com mais de três, a placa cresce para duas fileiras)
    const fil = Math.ceil(n / 3); placaJuri.scale.set(1, fil > 1 ? 1.8 : 1, 1);
    for (let i = 0; i < n; i++) { const r = Math.floor(i / 3), c = i % 3, nc = Math.min(3, n - r * 3); const m = new THREE.Mesh(Cil(0.125, 0.125, 0.07, 12).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#3a332a', toneMapped: false })); m.position.set((c - (nc - 1) / 2) * 0.3, fil > 1 ? (r ? -0.2 : 0.2) : 0, 0.05); fechJuri.add(m); encaixes.push({ m, fr: FRENTES[i] || null }); }
  }
  // o júri que passa acende o encaixe dele, e a placa diz quantos de quantos (o Portão segue fechado: quem abre é o dono)
  const pJ = new THREE.Vector3();
  function juriPassou(fr) {
    if (!fechJuri.visible || !encaixes.some((e) => e.fr === fr)) return;
    const k = encaixes.filter((e) => e.fr && PORTAO.passou.has(e.fr)).length;
    fechJuri.getWorldPosition(pJ);
    U.placa(`fechadura do júri · ${k} de ${encaixes.length}`, pJ.x, 4.9, pJ.z, { seg: 3.2, cor: '#ffd76a' });
    camera({ x: Po.x, z: Po.z + 3, prioridade: lab ? 3.6 : 3.0, dur: 3.2, zoom: 9 });
  }
  function portao(l, silencioso = false) {
    const e = l.estado; if (!['aberto', 'fechado', 'interno'].includes(e)) return;
    PORTAO.estado = e; PORTAO.alvo = e === 'aberto' ? 1 : e === 'interno' ? 0.22 : 0;
    if (silencioso || l.deduzido) {
      PORTAO.abre = PORTAO.alvo; PORTAO.barra = e === 'fechado' ? 1 : 0;
      if (l.deduzido && !silencioso) U.placa(`dedução: portão ${e}`, Po.x, 5.6, Po.z, { seg: 3, cor: '#efe6cf' });
      if (!l.deduzido && e === 'fechado') PORTAO.regraDono = true;
      return;
    }
    PORTAO.t0 = agora();
    if (e === 'fechado') { PORTAO.regraDono = true; U.explicar('portao', linha('portao')); corDonoMat.color.set(U.corDono()); }
    camera({ x: Po.x, z: Po.z + 3.5, prioridade: 3.8, dur: 4, zoom: 8 });
  }
  function andarPortao(t, dt) {
    PORTAO.abre += (PORTAO.alvo - PORTAO.abre) * Math.min(1, dt * 1.8);
    const alvoB = PORTAO.estado === 'fechado' && PORTAO.abre < 0.05 ? 1 : 0; PORTAO.barra += (alvoB - PORTAO.barra) * Math.min(1, dt * (alvoB ? 2.4 : 4));
    folhas.forEach(({ dob, s }) => { dob.rotation.y = -s * PORTAO.abre * 1.45; });
    barra.position.set(Po.x, yPo + 2.2 + (1 - PORTAO.barra) * 1.4, Po.z + 0.28); barra.visible = PORTAO.barra > 0.03; barra.scale.set(Math.max(0.05, PORTAO.barra), 1, 1);
    const luz = PORTAO.estado === 'aberto' ? PORTAO.abre : 0; luzVao.material.opacity = 0.42 * luz; fachoVao.material.opacity = 0.16 * luz * (0.85 + 0.15 * Math.sin(t * 2));
    fechDono.visible = PORTAO.regraDono && PORTAO.abre < 0.5;
    const juri = lab || (PORTAO.juriDesde != null && arena.relogio.agora != null && arena.relogio.agora >= PORTAO.juriDesde);
    if (juri && !PORTAO.juriVisto) { PORTAO.juriVisto = true; encaixesDoJuri(); if (!lab && arena.relogio.partida > 2) camera({ x: Po.x + 0.6, z: Po.z + 2.5, prioridade: 3.2, dur: 2.2, zoom: 9.5 }); }
    fechJuri.visible = juri && PORTAO.abre < 0.5 && encaixes.length > 0;
    for (const e of encaixes) e.m.material.color.set(e.fr && PORTAO.passou.has(e.fr) ? '#ffd76a' : '#3a332a');
    PORTAO.postigo += (PORTAO.postigoAlvo - PORTAO.postigo) * Math.min(1, dt * 5); postigo.rotation.y = -PORTAO.postigo * 1.4;
  }

  // =====================================================================================================
  // 1.18 o Marco fincado: a pedra com o número ao pé da torre do outro lado do rio; a torre fica de pé
  // =====================================================================================================
  const marcos = [];
  const aprovados = new Set();
  function texMarco(txt) {
    return tela(256, 160, (x, w, h) => { x.fillStyle = '#d8d0bf'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 78px "Barlow Condensed", system-ui, sans-serif'; x.fillStyle = 'rgba(255,255,255,0.55)'; x.fillText(txt, w / 2 + 2, h / 2 + 3); x.fillStyle = '#3b342b'; x.fillText(txt, w / 2, h / 2); });
  }
  function fincar(l, silencioso = false) {
    const T = TORRES.find((x) => x.id === l.torre); if (!T || marcos.some((m) => m.causa === l.causa && m.torre === l.torre)) return;
    const ev = arena.gravacao?.()?.envelopes?.find((e) => e.seq === l.causa)?.ev;
    const n = ev?.cumpridos ?? marcos.length + 1, de = ev?.marcos ?? arena.nossa?.objetivo?.marcos ?? null;
    const txt = de ? `${n} de ${de}` : String(n);
    const [tx, tz] = T.pos, x = tx + 1.4, z = tz + 4.7, y = alturaEm(x, z);
    const pedra = new THREE.Group(); const corpo = new THREE.Mesh(B(1.25, 1.85, 0.36), M.pedra); corpo.position.y = 0.92; corpo.castShadow = true; pedra.add(corpo);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.69), new THREE.MeshBasicMaterial({ map: texMarco(txt), toneMapped: false })); face.position.set(0, 1.05, 0.185); pedra.add(face);
    pedra.position.set(x, y, z); pedra.rotation.set(-0.32, 0.12, 0.03); pedra.scale.setScalar(1.5); g.add(pedra);
    const m = { causa: l.causa, torre: l.torre, pedra, y, t0: silencioso ? -99 : agora(), n, txt }; marcos.push(m);
    if (!silencioso) {
      if (!U.explicar('marco', linha('marco'))) void 0;
      // a câmera vai toda vez: um segundo, colado à obra que o prova, com o número à vista (1.18)
      // (o alvo entre a pedra e a torre: com o alvo ao sul da pedra, a torre de pé saía cortada no alto do quadro)
      camera({ x: x - 0.7, z: z - 2.1, prioridade: 3.6, dur: 1.6, zoom: 9 });
      U.placa(`marco · ${txt}`, x, 3.2, z, { seg: 2.2, cor: '#d8cfb8' });
    }
  }
  function andarMarcos(t) {
    for (const m of marcos) { const k = (t - m.t0) / 0.4; if (k >= 0 && k <= 1.6) { m.pedra.position.y = m.y + (k < 1 ? (1 - k * k) * 4 : 0) - Math.min(1, k) * 0.15; if (k >= 1 && !m.bateu) { m.bateu = true; U.desfazer(m.pedra.position.x, m.y, m.pedra.position.z); arena.tremer?.(0.12, 0.25); } } }
  }

  // =====================================================================================================
  // 1.17 a Carta Selada: cena desenhada em giz (sem dado: o repasse ainda não tem fato), no máximo 12 s
  // =====================================================================================================
  const escuro = document.createElement('div'); escuro.className = 'acao-escuro'; document.body.appendChild(escuro);
  const giz = document.createElement('canvas'); giz.className = 'acao-giz'; document.body.appendChild(giz);
  const selo = document.createElement('div'); selo.className = 'acao-selo'; document.body.appendChild(selo);
  const carta = new THREE.Group(); { const env = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), new THREE.MeshBasicMaterial({ color: '#f6f3ea', side: THREE.DoubleSide, toneMapped: false })); carta.add(env); const s = new THREE.Mesh(new THREE.CircleGeometry(0.12, 12), new THREE.MeshBasicMaterial({ color: '#b3322a', toneMapped: false, side: THREE.DoubleSide })); s.position.z = 0.01; carta.add(s); carta.userData.selo = s; } carta.visible = false; carta.scale.setScalar(1.3); g.add(carta);
  const CARTA = { ativa: false, t0: -99, lado: 'cliente', caminho: [] };
  let gizSujo = false;
  const projeta = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(arena.camera.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, v.z < 1]; };
  function encenarCarta(lado = 'cliente', { selo: seloPedido } = {}) {
    if (CARTA.ativa) return;
    // o estado do selo, em palavras de fora (1.17): "desenho, sem dado real" quando o repasse existe e ainda não há dado
    // (o episódio passa o selo do roteiro: a marca da cena desenhada)
    const estado = typeof seloPedido === 'string' && seloPedido ? seloPedido.slice(0, 40) : typeof loc.carta?.selo === 'string' ? loc.carta.selo.slice(0, 40) : 'desenho, sem dado real';
    Object.assign(CARTA, { ativa: true, t0: agora(), lado, estado, fr: 'baixo' });
    selo.textContent = estado; selo.classList.add('vivo'); escuro.classList.add('vivo');
    U.explicar('carta', linha('carta'));
    camera({ x: -77.5, z: 84.5, prioridade: 4.0, dur: 12.5, zoom: 4.4 });
  }
  const Ba = LUGAR.balcao, Ci = LUGAR.circulo, Cv = LUGAR.convocadora;
  const CAMINHO_POSTIGO = [[-75.8, 79.9], [-75.6, 84.0], [Po.x + 1.1, Po.z - 1.3]], CAMINHO_CASA = [[-75.6, 84.0], [-75.8, 79.9], [Cv.x, Cv.z]];
  function voltarConvocadora(dt) {
    if (!CARTA.volta) return;
    const C = U.npc('convocadora'); if (!C) { CARTA.volta = false; return; }
    if (CARTA.rota !== CAMINHO_CASA) { CARTA.rota = CAMINHO_CASA; CARTA.i = 0; }
    const R = C.corpo.root; let alvo = CAMINHO_CASA[CARTA.i];
    if (Math.hypot(alvo[0] - R.position.x, alvo[1] - R.position.z) < 0.2 && CARTA.i < CAMINHO_CASA.length - 1) alvo = CAMINHO_CASA[++CARTA.i];
    const dx = alvo[0] - R.position.x, dz = alvo[1] - R.position.z, d = Math.hypot(dx, dz);
    if (d > 0.15) { const p = Math.min(d, 4 * dt); R.position.x += dx / d * p; R.position.z += dz / d * p; R.position.y = alturaEm(R.position.x, R.position.z); R.rotation.y = Math.atan2(dx, dz); if (C.anim !== 'Running_A') { C.corpo.play('Running_A', { fade: 0.12 }); C.anim = 'Running_A'; } }
    else { C.corpo.play('Idle_A', { fade: 0.2 }); C.anim = null; R.rotation.y = C.P.rumo; CARTA.volta = false; }
  }
  function andarCarta(t, dt) {
    // (o giz só se limpa quando houve desenho: fora da cena, nada por quadro)
    if (!CARTA.ativa) { if (gizSujo) { giz.getContext('2d').clearRect(0, 0, giz.width, giz.height); gizSujo = false; } voltarConvocadora(dt); return; }
    giz.width !== innerWidth && (giz.width = innerWidth); giz.height !== innerHeight && (giz.height = innerHeight);
    const x = giz.getContext('2d'); x.clearRect(0, 0, giz.width, giz.height); gizSujo = true;
    const k = t - CARTA.t0, C = U.npc('convocadora'), O = OF[CARTA.fr];
    const P = { balcao: [Ba.x, alturaEm(Ba.x, Ba.z) + 1.3, Ba.z], postigo: [Po.x + 0.9, yPo + 1.3, Po.z + 0.4], circulo: [Ci.x, alturaEm(Ci.x, Ci.z) + 1.6, Ci.z], oficina: [O.porta.x, O.y + 1.6, O.porta.z], mirante: [Mi.x + 1.4, yMi + Mi.h + 1.5, Mi.z + 0.6] };
    // a convocadora: vai ao postigo, lê o selo, leva o caso ao Círculo, toca o sino uma vez, volta e abre a portinhola
    if (C) {
      // (o caminho contorna o anel de pedras do Círculo e a borda da Fonte; o postigo é o da folha da direita)
      const vaiAoPostigo = k < 3.0 || (k >= 5.2 && k < 11.8);
      const rota = vaiAoPostigo ? CAMINHO_POSTIGO : CAMINHO_CASA;
      if (CARTA.rota !== rota) { CARTA.rota = rota; CARTA.i = 0; }
      const R = C.corpo.root; let alvo = rota[CARTA.i];
      if (Math.hypot(alvo[0] - R.position.x, alvo[1] - R.position.z) < 0.2 && CARTA.i < rota.length - 1) alvo = rota[++CARTA.i];
      const dx = alvo[0] - R.position.x, dz = alvo[1] - R.position.z, d = Math.hypot(dx, dz);
      if (d > 0.15) { const p = Math.min(d, 5.5 * dt); R.position.x += dx / d * p; R.position.z += dz / d * p; R.position.y = alturaEm(R.position.x, R.position.z); R.rotation.y = Math.atan2(dx, dz); if (C.anim !== 'Running_A') { C.corpo.play('Running_A', { fade: 0.12 }); C.anim = 'Running_A'; } }
      else if (C.anim === 'Running_A') { C.corpo.play('Idle_A', { fade: 0.15 }); C.anim = 'Idle_A'; R.rotation.y = vaiAoPostigo ? 0 : Math.atan2(0.3, 1); }
      if (k > 2.2 && k < 3.0 && !CARTA.leu) { CARTA.leu = true; C.corpo.play('Interact', { fade: 0.1, once: true }); C.anim = 'Interact'; }
      if (k > 5.0 && !CARTA.sino) { CARTA.sino = true; U.badalar(); }
      if (k > 10.9 && !CARTA.abriu) { CARTA.abriu = true; PORTAO.postigoAlvo = 1; C.corpo.play('Interact', { fade: 0.1, once: true }); C.anim = 'Interact'; }
    }
    // a carta: do Balcão ao postigo; com a convocadora até o Círculo; dali, à oficina; a resposta aberta sobe ao Mirante
    const seg = (a, b, kk) => [a[0] + (b[0] - a[0]) * kk, a[1] + (b[1] - a[1]) * kk + Math.sin(Math.PI * kk) * 1.4, a[2] + (b[2] - a[2]) * kk];
    let p = null, fase = '';
    if (k < 2.0) { p = seg(P.balcao, P.postigo, Math.min(1, k / 2.0)); fase = 'chega'; }
    else if (k < 3.0) p = P.postigo;
    else if (k < 5.0) { const R = C?.corpo.root.position; p = R ? [R.x, R.y + 2.3, R.z] : seg(P.postigo, P.circulo, (k - 3) / 2); }
    else if (k < 7.2) { p = seg(P.circulo, P.oficina, (k - 5) / 2.2); fase = 'equipe'; }
    else if (k < 8.0) { p = P.oficina; O.halo.material.opacity = Math.max(O.halo.material.opacity, 0.55); }
    else if (k < 9.6) { p = seg(P.oficina, P.mirante, (k - 8) / 1.6); fase = 'resposta'; }
    else if (k < 10.4) { p = P.mirante; if (!CARTA.selou) { CARTA.selou = true; const L = idLid(); if (L != null) pecas.herois.gesto(L, 'PickUp', 1.0); } }
    else if (k < 11.6) { p = seg(P.mirante, P.postigo, (k - 10.4) / 1.2); fase = 'envia'; }
    else if (k < 12.0) p = seg(P.postigo, P.balcao, (k - 11.6) / 0.4);
    carta.visible = !!p; if (p) { carta.position.set(...p); carta.lookAt(arena.camera.cam.position); if (Math.floor(k / 0.7) !== CARTA.ultCam) { CARTA.ultCam = Math.floor(k / 0.7); camera({ x: p[0] - 1.5, z: p[2] + 3.5, prioridade: 4.0, dur: 1.2, zoom: k < 5 || k > 9.6 ? 4.4 : 3.2 }); } }
    carta.userData.selo.visible = k < 7.2 || k >= 10.0; carta.userData.selo.material.color.set(k >= 10.0 ? U.corDono() : '#b3322a');
    // o giz: o caminho da carta, o rótulo do selo e o fio da cor do dono (2D, por cima do mapa escurecido)
    const traco = (pts, cor, larg = 3, tr = [10, 7]) => { x.save(); x.strokeStyle = cor; x.lineWidth = larg; x.setLineDash(tr); x.lineCap = 'round'; x.beginPath(); let ok = false; for (const q of pts) { const [sx, sy, vis] = projeta(...q); if (!vis) continue; ok ? x.lineTo(sx, sy) : x.moveTo(sx, sy); ok = true; } x.stroke(); x.restore(); };
    const curva = (a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => seg(a, b, i / n));
    const alfa = Math.min(1, k * 2) * Math.min(1, Math.max(0, 12.2 - k));
    x.globalAlpha = alfa;
    traco(curva(P.balcao, P.postigo), 'rgba(246,243,234,0.9)');
    if (k > 3) traco(curva(P.postigo, P.circulo), 'rgba(246,243,234,0.8)');
    if (k > 5) traco(curva(P.circulo, P.oficina), 'rgba(246,243,234,0.7)');
    if (k > 8) traco(curva(P.oficina, P.mirante), 'rgba(246,243,234,0.7)', 2, [4, 8]);
    if (k > 10.4) traco(curva(P.mirante, P.postigo, 18), U.corDono(), 4, []);
    // (o rótulo do Mirante sobe acima do nome do dono, que fica no mesmo ponto; o contorno escuro lê sobre o mapa)
    const rotulo = (txt, q, cor = '#f6f3ea', dy = 22) => { const [sx, sy, vis] = projeta(...q); if (!vis) return; x.font = '600 19px "Barlow Condensed", system-ui, sans-serif'; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 4; x.strokeStyle = 'rgba(24,19,14,0.85)'; x.strokeText(txt, sx, sy - dy); x.fillStyle = cor; x.fillText(txt, sx, sy - dy); };
    if (k > 1.2 && k < 5.2) rotulo(`selo: ${CARTA.lado}`, [P.postigo[0], P.postigo[1] + 1.2, P.postigo[2]]);
    if (k > 7.2 && k < 9.6) rotulo('o rascunho, sem selo', P.oficina);
    if (k > 9.6 && k < 11.6) rotulo(`o selo de ${U.Q().dono}`, P.mirante, U.corDono(), 58);
    x.globalAlpha = 1; void fase;
    if (k > 12.2) { CARTA.ativa = false; Object.assign(CARTA, { leu: false, sino: false, abriu: false, selou: false, volta: true, rota: null }); carta.visible = false; selo.classList.remove('vivo'); escuro.classList.remove('vivo'); PORTAO.postigoAlvo = 0; }
  }

  // =====================================================================================================
  // 1.19 o Rumo e 1.20 o Estudo: da estrategista. Sem envelope (`roadmap`, `pesquisa`), só no laboratório, sem hora
  // =====================================================================================================
  const Me = LUGAR.mesa, yMe = alturaEm(Me.x, Me.z);
  // a mesa larga com as três rotas em relevo (uma placa por cima do tampo)
  const mapaMesa = new THREE.Mesh(B(1.9, 0.05, 1.05), new THREE.MeshStandardMaterial({ roughness: 0.85, map: tela(260, 172, (x, w, h) => { x.fillStyle = '#6e8f4e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#4a86a8'; x.lineWidth = 14; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h); x.stroke(); x.lineWidth = 9; for (const [fr, pts] of [['cima', [[16, h - 14], [18, 16], [w - 16, 14]]], ['meio', [[16, h - 14], [w - 16, 14]]], ['baixo', [[16, h - 14], [w - 18, h - 16], [w - 16, 14]]]]) { x.strokeStyle = FRENTE[fr].cor; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); } }) }));
  mapaMesa.position.set(Me.x - 0.2, yMe + 1.53, Me.z + 0.05); mapaMesa.visible = false; g.add(mapaMesa);
  const bandeirolas = Array.from({ length: 5 }, (_, i) => { const b = new THREE.Group(); b.scale.setScalar(1.7); const h = new THREE.Mesh(Cil(0.015, 0.015, 0.36, 4), M.madeiraEsc); h.position.y = 0.18; b.add(h); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.14), new THREE.MeshBasicMaterial({ map: tela(64, 44, (x, w, hh) => { x.fillStyle = '#f4efe2'; x.fillRect(0, 0, w, hh); x.fillStyle = '#2a1e14'; x.font = '800 34px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), w / 2, hh / 2 + 2); }), side: THREE.DoubleSide, toneMapped: false })); f.position.set(0.1, 0.3, 0); b.add(f); b.visible = false; g.add(b); return b; });
  // as bandeiras grandes, uma no fim de cada fio, na rota de verdade: o número se lê de longe, na cor da frente
  const texBandeira = new Map();
  const bandeiras = Array.from({ length: 5 }, (_, i) => { const b = new THREE.Group(); b.scale.setScalar(2); const m = new THREE.Mesh(Cil(0.06, 0.08, 3.4, 6), M.madeiraEsc); m.position.y = 1.7; m.castShadow = true; b.add(m); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false })); p.position.set(0.78, 2.85, 0); b.add(p); b.userData = { p, n: i + 1 }; b.visible = false; g.add(b); return b; });
  function vestirBandeira(b, fr) { const ch = `${b.userData.n}-${fr}`; if (!texBandeira.has(ch)) texBandeira.set(ch, tela(128, 86, (x, w, h) => { x.fillStyle = FRENTE[fr]?.cor || '#efe6cf'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1e1a16'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); x.fillStyle = '#1e1a16'; x.font = '800 64px "Barlow Condensed", system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(b.userData.n), w / 2, h / 2 + 4); })); b.userData.p.material.map = texBandeira.get(ch); b.userData.p.material.needsUpdate = true; }
  const NFIO = 220, fios = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 8, 6), luzM('#ffffff'), NFIO);
  fios.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NFIO * 3).fill(1), 3); fios.count = 0; fios.frustumCulled = false; g.add(fios);
  const RUMO = { ativo: false, t0: -99, itens: [] };
  const ESTR = () => U.npc('estrategista');
  function encenarRumo(itens) {
    const N = ESTR(); if (!N) return;
    Object.assign(RUMO, { ativo: true, t0: agora(), itens: itens.slice(0, 5).map((it) => ({ fr: it.fr, f: it.f })) });
    mapaMesa.visible = true;
    U.explicar('rumo', linha('rumo'));
    U.placa(`rumo · ${RUMO.itens.length} ${RUMO.itens.length === 1 ? 'item' : 'itens'}`, Me.x, 3.6, Me.z, { seg: 4, cor: N.P.cor });
    // a mão fincando as bandeirolas, de perto; o corte para o mapa aberto, onde os fios acendem um depois do outro
    camera({ x: Me.x + 0.6, z: Me.z + 2.2, prioridade: 3.2, dur: 4.4, zoom: 9.5, folga: 9 }); // (a Mesa fica na beira do mapa)
    depoisDe(4.4, () => camera({ x: -62, z: 52, prioridade: 3.1, dur: 6.5, zoom: 1.9 }));
  }
  function andarRumo(t) {
    const N = ESTR(); if (!RUMO.ativo || !N) { if (!RUMO.ativo) { fios.count = 0; } return; }
    const k = t - RUMO.t0, R = N.corpo.root;
    if (!RUMO.depe) { RUMO.depe = true; R.position.set(Me.x - 0.2, yMe, Me.z - 1.0); R.rotation.y = 0; N.corpo.play('Idle_A', { fade: 0.2 }); }
    let n = 0;
    RUMO.itens.forEach((it, i) => {
      const ki = k - 0.8 - i * 1.1, b = bandeirolas[i], B2 = bandeiras[i];
      // a mão finca a bandeirola na mesa, na rota da frente (de perto)
      if (ki > 0 && !it.fincou) { it.fincou = true; N.corpo.play('Interact', { fade: 0.1, once: true }); }
      const lx = { cima: -0.75, meio: -0.1, baixo: 0.55 }[it.fr] ?? 0, lz = { cima: -0.1 - it.f * 0.75, meio: 0.25 - it.f * 0.85, baixo: 0.4 }[it.fr] ?? 0;
      b.visible = ki > 0; b.position.set(mapaMesa.position.x + lx + (it.fr === 'baixo' ? it.f * 0.8 : 0), mapaMesa.position.y + 0.02 + Math.max(0, 0.4 - ki * 2), mapaMesa.position.z + lz);
      // depois do corte, o fio de luz pontilhada acende na rota de verdade até onde o trabalho vai chegar, e a bandeira
      // grande se finca no fim dele, com o número; a placa diz a frente
      const kf = k - 4.9 - i * 1.5;
      if (kf > 0) {
        const ate = Math.min(it.f, 0.04 + (kf / 1.3) * Math.max(0.01, it.f - 0.04));
        for (let f = 0.04; f <= ate && n < NFIO; f += 0.008) { const q = naRota(it.fr, f, 0); oD.position.set(q.x, alturaEm(q.x, q.z) + 0.35, q.z); oD.rotation.set(0, 0, 0); oD.scale.setScalar(Math.abs(Math.sin(t * 3 - f * 40)) * 0.4 + 0.75); oD.updateMatrix(); fios.setMatrixAt(n, oD.matrix); fios.setColorAt(n++, cD.set(FRENTE[it.fr].cor)); }
        if (ate >= it.f) {
          if (!it.placa) { it.placa = true; it.tb = t; const q = naRota(it.fr, it.f, 0); B2.position.set(q.x, alturaEm(q.x, q.z), q.z); vestirBandeira(B2, it.fr); B2.visible = true; U.placa(`${i + 1} · ${FRENTE[it.fr]?.nome || it.fr}`, q.x, 8.6, q.z, { seg: 6, cor: FRENTE[it.fr]?.cor }); }
          const kb = Math.min(1, (t - it.tb) / 0.35); B2.scale.set(2, 2 * Math.max(0.02, kb * (2 - kb)), 2);
        }
      }
    });
    fios.count = n; fios.instanceMatrix.needsUpdate = true; if (fios.instanceColor) fios.instanceColor.needsUpdate = true;
    if (k > 14) { RUMO.ativo = false; RUMO.depe = false; mapaMesa.visible = false; for (const b of [...bandeirolas, ...bandeiras]) b.visible = false; fios.count = 0; for (const it of RUMO.itens) { it.fincou = false; it.placa = false; } N.corpo.play('Sit_Chair_Idle', { fade: 0.2 }); R.position.set(N.P.lugar.x, alturaEm(N.P.lugar.x, N.P.lugar.z) + (N.corpo.sitY || 0) * 1.42, N.P.lugar.z); }
  }
  // a pilha do documento (1.19): um roteiro de trabalho sem autoria medida não é o Rumo da estrategista. Entra como pilha
  // de folhas na Mesa, com "do documento" e com quem escreveu, sem a estrategista no lance: a direção leva a folha até a
  // Mesa e a pousa na pilha, que cresce com o número de itens. A pasta local diz a hora de cada versão do documento e
  // quantos itens ele tinha (`rumo_do_documento`); sem a pasta, nada. O texto dos itens nunca aparece.
  const rumoDoc = (Array.isArray(loc.rumo_do_documento) ? loc.rumo_do_documento : []).map((r) => ({ ...r, em: ms(r.em) })).filter((r) => r.em != null && Number.isFinite(+r.itens)).sort((a, b) => a.em - b.em);
  const NPF = 16, ESP = 0.045, topoMesa = { x: Me.x + 0.25, y: yMe + 1.545, z: Me.z + 0.12 }, juntoMesa = { x: Me.x + 1.55, z: Me.z + 0.9 };
  const folhasDoc = new THREE.InstancedMesh(B(0.7, ESP * 0.8, 0.92), M.papel, NPF); folhasDoc.count = 0; folhasDoc.castShadow = true; folhasDoc.frustumCulled = false; g.add(folhasDoc);
  const folhaLeva = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.92), new THREE.MeshStandardMaterial({ color: '#f4efe2', side: THREE.DoubleSide, roughness: 0.9, emissive: '#fff3d2', emissiveIntensity: 0.3 })); folhaLeva.scale.setScalar(1.3); folhaLeva.visible = false; g.add(folhaLeva);
  const PILHA = { n: 0, alvo: 0, leva: null, prox: null, t1: -99 };
  const folhasDe = (itens) => Math.max(2, Math.min(NPF, Math.round(itens / 50)));
  function pilhaDoc(r, silencioso = false) {
    const n = folhasDe(+r.itens);
    if (silencioso) { PILHA.n = PILHA.alvo = n; PILHA.leva = null; folhaLeva.visible = false; return; }
    const autor = typeof r.escrito_por === 'string' && r.escrito_por.trim() ? r.escrito_por.trim().slice(0, 30) : 'a direção';
    PILHA.prox = { n: Math.max(PILHA.n, n), itens: Math.round(+r.itens), autor };
    const D = idDir(), H = heroi(D);
    PILHA.leva = { t0: agora(), D: H ? D : null, pousou: false, de: new THREE.Vector3() };
    if (!H) return;
    // a direção leva a folha à Mesa (ela flutua: vai reto), pousa na pilha e volta ao lugar dela
    pecas.herois.mandar(D, { x: juntoMesa.x, z: juntoMesa.z, anim: 'Interact', seg: 7.5, rumo: Math.atan2(topoMesa.x - juntoMesa.x, topoMesa.z - juntoMesa.z) });
    camera({ x: H.x, z: H.z + 2, heroi: D, prioridade: 2.4, dur: 4.2, zoom: 8, folga: 9 });
    depoisDe(3.4, () => camera({ x: topoMesa.x + 0.3, z: Me.z - 0.6, prioridade: 2.45, dur: 5, zoom: 13, folga: 9 }));
    depoisDe(7.6, () => { if (idDir() === D) pecas.herois.mandar(D, { ...A.lugarDaDirecao(), anim: 'Idle_A', seg: 0.1 }); });
  }
  function pousou() {
    const { n, itens, autor } = PILHA.prox; PILHA.alvo = n;
    U.placa(`roteiro da obra · ${itens} itens · do documento`, topoMesa.x, 4.0, topoMesa.z, { seg: 4.4, cor: '#efe6cf' });
    U.placa(`escrito por ${autor}`, topoMesa.x, 3.1, topoMesa.z, { seg: 4.4, cor: LUZ_DIRECAO.ui });
  }
  function andarPilha(t) {
    const L2 = PILHA.leva;
    if (L2) {
      const H = L2.D != null ? heroi(L2.D) : null;
      if (!L2.pousou) {
        // a folha na mão dela, à frente do peito, até ela chegar à Mesa (ou 6 s, se algo a desviar)
        if (H && H.y != null) { folhaLeva.visible = true; folhaLeva.position.set(H.x + Math.sin(H.rumo) * 0.7, H.y + 2.2, H.z + Math.cos(H.rumo) * 0.7); folhaLeva.rotation.set(-1.15, 0, 0); folhaLeva.rotation.y = H.rumo; }
        const chegou = H && H.chegou && Math.hypot(H.x - juntoMesa.x, H.z - juntoMesa.z) < 0.9;
        if (chegou || !H || t - L2.t0 > 6) { L2.pousou = true; L2.t1 = t; L2.de.copy(H ? folhaLeva.position : tmpV.set(topoMesa.x, topoMesa.y + 1.5, topoMesa.z)); }
      } else {
        const k = Math.min(1, (t - L2.t1) / 0.45);
        folhaLeva.visible = !!H && k < 1;
        folhaLeva.position.lerpVectors(L2.de, tmpV.set(topoMesa.x, topoMesa.y + 0.05 + PILHA.n * ESP, topoMesa.z), k); folhaLeva.rotation.set(-1.15 - k * (Math.PI / 2 - 1.15), 0, 0);
        if (k >= 1) { PILHA.leva = null; pousou(); }
      }
    }
    // a pilha cresce uma folha por vez, depois que a folha pousa
    if (PILHA.n < PILHA.alvo && t - PILHA.t1 > 0.08) { PILHA.n++; PILHA.t1 = t; }
    if (folhasDoc.count !== PILHA.n) {
      for (let i = 0; i < PILHA.n; i++) { oD.position.set(topoMesa.x + Math.sin(i * 7.3) * 0.04, topoMesa.y + ESP * 0.4 + i * ESP, topoMesa.z + Math.cos(i * 5.1) * 0.04); oD.rotation.set(0, Math.sin(i * 12.9) * 0.14, 0); oD.scale.setScalar(1); oD.updateMatrix(); folhasDoc.setMatrixAt(i, oD.matrix); }
      folhasDoc.count = PILHA.n; folhasDoc.instanceMatrix.needsUpdate = true;
    }
    folhasDoc.visible = PILHA.n > 0;
  }
  // a Biblioteca das Ruínas (1.20): na ruína nossa ao lado da rota de baixo, que a câmera vê de cima (a ruína nossa mais
  // perto da base fica sob a copa das árvores). As estantes de pedra e as colunas partidas são feitas aqui, na clareira ao
  // norte da ruína (medida por raio contra a câmera): a pedra de ler fica entre a estrategista e a câmera, as estantes
  // atrás dela, e a coluna da frente é baixa, para não tapar a pedra
  const BIB = { x: -26.0, z: 62.6 };
  void RUINAS;
  const yB = (dx = 0, dz = 0) => alturaEm(BIB.x + dx, BIB.z + dz);
  {
    for (const [dx, dz, h] of [[-3.4, -1.3, 2.6], [3.3, -1.5, 3.1], [-3.0, 1.5, 0.9]]) { const y = yB(dx, dz); peca('pedra', Cil(0.34, 0.4, h, 7), BIB.x + dx, y + h / 2, BIB.z + dz); peca('pedraEsc', B(0.9, 0.24, 0.9), BIB.x + dx, y + 0.12, BIB.z + dz); }
    for (const [dx, ry] of [[-1.8, 0.16], [1.8, -0.16]]) {
      const dz = -2.4, y = yB(dx, dz), c = Math.cos(ry), sn = Math.sin(ry);
      peca('pedraEsc', B(1.7, 2.3, 0.5), BIB.x + dx, y + 1.15, BIB.z + dz, { ry });
      for (let f = 0; f < 3; f++) for (let l = 0; l < 5; l++) { const lx = -0.6 + l * 0.3, lz = 0.14; peca(l % 2 ? 'couro' : 'papel', B(0.18, 0.46, 0.34), BIB.x + dx + lx * c + lz * sn, y + 0.5 + f * 0.66, BIB.z + dz - lx * sn + lz * c, { ry }); }
    }
    peca('pedraEsc', B(1.55, 0.12, 1.1), BIB.x, yB() + 0.06, BIB.z);
    peca('pedra', B(1.3, 0.86, 0.9), BIB.x, yB() + 0.49, BIB.z);
  }
  // as folhas abertas sobre a pedra (linhas sem texto: o tema nunca aparece)
  const folhasB = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.68), new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide, map: tela(128, 84, (x, w, h) => { x.fillStyle = '#f1e9d4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8f8574'; x.lineWidth = 2; for (const x0 of [8, w / 2 + 6]) for (let r = 12; r < h - 8; r += 9) { x.beginPath(); x.moveTo(x0, r); x.lineTo(x0 + w / 2 - 16, r); x.stroke(); } x.strokeStyle = '#6b5f4e'; x.beginPath(); x.moveTo(w / 2, 4); x.lineTo(w / 2, h - 4); x.stroke(); }) }));
  folhasB.rotation.x = -Math.PI / 2; folhasB.position.set(BIB.x - 0.12, yB() + 0.93, BIB.z + 0.04); folhasB.visible = false; g.add(folhasB);
  const lanterna = new THREE.Group(); { const ar = new THREE.Mesh(juntar([B(0.26, 0.04, 0.26).translate(0, 0.2, 0), B(0.26, 0.04, 0.26).translate(0, -0.2, 0), ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => B(0.03, 0.4, 0.03).translate(a * 0.12, 0, b * 0.12)), new THREE.TorusGeometry(0.08, 0.015, 4, 10).translate(0, 0.28, 0)]), M.metal); lanterna.add(ar); } const lanternaVidro = new THREE.Mesh(B(0.2, 0.34, 0.2), new THREE.MeshStandardMaterial({ color: '#4d4a44', emissive: '#ffd27a', emissiveIntensity: 0, roughness: 0.3 })); lanterna.add(lanternaVidro); const lanternaHalo = sprite('#ffd27a', 2.6); lanterna.visible = false; g.add(lanterna);
  const ESTUDO = { ativo: false, t0: -99, fase: null, s: 0, ida: null, volta: null, luz: 0, comResposta: true };
  // (o lugar dela na pedra: do lado de lá, de frente para a câmera, com a pedra e as folhas entre as duas)
  const LER = pt(BIB.x, BIB.z - 1.15);
  function encenarEstudo(comResposta = true) {
    const N = ESTR(); if (!N) return;
    // da Mesa, pela frente da Casa, à rota de baixo; por ela até a altura da ruína; daí, pelo vão entre as árvores
    const casa = [pt(Me.x + 0.4, Me.z - 1.0), pt(-79.5, 76.6), pt(-69, 76.4), pt(-62.6, 75.4)];
    const rota = [0.05, 0.08, 0.11, 0.14].map((f) => { const q = naRota('baixo', f, -1.4); return pt(q.x, q.z); });
    const vao = [pt(-23.4, 78.6), pt(-23.0, 72.5), pt(-23.0, 66.0), pt(-24.4, 61.6), LER];
    // a volta: o mesmo caminho até a base, e dali à frente da direção, no Quadro
    const volta = [...[...vao].reverse(), ...[...rota].reverse(), pt(-61.2, 73.6), pt(LUGAR.direcao.x - 1.2, LUGAR.direcao.z + 1.8)];
    Object.assign(ESTUDO, { ativo: true, t0: agora(), fase: 'vai', s: 0, ida: [...casa, ...rota, ...vao], volta, luz: 0, comResposta, fr: 'cima', acendeu: false });
    ESTUDO.totalIda = U.comprimento(ESTUDO.ida); ESTUDO.totalVolta = U.comprimento(volta);
    lanterna.visible = true; N.corpo.play('Running_A', { fade: 0.15 });
    U.explicar('estudo', linha('estudo'));
    camera({ x: Me.x, z: Me.z + 2, prioridade: 3.2, dur: 3, zoom: 8 });
  }
  function andarEstudo(t, dt) {
    const N = ESTR(); if (!ESTUDO.ativo || !N) { if (!ESTUDO.ativo) { lanterna.visible = false; folhasB.visible = false; } return; }
    const R = N.corpo.root, k = t - ESTUDO.t0;
    let p = null;
    if (ESTUDO.fase === 'vai' || ESTUDO.fase === 'volta') {
      const pts = ESTUDO.fase === 'vai' ? ESTUDO.ida : ESTUDO.volta, tot = ESTUDO.fase === 'vai' ? ESTUDO.totalIda : ESTUDO.totalVolta;
      ESTUDO.s = Math.min(tot, ESTUDO.s + 9 * dt); p = U.noCaminho(pts, ESTUDO.s);
      R.position.set(p.x, alturaEm(p.x, p.z) + U.alturaPalco(p.x, p.z), p.z); R.rotation.y = p.rumo;
      if (Math.floor(k * 2) !== ESTUDO.ultCam) { ESTUDO.ultCam = Math.floor(k * 2); camera({ x: p.x, z: p.z + 2, prioridade: 3.0, dur: 1.2, zoom: 6.5 }); }
      if (ESTUDO.s >= tot) {
        if (ESTUDO.fase === 'vai') { ESTUDO.fase = 'estuda'; ESTUDO.t1 = t; N.corpo.play('Interact', { fade: 0.15 }); folhasB.visible = true; R.rotation.y = 0; camera({ x: BIB.x, z: BIB.z + 0.2, prioridade: 3.3, dur: 4.8, zoom: 9.5 }); }
        else {
          ESTUDO.fase = 'entrega'; ESTUDO.t1 = t; N.corpo.play('Interact', { fade: 0.15, once: true });
          const D = idDir(), Hd = heroi(D), dx = (Hd?.x ?? LUGAR.direcao.x) - R.position.x, dz = (Hd?.z ?? LUGAR.direcao.z) - R.position.z;
          R.rotation.y = Math.atan2(dx, dz);
          if (D != null) pecas.herois.mandar(D, { x: LUGAR.direcao.x, z: LUGAR.direcao.z, anim: 'Waving', seg: 1.8, rumo: Math.atan2(-dx, -dz) });
          U.placa(ESTUDO.comResposta ? 'resposta à direção' : 'sem resposta', R.position.x, 3.8, R.position.z, { seg: 3.2, cor: N.P.cor });
          camera({ x: LUGAR.direcao.x - 0.6, z: LUGAR.direcao.z + 2.4, prioridade: 3.3, dur: 2.4, zoom: 8 });
        }
      }
    } else if (ESTUDO.fase === 'estuda') {
      // a lanterna, pousada na pedra, acende aos poucos (a pergunta virando resposta); sem resposta, continua apagada
      ESTUDO.luz = ESTUDO.comResposta ? Math.min(1, (t - ESTUDO.t1) / 3.2) : 0;
      if (t - ESTUDO.t1 > 4.4) { ESTUDO.fase = 'volta'; ESTUDO.s = 0; folhasB.visible = false; N.corpo.play('Running_A', { fade: 0.15 }); }
    } else if (ESTUDO.fase === 'entrega') {
      // só então a oficina acende (a câmera vai até ela)
      if (ESTUDO.comResposta && t - ESTUDO.t1 > 1.8) { const O = OF[ESTUDO.fr]; O.halo.material.opacity = Math.max(O.halo.material.opacity, 0.6); O.lamp.material.color.set('#ffd58a'); if (!ESTUDO.acendeu) { ESTUDO.acendeu = true; camera({ x: O.porta.x, z: O.porta.z + 2.4, prioridade: 3.3, dur: 2.6, zoom: 7.5 }); } }
      if (t - ESTUDO.t1 > 4.8) { ESTUDO.ativo = false; lanterna.visible = false; N.corpo.play('Sit_Chair_Idle', { fade: 0.2 }); R.position.set(N.P.lugar.x, alturaEm(N.P.lugar.x, N.P.lugar.z) + (N.corpo.sitY || 0) * 1.42, N.P.lugar.z); R.rotation.y = N.P.rumo; }
    }
    // a lanterna: na mão direita dela; no estudo, pousada na pedra, maior
    if (ESTUDO.fase === 'estuda') { lanterna.scale.setScalar(1.8); lanterna.position.set(BIB.x + 0.4, yB() + 0.92 + 0.24 * 1.8, BIB.z + 0.12); }
    else { const ry = R.rotation.y, side = 0.42, fwd = ESTUDO.fase === 'entrega' ? 0.7 : 0.25; lanterna.scale.setScalar(1.25); lanterna.position.set(R.position.x + Math.cos(ry) * -side + Math.sin(ry) * fwd, R.position.y + 1.35 + (ESTUDO.fase === 'entrega' ? 0.5 : 0), R.position.z - Math.sin(ry) * -side + Math.cos(ry) * fwd); }
    lanternaVidro.material.emissiveIntensity = 2.4 * ESTUDO.luz; lanternaVidro.material.color.set(ESTUDO.luz > 0.3 ? '#ffe9b8' : '#4d4a44'); lanternaHalo.material.opacity = 0.75 * ESTUDO.luz; lanternaHalo.scale.setScalar(ESTUDO.fase === 'estuda' ? 2.6 + 2.8 * ESTUDO.luz : 3.2); lanternaHalo.position.copy(lanterna.position);
  }

  // =====================================================================================================
  // a direção entra no jogo (ROTEIRO.md, 3.1): na versão interna, a partir do fato que a pasta local diz, no Chamado
  // seguinte ela leva a ficha e não volta: passa ao lado do Portão fechado e desce a rota até a travessia
  // =====================================================================================================
  const ENTRADA = { desde: ms(loc.entrada_no_jogo?.desde), rota: FRENTES.includes(loc.entrada_no_jogo?.rota) ? loc.entrada_no_jogo.rota : 'meio', fase: 'antes', pontos: null, i: 0 };
  const lugarOriginal = A.lugarDaDirecao;
  function pontosDaDescida(rota) {
    const pts = [pt(-70.4, 83.6), pt(-75.6, 87.2), pt(-70.4, 83.6), pt(-66.5, 77.5), pt(-64.9, 72.4), pt(-63.6, 66.3), pt(-61.5, 61.5)];
    for (let f = 0.08; f <= 0.42 + 1e-6; f += 0.04) { const q = naRota(rota, f, 0); pts.push(pt(q.x, q.z)); }
    return pts;
  }
  A.lugarDaDirecao = () => {
    if (ENTRADA.fase === 'desce' || ENTRADA.fase === 'na_rota') {
      const P = ENTRADA.pontos[Math.min(ENTRADA.i, ENTRADA.pontos.length - 1)], fim = ENTRADA.pontos.at(-1), antes = ENTRADA.pontos.at(-2);
      return { x: P.x, z: P.z, rumo: ENTRADA.fase === 'na_rota' ? Math.atan2(fim.x - antes.x, fim.z - antes.z) : null };
    }
    return lugarOriginal();
  };
  function entrarNoJogo(imediato = false) {
    ENTRADA.pontos = pontosDaDescida(ENTRADA.rota); ENTRADA.i = imediato ? ENTRADA.pontos.length - 1 : 0; ENTRADA.fase = imediato ? 'na_rota' : 'desce';
    // (o narrador diz o ato, nunca o princípio: ROTEIRO.md, 3.1; a placa anda com ela)
    if (!imediato) { const D = idDir(), H = heroi(D); if (H?.corpo) H.corpo.luz = 1.4; camera({ x: -72, z: 84, prioridade: 4.6, dur: 5, zoom: 5 }); ENTRADA.placa = U.placa('deixa a base; desce a rota', H?.x ?? LUGAR.direcao.x, 3.9, H?.z ?? LUGAR.direcao.z, { seg: 9, cor: LUZ_DIRECAO.ui }); }
  }
  function andarEntrada(t) {
    if (ENTRADA.fase === 'antes' && ENTRADA.desde != null && arena.relogio.agora != null && arena.relogio.agora >= ENTRADA.desde) {
      ENTRADA.fase = 'aviso'; ENTRADA.t0 = t;
      // o aviso: ela vira o capuz para o Portão fechado; a luz dela sobe
      const D = idDir(), H = heroi(D); if (H?.corpo) H.corpo.luz = 1.5;
      if (D != null) pecas.herois.mandar(D, { x: LUGAR.direcao.x, z: LUGAR.direcao.z, anim: 'Idle_A', seg: 3, rumo: Math.atan2(Po.x - LUGAR.direcao.x, Po.z - LUGAR.direcao.z) });
      camera({ x: LUGAR.direcao.x, z: LUGAR.direcao.z + 2, prioridade: 4.0, dur: 3, zoom: 7.5 });
    }
    if (ENTRADA.fase === 'desce') {
      const H = heroi(idDir()); if (!H) return;
      if (ENTRADA.placa) { ENTRADA.placa.x = H.x; ENTRADA.placa.z = H.z; }
      const P = ENTRADA.pontos[ENTRADA.i];
      if (Math.hypot(H.x - P.x, H.z - P.z) < 1.2) { ENTRADA.i++; if (ENTRADA.i >= ENTRADA.pontos.length) { ENTRADA.fase = 'na_rota'; ENTRADA.i = ENTRADA.pontos.length - 1; if (H.corpo) H.corpo.luz = 1; camera({ x: H.x, z: H.z + 2.5, prioridade: 4.4, dur: 4, zoom: 6 }); } }
      else if (Math.floor(t) !== ENTRADA.ultCam) { ENTRADA.ultCam = Math.floor(t); camera({ x: H.x, z: H.z + 2.5, prioridade: 4.4, dur: 1.4, zoom: 5.5 }); }
    }
  }
  // o Chamado seguinte à entrada: depois de levar a ficha, ela desce (o Chamado de acoes.js leva e a devolve à Praça)
  function depoisDoChamado() { if (ENTRADA.fase !== 'aviso' && ENTRADA.fase !== 'espera') return; ENTRADA.fase = 'espera'; const espera = () => { if (A.lab.CHAMADO.fase === 'livre') entrarNoJogo(); else depoisDe(0.5, espera); }; depoisDe(1.2, espera); }

  // ---------- a pousada no degrau: com a cota segurando e equipes paradas, a direção pousa e a luz baixa ----------
  function levantar() { if (!pousada) return; pousada = false; paradas = 0; const D = idDir(); if (D != null) pecas.herois.mandar(D, { x: LUGAR.direcao.x, z: LUGAR.direcao.z, anim: 'Idle_A', seg: 0.1 }); }
  function equipeParou(l) {
    if (AMP.ritmo !== 'segura' || l.resultado !== 'parcial') return;
    if (++paradas >= 2 && !pousada) { pousada = true; const D = idDir(); if (D != null) pecas.herois.mandar(D, { x: LUGAR.direcao.x - 0.4, z: LUGAR.direcao.z + 1.3, anim: 'Sit_Floor_Idle', seg: 600, rumo: Math.atan2(0.35, 1) }); camera({ x: LUGAR.direcao.x, z: LUGAR.direcao.z + 3, prioridade: 3.0, dur: 3, zoom: 7.5 }); }
  }

  // =====================================================================================================
  // os lances
  // =====================================================================================================
  function encenar(l) {
    if (!l) return;
    if (l.tipo === 'torre_cai') { if (episodio && !aprovados.has(l.causa)) fincar(l); return; }
    if (l.tipo === 'guardiao_surge' && l.motivo === 'incidente' && !l.espera) { if (episodio || lab) apagar(l); return; }
    if (l.tipo === 'guardiao_vencido' && l.motivo === 'incidente' && !l.espera) { voltar(l); return; }
    if (l.tipo !== 'acao') return;
    switch (l.acao) {
      case 'captura': if (l.fase !== 'fila' && l.fase !== 'pronta') capturar(l); break;
      case 'medida': medir(l); break;
      case 'teste': testar(l); break;
      case 'envio_git': enviar(l); break;
      case 'energia': energia(l); break;
      case 'troca_de_conta': trocarConta(l); break;
      case 'recado': recado(l); break;
      case 'portao': portao(l); break;
      case 'interacao_negocio': encenarCarta(l.lado || 'cliente'); break;
      case 'juri': if (l.resultado === 'aprovado') { aprovados.add(l.causa); const fr = frenteDe(l); if (fr) { PORTAO.passou.add(fr); depoisDe(lab ? 1.2 : 9, () => juriPassou(fr)); } } break;
      case 'equipe_volta': equipeParou(l); break;
      case 'convocacao': if (ENTRADA.fase === 'aviso') depoisDoChamado(); levantar(); break;
      case 'plano': levantar(); break;
      default: break;
    }
  }
  U.aoEntregar = (l, oficina) => entregar(l, oficina);
  desliga.push(arena.aoLance((l) => { if (lab) return; try { encenar(l); } catch (e) { console.error(`acoes2: ${e.stack || e.message}`); } }));
  // as medidas que só um documento traz (o envelope veio sem valor): a pasta local diz a hora, a frente e o número
  const medidasDoc = (Array.isArray(loc.medidas_do_documento) ? loc.medidas_do_documento : []).map((m) => ({ ...m, em: ms(m.em) })).filter((m) => m.em != null && Number.isFinite(+m.valor));
  // o retrato no pulo (?t=) e no recomeço: o portão, a ampulheta, os marcos fincados, a direção já na rota
  function sincronizar(ret) {
    const Ac = ret?.acoes;
    if (Ac?.portao) portao({ estado: Ac.portao }, true);
    const ag = arena.relogio.agora;
    if (ag != null) {
      const ls = (arena.lances?.() || []).filter((x) => x.em <= ag);
      for (const x of ls) { if (x.tipo === 'acao' && x.acao === 'juri' && x.resultado === 'aprovado') { aprovados.add(x.causa); const fr = frenteDe(x); if (fr) PORTAO.passou.add(fr); } if (x.tipo === 'acao' && x.acao === 'portao' && x.estado === 'fechado' && !x.deduzido) PORTAO.regraDono = true; }
      if (episodio) for (const x of ls) if (x.tipo === 'torre_cai' && !aprovados.has(x.causa)) fincar(x, true);
      if (ENTRADA.desde != null && ag >= ENTRADA.desde) { const conv = ls.find((x) => x.tipo === 'acao' && x.acao === 'convocacao' && x.em >= ENTRADA.desde); if (conv) entrarNoJogo(true); else ENTRADA.fase = 'aviso'; }
      for (const m of medidasDoc) m.feita = m.em <= ag;
      // (a pilha do documento: a versão que valia no instante do pulo, já na Mesa, sem o voo)
      { for (const r of rumoDoc) r.feita = r.em <= ag; const ult = rumoDoc.filter((r) => r.feita).at(-1); if (ult) pilhaDoc(ult, true); else { PILHA.n = PILHA.alvo = 0; PILHA.leva = null; folhaLeva.visible = false; } }
      // (o pulo para depois do conserto: a fila já existe, sem a cena do nascimento)
      if (FILA.desde != null) { FILA.vista = ag >= FILA.desde; FILA.pendente = false; }
    }
    if (Ac?.energia) energia({ ...Ac.energia }, true);
    if (Ac?.contas?.vistas) for (const c of Ac.contas.vistas) contaVista(c, c === Ac.contas.atual);
    // o pulo para dentro de um incidente aberto: já escuro, sem a onda (a volta vem com o lance que fecha)
    const inc = episodio ? ret?.guardiao?.find((x) => x && x.motivo === 'incidente') : null;
    if (inc && !apagao.ativo) { apagar(null, true); apagao.t0 = agora() - 20; apagao.em0 = inc.desde ?? null; }
  }
  if (!lab) sincronizar(arena.retrato());
  desliga.push(arena.aoReinicio((ret) => {
    for (const m of marcos.splice(0)) g.remove(m.pedra);
    aprovados.clear(); PORTAO.passou.clear(); PORTAO.regraDono = false; PORTAO.juriVisto = false; ENTRADA.fase = 'antes'; FILA.vista = FILA.pendente = false;
    drones.length = 0; for (const fr of FRENTES) { TRIPE[fr].fila.length = 0; TRIPE[fr].fora.length = 0; }
    Object.assign(AMP, { janela: null, ritmo: null }); amp.visible = false; hudAmp.hidden = true; primeiraCaptura = primeiroTeste = primeiroEnvio = primeiraCota = primeiroRecado = true;
    // o corte que sai de dentro de um incidente (a abertura fria do episódio mostra o Apagão e corta para a véspera):
    // a Fonte volta cheia e as lâmpadas acesas (main.js já reacendeu os brilhos), sem a onda da volta; se o retrato
    // novo estiver dentro de um incidente, sincronizar() apaga de novo
    if (apagao.ativo) { Object.assign(apagao, { ativo: false, aviso: -99, t0: -99, volta: -99, em0: null, id: null, direcao: false, k: 0 }); for (const B2 of brilhosNos) B2.v = null; const D0 = heroi(idDir()); if (D0?.corpo) D0.corpo.pedra = 0; }
    // (júri da rodada 1 do episódio: o corte tira do caminho o Estafeta que já entregou e volta; a volta dele, que a câmera
    // não mostra, segurava na fila a corrida de depois do corte, e o plano do Estafeta em 5:16 mostrava a volta velha e
    // pulava para a oficina três segundos depois; o que ainda sobe com a versão segue, para o plano de 4:47 a 4:49 não pular)
    if (episodio && estafeta.ativo && estafeta.fase !== 'sobe') { Object.assign(estafeta, { ativo: false, fila: [], velho: false }); if (estafeta.corpo) estafeta.corpo.root.visible = false; roloE.visible = folhaE.visible = velhoE.visible = false; }
    if (!lab) sincronizar(ret);
  }));

  // ---------- quadro a quadro ----------
  function atualizar(dt) {
    const t = agora(); dt = dt || 1 / 30;
    for (let i = tarefas.length - 1; i >= 0; i--) if (t >= tarefas[i].em) { const { fn } = tarefas.splice(i, 1)[0]; try { fn(); } catch (e) { console.error(`acoes2: ${e.stack || e.message}`); } }
    const ag = arena.relogio.agora;
    if (!lab && ag != null) for (const r of rumoDoc) if (!r.feita && ag >= r.em) { r.feita = true; pilhaDoc(r); }
    if (!lab && ag != null) for (const m of medidasDoc) if (!m.feita && ag >= m.em) { m.feita = true; medir({ valor: m.valor, referencia: m.referencia, unidade: m.unidade, frente: m.frente, rota: m.frente }, true); }
    andarDrones(t, dt); andarRegua(t); andarCampo(t); andarFarois(t); andarAmpulheta(t, dt); andarApagao(t, dt);
    andarEstafeta(t, dt); andarPombos(t); andarPortao(t, dt); andarMarcos(t); andarCarta(t, dt); andarRumo(t); andarPilha(t); andarEstudo(t, dt); andarEntrada(t); andarCartoes(t);
    // o Instrumento trabalha enquanto a Régua mede (a agulha do arco da oficina varre junto)
    if (O_INSTR_ATIVO) OF[O_INSTR_ATIVO].agulha.rotation.set(0, OF[O_INSTR_ATIVO].ry, Math.sin(t * 2.6) * 1.1);
    // o Tripé dispara junto com o drone dele
    for (const fr of FRENTES) { const O = OF[fr]; if (O.flashT != null && t - O.flashT < 0.3) O.flash.material.opacity = Math.max(O.flash.material.opacity, 1 - (t - O.flashT) / 0.3); }
    for (const o of apagaveis) o.visible = o.material.opacity > 0.01 && (o.parent?.visible ?? true);
    for (const m of [corpoD, rotorD, luzD]) m.visible = m.count > 0;
    fios.visible = fios.count > 0;
  }
  fecharPilha();
  desliga.push(arena.aoQuadro(atualizar));

  return {
    encenar, apagar, voltar, avisoApagao, fincar, encenarCarta, encenarRumo, encenarEstudo, entrarNoJogo, portao, energia, contaVista,
    lab: { TRIPE, CAMPO, FAROIS, AMP, PORTAO, ENTRADA, apagao, estafeta, marcos, BIB, CARTA, RUMO, ESTUDO, PILHA, pilhaDoc, drones, FILA, folhasDoc },
    descartar() { for (const d of desliga) d(); cena.remove(g); for (const el of [hudAmp, escuro, giz, selo]) el.remove(); A.lugarDaDirecao = lugarOriginal; U.aoEntregar = null; for (const t2 of temporarios) t2.remove?.(); },
  };
}
void desenharEmblema;
