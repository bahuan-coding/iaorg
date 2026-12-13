// A marca da empresa no nosso lado (rodada 4 do elenco). Só existe quando a partida diz qual é a empresa (`time` na
// configuração, com o caminho do arquivo da marca) e esse arquivo está na pasta local (public/arena/local/, fora do
// git e servida só nesta máquina): o código não traz nome, cor nem desenho de marca nenhuma; lê tudo de lá
// (empresa.json: as cores e o nome de cada peça). Sem o arquivo, nada de marca, e a página segue igual.
//
// O que ela põe, seguindo as regras da própria marca (REGRAS.md na pasta dela):
//   - o sinal em papel sobre o ladrilho na cor da marca: no disco do time no topo da tela, nos escudos dos nossos
//     quartéis e nas nossas torres (placa rígida, nunca em pano), e nas placas da praça e da fonte;
//   - o logotipo (o arquivo, nunca digitado) na cartela de abertura e ao lado das torres do time no topo;
//   - os pictogramas da família da marca nos itens e nos ícones do registro, onde o sentido casa.
// O sinal nunca é girado, esticado, contornado, sombreado ou posto dentro de um círculo desenhado: é a imagem do
// arquivo, na proporção dele, centrada num ladrilho quadrado de cantos arredondados.
import * as THREE from 'three';
import { QUARTEIS, ESCALA_QUARTEL, PRACA, FONTE, NUCLEO } from '../planta.js';
import { ehDirecao } from './direcao.js';

// o lance (ou o item) → o pictograma da família da marca que diz a mesma coisa; o que não casa fica sem ícone
const PICTO = {
  onda_sai: 'comprovante', onda_cruza: 'transferencia', torre_cai: 'estado-pago', nucleo_cai: 'compras-confirmadas',
  adversarias_surgem: 'estado-a-receber', adversarias_abatidas: 'estado-pago', pressao: 'estado-a-receber',
  guardiao_surge: 'antifraude', guardiao_vencido: 'autorizar', mensageiro: 'entrega-link', suprema: 'antecipar',
  invocacao: 'conversa', heroi_entra: 'cadastro', nivel: 'escada-depois',
  'item:estandarte-da-travessia': 'transferencia', 'item:escudo-da-linha': 'antifraude', 'item:selo-da-mescla': 'autorizar',
  'item:pedra-da-torre': 'instituicao', 'item:fogo-do-mensageiro': 'entrega-link',
};
const nada = { ativa: false, picto: () => '', descartar() {} };

