// O laboratório do elenco (?lab=…): cenas de prova montadas à mão, fora da partida, só para as fotos de
// conferência. Nenhuma delas toca na partida: a partida simulada segue igual por trás.
//   ?lab=tropas     os sete corpos lado a lado, marchando (fila de trás) e golpeando (fila da frente)
//   ?lab=tamanhos   ondas de 3, 5 e 7 tropas lado a lado (o tamanho do commit: p, m, g)
//   ?lab=habilidades as dez formas (nove famílias e a simples) nas três escalas, em grade, disparadas juntas
//   ?lab=carga      200 tropas e 10 heróis no quadro: a conta do orçamento do modo leve
//   ?lab=retrato    (rodada 4) quem é de verdade, de perto: a pessoa do elenco real e a direção lado a lado, de
//                   frente para a câmera, na praça (só com a nossa partida: os corpos vêm do elenco real da pasta local)
// Use com ?cam= (o diretor não mexe) e ?vel=1 (a partida quase parada).
import { CORPOS } from './corpos.js';
import { TROPA, CLASSE } from './comum.js';
import { ROTAS } from '../planta.js';
import { naRota } from './comum.js';
import { lerAparencia, montarPessoa, montarAgente } from './pessoas.js';
import { montarDirecao, ehDirecao } from './direcao.js';

