// A entrada da página pública. Roda antes do motor da Arena (é um script comum, lido na hora, e o motor é um
// módulo, que espera a página inteira). Três trabalhos, sem cookie, sem rastreador e sem nada de fora:
//  1. o endereço: só os parâmetros da lista ficam (data-parametros); o resto sai antes de o motor ler. Com isso,
//     ?fonte=simulada, ?fonte=demo, ?lab= e companhia não existem na pública: a página toca a reprise (AR-PUBL-027);
//  2. os links para "o que é isto" e "privacidade";
//  3. o sinal do ao vivo (AR-PUBL-007, AR-PUBL-017): só quando a montagem diz que a página sabe tocar o ao vivo
//     (data-ao-vivo="1"). Com sinal, aparece o botão; sem sinal, nada aparece e a reprise segue. Quem está no ao
//     vivo e perde o sinal volta para a reprise sozinho, em até dois minutos depois de a interna parar.
(function () {
  'use strict';
  var REPRISE_MS = 30000; // na reprise: de quanto em quanto tempo olha se há sinal (para mostrar o botão)
  var AO_VIVO_MS = 10000; // no ao vivo: de quanto em quanto tempo confere o sinal
  var FALHAS_PARA_VOLTAR = 2; // seguidas, no ao vivo: a ponte já espera 90 s sem notícia para dizer 404

  /** O que fazer com uma resposta da ponte: 'ao-vivo' só com 200 e o retrato do transporte por consulta. */
  function decidir(status, corpo) {
    return status === 200 && corpo && corpo.transporte === 'consulta' ? 'ao-vivo' : 'sem-sinal';
  }

  function nucleo(amb) {
    var loc = amb.location, doc = amb.document;
    var script = amb.script;
    var dados = (script && script.dataset) || {};
    var slug = /^[a-z0-9-]{3,40}$/.test(dados.slug || '') ? dados.slug : '';
    var aoVivoPossivel = dados.aoVivo === '1' && !!slug;
    var permitidos = String(dados.parametros || '').split(',').filter(Boolean);
    var estado = { sinal: aoVivoPossivel ? 'procurando' : 'desligado', tirados: [], noAoVivo: false, falhas: 0, consultas: 0 };

    // 1. o endereço
    var q = new amb.URLSearchParams(loc.search);
    var fica = new amb.URLSearchParams();
    q.forEach(function (v, k) {
      var ok = permitidos.indexOf(k) >= 0 || (k === 'fonte' && v === 'vitrine' && aoVivoPossivel);
      if (ok) fica.append(k, v); else estado.tirados.push(k);
    });
    estado.noAoVivo = aoVivoPossivel && fica.get('fonte') === 'vitrine';
    if (estado.tirados.length) {
      var s = fica.toString();
      amb.history.replaceState(amb.history.state, '', loc.pathname + (s ? '?' + s : '') + loc.hash);
    }

    // 2. os links (no fim do corpo, quando ele existir)
    var botao = null;
    function montarLinks() {
      if (!doc.body || doc.getElementById('publicaLinks')) return;
      var nav = doc.createElement('nav');
      nav.id = 'publicaLinks'; nav.className = 'publica-links'; nav.setAttribute('aria-label', 'Sobre esta página');
      nav.innerHTML = '<a href="/sobre">o que é isto</a><a href="/privacidade">privacidade</a>';
      doc.body.appendChild(nav);
      if (aoVivoPossivel) {
        botao = doc.createElement('a');
        botao.className = 'publica-ao-vivo'; botao.hidden = true;
        botao.href = estado.noAoVivo ? '/' : '/?fonte=vitrine';
        botao.textContent = estado.noAoVivo ? 'voltar à reprise' : 'ao vivo';
        doc.body.appendChild(botao);
      }
    }

    // 3. o sinal
    function consultar() {
      estado.consultas++;
      var fim = function (status, corpo) {
        var s = decidir(status, corpo);
        estado.sinal = s;
        if (s === 'ao-vivo') estado.falhas = 0; else estado.falhas++;
        if (botao) botao.hidden = !(s === 'ao-vivo' || estado.noAoVivo);
        if (estado.noAoVivo && estado.falhas >= FALHAS_PARA_VOLTAR) { estado.voltou = true; loc.replace('/'); return; }
        amb.setTimeout(consultar, estado.noAoVivo ? AO_VIVO_MS : REPRISE_MS);
      };
      amb.fetch('/api/vitrine/' + slug, { cache: 'no-store', credentials: 'omit' })
        .then(function (r) { return r.status === 200 ? r.json().then(function (j) { fim(200, j); }) : fim(r.status, null); })
        .catch(function () { fim(0, null); });
    }

    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', montarLinks); else montarLinks();
    if (aoVivoPossivel) consultar();
    return estado;
  }

  if (typeof window !== 'undefined' && window.document) {
    window.__arenaPublica = nucleo({ location: window.location, history: window.history, document: window.document, script: document.currentScript, URLSearchParams: window.URLSearchParams, fetch: window.fetch.bind(window), setTimeout: window.setTimeout.bind(window) });
  }
  if (typeof globalThis !== 'undefined') globalThis.__entradaPublica = { nucleo: nucleo, decidir: decidir, REPRISE_MS: REPRISE_MS, AO_VIVO_MS: AO_VIVO_MS, FALHAS_PARA_VOLTAR: FALHAS_PARA_VOLTAR };
})();
