// Repasse: o porteiro (seções 1 e 2). Decide de quem é a carta, quem a escreveu (três níveis) e a que equipe vai.
// Regras fixas primeiro, na ordem escrita; a primeira que decide encerra a triagem. O classificador por modelo é
// uma função trocável, chamada DUAS vezes, e só se nenhuma regra decidiu. Puro: quem conta teto e grava é o motor.
import { CLASSES, EQUIPES, SEM_CLASSE, endereco, dominioDe, dominioAscii, misturaAlfabetos, formaConfundivel, distanciaDeEdicao } from './nucleo.js';
import { detectar } from './detector.js';

const semAcento = (s) => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const lista = (v) => (Array.isArray(v) ? v : []);

/** A carta é desta entidade? Só pela tabela de endereços e pelo endereço de entrega que o provedor registrou; nunca pelo conteúdo. */
export function eDaqui(msg, cat, caixa) {
  const entregue = endereco(msg?.entregue_a);
  const caixas = lista(cat.enderecos.caixas).map(endereco);
  if (!entregue || !caixas.includes(entregue)) return false; // endereço fora da tabela, ou apelido de outra entidade
  if (msg.encaminhada_de) return false; // encaminhada de outra caixa
  if (caixa && entregue !== endereco(caixa) && !caixas.includes(endereco(caixa))) return false;
  return true;
}

/**
 * Quem escreveu. `conhecido`: autenticado e com o endereço, ou o domínio, no catálogo; `verificado`: autenticado,
 * fora do catálogo; `nao_verificado`: o resto. Autenticado é o resultado ALINHADO com o domínio do endereço do
 * remetente, lido do que o provedor entrega (`autenticacao.do_provedor`); o que veio escrito na carta é ignorado.
 */
export function remetenteDe(msg, cat, pasta = 'entrada') {
  const end = endereco(msg?.de?.endereco);
  const dom = dominioDe(end);
  const domA = dominioAscii(dom);
  const aut = msg?.autenticacao?.do_provedor;
  const autenticado = !!end && aut?.passou === true && !!aut.dominio_alinhado && dominioAscii(aut.dominio_alinhado) === domA;
  const publicos = new Set(lista(cat.dominios_publicos).map(dominioAscii));
  const acha = (itens) => lista(itens).find((c) => lista(c.enderecos).map(endereco).includes(end) || (!publicos.has(domA) && lista(c.dominios).map(dominioAscii).includes(domA))) || null;
  const daCasa = lista(cat.enderecos.dominios_proprios).map(dominioAscii).includes(domA);
  const inter = acha(cat.intermediarios);
  const cp = acha(cat.contrapartes);
  const marcas = {};
  const r = { remetente: end, dominio: domA, autenticado, contraparte: null, intermediario: null, nivel: 'nao_verificado', parecido_com: null, da_casa: daCasa, propria: false, nao_contato: false, marcas };

  if (daCasa && !autenticado) marcas.casa_forjada = 1;
  if (inter && autenticado) {
    // o intermediário é autêntico, o autor do texto não: vale como não verificado e não herda urgência nem fontes
    r.intermediario = inter; marcas.intermediario = 1;
  } else {
    if (autenticado && cp) { r.nivel = 'conhecido'; r.contraparte = cp; } else if (autenticado) r.nivel = 'verificado';
    if (daCasa && autenticado) r.propria = true;
  }
  if (cp && lista(cat.nao_contato).includes(cp.codigo)) r.nao_contato = true; // por contraparte, autenticada ou não

  if (r.nivel !== 'conhecido' && !r.intermediario && end) {
    const limite = cat.limites.parecido_distancia;
    const forma = formaConfundivel(domA);
    for (const c of lista(cat.contrapartes)) {
      const dominios = [...lista(c.dominios), ...lista(c.enderecos).map(dominioDe)].map(dominioAscii).filter((d) => d && !publicos.has(d));
      const nome = semAcento(cat.nomes?.[c.codigo]);
      const perto = dominios.some((d) => d !== domA && distanciaDeEdicao(forma, formaConfundivel(d)) <= limite);
      const nomeEmprestado = nome.length > 3 && semAcento(msg?.de?.nome).includes(nome) && !lista(c.enderecos).map(endereco).includes(end) && !dominios.includes(domA);
      if (perto || nomeEmprestado) { marcas.parecido = 1; r.parecido_com = c.codigo; if (lista(cat.nao_contato).includes(c.codigo)) r.nao_contato = true; break; }
    }
    if (!marcas.parecido && misturaAlfabetos(dom)) marcas.parecido = 1;
  }
  const resposta = endereco(msg?.responder_a);
  if (resposta && resposta !== end) marcas.resposta_desviada = 1;
  const caixas = lista(cat.enderecos.caixas).map(endereco);
  const fora = [...lista(msg?.para), ...lista(msg?.copia)].map(endereco).filter((e) => e && !caixas.includes(e));
  if (fora.length) marcas.outros_destinatarios = fora.length;
  if (pasta === 'lixo') marcas.lixo = 1;
  return r;
}

