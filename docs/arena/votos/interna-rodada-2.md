# Voto: `interna`, rodada `2` (segunda entrada: a Arena com sessão, a entrada no aplicativo, os papéis, a tela do time, a campanha interna, a estação, a mana e o dia comparado)

- **Data e hora:** 03/12/2026, 11h38 (conferida com `date`)
- **Quem votou:** quem construiu (pré-voto). Os três papéis de quem constrói (infraestrutura, testes de ponta a ponta, integração do aplicativo) e a roteirista, que constrói junto e vota. A mediana fica abaixo de 9,5: a rodada termina aqui.
- **O que foi julgado:** o Épico C da fase 13 (`AR-INTE-013` a `AR-INTE-016`) e, do Épico D, o que não depende do dono (`AR-INTE-019`, `AR-INTE-022`, `AR-INTE-024` e `AR-INTE-026`). Arquivos: `docker-compose.interna.yml` (a portaria), `scripts/interna.sh` (comandos `campanha` e `mana`), `scripts/foto-interna.mjs` (`--papeis`, `--ouvir`, `--roteiro=arena`), `public/mundos-ui.js`, as linhas da entrada em `public/app.js` e `public/index.html`, e `docs/arena/INTERNA.md` (pasta de trabalho, 03/12 11h38). No ar: o commit `00d51e0`, o último do ramo, servido da cópia limpa, com a portaria na frente e a campanha no volume.
- **Régua usada:** `docs/arena/equipes/interna.md`, seção "Régua do voto"
- **O que o júri recebeu:** nada ainda (pré-voto). Caminhos, fora do repositório: as saídas numeradas de `interna/r2/` (com data e hora; o índice é o `LEIA.md` de lá) e as fotos de `fotos/interna/r2/`, as duas na pasta de apoio da obra.
- **Modelo e formato do júri:** um agente com os quatro olhos da régua, quando a direção chamar.
- **Auditoria:** a auditoria independente pedida pela direção não foi feita por outro agente nesta entrada. Quem construiu fez uma passada de ataque; os achados e o que foi feito estão no fim. Depois, a auditoria independente fechou com 6,5 ([`interna-auditoria-rodada-1.md`](interna-auditoria-rodada-1.md)); o conserto e a nota nova estão na seção "Depois da auditoria", no fim.

**O dono ainda não entrou.** Tudo foi feito com usuários de teste e uma empresa de teste. A campanha é a nossa partida (o trabalho deste repositório), com os nomes reais, presa à empresa de teste.

**Atenção para quem for julgar na instância principal:** os arquivos desta entrada ainda não estão no git. A portaria e a campanha já estão no ar, mas o botão da Arena no escritório e a seção da Arena em Ajustes só aparecem na principal depois que a direção gravar e rodar `scripts/interna.sh atualizar`. Até lá, foram vistos na instância de prova (os arquivos da pasta de trabalho por cima da cópia do ramo).

## Notas por critério

