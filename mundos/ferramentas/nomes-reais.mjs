// Os nomes reais que nunca vão à página pública, lidos da pasta local (public/arena/local/, fora do git), SÓ nesta
// máquina: o nome e o epíteto de cada pessoa do time, os apelidos, a aparência descrita em palavras, o nome do time
// e da marca, e a lista de empresas da privacidade. A guarda da montagem (mundos/montagem/guarda.mjs) procura cada um
// em todo arquivo que vai sair. Nada daqui é impresso nem gravado: quem usa recebe a lista na memória e conta.
//
// Na hospedagem a pasta local não existe e a lista vem vazia: por isso os critérios para abrir exigem o relatório do
// ensaio desta máquina com essa conferência feita (mundos/ferramentas/criterios.mjs, critério 8).
import fs from 'node:fs';
import path from 'node:path';

const ler = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const texto = (v) => (typeof v === 'string' ? v.trim() : '');

/** Devolve [{ valor, categoria }] (vazio sem a pasta local). Nunca mostre os valores. */
export function nomesReais(raiz) {
  const local = path.join(raiz, 'public', 'arena', 'local');
  const lista = [];
  const por = (v, categoria, minimo = 3) => { const t = texto(v); if (t.length >= minimo) lista.push({ valor: t, categoria }); };
  // a aparência só como descrição inteira (três palavras ou mais): um traço solto ("morena clara") é vocabulário comum
  // e está na paleta do elenco; a descrição inteira, letra por letra, é o que identifica alguém
  const aparencia = (v) => { const t = texto(v); if (t.split(/\s+/).length >= 3 && t.length >= 16) lista.push({ valor: t, categoria: 'aparência de pessoa real' }); };
  const real = ler(path.join(local, 'nossa-partida', 'elenco-real.json'));
  if (real) {
    por(real.time?.nome, 'nome do time'); por(real.time?.marca, 'marca');
    for (const h of Array.isArray(real.herois) ? real.herois : []) {
      // o herói agente de IA leva o nome do produto de IA (não é pessoa nem dado privado); o epíteto e os apelidos dele
      // são do time e entram
      if (h?.tipo !== 'agente') por(h?.nome, 'nome de pessoa');
      por(h?.epiteto, 'epíteto de pessoa', 6);
      for (const a of Array.isArray(h?.apelidos) ? h.apelidos : []) por(a, 'apelido de pessoa');
      for (const v of Object.values(h?.aparencia || {})) aparencia(v);
    }
  }
  const npcs = ler(path.join(local, 'nossa-partida', 'elenco-npcs.json'));
  for (const p of Array.isArray(npcs?.pessoas) ? npcs.pessoas : []) {
    por(p?.nome, 'nome de pessoa');
    for (const v of Object.values(p?.aparencia || {})) aparencia(v);
  }
  const priv = ler(path.join(local, 'nossa-partida', 'privacidade.json'));
  for (const e of Array.isArray(priv?.empresas) ? priv.empresas : []) por(e, 'nome de empresa');
  const fatos = ler(path.join(local, 'nossa-partida', 'fatos.json'));
  // (fatos.direcao é o nome do produto de IA que faz a direção, não de uma pessoa: fica fora da lista)
  if (fatos) por(fatos.dono, 'nome de pessoa');
  const marcas = path.join(local, 'marca');
  if (fs.existsSync(marcas)) for (const m of fs.readdirSync(marcas)) { const e = ler(path.join(marcas, m, 'empresa.json')); por(e?.nome, 'marca'); }
  // sem repetição (a mesma palavra pode estar em dois arquivos)
  const vistos = new Set();
  return lista.filter((x) => { const k = `${x.categoria}\u0000${x.valor.toLowerCase()}`; if (vistos.has(k)) return false; vistos.add(k); return true; });
}

/** Quantos nomes por categoria (para o relatório: só contagens). */
export const contarPorCategoria = (lista) => lista.reduce((o, x) => ({ ...o, [x.categoria]: (o[x.categoria] || 0) + 1 }), {});