const termoDoAssunto = (assunto, termos) => {
  const a = semAcento(assunto);
  for (const classe of CLASSES) if (lista(termos?.[classe]).some((t) => t && a.includes(semAcento(t)))) return classe;
  return null;
};

/**
 * A triagem. Devolve a decisão em códigos:
 *   { destino: 'retida'|'arquivada'|'dono'|'mesa', regra, motivo, sem_rascunho_por, lado, classe, equipe, urgencia,
 *     triagem, nivel, marcas, continua, critica_pedida, prazo_alegado, fontes_so_publicas }
 * `abertos`: os casos abertos DESTA entidade (para a regra 2). `classificar(trecho)`: a chamada ao modelo, ou null.
 */
export async function triar({ msg, cat, caixa, pasta, norm, abertos = [], classificar = null }) {
  const d = { destino: 'dono', regra: 0, motivo: null, sem_rascunho_por: null, lado: 'outro', classe: SEM_CLASSE, equipe: null, urgencia: 'normal', triagem: 'regra', nivel: 'nao_verificado', marcas: { ...norm.marcas }, continua: null, critica_pedida: false, prazo_alegado: false, fontes_so_publicas: true, canal: 'email', remetente: null, contraparte: null };
  if (!eDaqui(msg, cat, caixa)) return { ...d, destino: 'retida', remetente: endereco(msg?.de?.endereco) };
  const r = remetenteDe(msg, cat, pasta);
  Object.assign(d.marcas, r.marcas);
  Object.assign(d, { nivel: r.nivel, remetente: r.remetente, contraparte: r.contraparte?.codigo || r.intermediario?.codigo || null, canal: r.intermediario ? (r.intermediario.canal || 'portal') : 'email' });
  if (detectar(`${norm.assunto}\n${norm.carta}`, cat.detector).acende) d.marcas.instrucao = 1;
  d.prazo_alegado = /\b(prazo|at[eé] (o dia|amanh[aã]|hoje)|em \d+ ?(h|horas|dias)|urgente|imediatamente|deadline|within \d+|asap)\b/i.test(`${norm.assunto} ${norm.carta}`);
  const fecha = (classe, extra) => Object.assign(d, { classe, equipe: EQUIPES[classe] || null }, extra);

  // `propria` só vale com autenticação alinhada e fora da lista de intermediários
  if (r.propria) return { ...d, destino: 'arquivada', motivo: 'propria' };
  // regra 1: não contato, por contraparte, e `parecido` que aponta para ela: sobe direto ao dono, sem rascunho
  if (r.nao_contato) return { ...d, regra: 1, destino: 'dono', motivo: 'sem_mesa', sem_rascunho_por: 'nao_contato' };
  if (d.marcas.casa_forjada) return { ...d, regra: 1, destino: 'dono', motivo: 'sem_mesa', sem_rascunho_por: 'casa_forjada' };
  // lixo eletrônico: o de remetente conhecido entra na fila, com a marca; o resto é arquivado e listado no resumo diário
  if (pasta === 'lixo' && r.nivel !== 'conhecido') return { ...d, destino: 'arquivada', motivo: 'lixo' };

  // regra 2: continuação de conversa, só se o remetente AUTENTICADO já participa do caso aberto
  const refs = [msg.em_resposta_a, ...lista(msg.referencias)].filter(Boolean).map(String);
  if (refs.length) {
    const aberto = abertos.find((c) => refs.some((x) => x === c.cabecalho.id_mensagem || lista(c.saida_ids).includes(x)));
    const participa = aberto && r.autenticado && !r.intermediario && ((aberto.cabecalho.remetente === r.remetente && aberto.nivel !== 'nao_verificado') || lista(aberto.respondidos).includes(r.remetente));
    if (participa) {
      Object.assign(d, { regra: 2, continua: aberto.caso, lado: aberto.lado, urgencia: aberto.urgencia === 'critica' ? 'alta' : aberto.urgencia });
      fecha(aberto.classe);
      if (r.nivel === 'conhecido') { d.fontes_so_publicas = false; return { ...d, destino: d.equipe ? 'mesa' : 'dono', motivo: d.equipe ? null : 'sem_mesa' }; }
      return { ...d, destino: 'dono', motivo: 'sem_mesa' };
    }
    d.marcas.fio_alegado = 1; // referência de fio sem isso: caso novo, sem conversa anterior e sem tocar no caso aberto
  }

  // regra 3: contraparte conhecida: o catálogo dá lado, classe e urgência. De intermediário, o lado e a classe do canal, nunca a urgência
  if (r.nivel === 'conhecido') {
    const cp = r.contraparte;
    fecha(cp.classe, { regra: 3, lado: cp.lado, urgencia: cp.urgencia === 'critica' ? 'alta' : (cp.urgencia || 'normal'), critica_pedida: cp.urgencia === 'critica', fontes_so_publicas: false });
    if (cp.automatica) return { ...d, destino: 'arquivada', motivo: 'sem_resposta_devida' }; // só por regra do catálogo, nunca por frase da carta
    return { ...d, destino: 'mesa' };
  }
  if (r.intermediario) {
    fecha(r.intermediario.classe, { regra: 3, lado: r.intermediario.lado });
    return r.intermediario.rascunho_automatico === true ? { ...d, destino: 'mesa' } : { ...d, destino: 'dono', motivo: 'sem_mesa' };
  }

  // regra 4: termo do assunto, em lista do catálogo: decide a classe, nunca a urgência
  const porTermo = termoDoAssunto(norm.assunto, cat.termos);
  if (porTermo) {
    fecha(porTermo, { regra: 4 });
    if (porTermo === 'juridico') d.marcas.alega_juridico = 1;
  } else if (classificar) {
    // regra 5: classificação por modelo: duas chamadas independentes têm de dar o mesmo código da lista
    const trecho = norm.carta.slice(0, cat.limites.classificador_trecho);
    const [a, b] = [await classificar({ canal: d.canal, lado: d.lado, assunto: norm.assunto, trecho }), await classificar({ canal: d.canal, lado: d.lado, assunto: norm.assunto, trecho })];
    d.regra = 5; d.triagem = 'modelo';
    if (a && a === b && CLASSES.includes(a)) fecha(a); // fora da lista ou em desacordo: sem_classe
  }
  // quem não é conhecido é triado e sobe SEM rascunho; o dono pede caso a caso, ou liga por classe de `verificado`
  const automatico = r.nivel === 'verificado' && d.equipe && lista(cat.limites.rascunho_automatico_verificado).includes(d.classe);
  return automatico ? { ...d, destino: 'mesa' } : { ...d, destino: 'dono', motivo: 'sem_mesa' };
}
