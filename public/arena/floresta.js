// A selva: árvores que são paredes (definem rotas, trilhas e clareiras), arbustos na orla, samambaias no
// sub-bosque, pedras, plantas d'água e a mata da moldura. Tudo em instâncias, com vento nas copas.
//
// As árvores nascem numa grade com sorteio e ficam só onde o chão é mata: longe da terra das rotas, das
// trilhas, da areia do rio, das construções e das clareiras. A espécie sai de manchas de ruído (bosques: um
// trecho de pinheiros, outro de copas redondas, álamos perto da água), não de sorteio árvore a árvore, que é
// como uma mata de verdade se lê de cima. Na rodada 1, 97% das árvores do nosso lado eram o mesmo cone.
// Nosso lado: copas redondas (duas variedades), pinheiros, álamos e a copa grande dos modelos. Lado deles:
// árvores tortas, copas murchas em guarda-chuva, árvores mortas, troncos caídos e tocos; o pinheiro de brasa
// é o destaque raro. (Na rodada 2 metade das árvores deles era o cone do nosso lado recolorido.)
// Cada espécie tem a versão de perto (em blocos do mapa) e a silhueta de longe (lod.js).
import * as THREE from 'three';
import { R, BORDA, LARG_ROTA, TORRES, QUARTEIS, NUCLEO, FONTE, COVAS, ACAMPAMENTOS, RUINAS, PONTES, ROTAS, TRILHAS, RIO, larguraRio, ladoDe } from './planta.js';
import { amostrar } from './terreno.js';
import { semente, fbm, ruido } from './ruido.js';
import { pecas, instanciar, materialDeles, materialBrasa, materialSeca, comVento, medir, coresDoModelo } from './modelos.js';
import * as E from './especies.js';
import { definirOrla } from './lod.js';

