// O som da Arena na página: instalar(arena) liga a trilha e os sons dos lances ao motor da página
// (docs/arena/INTERFACES.md, seção 4) e devolve o controle { ligar, desligar, alternar, volume, estado, descartar }.
// Ninguém liga isto ainda: a equipe do elenco encaixa depois, com `import('./som/index.js')` em main.js.
//
// Regras (docs/arena/equipes/som.md):
// - Nada toca antes do primeiro toque de quem assiste (clique, toque ou tecla): o navegador nem cria o áudio antes.
// - Respeita o mudo: a escolha fica só na memória da página (nada é guardado no navegador); ?som=0 cala a sessão.
// - Aba escondida: o áudio para (uso de processador perto de zero) e volta quando a aba volta.
// - Nunca quebra a página: sem AudioContext, sem AudioWorklet ou com qualquer erro, a Arena segue muda.
// - Nenhuma informação existe só no som: cada som tem um lance que a tela já mostra.
//
// O motor roda no AudioWorklet (processador.js); sem ele, num ScriptProcessor com o mesmo motor. É o mesmo código
// do vídeo (scripts/som-render.mjs): o que se ouve na página é o que se mediu fora dela.

import { ondeDoLance, ondeDoHeroi, ouvir, cameraDaArena } from './espaco.js';
import { TORRES, NUCLEO } from '../planta.js';
import { deixaDoGuardiao, noEpisodio, tocarDeixa, ordemDaMusica } from './episodio.js';

const MESTRE = 10 ** (4 / 20); // a mistura ao vivo: perto de -20 LUFS numa partida com lances (o vídeo vai a -15)
const VOLUME = 0.75;

// a escolha de quem assiste (ligado ou mudo) vive só enquanto a página está aberta: nada vai ao armazenamento do navegador
let escolha = null;
const lerEscolha = () => escolha;
const guardarEscolha = (v) => { escolha = v; };
const contextoDe = (r) => (r ? { falhas: r.placar?.falhasAbertas ?? 0, guardioes: (r.guardiao || []).filter(Boolean).length, noite: r.relogio ? !r.relogio.dia : undefined, mana: r.mana?.faixa || r.mana?.fracao, pausa: !!r.pausa } : null);
// o lance vai pela porta como dado puro (números, textos e listas): nada de objeto vivo da página
const limpo = (l) => { try { return JSON.parse(JSON.stringify(l)); } catch { return { tipo: String(l?.tipo || '') }; } };

