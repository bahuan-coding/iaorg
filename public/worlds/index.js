// Registro dos mundos. Cada mundo é um módulo carregado só quando escolhido (o escritório-padrão não paga por eles).
// Para criar um mundo novo: copie _modelo.js, siga docs/mundos/CONTRATO.md e acrescente uma linha aqui.
export const MUNDOS = [
  { id: 'escritorio', nome: 'Escritório', resumo: 'O canteiro de obra na cobertura: o escritório original do IAORG.' },
  { id: 'cidadela-de-gelo', nome: 'Cidadela de Gelo', resumo: 'Uma fortaleza no topo de uma geleira, onde cada entrega acende o farol do norte.' },
  { id: 'biblioteca-arcana', nome: 'Biblioteca Arcana', resumo: 'A biblioteca de uma escola de magia: cada commit vira uma página do Grande Tomo.' },
  { id: 'catedral-das-cinzas', nome: 'Catedral das Cinzas', resumo: 'Um santuário gótico sobre o abismo, com forja, relíquias e brasas.' },
  { id: 'arena-das-tres-rotas', nome: 'Arena das Três Rotas', resumo: 'Um campo de batalha de três rotas e um rio: o time empurra a onda até o núcleo.' },
  { id: 'ilhas-de-artilharia', nome: 'Ilhas de Artilharia', resumo: 'Ilhas flutuantes, vento e canhões: cada commit é um disparo em arco.' },
  { id: 'salao-da-montanha', nome: 'Salão da Montanha', resumo: 'O grande salão escavado na rocha, com a forja acesa e o mapa da jornada.' },
  { id: 'posto-orbital', nome: 'Posto Orbital', resumo: 'Uma base avançada em órbita: módulos, drones e o reator que o time alimenta.' },
];
const ARQUIVOS = new Set(MUNDOS.map((m) => m.id).filter((id) => id !== 'escritorio'));
const cache = new Map();
/** Carrega a definição de um mundo pelo id. `_modelo` é o mundo de referência (não aparece na lista). */
export function carregarMundo(id) {
  if (id !== '_modelo' && !ARQUIVOS.has(id)) return Promise.reject(new Error(`Mundo desconhecido: ${id}`));
  if (!cache.has(id)) cache.set(id, import(`./${id}.js`).then((m) => m.default).catch((e) => { cache.delete(id); throw e; }));
  return cache.get(id);
}
