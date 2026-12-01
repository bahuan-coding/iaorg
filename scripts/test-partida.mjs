// Teste das regras da partida da Arena (sem rede, sem navegador, sem servidor).
// Cada regra da tabela pública (REGRAS) tem um teste com nome; as 14 linhas da direção levam "linha N" no nome.
// No fim, o teste planta defeitos numa cópia do motor (mutantes) e confere que a bateria pega cada um.
// Uso: node scripts/test-partida.mjs            (tudo)
//      node scripts/test-partida.mjs --rapido   (sem os mutantes e com 2 000 sequências na propriedade)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAPIDO = process.argv.includes('--rapido');
const MIN = 60_000, H = 60 * MIN, DIA = 24 * H;
const T0 = Date.UTC(2026, 11, 7, 12); // segunda, 9h de Brasília

async function carregar(raiz) {
  const u = (f) => pathToFileURL(path.join(raiz, f)).href;
  return { M: await import(u('public/arena/partida/index.js')), S: await import(u('public/arena/partida/fonte-simulada.js')), G: await import(u('public/arena/partida/git.js')), T: await import(u('public/arena/partida/texto.js')) };
}

// ---------------------------------------------------------------------------------------------------------------
async function bateria({ M, S, G, T }, { silencioso = false, nSeq = 10_000, so = null } = {}) {
  let falhas = 0;
  const nomes = [];
  const check = (nome, ok) => {
    nomes.push(nome);
    if (!silencioso) console.log(`${ok ? 'OK  ' : 'FALHOU'} ${nome}`);
    if (!ok) falhas++;
  };
  const caso = (nome, fn) => {
    if (so && !so.some((s) => nome.startsWith(s))) return;
    let ok;
    try { ok = fn(); } catch (e) { ok = false; if (!silencioso) console.log('   erro:', e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e); }
    check(nome, !!ok);
  };

  // um pequeno roteiro: e(seg, quem, projeto, ev) → envelope; roda e devolve lances e partida
  const roteiro = (cfg = {}) => {
    const p = M.novaPartida({ inicioEm: T0, fuso: -180, objetivo: { id: 'o1' }, ...cfg });
    let seq = 0;
    const todos = [];
    const r = {
      p, todos,
      e(seg, quem, projeto, ev) { const ls = M.aplicar(p, { seq: ++seq, em: T0 + Math.round(seg * 1000), ...(quem ? { quem } : {}), ...(projeto ? { projeto } : {}), ev }); todos.push(...ls); return ls; },
      ate(seg) { const ls = M.avancar(p, T0 + Math.round(seg * 1000)); todos.push(...ls); return ls; },
      tipos(ls = todos) { return ls.map((l) => l.tipo); },
      ret() { return M.retrato(p); },
    };
    return r;
  };
  const so1 = (ls, tipo) => ls.filter((l) => l.tipo === tipo);

  // ---------------- a tabela da direção, linha a linha ----------------
  caso('linha 1: cada quem novo vira um herói, uma vez só, com a classe do histórico e o nível de carreira', () => {
    const r = roteiro({ herois: [{ quem: 'a', historico: { fix: 9, feat: 2 }, nivel: 4 }, { quem: 'b', historico: { feat: 1 } }] });
    const l1 = r.e(1, 'a', 'p1', { tipo: 'sessao_inicio' });
    r.e(2, 'a', 'p1', { tipo: 'lendo' }); r.e(3, 'a', 'p1', { tipo: 'pedido' });
    const l2 = r.e(4, 'b', 'p1', { tipo: 'editando' });
    const l3 = r.e(5, 'z', 'p1', { tipo: 'lendo' });
    const ret = r.ret();
    return so1(l1, 'heroi_entra')[0]?.classe === 'guardiao' && so1(l1, 'heroi_entra')[0]?.nivel === 4 && so1(r.todos, 'heroi_entra').length === 3
      && so1(l2, 'heroi_entra')[0]?.classe === 'aprendiz' && so1(l3, 'heroi_entra')[0]?.classe === 'aprendiz' && ret.herois.length === 3 && ret.herois.map((h) => h.id).join() === 'a,b,z';
  });
  caso('linha 2: o projeto vira rota; com 1, 3 e 7 projetos o mesmo projeto fica sempre na mesma rota', () => {
    // cada projeto recebe três commits espalhados no tempo, de heróis diferentes; guarda a rota de cada onda
    const rotas = (n) => { const r = roteiro(); const out = {}; let t = 0; for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const ls = r.e((t += 40), `h${i}`, `p${i}`, { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p' } }); for (const l of so1(ls, 'onda_sai')) (out[`p${i}`] ||= new Set()).add(l.rota); } return out; };
    const um = rotas(1), tres = rotas(3), sete = rotas(7);
    const fixa = (o) => Object.values(o).every((s) => s.size === 1);
    const r = roteiro(); r.e(1, 'a', null, { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p' } });
    return fixa(um) && fixa(tres) && fixa(sete) && [...um.p0][0] === 'meio' && [...tres.p1][0] === 'cima' && [...tres.p2][0] === 'baixo'
      && [...sete.p3][0] === 'meio' && [...sete.p4][0] === 'cima' && [...sete.p5][0] === 'baixo' && [...sete.p6][0] === 'meio' && so1(r.todos, 'onda_sai')[0].rota === 'meio';
  });
  caso('linha 3: commit vira onda; sete tipos e três tamanhos dão 21 ondas diferentes, cada uma na rota do projeto', () => {
    const r = roteiro({ projetos: ['pm', 'pc', 'pb'] });
    const vistos = new Set(); let t = 0, ok = true;
    for (const tipo of ['feat', 'fix', 'refactor', 'perf', 'test', 'docs', 'chore']) for (const tamanho of ['p', 'm', 'g']) {
      const proj = ['pm', 'pc', 'pb'][vistos.size % 3];
      const ls = so1(r.e((t += 40), `h${vistos.size}`, proj, { tipo: 'commit', commit: { tipo, tamanho } }), 'onda_sai');
      if (ls.length !== 1 || ls[0].tropa !== tipo || ls[0].tamanho !== tamanho || ls[0].rota !== ['meio', 'cima', 'baixo'][vistos.size % 3] || ls[0].n !== { p: 3, m: 5, g: 7 }[tamanho]) ok = false;
      vistos.add(`${ls[0]?.tropa}-${ls[0]?.tamanho}`);
    }
    return ok && vistos.size === 21;
  });
  caso('linha 4: teste que falha e tarefa travada fazem surgir tropas adversárias; falhar de novo reforça, até 6', () => {
    const r = roteiro();
    const a = so1(r.e(1, 'a', 'p', { tipo: 'teste', ok: false }), 'adversarias_surgem')[0];
    const forcas = []; for (let i = 0; i < 5; i++) forcas.push(so1(r.e(10 + i, 'a', 'p', { tipo: 'teste', ok: false }), 'adversarias_surgem')[0].forca);
    const b = so1(r.e(30, 'b', 'p', { tipo: 'tarefa_bloqueada', id: 't1' }), 'adversarias_surgem')[0];
    const ret = r.ret();
    return a.motivo === 'teste' && a.forca === 3 && a.rota === 'meio' && forcas.join() === '4,5,6,6,6' && b.motivo === 'trava' && b.forca === 3 && ret.rotas[1].adversarias.length === 2 && ret.placar.falhasAbertas === 2;
  });
  caso('linha 5: teste que passa e correção abatem as tropas daquela falha, e só elas', () => {
    const r = roteiro();
    r.e(1, 'a', 'p', { tipo: 'teste', ok: false }); r.e(2, 'b', 'p', { tipo: 'teste', ok: false }); r.e(3, 'a', 'q', { tipo: 'teste', ok: false });
    r.e(4, 'c', 'p', { tipo: 'tarefa_bloqueada', id: 'k' });
    const x = so1(r.e(10, 'a', 'p', { tipo: 'teste', ok: true }), 'adversarias_abatidas');
    const y = so1(r.e(20, 'b', 'p', { tipo: 'commit', commit: { tipo: 'fix', tamanho: 'p' } }), 'adversarias_abatidas');
    const z = so1(r.e(30, 'c', 'p', { tipo: 'tarefa_concluida', id: 'outra' }), 'adversarias_abatidas');
    const w = so1(r.e(40, 'c', 'p', { tipo: 'tarefa_destravada', id: 'k' }), 'adversarias_abatidas');
    const ret = r.ret();
    return x.length === 1 && x[0].heroi === 'a' && x[0].por === 'heroi' && x[0].rota === 'meio' && y.length === 1 && y[0].heroi === 'b' && z.length === 0 && w.length === 1 && w[0].motivo === 'trava'
      && ret.rotas[0].adversarias.length === 1 && ret.rotas[1].adversarias.length === 0;
  });
  caso('linha 6: pedido vira habilidade da família da intenção; épico é a suprema; sem assinatura, habilidade simples', () => {
    const r = roteiro();
    const hab = (ls) => ls.find((l) => l.tipo === 'habilidade' || l.tipo === 'suprema');
    const a = hab(r.e(1, 'a', 'p', { tipo: 'pedido', assinatura: { intencao: 'revisar', escala: 'media', energia: 0.7 } }));
    const b = hab(r.e(400, 'a', 'p', { tipo: 'pedido', assinatura: { intencao: 'consertar', escala: 'epica', energia: 1 } }));
    const c = hab(r.e(800, 'a', 'p', { tipo: 'pedido' }));
    const d = hab(r.e(1200, 'a', 'p', { tipo: 'pedido', assinatura: { intencao: 'inventada', escala: 'gigante', energia: 9 } }));
    return a.tipo === 'habilidade' && a.familia === 'revisar' && a.energia === 0.7 && b.tipo === 'suprema' && b.familia === 'consertar' && c.tipo === 'habilidade' && c.familia === 'simples' && d.familia === 'simples' && d.escala === 'pequena' && d.energia === 1;
  });
  caso('linha 7: subagentes viram de 1 a 12 invocações; o fim do turno e a estação desligada as desfazem', () => {
    const r = roteiro();
    const ns = [1, 5, 12, 40, 0, -3].map((n, i) => so1(r.e(1 + i, 'a', 'p', { tipo: 'agente', paralelo: n }), 'invocacao')[0].n);
    const fim = so1(r.e(10, 'a', 'p', { tipo: 'ocioso' }), 'invocacao')[0];
    r.e(20, 'a', 'p', { tipo: 'agente', paralelo: 3 });
    const sai = so1(r.e(30, 'a', 'p', { tipo: 'sessao_fim' }), 'invocacao')[0];
    return ns.join() === '1,5,12,12,1,1' && fim.n === 0 && sai.n === 0 && r.ret().herois[0].invocacoes === 0;
  });
  caso('linha 8: tarefa dá dano na próxima torre e marco a derruba; com 1 a 11 marcos (cinco tamanhos) as torres caem de fora para dentro', () => {
    let ok = true;
    for (const marcos of [1, 2, 3, 7, 11]) {
      const tarefas = marcos * 3;
      const r = roteiro({ objetivo: { id: 'o', marcos, tarefas } });
      const tiers = [];
      for (let i = 1; i <= tarefas; i++) {
        const ls = [...r.e(i * 200, 'a', 'p', { tipo: 'tarefa_concluida', id: `t${i}` }), ...r.ate(i * 200 + 150)]; // as quedas do marco vêm uma por vez
        for (const l of so1(ls, 'torre_cai')) tiers.push(+(r.p.torres.find((t) => t.id === l.torre).tier));
        const caidasAgora = r.p.torres.filter((t) => t.caida).length;
        const esperado = i >= tarefas ? 11 : Math.round((11 * Math.floor((i * marcos) / tarefas)) / marcos);
        if (caidasAgora !== esperado) ok = false;
        for (const t of r.p.torres) if (!t.caida && t.vida < 0.1 - 1e-9) ok = false;
      }
      for (let i = 1; i < tiers.length; i++) if (tiers[i] < tiers[i - 1]) ok = false;
      if (tiers.length !== 11) ok = false;
    }
    // sem plano: cada tarefa tira 25% e para em 10%; sem marco, nenhuma torre cai
    const r = roteiro();
    const vidas = []; for (let i = 0; i < 6; i++) vidas.push(so1(r.e(i * 10, 'a', 'p', { tipo: 'tarefa_concluida', id: `x${i}` }), 'torre_dano')[0].vida);
    return ok && vidas.join() === '0.75,0.5,0.25,0.1,0.1,0.1' && r.p.torres.every((t) => !t.caida);
  });
  caso('linha 8: a tarefa racha a torre da rota dela, e o marco derruba a mais danificada do anel de fora', () => {
    // plano de 44 tarefas e 2 marcos: cada tarefa tira 0,9 × 11 ÷ 44 = 0,225; o 1º marco vem na 22ª tarefa
    const r = roteiro({ projetos: ['pm', 'pc', 'pb'], objetivo: { id: 'o', marcos: 2, tarefas: 44 } });
    r.e(1, 'a', 'pm', { tipo: 'tarefa_concluida', id: 'm1' }); r.e(2, 'a', 'pm', { tipo: 'tarefa_concluida', id: 'm2' });
    r.e(3, 'b', 'pb', { tipo: 'tarefa_concluida', id: 'b1' });
    const danos = [], quedas = [];
    for (let i = 0; i < 19; i++) { const ls = [...r.e(10 + i * 120, 'c', 'pc', { tipo: 'tarefa_concluida', id: `c${i}` }), ...r.ate(10 + i * 120 + 100)]; danos.push(...so1(ls, 'torre_dano')); quedas.push(...so1(ls, 'torre_cai').map((l) => l.torre)); }
    const r2 = roteiro({ objetivo: { id: 'o', marcos: 11, tarefas: 11 } });
    const l2 = so1(r2.e(1, 'a', null, { tipo: 'tarefa_concluida', id: 't1' }), 'torre_cai');
    return danos.every((d) => d.torre === 'eles-cima-1') && danos.slice(0, 5).map((d) => d.vida).join() === '0.775,0.55,0.325,0.1,0.1'
      && quedas.join() === 'eles-cima-1,eles-meio-1,eles-baixo-1,eles-meio-2,eles-cima-2,eles-baixo-2' && l2[0]?.torre === 'eles-meio-1';
  });
  caso('linha 9: o Núcleo deles só cai com o objetivo em 100%, e a partida acaba em vitória; o nosso nunca cai', () => {
    const r = roteiro({ objetivo: { id: 'o', marcos: 3 } });
    r.e(1, 'a', 'p', { tipo: 'objetivo', id: 'o', marcos: 3, cumpridos: 2, progresso: 0.99 });
    const antes = r.ret().nucleos.eles.caido;
    const ls = [...r.e(2, null, null, { tipo: 'objetivo', id: 'o', progresso: 1, fim: 'vitoria' }), ...r.ate(200)];
    const depois = r.e(300, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat' } });
    return !antes && so1(ls, 'nucleo_cai')[0]?.lado === 'eles' && so1(ls, 'partida_fim')[0]?.resultado === 'vitoria' && r.ret().fim === 'vitoria' && r.ret().placar.torres === 11
      && depois.absorvido === 'partida encerrada' && r.ret().nucleos.nos.caido === false;
  });
  caso('linha 10: auditoria e incidente viram o Guardião do rio; dois abertos ocupam as duas covas; o terceiro espera', () => {
    const r = roteiro();
    const a = so1(r.e(1, null, null, { tipo: 'incidente', fase: 'abre', id: 'i1' }), 'guardiao_surge')[0];
    r.e(2, 'h', 'p', { tipo: 'lendo' });
    const b = so1(r.e(3, null, null, { tipo: 'incidente', fase: 'abre', id: 'i2' }), 'guardiao_surge')[0];
    const c = r.e(4, null, null, { tipo: 'auditoria', fase: 'abre', id: 'a1' });
    const ret = r.ret();
    const d = r.e(5, null, null, { tipo: 'incidente', fase: 'fecha', id: 'i1' });
    return a.tipo === 'guardiao_surge' && a.cova === 'nos' && b.cova === 'eles' && c.absorvido && ret.guardiaoEsperando === 1 && ret.guardiao[0].herois[0] === 'h'
      && so1(d, 'guardiao_vencido')[0]?.herois === 1 && so1(d, 'guardiao_surge')[0]?.motivo === 'auditoria' && so1(d, 'item')[0]?.item === 'lanterna-do-rio';
  });
  caso('linha 11: publicação que deu certo e que falhou geram lances diferentes', () => {
    const r = roteiro();
    const a = r.e(1, 'a', null, { tipo: 'publicacao', ok: true });
    const b = r.e(2, 'a', null, { tipo: 'publicacao', ok: false });
    return so1(a, 'mensageiro')[0].ok === true && so1(b, 'mensageiro')[0].ok === false && JSON.stringify(so1(a, 'mensageiro')[0]) !== JSON.stringify(so1(b, 'mensageiro')[0]) && r.ret().placar.publicacoes === 1;
  });
  caso('linha 12: a mana vai de 0 a 1 por dentro e vira uma de quatro faixas por fora', () => {
    const ri = roteiro(), rp = roteiro({ publica: true });
    const fx = [1, 0.8, 0.5, 0.36, 0.3, 0.01];
    const interna = fx.map((f, i) => so1(ri.e(i, null, null, { tipo: 'mana', fracao: f }), 'mana')[0]);
    const publica = fx.map((f, i) => so1(rp.e(i, null, null, { tipo: 'mana', fracao: f }), 'mana')[0]);
    return interna.every((l, i) => l && l.fracao === fx[i]) && publica.filter(Boolean).map((l) => l.faixa).join() === 'cheia,meia,baixa' && publica.every((l) => !l || l.fracao === undefined)
      && rp.ret().mana.fracao === undefined && rp.ret().mana.faixa === 'baixa' && M.faixaDaMana(0) === 'vazia';
  });
  caso('linha 13: três commits seguidos (até 15 min entre eles) abrem a sequência; ela cresce e fecha em lances', () => {
    const r = roteiro();
    const c = (s) => r.e(s, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p' } });
    c(0); c(600); const abre = so1(c(1200), 'sequencia')[0]; const cresce = so1(c(1800), 'sequencia')[0];
    const fecha = so1(r.ate(1800 + 15 * 60 + 2), 'sequencia')[0];
    const r2 = roteiro(); r2.e(0, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat' } }); r2.e(16 * 60, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat' } }); const nada = so1(r2.e(32 * 60, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat' } }), 'sequencia');
    return abre?.fase === 'abre' && abre.n === 3 && abre.de === 'commits' && cresce?.fase === 'cresce' && cresce.n === 4 && fecha?.fase === 'fecha' && fecha.n === 4 && nada.length === 0;
  });
  caso('linha 14: a hora da empresa faz o dia (6h às 18h) e a noite; a reprise usa a hora gravada', () => {
    const p = M.novaPartida({ inicioEm: Date.UTC(2026, 11, 7, 8, 59), fuso: -180 }); // 5:59 em Brasília
    const ls = M.avancar(p, Date.UTC(2026, 11, 8, 9, 30));
    const viradas = ls.filter((l) => l.tipo === 'dia' || l.tipo === 'noite').map((l) => `${l.tipo}@${new Date(l.em - 3 * H).toISOString().slice(11, 16)}`);
    const tokyo = M.novaPartida({ inicioEm: Date.UTC(2026, 11, 7, 8, 59), fuso: 540 });
    const lt = M.avancar(tokyo, Date.UTC(2026, 11, 7, 9, 30)).map((l) => l.tipo);
    // em Tóquio (UTC+9) o mesmo instante é 17:59: ainda é dia, e às 18:00 anoitece
    return viradas.join() === 'noite@05:59,dia@06:00,noite@18:00,dia@06:00' && ls.every((l) => l.causa === 'relogio') && lt.join() === 'dia,noite';
  });

  // ---------------- o que faltava ----------------
  caso('push: sem push nenhuma onda passa da travessia; o push faz cruzar as ondas do herói naquela rota', () => {
    const r = roteiro();
    r.e(0, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat' } }); r.e(40, 'b', 'p', { tipo: 'commit', commit: { tipo: 'fix' } }); r.e(80, 'a', 'q', { tipo: 'commit', commit: { tipo: 'docs' } });
    r.ate(3600);
    const antes = r.ret().rotas.flatMap((x) => x.ondas).every((o) => o.pos <= 0.46 + 1e-9 && o.estado === 'espera');
    const cruza = so1(r.e(3601, 'a', 'p', { tipo: 'push' }), 'onda_cruza')[0];
    r.ate(3700);
    const depois = r.ret();
    r.e(3790, 'c', 'p', { tipo: 'sessao_inicio' });
    const nada = r.e(3800, 'c', 'p', { tipo: 'push' });
    return antes && cruza?.ondas === 1 && cruza.rota === 'meio' && depois.rotas[1].cerco.ondas === 1 && depois.rotas[1].ondas.length === 1 && depois.rotas[1].ondas[0].heroi === 'b' && depois.rotas[0].ondas.length === 1 && nada.absorvido === 'push sem onda esperando';
  });
  caso('Pull Request: os cinco estados viram as fases do cerco; mesclado entrega, fechado recua sem dano', () => {
    const r = roteiro({ objetivo: { id: 'o', marcos: 4, tarefas: 8 } });
    r.e(0, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat' } }); r.e(1, 'a', 'p', { tipo: 'push' }); r.ate(200);
    const fases = ['aberto', 'revisao', 'aprovado', 'mesclado'].map((e, i) => so1(r.e(300 + i, 'a', 'p', { tipo: 'pr', estado: e }), 'cerco')[0]);
    r.e(400, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat' } }); r.e(401, 'a', 'p', { tipo: 'push' }); r.ate(600);
    const torresAntes = JSON.stringify(r.ret().torres);
    const fechado = so1(r.e(601, 'a', 'p', { tipo: 'pr', estado: 'fechado' }), 'cerco')[0];
    const ret = r.ret();
    return fases.map((f) => f.fase).join() === 'aberto,revisao,aprovado,mesclado' && fases[3].ondas === 1 && fechado.fase === 'fechado' && fechado.ondas === 1
      && JSON.stringify(ret.torres) === torresAntes && ret.placar.entregues === 1 && ret.placar.recuaram === 1 && ret.rotas[1].cerco.ondas === 0;
  });
  caso('CI: pendente não gera nada; vermelho faz surgir tropas; verde, a torre abate', () => {
    const r = roteiro();
    r.ate(0);
    const pend = r.e(1, null, 'p', { tipo: 'ci', fase: 'pendente' });
    const verm = so1(r.e(2, null, 'p', { tipo: 'ci', fase: 'fim', ok: false }), 'adversarias_surgem')[0];
    const verde = so1(r.e(3, null, 'p', { tipo: 'ci', fase: 'fim', ok: true }), 'adversarias_abatidas')[0];
    const nada = r.e(4, null, 'p', { tipo: 'ci', fase: 'fim', ok: true });
    return pend.length === 0 && pend.absorvido === 'ci pendente' && verm.motivo === 'ci' && verm.forca === 4 && verde.por === 'torre' && verde.motivo === 'ci' && nada.absorvido;
  });
  caso('desfeito: a onda recua e não conta mais para a sequência; a publicação desfeita faz o mensageiro voltar', () => {
    const r = roteiro();
    r.e(0, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat', ref: 'x1' } }); r.e(60, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat', ref: 'x2' } });
    const rec = so1(r.e(90, 'a', 'p', { tipo: 'desfeito', alvo: 'commit', ref: 'x2' }), 'onda_recua')[0];
    const semSeq = so1(r.e(120, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat', ref: 'x3' } }), 'sequencia');
    const comSeq = so1(r.e(180, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat', ref: 'x4' } }), 'sequencia');
    const volta = so1(r.e(200, null, null, { tipo: 'desfeito', alvo: 'publicacao' }), 'mensageiro')[0];
    return rec && rec.commits === 0 && semSeq.length === 0 && comSeq[0]?.n === 3 && volta.volta === true && r.ret().placar.recuaram === 1;
  });
  caso('frequentes: ler, buscar, escrever, terminal, web e pensar só geram heroi_trabalha, no máximo um a cada 5 min', () => {
    const r = roteiro();
    const tipos = ['lendo', 'buscando', 'editando', 'terminal', 'web', 'pensando'];
    for (let i = 0; i < 600; i++) r.e(i * 2, 'a', 'p', { tipo: tipos[i % 6] });
    const t = r.tipos().filter((x) => !['dia', 'noite', 'heroi_entra'].includes(x));
    // 20 min de eventos: a entrada às 0 s e um lance de trabalho aos 5, 10 e 15 min
    return t.length === 3 && t.every((x) => x === 'heroi_trabalha') && r.ret().herois[0].modo != null;
  });
  caso('entrar e sair: a estação liga e o herói entra; 3 min sem evento, descansa; 15 min, sai; desligar, sai na hora', () => {
    const r = roteiro();
    r.e(0, 'a', 'p', { tipo: 'sessao_inicio' });
    const ate2 = r.ate(179).filter((l) => l.tipo === 'heroi_descansa').length;
    const desc = so1(r.ate(181), 'heroi_descansa');
    const sai = so1(r.ate(15 * 60 + 1), 'heroi_sai');
    r.e(2000, 'b', 'p', { tipo: 'sessao_inicio' });
    const saiJa = so1(r.e(2010, 'b', 'p', { tipo: 'sessao_fim' }), 'heroi_sai');
    // pausa curta não tira o herói da rota: descansa onde está e volta de pé na mesma rota, sem entrar de novo
    const r2 = roteiro({ projetos: ['x', 'y'] });
    r2.e(0, 'c', 'y', { tipo: 'lendo' });
    const d2 = so1(r2.ate(200), 'heroi_descansa')[0];
    const rotaParado = r2.ret().herois[0].rota;
    const volta = r2.e(400, 'c', 'y', { tipo: 'editando' });
    return ate2 === 0 && desc.length === 1 && desc[0].causa === 1 && desc[0].onde === 'rota' && desc[0].rota === 'meio' && sai.length === 1 && saiJa.length === 1 && r.ret().herois.every((h) => h.estado === 'fora')
      && d2.onde === 'rota' && d2.rota === 'cima' && rotaParado === 'cima' && so1(volta, 'heroi_entra').length === 0 && so1(volta, 'heroi_trabalha')[0]?.rota === 'cima';
  });
  caso('reunião: só quem está na reunião vai à praça', () => {
    const r = roteiro();
    r.e(0, 'a', 'p', { tipo: 'lendo' }); r.e(1, 'b', 'p', { tipo: 'lendo' });
    const l = r.e(2, 'a', 'p', { tipo: 'reuniao' });
    const est = Object.fromEntries(r.ret().herois.map((h) => [h.id, h.estado]));
    const de = r.e(3, 'a', 'p', { tipo: 'reuniao' });
    const volta = r.e(10, 'a', 'p', { tipo: 'editando' });
    return so1(l, 'reuniao')[0].heroi === 'a' && est.a === 'reuniao' && est.b === 'trabalha' && de.absorvido && so1(volta, 'heroi_trabalha').length === 1;
  });
  caso('falha que fica aberta: pressão 1, 2 e 3 na nossa torre com 1 h, 4 h e 24 h; ao fechar, a pressão sai', () => {
    const r = roteiro();
    r.e(0, 'a', 'p', { tipo: 'teste', ok: false });
    const n = [r.ate(3599), r.ate(3601), r.ate(4 * 3600 + 1), r.ate(24 * 3600 + 1)].map((ls) => so1(ls, 'pressao').map((l) => l.nivel).join());
    const ls = r.e(24 * 3600 + 10, 'a', 'p', { tipo: 'teste', ok: true });
    const fecha = so1(ls, 'adversarias_abatidas')[0];
    // a pressão sai com o abate, no mesmo lance (um fato, um lance)
    return n.join('|') === '|1|2|3' && fecha.pressao === 0 && so1(ls, 'pressao').length === 0 && r.ret().rotas[1].pressao === 0 && r.ret().torres.every((t) => t.lado === 'eles');
  });
  caso('objetivo trocado: a partida termina em trégua, sem vencedor', () => {
    const r = roteiro();
    const ls = r.e(1, null, null, { tipo: 'objetivo', id: 'o1', fim: 'tregua' });
    return so1(ls, 'partida_fim')[0]?.resultado === 'tregua' && so1(ls, 'nucleo_cai').length === 0 && r.ret().fim === 'tregua' && !r.ret().nucleos.eles.caido;
  });
  caso('pausa: com a mana em zero, nenhuma habilidade nova e os heróis descansam; ao voltar, tudo segue', () => {
    const r = roteiro();
    r.e(0, 'a', 'p', { tipo: 'lendo' });
    const ab = r.e(1, null, null, { tipo: 'mana', fracao: 0 });
    const est = r.ret().herois[0].estado;
    const ped = r.e(2, 'a', 'p', { tipo: 'pedido', assinatura: { intencao: 'criar', escala: 'epica' } });
    const com = so1(r.e(3, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat' } }), 'onda_sai');
    const fe = r.e(4, null, null, { tipo: 'mana', fracao: 0.5 });
    const dep = r.e(5, 'a', 'p', { tipo: 'pedido' });
    const ex = r.e(6, null, null, { tipo: 'pausa', fase: 'abre' });
    return so1(ab, 'pausa')[0]?.fase === 'abre' && est === 'descansa' && ped.every((l) => l.tipo !== 'habilidade' && l.tipo !== 'suprema') && so1(ped, 'heroi_trabalha')[0]?.modo === 'pedido'
      && com.length === 1 && so1(fe, 'pausa')[0]?.fase === 'fecha' && so1(dep, 'habilidade').length === 1 && so1(ex, 'pausa').length === 1;
  });
  caso('itens: cada item tem o fato que o deu, uma vez por herói, e não há outro jeito de ganhar', () => {
    const r = roteiro({ objetivo: { id: 'o', marcos: 11, tarefas: 11 } });
    r.e(0, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat' } });
    const i1 = so1(r.e(1, 'a', 'p', { tipo: 'push' }), 'item'); r.ate(200);
    const i2 = so1(r.e(201, 'a', 'p', { tipo: 'pr', estado: 'mesclado' }), 'item');
    r.e(202, 'a', 'p', { tipo: 'teste', ok: false });
    const i3 = so1(r.e(203, 'a', 'p', { tipo: 'teste', ok: true }), 'item');
    const i4 = so1(r.e(204, 'a', 'p', { tipo: 'tarefa_concluida', id: 't' }), 'item');
    const i5 = so1(r.e(205, 'a', null, { tipo: 'publicacao', ok: true }), 'item');
    r.e(206, null, null, { tipo: 'incidente', fase: 'abre' }); r.e(207, 'a', 'p', { tipo: 'lendo' });
    const i6 = so1(r.e(208, null, null, { tipo: 'incidente', fase: 'fecha' }), 'item');
    r.e(300, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat' } });
    const de2 = so1(r.e(301, 'a', 'p', { tipo: 'push' }), 'item');
    const todos = so1(r.todos, 'item').map((l) => l.item);
    return [i1, i2, i3, i4, i5, i6].map((x) => x[0]?.item).join() === 'estandarte-da-travessia,selo-da-mescla,escudo-da-linha,pedra-da-torre,fogo-do-mensageiro,lanterna-do-rio'
      && de2.length === 0 && new Set(todos).size === todos.length && todos.every((i) => M.ITENS[i]);
  });
  caso('sem placar por pessoa: o retrato não tem contagem por herói, só o placar do time; sem abate de herói nem derrota', () => {
    const g = S.diaComprimido();
    const { partida, lances } = M.tocar(g);
    const ret = M.retrato(partida);
    const chaves = new Set(ret.herois.flatMap((h) => Object.keys(h)));
    const permitidas = ['id', 'agente', 'classe', 'nivel', 'estado', 'rota', 'modo', 'invocacoes', 'aura', 'sequencia', 'itens', 'conjunto'];
    const semPessoa = ret.rotas.every((r) => r.ondas.every((o) => Object.keys(o).every((k) => k !== 'contagem'))) && !JSON.stringify(ret.placar).includes('h-');
    return [...chaves].every((k) => permitidas.includes(k)) && semPessoa && !lances.some((l) => /abate.*heroi|heroi_cai|derrota/.test(l.tipo)) && Object.keys(ret.placar).join() === 'ondas,commits,cruzaram,entregues,recuaram,falhasAbertas,falhasFechadas,torres,publicacoes,guardioes'
      && ret.herois.every((h) => h.itens.length <= Object.keys(M.ITENS).length);
  });
  caso('agentes: o agente de IA ganha classe pelas tarefas que conclui; sem histórico, é aprendiz', () => {
    const r = roteiro({ herois: [{ quem: 'robo', agente: true }] });
    const ent = so1(r.e(0, 'robo', 'p', { tipo: 'lendo', agente: true }), 'heroi_entra')[0];
    const cl = [];
    for (let i = 0; i < 5; i++) cl.push(...so1(r.e(10 + i, 'robo', 'p', { tipo: 'tarefa_concluida', id: `t${i}`, tipo_tarefa: 'test', agente: true }), 'classe'));
    return ent.classe === 'aprendiz' && ent.agente === true && cl.length === 1 && cl[0].classe === 'sentinela';
  });
  caso('vários objetivos: um em curso, o novo espera na fila, em ordem, sem misturar torres', () => {
    const r = roteiro({ objetivo: { id: 'o1', marcos: 2 } });
    r.e(1, null, null, { tipo: 'objetivo', id: 'o2', marcos: 5, cumpridos: 4 }); r.e(2, null, null, { tipo: 'objetivo', id: 'o3' }); r.e(3, null, null, { tipo: 'objetivo', id: 'o2' });
    const ret = r.ret();
    return ret.objetivo.fila === 2 && r.p.fila.join() === 'o2,o3' && ret.placar.torres === 0 && ret.objetivo.marcos === 2;
  });
  caso('relógio: começa no objetivo e anda 1 para 1 com o tempo de verdade', () => {
    const r = roteiro(); r.ate(3723);
    const ret = r.ret();
    return ret.relogio.decorrido === 3723_000 && ret.relogio.escala === 1 && ret.relogio.inicio === T0 && ret.relogio.hora === 10 && ret.relogio.minuto === 2;
  });
  caso('fuso: a mesma gravação vista em dois fusos (Tóquio e São Paulo) dá o mesmo retrato e os mesmos lances', () => {
    const roda = (tz) => spawnSync(process.execPath, [path.join(RAIZ, 'scripts/simular-partida.mjs'), '--assinatura'], { env: { ...process.env, TZ: tz }, encoding: 'utf8' }).stdout.trim();
    const a = roda('Asia/Tokyo'), b = roda('America/Sao_Paulo'), c = roda('UTC');
    return /^[0-9a-f]{64}$/.test(a) && a === b && b === c;
  });
  caso('nível: de carreira, só sobe; nível igual ou menor não gera lance', () => {
    const r = roteiro({ herois: [{ quem: 'a', nivel: 5 }] });
    r.e(0, 'a', 'p', { tipo: 'lendo' });
    const a = r.e(1, 'a', null, { tipo: 'nivel', nivel: 4 }), b = r.e(2, 'a', null, { tipo: 'nivel', nivel: 7 }), c = r.e(3, 'a', null, { tipo: 'nivel', nivel: 99 });
    return a.absorvido && so1(b, 'nivel')[0].nivel === 7 && so1(c, 'nivel')[0].nivel === 60 && r.ret().herois[0].nivel === 60;
  });
  caso('classe: vale o tipo mais frequente nos últimos 30 commits e não fica trocando a cada commit', () => {
    const r = roteiro({ herois: [{ quem: 'a', historico: { fix: 20 } }] });
    const trocas = [];
    let t = 0;
    for (let i = 0; i < 40; i++) trocas.push(...so1(r.e((t += 40), 'a', 'p', { tipo: 'commit', commit: { tipo: i % 2 ? 'feat' : 'fix' } }), 'classe'));
    for (let i = 0; i < 12; i++) trocas.push(...so1(r.e((t += 40), 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat' } }), 'classe'));
    return trocas.length === 1 && trocas[0].classe === 'arquimago';
  });
  caso('encontro: as tropas adversárias seguram as nossas ondas e só caem com a falha fechada; depois a onda segue ao cerco', () => {
    const r = roteiro();
    r.e(0, 'a', 'p', { tipo: 'teste', ok: false });
    r.e(1, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat' } }); r.e(2, 'a', 'p', { tipo: 'push' });
    r.ate(3000);
    const meio = r.ret().rotas[1];
    const segura = meio.ondas.length === 1 && meio.ondas[0].estado === 'choque' && meio.adversarias[0].estado === 'choque' && meio.cerco.ondas === 0 && meio.ondas[0].pos < meio.adversarias[0].pos;
    r.e(3001, 'a', 'p', { tipo: 'teste', ok: true }); r.ate(3200);
    const depois = r.ret().rotas[1];
    return segura && depois.adversarias.length === 0 && depois.cerco.ondas === 1 && depois.ondas.length === 0;
  });
  caso('onda chega: a onda que cruzou entra no cerco no compasso de 30 s; o cerco mostra até 5 ondas e as outras o engrossam', () => {
    const r = roteiro();
    for (let i = 0; i < 7; i++) { r.e(i * 100, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p', ref: `k${i}` } }); r.e(i * 100 + 1, 'a', 'p', { tipo: 'push' }); }
    r.ate(1200);
    const ch = so1(r.todos, 'onda_chega');
    const ret = r.ret().rotas[1].cerco;
    const pr = so1(r.e(1300, 'a', 'p', { tipo: 'pr', estado: 'mesclado' }), 'cerco')[0];
    // duas ondas que chegam no mesmo compasso viram um lance só
    const r2 = roteiro();
    r2.e(0, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat' } }); r2.e(1, 'b', 'p', { tipo: 'commit', commit: { tipo: 'fix' } }); r2.e(2, 'a', 'p', { tipo: 'push' }); r2.e(3, 'b', 'p', { tipo: 'push' }); r2.ate(300);
    const ch2 = so1(r2.todos, 'onda_chega');
    return ch.length === 7 && ch.every((l) => l.em % 30_000 === 0 && l.rota === 'meio') && ch.map((l) => l.cerco).join() === '1,2,3,4,5,5,5' && ch.filter((l) => l.engrossa).length === 2
      && ret.ondas === 5 && ret.commits === 7 && ret.tropas > 15 && pr.ondas === 5 && pr.commits === 7 && r.ret().placar.entregues === 7 && ch2.length === 1 && ch2[0].ondas === 2 && ch2[0].cerco === 2;
  });
  caso('trabalho longo: o pedido que segue em andamento vira um lance, uma vez por pedido e no máximo um a cada 5 min; o fim do turno o fecha', () => {
    const r = roteiro();
    r.e(0, 'a', 'p', { tipo: 'pedido', assinatura: { intencao: 'criar', escala: 'media' } });
    const antes = [60, 200, 280].flatMap((s) => r.e(s, 'a', 'p', { tipo: 'lendo' }));
    const lg = r.e(330, 'a', 'p', { tipo: 'lendo' });
    const depois = [400, 700, 1000].flatMap((s) => r.e(s, 'a', 'p', { tipo: 'editando' }));
    // pedido novo: o lance dele só vem 5 min depois dele (e, portanto, 5 min ou mais depois do anterior)
    r.e(1010, 'a', 'p', { tipo: 'pedido', assinatura: { intencao: 'revisar' } });
    r.e(1150, 'a', 'p', { tipo: 'lendo' });
    const cedo = r.e(1300, 'a', 'p', { tipo: 'lendo' }); const tarde = r.e(1320, 'a', 'p', { tipo: 'lendo' });
    // turno que acaba antes de 5 min: nada
    const r2 = roteiro();
    r2.e(0, 'b', 'p', { tipo: 'pedido' }); r2.e(250, 'b', 'p', { tipo: 'ocioso' }); const fechado = r2.e(400, 'b', 'p', { tipo: 'lendo' });
    const l = so1(lg, 'trabalho_longo')[0];
    return so1(antes, 'trabalho_longo').length === 0 && l?.familia === 'criar' && l.minutos === 5 && l.pedido === 1 && l.causa === 5 && so1(lg, 'heroi_trabalha').length === 0
      && so1(depois, 'trabalho_longo').length === 0 && so1(cedo, 'trabalho_longo').length === 0 && so1(tarde, 'trabalho_longo')[0]?.familia === 'revisar'
      && so1(fechado, 'trabalho_longo').length === 0 && so1(r2.todos, 'trabalho_longo').length === 0;
  });
  caso('quedas: as torres de um marco caem uma por vez, de fora para dentro, 8 s entre uma e outra, e o Núcleo por último', () => {
    const r = roteiro({ objetivo: { id: 'o', tarefas: 1 } });
    r.e(10, 'a', 'p', { tipo: 'tarefa_concluida', id: 't' }); r.ate(200);
    const q = r.todos.filter((l) => l.tipo === 'torre_cai' || l.tipo === 'nucleo_cai');
    const tiers = q.filter((l) => l.tipo === 'torre_cai').map((l) => r.p.torres.find((t) => t.id === l.torre).tier);
    const passos = q.slice(1).map((l, i) => l.em - q[i].em);
    // a tarefa que racha uma torre enquanto o marco derruba muda qual cai (a escolha é na hora da queda)
    const r2 = roteiro({ projetos: ['pm', 'pc', 'pb'], objetivo: { id: 'o', marcos: 3, tarefas: 6 } });
    r2.e(0, 'a', 'pm', { tipo: 'tarefa_concluida', id: 'x1' }); r2.e(10, 'a', 'pm', { tipo: 'tarefa_concluida', id: 'x2' });
    r2.e(30, 'b', 'pb', { tipo: 'tarefa_concluida', id: 'x3' }); r2.ate(100);
    const q2 = so1(r2.todos, 'torre_cai');
    return q.length === 12 && q.at(-1).tipo === 'nucleo_cai' && passos.every((d) => d === 8000) && tiers.every((x, i) => i === 0 || x >= tiers[i - 1]) && q[0].em === T0 + 10_000
      && q2.length === 4 && q2.map((l) => l.em - q2[0].em).join() === '0,8000,16000,24000' && q2[3].torre === 'eles-baixo-2';
  });
  caso('texto: a partida em texto mostra o título da classe (Baluarte), nunca o id, e tem frase para todo lance', () => {
    const frases = [S.dezMinutos(), S.diaComprimido()].flatMap((g) => M.tocar(g, g.envelopes.at(-1).em + 20 * MIN).lances.map((l) => [l, T.frase(l)]));
    const entra = T.frase({ tipo: 'heroi_entra', heroi: 'v1', classe: 'guardiao', nivel: 4, rota: 'meio' });
    const classe = T.frase({ tipo: 'classe', heroi: 'v1', classe: 'guardiao' });
    return entra.includes('Baluarte') && classe.endsWith('Baluarte') && T.tituloDaClasse('arquimago') === 'Arquimago' && T.tituloDaClasse('aprendiz') === 'Aprendiz'
      && frases.every(([, f]) => !/\bguardiao\b/.test(f) && !f.startsWith('{')) && M.LANCES.every((t) => frases.some(([l]) => l.tipo === t) || t === 'pressao');
  });
  caso('densidade: dez commits em um minuto geram no máximo 3 ondas, sem perder a contagem', () => {
    const r = roteiro();
    for (let i = 0; i < 10; i++) r.e(i * 6, 'a', 'p', { tipo: 'commit', commit: { tipo: i < 7 ? 'fix' : 'feat', tamanho: i === 5 ? 'g' : 'p' } });
    r.ate(200);
    const ondas = so1(r.todos, 'onda_sai');
    return ondas.length <= 3 && ondas.reduce((s, o) => s + o.commits, 0) === 10 && ondas.some((o) => o.tamanho === 'g') && ondas.every((o) => o.tropa === 'fix' || o.tropa === 'feat');
  });
  caso('rajada: três pedidos em 3 min acendem a aura no terceiro; 3 min sem pedido a apagam', () => {
    const r = roteiro();
    const a = so1(r.e(0, 'a', 'p', { tipo: 'pedido' }), 'sequencia').length + so1(r.e(60, 'a', 'p', { tipo: 'pedido' }), 'sequencia').length;
    const b = so1(r.e(120, 'a', 'p', { tipo: 'pedido' }), 'sequencia')[0];
    const aura = r.ret().herois[0].aura;
    const c = so1(r.ate(120 + 181), 'sequencia')[0];
    return a === 0 && b?.fase === 'abre' && b.de === 'pedidos' && aura === true && c?.fase === 'fecha' && r.ret().herois[0].aura === false;
  });
  caso('conjunto: as quatro habilidades são as intenções mais usadas; perfis opostos têm conjuntos diferentes e o conjunto não troca a cada pedido', () => {
    const r = roteiro();
    const pede = (q, i, s) => r.e(s, q, 'p', { tipo: 'pedido', assinatura: { intencao: i, escala: 'pequena' } });
    let s = 0;
    for (let k = 0; k < 10; k++) for (const i of ['consertar', 'consertar', 'revisar', 'melhorar', 'explorar']) pede('a', i, (s += 200));
    for (let k = 0; k < 10; k++) for (const i of ['criar', 'criar', 'planejar', 'explorar', 'ensinar']) pede('b', i, (s += 200));
    const ret = r.ret(); const A = ret.herois.find((h) => h.id === 'a').conjunto, B = ret.herois.find((h) => h.id === 'b').conjunto;
    const antes = A.join();
    pede('a', 'lancar', (s += 200));
    return A[0] === 'consertar' && B[0] === 'criar' && A.join() !== B.join() && A.length === 4 && r.ret().herois.find((h) => h.id === 'a').conjunto.join() === antes;
  });
  caso('torcida: a mesma gravação com e sem aplausos e marcas dá o mesmo estado de partida', () => {
    const g = S.dezMinutos();
    const sem = { ...g, envelopes: g.envelopes.filter((e) => !['aplauso', 'marca'].includes(e.ev.tipo)) };
    const a = M.tocar(g), b = M.tocar(sem);
    return g.envelopes.length > sem.envelopes.length && JSON.stringify(a.partida) === JSON.stringify(b.partida);
  });
  caso('abuso: envelope repetido é ignorado; tarefa conta uma vez; mil gestos não mudam a partida; campos estranhos são aparados', () => {
    const p = M.novaPartida({ inicioEm: T0, objetivo: { id: 'o', tarefas: 4 } });
    const env = { seq: 5, em: T0 + 1000, quem: 'a', projeto: 'p', ev: { tipo: 'commit', commit: { tipo: 'feat' } } };
    const a = M.aplicar(p, env), b = M.aplicar(p, env), c = M.aplicar(p, { ...env, seq: 4 });
    M.aplicar(p, { seq: 6, em: T0 + 2000, quem: 'a', ev: { tipo: 'tarefa_concluida', id: 'x' } });
    const d = M.aplicar(p, { seq: 7, em: T0 + 3000, quem: 'a', ev: { tipo: 'tarefa_concluida', id: 'x' } });
    const antes = JSON.stringify(p);
    for (let i = 0; i < 1000; i++) M.aplicar(p, { seq: 8 + i, em: T0 + 3000, quem: 'a', ev: { tipo: 'gesto', gesto: 'comemorar' } });
    const so = JSON.parse(JSON.stringify(p)); so.ultimoSeq = JSON.parse(antes).ultimoSeq;
    const e = M.aplicar(p, { seq: 5000, em: T0 + 4000, quem: 'x'.repeat(5000), projeto: { mal: 1 }, ev: { tipo: 'agente', paralelo: 1e9 } });
    return a.length > 0 && b.length === 0 && b.absorvido && c.absorvido && d.absorvido === 'tarefa já contada' && JSON.stringify(so) === antes && so1(e, 'invocacao')[0].n === 12 && so1(e, 'invocacao')[0].heroi.length === 40;
  });
  caso('versão: uma gravação toca igual depois que uma versão nova das regras existir; a da versão 1 toca com as regras da versão 1', () => {
    const g = S.dezMinutos();
    const fim = g.envelopes.at(-1).em + 20 * MIN;
    const antes = JSON.stringify(M.tocar(g, fim).lances);
    M.VERSOES[3] = Object.freeze({ ...M.VERSOES[2], CADENCIA: 5000, TROPAS: { p: 1, m: 2, g: 3 } });
    const depois = JSON.stringify(M.tocar(g, fim).lances);
    const v3 = JSON.stringify(M.tocar({ ...g, regras: 3 }, fim).lances);
    delete M.VERSOES[3];
    // a versão 1: sem onda que chega, sem trabalho longo, descanso na fonte e as torres do marco no mesmo instante
    const v1 = M.tocar({ ...g, regras: 1 }, fim).lances;
    const quedas1 = so1(v1, 'torre_cai'), quedas2 = so1(JSON.parse(antes), 'torre_cai');
    const mesmoInstante = (q) => q.some((a, i) => i > 0 && a.em === q[i - 1].em);
    return g.regras === M.VERSAO_REGRAS && M.VERSAO_REGRAS === 2 && antes === depois && v3 !== antes && JSON.parse(v3).some((l) => l.tipo === 'onda_sai' && l.n <= 3)
      && !v1.some((l) => l.tipo === 'onda_chega' || l.tipo === 'trabalho_longo') && so1(v1, 'heroi_descansa').every((l) => l.onde === 'fonte')
      && mesmoInstante(quedas1) && !mesmoInstante(quedas2) && quedas1.length === quedas2.length;
  });

  // ---------------- determinismo, gravação, fontes ----------------
  caso('determinismo: a mesma gravação, tocada duas vezes, dá o mesmo estado byte a byte (e passa por arquivo)', () => {
    const g = S.diaComprimido();
    const a = M.tocar(g), b = M.tocar(JSON.parse(JSON.stringify(g)));
    const arq = path.join(os.tmpdir(), `partida-${process.pid}.json`);
    fs.writeFileSync(arq, JSON.stringify(g)); const c = M.tocar(JSON.parse(fs.readFileSync(arq, 'utf8'))); fs.rmSync(arq);
    const h = (x) => crypto.createHash('sha256').update(JSON.stringify(x.partida)).update(JSON.stringify(x.lances)).digest('hex');
    const g2 = S.diaComprimido();
    return h(a) === h(b) && h(b) === h(c) && JSON.stringify(g) === JSON.stringify(g2) && g.formato === 'iaorg-arena-gravacao' && g.regras === M.VERSAO_REGRAS && g.planta === 'arena-tres-rotas';
  });
  caso('determinismo: o código das regras não usa Math.random, Date.now nem new Date', () => {
    const fonte = ['motor.js', 'regras.js', 'index.js', 'fonte-simulada.js', 'git.js'].map((f) => fs.readFileSync(path.join(RAIZ, 'public/arena/partida', f), 'utf8').replace(/\/\/.*$/gm, '')).join('\n');
    return !/Math\.random|Date\.now|performance\.now|new Date\(\)/.test(fonte.replace(/new Date\(meiaNoite \+ 12 \* H\)|new Date\(mn \+ 12 \* H\)/g, ''));
  });
  caso('simulação marcada: todo envelope da fonte simulada leva sim e o retrato diz simulação', () => {
    const gs = [S.dezMinutos(), S.diaComprimido(), S.simularTime({ dias: 2 })];
    return gs.every((g) => g.simulacao === true && g.envelopes.every((e) => e.sim === true) && M.retrato(M.tocar(g).partida).simulacao === true);
  });
  caso('a fonte simulada: o dia comprimido gera todos os tipos de lance; a partida curta, todos menos a pressão (que pede 1 h)', () => {
    const t = (g) => new Set(M.tocar(g, g.envelopes.at(-1).em + 20 * MIN).lances.map((l) => l.tipo));
    const dia = t(S.diaComprimido()), curta = t(S.dezMinutos());
    return M.LANCES.every((x) => dia.has(x)) && M.LANCES.filter((x) => !curta.has(x)).join() === 'pressao';
  });
  caso('cinco minutos e cinco semanas: objetivos de 3 e de 300 tarefas derrubam as torres em ordem e fecham no Núcleo', () => {
    const roda = (tarefas, passo) => {
      const r = roteiro({ objetivo: { id: 'o', tarefas } });
      for (let i = 1; i <= tarefas; i++) r.e(i * passo, 'a', 'p', { tipo: 'tarefa_concluida', id: `t${i}` });
      r.ate(tarefas * passo + 600);
      const quedas = so1(r.todos, 'torre_cai').map((l) => r.p.torres.find((t) => t.id === l.torre).tier);
      return quedas.length === 11 && quedas.every((x, i) => i === 0 || x >= quedas[i - 1]) && r.ret().fim === 'vitoria' && so1(r.todos, 'nucleo_cai').length === 1;
    };
    return roda(3, 100) && roda(300, 35 * 24 * 36 / 3);
  });
  caso('memória: cinco semanas do time cabem num estado de menos de 64 kB', () => {
    const g = S.simularTime({ dias: 35, semente: 9 });
    const { partida } = M.tocar(g);
    return JSON.stringify(partida).length < 64 * 1024;
  });
  caso('perfis opostos com o mesmo volume dão partidas diferentes (classe, conjunto e tamanho das ondas)', () => {
    const g = S.simularTime({ dias: 5, semente: 4 });
    const { partida, lances } = M.tocar(g);
    const ret = M.retrato(partida);
    const a = ret.herois.find((h) => h.id === 'h-pequenos'), b = ret.herois.find((h) => h.id === 'h-grandes');
    const tam = (q) => so1(lances, 'onda_sai').filter((l) => l.heroi === q).map((l) => l.tamanho);
    const grandes = tam('h-grandes'), pequenos = tam('h-pequenos');
    return a.classe !== b.classe && a.conjunto[0] !== b.conjunto[0] && grandes.filter((x) => x === 'g').length > grandes.length / 2 && pequenos.filter((x) => x === 'p').length > pequenos.length / 2;
  });
  caso('git: o histórico vira commits, PR mesclado, desfeito e um push deduzido por leva, com quem opaco', () => {
    const texto = [
      '@@aaaa1111aaaa1111aaaa1111aaaa1111aaaa1111|1764590000|ana@x.com||feat(arena): mapa novo', '120\t10\tpublic/arena/mapa.js', '3\t0\tdocs/a.md', '',
      '@@bbbb2222bbbb2222bbbb2222bbbb2222bbbb2222|1764590600|ana@x.com|aaaa|fix: corrige rio', '4\t2\tpublic/arena/agua.js', '',
      '@@cccc3333cccc3333cccc3333cccc3333cccc3333|1764591200|beto@x.com|bbbb|Revert "fix: corrige rio"', '2\t4\tpublic/arena/agua.js', '',
      '@@dddd4444dddd4444dddd4444dddd4444dddd4444|1764600000|beto@x.com|cccc eeee|Merge pull request #7 from x/y', '',
      '@@ffff5555ffff5555ffff5555ffff5555ffff5555|1764620000|ana@x.com|dddd|docs: guia', '30\t0\tdocs/guia.md', '',
    ].join('\n');
    const commits = G.lerGitLog(texto);
    const { envelopes, mapa } = G.gitParaEnvelopes(commits, { reverte: { cccc3333cccc3333cccc3333cccc3333cccc3333: 'bbbb2222bbbb2222bbbb2222bbbb2222bbbb2222' } });
    const t = envelopes.map((e) => e.ev.tipo + (e.ev.commit ? ':' + e.ev.commit.tipo : '') + (e.ev.deduzido ? '*' : ''));
    const quem = new Set(envelopes.map((e) => e.quem));
    // o push deduzido fica no fim da leva da Ana (1 s depois do último commit dela), antes do revert do Beto
    return t.join() === 'commit:feat,commit:fix,push*,desfeito,pr,commit:docs,push*' && envelopes[0].projeto === 'public' && [...quem].every((q) => /^g[0-9a-z]+$/.test(q)) && quem.size === 2
      && !JSON.stringify(envelopes).includes('@') && mapa[1] === 'aaaa1111aa' && envelopes[3].ev.ref === 'bbbb2222bbbb';
  });
  caso('evento desconhecido e lixo nunca quebram', () => {
    const p = M.novaPartida({});
    const lixo = [null, undefined, 3, 'x', {}, { seq: 1 }, { seq: 2, ev: null }, { seq: 3, ev: { tipo: 'apagar_tudo' } }, { seq: 4, quem: 'a', ev: { tipo: 'commit', commit: 'x' } },
      { seq: 5, quem: 'a', ev: { tipo: 'teste' } }, { seq: 6, ev: { tipo: 'objetivo', progresso: 'muito' } }, { seq: 7, ev: { tipo: 'mana', fracao: 'x' } }, { seq: 8, ev: { tipo: 'incidente' } }, { seq: 'nove', ev: {} }];
    try { for (const l of lixo) M.aplicar(p, l); M.avancar(p, 'amanhã'); M.retrato(p); M.avancar(null, 1); return true; } catch { return false; }
  });

  // ---------------- a verdade: propriedade em milhares de sequências ----------------
  caso(`verdade (propriedade, ${nSeq} sequências): todo lance tem um evento de trabalho por trás e nenhum evento coberto some sem motivo escrito`, () => {
    const R = S.aleatorio(2026);
    const TIPOS_EV = ['sessao_inicio', 'sessao_fim', 'ativo', 'ocioso', 'lendo', 'editando', 'pedido', 'agente', 'teste', 'teste', 'commit', 'commit', 'commit', 'push', 'pr', 'ci', 'tarefa_concluida',
      'tarefa_bloqueada', 'tarefa_destravada', 'reuniao', 'gesto', 'nivel', 'publicacao', 'incidente', 'auditoria', 'mana', 'objetivo', 'desfeito', 'chamado', 'aplauso', 'xyz'];
    const FECHA = new Set(['teste', 'commit', 'ci', 'tarefa_concluida', 'tarefa_destravada']);
    const MOTIVOS = ['envelope inválido', 'seq repetido ou fora de ordem', 'partida encerrada', 'ci pendente', 'ci verde sem tropas de CI', 'ci sem resultado', 'evento sem herói', 'tipo desconhecido',
      'sessao_fim de quem nunca entrou', 'gesto de quem não está na partida', 'nível não sobe', 'gesto desconhecido', 'já fora', 'herói já em campo', 'ocioso sem invocações', 'já na praça',
      'teste sem resultado', 'frequente: o herói já trabalha ali', 'push sem onda esperando', 'desfeito sem onda nesta partida', 'tarefa já contada', 'fim de outro objetivo', 'objetivo novo na fila',
      'objetivo sem mudança', 'commit entra na próxima onda (cadência do quartel)', 'Guardião já aberto', 'as duas covas ocupadas: espera a vez', 'fechou antes de surgir', 'nenhum Guardião aberto', 'fase desconhecida', 'mana sem fração', 'mana sem mudar a faixa', 'pausa sem mudança', 'vitória a caminho: as torres já caem', 'a queda entra na contagem do marco'];
    let ok = true, nLances = 0, nAbs = 0;
    const erro = (m) => { if (ok && !silencioso) console.log('   ', m); ok = false; };
    for (let s = 0; s < nSeq && ok; s++) {
      const p = M.novaPartida({ inicioEm: T0, fuso: -180, objetivo: { id: 'o', marcos: R.entre(0, 5), tarefas: R.entre(0, 8) }, publica: R.chance(0.5) });
      const porSeq = new Map();
      let t = T0;
      const n = R.entre(5, 40);
      for (let i = 1; i <= n; i++) {
        t += R.entre(0, 3) === 0 ? R.entre(0, 5) * 1000 : R.entre(1, 40) * 60_000;
        const tipo = R.um(TIPOS_EV);
        const ev = { tipo };
        if (tipo === 'teste') ev.ok = R.chance(0.5);
        if (tipo === 'commit') ev.commit = { tipo: R.um(['feat', 'fix', 'docs', 'chore']), tamanho: R.um(['p', 'm', 'g']), ref: `r${R.entre(0, 6)}` };
        if (tipo === 'pr') ev.estado = R.um(['aberto', 'revisao', 'aprovado', 'mesclado', 'fechado']);
        if (tipo === 'ci') { ev.fase = R.um(['pendente', 'fim']); ev.ok = R.chance(0.5); }
        if (tipo.startsWith('tarefa')) ev.id = `k${R.entre(0, 4)}`;
        if (tipo === 'incidente' || tipo === 'auditoria') { ev.fase = R.um(['abre', 'fecha']); ev.id = `g${R.entre(0, 2)}`; }
        if (tipo === 'mana') ev.fracao = R.um([0, 0.2, 0.5, 0.9]);
        if (tipo === 'objetivo') Object.assign(ev, R.chance(0.2) ? { fim: R.um(['tregua', 'vitoria']) } : { progresso: R() , cumpridos: R.entre(0, 5) });
        if (tipo === 'desfeito') { ev.alvo = R.um(['commit', 'publicacao']); ev.ref = `r${R.entre(0, 6)}`; }
        if (tipo === 'nivel') ev.nivel = R.entre(1, 9);
        if (tipo === 'gesto') ev.gesto = 'acenar';
        if (tipo === 'agente') ev.paralelo = R.entre(1, 15);
        if (tipo === 'publicacao') ev.ok = R.chance(0.7);
        const env = { seq: R.chance(0.03) ? i - 1 : i, em: t, quem: R.chance(0.9) ? `h${R.entre(0, 3)}` : undefined, projeto: R.chance(0.8) ? `p${R.entre(0, 4)}` : undefined, ev };
        // aplauso e marca são de quem assiste: ficam fora da ordem dos fatos (não gastam seq nem mudam a partida)
        const efeito = tipo === 'aplauso' || tipo === 'marca';
        if (!efeito) porSeq.set(env.seq, porSeq.get(env.seq) || env);
        const ls = M.aplicar(p, env);
        if (efeito) { if (ls.length !== 1 || ls[0].tipo !== tipo) erro('a torcida gerou mais que o efeito'); continue; }
        const proprios = ls.filter((l) => l.causa === env.seq && l.em === Math.max(env.em, l.em));
        if (!ls.some((l) => l.causa === env.seq) && !MOTIVOS.includes(ls.absorvido)) erro(`evento ${tipo} sumiu sem motivo escrito: ${ls.absorvido}`);
        if (ls.absorvido) nAbs++;
        for (const l of ls) {
          nLances++;
          if (!M.LANCES.includes(l.tipo)) erro(`lance fora do vocabulário: ${l.tipo}`);
          if (l.causa === 'relogio') { if (l.tipo !== 'dia' && l.tipo !== 'noite') erro(`só dia e noite nascem do relógio: ${l.tipo}`); continue; }
          const e = porSeq.get(l.causa);
          if (!e) { erro(`lance sem evento: ${JSON.stringify(l)}`); continue; }
          if (l.tipo === 'adversarias_abatidas' && !FECHA.has(e.ev.tipo)) erro(`tropa abatida sem fechamento: ${e.ev.tipo}`);
          if (l.tipo === 'adversarias_surgem' && !['teste', 'ci', 'tarefa_bloqueada'].includes(e.ev.tipo)) erro(`tropa adversária sem falha: ${e.ev.tipo}`);
          if ((l.tipo === 'torre_cai' || l.tipo === 'torre_dano') && !['tarefa_concluida', 'objetivo'].includes(e.ev.tipo)) erro(`torre sem tarefa ou objetivo: ${e.ev.tipo}`);
          if (l.tipo === 'onda_sai' && e.ev.tipo !== 'commit') erro('onda sem commit');
          if (l.tipo === 'nucleo_cai' && (l.lado !== 'eles' || !['tarefa_concluida', 'objetivo'].includes(e.ev.tipo))) erro('Núcleo caiu sem objetivo cumprido');
          if (l.tipo === 'onda_recua' && e.ev.tipo !== 'desfeito') erro('onda recuou sem desfeito');
          if (l.tipo === 'onda_chega' && e.ev.tipo !== 'commit') erro('onda chegou sem commit');
          if (l.tipo === 'trabalho_longo' && (!['lendo', 'editando', 'teste'].includes(e.ev.tipo) || porSeq.get(l.pedido)?.ev.tipo !== 'pedido' || porSeq.get(l.pedido)?.quem !== e.quem)) erro('trabalho longo sem pedido aberto');
          if ((l.tipo === 'habilidade' || l.tipo === 'suprema') && e.ev.tipo !== 'pedido') erro('habilidade sem pedido');
          if (l.em < e.em) erro('lance antes do fato');
          if (p.publica && l.tipo === 'mana' && l.fracao !== undefined) erro('fração da mana na pública');
        }
        void proprios;
      }
      const tail = M.avancar(p, t + 30 * 3600_000);
      for (const l of tail) if (l.causa !== 'relogio' && !porSeq.get(l.causa)) erro(`lance de tempo sem evento: ${JSON.stringify(l)}`);
      const r = M.retrato(p);
      if (r.nucleos.nos.caido || r.torres.some((x) => x.lado !== 'eles')) erro('o nosso lado caiu');
      if (r.fim && !['vitoria', 'tregua'].includes(r.fim)) erro('resultado inválido');
    }
    if (!silencioso) console.log(`    (${nLances} lances conferidos, ${nAbs} eventos absorvidos com motivo escrito)`);
    return ok;
  });

  // ---------------- a tabela pública sai do código ----------------
  caso('tabela pública: docs/arena/PARTIDA.md começa exatamente pelo que REGRAS gera, e toda regra tem teste com nome', () => {
    const doc = fs.readFileSync(path.join(RAIZ, 'docs/arena/PARTIDA.md'), 'utf8');
    const gerado = M.documento();
    const semTeste = M.REGRAS.filter((r) => !nomes.some((n) => n.startsWith(r.teste)));
    if (semTeste.length && !silencioso) console.log('    regras sem teste:', semTeste.map((r) => r.id).join(', '));
    const linhas = new Set(M.REGRAS.filter((r) => r.linha).map((r) => r.linha));
    // cabe numa linha: nenhuma regra traz fórmula (ela fica no exemplo), e as duas da linha 8 são curtas
    const formula = M.REGRAS.filter((r) => /[×÷]|round\(|\d\/\d/.test(r.regra)).map((r) => r.id);
    const linha8 = M.REGRAS.filter((r) => r.linha === 8);
    if (formula.length && !silencioso) console.log('    regra com fórmula:', formula.join(', '));
    return doc.startsWith(gerado) && (so ? true : semTeste.length === 0) && linhas.size === 14 && M.REGRAS.every((r) => !r.regra.includes('\n') && r.regra.length < 240)
      && !formula.length && linha8.length === 2 && linha8.every((r) => r.regra.length <= 120);
  });
  return { falhas, nomes };
}

// ---------------------------------------------------------------------------------------------------------------
const real = await carregar(RAIZ);
const { falhas } = await bateria(real, { nSeq: RAPIDO ? 2000 : 10_000 });

// os testes antigos do RPG continuam passando (o nível de carreira vem dali)
const rpg = spawnSync(process.execPath, [path.join(RAIZ, 'scripts/test-rpg.mjs')], { encoding: 'utf8' });
const rpgOk = rpg.status === 0;
console.log(`${rpgOk ? 'OK  ' : 'FALHOU'} nível de carreira: scripts/test-rpg.mjs passa inteiro (${(rpg.stdout.match(/^OK /gm) || []).length} verificações)`);

// ---------------- defeitos plantados: a bateria tem que pegar cada um ----------------
let mutFalhas = 0;
if (!RAPIDO) {
  const MUTANTES = [
    ['push ignorado: a onda cruza o rio sem push', 'if (!o.cruzou) return P.ESPERA_RIO;', 'if (false) return P.ESPERA_RIO;'],
    ['torre de dentro antes da de fora', 'const tier = Math.min(...de.map((t) => t.tier));', 'const tier = Math.max(...de.map((t) => t.tier));'],
    ['teste que passa abate a falha de outro herói', "f.rota === r && f.motivo === 'teste' && f.heroi === h.id, 'heroi', h, seq, em, out)) return null;", "f.rota === r && f.motivo === 'teste', 'heroi', h, seq, em, out)) return null;"],
    ['pedido épico vira habilidade comum', "escala === 'epica' ? 'suprema'", "escala === 'epiquissima' ? 'suprema'"],
    ['descanso com o dobro do tempo do contrato', "else if (h.estado !== 'descansa' && t > h.ultimo + P.OCIO) {", "else if (h.estado !== 'descansa' && t > h.ultimo + 2 * P.OCIO) {"],
    ['envelope repetido aceito', '(p.ultimoSeq != null && seq <= p.ultimoSeq)', '(p.ultimoSeq != null && seq < p.ultimoSeq)'],
    ['lance de enfeite: descansar abate tropas', "out.push({ tipo: 'heroi_descansa', em: t, causa: h.causaUltimo, heroi: h.id, rota: ROTAS[h.rota], onde });", "out.push({ tipo: 'heroi_descansa', em: t, causa: h.causaUltimo, heroi: h.id, rota: ROTAS[h.rota], onde }); out.push({ tipo: 'adversarias_abatidas', em: t, causa: h.causaUltimo, rota: 'meio', por: 'torre', n: 1 });"],
    ['torres do marco caem todas juntas', 'const quando = P.INTERVALO_QUEDA > 0 && p.ultimaQueda != null ? Math.max(em, p.ultimaQueda + P.INTERVALO_QUEDA) : em;', 'const quando = em;'],
    ['cerco sem teto', 'const engrossa = c.ondas >= P.TETO_CERCO;', 'const engrossa = false;'],
    ['trabalho longo a cada evento', 'if (!L || !a || a.longo || p.pausa || em - a.em < L.depois) return null;', 'if (!L || !a || p.pausa) return null;'],
    ['descanso volta à fonte', "const onde = h.estado === 'reuniao' ? 'praca' : P.DESCANSO;", "const onde = h.estado === 'reuniao' ? 'praca' : 'fonte';"],
    ['fração da mana vaza na pública', "out.push(p.publica ? { tipo: 'mana', em, causa: seq, faixa: faixaDaMana(f) } :", "out.push(false ? { tipo: 'mana', em, causa: seq, faixa: faixaDaMana(f) } :"],
    ['sorteio sem semente', 'const onda = { id: p.proximoId++,', 'const onda = { id: p.proximoId++ + Math.floor(Math.random() * 1000),'],
    ['nosso Núcleo pode cair (pressão derruba)', "      p.pressao[r] = nivel;", "      p.pressao[r] = nivel; if (nivel >= 1) p.nucleo.nos.caido = true;"],
  ];
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-mutantes-'));
  console.log(`\nDefeitos plantados (${MUTANTES.length}), cada um numa cópia do motor:`);
  for (const [i, [nome, de, para]] of MUTANTES.entries()) {
    const dir = path.join(base, `m${i}`);
    fs.mkdirSync(path.join(dir, 'public/arena/partida'), { recursive: true });
    for (const f of fs.readdirSync(path.join(RAIZ, 'public/arena/partida'))) fs.copyFileSync(path.join(RAIZ, 'public/arena/partida', f), path.join(dir, 'public/arena/partida', f));
    for (const f of ['arquetipos.js', 'rpg.js']) fs.copyFileSync(path.join(RAIZ, 'public', f), path.join(dir, 'public', f));
    fs.mkdirSync(path.join(dir, 'docs/arena'), { recursive: true });
    const arq = path.join(dir, 'public/arena/partida/motor.js');
    const src = fs.readFileSync(arq, 'utf8');
    if (!src.includes(de)) { console.log(`FALHOU mutante "${nome}": o trecho não existe mais no motor`); mutFalhas++; continue; }
    fs.writeFileSync(arq, src.replace(de, para));
    const mod = await carregar(dir);
    const { falhas: f } = await bateria(mod, { silencioso: true, nSeq: 300, so: ['linha', 'push', 'Pull', 'CI', 'desfeito', 'frequentes', 'entrar', 'falha', 'pausa', 'itens', 'encontro', 'abuso', 'determinismo: a mesma', 'verdade', 'sem placar', 'torcida', 'onda chega', 'trabalho longo', 'quedas'] });
    console.log(`${f > 0 ? 'OK  ' : 'FALHOU'} mutante pego: ${nome} (${f} teste(s) acusaram)`);
    if (!f) mutFalhas++;
  }
  fs.rmSync(base, { recursive: true, force: true });
}

const total = falhas + (rpgOk ? 0 : 1) + mutFalhas;
console.log(total ? `\n${total} verificação(ões) falharam` : '\nTudo certo.');
process.exit(total ? 1 : 0);
