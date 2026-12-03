// Fotografa a versão interna (com login) no Chrome sem tela. Entra pela tela de login do Keycloak com um usuário
// de teste e fotografa qualquer página logada. Imprime os erros do console e as chamadas para fora da máquina.
//
//   node scripts/foto-interna.mjs [--pagina=/arena.html] [--espera=3000] [--antes=código] [--js=código]
//        [--largura=1600] [--altura=900] [--saida=foto.png (relativo a /hd/home/obra/iaorg-apoio/fotos/interna)]
//        [--inteira (a página inteira, não só a tela)]
//        [--base=http://127.0.0.1:3900] [--instancia=/hd/home/obra/iaorg-interna] [--usuario=e-mail]
//        [--sem-login (fotografa sem sessão: o que a página entrega a quem não entrou)]
//        [--roteiro=cadastro|estacao|arena --pasta=pasta das fotos (uma foto por passo; relativa a
//         /hd/home/obra/iaorg-apoio/fotos/interna; dentro de um repositório git é recusada, como a --saida)]
//        [--mundo=id (só no roteiro "estacao": o mundo do escritório durante o simulador, ex. arena-das-tres-rotas)]
//        [--pouca-memoria] [--tempo=segundos] [--debug] [--onde (só diz onde as fotos cairiam e sai)]
//   node scripts/foto-interna.mjs --papeis [--base=…] [--instancia=…]   (sem navegador: o teste de acesso)
//   node scripts/foto-interna.mjs --ouvir=segundos [--base=…] [--instancia=…]   (sem navegador: o tempo real do escritório)
//
// --antes roda na página assim que ela carrega (antes da espera); --js roda logo antes da foto e imprime o valor.
// Roteiros: "cadastro" é o login, os seis passos do cadastro da empresa de teste, a chegada ao escritório e o token
// criado em Ajustes (gravado em <instância>/.env.estacao-teste, permissão 600, e apagado da tela antes da foto);
// "estacao" roda o simulador da estação contra a instância com o escritório aberto (a foto sai quando o commit chega ao
// navegador pelo tempo real) e fotografa a minha mesa, o diário e a Arena, logados. Com --mundo, troca antes o mundo do
// escritório em Ajustes (como uma pessoa administradora), fotografa o commit virando onda (na chegada do commit e 1,9 s
// e 3,1 s depois; por software o escritório desenha pouco mais de um quadro por segundo e a marcha, de 1,1 s, pode
// cair entre dois quadros) e, no fim, volta ao mundo que estava (também se o roteiro falhar no meio).
// "arena" é a entrada da Arena no aplicativo: o botão no palco, a Arena da empresa, a seção da Arena em Ajustes, a Arena
// escolhida como tela do time (a raiz leva a ela), a volta ao escritório pela faixa da moldura e a escolha desfeita.
//
// --papeis não abre navegador (nem entra na fila das capturas): entra pelo formulário do Keycloak como uma pessoa,
// com cada usuário de teste, e confere o que cada papel recebe da Arena interna (a campanha, os ajustes, a mana, a
// raiz e a moldura /arena). Os usuários: o dono (quem criou a empresa de teste) e, criados antes com
// scripts/interna.sh usuario-teste, admin.interna@, membro.interna@ e fora.interna@iaorg.invalid. O administrador e o
// membro entram na empresa de teste por convite do dono (na primeira vez); o de fora fica sem empresa. Os ajustes da
// Arena voltam ao que eram no fim, também se uma conferência falhar.
//
// A senha vem de <instância>/keycloak/dev-test-users.md (git-ignorado, permissão 600, escrito por
// scripts/interna.sh usuario-teste) e nunca é impressa. Uma captura por vez na máquina (scripts/fila-captura.mjs),
// por software (sem a placa de vídeo), com o navegador fechado no fim.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { WebSocket } from 'ws';

const op = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.join('=') || '1']; }));
const W = +op.largura || 1600, H = +op.altura || 900;
const BASE = (op.base || 'http://127.0.0.1:3900').replace(/\/+$/, '');
const INSTANCIA = op.instancia || process.env.IAORG_INTERNA_PASTA || '/hd/home/obra/iaorg-interna';
const LOCAIS = new Set(['127.0.0.1', 'localhost', '[::1]']);
// As fotos da interna ficam fora do repositório (podem mostrar o trabalho real do dono).
const FOTOS = '/hd/home/obra/iaorg-apoio/fotos/interna';
// --pasta e --saida relativos valem a partir de FOTOS (e não da pasta de onde o comando roda, que é a raiz do
// repositório). Destino dentro de um repositório git (este, a cópia limpa da instância ou outro) é recusado: um
// "git add -A" levaria as fotos, com os nomes reais, a um repositório público.
function repositorioQueContem(destino) {
  let d = path.resolve(destino);
  while (!fs.existsSync(d) && path.dirname(d) !== d) d = path.dirname(d);
  try { d = fs.realpathSync(d); } catch { /* fica o caminho como veio */ }
  for (;;) {
    if (fs.existsSync(path.join(d, '.git'))) return d;
    if (path.dirname(d) === d) return null;
    d = path.dirname(d);
  }
}
const PASTA_FOTOS = path.resolve(FOTOS, op.pasta || '.');
const SAIDA_FOTO = path.resolve(FOTOS, op.saida || 'foto-interna.png');
for (const [opcao, destino] of [['--pasta', PASTA_FOTOS], ['--saida', SAIDA_FOTO]]) {
  const repo = repositorioQueContem(destino);
  if (repo) { console.error(`${opcao}: ${destino} fica dentro do repositório ${repo}. As fotos da interna ficam fora de qualquer repositório (relativo vale a partir de ${FOTOS}).`); process.exit(2); }
}
// --onde: só diz onde as fotos cairiam, sem navegador nem login.
if (op.onde) { console.log(`--pasta (roteiros): ${PASTA_FOTOS}\n--saida (uma página): ${SAIDA_FOTO}`); process.exit(0); }
if (op.gpu) console.error('aviso: --gpu não existe aqui; a captura sai por software.');
if (op.mundo && !/^[a-z0-9-]{3,40}$/.test(op.mundo)) { console.error(`--mundo inválido: ${op.mundo}`); process.exit(2); }

// ---------- o usuário de teste (a senha nunca vai para a tela) ----------
// O dono de teste é o usuário padrão de scripts/interna.sh usuario-teste (o que criou a empresa de teste).
const DONO_TESTE = 'teste.interna@iaorg.invalid';
function credenciais() {
  const arq = path.join(INSTANCIA, 'keycloak/dev-test-users.md');
  if (!fs.existsSync(arq)) { console.error(`Sem usuário de teste: rode scripts/interna.sh usuario-teste (procurei ${arq}).`); process.exit(2); }
  const linhas = fs.readFileSync(arq, 'utf8').split('\n').filter((l) => l.startsWith('| http'));
  return linhas.map((l) => l.split(' | ').map((c) => c.replace(/^\| |\s*\|$/g, '').trim()))
    .filter(([app]) => app.replace(/\/+$/, '') === BASE).map((c) => ({ email: c[1], senha: c[2] }));
}
function credencial() {
  const todas = credenciais();
  const c = op.usuario ? todas.find((x) => x.email === op.usuario) : todas.find((x) => x.email === DONO_TESTE) || todas[0];
  if (!c) { console.error(`Nenhum usuário de teste para ${BASE}${op.usuario ? ` com o e-mail ${op.usuario}` : ''} em ${path.join(INSTANCIA, 'keycloak/dev-test-users.md')}.`); process.exit(2); }
  return c;
}

