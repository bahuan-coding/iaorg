// O processador de áudio da Arena (AudioWorklet): roda o motor (motor.js) na linha de áudio do navegador, longe
// do desenho. Recebe lances, avisos de queda e o estado da partida pela porta; devolve som, bloco a bloco.
// Se algo falhar aqui dentro, o bloco sai mudo: a página nunca ouve chiado nem quebra.

import { Motor } from './motor.js';
import { tocarDeixa, ordemDaMusica } from './episodio.js';

class ProcessadorDaArena extends AudioWorkletProcessor {
  constructor(opcoes) {
    super();
    const o = opcoes?.processorOptions || {};
    // `sampleRate` é global no AudioWorkletGlobalScope
    this.motor = new Motor({ taxa: sampleRate, qualidade: o.qualidade, semente: o.semente, reduzido: o.reduzido, mestre: o.mestre, quedas: o.quedas !== false, registro: false });
    this.vivo = true;
    this.port.onmessage = (e) => this.receber(e.data);
  }
  receber(m) {
    try {
      if (!m || typeof m !== 'object') return;
      if (m.tipo === 'lance') this.motor.lance(m.l, { pan: m.pan, perto: m.perto, contexto: m.contexto });
      else if (m.tipo === 'prequeda') this.motor.prequeda(m.q, { pan: m.pan, perto: m.perto });
      else if (m.tipo === 'queda') this.motor.queda(m.q, { pan: m.pan, perto: m.perto });
      else if (m.tipo === 'contexto') this.motor.contexto(m.c);
      // o episódio: a cena encenada sem lance e a ordem do roteiro para a música (episodio.js), agora
      else if (m.tipo === 'deixa' && m.d) tocarDeixa(this.motor, m.d, this.motor.t / this.motor.taxa);
      else if (m.tipo === 'musica' && m.d) ordemDaMusica(this.motor, m.d);
      else if (m.tipo === 'fim') this.vivo = false;
    } catch { /* o lance estranho vira nada */ }
  }
  process(_entradas, saidas) {
    const out = saidas[0];
    if (!out || !out[0]) return this.vivo;
    try { this.motor.processar(out[0], out[1] || null, 0, out[0].length); } catch { for (const c of out) c.fill(0); }
    return this.vivo;
  }
}

registerProcessor('arena-som', ProcessadorDaArena);
