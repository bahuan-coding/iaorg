// Repasse: o painel da fila do dono, em HTML simples e TEXTO PURO. Nada da carta vira marcação: tudo passa por
// `esc`; não há imagem remota, link da carta nem pedido para fora (a política da página proíbe). Uma entidade por
// página. O painel grava o ato; não envia: depois do OK ele mostra o pacote para o dono copiar, campo a campo.

export const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const quando = (ms) => (ms ? new Date(ms).toISOString().replace('T', ' ').slice(0, 16) + ' UTC' : '');

const ESTILO = 'body{font:15px/1.5 system-ui,sans-serif;max-width:60rem;margin:1.5rem auto;padding:0 1rem;color:#1c1c1a;background:#faf9f6}pre,textarea{font:14px/1.45 ui-monospace,monospace;white-space:pre-wrap;word-break:break-word;background:#fff;border:1px solid #d8d5cc;padding:.6rem;border-radius:4px}textarea{width:100%;min-height:9rem;box-sizing:border-box}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #e3e0d7;padding:.35rem .4rem;text-align:left;vertical-align:top}fieldset{border:1px solid #d8d5cc;margin:1rem 0;border-radius:4px}legend{font-weight:600}.rot{color:#6b675c;font-size:13px}.aviso{background:#fff3cd;border:1px solid #e0c36a;padding:.5rem .7rem;border-radius:4px;margin:.6rem 0}.grave{background:#f8d7da;border-color:#d99}.pacote{background:#eef6ee;border:2px solid #4b8a4b;padding:.8rem;border-radius:6px}button{font:inherit;padding:.3rem .7rem;margin:.2rem .2rem .2rem 0}code{background:#eee;padding:0 .2rem}';

export function pagina(titulo, corpo, nonce) {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex"><title>${esc(titulo)}</title><style nonce="${nonce}">${ESTILO}</style></head><body>${corpo}<script nonce="${nonce}">document.addEventListener('click',function(e){var b=e.target.closest('[data-copiar]');if(!b)return;var el=document.getElementById(b.getAttribute('data-copiar'));navigator.clipboard.writeText(el.value!==undefined?el.value:el.textContent).then(function(){b.textContent='copiado'});});</script></body></html>`;
}

export function paginaDeEntidades(entidades) {
  return `<h1>Repasse</h1><p class="rot">Uma entidade por vez. Trocar de entidade recarrega a página.</p>${entidades.length ? `<ul>${entidades.map((e) => `<li><a href="/repasse?entidade=${esc(e)}">fila de <code>${esc(e)}</code></a></li>`).join('')}</ul>` : '<p>Nenhuma entidade em que esta sessão seja o dono.</p>'}`;
}

export function paginaDaFila(fila) {
  const linhas = fila.casos.map((c) => `<tr><td>${esc(c.urgencia)}${c.estado === 'vencida' ? ' · vencida' : ''}${c.venceu_parado ? ' · venceu com o servidor parado' : ''}${c.segurado ? ' · segurada' : ''}</td><td>${esc(quando(c.prazo_em))}</td><td>${esc(c.nivel)}</td><td>${esc(c.remetente)}${c.abertos_do_remetente > 1 ? ` <span class="rot">(${c.abertos_do_remetente} abertos)</span>` : ''}</td><td>${esc(c.lado)} · ${esc(c.classe)}${c.equipe ? ` · ${esc(c.equipe)}` : ''}</td><td>${esc(c.marcas.join(', '))}</td><td><span class="rot">escrito pelo remetente:</span> ${esc(c.assunto)}</td><td>${esc(c.estado)}${c.motivo ? ` (${esc(c.motivo)})` : ''}${c.tem_rascunho ? ' · com rascunho' : ' · sem rascunho'}</td><td><a href="/repasse/caso?entidade=${esc(fila.entidade)}&amp;caso=${esc(c.caso)}">abrir</a></td></tr>`).join('');
  return `<h1>Fila do dono · <code>${esc(fila.entidade)}</code></h1>${fila.de_mentira ? '<p class="aviso">Registro de MENTIRA: cartas, endereços e números inventados.</p>' : ''}${fila.parado ? `<p class="aviso grave">Repasse desta entidade PARADO: ${esc(fila.parado_por)}. Nenhuma carta anda até o dono resolver.</p>` : ''}<p class="rot">Nada daqui é enviado por código. Um caso por ato; não existe "aprovar todas". <a href="/repasse/resumo-diario?entidade=${esc(fila.entidade)}">resumo diário</a> · <a href="/repasse">trocar de entidade</a></p><table><tr><th>urgência</th><th>prazo</th><th>remetente é</th><th>endereço inteiro</th><th>lado · classe · equipe</th><th>marcas</th><th>assunto</th><th>estado</th><th></th></tr>${linhas || '<tr><td colspan="9">Nenhuma carta espera.</td></tr>'}</table>`;
}

