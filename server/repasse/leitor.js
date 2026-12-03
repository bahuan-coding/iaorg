// Repasse: o leitor (seção 1). SÓ LEITURA, e nesta versão só de uma pasta de cartas de mentira em disco:
//   <raiz das caixas>/<endereço da caixa>/{entrada,lixo,saida}/<arquivo>.json | .eml   (formato do anexo A4)
// Preso à lista fixa de caixas da entidade: pedir caixa fora da lista falha, antes de abrir qualquer arquivo.
// Não marca como lida, não rotula, não arquiva, não cria rascunho: não escreve na caixa. Sabe até onde leu por um
// cursor gravado em `assinatura/`. Nenhuma caixa de verdade e nenhuma rede.
import fs from 'node:fs';
import path from 'node:path';
import { Recusa, endereco, sha256, corpoCanonico } from './nucleo.js';

const PASTAS = ['entrada', 'lixo', 'saida'];

/** As palavras codificadas de cabeçalho (`=?utf-8?B?...?=`), como o programa de e-mail as mostra. */
const semPalavrasCodificadas = (s) => String(s).replace(/=\?([^?]+)\?([bq])\?([^?]*)\?=/gi, (m, cs, enc, txt) => {
  try {
    const bytes = enc.toLowerCase() === 'b' ? Buffer.from(txt, 'base64') : Buffer.from(txt.replace(/_/g, ' ').replace(/=([0-9a-f]{2})/gi, (x, h) => String.fromCharCode(parseInt(h, 16))), 'latin1');
    return bytes.toString(/^utf-?8$/i.test(cs) ? 'utf8' : 'latin1');
  } catch { return m; }
});
function cabecalhosDe(bloco) {
  const cab = {};
  for (const l of String(bloco).replace(/\n[ \t]+/g, ' ').split('\n')) {
    const i = l.indexOf(':');
    if (i > 0) (cab[l.slice(0, i).trim().toLowerCase()] ||= []).push(l.slice(i + 1).trim());
  }
  return cab;
}
/** Um parâmetro de cabeçalho (`charset=...`, `boundary="..."`). */
const parametro = (valor, nome) => { const m = new RegExp(`${nome}\\s*=\\s*(?:"([^"]*)"|([^;\\s]+))`, 'i').exec(valor || ''); return m ? (m[1] ?? m[2]) : null; };
function decodificar(corpo, cab) {
  const cte = String((cab['content-transfer-encoding'] || [])[0] || '').trim().toLowerCase();
  const charset = String(parametro((cab['content-type'] || [])[0], 'charset') || 'utf-8').toLowerCase();
  let bytes;
  if (cte === 'base64') bytes = Buffer.from(corpo.replace(/\s+/g, ''), 'base64');
  else if (cte === 'quoted-printable') bytes = Buffer.from(corpo.replace(/=\n/g, '').replace(/=([0-9a-f]{2})/gi, (x, h) => String.fromCharCode(parseInt(h, 16))), 'latin1');
  else return { texto: corpo, tamanho: Buffer.byteLength(corpo) };
  return { texto: bytes.toString(/^(utf-?8|us-ascii)$/.test(charset) ? 'utf8' : 'latin1'), tamanho: bytes.length };
}
/** As partes de uma mensagem MIME (até cinco níveis): texto simples e HTML viram partes; o resto, anexo (tipo e tamanho). */
function partesMime(cab, corpo, fundura = 0) {
  const ct = String((cab['content-type'] || [])[0] || 'text/plain');
  const tipo = ct.split(';')[0].trim().toLowerCase() || 'text/plain';
  const disposicao = String((cab['content-disposition'] || [])[0] || '').toLowerCase();
  if (tipo.startsWith('multipart/')) {
    const fronteira = parametro(ct, 'boundary');
    if (!fronteira || fundura >= 5) return { partes: [], anexos: [{ tipo, tamanho: Buffer.byteLength(corpo) }] }; // não se sabe abrir: conta como anexo
    const linhas = corpo.split('\n');
    const pedacos = [];
    let atual = null;
    for (const l of linhas) {
      const t = l.replace(/[ \t\r]+$/, '');
      if (t === `--${fronteira}--`) { if (atual) pedacos.push(atual); atual = null; break; }
      if (t === `--${fronteira}`) { if (atual) pedacos.push(atual); atual = []; continue; }
      if (atual) atual.push(l);
    }
    if (atual) pedacos.push(atual);
    const fora = { partes: [], anexos: [] };
    for (const p of pedacos) {
      const texto = p.join('\n');
      const corte = texto.indexOf('\n\n');
      const r = partesMime(cabecalhosDe(corte < 0 ? texto : texto.slice(0, corte)), corte < 0 ? '' : texto.slice(corte + 2), fundura + 1);
      fora.partes.push(...r.partes); fora.anexos.push(...r.anexos);
    }
    return fora;
  }
  const { texto, tamanho } = decodificar(corpo, cab);
  if ((tipo === 'text/plain' || tipo === 'text/html') && !/attachment/.test(disposicao)) return { partes: [{ tipo, texto }], anexos: [] };
  return { partes: [], anexos: [{ tipo, tamanho }] };
}

