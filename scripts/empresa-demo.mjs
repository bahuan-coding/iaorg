// Empresa de demonstração, sem Keycloak: 6 pessoas, 3 agentes de IA, um token pessoal por pessoa e a vitrine
// ligada. Serve para ver a estação ao vivo e a vitrine sem montar login (scripts/simular-estacao.mjs usa os tokens).
//
// Uso: DATA_DIR=/tmp/iaorg-demo APP_SECRET=dev node scripts/empresa-demo.mjs
// Rodar de novo recria a empresa do zero (os tokens antigos deixam de valer). Nada é gravado fora de DATA_DIR.
if (!process.env.DATA_DIR) {
  console.error('Defina DATA_DIR (a pasta de dados da demonstração), por exemplo: DATA_DIR=/tmp/iaorg-demo');
  process.exit(1);
}
// Importa só depois de conferir DATA_DIR: companies.js cria a pasta de dados no momento do import.
const { createCompany } = await import('../server/companies.js');
const { createToken } = await import('../server/tokens.js');

const ID = 'empresa-demo';
const store = createCompany(ID, 'Oficina Demo');
Object.assign(store.company, {
  segment: 'Software', description: 'Empresa de demonstração do IAORG (dados fictícios).', onboardingStep: 'done',
});
store.company.settings.vitrine = { ligada: true, slug: 'demo', mundo: 'arena-das-tres-rotas', nomes: 'classe', objetivoPublico: 'Lançar a versão 2' };

const pessoas = [
  { id: 'dono', name: 'Ana Souza', role: 'Fundadora', appRole: 'owner', color: '#c4673a' },
  { id: 'bruno', name: 'Bruno Lima', role: 'Backend', appRole: 'admin', color: '#2e5e8c' },
  { id: 'carla', name: 'Carla Dias', role: 'Frontend', appRole: 'member', color: '#8a3b5c' },
  { id: 'davi', name: 'Davi Rocha', role: 'Dados', appRole: 'member', color: '#2d7f7a' },
  { id: 'elisa', name: 'Elisa Prado', role: 'Qualidade', appRole: 'member', color: '#6b5b1f' },
  { id: 'fabio', name: 'Fábio Nunes', role: 'Infraestrutura', appRole: 'member', color: '#5b4b8a' },
];
for (const p of pessoas) {
  store.state.agents.push({
    id: p.id, kind: 'human', userSub: `demo-${p.id}`, email: `${p.id}@demo.invalid`, appRole: p.appRole,
    name: p.name, role: p.role, title: p.role, color: p.color, reportsTo: p.id === 'dono' ? null : 'dono', prompt: '',
  });
}
const agentes = [
  { id: 'revisor', name: 'Revisor', role: 'Revisão de código', color: '#3b3c39' },
  { id: 'documentador', name: 'Documentador', role: 'Documentação', color: '#9c5a1a' },
  { id: 'atendente', name: 'Atendente', role: 'Atendimento', color: '#4f6b2a' },
];
for (const a of agentes) {
  store.state.agents.push({ id: a.id, kind: 'ai', name: a.name, role: a.role, title: a.role, color: a.color, reportsTo: 'dono', prompt: `Você cuida de ${a.role.toLowerCase()} na empresa de demonstração.` });
}

const tokens = {};
for (const p of pessoas) tokens[p.id] = createToken(store, store.getAgent(p.id), { name: 'Claude Code (demonstração)', level: 'read' }).token;
store.saveNow();

console.log(JSON.stringify({ empresa: ID, dataDir: process.env.DATA_DIR, vitrine: '/v/demo', tokens }, null, 2));