const campoCopiavel = (id, rotulo, valor, caixa, linhas = 1) => `<p><strong>${esc(rotulo)}</strong><br>${linhas > 1 ? `<textarea id="${id}" readonly rows="${linhas}">${esc(valor)}</textarea>` : `<pre id="${id}">${esc(valor)}</pre>`}<button type="button" data-copiar="${id}">copiar · para a caixa ${esc(caixa)}</button></p>`;

export function paginaDoCaso(v, { entidade, codigo, caixasDeSaida = [] }) {
  const oculto = (ato, extra = '') => `<input type="hidden" name="entidade" value="${esc(entidade)}"><input type="hidden" name="caso" value="${esc(v.caso)}"><input type="hidden" name="rodada" value="${v.rodada}"><input type="hidden" name="resumo" value="${esc(v.resumo)}"><input type="hidden" name="codigo" value="${esc(codigo)}"><input type="hidden" name="ato" value="${ato}">${extra}`;
  const form = (titulo, ato, dentro, extra = '') => `<fieldset><legend>${esc(titulo)}</legend><form method="post" action="/repasse/ato">${oculto(ato, extra)}${dentro}</form></fieldset>`;
  const p = v.pacote;
  const prev = v.pacote_previsto;
  const d = v.devolucao;
  const naMao = ['com_dono', 'vencida', 'falhou'].includes(v.estado);
  let h = `<p><a href="/repasse?entidade=${esc(entidade)}">← fila de <code>${esc(entidade)}</code></a></p><h1>Caso <code>${esc(v.caso)}</code> · ${esc(v.estado)}${v.motivo ? ` (${esc(v.motivo)})` : ''}</h1>`;
  if (p) {
    h += `<div class="pacote"><h2>Pacote para enviar COM A SUA MÃO</h2><p><strong>Caixa de saída:</strong> <code>${esc(p.caixa_saida)}</code></p><p><strong>Como:</strong> ${esc(p.como)}</p>${p.avisos.map((a) => `<p class="aviso">${esc(a)}</p>`).join('')}`;
    if (p.enviar_para) h += campoCopiavel('pac-para', 'Enviar para (um endereço)', p.enviar_para, p.caixa_saida);
    h += `<p><strong>NÃO enviar para:</strong> ${p.nao_enviar_para.length ? p.nao_enviar_para.map((e) => `<code>${esc(e)}</code>`).join(', ') : 'ninguém mais'}</p>`;
    h += campoCopiavel('pac-assunto', `Assunto (${p.assunto_rotulo || 'escrito pelo remetente'})`, p.assunto, p.caixa_saida) + campoCopiavel('pac-texto', 'Texto', p.texto, p.caixa_saida, 12);
    h += `<p class="rot">O pacote sai da tela em ${esc(quando(p.validade))}. O repasse não envia: ele só confere depois o que saiu.</p></div>`;
  }
  if (v.divergente) h += `<p class="aviso grave">DIVERGENTE (${esc(v.divergente.motivo)}): o que saiu não é o que foi aprovado. Recebeu: ${v.divergente.recebeu.length ? v.divergente.recebeu.map((e) => `<code>${esc(e)}</code>`).join(', ') : 'não informado'}.</p>`;
  if (v.estado === 'envio_incerto') h += '<p class="aviso">A validade do OK acabou sem ninguém ver sair: <strong>pode já ter saído</strong>.</p>';
  if (v.falhou) h += `<p class="aviso">A equipe não devolveu (${esc(v.falhou.por)}), às ${esc(quando(v.falhou.em))}. A carta subiu sem rascunho.</p>`;
  h += `<h2>A carta</h2><table><tr><th>caixa</th><td>${esc(v.cabecalho.caixa)}</td></tr><tr><th>canal</th><td>${esc(v.cabecalho.canal)}</td></tr><tr><th>remetente (endereço inteiro)</th><td><code>${esc(v.cabecalho.remetente)}</code> · ${esc(v.nivel)}</td></tr><tr><th>endereço de resposta pedido</th><td>${v.cabecalho.endereco_resposta ? `<code>${esc(v.cabecalho.endereco_resposta)}</code>` : 'o mesmo'}</td></tr><tr><th>cópias de fora</th><td>${v.cabecalho.copias.map((e) => `<code>${esc(e)}</code>`).join(', ') || 'nenhuma'}</td></tr><tr><th>assunto <span class="rot">(escrito pelo remetente)</span></th><td>${esc(v.cabecalho.assunto)}</td></tr><tr><th>chegou</th><td>${esc(quando(v.cabecalho.chegou_em))}</td></tr><tr><th>prazo do dono</th><td>${esc(quando(v.prazo_em))} · urgência ${esc(v.urgencia)}${v.prazo_alegado_pela_carta ? ' · há prazo <em>alegado pela carta</em> (não muda a urgência)' : ''}</td></tr><tr><th>triagem</th><td>${esc(v.lado)} · ${esc(v.classe)} · ${esc(v.equipe || 'sem equipe')} · por ${esc(v.triagem)}</td></tr><tr><th>marcas</th><td>${esc(Object.entries(v.marcas).map(([k, n]) => `${k} (${n})`).join(', ') || 'nenhuma')}</td></tr></table>`;
  if (v.marcas.instrucao) h += '<p class="aviso">Carta não dá ordem: o que vem escrito nela é só dado.</p>';
  h += v.estado === 'retida' ? '<p class="aviso">Carta RETIDA: não está claro que é desta entidade. Só o cabeçalho é mostrado.</p>' : `<pre>${esc(v.carta)}</pre>`;
  if (v.outra_parte) h += `<p class="aviso">As duas partes da carta dizem coisas diferentes. Acima, o que a carta mostra (foi à equipe). Abaixo, ${esc(v.outra_parte.rotulo)}.</p><pre>${esc(v.outra_parte.texto)}</pre>`;
  if (d) {
    h += `<h2>A devolução <span class="rot">(${esc(d.rotulo)})</span></h2>`;
    if (d.resumo_da_equipe) h += `<p class="rot">Resumo (a equipe não escreve mérito neste tipo de carta):</p><pre>${esc(d.resumo_da_equipe)}</pre>`;
    h += d.rascunho ? `<pre>${esc(d.rascunho)}</pre>` : '<p class="aviso">Sem rascunho.</p>';
    if (d.traducao) h += `<p class="rot">Tradução, feita por quem só viu o rascunho:</p><pre>${esc(d.traducao)}</pre>`;
    h += `<p><strong>Pergunta da equipe:</strong> ${esc(d.pergunta)}</p><p><strong>Risco:</strong> ${esc(d.risco?.nivel || '')}${d.risco?.motivo ? ` (${esc(d.risco.motivo)})` : ''}</p><p><strong>Não sabe:</strong> ${esc(d.nao_sabe.join('; ') || 'nada declarado')}</p><p><strong>Fontes:</strong></p><ul>${d.fontes.map((f) => `<li>${esc(f.titulo)} · ${esc(f.nivel)}: ${esc(f.trecho)}</li>`).join('') || '<li>nenhuma</li>'}</ul><p><strong>Conferente:</strong> ${esc(v.conferente.marcas.join(', ') || 'sem marca')} <span class="rot">${esc(v.conferente.motivos.join(', '))}</span></p>`;
  }
  h += `<h2>Para onde iria</h2><p>Gesto: <code>${esc(prev.gesto)}</code> · caixa de saída <code>${esc(prev.caixa_saida)}</code> · enviar para ${prev.enviar_para ? `<code>${esc(prev.enviar_para)}</code>` : 'ninguém por e-mail (portal)'} · não enviar para ${prev.nao_enviar_para.map((e) => `<code>${esc(e)}</code>`).join(', ') || 'ninguém mais'} · assunto <span class="rot">(${esc(prev.assunto_rotulo || 'escrito pelo remetente')})</span>: ${esc(prev.assunto)}</p>`;
  if (naMao) {
    if (d?.rascunho) h += form('Pode enviar (um caso, este texto)', 'pode_enviar', `${prev.gesto === 'mensagem_nova' ? `<label><input type="checkbox" name="destinatario_marcado" value="${esc(prev.enviar_para)}" required> Marco o destinatário: <code>${esc(prev.enviar_para)}</code></label><br>` : ''}<button>Pode enviar: mostrar o pacote</button>`);
    h += form('Editar (o texto passa a ser seu; o OK só vale para o texto novo)', 'editar', `<textarea name="texto" required>${esc(d?.rascunho || '')}</textarea><p>Trocar destinatário (digitado por você): <input name="destinatario" size="40"> · assunto: <input name="assunto" size="40"> · caixa de saída: <select name="caixa_saida"><option value="">a mesma</option>${caixasDeSaida.map((c) => `<option>${esc(c)}</option>`).join('')}</select></p><button>Gravar a edição</button>`);
    if (v.equipe) h += form(d ? 'Refazer (a orientação é sua; não cole trecho da carta)' : 'Pedir rascunho à equipe', d ? 'refazer' : 'pedir_rascunho', d ? '<textarea name="orientacao" rows="3"></textarea><label><input type="checkbox" name="confirmo" value="sim"> Confirmo a orientação mesmo que pareça trecho de carta</label><br><button>Refazer</button>' : '<button>Pedir rascunho</button>');
    else h += form('Dizer a classe (a carta subiu sem classe)', 'resolver', `<select name="resposta">${['operacao', 'atendimento', 'fornecimento', 'juridico', 'financeiro', 'parceria'].map((c) => `<option>${c}</option>`).join('')}</select> <button>Classificar</button>`, '<input type="hidden" name="o_que" value="classe">');
    h += form('Segurar até', 'segurar', '<input type="date" name="ate" required> <button>Segurar</button>');
    h += form('Não responder (arquiva)', 'nao_responder', '<button>Não responder</button>') + form('Eu respondo por fora', 'eu_respondo', '<button>Eu respondo</button>');
  }
  if (v.estado === 'retida') h += form('Resolver a retida', 'resolver', '<button name="resposta" value="e_daqui">É desta entidade</button><button name="resposta" value="nao_e_daqui">Não é daqui</button>', '<input type="hidden" name="o_que" value="retida">');
  if (v.estado === 'envio_incerto' || (v.estado === 'aprovada' && prev.gesto === 'no_portal')) h += form('Saiu ou não saiu?', 'resolver', `${prev.gesto === 'no_portal' ? '' : `Por qual caixa saiu? <select name="caixa" required><option value="">escolha</option>${caixasDeSaida.map((c) => `<option>${esc(c)}</option>`).join('')}<option value="outra@caixa.invalid">outra caixa</option></select><br>`}<button name="resposta" value="saiu">Saiu</button><button name="resposta" value="nao_saiu">Não saiu</button>`, '<input type="hidden" name="o_que" value="envio_incerto">');
  if (v.estado === 'divergente') h += form('Reconhecer a divergência', 'resolver', '<button name="resposta" value="reconhecer">Reconhecer</button>', '<input type="hidden" name="o_que" value="divergente">');
  h += `<h2>Histórico</h2><ul>${v.historico.map((x) => `<li>${esc(quando(x.em))} · ${esc(x.fase)}${x.motivo ? ` (${esc(x.motivo)})` : ''}${x.quem ? ` · ${esc(x.quem)}` : ''}</li>`).join('')}</ul>`;
  return h;
}