// ---------- os papéis, sem navegador (AR-INTE-015) ----------
// Uma sessão de verdade, pelo mesmo caminho do navegador: /auth/login → o formulário do Keycloak (o e-mail e a senha,
// numa tela ou em duas) → /auth/callback → o cookie iaorg_sid. Os cookies de cada casa ficam numa jarra própria.
function jarra() {
  const c = new Map();
  return {
    guardar(r) {
      for (const linha of r.headers.getSetCookie()) {
        const par = linha.split(';')[0]; const i = par.indexOf('=');
        const k = par.slice(0, i).trim(), v = par.slice(i + 1).trim();
        if (!v || /;\s*max-age=0/i.test(linha)) c.delete(k); else c.set(k, v);
      }
    },
    texto: () => [...c].map(([k, v]) => `${k}=${v}`).join('; '),
    tem: (k) => c.has(k),
  };
}
const desentidade = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const atributo = (tag, nome) => { const m = tag.match(new RegExp(`\\s${nome}\\s*=\\s*"([^"]*)"`, 'i')); return m ? desentidade(m[1]) : null; };
/** O formulário de login da página do Keycloak: { acao, campos (os ocultos), usuario, senha }. */
function formularioDeLogin(html) {
  for (const f of html.match(/<form\b[\s\S]*?<\/form>/gi) || []) {
    const entradas = (f.match(/<input\b[\s\S]*?>/gi) || []).map((t) => ({ nome: atributo(t, 'name'), tipo: (atributo(t, 'type') || 'text').toLowerCase(), valor: atributo(t, 'value') || '' }));
    const usuario = entradas.some((e) => e.nome === 'username'), senha = entradas.some((e) => e.nome === 'password');
    if (!usuario && !senha) continue;
    const acao = atributo(f.match(/<form\b[\s\S]*?>/i)[0], 'action');
    if (!acao) continue;
    return { acao, campos: entradas.filter((e) => e.tipo === 'hidden' && e.nome).map((e) => [e.nome, e.valor]), usuario, senha };
  }
  return null;
}
async function entrarSemNavegador({ email, senha }) {
  const app = jarra(), kc = jarra();
  const pedir = async (url, j, o = {}) => { const r = await fetch(url, { redirect: 'manual', ...o, headers: { ...(o.headers || {}), cookie: j.texto(), 'accept-language': 'pt-BR' } }); j.guardar(r); return r; };
  let r = await pedir(`${BASE}/auth/login?next=%2F`, app);
  let destino = r.headers.get('location');
  if (r.status !== 302 || !destino) throw new Error(`/auth/login respondeu ${r.status}`);
  r = await pedir(destino, kc);
  let html = await r.text();
  destino = null;
  for (let tela = 0; tela < 3 && !destino; tela++) {
    const f = formularioDeLogin(html);
    if (!f) throw new Error(`o Keycloak não mostrou o formulário de login (tela ${tela + 1}, ${r.status})`);
    const corpo = new URLSearchParams(f.campos);
    if (f.usuario) corpo.set('username', email);
    if (f.senha) corpo.set('password', senha);
    r = await pedir(f.acao, kc, { method: 'POST', body: corpo, headers: { 'content-type': 'application/x-www-form-urlencoded' } });
    if (r.status === 302) destino = r.headers.get('location');
    else if (f.senha) throw new Error(`login recusado para ${email} (${r.status})`);
    else html = await r.text(); // e-mail numa tela, senha na seguinte
  }
  if (!destino || !destino.startsWith(`${BASE}/auth/callback`)) throw new Error('o Keycloak não devolveu para o app');
  r = await pedir(destino, app);
  if (!app.tem('iaorg_sid')) throw new Error(`sem sessão depois do login (${r.status})`);
  return app;
}

