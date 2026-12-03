#!/usr/bin/env node
// Repasse: a linha de comando (seção 10 de docs/arena/REPASSE.md; o desenho a chama de `scripts/repasse.mjs`, que
// é só um apontador para este arquivo, pedido à direção). Sempre com `--pasta` (o registro) e `--entidade`.
// NENHUM COMANDO ENVIA, e nenhum aprova: o OK só nasce no ato do dono, no painel.
//
//   criar     --exemplo <ent-a|loja-ex>     cria a entidade de MENTIRA no registro (catálogo de server/repasse/exemplo/);
//             [--empresa <id>]              a empresa do aplicativo base cujo papel dono vale para esta entidade
//   ler       --caixas <pasta de mentira>   uma janela de leitura numa pasta de cartas de mentira
//   ler       --caixa-real                  falha: caixa real só dentro do contêiner da interna, e o leitor dela não existe nesta versão
//   ativar                                  só MOSTRA o alcance da credencial e o inventário (incluir caixa é ato de catálogo)
//   estado                                  contagens por estado (sem texto)
//   tocar                                   registro de mentira → envelopes desta entidade, na saída padrão; de verdade, só confere e conta
//   guarda                                  um tique do relógio: validade, prazo, falha da mesa, guarda e lembrete
//   apagar    --contraparte <código>        tira tudo da contraparte do registro e diz o que não alcança
//   inventario                              ferramentas oferecidas ao modelo e onde o texto vive
//   copia     --para <pasta>                cópia de segurança desta entidade: só assinatura/
//
// `--pasta` dentro de árvore de git ou de pasta servida é recusada antes de criar qualquer arquivo.
import fs from 'node:fs';
import path from 'node:path';
import { Recusa, eCodigo } from './nucleo.js';
import { conferirRaiz, criarEntidade, abrirRegistro, entidadesDe, inventario } from './registro.js';
import { criarMotor } from './motor.js';
import { criarLeitor } from './leitor.js';
import { tocar } from './envelopes.js';
import { copiaDeSeguranca } from './copia.js';

const COMANDOS = ['criar', 'ler', 'ativar', 'estado', 'tocar', 'guarda', 'apagar', 'inventario', 'copia'];

export function lerArgumentos(argv) {
  const [comando, ...resto] = argv;
  const o = { comando };
  for (let i = 0; i < resto.length; i++) {
    const a = resto[i];
    if (!a.startsWith('--')) throw new Recusa('campo', 'argumento');
    const [k, v] = a.includes('=') ? [a.slice(2, a.indexOf('=')), a.slice(a.indexOf('=') + 1)] : [a.slice(2), resto[i + 1] && !resto[i + 1].startsWith('--') ? resto[++i] : true];
    o[k.replace(/-/g, '_')] = v;
  }
  return o;
}

const noConteiner = () => fs.existsSync('/.dockerenv') || process.env.REPASSE_CONTEINER === '1';

/** Roda um comando. Devolve o objeto que vai à saída padrão (só códigos, números e opções de lista). */
export async function rodar(argv, { relogio = Date.now } = {}) {
  const a = lerArgumentos(argv);
  if (!COMANDOS.includes(a.comando)) throw new Recusa('campo', 'comando');
  if (typeof a.pasta !== 'string') throw new Recusa('campo', 'pasta');
  if (typeof a.entidade !== 'string' || !eCodigo(a.entidade)) throw new Recusa('campo', 'entidade'); // `tocar` sem `--entidade` falha
  const raiz = conferirRaiz(a.pasta); // antes de criar qualquer arquivo
  if (a.comando === 'ler' && a.caixa_real) {
    if (!noConteiner()) throw new Recusa('campo', 'caixa_real_so_no_conteiner');
    throw new Recusa('estado', 'leitor_de_caixa_real_nao_construido');
  }
  if (a.comando === 'criar') {
    if (typeof a.exemplo !== 'string') throw new Recusa('campo', 'exemplo'); // esta versão só cria entidade de mentira
    if (a.empresa != null && (typeof a.empresa !== 'string' || !/^[\w-]{1,80}$/.test(a.empresa))) throw new Recusa('campo', 'empresa');
    criarEntidade(raiz, a.entidade, { exemplo: a.exemplo, relogio, empresa: a.empresa || null }); // a empresa do aplicativo base cujo dono é o dono desta entidade
    return { criada: a.entidade, de_mentira: true };
  }
  if (!entidadesDe(raiz).includes(a.entidade)) throw new Recusa('nao_achado', 'entidade');
  const reg = abrirRegistro(raiz, a.entidade, { relogio });
  const M = criarMotor(reg);
  switch (a.comando) {
    case 'ler': {
      if (typeof a.caixas !== 'string') throw new Recusa('campo', 'caixas');
      const r = await M.ler(path.resolve(a.caixas));
      return { entidade: a.entidade, ...r };
    }
    case 'ativar': return { entidade: a.entidade, ...criarLeitor(reg, M.catalogo(), '/nenhuma').ativar() };
    case 'estado': {
      const n = {};
      for (const c of reg.casos()) n[c.estado] = (n[c.estado] || 0) + 1;
      return { entidade: a.entidade, parado: reg.parado(), casos: n, ...M.contagens() };
    }
    case 'tocar': {
      const r = tocar(reg);
      if (reg.origem().de_mentira) return { entidade: a.entidade, envelopes: r.envelopes, recusados: r.recusados };
      return { entidade: a.entidade, envelopes: r.envelopes.length, recusados: r.recusados.length }; // registro de verdade: só confere e conta; os envelopes saem pela rota
    }
    case 'guarda': return { entidade: a.entidade, ...M.tique() };
    case 'apagar': {
      if (typeof a.contraparte !== 'string' || !eCodigo(a.contraparte)) throw new Recusa('campo', 'contraparte');
      return { entidade: a.entidade, ...M.apagarContraparte(a.contraparte) };
    }
    case 'inventario': return { entidade: a.entidade, ...inventario(reg) };
    case 'copia': {
      if (typeof a.para !== 'string') throw new Recusa('campo', 'para');
      return copiaDeSeguranca(raiz, a.entidade, a.para);
    }
    default: throw new Recusa('campo', 'comando');
  }
}

const principal = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (principal) {
  try {
    const r = await rodar(process.argv.slice(2));
    process.stdout.write(JSON.stringify(r, null, 1) + '\n');
  } catch (e) {
    process.stderr.write(`recusado: ${e instanceof Recusa ? `${e.erro}${e.detalhe ? ` ${e.detalhe}` : ''}` : 'erro'}\n`);
    process.exit(2);
  }
}
