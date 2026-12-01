// Arquétipos: o personagem de cada pessoa nasce do que ela faz, não do cargo.
// A conta é simples e pública: o tipo de commit que mais pesa nos últimos meses decide a classe;
// o volume decide a patente. Serve no navegador e no servidor (sem dependências).

/** Tipos de commit que o IAORG reconhece (Conventional Commits, mais o que se deduz dos arquivos). */
export const TIPOS = ['feat', 'fix', 'refactor', 'perf', 'test', 'docs', 'chore'];

export const ARQUETIPOS = {
  feat: { id: 'arquimago', titulo: 'Arquimago', personagem: 'mage', cor: '#8f7fd0', glifo: 'feat',
    significado: 'Traz ao mundo o que não existia. A maior parte do que faz são funcionalidades novas.' },
  fix: { id: 'guardiao', titulo: 'Baluarte', personagem: 'knight', cor: '#4fbf8a', glifo: 'fix',
    significado: 'Segura a linha. A maior parte do que faz é consertar o que quebrou e proteger o que funciona.' },
  refactor: { id: 'lamina', titulo: 'Lâmina', personagem: 'rogue', cor: '#e07a2f', glifo: 'refactor',
    significado: 'Entra, reorganiza por dentro e sai sem mudar o que se vê de fora. A maior parte do que faz é refatoração.' },
  perf: { id: 'batedor', titulo: 'Batedor', personagem: 'ranger', cor: '#3db8c9', glifo: 'perf',
    significado: 'Acha o caminho mais curto. A maior parte do que faz é deixar o sistema mais rápido e mais leve.' },
  test: { id: 'sentinela', titulo: 'Sentinela', personagem: 'ranger', cor: '#6aa9ff', glifo: 'test',
    significado: 'Vigia a fronteira. A maior parte do que faz são testes que avisam antes do problema chegar.' },
  docs: { id: 'escriba', titulo: 'Escriba', personagem: 'rogue_hooded', cor: '#d6b370', glifo: 'docs',
    significado: 'Guarda a memória do grupo. A maior parte do que faz é documentação, para que ninguém dependa de lembrança.' },
  chore: { id: 'desbravador', titulo: 'Desbravador', personagem: 'barbarian', cor: '#c9684a', glifo: 'chore',
    significado: 'Abre caminho. A maior parte do que faz é infraestrutura, dependências e limpeza, o trabalho que destrava os outros.' },
};
/** Quem ainda não tem histórico: aprendiz, sem classe definida. */
export const APRENDIZ = { id: 'aprendiz', titulo: 'Aprendiz', personagem: null, cor: '#8f8d86', glifo: '',
  significado: 'Ainda sem histórico suficiente: a classe aparece depois dos primeiros commits.' };

const PATENTES = [[0, ''], [25, 'Veterano'], [100, 'Mestre'], [400, 'Lendário']];

/** Reduz qualquer rótulo ao conjunto de tipos conhecidos. */
export function normalizarTipo(t) {
  const k = String(t || '').toLowerCase().trim();
  if (TIPOS.includes(k)) return k;
  return { feature: 'feat', bugfix: 'fix', hotfix: 'fix', bug: 'fix', refactoring: 'refactor', style: 'refactor', tests: 'test', doc: 'docs', build: 'chore', ci: 'chore', deps: 'chore', revert: 'fix' }[k] || 'chore';
}

/**
 * Classifica um commit. Vale primeiro o prefixo do Conventional Commits ("fix(api): …");
 * sem prefixo, decide pelos arquivos mexidos e por palavras do assunto. `linhas` ({ mais, menos }, opcional):
 * num commit grande de código (mais de 300 linhas), "testes" e "versão" no assunto não decidem o tipo.
 * "doc" casa com "docs" e "documentação", nunca com "Docker".
 */
