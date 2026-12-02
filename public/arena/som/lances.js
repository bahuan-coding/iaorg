// Um som por lance (docs/arena/INTERFACES.md, seção 3), na escala da trilha. Cada som é uma lista de notas
// com tempo relativo ao lance; o motor põe tudo no barramento de efeitos, com o panorama e a distância do lance.
// Os graus usam o modo da música no instante (o motivo cai no tom do que está tocando); os sons do nosso lado
// pedem o dórico ('nos') e os do lado deles o frígio ('deles'), seja qual for a música.
//
// Prioridade: 0 = frequente (baixo, o primeiro a sair quando falta voz), 1 = normal, 2 = raro (nunca cortado e
// abaixa a música enquanto soa). `intervalo`: o mesmo som não se repete antes disso (lances juntos viram um).
// Mudo de propósito: os lances que chegam a cada poucos minutos e não dizem nada que a tela já não diga alto.

const NOS = 'nos', DELES = 'deles', VIT = 'vitoria';
const n = (inst, t, g, oit, dur, vel, o = {}) => ({ inst, t, g, oit, dur, vel, ...o });
const hit = (inst, t, vel, o = {}) => ({ inst, t, midi: 0, dur: 0.5, vel, ...o });

// as sete tropas: cada uma com um timbre e um desenho que são só dela
const TROPAS = {
  feat: () => [n('celesta', 0, 0, 1, 0.4, 0.5), n('celesta', 0.07, 2, 1, 0.4, 0.45), n('celesta', 0.14, 4, 1, 0.5, 0.45)],
  fix: () => [n('marimba', 0, 1, 0, 0.3, 0.55), n('marimba', 0.12, 0, 0, 0.5, 0.6)],
  refactor: () => [n('bloco', 0, 4, 1, 0.1, 0.5), n('bloco', 0.08, 6, 1, 0.1, 0.45), n('bloco', 0.16, 2, 1, 0.1, 0.5)],
  perf: () => [0, 1, 2, 3, 4].map((g, i) => n('harpaClara', i * 0.04, g, 0, 0.3, 0.42)),
  test: () => [n('sino', 0, 4, 1, 0.5, 0.32, { decai: 1.2 }), n('sino', 0.16, 4, 1, 0.5, 0.3, { decai: 1.2 })],
  docs: () => [n('flauta', 0, 2, 0, 0.16, 0.42), n('flauta', 0.15, 3, 0, 0.28, 0.4)],
  chore: () => [n('harpa', 0, 0, -2, 0.4, 0.6), hit('aro', 0.03, 0.45)],
};
const TAMANHO = { p: 0.65, m: 0.85, g: 1 };
// a mesma sonoridade para as sete (medida na rodada 1: de -38 a -27 LUFS antes deste acerto)
const IGUALA = { feat: 1, fix: 1.12, refactor: 2, perf: 0.66, test: 1.9, docs: 0.8, chore: 0.7 };

// as famílias de habilidade: o desenho dos intervalos diz a intenção do pedido
const FAMILIAS = {
  criar: [0, 2, 4, 7], consertar: [4, 3, 1, 0], melhorar: [0, 1, 2, 4], explorar: [0, 4, 8, 11], planejar: [0, 3, 4, 7],
  revisar: [2, 0, 2, 0], ensinar: [0, 1, 0, 4], lancar: [0, 4, 7, 11], conversar: [2, 1, 2, 1], simples: [4],
};

