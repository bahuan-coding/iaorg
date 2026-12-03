// Os critérios para o dono abrir o portão (AR-PUBL-002), numa lista que um script confere. Cada critério aponta
// para a prova; nenhum é "parece bom". Três tipos de prova:
//   - um item do roadmap (docs/arena/roadmap/*.md): "feito" só conta com o artefato que o item pede, conferido aqui
//     (o arquivo citado na coluna da prova existe; o voto geral tem as sete medianas de 9,5 ou mais e nenhuma nota
//     abaixo de 9; o relatório de dedução não tem achado aberto). A palavra no roadmap sozinha nunca fica verde;
//   - uma conferência que o script roda agora (a montagem fechada, o teste da ponte, as páginas de texto, o capítulo);
//   - um relatório de prova desta máquina (o ensaio da montagem, a prova de rede, o ensaio do botão de emergência e
//     a leitura das publicações e da hospedagem), que fica fora do repositório. O relatório grava o resumo (sha256)
//     do código que mediu (resumo-do-codigo.mjs): resumo diferente do código de hoje, data no futuro ou sem data, o
//     relatório não vale e o script manda rodar de novo.
//
//   node mundos/ferramentas/criterios.mjs --provas=<pasta dos relatórios> [--json=<arquivo>] [--sem-ponte]
//
// Sai com 0 só quando todos os critérios estão verdes: é a única saída que permite pedir ao dono o commit de abrir.
// Abrir continua sendo do dono (AR-PUBL-003); este script nunca mexe no portão.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { errosDaGravacaoPublica } from '../montagem/gravacao.mjs';
import { resumoDoCodigo } from './resumo-do-codigo.mjs';

const raiz = path.resolve(import.meta.dirname, '..', '..');
const arg = (n) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : null; };
const tem = (n) => process.argv.includes(`--${n}`);
const provas = arg('provas') ? path.resolve(arg('provas')) : null;
const saidaJson = arg('json') ? path.resolve(arg('json')) : null;
const dentro = (p) => p === raiz || p.startsWith(raiz + path.sep);
if (provas && dentro(provas)) { console.error('os relatórios de prova ficam fora do repositório'); process.exit(2); }
if (saidaJson && dentro(saidaJson)) { console.error('a saída fica fora do repositório'); process.exit(2); }

// ---------- o roadmap ----------
const itens = new Map();
const pastaRoadmap = path.join(raiz, 'docs', 'arena', 'roadmap');
for (const n of fs.readdirSync(pastaRoadmap).filter((x) => x.endsWith('.md'))) {
  for (const l of fs.readFileSync(path.join(pastaRoadmap, n), 'utf8').split('\n')) {
    const m = /^\| (AR-[A-Z]+-\d{3}) \|/.exec(l);
    if (!m) continue;
    const c = l.split(' | ').map((x) => x.replace(/^\|\s*|\s*\|$/g, '').trim());
    itens.set(m[1], { arquivo: `docs/arena/roadmap/${n}`, estado: c.at(-1), prova: c.at(-3) });
  }
}
const item = (id) => itens.get(id) || { estado: 'não achado', prova: '', arquivo: '' };

