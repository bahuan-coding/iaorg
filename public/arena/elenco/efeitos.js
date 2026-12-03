// Os efeitos: cada um nasce de um lance e some em até 2 s (nada tapa a rota, o rosto ou a barra).
//   habilidade { familia, escala, energia }: forma e cor por família (nove e a simples), tamanho pela escala,
//     força pela energia;  suprema: o grande momento (onda de choque no mapa, coluna de luz, um instante de
//     câmera lenta);  invocacao { n }: os aliados do herói (luzes que orbitam, até 12);  sequencia: a aura no
//     chão enquanto a sequência ou a rajada estão abertas;  mensageiro: corre pela rota do meio até a praça
//     (fogos se a publicação deu certo);  item: o brilho e o nome do feito;  nivel: anéis que sobem;
//   a queda do Núcleo (palco do motor): poeira, a onda de luz que corre o mapa e "Objetivo cumprido".
// Movimento reduzido: sem câmera lenta, sem clarão, sem fogos piscando; as formas ficam, mais calmas.
// Rodada 4: as invocações são as equipes de agentes, figuras de capuz com a fenda de luz (pessoas.js), cada uma na
// cor da sua frente quando a partida diz quais equipes foram chamadas (a linha do tempo da nossa partida); sem isso,
// na cor da classe do herói. O anúncio da suprema diz o nome de quem a soltou, não a classe.
import * as THREE from 'three';
import { buildCharacter } from '/avatars.js';
import { PRACA, NUCLEO } from '../planta.js';
import { naRota, classeDe, semente } from './comum.js';
import { anunciar, depois } from './anuncio.js';
import { FRENTE, frenteDaEquipe, geometriaDoAliado } from './pessoas.js';

// família → cor e forma (lida pela forma mesmo sem cor)
const FAMILIA = {
  criar: { cor: '#ffc83a', forma: 'coluna', nome: 'criar' },
  consertar: { cor: '#5ee06a', forma: 'cruz', nome: 'consertar' },
  melhorar: { cor: '#ff8a3a', forma: 'espiral', nome: 'melhorar' },
  explorar: { cor: '#38d8ff', forma: 'leque', nome: 'explorar' },
  planejar: { cor: '#7a7cff', forma: 'quadro', nome: 'planejar' },
  revisar: { cor: '#d9b8ff', forma: 'olho', nome: 'revisar' },
  ensinar: { cor: '#ffe9a0', forma: 'orbes', nome: 'ensinar' },
  lancar: { cor: '#ff4a5a', forma: 'flecha', nome: 'lançar' },
  conversar: { cor: '#ff8ad0', forma: 'ondas', nome: 'conversar' },
  simples: { cor: '#f4f0e6', forma: 'anel', nome: 'simples' },
};
const ESCALA = { pequena: 1, media: 1.45, epica: 2.4 };

