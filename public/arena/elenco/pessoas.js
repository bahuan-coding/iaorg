// Os corpos de quem é de verdade (rodada 4 do elenco): a pessoa com a cara dela e o agente de IA com cara de agente.
//
// Pessoa: a aparência vem do elenco real (`aparencia` em elenco-real.json, na pasta local, fora do git), em palavras
// que o vocabulário abaixo entende (pele, cabelo, barba, roupa, brinco, sorriso, sardas).
// Aqui só há o vocabulário: nenhuma pessoa, nenhum nome. O corpo é um aventureiro KayKit do repositório; a pele, o
// cabelo, a barba e a roupa são repintados triângulo a triângulo (cada triângulo do modelo aponta para um quadradinho
// do atlas de cores do KayKit; o triângulo passa a apontar para o quadradinho da cor nova, e o degradê de luz do
// modelo fica); o cabelo raspado é o couro cabeludo pintado, a barba grisalha é uma parte dos triângulos da barba em
// cinza, e o brinco e o sorriso são peças feitas aqui, presas ao osso da cabeça. Nada baixado.
//
// Agente de IA: o mesmo aventureiro encapuzado do repositório, com o rosto apagado (um vazio escuro no capuz, sem
// olhos nem pele), a roupa escura e a luz dele: uma fenda acesa no lugar dos olhos e os frisos do manto acesos.
import * as THREE from 'three';
import { buildCharacter } from '/avatars.js';

// ---------------- o vocabulário (palavras → cores) ----------------
const PELES = [['muito clara', '#f2d3bb'], ['morena clara', '#c8916a'], ['morena escura', '#8a5839'], ['clara', '#e9be9c'], ['morena', '#985f40'], ['parda', '#9e6947'], ['oliva', '#b58a60'], ['negra', '#684029'], ['preta', '#5d3823'], ['escura', '#6e4430']];
const CABELOS = [['grisalho', '#8f8a84'], ['branco', '#d8d4cc'], ['loiro', '#c9a45a'], ['ruivo', '#9a4a26'], ['castanho', '#4a3324'], ['preto', '#16120f'], ['escuro', '#1d1713']];
const ROUPAS = [['preta', '#1a1a1e'], ['preto', '#1a1a1e'], ['branca', '#e6e3dc'], ['branco', '#e6e3dc'], ['cinza', '#595a60'], ['azul', '#2b4e8c'], ['vermelha', '#8c2a2a'], ['verde', '#2e6941'], ['marrom', '#5a3a26'], ['bege', '#c8b18c'], ['amarela', '#d6af3a'], ['roxa', '#58398a']];
// a blusa listrada e colorida: cinco faixas que se leem de longe (nenhuma é cor de marca)
const LISTRAS_CORES = ['#e0574c', '#f1c04d', '#3f8fd4', '#f3eee4', '#6cbf6e'];
const LUZES = [['âmbar', '#ffaa28'], ['ambar', '#ffaa28'], ['dourad', '#ffd76a'], ['ouro', '#ffd76a'], ['laranja', '#ff8a2a'], ['azul', '#58b8ff'], ['ciano', '#4fe0ff'], ['verde', '#6cf0a0'], ['vermelh', '#ff4a5a'], ['roxa', '#b48cff'], ['rosa', '#ff8ad0'], ['branca', '#f4f0e6']];
const baixo = (t) => String(t ?? '').toLowerCase();
const tem = (t, ...ws) => ws.some((w) => baixo(t).includes(w));
const achar = (t, lista, padrao) => { const s = baixo(t); for (const [k, v] of lista) if (s.includes(k)) return v; return padrao; };