// ---------- o artefato de cada item: "feito" sem ele não conta ----------
const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');
const lerTexto = (rel) => { try { return fs.readFileSync(path.join(raiz, rel), 'utf8'); } catch { return null; } };
// o arquivo citado na coluna da prova (entre crases), com <n> trocado pela maior rodada que existe
function arquivoCitado(prova) {
  for (const m of String(prova || '').matchAll(/`([^`\s]+\.[a-z]{2,4})`/g)) {
    const p = m[1];
    if (!p.includes('<n>')) { if (lerTexto(p) !== null) return p; continue; }
    const pasta = path.join(raiz, path.dirname(p));
    const re = new RegExp(`^${path.basename(p).replace(/[.]/g, '\\.').replace('<n>', '(\\d+)')}$`);
    const achados = fs.existsSync(pasta) ? fs.readdirSync(pasta).map((f) => [f, re.exec(f)]).filter((x) => x[1]).sort((a, b) => +b[1][1] - +a[1][1]) : [];
    if (achados.length) return path.join(path.dirname(p), achados[0][0]);
  }
  return null;
}
const num = (t) => Number(String(t).replace(',', '.'));
const CONTEUDO = {
  // o voto geral: as medianas dos sete júris, todas de 9,5 ou mais, e nenhuma nota abaixo de 9
  'AR-LANC-001': (texto) => {
    const medianas = [...texto.matchAll(/mediana[^0-9\n]{0,20}(\d+(?:[.,]\d+)?)/gi)].map((m) => num(m[1]));
    const notas = [...texto.matchAll(/\bnota[^0-9\n]{0,20}(\d+(?:[.,]\d+)?)/gi)].map((m) => num(m[1]));
    if (medianas.length < 7) return `o voto tem ${medianas.length} mediana(s); são sete júris`;
    if (medianas.some((x) => x < 9.5)) return `mediana abaixo de 9,5: ${medianas.filter((x) => x < 9.5).join(', ')}`;
    if (notas.some((x) => x < 9)) return `nota abaixo de 9: ${notas.filter((x) => x < 9).join(', ')}`;
    return null;
  },
  // o relatório de dedução: uma tabela, e nenhuma linha com o destino "aberto"
  'AR-PRIV-013': (texto) => {
    const linhas = texto.split('\n').filter((l) => /^\|.*\|\s*$/.test(l) && !/^\|[\s|:-]+\|$/.test(l));
    if (linhas.length < 2) return 'o relatório não tem a tabela de destino de cada dedução';
    const abertas = linhas.filter((l) => l.split('|').some((c) => /^\s*abert[oa]s?\s*$/i.test(c)));
    return abertas.length ? `${abertas.length} dedução(ões) com o destino "aberto"` : null;
  },
};
const feitos = (ids) => ids.map((id) => ({ id, ...item(id) })).map((x) => {
  if (x.estado !== 'feito') return { ...x, ok: false };
  const arq = arquivoCitado(x.prova);
  if (!arq) return { ...x, ok: false, estado: 'feito no roadmap, mas a prova não aponta um arquivo que existe' };
  const erro = CONTEUDO[x.id]?.(lerTexto(arq));
  return erro ? { ...x, ok: false, estado: `feito no roadmap, mas ${arq}: ${erro}` } : { ...x, ok: true, prova: arq };
});

// ---------- os relatórios de prova (fora do repositório) e a validade deles ----------
const lerRel = (nome) => { if (!provas) return null; try { return JSON.parse(fs.readFileSync(path.join(provas, nome), 'utf8')); } catch { return null; } };
const AGORA = Date.now();
// vale só o relatório com data (nunca no futuro) e com o resumo do código igual ao de hoje, em cada grupo que mediu
const idade = (rel, grupos = [], { maxHoras = null } = {}) => {
  if (!rel) return { valido: false, porque: provas ? 'relatório ausente' : 'sem --provas' };
  const quando = Date.parse(rel.quando || rel.lido_em || 0);
  if (!quando) return { valido: false, porque: 'relatório sem data' };
  if (quando > AGORA + 5 * 60_000) return { valido: false, porque: `relatório com data no futuro (${rel.quando || rel.lido_em}): não vale` };
  if (maxHoras && AGORA - quando > maxHoras * 3_600_000) return { valido: false, porque: `leitura com mais de ${maxHoras} h: leia de novo` };
  for (const [campo, grupo] of grupos) {
    const c = rel[campo];
    if (!c || c.grupo !== grupo || typeof c.sha256 !== 'string') return { valido: false, porque: `o relatório não diz o resumo do código que mediu (${grupo}): rode de novo` };
    if (c.sha256 !== resumoDoCodigo(raiz, grupo)) return { valido: false, porque: `o código (${grupo}) mudou depois do relatório: rode de novo` };
  }
  return { valido: true, quando: new Date(quando).toISOString() };
};

// ---------- as conferências que rodam agora ----------
const VAZIA = '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Em obras</title><body style="margin:0;background:#0d0f12"></body></html>\n';
function montagemFechada() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-criterios-'));
  try {
    const arq = path.join(tmp, 'portao.json');
    fs.writeFileSync(arq, JSON.stringify({ aberto: false, motivo: 'conferência dos critérios' }));
    // a montagem sai numa pasta temporária, nunca em mundos/dist (a pasta que a hospedagem publicaria)
    const dist = path.join(tmp, 'dist');
    const fun = path.join(tmp, 'funcoes');
    const r = spawnSync(process.execPath, [path.join(raiz, 'mundos', 'build.mjs'), `--portao=${arq}`, `--saida=${dist}`, `--funcoes=${fun}`], { encoding: 'utf8', env: { ...process.env, NETLIFY: '' } });
    const arquivos = r.status === 0 ? fs.readdirSync(dist).filter((n) => n !== '.montagem-arena').sort().join(',') : '';
    const ok = r.status === 0 && arquivos === 'index.html,robots.txt' && fs.readFileSync(path.join(dist, 'index.html'), 'utf8') === VAZIA
      && fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8') === 'User-agent: *\nDisallow: /\n' && (!fs.existsSync(fun) || fs.readdirSync(fun).filter((n) => n !== '.montagem-arena').length === 0);
    return { ok, detalhe: ok ? 'sai a página vazia de sempre, byte a byte, o robots.txt e nenhuma função' : `saiu: ${arquivos || (r.stderr || '').trim().slice(0, 160)}` };
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
function testeDaPonte() {
  if (tem('sem-ponte')) return { ok: false, detalhe: 'não rodado (--sem-ponte)' };
  const r = spawnSync(process.execPath, [path.join(raiz, 'scripts', 'test-ponte.mjs')], { encoding: 'utf8', timeout: 180_000 });
  const fim = /Tudo certo: (\d+) conferências/.exec(r.stdout || '');
  return { ok: r.status === 0 && !!fim, detalhe: fim ? `${fim[1]} conferências, todas certas` : `falhou: ${(r.stdout || '').split('\n').filter((l) => /^FALHA/.test(l)).slice(0, 3).join('; ') || (r.stderr || '').trim().slice(0, 160)}` };
}
function paginasDeTexto() {
  const faltam = [];
  for (const n of ['sobre.html', 'privacidade.html']) {
    const t = fs.readFileSync(path.join(raiz, 'mundos', 'pagina', n), 'utf8');
    if (/class="rascunho"/.test(t)) faltam.push(`${n} ainda é rascunho`);
  }
  return { ok: faltam.length === 0, detalhe: faltam.length ? faltam.join('; ') : 'as duas páginas sem a marca de rascunho' };
}
function capitulo() {
  const pasta = path.join(raiz, 'mundos', 'capitulos');
  const lista = fs.existsSync(pasta) ? fs.readdirSync(pasta).filter((n) => n.endsWith('.json')) : [];
  if (!lista.length) return { ok: false, detalhe: 'nenhum capítulo em mundos/capitulos/ (a gravação pública que o dono viu e aprovou)' };
  const ruins = lista.filter((n) => { try { return errosDaGravacaoPublica(JSON.parse(fs.readFileSync(path.join(pasta, n), 'utf8'))).length > 0; } catch { return true; } });
  if (ruins.length) return { ok: false, detalhe: `não passam na regra da pública: ${ruins.join(', ')}` };
  // o capítulo é o que o dono viu na prévia: o resumo dele é o da gravação da prévia (previa-relatorio.json)
  const visto = lerRel('previa-relatorio.json')?.gravacaoSha256;
  const resumos = Object.fromEntries(lista.map((n) => [n, sha256(fs.readFileSync(path.join(pasta, n)))]));
  const vistos = lista.filter((n) => resumos[n] === visto);
  if (!visto) return { ok: false, detalhe: 'sem previa-relatorio.json com o resumo da gravação que o dono viu na prévia' };
  if (!vistos.length) return { ok: false, detalhe: 'nenhum capítulo tem o resumo da gravação que o dono viu na prévia' };
  return { ok: true, detalhe: `${vistos.join(', ')}: o mesmo resumo da gravação da prévia (${visto.slice(0, 12)}…), na regra da pública` };
}

// ---------- os critérios ----------
const publica = JSON.parse(fs.readFileSync(path.join(raiz, 'mundos', 'publica.json'), 'utf8'));
const portao = JSON.parse(fs.readFileSync(path.join(raiz, 'mundos', 'portao.json'), 'utf8'));
const rMont = lerRel('ensaio-montagem.json');
const rRede = lerRel('rede.json');
const rFechar = lerRel('ensaio-fechar.json');
const rReais = lerRel('publicacoes-reais.json');
const rPrevia = lerRel('ensaio-previa.json');
const rHosp = lerRel('hospedagem.json');
const META_BYTES = 2.5 * 1048576; // AR-DESE-007

const criterios = [];
const criterio = (n, texto, partes) => {
  const ok = partes.every((p) => p.ok);
  criterios.push({ n, texto, estado: ok ? 'VERDE' : 'VERMELHO', partes });
};
const doRoadmap = (ids) => feitos(ids).map((x) => ({ ok: x.ok, prova: `${x.id} (${x.arquivo})`, detalhe: x.ok ? `feito; prova: ${x.prova}` : `${x.estado}; a prova pedida: ${x.prova}` }));

criterio(1, 'Todos os júris com 9,5 ou mais, na rodada geral de voto', doRoadmap(['AR-LANC-001']));
criterio(2, 'Relatório de dedução sem achado aberto', doRoadmap(['AR-PRIV-013']));
{
  const p = testeDaPonte();
  criterio(3, 'Teste de vazamento verde (a Arena inteira; e a ponte, que é desta equipe)', [
    ...doRoadmap(['AR-PRIV-003']),
    { ok: p.ok, prova: 'node scripts/test-ponte.mjs (a empresa de segredos passa pelo publicador e pela ponte)', detalhe: p.detalhe },
  ]);
}
{
  const v = idade(rRede, [['codigo', 'rede']]);
  const pv = rRede?.rede?.primeiraVisita;
  const bytes = pv?.bytesComCompressao ?? null;
  criterio(4, 'Desempenho medido: o aparelho fraco e o peso da primeira visita', [
    ...doRoadmap(['AR-DESE-011']),
    { ok: v.valido && bytes !== null && bytes <= META_BYTES, prova: 'rede.json (node mundos/ferramentas/rede.mjs na montagem aberta)',
      detalhe: !v.valido ? v.porque : `primeira visita: ${(bytes / 1048576).toFixed(2)} MB com a compressão da hospedagem (meta de AR-DESE-007: 2,50 MB)` },
  ]);
}
{
  const v = idade(rPrevia, [['codigo', 'previa']]);
  const conf = rPrevia?.conferencias || [];
  criterio(5, 'O dono viu em privado: a interna e depois a pública na prévia protegida', [
    { ok: v.valido && conf.length > 0 && conf.every((x) => x.ok), prova: 'ensaio-previa.json (node mundos/ferramentas/ensaio-previa.mjs: sem a credencial, nada da prévia sai)',
      detalhe: !v.valido ? v.porque : `${conf.filter((x) => x.ok).length} de ${conf.length} conferências certas, ${rPrevia.onde}` },
    ...doRoadmap(['AR-INTE-027', 'AR-LANC-002', 'AR-PUBL-005']),
  ]);
}
criterio(6, 'Domínio decidido', doRoadmap(['AR-PUBL-018']));
{
  const t = paginasDeTexto();
  criterio(7, 'Texto de privacidade publicado (e o "o que é isto")', [
    ...doRoadmap(['AR-PRIV-025', 'AR-PUBL-010']),
    { ok: t.ok, prova: 'mundos/pagina/sobre.html e privacidade.html', detalhe: t.detalhe },
  ]);
}
{
  const v = idade(rMont, [['codigo', 'pagina'], ['codigoEnsaio', 'ensaio']]);
  const passos = rMont?.passos || [];
  const vr = idade(rRede, [['codigo', 'rede']]);
  const r = rRede?.rede;
  const redeOk = vr.valido && r && !r.deFora.length && !r.erros.length && !rRede.cookies && !rRede.cookiesNaPagina && rRede.armazenamento === 0 && !(rRede.avisos || []).length && !r.pedidosSimulacao.length && !r.pedidosLocal.length;
  const c = capitulo();
  criterio(8, 'A montagem leva a Arena, e não a página antiga, com um capítulo aprovado e só o que a página usa', [
    { ok: v.valido && passos.length > 0 && passos.every((p) => p.ok) && !(rMont?.simulado || []).length, prova: 'ensaio-montagem.json (node mundos/ferramentas/ensaio-montagem.mjs, sem simulação)',
      detalhe: !v.valido ? v.porque : (rMont?.simulado || []).length ? 'o relatório tem simulação na cópia de ensaio: não vale' : `${passos.filter((p) => p.ok).length} de ${passos.length} passos certos (contextos da hospedagem, capítulo pelo resumo, iscas, netlify.toml, comentários, nomes reais, a Arena, o ao vivo)` },
    { ok: redeOk, prova: 'rede.json (node mundos/ferramentas/rede.mjs)',
      detalhe: !vr.valido ? vr.porque : `de fora ${r.deFora.length}, erros ${r.erros.length}, cookies ${rRede.cookies}, guardado no navegador ${rRede.armazenamento ?? 'não medido'}, avisos do console ${(rRede.avisos || []).length}, simulação ${r.pedidosSimulacao.length}, pasta local ${r.pedidosLocal.length}` },
    { ok: c.ok, prova: 'mundos/capitulos/*.json e previa-relatorio.json (o resumo da gravação que o dono viu)', detalhe: c.detalhe },
    { ok: v.valido && rMont?.nomesConferidos > 0, prova: 'ensaio-montagem.json: a guarda procurou os nomes reais da pasta local nesta máquina',
      detalhe: !v.valido ? v.porque : `${rMont?.nomesConferidos || 0} nomes reais procurados em cada arquivo que sai` },
    ...doRoadmap(['AR-PUBL-006', 'AR-PUBL-009', 'AR-PUBL-027', 'AR-PRIV-004', 'AR-PUBL-019']),
  ]);
}
{
  const f = montagemFechada();
  const v = idade(rFechar, [['codigo', 'botao']]);
  const okLocal = v.valido && (rFechar.conferencias || []).length > 0 && rFechar.conferencias.every((x) => x.ok);
  const reais = rReais?.do_pedido_ao_ar_s;
  criterio(9, 'O fechamento de emergência foi ensaiado (do commit de fechar à página vazia em menos de 5 minutos)', [
    { ok: f.ok, prova: 'node mundos/build.mjs --portao=<cópia fechada>', detalhe: f.detalhe },
    { ok: okLocal, prova: 'ensaio-fechar.json (node mundos/ferramentas/ensaio-fechar.mjs: o botão, a hospedagem e o visitante nesta máquina)',
      detalhe: !v.valido ? v.porque : `${rFechar.conferencias.filter((x) => x.ok).length} de ${rFechar.conferencias.length} certas; do botão à página vazia ${(rFechar.etapas.fechar.doBotaoAPaginaVaziaMs / 1000).toFixed(1)} s` },
    { ok: !!reais && reais.max < 300, prova: 'publicacoes-reais.json (a lista de publicações do site, lida da hospedagem só para leitura)',
      detalhe: reais ? `${rReais.publicadas} publicações reais: do pedido ao ar em ${reais.min} a ${reais.max} s (mediana ${reais.mediana} s)` : 'sem a leitura' },
    ...doRoadmap(['AR-PUBL-004']),
  ]);
}
criterio(10, 'O teto de gasto e o alarme foram testados', doRoadmap(['AR-PLAT-018']));
{
  // A1 e A3: o portão só vale se a hospedagem não publicar por fora dele, e se o que já foi fechado não responde mais
  const v = idade(rHosp, [], { maxHoras: 24 });
  const st = rHosp?.site || {};
  const antigas = rHosp?.publicacoes?.antigasNoAr;
  criterio(12, 'A hospedagem só publica pelo portão, e nada fechado continua no ar', [
    { ok: v.valido && st.skip_prs === true, prova: 'hospedagem.json (node mundos/ferramentas/ler-hospedagem.mjs): prévias de PR desligadas', detalhe: !v.valido ? v.porque : `skip_prs = ${JSON.stringify(st.skip_prs)}` },
    { ok: v.valido && st.prevent_non_git_prod_deploys === true, prova: 'hospedagem.json: publicação de produção fora do Git bloqueada', detalhe: !v.valido ? v.porque : `prevent_non_git_prod_deploys = ${JSON.stringify(st.prevent_non_git_prod_deploys)}` },
    { ok: v.valido && st.has_password === true && st.password_context !== 'all', prova: 'hospedagem.json: senha em tudo que não é produção', detalhe: !v.valido ? v.porque : `has_password = ${JSON.stringify(st.has_password)}, password_context = ${JSON.stringify(st.password_context)}` },
    { ok: v.valido && Array.isArray(antigas) && antigas.length === 0, prova: 'hospedagem.json: nenhuma publicação anterior ao último fechamento (nem prévia) responde com conteúdo',
      detalhe: !v.valido ? v.porque : !Array.isArray(antigas) ? 'sem a lista' : antigas.length ? `${antigas.length} ainda no ar (apague-as na hospedagem: OPERACAO.md, seção 1)` : 'nenhuma' },
  ]);
}
if (publica.aoVivo === true) {
  criterio(11, 'O ao vivo, que mundos/publica.json liga: a ponte ligada à fonte da Arena', doRoadmap(['AR-PUBL-014', 'AR-PUBL-016', 'AR-PUBL-017', 'AR-PRIV-001']));
} else {
  criterios.push({ n: 11, texto: 'O ao vivo: desligado em mundos/publica.json; a pública abre só com a reprise', estado: 'NÃO SE APLICA', partes: [] });
}

// ---------- a saída ----------
const verdes = criterios.filter((c) => c.estado !== 'VERMELHO').length;
console.log(`Portão hoje: ${portao.aberto === true ? 'ABERTO' : 'fechado'}. Critérios para abrir: ${verdes} de ${criterios.length} verdes (ou que não se aplicam).\n`);
for (const c of criterios) {
  console.log(`${c.estado.padEnd(13)} ${c.n}. ${c.texto}`);
  for (const p of c.partes) console.log(`              ${p.ok ? '✓' : '✗'} ${p.prova}: ${p.detalhe}`);
}
const tudo = criterios.every((c) => c.estado !== 'VERMELHO');
console.log(`\n${tudo ? 'TODOS VERDES: pode ir ao dono pedir o commit de abrir (AR-PUBL-003).' : 'O PORTÃO NÃO ABRE: há critério vermelho.'}`);
if (saidaJson) fs.writeFileSync(saidaJson, JSON.stringify({ quando: new Date().toISOString(), portaoAberto: portao.aberto === true, criterios }, null, 1) + '\n');
process.exit(tudo ? 0 : 1);