| Critério | Infraestrutura | Ponta a ponta | Integração | Roteirista | Prova (caminho) e o que se viu |
|---|---|---|---|---|---|
| 1. De pé de verdade | 8 | 8 | 8 | 8 | `r2/44` (o `estado` no fim): `/healthz` dá `{"ok":true}`, os quatro serviços (banco, Keycloak, app e portaria) `healthy`, nenhuma falha seguida, nenhum reinício, o commit no ar é o último do ramo. As 24 horas não passaram: banco e Keycloak de pé desde 02/12 23h26, o app desde 03/12 01h26 (`atualizar`, `r2/07`) e a portaria desde 03/12 11h24 (recriada nesta entrada, `r2/39`) |
| 2. Só nesta máquina | 9 | 9 | 9 | 9 | `r2/44`: só `127.0.0.1:3900` e `127.0.0.1:8981`; o app não publica porta (a portaria fala com ele pela rede do projeto). Outra máquina de verdade não foi usada |
| 3. Ponta a ponta | 7 | 7 | 7 | 7 | na prova, o roteiro `arena` (`r2/19`, fotos 21 a 27): o botão no palco, a Arena da empresa, a seção da Arena em Ajustes, a Arena como tela do time, a raiz levando a ela, a volta pela faixa e a escolha desfeita, sem erro de console e sem chamada para fora. Depois da marca da portaria, o roteiro rodou duas vezes (`r2/38a` e `r2/38`): nas duas, o botão saiu certo (leva a `/arena`, "a campanha da empresa"), e nas duas o guardião de memória da máquina (piso de 4 GB de memória disponível) fechou o navegador antes da primeira foto. Na principal, `r2/11`, `r2/12` e `r2/16` (fotos 02 a 05): sem sessão, o login; com sessão, a Arena da empresa; com a Arena como tela do time, o login leva direto a ela. Só quem construiu refez. Na principal, quem seguir o `INTERNA.md` hoje não acha o botão nem a seção (falta gravar e atualizar) |
| 4. O trabalho real aparece certo | 7 | 7 | 7 | 7 | `r2/27` e a ficha do dia (fora do repositório): num dia inteiro (26,4 horas, 1240 envelopes), 60 de 60 commits, 58 de 58 pushes e 1 de 1 publicação batem nos dois sentidos, com a hora a menos de 2 minutos. Na tela, com sessão: os nomes do elenco e o título do objetivo (`r2/12`: 3 nomes no elenco, 3 na tela, o objetivo na tela). Falta o dia do dono nas empresas dele (`AR-INTE-017` e `018`); o CI do nosso ramo não rodou na janela (a conta dele é zero); a ação "envio ao git" vem de uma transcrição só e erra 10 pushes |
| 5. Nada interno sai | 8 | 8 | 8 | 8 | `r2/30` e `r2/41`: dois vigias de 10 minutos, zero destino fora da máquina nos quatro contêineres. Sem sessão, a raiz e as páginas de apresentação (com a etiqueta de anúncios de fora) levam ao login (`r2/10`). A campanha existe só na pasta local e no volume da interna (`r2/26`). Mas a pasta local da Arena, com os nomes reais, sai desta máquina sem cifra por uma rotina de cópia de segurança que não é da interna (conferido só por leitura; o detalhe fica fora do repositório). Não é chamada da instância; é decisão do dono |
| 6. Um comando para cada coisa | 9,5 | 9,5 | 9,5 | 9,5 | `subir`, `parar`, `estado`, `atualizar`, `copia` (rodada 1) e, nesta, `campanha` (`r2/08`, `r2/42`: arquivo por arquivo igual ao da pasta local, pelo sha256, e 401 sem sessão) e `mana` (`r2/14`, `r2/25`, `r2/33`). `estado` mostra a portaria, a campanha e a mana |
| 7. Cópia e volta | 9,5 | 9,5 | 9,5 | 9,5 | `r2/45`: cópia nova, já com a pasta da Arena no volume (a campanha, os ajustes e a empresa dona; a leitura da mana fica fora de propósito), restaurada numa instância de teste: o banco igual ao dump (6130 linhas), os 27 arquivos de dados iguais pelo sha256, os 4 usuários e as 3 leituras do app iguais à impressão digital da hora da cópia, 401 sem sessão; a instância de teste apagada, sem sobra |
| 8. Respeito ao que é dos outros | 9,5 | 9,5 | 9,5 | 9,5 | no aplicativo base, 3 linhas a mais e 1 trocada (`public/app.js` e `public/index.html`); o resto em `public/mundos-ui.js`. Os sete testes antigos passam (`r2/43`). No projeto base, sem portaria, o aplicativo nem pergunta pela Arena (sem 404 no console). Nenhum contêiner, imagem, porta ou volume de outro projeto foi tocado; nenhuma imagem construída |
| 9. A primeira vez | 6 | 6 | 6 | 6 | `docs/arena/INTERNA.md` cobre subir, criar a conta, ligar a estação, ver a Arena, a tela do time, a mana, parar, atualizar e guardar a cópia, e cada comando dele foi conferido. Ninguém seguiu o documento do zero; a conta do dono não existe; a estação de verdade depende do Claude Code dele com o plugin; na principal, o botão só aparece depois de gravar e atualizar |
| 10. Papéis | 9,5 | 9,5 | 9,5 | 9,5 | `r2/10` e `r2/40` (principal, 42 de 42) e `r2/04` e `r2/37` (prova, 41 de 41): dono e administrador veem a campanha; membro só se a empresa liberar, e não muda os ajustes; de fora, 403; sem sessão, 401 ou o login; token de API sozinho, 401; caminhos com `..`, `%2e`, `%5c` e NUL barrados. `r2/29`: métodos, cookie inventado, WebSocket sem sessão e contrabando de pedido barrados. A resposta do app sobre quem pediu fica 5 segundos na memória da portaria: sair ou perder o papel vale em até 5 segundos |
| 11. Segredos | 9,5 | 9,5 | 9,5 | 9,5 | `r2/32` e `r2/46`: nenhuma linha com a senha dos usuários de teste, o token da estação de teste ou os segredos do `.env` nos registros dos contêineres, nos registros da equipe, no repositório, na cópia limpa, no histórico do git e na transcrição; os arquivos de segredo com permissão 600, fora do git. A portaria não recebe segredo: confere a sessão perguntando ao próprio app |
| 12. Roteiro | 7 | 7 | 7 | 7 | com sessão, a Arena toca a nossa partida com os nomes, as nossas ações e o objetivo (`r2/12`, foto 03); nenhum texto de pedido chega ao app, ao volume, aos registros ou ao escritório (`r2/23`, quatro marcas secretas, zero acertos). O episódio (`?episodio=1`) ainda não está no git; a campanha já leva o roteiro dele (`r2/42`), e a moldura ainda não tem a entrada para ele. O ensaio de ponta a ponta ainda não conta a história inteira |

