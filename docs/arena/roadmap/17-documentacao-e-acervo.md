# Fase 17 · Documentação e acervo (`AR-DOCS`)

[← Roadmap](../ROADMAP.md) · Constrói: [`acervo`](../equipes/acervo.md) · Júri e régua: no mesmo arquivo · Acervo: [o próprio `ACERVO.md`](../ACERVO.md)

## Objetivo

Guardar tudo num acervo no feitio de documentário, com um tópico para cada assunto, para que quem vai trabalhar na Arena, gente ou agente, ache em um minuto o que precisa antes de começar. O dono pediu um roadmap escrito de modo a não deixar ninguém sem o material de que precisa. O acervo é vivo: cada observação feita volta para ele.

## O que o dono vê quando a fase fecha

Uma página de entrada (o roadmap), um índice por tópico (o acervo) e um método de uma página. Um agente que nunca viu o projeto recebe uma tarefa, abre o acervo e começa certo, sem perguntar nada.

## Estado em 01/12/2026

- Escritos em 01/12/2026, gravados no git em `d056cb5` e auditados pela auditoria independente ([`../AUDITORIA-2026-12-01.md`](../AUDITORIA-2026-12-01.md), com o conserto em [`../AUDITORIA-2026-12-01-conserto.md`](../AUDITORIA-2026-12-01-conserto.md)): `ROADMAP.md`, as fases em `roadmap/`, as equipes em `equipes/`, `ACERVO.md`, `METODO.md`, `INTERFACES.md`, os modelos de voto e de ficha, e as quatro primeiras fichas de observação.
- Já existiam: `DIRECAO.md`, o pedido da equipe do mapa, os contratos dos mundos e da estação, os estudos dos mundos, o roteiro antigo e o ponto de retomada.
- `docs/arena/votos/` tem o modelo e os três pré-votos do mapa (rodadas 1, 2 e 3). `docs/arena/fotos/` não existe.

## Épicos e itens

### Épico A · O acervo

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-DOCS-001 | `ACERVO.md`: o índice por tópico, com o caminho de cada documento, contrato, foto, estudo e código. | — | acervo | acervo | todo caminho marcado como existente existe; o que ainda vai nascer está separado | conferência automática dos caminhos | M | em obra |
| AR-DOCS-002 | `METODO.md`: o método que o dono fixou, com o modelo de ficha de observação. | — | acervo | acervo | uma pessoa de fora segue os seis passos numa tarefa pequena e entrega a ficha | a ficha entregue | P | em obra |
| AR-DOCS-003 | `ROADMAP.md` e as fases: o roadmap vivo, com item, dependência, equipe, júri, aceite, prova, tamanho e estado. | — | direção | acervo | códigos únicos, dependências que existem, estados verdadeiros | guarda do roadmap (`AR-TEST-019`) e a auditoria | G | em obra |
| AR-DOCS-004 | `equipes/`: um arquivo por equipe, com quem constrói, quem vota e a régua. | — | direção | acervo | nenhum arquivo do repositório tem duas equipes donas; toda régua tem de 8 a 12 critérios | conferência automática e a auditoria | G | em obra |
| AR-DOCS-005 | Fichas de observação em `observacoes/`, por tópico, no modelo do método. | AR-DOCS-002 | acervo | acervo | cada ficha tem tópico, tela, o que se viu, prova, nota na régua e o que subir | leitura das fichas contra o modelo | P | em obra |
| AR-DOCS-006 | Registro de votos em `votos/`: um arquivo por equipe e por rodada, no modelo. | — | direção | acervo | todo item marcado "feito" depois de hoje aponta para um voto aprovado | cruzamento do roadmap com `votos/` | P | em obra |
| AR-DOCS-007 | Fotos de registro em `docs/arena/fotos/`: pequenas, as aprovadas e as reprovadas, com legenda e data. | AR-MAPA-027 | acervo | acervo | cada foto tem até 300 KB, data, câmera e o voto a que pertence | `ls -la` da pasta e o arquivo de legendas | P | a fazer |
| AR-DOCS-008 | Registro único das decisões do dono (`docs/arena/DECISOES.md`): data, frase e onde a decisão vale. | — | acervo | acervo | toda decisão citada no roadmap está no registro, com a fonte | cruzamento do roadmap com o registro | P | a fazer |
| AR-DOCS-009 | Rotina: regra permanente, que não vira "feito". "O que foi reprovado e por quê", vivo: a cada reprovação, uma entrada com as fotos e as três correções pedidas. | AR-DOCS-006 | acervo | acervo | toda rodada reprovada em `votos/` tem entrada | cruzamento | P | a fazer |
| AR-DOCS-010 | Teste do minuto: um agente novo recebe uma tarefa e só o caminho do acervo. | AR-DOCS-001 | acervo | acervo | em cinco tarefas sorteadas, ele lista em até um minuto tudo o que precisa ler, sem faltar nada essencial | ficha com os cinco tempos e as listas | M | a fazer |
| AR-DOCS-024 | A lista de termos proibidos: nomes, marcas e termos próprios de jogos existentes do gênero, em português, inglês e espanhol, num arquivo só, que os guardas não varrem. | — | direção | historia | o arquivo `docs/arena/termos-proibidos.txt` existe, com a data e a origem de cada grupo de termos; o teste do narrador e o guarda de originalidade leem dele | o arquivo e a saída dos dois testes | P | a fazer |

