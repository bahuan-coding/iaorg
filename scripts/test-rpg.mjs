// Teste das regras de RPG (sem rede externa: o servidor de teste escuta só em 127.0.0.1).
// Cobre: a tabela de experiência, a curva, títulos e equipamento, os tetos contra abuso, a simulação de um mês de
// três perfis (e de um ano, para o ritmo), e o servidor: avisos, retrato, subida de nível e GET /api/rpg.
// Uso: node scripts/test-rpg.mjs            (confere)
//      node scripts/test-rpg.mjs --simular  (também imprime a simulação em Markdown, para docs/rpg/SISTEMA.md)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-teste-rpg-'));
process.env.APP_SECRET ||= 'teste';

const R = await import('../public/rpg.js');
const S = await import('../server/rpg.js');
const { createCompany } = await import('../server/companies.js');
const { runtimeFor, snapshotHooks } = await import('../server/engine.js');
const express = (await import('express')).default;

let fail = 0;
const check = (label, ok) => { console.log(`${ok ? 'OK  ' : 'FALHOU'} ${label}`); if (!ok) fail++; };
const MIN = 60_000, H = 3600_000, DIA = 86_400_000;
// Segunda-feira, 7/12/2026, meia-noite de Brasília (03:00 UTC).
const T0 = Date.UTC(2026, 11, 7, 3, 0, 0);

// ---------------- 1. tabela e curva ----------------
check('xpDoEvento: pedido 2, canalização 1, agente 2, teste ok 3, push 4, PR 15, tarefa 30 (10 se própria)',
  R.xpDoEvento({ tipo: 'pedido' }) === 2 && ['pensando', 'lendo', 'buscando', 'editando', 'terminal', 'web'].every((t) => R.xpDoEvento({ tipo: t }) === 1)
  && R.xpDoEvento({ tipo: 'agente', paralelo: 5 }) === 2 && R.xpDoEvento({ tipo: 'teste', ok: true }) === 3 && R.xpDoEvento({ tipo: 'push' }) === 4
  && R.xpDoEvento({ tipo: 'pr' }) === 15 && R.xpDoEvento({ tipo: 'tarefa_concluida' }) === 30 && R.xpDoEvento({ tipo: 'tarefa_concluida', propria: true }) === 10);
check('nada de experiência sem trabalho: presença, ócio, reunião, bloqueio, nível, gesto, aplauso, teste falho, desconhecido',
  [...Object.keys(R.SEM_XP), 'apagar_tudo', undefined].every((t) => R.xpDoEvento({ tipo: t }) === 0) && R.xpDoEvento({ tipo: 'teste', ok: false }) === 0
  && R.xpDoEvento({ tipo: 'teste' }) === 0 && R.xpDoEvento(null) === 0);
check('commit sozinho: 3·√linhas (10 linhas = 9, 400 = 60, 2.500 = 150, acima de 2.500 não cresce)',
  R.xpDoCommit({ mais: 7, menos: 3 }) === 9 && R.xpDoCommit({ mais: 400 }) === 60 && R.xpDoCommit({ mais: 2500 }) === 150 && R.xpDoCommit({ mais: 900000 }) === 150);
check('commit vazio (merge) vale 0; sem linhas, o tamanho estima (p 10, m 100, g 500)', R.xpDoCommit({}) === 0 && R.xpDoCommit({ tamanho: 'p' }) === 9 && R.xpDoCommit({ tamanho: 'm' }) === 30 && R.xpDoCommit({ tamanho: 'g' }) === 67);
check('o tipo do commit não muda o valor: nenhuma classe vale mais', new Set(['feat', 'fix', 'refactor', 'perf', 'test', 'docs', 'chore'].map((tipo) => R.xpDoEvento({ tipo: 'commit', commit: { tipo, mais: 80 } }))).size === 1);
check('commit: maior vale mais, nunca o dobro por dobrar as linhas', [10, 50, 200, 800].every((n) => R.xpDoCommit({ mais: 2 * n }) > R.xpDoCommit({ mais: n }) && R.xpDoCommit({ mais: 2 * n }) < 2 * R.xpDoCommit({ mais: n })));
check('números estranhos no commit não quebram (negativos, texto, NaN)', R.xpDoCommit({ mais: -50, menos: 'x' }) === 0 && Number.isInteger(R.xpDoCommit({ mais: NaN })));

