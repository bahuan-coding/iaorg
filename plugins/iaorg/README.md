# Plugin IAORG para o Claude Code

Conecta o Claude Code ao seu IAORG por MCP e ensina o Claude a operar a empresa: contratar agentes, criar e acompanhar tarefas, ler conversas, revisar aprovações e configurar rotinas.

## Instalar

```bash
claude plugin marketplace add leandrolima123/iaorg
```

Numa sessão do Claude Code, rode `/plugin install iaorg@iaorg` e informe:
- **Endereço do IAORG:** por exemplo, `http://localhost:3000`.
- **Token:** crie em **Ajustes → Acesso por IA (MCP)**. Ele fica guardado no cofre de credenciais do sistema.

## O que vem no plugin

| Componente | O que faz |
|---|---|
| Servidor MCP `iaorg` | As ferramentas do IAORG (`empresa_resumo`, `tarefa_criar`, `agente_contratar`…), limitadas pelo nível do token |
| Skill `iaorg` | Como operar a empresa: por onde começar, receitas e o que pede confirmação |
| Skill `/iaorg:conectar` | Passo a passo para conectar e diagnosticar a conexão |
| Skill `/iaorg:estacao` e hooks | A estação ao vivo (desligada até você ligar; veja abaixo) |

Detalhes das ferramentas e dos níveis de token no [README do projeto](../../README.md#acesso-por-ia-servidor-mcp).

## Estação ao vivo

Com a estação ligada, o seu personagem no escritório 3D trabalha no mesmo ritmo que você: lê, escreve, roda testes e faz commit. Ela começa **desligada** e vale só para a máquina onde foi ligada.

| Comando | O que faz |
|---|---|
| `/iaorg:estacao ligar` | Liga (nível `atividade`) |
| `/iaorg:estacao nivel detalhe` | Muda o nível: `presenca`, `atividade` ou `detalhe` |
| `/iaorg:estacao desligar` | Desliga |
| `/iaorg:estacao estado` | Mostra se está ligada e em que nível |

- **O que sai:** o tipo de atividade e, no commit, o tipo e o tamanho. No nível `detalhe`, também o assunto do commit, o nome do repositório e o nome do arquivo, que só aparecem dentro da empresa e nunca na vitrine pública.
- **O que nunca sai:** o texto dos seus pedidos, o conteúdo dos arquivos, a saída dos comandos, caminhos completos e variáveis de ambiente.
- Os hooks rodam em segundo plano, desistem da rede em 2 segundos e nunca atrasam nem quebram a sua sessão. O contrato completo está em [docs/estacao/CONTRATO.md](../../docs/estacao/CONTRATO.md).
