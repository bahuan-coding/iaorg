// O resumo (sha256) do código que cada relatório de prova mede (A6 da auditoria de 03/12/2026). Cada ensaio grava no
// relatório { codigo: { grupo, sha256 } }; os critérios (criterios.mjs) calculam o resumo de novo e só aceitam o
// relatório se for o mesmo. A hora dos arquivos não conta: trocar o código e voltar a hora não engana, e um
// relatório escrito à mão precisa acertar o resumo do código de hoje.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const PAGINA = ['mundos/build.mjs', 'mundos/montagem', 'mundos/pagina', 'mundos/publica.json', 'mundos/netlify.toml', 'mundos/netlify/functions',
  'mundos/ferramentas/nomes-reais.mjs', 'public/arena.html', 'public/arena', 'public/arquetipos.js', 'public/avatars.js', 'public/assets/kaykit', 'package-lock.json'];
export const GRUPOS = Object.freeze({
  // a montagem da página (ensaio-montagem.json) e o que a página faz na rede (rede.json)
  pagina: PAGINA,
  rede: [...PAGINA, 'mundos/ferramentas/rede.mjs'],
  // o botão de emergência (ensaio-fechar.json)
  botao: ['mundos/build.mjs', 'mundos/netlify.toml', 'mundos/publica.json', 'mundos/ferramentas/fechar-portao.mjs', 'mundos/ferramentas/ensaio-fechar.mjs', 'mundos/ferramentas/nomes-reais.mjs'],
  // a prévia protegida (ensaio-previa.json)
  previa: ['mundos/ferramentas/servir.mjs', 'mundos/ferramentas/ensaio-previa.mjs'],
  // a regra dos critérios e dos ensaios
  ensaio: ['mundos/ferramentas/ensaio-montagem.mjs', 'mundos/ferramentas/resumo-do-codigo.mjs'],
});
const FORA = /(^|\/)(local|dist|\.netlify|node_modules)$/;

/** O resumo de um grupo: o caminho relativo e o conteúdo de cada arquivo, em ordem. */
export function resumoDoCodigo(raiz, grupo) {
  const lista = GRUPOS[grupo];
  if (!lista) throw new Error(`grupo de código desconhecido: ${grupo}`);
  const h = crypto.createHash('sha256');
  const andar = (rel) => {
    const p = path.join(raiz, rel);
    let st;
    try { st = fs.statSync(p); } catch { h.update(`ausente\u0000${rel}\u0000`); return; }
    if (st.isDirectory()) {
      if (FORA.test(rel)) return;
      for (const f of fs.readdirSync(p).sort()) andar(`${rel}/${f}`);
    } else { h.update(`${rel}\u0000${st.size}\u0000`); h.update(fs.readFileSync(p)); }
  };
  for (const rel of lista) andar(rel);
  return h.digest('hex');
}

/** O que o relatório grava: { grupo, sha256 }. */
export const codigoMedido = (raiz, grupo) => ({ grupo, sha256: resumoDoCodigo(raiz, grupo) });
