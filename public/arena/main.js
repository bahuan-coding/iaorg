// IAORG Arena: o mapa na tela inteira. Este arquivo só monta as peças e roda o laço:
// terreno, água, floresta, construções, luz, câmera e minimapa vêm cada um do seu módulo; a partida vem de
// public/arena/partida/ e o que se mexe (heróis, tropas, Guardião, efeitos) vem do elenco, carregado por import().
//
// Parâmetros: ?modo=pesado (sombra fina a cada quadro, brilho, mais mata e partículas), ?hora=0..24
// (força a hora; sem ele, segue a hora da partida), ?cam=x,z,zoom (zoom 1 = mapa inteiro), ?foto=1 (esconde as
// dicas), ?info=1 (contadores).
// A partida (INTERFACES.md, seções 4 e 5): padrão, a partida de demonstração (partidaDeDemonstracao); ?fonte=dia, o dia comprimido;
// ?fonte=nossa, a nossa partida real, da pasta local (public/arena/local/nossa-partida/: fora do git e servida só
// nesta máquina; sem os arquivos, a página toca a demonstração); ou
// ?fonte=demo (o simulador antigo, de reserva); ?t=segundos (pula para esse instante da tela; na nossa partida
// aceita a hora real: ?t=21h46 ou ?t=01/12-15h35); ?vel=N (segundos
// da partida por segundo de tela; padrão 144, a escala do dia comprimido, com os trechos parados acelerados; com
// ?vel= a velocidade é fixa); ?semente=N (a mesma semente dá a mesma partida); ?manual=1 (o tempo só anda com
// __arena.passo(seg): o vídeo a passo fixo); ?movimento=reduzido (como prefers-reduced-motion); ?elenco=0 (sem
// o elenco: só o mapa e a partida no placar).
import * as THREE from 'three';
import { criarTerreno } from './terreno.js';
import { criarAgua } from './agua.js';
import { criarFloresta } from './floresta.js';
import { criarConstrucoes } from './construcoes.js';
import { criarRelevo } from './relevo.js';
import { criarMoldura } from './moldura.js';
import { criarLuz, criarBrilhos, horaDoRelogio } from './luz.js';
import { criarCamera } from './camera.js';
import { criarMinimapa } from './minimapa.js';
import { criarVida } from './vida.js';
import { tempo as tempoVento } from './modelos.js';
import { lod } from './lod.js';
import * as planta from './planta.js';

const q = new URLSearchParams(location.search);
const pesado = q.get('modo') === 'pesado';
const foto = q.has('foto');
const fonte = q.get('fonte') === 'demo' ? 'demo' : q.get('fonte') === 'nossa' ? 'nossa' : 'simulada';
const manual = q.get('manual') === '1';
// ?congelar=1 (o laboratório das ações, ?lab=acoes): a partida para no instante de ?t=; o relógio da tela anda (as
// cenas de prova se mexem sem que lance nenhum da gravação dispare por trás)
const congelar = q.get('congelar') === '1' || q.get('lab') === 'acoes';
// ?episodio=1 (só com ?fonte=nossa): o episódio do roteiro (roteiro-episodio-1.json, da pasta local). O relógio da tela
// segue os segmentos do roteiro: cada cena com a sua duração, e o salto de uma cena para a outra é um corte (a partida
// remonta pelo retrato, como no recomeço). Sem recomeço no fim: a última imagem fica.
const episodioPedido = fonte === 'nossa' && /^\d{1,2}$/.test(q.get('episodio') || '') ? q.get('episodio') : null;
const reduzido = q.get('movimento') === 'reduzido' || !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const arena = (window.__arena = { pronto: false, erro: null, info: {}, pesado, qualidade: pesado ? 'pesado' : 'leve', fonte, reduzido, planta });
lod.sempre = pesado;
document.body.classList.toggle('foto', foto);

// ---------- os encaixes (INTERFACES.md, seção 4) ----------
// aoQuadro(fn): fn(dt, t) a cada quadro (dt já com a câmera lenta); aoLance(fn): fn(lance) a cada lance da
// partida; aoQueda(fn): fn({ tipo: 'torre'|'nucleo', id, lado }) quando a queda começa na tela (uma por vez);
// aoReinicio(fn): a partida seguinte começou. Cada um devolve a função que desliga. Erro de quem escuta não
// derruba o motor: vai para o console uma vez por ouvinte.
const ouvintes = { quadro: new Set(), lance: new Set(), queda: new Set(), prequeda: new Set(), reinicio: new Set() };
const ligar = (k) => (fn) => { ouvintes[k].add(fn); return () => ouvintes[k].delete(fn); };
const jaFalhou = new WeakSet();
const avisar = (k, ...a) => { for (const fn of ouvintes[k]) { try { fn(...a); } catch (e) { if (!jaFalhou.has(fn)) { jaFalhou.add(fn); console.error(`arena.${k}: ${e.stack || e.message}`); } } } };
// aoPreQueda(fn): a mesma queda, 1,5 s antes (rodada 2: a câmera corta para a torre um instante antes de ela cair)
Object.assign(arena, { aoQuadro: ligar('quadro'), aoLance: ligar('lance'), aoQueda: ligar('queda'), aoPreQueda: ligar('prequeda'), aoReinicio: ligar('reinicio') });

const canvas = document.getElementById('arena');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: foto });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, pesado ? 2 : 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.info.autoReset = false; // contamos tudo o que um quadro desenha, sombra e pós-processamento inclusive

const cena = new THREE.Scene();
const camera = criarCamera(canvas);
const luz = criarLuz({ cena, renderer, pesado });
const carregando = document.getElementById('carregando');
const etapa = (t) => { if (carregando) carregando.querySelector('span').textContent = t; };

