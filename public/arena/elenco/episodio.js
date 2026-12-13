// O episódio na tela (?fonte=nossa&episodio=1): o roteiro manda. main.js toca a partida pelos segmentos do roteiro
// (a pasta local, roteiro-episodio-N.json: fora do git, servida só nesta máquina); esta peça põe o resto em cima:
// o cartão de hora no canto, a fala do Cronista e a linha que explica embaixo (o texto do roteiro, sem palavra
// mudada), as placas sobre o lugar de cada uma, a cartela de título com a marca da empresa (pecas.marca, da pasta
// local), o "Continua" do fim e a câmera de cada plano. Com o episódio, o diretor automático não mexe na câmera e as
// placas e linhas automáticas das ações ficam escondidas (arena.css, body.episodio): o que aparece é o que o roteiro
// escreveu, na janela que ele escreveu.
//
// O que o roteiro pede e a partida não tem, esta peça encena, sem fato novo: a plataforma do escritório antigo na
// borda de baixo e os seis cenários da primeira versão (acesos das 20h10 até a regra nova das 21h52, depois em
// sépia), o prólogo em sépia (o fundador de joelhos, a direção com a planta), o plano fechado do dono na
// apresentação, as rachaduras do Tremor, a luz da vitrine saindo pelo Portão, os caixotes dos modelos e as três notas
// a giz do roteiro dos vídeos. As duas pessoas do time não ganham ação: ficam no lugar delas (acoes.js).
// Nada aqui sabe nome de pessoa, de empresa ou caminho da máquina: tudo vem do JSON e das peças.
import * as THREE from 'three';
import { LUGAR } from './acoes.js';
import { TORRES, VAUS, FONTE, COVAS, ROTAS } from '../planta.js';
import { montarPessoa, lerAparencia, montarSemRosto } from './pessoas.js';
import { montarDirecao } from './direcao.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const suave = (k) => k * k * (3 - 2 * k);
const ativo = (lista, t) => { let r = null; for (const x of lista || []) if (t >= x.de - 1e-6 && t < x.ate - 1e-6) r = x; return r; };

