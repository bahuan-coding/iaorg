// A gravação que vai para a página pública: a regra de forma (o que pode estar nela) e a camada pública (o corte que
// tira de uma gravação tudo o que não pode sair). Vale INTERFACES.md, seções 2, 6 e 7, e ROTEIRO.md, regra 16: a
// pública mostra o tipo da ação e o papel de quem a faz, nunca o conteúdo, o nome, o rosto ou a marca.
//
// É provisório até a lista do que pode sair (AR-PRIV-001, da equipe da privacidade) existir: aqui está a régua da
// montagem, que é lista do que pode (chave fora da lista reprova) e nunca do que não pode.

export const FORMATO = 'iaorg-arena-gravacao';
const CODIGO = /^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/;
const CHAVE = /^[a-z][A-Za-z0-9_]{0,23}$/;

// As chaves que um envelope de trabalho pode ter dentro de `ev` (INTERFACES.md, seção 2, e o contrato das ações em
// DIRECAO.md). Só números, lógicos, nulos, códigos curtos, listas e objetos pequenos com o mesmo tipo de valor.
const CHAVES_EV = new Set([
  'tipo', 'ok', 'fase', 'estado', 'deduzido', 'assinatura', 'intencao', 'forca', 'tamanho', 'passos', 'passo', 'paralelo',
  'equipe', 'frente', 'papeis', 'modelo', 'oficio', 'id', 'idadeMs', 'resultado', 'remotos', 'commit', 'bateria',
  'passou', 'falhou', 'ritmo', 'volta', 'marcos', 'cumpridos', 'progresso', 'mediana', 'nota', 'formato', 'veredito',
  'alvo', 'ref', 'tipo_tarefa', 'agente', 'fim', 'faixa', 'n', 'total', 'gesto', 'acao', 'escala', 'energia', 'rajada',
  'quantos', 'notas', 'unidade', 'valor', 'referencia', 'causa', 'espera',
]);
// Dentro de ev.assinatura e de ev.commit (as duas peças com objeto).
const CHAVES_DENTRO = { assinatura: new Set(['energia', 'escala', 'intencao', 'rajada']), commit: new Set(['tipo', 'tamanho', 'ref']) };
// O que nunca vai à pública, mesmo que um dia apareça na lista de cima por engano: a fração da janela e da semana
// (a pública mostra só o estado da Ampulheta), o número da mana (só a faixa), o foco e as runas do pedido, e tudo o
// que é texto de gente.
const NUNCA = new Set(['janela', 'semana', 'fracao', 'foco', 'runas', 'assunto', 'titulo', 'texto', 'nome', 'email', 'repo', 'repositorio', 'caminho', 'arquivo', 'apelidos', 'epiteto', 'papel', 'foto', 'rosto', 'marca', 'conta']);
const CHAVES_HEROI = new Set(['quem', 'agente', 'nivel', 'historico']);
const CHAVES_CONFIG = new Set(['semente', 'inicioEm', 'fuso', 'publica', 'simulacao', 'versao', 'dados', 'projetos', 'herois', 'objetivo', 'fim']);
const CHAVES_TOPO = new Set(['formato', 'regras', 'planta', 'fonte', 'simulacao', 'config', 'envelopes']);
const LIMITES = { envelopes: 50_000, herois: 200, projetos: 64, lista: 64 };
// Os códigos que apontam para alguém ou para alguma coisa saem com um nome neutro, em ordem de aparição: o código de
// herói da gravação interna é um resumo curto (FNV de 32 bits, sem sal) do id de quem trabalha, e quem tiver uma lista
// de nomes acha quem é; o ref de um commit é o hash do commit no repositório, que é público e tem assunto e autor. Na
// pública: heróis h1, h2…; ids e refs r1, r2… (o mesmo valor de dentro vira sempre o mesmo valor de fora, então o motor
// continua casando o desfeito com o commit e o destravado com o bloqueado).
const HEROI_NEUTRO = /^h[0-9]{1,3}$/;
const REF_NEUTRO = /^r[0-9]{1,5}$/;
const CHAVES_REF = new Set(['id', 'ref', 'referencia']);
const CARA_DE_HASH = /^[0-9a-f]{7,40}$/i;

