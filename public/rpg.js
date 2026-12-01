// Regras de RPG do IAORG: experiência, nível, título e equipamento. Puras: servem no navegador (demonstração)
// e no servidor (server/rpg.js), sem dependência. A tabela pública está em docs/rpg/SISTEMA.md e sai daqui.
//
// Princípios (docs/rpg/VISAO.md): toda experiência vem de um evento real de trabalho; a regra cabe numa
// tabela; não existe ranking; quem faz pouco e bem não é punido. Por isso o commit vale pela raiz das linhas
// do DIA (dividir o mesmo trabalho em dez commits não rende mais que um commit só; código gerado em massa
// satura em 2.500 linhas) e cada fonte de experiência tem teto por hora e por dia: repetir o mesmo gesto não
// sobe ninguém.
//
// O nível é de CARREIRA, não de partida (decisão da equipe de partida, 01/12/2026): a partida dura o tempo
// de um objetivo e recomeça do zero; o nível conta o caminho inteiro da pessoa. Por isso o nível mora no
// servidor (server/rpg.js) e entra na partida só como o evento `nivel`. A partida nunca dá experiência.

export const NIVEL_MAX = 60;

// ---------------- experiência por evento ----------------
// Cada evento cai numa fonte; o teto vale por fonte. `cada` = intervalo mínimo entre dois ganhos (ms).
const MIN = 60_000;
export const FONTES = {
  pedido: { xp: 2, porHora: 10, porDia: 60, rotulo: 'pedido ao Claude' },
  canalizacao: { xp: 1, cada: 5 * MIN, porDia: 96, rotulo: 'trabalho na estação (ler, buscar, escrever, terminal, web, planejar)' },
  agente: { xp: 2, porHora: 6, porDia: 30, rotulo: 'convocar um ajudante (subagente)' },
  teste: { xp: 3, cada: 2 * MIN, porHora: 10, porDia: 30, rotulo: 'teste que passa' },
  criatura: { xp: 8, porHora: 3, porDia: 12, rotulo: 'criatura vencida (teste que passa ou commit de correção depois de um teste que falhou)' },
  commit: { rotulo: 'commit (pela raiz das linhas do dia)' },
  push: { xp: 4, porHora: 4, porDia: 12, rotulo: 'envio do código (push)' },
  pr: { xp: 15, porDia: 4, rotulo: 'Pull Request aberto' },
  tarefa: { xp: 30, porHora: 4, porDia: 12, rotulo: 'tarefa concluída' },
};
// Tarefa que a própria pessoa (ou agente) criou para si vale menos: criar e fechar não pode ser um atalho.
export const XP_TAREFA_PROPRIA = 10;
// Tarefa fechada com menos de 2 minutos de vida não conta (criar e concluir na hora não é trabalho).
export const IDADE_MINIMA_TAREFA = 2 * MIN;
// Teto geral do dia, somando tudo. Um dia normal fica perto de 300; um dia de muito trabalho, perto de 500.
export const TETO_DIARIO = 800;
// O agente de IA trabalha o dia inteiro, sete dias por semana: com o teto de uma pessoa, chegava ao nível 60 em
// um ano na simulação da partida (rodada 1). O teto dele é a metade; a ficha diz que é agente (`ficha.agente`).
export const TETO_DIARIO_AGENTE = 400;
// Commit: a experiência do dia é 3·√(linhas do dia), linhas contadas até 2.500 (no máximo 150 por dia).
// Cada commit ganha a diferença que ele faz nessa conta: o primeiro commit de 100 linhas vale 30; dez commits de
// 10 linhas valem os mesmos 30. Rodada 1 da partida: a regra antiga (5 + 2·√linhas por commit) dava a quem faz
// muitos commits pequenos 65% a mais de experiência de commit que a quem faz poucos e grandes com o mesmo
// trabalho, e o teste de ritmo reprovava.
export const COMMIT = { fator: 3, linhasMax: 2500, linhasPorTamanho: { p: 10, m: 100, g: 500 } };
const raizDoDia = (linhas) => Math.round(COMMIT.fator * Math.sqrt(Math.min(COMMIT.linhasMax, Math.max(0, linhas))));
// O dia vira à meia-noite de Brasília (UTC−3, sem horário de verão desde 2019).
const FUSO_MS = 3 * 3600_000;

