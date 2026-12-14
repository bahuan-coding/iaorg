# A versão interna: como usar

A versão com login, só nesta máquina. Tudo escuta em `127.0.0.1`: ninguém da rede chega nela. Os comandos rodam da pasta do repositório. A instância mora em `/hd/home/obra/iaorg-interna` (a cópia limpa do ramo) e as cópias de segurança em `/hd/backup/iaorg-interna/`. O código do app e do Keycloak que roda é sempre um commit, nunca a pasta de trabalho. A portaria vem de `docker-compose.interna.yml`: enquanto esse arquivo não estiver no git, ele é lido da pasta de trabalho, e uma mudança nele vai ao ar no próximo `subir` sem passar pelo Git. O `estado` avisa quando é assim e confere que o código da portaria no ar é o do arquivo.

## Endereços

| O quê | Onde |
|---|---|
| Entrar | http://127.0.0.1:3900 (sem sessão, leva ao login) |
| Arena da empresa | http://127.0.0.1:3900/arena |
| Escritório | http://127.0.0.1:3900/?escritorio=1 |
| Administração do Keycloak | http://127.0.0.1:8981/admin (usuário `admin`; a senha é `KC_ADMIN_PASSWORD` no `.env` da instância) |

Na frente do app fica a portaria (um contêiner pequeno, com o disco só para leitura; grava só na pasta `interna/` do volume de dados): ela confere a sessão, leva quem não entrou ao login e entrega a campanha da empresa só a quem pode ver.

## 1. Subir

```
scripts/interna.sh subir
scripts/interna.sh estado
```

Na primeira vez, `subir` clona o ramo na pasta da instância, gera o `.env` com segredos novos (permissão 600, fora do git) e constrói as imagens se faltarem (só com 10 GB livres no disco do Docker). Está pronto quando `estado` mostra `App: ok`, os quatro serviços `healthy` (banco, Keycloak, app e portaria) e `Exposição: só 127.0.0.1`.

Depois de reiniciar a máquina, a instância volta sozinha se o disco externo (`/hd`) estiver ligado no boot: o app e o Keycloak leem o código dele. Se o disco faltou ou atrasou, o Docker não tenta de novo. Com as rotinas instaladas (seção 10), o vigia sobe a instância em até 5 minutos depois que o disco voltar; sem elas, o `estado` mostra o app fora do ar, e `scripts/interna.sh subir` resolve (não apaga dados). Se foi parada com `parar`, ela continua parada até o próximo `subir`.

## 2. Criar a conta

A conta é sua: só você digita a senha.

1. Abra http://127.0.0.1:3900 (sem sessão, cai no login) e clique em **Criar conta e montar a empresa**.
2. Na tela **Crie sua conta**, preencha e-mail, senha (duas vezes), primeiro nome e sobrenome e clique em **Criar conta**. Não há confirmação por e-mail.
3. Monte a empresa em seis passos: Empresa, Você, Claude, Equipe, Integrações, Revisão. Claude e Integrações podem ser pulados: sem chave do Claude, a empresa roda em modo simulado.
4. No fim, abre o escritório (aba **Obra**).

Para entrar de novo: **Já tenho conta — entrar**. Com uma empresa criada, o login pede o e-mail numa tela e a senha na seguinte.

## 3. Ligar a estação

A estação faz o seu personagem acompanhar o que você faz no Claude Code. O plugin manda ao IAORG só o tipo de cada passo e números: nenhum texto de pedido, arquivo, saída de comando ou caminho (o contrato está em `docs/estacao/CONTRATO.md`).

1. Em **Ajustes → Acesso por IA (MCP)**, crie um token com nível **leitura** (basta para a estação). Ele aparece uma vez: copie na hora.
2. Instale o plugin a partir da cópia limpa, não do comando que Ajustes sugere (aquele baixa o plugin da internet). Rode dentro de cada repositório da empresa, no escopo `local`: a estação fica ligada só ali, e o trabalho de outra empresa não vai para esta.
   ```
   claude plugin marketplace add --scope local /hd/home/obra/iaorg-interna
   claude plugin install --scope local iaorg@iaorg
   ```
   O escopo `local` grava em `.claude/settings.local.json` do repositório: confira que esse arquivo está no `.gitignore` dele. O Claude Code pede o endereço (`http://127.0.0.1:3900`) e o token. Não ponha o token na linha de comando (nem em `--config`).