export async function instalar(arena, pecas) {
  const { cena, alturaEm } = arena;
  const g = new THREE.Group(); g.name = 'elenco-efeitos'; cena.add(g);
  const rnd = semente(71), red = arena.reduzido;
  const efeitos = []; // { obj, t, dur, f(e, k, dt) }
  const heroi = (id) => pecas.herois?.herois.get(id);
  const add = (obj, dur, f) => { g.add(obj); efeitos.push({ obj, t: 0, dur, f }); };
  const mat = (cor, op = 0.75) => new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const GEO = {
    anel: new THREE.RingGeometry(0.8, 1, 40).rotateX(-Math.PI / 2),
    disco: new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2),
    coluna: new THREE.CylinderGeometry(1, 1, 1, 20, 1, true).translate(0, 0.5, 0),
    quadro: new THREE.RingGeometry(0.82, 1, 4, 1).rotateX(-Math.PI / 2),
    barra: new THREE.BoxGeometry(1, 0.15, 0.32),
    orbe: new THREE.IcosahedronGeometry(1, 1),
    leque: new THREE.RingGeometry(0.2, 1, 24, 1, -0.6, 1.2).rotateX(-Math.PI / 2),
    flecha: new THREE.ConeGeometry(0.45, 1.6, 4).rotateX(Math.PI / 2),
    espiral: new THREE.TorusGeometry(1, 0.08, 4, 32).rotateX(Math.PI / 2),
  };

  // ---------- habilidade ----------
  function habilidade(l, suprema) {
    const H = l._em || heroi(l.heroi); if (!H) return;
    // (rodada 3: a suprema é anel e coluna com o herói visível no centro; a forma da família vai no tamanho épico
    // em volta dele, e o miolo de luz grande, que virava um clarão branco por 0,7 s, saiu)
    const F = FAMILIA[l.familia] || FAMILIA.simples, esc = suprema ? 2.4 : ESCALA[l.escala] || 1, en = (0.55 + 0.45 * Math.min(1, +l.energia || 0.5)) * (suprema ? 0.7 : 1);
    const x = H.x, z = H.z, y = (H.y ?? alturaEm(x, z)) + 0.15, rumo = H.rumo || 0;
    const grupo = new THREE.Group(); grupo.position.set(x, y, z);
    const m = (geo, op = 0.7) => { const o = new THREE.Mesh(geo, mat(F.cor, op * en)); o.renderOrder = 6; grupo.add(o); return o; };
    const dur = suprema ? 2.0 : 1.3;
    // o miolo de luz da habilidade (rodada 2): claro no centro, na cor da família, curto
    if (!suprema) pecas.tropas?.brilho?.(x, y + 1.4, z, 2.6 * Math.sqrt(esc), F.cor, 0.5);
    switch (F.forma) {
      case 'coluna': { const c = m(GEO.coluna, 0.45), a = m(GEO.anel); c.position.y = suprema ? 3.6 : 0; add(grupo, dur, (e, k) => { c.scale.set(1.2 * esc * (1 - k * 0.5), 7 * esc * Math.min(1, k * 4), 1.2 * esc * (1 - k * 0.5)); a.scale.setScalar(2.4 * esc * (0.4 + k)); }); break; }
      case 'cruz': { const b1 = m(GEO.barra, 0.85), b2 = m(GEO.barra, 0.85), a = m(GEO.anel); b2.rotation.y = Math.PI / 2; add(grupo, dur, (e, k) => { const s = 3.2 * esc * Math.min(1, k * 3); b1.scale.set(s, 1, 1); b2.scale.set(s, 1, 1); b1.position.y = b2.position.y = 0.2 + k * 2.4; a.scale.setScalar(2.6 * esc * (0.5 + k * 0.7)); }); break; }
      case 'espiral': { const ts = [m(GEO.espiral, 0.8), m(GEO.espiral, 0.6), m(GEO.espiral, 0.45)]; add(grupo, dur, (e, k) => ts.forEach((t, i) => { t.position.y = (k * 4 + i * 0.9) * esc * 0.7; t.scale.setScalar((1.6 - i * 0.3) * esc * (1 - k * 0.3)); t.rotation.y = k * 8 + i; })); break; }
      case 'leque': { const f = m(GEO.leque, 0.6); f.rotation.y = rumo - Math.PI / 2; add(grupo, dur, (e, k) => f.scale.setScalar(3.8 * esc * Math.min(1, k * 2.2))); break; } // (rodada 3: o leque épico invadia as vizinhas)
      case 'quadro': { const q1 = m(GEO.quadro, 0.85), q2 = m(GEO.quadro, 0.6); q2.rotation.y = Math.PI / 4; add(grupo, dur, (e, k) => { q1.scale.setScalar(3 * esc * Math.min(1, k * 3)); q2.scale.setScalar(3.6 * esc * Math.min(1, k * 2)); q1.rotation.y = k * 0.8; }); break; }
      case 'olho': { const o1 = m(GEO.anel, 0.85), o2 = m(GEO.orbe, 0.9); add(grupo, dur, (e, k) => { o1.scale.set(3.6 * esc, 1, 1.8 * esc * Math.min(1, k * 3)); o1.rotation.y = rumo; o2.scale.setScalar(0.5 * esc); o2.position.y = 0.4; }); break; }
      case 'orbes': { const os = [0, 1, 2].map(() => m(GEO.orbe, 0.9)); add(grupo, dur, (e, k) => os.forEach((o, i) => { const a = k * 9 + i * 2.09; o.position.set(Math.cos(a) * 1.8 * esc, 1.6 + k * 2, Math.sin(a) * 1.8 * esc); o.scale.setScalar(0.32 * esc); })); break; }
      case 'flecha': { const f = m(GEO.flecha, 0.95), tr = m(GEO.barra, 0.5); add(grupo, dur, (e, k) => { const d = k * 14 * esc; f.position.set(Math.sin(rumo) * d, 1.4, Math.cos(rumo) * d); f.rotation.y = rumo; f.scale.setScalar(esc); tr.position.set(Math.sin(rumo) * d * 0.5, 1.4, Math.cos(rumo) * d * 0.5); tr.rotation.y = rumo + Math.PI / 2; tr.scale.set(d, 1, 1); }); break; }
      case 'ondas': { const a1 = m(GEO.anel, 0.8), a2 = m(GEO.anel, 0.8); add(grupo, dur, (e, k) => { a1.scale.setScalar(3.6 * esc * k); a2.scale.setScalar(3.6 * esc * Math.max(0, k - 0.3)); a1.position.y = a2.position.y = 1.2; }); break; }
      default: { const a = m(GEO.anel, 0.7); add(grupo, dur, (e, k) => a.scale.setScalar(2.4 * esc * (0.3 + k))); }
    }
    if (suprema) {
      // a onda de choque que corre o mapa e a coluna alta: vê-se do mapa inteiro, sem clarão branco
      const onda = new THREE.Mesh(GEO.anel, mat(F.cor, 0.7)); onda.position.set(x, y + 0.4, z); onda.renderOrder = 6;
      add(onda, 2.4, (e, k) => { onda.scale.setScalar(4 + k * 70); onda.material.opacity = 0.7 * (1 - k); });
      // o anel no chão em volta do herói e a coluna que nasce acima da cabeça dele (ele fica visível no centro)
      const anel = new THREE.Mesh(GEO.anel, mat(F.cor, 0.85)); anel.position.set(x, y + 0.2, z); anel.renderOrder = 6;
      add(anel, 2.4, (e, k) => { anel.scale.setScalar(5.5 + Math.min(1, k * 6) * 1.5); anel.material.opacity = 0.85 * (1 - k * k); });
      const col = new THREE.Mesh(GEO.coluna, mat(F.cor, 0.5)); col.position.set(x, y + 4.2, z); col.renderOrder = 6;
      add(col, 2.4, (e, k) => { col.scale.set(2.6 * (1 - k * 0.5), 60 * Math.min(1, k * 5), 2.6 * (1 - k * 0.5)); col.material.opacity = 0.42 * (1 - k); });
      arena.cameraLenta?.(0.35, 0.9);
      // o nome de quem soltou (rodada 4: o nome primeiro; a classe fica na ficha)
      const nome = pecas.herois?.nome?.(H.id) || classeDe(H.classe).titulo;
      anunciar(`Suprema: ${F.nome}`, { sub: `${nome} · pedido épico`, cor: F.cor, seg: 2.8 });
      // (rodada 4: na partida com elenco real a câmera fecha em quem soltou, para o rosto e o nome se lerem)
      arena.elencoEvento?.({ tipo: 'suprema', x, z, prioridade: 3, ...(arena.nossa ? { zoom: 6.5, heroi: H.id, dur: 5 } : {}) });
    }
  }

  // ---------- invocações (as equipes de agentes) e aura ----------
  // Cada equipe é uma figura de capuz que paira em volta do herói que a chamou: manto escuro com um toque da cor da
  // frente e a fenda de luz acesa nessa cor. Duas chamadas para todas (o manto e a luz).
  const NI = 12 * 6;
  const geoAliado = geometriaDoAliado();
  const aliadoManto = new THREE.InstancedMesh(geoAliado.manto, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85, flatShading: true }), NI);
  const aliadoLuz = new THREE.InstancedMesh(geoAliado.luz, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), NI);
  for (const m of [aliadoManto, aliadoLuz]) { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NI * 3).fill(1), 3); m.count = 0; m.frustumCulled = false; g.add(m); }
  aliadoManto.name = 'equipes-de-agentes';
  // a frente de cada equipe chamada: { herói: { causa, frentes: ['meio', 'baixo', …] } }, da invocação mais recente
  const equipesDe = new Map(), escalaAliado = new Map();
  function frentesDe(H, t) {
    const memo = equipesDe.get(H.id); if (memo && t - memo.t < 0.5 && memo.n === H.invocacoes) return memo.frentes;
    const ultima = arena.lances?.().filter((l) => l.tipo === 'invocacao' && l.heroi === H.id && l.em <= (arena.relogio.agora ?? Infinity)).at(-1);
    const chave = ultima ? `${ultima.causa}:${ultima.n}` : '';
    if (memo && memo.chave === chave) { memo.t = t; memo.n = H.invocacoes; return memo.frentes; }
    const eq = ultima && arena.nossa?.equipesPorSeq?.[ultima.causa];
    const frentes = [];
    if (eq) for (const [e, n] of Object.entries(eq)) for (let i = 0; i < Math.min(12, +n || 0); i++) frentes.push(frenteDaEquipe(e));
    // as frentes misturadas na roda (uma de cada vez), para a cor de cada uma se ler
    const porFrente = ['cima', 'meio', 'baixo'].map((f) => frentes.filter((x) => x === f));
    const roda = []; while (porFrente.some((l) => l.length)) for (const l of porFrente) if (l.length) roda.push(l.shift());
    equipesDe.set(H.id, { chave, frentes: roda, t, n: H.invocacoes });
    return roda;
  }
  const aura = new THREE.InstancedMesh(GEO.anel, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }), 16);
  aura.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(48).fill(1), 3); aura.count = 0; aura.frustumCulled = false; aura.renderOrder = 5; g.add(aura);

  // ---------- mensageiro e fogos ----------
  let mens = null, corpoMens = null;
  // rodada 2: o mensageiro é carregado na instalação (na rodada 1 ele carregava na hora do lance e chegava
  // tarde, com a câmera já indo embora)
  const corpoPronto = buildCharacter({ char: 'rogue', outfit: '#ffd76a', parts: {} }, 'mensageiro', '#ffd76a').then((c) => { corpoMens = c; c.root.scale.setScalar(1.3); return c; }).catch(() => null);
  const fagulhas = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.3, 0), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), 240);
  fagulhas.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(720).fill(1), 3); fagulhas.count = 0; fagulhas.frustumCulled = false; fagulhas.renderOrder = 7; g.add(fagulhas);
  const fogos = [];
  async function mensageiro(l) {
    if (!corpoMens) await corpoPronto;
    if (!corpoMens) return;
    if (!mens) g.add(corpoMens.root);
    // chega correndo da beira do rio pela rota do meio até a praça; "volta" é o caminho ao contrário
    mens = { t: 0, dur: 7, ok: l.ok, volta: !!l.volta };
    corpoMens.play('Running_A', { fade: 0 });
    // a câmera vai com ele, do portão (a beira do rio, na rota do meio) até a praça (atualizar o acompanha)
    // rodada 3: o portão de luz. Na beira do rio (ou na praça, na volta) um arco dourado sobe do chão em 0,35 s, o
    // mensageiro sai dele correndo e o arco se apaga em 2 s: ele não surge do nada no meio da rota
    const f0 = mens.volta ? 0.04 : 0.46, p0 = naRota(1, Math.max(0.07, f0), 0.8), y0 = alturaEm(p0.x, p0.z);
    const arco = new THREE.Group(); arco.position.set(p0.x, y0, p0.z); arco.rotation.y = Math.atan2(p0.dx, p0.dz) + Math.PI / 2;
    const mArco = mat('#ffd76a', 0.9);
    for (const sx of [-1, 1]) { const c = new THREE.Mesh(GEO.coluna, mArco); c.scale.set(0.28, 3.6, 0.28); c.position.x = sx * 1.6; arco.add(c); }
    const verga = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.22, 6, 18, Math.PI), mArco); verga.position.y = 3.6; arco.add(verga);
    const chao = new THREE.Mesh(GEO.anel, mArco); chao.scale.setScalar(2.2); arco.add(chao);
    arco.traverse((o) => { o.renderOrder = 6; });
    add(arco, 2.2, (e, k) => { arco.scale.set(1, Math.min(1, k * 6.3), 1); mArco.opacity = 0.9 * (k < 0.5 ? 1 : 1 - (k - 0.5) / 0.5); });
  }
  function soltarFogos(x, y, z) {
    if (red) return;
    const cores = ['#ffd76a', '#ff6a9a', '#7fe0ff', '#9aff7a'];
    for (let b = 0; b < 5; b++) {
      const cx = x + (rnd() - 0.5) * 16, cz = z + (rnd() - 0.5) * 16, cy = y + 16 + rnd() * 8, c = new THREE.Color(cores[b % 4]);
      for (let k = 0; k < 40; k++) { const a = rnd() * 6.28, el = rnd() * 3.14 - 1.57, v = 5 + rnd() * 3; fogos.push({ x: cx, y: cy, z: cz, vx: Math.cos(a) * Math.cos(el) * v, vy: Math.sin(el) * v, vz: Math.sin(a) * Math.cos(el) * v, t: -b * 0.35, dur: 1.4, c }); }
    }
  }

  // ---------- nível e item ----------
  function nivel(l) {
    const H = heroi(l.heroi); if (!H) return;
    const C = classeDe(H.classe);
    for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(GEO.anel, mat(C.cor, 0.85)); a.renderOrder = 6; add(a, 1.6, (e, k) => { const kk = Math.max(0, k - i * 0.12); a.position.set(H.x, (H.y ?? 0) + 0.2 + kk * 4.5, H.z); a.scale.setScalar(1.6 * (1 - kk * 0.4)); a.material.opacity = 0.85 * (1 - kk); }); }
    H.el?.classList.add('subiu'); depois(1.6, () => H.el?.classList.remove('subiu'));
  }
  const NOME_ITEM = { 'estandarte-da-travessia': 'Estandarte da travessia', 'escudo-da-linha': 'Escudo da linha', 'selo-da-mescla': 'Selo da mescla', 'pedra-da-torre': 'Pedra da torre', 'lanterna-do-rio': 'Lanterna do rio', 'fogo-do-mensageiro': 'Fogo do mensageiro' };
  function item(l, id = l.heroi) {
    const H = heroi(id); if (!H) return;
    const o = new THREE.Mesh(GEO.orbe, mat('#ffd76a', 0.95)); o.renderOrder = 7;
    add(o, 1.8, (e, k) => { o.position.set(H.x, (H.y ?? 0) + 4.6 + k * 1.2, H.z); o.scale.setScalar(0.35 + 0.25 * Math.sin(k * Math.PI)); o.material.opacity = 0.95 * (1 - k * k); });
    // o nome do feito na placa; com a marca da empresa na pasta local, o pictograma da família dela ao lado
    if (H.el) { const s = document.createElement('em'); s.className = 'item'; s.innerHTML = `${pecas.marca?.picto?.(`item:${l.item}`) || ''}${(NOME_ITEM[l.item] || 'item').replace(/[&<>]/g, '')}`; H.el.appendChild(s); depois(2.6, () => s.remove()); }
  }

  // ---------- a queda do Núcleo: a onda de luz e o anúncio ----------
  function nucleoCai(q) {
    const [x, z] = NUCLEO[q.lado], y = alturaEm(x, z);
    anunciar('Objetivo cumprido', { sub: 'o Núcleo adversário caiu: vitória do time', cor: '#ffd76a', grande: true, seg: 6 });
    // a onda de luz sai do Núcleo e corre o mapa inteiro em 3 s (dourada, sem branco)
    const onda = new THREE.Mesh(GEO.anel, mat('#ffcf5a', 0.8)); onda.position.set(x, y + 1, z); onda.renderOrder = 6;
    add(onda, 2.2, (e, k) => { onda.scale.setScalar(6 + k * 300); onda.material.opacity = (red ? 0.4 : 0.8) * (1 - k); });
    const disco = new THREE.Mesh(GEO.disco, mat('#ffb040', 0.35)); disco.position.set(x, y + 0.6, z); disco.renderOrder = 5;
    add(disco, 2.0, (e, k) => { disco.scale.setScalar(4 + k * 300); disco.material.opacity = (red ? 0.12 : 0.28) * (1 - k); });
    // poeira grande e fogos sobre a nossa base
    pecas.tropas?.soltar(x, y + 6, z, 40, '#d8ccb6', 14, 0.9, 1.8);
    depois(1.8, () => { const [bx, bz] = NUCLEO.nos; soltarFogos(bx, alturaEm(bx, bz), bz); });
    arena.elencoEvento?.({ tipo: 'nucleo', x, z, prioridade: 5, dur: 9 });
  }

  const desliga = [];
  desliga.push(arena.aoLance((l) => {
    // (rodada 1 das ações) no episódio, o pedido do dono é a Voz e as equipes saem do Círculo (acoes.js): a
    // habilidade, a suprema e as luzes em órbita do gênero ficam fora da tela (ROTEIRO.md, 1.1 e 1.4)
    const ep = !!pecas.acoes?.episodio;
    if (!ep && (l.tipo === 'habilidade' || l.tipo === 'trabalho_longo')) habilidade({ ...l, escala: l.escala || 'pequena', energia: l.energia ?? 0.4 }, false);
    if (!ep && l.tipo === 'suprema') habilidade(l, true);
    if (l.tipo === 'mensageiro') mensageiro(l);
    if (l.tipo === 'nivel') nivel(l);
    if (l.tipo === 'item') for (const id of Array.isArray(l.herois) && l.herois.length ? l.herois : [l.heroi]) item(l, id);
  }));
  desliga.push(arena.aoQueda((q) => { if (q.tipo === 'nucleo') nucleoCai(q); }));
  desliga.push(arena.aoReinicio(() => {
    equipesDe.clear(); escalaAliado.clear();
    // a nossa partida (real) não tem partida seguinte: a gravação toca de novo, do começo
    if (arena.nossa) anunciar('A partida recomeça', { sub: 'a mesma gravação, do começo', cor: '#7fe0ff', seg: 3.5 });
    else anunciar('A partida seguinte começa', { sub: 'um novo objetivo, as torres de pé de novo', cor: '#7fe0ff', seg: 3.5 });
  }));

  const o3 = new THREE.Object3D(), cor = new THREE.Color(), tmpCor = new THREE.Color();
  const suaveE = (k) => k * k * (3 - 2 * k);
  function atualizar(dt, t) {
    for (let i = efeitos.length - 1; i >= 0; i--) {
      const e = efeitos[i]; e.t += dt; const k = Math.min(1, e.t / e.dur);
      e.f(e, k, dt);
      // tudo some: opacidade cai no último terço
      if (k > 0.66) e.obj.traverse((o) => { if (o.material && o.material.opacity != null && !e.semFade) o.material.opacity *= 0.9; });
      if (k >= 1) { g.remove(e.obj); e.obj.traverse((o) => o.material?.dispose?.()); efeitos.splice(i, 1); }
    }
    // invocações e aura de cada herói (do retrato: invocacoes, aura e sequência abertas)
    let nw = 0, na = 0;
    for (const H of pecas.herois?.herois.values() || []) {
      if (H.y == null) continue;
      const C = classeDe(H.classe), n = pecas.acoes?.episodio ? 0 : Math.min(12, H.invocacoes || 0);
      // a escala de cada figura anda até 1 (chamada) ou 0 (desfeita) em 0,4 s: elas surgem e se desfazem, não piscam
      let esc = escalaAliado.get(H.id); if (!esc) { esc = new Float32Array(12); escalaAliado.set(H.id, esc); }
      const frentes = n > 0 ? frentesDe(H, t) : [];
      for (let i = 0; i < 12 && nw < NI; i++) {
        esc[i] = Math.max(0, Math.min(1, esc[i] + (i < n ? 1 : -1) * dt / 0.4));
        if (esc[i] <= 0.001) continue;
        // duas rodas em volta do herói (seis por volta), devagar, pairando um palmo acima do chão
        const roda = i < 6 ? 0 : 1, nr = roda ? Math.max(1, Math.min(6, n - 6)) : Math.min(6, Math.max(1, n));
        const a = (red ? 0 : t * (roda ? -0.22 : 0.3)) + ((i % 6) / nr) * Math.PI * 2 + roda * 0.5, r = roda ? 4.6 : 3.3;
        const x = H.x + Math.cos(a) * r, z = H.z + Math.sin(a) * r, y = alturaEm(x, z) + 0.18 + (red ? 0 : Math.sin(t * 2.1 + i) * 0.1);
        // de frente para fora da roda, puxado para a câmera: a fenda acesa (a cor da frente) fica à vista
        const cx = arena.camera.cam.position.x - x, cz = arena.camera.cam.position.z - z, cl = Math.hypot(cx, cz) || 1;
        o3.position.set(x, y, z); o3.rotation.set(0, Math.atan2(Math.cos(a) + 1.4 * cx / cl, Math.sin(a) + 1.4 * cz / cl), 0); o3.scale.setScalar(0.92 * suaveE(esc[i])); o3.updateMatrix();
        const fc = frentes.length ? FRENTE[frentes[i % frentes.length]].cor : C.cor;
        aliadoManto.setMatrixAt(nw, o3.matrix); aliadoManto.setColorAt(nw, cor.set('#262a36').lerp(tmpCor.set(fc), 0.22));
        aliadoLuz.setMatrixAt(nw, o3.matrix); aliadoLuz.setColorAt(nw, cor.set(fc)); nw++;
      }
      if ((H.aura || H.sequencia) && na < 16) {
        o3.position.set(H.x, H.y + 0.14, H.z); o3.rotation.set(0, t, 0); o3.scale.setScalar(1.9 + (red ? 0 : Math.sin(t * 4) * 0.18)); o3.updateMatrix();
        aura.setMatrixAt(na, o3.matrix); aura.setColorAt(na, cor.set(C.cor)); na++;
      }
    }
    for (const m of [aliadoManto, aliadoLuz]) { m.count = nw; m.visible = nw > 0; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    aura.count = na; aura.visible = na > 0; aura.instanceMatrix.needsUpdate = true; aura.instanceColor.needsUpdate = true;
    // mensageiro
    if (mens && corpoMens) {
      mens.t += dt; const k = Math.min(1, Math.max(0, mens.t - 0.35) / mens.dur), f = mens.volta ? 0.04 + k * 0.42 : 0.46 - k * 0.42;
      corpoMens.root.scale.setScalar(1.3 * Math.min(1, 0.15 + mens.t / 0.4)); // sai do portão
      let x, z;
      if (f > 0.06) { const p = naRota(1, f, 0.8); x = p.x; z = p.z; corpoMens.root.rotation.y = Math.atan2(p.dx, p.dz) + (mens.volta ? 0 : Math.PI); }
      else { x = PRACA.nos[0]; z = PRACA.nos[1]; }
      corpoMens.root.position.set(x, alturaEm(x, z), z); corpoMens.update(dt);
      // a câmera acompanha a corrida (prioridade acima da suprema e do choque, abaixo de torre, Guardião e Núcleo)
      if (mens.t < mens.dur + 1.5 && t - (mens.cam ?? -9) > 0.4) { mens.cam = t; arena.elencoEvento?.({ tipo: 'mensageiro', x, z: z + 1, prioridade: 3.5, dur: 4, zoom: 6.4, seguir: true }); }
      // o rastro dourado de quem corre (miolo claro): lê de longe que ele traz notícia
      if (!mens.feito && ((t * 9) % 1) < dt * 9) pecas.tropas?.soltar(x, alturaEm(x, z) + 1.2, z, 2, '#ffe9a0', 1.2, 0.18, 0.5);
      if (k >= 1 && !mens.feito) { mens.feito = true; corpoMens.play(mens.ok ? 'Cheering' : 'Idle_A'); if (mens.ok && !mens.volta) soltarFogos(PRACA.nos[0], alturaEm(PRACA.nos[0], PRACA.nos[1]), PRACA.nos[1]); }
      if (mens.t > mens.dur + 2.5) { g.remove(corpoMens.root); mens = null; }
    }
    let nf = 0;
    for (let i = fogos.length - 1; i >= 0; i--) {
      const p = fogos[i]; p.t += dt; if (p.t >= p.dur) { fogos.splice(i, 1); continue; } if (p.t < 0) continue;
      p.vy -= 4 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (nf < 240) { o3.position.set(p.x, p.y, p.z); o3.scale.setScalar(1 - p.t / p.dur); o3.updateMatrix(); fagulhas.setMatrixAt(nf, o3.matrix); fagulhas.setColorAt(nf, p.c); nf++; }
    }
    fagulhas.count = nf; fagulhas.visible = nf > 0; fagulhas.instanceMatrix.needsUpdate = true; fagulhas.instanceColor.needsUpdate = true;
  }
  desliga.push(arena.aoQuadro(atualizar));
  return {
    FAMILIA,
    /** Laboratório (?lab=habilidades): a forma da família na escala, num ponto do chão, sem lance. */
    testar(familia, escala, x, z) { habilidade({ familia, escala, energia: 0.8, _em: { x, z, y: alturaEm(x, z), rumo: 0, classe: 'aprendiz', nivel: 1 } }, false); },
    descartar() { for (const d of desliga) d(); cena.remove(g); } };
}
