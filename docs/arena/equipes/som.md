# Equipe da trilha e do som

Quatro papéis, quem constrói: autor de música adaptativa para jogos, criador de efeitos sonoros por síntese e programador de áudio (Web Audio API) e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: Opus.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md), [`LEIA.md`](LEIA.md), [`../INTERFACES.md`](../INTERFACES.md) (a lista de lances), a fase [`../roadmap/10-trilha-e-som.md`](../roadmap/10-trilha-e-som.md) e o tópico "som" de [`../ACERVO.md`](../ACERVO.md). A trilha tem que aguentar uma sessão longa: quem deixa a Arena aberta o dia inteiro não pode querer desligar o som.

**Seus arquivos:** `public/arena/som/**`, `scripts/ouvir-arena.mjs` e `docs/arena/SOM.md`. Herdado da fila antiga, pela metade e não gravado: `public/som/**` (o motor, com 410 linhas, e a teoria musical, com 61). Não edite mais nada. Pode ler: os arquivos do motor na raiz de `public/arena/` (`aoLance`, a câmera), `public/arena/partida/` (os lances e o retrato), `public/arena/diretor/` (as marcas de corte da reprise, se existirem) e `scripts/foto-arena.mjs` (como dirigir o Chrome sem tela; reaproveite em `ouvir-arena`).

## Entregue: a trilha da Arena e o som de cada lance

Itens `AR-SOM-001` a `AR-SOM-021`, e a trilha de `AR-NARR-020`. A matéria-prima herdada está em `AR-BASE-015`.

1. **O motor de áudio** em `public/arena/som/`, sem nenhum arquivo de som: síntese, agendador com antecedência, reverberação por código, compressor e limitador. Aproveite o que serve de `public/som/` e diga o que sai. Leve por padrão; no modo pesado, mais vozes e reverberação melhor.
2. **Começa desligado.** Liga com um clique, pausa com a aba escondida, lembra a escolha.
3. **O tema da Arena**, original: tom, modo, andamento, instrumentos e pelo menos quatro seções.
4. **Dois lados na música:** o nosso tema e o do lado adversário, misturados conforme o lugar da câmera e o estado da partida.
5. **Cinco estados adaptativos:** calmaria, marcha, confronto, Guardião e vitória. As camadas entram no compasso. A instrumentação muda com o dia e a noite. Com a mana baixa, a música afina.
6. **Tema da vitória e tema da trégua.**
7. **Um motivo curto por lance**, na escala da trilha: os sete tipos de onda, tropas adversárias, abate, habilidade (cresce com a energia e a escala), suprema, invocação, torre com dano, torre caindo, Guardião, mensageiro, fogos, nível, sequência e aplauso. Os lances frequentes ficam mudos ou quase.
8. **Posição e prioridade:** o que está à esquerda soa à esquerda; o que está fora da tela soa baixo; o lance raro nunca é cortado; a música abaixa quando o narrador anuncia.
9. **A trilha da reprise:** segue as marcas de corte do roteiro.
10. **`scripts/ouvir-arena.mjs <estado> [--segundos=60] [--saida=arquivo.wav]`:** toca uma sequência fixa de lances fora do tempo real, no Chrome sem tela; mede pico, volume médio, amostras cortadas, silêncio e centro do espectro; grava o WAV; sai com erro se cortar ou ficar mudo.
11. **`docs/arena/SOM.md`:** a ficha do tema e de cada motivo (lance, notas, de onde veio a ideia), o parecer de originalidade e a tabela das medidas.

## Regras

- **Tudo original.** Não cite, não imite e não parafraseie melodia, progressão característica ou timbre que seja assinatura de obra existente.
- Nenhum arquivo de som, amostra ou instrumento de terceiros.
- Nada toca antes do clique. Pausa com a aba escondida.
- Volume confortável: pico até −3 dBFS e volume médio perto de −20 dBFS.
- Ninguém depende do som: tudo o que o som diz, a tela também diz.
- Módulo `public/arena/som/index.js` com `instalar(arena)`. Sem a pasta, a Arena segue funcionando, muda.

## Conferência

O navegador não toca sem um clique: confira pelo script, fora do tempo real. A cada rodada:

- Rode `ouvir-arena` nos cinco estados e na sequência de todos os motivos. Ponha a tabela de medidas em `docs/arena/SOM.md`.
- Guarde um WAV de 60 s de cada estado em `/hd/home/obra/iaorg-apoio/som/r<rodada>/` (fora do repositório).
- **Analise o que mediu, como o mixador:** algum pico perto do teto? algum estado muito mais alto que outro? a queda de torre se destaca do fundo? Como o ouvinte de sessão longa: leia a estrutura do tema e procure o laço que cansa (a mesma frase voltando igual a cada poucos compassos).
- Rode uma partida simulada de dez minutos pelo script e confira que nenhum lance raro foi cortado pelo teto de vozes.
- Meça o custo de CPU do áudio.
- **Pelo menos cinco rodadas.**

Diga na resposta final, com todas as letras, o que só um ouvido humano pode conferir e não foi conferido.

## Quem vota: o júri do head de Trilha e som

Modelo: Fable. Recebe os caminhos, as medidas, os WAVs e esta régua.

| Olho | O que ele julga |
|---|---|
| **Compositor** (preside) | o tema, as seções, a adaptação, a originalidade |
| **Desenhista de som** | os motivos: se cada lance tem um som que é dele |
| **Mixador** | níveis, espaço, prioridade, nada cortando |
| **Ouvinte de sessão longa** | se cansa, se irrita, se dá para trabalhar com isso ligado |

Votos cruzados: `desempenho` (`AR-SOM-020`), `interface` (`AR-SOM-002`), `acesso` (`AR-SOM-021`), `reprise` (`AR-SOM-011`), `testes` (`AR-SOM-003`) e `acervo` (`AR-SOM-016`).

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | Identidade | em dez segundos se reconhece o tema da Arena, e ele combina com o mapa | música bem feita, que serviria para qualquer cenário |
| 2 | Não cansa | em sessenta minutos gerados fora do tempo real, a medida não acha o mesmo trecho voltando igual além do limite que a equipe escreveu em `SOM.md` na primeira rodada; há pelo menos quatro seções, com variação e respiro. (prova humana pendente: o dono ouve na sessão privada) | agradável por dez minutos; depois se percebe a repetição |
| 3 | Adaptação | os cinco estados se reconhecem e a passagem entre eles cai no compasso, sem tranco | os estados existem, mas a troca é brusca ou quase não se nota |
| 4 | Motivos | os motivos se separam por medida (duração, altura e timbre: nenhum par com a mesma assinatura), e um agente sem contexto, lendo só a medida de cada som, liga oito de dez ao lance certo. (prova humana pendente: de olhos fechados, o dono acerta oito de dez) | os motivos existem, mas vários se confundem |
| 5 | Mixagem | nenhuma amostra cortada; pico e volume médio dentro do alvo em todos os estados; nada embola | dentro do alvo na média, com picos perto do teto ou um estado muito mais alto |
| 6 | Prioridade | os lances frequentes quase não se ouvem; a queda de torre e a suprema sempre se ouvem inteiras | numa partida cheia, um lance raro é cortado ou os frequentes incomodam |
| 7 | Espaço | o som acompanha a posição na tela e a distância; os dois lados têm cor própria na música | há posição, mas sem distância; ou os dois lados soam iguais |
| 8 | Originalidade | o parecer mostra de onde veio cada ideia; nada lembra obra existente | um trecho lembra algo conhecido e precisa ser refeito |
| 9 | Liga, desliga e pausa | nada toca sem clique; pausa com a aba escondida; lembra a escolha | funciona, mas volta ligado ou continua tocando com a aba escondida |
| 10 | Custo | o áudio cabe no orçamento de CPU do aparelho fraco, com folga | cabe no limite, ou engasga nos picos |
| 11 | Ninguém depende do som | com o som desligado, nenhuma informação se perde | uma informação só existe no som |
| 12 | Roteiro | o som e a trilha acompanham a ação nossa, com cada lance anunciado antes e pago depois; o som da mecânica do gênero nunca cobre o da ação nossa; nenhuma informação do roteiro só existe no som | o som é bom, mas o lance do gênero soa mais forte que a ação nossa que o causou |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua a tabela de medidas, a ficha do tema em cinco linhas, a lista dos motivos com o lance de cada um, os caminhos dos WAVs e o que não pôde ser conferido sem ouvido humano. O pré-voto é dos três papéis, na régua acima.