3. No Claude Code: `/iaorg:estacao ligar`. Para desligar: `/iaorg:estacao desligar`.
4. Em **Minha mesa → Minha estação ao vivo**: pausar, escolher o nível e aparecer ou não.

Os passos 2 e 3 dependem do seu login no Claude Code e ainda não foram feitos nesta máquina com a sua conta. O caminho do hook até o escritório foi conferido com o simulador (`scripts/simular-estacao.mjs`) e com um ouvinte do escritório: `node scripts/foto-interna.mjs --ouvir=60` mostra, por um minuto, cada passo que chega pelo tempo real (só o tipo e números, nunca texto).

## 4. Ver a Arena

1. Ponha a campanha da empresa no volume da instância (uma vez, e de novo quando a partida for refeita):
   ```
   scripts/interna.sh campanha --empresa=<id ou nome da empresa>
   ```
   Copia a pasta local da Arena (`public/arena/local/nossa-partida/`, fora do git) para o volume, presa àquela empresa: a gravação, o elenco, a linha do tempo, os fatos, as ações, o roteiro de cada episódio, as fotos e a marca do time. Com uma empresa só na instância, `--empresa` pode faltar. `scripts/interna.sh campanha --tirar` apaga a campanha do volume. Sem campanha, a Arena logada toca a partida de demonstração.
2. No escritório, o botão **Arena** (no canto de cima, à direita, do palco) abre `/arena`: a Arena toca a campanha da empresa, com os nomes reais, e a faixa no alto mostra a mana e os links **Escritório** e **Ajustes**. O botão e a seção **Arena** de Ajustes só existem depois que a entrada da Arena estiver no git do ramo e a instância for atualizada (`scripts/interna.sh atualizar`). Até lá, abra http://127.0.0.1:3900/arena direto.
3. O Episódio 1, a nossa história contada do começo, abre em http://127.0.0.1:3900/arena.html?fonte=nossa&episodio=1 (com sessão; sem ela, o login). Precisa da instância num commit que já tenha o episódio (`scripts/interna.sh atualizar`) e da campanha posta depois dele (passo 1), que leva o roteiro do episódio.
4. Quem vê: o dono e os administradores, sempre; os membros, só se a empresa liberar; quem não entrou vai ao login; outra empresa não vê. A campanha só sai pela portaria, com sessão: token de API não abre.

O seu herói também aparece no escritório, na Minha mesa (classe e contagem por tipo de commit), na Atividade e no diário de obra. Para ver o commit virar onda no escritório, escolha em **Ajustes → Mundo do escritório** a **Arena das Três Rotas**.

## 5. A Arena como tela do time

Em **Ajustes → Arena** (dono e administradores):

- **Tela do time**: **Escritório** (como sempre) ou **Arena**. Com **Arena**, quem pode ver a campanha entra direto na Arena; o escritório fica a um clique, na faixa do alto. Quem não pode ver a campanha continua entrando no escritório.
- **Membros também veem a campanha**: desmarcado, só o dono e os administradores veem; quem é de fora da empresa nunca vê.
- **Abrir a Arena**: o mesmo que o botão do palco.

## 6. A mana

A barra azul da faixa é a fração do orçamento de uso do Claude que ainda resta, lida de `claude-orcamento --linha`:

```
scripts/interna.sh mana
scripts/interna.sh mana --seguir
```

O primeiro lê uma vez; o segundo lê de 5 em 5 minutos enquanto o terminal ficar aberto (`--seguir=<segundos>` muda o intervalo, no mínimo 30). Só a fração e a hora da leitura entram na instância: nenhum token, conta ou segredo. A barra muda sozinha, sem recarregar a página; uma leitura com mais de duas horas aparece apagada.

