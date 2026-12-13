// As nossas ações na tela (rodada 1 das ações; a direção nova do dono, 01/12/2026, 21h20, no topo de
// docs/arena/DIRECAO.md: as mecânicas da Arena são as nossas ações; o gênero de três rotas é o palco). Os nomes, as
// cenas e as linhas que explicam são as do catálogo de docs/arena/ROTEIRO.md (seção 1). Esta entrada faz o núcleo:
//   1.0 o Balcão (o que a empresa faz: ilustração);  1.1 a Voz (a ordem do dono, do Mirante ao Estandarte da Praça);
//   1.2 o Veredito (a reação do dono a uma entrega: sol, tremor, de novo, silêncio);  1.3 o Quadro (o plano da
//   direção);  1.4 o Chamado (a direção leva a ficha ao Círculo, a convocadora toca o sino, o esquadrão sai com os
//   emblemas);  1.5 a Obra (a oficina da frente acende);  1.6 o Retorno (o baú lacrado, ou a pedra que vira areia);
//   1.7 a nota: o giz na tampa, a lente do auditor e a pedra do júri.
// Tudo nasce de um lance `acao` da partida (o campo `acao` é o tipo do envelope); o que não está no envelope não vai
// à tela. As peças são feitas aqui, por código, e pousadas no chão (alturaEm). Nada baixado.
//
// Nada aqui traz nome, rosto ou marca de ninguém: na nossa partida (a pasta local, fora do git) o elenco real dá os
// nomes, `elenco-npcs.json` dá as pessoas do time que o dono apresentou, e `acoes-elenco.json` dá a frase do Balcão
// e os olhos dos júris (do documento). Sem a pasta, cada um aparece pelo papel ("o dono", "a direção", "a
// convocadora"), sem rosto, e o Balcão diz só o que está desenhado.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FONTE, COVAS, AGUA } from '../planta.js';
import { naRota, fracaoDe } from './comum.js';
import { geometriaDoAliado, FRENTE, lerAparencia, montarPessoa, montarSemRosto, misturar } from './pessoas.js';
import { LUZ_DIRECAO } from './direcao.js';
import { corDoReal } from './nomes.js';

const LOCAL = '/arena/local/nossa-partida/';

/** Os lugares das nossas ações na nossa base (ROTEIRO.md, seção 8), medidos sobre a grade da base, fora do que já
 * existe (e fora da copa das árvores da borda): o Mirante a noroeste da Fonte; a Mesa de Mapas a oeste dela; o Círculo a leste da Fonte; a Praça na rota do
 * meio, entre as duas torres da Casa; o Portão na quina, com o Balcão do lado de fora. */
export const LUGAR = {
  mirante: { x: -86.2, z: 70.9, r: 2.7, h: 2.4 },
  escada: { x: -86.2, z0: 73.5, z1: 77.4, larg: 1.9 },
  mesa: { x: -91.0, z: 77.8 },
  estrategista: { x: -91.0, z: 76.65 },
  circulo: { x: -73.2, z: 81.3, r: 2.1 },
  sino: { x: -71.2, z: 78.9 },
  convocadora: { x: -74.3, z: 78.7 },
  // (a Praça fica na frente da Casa, a leste dela, à frente da torre da Casa do lado da rota de baixo: nada alto
  // entre ela e a câmera, que olha para o norte)
  mastro: { x: -65.0, z: 64.4 },
  quadro: { x: -61.4, z: 67.9 },
  direcao: { x: -63.4, z: 69.5 },
  // (o Portão em pé entre a Fonte e a borda de baixo da base; o Balcão do lado de fora dele, entre o Portão e a
  // borda: a câmera, que olha para o norte, vê o Balcão na frente e o Portão atrás, como pede o fecho)
  portao: { x: -78.4, z: 88.9 },
  balcao: { x: -78.4, z: 92.1 },
  // (o episódio: o escritório antigo, na borda de baixo, fora das rotas; a primeira versão sobe em volta dele)
  plataforma: { x: -40, z: 91.2, w: 10.5, d: 4.6 },
};
// (na beira da rota, do lado em que a fachada fica de frente para quem assiste: a mata fica atrás, não na frente)
const OFICINA = { f: 0.19, lat: { cima: 5.4, meio: -5.4, baixo: -5.4 } };
const FRENTES = ['cima', 'meio', 'baixo'];

// ---------- as palavras ----------
const NUM = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze'];
const num = (n) => NUM[n] || String(n);
const virgula = (n) => String(Math.round(n * 100) / 100).replace('.', ',');
// o nome de cada equipe: o da frente (ROTEIRO.md, 3.2); a equipe de um só leva o nome do ofício; sem nome no código
// da equipe, a placa diz só quantos são (regra 24: a opção segura)
const NOME_EQUIPE = [[/^juri-mapa/, 'júri do Mapa'], [/^juri-partida/, 'júri das Regras'], [/^juri-elenco/, 'júri do Elenco'], [/^juri/, 'júri'], [/^mapa/, 'equipe do Mapa'], [/^medic/, 'a Medidora'], [/^partida/, 'equipe das Regras'], [/^elenco/, 'equipe do Elenco'], [/^roteiro/, 'equipe do Roteiro'], [/^roadmap/, 'equipe do Rumo'], [/^auditoria/, 'auditor']];
const nomeDaEquipe = (cod) => { for (const [re, n] of NOME_EQUIPE) if (re.test(String(cod || ''))) return n; return null; };
const OFICIO_EMBLEMA = { codigo: 'martelo', roteiro: 'pena', documento: 'pena', fotos: 'lente', medida: 'regua', som: 'onda', dados: 'barras' };
const emblemaDe = (l) => (/^(juri|auditoria)/.test(String(l.equipe || '')) ? 'olho' : OFICIO_EMBLEMA[l.oficio] || 'ponto');
// para onde a equipe marcha: a oficina da frente; a Mesa de Mapas (roteiro e documentos); o Tribunal (júri e auditoria)
const destinoDe = (l) => (/^(juri|auditoria)/.test(String(l.equipe || '')) ? 'tribunal' : l.oficio === 'documento' || l.oficio === 'roteiro' ? 'mesa' : 'oficina');

// ---------- texturas desenhadas aqui ----------
export function tela(w, h, desenho) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); desenho(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** Os emblemas dos papéis (no peito de quem sai do Círculo) e das intenções (no Estandarte), em traço simples. */
export function desenharEmblema(x, nome, cx, cy, r, cor) {
  x.save(); x.translate(cx, cy); x.strokeStyle = cor; x.fillStyle = cor; x.lineWidth = r * 0.16; x.lineCap = 'round'; x.lineJoin = 'round';
  const L = (pts) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a * r, b * r) : x.moveTo(a * r, b * r))); x.stroke(); };
  const C = (a, b, rr, cheio) => { x.beginPath(); x.arc(a * r, b * r, rr * r, 0, Math.PI * 2); cheio ? x.fill() : x.stroke(); };
  switch (nome) {
    case 'martelo': L([[-0.55, 0.6], [0.25, -0.2]]); x.save(); x.rotate(-Math.PI / 4); x.fillRect(-0.1 * r, -0.62 * r, 0.62 * r, 0.32 * r); x.restore(); break;
    case 'pena': x.beginPath(); x.moveTo(-0.55 * r, 0.6 * r); x.quadraticCurveTo(-0.1 * r, -0.1 * r, 0.6 * r, -0.62 * r); x.quadraticCurveTo(0.35 * r, 0.25 * r, -0.55 * r, 0.6 * r); x.fill(); break;
    case 'lente': C(0, 0, 0.55, false); C(0, 0, 0.25, true); break;
    case 'regua': x.save(); x.rotate(-Math.PI / 5); x.strokeRect(-0.7 * r, -0.2 * r, 1.4 * r, 0.4 * r); for (let i = -2; i <= 2; i++) L([[i * 0.25, -0.2], [i * 0.25, i % 2 ? -0.02 : 0.06]]); x.restore(); break;
    case 'olho': x.beginPath(); x.ellipse(0, 0, 0.66 * r, 0.36 * r, 0, 0, Math.PI * 2); x.stroke(); C(0, 0, 0.2, true); break;
    case 'onda': L([[-0.6, 0], [-0.3, -0.35], [0, 0], [0.3, 0.35], [0.6, 0]]); break;
    case 'barras': for (const [i, hgt] of [[-0.4, 0.5], [0, 0.9], [0.4, 0.3]]) x.fillRect((i - 0.12) * r, (0.55 - hgt) * r, 0.24 * r, hgt * r); break;
    // as intenções da ordem (ROTEIRO.md, 1.1)
    case 'criar': { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = (i % 2 ? 0.3 : 0.68) * r; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); x.fill(); break; }
    case 'consertar': x.fillRect(-0.16 * r, -0.62 * r, 0.32 * r, 1.24 * r); x.fillRect(-0.62 * r, -0.16 * r, 1.24 * r, 0.32 * r); break;
    case 'melhorar': L([[-0.5, 0.15], [0, -0.35], [0.5, 0.15]]); L([[-0.5, 0.55], [0, 0.05], [0.5, 0.55]]); break;
    case 'explorar': C(0, 0, 0.6, false); x.beginPath(); x.moveTo(0, -0.5 * r); x.lineTo(0.16 * r, 0); x.lineTo(0, 0.5 * r); x.lineTo(-0.16 * r, 0); x.closePath(); x.fill(); break;
    case 'planejar': for (let i = 0; i < 3; i++) x.fillRect(-0.55 * r, (-0.5 + i * 0.4) * r, (i === 2 ? 0.6 : 1.1) * r, 0.2 * r); break;
    case 'revisar': x.beginPath(); x.ellipse(0, 0, 0.66 * r, 0.36 * r, 0, 0, Math.PI * 2); x.stroke(); C(0, 0, 0.2, true); break;
    case 'ensinar': L([[-0.62, -0.35], [0, -0.15], [0.62, -0.35]]); L([[-0.62, -0.35], [-0.62, 0.45], [0, 0.62], [0.62, 0.45], [0.62, -0.35]]); L([[0, -0.15], [0, 0.62]]); break;
    case 'lancar': L([[-0.6, 0.6], [0.5, -0.5]]); x.beginPath(); x.moveTo(0.62 * r, -0.62 * r); x.lineTo(0.05 * r, -0.5 * r); x.lineTo(0.5 * r, -0.05 * r); x.closePath(); x.fill(); break;
    case 'conversar': L([[-0.6, -0.2], [-0.3, -0.45], [0, -0.2], [0.3, 0.05], [0.6, -0.2]]); L([[-0.6, 0.3], [-0.3, 0.05], [0, 0.3], [0.3, 0.55], [0.6, 0.3]]); break;
    default: C(0, 0, 0.32, true);
  }
  x.restore();
}
/** Um número escrito numa textura: a giz (branco irregular sobre transparente) ou lavrado (claro sobre a pedra). */
export function texNumero(txt, estilo) {
  return tela(256, 128, (x, w, h) => {
    x.textAlign = 'center'; x.textBaseline = 'middle';
    if (estilo === 'giz') {
      x.font = '700 84px "Barlow Condensed", system-ui, sans-serif';
      // (júri da rodada 1 do episódio: a giz também escreve palavra, "mundos", "estação"; a letra encolhe até caber)
      const larg = x.measureText(txt).width; if (larg > w - 20) x.font = `700 ${Math.floor(84 * (w - 20) / larg)}px "Barlow Condensed", system-ui, sans-serif`;
      // (a palavra a giz, no episódio, em traço mais cheio: de longe a nota fina sumia na tampa escura)
      if (/[a-zà-ú]/i.test(txt)) { x.lineWidth = 7; x.lineJoin = 'round'; x.strokeStyle = 'rgba(250,248,240,0.55)'; x.strokeText(txt, w / 2, h / 2); }
      for (let k = 0; k < 5; k++) { x.fillStyle = `rgba(250,248,240,${0.22 + k * 0.12})`; x.fillText(txt, w / 2 + (k - 2) * 1.2, h / 2 + ((k * 7) % 5) - 2); }
    } else {
      x.fillStyle = estilo; x.fillRect(0, 0, w, h);
      x.font = '800 92px "Barlow Condensed", system-ui, sans-serif';
      x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillText(txt, w / 2 + 3, h / 2 + 4);
      x.fillStyle = '#f4efe2'; x.fillText(txt, w / 2, h / 2);
    }
  });
}

