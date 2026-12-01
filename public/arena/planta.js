// A planta da Arena: onde fica cada coisa. Só números e geometria plana (x, z), sem Three.js, para que o
// terreno, a floresta, as construções, o minimapa e o simulador leiam a mesma verdade.
//
// O mapa é um quadrado de 2R de lado. A câmera olha para o norte (-z), então "embaixo à esquerda" é (-x, +z).
// A nossa base fica nesse canto; a adversária, no canto oposto (+x, -z). O rio corre na outra diagonal (x = z).
// A planta é desenhada só num quarto (a nossa selva de cima) e espelhada:
//   S1 (x, z) -> (z, x)    troca os lados (nós <-> eles) e mantém cada rota no seu lugar;
//   S2 (x, z) -> (-z, -x)  troca a rota de cima pela de baixo do mesmo lado.
// Os acampamentos ganham um desvio sorteado por quarto, para o espelho não parecer carimbo.
import { semente } from './ruido.js';

export const R = 90;          // meio lado da área jogável
export const BORDA = 132;     // meio lado do terreno (a moldura de montanhas e mata fora do jogo)
export const ALTO = 6.0;      // altura das bases (terreno alto)
export const AGUA = -0.9;     // nível da água
export const LEITO = -2.6;    // fundo do rio no meio do canal
export const LARG_ROTA = 7.5; // largura da terra batida de uma rota

export const S1 = ([x, z]) => [z, x];
export const S2 = ([x, z]) => [-z, -x];
/** > 0 do lado adversário, < 0 do nosso; a fronteira é o eixo do rio. */
export const ladoDe = (x, z) => (x - z) * Math.SQRT1_2;

// ---------- curvas ----------
/** Catmull-Rom uniforme em 2D, com pontos igualmente espaçados a cada `passo`. */
export function curva(pts, passo = 1) {
  const densos = [];
  const P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    for (let k = 0; k < 16; k++) {
      const t = k / 16, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      densos.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  densos.push(pts[pts.length - 1]);
  // reamostra por comprimento
  const acum = [0];
  for (let i = 1; i < densos.length; i++) acum.push(acum[i - 1] + Math.hypot(densos[i][0] - densos[i - 1][0], densos[i][1] - densos[i - 1][1]));
  const comp = acum[acum.length - 1], n = Math.max(2, Math.round(comp / passo));
  const out = [];
  let j = 0;
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * comp;
    while (j < acum.length - 2 && acum[j + 1] < s) j++;
    const t = (s - acum[j]) / Math.max(1e-6, acum[j + 1] - acum[j]);
    out.push([densos[j][0] + (densos[j + 1][0] - densos[j][0]) * t, densos[j][1] + (densos[j + 1][1] - densos[j][1]) * t]);
  }
  return { pts: out, comp, passo: comp / n };
}

/** Ponto e direção a uma distância s do começo de uma curva reamostrada. */
export function naCurva(c, s) {
  const f = Math.max(0, Math.min(c.pts.length - 1.0001, s / c.passo)), i = Math.floor(f), t = f - i;
  const a = c.pts[i], b = c.pts[i + 1];
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
  return { x: a[0] + dx * t, z: a[1] + dz * t, dx: dx / l, dz: dz / l };
}

/** Distância de um ponto a uma polilinha (e a posição s do ponto mais perto). */
export function distPolilinha(x, z, pts, passo = 1) {
  let melhor = 1e9, sMelhor = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2));
    const ex = a[0] + dx * t - x, ez = a[1] + dz * t - z, d = ex * ex + ez * ez;
    if (d < melhor) { melhor = d; sMelhor = (i + t) * passo; }
  }
  return { d: Math.sqrt(melhor), s: sMelhor };
}