let curvaOk = true;
for (let n = 2; n <= R.NIVEL_MAX; n++) if (!(R.xpParaNivel(n) > R.xpParaNivel(n - 1)) || !(R.custoDoNivel(n) >= R.custoDoNivel(n - 1))) curvaOk = false;
check('curva: experiência total cresce, e cada nível custa pelo menos o anterior', curvaOk);
let nivelOk = true;
for (let n = 1; n <= R.NIVEL_MAX; n++) {
  const a = R.nivelDe(R.xpParaNivel(n)), b = R.nivelDe(R.xpParaNivel(n) - 1);
  if (a.nivel !== n || (n > 1 && b.nivel !== n - 1) || a.fracao < 0 || a.fracao > 1 || b.fracao < 0 || b.fracao > 1) nivelOk = false;
}
check('nivelDe: a fronteira de cada nível cai no lugar certo e a fração fica entre 0 e 1', nivelOk);
check('nivelDe: começa no 1, termina no 60, aceita lixo', R.nivelDe(0).nivel === 1 && R.nivelDe(-9).nivel === 1 && R.nivelDe('x').nivel === 1 && R.nivelDe(1e12).nivel === 60 && R.nivelDe(1e12).fracao === 1);
check('nivelDe devolve { nivel, xp, base, proximo, fracao }', (() => { const n = R.nivelDe(500); return n.nivel === 3 && n.xp === 500 && n.base === 350 && n.proximo === R.xpParaNivel(4) && n.fracao > 0 && n.fracao < 1; })());
check('títulos por faixa: 1 Novato, 10 Veterano, 30 Grão-Mestre, 60 Patrono', R.tituloDe(1) === 'Novato' && R.tituloDe(2) === 'Novato' && R.tituloDe(10) === 'Veterano' && R.tituloDe(29) === 'Mestre' && R.tituloDe(30) === 'Grão-Mestre' && R.tituloDe(60) === 'Patrono' && R.tituloDe(99) === 'Patrono' && R.tituloDe(0) === 'Novato');
const ordem = { capa: [null, 'curta', 'longa', 'manto'], elmo: [null, 'tiara', 'elmo', 'coroa'], aura: [null, 'brasa', 'chama', 'estrela'] };
let equipOk = true;
for (let n = 2; n <= 60; n++) {
  const a = R.equipamentoDe(n - 1), b = R.equipamentoDe(n);
  for (const k of Object.keys(ordem)) if (ordem[k].indexOf(b[k]) < ordem[k].indexOf(a[k]) || ordem[k].indexOf(b[k]) < 0) equipOk = false;
  if (b.faixa < a.faixa || !/^#[0-9a-f]{6}$/.test(b.cor)) equipOk = false;
}
check('equipamento: só se ganha peça, nunca se perde, e todo valor é conhecido', equipOk);
check('equipamento: nível 1 sem nada; 60 com manto, coroa e estrela', JSON.stringify(R.equipamentoDe(1)) === JSON.stringify({ capa: null, elmo: null, aura: null, cor: R.FAIXAS[0].cor, faixa: 0 }) && R.equipamentoDe(60).capa === 'manto' && R.equipamentoDe(60).elmo === 'coroa' && R.equipamentoDe(60).aura === 'estrela');
check('xpInicial: 10 por commit do histórico, até 600 commits (nível 10)', R.xpInicial({ feat: 3, fix: 9 }) === 120 && R.xpInicial({ feat: 1e6 }) === 6000 && R.xpInicial({}) === 0 && R.xpInicial(null) === 0 && R.xpInicial({ fix: -5, feat: 'x' }) === 0 && R.nivelDe(R.xpInicial({ feat: 1e6 })).nivel === 10);

// ---------------- 2. tetos ----------------
const f1 = R.novaFicha();
let x = 0;
for (let i = 0; i < 30; i++) x += R.ganhar(f1, { tipo: 'pedido' }, T0 + 10 * H + i * 1000);
check('pedido: 10 por hora (30 pedidos em 30 s dão 20)', x === 20 && f1.xp === 20);
check('pedido: na hora seguinte volta a contar', R.ganhar(f1, { tipo: 'pedido' }, T0 + 11 * H) === 2);
const f2 = R.novaFicha();
x = 0;
for (let i = 0; i < 600; i++) x += R.ganhar(f2, { tipo: ['lendo', 'editando', 'buscando'][i % 3] }, T0 + 10 * H + i * 6000); // um por 6 s, uma hora
check('canalização: um ponto a cada 5 minutos, não importa quantos eventos (600 em uma hora dão 12)', x === 12);
const f3 = R.novaFicha();
x = 0;
for (let i = 0; i < 60; i++) x += R.ganhar(f3, { tipo: 'teste', ok: true }, T0 + 10 * H + i * 30_000);
// (um a cada 2 minutos daria 15 em meia hora; o teto de 10 por hora segura antes: 10 testes = 30)
check('teste que passa: no máximo um a cada 2 minutos e 10 por hora (60 em 30 min dão 10 testes = 30)', x === 30 && f3.lim.ph.teste === 10);
const f4 = R.novaFicha();
R.ganhar(f4, { tipo: 'teste', ok: false }, T0 + 10 * H);
check('teste que falha: zero, mas a criatura surge', f4.xp === 0 && f4.criatura === true);
check('teste que passa vence a criatura: 3 + 8', R.ganhar(f4, { tipo: 'teste', ok: true }, T0 + 10 * H + 5 * MIN) === 11 && !f4.criatura);
R.ganhar(f4, { tipo: 'teste', ok: false }, T0 + 10 * H + 6 * MIN);
check('commit de correção também vence a criatura (9 do commit + 8)', R.ganhar(f4, { tipo: 'commit', commit: { tipo: 'fix', mais: 10 } }, T0 + 10 * H + 7 * MIN) === 9 + 8);
check('sem criatura viva, commit de correção não ganha bônus (o segundo commit de 10 linhas do dia vale 13 − 9 = 4)', R.ganhar(f4, { tipo: 'commit', commit: { tipo: 'fix', mais: 10 } }, T0 + 10 * H + 8 * MIN) === 4);
const f5 = R.novaFicha();
x = 0;
for (let i = 0; i < 20; i++) { R.ganhar(f5, { tipo: 'teste', ok: false }, T0 + 10 * H + i * 3 * MIN); x += R.ganhar(f5, { tipo: 'teste', ok: true }, T0 + 10 * H + i * 3 * MIN + MIN); }
check('criatura de propósito (falha, passa, falha…): bônus no máximo 3 por hora', R.FONTES.criatura.porHora === 3 && f5.lim.pd.criatura <= 12 && x <= 10 * 3 + 6 * 8 + 10 * 3);
const f6 = R.novaFicha();
x = 0;
for (let i = 0; i < 40; i++) x += R.ganhar(f6, { tipo: 'commit', commit: { tipo: 'feat', mais: 3 } }, T0 + 9 * H + i * MIN);
check('quarenta commits de 3 linhas valem o mesmo que um commit de 120 linhas (33): dividir não rende', x === R.xpDoCommit({ mais: 120 }) && x === 33);
const f7 = R.novaFicha();
x = 0;
for (let i = 0; i < 10; i++) x += R.ganhar(f7, { tipo: 'commit', commit: { tipo: 'feat', mais: 50_000 } }, T0 + 9 * H + i * MIN);
check('commits gigantes: no máximo 150 de commit por dia (código gerado em massa não sobe ninguém)', x === 150);
check('no dia seguinte (meia-noite de Brasília) o commit volta a contar', R.ganhar(f7, { tipo: 'commit', commit: { tipo: 'feat', mais: 50_000 } }, T0 + DIA + 1000) === 150 && R.ganhar(f6, { tipo: 'commit', commit: { mais: 3 } }, T0 + DIA - 1000) === 0);
const f8 = R.novaFicha();
const tarefa = (id, extra = {}, t = T0 + 10 * H) => R.ganhar(f8, { tipo: 'tarefa_concluida', id, idadeMs: 10 * MIN, ...extra }, t);
check('tarefa: 30, uma vez na vida (concluir de novo não conta)', tarefa('T1') === 30 && tarefa('T1', {}, T0 + 12 * H) === 0);
check('tarefa com menos de 2 minutos de vida não conta', tarefa('T2', { idadeMs: 90_000 }) === 0);
check('tarefa criada para si mesmo vale 10', tarefa('T3', { propria: true }) === 10);
x = 0;
for (let i = 0; i < 10; i++) x += tarefa(`L${i}`, {}, T0 + 13 * H + i * MIN);
check('tarefa: 4 por hora', x === 120);
const f9 = R.novaFicha();
for (let s = 0; s < 24 * 360; s++) { // um robô que manda tudo a cada 10 s, o dia inteiro
  const t = T0 + 2 * DIA + s * 10_000;
  for (const ev of [{ tipo: 'pedido' }, { tipo: 'editando' }, { tipo: 'agente' }, { tipo: 'teste', ok: s % 2 === 0 }, { tipo: 'commit', commit: { tipo: 'fix', mais: 9999 } }, { tipo: 'push' }, { tipo: 'pr' }, { tipo: 'tarefa_concluida', id: `R${s}`, idadeMs: H }]) R.ganhar(f9, ev, t);
}
check(`robô o dia inteiro: preso no teto diário de ${R.TETO_DIARIO}`, f9.xp === R.TETO_DIARIO && R.hojeDe(f9, T0 + 2 * DIA + 23 * H).xp === R.TETO_DIARIO);
check('hojeDe: zera no dia seguinte', R.hojeDe(f9, T0 + 3 * DIA + H).xp === 0);
const f9b = { ...R.novaFicha(), agente: true };
for (let s = 0; s < 24 * 360; s++) { const t = T0 + 2 * DIA + s * 10_000; for (const ev of [{ tipo: 'editando' }, { tipo: 'commit', commit: { tipo: 'fix', mais: 9999 } }, { tipo: 'tarefa_concluida', id: `A${s}`, idadeMs: H }]) R.ganhar(f9b, ev, t); }
check(`agente de IA o dia inteiro: preso no teto dele, de ${R.TETO_DIARIO_AGENTE} (trabalha sete dias por semana)`, f9b.xp === R.TETO_DIARIO_AGENTE && R.hojeDe(f9b, T0 + 2 * DIA + 23 * H).teto === R.TETO_DIARIO_AGENTE);
check('ganhar sem ficha ou sem evento não quebra', R.ganhar(null, { tipo: 'pedido' }) === 0 && R.ganhar(R.novaFicha(), null) === 0);

// ---------------- 3. simulação: um mês de três perfis, e o ritmo de um ano ----------------
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const entre = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const PERFIS = {
  pequenos: { nome: 'Muitos commits pequenos', dias: 'úteis', pedidos: [28, 40], commits: [10, 16], linhas: [4, 30], testes: [10, 16], falhas: [1, 3], push: [3, 5], prCada: 2, agentes: [2, 5], horasAtivas: 6 },
  grandes: { nome: 'Poucos commits grandes', dias: 'úteis', pedidos: [15, 25], commits: [1, 3], linhas: [200, 700], testes: [6, 10], falhas: [1, 3], push: [1, 2], prCada: 3, agentes: [4, 10], horasAtivas: 6 },
  agente: { nome: 'Agente de IA', dias: 'todos', tarefas: [5, 9] },
};
/** Eventos de um dia de um perfil, com horário (das 9h às 18h de Brasília; o agente, o dia inteiro). */
function diaDe(p, d, r) {
  const ini = T0 + d * DIA, evs = [];
  const semana = new Date(ini + 3 * H).getUTCDay(); // 0 domingo
  if (p.dias === 'úteis' && (semana === 0 || semana === 6)) return evs;
  if (p.tarefas) {
    const n = entre(r, ...p.tarefas);
    for (let i = 0; i < n; i++) evs.push([ini + Math.floor(r() * DIA), { tipo: 'tarefa_concluida', id: `d${d}t${i}`, idadeMs: entre(r, 5, 90) * MIN }]);
    return evs.sort((a, b) => a[0] - b[0]);
  }
  const em = () => ini + 9 * H + Math.floor(r() * 9 * H);
  // canalização: blocos de trabalho somando as horas ativas, um evento a cada 1 a 3 minutos
  let t = ini + 9 * H;
  for (let bloco = 0; bloco < p.horasAtivas; bloco++) {
    const fim = t + H;
    while (t < fim) { evs.push([t, { tipo: ['lendo', 'buscando', 'editando', 'terminal', 'pensando'][entre(r, 0, 4)] }]); t += entre(r, 1, 3) * MIN; }
    t += Math.floor(r() * 30 * MIN);
  }
  for (let i = entre(r, ...p.pedidos); i > 0; i--) evs.push([em(), { tipo: 'pedido' }]);
  for (let i = entre(r, ...p.agentes); i > 0; i--) evs.push([em(), { tipo: 'agente', paralelo: 1 }]);
  const falhas = entre(r, ...p.falhas);
  for (let i = entre(r, ...p.testes); i > 0; i--) evs.push([em(), { tipo: 'teste', ok: i > falhas }]);
  for (let i = entre(r, ...p.commits); i > 0; i--) evs.push([em(), { tipo: 'commit', commit: { tipo: r() < 0.3 ? 'fix' : 'feat', mais: entre(r, ...p.linhas), menos: entre(r, 0, 10) } }]);
  for (let i = entre(r, ...p.push); i > 0; i--) evs.push([em(), { tipo: 'push' }]);
  if (d % p.prCada === 0) evs.push([em(), { tipo: 'pr' }]);
  return evs.sort((a, b) => a[0] - b[0]);
}
function simular(perfil, dias, seed = 7) {
  const r = rng(seed), f = R.novaFicha(), linha = [];
  const porFonte = {};
  for (let d = 0; d < dias; d++) {
    for (const [t, ev] of diaDe(PERFIS[perfil], d, r)) {
      const antes = { ...(f.lim?.d === Math.floor((t - 3 * H) / DIA) ? f.lim.xd : {}) };
      R.ganhar(f, ev, t);
      for (const [k, v] of Object.entries(f.lim.xd)) porFonte[k] = (porFonte[k] || 0) + v - (antes[k] || 0);
    }
    linha.push(R.nivelDe(f.xp).nivel);
  }
  return { xp: f.xp, nivel: R.nivelDe(f.xp).nivel, linha, porFonte, primeiroDia: linha[0] };
}
const mes = Object.fromEntries(Object.keys(PERFIS).map((k) => [k, simular(k, 30)]));
const ano = Object.fromEntries(['pequenos', 'grandes'].map((k) => [k, simular(k, 365)]));
const quatro = simular('pequenos', 4 * 365);
check(`ritmo: nível 2 já no primeiro dia (pequenos ${mes.pequenos.primeiroDia}, grandes ${mes.grandes.primeiroDia}, agente ${mes.agente.primeiroDia})`, mes.pequenos.primeiroDia >= 2 && mes.grandes.primeiroDia >= 2 && mes.agente.primeiroDia >= 2);
check(`ritmo: perto do nível 10 em um mês (pequenos ${mes.pequenos.nivel}, grandes ${mes.grandes.nivel}, agente ${mes.agente.nivel})`, Object.values(mes).every((m) => m.nivel >= 8 && m.nivel <= 12));
check(`ritmo: perto do 30 em um ano (pequenos ${ano.pequenos.nivel}, grandes ${ano.grandes.nivel})`, Object.values(ano).every((m) => m.nivel >= 27 && m.nivel <= 34));
check(`ritmo: o 60 é para anos (quatro anos de trabalho normal: nível ${quatro.nivel})`, quatro.nivel < 60 && quatro.nivel >= 50);
check(`quem faz poucos commits grandes não é punido (${mes.grandes.xp} contra ${mes.pequenos.xp} de quem faz muitos pequenos)`, mes.grandes.xp >= 0.85 * mes.pequenos.xp);
check('na simulação, nenhum dia passa do teto', Object.values(mes).every((m) => m.xp <= 30 * R.TETO_DIARIO));

if (process.argv.includes('--simular')) {
  const fontes = Object.keys(R.FONTES);
  console.log('\n| Perfil | XP em 30 dias | Nível dia 1 | dia 7 | dia 14 | dia 30 | ' + fontes.join(' | ') + ' |');
  console.log('|---|---|---|---|---|---|' + fontes.map(() => '---').join('|') + '|');
  for (const [k, m] of Object.entries(mes)) console.log(`| ${PERFIS[k].nome} | ${m.xp} | ${m.linha[0]} | ${m.linha[6]} | ${m.linha[13]} | ${m.linha[29]} | ${fontes.map((f) => m.porFonte[f] || 0).join(' | ')} |`);
  console.log(`\nUm ano: pequenos ${ano.pequenos.nivel} (${ano.pequenos.xp} XP), grandes ${ano.grandes.nivel} (${ano.grandes.xp} XP). Quatro anos (pequenos): ${quatro.nivel}.`);
}

// ---------------- 4. o servidor ----------------
const store = createCompany('empresa-teste-rpg', 'Teste RPG');
store.state.agents.push(
  { id: 'ana', kind: 'human', userSub: 'sub-ana', appRole: 'owner', name: 'Ana', role: 'Dona', color: '#123456' },
  { id: 'beto', kind: 'human', userSub: 'sub-beto', appRole: 'member', name: 'Beto', role: 'Dev', color: '#654321' },
  { id: 'robo', kind: 'ai', name: 'Robô', role: 'Revisor', color: '#111111' },
  { id: 'cron', kind: 'function', name: 'Rotina', role: 'Automação', color: '#222222' },
);
// O estado que server/station.js guarda: o histórico (maior visto) mais os commits ao vivo.
store.state.estacoes = { ana: { commits: { fix: 10, feat: 2 } } };
let refreshes = 0;
const deps = { requireCompany: (req, res, next) => { req.company = store; req.member = store.getAgent(req.headers['x-membro']); return req.member ? next() : res.status(401).end(); },
  need: () => (q, r, n) => n(), refresh: () => { refreshes++; }, bad: (res, msg, code = 400) => res.status(code).json({ error: msg }), wrap: (fn) => fn };
const app = express();
app.use(express.json());
S.mountRpg(app, deps);
S.mountRpg(app, deps); // montar de novo não pode duplicar o ouvido nem o retrato
const servidor = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
const base = `http://127.0.0.1:${servidor.address().port}`;
const get = (quem, q = '') => fetch(`${base}/api/rpg${q}`, { headers: { 'x-membro': quem } }).then(async (r) => ({ status: r.status, corpo: await r.json() }));
const rt = runtimeFor(store);
const avisos = [];
const { hub } = await import('../server/engine.js');
hub.taps.push((companyId, msg) => { if (companyId === store.id && msg.type === 'rpg') avisos.push(msg); });
const estacao = (id, ev) => rt.emit({ type: 'estacao', id, estacao: { on: true, kind: ev.tipo, label: 'x' }, ev });

check('montar duas vezes não duplica o retrato', snapshotHooks.filter((fn) => { try { return 'rpg' in (fn(store, store.getAgent('robo')) || {}); } catch { return false; } }).length === 1);
estacao('ana', { tipo: 'sessao_inicio' });
check('primeiro aviso da Ana: histórico de 12 commits vira 120 de experiência inicial', store.state.rpg.ana.xp === 120 && store.state.rpg.ana.inicial === 120);
check('subida de nível avisa { type: rpg, id, nivel, titulo }', avisos.length === 1 && avisos[0].id === 'ana' && avisos[0].nivel === 2 && avisos[0].titulo === 'Novato');
check('subida de nível entra no diário de obra e pede retrato novo', store.state.events.some((e) => e.type === 'rpg' && /Ana chegou ao nível 2/.test(e.text)) && refreshes >= 1);
// um commit ao vivo: station.js soma na contagem antes de avisar
store.state.estacoes.ana.commits.feat = 3;
estacao('ana', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', arquivos: 3, mais: 90, menos: 10 } });
check('commit ao vivo conta pelo tamanho, sem contar de novo no histórico', store.state.rpg.ana.xp === 120 + 30 && store.state.rpg.ana.inicial === 120);
// a próxima sessão reenvia o histórico, que já inclui aquele commit: o máximo por tipo não muda
estacao('ana', { tipo: 'sessao_inicio' });
check('histórico reenviado não conta duas vezes', store.state.rpg.ana.xp === 150);
// histórico de outro repositório, maior: completa, só para cima
store.state.estacoes.ana.commits.docs = 30;
estacao('ana', { tipo: 'ativo' });
check('histórico maior completa a experiência inicial (só a diferença)', store.state.rpg.ana.inicial === 420 && store.state.rpg.ana.xp === 450);
store.state.estacoes.ana.commits.feat = 1e6;
estacao('ana', { tipo: 'ativo' });
check('histórico forjado fica no teto de 6.000 (nível 10)', store.state.rpg.ana.inicial === 6000 && R.nivelDe(store.state.rpg.ana.xp).nivel === 10);
// (a Ana passou pelo nível 3 com 450 de experiência, porque o 3 começa em 350: o pulo é do 3 ao 10)
check('pulo de vários níveis (do 3 ao 10) avisa uma vez, com o nível final', avisos.at(-1).nivel === 10 && avisos.at(-1).titulo === 'Veterano' && JSON.stringify(avisos.filter((a) => a.id === 'ana').map((a) => a.nivel)) === '[2,3,10]');
estacao('robo', { tipo: 'commit', commit: { tipo: 'feat', mais: 100 } });
check('aviso de estação com id de agente de IA é ignorado (agente não tem estação)', !store.state.rpg.robo);
rt.emit({ type: 'estacao', id: 'beto', estacao: null });
check('aviso de estação sem evento (desligou) não cria ficha', !store.state.rpg.beto);

// tarefas pelo motor de verdade
const t1 = rt.createTask({ title: 'Revisar contrato', assigneeId: 'robo', creatorId: 'ana' });
t1.createdAt -= 5 * MIN;
rt.updateTask(t1, { status: 'doing' }, 'robo');
check('tarefa em andamento não dá experiência', !store.state.rpg.robo?.xp);
rt.updateTask(t1, { status: 'done', result: 'ok' }, 'robo');
check('agente de IA ganha 30 pela tarefa concluída, e a ficha dele é de agente', store.state.rpg.robo.xp === 30 && store.state.rpg.robo.agente === true && !store.state.rpg.ana.agente);
rt.updateTask(t1, { status: 'doing' }, 'robo');
rt.updateTask(t1, { status: 'done' }, 'robo');
check('reabrir e concluir de novo não conta outra vez', store.state.rpg.robo.xp === 30);
const t2 = rt.createTask({ title: 'Rápida', assigneeId: 'robo', creatorId: 'ana' });
rt.updateTask(t2, { status: 'done' }, 'robo');
check('tarefa concluída na hora em que nasceu não conta', store.state.rpg.robo.xp === 30);
const t3 = rt.createTask({ title: 'Para mim', assigneeId: 'beto', creatorId: 'beto' });
t3.createdAt -= 5 * MIN;
rt.updateTask(t3, { status: 'done' }, 'beto');
check('pessoa que cria e conclui a própria tarefa ganha 10', store.state.rpg.beto.xp === 10);
const t4 = rt.createTask({ title: 'Travou', assigneeId: 'beto', creatorId: 'ana' });
t4.createdAt -= 5 * MIN;
rt.updateTask(t4, { status: 'blocked' }, 'beto');
check('tarefa bloqueada não dá experiência', store.state.rpg.beto.xp === 10);
const t5 = rt.createTask({ title: 'Teste do sistema', assigneeId: 'robo', creatorId: 'ana' });
t5.createdAt -= 5 * MIN; t5.test = true;
rt.updateTask(t5, { status: 'done' }, 'robo');
check('tarefa de teste do sistema não conta', store.state.rpg.robo.xp === 30);
const t6 = rt.createTask({ title: 'Rotina', assigneeId: 'cron', creatorId: 'ana' });
t6.createdAt -= 5 * MIN;
rt.updateTask(t6, { status: 'done' }, 'cron');
check('função (automação) não é personagem: não ganha', !store.state.rpg.cron);
const t7 = rt.createTask({ title: 'Aprovada', assigneeId: 'robo', creatorId: 'ana', status: 'review' });
t7.createdAt -= 5 * MIN;
rt.updateTask(t7, { status: 'done' }, 'ana');
check('concluída pela aprovação de quem pediu: conta para o responsável', store.state.rpg.robo.xp === 60 && store.state.rpg.ana.xp === 6030);

// retrato e ficha
const snap = rt.snapshot(store.getAgent('ana'));
const porId = Object.fromEntries(snap.agents.map((a) => [a.id, a]));
check('retrato: cada pessoa e agente traz rpg { nivel, fracao, titulo }', JSON.stringify(Object.keys(porId.ana.rpg)) === '["nivel","fracao","titulo"]' && porId.ana.rpg.nivel === 10 && porId.robo.rpg.nivel === 1 && porId.robo.rpg.fracao > 0 && porId.beto.rpg.titulo === 'Novato');
check('retrato: função não traz rpg', !('rpg' in porId.cron));
const minha = await get('ana');
check('GET /api/rpg: a ficha de quem pede', minha.status === 200 && minha.corpo.id === 'ana' && minha.corpo.nivel === 10 && minha.corpo.titulo === 'Veterano' && minha.corpo.equipamento.capa === 'longa' && minha.corpo.proximoTitulo === 'Veterano' && minha.corpo.inicial === 6000 && typeof minha.corpo.hoje.xp === 'number');
check('GET /api/rpg?id=robo: a ficha de um agente de IA da empresa', (await get('beto', '?id=robo')).corpo.xp === 60);
check('GET /api/rpg?id=ana pedido pelo Beto: 403 (a ficha de outra pessoa é dela)', (await get('beto', '?id=ana')).status === 403);
check('GET /api/rpg?id=cron: 404', (await get('ana', '?id=cron')).status === 404);
check('GET /api/rpg?id=ninguem: 404', (await get('ana', '?id=ninguem')).status === 404);
check('GET /api/rpg sem sessão: 401', (await fetch(`${base}/api/rpg`)).status === 401);
check('nenhuma rota escreve experiência', (await fetch(`${base}/api/rpg`, { method: 'POST', headers: { 'x-membro': 'ana', 'content-type': 'application/json' }, body: '{"xp":999999}' })).status === 404 && store.state.rpg.ana.xp === 6030);
check('ouvir: aviso de outra empresa ou de tipo desconhecido não quebra', (() => { try { S.ouvir('nao-existe', { type: 'estacao', id: 'x', ev: { tipo: 'pedido' } }); S.ouvir(store.id, { type: 'outro' }); S.ouvir(store.id, null); return true; } catch { return false; } })());

// rodada 4 da partida (o voto do júri): sem relógio escondido em public/rpg.js; sem a hora, nada entra e a ficha não muda
{
  const fonte = fs.readFileSync(new URL('../public/rpg.js', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
  const f = R.novaFicha(), antes = JSON.stringify(f);
  check('public/rpg.js sem Date.now nem new Date(): ganhar e hojeDe pedem a hora a quem chama',
    !/Date\.now|new Date\(\)|performance\.now/.test(fonte) && R.ganhar(f, { tipo: 'pedido' }) === 0 && JSON.stringify(f) === antes
    && R.hojeDe(f).xp === 0 && R.ganhar(f, { tipo: 'pedido' }, Date.UTC(2026, 11, 7, 13)) > 0 && R.hojeDe(f).xp === 0 && R.hojeDe(f, Date.UTC(2026, 11, 7, 14)).xp > 0);
}

servidor.close();
store.saveNow();
fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true });
console.log(fail ? `\n${fail} verificação(ões) falharam` : '\nTudo certo.');
process.exit(fail ? 1 : 0);