async function testePapeis() {
  const todas = credenciais();
  const achar = (email) => { const c = todas.find((x) => x.email === email); if (!c) throw new Error(`falta o usuário de teste ${email}: rode scripts/interna.sh usuario-teste ${email}`); return c; };
  const pessoas = { dono: achar(DONO_TESTE), admin: achar('admin.interna@iaorg.invalid'), membro: achar('membro.interna@iaorg.invalid'), fora: achar('fora.interna@iaorg.invalid') };
  const sessao = {};
  for (const [p, c] of Object.entries(pessoas)) { sessao[p] = await entrarSemNavegador(c); console.log(`entrou: ${p} (${c.email})`); }
  // Um pedido como a pessoa (null: sem sessão; { token }: só o token de API, sem cookie).
  const como = async (quem, metodo, rota, corpo) => {
    const headers = {};
    if (quem?.token) headers.authorization = `Bearer ${quem.token}`;
    else if (quem) headers.cookie = sessao[quem].texto();
    if (corpo !== undefined) headers['content-type'] = 'application/json';
    const r = await fetch(`${BASE}${rota}`, { method: metodo, redirect: 'manual', headers, body: corpo === undefined ? undefined : JSON.stringify(corpo) });
    const txt = await r.text();
    let json = null; try { json = JSON.parse(txt); } catch { /* página */ }
    return { status: r.status, local: r.headers.get('location'), json, txt };
  };
  const me = async (p) => (await como(p, 'GET', '/api/me')).json;
  let dono = await me('dono');
  if (dono && !dono.company && !dono.companies?.length) {
    // Instância nova (a de prova): a empresa de teste nasce pelo cadastro do próprio app, já concluído.
    const c = await como('dono', 'POST', '/api/onboarding/company', { name: 'Empresa de teste' });
    if (c.status !== 200) throw new Error(`não consegui criar a empresa de teste (${c.status})`);
    const p = await como('dono', 'PUT', '/api/onboarding/step', { step: 'done' });
    if (p.status !== 200) throw new Error(`não consegui concluir o cadastro da empresa de teste (${p.status})`);
    dono = await me('dono');
    console.log('empresa de teste criada pelo cadastro do app (instância nova)');
  }
  if (dono?.member?.appRole !== 'owner') throw new Error(`o dono de teste não é dono da empresa aberta (${dono?.member?.appRole})`);
  const empresa = dono.company.id;
  // Administrador e membro: entram por convite do dono, uma vez só.
  for (const [p, papel] of [['admin', 'admin'], ['membro', 'member']]) {
    let m = await me(p);
    if (m?.company?.id === empresa && m.member?.appRole === papel) continue;
    const inv = await como('dono', 'POST', '/api/invites', { email: pessoas[p].email, role: 'Pessoa de teste', name: `Teste ${p}`, appRole: papel });
    if (inv.status !== 200 || !inv.json?.token) throw new Error(`o convite para ${p} falhou (${inv.status})`);
    const ac = await como(p, 'POST', `/api/invites/${inv.json.token}/accept`, {});
    if (ac.status !== 200) throw new Error(`${p} não aceitou o convite (${ac.status})`);
    m = await me(p);
    if (m?.company?.id !== empresa || m.member?.appRole !== papel) throw new Error(`${p} não ficou na empresa de teste como ${papel}`);
    console.log(`convite aceito: ${p} entrou na empresa de teste como ${papel}`);
  }
  const fora = await me('fora');
  if (fora?.company) throw new Error('o usuário "fora" tem empresa aberta: ele precisa ficar sem empresa para o teste');
  const ini = await como('dono', 'GET', '/interna/arena');
  if (ini.status !== 200) throw new Error(`/interna/arena respondeu ${ini.status} ao dono: a portaria está no ar?`);
  if (!ini.json.campanha) throw new Error('a campanha interna não é da empresa de teste: rode scripts/interna.sh campanha');
  const antes = { tela: ini.json.tela, membros: ini.json.membros };
  const tok = fs.existsSync(path.join(INSTANCIA, '.env.estacao-teste')) ? fs.readFileSync(path.join(INSTANCIA, '.env.estacao-teste'), 'utf8').match(/^IAORG_TOKEN=(\S+)$/m)?.[1] : null;

  const linhas = [];
  let falhas = 0;
  // Para onde um 302 leva, como sai no registro: dentro do app, inteiro; fora dele (o Keycloak), sem a busca, que pode
  // levar um token (a saída manda o id_token_hint ao Keycloak).
  const destinoVisivel = (u) => { try { const x = new URL(u, BASE); return x.origin === new URL(BASE).origin ? u : `${x.origin}${x.pathname}${x.search ? '?…' : ''}`; } catch { return '?'; } };
  const conferir = async (rotulo, quem, metodo, rota, corpo, espera) => {
    const r = await como(quem, metodo, rota, corpo);
    const okStatus = r.status === espera.status;
    const okExtra = espera.teste ? espera.teste(r) : true;
    const ok = okStatus && okExtra;
    if (!ok) falhas++;
    linhas.push(`${ok ? 'ok   ' : 'FALHA'} ${rotulo.padEnd(10)} ${metodo.padEnd(4)} ${rota.padEnd(46)} ${String(r.status)}${r.local ? ` -> ${destinoVisivel(r.local)}` : ''}${ok ? '' : ` (esperado ${espera.status}${espera.nota ? `, ${espera.nota}` : ''})`}`);
    return r;
  };
  const ARQ = '/arena/local/nossa-partida/gravacao.json';
  const temNome = (r) => typeof r.json?.config === 'object';
  let idAdmin = null, rebaixado = false;
  try {
    linhas.push('# a campanha interna (os nomes reais): dono e administrador sim; membro só se a empresa liberar; de fora e sem sessão, não');
    await conferir('dono', 'dono', 'GET', ARQ, undefined, { status: 200, teste: temNome, nota: 'a gravação inteira' });
    await conferir('admin', 'admin', 'GET', ARQ, undefined, { status: 200, teste: temNome, nota: 'a gravação inteira' });
    await conferir('membro', 'membro', 'GET', ARQ, undefined, { status: antes.membros ? 200 : 403 });
    await conferir('fora', 'fora', 'GET', ARQ, undefined, { status: 403 });
    await conferir('sem sessão', null, 'GET', ARQ, undefined, { status: 401 });
    if (tok) await conferir('só token', { token: tok }, 'GET', ARQ, undefined, { status: 401, nota: 'token de API não abre a campanha' });
    // Fora da pasta da campanha, com os pontos codificados (o fetch não os resolve antes de mandar): nada do volume sai.
    const semVolume = (r) => !/"empresa"|"fracao"|"envelopes"/.test(r.txt);
    for (const rota of ['/arena/local/%2e%2e/arena-dona.json', '/arena/local/nossa-partida/..%2f..%2farena-dona.json', '/arena/local/nossa-partida/%2e%2e%2f%2e%2e%2f%2e%2e%2fmana.json', '/arena/local/nossa-partida%5cgravacao.json']) {
      await conferir('dono', 'dono', 'GET', rota, undefined, { status: rota.includes('%5c') ? 400 : 404, teste: semVolume, nota: 'nada do volume' });
    }
    linhas.push('# os ajustes da Arena: ler, qualquer pessoa da empresa; mudar, dono e administrador');
    await conferir('membro', 'membro', 'PUT', '/interna/arena', { membros: true }, { status: 403 });
    await conferir('fora', 'fora', 'GET', '/interna/arena', undefined, { status: 403 });
    await conferir('sem sessão', null, 'GET', '/interna/arena', undefined, { status: 401 });
    await conferir('admin', 'admin', 'PUT', '/interna/arena', { membros: true }, { status: 200, teste: (r) => r.json?.membros === true });
    await conferir('membro', 'membro', 'GET', ARQ, undefined, { status: 200, teste: temNome, nota: 'liberado para membros' });
    await conferir('membro', 'membro', 'GET', '/interna/arena', undefined, { status: 200, teste: (r) => r.json?.verCampanha === true });
    await conferir('dono', 'dono', 'PUT', '/interna/arena', { membros: false }, { status: 200, teste: (r) => r.json?.membros === false });
    await conferir('membro', 'membro', 'GET', ARQ, undefined, { status: 403, nota: 'fechado de novo para membros' });
    await conferir('membro', 'membro', 'GET', '/interna/arena', undefined, { status: 200, teste: (r) => r.json?.verCampanha === false && r.json?.mana === null, nota: 'sem a campanha e sem a mana' });
    await conferir('dono', 'dono', 'PUT', '/interna/arena', { tela: 'arena', extra: 1 }, { status: 400 });
    linhas.push('# a tela do time: com a Arena escolhida, a raiz leva à moldura /arena; ?escritorio=1 abre o escritório');
    await conferir('admin', 'admin', 'PUT', '/interna/arena', { tela: 'arena' }, { status: 200, teste: (r) => r.json?.tela === 'arena' });
    await conferir('dono', 'dono', 'GET', '/', undefined, { status: 302, teste: (r) => r.local === '/arena' });
    await conferir('dono', 'dono', 'GET', '/?escritorio=1', undefined, { status: 200, teste: (r) => r.txt.includes('/app.js') });
    await conferir('membro', 'membro', 'GET', '/', undefined, { status: 200, teste: (r) => r.txt.includes('/app.js'), nota: 'sem a campanha, o escritório' });
    await conferir('dono', 'dono', 'GET', '/arena', undefined, { status: 200, teste: (r) => r.txt.includes('src="/arena.html?fonte=nossa"') });
    await conferir('membro', 'membro', 'GET', '/arena', undefined, { status: 200, teste: (r) => r.txt.includes('src="/arena.html"'), nota: 'a demonstração' });
    await conferir('sem sessão', null, 'GET', '/arena', undefined, { status: 302, teste: (r) => r.local?.startsWith('/auth/login') });
    await conferir('dono', 'dono', 'PUT', '/interna/arena', { tela: 'escritorio' }, { status: 200, teste: (r) => r.json?.tela === 'escritorio' });
    await conferir('dono', 'dono', 'GET', '/', undefined, { status: 200, teste: (r) => r.txt.includes('/app.js') });
    linhas.push('# sem sessão: a raiz e as páginas com a etiqueta de anúncios levam ao login; o next do login não leva para fora');
    for (const rota of ['/', '/landing.html', '/site', '/SITE/', '//landing.html', '/curso', '/privacy', '/termos.html', '/x/..%2Flanding.html']) {
      await conferir('sem sessão', null, 'GET', rota, undefined, { status: 302, teste: (r) => r.local === '/login.html' });
    }
    await conferir('sem sessão', null, 'GET', '/arena.html?fonte=nossa', undefined, { status: 302, teste: (r) => r.local?.startsWith('/auth/login?next=') });
    await conferir('sem sessão', null, 'GET', '/auth/login?next=//exemplo.invalid', undefined, { status: 302, teste: (r) => r.local === '/auth/login?next=%2F' });
    await conferir('sem sessão', null, 'GET', '/api/me', undefined, { status: 401 });
    linhas.push('# o aplicativo base: convidar é de administrador; o membro não convida');
    await conferir('membro', 'membro', 'POST', '/api/invites', { email: 'ninguem@iaorg.invalid', role: 'x' }, { status: 403 });
    // A portaria lembra a resposta de /api/me por até 5 s; uma escrita que passa por ela (mudar papel, trocar de
    // empresa, ajustes) e a saída (/auth/logout) apagam a lembrança. Aqui os membros estão sem a liberação.
    linhas.push('# perder o papel e sair valem na hora, sem esperar a lembrança de 5 s da portaria');
    await conferir('admin', 'admin', 'GET', ARQ, undefined, { status: 200, teste: temNome, nota: 'antes de perder o papel' });
    idAdmin = (await me('admin'))?.member?.id || null;
    if (!idAdmin) throw new Error('não achei o id do administrador de teste');
    rebaixado = true;
    await conferir('dono', 'dono', 'PUT', `/api/agents/${encodeURIComponent(idAdmin)}`, { appRole: 'member' }, { status: 200, teste: (r) => r.json?.appRole === 'member' });
    await conferir('admin', 'admin', 'GET', ARQ, undefined, { status: 403, nota: 'virou membro agora há pouco (membros sem a liberação)' });
    const devolve = await conferir('dono', 'dono', 'PUT', `/api/agents/${encodeURIComponent(idAdmin)}`, { appRole: 'admin' }, { status: 200, teste: (r) => r.json?.appRole === 'admin' });
    if (devolve.status === 200) rebaixado = false;
    await conferir('admin', 'admin', 'GET', ARQ, undefined, { status: 200, teste: temNome, nota: 'administrador de novo' });
    sessao.saindo = await entrarSemNavegador(pessoas.dono);
    await conferir('saindo', 'saindo', 'GET', ARQ, undefined, { status: 200, teste: temNome, nota: 'uma segunda sessão do dono' });
    const saiu = await conferir('saindo', 'saindo', 'GET', '/auth/logout', undefined, { status: 302 });
    await conferir('saindo', 'saindo', 'GET', ARQ, undefined, { status: 401, nota: 'o mesmo cookie, logo depois de sair' });
    // Fecha também a sessão do Keycloak dessa segunda entrada (o navegador seguiria este endereço).
    if (saiu.local && LOCAIS.has(new URL(saiu.local, BASE).hostname)) await fetch(new URL(saiu.local, BASE), { redirect: 'manual' }).catch(() => {});
  } finally {
    if (rebaixado && idAdmin) {
      const v = await como('dono', 'PUT', `/api/agents/${encodeURIComponent(idAdmin)}`, { appRole: 'admin' });
      linhas.push(`# administrador de teste devolvido ao papel de administrador: ${v.status}`);
      if (v.status !== 200) falhas++;
    }
    const volta = await como('dono', 'PUT', '/interna/arena', antes);
    linhas.push(`# ajustes da Arena devolvidos ao que eram (tela=${antes.tela}, membros=${antes.membros}): ${volta.status}`);
    if (volta.status !== 200) falhas++;
  }
  console.log(linhas.join('\n'));
  const n = linhas.filter((l) => /^(ok|FALHA)/.test(l)).length;
  console.log(`papéis: ${n - falhas} de ${n} conferências como a regra diz${falhas ? ` · ${falhas} FALHA(S)` : ''}`);
  return falhas ? 1 : 0;
}
if (op.papeis) {
  try { process.exit(await testePapeis()); } catch (e) { console.error(`Falhou: ${e.message}`); process.exit(1); }
}

