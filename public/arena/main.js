// IAORG Arena: o mapa na tela inteira. Este arquivo só monta as peças e roda o laço:
// terreno, água, floresta, construções, luz, unidades, vida, câmera e minimapa vêm cada um do seu módulo.
//
// Parâmetros: ?modo=pesado (sombra fina a cada quadro, brilho, mais mata e partículas), ?hora=0..24
// (força a hora; sem ele, segue o relógio de Brasília), ?cam=x,z,zoom (zoom 1 = mapa inteiro),
// ?adiantar=segundos (a partida já começa andando), ?foto=1 (esconde as dicas), ?info=1 (contadores).
import * as THREE from 'three';
import { criarTerreno } from './terreno.js';
import { criarAgua } from './agua.js';
import { criarFloresta } from './floresta.js';
import { criarConstrucoes } from './construcoes.js';
import { criarRelevo } from './relevo.js';
import { criarMoldura } from './moldura.js';
import { criarLuz, criarBrilhos, horaDoRelogio } from './luz.js';
import { criarCamera } from './camera.js';
import { criarMinimapa } from './minimapa.js';
import { criarUnidades } from './unidades.js';
import { criarSimulador } from './simulador.js';
import { criarVida } from './vida.js';
import { tempo as tempoVento } from './modelos.js';
import { lod } from './lod.js';

const q = new URLSearchParams(location.search);
const pesado = q.get('modo') === 'pesado';
const foto = q.has('foto');
const arena = (window.__arena = { pronto: false, erro: null, info: {}, pesado });
lod.sempre = pesado;
document.body.classList.toggle('foto', foto);

const canvas = document.getElementById('arena');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: foto });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, pesado ? 2 : 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.info.autoReset = false; // contamos tudo o que um quadro desenha, sombra e pós-processamento inclusive

const cena = new THREE.Scene();
const camera = criarCamera(canvas);
const luz = criarLuz({ cena, renderer, pesado });
const carregando = document.getElementById('carregando');
const etapa = (t) => { if (carregando) carregando.querySelector('span').textContent = t; };