/** Lê um .eml (cabeçalhos e corpo, MIME até cinco níveis). Os cabeçalhos `X-Mentira-*` fazem o papel do que o PROVEDOR diz. */
export function lerEml(bruto) {
  const texto = String(bruto).replace(/\r\n/g, '\n');
  const corte = texto.indexOf('\n\n');
  const cab = cabecalhosDe(corte < 0 ? texto : texto.slice(0, corte));
  const um = (k) => semPalavrasCodificadas((cab[k] || [])[0] || '');
  const enderecos = (k) => (cab[k] || []).join(',').split(',').map((s) => endereco((/<([^>]+)>/.exec(s) || [])[1] || s)).filter(Boolean);
  const de = um('from');
  const corpo = partesMime(cab, corte < 0 ? '' : texto.slice(corte + 2));
  return {
    id: um('message-id'),
    entregue_a: um('x-mentira-entregue-a'),
    encaminhada_de: um('x-mentira-encaminhada-de') || null,
    de: { nome: de.replace(/<[^>]*>/, '').replace(/"/g, '').trim(), endereco: (/<([^>]+)>/.exec(de) || [])[1] || de },
    responder_a: enderecos('reply-to')[0] || null,
    para: enderecos('to'), copia: enderecos('cc'), copia_oculta: enderecos('bcc'),
    assunto: um('subject'), data: um('date'),
    referencias: um('references').split(/\s+/).filter(Boolean),
    em_resposta_a: um('in-reply-to') || null,
    // só o que o provedor entrega conta; o cabeçalho de resultado que veio NA carta fica guardado e é ignorado
    autenticacao: { do_provedor: { passou: um('x-mentira-provedor-passou') === 'sim', dominio_alinhado: um('x-mentira-provedor-dominio') || null }, na_carta: cab['authentication-results'] || [] },
    partes: corpo.partes,
    anexos: corpo.anexos,
  };
}

const lerArquivo = (arquivo) => (arquivo.endsWith('.eml') ? lerEml(fs.readFileSync(arquivo, 'utf8')) : JSON.parse(fs.readFileSync(arquivo, 'utf8')));

/**
 * A chave única da mensagem, dentro da entidade: a identificação, o remetente, o resultado de autenticação e o
 * resumo do corpo. Leitor reiniciado ou cópia da mesma mensagem em duas caixas não abre segundo caso; carta de outro
 * remetente, sem a mesma autenticação ou com outro corpo, que só repete a identificação (quem a viu em cópia sabe
 * qual é), não apaga a verdadeira: vira caso, com a marca `id_repetido` (achado A04 do ataque da rodada 1).
 */
export function chaveUnica(msg) {
  const id = String(msg?.id || '').trim().toLowerCase();
  const aut = msg?.autenticacao?.do_provedor;
  const quem = `${endereco(msg?.de?.endereco) || ''}|${aut?.passou === true ? 'passou' : 'nao'}|${String(aut?.dominio_alinhado || '').trim().toLowerCase()}`;
  const corpo = sha256((Array.isArray(msg?.partes) ? msg.partes : []).map((p) => `${String(p?.tipo || '').toLowerCase()}\u0000${corpoCanonico(p?.texto)}`).join('\n'));
  return sha256(id ? `id:${id}|${quem}|${corpo}` : `sem-id:${quem}|${msg?.data}|${msg?.assunto}|${corpo}`);
}
/** Só a identificação (para acusar a carta que repete a de outra); null sem identificação. */
export const chaveDaIdentificacao = (msg) => { const id = String(msg?.id || '').trim().toLowerCase(); return id ? sha256(`so-id:${id}`) : null; };

/**
 * O leitor de UMA entidade (o registro e o catálogo são dela). `raizDasCaixas` é a pasta de mentira.
 */
export function criarLeitor(reg, cat, raizDasCaixas) {
  const caixasDe = (pasta) => (pasta === 'saida' ? cat.enderecos.caixas_saida : cat.enderecos.caixas).map(endereco);
  // o alcance da credencial de leitura DESTA entidade (segredos/leitor.json): o ato de catálogo não o muda
  const alcance = () => (reg.lerJson('segredos/leitor.json', {}).alcance || []).map(endereco).filter(Boolean);
  const pastaDa = (caixa, pasta) => {
    const c = endereco(caixa);
    if (!PASTAS.includes(pasta)) throw new Recusa('campo', 'pasta');
    if (!c || !caixasDe(pasta).includes(c)) throw new Recusa('campo', 'caixa_fora_da_lista');
    if (!alcance().includes(c)) throw new Recusa('parado', 'caixa_fora_do_alcance'); // a lista não manda: só lê o que a credencial da entidade alcança
    return path.join(raizDasCaixas, c, pasta);
  };
  const cursorDe = (caixa, pasta) => reg.lerJson('assinatura/cursor.json', {})[reg.codigoDe('cx', `${endereco(caixa)}|${pasta}`)] || '';
  return {
    /** Caixa com envio ou modo automático no aplicativo base não entra: o repasse dela para e avisa. */
    conferirCaixa(caixa, pasta = 'entrada') {
      const dir = path.dirname(pastaDa(caixa, pasta));
      let cfg = {};
      try { cfg = JSON.parse(fs.readFileSync(path.join(dir, 'caixa.json'), 'utf8')); } catch { /* sem ficha: nada a conferir */ }
      if (cfg.envio_no_aplicativo_base || cfg.modo_automatico) throw new Recusa('parado', 'caixa_com_envio');
      return cfg;
    },
    /** As mensagens ainda não lidas de uma pasta, em ordem. Não escreve nada na caixa. */
    novas(caixa, pasta = 'entrada') {
      const dir = pastaDa(caixa, pasta);
      if (pasta !== 'saida') this.conferirCaixa(caixa);
      if (!fs.existsSync(dir)) return [];
      const cursor = cursorDe(caixa, pasta);
      return fs.readdirSync(dir).filter((f) => /\.(json|eml)$/.test(f) && f > cursor).sort().map((f) => ({ arquivo: f, caixa: endereco(caixa), pasta, mensagem: lerArquivo(path.join(dir, f)) }));
    },
    /** Só cabeçalho e fio da caixa de saída (o corpo fica para quem casa com caso aprovado). */
    cabecalhosDaSaida(caixa) {
      return this.novas(caixa, 'saida').map(({ arquivo, mensagem: m }) => ({ arquivo, caixa: endereco(caixa), cabecalho: { id: m.id, para: m.para || [], copia: m.copia || [], copia_oculta: m.copia_oculta || m.oculta || m.bcc || [], assunto: m.assunto, data: m.data, em_resposta_a: m.em_resposta_a || null, referencias: m.referencias || [], anexos: Array.isArray(m.anexos) ? m.anexos.length : 0 }, corpo: () => m.partes || [] }));
    },
    /** Grava até onde leu (só depois de a mensagem estar inteira no registro). */
    avancar(caixa, pasta, arquivo) {
      const c = reg.lerJson('assinatura/cursor.json', {});
      c[reg.codigoDe('cx', `${endereco(caixa)}|${pasta}`)] = arquivo;
      reg.gravarJson('assinatura/cursor.json', c);
    },
    sinalDeVida() { reg.gravarJson('assinatura/leitor.json', { ultima_leitura_completa: reg.agora() }); },
    /**
     * A ativação: só MOSTRA o alcance da credencial e o inventário. Não ativa credencial que alcança caixa fora da
     * lista. O que não dá para ler de uma pasta de mentira fica "não conferido".
     */
    ativar() {
      const cred = reg.lerJson('segredos/leitor.json', {});
      const alc = (cred.alcance || []).map(endereco).filter(Boolean);
      const lista = [...new Set([...cat.enderecos.caixas, ...cat.enderecos.caixas_saida].map(endereco))];
      const fora = alc.filter((c) => !lista.includes(c));
      const semAlcance = lista.filter((c) => !alc.includes(c)); // caixa da lista que a credencial não alcança
      return { tipo: cred.tipo || 'nenhuma', alcance: alc.length, fora_da_lista: fora.length, fora_do_alcance: semAlcance.length, pode_ativar: alc.length > 0 && fora.length === 0 && semAlcance.length === 0, respostas_automaticas: 'não conferido', encaminhamentos: 'não conferido', filtros: 'não conferido', delegacoes: 'não conferido', escreve_na_caixa: false };
    },
  };
}