## Nota de cada olho

Média dos critérios arredondada para baixo em meio ponto; com algum critério abaixo de 9, a nota é a do menor.

| Olho | Papel | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|---|
| 1 | engenheiro de infraestrutura | 6 | a portaria: a campanha só sai com sessão da empresa dona, sem segredo nenhum nela, 42 de 42 nos papéis | a pasta local da Arena sai da máquina sem cifra por uma rotina de cópia que não é da interna |
| 2 | engenheiro de testes de ponta a ponta | 6 | o roteiro `arena`, do botão à escolha desfeita, sem erro de console nem chamada para fora | ninguém que não construiu refez; na principal o botão só aparece depois de gravar |
| 3 | engenheiro de integração do aplicativo | 6 | a entrada no aplicativo base em quatro linhas, os sete testes antigos passando e nenhum 404 no base | o hook da estação foi chamado como o Claude Code chama, mas não por uma sessão de verdade |
| 4 | roteirista da Arena | 6 | a Arena logada com os nomes e as nossas ações, e nenhum texto de pedido em lugar nenhum | o dono abriria a partida sem o Episódio 1: a história ainda não está contada inteira |

## Resultado

- **Mediana:** 6
- **Menor voto:** 6
- **Aprovado ou reprovado:** reprovado no pré-voto; a rodada termina aqui. Subiu de 3,5 para 6.

## As três correções que mais sobem a nota

1. **Gravar esta entrada e rodar `scripts/interna.sh atualizar`** (critérios 1, 3 e 9): o botão e a seção da Arena vão ao ar na principal; recomeça a conta das 24 horas.
2. **A conta do dono, a estação dele e um dia de trabalho real** (`AR-INTE-017`, `018`, `020` e a estação de verdade do `022`; critérios 4, 9 e 12): ele cria a conta, instala o plugin da cópia limpa no próprio Claude Code e trabalha um dia; a conferência compara a tela com o dia.
3. **Um testador que não construiu** refaz o `INTERNA.md` do zero, e **a pasta local da Arena deixa de sair da máquina sem cifra** (critérios 3, 5 e 9).

## A passada de ataque desta entrada (quem construiu)