// ---------- bases ----------
export const NUCLEO = { nos: [-70, 70], eles: [70, -70] };
export const FONTE = { nos: [-83, 83], eles: [83, -83] };
const LADO_PLATO = 47; // tamanho do terreno alto a partir do canto
/** 1 dentro do terreno alto (das duas bases), 0 fora. `macio` alarga a transição (para as rampas). */
export function plato(x, z, ini = 0.93, fim = 1.0) {
  // fora do mapa (u ou v negativos) o terreno alto acaba: ali começam as montanhas da moldura
  const um = (u, v) => { if (u < -4 || v < -4) return 0; const a = Math.max(0, u) / LADO_PLATO, b = Math.max(0, v) / LADO_PLATO; const n = Math.pow(a ** 4 + b ** 4, 0.25); return 1 - Math.min(1, Math.max(0, (n - ini) / (fim - ini))); };
  const s = (t) => t * t * (3 - 2 * t);
  return Math.max(s(um(x + R, R - z)), s(um(R - x, z + R)));
}

// ---------- rotas ----------
// Rodada 5: nas rotas de fora o vau ficava dentro da curva de 90° (o júri via a rota virar no meio do rio).
// Agora o canto é cortado em dois cotovelos de 45°, um em cada metade, e a rota cruza o rio num trecho reto
// e perpendicular à água: ±12 de cada lado do vau a rota gira menos de 5°. O vau fica em (-64, -64), sobre a
// linha do rio, e a rota de baixo é o espelho (S2), então a simetria continua.
const metadeCima = [NUCLEO.nos, [-75.5, 57], [-79.5, 40], [-81.5, 20], [-82, 0], [-81.6, -20], [-81.1, -33], [-79.8, -42], [-76.5, -51.5], [-72.5, -55.5], [-68.25, -59.75], [-64, -64]];
const metadeMeio = [NUCLEO.nos, [-58.5, 57.5], [-46.5, 45], [-34.5, 34], [-23, 22.5], [-11.5, 11.2], [0, 0]];
const inteira = (metade) => metade.concat(metade.slice(0, -1).reverse().map(S1));
export const ROTAS = [
  { id: 'cima', nome: 'Rota de cima', ...curva(inteira(metadeCima), 1) },
  { id: 'meio', nome: 'Rota do meio', ...curva(inteira(metadeMeio), 1) },
  { id: 'baixo', nome: 'Rota de baixo', ...curva(inteira(metadeCima.map(S2)), 1) },
];

// ---------- rio ----------
// Rodada 4: o júri leu o rio como canal reto de largura quase igual (desvio de 3,2 num mapa de 180). Agora ele
// serpenteia (desvio de até ~7) e a largura varia de 9,5 a 15, com dois bancos de areia. Tudo com simetria de
// giro em torno do centro (d -> -d, desvio -> -desvio, largura igual): o que o rio dá a um time na rota de
// cima ele dá ao outro na rota de baixo, como manda o gênero.
// Rodada 5: as curvas ficam um pouco mais fechadas (6,6 em vez de 6,0), e perto dos vaus de fora o rio se
// endireita e passa bem no meio da rota (um vau de verdade fica num trecho reto e raso, não na curva).
const desvio0 = (d) => 6.6 * Math.sin(d / 21) + 2.0 * Math.sin(d / 7.7);
const D_VAU = 64 * Math.SQRT2; // posição dos vaus de fora ao longo do rio (o canto cortado das rotas)
const desvioRio = (d) => desvio0(d) - desvio0(-D_VAU) * Math.exp(-(((d + D_VAU) / 12) ** 2)) - desvio0(D_VAU) * Math.exp(-(((d - D_VAU) / 12) ** 2));
export const COVAS_D = [-50, 50];
/** Bancos de areia no meio do rio: um par espelhado pelo giro (d, o) -> (-d, -o). */
export const BANCOS = [{ d: -37, o: -1.6, comp: 5.2, larg: 2.0 }, { d: 37, o: 1.6, comp: 5.2, larg: 2.0 }];
export const larguraRio = (d) => 11 + 1.2 * Math.cos(d / 7) - 1.5 * Math.cos(d / 16)
  + COVAS_D.reduce((s, c) => s + 7 * Math.exp(-(((d - c) / 9) ** 2)), 0)
  + BANCOS.reduce((s, b) => s + 5 * Math.exp(-(((d - b.d) / 8) ** 2)), 0);