export async function instalar(arena, pecas) {
  const lab = new URLSearchParams(location.search).get('lab');
  if (!lab || !pecas.tropas) return { descartar() {} };
  const T = pecas.tropas, vit = T.vitrine;
  const camada = document.createElement('div'); camada.className = 'rotulos lab'; document.body.appendChild(camada);
  const rotulos = [];
  const rotulo = (txt, x, y, z) => { const el = document.createElement('div'); el.className = 'rotulo lab'; el.innerHTML = `<span class="nome">${txt}</span>`; camada.appendChild(el); rotulos.push({ el, x, y, z }); };
  const [cx, cz, zoomLab] = (new URLSearchParams(location.search).get('cam') || '-40,40').split(',').map(Number);
  const tipos = Object.keys(CORPOS);

  if (lab === 'tropas') {
    // de três quartos para a câmera (que olha para o norte): a peça aparece de lado e de frente
    // em fila ao longo da rota do meio (terra batida limpa), duas filas: marchando e golpeando
    // (rota de cima, entre a nossa torre do meio e a de fora: um trecho reto e limpo, que sobe na tela)
    const f0 = 0.274, c = naRota(0, f0 + 0.03, 0);
    arena.camera.irPara(c.x, c.z, zoomLab || 12, true);
    tipos.forEach((tp, i) => {
      const a = naRota(0, f0 + i * 0.01, -1.6), b = naRota(0, f0 + i * 0.01, 1.6);
      vit.push({ tipo: tp, pose: 'anda', x: a.x, z: a.z, rumo: 0.75, f0: i * 0.13 });
      vit.push({ tipo: tp, pose: 'luta', x: b.x, z: b.z, rumo: 0.75, f0: i * 0.17 });
      { const r = naRota(0, f0 + i * 0.01, -4.6); rotulo(`${TROPA[tp].nome}`, r.x, 0.6, r.z); }
    });
  }
  if (lab === 'tamanhos') {
    // em marcha pela rota de cima, uma onda atrás da outra (como o gênero mostra: o bloco cresce com o commit)
    const c = naRota(0, 0.3, 0); arena.camera.irPara(c.x, c.z, zoomLab || 11, true);
    [3, 5, 7].forEach((n, k) => {
      const ff = 0.282 + k * 0.024;
      for (let i = 0; i < n; i++) { const u = T.novaUnidade(i, n, 'nos'), p = naRota(0, ff - u.atras / ROTAS[0].comp, u.lat); vit.push({ tipo: ['fix', 'feat', 'refactor'][k], pose: 'anda', x: p.x, z: p.z, rumo: Math.atan2(p.dx, p.dz), f0: u.fase, estandarte: i === 1, n }); }
      const r = naRota(0, ff - 0.006, -5.2); rotulo(`${n} tropas (${['p', 'm', 'g'][k]})`, r.x, 0.6, r.z);
    });
  }
  if (lab === 'carga') {
    // 200 tropas espalhadas pelas três rotas (metade nossa, metade adversária) e 10 heróis nas rotas
    T.perto_max = 30;
    // o pior caso de perto: as 200 numa rota só, dentro do quadro (20 ondas de 10, nossas e adversárias alternadas)
    let k = 0; const comp = ROTAS[0].comp;
    for (let w = 0; w < 20; w++) {
      const f = 0.17 + w * 0.0145, nosso = w % 2 === 0;
      for (let i = 0; i < 10; i++, k++) {
        const fila = Math.floor(i / 4), col = i % 4, p = naRota(0, f - fila * 1.6 / comp, (col - 1.5) * 1.5);
        vit.push(nosso ? { tipo: tipos[(w / 2 + i) % 7], pose: w % 4 === 0 ? 'luta' : 'anda', x: p.x, z: p.z, rumo: Math.atan2(p.dx, p.dz), f0: i * 0.1, estandarte: i === 1, n: 10 }
          : { lado: 'eles', tipo: 'Skeleton_Minion.glb', pose: 'anda', x: p.x, z: p.z, rumo: Math.atan2(-p.dx, -p.dz), f0: i * 0.1 });
      }
    }
    const classes = Object.keys(CLASSE).slice(0, 10);
    for (let i = 0; i < 10; i++) pecas.herois?.criar?.({ id: `lab-${i}`, classe: classes[i % classes.length], nivel: 1 + i * 2, estado: 'trabalha', rota: 'cima' });
    arena.labCarga = { tropas: k, herois: 10 };
  }
  if (lab === 'retrato' && arena.nossa) {
    // os corpos de quem é de verdade, na escala dos heróis (1,42), em fila de frente para a câmera
    const reais = Object.values(arena.nossa.herois || {});
    // num trecho limpo da rota do meio, perto da nossa base (a terra batida não briga com as figuras)
    const meio = naRota(1, 0.16, 0), px = meio.x, pz = meio.z;
    const corpos = [];
    let i = 0;
    for (const h of reais) {
      let c = null;
      try {
        if (h.tipo === 'pessoa' && h.aparencia) c = await montarPessoa(lerAparencia(h.aparencia), `lab-${h.quem}`);
        else if (ehDirecao(h)) c = await montarDirecao(`lab-${h.quem}`);
        else if (h.tipo === 'agente') c = await montarAgente(`lab-${h.quem}`);
      } catch (e) { console.warn(`lab retrato: ${e.message}`); }
      if (!c) continue;
      const x = px + (i - 1) * 3.2, z = pz; i++;
      c.root.scale.setScalar(1.42); c.root.position.set(x, arena.alturaEm(x, z), z); c.root.rotation.y = 0;
      c.play('Idle_A', { fade: 0 }); arena.cena.add(c.root); corpos.push(c);
      rotulo(h.nome || '', x, 4.3, z);
    }
    // e, para comparar, uma figura de equipe de agentes (o capuz sem rosto, na cor da frente do elenco e da tela)
    try {
      const c = await montarAgente('lab-equipe', { luz: '#6df0a6', tinta: '#6df0a6' }), x = px + (i - 1) * 3.2;
      c.root.scale.setScalar(1.42 * 0.8); c.root.position.set(x, arena.alturaEm(x, pz), pz); c.play('Idle_A', { fade: 0 }); arena.cena.add(c.root); corpos.push(c);
      rotulo('equipe de agentes', x, 3.6, pz);
    } catch (e) { console.warn(`lab retrato: ${e.message}`); }
    arena.camera.irPara(px, pz - 0.4, zoomLab || 18, true);
    arena.aoQuadro((dt) => { for (const c of corpos) c.update(dt || 1 / 30); });
  }
  if (lab === 'habilidades') {
    const fams = Object.keys(pecas.efeitos?.FAMILIA || {});
    const esc = ['pequena', 'media', 'epica'];
    // (rodada 3: as épicas com espaço próprio: a fila delas é mais larga e mais afastada da média, sem sobrepor)
    const ex = (i, j) => cx + (i - 4.5) * (j === 2 ? 19 : 13), ez = (j) => cz + (j === 2 ? 30 : (j - 1) * 16);
    const disparar = () => fams.forEach((fam, i) => esc.forEach((e, j) => pecas.efeitos.testar(fam, e, ex(i, j), ez(j))));
    let prox = arena.relogio.tela + 0.6;
    arena.camera.irPara(cx, cz + 12, zoomLab || 2.6, true); // as três filas e os nomes no meio do quadro
    arena.aoQuadro(() => { if (arena.relogio.tela > prox) { disparar(); prox = arena.relogio.tela + 2.2; } });
    fams.forEach((fam, i) => rotulo(pecas.efeitos.FAMILIA[fam].nome, ex(i, 2), 0.5, cz + 44));
    esc.forEach((e, j) => rotulo(e === 'media' ? 'média' : e === 'epica' ? 'épica' : e, cx - 100, 0.5, ez(j)));
  }
  void ROTAS;
  const cam = arena.camera.cam;
  const off = arena.aoQuadro(() => {
    for (const r of rotulos) {
      const p = { x: r.x, y: arena.alturaEm(r.x, r.z) + r.y, z: r.z };
      const v = new (cam.position.constructor)(p.x, p.y, p.z).project(cam);
      r.el.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px, ${((1 - v.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%, -100%)`;
    }
  });
  return { descartar() { off(); camada.remove(); vit.length = 0; } };
}