| Achado | O que foi feito |
|---|---|
| No projeto base, sem portaria, o aplicativo perguntava `/interna/arena` a cada carga e ganhava um 404 no console | a portaria marca as páginas HTML que entrega com um cookie sem segredo; sem ele o aplicativo nem pergunta (`public/mundos-ui.js`, `docker-compose.interna.yml`). Conferido: o cookie só nas respostas HTML (`r2/36`, `r2/39`), a regra do cookie em 9 casos (`r2/47`), o botão certo no navegador (`r2/38`), papéis de novo, 42 de 42 e 41 de 41 (`r2/40`, `r2/37`) |
| O Episódio 1 não tinha entrada na interna | o `INTERNA.md` dá o endereço (`/arena.html?fonte=nossa&episodio=1`, com sessão); sem sessão, ele e o roteiro dele levam ao login ou dão 401 (`r2/49`) |
| A campanha não levava o roteiro do episódio: com o episódio no git, a Arena interna não o acharia | `scripts/interna.sh campanha` leva cada `roteiro-episodio-N.json` da pasta local (`r2/42`) |
| A mana só mudava quando alguém rodava o comando | o coletor (`scripts/interna.sh mana --seguir`) roda em segundo plano, de 5 em 5 minutos; não volta sozinho depois de reiniciar a máquina |
| Uma rotina de cópia de segurança da máquina, que não é da interna, leva a pasta local da Arena para fora sem cifra | fora dos arquivos desta equipe: decisão do dono; o `INTERNA.md` diz o que deixar de fora |
| A estação de verdade não foi ligada: rodar outra sessão do Claude Code de dentro de uma sessão em andamento arrisca as sessões abertas da máquina | fica para o dono, no Claude Code dele, com o plugin da cópia limpa (`INTERNA.md`, passo 3) |
| A sugestão de Ajustes põe o token na linha de comando e baixa o plugin da internet (`public/app.js`, linha 1275) | fora das linhas desta equipe: pedido à equipe da interface |

## Votos cruzados

Nenhum chamado ainda. `dados` vota `AR-INTE-022`, `024` e `026`; `campanha`, o `019`; `interface`, o `014` e o `016`.

## Para o dono conferir (prova humana)

| Item | O que falta testar | A prova de máquina que ficou no lugar |
|---|---|---|
| `AR-INTE-017` | criar a própria conta e entrar | a tela de criar conta em português (rodada 1) |
| `AR-INTE-022` | ligar a estação no Claude Code dele e ver o commit virar onda | o hook da cópia limpa com o token de teste: 10 eventos aceitos, o commit no escritório em no máximo 704 ms (`r2/22` e `r2/24`) |
| `AR-INTE-016` | escolher a Arena como tela do time na empresa dele | as fotos 23 a 27 na prova e a foto 05 na principal |

## Para o roadmap

- O `AR-INTE-002` recomeça a cada recriação; com `atualizar` depois da gravação, conta de novo.
- O aceite do `AR-INTE-026` fala de CI; o CI deste repositório roda só no `main` e em pull request, e o nosso ramo não teve nenhum na janela. Num dia do dono, nos repositórios dele, a conta muda.

## Depois da auditoria (03/12/2026, 13h50)

- **Quem:** quem construiu, no conserto pedido pela direção, a partir de [`interna-auditoria-rodada-1.md`](interna-auditoria-rodada-1.md) (nota 6,5). Arquivos: `scripts/interna.sh`, `scripts/foto-interna.mjs`, `docker-compose.interna.yml` e `docs/arena/INTERNA.md`. O aplicativo base (`public/app.js`, `public/index.html`, `public/mundos-ui.js`) não foi tocado nesta entrada.
- **Provas:** fora do repositório, na pasta de apoio da obra: as saídas numeradas de `interna/conserto-r1/` (com data e hora; o índice é o `LEIA.md` de lá) e as fotos de `fotos/interna/conserto-r1/`. Os arquivos de antes do conserto ficaram em `interna/conserto-r1/antes/`: cada prova roda o mesmo teste com o arquivo de antes (falha) e com o de agora (passa).
- **No ar no fim:** o commit `bfc6396`, o último do ramo; os quatro serviços saudáveis; só `127.0.0.1:3900` e `127.0.0.1:8981`; a portaria recriada às 13h42, com o código do arquivo.
- **Auditoria deste conserto:** nenhum outro agente auditou o conserto nesta entrada; quem construiu passou de novo por cada mudança. A próxima auditoria independente é da direção.

