# Fase 19 · Multiempresa (`AR-MULT`)

[← Roadmap](../ROADMAP.md) · Constrói: [`multiempresa`](../equipes/multiempresa.md) · Júri e régua: no mesmo arquivo · Acervo: [tópico "multiempresa"](../ACERVO.md#multiempresa)

## Objetivo

Outras empresas usam a Arena para contar a própria história. Cada uma tem a sua partida, a sua campanha e o seu endereço, com os dados completamente separados. Uma empresa nova chega da conta criada à primeira partida em poucos minutos. Tudo começa desligado: a empresa escolhe o que mostra.

## O que o dono vê quando a fase fecha

Uma segunda empresa, de verdade, com a Arena dela no ar: outro time, outras rotas, outra história, outras cores. E a prova de que nada de uma empresa aparece na outra.

## Estado em 01/12/2026

- O projeto base já é multiempresa: cada empresa tem os próprios dados, e a vitrine pública já tem endereço por empresa (`/v/<endereço>`), configuração por empresa e limite de conexões por empresa.
- A Arena ainda não existe como produto para uma empresa só; por isso nada desta fase foi construído.
- A fase vem depois do lançamento da nossa própria história.

## Épicos e itens

### Épico A · Separação

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-MULT-001 | Cada empresa com a sua partida, a sua campanha, as suas gravações e o seu endereço público. | AR-DADO-023, AR-CAMP-002 | multiempresa | multiempresa | duas empresas de teste têm partidas diferentes ao mesmo tempo | par de fotos e `scripts/test-multiempresa.mjs` | M | a fazer |
| AR-MULT-002 | Nenhum dado cruza empresas: duas empresas cheias de segredos, e nenhum segredo de uma aparece na outra, em rota nenhuma. | AR-MULT-001, AR-PRIV-003 | multiempresa | privacidade | zero ocorrência cruzada em rotas internas e públicas | saída do teste | G | a fazer |
| AR-MULT-003 | Limites e custo por empresa: conexões, eventos por minuto e tamanho das gravações. | AR-MULT-001 | multiempresa | plataforma | uma empresa no teto não afeta a outra | teste de carga com duas empresas | M | a fazer |
| AR-MULT-004 | Tudo desligado por padrão: a empresa nova não tem vitrine nem estação ligada até alguém ligar. | AR-MULT-001 | multiempresa | privacidade | uma empresa recém-criada não responde em nenhuma rota pública | teste com empresa nova | P | a fazer |

### Épico B · A chegada de uma empresa

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-MULT-005 | "Conte a sua história em cinco minutos": criar a empresa, ligar um repositório e ver a primeira partida, feita do histórico. | AR-DADO-015, AR-CAMP-005 | multiempresa | multiempresa | uma pessoa de fora chega à primeira partida em até cinco minutos | ficha com o tempo e a gravação da tela | G | a fazer |
| AR-MULT-006 | A empresa escolhe as três frentes que viram as rotas e escreve o objetivo. | AR-MULT-005, AR-INTE-021 | multiempresa | interface | a tela de escolha se entende sem documentação | ficha de quem usou | M | a fazer |
| AR-MULT-007 | Convidar o time: cada pessoa entra com a própria conta e liga a própria estação. | AR-MULT-005 | multiempresa | privacidade | ninguém liga a estação de outra pessoa | teste de acesso | P | a fazer |
| AR-MULT-008 | Prévia privada antes de ligar a vitrine: a empresa vê exatamente o que o público veria. | AR-MULT-004 | multiempresa | privacidade | a prévia mostra os mesmos dados da rota pública, e só para quem tem sessão | comparação da prévia com a rota pública | M | a fazer |

### Épico C · A cara de cada empresa

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-MULT-009 | As cores da empresa nos estandartes e na paleta do lado dela, dentro de limites que mantêm a leitura dos dois lados. | AR-MAPA-017 | multiempresa | mapa | com qualquer cor escolhida, a foto em tons de cinza ainda distingue os lados | fotos com cinco cores extremas | M | a fazer |
| AR-MULT-010 | Nomes dos lugares e do Núcleo escolhidos pela empresa, com a lista de termos proibidos aplicada. | AR-NARR-005, AR-TEST-014, AR-DOCS-024 | multiempresa | historia | um nome da lista proibida é recusado com explicação | teste em `scripts/test-multiempresa.mjs` | P | a fazer |
| AR-MULT-011 | As iniciais ou a cor da empresa num estandarte da base. Sem envio de imagem. | AR-MULT-009 | multiempresa | mapa | a marca aparece sem tapar construção e some na vitrine se a empresa quiser | par de fotos | P | a fazer |

### Épico D · Operar para vários

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-MULT-012 | Hospedar para os outros ou cada empresa hospeda a sua: o que muda em responsabilidade pelos dados, custo e suporte. Decisão do dono, com o autor do projeto base. | AR-BIBL-022 | dono | — | a decisão está registrada | registro | P | a fazer |
| AR-MULT-013 | Lista pública de arenas, só com as empresas que escolherem aparecer. | AR-MULT-012 | multiempresa | privacidade | uma empresa que não escolheu não aparece em lugar nenhum | teste em `scripts/test-multiempresa.mjs` | P | a fazer |
| AR-MULT-014 | Cuidado com o que as empresas escrevem em público (nome, objetivo público, nomes de lugares): regras e modo de retirar. | AR-MULT-010 | multiempresa | privacidade | um texto retirado some da pública em até cinco minutos | ensaio com um texto de teste | M | a fazer |
| AR-MULT-015 | Documentação para empresas: instalar, ligar, o que aparece, como desligar. Fecha na vez da `biblioteca`, depois de `AR-BIBL-016`; não segura o voto do acervo. | AR-DOCS-015 | acervo | acervo | uma empresa de teste se instala só com o documento | ficha de quem instalou | M | a fazer |
| AR-MULT-016 | Levar e apagar: a empresa exporta as próprias gravações e apaga tudo o que é dela. | AR-MULT-001 | multiempresa | privacidade | depois de apagar, nenhuma rota e nenhum arquivo têm dado da empresa | busca depois de apagar | M | a fazer |
| AR-MULT-017 | Uma segunda empresa de verdade usando, com o acordo dela. | AR-MULT-005, AR-MULT-012 | multiempresa | multiempresa | a empresa usa por uma semana e as observações viram fichas | fichas de observação da semana | G | a fazer |

## Riscos

- Um dado de uma empresa aparecer na outra. É o defeito mais grave possível aqui; o teste cruzado roda sempre.
- Empresa ligar a vitrine sem entender o que mostra. A prévia privada vem antes.
- Personalização destruir a leitura do mapa. As cores têm limites.
- Custo crescer com cada empresa sem teto.

## O que NÃO fazer

- Não ligar nada por padrão.
- Não compartilhar gravação, herói ou código opaco entre empresas.
- Não cobrar nem prometer serviço antes da decisão do dono.
- Não aceitar nome de lugar que seja de jogo existente.

## Diário da fase

- 01/12/2026: fase escrita no roadmap.