### Épico B · Os documentos do jogo

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-DOCS-011 | `INTERFACES.md`: o contrato da Arena. Hoje é uma proposta; cada "a confirmar" some quando a equipe dona confirma. | — | direção | acervo | nenhum "a confirmar" sobra depois de `AR-PART-001` e `AR-MAPA-029` | busca por "a confirmar" | M | em obra |
| AR-DOCS-012 | Rotina: regra permanente, que não vira "feito". Os documentos de cada equipe entram no acervo quando nascem: regras, elenco, interface, narrador, glossário, som, desempenho, privacidade, ameaças, interna e operação. | AR-DOCS-001 | acervo | acervo | o acervo não lista como existente documento que ainda não existe, e não deixa de listar o que existe | conferência automática dos caminhos | P | a fazer |
| AR-DOCS-013 | Os contratos antigos atualizados quando os campos novos forem gravados: `docs/mundos/CONTRATO.md` e `docs/estacao/CONTRATO.md`. | AR-DADO-004 | dados | acervo | o contrato descreve a assinatura, o gesto, os subagentes em paralelo e o aplauso como o código faz | leitura cruzada com os testes | P | a fazer |

### Épico C · Os documentos para fora

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-DOCS-014 | A Arena no `README.md` do projeto, só quando o dono abrir o portão. Até lá, o README não promete o que está fechado. | AR-PUBL-003 | acervo | dono | a seção só entra depois da abertura e não cita número que não foi medido | o commit e a data da abertura | M | a fazer |
| AR-DOCS-015 | Guia "do zero ao meu time na Arena em cinco minutos". Fecha na vez da `biblioteca`, depois de `AR-BIBL-016`; não segura o voto do acervo. | AR-BIBL-016 | acervo | acervo | uma pessoa de fora segue o guia e vê o próprio repositório como partida em cinco minutos | ficha com o tempo | M | a fazer |
| AR-DOCS-016 | Guia de quem liga a estação: o que sai, o que nunca sai e como parar. | AR-PRIV-025 | acervo | privacidade | cada frase bate com o contrato da estação e com os testes | leitura cruzada | P | a fazer |
| AR-DOCS-017 | Guia de quem assiste: como ler o mapa. | AR-HUD-021, AR-PART-005 | acervo | interface | quem nunca jogou lê o guia e responde cinco perguntas sobre uma foto da partida | ficha com as respostas | P | a fazer |
| AR-DOCS-018 | Como contribuir com a Arena: a regra de originalidade, a régua, o método e a tabela de donos de arquivo. | AR-DOCS-004 | acervo | acervo | uma contribuição de teste segue o guia e passa nos guardas | registro da contribuição de teste | P | a fazer |

### Épico D · Manter vivo

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-DOCS-019 | Rotina: regra permanente, que não vira "feito". Quem atualiza o quê: a direção marca os estados do roadmap quando grava; o acervo confere tudo uma vez por semana. | AR-DOCS-003 | acervo | acervo | a conferência semanal deixa uma linha datada no diário do roadmap | o diário do roadmap | P | a fazer |
| AR-DOCS-020 | Os documentos antigos apontam para o novo: uma linha no topo de `docs/chegada/ROTEIRO.md` e uma em `docs/chegada/RETOMAR.md`. | AR-DOCS-003 | direção | acervo | as duas linhas existem e os caminhos abrem | leitura dos dois arquivos | P | em obra |
| AR-DOCS-021 | Marcar em `docs/rpg/` o que foi substituído: a visão, as interfaces e os pedidos antigos ganham uma linha no topo apontando para a Arena. | AR-DOCS-020 | direção | acervo | cada arquivo de `docs/rpg/` tem, na primeira linha depois do título, o aviso com o caminho de `docs/arena/` | leitura dos topos | P | a fazer |
| AR-DOCS-022 | Rotina: regra permanente, que não vira "feito". O ponto de retomada (`docs/chegada/RETOMAR.md`) em dia a cada sessão. | — | direção | acervo | quem abre a sessão em outra conta continua sem perguntar | uma retomada de verdade registrada no diário | P | a fazer |
| AR-DOCS-023 | Os documentos para fora em inglês, antes do lançamento mundial. Fecha na vez da `biblioteca`, depois de `AR-BIBL-016`; não segura o voto do acervo. | AR-DOCS-015, AR-DOCS-016, AR-DOCS-017, AR-ACES-014 | acervo | acesso | um leitor de inglês segue o guia de cinco minutos sem ajuda | ficha com o tempo | M | a fazer |

## Riscos

- O roadmap dizer "feito" sem prova. Depois de hoje, "feito" só com voto aprovado ou com commit e teste.
- O acervo apontar para arquivo que não existe. A conferência dos caminhos é automática.
- Documento demais e ninguém ler. Cada tópico do acervo cabe numa tela.
- Texto estratégico entrar num documento do repositório, que é público.
- As fichas de observação virarem burocracia. Ficha boa é curta e tem prova.

## O que NÃO fazer

- Não escrever estado, número, caminho ou data sem conferir.
- Não pôr senha, chave, token ou dado pessoal em documento.
- Não comparar pessoas em ficha, voto ou crônica.
- Não apagar o que foi reprovado: guarda-se, com o motivo.
- Não criar documento novo quando cabe numa linha de um que existe.

## Diário da fase

- 01/12/2026: roadmap, equipes, acervo, método e contrato escritos; falta a auditoria independente e a gravação.
