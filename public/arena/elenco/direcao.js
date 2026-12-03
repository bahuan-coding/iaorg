// A direção no jogo (rodada 4 do elenco; a direção nova do dono, 01/12/2026, 21h20, no topo de
// docs/arena/DIRECAO.md: a direção entra no jogo como personagem). A direção é a sessão principal de IA, que
// planeja, chama as equipes, julga e grava. Ela entra com corpo próprio: uma figura de luz quente, sem rosto
// humano e sem marca de empresa nenhuma. Não é o aventureiro de capuz das equipes de agentes (pessoas.js) nem um
// corpo do KayKit: é feita aqui, por código. Flutua (não anda com pernas), e o miolo de luz no lugar do rosto é a
// única "cara" que ela tem.
//
// Quem é a direção: o agente do elenco real cujo papel começa por "a direção" (elenco-real.json, na pasta local,
// fora do git). Aqui não há nome de ninguém.
//
// O corpo segue o contrato de buildCharacter que herois.js usa: { root, play(nome), update(dt) }. Os nomes de
// animação do KayKit viram estados: andar (Running/Walking), sentar (Sit), gesto (Throw, Chop, Cheering, Waving),
// surgir (Spawn), levar golpe (Hit); o resto é a espera.
import * as THREE from 'three';

/** O agente do elenco real que é a direção: papel que começa por "a direção". */
export const ehDirecao = (real) => real?.tipo === 'agente' && /^\s*a\s+dire[cç][aã]o\b/i.test(String(real?.papel || ''));

// a luz quente da direção (não é a cor de marca nenhuma: âmbar de lamparina e creme)
// (ui: a cor dela na tela, creme claro: o âmbar fica para a luz do líder, que é a identidade dele)
export const LUZ_DIRECAO = { manto: '#f2dcb0', fundo: '#c98a45', luz: '#ffc874', miolo: '#fff3d2', chao: '#ffb04a', ui: '#f4e4c1' };

let texHalo = null;
function halo() {
  if (texHalo) return texHalo;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  texHalo = new THREE.CanvasTexture(c); texHalo.colorSpace = THREE.SRGBColorSpace;
  return texHalo;
}

/** O corpo da direção, na escala de um aventureiro do KayKit (herois.js aumenta 1,42 vez); um pouco menor que ele
 * (0,9), para não passar à frente do líder. */
