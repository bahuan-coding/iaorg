// Repasse: a cópia de segurança e a guarda da montagem (seções 5 e 8).
// A cópia leva só `assinatura/` de cada entidade (códigos, horas, OK, chaves públicas, envelopes). `texto/` e
// `segredos/` nunca entram; `catalogo/` só entraria cifrado, com a chave fora da cópia, e isso é decisão do dono
// (até lá, não entra). A guarda da montagem acha arquivo de registro dentro de uma pasta que vai ser servida ou
// empacotada: a montagem do site e a imagem chamam `procurarRegistro` e caem se a lista não vier vazia.
import fs from 'node:fs';
import path from 'node:path';
import { Recusa, eCodigo } from './nucleo.js';
import { conferirRaiz, entidadesDe } from './registro.js';

export const PARTES_DA_COPIA = Object.freeze(['assinatura']);

/** Copia `assinatura/` de UMA entidade para `destino/<entidade>/assinatura/`. O destino também não pode ficar em árvore de git nem em pasta servida. */
export function copiaDeSeguranca(raiz, entidade, destino) {
  if (!eCodigo(entidade) || !entidadesDe(raiz).includes(entidade)) throw new Recusa('campo', 'entidade');
  const alvo = conferirRaiz(destino);
  let arquivos = 0;
  const copiar = (de, para) => {
    fs.mkdirSync(para, { recursive: true, mode: 0o700 });
    for (const e of fs.readdirSync(de, { withFileTypes: true })) {
      if (e.name.endsWith('.tmp')) continue;
      const a = path.join(de, e.name), b = path.join(para, e.name);
      if (e.isDirectory()) copiar(a, b); else if (e.isFile()) { fs.copyFileSync(a, b); fs.chmodSync(b, 0o600); arquivos++; }
    }
  };
  for (const parte of PARTES_DA_COPIA) copiar(path.join(raiz, entidade, parte), path.join(alvo, entidade, parte));
  return { entidade, partes: [...PARTES_DA_COPIA], arquivos, fora: ['texto/', 'segredos/', 'catalogo/ (só cifrado, por decisão do dono)'] };
}

// O que denuncia um registro do repasse dentro de uma pasta: as quatro partes e os arquivos com nome próprio dele.
const SINAIS = [/(^|\/)assinatura\/(eventos|envelopes|lembretes)\.jsonl$/, /(^|\/)assinatura\/(origem|vistos|cursor|contadores|catalogo-versao)\.json$/, /(^|\/)assinatura\/ok\/[^/]+\.json$/, /(^|\/)segredos\//, /(^|\/)texto\/(casos|diario|bruto)\//, /(^|\/)ok\.pem$/, /(^|\/)id\.key$/];

/** Lista (caminhos relativos) o que parece arquivo de registro dentro de `dir`. Vazia: pode montar. */
export function procurarRegistro(dir, { teto = 200_000 } = {}) {
  const achados = [];
  let vistos = 0;
  const anda = (d) => {
    let itens = [];
    try { itens = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of itens) {
      if (++vistos > teto) return;
      if (e.name === 'node_modules' || e.name === '.git') continue;
      const c = path.join(d, e.name);
      const rel = path.relative(dir, c).split(path.sep).join('/');
      if (e.isDirectory()) anda(c);
      else if (SINAIS.some((re) => re.test(rel))) achados.push(rel);
    }
  };
  anda(path.resolve(dir));
  return achados.sort();
}
