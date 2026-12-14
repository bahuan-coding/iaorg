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
const SO = (process.argv.find((a) => a.startsWith('--so=')) || '').slice(5).split(',').filter(Boolean);
// --mutante=trecho,trecho: só os defeitos plantados cujo nome tem um dos trechos (roda mesmo com --rapido)
const SO_MUT = (process.argv.find((a) => a.startsWith('--mutante=')) || '').slice(10).split(',').filter(Boolean);
const MIN = 60_000, H = 60 * MIN, DIA = 24 * H;
const T0 = Date.UTC(2026, 11, 7, 12); // segunda, 9h de Brasília

async function carregar(raiz) {
  const u = (f) => pathToFileURL(path.join(raiz, f)).href;
  return { M: await import(u('public/arena/partida/index.js')), S: await import(u('public/arena/partida/fonte-simulada.js')), G: await import(u('public/arena/partida/git.js')), T: await import(u('public/arena/partida/texto.js')), A: await import(u('public/arquetipos.js')) };
}

// o núcleo e o emissor do repasse, da pasta deste teste (só leitura): a carta da partida tem as listas e a ordem dele
// e aceita tudo o que ele emite (rodada 7, a Carta Selada como ação). Sem eles, os testes da carta falham.
const REPASSE = await (async () => {
  try { const u = (f) => pathToFileURL(path.join(RAIZ, f)).href; return { N: await import(u('server/repasse/nucleo.js')), E: await import(u('server/repasse/envelopes.js')) }; } catch { return null; }
})();