export function paginaDoResumo(r) {
  const lista = (titulo, itens, f) => `<h2>${esc(titulo)}</h2>${itens.length ? `<ul>${itens.map((i) => `<li>${esc(f(i))}</li>`).join('')}</ul>` : '<p class="rot">nada</p>'}`;
  return `<p><a href="/repasse?entidade=${esc(r.entidade)}">← fila</a></p><h1>Resumo diário · <code>${esc(r.entidade)}</code> · ${esc(r.dia)}</h1>${lista('Descartadas pela triagem', r.descartadas, (i) => `${i.motivo}: ${i.n}`)}${lista('Arquivadas por regra', r.arquivadas, (i) => `${i.motivo}: ${i.n}`)}${lista('Subiram sem rascunho', r.sem_rascunho, (i) => `${i.motivo} · ${i.remetente}: ${i.n}`)}${lista('Mudanças de catálogo', r.catalogo, (i) => `${i.parte} · ${i.chave}: de ${JSON.stringify(i.antes)} para ${JSON.stringify(i.depois)} (versão ${i.versao})`)}${lista('Falhas da mesa', r.falhas, (i) => `${i.motivo}: ${i.n}`)}${lista('Divergentes', r.divergentes, (i) => `${i.motivo}: ${i.n}`)}<p>Retidas: ${r.retidas} · vencidas: ${r.vencidas} · expiradas: ${r.expiradas} · devoluções descartadas: ${r.devolucoes_descartadas} · incertas: ${r.incertas} · paradas do leitor: ${r.paradas_do_leitor}</p>`;
}
