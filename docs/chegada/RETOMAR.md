# Retomar daqui

## Estado em 14/12/2026, 06h30 (vale por cima do resto deste arquivo)

- **Item 24 (duas versões) feito no que dependia da direção.** A interna está de pé no último commit, só em `127.0.0.1`, com o vigia de 5 minutos e o coletor da mana como serviços. O site público segue fechado, só "Em obras", sem prévias de PR, com produção só pelo Git e sem as duas publicações antigas.
- **Estação 0.4.0:** o nível `detalhe` não manda mais o assunto do commit (o nome do repositório fica); o primeiro nome só aparece com o aceite da pessoa; vitrine, função pública e reprise não levam nível.
- **Auditoria independente:** 7,5, doze achados, todos consertados antes do envio; o conserto não foi julgado de novo. Os relatórios `ensaio-montagem.json` e `rede.json` dos critérios precisam ser refeitos antes de abrir o portão.
- **Com o dono:** senha do que não é produção na Netlify; aviso de uso em 50% e 80% no painel; conta, empresa e objetivo na interna; uma entrada no Claude Code do terminal para a prova com sessão real; o domínio, de que depende a prévia no celular.

## Estado em 14/12/2026, 00h23

- **Item 20 fechado** com o que está aqui; o que ficou em aberto está abaixo.
- **Gravado e nos dois remotos:** a estação 0.3.0 depois da segunda auditoria (`d29e4a4`), o Episódio 1 da Arena, rodada 2 mais o conserto do júri (`34adb4d`), e a partida na versão 4 com os consertos das rodadas 7 e 8 (`15a1246`), com a faixa do minuto e os pedidos abertos em [`../arena/DIRECAO.md`](../arena/DIRECAO.md). O site público segue fechado, só "Em obras".
- **Episódio 1: não aprovado.** O júri independente deu 6,25 (mínimo 9,5) antes do conserto, e o conserto não foi julgado. Vídeo em `/hd/home/obra/iaorg-apoio/fotos/arena/episodio1/episodio-1-leve.mp4`, mandado ao dono em 13/12. Voto em [`../arena/votos/episodio-1-juri-rodada-1.md`](../arena/votos/episodio-1-juri-rodada-1.md).
- **Partida na versão 4: não aprovada.** Júri da rodada 8 em 8,5; os treze defeitos foram consertados (bateria com saída 0 em 14/12) e o conserto não foi julgado. A padrão segue a 3. Próximo passo: júri da rodada 9 ([`../arena/votos/partida-juri-rodada-8.md`](../arena/votos/partida-juri-rodada-8.md)).
- **Os sete mundos caíram** pela direção do dono de 30/11 (um mapa só, a Arena): os seis antigos ficam como estão e a Biblioteca Arcana foi cancelada (`AR-BASE-020` a `022`).
- **O roadmap da Arena segue aberto** ([`../arena/ROADMAP.md`](../arena/ROADMAP.md): 24 fases, 633 itens; em 01/12, 28 feitos).
- **Fora do git de propósito:** `public/narrativa/` e `public/som/`, rascunhos de 30/11 (a narrativa importa oito arquivos de voz que não existem); são matéria-prima de `AR-NARR-008`. O código do repasse ainda sem commit é do item 38.
- **Item 38, ao gravar a rodada 2 do repasse:** acrescentar `'observada'` ao fim de `MOTIVOS_CARTA` em `public/arena/partida/acoes.js`, na mesma posição do repasse; sem isso a porta da versão 4 recusa a carta arquivada, e o teste da partida acusa.
- **Depois:** item 24 (atualizar a interna com `scripts/interna.sh atualizar` e executar o que o dono aprovou em 05/12) e item 38.

## Estado em 02/12/2026, 22h55

- **Regime novo (22h50):** a ordem é usar a conta inteira, com equipes em paralelo em Opus 5.5 no esforço máximo e a mesma qualidade (fazer, uma auditoria independente, consertar). O item 24 tem a vez na fila; os itens 20 e 38 seguem junto.
- **Gravado:** o repasse consertado depois do ataque (`8246f1e`; 568 de 568 e 348 de 348, 71 defeitos plantados pegos).
- **Rodando, duas orquestrações:**
  - `wf_82fa1000-90c` (roteiro `.../workflows/scripts/arena-retomada-18h40.js`), retomada às 22h50: ações na tela 1.8 a 1.20 (a segunda entrada já tem o pré-voto de 21h15 e caiu às 22h26 por limite da conta) → Episódio 1 em vídeo → júri e espectador → conserto do episódio.
  - `wf_3fb8684c-144` (roteiro `.../workflows/scripts/iaorg-item24-duas-versoes-wf_3fb8684c-144.js`), item 24 com três frentes em paralelo, cada uma com auditoria e conserto: a versão interna (de pé, ponta a ponta com usuário de teste, a Arena com sessão), a pública atrás do portão fechado (montagem com a Arena, ponte, prévia, fechamento de emergência) e as mudanças não gravadas da estação desde 01/12 (`plugins/iaorg/hooks/estacao.mjs`, `server/station.js`, `server/vitrine.js`).
  - **Se cair:** `Workflow` com o roteiro de cada uma e o `resumeFromRunId` dela.
- Quem é dono de cada arquivo está no bloco de 22h50 de `/hd/home/obra/iaorg-apoio/avisos-da-direcao.md`.

## Estado em 02/12/2026, 18h45

