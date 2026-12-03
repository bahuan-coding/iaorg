// Tira a camada pública de uma gravação interna (mundos/montagem/gravacao.mjs) e grava num arquivo FORA do
// repositório, para a prévia (`node mundos/build.mjs --previa=<pasta> --gravacao=<este arquivo>`) e para o dono ver.
// Um capítulo só entra em mundos/capitulos/ (no git, que é público) depois de o dono ver a prévia e aprovar:
// quem copia é a direção, com um commit (docs/arena/OPERACAO.md, "Publicar um capítulo").
//
//   node mundos/ferramentas/camada-publica.mjs --para=<arquivo fora do repositório> [--de=<gravação interna>]
//
// Sem --de, lê a nossa partida da pasta local (public/arena/local/nossa-partida/gravacao.json, fora do git).
import fs from 'node:fs';
import path from 'node:path';
import { camadaPublica, errosDaGravacaoPublica, dataDaGravacao } from '../montagem/gravacao.mjs';

const raiz = path.resolve(import.meta.dirname, '..', '..');
const arg = (n) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : null; };
const de = path.resolve(arg('de') || path.join(raiz, 'public/arena/local/nossa-partida/gravacao.json'));
const para = arg('para') ? path.resolve(arg('para')) : null;
if (!para) { console.error('uso: --para=<arquivo fora do repositório> [--de=<gravação interna>]'); process.exit(2); }
if (para === raiz || para.startsWith(raiz + path.sep)) {
  console.error('ERRO: a camada pública vai para fora do repositório (o repositório é público e o capítulo ainda não foi aprovado).');
  process.exit(2);
}
const interna = JSON.parse(fs.readFileSync(de, 'utf8'));
const publica = camadaPublica(interna);
const erros = errosDaGravacaoPublica(publica);
if (erros.length) { console.error(`ERRO: a camada pública não passou na regra (${erros.length}): ${erros.slice(0, 5).join('; ')}`); process.exit(1); }
fs.mkdirSync(path.dirname(para), { recursive: true });
fs.writeFileSync(para, JSON.stringify(publica) + '\n', { mode: 0o600 });
const cortados = errosDaGravacaoPublica(interna).length;
console.log(`camada pública: ${publica.envelopes.length} envelopes (de ${interna.envelopes?.length ?? 0}), ${publica.config.herois.length} heróis, de ${dataDaGravacao(publica)}`);
console.log(`a interna tinha ${cortados >= 50 ? '50 ou mais' : cortados} problemas para a pública; a camada passou sem nenhum`);
console.log(`gravada em ${para}`);