/** A aparência em palavras → o que o corpo precisa (cores e peças). Sem a palavra, o padrão discreto. */
export function lerAparencia(a = {}) {
  const pele = achar(a.pele, PELES, '#c8916a');
  const cab = baixo(a.cabelo);
  const cabelo = {
    estilo: tem(cab, 'careca', 'sem cabelo') ? 'careca' : tem(cab, 'raspad', 'máquina', 'maquina', 'bem curto') ? 'raspado' : tem(cab, 'longo', 'comprido', 'preso', 'cachead', 'cacho', 'ondulad', 'trança', 'tranca', 'rabo') ? 'longo' : 'curto',
    cor: achar(cab.replace(/(com\s+)?(alguns\s+)?(fios|pelos)\s+(grisalh|branc)\w*/g, ' '), CABELOS, '#1f1915'),
    // (rodada 1 das ações: as pessoas do time que o dono apresentou) o jeito do cabelo comprido, em palavras
    preso: tem(cab, 'preso', 'coque', 'rabo'), cacheado: tem(cab, 'cachead', 'cacho', 'crespo'), ondulado: tem(cab, 'ondulad'),
    volume: tem(cab, 'volum', 'cheio'), cachosSoltos: tem(cab, 'cachos soltos', 'emoldur'), mecha: tem(cab, 'metade do rosto', 'sobre o rosto', 'sobre o olho', 'franja de lado'),
  };
  const bb = baixo(a.barba);
  // a cor de base sai sem os "fios grisalhos" (eles são uma parte dos fios, não a cor da barba toda)
  const semFios = (t) => t.replace(/(com\s+)?(alguns\s+)?(fios|pelos)\s+(grisalh|branc)\w*/g, ' ');
  const barba = !bb || tem(bb, 'sem barba', 'nenhuma', 'sem ') ? null : { cor: achar(semFios(bb), CABELOS, '#1d1713'), grisalha: tem(bb, 'grisalh', 'fios brancos') ? (tem(bb, 'muito', 'bastante') ? 0.34 : 0.2) : 0, cheia: tem(bb, 'cheia', 'grande', 'longa') };
  const roupa = baixo(a.roupa);
  const br = baixo(a.brinco);
  const brinco = !br || tem(br, 'sem', 'nenhum') ? null : { lados: tem(br, 'duas', 'ambas') ? [1, -1] : tem(br, 'direit') ? [-1] : [1], cor: tem(br, 'ouro', 'dourad') ? '#e8c35a' : '#dcd8d0', grande: tem(br, 'grande'), brilho: tem(br, 'brilh') };
  const iv = a.identidade_visual || {};
  const cores = []; for (const [k, v] of LUZES) if (baixo(iv.luz).includes(k) && !cores.includes(v)) cores.push(v);
  return {
    pele, cabelo, barba,
    sardas: tem(a.pele, 'sarda'), sobrancelhas: tem(a.sobrancelhas, 'marcad', 'grossa', 'cheia') ? 'marcadas' : 'suaves',
    sorriso: tem(a.sorriso, 'largo', 'aberto', 'grande') ? 'largo' : tem(a.sorriso, 'de canto', 'canto') ? 'canto' : tem(a.sorriso, 'fechad') ? 'fechado' : a.sorriso ? 'leve' : null,
    roupa: { cor: achar(roupa, ROUPAS, '#2b2f3a'), mangas: tem(roupa, 'alça', 'alca', 'regata', 'sem manga') ? 'sem' : tem(roupa, 'camisa ', 'moletom', 'manga longa', 'casaco') ? 'longas' : 'curtas', listras: tem(roupa, 'listrad') ? (tem(roupa, 'colorid') ? LISTRAS_CORES : [achar(roupa.replace(/listrad\w*/, ''), ROUPAS, '#2b2f3a'), '#f1ede4']) : null },
    calca: '#2a3242', sapato: '#211e1c', brinco,
    luz: cores.length ? { cores, particulas: tem(iv.luz, 'partícula', 'particula', 'faísca', 'faisca') } : null,
  };
}

// ---------------- cores ----------------
const hex = (c) => new THREE.Color(c);
/** Mistura no espaço da tela (sRGB): a, b em '#rrggbb', t de 0 a 1. */
export function misturar(a, b, t) {
  const A = hex(a).getHex(THREE.SRGBColorSpace), B = hex(b).getHex(THREE.SRGBColorSpace);
  const c = (s) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t);
  return `#${((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, '0')}`;
}

