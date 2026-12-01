# Fase 13 · A versão interna, com login (`AR-INTE`)

[← Roadmap](../ROADMAP.md) · Constrói: [`interna`](../equipes/interna.md) · Júri e régua: no mesmo arquivo · Acervo: [tópico "interna"](../ACERVO.md#interna)

## Objetivo

A versão com login, presa nesta máquina, conferida de ponta a ponta, mostrando o trabalho real do dono: os repositórios dele, os commits, as entregas e os objetivos, com os nomes de verdade. É aqui que o dono vê a Arena em privado, antes de qualquer coisa pública. Nada do que é interno sai da máquina.

## O que o dono vê quando a fase fecha

Entra com a conta dele, abre a Arena e vê o próprio trabalho: o objetivo real no Núcleo, as três frentes dele nas rotas, o herói dele soltando habilidades conforme ele pede, o mensageiro quando uma entrega vai ao ar. Assiste à reprise do dia. Diz se está bom.

## Estado em 01/12/2026, 00h55 (medido)

- Os três contêineres do projeto `iaorg-interna` estão de pé há três horas. O Keycloak (`127.0.0.1:8981`) e o banco estão saudáveis.
- **O aplicativo não responde.** O contêiner `iaorg-interna` está marcado "unhealthy", com 400 checagens seguidas falhando. Causa medida: dentro do contêiner o aplicativo escuta na porta 3900 (a variável `PORT=3900` do arquivo de ambiente chega a ele), mas a porta publicada e a checagem de saúde apontam para a 3000. Por isso `127.0.0.1:3900` não devolve nada.
- A cópia limpa de onde a imagem saiu (`/hd/home/obra/iaorg-interna`) está no commit `51608b4`, cinco commits atrás do ramo.
- A pasta de cópias de segurança (`/hd/backup/iaorg-interna/`) não existe: o comando `copia` nunca rodou.
- O arquivo de usuários de teste (`keycloak/dev-test-users.md`) não existe, nem na pasta de trabalho nem na cópia limpa: não há registro de usuário de teste criado.
- `docker-compose.interna.yml` e `scripts/interna.sh` não estão gravados no git.
- A ponta a ponta nunca foi conferida: a equipe antiga foi parada no meio.

## Épicos e itens

### Épico A · De pé de verdade

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-INTE-001 | Corrigir o defeito de porta: o aplicativo, a porta publicada e a checagem de saúde têm que usar a mesma porta dentro do contêiner. | — | interna | interna | `curl http://127.0.0.1:3900/healthz` devolve `{"ok":true}` e o contêiner fica "healthy" | saída do `curl` e de `docker ps` | P | a fazer |
| AR-INTE-002 | Os três contêineres saudáveis por 24 horas seguidas. | AR-INTE-001 | interna | interna | nenhuma checagem falha em 24 horas | registro de saúde do Docker | P | a fazer |
| AR-INTE-003 | Atualizar a cópia limpa para o último commit do ramo, com o comando `atualizar`. | AR-INTE-001 | interna | interna | o commit no ar é o último do ramo; `estado` mostra o commit | saída de `scripts/interna.sh estado` | P | a fazer |
| AR-INTE-004 | Conferir um a um os comandos de `scripts/interna.sh`: `subir`, `parar`, `estado`, `atualizar`, `registros`, `copia`, `usuario-teste`. | AR-INTE-001 | interna | interna | cada comando faz o que o cabeçalho do script diz, numa máquina limpa de estado | registro de cada execução | M | a fazer |
| AR-INTE-005 | Cópia de segurança e volta: guardar banco, dados e arquivo de ambiente, e restaurar numa instância de teste. | AR-INTE-004 | interna | plataforma | a instância restaurada abre com os mesmos dados | registro da restauração | M | a fazer |
| AR-INTE-006 | Só nesta máquina: nada escuta fora de `127.0.0.1` e a rede local não alcança. | AR-INTE-001 | interna | privacidade | a lista de portas mostra só `127.0.0.1`; outra máquina da rede não conecta | lista de portas e tentativa de fora | P | a fazer |
| AR-INTE-007 | Gravar no git `docker-compose.interna.yml` e `scripts/interna.sh` depois de conferidos. | AR-INTE-004 | direção | interna | os dois arquivos estão no ramo e a imagem sobe a partir da cópia limpa, sem arquivo da pasta de trabalho | `git log` dos dois arquivos | P | a fazer |

### Épico B · Ponta a ponta com um usuário de teste

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-INTE-008 | Usuário de teste local, criado pela administração do Keycloak, com senha gerada e guardada só num arquivo ignorado pelo git. | AR-INTE-001 | interna | privacidade | a senha não aparece em resposta, registro nem commit | busca pela senha nos registros | P | a fazer |
| AR-INTE-009 | `scripts/foto-interna.mjs`: entra pela tela de login sem tela e fotografa qualquer página logada. | AR-INTE-008 | interna | testes | o script fotografa o escritório e a Arena logados | duas fotos | M | a fazer |
| AR-INTE-010 | Login, cadastro de uma empresa de teste e chegada ao escritório, com uma foto de cada passo. | AR-INTE-009 | interna | interna | os seis passos do cadastro terminam sem erro no console | seis fotos e o registro do console | M | a fazer |
| AR-INTE-011 | Token criado em Ajustes, o simulador da estação apontado para a interna, e o herói do usuário de teste na Arena, com o commit virando onda. | AR-INTE-010, AR-INTE-013, AR-DADO-026 | interna | dados | dez eventos aceitos e os dez visíveis como lances | registro do simulador e fotos | M | a fazer |
| AR-INTE-012 | `docs/arena/INTERNA.md`: como o dono usa, em passos curtos (subir, criar a conta, ligar a estação, parar, atualizar, guardar a cópia). | AR-INTE-004 | interna | acervo | uma pessoa segue o documento do zero e chega à Arena logada | ficha de quem seguiu | P | a fazer |

### Épico C · A Arena dentro do aplicativo logado

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-INTE-013 | A Arena com sessão: a página usa a fonte interna, com os nomes reais e o título real do objetivo. | AR-DADO-025, AR-DADO-026 | interna + dados | privacidade | sem sessão, a página interna não entrega nada; com sessão, entrega o detalhe | teste de acesso e par de fotos | M | a fazer |
| AR-INTE-014 | A entrada da Arena no aplicativo: um botão na tela principal, sem mudar o resto do que o projeto base faz. | AR-INTE-013 | interna | interface | a mudança no aplicativo base cabe em poucas linhas e os sete testes antigos seguem passando | o diff e a saída dos testes | P | a fazer |
| AR-INTE-015 | Papéis: dono e administrador veem tudo da empresa; membro vê o que a empresa permite; ninguém de fora. | AR-INTE-013 | interna | privacidade | três usuários de teste, um de cada papel, veem o que a regra diz | teste de acesso com os três | M | a fazer |
| AR-INTE-016 | Escolher a Arena como a tela do time, em Ajustes, no lugar do escritório. | AR-INTE-014 | interna | interface | a escolha vale para a empresa e pode ser desfeita; na nossa instância interna, a Arena é a tela de entrada | par de fotos | P | a fazer |

### Épico D · O trabalho real do dono

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-INTE-017 | A conta do dono, criada por ele. Ninguém digita a senha por ele. | AR-INTE-002 | dono | — | o dono entra com a própria conta | o dono confirma | P | a fazer |
| AR-INTE-018 | A empresa real do dono na interna, com os repositórios ligados só para leitura, pela integração do GitHub que o projeto base já tem. | AR-INTE-017 | interna | privacidade | o acesso é só de leitura; nenhum dado dos repositórios sai da máquina | teste de rede com a interna no ar | M | a fazer |
| AR-INTE-019 | O histórico dos repositórios do dono vira as partidas passadas (a campanha interna), guardadas só no volume da interna. | AR-INTE-018, AR-DADO-015, AR-CAMP-005 | interna + campanha | campanha | os capítulos internos abrem com sessão e não existem em nenhum outro lugar | teste de acesso e busca no repositório | M | a fazer |
| AR-INTE-020 | Os objetivos reais: o dono escreve o objetivo e os marcos; o Núcleo e as torres seguem. | AR-INTE-017, AR-CAMP-013 | interna | campanha | o objetivo escrito aparece no Núcleo da interna e não aparece em nenhuma saída pública | par de fotos e teste de vazamento | M | a fazer |
| AR-INTE-021 | As frentes de trabalho do dono viram as três rotas: ele escolhe o agrupamento numa tela. | AR-INTE-018, AR-PART-008 | interna | partida | a escolha fica guardada e a regra da partida a respeita | teste e foto da tela | P | a fazer |
| AR-INTE-022 | A estação do dono ligada. Precisa da linha de comando do Claude Code logada nesta máquina ou do hook de git puro. | AR-DADO-030, AR-INTE-013, AR-INTE-017 | interna + dados | dados | um commit do dono vira onda na Arena interna em menos de 2 s | gravação da tela | M | a fazer |
| AR-INTE-023 | Cada conversa de trabalho do dono com o Claude como um herói próprio, com código opaco de sessão. | AR-INTE-022, AR-PART-033 | interna + dados | partida | duas conversas ao mesmo tempo aparecem como dois heróis distintos | foto com os dois | M | a fazer |
| AR-INTE-024 | A mana real: a fração do orçamento de tokens enviada por um coletor local. | AR-DADO-021 | interna | dados | a barra da mana acompanha a leitura; só a fração trafega | teste de rede | P | a fazer |
| AR-INTE-025 | As entregas do dono: a publicação em produção dos projetos dele traz o mensageiro. | AR-DADO-017 | interna | dados | uma publicação de verdade vira o lance em até 1 minuto | registro com os dois horários | M | a fazer |
| AR-INTE-026 | Um dia inteiro de trabalho real conferido: o dia (commits, CI, publicações) comparado com a partida. | AR-INTE-022, AR-INTE-025, AR-DADO-038 | interna | dados | nenhum lance sem fato e nenhum fato coberto sem lance, num dia inteiro | ficha de observação com a tabela do dia | M | a fazer |
| AR-INTE-027 | O dono vê em privado: uma sessão com roteiro (o que mostrar e em que ordem), antes de qualquer coisa pública. | AR-INTE-026, AR-LANC-001 | direção | dono | o dono viu e disse o que aprova e o que não aprova | registro da sessão, com data e as frases dele | P | a fazer |

### Épico E · Para o time

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-INTE-028 | Passar para um servidor pequeno, sempre no ar, atrás de acesso com identidade, quando o time for entrar (a versão 2 dos custos). | AR-INTE-027 | plataforma | dono | a decisão do dono está registrada; se sim, a interna do servidor não é alcançada sem identidade | registro da decisão e teste de acesso | G | a fazer |
| AR-INTE-029 | Convites e segundo usuário: o autor do projeto base e o time entram, cada um ligando a própria estação. Fecha depois da decisão 8 do dono, fora da fila de antes da sessão. | AR-INTE-028 | interna | dono | cada convidado entra com a própria conta e liga a própria estação | o dono confirma | M | a fazer |
| AR-INTE-030 | Atualizar sem perder dados: mudança de versão com migração do estado testada. | AR-INTE-005 | interna | plataforma | atualizar de uma versão para a seguinte mantém empresa, heróis e capítulos | teste com cópia dos dados | M | a fazer |

## Riscos

- Declarar "no ar" o que só está "de pé". O estado de hoje mostra a diferença: três contêineres de pé e nenhum aplicativo respondendo.
- Dado real do dono escapar da máquina (por um teste, uma foto no repositório, uma gravação). As fotos da interna ficam fora do repositório.
- Mexer demais no aplicativo base e dificultar a volta ao projeto original.
- Depender de um login que só o dono pode fazer. Há caminho de reserva (`AR-DADO-030`).
- Disco cheio ao reconstruir imagens. Conferir o espaço antes.

## O que NÃO fazer

- Não expor a interna na internet nem na rede local.
- Não escrever senha em resposta, registro, documento ou commit.
- Não construir a imagem a partir da pasta de trabalho: só da cópia limpa do ramo.
- Não mexer nos contêineres nem nas portas de outros projetos desta máquina.
- Não pôr foto, gravação ou nome do trabalho real do dono no repositório.

## Diário da fase

- 30/11/2026, 21h28: a instância subiu a partir do commit `51608b4`; a equipe foi parada antes de conferir.
- 01/12/2026, 00h55: estado medido; defeito de porta encontrado e registrado em [`observacoes/interna/`](../observacoes/interna/).
