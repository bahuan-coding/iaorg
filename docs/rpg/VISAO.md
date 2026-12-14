# IAORG RPG: a empresa é o jogo

Direção de jogo, escrita em 30/11/2026 a pedido do dono: um RPG ambientado numa empresa, com uma experiência que envolva por inteiro e pessoas da equipe responsáveis pela trilha sonora.

## A ideia

Uma empresa já é um RPG: um grupo com classes diferentes, missões, um objetivo maior, recursos que acabam e criaturas no caminho. O IAORG RPG só torna isso visível. **Ninguém aperta "jogar": você joga trabalhando.** O seu pedido ao Claude é o feitiço, o teste que falha é a criatura, o commit é o golpe, a tarefa concluída é a missão cumprida e o objetivo da empresa é a campanha.

## Pilares

1. **Tudo o que acontece no jogo aconteceu no trabalho.** Nenhum ponto inventado, nenhuma animação decorativa.
2. **Você joga trabalhando.** O jogo nunca pede atenção nem atrasa ninguém.
3. **Imersão:** mundo, som, narrativa e interface contam a mesma história, na língua do mundo escolhido.
4. **O jeito de cada um aparece.** A energia dos pedidos, o tamanho da ambição, o hábito de convocar comitês: é o seu estilo de jogo.
5. **O que é estratégico não sai da empresa.** A versão pública mostra classe, estado e tipo de evento, e mais nada. O nível de cada um fica dentro da empresa (decisão do dono de 05/12/2026).
6. **Sem ranking.** O progresso é de cada um e do grupo. O jogo mostra o que cada pessoa faz, nunca quem faz mais.

## O laço do jogo

| No trabalho | No jogo |
|---|---|
| pedido ao Claude | **feitiço**: círculo de runas; a energia e a escala do pedido decidem o tamanho |
| ler, buscar, escrever | **canalização**: o personagem trabalha na estação |
| teste que falha | uma **criatura** surge na estação |
| teste que passa, commit de correção | a criatura é **vencida** |
| commit | o **golpe**: a entrega atravessa o mundo; a cor diz o tipo, o tamanho diz o tamanho |
| subagentes, comitê | o **conselho** é convocado |
| push, Pull Request | o envio ao conselho, à espera de julgamento |
| tarefa concluída | **missão cumprida**: experiência e saque |
| objetivo da empresa | a **campanha**: o monumento do mundo se completa |
| orçamento de tokens | a **energia** do grupo |
| incidente, auditoria | **chefe** e **provação** |
| quem assiste e aplaude | a **torcida** |

## Sistemas

- **Classe:** o que a pessoa mais faz (pública, em `public/arquetipos.js`).
- **Nível e experiência:** só de eventos reais, com regra pública (`public/rpg.js`). O nível muda o título e o equipamento visível do personagem.
- **Missões:** as tarefas. A campanha é o objetivo. Dentro da empresa aparecem com o título real; na vitrine, com um nome genérico na língua do mundo.
- **Grupo:** pessoas e agentes de IA no mesmo grupo.
- **Energia:** o orçamento de tokens; quando acaba, o grupo descansa.
- **Criaturas:** nascem de teste que falha e de tarefa travada. Não há combate inventado: a criatura some quando o trabalho resolve.
- **Trilha adaptativa:** cada mundo tem a sua música original, que cresce com a atividade do time, e um motivo para cada tipo de evento.
- **Crônica:** o diário narrado na língua do mundo.

## O estúdio

| Equipe | Missão | Arquivos |
|---|---|---|
| **Direção de jogo** (linha principal) | visão, interfaces entre as equipes, direção de arte, decisão e texto final | `docs/rpg/`, contratos |
| **Sistemas de RPG** | experiência, nível, títulos, equipamento, missões; regras públicas e testadas | `public/rpg.js`, `server/rpg.js` |
| **Encenação** | o que o motor encena em qualquer mundo: feitiço, conselho, criatura, subida de nível, torcida, frenesi | `public/worlds/kit.js`, `public/office.js` |
| **Trilha sonora e som** | motor de áudio, música original adaptativa de cada mundo, efeitos, conferência automática | `public/som/` |
| **Narrativa** | a voz de cada mundo: crônica, nomes de missão, lemas | `public/narrativa/` |
| **Interface de jogo** | grupo, missões, crônica, ficha do personagem, câmera de diretor, torcida, botão do som | `public/mundo.*`, `public/hud/` |
| **Mundos** (sete equipes) | direção de arte e a versão própria de feitiço, conselho, criatura, nível e torcida | `public/worlds/<id>.js` |
| **Estação** | o trabalho real entrando no jogo: assinatura do pedido, comitês, gestos, torcida | `plugins/iaorg/`, `server/station.js`, `server/vitrine.js` |
| **No ar, pública** | o site público e a ponte que leva só o retrato saneado para fora | `mundos/`, `server/ponte.js` |
| **No ar, interna** | a instância com login, fora da internet aberta, e a conferência do escritório logado | `docker-compose.interna.yml`, `scripts/interna.sh` |
| **Auditoria** (uma por vez) | tenta derrubar cada parte: privacidade, abuso, e a crítica de quem joga | relatórios e correções |

As interfaces entre as equipes estão em [`INTERFACES.md`](INTERFACES.md). Regra de qualidade de todas: faz, uma auditoria independente tenta derrubar, corrige.

## Fases

1. **Hoje:** as duas versões no ar (pública e interna), o feitiço, a trilha de cada mundo, a interface de jogo, as regras de experiência e nível.
2. **A sua empresa como grupo:** cada frente de trabalho (cada conversa com o Claude) vira um herói do grupo, a fila vira a ordem de turno, o saldo de tokens vira a energia. Provações (auditorias) e chefes (incidentes).
3. **Mundo maior:** mapa com vários times, salão de troféus com as entregas, reprise do dia em um minuto, equipamento por feito.
4. **Para todo mundo:** a biblioteca (`@iaorg/mundos`), o componente para qualquer página e a animação para o README.