- As duas frentes caíram por volta de 01h50, na troca de conta. Às 02h15 o dono pausou o IAORG na fila indiana; às 18h34 mandou este chat continuar.
- **Feito entre 00h45 e 01h50, em disco e sem commit:** a revisão 3 do roteiro (00h43); as nossas ações na tela, primeira entrada (as pessoas e o núcleo 1.0 a 1.7, pré-voto em `docs/arena/votos/acoes-rodada-1.md`), e o começo da segunda, que caiu no meio; o repasse, primeira versão (`server/repasse/`, `scripts/test-repasse.mjs`, `scripts/atacar-repasse.mjs`, `docs/arena/REPASSE-CONSTRUIDO.md`, pré-voto), e o ataque independente, que deu nota 6 (`docs/arena/votos/repasse-ataque-rodada-1.md`).
- **Rodando desde 18h45: uma orquestração só, um agente por vez, em Opus 5.5 no esforço máximo** (o Fable da conta logada acabou). É o Workflow `wf_82fa1000-90c`, com o roteiro `.../workflows/scripts/arena-retomada-18h40.js`: conserto do repasse → ações na tela, segunda entrada → Episódio 1 em vídeo → júri do episódio e espectador de fora → conserto do episódio, se o júri pedir. **Se cair: `Workflow` com o mesmo roteiro e `resumeFromRunId: "wf_82fa1000-90c"`.**
- **Ao voltar cada etapa:** conferir, passar a privacidade, gravar e enviar aos dois remotos (o código do repasse vai depois do conserto), e mandar ao dono o vídeo do Episódio 1.
- Avisos às equipes: bloco de 18h40 em `/hd/home/obra/iaorg-apoio/avisos-da-direcao.md`. Servidor da Arena: `node scripts/mundo-dev.mjs` (porta 4173), subido às 18h40.
- **Ainda pendente da direção:** tirar dos documentos públicos as frases do dono entre aspas, trocando por paráfrase.
- **Fora destas frentes, sem commit desde 30/11:** `docker-compose.interna.yml`, `scripts/interna.sh`, `public/assinatura.js`, `public/narrativa/`, `public/som/` (a versão interna do item 24). Conferir a privacidade antes de gravar.

## Estado em 02/12/2026, 00h45

- **As duas orquestrações caíram às 00h20 por limite de uso da conta e foram retomadas às 00h45, na conta nova, do ponto onde pararam** (o que terminou voltou do diário):
  - frente A, `wf_8c4c4ab1-438`: o roteiro (revisão 2) fechou às 23h15, com a prova de privacidade 11 de 11; o júri da rodada 3 deu 8,5; 8,5; 8,5 e 7,5 (espectador). Retoma na revisão 3 → as nossas ações na tela (duas entradas) → o Episódio 1 em vídeo → júri do episódio.
  - frente B, `wf_051ee8fa-8d6`: o júri da partida (rodada 6) deu mediana 7,75; a segunda auditoria do repasse deu 7 e o desenho foi consertado (rodada 3). Retoma na primeira versão do repasse, que já tem boa parte de `server/repasse/` em disco → ataque independente → conserto.
- Gravado em `92b5753`: o roteiro fechado, os votos e o desenho do repasse. O código do repasse (`server/repasse/`, `scripts/repasse-exemplos/`, a linha em `server/index.js`, desligada por padrão) **ainda não está gravado**: espera a equipe terminar e o ataque.
- **Pendente da direção:** tirar dos documentos públicos (`docs/arena/DIRECAO.md`, este arquivo e outros) as frases do dono entre aspas, trocando por paráfrase; o repositório é público. Achado do roteirista às 23h15.
- Os avisos às equipes estão em `/hd/home/obra/iaorg-apoio/avisos-da-direcao.md` (bloco de 00h40).

## Estado em 01/12/2026, 23h10

- **Regime (ordem do dono, 22h50, em `~/.config/fila-indiana/regime.json`):** Fable 5.2 no esforço xhigh em tudo o que decide, escreve, audita ou redige; coleta e trabalho mecânico em Sonnet ou Haiku. Duas frentes ao mesmo tempo, um agente por vez em cada uma; só a frente A abre navegador.
- **Rodando, frente A (a Arena, item 20):** Workflow `wf_8c4c4ab1-438`, roteiro `.../workflows/scripts/arena-frente-a-episodio.js`: fecho da revisão 2 do roteiro → júri do roteiro, rodada 3 (se reprovar, revisão 3) → as nossas ações na tela, em duas entradas (as pessoas e o núcleo 1.0 a 1.7; depois 1.8 a 1.20) → o Episódio 1 em vídeo com som → júri do episódio.
- **Rodando, frente B (sem navegador):** Workflow `wf_051ee8fa-8d6`, roteiro `.../workflows/scripts/arena-frente-b-partida-e-repasse.js`: júri das regras da partida (rodada 6) → segunda auditoria do desenho do repasse e conserto → primeira versão do repasse só com dados de mentira (`server/repasse/`, `scripts/test-repasse.mjs`, `scripts/atacar-repasse.mjs`, montagem desligada por padrão) → ataque independente e conserto.
- A pasta dos roteiros de orquestração é `~/.claude/projects/-games-dev-GitHub-iaorg/7ecc3ec9-814f-4f63-84be-2e95b43934ca/workflows/scripts/`. **Se a sessão cair: `Workflow` com o mesmo roteiro e o `resumeFromRunId` acima** (o que terminou volta do diário; o agente que estava no meio roda de novo e continua do que está em disco).
- **Ordem nova do dono no meio de uma etapa:** escrever em `/hd/home/obra/iaorg-apoio/avisos-da-direcao.md` (todas as equipes releem esse arquivo). Nunca mandar recado ao id de um agente de Workflow: abre uma cópia que escreve nos mesmos arquivos (aconteceu às 22h26).
- **Pessoas do time** (só local, `public/arena/local/nossa-partida/elenco-npcs.json`): a convocadora (NPC de todos os mundos) e a estrategista (heroína: roteiro de trabalho e pesquisa). Decisões do dono registradas com `fila-indiana decisao iaorg`: uma arena por empresa ou uma só do grupo; os arquivos das fotos; a caixa por onde o repasse começa.
- **Ao voltar cada etapa:** conferir, gravar só o que pode ir ao git (nada de `public/arena/local/`; nenhum nome de pessoa ou marca), enviar aos dois remotos, e mandar ao dono o vídeo do Episódio 1 (`/hd/home/obra/iaorg-apoio/fotos/arena/episodio1/episodio-1-leve.mp4`).
- Servidor da pasta de trabalho: `node scripts/mundo-dev.mjs` (porta 4173), em segundo plano; cai com a sessão. Capturas uma por vez, por software. O portão segue fechado.