const pontoRio = (d) => { const o = desvioRio(d); return [(d + o) * Math.SQRT1_2, (d - o) * Math.SQRT1_2]; };
export const RIO = (() => { const pts = []; for (let d = -195; d <= 195; d += 3) pts.push(pontoRio(d)); return { ...curva(pts, 1), d0: -195 }; })();
/** Posição ao longo do rio (d, do canto de cima-esquerda para baixo-direita) de um ponto qualquer. */
export const dRio = (x, z) => (x + z) * Math.SQRT1_2;

// travessias: onde cada rota cruza o rio (vau raso) e as travessias de selva (ponte e pedras)
export const VAUS = ROTAS.map((r) => { let melhor = 1e9, p = null; for (const q of r.pts) { const d = Math.abs(ladoDe(q[0], q[1]) - desvioRio(dRio(q[0], q[1]))); if (d < melhor) { melhor = d; p = q; } } return p; });
// (rodada 5: as pontes vêm de ±82 para ±72, porque o vau de fora agora fica em ±90,5: 18,5 de rio entre os dois)
export const PONTES = [-72, 72].map((d) => ({ d, pos: pontoRio(d) }));
export const PEDRAS = [-24, 24].map((d) => ({ d, pos: pontoRio(d) }));
// Rodada 5: duas prainhas, uma em cada margem, na parte de dentro da curva entre o vau do meio e as pedras
// (d = -14 do lado deles, d = 14 do nosso: o mesmo par girado). Chão baixo e plano de areia, a espuma
// lambendo a beira: o rio ganha margem que varia, não só barranco.
export const PRAINHAS = [[-14, 1], [14, -1]].map(([d, sgn]) => { const c = pontoRio(d), off = larguraRio(d) / 2 + 2.6; return { d, sgn, pos: [c[0] + sgn * off * Math.SQRT1_2, c[1] - sgn * off * Math.SQRT1_2], raio: 6 }; });
/** Centro de cada banco de areia (deslocado `o` da linha do rio para um lado). */
for (const b of BANCOS) { const c = pontoRio(b.d); b.pos = [c[0] + b.o * Math.SQRT1_2, c[1] - b.o * Math.SQRT1_2]; }
/** Distância (elíptica, alongada na correnteza) de um ponto ao contorno de um banco: < 0 dentro. */
export function dBanco(x, z) {
  let melhor = 99;
  for (const b of BANCOS) {
    const dx = x - b.pos[0], dz = z - b.pos[1];
    const u = (dx + dz) * Math.SQRT1_2, v = (dx - dz) * Math.SQRT1_2; // u ao longo do rio, v de través
    const e = Math.hypot(u / b.comp, v / b.larg);
    melhor = Math.min(melhor, (e - 1) * Math.min(b.comp, b.larg) * 1.4);
  }
  return melhor;
}
/** Covas do rio: uma de cada lado do meio, cada uma metida numa margem (a de cima do lado deles, a de baixo do nosso). */
export const COVAS = COVAS_D.map((d, i) => {
  const c = pontoRio(d), sgn = i === 0 ? 1 : -1; // +1 empurra para o lado deles
  return { d, pos: [c[0] + sgn * 10 * Math.SQRT1_2, c[1] - sgn * 10 * Math.SQRT1_2], raio: 8.5, lado: i === 0 ? 'eles' : 'nos', rioPos: c };
});

