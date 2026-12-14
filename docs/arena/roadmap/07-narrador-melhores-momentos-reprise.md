# Fase 07 · O narrador, os melhores momentos e a reprise dirigida (`AR-NARR`)

[← Roadmap](../ROADMAP.md) · Constroem: [`historia`](../equipes/historia.md) (o narrador) e [`reprise`](../equipes/reprise.md) (o diretor, os melhores momentos e a reprise) · Acervo: [tópico "história"](../ACERVO.md#historia)

## Objetivo

Dar voz e direção à partida. O narrador conta cada lance na língua do jogo. O diretor de câmera segue a ação sozinho. Os melhores momentos são uma reprise dirigida de alguns minutos, com roteiro, câmera, cortes e trilha: é o que o visitante assiste primeiro, e é o que aparece quando ninguém está trabalhando. É aqui que se cumpre o pedido do dono: um enredo no comando de tudo o que se move, para ser visto em poucos minutos.

## O que o dono vê quando a fase fecha

Abre a página e, sem tocar em nada, assiste a três minutos da última partida: o mapa aparece, o narrador diz onde estamos, a câmera corta para a rota onde a onda sai, para a suprema, para a torre que cai. Ele entende a história inteira. Depois arrasta a linha do tempo e revê o momento que quiser.

## Estado em 01/12/2026

- Nada desta fase foi construído para a Arena.
- Matéria-prima: `public/narrativa/index.js` (209 linhas, não gravado), com funções de nome, classe e concordância. Importa oito arquivos de voz que não existem, por isso não carrega.
- O pedido antigo de narrativa (`docs/rpg/equipes/narrativa.md`) tinha uma voz por mundo. Agora há uma voz só: a da Arena.

## Épicos e itens

### Épico A · O narrador

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-NARR-001 | O vocabulário da Arena: frases por lance, na língua do gênero, em português e originais. Pelo menos seis variantes nos lances frequentes e quatro nos raros. | AR-PART-001 | historia | historia | cem frases sorteadas: nenhuma repetida em seguida, nenhuma com mais de 90 caracteres | `scripts/test-narrador.mjs` e a leitura do júri | G | a fazer |
| AR-NARR-002 | `narrar(lance, quem)`: função pura que só usa o vocabulário fixo, o nome ou a classe de quem agiu e números validados. | AR-NARR-001 | historia | privacidade | um lance com campos de texto livre nunca põe esse texto na frase | teste com campos maliciosos | M | a fazer |
| AR-NARR-003 | A linha do registro de eventos: curta, com o herói, o lance e a rota. | AR-NARR-002 | historia | interface | cabe numa linha no celular (390 de largura) | foto do registro no celular | P | a fazer |
| AR-NARR-004 | Os anúncios do narrador, grandes e raros: sequência, torre caída, Guardião, suprema, mensageiro, vitória. | AR-NARR-002 | historia | historia | no máximo um anúncio na tela por vez; cada um dura cerca de 3 s | sequência de fotos de uma partida cheia | M | a fazer |
| AR-NARR-005 | Glossário (`docs/arena/GLOSSARIO.md`): os nomes originais dos lugares do mapa, dos tipos de tropa, das famílias de habilidade e dos itens. Resolve a colisão de nomes entre a classe `Guardião` e o Guardião do rio. | AR-NARR-001, AR-DOCS-024 | historia | historia | nenhum nome é de jogo existente; cada termo tem o fato de trabalho ao lado | busca da lista de termos proibidos e leitura do júri | M | a fazer |
| AR-NARR-006 | Pública e interna: na interna o narrador pode citar o nome real do marco; na pública, só o nome genérico. | AR-NARR-002 | historia | privacidade | a frase pública nunca contém texto vindo de título, tarefa ou repositório | teste com a empresa de segredos | P | a fazer |
| AR-NARR-007 | `scripts/test-narrador.mjs`: todo lance devolve frase; limite de tamanho; variantes; nenhum marcador esquecido; nenhum termo proibido. | AR-NARR-001, AR-DOCS-024 | historia | testes | o teste falha se um lance novo ficar sem frase | saída do teste | M | a fazer |
| AR-NARR-008 | Aproveitar a matéria-prima de `public/narrativa/index.js`: o que serve migra para `public/arena/historia/`, testado; o resto sai. | AR-NARR-001 | historia | historia | nenhuma importação quebrada; o arquivo antigo não é carregado por nenhuma página | teste e busca por importações | P | a fazer |

### Épico B · A gravação e o tempo

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-NARR-009 | Tocador de gravação: 1×, 8×, 60× e salto, sempre com o mesmo resultado. | AR-PART-003 | reprise | reprise | o estado no minuto 10 é igual tocando em 1×, em 60× ou saltando | `scripts/test-reprise.mjs` | M | a fazer |
| AR-NARR-010 | Ir para um instante em menos de 1 s, com pontos de controle ao longo da gravação. | AR-NARR-009 | reprise | desempenho | saltar para qualquer ponto de uma partida de cinco semanas leva menos de 1 s | medida em dez saltos | M | a fazer |
| AR-NARR-011 | Marcas de momento guardadas com a gravação: onde estão as torres, o Guardião, as supremas. | AR-NARR-014 | reprise | reprise | as marcas saem da pontuação, sem edição manual | teste em `scripts/test-reprise.mjs` | P | a fazer |
| AR-NARR-012 | Voltar ao vivo: da reprise para a partida em curso sem recarregar a página. | AR-NARR-009, AR-DADO-027 | reprise | interface | um botão leva ao instante atual em até 2 s | medida e foto | P | a fazer |
| AR-NARR-013 | Gravação compacta: tamanho por hora de partida medido, com teto. | AR-PART-003 | reprise | desempenho | uma semana de partida cabe no teto escrito em `docs/arena/REPRISE.md` | medida do arquivo | P | a fazer |

### Épico C · O diretor de câmera

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-NARR-014 | Pontuação dos momentos: cada lance tem um peso, numa tabela pública (a vitória pesa mais que o Guardião, que pesa mais que a torre, e assim por diante). | AR-PART-001 | reprise | reprise | a tabela está escrita; o mesmo conjunto de lances dá sempre a mesma lista de momentos | teste em `scripts/test-reprise.mjs` | M | a fazer |
| AR-NARR-015 | Modo diretor ao vivo: segue o momento de maior peso, com planos (geral, rota, herói, torre), e volta ao plano geral. | AR-NARR-014, AR-MAPA-029 | reprise | reprise | cada plano dura pelo menos 2,5 s; nenhum corte no meio de uma suprema | gravação de cinco minutos com os cortes listados | G | a fazer |
| AR-NARR-016 | Regras de enquadramento: o assunto nunca fica atrás de árvore nem de interface; o movimento é suave. | AR-NARR-015 | reprise | reprise | em vinte cortes sorteados o assunto está inteiro na tela | vinte fotos | M | a fazer |
| AR-NARR-017 | O espectador assume a câmera com um gesto e a devolve ao diretor com um botão. | AR-NARR-015 | reprise | interface | arrastar o mapa tira o diretor na hora; o botão devolve em um toque | gravação curta | P | a fazer |

### Épico D · Os melhores momentos

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-NARR-018 | Seleção automática: de uma partida de qualquer duração para 2 a 4 minutos, com os momentos de maior peso e o contexto antes e depois de cada um. | AR-NARR-014, AR-NARR-009 | reprise | reprise | partida de um dia e de um mês dão, as duas, entre 2 e 4 minutos | duas reprises geradas e as durações | M | a fazer |
| AR-NARR-019 | Roteiro em três atos: abertura (o mapa e os heróis), desenvolvimento (as rotas e o Guardião) e fecho (a torre ou o Núcleo), com o narrador entre os cortes. | AR-NARR-018, AR-NARR-004 | reprise | historia | o espectador de fora conta a história com quatro de cinco fatos certos | ficha com o relato | M | a fazer |
| AR-NARR-020 | A trilha da reprise segue o roteiro: sobe no confronto, respira entre os atos. | AR-NARR-019, AR-SOM-011 | reprise + som | som | as entradas da música caem nos cortes | gravação com o som e a lista dos cortes | P | a fazer |
| AR-NARR-021 | É o que o visitante vê primeiro: a página abre nos melhores momentos da última partida; um botão leva ao vivo. | AR-NARR-018 | reprise | interface | sem nenhum clique, a reprise começa em até 3 s depois do primeiro quadro | medida e gravação | P | a fazer |
| AR-NARR-022 | Quando ninguém trabalha: os melhores momentos tocam em laço, com a data do que se vê. Nunca um time simulado. | AR-NARR-018 | reprise | historia | sem evento novo, a tela não fica parada nem mostra simulação | foto com a data | P | a fazer |
| AR-NARR-023 | A reprise do dia em um minuto. | AR-NARR-018 | reprise | reprise | o agente sem contexto conta três de quatro fatos do dia depois de assistir | reprise gerada | P | a fazer |
| AR-NARR-024 | Exportar a reprise em vídeo, por script e sem tela (`scripts/gravar-reprise.mjs`). | AR-NARR-026 | reprise | reprise | o vídeo sai em 1080p, sem quadro perdido e sem interface de depuração | arquivo de vídeo na pasta de apoio | M | a fazer |
| AR-NARR-025 | Cartão de compartilhar: uma foto de 1200×630 do momento, tirada do mesmo quadro. | AR-NARR-018 | reprise | interface | a foto é a do momento de maior peso da reprise | a imagem gerada | P | a fazer |

### Épico E · O enredo no comando do que se move

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-NARR-026 | Reprise determinística: o roteiro controla câmera, cortes e ritmo, e as unidades fazem exatamente o que a gravação diz. | AR-NARR-019, AR-MAPA-033, AR-MAPA-034 | reprise | reprise | dois vídeos do mesmo roteiro têm dez quadros sorteados idênticos | comparação dos quadros | M | a fazer |
| AR-NARR-027 | Teste de assistir: um espectador que nunca viu o projeto assiste três minutos sem ajuda e conta a história. | AR-NARR-019 | reprise | reprise | quatro de cinco fatos certos, e ele não desviou o olhar por tédio (anotado por quem observa) | ficha de observação | P | a fazer |
| AR-NARR-028 | Roteiro ajustado à mão: um arquivo por capítulo deixa a direção trocar, cortar e ordenar os momentos da seleção automática. | AR-NARR-018, AR-CAMP-001 | reprise | reprise | o ajuste só reordena e corta momentos reais; não cria nenhum | teste em `scripts/test-reprise.mjs` | P | a fazer |

## Riscos

- Narrador repetitivo ou tagarela. O teto de um anúncio por vez e o teste das cem frases cuidam disso.
- Câmera que enjoa: cortes rápidos demais ou movimento brusco. O plano mínimo de 2,5 s é regra.
- Reprise que não repete igual, por causa de aleatoriedade escondida. Sem determinismo não há linha do tempo nem vídeo.
- O melhor momento ser um lance sem graça porque a pontuação está errada. A tabela de pesos é pública e ajustada com observação.
- Texto do narrador soar como o de um jogo existente. A lista de termos proibidos entra no teste.

## O que NÃO fazer

- Não mostrar um time simulado quando ninguém trabalha.
- Não criar momento que não aconteceu para "melhorar" a reprise.
- Não deixar texto de fora entrar numa frase do narrador.
- Não usar bordão, nome de habilidade ou frase de narrador de jogo existente.
- Não cortar a câmera durante uma suprema ou durante a queda de uma torre.

## Diário da fase

- 01/12/2026: fase escrita no roadmap.
- 13/12/2026: Episódio 1 em vídeo; o júri independente reprovou: mediana 6,25, menor voto 6,0 ([`../votos/episodio-1-juri-rodada-1.md`](../votos/episodio-1-juri-rodada-1.md)). Pedidos: a câmera na ação que a legenda nomeia; as tropas da reprovação na imagem e o som sem luta; o travelling do terceiro clímax e os defeitos de quadro. Consertos gravados em `34adb4d`, ainda não julgados.