## Estado em 01/12/2026, 22h35

- **Gravado em `6e1b69b` e `59c1504`:** a bíblia do roteiro (`docs/arena/ROTEIRO.md`, reprovada duas vezes pelo júri: 7; 7; 6; 6 e 8; 8; 7; 6,5), os 16 tipos de ação nas regras da partida (rodada 6), as ações reais na nossa história (dados só na pasta local), o elenco da rodada 4 (nomes, ficha, marca, a direção como personagem), o roteirista em todas as equipes, o som sem estalos, e a regra dos NPCs no topo de `docs/arena/DIRECAO.md`.
- **Pessoas novas, por ordem do dono às 22h20** (`public/arena/local/nossa-partida/elenco-npcs.json`, só local): a convocadora, NPC fixo de todos os mundos, com um feitio próprio que marca presença em cada um e o papel de pôr as equipes em marcha; e uma segunda pessoa da equipe, com papel a definir por ele. Decisões registradas com `fila-indiana decisao iaorg`. As fotos vieram só como imagem na conversa: a aparência está em palavras.
- **Rodando, duas frentes (ordem do dono pelo chat geral, 22h09):**
  1. item 20, a fila de um agente por vez: Workflow do roteiro `~/.claude/projects/-games-dev-GitHub-iaorg/7ecc3ec9-814f-4f63-84be-2e95b43934ca/workflows/scripts/arena-fila-acoes-na-tela.js` (revisão 2 do roteiro com os NPCs → júri do roteiro, rodada 3 → as nossas ações na tela → o Episódio 1 em vídeo com som → júri do episódio → júri da partida). É a única frente que abre navegador. Se cair: `Workflow` com o mesmo roteiro e o `resumeFromRunId` da última corrida (a pasta mais nova em `.../subagents/workflows/`).
  2. item 38: **o desenho fechou às 22h37** (`docs/arena/REPASSE.md` e `docs/arena/equipes/repasse.md`, rodada 2; a auditoria deu nota 5 e o desenho foi consertado). Falta: a segunda auditoria (um agente Fable, sem navegador), as cinco decisões do dono (registradas em `fila-indiana decisao`), e só depois a primeira versão (`server/repasse/`, pela equipe de `equipes/repasse.md`). O desenho pede que os dados reais saiam de `public/arena/local/`: tarefa da direção, depois que a fila do item 20 terminar (o elenco lê essa pasta agora). A cena da convocadora devolvendo a resposta precisa acerto no roteiro: na primeira versão quem envia é o dono.
- **Ao voltar cada etapa:** conferir, gravar só o que pode ir ao git (nada de `public/arena/local/`), enviar aos dois remotos, mandar ao dono o vídeo do Episódio 1 (`/hd/home/obra/iaorg-apoio/fotos/arena/episodio1/episodio-1-leve.mp4`).
- **Janela de 5 horas em 70% às 22h37** (vira às 03h00; a conta é dividida com as outras frentes). Se os agentes da fila caírem por limite, retomar o Workflow com `resumeFromRunId: "wf_45876ef0-806"` depois da virada ou da troca de conta.
- Servidor da pasta de trabalho: `node scripts/mundo-dev.mjs` (porta 4173), em segundo plano; cai com a sessão. Capturas uma por vez, por software. O portão segue fechado.

## Estado em 01/12/2026, 21h45

- **Direção nova do dono (21h20), no topo de [`../arena/DIRECAO.md`](../arena/DIRECAO.md):** o que se joga na Arena é o nosso trabalho, e o gênero de três rotas fica como palco; quem assiste tem que sair sabendo quem somos e o que fazemos; a direção (o Claude) ganha papel de personagem em campo. A tabela das nossas ações e o contrato dos dados (envelopes `ordem`, `reacao`, `plano`, `convocacao`, `equipe_volta`, `juri`, `captura`, `medida`, `teste`, `envio_git`, `energia`, `troca_de_conta`, `entrega`, `recado`, `portao`, `interacao_negocio`; a partida devolve lance `acao`) estão lá.
- **Rodando:** Workflow `wf_ee3ede2b-419` (roteiro em `~/.claude/projects/-games-dev-GitHub-iaorg/7ecc3ec9-814f-4f63-84be-2e95b43934ca/workflows/scripts/arena-nossas-acoes.js`). Fase 1 junta: elenco (nomes, rosto, marca e o Claude como personagem; o único com navegador), roteirista-chefe com júri de quatro olhos (critério 13, a empresa em primeiro plano), dados das nossas ações e prova de privacidade, partida com os lances `acao`, fecho do som. Depois, em fila: as nossas ações na tela, o Episódio 1 em vídeo com som, o júri do episódio e o júri da partida. **Se cair: `Workflow` com o mesmo roteiro e `resumeFromRunId: "wf_ee3ede2b-419"`.**
- **Ao voltar:** conferir; gravar só o que pode ir ao git (nada de `public/arena/local/`); mandar ao dono o vídeo do Episódio 1 (`/hd/home/obra/iaorg-apoio/fotos/arena/episodio1/episodio-1-leve.mp4`) e a amostra do elenco.
- **Na fila indiana depois do item 20:** o item 38 (interações de negócio repassadas às equipes especialistas) já entrou na tabela das ações como mecânica; falta o desenho de uma página e a primeira versão. O item 24 (as duas versões no ar) segue depois.
- Regra de máquina: capturas uma por vez, por software; só um time que abre navegador por vez. Servidor da pasta de trabalho: `node scripts/mundo-dev.mjs` (porta 4173). O portão segue fechado.

## Estado em 01/12/2026, 21h25