// Os valores que apontam para alguém ou para alguma coisa, por lista do que pode (A4 da auditoria de 03/12/2026: um
// código livre leva nome de gente ou de empresa tão bem quanto uma chave livre). Fora da lista, a regra reprova e a
// camada pública corta (ou troca pelo rótulo neutro, sempre o mesmo para o mesmo valor de dentro):
//  - projeto (o do envelope e os de config.projetos) e ev.frente: uma das três rotas, ou p1, p2… (o motor só usa a
//    ordem em que aparecem, e a frente casa com o projeto pelo mesmo rótulo);
//  - ev.equipe: o ofício de uma equipe desta lista e um número (elenco-3, juri-mapa-r2); outra, outras-x1, outras-x2…;
//  - ev.agente: só verdadeiro ou falso (a classe: é agente de IA ou não);
//  - ev.modelo: a família do modelo, desta lista;
//  - as chaves do histórico de um herói: os tipos de commit;
//  - ev.bateria: o nome de uma bateria de testes do repositório.
export const ROTAS = new Set(['cima', 'meio', 'baixo']);
const PROJETO_NEUTRO = /^p[0-9]{1,2}$/;
const PAPEIS = ['outras', 'elenco', 'auditoria', 'juri', 'juri-mapa', 'juri-partida', 'juri-elenco', 'mapa', 'medicao', 'partida', 'roteiro', 'roadmap',
  'plataforma', 'privacidade', 'interna', 'dados', 'repasse', 'testes', 'acervo', 'desempenho', 'interface', 'historia', 'som', 'biblioteca', 'campanha',
  'editor', 'lancamento', 'multiempresa', 'reprise', 'unidades', 'acesso'];
const EQUIPE = new RegExp(`^(${PAPEIS.join('|')})-([0-9]{1,3}|r[0-9]{1,2}|x[0-9]{1,3})$`);
const MODELOS = new Set(['haiku', 'sonnet', 'opus', 'fable']);
const TIPOS_COMMIT = new Set(['feat', 'fix', 'refactor', 'perf', 'test', 'docs', 'chore']);
const BATERIAS = new Set(['test-access', 'test-assinatura', 'test-cache', 'test-customer', 'test-economy', 'test-knowledge', 'test-nossa-historia', 'test-partida',
  'test-ponte', 'test-postgres', 'test-repasse', 'test-routines', 'test-rpg', 'test-social-images', 'test-som', 'test-station', 'test-vitrine', 'test-whatsapp-ads', 'test-workbench']);
const projetoOk = (v) => typeof v === 'string' && (ROTAS.has(v) || PROJETO_NEUTRO.test(v));
// a regra de cada valor de ev que aponta para alguém: devolve true se o valor pode sair
const VALOR_EV = {
  frente: (v) => v === null || projetoOk(v),
  equipe: (v) => v === null || (typeof v === 'string' && EQUIPE.test(v)),
  agente: (v) => typeof v === 'boolean',
  modelo: (v) => v === null || (typeof v === 'string' && MODELOS.has(v)),
  bateria: (v) => v === null || (typeof v === 'string' && BATERIAS.has(v)),
};

const inteiro = (v) => Number.isInteger(v);
const numero = (v) => typeof v === 'number' && Number.isFinite(v);

/**
 * Confere uma gravação para a página pública. Devolve a lista de erros (vazia: passa). Cada erro diz onde e o quê,
 * sem repetir o valor (um valor errado pode ser justamente o que não pode sair).
 */
