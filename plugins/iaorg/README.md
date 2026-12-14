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
| `/iaorg:estacao gesto <comemorar\|acenar\|pensar\|forjar>` | O personagem faz o gesto (sai em qualquer nível) |

- **O que sai:** no nível `presenca`, só que a estação está ligada, se você está ativo ou parado, e o gesto que você pedir. No nível `atividade` (padrão), também o tipo de atividade, o commit (tipo, tamanho, arquivos e linhas), a assinatura de cada pedido (energia, escala, intenção e rajada, calculadas na máquina; o texto não sai), quantos subagentes começaram no último minuto e, uma vez por dia por repositório, a contagem de commits por tipo dos últimos 90 dias. No nível `detalhe`, também o foco do pedido (até três temas de uma lista fixa) e o nome do repositório, que só ficam dentro da empresa e nunca aparecem na vitrine pública.
- **Quem ligou numa versão anterior:** continua ligado, mas a assinatura, o paralelo e o gesto só saem depois de um aceite novo: rode `/iaorg:estacao ligar` de novo. A versão 0.4.0 manda menos que a 0.3.0 (o `detalhe` deixou de mandar o assunto do commit) e não pede outro aceite.
- **O que nunca sai:** o texto dos seus pedidos, o assunto e a mensagem dos commits, o conteúdo e o nome dos arquivos, a saída dos comandos, caminhos completos e variáveis de ambiente.
- Os hooks rodam em segundo plano, desistem da rede em 2 segundos e nunca atrasam nem quebram a sua sessão. O contrato completo está em [docs/estacao/CONTRATO.md](../../docs/estacao/CONTRATO.md).