// ---------- o laboratório e a partida ----------
export async function instalar(arena, pecas) {
  const { cena, alturaEm } = arena;
  const g = new THREE.Group(); g.name = 'elenco-acoes'; cena.add(g);
  const lab = new URLSearchParams(location.search).get('lab') === 'acoes';
  const episodio = !!arena.nossa;
  arena.acoesNaTela = true;
  const ler = (f) => fetch(LOCAL + f, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const [npcsArq, localArq] = arena.nossa ? await Promise.all([ler('elenco-npcs.json'), ler('acoes-elenco.json')]) : [null, null];
  const interna = !!arena.nossa;
  const agora = () => arena.relogio.tela;
  const desliga = [];

  // quem é quem, pelo nome na versão interna e pelo papel na pública (ROTEIRO.md, regra 13: uma pessoa, uma palavra)
  const reais = () => Object.values(arena.nossa?.herois || {});
  const idLider = () => pecas.herois?.lider?.() ?? null;
  const idDirecao = () => [...(pecas.herois?.herois.keys() || [])].find((id) => pecas.herois.direcaoE(id)) ?? null;
  const nomeDono = () => (interna && arena.nossa?.herois?.[idLider()]?.nome) || null;
  const nomeDirecao = () => (interna && reais().find((h) => h.tipo === 'agente' && /^\s*a\s+dire/i.test(h.papel || ''))?.nome) || null;
  const Q = () => ({ Dono: nomeDono() || 'O dono', dono: nomeDono() || 'o dono', Direcao: nomeDirecao() || 'A direção' });
  const corDono = () => corDoReal(arena.nossa?.herois?.[idLider()]) || '#ffb04a';

  // ---------- o chão de verdade: os degraus da Casa são peças (construcoes.js), não o relevo ----------
  // (a Praça fica nos degraus: o que pousa ali mede a altura do degrau com um raio de cima para baixo, uma vez por
  // quadradinho de meio metro, e guarda; longe da Casa, vale o relevo)
  const raio = new THREE.Raycaster(), baixoV = new THREE.Vector3(0, -1, 0), deCima = new THREE.Vector3();
  const degraus = new Map(), NUC = { x: -70, z: 70 };
  function degrau(x, z) {
    if (Math.hypot(x - NUC.x, z - NUC.z) > 13.5 || !arena.construcoes?.grupo) return 0;
    const k = `${Math.round(x * 2)},${Math.round(z * 2)}`;
    if (!degraus.has(k)) {
      const base = alturaEm(x, z); deCima.set(x, base + 6, z); raio.set(deCima, baixoV); raio.far = 7; raio.camera = arena.camera.cam;
      let h = null; try { h = raio.intersectObject(arena.construcoes.grupo, true).find((i) => i.object.isMesh && i.point.y < base + 2.2); } catch { h = null; }
      degraus.set(k, h ? Math.max(0, h.point.y - base) : 0);
    }
    return degraus.get(k);
  }
  const chao = (x, z) => alturaEm(x, z) + degrau(x, z);

  // ---------- os materiais ----------
  const M = {
    pedra: new THREE.MeshStandardMaterial({ color: '#d8d0bf', roughness: 0.92, flatShading: true }),
    pedraEsc: new THREE.MeshStandardMaterial({ color: '#8f877b', roughness: 0.95, flatShading: true }),
    madeira: new THREE.MeshStandardMaterial({ color: '#8a5a34', roughness: 0.85, flatShading: true }),
    madeiraEsc: new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: 0.9, flatShading: true }),
    metal: new THREE.MeshStandardMaterial({ color: '#5d6168', roughness: 0.45, metalness: 0.55, flatShading: true }),
    bronze: new THREE.MeshStandardMaterial({ color: '#b4813e', roughness: 0.35, metalness: 0.7, flatShading: true }),
    telhado: new THREE.MeshStandardMaterial({ color: '#a4532f', roughness: 0.85, flatShading: true }),
    papel: new THREE.MeshStandardMaterial({ color: '#efe6cf', roughness: 0.9 }),
    couro: new THREE.MeshStandardMaterial({ color: '#7a3b2a', roughness: 0.8, flatShading: true }),
    tinta: new THREE.MeshStandardMaterial({ color: '#2a2622', roughness: 0.9, flatShading: true }),
  };
  const luzM = (cor, op = 1) => new THREE.MeshBasicMaterial({ color: cor, transparent: op < 1, opacity: op, depthWrite: op >= 1, toneMapped: false });
  const somaM = (cor, op = 0.6) => new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });

  // ---------- o que fica parado: juntado por material (poucas chamadas) ----------
  const pilha = new Map();
  const o3 = new THREE.Object3D();
  function peca(mat, geo, x, y, z, { ry = 0, rx = 0, rz = 0, s = null } = {}) {
    o3.position.set(x, y, z); o3.rotation.set(rx, ry, rz); s ? o3.scale.set(...(Array.isArray(s) ? s : [s, s, s])) : o3.scale.set(1, 1, 1); o3.updateMatrix();
    const gg = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(o3.matrix); gg.deleteAttribute('uv');
    if (!pilha.has(mat)) pilha.set(mat, []); pilha.get(mat).push(gg);
  }
  /** Peça girada em volta de um ponto (lx, lz locais, giro ry), no chão de (bx, bz). */
  const local = (bx, bz, ry) => (lx, lz) => [bx + lx * Math.cos(ry) + lz * Math.sin(ry), bz - lx * Math.sin(ry) + lz * Math.cos(ry)];
  function fecharPilha() {
    for (const [mat, gs] of pilha) { const m = new THREE.Mesh(mergeGeometries(gs, false), M[mat] || mat); m.castShadow = true; m.receiveShadow = true; g.add(m); }
    pilha.clear();
  }
  const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const Cil = (rt, rb, h, n = 8) => new THREE.CylinderGeometry(rt, rb, h, n);

  // ----- o Mirante: o terraço do dono, com a escada que desce para o lado de quem assiste -----
  const Mi = LUGAR.mirante, yMi = alturaEm(Mi.x, Mi.z);
  peca('pedra', Cil(Mi.r, Mi.r + 0.25, Mi.h, 8), Mi.x, yMi + Mi.h / 2 - 0.3, Mi.z, { ry: Math.PI / 8 });
  peca('pedraEsc', Cil(Mi.r + 0.08, Mi.r + 0.08, 0.16, 8), Mi.x, yMi + Mi.h - 0.22, Mi.z, { ry: Math.PI / 8 });
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; if (Math.abs(Math.sin(a) - 1) < 0.25) continue; peca('pedra', B(0.22, 0.55, 0.22), Mi.x + Math.cos(a) * (Mi.r - 0.1), yMi + Mi.h + 0.18, Mi.z + Math.sin(a) * (Mi.r - 0.1)); }
  { const E = LUGAR.escada, n = 6; for (let i = 0; i < n; i++) { const z = E.z0 + (i + 0.5) * (E.z1 - E.z0) / n, h = Mi.h * (1 - (i + 0.5) / n); peca('pedra', B(E.larg, h + 0.3, (E.z1 - E.z0) / n + 0.02), E.x, yMi + h / 2 - 0.15, z); } }
  // ----- a Mesa de Mapas: a mesa, os livros, a pilha de folhas (a estrategista lê ali) -----
  const Me = LUGAR.mesa, yMe = alturaEm(Me.x, Me.z);
  // (na escala dos heróis, 1,42: o assento do banco a 0,9, o tampo a 1,45)
  peca('madeira', B(2.4, 0.12, 1.15), Me.x, yMe + 1.45, Me.z); for (const [dx, dz] of [[-1.05, -0.45], [1.05, -0.45], [-1.05, 0.45], [1.05, 0.45]]) peca('madeiraEsc', B(0.13, 1.42, 0.13), Me.x + dx, yMe + 0.71, Me.z + dz);
  peca('papel', B(0.95, 0.02, 0.64), Me.x + 0.15, yMe + 1.52, Me.z - 0.05, { ry: 0.12 }); peca('papel', B(0.6, 0.12, 0.44), Me.x + 0.85, yMe + 1.57, Me.z + 0.1, { ry: -0.2 }); peca('couro', B(0.5, 0.14, 0.36), Me.x - 0.75, yMe + 1.58, Me.z - 0.1, { ry: -0.3 }); peca('couro', B(0.44, 0.12, 0.32), Me.x - 0.77, yMe + 1.71, Me.z - 0.1, { ry: 0.2 });
  peca('madeiraEsc', B(1.5, 0.9, 0.45), Me.x, yMe + 0.45, Me.z - 1.15); // o banco
  // ----- o Círculo do Chamado: o anel de pedras e o sino na trave -----
  const Ci = LUGAR.circulo, yCi = alturaEm(Ci.x, Ci.z);
  for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9 + 0.35; peca('pedra', B(0.62, 1.35 + (i % 3) * 0.22, 0.46), Ci.x + Math.cos(a) * Ci.r, yCi + 0.6, Ci.z + Math.sin(a) * Ci.r, { ry: -a }); }
  { const r = new THREE.RingGeometry(Ci.r - 0.75, Ci.r - 0.45, 24).rotateX(-Math.PI / 2); peca('pedraEsc', r, Ci.x, yCi + 0.05, Ci.z); }
  const Si = LUGAR.sino, ySi = alturaEm(Si.x, Si.z);
  peca('madeiraEsc', B(0.22, 3.2, 0.22), Si.x - 0.85, ySi + 1.6, Si.z); peca('madeiraEsc', B(0.22, 3.2, 0.22), Si.x + 0.85, ySi + 1.6, Si.z); peca('madeira', B(2.2, 0.24, 0.3), Si.x, ySi + 3.15, Si.z);
  // ----- a Praça: o mastro da ordem e o Quadro de pedra -----
  const Ma = LUGAR.mastro, yMa = chao(Ma.x, Ma.z);
  peca('pedra', Cil(0.85, 1.0, 0.6, 8), Ma.x, yMa + 0.25, Ma.z); peca('madeiraEsc', Cil(0.14, 0.17, 11.2, 6), Ma.x, yMa + 5.6, Ma.z); peca('bronze', new THREE.SphereGeometry(0.28, 8, 6), Ma.x, yMa + 11.3, Ma.z);
  const Qd = LUGAR.quadro, yQd = chao(Qd.x, Qd.z), ryQ = -0.28;
  { const L = local(Qd.x, Qd.z, ryQ); for (const lx of [-1.2, 1.2]) { const [a, b] = L(lx, 0); peca('pedraEsc', B(0.4, 0.6, 0.9), a, yQd + 0.3, b, { ry: ryQ }); } }
  // o Quadro: a lousa de pedra escura, inclinada para trás (a câmera olha de cima: a face fica à vista)
  const quadroG = new THREE.Group(); quadroG.position.set(Qd.x, yQd + 0.4, Qd.z); quadroG.rotation.y = ryQ; g.add(quadroG);
  const faceQ = new THREE.Group(); faceQ.rotation.x = -0.55; faceQ.scale.setScalar(1.25); quadroG.add(faceQ);
  { const lousa = new THREE.Mesh(B(3.1, 2.6, 0.3), new THREE.MeshStandardMaterial({ color: '#2f2d2a', roughness: 0.9, flatShading: true })); lousa.position.y = 1.35; lousa.castShadow = true; faceQ.add(lousa); const moldura = new THREE.Mesh(B(3.35, 2.85, 0.22), M.pedra); moldura.position.set(0, 1.35, -0.06); faceQ.add(moldura); }
  // ----- o Portão (a saída da base) e o Balcão do lado de fora -----
  const Po = LUGAR.portao, yPo = alturaEm(Po.x, Po.z);
  for (const dx of [-2.05, 2.05]) { peca('pedra', B(0.75, 4.2, 0.75), Po.x + dx, yPo + 2.1, Po.z); peca('pedraEsc', B(0.95, 0.35, 0.95), Po.x + dx, yPo + 4.3, Po.z); }
  peca('pedra', B(4.9, 0.55, 0.7), Po.x, yPo + 4.6, Po.z);
  // ----- o Tribunal, na cova do rio do lado deles: os quatro assentos de pedra -----
  const Cv = COVAS.find((k) => k.lado === 'eles');
  const ASSENTOS = [-150, -112, -68, -30].map((gr) => { const a = gr * Math.PI / 180; return { x: Cv.pos[0] + Math.cos(a) * 5.2, z: Cv.pos[1] + Math.sin(a) * 5.2 }; });
  for (const A of ASSENTOS) { const y = alturaEm(A.x, A.z); peca('pedra', B(1.1, 0.7, 0.9), A.x, y + 0.3, A.z, { ry: Math.atan2(Cv.pos[0] - A.x, Cv.pos[1] - A.z) }); }
  // ----- as oficinas: uma por frente, na rota dela, antes do rio, com o emblema da frente na fachada -----
  const OF = {};
  for (const fr of FRENTES) {
    const p = naRota(fr, OFICINA.f, OFICINA.lat[fr]), via = naRota(fr, OFICINA.f, 0), ry = Math.atan2(via.x - p.x, via.z - p.z), y = alturaEm(p.x, p.z), L = local(p.x, p.z, ry);
    OF[fr] = { x: p.x, z: p.z, y, ry, L, porta: (() => { const [a, b] = L(0, 2.6); return { x: a, z: b }; })() };
    peca('madeiraEsc', B(4.2, 0.2, 3.2), p.x, y + 0.1, p.z, { ry });
    // (um alpendre: o telhado cobre só o fundo; a equipe trabalha à vista, atrás das estações)
    for (const [lx, lz] of [[-1.9, -1.4], [1.9, -1.4], [-1.9, 0.2], [1.9, 0.2]]) { const [a, b] = L(lx, lz); peca('madeira', B(0.2, lz < 0 ? 3.0 : 2.5, 0.2), a, y + (lz < 0 ? 1.5 : 1.25), b, { ry }); }
    { const [a, b] = L(0, -0.62); peca('telhado', B(4.7, 0.16, 2.3), a, y + 2.8, b, { ry, rx: 0.2 }); }
    { const [a, b] = L(0, -1.45); peca('madeira', B(3.8, 2.3, 0.12), a, y + 1.35, b, { ry }); }
    // a forja (bigorna e brasa), o tripé, o instrumento (o arco da régua)
    { const [a, b] = L(-1.35, 2.1); peca('pedraEsc', B(0.95, 0.6, 0.8), a, y + 0.5, b, { ry }); peca('metal', B(0.95, 0.32, 0.38), a, y + 0.96, b, { ry }); }
    { const [a, b] = L(0.2, 2.3); for (let k = 0; k < 3; k++) { const an = ry + k * Math.PI * 2 / 3; peca('madeiraEsc', Cil(0.05, 0.05, 1.9, 4), a + Math.sin(an) * 0.38, y + 0.95, b + Math.cos(an) * 0.38, { rx: Math.cos(an) * 0.2, rz: -Math.sin(an) * 0.2 }); } peca('tinta', B(0.62, 0.44, 0.5), a, y + 2.0, b, { ry }); const [c2, d2] = L(0.2, 2.6); peca('metal', Cil(0.16, 0.16, 0.3, 10), c2, y + 2.0, d2, { ry, rx: Math.PI / 2 }); }
    { const [a, b] = L(1.45, 2.1); peca('madeiraEsc', B(0.2, 1.3, 0.2), a, y + 0.65, b, { ry }); }
  }
  fecharPilha();

  // ---------- as peças que se mexem ----------
  // o Estandarte da Ordem: a bandeira desenhada (borda pela escala, emblema pela intenção) que sobe no mastro
  const estandarte = new THREE.Group(); g.add(estandarte);
  const bandeiraMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, side: THREE.DoubleSide });
  const bandeira = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.15, 6, 1), bandeiraMat); bandeira.position.set(1.8, 0, 0.02); estandarte.add(bandeira);
  const coroa = new THREE.Group(); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 5), luzM('#ffd76a')); c.position.set(0.7 + k * 1.1, 1.33, 0.03); coroa.add(c); } estandarte.add(coroa);
  estandarte.position.set(Ma.x + 0.16, yMa + 1.4, Ma.z); estandarte.rotation.y = -0.2;
  const EST = { altura: 0, alvo: 0, ate: -1 };
  // o "De novo": o Estandarte sobe baixo sobre a peça, no Mirante (uma bandeirola curta, a mesma pintura)
  const bandeirola = new THREE.Group(); { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), bandeiraMat); f.position.set(0.8, 0, 0); bandeirola.add(f); const h = new THREE.Mesh(Cil(0.05, 0.05, 2.4, 5), M.madeiraEsc); h.position.set(0, -0.7, 0); bandeirola.add(h); } bandeirola.visible = false; g.add(bandeirola);
  const BANDEIROLA = { t0: -99 };
  function pintarEstandarte(intencao, tamanho) {
    const cor = corDono();
    bandeiraMat.map?.dispose(); bandeiraMat.map = tela(256, 168, (x, w, h) => {
      x.fillStyle = '#231d19'; x.fillRect(0, 0, w, h);
      x.strokeStyle = cor; const b = tamanho === 'curta' ? 6 : 10; x.lineWidth = b; x.strokeRect(b / 2 + 4, b / 2 + 4, w - b - 8, h - b - 8);
      if (tamanho !== 'curta') { x.lineWidth = 3; x.strokeRect(22, 22, w - 44, h - 44); }
      desenharEmblema(x, intencao || 'simples', w / 2, h / 2, 46, cor);
    });
    bandeiraMat.needsUpdate = true; coroa.visible = tamanho === 'longa';
  }
  pintarEstandarte('simples', 'curta');

  // o Quadro: os sulcos (apagado, em curso que pulsa, feito em ouro), que deslizam quando o plano muda
  const NQ = 24, sulcos = new THREE.InstancedMesh(B(1.1, 0.17, 0.08), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), NQ);
  sulcos.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NQ * 3), 3); sulcos.count = 0; sulcos.frustumCulled = false; faceQ.add(sulcos);
  const QUADRO = { passos: 0, aceso: 0, fechado: false, pos: Array.from({ length: NQ }, () => ({ x: 0, y: 0, a: 0 })), ate: -1 };
  // o Sino do Círculo e a luz do anel
  const sino = new THREE.Group(); sino.position.set(Si.x, ySi + 3.0, Si.z); g.add(sino);
  { const perfil = [[0.02, 0], [0.18, -0.05], [0.26, -0.35], [0.34, -0.66], [0.46, -0.78], [0.02, -0.78]].map(([r, y]) => new THREE.Vector2(r, y)); const s = new THREE.Mesh(new THREE.LatheGeometry(perfil, 12), M.bronze); s.castShadow = true; sino.add(s); const corda = new THREE.Mesh(Cil(0.025, 0.025, 1.6, 4), M.madeiraEsc); corda.position.set(0.3, -1.4, 0.1); sino.add(corda); }
  const anelCirculo = new THREE.Mesh(new THREE.RingGeometry(Ci.r - 0.5, Ci.r - 0.2, 40), somaM('#ffd9a0', 0)); anelCirculo.rotation.x = -Math.PI / 2; anelCirculo.position.set(Ci.x, yCi + 0.12, Ci.z); g.add(anelCirculo);
  const SINO = { badaladas: [], ate: -1 };
  // as lâmpadas das oficinas (acendem com a obra) e as peças que trabalham
  for (const fr of FRENTES) {
    const O = OF[fr];
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), luzM('#ffcf7a')); const [lx, lz] = O.L(1.2, 0.35); lamp.position.set(lx, O.y + 2.4, lz); g.add(lamp);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: '#ffb44a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); halo.scale.setScalar(7); halo.position.copy(lamp.position); g.add(halo);
    const brasa = new THREE.Mesh(B(0.6, 0.12, 0.3), luzM('#ff6a2a')); { const [a, b] = O.L(-1.35, 2.1); brasa.position.set(a, O.y + 1.14, b); brasa.rotation.y = O.ry; } g.add(brasa);
    const martelo = new THREE.Group(); { const [a, b] = O.L(-1.65, 2.15); martelo.position.set(a, O.y + 1.5, b); martelo.rotation.y = O.ry; const cabo = new THREE.Mesh(Cil(0.05, 0.05, 0.9, 4), M.madeiraEsc); cabo.rotation.z = Math.PI / 2; cabo.position.x = 0.45; martelo.add(cabo); const ca = new THREE.Mesh(B(0.26, 0.26, 0.42), M.metal); martelo.add(ca); } g.add(martelo);
    const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: '#eaf6ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); { const [a, b] = O.L(0.2, 2.8); flash.position.set(a, O.y + 2.0, b); } flash.scale.setScalar(3); g.add(flash);
    const arco = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.05, 4, 20, Math.PI), M.bronze); const agulha = new THREE.Mesh(B(0.06, 0.76, 0.05), luzM('#ff5a4a')); agulha.geometry.translate(0, 0.38, 0); { const [a, b] = O.L(1.45, 2.1); arco.position.set(a, O.y + 1.32, b); arco.rotation.y = O.ry; agulha.position.set(a, O.y + 1.32, b); } g.add(arco, agulha);
    // a placa da frente na fachada: o disco na cor da frente com o emblema do que ela faz
    const placaF = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20), new THREE.MeshBasicMaterial({ map: tela(96, 96, (x) => { x.fillStyle = FRENTE[fr].cor; x.beginPath(); x.arc(48, 48, 46, 0, Math.PI * 2); x.fill(); x.strokeStyle = '#1e1a16'; x.lineWidth = 5; x.stroke(); desenharEmblema(x, { cima: 'explorar', meio: 'planejar', baixo: 'olho' }[fr], 48, 48, 28, '#1e1a16'); }), toneMapped: false }));
    { const [a, b] = O.L(0, 0.5); placaF.position.set(a, O.y + 2.85, b); placaF.rotation.set(-0.5, O.ry, 0, 'YXZ'); } g.add(placaF);
    let vagas = new Map(), quadroV = -1;
    const vaga = (E, i) => { if (quadroV !== agora()) { quadroV = agora(); vagas = new Map(); } const k = `${E.equipe}:${i}`; if (!vagas.has(k)) vagas.set(k, vagas.size); return vagas.get(k); };
    Object.assign(O, { lamp, halo, brasa, martelo, flash, agulha, aceso: 0, oficios: new Map(), fagulhas: 0, vaga });
  }
  // o rolo (a peça entregue): espera ao lado do dono, no Mirante
  const rolo = new THREE.Group(); rolo.scale.setScalar(1.5); { const c = new THREE.Mesh(Cil(0.22, 0.22, 0.75, 10), M.papel); c.rotation.z = Math.PI / 2; rolo.add(c); const se = new THREE.Mesh(Cil(0.12, 0.12, 0.06, 8), luzM('#b3322a')); se.rotation.x = Math.PI / 2; se.position.z = 0.21; rolo.add(se); } rolo.visible = false; g.add(rolo);
  const ROLO = { estado: 'nenhum', de: null, para: null, t0: 0, dur: 1, oficina: 'baixo' };
  // o sol do Veredito, o anel da Voz, o véu da Voz Forte
  const sol = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 3.6, 26, 16, 1, true), somaM('#ffe6a0', 0)); sol.geometry.translate(0, 13, 0); g.add(sol);
  const anelVoz = new THREE.Mesh(new THREE.TorusGeometry(1, 0.16, 6, 36), somaM('#ffb44a', 0)); g.add(anelVoz);
  const ondaVoz = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 64), somaM('#ffb44a', 0)); ondaVoz.rotation.x = -Math.PI / 2; g.add(ondaVoz);
  const veu = document.createElement('div'); veu.className = 'acao-veu'; document.body.appendChild(veu);
  const rachaMat = new THREE.MeshBasicMaterial({ color: '#2a1408', transparent: true, opacity: 0, depthWrite: false });
  const racha = new THREE.Mesh(new THREE.BufferGeometry(), rachaMat); racha.renderOrder = 3; g.add(racha);
  const VOZ = { t0: -99, forte: false, caminho: null, raio: 1, avisoAte: -1, onda0: -99, sol0: -99, solEm: null, racha0: -99 };

  // ---------- as figuras: os esquadrões (capuz e emblema no peito, na cor da frente) e os juízes ----------
  const geoAl = geometriaDoAliado();
  const NE = 120;
  const mantoE = new THREE.InstancedMesh(geoAl.manto, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75, flatShading: true }), NE);
  const luzE = new THREE.InstancedMesh(geoAl.luz, luzM('#ffffff'), NE);
  for (const m of [mantoE, luzE]) { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NE * 3).fill(1), 3); m.count = 0; m.frustumCulled = false; m.castShadow = true; g.add(m); }
  const EMBLEMAS = ['martelo', 'pena', 'lente', 'regua', 'olho', 'onda', 'barras', 'ponto'];
  const texEmb = tela(64 * EMBLEMAS.length, 64, (x) => EMBLEMAS.forEach((e, i) => { x.fillStyle = '#efe6cf'; x.beginPath(); x.arc(i * 64 + 32, 32, 30, 0, Math.PI * 2); x.fill(); x.strokeStyle = '#3a2a1c'; x.lineWidth = 3; x.stroke(); if (e !== 'ponto') desenharEmblema(x, e, i * 64 + 32, 32, 19, '#2a1e14'); }));
  const embs = EMBLEMAS.map((e, i) => { const geo = new THREE.PlaneGeometry(0.42, 0.42); const uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / EMBLEMAS.length); const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: texEmb, alphaTest: 0.5, toneMapped: false }), 48); m.count = 0; m.frustumCulled = false; g.add(m); return m; });
  // a máscara do juiz: um disco claro com o olho
  const mascaraMat = new THREE.MeshBasicMaterial({ map: tela(64, 64, (x) => { x.fillStyle = '#ece4d2'; x.beginPath(); x.arc(32, 32, 30, 0, Math.PI * 2); x.fill(); desenharEmblema(x, 'olho', 32, 32, 20, '#2a1e14'); }), alphaTest: 0.5, toneMapped: false });
  const placaJuizMat = new THREE.MeshStandardMaterial({ color: '#efe6cf', roughness: 0.9 });
  const juizes = ASSENTOS.map((A) => { const j = new THREE.Group(); const manto = new THREE.Mesh(geoAl.manto, new THREE.MeshStandardMaterial({ color: '#7d8698', roughness: 0.8, flatShading: true })); manto.scale.setScalar(1.25); j.add(manto); const masc = new THREE.Mesh(new THREE.CircleGeometry(0.34, 16), mascaraMat); masc.position.set(0, 1.74, 0.44); j.add(masc); j.scale.setScalar(1.35); const pl = new THREE.Group(); const tab = new THREE.Mesh(B(0.8, 0.55, 0.05), placaJuizMat); tab.position.y = 0.6; pl.add(tab); const cabo = new THREE.Mesh(Cil(0.03, 0.03, 0.7, 4), M.madeiraEsc); cabo.position.y = 0.1; pl.add(cabo); pl.position.set(0.55, 1.3, 0.3); j.add(pl); j.userData = { A, pl }; j.position.set(A.x, alturaEm(A.x, A.z) - 3, A.z); j.rotation.y = Math.atan2(Cv.pos[0] - A.x + 0, Cv.pos[1] + 6 - A.z); j.visible = false; g.add(j); return j; });
  // a lente do auditor
  const lente = new THREE.Group(); { const aro = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 6, 20), M.bronze); lente.add(aro); const vidro = new THREE.Mesh(new THREE.CircleGeometry(0.4, 20), somaM('#bfe6ff', 0.35)); lente.add(vidro); const cabo = new THREE.Mesh(Cil(0.05, 0.05, 0.6, 5), M.madeiraEsc); cabo.position.y = -0.7; lente.add(cabo); } lente.visible = false; g.add(lente);
  const auditor = new THREE.Mesh(geoAl.manto, new THREE.MeshStandardMaterial({ color: '#3d5a66', roughness: 0.8, flatShading: true })); auditor.scale.setScalar(1.25); auditor.visible = false; g.add(auditor);
  // a pedra do júri, lavrada, sobre a água
  const pedraJuri = new THREE.Mesh(B(3.0, 1.6, 0.45), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 })); pedraJuri.visible = false; g.add(pedraJuri);
  const JURI = { t0: -99, ativo: false, ultimo: {}, aviso: false };
  const AUD = { ativo: false, t0: -99 };

  // os baús: o lacrado que a equipe traz; o giz na tampa
  const baus = [];
  function novoBau() {
    const b = new THREE.Group(); const caixa = new THREE.Mesh(B(1.0, 0.46, 0.64), M.madeira); caixa.position.y = 0.23; b.add(caixa);
    for (const dx of [-0.3, 0.3]) { const f = new THREE.Mesh(B(0.06, 0.52, 0.62), M.metal); f.position.set(dx, 0.25, 0); b.add(f); }
    const tampa = new THREE.Group(); tampa.position.set(0, 0.5, -0.3); const tt = new THREE.Mesh(B(0.92, 0.14, 0.62), M.madeiraEsc); tt.position.set(0, 0.07, 0.3); tampa.add(tt); b.add(tampa);
    const selo = new THREE.Mesh(Cil(0.07, 0.07, 0.03, 8), luzM('#b3322a')); selo.rotation.x = Math.PI / 2; selo.position.set(0, 0.42, 0.31); b.add(selo);
    const giz = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.5), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })); giz.rotation.x = -Math.PI / 2 + 0.35; giz.position.set(0, 0.15, 0.3); giz.renderOrder = 4; giz.visible = false; tampa.add(giz);
    // (no episódio a giz gira com o baú para se ler de onde a câmera olha: deitada rente à tampa, um nada acima, para que
    // nenhuma ponta afunde na madeira quando gira)
    if (arena.episodio) { giz.rotation.x = -Math.PI / 2; giz.position.set(0, 0.165, 0.3); }
    b.scale.setScalar(1.35); b.castShadow = true; g.add(b);
    const o = { obj: b, tampa, giz, selo, abre: 0, alvoAbre: 0, alfa: 1 }; baus.push(o); return o;
  }
  // (a nota é número; no episódio, a palavra que o roteiro escreve na tampa vem como texto)
  function escreverGiz(bau, nota) { if (nota == null) { bau.giz.visible = false; return; } bau.giz.material.map?.dispose(); bau.giz.material.map = texNumero(typeof nota === 'string' ? nota : virgula(nota), 'giz'); bau.giz.material.needsUpdate = true; bau.giz.visible = true; }

  // a areia da equipe que cai (os especialistas viram pedra e se desfazem)
  const NA = 400, areiaGeo = new THREE.BufferGeometry(); areiaGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NA * 3), 3));
  const areia = new THREE.Points(areiaGeo, new THREE.PointsMaterial({ color: '#c9b48e', size: 0.18, transparent: true, opacity: 0.9, depthWrite: false })); areia.frustumCulled = false; g.add(areia);
  const graos = [];
  function desfazer(x, y, z) { for (let k = 0; k < 26 && graos.length < NA; k++) { const a = Math.random() * Math.PI * 2, r = Math.random() * 0.5; graos.push({ x: x + Math.cos(a) * r, y: y + 0.3 + Math.random() * 1.4, z: z + Math.sin(a) * r, vx: Math.cos(a) * 0.6, vy: Math.random() * 0.6, vz: Math.sin(a) * 0.6, t: 0 }); } }

  // ---------- as pessoas do time que o dono apresentou (personagens fixas: nunca com fato com hora) ----------
  const npcs = [];
  const camadaNpc = document.createElement('div'); camadaNpc.className = 'rotulos'; document.body.appendChild(camadaNpc);
  const PAPEL_NPC = {
    convocadora: { lugar: LUGAR.convocadora, papel: 'a convocadora', gesto: 'o sino', cor: '#7a5aa8', rumo: Math.atan2(0.3, 1) },
    estrategista: { lugar: LUGAR.estrategista, papel: 'a estrategista', gesto: 'rumo, pesquisa e código', cor: '#3f8f8a', rumo: 0 },
  };
  const papelDoNpc = (p) => (p.npc || /convoca/i.test(p.papel || '') ? 'convocadora' : 'estrategista');
  const pessoasNpc = Array.isArray(npcsArq?.pessoas) ? npcsArq.pessoas : [];
  const listaNpc = interna && pessoasNpc.length ? pessoasNpc.map((p) => ({ p, papel: papelDoNpc(p) })) : (lab || episodio ? [{ p: null, papel: 'convocadora' }, { p: null, papel: 'estrategista' }] : []);
  for (const { p, papel } of listaNpc) {
    const P = PAPEL_NPC[papel];
    let c = null;
    try { c = p?.aparencia ? await montarPessoa(lerAparencia(p.aparencia), `npc-${papel}`) : await montarSemRosto(`npc-${papel}`, P.cor); } catch (e) { console.warn(`acoes: ${papel}: ${e.message}`); }
    if (!c) continue;
    c.root.scale.setScalar(1.42); c.root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    const x = P.lugar.x, z = P.lugar.z; c.root.position.set(x, alturaEm(x, z) + (papel === 'estrategista' ? (c.sitY || 0) * 1.42 : 0), z); c.root.rotation.y = P.rumo; g.add(c.root);
    c.play(papel === 'estrategista' ? 'Sit_Chair_Idle' : 'Idle_A', { fade: 0 });
    const el = document.createElement('div'); el.className = 'rotulo npc'; camadaNpc.appendChild(el);
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    const N = { papel, P, corpo: c, el, nome: p?.nome && interna ? p.nome : null, foto: p?.foto_no_disco && interna && /^[\w\-.]+\.(png|jpe?g|webp)$/i.test(p.foto || '') ? LOCAL + p.foto : null, cheia: 0, olha: 0, gestoAte: -1 };
    el.addEventListener('click', (e) => { e.stopPropagation(); pecas.ficha?.abrirNpc?.(fichaDoNpc(N)); });
    npcs.push(N);
  }
  const npc = (papel) => npcs.find((n) => n.papel === papel) || null;
  /** A placa da pessoa do time: o nome (ou o papel), "do time" e o gesto ou o papel em substantivos (ROTEIRO.md, 3.2). */
  const placaNpc = (N, cheia) => `${N.nome || N.P.papel}${cheia ? ` · do time · ${N.P.gesto}` : ''}`;
  function fichaDoNpc(N) { return { id: `npc-${N.papel}`, nome: N.nome || N.P.papel, linha: `do time · ${N.P.gesto}`, papel: N.nome ? N.P.papel : '', cor: N.P.cor, foto: N.foto, semFato: 'Sem fato com hora nesta partida: aparece pelo papel que o dono deu.' }; }

  // ---------- as placas e a linha que explica ----------
  const camada = document.createElement('div'); camada.className = 'rotulos acoes'; document.body.appendChild(camada);
  const placas = [];
  /** Uma placa sobre um ponto do mapa por `seg` (um segundo para cada três palavras, nunca menos de 2 s: regra 23). */
  function placa(txt, x, y, z, { seg = null, cor = '#efe6cf' } = {}) {
    const el = document.createElement('div'); el.className = 'rotulo acao-placa'; el.innerHTML = `<span class="nome">${txt.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`; el.style.setProperty('--cor', cor); camada.appendChild(el);
    const palavras = txt.split(/\s+/).filter((w) => /\w/.test(w)).length;
    const P = { el, x, y, z, ate: agora() + (seg ?? Math.max(2, palavras / 3)) }; placas.push(P); return P;
  }
  const linhaEl = document.createElement('div'); linhaEl.className = 'acao-linha'; linhaEl.setAttribute('aria-live', 'polite'); document.body.appendChild(linhaEl);
  const marcaEl = document.createElement('div'); marcaEl.className = 'acao-marca'; document.body.appendChild(marcaEl);
  const rostoEl = document.createElement('div'); rostoEl.className = 'acao-rosto'; document.body.appendChild(rostoEl);
  const LINHAS = [], explicadas = new Set();
  let linhaAte = -1, marcaAte = -1, rostoAte = -1;
  /** A linha que explica a ação, só na primeira vez que ela aparece (ROTEIRO.md, regra 15), sozinha. */
  // (segunda entrada) no episódio, só as linhas dos nomes que o roteiro do episódio explica (no máximo nove: ROTEIRO.md,
  // seção 5); a lista vem da pasta local (`acoes-elenco.json`, `linhas_do_episodio`). Sem ela, e no laboratório, todas.
  const soEstas = episodio && !lab && Array.isArray(localArq?.linhas_do_episodio) ? new Set(localArq.linhas_do_episodio.map(String)) : null;
  // (devolve se a linha entrou: a segunda entrada põe a placa curta no lugar dela quando o episódio não a explica)
  function explicar(chave, txt) {
    if (!txt || explicadas.has(chave)) return false; explicadas.add(chave);
    if (soEstas && !soEstas.has(chave)) return false;
    const palavras = txt.split(/\s+/).length;
    LINHAS.push({ txt, seg: Math.max(2, palavras / 3) + 0.6 });
    return true;
  }
  const LINHA = {
    ordem: () => `${Q().Dono} manda pelo celular. Aparece a força, nunca o texto.`,
    reacao: () => `Entrega: ${Q().dono} aprova, reprova ou pede mais.`,
    plano: () => `${Q().Direcao} transforma a ordem num plano de passos.`,
    convocacao: () => `${Q().Direcao} chama equipes de agentes, uma por frente.`,
    obra: () => 'Enquanto a equipe trabalha, a oficina da frente acende.',
    equipe_volta: () => 'A equipe se dá uma nota. Quem decide é o júri.',
    juri: () => 'Júri: quem não construiu julga. Só passa com 9,5.',
  };
  const camera = (e) => arena.elencoEvento?.(e);

  // ---------- 1.0 o Balcão: ilustração, em traço de desenho ----------
  const balcao = new THREE.Group(); g.add(balcao);
  const contorno = new THREE.LineBasicMaterial({ color: '#1e1a16' });
  const desenho = (geo, cor, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: cor })); m.position.set(x, y, z); m.rotation.y = ry; const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), contorno); m.add(l); balcao.add(m); return m; };
  const Ba = LUGAR.balcao, yBa = alturaEm(Ba.x, Ba.z);
  desenho(B(2.6, 1.0, 0.8), '#f3ead7', Ba.x, yBa + 0.5, Ba.z);
  desenho(B(0.1, 2.6, 0.1), '#e9dcc0', Ba.x - 1.25, yBa + 1.3, Ba.z - 0.75); // a haste da plaquinha da loja
  const loja = desenho(Cil(0.32, 0.32, 1.3, 8), '#e9dcc0', Ba.x - 0.6, yBa + 1.05, Ba.z - 0.75); // quem vende, atrás do balcão
  const cliente = desenho(Cil(0.34, 0.38, 1.5, 8), '#e9dcc0', Ba.x + 0.4, yBa + 0.75, Ba.z + 1.1); // quem compra, do lado de fora
  for (const [m, h] of [[loja, 0.95], [cliente, 1.05]]) { const c = desenho(new THREE.SphereGeometry(0.3, 8, 6), '#f3ead7', 0, 0, 0); balcao.remove(c); c.position.set(0, h, 0); m.add(c); }
  const moeda = desenho(Cil(0.2, 0.2, 0.05, 14), '#f1d27a', Ba.x + 0.4, yBa + 1.3, Ba.z + 0.6); moeda.rotation.x = Math.PI / 2;
  const pictoMat = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false });
  const picto = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), pictoMat); picto.position.set(Ba.x - 1.25, yBa + 2.75, Ba.z - 0.68); picto.rotation.x = -0.5; balcao.add(picto);
  const pictoTex = (cheio, corCheio) => tela(128, 128, (x) => { x.lineWidth = 9; x.strokeStyle = '#1e1a16'; x.beginPath(); x.arc(64, 64, 50, 0, Math.PI * 2); if (cheio) { x.fillStyle = corCheio; x.fill(); } x.stroke(); x.fillStyle = cheio ? '#f2f5f7' : '#1e1a16'; x.font = '800 64px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', 64, 68); });
  let pictoContorno = pictoTex(false), pictoCheio = null;
  pictoMat.map = pictoContorno;
  const BALCAO = { t0: -99, ativo: false };
  const fraseBalcao = () => (typeof localArq?.balcao?.frase === 'string' ? localArq.balcao.frase.slice(0, 90) : 'Uma compra no balcão de uma loja.');
  function encenarBalcao() {
    BALCAO.t0 = agora(); BALCAO.ativo = true;
    if (!pictoCheio) pictoCheio = pictoTex(true, pecas.marca?.cores?.marca || '#8d4905');
    pictoMat.map = pictoContorno; pictoMat.needsUpdate = true;
    mostrarMarca('ilustração', 4.2);
    explicar('balcao', fraseBalcao());
    camera({ x: Ba.x + 0.5, z: Ba.z - 1.5, prioridade: 2.4, dur: 4.5, zoom: 8.5 });
  }
  // o escudo da empresa no Portão: só com a marca da pasta local (versão interna), em superfície rígida
  let escudoFeito = false, escudoMalha = null;
  function fazerEscudo() {
    if (escudoFeito || !pecas.marca?.ativa) return; escudoFeito = true;
    const img = new Image(); img.src = pecas.marca.url?.('sinal_branco') || '';
    img.decode().then(() => {
      const t = tela(256, 300, (x, w, h) => { x.fillStyle = pecas.marca.cores?.marca || '#8d4905'; x.beginPath(); x.moveTo(20, 20); x.lineTo(w - 20, 20); x.lineTo(w - 20, h * 0.58); x.quadraticCurveTo(w / 2, h, w / 2, h - 6); x.quadraticCurveTo(w / 2, h, 20, h * 0.58); x.closePath(); x.fill(); const hh = 120, ww = hh * img.naturalWidth / img.naturalHeight; x.drawImage(img, (w - ww) / 2, 72, ww, hh); });
      const e = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.5, roughness: 0.6 })); e.position.set(Po.x, yPo + 4.6, Po.z + 0.37); e.userData.y0 = e.position.y;
      // (júri da rodada 1 do episódio: no episódio o escudo só aparece com o fato de 5:06, episodio.js; até lá, escondido)
      if (arena.episodio) e.visible = false;
      g.add(e); escudoMalha = e;
    }).catch(() => {});
  }

  // ---------- o caminho do dono até o Mirante, a altura do terraço e o lugar da direção ----------
  const topoMirante = { x: Mi.x + 0.6, z: Mi.z + 0.9 };
  function alturaPalco(x, z) {
    if (Math.hypot(x - Mi.x, z - Mi.z) < Mi.r - 0.1) return Mi.h - 0.3;
    const E = LUGAR.escada; if (Math.abs(x - E.x) < E.larg / 2 + 0.1 && z >= E.z0 - 0.2 && z <= E.z1) return (Mi.h - 0.3) * Math.min(1, (E.z1 - z) / (E.z1 - E.z0));
    return degrau(x, z);
  }
  function caminhoDoLider(H) {
    const E = LUGAR.escada, noTopo = Math.hypot(H.x - Mi.x, H.z - Mi.z) < Mi.r - 0.2, naEscada = Math.abs(H.x - E.x) < 1.2 && H.z >= E.z0 - 0.4 && H.z <= E.z1 + 0.6;
    const rumo = Math.atan2(0.35, 1); // de frente para quem assiste, um pouco virado para a Praça
    if (noTopo) return { tipo: 'ponto', x: topoMirante.x, z: topoMirante.z, mirante: true, rumo };
    if (naEscada) return { tipo: 'ponto', x: E.x, z: E.z0 - 0.6 };
    return { tipo: 'ponto', x: E.x, z: E.z1 + 0.5 };
  }
  // (júri da rodada 1 do episódio) nas cenas do Chamado que o roteiro escreve (faixas `chamado`), a direção já está ao lado
  // da convocadora: a ficha passa de mão na hora do lance, e não depois de uma corrida da Praça até o sino
  const faixaChamado = () => { const D = arena.episodio?.roteiro?.deixas, tt = arena.relogio?.partida; return Array.isArray(D) && tt != null && D.some((d) => d.o === 'chamado' && d.ate != null && tt >= d.de - 1e-6 && tt < d.ate - 1e-6); };
  const lugarDaDirecao = () => (faixaChamado()
    ? { x: LUGAR.convocadora.x + 1.75, z: LUGAR.convocadora.z - 0.45, rumo: Math.atan2(-1.75, 0.45) }
    : { x: LUGAR.direcao.x, z: LUGAR.direcao.z, rumo: Math.atan2(0.35, 1) });

  // ---------- os esquadrões ----------
  const esquadroes = [];
  const pt = (x, z) => ({ x, z });
  // (o episódio, roteiro 0:37 a 2:18) as equipes de mundo e da vitrine trabalham em volta do escritório antigo, na
  // borda de baixo (LUGAR.plataforma), até a regra nova (a fechadura do júri, hora da pasta local); depois, a oficina
  const regraNova = (() => { const v = Date.parse(String(localArq?.portao?.fechadura_do_juri_desde || '')); return Number.isFinite(v) ? v : null; })();
  const naPlataforma = (l) => !!arena.episodio && regraNova != null && /^outras-/.test(String(l.equipe || '')) && (arena.relogio?.agora ?? Infinity) < regraNova;
  let nPlataforma = 0;
  const PL = LUGAR.plataforma;
  const lugarNaPlataforma = (i) => { const a = Math.PI * (0.15 + ((i * 0.618) % 1) * 1.7); return pt(PL.x - Math.cos(a) * (PL.w / 2 + 1.3), PL.z - 2.9 - Math.sin(a) * 1.1 + (i % 2) * 0.6); };
  function caminhoIda(dest, fr, i = 0) {
    const C0 = pt(Ci.x, Ci.z), saiLeste = pt(-67.6, 80.2), saiOeste = pt(-79.5, 77.0);
    if (dest === 'mesa') return [C0, saiOeste, pt(Me.x + 0.2, Me.z + 1.6)];
    if (dest === 'plataforma') return [C0, saiLeste, pt(-60.5, 84.5), pt(-52, 87.5), lugarNaPlataforma(i)];
    const r = dest === 'tribunal' ? 'meio' : fr || 'meio';
    const pts = [C0, r === 'cima' ? saiOeste : saiLeste];
    if (r === 'cima') pts.push(pt(-79.6, 66.5));
    const f1 = dest === 'tribunal' ? 0.34 : OFICINA.f;
    for (let f = r === 'meio' ? 0.075 : 0.05; f <= f1 + 1e-6; f += 0.012) { const p = naRota(r, f, 1.4); pts.push(pt(p.x, p.z)); }
    if (dest === 'oficina') { const O = OF[r]; pts.push(pt(O.porta.x, O.porta.z)); }
    return pts;
  }
  function caminhoVolta(dest, fr, i = 0) {
    const r = fr || 'meio', pts = [];
    if (dest === 'plataforma') pts.push(lugarNaPlataforma(i), pt(-52, 87.5), pt(-60.5, 84.5), pt(-66.5, 78.5));
    else if (dest === 'mesa') pts.push(pt(Me.x + 0.2, Me.z + 1.6), pt(-79.5, 76));
    else { if (dest === 'oficina') { const O = OF[r]; pts.push(pt(O.porta.x, O.porta.z)); } for (let f = OFICINA.f; f >= (r === 'meio' ? 0.085 : 0.05) - 1e-6; f -= 0.012) { const p = naRota(r, f, -1.4); pts.push(pt(p.x, p.z)); } }
    pts.push(pt(LUGAR.direcao.x + 0.9, LUGAR.direcao.z + 3.6));
    return pts;
  }
  const comprimento = (pts) => { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z); return s; };
  function noCaminho(pts, s) {
    s = Math.max(0, s);
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b.x - a.x, b.z - a.z); if (s <= d || i === pts.length - 1) { const k = d ? Math.min(1, s / d) : 1; return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, rumo: Math.atan2(b.x - a.x, b.z - a.z) }; } s -= d; }
    return { ...pts[0], rumo: 0 };
  }
  const VEL_E = 6.5, PASSO_FILA = 1.25;
  function novoEsquadrao(l, { estado = 'surge', ondeX, ondeZ } = {}) {
    const fr = FRENTES.includes(l.rota) ? l.rota : FRENTES.includes(l.frente) ? l.frente : 'meio';
    const n = Math.max(1, Math.min(12, +l.papeis || 3)), dest = naPlataforma(l) ? 'plataforma' : destinoDe(l), iP = dest === 'plataforma' ? nPlataforma++ : 0;
    const E = { equipe: l.equipe, frente: fr, oficio: l.oficio || 'outro', emblema: emblemaDe(l), dest, iP, n, estado, t0: agora(), s: 0, caminho: caminhoIda(dest, fr, iP), cor: FRENTE[fr]?.cor || '#b48cff', membros: [], bau: null, pedra: 0, alfa: estado === 'surge' ? 0 : 1 };
    E.total = comprimento(E.caminho);
    for (let i = 0; i < n; i++) E.membros.push({ x: ondeX ?? Ci.x, z: ondeZ ?? Ci.z, rumo: 0, fase: i * 0.37 });
    esquadroes.push(E); return E;
  }
  const doEsquadrao = (cod) => esquadroes.filter((e) => e.equipe === cod && e.estado !== 'some').at(-1) || null;

  // ---------- o que a segunda entrada (acoes2.js) usa daqui ----------
  const util = { placa, explicar, mostrarMarca: (txt, seg) => mostrarMarca(txt, seg), camera, chao, alturaPalco: (x, z) => alturaPalco(x, z), idDirecao, idLider, corDono, Q, interna, localArq, lab, episodio,
    badalar: () => badalar(), desfazer: (x, y, z) => desfazer(x, y, z), esquadroes, novoEsquadrao: (l, o) => novoEsquadrao(l, o), rolo, ROLO, noCaminho, comprimento, topoMirante: () => topoMirante, M, mostrarNpc: (N) => mostrarNpc(N), aoEntregar: null, LINHAS, explicadas,
    OF, juizes, auditor, AUD, JURI, ultimaVolta: () => ultimaVolta, npc: (p) => npc(p), luzM, somaM };

  // ---------- as cenas: um lance `acao` vira a cena dele ----------
  let ultimaVolta = null;
  const DIR = { fila: [], ocupadaAte: -1 };
  function encenar(l) {
    if (!l || l.tipo !== 'acao') return;
    const t = agora();
    switch (l.acao) {
      case 'ordem': {
        // 1.1 a Voz: o dono ergue o celular no Mirante; o anel de luz rola até a Praça; o Estandarte sobe
        const forca = Math.max(0, Math.min(1, +l.forca || 0)), forte = forca >= 0.75;
        const H = pecas.herois?.herois.get(l.quem ?? idLider());
        if (H) pecas.herois.gesto(H.id, 'Use_Item', forte ? 2.2 : 1.6);
        const x0 = H?.x ?? topoMirante.x, z0 = H?.z ?? topoMirante.z;
        VOZ.t0 = t; VOZ.forte = forte; VOZ.raio = 0.8 + forca * 1.3; VOZ.forca = forca;
        VOZ.caminho = [pt(x0, z0), pt(LUGAR.escada.x, LUGAR.escada.z0), pt(LUGAR.escada.x, LUGAR.escada.z1 + 0.6), pt(-78.5, 77), pt(-69, 78), pt(-64.5, 71), pt(Ma.x + 0.6, Ma.z + 0.8)];
        VOZ.total = comprimento(VOZ.caminho);
        anelVoz.material.color.set(corDono()); ondaVoz.material.color.set(corDono());
        pintarEstandarte(l.intencao || 'simples', l.tamanho || 'media');
        EST.pendente = { altura: forca, intencao: l.intencao };
        if (forte) { VOZ.onda0 = t; if (!arena.reduzido) { veu.classList.add('vivo'); setTimeout(() => veu.classList.remove('vivo'), 520); } }
        mostrarRosto(1.0);
        explicar('ordem', LINHA.ordem());
        camera({ x: x0, z: z0 + 2, prioridade: forte ? 4.8 : 3.2, dur: forte ? 5 : 3.6, zoom: forte ? 6 : 7.5 });
        // a direção recebe: vira para o mastro e ergue as mãos
        const D = idDirecao(); if (D != null) depoisDe(1.5, () => { pecas.herois.mandar(D, { x: LUGAR.direcao.x, z: LUGAR.direcao.z, anim: 'Waving', seg: 1.4, rumo: Math.atan2(Ma.x - LUGAR.direcao.x, Ma.z - LUGAR.direcao.z) }); });
        break;
      }
      case 'reacao': {
        // 1.2 o Veredito: a reação do dono à peça que esperava no Mirante
        const v = l.veredito, forca = +l.forca || 0.3;
        explicar('reacao', LINHA.reacao());
        if (v === 'aprova') { VOZ.sol0 = t; const O = OF[ROLO.oficina]; VOZ.solEm = O ? { x: O.x, z: O.z } : null; moverRolo('pedestal'); camera({ x: VOZ.solEm?.x ?? Ma.x, z: (VOZ.solEm?.z ?? Ma.z) + 2, prioridade: 4.6, dur: 5, zoom: 4.5 }); }
        else if (v === 'reprova') { VOZ.racha0 = t; fazerRacha(OF[ROLO.oficina]); arena.tremer?.(0.25 + forca * 0.6, 1.2); moverRolo('oficina'); camera({ x: Mi.x + 6, z: Mi.z + 4, prioridade: 4.6, dur: 5, zoom: 3.2 }); }
        else if (v === 'pede_mais') {
          // De novo: o Estandarte sobe baixo sobre a peça, e ela desce de volta à oficina que a fez
          pintarEstandarte('simples', 'curta'); BANDEIROLA.t0 = t; BANDEIROLA.alto = 0.4 + forca * 1.2;
          const H = pecas.herois?.herois.get(idLider()); if (H) pecas.herois.gesto(H.id, 'PickUp', 1.2);
          depoisDe(1.4, () => moverRolo('oficina'));
          camera({ x: topoMirante.x + 1, z: topoMirante.z + 2.5, prioridade: forca >= 0.75 ? 4.6 : 3.4, dur: 4.5, zoom: 7 });
        }
        break;
      }
      case 'entrega': {
        // a peça sobe ao Mirante e espera a resposta (o Silêncio); versão nova toma o lugar da anterior (1.14)
        ROLO.oficina = ultimaVolta?.frente || 'baixo';
        explicar('reacao', LINHA.reacao());
        // (segunda entrada) o Estafeta corre da oficina ao Mirante e deixa a peça ali (acoes2.js); sem ele, ela aparece
        if (util.aoEntregar?.(l, ROLO.oficina)) break;
        ROLO.estado = 'espera'; ROLO.de = null; rolo.visible = true; ROLO.t0 = t;
        break;
      }
      case 'plano': {
        // 1.3 o Quadro: a direção abre o plano; os sulcos acendem um a um
        const D = idDirecao();
        if (l.fase === 'abre' || (l.fase === 'passo' && !QUADRO.passos)) {
          const n = Math.max(1, Math.min(NQ, +l.passos || 1)), mudou = QUADRO.passos && QUADRO.passos !== n;
          QUADRO.passos = n; QUADRO.aceso = l.fase === 'passo' ? +l.passo || 0 : 0; QUADRO.fechado = false; QUADRO.t0 = t; QUADRO.mudou = mudou;
          if (D != null) pecas.herois.mandar(D, { x: Qd.x - 1.4, z: Qd.z + 2.2, anim: 'Throw', seg: 2.4, rumo: Math.atan2(Qd.x - (Qd.x - 1.4), Qd.z - (Qd.z + 2.2)) });
          placa(`plano · ${n} passo${n > 1 ? 's' : ''}`, Qd.x, 3.6, Qd.z, { cor: LUZ_DIRECAO.ui });
          explicar('plano', LINHA.plano());
          camera({ x: Qd.x - 1, z: Qd.z + 2.5, prioridade: 2.7, dur: 4, zoom: 8 });
        } else if (l.fase === 'passo') { QUADRO.aceso = Math.max(QUADRO.aceso, +l.passo || QUADRO.aceso + 1); }
        else if (l.fase === 'fecha') { QUADRO.aceso = QUADRO.passos + 1; QUADRO.fechado = true; QUADRO.fimEm = t; }
        break;
      }
      case 'convocacao': {
        // 1.4 o Chamado: a direção leva a ficha ao Círculo; a convocadora toca o sino; o esquadrão sai
        const E = novoEsquadrao(l);
        E.espera = 0; // sai na badalada dele
        DIR.fila.push(E);
        break;
      }
      case 'equipe_volta': {
        // 1.6 o Retorno
        ultimaVolta = { frente: FRENTES.includes(l.rota) ? l.rota : l.frente, em: l.em };
        let E = doEsquadrao(l.equipe);
        if (!E) { E = novoEsquadrao({ ...l, papeis: l.papeis || 3 }, { estado: 'trabalha' }); E.s = E.total; const fim = E.caminho.at(-1); for (const m of E.membros) { m.x = fim.x; m.z = fim.z; } }
        if (l.resultado === 'caiu') { E.estado = 'pedra'; E.t0 = t; camera({ x: E.membros[0].x, z: E.membros[0].z + 2, prioridade: 2.6, dur: 3.5, zoom: 6.5 }); break; }
        E.estado = 'volta'; E.t0 = t; E.caminho = caminhoVolta(E.dest, E.frente, E.iP); E.total = comprimento(E.caminho); E.s = 0; E.nota = l.nota ?? null;
        // (no episódio a equipe já volta com a nota a giz na tampa, como o roteiro escreve: "volta com 8,5 a giz")
        if (l.resultado !== 'parcial') { E.bau = novoBau(); escreverGiz(E.bau, arena.episodio ? E.nota : null); }
        E.oficioVolta = l.oficio;
        break;
      }
      case 'juri': {
        if (l.fase !== 'fecha') break;
        encenarJuri(l);
        break;
      }
      default: break;
    }
  }
  // a auditoria abre e fecha (a Lente): o envelope da causa diz o código; a que é de um júri é o aviso dele
  function auditoria(l, abre) {
    const ev = arena.gravacao?.()?.envelopes?.find((e) => e.seq === l.causa)?.ev;
    const id = String(ev?.id || '');
    if (/^juri/.test(id)) { if (abre) avisoJuri(); return; }
    if (abre) { AUD.ativo = true; AUD.t0 = agora(); const nome = localArq?.auditorias?.[id]; placa(`auditor · ${typeof nome === 'string' ? nome.slice(0, 40) : 'de fora'}`, ASSENTOS[1].x, 3.4, ASSENTOS[1].z, { cor: '#bfe6ff' }); camera({ x: Cv.pos[0], z: Cv.pos[1] + 3, prioridade: 3.8, dur: 4, zoom: 6 }); }
    else AUD.ativo = false;
  }
  function avisoJuri() { JURI.aviso = true; JURI.avisoEm = agora(); for (const j of juizes) { j.visible = true; j.userData.sobe = 0; } }
  function encenarJuri(l) {
    const t = agora(), fr = FRENTES.includes(l.rota) ? l.rota : l.frente || 'meio';
    const repetido = JURI.ultimo[fr] && JURI.ultimo[fr].resultado === l.resultado;
    JURI.ultimo[fr] = { resultado: l.resultado, mediana: l.mediana };
    JURI.t0 = t; JURI.ativo = true; JURI.passou = l.resultado === 'aprovado'; JURI.repetido = repetido;
    const med = l.mediana != null ? virgula(+l.mediana) : '?';
    pedraJuri.material.map?.dispose(); pedraJuri.material.map = texNumero(med, JURI.passou ? '#a88a3a' : '#7d786e'); pedraJuri.material.color.set('#ffffff'); pedraJuri.material.needsUpdate = true;
    if (!repetido) { avisoJuri(); JURI.bau = novoBau(); const ult = [...baus].reverse().find((b) => b.giz.visible); if (ult) { JURI.bau.giz.material.map = ult.giz.material.map; JURI.bau.giz.visible = true; } JURI.bau.obj.position.set(Cv.pos[0], alturaEm(Cv.pos[0], Cv.pos[1]), Cv.pos[1] + 0.6); }
    const nome = nomeDaEquipe(l.equipe) || 'júri';
    placa(nome, Cv.pos[0] - 4, 3.2, Cv.pos[1] + 2.5, { cor: '#ece4d2' });
    explicar('juri', LINHA.juri());
    camera({ x: Cv.pos[0] - 2.5, z: Cv.pos[1] + 2.5, prioridade: repetido ? 3 : 4.2, dur: repetido ? 4 : 7, zoom: repetido ? 5.5 : 6 });
  }

  // ---------- a ficha e o Chamado: a direção leva, a convocadora toca ----------
  const fichaPedra = new THREE.Mesh(B(0.5, 0.62, 0.12), M.pedra); fichaPedra.visible = false; g.add(fichaPedra);
  const fichaNum = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false })); fichaNum.position.z = 0.065; fichaPedra.add(fichaNum);
  const CHAMADO = { fase: 'livre', t0: 0, lote: [] };
  // onde a direção entrega a ficha: ao lado da convocadora, do lado de quem assiste
  // (no episódio, ao lado dela e não à frente: a câmera, que olha para o norte, vê as duas mãos e o sino)
  const PERTO_SINO = arena.episodio ? { x: LUGAR.convocadora.x + 1.75, z: LUGAR.convocadora.z - 0.45 } : { x: LUGAR.convocadora.x + 1.7, z: LUGAR.convocadora.z + 1.3 };
  function andarChamado(t) {
    const D = idDirecao(), H = D != null ? pecas.herois.herois.get(D) : null;
    if (CHAMADO.fase === 'livre' && DIR.fila.length) {
      CHAMADO.lote = DIR.fila.splice(0, DIR.fila.length); CHAMADO.fase = 'leva'; CHAMADO.t0 = t;
      const n = CHAMADO.lote.length, E0 = CHAMADO.lote[0];
      fichaNum.material.map?.dispose(); fichaNum.material.map = tela(64, 64, (x) => { desenharEmblema(x, E0.emblema === 'ponto' ? 'ponto' : E0.emblema, 32, 30, 20, '#2a1e14'); x.fillStyle = '#2a1e14'; x.font = '800 22px system-ui'; x.textAlign = 'right'; x.fillText(String(n > 1 ? n : E0.n), 60, 60); }); fichaNum.material.needsUpdate = true;
      // (júri da rodada 1 do episódio: no episódio a direção só leva a ficha nas cenas do Chamado que o roteiro escreve,
      // faixas `chamado`; fora delas ela fica no lugar dela, e a convocadora já tem a ficha na mão: sem isto, um Chamado
      // fora de cena a tirava da Praça, e no Apagão das 12h39 ela corria do sino para a Praça no plano dela, 3:57)
      const naCena = !arena.episodio || faixaChamado();
      if (H && naCena) pecas.herois.mandar(D, { x: PERTO_SINO.x, z: PERTO_SINO.z, anim: 'Interact', seg: 7.5, rumo: Math.atan2(LUGAR.convocadora.x - PERTO_SINO.x, LUGAR.convocadora.z - PERTO_SINO.z) });
      explicar('convocacao', LINHA.convocacao());
      camera({ x: Ci.x + 1, z: Ci.z + 3, prioridade: 3, dur: 7, zoom: 6.5 });
      if (!H || !naCena) { CHAMADO.fase = 'sino'; CHAMADO.semDirecao = true; } else CHAMADO.semDirecao = false;
    }
    if (CHAMADO.fase === 'leva') {
      const chegou = H && H.chegou && Math.hypot(H.x - PERTO_SINO.x, H.z - PERTO_SINO.z) < 0.8;
      if (H) { fichaPedra.visible = true; const y = (H.y ?? alturaEm(H.x, H.z)) + 1.62 * 1.42 * 0.9; fichaPedra.position.set(H.x + Math.sin(H.rumo) * 0.75, y, H.z + Math.cos(H.rumo) * 0.75); fichaPedra.rotation.y = H.rumo; }
      if (chegou || t - CHAMADO.t0 > 6) { CHAMADO.fase = 'sino'; CHAMADO.t0 = t; }
    }
    if (CHAMADO.fase === 'sino') {
      // a ficha passa à mão da convocadora; o sino, uma badalada por equipe (no Chamado em massa, sem parar)
      const C = npc('convocadora');
      // (no episódio, a ficha vai à mão dela, e não à frente do rosto)
      if (fichaPedra.visible) { const p = C ? C.corpo.root.position : null; if (p) { fichaPedra.position.lerp(new THREE.Vector3(p.x + 0.35, p.y + (arena.episodio ? 1.3 : 1.9), p.z + 0.55), 0.2); } }
      // (no episódio, o Chamado em massa não espera 0,9 s por badalada: "o sino não para"; num lote grande, mais depressa)
      const passoSino = arena.episodio ? Math.max(0.22, Math.min(0.9, 2.4 / Math.max(1, CHAMADO.lote.length))) : 0.9;
      const k = Math.floor((t - CHAMADO.t0 - 0.6) / passoSino);
      CHAMADO.lote.forEach((E, i) => { if (E.estado === 'surge' && i <= k && E.espera === 0) { E.espera = 1; E.t0 = t; badalar(); const nome = nomeDaEquipe(E.equipe); placa(nome && E.n === 1 && !/^(júri|auditor)/.test(nome) ? nome : `${nome || 'equipe'} · ${num(E.n)} especialista${E.n > 1 ? 's' : ''}`, Ci.x, 3.1 + (i % 2) * 0.7, Ci.z, { cor: E.cor }); } });
      if (C) mostrarNpc(C);
      if (k >= CHAMADO.lote.length) { fichaPedra.visible = false; CHAMADO.fase = 'livre'; if (D != null && !CHAMADO.semDirecao) pecas.herois.mandar(D, { ...lugarDaDirecao(), anim: 'Idle_A', seg: 0.1 }); }
    }
  }
  function badalar() { SINO.badaladas.push(agora()); anelCirculo.material.opacity = 0.9; const C = npc('convocadora'); if (C) C.corpo.play('Interact', { fade: 0.1, once: true }); }
  function mostrarNpc(N) { if (!N.apresentada) { N.apresentada = true; N.cheiaAte = agora() + Math.max(2, placaNpc(N, true).split(/\s+/).length / 3); } }

  // ---------- o rolo, a racha e o rosto ----------
  function moverRolo(para) {
    if (!rolo.visible) return;
    const t = agora(); ROLO.de = rolo.position.clone(); ROLO.t0 = t;
    if (para === 'pedestal') { ROLO.para = new THREE.Vector3(Ma.x + 1.6, yMa + 1.2, Ma.z + 1.2); ROLO.dur = 2.4; ROLO.estado = 'vai'; }
    else { const O = OF[ROLO.oficina] || OF.baixo; ROLO.para = new THREE.Vector3(O.porta.x, O.y + 1.2, O.porta.z); ROLO.dur = 4.6; ROLO.estado = 'volta';
      // desce os degraus do Mirante e segue pelo chão até a oficina que a fez (ROTEIRO.md, 1.2: De novo)
      const E = LUGAR.escada; ROLO.caminho = [pt(rolo.position.x, rolo.position.z), pt(E.x, E.z0), pt(E.x, E.z1 + 0.8), pt(-70, 77.5), ...(ROLO.oficina === 'baixo' ? [pt(naRota('baixo', 0.05, 0).x, naRota('baixo', 0.05, 0).z)] : [pt(-64.5, 71)]), pt(O.porta.x, O.porta.z)]; ROLO.total = comprimento(ROLO.caminho); }
  }
  function fazerRacha(O) {
    if (!O) return;
    const a = new THREE.Vector2(LUGAR.escada.x, LUGAR.escada.z1), b = new THREE.Vector2(O.x, O.z), n = 40, pos = [], dir = b.clone().sub(a), per = new THREE.Vector2(-dir.y, dir.x).normalize();
    let prev = null;
    for (let i = 0; i <= n; i++) { const k = i / n, p = a.clone().add(dir.clone().multiplyScalar(k)).add(per.clone().multiplyScalar(Math.sin(i * 2.7) * 0.9 * (1 - Math.abs(k - 0.5)))); const y = alturaEm(p.x, p.y) + 0.08; const w = 0.35 * (1 - k * 0.6); if (prev) { pos.push(prev.x - per.x * prev.w, prev.y, prev.z - per.y * prev.w, prev.x + per.x * prev.w, prev.y, prev.z + per.y * prev.w, p.x + per.x * w, y, p.y + per.y * w, prev.x - per.x * prev.w, prev.y, prev.z - per.y * prev.w, p.x + per.x * w, y, p.y + per.y * w, p.x - per.x * w, y, p.y - per.y * w); } prev = { x: p.x, y, z: p.y, w }; }
    racha.geometry.dispose(); racha.geometry = new THREE.BufferGeometry(); racha.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  }
  function mostrarRosto(seg) {
    // o rosto do dono no alto do quadro, na versão interna (ROTEIRO.md, 1.1): a foto do elenco real, só da pasta local
    const real = arena.nossa?.herois?.[idLider()], f = real?.foto, base = arena.nossa?.base;
    if (!interna || typeof f !== 'string' || !/^[\w\-.]+\.(png|jpe?g|webp)$/i.test(f) || typeof base !== 'string' || !base.startsWith('/arena/local/')) return;
    if (!rostoEl.firstChild) rostoEl.innerHTML = `<img src="${base + f}" alt="">`;
    rostoEl.style.setProperty('--cor', corDono()); rostoEl.classList.add('vivo'); rostoAte = agora() + seg + 1.2;
  }
  function mostrarMarca(txt, seg) { marcaEl.textContent = txt; marcaEl.classList.add('vivo'); marcaAte = agora() + seg; }
  const tarefas = [];
  function depoisDe(seg, fn) { tarefas.push({ em: agora() + seg, fn }); }

  // ---------- os lances ----------
  desliga.push(arena.aoLance((l) => {
    if (lab) return; // o laboratório monta as cenas à mão (a partida fica congelada por trás)
    if (l.tipo === 'acao') { try { encenar(l); } catch (e) { console.error(`acoes: ${e.stack || e.message}`); } }
    if (episodio && (l.tipo === 'guardiao_surge' || l.tipo === 'guardiao_vencido') && l.motivo !== 'incidente' && !l.espera) auditoria(l, l.tipo === 'guardiao_surge');
  }));
  // 1.0 o Balcão abre o episódio: logo depois da cartela da empresa (marca.js, 4,5 s), 4 s com tempo próprio
  if (episodio && !lab && !arena.episodio && (arena.relogio?.partida ?? 0) < 2) depoisDe(4.8, encenarBalcao);
  // o retrato no pulo (?t=): o plano aberto e as equipes em campo, sem cena
  function sincronizar(ret) {
    // (júri da rodada 1 do episódio) o corte que cai dentro de uma auditoria aberta já mostra o auditor no assento, com a
    // lente: sem isto, quem abria a página num corte (o começo de um trecho do vídeo) via o assento vazio (1:23, 2:54)
    if (episodio && !lab) {
      const ag = arena.relogio?.agora, abertos = {};
      if (ag != null) for (const x of arena.lances?.() || []) { if (x.em > ag) break; if (x.motivo === 'incidente' || x.espera) continue; if (x.tipo === 'guardiao_surge') abertos[x.cova] = x; else if (x.tipo === 'guardiao_vencido') delete abertos[x.cova]; }
      AUD.ativo = Object.values(abertos).some((x) => !/^juri/.test(String(arena.gravacao?.()?.envelopes?.find((e) => e.seq === x.causa)?.ev?.id || '')));
      // (e o rolo que espera resposta no Mirante: a última entrega sem reação depois dela; sem isto, o trecho do vídeo que
      // começa num corte perdia o rolo parado ao lado do dono, 4:49)
      if (ag != null) {
        let entrega = null; for (const x of arena.lances?.() || []) { if (x.em > ag) break; if (x.tipo === 'acao' && x.acao === 'entrega') entrega = x; else if (x.tipo === 'acao' && x.acao === 'reacao') entrega = null; }
        if (entrega && !rolo.visible) { rolo.visible = true; ROLO.estado = 'espera'; ROLO.de = null; ROLO.t0 = agora() - 1; }
      }
    }
    const A = ret?.acoes; if (!A) return;
    if (A.plano) { QUADRO.passos = Math.min(NQ, A.plano.passos || 0); QUADRO.aceso = A.plano.aceso || 0; QUADRO.fechado = false; }
    for (const F of A.frentes || []) for (const e of F.equipes || []) if (!doEsquadrao(e.equipe)) { const E = novoEsquadrao({ ...e, frente: F.frente, rota: F.frente }, { estado: 'trabalha' }); E.s = E.total; const fim = E.caminho.at(-1); for (const m of E.membros) { m.x = fim.x; m.z = fim.z; } E.alfa = 1; }
  }
  if (!lab) sincronizar(arena.retrato());
  desliga.push(arena.aoReinicio((ret) => { for (const E of esquadroes) E.estado = 'some'; QUADRO.passos = 0; rolo.visible = false; ROLO.estado = 'nenhum'; explicadas.clear(); sincronizar(ret); if (episodio && !lab && !arena.episodio) depoisDe(4.8, encenarBalcao); }));
  // a Voz Forte avisa 3 s antes (o dono se levanta: ROTEIRO.md, regra 8): o elenco olha os lances que vêm
  let proximoForte = null;
  function procurarForte() {
    const ag = arena.relogio.agora; if (ag == null) return null;
    const l = (arena.lances?.() || []).find((x) => x.tipo === 'acao' && x.acao === 'ordem' && (+x.forca || 0) >= 0.75 && x.em > ag);
    return l ? { l, tela: arena.telaDe?.(l.em) } : null;
  }

  // ---------- quadro a quadro ----------
  const cor = new THREE.Color(), cor2 = new THREE.Color(), oo = new THREE.Object3D(), v = new THREE.Vector3(), cam = arena.camera.cam;
  const OURO = new THREE.Color('#ffd76a'), APAGADO = new THREE.Color('#8e887c');
  let ultimoForteChecado = -1;
  function atualizar(dt) {
    const t = agora(); dt = dt || 1 / 30;
    for (let i = tarefas.length - 1; i >= 0; i--) if (t >= tarefas[i].em) { const { fn } = tarefas.splice(i, 1)[0]; try { fn(); } catch (e) { console.error(e); } }
    fazerEscudo();
    // o aviso da Voz Forte
    if (episodio && !lab && t - ultimoForteChecado > 0.5) { ultimoForteChecado = t; proximoForte = procurarForte(); }
    if (proximoForte?.tela != null && arena.relogio.partida != null) {
      const falta = proximoForte.tela - arena.relogio.partida;
      if (falta > 0 && falta < 3 && !proximoForte.avisado) { proximoForte.avisado = true; const L = idLider(); if (L != null) pecas.herois.gesto(L, 'Holding_B', 3); camera({ x: topoMirante.x, z: topoMirante.z + 2, prioridade: 4.8, dur: 4, zoom: 6.5 }); }
    }
    // --- a Voz: o anel rola do Mirante à Praça (1,8 s); na Voz Forte, a onda corre o mapa inteiro ---
    const kv = (t - VOZ.t0) / 1.8;
    if (VOZ.caminho && kv >= 0 && kv <= 1.25) {
      const p = noCaminho(VOZ.caminho, Math.min(1, kv) * VOZ.total), y = alturaEm(p.x, p.z) + alturaPalco(p.x, p.z) + VOZ.raio;
      anelVoz.position.set(p.x, y, p.z); anelVoz.rotation.set(0, p.rumo + Math.PI / 2, -kv * 9); anelVoz.scale.setScalar(VOZ.raio * (kv > 1 ? 1 + (kv - 1) * 4 : 1));
      anelVoz.material.opacity = kv > 1 ? Math.max(0, 0.9 * (1 - (kv - 1) * 4)) : 0.9;
      if (kv >= 1 && EST.pendente) { EST.alvo = 0.12 + EST.pendente.altura * 0.88; EST.ate = t + 9; EST.pendente = null; }
    } else anelVoz.material.opacity = 0;
    const ko = (t - VOZ.onda0) / 1.6;
    if (ko >= 0 && ko <= 1) { ondaVoz.position.set(topoMirante.x, yMi + Mi.h + 0.3, topoMirante.z); ondaVoz.scale.setScalar(3 + ko * 190); ondaVoz.material.opacity = 0.75 * (1 - ko); } else ondaVoz.material.opacity = 0;
    // o Estandarte sobe até a altura da força e, sem ordem nova, desce devagar
    if (t > EST.ate && EST.alvo > 0) EST.alvo = Math.max(0, EST.alvo - dt * 0.03);
    EST.altura += (EST.alvo - EST.altura) * Math.min(1, dt * 2.2);
    estandarte.position.y = yMa + 1.6 + EST.altura * 8.2;
    { const p = bandeira.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x0 = (i % 7) / 6; p.setZ(i, Math.sin(t * 3 + x0 * 4) * 0.12 * x0); } p.needsUpdate = true; }
    // --- o Veredito: o sol que abre sobre a oficina; a racha que esfria ---
    const ks = (t - VOZ.sol0) / 4;
    if (ks >= 0 && ks <= 1 && VOZ.solEm) { sol.position.set(VOZ.solEm.x, alturaEm(VOZ.solEm.x, VOZ.solEm.z), VOZ.solEm.z); sol.material.opacity = 0.42 * Math.sin(Math.PI * ks); } else sol.material.opacity = 0;
    const kr = (t - VOZ.racha0) / 6; rachaMat.opacity = kr >= 0 && kr <= 1 ? 0.85 * (kr < 0.1 ? kr * 10 : 1 - Math.max(0, kr - 0.6) / 0.4) : 0;
    { const kb = (t - BANDEIROLA.t0) / 3; bandeirola.visible = kb >= 0 && kb <= 1; if (bandeirola.visible) { const base = ROLO.estado === 'espera' || ROLO.estado === 'nenhum' ? rolo.position : rolo.position; bandeirola.position.set(base.x - 0.2, base.y + 1.2 + Math.min(1, kb * 3) * BANDEIROLA.alto, base.z); bandeirola.rotation.y = -0.3; } }
    // --- o rolo ---
    if (rolo.visible) {
      if (ROLO.estado === 'espera') { rolo.position.set(topoMirante.x + 1.1, yMi + Mi.h + 0.55 + Math.sin(t * 1.4) * 0.04, topoMirante.z + 0.6); rolo.rotation.y = 0.4; rolo.scale.setScalar(1.5 * Math.min(1, (t - ROLO.t0) * 2)); }
      else if (ROLO.estado === 'volta' && ROLO.caminho) { const k = Math.min(1, (t - ROLO.t0) / ROLO.dur), s0 = k < 0.25 ? k / 0.25 * 0.12 : 0.12 + (k - 0.25) / 0.75 * 0.88, p = noCaminho(ROLO.caminho, s0 * ROLO.total); rolo.position.set(p.x, alturaEm(p.x, p.z) + alturaPalco(p.x, p.z) + 0.7 + Math.abs(Math.sin(t * 8)) * 0.15, p.z); rolo.rotation.y = p.rumo; if (k >= 1) { ROLO.estado = 'some'; ROLO.t0 = t; } }
      else if (ROLO.estado === 'vai' || ROLO.estado === 'volta') { const k = Math.min(1, (t - ROLO.t0) / ROLO.dur); rolo.position.lerpVectors(ROLO.de, ROLO.para, k); rolo.position.y += Math.sin(Math.PI * k) * 3; if (k >= 1) { ROLO.estado = ROLO.estado === 'vai' ? 'pedestal' : 'some'; ROLO.t0 = t; } }
      else if (ROLO.estado === 'some') { const k = (t - ROLO.t0) / 1.2; rolo.scale.setScalar(1.5 * Math.max(0, 1 - k)); if (k >= 1) { rolo.visible = false; ROLO.estado = 'nenhum'; } }
    }
    // --- o Quadro ---
    const n = QUADRO.passos;
    sulcos.count = n;
    if (n) {
      const cols = n > 8 ? 2 : 1, linhas = Math.ceil(n / cols), dy = Math.min(0.26, 1.9 / linhas);
      for (let i = 0; i < n; i++) {
        const c = cols === 2 ? Math.floor(i / linhas) : 0, r = cols === 2 ? i % linhas : i;
        const lx = cols === 2 ? (c ? 0.68 : -0.68) : 0, ly = 2.45 - (r + 0.5) * dy;
        const P = QUADRO.pos[i]; P.x += (lx - P.x) * Math.min(1, dt * 4); P.y += (ly - P.y) * Math.min(1, dt * 4);
        const apareceu = Math.min(1, Math.max(0, (t - (QUADRO.t0 || 0)) * 10 - i));
        oo.position.set(P.x, P.y, 0.17); oo.rotation.set(0, 0, 0); oo.scale.set(cols === 2 ? 0.58 : 1, Math.min(1, dy / 0.26), 1).multiplyScalar(0.3 + 0.7 * apareceu); oo.updateMatrix(); sulcos.setMatrixAt(i, oo.matrix);
        const feito = i + 1 < QUADRO.aceso || QUADRO.fechado, emCurso = i + 1 === QUADRO.aceso && !QUADRO.fechado;
        if (feito) cor.copy(OURO); else if (emCurso) cor.copy(APAGADO).lerp(OURO, 0.45 + 0.4 * Math.sin(t * 5)); else cor.copy(APAGADO);
        sulcos.setColorAt(i, cor);
      }
      sulcos.instanceMatrix.needsUpdate = true; sulcos.instanceColor.needsUpdate = true;
      if (QUADRO.fechado && t - QUADRO.fimEm > 8) QUADRO.passos = 0;
    }
    // --- o Chamado, o sino e o anel ---
    andarChamado(t);
    { let ang = 0; for (const b of SINO.badaladas) { const k = t - b; if (k < 1.2) ang += Math.sin(k * 14) * 0.5 * (1 - k / 1.2); } sino.rotation.x = ang; SINO.badaladas = SINO.badaladas.filter((b) => t - b < 1.3); }
    anelCirculo.material.opacity = Math.max(0, anelCirculo.material.opacity - dt * 0.7);
    // --- os esquadrões ---
    let ne = 0; const ce = new Array(EMBLEMAS.length).fill(0);
    for (const O of Object.values(OF)) O.oficios.clear();
    for (let iE = esquadroes.length - 1; iE >= 0; iE--) {
      const E = esquadroes[iE], k0 = t - E.t0;
      if (E.estado === 'surge' && E.espera === 1 && !E.congelado) { E.alfa = Math.min(1, k0 * 1.6); if (k0 > 0.7) { E.estado = 'marcha'; E.t0 = t; } }
      if (E.congelado && (E.estado === 'marcha' || E.estado === 'volta' || E.estado === 'surge')) { E.t0 += dt; }
      else if (E.estado === 'marcha') { E.s += VEL_E * dt; if (E.s - (E.n - 1) * PASSO_FILA >= E.total) { E.estado = E.dest === 'tribunal' ? 'some' : 'trabalha'; E.t0 = t; if (E.dest === 'oficina') explicar('obra', LINHA.obra()); } }
      if (E.estado === 'volta' && !E.congelado) { E.s += VEL_E * dt; if (E.s - (E.n - 1) * PASSO_FILA >= E.total) { E.estado = 'entrega'; E.t0 = t; if (E.bau) { escreverGiz(E.bau, E.nota); if (E.nota != null) { explicar('equipe_volta', LINHA.equipe_volta()); camera({ x: LUGAR.direcao.x, z: LUGAR.direcao.z + 3, prioridade: 2.9, dur: 4, zoom: 8 }); } } } }
      // (júri da rodada 1 do episódio: o tempo da entrega conta da hora da entrega; com o k0 de antes da troca, a equipe
      // passava de "volta" a "some" no mesmo quadro, o baú nunca pousava aos pés da direção e ficava, com a giz, no fim do
      // caminho, um sobre o outro: as palavras de 1:05 se misturavam)
      if (E.estado === 'entrega' && (arena.episodio ? t - E.t0 : k0) > 2.2) { E.estado = 'some'; E.t0 = t; }
      // (no episódio, júri da rodada 1: quem cai fica estátua por uns segundos, à vista, antes de virar areia)
      // (e a pedra vem devagar, 0,6 s depois da queda: o corte de câmera do Apagão chega a tempo de ver a cor sair)
      if (E.estado === 'pedra') { const ep = !!arena.episodio, desfaz = ep ? 3.6 : 1.1; E.pedra = ep ? Math.min(1, Math.max(0, (k0 - 0.6) / 1.6)) : Math.min(1, k0 / 0.8); if (k0 > desfaz && !E.desfeito) { E.desfeito = true; for (const m of E.membros) desfazer(m.x, alturaEm(m.x, m.z), m.z); } if (k0 > desfaz) E.alfa = Math.max(0, 1 - (k0 - desfaz) * 3); if (k0 > desfaz + 0.4) { esquadroes.splice(iE, 1); continue; } }
      if (E.estado === 'some') { E.alfa -= dt * 1.4; if (E.alfa <= 0) { esquadroes.splice(iE, 1); continue; } }
      if (E.estado === 'trabalha' && E.dest === 'oficina') { const O = OF[E.frente]; if (O) O.oficios.set(E.oficio, (O.oficios.get(E.oficio) || 0) + 1); }
      // onde cada um está: em fila no caminho; trabalhando, em meia-lua na porta da oficina (até oito à vista)
      E.membros.forEach((m, i) => {
        if (E.estado === 'surge') { const a = i * 2.4; m.x = Ci.x + Math.cos(a) * 0.9 * (i ? 1 : 0); m.z = Ci.z + Math.sin(a) * 0.9 * (i ? 1 : 0); m.rumo = 0.6; }
        else if (E.estado === 'marcha' || E.estado === 'volta') { const p = noCaminho(E.caminho, Math.min(E.total, E.s - i * PASSO_FILA)); m.x = p.x; m.z = p.z; m.rumo = p.rumo; }
        else if (E.estado === 'trabalha' && E.dest === 'oficina') { const O = OF[E.frente], k = O.vaga(E, i), [a, b] = O.L(-1.6 + (k % 6) * 0.64, 1.05 - Math.floor(k / 6) * 0.75); m.x = a; m.z = b; m.rumo = O.ry + Math.PI * 0; }
        else if (E.estado === 'trabalha') { const fim = E.caminho.at(-1), a = (i - (E.n - 1) / 2) * 0.55; m.x = fim.x + Math.sin(a) * (1 + (i % 2) * 0.5); m.z = fim.z + Math.cos(a) * (1 + (i % 2) * 0.5); m.rumo = Math.atan2(fim.x - m.x, fim.z - m.z); }
        else if (E.estado === 'entrega') { const fim = E.caminho.at(-1); m.x += (fim.x + (i - (E.n - 1) / 2) * 0.8 - m.x) * Math.min(1, dt * 3); m.z += (fim.z + 0.6 - m.z) * Math.min(1, dt * 3); m.rumo = Math.atan2(LUGAR.direcao.x - m.x, LUGAR.direcao.z - m.z); }
        if (ne >= NE || (E.estado === 'trabalha' && i >= 8)) return;
        const y = chao(m.x, m.z), anda = E.estado === 'marcha' || E.estado === 'volta';
        const bob = anda && E.pedra === 0 ? Math.abs(Math.sin(t * 9 + m.fase * 5)) * 0.12 : Math.sin(t * 2 + m.fase) * 0.03;
        const esc = 1.05 * (E.estado === 'surge' ? 0.3 + 0.7 * E.alfa : 1) * (E.estado === 'some' ? Math.max(0.3, E.alfa) : 1);
        const afunda = E.estado === 'surge' ? (1 - E.alfa) * 1.6 : E.estado === 'some' ? (1 - E.alfa) * 1.2 : E.estado === 'pedra' && E.desfeito ? (1 - E.alfa) * 0.8 : 0;
        oo.position.set(m.x, y + bob - afunda, m.z); oo.rotation.set(0, m.rumo, 0); oo.scale.setScalar(esc); oo.updateMatrix();
        mantoE.setMatrixAt(ne, oo.matrix); luzE.setMatrixAt(ne, oo.matrix);
        cor.set('#2b2f3a').lerp(cor2.set(E.cor), 0.35); if (E.pedra) cor.lerp(cor2.set('#a9a39a'), E.pedra);
        mantoE.setColorAt(ne, cor); luzE.setColorAt(ne, E.pedra ? cor2.set('#6d685f') : cor2.set(E.cor));
        // o emblema no peito
        const ie = Math.max(0, EMBLEMAS.indexOf(E.emblema));
        if (ce[ie] < 48 && E.pedra < 0.5) { oo.position.set(m.x + Math.sin(m.rumo) * 0.46 * esc, y + bob - afunda + 1.08 * esc, m.z + Math.cos(m.rumo) * 0.46 * esc); oo.updateMatrix(); embs[ie].setMatrixAt(ce[ie]++, oo.matrix); }
        // o baú: o primeiro da fila carrega; na entrega, fica aos pés da direção
        if (i === 0 && E.bau) {
          if (anda) { E.bau.obj.position.set(m.x + Math.sin(m.rumo) * 0.75, y + 0.85 + bob, m.z + Math.cos(m.rumo) * 0.75); E.bau.obj.rotation.y = m.rumo; }
          else if (E.estado === 'entrega' && !E.bauPousado) {
            E.bauPousado = true; let k = baus.filter((b) => b.pousado).length; E.bau.pousado = agora();
            // (júri da rodada 1 do episódio: no episódio cada baú pousa numa vaga livre, um baú inteiro atrás do outro: com
            // 0,2 entre as fileiras, o quarto baú caía sobre o primeiro e as duas palavras de giz se misturavam, 1:05)
            if (arena.episodio) { const ocupadas = new Set(baus.filter((b) => b.pousado && b !== E.bau && b.vaga != null).map((b) => b.vaga)); k = 0; while (ocupadas.has(k) && k < 11) k++; E.bau.vaga = k; }
            { const bx = LUGAR.direcao.x + 0.5 + (k % 3) * 1.3, bz = LUGAR.direcao.z + 1.9 + Math.floor(k / 3) * (arena.episodio ? 1.15 : 0.2); E.bau.obj.position.set(bx, chao(bx, bz), bz); } E.bau.obj.rotation.y = 0.15;
          }
        }
        ne++;
      });
    }
    mantoE.count = ne; luzE.count = ne; mantoE.instanceMatrix.needsUpdate = luzE.instanceMatrix.needsUpdate = true; if (mantoE.instanceColor) mantoE.instanceColor.needsUpdate = true; if (luzE.instanceColor) luzE.instanceColor.needsUpdate = true;
    embs.forEach((m, i) => { m.count = ce[i]; m.instanceMatrix.needsUpdate = true; });
    // os baús pousados esfriam e somem depois de um tempo (fica o mais recente de cada frente)
    for (let i = baus.length - 1; i >= 0; i--) { const b = baus[i]; if (b.pousado && t - b.pousado > 30) { b.alfa -= dt; b.obj.scale.setScalar(Math.max(0.01, b.alfa)); if (b.alfa <= 0) { g.remove(b.obj); baus.splice(i, 1); } } b.abre += (b.alvoAbre - b.abre) * Math.min(1, dt * 4); b.tampa.rotation.x = -b.abre * 1.6; if (arena.episodio && b.giz.visible) b.giz.rotation.z = -(b.obj.rotation.y || 0); } // (no episódio, a giz se lê de onde a câmera olha, para o norte, qualquer que seja o rumo do baú)
    // --- a Obra: a oficina acende com o trabalho; a estação do ofício trabalha ---
    for (const fr of FRENTES) {
      const O = OF[fr], ativa = O.oficios.size > 0;
      O.aceso += ((ativa ? 1 : 0) - O.aceso) * Math.min(1, dt * 2);
      O.halo.material.opacity = 0.55 * O.aceso; O.lamp.material.color.set(O.aceso > 0.3 ? '#ffd58a' : '#5a4a32');
      const forja = O.oficios.has('codigo'), tripe = O.oficios.has('fotos'), instr = O.oficios.has('medida');
      O.brasa.material.color.set(forja ? (Math.sin(t * 12) > 0 ? '#ff7a2a' : '#ff5a1a') : '#3a2418');
      O.martelo.rotation.z = forja ? -Math.abs(Math.sin(t * 5)) * 1.1 : 0;
      if (forja && Math.sin(t * 5) > 0.97 && graos.length < NA) { const [a, b] = O.L(-1.35, 2.1); for (let k = 0; k < 4; k++) graos.push({ x: a, y: O.y + 0.9, z: b, vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 2, vz: (Math.random() - 0.5) * 2, t: 0, brasa: true }); }
      O.flash.material.opacity = tripe ? Math.max(0, Math.sin(t * 2.2) - 0.9) * 9 : 0;
      O.agulha.rotation.set(0, O.ry, instr ? Math.sin(t * 1.3) * 1.2 : 0);
    }
    // --- a areia e as fagulhas ---
    { const p = areiaGeo.attributes.position; let k = 0; for (let i = graos.length - 1; i >= 0; i--) { const q = graos[i]; q.t += dt; q.vy -= 4.5 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const chao = alturaEm(q.x, q.z); if (q.y < chao) { q.y = chao; q.vx *= 0.6; q.vz *= 0.6; q.vy = 0; } if (q.t > (q.brasa ? 0.7 : 2.6)) { graos.splice(i, 1); continue; } } for (const q of graos) { if (k >= NA) break; p.setXYZ(k++, q.x, q.y, q.z); } for (let i = k; i < NA; i++) p.setXYZ(i, 0, -999, 0); p.needsUpdate = true; areia.geometry.setDrawRange(0, k); }
    // --- o Tribunal: os juízes sobem, as placas, a pedra sobre a água; a lente do auditor ---
    if (JURI.aviso || JURI.ativo) {
      const ka = t - (JURI.avisoEm ?? t), kj = t - JURI.t0;
      for (const j of juizes) { const A = j.userData.A, alvo = JURI.ativo && kj > 7 ? -3 : 0, y0 = alturaEm(A.x, A.z) + 0.55; j.userData.sobe = Math.min(1, ka / 1.6); const yy = y0 + (alvo < 0 ? -Math.min(3, (kj - 7) * 2) : -3 + 3 * j.userData.sobe); j.position.y = yy; j.userData.pl.position.y = 1.3 + (JURI.ativo && kj > 0.8 ? Math.min(1, (kj - 0.8) * 2) * 1.1 : 0); if (JURI.ativo && kj > 9) { j.visible = false; } }
      if (JURI.ativo) {
        const pr = Math.min(1, Math.max(0, (kj - 1.8) * 1.5));
        pedraJuri.visible = pr > 0; const R = Cv.rioPos, yA = Math.max(AGUA, alturaEm(R[0], R[1]));
        pedraJuri.position.set((R[0] + Cv.pos[0]) / 2 - 1, yA + 0.4 + pr * 2.3, (R[1] + Cv.pos[1]) / 2 + 1.5); pedraJuri.rotation.set(-0.35, 0.35, 0);
        if (!JURI.passou && kj > 3.2) pedraJuri.material.color.lerp(cor.set('#ff7a6a'), Math.min(1, dt * 3));
        if (JURI.bau) { JURI.bau.alvoAbre = kj > 0.5 && kj < 4.2 ? 1 : 0; if (kj > 4.4) { JURI.bau.obj.position.z += dt * 1.4; JURI.bau.obj.scale.setScalar(Math.max(0.01, 1 - (kj - 4.4) / 2)); } if (kj > 6.5) { g.remove(JURI.bau.obj); baus.splice(baus.indexOf(JURI.bau), 1); JURI.bau = null; } }
        if (kj > 11) { JURI.ativo = false; JURI.aviso = false; pedraJuri.visible = false; for (const j of juizes) j.visible = false; }
      } else if (ka > 12) { JURI.aviso = false; for (const j of juizes) j.visible = false; }
    }
    lente.visible = auditor.visible = AUD.ativo;
    if (AUD.ativo) { const A = ASSENTOS[1], y = alturaEm(A.x, A.z) + 0.55; auditor.position.set(A.x, y, A.z); auditor.rotation.y = Math.atan2(Cv.pos[0] - A.x, Cv.pos[1] + 4 - A.z); lente.position.set(A.x + Math.sin(t * 0.9) * 1.2, y + 1.6, A.z + 1.1); lente.rotation.set(-0.6, Math.sin(t * 0.9) * 0.4, 0); }
    // --- as pessoas do time: o gesto do papel (o sino; erguer os olhos do livro quando o dono passa) ---
    const L = pecas.herois?.herois.get(idLider());
    for (const N of npcs) {
      const c = N.corpo; c.update(dt);
      if (N.papel === 'estrategista') {
        const perto = N.olhar || (L && L.y != null && Math.hypot(L.x - N.P.lugar.x, L.z - N.P.lugar.z) < 7.5);
        N.olha += ((perto ? 1 : 0) - N.olha) * Math.min(1, dt * 3);
        // lê na mesa (a cabeça baixa) e ergue os olhos quando o dono passa (a cabeça sobe um pouco além do repouso)
        const cab = c.bones?.head; if (cab) cab.rotation.x += 0.22 * (1 - N.olha) - 0.42 * N.olha;
        if (perto) mostrarNpc(N);
      }
      // a placa: o nome sempre; "do time" e o gesto na apresentação dela
      const y = c.root.position.y + 3.6;
      v.set(c.root.position.x, y, c.root.position.z).project(cam);
      const vis = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 && cam.position.distanceTo(c.root.position) < 150;
      N.el.style.display = vis ? '' : 'none';
      if (vis) { const cheia = lab || (N.cheiaAte != null && t < N.cheiaAte); const txt = placaNpc(N, cheia); if (N.el.dataset.t !== txt) { N.el.dataset.t = txt; N.el.innerHTML = `<span class="nome">${txt.replace(/</g, '&lt;')}</span>`; } N.el.style.setProperty('--cor', N.P.cor); N.el.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px, ${((1 - v.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%, -100%)`; }
    }
    // --- o Balcão: a moeda vai de quem compra a quem vende; o pictograma passa de contorno a cheio ---
    { const kb = (t - BALCAO.t0) / 4; if (kb >= 0 && kb <= 1) { const k = Math.min(1, kb * 1.6); moeda.position.set(Ba.x + 0.4 - k * 1.0, yBa + 1.3 + Math.sin(Math.PI * k) * 0.9, Ba.z + 0.6 - k * 1.3); moeda.rotation.z = t * 6; if (k >= 1 && pictoMat.map !== pictoCheio && pictoCheio) { pictoMat.map = pictoCheio; pictoMat.needsUpdate = true; } } else if (!lab) { moeda.position.set(Ba.x + 0.4, yBa + 1.3, Ba.z + 0.6); } }
    // --- as placas, a linha, a marca e o rosto ---
    for (let i = placas.length - 1; i >= 0; i--) { const P = placas[i]; if (t > P.ate) { P.el.remove(); placas.splice(i, 1); continue; } v.set(P.x, alturaEm(P.x, P.z) + P.y, P.z).project(cam); P.el.style.display = v.z < 1 ? '' : 'none'; P.el.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px, ${((1 - v.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%, -100%)`; }
    if (linhaAte >= 0 && t > linhaAte) { linhaEl.classList.remove('vivo'); linhaAte = -1; }
    if (linhaAte < 0 && LINHAS.length) { const L1 = LINHAS.shift(); linhaEl.textContent = L1.txt; linhaEl.classList.add('vivo'); linhaAte = t + L1.seg; }
    if (marcaAte >= 0 && t > marcaAte) { marcaEl.classList.remove('vivo'); marcaAte = -1; }
    if (rostoAte >= 0 && t > rostoAte) { rostoEl.classList.remove('vivo'); rostoAte = -1; }
  }
  desliga.push(arena.aoQuadro(atualizar));

  return {
    episodio, LUGAR, OF, encenar, encenarBalcao, alturaPalco, caminhoDoLider, lugarDaDirecao, auditoria, npcs, npc, util,
    /** O escudo da empresa no Portão (a malha, quando a marca da pasta local existe): o episódio o mostra no fato de 5:06. */
    escudo: () => escudoMalha, escreverGiz, baus, texNumero,
    /** Laboratório: o que cada cena precisa para ser vista sozinha. */
    lab: { explicar, LINHA, explicadas, esquadroes, novoEsquadrao, DIR, QUADRO, JURI, AUD, baus, ROLO, CHAMADO, mostrarNpc, novoBau, escreverGiz, placa, LINHAS },
    descartar() { for (const d of desliga) d(); cena.remove(g); for (const el of [camada, camadaNpc, linhaEl, marcaEl, rostoEl, veu]) el.remove(); arena.acoesNaTela = false; },
  };
}

let texHaloCache = null;
export function haloTex() {
  if (texHaloCache) return texHaloCache;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  texHaloCache = new THREE.CanvasTexture(c); texHaloCache.colorSpace = THREE.SRGBColorSpace; return texHaloCache;
}
void fracaoDe; void FONTE; void misturar;
