// Regras de RPG no servidor: experiência e nível de cada pessoa e agente, a partir do trabalho de verdade.
// Interface em docs/rpg/INTERFACES.md (seção 5); as regras puras ficam em public/rpg.js e a tabela pública
// em docs/rpg/SISTEMA.md.
//
// O servidor não inventa nada: só ouve dois avisos que já existem. `estacao` (o trabalho de uma pessoa no
// Claude Code, já validado e sem texto por server/station.js) e `tarefa` (uma tarefa mudou de estado, em
// server/engine.js). Nenhuma rota escreve experiência: não há como ganhar sem trabalhar.
import { hub, runtimeFor, snapshotHooks } from './engine.js';
import { getCompany } from './companies.js';
import { ganhar, nivelDe, tituloDe, equipamentoDe, xpInicial, hojeDe, novaFicha, xpParaNivel, NIVEL_MAX } from '../public/rpg.js';

// Funções do servidor (automações) não são personagens: não ganham experiência.
const joga = (a) => !!a && a.active !== false && a.kind !== 'function';

/** A ficha guardada (store.state.rpg[id]). Cria vazia na primeira vez. */
export function fichaDe(store, id) {
  const todas = (store.state.rpg ||= {});
  return (todas[id] ||= novaFicha());
}

/**
 * Experiência inicial pelo histórico de commits, aplicada uma vez e só para cima.
 * station.js guarda em `estacoes[id].commits` o maior histórico já visto MAIS os commits ao vivo. Os ao vivo já
 * deram experiência na hora; por isso descontamos os que contamos aqui (`aoVivo`). Como o histórico reenviado
 * também inclui esses commits, o desconto pode deixar a conta por baixo, nunca por cima.
 */
function completarInicial(store, id, ficha) {
  const commits = store.state.estacoes?.[id]?.commits;
  if (!commits) return 0;
  const hist = {};
  for (const [t, n] of Object.entries(commits)) hist[t] = Math.max(0, (+n || 0) - (ficha.aoVivo?.[t] || 0));
  const alvo = xpInicial(hist);
  const antes = ficha.inicial || 0;
  if (alvo <= antes) return 0;
  ficha.inicial = alvo;
  ficha.xp = (ficha.xp || 0) + (alvo - antes);
  return alvo - antes;
}

/** Aplica um evento a uma pessoa ou agente e avisa se subiu de nível. Exportada para o teste. */
export function creditar(store, id, ev, deps = {}, agora = Date.now()) {
  const agente = store.getAgent(id);
  if (!joga(agente)) return 0;
  const ficha = fichaDe(store, id);
  // o agente de IA tem o teto diário dele (public/rpg.js, TETO_DIARIO_AGENTE): trabalha o dia inteiro
  if (agente.kind === 'ai') ficha.agente = true;
  const antes = nivelDe(ficha.xp);
  if (ev?.tipo === 'commit') { const t = ev.commit?.tipo || 'chore'; (ficha.aoVivo ||= {})[t] = (ficha.aoVivo[t] || 0) + 1; }
  let ganho = agente.kind === 'human' ? completarInicial(store, id, ficha) : 0;
  if (ev) ganho += ganhar(ficha, ev, agora);
  store.save(); // mesmo sem ganho, os tetos e a criatura mudaram (a gravação é adiada e agrupada)
  const depois = nivelDe(ficha.xp);
  if (depois.nivel > antes.nivel) {
    const titulo = tituloDe(depois.nivel);
    const rt = runtimeFor(store);
    rt.emit({ type: 'rpg', id, nivel: depois.nivel, titulo });
    // Uma linha no diário de obra (interno). Só vocabulário fixo e o nome de quem subiu.
    rt.logEvent('rpg', id, `${agente.name || 'Alguém'} chegou ao nível ${depois.nivel}: ${titulo}`, { noActivity: true });
    deps.refresh?.(store);
  } else if (Math.floor(depois.fracao * 10) !== Math.floor(antes.fracao * 10)) {
    // A barra de experiência do retrato anda de 10 em 10%: atualizar a cada ponto mandaria o retrato inteiro
    // para todo mundo a cada pedido.
    deps.refresh?.(store);
  }
  return ganho;
}

/** O que vai para o retrato do escritório: só nível, fração e título. */
export function rpgDoRetrato(store, id) {
  const n = nivelDe(store.state.rpg?.[id]?.xp || 0);
  return { nivel: n.nivel, fracao: n.fracao, titulo: tituloDe(n.nivel) };
}

/** A ficha completa de quem pede: experiência, nível, título, equipamento e o que entrou hoje. */
export function fichaCompleta(store, id, agora = Date.now()) {
  const ficha = store.state.rpg?.[id] || novaFicha();
  const n = nivelDe(ficha.xp);
  return {
    id, ...n, titulo: tituloDe(n.nivel), equipamento: equipamentoDe(n.nivel),
    proximoTitulo: n.nivel < NIVEL_MAX ? tituloDe(n.nivel + 1) : null,
    inicial: ficha.inicial || 0, hoje: hojeDe(ficha, agora), nivelMax: NIVEL_MAX, xpMax: xpParaNivel(NIVEL_MAX),
  };
}

/** O que cada aviso do escritório rende. Exportada para o teste. */
export function ouvir(companyId, msg, deps = {}, agora = Date.now()) {
  if (msg?.type !== 'estacao' && msg?.type !== 'tarefa') return;
  const store = deps.getCompany ? deps.getCompany(companyId) : getCompany(companyId);
  if (!store) return;
  if (msg.type === 'estacao') {
    // Só pessoas têm estação. `ev` é o evento público (tipo, ok, números do commit), já sem texto.
    if (!msg.ev || store.getAgent(msg.id)?.kind !== 'human') return;
    creditar(store, msg.id, msg.ev, deps, agora);
    return;
  }
  // Tarefa: conta para o responsável quando fica concluída, venha a conclusão dele ou da aprovação de quem pediu.
  if (msg.status !== 'done' || !msg.responsavel) return;
  const task = store.state.tasks?.find((t) => t.id === msg.id);
  if (!task || task.test) return;
  creditar(store, msg.responsavel, {
    tipo: 'tarefa_concluida', id: task.id,
    propria: task.creatorId === task.assigneeId,
    idadeMs: task.createdAt ? agora - task.createdAt : null,
  }, deps, agora);
}

let montado = false;
export function mountRpg(app, deps) {
  const { requireCompany, refresh } = deps;
  // Uma vez por processo: o retrato e o ouvido valem para todas as empresas.
  if (!montado) {
    montado = true;
    snapshotHooks.push((store, a) => (joga(a) ? { rpg: rpgDoRetrato(store, a.id) } : null));
    hub.taps.push((companyId, msg) => ouvir(companyId, msg, { refresh }));
  }

  // A ficha de quem pede. Também a de um agente de IA da mesma empresa (`?id=`), para quem cuida dele;
  // a de outra pessoa não: o progresso é de cada um, e o retrato já mostra o nível de todos.
  app.get('/api/rpg', requireCompany, (req, res) => {
    const store = req.company;
    const pedido = req.query?.id ? String(req.query.id) : req.member.id;
    const alvo = store.getAgent(pedido);
    if (!joga(alvo)) return deps.bad(res, 'Personagem não encontrado', 404);
    if (alvo.id !== req.member.id && alvo.kind === 'human') return deps.bad(res, 'A ficha de outra pessoa é dela', 403);
    res.json(fichaCompleta(store, alvo.id));
  });
}
