// Os corpos de quem é de verdade (rodada 4 do elenco): a pessoa com a cara dela e o agente de IA com cara de agente.
//
// Pessoa: a aparência vem do elenco real (`aparencia` em elenco-real.json, na pasta local, fora do git), em palavras
// ("pele morena", "barba cheia, escura, com fios grisalhos", "camiseta preta", "brinco pequeno, na orelha esquerda").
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
const LUZES = [['âmbar', '#ffaa28'], ['ambar', '#ffaa28'], ['dourad', '#ffd76a'], ['ouro', '#ffd76a'], ['laranja', '#ff8a2a'], ['azul', '#58b8ff'], ['ciano', '#4fe0ff'], ['verde', '#6cf0a0'], ['vermelh', '#ff4a5a'], ['roxa', '#b48cff'], ['rosa', '#ff8ad0'], ['branca', '#f4f0e6']];
const baixo = (t) => String(t ?? '').toLowerCase();
const tem = (t, ...ws) => ws.some((w) => baixo(t).includes(w));
const achar = (t, lista, padrao) => { const s = baixo(t); for (const [k, v] of lista) if (s.includes(k)) return v; return padrao; };

/** A aparência em palavras → o que o corpo precisa (cores e peças). Sem a palavra, o padrão discreto. */
export function lerAparencia(a = {}) {
  const pele = achar(a.pele, PELES, '#c8916a');
  const cab = baixo(a.cabelo);
  const cabelo = { estilo: tem(cab, 'careca', 'sem cabelo') ? 'careca' : tem(cab, 'raspad', 'máquina', 'maquina', 'bem curto') ? 'raspado' : 'curto', cor: achar(cab.replace(/(com\s+)?(alguns\s+)?(fios|pelos)\s+(grisalh|branc)\w*/g, ' '), CABELOS, '#1f1915') };
  const bb = baixo(a.barba);
  // a cor de base sai sem os "fios grisalhos" (eles são uma parte dos fios, não a cor da barba toda)
  const semFios = (t) => t.replace(/(com\s+)?(alguns\s+)?(fios|pelos)\s+(grisalh|branc)\w*/g, ' ');
  const barba = !bb || tem(bb, 'sem barba', 'nenhuma', 'sem ') ? null : { cor: achar(semFios(bb), CABELOS, '#1d1713'), grisalha: tem(bb, 'grisalh', 'fios brancos') ? (tem(bb, 'muito', 'bastante') ? 0.34 : 0.2) : 0, cheia: tem(bb, 'cheia', 'grande', 'longa') };
  const roupa = baixo(a.roupa);
  const br = baixo(a.brinco);
  const brinco = !br || tem(br, 'sem', 'nenhum') ? null : { lados: tem(br, 'duas', 'ambas') ? [1, -1] : tem(br, 'direit') ? [-1] : [1], cor: tem(br, 'ouro', 'dourad') ? '#e8c35a' : '#dcd8d0', grande: tem(br, 'grande') };
  const iv = a.identidade_visual || {};
  const cores = []; for (const [k, v] of LUZES) if (baixo(iv.luz).includes(k) && !cores.includes(v)) cores.push(v);
  return {
    pele, cabelo, barba,
    sorriso: tem(a.sorriso, 'largo', 'aberto', 'grande') ? 'largo' : a.sorriso ? 'leve' : null,
    roupa: { cor: achar(roupa, ROUPAS, '#2b2f3a'), mangas: tem(roupa, 'camisa ', 'moletom', 'manga longa', 'casaco') ? 'longas' : 'curtas' },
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
    const s = idx[nome]; if (s == null) continue;
    for (let k = 0; k < 3; k++) { const f = Math.min(1, Math.max(0, (uv.getY(i + k) - lin * 0.25) / 0.25)); uv.setXY(i + k, (s + 0.5) / nomes.length, 0.06 + 0.88 * f); }
  }
  uv.needsUpdate = true;
  malha.geometry = g;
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
const NOMES_PESSOA = ['pele', 'cabelo', 'barba', 'grisalho', 'olhos', 'camiseta', 'calca', 'sapato', 'gola', 'sobrancelha'];
// A linha do cabelo no modelo do Bárbaro (careca e de barba cheia, o corpo que lê melhor um cabelo raspado com
// barba): alta na testa, acima da orelha dos lados, na nuca atrás. Medida nos vértices do modelo (altura 1,13 a 2,19).
const linhaDoCabelo = (z) => (z > 0.28 ? 1.93 : z > -0.1 ? 1.74 + ((z + 0.1) / 0.38) * 0.19 : Math.max(1.42, 1.74 + (z + 0.1) * 0.9));

/**
 * O corpo de uma pessoa a partir da aparência lida (lerAparencia). Devolve o mesmo que buildCharacter (root, play,
 * update…), mais `identidade` (as cores da luz dela, para o rastro).
 */
export async function montarPessoa(ap, id) {
  const barbado = !!ap.barba;
  const char = barbado || ap.cabelo.estilo !== 'curto' ? 'barbarian' : 'knight';
  const c = await buildCharacter({ char, outfit: '', parts: { BearHat: false, Helmet: false, HelmetVisor: false, Cape: false } }, id);
  const cores = {
    pele: ap.pele,
    cabelo: ap.cabelo.estilo === 'careca' ? misturar(ap.pele, '#000000', 0.08) : ap.cabelo.estilo === 'raspado' ? misturar(ap.cabelo.cor, ap.pele, 0.3) : ap.cabelo.cor,
    barba: ap.barba?.cor || ap.pele, grisalho: misturar(ap.barba?.cor || '#888888', '#c9c4bc', 0.6), olhos: '#120e0c',
    // as sobrancelhas do Bárbaro são grandes: um tom acima da barba, misturado à pele, para o rosto não ler bravo
    sobrancelha: misturar(ap.barba?.cor || ap.cabelo.cor, ap.pele, 0.42),
    camiseta: ap.roupa.cor, gola: misturar(ap.roupa.cor, '#ffffff', 0.1), calca: ap.calca, sapato: ap.sapato,
  };
  const tex = atlas(cores, NOMES_PESSOA);
  const regiao = {
    // (no Bárbaro o quadradinho da barba é também o das sobrancelhas, acima de 1,6: elas ficam escuras, sem fio cinza)
    Head: (t) => (t.q === 'c2r0' ? 'olhos' : t.q === 'c1r0' && char === 'barbarian' ? (t.y >= 1.6 ? 'sobrancelha' : ap.barba?.grisalha && sorteio(t.n, 7) < ap.barba.grisalha * 0.8 ? 'grisalho' : 'barba')
      : t.q === 'c1r0' ? 'cabelo' : (t.y > linhaDoCabelo(t.z) && (Math.abs(t.x) < 0.48 || t.y > 1.95)) ? 'cabelo' : 'pele'),
    // tronco: camiseta; o pescoço fica pele; da cintura para baixo, calça
    Body: (t) => (t.y > 1.2 && Math.abs(t.x) < 0.2 && t.q === 'c0r0' ? 'pele' : t.y > 0.78 ? 'camiseta' : 'calca'),
    // braços (abertos em x no modelo): manga curta até a metade do braço; dali para fora, pele (braço e mão)
    Arm: (t) => (Math.abs(t.x) < (ap.roupa.mangas === 'longas' ? 0.78 : 0.43) ? (Math.abs(t.x) > (ap.roupa.mangas === 'longas' ? 0.74 : 0.4) ? 'gola' : 'camiseta') : 'pele'),
    Leg: (t) => (t.y < 0.25 || t.q === 'c6r1' || t.q === 'c3r1' ? 'sapato' : 'calca'),
  };
  c.root.traverse((o) => {
    if (!o.isMesh) return;
    const parte = Object.keys(regiao).find((k) => o.name.includes(`_${k}`));
    if (!parte) return;
    repintar(o, regiao[parte], NOMES_PESSOA);
    o.material.map = tex; o.material.color.set('#ffffff'); o.material.needsUpdate = true;
  });
  // peças presas à cabeça: o brinco e o sorriso (medidas no modelo do Bárbaro)
  const cabeca = malhaDe(c, '_Head'), osso = presoAoOsso(c, cabeca, 'head');
  if (osso && ap.brinco) {
    const m = new THREE.MeshStandardMaterial({ color: ap.brinco.cor, metalness: 0.35, roughness: 0.3, emissive: ap.brinco.cor, emissiveIntensity: 0.18 });
    for (const lado of ap.brinco.lados) {
      const r = ap.brinco.grande ? 0.075 : 0.052;
      const b = new THREE.Mesh(new THREE.TorusGeometry(r, 0.016, 6, 16), m);
      // a orelha do modelo vai de 1,39 a 1,65 de altura, na borda (x ±0,54): o aro passa pelo lóbulo e pende
      b.rotation.y = Math.PI / 2; b.position.set(lado * 0.528, 1.392 - r * 0.55, 0.0);
      osso.add(b);
    }
  }
  if (osso && ap.sorriso && char === 'barbarian') {
    // os dentes à mostra no meio da barba: um arco raso, branco quente, no vão entre o bigode (y 1,44 a 1,48, à
    // frente até z 0,52) e o queixo (y 1,2 a 1,32); o vão no modelo fica em y 1,36 a 1,40, com a frente em z ~0,46
    const R0 = 0.34, frente = 0.482;
    const arco = new THREE.CylinderGeometry(R0, R0, ap.sorriso === 'largo' ? 0.058 : 0.038, 16, 1, true, -0.5, 1.0);
    const d = new THREE.Mesh(arco, new THREE.MeshStandardMaterial({ color: '#f1ebdf', roughness: 0.45, side: THREE.DoubleSide }));
    d.position.set(0, 1.39, frente - R0); osso.add(d);
    const labio = new THREE.Mesh(new THREE.CylinderGeometry(R0 + 0.004, R0 + 0.004, 0.016, 16, 1, true, -0.52, 1.04), new THREE.MeshStandardMaterial({ color: '#2a1712', roughness: 0.9, side: THREE.DoubleSide }));
    labio.position.set(0, 1.355, frente - R0); osso.add(labio);
  }
  c.identidade = ap.luz;
  c.pessoa = true;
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