- **Gravado em `c1d895d`:** a versão 3 das regras como padrão (rodada 5 da partida, pré-voto 7,5), três auditorias do roteiro atual (notas 3 a 3,5: a demonstração não é a nossa história), a nossa história real como gravação (`scripts/nossa-historia.mjs`; dados só na pasta local; o atacante de privacidade aprovou os dados e reprovou a prova, com sete achados), o motor de som e a trilha por síntese, e o começo do elenco com nome próprio. O dono recebeu o vídeo 4 com som às 21h10.
- **Rodando: a fila, um agente por vez** (Workflow, corrida `wf_8af6272f-8c7`, roteiro em `~/.claude/projects/-games-dev-GitHub-iaorg/7ecc3ec9-814f-4f63-84be-2e95b43934ca/workflows/scripts/arena-fila-nossa-partida.js`). Ordem: (1) elenco com os nossos nomes, o líder parecido com a foto e a marca da empresa, com amostra em vídeo; (2) roteirista-chefe: `docs/arena/ROTEIRO.md` e o Episódio 1 na pasta local; (3) júri do roteiro, 9,5 ou revisão, até três rodadas; em paralelo, em Sonnet, o roteirista em todos os times; (4) o Episódio 1 na tela: interação com o cenário, narrador, som e vídeo; (5) fecho do som; (6) prova de privacidade; (7) júri da partida. **Se cair: `Workflow` com o mesmo roteiro e `resumeFromRunId: "wf_8af6272f-8c7"`** (o que terminou volta do diário).
- **A cada etapa que fechar:** conferir, gravar só o que pode ir ao git (nada de `public/arena/local/`), enviar aos dois remotos e mandar ao dono os vídeos novos: `/hd/home/obra/iaorg-apoio/fotos/arena/nossa/nossa-partida-amostra-leve.mp4` e `/hd/home/obra/iaorg-apoio/fotos/arena/episodio1/episodio-1-leve.mp4`.
- **Depois da fila:** rodada 8 do mapa (pela metade), júri do elenco, interface de espectador; itens 24 e 38 da fila indiana.
- Ordem do dono (01/12, 21h, pelo chat geral): Fable em tudo, um agente Fable por vez nesta frente, no máximo 2 navegadores automáticos, capturas em fila. O servidor da pasta de trabalho cai com a sessão: `node scripts/mundo-dev.mjs` (porta 4173), em segundo plano. O portão segue fechado.

## Estado em 01/12/2026, 20h15

- **Ordens do dono das 19h44 às 20h10:** no elenco, saem os heróis inventados e entra o time real, com o dono em pessoa, desenhado a partir do perfil e das fotos dele; na marca, entra a marca nova da empresa (guardada só em `public/arena/local/`), e os símbolos dela entram também na Arena; no roteiro, auditoria do atual, um roteirista em cada equipe, um ensaio com o pessoal de verdade em campo e personagens que mexem no cenário conforme o trabalho real de cada um; no gasto, esta frente usa a cota à vontade, porque reserva não falta.
- **Rodando:** uma orquestração de agentes (Workflow, corrida `wf_eb3e5018-b66`, roteiro em `~/.claude/projects/-games-dev-GitHub-iaorg/7ecc3ec9-814f-4f63-84be-2e95b43934ca/workflows/scripts/arena-roteiro-e-nossa-historia-wf_6bdfa476-ed9.js`): a nossa história real (sem texto pessoal), três auditorias do roteiro atual, o atacante de privacidade, o roteirista-chefe com júri de quatro olhos (9,5 ou revisão), o roteirista em todos os times, a rodada 5 da partida, a rodada 1 do som (trilha do vídeo 4) e o elenco com os nossos nomes, o dono parecido com ele e a marca nova da empresa. Se cair: `Workflow` com o mesmo roteiro e `resumeFromRunId`.
- **Dados pessoais e a marca só em `public/arena/local/`** (ignorada pelo git; os dois repositórios remotos são públicos): `nossa-partida/` (foto do GitHub do dono, elenco real, linha do tempo, gravação, roteiro do episódio) e `marca/` (sinal, logotipo, pictogramas, cores, regras). Cópia em `/hd/home/obra/iaorg-apoio/nossa-partida/`.
- **Quando a orquestração voltar:** conferir; gravar só o que pode ir ao git (nada de `local/`); mandar ao dono o vídeo com som e a amostra da nossa partida; depois a fase B: interação com o cenário pelo mapa do roteiro, narrador, som na página, o Episódio 1 em vídeo, e a rodada 8 do mapa.
- **Conta:** a conta da vez com 20 pontos da cota semanal às 19h44 e sem Fable: a orquestração deve acabar com ela; quando secar, o dono passa para outra, e reserva não falta.
- Regra de máquina: capturas uma por vez, por software; só um time que abre navegador por vez. O portão segue fechado.

## Estado em 01/12/2026, 17h10

- **A partida simulada está na tela** (`/arena.html`). Elenco: rodada 3 gravada em `e0f3655`, pré-voto 7,5 (igual à rodada 2). O dono recebeu três vídeos; o último, às 17h08, é `/hd/home/obra/iaorg-apoio/fotos/arena/sim3/partida-simulada-v4-leve.mp4`. O que segura: no choque de ondas não se vê quem ganha (a tropa fica com 25 pixels e as ondas viram um bolo).
- **Nada rodando.** A janela de 5 horas estava em 65% às 17h06 (o ritmo pedia 49%) e vira às 19h29. `claude-ritmo --esperar iaorg` ficou em segundo plano; quando liberar, seguir a fila, **uma equipe por vez**:
  1. partida, rodada 5 (Opus, só Node; [`../arena/equipes/partida-rodada-5.md`](../arena/equipes/partida-rodada-5.md)): a versão 3 das regras vira padrão;
  2. júri da partida (Fable, só Node), sobre o que a rodada 5 deixar;
  3. júri do elenco (Fable; fotografa, então roda sozinho; régua em `equipes/unidades.md`; provas em `/hd/home/obra/iaorg-apoio/fotos/arena/sim3/`);
  4. rodada 4 do elenco com as correções do júri (frente única por rota no choque, câmera de 12 a 14 de lado para a rota, marca da linha de contato);
  5. rodada 8 do mapa, pela metade ([`../arena/equipes/mapa-rodada-8.md`](../arena/equipes/mapa-rodada-8.md));
  6. interface de espectador; depois dados (o trabalho real ao vivo) e história.