O coletor que segue sozinho, sem terminal aberto e de volta depois de reiniciar a máquina, é a rotina `iaorg-interna-mana.service` (seção 10): o mesmo `mana --seguir=300`, que o systemd reinicia em 1 minuto se cair. Um coletor ligado à mão antes da rotina (o `setsid nohup scripts/interna.sh mana --seguir …` de antes) é encerrado pelo `rotinas instalar`, pelo PID exato. Não use `pkill -f 'interna.sh mana --seguir'`: ele pegaria também o coletor da rotina e o de outra instância.

## 7. Parar

```
scripts/interna.sh parar
```

Os dados ficam nos volumes. Parada assim, a instância continua parada depois de reiniciar a máquina, e o vigia não a sobe: o `parar` grava a marca de parada de propósito, fora do repositório (`~/.local/state/iaorg-interna/iaorg-interna/parada-de-proposito`). O `parar` grava a marca antes de esperar a vez e de novo depois de pegá-la: um `subir` ou um `atualizar` que estivesse na frente, ou o fim de um `restaurar`, não a desfaz, e a instância termina parada. O `subir` e o `atualizar` tiram a marca. O `restaurar` grava a dele antes de mexer na instância (para o vigia não subir dados pela metade se a volta parar no meio) e, no fim, quando a volta dá certo, tira só a dele: a de um `parar` pedido durante a volta fica valendo. O `estado` mostra a marca. Uma instância parada antes desta versão do script não tem a marca: se ela for para continuar parada, rode `parar` de novo antes de instalar as rotinas.

## 8. Atualizar

```
scripts/interna.sh atualizar
```

Anda a cópia limpa até o último commit do ramo (só avança; se o ramo foi reescrito, para e avisa) e recria o app. Só entra no ar o que está no git. No fim, com a rotina do coletor da mana instalada (seção 10), reinicia o coletor: ele é um processo que leu o script ao começar e só passa a rodar o código novo depois de recomeçar. Um coletor ligado à mão segue com o código de antes, e o `atualizar` avisa. Imagem nova só quando mudam `Dockerfile`, `.dockerignore`, `package.json`, `package-lock.json`, `keycloak/Dockerfile` ou o tema de login (`keycloak/themes`), e só com 10 GB livres no disco do Docker.

## 9. Guardar a cópia

```
scripts/interna.sh copia
```

Guarda em `/hd/backup/iaorg-interna/<data-hora>/` o banco do Keycloak, os dados do app (com a lista sha256), o `.env` e uma impressão digital da instância (usuários e o que o app entrega). Ficam as 14 mais novas. A cópia tem os segredos: não a leve para fora desta máquina.

- Conferir que a cópia volta, sem tocar na instância: `scripts/interna.sh ensaio-volta`. Ele restaura a última cópia numa instância de teste, nas portas 3901 e 8982, e compara com a impressão digital. Depois volta uma segunda vez por cima da instância de teste de pé, como seria na principal, com a pasta das cópias cheia. No fim apaga a instância de teste e as cópias dela.
- Voltar uma cópia nesta instância: `scripts/interna.sh restaurar /hd/backup/iaorg-interna/<data-hora>`. Antes, guarda o estado atual numa cópia nova; a cópia pedida nunca sai na rotação, mesmo sendo a mais velha. Durante a volta, o app, o Keycloak e a portaria ficam parados. No fim, o comando confere o banco, os dados e o que a portaria vê. A leitura da mana continua a de antes da volta.

## 10. As rotinas: o vigia e o coletor da mana

Duas rotinas de usuário do systemd. Instale uma vez, depois que esta versão do script estiver no ramo e na cópia limpa (`scripts/interna.sh atualizar`):

```
scripts/interna.sh rotinas instalar
scripts/interna.sh rotinas estado
scripts/interna.sh rotinas tirar
```

