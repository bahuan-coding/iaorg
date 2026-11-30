// Mundo de referência: pequeno de propósito, mas usa todos os ganchos do contrato (docs/mundos/CONTRATO.md).
// Copie este arquivo para começar um mundo novo. Não aparece na lista: abre só com /mundo.html?mundo=_modelo.
import { fosco, aceso, puro, caixa, cilindro, cone, esfera, cristal, disco, em, grupo, muitos, placa, tocha, semente, Particulas, Efeitos, descartarGrupo, THREE } from './kit.js';

const COR = { chao: '#6f8266', pedra: '#6d6f73', madeira: '#7a5537', chama: '#ffb347', farol: '#7fe0ff' };
// Uma cor por tipo de commit: é o que dá significado ao efeito (quem assiste aprende a ler as cores).
const COMMIT = { feat: '#b79cff', fix: '#5fe0a0', refactor: '#ff9a4d', perf: '#52d6e8', test: '#7fb2ff', docs: '#f0d48a', chore: '#e08064' };

export default {
  id: '_modelo',
  nome: 'Acampamento (modelo)',
  resumo: 'Mundo de referência do contrato.',
  ambiente: {
    ceu: '#1a2233',
    nevoa: { cor: '#1a2233', perto: 95, longe: 260 },
    sol: { cor: '#dfe6ff', forca: 1.5, pos: [-20, 45, 25] },
    hemisferio: { ceu: '#b9c8f0', chao: '#3a4034', forca: 1.15 },
    preenchimento: { cor: '#ffb070', forca: 0.35 },
    exposicao: 1.1,
  },

  criar({ planta, reduzido }) {
    const g = grupo();
    const fx = new Efeitos(g, { reduzido });
    const vivos = []; // tudo que precisa de atualizar(agora) todo quadro
    const r = semente(11);

    // ----- chão e cenário em volta -----
    const piso = em(caixa(46, 0.4, 32, fosco(COR.chao)), 0, -0.2, 0);
    piso.castShadow = false;
    g.add(piso);
    g.add(em(disco(70, fosco('#232b22'), 40), 0, -0.45, 0)); // terreno além do piso
    // pedras ao fundo e à esquerda (lados em que coisa alta não tapa ninguém)
    const pedras = [];
    for (let i = 0; i < 40; i++) {
      const fundo = i % 2 === 0;
      pedras.push({ x: fundo ? -30 + r() * 60 : -26 - r() * 14, z: fundo ? -18 - r() * 14 : -18 + r() * 34, y: 0.8, s: 1.2 + r() * 3.2, ry: r() * 6, cor: r() > 0.5 ? '#5d6066' : '#74777c' });
    }
    g.add(muitos(new THREE.DodecahedronGeometry(1, 0), fosco('#ffffff'), pedras));

    // ----- farol do objetivo: o monumento que mostra o progresso da empresa -----
    const farol = grupo(em(cilindro(1.1, 1.5, 5, fosco(COR.pedra), 6), 0, 2.5, 0));
    const chamaFarol = em(cristal(0.9, 2.6, aceso(COR.farol, 2)), 0, 6.6, 0);
    farol.add(chamaFarol);
    const titulo = placa(9, 1.4, { cor: '#eaf6ff' });
    farol.add(em(titulo.malha, 0, 9, 0, Math.PI / 4)); // placas sempre viradas para a câmera (giro de 45°)
    em(farol, planta.telao.x, 0, -19);
    g.add(farol);
    const topoFarol = new THREE.Vector3(planta.telao.x, 6.6, -19);
    let progresso = 0;

    // ----- palco e mesas de reunião (mesmas posições da planta) -----
    g.add(em(cilindro(2.2, 2.4, 0.3, fosco(COR.pedra), 10), planta.palco.x, 0.15, planta.palco.z));
    for (const m of planta.reunioes) g.add(em(cilindro(1.05, 0.9, 1.0, fosco(COR.madeira), 10), m.x, 0.5, m.z));

    // ----- descanso: cada ponto da planta ganha algo do mundo -----
    const d = planta.descanso;
    const fogueira = tocha({ altura: 0.3, luz: true, forca: 22, alcance: 12 });
    g.add(em(fogueira.grupo, d.conversa.centro.x, 0, d.conversa.centro.z)); vivos.push(fogueira);
    for (const a of [...d.conversa.assentos, ...d.passatempo.assentos]) g.add(em(cilindro(0.38, 0.42, planta.alturaAssento, fosco(COR.madeira), 8), a.x, planta.alturaAssento / 2, a.z)); // tocos para sentar
    g.add(em(caixa(1, 1.1, 4, fosco(COR.madeira)), d.bebida.balcao.x, 0.55, d.bebida.balcao.z)); // balcão
    g.add(em(caixa(d.duelo.tamanho.x, 0.9, d.duelo.tamanho.z, fosco(COR.pedra)), d.duelo.centro.x, 0.45, d.duelo.centro.z));
    g.add(em(caixa(d.jogo.tamanho.x, 0.8, d.jogo.tamanho.z, fosco(COR.pedra)), d.jogo.centro.x, 0.4, d.jogo.centro.z));

    // ----- ambiente vivo -----
    const vagalumes = new Particulas({ n: 160, cor: '#d8ff9a', tamanho: 0.16, caixa: [-26, 0.4, -20, 26, 7, 18], vel: [0, 0.05, 0], espalha: 0.5, aditivo: true });
    g.add(vagalumes.objeto);

    return {
      grupo: g,

      // Estação de trabalho da i-ésima pessoa. vaga = { mesa: Vector3, assento: Vector3 }.
      estacao(i, vaga) {
        const e = grupo();
        e.add(em(caixa(2.6, 0.12, 1.2, fosco(COR.madeira)), vaga.mesa.x, planta.alturaTampo, vaga.mesa.z)); // tampo
        for (const dx of [-1.15, 1.15]) e.add(em(caixa(0.14, 1, 1, fosco(COR.madeira)), vaga.mesa.x + dx, 0.5, vaga.mesa.z));
        e.add(em(cilindro(0.38, 0.42, planta.alturaAssento, fosco(COR.madeira), 8), vaga.assento.x, planta.alturaAssento / 2, vaga.assento.z)); // assento na altura certa
        // "tela": o motor desenha o trabalho (código, plano, progresso) nesta malha
        const tela = em(new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.6), puro('#101317')), vaga.mesa.x, 1.5, vaga.mesa.z - 0.3);
        e.add(em(caixa(1.2, 0.72, 0.06, fosco(COR.pedra)), vaga.mesa.x, 1.5, vaga.mesa.z - 0.34), tela);
        e.add(em(cristal(0.1, 0.34, aceso(Object.values(COMMIT)[i % 7], 1.4)), vaga.mesa.x + 0.95, 1.25, vaga.mesa.z + 0.2));
        return { grupo: e, tela };
      },

      atualizar(dt, agora) {
        fx.atualizar(dt);
        vagalumes.atualizar(dt, agora);
        for (const v of vivos) v.atualizar(agora);
        chamaFarol.rotation.y += dt * 0.4;
        chamaFarol.scale.setScalar(0.6 + progresso * 0.6 + Math.sin(agora / 600) * 0.03);
      },

      // quem = { id, nome, cor, humano, arquetipo, pos (viva), estacao, assento, sentado, indice, tocar(clip) }
      evento(quem, ev) {
        const mesa = { x: quem.estacao.x, y: 1.5, z: quem.estacao.z };
        switch (ev.tipo) {
          case 'sessao_inicio': fx.coluna(quem.estacao, { cor: COR.farol, altura: 7 }); fx.anel(quem.estacao, { cor: COR.farol }); break;
          case 'sessao_fim': fx.anel(quem.estacao, { cor: '#8f8d86', ate: 2 }); break;
          case 'pedido': case 'pensando': fx.orbitas(() => quem.pos, { cor: '#b79cff', n: 3 }); break;
          case 'lendo': case 'buscando': case 'web': fx.brilho(mesa, { cor: '#f0d48a', raio: 0.4 }); break;
          case 'editando': case 'terminal': case 'agente': fx.estilhacos(mesa, { cor: COR.chama, n: 5, forca: 1.4, tamanho: 0.05 }); break;
          case 'teste': fx.anel(quem.estacao, { cor: ev.ok === false ? '#ff5d4d' : '#5fe0a0', ate: 2.4 }); fx.glifo({ ...mesa, y: 2.3 }, ev.ok === false ? 'falhou' : 'passou', { cor: ev.ok === false ? '#ff5d4d' : '#5fe0a0' }); break;
          case 'commit': {
            // coreografia em três tempos: carrega na mesa → voa até o farol → o farol responde
            const cor = COMMIT[ev.commit?.tipo] || COMMIT.feat, peso = { p: 1, m: 1.6, g: 2.4 }[ev.commit?.tamanho] || 1;
            fx.roteiro([
              [0, () => { fx.orbitas(() => mesa, { cor, n: 3 + Math.round(peso), altura: 0.2, dur: 0.9, raio: 0.6 }); fx.glifo({ ...mesa, y: 2.4 }, ev.commit?.tipo || 'commit', { cor }); }],
              [0.8, () => fx.projetil(mesa, topoFarol, { cor, raio: 0.14 * peso, arco: 5, dur: 1.3, aoChegar: (p) => { fx.estilhacos(p, { cor, n: 8 * peso }); fx.pulsoLuz(p, { cor, forca: 30 * peso }); fx.anel({ x: p.x, z: p.z }, { cor, ate: 3 * peso }); } })],
            ]);
            quem.tocar('Cheering');
            break;
          }
          case 'push': case 'pr': fx.feixe(mesa, topoFarol, { cor: COR.farol, dur: 0.9 }); break;
          case 'tarefa_concluida': fx.coluna(quem.pos, { cor: '#5fe0a0', altura: 6 }); quem.tocar('Cheering'); break;
          case 'tarefa_bloqueada': fx.anel(quem.pos, { cor: '#ff5d4d', ate: 1.8 }); break;
          default: break; // tipo desconhecido: ignore, nunca lance erro
        }
      },

      // o = { titulo, progresso 0..1 } ou null. titulo pode vir vazio (vitrine pública): mostre só o progresso.
      objetivo(o) {
        progresso = Math.max(0, Math.min(1, o?.progresso || 0));
        titulo.escrever(o?.titulo || '', o ? `${Math.round(progresso * 100)}%` : '');
      },

      descartar() { fx.descartar(); vagalumes.descartar(); titulo.descartar(); descartarGrupo(g); },
    };
  },
};

void cone; void esfera; // disponíveis no kit; este modelo não usa