- **Para gastar menos:** cada aviso de agente acorda este chat e custa caro. Dizer em todo pedido: "não termine a sua vez enquanto espera trabalho em segundo plano; espere com um comando só, em primeiro plano".
- **Regra de máquina:** capturas uma por vez, por software, sem `--gpu`; só um time que abre navegador por vez.
- **O servidor da pasta de trabalho cai junto com a sessão.** Subir de novo: `node scripts/mundo-dev.mjs` (porta 4173), em segundo plano.
- O portão segue fechado. Nada público antes de o dono ver.

## Estado em 01/12/2026, 16h35

- **A partida simulada está na tela** (`/arena.html`): a página abre com a partida de demonstração (cinco heróis, 7 min 12 s, Núcleo caindo de dia). Elenco: rodada 2 gravada em `6a582ac`, pré-voto 7,5. O dono recebeu dois vídeos (15h40 e 16h32); o último é `/hd/home/obra/iaorg-apoio/fotos/arena/sim2/partida-simulada-v3-leve.mp4`.
- **Rodando (se a sessão cair, disparar de novo com o mesmo pedido):** elenco, rodada 3 (Opus; [`../arena/equipes/elenco-rodada-3.md`](../arena/equipes/elenco-rodada-3.md)); vídeo esperado em `/hd/home/obra/iaorg-apoio/fotos/arena/sim3/partida-simulada-v4-leve.mp4`: **mandar ao dono quando sair**.
- **Fila, uma equipe por vez (a janela de 5 horas estava em 48% às 16h30 e vira às 19h30):**
  1. partida, rodada 5 (Opus, só Node; [`../arena/equipes/partida-rodada-5.md`](../arena/equipes/partida-rodada-5.md)): a versão 3 das regras vira padrão. Rodada 4 gravada em `61934a9`, pré-voto 7,5.
  2. júri da partida (Fable, só Node) e júri do elenco (Fable, fotografa: roda sozinho).
  3. rodada 8 do mapa, pela metade ([`../arena/equipes/mapa-rodada-8.md`](../arena/equipes/mapa-rodada-8.md); não tocar nos arquivos emprestados ao elenco).
  4. interface de espectador; depois dados (o trabalho real ao vivo) e história.
- **Regra de máquina:** capturas uma por vez, por software, sem `--gpu`; só um time que abre navegador por vez.
- **O servidor da pasta de trabalho cai junto com a sessão.** Subir de novo: `node scripts/mundo-dev.mjs` (porta 4173), em segundo plano.
- O portão segue fechado. Nada público antes de o dono ver.

## Estado em 01/12/2026, 15h45

- **A partida simulada está na tela** (`/arena.html`, commit `ca75b47`): ondas, heróis, torres que atiram e caem, o Guardião do rio, a queda do Núcleo, habilidades, registro de lances e câmera que acompanha. Pré-voto do elenco: 7,0. O dono recebeu o vídeo às 15h40 (`/hd/home/obra/iaorg-apoio/fotos/arena/sim/partida-simulada-leve.mp4`).
- **Rodando (se a sessão cair, disparar de novo com o mesmo pedido; o que está em disco vale):**
  - elenco, rodada 2 (Opus; [`../arena/equipes/elenco-rodada-2.md`](../arena/equipes/elenco-rodada-2.md)); é o único time que abre navegador agora; vídeo esperado em `/hd/home/obra/iaorg-apoio/fotos/arena/sim2/partida-simulada-v3-leve.mp4`: mandar ao dono quando sair;
  - partida, rodada 4 (Opus, só Node; [`../arena/equipes/partida-rodada-4.md`](../arena/equipes/partida-rodada-4.md)), que começa pelo perfil de demonstração para o elenco.
- **Júris:** o da partida deu 6,75 na rodada 2; a rodada 3 (pré-voto 7,5) está gravada em `f6b4e9b`. Chamar o júri da partida depois da rodada 4 e o júri do elenco depois da rodada 2 (Fable, um por vez; o do elenco fotografa, então roda sozinho).
- **Depois:** a direção vira a versão 3 das regras para padrão (com o elenco parado); rodada 8 do mapa, que está pela metade ([`../arena/equipes/mapa-rodada-8.md`](../arena/equipes/mapa-rodada-8.md), sem tocar nos arquivos emprestados ao elenco); interface.
- **Regra de máquina (o travamento das 12h39 veio daqui):** capturas uma por vez, por software, sem `--gpu`; só um time que abre navegador por vez. Está em `docs/arena/equipes/LEIA.md` e a fila está em `scripts/fila-captura.mjs`.
- **O servidor da pasta de trabalho cai junto com a sessão.** Subir de novo: `node scripts/mundo-dev.mjs` (porta 4173), em segundo plano.
- O portão segue fechado. Nada público antes de o dono ver.

## Estado em 01/12/2026, 14h15

- **Ordem do dono às 14h06:** reunir a equipe para uma partida simulada de ponta a ponta, com o nosso time ganhando terreno, as defesas e o chefe do rio. Às 14h08, confirmou o rumo e mandou continuar. O nosso chefe do rio é o Guardião do rio, criatura original.
- **Rodando (se a sessão cair, disparar de novo com o mesmo pedido; o que estiver em disco vale):**
  - o time do elenco e dos encaixes, um agente Opus, pedido [`../arena/equipes/partida-na-tela.md`](../arena/equipes/partida-na-tela.md): a partida simulada inteira na tela, com vídeo em `/hd/home/obra/iaorg-apoio/fotos/arena/sim/partida-simulada.mp4`;
  - o júri da partida, um agente Fable, sobre o commit `32c7909`; voto em `docs/arena/votos/partida-juri-rodada-2.md`.
