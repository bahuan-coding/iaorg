// Ruído e sorteio repetíveis: o mapa sai igual em toda máquina e em toda foto.
// O mesmo ruído existe em GLSL (RUIDO_GLSL) para o chão e a água variarem por pixel sem textura pintada.

/** Números pseudoaleatórios repetíveis (mulberry32). */
export function semente(s = 1) {
  let a = (s >>> 0) || 1;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const hash2 = (x, y) => { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };
const suave = (t) => t * t * (3 - 2 * t);
/** Ruído de valor 2D em [0,1]. */
export function ruido(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  const u = suave(fx), v = suave(fy);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
/** Soma de oitavas, em [0,1]. */
export function fbm(x, y, oit = 4) {
  let s = 0, amp = 0.5, tot = 0;
  for (let i = 0; i < oit; i++) { s += ruido(x, y) * amp; tot += amp; x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; amp *= 0.5; }
  return s / tot;
}
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;

export const RUIDO_GLSL = /* glsl */`
float aHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float aRuido(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  float a = aHash(i), b = aHash(i + vec2(1.0, 0.0)), c = aHash(i + vec2(0.0, 1.0)), d = aHash(i + vec2(1.0, 1.0));
  return a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y;
}
float aFbm(vec2 p){ float s = 0.0, m = 0.5; for (int i = 0; i < 4; i++){ s += aRuido(p) * m; p = p * 2.03 + vec2(17.1, -9.7); m *= 0.5; } return s / 0.9375; }
`;