export const SONS = {
  // ---- quem entra, sai e trabalha
  heroi_entra: { prioridade: 0, intervalo: 0.3, modo: NOS, som: () => [n('trompa', 0, 4, -1, 0.45, 0.28, { a: 0.05 })] },
  heroi_sai: { prioridade: 0, intervalo: 0.3, modo: NOS, som: () => [n('trompa', 0, 4, -1, 0.25, 0.24), n('trompa', 0.24, 0, -1, 0.4, 0.22)] },
  heroi_descansa: { mudo: true, porque: 'frequente: três minutos parado; o herói sentado já diz' },
  heroi_trabalha: { mudo: true, porque: 'o lance mais frequente; som a cada volta ao trabalho cansaria em um minuto' },
  trabalho_longo: { mudo: true, porque: 'é o eco do pedido, que já teve som' },
  reuniao: { prioridade: 0, intervalo: 1, som: () => [n('gongo', 0, 0, -1, 2, 0.3)] },
  classe: { prioridade: 0, intervalo: 0.5, som: () => [n('celesta', 0, 4, 1, 0.3, 0.3), n('celesta', 0.12, 0, 1, 0.6, 0.3)] },
  nivel: { prioridade: 1, intervalo: 0.3, modo: NOS, som: () => [...[0, 2, 4, 7, 9].map((g, i) => n('celesta', i * 0.06, g, 1, 0.5, 0.42)), n('brilho', 0.3, 7, 1, 0.8, 0.3)] },
  item: { prioridade: 1, intervalo: 0.25, modo: NOS, som: () => [n('celesta', 0, 7, 1, 0.4, 0.36), n('celesta', 0.05, 9, 1, 0.4, 0.34), n('celesta', 0.1, 11, 1, 0.6, 0.34), n('sino', 0.15, 11, 0, 1, 0.2, { decai: 1.6 })] },

  // ---- ondas, travessia e cerco
  onda_sai: { prioridade: 0, intervalo: 0.12, modo: NOS, som: (l) => {
    const tropa = TROPAS[l.tropa] ? l.tropa : 'chore', notas = TROPAS[tropa](), k = (TAMANHO[l.tamanho] ?? 0.85) * IGUALA[tropa];
    for (const x of notas) x.vel *= k;
    if (l.tamanho === 'g' && notas[0].g != null) notas.push({ ...notas[0], oit: notas[0].oit - 1, vel: notas[0].vel * 0.6 });
    return notas;
  } },
  onda_cruza: { prioridade: 0, intervalo: 0.25, modo: NOS, som: () => [hit('agua', 0, 0.55), n('harpa', 0.05, 4, 0, 0.4, 0.25)] },
  // o cerco: a onda bate no portão da torre (madeira grave e o aro de metal)
  onda_chega: { prioridade: 0, intervalo: 0.2, som: (l) => [hit('tamborBaixo', 0, l.engrossa ? 0.62 : 0.5), hit('aro', 0.01, 0.35), hit('tom', 0.12, 0.25)] },
  // a onda que recua: o ar que esvazia e uma nota grave de madeira
  onda_recua: { prioridade: 0, intervalo: 0.3, modo: NOS, som: () => [{ inst: 'sopro', t: 0, midi: 0, dur: 0.55, vel: 0.32, f0: 1300, f1: 320 }, n('marimba', 0.18, 0, -1, 0.5, 0.42)] },
  cerco: { prioridade: 1, intervalo: 0.3, modo: NOS, som: (l) => {
    if (l.fase === 'aberto') return [n('trompaBaixa', 0, 4, -1, 0.8, 0.42)];
    if (l.fase === 'revisao') return [n('bloco', 0, 4, 0, 0.1, 0.4), n('bloco', 0.14, 4, 0, 0.1, 0.36)];
    if (l.fase === 'aprovado') return [n('trompa', 0, 4, -1, 0.2, 0.42), n('trompa', 0.18, 7, -1, 0.5, 0.45)];
    if (l.fase === 'mesclado') return [n('trompa', 0, 0, -1, 0.7, 0.45), n('trompa', 0, 4, -1, 0.7, 0.4), n('trompa', 0, 7, -1, 0.7, 0.4), hit('tamborBaixo', 0, 0.5)];
    return [n('marimba', 0, 2, 0, 0.3, 0.35), n('marimba', 0.14, 0, 0, 0.5, 0.33)];
  } },

  // ---- as falhas: tropas adversárias e o abate
  adversarias_surgem: { prioridade: 2, intervalo: 0.4, abaixa: 1.2, modo: DELES, som: (l) => {
    const k = Math.min(1.15, 0.85 + 0.05 * (+l.forca || 3));
    const s = [n('trompaBaixa', 0, 1, -1, 0.24, 0.7 * k), n('trompaBaixa', 0.25, 0, -1, 0.9, 0.75 * k), hit('tamborBaixo', 0, 0.6 * k), hit('tamborBaixo', 0.25, 0.8 * k), { inst: 'rumor', t: 0, midi: 0, dur: 0.6, vel: 0.3 }];
    if (l.motivo === 'ci') s.push(hit('pedra', 0.02, 0.35));
    return s;
  } },
  adversarias_abatidas: { prioridade: 2, intervalo: 0.4, abaixa: 1, modo: NOS, som: () => [hit('caixa', 0, 0.7), hit('taiko', 0, 0.6), ...[0, 2, 4, 7].map((g, i) => n('harpaClara', 0.05 + i * 0.05, g, 0, 0.5, 0.5)), n('sino', 0.25, 7, 0, 1.2, 0.3, { decai: 1.8 })] },
  // a pressão na nossa torre: um coração (dois baques secos) sobre um rumor baixo
  pressao: { prioridade: 0, intervalo: 1, som: (l) => [hit('bumbo', 0, 0.42 + 0.06 * Math.min(3, +l.nivel || +l.forca || 1)), hit('bumbo', 0.18, 0.32), { inst: 'rumor', t: 0, midi: 0, dur: 0.7, vel: 0.16 }] },

  // ---- habilidades
  habilidade: { prioridade: 1, intervalo: 0.15, modo: NOS, som: (l) => {
    const fam = FAMILIAS[l.familia] || FAMILIAS.simples, en = Math.max(0, Math.min(1, +l.energia || 0.4));
    const oit = l.escala === 'grande' || l.escala === 'epica' ? 1 : 0, quantas = Math.min(fam.length, 2 + Math.round(en * 2));
    const vel = 0.26 + 0.2 * en + (l.escala === 'media' ? 0.04 : l.escala === 'grande' ? 0.08 : 0);
    const s = fam.slice(0, quantas).map((g, i) => n('brilho', i * 0.07, g, oit, 0.6, vel));
    s.push(n('celesta', (quantas - 1) * 0.07, fam[quantas - 1], oit + 1, 0.6, vel * 0.6));
    return s;
  } },
  suprema: { prioridade: 2, intervalo: 1, abaixa: 2.2, modo: NOS, som: (l) => {
    const fam = FAMILIAS[l.familia] || FAMILIAS.lancar;
    return [
      hit('taiko', 0, 0.7), hit('estrondo', 0, 0.4), hit('prato', 0, 0.45),
      ...[0, 4, 7].map((g) => n('trompa', 0, g, 0, 1.4, 0.65)), n('trompa', 0, 0, -1, 1.4, 0.55),
      ...[0, 4, 7, 9].map((g) => n('coro', 0, g, -1, 2.4, 0.55)),
      ...[0, 2, 4, 7, 9, 11, 14, 16].map((g, i) => n('harpaClara', 0.02 + i * 0.04, g, 0, 0.6, 0.45)),
      ...fam.map((g, i) => n('brilho', 0.45 + i * 0.12, g, 1, 0.9, 0.35)),
    ];
  } },
  invocacao: { prioridade: 1, intervalo: 0.3, modo: NOS, som: (l) => {
    const k = Math.min(8, Math.max(0, +l.n || 0));
    if (!k) return [{ inst: 'sopro', t: 0, midi: 0, dur: 0.5, vel: 0.3, f0: 1800, f1: 500 }];
    return [0, 2, 4, 7, 9, 11, 14, 16].slice(0, k).map((g, i) => n('harpaClara', i * 0.06, g, 0, 0.4, 0.36));
  } },
  sequencia: { prioridade: 1, intervalo: 0.3, modo: NOS, som: (l) => {
    if (l.fase === 'fecha') return [n('marimba', 0, 4, 0, 0.3, 0.32), n('marimba', 0.15, 2, 0, 0.5, 0.3)];
    const k = Math.min(6, Math.max(3, +l.n || 3));
    return [4, 5, 7, 9, 11, 12].slice(0, k).map((g, i) => n('celesta', i * 0.07, g, 0, 0.4, 0.36));
  } },

  // ---- torres, Núcleo, Guardião, mensageiro
  torre_dano: { prioridade: 1, intervalo: 0.3, modo: DELES, som: (l) => [hit('pedra', 0, (+l.vida || 1) < 0.3 ? 0.8 : 0.6), n('sino', 0.02, 1, -1, 0.8, 0.22, { decai: 0.8 })] },
  torre_cai: { prioridade: 2, porque: 'o estrondo vem na queda que a tela mostra (aoQueda), não no lance' },
  nucleo_cai: { prioridade: 2, porque: 'o estrondo vem na queda que a tela mostra (aoQueda), não no lance' },
  guardiao_surge: { prioridade: 2, intervalo: 1, abaixa: 2, som: () => [
    hit('agua', 0, 0.6), { inst: 'rumor', t: 0, midi: 0, dur: 2, vel: 0.8 }, hit('taiko', 0.05, 0.9), hit('taiko', 0.45, 0.7),
    { inst: 'trompaBaixa', t: 0.1, midi: 50, dur: 0.5, vel: 0.75 }, { inst: 'trompaBaixa', t: 0.6, midi: 44, dur: 1.4, vel: 0.75 }, // Ré 3 cai ao Lá bemol: o trítono do Guardião
  ] },
  guardiao_vencido: { prioridade: 2, intervalo: 1, abaixa: 1.8, som: () => [hit('taiko', 0, 0.9), { inst: 'sopro', t: 0, midi: 0, dur: 1.6, vel: 0.35, f0: 2000, f1: 300 }, { inst: 'rumor', t: 0, midi: 0, dur: 1.4, vel: 0.4 }] },
  mensageiro: { prioridade: 2, intervalo: 1, abaixa: 1.2, modo: NOS, som: (l) => {
    if (l.volta) return [n('marimba', 0, 4, 0, 0.3, 0.38), n('marimba', 0.14, 2, 0, 0.3, 0.36), n('marimba', 0.28, 0, 0, 0.5, 0.34)];
    if (!l.ok) return [n('trompaBaixa', 0, 0, -1, 0.5, 0.42), n('trompaBaixa', 0.5, -1, -1, 0.7, 0.36)];
    return [n('trompa', 0, 0, 0, 0.17, 0.62), n('trompa', 0.2, 0, 0, 0.17, 0.6), n('trompa', 0.4, 4, 0, 0.6, 0.68), n('trompa', 0.4, 0, -1, 0.6, 0.5), n('sino', 0.4, 7, 0, 1.4, 0.3, { decai: 2 }), n('brilho', 0.05, 7, 1, 0.9, 0.25)];
  } },

  // ---- o tempo, a verba e a torcida
  mana: { prioridade: 1, intervalo: 1, modo: NOS, som: (l) => {
    const f = l.faixa || (l.fracao >= 0.75 ? 'cheia' : l.fracao >= 0.35 ? 'meia' : l.fracao > 0 ? 'baixa' : 'vazia');
    if (f === 'cheia') return [n('celesta', 0, 4, 0, 0.4, 0.28), n('celesta', 0.1, 7, 0, 0.6, 0.28)];
    if (f === 'meia') return [n('celesta', 0, 4, 0, 0.6, 0.24)];
    if (f === 'baixa') return [n('sino', 0, 0, -1, 1, 0.26, { decai: 1.4 })];
    return [n('trompaBaixa', 0, 0, -2, 1.2, 0.3)];
  } },
  pausa: { prioridade: 1, intervalo: 1, modo: NOS, som: (l) => (l.fase === 'abre' ? [{ inst: 'sopro', t: 0, midi: 0, dur: 0.9, vel: 0.25, f0: 1400, f1: 400 }] : [n('celesta', 0, 0, 0, 0.4, 0.25), n('celesta', 0.12, 4, 0, 0.6, 0.25)]) },
  dia: { prioridade: 0, intervalo: 2, modo: NOS, som: () => [n('sino', 0, 4, 1, 1.5, 0.2, { decai: 2 })] },
  noite: { prioridade: 0, intervalo: 2, modo: NOS, som: () => [n('sino', 0, 0, -1, 1.5, 0.2, { decai: 2 }), n('flauta', 0.2, 4, -1, 0.6, 0.18)] },
  gesto: { prioridade: 0, intervalo: 0.2, som: () => [n('bloco', 0, 7, 1, 0.1, 0.3)] },
  // o aplauso é de quem assiste: a resposta ao gesto dele precisa chegar (prioridade normal, não a dos frequentes)
  aplauso: { prioridade: 1, intervalo: 0.4, som: (l) => Array.from({ length: Math.min(6, Math.max(1, +l.n || 3)) }, (_, i) => ({ inst: 'palma', t: i * 0.09 + (i % 2) * 0.017, midi: 0, dur: 0.2, vel: 0.75, pan: (i % 3 - 1) * 0.35 })) },
  marca: { prioridade: 1, intervalo: 0.15, som: () => [{ inst: 'ping', t: 0, midi: 93, dur: 0.3, vel: 0.4 }, { inst: 'ping', t: 0.08, midi: 100, dur: 0.3, vel: 0.3 }] },
  chamado: { prioridade: 1, intervalo: 0.6, modo: NOS, som: () => [0, 4, 0, 4].map((g, i) => n('trompa', i * 0.18, g, 0, 0.16, 0.55)) },
  partida_fim: { prioridade: 2, porque: 'a vitória e a trégua são deixas da música (três compassos), não um efeito' },
};

