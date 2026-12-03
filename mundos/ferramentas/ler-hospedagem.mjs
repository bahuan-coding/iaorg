// A leitura da hospedagem para os critérios (A1 e A3 da auditoria de 03/12/2026), SÓ LEITURA: nada é mudado na
// hospedagem. Lê a configuração do site e a lista de publicações pela API (GET), pede a página de cada publicação
// pronta no endereço permanente dela e grava hospedagem.json na pasta de provas (fora do repositório):
//   - as três chaves que deixam publicar por fora do portão: as prévias de PR (skip_prs), a publicação de produção
//     fora do Git (prevent_non_git_prod_deploys) e a senha do que não é produção (has_password, password_context);
//   - as publicações anteriores ao último fechamento que ainda respondem com outra coisa que não a página vazia.
//
//   NETLIFY_AUTH_TOKEN=<no ambiente, nunca na linha> node mundos/ferramentas/ler-hospedagem.mjs --provas=<pasta>
//
// O token só vai no cabeçalho para a API da hospedagem; nunca é impresso nem gravado. O relatório leva só os
// identificadores das publicações, a data, o commit, o contexto e o que cada endereço respondeu.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const raiz = path.resolve(import.meta.dirname, '..', '..');
const arg = (n) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : null; };
const provas = arg('provas') ? path.resolve(arg('provas')) : null;
if (!provas || provas === raiz || provas.startsWith(raiz + path.sep)) { console.error('diga --provas=<pasta fora do repositório>'); process.exit(2); }
const token = process.env.NETLIFY_AUTH_TOKEN || '';
if (!token) { console.error('sem NETLIFY_AUTH_TOKEN no ambiente'); process.exit(2); }
const cfg = JSON.parse(fs.readFileSync(path.join(raiz, 'mundos', 'publica.json'), 'utf8'));
const host = new URL(cfg.site.endereco).hostname;
const VAZIA_SHA = crypto.createHash('sha256').update('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Em obras</title><body style="margin:0;background:#0d0f12"></body></html>\n').digest('hex');

const api = async (p) => {
  const r = await fetch(`https://api.netlify.com/api/v1/${p}`, { headers: { authorization: `Bearer ${token}` }, redirect: 'error', signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`a API respondeu ${r.status} em ${p.split('?')[0].replace(/[0-9a-f]{24}/g, '<id>')}`);
  return r.json();
};
try {
  const site = await api(`sites/${host}`);
  const chave = (k) => site[k] ?? site.build_settings?.[k] ?? null;
  const deploys = [];
  for (let pag = 1; pag <= 5; pag++) { const l = await api(`sites/${site.id}/deploys?per_page=100&page=${pag}`); deploys.push(...l); if (l.length < 100) break; }
  const prontas = deploys.filter((d) => d.state === 'ready');
  const respostas = [];
  for (const d of prontas) {
    // o endereço permanente da publicação (o deploy_ssl_url é o apelido do ramo, que serve a última: não serve aqui)
    const url = d.links?.permalink || `https://${d.id}--${site.name}.netlify.app`;
    let status = 0, sha = '';
    try { const r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(10_000) }); status = r.status; sha = crypto.createHash('sha256').update(Buffer.from(await r.arrayBuffer())).digest('hex'); } catch { status = 0; }
    respostas.push({ id: d.id, criado: d.created_at, commit: (d.commit_ref || '').slice(0, 9), contexto: d.context, publicada: d.id === site.published_deploy?.id, status, vazia: sha === VAZIA_SHA });
  }
  const fechamentos = respostas.filter((r) => r.status === 200 && r.vazia).map((r) => r.criado).sort();
  const ultimoFechamento = fechamentos.at(-1) || null;
  // no ar com outra coisa que não a página vazia: antes do último fechamento, ou prévia de PR / rascunho a qualquer hora
  const antigasNoAr = respostas.filter((r) => r.status === 200 && !r.vazia && !r.publicada && ((ultimoFechamento && r.criado < ultimoFechamento) || r.contexto !== 'production'));
  const rel = {
    lido_em: new Date().toISOString(),
    fonte: 'API da hospedagem, só leitura (getSite e listSiteDeploys) e um GET no endereço permanente de cada publicação pronta',
    site: { nome: site.name, skip_prs: chave('skip_prs'), untrusted_flow: chave('untrusted_flow'), prevent_non_git_prod_deploys: chave('prevent_non_git_prod_deploys'), has_password: chave('has_password'), password_context: chave('password_context'), deploy_retention_in_days: chave('deploy_retention_in_days') },
    publicacoes: { total: deploys.length, prontas: prontas.length, ultimoFechamento, antigasNoAr, respostas },
  };
  fs.mkdirSync(provas, { recursive: true });
  fs.writeFileSync(path.join(provas, 'hospedagem.json'), JSON.stringify(rel, null, 1) + '\n');
  console.log(`site ${site.name}: prévias de PR ${rel.site.skip_prs === true ? 'desligadas' : 'LIGADAS'}; produção fora do Git ${rel.site.prevent_non_git_prod_deploys === true ? 'bloqueada' : 'LIBERADA'}; senha ${rel.site.has_password === true ? `ligada (${rel.site.password_context})` : 'NENHUMA'}`);
  console.log(`${prontas.length} publicações prontas; último fechamento ${ultimoFechamento || 'nenhum'}; ${antigasNoAr.length} anteriores a ele (ou prévias) ainda no ar com conteúdo`);
  console.log(`relatório em ${path.join(provas, 'hospedagem.json')}`);
} catch (e) { console.error(`a leitura parou: ${e.message}`); process.exit(1); }