// ---------- construções ----------
const ladoDaRota = (rota, s, d) => { const p = naCurva(rota, s); return [p.x - p.dz * d, p.z + p.dx * d]; };
/** Primeira posição s em que a rota sai do terreno alto (a borda do barranco, onde começa a rampa). */
function bordaDoPlato(rota, deTras) {
  const L = rota.comp;
  for (let s = 0; s < L / 2; s += 0.5) { const p = naCurva(rota, deTras ? L - s : s); if (plato(p.x, p.z) < 0.5) return s; }
  return L * 0.2;
}
// as torres ficam na beira da rota, do lado da selva de dentro, alternando um pouco para não formar fila
const TIER_FRAC = { 2: 0.5, 1: 0.76 };
// lugar de cada quartel do nosso lado, por rota: [avanço ao longo da rota a partir do portão, distância lateral]
// para o de espada e o de arco (medido contra as torres, o Núcleo, a fonte, as rotas e a borda da base)
// (na do meio o par é menor, um posto: o espaço entre as torres do Núcleo, a muralha e as rotas é curto)
const ARRUMO_QUARTEL = [[[6, -9], [-3, -9]], [[-1, -12.5], [-1, 12.5]], [[6, 9], [-3, 9]]];
export const ESCALA_QUARTEL = [1, 0.8, 1];
export const TORRES = [], QUARTEIS = [];
ROTAS.forEach((rota, ir) => {
  const L = rota.comp;
  for (const lado of ['nos', 'eles']) {
    const tras = lado === 'eles', borda = bordaDoPlato(rota, tras);
    const s = (v) => (tras ? L - v : v);
    // nas rotas dos lados, sempre do lado de dentro (para a selva); na do meio, alternando
    const lat = ir === 0 ? 5.6 : ir === 2 ? -5.6 : 5.6 * (tras ? -1 : 1);
    const alt2 = ir === 1 ? -lat : lat;
    TORRES.push({ id: `${lado}-${rota.id}-3`, lado, rota: ir, tier: 3, s: s(borda - 3), pos: ladoDaRota(rota, s(borda - 3), lat) });
    TORRES.push({ id: `${lado}-${rota.id}-2`, lado, rota: ir, tier: 2, s: s(L / 2 * TIER_FRAC[2]), pos: ladoDaRota(rota, s(L / 2 * TIER_FRAC[2]), alt2) });
    TORRES.push({ id: `${lado}-${rota.id}-1`, lado, rota: ir, tier: 1, s: s(L / 2 * TIER_FRAC[1]), pos: ladoDaRota(rota, s(L / 2 * TIER_FRAC[1]), lat) });
    // O quartel é um par: o de espada e o de arco (como manda o gênero). Rodada 4: na rodada 3 os dois ficavam
    // um de cada lado da rota, 13 antes da borda da base, e quatro dos seis caíam a menos de 4 das torres do
    // Núcleo e uns sobre os outros (o júri via um "castelinho" grudado no Núcleo). Agora cada par tem lugar
    // medido: nas rotas de fora, os dois do lado de fora da rota, um atrás do outro; na do meio, um de cada lado,
    // afastados 12. A onda continua saindo do portão em `s` (o simulador lê só `s`). O lado deles é o espelho.
    const sq = s(borda - 13);
    if (lado === 'nos') {
      const [e, a] = ARRUMO_QUARTEL[ir], sE = s(borda - 13 + e[0]), sA = s(borda - 13 + a[0]);
      QUARTEIS.push({ id: `${lado}-${rota.id}`, lado, rota: ir, s: sq, pos: ladoDaRota(rota, sE, e[1]), pos2: ladoDaRota(rota, sA, a[1]), saida: ladoDaRota(rota, sq, 0), frente: ladoDaRota(rota, sE, 0), frente2: ladoDaRota(rota, sA, 0) });
    } else {
      const q = QUARTEIS.find((o) => o.id === `nos-${rota.id}`);
      QUARTEIS.push({ id: `${lado}-${rota.id}`, lado, rota: ir, s: sq, pos: S1(q.pos), pos2: S1(q.pos2), saida: S1(q.saida), frente: S1(q.frente), frente2: S1(q.frente2) });
    }
  }
});
// duas torres guardando cada Núcleo, de frente para a rota do meio
for (const lado of ['nos', 'eles']) {
  const [nx, nz] = NUCLEO[lado], f = lado === 'nos' ? 1 : -1;
  // (rodada 4: um pouco mais junto do Núcleo, 12,4 em vez de 13,3, para os postos do meio caberem ao lado)
  TORRES.push({ id: `${lado}-nucleo-a`, lado, rota: -1, tier: 4, pos: [nx + f * 11.8, nz - f * 3.8] });
  TORRES.push({ id: `${lado}-nucleo-b`, lado, rota: -1, tier: 4, pos: [nx + f * 3.8, nz - f * 11.8] });
}