// Um atlas de cores novo, um quadradinho por região: o degradê vertical imita o do KayKit (claro em cima, mais
// fundo embaixo), para o triângulo repintado guardar a luz que o modelo tinha.
const SW = 64, SH = 128;
function atlas(cores, nomes, emissivo = null) {
  const c = document.createElement('canvas'); c.width = SW * nomes.length; c.height = SH;
  const x = c.getContext('2d');
  nomes.forEach((n, i) => {
    const base = (emissivo ? emissivo[n] : cores[n]) || '#000000';
    if (emissivo && !emissivo[n]) { x.fillStyle = '#000'; x.fillRect(i * SW, 0, SW, SH); return; }
    const g = x.createLinearGradient(0, 0, 0, SH);
    g.addColorStop(0, emissivo ? base : misturar(base, '#ffffff', 0.12)); g.addColorStop(1, emissivo ? base : misturar(base, '#000000', 0.14));
    x.fillStyle = g; x.fillRect(i * SW, 0, SW, SH);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter;
  return t;
}

/**
 * Repinta uma malha: cada triângulo vai para a região que `regiao` disser (ou fica onde estava, com null). O
 * triângulo leva consigo a posição relativa dentro do quadradinho antigo (o degradê). A malha fica sem índice
 * (cada triângulo com os seus três vértices), para a cor de um não vazar no vizinho.
 */
function repintar(malha, regiao, nomes) {
  const g = malha.geometry.index ? malha.geometry.toNonIndexed() : malha.geometry.clone();
  const pos = g.attributes.position, uv = g.attributes.uv; if (!uv) return;
  const idx = Object.fromEntries(nomes.map((n, i) => [n, i]));
  for (let i = 0; i < pos.count; i += 3) {
    let cx = 0, cy = 0, cz = 0, u = 0, v = 0;
    for (let k = 0; k < 3; k++) { cx += pos.getX(i + k); cy += pos.getY(i + k); cz += pos.getZ(i + k); u += uv.getX(i + k); v += uv.getY(i + k); }
    const col = Math.min(7, Math.floor((u / 3) * 8)), lin = Math.min(3, Math.floor((v / 3) * 4));
    const nome = regiao({ x: cx / 3, y: cy / 3, z: cz / 3, col, lin, q: `c${col}r${lin}`, n: i / 3 });
    // '-': o triângulo some (os três vértices no mesmo ponto); serve para tirar uma peça do modelo (a sobrancelha
    // brava do Bárbaro) sem mexer no resto
    if (nome === '-') { for (let k = 0; k < 3; k++) pos.setXYZ(i + k, cx / 3, cy / 3, cz / 3); continue; }
    const s = idx[nome]; if (s == null) continue;
    for (let k = 0; k < 3; k++) { const f = Math.min(1, Math.max(0, (uv.getY(i + k) - lin * 0.25) / 0.25)); uv.setXY(i + k, (s + 0.5) / nomes.length, 0.06 + 0.88 * f); }
  }
  uv.needsUpdate = true; pos.needsUpdate = true;
  malha.geometry = g;
}
/** Encolhe a malha em volta de um pivô (coordenadas do modelo): a cabeça do KayKit é grande demais para quem é de
 * verdade; o pescoço fica onde estava. */
function encolher(malha, s, pivo) {
  const p = malha.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, pivo.x + (p.getX(i) - pivo.x) * s, pivo.y + (p.getY(i) - pivo.y) * s, pivo.z + (p.getZ(i) - pivo.z) * s);
  p.needsUpdate = true; malha.geometry.computeBoundingSphere();
}
/** O grupo das peças da cabeça (brinco, boca, sobrancelha, cabelo feito aqui), com a mesma escala da cabeça. */
function grupoDaCabeca(osso, s, pivo) {
  const g = new THREE.Group(); g.scale.setScalar(s); g.position.copy(pivo).multiplyScalar(1 - s); osso.add(g); return g;
}
/** Um fio (sobrancelha, boca) por uma curva de pontos do modelo. */
function fio(pontos, raio, cor, rugoso = 0.6) {
  const curva = new THREE.CatmullRomCurve3(pontos.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  return new THREE.Mesh(new THREE.TubeGeometry(curva, 10, raio, 5, false), new THREE.MeshStandardMaterial({ color: cor, roughness: rugoso }));
}
// sorteio fixo por triângulo (a reprise repete igual: nada de Math.random)
const sorteio = (n, s = 0) => (((n + 1) * 2654435761 + s * 40503) >>> 0) % 1000 / 1000;

/** Um grupo preso ao osso `nome`, em que as coordenadas são as do modelo (as mesmas da malha, antes do esqueleto). */
function presoAoOsso(c, malha, nome) {
  const sk = malha?.skeleton; if (!sk) return null;
  const i = sk.bones.findIndex((b) => b.name === nome); if (i < 0) return null;
  const grupo = new THREE.Group();
  grupo.matrixAutoUpdate = false;
  grupo.matrix.multiplyMatrices(sk.boneInverses[i], malha.bindMatrix);
  sk.bones[i].add(grupo);
  return grupo;
}
const malhaDe = (c, sufixo) => { let m = null; c.root.traverse((o) => { if (!m && o.isSkinnedMesh && o.name.endsWith(sufixo)) m = o; }); return m; };

// ---------------- a pessoa ----------------
const NOMES_PESSOA = ['pele', 'cabelo', 'barba', 'grisalho', 'olhos', 'camiseta', 'calca', 'sapato', 'gola', 'sobrancelha', 'brinco', 'listra0', 'listra1', 'listra2', 'listra3', 'listra4'];
// A linha do cabelo no modelo do Bárbaro (careca e de barba cheia, o corpo que lê melhor um cabelo raspado com
// barba): alta na testa, acima da orelha dos lados, na nuca atrás. Medida nos vértices do modelo (altura 1,13 a 2,19).
const linhaDoCabelo = (z) => (z > 0.28 ? 1.93 : z > -0.1 ? 1.74 + ((z + 0.1) / 0.38) * 0.19 : Math.max(1.42, 1.74 + (z + 0.1) * 0.9));
// (rodada 1 das ações) a cabeça do KayKit é de boneco: para quem é de verdade ela encolhe 14% em volta do pescoço
// (o dono reprovou a cabeça grande demais), e as peças presas a ela acompanham
const CABECA = { s: 0.86, pivo: new THREE.Vector3(0, 1.22, 0.04) };

/**
 * O corpo de uma pessoa a partir da aparência lida (lerAparencia). Devolve o mesmo que buildCharacter (root, play,
 * update…), mais `identidade` (as cores da luz dela, para o rastro) e `celular` (o aparelho na mão direita,
 * escondido: aparece no gesto de mandar a ordem).
 *   barba ou cabelo raspado: o Bárbaro do KayKit (sem a sobrancelha brava dele: no lugar, duas sobrancelhas finas
 *     e retas, de expressão neutra);
 *   cabelo comprido (preso, cacheado, ondulado): o Ladino do KayKit, que já tem cabelo, com as peças do jeito do
 *     cabelo feitas aqui (o coque e os cachos soltos; a cortina comprida e a mecha sobre metade do rosto);
 *   o resto: o Cavaleiro sem elmo.
 */
export async function montarPessoa(ap, id) {
  const barbado = !!ap.barba;
  const char = barbado || ap.cabelo.estilo === 'raspado' || ap.cabelo.estilo === 'careca' ? 'barbarian' : ap.cabelo.estilo === 'longo' ? 'rogue' : 'knight';
  const c = await buildCharacter({ char, outfit: '', parts: { BearHat: false, Helmet: false, HelmetVisor: false, Cape: false } }, id);
  const listras = ap.roupa.listras;
  const cores = {
    pele: ap.pele,
    cabelo: ap.cabelo.estilo === 'careca' ? misturar(ap.pele, '#000000', 0.08) : ap.cabelo.estilo === 'raspado' ? misturar(ap.cabelo.cor, ap.pele, 0.16) : ap.cabelo.cor,
    barba: ap.barba?.cor || ap.pele, grisalho: misturar(ap.barba?.cor || '#888888', '#c9c4bc', 0.6), olhos: '#120e0c',
    sobrancelha: char === 'rogue' ? (ap.sobrancelhas === 'marcadas' ? misturar(ap.cabelo.cor, '#000000', 0.25) : misturar(ap.cabelo.cor, ap.pele, 0.38)) : misturar(ap.barba?.cor || ap.cabelo.cor, ap.pele, 0.2),
    camiseta: ap.roupa.cor, gola: misturar(ap.roupa.cor, '#ffffff', 0.1), calca: char === 'rogue' ? '#2c3550' : ap.calca, sapato: ap.sapato,
    brinco: ap.brinco?.cor || '#dcd8d0',
    ...Object.fromEntries((listras || []).slice(0, 5).map((cor, i) => [`listra${i}`, cor])),
  };
  const tex = atlas(cores, NOMES_PESSOA);
  // a blusa: lisa, ou em faixas pela altura (a listrada)
  const blusa = (t) => (listras ? `listra${Math.floor((t.y - 0.55) / 0.085 + 40) % Math.min(5, listras.length)}` : 'camiseta');
  const regiao = char === 'rogue' ? {
    // a cabeça do Ladino: pele (c0r0), olhos (c2r0), o brinco dele (c3r0) e o cabelo (c1r0), que inclui as sobrancelhas
    Head: (t) => (t.q === 'c2r0' ? 'olhos' : t.q === 'c3r0' ? 'brinco' : t.q === 'c1r0' ? (t.y > 1.63 && t.y < 1.83 && t.z > 0.35 && Math.abs(t.x) < 0.42 ? 'sobrancelha' : 'cabelo') : 'pele'),
    // a blusa de alça: ombros e colo à mostra, as duas alças; da cintura para baixo, a calça
    Body: (t) => (ap.roupa.mangas === 'sem' && t.y > 1.06 && !(Math.abs(t.x) > 0.11 && Math.abs(t.x) < 0.22 && t.y < 1.2) ? 'pele' : t.y < 0.6 ? 'calca' : blusa(t)),
    Arm: (t) => (ap.roupa.mangas === 'sem' ? 'pele' : Math.abs(t.x) < 0.43 ? blusa(t) : 'pele'),
    Leg: (t) => (t.q === 'c3r2' && t.y < 0.27 ? 'sapato' : 'calca'),
  } : {
    // (no Bárbaro o quadradinho da barba é também o das sobrancelhas, acima de 1,6: elas saem do modelo, '-')
    Head: (t) => (t.q === 'c2r0' ? 'olhos' : t.q === 'c1r0' && char === 'barbarian' ? (t.y >= 1.6 ? '-' : ap.barba?.grisalha && sorteio(t.n, 7) < ap.barba.grisalha * 0.8 ? 'grisalho' : 'barba')
      : t.q === 'c1r0' ? 'cabelo' : (t.y > linhaDoCabelo(t.z) && (Math.abs(t.x) < 0.48 || t.y > 1.95)) ? 'cabelo' : 'pele'),
    // tronco: camiseta; o pescoço fica pele; da cintura para baixo, calça
    Body: (t) => (t.y > 1.2 && Math.abs(t.x) < 0.2 && t.q === 'c0r0' ? 'pele' : t.y > 0.78 ? blusa(t) : 'calca'),
    // braços (abertos em x no modelo): manga curta até a metade do braço; dali para fora, pele (braço e mão)
    Arm: (t) => (Math.abs(t.x) < (ap.roupa.mangas === 'longas' ? 0.78 : ap.roupa.mangas === 'sem' ? 0 : 0.43) ? (Math.abs(t.x) > (ap.roupa.mangas === 'longas' ? 0.74 : 0.4) ? 'gola' : blusa(t)) : 'pele'),
    Leg: (t) => (t.y < 0.25 || t.q === 'c6r1' || t.q === 'c3r1' ? 'sapato' : 'calca'),
  };
  c.root.traverse((o) => {
    if (!o.isMesh) return;
    const parte = Object.keys(regiao).find((k) => o.name.includes(`_${k}`));
    if (!parte) return;
    repintar(o, regiao[parte], NOMES_PESSOA);
    if (parte === 'Head') encolher(o, CABECA.s, CABECA.pivo);
    o.material.map = tex; o.material.color.set('#ffffff'); o.material.needsUpdate = true;
  });
  const cabeca = malhaDe(c, '_Head'), osso = presoAoOsso(c, cabeca, 'head');
  const cab = osso ? grupoDaCabeca(osso, CABECA.s, CABECA.pivo) : null;
  if (cab) pecasDaCabeca(cab, ap, char, cores);
  // o celular na mão direita: escondido; o gesto de mandar a ordem o mostra (acoes.js)
  // (júri da rodada 1 do episódio: o carregador tira o ponto do nome do osso, 'handslot.r' vira 'handslotr', e o celular
  // nunca entrava na mão)
  const mao = c.bones?.['handslot.r'] || c.bones?.handslotr;
  if (mao) {
    const cel = new THREE.Group();
    // (na escala do herói o aparelho real some: vai um pouco maior, com a tela acesa, para ler de cima)
    cel.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.3, 0.04), new THREE.MeshStandardMaterial({ color: '#15171c', roughness: 0.4, metalness: 0.3 })));
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.135, 0.26), new THREE.MeshBasicMaterial({ color: '#cfeaff', toneMapped: false, side: THREE.DoubleSide }));
    tela.position.z = 0.022; cel.add(tela);
    cel.position.set(0, 0.06, 0.04); cel.visible = false; mao.add(cel); c.celular = cel;
  }
  c.identidade = ap.luz;
  c.pessoa = true;
  return c;
}