const CANALIZACAO = ['pensando', 'lendo', 'buscando', 'editando', 'terminal', 'web'];
/** Eventos do contrato que nunca dão experiência, e por quê (vai para o documento). */
export const SEM_XP = {
  sessao_inicio: 'ligar a estação é presença, não trabalho',
  sessao_fim: 'desligar também',
  ativo: 'sinal de presença',
  ocioso: 'parado',
  reuniao: 'reunião não é entrega',
  tarefa_bloqueada: 'travar não é concluir',
  nivel: 'subir de nível não gera experiência',
  gesto: 'gesto é encenação',
  aplauso: 'a torcida anima, não conta',
};

const linhasDo = (c = {}) => {
  const n = (Math.max(0, +c.mais || 0)) + (Math.max(0, +c.menos || 0));
  return n > 0 ? n : (COMMIT.linhasPorTamanho[c.tamanho] ?? 0);
};

/** Linhas de um commit: mais + menos; sem números, o tamanho estima (p 10, m 100, g 500). */
export const linhasDoCommit = (c) => linhasDo(c || {});

/**
 * Experiência de um commit sozinho (o primeiro do dia), só pelo tamanho. O tipo (feat, fix…) não muda o valor:
 * nenhuma classe vale mais. Dentro do dia, `ganhar` cobra só a diferença na raiz das linhas do dia.
 */
export function xpDoCommit(c = {}) {
  return raizDoDia(linhasDo(c));
}

/** A fonte de um evento do contrato, ou null quando ele não dá experiência. */
export function fonteDe(ev) {
  const t = ev?.tipo;
  if (t === 'pedido') return 'pedido';
  if (CANALIZACAO.includes(t)) return 'canalizacao';
  if (t === 'agente') return 'agente';
  if (t === 'teste') return ev.ok === true ? 'teste' : null;
  if (t === 'commit') return 'commit';
  if (t === 'push') return 'push';
  if (t === 'pr') return 'pr';
  if (t === 'tarefa_concluida') return 'tarefa';
  return null;
}

/** Experiência de um evento, sem tetos (os tetos são de `ganhar`). Inteiro >= 0. */
export function xpDoEvento(ev) {
  const f = fonteDe(ev);
  if (!f) return 0;
  if (f === 'commit') return xpDoCommit(ev.commit);
  if (f === 'tarefa') return ev.propria ? XP_TAREFA_PROPRIA : FONTES.tarefa.xp;
  return FONTES[f].xp;
}

// ---------------- experiência inicial pelo histórico ----------------
// Quem chega com histórico (os commits dos últimos 90 dias) não começa do zero: 10 por commit, até 600 commits.
// O teto existe porque o histórico vem da máquina de quem trabalha; com ele, o máximo é o nível 10 (um mês).
export const INICIAL = { porCommit: 10, commitsMax: 600 };
export function xpInicial(contagem = {}) {
  let total = 0;
  for (const v of Object.values(contagem || {})) total += Math.max(0, Math.floor(+v || 0));
  return INICIAL.porCommit * Math.min(INICIAL.commitsMax, total);
}

// ---------------- curva de nível ----------------
// Custo para sair do nível n para o n+1: 110·n^1,1, arredondado para a dezena. Com um dia normal perto de 300:
// nível 2 nas primeiras horas, perto do 10 em um mês, perto do 30 em um ano, o 60 em uns quatro anos.
export const custoDoNivel = (n) => Math.round((110 * Math.pow(n, 1.1)) / 10) * 10;
const TOTAIS = [0, 0]; // TOTAIS[n] = experiência total para chegar ao nível n
for (let n = 2; n <= NIVEL_MAX; n++) TOTAIS[n] = TOTAIS[n - 1] + custoDoNivel(n - 1);
/** Experiência total para chegar ao nível n. */
export const xpParaNivel = (n) => TOTAIS[Math.max(1, Math.min(NIVEL_MAX, Math.floor(n) || 1))];

