// Qualquer repositório vira partida (AR-PART-045): o histórico do git entra como eventos, sem servidor.
// Puro: recebe o TEXTO de `git log` no formato abaixo (quem lê o disco é scripts/simular-partida.mjs).
//
//   git log --reverse --no-renames --numstat --diff-merges=first-parent --format='@@%H|%at|%ae|%P|%s'
//
// O que vira evento, e o que é dedução (escrito, para o analista conferir com o git log na mão):
//   - cada commit com arquivos: `commit` (tipo pelo assunto e pelos arquivos, tamanho pelas linhas). Fato.
//   - commit de merge de Pull Request ("Merge pull request #…"): `pr { estado: mesclado }`. Fato.
//   - commit "Revert …" cujo corpo diz "This reverts commit <hash>" (o mapa `reverte` que o script lê do git):
//     `desfeito` daquele commit, e não uma onda nova. Fato.
//   - `push`: o git log não guarda a hora do push. Todo commit do histórico chegou ao remoto, então a importação
//     põe UM push no fim de cada leva de commits da mesma pessoa (leva = commits com menos de 2 h entre si).
//     DEDUÇÃO, marcada no envelope com `deduzido: 'push no fim da leva'`.
//   - quem: um código opaco do e-mail (nunca o nome nem o e-mail). projeto: a pasta de cima mais mexida.
//   - a hora é a do commit no ramo (%ct), não a do autor (%at): depois de um rebase a hora do autor volta no
//     tempo, e a onda nasceria depois do push que a levou.
//   - arquivos gerados (package-lock.json e os outros travamentos de dependência) não contam no tamanho.
//   - nada de teste, tarefa, CI, publicação: o git log não tem, e a partida não inventa.
import { classificarCommit, tamanhoCommit } from '../../arquetipos.js';

const LEVA = 2 * 3600_000;
// Arquivos gerados não são trabalho de quem escreve: não contam no tamanho nem na frente de trabalho.
const GERADO = /(^|\/)(package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|Cargo\.lock|poetry\.lock|composer\.lock|go\.sum)$/;

/** Código opaco estável (FNV-1a de 32 bits), para não pôr e-mail na partida. */
export function opaco(texto, prefixo = 'g') {
  let h = 0x811c9dc5;
  for (const ch of String(texto)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return prefixo + h.toString(36);
}

/** Lê o texto do git log e devolve os commits: { hash, em, quem, pais, assunto, arquivos: [[mais, menos, caminho]] }. */
export function lerGitLog(texto) {
  const commits = [];
  let atual = null;
  for (const linha of String(texto).split('\n')) {
    if (linha.startsWith('@@')) {
      const [hash, at, email, pais, ...resto] = linha.slice(2).split('|');
      atual = { hash, em: (+at || 0) * 1000, quem: opaco(email), pais: (pais || '').split(' ').filter(Boolean), assunto: resto.join('|'), arquivos: [] };
      commits.push(atual);
    } else if (atual && /^\d+|^-/.test(linha)) {
      const [mais, menos, caminho] = linha.split('\t');
      if (caminho) atual.arquivos.push([mais === '-' ? 0 : +mais || 0, menos === '-' ? 0 : +menos || 0, caminho]);
    }
  }
  return commits;
}

/** A frente de trabalho de um commit: a pasta de cima com mais linhas mexidas (arquivo solto na raiz: 'raiz'). */
export function projetoDe(c) {
  const peso = {};
  for (const [a, b, cam] of c.arquivos) { if (GERADO.test(cam)) continue; const k = cam.includes('/') ? cam.split('/')[0] : 'raiz'; peso[k] = (peso[k] || 0) + a + b + 1; }
  const k = Object.keys(peso).sort((x, y) => peso[y] - peso[x] || (x < y ? -1 : 1))[0];
  return k || 'raiz';
}

/**
 * Os envelopes de um histórico. Devolve { envelopes, config, mapa } onde `mapa[seq]` diz de que commit veio
 * cada envelope (para conferir lance por lance contra o git log).
 */
export function gitParaEnvelopes(commits, { fuso = -180, reverte = {} } = {}) {
  const brutos = [];
  const porHash = new Set(commits.map((c) => c.hash));
  const ultimoDe = {};
  // um push leva todos os commits da leva; na partida, ele cruza as ondas de cada rota que a leva tocou
  const fecharLeva = (quem) => { const u = ultimoDe[quem]; if (u) for (const pj of u.projetos) brutos.push([u.em + 1000, quem, pj, { tipo: 'push', deduzido: 'push no fim da leva' }, u.hash]); };
  for (const c of commits) {
    const u = ultimoDe[c.quem];
    if (u && c.em - u.em > LEVA) { fecharLeva(c.quem); delete ultimoDe[c.quem]; }
    const projeto = projetoDe(c);
    if (c.pais.length > 1) {
      if (/^Merge pull request #\d+/.test(c.assunto)) brutos.push([c.em, c.quem, projeto, { tipo: 'pr', estado: 'mesclado' }, c.hash]);
      continue; // merge sem PR: só junta ramos, não é trabalho novo
    }
    const alvo = reverte[c.hash];
    if (alvo && porHash.has(alvo)) { brutos.push([c.em, c.quem, projeto, { tipo: 'desfeito', alvo: 'commit', ref: alvo.slice(0, 12) }, c.hash]); continue; }
    if (!c.arquivos.length) continue;
    const proprios = c.arquivos.filter((a) => !GERADO.test(a[2]));
    const mais = proprios.reduce((s, a) => s + a[0], 0), menos = proprios.reduce((s, a) => s + a[1], 0);
    const tipo = classificarCommit(c.assunto, c.arquivos.map((a) => a[2]));
    brutos.push([c.em, c.quem, projeto, { tipo: 'commit', commit: { tipo, tamanho: tamanhoCommit(mais, menos), mais, menos, ref: c.hash.slice(0, 12) } }, c.hash]);
    const projetos = ultimoDe[c.quem]?.projetos || [];
    ultimoDe[c.quem] = { em: c.em, hash: c.hash, projetos: projetos.includes(projeto) ? projetos : projetos.concat(projeto) };
    // a leva continua; o push sai quando ela fecha
    for (const q of Object.keys(ultimoDe)) if (q !== c.quem && c.em - ultimoDe[q].em > LEVA) { fecharLeva(q); delete ultimoDe[q]; }
  }
  for (const q of Object.keys(ultimoDe)) fecharLeva(q);
  const ord = brutos.map((b, i) => [b, i]).sort((a, b) => a[0][0] - b[0][0] || a[1] - b[1]).map(([b]) => b);
  const mapa = {};
  const envelopes = ord.map(([em, quem, projeto, ev, hash], i) => { mapa[i + 1] = hash.slice(0, 10); return { seq: i + 1, em, quem, projeto, ev }; });
  const quemNaOrdem = [...new Set(ord.map((b) => b[1]))];
  const inicioEm = ord.length ? ord[0][0] - 60_000 : 0;
  return {
    envelopes, mapa,
    config: { semente: 1, inicioEm, fuso, simulacao: false, herois: quemNaOrdem.map((quem) => ({ quem })), objetivo: { id: 'historico-do-git' } },
  };
}