| Achado | Conserto | Prova: antes → depois |
|---|---|---|
| A1 (média). `restaurar` deixava a portaria lendo uma pasta apagada e dizia "No ar" | A portaria para junto com o app e o Keycloak durante a volta. O passo do volume mantém a própria pasta `interna/` (que uma portaria de pé continuaria vendo) e a leitura da mana. No fim, o `restaurar` confere pelo sha256 que a portaria vê os arquivos da pasta `interna/` da cópia; se não vir, para e diz como reiniciá-la. O `ensaio-volta` faz uma segunda volta por cima da instância de teste de pé, com a portaria de pé, a pasta das cópias cheia (guardando 1) e a cópia pedida como a mais velha. Em "Se algo falhar", a linha `docker restart iaorg-interna-portaria` | `04`: com o script de antes, numa instância de teste, a volta diz "No ar", a portaria vê `total 0` e não consegue gravar, e o `estado` diz "Campanha: nenhuma"; só um `docker restart` a traz de volta. `03`: o mesmo mecanismo isolado, antes e depois. `10`: com o de agora, as duas voltas passam ("Portaria: vê a pasta interna/ que voltou, 22 arquivo(s) iguais aos da cópia"), com a mesma impressão digital e nenhuma sobra |
| A2 (média). Voltar a cópia mais velha, com a pasta cheia, a apagava antes de usá-la | A rotação nunca apaga a cópia que está voltando (comparada pelo inode, não pelo nome). Depois da cópia de antes da volta, o `restaurar` confere que a pedida continua inteira antes de mexer na instância | `02`: a rotação de antes apaga a pedida e para em `sed: can't read …/env`; a de agora a mantém. `04`: o mesmo no caminho de verdade, com o script de antes. `10`: "Cópia mantida (é a que vai voltar)", e ela continua guardada com a rotação em 1 |
| A3 (média). A pasta local da Arena sai da máquina sem cifra, toda hora, pela rotina de cópia da máquina | **Não consertado pela equipe.** A rotina e as listas dela são configuração permanente da máquina, fora dos arquivos da interna, e tirar a pasta é decisão do dono (a auditoria diz o mesmo). Feito: o `INTERNA.md` troca a hipótese pelo fato e dá a linha exata da exclusão, o par cifrado opcional e o aviso de que o que já subiu continua lá até o dono apagar; o `estado` avisa enquanto a pasta estiver numa origem da rotina sem exclusão | `13`: o aviso no `estado` |
| A4 (leve). Depois de reiniciar, a instância depende do disco externo montado a tempo, e o coletor da mana não volta | O `INTERNA.md` diz a condição: volta sozinha se o disco externo estiver ligado no boot; senão, `scripts/interna.sh subir`. As unidades de usuário (o coletor com `Restart=always` e um vigia de 5 minutos) **não foram criadas**: são configuração permanente da máquina, fora dos arquivos da equipe. Ficam como pedido à direção, com um cuidado: o vigia precisa de uma marca de "parada de propósito", senão sobe de novo uma instância que alguém parou | leitura do `INTERNA.md` (o reinício e "Se algo falhar") |
| A5 (leve). O que está no ar não é só o commit, e o `INTERNA.md` descrevia o que a principal ainda não tem | O `estado` diz de onde vem a portaria (cópia limpa ou pasta de trabalho, fora do Git) e confere o sha256 do código dela no ar contra o do arquivo. O `INTERNA.md` diz o mesmo e que o botão e a seção da Arena só aparecem na principal depois de gravar e rodar `atualizar`. Gravar é da direção | `18`: com o arquivo mudado, o `estado` diz "o código da portaria no ar não é o do arquivo"; depois do `subir`, "é o do arquivo". `13`: a origem da portaria no `estado` |
| A6 (leve). `--pasta` relativa gravava fotos com nomes reais dentro do repositório | `--pasta` e `--saida` relativos valem a partir da pasta de fotos de fora; um destino dentro de qualquer repositório git (este, a cópia limpa ou outro) é recusado com saída 2; `--onde` mostra para onde as fotos iriam | `01`: antes, `--pasta=fotos/r3` caía dentro do repositório; agora cai fora, e um destino no repositório, absoluto ou relativo, sai com código 2 |
| A7 (leve). Depois de sair ou perder o papel, a campanha ainda saía por até 5 s | Toda escrita que passa pela portaria (papel, troca de empresa, convite, ajustes) e a saída (`/auth/logout`) apagam a lembrança, na chegada e no fim da resposta; um contador de geração impede que uma resposta pedida antes volte para a lembrança. O teste de papéis ganhou três casos: o administrador rebaixado a membro, o mesmo devolvido e uma segunda sessão que sai | `05`: antes, 48 de 50 (o rebaixado e o cookie de quem saiu ainda recebiam 200). `08`, `12` e `19`: agora, 50 de 50, com 403 e 401 no pedido seguinte. Fica: o fim natural de uma sessão no próprio app ainda pode durar até 5 s na lembrança |
| A8 (leve). Dois textos do `INTERNA.md` não batiam com o que existe | A portaria ganhou um tmpfs vazio e só de leitura em `/app/data`, no lugar do volume anônimo gravável. Ao recriar o contêiner, o Compose herdava o volume anônimo e deixava o tmpfs de fora sem aviso (medido): `subir` e `restaurar` tiram a portaria antiga e o volume anônimo dela antes de subir. O `INTERNA.md` lista os quatro lugares da campanha: a pasta local, o volume, cada cópia de segurança e a instância de teste durante o ensaio | `06`: o Compose herdando o volume, e o conserto. `07` e `18`: na principal, `/app/data` é tmpfs só de leitura e o volume anônimo saiu |