const BLOCO = 44; // lado do bloco do mapa (a câmera próxima só desenha os blocos que vê; no modo pesado, um bloco só)
// espécies dos pacotes prontos
const MODELOS = {
  pinheiro: { arq: 'medieval/tree_single_A.gltf', alt: [5.4, 8.0], larg: 1.3, tinta: ['#b8c6a4', '#a9b996', '#c4ccaa', '#9fb092'] },
  grande: { arq: 'medieval/tree_single_B.gltf', alt: [6.4, 8.6], larg: 1.15, tinta: ['#c6cfae', '#b8c4a0', '#d0d4b0'] },
  seca: { arq: 'assombrado/tree_dead_large.gltf', alt: [5.0, 7.0], larg: 1, deles: true, tinta: ['#ffffff', '#d8d0dc'] },
  secaM: { arq: 'assombrado/tree_dead_medium.gltf', alt: [4.2, 6.0], larg: 1, deles: true, tinta: ['#ffffff', '#d8d0dc'] },
  secaP: { arq: 'assombrado/tree_dead_small.gltf', alt: [3.2, 4.6], larg: 1, deles: true, tinta: ['#ffffff', '#e6d6d0'] },
  pinho: { arq: 'assombrado/tree_pine_orange_large.gltf', alt: [6.5, 9.0], larg: 1.1, deles: true, mat: 'brasa', tinta: ['#ffffff', '#e0d4dc'] },
  pinhoM: { arq: 'assombrado/tree_pine_orange_medium.gltf', alt: [5.0, 7.0], larg: 1.1, deles: true, mat: 'brasa', tinta: ['#ffffff', '#e0d4dc'] },
};
// espécies feitas por código (especies.js); cores já sem a saturação alta da rodada 1
const PROPRIAS = {
  carvalho: { geo: () => E.copaRedonda({ copa: '#5b8541', sem: 3 }), longe: () => E.longeRedonda('#557d3e'), alt: [5.0, 7.2], larg: 1.12 },
  carvalhoE: { geo: () => E.copaRedonda({ copa: '#4a7239', casca: '#5a3e2c', bolas: 4, sem: 8 }), longe: () => E.longeRedonda('#466c37'), alt: [5.6, 7.8], larg: 1.18 },
  alamo: { geo: () => E.alamo({ copa: '#7a9450', sem: 5 }), longe: () => E.longeRedonda('#748e4c', '#7a6a56', 0.6, 0.26), alt: [6.0, 8.4], larg: 0.95 },
  // lado deles: espécies próprias de terra gasta (especies.js), cada uma com a sua silhueta de longe
  // (rodada 7: casca de madeira morta, cinza clara; o tronco escuro fechava em preto entre as copas)
  // (rodada 8: copa em galhada com tufos ralos, de duas cores alternadas por galho; casca de madeira morta
  // clara, porque de cima é o risco claro dos galhos entre os tufos escuros que diz "árvore", não "laje")
  torta: { geo: () => E.torta({ copa: '#6c6156', copa2: '#625662', casca: '#83777a', sem: 31 }), longe: () => E.longeTorta('#635850', '#7a6e6c'), alt: [4.2, 6.0], larg: 1.0, deles: true },
  tortaB: { geo: () => E.torta({ copa: '#5e5462', copa2: '#5a5058', casca: '#807678', sem: 34 }), longe: () => E.longeTorta('#5a5058', '#706668'), alt: [3.6, 5.2], larg: 1.05, deles: true },
  guarda: { geo: () => E.guardaChuva({ copa: '#5c5258', copa2: '#54485a', casca: '#807476', sem: 37 }), longe: () => E.longeGuardaChuva('#544a56', '#766a68'), alt: [4.0, 5.4], larg: 1.0, deles: true },
  guardaB: { geo: () => E.guardaChuva({ copa: '#635d50', copa2: '#5c5450', casca: '#8a7e72', sem: 39 }), longe: () => E.longeGuardaChuva('#5c5450', '#786c62'), alt: [3.4, 4.6], larg: 0.95, deles: true },
  // Rodada 4: árvores meio-vivas nas duas margens do rio (copa verde-oliva gasta, galho à vista): a mata passa
  // de um lado para o outro aos poucos, como o chão, em vez de trocar de uma vez na margem
  meia: { geo: () => E.torta({ copa: '#6d7a48', casca: '#4a3a30', sem: 51 }), longe: () => E.longeTorta('#67734a', '#4a3a30'), alt: [4.4, 6.2], larg: 1.1 },
  meiaB: { geo: () => E.guardaChuva({ copa: '#727d50', casca: '#45382e', sem: 53 }), longe: () => E.longeGuardaChuva('#6c7650', '#45382e'), alt: [3.8, 5.0], larg: 1.05 },
  meiaC: { geo: () => E.copaRedonda({ copa: '#6b7c4a', casca: '#5a4636', bolas: 3, sem: 55 }), longe: () => E.longeRedonda('#667648'), alt: [4.6, 6.4], larg: 1.0 },
};
const TINTA_NOS = ['#ffffff', '#f2f5e8', '#e6ecd6', '#fff4e0', '#e2eadc', '#f6f0d8'];
const TINTA_ELES = ['#ffffff', '#ece6ee', '#ddd4e0', '#f2e6e0'];

