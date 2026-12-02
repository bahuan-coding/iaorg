# Ficha: as nossas ações viram lances (partida, rodada 6)

- **Tópico:** partida
- **Quem observou:** a equipe da partida (designer de sistemas, engenheiro de regras, engenheiro de testes e roteirista), lendo as próprias medidas
- **Data e hora:** 01/12/2026, das 21h25 às 21h55 (-03, conferidas com `date`)

## Tela ou momento

Por comando, sem navegador e sem servidor (provas em `/hd/home/obra/iaorg-apoio/partida/r6/`, abaixo `R6/`):

- `node R6/assinaturas.mjs <pasta>`: o sha256 do estado e dos lances de 47 gravações (versões 1, 2 e 3, o git e a demonstração), antes da primeira mudança (`R6/antes/`, 21h29) e depois (`R6/depois/`);
- `node scripts/simular-partida.mjs --cenario=acoes`: a sessão simulada contada pelas nossas ações (`R6/10-acoes.txt`, e na versão 4, `R6/11-acoes-v4.txt`);
- a gravação real da outra equipe (pasta local, fora do git), tocada com o motor novo: quantas ações entram, quantas a porta recusa e a densidade (`R6/20-…`, `R6/22-…`; as frases, com nomes, ficam só em `R6/21-…`).

## O que se viu

- **Os dezesseis tipos entram como lance `acao`**, com `acao` igual ao tipo, os campos conferidos na ordem do contrato, `quem`, `causa` e a `rota` da frente. Nenhuma ação vira onda, tropa, herói ou dano; a única mecânica do jogo que nasce de uma ação é a torre que cai quando o júri fecha aprovado.
- **A porta das ações recusa texto livre em todo campo de todo tipo** (o teste põe uma frase, um objeto e uma lista com frase em cada um dos campos dos dezesseis tipos), campo que o tipo não tem, `quem` com espaço ou arroba, código com ponto, barra ou nome interno do JavaScript. A recusa vem antes de o relógio andar e não gasta o `seq`; o motivo nunca repete o texto recusado.
- **A colisão de nomes resolvida:** `teste` já era evento de trabalho (`ok`, com tropas). A bateria é ação só quando traz `passou` ou `falhou`; `teste { ok }` segue com tropas, e os dois juntos são recusados. `incidente` segue com o Guardião.
- **As ações não mexem no jogo de fundo.** Com ações enfiadas entre os envelopes da partida curta e de um dia simulado (seq renumerado, frentes novas antes de qualquer projeto), os lances de jogo saem iguais, um a um, fora a causa. Para isso a rota da frente de uma ação tem conta própria: ela usa a rota do projeto quando ele já existe e nunca ocupa a vaga de um projeto que ainda vai chegar (a primeira versão ocupava; o teste novo pegou).
- **Nada antigo mudou:** as 47 gravações dão o mesmo estado e os mesmos lances, byte a byte; a demonstração dá os mesmos 118 lances nas mesmas horas. O retrato só ganha `acoes` quando houve alguma ação.
- **A gravação real já fala o contrato:** 616 ações em 13 tipos, nenhuma recusada pela porta.
- **O que a gravação real mostra de novo:** as ações chegam em rajada. Num minuto, 14 convocações e 9 capturas (24 ações); em outro, 15 equipes voltando de uma vez. São fatos, e a direção decidiu que o teto de lances por minuto não corta ação; mas 11 minutos da partida real passam de 6 ações. A porta só recusa acima de 120 ações num minuto (ou 40 do mesmo tipo), e a gravação real nunca chega perto.

## Prova

- `R6/02-test-partida.txt`: 112 testes com nome (11 novos, "ações: …"), a propriedade com 363.188 lances em 10.000 sequências das versões 2, 3 e 4 (agora com os dezesseis tipos de ação, às vezes com texto livre), 69 defeitos plantados (20 novos, das ações), todos pegos.
- `R6/05-assinaturas-diff.txt` vazio; `R6/antes/demonstracao-lances.json` e `R6/depois/demonstracao-lances.json` iguais.
- `R6/20-nossa-partida-acoes.txt`: aceitas por tipo, recusadas `{}`; `R6/22-nossa-partida-densidade.txt`: na versão 3, 1.088 lances, 616 ações, no máximo 24 ações num minuto, 11 minutos com mais de 6 ações.
- `R6/10-acoes.txt`: os dezesseis tipos, a primeira vez de cada um com a linha que explica, o júri aprovado derrubando a torre de fora da rota da frente.