// ---------- o palco: o estado das construções que o motor desenha ----------
// As torres e os Núcleos na tela. A partida diz quando cada torre racha e cai; o palco mostra uma queda por vez
// (3,2 s entre uma e outra), de fora para dentro, na ordem dos lances, e a vida desce devagar até o número do
// lance, para os três níveis de dano (rachadura, fumaça, fogo) se verem. construcoes.js, vida.js e o minimapa
// leem `palco.estado` (o mesmo formato do simulador antigo).
function novoPalco() {
  return {
    estado: {
      tempo: 0, tropas: [], herois: [], disparos: [],
      torres: planta.TORRES.map((t) => ({ id: t.id, lado: t.lado, rota: t.rota, tier: t.tier, pos: t.pos, vida: 1, vidaAlvo: 1, vidaMax: 1, golpe: 0, escudo: 0, caida: false, caidaT: 0 })),
      nucleos: { nos: { caido: false, caidoT: 0 }, eles: { caido: false, caidoT: 0 } },
    },
    fila: [], proxQueda: 0,
    posTropa: () => ({ x: 0, z: 0, dx: 0, dz: 1 }),
  };
}
let palco = novoPalco();
const ESPACO_QUEDA = 3.2;
// (rodada 1 das ações) Na nossa partida (o episódio), torre só cai com aprovação (ROTEIRO.md, regra 11): o júri que
// fecha aprovado. O marco sem aprovação finca a pedra ao pé da torre e ela fica de pé, sem fogo.
const juriAprovado = new Set();
function palcoLance(l, silencioso) {
  const est = palco.estado;
  const episodio = fonte === 'nossa' && !!arena.nossa;
  if (l.tipo === 'acao' && l.acao === 'juri' && l.resultado === 'aprovado') juriAprovado.add(l.causa);
  if (l.tipo === 'torre_dano') { const t = est.torres.find((x) => x.id === l.torre); if (t) { t.vidaAlvo = Math.min(t.vidaAlvo, episodio ? Math.max(0.62, l.vida) : l.vida); if (silencioso) t.vida = t.vidaAlvo; } }
  if (l.tipo === 'torre_cai' && episodio && !juriAprovado.has(l.causa)) { const t = est.torres.find((x) => x.id === l.torre); if (t) t.marcos = (t.marcos || 0) + 1; return; }
  if (l.tipo === 'torre_cai') {
    const t = est.torres.find((x) => x.id === l.torre);
    if (t && silencioso) { t.caida = true; t.caidaT = est.tempo - 999; t.vida = t.vidaAlvo = 0; } else if (t) palco.fila.push({ tipo: 'torre', id: t.id, lado: t.lado });
  }
  // pressão (falha aberta há tempo) na nossa torre de fora da rota: o véu de runas; o abate a leva embora
  if (l.tipo === 'pressao' || (l.tipo === 'adversarias_abatidas' && l.pressao != null)) {
    const t = est.torres.find((x) => x.id === `nos-${l.rota}-1`); if (t) t.escudo = l.tipo === 'pressao' ? (l.nivel || 0) : l.pressao;
  }
  if (l.tipo === 'nucleo_cai') {
    const n = est.nucleos[l.lado];
    if (n && silencioso) { n.caido = true; n.caidoT = est.tempo - 999; } else if (n) palco.fila.push({ tipo: 'nucleo', id: `nucleo-${l.lado}`, lado: l.lado });
  }
}
function palcoPasso(dt) {
  const est = palco.estado;
  est.tempo += dt;
  for (const t of est.torres) { t.golpe = Math.max(0, t.golpe - dt * 1.5); if (!t.caida && t.vida > t.vidaAlvo) t.vida = Math.max(t.vidaAlvo, t.vida - dt * 0.14); }
  const AVISO = 1.5;
  if (palco.fila.length && !palco.fila[0].em && est.tempo >= palco.proxQueda - AVISO) { const qd = palco.fila[0]; qd.em = Math.max(palco.proxQueda, est.tempo + AVISO); avisar('prequeda', qd); }
  if (palco.fila.length && palco.fila[0].em && est.tempo >= palco.fila[0].em) {
    const qd = palco.fila.shift();
    if (qd.tipo === 'torre') { const t = est.torres.find((x) => x.id === qd.id); t.caida = true; t.caidaT = est.tempo; t.vida = t.vidaAlvo = 0; }
    else { const n = est.nucleos[qd.lado]; n.caido = true; n.caidoT = est.tempo; }
    palco.proxQueda = est.tempo + (qd.tipo === 'nucleo' ? 6 : ESPACO_QUEDA);
    avisar('queda', qd);
  }
}

// ---------- a partida: a fonte simulada tocada no relógio da tela ----------
// Lances de "calma" não seguram o ritmo: num trecho sem lance de jogo a tela acelera (até 8 vezes), para a partida
// inteira caber em poucos minutos sem pular nada; perto de um lance de jogo volta à velocidade normal.
const CALMOS = new Set(['heroi_trabalha', 'trabalho_longo', 'heroi_descansa', 'mana', 'dia', 'noite', 'habilidade', 'pausa', 'nivel', 'item', 'classe']);