export function errosDaGravacaoPublica(g) {
  const erros = [];
  const erro = (onde, oque) => { if (erros.length < 50) erros.push(`${onde}: ${oque}`); };
  if (!g || typeof g !== 'object' || Array.isArray(g)) return ['gravação: não é um objeto'];
  for (const k of Object.keys(g)) if (!CHAVES_TOPO.has(k)) erro('gravação', `chave fora da lista (${k.slice(0, 24)})`);
  if (g.formato !== FORMATO) erro('formato', 'não é uma gravação da Arena');
  if (!inteiro(g.regras) || g.regras < 1 || g.regras > 99) erro('regras', 'versão das regras inválida');
  if (g.planta !== 'arena-tres-rotas') erro('planta', 'planta desconhecida');
  if (typeof g.fonte !== 'string' || !CODIGO.test(g.fonte)) erro('fonte', 'não é um código');
  if (g.simulacao !== false) erro('simulacao', 'a pública não leva simulação (AR-PUBL-027): a gravação tem que dizer simulacao: false');
  const c = g.config;
  if (!c || typeof c !== 'object' || Array.isArray(c)) erro('config', 'ausente');
  else {
    for (const k of Object.keys(c)) if (!CHAVES_CONFIG.has(k)) erro('config', `chave fora da lista (${k.slice(0, 24)})`);
    if (c.publica !== true) erro('config.publica', 'tem que ser true');
    if (c.simulacao !== undefined && c.simulacao !== false) erro('config.simulacao', 'a pública não leva simulação');
    for (const k of ['semente', 'inicioEm', 'fuso', 'versao', 'fim']) if (c[k] !== undefined && !inteiro(c[k])) erro(`config.${k}`, 'não é inteiro');
    if (!inteiro(c.inicioEm)) erro('config.inicioEm', 'obrigatório');
    if (c.dados !== undefined && c.dados !== 'reais') erro('config.dados', 'só "reais"');
    if (c.projetos !== undefined && (!Array.isArray(c.projetos) || c.projetos.length > LIMITES.projetos || !c.projetos.every(projetoOk))) erro('config.projetos', 'só as rotas ou rótulos neutros (p1, p2…)');
    if (!Array.isArray(c.herois) || c.herois.length > LIMITES.herois) erro('config.herois', 'lista ausente ou grande demais');
    else c.herois.forEach((h, i) => {
      if (!h || typeof h !== 'object') return erro(`config.herois[${i}]`, 'não é objeto');
      for (const k of Object.keys(h)) if (!CHAVES_HEROI.has(k)) erro(`config.herois[${i}]`, `chave fora da lista (${k.slice(0, 24)})`);
      if (typeof h.quem !== 'string' || !HEROI_NEUTRO.test(h.quem)) erro(`config.herois[${i}].quem`, 'não é código neutro (h1, h2…)');
      if (h.agente !== undefined && typeof h.agente !== 'boolean') erro(`config.herois[${i}].agente`, 'não é lógico');
      // o nível exato ordena as pessoas por volume de trabalho: não vai à pública (decisão de 05/12/2026)
      if (h.nivel !== undefined && h.nivel !== null) erro(`config.herois[${i}].nivel`, 'o nível exato não vai à pública');
      if (h.historico !== undefined) {
        if (!h.historico || typeof h.historico !== 'object' || Array.isArray(h.historico)) erro(`config.herois[${i}].historico`, 'não é objeto');
        else for (const [k, v] of Object.entries(h.historico)) if (!TIPOS_COMMIT.has(k) || !(inteiro(v) && v >= 0)) erro(`config.herois[${i}].historico`, 'só contagens por tipo de commit');
      }
    });
    if (c.objetivo !== undefined && c.objetivo !== null) {
      const o = c.objetivo;
      if (typeof o !== 'object' || Array.isArray(o)) erro('config.objetivo', 'não é objeto');
      else for (const [k, v] of Object.entries(o)) {
        if (!['id', 'marcos', 'tarefas'].includes(k)) erro('config.objetivo', `chave fora da lista (${k.slice(0, 24)})`);
        else if (k === 'id' ? !(typeof v === 'string' && REF_NEUTRO.test(v)) : !(inteiro(v) && v >= 0)) erro(`config.objetivo.${k}`, 'valor inválido (o id é neutro: r1, r2…)');
      }
    }
  }
  const env = g.envelopes;
  if (!Array.isArray(env) || !env.length || env.length > LIMITES.envelopes) { erro('envelopes', 'lista ausente, vazia ou grande demais'); return erros; }
  let seqAntes = -Infinity, emAntes = -Infinity;
  env.forEach((e, i) => {
    const onde = `envelopes[${i}]`;
    if (!e || typeof e !== 'object' || Array.isArray(e)) return erro(onde, 'não é objeto');
    for (const k of Object.keys(e)) if (!['seq', 'em', 'quem', 'projeto', 'ev'].includes(k)) erro(onde, `chave fora da lista (${k.slice(0, 24)})`);
    if (!inteiro(e.seq) || e.seq <= seqAntes) erro(`${onde}.seq`, 'tem que crescer');
    if (!inteiro(e.em) || e.em < emAntes) erro(`${onde}.em`, 'tem que andar para frente');
    seqAntes = e.seq; emAntes = e.em;
    if (e.quem !== undefined && !(typeof e.quem === 'string' && HEROI_NEUTRO.test(e.quem))) erro(`${onde}.quem`, 'não é código neutro (h1, h2…)');
    if (e.projeto !== undefined && !projetoOk(e.projeto)) erro(`${onde}.projeto`, 'não é uma rota nem rótulo neutro (p1, p2…)');
    const ev = e.ev;
    if (!ev || typeof ev !== 'object' || Array.isArray(ev)) return erro(`${onde}.ev`, 'não é objeto');
    if (typeof ev.tipo !== 'string' || !CODIGO.test(ev.tipo)) erro(`${onde}.ev.tipo`, 'não é código');
    if (ev.tipo === 'nivel') erro(`${onde}.ev.tipo`, 'evento de nível não vai à pública');
    for (const [k, v] of Object.entries(ev)) {
      if (NUNCA.has(k)) { erro(`${onde}.ev`, `chave que nunca vai à pública (${k})`); continue; }
      if (!CHAVES_EV.has(k)) { erro(`${onde}.ev`, `chave fora da lista (${k.slice(0, 24)})`); continue; }
      if (VALOR_EV[k] && !VALOR_EV[k](v)) { erro(`${onde}.ev.${k}`, 'valor fora da lista do que pode (nome de gente ou de empresa não sai)'); continue; }
      const dentro = CHAVES_DENTRO[k];
      if (dentro) {
        if (!v || typeof v !== 'object' || Array.isArray(v)) { erro(`${onde}.ev.${k}`, 'não é objeto'); continue; }
        for (const [k2, v2] of Object.entries(v)) {
          if (!dentro.has(k2)) erro(`${onde}.ev.${k}`, `chave fora da lista (${k2.slice(0, 24)})`);
          else if (!folha(v2)) erro(`${onde}.ev.${k}.${k2}`, 'valor que não é número, lógico ou código');
          else if (k2 === 'ref' && !(typeof v2 === 'string' && REF_NEUTRO.test(v2))) erro(`${onde}.ev.${k}.ref`, 'ref não neutro (r1, r2…): o hash liga ao repositório público');
        }
        continue;
      }
      if (Array.isArray(v)) { if (v.length > LIMITES.lista || !v.every(folha)) erro(`${onde}.ev.${k}`, 'lista com valor que não é número, lógico ou código'); continue; }
      if (v && typeof v === 'object') {
        // objeto pequeno de contagens (ex.: equipes chamadas): chaves de código e valores de folha, um nível só
        const ent = Object.entries(v);
        if (ent.length > LIMITES.lista || !ent.every(([k2, v2]) => CODIGO.test(k2) && folha(v2))) erro(`${onde}.ev.${k}`, 'objeto com chave ou valor fora da regra');
        continue;
      }
      if (!folha(v)) erro(`${onde}.ev.${k}`, 'valor que não é número, lógico ou código');
      else if (CHAVES_REF.has(k) && v !== null && !(typeof v === 'string' && REF_NEUTRO.test(v))) erro(`${onde}.ev.${k}`, 'id ou ref não neutro (r1, r2…)');
    }
  });
  // nada com cara de hash de commit, em lugar nenhum (liga a pública ao assunto e ao autor no repositório público)
  const varrer = (v, onde) => {
    if (typeof v === 'string') { if (CARA_DE_HASH.test(v) && /[0-9]/.test(v) && /[a-f]/i.test(v)) erro(onde, 'valor com cara de hash de commit'); }
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) varrer(x, `${onde}.${k}`);
  };
  varrer(g, 'gravação');
  return erros;
}
const folha = (v) => v === null || typeof v === 'boolean' || numero(v) || (typeof v === 'string' && CODIGO.test(v));

