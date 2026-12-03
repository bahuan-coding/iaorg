// A guarda da montagem pública (AR-PRIV-004, com a privacidade): depois de montar e antes de dar por pronto, confere
// arquivo por arquivo o que vai sair. Achou qualquer coisa da lista abaixo, a montagem falha e nada fica na pasta.
// É a última porta: a montagem já só copia o que a página usa; a guarda existe para o dia em que alguém puser na
// página, sem querer, um capítulo interno, um documento, um mapa de código ou um segredo.
import fs from 'node:fs';
import path from 'node:path';
import { varrer } from './ler-js.mjs';

// Caminhos que nunca saem: a pasta local (dados reais), documentos, testes, a simulação, o laboratório, o aplicativo
// logado e o escritório antigo, mapas de código e arquivos de segredo.
const CAMINHO_PROIBIDO = [
  [/(^|\/)local(\/|$)/i, 'pasta local (dados reais, só nesta máquina)'],
  [/(^|\/)docs?(\/|$)/i, 'documentação'],
  [/\.(md|markdown|map|env|pem|key|p12|pfx|log|sh|py|ts|tsx|jsx|mjs|cjs)$/i, 'tipo de arquivo que não é da página'],
  [/(^|\/)\.env/i, 'arquivo de ambiente'],
  [/(^|[/._-])(test|teste|testes|tests|spec|specs|fixture|fixtures|isca)([/._-]|$)/i, 'teste'],
  [/(^|\/)(simulador|unidades|fonte-simulada|lab|git)(\.[0-9a-f]{10})?\.js$/i, 'simulação ou bancada (AR-PUBL-027)'],
  [/(^|\/)(mundo|office|city|app|login|onboarding|empresas|invite|curso|landing|dashboard-ui|chat-ui|files-ui|functions-ui|integrations-ui|routines-ui|telegram-ui|trading-ui|mundos-ui|brand-ui|agent-profile|common|rpg)(\.[0-9a-f]{10})?\.(html|js|css)$/i, 'página antiga ou aplicativo logado (AR-PUBL-009)'],
  [/(^|\/)worlds\//i, 'mundos antigos (AR-PUBL-009)'],
];
// Conteúdo que nunca sai em arquivo de texto.
const CONTEUDO_PROIBIDO = [
  [/sourceMappingURL=/, 'mapa de código'],
  [/\/(home|root|Users)\/[A-Za-z0-9._-]+\//, 'caminho de pasta pessoal'],
  [/(^|[^A-Za-z0-9])\/hd\/(home|code|backup)\//, 'caminho da máquina'],
  [/(^|[^A-Za-z0-9])\/games\/dev\//, 'caminho da máquina'],
  [/sk-ant-[A-Za-z0-9_-]{8,}/, 'chave de API'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'chave privada'],
  [/\b(ghp|gho|ghu|ghs|github_pat)_[A-Za-z0-9_]{20,}/, 'token do GitHub'],
  [/\bxox[abposr]-[A-Za-z0-9-]{10,}/, 'token do Slack'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'chave da AWS'],
  [/\bAIza[0-9A-Za-z_-]{35}\b/, 'chave do Google'],
  [/\bnfp_[A-Za-z0-9]{20,}/, 'token do Netlify'],
  [/\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{8,}/, 'chave do Resend'],
  [/["']?camada["']?\s*:\s*["']interna["']/i, 'capítulo da camada interna'],
  [/["']?publica["']?\s*:\s*false/, 'gravação que não é a pública'],
  [/["']?simulacao["']?\s*:\s*true/, 'gravação simulada (AR-PUBL-027)'],
];
// O que a página de privacidade promete (mundos/pagina/privacidade.html): nada fica guardado no navegador de quem
// visita e nada sai dele por baixo. Código da página que use uma destas coisas para a montagem: quem quiser usar muda
// o texto da privacidade e esta lista juntos. Vale só para .js (a página de privacidade fala de cookie em português).
const NO_NAVEGADOR = [
  [/\blocalStorage\b/, 'localStorage'],
  [/\bsessionStorage\b/, 'sessionStorage'],
  [/\bindexedDB\b/, 'indexedDB'],
  [/\bdocument\s*\.\s*cookie\b/, 'cookie'],
  [/\bcookieStore\b/, 'cookieStore'],
  [/\bcaches\s*\.\s*open\b/, 'caches.open'],
  [/\bsendBeacon\b/, 'sendBeacon'],
];
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z0-9.-]*[A-Za-z]{2,}/;
const TEXTO = /\.(html|js|css|json|txt|svg|xml|webmanifest)$|(^|\/)(_headers|_redirects|robots\.txt)$/i;

function listar(dir, base = dir, lista = []) {
  for (const nome of fs.readdirSync(dir)) {
    const p = path.join(dir, nome);
    const st = fs.statSync(p);
    if (st.isDirectory()) listar(p, base, lista);
    else lista.push({ rel: path.relative(base, p).split(path.sep).join('/'), p, bytes: st.size });
  }
  return lista;
}

// Normaliza para a comparação de nomes: sem acento, minúsculo, e o que não é letra ou número vira um espaço só.
const normal = (t) => ` ${String(t).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;

/**
 * Confere a pasta montada. Devolve a lista de problemas (vazia: passa), cada um com o arquivo e o motivo; nunca com
 * o trecho achado. `excecoesEmail`: caminhos onde e-mail é permitido (as licenças trazem o contato dos autores).
 * `nomes`: os nomes reais que nunca saem (de gente, de empresa, de marca), lidos da pasta local NESTA máquina
 * (mundos/ferramentas/nomes-reais.mjs); cada um é procurado como palavra inteira, sem acento e sem caixa, em todo
 * arquivo de texto, e o achado diz só o arquivo e a categoria, nunca o nome. Na hospedagem a pasta local não existe:
 * a lista vem vazia e a conferência é a dos critérios, que exigem o relatório desta máquina.
 */
export function problemasDaMontagem(saida, { excecoesEmail = [/^licencas\//], nomes = [] } = {}) {
  const problemas = [];
  const procurados = nomes.map((x) => ({ ...x, n: normal(x.valor) })).filter((x) => x.n.trim().length >= 3);
  for (const f of listar(saida)) {
    for (const [re, motivo] of CAMINHO_PROIBIDO) if (re.test(f.rel)) problemas.push(`${f.rel}: ${motivo}`);
    if (!TEXTO.test(f.rel)) continue;
    const txt = fs.readFileSync(f.p, 'utf8');
    for (const [re, motivo] of CONTEUDO_PROIBIDO) if (re.test(txt)) problemas.push(`${f.rel}: ${motivo}`);
    if (/\.js$/i.test(f.rel) && !/^vendor\//.test(f.rel) && varrer(txt).comentarios.length) {
      // as notas de quem escreve ficam no git: módulo que não é do vendor sai sem comentário (A2 da auditoria de 03/12)
      problemas.push(`${f.rel}: módulo com comentário (as notas de quem escreve não vão ao site)`);
    }
    if (/\.css$/i.test(f.rel) && /\/\*/.test(txt.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, '""'))) problemas.push(`${f.rel}: folha de estilo com comentário`);
    if (/\.html?$/i.test(f.rel) && txt.includes('<!--')) problemas.push(`${f.rel}: página com comentário (as notas de quem escreve não vão ao site)`);
    if (procurados.length && !/^licencas\//.test(f.rel)) {
      const n = normal(txt);
      const cats = [...new Set(procurados.filter((x) => n.includes(x.n)).map((x) => x.categoria))];
      if (cats.length) problemas.push(`${f.rel}: nome real da pasta local (${cats.join(', ')})`);
    }
    if (/\.js$/i.test(f.rel)) {
      const usa = NO_NAVEGADOR.filter(([re]) => re.test(txt)).map(([, nome]) => nome);
      if (usa.length) problemas.push(`${f.rel}: guarda ou manda pelo navegador (${usa.join(', ')}), e a página de privacidade promete que não: mude o texto dela e esta trava juntos`);
    }
    if (!excecoesEmail.some((re) => re.test(f.rel)) && EMAIL.test(txt)) {
      // three.js traz exemplos de endereço em comentário? Não no arquivo minificado; qualquer e-mail aqui é achado.
      problemas.push(`${f.rel}: endereço de e-mail`);
    }
  }
  return problemas;
}

export { listar };
