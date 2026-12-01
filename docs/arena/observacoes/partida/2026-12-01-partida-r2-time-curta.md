# Ficha de observação: o time, a partida curta e o dia comprimido (partida, rodada 2)

- **Tópico:** partida
- **Quem observou:** equipe de partida e sistemas (veterano; analista de dados no histórico do git)
- **Data e hora:** 2026-12-01, tarde (-03)

## Tela ou momento

`--cenario=mes --dia=3 --de=16:30 --ate=16:40` (o time dos três), `--cenario=curta` (dez minutos de tempo de verdade), o dia comprimido e `--cenario=git --com-hash`.

## O que se viu

- **Torres uma por vez:** na partida curta o 1º marco derruba quatro torres às 17:54:20, :28, :36 e :44, de fora para dentro; no fim, 18:01:10 a 18:02:22, as torres de dentro, as duas do Núcleo e então o Núcleo, 8 s entre uma e outra. Antes caíam no mesmo segundo.
- **Escolha na hora da queda:** na primeira versão desta rodada a torre era escolhida quando o marco chegava; uma tarefa que rachou a torre do meio de baixo 4 s antes da quarta queda não mudou qual caiu (caiu a do meio do meio). Corrigido: escolhe-se na hora da queda; o teste "quedas" planta esse caso.
- **Ruído:** "a torre … racha: vida 10%" duas vezes seguidas na mesma torre. Corrigido no texto: "fica por um fio (10%): só o marco a derruba".
- **Falso:** "o Guardião é vencido (auditoria), 0 herói(s) na cova". Corrigido no texto: "o Guardião se recolhe à cova (auditoria fechada, sem herói na arena)".
- **Classe:** "entra na arena: Baluarte, nível 6" e "h-agente agora é Baluarte". O `id` `guardiao` não aparece mais no texto; o teste "texto" confere.
- **Histórico do git (analista):** 59 commits, 59 ondas, sem erro. As dez últimas ondas batem com `git log` (2292d3d, 067ae09, ecd1ebd, 48bed26, 8e5a8b7, a26d271 …). Uma onda que junta vários commits leva a causa do primeiro: "onda de criação chega ao cerco ‹d866bdd›" às 12:13, que soa velho para quem lê o hash; é a regra da cadência, não erro.
- **Fica anotado:** o cerco chega a 60 tropas (5 × 12) e as chegadas seguintes dizem "engrossa (5 ondas, 60 tropas)" sem mudar o número. É o teto escrito; a interface pode mostrar só a contagem de commits.

## Prova

- `/hd/home/obra/iaorg-apoio/partida/r2/b-time-dia3-1630.txt`, `/hd/home/obra/iaorg-apoio/partida/r2/b-curta.txt`, `/hd/home/obra/iaorg-apoio/partida/r2/b-dia-comprimido.txt`, `/hd/home/obra/iaorg-apoio/partida/r2/c-historico-git.txt`, `/hd/home/obra/iaorg-apoio/partida/r2/assinatura-*.txt`.

## Nota na régua

| Régua (arquivo da equipe) | Critério | Nota | Por quê |
|---|---|---|---|
| `docs/arena/equipes/partida.md` | 5. A língua do gênero | 9,5 | torres de fora para dentro, uma por vez; o Núcleo por último; o Guardião só no rio |
| `docs/arena/equipes/partida.md` | 7. Determinismo | 10 | o dia comprimido duas vezes e a gravação da partida curta tocada duas vezes dão o mesmo sha256; Tóquio igual a São Paulo |

## O que subir

| # | Correção | Item do roadmap |
|---|---|---|
| 1 | O push real da estação no lugar do deduzido no histórico do git | AR-DADO (pedido) |