- **O vigia** (`iaorg-interna-vigia.timer`, que roda `iaorg-interna-vigia.service` a cada 5 minutos; a primeira rodada sai logo depois de instalar) confere a instância inteira em toda rodada: os quatro contêineres, o app (`http://127.0.0.1:3900/healthz`) e o login (o Keycloak, em `http://127.0.0.1:8981`). O `/healthz` do app não depende do Keycloak nem do banco: com um deles fora, o login cai e o `/healthz` continua respondendo, por isso o vigia olha os quatro. Se algo falha, olha de novo 10 segundos depois e, se continuar assim, põe a instância de pé do jeito mais leve que resolve:
  - algum dos quatro contêineres fora (parado, ausente, pausado), mesmo com o app respondendo: sobe tudo como o `subir`, sem construir imagem e sem gerar `.env`;
  - os quatro de pé, mas o app não responde nem por dentro do contêiner dele (travado): reinicia só o app;
  - o app responde por dentro, mas a portaria não: reinicia só a portaria;
  - o app e a portaria respondem, mas o login não (o Keycloak travado): reinicia só o Keycloak.
- **O vigia não faz nada:** com a marca de parada de propósito (seção 7), conferida no começo da rodada e de novo logo antes de cada ação (um `parar` pedido no meio da rodada vale); sem o disco da instância (a cópia limpa, com o código que o app monta); enquanto outra operação mexe na instância; e com um contêiner de pé há menos de 3 minutos, que pode estar acordando. `subir`, `parar`, `atualizar`, `copia`, `restaurar`, `ensaio-volta`, `campanha` e `remover` pegam a mesma trava (um `flock`): uma operação espera a outra, e o vigia não espera, passa a rodada. Subir no meio de uma volta estragaria os dados. O `flock` não é fila: quem pega a trava primeiro não é quem pediu primeiro (por isso o `parar` grava a marca de novo depois de pegá-la).
- **Sem os volumes de dados, o vigia não sobe:** se os contêineres saíram junto com os volumes (`iaorg-interna_pg-data` e `iaorg-interna_iaorg-data`), subir criaria volumes novos e uma instância vazia (o realm do zero e nenhuma empresa), e isso pareceria uma volta. O vigia avisa no nível atenção e deixa a escolha: voltar uma cópia (`restaurar`, seção 9) ou, se for para começar do zero, `subir`.
- **O coletor da mana** (`iaorg-interna-mana.service`) é o `mana --seguir=300` como serviço: de pé desde o login e de volta sozinho em 1 minuto se cair; sem o disco, tenta de novo a cada minuto. Ele roda o script que leu ao começar: o `atualizar` o reinicia no fim (seção 8), e ele passa a ler com o código novo. O vigia não precisa: cada rodada é um processo novo.
- **Avisos** pelo notificador da máquina, se houver, numa vaga por instância, só quando o vigia age (nível info) ou falha (nível atenção; a linha fecha sozinha quando o app e o login voltam a responder). Rodada sem problema não avisa.
- **Onde fica o quê:** as unidades em `~/.config/systemd/user/`, escritas pelo `instalar` com os caminhos da cópia limpa desta máquina (nenhum caminho desta máquina vai para o repositório); a marca, a trava e o registro do vigia em `~/.local/state/iaorg-interna/iaorg-interna/`: `vigia.ultima` (a última rodada) e `vigia.log` (as rodadas em que ele agiu ou falhou). O registro completo: `journalctl --user -u iaorg-interna-vigia -u iaorg-interna-mana`. Uma rodada à mão: `scripts/interna.sh vigia`.
- **O `instalar`** recusa enquanto a cópia limpa não tiver o vigia (rode `atualizar` antes) e enquanto a instância estiver fora do ar sem a marca: o vigia a subiria na primeira rodada, então a escolha vem antes (`subir` para no ar, `parar` para parada de propósito). Com as rotinas de pé, encerra o coletor da mana ligado à mão desta instância pelo PID exato: o processo cuja linha de comando é `interna.sh mana --seguir…` com o projeto desta instância no ambiente, fora o da rotina, e o `sleep` em que ele estava. O de outra instância fica.
- **O `tirar`** desliga e apaga as três unidades, depois de esperar uma rodada do vigia que esteja agindo; a marca, se houver, fica. O `remover --sim` de uma instância de teste tira as rotinas dela, a marca e a trava.

