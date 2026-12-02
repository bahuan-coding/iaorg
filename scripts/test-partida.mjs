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
  return { M: await import(u('public/arena/partida/index.js')), S: await import(u('public/arena/partida/fonte-simulada.js')), G: await import(u('public/arena/partida/git.js')), T: await import(u('public/arena/partida/texto.js')), A: await import(u('public/arquetipos.js')) };
}

// ---------------------------------------------------------------------------------------------------------------
async function bateria({ M, S, G, T, A }, { silencioso = false, nSeq = 10_000, so = null } = {}) {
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
  caso('linha 4: teste que falha e tarefa travada fazem surgir tropas adversárias; falhar de novo reforça, até 6 (versões 2 e 3)', () => [2, 3].every((v) => {
    const r = roteiro({ versao: v });
    const a = so1(r.e(1, 'a', 'p', { tipo: 'teste', ok: false }), 'adversarias_surgem')[0];
    const forcas = []; for (let i = 0; i < 5; i++) forcas.push(so1(r.e(30 + i * 20, 'a', 'p', { tipo: 'teste', ok: false }), 'adversarias_surgem')[0].forca);
    const b = so1(r.e(200, 'b', 'p', { tipo: 'tarefa_bloqueada', id: 't1' }), 'adversarias_surgem')[0];
    const ret = r.ret();
    return a.motivo === 'teste' && a.forca === 3 && a.rota === 'meio' && forcas.join() === '4,5,6,6,6' && b.motivo === 'trava' && b.forca === 3 && ret.rotas[1].adversarias.length === 2 && ret.placar.falhasAbertas === 2;
  }));
  caso('linha 5: teste que passa e correção abatem as tropas daquela falha, e só elas', () => {
    const r = roteiro();
    r.e(1, 'a', 'p', { tipo: 'teste', ok: false }); r.e(2, 'b', 'p', { tipo: 'teste', ok: false }); r.e(3, 'a', 'q', { tipo: 'teste', ok: false });
    r.e(4, 'c', 'p', { tipo: 'tarefa_bloqueada', id: 'k' });
    const x = so1(r.e(10, 'a', 'p', { tipo: 'teste', ok: true }), 'adversarias_abatidas');
    r.e(15, 'd', 'p', { tipo: 'teste', ok: false }); // a falha do d fica: o fix do b não é dele
    const y = so1(r.e(20, 'b', 'p', { tipo: 'commit', commit: { tipo: 'fix', tamanho: 'p' } }), 'adversarias_abatidas');
    const z = so1(r.e(30, 'c', 'p', { tipo: 'tarefa_concluida', id: 'outra' }), 'adversarias_abatidas');
    const w = so1(r.e(40, 'c', 'p', { tipo: 'tarefa_destravada', id: 'k' }), 'adversarias_abatidas');
    const ret = r.ret();
    return x.length === 1 && x[0].heroi === 'a' && x[0].por === 'heroi' && x[0].rota === 'meio' && y.length === 1 && y[0].heroi === 'b' && z.length === 0 && w.length === 1 && w[0].motivo === 'trava'
      && ret.rotas[0].adversarias.length === 1 && ret.rotas[1].adversarias.length === 1 && r.p.falhas.some((f) => f.heroi === 'd');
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
  caso('linha 7: subagentes viram de 1 a 12 invocações; o fim do turno e a estação desligada as desfazem (versões 2 e 3)', () => [2, 3].every((v) => {
    const r = roteiro({ versao: v });
    const ns = [1, 5, 12, 40, 0, -3].map((n, i) => so1(r.e(1 + i * 15, 'a', 'p', { tipo: 'agente', paralelo: n }), 'invocacao')[0].n);
    const fim = so1(r.e(100, 'a', 'p', { tipo: 'ocioso' }), 'invocacao')[0];
    r.e(120, 'a', 'p', { tipo: 'agente', paralelo: 3 });
    const sai = so1(r.e(130, 'a', 'p', { tipo: 'sessao_fim' }), 'invocacao')[0];
    return ns.join() === '1,5,12,12,1,1' && fim.n === 0 && sai.n === 0 && r.ret().herois[0].invocacoes === 0;
  }));
  // uma onda nossa no cerco de cada rota (a versão 3 derruba torre só onde houve trabalho)
  const ondasNasTresRotas = (r, s0 = 0) => {
    for (const [i, pj] of ['pm', 'pc', 'pb'].entries()) { r.e(s0 + i * 2, `o${i}`, pj, { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p', ref: `w${s0}-${i}` } }); r.e(s0 + i * 2 + 1, `o${i}`, pj, { tipo: 'push' }); }
    r.ate(s0 + 300);
  };
  caso('linha 8: a tarefa racha e o marco informado derruba; com 1 a 11 marcos (cinco tamanhos) as torres caem de fora para dentro em cada rota, e a tarefa nunca derruba', () => {
    let ok = true;
    for (const marcos of [1, 2, 3, 7, 11]) {
      const r = roteiro({ projetos: ['pm', 'pc', 'pb'], objetivo: { id: 'o', marcos, tarefas: marcos * 3 } });
      ondasNasTresRotas(r);
      const tiers = { cima: [], meio: [], baixo: [], nucleo: [] };
      for (let k = 1; k <= marcos; k++) {
        r.e(400 + k * 300, 'a', 'pm', { tipo: 'tarefa_concluida', id: `t${k}` });
        if (r.p.placar.torres !== Math.round((11 * (k - 1)) / marcos) && k > 1) ok = false; // a tarefa sozinha não derruba
        const ev = k === marcos ? { tipo: 'objetivo', id: 'o', marcos, cumpridos: k, progresso: 1, fim: 'vitoria' } : { tipo: 'objetivo', id: 'o', marcos, cumpridos: k };
        const ls = [...r.e(400 + k * 300 + 1, null, null, ev), ...r.ate(400 + k * 300 + 200)];
        for (const l of so1(ls, 'torre_cai')) tiers[l.rota].push(r.p.torres.find((t) => t.id === l.torre).tier);
        const esperado = k === marcos ? 11 : Math.round((11 * k) / marcos);
        if (r.p.placar.torres !== esperado) ok = false;
      }
      if (!['cima', 'meio', 'baixo'].every((x) => tiers[x].join() === '1,2,3') || r.p.fim !== 'vitoria') ok = false;
    }
    // sem plano: cada tarefa tira 25% e para em 10%; dali em diante a tarefa é trabalho do herói; sem marco, nenhuma torre cai
    const r = roteiro();
    const ls = []; for (let i = 0; i < 6; i++) ls.push(...r.e(i * 15, 'a', 'p', { tipo: 'tarefa_concluida', id: `x${i}` }));
    return ok && so1(ls, 'torre_dano').map((l) => l.vida).join() === '0.75,0.5,0.25,0.1' && so1(ls, 'heroi_trabalha').filter((l) => l.modo === 'tarefa').length === 2 && r.p.torres.every((t) => !t.caida);
  });
  caso('linha 8 (versão 2, histórico): tarefa dá dano na próxima torre e marco a derruba; com 1 a 11 marcos (cinco tamanhos) as torres caem de fora para dentro', () => {
    let ok = true;
    for (const marcos of [1, 2, 3, 7, 11]) {
      const tarefas = marcos * 3;
      const r = roteiro({ versao: 2, objetivo: { id: 'o', marcos, tarefas } });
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
    const r = roteiro({ versao: 2 });
    const vidas = []; for (let i = 0; i < 6; i++) vidas.push(so1(r.e(i * 10, 'a', 'p', { tipo: 'tarefa_concluida', id: `x${i}` }), 'torre_dano')[0].vida);
    return ok && vidas.join() === '0.75,0.5,0.25,0.1,0.1,0.1' && r.p.torres.every((t) => !t.caida);
  });
  caso('linha 8: a tarefa racha a torre da rota dela, e o marco informado derruba a mais rachada do anel de fora', () => {
    // plano de 44 tarefas: cada tarefa tira 0,9 × 11 ÷ 44 = 0,225 da torre de fora da rota dela, e para em 10%
    const r = roteiro({ projetos: ['pm', 'pc', 'pb'], objetivo: { id: 'o', marcos: 11, tarefas: 44 } });
    ondasNasTresRotas(r);
    const danos = [];
    for (let i = 0; i < 5; i++) danos.push(...so1(r.e(400 + i * 70, 'c', 'pc', { tipo: 'tarefa_concluida', id: `c${i}` }), 'torre_dano'));
    const quedas = [];
    for (let k = 1; k <= 4; k++) quedas.push(...so1([...r.e(800 + k * 60, null, null, { tipo: 'objetivo', id: 'o', marcos: 11, cumpridos: k }), ...r.ate(800 + k * 60 + 30)], 'torre_cai').map((l) => l.torre));
    return danos.every((d) => d.torre === 'eles-cima-1') && danos.map((d) => d.vida).join() === '0.775,0.55,0.325,0.1' && quedas.join() === 'eles-cima-1,eles-meio-1,eles-baixo-1,eles-meio-2';
  });
  caso('linha 8 (versão 2, histórico): a tarefa racha a torre da rota dela, e o marco derruba a mais danificada do anel de fora', () => {
    // plano de 44 tarefas e 2 marcos: cada tarefa tira 0,9 × 11 ÷ 44 = 0,225; o 1º marco vem na 22ª tarefa
    const r = roteiro({ versao: 2, projetos: ['pm', 'pc', 'pb'], objetivo: { id: 'o', marcos: 2, tarefas: 44 } });
    r.e(1, 'a', 'pm', { tipo: 'tarefa_concluida', id: 'm1' }); r.e(2, 'a', 'pm', { tipo: 'tarefa_concluida', id: 'm2' });
    r.e(3, 'b', 'pb', { tipo: 'tarefa_concluida', id: 'b1' });
    const danos = [], quedas = [];
    for (let i = 0; i < 19; i++) { const ls = [...r.e(10 + i * 120, 'c', 'pc', { tipo: 'tarefa_concluida', id: `c${i}` }), ...r.ate(10 + i * 120 + 100)]; danos.push(...so1(ls, 'torre_dano')); quedas.push(...so1(ls, 'torre_cai').map((l) => l.torre)); }
    const r2 = roteiro({ versao: 2, objetivo: { id: 'o', marcos: 11, tarefas: 11 } });
    const l2 = so1(r2.e(1, 'a', null, { tipo: 'tarefa_concluida', id: 't1' }), 'torre_cai');
    return danos.every((d) => d.torre === 'eles-cima-1') && danos.slice(0, 5).map((d) => d.vida).join() === '0.775,0.55,0.325,0.1,0.1'
      && quedas.join() === 'eles-cima-1,eles-meio-1,eles-baixo-1,eles-meio-2,eles-cima-2,eles-baixo-2' && l2[0]?.torre === 'eles-meio-1';
  });
  caso('linha 9: o Núcleo deles só cai com objetivo { fim: vitoria }, depois das torres das rotas com trabalho, e a partida acaba em vitória; o nosso nunca cai', () => {
    const r = roteiro({ projetos: ['pm', 'pc', 'pb'], objetivo: { id: 'o', marcos: 3 } });
    ondasNasTresRotas(r);
    r.e(400, 'a', 'pm', { tipo: 'objetivo', id: 'o', marcos: 3, cumpridos: 2, progresso: 0.99 }); r.ate(500);
    const cem = [...r.e(501, null, null, { tipo: 'objetivo', id: 'o', progresso: 1 }), ...r.ate(600)];
    const antes = r.ret().nucleos.eles.caido;
    const ls = [...r.e(601, null, null, { tipo: 'objetivo', id: 'o', progresso: 1, fim: 'vitoria' }), ...r.ate(900)];
    const depois = r.e(1000, 'a', 'pm', { tipo: 'commit', commit: { tipo: 'feat' } });
    const quedas = so1(ls, 'torre_cai').concat(so1(ls, 'nucleo_cai'));
    return !antes && !so1(cem, 'nucleo_cai').length && so1(ls, 'nucleo_cai')[0]?.lado === 'eles' && so1(ls, 'partida_fim')[0]?.resultado === 'vitoria' && r.ret().fim === 'vitoria' && r.ret().placar.torres === 11
      && quedas.at(-1).tipo === 'nucleo_cai' && depois.absorvido === 'partida encerrada' && r.ret().nucleos.nos.caido === false;
  });
  caso('linha 10: auditoria e incidente viram o Guardião do rio; dois abertos ocupam as duas covas; o terceiro espera a vez no rio, com lance; quem trabalha vai à cova', () => {
    const r = roteiro();
    const a = so1(r.e(1, null, null, { tipo: 'incidente', fase: 'abre', id: 'i1' }), 'guardiao_surge')[0];
    const cova = so1(r.e(2, 'h', 'p', { tipo: 'lendo' }), 'heroi_trabalha')[0];
    const b = so1(r.e(3, null, null, { tipo: 'incidente', fase: 'abre', id: 'i2' }), 'guardiao_surge')[0];
    const c = so1(r.e(4, null, null, { tipo: 'auditoria', fase: 'abre', id: 'a1' }), 'guardiao_surge')[0];
    const ret = r.ret();
    const d = r.e(5, null, null, { tipo: 'incidente', fase: 'fecha', id: 'i1' });
    return a.tipo === 'guardiao_surge' && a.cova === 'nos' && cova?.modo === 'guardiao' && cova.cova === 'nos' && b.cova === 'eles' && c?.espera === true && ret.guardiaoEsperando === 1 && ret.guardiao[0].herois[0] === 'h'
      && so1(d, 'guardiao_vencido')[0]?.herois === 1 && so1(d, 'guardiao_surge')[0]?.motivo === 'auditoria' && so1(d, 'guardiao_surge')[0]?.cova === 'nos' && so1(d, 'item')[0]?.item === 'lanterna-do-rio';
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
  caso('push: sem push nenhuma onda passa da travessia; o push libera as ondas do herói naquela rota, e o lance sai quando cada uma passa o meio do rio', () => {
    const r = roteiro();
    r.e(0, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat' } }); r.e(40, 'b', 'p', { tipo: 'commit', commit: { tipo: 'fix' } }); r.e(80, 'a', 'q', { tipo: 'commit', commit: { tipo: 'docs' } });
    r.ate(3600);
    const antes = r.ret().rotas.flatMap((x) => x.ondas).every((o) => o.pos <= 0.46 + 1e-9 && o.estado === 'espera');
    const noPush = r.e(3601, 'a', 'p', { tipo: 'push' });
    const cruza = so1(r.ate(3700), 'onda_cruza')[0];
    const depois = r.ret();
    r.e(3790, 'c', 'p', { tipo: 'sessao_inicio' });
    const nada = r.e(3800, 'c', 'p', { tipo: 'push' });
    return antes && !so1(noPush, 'onda_cruza').length && cruza?.ondas === 1 && cruza.rota === 'meio' && cruza.causa === 4 && cruza.em > T0 + 3601_000 && depois.rotas[1].cerco.ondas === 1
      && depois.rotas[1].ondas.length === 1 && depois.rotas[1].ondas[0].heroi === 'b' && depois.rotas[0].ondas.length === 1 && nada.absorvido === 'push sem onda esperando';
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
    r.e(2.5, 'a', 'p', { tipo: 'teste', ok: false }); r.e(2.6, 'a', 'p', { tipo: 'tarefa_bloqueada', id: 'k' }); // não são do CI
    const verdes = so1(r.e(3, null, 'p', { tipo: 'ci', fase: 'fim', ok: true }), 'adversarias_abatidas'), verde = verdes[0];
    const nada = r.e(4, null, 'p', { tipo: 'ci', fase: 'fim', ok: true });
    return pend.length === 0 && pend.absorvido === 'ci pendente' && verm.motivo === 'ci' && verm.forca === 4 && verdes.length === 1 && verde.por === 'torre' && verde.motivo === 'ci' && nada.absorvido
      && r.p.falhas.map((f) => f.motivo).sort().join() === 'teste,trava';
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
    r.e(0, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat', ref: 'c1' } });
    r.e(1, 'a', 'p', { tipo: 'push' }); const i1 = so1(r.ate(200), 'item'); // o estandarte vem quando a onda passa o rio
    const i2 = so1(r.e(201, 'a', 'p', { tipo: 'pr', estado: 'mesclado' }), 'item');
    r.e(202, 'a', 'p', { tipo: 'teste', ok: false });
    const i3 = so1(r.e(203, 'a', 'p', { tipo: 'teste', ok: true }), 'item');
    r.e(204, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat', ref: 'c2' } }); r.e(205, 'a', 'p', { tipo: 'push' }); r.ate(400); // uma onda no cerco
    r.e(401, 'a', 'p', { tipo: 'tarefa_concluida', id: 't' });
    const i4 = so1([...r.e(402, 'a', null, { tipo: 'objetivo', id: 'o', marcos: 11, cumpridos: 1 }), ...r.ate(410)], 'item'); // o marco informado da tarefa dela
    const i5 = so1(r.e(411, 'a', null, { tipo: 'publicacao', ok: true }), 'item');
    r.e(412, null, null, { tipo: 'incidente', fase: 'abre' }); r.e(413, 'a', 'p', { tipo: 'lendo' });
    const i6 = so1(r.e(414, null, null, { tipo: 'incidente', fase: 'fecha' }), 'item');
    r.e(500, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat', ref: 'c3' } }); r.e(501, 'a', 'p', { tipo: 'push' });
    const de2 = so1(r.ate(700), 'item');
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
      && ret.ondas === 5 && ret.commits === 7 && ret.tropas > 15 && pr.ondas === 7 && pr.commits === 7 && r.ret().placar.entregues === 7 && ch2.length === 1 && ch2[0].ondas === 2 && ch2[0].cerco === 2;
  });
  caso('trabalho longo (versão 2, histórico; na 3 não existe): o pedido que segue em andamento vira um lance, uma vez por pedido e no máximo um a cada 5 min; o fim do turno o fecha', () => {
    const r = roteiro({ versao: 2 });
    r.e(0, 'a', 'p', { tipo: 'pedido', assinatura: { intencao: 'criar', escala: 'media' } });
    const antes = [60, 200, 280].flatMap((s) => r.e(s, 'a', 'p', { tipo: 'lendo' }));
    const lg = r.e(330, 'a', 'p', { tipo: 'lendo' });
    const depois = [400, 700, 1000].flatMap((s) => r.e(s, 'a', 'p', { tipo: 'editando' }));
    // pedido novo: o lance dele só vem 5 min depois dele (e, portanto, 5 min ou mais depois do anterior)
    r.e(1010, 'a', 'p', { tipo: 'pedido', assinatura: { intencao: 'revisar' } });
    r.e(1150, 'a', 'p', { tipo: 'lendo' });
    const cedo = r.e(1300, 'a', 'p', { tipo: 'lendo' }); const tarde = r.e(1320, 'a', 'p', { tipo: 'lendo' });
    // turno que acaba antes de 5 min: nada
    const r2 = roteiro({ versao: 2 });
    r2.e(0, 'b', 'p', { tipo: 'pedido' }); r2.e(250, 'b', 'p', { tipo: 'ocioso' }); const fechado = r2.e(400, 'b', 'p', { tipo: 'lendo' });
    const l = so1(lg, 'trabalho_longo')[0];
    return so1(antes, 'trabalho_longo').length === 0 && l?.familia === 'criar' && l.minutos === 5 && l.pedido === 1 && l.causa === 5 && so1(lg, 'heroi_trabalha').length === 0
      && so1(depois, 'trabalho_longo').length === 0 && so1(cedo, 'trabalho_longo').length === 0 && so1(tarde, 'trabalho_longo')[0]?.familia === 'revisar'
      && so1(fechado, 'trabalho_longo').length === 0 && so1(r2.todos, 'trabalho_longo').length === 0;
  });
  caso('quedas: as torres de um marco informado caem uma por vez, de fora para dentro em cada rota, 8 s entre uma e outra, e o Núcleo por último', () => {
    const r = roteiro({ projetos: ['pm', 'pc', 'pb'], objetivo: { id: 'o', marcos: 3 } });
    ondasNasTresRotas(r);
    r.e(400, null, null, { tipo: 'objetivo', id: 'o', fim: 'vitoria' }); r.ate(700);
    const q = r.todos.filter((l) => l.tipo === 'torre_cai' || l.tipo === 'nucleo_cai');
    const passos = q.slice(1).map((l, i) => l.em - q[i].em);
    const emOrdem = ['cima', 'meio', 'baixo'].every((x) => q.filter((l) => l.rota === x).map((l) => r.p.torres.find((t) => t.id === l.torre).tier).join() === '1,2,3');
    // a tarefa que racha uma torre enquanto o marco derruba muda qual cai (a escolha é na hora da queda)
    const r2 = roteiro({ projetos: ['pm', 'pc', 'pb'], objetivo: { id: 'o', marcos: 3, tarefas: 6 } });
    ondasNasTresRotas(r2);
    r2.e(400, null, null, { tipo: 'objetivo', id: 'o', marcos: 3, cumpridos: 1 }); r2.e(401, 'b', 'pb', { tipo: 'tarefa_concluida', id: 'x3' }); r2.ate(500);
    const q2 = so1(r2.todos, 'torre_cai');
    return q.length === 12 && q.at(-1).tipo === 'nucleo_cai' && passos.every((d) => d === 8000) && emOrdem && q[0].em === T0 + 400_000
      && q2.length === 4 && q2.map((l) => l.em - q2[0].em).join() === '0,8000,16000,24000' && q2.map((l) => l.torre).join() === 'eles-meio-1,eles-baixo-1,eles-cima-1,eles-meio-2';
  });
  caso('quedas (versão 2, histórico): as torres de um marco caem uma por vez, de fora para dentro, 8 s entre uma e outra, e o Núcleo por último', () => {
    const r = roteiro({ versao: 2, objetivo: { id: 'o', tarefas: 1 } });
    r.e(10, 'a', 'p', { tipo: 'tarefa_concluida', id: 't' }); r.ate(200);
    const q = r.todos.filter((l) => l.tipo === 'torre_cai' || l.tipo === 'nucleo_cai');
    const tiers = q.filter((l) => l.tipo === 'torre_cai').map((l) => r.p.torres.find((t) => t.id === l.torre).tier);
    const passos = q.slice(1).map((l, i) => l.em - q[i].em);
    // a tarefa que racha uma torre enquanto o marco derruba muda qual cai (a escolha é na hora da queda)
    const r2 = roteiro({ versao: 2, projetos: ['pm', 'pc', 'pb'], objetivo: { id: 'o', marcos: 3, tarefas: 6 } });
    r2.e(0, 'a', 'pm', { tipo: 'tarefa_concluida', id: 'x1' }); r2.e(10, 'a', 'pm', { tipo: 'tarefa_concluida', id: 'x2' });
    r2.e(30, 'b', 'pb', { tipo: 'tarefa_concluida', id: 'x3' }); r2.ate(100);
    const q2 = so1(r2.todos, 'torre_cai');
    return q.length === 12 && q.at(-1).tipo === 'nucleo_cai' && passos.every((d) => d === 8000) && tiers.every((x, i) => i === 0 || x >= tiers[i - 1]) && q[0].em === T0 + 10_000
      && q2.length === 4 && q2.map((l) => l.em - q2[0].em).join() === '0,8000,16000,24000' && q2[3].torre === 'eles-baixo-2';
  });
  caso('texto: a partida em texto mostra o título da classe (Baluarte), nunca o id, e tem frase para todo lance', () => {
    const frases = [S.dezMinutos(), S.diaComprimido(), S.partidaDeAcoes()].flatMap((g) => M.tocar(g, g.envelopes.at(-1).em + 20 * MIN).lances.map((l) => [l, T.frase(l)]));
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
    const semConta = (x) => { const o = JSON.parse(JSON.stringify(x)); delete o.teto; return o; }; // a conta do teto por minuto não é a partida
    const antes = JSON.stringify(semConta(p));
    for (let i = 0; i < 1000; i++) M.aplicar(p, { seq: 8 + i, em: T0 + 3000, quem: 'a', ev: { tipo: 'gesto', gesto: 'comemorar' } });
    const so = semConta(p); so.ultimoSeq = JSON.parse(antes).ultimoSeq;
    const mal = M.aplicar(p, { seq: 5000, em: T0 + 4000, quem: 'x', projeto: { mal: 1 }, ev: { tipo: 'agente', paralelo: 3 } });
    const e = M.aplicar(p, { seq: 5001, em: T0 + 4000, quem: 'x'.repeat(5000), projeto: 'p', ev: { tipo: 'agente', paralelo: 1e9 } });
    return a.length > 0 && b.length === 0 && b.absorvido && c.absorvido && d.absorvido === 'tarefa já contada' && JSON.stringify(so) === antes && mal.absorvido === 'projeto inválido' && !mal.length
      && so1(e, 'invocacao')[0].n === 12 && so1(e, 'invocacao')[0].heroi.length === 40;
  });
  // ---------------- rodada 3: a porta do envelope (cada ataque do júri é um teste com o nome do ataque) ----------------
  caso('abuso, ataque __proto__: quem e projeto com nome interno do JavaScript são recusados antes de mudar o estado e não sujam Object.prototype nem Object', () => {
    const nomes = ['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'valueOf', 'prototype', 'isPrototypeOf'];
    const objAntes = Object.getOwnPropertyNames(Object).join();
    let ok = true;
    for (const v of [2, 3]) for (const nome of nomes) {
      const p = M.novaPartida({ inicioEm: T0, versao: v, objetivo: { id: 'o', tarefas: 44, marcos: 3 } });
      const a = M.aplicar(p, { seq: 1, em: T0 + 1000, quem: nome, projeto: 'p1', ev: { tipo: 'commit', commit: { tipo: 'feat' } } });
      const b = M.aplicar(p, { seq: 2, em: T0 + 2000, quem: 'ana', projeto: nome, ev: { tipo: 'commit', commit: { tipo: 'feat' } } });
      const c = M.aplicar(p, { seq: 3, em: T0 + 3000, quem: 'ana', projeto: 'p1', ev: { tipo: 'commit', commit: { tipo: 'feat' } } });
      if (a.absorvido !== 'quem inválido' || b.absorvido !== 'projeto inválido' || a.length || b.length || !so1(c, 'onda_sai').length || p.ultimoSeq !== 3) ok = false;
      const q = M.novaPartida({ inicioEm: T0, versao: v, herois: [{ quem: nome }], projetos: [nome] });
      if (q.ordemHerois.length || Object.keys(q.rotaDe).length) ok = false;
      // o estado vivo e o que passou por JSON seguem iguais no evento seguinte (antes, com projeto __proto__, divergiam)
      const j = JSON.parse(JSON.stringify(p));
      const d1 = M.aplicar(p, { seq: 4, em: T0 + 90_000, quem: 'ana', projeto: 'p1', ev: { tipo: 'push' } }), d2 = M.aplicar(j, { seq: 4, em: T0 + 90_000, quem: 'ana', projeto: 'p1', ev: { tipo: 'push' } });
      // (na versão 3 a travessia sai quando a onda passa o rio, segundos depois do push)
      if (JSON.stringify(d1) !== JSON.stringify(d2) || JSON.stringify(p) !== JSON.stringify(j) || !so1([...d1, ...M.avancar(p, T0 + 100_000)], 'onda_cruza').length) ok = false;
    }
    const sujo = []; for (const k in {}) sujo.push(k);
    return ok && !sujo.length && Object.getOwnPropertyNames(Object).join() === objAntes && ({}).estado === undefined;
  });
  caso('abuso, ataque seq 1e300: seq que não é inteiro seguro, é negativo ou salta mais de um milhão é recusado, e a partida segue ouvindo', () => {
    const p = M.novaPartida({ inicioEm: T0 });
    const r = [1e300, -5, 1.5e16, Infinity, NaN, '9'.repeat(30), {}, 2_000_001].map((s) => M.aplicar(p, { seq: s, em: T0 + 1000, quem: 'x', ev: { tipo: 'lendo' } }).absorvido);
    const um = M.aplicar(p, { seq: 2, em: T0 + 2000, quem: 'ana', projeto: 'p1', ev: { tipo: 'commit', commit: { tipo: 'feat' } } });
    const salto = M.aplicar(p, { seq: 2 + 1_000_001, em: T0 + 3000, quem: 'ana', ev: { tipo: 'lendo' } });
    const segue = M.aplicar(p, { seq: 3, em: T0 + 4000, quem: 'ana', projeto: 'p1', ev: { tipo: 'teste', ok: false } });
    return r.slice(0, 7).every((x) => x === 'seq inválido') && r[7] === 'seq salta demais' && so1(um, 'onda_sai').length === 1 && salto.absorvido === 'seq salta demais'
      && so1(segue, 'adversarias_surgem').length === 1 && p.ultimoSeq === 3 && p.ordemHerois.join() === 'ana';
  });
  caso('abuso, ataque em 200 anos: em que salta mais de 400 dias à frente do relógio é recusado sem custo, e o relógio fica onde estava', () => {
    const p = M.novaPartida({ inicioEm: T0 });
    M.aplicar(p, { seq: 1, em: T0 + 1000, quem: 'ana', projeto: 'p1', ev: { tipo: 'sessao_inicio' } });
    const t = process.hrtime.bigint();
    const a = M.aplicar(p, { seq: 2, em: T0 + 200 * 365 * DIA, quem: 'x', ev: { tipo: 'zzz' } });
    const b = M.aplicar(p, { seq: 3, em: 8.64e15, quem: 'x', ev: { tipo: 'zzz' } });
    const c = M.aplicar(p, { seq: 4, em: 'amanhã', quem: 'x', ev: { tipo: 'lendo' } });
    const ms = Number(process.hrtime.bigint() - t) / 1e6;
    const agora = p.agora;
    const d = M.aplicar(p, { seq: 5, em: T0 + 3000, quem: 'ana', projeto: 'p1', ev: { tipo: 'commit', commit: { tipo: 'feat' } } });
    // um ano parado ainda passa (a empresa de férias), e o relógio anda com o evento
    const e = M.aplicar(p, { seq: 6, em: T0 + 365 * DIA, quem: 'ana', projeto: 'p1', ev: { tipo: 'lendo' } });
    return a.absorvido === 'em salta demais à frente do relógio' && b.absorvido === a.absorvido && c.absorvido === 'em inválido' && ms < 50 && agora === T0 + 1000
      && so1(d, 'onda_sai')[0]?.em === T0 + 3000 && p.agora === T0 + 365 * DIA && e.length > 0 && p.ultimoSeq === 6;
  });
  caso('abuso, ataque heróis forjados: a partida guarda no máximo 200 heróis; do 201º em diante, recusado', () => {
    const p = M.novaPartida({ inicioEm: T0 });
    let rec = 0; for (let i = 0; i < 250; i++) if (M.aplicar(p, { seq: 1 + i, em: T0 + i * 1000, quem: `f${i}`, ev: { tipo: 'lendo' } }).absorvido === 'heróis demais na partida') rec++;
    return p.ordemHerois.length === 200 && rec === 50 && JSON.stringify(p).length < 200 * 1024;
  });
  caso('abuso, ataque tarefa sem id (versão 3): 44 tarefas sem id, ou com 44 ids novos, não derrubam torre nem vencem; só o objetivo informado faz isso', () => {
    const nova = () => M.novaPartida({ inicioEm: T0, versao: 3, objetivo: { id: 'o', tarefas: 44, marcos: 3 } });
    const p = nova(), q = nova(), ls = [], lq = [];
    for (let i = 0; i < 44; i++) {
      ls.push(...M.aplicar(p, { seq: 1 + i, em: T0 + i * 61_000, quem: 'ana', projeto: 'p1', ev: { tipo: 'tarefa_concluida' } }));
      lq.push(...M.aplicar(q, { seq: 1 + i, em: T0 + i * 61_000, quem: 'ana', projeto: 'p1', ev: { tipo: 'tarefa_concluida', id: `f${i}` } }));
    }
    ls.push(...M.avancar(p, T0 + 60 * MIN)); lq.push(...M.avancar(q, T0 + 60 * MIN));
    const sem = M.aplicar(p, { seq: 99, em: T0 + 61 * MIN, quem: 'ana', projeto: 'p1', ev: { tipo: 'tarefa_concluida' } });
    return !so1(ls, 'torre_dano').length && !so1(ls, 'torre_cai').length && !p.fim && p.objetivo.feitas === 0 && !so1(sem, 'torre_dano').length && sem.every((l) => l.tipo === 'heroi_entra')
      && !so1(lq, 'torre_cai').length && !q.fim && q.objetivo.feitas === 44 && q.objetivo.cumpridos === 0;
  });
  caso('abuso, ataque mesmo commit (versão 3): o mesmo commit (mesmo ref) reenviado com seq novo não vira onda nova nem conta de novo', () => {
    const p = M.novaPartida({ inicioEm: T0, versao: 3 }); const ls = [];
    for (let i = 0; i < 5; i++) ls.push(...M.aplicar(p, { seq: 1 + i, em: T0 + i * 40_000, quem: 'ana', projeto: 'p1', ev: { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'g', ref: 'abc123' } } }));
    const outro = M.aplicar(p, { seq: 9, em: T0 + 300_000, quem: 'ana', projeto: 'p1', ev: { tipo: 'commit', commit: { tipo: 'feat', ref: 'def456' } } });
    return so1(ls, 'onda_sai').length === 1 && ls.length === 3 && so1(outro, 'onda_sai').length === 1 && p.placar.commits === 2;
  });
  caso('abuso, ataque rajada (versão 3): cem eventos de um tipo num minuto dão no máximo 6 lances do herói, mais os do último aceito; os do time, idem; os commits seguem contando', () => {
    const fabs = [() => ({ tipo: 'teste', ok: true }), () => ({ tipo: 'teste', ok: false }), (i) => ({ tipo: 'teste', ok: i % 2 === 1 }), () => ({ tipo: 'pedido', assinatura: { intencao: 'criar', escala: 'epica' } }),
      (i) => ({ tipo: 'agente', paralelo: 1 + (i % 12) }), (i) => ({ tipo: 'pr', estado: ['aberto', 'revisao', 'aprovado'][i % 3] }), () => ({ tipo: 'gesto', gesto: 'acenar' }), () => ({ tipo: 'publicacao', ok: true }),
      (i) => ({ tipo: 'ci', fase: 'fim', ok: i % 2 === 1 }), (i) => ({ tipo: 'mana', fracao: i % 2 }), (i) => ({ tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p', ref: `r${i}` } })];
    let ok = true;
    for (const fab of fabs) {
      const p = M.novaPartida({ inicioEm: T0, versao: 3 }); M.aplicar(p, { seq: 1, em: T0 + 1000, quem: 'ana', projeto: 'p1', ev: { tipo: 'sessao_inicio' } });
      const ls = []; for (let i = 0; i < 100; i++) ls.push(...M.aplicar(p, { seq: 2 + i, em: T0 + 60_000 + i * 590, quem: 'ana', projeto: 'p1', ev: fab(i) }));
      const porMin = {}; for (const l of ls) { const m = Math.floor(l.em / MIN); porMin[m] = (porMin[m] || 0) + 1; }
      if (Math.max(...Object.values(porMin)) > 8) { ok = false; if (!silencioso) console.log('    rajada passou do teto:', fab(0).tipo, JSON.stringify(porMin)); }
      if (fab(0).tipo === 'commit' && p.placar.commits + Object.values(p.formando).reduce((s, f) => s + f.commits, 0) !== 100) ok = false;
    }
    // a versão 2 fica como era (o teto é da 3): cem testes que passam num minuto dão cem lances
    const v2 = M.novaPartida({ inicioEm: T0, versao: 2 }); let n2 = 0;
    for (let i = 0; i < 100; i++) n2 += M.aplicar(v2, { seq: 1 + i, em: T0 + 60_000 + i * 590, quem: 'ana', projeto: 'p1', ev: { tipo: 'teste', ok: true } }).length;
    return ok && n2 >= 100;
  });

  // ---------------- rodada 3: marco e vitória informados, torre onde houve trabalho, lance com efeito ----------------
  caso('marco informado (versão 3): a tarefa racha e nunca derruba nem vence; o objetivo informado derruba; o Núcleo só cai com fim', () => {
    const r = roteiro({ versao: 3, objetivo: { id: 'o', tarefas: 12, marcos: 3 } });
    r.e(0, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat', ref: 'c1' } }); r.e(1, 'a', 'p', { tipo: 'push' }); r.ate(200); // uma onda no cerco do meio
    for (let i = 0; i < 4; i++) r.e(300 + i * 70, 'a', 'p', { tipo: 'tarefa_concluida', id: `t${i}` });
    // caso f do júri: 4 de 12 tarefas e o servidor diz 10% e 0 marcos: nada cai
    const f = r.e(700, null, null, { tipo: 'objetivo', id: 'o', progresso: 0.1, marcos: 3, cumpridos: 0 }); r.ate(800);
    const caidasF = r.p.placar.torres;
    const m1 = [...r.e(900, null, null, { tipo: 'objetivo', id: 'o', marcos: 3, cumpridos: 1 }), ...r.ate(1000)];
    const semId = r.e(1100, null, null, { tipo: 'objetivo', fim: 'vitoria' });
    const cem = [...r.e(1200, null, null, { tipo: 'objetivo', id: 'o', progresso: 1 }), ...r.ate(1300)];
    const fim = [...r.e(1400, null, null, { tipo: 'objetivo', id: 'o', fim: 'vitoria' }), ...r.ate(1600)];
    // caso g do júri: 3 tarefas de um plano de 3, sem objetivo: nada cai e não há vitória
    const g = roteiro({ versao: 3, objetivo: { id: 'o', tarefas: 3, marcos: 3 } }); for (let i = 0; i < 3; i++) g.e(1 + i * 60, 'a', 'x', { tipo: 'tarefa_concluida', id: `t${i}` }); g.ate(600);
    return caidasF === 0 && f.absorvido && so1(m1, 'torre_cai').map((l) => l.torre).join() === 'eles-meio-1,eles-meio-2,eles-meio-3,eles-nucleo-a' && semId.absorvido === 'objetivo sem id'
      && so1(cem, 'nucleo_cai').length === 0 && so1(cem, 'torre_cai').length === 1 && so1(fim, 'nucleo_cai').length === 1 && r.p.fim === 'vitoria'
      && r.p.torres.filter((t) => t.rota === 0 || t.rota === 2).every((t) => !t.caida) && !g.p.fim && g.p.placar.torres === 0;
  });
  caso('torre com trabalho (versão 3): o marco derruba só em rota onde uma onda nossa chegou ao cerco; sem onda, a queda espera a primeira chegar', () => {
    const r = roteiro({ versao: 3, projetos: ['pm', 'pc', 'pb'], objetivo: { id: 'o', marcos: 11 } });
    const a = r.e(1, null, null, { tipo: 'objetivo', id: 'o', marcos: 11, cumpridos: 1 }); r.ate(100);
    const antes = r.p.placar.torres;
    r.e(200, 'b', 'pb', { tipo: 'commit', commit: { tipo: 'feat', ref: 'x' } }); r.e(201, 'b', 'pb', { tipo: 'push' });
    const depois = r.ate(400);
    const chega = so1(depois, 'onda_chega')[0], cai = so1(depois, 'torre_cai');
    // a empresa de um projeto só: no fim, só a rota com trabalho e o Núcleo caem; as rotas vazias ficam de pé
    const u = roteiro({ versao: 3, objetivo: { id: 'o', marcos: 3 } });
    u.e(0, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat', ref: 'y' } }); u.e(1, 'a', 'p', { tipo: 'push' }); u.ate(200);
    u.e(300, null, null, { tipo: 'objetivo', id: 'o', fim: 'vitoria' }); u.ate(500);
    return a.absorvido === 'o marco espera uma onda chegar ao cerco' && antes === 0 && cai.length === 1 && cai[0].torre === 'eles-baixo-1' && cai[0].em === chega.em && cai[0].causa === 1
      && u.p.fim === 'vitoria' && u.p.torres.filter((t) => t.caida).map((t) => t.id).sort().join() === 'eles-meio-1,eles-meio-2,eles-meio-3,eles-nucleo-a,eles-nucleo-b';
  });
  caso('lance com efeito (versão 3): a torre racha só enquanto a vida muda; em 10% a tarefa vira trabalho do herói; sem trabalho_longo (o eco sai)', () => {
    const r = roteiro({ versao: 3, objetivo: { id: 'o', tarefas: 44, marcos: 3 } });
    const vidas = []; for (let i = 0; i < 8; i++) vidas.push(...so1(r.e(i * 400, 'a', 'p', { tipo: 'tarefa_concluida', id: `t${i}` }), 'torre_dano').map((l) => l.vida));
    r.e(6000, 'a', 'p', { tipo: 'pedido', assinatura: { intencao: 'criar' } }); r.e(6400, 'a', 'p', { tipo: 'lendo' });
    return vidas.join() === '0.775,0.55,0.325,0.1' && !so1(r.todos, 'trabalho_longo').length && so1(r.todos, 'heroi_trabalha').filter((l) => l.modo === 'tarefa').length === 4;
  });
  caso('cerco por herói (versão 3): o PR do Beto entrega só a onda do Beto; mesclado entrega também a onda dele que ainda marcha', () => {
    const r = roteiro({ versao: 3 });
    r.e(10, 'ana', 'p1', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'g', ref: 'a1' } }); r.e(12, 'ana', 'p1', { tipo: 'push' });
    r.e(20, 'beto', 'p1', { tipo: 'commit', commit: { tipo: 'fix', ref: 'b1' } }); r.e(22, 'beto', 'p1', { tipo: 'push' });
    r.ate(200);
    const c = so1(r.e(210, 'beto', 'p1', { tipo: 'pr', estado: 'mesclado' }), 'cerco')[0];
    const anaFica = r.p.cerco[1].chegadas;
    r.e(300, 'beto', 'p1', { tipo: 'commit', commit: { tipo: 'feat', ref: 'b2' } }); r.e(301, 'beto', 'p1', { tipo: 'push' });
    const sq = so1(r.e(302, 'beto', 'p1', { tipo: 'pr', estado: 'mesclado' }), 'cerco')[0];
    const ch = so1(r.ate(600), 'onda_chega');
    const fecha = so1(r.e(700, 'ana', 'p1', { tipo: 'pr', estado: 'fechado' }), 'cerco')[0];
    return c.ondas === 1 && anaFica === 1 && sq.aCaminho === 1 && ch[0]?.entregue === true && r.p.placar.entregues === 2 && fecha.ondas === 1 && r.p.placar.recuaram === 1 && r.p.cerco[1].chegadas === 0;
  });
  caso('git (versão 3): o Pull Request mesclado por squash vira push e PR mesclado; o tipo pesa as linhas; o push deduzido vai marcado no lance', () => {
    const texto = [
      '@@aaaa1111aaaa1111aaaa1111aaaa1111aaaa1111|1764590000|ana@x.com||Mundos: primeira versão de seis mundos', '609\t0\tpublic/worlds/a.js', '527\t0\tpublic/worlds/b.js', '74\t0\tdocs/mundos/a.md', '',
      '@@bbbb2222bbbb2222bbbb2222bbbb2222bbbb2222|1764590600|ana@x.com|aaaa|README: seção 14, testes novos no CI', '86\t1\tREADME.md', '17\t12\tdocs/x.md', '1\t1\t.github/workflows/ci.yml', '',
      '@@cccc3333cccc3333cccc3333cccc3333cccc3333|1764591200|beto@x.com|bbbb|Arena: regras da partida, 51 testes', '834\t0\tpublic/arena/motor.js', '1600\t0\tpublic/arena/regras.js', '629\t0\tscripts/test-partida.mjs', '139\t0\tdocs/arena/P.md', '',
      '@@dddd4444dddd4444dddd4444dddd4444dddd4444|1764600000|beto@x.com|cccc|Runner volta ao ligar (#13)', '35\t0\tscripts/up.sh', '',
      '@@eeee5555eeee5555eeee5555eeee5555eeee5555|1764600600|beto@x.com|dddd|fix: corrige o rio', '4\t2\tpublic/arena/agua.js', '',
    ].join('\n');
    const { envelopes, config } = G.gitParaEnvelopes(G.lerGitLog(texto), { versao: 3 });
    const t = envelopes.map((e) => e.ev.tipo + (e.ev.commit ? ':' + e.ev.commit.tipo : '') + (e.ev.deduzido ? '*' : ''));
    const v2 = G.gitParaEnvelopes(G.lerGitLog(texto), { versao: 2 }).envelopes.filter((e) => e.ev.commit).map((e) => e.ev.commit.tipo);
    const g = M.gravar({ config, envelopes, fonte: 'git' });
    const { lances, partida } = M.tocar(g, envelopes.at(-1).em + 20 * MIN);
    if (!silencioso) console.log('    git v3:', t.join(), '| v2:', v2.join());
    return t.join() === 'commit:feat,commit:docs,push*,push*,commit:feat,push*,commit:feat,push*,pr*,commit:fix,push*' && v2.join() === 'chore,test,test,feat,fix' && config.versao === 3 && g.regras === 3
      && so1(lances, 'onda_cruza').length >= 3 && so1(lances, 'onda_cruza').every((l) => l.deduzido === true) && partida.placar.entregues === 1 && partida.versao === 3;
  });
  caso('v3, o resto do voto: a lanterna só para quem está na arena; o commit desfeito no quartel sai da onda; a mana não fecha a pausa avisada; ir à cova é lance; o primeiro dia diz que é o início', () => {
    const a = roteiro({ versao: 3 });
    a.e(1, 'ana', 'p', { tipo: 'sessao_inicio' }); a.e(2, null, null, { tipo: 'incidente', fase: 'abre', id: 'i' }); a.e(3, 'ana', 'p', { tipo: 'editando' }); a.e(10, 'ana', 'p', { tipo: 'sessao_fim' });
    a.ate(8 * 3600); const la = a.e(8 * 3600 + 1, null, null, { tipo: 'incidente', fase: 'fecha', id: 'i' });
    const cova = a.todos.find((l) => l.tipo === 'heroi_trabalha' && l.modo === 'guardiao');
    const b = roteiro({ versao: 3 });
    b.e(1, 'ana', 'p', { tipo: 'commit', commit: { tipo: 'feat', ref: 'a' } }); b.e(5, 'ana', 'p', { tipo: 'commit', commit: { tipo: 'feat', ref: 'b' } });
    const rec = b.e(8, 'ana', 'p', { tipo: 'desfeito', alvo: 'commit', ref: 'b' }); const sai = so1(b.ate(60), 'onda_sai');
    const c = roteiro({ versao: 3 }); c.e(2, null, null, { tipo: 'pausa', fase: 'abre' }); c.e(3, null, null, { tipo: 'mana', fracao: 0.8 }); const pausada = c.p.pausa; c.e(4, null, null, { tipo: 'pausa', fase: 'fecha' });
    const c2 = roteiro({ versao: 3 }); c2.e(2, null, null, { tipo: 'mana', fracao: 0 }); c2.e(3, null, null, { tipo: 'mana', fracao: 0.8 });
    const d = M.novaPartida({ inicioEm: Date.UTC(2026, 11, 7, 20, 52), versao: 3 }); const ini = M.avancar(d, d.inicioEm + 1)[0];
    return !so1(la, 'item').length && so1(la, 'guardiao_vencido')[0]?.herois === 0 && a.p.placar.guardioes === 0 && cova?.cova === 'nos' && T.frase(cova).includes('cova')
      && so1(rec, 'onda_recua')[0]?.de === 'quartel' && sai.length === 0 && b.p.placar.commits === 1 && pausada === true && c.p.pausa === false && c2.p.pausa === false
      && ini.tipo === 'dia' && ini.inicio === true && T.frase(ini) === 'é dia no mapa';
  });
  caso('ondas que se juntam: ondas paradas do mesmo herói no mesmo ponto viram uma só, com os commits somados e uma tropa a mais por onda, até 12', () => {
    const r = roteiro();
    for (let i = 0; i < 6; i++) r.e(1 + i * 60, 'ana', 'p', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'g', ref: `c${i}` } });
    r.ate(900);
    const o = r.ret().rotas[1].ondas;
    const r2 = roteiro();
    r2.e(1, 'ana', 'p', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p' } }); r2.e(2, 'beto', 'p', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p' } }); r2.e(61, 'ana', 'p', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p' } }); r2.ate(900);
    const o2 = r2.ret().rotas[1].ondas;
    return o.length === 1 && o[0].commits === 6 && o[0].n === 12 && o2.length === 2 && o2.find((x) => x.heroi === 'ana').commits === 2 && o2.find((x) => x.heroi === 'ana').n === 4;
  });
  caso('teto de falhas: uma rota guarda até 8 falhas; a nona reforça a mais antiga e fecha junto com ela', () => {
    const r = roteiro();
    for (let i = 0; i < 9; i++) r.e(1 + i, `h${i}`, 'p', { tipo: 'teste', ok: false });
    const oito = r.p.falhas.length, forca = r.p.falhas[0].forca;
    const x = r.e(100, 'h8', 'p', { tipo: 'teste', ok: true }); const y = r.e(101, 'h0', 'p', { tipo: 'teste', ok: true });
    return oito === 8 && forca === 4 && !so1(x, 'adversarias_abatidas').length && so1(y, 'adversarias_abatidas')[0]?.n === 4 && r.p.falhas.length === 7;
  });
  caso('determinismo (versão 3): a mesma gravação da versão 3, duas vezes e por JSON, dá o mesmo estado; a fonte da versão 2 não muda', () => {
    const h = (x) => crypto.createHash('sha256').update(JSON.stringify(x.partida)).update(JSON.stringify(x.lances)).digest('hex');
    const g = S.diaComprimido({ versao: 3 }); const a = M.tocar(g), b = M.tocar(JSON.parse(JSON.stringify(g)));
    const g2 = S.diaComprimido();
    return g.regras === 3 && a.partida.versao === 3 && h(a) === h(b) && g2.regras === 2 && !g2.envelopes.some((e) => e.ev.tipo === 'objetivo') && g.envelopes.some((e) => e.ev.tipo === 'objetivo' && e.ev.fim === 'vitoria')
      && a.partida.fim === 'vitoria';
  });
  caso('versão: a padrão é a 3; uma gravação toca igual depois que uma versão nova das regras existir; a da versão 1 toca com as regras da versão 1', () => {
    const g = S.dezMinutos({ versao: 2 });
    const fim = g.envelopes.at(-1).em + 20 * MIN;
    const antes = JSON.stringify(M.tocar(g, fim).lances);
    M.VERSOES[99] = Object.freeze({ ...M.VERSOES[2], CADENCIA: 5000, TROPAS: { p: 1, m: 2, g: 3 } });
    const depois = JSON.stringify(M.tocar(g, fim).lances);
    const v3 = JSON.stringify(M.tocar({ ...g, regras: 99 }, fim).lances);
    delete M.VERSOES[99];
    // a versão 1: sem onda que chega, sem trabalho longo, descanso na fonte e as torres do marco no mesmo instante
    const v1 = M.tocar({ ...g, regras: 1 }, fim).lances;
    const quedas1 = so1(v1, 'torre_cai'), quedas2 = so1(JSON.parse(antes), 'torre_cai');
    const mesmoInstante = (q) => q.some((a, i) => i > 0 && a.em === q[i - 1].em);
    return g.regras === 2 && M.VERSAO_REGRAS === 3 && M.VERSOES[3] && M.VERSOES[4] && M.novaPartida({}).versao === 3 && M.novaPartida({ versao: 2 }).versao === 2 && M.novaPartida({ versao: 4 }).versao === 4
      && M.novaPartida({ versao: 'x' }).versao === 3 && antes === depois && v3 !== antes && JSON.parse(v3).some((l) => l.tipo === 'onda_sai' && l.n <= 3)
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
    return h(a) === h(b) && h(b) === h(c) && JSON.stringify(g) === JSON.stringify(g2) && g.formato === 'iaorg-arena-gravacao' && g.regras === 2 && g.config.versao === 2 && g.planta === 'arena-tres-rotas';
  });
  // ---------------- rodada 4: a partida de demonstração (o vídeo do dono) ----------------
  // toca a demonstração segundo a segundo e guarda o que a régua do pedido pede ver
  const demo = (() => {
    let cache = null;
    return () => {
      if (cache) return cache;
      const g = S.partidaDeDemonstracao();
      const p = M.novaPartida({ ...g.config, versao: g.regras, simulacao: g.simulacao });
      const lances = [], absorvidos = [], seqs = new Set(g.envelopes.map((e) => e.seq));
      const maxOndas = [0, 0, 0];
      let choque = null;
      const olhar = () => {
        M.retrato(p).rotas.forEach((ro, i) => {
          maxOndas[i] = Math.max(maxOndas[i], ro.ondas.length);
          const o = ro.ondas.filter((x) => x.estado === 'choque').length, a = ro.adversarias.filter((x) => x.estado === 'choque').length;
          if (o >= 2 && a >= 2 && !choque) choque = { rota: ro.id, ondas: o, adversarias: a, em: p.agora };
        });
      };
      for (const env of g.envelopes) {
        for (let t = p.agora + 1000; t < env.em; t += 1000) { lances.push(...M.avancar(p, t)); olhar(); }
        const ls = M.aplicar(p, env); lances.push(...ls);
        if (ls.absorvido) absorvidos.push(ls.absorvido);
        olhar();
      }
      for (let t = p.agora + 1000; t < g.envelopes[0].em + 15 * MIN && !p.fim; t += 1000) { lances.push(...M.avancar(p, t)); olhar(); }
      const hora = (ms) => { const d = new Date(ms + g.config.fuso * MIN); return d.getUTCHours() + d.getUTCMinutes() / 60; };
      cache = { g, p, lances, absorvidos, seqs, maxOndas, choque, hora };
      return cache;
    };
  })();
  caso('demonstração: versão 3 pedida na configuração, simulação marcada, exportada pelo index', () => {
    const { g, p } = demo();
    return g.regras === 3 && g.config.versao === 3 && p.versao === 3 && g.simulacao === true && g.config.simulacao === true && g.envelopes.every((e) => e.sim === true)
      && M.partidaDeDemonstracao === S.partidaDeDemonstracao && M.ESCALA_DEMONSTRACAO === 1;
  });
  // a assinatura gravada antes da rodada 5 (01/12/2026, 20h02): a demonstração dá os mesmos lances, nos mesmos instantes
  caso('demonstração: os mesmos lances, nos mesmos instantes, que antes da rodada 5 (assinatura gravada antes), tocada segundo a segundo e por tocar()', () => {
    const { g, lances } = demo();
    const sha = (x) => crypto.createHash('sha256').update(typeof x === 'string' ? x : JSON.stringify(x)).digest('hex');
    const ASSINATURA = 'b77df052764757195576783bce341a48e8b6e65e69fc6f6ffd1a2e59ba22df97';
    const GRAVACAO = '0b5da96e2dd1ab952976a22556574a7075b727157a6a0b37c81a311e6e25d591';
    const tocada = M.tocar(g, g.envelopes.at(-1).em + 20 * MIN).lances;
    if (!silencioso && sha(lances) !== ASSINATURA) console.log('    a demonstração mudou: lances', sha(lances).slice(0, 16), 'gravação', sha(JSON.stringify(g)).slice(0, 16));
    return sha(lances) === ASSINATURA && sha(tocada) === ASSINATURA && sha(JSON.stringify(g)) === GRAVACAO && lances.length === 118;
  });
  caso('demonstração: determinística (duas chamadas, o mesmo JSON; tocada duas vezes, o mesmo estado e os mesmos lances)', () => {
    const a = S.partidaDeDemonstracao(), b = S.partidaDeDemonstracao();
    const h = (x) => crypto.createHash('sha256').update(JSON.stringify(x.partida)).update(JSON.stringify(x.lances)).digest('hex');
    const fim = a.envelopes.at(-1).em + 5 * MIN;
    return JSON.stringify(a) === JSON.stringify(b) && h(M.tocar(a, fim)) === h(M.tocar(JSON.parse(JSON.stringify(b)), fim));
  });
  caso('demonstração: de 6 a 8 minutos de reprise, de dia do começo ao fim, e o Núcleo cai antes das 17h da empresa', () => {
    const { g, lances, hora } = demo();
    const fim = lances.find((l) => l.tipo === 'partida_fim'), nucleo = lances.find((l) => l.tipo === 'nucleo_cai');
    const dur = (fim.em - g.envelopes[0].em) / MIN;
    return fim.resultado === 'vitoria' && dur >= 6 && dur <= 8 && hora(nucleo.em) < 17 && hora(nucleo.em) >= 6 && !lances.some((l) => l.tipo === 'noite') && lances[0].tipo === 'dia' && lances[0].inicio === true;
  });
  caso('demonstração: cinco heróis em três projetos, um nas três rotas, com várias ondas por rota ao mesmo tempo', () => {
    const { g, lances, maxOndas } = demo();
    const entram = lances.filter((l) => l.tipo === 'heroi_entra');
    return g.config.herois.length === 5 && g.config.projetos.length === 3 && entram.length === 5 && new Set(entram.map((l) => l.rota)).size === 3 && maxOndas.every((n) => n >= 2)
      && g.config.herois.every((h) => typeof h.nome === 'string' && h.nome && h.nome !== h.quem);
  });
  caso('demonstração: o choque tem pelo menos duas ondas nossas contra duas falhas na mesma rota', () => {
    const { choque } = demo();
    return !!choque && choque.ondas >= 2 && choque.adversarias >= 2;
  });
  caso('demonstração: as onze torres caem de fora para dentro em cada rota, cada uma por um marco informado (objetivo)', () => {
    const { g, lances, p } = demo();
    const quedas = lances.filter((l) => l.tipo === 'torre_cai');
    const porSeq = Object.fromEntries(g.envelopes.map((e) => [e.seq, e]));
    const tier = (id) => p.torres.find((t) => t.id === id).tier;
    const emOrdem = ['cima', 'meio', 'baixo'].every((r) => { const ts = quedas.filter((l) => l.rota === r).map((l) => tier(l.torre)); return ts.join() === '1,2,3'; });
    const nucleoDepois = quedas.findIndex((l) => l.rota === 'nucleo') > quedas.findIndex((l) => l.rota !== 'nucleo');
    return quedas.length === 11 && emOrdem && nucleoDepois && quedas.every((l) => porSeq[l.causa]?.ev.tipo === 'objetivo')
      && new Set(quedas.map((l) => l.causa)).size === 6;
  });
  caso('demonstração: o Guardião surge, três heróis ou mais vão à cova e ele cai', () => {
    const { lances } = demo();
    const surge = lances.filter((l) => l.tipo === 'guardiao_surge'), vence = lances.filter((l) => l.tipo === 'guardiao_vencido');
    const cova = lances.filter((l) => l.tipo === 'heroi_trabalha' && l.modo === 'guardiao');
    return surge.length === 1 && vence.length === 1 && vence[0].herois >= 3 && new Set(cova.map((l) => l.heroi)).size >= 3 && cova.every((l) => l.em > surge[0].em && l.em < vence[0].em);
  });
  caso('demonstração: duas supremas, um mensageiro com fogos, uma reunião', () => {
    const { lances } = demo();
    const n = (t, f = () => true) => lances.filter((l) => l.tipo === t && f(l)).length;
    return n('suprema') === 2 && new Set(lances.filter((l) => l.tipo === 'suprema').map((l) => l.heroi)).size === 2 && n('mensageiro', (l) => l.ok && !l.volta) === 1 && n('reuniao') >= 1;
  });
  caso('demonstração: todo lance tem um evento de trabalho por trás e nenhum envelope é recusado pela porta ou pelo teto', () => {
    const { lances, absorvidos, seqs } = demo();
    const ruins = absorvidos.filter((m) => /teto|inválido|salta|demais|erro|sem id|já visto|desconhecido|encerrada/.test(m));
    return lances.length > 50 && lances.every((l) => M.lanceConhecido(l.tipo) && (l.causa === 'relogio' ? ['dia', 'noite'].includes(l.tipo) : seqs.has(l.causa))) && ruins.length === 0;
  });
  caso('v3, travessia de fato: onda_cruza sai quando a onda passa o meio do rio (e não no push); presa no choque, só depois do abate; na versão 2, no push', () => {
    // a onda espera na beira do rio; o push a libera e ela cruza 4 s depois, com a causa no push
    const a = roteiro({ versao: 3 });
    a.e(1, 'ana', 'p', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', ref: 'c1' } });
    a.ate(60);
    const noPush = a.e(60, 'ana', 'p', { tipo: 'push' });
    const depois = a.ate(70);
    const cruza = so1(depois, 'onda_cruza')[0];
    const okEspera = !so1(noPush, 'onda_cruza').length && noPush.absorvido === 'push: as ondas cruzam quando chegam ao rio' && cruza && cruza.causa === 2 && cruza.em === T0 + 64_000
      && cruza.commits === 1 && cruza.ondas === 1 && so1(depois, 'item')[0]?.item === 'estandarte-da-travessia' && a.p.placar.cruzaram === 1;
    // presa no choque antes do rio: o push não a faz cruzar; o teste que volta a passar abre o caminho e ela cruza
    const b = roteiro({ versao: 3 });
    b.e(1, 'ana', 'p', { tipo: 'teste', ok: false });
    b.e(2, 'ana', 'p', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', ref: 'c1' } });
    b.e(3, 'ana', 'p', { tipo: 'push' });
    const presa = b.ate(200);
    const posPresa = b.ret().rotas[1].ondas[0]?.pos;
    b.e(200, 'ana', 'p', { tipo: 'teste', ok: true });
    const solta = so1(b.ate(260), 'onda_cruza')[0];
    const okChoque = !so1(presa, 'onda_cruza').length && posPresa < 0.5 && b.ret().rotas[1].ondas.length + b.ret().rotas[1].cerco.ondas >= 1 && solta && solta.causa === 3 && solta.em > T0 + 200_000 && b.p.placar.cruzaram === 1;
    // o commit desfeito antes de a onda chegar ao rio: nada cruza
    const c = roteiro({ versao: 3 });
    c.e(1, 'ana', 'p', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', ref: 'c1' } }); c.e(2, 'ana', 'p', { tipo: 'push' }); c.e(10, 'ana', 'p', { tipo: 'desfeito', alvo: 'commit', ref: 'c1' });
    const okDesfeito = !so1(c.ate(120), 'onda_cruza').length && c.p.placar.cruzaram === 0;
    // versão 2: no instante do push, como antes
    const d = roteiro({ versao: 2 });
    d.e(1, 'ana', 'p', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', ref: 'c1' } }); d.ate(60);
    const okV2 = so1(d.e(60, 'ana', 'p', { tipo: 'push' }), 'onda_cruza')[0]?.em === T0 + 60_000;
    return okEspera && okChoque && okDesfeito && okV2;
  });
  caso('v3, o compasso do cerco: a mesma gravação, com o relógio chamado em cadências diferentes, dá os mesmos lances na mesma hora (também com torre caindo sobre onda que espera)', () => {
    const toca = (g, passo) => {
      const p = M.novaPartida({ ...g.config, versao: g.regras, simulacao: true });
      const ls = [];
      const fim = g.envelopes.at(-1).em + 10 * MIN;
      let i = 0;
      for (let t = g.envelopes[0].em; t <= fim; t += passo) {
        while (i < g.envelopes.length && g.envelopes[i].em <= t) ls.push(...M.aplicar(p, g.envelopes[i++]));
        ls.push(...M.avancar(p, t));
      }
      return JSON.stringify(ls.map((l) => [l.tipo, l.em, l.causa, l.onda ?? null, l.torre ?? null]).sort());
    };
    const gs = [S.partidaDeDemonstracao(), S.dezMinutos({ versao: 3 })];
    // um cerco com a onda esperando o compasso quando a torre da frente cai (o caso do júri)
    const env = [];
    let seq = 0;
    const e = (s, quem, projeto, ev) => env.push({ seq: ++seq, em: T0 + Math.round(s * 1000), ...(quem ? { quem } : {}), ...(projeto ? { projeto } : {}), ev });
    e(1, 'ana', 'p', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', ref: 'c1' } }); e(2, 'ana', 'p', { tipo: 'push' });
    e(41, 'ana', 'p', { tipo: 'commit', commit: { tipo: 'fix', tamanho: 'm', ref: 'c2' } }); e(42, 'ana', 'p', { tipo: 'push' });
    e(95.7, 'ana', 'p', { tipo: 'tarefa_concluida', id: 't1' }); e(95.8, null, null, { tipo: 'objetivo', id: 'o1', marcos: 4, cumpridos: 1, progresso: 0.25 });
    gs.push({ formato: 'iaorg-arena-gravacao', regras: 3, config: { inicioEm: T0, fuso: -180, versao: 3, objetivo: { id: 'o1', tarefas: 4, marcos: 4 } }, envelopes: env });
    const okV3 = gs.every((g) => { const a = toca(g, 1000), b = toca(g, 333), c = toca(g, 16), d = toca(g, 7919); return a === b && b === c && c === d; });
    // cada onda entra no cerco num múltiplo de 30 s (o compasso), também a que voltou a marchar depois da queda
    const { lances } = M.tocar(gs[2], T0 + 20 * MIN);
    const chegas = so1(lances, 'onda_chega');
    return okV3 && chegas.length === 2 && chegas.every((l) => (l.em - T0) % 30_000 === 0) && so1(lances, 'torre_cai').length === 3 && chegas[1].em === T0 + 150_000;
  });
  caso('classificarCommit (public/arquetipos.js): "doc" não casa com "Docker"; "testes" e "versão" no assunto não decidem um commit grande de código', () => {
    const c = A.classificarCommit, grande = { mais: 3594, menos: 0 }, pequeno = { mais: 12, menos: 3 };
    return c('Runner volta a subir com Docker Desktop (#13)', ['scripts/up.sh']) === 'chore' && c('Docker no CI') === 'chore' && c('dockerfile novo') === 'chore'
      && c('atualiza a documentação') === 'docs' && c('docs do runner') === 'docs' && c('atualiza o readme', ['src/a.js']) === 'docs'
      // o commit grande de código: as palavras fracas do assunto não decidem (os do júri: 00f9823 e ecd1ebd)
      && c('Mundos: primeira versão de seis mundos', ['public/mundos/a.js'], { mais: 3689, menos: 0 }) === 'feat'
      && c('Arena: regras da partida, rodada 1, 51 testes', ['public/arena/motor.js'], grande) === 'feat'
      // sem linhas, ou pequeno, como antes (a cópia do hook da estação segue igual)
      && c('mais testes', ['src/a.js']) === 'test' && c('mais testes', ['src/a.js'], pequeno) === 'test' && c('bump da versão') === 'chore' && c('bump da versão', [], grande) === 'chore'
      // o prefixo e os arquivos decidem antes das palavras, com ou sem linhas
      && c('test: cobre o caixa', [], grande) === 'test' && c('ajustes', ['src/a.test.js'], grande) === 'test' && c('corrige o erro', [], grande) === 'fix';
  });
  caso('v3, o terceiro incidente ao mesmo tempo: espera a vez no rio com lance; fechado antes de surgir, se recolhe com lance; na versão 2, sem lance', () => {
    const roda = (v, fechaAntes) => {
      const r = roteiro({ versao: v });
      r.e(1, null, null, { tipo: 'incidente', fase: 'abre', id: 'i1' }); r.e(2, null, null, { tipo: 'auditoria', fase: 'abre', id: 'a1' });
      const terceiro = r.e(3, null, null, { tipo: 'incidente', fase: 'abre', id: 'i2' });
      const fecha = fechaAntes ? r.e(4, null, null, { tipo: 'incidente', fase: 'fecha', id: 'i2' }) : r.e(4, null, null, { tipo: 'incidente', fase: 'fecha', id: 'i1' });
      return { terceiro, fecha, r };
    };
    const a = roda(3, false), b = roda(3, true), c = roda(2, true);
    const espera = so1(a.terceiro, 'guardiao_surge')[0];
    return espera?.espera === true && espera.fila === 1 && espera.causa === 3 && !('cova' in espera) && T.frase(espera).includes('espera a vez')
      && so1(a.fecha, 'guardiao_surge')[0]?.cova === 'nos' && so1(a.fecha, 'guardiao_vencido')[0]?.cova === 'nos'
      && so1(b.fecha, 'guardiao_vencido')[0]?.espera === true && so1(b.fecha, 'guardiao_vencido')[0]?.herois === 0 && b.r.p.placar.guardioes === 0 && b.r.ret().guardiaoEsperando === 0
      && !c.terceiro.length && c.terceiro.absorvido === 'as duas covas ocupadas: espera a vez' && !c.fecha.length && c.fecha.absorvido === 'fechou antes de surgir';
  });
  caso('nomes para quem assiste: o nome vem sempre primeiro, sozinho (nunca "Nome (Classe)"); com nome ou título a frase nunca imprime o código; sem eles, a frase de antes', () => {
    const { g, lances, p } = demo();
    const op = T.nomesDaGravacao(g, () => M.retrato(p));
    const codigos = g.config.herois.map((x) => x.quem);
    const comNome = lances.filter((l) => l.heroi).map((l) => T.frase(l, op));
    const soTitulo = lances.filter((l) => l.heroi).map((l) => T.frase(l, { heroiTitulo: (id) => (id === l.heroi ? 'Baluarte' : null) }));
    const l1 = { tipo: 'suprema', heroi: 'h-ana', familia: 'criar' };
    return comNome.length > 30 && comNome.every((f) => !codigos.some((c) => f.includes(c))) && soTitulo.every((f) => !codigos.some((c) => f.includes(c)))
      && T.frase(l1, op) === 'Ana solta a SUPREMA: habilidade de criar' && T.frase(l1) === 'h-ana solta a SUPREMA: habilidade de criar'
      && T.nomeDoHeroi('h-ana', op) === 'Ana' && T.nomeDoHeroi('h-ana', op, false) === 'Ana' && comNome.every((f) => ![...Object.values(A.ARQUETIPOS).map((x) => x.titulo), 'Aprendiz'].some((t) => f.includes(`(${t})`)))
      && T.frase({ tipo: 'heroi_entra', heroi: 'h-ana', classe: 'guardiao', nivel: 4, rota: 'meio' }, op) === 'Ana entra na arena na rota do meio: classe Baluarte, nível 4'
      && T.frase({ tipo: 'classe', heroi: 'h-ana', classe: 'arquimago' }, op) === 'Ana passa à classe Arquimago'
      && T.frase(l1, { nome: { 'h-ana': '  ' } }) === 'h-ana solta a SUPREMA: habilidade de criar' && T.nomeDoHeroi('__proto__', { nome: {} }) === '__proto__';
  });
  caso('determinismo: o código das regras não usa Math.random, Date.now nem new Date', () => {
    const fonte = ['motor.js', 'regras.js', 'index.js', 'fonte-simulada.js', 'git.js'].map((f) => fs.readFileSync(path.join(RAIZ, 'public/arena/partida', f), 'utf8').replace(/\/\/.*$/gm, '')).join('\n');
    return !/Math\.random|Date\.now|performance\.now|new Date\(\)/.test(fonte.replace(/new Date\(meiaNoite \+ 12 \* H\)|new Date\(mn \+ 12 \* H\)/g, ''));
  });
  caso('simulação marcada: todo envelope da fonte simulada leva sim e o retrato diz simulação', () => {
    const gs = [S.dezMinutos(), S.diaComprimido(), S.simularTime({ dias: 2 })];
    return gs.every((g) => g.simulacao === true && g.envelopes.every((e) => e.sim === true) && M.retrato(M.tocar(g).partida).simulacao === true);
  });
  caso('a fonte simulada: o dia comprimido (versão 2) gera todos os tipos de lance; a partida curta (a padrão), todos menos a pressão (que pede 1 h) e o trabalho longo (que a 3 tirou)', () => {
    const t = (g) => new Set(M.tocar(g, g.envelopes.at(-1).em + 20 * MIN).lances.map((l) => l.tipo));
    const dia = t(S.diaComprimido()), curta = t(S.dezMinutos());
    const trabalho = M.LANCES.filter((x) => x !== 'acao'); // as fontes do trabalho não têm ação: a sessão das ações (partidaDeAcoes) tem
    return trabalho.every((x) => dia.has(x)) && trabalho.filter((x) => !curta.has(x)).join() === 'trabalho_longo,pressao' && !dia.has('acao') && !curta.has('acao') && t(S.partidaDeAcoes()).has('acao') && S.dezMinutos().regras === M.VERSAO_REGRAS;
  });
  caso('cinco minutos e cinco semanas: objetivos de 3 e de 300 tarefas, informados pelo servidor, derrubam as torres em ordem e fecham no Núcleo', () => {
    const roda = (tarefas, passo) => {
      const r = roteiro({ projetos: ['pm', 'pc', 'pb'], objetivo: { id: 'o', tarefas } });
      ondasNasTresRotas(r);
      // o servidor (aqui, a fonte simulada) informa o progresso a cada 1/12 do plano e a vitória na última tarefa
      const brutos = []; for (let i = 1; i <= tarefas; i++) brutos.push([T0 + (300 + i * passo) * 1000, 'a', 'pm', { tipo: 'tarefa_concluida', id: `t${i}` }]);
      const tudo = [...brutos, ...S.informarObjetivo(brutos, { id: 'o', tarefas })].sort((x, y) => x[0] - y[0]);
      for (const [em, q, pj, ev] of tudo) r.e((em - T0) / 1000, q, pj, ev);
      r.ate(300 + tarefas * passo + 600);
      const quedas = so1(r.todos, 'torre_cai').map((l) => r.p.torres.find((t) => t.id === l.torre));
      const emOrdem = [0, 1, 2].every((x) => quedas.filter((t) => t.rota === x).map((t) => t.tier).join() === '1,2,3');
      return quedas.length === 11 && emOrdem && r.ret().fim === 'vitoria' && so1(r.todos, 'nucleo_cai').length === 1;
    };
    return roda(3, 100) && roda(300, 35 * 24 * 36 / 3);
  });
  caso('cinco minutos e cinco semanas (versão 2, histórico): objetivos de 3 e de 300 tarefas derrubam as torres em ordem e fecham no Núcleo', () => {
    const roda = (tarefas, passo) => {
      const r = roteiro({ versao: 2, objetivo: { id: 'o', tarefas } });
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

  // ---------------- rodada 5: a versão 3 é a padrão; as gravações antigas tocam como antes ----------------
  // as assinaturas foram gravadas antes da rodada 5 (01/12/2026, 20h05), com o código da rodada 4: sha256 do estado e
  // dos lances de cada gravação tocada até 20 min depois do último envelope
  caso('padrão: novaPartida usa a versão 3; as gravações da 1 e da 2 tocam byte a byte como antes da rodada 5; o dia comprimido traz a versão 2', () => {
    const ASSINATURAS = {
      'curta-v2': '2d1f8a0277160030dbe0144ca4ef5131c9e6d7d5ae2b8b95c58895c27812dfd7', 'curta-v1': 'e08646a50faa7afb4402ac073a4e12f9d8dfd4ae4d2715a852d3d981acd5f478',
      'dia-v2': 'f539c3248668d64dccef30d9ded6e84d63d155857e07d4a755ee396eafa117b4', 'dia-v1': 'f61d2da19e28a0685f0a066827a10480891f9767b9e0c43da1cbab83079fcea7',
      'time5d-v2': '028405a8de960ef915471a007574f583986758f4a86ce8a105099263568f3e9c', 'time5d-v1': '76e58475f5bf5dc8734d55901f0d542c6a92dc4aed062219ee095217654ed97b',
      'curta-v3': 'b3fa8e356e1dac0000f5db4040cf7e3d56fd8732c7e03434536c6748cf5a4b62',
    };
    const sig = (g) => { const { partida, lances } = M.tocar(g, g.envelopes.at(-1).em + 20 * MIN); return crypto.createHash('sha256').update(JSON.stringify(partida)).update(JSON.stringify(lances)).digest('hex'); };
    const um = (g) => ({ ...g, regras: 1, config: { ...g.config, versao: 1 } });
    const c = S.dezMinutos({ versao: 2 }), d = S.diaComprimido(), t = S.simularTime({ dias: 5, semente: 7, versao: 2 });
    const agora = { 'curta-v2': sig(c), 'curta-v1': sig(um(c)), 'dia-v2': sig(d), 'dia-v1': sig(um(d)), 'time5d-v2': sig(t), 'time5d-v1': sig(um(t)), 'curta-v3': sig(S.dezMinutos({ versao: 3 })) };
    const mudou = Object.keys(ASSINATURAS).filter((k) => agora[k] !== ASSINATURAS[k]);
    if (mudou.length && !silencioso) console.log('    tocam diferente de antes:', mudou.join(', '));
    // a gravação sem a versão por extenso na configuração (como eram as da 2) toca pela `regras`
    const semVersao = { ...c, config: { ...c.config } }; delete semVersao.config.versao;
    return !mudou.length && sig(semVersao) === ASSINATURAS['curta-v2'] && M.novaPartida({}).versao === 3 && M.VERSAO_REGRAS === 3 && d.regras === 2 && d.config.versao === 2
      && S.dezMinutos().regras === 3 && S.simularTime({ dias: 1 }).regras === 3 && M.gravar({ config: {}, envelopes: [] }).regras === 3 && M.tocar(M.gravar({ config: { inicioEm: T0 }, envelopes: [] })).partida.versao === 3;
  });

  // ---------------- rodada 5: o minuto do time (versão 4) ----------------
  const porMinuto = (ls) => { const c = {}; for (const l of ls) { const m = Math.floor(l.em / MIN); c[m] = (c[m] || 0) + 1; } return c; };
  caso('minuto do time (versão 4): a presença de vários heróis no mesmo minuto sai num lance só, no fim do minuto, com n e a lista', () => {
    const r = roteiro({ versao: 4 });
    r.e(0, 'a', 'p', { tipo: 'lendo' }); r.e(10, 'b', 'p', { tipo: 'lendo' }); r.e(20, 'c', 'p', { tipo: 'lendo' });
    const ls = r.ate(300);
    const desc = so1(ls, 'heroi_descansa');
    const fim = Math.floor((T0 + 180_001) / MIN) * MIN + MIN - 1;
    return desc.length === 1 && desc[0].n === 3 && desc[0].herois.join() === 'a,b,c' && desc[0].heroi === 'a' && desc[0].em === fim && desc[0].causas.length === 3
      && T.frase(desc[0], { nome: { a: 'Ana', b: 'Beto', c: 'Caio' } }) === 'Ana, Beto e Caio descansam onde estão' && r.ret().herois.every((h) => h.estado === 'descansa');
  });
  caso('minuto do time (versão 4): quem descansa e volta no mesmo minuto não tem lance de descanso; o lance de jogo sai na hora; o evento só de presença diz por que não tem lance', () => {
    const r = roteiro({ versao: 4 });
    r.e(0, 'a', 'p', { tipo: 'lendo' });
    const ate = r.ate(181); // às 3 min o herói descansa (a presença espera o fim do minuto)
    const volta = r.e(200, 'a', 'p', { tipo: 'commit', commit: { tipo: 'feat', ref: 'x' } }); // e volta antes de o minuto acabar
    const depois = r.ate(400);
    const so = r.e(500, 'a', 'p', { tipo: 'lendo' }); // um evento que só daria presença
    const fimDele = r.ate(700);
    return !so1([...ate, ...volta, ...depois], 'heroi_descansa').filter((l) => l.em < T0 + 240_000).length && so1(volta, 'onda_sai')[0]?.em === T0 + 200_000
      && so.absorvido === 'presença: sai no fim do minuto' && so1(fimDele, 'heroi_trabalha')[0]?.em === T0 + 539_999;
  });
  caso('minuto do time (versão 4): o lance de jogo nunca é cortado; a presença só entra no espaço que sobra dos 6; o mesmo item de vários heróis no mesmo instante é um lance só', () => {
    const r = roteiro({ versao: 4, projetos: ['p1', 'p2'] });
    r.e(0, 'a', 'p1', { tipo: 'lendo' }); r.e(5, 'b', 'p1', { tipo: 'lendo' }); // os dois descansam às 3:00 e 3:05
    r.ate(179);
    // o minuto 3 com seis lances de jogo do time: dois Guardiões, dois CI vermelhos, a publicação e a mana
    const ls = [...r.e(181, null, null, { tipo: 'incidente', fase: 'abre', id: 'i1' }), ...r.e(182, null, null, { tipo: 'auditoria', fase: 'abre', id: 'a1' }), ...r.e(183, null, 'p1', { tipo: 'ci', fase: 'fim', ok: false }),
      ...r.e(184, null, 'p2', { tipo: 'ci', fase: 'fim', ok: false }), ...r.e(185, 'c', null, { tipo: 'publicacao', ok: true }), ...r.e(186, null, null, { tipo: 'mana', fracao: 0.7 }), ...r.ate(400)];
    const no3 = ls.filter((l) => Math.floor((l.em - T0) / MIN) === 3);
    // a lanterna dos três heróis que estavam na cova quando o Guardião cai: um lance com n 3
    const q = roteiro({ versao: 4 });
    q.e(0, null, null, { tipo: 'incidente', fase: 'abre', id: 'i' }); q.e(1, 'a', 'p', { tipo: 'lendo' }); q.e(2, 'b', 'p', { tipo: 'lendo' }); q.e(3, 'c', 'p', { tipo: 'lendo' });
    const vence = q.e(60, null, null, { tipo: 'incidente', fase: 'fecha', id: 'i' });
    const lan = so1(vence, 'item');
    return no3.length === 6 && !so1(no3, 'heroi_descansa').length && no3.map((l) => l.tipo).join() === 'guardiao_surge,guardiao_surge,adversarias_surgem,adversarias_surgem,mensageiro,mana'
      && r.ret().herois.filter((h) => h.estado === 'descansa').length === 2 && lan.length === 1 && lan[0].n === 3 && lan[0].herois.join() === 'a,b,c' && T.frase(lan[0]).startsWith('a, b e c ganham o item');
  });
  caso('minuto do time (versão 4): a mesma gravação dá os mesmos lances, na mesma ordem, em qualquer cadência de avancar; a presença nunca passa do espaço do minuto', () => {
    const g = S.dezMinutos({ versao: 4 });
    const toca = (passo) => {
      const p = M.novaPartida({ ...g.config, versao: g.regras, simulacao: true }); const ls = []; let i = 0;
      for (let t = g.envelopes[0].em; t <= g.envelopes.at(-1).em + 10 * MIN; t += passo) { while (i < g.envelopes.length && g.envelopes[i].em <= t) ls.push(...M.aplicar(p, g.envelopes[i++])); ls.push(...M.avancar(p, t)); }
      return JSON.stringify(ls);
    };
    const a = toca(1000), b = toca(333), c = toca(16), d = toca(7919), e = toca(61_000);
    const ref = M.tocar(g, g.envelopes.at(-1).em + 10 * MIN).lances;
    // na partida curta (densa de propósito) o jogo passa de 6 em alguns minutos: o lance de jogo nunca é cortado, a presença sim
    const presenca = (l) => l.tipo === 'heroi_descansa' || l.tipo === 'classe' || (l.tipo === 'heroi_trabalha' && l.modo !== 'guardiao') || (l.tipo === 'sequencia' && l.fase === 'fecha');
    const tot = porMinuto(ref), jogo = porMinuto(ref.filter((l) => !presenca(l)));
    return g.regras === 4 && a === b && b === c && c === d && d === e && JSON.stringify(ref) === a && Object.keys(tot).every((m) => tot[m] <= Math.max(6, jogo[m] || 0));
  });
  caso('minuto do time (versão 4): quem vai à cova do Guardião não "trabalha na rota" no mesmo minuto (na versão 3 o mesmo evento dá os dois lances, e a 3 fica como é)', () => {
    const roda = (v) => {
      const r = roteiro({ versao: v });
      r.e(0, 'a', 'p', { tipo: 'lendo' }); r.e(400, null, null, { tipo: 'incidente', fase: 'abre', id: 'i' });
      const ls = [...r.e(401, 'a', 'p', { tipo: 'terminal' }), ...r.ate(600)];
      return so1(ls, 'heroi_trabalha').map((l) => l.modo).join();
    };
    return roda(3) === 'guardiao,terminal' && roda(4) === 'guardiao';
  });
  caso('meta do minuto (versão 4): nenhuma das oito sementes passa de 6 lances num minuto, em nenhum perfil (32 meses simulados)', () => {
    let pior = 0;
    for (const perfil of ['pequenos', 'grandes', 'agente', null]) for (const sem of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const g = S.simularTime({ dias: 30, semente: sem, perfis: perfil ? [{ perfil, quem: `h-${perfil}`, projeto: 'p-app' }] : undefined, versao: 4 });
      const p = M.novaPartida({ ...g.config, versao: g.regras, simulacao: true }); const ls = []; let prox = g.config.inicioEm;
      for (const env of g.envelopes) { while (prox <= env.em && !p.fim) { ls.push(...M.avancar(p, prox)); prox += 5 * MIN; } ls.push(...M.aplicar(p, env)); }
      pior = Math.max(pior, ...Object.values(porMinuto(ls)));
    }
    if (!silencioso) console.log(`    pior minuto nos 32 meses: ${pior} lances`);
    return pior <= 6;
  });

  // ---------------- rodada 5: os apelidos, a etiqueta de versão e o elenco real ----------------
  caso('apelidos: dois códigos da mesma pessoa viram um herói só quando a configuração informa; sem isso, nada muda; o apelido nunca vira herói à parte', () => {
    const r = roteiro({ herois: [{ quem: 'ana', apelidos: ['ana2', 'ana3', 'ana', '__proto__'] }, { quem: 'ana2' }] });
    const a = r.e(1, 'ana2', 'p', { tipo: 'commit', commit: { tipo: 'feat', ref: 'x' } });
    const b = r.e(40, 'ana3', 'p', { tipo: 'commit', commit: { tipo: 'feat', ref: 'y' } });
    const sem = roteiro(); sem.e(1, 'ana2', 'p', { tipo: 'commit', commit: { tipo: 'feat', ref: 'x' } }); sem.e(40, 'ana', 'p', { tipo: 'lendo' });
    const p0 = M.novaPartida({ inicioEm: T0, herois: [{ quem: 'ana' }] });
    return so1(a, 'onda_sai')[0]?.heroi === 'ana' && so1(b, 'onda_sai')[0]?.heroi === 'ana' && r.p.ordemHerois.join() === 'ana' && r.ret().herois.length === 1
      && sem.p.ordemHerois.join() === 'ana2,ana' && !('apelidos' in p0) && !('time' in p0) && JSON.stringify(Object.prototype) === '{}';
  });
  caso('apelidos no git: os e-mails da mesma pessoa viram um herói; a gravação leva só códigos, nunca o e-mail', () => {
    const texto = [
      '@@aaaa1111aaaa1111aaaa1111aaaa1111aaaa1111|1764590000|ana@x.com||feat: mapa', '12\t1\tpublic/a.js', '',
      '@@bbbb2222bbbb2222bbbb2222bbbb2222bbbb2222|1764590600|ana.casa@y.com|aaaa|fix: rio', '4\t2\tpublic/b.js', '',
      '@@cccc3333cccc3333cccc3333cccc3333cccc3333|1764591200|beto@x.com|bbbb|feat: tela', '20\t0\tpublic/c.js', '',
    ].join('\n');
    const commits = G.lerGitLog(texto);
    const sem = G.gitParaEnvelopes(commits), com = G.gitParaEnvelopes(commits, { herois: [{ id: 'ana', nome: 'Ana', tipo: 'pessoa', apelidos: ['ana@x.com', 'ana.casa@y.com'] }] });
    const g = M.gravar({ config: com.config, envelopes: com.envelopes, fonte: 'git' });
    const { partida } = M.tocar(g, com.envelopes.at(-1).em + 10 * MIN);
    return sem.config.herois.length === 3 && com.config.herois.length === 2 && com.config.herois[0].quem === 'ana' && com.config.herois[0].nome === 'Ana' && com.config.herois[0].apelidos.length === 2
      && !JSON.stringify(com).includes('@') && partida.ordemHerois.length === 2 && partida.herois.ana.nome === 'Ana';
  });
  caso('etiqueta de versão no git: cada uma vira marco informado; com objetivo, a última é a vitória; sem etiqueta, nenhuma torre cai, e a nota diz isso', () => {
    const texto = [
      '@@aaaa1111aaaa1111aaaa1111aaaa1111aaaa1111|1764590000|ana@x.com||feat: mapa', '120\t1\tpublic/a.js', '',
      '@@bbbb2222bbbb2222bbbb2222bbbb2222bbbb2222|1764597200|ana@x.com|aaaa|feat: rio', '40\t2\tdocs/b.md', '',
      '@@cccc3333cccc3333cccc3333cccc3333cccc3333|1764604400|beto@x.com|bbbb|feat: tela', '200\t0\tscripts/c.js', '',
      '@@dddd4444dddd4444dddd4444dddd4444dddd4444|1764611600|beto@x.com|cccc|feat: mais', '20\t0\tpublic/d.js', '',
    ].join('\n');
    const commits = G.lerGitLog(texto);
    const et = [{ nome: 'v0.1', hash: 'bbbb2222bbbb' }, { nome: 'v0.2.0', hash: 'cccc3333' }, { nome: 'v1.0', hash: 'dddd4444dddd' }, { nome: 'experimento', hash: 'aaaa1111' }, { nome: 'v9', hash: 'ffff9999' }];
    const nada = G.gitParaEnvelopes(commits), aberto = G.gitParaEnvelopes(commits, { etiquetas: et }), vence = G.gitParaEnvelopes(commits, { etiquetas: et, objetivo: { id: 'lancar' } });
    const ate = G.gitParaEnvelopes(commits, { etiquetas: et, objetivo: { id: 'lancar', etiqueta: 'v0.2.0' } });
    const obj = (x) => x.envelopes.filter((e) => e.ev.tipo === 'objetivo').map((e) => e.ev);
    const toca = (x) => M.tocar(M.gravar({ config: x.config, envelopes: x.envelopes, fonte: 'git' }), x.envelopes.at(-1).em + 30 * MIN);
    const tn = toca(nada), ta = toca(aberto), tv = toca(vence);
    return /nenhuma torre cai/.test(nada.nota) && !obj(nada).length && tn.partida.placar.torres === 0 && !aberto.nota
      && obj(aberto).map((e) => `${e.cumpridos}/${e.marcos}`).join() === '1/4,2/4,3/4' && !obj(aberto).some((e) => e.fim) && !ta.partida.fim && ta.partida.placar.torres > 0
      && obj(vence).map((e) => `${e.cumpridos}/${e.marcos}${e.fim ? ':' + e.fim : ''}`).join() === '1/3,2/3,3/3:vitoria' && tv.partida.fim === 'vitoria' && vence.config.objetivo.id === 'lancar'
      && obj(ate).length === 2 && obj(ate)[1].fim === 'vitoria' && G.gitParaEnvelopes(commits, { etiquetas: et, versao: 2 }).envelopes.every((e) => e.ev.tipo !== 'objetivo');
  });
  caso('elenco: nome, tipo, papel e epíteto do herói vão ao retrato e às frases; o nome vem primeiro e a classe fica na ficha; a marca da empresa (time) vai ao retrato', () => {
    const herois = [{ quem: 'h1', nome: 'Ana Souza', tipo: 'pessoa', papel: 'a líder', epiteto: 'a que fecha torres' }, { quem: 'h2', nome: 'Robô', tipo: 'agente' }, { quem: 'h3', nome: '  ', tipo: 'gato', papel: 7 }];
    const r = roteiro({ herois, time: { nome: 'A Empresa', marca: '/arena/local/marca/x/empresa.json' } });
    const ent = so1(r.e(1, 'h1', 'p', { tipo: 'sessao_inicio' }), 'heroi_entra')[0];
    r.e(2, 'h2', 'p', { tipo: 'lendo' }); r.e(3, 'h3', 'p', { tipo: 'lendo' });
    const ret = r.ret(), a = ret.herois.find((h) => h.id === 'h1'), b = ret.herois.find((h) => h.id === 'h2'), c = ret.herois.find((h) => h.id === 'h3');
    const op = T.nomesDaGravacao({ config: { herois } }, () => ret);
    const fora = [{ marca: 'https://x.com/a.json' }, { marca: '/a/../b' }, { marca: '//x.com/a' }, 'texto'].map((t) => 'time' in M.novaPartida({ time: t }));
    return a.nome === 'Ana Souza' && a.tipo === 'pessoa' && a.papel === 'a líder' && a.epiteto === 'a que fecha torres' && a.classe && b.tipo === 'agente' && b.agente === true
      && !('nome' in c) && !('tipo' in c) && !('papel' in c) && ret.time.nome === 'A Empresa' && ret.time.marca === '/arena/local/marca/x/empresa.json' && fora.every((x) => !x)
      && T.frase(ent, op) === 'Ana Souza, a que fecha torres, entra na arena na rota do meio (a líder): classe Aprendiz, nível 1'
      && !r.todos.some((l) => JSON.stringify(l).includes('Empresa') || JSON.stringify(l).includes('Ana Souza'));
  });

  // ---------------- as nossas ações (direção do dono, 01/12/2026, 21h20) ----------------
  // um envelope válido de cada tipo, com todos os campos que o contrato tem
  const ACAO_VALIDA = {
    ordem: { intencao: 'criar', forca: 0.8, tamanho: 'longa', canal: 'voz', aparelho: 'celular' },
    reacao: { veredito: 'reprova', forca: 0.9, alvo: 'e1' },
    plano: { fase: 'abre', passos: 5 },
    convocacao: { equipe: 'elenco', papeis: 4, modelo: 'opus', oficio: 'roteiro' },
    equipe_volta: { equipe: 'elenco', resultado: 'caiu', nota: 7.5, oficio: 'roteiro' },
    juri: { fase: 'fecha', equipe: 'mapa', notas: [9.5, 9.6, 9.5, 9.7], mediana: 9.55, resultado: 'aprovado' },
    captura: { fase: 'tira', fila: 3, segundos: 12 },
    medida: { metrica: 'fps', valor: 58.5, referencia: 60, unidade: 'fps', ok: false },
    teste: { bateria: 'partida', passou: 120, falhou: 2 },
    envio_git: { remotos: 2, commits: 3, ok: true },
    energia: { janela: 0.43, semanal: 0.61, ritmo: 'segura', conta: 'c3' },
    troca_de_conta: { de: 'c3', para: 'c4', motivo: 'cota_semanal' },
    entrega: { formato: 'video', segundos: 40 },
    recado: { de: 'geral', para: 'partida', natureza: 'ordem' },
    portao: { estado: 'interno' },
    interacao_negocio: { lado: 'operadora', fase: 'chega', equipe: 'operacao' },
  };
  const umaAcao = (tipo, extra = {}, cfg = {}) => {
    const r = roteiro(cfg);
    const ls = r.e(10, 'h-dir', null, { tipo, ...ACAO_VALIDA[tipo], id: 'f1', frente: 'f-a', ...extra });
    return { r, ls, a: ls.filter((l) => l.tipo === 'acao') };
  };
  caso('ações: cada tipo vira um lance acao com o tipo, os campos conferidos, quem e causa; nada vira onda, tropa, herói ou torre (só o júri aprovado derruba)', () => {
    let ok = M.TIPOS_ACAO.length === 16 && M.TIPOS_ACAO.every((t) => ACAO_VALIDA[t]) && M.LANCES.includes('acao');
    for (const tipo of M.TIPOS_ACAO) {
      const { r, ls, a } = umaAcao(tipo);
      const l = a[0];
      const campos = Object.entries({ ...ACAO_VALIDA[tipo], id: 'f1', frente: 'f-a' }).every(([k, v]) => JSON.stringify(l?.[k]) === JSON.stringify(v));
      const jogo = ls.filter((x) => x.causa !== 'relogio' && x.tipo !== 'acao' && !(tipo === 'juri' && x.tipo === 'torre_cai'));
      if (!(a.length === 1 && l.acao === tipo && l.causa === 1 && l.quem === 'h-dir' && l.rota === 'meio' && l.primeira === true && campos && !jogo.length && !r.ret().herois.length)) { ok = false; if (!silencioso) console.log('    tipo', tipo, JSON.stringify(ls)); }
    }
    // a sessão simulada das ações traz os dezesseis tipos, e o trabalho de fundo segue com as regras do jogo
    const g = S.partidaDeAcoes();
    const ls = M.tocar(g, g.envelopes.at(-1).em + MIN).lances;
    return ok && M.TIPOS_ACAO.every((t) => ls.some((l) => l.tipo === 'acao' && l.acao === t)) && ls.some((l) => l.tipo === 'onda_sai') && g.simulacao === true && g.envelopes.every((e) => e.sim === true);
  });
  caso('ações: texto livre recusado em todo campo de todo tipo (e campo que o tipo não tem, quem com nome, código com ponto ou arroba), antes de o relógio andar', () => {
    const TEXTO = 'o dono disse isto';
    let ok = true;
    const recusa = (tipo, ev, quem = 'h-dir', motivos = Object.values(M.MOTIVOS_ACAO)) => {
      const p = M.novaPartida({ inicioEm: T0, objetivo: { id: 'o1' } });
      M.aplicar(p, { seq: 1, em: T0, quem: 'h-dir', ev: { tipo: 'ordem' } });
      const antes = JSON.stringify(p);
      const ls = M.aplicar(p, { seq: 2, em: T0 + 5 * MIN, quem, ev: { tipo, ...ev } });
      const certo = ls.length === 0 && motivos.includes(ls.absorvido) && JSON.stringify(p) === antes && !String(ls.absorvido).includes(TEXTO) && !JSON.stringify(ls.campo || '').includes(' ');
      if (!certo) { ok = false; if (!silencioso) console.log('    aceitou', tipo, JSON.stringify(ev), quem, ls.absorvido); }
    };
    for (const tipo of M.TIPOS_ACAO) {
      const base = { ...ACAO_VALIDA[tipo] };
      for (const k of [...Object.keys(M.CAMPOS_COMUNS), ...Object.keys(M.ACOES[tipo].campos)]) {
        recusa(tipo, { ...base, [k]: TEXTO });
        recusa(tipo, { ...base, [k]: { texto: TEXTO } });
        recusa(tipo, { ...base, [k]: [TEXTO] });
      }
      recusa(tipo, { ...base, mensagem: TEXTO }, 'h-dir', [M.MOTIVOS_ACAO.campo]);
      recusa(tipo, { ...base, texto: 'curto' }, 'h-dir', [M.MOTIVOS_ACAO.campo]);
      recusa(tipo, base, 'Ana Souza', [M.MOTIVOS_ACAO.quem]);
      recusa(tipo, base, 'a@b.com', [M.MOTIVOS_ACAO.quem]);
    }
    // os códigos: sem ponto, sem arroba, sem barra, sem nome interno do JavaScript, até 32
    for (const v of ['a@b.com', 'arquivo.txt', 'a/b', '__proto__', 'constructor', 'toString', 'x'.repeat(33), '-x', ' x']) recusa('convocacao', { equipe: v }, 'h-dir', [M.MOTIVOS_ACAO.texto]);
    // o número em texto não é número; a opção fora da lista é recusada
    recusa('ordem', { forca: '0.5' }, 'h-dir', [M.MOTIVOS_ACAO.numero]);
    recusa('ordem', { canal: 'carta' }, 'h-dir', [M.MOTIVOS_ACAO.texto]);
    recusa('juri', { fase: 'fecha', notas: [9, 'dez'] }, 'h-dir', [M.MOTIVOS_ACAO.numero]);
    recusa('juri', { fase: 'fecha', notas: Array(10).fill(9) }, 'h-dir', [M.MOTIVOS_ACAO.numero]);
    // o número fora da faixa é aparado; o obrigatório que falta recusa
    const ap = umaAcao('ordem', { forca: 7 }).a[0], ne = umaAcao('captura', { fila: -4, segundos: 1e9 }).a[0];
    recusa('reacao', {}, 'h-dir', [M.MOTIVOS_ACAO.falta]);
    recusa('juri', { fase: 'voto' }, 'h-dir', [M.MOTIVOS_ACAO.falta]);
    // nenhuma recusa gasta o seq: o envelope seguinte, válido, com o mesmo seq, entra
    const p = M.novaPartida({ inicioEm: T0 });
    M.aplicar(p, { seq: 1, em: T0, ev: { tipo: 'ordem', canal: TEXTO } });
    const depois = M.aplicar(p, { seq: 1, em: T0, ev: { tipo: 'ordem', canal: 'voz' } });
    return ok && M.eAcao('teste', { passou: null, falhou: null, bateria: 'x' }) === false && ap.forca === 1 && ne.fila === 0 && ne.segundos === 3600 && depois.some((l) => l.tipo === 'acao' && l.canal === 'voz');
  });
  caso('ações: rajada absurda recusada (mais de 120 num minuto, ou 40 do mesmo tipo); o teto de lances por minuto nunca corta ação, nas versões 2, 3 e 4', () => {
    const conta = (v, tipos, n) => {
      const r = roteiro({ versao: v });
      let a = 0;
      for (let i = 0; i < n; i++) a += r.e(1 + i * 0.3, 'h-dir', null, { tipo: tipos[i % tipos.length], ...ACAO_VALIDA[tipos[i % tipos.length]], ...(tipos[i % tipos.length] === 'portao' ? { estado: i % 2 ? 'aberto' : 'fechado' } : {}) }).filter((l) => l.tipo === 'acao').length;
      const prox = r.e(70, 'h-dir', null, { tipo: 'ordem' }).filter((l) => l.tipo === 'acao').length;
      return [a, prox];
    };
    const tipos = M.TIPOS_ACAO.filter((t) => t !== 'juri');
    const [um, umProx] = conta(3, ['ordem'], 60), [mix, mixProx] = conta(3, tipos, 180), [trinta] = conta(3, ['captura'], 30), [trinta4] = conta(4, ['captura'], 30), [trinta2] = conta(2, ['medida'], 30);
    return um === 40 && umProx === 1 && mix === 120 && mixProx === 1 && trinta === 30 && trinta4 === 30 && trinta2 === 30 && M.PORTA.ACOES_MINUTO === 120 && M.PORTA.ACAO_TIPO_MINUTO === 40;
  });
  caso('ações: frases secas, o nome primeiro, e na primeira vez de cada tipo a linha que explica o que a empresa faz; o código nunca no lugar do nome', () => {
    const g = S.partidaDeAcoes();
    const { partida, lances } = M.tocar(g, g.envelopes.at(-1).em + MIN);
    const op = T.nomesDaGravacao(g, () => M.retrato(partida));
    const acoes = lances.filter((l) => l.tipo === 'acao');
    const primeiras = acoes.filter((l) => l.primeira), outras = acoes.filter((l) => !l.primeira);
    const f = (l, o = op) => T.frase(l, o);
    const nomeNaFrente = acoes.filter((l) => ['O dono', 'A direção'].includes(op.nome[l.quem]) && ['ordem', 'reacao', 'plano', 'convocacao', 'envio_git', 'entrega', 'troca_de_conta', 'portao'].includes(l.acao)).every((l) => f(l).startsWith(op.nome[l.quem]));
    const semNome = M.TIPOS_ACAO.map((t) => T.frase({ tipo: 'acao', acao: t, quem: 'h-codigo-cru', causa: 1, em: 0, ...ACAO_VALIDA[t] }));
    const vazio = M.TIPOS_ACAO.map((t) => T.frase({ tipo: 'acao', acao: t, causa: 1, em: 0 }));
    return primeiras.length === 16 && new Set(primeiras.map((l) => l.acao)).size === 16
      && primeiras.every((l) => f(l).endsWith(T.EXPLICA[l.acao]) && T.explicacaoDaAcao(l.acao) === T.EXPLICA[l.acao] && !T.fraseDaAcao(l, op, { explicar: false }).includes(T.EXPLICA[l.acao]))
      && outras.every((l) => !Object.values(T.EXPLICA).some((x) => f(l).includes(x)))
      && acoes.every((l) => !f(l).startsWith('{') && !/h-dono|h-direcao|undefined|null|NaN/.test(f(l)) && /^[A-ZÉÚÓ]/.test(f(l)))
      && nomeNaFrente && semNome.every((x) => !x.includes('h-codigo-cru') && !x.includes('undefined')) && vazio.every((x) => !x.includes('undefined') && !x.startsWith('{'))
      && T.frase({ tipo: 'acao', acao: 'juri', fase: 'fecha', equipe: 'mapa', mediana: 9.55, resultado: 'aprovado', marco: true }).includes('9,55')
      && Object.values(T.EXPLICA).every((x) => x.length <= 140 && !/!|incr[ií]vel|m[aá]gic|jornada|épic/i.test(x));
  });
  caso('ações: júri que fecha aprovado é marco (cai a torre de fora ainda de pé na rota da frente, uma por vez, nunca a do Núcleo); refaz não derruba; sem resultado, sai das notas', () => {
    const r = roteiro({ projetos: ['f-m', 'f-c', 'f-b'] });
    const fecha = (s, frente, extra) => r.e(s, 'h-dir', null, { tipo: 'juri', fase: 'fecha', equipe: 'x', frente, ...extra });
    const a1 = fecha(10, 'f-c', { resultado: 'aprovado' });
    const a2 = fecha(11, 'f-c', { resultado: 'aprovado' });
    r.ate(30);
    const a3 = fecha(40, 'f-c', { notas: [9.5, 9.6, 9.5, 9.7] });
    const a4 = fecha(60, 'f-c', { resultado: 'aprovado' });
    const rf = fecha(80, 'f-b', { notas: [9.6, 9.6, 8.9, 9.8] });
    const rm = fecha(90, 'f-b', { notas: [9.4, 9.5, 9.4, 9.5] });
    const vo = r.e(95, 'h-dir', null, { tipo: 'juri', fase: 'voto', juiz: 2, nota: 9.6, frente: 'f-b' });
    r.ate(200);
    const quedas = so1(r.todos, 'torre_cai');
    const acao = (ls) => ls.find((l) => l.tipo === 'acao');
    // sem frente: a de fora mais rachada; empate, meio
    const s = roteiro(); const sf = s.e(5, 'h-dir', null, { tipo: 'juri', fase: 'fecha', resultado: 'aprovado' });
    return quedas.map((q) => q.torre).join() === 'eles-cima-1,eles-cima-2,eles-cima-3' && quedas[0].causa === 1 && quedas[1].causa === 2 && quedas[1].em - quedas[0].em === 8000 && quedas[2].causa === 3
      && acao(a1).marco === true && acao(a3).resultado === 'aprovado' && acao(a3).mediana === 9.55 && acao(a3).calculado === true && acao(a4).semTorre === true && acao(a4).marco === true
      && acao(rf).resultado === 'refaz' && !acao(rf).marco && acao(rm).resultado === 'refaz' && acao(rm).mediana === 9.45 && acao(vo).nota === 9.6 && !vo.some((l) => l.tipo === 'torre_cai')
      && !r.todos.some((l) => l.tipo === 'nucleo_cai' || l.tipo === 'partida_fim') && r.ret().torres.filter((t) => t.caida).length === 3
      && so1(sf, 'torre_cai')[0]?.torre === 'eles-meio-1' && M.resultadoDoJuri([9.5, 9.5, 9.5]) === 'aprovado' && M.resultadoDoJuri([10, 10, 8.9]) === 'refaz' && M.mediana([9, 10]) === 9.5;
  });
  caso('ações: equipes em campo por frente (a convocação põe, a volta tira, a reconvocação não duplica, a volta sem convocação diz isso)', () => {
    const r = roteiro();
    const c = (s, equipe, frente, extra = {}) => r.e(s, 'h-dir', null, { tipo: 'convocacao', equipe, frente, papeis: 4, modelo: 'opus', oficio: 'codigo', ...extra });
    const v = (s, equipe, frente) => r.e(s, 'h-dir', null, { tipo: 'equipe_volta', equipe, frente, resultado: 'entregou', nota: 9 });
    c(1, 'mapa', 'f-mapa'); c(2, 'fotos', 'f-mapa'); c(3, 'partida', 'f-partida'); c(4, 'mapa', 'f-mapa', { papeis: 3 });
    const meio = r.ret().acoes;
    const volta = v(5, 'fotos', 'f-mapa').find((l) => l.tipo === 'acao');
    const solta = v(6, 'som', 'f-som').find((l) => l.tipo === 'acao');
    const fim = r.ret().acoes;
    const t = roteiro(); for (let i = 0; i < 60; i++) t.e(1 + i * 2, 'h-dir', null, { tipo: 'convocacao', equipe: `e${i}` });
    return meio.emCampo === 3 && meio.frentes.map((f) => `${f.frente}:${f.equipes.map((e) => e.equipe + (e.papeis || '')).join('+')}`).join() === 'f-mapa:fotos4+mapa3,f-partida:partida4'
      && volta.convocadaEm === 2 && !volta.semConvocacao && solta.semConvocacao === true && fim.emCampo === 2 && fim.frentes.map((f) => f.frente).sort().join() === 'f-mapa,f-partida'
      && t.ret().acoes.emCampo === 48 && t.ret().acoes.frentes[0].frente === null && !r.ret().herois.length
      && meio.frentes[0].equipes.every((e) => !('causa' in e) && !('frente' in e));
  });
  caso('ações: energia e contas no retrato (a ampulheta e os cristais); na versão pública, a janela e a semana vão em faixas', () => {
    const run = (publica) => {
      const r = roteiro({ publica });
      const e1 = r.e(1, null, null, { tipo: 'energia', janela: 0.43, semanal: 0.61, ritmo: 'segura', conta: 'c1' }).find((l) => l.tipo === 'acao');
      r.e(2, 'h-dono', null, { tipo: 'troca_de_conta', de: 'c1', para: 'c2', motivo: 'cota_semanal' });
      r.e(3, null, null, { tipo: 'energia', janela: 0.02 });
      r.e(4, 'h-dono', null, { tipo: 'troca_de_conta', para: 'c3' });
      return { e1, a: r.ret().acoes, todos: r.todos };
    };
    const dentro = run(false), fora = run(true);
    return dentro.e1.janela === 0.43 && dentro.e1.semanal === 0.61 && dentro.a.energia.janela === 0.02 && dentro.a.energia.semanal === 0.61 && dentro.a.energia.ritmo === 'segura' && dentro.a.energia.conta === 'c3'
      && dentro.a.contas.atual === 'c3' && dentro.a.contas.trocas === 2 && dentro.a.contas.vistas.join() === 'c1,c2,c3'
      && fora.e1.janela === 'meia' && fora.e1.semanal === 'meia' && fora.a.energia.janela === 'baixa' && fora.a.energia.semanal === 'meia'
      && !fora.todos.some((l) => l.tipo === 'acao' && l.acao === 'energia' && (typeof l.janela === 'number' || typeof l.semanal === 'number'));
  });
  caso('ações: portão fechado no começo; a ação muda o estado; repetir o estado não vira lance', () => {
    const r = roteiro();
    r.e(1, 'h-dono', null, { tipo: 'ordem' });
    const p0 = r.ret().acoes.portao;
    const ab = r.e(2, 'h-dono', null, { tipo: 'portao', estado: 'aberto' });
    const de = r.e(3, 'h-dono', null, { tipo: 'portao', estado: 'aberto' });
    const fe = r.e(4, 'h-dono', null, { tipo: 'portao', estado: 'fechado' });
    return p0 === 'fechado' && so1(ab, 'acao').length === 1 && de.length === 0 && de.absorvido === M.MOTIVOS_ACAO.portao && so1(fe, 'acao')[0]?.estado === 'fechado' && r.ret().acoes.portao === 'fechado' && !('acoes' in roteiro().ret());
  });
  caso('ações: o teste antigo { ok } segue com tropas; a bateria (passou, falhou) é ação e não faz surgir tropa; o incidente segue com o Guardião', () => {
    const r = roteiro();
    const velho = r.e(1, 'h-a', 'p1', { tipo: 'teste', ok: false });
    const bat = r.e(2, 'h-a', 'p1', { tipo: 'teste', passou: 3, falhou: 9 });
    const mist = r.e(3, 'h-a', 'p1', { tipo: 'teste', ok: true, passou: 1 });
    const inc = r.e(4, null, null, { tipo: 'incidente', fase: 'abre', id: 'i1' });
    return so1(velho, 'adversarias_surgem').length === 1 && so1(bat, 'acao')[0]?.falhou === 9 && !bat.some((l) => l.tipo.startsWith('adversarias')) && mist.length === 0 && mist.absorvido === M.MOTIVOS_ACAO.campo
      && so1(inc, 'guardiao_surge').length === 1 && !so1(inc, 'acao').length && M.eAcao('teste', { ok: true }) === false && M.eAcao('teste', { passou: 0 }) === true && M.eAcao('incidente', { fase: 'abre' }) === false;
  });
  caso('ações: compatibilidade: a demonstração e as gravações antigas não têm ação nem `acoes` no retrato; as ações postas no meio do trabalho (versão 3) não mudam nenhum lance de jogo', () => {
    const demoSem = !('acoes' in M.retrato(M.tocar(S.partidaDeDemonstracao()).partida)) && !M.tocar(S.diaComprimido()).lances.some((l) => l.tipo === 'acao');
    // a partida curta, com ações enfiadas entre os envelopes (seq renumerado): os lances de jogo, sem a causa, são os mesmos
    // (também sem a lista de projetos na configuração, com as ações em frentes novas antes de qualquer projeto: a rota de
    // cada projeto não muda por causa das ações)
    const semLista = (g0) => ({ ...g0, config: { ...g0.config, projetos: undefined } });
    const T14 = M.TIPOS_ACAO.filter((t) => t !== 'juri' && t !== 'portao');
    const compara = (g, todas = true) => {
      const extras = [{ em: g.envelopes[0].em - 1000, quem: 'h-dir', ev: { tipo: 'convocacao', equipe: 'e0', frente: 'f-nova-0' } }, { em: g.envelopes[0].em - 500, quem: 'h-dir', projeto: 'p-so-da-acao', ev: { tipo: 'ordem' } }];
      g.envelopes.forEach((e, i) => { if (i % 3 === 1) extras.push({ em: e.em + 500, quem: 'h-dir', ev: { tipo: T14[i % 14], ...ACAO_VALIDA[T14[i % 14]], frente: `f-nova-${i % 5}` } }); });
      const juntos = [...g.envelopes.map((e, i) => [e, i, 0]), ...extras.map((e, i) => [e, i, 1])].sort((a, b) => a[0].em - b[0].em || a[2] - b[2] || a[1] - b[1]).map(([e], i) => ({ ...e, seq: i + 1 }));
      const fim = g.envelopes.at(-1).em + 20 * MIN;
      const semCausa = (ls) => JSON.stringify(ls.filter((l) => l.tipo !== 'acao').map(({ causa, ...x }) => { void causa; return x; }));
      const a = M.tocar(g, fim).lances, b = M.tocar({ ...g, envelopes: juntos }, fim).lances;
      // (no dia simulado a partida acaba em vitória antes do fim do dia: a ação depois do fim fica fora, como todo evento)
      return extras.length >= 10 && (!todas || b.filter((l) => l.tipo === 'acao').length === extras.length) && semCausa(a) === semCausa(b) && a.some((l) => l.tipo === 'onda_sai');
    };
    return demoSem && compara(S.dezMinutos({ versao: 3 })) && compara(semLista(S.dezMinutos({ versao: 3 }))) && compara(semLista(S.simularTime({ dias: 1, versao: 3 })), false);
  });
  caso('ações: determinismo: a sessão das ações tocada duas vezes, por JSON e com as chaves do evento em outra ordem, dá o mesmo estado e os mesmos lances', () => {
    const g = S.partidaDeAcoes();
    const h = (x) => crypto.createHash('sha256').update(JSON.stringify(x.partida)).update(JSON.stringify(x.lances)).digest('hex');
    const inv = { ...g, envelopes: g.envelopes.map((e) => ({ ...e, ev: Object.fromEntries(Object.entries(e.ev).reverse()) })) };
    const fim = g.envelopes.at(-1).em + MIN;
    return h(M.tocar(g, fim)) === h(M.tocar(JSON.parse(JSON.stringify(g)), fim)) && h(M.tocar(g, fim)) === h(M.tocar(inv, fim)) && JSON.stringify(S.partidaDeAcoes()) === JSON.stringify(g);
  });

  // ---------------- a verdade: propriedade em milhares de sequências ----------------
  caso(`verdade (propriedade, ${nSeq} sequências): todo lance tem um evento de trabalho por trás e nenhum evento coberto some sem motivo escrito`, () => {
    const R = S.aleatorio(2026);
    const TIPOS_EV = ['sessao_inicio', 'sessao_fim', 'ativo', 'ocioso', 'lendo', 'editando', 'pedido', 'agente', 'teste', 'teste', 'commit', 'commit', 'commit', 'push', 'pr', 'ci', 'tarefa_concluida',
      'tarefa_bloqueada', 'tarefa_destravada', 'reuniao', 'gesto', 'nivel', 'publicacao', 'incidente', 'auditoria', 'mana', 'objetivo', 'desfeito', 'chamado', 'aplauso', 'xyz',
      // as nossas ações (rodada 6): um de cada tipo, às vezes com texto livre ou campo estranho (a porta recusa)
      ...M.TIPOS_ACAO, 'juri', 'juri', 'convocacao', 'equipe_volta'];
    const FECHA = new Set(['teste', 'commit', 'ci', 'tarefa_concluida', 'tarefa_destravada']);
    const PRESENCA_V4 = (l) => l.tipo === 'heroi_descansa' || l.tipo === 'classe' || (l.tipo === 'heroi_trabalha' && l.modo !== 'guardiao') || (l.tipo === 'sequencia' && l.fase === 'fecha');
    const MOTIVOS = ['envelope inválido', 'seq repetido ou fora de ordem', 'partida encerrada', 'ci pendente', 'ci verde sem tropas de CI', 'ci sem resultado', 'evento sem herói', 'tipo desconhecido',
      'sessao_fim de quem nunca entrou', 'gesto de quem não está na partida', 'nível não sobe', 'gesto desconhecido', 'já fora', 'herói já em campo', 'ocioso sem invocações', 'já na praça',
      'teste sem resultado', 'frequente: o herói já trabalha ali', 'push sem onda esperando', 'desfeito sem onda nesta partida', 'tarefa já contada', 'fim de outro objetivo', 'objetivo novo na fila',
      'objetivo sem mudança', 'commit entra na próxima onda (cadência do quartel)', 'Guardião já aberto', 'as duas covas ocupadas: espera a vez', 'fechou antes de surgir', 'nenhum Guardião aberto', 'fase desconhecida', 'mana sem fração', 'mana sem mudar a faixa', 'pausa sem mudança', 'vitória a caminho: as torres já caem', 'a queda entra na contagem do marco',
      // rodada 3: a porta do envelope (todas as versões) e a versão 3
      'em inválido', 'em salta demais à frente do relógio', 'seq inválido', 'seq salta demais', 'quem inválido', 'projeto inválido', 'heróis demais na partida',
      'teto de lances por minuto', 'tarefa sem id não conta', 'commit já visto (mesmo ref)', 'objetivo sem id', 'o marco espera uma onda chegar ao cerco',
      // rodada 4: na versão 3 a travessia é lance de tempo (sai quando a onda passa o rio, com a causa no push)
      'push: as ondas cruzam quando chegam ao rio',
      // rodada 5: na versão 4 a presença espera o fim do minuto (e sai só no espaço que sobra)
      'presença: sai no fim do minuto',
      // rodada 6: a porta das ações
      ...Object.values(M.MOTIVOS_ACAO)];
    const PORTA_SEM_SEQ = [...Object.values(M.MOTIVOS_ACAO).filter((m) => m !== M.MOTIVOS_ACAO.portao), 'em inválido', 'em salta demais à frente do relógio', 'seq inválido', 'seq salta demais', 'quem inválido', 'projeto inválido'];
    let ok = true, nLances = 0, nAbs = 0;
    const erro = (m) => { if (ok && !silencioso) console.log('   ', m); ok = false; };
    for (let s = 0; s < nSeq && ok; s++) {
      // um terço das sequências em cada versão: a 2 (as gravações antigas), a 3 (a padrão) e a 4 (o minuto do time)
      const p = M.novaPartida({ inicioEm: T0, fuso: -180, objetivo: { id: 'o', marcos: R.entre(0, 5), tarefas: R.entre(0, 8) }, publica: R.chance(0.5), versao: R.um([2, 3, 4]) });
      const vidaVista = {};
      const porSeq = new Map();
      const todosDaSeq = [];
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
        if (tipo === 'objetivo') Object.assign(ev, R.chance(0.2) ? { fim: R.um(['tregua', 'vitoria']) } : { progresso: R() , cumpridos: R.entre(0, 5) }, R.chance(0.6) ? { id: 'o' } : {});
        if (tipo === 'desfeito') { ev.alvo = R.um(['commit', 'publicacao']); ev.ref = `r${R.entre(0, 6)}`; }
        if (tipo === 'nivel') ev.nivel = R.entre(1, 9);
        if (tipo === 'gesto') ev.gesto = 'acenar';
        if (tipo === 'agente') ev.paralelo = R.entre(1, 15);
        if (tipo === 'publicacao') ev.ok = R.chance(0.7);
        if (M.TIPOS_ACAO.includes(tipo) && (tipo !== 'teste' || R.chance(0.5))) {
          Object.assign(ev, ACAO_VALIDA[tipo], { frente: R.um(['p0', 'p1', 'p2', 'f9']) });
          if (tipo === 'teste') delete ev.ok;
          if (tipo === 'juri') Object.assign(ev, R.chance(0.5) ? { resultado: R.um(['aprovado', 'refaz']) } : { resultado: undefined, mediana: undefined, notas: [R.entre(85, 100) / 10, R.entre(85, 100) / 10, R.entre(85, 100) / 10] });
          if (tipo === 'convocacao' || tipo === 'equipe_volta') ev.equipe = `e${R.entre(0, 3)}`;
          if (tipo === 'portao') ev.estado = R.um(['fechado', 'aberto', 'interno']);
          if (R.chance(0.08)) ev[R.um(Object.keys(ACAO_VALIDA[tipo]))] = 'texto livre de alguém';
          if (R.chance(0.04)) ev.mensagem = 'x';
        }
        const env = { seq: R.chance(0.03) ? i - 1 : i, em: t, quem: R.chance(0.9) ? `h${R.entre(0, 3)}` : undefined, projeto: R.chance(0.8) ? `p${R.entre(0, 4)}` : undefined, ev };
        // aplauso e marca são de quem assiste: ficam fora da ordem dos fatos (não gastam seq nem mudam a partida)
        const efeito = tipo === 'aplauso' || tipo === 'marca';
        if (!efeito) porSeq.set(env.seq, porSeq.get(env.seq) || env);
        const ls = M.aplicar(p, env);
        // a porta recusa sem gastar o seq: o envelope recusado não é o dono do seq (o seguinte com o mesmo seq pode entrar)
        if (!efeito && PORTA_SEM_SEQ.includes(ls.absorvido) && porSeq.get(env.seq) === env) porSeq.delete(env.seq);
        todosDaSeq.push(...ls);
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
          // a ação: lance `acao` só de envelope de ação, com o mesmo tipo; nenhum texto com espaço; a torre só do júri aprovado
          const deAcao = M.eAcao(e.ev.tipo, e.ev);
          if (l.tipo === 'acao' && (!deAcao || l.acao !== e.ev.tipo || l.causa !== e.seq)) erro(`acao sem envelope de ação: ${JSON.stringify(l)}`);
          if (l.tipo === 'acao' && Object.values(l).some((v) => typeof v === 'string' && /\s/.test(v))) erro(`texto livre no lance: ${JSON.stringify(l)}`);
          if (deAcao && l.tipo !== 'acao' && !(l.tipo === 'torre_cai' && e.ev.tipo === 'juri')) erro(`ação virou mecânica do jogo: ${l.tipo} de ${e.ev.tipo}`);
          const doJuri = l.tipo === 'torre_cai' && deAcao && e.ev.tipo === 'juri';
          if (doJuri && l.rota === 'nucleo') erro('o júri derrubou torre do Núcleo');
          if ((l.tipo === 'torre_cai' || l.tipo === 'torre_dano') && !doJuri && !['tarefa_concluida', 'objetivo'].includes(e.ev.tipo)) erro(`torre sem tarefa ou objetivo: ${e.ev.tipo}`);
          if (l.tipo === 'onda_sai' && e.ev.tipo !== 'commit') erro('onda sem commit');
          if (l.tipo === 'nucleo_cai' && (l.lado !== 'eles' || !['tarefa_concluida', 'objetivo'].includes(e.ev.tipo))) erro('Núcleo caiu sem objetivo cumprido');
          if (l.tipo === 'onda_recua' && e.ev.tipo !== 'desfeito') erro('onda recuou sem desfeito');
          if (l.tipo === 'onda_chega' && e.ev.tipo !== 'commit') erro('onda chegou sem commit');
          if (l.tipo === 'onda_cruza' && e.ev.tipo !== 'push') erro('onda cruzou sem push');
          if (l.tipo === 'trabalho_longo' && (!['lendo', 'editando', 'teste'].includes(e.ev.tipo) || porSeq.get(l.pedido)?.ev.tipo !== 'pedido' || porSeq.get(l.pedido)?.quem !== e.quem)) erro('trabalho longo sem pedido aberto');
          if ((l.tipo === 'habilidade' || l.tipo === 'suprema') && e.ev.tipo !== 'pedido') erro('habilidade sem pedido');
          if (l.em < e.em) erro('lance antes do fato');
          if (p.publica && l.tipo === 'mana' && l.fracao !== undefined) erro('fração da mana na pública');
          if (p.versao >= 3) {
            if (l.tipo === 'torre_cai' && !doJuri && l.rota !== 'nucleo' && !p.trabalhoRota[M.ROTAS.indexOf(l.rota)]) erro('versão 3: torre caiu em rota sem onda no cerco');
            if (l.tipo === 'torre_cai' && !doJuri && e.ev.tipo !== 'objetivo') erro('versão 3: torre caiu sem objetivo informado');
            if (l.tipo === 'nucleo_cai' && !(e.ev.tipo === 'objetivo' && e.ev.fim === 'vitoria')) erro('versão 3: Núcleo caiu sem objetivo { fim: vitoria }');
            if (l.tipo === 'torre_dano') { if (vidaVista[l.torre] === l.vida) erro('versão 3: torre_dano sem efeito'); vidaVista[l.torre] = l.vida; }
            if (l.tipo === 'trabalho_longo') erro('versão 3: trabalho_longo');
          }
        }
        void proprios;
      }
      const tail = M.avancar(p, t + 30 * 3600_000);
      for (const l of tail) if (l.causa !== 'relogio' && !porSeq.get(l.causa)) erro(`lance de tempo sem evento: ${JSON.stringify(l)}`);
      for (const l of tail) if (p.versao >= 3 && l.tipo === 'torre_cai' && porSeq.get(l.causa)?.ev.tipo !== 'juri' && l.rota !== 'nucleo' && !p.trabalhoRota[M.ROTAS.indexOf(l.rota)]) erro('versão 3: torre caiu em rota sem onda no cerco (tempo)');
      for (const l of tail) if (l.tipo === 'torre_cai' && porSeq.get(l.causa)?.ev.tipo === 'juri' && l.rota === 'nucleo') erro('o júri derrubou torre do Núcleo (tempo)');
      // versão 4: nenhum minuto passa de 6 lances quando os lances de jogo cabem (a presença só entra no espaço que sobra)
      if (p.versao === 4) {
        const tot = {}, jogo = {};
        for (const l of [...todosDaSeq, ...tail]) { const m = Math.floor(l.em / MIN); tot[m] = (tot[m] || 0) + 1; if (!PRESENCA_V4(l)) jogo[m] = (jogo[m] || 0) + 1; }
        for (const m of Object.keys(tot)) if (tot[m] > Math.max(6, jogo[m] || 0)) erro(`versão 4: a presença passou do espaço do minuto (${tot[m]} lances, ${jogo[m] || 0} de jogo)`);
      }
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
    const semTeste = [...M.REGRAS, ...M.VERSAO3, ...M.ACOES_REGRAS].filter((r) => !nomes.some((n) => n.startsWith(r.teste)));
    if (semTeste.length && !silencioso) console.log('    regras sem teste:', semTeste.map((r) => r.id).join(', '));
    const linhas = new Set(M.REGRAS.filter((r) => r.linha).map((r) => r.linha));
    // cabe numa linha: nenhuma regra traz fórmula (ela fica no exemplo), e as duas da linha 8 são curtas
    const formula = M.REGRAS.filter((r) => /[×÷]|round\(|\d\/\d/.test(r.regra)).map((r) => r.id);
    const linha8 = M.REGRAS.filter((r) => r.linha === 8);
    if (formula.length && !silencioso) console.log('    regra com fórmula:', formula.join(', '));
    return doc.startsWith(gerado) && (so ? true : semTeste.length === 0) && linhas.size === 14 && [...M.REGRAS, ...M.ACOES_REGRAS].every((r) => !r.regra.includes('\n') && r.regra.length < 240)
      && M.TIPOS_ACAO.every((t) => gerado.includes(`| \`${t}\` |`))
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
    // rodada 3: os três defeitos do júri que escaparam na rodada 2
    ['júri: o CI verde abate também as tropas de teste e de trava', "fecharFalhas(p, (f) => f.rota === r && f.motivo === 'ci', 'torre'", "fecharFalhas(p, (f) => f.rota === r, 'torre'"],
    ['júri: o fix de uma pessoa abate a falha de teste de outra', "if (tropa === 'fix') fecharFalhas(p, (x) => x.rota === r && x.motivo === 'teste' && x.heroi === h.id,", "if (tropa === 'fix') fecharFalhas(p, (x) => x.rota === r && x.motivo === 'teste',"],
    ['júri: as ondas paradas do mesmo herói não se juntam', "if (!a || !b || a.heroi !== b.heroi || a.cruzou !== b.cruzou", "if (true || !a || !b || a.heroi !== b.heroi || a.cruzou !== b.cruzou"],
    // rodada 3: a porta do envelope e a versão 3, cada defesa com o seu defeito
    ['porta: seq que salta sem limite', "if (seq - (p.ultimoSeq ?? 0) > PORTA.SALTO_SEQ)", "if (false)"],
    ['porta: seq que não é inteiro seguro', "if (!Number.isSafeInteger(seq) || seq < 0)", "if (!Number.isFinite(seq))"],
    ['porta: em que salta sem limite', "if (emBruto - p.agora > PORTA.SALTO_EM)", "if (false)"],
    ['porta: heróis sem teto', "p.ordemHerois.length >= PORTA.HEROIS)", "p.ordemHerois.length >= Infinity)"],
    ['versão 3: sem teto de lances por minuto', "if ((p.teto.n[chave] || 0) >= P.TETO_MINUTO)", "if (false)"],
    ['versão 3: a tarefa volta a contar marco e vitória', "  if (!P.MARCO_INFORMADO) {\n    derrubar(p, seq, em, out, h);", "  if (true) {\n    derrubar(p, seq, em, out, h);"],
    ['versão 3: a tarefa sem id conta', "if (!id && P.REF_UMA_VEZ) return 'tarefa sem id não conta';", ""],
    ['versão 3: objetivo sem id vale', "if (P.MARCO_INFORMADO && !id) return 'objetivo sem id';", ""],
    ['versão 3: a torre cai em rota sem trabalho', "for (const r of ORDEM_EMPATE) if (p.trabalhoRota[r])", "for (const r of ORDEM_EMPATE) if (true)"],
    ['versão 3: torre_dano sem efeito sai', "if (P.DANO_COM_EFEITO && vida === t.vida) return;", ""],
    ['versão 3: o PR entrega as ondas de todos', "const lote = (c.lotes || []).find((x) => x.heroi === h.id) ||", "const lote = (c.lotes || [])[0] ||"],
    ['versão 3: o mesmo commit vira onda de novo', "if (p.refsVistos.includes(ref)) return", "if (false) return"],
    ['versão 3: a mana fecha a pausa avisada', "(!P.PAUSA_COM_CAUSA || p.pausaCausa !== 'aviso')", "(true)"],
    ['git v3: o squash não vira PR', "const sq = v3 && SQUASH.exec(c.assunto);", "const sq = false;", 'git.js'],
    ['git v3: as palavras do assunto voltam a decidir', "  for (const k of ['test', 'docs', 'chore']) if (peso[k] >= 0.6 * total) return k;", "  return porPalavra;", 'git.js'],
    // rodada 4: a travessia de fato e o compasso que não depende da cadência
    ['v3: onda_cruza volta a sair no instante do push', "if (P.CRUZA_NO_RIO) return 'push: as ondas cruzam quando chegam ao rio';", ""],
    ['v3: a onda que volta a marchar guarda a vez velha no compasso', "if (P.COMPASSO_EXATO && o.entraEm != null && o.pos < alvo - 1e-9) { delete o.entraEm; o.estado = 'marcha'; }", ""],
    ['v3: o movimento volta a depender da cadência de avancar', "const G = VERSOES[p.versao].PASSO_FIXO;", "const G = 0;"],
    ['v3: o terceiro Guardião volta a sumir sem lance', "if (VERSOES[p.versao].GUARDIAO_NA_FILA) { out.push({ tipo: 'guardiao_surge'", "if (false) { out.push({ tipo: 'guardiao_surge'"],
    // rodada 5: a padrão, o minuto do time, os apelidos, a etiqueta e o elenco
    ['padrão: novaPartida volta à versão 2', 'export const VERSAO_REGRAS = 3;', 'export const VERSAO_REGRAS = 2;', 'regras.js'],
    ['padrão: o dia comprimido deixa de trazer a versão 2', 'fuso = -180, versao = 2 } = {}) {', 'fuso = -180, versao } = {}) {', 'fonte-simulada.js'],
    ['v4: a presença sai na hora (sem o minuto do time)', '    if (NO_FIM(l)) { M.fila.push(l); continue; }', '    if (false) { M.fila.push(l); continue; }'],
    ['v4: a presença passa do espaço do minuto', '  let vaga = Math.max(0, P.MINUTO_DO_TIME - M.n);', '  let vaga = Infinity;'],
    ['v4: a presença que o minuto desfez sai assim mesmo', '  reconciliar(p);\n', ''],
    ['v4: o item de vários heróis sai um por um', "    if (P.ITEM_JUNTO && l.tipo === 'item') {", '    if (false) {'],
    ['apelidos ignorados: o outro código da pessoa vira outro herói', 'if (quem && p.apelidos && Object.prototype.hasOwnProperty.call(p.apelidos, quem)) quem = p.apelidos[quem];', ''],
    ['git: a etiqueta de versão não vira marco', '  const marcos = v3 ? marcosDasEtiquetas(commits, etiquetas, objetivo) : { lista: [], total: 0 };', '  const marcos = { lista: [], total: 0 };', 'git.js'],
    ['git: os e-mails da mesma pessoa não se juntam', '  const commits = commits0.map((c) => (Object.prototype.hasOwnProperty.call(dono, c.quem) ? { ...c, quem: dono[c.quem] } : c));', '  const commits = commits0;', 'git.js'],
    ['texto: o nome volta a vir com a classe, "Nome (Classe)"', '  return nome || titulo || String(id);', '  return nome ? (titulo ? `${nome} (${titulo})` : nome) : titulo || String(id);', 'texto.js'],
    ['elenco: o retrato não leva o nome', '        ...(h.nome ? { nome: h.nome } : {}), ', '        '],
    ['v4: quem foi à cova volta a "trabalhar na rota" no mesmo minuto', "    else if (l.tipo === 'heroi_trabalha' && M.cova && M.cova.includes(l.heroi)) continue;\n", ''],
    // rodada 6: as nossas ações (direção de 01/12/2026, 21h20), cada defesa com o seu defeito
    ['ações: código aceita texto livre', "if (typeof v !== 'string' || !CODIGO_ACAO.test(v) || NOME_INTERNO(v)) return undefined;", "if (typeof v !== 'string') return undefined;", 'acoes.js'],
    ['ações: campo que o tipo não tem é aceito', "if (!Object.prototype.hasOwnProperty.call(specs, k)) return { ok: false, motivo: MOTIVOS_ACAO.campo", "if (false) return { ok: false, motivo: MOTIVOS_ACAO.campo", 'acoes.js'],
    ['ações: número em texto aceito', "if (typeof v !== 'number' || !Number.isFinite(v)) return { erro: 'numero' };", "if (!Number.isFinite(+v)) return { erro: 'numero' }; v = +v;", 'acoes.js'],
    ['ações: quem com nome aceito', "if (quem && !codigoDeAcao(quem)) { saida.absorvido = MOTIVOS_ACAO.quem; return saida; }", ""],
    ['ações: a ação cai na tradução do jogo', "if (ev && eAcao(tipo, ev)) {", "if (false && ev && eAcao(tipo, ev)) {"],
    ['ações: sem teto de rajada', "return M.n >= PORTA.ACOES_MINUTO || (M.tipos[tipo] || 0) >= PORTA.ACAO_TIPO_MINUTO;", "return false;"],
    ['ações: a recusa muda o estado (o relógio anda antes da porta)', "      acao = v.campos;\n    }\n    // ---- o envelope vale", "      acao = v.campos;\n    }\n    p.agora = Math.max(p.agora, emBruto);\n    // ---- o envelope vale"],
    ['ações: júri aprovado não derruba', "agendar(p, { causa: seq, heroi: null, juri: true, rota }, em, out);", ""],
    ['ações: júri derruba de dentro para fora', "return de.sort((a, b) => a.tier - b.tier ||", "return de.sort((a, b) => b.tier - a.tier ||"],
    ['ações: júri derruba o Núcleo', "const de = p.torres.filter((t) => !t.caida && t.rota >= 0 && (rota == null || t.rota === rota));", "const de = p.torres.filter((t) => !t.caida && (rota == null || t.rota === rota || t.rota < 0));"],
    ['ações: júri sem resultado aprova com voto abaixo de 9', "mediana(notas) >= NOTA_MINIMA && Math.min(...notas) >= VOTO_MINIMO", "mediana(notas) >= NOTA_MINIMA", 'acoes.js'],
    ['ações: a volta não tira a equipe de campo', "if (i >= 0) { l.convocadaEm = A.campo[i].causa; A.campo.splice(i, 1); }", "if (i >= 0) { l.convocadaEm = A.campo[i].causa; }"],
    ['ações: a energia vaza a fração na pública', "if (tipo === 'energia' && p.publica) {", "if (false) {"],
    ['ações: o teste antigo vira ação', "if (tipo === 'teste') return (Object.prototype", "if (tipo === 'teste') return true || (Object.prototype", 'acoes.js'],
    ['ações: toda ação é a primeira', "if (!A.vistos[tipo]) l.primeira = true;", "l.primeira = true;"],
    ['ações: portão repetido vira lance', "if (tipo === 'portao' && A.portao === c.estado) return MOTIVOS_ACAO.portao;", ""],
    ['ações: a frase não explica a primeira vez', "return explicar && l.primeira && EXPLICA[l.acao] ?", "return false ?", 'texto.js'],
    ['ações: a frase põe o código no lugar do nome', "const Q = nome || QUEM_PADRAO[l.acao] || 'A direção';", "const Q = nome || l.quem || QUEM_PADRAO[l.acao] || 'A direção';", 'texto.js'],
    ['ações: a frente da ação toma a rota de um projeto', "if (Object.prototype.hasOwnProperty.call(p.rotaDe, k)) return p.rotaDe[k];", "return rotaDoProjeto(p, k);"],
    ['ações: o retrato ganha acoes sem ação', "...(p.acoes ? { acoes: retratoDasAcoes(p) } : {}),", "acoes: p.acoes ? retratoDasAcoes(p) : null,"],
    // por último: este suja Object.prototype de propósito (a limpeza depois de cada mutante o desfaz)
    ['porta: nome interno do JavaScript aceito como quem e projeto', "return NOME_INTERNO(s) ? undefined : s;", "return s;"],
  ];
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-mutantes-'));
  console.log(`\nDefeitos plantados (${MUTANTES.length}), cada um numa cópia do motor:`);
  for (const [i, [nome, de, para, arquivo = 'motor.js']] of MUTANTES.entries()) {
    const dir = path.join(base, `m${i}`);
    fs.mkdirSync(path.join(dir, 'public/arena/partida'), { recursive: true });
    for (const f of fs.readdirSync(path.join(RAIZ, 'public/arena/partida'))) fs.copyFileSync(path.join(RAIZ, 'public/arena/partida', f), path.join(dir, 'public/arena/partida', f));
    for (const f of ['arquetipos.js', 'rpg.js']) fs.copyFileSync(path.join(RAIZ, 'public', f), path.join(dir, 'public', f));
    fs.mkdirSync(path.join(dir, 'docs/arena'), { recursive: true });
    const arq = path.join(dir, 'public/arena/partida', arquivo);
    const src = fs.readFileSync(arq, 'utf8');
    if (!src.includes(de)) { console.log(`FALHOU mutante "${nome}": o trecho não existe mais em ${arquivo}`); mutFalhas++; continue; }
    fs.writeFileSync(arq, src.replace(de, para));
    const mod = await carregar(dir);
    const t0 = Date.now(), protoAntes = new Set(Object.getOwnPropertyNames(Object.prototype)), objAntes = new Set(Object.getOwnPropertyNames(Object));
    const { falhas: f } = await bateria(mod, { silencioso: true, nSeq: 300, so: ['linha', 'push', 'Pull', 'CI', 'desfeito', 'frequentes', 'entrar', 'falha', 'pausa', 'itens', 'encontro', 'abuso', 'determinismo: a mesma', 'verdade', 'sem placar', 'torcida', 'onda chega', 'trabalho longo', 'quedas',
      'marco informado', 'torre com', 'lance com', 'cerco por', 'git', 'v3', 'ondas que', 'teto de falhas', 'determinismo (versão 3)',
      'padrão', 'minuto do time', 'apelidos', 'etiqueta', 'elenco', 'nomes', 'demonstração: os mesmos', 'versão', 'ações'] });
    // o mutante da porta suja Object.prototype de propósito: limpa antes do próximo
    for (const k of Object.getOwnPropertyNames(Object.prototype)) if (!protoAntes.has(k)) delete Object.prototype[k];
    for (const k of Object.getOwnPropertyNames(Object)) if (!objAntes.has(k)) delete Object[k];
    console.log(`${f > 0 ? 'OK  ' : 'FALHOU'} mutante pego: ${nome} (${f} teste(s) acusaram; ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    if (!f) mutFalhas++;
  }
  fs.rmSync(base, { recursive: true, force: true });
}

const total = falhas + (rpgOk ? 0 : 1) + mutFalhas;
console.log(total ? `\n${total} verificação(ões) falharam` : '\nTudo certo.');
process.exit(total ? 1 : 0);
