// Teoria musical mínima da trilha da Arena: modos, graus e sorteio com semente.
// Veio de public/som/teoria.js (a matéria-prima da fila antiga), enxugado: a trilha e os motivos falam em graus
// da escala, nunca em notas fixas, para que o mesmo tema troque de modo sem trocar de desenho.
//   'nos'     ré dórico  (a sexta maior, Si natural, é a cor do nosso lado: o verde e o ouro do mapa)
//   'deles'   ré frígio  (a segunda menor, Mi bemol, é a cor do lado deles: a brasa e o cinza)
//   'vitoria' ré jônico  (o tema em maior, só no fim da partida)
//   'tregua'  ré mixolídio (maior sem a sensível: fecha sem vencedor)

const NOTAS = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };

export const MODOS = {
  nos: [0, 2, 3, 5, 7, 9, 10],
  deles: [0, 1, 3, 5, 7, 8, 10],
  vitoria: [0, 2, 4, 5, 7, 9, 11],
  tregua: [0, 2, 4, 5, 7, 9, 10],
};

/** Frequência de uma nota MIDI (Lá 440). */
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

/** A nota MIDI do grau `g` (inteiro; 7 é a tônica uma oitava acima) no modo, a partir de Ré 4 (62). */
export function grau(modo, g, oitava = 0, tonica = 'D', oitavaBase = 4) {
  const iv = MODOS[modo] || MODOS.nos;
  const raiz = 12 * (oitavaBase + 1) + (NOTAS[tonica] ?? 2);
  const o = Math.floor(g / 7), i = ((g % 7) + 7) % 7;
  return raiz + 12 * (o + oitava) + iv[i];
}

/** Os graus de um acorde diatônico sobre `r`: tríade (3), com sétima (4) ou com nona (5). */
export const acorde = (r, notas = 3) => [r, r + 2, r + 4, r + 6, r + 8].slice(0, notas);

/** Sorteio determinístico (mulberry32): a mesma semente dá a mesma música, o que deixa a medida repetível. */
export function sorteio(semente) {
  let a = semente >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.int = (n) => Math.floor(r() * n);
  r.de = (lista) => lista[Math.floor(r() * lista.length)];
  r.chance = (p) => r() < p;
  return r;
}

/** Número estável a partir de um texto ou de números (semente por compasso, por lance). */
export function misturar(...partes) {
  let h = 2166136261;
  for (const p of partes) {
    const s = String(p);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= 0x9e; h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