Conferido em 14/12/2026 numa instância descartável (portas 3911 e 8991): com a marca, o vigia não age; o contêiner do app parado sem a marca volta (e os quatro parados também); com um `copia` rodando, o vigia não age, e `restaurar`, `atualizar` e `parar` esperam a trava; o app travado (o processo do Node parado com SIGSTOP) é reiniciado sozinho, sem mexer nos outros três contêineres, e a portaria travada também; com a porta tomada por outro programa, o vigia avisa que não conseguiu. O `instalar` foi ensaiado sem instalar nada (as unidades numa pasta à parte, conferidas com `systemd-analyze verify`, e um `systemctl` dublê): ele encerrou pelo PID o coletor ligado à mão desta instância e o `sleep` dele, e deixou de pé o de outra instância.

Depois da auditoria do mesmo dia, de novo na instância descartável: o Keycloak parado e o Keycloak travado (SIGSTOP), com o `/healthz` respondendo, voltam pelo vigia; um `parar` pedido no meio da rodada do vigia e um `parar` pedido durante um `restaurar` valem (a instância termina parada, com a marca); sem os volumes de dados, o vigia não sobe nada e avisa; o `atualizar` reinicia o coletor da rotina. `node scripts/test-interna.mjs` refaz esses casos sem Docker, com dublês, também o `subir` e o `parar` na mesma fila com o `subir` pegando a trava primeiro, e a exclusão da pasta local da Arena (seção "O que fica só nesta máquina") conferida com o rclone.

## Outros comandos

| Comando | O que faz |
|---|---|
| `scripts/interna.sh registros [iaorg\|portaria\|keycloak\|postgres] [-f]` | as últimas linhas dos registros |
| `scripts/interna.sh usuario-teste [e-mail]` | cria ou renova um usuário de teste (só e-mail terminado em `.invalid`); a senha vai só para `keycloak/dev-test-users.md` da instância (permissão 600, fora do git) |
| `scripts/interna.sh campanha [--empresa=…]` · `campanha --tirar` | põe ou tira a campanha da empresa no volume (passo 4) |
| `scripts/interna.sh mana [--seguir[=segundos]]` | lê a fração do orçamento (passo 6) |
| `scripts/interna.sh vigia` | uma rodada do vigia, à mão (seção 10) |
| `scripts/interna.sh rotinas instalar\|tirar\|estado` | as rotinas do vigia e do coletor da mana (seção 10) |
| `node scripts/foto-interna.mjs --pagina=/arena` | fotografa uma página logada com o usuário de teste; `--roteiro=cadastro`, `--roteiro=estacao` e `--roteiro=arena` refazem a ponta a ponta (o último: o botão, a Arena da empresa, a seção em Ajustes, a tela do time e a volta, desfazendo a escolha no fim). `--pasta` e `--saida` relativos valem a partir da pasta de fotos de fora do repositório; destino dentro de um repositório git é recusado; `--onde` só mostra onde as fotos cairiam |
| `node scripts/foto-interna.mjs --papeis` | sem navegador: confere o que o dono, um administrador, um membro e alguém de fora recebem da Arena (os três últimos criados antes com `usuario-teste`, e-mails `admin.interna@`, `membro.interna@` e `fora.interna@iaorg.invalid`), e que perder o papel e sair valem no pedido seguinte |
| `node scripts/foto-interna.mjs --ouvir=60` | sem navegador: mostra os passos da estação que chegam ao escritório pelo tempo real |
| `IAORG_INTERNA_PROJETO=<nome> scripts/interna.sh remover --sim` | apaga uma instância de teste (contêineres, volumes e pasta); recusa a principal |

## O que fica só nesta máquina

- O app e o Keycloak escutam só em `127.0.0.1` (3900 e 8981); o banco não é publicado.
- Segredos só em arquivos da instância, com permissão 600 e fora do git: `.env`, `keycloak/dev-test-users.md` e `.env.estacao-teste`.
- Sem sessão, a portaria leva a raiz (`/`) e as páginas de apresentação do produto ao login: essas páginas carregam uma etiqueta de anúncios de terceiros e não abrem aqui. Logado, as páginas conferidas (cadastro, escritório, Ajustes, Minha mesa, Atividade e Arena) não chamam nada fora da máquina.
- A campanha, com os nomes reais, fica nestes lugares, e só neles:
  - a pasta local da Arena (`public/arena/local/`, ignorada pelo git);
  - o volume da instância;
  - cada cópia de segurança (permissão 600, numa pasta 700, fora da nuvem);
  - durante o `ensaio-volta`, a instância de teste e as cópias dela, apagadas no fim.

  A Arena a lê pela portaria, com sessão; ela não está na imagem, na cópia limpa nem no repositório.
