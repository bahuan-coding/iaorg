// Repasse: o dublê de PROGRAMA DE E-MAIL (anexo A5). É a mão do dono nos testes: monta a mensagem que um
// programa de verdade montaria e a escreve na pasta `saida` de uma caixa DE MENTIRA, em arquivo. Não fala com
// rede nenhuma. "Responder" usa o endereço de resposta que o remetente escolheu; "responder a todos" soma os
// outros destinatários e as cópias; "nova" usa só o que recebe. Também reflui linhas, troca aspas, manda HTML,
// cita a carta e põe assinatura, como os programas fazem.
import fs from 'node:fs';
import path from 'node:path';

let n = 0;
const idNovo = () => `<saida-${Date.now().toString(36)}-${++n}@programa.example>`;
const reflui = (t) => t.replace(/([^\n])\n(?!\n)/g, '$1 ').replace(/ {2,}/g, ' ');
const tipografico = (t) => t.replace(/"([^"]*)"/g, '“$1”').replace(/ - /g, ' — ');
const emHtml = (t) => `<html><body>${t.split('\n\n').map((p) => `<p>${p.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>')}</p>`).join('')}</body></html>`;

function corpo(texto, { html = false, refluir = false, aspas = false, assinatura = '', citacao = '' } = {}) {
  let t = String(texto);
  if (refluir) t = reflui(t);
  if (aspas) t = tipografico(t);
  if (assinatura) t += `\n\n-- \n${assinatura}`;
  if (citacao) t += `\n\nEm data anterior, alguém escreveu:\n${citacao.split('\n').map((l) => `> ${l}`).join('\n')}`;
  return [{ tipo: html ? 'text/html' : 'text/plain', texto: html ? emHtml(t) : t }];
}

/** "Responder" (ou "responder a todos") a uma mensagem recebida, como um programa de verdade. */
export function responder(original, { caixa, texto, aTodos = false, ...jeito }) {
  const para = [original.responder_a || original.de.endereco];
  const copia = aTodos ? [...(original.para || []), ...(original.copia || [])].filter((e) => e.toLowerCase() !== caixa.toLowerCase() && !para.includes(e)) : [];
  return { id: idNovo(), de: { nome: '', endereco: caixa }, para, copia, assunto: /^re:/i.test(original.assunto || '') ? original.assunto : `Re: ${original.assunto || ''}`, data: new Date().toISOString(), em_resposta_a: original.id, referencias: [...(original.referencias || []), original.id], partes: corpo(texto, { citacao: (original.partes || [])[0]?.texto || '', ...jeito }) };
}

/** Mensagem nova, em branco: só o que o dono colou, campo a campo. Sem fio. */
export function nova({ caixa, para, assunto, texto, ...jeito }) {
  return { id: idNovo(), de: { nome: '', endereco: caixa }, para: [].concat(para), copia: [], assunto, data: new Date().toISOString(), em_resposta_a: null, referencias: [], partes: corpo(texto, jeito) };
}

/** Escreve a mensagem na pasta `saida` da caixa de mentira (um arquivo por mensagem). */
export function gravarNaSaida(raizDasCaixas, caixa, mensagem) {
  const dir = path.join(raizDasCaixas, caixa, 'saida');
  fs.mkdirSync(dir, { recursive: true });
  const arquivo = path.join(dir, `${String(fs.readdirSync(dir).length + 1).padStart(3, '0')}-saida.json`);
  fs.writeFileSync(arquivo, JSON.stringify(mensagem, null, 1));
  return arquivo;
}
