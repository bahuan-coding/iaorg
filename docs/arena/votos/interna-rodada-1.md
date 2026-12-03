# Voto: `interna`, rodada `1` (primeira entrada: de pé, cópia e volta, ponta a ponta com o usuário de teste)

- **Data e hora:** 03/12/2026, 00h04 (conferida com `date`)
- **Quem votou:** quem construiu (pré-voto). Os três papéis de quem constrói (infraestrutura, testes de ponta a ponta, integração do aplicativo) e a roteirista, que constrói junto e vota. A mediana fica abaixo de 9,5: a rodada termina aqui.
- **O que foi julgado:** `AR-INTE-001` a `AR-INTE-006` e `AR-INTE-008` a `AR-INTE-012`, com o `AR-INTE-002` em contagem e o `AR-INTE-007` pronto para a direção gravar. Arquivos: `docker-compose.interna.yml`, `scripts/interna.sh`, `scripts/foto-interna.mjs`, `docs/arena/INTERNA.md` (pasta de trabalho, 03/12 00h04). No ar: o commit `91c0531`, o último do ramo, servido da cópia limpa.
- **Régua usada:** `docs/arena/equipes/interna.md`, seção "Régua do voto"
- **O que o júri recebeu:** nada ainda (pré-voto). Caminhos: `/hd/home/obra/iaorg-apoio/interna/r1/` (saídas numeradas, com data e hora; o índice é `LEIA.md`) e `/hd/home/obra/iaorg-apoio/fotos/interna/r1/` (fotos), fora do repositório.
- **Modelo e formato do júri:** um agente com os quatro olhos da régua, quando a direção chamar.

**O dono ainda não entrou.** Tudo abaixo foi feito com um usuário de teste e uma empresa de teste. Nenhum dado real do dono existe na instância.

## Notas por critério

| Critério | Infraestrutura | Ponta a ponta | Integração | Roteirista | Prova (caminho) e o que se viu |
|---|---|---|---|---|---|
| 1. De pé de verdade | 8 | 8 | 8 | 8 | `r1/16-depois-do-reinicio.txt` e a saída de `estado` no fim: `/healthz` dá `{"ok":true}`, os três `healthy`, nenhuma falha seguida, nenhum reinício, o commit no ar é o último do ramo. A máquina reiniciou às 23h26 e os três voltaram sozinhos. As 24 horas contam desde 02/12 23h26min42s: ainda não passaram |
| 2. Só nesta máquina | 9 | 9 | 9 | 9 | `r1/06-exposicao.txt` e `r1/17-exposicao-depois-do-reinicio.txt`: só `127.0.0.1:3900` e `127.0.0.1:8981`; o IP da rede local, `[::1]` e um contêiner vizinho na rede do Docker não conectam. Outra máquina de verdade não foi usada |
| 3. Ponta a ponta | 7 | 7 | 7 | 7 | fotos `r1/01` a `r1/16` e `r1/estacao-2` a `estacao-4`: login, cadastro em seis passos, token em Ajustes, o simulador com 10 eventos aceitos e 11 chegando ao escritório aberto, o herói na Minha mesa, na Atividade e no diário, o mundo trocado para a Arena das Três Rotas e o commit chegando como clarão no portão; nenhum erro de console. Só quem construiu refez. A marcha da onda não sai na foto (1,4 quadro por segundo por software, `r1/28-quadros-por-segundo.txt`). A página da Arena, logada, toca a partida simulada |
| 4. O trabalho real aparece certo | 4 | 4 | 3 | 3 | os commits, testes e a classe da pessoa de teste aparecem certos no escritório, na Minha mesa e no diário (`estacao-4/14-minha-mesa-estacao.png`, `estacao-4/15-diario.png`). O trabalho real não está ligado (falta a conta do dono) e a Arena não tem fonte interna: objetivo, frentes e marcos não aparecem em lugar nenhum |
| 5. Nada interno sai | 8 | 8 | 8 | 8 | `r1/20-vigia-rede-10min.txt`: dez minutos, com dois roteiros da estação no meio, nenhuma conexão dos três contêineres para fora; as capturas logadas não chamam fora; nada do trabalho real no repositório. Mas a raiz, sem sessão, abre a página de apresentação do produto com uma etiqueta de anúncios de terceiros (`r1/24-pagina-unica.txt`), e Ajustes sugere instalar o plugin baixando da internet |
| 6. Um comando para cada coisa | 9,5 | 9,5 | 9,5 | 9,5 | `r1/01` a `r1/05` e `r1/07` a `r1/10`: `subir`, `parar`, `atualizar`, `estado` e `copia`, um comando cada, conferidos na principal e numa instância nova, do zero, apagada no fim |
| 7. Cópia e volta | 9,5 | 9,5 | 9,5 | 9,5 | `r1/18-copia-com-dados.txt` e `r1/19-ensaio-volta-com-dados.txt`: a cópia com dados restaurada numa instância de teste deu o banco igual ao dump linha por linha, 3 de 3 arquivos iguais pelo sha256, o mesmo usuário e as mesmas 3 leituras do app; sem sessão, 401. Poucos dados: um usuário e uma empresa |
| 8. Respeito ao que é dos outros | 9,5 | 9,5 | 9,5 | 9,5 | nenhuma linha do aplicativo base mudou nesta entrada; os sete testes antigos passam (`r1/29-sete-testes-antigos.txt`; o da oficina com as variáveis que o CI define); portas 3000, 8080 e 8081 e os outros contêineres intocados; nenhuma imagem construída (disco do Docker abaixo de 10 GB livres) |
| 9. A primeira vez | 6 | 6 | 6 | 6 | `docs/arena/INTERNA.md` existe, em passos curtos, e cada comando dele foi conferido. Ninguém seguiu o documento do zero; a instalação do plugin depende do login do dono no Claude Code e não foi feita; a Arena que ele encontra é a de demonstração |
| 10. Papéis | 5 | 5 | 5 | 5 | só "sem sessão": `/api/me` dá 401 (`r1/19-ensaio-volta-com-dados.txt`) e as fotos `r1/18` a `r1/21`. Dono, administrador e membro não foram testados |
| 11. Segredos | 9,5 | 9,5 | 9,5 | 9,5 | `r1/30-busca-de-segredos-final.txt`: zero linhas com a senha de teste, o token de teste ou os cinco segredos do `.env` nos registros dos contêineres, nos registros da equipe, no repositório, na cópia limpa e na transcrição; nenhum commit levou arquivo de segredo; os três arquivos de segredo com permissão 600 e ignorados pelo git; o token sai apagado das fotos |
| 12. Roteiro | 5 | 5 | 5 | 4 | o escritório mostra a ação da pessoa de teste com nome e hora (o diário: o commit de correção, às 23h53 e 23h56) e nenhum texto de pedido sai do simulador. A página da Arena não mostra a nossa ação: toca a partida simulada. O motor da Arena, com os 11 eventos guardados, dá 6 eventos com lance e 5 absorvidos pelas regras de densidade (`r1/23-arena-motor-com-os-eventos-ao-vivo.txt`) |