- **Mapa:** o júri reprovou a rodada 7 com 8,5 ([`../arena/votos/mapa-juri-rodada-7.md`](../arena/votos/mapa-juri-rodada-7.md)). A rodada 8 ([`../arena/equipes/mapa-rodada-8.md`](../arena/equipes/mapa-rodada-8.md)) caiu com a sessão às 12h38, só com o começo feito (mata do lado adversário e noite), gravado em `e8f1066`. **Retomar a rodada 8 só depois de o time do elenco entregar**, porque os dois fotografam a mesma página; e, nela, não tocar nos arquivos emprestados ao elenco (`main.js`, `unidades.js`, `simulador.js`, `minimapa.js`, `camera.js`, `construcoes.js`, `arena.html`, `arena.css`).
- **O servidor da pasta de trabalho cai junto com a sessão.** Subir de novo: `node scripts/mundo-dev.mjs` (porta 4173), em segundo plano.
- **Depois:** abrir o vídeo e as sequências como diretor de arte; mandar o vídeo ao dono (ele pediu para ver a simulação); rodada 3 da partida com as correções do júri; rodada 8 do mapa; júri do elenco; interface.
- O portão segue fechado. Nada público antes de o dono ver.

## Estado em 01/12/2026, 11h25

- **Rodando:** a rodada 7 do mapa (um agente Opus, pedido [`../arena/equipes/mapa-rodada-7.md`](../arena/equipes/mapa-rodada-7.md), fotos em `/hd/home/obra/iaorg-apoio/fotos/arena/r7/`). Se a sessão cair, conferir o que ficou em `public/arena/` e nas fotos, e disparar de novo com o mesmo pedido.
- **Partida:** rodada 1 gravada como "em obra" (`ecd1ebd`), pré-voto 8,5. Testes passam. Pedido da rodada 2 pronto: [`../arena/equipes/partida-rodada-2.md`](../arena/equipes/partida-rodada-2.md).
- **Fila, uma equipe pesada por vez:** rodada 7 do mapa (rodando) → rodada 2 da partida (Opus) → júri do mapa e júri da partida (Fable, um por vez, com a medida de máquina ao lado no do mapa) → passagem 2 do mapa (os encaixes que a partida pediu, lista no fim do pré-voto dela) → unidades → interface.
- **Janela de 5 horas:** 51% às 11h24, vira às 14h29. Parar de disparar perto de 85%: os últimos pontos ficam para o dono e para o que tem prazo nos outros chats.

## Estado em 01/12/2026, 10h45

- **Ordem do dono às 09h55:** que ferramentas servissem de base para comparar a Arena, e que as outras frentes não parassem por isso. Feito: [`../arena/comparacao/LEIA.md`](../arena/comparacao/LEIA.md) (a planta em números, os 20 elementos da tela e as medidas de máquina contra o Dota 2, com `scripts/medir-quadro.py`). A planta confere; da tela temos 3 de 20 elementos inteiros; falta detalhe fino, foco, brilho, e os escuros fecham.
- **Mapa:** rodada 6 gravada como "em obra", pré-voto 9,25 ([`../arena/votos/mapa-rodada-6.md`](../arena/votos/mapa-rodada-6.md)). Decisão da direção no diário da fase 01: a rodada 7 junta as três correções com o épico J (`AR-MAPA-044` a `048`) e é ela que vai ao júri (Fable, com a medida de máquina ao lado).
- **Próximo passo:** `claude-ritmo iaorg`; com LIBERADO, **um** agente Opus (`model: "opus"`, em segundo plano) com "leia `docs/arena/equipes/LEIA.md` e `docs/arena/equipes/partida.md` e entregue". Depois da partida: a rodada 7 do mapa, o júri do mapa, a passagem 2 do mapa, as unidades, a interface.
- **Fechado hoje:** a trava do portão (`AR-PUBL-009`, falta o voto da plataforma), os três mundos cancelados de volta ao último commit (`AR-BASE-017`, remendo em `/hd/home/obra/iaorg-apoio/remendos/`) e o seletor sem a Biblioteca Arcana (`AR-BASE-026`).
- **Janela de 5 horas:** 38% às 10h34, vira às 14h29, dividida com os chats dos outros projetos. Uma rodada de construção em Opus gastou perto de 20 pontos da janela em 35 minutos. Uma equipe pesada por vez.
- O portão segue fechado. Nada público antes de o dono ver.

## Estado em 01/12/2026, 09h50

- **Mapa:** cinco rodadas gravadas como "em obra" (a 4 em `5f1b73e`, a 5 em `7df9ec6`). Pré-voto da rodada 5: 9,0, com dois critérios segurando (luz e chão). O júri só votou a rodada 3 (8,5). Nenhuma passou.
- **Diagnóstico da direção e pedido da rodada 6:** [`../arena/equipes/mapa-rodada-6.md`](../arena/equipes/mapa-rodada-6.md). Seis itens fechados: contraluz, Núcleos que mandam na cena, base adversária legível de dia, escarpa na moldura, passagens de pedra, folga do orçamento.
- **Próximo passo:** `claude-ritmo iaorg`. Com LIBERADO, **um** agente Opus (`model: "opus"`, em segundo plano) com "leia `docs/arena/equipes/mapa-rodada-6.md` e entregue". Depois dele, o júri do mapa (um agente Fable, quatro olhos, `equipes/mapa-voto.md`), qualquer que seja o pré-voto. Depois: a entrada curta da `plataforma` (`AR-PUBL-009`), a segunda auditoria do conserto do roadmap e a equipe da `partida`.
- Hoje a janela de 5 horas é dividida com os chats dos outros projetos, e o IAORG reveza com um deles em fatias de 30 minutos: um agente por vez.
- O portão segue fechado. Nada público antes de o dono ver.

