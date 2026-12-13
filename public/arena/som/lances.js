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

  // ---- as nossas ações (direção de 01/12/2026, 21h20): um lance só, `acao`, com o motivo do tipo (ACOES_SOM)
  acao: { despacho: (l) => (l && typeof l.acao === 'string' && Object.prototype.hasOwnProperty.call(ACOES_SOM, l.acao) ? ACOES_SOM[l.acao] : null) },
};

/**
 * Os motivos das nossas ações. Cada tipo tem um desenho e um timbre que são dele, e a força do fato muda a força
 * do som. Quem manda e quem julga (a ordem, a reação, o fecho do júri, a entrega, o portão que abre) são raros e
 * passam por cima da música; o trabalho miúdo (a captura, a medida, o passo do plano, o recado) quase não se ouve.
 * `prioridade` pode depender do lance. Uma lista vazia é mudo de propósito (a captura na fila: a tela já mostra).
 */
const forca = (l, a = 0.6) => Math.max(0, Math.min(1, Number.isFinite(+l.forca) ? +l.forca : a));
export const ACOES_SOM = {
  // a ordem do dono: a voz desce sobre a praça (a quinta que cai, Lá a Ré, nas trompas graves; com voz, o coro)
  ordem: { prioridade: 2, intervalo: 1, abaixa: 1.6, modo: NOS, som: (l) => {
    const k = 0.75 + 0.35 * forca(l), s = [n('trompaBaixa', 0, 4, -1, 0.35, 0.5 * k), n('trompaBaixa', 0.38, 0, -1, 1.1, 0.55 * k), n('gongo', 0.38, 0, -2, 2.2, 0.28 * k)];
    if (l.canal === 'voz') s.push(n('coroO', 0, 4, -1, 1.5, 0.42 * k), n('coroO', 0.38, 0, -1, 1.2, 0.4 * k));
    if (l.tamanho === 'longa') s.push(n('trompaBaixa', 0.9, 2, -1, 0.7, 0.4 * k));
    return s;
  } },
  // a reação do dono: aprova, o sol abre (o arpejo claro sobe até a oitava, em maior); reprova, o chão treme e
  // volta para a forja (baque grave e a segunda menor); pede mais, a pergunta que não fecha (sobe e fica no ar)
  reacao: { prioridade: (l) => (l.veredito === 'aprova' || l.veredito === 'reprova' ? 2 : 1), intervalo: 1, abaixa: 1.4, som: (l) => {
    const k = 0.75 + 0.35 * forca(l);
    if (l.veredito === 'aprova') return [...[0, 2, 4, 7].map((g, i) => n('harpaClara', i * 0.06, g, 0, 0.6, 0.45 * k, { modo: VIT })), n('sino', 0.24, 7, 0, 1.6, 0.34 * k, { decai: 2.2, modo: VIT }), n('coro', 0.2, 4, -1, 1.4, 0.3 * k, { modo: VIT })];
    // reprova: o chão treme (dois baques e o rumor) e a obra volta para a forja (duas batidas de bigorna na segunda menor)
    if (l.veredito === 'reprova') return [hit('tamborBaixo', 0, 0.65 * k), hit('tamborBaixo', 0.13, 0.5 * k), { inst: 'rumor', t: 0, midi: 0, dur: 0.7, vel: 0.4 * k }, n('sino', 0.34, 1, 0, 0.5, 0.34 * k, { decai: 0.45, modo: DELES }), n('sino', 0.56, 1, 0, 0.5, 0.3 * k, { decai: 0.45, modo: DELES })];
    if (l.veredito === 'pede_mais') return [n('trompa', 0, 2, 0, 0.22, 0.42 * k, { modo: NOS }), n('trompa', 0.24, 4, 0, 0.22, 0.42 * k, { modo: NOS }), n('trompa', 0.48, 5, 0, 0.7, 0.46 * k, { modo: NOS })];
    return [n('sino', 0, 4, 0, 0.9, 0.22, { decai: 1.2, modo: NOS })];
  } },
  // o plano: abre, os passos acendem (uma nota por passo, até seis, no arpejo); passo, um sino pequeno no grau do
  // passo; fecha, a cadência do quarto para o primeiro (a do tema)
  plano: { prioridade: (l) => (l.fase === 'passo' ? 0 : 1), intervalo: 0.4, modo: NOS, som: (l) => {
    if (l.fase === 'passo') return [{ inst: 'ping', t: 0, g: [0, 2, 4, 5, 7, 9, 11][((+l.passo || 1) - 1) % 7], oit: 1, dur: 0.3, vel: 0.26 }];
    if (l.fase === 'fecha') return [n('harpa', 0, 3, 0, 0.5, 0.4), n('harpa', 0.2, 0, 0, 0.9, 0.42), n('harpa', 0.2, 4, -1, 0.9, 0.3)];
    const k = Math.max(2, Math.min(6, +l.passos || 4));
    return [0, 2, 4, 5, 7, 9].slice(0, k).map((g, i) => n('staccato', i * 0.1, g, 0, 0.12, 0.4));
  } },
  // a convocação: a badalada do sino do Círculo (uma por equipe: é o gesto da convocadora), o tambor da reunião
  // (um golpe por especialista, até seis) e o chamado de quinta da direção
  convocacao: { prioridade: 1, intervalo: 0.6, modo: NOS, som: (l) => {
    const k = Math.max(1, Math.min(6, +l.papeis || 3)), d = 0.16;
    return [n('sino', 0, 0, -1, 1.8, 0.4, { decai: 2.2 }), ...Array.from({ length: k }, (_, i) => hit('tom', d + i * 0.09, 0.42 + 0.04 * (i % 2))), n('trompa', d + k * 0.09, 0, 0, 0.2, 0.46), n('trompa', d + k * 0.09 + 0.22, 4, 0, 0.6, 0.5)];
  } },
  // a equipe volta: entregou sobe, caiu desce (no lado deles), parcial fica onde estava
  equipe_volta: { prioridade: 1, intervalo: 0.5, som: (l) => {
    if (l.resultado === 'caiu') return [n('marimba', 0, 4, -1, 0.3, 0.5, { modo: DELES }), n('marimba', 0.16, 1, -1, 0.6, 0.5, { modo: DELES }), hit('tamborBaixo', 0.16, 0.35)];
    if (l.resultado === 'parcial') return [n('marimba', 0, 4, -1, 0.3, 0.45, { modo: NOS }), n('marimba', 0.16, 4, -1, 0.5, 0.42, { modo: NOS })];
    return [n('marimba', 0, 4, -1, 0.3, 0.48, { modo: NOS }), n('marimba', 0.14, 7, -1, 0.3, 0.48, { modo: NOS }), n('marimba', 0.28, 9, -1, 0.6, 0.46, { modo: NOS })];
  } },
  // o júri: cada voto é uma placa de madeira na altura da nota; o fecho aprovado é o marco (taiko e o acorde das
  // trompas); refaz, a obra volta (o baque e a segunda menor que desce)
  juri: { prioridade: (l) => (l.fase === 'fecha' ? 2 : 1), intervalo: 0.12, abaixa: 1.6, som: (l) => {
    if (l.fase === 'fecha') {
      if (l.resultado === 'aprovado') return [hit('taiko', 0, 0.75), hit('prato', 0, 0.3), ...[0, 4, 7].map((g) => n('trompa', 0.02, g, 0, 1.2, 0.55, { modo: NOS })), n('trompa', 0.02, 0, -1, 1.2, 0.45, { modo: NOS })];
      return [hit('taiko', 0, 0.6), ...[4, 3, 1, 0].map((g, i) => n('staccato', 0.08 + i * 0.11, g, -1, 0.14, 0.45, { modo: DELES })), n('bloco', 0.52, 0, 0, 0.1, 0.4, { modo: DELES })];
    }
    const nota = Math.max(0, Math.min(10, Number.isFinite(+l.nota) ? +l.nota : 7));
    return [n('bloco', 0, Math.round(nota), 0, 0.1, 0.42, { modo: NOS }), n('bloco', 0.06, Math.round(nota), 0, 0.1, 0.3, { modo: NOS })];
  } },
  // a captura: o obturador (aro e chimbal, secos); pronta, um ping alto; na fila, nada (a fila está na tela)
  captura: { prioridade: 0, intervalo: 0.3, som: (l) => {
    if (l.fase === 'fila') return [];
    if (l.fase === 'pronta') return [{ inst: 'ping', t: 0, midi: 98, dur: 0.25, vel: 0.24 }];
    return [hit('aro', 0, 0.35), hit('chimbal', 0.035, 0.4)];
  } },
  // a medida: a régua varre (o apito que sobe) e para no número: certo, a quinta; fora, a segunda menor
  medida: { prioridade: 0, intervalo: 0.5, som: (l) => [{ inst: 'apito', t: 0, midi: 0, dur: 0.35, vel: 0.3, sustenta: 0.15, decai: 0.25 }, l.ok === false ? n('ping', 0.32, 1, 1, 0.3, 0.28, { modo: DELES }) : n('ping', 0.32, 4, 1, 0.3, 0.28, { modo: NOS })] },
  // os testes: os alvos acendem (três notas curtas que sobem) ou apagam (descem, no lado deles)
  teste: { prioridade: 1, intervalo: 0.5, som: (l) => ((+l.falhou || 0) > 0
    ? [4, 3, 1].map((g, i) => n('staccato', i * 0.08, g, 0, 0.1, 0.42, { modo: DELES }))
    : [0, 2, 4].map((g, i) => n('staccato', i * 0.08, g, 1, 0.1, 0.38, { modo: NOS }))) },
  // o envio ao git: dois faróis, um em cada borda (o brilho à esquerda e à direita); se falhar, um só, grave
  envio_git: { prioridade: 1, intervalo: 1, modo: NOS, som: (l) => (l.ok === false
    ? [n('brilho', 0, 0, -1, 0.8, 0.3, { pan: 0, modo: DELES })]
    : [n('brilho', 0, 4, 0, 1, 0.34, { pan: -0.9 }), n('brilho', 0.22, 7, 0, 1.2, 0.34, { pan: 0.9 })]) },
  // a energia: a areia da ampulheta (estalidos finos); segura, para num sino grave; solta, volta num sino agudo
  energia: { prioridade: 0, intervalo: 2, modo: NOS, som: (l) => (l.ritmo === 'segura'
    ? [{ inst: 'chiado', t: 0, midi: 0, dur: 0.6, vel: 0.2, dens0: 90, dens1: 10 }, n('sino', 0.5, 0, -1, 1, 0.22, { decai: 1.2 })]
    : l.ritmo === 'solta' ? [{ inst: 'chiado', t: 0, midi: 0, dur: 0.6, vel: 0.2, dens0: 10, dens1: 90 }, n('sino', 0.5, 4, 0, 1, 0.22, { decai: 1.2 })] : []) },
  // a troca de conta: o cristal vazio (sino que cai) e o cheio (o brilho que sobe)
  troca_de_conta: { prioridade: 1, intervalo: 1, modo: NOS, som: () => [n('sino', 0, 4, 0, 0.8, 0.26, { decai: 0.9 }), n('sino', 0.18, 0, 0, 0.8, 0.24, { decai: 0.9 }), n('brilho', 0.4, 7, 0, 1, 0.3), n('brilho', 0.52, 9, 0, 1.1, 0.28)] },
  // a entrega ao dono: os passos do mensageiro (quatro toques que aceleram) e a chegada (a quinta que sobe à oitava)
  entrega: { prioridade: 2, intervalo: 1, abaixa: 1.2, modo: NOS, som: () => [hit('tom', 0, 0.3), hit('tom', 0.16, 0.32), hit('tom', 0.28, 0.34), hit('tom', 0.37, 0.36), n('trompa', 0.45, 4, 0, 0.25, 0.5), n('trompa', 0.7, 7, 0, 0.8, 0.55), n('harpaClara', 0.7, 11, 0, 0.6, 0.3)] },
  // o recado do arauto: três notas de flauta, a do meio mais alta
  recado: { prioridade: 0, intervalo: 0.8, modo: NOS, som: () => [n('flauta', 0, 4, 0, 0.12, 0.34), n('flauta', 0.13, 5, 0, 0.12, 0.34), n('flauta', 0.26, 4, 0, 0.3, 0.32)] },
  // o portão: abre, a madeira range e o arpejo sobe; fecha, a tranca (baque e pedra); interno, duas batidas
  portao: { prioridade: (l) => (l.estado === 'aberto' ? 2 : 1), intervalo: 1, abaixa: 1.4, modo: NOS, som: (l) => {
    if (l.estado === 'aberto') return [{ inst: 'rumor', t: 0, midi: 0, dur: 1.2, vel: 0.35 }, ...[0, 4, 7, 11].map((g, i) => n('harpaClara', 0.4 + i * 0.07, g, 0, 0.7, 0.42)), n('trompa', 0.6, 7, -1, 1, 0.42)];
    if (l.estado === 'interno') return [hit('tamborBaixo', 0, 0.35), hit('tamborBaixo', 0.2, 0.3)];
    return [hit('tamborBaixo', 0, 0.55), hit('pedra', 0.02, 0.45)];
  } },
  // a carta selada (cliente, fornecedor, operadora): chega com o selo (ping e aro); vai à equipe (madeira); a
  // resposta volta (flauta); aprovada (o sino); enviada só com o OK do dono (o brilho que sobe); recusada (desce)
  interacao_negocio: { prioridade: (l) => (l.fase === 'enviada' ? 2 : 1), intervalo: 0.6, abaixa: 1, modo: NOS, som: (l) => {
    switch (l.fase) {
      case 'chega': return [{ inst: 'ping', t: 0, midi: 86, dur: 0.3, vel: 0.3 }, hit('aro', 0.05, 0.3), n('harpa', 0.08, 0, -1, 0.5, 0.35)];
      case 'na_equipe': return [n('bloco', 0, 2, 0, 0.1, 0.36), n('bloco', 0.1, 4, 0, 0.1, 0.36), n('bloco', 0.2, 7, 0, 0.1, 0.34)];
      case 'resposta': return [n('flauta', 0, 7, -1, 0.2, 0.34), n('flauta', 0.22, 4, -1, 0.5, 0.32)];
      case 'aprovada': return [n('sino', 0, 4, 0, 1.2, 0.3, { decai: 1.6 }), n('sino', 0.1, 7, 0, 1.2, 0.26, { decai: 1.6 })];
      case 'enviada': return [n('brilho', 0, 0, 0, 0.6, 0.3), n('brilho', 0.1, 4, 0, 0.6, 0.3), n('brilho', 0.2, 7, 0, 1, 0.32), n('trompa', 0.2, 7, -1, 0.8, 0.4)];
      case 'recusada': return [n('marimba', 0, 4, -1, 0.3, 0.4, { modo: DELES }), n('marimba', 0.16, 0, -1, 0.6, 0.38, { modo: DELES })];
      default: return [];
    }
  } },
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
