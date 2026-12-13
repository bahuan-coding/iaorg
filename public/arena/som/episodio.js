// O som do episódio (?fonte=nossa&episodio=N): o que a partida não toca e o roteiro pede. Dois tipos de deixa,
// ambos lidos da lista `som` do roteiro do episódio (a pasta local; aqui só nomes e números):
//   { de, o: '<cena>' }                                  a cena encenada pelo elenco (DEIXAS_SOM)
//   { de, o: 'musica', faz: 'baixa'|'corta'|'solta'|'impacto', seg, nivel }   a ordem para a música
// O resto do som do episódio são os lances da partida, com os motivos de sempre (lances.js): a voz do dono
// (`ordem`), o plano, o esquadrão com o sino do Círculo (`convocacao`), o martelo do júri, o drone (`captura`), os
// dois faróis (`envio_git`), a ampulheta (`energia`), o mensageiro (`entrega`). O Apagão (o incidente que a partida
// entrega como `guardiao_surge`/`guardiao_vencido`) troca o som do colosso pelo da máquina que cai e que volta:
// o colosso não aparece no episódio, e a música some com as lâmpadas até a luz voltar.
// Usado por scripts/som-render.mjs (o vídeo) e, na página, por quem toca o episódio.

const n = (inst, t, g, oit, dur, vel, o = {}) => ({ inst, t, g, oit, dur, vel, ...o });
const hit = (inst, t, vel, o = {}) => ({ inst, t, midi: 0, dur: 0.5, vel, ...o });

export const DEIXAS_SOM = {
  // o Balcão (ilustração): alguém paga; a moeda chega à loja antes do prazo
  moeda: { prioridade: 1, som: () => [hit('aro', 0, 0.22), n('ping', 0.05, 7, 1, 0.25, 0.34), n('ping', 0.14, 11, 1, 0.45, 0.32), n('harpaClara', 0.3, 0, 1, 0.5, 0.34), n('harpaClara', 0.4, 4, 1, 0.7, 0.3)] },
  // a cartela de título: a barra do Portão e a quinta grave que fica
  titulo: { prioridade: 2, som: () => [hit('pedra', 0, 0.5), n('gongo', 0.02, 0, -2, 3.2, 0.34), n('trompaBaixa', 0.12, 0, -1, 2.4, 0.4), n('trompaBaixa', 0.12, 4, -1, 2.4, 0.3)] },
  // o prólogo: a última pedra do fundador assenta
  pedra: { prioridade: 1, som: () => [hit('pedra', 0, 0.42), n('bloco', 0.14, 0, 0, 0.1, 0.18)] },
  // a Voz Forte: meio segundo de escuro e o anel que atravessa o mapa
  anel: { prioridade: 2, som: () => [{ inst: 'sopro', t: 0, midi: 0, dur: 1.5, vel: 0.5, f0: 240, f1: 2400 }, hit('taiko', 0.02, 0.5)] },
  // o Tremor: o chão racha do Mirante à Praça (1 s) e da Praça às três rotas (2,2 s)
  tremor: { prioridade: 2, som: () => [{ inst: 'rumor', t: 0, midi: 0, dur: 3.2, vel: 0.55 }, hit('estrondo', 0, 0.5), { inst: 'entulho', t: 0.1, midi: 0, dur: 1.1, vel: 0.32 }, { inst: 'entulho', t: 1.0, midi: 0, dur: 2.2, vel: 0.38, dens0: 40, dens1: 6 }, hit('pedra', 1.0, 0.45), hit('pedra', 1.7, 0.38), hit('pedra', 2.4, 0.32)] },
  // o Apagão: a energia desce, as lâmpadas estalam em onda, os drones caem de pedra
  apagao: { prioridade: 2, som: () => [{ inst: 'sopro', t: 0, midi: 0, dur: 2.2, vel: 0.42, f0: 1600, f1: 90 }, ...[0, 1, 2, 3, 4, 5].map((i) => hit('aro', 1.2 + i * 0.22, 0.24 - i * 0.025)), hit('pedra', 1.7, 0.38), hit('pedra', 2.1, 0.32), hit('agua', 2.4, 0.28)] },
  // a máquina volta: a água sobe na Fonte e as lâmpadas acendem em onda
  volta: { prioridade: 2, som: () => [{ inst: 'sopro', t: 0, midi: 0, dur: 1.8, vel: 0.36, f0: 120, f1: 1500 }, hit('agua', 0.25, 0.38), ...[0, 4, 7, 11].map((g, i) => n('celesta', 0.8 + i * 0.12, g, 1, 0.5, 0.3))] },
  // os segundos parados do Apagão: só o vento
  vento: { prioridade: 0, som: (d) => [{ inst: 'sopro', t: 0, midi: 0, dur: Math.max(1, +d?.seg || 6), vel: 0.2, f0: 360, f1: 520, q: 0.8 }] },
  // a regra nova: os seis cenários apagam um a um; o mapa grande acende
  cenarios: { prioridade: 1, som: () => [...[0, 1, 2, 3, 4, 5].map((i) => n('bloco', i * 0.33, 4 - (i % 3), 0, 0.1, 0.24)), { inst: 'subida', t: 2.0, midi: 0, dur: 2.6, vel: 0.32 }] },
  // os caixotes dos modelos descem na Praça; a direção abre um
  caixotes: { prioridade: 1, som: () => [hit('tamborBaixo', 0.8, 0.4), hit('pedra', 0.85, 0.32), hit('tamborBaixo', 0.97, 0.32), n('bloco', 1.6, 2, -1, 0.1, 0.28), n('bloco', 1.76, 0, -1, 0.1, 0.22)] },
  // a carta selada (a cena desenhada): o selo
  carta: { prioridade: 1, som: () => [{ inst: 'ping', t: 0, midi: 93, dur: 0.3, vel: 0.34 }, hit('aro', 0.05, 0.28)] },
  // o giz: um risco
  giz: { prioridade: 1, som: () => [{ inst: 'chiado', t: 0, midi: 0, dur: 0.4, vel: 0.26 }, { inst: 'chiado', t: 0.45, midi: 0, dur: 0.28, vel: 0.2 }] },
  // o auditor chega ao Tribunal com a lente (no episódio a auditoria não é o colosso: é a lente na margem)
  auditor: { prioridade: 1, som: () => [n('sino', 0, 1, 1, 0.8, 0.2, { decai: 1 }), n('bloco', 0.2, 4, 0, 0.1, 0.22)] },
  // o auditor fecha: os achados caem na margem, como pedras
  achados: { prioridade: 1, som: () => [hit('pedra', 0, 0.34), hit('pedra', 0.22, 0.3), hit('pedra', 0.41, 0.26)] },
  // o marco: a pedra com o número é fincada ao pé da torre, que fica de pé (no episódio nenhuma torre cai)
  marco: { prioridade: 1, som: () => [hit('pedra', 0, 0.48), hit('tamborBaixo', 0.02, 0.38), n('sino', 0.16, 4, 0, 1.2, 0.24, { decai: 1.5 })] },
  // "Continua": a pergunta que fica no ar e o gongo grave
  continua: { prioridade: 2, som: () => [n('trompa', 0, 0, 0, 0.3, 0.42), n('trompa', 0.32, 4, 0, 0.3, 0.42), n('trompa', 0.64, 5, 0, 1.8, 0.46), n('gongo', 0.64, 0, -2, 3.2, 0.3)] },
};