/** { nivel, xp, base, proximo, fracao }: base = experiência do início do nível, proximo = a do próximo. */
export function nivelDe(xp) {
  const x = Math.max(0, Math.floor(+xp || 0));
  let nivel = 1;
  while (nivel < NIVEL_MAX && x >= TOTAIS[nivel + 1]) nivel++;
  const base = TOTAIS[nivel];
  if (nivel === NIVEL_MAX) return { nivel, xp: x, base, proximo: base, fracao: 1 };
  const proximo = TOTAIS[nivel + 1];
  return { nivel, xp: x, base, proximo, fracao: +((x - base) / (proximo - base)).toFixed(3) };
}

// ---------------- títulos e equipamento ----------------
// Faixas de nível. Os títulos são palavras comuns da língua; nenhum vem de obra existente.
export const FAIXAS = [
  { de: 1, titulo: 'Novato', capa: null, elmo: null, aura: null, cor: '#9a978f' },
  { de: 3, titulo: 'Iniciado', capa: 'curta', elmo: null, aura: null, cor: '#7fa36a' },
  { de: 6, titulo: 'Artífice', capa: 'curta', elmo: 'tiara', aura: null, cor: '#4f9fbf' },
  { de: 10, titulo: 'Veterano', capa: 'longa', elmo: 'tiara', aura: null, cor: '#5d7fd6' },
  { de: 15, titulo: 'Perito', capa: 'longa', elmo: 'elmo', aura: null, cor: '#8a6fd0' },
  { de: 20, titulo: 'Mestre', capa: 'longa', elmo: 'elmo', aura: 'brasa', cor: '#b05fc0' },
  { de: 30, titulo: 'Grão-Mestre', capa: 'manto', elmo: 'elmo', aura: 'brasa', cor: '#d0663f' },
  { de: 40, titulo: 'Sábio', capa: 'manto', elmo: 'coroa', aura: 'chama', cor: '#d9a23a' },
  { de: 50, titulo: 'Lenda', capa: 'manto', elmo: 'coroa', aura: 'estrela', cor: '#e8c64a' },
  { de: 60, titulo: 'Patrono', capa: 'manto', elmo: 'coroa', aura: 'estrela', cor: '#f4e7b0' },
];
const faixaDe = (nivel) => {
  const n = Math.max(1, Math.min(NIVEL_MAX, Math.floor(+nivel || 1)));
  let i = 0;
  while (i + 1 < FAIXAS.length && n >= FAIXAS[i + 1].de) i++;
  return i;
};
export const tituloDe = (nivel) => FAIXAS[faixaDe(nivel)].titulo;
/**
 * O que o personagem veste: { capa, elmo, aura, cor, faixa }. null = não tem.
 * capa: 'curta' | 'longa' | 'manto'; elmo: 'tiara' | 'elmo' | 'coroa'; aura: 'brasa' | 'chama' | 'estrela'.
 * `cor` é a cor da faixa (capa e aura); `faixa` vai de 0 a 9, para quem prefere um número.
 */
export function equipamentoDe(nivel) {
  const i = faixaDe(nivel);
  const { capa, elmo, aura, cor } = FAIXAS[i];
  return { capa, elmo, aura, cor, faixa: i };
}

// ---------------- tetos: quanto de fato entra ----------------
const horaDe = (t) => Math.floor(t / 3600_000);
const diaDe = (t) => Math.floor((t - FUSO_MS) / 86_400_000);

/** Ficha nova: experiência e a memória dos tetos. É o que o servidor guarda por pessoa e por agente. */
export const novaFicha = () => ({ xp: 0 });

/**
 * Aplica um evento à ficha, respeitando os tetos, e devolve a experiência que entrou (inteiro >= 0).
 * `ev` é um evento do contrato. Para tarefa: `{ tipo: 'tarefa_concluida', id, propria, idadeMs }`.
 * Muda a ficha: `xp`, `lim` (contadores da hora e do dia), `criatura` (há um teste falhando) e `tarefas`.
 */