/** As peças feitas aqui, presas à cabeça (coordenadas do modelo, antes de encolher): brinco, boca, sobrancelha,
 * sardas e o cabelo comprido (coque, cachos, cortina, mecha). */
function pecasDaCabeca(cab, ap, char, cores) {
  const matCabelo = new THREE.MeshStandardMaterial({ color: cores.cabelo, roughness: 0.85, flatShading: true });
  if (ap.brinco) {
    const m = new THREE.MeshStandardMaterial({ color: ap.brinco.cor, metalness: 0.5, roughness: 0.25, emissive: ap.brinco.cor, emissiveIntensity: ap.brinco.brilho ? 0.45 : 0.18 });
    for (const lado of ap.brinco.lados) {
      const r = ap.brinco.grande ? 0.075 : 0.052;
      const b = new THREE.Mesh(new THREE.TorusGeometry(r, 0.016, 6, 16), m);
      // a orelha do Bárbaro vai de 1,39 a 1,65 de altura, na borda (x ±0,54); a do Ladino, de 1,34 a 1,47 (x ±0,5)
      if (char === 'rogue') { b.rotation.y = Math.PI / 2; b.position.set(lado * 0.515, 1.33 - r * 0.5, 0.03); }
      else { b.rotation.y = Math.PI / 2; b.position.set(lado * 0.528, 1.392 - r * 0.55, 0.0); }
      cab.add(b);
      if (ap.brinco.brilho) { const e = new THREE.Mesh(new THREE.OctahedronGeometry(0.03, 0), new THREE.MeshBasicMaterial({ color: '#fffbe8', toneMapped: false })); e.position.copy(b.position).add(new THREE.Vector3(0, -r, 0.01)); cab.add(e); }
    }
  }
  if (char === 'barbarian') {
    // a sobrancelha: duas linhas finas, quase retas, com o meio um pouco mais alto e a ponta de dentro nunca abaixo
    // da de fora (a expressão neutra e simpática; o Bárbaro original tem o V de bravo)
    for (const sx of [1, -1]) cab.add(fio([[sx * 0.07, 1.732, 0.468], [sx * 0.165, 1.748, 0.452], [sx * 0.255, 1.738, 0.418]], 0.019, cores.sobrancelha));
    if (ap.sorriso) {
      // os dentes à mostra no meio da barba: um arco raso, branco quente, no vão entre o bigode (y 1,44 a 1,48, à
      // frente até z 0,52) e o queixo (y 1,2 a 1,32); o vão no modelo fica em y 1,36 a 1,40, com a frente em z ~0,46
      const R0 = 0.34, frente = 0.482;
      const arco = new THREE.CylinderGeometry(R0, R0, ap.sorriso === 'largo' ? 0.058 : 0.038, 16, 1, true, -0.5, 1.0);
      const d = new THREE.Mesh(arco, new THREE.MeshStandardMaterial({ color: '#f1ebdf', roughness: 0.45, side: THREE.DoubleSide }));
      d.position.set(0, 1.39, frente - R0); cab.add(d);
      const labio = new THREE.Mesh(new THREE.CylinderGeometry(R0 + 0.004, R0 + 0.004, 0.016, 16, 1, true, -0.52, 1.04), new THREE.MeshStandardMaterial({ color: '#2a1712', roughness: 0.9, side: THREE.DoubleSide }));
      labio.position.set(0, 1.355, frente - R0); cab.add(labio);
    }
    return;
  }
  if (char !== 'rogue') return;
  // a boca (o Ladino não tem): o sorriso de canto sobe de um lado só; o leve, de boca fechada, é um arco raso
  const boca = misturar(cores.pele, '#5a1f22', 0.62);
  if (ap.sorriso === 'canto') cab.add(fio([[-0.075, 1.378, 0.438], [0, 1.37, 0.452], [0.07, 1.375, 0.44], [0.105, 1.395, 0.428]], 0.012, boca));
  else if (ap.sorriso) cab.add(fio([[-0.065, 1.378, 0.44], [0, 1.369, 0.452], [0.065, 1.378, 0.44]], 0.011, boca));
  if (ap.sardas) {
    // as sardas: pontinhos nas maçãs do rosto, sorteio fixo (a reprise repete igual)
    const m = new THREE.MeshBasicMaterial({ color: misturar(cores.pele, '#7a3a1c', 0.55) }), g = new THREE.SphereGeometry(0.011, 4, 3);
    for (let i = 0; i < 14; i++) { const sx = i % 2 ? 1 : -1, u = sorteio(i, 3), v = sorteio(i, 9); const x = sx * (0.13 + u * 0.15), y = 1.455 + v * 0.07; const s = new THREE.Mesh(g, m); s.position.set(x, y, 0.5 - x * x * 1.6 - 0.004); cab.add(s); }
  }
  const C = ap.cabelo;
  if (C.preso) {
    // preso atrás: o coque, um cacho de bolas na nuca
    for (const [x, y, z, r] of [[0, 1.98, -0.5, 0.17], [0.13, 1.93, -0.46, 0.12], [-0.13, 1.94, -0.47, 0.12], [0.05, 2.1, -0.44, 0.11], [-0.07, 1.86, -0.52, 0.11], [0.02, 1.95, -0.64, 0.12]]) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), matCabelo); b.position.set(x, y, z); cab.add(b);
    }
  }
  if (C.cachosSoltos || (C.cacheado && !C.preso)) {
    // os cachos soltos que emolduram o rosto: molas de bolinhas, duas de cada lado
    const g = new THREE.IcosahedronGeometry(0.05, 0);
    for (const sx of [1, -1]) for (const [x0, z0, y0, y1] of [[0.44, 0.27, 1.8, 1.36], [0.37, 0.37, 1.78, 1.5]]) {
      const n = Math.round((y0 - y1) / 0.055);
      for (let k = 0; k <= n; k++) { const a = k * 1.9 + (sx > 0 ? 0 : 1); const b = new THREE.Mesh(g, matCabelo); b.position.set(sx * (x0 + Math.cos(a) * 0.035), y0 - k * 0.055, z0 + Math.sin(a) * 0.035); cab.add(b); }
    }
  }
  if (!C.preso && (C.volume || C.ondulado)) {
    // comprido e solto: a cortina de trás, ondulada, que desce até as costas
    const cort = new THREE.CylinderGeometry(0.5, 0.6, 0.98, 14, 10, true, Math.PI * 0.5, Math.PI);
    const p = cort.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z) || 1, w = 1 + Math.sin(y * 13 + Math.atan2(x, z) * 3) * 0.05 + (C.volume ? 0.04 : 0); p.setXYZ(i, x / r * r * w, y, z / r * r * w); }
    cort.computeVertexNormals();
    const m = new THREE.Mesh(cort, new THREE.MeshStandardMaterial({ color: cores.cabelo, roughness: 0.85, flatShading: true, side: THREE.DoubleSide }));
    m.position.set(0, 1.44, -0.06); cab.add(m);
  }
  if (C.mecha) {
    // a mecha que cai sobre metade do rosto (cobre um olho): uma lâmina curva, ondulada, rente à testa e à bochecha
    // (a lâmina vai da risca, no alto, até o queixo, do lado de fora do olho: o outro olho e a boca ficam à vista)
    const pl = new THREE.PlaneGeometry(0.22, 0.5, 4, 8), p = pl.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.27, v = p.getY(i); const y = 1.82 + v, x = u + Math.sin(y * 11) * 0.02 + (y > 1.95 ? (y - 1.95) * -0.5 : 0); p.setXYZ(i, x, y, 0.53 - x * x * 1.45); }
    pl.computeVertexNormals();
    cab.add(new THREE.Mesh(pl, new THREE.MeshStandardMaterial({ color: cores.cabelo, roughness: 0.85, flatShading: true, side: THREE.DoubleSide })));
  }
}