## Estado em 01/12/2026, 06h28

- O jogo agora é a Arena. A direção está em [`../arena/DIRECAO.md`](../arena/DIRECAO.md); o roadmap vivo, com o estado de cada item e a fila, em [`../arena/ROADMAP.md`](../arena/ROADMAP.md); as equipes e o voto, em [`../arena/equipes/LEIA.md`](../arena/equipes/LEIA.md).
- O mapa novo teve três rodadas, gravadas como "em obra" (`2c9596f` e `d866bdd`): pré-votos de 8,25, 8,8 e 9,15, contra 9,5. Nenhuma passou. **O próximo passo do mapa é chamar o júri** (`equipes/LEIA.md`, seção 7, item 1).
- A fila: antes de tudo, uma entrada curta da `plataforma` fecha `AR-PUBL-009` (a trava do portão); depois, a `partida`.
- A auditoria independente de 01/12/2026 ([`../arena/AUDITORIA-2026-12-01.md`](../arena/AUDITORIA-2026-12-01.md)) deu VOLTA, nota 7,4. O conserto está em [`../arena/AUDITORIA-2026-12-01-conserto.md`](../arena/AUDITORIA-2026-12-01-conserto.md), à espera da segunda auditoria.
- O portão segue fechado.

O resto deste arquivo é o estado de 30/11/2026, 21h35, guardado como histórico.

Estado em 30/11/2026, 21h35. Quem abrir esta sessão em outra conta lê este arquivo e continua, sem perguntar.

## Onde está tudo

- Pasta: `/games/dev/GitHub/iaorg`. Ramo: `feat/mundos-e-estacao-ao-vivo`, enviado para `origin` (o repositório do Leandro; o dono tem permissão de escrita). **Não abrir Pull Request para a `main` sem o OK do dono.**
- Plano inteiro: [`ROTEIRO.md`](ROTEIRO.md). Contratos: [`../mundos/CONTRATO.md`](../mundos/CONTRATO.md) e [`../estacao/CONTRATO.md`](../estacao/CONTRATO.md).
- Regra do dono: gravar e enviar a cada etapa (`git add` dos arquivos da etapa, `git commit`, `git push`).
- Item 20 da fila indiana (`~/.config/fila-indiana/fila.tsv`). Ao terminar: `fila-indiana fim iaorg "<resultado>"` e fazer o que a saída mandar. Decisões do dono já registradas em a lista de decisões do dono (fora do repositório) (quando abrir o PR, nome da biblioteca, mundo da vitrine).

## O que já está gravado e enviado

| Parte | Commit |
|---|---|
| Motor de mundos, kit, arquétipos, `/mundo.html`, câmera de fotos, contrato | `6bf31ca` |
| Roteiro, retomada, contrato da estação e da vitrine | `b5eb2c5` |
| Ganchos no servidor e no app (`snapshotHooks`, `hub.taps`, aviso `estacao`) | `0c096f8` |
| Estação ao vivo: `server/station.js`, hooks e skill do plugin, simulador, testes | `91b44ad` |
| Vitrine pública e telas: `server/vitrine.js`, `public/mundos-ui.js`, testes | `bf98536` |
| Seis mundos, primeira versão (todos carregam sem erro, dentro do orçamento) | `00f9823` |

Os testes `scripts/test-station.mjs` e `scripts/test-vitrine.mjs` passam, e os 7 testes antigos do projeto também.

## O que mudou depois das 20h25

- O aplicativo reiniciou às 20h20 e derrubou as oito equipes (as sete de mundo e a auditoria) antes de qualquer mudança em arquivo. Nada se perdeu do que estava gravado. A pasta temporária foi apagada junto.
- Gravado depois: correções do motor (`a938b0f`: etiqueta sem classe repetida, balão só quando a atividade muda, câmera com `--v`, `--ate` e `--js`), a seção 14 do `README.md`, os testes novos no CI e as fotos de registro em `docs/chegada/fotos/`.
- **Ponta a ponta conferida às 20h15:** empresa de demonstração, servidor real, o simulador da estação com commits de verdade (10 eventos, todos 204) e três pessoas trabalhando ao vivo pela API. A vitrine recebeu só código opaco, tipo de evento e, no commit, tipo e tamanho. O Claude Code de linha de comando desta máquina não está logado (`claude auth status`), então uma sessão real com modelo não rodou; o validador oficial (`claude plugin validate plugins/iaorg`) aprova o plugin e reconhece os 7 hooks.

## DIREÇÃO NOVA DO ANDRÉ (30/11, por volta das 22h): vale por cima de tudo o que está abaixo

Ele viu a versão pública e reprovou com dureza: achou o resultado péssimo, proibiu publicar de novo naquele estado e disse que não há pressa, porque a qualidade vem antes.

- **O site público está fechado** (`mundos/portao.json`, `aberto: false`: publica só uma página vazia). **Só reabre com o OK dele, depois de ele ver.** Nada vai ao ar antes disso.
- **Um único mapa aprovado**: a Arena das Três Rotas. Pediu um nível de detalhe maior e o código refeito do zero.
- O escritório como modelo foi reprovado sem meio-termo, e a interação também, por não passar de falas. Ele liberou reescrever o motor e o que o Leandro construiu.
- Ele pediu a trajetória real da empresa narrada e publicada de fato na internet, aberta ao público: a história real da empresa no mapa, seguida ao vivo.
- Um enredo **no comando de tudo o que se move**, para ser visto em poucos minutos.
- Os heads têm equipes, a equipe vota a nota, **mínimo 9,5**, senão refaz.
- **A fila antiga de equipes (abaixo) está cancelada.** O que ficou pela metade na pasta de trabalho não deve ser retomado sem reler esta direção. A espinha de dados (estação, vitrine, ponte) continua valendo.

