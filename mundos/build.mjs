// Monta o site público em mundos/dist (o mundos/netlify.toml chama este script).
// Hoje ele só sabe fazer duas coisas, e nenhuma delas publica jogo:
//   - portão fechado: sai uma página vazia e mais nada;
//   - portão aberto: PARA COM ERRO, porque a montagem da Arena ainda não existe.
// A montagem antiga (o escritório e os mundos de /mundo.html) foi reprovada pelo dono do produto em 30/11/2026
// e saiu daqui de propósito (AR-PUBL-009). Ela continua no histórico do git; não volta para este arquivo.
import fs from 'node:fs';
import path from 'node:path';

const aqui = import.meta.dirname;
const out = path.join(aqui, 'dist');

// `--portao=<arquivo>` existe só para o ensaio da trava. O comando da publicação fica no netlify.toml, que está
// no git: ninguém troca o arquivo do portão sem um commit.
const arg = process.argv.find((a) => a.startsWith('--portao='));
const arquivoPortao = arg ? path.resolve(arg.slice('--portao='.length)) : path.join(aqui, 'portao.json');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

// Portão: quem abre é o dono do produto, depois de ver e aprovar.
const portao = JSON.parse(fs.readFileSync(arquivoPortao, 'utf8'));
if (portao.aberto !== true) {
  fs.writeFileSync(path.join(out, 'index.html'), '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Em obras</title><body style="margin:0;background:#0d0f12"></body></html>\n');
  fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  console.log('[mundos] portão fechado: publicada só a página vazia');
  process.exit(0);
}

// Portão aberto sem a Arena pronta: erro, e a publicação anterior continua no ar (a página vazia).
// Quando a equipe da plataforma escrever a montagem da Arena (fase 14 do roadmap), ela entra aqui.
fs.rmSync(out, { recursive: true, force: true });
console.error('[mundos] ERRO: o portão está aberto, mas a montagem da Arena ainda não existe. Nada foi montado.');
console.error('[mundos] A página antiga (/mundo.html, o escritório e os mundos) não é mais publicada.');
process.exit(1);