/**
 * A camada pública de uma gravação: um corte, nunca uma tradução. Fica o que está na lista; o resto sai sem deixar
 * rastro (o nome, o epíteto e os apelidos dos heróis, o time e a marca, a fração da janela e da semana, a mana em
 * número, qualquer texto). Não inventa nada: um envelope que perde o tipo sai inteiro.
 */
export function camadaPublica(g) {
  const c = g?.config || {};
  const codigoOu = (v) => (typeof v === 'string' && CODIGO.test(v) ? v : undefined);
  const neutro = (prefixo) => { const m = new Map(); return (v) => { if (!m.has(v)) m.set(v, `${prefixo}${m.size + 1}`); return m.get(v); }; };
  const heroi = neutro('h');
  const ref = neutro('r');
  // projeto e frente: as rotas ficam; o resto vira p1, p2… (o mesmo rótulo para o projeto e para a frente)
  const projNeutro = neutro('p');
  const projeto = (v) => (typeof v !== 'string' || !v ? undefined : ROTAS.has(v) ? v : projNeutro(v));
  const outras = neutro('outras-x');
  const equipe = (v) => (typeof v !== 'string' || !v ? undefined : EQUIPE.test(v) ? v : outras(v));
  const herois = (Array.isArray(c.herois) ? c.herois : []).slice(0, LIMITES.herois).map((h) => {
    const q = codigoOu(h?.quem);
    if (!q) return null;
    const out = { quem: heroi(q) };
    if (typeof h.agente === 'boolean') out.agente = h.agente;
    if (h.historico && typeof h.historico === 'object' && !Array.isArray(h.historico)) {
      const hist = {};
      for (const [k, v] of Object.entries(h.historico)) if (TIPOS_COMMIT.has(k) && inteiro(v) && v >= 0) hist[k] = v;
      out.historico = hist;
    }
    return out;
  }).filter(Boolean);
  const config = { semente: inteiro(c.semente) ? c.semente : 1, inicioEm: c.inicioEm, fuso: inteiro(c.fuso) ? c.fuso : -180, publica: true, simulacao: false };
  if (inteiro(c.versao)) config.versao = c.versao;
  config.dados = 'reais';
  if (Array.isArray(c.projetos)) config.projetos = c.projetos.map(projeto).filter(Boolean).slice(0, LIMITES.projetos);
  config.herois = herois;
  if (c.objetivo && typeof c.objetivo === 'object') {
    const o = {};
    if (codigoOu(c.objetivo.id)) o.id = ref(c.objetivo.id);
    if (inteiro(c.objetivo.marcos) && c.objetivo.marcos >= 0) o.marcos = c.objetivo.marcos;
    if (inteiro(c.objetivo.tarefas) && c.objetivo.tarefas >= 0) o.tarefas = c.objetivo.tarefas;
    config.objetivo = o;
  }
  if (inteiro(c.fim)) config.fim = c.fim;
  const envelopes = [];
  for (const e of Array.isArray(g?.envelopes) ? g.envelopes : []) {
    if (!e || !inteiro(e.seq) || !inteiro(e.em) || !e.ev || typeof e.ev !== 'object') continue;
    const ev = {};
    for (const [k, v] of Object.entries(e.ev)) {
      if (NUNCA.has(k) || !CHAVES_EV.has(k)) continue;
      if (k === 'agente') { ev.agente = v === true || (typeof v === 'string' && v !== ''); continue; }
      if (k === 'frente') { const f = v === null ? null : projeto(v); if (f !== undefined) ev.frente = f; continue; }
      if (k === 'equipe') { const q = v === null ? null : equipe(v); if (q !== undefined) ev.equipe = q; continue; }
      if (VALOR_EV[k] && !VALOR_EV[k](v)) continue; // modelo e bateria fora da lista: saem
      const dentro = CHAVES_DENTRO[k];
      if (dentro) {
        if (!v || typeof v !== 'object' || Array.isArray(v)) continue;
        const o = {};
        for (const [k2, v2] of Object.entries(v)) if (dentro.has(k2) && folha(v2)) o[k2] = k2 === 'ref' ? (v2 === null ? null : ref(v2)) : v2;
        ev[k] = o;
      } else if (Array.isArray(v)) {
        const l = v.filter(folha).slice(0, LIMITES.lista);
        if (l.length === v.length) ev[k] = l;
      } else if (v && typeof v === 'object') {
        const ent = Object.entries(v).filter(([k2, v2]) => CODIGO.test(k2) && folha(v2)).slice(0, LIMITES.lista);
        ev[k] = Object.fromEntries(ent);
      } else if (folha(v)) ev[k] = CHAVES_REF.has(k) && v !== null ? ref(v) : v;
    }
    if (typeof ev.tipo !== 'string' || ev.tipo === 'nivel') continue;
    const out = { seq: e.seq, em: e.em };
    if (codigoOu(e.quem)) out.quem = heroi(e.quem);
    const pj = projeto(e.projeto);
    if (pj) out.projeto = pj;
    out.ev = ev;
    envelopes.push(out);
  }
  return { formato: FORMATO, regras: inteiro(g?.regras) ? g.regras : 3, planta: 'arena-tres-rotas', fonte: 'publica', simulacao: false, config, envelopes };
}

/** A data do que a gravação mostra, para a página dizer "reprise de quando" (dd/mm/aaaa, ou o intervalo). */
export function dataDaGravacao(g) {
  const fuso = (inteiro(g?.config?.fuso) ? g.config.fuso : -180) * 60_000;
  const env = Array.isArray(g?.envelopes) ? g.envelopes : [];
  if (!env.length) return '';
  const fmt = (ms) => { const d = new Date(ms + fuso); return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`; };
  const a = fmt(env[0].em), b = fmt(env.at(-1).em);
  if (a === b) return a;
  return a.slice(6) === b.slice(6) ? `${a.slice(0, 5)} a ${b}` : `${a} a ${b}`;
}
