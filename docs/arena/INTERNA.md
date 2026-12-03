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

Depois de reiniciar a máquina, a instância volta sozinha se o disco externo (`/hd`) estiver ligado no boot: o app e o Keycloak leem o código dele. Se o disco faltou ou atrasou, o Docker não tenta de novo; o `estado` mostra o app fora do ar, e `scripts/interna.sh subir` resolve (não apaga dados). Se foi parada com `parar`, suba de novo com `subir`.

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

Para o coletor seguir sem terminal aberto:

```
setsid nohup scripts/interna.sh mana --seguir >> ~/iaorg-mana.log 2>&1 < /dev/null &
```

Para parar: `pkill -f 'interna.sh mana --seguir'`. Depois de reiniciar a máquina, ligue de novo.

## 7. Parar

```
scripts/interna.sh parar
```

Os dados ficam nos volumes. Parada assim, a instância continua parada depois de reiniciar a máquina.

## 8. Atualizar

```
scripts/interna.sh atualizar
```

Anda a cópia limpa até o último commit do ramo (só avança; se o ramo foi reescrito, para e avisa) e recria o app. Só entra no ar o que está no git. Imagem nova só quando mudam `Dockerfile`, `.dockerignore`, `package.json`, `package-lock.json`, `keycloak/Dockerfile` ou o tema de login (`keycloak/themes`), e só com 10 GB livres no disco do Docker.

## 9. Guardar a cópia

```
scripts/interna.sh copia
```

Guarda em `/hd/backup/iaorg-interna/<data-hora>/` o banco do Keycloak, os dados do app (com a lista sha256), o `.env` e uma impressão digital da instância (usuários e o que o app entrega). Ficam as 14 mais novas. A cópia tem os segredos: não a leve para fora desta máquina.

- Conferir que a cópia volta, sem tocar na instância: `scripts/interna.sh ensaio-volta`. Ele restaura a última cópia numa instância de teste, nas portas 3901 e 8982, e compara com a impressão digital. Depois volta uma segunda vez por cima da instância de teste de pé, como seria na principal, com a pasta das cópias cheia. No fim apaga a instância de teste e as cópias dela.
- Voltar uma cópia nesta instância: `scripts/interna.sh restaurar /hd/backup/iaorg-interna/<data-hora>`. Antes, guarda o estado atual numa cópia nova; a cópia pedida nunca sai na rotação, mesmo sendo a mais velha. Durante a volta, o app, o Keycloak e a portaria ficam parados. No fim, o comando confere o banco, os dados e o que a portaria vê. A leitura da mana continua a de antes da volta.

## Outros comandos

| Comando | O que faz |
|---|---|
| `scripts/interna.sh registros [iaorg\|portaria\|keycloak\|postgres] [-f]` | as últimas linhas dos registros |
| `scripts/interna.sh usuario-teste [e-mail]` | cria ou renova um usuário de teste (só e-mail terminado em `.invalid`); a senha vai só para `keycloak/dev-test-users.md` da instância (permissão 600, fora do git) |
| `scripts/interna.sh campanha [--empresa=…]` · `campanha --tirar` | põe ou tira a campanha da empresa no volume (passo 4) |
| `scripts/interna.sh mana [--seguir[=segundos]]` | lê a fração do orçamento (passo 6) |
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
- **A pasta local da Arena sai desta máquina hoje.** A rotina de cópia de segurança da máquina (de hora em hora) leva a pasta dos repositórios para a nuvem sem cifra, e a lista de exclusões dela não tira `public/arena/local/`: a campanha, com os nomes reais, sobe junto. O `estado` avisa enquanto for assim. Tirar é decisão do dono: uma linha `GitHub/iaorg/public/arena/local/**` em `~/.config/hd-sync/backup-excludes.txt` e, se ele quiser essa pasta fora da máquina, um par cifrado em `~/.config/hd-sync/backup-crypt-pares.txt`. O que já subiu fica lá (a rotina nunca apaga na nuvem); apagar também é decisão dele. A pasta da instância, a das cópias e a pasta de apoio não estão na rotina.
- Sem chave do Claude, nada vai para fora. Com a chave (Ajustes), o texto das tarefas e das conversas dos agentes vai para a API do Claude.

## Se algo falhar

- `scripts/interna.sh estado` mostra a saúde, o commit no ar, as portas, a última cópia, a campanha e a mana; `scripts/interna.sh registros iaorg` mostra o que o app disse, e `registros portaria`, o que a portaria disse.
- O escritório não tem o botão **Arena**, ou Ajustes não tem a seção **Arena**: a instância está num commit de antes da entrada da Arena. Rode `scripts/interna.sh atualizar`.
- A Arena abre a partida de demonstração em vez da campanha: falta a campanha no volume (`scripts/interna.sh campanha`) ou a sessão é de um membro sem a liberação em Ajustes.
- O app não responde depois de reiniciar a máquina (o disco externo não estava ligado no boot): `scripts/interna.sh subir` (não apaga dados).
- A Arena logada mostra a demonstração, os ajustes dão erro 500 ou o `estado` diz "Campanha: nenhuma" com a campanha no volume: a portaria ficou presa a uma pasta trocada debaixo dela (acontecia com o `restaurar` de antes de 03/12/2026). Reinicie-a: `docker restart iaorg-interna-portaria`.
- O `restaurar` parou no meio: a instância fica parada. A cópia do estado de antes da volta está na pasta das cópias; rode de novo o mesmo `restaurar` ou suba com `subir`.
- Esqueceu a senha: esta instância não manda e-mail. Troque na administração do Keycloak: realm `iaorg` → Users → a sua conta → Credentials.
