// Os heróis: um aventureiro KayKit por pessoa ou agente, com o personagem da classe (public/arquetipos.js),
// maior que a tropa (como o gênero faz), anel no chão na cor da classe e, por cima, a placa com o título, o nível
// e a barra. Tudo o que o herói faz vem do retrato e dos lances:
//   heroi_entra: surge na fonte e anda até a rota dele;  heroi_trabalha: fica na frente da rota, atrás da onda;
//   adversárias na rota (choque, pressão): luta com elas;  adversarias_abatidas por ele: o golpe forte;
//   heroi_descansa: senta onde está (na rota) ou volta à fonte;  reuniao: vai à praça da base;
//   Guardião aberto com ele na lista: vai à cova;  heroi_sai: volta à fonte e some;  classe: troca o personagem.
// O herói anda pela rota (a fração da curva), não atravessa a mata, exceto no caminho da cova.
//
// Rodada 4 (a nossa partida): quem tem aparência no elenco real (arena.nossa, da pasta local) ganha o corpo dele
// (pessoas.js: a pessoa com a cara dela; o agente de IA de capuz, sem rosto, com a luz dele). Todo agente de IA, de
// qualquer partida, é de capuz e luz: pessoa e agente se distinguem sem texto. A placa diz só o nome (a classe vai
// para a ficha); sem nome, o título da classe.
import * as THREE from 'three';
import { buildCharacter } from '/avatars.js';
import { ROTAS, FONTE, PRACA, COVAS } from '../planta.js';
import { naRota, fracaoDe, classeDe, ROTA_IDX, semente } from './comum.js';
import { lerAparencia, montarPessoa, montarAgente } from './pessoas.js';
import { montarDirecao, ehDirecao } from './direcao.js';
import { corDoReal } from './nomes.js';

const VEL = 7.5, ESCALA = 1.42, BASE_F = 0.035;
const LUZ_AGENTE = '#dff1ff'; // a luz do agente de IA no capuz (as equipes dele levam a cor da frente: efeitos.js)
/** Os códigos de herói de um lance: `heroi`, ou a lista `herois` (o lance que junta vários, versão 4 das regras). */
export const idsDoLance = (l) => (Array.isArray(l.herois) && l.herois.length ? l.herois : l.heroi != null ? [l.heroi] : []);

