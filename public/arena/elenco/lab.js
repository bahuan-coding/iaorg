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
  if (lab === 'acoes' && pecas.acoes) {
    // (rodada 1 das ações) cada ação do núcleo sozinha, para as fotos e para o júri: ?lab=acoes&acao=balcao|voz|
    // veredito|quadro|chamado|obra|retorno|nota|pessoas (com ?fonte=nossa e ?t= de um instante em que o dono e a
    // direção estão na arena). A partida fica congelada (main.js: ?lab=acoes congela); as cenas são lances de
    // laboratório, marcados no canto, que repetem a cada ciclo. Os números são de exemplo, como os da gravação.
    const A = pecas.acoes, L = A.LUGAR, qs = new URLSearchParams(location.search), qual = qs.get('acao') || 'pessoas';
    const marca = document.createElement('div'); marca.className = 'acao-marca vivo'; marca.style.top = '108px'; marca.textContent = `laboratório · ${qual}`; document.body.appendChild(marca);
    const H = pecas.herois, lider = H?.lider?.(), dir = [...(H?.herois.keys() || [])].find((id) => H.direcaoE(id));
    const por = (id, x, z) => { const h = H?.herois.get(id); if (h) { h.on = null; h.x = x; h.z = z; } };
    const topo = { x: L.mirante.x + 0.6, z: L.mirante.z + 0.9 };
    // o dono no Mirante e a direção na Praça desde o primeiro quadro (sem a caminhada de quem pula para o meio)
    const posicionar = () => { por(lider, topo.x, topo.z); por(dir, L.direcao.x, L.direcao.z); };
    posicionar();
    // (com ?cam= na foto das pessoas, quem fotografa escolhe o enquadramento: o laboratório não mexe)
    const cam = (x, z, zoom, folga = 0) => { if (!(qual === 'pessoas' && qs.has('cam'))) arena.camera.irPara(x, z, zoom, true, folga); };
    const acao = (o) => A.encenar({ tipo: 'acao', em: 0, ...o });
    const ofB = A.OF.baixo;
    const cenas = {
      // as três pessoas de perto: o dono no Mirante, a direção ao lado dele; a convocadora no Círculo; a estrategista na mesa
      pessoas: { ciclo: 99, passos: [[0, () => { por(dir, topo.x + 1.8, topo.z - 0.4); H?.mandar(dir, { x: topo.x + 1.8, z: topo.z - 0.4, seg: 999, rumo: -0.4 }); cam(topo.x - 2.2, topo.z + 3.6, 11); }]] },
      balcao: { ciclo: 6, passos: [[0, () => cam(L.balcao.x + 0.2, L.balcao.z - 1.2, 15)], [0.3, () => A.encenarBalcao()]] },
      voz: { ciclo: 9, passos: [[0, () => cam(topo.x + 1.5, topo.z - 0.6, 9)], [0.4, () => acao({ acao: 'ordem', quem: lider, forca: 0.8, tamanho: 'longa', intencao: 'lancar' })], [1.6, () => cam(L.direcao.x + 0.2, L.direcao.z - 4.2, 6)]] },
      veredito: { ciclo: 10, passos: [[0, () => { cam(topo.x + 1.2, topo.z - 0.8, 9.5); A.lab.ROLO.oficina = 'baixo'; acao({ acao: 'entrega', id: 'lab', formato: 'video' }); }], [2.0, () => acao({ acao: 'reacao', quem: lider, veredito: 'pede_mais', forca: 0.3 })], [3.4, () => cam(L.escada.x + 1.5, L.escada.z1 - 1.2, 8)]] },
      quadro: { ciclo: 9, passos: [[0, () => cam(L.quadro.x - 1.1, L.quadro.z - 0.9, 9.5)], [0.3, () => acao({ acao: 'plano', quem: dir, fase: 'abre', passos: 7 })], [2.2, () => acao({ acao: 'plano', quem: dir, fase: 'passo', passos: 7, passo: 2 })], [3.4, () => acao({ acao: 'plano', quem: dir, fase: 'passo', passos: 7, passo: 4 })], [5.5, () => acao({ acao: 'plano', quem: dir, fase: 'abre', passos: 10 })]] },
      chamado: { ciclo: 14, passos: [[0, () => { por(dir, L.circulo.x + 4, L.circulo.z - 3); cam(L.circulo.x + 0.8, L.circulo.z - 1.2, 8.5); }], [0.2, () => { acao({ acao: 'convocacao', quem: dir, equipe: 'mapa-38', frente: 'cima', rota: 'cima', papeis: 5, modelo: 'opus', oficio: 'codigo' }); acao({ acao: 'convocacao', quem: dir, equipe: 'medicao-39', frente: 'cima', rota: 'cima', papeis: 1, modelo: 'opus', oficio: 'medida' }); }]] },
      obra: { ciclo: 30, passos: [[0, () => { cam(ofB.x, ofB.z - 0.8, 8); for (const [eq, of, n] of [['elenco-46', 'codigo', 4], ['elenco-47', 'fotos', 3]]) { const E = A.lab.esquadroes; acao({ acao: 'convocacao', quem: dir, equipe: eq, frente: 'baixo', rota: 'baixo', papeis: n, oficio: of }); const e = E.at(-1); if (e) { e.estado = 'trabalha'; e.espera = 1; e.alfa = 1; e.s = e.total; } } A.lab.LINHAS.length = 0; A.lab.explicadas.add('convocacao'); A.lab.explicar('obra', A.lab.LINHA.obra()); }]] },
      retorno: { ciclo: 14, passos: [[0, () => { cam(L.direcao.x + 1.8, L.direcao.z + 0.4, 11); const N = A.lab.novoEsquadrao; A.lab.explicadas.add('convocacao'); A.lab.explicadas.add('obra');
          // uma equipe que entregou chega com o baú lacrado; outra, que caiu, vira pedra onde está
          const e1 = N({ equipe: 'mapa-41', frente: 'cima', rota: 'cima', papeis: 5, oficio: 'codigo' }, { estado: 'trabalha' }); e1.espera = 1; e1.alfa = 1; e1.dest = 'lab'; e1.caminho = [{ x: L.direcao.x + 8, z: L.direcao.z + 3.2 }]; e1.total = 0;
          const e2 = N({ equipe: 'partida-44', frente: 'meio', rota: 'meio', papeis: 3, oficio: 'codigo' }, { estado: 'trabalha' }); e2.espera = 1; e2.alfa = 1; e2.dest = 'lab'; e2.caminho = [{ x: L.direcao.x + 4.2, z: L.direcao.z - 1.2 }]; e2.total = 0; }],
        [0.2, () => { acao({ acao: 'equipe_volta', equipe: 'mapa-41', frente: 'cima', rota: 'cima', resultado: 'entregou', nota: 9, oficio: 'codigo' }); const e = A.lab.esquadroes.find((x) => x.equipe === 'mapa-41' && x.estado === 'volta'); if (e) { e.caminho = [{ x: L.direcao.x + 8, z: L.direcao.z + 3.2 }, { x: L.direcao.x + 0.9, z: L.direcao.z + 3.6 }]; e.total = 7.1; } }],
        [3.4, () => acao({ acao: 'equipe_volta', equipe: 'partida-44', frente: 'meio', rota: 'meio', resultado: 'caiu', oficio: 'codigo' })]] },
      // o baú da equipe do Mapa com o giz dela (9,15, como na gravação) vai ao Tribunal com o júri
      nota: { ciclo: 13, passos: [[0, () => { cam(-33.5, -42.0, 9); const b = A.lab.novoBau(); A.lab.escreverGiz(b, 9.15); b.pousado = 0; b.obj.position.set(0, -50, 0); }], [0.3, () => acao({ acao: 'juri', fase: 'fecha', equipe: 'juri-mapa-r3', frente: 'cima', rota: 'cima', mediana: 8.5, resultado: 'refaz' })]] },
    };
    // (segunda entrada das ações) de 1.8 a 1.20: acoes2.js. Os números são de exemplo, do tamanho dos da gravação.
    const A2 = pecas.acoes2;
    if (A2) {
      const a2 = (o) => A2.encenar({ tipo: 'acao', em: 0, ...o });
      const T = A2.lab.TRIPE, C = A2.lab.CAMPO, ofC = A.OF.cima, ofM = A.OF.meio;
      const naoFica = (id, x, z, rumo = 0, anim = 'Idle_A', seg = 999) => H?.mandar(id, { x, z, anim, seg, rumo });
      Object.assign(cenas, {
        // 1.8 um drone sobe do Tripé, para, dispara e volta; os outros esperam no ar, de luz apagada, até a vez
        // (a direção ao lado do Tripé, na rota: o cartão da foto chega a ela, e ela olha)
        drone: { fixo: () => [T.cima.x - 1.6, T.cima.z - 2.6, 6.2], ciclo: 13, passos: [[0, () => cam(T.cima.x - 1.6, T.cima.z - 2.6, 6.2)], [0.25, () => { const [x, z] = ofC.L(2.6, 4.4); por(dir, x, z); naoFica(dir, x, z, Math.atan2(T.cima.x - x, T.cima.z - z)); }], [0.3, () => a2({ acao: 'captura', fase: 'tira', frente: 'cima', rota: 'cima', em: 1 })], [0.6, () => a2({ acao: 'captura', fase: 'tira', frente: 'cima', rota: 'cima', em: 2 })], [0.9, () => a2({ acao: 'captura', fase: 'tira', frente: 'cima', rota: 'cima', em: 3 })], [1.2, () => a2({ acao: 'captura', fase: 'tira', frente: 'cima', rota: 'cima', em: 4 })]] },
        // 1.8 drones demais: cinco capturas no mesmo instante saem juntas e piscam fora de compasso (o antes da fila: a
        // placa curta, não a linha "Uma por vez")
        drones: { fixo: () => [T.cima.x - 1.6, T.cima.z - 2.8, 5.6], ciclo: 8, passos: [[0, () => { A2.lab.FILA.antes = true; cam(T.cima.x - 1.6, T.cima.z - 2.8, 5.6); }], [0.3, () => { for (let k = 0; k < 5; k++) a2({ acao: 'captura', fase: 'tira', frente: 'cima', rota: 'cima', em: 7 }); }]] },
        // 1.13 o Conserto, como consequência (a máquina só voltou; o conserto veio depois): antes, quatro fotos saem juntas;
        // depois do conserto, a fila nasce no ar, uma por vez
        fila: { fixo: () => [T.cima.x - 1.6, T.cima.z - 2.6, 6.0], ciclo: 15, passos: [[0, () => { A2.lab.FILA.antes = true; A2.lab.FILA.pendente = false; cam(T.cima.x - 1.6, T.cima.z - 2.6, 6.0); }], [0.3, () => { for (let k = 0; k < 4; k++) a2({ acao: 'captura', fase: 'tira', frente: 'cima', rota: 'cima', em: 30 + k }); }], [4.6, () => { A2.lab.FILA.antes = false; A2.lab.FILA.pendente = true; }], [4.8, () => { for (let k = 0; k < 4; k++) a2({ acao: 'captura', fase: 'tira', frente: 'cima', rota: 'cima', em: 40 + k }); }]] },
        // 1.9 a Régua: 0,86 contra 1 (14% abaixo); a direção diante do instrumento, lendo
        regua: { fixo: () => [ofC.L(4.6, 2.0)[0] + 0.4, ofC.L(4.6, 2.0)[1] - 2.0, 10.5], ciclo: 12, passos: [[0.25, () => { const [x, z] = ofC.L(3.4, 3.9), [rx, rz] = ofC.L(4.6, 2.0); por(dir, x, z); naoFica(dir, x, z, Math.atan2(rx - x, rz - z)); }], [0.3, () => a2({ acao: 'medida', metrica: 'detalhe', valor: 0.86, referencia: 1, unidade: 'n', frente: 'cima', rota: 'cima' })]] },
        // 1.10 o Campo de Provas: dez testes, um falha; depois, 51 de 51
        provas: { fixo: () => [C.meio.px, C.meio.pz + 0.8, 9.5], ciclo: 12, passos: [[0, () => cam(C.meio.px, C.meio.pz + 0.8, 9.5)], [0.3, () => a2({ acao: 'teste', bateria: 'regras', passou: 9, falhou: 1, frente: 'meio', rota: 'meio' })], [5.0, () => { cam(C.meio.px, C.meio.pz + 0.8, 9.5); a2({ acao: 'teste', bateria: 'regras', passou: 51, falhou: 0, frente: 'meio', rota: 'meio' }); }]] },
        // 1.11 os Dois Faróis: a direção ergue as mãos; a luz vai a cada farol, um depois do outro
        // (dois planos: de perto, a direção de mãos no alto e a luz saindo dela; de longe, os dois faróis acendendo, um
        // depois do outro; num plano só, de longe, o gesto dela não se via e o farol do sul ficava sob a legenda)
        // (rodada 2, depois das fotos: o primeiro plano é médio, com a direção à direita e o farol do oeste à esquerda, para a
        // luz que sai dela atravessar o quadro até ele; de perto, a direção de mãos no alto era um clarão sem gesto. O plano
        // aberto desce um pouco para o farol do sul não ficar sob a legenda; os dois com folga, porque a base fica na beira do
        // mapa e o limite da câmera puxava o alvo para o meio)
        farois: { fixo: [[0, -81, 66.5, 3.6, 16], [1.45, -76, 94, 2.0, 16]], ciclo: 9, passos: [[0, () => cam(-81, 66.5, 3.6, 16)], [0.4, () => a2({ acao: 'envio_git', remotos: 2, commits: 3, ok: true })]] },
        // 1.12 a Ampulheta e os Cristais: a areia sobe, a cinta fecha, a conta troca (só o dono troca) e a ampulheta gira
        ampulheta: { fixo: [L.mirante.x + 0.8, L.mirante.z - 1.8, 12], ciclo: 16, passos: [[0, () => { cam(L.mirante.x - 0.6, L.mirante.z - 0.4, 10); A2.contaVista('conta-a', false); A2.contaVista('conta-b', true); a2({ acao: 'energia', janela: 0.15, ritmo: 'solta', conta: 'conta-b' }); }], [1.5, () => a2({ acao: 'energia', janela: 0.41, ritmo: 'segura' })], [5.0, () => a2({ acao: 'energia', janela: 0.65, ritmo: 'segura' })], [8.0, () => a2({ acao: 'troca_de_conta', de: 'conta-b', para: 'conta-c', motivo: 'janela' })], [11.0, () => a2({ acao: 'energia', janela: 0.05, ritmo: 'solta', conta: 'conta-c' })]] },
        // 1.13 o Apagão: o aviso (as lâmpadas piscam), a Fonte seca, a onda apaga, os agentes viram pedra; a volta
        // (uma equipe sai do Círculo na badalada e marcha pela base quando a luz cai: vira pedra no quadro, onde está)
        apagao: { fixo: [-77, 78, 3.8], ciclo: 22, passos: [[0, () => { for (const c of ['captura', 'convocacao', 'obra']) A.lab.explicadas.add(c); acao({ acao: 'convocacao', quem: dir, equipe: 'mapa-41', frente: 'meio', rota: 'meio', papeis: 4, oficio: 'codigo' }); for (const [eq, fr, of, n] of [['elenco-46', 'baixo', 'codigo', 4], ['mapa-40', 'cima', 'fotos', 3]]) { acao({ acao: 'convocacao', quem: dir, equipe: eq, frente: fr, rota: fr, papeis: n, oficio: of }); const e = A.lab.esquadroes.at(-1); if (e) { e.estado = 'trabalha'; e.espera = 1; e.alfa = 1; e.s = e.total; } } for (let k = 0; k < 3; k++) a2({ acao: 'captura', fase: 'tira', frente: 'cima', rota: 'cima', em: 20 + k }); }],
          [1.0, () => A2.avisoApagao()], [4.0, () => { A2.encenar({ tipo: 'guardiao_surge', motivo: 'incidente', em: 0, causa: -1 }); A2.lab.apagao.direcao = true; A2.lab.apagao.placaDirecao = 'caiu'; }], [4.6, () => acao({ acao: 'equipe_volta', equipe: 'elenco-46', frente: 'baixo', rota: 'baixo', resultado: 'caiu', oficio: 'codigo' })],
          [13.0, () => A2.encenar({ tipo: 'guardiao_vencido', motivo: 'incidente', em: 85 * 60000, causa: -2 })]] },
        // 1.14 o Estafeta: da oficina de baixo ao Mirante com o rolo; na segunda corrida, deixa o novo e desce com o anterior
        estafeta: { ciclo: 30, passos: [[0, () => { A.lab.ROLO.oficina = 'baixo'; cam(A.OF.baixo.porta.x - 4, A.OF.baixo.porta.z - 2, 4.2); }], [0.3, () => acao({ acao: 'entrega', id: 'lab-1', formato: 'video' })], [14.0, () => acao({ acao: 'entrega', id: 'lab-2', formato: 'video' })]] },
        // 1.15 o Pombo: chega da borda do mapa, pousa no Quadro; a direção o recebe; ele volta
        pombo: { fixo: [L.quadro.x - 0.2, L.quadro.z - 2.0, 11], ciclo: 10, passos: [[0, () => cam(L.quadro.x - 1.2, L.quadro.z - 0.6, 8)], [0.3, () => a2({ acao: 'recado', natureza: 'aviso' })]] },
        // 1.16 o Portão: aberto (dedução), fechado pela regra (a barra, a fechadura do dono), a do júri com os encaixes; um júri passa
        portao: { fixo: [L.portao.x + 0.3, L.portao.z + 1.6, 10], ciclo: 17, passos: [[0, () => { cam(L.portao.x + 0.3, L.portao.z + 0.6, 9); A2.portao({ estado: 'aberto' }, true); }], [0.4, () => a2({ acao: 'portao', estado: 'aberto', deduzido: true })], [3.5, () => a2({ acao: 'portao', estado: 'fechado' })], [9.0, () => a2({ acao: 'juri', fase: 'fecha', frente: 'cima', rota: 'cima', mediana: 9.5, resultado: 'aprovado', causa: -5 })], [14.0, () => a2({ acao: 'portao', estado: 'aberto' })]] },
        // 1.17 a Carta Selada: cena desenhada, sem dado (o selo diz o estado do repasse)
        carta: { ciclo: 15, passos: [[0.3, () => A2.encenarCarta('cliente')]] },
        // 1.18 o Marco fincado: a pedra com o número ao pé da torre deles; a torre fica de pé
        // (o alvo entre a pedra e a torre: a torre inteira de pé e a pedra com o número no mesmo quadro)
        marco: { fixo: () => { const t2 = arena.planta.TORRES.find((x) => x.id === 'eles-meio-1'); return [t2.pos[0] + 0.7, t2.pos[1] + 2.6, 9.5]; }, ciclo: 8, passos: [[0, () => { const t2 = arena.planta.TORRES.find((x) => x.id === 'eles-meio-1'); cam(t2.pos[0] + 0.7, t2.pos[1] + 2.6, 9.5); for (const m of A2.lab.marcos.splice(0)) m.pedra.parent?.remove(m.pedra); }], [0.4, () => { const env = arena.gravacao?.()?.envelopes?.find((e) => e.ev?.tipo === 'objetivo' && e.ev.cumpridos === 3); A2.fincar({ tipo: 'torre_cai', torre: 'eles-meio-1', causa: env?.seq ?? -3 }); }]] },
        // 1.19 o Rumo (da estrategista, sem hora): as bandeirolas na mesa e os fios de luz nas rotas
        rumo: { ciclo: 16, passos: [[0.3, () => A2.encenarRumo([{ fr: 'cima', f: 0.16 }, { fr: 'meio', f: 0.2 }, { fr: 'baixo', f: 0.13 }])]] },
        // 1.19 a pilha do documento (o roteiro de trabalho da obra, escrito pela direção; não é o Rumo): a direção leva a
        // folha à Mesa e a pousa; a pilha cresce a cada versão, com o número de itens e quem escreveu (a câmera vai com ela)
        pilha: { ciclo: 22, passos: [[0, () => { Object.assign(A2.lab.PILHA, { n: 0, alvo: 0, leva: null }); cam(L.direcao.x, L.direcao.z + 2, 8); }], [0.3, () => A2.lab.pilhaDoc({ itens: 622, escrito_por: 'a direção' })], [12.0, () => A2.lab.pilhaDoc({ itens: 633, escrito_por: 'a direção' })]] },
        // 1.20 o Estudo (da estrategista, sem hora): a lanterna apagada até as ruínas; volta acesa à direção; a oficina acende
        estudo: { ciclo: 34, passos: [[0.3, () => A2.encenarEstudo(true)]] },
        // a direção entra no jogo: passa ao lado do Portão fechado e desce a rota do meio até a travessia
        descida: { ciclo: 40, passos: [[0, () => { A2.portao({ estado: 'fechado' }, true); A2.lab.PORTAO.regraDono = true; A2.lab.ENTRADA.fase = 'antes'; }], [0.5, () => A2.entrarNoJogo()]] },
      });
      void ofM;
    }
    const C0 = cenas[qual] || cenas.pessoas;
    let inicio = arena.relogio.tela + 0.4, feitos = 0;
    arena.aoQuadro(() => {
      const t = arena.relogio.tela - inicio;
      if (t < 0.2 && qual !== 'pessoas') posicionar();
      if (qual === 'pessoas') por(lider, topo.x, topo.z);
      while (feitos < C0.passos.length && t >= C0.passos[feitos][0]) { try { C0.passos[feitos][1](); } catch (e) { console.error(`lab acoes: ${e.stack || e.message}`); } feitos++; }
      if (t > C0.ciclo) { inicio = arena.relogio.tela; feitos = 0; }
      // (segunda entrada) o enquadramento fixo da cena: o laboratório segura a câmera acima de qualquer lance dela
      // (o diretor reavalia a cada 2 s; a cena que acompanha alguém não tem `fixo` e deixa o diretor seguir)
      // (`fixo` também aceita a lista de planos [[t, x, z, zoom], ...]: cada plano novo corta, com prioridade maior)
      let F = typeof C0.fixo === 'function' ? C0.fixo() : C0.fixo, ip = 0;
      if (Array.isArray(F?.[0])) { for (let i = 0; i < F.length; i++) if (t >= F[i][0]) ip = i; F = F[ip].slice(1); }
      if (F && (arena.relogio.tela - (C0.fixoEm ?? -9) > 2 || C0.planoAtual !== ip)) { const corte = C0.planoAtual != null && C0.planoAtual !== ip; C0.fixoEm = arena.relogio.tela; if (C0.planoAtual !== ip) C0.prio = (C0.prio || 9) + 0.01; C0.planoAtual = ip; arena.elencoEvento?.({ x: F[0], z: F[1], zoom: F[2], prioridade: C0.prio || 9, dur: 6, corte, folga: F[3] ?? 0 }); }
      if (qual === 'pessoas') for (const N of A.npcs) { A.lab.mostrarNpc(N); N.olhar = true; }
    });
  }
  if (lab === 'grade') {
    // a grade da nossa base (de 5 em 5), para pousar os lugares das nossas ações sem trombar no que já existe
    const [x0, x1, z0, z1, pa] = (new URLSearchParams(location.search).get('grade') || '-95,-45,45,95,5').split(',').map(Number);
    for (let x = x0; x <= x1; x += pa) for (let z = z0; z <= z1; z += pa) rotulo(`${x},${z}`, x, 0.2, z);
    arena.camera.irPara(cx, cz, zoomLab || 2.4, true);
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
