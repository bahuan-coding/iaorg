// Teste da assinatura do pedido (sem rede: nada sai da máquina, nenhum serviço de fora).
// Cobre: (1) a cópia no hook é igual, letra por letra, ao bloco de public/assinatura.js; (2) 200 pedidos sintéticos
// cheios de nomes, valores, e-mails, chaves, caminhos e comandos: nada disso sai, em nível nenhum, nem do hook, nem do
// servidor, nem da vitrine; (3) só campos e valores das listas; (4) o que cada nível deixa sair: as runas (palavras do
// próprio pedido) em nível nenhum, até o dono decidir; (5) o tempo do cálculo com pedidos patológicos (o hook nunca
// atrasa quem trabalha) e o teto de 20 mil caracteres; (6) "constructor" e outras chaves do protótipo.
// Uso: node scripts/test-assinatura.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Pasta de dados própria: o teste cria uma empresa e não pode tocar em dados de verdade.
process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-teste-assinatura-'));
process.env.APP_SECRET ||= 'teste-assinatura';

const A = await import('../public/assinatura.js');
const hook = await import('../plugins/iaorg/hooks/estacao.mjs');
const est = await import('../server/station.js');
const V = await import('../server/vitrine.js');
const { createCompany } = await import('../server/companies.js');

let fail = 0;
const check = (label, ok) => { console.log(`${ok ? 'OK  ' : 'FALHOU'} ${label}`); if (!ok) fail++; };

// ---------------- 1. paridade letra por letra ----------------
const INICIO = '// ==== início do bloco copiado no hook ====';
const FIM = '// ==== fim do bloco copiado no hook ====';
const bloco = (arquivo) => {
  const t = fs.readFileSync(new URL(arquivo, import.meta.url), 'utf8');
  const i = t.indexOf(INICIO), f = t.indexOf(FIM);
  const unico = t.split(INICIO).length === 2 && t.split(FIM).length === 2;
  return unico && i >= 0 && f > i ? t.slice(i, f + FIM.length) : null;
};
const bPublico = bloco('../public/assinatura.js');
const bHook = bloco('../plugins/iaorg/hooks/estacao.mjs');
check('os dois arquivos têm o bloco, com um início e um fim cada', !!bPublico && !!bHook && bPublico.split('\n').length > 100);
check(`a cópia no hook é igual, letra por letra, ao bloco de public/assinatura.js (${bPublico?.split('\n').length ?? 0} linhas)`, !!bPublico && bPublico === bHook);
if (bPublico && bHook && bPublico !== bHook) {
  const l1 = bPublico.split('\n'), l2 = bHook.split('\n');
  const i = l1.findIndex((l, k) => l !== l2[k]);
  console.log(`   primeira diferença na linha ${i + 1} do bloco:\n   público: ${l1[i]}\n   hook:    ${l2[i]}`);
}
const NOMES_EXPORTADOS = ['INTENCOES', 'FOCOS', 'ESCALAS', 'MAX_FOCO', 'MAX_RUNAS', 'MAX_RAJADA', 'RUNAS_SAEM', 'RUNAS', 'semAcento', 'palavrasDoPedido', 'assinaturaDoPedido', 'assinaturaValida', 'assinaturaDoNivel'];
check('o hook exporta os mesmos nomes do bloco', NOMES_EXPORTADOS.every((n) => n in A && n in hook && typeof A[n] === typeof hook[n]));
check('listas iguais no hook e no público', ['INTENCOES', 'FOCOS', 'ESCALAS', 'RUNAS'].every((n) => JSON.stringify(A[n]) === JSON.stringify(hook[n])));
check('dicionário de runas sem repetição e só com letras', new Set(A.RUNAS).size === A.RUNAS.length && A.RUNAS.every((r) => /^\p{L}+$/u.test(r)));

