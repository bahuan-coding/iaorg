// Repasse: a fila do dono (seção 4, anexos A1 e A2) de UMA entidade. O dono lê o texto inteiro, decide e, se
// aprovar, recebe o PACOTE para copiar e enviar com a própria mão. Nenhum ato daqui envia. O OK nasce só de
// `pode_enviar`: um caso por ato, assinado pela entidade, preso ao resumo exibido, de uso único e com validade.
// Quem pode chamar um ato (papel dono, login recente, origem, nunca token) é conferido na porta (index.js).
import { Recusa, CLASSES, EQUIPES, ESTADOS_ABERTOS, endereco, enderecoAscii, sha256, canonico, corpoCanonico, semInvisiveis, resumoDoPacote, gestoDoCaso, ordemDaFila, eCodigo, DIA_MS } from './nucleo.js';
import { normalizarAssunto } from './normalizador.js';
import { detectar } from './detector.js';
import { emitirEnvelopes } from './envelopes.js';

const MIN = 60_000;
const H = 3_600_000;
export const ATOS = Object.freeze(['pode_enviar', 'editar', 'refazer', 'segurar', 'nao_responder', 'eu_respondo', 'pedir_rascunho', 'resolver', 'catalogo']);
const COMO = {
  no_fio: 'Na caixa de saída indicada, abra a carta e use "Responder" (nunca "Responder a todos"). Confira o destinatário antes de enviar.',
  mensagem_nova: 'Na caixa de saída indicada, abra uma mensagem em branco e cole campo a campo. Não use "Responder" nesta carta.',
  no_portal: 'Responda dentro do portal, com a sua mão. Depois marque aqui se saiu ou não saiu.',
};