export async function instalar(arena, pecas) {
  const E = arena.episodio?.roteiro;
  if (!E) return { descartar() {} };
  const { cena, alturaEm } = arena, cam = arena.camera;
  const A = pecas.acoes, A2 = pecas.acoes2, HE = pecas.herois;
  const t = () => arena.relogio.partida; // o relógio do episódio (o do roteiro)
  const hora = () => arena.relogio.agora; // o instante da partida (ms)
  const g = new THREE.Group(); g.name = 'elenco-episodio'; cena.add(g);
  const desliga = [], dom = [];
  arena.elencoEvento = null;
  // (rodada 2) a página aberta num corte (o começo de cada trecho do vídeo): os heróis vão direto aos lugares fixos que
  // as ações conhecem, como num corte durante a partida (herois.js, recolocar)
  try { HE?.recolocar?.(); } catch (e) { console.error(`episódio: recolocar: ${e.message}`); }

  // ---------- os lugares ----------
  const Cv = COVAS.find((k) => k.lado === 'eles');
  const assento = (() => { const a = -112 * Math.PI / 180; return [Cv.pos[0] + Math.cos(a) * 5.2, Cv.pos[1] + Math.sin(a) * 5.2]; })();
  const PLAT = LUGAR.plataforma || { x: -40, z: 91.2, w: 10.5, d: 4.6 };
  const CEN = Array.from({ length: 6 }, (_, k) => ({ x: PLAT.x - 6.5 + k * 2.6, z: PLAT.z - 4.6 + (k % 2) * 0.5 }));
  const OF = A?.OF || {}, TRIPE = A2?.lab?.TRIPE || {};
  const topoMirante = [LUGAR.mirante.x + 0.6, LUGAR.mirante.z + 0.9];
  const LUG = {
    fonte: FONTE.nos, balcao: [LUGAR.balcao.x + 0.5, LUGAR.balcao.z - 1.5], 'balcao-fecho': [LUGAR.balcao.x + 0.3, LUGAR.balcao.z - 2.6],
    mirante: topoMirante, quadro: [LUGAR.quadro.x, LUGAR.quadro.z], direcao: [LUGAR.direcao.x, LUGAR.direcao.z], praca: [LUGAR.direcao.x - 1.5, LUGAR.direcao.z + 0.5],
    circulo: [LUGAR.circulo.x, LUGAR.circulo.z], sino: [LUGAR.sino.x, LUGAR.sino.z], convocadora: [LUGAR.convocadora.x, LUGAR.convocadora.z], estrategista: [LUGAR.estrategista.x, LUGAR.estrategista.z],
    mastro: [LUGAR.mastro.x, LUGAR.mastro.z], mesa: [LUGAR.mesa.x, LUGAR.mesa.z], portao: [LUGAR.portao.x, LUGAR.portao.z], 'portao-fora': [LUGAR.portao.x, LUGAR.portao.z + 2.2],
    plataforma: [PLAT.x, PLAT.z], cenarios: [PLAT.x, PLAT.z - 4.4], tribunal: [Cv.pos[0], Cv.pos[1] + 2], assento,
    ampulheta: [LUGAR.mirante.x + 1.25, LUGAR.mirante.z - 1.05], 'vau-cima': VAUS[0], 'vau-meio': VAUS[1], 'vau-baixo': VAUS[2],
  };
  for (const fr of ['cima', 'meio', 'baixo']) { if (OF[fr]) LUG[`oficina-${fr}`] = [OF[fr].x, OF[fr].z]; if (TRIPE[fr]) LUG[`tripe-${fr}`] = [TRIPE[fr].x, TRIPE[fr].z]; }
  // (júri da rodada 1 do episódio) os novos lugares que a câmera e as placas usam
  LUG['perto-sino'] = [LUGAR.convocadora.x + 1.75, LUGAR.convocadora.z - 0.45];
  if (OF.cima?.L) LUG['regua-cima'] = OF.cima.L(4.6, 2.0);
  { const C2 = A2?.lab?.CAMPO; for (const fr of ['cima', 'meio', 'baixo']) { const al = C2?.[fr]?.alvos; if (al?.length) { let x = 0, z = 0; for (const a of al.slice(0, 8)) { x += a.x; z += a.z; } LUG[`campo-${fr}`] = [x / Math.min(8, al.length), z / Math.min(8, al.length)]; } } }
  // a margem do rio, do lado do Tribunal: onde as pedras dos achados caem
  const MARGEM = (() => { const k = 0.72, x = Cv.pos[0] + (Cv.rioPos[0] - Cv.pos[0]) * k, z = Cv.pos[1] + (Cv.rioPos[1] - Cv.pos[1]) * k, L = Math.hypot(Cv.rioPos[0] - Cv.pos[0], Cv.rioPos[1] - Cv.pos[1]) || 1; return { x, z, tx: -(Cv.rioPos[1] - Cv.pos[1]) / L, tz: (Cv.rioPos[0] - Cv.pos[0]) / L }; })();
  LUG.margem = [MARGEM.x, MARGEM.z];
  const faixas = (o) => (E.deixas || []).filter((d) => d.o === o && d.ate != null);
  const naFaixa = (o, tt) => ativo(faixas(o), tt);
  const lider = () => HE?.lider?.() ?? null;
  const idDirecao = () => [...(HE?.herois.keys() || [])].find((id) => HE.direcaoE(id)) ?? null;
  const posHeroi = (id) => { const H = id != null ? HE?.herois.get(id) : null; return H && H.x != null ? [H.x, H.z] : null; };
  function onde(alvo) {
    if (Array.isArray(alvo)) return alvo;
    if (typeof alvo !== 'string') return null;
    if (LUG[alvo]) return LUG[alvo];
    if (alvo.startsWith('torre:')) { const T = TORRES.find((x) => x.id === alvo.slice(6)); return T ? T.pos : null; }
    if (alvo === 'heroi:lider') return posHeroi(lider());
    if (alvo === 'heroi:direcao') return posHeroi(idDirecao());
    if (alvo === 'estafeta') { const c = A2?.lab?.estafeta?.corpo?.root; return c && c.visible ? [c.position.x, c.position.z] : null; }
    // (júri da rodada 1: o meio do esquadrão, e não o primeiro da fila: na troca de estado o primeiro pulava de lugar)
    if (alvo.startsWith('equipe:')) { const cod = alvo.slice(7), Q = (A?.util?.esquadroes || []).filter((e) => e.equipe === cod && e.estado !== 'some').at(-1); if (!Q?.membros?.length) return null; let x = 0, z = 0; for (const m of Q.membros) { x += m.x; z += m.z; } return [x / Q.membros.length, z / Q.membros.length]; }
    if (alvo === 'pilha') return [TOPO_MESA.x, TOPO_MESA.z];
    if (alvo === 'achados') return [MARGEM.x, MARGEM.z];
    if (alvo === 'drones') { const ds = (A2?.lab?.drones || []).filter((d) => d.p); if (!ds.length) return LUG['tripe-cima'] || null; let x = 0, z = 0; for (const d of ds) { x += d.p.x; z += d.p.z; } return [x / ds.length, z / ds.length]; }
    return null;
  }

  // ---------- a tela: cartão, fala, placas, cartela de título, "Continua" ----------
  const div = (cls) => { const el = document.createElement('div'); el.className = cls; document.body.appendChild(el); dom.push(el); return el; };
  const cartaoEl = div('ep-cartao'), falaEl = div('ep-fala'), tituloEl = div('ep-titulo'), continuaEl = div('ep-continua');
  const placasEl = div('rotulos ep'); placasEl.setAttribute('aria-hidden', 'true');
  falaEl.setAttribute('aria-live', 'polite');
  let cartaoTxt = null, falaTxt = null, tituloVisto = false, continuaTxt = null;
  const v = new THREE.Vector3();
  const vivas = new Map(), ultimaPos = new Map(); // placa → elemento; placa → o último lugar conhecido de quem ela marca
  function projetar(x, y, z, el) {
    v.set(x, y, z).project(cam.cam);
    const fora = v.z > 1 || v.x < -1.1 || v.x > 1.1 || v.y < -1.1 || v.y > 1.1;
    el.style.opacity = fora ? '0' : '1';
    el.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px, ${((1 - v.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%, -100%)`;
  }
  function desenharTela() {
    const tt = t();
    const c = ativo(E.cartoes, tt);
    const ct = c ? `${c.tipo}|${c.txt}` : null;
    if (ct !== cartaoTxt) { cartaoTxt = ct; cartaoEl.className = `ep-cartao${c ? ` vivo ${c.tipo}` : ''}`; cartaoEl.textContent = c ? c.txt : ''; }
    // (rodada 2) uma frase por legenda: a fala do Cronista vem partida em frases (partes, do gerador, cada uma com a
    // sua janela, as palavras do roteiro sem mudança); sem partes, a fala inteira, como antes
    const f = ativo(E.falas, tt), fp = f && Array.isArray(f.partes) && f.partes.length ? ativo(f.partes, tt) || f.partes.at(-1) : f;
    const ft = f ? `${f.tipo}|${fp.txt}` : null;
    if (ft !== falaTxt) { falaTxt = ft; falaEl.className = `ep-fala${f ? ` vivo ${f.tipo}` : ''}`; falaEl.textContent = f ? fp.txt : ''; }
    const ti = ativo((E.deixas || []).filter((d) => d.o === 'titulo'), tt);
    if (!!ti !== tituloVisto) {
      tituloVisto = !!ti;
      const logo = pecas.marca?.url?.('logotipo_branco');
      tituloEl.innerHTML = ti ? `${logo ? `<img class="logo" src="${esc(logo)}" alt="">` : ''}<b>${esc(ti.linhas?.[0] || '')}</b><span>${esc(ti.linhas?.[1] || '')}</span>` : '';
      tituloEl.classList.toggle('vivo', !!ti);
    }
    const co = ativo((E.deixas || []).filter((d) => d.o === 'continua'), tt);
    const cot = co ? co.txt : null;
    if (cot !== continuaTxt) { continuaTxt = cot; continuaEl.textContent = cot || ''; continuaEl.classList.toggle('vivo', !!cot); }
    // as placas do roteiro: sobre o lugar (ou sobre quem está nele), na janela escrita
    const agora = new Set((E.placas || []).filter((p) => tt >= p.de - 1e-6 && tt < p.ate - 1e-6));
    for (const [p, el] of vivas) if (!agora.has(p)) { el.remove(); vivas.delete(p); ultimaPos.delete(p); }
    for (const p of agora) {
      let el = vivas.get(p);
      if (!el) { el = document.createElement('div'); el.className = 'rotulo ep-placa'; el.innerHTML = `<span class="nome">${esc(p.txt)}</span>`; placasEl.appendChild(el); vivas.set(p, el); }
      // (rodada 2) a placa da direção vai sobre a figura que está na tela: o corpo de cena, quando é ele que aparece
      const cd = corpos.direcao?.root;
      // (júri da rodada 1) a placa de uma equipe fica presa ao esquadrão: quando ele some do quadro, fica onde ele estava
      // por último; antes de ele existir, no lugar de onde ele sai (`comeco`), nunca solta sobre a Praça
      let o = p.onde === 'direcao' ? (cd?.visible ? [cd.position.x, cd.position.z] : posHeroi(idDirecao()) || LUG.direcao) : onde(p.onde);
      if (o) ultimaPos.set(p, o); else o = ultimaPos.get(p) || (p.comeco ? onde(p.comeco) : null) || (/^equipe:/.test(String(p.onde)) ? null : LUG.praca);
      if (!o) { el.style.opacity = '0'; continue; }
      const yPlaca = p.onde === 'pilha' ? topoDaPilha() + 0.55 : alturaEm(o[0], o[1]) + (A?.alturaPalco?.(o[0], o[1]) || 0) + (p.y ?? 3.6);
      projetar(o[0], yPlaca, o[1], el);
    }
    // as notas a giz do roteiro dos vídeos (5:08): uma a uma, sobre o Tribunal
    for (const n of gizes) { const vis = tt >= n.de && tt < n.ate; n.el.style.display = vis ? '' : 'none'; if (vis) projetar(n.x, alturaEm(n.x, n.z) + 1.4, n.z, n.el); }
  }

  // ---------- a câmera: um plano por vez, como o roteiro escreveu ----------
  let planoAtual = null, segue = null, transicao = null;
  function camera(dt) {
    const tt = t(), p = ativo(E.planos, tt);
    if (!p) return;
    const novo = p !== planoAtual; planoAtual = p;
    const k = suave(Math.max(0, Math.min(1, (tt - p.de) / Math.max(0.1, p.ate - p.de))));
    const achado = onde(p.alvo);
    let a = achado || (p.comeco ? onde(p.comeco) : null) || segue || LUG.praca;
    a = [a[0] + (p.dx || 0), a[1] + (p.dz || 0)];
    let b = a;
    if (p.alvo2 != null) { const o2 = onde(p.alvo2) || a; b = [o2[0] + (p.dx2 ?? p.dx ?? 0), o2[1] + (p.dz2 ?? p.dz ?? 0)]; }
    const alvo = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    // quem a câmera segue anda: o alvo vai atrás dele suave (sem tremer), e o corte começa já no lugar
    const segueHeroi = typeof p.alvo === 'string' && /^(heroi:|estafeta|equipe:|drones|achados)/.test(p.alvo) && p.alvo2 == null;
    // (rodada 2: no plano de cinema a câmera fica presa em quem ela mostra: o rosto não escorrega pelo quadro)
    // (júri da rodada 1: quem o plano segue e ainda não existe no corte, o Estafeta que sai depois, a equipe que volta, faz a
    // câmera começar no lugar de onde ele sai, `comeco`; quando ele aparece, ela vai até ele em 0,8 s, e nunca num quadro só,
    // e o passo de quem ela segue tem teto, para o alvo que muda de lugar de repente não virar um salto: 4:37,5, 4:43, 4:47)
    // (e quem ela segue e muda de lugar de uma vez, a equipe que passa de "trabalha" a "volta", 4:37,5, faz a câmera ir
    // até o lugar novo em 0,8 s, e não num quadro: andar ou correr não passa de 0,9 por passo de 1/36 s)
    const salto = segueHeroi && achado && p._ultimo ? Math.hypot(achado[0] - p._ultimo[0], achado[1] - p._ultimo[1]) : 0;
    p._ultimo = achado || null;
    if (novo || !segue) { segue = alvo; p._faltava = !achado; transicao = null; }
    else {
      if ((p._faltava && achado) || salto > 0.9) { p._faltava = false; transicao = { de: segue.slice(), t0: tt }; }
      if (transicao) { const kt = suave(Math.min(1, (tt - transicao.t0) / 0.8)); segue = [transicao.de[0] + (alvo[0] - transicao.de[0]) * kt, transicao.de[1] + (alvo[1] - transicao.de[1]) * kt]; if (kt >= 1) transicao = null; }
      else if (!segueHeroi || p.dist != null) segue = alvo;
      else { const q = 1 - Math.exp(-Math.max(dt, 1 / 30) * 5), dx = (alvo[0] - segue[0]) * q, dz = (alvo[1] - segue[1]) * q, d = Math.hypot(dx, dz), teto = 16 * Math.max(dt, 1 / 36), f = d > teto ? teto / d : 1; segue = [segue[0] + dx * f, segue[1] + dz * f]; }
    }
    // (dist, dist2: a distância da câmera ao ponto olhado, em metros do mapa, no lugar do zoom: o plano fechado)
    const dm = cam.distMax || 300;
    const z0 = p.dist ? dm / p.dist : p.zoom || 3, z1 = p.dist2 ? dm / p.dist2 : p.dist ? z0 : p.zoom2 || z0;
    const zoom = Math.exp(Math.log(z0) + (Math.log(z1) - Math.log(z0)) * k);
    // o plano de cinema (o plano fechado do roteiro): inclinação própria em graus (inclina, e inclina2 para a grua),
    // o ponto olhado na altura do rosto (olho: metros acima do chão e do palco no alvo) e a distância mínima (perto)
    if (p.inclina != null || p.olho != null || p.perto != null) {
      const i0 = p.inclina ?? 56, i1 = p.inclina2 ?? i0;
      // (júri da rodada 1: `olho2`, o ponto olhado que sobe ou desce durante o plano: "sobe pela pilha")
      const olho = p.olho != null ? p.olho + ((p.olho2 ?? p.olho) - p.olho) * k : null;
      const y = olho != null ? alturaEm(segue[0], segue[1]) + (A?.alturaPalco?.(segue[0], segue[1]) || 0) + olho : null;
      cam.cinema = { inclina: (i0 + (i1 - i0) * k) * Math.PI / 180, y, distMin: p.perto ?? 16 };
    } else cam.cinema = null;
    cam.suavidade = 9;
    cam.irPara(segue[0], segue[1], zoom, true, 40);
    // (rodada 2) a câmera já no plano deste quadro antes das placas: sem isto, no quadro do corte as placas eram
    // projetadas com a câmera do plano anterior (a placa da apresentação faltava no primeiro quadro de cada rosto)
    cam.atualizar(0, arena.alturaEm);
  }

  // ---------- os cenários: a plataforma do escritório antigo e os seis cenários da primeira versão ----------
  const Bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const mat = (cor, emi = 0) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.85, emissive: emi ? new THREE.Color(cor) : new THREE.Color('#000000'), emissiveIntensity: emi });
  const SEPIA = new THREE.Color('#9a8466');
  const pecasCor = []; // [material, cor original, cor da emissão original]
  const regCor = (m) => { pecasCor.push([m, m.color.clone(), m.emissive.clone(), m.emissiveIntensity]); return m; };
  const plat = new THREE.Group(); g.add(plat);
  const yPlat = Math.max(alturaEm(PLAT.x, PLAT.z), alturaEm(PLAT.x - PLAT.w / 2, PLAT.z), alturaEm(PLAT.x + PLAT.w / 2, PLAT.z), alturaEm(PLAT.x, PLAT.z - PLAT.d / 2), alturaEm(PLAT.x, PLAT.z + PLAT.d / 2)) + 0.05;
  const peca = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; plat.add(o); return o; };
  { // os ladrilhos, as mesas e as cadeiras: o escritório pequeno de antes
    peca(Bx(PLAT.w, 0.5, PLAT.d), regCor(mat('#b9a98c')), PLAT.x, yPlat - 0.1, PLAT.z);
    const lad = regCor(mat('#d8ccb2'));
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) peca(Bx(1.36, 0.06, 1.36), lad, PLAT.x - PLAT.w / 2 + 0.78 + i * 1.48, yPlat + 0.17, PLAT.z - PLAT.d / 2 + 0.78 + j * 1.5);
    const madeira = regCor(mat('#8a6a48'));
    for (const [lx, lz] of [[-3.2, 0.2], [0, -0.5], [3.2, 0.3]]) {
      peca(Bx(1.7, 0.12, 0.9), madeira, PLAT.x + lx, yPlat + 0.95, PLAT.z + lz);
      for (const sx of [-0.7, 0.7]) for (const sz of [-0.35, 0.35]) peca(Bx(0.1, 0.75, 0.1), madeira, PLAT.x + lx + sx, yPlat + 0.55, PLAT.z + lz + sz);
      peca(Bx(0.5, 0.08, 0.5), madeira, PLAT.x + lx, yPlat + 0.6, PLAT.z + lz + 0.95);
    }
  }
  // a última pedra do fundador: um ladrilho fora do lugar no canto da frente (o prólogo a assenta)
  const ultima = peca(Bx(1.36, 0.06, 1.36), regCor(mat('#cbb991')), PLAT.x + PLAT.w / 2 - 0.78, yPlat + 0.17, PLAT.z + PLAT.d / 2 - 0.78);
  // os seis cenários: pequenos, de pé, acesos (uma janela de luz cada), atrás da plataforma
  const cenarios = CEN.map((c, k) => {
    const grupo = new THREE.Group(); g.add(grupo);
    const y = alturaEm(c.x, c.z);
    const corpo = new THREE.Mesh(Bx(1.9, 1.6 + (k % 3) * 0.35, 1.5), regCor(mat(['#6b8fb3', '#b37a5b', '#7aa36a', '#a38fc2', '#c2a35b', '#5ba3a3'][k])));
    corpo.position.set(c.x, y + 0.8 + (k % 3) * 0.17, c.z); corpo.castShadow = true; grupo.add(corpo);
    const telhado = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.8, 4), regCor(mat('#5a4636'))); telhado.position.set(c.x, y + 1.95 + (k % 3) * 0.35, c.z); telhado.rotation.y = Math.PI / 4; grupo.add(telhado);
    const luz = new THREE.MeshBasicMaterial({ color: '#ffd98a', toneMapped: false, transparent: true });
    const janela = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), luz); janela.position.set(c.x, y + 0.95, c.z + 0.76); grupo.add(janela);
    const brilho = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshBasicMaterial({ color: '#ffcf70', transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    brilho.position.set(c.x, y + 1.0, c.z + 0.8); grupo.add(brilho);
    grupo.visible = false;
    return { grupo, luz, brilho, k };
  });
  // a mata em cima da plataforma: as árvores dentro do retângulo somem (só no episódio, em tempo de execução)
  // (rodada 2) e a mata entre a câmera e o Balcão: os planos baixos da abertura, da cartela e do fecho olham o Balcão e
  // o Portão de fora do mapa, e as copas da borda tapavam os dois
  // (júri da rodada 1: e a mata ao sul da plataforma, entre ela e a câmera dos planos baixos da borda, 0:58 a 1:03 e 1:15)
  const CLAREIRAS = [
    [PLAT.x - PLAT.w / 2 - 6.5, PLAT.x + PLAT.w / 2 + 6.5, PLAT.z - PLAT.d / 2 - 6.2, PLAT.z + PLAT.d / 2 + 16],
    [LUGAR.balcao.x - 8.5, LUGAR.balcao.x + 9.5, LUGAR.balcao.z + 0.6, LUGAR.balcao.z + 26],
    [LUGAR.balcao.x + 3, LUGAR.balcao.x + 9.5, LUGAR.balcao.z - 3.5, LUGAR.balcao.z + 0.6], // o pinheiro à direita do Balcão
  ];
  {
    const dentro = (x, z) => CLAREIRAS.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
    const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
    arena.cena.traverse((o) => {
      if (!o.isInstancedMesh || o.parent === g || o.name === 'elenco-episodio') return;
      let dono = o; while (dono.parent && dono.parent !== arena.cena) dono = dono.parent;
      if (!/flor|mata|selva|arvor|veget/i.test(`${dono.name} ${o.name}`)) return;
      let mexeu = false;
      // (rodada 2: a posição no mundo: a mata é feita em blocos, e a matriz de cada árvore é a do bloco)
      o.updateWorldMatrix(true, false);
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); p.setFromMatrixPosition(m4).applyMatrix4(o.matrixWorld); if (dentro(p.x, p.z)) { o.setMatrixAt(i, zero); mexeu = true; } }
      if (mexeu) o.instanceMatrix.needsUpdate = true;
    });
  }
  // (júri da rodada 1: os estandartes altos em volta da nossa base cortavam o primeiro plano dos planos baixos do
  // Círculo e da Praça, 0:37 e 1:03: no episódio ficam guardados)
  arena.construcoes?.grupo?.traverse((o) => { if (o.name === 'estandartes-nos') o.visible = false; });
  const REGRA_NOVA = (() => { const s = (E.deixas || []).find((d) => d.o === 'cenarios-apagam'); return s ? s.de : 138; })();
  const ACENDEM = (() => { const s = (E.deixas || []).find((d) => d.o === 'cenarios-acendem'); return s ? s.de : 58; })();
  // a hora (ms) em que os cenários sobem e em que a regra nova os apaga: a do segmento de cada deixa
  const horaDe = (tela) => { const s = E.segmentos.find((x) => tela >= x.de && tela < x.ate) || E.segmentos.at(-1); return s.m0 + (s.m1 - s.m0) * Math.max(0, Math.min(1, (tela - s.de) / (s.ate - s.de))); };
  const emAcende = horaDe(ACENDEM) - 2000, emApaga = horaDe(REGRA_NOVA);
  let sepiaAgora = -1;
  function pintar(sep) {
    if (Math.abs(sep - sepiaAgora) < 0.01) return; sepiaAgora = sep;
    for (const [m, c0, e0, ei] of pecasCor) { m.color.copy(c0).lerp(SEPIA, sep * 0.8); m.emissive.copy(e0); m.emissiveIntensity = ei * (1 - sep); }
  }
  function cenariosPasso() {
    const tt = t(), h = hora();
    const depois = h != null && h >= emApaga && !(tt < 3.05);
    for (const C of cenarios) {
      const vis = h != null && (h >= emAcende || tt < 3.05);
      C.grupo.visible = vis;
      // na regra nova (2:18) se apagam um a um; depois, em sépia
      const kApaga = tt >= REGRA_NOVA && tt < REGRA_NOVA + 3 ? Math.max(0, Math.min(1, (tt - REGRA_NOVA - C.k * 0.33) / 0.4)) : depois || tt < 3.05 ? 1 : 0;
      C.luz.opacity = 1 - kApaga * 0.85; C.luz.color.set(kApaga > 0.5 ? '#8a7a62' : '#ffd98a');
      const luzVitrine = ativo((E.deixas || []).filter((d) => d.o === 'luz-portao'), tt);
      C.brilho.material.opacity = (1 - kApaga) * (luzVitrine ? 0.55 : 0.28);
    }
    pintar(depois || tt < 3.05 || (tt >= REGRA_NOVA && tt < REGRA_NOVA + 3 && tt > REGRA_NOVA + 2) ? 1 : 0);
  }

  // ---------- os corpos de cena: o dono na apresentação; o fundador e a direção no prólogo ----------
  const corpos = {};
  async function corpo(nome, fazer) { try { const c = await fazer(); c.root.scale.setScalar(1.42); c.root.visible = false; c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); g.add(c.root); corpos[nome] = c; } catch (e) { console.warn(`episódio: ${nome}: ${e.message}`); } }
  const realDono = arena.nossa?.herois?.[lider()] || Object.values(arena.nossa?.herois || {}).find((h) => h.tipo === 'pessoa' && h.aparencia) || null;
  const fundador = Object.values(arena.nossa?.herois || {}).find((h) => h.tipo === 'pessoa' && h !== realDono) || null;
  await Promise.all([
    corpo('dono', () => (realDono?.aparencia ? montarPessoa(lerAparencia(realDono.aparencia), 'ep-dono') : montarSemRosto('ep-dono', '#d08a3a'))),
    corpo('fundador', () => (fundador?.aparencia ? montarPessoa(lerAparencia(fundador.aparencia), 'ep-fundador') : montarSemRosto('ep-fundador', '#8a7a62'))),
    corpo('direcao', () => montarDirecao('ep-direcao')),
  ]);
  // a planta na mão da direção (um rolo claro)
  const planta = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 10), new THREE.MeshStandardMaterial({ color: '#efe3c4', roughness: 0.9 }));
  planta.rotation.z = Math.PI / 2; planta.visible = false; g.add(planta);
  const pousar = (c, x, z, rumo, anim, dy = 0) => { if (!c) return; c.root.position.set(x, alturaEm(x, z) + (A?.alturaPalco?.(x, z) || 0) + dy, z); c.root.rotation.y = rumo; if (c.anim !== anim) { c.play(anim, { fade: 0 }); c.anim = anim; } c.root.visible = true; };
  function corposPasso(dt) {
    const tt = t();
    const dono = corpos.dono, fun = corpos.fundador, dir = corpos.direcao;
    const rosto = ativo((E.deixas || []).filter((d) => d.o === 'rosto-dono'), tt);
    // (rodada 2) nas cenas em que o roteiro põe o dono no Mirante, o corpo de cena (o mesmo rosto) fica no lugar dele
    // só enquanto o herói da partida não chegou: ele nasce em promessa e o corpo carrega depois do desenho, e no quadro
    // do corte, ou no primeiro da cena, o Mirante ficava vazio (1:58,0; 3:53,0)
    const L = lider(), HL = L != null ? HE?.herois.get(L) : null;
    const falta = (E.lider || []).some(([de, ate]) => tt >= de - 1e-6 && tt < ate - 1e-6) && (!HL || HL.carregando || !HL.corpo);
    // (júri da rodada 1) o celular na mão do dono nas cenas em que o roteiro diz que ele manda: 0:07, 0:47, 1:58 (faixas
    // `celular`): o gesto de mandar, e o aparelho maior que o de jogo, com a tela acesa, para ler no plano fechado
    const cel = naFaixa('celular', tt), gestoCel = cel?.anim || 'Use_Item';
    if (dono) {
      if (rosto) { pousar(dono, topoMirante[0], topoMirante[1], Math.atan2(0.35, 1), cel ? gestoCel : 'Use_Item'); dono.update(dt); }
      else if (falta) { pousar(dono, topoMirante[0], topoMirante[1], Math.atan2(0.35, 1), cel ? gestoCel : 'Idle_A'); dono.update(dt); }
      else dono.root.visible = false;
    }
    if (cel && HL?.corpo && !rosto) HE.gesto(L, gestoCel, 0.3);
    for (const c of [dono, HL?.corpo]) if (c?.celular) { if (cel) { c.celular.visible = c.root.visible; c.celular.scale.setScalar(cel.escala || 1.8); } else { c.celular.scale.setScalar(1); if (c === dono) c.celular.visible = false; } }
    // (júri da rodada 1) a estrategista não tem fato: aparece só na apresentação dela (faixa `estrategista`, 0:20 a 0:27)
    { const Ne = A?.npc?.('estrategista'); if (Ne && faixas('estrategista').length) Ne.corpo.root.visible = !!naFaixa('estrategista', tt); }
    const pro = ativo((E.deixas || []).filter((d) => d.o === 'prologo'), tt);
    // a apresentação (0:09): Claude na Praça, ao lado do Quadro apagado, de frente para quem assiste (o corpo de cena,
    // quando a partida ainda não pôs a direção lá)
    const rd = ativo((E.deixas || []).filter((d) => d.o === 'rosto-direcao'), tt);
    if (rd && !pro) {
      const H = HE?.herois.get(idDirecao()), real = H && H.x != null && Math.hypot(H.x - LUGAR.direcao.x, H.z - LUGAR.direcao.z) < 3;
      if (!real && dir) { pousar(dir, LUGAR.direcao.x, LUGAR.direcao.z, Math.atan2(0.35, 1), 'Idle_A'); dir.update(dt); } else if (dir) dir.root.visible = false;
      // (rodada 2) uma direção só na tela: com o corpo de cena na Praça, a da partida (ao lado do dono, atrás do
      // Quadro) sai do quadro neste plano (herois.js a pôs visível antes, neste mesmo quadro)
      if (!real && dir && H?.corpo?.root) H.corpo.root.visible = false;
      planta.visible = false;
    } else if (pro) {
      const k = Math.max(0, Math.min(1, (tt - pro.de) / (pro.ate - pro.de)));
      pousar(fun, PLAT.x + PLAT.w / 2 - 1.9, PLAT.z + PLAT.d / 2 - 0.55, -Math.PI / 2 + 0.25, 'PickUp', yPlat - alturaEm(PLAT.x + PLAT.w / 2 - 1.9, PLAT.z + PLAT.d / 2 - 0.55) + 0.2);
      pousar(dir, PLAT.x + PLAT.w / 2 - 3.6, PLAT.z + PLAT.d / 2 - 1.6, 0.6, 'Holding_B', yPlat - alturaEm(PLAT.x + PLAT.w / 2 - 3.6, PLAT.z + PLAT.d / 2 - 1.6) + 0.2);
      if (dir) { planta.visible = true; planta.position.set(dir.root.position.x + 0.45, dir.root.position.y + 1.55, dir.root.position.z + 0.35); }
      fun?.update(dt); dir?.update(dt);
      // a última pedra desce ao lugar
      ultima.position.y = yPlat + 0.17 + Math.max(0, 0.5 - k * 0.9);
      ultima.rotation.y = Math.max(0, 0.4 - k * 0.7);
    }
    // (júri da rodada 1) a lista da direção (2:40): ela, e não a estrategista, põe as folhas na Mesa de Mapas
    const pl = !pro && !rd ? naFaixa('pilha', tt) : null, plDir = pl && pl.direcao && dir;
    if (plDir) {
      pousar(dir, JUNTO_MESA.x, JUNTO_MESA.z, Math.atan2(TOPO_MESA.x - JUNTO_MESA.x, TOPO_MESA.z - JUNTO_MESA.z), 'Interact', A?.alturaPalco ? -(A.alturaPalco(JUNTO_MESA.x, JUNTO_MESA.z) || 0) : 0); dir.update(dt);
      const H = HE?.herois.get(idDirecao()); if (H?.corpo?.root) H.corpo.root.visible = false;
    }
    if (!pro) { if (fun) fun.root.visible = false; if (dir && !rd && !plDir) dir.root.visible = false; if (!rd) planta.visible = false; ultima.position.y = yPlat + 0.17; ultima.rotation.y = 0; }
    document.body.classList.toggle('ep-sepia', !!pro);
  }

  // ---------- o Tremor (1:58): o chão racha do Mirante à Praça e da Praça às três rotas ----------
  const rachaMat = new THREE.MeshBasicMaterial({ color: '#ff9a3c', transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false });
  const RACHAS = [
    { de: 0.0, ate: 1.0, pts: [topoMirante, [-80, 73.5], [-72, 71], [LUGAR.direcao.x - 0.8, LUGAR.direcao.z + 0.6]] },
    { de: 1.0, ate: 3.2, pts: [[LUGAR.direcao.x - 0.8, LUGAR.direcao.z + 0.4], [-68, 62], [-74, 52], [-78, 40]] },
    { de: 1.0, ate: 3.2, pts: [[LUGAR.direcao.x - 0.4, LUGAR.direcao.z], [-57, 61], [-50, 53], [-43, 45]] },
    { de: 1.0, ate: 3.2, pts: [[LUGAR.direcao.x, LUGAR.direcao.z + 0.6], [-56, 72], [-46, 75], [-34, 76]] },
  ].map((R) => {
    const pts = R.pts.map(([x, z]) => new THREE.Vector3(x, alturaEm(x, z) + (A?.alturaPalco?.(x, z) || 0) + 0.12, z));
    // um zigue-zague: a linha reta entre os pontos, com dentes
    const zig = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; for (let s = 0; s < 6; s++) { const p = a.clone().lerp(b, s / 6); const nx = -(b.z - a.z), nz = b.x - a.x, L = Math.hypot(nx, nz) || 1; const d = (s % 2 ? 1 : -1) * 0.35; p.x += nx / L * d; p.z += nz / L * d; zig.push(p); } } zig.push(pts.at(-1));
    const curva = new THREE.CatmullRomCurve3(zig, false, 'catmullrom', 0.1);
    const geo = new THREE.TubeGeometry(curva, zig.length * 3, 0.16, 4, false);
    const m = new THREE.Mesh(geo, rachaMat); m.visible = false; m.renderOrder = 3; g.add(m);
    return { ...R, m, n: geo.index ? geo.index.count : geo.attributes.position.count };
  });
  function tremorPasso() {
    const tt = t(), tr = ativo((E.deixas || []).filter((d) => d.o === 'tremor'), tt);
    for (const R of RACHAS) {
      if (!tr) { R.m.visible = false; continue; }
      const s = tt - tr.de, k = Math.max(0, Math.min(1, (s - R.de) / (R.ate - R.de)));
      R.m.visible = k > 0; R.m.geometry.setDrawRange(0, Math.floor(R.n * k / 3) * 3);
    }
    rachaMat.opacity = tr ? Math.min(0.95, Math.max(0, (tr.ate - tt) / 1.5)) : 0;
  }

  // ---------- a luz da vitrine saindo pelo Portão (1:50) ----------
  const feixe = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 7.5), new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  feixe.rotation.x = -Math.PI / 2; feixe.position.set(LUGAR.portao.x, alturaEm(LUGAR.portao.x, LUGAR.portao.z + 2.5) + 0.25, LUGAR.portao.z + 2.6); g.add(feixe);
  function feixePasso() { const tt = t(), lz = ativo((E.deixas || []).filter((d) => d.o === 'luz-portao'), tt); feixe.material.opacity = lz ? 0.55 * Math.min(1, (tt - lz.de) / 0.8) * Math.min(1, (lz.ate - tt) / 0.6) : 0; feixe.visible = feixe.material.opacity > 0.01; }

  // ---------- os caixotes dos modelos (2:35): descem na Praça; a direção abre um ----------
  const caixas = new THREE.Group(); caixas.visible = false; g.add(caixas);
  const tampa = new THREE.Mesh(Bx(1.0, 0.12, 1.0), mat('#b98a55', 0.28)); // (rodada 2) madeira que se lê à noite
  const conteudo = new THREE.Group();
  {
    const madeira = mat('#b98a55', 0.28);
    for (const [i, [dx, dz]] of [[-1.6, 1.2], [0, 1.9], [1.5, 1.1]].entries()) { const b = new THREE.Mesh(Bx(1.0, 0.8, 1.0), madeira); b.position.set(dx, 0.4, dz); b.castShadow = true; b.userData.i = i; caixas.add(b); }
    tampa.position.set(0, 0.86, 1.9); caixas.add(tampa);
    const arv = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 7), mat('#3f7a3a')); arv.position.set(-0.22, 0.95, 1.9);
    const pedra = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16), mat('#8f8a80')); pedra.position.set(0.05, 0.86, 1.95);
    const avent = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.3, 4, 8), mat('#b5523a')); avent.position.set(0.27, 0.95, 1.85);
    conteudo.add(arv, pedra, avent); conteudo.visible = false; caixas.add(conteudo);
  }
  function caixasPasso() {
    const tt = t(), cx = ativo((E.deixas || []).filter((d) => d.o === 'caixotes'), tt);
    caixas.visible = !!cx; if (!cx) return;
    const s = tt - cx.de, bx = LUGAR.direcao.x + 1.8, bz = LUGAR.direcao.z - 0.2, cai = Math.max(0, 5 - s * 5);
    // (rodada 2) cada caixote pousa no chão do seu lugar: a Praça tem degraus, e com a altura de um ponto só os três
    // ficavam enterrados no degrau (o chão de um caixote é o mais alto dos quatro cantos)
    const chao = (x, z) => Math.max(...[[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].map(([a, b]) => alturaEm(x + a, z + b) + (A?.alturaPalco?.(x + a, z + b) || 0)));
    caixas.position.set(bx, 0, bz);
    let yMeio = 0;
    for (const b of caixas.children) if (b.userData.i !== undefined) { const y = chao(bx + b.position.x, bz + b.position.z); b.position.y = y + 0.4 + cai; if (b.userData.i === 1) yMeio = y; }
    const abre = Math.max(0, Math.min(1, (s - 1.6) / 0.6));
    tampa.position.y = yMeio + cai + 0.86 + abre * 0.7; tampa.rotation.x = -abre * 1.1; conteudo.position.y = yMeio + cai; conteudo.visible = abre > 0.3;
  }

  // ---------- (júri da rodada 1) a lista da Arena na Mesa de Mapas (2:40): a pilha que a direção faz ----------
  // A direção, de pé ao lado da Mesa, põe as folhas uma a uma; a pilha sobe até a altura de um herói. Fica na Mesa até o
  // fim (2:58: o auditor manda voltar, e as folhas são as mesmas). A placa "escrito por" vai sobre a pilha.
  const Me = LUGAR.mesa, yMe = alturaEm(Me.x, Me.z);
  const TOPO_MESA = { x: Me.x + 0.25, y: yMe + 1.545, z: Me.z + 0.12 }, JUNTO_MESA = { x: Me.x + 1.75, z: Me.z + 0.45 };
  const ESP_FOLHA = 0.05, NFOLHAS = 30;
  const folhasPilha = new THREE.InstancedMesh(new THREE.BoxGeometry(0.72, ESP_FOLHA * 0.85, 0.94), new THREE.MeshStandardMaterial({ color: '#f1e8d2', roughness: 0.9 }), NFOLHAS);
  folhasPilha.count = 0; folhasPilha.castShadow = true; folhasPilha.receiveShadow = true; folhasPilha.frustumCulled = false; g.add(folhasPilha);
  const folhaNaMao = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.94), new THREE.MeshStandardMaterial({ color: '#f4efe2', side: THREE.DoubleSide, roughness: 0.9, emissive: '#fff3d2', emissiveIntensity: 0.3 }));
  folhaNaMao.visible = false; g.add(folhaNaMao);
  let nPilha = 0;
  const topoDaPilha = () => TOPO_MESA.y + Math.max(1, nPilha) * ESP_FOLHA;
  const oP = new THREE.Object3D();
  function pilhaPasso() {
    const tt = t(), lista = faixas('pilha'), F = lista[0];
    if (!F || tt < F.de - 1e-6) { folhasPilha.count = 0; nPilha = 0; folhaNaMao.visible = false; return; }
    const total = Math.min(NFOLHAS, F.folhas || 24), dur = Math.max(0.5, F.ate - F.de - 0.4), cada = dur / total;
    const k = Math.min(total, Math.max(1, Math.floor((tt - F.de) / cada) + 1));
    if (k !== nPilha) {
      nPilha = k;
      for (let i = 0; i < k; i++) { oP.position.set(TOPO_MESA.x + Math.sin(i * 7.3) * 0.04, TOPO_MESA.y + ESP_FOLHA * (i + 0.5), TOPO_MESA.z + Math.cos(i * 5.1) * 0.04); oP.rotation.set(0, Math.sin(i * 12.9) * 0.12, 0); oP.updateMatrix(); folhasPilha.setMatrixAt(i, oP.matrix); }
      folhasPilha.count = k; folhasPilha.instanceMatrix.needsUpdate = true;
    }
    // a folha da vez: da mão da direção ao alto da pilha, enquanto a faixa dura
    const naMao = tt < F.ate - 0.4 && k < total && corpos.direcao?.root?.visible;
    folhaNaMao.visible = !!naMao;
    if (naMao) {
      const f = ((tt - F.de) / cada) % 1, d = corpos.direcao.root.position, alto = topoDaPilha() + 0.06;
      const de = new THREE.Vector3(d.x + Math.sin(corpos.direcao.root.rotation.y) * 0.6, d.y + 1.9, d.z + Math.cos(corpos.direcao.root.rotation.y) * 0.6), para = new THREE.Vector3(TOPO_MESA.x, alto, TOPO_MESA.z);
      folhaNaMao.position.lerpVectors(de, para, suave(f)); folhaNaMao.position.y += Math.sin(Math.PI * f) * 0.35; folhaNaMao.rotation.set(-Math.PI / 2 + (1 - f) * 0.9, 0, 0);
    }
    // a pilha do documento que acoes2.js põe no mesmo lugar fica por baixo desta: escondida no episódio
    const fd = A2?.lab?.folhasDoc; if (fd) fd.visible = false;
  }

  // ---------- (júri da rodada 1) os achados do auditor (1:26): pedras na margem, uma some a cada alvo aceso ----------
  const pedrasAchado = [];
  { const geo = new THREE.DodecahedronGeometry(0.42, 0), mat = new THREE.MeshStandardMaterial({ color: '#8f877b', roughness: 0.95, flatShading: true }); for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.visible = false; g.add(m); pedrasAchado.push(m); } }
  function achadosPasso() {
    const tt = t(), F = ativo(faixas('achados'), tt);
    pedrasAchado.forEach((m, i) => {
      if (!F || i >= (F.n || 9)) { m.visible = false; return; }
      const n = F.n || 9, lat = (i - (n - 1) / 2) * 0.95, x = MARGEM.x + MARGEM.tx * lat + Math.sin(i * 3.1) * 0.25, z = MARGEM.z + MARGEM.tz * lat + Math.cos(i * 2.3) * 0.25;
      const cai = F.de + 0.1 + i * 0.12, tira = Array.isArray(F.tira) ? F.tira[i] : Infinity;
      if (tt < cai || tt >= tira + 0.3) { m.visible = false; return; }
      const y0 = alturaEm(x, z) + 0.3, kc = Math.min(1, (tt - cai) / 0.3), ks = tt > tira ? (tt - tira) / 0.3 : 0;
      m.visible = true; m.position.set(x, y0 + (1 - kc * kc) * 5, z); m.rotation.set(i * 0.7, i * 1.3, 0); m.scale.setScalar(1 + 0.1 * (i % 3) - ks);
    });
  }

  // ---------- (júri da rodada 1) a marca no tempo do fato (5:06): até lá, sem escudo no Portão e sem placas da marca ----------
  const T_ESCUDO = (E.deixas || []).find((d) => d.o === 'escudo')?.de;
  function marcaPasso() {
    if (T_ESCUDO == null) return;
    const tt = t(), ja = tt >= T_ESCUDO - 1e-6;
    const Mg = pecas.marca?.grupo; if (Mg) Mg.visible = ja;
    const es = A?.escudo?.(); if (es) { es.visible = ja; if (ja) { const k = suave(Math.min(1, (tt - T_ESCUDO) / 0.8)); es.position.y = es.userData.y0 - (1 - k) * 2.4; } }
  }

  // ---------- (júri da rodada 1) os véus: o sépia só no escritório antigo; no Apagão, a cor escorre menos de quem é gente ----------
  const veuSepia = div('ep-veu sepia'), veuCinza = div('ep-veu cinza');
  const vTela = new THREE.Vector3();
  const naTela = (x, y, z) => { vTela.set(x, y, z).project(cam.cam); return vTela.z < 1 ? [(vTela.x + 1) / 2 * innerWidth, (1 - vTela.y) / 2 * innerHeight] : null; };
  function veusPasso() {
    const tt = t(), pro = naFaixa('prologo', tt);
    if (pro) {
      const c = naTela(PLAT.x, yPlat + 0.6, PLAT.z), e1 = naTela(PLAT.x + PLAT.w / 2 + 3.2, yPlat, PLAT.z), e2 = naTela(PLAT.x, yPlat + 0.6, PLAT.z - PLAT.d / 2 - 5.5), e3 = naTela(PLAT.x, yPlat, PLAT.z + PLAT.d / 2 + 2.5);
      if (c && e1) {
        const rx = Math.max(60, Math.abs(e1[0] - c[0])), ry = Math.max(50, Math.abs((e2 || c)[1] - c[1]), Math.abs((e3 || c)[1] - c[1]));
        const m = `radial-gradient(ellipse ${rx.toFixed(0)}px ${ry.toFixed(0)}px at ${c[0].toFixed(0)}px ${c[1].toFixed(0)}px, #000 70%, transparent 100%)`;
        veuSepia.style.maskImage = m; veuSepia.style.webkitMaskImage = m; veuSepia.classList.add('vivo');
      } else veuSepia.classList.remove('vivo');
    } else veuSepia.classList.remove('vivo');
    const ka = A2?.lab?.apagao?.k || 0;
    if (ka > 0.01) {
      veuCinza.style.setProperty('--sat', (1 - 0.88 * ka).toFixed(3)); veuCinza.style.setProperty('--luz', (1 - 0.04 * ka).toFixed(3));
      // os furos: o dono no Mirante e a convocadora no Círculo continuam em cor
      const Hl = HE?.herois.get(lider()), C = A?.npc?.('convocadora'), furos = [];
      for (const q of [Hl?.corpo?.root?.visible ? Hl.corpo.root.position : corpos.dono?.root?.visible ? corpos.dono.root.position : null, C?.corpo?.root?.visible ? C.corpo.root.position : null]) {
        if (!q) continue; const a = naTela(q.x, q.y + 1.3, q.z), b = naTela(q.x, q.y + 3.4, q.z); if (!a || !b) continue;
        furos.push(`radial-gradient(circle ${Math.max(26, Math.abs(a[1] - b[1]) * 1.25).toFixed(0)}px at ${a[0].toFixed(0)}px ${a[1].toFixed(0)}px, transparent 72%, #000 100%)`);
      }
      const m = furos.length ? furos.join(', ') : 'none';
      veuCinza.style.maskImage = m; veuCinza.style.webkitMaskImage = m; veuCinza.style.maskComposite = 'intersect'; veuCinza.style.webkitMaskComposite = 'source-in';
      veuCinza.classList.add('vivo');
    } else veuCinza.classList.remove('vivo');
  }

  // ---------- as três notas a giz do roteiro dos vídeos (5:08) ----------
  const gizes = [];
  for (const d of (E.deixas || []).filter((x) => x.o === 'notas-giz')) {
    (d.notas || []).forEach((n, i) => { const a = (-140 + i * 45) * Math.PI / 180, x = Cv.pos[0] + Math.cos(a) * 4.2, z = Cv.pos[1] + Math.sin(a) * 4.2 + 1.5; const el = document.createElement('div'); el.className = 'ep-giz'; el.textContent = String(n).slice(0, 6); el.style.display = 'none'; placasEl.appendChild(el); gizes.push({ el, x, z, de: d.de + 0.4 + i * 1.5, ate: d.ate }); });
  }

  // ---------- o dono no Mirante nas cenas em que o roteiro o põe lá ----------
  let criando = false;
  function liderPasso() {
    const tt = t(), L = lider();
    if (L == null || !HE) return;
    // (rodada 2: a folga de 1 µs, como em ativo(): o relógio a passo fixo chega ao começo da cena um nada antes, e sem ela o
    // dono só nascia no passo seguinte ao corte, e o quadro do corte de 1:58 saía sem ele)
    const dentro = (E.lider || []).some(([de, ate]) => tt >= de - 1e-6 && tt < ate - 1e-6);
    if (!dentro) return;
    const H = HE.herois.get(L);
    if (!H && !criando) {
      criando = true;
      Promise.resolve(HE.criar({ id: L, classe: 'aprendiz', nivel: 1, agente: false, estado: 'trabalha', rota: 'meio' })).then((N) => { const X = N || HE.herois.get(L); if (X) { X.x = topoMirante[0]; X.z = topoMirante[1]; X.rumo = Math.atan2(0.35, 1); if (X.corpo) X.corpo.root.rotation.y = X.rumo; } }).finally(() => { criando = false; });
      return;
    }
    if (H && (H.estado === 'fora' || H.saindo)) { H.estado = 'trabalha'; H.saindo = false; H.alfa = Math.max(H.alfa ?? 1, 0.99); }
  }

  // ---------- o clímax 3 (5:34 a 5:59): Claude deixa a base e desce a rota do meio até a travessia ----------
  // (rodada 2) A partida põe a direção sempre na Praça no episódio (herois.js); o roteiro a faz descer. Esta peça a
  // leva pelo caminho: do Círculo ao começo da rota do meio e por ela até perto da travessia, onde para diante das
  // tropas e fica até o fim (o fecho sobe a câmera a partir dela). Os primeiros 60% do tempo, de perto, cobrem 35% do
  // caminho; o resto é o plano de cima, em que a rota passa depressa. Sem fato novo: é a cena que o roteiro escreveu.
  const DESCE = (E.deixas || []).find((d) => d.o === 'desce' && d.ate != null);
  const caminhoDesce = (() => {
    if (!DESCE) return null;
    // do Círculo pela frente da Casa (a leste dela, pela Praça) até a rota do meio já fora da base, e por ela
    // (júri da rodada 1: o caminho passa a oeste do Quadro, e não rente a ele: a câmera que a segue de costas não fica
    // atrás da lousa, 5:38)
    const pts = [[LUGAR.circulo.x, LUGAR.circulo.z], [LUGAR.direcao.x - 2.6, LUGAR.direcao.z + 8.5], [LUGAR.direcao.x - 1.4, LUGAR.direcao.z - 3.4]], R = ROTAS[1].pts, V = VAUS[1];
    const parada = Math.hypot(R[0][0] - V[0], R[0][1] - V[1]) - (DESCE.antes ?? 9);
    for (let i = 1; i < R.length; i++) {
      const dd = Math.hypot(R[i][0] - R[0][0], R[i][1] - R[0][1]);
      if (dd < 14) continue; // a rota começa dentro da base, atrás da Casa
      if (dd > parada) break;
      pts.push([R[i][0], R[i][1]]);
    }
    const seg = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
    return { pts, seg, total };
  })();
  function noDesce(s) {
    const C = caminhoDesce; let i = 0; s = Math.max(0, Math.min(C.total, s));
    while (i < C.seg.length - 1 && s > C.seg[i]) { s -= C.seg[i]; i++; }
    const a = C.pts[i], b = C.pts[i + 1], k = C.seg[i] ? Math.min(1, s / C.seg[i]) : 1;
    return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, rumo: Math.atan2(b[0] - a[0], b[1] - a[1]) };
  }
  function descePasso() {
    if (!caminhoDesce) return;
    const tt = t(); if (tt < DESCE.de - 1e-6 || tt >= DESCE.ate - 1e-6) return;
    const id = idDirecao(), H = id != null ? HE?.herois.get(id) : null;
    if (!H || !H.corpo) return;
    const k = Math.max(0, Math.min(1, (tt - DESCE.de) / Math.max(0.1, (DESCE.chega ?? DESCE.ate) - DESCE.de)));
    const kk = k < 0.6 ? k / 0.6 * 0.35 : 0.35 + (k - 0.6) / 0.4 * 0.65;
    const p = noDesce(kk * caminhoDesce.total);
    const anda = k < 1;
    // parada: de frente para a travessia (o rumo do último trecho)
    H.x = p.x; H.z = p.z; H.rumo = p.rumo; H.alfa = 1;
    H.forcado = { anim: anda ? 'Walking_A' : 'Idle_A', ate: arena.relogio.tela + 0.25 };
    const y = alturaEm(p.x, p.z) + (A?.alturaPalco?.(p.x, p.z) || 0);
    H.corpo.root.position.set(p.x, y, p.z); H.corpo.root.rotation.y = p.rumo; H.corpo.root.visible = true;
  }

  // ---------- as deixas de um instante: o Balcão, a Carta, o Portão da cartela de título ----------
  let ultimaT = t();
  // (júri da rodada 1: cada deixa de um instante toca uma vez só; a que cai no instante em que a página abre tocava em
  // todo quadro parado do começo, e os drones da abertura saíam em dobro)
  const disparadas = new Set();
  function deixasPasso() {
    const tt = t();
    for (const d of E.deixas || []) {
      if (d.ate != null) continue;
      if (!(d.de > ultimaT - 1e-6 && d.de <= tt + 1e-6) || disparadas.has(d)) continue;
      disparadas.add(d);
      try {
        if (d.o === 'balcao') A?.encenarBalcao?.();
        if (d.o === 'carta') A2?.encenarCarta?.('cliente', { selo: d.selo });
        // (júri da rodada 1) o que a legenda nomeia e a partida não põe na janela da cena, encenado com o fato do documento:
        // os treze navegadores de uma vez (3:47) e as fotos em fila depois do conserto (4:14), os testes das nove correções
        // (1:29) e os 51 testes das Regras (3:38), as palavras a giz nas tampas dos baús (1:00)
        if (d.o === 'drones') { const fr = d.frente || 'cima', base = (hora() ?? 0) + 0.5; for (let i = 0; i < (d.n || 1); i++) A2?.encenar?.({ tipo: 'acao', acao: 'captura', rota: fr, frente: fr, fase: 'tira', em: d.junto ? base : base + i * 997 }); }
        if (d.o === 'alvos') A2?.encenar?.({ tipo: 'acao', acao: 'teste', rota: d.frente || 'meio', frente: d.frente || 'meio', passou: d.n || 9, falhou: 0, deduzido: !!d.doc, espaco: d.espaco, dura: d.dura });
        // (a giz de cada baú que volta: quem já tem palavra fica com ela; os outros levam as próximas palavras, em roda)
        if (d.o === 'giz-baus' && Array.isArray(d.palavras) && d.palavras.length) {
          const P = d.palavras.map(String), eqs = A?.util?.esquadroes || [], tem = (e) => typeof e.nota === 'string' && P.includes(e.nota);
          let j = eqs.filter((e) => e.bau && tem(e)).length;
          eqs.filter((e) => e.bau && (e.estado === 'volta' || e.estado === 'entrega') && !tem(e)).forEach((e) => { e.nota = P[j++ % P.length]; A?.escreverGiz?.(e.bau, e.nota); });
        }
      } catch (e) { console.error(`episódio: ${d.o}: ${e.message}`); }
    }
    // a cartela de título: o Portão fechado, com a barra (o estado em que o episódio termina); depois, o da partida
    const pf = ativo((E.deixas || []).filter((d) => d.o === 'portao-fechado'), tt);
    const P = A2?.lab?.PORTAO;
    if (P) {
      if (pf && !pf.feito) { pf.feito = true; pf.antes = { estado: P.estado, regra: P.regraDono }; A2.portao({ estado: 'fechado' }, true); }
      for (const d of (E.deixas || []).filter((x) => x.o === 'portao-fechado' && x.feito && (tt >= x.ate || tt < x.de))) { d.feito = false; A2.portao({ estado: d.antes?.estado || 'aberto' }, true); P.regraDono = !!d.antes?.regra; }
    }
    ultimaT = tt;
  }

  // (rodada 2) a câmera do plano vem antes do resto do quadro: main.js chama arena.cameraDoEpisodio(dt) logo depois de
  // andar o relógio, antes de tudo o que olha a câmera (o detalhe dos heróis, que de longe viram marca; as placas; o
  // desenho). Sem isto, no quadro do corte que sai de um plano aberto, um herói perto do plano novo ainda saía como a
  // marca de longe (0:53,0). Sem main.js chamar (as passadas sem desenho de __arena.passo), a câmera anda aqui.
  let camFeita = false;
  arena.cameraDoEpisodio = (dt) => { try { camera(dt); camFeita = true; } catch (e) { console.error(`episódio: câmera: ${e.stack || e.message}`); } };
  desliga.push(() => { if (arena.cameraDoEpisodio) delete arena.cameraDoEpisodio; });
  desliga.push(arena.aoQuadro((dt) => {
    try { deixasPasso(); liderPasso(); descePasso(); if (!camFeita) camera(dt); camFeita = false; cenariosPasso(); corposPasso(dt); tremorPasso(); feixePasso(); caixasPasso(); pilhaPasso(); achadosPasso(); marcaPasso(); desenharTela(); veusPasso(); } catch (e) { console.error(`episódio: ${e.stack || e.message}`); }
  }));
  // o corte (a partida remontada): as deixas de instante não tocam de novo; quem a câmera seguia recomeça
  desliga.push(arena.aoReinicio(() => { ultimaT = t(); segue = null; planoAtual = null; transicao = null; }));

  return {
    episodio: E, LUG, PLAT, onde,
    descartar() { for (const d of desliga) d(); for (const el of dom) el.remove(); cena.remove(g); cam.cinema = null; document.body.classList.remove('ep-sepia'); },
  };
}