export function instalar(arena, opcoes = {}) {
  const parado = { estado: 'sem-audio', ligado: false, mudo: true, ligar() {}, desligar() {}, alternar() { return false; }, volume() {}, descartar() {} };
  try {
    const W = globalThis.window, D = globalThis.document;
    const AC = W && (W.AudioContext || W.webkitAudioContext);
    if (!W || !D || !AC || !arena) return parado;
    const q = new URLSearchParams(W.location?.search || '');
    if (q.has('foto')) return parado; // fotos e vídeos do elenco: a página fica muda
    const robo = !!W.navigator?.webdriver; // o navegador sem tela das capturas não liga som com o clique da foto
    let mudo = q.get('som') === '0' || lerEscolha() === 'mudo';
    let ctx = null, no = null, ganho = null, porta = null, falhou = false, iniciando = null, vol = opcoes.volume ?? VOLUME, relogio = null;
    const desligar = [];
    const controle = {
      get estado() { return falhou ? 'falhou' : !ctx ? (mudo ? 'mudo' : 'esperando-toque') : mudo ? 'mudo' : ctx.state === 'running' ? 'tocando' : 'pausado'; },
      get ligado() { return !!ctx && !mudo; },
      get mudo() { return mudo; },
      ligar() { mudo = false; guardarEscolha('ligado'); iniciar(); retomar(); },
      desligar() { mudo = true; guardarEscolha('mudo'); calar(); },
      /** Para o botão da interface: alterna e devolve se ficou ligado. Chamado num clique, pode criar o áudio. */
      alternar() { if (mudo) controle.ligar(); else controle.desligar(); return !mudo; },
      volume(v) { vol = Math.max(0, Math.min(1, +v || 0)); if (ganho && ctx && !mudo) ganho.gain.setTargetAtTime(vol, ctx.currentTime, 0.08); },
      descartar,
    };

    const enviar = (m) => { try { porta?.postMessage(m); } catch { /* porta fechada */ } };
    const retrato = () => { try { return arena.retrato?.() || null; } catch { return null; } };
    const enviarContexto = (extra) => { const c = contextoDe(retrato()); if (c || extra) enviar({ tipo: 'contexto', c: { ...(c || {}), ...(extra || {}) } }); };
    const camera = () => { try { return cameraDaArena(arena); } catch { return null; } };

    // ---- criar o áudio (só dentro de um gesto de quem assiste)
    function iniciar() {
      if (ctx || falhou || mudo) return;
      try {
        ctx = new AC({ latencyHint: 'interactive' });
        ganho = ctx.createGain(); ganho.gain.value = 0; ganho.connect(ctx.destination);
        ctx.resume?.().catch(() => {});
      } catch { falhou = true; ctx = null; return; }
      iniciando = montarMotor().then(() => {
        enviarContexto({ corte: true });
        if (!mudo && D.visibilityState !== 'hidden') retomar();
        relogio = W.setInterval(() => { if (controle.ligado && D.visibilityState !== 'hidden') enviarContexto(); }, 2000);
      }).catch(() => { falhou = true; calar(); });
    }
    async function montarMotor() {
      const op = { qualidade: arena.pesado ? 'pesado' : 'leve', semente: 1, reduzido: !!arena.reduzido, mestre: MESTRE, quedas: typeof arena.aoQueda === 'function' };
      if (ctx.audioWorklet && typeof W.AudioWorkletNode === 'function') {
        try {
          await ctx.audioWorklet.addModule(new URL('./processador.js', import.meta.url));
          no = new W.AudioWorkletNode(ctx, 'arena-som', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2], processorOptions: op });
          porta = no.port; no.connect(ganho);
          return;
        } catch { /* segue para a reserva */ }
      }
      // reserva: o mesmo motor na linha principal (navegador sem AudioWorklet ou página fora de https)
      const { Motor } = await import('./motor.js');
      const motor = new Motor({ taxa: ctx.sampleRate, ...op, registro: false });
      const sp = ctx.createScriptProcessor(4096, 0, 2);
      sp.onaudioprocess = (e) => { const L = e.outputBuffer.getChannelData(0), R = e.outputBuffer.getChannelData(1); try { motor.processar(L, R, 0, L.length); } catch { L.fill(0); R.fill(0); } };
      porta = { postMessage(m) { try { if (m.tipo === 'lance') motor.lance(m.l, m); else if (m.tipo === 'prequeda') motor.prequeda(m.q, m); else if (m.tipo === 'queda') motor.queda(m.q, m); else if (m.tipo === 'contexto') motor.contexto(m.c); else if (m.tipo === 'deixa') tocarDeixa(motor, m.d, motor.t / motor.taxa); else if (m.tipo === 'musica') ordemDaMusica(motor, m.d); } catch { /* nada */ } } };
      no = sp; sp.connect(ganho);
    }
    function retomar() {
      if (!ctx || mudo) return;
      try { ctx.resume?.().catch(() => {}); ganho.gain.cancelScheduledValues(ctx.currentTime); ganho.gain.setTargetAtTime(vol, ctx.currentTime, 0.4); } catch { /* nada */ }
    }
    function calar() {
      if (!ctx) return;
      try {
        ganho.gain.cancelScheduledValues(ctx.currentTime); ganho.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
        W.setTimeout(() => { if (mudo || D.visibilityState === 'hidden') ctx?.suspend?.().catch(() => {}); }, 400);
      } catch { /* nada */ }
    }

    // ---- o primeiro toque de quem assiste
    const toque = () => { if (!robo && !mudo) { iniciar(); retomar(); } };
    for (const ev of ['pointerdown', 'keydown', 'touchend']) { W.addEventListener(ev, toque, { capture: true, passive: true }); desligar.push(() => W.removeEventListener(ev, toque, { capture: true })); }

    // ---- aba escondida: para; aba de volta: segue de onde estava (sem a fila de lances que passou)
    const visivel = () => { if (!ctx) return; if (D.visibilityState === 'hidden') calar(); else if (!mudo) { enviarContexto(); retomar(); } };
    D.addEventListener('visibilitychange', visivel); desligar.push(() => D.removeEventListener('visibilitychange', visivel));

    // ---- os lances e as quedas da página
    // o episódio (?episodio=N): o Guardião não aparece (o incidente é o Apagão; a auditoria, a lente no Tribunal), a
    // torre que a gravação derruba é a pedra de marco, a suprema e o mensageiro do jogo calam (episodio.js)
    const ep = arena.episodio?.roteiro || null;
    const aoLance = (l) => {
      if (!porta || mudo || D.visibilityState === 'hidden' || !l || typeof l.tipo !== 'string') return;
      if (ep) {
        const gd = deixaDoGuardiao(l), ne = noEpisodio(l, ep);
        if (gd) { enviar({ tipo: 'deixa', d: { o: gd } }); if (gd === 'apagao') enviar({ tipo: 'musica', d: { faz: 'corta', seg: 900 } }); if (gd === 'volta') W.setTimeout(() => enviar({ tipo: 'musica', d: { faz: 'solta' } }), 600); return; }
        if (l.tipo === 'guardiao_surge' || l.tipo === 'guardiao_vencido' || ne === 'mudo') return;
        if (ne === 'marco') { enviar({ tipo: 'deixa', d: { o: 'marco' } }); return; }
      }
      // o retrato da página só se atualiza depois de todos os lances do quadro: lê no fim da tarefa
      queueMicrotask(() => {
        try {
          const ret = retrato(), pos = ondeDoLance(l, ret) || (l.heroi ? ondeDoHeroi(l.heroi, ret) : null);
          const { pan, perto } = ouvir(pos, camera());
          enviar({ tipo: 'lance', l: limpo(l), pan, perto, contexto: contextoDe(ret) });
        } catch { /* nada */ }
      });
    };
    const posQueda = (qd) => (qd?.tipo === 'nucleo' ? NUCLEO[qd.lado] : TORRES.find((t) => t.id === qd?.id)?.pos) || null;
    const aoQueda = (tipo) => (qd) => { if (!porta || mudo || D.visibilityState === 'hidden') return; try { const { pan, perto } = ouvir(posQueda(qd), camera()); enviar({ tipo, q: limpo(qd), pan, perto }); } catch { /* nada */ } };
    const assinar = (nome, fn) => { try { const d = typeof arena[nome] === 'function' ? arena[nome](fn) : null; if (typeof d === 'function') desligar.push(d); } catch { /* sem o encaixe, sem o som dele */ } };
    assinar('aoLance', aoLance);
    assinar('aoPreQueda', aoQueda('prequeda'));
    assinar('aoQueda', aoQueda('queda'));
    assinar('aoReinicio', () => enviarContexto({ corte: true, fim: null }));
    // a lista `som` do roteiro do episódio: cada deixa toca quando o relógio do episódio passa por ela (o relógio do
    // episódio só anda para a frente, também nos cortes; se voltar, nada toca de novo, e um pulo para a frente não
    // despeja o que ficou para trás)
    let ultimoEp = arena.relogio?.partida ?? 0;
    if (ep && Array.isArray(ep.som)) assinar('aoQuadro', () => {
      const t = arena.relogio?.partida;
      if (t == null) return;
      if (porta && !mudo && D.visibilityState !== 'hidden' && t > ultimoEp) for (const x of ep.som) if (x && x.de > ultimoEp + 1e-6 && x.de <= t + 1e-6 && t - x.de < 1) enviar(x.o === 'musica' ? { tipo: 'musica', d: limpo(x) } : { tipo: 'deixa', d: limpo(x) });
      ultimoEp = t;
    });

    function descartar() {
      for (const d of desligar.splice(0)) { try { d(); } catch { /* nada */ } }
      if (relogio) W.clearInterval(relogio);
      enviar({ tipo: 'fim' });
      try { no?.disconnect(); ganho?.disconnect(); } catch { /* nada */ }
      try { ctx?.close?.(); } catch { /* nada */ }
      ctx = null; porta = null;
      if (arena.som === controle) arena.som = null;
    }
    void iniciando;
    arena.som = controle;
    return controle;
  } catch {
    return parado;
  }
}