export async function criarFloresta({ campos, altura, pesado }) {
  const g = new THREE.Group(); g.name = 'floresta';
  definirOrla(campos, { BORDA, LARG_ROTA }); // rodada 6: a contraluz acende só nas copas da orla (lod.js)
  const r = semente(7);
  const ocupado = []; // círculos onde nada nasce (construções, covas, clareiras)
  for (const t of TORRES) ocupado.push([t.pos[0], t.pos[1], t.tier === 4 ? 6 : 5]);
  for (const q of QUARTEIS) { ocupado.push([q.pos[0], q.pos[1], 8]); ocupado.push([q.pos2[0], q.pos2[1], 8]); }
  for (const l of ['nos', 'eles']) { ocupado.push([...NUCLEO[l], 16]); ocupado.push([...FONTE[l], 12]); }
  for (const c of COVAS) ocupado.push([c.pos[0], c.pos[1], c.raio + 4]);
  // (rodada 5: do lado deles a mata encosta na clareira; do nosso, fica a folga das tendas e da cerca)
  for (const a of ACAMPAMENTOS) ocupado.push([a.pos[0], a.pos[1], a.lado === 'eles' ? a.raio + 0.5 : a.raio + 1.5]);
  for (const ru of RUINAS) ocupado.push([ru.pos[0], ru.pos[1], 4.5]);
  for (const p of PONTES) ocupado.push([p.pos[0], p.pos[1], 12]);
  const livre = (x, z, folga = 0) => !ocupado.some(([ox, oz, rr]) => (x - ox) ** 2 + (z - oz) ** 2 < (rr + folga) ** 2);

  const lista = Object.fromEntries([...Object.keys(MODELOS), ...Object.keys(PROPRIAS)].map((k) => [k, []]));
  const passo = pesado ? 2.3 : 2.6;
  const arvores = []; // para o minimapa
  const caidos = [], tocos = []; // chão da mata deles
  for (let z = -BORDA + 3; z < BORDA - 3; z += passo) for (let x = -BORDA + 3; x < BORDA - 3; x += passo) {
    const px = x + (r() - 0.5) * passo * 0.9, pz = z + (r() - 0.5) * passo * 0.9;
    const fora = Math.max(Math.abs(px), Math.abs(pz)) > R + 4;
    const dRota = amostrar(campos.dRota, px, pz), bRio = amostrar(campos.bordaRio, px, pz), dTr = amostrar(campos.dTrilha, px, pz), pl = amostrar(campos.mascPlato, px, pz);
    const bordaRasgada = (ruido(px * 0.35, pz * 0.35) - 0.5) * 2.2;
    const ld = ladoDe(px, pz);
    if (dRota < LARG_ROTA / 2 + 3.6 + bordaRasgada) continue;
    if (bRio < 2.6 + bordaRasgada * 0.5) continue;
    // a árvore começa no alto do barranco da trilha (não na encosta): a faixa de rocha do degrau fica à vista.
    // Do lado deles a trilha é mais estreita (terreno.js) e a mata chega mais perto: as árvores fazem a parede
    // (rodada 8: do lado deles a mata recua um pouco da trilha, 2,25 → 3,1: a copa rala pende sobre a beira, mas o
    // chão claro da trilha se acha de relance entre os tufos)
    if (dTr < (ld > 4 ? 3.1 : 3.0) + bordaRasgada * 0.4) continue;
    // miolo de um bloco de selva (longe de rota, trilha e rio): ali a mata deles fecha como a nossa
    const miolo = !fora && dRota > LARG_ROTA / 2 + 8 && dTr > 4.2 && bRio > 10;
    const pav = amostrar(campos.pavimento, px, pz);
    if (pav > 0.08 || (pl > 0.2 && pl < 0.97)) continue; // nada na calçada nem na encosta do barranco
    if (pl >= 0.97 && r() < 0.6) continue;          // jardim da base: árvores esparsas
    if (!livre(px, pz)) continue;
    // nada de árvore na face dos degraus da selva: a faixa de rocha entre dois patamares fica à vista
    // (rodada 5: menos no barranco curto das clareiras deles, onde a mata desce até a beira dos túmulos)
    if (!fora && amostrar(campos.inclinacao, px, pz) > 0.8 && !(ld > 0 && ACAMPAMENTOS.some((a) => a.lado === 'eles' && Math.hypot(px - a.pos[0], pz - a.pos[1]) < a.raio + 3))) continue;
    const h = altura(px, pz);
    if (fora && (h > 16 || r() < 0.4)) continue; // moldura: mata subindo a encosta, rala no alto
    if (!fora && fbm(px / 11 + 50, pz / 11) > (ld > 0 && miolo ? 0.86 : 0.76) && dRota > 12) continue; // clareirinhas naturais
    const lado = ladoDe(px, pz) + (fbm(px / 10, pz / 10) - 0.5) * 14;
    // manchas de bosque: m1 escolhe entre pinheiral e mata de copas; m2 entre as duas copas redondas
    const m1 = fbm(px / 19 + 11, pz / 19 - 4), m2 = fbm(px / 9 - 30, pz / 9 + 8), t = r();
    let esp, lw = 1;
    // faixa das margens: perto da água, dos dois lados, entram as árvores meio-vivas (mais perto, mais delas)
    const margemViva = !fora && bRio < 14 && Math.abs(ld) < 24 ? (1 - bRio / 14) * (1 - Math.abs(ld) / 24) : 0;
    if (margemViva > 0 && r() < 0.15 + 0.75 * margemViva) esp = lado < 0 ? (t < 0.4 ? 'meiaC' : t < 0.75 ? 'meia' : 'meiaB') : (t < 0.55 ? 'meia' : t < 0.85 ? 'meiaB' : 'meiaC');
    else if (lado < 0) {
      const pinhal = m1 > 0.56 || (fora && h > 7);
      if (pinhal) esp = t < 0.82 ? 'pinheiro' : t < 0.92 ? 'carvalhoE' : 'alamo';
      else if (bRio < 9 && t < 0.45) esp = 'alamo';                     // álamos na beira da água
      else esp = t < 0.07 ? 'grande' : t < 0.15 ? 'alamo' : t < 0.2 ? 'pinheiro' : m2 > 0.5 ? 'carvalhoE' : 'carvalho';
    } else {
      // a mata deles é mais rala: no buraco fica um tronco caído ou um toco (terra gasta, não mata viva)
      // Rodada 4: no miolo dos blocos a mata deles é parede (copa torta e guarda-chuva, larga, quase sem buraco);
      // a terra gasta, as árvores mortas e os troncos caídos ficam na orla, junto das rotas e das trilhas
      if (r() < (miolo ? 0.03 : 0.12)) { if (!fora) (r() < 0.45 ? caidos : tocos).push({ x: px, z: pz, y: h, ry: r() * 6.3 }); continue; }
      const morto = m1 > (miolo ? 0.7 : 0.6);
      const torcida = m2 > 0.5 ? 'torta' : 'tortaB', chuva = m2 > 0.45 ? 'guarda' : 'guardaB';
      if (morto) esp = t < 0.28 ? 'seca' : t < 0.5 ? 'secaM' : t < 0.65 ? 'secaP' : t < 0.86 ? torcida : t < 0.97 ? chuva : 'pinhoM';
      else if (miolo) { esp = t < 0.5 ? torcida : t < 0.82 ? chuva : t < 0.9 ? 'secaM' : t < 0.96 ? 'pinhoM' : 'seca'; lw = 1.08 + r() * 0.14; } // (rodada 8: 1,3 → 1,1: menos copa empilhada)
      else esp = t < 0.41 ? torcida : t < 0.61 ? chuva : t < 0.75 ? 'secaM' : t < 0.85 ? 'secaP' : t < 0.94 ? 'seca' : t < 0.985 ? 'pinhoM' : 'pinho';
    }
    // a primeira fileira de cada rota é mais baixa (não tapa as tropas quando a câmera inclina)
    const beira = dRota < LARG_ROTA / 2 + 6.5 ? 0.8 : 1;
    const def = MODELOS[esp] || PROPRIAS[esp], [a0, a1] = def.alt;
    const tintas = def.tinta || (def.deles ? TINTA_ELES : TINTA_NOS);
    lista[esp].push({ x: px, z: pz, h: (a0 + (a1 - a0) * r()) * beira, lw, ry: r() * Math.PI * 2, y: h, fora, cor: fora ? (lado < 0 ? '#9aa690' : '#8a8090') : tintas[Math.floor(r() * tintas.length)] });
    arvores.push([px, pz, lado < 0 ? 0 : 1]);
  }

  const matLonge = E.materialLonge(), matPerto = E.materialEspecie();
  for (const [k, itens] of Object.entries(lista)) {
    if (!itens.length) continue;
    const def = MODELOS[k] || PROPRIAS[k];
    const sx = def.larg;
    if (MODELOS[k]) {
      const ps = await pecas(def.arq);
      const caixa = medir(ps), H = caixa.max.y - caixa.min.y;
      const recolor = (m) => (def.mat === 'brasa' ? materialBrasa(m) : def.mat === 'seca' ? materialSeca(m) : m);
      const inst = itens.map((it) => { const s = it.h / H; return { x: it.x, y: it.y - 0.2 * s, z: it.z, ry: it.ry, s, sx: s * sx * it.lw, sz: s * sx * it.lw, sy: s * (0.9 + ((it.x * 7.3 + it.z * 3.1) % 1 + 1) % 1 * 0.2), cor: it.cor }; });
      // silhueta de longe com a cor média do próprio modelo (sem salto de cor ao afastar)
      const cm = coresDoModelo(ps, recolor);
      const seca = k.startsWith('seca'), cone = k.startsWith('pinh');
      const geoL = seca ? E.longeSeca(cm.baixo) : cone ? E.longeCone(cm.alto) : E.longeRedonda(cm.alto, cm.baixo);
      // a silhueta de longe tem altura 1; a instância escala pela altura do modelo
      const instL = inst.map((it) => ({ ...it, y: it.y + 0.2 * it.s, s: undefined, sx: it.sx * H, sy: it.sy * H, sz: it.sz * H }));
      g.add(instanciar(ps, inst, { nome: k, blocos: pesado ? 0 : BLOCO, material: (m) => comVento(recolor(m), H, def.deles ? 0.5 : 1), longe: [{ geo: geoL, mat: matLonge }], itensLonge: instL, sombraLonge: true }));
    } else {
      const geo = def.geo(), geoL = def.longe();
      const inst = itens.map((it) => ({ x: it.x, y: it.y - 0.15, z: it.z, ry: it.ry, s: it.h, sx: it.h * sx * it.lw * (0.92 + r() * 0.16), sz: it.h * sx * it.lw * (0.92 + r() * 0.16), sy: it.h, cor: it.cor }));
      const grp = instanciar([{ geo, mat: matPerto }], inst, { nome: k, blocos: pesado ? 0 : BLOCO, material: (m) => comVento(m, 1, def.deles ? 0.5 : 1), longe: [{ geo: geoL, mat: matLonge }], sombraLonge: true });
      g.add(grp);
    }
  }
  // troncos caídos e tocos no chão da mata deles (e alguns na beira das trilhas): sempre visíveis, são baratos
  {
    const mat = E.materialEspecie();
    const ic = caidos.map((c) => ({ x: c.x, y: c.y - 0.05, z: c.z, ry: c.ry, s: 3.6 + r() * 2.4, cor: TINTA_ELES[Math.floor(r() * 4)] }));
    g.add(instanciar([{ geo: E.troncoCaido({}), mat }], ic, { nome: 'troncos-caidos', blocos: pesado ? 0 : BLOCO * 2 }));
    const it = tocos.map((c) => { const s = 0.9 + r() * 0.6; return { x: c.x, y: c.y - 0.1, z: c.z, ry: c.ry, s, sy: s * (0.8 + r() * 0.6), cor: TINTA_ELES[Math.floor(r() * 4)] }; });
    g.add(instanciar([{ geo: E.toco({}), mat }], it, { nome: 'tocos', blocos: pesado ? 0 : BLOCO * 2 }));
  }
  // ---------- orla e sub-bosque: arbustos e samambaias na beira das rotas, trilhas, clareiras e margens ----------
  // É o que tira a mata de "tapete de copas cortado a faca": entre a terra batida e o tronco há sempre uma
  // faixa de folhagem baixa. Do lado deles, espinheiros e samambaia seca.
  {
    const arb = { nos: [], eles: [], flor: [] }, sam = { nos: [], eles: [] };
    const podeOrla = (x, z) => {
      if (Math.max(Math.abs(x), Math.abs(z)) > R + 3) return false;
      const pv = amostrar(campos.pavimento, x, z), pl = amostrar(campos.mascPlato, x, z);
      if (pv > 0.12 || (pl > 0.15 && pl < 0.97)) return false;
      if (amostrar(campos.bordaRio, x, z) < 1.4) return false;
      return livre(x, z, -1.2);
    };
    const por = (x, z, dist, chanceArb, chanceSam, escala = 1, minTr = 1.5) => {
      const nosso = ladoDe(x, z) + (fbm(x / 10, z / 10) - 0.5) * 10 < 0;
      if (r() < chanceArb && amostrar(campos.dRota, x, z) > LARG_ROTA / 2 + 1.4 && amostrar(campos.dTrilha, x, z) > minTr) {
        const s = (1.5 + r() * 0.9) * escala;
        const flor = nosso && r() < 0.14;
        (flor ? arb.flor : nosso ? arb.nos : arb.eles).push({ x, z, y: altura(x, z) - 0.12, ry: r() * 6.3, s, sy: s * (0.8 + r() * 0.4), cor: (nosso ? TINTA_NOS : TINTA_ELES)[Math.floor(r() * 4)] });
      }
      const n = r() < chanceSam ? 1 + Math.floor(r() * 2) : 0;
      for (let k = 0; k < n; k++) {
        const a = r() * 6.3, d = r() * 1.2, sx = x + Math.cos(a) * d - dist.dx * 1.1, sz = z + Math.sin(a) * d - dist.dz * 1.1;
        if (amostrar(campos.dRota, sx, sz) < LARG_ROTA / 2 + 0.4 || amostrar(campos.dTrilha, sx, sz) < 1.0) continue;
        const s = 1.0 + r() * 0.8;
        (nosso ? sam.nos : sam.eles).push({ x: sx, z: sz, y: altura(sx, sz) - 0.04, ry: r() * 6.3, s, cor: (nosso ? TINTA_NOS : TINTA_ELES)[Math.floor(r() * 4)] });
      }
    };
    // ao longo de uma polilinha, dos dois lados, a uma distância da linha central
    const orla = (pts, passoL, d0, d1, chanceArb, chanceSam, escala) => {
      for (let i = 1; i < pts.length - 1; i += passoL) {
        const a = pts[i - 1], b = pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
        for (const lado of [-1, 1]) {
          const d = d0 + r() * (d1 - d0), nx = -dz / l * lado, nz = dx / l * lado;
          const x = pts[i][0] + nx * d + (r() - 0.5) * 1.2, z = pts[i][1] + nz * d + (r() - 0.5) * 1.2;
          if (podeOrla(x, z)) por(x, z, { dx: nx, dz: nz }, chanceArb, chanceSam, escala);
        }
      }
    };
    for (const rota of ROTAS) orla(rota.pts, pesado ? 2 : 3, LARG_ROTA / 2 + 2.0, LARG_ROTA / 2 + 3.4, 0.72, 0.85, 1);
    for (const tr of TRILHAS) orla(tr.pts, 2, 2.0, 3.0, 0.5, 0.75, 0.85);
    // margem do rio: arbustos e samambaias logo acima da areia
    for (let i = 0; i < RIO.pts.length; i += 2) {
      const [cx, cz] = RIO.pts[i];
      if (Math.max(Math.abs(cx), Math.abs(cz)) > R) continue;
      for (const lado of [-1, 1]) {
        const d = larguraRio((cx + cz) * Math.SQRT1_2) / 2 + 2.6 + r() * 2.2, x = cx + lado * d * Math.SQRT1_2 + (r() - 0.5), z = cz - lado * d * Math.SQRT1_2 + (r() - 0.5);
        if (podeOrla(x, z) && amostrar(campos.dRota, x, z) > LARG_ROTA / 2 + 2) por(x, z, { dx: -lado * Math.SQRT1_2, dz: lado * Math.SQRT1_2 }, 0.35, 0.6, 0.9);
      }
    }
    // borda das clareiras dos acampamentos
    // (rodada 5: do lado deles a orla da clareira é um anel cheio de espinheiro e samambaia seca, que cobre o
    // barranco curto: a coroa de terra aberta em volta dos túmulos some)
    for (const a of ACAMPAMENTOS) {
      const eles = a.lado === 'eles', n = eles ? 26 : 10;
      for (let k = 0; k < n; k++) {
        const ang = (eles ? (k / n) * 6.283 + r() * 0.3 : r() * 6.3), d = eles ? a.raio - 0.6 + r() * 2.0 : a.raio + 1.8 + r() * 1.6, x = a.pos[0] + Math.cos(ang) * d, z = a.pos[1] + Math.sin(ang) * d;
        if (podeOrla(x, z) && amostrar(campos.dTrilha, x, z) > (eles ? 0.6 : 1.6)) por(x, z, { dx: Math.cos(ang), dz: Math.sin(ang) }, eles ? 0.85 : 0.6, eles ? 0.9 : 0.7, eles ? 1.05 : 0.9, eles ? 0.6 : 1.5);
      }
    }
    const mat = E.materialEspecie();
    const matSam = mat.clone(); matSam.side = THREE.DoubleSide;
    const geoArb = E.arbusto({ cor: '#567f3b' }), geoFlor = E.arbusto({ cor: '#5d8640', flor: '#ead27a', sem: 17 }), geoEsp = E.espinheiro({});
    const ventoArb = (m) => comVento(m, 1, 0.6);
    g.add(instanciar([{ geo: geoArb, mat }], arb.nos, { nome: 'arbustos', blocos: pesado ? 0 : BLOCO, material: ventoArb, longe: [{ geo: E.longeArbusto('#527a39'), mat }], sombraLonge: true }));
    g.add(instanciar([{ geo: geoFlor, mat }], arb.flor, { nome: 'arbustos', blocos: pesado ? 0 : BLOCO, material: ventoArb, longe: [{ geo: E.longeArbusto('#5a8240'), mat }], sombraLonge: true }));
    g.add(instanciar([{ geo: geoEsp, mat }], arb.eles, { nome: 'espinheiros', blocos: pesado ? 0 : BLOCO, material: ventoArb, longe: [{ geo: E.longeArbusto('#4a3c50'), mat }], sombraLonge: true }));
    g.add(instanciar([{ geo: E.samambaia({ cor: '#4c7a34' }), mat: matSam }], sam.nos, { nome: 'samambaias', blocos: pesado ? 0 : BLOCO, sombra: false, pequeno: true, material: (m) => comVento(m, 0.6, 1.5) }));
    g.add(instanciar([{ geo: E.samambaia({ cor: '#6a5c50', sem: 21 }), mat: matSam }], sam.eles, { nome: 'samambaias', blocos: pesado ? 0 : BLOCO, sombra: false, pequeno: true, material: (m) => comVento(m, 0.6, 1.5) }));
  }

  // pedras: na beira da mata, no rio e na encosta dos barrancos
  const pedras = [];
  for (let i = 0; i < (pesado ? 900 : 520); i++) {
    const x = (r() * 2 - 1) * (R + 6), z = (r() * 2 - 1) * (R + 6);
    const dRota = amostrar(campos.dRota, x, z), bRio = amostrar(campos.bordaRio, x, z);
    if (dRota < LARG_ROTA / 2 + 0.6 || !livre(x, z)) continue;
    const noRio = bRio < 1.5 && bRio > -4;
    if (!noRio && r() < 0.35) continue;
    const s = noRio ? 3 + r() * 5 : 2.5 + r() * 6;
    pedras.push({ x, z, y: altura(x, z) - 0.1, s, sy: s * (0.6 + r() * 0.8), ry: r() * 6.3, lado: ladoDe(x, z) });
  }
  const tiposPedra = ['A', 'B', 'C', 'D', 'E'];
  for (let k = 0; k < tiposPedra.length; k++) {
    const ps = await pecas(`medieval/rock_single_${tiposPedra[k]}.gltf`);
    const nos = pedras.filter((p, i) => i % 5 === k && p.lado < 0), eles = pedras.filter((p, i) => i % 5 === k && p.lado >= 0);
    g.add(instanciar(ps, nos, { nome: 'pedras' }));
    g.add(instanciar(ps, eles, { nome: 'pedras-eles', material: materialDeles }));
  }

  // plantas e vitórias-régias nos remansos do nosso lado; caules secos do lado deles
  const plantas = [], lirios = [];
  for (let i = 0; i < 900 && plantas.length + lirios.length < (pesado ? 260 : 150); i++) {
    const x = (r() * 2 - 1) * R, z = (r() * 2 - 1) * R, b = amostrar(campos.bordaRio, x, z);
    if (b > 0.8 || b < -3.5 || ladoDe(x, z) > 4) continue;
    if (amostrar(campos.dRota, x, z) < LARG_ROTA) continue;
    (b < -0.8 ? lirios : plantas).push({ x, z, y: b < -0.8 ? -0.88 : altura(x, z) - 0.05, s: 4 + r() * 4, ry: r() * 6.3 });
  }
  g.add(instanciar(await pecas('medieval/waterplant_A.gltf'), plantas.filter((_, i) => i % 2), { sombra: false, nome: 'plantas', pequeno: true }));
  g.add(instanciar(await pecas('medieval/waterplant_B.gltf'), plantas.filter((_, i) => !(i % 2)), { sombra: false, nome: 'plantas', pequeno: true }));
  g.add(instanciar(await pecas('medieval/waterlily_A.gltf'), lirios.filter((_, i) => i % 2), { sombra: false, nome: 'lirios', pequeno: true }));
  g.add(instanciar(await pecas('medieval/waterlily_B.gltf'), lirios.filter((_, i) => !(i % 2)), { sombra: false, nome: 'lirios', pequeno: true }));

  // tufos de capim: o chão de perto não é chapado. Três folhas cruzadas, cor da base à ponta, com vento.
  {
    const folhas = [], cores = [];
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI, c = Math.cos(a) * 0.16, sn = Math.sin(a) * 0.16, inc = (k - 1) * 0.12;
      folhas.push(-c, 0, -sn, c, 0, sn, inc, 0.75, inc * 0.5);
      cores.push(0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 1, 1, 1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(folhas, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
    geo.computeVertexNormals();
    const tufos = [];
    const N = pesado ? 16000 : 8000;
    for (let i = 0; i < N * 3 && tufos.length < N; i++) {
      const x = (r() * 2 - 1) * (R + 2), z = (r() * 2 - 1) * (R + 2);
      const dR = amostrar(campos.dRota, x, z), b = amostrar(campos.bordaRio, x, z), pv = amostrar(campos.pavimento, x, z);
      if (dR < LARG_ROTA / 2 - 0.4 || b < 0.4 || pv > 0.35 || amostrar(campos.dTrilha, x, z) < 0.9) continue;
      if (COVAS.some((c) => Math.hypot(x - c.pos[0], z - c.pos[1]) < c.raio + 1) || ACAMPAMENTOS.some((a) => Math.hypot(x - a.pos[0], z - a.pos[1]) < 2)) continue;
      const lado = ladoDe(x, z) + (fbm(x / 10, z / 10) - 0.5) * 14;
      const s = 1.1 + r() * 1.3;
      tufos.push({ x, z, y: altura(x, z) - 0.05, ry: r() * 6.3, s, sy: s * (0.8 + r() * 0.6), cor: lado < 0 ? (r() < 0.5 ? '#6f9a3c' : '#86a848') : (r() < 0.5 ? '#6e6658' : '#7a6e6a') });
    }
    const mat = comVento(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.75, 2.5);
    g.add(instanciar([{ geo, mat }], tufos, { sombra: false, nome: 'capim', blocos: pesado ? 0 : BLOCO, pequeno: true }));
  }
  return { grupo: g, arvores };
}
