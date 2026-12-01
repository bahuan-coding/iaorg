# Fase 18 · A biblioteca e o código aberto (`AR-BIBL`)

[← Roadmap](../ROADMAP.md) · Constrói: [`biblioteca`](../equipes/biblioteca.md) · Júri e régua: no mesmo arquivo · Acervo: [tópico "biblioteca"](../ACERVO.md#biblioteca)

## Objetivo

Fazer da Arena algo que qualquer desenvolvedor instala para ver o próprio projeto como partida, sem criar conta, e cuidar da relação com o projeto base, que é de outra pessoa e tem licença aberta. Nada aqui anda sem as decisões do dono: quando propor a entrada na `main` do projeto base e qual é o nome público.

## O que o dono vê quando a fase fecha

Cola o endereço de um repositório público numa página e, em segundos, assiste à história daquele repositório na Arena. Vê também o pacote publicado com o nome que ele escolheu, e a proposta de mudança para o projeto base, em fatias pequenas, pronta para ele mandar abrir.

## Estado em 01/12/2026

- O trabalho vive no ramo `feat/mundos-e-estacao-ao-vivo` do repositório do projeto base (`origin`), 24 commits à frente da `main` e nenhum atrás. Não há Pull Request aberto: abrir é decisão do dono.
- O código do projeto tem licença MIT (`LICENSE`). Os personagens que já estão no repositório são CC0, com a licença ao lado.
- A reprise de repositório público já existe para a página antiga (`/mundo.html?repo=dono/nome`), lendo os commits pela API pública do GitHub. Para a Arena, não existe.
- O projeto usa o Three.js 0.160. Há na origem um pedido automático de atualização para a 0.187, ainda não mesclado.
- O nome público foi proposto quando o plano era de vários mundos (`@iaorg/mundos`). Com um mapa só, a proposta precisa ser revista. A decisão está pendente.

## Épicos e itens

### Épico A · A relação com o projeto base

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-BIBL-001 | Rotina: regra permanente, que não vira "feito". Manter o ramo em dia com a `main` do projeto base: quando ela andar, trazer as mudanças para o ramo e conferir. | — | direção | biblioteca | o ramo nunca fica atrás da `main` por mais de uma semana | `git rev-list --count HEAD..origin/main` (em 01/12: 0) | P | a fazer |
| AR-BIBL-002 | Quando propor a entrada na `main`: decisão do dono, com a recomendação escrita no roadmap. | — | dono | — | a decisão está registrada com data | registro da decisão | P | a fazer |
| AR-BIBL-003 | O que entra no projeto base e o que fica à parte: a Arena é aditiva (pasta e rotas novas); o escritório e o aplicativo do autor não mudam sem ele. | AR-BIBL-002 | biblioteca | biblioteca | a lista do que muda fora das pastas novas cabe numa página e cada linha tem motivo | a lista, conferida contra o `git diff` | M | a fazer |
| AR-BIBL-004 | A proposta em fatias que dá para revisar: primeiro a espinha de dados, que já tem testes; depois a Arena. | AR-BIBL-003 | biblioteca | biblioteca | cada fatia passa no CI sozinha e tem fotos e modo de testar | os ramos das fatias e o CI de cada um | G | a fazer |
| AR-BIBL-005 | Conversa com o autor do projeto base antes de qualquer proposta. A mensagem só sai com o "pode enviar" do dono. | AR-BIBL-002 | dono | — | a mensagem enviada é a que o dono aprovou, palavra por palavra | registro da aprovação | P | a fazer |
| AR-BIBL-006 | As regras do projeto base respeitadas: donos de código, modelo de proposta, guia de contribuição e código de conduta. | AR-BIBL-004 | biblioteca | biblioteca | a proposta preenche o modelo inteiro | leitura da proposta contra o modelo | P | a fazer |
| AR-BIBL-007 | Avaliar o pedido de atualização do Three.js (0.160 para 0.187) antes que alguém o mescle: o que quebra na Arena. | AR-TEST-009 | biblioteca | desempenho | as fotos de regressão rodam nas duas versões e as diferenças estão listadas | dois conjuntos de fotos e a lista | M | a fazer |

### Épico B · Licenças

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-BIBL-008 | O código sob a licença MIT do projeto. | — | biblioteca | biblioteca | o arquivo `LICENSE` cobre o código e cita os materiais de terceiros | `LICENSE`, na raiz | P | feito |
| AR-BIBL-009 | A licença dos modelos novos conferida: cada pacote usado no mapa é CC0 e a licença foi copiada junto. | AR-MAPA-014 | biblioteca | biblioteca | cada pasta de `public/arena/modelos/` tem a licença do pacote | leitura das licenças | P | a fazer |
| AR-BIBL-010 | Inventário de terceiros: bibliotecas, fontes, ícones e modelos, com a licença de cada um, numa página de créditos. | AR-BIBL-009 | biblioteca | biblioteca | tudo o que a página baixa e não é nosso está no inventário | relatório de rede cruzado com o inventário | P | a fazer |
| AR-BIBL-011 | Nada sem licença clara entra: regra escrita e ligada ao guarda de licenças. | AR-TEST-016 | biblioteca | biblioteca | um arquivo de terceiro sem licença é barrado | saída do guarda | P | a fazer |
| AR-BIBL-012 | A marca: o nome do produto é do projeto base. O nome público da Arena e do pacote é decidido pelo dono, com o autor do projeto base. | AR-BIBL-005 | dono | — | a decisão está registrada e o autor do projeto base concordou | registro | P | a fazer |

### Épico C · O pacote

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-BIBL-013 | O nome público do pacote: decisão do dono, com a recomendação e a alternativa escritas no roadmap. | AR-BIBL-012 | dono | — | o nome está decidido e livre no registro de pacotes | registro da decisão e a consulta ao registro | P | a fazer |
| AR-BIBL-014 | O pacote sem servidor: o motor da Arena, as regras e a fonte de repositório público, instaláveis de uma vez. | AR-BIBL-013, AR-MAPA-030, AR-PART-002 | biblioteca | biblioteca | numa pasta vazia, instalar e abrir uma página de exemplo mostra a Arena | registro do teste numa pasta vazia | G | a fazer |
| AR-BIBL-015 | Um componente pronto para qualquer página, que recebe o endereço de um repositório. | AR-BIBL-014 | biblioteca | interface | três linhas de HTML mostram a Arena de um repositório | a página de exemplo | M | a fazer |
| AR-BIBL-016 | "Cole o seu repositório": uma página que encena qualquer repositório público, respeitando o limite de chamadas da API pública. | AR-PART-045, AR-NARR-018 | biblioteca | biblioteca | cinco repositórios públicos de tamanhos diferentes viram partida sem erro; o limite da API tem mensagem clara; os heróis aparecem pela classe, sem nome nem usuário do autor | cinco gravações e a foto da mensagem de limite | M | a fazer |
| AR-BIBL-017 | Para o README de qualquer projeto: uma ação que gera a imagem ou a animação da partida do repositório e a mantém em dia. | AR-NARR-024, AR-BIBL-014 | biblioteca | biblioteca | num repositório de teste, a ação gera a imagem e a atualiza num commit novo | o repositório de teste | M | a fazer |
| AR-BIBL-018 | Versões e notas de versão; as gravações dizem com que versão das regras foram feitas. | AR-PLAT-022 | biblioteca | biblioteca | uma gravação de uma versão anterior abre na versão nova | teste com duas versões | P | a fazer |
| AR-BIBL-019 | Três exemplos mínimos: página pura, uma biblioteca de interface conhecida e um site estático. | AR-BIBL-015 | biblioteca | biblioteca | cada exemplo roda do zero em até cinco minutos | ficha com os três tempos | P | a fazer |

### Épico D · A comunidade

| Código | O que é | Depende de | Constrói | Vota | Aceite (conferível) | Prova | Tam | Estado |
|---|---|---|---|---|---|---|---|---|
| AR-BIBL-020 | Modelos de pedido e de relato de defeito para a Arena, no formato que o projeto base já usa. | AR-BIBL-006 | biblioteca | acervo | os modelos pedem o que o júri precisa: foto, câmera, fonte e aparelho | leitura dos modelos | P | a fazer |
| AR-BIBL-021 | A política de segurança do projeto cobrindo a estação, a vitrine, a ponte e a Arena. | AR-PRIV-014 | biblioteca | privacidade | o texto diz como avisar de uma falha e o que está no escopo | leitura do texto contra o modelo de ameaças | P | a fazer |
| AR-BIBL-022 | Quem decide o quê entre o dono, o autor do projeto base e quem contribui. A confirmar com os dois. | AR-BIBL-005 | dono | — | o acordo está escrito e os dois concordaram | registro do acordo | P | a fazer |
| AR-BIBL-023 | A regra de originalidade para quem contribui: o que é convenção do gênero (livre) e o que é de um jogo existente (proibido), com exemplos. | AR-TEST-014, AR-DOCS-024 | biblioteca | historia | três exemplos de cada lado, sem citar marca nos arquivos varridos pelo guarda | leitura do texto | P | a fazer |

## Riscos

- Propor a entrada no projeto base cedo demais, com coisa reprovada junto. A recomendação é esperar o dono ver.
- Mudar o aplicativo do autor sem ele. A Arena tem que ser aditiva.
- Uma atualização de biblioteca mesclada na origem quebrar a Arena sem ninguém ver.
- Publicar um pacote com nome que depois muda.
- Licença esquecida num modelo: um arquivo sem licença derruba a confiança no repositório inteiro.

## O que NÃO fazer

- Não abrir Pull Request para a `main` sem a ordem do dono.
- Não mandar mensagem ao autor do projeto base sem o "pode enviar" do dono.
- Não publicar pacote nem reservar nome antes da decisão.
- Não incluir nada sem licença clara.
- Não cruzar dado privado com a reprise de repositório público.

## Diário da fase

- 30/11/2026: o ramo foi enviado ao repositório do projeto base; as decisões do nome e do Pull Request ficaram com o dono.
- 01/12/2026: fase escrita no roadmap.