// ---------- o tempo real do escritório, sem navegador (AR-INTE-022) ----------
// --ouvir=segundos: entra como o dono de teste pelo formulário do Keycloak (sem navegador) e escuta o tempo real do
// escritório (/ws), como o navegador faz. Imprime uma linha JSON por evento da estação que chega: a hora de chegada em
// milissegundos, de quem é (o id do membro), o tipo e os números. Só o que o escritório recebe; nenhum texto, nenhum
// cookie. Serve para medir o caminho da estação de verdade (o hook do Claude Code) até o escritório da interna.
if (op.ouvir) {
  try {
    const segundos = Math.min(Math.max(+op.ouvir || 60, 5), 900);
    const sessao = await entrarSemNavegador(credencial());
    const canal = new WebSocket(`${BASE.replace(/^http/, 'ws')}/ws`, { headers: { cookie: sessao.texto() } });
    let n = 0;
    canal.on('message', (raw) => {
      let d = null; try { d = JSON.parse(String(raw)); } catch { return; }
      if (d?.type !== 'estacao') return;
      n++;
      const ev = d.ev && typeof d.ev === 'object' ? d.ev : null;
      const numeros = ev ? Object.fromEntries(Object.entries(ev).filter(([k, v]) => k !== 'texto' && (typeof v === 'number' || typeof v === 'boolean' || (k === 'tipo' && typeof v === 'string') || (k === 'commit' && v && typeof v === 'object')))) : null;
      if (numeros?.commit) numeros.commit = { tipo: ev.commit.tipo, tamanho: ev.commit.tamanho };
      console.log(JSON.stringify({ chegou: Date.now(), quem: d.id || null, ligada: !!d.estacao?.on, ev: numeros }));
    });
    await new Promise((ok, falha) => { canal.once('open', ok); canal.once('error', falha); canal.once('unexpected-response', (_q, r) => falha(new Error(`/ws respondeu ${r.statusCode}`))); });
    console.error(`ouvindo o tempo real do escritório em ${BASE}/ws por ${segundos} s (dono de teste)`);
    await new Promise((ok) => setTimeout(ok, segundos * 1000));
    canal.close();
    console.error(`fim: ${n} evento(s) da estação chegaram ao escritório`);
    process.exit(0);
  } catch (e) { console.error(`Falhou: ${e.message}`); process.exit(1); }
}

// ---------- o navegador ----------
const chrome = process.env.CHROME_BIN || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => fs.existsSync(p));
if (!chrome) { console.error('Chrome não encontrado: defina CHROME_BIN.'); process.exit(2); }
// Uma captura por vez na máquina: espera a vez antes de abrir o navegador e larga a vaga quando o processo termina.
await import('./fila-captura.mjs');
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'iaorg-interna-'));
// Por software (como scripts/foto-arena.mjs) e sem os serviços de fundo do Chrome (atualização, sincronia, modelos):
// a única rede que a captura usa é a da instância, para a prova de que nada sai da máquina ser limpa.
const motor = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const quieto = ['--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-default-apps', '--no-default-browser-check',
  '--disable-features=OptimizationHints,OptimizationGuideModelDownloading,Translate,MediaRouter,AutofillServerCommunication', '--disable-breakpad'];
const POUCA = op['pouca-memoria'] ? ['--renderer-process-limit=1', '--disable-site-isolation-trials', '--disable-gpu-shader-disk-cache'] : [];
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, `--window-size=${W},${H}`, '--hide-scrollbars', '--mute-audio', '--no-first-run',
  '--disable-extensions', '--lang=pt-BR', ...motor, ...quieto, ...POUCA, '--force-device-scale-factor=1', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
// Fechar o Chrome é matar todos os processos dele de uma vez: o principal com filhos e netos (a árvore de /proc) e
// qualquer um que use este perfil (a linha de comando). Matar só o principal deixava o serviço de rede vivo por um
// instante, e ele regravava o perfil já apagado (03/12/2026: sobrou um perfil de 16 KB de uma captura certa).
// O número do principal só entra enquanto o Node não o recolheu: depois disso, o número pode ser de outro processo.
function processosDoChrome() {
  const pais = new Map();
  const todos = new Set();
  for (const d of fs.readdirSync('/proc')) {
    if (!/^\d+$/.test(d)) continue;
    try {
      const st = fs.readFileSync(`/proc/${d}/stat`, 'utf8');
      pais.set(Number(d), Number(st.slice(st.lastIndexOf(')') + 2).split(' ')[1]));
      if (fs.readFileSync(`/proc/${d}/cmdline`, 'utf8').includes(`--user-data-dir=${perfil}`)) todos.add(Number(d));
    } catch { /* o processo já saiu */ }
  }
  if (proc.pid && proc.exitCode === null && proc.signalCode === null) todos.add(proc.pid);
  for (let mudou = true; mudou;) {
    mudou = false;
    for (const [p, pai] of pais) if (todos.has(pai) && !todos.has(p) && p !== process.pid) { todos.add(p); mudou = true; }
  }
  todos.delete(process.pid);
  return [...todos];
}
const pausa = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
function fecharChrome() {
  for (const p of processosDoChrome()) { try { process.kill(p, 'SIGKILL'); } catch { /* já saiu */ } }
  // O perfil guarda o cookie da sessão de teste: apaga, espera um instante e confere que ninguém o criou de novo.
  for (let i = 0; i < 5; i++) {
    try { fs.rmSync(perfil, { recursive: true, force: true }); } catch { /* tenta de novo */ }
    pausa(100);
    if (!fs.existsSync(perfil)) return;
  }
  console.error(`o perfil temporário do Chrome não saiu: ${perfil}`);
}
let acabando = false;
const fim = (codigo) => { acabando = true; fecharChrome(); process.exit(codigo); };
// Saída por outro caminho (um process.exit fora do fim, Ctrl+C, o SIGTERM de quem chamou): o Chrome e o perfil saem
// também. Em 03/12/2026 havia 20 perfis esquecidos em /tmp.
process.on('exit', () => { if (!acabando) fecharChrome(); });
for (const sinal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sinal, () => fim(1));
proc.on('exit', (c, s) => { if (acabando) return; console.error(`o Chrome fechou no meio da captura (${c ?? s}); com pouca memória livre, o guardião de memória fecha os navegadores automáticos`); fim(4); });
const TETO = (+op.tempo || (op.roteiro ? 420 : 150)) * 1000;
const limite = setTimeout(() => { console.error(`Tempo esgotado (${TETO / 1000} s).`); fim(1); }, TETO);

const wsUrl = await new Promise((ok, falha) => {
  let buf = '';
  proc.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) ok(m[1]); });
  proc.on('exit', (c, s) => falha(new Error(`o Chrome fechou antes de abrir (${c ?? s})`)));
  proc.on('error', (e) => falha(new Error(`o Chrome não abriu: ${e.code || e.message}`)));
}).catch((e) => { console.error(e.message); fim(1); });

