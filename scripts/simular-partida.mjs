// A partida em texto: roda uma simulação, uma gravação ou o histórico do git e imprime um lance por linha, com o
// relógio da empresa e o relógio da reprise. Também mede a densidade (um mês e um ano dos três perfis) e gera a
// tabela pública das regras (docs/arena/PARTIDA.md). Sem rede, sem servidor.
//
// Uso:
//   node scripts/simular-partida.mjs                         o dia comprimido (um dia inteiro, reprise de 10 min)
//   node scripts/simular-partida.mjs --cenario=curta         a partida curta, dez minutos de tempo de verdade
//   node scripts/simular-partida.mjs --cenario=mes --perfil=pequenos   um mês de um perfil (ou do time, sem --perfil)
//   node scripts/simular-partida.mjs --cenario=git           o histórico deste repositório (--com-hash: o commit de cada lance)
//   node scripts/simular-partida.mjs --de=14:00 --ate=14:10  só uma janela (hora da empresa; com --dia=N no mês)
//   node scripts/simular-partida.mjs --contagem              só a contagem de lances por tipo
//   node scripts/simular-partida.mjs --densidade             a tabela de densidade (mês e ano dos três perfis)
//   node scripts/simular-partida.mjs --gravar=arq.json | --tocar=arq.json
//   node scripts/simular-partida.mjs --assinatura            o sha256 do retrato final e dos lances (determinismo)
//   node scripts/simular-partida.mjs --documento             reescreve docs/arena/PARTIDA.md
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const M = await import('../public/arena/partida/index.js');
const S = await import('../public/arena/partida/fonte-simulada.js');
const G = await import('../public/arena/partida/git.js');
const RPG = await import('../public/rpg.js');

const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : process.argv.includes(`--${k}`) ? true : d; };
const MIN = 60_000, H = 60 * MIN, DIA = 24 * H;

