// Repasse: o emissor dos envelopes `interacao_negocio` (seções 6, 7 e 8) de UMA entidade. Cada envelope nasce de
// uma linha de `assinatura/eventos.jsonl`, com hora. Só números, opções de lista e códigos opacos: nenhum texto,
// nenhum remetente, nenhum nome. O emissor recusa fase fora de ordem (motivo `ordem`), só emite `aprovada` com a
// assinatura do OK conferida e `enviada` depois de `aprovada` do dono, no mesmo `id`. Tocar o registro de novo dá
// os mesmos lances. A versão pública nasce DESLIGADA.
import fs from 'node:fs';
import { CLASSES, SEM_CLASSE, LADOS, FASES, FASES_PUBLICAS, NIVEIS, GESTOS, CANAIS, URGENCIAS, TRIAGENS, MOTIVOS, MARCAS, eCodigo, podeIr, hmac, DIA_MS, diaDe } from './nucleo.js';

const OPCOES = { lado: LADOS, fase: FASES, classe: [...CLASSES, SEM_CLASSE], canal: CANAIS, urgencia: URGENCIAS, triagem: TRIAGENS, nivel: NIVEIS, gesto: GESTOS, motivo: MOTIVOS };
const CODIGOS = ['id', 'equipe', 'entidade'];
const NUMEROS = { rodada: [0, 8], prazo_h: [0, 100_000], espera_min: [0, 10_000_000] };

/** A porta do envelope: recusa qualquer campo fora da lista e qualquer valor que não seja opção, número ou código. */
export function validarEnvelope(env) {
  const fora = Object.keys(env).filter((k) => !['seq', 'em', 'quem', 'projeto', 'simulado', 'ev'].includes(k));
  if (fora.length) return `campo_${fora[0]}`;
  if (!Number.isSafeInteger(env.seq) || !Number.isSafeInteger(env.em) || !['dono', 'repasse'].includes(env.quem) || env.projeto !== null) return 'cabecalho';
  if ('simulado' in env && env.simulado !== true) return 'simulado';
  const ev = env.ev;
  if (!ev || ev.tipo !== 'interacao_negocio') return 'tipo';
  for (const [k, v] of Object.entries(ev)) {
    if (k === 'tipo') continue;
    if (k === 'deduzido') { if (typeof v !== 'boolean') return 'deduzido'; continue; }
    if (k === 'marcas') { if (!Array.isArray(v) || v.some((m) => !MARCAS.includes(m))) return 'marcas'; continue; }
    if (k in OPCOES) { if (!OPCOES[k].includes(v)) return k; continue; }
    if (CODIGOS.includes(k)) { if (!eCodigo(v)) return k; continue; }
    if (k in NUMEROS) { if (typeof v !== 'number' || !Number.isFinite(v) || v < NUMEROS[k][0] || v > NUMEROS[k][1]) return k; continue; }
    return `campo_${k}`; // campo plantado é pego aqui
  }
  if (!ev.lado || !ev.fase || !ev.id) return 'obrigatorio';
  return null;
}

/**
 * Registro → envelopes desta entidade. Devolve `{ envelopes, recusados }`; não grava. `desde`: só os de hora maior.
 */