export function ganhar(ficha, ev, agora) {
  // sem relógio escondido: a hora é sempre a do evento (quem chama dá); sem ela, nada entra e a ficha não muda
  if (!ficha || !ev || !Number.isFinite(agora)) return 0;
  // Teste que falha não dá experiência, mas faz surgir a criatura: vencê-la depois vale um bônus.
  if (ev.tipo === 'teste' && ev.ok === false) { ficha.criatura = true; return 0; }
  const fonte = fonteDe(ev);
  if (!fonte) return 0;
  const L = (ficha.lim ||= {});
  const h = horaDe(agora), d = diaDe(agora);
  if (L.h !== h) { L.h = h; L.ph = {}; }
  if (L.d !== d) { L.d = d; L.pd = {}; L.xd = {}; L.dia = 0; L.ld = 0; }
  L.ph ||= {}; L.pd ||= {}; L.xd ||= {}; L.ult ||= {};

  const cabe = (f) => {
    const r = FONTES[f];
    if (r.cada && L.ult[f] != null && agora - L.ult[f] < r.cada) return false;
    if (r.porHora && (L.ph[f] || 0) >= r.porHora) return false;
    if (r.porDia && (L.pd[f] || 0) >= r.porDia) return false;
    return true;
  };
  const conta = (f, xp) => {
    let x = xp;
    const r = FONTES[f];
    if (r.xpPorDia) x = Math.min(x, r.xpPorDia - (L.xd[f] || 0));
    x = Math.max(0, Math.min(x, (ficha.agente ? TETO_DIARIO_AGENTE : TETO_DIARIO) - (L.dia || 0)));
    L.ph[f] = (L.ph[f] || 0) + 1; L.pd[f] = (L.pd[f] || 0) + 1; L.ult[f] = agora;
    L.xd[f] = (L.xd[f] || 0) + x; L.dia = (L.dia || 0) + x;
    return x;
  };

  let ganho = 0;
  if (fonte === 'commit') {
    // A raiz das linhas do dia: o commit vale o quanto ele sobe a conta do dia (nunca menos que zero).
    const antes = L.ld || 0, depois = antes + linhasDo(ev.commit);
    L.ld = depois;
    const valor = raizDoDia(depois) - raizDoDia(antes);
    if (cabe('commit')) ganho += conta('commit', valor);
    return fecharCriatura(ficha, ev, ganho, cabe, conta);
  }
  if (fonte === 'tarefa') {
    // Uma tarefa conta uma vez na vida, e só se existiu por pelo menos 2 minutos.
    const id = ev.id != null ? String(ev.id) : null;
    const vistas = (ficha.tarefas ||= []);
    if (id && vistas.includes(id)) return 0;
    if (ev.idadeMs != null && ev.idadeMs < IDADE_MINIMA_TAREFA) return 0;
    if (id) { vistas.push(id); if (vistas.length > 300) vistas.splice(0, vistas.length - 300); }
  }
  if (cabe(fonte)) ganho += conta(fonte, xpDoEvento(ev));
  return fecharCriatura(ficha, ev, ganho, cabe, conta);
}

// Criatura vencida: teste que passa ou commit de correção, com uma criatura viva. Soma o ganho na ficha.
function fecharCriatura(ficha, ev, ganho, cabe, conta) {
  const vence = (ev.tipo === 'teste' && ev.ok === true) || (ev.tipo === 'commit' && ev.commit?.tipo === 'fix');
  if (vence && ficha.criatura) {
    ficha.criatura = false;
    if (cabe('criatura')) ganho += conta('criatura', FONTES.criatura.xp);
  }
  ficha.xp = Math.max(0, Math.floor(+ficha.xp || 0)) + ganho;
  return ganho;
}

/** Quanto entrou hoje, por fonte, e o teto geral: para a ficha que a pessoa vê. */
export function hojeDe(ficha, agora) {
  const L = ficha?.lim;
  const teto = ficha?.agente ? TETO_DIARIO_AGENTE : TETO_DIARIO;
  if (!L || !Number.isFinite(agora) || L.d !== diaDe(agora)) return { xp: 0, teto, porFonte: {} };
  return { xp: L.dia || 0, teto, porFonte: { ...(L.xd || {}) } };
}
