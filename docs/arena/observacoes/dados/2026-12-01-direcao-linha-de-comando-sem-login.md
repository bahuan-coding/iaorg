# Ficha de observação: a prova real da estação espera o login da linha de comando

- **Tópico:** dados
- **Quem observou:** direção de jogo, ao escrever o roadmap
- **Data e hora:** 01/12/2026, por volta de 00h50

## Tela ou momento

A linha de comando do Claude Code desta máquina, com o comando `claude auth status` (só leitura), e os arquivos do plugin em `plugins/iaorg/`.

## O que se viu

- `claude auth status` diz `"loggedIn": false` e `"authMethod": "none"`.
- Sem login, uma sessão real do Claude Code com o plugin não roda. Por isso a prova de ponta a ponta com uma sessão de verdade nunca foi feita.
- O que já foi provado, em 30/11: o simulador da estação com commits de verdade (dez eventos, todos aceitos) e três pessoas ao vivo pela API; e o validador oficial do plugin aprova o plugin e reconhece os sete hooks (registro em `docs/chegada/RETOMAR.md`).
- O plugin está na versão 0.2.0, com hooks para `SessionStart`, `UserPromptSubmit`, `PostToolUse`, `PostToolUseFailure`, `SubagentStart`, `Stop` e `SessionEnd`. Não há hook para o fim do subagente.
- A skill `/iaorg:estacao` aceita `ligar`, `desligar`, `nivel` e `estado`. Ainda não aceita o gesto.
- `scripts/test-station.mjs` passa.

## Prova

- Saída de `claude auth status`, em 01/12/2026: `"loggedIn": false`.
- `plugins/iaorg/.claude-plugin/plugin.json`: `"version": "0.2.0"`.
- `plugins/iaorg/hooks/hooks.json`: as sete chaves de evento.
- `plugins/iaorg/skills/estacao/SKILL.md`: `argument-hint: "ligar | desligar | nivel <presenca|atividade|detalhe> | estado"`.
- `node scripts/test-station.mjs`: passa.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| [`equipes/dados.md`](../../equipes/dados.md) | 2. O dado é verdadeiro | sem nota | a conferência com uma hora de trabalho real ainda não pôde ser feita |
| [`equipes/dados.md`](../../equipes/dados.md) | 9. A primeira vez | sem nota | ninguém ligou a estação numa sessão real; só o simulador |

É um impedimento, não um defeito de entrega: por isso não há nota.

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | O dono entra com a conta na linha de comando desta máquina, uma vez. Só ele pode fazer. | `AR-BASE-031` |
| 2 | Enquanto isso não acontece, provar com o hook de git puro, que não depende do login. | `AR-DADO-030` |
| 3 | Acrescentar o fim do subagente aos hooks e o gesto à skill. | `AR-DADO-006`, `AR-JEIT-016` |