export async function montarDirecao(id, cores = LUZ_DIRECAO) {
  const root = new THREE.Group(); root.name = `direcao-${id}`;
  const corpo = new THREE.Group(); root.add(corpo); // o que flutua, inclina e gesticula
  const ESC = 0.9;
  const luzMat = new THREE.MeshBasicMaterial({ color: cores.luz, toneMapped: false });
  const mioloMat = new THREE.MeshBasicMaterial({ color: cores.miolo, toneMapped: false });

  // o manto: um sino de pano claro, largo na barra e estreito nos ombros; o degradê vai do creme (em cima) ao
  // âmbar queimado (na barra), como pano iluminado por dentro
  const perfil = [[0.001, 0.3], [0.76, 0.3], [0.78, 0.37], [0.64, 0.76], [0.52, 1.14], [0.53, 1.4], [0.64, 1.57], [0.52, 1.7], [0.26, 1.8], [0.001, 1.82]].map(([r, y]) => new THREE.Vector2(r, y));
  const mg = new THREE.LatheGeometry(perfil, 9);
  { const p = mg.attributes.position, cor = new Float32Array(p.count * 3), a = new THREE.Color(cores.manto), b = new THREE.Color(cores.fundo), k = new THREE.Color();
    for (let i = 0; i < p.count; i++) { k.copy(b).lerp(a, Math.min(1, Math.max(0, (p.getY(i) - 0.3) / 1.2))); cor.set([k.r, k.g, k.b], i * 3); }
    mg.setAttribute('color', new THREE.BufferAttribute(cor, 3)); }
  const manto = new THREE.Mesh(mg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, flatShading: true, emissive: cores.chao, emissiveIntensity: 0.34 }));
  corpo.add(manto);
  // a abertura da frente do manto: a luz de dentro aparece numa fenda vertical, da barra ao peito
  const fenda = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1.1), luzMat); fenda.position.set(0, 0.86, 0.56); fenda.rotation.x = -0.12; corpo.add(fenda);
  // a barra acesa
  const barra = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.035, 4, 18), luzMat); barra.rotation.x = Math.PI / 2; barra.position.y = 0.33; corpo.add(barra);
  // o capuz: uma concha aberta na frente (sem rosto: dentro só o miolo de luz), inclinada para trás, como quem
  // ergue a cabeça: a câmera do gênero olha de cima, e a abertura acesa fica à vista
  const cabeca = new THREE.Group(); cabeca.position.set(0, 1.98, 0); cabeca.rotation.x = -0.5; corpo.add(cabeca);
  const capuz = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8, Math.PI * 0.69, Math.PI * 1.62, 0, Math.PI * 0.8), new THREE.MeshStandardMaterial({ color: cores.manto, roughness: 0.7, flatShading: true, side: THREE.DoubleSide, emissive: cores.chao, emissiveIntensity: 0.3 }));
  capuz.scale.set(1, 1.15, 1.05); capuz.position.set(0, 0.04, -0.02); cabeca.add(capuz);
  const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.4, 6), capuz.material); ponta.position.set(0, 0.44, -0.22); ponta.rotation.x = -0.6; cabeca.add(ponta);
  // o miolo de luz no lugar do rosto, e o halo dele
  const miolo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.25, 1), mioloMat); miolo.position.set(0, 0.03, 0.1); cabeca.add(miolo);
  const haloM = new THREE.SpriteMaterial({ map: halo(), color: cores.luz, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const haloS = new THREE.Sprite(haloM); haloS.scale.setScalar(1.9); haloS.position.set(0, 0.06, 0.16); cabeca.add(haloS);
  // a luz que a figura toda irradia (fraca: lê como figura de luz sem lavar o quadro)
  const auraM = new THREE.SpriteMaterial({ map: halo(), color: cores.chao, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const aura = new THREE.Sprite(auraM); aura.scale.set(2.6, 3.4, 1); aura.position.set(0, 1.25, 0); corpo.add(aura);
  // o coração: uma brasa no peito, que pulsa devagar (a direção pensa)
  const peito = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), mioloMat); peito.position.set(0, 1.42, 0.5); corpo.add(peito);
  // as mãos: duas luzes soltas (sem braço), que fazem os gestos
  const maos = [1, -1].map((s) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), mioloMat); m.userData.lado = s; corpo.add(m); const h = new THREE.Sprite(haloM); h.scale.setScalar(0.5); m.add(h); return m; });
  // os pontos de luz que orbitam (o trabalho em curso)
  const pontos = [0, 1, 2, 3].map((i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), luzMat); m.userData.f = i / 4; root.add(m); return m; });
  // o brilho no chão, embaixo de onde flutua
  const chao = new THREE.Mesh(new THREE.CircleGeometry(0.95, 24), new THREE.MeshBasicMaterial({ color: cores.chao, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  chao.rotation.x = -Math.PI / 2; chao.position.y = 0.08; chao.renderOrder = 3; root.add(chao);

  // ---- os estados (os nomes de animação do KayKit) ----
  const ESTADO = (n) => (/Run|Walk/.test(n) ? 'anda' : /Sit/.test(n) ? 'senta' : /Cheer/.test(n) ? 'festa' : /Wav/.test(n) ? 'aceno' : /Throw|Chop|Attack|Spell|Cast/.test(n) ? 'gesto' : /Spawn/.test(n) ? 'surge' : /Hit/.test(n) ? 'golpe' : 'espera');
  let est = 'espera', desde = 0, t = Math.random() * 10;
  const s = { incl: 0, alt: 0.2, brilho: 1, escala: 1 };
  const alvoMao = new THREE.Vector3();
  const aproxima = (a, b, k) => a + (b - a) * k;
  // (segunda entrada das ações) `luz`: o fator da luz dela (ROTEIRO.md, 3.1: baixa quando a cota aperta; zero de pedra)
  // e `pedra` (0 a 1): no Apagão, se ela caiu junto, o manto vira pedra e a luz apaga (1.13)
  let luzAgora = 1, pedraAgora = 0;
  const PEDRA = new THREE.Color('#9a958c'), BRANCO = new THREE.Color('#ffffff'), corLuz0 = luzMat.color.clone(), corMiolo0 = mioloMat.color.clone(), corCapuz0 = capuz.material.color.clone();
  const emiManto0 = manto.material.emissiveIntensity, emiCapuz0 = capuz.material.emissiveIntensity;
  return {
    root, direcao: true, agenteIA: true, identidade: null, luz: 1, pedra: 0,
    play(nome) { const e = ESTADO(String(nome || '')); if (e !== est) { est = e; desde = 0; } },
    update(dt) {
      t += dt; desde += dt;
      const k = Math.min(1, dt * 6);
      const alvo = { incl: est === 'anda' ? 0.2 : est === 'golpe' ? -0.25 : 0, alt: est === 'senta' ? -0.1 : est === 'festa' ? 0.45 : 0.22, brilho: est === 'senta' ? 0.55 : est === 'gesto' || est === 'festa' ? 1.5 : 1, escala: est === 'surge' ? Math.min(1, 0.25 + desde * 0.9) : 1 };
      s.incl = aproxima(s.incl, alvo.incl, k); s.alt = aproxima(s.alt, alvo.alt, k); s.brilho = aproxima(s.brilho, alvo.brilho, Math.min(1, dt * 8)); s.escala = est === 'surge' ? alvo.escala : aproxima(s.escala, 1, k);
      corpo.position.y = s.alt + Math.sin(t * 1.7) * 0.05;
      corpo.rotation.x = s.incl + (est === 'anda' ? Math.sin(t * 7) * 0.02 : 0);
      corpo.scale.setScalar(s.escala * ESC);
      luzAgora += ((this.luz ?? 1) - luzAgora) * Math.min(1, dt * 3);
      const pAlvo = Math.max(0, Math.min(1, this.pedra || 0));
      if (Math.abs(pAlvo - pedraAgora) > 1e-3 || (pAlvo > 0 && pedraAgora === 0)) {
        pedraAgora += (pAlvo - pedraAgora) * Math.min(1, dt * 2.5); if (Math.abs(pAlvo - pedraAgora) < 0.004) pedraAgora = pAlvo;
        // o manto e o capuz tomam a cor da pedra; o brilho de dentro e as luzes apagam (a luz é o rosto dela)
        manto.material.color.copy(BRANCO).lerp(PEDRA, pedraAgora); manto.material.emissiveIntensity = emiManto0 * (1 - pedraAgora);
        capuz.material.color.copy(corCapuz0).lerp(PEDRA, pedraAgora); capuz.material.emissiveIntensity = emiCapuz0 * (1 - pedraAgora);
        luzMat.color.copy(corLuz0).lerp(PEDRA, pedraAgora); mioloMat.color.copy(corMiolo0).lerp(PEDRA, pedraAgora);
        aura.visible = haloS.visible = chao.visible = pedraAgora < 0.5; for (const p of pontos) p.visible = pedraAgora < 0.5;
      }
      if (pedraAgora > 0.5) { corpo.position.y = 0.05; corpo.rotation.x = 0; corpo.scale.setScalar(ESC); return; } // de pedra: parado, pousado
      const pulso = (1 + Math.sin(t * 2.2) * 0.08) * Math.max(0.05, luzAgora);
      miolo.scale.setScalar(s.brilho * pulso); haloS.scale.setScalar(1.9 * s.brilho * pulso); auraM.opacity = 0.16 + 0.08 * s.brilho; haloM.opacity = Math.min(0.95, 0.55 * s.brilho);
      peito.scale.setScalar(0.8 + 0.4 * (0.5 + 0.5 * Math.sin(t * 2.6)));
      for (const m of maos) {
        const l = m.userData.lado, bob = Math.sin(t * 1.9 + l) * 0.04;
        if (est === 'gesto') alvoMao.set(l * 0.38, 1.62 + Math.sin(desde * 9) * 0.06, 0.62);         // as mãos à frente: abre o plano, aponta
        else if (est === 'festa') alvoMao.set(l * 0.55, 2.55, 0.15);                                // as duas mãos no alto
        else if (est === 'aceno') alvoMao.set(l > 0 ? 0.62 + Math.sin(desde * 10) * 0.12 : -0.6, l > 0 ? 2.45 : 1.1, 0.12);
        else if (est === 'anda') alvoMao.set(l * 0.74, 1.08, -0.22);                                // ficam para trás
        else if (est === 'senta') alvoMao.set(l * 0.3, 0.92, 0.55);                                 // juntas à frente
        else alvoMao.set(l * 0.74, 1.12 + bob, 0.18);
        m.position.lerp(alvoMao, Math.min(1, dt * 9));
      }
      for (const p of pontos) {
        const a = t * 0.9 + p.userData.f * Math.PI * 2, r = est === 'senta' ? 0.75 : 1.05;
        p.position.set(Math.cos(a) * r, 1.2 + p.userData.f * 0.8 + Math.sin(t * 1.3 + p.userData.f * 6) * 0.12, Math.sin(a) * r);
        p.rotation.y = a * 2;
      }
      chao.material.opacity = 0.22 + 0.12 * s.brilho;
    },
  };
}