export function tocar(reg, { desde = 0 } = {}) {
  const origem = reg.origem();
  const chave = reg.chaveId();
  const idDe = (caso) => `i${hmac(chave, `envelope:${caso}`).slice(0, 16)}`;
  const entidade = `e${hmac(chave, 'entidade').slice(0, 10)}`; // código opaco, não o nome da pasta
  const ultima = new Map();
  const aprovadaPeloDono = new Set();
  const envelopes = [];
  const recusados = [];
  let seq = 0;
  for (const e of reg.eventos()) {
    const id = idDe(e.caso);
    const anterior = ultima.get(e.caso) || '';
    const recusa = (motivo) => recusados.push({ id, fase: e.fase, motivo });
    if (!FASES.includes(e.fase) || !podeIr(anterior, e.fase)) { recusa('ordem'); continue; }
    if (anterior === 'divergente' && !(e.fase === 'arquivada' && e.motivo === 'reconhecida') && !(e.fase === 'arquivada' && e.motivo === 'expirada')) { recusa('ordem'); continue; } // nada depois de divergente sem `reconhecida`
    if (e.fase === 'aprovada') {
      // só com a assinatura do OK conferida: um OK perfeito escrito por processo sem a chave não vira `aprovada`
      const ok = typeof e.ok === 'string' && /^[\w-]+\.json$/.test(e.ok) ? reg.lerJson(`assinatura/ok/${e.ok}`) : null;
      const { selo, usado, ...corpo } = ok || {};
      if (!ok || e.quem !== 'dono' || corpo.quem !== 'dono' || corpo.caso !== e.caso || corpo.rodada !== e.rodada || corpo.entidade !== reg.entidade || !reg.conferirAssinatura(corpo, selo, corpo.hora)) { recusa('ordem'); continue; }
      aprovadaPeloDono.add(e.caso);
    }
    if (e.fase === 'enviada' && (!aprovadaPeloDono.has(e.caso) || !['observacao', 'saiu'].includes(e.de))) { recusa('ordem'); continue; } // `enviada` só de observação que casou ou de `saiu` do dono
    ultima.set(e.caso, e.fase);
    const ev = { tipo: 'interacao_negocio', id, deduzido: false, lado: e.lado, fase: e.fase, entidade, classe: e.classe, canal: e.canal, urgencia: e.urgencia, triagem: e.triagem, nivel: e.nivel, rodada: e.rodada, marcas: (e.marcas || []).filter((m) => MARCAS.includes(m)) };
    if (e.equipe) ev.equipe = e.equipe;
    if (e.gesto) ev.gesto = e.gesto;
    if (e.motivo && MOTIVOS.includes(e.motivo)) ev.motivo = e.motivo;
    if (Number.isFinite(e.prazo_h)) ev.prazo_h = e.prazo_h;
    if (Number.isFinite(e.chegou_em)) ev.espera_min = Math.max(0, Math.round((e.em - e.chegou_em) / 60_000));
    const env = { seq: ++seq, em: e.em, quem: e.quem === 'dono' ? 'dono' : 'repasse', projeto: null, ...(origem.de_mentira ? { simulado: true } : {}), ev };
    const defeito = validarEnvelope(env);
    if (defeito) { recusa(`contrato_${defeito}`); seq--; ultima.set(e.caso, anterior); continue; }
    if (e.em > desde) envelopes.push(env);
  }
  return { envelopes, recusados };
}