/**
 * O que o episódio toca no lugar do Guardião (que ele não mostra): o incidente é o Apagão (cai e volta); a
 * auditoria é a lente no Tribunal (chega e fecha). Devolve o nome da deixa, ou null para os outros lances.
 */
export function deixaDoGuardiao(l) {
  if (!l || (l.tipo !== 'guardiao_surge' && l.tipo !== 'guardiao_vencido') || l.espera) return null;
  const chega = l.tipo === 'guardiao_surge';
  if (l.motivo === 'incidente') return chega ? 'apagao' : 'volta';
  return chega ? 'auditor' : 'achados';
}

/**
 * O que o episódio faz com os lances grandes do jogo, que nele ficam ao fundo: a torre que a gravação derruba é a
 * pedra de marco fincada (a torre fica de pé); a suprema e o mensageiro da publicação não tocam (a voz do dono e a
 * entrega já têm o motivo delas, e a música do clímax é ordem do roteiro, não do jogo). Devolve 'marco', 'mudo' ou null.
 */
export function noEpisodio(l, roteiro = null) {
  if (!l) return null;
  if (l.tipo === 'torre_cai') return 'marco';
  if (l.tipo === 'suprema' || l.tipo === 'mensageiro' || l.tipo === 'nucleo_cai' || l.tipo === 'partida_fim') return 'mudo';
  // (júri da rodada 1 do episódio: o som não pode pôr luta onde a tela não tem luta) nada toca em torre no episódio, a
  // tropa que a regra destrava se desfaz sem golpe, e o nível e o item são interface do gênero, sem sentido nosso
  if (l.tipo === 'torre_dano' || l.tipo === 'adversarias_abatidas' || l.tipo === 'nivel' || l.tipo === 'item') return 'mudo';
  // a tropa das falhas que fecham na mesma cena (o roteiro diz quais: `semTropa`) não aparece; o som dela também não
  if (l.tipo === 'adversarias_surgem' && Array.isArray(roteiro?.semTropa) && roteiro.semTropa.map(Number).includes(Number(l.falha))) return 'mudo';
  return null;
}

/**
 * A ordem para a música num motor (motor.js): baixa (o nível, por `seg`), corta (zero, por `seg`), solta (acaba a
 * baixa agora), impacto (o clímax entra: nível, compassos, seção). Nunca derruba quem chama.
 */
export function ordemDaMusica(m, d) {
  try {
    const seg = Math.max(0.1, +d.seg || 3);
    if (d.faz === 'baixa') m.abaixar(Math.max(0, Math.min(1, d.nivel ?? 0.35)), seg);
    else if (d.faz === 'corta') m.abaixar(0, seg);
    else if (d.faz === 'solta') m.duckAte = m.t;
    else if (d.faz === 'impacto') m.impacto(Math.max(0.3, Math.min(1, d.nivel ?? 0.75)), Math.max(1, Math.min(8, d.compassos ?? 4)), d.secao === 'B' ? 'B' : 'A');
    m.anotar?.({ ev: 'musica', faz: d.faz });
  } catch { m.erros++; }
}

/** Toca a deixa de uma cena num motor, na hora (segundos) pedida. */
export function tocarDeixa(m, d, quando) {
  const def = DEIXAS_SOM[d.o];
  if (!def) return false;
  const em = Math.round((+quando || 0) * m.taxa);
  const fazer = () => { try { m.tocar(def.som(d), { prioridade: def.prioridade ?? 1, pan: +d.pan || 0, perto: d.perto ?? 1, nome: `deixa:${d.o}` }); if ((def.prioridade ?? 1) >= 2) m.abaixar(0.6, 1.2); } catch { m.erros++; } };
  if (em > m.t) m.agendar(em, fazer); else fazer();
  return true;
}
