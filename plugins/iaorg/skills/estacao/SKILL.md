---
name: estacao
description: Liga, desliga, muda o nível, faz um gesto ou mostra o estado da estação ao vivo do IAORG (o personagem da pessoa trabalha junto no escritório 3D enquanto ela usa o Claude Code). Use quando a pessoa disser /iaorg:estacao, "ligar a estação", "desligar a estação", "mudar o nível da estação", pedir um gesto do personagem (comemorar, acenar, pensar, forjar) ou perguntar se a estação está ligada.
argument-hint: "ligar | desligar | nivel <presenca|atividade|detalhe> | gesto <comemorar|acenar|pensar|forjar> | estado"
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
| `gesto <comemorar\|acenar\|pensar\|forjar>` | `node "${CLAUDE_PLUGIN_ROOT}/hooks/estacao.mjs" --gesto=<nome> --dados="${CLAUDE_PLUGIN_DATA}"` |
| `estado` ou sem argumento | `node "${CLAUDE_PLUGIN_ROOT}/hooks/estacao.mjs" --estado --dados="${CLAUDE_PLUGIN_DATA}"` |

Depois, explique em três linhas, com estas palavras:

1. **O que sai:** que a estação está ligada, se você está ativo ou parado, e o gesto que você pedir. A partir do nível `atividade`, também o tipo de atividade (lendo, escrevendo, testando e se o teste passou, commit com tipo, tamanho, número de arquivos e de linhas), a assinatura de cada pedido (energia, escala, intenção e rajada, calculadas aqui; o texto não sai), quantos subagentes começaram no último minuto e, uma vez por dia em cada repositório, quantos commits seus de cada tipo houve nos últimos 90 dias. No nível `detalhe`, também o foco do pedido (até três temas de uma lista fixa, nunca palavras do pedido), o assunto do commit e o nome do repositório, que só vão para o IAORG da empresa, nunca para a vitrine. Se a empresa ligar a vitrine pública, ela pode mostrar a sua classe (ou o seu primeiro nome, se a empresa escolher), o seu nível, o tipo de cada evento e os gestos, com a assinatura sem o foco, o paralelo e o tipo e o tamanho de cada commit; para não aparecer, desmarque "Aparecer na vitrine pública da empresa" na Minha mesa do IAORG.
2. **O que não sai, em nível nenhum:** o texto dos seus pedidos ao Claude, o conteúdo e o nome dos arquivos, a saída dos comandos e variáveis de ambiente. De caminho, só o nome do repositório, no nível `detalhe`; nesse nível, o assunto do commit (o primeiro parágrafo da mensagem: as linhas até a primeira linha em branco, juntas numa só) sai como foi escrito, até 120 caracteres.
3. **Como parar:** `/iaorg:estacao desligar` aqui. "Pausar a estação" na Minha mesa do IAORG faz o IAORG recusar e descartar os eventos na hora, mas eles ainda saem desta máquina.

Níveis: `presenca` (só ligada, ativa ou parada, e o gesto), `atividade` (padrão) e `detalhe`.

**Aceite novo.** A assinatura de cada pedido (com o foco), o paralelo dos subagentes e o gesto são da versão 0.3.0 do plugin. Quem ligou a estação numa versão anterior continua ligado, no mesmo nível, mas essas três coisas só saem depois de um aceite novo, que a pessoa dá rodando `/iaorg:estacao ligar` com esta versão (escolher o nível com `/iaorg:estacao nivel <nível>` também vale). Se a saída do comando trouxer a linha "Aceite novo: falta", explique à pessoa, com as três linhas acima, o que passaria a sair, e pergunte se ela quer ligar de novo. Rode o `ligar` só se ela pedir: nunca dê o aceite por ela. Sem o aceite, o comando `gesto` não manda nada e diz por quê.

A linha "Último envio ao IAORG" mostra o que aconteceu no último evento que o hook mandou (os hooks usam o endereço e o token do plugin; este comando, em geral, não os vê). Se ela disser "sem endereço ou token", "token inválido ou revogado" ou "sem resposta do IAORG", use a skill `/iaorg:conectar`. Se disser "endereço recusado", o endereço do plugin usa `http://` fora desta máquina: a estação só manda para `https://` (ou `http://` em localhost); troque o endereço com `/plugin configure iaorg@iaorg`. Se disser "recusado", a estação está pausada na Minha mesa do IAORG ou desligada na empresa. Nunca peça o token na conversa.