// os sons dos momentos que a tela marca com hora própria (as quedas, o Guardião que desmorona, os fogos)
export const MOMENTOS = {
  /** O fôlego antes da torre cair: cresce até a batida (o motor diz quanto dura). */
  subida: (dur) => [{ inst: 'subida', t: 0, midi: 0, dur, vel: 0.5 }, ...Array.from({ length: 10 }, (_, i) => hit('caixa', dur - 1 + i * 0.1, 0.18 + i * 0.055))],
  /** A base racha e a torre começa a tombar (1,85 s até a batida no chão). */
  torre_racha: () => [hit('pedra', 0, 0.7), { inst: 'rumor', t: 0, midi: 0, dur: 1.8, vel: 0.4 }, { inst: 'entulho', t: 0.1, midi: 0, dur: 1.5, vel: 0.22, dens0: 30, dens1: 8 }],
  /** A torre bate no chão: estrondo, pedras que rolam, prato. */
  torre_batida: () => [hit('estrondo', 0, 0.62), { inst: 'entulho', t: 0.03, midi: 0, dur: 1.8, vel: 0.5 }, hit('prato', 0, 0.42), hit('taiko', 0, 0.6)],
  /** O Núcleo cai: o estrondo maior, a onda de luz que corre o mapa, o gongo grave. */
  nucleo_batida: () => [hit('estrondo', 0, 0.7), { inst: 'estrondo', t: 0.12, midi: 0, dur: 0.5, vel: 0.4, f0: 62, f1: 32 }, { inst: 'entulho', t: 0.05, midi: 0, dur: 2.4, vel: 0.5 }, hit('prato', 0, 0.5), { inst: 'sopro', t: 0.05, midi: 0, dur: 2.2, vel: 0.5, f0: 300, f1: 2600 }, n('gongo', 0.02, 0, -2, 4, 0.5)],
  /** O Guardião desmorona em seixos e volta ao rio. */
  guardiao_desmorona: () => [hit('estrondo', 0, 0.75), { inst: 'entulho', t: 0.02, midi: 0, dur: 2, vel: 0.55, dens0: 90 }, hit('agua', 0.25, 0.55), ...[11, 9, 7, 4].map((g, i) => n('sino', 0.1 + i * 0.12, g, 0, 1.5, 0.3, { decai: 2, modo: VIT }))],
  /** Fogos: cinco estouros a cada 0,35 s, como a tela solta, cada um com o seu chiado. */
  fogos: () => [0, 1, 2, 3, 4].flatMap((b) => [{ inst: 'estouro', t: b * 0.35, midi: 0, dur: 0.5, vel: 0.55 + 0.04 * b, pan: [-0.5, 0.4, -0.2, 0.6, 0][b] }, { inst: 'chiado', t: b * 0.35 + 0.02, midi: 0, dur: 1.2, vel: 0.32, pan: [-0.5, 0.4, -0.2, 0.6, 0][b] }]),
};

/** Quanto tempo depois do lance cada momento acontece na tela (elenco: torres.js, guardiao.js, efeitos.js). */
export const DEPOIS = {
  batidaDaTorre: 1.85, // a torre tomba 1,85 s depois de rachar
  avisoDaQueda: 1.5, // o motor avisa 1,5 s antes (aoPreQueda)
  desmoronaComCameraLenta: 1.8, // o Guardião cambaleia 0,9 s de tela, em câmera lenta de 0,5
  desmoronaSemCameraLenta: 0.9,
  chegadaDoMensageiro: 7.35, // 0,35 s do portão de luz e 7 s de corrida até a praça
  fogosDoNucleo: 1.8,
};

/** A lista conferida contra a tabela de lances: tem som, ou é mudo de propósito (com o porquê). */
export function fichaDosLances(lista) {
  return lista.map((tipo) => { const d = SONS[tipo]; return { tipo, tem: !!d, mudo: !!d?.mudo, porque: d?.porque || '', prioridade: d?.prioridade ?? null }; });
}