const ws = new WebSocket(wsUrl);
ws.on('error', (e) => console.error(`CDP: ${e.message}`));
await new Promise((ok) => ws.once('open', ok));
let seq = 0;
const espera = new Map();
let erros = []; // do passo atual
const fora = new Map(); // host -> quantas chamadas
let aoVivo = null; // { lista, commit }: ligado só no passo do simulador
const passo = (t) => { if (op.debug) process.stderr.write(`passo: ${t}\n`); };
ws.on('message', (raw) => {
  const m = JSON.parse(raw);
  if (m.id && espera.has(m.id)) { const { ok, falha } = espera.get(m.id); espera.delete(m.id); m.error ? falha(new Error(m.error.message)) : ok(m.result); return; }
  const p = m.params || {};
  if (m.method === 'Runtime.exceptionThrown') erros.push(`ERRO ${p.exceptionDetails.exception?.description || p.exceptionDetails.text}`);
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(p.type)) erros.push(`${p.type === 'error' ? 'ERRO' : 'aviso'} ${p.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300)}`);
  if (m.method === 'Network.loadingFailed' && !p.canceled) erros.push(`REDE falhou: ${p.errorText}`);
  if (m.method === 'Network.responseReceived' && p.response.status >= 400) erros.push(`REDE ${p.response.status} ${p.response.url.split('?')[0]}`);
  if (m.method === 'Network.requestWillBeSent') {
    try { const u = new URL(p.request.url); if (/^(https?|wss?):$/.test(u.protocol) && !LOCAIS.has(u.hostname) && !LOCAIS.has(`[${u.hostname}]`)) fora.set(u.host, (fora.get(u.host) || 0) + 1); } catch { /* data:, blob: */ }
  }
  if (m.method === 'Network.webSocketCreated') { try { const u = new URL(p.url); if (!LOCAIS.has(u.hostname) && !LOCAIS.has(`[${u.hostname}]`)) fora.set(u.host, (fora.get(u.host) || 0) + 1); } catch { /* sem endereço */ } }
  // O tempo real do escritório (/ws): cada evento da estação que chega ao navegador (só o tipo e os números).
  if (m.method === 'Network.webSocketFrameReceived' && aoVivo) {
    let d = null; try { d = JSON.parse(p.response.payloadData); } catch { /* não é JSON */ }
    if (d && d.type === 'estacao') { aoVivo.lista.push({ em: Date.now(), id: d.id, ev: d.ev || null, ligada: !!d.estacao?.on, rotulo: d.estacao?.label || null }); if (d.ev?.tipo === 'commit') { aoVivo.commitEm = Date.now(); aoVivo.commit(); } }
  }
});
const cdp = (method, params = {}, sessionId) => new Promise((ok, falha) => { const id = ++seq; espera.set(id, { ok, falha }); ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); });
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));

