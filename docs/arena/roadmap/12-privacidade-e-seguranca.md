# Fase 12 · Privacidade e segurança (`AR-PRIV`)

[← Roadmap](../ROADMAP.md) · Constrói: [`privacidade`](../equipes/privacidade.md) · Júri e régua: no mesmo arquivo · Acervo: [tópico "privacidade"](../ACERVO.md#privacidade)

## Objetivo

Garantir que a versão pública nunca mostre o que é estratégico, que ninguém consiga tirar isso dela por ataque nem por dedução, e que cada pessoa decida se aparece. A regra é uma só: **lista do que pode sair; o que não está na lista não sai.** A equipe ataca antes de cada voto.

## O que o dono vê quando a fase fecha

Um relatório curto: o que um atacante conseguiu deduzir assistindo a uma semana da versão pública, e o que foi feito com cada dedução. E a lista, em uma página, do que a pública mostra e do que nunca mostra.

## Estado em 01/12/2026

- Feito e gravado: a vitrine montada por lista do que pode, o código opaco por pessoa, os limites contra abuso, a estação que começa desligada e a escolha de aparecer ou não. Uma auditoria corrigiu nove achados, cada um com teste (`b4c43c5`).
- `scripts/test-station.mjs` passa. `scripts/test-vitrine.mjs` falha hoje em 2 conferências, por causa dos arquivos pela metade (`AR-DADO-004`).
- Para a Arena, nada foi auditado: ela ainda não tem rotas nem gravações.
- O risco novo da Arena é a dedução. A partida mostra hora, volume, rotas e incidentes; isso diz muito, mesmo sem nenhum texto.

## Épicos e itens

### Épico A · O que a versão pública nunca mostra

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PRIV-001 | A lista do que pode sair (`docs/arena/PRIVACIDADE.md`): classe, nível, tipo de lance, tamanho, número da rota, hora, progresso do objetivo e faixa de mana. Mais nada. A lista parte do que a vitrine já entrega (`retratoPublico`, em `server/vitrine.js`): cada campo de hoje entra na lista ou sai da rota. Nenhum fica sem decisão. | AR-PART-001 | privacidade | privacidade | cada campo de cada rota pública está na lista; campo fora da lista reprova o teste | `scripts/test-vazamento.mjs` | M | a fazer |
| AR-PRIV-002 | A lista do que nunca sai: nome de pessoa (o primeiro nome só sai se o dono ligar a opção **e** a própria pessoa aceitar; sem o aceite dela, sai a classe), repositório, arquivo, assunto de commit, título de tarefa e título real de objetivo (o texto público que o dono escrever é outro campo, da lista do que pode), cliente, valor, texto de pedido, foco, runas, mana em número, e-mail e caminho. | AR-PRIV-001 | privacidade | privacidade | a empresa de segredos tem um exemplo de cada item da lista | leitura do arquivo da empresa de teste | P | a fazer |
| AR-PRIV-003 | Teste de vazamento da Arena: uma empresa de mentira cheia de segredos; nenhum aparece nas rotas públicas, na gravação pública, no HTML nem no vídeo exportado. | AR-PRIV-002, AR-DADO-025, AR-DADO-024 | privacidade | privacidade | zero ocorrências de qualquer segredo em qualquer saída pública | saída do teste | G | a fazer |
| AR-PRIV-004 | A montagem do site público confere: nenhum capítulo interno, nenhum documento que não seja do site, nenhum mapa de código com caminhos. | AR-PUBL-006, AR-CAMP-003 | privacidade + plataforma | privacidade | a montagem falha com um arquivo interno de isca | saída da montagem com a isca | M | a fazer |

### Épico B · Vazamento por dedução

Aqui nada "vaza" em texto. O atacante deduz. Cada item avalia o risco, propõe a proteção e leva a decisão ao dono quando for dele.

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PRIV-005 | Hora de trabalho: a pública mostra a hora de cada lance, e isso revela a rotina de cada pessoa. Proteção proposta: atraso (por exemplo, 15 minutos) e agrupamento. Vale também para as gravações públicas dos capítulos (`AR-PUBL-008`): sai a ordem e a duração; a hora exata de cada evento, não. | AR-DADO-025 | privacidade | privacidade | a opção de atraso existe e a decisão do dono está registrada | teste do atraso e o registro da decisão | M | a fazer |
| AR-PRIV-006 | Volume: o número de ondas revela o ritmo da empresa, para bem ou para mal. | AR-PRIV-001 | privacidade | privacidade | o parecer diz o que se deduz do número de ondas e termina em uma de duas linhas: proteção com teste, ou risco aceito pelo dono, com data | parecer em `AMEACAS.md` | P | a fazer |
| AR-PRIV-007 | Rotas são projetos: a divisão das ondas revela onde a empresa investe. A rota sai sem nome; avaliar se a ordem das rotas muda a cada partida. | AR-PART-008 | privacidade | privacidade | a rota pública nunca tem nome; a decisão sobre a ordem está registrada | teste e parecer | P | a fazer |
| AR-PRIV-008 | Incidentes: o Guardião na pública revela, na hora, que houve um incidente em produção. Proposta: na pública, o Guardião aparece só para auditoria planejada; incidente, só depois de resolvido ou nunca. | AR-PART-016 | privacidade | privacidade | a regra pública do Guardião está escrita e a decisão do dono, registrada | teste com incidente aberto e o registro | M | a fazer |
| AR-PRIV-009 | Mana: a faixa revela se a verba está no fim. Avaliar se a pública mostra a mana. | AR-DADO-022 | privacidade | privacidade | a decisão está registrada; se mostrar, é sempre faixa | parecer e teste | P | a fazer |
| AR-PRIV-010 | Identidade numa equipe pequena: classe, hora e tamanho dos commits podem apontar a pessoa. Avaliar um mínimo de pessoas ativas para mostrar a classe. | AR-PRIV-001 | privacidade | privacidade | com poucas pessoas, o atacante não consegue ligar herói a pessoa | relatório do ataque | M | a fazer |
| AR-PRIV-011 | O código opaco é estável: dá para seguir a mesma pessoa por meses. Avaliar a troca do código a cada capítulo. | AR-PRIV-010 | privacidade + dados | privacidade | entre dois capítulos, o atacante não liga os códigos da mesma pessoa | teste em `scripts/test-vazamento.mjs` | M | a fazer |
| AR-PRIV-012 | Reprise de repositório público: só dados que já são públicos no GitHub, sem cruzar com nada privado. | AR-PART-045 | privacidade | privacidade | a reprise funciona sem nenhuma chamada autenticada | relatório de rede | P | a fazer |
| AR-PRIV-013 | Relatório de dedução: o atacante recebe só o que a pública mostra durante uma semana (simulada) e escreve tudo o que conseguiu deduzir. | AR-PRIV-005, AR-PRIV-006, AR-PRIV-007, AR-PRIV-008, AR-PRIV-010, AR-PRIV-031 | privacidade | privacidade | cada dedução vira proteção com teste ou risco aceito pelo dono, com data | o relatório e a tabela de destino de cada dedução | G | a fazer |
| AR-PRIV-031 | Nível: o nível de cada herói ordena as pessoas por volume de trabalho, mesmo sem placar. Avaliar faixas na pública (por exemplo, três) e o nível exato só na interna. | AR-PRIV-001, AR-PART-037 | privacidade | privacidade | o atacante não consegue ordenar as pessoas por volume com o que a pública mostra; a decisão do dono está registrada | relatório do ataque e o registro da decisão | P | a fazer |

### Épico C · Ataque

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PRIV-014 | Modelo de ameaças (`docs/arena/AMEACAS.md`): estação, plugin, servidor da partida, vitrine, ponte, site público e versão interna. | — | privacidade | privacidade | cada superfície tem quem ataca, o que quer e a proteção que existe | leitura do documento | M | a fazer |
| AR-PRIV-015 | Forjar eventos: token roubado, repetição, evento em nome de outra pessoa. | AR-DADO-036 | privacidade | privacidade | com um token pessoal roubado, o atacante só mexe no próprio herói, dentro do limite por minuto | `scripts/atacar-arena.mjs` e o relatório | M | a fazer |
| AR-PRIV-016 | Abuso das rotas públicas da Arena: consultas, conexões de eventos, aplausos e marcas, com os limites que a vitrine já tem (por endereço, por empresa e no total). | AR-INTR-015 | privacidade | privacidade | cada rota nova tem limite e teste de abuso | saída dos testes de abuso | M | a fazer |
| AR-PRIV-017 | Injeção: nenhum texto de evento chega ao HTML; política de segurança de conteúdo no site público. | AR-HUD-024, AR-PUBL-019 | privacidade | privacidade | nomes maliciosos não executam nada; a política bloqueia o que não é da página | teste de injeção | M | a fazer |
| AR-PRIV-018 | A ponte só recebe e o servidor interno só empurra: token comparado em tempo constante, corpo limitado, formato revalidado. | AR-PUBL-013, AR-PUBL-014 | privacidade | privacidade | token errado, corpo grande e formato errado são recusados | `scripts/test-ponte.mjs` | M | a fazer |
| AR-PRIV-019 | Avisos de fora (GitHub, publicação, incidente): assinatura conferida e repetição recusada. | AR-DADO-011, AR-DADO-017 | privacidade | privacidade | um aviso gravado e reenviado não conta de novo | teste em `scripts/test-arena-servidor.mjs` | P | a fazer |
| AR-PRIV-020 | Cadeia de suprimento: nenhuma dependência nova no navegador; conferência de vulnerabilidades no CI; modelos só CC0, com a licença ao lado. | AR-TEST-016 | privacidade | privacidade | o CI falha com dependência nova não aprovada | saída do CI | P | a fazer |
| AR-PRIV-021 | Segredos: nenhum no repositório; o arquivo de ambiente da interna com permissão restrita; a interna presa em 127.0.0.1. | AR-INTE-006, AR-TEST-020 | privacidade | privacidade | a varredura não acha segredo; nenhuma porta da interna escuta fora de 127.0.0.1 | saída da varredura e lista de portas | P | a fazer |
| AR-PRIV-022 | Derrubar a página tem que ser caro: site estático com cache; a pública não depende da interna estar de pé. | AR-PLAT-024 | privacidade + plataforma | privacidade | com a interna desligada, a pública segue de pé com os melhores momentos | teste desligando a interna | P | a fazer |

### Épico D · A pessoa decide

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PRIV-023 | Consentimento: só a própria pessoa liga a estação, na própria máquina; aparecer na vitrine é escolha dela. | — | dados | privacidade | a estação começa desligada; pessoa com `vitrine: false` não aparece | commits `91b44ad`, `bf98536`; `docs/estacao/CONTRATO.md` | M | feito |
| AR-PRIV-024 | Sair: desligar tira o herói na hora; a pessoa pode pedir para sair das gravações futuras; prazo de guarda das gravações escrito. | AR-DADO-024 | privacidade + dados | privacidade | depois do pedido, nenhuma gravação nova contém o código da pessoa | teste em `scripts/test-vazamento.mjs` | M | a fazer |
| AR-PRIV-025 | Texto claro de privacidade, em duas páginas curtas: para quem liga a estação e para quem assiste. | AR-PRIV-001 | privacidade | acervo | cada frase do texto corresponde a um teste ou a uma regra do código | leitura cruzada do texto com os testes | P | a fazer |
| AR-PRIV-026 | Pessoa ou agente na pública: avaliar se a pública deve dizer quem é humano (hoje o retrato público diz). | AR-PRIV-010 | privacidade | privacidade | a decisão está registrada e o retrato segue a decisão | parecer e teste | P | a fazer |
| AR-PRIV-027 | Base legal e papéis (quem é responsável pelos dados em cada modo de uso), a confirmar com orientação jurídica. | AR-PRIV-025 | privacidade | dono | as perguntas e as respostas estão escritas; o que falta confirmar está marcado | documento com as perguntas | P | a fazer |

### Épico E · Rotina

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-PRIV-028 | Rotina: regra permanente, que não vira "feito". Auditoria a cada equipe que fecha: o atacante tenta antes do voto, em tudo o que tem superfície pública. | AR-PRIV-014 | privacidade | privacidade | cada voto de equipe com superfície pública traz o parecer do atacante | os pareceres anexados aos votos | M | a fazer |
| AR-PRIV-029 | Teste de vazamento no CI, a cada mudança. | AR-PRIV-003, AR-TEST-021 | privacidade + testes | testes | um commit de teste que vaza um segredo é barrado | saída do CI com o commit de teste | P | a fazer |
| AR-PRIV-030 | Resposta a vazamento: fechar o portão em um commit, com passo a passo escrito e ensaiado. | AR-PUBL-004 | privacidade + plataforma | privacidade | do aviso à página vazia em menos de 5 minutos, no ensaio; o ensaio é num site de teste, nunca no endereço público | registro do ensaio com os horários | P | a fazer |

## Riscos

- Tratar privacidade como "não tem texto, então não vaza". A dedução é o risco principal da Arena.
- Um campo novo entrar por uma equipe e sair por uma rota pública. O teste de vazamento roda a cada mudança.
- Proteger tanto que a partida perde a graça. Cada proteção é pesada junto com o dono.
- Gravações guardarem para sempre o que a pessoa quis apagar.

## O que NÃO fazer

- Não filtrar por lista do que não pode: só por lista do que pode.
- Não mostrar incidente de produção ao vivo na versão pública sem decisão do dono.
- Não guardar dado de espectador.
- Não publicar nada antes de o relatório de dedução existir.
- Não dar orientação jurídica: registrar a pergunta e pedir a resposta a quem pode dar.

## Diário da fase

- 30/11/2026: auditoria da estação e da vitrine, nove achados corrigidos (`b4c43c5`).
- 01/12/2026: fase escrita no roadmap.