- A mana guarda só uma fração e uma hora.
- A portaria marca as páginas que entrega com um cookie sem segredo (`iaorg_portaria=1`): é assim que o aplicativo sabe que está na versão interna e mostra a Arena em Ajustes. Sem portaria (o projeto base), ele nem pergunta.
- **A pasta local da Arena sai desta máquina só cifrada.** A rotina de cópia desta máquina leva a pasta dos repositórios para a nuvem; a lista de exclusões dela tira `public/arena/local/` (uma linha `public/arena/local/**`), e a campanha, com os nomes reais, sai só pela parte cifrada da mesma rotina. O `estado` confere a exclusão com o próprio rclone, como a rotina a usa (dois arquivos-isca no mesmo caminho, numa pasta temporária): uma linha que só parece tirar a pasta não engana, e o aviso aparece se a exclusão deixar de valer. O que subiu antes da exclusão não some sozinho (a rotina nunca apaga na nuvem): apagar é um passo à parte, à mão. A pasta da instância, a das cópias e a pasta de apoio não estão na rotina.
- Sem chave do Claude, nada vai para fora. Com a chave (Ajustes), o texto das tarefas e das conversas dos agentes vai para a API do Claude.

## Se algo falhar

- `scripts/interna.sh estado` mostra a saúde, o commit no ar, as portas, a última cópia, a campanha e a mana; `scripts/interna.sh registros iaorg` mostra o que o app disse, e `registros portaria`, o que a portaria disse.
- O escritório não tem o botão **Arena**, ou Ajustes não tem a seção **Arena**: a instância está num commit de antes da entrada da Arena. Rode `scripts/interna.sh atualizar`.
- A Arena abre a partida de demonstração em vez da campanha: falta a campanha no volume (`scripts/interna.sh campanha`) ou a sessão é de um membro sem a liberação em Ajustes.
- O app não responde depois de reiniciar a máquina (o disco externo não estava ligado no boot): `scripts/interna.sh subir` (não apaga dados).
- A Arena logada mostra a demonstração, os ajustes dão erro 500 ou o `estado` diz "Campanha: nenhuma" com a campanha no volume: a portaria ficou presa a uma pasta trocada debaixo dela (acontecia com o `restaurar` de antes de 03/12/2026). Reinicie-a: `docker restart iaorg-interna-portaria`.
- O `restaurar` parou no meio: a instância fica parada, e a marca de parada ("restaurar em curso…", no `estado`) segura o vigia. A cópia do estado de antes da volta está na pasta das cópias; rode de novo o mesmo `restaurar` ou suba com `subir` (os dois tiram a marca).
- Na tela, "o vigia agiu": a instância tinha caído e o vigia a pôs de pé. O que houve está em `scripts/interna.sh rotinas estado` (as últimas ações) e em `journalctl --user -u iaorg-interna-vigia`.
- Na tela, "o vigia não conseguiu": ele tentou e a instância não voltou (porta tomada por outro programa, imagem faltando, Docker fora do ar), ou não tentou porque os volumes de dados sumiram. O aviso diz o porquê. Depois de resolver, `scripts/interna.sh subir`; sem os volumes, volte antes uma cópia (`scripts/interna.sh restaurar /hd/backup/iaorg-interna/<data-hora>`).
- O vigia não sobe uma instância que deveria estar no ar: o `estado` mostra a marca de parada (rode `subir`), ou `rotinas estado` mostra a trava ocupada por uma operação que não terminou.
- A barra da mana parou de mudar depois de um `atualizar` feito antes desta versão do script: o coletor seguia com o código de antes. `systemctl --user restart iaorg-interna-mana` (o `atualizar` de agora faz isso sozinho).
- Esqueceu a senha: esta instância não manda e-mail. Troque na administração do Keycloak: realm `iaorg` → Users → a sua conta → Credentials.