const { targetId } = await cdp('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await cdp('Target.attachToTarget', { targetId, flatten: true });
const s = (method, params) => cdp(method, params, sessionId);
await s('Page.enable'); await s('Runtime.enable'); await s('Network.enable');
// O Chrome sem tela manda "Accept-Language: en-US" mesmo com --lang: o Keycloak escolheria o inglês. Pede o português,
// como o navegador do dono.
{ const { userAgent } = await cdp('Browser.getVersion'); await s('Network.setUserAgentOverride', { userAgent, acceptLanguage: 'pt-BR,pt;q=0.9' }); }
await s('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 700 });

// ---------- ajudantes da página ----------
/** Avalia na página; durante uma navegação o contexto some: devolve undefined em vez de falhar. */
async function avaliar(expr) {
  try {
    const r = await s('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  } catch (e) { if (/context|navigat|Inspected target/i.test(e.message)) return undefined; throw e; }
}
async function esperarAte(expr, ms = 30_000, rotulo = expr) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (await avaliar(`(() => { try { return !!(${expr}); } catch { return false; } })()`)) return;
    await dormir(250);
  }
  throw new Error(`esperei ${ms / 1000} s e não aconteceu: ${rotulo}`);
}
const ir = async (url) => { await s('Page.navigate', { url: url.startsWith('http') ? url : `${BASE}${url}` }); await dormir(300); await esperarAte("document.readyState === 'complete'", 30_000, 'página carregada'); };
const js = (v) => JSON.stringify(v);
/** Preenche um campo como uma pessoa: valor e os eventos de digitação. */
const preencher = (sel, valor) => avaliar(`(() => { const e = document.querySelector(${js(sel)}); if (!e) throw new Error('campo não encontrado: ' + ${js(sel)});
  const proto = e instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(e, ${js(valor)}); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
const clicar = (sel) => avaliar(`(() => { const e = document.querySelector(${js(sel)}); if (!e) throw new Error('não achei para clicar: ' + ${js(sel)}); e.scrollIntoView({ block: 'center' }); e.click(); return true; })()`);

// Nenhum token de estação entra em foto: nem o inteiro (o campo "copie agora") nem o começo que a lista de
// tokens mostra para identificar cada um. Troca na tela, logo antes de cada foto.
const MASCARA = `(() => { if (!document.body) return 0; const um = /iaorg_[A-Za-z0-9_-]{4,}/, todos = /iaorg_[A-Za-z0-9_-]{4,}/g, troca = 'iaorg_••••••••••••';
  let n, k = 0; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while ((n = w.nextNode())) if (um.test(n.nodeValue)) { n.nodeValue = n.nodeValue.replace(todos, troca); k++; }
  for (const i of document.querySelectorAll('input, textarea')) if (um.test(i.value)) { i.value = i.value.replace(todos, troca); k++; }
  return k; })()`;

async function foto(saida, inteira = !!op.inteira) {
  await avaliar(MASCARA);
  let params = { format: 'png' };
  if (inteira) {
    const m = await s('Page.getLayoutMetrics');
    const alto = Math.min(Math.ceil(m.cssContentSize?.height || H), 6000);
    params = { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: W, height: Math.max(alto, H), scale: 1 } };
  }
  const { data } = await s('Page.captureScreenshot', params);
  fs.mkdirSync(path.dirname(saida), { recursive: true });
  fs.writeFileSync(saida, Buffer.from(data, 'base64'));
}

async function entrar() {
  const { email, senha } = credencial();
  const destino = op.pagina || '/';
  await ir(`/auth/login?next=${encodeURIComponent(destino)}`);
  await esperarAte("document.querySelector('input[name=username]')", 30_000, 'tela de login do Keycloak');
  passo('tela de login');
  return { email, senha, destino };
}
const enviarForm = (campo) => avaliar(`(() => { const f = document.querySelector(${js(campo)}).form; const b = f.querySelector('[type=submit], #kc-login'); b ? b.click() : f.submit(); return true; })()`);
async function enviarLogin({ email, senha }) {
  await preencher('input[name=username]', email);
  // Depois que a primeira empresa existe, o realm tem organizações (o app cria uma por empresa) e o Keycloak passa a
  // pedir o e-mail numa tela e a senha na seguinte. Antes disso, os dois campos vêm na mesma tela.
  if (!(await avaliar("!!document.querySelector('input[name=password]')"))) {
    await enviarForm('input[name=username]');
    await esperarAte("document.querySelector('input[name=password]')", 30_000, 'segunda tela do login (a senha)');
    passo('tela da senha');
  }
  await preencher('input[name=password]', senha);
  await enviarForm('input[name=password]');
  await esperarAte(`location.origin === ${js(new URL(BASE).origin)} && document.readyState === 'complete'`, 40_000, 'volta do login para o aplicativo');
  passo('logado');
}
// O simulador da estação (scripts/simular-estacao.mjs e o hook, os da cópia limpa: o mesmo commit que está no ar)
// contra a instância, com o token de leitura do usuário de teste. O token vai pelo ambiente do processo filho, como o
// plugin faz, e nunca pela linha de comando (que qualquer um vê com ps).
function simular() {
  const arq = path.join(INSTANCIA, '.env.estacao-teste');
  const tok = fs.existsSync(arq) ? fs.readFileSync(arq, 'utf8').match(/^IAORG_TOKEN=(\S+)$/m)?.[1] : null;
  if (!tok) return Promise.reject(new Error(`sem o token da estação de teste em ${arq}: rode antes o roteiro "cadastro"`));
  const script = path.join(INSTANCIA, 'scripts/simular-estacao.mjs');
  if (!fs.existsSync(script)) return Promise.reject(new Error(`simulador não encontrado: ${script}`));
  const codigo = "process.argv.push('--url=' + process.env.IAORG_SIM_URL, '--token=' + process.env.IAORG_SIM_TOKEN); delete process.env.IAORG_SIM_TOKEN; await import(process.env.IAORG_SIM_SCRIPT);";
  return new Promise((ok, falha) => {
    const filho = spawn(process.execPath, ['--input-type=module', '-e', codigo], {
      env: { ...process.env, IAORG_SIM_URL: BASE, IAORG_SIM_TOKEN: tok, IAORG_SIM_SCRIPT: pathToFileURL(script).href }, stdio: ['ignore', 'pipe', 'pipe'] });
    let saida = '';
    filho.stdout.on('data', (d) => { saida += d; });
    filho.stderr.on('data', (d) => { saida += d; });
    filho.on('error', falha);
    filho.on('exit', (c, sinal) => ok({ codigo: c ?? sinal, saida }));
  });
}
/** Troca o mundo do escritório em Ajustes, como uma pessoa administradora faz, e volta para a Obra. Devolve o de antes. */
async function trocarMundo(id) {
  await clicar('.rail .tab[data-tab=settings]');
  const botao = `.mu-pick[data-mundo=${js(id)}]`;
  await esperarAte(`document.querySelector(${js(botao)})`, 20_000, 'a escolha de mundo em Ajustes');
  const antes = await avaliar("document.querySelector('.mu-pick[aria-pressed=true]')?.dataset.mundo || 'escritorio'");
  if (antes !== id) {
    await clicar(botao);
    await esperarAte(`document.querySelector(${js(botao)})?.getAttribute('aria-pressed') === 'true'`, 20_000, `o mundo ${id} escolhido`);
  }
  await clicar('.rail .tab[data-tab=office]');
  if (id !== 'escritorio') await esperarAte(`performance.getEntriesByType('resource').some((e) => e.name.includes(${js(`/worlds/${id}.js`)}))`, 30_000, `o mundo ${id} carregado`);
  return antes;
}
const ateHora = (t) => dormir(Math.max(0, t - Date.now()));
const sair = (codigo) => {
  clearTimeout(limite);
  const lista = [...fora].map(([h, n]) => `${h} (${n})`);
  console.log(lista.length ? `chamadas para fora da máquina: ${lista.join(', ')}` : 'chamadas para fora da máquina: nenhuma');
  fim(codigo);
};
const relatar = (rotulo) => {
  const unicos = [...new Set(erros)];
  erros = [];
  console.log(`  console: ${unicos.length ? `${unicos.length}\n    ${unicos.slice(0, 12).join('\n    ')}` : 'sem erros nem avisos'}`);
  return unicos.some((e) => e.startsWith('ERRO'));
};

// ---------- roteiros ----------
// "cadastro": o caminho de quem chega pela primeira vez, do login à empresa de teste pronta e ao token da estação.
const EMPRESA = { name: 'Empresa de Teste da Interna', segment: 'teste de ponta a ponta', website: 'https://teste.invalid', description: 'Empresa fictícia, só para o ensaio da versão interna nesta máquina.', mission: 'Conferir o caminho do login até a Arena.', context: 'Nada aqui é real. Os dados existem só para conferir o fluxo.' };
const titulo = (t) => `document.querySelector('#step h1')?.textContent.trim() === ${js(t)}`;
const ROTEIROS = {
  cadastro: [
    { nome: 'login', foto: '01-login-keycloak.png', fazer: async (c) => { await c.tela(); } },
    { nome: 'entrou', foto: '02-primeira-tela.png', fazer: async (c) => { await enviarLogin(c.cred); await esperarAte("location.pathname === '/onboarding.html' && document.querySelector('#step h1')", 30_000, 'cadastro aberto'); await dormir(600); } },
    { nome: 'cadastro 1/6: empresa', foto: '03-cadastro-1-empresa.png', inteira: true, fazer: async () => {
      await esperarAte(titulo('Sobre a empresa'), 20_000, 'passo Empresa');
      for (const [k, v] of Object.entries(EMPRESA)) await preencher(`#step [name=${k}]`, v);
    }, depois: async () => { await clicar('#step form button[type=submit]'); await esperarAte(titulo('Seu personagem'), 20_000, 'passo Você'); } },
    { nome: 'cadastro 2/6: você', foto: '04-cadastro-2-voce.png', inteira: true, fazer: async () => {
      await preencher('#step [name=role]', 'Fundador(a)');
      await preencher('#step [name=title]', 'Pessoa de teste');
    }, depois: async () => { await clicar('#step form button[type=submit]'); await esperarAte(titulo('Conectar o Claude'), 20_000, 'passo Claude'); } },
    { nome: 'cadastro 3/6: Claude (sem chave: modo simulado)', foto: '05-cadastro-3-claude.png', inteira: true, fazer: async () => {},
      depois: async () => { await clicar('#step [data-skip]'); await esperarAte(titulo('Monte a equipe'), 20_000, 'passo Equipe'); } },
    { nome: 'cadastro 4/6: equipe (dois agentes)', foto: '06-cadastro-4-equipe.png', inteira: true, fazer: async () => {
      // Dois agentes bastam para o escritório ter gente; os outros ficam de fora (menos trabalho simulado na máquina).
      await avaliar("(() => { [...document.querySelectorAll('#step .hire input[data-k=hire]')].slice(2).forEach((c) => { if (c.checked) c.click(); }); return true; })()");
    }, depois: async () => { await clicar('#step form button[type=submit]'); await esperarAte(titulo('Integrações'), 30_000, 'passo Integrações'); } },
    { nome: 'cadastro 5/6: integrações (pulado)', foto: '07-cadastro-5-integracoes.png', inteira: true, fazer: async () => { await dormir(800); },
      depois: async () => { await clicar('#step [data-skip]'); await esperarAte(titulo('Tudo pronto para abrir a obra?'), 20_000, 'passo Revisão'); } },
    { nome: 'cadastro 6/6: revisão', foto: '08-cadastro-6-revisao.png', inteira: true, fazer: async () => {},
      depois: async () => { await clicar('#step form button[type=submit]'); await esperarAte("location.pathname === '/' && document.querySelector('.rail') && document.querySelector('#scene canvas')", 40_000, 'escritório'); } },
    { nome: 'chegada ao escritório', foto: '09-escritorio.png', fazer: async () => { await dormir(+op.espera || 6000); } },
    { nome: 'Ajustes: token da estação', foto: '10-ajustes-token.png', fazer: async () => {
      await clicar('.rail .tab[data-tab=settings]');
      await esperarAte("document.querySelector('#mcpForm')", 20_000, 'Ajustes com o formulário de token');
      await preencher('#mcpForm [name=name]', 'Estação de teste da interna');
      await avaliar("(() => { const s = document.querySelector('#mcpForm [name=level]'); s.value = 'read'; s.dispatchEvent(new Event('change', { bubbles: true })); return s.value; })()");
      await clicar('#mcpForm button');
      await esperarAte("document.querySelector('#mcpTok')?.value?.includes('iaorg_')", 20_000, 'token criado');
      const valor = await avaliar("document.querySelector('#mcpTok').value.replace(/^Bearer\\s+/, '')");
      const arq = path.join(INSTANCIA, '.env.estacao-teste');
      fs.writeFileSync(arq, `# Token da estação do usuário de teste (fora do git). Criado em Ajustes por scripts/foto-interna.mjs em ${new Date().toISOString()}.\nIAORG_TOKEN=${valor}\n`, { mode: 0o600 });
      fs.chmodSync(arq, 0o600);
      console.log(`  token da estação gravado em ${arq} (permissão 600); na foto ele aparece apagado`);
      // O token não fica na foto: os três campos que o mostram viram traços.
      await avaliar("(() => { for (const i of document.querySelectorAll('.mcp-fresh input')) i.value = i.value.replace(/iaorg_[A-Za-z0-9_-]+/g, 'iaorg_••••••••••••'); document.querySelector('#mcpRoot').scrollIntoView({ block: 'start' }); return true; })()");
      await dormir(500);
    } },
  ],
  // "estacao": o simulador da estação contra a interna (com o token acima) enquanto o escritório está aberto: cada
  // evento chega ao navegador pelo tempo real do escritório (/ws) e a foto sai quando chega o commit. Depois, a minha
  // mesa, o diário e a Arena, logados. Os eventos que chegaram vão para eventos-ao-vivo.json, na pasta das fotos.
  estacao: [
    { nome: 'login (com empresa no realm: o e-mail numa tela, a senha na seguinte)', foto: '11-login-de-novo.png', fazer: async (c) => { await c.tela(); } },
    { nome: 'escritório, antes do simulador', foto: '12-escritorio-antes.png', fazer: async (c) => {
      await enviarLogin(c.cred);
      await esperarAte("document.querySelector('#scene canvas')", 30_000, 'escritório');
      if (op.mundo) { c.mundoAntes = await trocarMundo(op.mundo); console.log(`   mundo do escritório: ${op.mundo} (antes: ${c.mundoAntes})`); }
      await dormir(+op.espera || 6000);
    } },
    { nome: 'o simulador da estação ao vivo: o escritório quando chega o commit', foto: '13-escritorio-commit.png', fazer: async (c) => {
      let sinal = () => {};
      const commit = new Promise((ok) => { sinal = ok; });
      aoVivo = { lista: [], commit: () => sinal() };
      c.simulacao = simular();
      // o aviso do tempo real pode chegar ao navegador logo depois de o simulador terminar: espera mais 5 s
      const r = await Promise.race([commit.then(() => 'commit'), c.simulacao.then(() => dormir(5000)).then(() => 'o simulador terminou e o aviso não veio em 5 s'), dormir(90_000).then(() => 'tempo esgotado')]);
      if (r !== 'commit') console.log(`   o commit não chegou ao navegador antes da foto (${r})`);
      c.commitEm = aoVivo.commitEm || Date.now();
      if (op.mundo) await ateHora(c.commitEm + 300); // o esquadrão começa a se formar na estação
    }, depois: async (c) => {
      // Com --mundo, o commit virando onda: o esquadrão marcha pela rota do tipo do commit (de 1,6 s a ~2,8 s depois de
      // ele chegar) e o mapa responde na chegada (a coluna de luz dura 1,2 s). Duas fotos, nas horas certas.
      if (op.mundo) {
        for (const [ms, nome] of [[1900, '13a-onda-na-rota.png'], [3100, '13b-onda-chegou.png']]) {
          await ateHora(c.commitEm + ms);
          const t = Date.now();
          await foto(path.join(c.pasta, nome));
          console.log(`   ${nome}: pedida a ${((t - c.commitEm) / 1000).toFixed(1)} s da chegada do commit ao navegador (a foto levou ${((Date.now() - t) / 1000).toFixed(1)} s)`);
        }
      }
      const { codigo, saida } = await c.simulacao;
      await ateHora(c.commitEm + 1500); // os últimos avisos do tempo real (chegam junto com o commit)
      const lista = aoVivo.lista;
      aoVivo = null;
      console.log(saida.trimEnd().replace(/^/gm, '   | '));
      const nome = (e) => (e.ev ? `${e.ev.tipo}${e.ev.tipo === 'teste' ? (e.ev.ok ? ' ok' : ' falhando') : ''}${e.ev.commit ? ` ${e.ev.commit.tipo}/${e.ev.commit.tamanho}` : ''}` : `estado (${e.ligada ? 'ligada' : 'desligada'})`);
      console.log(`   no navegador, pelo tempo real do escritório: ${lista.filter((e) => e.ev).length} evento(s) da estação (${lista.map(nome).join(', ')})`);
      const arq = path.join(c.pasta, 'eventos-ao-vivo.json');
      fs.writeFileSync(arq, `${JSON.stringify({ base: BASE, capturado: new Date().toISOString(), codigoDoSimulador: codigo, eventos: lista }, null, 1)}\n`);
      console.log(`   eventos guardados em ${arq}`);
      if (codigo !== 0) throw new Error(`o simulador terminou com código ${codigo}`);
    } },
    { nome: 'minha mesa: a estação e a classe', foto: '14-minha-mesa-estacao.png', inteira: true, fazer: async () => {
      await clicar('.rail .tab[data-tab=desk]');
      await esperarAte("document.querySelector('#estRoot') && !/Carregando/.test(document.querySelector('#estRoot').textContent)", 20_000, 'estação carregada');
      await avaliar("document.querySelector('#estRoot').scrollIntoView({ block: 'start' }), true");
      await dormir(600);
    } },
    { nome: 'atividade da pessoa de teste (e o diário de obra ao lado)', foto: '15-diario.png', fazer: async () => {
      await clicar('.rail .tab[data-tab=activity]');
      // a pessoa logada na lista "Escolha quem" (o id do membro vem de /api/me)
      const id = await avaliar("fetch('/api/me').then((r) => r.json()).then((d) => d.member?.id || '')");
      await esperarAte(`document.querySelector('.lg-agent[data-agent=${js(id)}]')`, 20_000, 'a pessoa de teste na lista da atividade');
      await clicar(`.lg-agent[data-agent=${js(id)}]`);
      await dormir(1500);
    } },
    { nome: 'Arena, com a sessão aberta', foto: '16-arena-logada.png', fazer: async () => {
      await ir('/arena.html');
      await esperarAte('window.__arena?.pronto || window.__arena?.erro', 110_000, 'Arena pronta');
      await dormir(+op.espera || 4000);
    }, depois: async () => {
      // De onde a Arena tirou a partida, e se a pessoa de teste aparece no texto da página.
      console.log(`   Arena: ${await avaliar("JSON.stringify({ fonte: window.__arena?.fonte ?? null, erro: window.__arena?.erro || null, pessoaDeTesteNaPagina: document.body.innerText.includes('Teste Interna') })")}`);
    } },
    { so: () => !!op.mundo, nome: 'o mundo do escritório de volta ao de antes', foto: '17-mundo-de-volta.png', fazer: async (c) => {
      await ir('/');
      await esperarAte("document.querySelector('.rail') && document.querySelector('#scene canvas')", 30_000, 'escritório');
      await trocarMundo(c.mundoAntes || 'escritorio');
      console.log(`   mundo do escritório: ${c.mundoAntes || 'escritorio'}, como estava antes do roteiro`);
      c.mundoAntes = null;
      await dormir(+op.espera || 6000);
    } },
  ],
  // "arena": a entrada da Arena no aplicativo logado (AR-INTE-014 e 016), como o dono de teste faz: o botão no palco do
  // escritório leva à Arena da empresa; os Ajustes mostram a seção da Arena; escolher a Arena como tela do time faz a
  // entrada (a raiz) levar à Arena; a volta ao escritório pela faixa da moldura; e a escolha desfeita. A tela do time
  // volta ao que era no fim, também se o roteiro falhar no meio. Pede a portaria e a entrada da Arena no aplicativo.
  arena: [
    { nome: 'escritório com o botão da Arena no palco', foto: '21-escritorio-com-o-botao.png', fazer: async (c) => {
      await c.tela();
      await enviarLogin(c.cred);
      c.telaAntes = await avaliar("fetch('/interna/arena', { cache: 'no-store' }).then((r) => r.json()).then((d) => d.tela)");
      if (!c.telaAntes) throw new Error('a portaria não respondeu em /interna/arena');
      await ir('/?escritorio=1');
      await esperarAte("document.querySelector('#scene canvas') && document.querySelector('#arenaBtn')?.getAttribute('href') === '/arena'", 30_000, 'o botão da Arena levando à moldura');
      console.log(`   botão: ${await avaliar("JSON.stringify({ href: document.querySelector('#arenaBtn').getAttribute('href'), title: document.querySelector('#arenaBtn').title })")} · tela do time antes do roteiro: ${c.telaAntes}`);
      await dormir(+op.espera || 4000);
    } },
    { nome: 'o botão leva à Arena da empresa', foto: '22-o-botao-leva-a-arena.png', fazer: async () => {
      await clicar('#arenaBtn');
      await esperarAte("location.pathname === '/arena' && document.readyState === 'complete'", 30_000, 'a moldura /arena');
      await esperarAte("document.getElementById('arena')?.contentWindow?.__arena?.pronto || document.getElementById('arena')?.contentWindow?.__arena?.erro", 110_000, 'Arena pronta');
      await dormir(+op.espera || 6000);
      console.log(`   Arena: ${await avaliar("JSON.stringify({ quadro: document.getElementById('arena').contentWindow.location.search, fonte: document.getElementById('arena').contentWindow.__arena.fonte, campanha: !!document.getElementById('arena').contentWindow.__arena.nossa })")}`);
    } },
    { nome: 'Ajustes, pela faixa da moldura: a seção da Arena', foto: '23-ajustes-secao-da-arena.png', fazer: async () => {
      await clicar('nav a[href*="tab=settings"]');
      await esperarAte("document.querySelector('#muArenaT') && document.querySelector('input[name=muTela]')", 30_000, 'a seção da Arena em Ajustes');
      await avaliar("document.querySelector('#muArenaT').scrollIntoView({ block: 'start' }), true");
      await dormir(800);
    } },
    { nome: 'a Arena escolhida como tela do time', foto: '24-arena-escolhida.png', fazer: async () => {
      await clicar('input[name=muTela][value=arena]');
      await esperarAte("document.querySelector('input[name=muTela][value=arena]')?.checked && [...document.querySelectorAll('.toast, [role=status]')].some((t) => /tela do time/.test(t.textContent))", 20_000, 'a escolha gravada (o aviso na tela)');
      console.log(`   gravado: ${await avaliar("fetch('/interna/arena', { cache: 'no-store' }).then((r) => r.json()).then((d) => JSON.stringify({ tela: d.tela, verCampanha: d.verCampanha }))")}`);
      await avaliar("document.querySelector('#muArenaT').scrollIntoView({ block: 'start' }), true");
      await dormir(600);
    } },
    { nome: 'a entrada (a raiz) leva à Arena', foto: '25-a-entrada-leva-a-arena.png', fazer: async () => {
      await ir('/');
      await esperarAte("location.pathname === '/arena'", 20_000, 'a raiz levando à moldura /arena');
      await esperarAte("document.getElementById('arena')?.contentWindow?.__arena?.pronto || document.getElementById('arena')?.contentWindow?.__arena?.erro", 110_000, 'Arena pronta');
      await dormir(+op.espera || 6000);
    } },
    { nome: 'a volta ao escritório pela faixa da moldura', foto: '26-volta-ao-escritorio.png', fazer: async () => {
      await clicar('nav a[href="/?escritorio=1"]');
      await esperarAte("location.pathname === '/' && document.querySelector('#scene canvas')", 30_000, 'o escritório');
      await dormir(+op.espera || 4000);
    } },
    { nome: 'desfeito: o escritório de volta como tela do time', foto: '27-escolha-desfeita.png', fazer: async (c) => {
      await ir('/?escritorio=1&tab=settings');
      await esperarAte("document.querySelector('input[name=muTela][value=escritorio]')", 30_000, 'a seção da Arena em Ajustes');
      await clicar('input[name=muTela][value=escritorio]');
      await esperarAte("document.querySelector('input[name=muTela][value=escritorio]')?.checked", 20_000, 'o escritório escolhido');
      await esperarAte("fetch('/interna/arena', { cache: 'no-store' }).then((r) => r.json()).then((d) => d.tela === 'escritorio')", 20_000, 'a escolha desfeita gravada');
      await ir('/');
      await esperarAte("location.pathname === '/' && document.querySelector('#scene canvas')", 30_000, 'a raiz abrindo o escritório de novo');
      console.log(`   a raiz, desfeita a escolha: ${await avaliar('location.pathname')}`);
      if (c.telaAntes === 'arena') {
        const r = await avaliar("fetch('/interna/arena', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tela: 'arena' }) }).then((r) => r.status)");
        console.log(`   tela do time devolvida ao que era (arena): ${r}`);
      }
      c.telaAntes = null;
      await dormir(+op.espera || 4000);
    } },
  ],
};