// ---------- selva ----------
// quarto modelo: a nossa selva de cima (entre a rota de cima e a do meio, do nosso lado do rio)
const MODELO = {
  acampamentos: [
    { id: 'grande', pos: [-61, 9], raio: 7.5, tipo: 'grande' },
    { id: 'fundo', pos: [-60, -29], raio: 6.5, tipo: 'medio' },
    { id: 'rio', pos: [-39, -12], raio: 5.5, tipo: 'pequeno' },
    { id: 'alto', pos: [-49, 25], raio: 5.5, tipo: 'medio' },
  ],
  trilhas: [
    [[-81, 12], [-70, 11], [-61, 9], [-54, 17], [-49, 25], [-42, 31], [-36, 35]],
    [[-67, 46], [-66, 30], [-62, 18], [-61, 9], [-63, -6], [-61, -18], [-60, -29], [-58, -42], PONTES[0].pos],
    [[-60, -29], [-50, -22], [-39, -12], [-28, -16], PEDRAS[0].pos],
    [[-80.5, -44], [-70, -36], [-60, -29]],
    [[-39, -12], [-43, 2], [-46, 14], [-49, 25]],
  ],
  ruinas: [[-71, -12], [-48, -4], [-30, 6], [-68, 26]],
};
const QUARTOS = [
  { id: 'nos-cima', lado: 'nos', f: (p) => p },
  { id: 'nos-baixo', lado: 'nos', f: S2 },
  { id: 'eles-cima', lado: 'eles', f: S1 },
  { id: 'eles-baixo', lado: 'eles', f: (p) => S1(S2(p)) },
];
export const ACAMPAMENTOS = [], TRILHAS = [], RUINAS = [];
{
  const r = semente(41);
  for (const q of QUARTOS) {
    const desvio = new Map();
    for (const a of MODELO.acampamentos) {
      const [x, z] = q.f(a.pos), j = q.id === 'nos-cima' ? [0, 0] : [(r() - 0.5) * 5, (r() - 0.5) * 5];
      desvio.set(a.pos.join(), j);
      ACAMPAMENTOS.push({ id: `${q.id}-${a.id}`, lado: q.lado, tipo: a.tipo, raio: a.raio * (0.9 + r() * 0.2), pos: [x + j[0], z + j[1]] });
    }
    for (const t of MODELO.trilhas) TRILHAS.push({ quarto: q.id, lado: q.lado, ...curva(t.map((p) => { const [x, z] = q.f(p), j = desvio.get(p.join()) || [0, 0]; return [x + j[0], z + j[1]]; }), 1) });
    for (const p of MODELO.ruinas) { const [x, z] = q.f(p); RUINAS.push({ lado: q.lado, pos: [x + (r() - 0.5) * 4, z + (r() - 0.5) * 4], giro: r() * Math.PI * 2 }); }
  }
}

// ---------- lugares nomeados (para o minimapa e para quem assiste) ----------
export const NOMES_ROTA = ['cima', 'meio', 'baixo'];

// ---------- a praça da base ----------
// Onde os heróis se reúnem (lance `reuniao`) e aonde o mensageiro chega: na frente do Núcleo, sobre os degraus,
// entre as duas torres que o guardam, no começo da rota do meio. A deles é o espelho (S1).
export const PRACA = { nos: [-61.5, 61.5], eles: S1([-61.5, 61.5]) };