async function montar() {
  etapa('Erguendo o terreno');
  await new Promise((ok) => setTimeout(ok, 0));
  const terreno = criarTerreno({ pesado });
  cena.add(terreno.malha, criarMoldura(terreno.campos));
  const agua = criarAgua(terreno);
  cena.add(agua.malha);
  etapa('Plantando a selva e erguendo as torres');
  const [floresta, construcoes, relevo] = await Promise.all([
    criarFloresta({ campos: terreno.campos, altura: terreno.altura, pesado }),
    criarConstrucoes({ campos: terreno.campos, altura: terreno.altura, pesado }),
    criarRelevo({ campos: terreno.campos, altura: terreno.altura }),
  ]);
  cena.add(floresta.grupo, construcoes.grupo, relevo.grupo);
  // (Rodada 7: um véu de névoa nos cantos do quadro, para dar foco, foi tentado e tirado: na medida ele não
  // aumentou o desvio entre células (0,071 para 0,072 na j5) e tirou contraste e detalhe do quadro todo.)
  const brilhos = criarBrilhos(construcoes.luzes);
  cena.add(brilhos.objeto);
  construcoes.aoApagarLuz = brilhos.apagar; // a torre que cai apaga o seu farol

  etapa('Chamando os heróis');
  const sim = criarSimulador({});
  const adiantar = +q.get('adiantar') || 0;
  if (adiantar) sim.adiantar(adiantar);
  const unidades = await criarUnidades({ cena, altura: terreno.altura, sim, construcoes, pesado, camera: camera.cam });
  const vida = criarVida({ cena, campos: terreno.campos, altura: terreno.altura, construcoes, sim, pesado });
  const mini = criarMinimapa({ campos: terreno.campos, arvores: floresta.arvores, sim, construcoes, camera });

  // pós-processamento só no modo pesado: brilho onde há emissão (fonte, Núcleo, disparos, lampiões)
  let composer = null;
  if (pesado) {
    const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all([
      import('three/addons/postprocessing/EffectComposer.js'), import('three/addons/postprocessing/RenderPass.js'),
      import('three/addons/postprocessing/UnrealBloomPass.js'), import('three/addons/postprocessing/OutputPass.js'),
    ]);
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(cena, camera.cam));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.55, 0.5, 0.86));
    composer.addPass(new OutputPass());
  }

  function redimensionar() {
    const w = innerWidth, h = innerHeight;
    const mini0 = document.querySelector('.mini'), topo0 = document.querySelector('.topo');
    camera.margens({ esq: mini0 ? mini0.offsetWidth + 12 : 0, base: mini0 ? mini0.offsetHeight + 12 : 0, topo: topo0 ? topo0.offsetHeight : 0 });
    renderer.setSize(w, h, false); camera.redimensionar(w, h); composer?.setSize(w, h); mini.redimensionar();
  }
  redimensionar();
  addEventListener('resize', redimensionar);
  const pc = (q.get('cam') || '').split(',').map(Number);
  if (pc.length >= 2 && pc.every((n) => !Number.isNaN(n))) camera.irPara(pc[0], pc[1], pc[2] || 1, true);
  else camera.irPara(0, 0, 1, true); // sempre começa com o mapa inteiro (no celular em pé também)

  const horaFixa = q.get('hora');
  luz.aplicarHora(horaDoRelogio(horaFixa));
  let ultimaHora = performance.now();

  // barra do topo: relógio da partida, torres de pé de cada lado, sol ou lua da hora de verdade
  const relogio = document.getElementById('relogio'), placarNos = document.getElementById('torresNos'), placarEles = document.getElementById('torresEles'), ceu = document.getElementById('ceu');
  const hud = () => {
    const s = Math.floor(sim.estado.tempo), mm = String(Math.floor(s / 60)).padStart(2, '0'), ss = String(s % 60).padStart(2, '0');
    relogio.textContent = `${mm}:${ss}`;
    placarNos.textContent = sim.estado.torres.filter((t) => t.lado === 'nos' && !t.caida).length;
    placarEles.textContent = sim.estado.torres.filter((t) => t.lado === 'eles' && !t.caida).length;
    const h = luz.estado.hora;
    ceu.textContent = `${luz.estado.noite > 0.5 ? '☾' : '☀'} ${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
  };

  // distância focal em pixels: o nível de detalhe (lod.js) troca pela altura na tela, não pela distância pura
  const focal = () => innerHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.cam.fov) / 2));
  const alvoVazio = new THREE.WebGLRenderTarget(1, 1);
  const camVazia = new THREE.PerspectiveCamera(10, 1, 1, 2); camVazia.position.set(0, 5000, 0); camVazia.lookAt(0, 6000, 0); camVazia.updateMatrixWorld();
  const relogioT = new THREE.Clock();
  let t = adiantar, quadros = 0, acumHud = 0, fpsN = 0, fpsT = performance.now();
  const info = arena.info;
  function laco() {
    requestAnimationFrame(laco);
    const dt = Math.min(relogioT.getDelta(), 0.1);
    t += dt;
    sim.passo(dt);
    tempoVento.value = t;
    if (!horaFixa && performance.now() - ultimaHora > 60_000) { luz.aplicarHora(horaDoRelogio()); ultimaHora = performance.now(); }
    camera.atualizar(dt, terreno.altura);
    luz.ajustarNevoa(camera.distancia);
    terreno.uLonge.value = Math.min(1, Math.max(0, (2.2 - camera.zoom) / 1.2));
    terreno.uNoite.value = luz.estado.noite;
    agua.atualizar(t, luz.estado);
    construcoes.atualizar(t, sim.estado, luz.estado.noite);
    unidades.atualizar(dt, t);
    vida.atualizar(dt, t, luz, camera.distancia);
    brilhos.mat.uniforms.uNoite.value = luz.estado.noite; brilhos.pocaMat.opacity = luz.estado.noite * 0.55; brilhos.pocaDiaMat.opacity = (1 - luz.estado.noite) * 0.45; brilhos.mat.uniforms.uTempo.value = t; brilhos.mat.uniforms.uEscala.value = innerHeight * 0.9;
    renderer.info.reset();
    if (!pesado && renderer.shadowMap.needsUpdate) {
      // Quadro só de sombra (modo leve): refazer o mapa de sombra junto com o desenho normal dobrava o quadro
      // (1,1 milhão de triângulos na rodada 1). Neste quadro a câmera de verdade não desenha nada: uma câmera
      // vazia, virada para o céu, desenha num alvo de 1×1 e só a passada de sombra trabalha. A tela continua
      // mostrando o quadro anterior; no quadro seguinte o desenho normal já usa a sombra nova.
      lod.atualizar(camera.cam, focal(), 'sombra'); // a vegetação faz sombra pela silhueta de longe (lod.js)
      renderer.setRenderTarget(alvoVazio); renderer.render(cena, camVazia); renderer.setRenderTarget(null);
      const ri = renderer.info.render;
      info.chamadasComSombra = ri.calls; info.triangulosComSombra = ri.triangles;
      return;
    }
    lod.atualizar(camera.cam, focal());
    if (composer) composer.render(dt); else renderer.render(cena, camera.cam);
    const ri = renderer.info.render;
    info.chamadas = ri.calls; info.triangulos = ri.triangles; info.geometrias = renderer.info.memory.geometries; info.texturas = renderer.info.memory.textures;
    if (pesado) { info.chamadasComSombra = ri.calls; info.triangulosComSombra = ri.triangles; }
    info.zoom = +camera.zoom.toFixed(2); info.distMax = Math.round(camera.distMax); info.alvo = [+camera.alvo.x.toFixed(1), +camera.alvo.z.toFixed(1)];
    mini.desenhar();
    acumHud += dt; if (acumHud > 0.25) { hud(); acumHud = 0; }
    fpsN++; if (performance.now() - fpsT > 2000) { info.fps = +(fpsN * 1000 / (performance.now() - fpsT)).toFixed(1); fpsN = 0; fpsT = performance.now(); }
    if (++quadros === 3) { arena.pronto = true; carregando?.remove(); }
    if (q.has('info') && quadros % 15 === 0) document.getElementById('info').textContent = `${info.chamadas} chamadas · ${(info.triangulos / 1000).toFixed(0)} mil triângulos · zoom ${info.zoom}`;
  }
  // para conferir o orçamento: triângulos por grupo de objetos (o que pesa mais primeiro)
  // (sem sombra, só o que a câmera desenha: o que está fora do campo de visão não conta, como no quadro)
  const fr = new THREE.Frustum(), mv = new THREE.Matrix4();
  arena.contar = (soSombra = false) => {
    const por = {};
    if (soSombra) lod.atualizar(camera.cam, focal(), 'sombra');
    mv.multiplyMatrices(camera.cam.projectionMatrix, camera.cam.matrixWorldInverse); fr.setFromProjectionMatrix(mv);
    cena.traverse((o) => {
      if (!o.isMesh || !o.visible) return;
      if (soSombra && !o.castShadow) return;
      let pai = o.parent; while (pai) { if (!pai.visible) return; pai = pai.parent; }
      if (!soSombra && o.frustumCulled && !fr.intersectsObject(o)) return;
      const geo = o.geometry, tri = (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
      const n = o.isInstancedMesh ? o.count : 1, k = (o.parent?.name || o.name || o.type) + (o.name === 'longe' ? '(L)' : '');
      por[k] = (por[k] || 0) + tri * n;
    });
    if (soSombra) lod.atualizar(camera.cam, focal());
    const total = Object.values(por).reduce((a, b) => a + b, 0);
    return `total ${Math.round(total / 1000)}k · ` + Object.entries(por).sort((a, b) => b[1] - a[1]).slice(0, 28).map(([k, v]) => `${k}:${Math.round(v / 1000)}k`).join(' ');
  };
  Object.assign(arena, { sim, camera, renderer, cena, luz, terreno, lod });
  laco();
}

montar().catch((e) => { arena.erro = e.message; console.error(e); etapa(`Falhou: ${e.message}`); });