export async function instalar(arena, pecas) {
  const { cena, alturaEm } = arena, cam = arena.camera.cam;
  const tropas = pecas.tropas;
  const g = new THREE.Group(); g.name = 'elenco-herois'; cena.add(g);
  const rnd = semente(33);
  const herois = new Map();
  const camada = document.createElement('div'); camada.className = 'rotulos'; document.body.appendChild(camada);
  const v = new THREE.Vector3();

  // marcador de longe (o esqueleto animado só de perto): um losango na cor da classe sobre um pilar
  const marcaGeo = new THREE.OctahedronGeometry(1, 0); marcaGeo.scale(0.9, 1.4, 0.9);
  const marcas = new THREE.InstancedMesh(marcaGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), 16);
  marcas.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(48).fill(1), 3); marcas.count = 0; marcas.frustumCulled = false; g.add(marcas);

  // o corpo: a pessoa do elenco real com a aparência dela; o agente de IA de capuz; os outros, o aventureiro da classe
  async function corpoDe(h) {
    const C = classeDe(h.classe), real = arena.nossa?.herois?.[h.id];
    const agente = real ? real.tipo === 'agente' : !!h.agente;
    try {
      if (!agente && real?.aparencia) return await montarPessoa(lerAparencia(real.aparencia), h.id);
      // a direção (o agente do elenco real cujo papel é "a direção"): a figura de luz quente, corpo próprio
      if (agente && ehDirecao(real)) return await montarDirecao(h.id);
      if (agente) return await montarAgente(h.id, { luz: LUZ_AGENTE, tinta: C.cor });
    } catch (e) { console.warn(`herói ${h.id}: corpo próprio falhou (${e.message}); vai o da classe`); }
    return buildCharacter({ char: C.personagem || 'knight', outfit: C.cor, parts: { HelmetVisor: false } }, h.id, C.cor);
  }
  async function montarCorpo(h) {
    const C = classeDe(h.classe);
    const c = await corpoDe(h);
    c.root.traverse((o) => { if (o.isMesh) { o.castShadow = arena.pesado; o.receiveShadow = false; } });
    c.root.scale.setScalar(ESCALA);
    // anel no chão na cor da classe, com borda escura (lê sobre a terra clara da rota)
    const anel = new THREE.Mesh(new THREE.RingGeometry(0.82, 1.12, 32), new THREE.MeshBasicMaterial({ color: corDoHeroi(h), transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false }));
    const borda = new THREE.Mesh(new THREE.RingGeometry(1.12, 1.24, 32), new THREE.MeshBasicMaterial({ color: '#120c08', transparent: true, opacity: 0.7, depthWrite: false }));
    for (const a of [anel, borda]) { a.rotation.x = -Math.PI / 2; a.position.y = 0.09; a.renderOrder = 2; c.root.add(a); }
    // faixa de nível, lida sem ler a barra: 1 a 4 nenhum aro a mais; 5 a 9 um aro de prata; 10 ou mais, dois de ouro
    c.aros = [1.36, 1.56].map((r, i) => { const m = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.12, 32), new THREE.MeshBasicMaterial({ color: '#e8e4dc', transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.1; m.renderOrder = 2; m.visible = false; c.root.add(m); return m; });
    c.play('Idle_A', { fade: 0 });
    return c;
  }
  function placa(h) {
    const el = document.createElement('div'); el.className = 'rotulo';
    el.innerHTML = '<span class="nv"></span><span class="nome"></span><i class="barra"><b></b></i>';
    // a placa abre a ficha do herói (ficha.js); o clique não chega ao mapa
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    el.addEventListener('click', (e) => { e.stopPropagation(); pecas.ficha?.abrir(h.id); });
    camada.appendChild(el);
    return el;
  }
  /** O nome que a tela mostra: o nome de exibição; sem nome, o título da classe (nunca o código). */
  const nomeDe = (H) => { const n = arena.nomeDe?.(H.id); return n || classeDe(H.classe).titulo; };
  async function novoHeroi(r, entrou) {
    const H = { id: r.id, classe: r.classe, nivel: r.nivel, agente: r.agente, estado: r.estado, rota: ROTA_IDX[r.rota] ?? 1, on: null, f: 0, x: FONTE.nos[0] + (rnd() - 0.5) * 3, z: FONTE.nos[1] + (rnd() - 0.5) * 3, rumo: Math.PI * 0.75, vida: 1, alfa: entrou ? 0 : 1, anim: '', golpeAte: 0, onde: null, lat: (rnd() < 0.5 ? -1 : 1) * (2.6 + rnd() * 0.8) /* ao lado da onda, não dentro dela */, corpo: null, el: placa(r), carregando: true, real: arena.nossa?.herois?.[r.id] || null };
    herois.set(r.id, H);
    try { H.corpo = await montarCorpo(H); g.add(H.corpo.root); H.identidade = H.corpo.identidade || null; H.el.classList.toggle('ia', !!H.corpo.agenteIA); H.el.classList.toggle('direcao', !!H.corpo.direcao); if (entrou) forcar(H, 'Spawn_Ground', 1.2); } catch (e) { console.warn(`herói ${r.id}: ${e.message}`); }
    H.carregando = false;
    if (!entrou) porNoLugar(H);
    return H;
  }
  // pulo (?t=): o herói já está onde a partida o pôs, sem a fila de chegada
  // (rodada 2 do episódio: já virado para onde o lugar pede, sem girar nos primeiros quadros)
  function porNoLugar(H) {
    H.covaDesde = -1e9;
    let alvo = alvoDe(H);
    // (rodada 2 do episódio) no pulo, o dono já está no alto do Mirante, e não no pé da escada (o caminho dele é por ela)
    const Ac = pecas.acoes, Mi = Ac?.LUGAR?.mirante;
    if (Ac?.episodio && Mi && H.id === lider() && !alvo.mirante && (H.estado !== 'fora' || liderEmCena())) alvo = Ac.caminhoDoLider({ x: Mi.x, z: Mi.z });
    const A = alvo.tipo === 'aqui' ? { tipo: 'rota', r: H.rota, f: fTorreFora(H.rota) + 2 / ROTAS[H.rota].comp } : alvo;
    if (A.tipo === 'rota') { H.on = A.r; H.f = A.f; const p = naRota(H.on, H.f, H.lat); H.x = p.x; H.z = p.z; } else { H.x = A.x; H.z = A.z; }
    if (A.rumo != null) { H.rumo = A.rumo; if (H.corpo) H.corpo.root.rotation.y = A.rumo; }
  }

  // um gesto que o lance pede (golpe forte, habilidade, aceno), pelo relógio da tela
  function forcar(H, anim, seg) { H.forcado = { anim, ate: arena.relogio.tela + seg }; }

  // ---------- para onde o herói vai ----------
  function frenteDaRota(r) {
    const { ondas, advs } = tropas.frentes();
    let nossa = -1, deles = 2, briga = null;
    for (const w of ondas.values()) if (w.rota === r && !w.saindo) nossa = Math.max(nossa, w.f);
    for (const b of advs.values()) if (b.rota === r && !b.morte) { if (b.f < deles) { deles = b.f; briga = b; } }
    return { nossa, deles, briga };
  }
  const fTorreFora = (r) => { const T = arena.planta.TORRES.find((t) => t.id === `nos-${ROTAS[r].id}-1`); return T ? T.s / ROTAS[r].comp : 0.3; };
  function alvoDe(H) {
    // (rodada 1 das ações) uma cena das nossas ações manda o herói a um lugar e um gesto (acoes.js), por um tempo
    if (H.cena && arena.relogio.tela < H.cena.ate && H.estado !== 'fora') return { tipo: 'ponto', x: H.cena.x, z: H.cena.z, cena: H.cena };
    H.cena = null;
    // na nossa partida (o episódio), cada personagem tem o seu lugar fixo: o líder no Mirante, a direção na Praça
    // (ROTEIRO.md, regra 20); o caminho até lá é de acoes.js (a escada do Mirante)
    const A = pecas.acoes;
    // nas cenas em que o roteiro põe o dono no Mirante (roteiro.lider), ele fica lá mesmo com a partida o dando por
    // fora: sem isso, o retrato de cada quadro o manda à fonte e ele some no meio do plano dele (o corte do 1:58)
    if (A?.episodio && H.estado === 'fora' && H.id === lider() && liderEmCena()) return A.caminhoDoLider(H);
    if (A?.episodio && H.estado !== 'fora') {
      if (H.id === lider()) return A.caminhoDoLider(H);
      if (direcaoE(H.id)) return { tipo: 'ponto', ...A.lugarDaDirecao(), lugar: true };
    }
    const ret = arena.retrato();
    const gu = ret?.guardiao?.find((x) => x && x.herois.includes(H.id));
    // a direção não sai da arena nem senta na rota: sem ação, fica ao lado do líder na base
    if (direcaoE(H.id) && (H.estado === 'fora' || H.estado === 'descansa')) return aoLadoDoLider(H);
    if (H.estado === 'fora') return { tipo: 'ponto', x: FONTE.nos[0], z: FONTE.nos[1], some: true };
    // rodada 2: os heróis chegam à cova um a um (1,6 s entre um e outro, na ordem da partida)
    if (gu && H.estado === 'trabalha') { H.covaDesde ??= arena.relogio.tela; if (arena.relogio.tela - H.covaDesde < Math.max(0, gu.herois.indexOf(H.id)) * 1.6) return { tipo: 'aqui' }; }
    if (!gu) H.covaDesde = null;
    if (gu && H.estado === 'trabalha') { const c = COVAS.find((k) => k.lado === gu.cova); const idx = Math.max(0, gu.herois.indexOf(H.id)), m = Math.max(1, gu.herois.length); const ux = c.rioPos[0] - c.pos[0], uz = c.rioPos[1] - c.pos[1], sg = gu.cova === 'nos' ? 1 : -1; const a = Math.atan2(sg * ux, -sg * uz) + (idx - (m - 1) / 2) * 0.42; return { tipo: 'ponto', x: c.pos[0] + Math.cos(a) * 8.6, z: c.pos[1] + Math.sin(a) * 8.6, cova: c }; } // (rodada 2: em leque do lado da câmera, do lado da margem que fica de frente para a câmera, fora do relicário branco, para nenhum ficar atrás dele)
    if (H.estado === 'reuniao') return { tipo: 'ponto', x: PRACA.nos[0] + H.lat * 1.3, z: PRACA.nos[1] - H.lat * 0.4 };
    if (H.estado === 'descansa' && H.onde === 'fonte') return { tipo: 'ponto', x: FONTE.nos[0] + H.lat * 1.6, z: FONTE.nos[1] - 3.5 };
    if (H.estado === 'descansa') return { tipo: 'aqui' };
    const { nossa, deles, briga } = frenteDaRota(H.rota);
    const comp = ROTAS[H.rota].comp;
    // tropas adversárias na rota: o herói vai bater nelas (na frente da nossa onda, ou diante da nossa torre)
    // (rodada 2: no flanco do choque, na beira da rota, para não ficar em cima da tropa e a luta se ler)
    if (briga && (briga.estado === 'choque' || briga.estado === 'pressiona')) return { tipo: 'rota', r: H.rota, f: Math.max(0.06, deles - 1.4 / comp), luta: briga, flanco: true };
    // o cerco da rota (as ondas que cruzaram e batem na torre deles): o herói avança com ele, um pouco atrás
    const cerco = tropas.frentes().cercos[H.rota];
    const fc = cerco.tropas.length ? fracaoDe(H.rota, cerco.tropas[0].x, cerco.tropas[0].z) : -1;
    if (fc > 0 && fc > nossa) return { tipo: 'rota', r: H.rota, f: Math.max(0.06, fc - 5 / comp) };
    if (nossa > 0) return { tipo: 'rota', r: H.rota, f: Math.max(0.06, nossa - 3.2 / comp) };
    return { tipo: 'rota', r: H.rota, f: fTorreFora(H.rota) + 2 / comp };
  }

  // a cor do herói (anel, placa, marca de longe): a da classe; a da direção é a luz quente dela
  const corDoHeroi = (H) => corDoReal(arena.nossa?.herois?.[H.id]) || classeDe(H.classe).cor;
  // ---------- a direção (rodada 4): fica ao lado do líder na base e anda até onde a ação dela acontece ----------
  const direcaoE = (id) => ehDirecao(arena.nossa?.herois?.[id]);
  /** O líder: a pessoa do elenco real cujo papel diz "líder" (senão, a primeira pessoa do elenco). */
  function lider() {
    const hs = Object.entries(arena.nossa?.herois || {}).filter(([, h]) => h?.tipo === 'pessoa');
    return (hs.find(([, h]) => /l[ií]der/i.test(String(h.papel || ''))) || hs[0] || [null])[0];
  }
  /** O episódio está numa cena que o roteiro marca com o dono no Mirante (a lista `lider`, em segundos do episódio). */
  // (rodada 2: com a folga de 1 µs das outras janelas do roteiro: o relógio a passo fixo soma 1/36 s e chega ao começo da
  // cena um nada antes, e sem a folga o dono só voltava ao Mirante um passo depois, fora do quadro do corte de 1:58)
  const liderEmCena = () => { const L = arena.episodio?.roteiro?.lider, t = arena.relogio?.partida; return Array.isArray(L) && t != null && L.some(([de, ate]) => t >= de - 1e-6 && t < ate - 1e-6); };
  function aoLadoDoLider(H) {
    const L = herois.get(lider());
    const naBase = (x, z) => Math.hypot(x - FONTE.nos[0], z - FONTE.nos[1]) < 30 || Math.hypot(x - PRACA.nos[0], z - PRACA.nos[1]) < 14;
    // o líder na base (na fonte ou na praça): a direção 2,6 à direita dele, um pouco à frente (do lado da câmera)
    if (L && L.y != null && L.estado !== 'fora' && L.on == null && naBase(L.x, L.z)) return { tipo: 'ponto', x: L.x + 2.6, z: L.z + 0.9, perto: L };
    // o líder longe da base ou fora da arena: a direção espera no lugar dela, na praça, ao lado do lugar dele
    return { tipo: 'ponto', x: PRACA.nos[0] + 1.4, z: PRACA.nos[1] + 2.2, perto: L && L.y != null && L.estado !== 'fora' ? L : null };
  }

  function andar(H, alvo, dt) {
    const passo = VEL * dt;
    if (alvo.tipo === 'aqui') return true;
    if (alvo.tipo === 'rota') {
      if (H.on === alvo.r) {
        const comp = ROTAS[H.on].comp, d = alvo.f - H.f;
        H.f += Math.sign(d) * Math.min(Math.abs(d), passo / comp);
        H.latV = (H.latV ?? H.lat) + ((alvo.flanco ? Math.sign(H.lat) * 5.6 : H.lat) - (H.latV ?? H.lat)) * Math.min(1, dt * 2);
        const p = naRota(H.on, H.f, H.latV); H.rumo = Math.atan2(p.dx, p.dz) + (d < 0 ? Math.PI : 0);
        const chegou = Math.abs(d) * comp < 0.3; H.x = p.x; H.z = p.z; return chegou;
      }
      if (H.on != null) return andar(H, { tipo: 'rota', r: H.on, f: BASE_F }, dt) && ((H.on = null), false);
      // fora da rota: vai até a entrada da rota (perto da base) e entra
      const e = naRota(alvo.r, BASE_F, H.lat);
      if (reto(H, e.x, e.z, passo)) { H.on = alvo.r; H.f = BASE_F; }
      return false;
    }
    // ponto: sai da rota no ponto mais perto do destino (a cova) ou pela base (fonte, praça)
    if (H.on != null) {
      const fs = alvo.cova ? fracaoDe(H.on, alvo.x, alvo.z) : BASE_F;
      if (andar(H, { tipo: 'rota', r: H.on, f: fs }, dt)) H.on = null;
      return false;
    }
    return reto(H, alvo.x, alvo.z, passo);
  }
  function reto(H, x, z, passo) {
    const dx = x - H.x, dz = z - H.z, d = Math.hypot(dx, dz);
    if (d < 0.3) return true;
    H.x += dx / d * Math.min(d, passo); H.z += dz / d * Math.min(d, passo); H.rumo = Math.atan2(dx, dz);
    return false;
  }

  // ---------- lances ----------
  const desliga = [];
  desliga.push(arena.aoLance((l) => { for (const id of idsDoLance(l)) lanceDe(l, id); }));
  function lanceDe(l, id) {
    const H = herois.get(id);
    if (l.tipo === 'heroi_entra' && !H) novoHeroi({ id, classe: l.classe, nivel: l.nivel, agente: l.agente, estado: 'trabalha', rota: l.rota }, true);
    if (!H) return;
    if (l.tipo === 'heroi_entra') { H.estado = 'trabalha'; H.saindo = false; H.alfa = Math.min(H.alfa, 1); }
    if (l.tipo === 'heroi_descansa') H.onde = l.onde;
    if (l.tipo === 'classe' && l.classe !== H.classe) {
      H.classe = l.classe;
      montarCorpo(H).then((c) => { if (H.corpo) g.remove(H.corpo.root); H.corpo = c; H.identidade = c.identidade || null; g.add(c.root); H.anim = ''; forcar(H, 'Spawn_Ground', 1.2); }).catch(() => {});
    }
    if (l.tipo === 'nivel') H.nivel = l.nivel;
    if (l.tipo === 'adversarias_abatidas' && l.por === 'heroi') { H.golpeAte = arena.relogio.tela + 1.1; forcar(H, classeDe(H.classe).personagem === 'mage' ? 'Throw' : 'Chop', 1.1); }
    if (l.tipo === 'habilidade' || l.tipo === 'suprema') forcar(H, l.tipo === 'suprema' ? 'Cheering' : 'Throw', l.tipo === 'suprema' ? 1.8 : 0.9);
    if (l.tipo === 'gesto') forcar(H, l.gesto === 'acenar' ? 'Waving' : 'Cheering', 2);
    if (l.tipo === 'chamado') forcar(H, 'Waving', 2);
  }
  async function sincronizar(ret, imediato) {
    // (rodada 2 do episódio) todos entram na lista de uma vez: novoHeroi registra o herói antes de esperar o corpo. Um
    // por vez, quem ainda esperava a vez não estava na lista no quadro seguinte ao corte, e o quadro o criava de novo,
    // entrando pela Fonte (a direção andava até a Praça por 2 s depois de 2:10, em vez de já estar lá)
    const lista = (ret?.herois || []).map((r) => {
      const H = herois.get(r.id);
      return !H && (r.estado !== 'fora' || direcaoE(r.id)) ? novoHeroi(r, !imediato).then((N) => [r, N]) : [r, H];
    });
    for (const [r, H] of await Promise.all(lista)) {
      if (!H) continue;
      H.estado = r.estado; H.nivel = r.nivel; H.rota = ROTA_IDX[r.rota] ?? H.rota; H.agente = r.agente; H.aura = r.aura; H.invocacoes = r.invocacoes;
      if (r.classe !== H.classe && imediato) H.classe = r.classe;
    }
  }
  desliga.push(arena.aoReinicio((ret) => { for (const H of herois.values()) { if (H.corpo) g.remove(H.corpo.root); H.el.remove(); } herois.clear(); sincronizar(ret, true); }));
  await sincronizar(arena.retrato(), true);

  // ---------- quadro ----------
  const o3 = new THREE.Object3D(), cor = new THREE.Color();
  function atualizar(dt) {
    const ret = arena.retrato();
    if (ret) for (const r of ret.herois) { const H = herois.get(r.id); if (H) { H.estado = r.estado; H.nivel = r.nivel; H.rota = ROTA_IDX[r.rota] ?? H.rota; H.aura = r.aura; H.sequencia = r.sequencia; H.invocacoes = r.invocacoes; } else if ((r.estado !== 'fora' || direcaoE(r.id)) && !herois.has(r.id)) novoHeroi(r, true); }
    const cp = cam.position, W = innerWidth, Hh = innerHeight;
    let nm = 0;
    for (const H of herois.values()) {
      if (H.carregando) continue;
      const alvo = alvoDe(H);
      const chegou = andar(H, alvo, dt);
      const y = alturaEm(H.x, H.z) + (pecas.acoes?.alturaPalco?.(H.x, H.z) || 0);
      // luta: adversárias vivas a menos de 7, com o herói trabalhando (o lance as pôs ali)
      const perto = H.estado === 'trabalha' && tropas ? tropas.perto(H.x, H.z, 7.5, 'eles') : [];
      const brigando = perto.length > 0 && chegou;
      const tGuard = alvo.cova && chegou;
      if (brigando) { const u = perto[0]; H.rumo = Math.atan2(u.x - H.x, u.z - H.z); }
      if (tGuard) H.rumo = Math.atan2(alvo.cova.pos[0] - H.x, alvo.cova.pos[1] - H.z);
      if (alvo.some && chegou) { H.alfa -= dt * 1.2; if (H.alfa <= 0) { if (H.corpo) g.remove(H.corpo.root); H.el.remove(); herois.delete(H.id); continue; } }
      else H.alfa = Math.min(1, H.alfa + dt * 1.5);
      const mago = classeDe(H.classe).personagem === 'mage';
      let anim = 'Idle_A';
      if (!chegou) anim = 'Running_A';
      else if (alvo.cena) { anim = alvo.cena.anim || 'Idle_A'; if (alvo.cena.rumo != null) H.rumo = alvo.cena.rumo; }
      else if (alvo.lugar || alvo.mirante) { anim = 'Idle_A'; if (alvo.rumo != null) H.rumo = alvo.rumo; }
      else if (direcaoE(H.id) && (H.estado === 'descansa' || H.estado === 'fora')) { anim = 'Idle_A'; if (alvo.perto && Math.hypot(alvo.perto.x - H.x, alvo.perto.z - H.z) < 6) { const a = Math.atan2(alvo.perto.x - H.x, alvo.perto.z - H.z); H.rumo = Math.atan2(Math.sin(a) * 0.45, 0.55 + Math.cos(a) * 0.45); } else H.rumo = 0; /* de frente para quem assiste, virada para o líder */ }
      else if (H.estado === 'descansa') anim = H.onde === 'fonte' ? 'Sit_Floor_Idle' : 'Sit_Floor_Idle';
      else if (brigando || tGuard) anim = mago ? 'Throw' : 'Chop';
      else if (H.estado === 'reuniao') anim = 'Idle_B';
      else if (H.estado === 'trabalha') anim = 'Idle_A';
      // na cova: cada ciclo do golpe marca o acerto (guardiao.js faz o tranco e tira da barra)
      if (tGuard) { H.cicG = (H.cicG || 0) + dt * 1.1; if (H.cicG > 1) { H.cicG = 0; H.golpeou = true; } }
      // o empurrão do golpe do Guardião: recua uns metros, com o gesto de levar o golpe
      if (H.emp && arena.relogio.tela < H.emp.ate) { const k = (H.emp.ate - arena.relogio.tela) / H.emp.seg; H.x += H.emp.vx * dt * k * 1.6; H.z += H.emp.vz * dt * k * 1.6; anim = 'Hit_A'; }
      if (brigando && perto[0]) {
        // golpe: a cada ciclo do clipe, faísca no alvo e ele estremece
        H.cic = (H.cic || 0) + dt * 1.1; if (H.cic > 1) { H.cic = 0; const u = perto[0]; u.golpe = 1; tropas.soltar(u.x, y + 1.2, u.z, 5, classeDe(H.classe).cor, 3.6, 0.16, 0.45); tropas.brilho?.(u.x, y + 1.3, u.z, 2.2, classeDe(H.classe).cor, 0.35); }
      }
      H.vida += ((brigando || tGuard ? 0.62 : 1) - H.vida) * Math.min(1, dt * (brigando || tGuard ? 0.35 : 0.6));
      if (H.corpo) {
        const c = H.corpo;
        if (H.forcado && arena.relogio.tela < H.forcado.ate) anim = H.forcado.anim;
        // o celular aparece no gesto de mandar a ordem (Use_Item) e some depois
        if (c.celular) c.celular.visible = anim === 'Use_Item' || anim === 'Holding_B';
        if (anim !== H.anim) { c.play(anim, { fade: 0.18 }); H.anim = anim; }
        c.root.position.set(H.x, y - (1 - H.alfa) * 1.2, H.z);
        if (c.aros) { const faixa = H.nivel >= 10 ? 2 : H.nivel >= 5 ? 1 : 0; c.aros.forEach((m, i) => { m.visible = i < faixa; m.material.color.set(faixa === 2 ? '#ffd76a' : '#e8e4dc'); }); }
        let dr = H.rumo - c.root.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); c.root.rotation.y += dr * Math.min(1, dt * 10);
        const dist = cp.distanceTo(v.set(H.x, y + 1.5, H.z));
        const deperto = dist < 190;
        c.root.visible = deperto;
        if (deperto) c.update(dt);
        else if (nm < 16) { o3.position.set(H.x, y + 2.2, H.z); o3.rotation.set(0, 0, 0); o3.scale.setScalar(1.6); o3.updateMatrix(); marcas.setMatrixAt(nm, o3.matrix); marcas.setColorAt(nm, cor.set(corDoHeroi(H))); nm++; }
        // a placa: título, nível e barra, acima da cabeça
        v.set(H.x, y + 3.55 * (ESCALA / 1.42) + 0.4, H.z).project(cam);
        const vis = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 && H.alfa > 0.1;
        H.el.style.display = vis ? '' : 'none';
        if (vis) {
          const C = classeDe(H.classe);
          H.el.style.transform = `translate(${((v.x + 1) / 2 * W).toFixed(1)}px, ${((1 - v.y) / 2 * Hh).toFixed(1)}px) translate(-50%, -100%)`;
          H.el.style.setProperty('--cor', corDoHeroi(H));
          H.el.style.opacity = H.alfa.toFixed(2);
          const nv = H.el.firstChild, nome = nv.nextSibling, bar = nome.nextSibling.firstChild;
          if (nv.textContent !== String(H.nivel)) nv.textContent = H.nivel;
          // a placa: só o nome (rodada 4: a classe vai pequena para a ficha, nunca no lugar do nome nem ao lado dele)
          const titulo = nomeDe(H);
          if (nome.textContent !== titulo) nome.textContent = titulo;
          bar.style.width = `${Math.round(H.vida * 100)}%`;
          H.el.classList.toggle('longe', dist > 150);
        }
      }
      H.y = y; H.chegou = chegou; H.brigando = brigando;
    }
    marcas.count = nm; marcas.visible = nm > 0; marcas.instanceMatrix.needsUpdate = true; marcas.instanceColor.needsUpdate = true;
  }
  desliga.push(arena.aoQuadro(atualizar));
  return {
    herois,
    /** O nome que a tela mostra de um herói (o nome; sem nome, o título da classe). */
    nome: (id) => { const H = herois.get(id); return H ? nomeDe(H) : arena.nomeDe?.(id) || classeDe(arena.retrato()?.herois.find((h) => h.id === id)?.classe).titulo; },
    /** Laboratório (?lab=carga): um herói posto à mão, sem lance. */
    /** O golpe do Guardião empurra o herói (vx, vz por segundo) durante `seg`. */
    empurrar(H, vx, vz, seg = 0.5) { H.emp = { vx, vz, seg, ate: arena.relogio.tela + seg }; H.vida = Math.max(0.3, H.vida - 0.08); },
    criar(r) { if (!herois.has(r.id)) return novoHeroi(r, false); },
    /** (rodada 2 do episódio) põe de novo no lugar cada herói já carregado, como no pulo: os lugares fixos (a direção
     * na Praça, o dono no Mirante) são das ações (acoes.js), que se instalam depois dos heróis. Sem isto, no começo de
     * cada trecho do vídeo (a página aberta num corte) a direção ainda andava até o lugar dela (4:07). */
    recolocar() { for (const H of herois.values()) if (!H.carregando) porNoLugar(H); },
    /** (rodada 1 das ações) Uma cena manda o herói a (x, z) e ao gesto `anim` por `seg` segundos de tela. */
    mandar(id, { x, z, anim = 'Idle_A', seg = 4, rumo = null }) { const H = herois.get(id); if (!H) return false; H.cena = { x, z, anim, rumo, ate: arena.relogio.tela + seg }; return true; },
    /** Um gesto curto, onde o herói está (o celular, o aceno). */
    gesto(id, anim, seg = 1.5) { const H = herois.get(id); if (!H) return false; forcar(H, anim, seg); return true; },
    lider, direcaoE,
    descartar() { for (const d of desliga) d(); cena.remove(g); camada.remove(); },
  };
}