export async function instalar(arena, pecas) {
  const caminho = arena.retrato?.()?.time?.marca || arena.nossa?.time?.marca;
  // só um arquivo da pasta local do próprio site (nunca um endereço de fora)
  if (typeof caminho !== 'string' || !/^\/arena\/local\/[\w\-./]+\.json$/.test(caminho) || caminho.includes('..')) return nada;
  const emp = await fetch(caminho, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!emp || !emp.pecas || !emp.cores) return nada;
  const base = caminho.replace(/[^/]+$/, '');
  const url = (k) => (typeof emp.pecas[k] === 'string' && /^[\w\-.]+$/.test(emp.pecas[k]) ? base + emp.pecas[k] : null);
  const cor = (k, padrao) => (typeof emp.cores[k] === 'string' && /^#[0-9a-f]{6}$/i.test(emp.cores[k]) ? emp.cores[k] : padrao);
  const C = { marca: cor('marca', null), noite: cor('marca_noite', cor('marca', null)), papel: cor('papel', '#ffffff'), tinta: cor('tinta', '#000000') };
  if (!C.marca || !url('sinal_branco')) return nada;
  const nome = typeof emp.nome === 'string' ? emp.nome.slice(0, 40) : '';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const desliga = [], dom = [];
  document.body.classList.add('com-marca');
  document.documentElement.style.setProperty('--marca', C.marca);
  document.documentElement.style.setProperty('--marca-noite', C.noite);
  document.documentElement.style.setProperty('--marca-papel', C.papel);

  // ---------- o topo: o ladrilho com o sinal e o logotipo, do lado das nossas torres ----------
  const lado = document.querySelector('.topo .lado.nos');
  if (lado) {
    const el = document.createElement('span'); el.className = 'time-marca';
    // (o sinal pequeno a 16 px, com a área livre de 3u em volta: ladrilho de 28; o logotipo com a maiúscula a 16 px)
    el.innerHTML = `<i class="ladrilho" aria-hidden="true"><img src="${esc(url('sinal_pequeno_branco') || url('sinal_branco'))}" alt=""></i>${url('logotipo_branco') ? `<img class="logo" src="${esc(url('logotipo_branco'))}" alt="${esc(nome)}">` : ''}`;
    lado.prepend(el); dom.push(el);
  }

  // ---------- a cartela de abertura: o logotipo, a partida e o elenco pelo nome ----------
  const cartela = document.createElement('div'); cartela.className = 'cartela'; cartela.setAttribute('aria-live', 'polite');
  document.body.appendChild(cartela); dom.push(cartela);
  let cartelaAte = -1;
  function abrirCartela() {
    const g = arena.nossa ? arena.retrato?.() : null; if (!g) return;
    const hora = (ms) => { const d = new Date(ms + (arena.fuso?.() ?? -180) * 60_000); return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}, ${String(d.getUTCHours()).padStart(2, '0')}h${String(d.getUTCMinutes()).padStart(2, '0')}`; };
    const lances = arena.lances?.() || [], ini = g.relogio?.inicio, fim = lances.length ? lances.filter((l) => l.tipo !== 'heroi_sai' && l.tipo !== 'heroi_descansa').at(-1)?.em : null;
    const elenco = Object.values(arena.nossa.herois || {});
    const entra = new Set(lances.filter((l) => l.tipo === 'heroi_entra').map((l) => l.heroi));
    // (a direção leva o papel dela ao lado do nome: "a direção")
    const linhas = elenco.map((h) => `<li><b>${esc(h.nome || '')}</b>${ehDirecao(h) ? '<span class="papel">a direção</span>' : ''}${h.epiteto ? `<span>${esc(h.epiteto)}</span>` : ''}${entra.has(h.quem) ? '' : '<em>prólogo: não entra nesta partida</em>'}</li>`).join('');
    cartela.innerHTML = `${url('logotipo_branco') ? `<img class="logo" src="${esc(url('logotipo_branco'))}" alt="${esc(nome)}">` : ''}<b class="titulo">A nossa partida</b><small>${ini ? `${hora(ini)} a ${fim ? hora(fim) : '…'}` : ''} · dados reais</small><ul>${linhas}</ul>`;
    cartela.classList.add('viva'); cartelaAte = arena.relogio.tela + 4.5;
  }
  // só no começo da partida (quem pula para o meio com ?t= não vê a cartela)
  if (arena.nossa && (arena.relogio?.partida ?? 0) < 2) abrirCartela();
  desliga.push(arena.aoReinicio(() => abrirCartela()));
  desliga.push(arena.aoQuadro(() => { if (cartelaAte >= 0 && arena.relogio.tela > cartelaAte) { cartela.classList.remove('viva'); cartelaAte = -1; } }));

  // ---------- as placas no mapa: o ladrilho com o sinal, numa superfície rígida ----------
  const img = new Image(); img.src = url('sinal_branco');
  try { await img.decode(); } catch { /* sem a imagem: sem placas no mapa (o topo e a cartela já estão) */ }
  const g = new THREE.Group(); g.name = 'marca-do-time'; arena.cena.add(g);
  if (img.naturalWidth) {
    const textura = (fundo) => {
      const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
      x.fillStyle = fundo; x.beginPath(); x.roundRect(0, 0, 256, 256, 46); x.fill();
      // o sinal a 0,5 do lado (como o ícone da marca), na proporção do arquivo
      const h = 128, w = h * img.naturalWidth / img.naturalHeight;
      x.drawImage(img, (256 - w) / 2, (256 - h) / 2, w, h);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
    };
    const texDia = textura(C.marca), texNoite = textura(C.noite);
    const matPlaca = new THREE.MeshStandardMaterial({ map: texDia, roughness: 0.62, metalness: 0, alphaTest: 0.5, side: THREE.FrontSide });
    const pedra = new THREE.MeshStandardMaterial({ color: '#d9d1c0', roughness: 0.9, flatShading: true });
    const placas = []; // { pos, ry, lado }
    const alt = (x, z) => arena.alturaEm(x, z);
    // (1) os escudos dos nossos quartéis de espada: dois na fachada e um sobre o portão (medidas de construcoes.js:
    // fachada em z 1,8, escudos de raio 0,36 em x ±1,45 e altura 2,25; o do portão em z 4,6 + 0,49, raio 0,42, altura 2,6)
    for (const q of QUARTEIS.filter((k) => k.lado === 'nos')) {
      const f = q.frente || q.saida, ry = Math.atan2(f[0] - q.pos[0], f[1] - q.pos[1]), s = ESCALA_QUARTEL[q.rota] || 1, y0 = alt(q.pos[0], q.pos[1]) - 0.15;
      for (const [lx, ly, lz, tam] of [[-1.45, 2.25, 2.08, 0.8], [1.45, 2.25, 2.08, 0.8], [0, 2.6, 5.33, 0.94]]) {
        const cs = Math.cos(ry), sn = Math.sin(ry);
        placas.push({ x: q.pos[0] + (lx * cs + lz * sn) * s, y: y0 + ly * s, z: q.pos[1] + (-lx * sn + lz * cs) * s, ry, tam: tam * s });
      }
    }
    // (2) as nossas torres: uma placa na base, de frente para a rota (a base medida no próprio modelo)
    const C2 = arena.construcoes;
    const baseNos = C2?.malhasTorre?.['nos-base'];
    let raio = 1.6, altura = 3.2;
    baseNos?.grupo?.traverse((o) => { if (o.isMesh && o.geometry) { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; raio = Math.max(Math.abs(b.min.z), b.max.z, 0.5); altura = b.max.y - b.min.y; } });
    for (const t of C2?.torres || []) {
      if (t.lado !== 'nos') continue;
      const it = baseNos?.itens?.[t.inst?.iBase]; if (!it) continue;
      const s = it.s || 1;
      placas.push({ x: it.x + Math.sin(it.ry) * (raio * s + 0.06), y: it.y + altura * s * 0.52, z: it.z + Math.cos(it.ry) * (raio * s + 0.06), ry: it.ry, tam: Math.min(1.5, raio * s * 0.8), torre: t.id });
    }
    // (3) as placas da praça e da fonte: um marco de pedra baixo, de frente para quem assiste (a câmera olha para o
    // norte), na beira da praça e da fonte, fora das rotas
    const marco = (x, z, ry, tam) => {
      const y = alt(x, z);
      const p = new THREE.Mesh(new THREE.BoxGeometry(tam + 0.5, tam + 0.9, 0.45), pedra); p.position.set(x, y + (tam + 0.9) / 2 - 0.1, z); p.rotation.y = ry; p.castShadow = true; p.receiveShadow = true; g.add(p);
      const cs = Math.cos(ry), sn = Math.sin(ry);
      placas.push({ x: x + sn * 0.24, y: y + (tam + 0.9) / 2 + 0.12, z: z + cs * 0.24, ry, tam });
    };
    { const [px, pz] = PRACA.nos, [nx, nz] = NUCLEO.nos, dx = px - nx, dz = pz - nz, d = Math.hypot(dx, dz) || 1; marco(px + (dx / d) * 2.5 + (dz / d) * 7.5, pz + (dz / d) * 2.5 - (dx / d) * 7.5, 0, 1.6); }
    { const [fx, fz] = FONTE.nos; marco(fx + 8.2, fz + 1.5, 0.35, 1.7); }
    const geo = new THREE.PlaneGeometry(1, 1);
    const malha = new THREE.InstancedMesh(geo, matPlaca, placas.length); malha.name = 'placas-da-marca';
    const o3 = new THREE.Object3D();
    placas.forEach((p, i) => { o3.position.set(p.x, p.y, p.z); o3.rotation.set(0, p.ry, 0); o3.scale.setScalar(p.tam); o3.updateMatrix(); malha.setMatrixAt(i, o3.matrix); });
    malha.instanceMatrix.needsUpdate = true; malha.computeBoundingSphere(); malha.receiveShadow = true;
    g.add(malha);
    // de noite, o ladrilho no tom da noite (a regra da marca); a placa da torre que cair sai com ela
    let noite = null;
    desliga.push(arena.aoQuadro(() => {
      const n = (arena.luz?.estado?.noite ?? 0) > 0.5;
      if (n !== noite) { noite = n; matPlaca.map = n ? texNoite : texDia; matPlaca.needsUpdate = true; }
      const est = arena.palco?.()?.estado;
      if (est) placas.forEach((p, i) => { if (!p.torre) return; const caida = est.torres.find((t) => t.id === p.torre)?.caida; if (caida && !p.caida) { p.caida = true; o3.position.set(0, -999, 0); o3.scale.setScalar(0.001); o3.updateMatrix(); malha.setMatrixAt(i, o3.matrix); malha.instanceMatrix.needsUpdate = true; } });
    }));
  }

  return {
    ativa: true, cores: C, nome, url,
    /** As placas da marca no mapa (o episódio as esconde até o fato em que a marca chega, 5:06: elenco/episodio.js). */
    grupo: g,
    /** O pictograma da família da marca para um lance ou um item (`item:<id>`), em HTML; '' quando não casa. */
    picto(chave) { const id = PICTO[chave]; const u = url('pictogramas'); return id && u ? `<svg class="picto" viewBox="0 0 48 48" aria-hidden="true"><use href="${esc(u)}#${id}"/></svg>` : ''; },
    descartar() { for (const d of desliga) d(); for (const el of dom) el.remove(); arena.cena.remove(g); document.body.classList.remove('com-marca'); },
  };
}