// ---------------- a frase de cada lance (descritiva; a voz do narrador é da equipe de história) ----------------
const ROTA = { cima: 'rota de cima', meio: 'rota do meio', baixo: 'rota de baixo', nucleo: 'Núcleo' };
const TAM = { p: 'pequena', m: 'média', g: 'grande' };
const MOTIVO = { teste: 'teste que falhou', ci: 'CI vermelho', trava: 'tarefa travada' };
const FASE_PR = { aberto: 'o cerco começa (PR aberto)', revisao: 'as escadas sobem (PR em revisão)', aprovado: 'a muralha cede (PR aprovado)', mesclado: 'o cerco entra: ondas entregues (PR mesclado)', fechado: 'o cerco recua sem dano (PR fechado sem mesclar)' };
export function frase(l) {
  const h = l.heroi ? ` [${l.heroi}]` : '';
  switch (l.tipo) {
    case 'heroi_entra': return `${l.heroi} entra na arena: ${l.classe}, nível ${l.nivel}${l.agente ? ', agente de IA' : ''}, na ${ROTA[l.rota]}`;
    case 'heroi_sai': return `${l.heroi} sai da arena`;
    case 'heroi_descansa': return `${l.heroi} volta à fonte para descansar`;
    case 'heroi_trabalha': return `${l.heroi} trabalha na ${ROTA[l.rota]} (${l.modo})`;
    case 'reuniao': return `${l.heroi} vai à praça da base (reunião)`;
    case 'classe': return `${l.heroi} agora é ${l.classe}`;
    case 'nivel': return `${l.heroi} sobe ao nível ${l.nivel}`;
    case 'item': return `${l.heroi} ganha o item ${l.item}`;
    case 'onda_sai': return `${M.TROPAS[l.tropa]} (${TAM[l.tamanho]}, ${l.n} tropas${l.commits > 1 ? `, ${l.commits} commits` : ''}) sai do quartel da ${ROTA[l.rota]}${h}`;
    case 'onda_cruza': return `push: ${l.ondas} onda(s) (${l.commits} commit(s)) cruzam o rio na ${ROTA[l.rota]}${h}`;
    case 'onda_recua': return `commit desfeito: a onda recua na ${ROTA[l.rota]}${l.de === 'cerco' ? ' (saiu do cerco)' : ''}${h}`;
    case 'cerco': return `${ROTA[l.rota]}: ${FASE_PR[l.fase]}${l.ondas ? `, ${l.ondas} onda(s) no cerco` : ''}${h}`;
    case 'adversarias_surgem': return `${l.reforco ? 'reforço' : 'tropas adversárias'} na ${ROTA[l.rota]}: ${MOTIVO[l.motivo]}, força ${l.forca}`;
    case 'adversarias_abatidas': return `${l.por === 'torre' ? 'a torre abate' : `${l.heroi} abate`} ${l.n} tropas adversárias na ${ROTA[l.rota]} (${MOTIVO[l.motivo]} resolvido)`;
    case 'pressao': return l.nivel ? `a nossa torre de fora da ${ROTA[l.rota]} sob pressão ${l.nivel} (falha aberta há tempo)` : `a pressão sai da ${ROTA[l.rota]}`;
    case 'habilidade': return `${l.heroi} usa ${M.FAMILIAS[l.familia]} (${l.escala}, energia ${l.energia})`;
    case 'suprema': return `${l.heroi} solta a SUPREMA: ${M.FAMILIAS[l.familia]}`;
    case 'invocacao': return l.n ? `${l.heroi} invoca ${l.n} aliado(s)` : `os aliados de ${l.heroi} se desfazem`;
    case 'sequencia': return `${l.heroi}: ${l.de === 'pedidos' ? 'a aura' : 'a sequência de commits'} ${l.fase === 'abre' ? 'começa' : l.fase === 'cresce' ? 'cresce' : 'termina'} (${l.n})`;
    case 'torre_dano': return `a torre ${l.torre} leva dano: vida ${Math.round(l.vida * 100)}%`;
    case 'torre_cai': return `A TORRE ${l.torre} CAI`;
    case 'nucleo_cai': return 'O NÚCLEO ADVERSÁRIO CAI';
    case 'partida_fim': return `fim da partida: ${l.resultado}`;
    case 'guardiao_surge': return `o Guardião surge na cova ${l.cova === 'nos' ? 'do nosso lado' : 'do lado deles'} (${l.motivo})`;
    case 'guardiao_vencido': return `o Guardião é vencido (${l.motivo}), ${l.herois} herói(s) na cova`;
    case 'mensageiro': return l.volta ? 'o mensageiro volta (publicação desfeita)' : l.ok ? 'o mensageiro chega à base: fogos (publicação no ar)' : 'o mensageiro chega sem fogos (publicação falhou)';
    case 'mana': return `mana do time: ${l.faixa}${l.fracao != null ? ` (${Math.round(l.fracao * 100)}%)` : ''}`;
    case 'pausa': return l.fase === 'abre' ? 'a empresa pausa: os heróis descansam' : 'a verba volta: a partida segue';
    case 'dia': return 'amanhece no mapa';
    case 'noite': return 'anoitece no mapa';
    case 'gesto': return `${l.heroi} faz o gesto: ${l.gesto}`;
    case 'aplauso': return `a torcida aplaude (${l.n})`;
    case 'marca': return 'alguém marca um ponto no mapa';
    case 'chamado': return `${l.heroi} chama o time`;
    default: return JSON.stringify(l);
  }
}

const hhmmss = (ms, fuso) => { const t = new Date(ms + fuso * MIN); return t.toISOString().slice(11, 19); };
const reprise = (ms, ini, escala) => {
  const s = Math.max(0, Math.floor((ms - ini) / escala / 1000)), d2 = (n) => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h >= 24 ? `d${Math.floor(h / 24) + 1} ${d2(h % 24)}:${d2(m)}:${d2(s % 60)}` : h ? `${h}:${d2(m)}:${d2(s % 60)}` : `${d2(m)}:${d2(s % 60)}`;
};

function contagem(lances) { const c = {}; for (const l of lances) c[l.tipo] = (c[l.tipo] || 0) + 1; return c; }