/**
 * A pessoa do time na versão pública: sem nome e sem rosto (o capuz baixo, o vazio no lugar do rosto), na cor do
 * papel. Não é agente: não tem a fenda de luz.
 */
export async function montarSemRosto(id, cor = '#7a5aa8') {
  const c = await buildCharacter({ char: 'rogue_hooded', outfit: '', parts: { Mask: true } }, id);
  const cores = { manto: cor, mantoEscuro: misturar(cor, '#000000', 0.45), vazio: '#0b0b0e', luva: misturar(cor, '#000000', 0.6), luz: misturar(cor, '#000000', 0.5) };
  const tex = atlas(cores, NOMES_AGENTE);
  const regiao = { Head: (t) => (t.q === 'c1r1' ? 'manto' : 'vazio'), Mask: () => 'mantoEscuro', Cape: () => 'manto', Body: (t) => (t.q === 'c1r1' ? 'manto' : 'mantoEscuro'), Arm: (t) => (t.q === 'c0r1' || t.q === 'c1r1' ? 'manto' : 'luva'), Leg: () => 'mantoEscuro' };
  c.root.traverse((o) => {
    if (!o.isMesh) return;
    const parte = Object.keys(regiao).find((k) => o.name.includes(`_${k}`));
    if (!parte) return;
    repintar(o, regiao[parte], NOMES_AGENTE);
    o.material.map = tex; o.material.color.set('#ffffff'); o.material.needsUpdate = true;
  });
  c.semRosto = true;
  return c;
}