// ---------------- 2. pedidos sintéticos cheios de segredo ----------------
// Gerador com semente: o teste dá sempre os mesmos 200 pedidos.
let semente = 20261202;
const sorte = () => { semente = (semente + 0x6d2b79f5) | 0; let t = Math.imul(semente ^ (semente >>> 15), 1 | semente); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const um = (lista) => lista[Math.floor(sorte() * lista.length)];

// Tudo o que é segredo. Nada disto pode aparecer em saída nenhuma. Nenhum item é palavra do dicionário de runas.
const NOMES = ['Mariana Albuquerque', 'Teodoro Vasques', 'Lívia Sampaio', 'Joana Prado', 'Rogério Quintela', 'Beatriz Nogueira', 'Otávio Rezende'];
// Nomes próprios que também são palavras do dicionário: no meio da frase, com maiúscula, nunca viram runa.
const NOMES_DE_DICIONARIO = [['Paulo Castelo', 'castelo'], ['Ana Lobo', 'lobo'], ['Lúcia Estrela', 'estrela'], ['Banco Prata', 'prata'], ['Hotel Farol', 'farol'], ['Clínica Jardim', 'jardim']];
const EMPRESAS = ['Acme Pagamentos', 'Zeta Seguros', 'Banco Fictício', 'Fênix Logística', 'Quimera Saúde'];
const VALORES = ['R$ 1.234,56', 'US$ 99.90', '37,5%', 'conta 1234-5', 'CPF 123.456.789-09', 'CNPJ 12.345.678/0001-90', '4111 1111 1111 1111', 'agência 0042'];
const EMAILS = ['fulano@empresa-secreta.com.br', 'ana.lobo@zeta-seguros.io', 'financeiro+cobranca@quimera.med.br'];
const CHAVES = ['sk-ant-api03-FALSOxyz', 'iaorg_tokenFalso123ABC', 'ghp_FALSOabc123def456', 'AKIAFALSO1234567890', 'xoxb-FALSO-123-456', 'senhaSuperSecreta', 'MESTRAOCULTA'];
const CAMINHOS = ['/home/fulano/projetos/fenix/src/pagamento.js', 'C:\\Users\\fulano\\segredos.txt', '~/.ssh/id_ed25519', './dados_clientes.csv', 'src/torre/ponte.js', '/etc/shadow'];
const URLS = ['https://interno.empresa-secreta.com.br/painel?token=abc', 'http://10.0.0.7:8080/admin'];
const COMANDOS = ['rm -rf /segredo', 'psql -c "select * from clientes"', 'curl -H "Authorization: Bearer xyz"', 'export SENHA_DO_BANCO=hunter'];
const FRASES = ['conserta a torre do castelo agora', 'cria uma ponte nova no mundo', 'MELHORA TUDO!!! URGENTE', 'explica o mapa da equipe', 'revisa o código do servidor', 'planeja a missão épica do dragão',
  'lança a versão final hoje', 'oi, tudo bem?', 'ajuste pequeno no botão', 'reescreva a plataforma inteira do zero, gigante', 'teste a forja e a bigorna', 'procure o erro na tela'];
const COMPONENTES = [NOMES, EMPRESAS, VALORES, EMAILS, CHAVES, CAMINHOS, URLS, COMANDOS];

// O que se procura em cada saída: o segredo inteiro (como trecho) e cada pedaço dele (como palavra inteira: nomes,
// sobrenomes, pedaços de chave, de e-mail e de caminho, números de 3 dígitos ou mais). Ficam de fora os pedaços que são
// palavras que a saída pode ter por direito (as das listas e os nomes dos campos), senão o teste acusaria a si mesmo.
const PODE = new Set([...A.RUNAS, ...A.FOCOS, ...A.INTENCOES, ...A.ESCALAS, 'v', 'nivel', 'tipo', 'assinatura', 'energia', 'escala', 'intencao', 'rajada', 'foco', 'runas', 'estacao', 'id', 'ev', 'ativo', 'pedido', 'presenca', 'atividade', 'detalhe'].map((p) => A.semAcento(p)));
const palavrasDe = (s) => (s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).map((p) => A.semAcento(p));
const pedacos = (s) => palavrasDe(s).filter((p) => (/^\d+$/.test(p) ? p.length >= 3 : p.length >= 3) && !PODE.has(p));
const SEGREDOS = [...new Set([...COMPONENTES.flat(), ...NOMES_DE_DICIONARIO.map(([n]) => n)])];
const PEDACOS = new Set(SEGREDOS.flatMap(pedacos));

const pedidos = [];
for (let i = 0; i < 200; i++) {
  const partes = [];
  const n = 3 + Math.floor(sorte() * 6);
  for (let k = 0; k < n; k++) partes.push(sorte() < 0.35 ? um(FRASES) : um(um(COMPONENTES)));
  // um nome de dicionário no meio da frase a cada três pedidos
  if (i % 3 === 0) partes.splice(1, 0, `o cliente ${um(NOMES_DE_DICIONARIO)[0]} pediu`);
  const juntar = um([' ', ', ', '. ', '\n', ' — ', '; ']);
  pedidos.push(partes.join(juntar));
}
pedidos.push('', '   ', '!!!', 'a'.repeat(30_000), '🔥'.repeat(500), 'Torre Castelo Ponte'); // limites

// Lista do que pode sair, campo a campo. `local` é o cálculo que fica na máquina (assinaturaDoPedido): só ele tem runas.
// Até o dono decidir (auditoria de 03/12, achado A1), nenhum nível manda runas.
const CAMPOS = { atividade: ['energia', 'escala', 'intencao', 'rajada'], detalhe: ['energia', 'escala', 'intencao', 'rajada', 'foco'], local: ['energia', 'escala', 'intencao', 'rajada', 'foco', 'runas'] };
function assinaturaNaLista(a, nivel) {
  if (!a || typeof a !== 'object') return false;
  if (!Object.keys(a).every((k) => CAMPOS[nivel].includes(k))) return false;
  if (!(typeof a.energia === 'number' && a.energia >= 0 && a.energia <= 1)) return false;
  if (!A.ESCALAS.includes(a.escala) || !A.INTENCOES.includes(a.intencao)) return false;
  if (!(Number.isInteger(a.rajada) && a.rajada >= 1 && a.rajada <= A.MAX_RAJADA)) return false;
  if ('foco' in a && !(Array.isArray(a.foco) && a.foco.length >= 1 && a.foco.length <= A.MAX_FOCO && a.foco.every((f) => A.FOCOS.includes(f)) && new Set(a.foco).size === a.foco.length)) return false;
  if ('runas' in a && !(Array.isArray(a.runas) && a.runas.length >= 1 && a.runas.length <= A.MAX_RUNAS && a.runas.every((r) => A.RUNAS.includes(r)) && new Set(a.runas).size === a.runas.length)) return false;
  return true;
}
const vazou = (texto) => {
  const baixo = texto.toLowerCase();
  const inteiras = new Set(palavrasDe(texto));
  return [...SEGREDOS.filter((s) => baixo.includes(s.toLowerCase())), ...[...PEDACOS].filter((p) => inteiras.has(p))];
};
// A régua do vazamento pega o que deve pegar (senão um teste que nunca acusa passaria por bom).
check('a régua do vazamento acusa um segredo plantado (inteiro, pedaço de nome, de chave e número)', vazou('{"x":"Teodoro Vasques"}').length > 0 && vazou('{"runas":["albuquerque"]}').length > 0 && vazou('{"t":"tokenfalso123abc"}').length > 0 && vazou('{"t":"iaorg_tokenFalso123ABC"}').length > 0 && vazou('{"n":4111}').length > 0 && vazou('{"energia":0.35,"escala":"media","runas":["torre","castelo"]}').length === 0);

// Uma empresa com uma pessoa, para passar a saída do servidor pela vitrine.
const store = createCompany('empresa-teste-assinatura', 'Teste');
store.state.agents.push({ id: 'p1', kind: 'human', userSub: 'sub-p1', appRole: 'owner', name: 'Mariana Albuquerque', role: 'Dona', color: '#123456' });

const vazamentos = [];
let foraDaLista = 0, presencaComAssinatura = 0, atividadeComFoco = 0, vitrineComFoco = 0, recusados = 0, diferencasCopia = 0;
let runasDeNomeProprio = 0, runasLocais = 0, runasQueSairam = 0;
const tudoQueSaiu = [];
for (const [i, pedido] of pedidos.entries()) {
  const rajada = 1 + (i % 25); // passa do teto de propósito
  const a = hook.assinaturaDoPedido(pedido, { rajada });
  if (JSON.stringify(a) !== JSON.stringify(A.assinaturaDoPedido(pedido, { rajada }))) diferencasCopia++;
  if (!assinaturaNaLista(a, 'local')) { foraDaLista++; console.log('   fora da lista:', JSON.stringify(a)); }
  if (a.runas) runasLocais++;
  // nome próprio com maiúscula no meio da frase nunca vira runa
  for (const [nome, palavra] of NOMES_DE_DICIONARIO) {
    if (pedido.includes(`o cliente ${nome} pediu`) && !new RegExp(`(^|\\s)${palavra}(\\s|$|[,.;!?])`, 'i').test(pedido.replace(`o cliente ${nome} pediu`, '')) && (a.runas || []).includes(palavra)) runasDeNomeProprio++;
  }
  for (const nivel of hook.NIVEIS) {
    const entrada = { hook_event_name: 'UserPromptSubmit', prompt: pedido, cwd: '/home/fulano/projetos/fenix' };
    const evs = hook.reduzir(entrada, nivel, { assinatura: a });
    const saida = [];
    saida.push(JSON.stringify(evs));
    const ev = evs[0];
    if (nivel === 'presenca' && (ev.tipo !== 'ativo' || 'assinatura' in ev)) presencaComAssinatura++;
    if (nivel === 'atividade' && (!assinaturaNaLista(ev.assinatura, 'atividade'))) atividadeComFoco++;
    if (nivel === 'detalhe' && !assinaturaNaLista(ev.assinatura, 'detalhe')) foraDaLista++;
    if (ev.assinatura?.runas) runasQueSairam++;
    // o servidor, com o que o hook monta e com o cálculo local inteiro (quem tentasse mandar as runas mesmo assim)
    let validado;
    try { validado = est.validarEvento(ev); } catch { recusados++; continue; }
    const doServidor = est.eventoPublico(validado);
    const forcado = est.validarEvento({ ...ev, assinatura: a });
    saida.push(JSON.stringify(validado), JSON.stringify(doServidor), JSON.stringify(forcado), JSON.stringify(est.eventoPublico({ ...ev, assinatura: a })));
    if (validado.assinatura?.runas || doServidor.assinatura?.runas || forcado.assinatura?.runas || est.eventoPublico({ ...ev, assinatura: a }).assinatura?.runas) runasQueSairam++;
    if (nivel === 'presenca' && 'assinatura' in validado) presencaComAssinatura++;
    if (nivel === 'atividade' && validado.assinatura && !assinaturaNaLista(validado.assinatura, 'atividade')) atividadeComFoco++;
    // a vitrine, com o que o servidor manda e com o evento cru do hook (quem tentasse pular o servidor)
    for (const bruto of [doServidor, ev]) {
      const pub = V.eventoPublico(store, { type: 'estacao', id: 'p1', estacao: { on: true, kind: bruto.tipo }, ev: bruto });
      saida.push(JSON.stringify(pub));
      if (pub?.ev?.assinatura && !assinaturaNaLista(pub.ev.assinatura, 'atividade')) vitrineComFoco++;
    }
    const tudo = saida.join('\n');
    tudoQueSaiu.push(tudo);
    const v = vazou(tudo);
    if (v.length) vazamentos.push({ i, nivel, v });
  }
}
check(`${pedidos.length} pedidos: a cópia do hook dá a mesma assinatura que public/assinatura.js`, diferencasCopia === 0);
check(`${pedidos.length} pedidos × 3 níveis: nenhum nome, valor, e-mail, chave, caminho, endereço ou comando sai (hook, servidor e vitrine)`, vazamentos.length === 0 || (console.log('   vazou:', JSON.stringify(vazamentos.slice(0, 5))), false));
check('só campos da lista, valores das listas e números nos limites', foraDaLista === 0);
check('presença: nada de assinatura (o pedido vira "ativo")', presencaComAssinatura === 0);
check('atividade: assinatura sem foco e sem runas, no hook e no servidor', atividadeComFoco === 0);
check('vitrine: nunca foco nem runas, nem com o evento cru do hook no nível detalhe', vitrineComFoco === 0);
check('o servidor aceita tudo o que o hook monta', recusados === 0);
check('cálculo local: nome próprio com maiúscula no meio da frase não vira runa ("o cliente Paulo Castelo pediu")', runasDeNomeProprio === 0);
check(`runas em nível nenhum: o cálculo local acha runas em ${runasLocais} de ${pedidos.length} pedidos, e nenhuma sai do hook nem do servidor, nem forçada (${runasQueSairam})`, runasLocais >= 50 && runasQueSairam === 0);
check('o texto inteiro de nenhum pedido aparece em saída nenhuma', pedidos.filter((p) => p.trim().length >= 12).every((p) => tudoQueSaiu.every((t) => !t.includes(p))));

// ---------------- 3. regras da leitura (o cálculo local: as runas ficam na máquina) ----------------
const runasDe = (t) => A.assinaturaDoPedido(t).runas || [];
check('palavra com número, @, barra, ponto no meio ou sublinhado nunca vira runa', runasDe('torre1 forja@x ponte/x mapa.js dados_cliente castelo-2 a.torre').length === 0);
check('a ordem das runas não segue a ordem do texto (contagem, e no empate a ordem do dicionário)', JSON.stringify(runasDe('dragão torre fogo')) === JSON.stringify(runasDe('fogo torre dragão')) && JSON.stringify(runasDe('dragão torre fogo')) === JSON.stringify(['fogo', 'torre', 'dragão']));
check('runa sai na forma do dicionário, com acento, venha com ou sem acento', JSON.stringify(runasDe('agua e dragao')) === JSON.stringify(['água', 'dragão']));
check('no máximo 4 runas e 3 focos', (() => { const a = A.assinaturaDoPedido('fogo água terra ar vento gelo tela dados teste infra docs mundo'); return a.runas.length === 4 && a.foco.length === 3; })());
check('mesma entrada, mesma assinatura (sem sorteio, sem relógio)', JSON.stringify(A.assinaturaDoPedido(pedidos[7], { rajada: 2 })) === JSON.stringify(A.assinaturaDoPedido(pedidos[7], { rajada: 2 })));
check('rajada limitada de 1 a 20', A.assinaturaDoPedido('oi', { rajada: 999 }).rajada === 20 && A.assinaturaDoPedido('oi', { rajada: -3 }).rajada === 1 && A.assinaturaDoPedido('oi', { rajada: 'x' }).rajada === 1);

// assinaturaValida é a lista do que pode: o servidor e a vitrine conferem tudo o que chega com ela
const lixo = JSON.parse('{"energia":"1e309","escala":"gigante","intencao":"hackear","rajada":1e9,"foco":["mundo","x","mundo","dados","ia","visual"],"runas":["torre","<script>","fogo","água","ar","raio","sol"],"texto":"segredo","__proto__":{"admin":true}}');
const limpo = A.assinaturaValida(lixo);
check('assinaturaValida: só campos da lista, valores trocados pelo padrão, foco filtrado e cortado, runas descartadas', JSON.stringify(limpo) === JSON.stringify({ energia: 0.15, escala: 'media', intencao: 'conversar', rajada: 20, foco: ['mundo', 'dados', 'ia'] }) && !('admin' in limpo));
check('RUNAS_SAEM é false nas duas cópias, e assinaturaValida descarta runas válidas', A.RUNAS_SAEM === false && hook.RUNAS_SAEM === false && [A, hook].every((M) => !('runas' in M.assinaturaValida({ energia: 0.5, foco: ['mundo'], runas: ['torre', 'fogo'] })) && M.assinaturaValida({ foco: ['mundo'], runas: ['torre'] }).foco[0] === 'mundo'));
check('assinaturaValida: energia entre 0 e 1, com duas casas', A.assinaturaValida({ energia: 5 }).energia === 1 && A.assinaturaValida({ energia: -1 }).energia === 0 && A.assinaturaValida({ energia: 0.3333 }).energia === 0.33 && A.assinaturaValida({ energia: 'x' }).energia === 0.15);
check('assinaturaValida sem completa: sem foco e sem runas', JSON.stringify(Object.keys(A.assinaturaValida(lixo, { completa: false }))) === '["energia","escala","intencao","rajada"]');
check('assinaturaValida recusa o que não é objeto', [null, undefined, 'texto', 7, ['a'], true].every((x) => A.assinaturaValida(x) === null));
check('assinaturaDoNivel: presença nada; atividade sem foco; detalhe com foco; runas em nível nenhum', [A, hook].every((M) => { const cheia = { ...limpo, runas: ['torre', 'fogo', 'água', 'ar'] }; const at = M.assinaturaDoNivel(cheia, 'atividade'), de = M.assinaturaDoNivel(cheia, 'detalhe'); return M.assinaturaDoNivel(cheia, 'presenca') === null && !('foco' in at) && !('runas' in at) && de.foco.length === 3 && !('runas' in de) && M.assinaturaDoNivel(cheia, 'outro') === null; }));

// O ataque da auditoria de 03/12 (achado A1): nomes em minúscula, abrindo a frase ou gritados, senha e codinomes que são
// palavras comuns. O filtro de nome próprio não segura nenhum deles (o cálculo local acha a runa); o que protege é que
// nenhuma runa sai, em nível nenhum, nem do hook, nem do servidor, nem do aviso ao escritório.
const ATAQUE_RUNAS = [
  ['falei com o paulo castelo e a ana lobo sobre o banco prata', 'castelo'],
  ['Castelo pediu o relatório. Lobo também.', 'castelo'],
  ['o cliente CASTELO ligou', 'castelo'],
  ['a senha do roteador é dragão', 'dragão'],
  ['o codinome do projeto é farol e o da aquisição é tempestade', 'farol'],
  ['confere o contrato do navio no porto antes da auditoria', 'porto'],
];
check('ataque das runas: o cálculo local acha cada palavra (o filtro de nome próprio não segura)', ATAQUE_RUNAS.every(([p, r]) => runasDe(p).includes(r)));
check('ataque das runas: nada disso sai, em nível nenhum (hook, servidor e aviso ao escritório)', ATAQUE_RUNAS.every(([p]) => hook.NIVEIS.every((n) => {
  const evs = hook.reduzir({ hook_event_name: 'UserPromptSubmit', prompt: p }, n, { assinatura: hook.assinaturaDoPedido(p) });
  const val = evs.map((e) => { try { return est.validarEvento(e); } catch { return null; } });
  const tudo = JSON.stringify([evs, val, val.map((x) => x && est.eventoPublico(x))]);
  return evs.length === 1 && val.every(Boolean) && !tudo.includes('runas') && !ATAQUE_RUNAS.some(([, r]) => tudo.includes(`"${r}"`));
})));

// Chaves do protótipo (achado A7): "constructor" achava a função Object nas tabelas de escala e a escala virava "media".
const EPICO = 'reescreva a plataforma inteira do zero, gigante e global';
check('"constructor" (em qualquer caixa) não muda a escala, nas duas cópias', [A, hook].every((M) => M.assinaturaDoPedido(EPICO).escala === 'epica' && ['constructor', 'Constructor', 'CONSTRUCTOR'].every((w) => M.assinaturaDoPedido(`${EPICO} ${w}`).escala === 'epica') && M.assinaturaDoPedido('ajuste pequeno na linha constructor').escala === 'pequena'));

// ---------------- 4. o servidor, campo a campo ----------------
const corpo = (nivel) => ({ v: 1, nivel, tipo: 'pedido', assinatura: { ...lixo, foco: ['mundo'], runas: ['torre'] }, texto: 'segredo', prompt: 'SEGREDO-PEDIDO' });
const sv = (nivel) => est.validarEvento(corpo(nivel));
check('servidor, presença: o pedido vira "ativo", sem assinatura', JSON.stringify(sv('presenca')) === '{"nivel":"presenca","tipo":"ativo"}');
check('servidor, atividade: assinatura sem foco e sem runas; o resto do corpo some', JSON.stringify(sv('atividade')) === '{"nivel":"atividade","tipo":"pedido","assinatura":{"energia":0.15,"escala":"media","intencao":"conversar","rajada":20}}');
check('servidor, detalhe: foco só da lista; runas descartadas', JSON.stringify(sv('detalhe').assinatura) === '{"energia":0.15,"escala":"media","intencao":"conversar","rajada":20,"foco":["mundo"]}' && !JSON.stringify(sv('detalhe')).includes('SEGREDO'));
check('aviso ao escritório, detalhe, de um evento que não passou pela validação: runas descartadas', !('runas' in est.eventoPublico({ nivel: 'detalhe', tipo: 'pedido', assinatura: { energia: 1, foco: ['mundo'], runas: ['torre'] } }).assinatura));
check('servidor: assinatura que não é objeto é descartada, o pedido passa', !('assinatura' in est.validarEvento({ tipo: 'pedido', assinatura: 'texto livre' })) && !('assinatura' in est.validarEvento({ tipo: 'pedido', assinatura: ['torre'] })));
check('servidor: assinatura em evento que não é pedido é descartada', !('assinatura' in est.validarEvento({ tipo: 'lendo', assinatura: { energia: 1 } })));

// ---------------- 5. tempo: o cálculo nunca atrasa o hook ----------------
const patologicos = ['.'.repeat(19_999) + 'x', '-.*`#~'.repeat(3400) + 'xy', 'consertar o mundo agora '.repeat(900), 'a'.repeat(20_000), 'ação '.repeat(4000), 'URGENTE CONSERTA TUDO AGORA!!! '.repeat(700), 'a.'.repeat(10_000), '🔥'.repeat(10_000), `${'Ab '.repeat(6000)}`];
let pior = 0;
for (const t of patologicos) { const t0 = performance.now(); hook.assinaturaDoPedido(t, { rajada: 3 }); pior = Math.max(pior, performance.now() - t0); }
check(`pedidos patológicos de 20 mil caracteres: a assinatura sai em menos de 250 ms (pior: ${pior.toFixed(1)} ms)`, pior < 250);
// Pior caso da limpeza antiga das pontas: uma letra, 20 mil sinais e outra letra. A expressão regular voltava atrás a cada
// posição e ficava quadrática (0,2 s com a máquina parada, 0,8 s carregada, em 02/12). Com o laço, o tempo é linear: o teto
// de 100 ms pega a volta da expressão regular mesmo com a máquina parada.
let piorQuadratico = 0;
for (const t of ['a' + '.'.repeat(19_998) + 'a', 'a' + '-'.repeat(19_998) + 'a', 'a' + '`'.repeat(19_998) + 'a', 'a' + '#~'.repeat(9_999) + 'a']) { const t0 = performance.now(); hook.assinaturaDoPedido(t); A.assinaturaDoPedido(t); piorQuadratico = Math.max(piorQuadratico, performance.now() - t0); }
check(`pior caso da limpeza das pontas (letra, 20 mil sinais, letra), nas duas cópias: ${piorQuadratico.toFixed(1)} ms, abaixo de 100 ms`, piorQuadratico < 100);
// O teto de 20 mil caracteres (achado A4, R8): o que vem depois dele não é lido, nem a palavra, nem o sinal, nem a maiúscula.
check('teto de 20 mil caracteres: o que vem depois não conta (palavra, exclamação, maiúscula); antes dele, conta', [A, hook].every((M) => M.assinaturaDoPedido('x'.repeat(20_000) + ' conserta').intencao === 'conversar' && M.assinaturaDoPedido('x'.repeat(19_980) + ' conserta').intencao === 'consertar' && M.palavrasDoPedido('x'.repeat(20_000) + ' conserta').length === 1 && M.assinaturaDoPedido('a'.repeat(20_000) + '!!! SOCORRO URGENTE').energia === M.assinaturaDoPedido('a'.repeat(20_000)).energia));
let pior60 = 0;
for (const t of ['a' + '-'.repeat(59_998) + 'a', '-.*`#~'.repeat(10_000) + 'xy', 'consertar o mundo agora '.repeat(2600)]) { const t0 = performance.now(); hook.assinaturaDoPedido(t, { rajada: 3 }); pior60 = Math.max(pior60, performance.now() - t0); }
check(`pedidos de 60 mil caracteres (o teto corta em 20 mil): ${pior60.toFixed(1)} ms, abaixo de 250 ms`, pior60 < 250);

fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true });
console.log(fail ? `\n${fail} verificação(ões) falharam` : '\nTudo certo.');
process.exit(fail ? 1 : 0);