export function classificarCommit(assunto = '', arquivos = [], linhas = null) {
  const s = String(assunto).trim();
  const m = s.match(/^(\w+)(?:\([^)]*\))?!?:\s/);
  if (m) {
    const bruto = m[1].toLowerCase();
    if (TIPOS.includes(bruto) || ['feature', 'bugfix', 'hotfix', 'style', 'tests', 'doc', 'build', 'ci', 'deps', 'revert'].includes(bruto)) return normalizarTipo(bruto);
  }
  const fs = arquivos.map((f) => String(f).toLowerCase());
  if (fs.length) {
    const todos = (re) => fs.every((f) => re.test(f));
    if (todos(/(^|\/)(test|tests|__tests__|spec)\/|\.(test|spec)\.[a-z]+$|(^|\/)test[-_][^/]+$/)) return 'test';
    if (todos(/\.(md|mdx|rst|txt)$|(^|\/)docs?\//)) return 'docs';
    if (todos(/(^|\/)(package(-lock)?\.json|pnpm-lock\.yaml|yarn\.lock|dockerfile|docker-compose[^/]*|\.github\/.*|\.gitignore|[^/]*\.ya?ml|[^/]*\.toml|makefile)$/)) return 'chore';
  }
  const t = s.toLowerCase();
  const grande = !!linhas && typeof linhas === 'object' && tamanhoCommit(linhas.mais, linhas.menos) === 'g';
  if (/\b(fix|corrig|conserta|bug|hotfix|erro|falha|quebra|regress)/.test(t)) return 'fix';
  if (/\b(refactor|refator|reorganiz|renome|simplific|limpa|cleanup|extrai)/.test(t)) return 'refactor';
  if (/\b(perf|otimiz|optimi|mais rápid|cache|lento)/.test(t)) return 'perf';
  if (!grande && /\b(test|teste|spec|cobertura)/.test(t)) return 'test';
  if (/\b(doc(?!ker)|readme|leiame|coment|guia)/.test(t)) return 'docs';
  if (/\b(bump|deps|depend|ci\b|build|docker|config|lint|chore)/.test(t) || (!grande && /\bvers[aã]o/.test(t))) return 'chore';
  return 'feat';
}

/** Tamanho do commit pelo total de linhas mexidas: p (até 30), m (até 300) ou g. */
export const tamanhoCommit = (mais = 0, menos = 0) => { const n = (+mais || 0) + (+menos || 0); return n <= 30 ? 'p' : n <= 300 ? 'm' : 'g'; };

/**
 * O arquétipo de uma pessoa a partir da contagem de commits por tipo: { feat: 12, fix: 30, … }.
 * Devolve { id, titulo, personagem, cor, significado, tipo, total, patente, fatias }.
 */
export function arquetipoDe(contagem = {}) {
  const c = {};
  let total = 0;
  for (const [k, v] of Object.entries(contagem || {})) { const n = Math.max(0, Math.floor(+v || 0)); if (!n) continue; const t = normalizarTipo(k); c[t] = (c[t] || 0) + n; total += n; }
  if (total < 3) return { ...APRENDIZ, tipo: null, total, patente: '', fatias: {} };
  // empate: vale a ordem de TIPOS (estável, para o personagem não trocar à toa)
  const tipo = TIPOS.reduce((melhor, t) => ((c[t] || 0) > (c[melhor] || 0) ? t : melhor), TIPOS[0]);
  const base = ARQUETIPOS[tipo];
  const patente = PATENTES.reduce((p, [min, nome]) => (total >= min ? nome : p), '');
  const fatias = Object.fromEntries(TIPOS.filter((t) => c[t]).map((t) => [t, +(c[t] / total).toFixed(3)]));
  return { ...base, titulo: patente ? `${base.titulo} ${patente}` : base.titulo, tipo, total, patente, fatias };
}

/** Só o que pode ir para a vitrine pública: classe e cor, sem números. */
export const arquetipoPublico = (a) => (a ? { id: a.id, titulo: a.titulo, personagem: a.personagem, cor: a.cor, significado: a.significado } : null);
