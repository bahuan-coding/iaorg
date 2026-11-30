---
name: estacao
description: Liga, desliga, muda o nível ou mostra o estado da estação ao vivo do IAORG (o personagem da pessoa trabalha junto no escritório 3D enquanto ela usa o Claude Code). Use quando a pessoa disser /iaorg:estacao, "ligar a estação", "desligar a estação", "mudar o nível da estação" ou perguntar se a estação está ligada.
argument-hint: "ligar | desligar | nivel <presenca|atividade|detalhe> | estado"
---

# Estação ao vivo do IAORG

A estação começa **desligada**. Só a própria pessoa liga, e só nesta máquina.

Rode o comando que corresponde ao pedido (argumentos: `$ARGUMENTS`) e mostre a saída sem mudar nada:

| Pedido | Comando |
|---|---|
| `ligar` | `node "${CLAUDE_PLUGIN_ROOT}/hooks/estacao.mjs" --ligar --dados="${CLAUDE_PLUGIN_DATA}"` |
| `ligar` com nível (ex.: `ligar detalhe`) | `node "${CLAUDE_PLUGIN_ROOT}/hooks/estacao.mjs" --ligar --nivel=detalhe --dados="${CLAUDE_PLUGIN_DATA}"` |
| `desligar` | `node "${CLAUDE_PLUGIN_ROOT}/hooks/estacao.mjs" --desligar --dados="${CLAUDE_PLUGIN_DATA}"` |
| `nivel <presenca\|atividade\|detalhe>` | `node "${CLAUDE_PLUGIN_ROOT}/hooks/estacao.mjs" --nivel=<nível> --dados="${CLAUDE_PLUGIN_DATA}"` |
| `estado` ou sem argumento | `node "${CLAUDE_PLUGIN_ROOT}/hooks/estacao.mjs" --estado --dados="${CLAUDE_PLUGIN_DATA}"` |

Depois, explique em três linhas, com estas palavras:

1. **O que sai:** que a estação está ligada e, conforme o nível, o tipo de atividade (lendo, escrevendo, testando, commit com tipo e tamanho). No nível `detalhe`, também o assunto do commit, o nome do repositório e o nome do arquivo, que só aparecem dentro da empresa.
2. **O que nunca sai, em nível nenhum:** o texto dos seus pedidos ao Claude, o conteúdo dos arquivos, a saída dos comandos, caminhos completos e variáveis de ambiente.
3. **Como parar:** `/iaorg:estacao desligar` aqui, ou "pausar a estação" no IAORG, que para de aceitar os eventos na hora.

Níveis: `presenca` (só ligada, ativa ou parada), `atividade` (padrão) e `detalhe`.

Se a saída disser "sem endereço ou token" ou a estação não aparecer no escritório, use a skill `/iaorg:conectar`: a estação usa o mesmo endereço e o mesmo token do plugin. Nunca peça o token na conversa.