export function criarFila(M) {
  const { reg } = M;
  const F = {};
  const ultima = (caso) => caso.devolucoes.at(-1) || null;
  const temRascunho = (caso) => !!ultima(caso)?.rascunho;

  /** O cabeçalho da resposta, posto pelo núcleo a partir do cabeçalho do caso. Nada daqui vem do modelo. */
  F.pacotePrevisto = (caso) => {
    const gesto = gestoDoCaso({ nivel: caso.nivel, marcas: caso.marcas, trocado: caso.saida.trocado });
    const enviar_para = gesto === 'no_portal' ? null : caso.saida.destinatario; // o endereço do remetente, nunca o de resposta nem as cópias
    const nao_enviar_para = [...new Set([caso.cabecalho.endereco_resposta, ...(caso.cabecalho.copias || [])].filter((e) => e && e !== enviar_para))];
    return { gesto, caixa_saida: caso.saida.caixa_saida, enviar_para, nao_enviar_para, assunto: caso.saida.assunto, fio: gesto === 'no_fio' ? caso.cabecalho.id_mensagem : null };
  };
  F.resumoDe = (caso) => {
    const p = F.pacotePrevisto(caso);
    return resumoDoPacote({ entidade: reg.entidade, caso: caso.caso, rodada: caso.rodada, gesto: p.gesto, caixa_saida: p.caixa_saida, destinatarios: p.enviar_para ? [p.enviar_para] : [], assunto: p.assunto, fio: p.fio, corpo: ultima(caso)?.rascunho || '' });
  };
  /** O pacote que o dono copia, enquanto o OK vale. Passada a validade, sai da tela. */
  F.pacoteDe = (caso) => {
    const ok = M.okDe(caso);
    if (caso.estado !== 'aprovada' || !ok || M.conferirOk(caso, ok) || reg.agora() > ok.validade) return null;
    const p = F.pacotePrevisto(caso);
    const avisos = [];
    if (caso.marcas.carta_nova) avisos.push('chegou carta nova neste fio depois do seu OK');
    if (caso.marcas.resposta_desviada) avisos.push('a carta pede resposta em outro endereço: não use');
    if (caso.marcas.outros_destinatarios) avisos.push('a carta foi também a endereços de fora: não copie');
    if (caso.marcas.parecido) avisos.push('o endereço parece com o de uma contraparte conhecida e não é o dela');
    if (caso.saida.trocado) avisos.push('destinatário trocado pelo dono');
    // o assunto de saída nasce do assunto da carta: quem copia campo a campo vê de onde ele veio (achado A11b)
    return { gesto: p.gesto, como: COMO[p.gesto], caixa_saida: p.caixa_saida, enviar_para: p.enviar_para, nao_enviar_para: p.nao_enviar_para, assunto: p.assunto, assunto_rotulo: caso.saida.assunto_do_dono ? 'escrito pelo dono' : 'escrito pelo remetente (o assunto da carta)', texto: ultima(caso).rascunho, validade: ok.validade, avisos };
  };

  /** A fila (A2): uma entidade, por urgência, depois conhecido, depois prazo; os abertos do mesmo remetente contados. */
  F.fila = () => {
    const parado = reg.parado();
    const abertos = reg.casos().filter((c) => ESTADOS_ABERTOS.includes(c.estado));
    const porRemetente = new Map();
    for (const c of abertos) porRemetente.set(c.cabecalho.remetente, (porRemetente.get(c.cabecalho.remetente) || 0) + 1);
    const agora = reg.agora();
    const casos = abertos.map((c) => ({ caso: c.caso, estado: c.estado, rodada: c.rodada, urgencia: c.urgencia, prazo_em: c.prazo_em || null, nivel: c.nivel, remetente: c.cabecalho.remetente, abertos_do_remetente: porRemetente.get(c.cabecalho.remetente), lado: c.lado, classe: c.classe, equipe: c.equipe, marcas: Object.keys(c.marcas).sort(), assunto: c.estado === 'retida' ? '' : c.cabecalho.assunto, tem_rascunho: temRascunho(c), motivo: c.sem_rascunho_por || c.motivo || null, segurado: c.segurar_ate > agora, venceu_parado: !!c.venceu_parado }))
      .sort((a, b) => (a.segurado ? 1 : 0) - (b.segurado ? 1 : 0) || ordemDaFila(a, b));
    // agrupados: os casos do mesmo remetente ficam juntos, na posição do mais urgente
    const ordem = [];
    for (const c of casos) if (!ordem.includes(c.remetente)) ordem.push(c.remetente);
    casos.sort((a, b) => ordem.indexOf(a.remetente) - ordem.indexOf(b.remetente));
    return { entidade: reg.entidade, parado: !!parado, parado_por: parado, catalogo_versao: parado ? null : reg.lerJson('assinatura/catalogo-versao.json')?.versao, de_mentira: !!reg.origem().de_mentira, casos };
  };

  /** O caso com o texto inteiro (A2). Tudo em texto puro; o que a equipe escreveu vem rotulado como tal. */
  F.verCaso = (id) => {
    const c = reg.caso(id);
    if (!c) throw new Recusa('nao_achado', 'caso');
    const d = ultima(c);
    const retida = c.estado === 'retida';
    return {
      caso: c.caso, estado: c.estado, rodada: c.rodada, urgencia: c.urgencia, prazo_em: c.prazo_em || null, prazo_alegado_pela_carta: !!c.prazo_alegado, nivel: c.nivel, lado: c.lado, classe: c.classe, equipe: c.equipe, triagem: c.triagem, motivo: c.sem_rascunho_por || c.motivo || null,
      cabecalho: { caixa: c.cabecalho.caixa, canal: c.cabecalho.canal, remetente: c.cabecalho.remetente, endereco_resposta: c.cabecalho.endereco_resposta, copias: c.cabecalho.copias, assunto: retida ? '' : c.cabecalho.assunto, assunto_rotulo: 'escrito pelo remetente', chegou_em: c.cabecalho.chegou_em },
      carta: retida ? '' : c.carta, // retida sobe só com o cabeçalho
      // as duas partes da carta disseram coisas diferentes: a de texto simples, só para o dono ver (não foi à equipe)
      outra_parte: !retida && c.outra_parte ? { rotulo: 'a parte de texto simples da carta, diferente do que a carta mostra: não foi à equipe', texto: c.outra_parte } : null,
      marcas: c.marcas,
      devolucao: d ? { rotulo: d.autor === 'dono' ? 'escrito pelo dono' : 'escrito pela equipe a partir da carta', autor: d.autor, rascunho: d.rascunho, resumo_da_equipe: d.resumo_da_equipe || '', traducao: d.traducao || null, fontes: (d.fontes || []).map((f) => ({ id: f.id, titulo: f.titulo, nivel: f.nivel, trecho: f.trecho })), nao_sabe: d.nao_sabe || [], risco: d.risco || null, pergunta: d.pergunta || '' } : null,
      conferente: d?.conferente || { marcas: [], motivos: [] },
      pacote_previsto: { ...(({ fio, ...p }) => p)(F.pacotePrevisto(c)), assunto_rotulo: c.saida.assunto_do_dono ? 'escrito pelo dono' : 'escrito pelo remetente (o assunto da carta)' },
      pacote: F.pacoteDe(c),
      divergente: c.divergente || null,
      falhou: c.estado === 'falhou' ? { em: c.falhou_em, por: c.falhou_por } : null,
      segurar_ate: c.segurar_ate || null,
      resumo: F.resumoDe(c),
      historico: c.historico,
    };
  };

  const texto = (v, teto) => semInvisiveis(String(v ?? '').normalize('NFC')).texto.replace(/\r\n?/g, '\n').slice(0, teto);
  const fonteMudou = (caso, cat) => (ultima(caso)?.fontes_lidas || []).some((f) => f.arquivo && cat.fontes.find((x) => x.arquivo === f.arquivo)?.resumo !== f.resumo);

  /**
   * O ato do dono (A1). `corpo`: { entidade, caso, rodada, resumo, ato, ...campos }. Um caso por ato; não existe
   * "aprovar todas". Devolve { caso, estado, rodada, resumo, ok?, pacote? }. Nada é enviado.
   */
  F.ato = async (corpo) => {
    if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) throw new Recusa('campo', 'corpo');
    if (corpo.entidade !== reg.entidade) throw new Recusa('campo', 'entidade');
    if (!ATOS.includes(corpo.ato)) throw new Recusa('campo', 'ato');
    if ('casos' in corpo || Array.isArray(corpo.caso)) throw new Recusa('campo', 'um_caso_por_ato');
    if (corpo.ato === 'catalogo') return F.atoDeCatalogo(corpo);
    const cat = M.catalogo(); // parado: nenhum ato de caso anda
    if (reg.parado()) throw new Recusa('parado', reg.parado());
    const lim = cat.limites;
    if (!eCodigo(corpo.caso)) throw new Recusa('campo', 'caso');
    const caso = reg.caso(corpo.caso);
    if (!caso) throw new Recusa('nao_achado', 'caso');
    // o ato leva a rodada e o resumo EXIBIDOS; o servidor recusa se não forem os da versão corrente
    if (!Number.isInteger(corpo.rodada) || corpo.rodada !== caso.rodada || typeof corpo.resumo !== 'string' || corpo.resumo !== F.resumoDe(caso)) throw new Recusa('resumo_velho', 'rodada_ou_resumo');
    const agora = reg.agora();
    const exigir = (...estados) => { if (!estados.includes(caso.estado)) throw new Recusa('estado', caso.estado); };
    const responder = (extra = {}) => { reg.salvarCaso(caso); emitirEnvelopes(reg); const c = reg.caso(caso.caso); return { caso: c.caso, estado: c.estado, rodada: c.rodada, resumo: F.resumoDe(c), ...extra }; };

    switch (corpo.ato) {
      case 'pode_enviar': {
        exigir('com_dono', 'vencida');
        if (caso.sem_rascunho_por === 'nao_contato') throw new Recusa('estado', 'nao_contato');
        if (!temRascunho(caso)) throw new Recusa('estado', 'sem_rascunho');
        const d = ultima(caso);
        if (d.autor === 'equipe' && agora - d.feito_em > lim.rascunho_velho_h * H) throw new Recusa('estado', 'rascunho_velho'); // só aceita refazer ou editar
        if (d.autor === 'equipe' && fonteMudou(caso, cat)) { caso.marcas.fonte_mudou = 1; reg.salvarCaso(caso); throw new Recusa('estado', 'fonte_mudou'); }
        const p = F.pacotePrevisto(caso);
        if (!p.caixa_saida || !cat.enderecos.caixas_saida.map(endereco).includes(p.caixa_saida)) throw new Recusa('estado', 'caixa_saida'); // a caixa de saída tem de ser da entidade do caso
        // fora do `no_fio`, o dono marca o destinatário na tela
        if (p.gesto === 'mensagem_nova' && endereco(corpo.destinatario_marcado) !== p.enviar_para) throw new Recusa('campo', 'destinatario_marcado');
        const ok = { entidade: reg.entidade, caso: caso.caso, rodada: caso.rodada, resumo: F.resumoDe(caso), quem: 'dono', hora: agora, validade: agora + lim.ok_validade_min * MIN };
        const selo = reg.assinar(ok);
        const n = reg.contar(`ok|${caso.caso}`);
        caso.ok_arquivo = `${caso.caso}-${caso.rodada}-${n}.json`;
        reg.gravarJson(`assinatura/ok/${caso.ok_arquivo}`, { ...ok, selo });
        M.fase(caso, 'aprovada', { quem: 'dono', gesto: p.gesto, ok: caso.ok_arquivo });
        const r = responder();
        return { ...r, ok: { resumo: ok.resumo, quem: ok.quem, hora: ok.hora, validade: ok.validade, chave: selo.n }, pacote: F.pacoteDe(reg.caso(caso.caso)) };
      }
      case 'editar': {
        exigir('com_dono', 'vencida', 'falhou');
        if (caso.rodada >= lim.rodada_max) throw new Recusa('teto', 'rodada');
        const novo = texto(corpo.texto, lim.corpo_teto).trim();
        if (!novo) throw new Recusa('campo', 'texto');
        if (corpo.destinatario != null) {
          // só o dono troca o destinatário: endereço digitado por ele; o gesto passa a `mensagem_nova`
          const e = enderecoAscii(corpo.destinatario);
          if (!e) throw new Recusa('campo', 'destinatario');
          if (e !== caso.saida.destinatario) { caso.saida.destinatario = e; caso.saida.trocado = true; }
        }
        if (corpo.caixa_saida != null) {
          const cx = endereco(corpo.caixa_saida);
          if (!cx || !cat.enderecos.caixas_saida.map(endereco).includes(cx)) throw new Recusa('campo', 'caixa_saida'); // só entre as da entidade
          caso.saida.caixa_saida = cx;
        }
        if (corpo.assunto != null) { const a = normalizarAssunto(corpo.assunto, lim).texto; if (!a) throw new Recusa('campo', 'assunto'); caso.saida.assunto = a; caso.saida.assunto_do_dono = true; }
        const antes = ultima(caso);
        caso.rodada++;
        caso.devolucoes.push({ rodada: caso.rodada, autor: 'dono', rascunho: novo, fontes: [], nao_sabe: [], risco: antes?.risco || null, pergunta: '', feito_em: agora, marcas: [], conferente: { marcas: [], motivos: [] }, diferenca: { antes: sha256(corpoCanonico(antes?.rascunho || '')), depois: sha256(corpoCanonico(novo)) } });
        M.fase(caso, 'com_dono', { quem: 'dono' });
        return responder();
      }
      case 'refazer': {
        exigir('com_dono', 'vencida', 'falhou');
        if (!caso.equipe) throw new Recusa('estado', 'sem_equipe');
        if (caso.sem_rascunho_por === 'nao_contato') throw new Recusa('estado', 'nao_contato');
        if (caso.refazer_n >= lim.refazer_max || caso.rascunhos_equipe >= lim.rascunhos_equipe_max || caso.rodada >= lim.rodada_max) throw new Recusa('teto', 'refazer');
        const orientacao = texto(corpo.orientacao, 1000).trim();
        // a orientação é instrução porque vem dele; se parecer trecho de carta, pede confirmação
        if (orientacao && detectar(orientacao, cat.detector).acende && corpo.confirmo !== true) throw new Recusa('campo', 'orientacao_confirmar');
        if (M.estourou(cat, caso.cabecalho.remetente)) throw new Recusa('teto', 'mesa');
        M.contarMesa(caso.cabecalho.remetente);
        caso.refazer_n++;
        caso.orientacao_pendente = orientacao || null;
        caso.entrou_na_equipe = agora;
        M.fase(caso, 'recusada', { quem: 'dono', motivo: 'refazer' });
        M.fase(caso, 'na_equipe');
        reg.salvarCaso(caso);
        await M.passarNaMesa();
        emitirEnvelopes(reg);
        const c = reg.caso(caso.caso);
        return { caso: c.caso, estado: c.estado, rodada: c.rodada, resumo: F.resumoDe(c) };
      }
      case 'pedir_rascunho': {
        exigir('com_dono', 'vencida', 'falhou');
        if (caso.sem_rascunho_por === 'nao_contato') throw new Recusa('estado', 'nao_contato'); // não se escreve a quem está em não contato
        if (!caso.equipe) throw new Recusa('estado', 'sem_classe');
        if (caso.rascunhos_equipe >= lim.rascunhos_equipe_max || caso.rodada >= lim.rodada_max) throw new Recusa('teto', 'rascunhos');
        caso.entrou_na_equipe = agora;
        caso.motivo = null;
        M.fase(caso, 'na_equipe', { quem: 'dono' });
        reg.salvarCaso(caso);
        await M.passarNaMesa();
        emitirEnvelopes(reg);
        const c = reg.caso(caso.caso);
        return { caso: c.caso, estado: c.estado, rodada: c.rodada, resumo: F.resumoDe(c) };
      }
      case 'segurar': {
        exigir('com_dono', 'vencida', 'falhou');
        const ate = typeof corpo.ate === 'number' ? corpo.ate : Date.parse(String(corpo.ate || ''));
        if (!Number.isFinite(ate) || ate <= agora) throw new Recusa('campo', 'ate');
        if (ate > caso.cabecalho.chegou_em + lim.guarda.texto_dias_teto * DIA_MS) throw new Recusa('teto', 'guarda'); // nunca além do teto da guarda
        caso.segurar_ate = ate;
        M.fase(caso, 'recusada', { quem: 'dono', motivo: 'segurar' });
        M.fase(caso, 'com_dono', { motivo: 'segurar' });
        return responder();
      }
      case 'nao_responder':
      case 'eu_respondo': {
        exigir('com_dono', 'vencida', 'falhou');
        M.fase(caso, 'recusada', { quem: 'dono', motivo: corpo.ato });
        M.fase(caso, 'arquivada', { motivo: corpo.ato });
        caso.motivo = corpo.ato;
        return responder();
      }
      case 'resolver': return F.resolver(caso, corpo, cat, responder);
      default: throw new Recusa('campo', 'ato');
    }
  };

  F.resolver = async (caso, corpo, cat, responder) => {
    const { o_que, resposta } = corpo;
    if (o_que === 'retida') {
      if (caso.estado !== 'retida') throw new Recusa('estado', caso.estado);
      if (resposta === 'nao_e_daqui') {
        // fecha com o motivo: nada é copiado, movido nem avisado a outra entidade; a mensagem continua na caixa
        M.fase(caso, 'arquivada', { quem: 'dono', motivo: 'nao_e_daqui' });
        caso.motivo = 'nao_e_daqui';
        return responder();
      }
      if (resposta === 'e_daqui') {
        const g = caso.triagem_guardada;
        if (!g) throw new Recusa('estado', 'sem_dados_de_triagem');
        await M.receber({ ...g }, { caixa: caso.cabecalho.caixa, pasta: g.pasta || 'entrada', cat, refazerTriagemDe: caso });
        await M.passarNaMesa();
        return responder();
      }
      throw new Recusa('campo', 'resposta');
    }
    if (o_que === 'envio_incerto') {
      const portal = F.pacotePrevisto(caso).gesto === 'no_portal';
      if (caso.estado !== 'envio_incerto' && !(portal && caso.estado === 'aprovada')) throw new Recusa('estado', caso.estado);
      if (resposta === 'nao_saiu') { M.fase(caso, caso.estado === 'aprovada' ? 'envio_incerto' : 'com_dono', { quem: 'dono', motivo: 'nao_saiu' }); if (caso.estado === 'envio_incerto') M.fase(caso, 'com_dono', { quem: 'dono', motivo: 'nao_saiu' }); return responder(); }
      if (resposta === 'saiu') {
        const defeito = M.conferirOk(caso);
        if (defeito) { M.divergir(caso, 'sem_ok', [], null); return responder(); }
        // o painel pergunta por qual caixa saiu; outra caixa vira `divergente`
        if (!portal && endereco(corpo.caixa) !== F.pacotePrevisto(caso).caixa_saida) {
          if (!endereco(corpo.caixa)) throw new Recusa('campo', 'caixa');
          M.divergir(caso, 'caixa', [], null);
          return responder();
        }
        const ok = M.okDe(caso);
        reg.gravarJson(`assinatura/ok/${caso.ok_arquivo}`, { ...ok, usado: { em: reg.agora(), por: 'saiu' } });
        caso.enviado_texto = caso.devolucoes.at(-1)?.rascunho || '';
        if (!portal) caso.respondidos.push(F.pacotePrevisto(caso).enviar_para);
        M.fase(caso, 'enviada', { quem: 'dono', de: 'saiu', motivo: 'saiu', gesto: F.pacotePrevisto(caso).gesto });
        return responder();
      }
      throw new Recusa('campo', 'resposta');
    }
    if (o_que === 'divergente') {
      if (caso.estado !== 'divergente') throw new Recusa('estado', caso.estado);
      if (resposta !== 'reconhecer') throw new Recusa('campo', 'resposta');
      M.fase(caso, 'arquivada', { quem: 'dono', motivo: 'reconhecida' });
      return responder();
    }
    if (o_que === 'classe') {
      if (!['com_dono', 'vencida', 'falhou'].includes(caso.estado)) throw new Recusa('estado', caso.estado);
      if (!CLASSES.includes(resposta)) throw new Recusa('campo', 'resposta');
      const antes = caso.classe;
      Object.assign(caso, { classe: resposta, equipe: EQUIPES[resposta], triagem: 'dono' });
      M.fase(caso, 'com_dono', { quem: 'dono' });
      reg.diario('classe_do_dono', { de: antes, para: resposta });
      // a proposta de regra traz só códigos; o termo, quem digita é o dono, num ato de catálogo
      return responder({ proposta_de_regra: { parte: 'termos', chave: `${resposta}.+`, classe: resposta } });
    }
    throw new Recusa('campo', 'o_que');
  };

  /** O catálogo só muda pela porta do ato: uma mudança por ato, com o antes e o depois, e entra no resumo diário. */
  F.atoDeCatalogo = (corpo) => {
    if ('caso' in corpo || Array.isArray(corpo.mudancas) || Array.isArray(corpo.parte) || Array.isArray(corpo.chave)) throw new Recusa('campo', 'uma_mudanca_por_ato');
    if (typeof corpo.antes !== 'string') throw new Recusa('campo', 'antes');
    const r = reg.mudarCatalogo({ parte: corpo.parte, chave: corpo.chave, antes: corpo.antes, depois: corpo.depois ?? null });
    return { entidade: reg.entidade, catalogo_versao: r.versao, antes: r.antes, depois: r.depois };
  };

  /** Uma parte do catálogo, para o painel, com o resumo de cada valor (é o `antes` que o ato leva). */
  F.verCatalogo = (parte) => {
    // o catálogo assinado: com limite faltando ele ainda se vê (é pela porta do ato que o número volta); mexido por fora, não
    const cat = reg.catalogoAssinado();
    if (!(parte in cat) || ['fontes', 'voz', 'versao'].includes(parte)) throw new Recusa('campo', 'parte');
    return { entidade: reg.entidade, parte, versao: cat.versao, valor: cat[parte], resumo: sha256(canonico(cat[parte])), lembrete: parte === 'nao_contato' ? 'esta lista vale só para esta entidade' : null };
  };
  F.resumoDoValor = (v) => sha256(canonico(v ?? null));
  return F;
}
