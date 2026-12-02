# Voto: `som`, rodada `1`

- **Data e hora:** 01/12/2026, 21h42 (conferida com `date`)
- **Quem votou:** quem construiu (pré-voto). Três papéis: autor de música adaptativa, criador de efeitos por síntese, programador de áudio. A mediana fica abaixo de 9,5: a rodada termina aqui.
- **O que foi julgado:** `AR-SOM-001` a `AR-SOM-021` e a trilha de `AR-NARR-020`, mais os motivos das nossas ações (direção de 01/12/2026, 21h20). Estado: pasta de trabalho às 21h40, sobre o commit `c76d771`.
- **Régua usada:** `docs/arena/equipes/som.md`, seção "Régua do voto"
- **O que o júri recebeu:** nada ainda (pré-voto). Caminhos para o júri: `docs/arena/SOM.md`, `scripts/test-som.mjs`, `/hd/home/obra/iaorg-apoio/som/r1/` (WAVs, `medidas-video.json`, `medidas-previas.json`, `testes-som.txt`, o vídeo com som e a cópia leve).
- **Modelo e formato do júri:** um agente com os quatro olhos da régua, quando a direção chamar.

**Ninguém ouviu.** Nenhum dos três papéis ouviu um único segundo desta trilha: tudo abaixo é medida de máquina. O ouvido é do dono do produto, e a prova humana está pendente em todo critério que depende de ouvir. Por isso nenhum desses critérios passa de 9.

## Notas por critério

| Critério | Autor de música | Efeitos | Programador | Prova (caminho) e o que se mediu |
|---|---|---|---|---|
| 1. Identidade | 8 | 8 | 8 | `SOM.md` seção 2 e `som/r1/tema.wav`: o tema existe, com quatro seções e o respiro; reconhecer em dez segundos é prova humana, não feita |
| 2. Não cansa | 9 | 9 | 9 | `testes-som.txt`, teste 6: em 60 min nenhuma janela de 8 compassos volta igual; a de 4 volta uma vez, a 32,5 min. Prova humana pendente |
| 3. Adaptação | 9 | 9 | 9 | teste 4: cada troca cai no tempo ou no compasso, as batidas na mesma amostra da tela; rampas agora em curva suave. Se soa sem tranco: não ouvido |
| 4. Motivos | 8,5 | 8,5 | 8,5 | teste 7: 65 sons, nenhum par com a mesma assinatura; cada tipo de ação tem o seu (teste 11b). O agente sem contexto ligando oito de dez: não feito. O dono de olhos fechados: não feito |
| 5. Mixagem | 8,5 | 8,5 | 8 | `medidas-video.json`: 0 amostras cortadas, −15,1 LUFS e −1,5 dBTP no vídeo; 0 estalos pela medida 2, mas a medida 2 pega só 52% dos cortes secos (`SOM.md` seção 7). O nível ao vivo da página (alvo −20 LUFS, pico −3) não foi medido |
| 6. Prioridade | 9 | 9 | 9 | teste 5: partida de 10 min, 22 raros, nenhum cortado; frequentes de −30 a −44 LUFS. Se os frequentes incomodam: não ouvido |
| 7. Espaço | 9 | 9 | 9 | `espaco.js` e o registro do motor (`registro-do-motor.json`): panorama e distância pela câmera, piso por prioridade; nosso lado em dórico, o deles em frígio |
| 8. Originalidade | 8,5 | 8,5 | 8,5 | `SOM.md` seção 8: de onde veio cada ideia; a conferência de ouvido contra obras existentes não foi feita |
| 9. Liga, desliga e pausa | 8,5 | 8,5 | 8,5 | teste 10: num navegador de mentira, nada antes do toque, pausa com a aba escondida, lembra a escolha. Na página real não roda: `main.js` ainda não importa o som |
| 10. Custo | 8 | 8 | 8 | teste 5: 2,7% de um núcleo no modo leve, nesta máquina. O aparelho fraco não foi medido |
| 11. Ninguém depende do som | 9,5 | 9,5 | 9,5 | cada som tem um lance que a tela mostra; as ações têm a sua frase (`partida/texto.js`); nenhuma informação existe só no som |

## Nota de cada olho

Média dos critérios arredondada para baixo em meio ponto; com algum critério abaixo de 9, a nota é a desse critério.

| Olho | Papel | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|---|
| 1 | autor de música adaptativa | 8 | 60 min sem trecho igual e as trocas no compasso, medidos | ninguém ouviu o tema |
| 2 | criador de efeitos por síntese | 8 | 65 sons separados por assinatura, inclusive os 16 tipos de ação | o reconhecimento de olhos fechados não foi feito |
| 3 | programador de áudio | 8 | 48 testes; o motor do navegador dá as mesmas amostras do motor medido | o som não está ligado na página; nível ao vivo e aparelho fraco sem medida |

## Resultado

- **Mediana:** 8
- **Menor voto:** 8
- **Aprovado ou reprovado:** reprovado no pré-voto (abaixo de 9,5). A rodada termina aqui.

## As três correções que mais sobem a nota

1. **Ligar o som na página e medir no Chrome real** (critérios 5, 9 e 10): a equipe do elenco importa `som/index.js` em `main.js`; a nossa equipe mede, pelo `scripts/foto-arena.mjs` com fila, o nível ao vivo (−20 LUFS, pico −3), a pausa com a aba escondida e o custo com a CPU limitada.
2. **A sessão de escuta do dono** (critérios 1, 2, 4 e 8): dez minutos da trilha, os dez sons de lance em ordem sorteada (metade de ações) e a pergunta "qual é este?"; a nota sobe só com o que ele acertar.
3. **Uma trilha de vídeo com as nossas ações em contexto, e a música reagindo a elas** (critérios 3 e 4, e a direção de 21h20): uma gravação nova com lances `acao`; o júri que reprova abre a tensão, a ordem do dono abre espaço na música.

## Pedidos a outras equipes

- **Elenco:** importar `public/arena/som/index.js` em `main.js` (com o botão de som na barra) e nos dar a vez na fila do navegador para medir.
- **Partida e dados:** uma partida de demonstração com lances `acao`, para a trilha das ações em contexto.
- **Roteiro:** a cena de cada ação (quais mudam a música e como), antes da rodada 2.