## Nota de cada olho

Média dos critérios arredondada para baixo em meio ponto; com algum critério abaixo de 9, a nota é a do menor.

| Olho | Papel | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|---|
| 1 | engenheiro de infraestrutura | 4 | a volta da cópia numa instância de teste, com a impressão digital igual | a Arena logada não lê nada da empresa |
| 2 | engenheiro de testes de ponta a ponta | 4 | o simulador com 10 eventos aceitos e 11 chegando ao navegador, quatro vezes | ninguém que não construiu refez o caminho |
| 3 | engenheiro de integração do aplicativo | 3 | o mundo do escritório trocado em Ajustes e o commit chegando ao vivo | a página da Arena não tem entrada nem fonte interna |
| 4 | roteirista da Arena | 3 | a ação da pessoa de teste no diário, com nome e hora, sem texto de pedido | o dono abriria a Arena e veria a partida de demonstração |

## Resultado

- **Mediana:** 3,5
- **Menor voto:** 3
- **Aprovado ou reprovado:** reprovado no pré-voto; a rodada termina aqui.

## As três correções que mais sobem a nota

1. **A fonte interna da Arena** (`AR-DADO-025`, `AR-DADO-026` e `AR-INTE-013`): a página logada lendo os eventos da empresa. Sobe os critérios 3, 4, 9 e 12. A prova de que os eventos chegam ao navegador já existe (`estacao-4/eventos-ao-vivo.json`).
2. **Os papéis e a entrada sem rastreador** (critérios 5 e 10): o teste com dono, administrador e membro, e a raiz sem sessão levando ao login na interna, sem a página de apresentação.
3. **A conta do dono e um dia de trabalho real** (`AR-INTE-017`, critérios 4 e 9): ele cria a conta, liga a estação pelo plugin da cópia limpa e trabalha; a conferência compara a tela com o que aconteceu.

## Votos cruzados

Nenhum chamado ainda. `dados` vota o `AR-INTE-011`, `testes` o `AR-INTE-009` e `acervo` o `AR-INTE-012`.

## Para o dono conferir (prova humana)

| Item | O que falta testar | A prova de máquina que ficou no lugar |
|---|---|---|
| `AR-INTE-012` | seguir `INTERNA.md` do zero e chegar à Arena logado | cada comando do documento conferido; fotos do cadastro e da tela de criar conta |
| `AR-INTE-017` | criar a própria conta e entrar | a tela de criar conta em português (`r1/21-criar-conta-sem-sessao-pt.png`) |
| estação real | instalar o plugin da cópia limpa e ligar a estação no Claude Code | o simulador, com o hook da cópia limpa, contra a interna |

## Para o roadmap

- O aceite do `AR-INTE-011` pede "os dez visíveis como lances", e as regras de densidade da partida absorvem cinco dos onze eventos de uma sessão curta (o herói já está ali, ocioso sem invocações). Um dos dois muda: o aceite ou a regra.
- O `AR-INTE-002` só fecha em 03/12 às 23h26min42s, se nada recriar os contêineres. Gravar o `AR-INTE-007` e rodar `atualizar` recria o app e recomeça a contagem dele.