// ---------------- cenários ----------------
function cenario(nome) {
  if (nome === 'curta') return { g: S.dezMinutos(), escala: 1 };
  if (nome === 'mes') {
    const perfil = arg('perfil');
    const perfis = perfil ? [{ perfil, quem: `h-${perfil}`, projeto: 'p-app' }] : undefined;
    return { g: S.simularTime({ dias: +arg('dias', 30), semente: +arg('semente', 7), perfis }), escala: 1 };
  }
  if (nome === 'git') {
    const texto = execFileSync('git', ['-C', RAIZ, 'log', '--reverse', '--no-renames', '--numstat', '--diff-merges=first-parent', '--format=@@%H|%ct|%ae|%P|%s'], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
    const rev = execFileSync('git', ['-C', RAIZ, 'log', '--format=%H %b', '--grep=This reverts commit'], { encoding: 'utf8' });
    const reverte = {};
    for (const l of rev.split('\n')) { const m = l.match(/^([0-9a-f]{40}) .*?reverts commit ([0-9a-f]{40})/); if (m) reverte[m[1]] = m[2]; }
    const commits = G.lerGitLog(texto);
    const { envelopes, config, mapa } = G.gitParaEnvelopes(commits, { reverte });
    return { g: M.gravar({ config, envelopes, fonte: 'git' }), escala: 1, mapa, commits };
  }
  return { g: S.diaComprimido(), escala: S.ESCALA_DIA_COMPRIMIDO };
}

function janela(g) {
  const de = arg('de'), ate = arg('ate'), dia = +arg('dia', 0);
  const meiaNoite = g.config.inicioEm - ((((g.config.inicioEm + g.config.fuso * MIN) % DIA) + DIA) % DIA) + dia * DIA;
  const em = (hm) => { const [h, m] = String(hm).split(':').map(Number); return meiaNoite + h * H + (m || 0) * MIN; };
  return { de: de ? em(de) : -Infinity, ate: ate ? em(ate) : Infinity };
}

// ---------------- densidade ----------------
const DE_JOGO = (t) => !['heroi_trabalha', 'heroi_descansa', 'heroi_entra', 'heroi_sai', 'mana', 'dia', 'noite'].includes(t);
function medir(g) {
  const p = M.novaPartida({ ...g.config, versao: g.regras, simulacao: g.simulacao });
  const lances = [];
  const vivas = [];
  let proxima = g.config.inicioEm;
  for (const env of g.envelopes) {
    while (proxima <= env.em && !p.fim) { // depois do fim da partida não há o que medir
      lances.push(...M.avancar(p, proxima));
      const r = M.retrato(p);
      const presentes = r.herois.filter((h) => h.estado !== 'fora').length;
      const trabalhando = r.herois.filter((h) => h.estado === 'trabalha').length;
      vivas.push({ em: proxima, presentes, trabalhando, porRota: r.rotas.map((x) => x.ondas.length + x.adversarias.length) });
      proxima += 5 * MIN;
    }
    lances.push(...M.aplicar(p, env));
  }
  // por minuto e por janela de 10 min, só no tempo em que alguém está na arena
  const porMin = {}, jogoPor10 = {};
  for (const l of lances) { const m = Math.floor(l.em / MIN); porMin[m] = (porMin[m] || 0) + 1; if (DE_JOGO(l.tipo)) { const k = Math.floor(l.em / (10 * MIN)); jogoPor10[k] = (jogoPor10[k] || 0) + 1; } }
  const ativos10 = new Set(vivas.filter((v) => v.presentes > 0).map((v) => Math.floor(v.em / (10 * MIN))));
  // deserto: janela de 10 min com alguém TRABALHANDO (não descansando) e nenhum lance de jogo
  const trabalho10 = new Set(vivas.filter((v) => v.trabalhando > 0).map((v) => Math.floor(v.em / (10 * MIN))));
  const desertos = [...trabalho10].filter((k) => !jogoPor10[k]).length;
  const porTudo10 = {}; for (const l of lances) { const k = Math.floor(l.em / (10 * MIN)); porTudo10[k] = 1; }
  const mudos = [...ativos10].filter((k) => !porTudo10[k]).length;
  const minutosAtivos = [...ativos10].length * 10;
  const ruidosos = Object.values(porMin).filter((n) => n > 6).length;
  const maxMin = Math.max(0, ...Object.values(porMin));
  const ativas = vivas.filter((v) => v.presentes > 0);
  const maxVivas = Math.max(0, ...vivas.map((v) => Math.max(...v.porRota)));
  const mediaVivas = ativas.length ? ativas.reduce((s, v) => s + Math.max(...v.porRota), 0) / ativas.length : 0;
  const c = contagem(lances);
  return { lances, partida: p, c, total: lances.length, minutosAtivos, porHora: minutosAtivos ? lances.length / (minutosAtivos / 60) : 0,
    jogoPorHora: minutosAtivos ? lances.filter((l) => DE_JOGO(l.tipo)).length / (minutosAtivos / 60) : 0,
    desertos: trabalho10.size ? desertos / trabalho10.size : 0, mudos: ativos10.size ? mudos / ativos10.size : 0, ruidosos, maxMin, maxVivas, mediaVivas, bytes: JSON.stringify(p).length };
}

function densidade() {
  const linhas = [];
  linhas.push('| Perfil (um mês, 30 dias) | Lances | Horas na arena | Lances por hora | Lances de jogo por hora | Deserto: janelas de 10 min com alguém trabalhando e nenhum lance de jogo | Janelas de 10 min com alguém na arena e nenhum lance | Minutos com mais de 6 lances | Máximo num minuto | Ondas e tropas vivas por rota (média; máximo) | Torres | Resultado | Estado da partida (bytes) |');
  linhas.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  const res = {};
  for (const [perfil, nome] of [['pequenos', 'muitos commits pequenos'], ['grandes', 'poucos commits grandes'], ['agente', 'um agente de IA'], [null, 'o time dos três']]) {
    const g = S.simularTime({ dias: 30, semente: 7, perfis: perfil ? [{ perfil, quem: `h-${perfil}`, projeto: 'p-app' }] : undefined });
    const m = medir(g);
    res[perfil || 'time'] = m;
    linhas.push(`| ${nome} | ${m.total} | ${Math.round(m.minutosAtivos / 60)} | ${m.porHora.toFixed(1)} | ${m.jogoPorHora.toFixed(1)} | ${(100 * m.desertos).toFixed(1)}% | ${(100 * m.mudos).toFixed(1)}% | ${m.ruidosos} | ${m.maxMin} | ${m.mediaVivas.toFixed(1)}; ${m.maxVivas} | ${m.c.torre_cai || 0} | ${m.partida.fim || 'em curso'} | ${m.bytes} |`);
  }
  // a faixa escrita, conferida pela própria tabela: quem ficou fora aparece aqui, com o número
  const fora = Object.entries(res).flatMap(([k, m]) => [
    m.maxVivas > 12 ? `${k}: ${m.maxVivas} ondas e tropas vivas numa rota` : null,
    m.ruidosos > 0 ? `${k}: ${m.ruidosos} minutos com mais de 6 lances` : null,
    m.desertos >= 0.25 ? `${k}: ${(100 * m.desertos).toFixed(1)}% de janelas de trabalho sem lance de jogo` : null,
  ].filter(Boolean));
  linhas.push('', fora.length ? `**Fora da faixa nesta versão:** ${fora.join('; ')}.` : 'Todos os perfis dentro da faixa.');
  // cinco semanas do time: a memória não cresce sem limite (AR-DESE-022)
  const cinco = medir(S.simularTime({ dias: 35, semente: 9 }));
  linhas.push('', `Cinco semanas do time: ${cinco.total} lances, estado da partida com ${cinco.bytes} bytes (teto escrito: 64 kB).`);
  // um ano: o nível de carreira de cada perfil (public/rpg.js), e o mês mais parado
  linhas.push('', '| Perfil (um ano) | Nível no dia 1 | dia 30 | dia 90 | dia 180 | dia 365 | Maior trecho sem subir de nível |', '|---|---|---|---|---|---|---|');
  for (const perfil of ['pequenos', 'grandes', 'agente']) {
    const g = S.simularTime({ dias: 365, semente: 3, perfis: [{ perfil, quem: 'h', projeto: 'p' }], comTime: false });
    const niv = g.envelopes.filter((e) => e.ev.tipo === 'nivel');
    const nivelEm = (d) => niv.filter((e) => e.em < g.config.inicioEm + d * DIA).reduce((m, e) => Math.max(m, e.ev.nivel), 1);
    let maior = 0, ult = g.config.inicioEm;
    for (const e of niv) { maior = Math.max(maior, e.em - ult); ult = e.em; }
    maior = Math.max(maior, g.config.inicioEm + 365 * DIA - ult);
    linhas.push(`| ${S.PERFIS[perfil].nome} | ${nivelEm(1)} | ${nivelEm(30)} | ${nivelEm(90)} | ${nivelEm(180)} | ${nivelEm(365)} | ${Math.round(maior / DIA)} dias |`);
  }
  return { texto: linhas.join('\n'), res, cinco };
}

// ---------------- principal ----------------
if (arg('documento')) {
  const d = densidade();
  const doc = M.documento() + '\n## Densidade e ritmo (gerado pela simulação, semente fixa)\n\n'
    + 'Faixa escrita para cada perfil: de 0 a 12 ondas e tropas vivas por rota (fora o cerco, que é contagem); nenhum minuto com mais de 6 lances; menos de 25% das janelas de 10 min com alguém trabalhando (não descansando) sem nenhum lance de jogo. "Lance de jogo" é todo lance fora de entrar, sair, descansar, trabalhar, mana, dia e noite.\n\n'
    + d.texto + '\n';
  fs.writeFileSync(path.join(RAIZ, 'docs/arena/PARTIDA.md'), doc);
  console.log('docs/arena/PARTIDA.md reescrito.');
  process.exit(0);
}
if (arg('densidade')) { console.log(densidade().texto); process.exit(0); }

let base;
if (arg('tocar')) base = { g: JSON.parse(fs.readFileSync(arg('tocar'), 'utf8')), escala: 1 };
else base = cenario(arg('cenario', 'dia'));
const { g, escala } = base;
if (arg('gravar')) { fs.writeFileSync(arg('gravar'), JSON.stringify(g)); console.log(`gravação em ${arg('gravar')} (${g.envelopes.length} envelopes)`); }

const { partida, lances } = M.tocar(g, g.envelopes.length ? Math.max(g.envelopes.at(-1).em, g.config.inicioEm) + (arg('cenario', 'dia') === 'dia' ? 0 : 20 * MIN) : g.config.inicioEm);
if (arg('assinatura')) {
  const h = crypto.createHash('sha256').update(JSON.stringify(M.retrato(partida))).update(JSON.stringify(lances)).digest('hex');
  console.log(h);
  process.exit(0);
}
const { de, ate } = janela(g);
const dentro = lances.filter((l) => l.em >= de && l.em < ate);
const ini = g.config.inicioEm, fuso = g.config.fuso;
if (!arg('contagem')) {
  console.log(`# ${g.simulacao ? 'SIMULAÇÃO' : 'dados reais'} · fonte ${g.fonte} · regras v${g.regras} · ${g.envelopes.length} eventos · ${lances.length} lances · reprise ${escala}:1`);
  console.log('# hora da empresa · relógio da reprise · lance');
  const porSeq = new Map(g.envelopes.map((e) => [e.seq, e]));
  for (const l of dentro) {
    const hash = arg('com-hash') && base.mapa && typeof l.causa === 'number' ? ` ‹${base.mapa[l.causa]} ${porSeq.get(l.causa)?.ev.tipo}›` : '';
    console.log(`${hhmmss(l.em, fuso)} · ${reprise(l.em, ini, escala)}  ${frase(l)}${hash}`);
  }
}
const c = contagem(dentro);
console.log(`\n# contagem por tipo (${dentro.length} lances${Number.isFinite(de) ? ', na janela' : ''}):`);
console.log(Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · '));
const faltam = M.LANCES.filter((t) => !c[t]);
console.log(`# tipos de lance que não apareceram: ${faltam.length ? faltam.join(', ') : 'nenhum'}`);
const r = M.retrato(partida);
console.log(`# fim: ${r.fim || 'em curso'} · torres caídas ${r.placar.torres} · placar ${JSON.stringify(r.placar)}`);
