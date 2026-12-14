// A partida em texto: roda uma simulação, uma gravação ou o histórico do git e imprime um lance por linha, com o
// relógio da empresa e o relógio da reprise. Também mede a densidade (um mês e um ano dos três perfis) e gera a
// tabela pública das regras (docs/arena/PARTIDA.md). Sem rede, sem servidor.
//
// Uso:
//   node scripts/simular-partida.mjs                         o dia comprimido (um dia inteiro, reprise de 10 min)
//   node scripts/simular-partida.mjs --cenario=curta         a partida curta, dez minutos de tempo de verdade
//   node scripts/simular-partida.mjs --cenario=demonstracao  a partida de demonstração (versão 3, sete minutos, 1 para 1)
//   node scripts/simular-partida.mjs --cenario=acoes         a sessão simulada contada pelas nossas ações (os dezesseis tipos)
//   node scripts/simular-partida.mjs --cenario=mes --perfil=pequenos   um mês de um perfil (ou do time, sem --perfil)
//   node scripts/simular-partida.mjs --cenario=git           o histórico deste repositório (--com-hash: o commit de cada lance;
//        --objetivo=id e --etiqueta=nome: o objetivo e a etiqueta que o fecha; --apelidos=elenco.json: os e-mails de cada
//        pessoa, num arquivo local que nunca vai para o git)
//   node scripts/simular-partida.mjs --de=14:00 --ate=14:10  só uma janela (hora da empresa; com --dia=N no mês)
//   node scripts/simular-partida.mjs --contagem              só a contagem de lances por tipo
//   node scripts/simular-partida.mjs --densidade             a tabela de densidade (mês e ano dos três perfis)
//   node scripts/simular-partida.mjs --gravar=arq.json | --tocar=arq.json
//   node scripts/simular-partida.mjs --assinatura            o sha256 do retrato final e dos lances (determinismo)
//   node scripts/simular-partida.mjs --documento             reescreve docs/arena/PARTIDA.md
//   --versao=4                                               as regras da versão 4 (a padrão é a VERSAO_REGRAS, a 3)
//   --tocar=arq.json --versao=4 --roteiro --acoes            uma gravação na 4, com o roteiro da empresa e a fonte que declara as ações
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

const { frase, nomesDaGravacao } = await import('../public/arena/partida/texto.js');
// a versão das regras pedida (a fonte simulada e a importação do git também mudam com ela: na 3 o servidor
// simulado informa o marco, e o git pesa as linhas e vê o squash)
const VERSAO = M.VERSOES[+arg('versao', 0)] ? +arg('versao') : M.VERSAO_REGRAS;
const comV = (g) => (VERSAO === g.regras ? g : { ...g, regras: VERSAO, config: { ...g.config, versao: VERSAO } });

const hhmmss = (ms, fuso) => { const t = new Date(ms + fuso * MIN); return t.toISOString().slice(11, 19); };
const reprise = (ms, ini, escala) => {
  const s = Math.max(0, Math.floor((ms - ini) / escala / 1000)), d2 = (n) => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h >= 24 ? `d${Math.floor(h / 24) + 1} ${d2(h % 24)}:${d2(m)}:${d2(s % 60)}` : h ? `${h}:${d2(m)}:${d2(s % 60)}` : `${d2(m)}:${d2(s % 60)}`;
};

function contagem(lances) { const c = {}; for (const l of lances) c[l.tipo] = (c[l.tipo] || 0) + 1; return c; }