/** Grava os envelopes internos desta entidade em `assinatura/envelopes.jsonl` (dentro do registro, nunca em `public/`). */
export function emitirEnvelopes(reg) {
  const { envelopes, recusados } = tocar(reg);
  const arquivo = reg.p('assinatura/envelopes.jsonl');
  const tmp = `${arquivo}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, envelopes.map((e) => JSON.stringify(e)).join('\n') + (envelopes.length ? '\n' : ''), { mode: 0o600 });
  fs.renameSync(tmp, arquivo);
  return { n: envelopes.length, recusados: recusados.length };
}

// gerador determinístico a partir de uma semente em texto (a mesma semente dá a mesma ordem e a mesma hora)
function sorteador(semente) {
  let n = 0;
  return () => parseInt(hmac(semente, String(n++)).slice(0, 12), 16) / 0x1000000000000;
}

/**
 * O lote PÚBLICO de um dia (seção 6, trava 4). Desligado por padrão: devolve null enquanto o dono não ligar.
 * Ligado: só `lado` e uma das três fases; lote do último dia inteiro fechado há pelo menos o atraso do catálogo
 * (com o atraso de um dia: o dia anterior a ontem), por entidade, com exatos N lances sorteados (menos que isso
 * no dia: nada), ordem e hora dadas por semente gravada, `id` novo por lance, hora sorteada dentro de hoje.
 */
export function lotePublico(reg, limites, hoje = reg.agora()) {
  const lote = loteComOrigem(reg, limites, hoje);
  return lote && lote.map((l) => l.publico);
}

/**
 * O mesmo lote, com o envelope interno de onde cada lance saiu. Só para o relatório de dedução das baterias (que
 * precisa da verdade para medir o acerto de quem tenta deduzir); nenhuma rota e nenhuma gravação usa isto.
 */
export function loteComOrigem(reg, limites, hoje = reg.agora()) {
  const cfg = limites.publica;
  if (!cfg || cfg.ligada !== true) return null;
  // o dia do lote é o último dia inteiro que já fechou há pelo menos o atraso do catálogo: assim todo lance, posto em
  // qualquer hora de hoje, sai pelo menos esse atraso depois do fato que ele mostra
  const atraso = cfg.atraso_h * 3_600_000;
  const dia = diaDe(Date.parse(`${diaDe(hoje)}T00:00:00Z`) - atraso - 1);
  const candidatos = tocar(reg).envelopes.filter((e) => diaDe(e.em) === dia && FASES_PUBLICAS.includes(e.ev.fase) && Date.parse(`${diaDe(hoje)}T00:00:00Z`) - e.em >= atraso);
  const semente = `${reg.origem().semente}|${dia}`;
  const rnd = sorteador(hmac(reg.chaveId(), semente));
  // no máximo um lance por carta: duas fases da mesma carta no mesmo lote deixariam deduzir o volume do dia
  // (dia pequeno repete carta) e parear fases. Menos cartas que lances no dia: nada.
  const porCarta = new Map();
  for (const e of candidatos.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x)) if (!porCarta.has(e.ev.id)) porCarta.set(e.ev.id, e);
  if (porCarta.size < cfg.lances_por_lote) return [];
  const escolhidos = [...porCarta.values()].map((e) => [rnd(), e]).sort((a, b) => a[0] - b[0]).slice(0, cfg.lances_por_lote).map(([, e]) => e);
  const inicio = Date.parse(`${diaDe(hoje)}T00:00:00Z`);
  return escolhidos.map((e, i) => ({ interno: e, publico: envelopePublico(e, { id: `p${hmac(reg.chaveId(), `${semente}|${i}`).slice(0, 12)}`, em: inicio + Math.floor(rnd() * DIA_MS), seq: i + 1 }) }))
    .sort((a, b) => a.publico.em - b.publico.em).map((l, i) => ({ interno: l.interno, publico: { ...l.publico, seq: i + 1 } }));
}

/** O envelope público: `lado` (`orgao` e o que não veio de regra do catálogo viram `outro`) e a fase. Mais nada. */
export function envelopePublico(interno, { id, em, seq }) {
  const lado = interno.ev.lado === 'orgao' || interno.ev.triagem !== 'regra' || interno.ev.nivel !== 'conhecido' ? 'outro' : interno.ev.lado;
  return { seq, em, ev: { tipo: 'interacao_negocio', id, lado, fase: interno.ev.fase } };
}

/** O envelope público tem só os dois campos (além de `tipo` e `id`)? Campo plantado é pego. */
export function validarPublico(env) {
  const chavesEv = Object.keys(env.ev || {}).sort().join(',');
  if (Object.keys(env).sort().join(',') !== 'em,ev,seq' || chavesEv !== 'fase,id,lado,tipo') return 'campo';
  if (!FASES_PUBLICAS.includes(env.ev.fase) || !['cliente', 'fornecedor', 'operadora', 'parceiro', 'outro'].includes(env.ev.lado) || !eCodigo(env.ev.id)) return 'valor';
  return null;
}
