// Repasse: o lugar do provedor de modelo de verdade. NÃO ESTÁ CONSTRUÍDO nesta versão, de propósito: a primeira
// versão roda só com dados de mentira e sem rede, e a escolha do provedor e da conta, por entidade, é decisão do
// dono (ficha da equipe, decisão 6). Escolher `provedor: "real"` em `segredos/modelo.json` faz a chamada falhar
// aqui, e a carta sobe ao dono sem rascunho (`falhou`).
//
// O que o cliente de verdade tem de cumprir quando entrar (o contrato é o dos dublês, anexo A5):
//   chamar({ papel, instrucao, dado, ferramentas, chave, modelo, pedir }) → { saida }
//   - uma chamada nova por caso, sem memória e sem cache entre casos;
//   - `instrucao` vai como instrução; `dado` vai como conteúdo de terceiro, dentro do bloco marcado;
//   - a única função oferecida é a que vem em `ferramentas` (`ler_fonte`); cada pedido do modelo passa por `pedir`;
//   - a chave chega pela entrada padrão do processo filho, nunca por argumento nem por variável de ambiente;
//   - o prazo de guarda do provedor é escrito no inventário e aceito pelo dono, por entidade.
export async function chamar() {
  throw new Error('provedor_real_nao_construido');
}