A direção inteira está em [`../arena/DIRECAO.md`](../arena/DIRECAO.md); o pedido da primeira equipe (mapa e motor), em [`../arena/equipes/mapa.md`](../arena/equipes/mapa.md).

O roadmap vivo, com todas as fases e itens, está em [`../arena/ROADMAP.md`](../arena/ROADMAP.md); todas as equipes, os júris e o protocolo do voto, em [`../arena/equipes/LEIA.md`](../arena/equipes/LEIA.md).

**Estado às 23h45:** o dono autorizou o download. Os três pacotes KayKit (Medieval Hexagon, Dungeon Remastered, Halloween Bits) estão em `/hd/home/obra/iaorg-apoio/kaykit/`, fora do repositório, com licença CC0 conferida no `LICENSE.txt` de cada um; o pedido da equipe do mapa já diz quais modelos usar e como. **Nada do mapa novo foi construído ainda.**

**Próximo passo:** rodar `claude-ritmo iaorg`. Com LIBERADO, disparar **um** agente Opus (`model: "opus"`, em segundo plano) com "leia `docs/arena/DIRECAO.md` e `docs/arena/equipes/mapa.md` e entregue". Com SEGURE, `claude-ritmo --esperar iaorg` em segundo plano (a janela de 5 horas vira à 01h49). Depois: abrir as fotos como diretor de arte, exigir os quatro votos com mediana 9,5 ou mais, gravar, enviar aos dois remotos e mostrar ao dono em privado. Nada público antes de ele ver.

## Estado às 21h35 (janela de 5 horas em 51%)

**No ar:**
- **Pública:** `https://iaorg-mundos.netlify.app`, publicada por Git a partir do fork `bahuan-coding/iaorg` (remoto `bahuan`), ramo `feat/mundos-e-estacao-ao-vivo`, pasta base `mundos/`. Site Netlify `iaorg-mundos`, id `1cad471c-f2b6-45b0-b87e-639fcffd6fd6`, na equipe pessoal. Fora dos buscadores (`noindex`). Enviar sempre para os dois remotos: `git push origin` e `git push bahuan`.
- **Interna:** contêineres `iaorg-interna` (aplicativo em `127.0.0.1:3900`, Keycloak em `127.0.0.1:8981`), a partir da cópia limpa em `/hd/home/obra/iaorg-interna`. **Ainda não conferida de ponta a ponta:** a equipe foi parada no meio.

**Gravado:** a visão do RPG, o comitê de heads, as interfaces e o pedido de cada equipe (`docs/rpg/`), o motor preparado com observadores, a fonte da vitrine com dois transportes, o esqueleto do site público e a estimativa de custo (`docs/chegada/CUSTOS.md`).

**O que aconteceu com as equipes:** às 21h25 quinze equipes foram disparadas em paralelo (ordem das 21h). Em dez minutos a janela de 5 horas foi de 15% para 41%, o `claude-ritmo` mandou segurar e a ordem mais recente do dono é **fila indiana no IAORG**. As quinze foram paradas às 21h32. Nada se perdeu: o que escreveram está na pasta de trabalho, sem gravar no git.

**Arquivos pela metade na pasta de trabalho (não gravar antes de a equipe terminar):**
- Estação: `plugins/iaorg/hooks/estacao.mjs`, `server/station.js`, `server/vitrine.js`, `public/assinatura.js` (o `scripts/test-vitrine.mjs` falha em duas conferências enquanto isso);
- Sistemas de RPG: `public/rpg.js`, `server/rpg.js`, `scripts/test-rpg.mjs`;
- Som: `public/som/motor.js`, `public/som/teoria.js`;
- Narrativa: `public/narrativa/index.js`;
- Encenação: `public/worlds/kit.js`;
- Mundos: `public/worlds/ilhas-de-artilharia.js`, `public/worlds/posto-orbital.js`;
- Interna: `docker-compose.interna.yml`, `scripts/interna.sh`.

## O que falta, em ordem (uma equipe por vez)

Antes de cada uma: `claude-ritmo`. Se disser SEGURE, rodar `claude-ritmo --esperar iaorg` em segundo plano e só continuar quando ele terminar. Cada equipe tem o pedido em `docs/rpg/equipes/<nome>.md`; o disparo é um agente Opus com "leia `docs/rpg/equipes/LEIA.md` e `docs/rpg/equipes/<nome>.md`; os seus arquivos já existem pela metade, continue a partir deles". Ao terminar: conferir (testes, fotos), gravar, enviar aos dois remotos.

1. **No ar, interna** (`interna.md`): terminar a ponta a ponta com o usuário de teste e as fotos do escritório logado.
2. **Estação** (`estacao.md`): a assinatura do pedido, o comitê, os gestos, a torcida.
3. **Encenação** (`encenacao.md`): feitiço, conselho, criatura, nível, torcida, modos leve e pesado.
4. **Interface de Jogo** (`interface.md`): grupo, missões, crônica, ficha, todas as interações; o celular.
5. **Trilha Sonora e Som** (`som.md`).
6. **Sistemas de RPG** (`sistemas.md`).
7. **Narrativa** (`narrativa.md`).
8. **No ar, pública** (`publica.md`): a ponte e a carga leve (hoje 6,2 MB até o primeiro mundo; a meta é 2,5 MB).
9. **Biblioteca Arcana** (`biblioteca-arcana.md`), do zero.
10. **Os seis mundos** (`mundos.md`), um por vez.
11. **Rodada 1 do comitê de heads** (`docs/rpg/COMITE.md`), em Fable, e as correções pelas menores notas.
12. Prova com uma sessão real do Claude Code (depende do login da linha de comando) e a mensagem ao Leandro (depende do "pode enviar" do dono).

## Como conferir o que já existe

```bash
node scripts/mundo-dev.mjs
```

Abrir `http://localhost:4173/mundo.html?mundo=cidadela-de-gelo` (ou outro id), trocar de mundo no seletor, ou `?repo=dono/nome` para a reprise de um repositório público.