// ---------- a nossa partida (?fonte=nossa): a gravação real e o elenco real, da pasta local ----------
// A pasta public/arena/local/ é ignorada pelo git e servida só nesta máquina (os repositórios são públicos): nada
// do que está nela vai para o código. Daqui saem só caminhos e nomes de campo. O elenco (elenco-real.json) casa com
// os heróis da gravação pelo nome; nome, tipo, papel e epíteto vão para a configuração da partida (o retrato e as
// frases os levam), e o resto (aparência, perfil, foto) fica em `arena.nossa`, para o elenco desenhar e a ficha
// mostrar. A linha do tempo, quando existe, diz que equipes cada invocação chamou (a cor da frente de cada uma).
const LOCAL = '/arena/local/nossa-partida/';
const ESCALA_NOSSA = 75; // 25 h de trabalho em ~8 min de tela: os trechos sem lance de jogo correm até 10 vezes mais (a reprise pula o que está parado)
const FOLGA_NOSSA = 10;
async function lerNossa(formato) {
  const ler = (f) => fetch(LOCAL + f, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const [g, e] = await Promise.all([ler('gravacao.json'), ler('elenco-real.json')]);
  if (!g || g.formato !== formato || !Array.isArray(g.envelopes) || !g.envelopes.length || !g.config || !e || !Array.isArray(e.herois)) return null;
  const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const achar = (h) => e.herois.find((x) => norm(x.nome) === norm(h.nome) || norm(x.id) === norm(h.quem) || (x.apelidos || []).some((a) => norm(a) === norm(h.nome) || norm(a) === norm(h.quem)));
  const elenco = { base: LOCAL, time: e.time && typeof e.time === 'object' ? e.time : null, herois: {}, equipesPorSeq: {} };
  const herois = (Array.isArray(g.config.herois) ? g.config.herois : []).map((h) => {
    const r = achar(h); if (!r) return h;
    elenco.herois[h.quem] = { ...r, quem: h.quem };
    const tipo = r.tipo === 'agente' || r.tipo === 'pessoa' ? r.tipo : null;
    return { ...h, nome: r.nome || h.nome, ...(tipo ? { tipo, agente: tipo === 'agente' } : {}), ...(r.papel ? { papel: r.papel } : {}), ...(r.epiteto ? { epiteto: r.epiteto } : {}) };
  });
  const grav = { ...g, config: { ...g.config, herois, ...(elenco.time ? { time: { nome: elenco.time.nome, marca: elenco.time.marca } } : {}) } };
  // as equipes de cada invocação (opcional): { seq do evento: { equipe: quantas } }
  const lt = await ler('linha-do-tempo.json');
  // o objetivo por extenso e os marcos (opcional: fatos.json; só o título e os títulos dos marcos saem daqui)
  const fatos = await ler('fatos.json');
  const curto = (t, n = 140) => (typeof t === 'string' ? t.trim().slice(0, n) : '');
  if (fatos?.objetivo && typeof fatos.objetivo === 'object') elenco.objetivo = { titulo: curto(fatos.objetivo.titulo), marcos: +fatos.objetivo.marcos || +g.config.objetivo?.marcos || 0, feitos: (Array.isArray(fatos.marcos) ? fatos.marcos : []).map((m) => curto(m?.titulo)).filter(Boolean), pendentes: (Array.isArray(fatos.objetivo.pendentes) ? fatos.objetivo.pendentes : []).map((m) => curto(m)).filter(Boolean) };
  else if (g.config.objetivo?.marcos) elenco.objetivo = { titulo: '', marcos: +g.config.objetivo.marcos || 0, feitos: [], pendentes: [] };
  for (const f of Array.isArray(lt?.fatos) ? lt.fatos : []) if (f && f.tipo === 'invocacao' && f.seq != null && f.equipes && typeof f.equipes === 'object') elenco.equipesPorSeq[f.seq] = f.equipes;
  return { grav, elenco };
}

// o episódio (opcional): os segmentos (de, ate em segundos de tela; m0, m1 em ms da partida) e o resto do roteiro, que o
// elenco lê (cartões, falas, placas, planos). Só caminhos e nomes de campo saem daqui; o texto fica na pasta local.
async function lerEpisodio(n) {
  const j = await fetch(`${LOCAL}roteiro-episodio-${n}.json`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!j || j.formato !== 'iaorg-arena-episodio' || !Array.isArray(j.segmentos)) return null;
  const segs = j.segmentos.filter((s) => s && [s.de, s.ate, s.m0, s.m1].every(Number.isFinite) && s.ate > s.de && s.m1 >= s.m0).sort((a, b) => a.de - b.de);
  if (!segs.length) return null;
  // os saltos: o começo de um segmento cuja hora não continua a do anterior (para frente ou para trás)
  const saltos = segs.slice(1).filter((s, i) => Math.abs(s.m0 - segs[i].m1) > 1).map((s) => s.de);
  // a hora de cada instante procura depois do último salto para trás (a abertura fria mostra um instante de mais tarde)
  const iVolta = segs.reduce((k, s, i) => (i && s.m0 < segs[i - 1].m1 - 1 ? i : k), 0);
  return { ...j, segmentos: segs, saltos, depois: segs.slice(iVolta), duracao: Number.isFinite(+j.duracao) ? +j.duracao : segs.at(-1).ate };
}
const naHoraDoEpisodio = (ep, t) => {
  const S = ep.segmentos; let s = S[0];
  for (const x of S) { if (x.de <= t + 1e-9) s = x; else break; }
  const k = Math.max(0, Math.min(1, (t - s.de) / (s.ate - s.de)));
  return s.m0 + (s.m1 - s.m0) * k;
};

async function criarPartida() {
  const P = await import('./partida/index.js');
  const F = await import('./partida/fonte-simulada.js');
  const T = await import('./partida/texto.js');
  const nossa = fonte === 'nossa' ? await lerNossa(P.FORMATO || 'iaorg-arena-gravacao') : null;
  arena.nossa = nossa ? nossa.elenco : null;
  const ep = nossa && episodioPedido ? await lerEpisodio(episodioPedido) : null;
  arena.episodio = ep ? { n: +episodioPedido, roteiro: ep } : null;
  if (fonte === 'nossa' && !nossa) arena.fonte = 'simulada'; // sem a pasta local: a demonstração, como antes
  // A partida que a página toca: a de demonstração da equipe da partida (várias ondas por rota, o Guardião, o
  // mensageiro e o Núcleo caindo de dia), quando existe; ?fonte=dia toca o dia comprimido (a da rodada 1).
  const demo = !nossa && q.get('fonte') !== 'dia' && q.get('perfil') !== 'dia' && typeof F.partidaDeDemonstracao === 'function';
  const velBase = +q.get('vel') || (nossa ? ESCALA_NOSSA : demo ? F.ESCALA_DEMONSTRACAO || 1 : F.ESCALA_DIA_COMPRIMIDO);
  const fixa = q.has('vel');
  const montar = (semente) => {
    const grav = nossa ? nossa.grav : demo ? F.partidaDeDemonstracao() : F.diaComprimido({ semente });
    const env = grav.envelopes;
    const t0 = env[0].em - 3000;
    const { lances } = P.tocar(grav, env.at(-1).em + 6 * 3600_000);
    const fimL = lances.find((l) => l.tipo === 'partida_fim');
    const fimM = fimL ? fimL.em : env.at(-1).em;
    const vivos = lances.filter((l) => !CALMOS.has(l.tipo)).map((l) => l.em);
    // tabela: segundo de tela (a cada 0,1) → instante da partida (ms). Determinística: a mesma semente, a mesma tabela.
    const tab = [t0];
    let m = t0, j = 0;
    while (m < fimM + 2000 && tab.length < 200_000) {
      while (j < vivos.length && vivos[j] <= m) j++;
      const prox = j < vivos.length ? vivos[j] : fimM;
      const folga = (prox - m) / 1000 / velBase; // segundos de tela até o próximo lance de jogo
      const k = fixa ? 1 : Math.max(1, Math.min(nossa ? FOLGA_NOSSA : 8, folga / 2.5));
      m += 0.1 * velBase * 1000 * k; tab.push(m);
    }
    // no episódio a tabela sai dos segmentos (a mesma conta de naHoraDoEpisodio, a cada 0,1 s de tela)
    if (ep) { tab.length = 0; for (let i = 0, n = Math.ceil(ep.duracao / 0.1) + 2; i <= n; i++) tab.push(naHoraDoEpisodio(ep, i * 0.1)); }
    const nomes = Object.fromEntries((grav.config.herois || []).filter((h) => h.nome).map((h) => [h.quem, h.nome]));
    return { semente, grav, env, t0, fimM, tab, nomes, lances, i: 0, partida: P.novaPartida({ ...grav.config, versao: grav.regras, simulacao: nossa ? !!(grav.simulacao || grav.config.simulacao) : true }), fimTela: null, total: lances.length };
  };
  const emTela = (D, t) => {
    if (ep) return naHoraDoEpisodio(ep, t); // (exato: entre dois segmentos a tabela faria uma rampa pelo salto)
    const f = t / 0.1, i = Math.floor(f);
    if (i >= D.tab.length - 1) return D.tab.at(-1) + (t - (D.tab.length - 1) * 0.1) * velBase * 1000;
    return D.tab[i] + (D.tab[i + 1] - D.tab[i]) * (f - i);
  };
  let D = montar(+q.get('semente') || 5);
  let tTela = 0, ret = null, aceleracao = 1;
  const recentes = []; // os últimos lances (para o registro da tela)
  const andar = (ate, silencioso) => {
    const novos = [];
    while (D.i < D.env.length && D.env[D.i].em <= ate) novos.push(...P.aplicar(D.partida, D.env[D.i++]));
    novos.push(...P.avancar(D.partida, ate));
    for (const l of novos) {
      palcoLance(l, silencioso);
      recentes.push(l); if (recentes.length > 60) recentes.shift();
      if (!silencioso) avisar('lance', l);
    }
    ret = P.retrato(D.partida);
  };
  return {
    P, T,
    get retrato() { return ret; },
    get recentes() { return recentes; },
    get tTela() { return tTela; },
    get aceleracao() { return aceleracao; },
    get vel() { return velBase; },
    get semente() { return D.semente; },
    get nomes() { return D.nomes; },
    get gravacao() { return D.grav; },
    /** O segundo de tela em que o n-ésimo lance do tipo acontece (para as fotos e o vídeo irem ao instante certo). */
    quando(tipo, n = 0) { const l = D.lances.filter((x) => x.tipo === tipo)[n]; if (!l) return null; const i = D.tab.findIndex((m) => m >= l.em); return i < 0 ? null : +(i * 0.1).toFixed(1); },
    get demo() { return demo; },
    get nossa() { return !!nossa; },
    /** Todos os lances da partida que está tocando (a ficha conta o que cada herói fez até agora). */
    get lances() { return D.lances; },
    /** O segundo de tela de um instante da partida (ms). */
    telaDe(em) {
      if (ep) { for (const s of ep.depois) if (em <= s.m1) return +(em <= s.m0 ? s.de : s.de + (s.ate - s.de) * (em - s.m0) / Math.max(1, s.m1 - s.m0)).toFixed(1); return null; }
      const i = D.tab.findIndex((m) => m >= em); return i < 0 ? null : +(i * 0.1).toFixed(1);
    },
    /** O fuso da partida, em minutos (a hora que a tela mostra é a de quem trabalhou). */
    get fuso() { return Number.isFinite(+D.grav.config?.fuso) ? +D.grav.config.fuso : -180; },
    /**
     * ?t= em segundos de tela (`t=120`) ou, na partida com hora real, a hora do relógio: `t=21h46`, `t=21:46:13`
     * ou, com o dia, `t=01/12-15h35`. Sem o dia, vale a primeira vez que essa hora acontece na partida.
     */
    telaDoParametro(txt) {
      if (txt == null || txt === '') return 0;
      if (/^[\d.]+$/.test(txt)) return +txt || 0;
      const m = /^(?:(\d{1,2})\/(\d{1,2})[\s,_T-]*)?(\d{1,2})[h:](\d{2})(?::(\d{2}))?$/.exec(String(txt).trim());
      if (!m) return 0;
      const fuso = this.fuso * 60_000, ini = new Date(D.t0 + fuso);
      let em = Date.UTC(ini.getUTCFullYear(), m[2] ? +m[2] - 1 : ini.getUTCMonth(), m[1] ? +m[1] : ini.getUTCDate(), +m[3], +m[4], +(m[5] || 0)) - fuso;
      if (!m[1]) while (em < D.t0) em += 86_400_000;
      const i = D.tab.findIndex((x) => x >= em);
      return i < 0 ? (D.tab.length - 1) * 0.1 : Math.max(0, i * 0.1 - 0.1);
    },
    get fim() { return D.partida.fim; },
    get t0() { return D.t0; },
    /** Pula para o instante t (segundos de tela) sem tocar os lances: o elenco monta a cena pelo retrato. */
    pular(t) { tTela = Math.max(0, t); andar(emTela(D, tTela), true); },
    passo(dt) {
      // o episódio: o passo que cruza um salto do roteiro é um corte; quem chama remonta o palco e chama recomecar()
      if (ep && dt > 0 && ep.saltos.some((x) => x > tTela + 1e-9 && x <= tTela + dt + 1e-9)) { tTela += dt; aceleracao = 1; return 'salto'; }
      const antes = emTela(D, tTela);
      tTela += dt;
      const ate = emTela(D, tTela);
      aceleracao = dt > 0 ? (ate - antes) / 1000 / dt / velBase : 1;
      andar(ate, false);
      // a partida acabou e a última queda já passou: a partida seguinte começa. A nossa partida (real) não tem
      // fim de jogo: acaba no último fato gravado, e 14 s depois toca de novo, do começo.
      const acabou = !ep && (D.partida.fim || (nossa && D.i >= D.env.length && ate >= D.fimM));
      if (acabou && !palco.fila.length) { if (D.fimTela == null) D.fimTela = tTela; if (tTela - D.fimTela > 14) return 'reinicio'; }
      return null;
    },
    reiniciar() { D = montar(nossa ? D.semente : D.semente + 1); tTela = 0; recentes.length = 0; andar(D.t0, true); },
    /** O corte do episódio: a mesma partida montada de novo e tocada em silêncio até o instante da tela atual. */
    recomecar() { D = montar(D.semente); recentes.length = 0; andar(emTela(D, tTela), true); },
    get episodio() { return ep; },
  };
}

async function montar() {
  etapa('Erguendo o terreno');
  await new Promise((ok) => setTimeout(ok, 0));
  const terreno = criarTerreno({ pesado });
  cena.add(terreno.malha, criarMoldura(terreno.campos));
  const agua = criarAgua(terreno);
  cena.add(agua.malha);
  etapa('Plantando a selva e erguendo as torres');
  const [floresta, construcoes, relevo] = await Promise.all([
    criarFloresta({ campos: terreno.campos, altura: terreno.altura, pesado }),
    criarConstrucoes({ campos: terreno.campos, altura: terreno.altura, pesado }),
    criarRelevo({ campos: terreno.campos, altura: terreno.altura }),
  ]);
  cena.add(floresta.grupo, construcoes.grupo, relevo.grupo);
  // (Rodada 7: um véu de névoa nos cantos do quadro, para dar foco, foi tentado e tirado: na medida ele não
  // aumentou o desvio entre células (0,071 para 0,072 na j5) e tirou contraste e detalhe do quadro todo.)
  const brilhos = criarBrilhos(construcoes.luzes);
  cena.add(brilhos.objeto);
  construcoes.aoApagarLuz = brilhos.apagar; // a torre que cai apaga o seu farol
  // retrato das luzes acesas, para a partida seguinte reacender os faróis das torres que caíram
  const luzesAcesas = [];
  brilhos.objeto.traverse((o) => { if (o.geometry?.attributes?.tam) luzesAcesas.push([o.geometry.attributes.tam, Float32Array.from(o.geometry.attributes.tam.array)]); if (o.isInstancedMesh) luzesAcesas.push([o.instanceMatrix, Float32Array.from(o.instanceMatrix.array)]); });
  const reacender = () => { for (const [a, orig] of luzesAcesas) { a.array.set(orig); a.needsUpdate = true; } };

  etapa('Chamando os heróis');
  let sim = null, unidades = null, partida = null;
  if (fonte === 'demo') {
    // reserva: o simulador antigo, que inventa a vida do mapa (sem partida, sem elenco)
    const [{ criarSimulador }, { criarUnidades }] = await Promise.all([import('./simulador.js'), import('./unidades.js')]);
    sim = criarSimulador({});
    const adiantar = +q.get('adiantar') || 0;
    if (adiantar) sim.adiantar(adiantar);
    unidades = await criarUnidades({ cena, altura: terreno.altura, sim, construcoes, pesado, camera: camera.cam });
  } else {
    partida = await criarPartida();
    // a marca na tela diz de onde vem a partida: SIMULAÇÃO ou, na nossa partida, DADOS REAIS
    const marcaSim = document.getElementById('marcaSim');
    if (marcaSim && partida.nossa) { marcaSim.textContent = 'DADOS REAIS'; marcaSim.classList.add('reais'); marcaSim.setAttribute('aria-label', 'Partida com dados reais'); }
    partida.pular(partida.telaDoParametro(q.get('t')));
    palco.estado.tempo = 0;
    for (const t of palco.estado.torres) if (t.caida) t.caidaT = -999;
  }
  const estado = () => (sim ? sim.estado : palco.estado);
  const fonteCena = { get estado() { return estado(); }, posTropa: (tp) => (sim ? sim.posTropa(tp) : palco.posTropa(tp)) };
  // vida.js solta fumaça das ruínas por 90 s depois da queda; com a partida derrubando onze torres, o lado deles
  // virava uma névoa branca (e clara demais à noite). Para vida.js a queda parece 78 s mais velha: 12 s de fumaça.
  const fonteVida = { get estado() { const e = estado(); if (sim) return e; return { tempo: e.tempo, torres: e.torres.map((t) => (t.caida ? { ...t, caidaT: (t.caidaT || 0) - 78 } : t)) }; } };
  const vida = criarVida({ cena, campos: terreno.campos, altura: terreno.altura, construcoes, sim: fonteVida, pesado });
  const mini = criarMinimapa({ campos: terreno.campos, arvores: floresta.arvores, sim: fonteCena, construcoes, camera });

  // pós-processamento só no modo pesado: brilho onde há emissão (fonte, Núcleo, disparos, lampiões)
  let composer = null;
  if (pesado) {
    const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all([
      import('three/addons/postprocessing/EffectComposer.js'), import('three/addons/postprocessing/RenderPass.js'),
      import('three/addons/postprocessing/UnrealBloomPass.js'), import('three/addons/postprocessing/OutputPass.js'),
    ]);
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(cena, camera.cam));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.55, 0.5, 0.86));
    composer.addPass(new OutputPass());
  }

  function redimensionar() {
    const w = innerWidth, h = innerHeight;
    const mini0 = document.querySelector('.mini'), topo0 = document.querySelector('.topo');
    camera.margens({ esq: mini0 ? mini0.offsetWidth + 12 : 0, base: mini0 ? mini0.offsetHeight + 12 : 0, topo: topo0 ? topo0.offsetHeight : 0 });
    renderer.setSize(w, h, false); camera.redimensionar(w, h); composer?.setSize(w, h); mini.redimensionar();
  }
  redimensionar();
  addEventListener('resize', redimensionar);
  const pc = (q.get('cam') || '').split(',').map(Number);
  const camFixa = pc.length >= 2 && pc.every((n) => !Number.isNaN(n));
  if (camFixa) camera.irPara(pc[0], pc[1], pc[2] || 1, true);
  else if (partida) camera.irPara(-38, 38, 2.9, true); // a vista de luta (o diretor do elenco leva ao lance)
  else camera.irPara(0, 0, 1, true);
  arena.camFixa = camFixa;

  const horaFixa = q.get('hora');
  const horaDaPartida = () => { const r = partida?.retrato?.relogio; return r ? r.hora + r.minuto / 60 : null; };
  let horaAplicada = horaFixa != null ? horaDoRelogio(horaFixa) : horaDaPartida() ?? horaDoRelogio();
  // no episódio, a noite de transmissão: a mesma noite (cor, lua, lampiões), com mais exposição e mais céu, para o
  // que acontece de noite se ler na tela (fora do episódio, a luz é a de sempre)
  const aplicarLuz = (h) => {
    luz.aplicarHora(h);
    if (!arena.episodio) return;
    const n = luz.estado.noite || 0;
    renderer.toneMappingExposure *= 1 + 0.38 * n;
    luz.hemi.intensity *= 1 + 0.55 * n;
  };
  aplicarLuz(horaAplicada);
  let ultimaHora = performance.now();

  // barra do topo: relógio da partida, torres de pé de cada lado, sol ou lua da hora do mapa
  const relogio = document.getElementById('relogio'), placarNos = document.getElementById('torresNos'), placarEles = document.getElementById('torresEles'), ceu = document.getElementById('ceu');
  const hud = () => {
    const est = estado();
    let dataReal = '';
    if (partida?.nossa && partida.retrato) {
      // a nossa partida: a hora real de quem trabalhou (a reprise corre comprimida; o relógio mostra quando foi)
      const d = new Date(partida.retrato.relogio.agora + partida.fuso * 60_000), dois = (n) => String(n).padStart(2, '0');
      relogio.textContent = `${dois(d.getUTCHours())}h${dois(d.getUTCMinutes())}`;
      dataReal = `${dois(d.getUTCDate())}/${dois(d.getUTCMonth() + 1)} `;
    } else if (partida?.retrato) {
      const d = Math.max(0, Math.floor(partida.retrato.relogio.decorrido / 1000)), hh = Math.floor(d / 3600), mm = Math.floor((d % 3600) / 60);
      relogio.textContent = `${hh}h${String(mm).padStart(2, '0')}`;
    } else { const s = Math.floor(est.tempo); relogio.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
    placarNos.textContent = est.torres.filter((t) => t.lado === 'nos' && !t.caida).length;
    placarEles.textContent = est.torres.filter((t) => t.lado === 'eles' && !t.caida).length;
    const h = luz.estado.hora;
    ceu.textContent = dataReal ? `${dataReal}${luz.estado.noite > 0.5 ? '☾' : '☀'}  ×${Math.round(partida.vel * partida.aceleracao)}`
      : `${luz.estado.noite > 0.5 ? '☾' : '☀'} ${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}${partida ? `  ×${Math.round(partida.vel * partida.aceleracao)}` : ''}`;
  };

  // tremor da câmera (a queda do Guardião, a torre que desaba): some em `seg`; o movimento reduzido não tem
  let tremorAmp = 0, tremorAte = 0, tremorDur = 1;
  arena.tremer = (amp, seg) => { if (reduzido) return; const agora = arena.relogio.tela; if (agora < tremorAte && tremorAmp * (tremorAte - agora) / tremorDur > amp) return; tremorAmp = amp; tremorDur = seg; tremorAte = agora + seg; };
  const aplicarTremor = () => {
    const agora = arena.relogio.tela; if (agora >= tremorAte) return;
    const k = (tremorAte - agora) / tremorDur, a = tremorAmp * k * k * camera.distancia / 90;
    camera.cam.position.x += Math.sin(agora * 57) * a; camera.cam.position.y += Math.sin(agora * 43 + 1) * a * 0.6; camera.cam.position.z += Math.sin(agora * 37 + 2) * a;
    camera.cam.updateMatrixWorld();
  };

  // câmera lenta (a suprema pede um instante; o movimento reduzido não tem)
  let lento = 1, lentoAte = 0;
  arena.cameraLenta = (fator, seg) => { if (reduzido || arena.episodio) return; lento = fator; lentoAte = arena.relogio.tela + seg; };

  // distância focal em pixels: o nível de detalhe (lod.js) troca pela altura na tela, não pela distância pura
  const focal = () => innerHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.cam.fov) / 2));
  const alvoVazio = new THREE.WebGLRenderTarget(1, 1);
  const camVazia = new THREE.PerspectiveCamera(10, 1, 1, 2); camVazia.position.set(0, 5000, 0); camVazia.lookAt(0, 6000, 0); camVazia.updateMatrixWorld();
  const relogioT = new THREE.Clock();
  let t = 0, tTelaVisual = 0, quadros = 0, acumHud = 1, fpsN = 0, fpsT = performance.now(), dtManual = 0;
  const info = arena.info;
  arena.relogio = {
    get tela() { return tTelaVisual; },
    get partida() { return partida ? partida.tTela : tTelaVisual; },
    get agora() { return partida?.retrato?.relogio.agora ?? null; },
    get decorrido() { return partida?.retrato?.relogio.decorrido ?? null; },
    get vel() { return partida ? partida.vel * partida.aceleracao : 1; },
    get semente() { return partida?.semente ?? null; },
  };
  arena.retrato = () => partida?.retrato || null;
  arena.recentes = () => partida?.recentes || [];
  // a frase do lance com o nome de exibição e o título da classe de cada herói (texto.js), nunca o código
  let opcoesNome = null, gravNome = null;
  const nomesAgora = () => { const g = partida?.gravacao; if (g !== gravNome) { gravNome = g; opcoesNome = g ? partida.T.nomesDaGravacao(g, () => partida.retrato) : null; } return opcoesNome; };
  arena.frase = (l) => partida?.T.frase(l, nomesAgora()) ?? '';
  arena.nomeDoHeroi = (id, comTitulo = true) => partida?.T.nomeDoHeroi(id, nomesAgora(), comTitulo) ?? String(id);
  arena.tituloDaClasse = (id) => partida?.T.tituloDaClasse(id) ?? id;
  /** O nome de exibição do herói (a configuração da partida), nunca o código: 'Ana', não 'h-ana'. */
  arena.nomeDe = (id) => partida?.nomes?.[id] ?? null;
  arena.lance = (l) => avisar('lance', l);
  arena.alturaEm = (x, z) => terreno.altura(x, z);
  arena.palco = () => palco;
  arena.quando = (tipo, n) => partida?.quando(tipo, n) ?? null;
  /** Todos os lances da partida que está tocando, e o segundo de tela de um instante dela (ms). */
  arena.lances = () => partida?.lances || [];
  /** A gravação que está tocando (o elenco procura o envelope da causa de um lance: o código de uma auditoria). */
  arena.gravacao = () => partida?.gravacao || null;
  arena.telaDe = (em) => partida?.telaDe(em) ?? null;
  /** O fuso da partida (minutos) e o salto para um instante da tela (a ficha e as provas usam). */
  arena.fuso = () => partida?.fuso ?? -180;

  function passoDoTempo(dtReal) {
    const dt = dtReal * (tTelaVisual < lentoAte ? lento : 1);
    tTelaVisual += dt;
    if (partida) {
      const r = partida.passo(congelar ? 0 : dt);
      if (r === 'reinicio' || r === 'salto') {
        palco = novoPalco(); construcoes.reiniciar?.(); reacender();
        if (r === 'salto') partida.recomecar(); else partida.reiniciar();
        palco.estado.tempo = tTelaVisual; for (const t2 of palco.estado.torres) if (t2.caida) t2.caidaT = -999;
        avisar('reinicio', partida.retrato);
      }
      palcoPasso(dt);
      if (horaFixa == null) { const h = horaDaPartida(); if (h != null && Math.abs(h - horaAplicada) > 0.04 && performance.now() - ultimaHora > 120) { aplicarLuz(h); horaAplicada = h; ultimaHora = performance.now(); } }
    } else {
      sim.passo(dt);
      if (horaFixa == null && performance.now() - ultimaHora > 60_000) { luz.aplicarHora(horaDoRelogio()); ultimaHora = performance.now(); }
    }
    return dt;
  }

  function laco() {
    requestAnimationFrame(laco);
    let dtReal = Math.min(relogioT.getDelta(), 0.1);
    // relógio manual: depois dos três primeiros quadros, só desenha quando __arena.passo pede (por software cada
    // quadro custa segundos; desenhar à toa entre um pedido e outro triplicava o tempo do vídeo)
    if (manual && quadros >= 3 && !esperaQuadro) return;
    if (manual) { dtReal = dtManual; dtManual = 0; }
    const dt = passoDoTempo(dtReal);
    t += dt;
    tempoVento.value = t;
    // o episódio: a câmera do plano deste quadro antes de tudo o que olha a câmera (elenco/episodio.js)
    arena.cameraDoEpisodio?.(dt);
    camera.atualizar(manual ? (dt || 1 / 60) : dtReal, terreno.altura);
    aplicarTremor();
    luz.ajustarNevoa(camera.distancia);
    terreno.uLonge.value = Math.min(1, Math.max(0, (2.2 - camera.zoom) / 1.2));
    terreno.uNoite.value = luz.estado.noite;
    agua.atualizar(t, luz.estado);
    construcoes.atualizar(t, estado(), luz.estado.noite);
    unidades?.atualizar(dt, t);
    avisar('quadro', dt, t);
    // o episódio põe a câmera do plano dentro de avisar('quadro'): o quadro desenhado já é o do plano novo (sem isto,
    // o primeiro quadro de cada corte mostrava ainda o plano anterior); o tremor e a névoa vão por cima de novo
    if (arena.episodio) { camera.atualizar(0, terreno.altura); aplicarTremor(); luz.ajustarNevoa(camera.distancia); terreno.uLonge.value = Math.min(1, Math.max(0, (2.2 - camera.zoom) / 1.2)); }
    vida.atualizar(dt, t, luz, camera.distancia);
    brilhos.mat.uniforms.uNoite.value = luz.estado.noite; brilhos.pocaMat.opacity = luz.estado.noite * 0.55; brilhos.pocaDiaMat.opacity = (1 - luz.estado.noite) * 0.45; brilhos.mat.uniforms.uTempo.value = t; brilhos.mat.uniforms.uEscala.value = innerHeight * 0.9;
    renderer.info.reset();
    if (!pesado && renderer.shadowMap.needsUpdate) {
      // Quadro só de sombra (modo leve): refazer o mapa de sombra junto com o desenho normal dobrava o quadro
      // (1,1 milhão de triângulos na rodada 1). Neste quadro a câmera de verdade não desenha nada: uma câmera
      // vazia, virada para o céu, desenha num alvo de 1×1 e só a passada de sombra trabalha. A tela continua
      // mostrando o quadro anterior; no quadro seguinte o desenho normal já usa a sombra nova.
      lod.atualizar(camera.cam, focal(), 'sombra'); // a vegetação faz sombra pela silhueta de longe (lod.js)
      renderer.setRenderTarget(alvoVazio); renderer.render(cena, camVazia); renderer.setRenderTarget(null);
      const ri = renderer.info.render;
      info.chamadasComSombra = ri.calls; info.triangulosComSombra = ri.triangles;
      if (!manual) return;
      renderer.info.reset(); // no relógio manual cada passo desenha o quadro inteiro (o vídeo não pode repetir um quadro)
    }
    lod.atualizar(camera.cam, focal());
    if (composer) composer.render(dt); else renderer.render(cena, camera.cam);
    const ri = renderer.info.render;
    info.chamadas = ri.calls; info.triangulos = ri.triangles; info.geometrias = renderer.info.memory.geometries; info.texturas = renderer.info.memory.textures;
    if (pesado) { info.chamadasComSombra = ri.calls; info.triangulosComSombra = ri.triangles; }
    info.zoom = +camera.zoom.toFixed(2); info.distMax = Math.round(camera.distMax); info.alvo = [+camera.alvo.x.toFixed(1), +camera.alvo.z.toFixed(1)];
    mini.desenhar();
    acumHud += manual ? 1 : dtReal || 1 / 30; if (acumHud > 0.25) { hud(); acumHud = 0; }
    fpsN++; if (performance.now() - fpsT > 2000) { info.fps = +(fpsN * 1000 / (performance.now() - fpsT)).toFixed(1); fpsN = 0; fpsT = performance.now(); }
    if (++quadros === 3) { arena.pronto = true; carregando?.remove(); }
    if (q.has('info') && quadros % 15 === 0) document.getElementById('info').textContent = `${info.chamadas} chamadas · ${(info.triangulos / 1000).toFixed(0)} mil triângulos · zoom ${info.zoom}`;
    if (esperaQuadro) { const ok = esperaQuadro; esperaQuadro = null; ok(); }
  }
  // relógio manual: anda `seg` segundos de tela em passos de no máximo 1/30 e resolve depois de desenhar o quadro
  let esperaQuadro = null;
  arena.passo = (seg = 1 / 12) => new Promise((ok) => {
    const n = Math.max(1, Math.ceil(seg * 30 - 1e-6)), d = seg / n;
    const anda = () => { const dt = passoDoTempo(d); t += dt; construcoes.atualizar(t, estado(), luz.estado.noite); avisar('quadro', dt, t); camera.atualizar(d, terreno.altura); };
    for (let k = 0; k < n - 1; k++) anda();
    // (episódio) o último passo que cruza um corte do roteiro anda aqui, e o quadro desenha sem andar mais: a partida
    // remontada no corte cria os heróis em promessas, que acabam antes do desenho. Sem isto, no quadro do corte faltava
    // o herói do plano novo (o dono, em 1:58,0): ele só aparecia no quadro seguinte.
    const ep = partida?.episodio, tt = partida?.tTela;
    if (ep && tt != null && ep.saltos.some((x) => x > tt + 1e-9 && x <= tt + d + 1e-9)) { anda(); dtManual = 0; } else dtManual = d;
    esperaQuadro = ok;
  });
  // para conferir o orçamento: triângulos por grupo de objetos (o que pesa mais primeiro)
  // (sem sombra, só o que a câmera desenha: o que está fora do campo de visão não conta, como no quadro)
  const fr = new THREE.Frustum(), mv = new THREE.Matrix4();
  arena.contar = (soSombra = false) => {
    const por = {};
    if (soSombra) lod.atualizar(camera.cam, focal(), 'sombra');
    mv.multiplyMatrices(camera.cam.projectionMatrix, camera.cam.matrixWorldInverse); fr.setFromProjectionMatrix(mv);
    cena.traverse((o) => {
      if (!o.isMesh || !o.visible) return;
      if (soSombra && !o.castShadow) return;
      let pai = o.parent; while (pai) { if (!pai.visible) return; pai = pai.parent; }
      if (!soSombra && o.frustumCulled && !fr.intersectsObject(o)) return;
      const geo = o.geometry, tri = (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
      const n = o.isInstancedMesh ? o.count : 1, k = (o.parent?.name || o.name || o.type) + (o.name === 'longe' ? '(L)' : '');
      por[k] = (por[k] || 0) + tri * n;
    });
    if (soSombra) lod.atualizar(camera.cam, focal());
    const total = Object.values(por).reduce((a, b) => a + b, 0);
    return `total ${Math.round(total / 1000)}k · ` + Object.entries(por).sort((a, b) => b[1] - a[1]).slice(0, 28).map(([k, v]) => `${k}:${Math.round(v / 1000)}k`).join(' ');
  };
  Object.assign(arena, { sim, camera, renderer, cena, luz, terreno, lod, construcoes, mini, brilhos });

  // o elenco: tudo o que se mexe. Carregado por import(); sem a pasta, a página segue com o mapa e o placar.
  document.body.classList.toggle('episodio', !!arena.episodio);
  if (partida && q.get('elenco') !== '0') {
    etapa('Chamando o elenco');
    try {
      const m = await import('./elenco/index.js');
      arena.elenco = await m.instalar(arena);
      // (júri da rodada 1 do episódio) a página aberta num corte, o começo de cada trecho do vídeo, monta a partida como o
      // corte que a gravação faz no meio de um trecho: sem isto, os heróis que acabavam de carregar antes das ações se
      // instalarem ficavam no lugar da rota e corriam pelo mapa até o lugar fixo (a direção cruzava o mapa em 0:37)
      if (arena.episodio && partida) { palco = novoPalco(); construcoes.reiniciar?.(); reacender(); partida.recomecar(); palco.estado.tempo = tTelaVisual; for (const t2 of palco.estado.torres) if (t2.caida) t2.caidaT = -999; avisar('reinicio', partida.retrato); }
    } catch (e) { arena.elenco = null; if (!/Failed to fetch|Cannot find|404/.test(e.message)) console.error(`elenco: ${e.stack || e.message}`); }
  }
  // o som: mudo até o primeiro toque de quem assiste (e sempre mudo nas fotos); sem a pasta, a página segue
  if (partida && q.get('som') !== '0') import('./som/index.js').then((m) => { arena.som = m.instalar(arena); botaoDoSom(); }).catch(() => { arena.som = null; });
  // o botão do som (no canto de cima, à direita): diz o estado e liga ou desliga; sem áudio no navegador, fica escondido
  function botaoDoSom() {
    const b = document.getElementById('somBotao'), S = arena.som;
    if (!b || !S || foto || S.estado === 'sem-audio' || S.estado === 'falhou') return;
    const pintar = () => { const on = !S.mudo; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Som ligado' : 'Som desligado'; b.title = on ? 'Desligar o som' : 'Ligar o som'; };
    b.hidden = false; pintar();
    b.addEventListener('click', (e) => { e.stopPropagation(); S.alternar(); pintar(); });
  }
  laco();
}

montar().catch((e) => { arena.erro = e.message; console.error(e); etapa(`Falhou: ${e.message}`); });