// ---------------- o agente de IA ----------------
const NOMES_AGENTE = ['manto', 'mantoEscuro', 'vazio', 'luva', 'luz'];
/** O corpo de um agente de IA: capuz, sem rosto, a luz dele na fenda dos olhos e nos frisos. */
export async function montarAgente(id, { luz = '#dff1ff', tinta = '#8f7fd0' } = {}) {
  const c = await buildCharacter({ char: 'rogue_hooded', outfit: '', parts: { Mask: true } }, id);
  const cores = { manto: misturar('#262a36', tinta, 0.22), mantoEscuro: misturar('#14161d', tinta, 0.08), vazio: '#040507', luva: '#1a1c23', luz };
  const tex = atlas(cores, NOMES_AGENTE), emi = atlas(cores, NOMES_AGENTE, { luz });
  const regiao = {
    Head: (t) => (t.q === 'c1r1' ? 'manto' : 'vazio'),
    Mask: () => 'mantoEscuro',
    Cape: () => 'manto',
    Body: (t) => (t.q === 'c1r1' ? 'manto' : t.q === 'c5r0' ? 'luz' : 'mantoEscuro'),
    Arm: (t) => (t.q === 'c0r1' || t.q === 'c1r1' ? 'manto' : t.q === 'c5r0' ? 'luz' : 'luva'),
    Leg: () => 'mantoEscuro',
  };
  c.root.traverse((o) => {
    if (!o.isMesh) return;
    const parte = Object.keys(regiao).find((k) => o.name.includes(`_${k}`));
    if (!parte) return;
    repintar(o, regiao[parte], NOMES_AGENTE);
    Object.assign(o.material, { map: tex, emissiveMap: emi }); o.material.color.set('#ffffff'); o.material.emissive.set('#ffffff'); o.material.emissiveIntensity = 1.1; o.material.needsUpdate = true;
  });
  // a fenda de luz no vazio do capuz, à altura dos olhos (sem olho, sem boca, sem pele)
  const cabeca = malhaDe(c, '_Head'), osso = presoAoOsso(c, cabeca, 'head');
  if (osso) {
    const fenda = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 18, 1, true, -0.62, 1.24), new THREE.MeshBasicMaterial({ color: luz, toneMapped: false, side: THREE.DoubleSide }));
    fenda.position.set(0, 1.6, 0.47 - 0.36); osso.add(fenda);
    const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.16, 18, 1, true, -0.66, 1.32), new THREE.MeshBasicMaterial({ color: luz, transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    halo.position.set(0, 1.6, 0.47 - 0.38); osso.add(halo);
  }
  c.agenteIA = true;
  return c;
}