// ---------------- cenários ----------------
function cenario(nome) {
  if (nome === 'curta') return { g: comV(S.dezMinutos({ versao: VERSAO })), escala: 1 };
  // a demonstração pede a versão 3 na própria gravação: só muda com --versao explícito
  if (nome === 'acoes') return { g: arg('versao') ? comV(S.partidaDeAcoes()) : S.partidaDeAcoes(), escala: 1 };
  if (nome === 'demonstracao') return { g: arg('versao') ? comV(S.partidaDeDemonstracao()) : S.partidaDeDemonstracao(), escala: S.ESCALA_DEMONSTRACAO };
  if (nome === 'mes') {
    const perfil = arg('perfil');
    const perfis = perfil ? [{ perfil, quem: `h-${perfil}`, projeto: 'p-app' }] : undefined;
    return { g: comV(S.simularTime({ dias: +arg('dias', 30), semente: +arg('semente', 7), perfis, marcos: +arg('marcos', 0), versao: VERSAO })), escala: 1 };
  }
  if (nome === 'git') {
    const texto = execFileSync('git', ['-C', RAIZ, 'log', ...(arg('ate-commit') ? [arg('ate-commit')] : []), '--reverse', '--no-renames', '--numstat', '--diff-merges=first-parent', '--format=@@%H|%ct|%ae|%P|%s'], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
    const rev = execFileSync('git', ['-C', RAIZ, 'log', '--format=%H %b', '--grep=This reverts commit'], { encoding: 'utf8' });
    const reverte = {};
    for (const l of rev.split('\n')) { const m = l.match(/^([0-9a-f]{40}) .*?reverts commit ([0-9a-f]{40})/); if (m) reverte[m[1]] = m[2]; }
    const commits = G.lerGitLog(texto);
    // as etiquetas (tags) do repositório: a de versão vira marco informado (anotada: o commit é o *objectname)
    const refs = execFileSync('git', ['-C', RAIZ, 'for-each-ref', '--format=%(refname:short)|%(objectname)|%(*objectname)|%(creatordate:unix)', 'refs/tags'], { encoding: 'utf8' });
    const etiquetas = refs.split('\n').filter(Boolean).map((l) => { const [nome, obj, alvo, quando] = l.split('|'); return { nome, hash: alvo || obj, em: (+quando || 0) * 1000 }; });
    // os apelidos: um arquivo local do elenco ({ herois: [{ id ou quem, nome, apelidos: [e-mails] }] }); o e-mail não sai da importação
    const elenco = arg('apelidos') ? JSON.parse(fs.readFileSync(arg('apelidos'), 'utf8')) : null;
    const objetivo = arg('objetivo') ? { id: String(arg('objetivo')), ...(arg('etiqueta') ? { etiqueta: String(arg('etiqueta')) } : {}) } : null;
    const { envelopes, config, mapa, nota } = G.gitParaEnvelopes(commits, { reverte, versao: VERSAO, etiquetas, objetivo, herois: elenco?.herois || [] });
    return { g: comV(M.gravar({ config: { ...config, versao: VERSAO }, envelopes, fonte: 'git' })), escala: 1, mapa, commits, nota };
  }
  return { g: comV(S.diaComprimido({ versao: VERSAO })), escala: S.ESCALA_DIA_COMPRIMIDO };
}

function janela(g) {
  const de = arg('de'), ate = arg('ate'), dia = +arg('dia', 0);
  const meiaNoite = g.config.inicioEm - ((((g.config.inicioEm + g.config.fuso * MIN) % DIA) + DIA) % DIA) + dia * DIA;
  const em = (hm) => { const [h, m] = String(hm).split(':').map(Number); return meiaNoite + h * H + (m || 0) * MIN; };
  return { de: de ? em(de) : -Infinity, ate: ate ? em(ate) : Infinity };
}

// ---------------- densidade ----------------
const DE_JOGO = (t) => !['heroi_trabalha', 'heroi_descansa', 'heroi_entra', 'heroi_sai', 'mana', 'dia', 'noite', 'trabalho_longo'].includes(t);
function medir(g) {
  const p = M.novaPartida({ ...g.config, versao: g.regras, simulacao: g.simulacao });
  const lances = [];
  const vivas = [];
  let proxima = g.config.inicioEm;
  let recusadas = 0; // as nossas ações que a porta recusa antes do fim da partida (a fonte simulada tem de dar zero)
  for (const env of g.envelopes) {
    while (proxima <= env.em && !p.fim) { // depois do fim da partida não há o que medir
      lances.push(...M.avancar(p, proxima));
      const r = M.retrato(p);
      const presentes = r.herois.filter((h) => h.estado !== 'fora').length;
      const trabalhando = r.herois.filter((h) => h.estado === 'trabalha').length;
      vivas.push({ em: proxima, presentes, trabalhando, porRota: r.rotas.map((x) => x.ondas.length + x.adversarias.length) });
      proxima += 5 * MIN;
    }
    const antesDoFim = !p.fim, ls = M.aplicar(p, env);
    // (a ação que chegou com o minuto cheio não é recusa: sai junta no fim do minuto, versão 4)
    if (antesDoFim && M.eAcao(env.ev.tipo, env.ev) && !ls.some((l) => l.tipo === 'acao' && l.causa === env.seq) && ![M.MOTIVO_JUNTA, 'partida encerrada'].includes(ls.absorvido)) recusadas++;
    lances.push(...ls);
  }
  // versão 4: o fim do último minuto (as ações que esperavam o fim dele saem nele)
  if (!p.fim && g.envelopes.length && p.versao >= 4) lances.push(...M.avancar(p, g.envelopes.at(-1).em + 2 * MIN));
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
  // com as nossas ações: a parte delas na frente (sem o fundo do mesmo fato) e o gênero com a presença na frente, por minuto
  // (a ação que saiu junta no fim do minuto conta pelo `n`: cada ação é uma; o lance que as junta é um lance)
  const acoes = lances.filter((l) => l.tipo === 'acao').reduce((s, l) => s + (l.junto ? l.n || 1 : 1), 0), frente = lances.filter((l) => DE_JOGO(l.tipo) && !l.fundo).length;
  const genero = {}; for (const l of lances) if (l.tipo !== 'acao' && !l.fundo) { const m = Math.floor(l.em / MIN); genero[m] = (genero[m] || 0) + 1; }
  let atras = 0, ult = -Infinity; for (const l of lances) { if (l.tipo === 'aplauso' || l.tipo === 'marca') continue; if (l.em < ult) atras++; else ult = l.em; }
  const comAcoes = { acoes, recusadas, fundo: lances.filter((l) => l.fundo).length, parteFrente: frente ? lances.filter((l) => l.tipo === 'acao').length / frente : 0, acoesHora: minutosAtivos ? acoes / (minutosAtivos / 60) : 0,
    maxGenero: Math.max(0, ...Object.values(genero)), generoMais6: Object.values(genero).filter((n) => n > 6).length, tipos: new Set(lances.filter((l) => l.tipo === 'acao').map((l) => l.acao)).size,
    juntas: lances.filter((l) => l.tipo === 'acao' && l.junto).length, atras };
  return { lances, partida: p, c, total: lances.length, ...comAcoes, minutosAtivos, porHora: minutosAtivos ? lances.length / (minutosAtivos / 60) : 0,
    jogoPorHora: minutosAtivos ? lances.filter((l) => DE_JOGO(l.tipo)).length / (minutosAtivos / 60) : 0,
    desertos: trabalho10.size ? desertos / trabalho10.size : 0, mudos: ativos10.size ? mudos / ativos10.size : 0, ruidosos, maxMin, maxVivas, mediaVivas, bytes: JSON.stringify(p).length };
}

function densidade() {
  // o eco não conta: `trabalho_longo` (versão 2) era um `heroi_trabalha` com outro nome (voto do júri, rodada 2)
  const linhas = [];
  const sim = (perfil, sem, v, extra = {}) => S.simularTime({ dias: 30, semente: sem, perfis: perfil ? [{ perfil, quem: `h-${perfil}`, projeto: 'p-app' }] : undefined, versao: v, ...extra });
  const PERFIS = [['pequenos', 'muitos commits pequenos'], ['grandes', 'poucos commits grandes'], ['agente', 'um agente de IA'], [null, 'o time dos três']];
  const res = {};
  for (const v of [M.VERSAO_REGRAS, M.VERSAO_NOVA]) {
    linhas.push(`### Regras da versão ${v}${v === M.VERSAO_REGRAS ? ' (a padrão)' : ' (pedida por configuração: o minuto do time)'}, semente 7`, '');
    linhas.push('| Perfil (um mês, 30 dias) | Lances | Horas na arena | Lances por hora | Lances de jogo por hora | Deserto: janelas de 10 min com alguém trabalhando e nenhum lance de jogo (sem contar o eco) | Janelas de 10 min com alguém na arena e nenhum lance | Minutos com mais de 6 lances | Máximo num minuto | Ondas e tropas vivas por rota (média; máximo) | Torres | Resultado | Estado da partida (bytes) |');
    linhas.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
    for (const [perfil, nome] of PERFIS) {
      const m = medir(sim(perfil, 7, v));
      res[`${perfil || 'time'}|${v}`] = m;
      linhas.push(`| ${nome} | ${m.total} | ${Math.round(m.minutosAtivos / 60)} | ${m.porHora.toFixed(1)} | ${m.jogoPorHora.toFixed(1)} | ${(100 * m.desertos).toFixed(1)}% | ${(100 * m.mudos).toFixed(1)}% | ${m.ruidosos} | ${m.maxMin} | ${m.mediaVivas.toFixed(1)}; ${m.maxVivas} | ${m.c.torre_cai || 0} | ${m.partida.fim || 'em curso'} | ${m.bytes} |`);
    }
    linhas.push('');
  }
  // a faixa, conferida nas oito sementes (e não só na 7), nas versões 1, 2 e 3 do mesmo mês simulado
  const S8 = [1, 2, 3, 4, 5, 6, 7, 8], tab = {};
  if (!arg('rapida')) {
    const vs = [1, 2, M.VERSAO_REGRAS, M.VERSAO_NOVA];
    for (const [perfil] of PERFIS) for (const sem of S8) for (const v of vs) {
      const m = medir(sim(perfil, sem, v)); (tab[`${perfil || 'time'}|${v}`] ||= []).push(m);
    }
    linhas.push(`| Perfil, oito sementes (1 a 8) | Deserto sem o eco, pior semente (v${vs.join(' → v')}) | Máximo num minuto, pior semente | Minutos com mais de 6 lances, pior semente | Vivas por rota, pior semente |`, '|---|---|---|---|---|');
    for (const [perfil, nome] of PERFIS) {
      const k = perfil || 'time', pior = (v, f) => Math.max(...tab[`${k}|${v}`].map(f));
      linhas.push(`| ${nome} | ${vs.map((v) => (100 * pior(v, (m) => m.desertos)).toFixed(1) + '%').join(' → ')} | ${vs.map((v) => pior(v, (m) => m.maxMin)).join(' → ')} | ${vs.map((v) => pior(v, (m) => m.ruidosos)).join(' → ')} | ${vs.map((v) => pior(v, (m) => m.maxVivas)).join(' → ')} |`);
    }
    // o veredito, calculado nas oito sementes: quem fica fora aparece com o número verdadeiro
    for (const v of [M.VERSAO_REGRAS, M.VERSAO_NOVA]) {
      const fora = PERFIS.flatMap(([perfil]) => { const k = perfil || 'time', x = tab[`${k}|${v}`], pior = (f) => Math.max(...x.map(f));
        return [pior((m) => m.maxVivas) > 12 ? `${k}: ${pior((m) => m.maxVivas)} vivas numa rota` : null, pior((m) => m.ruidosos) > 0 ? `${k}: até ${pior((m) => m.ruidosos)} minuto(s) com mais de 6 lances` : null,
          pior((m) => m.desertos) >= (perfil ? 0.4 : 0.25) ? `${k}: ${(100 * pior((m) => m.desertos)).toFixed(1)}% de deserto` : null].filter(Boolean); });
      linhas.push('', fora.length ? `**Versão ${v}, fora da faixa escrita em alguma das oito sementes:** ${fora.join('; ')}.` : `**Versão ${v}:** todos os perfis dentro da faixa nas oito sementes.`);
    }
  }
  // com as nossas ações (rodada 7): a fonte simulada com as ações nos três perfis, no time e na demonstração
  {
    linhas.push('', `### Com as nossas ações (versão ${M.VERSAO_NOVA}, \`acoes: true\` na fonte simulada), oito sementes`, '');
    linhas.push('Faixa escrita para as ações: nenhuma ação da fonte recusada pela porta antes do fim da partida; na frente (sem o fundo do mesmo fato), mais da metade dos lances de jogo são ações nossas; o gênero e a presença na frente, nenhum minuto com mais de 6 (as ações não entram nessa conta, e o fundo é o mesmo fato da ação); deserto até 25% para o time e até 40% para um herói sozinho; nenhum lance atrás de um mais novo. A ação que chega com o minuto já cheio sai junta com as do mesmo tipo no fim dele (conserto da rodada 7): nenhuma é cortada, e o lance que as junta diz quantas (`n`). O total do minuto, com as ações e o fundo, fica medido e escrito, sem faixa: a faixa do total é decisão da direção (a medida na gravação da nossa partida está no voto do conserto).', '');
    linhas.push('| Perfil, um mês, sementes 1 a 8 | Ações por hora (menor a maior) | Tipos de ação | Ações recusadas (pior) | Ações na frente, parte dos lances de jogo (pior) | Gênero e presença na frente: máximo num minuto (pior) | Minutos do gênero com mais de 6 (pior) | Deserto (pior) | Total num minuto, com ações e fundo (pior) | Minutos com mais de 6 no total (pior) | Lances atrás de um mais novo (pior) | Torres | Resultado |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|');
    const fora = [];
    for (const [perfil, nome] of PERFIS) {
      const xs = S8.map((sem) => medir(sim(perfil, sem, M.VERSAO_NOVA, { acoes: true })));
      const max = (f) => Math.max(...xs.map(f)), min = (f) => Math.min(...xs.map(f));
      const k = perfil || 'time', teto = perfil ? 0.4 : 0.25;
      linhas.push(`| ${nome} | ${min((m) => m.acoesHora).toFixed(1)} a ${max((m) => m.acoesHora).toFixed(1)} | ${min((m) => m.tipos)} | ${max((m) => m.recusadas)} | ${(100 * min((m) => m.parteFrente)).toFixed(0)}% | ${max((m) => m.maxGenero)} | ${max((m) => m.generoMais6)} | ${(100 * max((m) => m.desertos)).toFixed(1)}% | ${max((m) => m.maxMin)} | ${max((m) => m.ruidosos)} | ${max((m) => m.atras)} | ${[...new Set(xs.map((m) => m.c.torre_cai || 0))].join(', ')} | ${[...new Set(xs.map((m) => m.partida.fim || 'em curso'))].join(', ')} |`);
      if (max((m) => m.recusadas) > 0) fora.push(`${k}: ${max((m) => m.recusadas)} ação(ões) recusada(s)`);
      if (max((m) => m.atras) > 0) fora.push(`${k}: ${max((m) => m.atras)} lance(s) atrás de um mais novo`);
      if (min((m) => m.parteFrente) <= 0.5) fora.push(`${k}: ações em ${(100 * min((m) => m.parteFrente)).toFixed(0)}% da frente`);
      if (max((m) => m.generoMais6) > 0) fora.push(`${k}: ${max((m) => m.generoMais6)} minuto(s) do gênero com mais de 6`);
      if (max((m) => m.desertos) >= teto) fora.push(`${k}: ${(100 * max((m) => m.desertos)).toFixed(1)}% de deserto`);
    }
    // a demonstração: o gênero inteiro em sete minutos (já passa de 6 por minuto sem as ações); com elas, a mesma conta
    const demo = medir(S.partidaDeDemonstracao({ acoes: true }));
    const semAcoes = (() => { const g = S.partidaDeDemonstracao(); return medir({ ...g, regras: M.VERSAO_NOVA, config: { ...g.config, versao: M.VERSAO_NOVA } }); })();
    linhas.push(`| demonstração com ações (uma sessão de minutos) | ${demo.acoes} ações | ${demo.tipos} | ${demo.recusadas} | ${(100 * demo.parteFrente).toFixed(0)}% | ${demo.maxGenero} (sem as ações: ${semAcoes.maxGenero}) | ${demo.generoMais6} (sem as ações: ${semAcoes.generoMais6}) | (curta demais) | ${demo.maxMin} | ${demo.ruidosos} | ${demo.atras} | ${demo.c.torre_cai || 0} | ${demo.partida.fim || 'em curso'} |`);
    linhas.push('', fora.length ? `**Com as ações, fora da faixa escrita em alguma das oito sementes:** ${fora.join('; ')}.` : '**Com as ações:** os três perfis e o time dentro da faixa nas oito sementes.');
    linhas.push('', `A demonstração não entra na faixa do mês: ela mostra o gênero inteiro em sete minutos e, sem as ações, já tem ${semAcoes.generoMais6} minuto(s) com mais de 6 (o pior com ${semAcoes.maxGenero}). Com as ações, ${demo.recusadas ? `${demo.recusadas} ação(ões) recusada(s)` : 'nenhuma ação recusada'}, o gênero na frente ${demo.maxGenero <= semAcoes.maxGenero && demo.generoMais6 <= semAcoes.generoMais6 ? 'não fica mais denso' : 'fica mais denso'}, e as ações são ${(100 * demo.parteFrente).toFixed(0)}% da frente: ${demo.parteFrente > 0.5 ? 'mais' : 'menos'} da metade.`);
  }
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
  return { texto: linhas.join('\n'), res, cinco, tab };
}

// ---------------- principal ----------------
if (arg('documento')) {
  const d = densidade();
  const doc = M.documento() + '\n## Densidade e ritmo (gerado pela simulação, semente fixa)\n\n'
    + 'Faixa escrita: de 0 a 12 ondas e tropas vivas por rota (fora o cerco, que é contagem); nenhum minuto com mais de 6 lances; deserto (janelas de 10 min com alguém trabalhando, não descansando, sem nenhum lance de jogo) **até 25% para o time e até 40% para um herói sozinho** (decisão da direção, 01/12/2026, 15h50: a faixa honesta). Nenhum lance é inventado para fechar a faixa. "Lance de jogo" é todo lance fora de entrar, sair, descansar, trabalhar, sustentar (`trabalho_longo`, o eco do pedido), mana, dia e noite. O veredito é das oito sementes, não só da 7.\n\n'
    + 'Por que o herói sozinho tem faixa própria: o deserto do perfil de poucos commits grandes é o tempo em que ele lê, pensa e escreve sem commit, pedido, teste ou tarefa. Não há fato, e a partida não inventa lance; a tabela mostra o número verdadeiro (o pior das oito sementes).\n\n'
    + d.texto + '\n';
  fs.writeFileSync(path.join(RAIZ, 'docs/arena/PARTIDA.md'), doc);
  console.log('docs/arena/PARTIDA.md reescrito.');
  process.exit(0);
}
if (arg('densidade')) { console.log(densidade().texto); process.exit(0); }

let base;
if (arg('tocar')) {
  // uma gravação de fora (a da nossa partida, por exemplo): --versao, --roteiro (o roteiro da empresa) e --acoes (a fonte
  // declara as nossas ações) mudam só a configuração com que ela toca; a gravação no disco não muda
  const g0 = JSON.parse(fs.readFileSync(arg('tocar'), 'utf8'));
  const extra = { ...(arg('roteiro') ? { roteiro: true } : {}), ...(arg('acoes') ? { acoes: true } : {}) };
  const g1 = arg('versao') ? comV(g0) : g0;
  base = { g: { ...g1, config: { ...g1.config, ...extra } }, escala: 1 };
} else base = cenario(arg('cenario', 'dia'));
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
// os nomes do elenco, quando a gravação traz (o herói é chamado pelo nome; sem nome, pelo código, como sempre)
const { nome, papel, epiteto } = nomesDaGravacao(g, null);
const nomes = { nome, papel, epiteto };
if (!arg('contagem')) {
  console.log(`# ${g.simulacao ? 'SIMULAÇÃO' : 'dados reais'} · fonte ${g.fonte} · regras v${g.regras} · ${g.envelopes.length} eventos · ${lances.length} lances · reprise ${escala}:1`);
  if (base.nota) console.log(`# ${base.nota}`);
  console.log('# hora da empresa · relógio da reprise · lance');
  const porSeq = new Map(g.envelopes.map((e) => [e.seq, e]));
  for (const l of dentro) {
    const hash = arg('com-hash') && base.mapa && typeof l.causa === 'number' ? ` ‹${base.mapa[l.causa]} ${porSeq.get(l.causa)?.ev.tipo}›` : '';
    console.log(`${hhmmss(l.em, fuso)} · ${reprise(l.em, ini, escala)}  ${frase(l, nomes)}${hash}`);
  }
}
const c = contagem(dentro);
console.log(`\n# contagem por tipo (${dentro.length} lances${Number.isFinite(de) ? ', na janela' : ''}):`);
console.log(Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · '));
const faltam = M.LANCES.filter((t) => !c[t]);
console.log(`# tipos de lance que não apareceram: ${faltam.length ? faltam.join(', ') : 'nenhum'}`);
// as nossas ações, por tipo (a direção de 01/12/2026, 21h20)
const ca = {}; for (const l of dentro) if (l.tipo === 'acao') ca[l.acao] = (ca[l.acao] || 0) + 1;
if (Object.keys(ca).length) console.log(`# ações por tipo: ${M.TIPOS_ACAO.filter((t) => ca[t]).map((t) => `${t} ${ca[t]}`).join(' · ')}${M.TIPOS_ACAO.some((t) => !ca[t]) ? ` · sem: ${M.TIPOS_ACAO.filter((t) => !ca[t]).join(', ')}` : ''}`);
const r = M.retrato(partida);
console.log(`# fim: ${r.fim || 'em curso'} · torres caídas ${r.placar.torres} · placar ${JSON.stringify(r.placar)}`);