Achados novos, da própria equipe, durante o conserto:

| Achado | Conserto | Prova |
|---|---|---|
| `IAORG_COPIAS=0` fazia a rotação apagar todas as cópias | só vale um número de 1 a 9999; o resto para com erro | `02`: o script de antes, com 0, apagou 3 de 3; o de agora recusa 0, -1, `abc` e 10000 |
| Duas cópias no mesmo segundo caíam na mesma pasta | a segunda espera o segundo seguinte | sem prova própria |
| A lista sha256 se quebrava com um nome de arquivo com espaço | `find -print0`, `sort -z` e `xargs -0` na cópia, na volta e na leitura da portaria | sem prova própria; a lista da cópia `09` sai no mesmo formato, e a volta `10` confere por ela |
| O teste de papéis imprimia, na linha da saída, o endereço do Keycloak com o token de identidade do usuário de teste | para fora do app, o registro mostra só o endereço, sem a busca | `19`: `logout?…`; `14`: zero ocorrências na varredura. O token (do usuário de teste, válido por 5 minutos, já vencido, com a sessão encerrada) saiu no registro `05`, que foi limpo, e ficou também na transcrição local desta sessão |
| 20 perfis do Chrome esquecidos em `/tmp`, com o cookie da sessão de teste. A causa: o fim matava só o processo principal do Chrome, e o serviço de rede, vivo por um instante, regravava o perfil já apagado | o fim mata todos os processos do Chrome de uma vez e confere que o perfil saiu; vale também para a saída por sinal, erro ou tempo | `17`: os 20 apagados, sem navegador usando. `21`: antes, uma captura certa deixou 16 KB; agora, uma captura certa e uma cortada no meio pelo tempo deixam zero sobras e nenhum Chrome |
| Regra de 03/12/2026 para toda tela (sem etiqueta em pílula nem linha em maiúsculas espaçadas): a faixa da portaria, em cima da Arena, tinha o nome em maiúsculas espaçadas e a mana dentro de uma caixinha | o nome em caixa de frase e a mana como barra e número, sem caixa; só os dois links continuam botões, com canto de 6 px | `18` e a foto `20` (antes: a foto `16`). O resto da tela da Arena é da equipe do elenco, que tem a lista dela |