// ---------------- as equipes de agentes (as invocações) ----------------
// A frente de cada equipe, como na nossa partida (a regra da equipe de dados): cima é o mapa e o motor (mapa,
// medição); meio, a partida e os dados (partida, roteiro, outras); baixo, o elenco e a tela.
export const FRENTE = { cima: { cor: '#5ad6ff', nome: 'mapa e motor' }, meio: { cor: '#b48cff', nome: 'partida e dados' }, baixo: { cor: '#6df0a6', nome: 'elenco e tela' } };
const EQUIPE_FRENTE = { mapa: 'cima', medicao: 'cima', motor: 'cima', partida: 'meio', roadmap: 'meio', dados: 'meio', outras: 'meio', elenco: 'baixo', tela: 'baixo', interface: 'baixo' };
export const frenteDaEquipe = (e) => EQUIPE_FRENTE[e] || 'meio';

/**
 * A figura de uma equipe de agentes, feita por código para ir em instâncias (até 12 por herói numa chamada):
 * manto em cone, capuz, e a fenda de luz na cor da frente. Devolve { manto, luz }: duas geometrias, uma escura
 * (a cor vem da instância, misturada à da frente) e uma acesa.
 */
export function geometriaDoAliado() {
  const manto = new THREE.ConeGeometry(0.52, 1.35, 7, 1, true).translate(0, 0.68, 0);
  const capuz = new THREE.SphereGeometry(0.34, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.62).scale(1, 1.15, 1.05).translate(0, 1.42, -0.02);
  const ponta = new THREE.ConeGeometry(0.16, 0.34, 6).rotateX(-0.5).translate(0, 1.74, -0.17);
  const geoManto = mesclar([manto, capuz, ponta]);
  // a fenda: arco raso de frente, na altura dos olhos, dentro do capuz
  const fenda = new THREE.CylinderGeometry(0.3, 0.3, 0.075, 10, 1, true, -0.65, 1.3).translate(0, 1.37, 0.05);
  const nucleo = new THREE.OctahedronGeometry(0.13, 0).translate(0, 0.95, 0.43);
  return { manto: geoManto, luz: mesclar([fenda, nucleo]) };
}
function mesclar(gs) {
  const ps = [], ns = [];
  for (const g of gs) { const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); ps.push(...n.attributes.position.array); ns.push(...n.attributes.normal.array); }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(ns, 3));
  return out;
}