let ctx = null; // o contexto do roteiro em curso (para devolver o mundo do escritório se falhar no meio)
try {
  if (op.roteiro) {
    const roteiro = ROTEIROS[op.roteiro];
    if (!roteiro) { console.error(`Roteiro desconhecido: ${op.roteiro} (há: ${Object.keys(ROTEIROS).join(', ')})`); sair(2); }
    const pasta = PASTA_FOTOS;
    let cred = null;
    const c = { pasta, get cred() { return cred; }, tela: async () => { cred = await entrar(); } };
    ctx = c;
    let ruim = false;
    console.log(`Roteiro "${op.roteiro}" em ${BASE}, fotos em ${pasta}${op.mundo ? `, mundo ${op.mundo}` : ''}`);
    for (const [i, p] of roteiro.filter((x) => !x.so || x.so()).entries()) {
      const t0 = Date.now();
      await p.fazer(c);
      const saida = path.join(pasta, p.foto);
      await foto(saida, p.inteira);
      console.log(`${i + 1}. ${p.nome}: ${saida} (${((Date.now() - t0) / 1000).toFixed(1)} s, ${await avaliar('location.pathname')})`);
      if (p.depois) await p.depois(c);
      ruim = relatar(p.nome) || ruim;
    }
    sair(ruim ? 1 : 0);
  }

  // Uma página: entra (ou não) e fotografa.
  const pagina = op.pagina || '/';
  if (op['sem-login']) await ir(pagina);
  else { const cred = await entrar(); await enviarLogin(cred); if (new URL(await avaliar('location.href')).pathname !== new URL(pagina, BASE).pathname) await ir(pagina); }
  if (op.antes) console.log(`--antes: ${String(await avaliar(op.antes)).slice(0, 2000)}`);
  // A Arena: a página dela (/arena.html) ou a moldura /arena, que a põe num quadro da mesma casa (também quando a raiz
  // leva à moldura, com a Arena como tela do time). Espera a Arena pronta onde ela estiver.
  if (/^\/arena(\.html)?$/.test(await avaliar('location.pathname'))) {
    await esperarAte("(window.__arena || document.getElementById('arena')?.contentWindow?.__arena)?.pronto || (window.__arena || document.getElementById('arena')?.contentWindow?.__arena)?.erro", 110_000, 'Arena pronta');
  }
  await dormir(+op.espera || 3000);
  if (op.js) console.log(`--js: ${String(await avaliar(op.js)).slice(0, 2000)}`);
  const saida = SAIDA_FOTO;
  await foto(saida);
  console.log(`foto: ${saida} · ${await avaliar('location.href')} · ${W}x${H}${op['sem-login'] ? ' · sem sessão' : ''}`);
  sair(relatar('página') ? 1 : 0);
} catch (e) {
  console.error(`Falhou: ${e.message}`);
  const falha = path.join(PASTA_FOTOS, 'falha-foto-interna.png');
  try { await foto(falha); console.error(`foto do momento da falha: ${falha}`); } catch { /* sem página */ }
  if (ctx?.mundoAntes && ctx.mundoAntes !== op.mundo) {
    const r = await avaliar(`fetch('/api/mundo', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mundo: ${js(ctx.mundoAntes)} }) }).then((r) => r.status)`).catch((err) => err.message);
    console.error(`mundo do escritório devolvido para ${ctx.mundoAntes} (PUT /api/mundo: ${r})`);
  }
  if (ctx?.telaAntes === 'arena' || ctx?.telaAntes === 'escritorio') {
    const r = await avaliar(`fetch('/interna/arena', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tela: ${js(ctx.telaAntes)} }) }).then((r) => r.status)`).catch((err) => err.message);
    console.error(`tela do time devolvida para ${ctx.telaAntes} (PUT /interna/arena: ${r})`);
  }
  relatar('falha');
  sair(1);
}