### A nota depois da auditoria

A mesma régua, dura: onde a auditoria disse que o pré-voto estava alto, a nota desceu.

| Critério | Nota (os quatro olhos) | Por quê |
|---|---|---|
| 1. De pé de verdade | 8 | os quatro serviços saudáveis e o commit no ar é o último do ramo, mas as 24 horas recomeçaram: o app está de pé desde 13h32 (`atualizar`) e a portaria desde 13h42 |
| 2. Só nesta máquina | 9 | só `127.0.0.1:3900` e `127.0.0.1:8981`; sem prova a partir de outra máquina de verdade |
| 3. Ponta a ponta | 7 | na principal, do login à Arena com a campanha, sem erro de console e sem chamada para fora (`16`, `20`, `21`). Ninguém que não construiu refez, e o botão da Arena ainda depende de gravar e atualizar |
| 4. O trabalho real aparece certo | 7 | sem mudança nesta entrada |
| 5. Nada interno sai | 6 | a A3 continua: o dado sai pela rotina da máquina, e pela régua isso fica abaixo de 7 (a auditoria apontou o 8 do pré-voto como alto demais). A A6 saiu: foto não cai mais no repositório |
| 6. Um comando para cada coisa | 9 | `restaurar` passa no caso comum (a portaria de pé, a pasta das cópias cheia), provado pela segunda volta do ensaio, e não por uma volta na própria principal |
| 7. Cópia e volta | 9 | duas voltas numa instância de teste, com os mesmos dados e a portaria vendo os mesmos arquivos. Não exercitada: a volta de uma cópia sem a lista sha256 (só existe a de 02/12, de um volume vazio) |
| 8. Respeito ao que é dos outros | 9,5 | só arquivos da equipe; o aplicativo base não foi tocado. O que foi apagado (quatro volumes anônimos e os perfis do Chrome) era das provas e das capturas da própria equipe, conferido sem uso antes |
| 9. A primeira vez | 6 | o `INTERNA.md` ficou mais certo, mas ninguém o seguiu do zero, e a conta do dono não existe |
| 10. Papéis | 9,5 | 50 de 50, com perder o papel e sair valendo no pedido seguinte |
| 11. Segredos | 7,5 | os segredos da instância dão zero em todo lugar varrido (`14`), mas um token de identidade de teste apareceu num registro local (já limpo) e está na transcrição local. Pela régua, isso é 7 |
| 12. Roteiro | 7 | sem mudança nesta entrada |

| Olho | Papel | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|---|
| 1 | engenheiro de infraestrutura | 6 | a volta com a portaria de pé, provada pela segunda volta do ensaio e pelo sha256 do que a portaria vê | a pasta local da Arena ainda sai da máquina sem cifra (A3, decisão do dono) |
| 2 | engenheiro de testes de ponta a ponta | 6 | 50 de 50 nos papéis, com perder o papel e sair valendo na hora | ninguém que não construiu refez |
| 3 | engenheiro de integração do aplicativo | 6 | o conserto inteiro sem tocar no aplicativo base | a portaria no ar ainda vem da pasta de trabalho, não de um commit |
| 4 | roteirista da Arena | 6 | a Arena logada com a campanha depois da volta e da atualização, com a faixa sem maiúsculas espaçadas | o dono ainda não entrou para ver a partida dele |

**Mediana 6, menor voto 6: reprovado.** A nota não sobe porque os dois critérios mais baixos (5 e 9) dependem do dono: a exclusão da pasta local na rotina de cópia, a conta dele e alguém de fora seguindo o documento.

O que mais sobe a nota agora:

1. **O dono decide a A3** (critério 5): a linha de exclusão na rotina de cópia e, se quiser, o par cifrado. Apagar o que já subiu também é decisão dele.
2. **A conta do dono e um testador que não construiu**, seguindo o `INTERNA.md` do zero (critérios 3 e 9).
3. **A direção grava os arquivos da interna e roda `scripts/interna.sh atualizar`** (critérios 1, 3 e 9): o botão e a seção da Arena vão ao ar, e a portaria passa a vir de um commit.