// ---------------------------------------------------------------------------------------------------------------
async function bateria({ M, S, G, T, A }, { silencioso = false, nSeq = 10_000, so = null, raiz = RAIZ } = {}) {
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
  // rodada 7: lê também as ações e as frases, e da raiz que a bateria recebe (no mutante, a cópia com o defeito)
  caso('determinismo: o código das regras não usa Math.random, Date.now nem new Date (motor, regras, ações, frases, fonte simulada, git)', () => {
    const fonte = ['motor.js', 'regras.js', 'index.js', 'fonte-simulada.js', 'git.js', 'acoes.js', 'texto.js'].map((f) => fs.readFileSync(path.join(raiz, 'public/arena/partida', f), 'utf8').replace(/\/\/.*$/gm, '')).join('\n');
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
    // (na versão 4 a ação que passa do espaço do minuto sai junta no fim dele: conta-se cada uma, pelo `n`, quando o relógio passa)
    const nAcoes = (ls) => ls.filter((l) => l.tipo === 'acao').reduce((s, l) => s + (l.n || 1), 0);
    const conta = (v, tipos, n) => {
      const r = roteiro({ versao: v });
      let a = 0;
      for (let i = 0; i < n; i++) a += nAcoes(r.e(1 + i * 0.3, 'h-dir', null, { tipo: tipos[i % tipos.length], ...ACAO_VALIDA[tipos[i % tipos.length]], ...(tipos[i % tipos.length] === 'portao' ? { estado: i % 2 ? 'aberto' : 'fechado' } : {}) }));
      a += nAcoes(r.ate(65));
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

  // ---------------- os defeitos que escaparam do júri da rodada 6: um teste para cada um ----------------
  caso('ações: a volta sem frente tira a equipe de qualquer frente; o passo sem número acende o seguinte; o plano que fecha sai do retrato', () => {
    const r = roteiro();
    r.e(1, 'h-dir', null, { tipo: 'convocacao', equipe: 'mapa', frente: 'f-mapa' });
    const volta = r.e(2, 'h-dir', null, { tipo: 'equipe_volta', equipe: 'mapa', resultado: 'entregou' }).find((l) => l.tipo === 'acao');
    const campo = r.ret().acoes.emCampo;
    r.e(3, 'h-dir', null, { tipo: 'plano', fase: 'abre', passos: 5 });
    r.e(4, 'h-dir', null, { tipo: 'plano', fase: 'passo' });
    r.e(5, 'h-dir', null, { tipo: 'plano', fase: 'passo' });
    const aceso = r.ret().acoes.plano.aceso;
    r.e(6, 'h-dir', null, { tipo: 'plano', fase: 'fecha' });
    return volta.convocadaEm === 1 && !volta.semConvocacao && campo === 0 && aceso === 2 && r.ret().acoes.plano === null;
  });
  caso('ações: a rota da ação sem frente é a do projeto do envelope; a quinta frente vai à rota com menos frentes (empate: meio, cima, baixo)', () => {
    const r = roteiro({ projetos: ['p-m', 'p-c'] });
    const doProjeto = r.e(1, 'h-dir', 'p-c', { tipo: 'recado', natureza: 'status' }).find((l) => l.tipo === 'acao');
    const s = roteiro();
    const rotas = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'].map((f, i) => s.e(1 + i, 'h-dir', null, { tipo: 'convocacao', equipe: 'e', frente: f }).find((l) => l.tipo === 'acao').rota);
    return doProjeto.rota === 'cima' && rotas.join() === 'meio,cima,baixo,meio,cima,baixo';
  });
  caso('ações: o júri aprovado na contagem da vitória não derruba nada (as torres já caem pela vitória); a lista de notas é aparada à faixa de 0 a 10', () => {
    const r = roteiro({ projetos: ['p-m'] });
    r.e(1, 'h-a', 'p-m', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', ref: 'c1' } });
    r.e(2, 'h-a', 'p-m', { tipo: 'push' });
    r.ate(400);
    r.e(401, null, null, { tipo: 'objetivo', id: 'o1', fim: 'vitoria' });
    const j = r.e(402, 'h-dir', null, { tipo: 'juri', fase: 'fecha', resultado: 'aprovado', frente: 'p-m' });
    const a = j.find((l) => l.tipo === 'acao');
    r.ate(900);
    const n = r.e(901, 'h-dir', null, { tipo: 'juri', fase: 'fecha', notas: [12, 9.5, -3] }).find((l) => l.tipo === 'acao');
    const s = roteiro();
    const n2 = s.e(1, 'h-dir', null, { tipo: 'juri', fase: 'fecha', notas: [12, 9.5, -3] }).find((l) => l.tipo === 'acao');
    return a.semTorre === true && a.marco === true && !r.todos.some((l) => l.tipo === 'torre_cai' && l.causa === a.causa) && r.ret().fim === 'vitoria' && !n
      && JSON.stringify(n2.notas) === '[10,9.5,0]' && n2.resultado === 'refaz';
  });
  caso('ações: depois do fim da partida a ação não vira lance (a partida encerrada não muda)', () => {
    const r = roteiro();
    r.e(1, null, null, { tipo: 'objetivo', id: 'o1', fim: 'tregua' });
    const ls = r.e(2, 'h-dir', null, { tipo: 'recado', natureza: 'status' });
    return r.ret().fim === 'tregua' && ls.length === 0 && ls.absorvido === 'partida encerrada' && !r.ret().acoes;
  });
  caso('ações: o sentido de cada frase de veredito (a frase diz o que aconteceu, nunca o contrário)', () => {
    const f = (l) => T.frase({ tipo: 'acao', causa: 1, em: 0, ...l });
    // [lance, o que a frase tem de dizer, o que ela não pode dizer]
    const casos = [
      [{ acao: 'reacao', veredito: 'aprova' }, 'aprova a entrega', /reprova|pede mais/],
      [{ acao: 'reacao', veredito: 'reprova' }, 'reprova a entrega', /aprova a entrega|pede mais/],
      [{ acao: 'reacao', veredito: 'pede_mais' }, 'pede mais', /aprova|reprova/],
      [{ acao: 'reacao', veredito: 'neutra' }, 'vê a entrega', /aprova|reprova|pede mais/],
      [{ acao: 'juri', fase: 'fecha', resultado: 'aprovado' }, 'aprovado', /refaz/],
      [{ acao: 'juri', fase: 'fecha', resultado: 'refaz', mediana: 9.1 }, 'a equipe refaz', /aprovad/],
      [{ acao: 'juri', fase: 'fecha', resultado: 'refaz', juizes: 2, abaixoDoMinimo: true, mediana: 9.8, por: 'juri' }, 'abaixo do mínimo para aprovar', /aprovado[,;]|: aprovado/],
      [{ acao: 'equipe_volta', equipe: 'x', resultado: 'entregou' }, ': entregou', /caiu|em parte/],
      [{ acao: 'equipe_volta', equipe: 'x', resultado: 'caiu' }, ': caiu', /entregou/],
      [{ acao: 'equipe_volta', equipe: 'x', resultado: 'parcial' }, 'entregou em parte', /caiu/],
      [{ acao: 'ordem', canal: 'voz' }, 'por voz', /por texto/],
      [{ acao: 'ordem', canal: 'texto' }, 'por texto', /por voz/],
      [{ acao: 'medida', valor: 58, ok: true }, ', dentro', /fora/],
      [{ acao: 'medida', valor: 58, ok: false }, ', fora', /dentro/],
      [{ acao: 'teste', passou: 7, falhou: 2 }, '7 passam, 2 falham', /2 passam|7 falham/],
      [{ acao: 'envio_git', ok: false }, 'o envio falha', /grava e envia/],
      [{ acao: 'envio_git', ok: true, remotos: 2 }, 'grava e envia aos 2 remotos', /falha/],
      [{ acao: 'portao', estado: 'fechado' }, 'fecha o portão', /abre/],
      [{ acao: 'portao', estado: 'aberto' }, 'abre o portão ao público', /fecha|só para dentro/],
      [{ acao: 'portao', estado: 'interno' }, 'abre o portão só para dentro', /ao público|fecha/],
      [{ acao: 'reacao', veredito: 'aprova', marco: true, torre: 'eles-meio-1', por: 'dono' }, 'cai a torre', /nenhuma torre/],
      [{ acao: 'reacao', veredito: 'aprova', marco: true, semPedra: true, por: 'dono' }, 'nenhuma torre cai', /cai a torre/],
      [{ acao: 'interacao_negocio', lado: 'cliente', fase: 'aprovada', id: 'k', por: 'dono' }, 'O dono aprova a resposta', /envia|segura/],
      [{ acao: 'interacao_negocio', lado: 'cliente', fase: 'enviada', id: 'k', por: 'dono' }, 'O dono envia a resposta', /aprova|segura/],
      [{ acao: 'interacao_negocio', lado: 'cliente', fase: 'recusada', id: 'k', por: 'dono' }, 'O dono segura a resposta', /aprova|envia/],
    ];
    const errados = casos.filter(([l, tem, nao]) => { const x = f(l); return !x.includes(tem) || nao.test(x); });
    if (errados.length && !silencioso) console.log('    frase com o sentido errado:', errados.map(([l]) => f(l)).join(' | '));
    return !errados.length;
  });

  // ---------------- versão 4 (rodada 7): a camada das ações contra repetir e forjar, as pedras e o mesmo fato ----------------
  // jogo4: um roteiro da versão 4 (ou da pedida em cfg.versao) com a recusa conferida: nenhum lance, o motivo escrito e a
  // partida igual byte a byte (o relógio não andou e o seq não foi gasto)
  const jogo4 = (cfg = {}) => {
    const p = M.novaPartida({ inicioEm: T0, fuso: -180, objetivo: { id: 'o1' }, versao: 4, ...cfg });
    let seq = 0;
    const todos = [];
    const env = (seg, quem, ev, projeto, s) => ({ seq: s, em: T0 + Math.round(seg * 1000), ...(quem ? { quem } : {}), ...(projeto ? { projeto } : {}), ev });
    return {
      p, todos,
      e(seg, quem, ev, projeto) { const ls = M.aplicar(p, env(seg, quem, ev, projeto, ++seq)); todos.push(...ls); return ls; },
      nao(seg, quem, ev, motivo, projeto) {
        const antes = JSON.stringify(p);
        const ls = M.aplicar(p, env(seg, quem, ev, projeto, seq + 1));
        seq = Math.max(seq, p.ultimoSeq ?? 0);
        const ok = ls.length === 0 && ls.absorvido === motivo && JSON.stringify(p) === antes;
        if (!ok && !silencioso) console.log('    não recusou como devia:', JSON.stringify(ev), '→', ls.absorvido, ls.length, 'lance(s); esperado:', motivo);
        return ok;
      },
      ate(seg) { const ls = M.avancar(p, T0 + Math.round(seg * 1000)); todos.push(...ls); return ls; },
      ret() { return M.retrato(p); },
    };
  };
  const acao1 = (ls) => ls.find((l) => l.tipo === 'acao');
  // quantas ações os lances contam (versão 4: a que esperou o fim do minuto cheio sai junta, e o lance diz quantas em `n`)
  const contaAcoes = (ls) => ls.filter((l) => l.tipo === 'acao').reduce((s, l) => s + (l.junto ? l.n || 1 : 1), 0);
  caso('v4, ação repetida: o mesmo id, do mesmo tipo e na mesma fase, entra uma vez; a repetida é recusada antes de o relógio andar; outra fase, outro juiz ou outro tipo entram; a memória tem teto; na versão 3, como antes', () => {
    const R = M.MOTIVOS_ACAO;
    const j = jogo4();
    let ok = !!acao1(j.e(10, 'h-dir', { tipo: 'convocacao', equipe: 'mapa', id: 'c1' })) && j.nao(20, 'h-dir', { tipo: 'convocacao', equipe: 'mapa', id: 'c1' }, R.repetida);
    // outra fase do mesmo id: o plano que abre e os passos dele; o voto de cada juiz
    ok = ok && !!acao1(j.e(30, 'h-dir', { tipo: 'plano', fase: 'abre', passos: 3, id: 'pl' })) && !!acao1(j.e(31, 'h-dir', { tipo: 'plano', fase: 'passo', id: 'pl' }))
      && !!acao1(j.e(32, 'h-dir', { tipo: 'plano', fase: 'passo', id: 'pl' })) && j.nao(33, 'h-dir', { tipo: 'plano', fase: 'passo', passo: 2, id: 'pl' }, R.repetida);
    ok = ok && !!acao1(j.e(40, 'h-dir', { tipo: 'juri', fase: 'voto', juiz: 1, nota: 9.5, id: 'j1' })) && !!acao1(j.e(41, 'h-dir', { tipo: 'juri', fase: 'voto', juiz: 2, nota: 9.6, id: 'j1' }))
      && j.nao(42, 'h-dir', { tipo: 'juri', fase: 'voto', juiz: 1, nota: 9.9, id: 'j1' }, R.repetida);
    // o mesmo id em outro tipo é outro fato
    ok = ok && !!acao1(j.e(50, 'h-dir', { tipo: 'equipe_volta', equipe: 'mapa', resultado: 'entregou', id: 'c1' }));
    // a memória dos ids tem teto: 600 ações com ids novos entram, e ficam 500
    const k = jogo4();
    const tipos = ['captura', 'medida', 'recado'];
    for (let i = 0; i < 600; i++) k.e(1 + i, 'h-dir', { tipo: tipos[i % 3], ...ACAO_VALIDA[tipos[i % 3]], id: `x${i}` });
    k.ate(700); // (as que passaram do espaço do minuto saem juntas no fim dele: nenhuma some)
    // na versão 3 a repetida entra (as gravações antigas tocam como antes)
    const t = jogo4({ versao: 3 });
    const v3 = [t.e(10, 'h-dir', { tipo: 'convocacao', equipe: 'mapa', id: 'c1' }), t.e(20, 'h-dir', { tipo: 'convocacao', equipe: 'mapa', id: 'c1' })].every((ls) => acao1(ls));
    return ok && k.p.acoes.ids.length === 500 && contaAcoes(k.todos) === 600 && v3;
  });
  caso('v4, júri conferido: o júri é o id, ou a equipe e a frente; um voto por juiz e um fecho por júri, com ou sem id (sem a exceção da sessão); resultado, mediana ou notas que os votos desmentem e aprovação com menos de 3 juízes são recusados na porta; o fecho sem notas usa os votos; na versão 3, como antes', () => {
    const R = M.MOTIVOS_ACAO;
    const j = jogo4();
    const voto = (s, juiz, nota, x) => j.e(s, 'h-dir', { tipo: 'juri', fase: 'voto', juiz, nota, ...x });
    const fecha = (x) => ({ tipo: 'juri', fase: 'fecha', ...x });
    // o júri A (sem id: a equipe e a frente dizem qual); o juiz 2 não vota duas vezes
    const A = { equipe: 'mapa', frente: 'f-mapa' };
    voto(1, 1, 9.5, A); voto(2, 2, 9.6, A);
    let ok = j.nao(3, 'h-dir', { tipo: 'juri', fase: 'voto', juiz: 2, nota: 9.9, ...A }, R.juiz);
    voto(4, 3, 9.5, A);
    // o fecho que os votos desmentem: notas, mediana, resultado
    ok = ok && j.nao(5, 'h-dir', fecha({ ...A, notas: [9.5, 9.6, 9.9] }), R.juri) && j.nao(6, 'h-dir', fecha({ ...A, mediana: 9.6 }), R.juri)
      && j.nao(7, 'h-dir', fecha({ ...A, notas: [9.5, 9.6, 9.5], resultado: 'refaz' }), R.juri);
    // o fecho certo, sem notas: os votos; o lance diz a mediana e quantos juízes; sem a volta da equipe julgada, nada muda no mapa
    const fA = acao1(j.e(8, 'h-dir', fecha({ ...A, resultado: 'aprovado' })));
    ok = ok && fA && fA.mediana === 9.5 && fA.juizes === 3 && fA.resultado === 'aprovado' && fA.semVolta === true && !('torre' in fA)
      && T.frase(fA).includes('mediana 9,5 de 3 juízes, aprovado') && T.frase(fA).includes('sem a volta da equipe julgada, nada muda no mapa');
    // um fecho por júri, com ou sem id (conserto da rodada 7: sem a exceção da sessão): depois do fecho do júri A (a mesma
    // equipe e frente, sem id), nem outro fecho, com o mesmo resultado ou outro, nem voto novo
    ok = ok && j.nao(9, 'h-dir', fecha({ ...A, notas: [9.5, 9.6, 9.5] }), R.juriFechado) && j.nao(10, 'h-dir', fecha({ ...A, resultado: 'refaz' }), R.juriFechado)
      && j.nao(11, 'h-dir', { tipo: 'juri', fase: 'voto', juiz: 4, nota: 9.6, ...A }, R.juriFechado);
    // a mesma frente julgada de novo é outro júri: outra equipe (como a gravação da nossa partida faz) ou outro id
    const A2 = { equipe: 'mapa-r2', frente: 'f-mapa' };
    voto(12, 1, 9.0, A2); voto(13, 2, 9.0, A2); voto(14, 3, 9.2, A2);
    const fA2 = acao1(j.e(15, 'h-dir', fecha(A2)));
    ok = ok && fA2 && fA2.resultado === 'refaz' && fA2.calculado === true && fA2.juizes === 3 && !fA2.registro;
    // com id: depois do fecho, nem voto novo nem outro fecho
    for (const [s, juiz] of [[20, 1], [21, 2], [22, 3]]) voto(s, juiz, 9.6, { id: 'j9' });
    ok = ok && !!acao1(j.e(23, 'h-dir', fecha({ id: 'j9' }))) && j.nao(24, 'h-dir', { tipo: 'juri', fase: 'voto', juiz: 4, nota: 9.6, id: 'j9' }, R.juriFechado)
      && j.nao(25, 'h-dir', fecha({ id: 'j9', notas: [9.6, 9.6, 9.6] }), R.repetida);
    // menos de 3 juízes não aprova: o fecho que diz aprovado é recusado; sem resultado, sai "refaz", abaixo do mínimo
    const B = { equipe: 'som', frente: 'f-som' };
    voto(30, 1, 9.8, B); voto(31, 2, 9.9, B);
    ok = ok && j.nao(32, 'h-dir', fecha({ ...B, resultado: 'aprovado' }), R.juriMinimo) && j.nao(33, 'h-dir', fecha({ ...B, notas: [9.8, 9.9], resultado: 'aprovado' }), R.juriMinimo);
    const fB = acao1(j.e(34, 'h-dir', fecha(B)));
    ok = ok && fB && fB.resultado === 'refaz' && fB.abaixoDoMinimo === true && fB.juizes === 2 && T.frase(fB).includes('abaixo do mínimo para aprovar') && T.frase(fB).includes('a equipe refaz');
    // sem notas nem votos: o resultado tem de vir; "aprovado" sem juízes é recusado; "refaz" entra
    ok = ok && j.nao(40, 'h-dir', fecha({ equipe: 'z' }), R.falta) && j.nao(41, 'h-dir', fecha({ equipe: 'z', resultado: 'aprovado' }), R.juriMinimo) && !!acao1(j.e(42, 'h-dir', fecha({ equipe: 'z', resultado: 'refaz' })));
    // na versão 3: o fecho com o resultado só, duas vezes, entra e é marco (as gravações antigas tocam como antes)
    const t = jogo4({ versao: 3 });
    const a3 = acao1(t.e(1, 'h-dir', fecha({ equipe: 'x', resultado: 'aprovado' }))), b3 = acao1(t.e(2, 'h-dir', fecha({ equipe: 'x', resultado: 'aprovado' })));
    return ok && !j.todos.some((l) => l.tipo === 'torre_cai') && a3 && b3 && a3.marco === true && !('juizes' in a3);
  });
  caso('v4, guarda do júri (ROTEIRO.md 1.18): o júri que refaz põe tropas de guarda na travessia da rota da frente, com força pela distância até 9,5; a onda para ali, do nosso lado, e se acumula; ninguém luta; refazer de novo com a guarda de pé é só registro; só o júri que passa, sobre a equipe que voltou, a desfaz, e o acumulado cruza; o Sol do dono derruba a torre de pedra e não abre a travessia; na versão 3, como antes', () => {
    const R = M.MOTIVOS_ACAO;
    const j = jogo4({ projetos: ['p-m', 'p-c'], objetivo: { id: 'o1', marcos: 4 }, herois: [{ quem: 'h-a' }] });
    const F = { tipo: 'juri', fase: 'fecha', equipe: 'e', frente: 'p-c' };
    const fecha = (s, x) => j.e(s, 'h-dir', { ...F, ...x });
    j.e(1, 'h-a', { tipo: 'sessao_inicio' }, 'p-c');
    j.e(2, 'h-a', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', ref: 'r1' } }, 'p-c'); j.e(3, 'h-a', { tipo: 'push' }, 'p-c');
    // o júri refaz (mediana 8,5: 1 ponto até 9,5, duas tropas): a guarda sai do quartel deles e para na travessia da rota de cima
    const r1 = fecha(10, { id: 'j1', notas: [8.4, 8.5, 8.6] });
    const g1 = r1.find((l) => l.tipo === 'adversarias_surgem');
    j.e(50, 'h-a', { tipo: 'commit', commit: { tipo: 'fix', tamanho: 'm', ref: 'r2' } }, 'p-c'); j.e(51, 'h-a', { tipo: 'push' }, 'p-c');
    j.e(95, null, { tipo: 'objetivo', id: 'o1', cumpridos: 1 }); // o marco finca as pedras da rota de cima (a única com trabalho)
    j.ate(100);
    const cima = () => j.ret().rotas.find((x) => x.id === 'cima');
    const antes = cima();
    // o júri de outra equipe refaz na mesma rota com a guarda de pé: só o registro (nenhuma tropa nova)
    const r2 = fecha(110, { id: 'j2', equipe: 'e2', notas: [7.0, 7.5, 8.0] });
    // o Sol do dono sobre um marco derruba a torre de pedra (a 1), e a guarda segue de pé
    const sol = j.e(120, 'h-dono', { tipo: 'reacao', veredito: 'aprova', marco: true, frente: 'p-c' });
    // a aprovação sem a volta da equipe julgada não muda o mapa; com a volta, a guarda se desfaz e a torre de pedra da rota cai
    const sv = fecha(130, { id: 'j3', notas: [9.6, 9.7, 9.8] });
    const guardaAntes = cima().adversarias.filter((x) => x.guarda).length;
    j.e(140, 'h-dir', { tipo: 'equipe_volta', equipe: 'e', frente: 'p-c', resultado: 'entregou' });
    const ap = fecha(141, { id: 'j4', notas: [9.6, 9.7, 9.8] });
    j.ate(400);
    const L = j.todos;
    const cruzaCima = L.filter((l) => l.tipo === 'onda_cruza' && l.rota === 'cima');
    const desfaz = ap.find((l) => l.tipo === 'adversarias_abatidas');
    const ondaAntes = antes.ondas[0] || {};
    let ok = acao1(r1).guarda === 2 && g1 && g1.guarda === true && g1.motivo === 'juri' && g1.forca === 2 && g1.rota === 'cima' && g1.causa === acao1(r1).causa
      && T.frase(acao1(r1)).includes('tropas de guarda (força 2) param na travessia da rota de cima') && T.frase(g1).includes('param na travessia do rio da rota de cima')
      // a guarda parou na travessia (do lado deles); as duas ondas, paradas do nosso lado, viraram uma só, com os dois commits
      && antes.adversarias.length === 1 && antes.adversarias[0].guarda === true && antes.adversarias[0].estado === 'guarda' && Math.abs(antes.adversarias[0].pos - 0.53) < 1e-9
      && antes.ondas.length === 1 && ondaAntes.estado === 'espera' && ondaAntes.commits === 2 && ondaAntes.cruzou === true && Math.abs(ondaAntes.pos - 0.46) < 1e-9
      // ninguém luta: nenhuma onda em choque, nenhuma tropa abatida antes da aprovação, nenhuma onda cruzou enquanto a guarda estava de pé
      && !L.some((l) => l.tipo === 'adversarias_abatidas' && l.em < T0 + 141_000) && cruzaCima.length >= 1 && cruzaCima.every((l) => l.em > T0 + 141_000)
      && cruzaCima.reduce((s, l) => s + l.commits, 0) === 2
      && acao1(r2).registro === true && !r2.some((l) => l.tipo === 'adversarias_surgem') && T.frase(acao1(r2)).includes('só o registro')
      && sol.some((l) => l.tipo === 'torre_cai' && l.torre === 'eles-cima-1') && guardaAntes === 1
      && acao1(sv).semVolta === true && !sv.some((l) => l.tipo === 'torre_cai' || l.tipo === 'adversarias_abatidas')
      && acao1(ap).abre === true && desfaz && desfaz.guarda === true && desfaz.por === 'juri' && desfaz.motivo === 'juri' && desfaz.falha === g1.falha && desfaz.rota === 'cima'
      && ap.indexOf(desfaz) > ap.indexOf(acao1(ap)) && ap.some((l) => l.tipo === 'torre_cai' && l.torre === 'eles-cima-2') && T.frase(desfaz).includes('se desfazem')
      && !cima().adversarias.length && L.every((l) => l.tipo !== 'onda_chega' || l.em > T0 + 141_000 || l.rota !== 'cima');
    // a força pela distância até 9,5 (meio ponto, uma tropa, de 1 a 6); sem rota (nem frente, nem projeto), nenhuma guarda
    const forca = (notas) => jogo4().e(1, 'h-dir', { tipo: 'juri', fase: 'fecha', id: 'x', frente: 'f', notas }).find((l) => l.tipo === 'adversarias_surgem')?.forca;
    const semRota = jogo4().e(1, 'h-dir', { tipo: 'juri', fase: 'fecha', id: 'x', notas: [8, 8, 8] });
    ok = ok && forca([6.5, 6.75, 7]) === 6 && forca([8.9, 9.45, 9.5]) === 1 && forca([9, 9, 9]) === 1 && forca([8.0, 8.25, 8.5]) === 3 && !semRota.some((l) => l.tipo === 'adversarias_surgem');
    // (conserto da rodada 8) com menos de 3 juízes o fecho sai "refaz" (`abaixoDoMinimo`) e não põe guarda, e a linha diz isso
    const abaixo = (notas) => acao1(jogo4().e(1, 'h-dir', { tipo: 'juri', fase: 'fecha', id: 'x', frente: 'f', notas })) || {};
    const linhaGuarda = M.VERSAO4.find((r) => r.id === 'guarda').regra;
    ok = ok && forca([8, 8]) === undefined && forca([9.6, 9.8]) === undefined && [[8, 8], [9.6, 9.8]].every((n) => abaixo(n).abaixoDoMinimo === true && abaixo(n).resultado === 'refaz' && abaixo(n).guarda == null)
      && /3 juízes/.test(linhaGuarda) && /só o lance/.test(linhaGuarda) && M.NAO_VIRA.some(([e, p]) => /menos de 3 juízes/.test(e) && /nenhuma guarda/.test(p));
    // na versão 3: o júri que refaz não põe tropa nenhuma (as gravações antigas tocam como antes)
    const t = jogo4({ versao: 3 });
    const r3 = t.e(1, 'h-dir', { ...F, resultado: 'refaz' });
    return ok && acao1(r3) && !r3.some((l) => l.tipo === 'adversarias_surgem') && !('guarda' in acao1(r3)) && !t.ret().rotas.some((x) => x.adversarias.length) && R.juriFechado;
  });
  caso('v4, pedra e queda: o marco finca a pedra numerada (de 11) nas rotas com trabalho, de fora para dentro, e nenhuma torre cai; cai só com aprovação (júri que passa ou o Sol do dono sobre um marco), e só a que tem pedra; a vitória derruba as de pedra, uma a cada 20 s, e o Núcleo por último; a rota vazia fica de pé', () => {
    // o trabalho nas rotas do meio e de cima (uma onda em cada); a rota de baixo só tem o projeto declarado
    const trabalho = (g) => { g.e(1, 'h-w', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p', ref: 'w1' } }, 'p-m'); g.e(2, 'h-w', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p', ref: 'w2' } }, 'p-c'); };
    const j = jogo4({ projetos: ['p-m', 'p-c', 'p-b'], objetivo: { id: 'o1', marcos: 4 } });
    trabalho(j);
    const marco = (s, cumpridos) => j.e(s, null, { tipo: 'objetivo', id: 'o1', cumpridos });
    const pedra = (ls) => ls.find((l) => l.tipo === 'marco');
    const m1 = marco(10, 1), m2 = marco(20, 2), m3 = marco(30, 3), m4 = marco(40, 4);
    const lista = (l, k) => JSON.stringify(l && l[k]);
    let ok = lista(pedra(m1), 'torres') === '["eles-meio-1","eles-cima-1","eles-meio-2"]' && lista(pedra(m1), 'pedras') === '[1,2,3]' && pedra(m1).primeira === true && pedra(m1).de === 11
      && lista(pedra(m2), 'torres') === '["eles-cima-2","eles-meio-3","eles-cima-3"]' && lista(pedra(m3), 'torres') === '["eles-nucleo-a","eles-nucleo-b"]' && !pedra(m2).primeira
      // (conserto da rodada 8: o 4º marco conta 11 de 11, e as 3 pedras que faltam esperam a rota de baixo ganhar trabalho; o
      // motivo diz isso, e não que a pedra espera a sua parte das 11)
      && !pedra(m4) && m4.absorvido === M.MOTIVO_MARCO_SEM_TRABALHO
      && T.frase(pedra(m1)).startsWith('Marco 1 de 4: pedras 1 a 3 de 11 fincadas ao pé de 3 torres') && T.frase(pedra(m1)).includes('espera a aprovação')
      && !j.todos.some((l) => l.tipo === 'torre_cai') && j.ret().torres.filter((t) => t.pedra).length === 8 && j.ret().torres.every((t) => !t.caida && (t.rota !== 'baixo' || !t.pedra));
    // o júri que passa, na frente p-c (a rota de cima), sobre a equipe que voltou: cai a torre de pedra da rota dele
    const voto = (s, juiz, nota, frente) => j.e(s, 'h-dir', { tipo: 'juri', fase: 'voto', juiz, nota, equipe: 'e', frente });
    j.e(49, 'h-dir', { tipo: 'equipe_volta', equipe: 'e', frente: 'p-c', resultado: 'entregou' });
    voto(50, 1, 9.6, 'p-c'); voto(51, 2, 9.5, 'p-c'); voto(52, 3, 9.7, 'p-c');
    const ja = j.e(53, 'h-dir', { tipo: 'juri', fase: 'fecha', equipe: 'e', frente: 'p-c' });
    ok = ok && acao1(ja).torre === 'eles-cima-1' && ja.find((l) => l.tipo === 'torre_cai')?.torre === 'eles-cima-1' && T.frase(acao1(ja)).includes('cai a torre de fora deles na rota de cima');
    // o júri que não passa, a reação sem marco e o marco reprovado não derrubam
    voto(60, 1, 9.0, 'p-m'); voto(61, 2, 9.2, 'p-m'); voto(62, 3, 9.1, 'p-m');
    const nada = [j.e(63, 'h-dir', { tipo: 'juri', fase: 'fecha', equipe: 'e', frente: 'p-m' }), j.e(70, 'h-dono', { tipo: 'reacao', veredito: 'aprova' }), j.e(71, 'h-dono', { tipo: 'reacao', veredito: 'reprova', marco: true })];
    ok = ok && nada.every((ls) => !ls.some((l) => l.tipo === 'torre_cai') && !acao1(ls).torre);
    // o Sol do dono sobre um marco, sem frente: cai a de pedra mais antiga (a 1, no meio); as outras, uma por aprovação
    const sois = [80, 100, 120, 140, 160, 180].map((s) => j.e(s, 'h-dono', { tipo: 'reacao', veredito: 'aprova', marco: true }));
    const caidas = sois.map((ls) => ls.find((l) => l.tipo === 'torre_cai')?.torre || null);
    ok = ok && caidas.join() === 'eles-meio-1,eles-meio-2,eles-cima-2,eles-meio-3,eles-cima-3,' && acao1(sois[5]).semPedra === true && T.frase(acao1(sois[5])).includes('nenhuma torre cai')
      && j.ret().torres.filter((t) => t.caida).every((t) => t.pedra) && !j.ret().torres.some((t) => t.rota === 'nucleo' && t.caida) && !j.ret().fim;
    // a vitória: as torres de pedra de pé caem uma a cada 20 s (as das rotas, de fora para dentro; as do Núcleo por último), e o Núcleo; a rota vazia fica de pé
    const v = jogo4({ projetos: ['p-m', 'p-c', 'p-b'], objetivo: { id: 'o1', marcos: 4 } });
    trabalho(v);
    v.e(10, null, { tipo: 'objetivo', id: 'o1', cumpridos: 1 });
    const fim = v.e(20, null, { tipo: 'objetivo', id: 'o1', fim: 'vitoria' });
    v.ate(400);
    const quedas = v.todos.filter((l) => l.tipo === 'torre_cai');
    const nucleo = v.todos.find((l) => l.tipo === 'nucleo_cai');
    ok = ok && quedas.map((q) => q.torre).join() === 'eles-meio-1,eles-cima-1,eles-meio-2,eles-cima-2,eles-meio-3,eles-cima-3,eles-nucleo-a,eles-nucleo-b'
      && quedas[0].em === T0 + 20_000 && quedas.every((q, i) => !i || q.em - quedas[i - 1].em === 20_000) && nucleo?.em === quedas.at(-1).em + 20_000 && v.ret().fim === 'vitoria'
      && v.ret().torres.filter((t) => t.rota === 'baixo').every((t) => !t.caida && !t.pedra) && lista(pedra(fim), 'pedras') === '[4,5,6,7,8]'
      // (conserto da rodada 7) o marco da vitória não diz que as torres esperam a aprovação: elas caem com a vitória
      && pedra(fim).vitoria === true && !T.frase(pedra(fim)).includes('espera') && T.frase(pedra(fim)).includes('com a vitória, as torres caem uma a uma');
    // uma linha decide a torre do júri e a do marco: a regra 'pedra-e-queda' (a tabela pública a leva)
    const linha = M.VERSAO4.find((r) => r.id === 'pedra-e-queda').regra;
    return ok && /júri/.test(linha) && /marco/.test(linha) && /pedra/.test(linha) && !linha.includes('\n');
  });
  caso('v4, porta geral: quem e projeto de qualquer evento passam pela mesma forma de código da porta das ações; fora dela, recusa antes de o relógio andar; a configuração também; na versão 3, como antes', () => {
    const vale = (q) => M.CODIGO_ACAO.test(q) && !['constructor', '__proto__', 'prototype', 'toString'].includes(q);
    const forma = ['h-ana', 'g1a2b3', 'p_app', 'A9', 'x'.repeat(32), 'Ana Souza', 'a@b.com', 'arquivo.txt', 'a/b', '-x', ' x', 'x'.repeat(33), 'constructor', '.github', 'minha pasta'];
    let ok = true;
    for (const q of forma) {
      // a mesma resposta nas duas portas: como quem de um evento de trabalho e como quem de uma ação; e como projeto
      const a = jogo4(), b = jogo4(), c = jogo4();
      const trab = a.e(1, q, { tipo: 'sessao_inicio' }, 'p-a'), ac = b.e(1, q, { tipo: 'recado', natureza: 'status' }), pj = c.e(1, 'h-ana', { tipo: 'sessao_inicio' }, q);
      const entrou = trab.some((l) => l.causa === 1);
      const certo = entrou === vale(q) && !!acao1(ac) === vale(q) && pj.some((l) => l.causa === 1) === vale(q) && (vale(q) || (trab.absorvido === 'quem inválido' && pj.absorvido === 'projeto inválido' && !a.p.ultimoSeq));
      if (!certo) { ok = false; if (!silencioso) console.log('    porta geral ≠ porta das ações:', JSON.stringify(q), entrou, !!acao1(ac), trab.absorvido, pj.absorvido); }
    }
    // a configuração: herói, projeto e apelido fora da forma ficam de fora
    const cfg = jogo4({ herois: [{ quem: 'Ana Souza' }, { quem: 'h-ana', apelidos: ['a@b.com', 'h-ana2'] }], projetos: ['meu projeto', 'p-ok'] });
    ok = ok && cfg.ret().herois.map((h) => h.id).join() === 'h-ana' && JSON.stringify(cfg.p.rotaDe) === '{"p-ok":1}' && JSON.stringify(cfg.p.apelidos) === '{"h-ana2":"h-ana"}';
    // na versão 3 a porta geral segue como antes: o nome com espaço entra (as gravações antigas tocam iguais)
    const t = jogo4({ versao: 3 });
    return ok && t.e(1, 'Ana Souza', { tipo: 'sessao_inicio' }, 'meu projeto').some((l) => l.tipo === 'heroi_entra');
  });
  caso('v4, pública sem código: na versão pública o lance da ação não leva id, frente, equipe, bateria, métrica, de, para, conta nem alvo; o retrato das ações só conta; a frase não quebra; na versão 3, como antes', () => {
    const j = jogo4({ publica: true, projetos: ['f-mapa'] });
    const evs = [
      { tipo: 'convocacao', equipe: 'mapa', frente: 'f-mapa', papeis: 4, id: 'c1' },
      { tipo: 'medida', metrica: 'fps', valor: 58, referencia: 60, unidade: 'fps', ok: false },
      { tipo: 'teste', bateria: 'partida', passou: 3, falhou: 1 },
      { tipo: 'troca_de_conta', de: 'c1', para: 'c2', motivo: 'cota_semanal' },
      { tipo: 'recado', de: 'geral', para: 'partida', natureza: 'ordem' },
      { tipo: 'reacao', veredito: 'reprova', alvo: 'e1' },
      { tipo: 'energia', janela: 0.4, semanal: 0.9, conta: 'c2' },
      { tipo: 'plano', fase: 'abre', passos: 3, id: 'pl' },
      { tipo: 'interacao_negocio', lado: 'cliente', fase: 'chega', equipe: 'operacao', id: 'k1' },
    ];
    const ls = evs.map((ev, i) => acao1(j.e(10 + i, 'h-dir', ev)));
    const CODIGOS = ['id', 'frente', 'equipe', 'bateria', 'metrica', 'de', 'para', 'conta', 'alvo'];
    const r = j.ret().acoes;
    const frases = ls.map((l) => (l ? T.frase(l) : 'undefined'));
    const t = jogo4({ versao: 3, publica: true });
    const l3 = acao1(t.e(1, 'h-dir', evs[0]));
    return ls.every((l) => l && CODIGOS.every((k) => !(k in l))) && ls[0].rota === 'meio' && ls[0].papeis === 4 && ls[6].janela === 'meia' && ls[6].semanal === 'cheia'
      && !r.frentes && r.porRota.meio === 1 && r.emCampo === 1 && !('conta' in (r.energia || {})) && r.contas.trocas === 1 && !('atual' in r.contas) && !('vistas' in r.contas) && !('id' in (r.plano || {}))
      && !/f-mapa|"mapa"|"c1"|"c2"|"pl"|geral|operacao/.test(JSON.stringify(r)) && frases.every((f) => !/undefined|null|NaN/.test(f) && !f.startsWith('{'))
      && l3.frente === 'f-mapa' && l3.equipe === 'mapa' && l3.id === 'c1';
  });
  caso('v4, presença por ação: a ação de um herói conhecido o põe em campo (entra, se estava fora; volta ao trabalho, se descansava); código que a partida não conhece não vira herói; na versão 3, como antes', () => {
    const j = jogo4({ herois: [{ quem: 'h-dir' }] });
    const est = () => j.ret().herois.find((h) => h.id === 'h-dir').estado;
    const antes = est();
    const a = j.e(10, 'h-dir', { tipo: 'recado', natureza: 'status' });
    const entra = a.find((l) => l.tipo === 'heroi_entra');
    const depois = est();
    j.ate(5 * 60);
    const desc = est();
    const b = j.e(5 * 60 + 1, 'h-dir', { tipo: 'recado', natureza: 'status' });
    const volta = est();
    j.ate(30 * 60);
    const fora = est();
    const c = j.e(30 * 60 + 1, 'h-dir', { tipo: 'recado', natureza: 'status' });
    const x = j.e(30 * 60 + 2, 'h-xyz', { tipo: 'recado', natureza: 'status' });
    const t = jogo4({ versao: 3, herois: [{ quem: 'h-dir' }] });
    const a3 = t.e(10, 'h-dir', { tipo: 'recado', natureza: 'status' });
    return antes === 'fora' && entra && entra.causa === 1 && a.indexOf(entra) > a.findIndex((l) => l.tipo === 'acao') && depois === 'trabalha'
      && desc === 'descansa' && volta === 'trabalha' && !b.some((l) => l.tipo === 'heroi_entra') && fora === 'fora' && c.some((l) => l.tipo === 'heroi_entra')
      && acao1(x) && !x.some((l) => l.tipo === 'heroi_entra') && j.ret().herois.length === 1
      && !a3.some((l) => l.tipo === 'heroi_entra') && t.ret().herois[0].estado === 'fora';
  });
  caso('v4, o mesmo fato: pedido e ordem, subagentes e convocação, push e envio, teste e bateria, do mesmo quem a menos de 10 s: a ação é o lance e o lance do gênero sai ao fundo, em qualquer ordem; fora da janela ou de outro quem, sai como sempre; nada some; qualquer cadência', () => {
    const PED = { tipo: 'pedido', assinatura: { intencao: 'criar', escala: 'media', energia: 0.6, rajada: 1 } };
    const ORD = { tipo: 'ordem', intencao: 'criar', canal: 'voz' };
    const ECO = ['habilidade', 'suprema', 'invocacao', 'onda_cruza', 'adversarias_surgem', 'item'];
    // (a fonte declara que manda as nossas ações, `acoes: true`: só ela segura o lance do jogo à espera da ação par)
    const jogo = (passos, fim = 600, cadencia = 0) => {
      const j = jogo4({ herois: [{ quem: 'h-a' }, { quem: 'h-b' }], projetos: ['p-a'], acoes: true });
      j.e(1, 'h-a', { tipo: 'sessao_inicio' }, 'p-a'); j.e(2, 'h-b', { tipo: 'sessao_inicio' }, 'p-a');
      let ult = 2;
      for (const [s, q, ev, pj] of passos) { if (cadencia) for (let x = ult + cadencia; x < s; x += cadencia) j.ate(x); j.e(s, q, ev, pj); ult = s; }
      j.ate(fim);
      return j.todos;
    };
    const ecos = (ls) => ls.filter((l) => ECO.includes(l.tipo));
    // o jogo sem a ação: o mesmo multiconjunto de lances do gênero (sem a marca de fundo, sem a causa e sem a hora: o que
    // esperou a ação sai com a hora em que sai, nunca atrás de um lance mais novo)
    const jogoSo = (ls) => ls.filter((l) => l.tipo !== 'acao').map(({ fundo, causa, em, ...x }) => (void fundo, void causa, void em, JSON.stringify(x))).sort().join('\n');
    // (até 100 s: a ação também é presença, e o descanso que ela adia não é o assunto aqui)
    const so = jogo([[10, 'h-a', PED, 'p-a']], 100), so15 = jogo([[15, 'h-a', PED, 'p-a']], 100);
    const depois = jogo([[10, 'h-a', PED, 'p-a'], [15, 'h-a', ORD]], 100);
    const antes = jogo([[10, 'h-a', ORD], [15, 'h-a', PED, 'p-a']], 100);
    const longe = jogo([[10, 'h-a', PED, 'p-a'], [25, 'h-a', ORD]], 100);
    const outro = jogo([[10, 'h-a', PED, 'p-a'], [15, 'h-b', ORD]], 100);
    // rodada 7, auditoria: a ação de outro quem que chega ANTES do trabalho também não leva o lance do gênero ao fundo
    const outroAntes = jogo([[10, 'h-b', ORD], [15, 'h-a', PED, 'p-a']], 100);
    const ok1 = ecos(so).length > 0 && ecos(so).every((l) => !l.fundo) && ecos(depois).length === ecos(so).length && ecos(depois).every((l) => l.fundo === true)
      && depois.findIndex((l) => l.tipo === 'acao') < depois.findIndex((l) => ECO.includes(l.tipo)) && ecos(antes).length > 0 && ecos(antes).every((l) => l.fundo === true)
      && ecos(longe).every((l) => !l.fundo) && ecos(outro).every((l) => !l.fundo) && ecos(outroAntes).length > 0 && ecos(outroAntes).every((l) => !l.fundo)
      && jogoSo(depois) === jogoSo(so) && jogoSo(antes) === jogoSo(so15)
      && T.frase(ecos(depois)[0]).startsWith('ao fundo: ');
    // os outros três pares: subagentes e convocação, push e envio ao git, teste e bateria
    const sub = jogo([[10, 'h-a', { tipo: 'agente', paralelo: 3 }, 'p-a'], [12, 'h-a', { tipo: 'convocacao', equipe: 'mapa', papeis: 3 }]], 100);
    const env = jogo([[10, 'h-a', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', ref: 'r1' } }, 'p-a'], [20, 'h-a', { tipo: 'push' }, 'p-a'], [24, 'h-a', { tipo: 'envio_git', remotos: 2 }]], 300);
    const semEnv = jogo([[10, 'h-a', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', ref: 'r1' } }, 'p-a'], [20, 'h-a', { tipo: 'push' }, 'p-a']], 300);
    const tst = jogo([[10, 'h-a', { tipo: 'teste', ok: false }, 'p-a'], [11, 'h-a', { tipo: 'teste', bateria: 'unit', passou: 3, falhou: 1 }]], 100);
    const marcado = (ls, tipo) => ls.some((l) => l.tipo === tipo) && ls.filter((l) => l.tipo === tipo).every((l) => l.fundo === true);
    // (júri da rodada 7: o item do fato que a ação já conta também é eco e vai ao fundo, como a travessia que o deu)
    const ok2 = marcado(sub, 'invocacao') && marcado(env, 'onda_cruza') && marcado(env, 'item') && semEnv.some((l) => l.tipo === 'onda_cruza') && !semEnv.some((l) => l.fundo) && marcado(tst, 'adversarias_surgem');
    // a cadência de quem chama o relógio não muda nada
    const passos = [[10, 'h-a', PED, 'p-a'], [30, 'h-a', PED, 'p-a'], [33, 'h-a', ORD], [50, 'h-a', { tipo: 'push' }, 'p-a']];
    const c1 = JSON.stringify(jogo(passos, 600, 1)), c7 = JSON.stringify(jogo(passos, 600, 7)), c0 = JSON.stringify(jogo(passos, 600, 0));
    return ok1 && ok2 && c1 === c7 && c1 === c0;
  });
  caso('v4, frente fixa: a ação que chega antes do projeto fixa a rota dele pela regra da linha 2, e o projeto que chega depois a segue; na versão 3, a frente tem conta própria', () => {
    const j = jogo4();
    const a = acao1(j.e(1, 'h-dir', { tipo: 'convocacao', equipe: 'mapa', frente: 'p-novo' }));
    const b = acao1(j.e(2, 'h-dir', { tipo: 'convocacao', equipe: 'som', frente: 'p-dois' }));
    j.e(3, 'h-a', { tipo: 'sessao_inicio' }, 'p-dois');
    const c = acao1(j.e(4, 'h-dir', { tipo: 'recado', natureza: 'status' }, 'p-novo'));
    const t = jogo4({ versao: 3 });
    const a3 = acao1(t.e(1, 'h-dir', { tipo: 'convocacao', equipe: 'mapa', frente: 'f-x' }));
    t.e(2, 'h-a', { tipo: 'sessao_inicio' }, 'p-b');
    // júri da rodada 7: a quarta e a quinta frentes também têm rota (a de menos projetos; empate: meio, cima, baixo), e o
    // projeto que chega depois com o nome de uma delas a segue
    const q = jogo4();
    const rotas = ['f-1', 'f-2', 'f-3', 'f-4', 'f-5'].map((f, i) => acao1(q.e(1 + i, 'h-dir', { tipo: 'recado', natureza: 'status', frente: f }))?.rota);
    q.e(10, 'h-b', { tipo: 'sessao_inicio' }, 'f-5');
    return a.rota === 'meio' && b.rota === 'cima' && j.ret().herois.find((h) => h.id === 'h-a').rota === 'cima' && c.rota === 'meio' && j.p.rotaDe['p-novo'] === 1
      && a3.rota === 'meio' && t.ret().herois[0].rota === 'meio'
      && rotas.join() === 'meio,cima,baixo,meio,cima' && q.ret().herois.find((h) => h.id === 'h-b').rota === 'cima';
  });
  caso('v4, em ordem: o plano anda com o plano aberto (o primeiro passo que traz o total o abre), adiante e até o total; a carta selada anda na ordem do repasse e só é enviada depois de aprovada pelo dono; a recusa sai antes de o relógio andar; na versão 3, como antes', () => {
    const R = M.MOTIVOS_ACAO;
    const j = jogo4({ dono: 'h-dono' });
    const pl = (s, ev) => acao1(j.e(s, 'h-dir', { tipo: 'plano', ...ev }));
    let ok = j.nao(1, 'h-dir', { tipo: 'plano', fase: 'passo' }, R.ordem) && j.nao(2, 'h-dir', { tipo: 'plano', fase: 'fecha' }, R.ordem);
    const ab = pl(3, { fase: 'abre', passos: 3 }), p1 = pl(4, { fase: 'passo' });
    ok = ok && ab && p1 && p1.passo === 1 && j.nao(5, 'h-dir', { tipo: 'plano', fase: 'passo', passo: 1 }, R.ordem) && j.nao(6, 'h-dir', { tipo: 'plano', fase: 'passo', passo: 4 }, R.ordem);
    const p3 = pl(7, { fase: 'passo', passo: 3 }), novo = pl(8, { fase: 'abre', passos: 2 });
    ok = ok && p3 && p3.passo === 3 && novo && novo.substitui === true && T.frase(novo).includes('no lugar do anterior') && j.ret().acoes.plano.aceso === 0 && j.ret().acoes.plano.passos === 2;
    // a carta selada, na ordem do repasse: a convocadora recebe e leva, a equipe responde, o dono aprova e envia
    const carta = (fase, id = 'k1') => ({ tipo: 'interacao_negocio', lado: 'cliente', fase, id });
    for (const [s, q, f] of [[20, null, 'chega'], [21, null, 'triada'], [22, null, 'na_equipe'], [23, null, 'resposta'], [24, null, 'com_dono']]) ok = ok && !!acao1(j.e(s, q, carta(f)));
    ok = ok && j.nao(25, 'h-dono', carta('enviada'), R.carta) && j.nao(26, 'h-dir', carta('aprovada'), R.dono);
    ok = ok && !!acao1(j.e(27, 'h-dono', carta('aprovada'))) && !!acao1(j.e(28, 'h-dono', carta('enviada'))) && !!acao1(j.e(29, null, carta('arquivada')))
      && j.nao(30, null, carta('chega'), R.ordem);
    // outra carta: fora de ordem; a primeira fase vista nunca é do dono; sem id, não há ordem a conferir
    ok = ok && !!acao1(j.e(31, null, carta('chega', 'k2'))) && j.nao(32, null, carta('resposta', 'k2'), R.ordem)
      && j.nao(33, 'h-dono', carta('enviada', 'k3'), R.carta) && j.nao(34, 'h-dono', carta('aprovada', 'k3'), R.ordem)
      && j.nao(35, null, { tipo: 'interacao_negocio', lado: 'cliente', fase: 'chega' }, R.falta);
    // o envio incerto vem depois da aprovação, e o envio que confirma vem depois dele
    for (const [s, q, f] of [[40, null, 'chega'], [41, null, 'triada'], [42, null, 'com_dono'], [43, 'h-dono', 'aprovada'], [44, 'h-dono', 'envio_incerto'], [45, 'h-dono', 'enviada']]) ok = ok && !!acao1(j.e(s, q, carta(f, 'k4')));
    const fs4 = j.todos.filter((l) => l.tipo === 'acao' && l.acao === 'interacao_negocio');
    ok = ok && T.frase(fs4[0]).startsWith('A convocadora recebe no postigo a carta selada de um cliente') && fs4.some((l) => l.fase === 'enviada' && T.frase(l).startsWith('O dono envia a resposta ao cliente'))
      && fs4.some((l) => l.fase === 'resposta' && T.frase(l).startsWith('A equipe especialista escreve o rascunho da resposta ao cliente'));
    // o repasse registra (quem `repasse`): a decisão do dono não vale de outro código; o envio que o repasse viu sair vale
    // depois da aprovação do dono, e a frase é do dono, com a própria mão; o envio repetido é fora de ordem
    for (const [s, f] of [[50, 'chega'], [51, 'triada'], [52, 'com_dono']]) ok = ok && !!acao1(j.e(s, 'repasse', carta(f, 'k5')));
    ok = ok && j.nao(53, 'repasse', carta('aprovada', 'k5'), R.dono) && j.nao(54, 'repasse', carta('recusada', 'k5'), R.dono) && j.nao(55, 'repasse', carta('enviada', 'k5'), R.carta);
    const ap5 = acao1(j.e(56, 'h-dono', carta('aprovada', 'k5'))), en5 = acao1(j.e(57, 'repasse', carta('enviada', 'k5')));
    ok = ok && !!ap5 && ap5.por === 'dono' && !!en5 && en5.por === 'dono' && en5.quem === 'repasse' && T.frase(en5).startsWith('O dono envia a resposta ao cliente, com a própria mão')
      && j.nao(58, 'repasse', carta('enviada', 'k5'), R.ordem) && j.nao(59, 'repasse', carta('aprovada', 'k5'), R.dono) && j.nao(60, 'h-dono', carta('aprovada', 'k5'), R.ordem);
    // a primeira fase vista nunca é do dono nem de depois dele: recusada, envio incerto
    ok = ok && j.nao(61, 'h-dono', carta('recusada', 'k6'), R.ordem) && j.nao(62, 'h-dono', carta('envio_incerto', 'k6'), R.carta) && !!acao1(j.e(63, 'repasse', carta('divergente', 'k6')));
    // o plano visto do meio (a gravação pode começar com ele aberto): o primeiro passo que traz o total, e cabe nele, abre o
    // plano; depois, adiante e até o total; fechar duas vezes, ou o passo acima do total sem plano, é fora de ordem
    const k = jogo4();
    const m6 = acao1(k.e(1, 'h-dir', { tipo: 'plano', fase: 'passo', passo: 6, passos: 7 }));
    ok = ok && m6 && m6.passo === 6 && k.ret().acoes.plano.passos === 7 && k.ret().acoes.plano.aceso === 6
      && k.nao(2, 'h-dir', { tipo: 'plano', fase: 'passo', passo: 5 }, R.ordem) && k.nao(3, 'h-dir', { tipo: 'plano', fase: 'passo', passo: 8 }, R.ordem)
      && !!acao1(k.e(4, 'h-dir', { tipo: 'plano', fase: 'passo', passo: 7 })) && !!acao1(k.e(5, 'h-dir', { tipo: 'plano', fase: 'fecha' }))
      && k.nao(6, 'h-dir', { tipo: 'plano', fase: 'fecha' }, R.ordem) && k.nao(7, 'h-dir', { tipo: 'plano', fase: 'passo', passo: 9, passos: 7 }, R.ordem)
      && k.nao(8, 'h-dir', { tipo: 'plano', fase: 'passo', passos: 7 }, R.ordem)
      // júri da rodada 7: o passo atrasado que traz o total, depois do fecho, não reabre o plano fechado (é recusado); o plano
      // novo abre com `abre`
      && k.nao(9, 'h-dir', { tipo: 'plano', fase: 'passo', passo: 2, passos: 7 }, R.ordem) && k.nao(10, 'h-dir', { tipo: 'plano', fase: 'passo', passo: 7, passos: 7 }, R.ordem)
      && !!acao1(k.e(11, 'h-dir', { tipo: 'plano', fase: 'abre', passos: 3 })) && !!acao1(k.e(12, 'h-dir', { tipo: 'plano', fase: 'passo', passo: 1 }));
    // a gravação que começa no meio do plano: o passo acima do total não abre plano nenhum; o que cabe nele abre
    const k2 = jogo4();
    ok = ok && k2.nao(1, 'h-dir', { tipo: 'plano', fase: 'passo', passo: 9, passos: 7 }, R.ordem) && !!acao1(k2.e(2, 'h-dir', { tipo: 'plano', fase: 'passo', passo: 7, passos: 7 }));
    // na versão 3: o passo sem plano e a carta enviada sem aprovação entram
    const t = jogo4({ versao: 3 });
    return ok && !!acao1(t.e(1, 'h-dir', { tipo: 'plano', fase: 'passo' })) && !!acao1(t.e(2, 'h-dono', { tipo: 'interacao_negocio', lado: 'cliente', fase: 'enviada' }));
  });
  caso('v4, só o dono: com dono na configuração, ordem, reação, troca de conta, portão e a decisão sobre a carta só valem vindos dele; código desconhecido nunca vira o dono; sem quem, o papel do tipo; na versão 3, como antes', () => {
    const R = M.MOTIVOS_ACAO;
    const j = jogo4({ dono: ['h-dono'] });
    let ok = true;
    for (const [i, ev] of [{ tipo: 'ordem', canal: 'voz' }, { tipo: 'reacao', veredito: 'aprova' }, { tipo: 'troca_de_conta', para: 'c2' }, { tipo: 'portao', estado: 'aberto' }].entries()) {
      ok = ok && j.nao(10 + i, 'h-dir', ev, R.dono) && j.nao(20 + i, null, ev, R.dono);
      const l = acao1(j.e(30 + i, 'h-dono', ev));
      ok = ok && !!l && l.por === 'dono' && T.frase(l).startsWith('O dono');
    }
    // o resto não é do dono: a direção planeja e convoca
    ok = ok && !!acao1(j.e(40, 'h-dir', { tipo: 'plano', fase: 'abre' })) && !!acao1(j.e(41, 'h-dir', { tipo: 'convocacao', equipe: 'mapa' }));
    // sem a configuração: o código que a partida não conhece é alguém do time; sem quem, o papel do tipo
    const s = jogo4();
    const x = acao1(s.e(1, 'h-x', { tipo: 'ordem', canal: 'voz' })), sq = acao1(s.e(2, null, { tipo: 'ordem', canal: 'voz' }));
    const t = jogo4({ versao: 3, dono: ['h-dono'] });
    const l3 = acao1(t.e(1, 'h-x', { tipo: 'ordem', canal: 'voz' }));
    return ok && x.por === 'time' && T.frase(x).startsWith('Alguém do time manda uma ordem por voz') && sq.por === 'dono' && T.frase(sq).startsWith('O dono manda') && l3 && !('por' in l3) && !t.p.dono;
  });
  caso('v4, quem fala: a direção convoca e a convocadora toca o sino; a convocadora recebe a carta; o herói pelo nome; o Guardião que se recolhe sem ninguém na cova diz quantos estão na arena, e não "sem herói na arena"', () => {
    const j = jogo4({ herois: [{ quem: 'h-ana', nome: 'Ana' }] });
    const op = { nome: { 'h-ana': 'Ana' } };
    const conv = acao1(j.e(1, null, { tipo: 'convocacao', equipe: 'mapa' }));
    const carta = acao1(j.e(2, null, { tipo: 'interacao_negocio', lado: 'fornecedor', fase: 'chega', id: 'k1' }));
    const ana = acao1(j.e(3, 'h-ana', { tipo: 'convocacao', equipe: 'som' }));
    j.e(10, 'h-ana', { tipo: 'sessao_inicio' }, 'p-a');
    j.e(20, null, { tipo: 'incidente', fase: 'abre', id: 'i1' });
    const g = j.e(30, null, { tipo: 'incidente', fase: 'fecha', id: 'i1' }).find((l) => l.tipo === 'guardiao_vencido');
    const t = jogo4({ versao: 3 });
    t.e(10, 'h-ana', { tipo: 'sessao_inicio' }, 'p-a'); t.e(20, null, { tipo: 'incidente', fase: 'abre', id: 'i1' });
    const g3 = t.e(30, null, { tipo: 'incidente', fase: 'fecha', id: 'i1' }).find((l) => l.tipo === 'guardiao_vencido');
    // na versão 3 a frase do chamado fica como era (sem o sino)
    const c3 = acao1(jogo4({ versao: 3 }).e(1, null, { tipo: 'convocacao', equipe: 'mapa' }));
    return conv.por === 'direcao' && T.frase(conv).startsWith('A direção convoca a equipe mapa') && T.frase(conv).includes('; a convocadora toca o sino') && !/A convocadora convoca/.test(T.frase(conv))
      && carta.por === 'convocadora' && T.frase(carta).startsWith('A convocadora recebe no postigo a carta selada de um fornecedor')
      && ana.por === 'heroi' && T.frase(ana, op).startsWith('Ana convoca a equipe som') && T.frase(ana, op).includes('a convocadora toca o sino') && !T.frase(ana).includes('h-ana')
      && c3 && !('por' in c3) && T.fraseDaAcao(c3, null, { explicar: false }) === 'A direção convoca a equipe mapa'
      && g && g.herois === 0 && g.naArena === 1 && T.frase(g).includes('ninguém foi à cova, 1 herói(s) na arena') && !T.frase(g).includes('sem herói na arena')
      && g3 && !('naArena' in g3) && T.frase(g3).includes('sem herói na arena');
  });
  // ---------------- versão 4: a carta selada que o repasse emite (repasse-rodada-1.md, "As três correções", item 1) ----------------
  const cartaDoRepasse = (fase, mais = {}) => ({ tipo: 'interacao_negocio', id: 'i0123456789abcdef', deduzido: false, lado: 'cliente', fase, entidade: 'e0123456789', classe: 'atendimento', canal: 'email', urgencia: 'normal', triagem: 'regra', nivel: 'conhecido', rodada: 0, marcas: [], ...mais });
  caso('v4, o envelope do repasse: as listas e a ordem da carta são as do repasse (server/repasse/nucleo.js); a carta inteira que o emissor faz entra fase a fase, com todos os campos, e a frase dá a cada um o papel dele; tudo o que a porta do repasse aceita, a da partida aceita; campo plantado, opção de fora e texto num código são recusados pelas duas; na versão 3, como antes', () => {
    if (!REPASSE) { if (!silencioso) console.log('    sem server/repasse/nucleo.js e envelopes.js na pasta do teste'); return false; }
    const { N, E } = REPASSE;
    const C = M.contratoDaAcao('interacao_negocio', true).campos;
    const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    // as listas, na mesma ordem; a ordem das fases, de cada fase para cada fase
    const difere = [['lado', N.LADOS], ['fase', N.FASES], ['classe', [...N.CLASSES, N.SEM_CLASSE]], ['canal', N.CANAIS], ['urgencia', N.URGENCIAS], ['triagem', N.TRIAGENS], ['nivel', N.NIVEIS], ['gesto', N.GESTOS], ['motivo', N.MOTIVOS], ['marcas', N.MARCAS]]
      .filter(([k, l]) => !C[k] || !igual(C[k].lista, l)).map(([k]) => k);
    if (!igual(M.FASES_PUBLICAS_CARTA, N.FASES_PUBLICAS)) difere.push('fases públicas');
    if (Object.keys(M.ORDEM_CARTA).sort().join() !== [...N.FASES].sort().join()) difere.push('fases da ordem');
    for (const de of N.FASES) for (const para of N.FASES) if (N.podeIr(de, para) !== (M.ORDEM_CARTA[de] || []).includes(para)) difere.push(`${de}→${para}`);
    if (difere.length && !silencioso) console.log('    difere do repasse:', difere.join(', '));
    let ok = !difere.length;
    // a carta inteira, como o emissor a faz (tocar, em server/repasse/envelopes.js): o repasse registra, o dono aprova
    const passos = [['repasse', 'chega', { marcas: ['anexo', 'tardia'], espera_min: 0 }], ['repasse', 'triada', { prazo_h: 24 }], ['repasse', 'na_equipe', { equipe: 'clientes' }],
      ['repasse', 'resposta', { equipe: 'clientes', espera_min: 40 }], ['repasse', 'com_dono', { rodada: 1 }], ['dono', 'aprovada', { rodada: 1, gesto: 'no_fio' }],
      ['repasse', 'enviada', { rodada: 1, gesto: 'no_fio' }], ['repasse', 'arquivada', { motivo: 'propria' }]];
    const papeis = ['convocadora', 'convocadora', 'convocadora', 'equipe', 'carta', 'dono', 'dono', 'carta'];
    const inicios = ['A convocadora recebe no postigo a carta selada de um cliente', 'A convocadora lê o selo da carta do cliente', 'A convocadora toca o sino e entrega a carta do cliente à equipe clientes',
      'A equipe clientes escreve o rascunho da resposta ao cliente', 'A resposta ao cliente espera o dono', 'O dono aprova a resposta ao cliente', 'O dono envia a resposta ao cliente, com a própria mão', 'A carta do cliente vai ao arquivo'];
    const p = M.novaPartida({ inicioEm: T0, fuso: -180, versao: 4, dono: ['dono'] });
    const p3 = M.novaPartida({ inicioEm: T0, fuso: -180, versao: 3 });
    passos.forEach(([quem, fase, mais], i) => {
      const env = { seq: i + 1, em: T0 + (i + 1) * 1000, quem, projeto: null, simulado: true, ev: cartaDoRepasse(fase, mais) };
      const rep = E.validarEnvelope(env);
      const ls = M.aplicar(p, env), l = acao1(ls);
      const ok1 = rep === null && !!l && Object.entries(env.ev).every(([k, v]) => k === 'tipo' || igual(l[k], v)) && l.por === papeis[i] && T.frase(l).startsWith(inicios[i]) && !/i0123|e0123|repasse|clientes,/.test(T.frase(l));
      if (!ok1 && !silencioso) console.log('    a carta do repasse não entrou como devia:', fase, rep, ls.absorvido, l && T.frase(l));
      ok = ok && ok1;
      // na versão 3 o contrato é o antigo: os campos novos do repasse são recusados, como antes
      const l3 = M.aplicar(p3, env);
      ok = ok && !acao1(l3) && /campo/.test(l3.absorvido || '');
    });
    // a decisão do dono vinda do repasse é recusada; o envio sem a aprovação também
    const q = M.novaPartida({ inicioEm: T0, fuso: -180, versao: 4, dono: ['dono'] });
    const um = (seq, quem, fase) => M.aplicar(q, { seq, em: T0 + seq * 1000, quem, projeto: null, ev: cartaDoRepasse(fase) });
    um(1, 'repasse', 'chega'); um(2, 'repasse', 'triada'); um(3, 'repasse', 'com_dono');
    ok = ok && um(4, 'repasse', 'aprovada').absorvido === M.MOTIVOS_ACAO.dono && um(5, 'repasse', 'enviada').absorvido === M.MOTIVOS_ACAO.carta;
    // o que a porta do repasse aceita, a da partida aceita (marcas repetidas inclusive); o que é plantado, as duas recusam
    const R = S.aleatorio(77);
    const OP = { lado: N.LADOS, classe: [...N.CLASSES, N.SEM_CLASSE], canal: N.CANAIS, urgencia: N.URGENCIAS, triagem: N.TRIAGENS, nivel: N.NIVEIS, gesto: N.GESTOS, motivo: N.MOTIVOS };
    const hex = (n) => Array.from({ length: n }, () => '0123456789abcdef'[R.entre(0, 15)]).join('');
    let aceitos = 0, plantados = 0;
    for (let i = 0; i < 400; i++) {
      const ev = { tipo: 'interacao_negocio', id: `i${hex(16)}`, lado: R.um(N.LADOS), fase: R.um(N.FASES) };
      for (const [k, l] of Object.entries(OP)) if (k !== 'lado' && R.chance(0.6)) ev[k] = R.um(l);
      if (R.chance(0.7)) ev.deduzido = R.chance(0.5);
      if (R.chance(0.7)) ev.entidade = `e${hex(10)}`;
      if (R.chance(0.5)) ev.equipe = R.um(Object.values(N.EQUIPES));
      if (R.chance(0.6)) ev.rodada = R.entre(0, 8);
      if (R.chance(0.4)) ev.prazo_h = R.entre(0, 100_000);
      if (R.chance(0.4)) ev.espera_min = R.entre(0, 10_000_000);
      if (R.chance(0.7)) ev.marcas = Array.from({ length: R.entre(0, 25) }, () => R.um(N.MARCAS));
      const plantado = R.chance(0.3) ? R.um([['assunto', 'Pedido de reembolso'], ['id', 'Ana Souza'], ['lado', 'banco'], ['fase', 'lida'], ['marcas', ['instrucao', 'texto livre']], ['equipe', 'a@b.com'], ['canal', 'carta']]) : null;
      if (plantado) ev[plantado[0]] = plantado[1];
      const rep = E.validarEnvelope({ seq: 1, em: T0, quem: 'repasse', projeto: null, ev });
      const nosso = M.validarAcao('interacao_negocio', ev, true);
      if (rep === null) { aceitos++; if (!nosso.ok) { ok = false; if (!silencioso) console.log('    o repasse aceita e a partida recusa:', JSON.stringify(ev), nosso.motivo); } }
      if (plantado) { plantados++; if (rep === null || nosso.ok) { ok = false; if (!silencioso) console.log('    plantado que passou:', plantado[0], rep, nosso.ok); } }
    }
    return ok && aceitos > 150 && plantados > 60;
  });
  caso('v4, carta pública: na versão pública, a carta é a do lote público do repasse: só chega, na_equipe e enviada, uma por carta, sem ordem a conferir; o lance leva só lado e fase, e o órgão público vira "outro"; fase de dentro é recusada; na versão 3, como antes', () => {
    if (!REPASSE) return false;
    const { E } = REPASSE;
    const R = M.MOTIVOS_ACAO;
    const j = jogo4({ publica: true });
    // o lote público que o repasse faz (envelopePublico), conferido por ele (validarPublico); a primeira vista pode ser a enviada
    const pubs = [['enviada', 'cliente'], ['chega', 'orgao'], ['na_equipe', 'fornecedor']].map(([fase, lado], i) => E.envelopePublico({ ev: cartaDoRepasse(fase, { lado }) }, { id: `p0000000000${i}`, em: T0 + (i + 1) * 1000, seq: i + 1 }));
    let ok = pubs.every((x) => E.validarPublico(x) === null);
    const ls = pubs.map((x, i) => acao1(j.e(i + 1, null, x.ev)));
    const SO = new Set(['tipo', 'em', 'causa', 'acao', 'lado', 'fase', 'por', 'primeira']);
    ok = ok && ls.every((l) => l && Object.keys(l).every((k) => SO.has(k))) && ls[0].fase === 'enviada' && ls[1].lado === 'outro' && ls[2].lado === 'fornecedor'
      && T.frase(ls[0]).startsWith('O dono envia a resposta ao cliente') && T.frase(ls[1]).startsWith('A convocadora recebe no postigo a carta selada de alguém de fora');
    // a carta interna que chegue à versão pública: só lado e fase vão ao lance, e o órgão vira "outro"
    const dentro = acao1(j.e(10, 'repasse', cartaDoRepasse('chega', { lado: 'orgao', equipe: 'clientes', marcas: ['anexo'] })));
    ok = ok && !!dentro && dentro.lado === 'outro' && ['id', 'entidade', 'classe', 'canal', 'urgencia', 'triagem', 'nivel', 'rodada', 'marcas', 'equipe', 'deduzido'].every((k) => !(k in dentro));
    // as fases de dentro: recusadas, antes de o relógio andar
    let s = 20;
    for (const f of M.FASES_CARTA.filter((x) => !M.FASES_PUBLICAS_CARTA.includes(x))) ok = ok && j.nao(s++, null, { tipo: 'interacao_negocio', id: `p${s}`, lado: 'cliente', fase: f }, R.publica);
    ok = ok && !/i0123|e0123|clientes|orgao/.test(JSON.stringify(j.todos)) && !/i0123|e0123|clientes/.test(JSON.stringify(j.ret()));
    // na versão 3: a fase de dentro não está na lista antiga, e a fase pública leva o que levava
    const t = jogo4({ versao: 3, publica: true });
    const l3 = acao1(t.e(1, null, { tipo: 'interacao_negocio', lado: 'cliente', fase: 'chega', equipe: 'x', id: 'k1' }));
    const r3 = t.e(2, null, { tipo: 'interacao_negocio', lado: 'cliente', fase: 'triada', id: 'k2' });
    return ok && !!l3 && l3.equipe === 'x' && l3.id === 'k1' && !acao1(r3) && r3.absorvido !== R.publica;
  });
  caso('v4, a saída depois da ação: a invocação que se desfaz quando o herói sai leva a causa do último trabalho, e só a saída leva a da ação; o trabalho depois da ação volta a ser a causa; na versão 3, como antes', () => {
    const roda = (versao) => {
      const j = jogo4({ versao, herois: [{ quem: 'h-a' }, { quem: 'h-b' }] });
      j.e(1, 'h-a', { tipo: 'sessao_inicio' }, 'p-a');       // 1
      j.e(2, 'h-a', { tipo: 'agente', paralelo: 3 }, 'p-a');  // 2: a invocação, trabalho
      j.e(60, 'h-a', { tipo: 'recado', natureza: 'status' }); // 3: a ação renova a presença
      j.e(61, 'h-b', { tipo: 'sessao_inicio' }, 'p-b');       // 4
      j.e(62, 'h-b', { tipo: 'agente', paralelo: 2 }, 'p-b'); // 5
      j.e(120, 'h-b', { tipo: 'recado', natureza: 'status' }); // 6: a ação
      j.e(180, 'h-b', { tipo: 'agente', paralelo: 4 }, 'p-b'); // 7: trabalho depois da ação
      j.ate(60 * 60);
      const de = (h, tipo) => j.todos.filter((l) => l.tipo === tipo && l.heroi === h);
      return { invA: de('h-a', 'invocacao').find((l) => l.n === 0), saiA: de('h-a', 'heroi_sai')[0], invB: de('h-b', 'invocacao').find((l) => l.n === 0), saiB: de('h-b', 'heroi_sai')[0] };
    };
    const v4 = roda(4), v3 = roda(3);
    const c = (l) => (l ? l.causa : null);
    const ok = c(v4.invA) === 2 && c(v4.saiA) === 3 && c(v4.invB) === 7 && c(v4.saiB) === 7 && c(v3.invA) === 2 && c(v3.saiA) === 2 && c(v3.invB) === 7 && c(v3.saiB) === 7;
    if (!ok && !silencioso) console.log('    causas da saída:', JSON.stringify({ v4: Object.fromEntries(Object.entries(v4).map(([k, l]) => [k, c(l)])), v3: Object.fromEntries(Object.entries(v3).map(([k, l]) => [k, c(l)])) }));
    return ok;
  });
  caso('v4, fonte com ações: a fonte simulada com as nossas ações (os três perfis, o time e a demonstração) não tem ação recusada antes do fim; a ação do par sai a menos de 10 s do fato, do mesmo quem; o trabalho simulado é o mesmo, com ou sem as ações; a carta passa pelas fases na ordem e o dono decide; a torre só cai com aprovação ou na vitória; na frente, mais da metade dos lances de jogo dos perfis são ações (a faixa de docs/arena/PARTIDA.md)', () => {
    const PRESENCA = ['heroi_trabalha', 'heroi_descansa', 'heroi_entra', 'heroi_sai', 'mana', 'dia', 'noite', 'trabalho_longo'];
    const PAR = { ordem: 'pedido', convocacao: 'agente', envio_git: 'push', teste: 'teste' };
    const tocarContando = (g) => {
      const p = M.novaPartida({ ...g.config, versao: g.regras, simulacao: true });
      const r = { recusadas: [], acoes: 0, frente: 0, lances: [], porSeq: {} };
      for (const env of g.envelopes) {
        const fim = !!p.fim, ls = M.aplicar(p, env);
        r.porSeq[env.seq] = env;
        // recusa da porta: a ação sem lance que não foi o fim da partida (o relógio que anda até ela pode encerrar a partida);
        // a que chegou com o minuto cheio não é recusa: sai junta no fim do minuto (conserto da rodada 7)
        if (!fim && M.eAcao(env.ev.tipo, env.ev) && !ls.some((l) => l.tipo === 'acao' && l.causa === env.seq) && ![M.MOTIVO_JUNTA, 'partida encerrada'].includes(ls.absorvido)) r.recusadas.push(`${env.ev.tipo}:${ls.absorvido}`);
        for (const l of ls) { r.lances.push(l); if (l.tipo === 'acao') r.acoes++; if (!PRESENCA.includes(l.tipo) && !l.fundo) r.frente++; }
      }
      return r;
    };
    // o par: a ação do mesmo fato sai a menos de 10 s depois do evento de trabalho, do mesmo quem
    const semPar = (g) => g.envelopes.filter((e) => M.eAcao(e.ev.tipo, e.ev) && PAR[e.ev.tipo] && e.quem).filter((a) => !g.envelopes.some((w) => w.quem === a.quem && w.ev.tipo === PAR[a.ev.tipo] && !M.eAcao(w.ev.tipo, w.ev) && a.em - w.em >= 0 && a.em - w.em <= 10_000)).length;
    const trabalho = (g) => JSON.stringify(g.envelopes.filter((e) => !M.eAcao(e.ev.tipo, e.ev)).map((e) => [e.em, e.quem ?? null, e.projeto ?? null, e.ev]));
    let ok = true;
    for (const perfil of ['pequenos', 'grandes', 'agente', null]) {
      const perfis = perfil ? [{ perfil, quem: `h-${perfil}`, projeto: 'p-app' }] : undefined;
      const com = S.simularTime({ dias: 10, semente: 5, perfis, versao: 4, acoes: true }), sem = S.simularTime({ dias: 10, semente: 5, perfis, versao: 4 });
      const t = tocarContando(com);
      const cartas = com.envelopes.filter((e) => e.ev.tipo === 'interacao_negocio');
      const aprovadas = cartas.filter((e) => e.ev.fase === 'aprovada').map((e) => t.lances.find((l) => l.tipo === 'acao' && l.causa === e.seq)).filter(Boolean);
      const okp = com.regras === 4 && com.config.acoes === true && trabalho(com) === trabalho(sem) && !t.recusadas.length && t.acoes / t.frente > 0.5 && semPar(com) === 0
        && cartas.length >= 8 && aprovadas.length >= 1 && aprovadas.every((l) => l.por === 'dono');
      if (!okp && !silencioso) console.log('    fonte com ações,', perfil || 'time', ': recusadas', t.recusadas.slice(0, 3).join(' '), '; parte', (t.acoes / t.frente).toFixed(2), '; sem par', semPar(com), '; trabalho igual', trabalho(com) === trabalho(sem));
      ok = ok && okp;
    }
    // a demonstração com ações: a carta inteira, o plano e a energia; a torre cai só com o júri que passa, ou na vitória
    const d = S.partidaDeDemonstracao({ acoes: true }), td = tocarContando(d);
    const tipos = new Set(td.lances.filter((l) => l.tipo === 'acao').map((l) => l.acao));
    const causaDaQueda = td.lances.filter((l) => l.tipo === 'torre_cai').map((l) => td.porSeq[l.causa]?.ev).map((ev) => (ev ? (ev.tipo === 'objetivo' && ev.fim ? 'vitoria' : ev.tipo) : '?'));
    const fasesDaCarta = td.lances.filter((l) => l.tipo === 'acao' && l.acao === 'interacao_negocio').map((l) => l.fase).join();
    const aprovados = td.lances.filter((l) => l.tipo === 'acao' && l.acao === 'juri' && l.fase === 'fecha' && l.resultado === 'aprovado');
    // (conserto da rodada 7: a equipe da obra volta antes de cada júri, e o júri que passa derruba a torre de pedra antes da vitória)
    const okd = d.regras === 4 && !td.recusadas.length && semPar(d) === 0 && ['plano', 'energia', 'interacao_negocio', 'juri', 'ordem', 'convocacao', 'envio_git', 'teste', 'equipe_volta'].every((x) => tipos.has(x))
      && fasesDaCarta === 'chega,triada,na_equipe,resposta,com_dono,aprovada,enviada,arquivada' && causaDaQueda.length > 0 && causaDaQueda.every((c) => c === 'juri' || c === 'vitoria') && causaDaQueda.includes('juri') && aprovados.length > 0 && aprovados.every((l) => !l.semVolta)
      && trabalho(d) === trabalho(S.partidaDeDemonstracao());
    if (!okd && !silencioso) console.log('    demonstração com ações: recusadas', td.recusadas.join(' '), '; carta', fasesDaCarta, '; quedas', causaDaQueda.join());
    return ok && okd;
  });
  caso('v4, git: o push deduzido fecha no fim do bloco de 2 h do relógio da empresa (o commit importado depois não muda a hora de um push que já saiu) e o projeto vira código; na versão 3, como antes', () => {
    const h = (c) => c.repeat(40);
    // 10h00 e 10h30 de Brasília (13h00 e 13h30 UTC) num bloco de 2 h (10h às 12h); o terceiro commit, às 11h50, chega numa importação mais tarde
    const base = Date.UTC(2026, 11, 7, 13) / 1000;
    const linha = (hash, s, pai, assunto, caminho) => [`@@${hash}|${base + s}|ana@x.com|${pai}|${assunto}`, `10\t2\t${caminho}`, ''];
    const cedo = [...linha(h('a'), 0, '', 'feat: um', '.github/workflows/ci.yml'), ...linha(h('b'), 1800, 'aaaa', 'fix: dois', 'minha pasta/x.js')].join('\n');
    const tarde = cedo + '\n' + linha(h('c'), 6600, 'bbbb', 'docs: tres', 'docs/a.md').join('\n');
    const pushes = (texto, versao) => G.gitParaEnvelopes(G.lerGitLog(texto), { versao }).envelopes.filter((e) => e.ev.tipo === 'push').map((e) => `${e.projeto}@${(e.em / 1000 - base) / 60}`).join();
    const proj = (texto, versao) => [...new Set(G.gitParaEnvelopes(G.lerGitLog(texto), { versao }).envelopes.map((e) => e.projeto))].join();
    // versão 4: os dois pushes do bloco saem às 12h (120 min depois das 10h), antes e depois da importação nova
    const v4cedo = pushes(cedo, 4), v4tarde = pushes(tarde, 4);
    // versão 3: o push sai 1 s depois do último commit da leva; o commit novo o move
    const v3cedo = pushes(cedo, 3), v3tarde = pushes(tarde, 3);
    const g4 = G.gitParaEnvelopes(G.lerGitLog(tarde), { versao: 4 });
    const tocada = M.tocar(M.gravar({ config: g4.config, envelopes: g4.envelopes, fonte: 'git' }));
    // júri da rodada 7: o ponto no meio do nome (`minha.app`) também vira código, e o commit e o push entram na partida
    const comPonto = [...linha(h('d'), 0, '', 'feat: um', 'minha.app/src/x.js'), ...linha(h('e'), 600, 'dddd', 'fix: dois', 'minha.app/src/y.js')].join('\n');
    const gp = G.gitParaEnvelopes(G.lerGitLog(comPonto), { versao: 4 });
    const pp = M.novaPartida({ ...gp.config, versao: 4 });
    const lsp = gp.envelopes.map((e) => M.aplicar(pp, e));
    const fimP = M.avancar(pp, gp.envelopes.at(-1).em + 10 * MIN);
    const okPonto = gp.envelopes.every((e) => !e.projeto || e.projeto === 'minha-app') && lsp.every((ls) => !/inválido/.test(ls.absorvido || ''))
      && lsp.flat().filter((l) => l.tipo === 'onda_sai').length === 2 && [...lsp.flat(), ...fimP].some((l) => l.tipo === 'onda_cruza' && l.deduzido === true);
    return v4cedo === 'github@120,minha-pasta@120' && v4tarde === 'github@120,minha-pasta@120,docs@120' && v3cedo.endsWith('@30.016666666666666') && v3tarde !== v3cedo
      && proj(tarde, 4) === 'github,minha-pasta,docs' && proj(tarde, 3) === '.github,minha pasta,docs' && tocada.lances.some((l) => l.tipo === 'onda_sai')
      && g4.envelopes.every((e) => !e.projeto || M.CODIGO_ACAO.test(e.projeto)) && okPonto;
  });

  // ---------------- conserto da rodada 7 (o voto do júri da rodada 7), cada correção com o seu teste ----------------
  // a gravação da nossa partida (local, fora do git: public/arena/local/nossa-partida/gravacao.json); sem ela, as partes que
  // a usam ficam de fora e o teste diz isso. É dado, e não código: vem sempre da pasta do teste, também para os defeitos plantados
  const NOSSA = (() => { try { return JSON.parse(fs.readFileSync(path.join(RAIZ, 'public/arena/local/nossa-partida/gravacao.json'), 'utf8')); } catch { return null; } })();
  // toca uma gravação na versão 4 com a configuração dela mais `extra`; devolve a partida, os lances e as ações recusadas
  const tocar4 = (g, extra = {}, fim = 30 * MIN) => {
    const p = M.novaPartida({ ...g.config, ...extra, versao: 4 });
    const ls = [], recusadas = [];
    let choque = 0;
    for (const env of g.envelopes) {
      const fora = !!p.fim, out = M.aplicar(p, env);
      if (!fora && M.eAcao(env.ev.tipo, env.ev) && !out.some((l) => l.tipo === 'acao' && l.causa === env.seq) && ![M.MOTIVO_JUNTA, 'partida encerrada'].includes(out.absorvido)) recusadas.push(out.absorvido);
      ls.push(...out);
      if (M.retrato(p).rotas.some((r) => r.ondas.some((o) => o.estado === 'choque'))) choque++;
    }
    ls.push(...M.avancar(p, g.envelopes.at(-1).em + fim));
    return { p, ls, recusadas, choque };
  };
  const foraDeOrdem = (ls) => { let n = 0, ult = -Infinity; for (const l of ls) { if (l.tipo === 'aplauso' || l.tipo === 'marca') continue; if (l.em < ult) n++; else ult = l.em; } return n; };
  // o que a seção 2 do roteiro tira do palco (o colosso do rio, a suprema como golpe, o item por rotina, a troca de classe,
  // a reunião na praça, a pressão das falhas) e a tropa que não nasce do júri que refaz
  const FORA_DO_PALCO = (l) => ['guardiao_surge', 'guardiao_vencido', 'suprema', 'item', 'classe', 'reuniao', 'pressao'].includes(l.tipo) || (l.tipo === 'heroi_trabalha' && l.modo === 'guardiao')
    || (['adversarias_surgem', 'adversarias_abatidas'].includes(l.tipo) && !l.guarda);

  caso('v4, roteiro da empresa: com roteiro: true, a nossa gravação (e a demonstração com as ações) não tem Guardião, cova, suprema, item, troca de classe, reunião, combate entre onda e tropa nem tropa que não nasça do júri que refaz; os três júris que refazem põem a guarda (o segundo na mesma rota é registro); sem a opção, tudo como antes', () => {
    const d = S.partidaDeDemonstracao({ acoes: true });
    const sem = tocar4(d), com = tocar4(d, { roteiro: true });
    const tem = (r, f) => r.ls.some(f);
    // sem a opção (as outras empresas): o gênero inteiro, como antes
    let ok = ['guardiao_surge', 'suprema', 'item', 'reuniao'].every((t) => tem(sem, (l) => l.tipo === t)) && tem(sem, (l) => l.tipo === 'adversarias_surgem' && !l.guarda) && sem.choque > 0;
    // com a opção: nada disso, nenhuma onda em choque; o fato fica: o pedido épico é habilidade épica, o teste que falha é trabalho
    ok = ok && !com.ls.some(FORA_DO_PALCO) && com.choque === 0 && !com.recusadas.length && com.ls.filter((l) => l.tipo === 'habilidade' && l.escala === 'epica').length === sem.ls.filter((l) => l.tipo === 'suprema').length
      && com.p.roteiro === true && !M.novaPartida({ versao: 3, roteiro: true }).roteiro && !M.novaPartida({ versao: 4 }).roteiro;
    // cada fonte que o roteiro tira, num roteiro curto: tarefa travada, teste que falha, CI vermelho, reunião, pedido épico,
    // incidente com alguém trabalhando, a troca de classe (três commits de um herói novo) e os itens (PR, travessia, publicação)
    const rs = (roteiro) => {
      const r = jogo4({ roteiro, herois: [{ quem: 'h-a' }], projetos: ['p-a'] });
      for (const [s, q, ev, pj] of [[1, 'h-a', { tipo: 'sessao_inicio' }, 'p-a'], [5, 'h-a', { tipo: 'tarefa_bloqueada', id: 't1' }, 'p-a'], [10, 'h-a', { tipo: 'teste', ok: false }, 'p-a'],
        [15, null, { tipo: 'ci', fase: 'fim', ok: false }, 'p-a'], [20, 'h-a', { tipo: 'reuniao' }, 'p-a'], [30, 'h-a', { tipo: 'pedido', assinatura: { intencao: 'lancar', escala: 'epica', energia: 0.9 } }, 'p-a'],
        [40, null, { tipo: 'incidente', fase: 'abre', id: 'i1' }], [50, 'h-a', { tipo: 'lendo' }, 'p-a'], [60, null, { tipo: 'incidente', fase: 'fecha', id: 'i1' }],
        [70, 'h-a', { tipo: 'commit', commit: { tipo: 'fix', tamanho: 'p', ref: 'c1' } }, 'p-a'], [71, 'h-a', { tipo: 'push' }, 'p-a'], [80, 'h-a', { tipo: 'pr', estado: 'mesclado' }, 'p-a'],
        [90, 'h-a', { tipo: 'publicacao', ok: true }], [100, 'h-b', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p', ref: 'b1' } }, 'p-a'],
        [140, 'h-b', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p', ref: 'b2' } }, 'p-a'], [180, 'h-b', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p', ref: 'b3' } }, 'p-a']]) r.e(s, q, ev, pj);
      r.ate(600);
      return r.todos;
    };
    const rCom = rs(true), rSem = rs(false);
    const tipos = (ls) => new Set(ls.filter(FORA_DO_PALCO).map((l) => (l.tipo === 'heroi_trabalha' ? 'cova' : l.tipo === 'adversarias_surgem' ? `tropa:${l.motivo}` : l.tipo)));
    ok = ok && !rCom.some(FORA_DO_PALCO) && rCom.some((l) => l.tipo === 'habilidade' && l.escala === 'epica')
      && ['tropa:trava', 'tropa:teste', 'tropa:ci', 'reuniao', 'suprema', 'guardiao_surge', 'cova', 'item', 'classe'].every((t) => tipos(rSem).has(t));
    if (!ok && !silencioso) console.log('    roteiro curto:', JSON.stringify({ com: [...tipos(rCom)], sem: [...tipos(rSem)] }));
    // conserto da rodada 8: a classe de jogo sai do palco também na entrada e no retrato (a ficha); sem nome, a frase diz o
    // código e nunca o título da classe; sem a opção, a entrada e o retrato seguem com ela
    const classe = (roteiro) => {
      const g = jogo4({ roteiro, herois: [{ quem: 'h-a', nome: 'Ana', historico: { feat: 10 } }, { quem: 'h-b' }] });
      g.e(1, 'h-a', { tipo: 'sessao_inicio' }, 'p-a'); g.e(2, 'h-b', { tipo: 'sessao_inicio' }, 'p-a'); g.e(3, 'h-b', { tipo: 'recado', natureza: 'status' });
      const nomes = T.nomesDaGravacao({ config: { herois: [{ quem: 'h-a', nome: 'Ana' }] } }, () => g.ret());
      return { ent: g.todos.filter((l) => l.tipo === 'heroi_entra'), ret: g.ret().herois, frases: g.todos.map((l) => T.frase(l, nomes)) };
    };
    const cc = classe(true), cs = classe(false);
    ok = ok && cc.ent.length === 2 && cc.ent.every((l) => !('classe' in l)) && cc.ret.every((h) => !('classe' in h)) && !cc.frases.some((f) => /classe|Arquimago|Aprendiz/.test(f))
      && cc.frases.includes('Ana entra na arena na rota do meio: nível 1') && cs.ent.every((l) => l.classe) && cs.ret.every((h) => h.classe) && cs.frases.some((f) => f.includes('classe Arquimago'));
    if (!ok && !silencioso) console.log('    roteiro, a classe:', JSON.stringify({ com: cc.frases, sem: cs.frases }));
    if (!NOSSA) { if (!silencioso) console.log('    (sem a gravação local da nossa partida: só a demonstração e o roteiro curto)'); return ok; }
    // a nossa gravação, com a opção (e a fonte que declara as ações): a tropa nasce só dos júris que refazem
    const n = tocar4(NOSSA, { roteiro: true, acoes: true }), n0 = tocar4(NOSSA);
    const guardas = n.ls.filter((l) => l.tipo === 'adversarias_surgem');
    const fechos = n.ls.filter((l) => l.tipo === 'acao' && l.acao === 'juri' && l.fase === 'fecha');
    const ok2 = !n.ls.some(FORA_DO_PALCO) && n.choque === 0 && guardas.length >= 1 && guardas.every((g) => g.guarda && g.motivo === 'juri' && fechos.some((f) => f.causa === g.causa && f.resultado === 'refaz'))
      // (conserto da rodada 8: nenhuma entrada diz a classe de jogo, e o retrato não a leva; o júri da rodada 8 achou 23 de 23)
      && n.ls.filter((l) => l.tipo === 'heroi_entra').every((l) => !('classe' in l)) && M.retrato(n.p).herois.every((h) => !('classe' in h))
      && fechos.filter((f) => f.resultado === 'refaz').every((f) => f.guarda != null || f.registro === true || !f.rota)
      && !n.ls.some((l) => l.tipo === 'adversarias_abatidas') && n.recusadas.every((m) => m === M.MOTIVOS_ACAO.ordem)
      // sem a opção, a mesma gravação na 4 ainda mostra o que o roteiro tira (o colosso, as tropas da tarefa travada): é a opção que tira
      && n0.ls.some(FORA_DO_PALCO);
    if (!ok2 && !silencioso) console.log('    nossa gravação com o roteiro:', JSON.stringify({ fora: n.ls.filter(FORA_DO_PALCO).map((l) => l.tipo).slice(0, 5), choque: n.choque, guardas: guardas.length, recusadas: [...new Set(n.recusadas)] }));
    return ok && ok2;
  });

  caso('v4, o minuto das ações: a ação que chega com o minuto já cheio (6 lances) sai no fim dele, junta com as do mesmo tipo num lance só (n, causas), nunca cortada; a primeira de cada tipo e as que decidem saem na hora; o fim da partida não corta nenhuma; na versão 3, como antes', () => {
    const j = jogo4();
    // (o primeiro lance do minuto é o do relógio, `dia`; com ele e os cinco recados, o minuto fica cheio)
    const evs = [];
    for (let i = 0; i < 5; i++) evs.push([1 + i, 'h-dir', { tipo: 'recado', natureza: 'status' }]);
    for (let i = 0; i < 10; i++) evs.push([10 + i, 'h-dir', { tipo: 'captura', fase: 'tira' }]);
    for (let i = 0; i < 5; i++) evs.push([30 + i, null, { tipo: 'convocacao', equipe: `e${i}` }]);
    for (let i = 0; i < 3; i++) evs.push([40 + i, 'h-dir', { tipo: 'teste', bateria: 'u', passou: 10 + i, falhou: i }]);
    evs.push([50, 'h-dir', { tipo: 'ordem', canal: 'voz' }]);
    evs.push([52, 'h-dir', { tipo: 'juri', fase: 'fecha', id: 'jm', equipe: 'x', resultado: 'refaz' }]);
    const saidas = evs.map(([s, q, ev]) => j.e(s, q, ev));
    const fim = j.ate(61);
    const juntas = fim.filter((l) => l.tipo === 'acao' && l.junto);
    const de = (t) => juntas.find((l) => l.acao === t);
    const seqs = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
    let ok = saidas.slice(0, 5).every((ls) => acao1(ls)) && acao1(saidas[5]) && acao1(saidas[5]).primeira === true
      && saidas.slice(6, 15).every((ls) => !ls.length && ls.absorvido === M.MOTIVO_JUNTA)
      && acao1(saidas[15]) && saidas.slice(16, 20).every((ls) => ls.absorvido === M.MOTIVO_JUNTA) && acao1(saidas[20]) && saidas.slice(21, 23).every((ls) => ls.absorvido === M.MOTIVO_JUNTA)
      && acao1(saidas[23]) && acao1(saidas[23]).acao === 'ordem' && acao1(saidas[24]) && acao1(saidas[24]).acao === 'juri'
      && de('captura') && de('captura').n === 9 && JSON.stringify(de('captura').causas) === JSON.stringify(seqs(7, 15)) && de('captura').em === T0 + 59_999 && de('captura').fase === 'tira'
      && de('convocacao') && de('convocacao').n === 4 && !('equipe' in de('convocacao'))
      && de('teste') && de('teste').passou === 23 && de('teste').falhou === 3 && de('teste').n === 2
      && contaAcoes([...j.todos]) === evs.length
      && T.frase(de('captura')) === 'Captura: o drone fotografa a tela 9 vezes' && T.frase(de('convocacao')).startsWith('A direção convoca 4 equipes') && T.frase(de('convocacao')).includes('toca o sino 4 vezes')
      && T.frase(de('teste')).includes('2 baterias (u), 23 passam, 3 falham');
    // o fim da partida não corta ação: as que esperavam saem antes de o Núcleo cair (a vitória) e antes do fim (a trégua)
    for (const fimDe of [{ fim: 'vitoria' }, { fim: 'tregua' }]) {
      const v = jogo4();
      for (let i = 0; i < 6; i++) v.e(1 + i, 'h-dir', { tipo: 'recado', natureza: 'status' });
      for (let i = 0; i < 4; i++) v.e(10 + i, 'h-dir', { tipo: 'captura', fase: 'tira' });
      v.e(15, null, { tipo: 'objetivo', id: 'o1', ...fimDe });
      v.ate(300);
      const iJ = v.todos.findIndex((l) => l.tipo === 'acao' && l.junto), iF = v.todos.findIndex((l) => l.tipo === 'partida_fim' || l.tipo === 'nucleo_cai');
      ok = ok && iJ >= 0 && iJ < iF && contaAcoes(v.todos) === 10 && v.ret().fim === fimDe.fim;
    }
    // a volta da equipe que esperava o fim do minuto sai antes do fecho do júri que a julga (a cena: a equipe volta, depois o júri)
    const w = jogo4({ projetos: ['p-c'], objetivo: { id: 'o1', marcos: 11 } });
    w.e(1, 'h-w', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p', ref: 'w1' } }, 'p-c'); w.e(2, null, { tipo: 'objetivo', id: 'o1', cumpridos: 1 });
    w.e(3, 'h-dir', { tipo: 'equipe_volta', equipe: 'x', resultado: 'entregou' });
    for (let i = 0; i < 3; i++) w.e(4 + i, 'h-dir', { tipo: 'recado', natureza: 'status' });
    const voltaEspera = w.e(10, 'h-dir', { tipo: 'equipe_volta', equipe: 'e', frente: 'p-c', resultado: 'entregou' });
    const fj = w.e(12, 'h-dir', { tipo: 'juri', fase: 'fecha', id: 'jw', equipe: 'e', frente: 'p-c', notas: [9.6, 9.7, 9.8] });
    const iV = fj.findIndex((l) => l.tipo === 'acao' && l.acao === 'equipe_volta'), iJ2 = fj.findIndex((l) => l.tipo === 'acao' && l.acao === 'juri');
    ok = ok && voltaEspera.absorvido === M.MOTIVO_JUNTA && iV >= 0 && iV < iJ2 && fj.some((l) => l.tipo === 'torre_cai');
    // na versão 3, nada se junta (as gravações antigas tocam como antes)
    const t = jogo4({ versao: 3 });
    let n3 = 0; for (let i = 0; i < 20; i++) n3 += t.e(1 + i, 'h-dir', { tipo: 'captura', fase: 'tira' }).filter((l) => l.tipo === 'acao').length;
    ok = ok && n3 === 20;
    if (!NOSSA) return ok;
    // a nossa gravação na 4: nenhuma ação some, e o pior minuto cai de 25 para no máximo 12 lances (o júri mediu 25 e 35 minutos acima de 6)
    const n = tocar4(NOSSA);
    const acoesDaFonte = NOSSA.envelopes.filter((e) => M.eAcao(e.ev.tipo, e.ev)).length;
    const pm = Object.values(porMinuto(n.ls));
    const ok2 = contaAcoes(n.ls) === acoesDaFonte - n.recusadas.length && Math.max(...pm) <= 12 && pm.filter((x) => x > 6).length < 35 && n.ls.some((l) => l.tipo === 'acao' && l.junto && l.n >= 10);
    if (!ok2 && !silencioso) console.log('    nossa gravação, minuto das ações:', JSON.stringify({ acoes: contaAcoes(n.ls), daFonte: acoesDaFonte, recusadas: n.recusadas.length, max: Math.max(...pm), acima6: pm.filter((x) => x > 6).length }));
    return ok && ok2;
  });

  caso('v4, sem atraso: nenhum lance sai atrás de um mais novo: o lance do jogo que esperou a ação sai logo depois dela, com a hora dela; o que não teve a ação sai no fim da espera; o mês do time com as ações e a nossa gravação não têm lance fora de ordem', () => {
    const PED = { tipo: 'pedido', assinatura: { intencao: 'criar', escala: 'media', energia: 0.6 } };
    const roda = (passos, fim = 120) => { const j = jogo4({ herois: [{ quem: 'h-a' }], projetos: ['p-a'], acoes: true }); j.e(1, 'h-a', { tipo: 'sessao_inicio' }, 'p-a'); for (const [s, q, ev, pj] of passos) j.e(s, q, ev, pj); j.ate(fim); return j.todos; };
    const com = roda([[10, 'h-a', PED, 'p-a'], [11, 'h-a', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p', ref: 'c1' } }, 'p-a'], [15, 'h-a', { tipo: 'ordem', canal: 'voz' }]]);
    const semA = roda([[10, 'h-a', PED, 'p-a'], [12, 'h-a', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p', ref: 'c1' } }, 'p-a']]);
    const hab = (ls) => ls.find((l) => l.tipo === 'habilidade');
    let ok = foraDeOrdem(com) === 0 && foraDeOrdem(semA) === 0 && hab(com).fundo === true && hab(com).em === T0 + 15_000 && com.indexOf(hab(com)) > com.findIndex((l) => l.tipo === 'acao')
      && hab(semA) && !hab(semA).fundo && hab(semA).em === T0 + 20_000 && semA.indexOf(hab(semA)) > semA.findIndex((l) => l.tipo === 'onda_sai');
    // o mês do time com as ações (a ordem 2 s depois do pedido, o envio 3 s depois do push): nenhum lance fora de ordem
    const mes = tocar4(S.simularTime({ dias: 10, semente: 5, versao: 4, acoes: true }));
    ok = ok && foraDeOrdem(mes.ls) === 0 && mes.ls.some((l) => l.fundo);
    // (conserto da rodada 8) o efeito de quem assiste fica fora da ordem dos fatos e a linha diz isso: o aplauso com a hora uma
    // hora à frente sai com a hora dele, e não empurra a hora do commit que vem depois (nem o relógio da partida)
    const ap = jogo4({ herois: [{ quem: 'h-a' }], projetos: ['p-a'] });
    ap.e(1, 'h-a', { tipo: 'sessao_inicio' }, 'p-a');
    const futuro = ap.e(2, null, { tipo: 'aplauso', n: 3 });
    const adiantado = M.aplicar(ap.p, { seq: 99, em: T0 + 3600_000, ev: { tipo: 'aplauso', n: 3 } });
    const depois = M.aplicar(ap.p, { seq: 100, em: T0 + 5000, quem: 'h-a', projeto: 'p-a', ev: { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p', ref: 'z' } } });
    const tudo = [...ap.todos, ...futuro, ...adiantado, ...depois, ...M.avancar(ap.p, T0 + 120_000)];
    const linha = M.VERSAO4.find((r) => r.id === 'sem-atraso').regra;
    ok = ok && adiantado.length === 1 && adiantado[0].em === T0 + 3600_000 && depois.find((l) => l.tipo === 'onda_sai')?.em === T0 + 5000 && ap.p.agora === T0 + 120_000 && foraDeOrdem(tudo) === 0
      && /aplauso, marca/.test(linha) && /fora dessa ordem/.test(linha);
    if (!NOSSA) return ok;
    const n = tocar4(NOSSA), nr = tocar4(NOSSA, { roteiro: true, acoes: true });
    return ok && foraDeOrdem(n.ls) === 0 && foraDeOrdem(nr.ls) === 0;
  });

  // (conserto da rodada 8: o nome dizia "abaixo de 64 kB" para a hora inteira e a conta conferia 200 kB; o júri mediu 96,5 kB)
  caso('v4, a espera do mesmo fato tem teto: cem pedidos de cem códigos em 5 s, com a fonte que declara as ações, soltam todas as habilidades e deixam o estado abaixo de 64 kB; a mesma rajada a cada minuto por uma hora para de crescer abaixo de 128 kB e nada fica preso; sem a declaração, nada espera', () => {
    const PED = { tipo: 'pedido', assinatura: { intencao: 'revisar', escala: 'media', energia: 0.5 } };
    const rajada = (acoes, minutos) => {
      const j = jogo4({ acoes });
      let pedidos = 0;
      const tam = {};
      for (let m = 0; m < minutos; m++) {
        for (let i = 0; i < 100; i++) { const ls = j.e(m * 60 + i * 0.05, `h${i}`, PED, 'p-a'); if (ls.absorvido !== 'teto de lances por minuto') pedidos++; }
        j.ate(m * 60 + 30); tam[m] = JSON.stringify(j.p).length;
      }
      j.ate(minutos * 60 + 30);
      return { j, pedidos, tam, hab: j.todos.filter((l) => l.tipo === 'habilidade').length };
    };
    const um = rajada(true, 1), hora = rajada(true, 60), sem = rajada(false, 1);
    const preso = (j) => (j.p.par ? j.p.par.ecos.length + j.p.par.pendentes.length : 0);
    // a rajada de um minuto: todas as habilidades saem e o estado fica abaixo de 64 kB; a de uma hora: nada preso, e o estado para
    // de crescer (o que sobra é a memória com teto de cada um dos cem heróis inventados: os 40 últimos pedidos, até 200 heróis)
    const ok = um.hab === um.pedidos && um.pedidos === 100 && preso(um.j) === 0 && um.tam[0] < 64 * 1024
      && hora.hab === hora.pedidos && preso(hora.j) === 0 && hora.tam[59] === hora.tam[45] && hora.tam[59] < 128 * 1024
      && sem.hab === 100 && !(sem.j.p.par && sem.j.p.par.pendentes.length) && sem.j.todos.filter((l) => l.tipo === 'habilidade').every((l) => !l.fundo);
    // no meio da rajada, a fila e os lances guardados nunca passam dos tetos
    const k = jogo4({ acoes: true });
    let maxP = 0, maxE = 0;
    for (let i = 0; i < 150; i++) { k.e(i * 0.05, `h${i}`, PED, 'p-a'); maxP = Math.max(maxP, k.p.par.pendentes.length); maxE = Math.max(maxE, k.p.par.ecos.length); }
    if (!ok && !silencioso) console.log('    espera do mesmo fato:', JSON.stringify({ um: [um.hab, um.pedidos, preso(um.j), um.tam[0]], hora: [hora.hab, hora.pedidos, preso(hora.j), hora.tam[45], hora.tam[59]], sem: sem.hab }));
    return ok && maxP <= 64 && maxE <= 128;
  });

  caso('v4, o mesmo fato, um para um: a ação casa com um evento de trabalho só (o mais perto dela) e o evento com uma ação só; só a fonte que declara as ações faz o lance do jogo esperar (a configuração, ou uma ação já vista); o limite dos 10 s; o fim da partida solta o que esperava', () => {
    const PED = { tipo: 'pedido', assinatura: { intencao: 'criar', escala: 'media', energia: 0.6 } };
    const ORD = { tipo: 'ordem', canal: 'voz' };
    const roda = (passos, cfg = { acoes: true }, fim = 200) => { const j = jogo4({ herois: [{ quem: 'h-a' }], projetos: ['p-a'], ...cfg }); j.e(1, 'h-a', { tipo: 'sessao_inicio' }, 'p-a'); for (const [s, ev, q = 'h-a'] of passos) j.e(s, q, ev, ev.tipo === 'pedido' ? 'p-a' : undefined); j.ate(fim); return j; };
    const habs = (j) => j.todos.filter((l) => l.tipo === 'habilidade').sort((a, b) => a.causa - b.causa);
    // uma ordem e três pedidos do mesmo quem em 10 s: só um vai ao fundo (antes, os três)
    const a = roda([[10, ORD], [12, PED], [14, PED], [16, PED]]);
    // um pedido e duas ordens: o pedido casa com a primeira; a segunda serve ao pedido seguinte
    const b = roda([[10, PED], [12, ORD], [13, ORD], [15, PED]]);
    // sem a declaração (nenhuma ação antes, nada na configuração): o pedido não espera; a ordem que vem depois não o leva ao fundo
    const c = roda([[10, PED], [12, ORD]], {});
    // a declaração por fato: uma ação já vista (a energia) faz a fonte esperar
    const dd = roda([[5, { tipo: 'energia', janela: 0.4 }], [10, PED], [12, ORD]], {});
    // o limite: a ordem a 10 s do pedido casa; a 10,001 s, não (o lance do jogo já saiu na frente, no fim da espera)
    const e10 = roda([[10, PED], [20, ORD]]), e11 = roda([[10, PED], [20.001, ORD]]);
    // dois pedidos esperando e uma ordem: ela casa com o mais perto (o segundo); o primeiro sai na frente no fim da espera
    const g2 = roda([[10, PED], [11, PED], [13, ORD]]);
    // o fim da partida solta o que esperava, no próprio lance do fim (nada fica preso no estado)
    const f = jogo4({ herois: [{ quem: 'h-a' }], projetos: ['p-a'], acoes: true });
    f.e(1, 'h-a', { tipo: 'sessao_inicio' }, 'p-a'); f.e(10, 'h-a', PED, 'p-a');
    const noFim = f.e(12, null, { tipo: 'objetivo', id: 'o1', fim: 'tregua' });
    const ok = habs(a).filter((l) => l.fundo).length === 1 && habs(a).length === 3 && habs(a)[0].fundo === true && habs(a).slice(1).every((l) => !l.fundo)
      && habs(b).length === 2 && habs(b).every((l) => l.fundo === true)
      && habs(g2).length === 2 && !habs(g2)[0].fundo && habs(g2)[1].fundo === true && habs(g2)[0].em === T0 + 20_000
      && habs(c).length === 1 && !habs(c)[0].fundo && habs(c)[0].em === T0 + 10_000
      && habs(dd).length === 1 && habs(dd)[0].fundo === true
      && habs(e10)[0].fundo === true && !habs(e11)[0].fundo && habs(e11)[0].em === T0 + 20_000
      && noFim.some((l) => l.tipo === 'habilidade') && noFim.some((l) => l.tipo === 'partida_fim') && f.ret().fim === 'tregua' && !(f.p.par.ecos.length || f.p.par.pendentes.length);
    if (!ok && !silencioso) console.log('    um para um:', JSON.stringify({ a: habs(a).map((l) => !!l.fundo), b: habs(b).map((l) => !!l.fundo), g2: habs(g2).map((l) => !!l.fundo), c: habs(c).map((l) => [!!l.fundo, l.em - T0]), dd: habs(dd).map((l) => !!l.fundo), e: [habs(e10)[0]?.fundo, habs(e11)[0]?.fundo], f: noFim.map((l) => l.tipo) }));
    return ok;
  });

  caso('v4, aprovação com a volta: o júri que passa só muda o mapa sobre a equipe que voltou antes (equipe_volta da mesma equipe e frente, entregou ou em parte); cada volta serve a um fecho; o júri forjado de nove juízes, sem a volta, não derruba nada', () => {
    const base = () => {
      const j = jogo4({ projetos: ['p-c'], objetivo: { id: 'o1', marcos: 11 } });
      j.e(1, 'h-w', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p', ref: 'w1' } }, 'p-c');
      j.e(2, null, { tipo: 'objetivo', id: 'o1', cumpridos: 3 }); // três pedras na rota de cima
      return j;
    };
    const passa = (j, s, id, x = {}) => j.e(s, 'h-dir', { tipo: 'juri', fase: 'fecha', id, equipe: 'e', frente: 'p-c', notas: [9.6, 9.7, 9.8], ...x });
    const caiu = (ls) => ls.some((l) => l.tipo === 'torre_cai');
    const volta = (j, s, x = {}) => j.e(s, 'h-dir', { tipo: 'equipe_volta', equipe: 'e', frente: 'p-c', resultado: 'entregou', ...x });
    const j = base();
    const s0 = passa(j, 10, 'j0');
    volta(j, 20); const s1 = passa(j, 21, 'j1');
    const s2 = passa(j, 30, 'j2');                      // a volta já foi julgada: sem outra volta, nada cai
    volta(j, 40, { resultado: 'caiu' }); const s3 = passa(j, 41, 'j3'); // a equipe que caiu não trouxe baú
    volta(j, 50, { equipe: 'outra' }); const s4 = passa(j, 51, 'j4');   // outra equipe
    volta(j, 60, { frente: 'p-x' }); const s5 = passa(j, 61, 'j5');     // outra frente
    volta(j, 70, { resultado: 'parcial' }); const r6 = j.e(71, 'h-dir', { tipo: 'juri', fase: 'fecha', id: 'j6', equipe: 'e', frente: 'p-c', notas: [8, 8, 8] }); const s7 = passa(j, 72, 'j7'); // a refaz consome a volta
    volta(j, 80, { resultado: 'parcial' }); const s8 = passa(j, 81, 'j8');
    // o júri forjado: nove juízes votam e o fecho aprova, sem a volta da equipe
    const k = base();
    for (let i = 1; i <= 9; i++) k.e(10 + i, 'h-x', { tipo: 'juri', fase: 'voto', id: 'jx', juiz: i, nota: 10, equipe: 'e', frente: 'p-c' });
    const sx = k.e(30, 'h-x', { tipo: 'juri', fase: 'fecha', id: 'jx', equipe: 'e', frente: 'p-c' });
    // (o lance do júri: a volta que esperava o fim do minuto cheio sai antes dele, no mesmo lote)
    const jr = (ls) => ls.find((l) => l.tipo === 'acao' && l.acao === 'juri') || {};
    const ok = !caiu(s0) && jr(s0).semVolta === true && caiu(s1) && !jr(s1).semVolta && [s2, s3, s4, s5].every((ls) => !caiu(ls) && jr(ls).semVolta === true)
      && jr(r6).resultado === 'refaz' && !caiu(s7) && jr(s7).semVolta === true && caiu(s8) && !jr(s8).semVolta
      && !caiu(sx) && jr(sx).semVolta === true && jr(sx).juizes === 9 && !k.ret().torres.some((t) => t.caida);
    return ok;
  });

  caso('v4, push deduzido: o push deduzido pela fonte cruza as ondas que esperavam e não faz ninguém entrar, voltar ao trabalho, trocar de rota, descansar nem sair; o push de verdade, sim; na importação do git, nenhuma entrada de herói em hora sem commit; na versão 3, como antes', () => {
    const roda = (versao, deduzido) => {
      const j = jogo4({ versao, herois: [{ quem: 'h-a' }], projetos: ['p-a', 'p-b'] });
      j.e(1, 'h-a', { tipo: 'sessao_inicio' }, 'p-a');
      j.e(2, 'h-a', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', ref: 'r1' } }, 'p-a');
      j.ate(30 * 60); // a onda espera na beira do rio; o herói descansa e sai
      const antes = j.ret().herois[0];
      const ded = deduzido ? { deduzido: 'push no fim do bloco de 2 h' } : {};
      const outra = j.e(100 * 60, 'h-a', { tipo: 'push', ...ded }, 'p-b'); // de outra frente (outra rota): nada a cruzar
      const ls = j.e(110 * 60, 'h-a', { tipo: 'push', ...ded }, 'p-a');
      j.ate(130 * 60);
      return { antes, outra, ls, depois: j.ret().herois[0], todos: j.todos };
    };
    const d4 = roda(4, true), v4 = roda(4, false), d3 = roda(3, true);
    const entra = (r) => r.todos.filter((l) => l.tipo === 'heroi_entra').length;
    const cruza = (r) => r.todos.find((l) => l.tipo === 'onda_cruza');
    let ok = d4.antes.estado === 'fora' && d4.depois.estado === 'fora' && d4.depois.rota === d4.antes.rota && entra(d4) === 1 && ![...d4.outra, ...d4.ls].some((l) => /^heroi_/.test(l.tipo))
      && cruza(d4) && cruza(d4).deduzido === true && cruza(d4).em > T0 + 110 * 60_000
      && entra(v4) === 2 && v4.outra.some((l) => l.tipo === 'heroi_entra') && entra(d3) === 2;
    // descansando, o push deduzido não o põe de pé
    const r = jogo4({ herois: [{ quem: 'h-a' }] });
    r.e(1, 'h-a', { tipo: 'sessao_inicio' }, 'p-a'); r.e(2, 'h-a', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', ref: 'r1' } }, 'p-a');
    r.ate(5 * 60);
    r.e(5 * 60 + 1, 'h-a', { tipo: 'push', deduzido: 'x' }, 'p-a');
    ok = ok && r.ret().herois[0].estado === 'descansa';
    // a importação do git na 4: commits às 10h00 e às 10h05; o push deduzido sai às 12h, e o herói (que saiu às 10h20) não volta por ele
    const h = (c) => c.repeat(40), b0 = Date.UTC(2026, 11, 7, 13) / 1000;
    const linha = (hash, s, pai, assunto) => [`@@${hash}|${b0 + s}|ana@x.com|${pai}|${assunto}`, '30\t2\tsrc/a.js', ''];
    const g = G.gitParaEnvelopes(G.lerGitLog([...linha(h('a'), 0, '', 'feat: a'), ...linha(h('b'), 300, 'aaaa', 'feat: b')].join('\n')), { versao: 4 });
    const t = M.tocar(M.gravar({ config: g.config, envelopes: g.envelopes, fonte: 'git' }), g.envelopes.at(-1).em + 10 * MIN);
    const commits = g.envelopes.filter((e) => e.ev.tipo === 'commit').map((e) => e.em);
    ok = ok && t.lances.filter((l) => l.tipo === 'heroi_entra').every((l) => commits.some((c) => Math.abs(l.em - c) < 60_000)) && t.lances.some((l) => l.tipo === 'onda_cruza' && l.deduzido);
    return ok;
  });

  caso('v4, pedra só com trabalho: a pedra só vai a rota com trabalho (onda que saiu ou ação com frente), nunca à que só tem projeto declarado; com três projetos e trabalho só no do meio, a vitória derruba só as torres do meio e do Núcleo; sem rota com trabalho, o marco espera; a ação com frente conta como trabalho', () => {
    const j = jogo4({ projetos: ['p-m', 'p-c', 'p-b'], objetivo: { id: 'o1', marcos: 2 } });
    j.e(1, 'h-w', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p', ref: 'w1' } }, 'p-m');
    const m1 = j.e(10, null, { tipo: 'objetivo', id: 'o1', cumpridos: 1 });
    const fim = j.e(20, null, { tipo: 'objetivo', id: 'o1', fim: 'vitoria' });
    j.ate(400);
    const quedas = j.todos.filter((l) => l.tipo === 'torre_cai').map((l) => l.torre);
    const pedras = (ls) => (ls.find((l) => l.tipo === 'marco') || {}).torres || [];
    let ok = JSON.stringify(pedras(m1)) === '["eles-meio-1","eles-meio-2","eles-meio-3","eles-nucleo-a","eles-nucleo-b"]' && pedras(fim).every((t) => /meio|nucleo/.test(t))
      && quedas.join() === 'eles-meio-1,eles-meio-2,eles-meio-3,eles-nucleo-a,eles-nucleo-b' && j.ret().fim === 'vitoria'
      && j.ret().torres.filter((t) => t.rota === 'cima' || t.rota === 'baixo').every((t) => !t.caida && !t.pedra);
    // sem rota com trabalho, o marco não finca nada (o motivo diz por quê); a ação com frente põe trabalho na rota dela
    const k = jogo4({ projetos: ['p-m', 'p-c'], objetivo: { id: 'o1', marcos: 4 } });
    const vazio = k.e(10, null, { tipo: 'objetivo', id: 'o1', cumpridos: 1 });
    k.e(20, 'h-dir', { tipo: 'captura', fase: 'tira', frente: 'p-c' });
    const depois = k.e(30, null, { tipo: 'objetivo', id: 'o1', cumpridos: 2 });
    ok = ok && !vazio.some((l) => l.tipo === 'marco') && vazio.absorvido === M.MOTIVO_MARCO_SEM_TRABALHO && pedras(depois).length > 0 && pedras(depois).every((t) => /cima|nucleo/.test(t));
    // sem trabalho nenhum, a vitória ainda derruba o Núcleo (as torres dele com pedra, e ele por último)
    const v = jogo4({ objetivo: { id: 'o1' } });
    v.e(10, null, { tipo: 'objetivo', id: 'o1', fim: 'vitoria' });
    v.ate(200);
    return ok && v.ret().fim === 'vitoria' && v.todos.filter((l) => l.tipo === 'torre_cai').map((l) => l.torre).join() === 'eles-nucleo-a,eles-nucleo-b';
  });

  caso('v4, o sentido das frases da torre: a torre por um fio diz que só a aprovação a derruba (na versão 3, o marco); o marco da vitória não diz que as torres esperam a aprovação', () => {
    const dano = (versao) => { const j = jogo4({ versao, objetivo: { id: 'o1', tarefas: 2 } }); return j.e(10, 'h-a', { tipo: 'tarefa_concluida', id: 't1' }, 'p-a').find((l) => l.tipo === 'torre_dano'); };
    const d4 = dano(4), d3 = dano(3);
    const v = jogo4({ objetivo: { id: 'o1', marcos: 11 } });
    v.e(1, 'h-w', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p', ref: 'w1' } }, 'p-a');
    const m = v.e(10, null, { tipo: 'objetivo', id: 'o1', cumpridos: 1 }).find((l) => l.tipo === 'marco');
    const m2 = v.e(15, null, { tipo: 'objetivo', id: 'o1', cumpridos: 2 }).find((l) => l.tipo === 'marco');
    const mv = v.e(20, null, { tipo: 'objetivo', id: 'o1', fim: 'vitoria' }).find((l) => l.tipo === 'marco');
    return d4 && d4.vida === 0.1 && d4.queda === 'aprovacao' && T.frase(d4).includes('só a aprovação a derruba') && !T.frase(d4).includes('marco')
      && d3 && !('queda' in d3) && T.frase(d3).includes('só o marco a derruba')
      && m && !m.vitoria && T.frase(m).includes('espera a aprovação') && !/\bca(i|em)\b/.test(T.frase(m)) && m2 && !m2.primeira && T.frase(m2).includes('a torre espera a aprovação') && !/\bca(i|em)\b/.test(T.frase(m2)) && mv && mv.vitoria === true && !/espera/.test(T.frase(mv)) && T.frase(mv).includes('com a vitória');
  });

  // (conserto da rodada 8) os lances de herói que levam a causa de uma ação: por eles, a ação sem `quem` voltava a ter dono
  const ligadosAAcao = (ls) => { const acoes = new Set(ls.filter((l) => l.tipo === 'acao').flatMap((l) => l.causas || [l.causa])); return ls.filter((l) => l.tipo !== 'acao' && l.heroi != null && [l.causa, ...(l.causas || [])].some((c) => acoes.has(c))); };
  caso('v4, pública sem pessoa: na versão pública, o lance de ação não leva quem (o papel fica) e a ação não mexe na presença de ninguém: nenhum lance de herói leva a causa de uma ação (entrar, voltar ao trabalho, descansar, sair); a entrada e o retrato não levam o nível, e o lance nivel fica por dentro; na interna e na versão 3, como antes', () => {
    const roda = (cfg) => {
      const j = jogo4({ herois: [{ quem: 'h-a', nivel: 5 }, { quem: 'h-b' }], ...cfg });
      const a = acao1(j.e(1, 'h-a', { tipo: 'recado', natureza: 'status' }));
      const n = j.e(2, 'h-a', { tipo: 'nivel', nivel: 7 });
      // b entra pelo trabalho, descansa e volta a agir (a ordem); depois descansa e sai
      j.e(3, 'h-b', { tipo: 'sessao_inicio' }, 'p-a');
      const e = j.todos.find((l) => l.tipo === 'heroi_entra' && l.heroi === 'h-b');
      j.ate(5 * 60);
      j.e(5 * 60 + 1, 'h-b', { tipo: 'ordem', canal: 'voz' });
      j.ate(40 * 60);
      return { a, e, n, h: j.ret().herois[0], dentro: j.p.herois['h-a'].nivel, ligados: ligadosAAcao(j.todos), estadoA: j.ret().herois[0].estado, todos: j.todos };
    };
    const pub = roda({ publica: true }), int = roda({}), p3 = roda({ versao: 3, publica: true });
    let ok = pub.a && !('quem' in pub.a) && pub.a.por === 'heroi' && pub.e && !('nivel' in pub.e) && !('nivel' in pub.h) && !pub.n.length && pub.n.absorvido === M.MOTIVO_NIVEL_PUBLICO && pub.dentro === 7
      && !/undefined|nível/.test(T.frase(pub.e)) && T.frase(pub.a).startsWith('h-a') === false
      // a ação não põe ninguém em campo na pública: quem só agiu fica fora, e nenhum lance de herói leva a causa de uma ação
      && pub.estadoA === 'fora' && !pub.ligados.length && !pub.todos.some((l) => l.tipo === 'heroi_trabalha' && l.modo === 'acao')
      && int.a.quem === 'h-a' && int.todos.find((l) => l.tipo === 'heroi_entra' && l.heroi === 'h-a')?.nivel === 5 && int.h.nivel === 7 && int.n.some((l) => l.tipo === 'nivel')
      && int.ligados.some((l) => l.tipo === 'heroi_entra') && int.ligados.some((l) => l.tipo === 'heroi_trabalha' && l.modo === 'acao')
      && p3.a.quem === 'h-a' && p3.h.nivel === 7 && p3.n.some((l) => l.tipo === 'nivel');
    // a demonstração com as ações e a nossa gravação (com roteiro e ações), públicas: nenhuma ação volta a ter dono pela causa
    // (o júri da rodada 8 achou 22 na nossa gravação e 363 no mês do time)
    const d = tocar4(S.partidaDeDemonstracao({ acoes: true }), { publica: true });
    ok = ok && !ligadosAAcao(d.ls).length;
    if (!NOSSA) return ok;
    const n = tocar4(NOSSA, { publica: true, roteiro: true, acoes: true });
    if (ligadosAAcao(n.ls).length && !silencioso) console.log('    nossa gravação pública: ações com dono pela causa', ligadosAAcao(n.ls).length);
    return ok && !ligadosAAcao(n.ls).length;
  });

  caso('v4, estado em ordem fixa: o estado cru (as chaves e a ordem delas) é o mesmo, byte a byte, com o relógio chamado em cadências diferentes (16,667 ms, 1 s, 61 s, só no fim); na versão 3, como antes', () => {
    const cadencia = (g, passo) => {
      const p = M.novaPartida({ ...g.config, versao: g.regras, simulacao: g.simulacao });
      const fim = g.envelopes.at(-1).em + 5 * MIN;
      let i = 0;
      if (passo) for (let t = g.config.inicioEm; t <= fim; t += passo) { while (i < g.envelopes.length && g.envelopes[i].em <= t) M.aplicar(p, g.envelopes[i++]); M.avancar(p, t); }
      while (i < g.envelopes.length) M.aplicar(p, g.envelopes[i++]);
      M.avancar(p, fim);
      return JSON.stringify(p);
    };
    const demo = S.partidaDeDemonstracao({ acoes: true });
    const dia = (() => { const g = S.diaComprimido(); return { ...g, regras: 4, config: { ...g.config, versao: 4 } }; })();
    const d = [1000 / 60, 1000, 0].map((x) => cadencia(demo, x)), e = [61_000, 1000, 0].map((x) => cadencia(dia, x));
    return d.every((x) => x === d[0]) && e.every((x) => x === e[0]) && Object.keys(JSON.parse(d[0])).includes('par');
  });

  caso('v4, quem volta a agir: quem descansava e volta a agir tem o lance de trabalho (modo acao), depois da ação, e não volta calado; na versão 3, como antes', () => {
    const roda = (versao) => {
      const j = jogo4({ versao, herois: [{ quem: 'h-dono' }] });
      j.e(10, 'h-dono', { tipo: 'ordem', canal: 'voz' });
      j.ate(5 * 60);
      const estado = j.ret().herois[0].estado;
      const ls = j.e(5 * 60 + 1, 'h-dono', { tipo: 'ordem', canal: 'texto' });
      const fimDoMinuto = j.ate(6 * 60 + 1);
      return { estado, ls, fimDoMinuto, depois: j.ret().herois[0].estado };
    };
    const v4 = roda(4), v3 = roda(3);
    const trab = [...v4.ls, ...v4.fimDoMinuto].find((l) => l.tipo === 'heroi_trabalha');
    return v4.estado === 'descansa' && trab && trab.modo === 'acao' && trab.heroi === 'h-dono' && trab.causa === acao1(v4.ls).causa && v4.depois === 'trabalha'
      && v3.estado === 'fora' && ![...v3.ls, ...v3.fimDoMinuto].some((l) => l.tipo === 'heroi_trabalha');
  });

  // ---------------- conserto da rodada 8 (o voto do júri da rodada 8): cada defeito com o seu teste ----------------
  caso('v4, quem volta a agir, com o minuto cheio (conserto da rodada 8): o lance de trabalho (modo acao) sai logo depois da ação, na hora dela, e nunca é cortado; a ação juntável que o traz também sai na hora', () => {
    const roda = (cheio, acao) => {
      const j = jogo4({ inicioEm: T0 - 10 * MIN, projetos: ['p-a'], herois: ['h-dono', 'h-b', 'h-c', 'h-d', 'h-e', 'h-f', 'h-g'].map((quem) => ({ quem })) });
      j.e(-500, 'h-dono', { tipo: 'sessao_inicio' }, 'p-a');
      j.ate(-100); // o dono descansa (3 min parado)
      if (cheio) for (const [i, q] of ['h-b', 'h-c', 'h-d', 'h-e', 'h-f', 'h-g'].entries()) j.e(1 + i, q, { tipo: 'sessao_inicio' }, 'p-a');
      // (o recado: a primeira vez do tipo sai sempre na hora; a segunda é juntável)
      if (acao.tipo === 'recado') j.e(-90, 'h-x', { tipo: 'recado', natureza: 'status' });
      const antes = j.ret().herois.find((h) => h.id === 'h-dono').estado;
      const ls = j.e(20, 'h-dono', acao);
      j.ate(130);
      return { antes, ls, trab: j.todos.filter((l) => l.tipo === 'heroi_trabalha' && l.heroi === 'h-dono' && l.em >= T0) };
    };
    const casos = [roda(false, { tipo: 'ordem', canal: 'voz' }), roda(true, { tipo: 'ordem', canal: 'voz' }), roda(true, { tipo: 'recado', natureza: 'status' })];
    return casos.every(({ antes, ls, trab }) => {
      const a = acao1(ls);
      return antes === 'descansa' && a && trab.length === 1 && trab[0].modo === 'acao' && trab[0].causa === a.causa && trab[0].em === T0 + 20_000 && ls.indexOf(trab[0]) > ls.indexOf(a);
    });
  });

  // toca uma gravação com o relógio numa cadência: ms, 'fim' (só nos envelopes) ou uma função (k) → ms, para a irregular
  const tocarCom = (g, passo, depois = 2 * MIN) => {
    const p = M.novaPartida({ ...g.config, versao: g.regras, simulacao: g.simulacao });
    const ls = [];
    let t = g.envelopes[0].em, k = 0;
    const prox = () => (typeof passo === 'function' ? passo(k++) : passo);
    for (const env of g.envelopes) {
      if (passo !== 'fim') for (let d = prox(); t + d < env.em; d = prox()) { t += d; ls.push(...M.avancar(p, t)); }
      ls.push(...M.aplicar(p, env));
    }
    const fim = g.envelopes.at(-1).em + depois;
    if (passo !== 'fim') for (let d = prox(); t + d < fim; d = prox()) { t += d; ls.push(...M.avancar(p, t)); }
    ls.push(...M.avancar(p, fim));
    return { p, ls };
  };
  const gravacaoDe = (envelopes, config) => ({ formato: 'iaorg-arena-gravacao', regras: 4, planta: 'arena-tres-rotas', fonte: 'teste', simulacao: true, config: { semente: 1, fuso: -180, simulacao: true, versao: 4, ...config }, envelopes });
  caso('v4, a cadência com a fonte que declara as ações (conserto da rodada 8): a mesma gravação dá os mesmos lances e o mesmo estado com o relógio a cada 1 s, 250 ms, 7 s, 61 s, irregular ou só nos envelopes; o fim do minuto não guarda vaga para o eco que ainda espera a ação par (o roteiro de 8 envelopes do júri, e gravações sorteadas com as ações)', () => {
    // o roteiro do júri: cinco entradas, um teste que passa (presença na fila do minuto) e um pedido aos 55 s, cujo eco espera a
    // ordem par até os 65 s; a presença sai no fim do minuto em qualquer cadência (antes, só com o relógio nos envelopes)
    const M0 = T0 + 10 * MIN;
    const eco = (acoes) => gravacaoDe([[-60, 'h-a', { tipo: 'sessao_inicio' }], [-50, 'h-f', { tipo: 'sessao_inicio' }], ...[1, 2, 3, 4, 5].map((i) => [i, `h-${i}`, { tipo: 'sessao_inicio' }]),
      [20, 'h-f', { tipo: 'teste', ok: true }], [55, 'h-a', { tipo: 'pedido', assinatura: { intencao: 'criar', escala: 'media', energia: 0.6 } }], [90, 'h-1', { tipo: 'ativo' }]]
      .map(([s, quem, ev], i) => ({ seq: i + 1, em: M0 + s * 1000, quem, projeto: 'p-app', ev })), { inicioEm: M0 - 2 * MIN, projetos: ['p-app'], ...(acoes ? { acoes: true } : {}) });
    const CAD = [1000, 250, 'fim', 7000, 61_000, ((R) => () => R.entre(1, 4000))(S.aleatorio(99))];
    const iguais = (g) => { const r = CAD.map((c) => tocarCom(g, c, MIN)); return r.every((x) => JSON.stringify(x.ls) === JSON.stringify(r[0].ls) && JSON.stringify(x.p) === JSON.stringify(r[0].p)) ? r[0] : null; };
    const com = iguais(eco(true)), sem = iguais(eco(false));
    let ok = !!com && !!sem && com.ls.some((l) => l.tipo === 'heroi_trabalha' && l.heroi === 'h-f' && l.em === M0 + 59_999) && com.ls.some((l) => l.tipo === 'habilidade' && l.em === M0 + 65_000);
    // gravações sorteadas (a versão 4 com a fonte que declara as ações): trabalho, presença e as ações, em minutos cheios
    const R = S.aleatorio(808);
    const N = nSeq >= 2000 ? 150 : 25;
    let difere = 0;
    for (let s = 0; s < N; s++) {
      const t0 = T0 + R.entre(0, 59) * 1000 + R.entre(0, 999);
      const herois = ['h-a', 'h-b', 'h-c', 'h-d', 'h-e', 'h-f', 'h-g'].slice(0, R.entre(2, 7));
      const envs = [];
      let t = t0;
      for (let i = 0, n = R.entre(20, 90); i < n; i++) {
        t += R.um([0, 1, 2, 5, 9, 15, 30, 55, 61, 120]) * 1000 + R.entre(0, 999);
        const quem = R.um(herois), projeto = R.um(['p-1', 'p-2', 'p-3']);
        const tipo = R.um(['commit', 'commit', 'push', 'pedido', 'pedido', 'ordem', 'teste', 'bateria', 'agente', 'convocacao', 'sessao_inicio', 'ativo', 'lendo', 'envio_git', 'captura', 'recado', 'objetivo', 'juri', 'equipe_volta', 'reacao']);
        const ev = { commit: { tipo, commit: { tipo: R.um(['feat', 'fix', 'docs']), tamanho: R.um(['p', 'm', 'g']), ref: `r${s}-${i}` } }, push: { tipo },
          pedido: { tipo, assinatura: { intencao: R.um(['criar', 'consertar']), escala: R.um(['pequena', 'epica']), energia: 0.5 } }, ordem: { tipo, intencao: 'criar', forca: 0.5 },
          teste: { tipo, ok: R.chance(0.5) }, bateria: { tipo: 'teste', bateria: 'b1', passou: R.entre(0, 9), falhou: R.entre(0, 2) }, agente: { tipo, paralelo: R.entre(1, 5) },
          convocacao: { tipo, equipe: R.um(['eq1', 'obra']), frente: projeto }, sessao_inicio: { tipo }, ativo: { tipo }, lendo: { tipo }, envio_git: { tipo, remotos: 2, commits: R.entre(0, 3), ok: R.chance(0.8) },
          captura: { tipo, fase: R.um(['fila', 'tira', 'pronta']) }, recado: { tipo, natureza: 'status' }, objetivo: { tipo, id: 'obj', marcos: 6, cumpridos: R.entre(1, 6) },
          juri: { tipo, fase: 'fecha', equipe: R.um(['eq1', 'obra']), notas: [R.um([8.5, 9.5, 9.8]), R.um([9, 9.5, 10]), 9.6], frente: projeto, ...(R.chance(0.5) ? { id: `j${s}-${i}` } : {}) },
          equipe_volta: { tipo, equipe: R.um(['eq1', 'obra']), resultado: 'entregou', frente: projeto }, reacao: { tipo, veredito: R.um(['aprova', 'reprova']), marco: R.chance(0.3) } }[tipo];
        envs.push({ seq: i + 1, em: t, quem: tipo === 'objetivo' ? undefined : quem, projeto, ev });
      }
      const g = gravacaoDe(envs, { semente: s, inicioEm: t0 - MIN, projetos: ['p-1', 'p-2', 'p-3'], objetivo: { id: 'obj', marcos: 6 }, acoes: true });
      const a = tocarCom(g, 1000, 3 * MIN);
      for (const c of ['fim', 7000, ((Q) => () => Q.entre(1, 4000))(S.aleatorio(s + 99))]) { const b = tocarCom(g, c, 3 * MIN); if (JSON.stringify(a.ls) !== JSON.stringify(b.ls) || JSON.stringify(a.p) !== JSON.stringify(b.p)) difere++; }
    }
    if (difere && !silencioso) console.log(`    gravações sorteadas com as ações: ${difere} de ${3 * N} diferem da cadência de 1 s`);
    return ok && difere === 0;
  });

  caso('v4, júri conferido, sem id e na memória (conserto da rodada 8): sem id, a volta da equipe com o baú abre um júri novo no lugar do que fechou, e a equipe que refez pode passar (a guarda sai); a que caiu não abre; o júri aberto segue com os votos; nenhum júri sai da memória (setenta júris novos não fazem o primeiro fecho entrar de novo); o júri novo além de 128 é recusado', () => {
    const R = M.MOTIVOS_ACAO;
    // a cena do 1.7 sem id: a equipe volta, o júri refaz (a guarda sobe), a equipe volta de novo e o júri passa (a guarda sai,
    // a torre de pedra cai); com id, o mesmo
    const cena = (comId) => {
      const j = jogo4({ projetos: ['p-a'], objetivo: { id: 'o1', marcos: 2 } });
      const F = { tipo: 'juri', fase: 'fecha', equipe: 'mapa', frente: 'p-a' };
      const volta = (s, x = {}) => j.e(s, null, { tipo: 'equipe_volta', equipe: 'mapa', frente: 'p-a', resultado: 'entregou', ...x });
      j.e(1, 'h-a', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', ref: 'a' } }, 'p-a');
      j.e(2, null, { tipo: 'objetivo', id: 'o1', cumpridos: 1 });
      volta(10);
      const refaz = acao1(j.e(20, null, { ...F, notas: [8, 8.5, 9], ...(comId ? { id: 'r1' } : {}) }));
      // sem volta nova, o mesmo júri sem id fecha uma vez só; a equipe que caiu não traz baú e não abre júri novo
      const repete = comId || j.nao(25, null, { ...F, notas: [8, 8.5, 9] }, R.juriFechado);
      volta(30, { resultado: 'caiu' });
      const caiu = comId || j.nao(35, null, { ...F, notas: [9.6, 9.7, 9.8] }, R.juriFechado);
      volta(300);
      const passa = j.e(310, null, { ...F, notas: [9.6, 9.7, 9.8], ...(comId ? { id: 'r2' } : {}) });
      j.ate(3600);
      return { refaz, repete, caiu, passa, acao: acao1(passa), guardas: j.p.guardas.length };
    };
    const s = cena(false), c = cena(true);
    let ok = s.refaz.guarda === 2 && s.repete && s.caiu && s.acao.resultado === 'aprovado' && s.acao.abre === true && !s.acao.semVolta && s.passa.some((l) => l.tipo === 'torre_cai') && s.guardas === 0
      && c.acao.abre === true && c.guardas === 0;
    // o júri ainda aberto (dois votos) segue com os votos quando a equipe volta: o terceiro voto e o fecho sem notas usam os três
    const a = jogo4({ projetos: ['p-a'] });
    const A = { equipe: 'som', frente: 'p-a' };
    a.e(1, null, { tipo: 'juri', fase: 'voto', juiz: 1, nota: 9.6, ...A }); a.e(2, null, { tipo: 'juri', fase: 'voto', juiz: 2, nota: 9.7, ...A });
    a.e(3, null, { tipo: 'equipe_volta', ...A, resultado: 'entregou' });
    a.e(4, null, { tipo: 'juri', fase: 'voto', juiz: 3, nota: 9.8, ...A });
    const fa = acao1(a.e(5, null, { tipo: 'juri', fase: 'fecha', ...A }));
    ok = ok && fa && fa.juizes === 3 && fa.resultado === 'aprovado' && !fa.semVolta;
    // nenhum júri sai da memória: setenta júris novos (votos espaçados, abaixo da rajada) e o mesmo fecho sem id segue recusado
    const k = jogo4({ projetos: ['p-a'] });
    k.e(1, null, { tipo: 'juri', fase: 'fecha', equipe: 'obra', frente: 'p-a', notas: [8, 8, 8] });
    let aceitos = 0;
    for (let i = 0; i < 70; i++) if (acao1(k.e(3 + i * 2, null, { tipo: 'juri', fase: 'voto', id: `x${i}`, juiz: 1, nota: 9 }))) aceitos++;
    ok = ok && aceitos === 70 && k.nao(150, null, { tipo: 'juri', fase: 'fecha', equipe: 'obra', frente: 'p-a', notas: [8, 8, 8] }, R.juriFechado);
    // o teto: 128 júris na partida; o novo além disso é recusado na porta, e os que estão seguem valendo
    for (let i = 70; i < 127; i++) k.e(300 + (i - 70) * 2, null, { tipo: 'juri', fase: 'voto', id: `x${i}`, juiz: 1, nota: 9 });
    ok = ok && Object.keys(k.p.acoes.juris).length === 128 && k.nao(500, null, { tipo: 'juri', fase: 'voto', id: 'novo', juiz: 1, nota: 9 }, R.juris)
      && !!acao1(k.e(501, null, { tipo: 'juri', fase: 'voto', id: 'x5', juiz: 2, nota: 9 })) && k.nao(502, null, { tipo: 'juri', fase: 'fecha', equipe: 'obra', frente: 'p-a', notas: [8, 8, 8] }, R.juriFechado);
    return ok && M.VERSAO4.find((r) => r.id === 'juri-conferido').regra.includes('128');
  });

  caso('v4, a memória dos códigos novos (conserto da rodada 8): projetos novos sem fim não fazem o estado crescer (64 projetos com rota; o seguinte fica na rota em que o herói está, e o evento do time na do meio), nem objetivos de outro id (64 na fila; o seguinte é recusado com o motivo); na versão 3, como antes', () => {
    const ataque = (versao, gerar, n) => {
      const p = M.novaPartida({ versao, inicioEm: T0, herois: [{ quem: 'h-a' }], projetos: ['p-a'], objetivo: { id: 'o1', marcos: 5 } });
      const tam = [];
      let ultimo = null;
      for (let k = 0; k < n; k++) { const [quem, projeto, ev] = gerar(k); ultimo = M.aplicar(p, { seq: k + 1, em: T0 + k * 1000, ...(quem ? { quem } : {}), ...(projeto ? { projeto } : {}), ev }); if (k + 1 === 1000 || k + 1 === n) tam.push(JSON.stringify(p).length); }
      return { p, tam, ultimo };
    };
    const leitura = (k) => ['h-a', `p${k}`, { tipo: 'lendo' }], objetivo = (k) => [null, null, { tipo: 'objetivo', id: `o${k + 2}`, marcos: 3 }];
    const l4 = ataque(4, leitura, 5000), o4 = ataque(4, objetivo, 5000), l3 = ataque(3, leitura, 1500), o3 = ataque(3, objetivo, 1500);
    let ok = Object.keys(l4.p.rotaDe).length === 64 && l4.tam[1] - l4.tam[0] < 2048 && o4.p.fila.length === 64 && o4.tam[1] - o4.tam[0] < 256 && o4.ultimo.absorvido === M.MOTIVO_FILA_CHEIA
      && M.retrato(o4.p).objetivo.fila === 64 && Object.keys(l3.p.rotaDe).length === 1501 && o3.p.fila.length === 1500;
    // o projeto além do teto: a onda sai na rota em que o herói está (a de cima, a do projeto dele), e o herói fica nela; o CI, na do meio
    const j = jogo4({ projetos: Array.from({ length: 64 }, (_, i) => `q${i}`) });
    j.e(1, 'h-b', { tipo: 'sessao_inicio' }, 'q1');
    const onda = j.e(2, 'h-b', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'p', ref: 'z1' } }, 'p-novo').find((l) => l.tipo === 'onda_sai');
    const ci = j.e(3, null, { tipo: 'ci', fase: 'fim', ok: false }, 'p-outro').find((l) => l.tipo === 'adversarias_surgem');
    ok = ok && onda && onda.rota === 'cima' && j.ret().herois.find((h) => h.id === 'h-b').rota === 'cima' && ci && ci.rota === 'meio' && !('p-novo' in j.p.rotaDe) && Object.keys(j.p.rotaDe).length === 64;
    return ok;
  });

  caso('v4, o minuto das ações, a causa antes (conserto da rodada 8): com o minuto cheio, a ação que casa com o lance do jogo do mesmo fato sai na hora, e o lance do jogo vai ao fundo depois dela (também a travessia do push, que sai depois); a que esperava o fim do minuto e casa depois sai antes do lance do jogo; o mês do time e a nossa gravação não têm fundo antes da ação que o conta', () => {
    const herois = ['h-a', 'h-b', 'h-c', 'h-d', 'h-e', 'h-f', 'h-g'].map((quem) => ({ quem }));
    // o minuto enche com seis entradas, e as primeiras bateria e envio do minuto já saíram (as seguintes são juntáveis)
    const cheio = () => {
      const j = jogo4({ projetos: ['p-a'], herois, acoes: true });
      for (const [i, q] of ['h-b', 'h-c', 'h-d', 'h-e', 'h-f', 'h-g'].entries()) j.e(1 + i, q, { tipo: 'sessao_inicio' }, 'p-a');
      j.e(8, 'h-a', { tipo: 'sessao_inicio' }, 'p-a');
      j.e(9, 'h-x', { tipo: 'teste', bateria: 'b', passou: 3, falhou: 0 }); j.e(10, 'h-x', { tipo: 'envio_git', remotos: 2 });
      return j;
    };
    const fundoDepois = (ls, acao) => { const ia = ls.findIndex((l) => l.tipo === 'acao' && l.acao === acao && l.quem === 'h-a' && !l.junto); const f = ls.filter((l) => l.fundo); return ia >= 0 && f.length > 0 && f.every((l) => ls.indexOf(l) > ia && l.em >= ls[ia].em); };
    // o trabalho primeiro: o teste que falha aos 30 s e a bateria aos 31 s; a bateria sai aos 31 s, e as tropas ao fundo depois dela
    const a = cheio(); a.e(30, 'h-a', { tipo: 'teste', ok: false }, 'p-a'); a.e(31, 'h-a', { tipo: 'teste', bateria: 'b', passou: 1, falhou: 2 }); a.ate(120);
    // a ação primeiro: a bateria aos 30 s espera o fim do minuto; o teste que falha aos 35 s casa com ela, e ela sai antes das tropas
    const b = cheio(); b.e(30, 'h-a', { tipo: 'teste', bateria: 'b', passou: 1, falhou: 2 }); b.e(35, 'h-a', { tipo: 'teste', ok: false }, 'p-a'); b.ate(120);
    // o push e o envio: a travessia sai depois (quando a onda passa o rio), ao fundo; o envio que casou sai na hora
    const c = cheio(); c.e(11, 'h-a', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', ref: 'c1' } }, 'p-a'); c.e(30, 'h-a', { tipo: 'push' }, 'p-a'); c.e(33, 'h-a', { tipo: 'envio_git', remotos: 2, commits: 1 }); c.ate(300);
    const hora = (j, acao) => j.todos.find((l) => l.tipo === 'acao' && l.acao === acao && l.quem === 'h-a')?.em;
    // (a bateria que esperava sai quando o teste casa com ela, aos 35 s, com a hora dela, 30 s: nenhum lance mais novo saiu no meio)
    let ok = fundoDepois(a.todos, 'teste') && hora(a, 'teste') === T0 + 31_000 && fundoDepois(b.todos, 'teste') && hora(b, 'teste') === T0 + 30_000
      && b.todos.findIndex((l) => l.tipo === 'acao' && l.acao === 'teste' && l.quem === 'h-a') === b.todos.findIndex((l) => l.fundo) - 1
      && fundoDepois(c.todos, 'envio_git') && hora(c, 'envio_git') === T0 + 33_000 && c.todos.some((l) => l.tipo === 'onda_cruza' && l.fundo)
      && [a, b, c].every((j) => !j.todos.some((l) => l.tipo === 'acao' && l.junto && l.quem === 'h-a'));
    // nos dados: nenhum lance ao fundo antes de toda ação que poderia contá-lo (o mesmo quem, o tipo par, a até 10 s do fato)
    if (nSeq < 2000) return ok;
    const PAR = { pedido: 'ordem', agente: 'convocacao', push: 'envio_git', teste: 'teste' };
    const antesDaAcao = (g, ls) => {
      const pos = new Map(); ls.forEach((l, i) => { for (const x of l.causas || [l.causa]) if (!pos.has(`${l.tipo}|${x}`)) pos.set(`${l.tipo}|${x}`, i); });
      const porSeq = new Map(g.envelopes.map((e) => [e.seq, e]));
      return ls.filter((l, i) => {
        const w = l.fundo && porSeq.get(l.causa);
        if (!w || !PAR[w.ev.tipo]) return false;
        const cand = g.envelopes.filter((x) => x.quem === w.quem && x.ev.tipo === PAR[w.ev.tipo] && M.eAcao(x.ev.tipo, x.ev) && Math.abs(x.em - w.em) <= 10_000).map((x) => pos.get(`acao|${x.seq}`)).filter((x) => x != null);
        return cand.length && cand.every((x) => x > i);
      }).length;
    };
    const mes = S.simularTime({ dias: 30, semente: 1, versao: 4, acoes: true });
    const nm = antesDaAcao(mes, tocar4(mes).ls);
    const nn = NOSSA ? antesDaAcao(NOSSA, tocar4(NOSSA).ls) : 0;
    if ((nm || nn) && !silencioso) console.log('    fundo antes da ação que o conta:', JSON.stringify({ mes: nm, nossa: nn }));
    return ok && !nm && !nn;
  });

  caso('v4, a pedra que espera o trabalho (conserto da rodada 8): o marco sem torre livre numa rota com trabalho deixa a pedra devida, e ela é fincada quando o trabalho chega (a onda que sai, a ação com frente), com a causa no marco e logo depois do trabalho, e não só no marco seguinte; o marco que ainda não fecha a parte de uma torre diz isso', () => {
    const j = jogo4({ projetos: ['p-a', 'p-b', 'p-c'], herois: [{ quem: 'h-a' }], objetivo: { id: 'o1', marcos: 3 } });
    const m1 = j.e(1, null, { tipo: 'objetivo', id: 'o1', cumpridos: 1 }); // nenhuma rota com trabalho ainda
    const onda = j.e(10, 'h-a', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', ref: 'x' } }, 'p-a');
    const p1 = onda.find((l) => l.tipo === 'marco');
    j.ate(3600);
    const m2 = j.e(3601, null, { tipo: 'objetivo', id: 'o1', cumpridos: 2 }); // conta 7: o meio e o Núcleo só têm 5
    const p2 = m2.find((l) => l.tipo === 'marco');
    const outra = j.e(3700, 'h-a', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', ref: 'y' } }, 'p-b'); // a rota de cima ganha trabalho
    const p3 = outra.find((l) => l.tipo === 'marco');
    let ok = !m1.some((l) => l.tipo === 'marco') && m1.absorvido === M.MOTIVO_MARCO_SEM_TRABALHO
      && p1 && p1.causa === 1 && p1.em === T0 + 10_000 && p1.primeira === true && JSON.stringify(p1.pedras) === '[1,2,3,4]' && onda.indexOf(p1) > onda.findIndex((l) => l.tipo === 'onda_sai')
      && p2 && JSON.stringify(p2.torres) === '["eles-nucleo-b"]' && p3 && p3.causa === 3 && JSON.stringify(p3.torres) === '["eles-cima-1","eles-cima-2"]' && JSON.stringify(p3.pedras) === '[6,7]'
      && j.p.pedraDevida === null;
    // a ação com frente também é trabalho: com o minuto cheio, ela sai na hora, e a pedra que esperava logo depois dela
    const k = jogo4({ projetos: ['p-a'], objetivo: { id: 'o1', marcos: 2 } });
    k.e(1, null, { tipo: 'objetivo', id: 'o1', cumpridos: 1 });
    for (let i = 0; i < 6; i++) k.e(2 + i, 'h-x', { tipo: 'recado', natureza: 'status' });
    k.e(8, 'h-x', { tipo: 'captura', fase: 'fila' }); // (a primeira captura sai sempre na hora; a seguinte é juntável)
    const cap = k.e(20, 'h-x', { tipo: 'captura', fase: 'tira', frente: 'p-a' });
    const cap2 = k.e(21, 'h-x', { tipo: 'captura', fase: 'tira', frente: 'p-a' }); // a segunda, sem pedra a fincar: espera o fim do minuto
    const pk = cap.find((l) => l.tipo === 'marco');
    ok = ok && acao1(cap) && pk && pk.causa === 1 && cap.indexOf(pk) > cap.indexOf(acao1(cap)) && pk.em === T0 + 20_000 && cap2.absorvido === M.MOTIVO_JUNTA;
    // o marco que não fecha a parte de uma torre (30 marcos: o primeiro vale 11/30 de torre) diz isso, com rota com trabalho
    const c = jogo4({ projetos: ['p-a'], objetivo: { id: 'o1', marcos: 30 } });
    c.e(1, 'h-a', { tipo: 'commit', commit: { tipo: 'feat', tamanho: 'm', ref: 'z' } }, 'p-a');
    const mc = c.e(5, null, { tipo: 'objetivo', id: 'o1', cumpridos: 1 });
    return ok && !mc.length && mc.absorvido === M.MOTIVO_MARCO_CONTADO && c.p.pedraDevida === null;
  });

  caso('v4, as frases das juntas (conserto da rodada 8): a junta do envio diz quantos falharam e soma só os commits dos que deram certo; a da captura de fases diferentes diz quantas em cada fase; a frase diz o que aconteceu, e nunca o contrário', () => {
    const j = jogo4({ projetos: ['p-a'] });
    for (let i = 0; i < 6; i++) j.e(1 + i, `h-${i}`, { tipo: 'sessao_inicio' }, 'p-a');
    // o júri da rodada 8: as capturas (fila, fila, tira, pronta) e os envios (um que deu certo, dois que falharam)
    for (const [s, ev] of [[10, { fase: 'fila', fila: 3 }], [11, { fase: 'fila', fila: 2 }], [12, { fase: 'tira', segundos: 20 }], [13, { fase: 'pronta' }]]) j.e(s, null, { tipo: 'captura', ...ev });
    for (const [s, ok, commits] of [[20, true, 1], [21, false, 2], [22, false, 0]]) j.e(s, null, { tipo: 'envio_git', remotos: 2, commits, ok });
    // e, no minuto seguinte (cheio com seis entradas), envios misturados: um falha
    for (let i = 6; i < 12; i++) j.e(55 + i, `h-${i}`, { tipo: 'sessao_inicio' }, 'p-a');
    for (const [s, ok, commits] of [[80, true, 2], [81, false, 1], [82, true, 3]]) j.e(s, null, { tipo: 'envio_git', remotos: 2, commits, ok });
    j.ate(200);
    const juntas = j.todos.filter((l) => l.tipo === 'acao' && l.junto && l.n > 1);
    const cap = juntas.find((l) => l.acao === 'captura'), env = juntas.filter((l) => l.acao === 'envio_git');
    const falhos = env.find((l) => l.ok === false), mistos = env.find((l) => l.falharam);
    const ok = cap && cap.n === 3 && JSON.stringify(cap.fases) === '{"fila":1,"tira":1,"pronta":1}' && T.frase(cap) === 'Captura: 1 espera a vez; o drone fotografa a tela 1 vez; 1 pronta'
      && falhos && falhos.n === 2 && !('commits' in falhos) && T.frase(falhos) === 'A direção tenta enviar ao git 2 vezes: os envios falham' && !/grava e envia/.test(T.frase(falhos))
      && mistos && mistos.n === 3 && mistos.falharam === 1 && mistos.commits === 5 && T.frase(mistos) === 'A direção tenta enviar ao git 3 vezes: 2 dão certo (5 commits), 1 falha';
    if (!ok && !silencioso) console.log('    juntas:', JSON.stringify(juntas.map((l) => [l.acao, l.n, l.fases, l.ok, l.falharam, l.commits, T.frase(l)])));
    return ok;
  });

  // ---------------- a verdade: propriedade em milhares de sequências ----------------
  caso(`verdade (propriedade, ${nSeq} sequências): todo lance tem um evento de trabalho por trás e nenhum evento coberto some sem motivo escrito`, () => {
    const R = S.aleatorio(2026);
    const TIPOS_EV = ['sessao_inicio', 'sessao_fim', 'ativo', 'ocioso', 'lendo', 'editando', 'pedido', 'agente', 'teste', 'teste', 'commit', 'commit', 'commit', 'push', 'pr', 'ci', 'tarefa_concluida',
      'tarefa_bloqueada', 'tarefa_destravada', 'reuniao', 'gesto', 'nivel', 'publicacao', 'incidente', 'auditoria', 'mana', 'objetivo', 'desfeito', 'chamado', 'aplauso', 'xyz',
      // as nossas ações (rodada 6): um de cada tipo, às vezes com texto livre ou campo estranho (a porta recusa)
      ...M.TIPOS_ACAO, 'juri', 'juri', 'convocacao', 'equipe_volta'];
    const FECHA = new Set(['teste', 'commit', 'ci', 'tarefa_concluida', 'tarefa_destravada']);
    // (conserto da rodada 8: o trabalho de quem volta a agir, modo `acao`, não espera o fim do minuto nem é cortado: sai com a ação)
    const PRESENCA_V4 = (l) => l.tipo === 'heroi_descansa' || l.tipo === 'classe' || (l.tipo === 'heroi_trabalha' && l.modo !== 'guardiao' && l.modo !== 'acao') || (l.tipo === 'sequencia' && l.fase === 'fecha');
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
      ...Object.values(M.MOTIVOS_ACAO),
      // rodada 7: na versão 4, o eco que espera a ação par e o marco contado que não finca pedra nova
      M.MOTIVO_PAR, M.MOTIVO_MARCO_CONTADO,
      // conserto da rodada 7: a ação que sai junta no fim do minuto, a pedra que espera trabalho, o roteiro da empresa, o push
      // deduzido de quem não está na partida e o nível que fica por dentro na versão pública
      M.MOTIVO_JUNTA, M.MOTIVO_MARCO_SEM_TRABALHO, M.MOTIVO_ROTEIRO_GUARDIAO, M.MOTIVO_ROTEIRO_TROPA, M.MOTIVO_PUSH_DEDUZIDO, M.MOTIVO_NIVEL_PUBLICO,
      // conserto da rodada 8: a fila de objetivos com teto
      M.MOTIVO_FILA_CHEIA];
    const PORTA_SEM_SEQ = [...Object.values(M.MOTIVOS_ACAO).filter((m) => m !== M.MOTIVOS_ACAO.portao), 'em inválido', 'em salta demais à frente do relógio', 'seq inválido', 'seq salta demais', 'quem inválido', 'projeto inválido'];
    let ok = true, nLances = 0, nAbs = 0;
    const erro = (m) => { if (ok && !silencioso) console.log('   ', m); ok = false; };
    for (let s = 0; s < nSeq && ok; s++) {
      // um terço das sequências em cada versão: a 2 (as gravações antigas), a 3 (a padrão) e a 4 (o minuto do time); na 4,
      // às vezes com o roteiro da empresa, a fonte que declara as ações e o dono na configuração (conserto da rodada 7)
      const versao = R.um([2, 3, 4]);
      const extra = versao === 4 ? { roteiro: R.chance(0.3), acoes: R.chance(0.5), ...(R.chance(0.3) ? { dono: ['h0'] } : {}) } : {};
      const p = M.novaPartida({ inicioEm: T0, fuso: -180, objetivo: { id: 'o', marcos: R.entre(0, 5), tarefas: R.entre(0, 8) }, publica: R.chance(0.5), versao, ...extra });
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
          // rodada 7 (a versão 4): a reação que aprova um marco, o voto de cada juiz, o júri com id, a carta com id e fase, ids que se repetem
          if (tipo === 'reacao' && R.chance(0.5)) Object.assign(ev, { veredito: R.um(['aprova', 'reprova']), marco: R.chance(0.6) });
          if (tipo === 'juri' && R.chance(0.4)) Object.assign(ev, { fase: 'voto', juiz: R.entre(1, 4), nota: R.entre(85, 100) / 10, notas: undefined, resultado: undefined, mediana: undefined });
          if (tipo === 'juri' && R.chance(0.2)) ev.id = `j${R.entre(0, 2)}`;
          if (tipo === 'interacao_negocio' && R.chance(0.6)) Object.assign(ev, { id: `k${R.entre(0, 2)}`, fase: R.um(['chega', 'triada', 'na_equipe', 'resposta', 'com_dono', 'aprovada', 'enviada', 'arquivada']) });
          if (R.chance(0.15) && ev.id == null) ev.id = `x${R.entre(0, 3)}`;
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
          if (!(p.versao >= 4 ? M.lanceConhecido(l.tipo) : M.LANCES.includes(l.tipo))) erro(`lance fora do vocabulário: ${l.tipo}`);
          if (l.causa === 'relogio') { if (l.tipo !== 'dia' && l.tipo !== 'noite') erro(`só dia e noite nascem do relógio: ${l.tipo}`); continue; }
          const e = porSeq.get(l.causa);
          if (!e) { erro(`lance sem evento: ${JSON.stringify(l)}`); continue; }
          // versão 4 (1.18): a guarda nasce do júri que refaz e se desfaz com o júri que passa; nenhuma outra tropa nasce do júri
          const guardaDoJuri = p.versao >= 4 && e.ev.tipo === 'juri' && l.guarda === true && ['adversarias_surgem', 'adversarias_abatidas'].includes(l.tipo);
          if (l.tipo === 'adversarias_abatidas' && !FECHA.has(e.ev.tipo) && !guardaDoJuri) erro(`tropa abatida sem fechamento: ${e.ev.tipo}`);
          if (l.tipo === 'adversarias_surgem' && !['teste', 'ci', 'tarefa_bloqueada'].includes(e.ev.tipo) && !guardaDoJuri) erro(`tropa adversária sem falha: ${e.ev.tipo}`);
          if (guardaDoJuri && l.tipo === 'adversarias_surgem' && porSeq.get(l.causa) !== e) erro('guarda sem o júri que refez');
          // versão 4, roteiro da empresa: nada do que a seção 2 do roteiro tira do palco; a tropa só da Volta à Forja
          if (p.roteiro && (['guardiao_surge', 'guardiao_vencido', 'suprema', 'item', 'classe', 'reuniao', 'pressao'].includes(l.tipo) || (l.tipo === 'heroi_trabalha' && l.modo === 'guardiao')
            || (['adversarias_surgem', 'adversarias_abatidas'].includes(l.tipo) && !guardaDoJuri))) erro(`roteiro da empresa: ${l.tipo} no palco`);
          // a ação: lance `acao` só de envelope de ação, com o mesmo tipo; nenhum texto com espaço; a torre só da aprovação
          // (o júri aprovado; na versão 4, também o Sol do dono sobre um marco); na versão 4, quem age entra em campo
          const deAcao = M.eAcao(e.ev.tipo, e.ev);
          const aprova = l.tipo === 'torre_cai' && deAcao && (e.ev.tipo === 'juri' || (p.versao >= 4 && e.ev.tipo === 'reacao' && e.ev.veredito === 'aprova' && e.ev.marco === true));
          const presencaDaAcao = p.versao >= 4 && ['heroi_entra', 'heroi_descansa', 'heroi_sai', 'heroi_trabalha'].includes(l.tipo);
          if (l.tipo === 'acao' && (!deAcao || l.acao !== e.ev.tipo || l.causa !== e.seq)) erro(`acao sem envelope de ação: ${JSON.stringify(l)}`);
          // versão 4 (conserto): a ação que saiu junta no fim do minuto: cada causa é uma ação do mesmo tipo, e `n` conta todas
          if (l.tipo === 'acao' && l.junto && l.n > 1 && (!Array.isArray(l.causas) || l.causas.length !== l.n || l.causas.some((c) => { const x = porSeq.get(c); return !x || !M.eAcao(x.ev.tipo, x.ev) || x.ev.tipo !== l.acao; }))) erro(`ações juntas sem as suas causas: ${JSON.stringify(l)}`);
          if (l.tipo === 'acao' && Object.values(l).some((v) => typeof v === 'string' && /\s/.test(v))) erro(`texto livre no lance: ${JSON.stringify(l)}`);
          if (deAcao && l.tipo !== 'acao' && !aprova && !presencaDaAcao && !guardaDoJuri) erro(`ação virou mecânica do jogo: ${l.tipo} de ${e.ev.tipo}`);
          // conserto da rodada 8: na versão pública, nenhum lance de herói leva a causa de uma ação (a ação não volta a ter dono)
          if (p.publica && p.versao >= 4 && l.heroi != null && [l.causa, ...(l.causas || [])].some((c) => { const x = porSeq.get(c); return x && M.eAcao(x.ev.tipo, x.ev); })) erro(`versão 4, pública: lance de herói com a causa de uma ação: ${JSON.stringify(l)}`);
          const doJuri = aprova;
          if (doJuri && l.rota === 'nucleo') erro('a aprovação derrubou torre do Núcleo');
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
          // versão 4: a torre cai só com aprovação ou com a vitória informada (o marco finca a pedra e não derruba)
          if (p.versao >= 4) {
            if (l.tipo === 'torre_cai' && !doJuri && !(e.ev.tipo === 'objetivo' && e.ev.fim === 'vitoria')) erro(`versão 4: torre caiu sem aprovação nem vitória: ${e.ev.tipo}`);
            if (l.tipo === 'marco' && e.ev.tipo !== 'objetivo') erro('versão 4: pedra de marco sem objetivo');
          }
          if (p.versao >= 3) {
            if (p.versao === 3 && l.tipo === 'torre_cai' && !doJuri && l.rota !== 'nucleo' && !p.trabalhoRota[M.ROTAS.indexOf(l.rota)]) erro('versão 3: torre caiu em rota sem onda no cerco');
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
      for (const l of tail) if (p.publica && p.versao >= 4 && l.heroi != null && [l.causa, ...(l.causas || [])].some((c) => { const x = porSeq.get(c); return x && M.eAcao(x.ev.tipo, x.ev); })) erro(`versão 4, pública: lance de herói com a causa de uma ação (tempo): ${JSON.stringify(l)}`);
      for (const l of tail) if (p.versao === 3 && l.tipo === 'torre_cai' && porSeq.get(l.causa)?.ev.tipo !== 'juri' && l.rota !== 'nucleo' && !p.trabalhoRota[M.ROTAS.indexOf(l.rota)]) erro('versão 3: torre caiu em rota sem onda no cerco (tempo)');
      for (const l of tail) if (l.tipo === 'torre_cai' && ['juri', 'reacao'].includes(porSeq.get(l.causa)?.ev.tipo) && l.rota === 'nucleo') erro('a aprovação derrubou torre do Núcleo (tempo)');
      for (const l of tail) { const ev = porSeq.get(l.causa)?.ev; if (p.versao >= 4 && l.tipo === 'torre_cai' && !(ev && (['juri', 'reacao'].includes(ev.tipo) || (ev.tipo === 'objetivo' && ev.fim === 'vitoria')))) erro('versão 4: torre caiu sem aprovação nem vitória (tempo)'); }
      // versão 4 (conserto da rodada 7): nenhum lance sai atrás de um mais novo (o efeito de quem assiste fica fora da ordem dos fatos)
      if (p.versao === 4) {
        let ult = -Infinity;
        for (const l of [...todosDaSeq, ...tail]) { if (l.tipo === 'aplauso' || l.tipo === 'marca') continue; if (l.em < ult) { erro(`versão 4: lance atrás de um mais novo: ${JSON.stringify(l)}`); break; } ult = l.em; }
      }
      // versão 4: nenhum minuto passa de 6 lances quando os lances de jogo cabem (a presença só entra no espaço que sobra)
      if (p.versao === 4) {
        const tot = {}, jogo = {};
        for (const l of [...todosDaSeq, ...tail]) { const m = Math.floor(l.em / MIN); tot[m] = (tot[m] || 0) + 1; if (!PRESENCA_V4(l)) jogo[m] = (jogo[m] || 0) + 1; }
        for (const m of Object.keys(tot)) if (tot[m] > Math.max(6, jogo[m] || 0)) erro(`versão 4: a presença passou do espaço do minuto (${tot[m]} lances, ${jogo[m] || 0} de jogo)`);
      }
      const r = M.retrato(p);
      if (r.nucleos.nos.caido || r.torres.some((x) => x.lado !== 'eles')) erro('o nosso lado caiu');
      if (r.fim && !['vitoria', 'tregua'].includes(r.fim)) erro('resultado inválido');
      // versão 4: toda torre caída tinha a pedra de um marco
      if (p.versao >= 4 && r.torres.some((x) => x.caida && !x.pedra)) erro('versão 4: torre caída sem pedra');
    }
    if (!silencioso) console.log(`    (${nLances} lances conferidos, ${nAbs} eventos absorvidos com motivo escrito)`);
    return ok;
  });

  // ---------------- a tabela pública sai do código ----------------
  caso('tabela pública: docs/arena/PARTIDA.md começa exatamente pelo que REGRAS gera, e toda regra tem teste com nome', () => {
    const doc = fs.readFileSync(path.join(RAIZ, 'docs/arena/PARTIDA.md'), 'utf8');
    const gerado = M.documento();
    const semTeste = [...M.REGRAS, ...M.VERSAO3, ...M.VERSAO4, ...M.ACOES_REGRAS].filter((r) => !nomes.some((n) => n.startsWith(r.teste)));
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
const { falhas } = await bateria(real, { nSeq: RAPIDO ? 2000 : 10_000, so: SO.length ? SO : null });

// os testes antigos do RPG continuam passando (o nível de carreira vem dali)
const rpg = spawnSync(process.execPath, [path.join(RAIZ, 'scripts/test-rpg.mjs')], { encoding: 'utf8' });
const rpgOk = rpg.status === 0;
console.log(`${rpgOk ? 'OK  ' : 'FALHOU'} nível de carreira: scripts/test-rpg.mjs passa inteiro (${(rpg.stdout.match(/^OK /gm) || []).length} verificações)`);

// ---------------- defeitos plantados: a bateria tem que pegar cada um ----------------
let mutFalhas = 0;
if (!RAPIDO || SO_MUT.length) {
  const MUTANTES = [
    ['push ignorado: a onda cruza o rio sem push', 'if (!o.cruzou) return P.ESPERA_RIO;', 'if (false) return P.ESPERA_RIO;'],
    ['torre de dentro antes da de fora', 'const tier = Math.min(...de.map((t) => t.tier));', 'const tier = Math.max(...de.map((t) => t.tier));'],
    ['teste que passa abate a falha de outro herói', "f.rota === r && f.motivo === 'teste' && f.heroi === h.id, 'heroi', h, seq, em, out)) return null;", "f.rota === r && f.motivo === 'teste', 'heroi', h, seq, em, out)) return null;"],
    ['pedido épico vira habilidade comum', "escala === 'epica' && !p.roteiro ? 'suprema'", "escala === 'epiquissima' && !p.roteiro ? 'suprema'"],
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
    ['v4: quem foi à cova volta a "trabalhar na rota" no mesmo minuto', "    else if (l.tipo === 'heroi_trabalha' && l.modo !== 'acao' && M.cova && M.cova.includes(l.heroi)) continue;\n", ''],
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
    // rodada 7: os treze defeitos que escaparam do júri da rodada 6, cada um agora com o teste que o pega
    ['júri 6: a volta sem frente não tira a equipe', '(frente == null || x.frente === frente)', '(x.frente === frente)'],
    ['júri 6: o passo do plano pula dois', 'aceso: c.passo ?? ((A.plano && A.plano.aceso) || 0) + 1', 'aceso: c.passo ?? ((A.plano && A.plano.aceso) || 0) + 2'],
    ['júri 6: a ação ignora o projeto do envelope para a rota', "env.projeto != null && env.projeto !== '' ? curto(env.projeto) : null", 'null'],
    ['júri 6: o júri derruba durante a contagem da vitória', 'if (p.vitoriaPendente || !torreDoJuri(p, rota))', 'if (!torreDoJuri(p, rota))'],
    ['júri 6: a lista de notas não é aparada', 'out.push(r4(Math.max(spec.min, Math.min(spec.maxv, x))));', 'out.push(r4(x));', 'acoes.js'],
    ['júri 6: reprova diz que aprova', "reprova: 'reprova a entrega: a obra volta para a forja'", "reprova: 'aprova a entrega'", 'texto.js'],
    ['júri 6: a quarta frente vai sempre para o meio', 'const rota = R.n < 3 ? ORDEM_EMPATE[R.n] : ORDEM_EMPATE.reduce((m, r) => (R.porRota[r] < R.porRota[m] ? r : m), ORDEM_EMPATE[0]);', 'const rota = R.n < 3 ? ORDEM_EMPATE[R.n] : ORDEM_EMPATE[0];'],
    ['júri 6: Math.random escondido em acoes.js (o teste de relógio escondido lê o arquivo)', 'export const NOTA_MINIMA = 9.5, VOTO_MINIMO = 9;', 'export const NOTA_MINIMA = 9.5 + (Math.random() < 0 ? 1 : 0), VOTO_MINIMO = 9;', 'acoes.js'],
    ['júri 6: relógio escondido em texto.js (o teste de relógio escondido lê as frases)', "const TAM = { p: 'pequena', m: 'média', g: 'grande' };", "const TAM = { p: 'pequena', m: 'média', g: 'grande', z: Date.now() < 0 ? 'nunca' : 'grande' };", 'texto.js'],
    ['júri 6: Math.random escondido em git.js (o teste de relógio escondido lê a importação)', 'const LEVA = 2 * 3600_000;', 'const LEVA = 2 * 3600_000 + (Math.random() < 0 ? 1 : 0);', 'git.js'],
    ['júri 6: texto: o júri que refaz diz aprovado', ": 'a equipe refaz';", ": 'aprovado';", 'texto.js'],
    ['júri 6: texto: a ordem por voz diz por texto', "l.canal === 'voz' ? ' por voz'", "l.canal === 'voz' ? ' por texto'", 'texto.js'],
    ['júri 6: texto: a equipe que caiu diz que entregou', "caiu: ': caiu'", "caiu: ': entregou'", 'texto.js'],
    ['júri 6: o plano que fecha não some do retrato', 'else A.plano = null;', 'else A.plano = A.plano;'],
    ['júri 6: a ação depois do fim da partida vira lance', "if (p.fim) { saida.absorvido = 'partida encerrada'; return saida; }\n    const P = VERSOES[p.versao];\n    if (acao)", "const P = VERSOES[p.versao];\n    if (p.fim && !acao) { saida.absorvido = 'partida encerrada'; return saida; }\n    if (acao)"],
    // rodada 7: a versão 4, cada defesa com o seu defeito
    ['v4: a ação repetida entra de novo', "if (P.ACAO_UMA_VEZ && c.id != null && tipo !== 'interacao_negocio' && A && (A.ids || []).includes(chaveDaAcao(A, tipo, c))) return r(MOTIVOS_ACAO.repetida);", ''],
    ['v4: a chave do id ignora a fase', 'return `${tipo}|${fase}|${c.id}`;', 'return `${tipo}||${c.id}`;'],
    ['v4: o fecho do júri aceita notas que os votos desmentem', "if (proprias && votos.length && !mesmasNotas(proprias, votos)) return { motivo: MOTIVOS_ACAO.juri, campo: 'notas' };", ''],
    ['v4: o júri aprova com menos de 3 juízes', "if (notas.length < P.JURI_MINIMO && c.resultado === 'aprovado') return { motivo: MOTIVOS_ACAO.juriMinimo };", ''],
    ['v4: o juiz vota duas vezes', "return j && tem(j.votos, String(c.juiz)) ? { motivo: MOTIVOS_ACAO.juiz, campo: 'juiz' } : null;", 'return null;'],
    ['conserto 7: o júri sem id fecha de novo (a exceção da sessão volta)', '  if (j && j.fechado) return { motivo: MOTIVOS_ACAO.juriFechado };', '  if (j && j.fechado && c.id != null) return { motivo: MOTIVOS_ACAO.juriFechado };'],
    ['v4: o fecho aceita a mediana que as notas desmentem', "if (c.mediana != null && Math.abs(c.mediana - mediana(notas)) > 1e-9) return { motivo: MOTIVOS_ACAO.juri, campo: 'mediana' };", ''],
    ['v4: o marco derruba a torre em vez de fincar a pedra', 'else fincar(p, seq, em, out, torresQueCaem(p)); }', 'else derrubar(p, seq, em, out, h); }'],
    ['v4: a aprovação derruba torre sem pedra', 'const de = p.torres.filter((t) => t.pedra && !t.caida && t.rota >= 0 && !naFila.includes(t.id));', 'const de = p.torres.filter((t) => !t.caida && t.rota >= 0 && !naFila.includes(t.id));'],
    ['v4: a pedra vai à rota vazia (conserto 7: à que só tem projeto declarado)', 'return new Set([0, 1, 2].filter((r) => p.comTrabalho[r]));', 'return new Set([0, 1, 2]);'],
    ['v4: a vitória derruba as torres sem intervalo', '  INTERVALO_QUEDA: 20 * SEG,', '  INTERVALO_QUEDA: 0,', 'regras.js'],
    ['v4: o Sol do dono sem marco derruba', "if (P.MARCO_FINCA && c.veredito === 'aprova' && c.marco === true) aprovar(", "if (P.MARCO_FINCA && c.veredito === 'aprova') aprovar("],
    ['v4: o marco contado diz "sem mudança"', 'if (P.MARCO_FINCA && mudou) return P.PEDRA_SO_COM_TRABALHO && p.pedraDevida ? MOTIVO_MARCO_SEM_TRABALHO : MOTIVO_MARCO_CONTADO;', ''],
    ['v4: a porta geral aceita quem fora da forma', "if (VERSOES[p.versao].PORTA_CODIGO && quem && !codigoDeAcao(quem)) { saida.absorvido = 'quem inválido'; return saida; }", ''],
    ['v4: a porta geral aceita projeto fora da forma', "if (VERSOES[p.versao].PORTA_CODIGO && projeto && !codigoDeAcao(projeto)) { saida.absorvido = 'projeto inválido'; return saida; }", ''],
    ['v4: a recusa da porta mexe na mesa do minuto', '  if (info.seq == null) return saida;\n', ''],
    ['v4: a pública leva o código livre no lance', 'if (p.publica && P.PUBLICA_SEM_CODIGO) for (const k of CODIGO_LIVRE) delete l[k];', ''],
    ['v4: o retrato público das ações leva as frentes', 'if (p.publica && VERSOES[p.versao].PUBLICA_SEM_CODIGO) {', 'if (false) {'],
    ['v4: a ação não põe o herói em campo', 'if (P.PRESENCA_POR_ACAO && env.quem && p.herois[env.quem] && !semPessoa(p)) presencaPorAcao(p, p.herois[env.quem], seq, em, out);', ''],
    ['v4: o par aceita outro quem', 'if (a.quem === quem && a.tipo === par && em - a.em <= P.PAR_JANELA) i = k;', 'if (a.tipo === par && em - a.em <= P.PAR_JANELA) i = k;'],
    ['v4: o eco do mesmo fato sai na frente', 'soltar(p, R, x, out, em, true);', 'soltar(p, R, x, out, em, false);'],
    ['v4: a frente não fixa a rota do projeto', 'if (VERSOES[p.versao].FRENTE_FIXA) return', 'if (false) return'],
    ['v4: o passo do plano sem plano aberto entra', 'if (!pl && (!planoVistoDoMeio(c) || (A && A.planoVisto))) return r(MOTIVOS_ACAO.ordem);', ''],
    ['v4: o plano visto do meio não abre (a gravação que começa no meio do plano perde os passos)', "const planoVistoDoMeio = (c) => c.fase === 'passo'", "const planoVistoDoMeio = (c) => false && c.fase === 'passo'"],
    ['v4: o plano visto do meio aceita o passo acima do total', ' && c.passo >= 1 && c.passo <= c.passos;', ' && c.passo >= 1;'],
    ['v4: o plano visto do meio não guarda o total', "passos: P.ACAO_EM_ORDEM ? c.passos ?? null : null, desde: em }", 'passos: null, desde: em }'],
    ['v4: a carta enviada sem aprovação entra', "resposta: ['com_dono', 'superado'],", "resposta: ['com_dono', 'superado', 'enviada'],", 'acoes.js'],
    ['v4: a carta pula fase', 'if (antes == null ? FASES_DEPOIS_DO_DONO.includes(c.fase) : !ORDEM_CARTA[antes].includes(c.fase))', 'if (antes == null ? FASES_DEPOIS_DO_DONO.includes(c.fase) : false)'],
    ['v4: qualquer um faz a ação do dono', "if (P.ACAO_EM_ORDEM && p.dono && eDoDono(tipo, c) && !p.dono.includes(quem)) return r(MOTIVOS_ACAO.dono);", ''],
    ['v4: o código desconhecido vira o dono na frase', 'const Quem = v4 ? nome ||', 'const Quem = v4 ? nome || Q ||', 'texto.js'],
    ['v4: a convocação volta a ser da convocadora', "convocacao: 'direcao',", "convocacao: 'convocadora',", 'acoes.js'],
    ['v4: o sino da convocadora some do chamado', "${v4 ? '; a convocadora toca o sino' : ''}", '', 'texto.js'],
    // rodada 7: a carta do repasse, a carta pública e a saída depois da ação
    ['v4: a carta pública mostra a fase de dentro', "return FASES_PUBLICAS_CARTA.includes(c.fase) ? null : r(MOTIVOS_ACAO.publica, 'fase');", 'return null;'],
    ['v4: a carta pública leva os campos de dentro', 'for (const k of Object.keys(c)) if (!CARTA_PUBLICA.includes(k)) delete l[k];', ''],
    ['v4: o órgão público aparece na versão pública', "if (l.lado === 'orgao') l.lado = 'outro';", ''],
    ['v4: a primeira fase vista pode ser do dono', 'if (antes == null ? FASES_DEPOIS_DO_DONO.includes(c.fase) :', 'if (antes == null ? false :'],
    ['v4: o envio que o repasse viu vira decisão do dono', "export const FASES_DO_DONO = Object.freeze(['aprovada', 'recusada']);", "export const FASES_DO_DONO = Object.freeze(['aprovada', 'recusada', 'enviada']);", 'acoes.js'],
    ['v4: uma marca da carta some da lista', 'marcas: lo(64, MARCAS_CARTA)', 'marcas: lo(64, MARCAS_CARTA.slice(1))', 'acoes.js'],
    ['v4: a marca repetida é recusada (o repasse a deixa passar)', '      return { v: [...v] };', "      return new Set(v).size === v.length ? { v: [...v] } : { erro: 'valor' };", 'acoes.js'],
    ['v4: a ordem da carta perde um caminho do repasse', "  recusada: ['na_equipe', 'com_dono', 'arquivada'],", "  recusada: ['na_equipe', 'arquivada'],", 'acoes.js'],
    ['v4: o envio repetido diz "sem aprovação"', "!['aprovada', 'envio_incerto', 'enviada', 'divergente', 'arquivada'].includes(antes)", "!['aprovada', 'envio_incerto'].includes(antes)"],
    ['v4: a saída depois da ação leva a causa da ação para a mecânica', 'sair(p, h, h.causaUltimo, t, out, h.porAcao ? h.causaJogo : h.causaUltimo);', 'sair(p, h, h.causaUltimo, t, out);'],
    ['v4, fonte: a carta sai antes da aprovação do dono', "['aprovada', dono, 14 * H], ['enviada', dono, 14 * H + 2 * MIN]", "['aprovada', dono, 14 * H + 3 * MIN], ['enviada', dono, 14 * H + 2 * MIN]", 'fonte-simulada.js'],
    ['v4, fonte: a ordem sai longe do pedido', "add(em + 2 * SEG, quem, { tipo: 'ordem'", "add(em + 20 * SEG, quem, { tipo: 'ordem'", 'fonte-simulada.js'],
    ['v4, fonte: as ações tiram um evento do trabalho', '  const saida = [...brutos];', '  const saida = brutos.slice(1);', 'fonte-simulada.js'],
    ['v4, fonte: a carta da demonstração pula a resposta', "['resposta', null, 230, { equipe: EQUIPE_DO_LADO.cliente }],", '', 'fonte-simulada.js'],
    ['v4: o trabalho depois da ação não volta a ser a causa', '  if (h.porAcao) { delete h.porAcao; delete h.causaJogo; }', '  if (false) { delete h.porAcao; delete h.causaJogo; }'],
    ['v4: o Guardião volta a dizer "sem herói na arena"', 'if (!l.herois && l.naArena) return', 'if (false) return', 'texto.js'],
    ['v4, git: o push volta a sair no fim da leva', 'brutos.push([v4 ? fimDoBloco(u.em) : u.em + 1000,', 'brutos.push([u.em + 1000,', 'git.js'],
    ['v4, git: o projeto não vira código', 'const naForma = (k) => (v4 ?', 'const naForma = (k) => (false ?', 'git.js'],
    // conserto da rodada 7 (o voto do júri da rodada 7): cada correção com o seu defeito
    ['conserto 7: o júri que refaz não põe a guarda (a outra metade do 1.18 some)', "  if (l.resultado === 'refaz') { if (P.GUARDA && !l.abaixoDoMinimo) guardar(p, P, seq, em, out, l, rota); return; }", "  if (l.resultado === 'refaz') return;"],
    ['conserto 7: a guarda não segura a onda (o trabalho cruza o rio com a reprovação aberta)', 'const limG = guarda ? limiteDaGuarda(p, o) : Infinity;', 'const limG = Infinity;'],
    ['conserto 7: a força da guarda não sai da distância até 9,5', 'const forca = med == null ? P.FORCA_GUARDA : limita(Math.ceil((NOTA_MINIMA - med) * 2 - 1e-9), 1, P.FORCA_MAX);', 'const forca = P.FORCA_GUARDA;'],
    ['conserto 7: refazer com a guarda de pé põe outra guarda (não é registro)', '  if (G.some((g) => g.rota === rota)) { l.registro = true; return; }\n', ''],
    ['conserto 7: o júri que passa não desfaz a guarda', '  if (P.GUARDA) abrirTravessia(p, seq, em, out, l, rota);\n', ''],
    ['conserto 7: o Sol do dono abre a travessia (só o júri abre)', "if (P.MARCO_FINCA && c.veredito === 'aprova' && c.marco === true) aprovar(p, seq, em, out, l, rota);", "if (P.MARCO_FINCA && c.veredito === 'aprova' && c.marco === true) { abrirTravessia(p, seq, em, out, l, rota); aprovar(p, seq, em, out, l, rota); }"],
    ['conserto 7: a aprovação não pede a volta da equipe julgada', '  if (!voltou) { l.semVolta = true; return; }\n', ''],
    ['conserto 7: a volta da equipe não é consumida pelo fecho', 'if (i >= 0) { A.voltas.splice(i, 1); voltou = true; }', 'if (i >= 0) { voltou = true; }'],
    ['conserto 7: a equipe que caiu conta como volta', "if (P.VOLTA_DO_JURI && c.resultado !== 'caiu') {", 'if (P.VOLTA_DO_JURI) {'],
    ['conserto 7, roteiro: o Guardião volta ao palco', 'return p.roteiro ? MOTIVO_ROTEIRO_GUARDIAO : guardiao(p, tipo, ev, seq, em, out);', 'return guardiao(p, tipo, ev, seq, em, out);'],
    ['conserto 7, roteiro: a suprema volta ao palco', "escala === 'epica' && !p.roteiro ? 'suprema'", "escala === 'epica' ? 'suprema'"],
    ['conserto 7, roteiro: o item volta ao palco', '  if (p.roteiro) return; // versão 4, roteiro da empresa: o item por rotina fica fora do palco\n', ''],
    ['conserto 7, roteiro: a tarefa travada volta a dar tropa', "      if (p.roteiro) return trabalhar(p, h, 'tarefa', r, seq, em, out, true);\n", ''],
    ['conserto 7, roteiro: o teste que falha volta a dar tropa', "      if (ev.ok === false && p.roteiro) return trabalhar(p, h, 'teste', r, seq, em, out, true);\n", ''],
    ['conserto 7, roteiro: o CI vermelho volta a dar tropa', '    if (ev.ok === false && p.roteiro) return MOTIVO_ROTEIRO_TROPA;\n', ''],
    ['conserto 7, roteiro: a troca de classe volta ao palco', "if (!p.roteiro) out.push({ tipo: 'classe'", "if (true) out.push({ tipo: 'classe'"],
    ['conserto 7, roteiro: a reunião volta à praça', "      if (p.roteiro) return trabalhar(p, h, 'reuniao', r, seq, em, out);\n", ''],
    ['conserto 7, roteiro: a opção vale também na versão 3', 'if (V.ROTEIRO && config.roteiro === true) p.roteiro = true;', 'if (config.roteiro === true) p.roteiro = true;'],
    ['conserto 7: a ação passa do espaço do minuto (nada se junta)', "if (P.ACAO_JUNTA && l.tipo === 'acao' && !l.primeira && !comLance && ACOES_JUNTAVEIS.includes(l.acao) && M.n >= P.MINUTO_DO_TIME) { M.acoes.push(l); continue; }", 'if (false) { M.acoes.push(l); continue; }'],
    ['conserto 7: o fim da partida corta as ações que esperavam o fim do minuto', "    if (M.acoes && M.acoes.length && (l.tipo === 'nucleo_cai' || l.tipo === 'partida_fim')) { for (const a of juntarAcoes(M.acoes, l.em)) { out.push(a); M.n++; } M.acoes = []; }\n", ''],
    ['conserto 7: o júri entra nas ações que se juntam (a decisão sai atrasada)', "export const ACOES_JUNTAVEIS = Object.freeze(['captura',", "export const ACOES_JUNTAVEIS = Object.freeze(['juri', 'ordem', 'captura',"],
    ['conserto 7: a volta da equipe que esperava sai depois do júri que a julga', "    if (M.acoes && M.acoes.length && l.tipo === 'acao' && l.acao === 'juri' && l.fase === 'fecha' && M.acoes.some((a) => a.acao === 'equipe_volta')) {", "    if (false) {"],
    ['conserto 7: a ação junta perde a contagem', 'acao: tipo, ...iguais, n: g.length, causas: g.map((x) => x.causa), junto: true };', 'acao: tipo, ...iguais, n: 1, causas: g.map((x) => x.causa), junto: true };'],
    ['conserto 7: o que esperou a ação sai com a hora velha', "const agora = VERSOES[p.versao].SEM_ATRASO;\n  for (const e of R.ecos)", "const agora = false;\n  for (const e of R.ecos)"],
    ['conserto 7: lance atrás de um mais novo (sem o conserto da hora)', '  SEM_ATRASO: true,', '  SEM_ATRASO: false,', 'regras.js'],
    ['conserto 7: o evento que sai da fila do par deixa os lances presos', 'if (R.pendentes.length > PENDENTES_MAX) soltar(p, R, R.pendentes.shift(), out, em, false);', 'if (R.pendentes.length > PENDENTES_MAX) R.pendentes.shift();'],
    ['conserto 7: a fonte sem ações segura o lance do jogo', 'const fonteDeclara = (p) => !VERSOES[p.versao].PAR_SO_DECLARADO || !!(p.fonteComAcoes || p.acoes);', 'const fonteDeclara = (p) => true;'],
    ['conserto 7: a ação casa com todos os eventos da janela', 'for (const x of umPraUm ? casam.slice(-1) : casam) {', 'for (const x of casam) {'],
    ['conserto 7: a ação serve a mais de um evento', 'if (i >= 0) { info.parDe = R.acoes[i].seq; if (umPraUm) R.acoes.splice(i, 1); marcarFundo(R, seq); }', 'if (i >= 0) { info.parDe = R.acoes[i].seq; marcarFundo(R, seq); }'],
    ['conserto 7: o fim da partida não solta o que esperava a ação', '  if (p.fim) todos(p.agora);\n', ''],
    ['júri 7: a espera vencida solta no limite dos 10 s', 'while (R.pendentes.length && R.pendentes[0].ate < t)', 'while (R.pendentes.length && R.pendentes[0].ate <= t)'],
    ['júri 7: a ação a 10 s exatos não casa', "const casam = R.pendentes.filter((y) => y.quem === quem && y.par === info.tipo && em - y.em <= P.PAR_JANELA);", "const casam = R.pendentes.filter((y) => y.quem === quem && y.par === info.tipo && em - y.em < P.PAR_JANELA);"],
    ['júri 7: o item deixa de ser eco', "const ECO = ['habilidade', 'suprema', 'invocacao', 'onda_cruza', 'item', 'adversarias_surgem', 'adversarias_abatidas', 'pressao'];", "const ECO = ['habilidade', 'suprema', 'invocacao', 'onda_cruza', 'adversarias_surgem', 'adversarias_abatidas', 'pressao'];"],
    ['conserto 7: o push deduzido volta a pôr o herói em campo', "  if (tipo === 'push' && ev.deduzido && P.PUSH_SEM_PRESENCA) {", '  if (false) {'],
    ['conserto 7: o push deduzido acorda quem descansa', '  if (!semPresenca) volta(h); // versão 4: o push deduzido não põe ninguém de pé', '  volta(h);'],
    ['conserto 7: a ação com frente não conta como trabalho na rota', '  if (rota != null) comTrabalhoNa(p, rota, em, out);\n', ''],
    ['conserto 7: sem rota com trabalho, o marco finca no Núcleo', "  if (rs.size || comNucleo) ordem.push('eles-nucleo-a', 'eles-nucleo-b');", "  ordem.push('eles-nucleo-a', 'eles-nucleo-b');"],
    ['conserto 7: o passo atrasado reabre o plano fechado', 'if (!pl && (!planoVistoDoMeio(c) || (A && A.planoVisto))) return r(MOTIVOS_ACAO.ordem);', 'if (!pl && !planoVistoDoMeio(c)) return r(MOTIVOS_ACAO.ordem);'],
    ['conserto 7: a torre por um fio volta a dizer que o marco a derruba', "${l.queda === 'aprovacao' ? 'só a aprovação a derruba' : 'só o marco a derruba'}", "${false ? 'só a aprovação a derruba' : 'só o marco a derruba'}", 'texto.js'],
    ['conserto 7: o dano por um fio não diz quem derruba', "...(P.MARCO_FINCA && t.vida <= P.VIDA_MIN + 1e-9 ? { queda: 'aprovacao' } : {})", '...({})'],
    ['conserto 7: o marco da vitória diz que as torres esperam a aprovação', '  if (l.vitoria) return', '  if (false) return', 'texto.js'],
    ['júri 7: a frase do marco diz que as torres caem', ": `${f}; ${um ? 'a torre espera' : 'as torres esperam'} a aprovação`;", ": `${f}; ${um ? 'a torre cai' : 'as torres caem'}`;", 'texto.js'],
    ['conserto 7: o lance de ação público leva quem', '  if (semPessoa(p)) delete l.quem;\n', ''],
    ['conserto 7: o retrato público leva o nível de cada herói', '      if (semPessoa(p)) delete x.nivel;\n', ''],
    ['conserto 7: o lance nivel sai na versão pública', '    if (semPessoa(p)) return MOTIVO_NIVEL_PUBLICO;\n', ''],
    ['conserto 7: as chaves do estado nascem quando usadas (a ordem muda com a cadência)', 'Object.assign(p, { teto: null, minuto: null, acoes: null, par: null, travessias: null, pausaCausa: null, guardas: [], ultimoEm: null });', 'Object.assign(p, { guardas: [], ultimoEm: null });'],
    ['conserto 7: quem volta a agir volta calado', "  else if (h.estado !== 'trabalha' && VERSOES[p.versao].VOLTA_COM_LANCE) trabalhar(p, h, 'acao', h.rota, seq, em, out, true);\n", ''],
    ['júri 7: o projeto do git guarda o ponto (minha.app perde commit e push)', "String(k).replace(/[^A-Za-z0-9_-]+/g, '-')", "String(k).replace(/[^A-Za-z0-9_.-]+/g, '-')", 'git.js'],
    ['júri 7: só três projetos têm rota pela frente', '|| p.ordemProjetos < 64 ? rotaDoProjeto(p, k) : null;', '|| p.ordemProjetos < 3 ? rotaDoProjeto(p, k) : null;'],
    ['conserto 7, fonte: a equipe da obra não volta antes do júri (a aprovação simulada não muda o mapa)', '        volta(t);\n', '', 'fonte-simulada.js'],
    // conserto da rodada 8 (o voto do júri da rodada 8): cada defeito reproduzido com o seu defeito plantado
    ['conserto 8 (D1): o fim do minuto guarda vaga para o eco que espera (os lances mudam com a cadência)', '  let vaga = Math.max(0, P.MINUTO_DO_TIME - M.n);\n', '  let vaga = Math.max(0, P.MINUTO_DO_TIME - M.n);\n  if (p.par && p.par.ecos.length) vaga = Math.max(0, vaga - p.par.ecos.filter((e) => Math.floor(e.em / MINUTO) === M.m).length);\n'],
    ['conserto 8 (D2): na pública, a ação põe o herói em campo (o quem volta pela causa)', ' && !semPessoa(p)) presencaPorAcao(', ') presencaPorAcao('],
    ['conserto 8 (D3): sem id, a volta não abre júri novo (a guarda fica até o fim)', '        if (A.juris && tem(A.juris, kj) && A.juris[kj].fechado) A.juris[kj] = { votos: {}, fechado: false };\n', ''],
    ['conserto 8 (D4): projetos novos sem teto (a memória das rotas cresce)', '  if (T && p.ordemProjetos >= T) return null;\n', ''],
    ['conserto 8 (D4): objetivos de outro id sem teto (a fila cresce)', 'if (P.TETO_FILA && p.fila.length >= P.TETO_FILA) return MOTIVO_FILA_CHEIA; ', ''],
    ['conserto 8 (D5): a ação que casou espera o fim do minuto (o fundo sai antes dela)', '!l.primeira && !comLance && ACOES_JUNTAVEIS', '!l.primeira && ACOES_JUNTAVEIS'],
    ['conserto 8 (D5): a ação que esperava o fim do minuto não sai antes do eco que casa com ela', '  if (iPar >= 0) { out.push(M.acoes.splice(iPar, 1)[0]); M.n++; }\n', ''],
    ['conserto 8 (D5): o envio que casou com o push espera o fim do minuto (a travessia ao fundo sai antes dele)', '    if (casam.length) info.casou = true;\n', ''],
    ['conserto 8 (D6): quem volta a agir com o minuto cheio volta calado (o lance espera o fim do minuto)', "(l.tipo === 'heroi_trabalha' && l.modo !== 'guardiao' && l.modo !== 'acao')", "(l.tipo === 'heroi_trabalha' && l.modo !== 'guardiao')"],
    ['conserto 8 (D7): a pedra que esperava o trabalho só vem no marco seguinte', '  fincar(p, d.causa, em, out, torresQueCaem(p));\n', ''],
    ['conserto 8 (D8): a junta do envio diz que grava e envia quando os envios falharam', '      if (l.ok === false) return', '      if (false) return', 'texto.js'],
    ['conserto 8 (D8): a junta do envio soma os commits dos envios que falharam', "const somam = tipo === 'envio_git' ? g.filter((x) => x.ok !== false) : g;", 'const somam = g;'],
    ['conserto 8 (D8): a junta da captura de fases diferentes diz que o drone fotografa a tela n vezes', "if (tipo === 'captura' && !('fase' in iguais)) iguais.fases", 'if (false) iguais.fases'],
    ['conserto 8 (D9), roteiro: a entrada volta a dizer a classe de jogo', '  if (p.roteiro) delete l.classe;\n', ''],
    ['conserto 8 (D9), roteiro: o retrato volta a mostrar a classe de jogo', '      if (p.roteiro) delete x.classe;\n', ''],
    ['conserto 8 (D10): a memória de cada herói cresce à toa até passar de 128 kB na rajada de uma hora', '    h.pedidos.push(familia); if (h.pedidos.length > P.JANELA_CONJUNTO) h.pedidos.shift();', '    h.pedidos.push(familia); if (P.PAR_JANELA) { (h.lastro ||= []).push(String(seq).padStart(16, "0")); if (h.lastro.length > 40) h.lastro.shift(); } if (h.pedidos.length > P.JANELA_CONJUNTO) h.pedidos.shift();'],
    ['conserto 8 (D11): o júri que refaz com menos de 3 juízes põe a guarda', 'if (P.GUARDA && !l.abaixoDoMinimo) guardar(', 'if (P.GUARDA) guardar('],
    ['conserto 8 (D12): o aplauso adiantado empurra a hora dos fatos', '  if (info.efeito) { contarEfeito(p, saida); return saida; }', '  if (info.efeito) { semAtraso(p, saida); contarEfeito(p, saida); return saida; }'],
    ['conserto 8 (D13): o júri mais velho sai da memória (o fecho esquecido entra de novo)', '  const J = j || (A.juris[k] = { votos: {}, fechado: false });', '  const J = j || (A.juris[k] = { votos: {}, fechado: false }); { const ks = Object.keys(A.juris); if (ks.length > 64) delete A.juris[ks[0]]; }'],
    // por último: este suja Object.prototype de propósito (a limpeza depois de cada mutante o desfaz)
    ['porta: nome interno do JavaScript aceito como quem e projeto', "return NOME_INTERNO(s) ? undefined : s;", "return s;"],
  ];
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-mutantes-'));
  console.log(`\nDefeitos plantados (${MUTANTES.length}), cada um numa cópia do motor:`);
  for (const [i, [nome, de, para, arquivo = 'motor.js']] of MUTANTES.entries()) {
    if (SO_MUT.length && !SO_MUT.some((x) => nome.includes(x))) continue;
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
    const { falhas: f } = await bateria(mod, { silencioso: true, nSeq: 300, raiz: dir, so: ['determinismo: o código', 'v4', 'linha', 'push', 'Pull', 'CI', 'desfeito', 'frequentes', 'entrar', 'falha', 'pausa', 'itens', 'encontro', 'abuso', 'determinismo: a mesma', 'verdade', 'sem placar', 'torcida', 'onda chega', 'trabalho longo', 'quedas',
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
