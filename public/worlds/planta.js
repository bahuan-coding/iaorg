// Planta fixa do piso, igual em todos os mundos: o motor (office.js) já sabe andar, sentar e se reunir
// nestes pontos. Um mundo veste estes lugares e cria o cenário em volta; não muda as coordenadas.
// Eixos: x cresce para a direita, z cresce para a frente (em direção à câmera), y é a altura.
// A câmera é isométrica e olha de (+34, +34, +34) para a origem: o FUNDO da cena é z < -16 e x < -23.
export const PLANTA = {
  piso: { x0: -23, x1: 23, z0: -16, z1: 16 }, // 46 x 32; os personagens andam em y = 0
  // Só o fundo (z < -16) e a esquerda (x < -23) podem ter coisa alta. Na frente (z > 16) e na direita
  // (x > 23), nada acima de 1,2 de altura dentro de 12 unidades do piso, senão tapa os personagens.
  alturaMaxFrente: 1.2,
  // Estações de trabalho: 4 colunas; a i-ésima pessoa senta em assento(i), olhando para -z (para a mesa).
  estacao(i) {
    const col = i % 4, lin = Math.floor(i / 4);
    const x = -19 + col * 4.4, z = -12.5 + lin * 3.8;
    return { mesa: { x, y: 0, z }, assento: { x, y: 0, z: z + 1.05 } };
  },
  alturaAssento: 0.64, // onde o quadril encaixa quando o personagem senta
  alturaTampo: 1.0, // onde as mãos alcançam
  corredor: { z: 5 }, // faixa livre por onde todos atravessam: nada no chão entre z = 4.2 e z = 5.8
  palco: { x: 5, z: -6.5 }, // quem reporta fica em (5, -4.9) olhando para +z; o painel fica atrás, em z = -8.7
  telao: { x: 15, y: 2.75, z: -15.6, largura: 8, altura: 4.5 }, // parede do fundo
  reunioes: [{ x: 8, z: 3.5 }, { x: 15, z: 3.5 }, { x: 11.5, z: 10 }, { x: 18, z: 10 }], // mesas redondas, raio 1,05; as pessoas ficam em pé a 1,6
  // Descanso: os personagens livres vão a estes pontos. Vista cada um com algo do seu mundo.
  descanso: {
    conversa: { centro: { x: -10.5, z: 10.5 }, assentos: [{ x: -11.16, z: 12.65 }, { x: -9.84, z: 12.65 }, { x: -9.84, z: 8.35 }, { x: -11.16, z: 8.35 }] }, // sentados, dois de cada lado, olhando para o centro
    passatempo: { assentos: [{ x: -18.75, z: 9.84 }, { x: -18.75, z: 11.16 }], olhaPara: { x: -22.3, z: 10.5 } }, // sentados lado a lado, olhando para a parede esquerda
    bebida: { em_pe: [{ x: -19.35, z: 2.3 }, { x: -19.35, z: 3.7 }], balcao: { x: -20.5, z: 3 } }, // em pé, com uma caneca, de frente para o balcão
    duelo: { centro: { x: 11.5, z: -11 }, em_pe: [{ x: 9.35, z: -11 }, { x: 13.65, z: -11.5 }], tamanho: { x: 3.4, z: 1.9 } }, // dois em pé, um de cada lado de uma mesa
    jogo: { centro: { x: 17.5, z: -5 }, em_pe: [{ x: 15.55, z: -5 }, { x: 19.45, z: -5 }], tamanho: { x: 2.8, z: 1.5 } }, // idem
  },
  // Áreas livres para cenário grande, sem ninguém andando: além do piso, em qualquer direção e altura
  // (respeitando alturaMaxFrente), e a faixa do fundo entre z = -16 e z = -15.2.
};
