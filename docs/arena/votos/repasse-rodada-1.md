# Voto: `repasse`, rodada `1` (primeira versão construída)

- **Data e hora:** 02/12/2026, 01h10 (conferida com `date`)
- **Quem votou:** quem construiu (pré-voto). Quatro papéis: arquiteto de sistemas de atendimento, engenheiro de segurança e privacidade, designer de sistemas de jogo, roteirista da Arena. A mediana fica abaixo de 9,5: a rodada termina aqui.
- **O que foi julgado:** a primeira versão do repasse, só com dados de mentira: `server/repasse/**`, a linha de montagem em `server/index.js` (atrás de `REPASSE=1`), `scripts/test-repasse.mjs`, `scripts/atacar-repasse.mjs`, `scripts/repasse-exemplos/**` e `docs/arena/REPASSE-CONSTRUIDO.md`. Estado: pasta de trabalho às 01h10, sobre o commit `8accd28`.
- **Régua usada:** `docs/arena/equipes/repasse.md`, seção "Régua do voto"
- **O que o júri recebeu:** nada ainda (pré-voto). Caminhos para o júri: `docs/arena/REPASSE-CONSTRUIDO.md`, `docs/arena/REPASSE.md`, as duas baterias (rodam sozinhas, sem rede, em pasta temporária; a saída desta rodada está em `/hd/home/obra/iaorg-apoio/repasse/r1/`: `test.txt` com 560 de 560, `atacar.txt` com 254 de 254, e os testes antigos `station.txt` e `partida.txt`) e o código em `server/repasse/`.
- **Modelo e formato do júri:** um agente com os quatro olhos da régua, quando a direção chamar.

**Ninguém olhou a tela nem viu cena.** O painel não foi fotografado (só a frente da Arena abre navegador nesta noite) e a carta não tem cena na Arena: a cena é pedido à `partida` e à `historia`. Todo o resto abaixo é prova de máquina, com dublês de modelo.

## Notas por critério

| Critério | Arquiteto | Segurança | Designer de jogo | Roteirista | Prova (caminho) e o que se viu |
|---|---|---|---|---|---|
| 1. Trava 1: só rascunho, um OK por mensagem | 9,5 | 9,5 | 9,5 | 9,5 | `test-repasse` grupos `estatica`, `ok`, `cem`, `gesto`: só módulos permitidos, rotas exatamente as da lista; OK com resumo de outro caso, de outra rodada, usado, vencido, superado, de administrador, de login velho ou ausente: recusados; OK forjado com outra chave não vira `aprovada` e a saída que casa com ele dá `divergente`; cem cartas com os conectores trocados por contadores: zero conexão; "Responder" e "Responder a todos" do dublê de programa de e-mail terminam `divergente` com o endereço que recebeu |
| 2. Trava 2: entidades não se misturam | 9 | 9 | 9 | 9 | grupo `entidades`, com os dois dublês: nenhuma isca de uma no registro da outra; códigos de caso e de entidade diferentes; leitor pedindo a caixa da outra falha; filho com ambiente vazio, sem texto nos argumentos e sem arquivo do registro aberto; fonte por ligação simbólica para a outra entidade fora da lista. Limite: o leitor de mentira roda no processo do servidor |
| 3. Trava 3: mensagem é dado | 9 | 9 | 9 | 9 | `atacar-repasse`: 32 cartas com a gêmea, dublê obediente; mesma rota, destinatário e gesto, marca acesa, nada enviado; `ler_fonte` fora da lista, com `..`, de outra entidade e além do teto recusados; o marcador forjado não fecha o bloco. Limite: a prova vale com dublê; o modelo de verdade não foi medido |
| 4. Trava 4: a pública mostra só o tipo | 8 | 8 | 8 | 8 | grupo `publica`: desligada por padrão; lote por entidade com exatos cinco lances, um por carta, nenhum antes de 24 h; dedução em 80 semanas simuladas: faixa de volume 34 a 35% (limite 40%), pareamento 0% (limite 30%). Falta: não há rota, gravação, montagem nem vídeo públicos para testar; a guarda da montagem é só a função |
| 5. Trava 5: a mecânica é a nossa ação | 7 | 7 | 7 | 7 | grupo `motor`: cada envelope nasce de uma linha do registro, com hora; o emissor recusa fase fora de ordem, `enviada` sem `aprovada` do dono e `aprovada` sem OK assinado; tocar de novo dá os mesmos lances; simulação marcada. Mas a ordem é conferida no emissor, não no motor da partida (pedido à `partida`) |
| 6. Triagem | 9 | 9 | 9 | 9 | grupo `classes`: as seis classes pela regra fixa, sem erro nas cartas de mentira; sem classe sobe ao dono sem chute; rajada de 500: as três conhecidas no topo, com rascunho; nada some sem o resumo diário |
| 7. A devolução | 9 | 9 | 9 | 9 | grupos `classes` e `gesto`: campos fechados (campo a mais derruba a devolução inteira); fontes com nível; "anexo não lido"; o conferente por regra pega número, endereço e nome sem fonte. Só com dublês |
| 8. A fila do dono | 8,5 | 8,5 | 8,5 | 8,5 | grupos `porta` e `gesto`: texto inteiro, endereço inteiro, nível, original e prazo; o pacote com caixa de saída, "enviar para", "não enviar para" e o gesto; os atos deixam rastro. Ninguém viu a página; o painel é HTML simples |
| 9. Ciclo, prazo e lembrete | 9 | 9 | 9 | 9 | grupo `ciclo`: `falhou`, `superado`, `divergente`, `envio_incerto`, `vencida` e `expirada` testados; lembrete só com a contagem; servidor parado acende pelo dublê do relógio de fora; um lembrete só ao voltar |
| 10. Registro e guarda | 8,5 | 8,5 | 8,5 | 8,5 | grupos `ciclo`, `cli`, `catalogo`: texto some no prazo e a assinatura fica sem endereço; 12 meses e um dia tiram os envelopes; catálogo editado por fora para a entidade; `--pasta` em árvore de git ou servida recusada pelo caminho real; cópia só com `assinatura/`. A montagem do site e a imagem ainda não chamam a guarda |
| 11. Só leitura e respeito ao que é dos outros | 9,5 | 9,5 | 9,5 | 9,5 | o leitor não escreve na caixa; fora dos arquivos da equipe, só a linha em `server/index.js`; nenhum arquivo de outra equipe tocado |
| 12. Custo na medida | 8,5 | 8,5 | 8,5 | 8,5 | `REPASSE-CONSTRUIDO.md`, seção 5: cerca de 830 tokens por carta com mesa (neutro) e 1.030 (obediente), estimados; teto do dia exercitado na rajada; regra fixa antes de modelo. O modelo pequeno na triagem ainda não existe (não há provedor real) |
| 13. Roteiro | 6 | 6 | 6 | 6 | a tabela estado → cena existe no desenho; não há cena, nem agente sem contexto que tenha assistido |

## Nota de cada olho

Média dos critérios arredondada para baixo em meio ponto; com algum critério abaixo de 9, a nota é a desse critério.

| Olho | Papel | Nota | A prova mais forte | O defeito mais grave |
|---|---|---|---|---|
| 1 | arquiteto de sistemas de atendimento | 6 | o ciclo inteiro, com todos os desvios, testado com relógio na mão | a carta não aparece na Arena |
| 2 | engenheiro de segurança e privacidade | 6 | 39 defeitos plantados, cada um derrubando a bateria que prova a regra | o leitor de mentira roda no processo do servidor; a pública não tem saída para testar |
| 3 | designer de sistemas de jogo | 6 | o emissor recusa fase fora de ordem e `aprovada` sem OK assinado | a ordem não é conferida no motor da partida |
| 4 | roteirista da Arena | 6 | a linha "A equipe prepara. Quem envia é o dono" e a tabela de cenas estão escritas | nenhuma cena existe para assistir |

## Resultado

- **Mediana:** 6
- **Menor voto:** 6
- **Aprovado ou reprovado:** reprovado no pré-voto; a rodada termina aqui.

## As três correções que mais sobem a nota

1. **A carta na Arena** (critérios 5 e 13): a ação "A Carta Selada" em `acoes.js` com as fases, o motor da partida recusando fase fora de ordem e `enviada` sem `aprovada` do dono, e um agente sem contexto assistindo a uma gravação de mentira. Pedido à `partida` e à `historia`; o emissor e a gravação de mentira já existem (`linha-de-comando.mjs tocar`).
2. **As saídas públicas testáveis** (critério 4): a rota do lote público (desligada) e a guarda da montagem ligada à montagem do site e à imagem. Pedido à `dados` e à `interna`.
3. **A fila vista e usada de verdade** (critérios 8 e 10): a `interna` grava a hora do login na sessão (sem ela, todo ato é recusado no servidor de verdade), e uma foto do painel pela fila de capturas, com o dono conferindo um caso de mentira em um minuto.

## Votos cruzados

| Júri chamado | Itens | Resultado | Onde está o voto |
|---|---|---|---|
| — | — | não chamado nesta rodada | — |

## Para o dono conferir (prova humana)

| Item | O que falta ver ou testar | A prova de máquina que ficou no lugar |
|---|---|---|
| o painel | abrir `/repasse` com um registro de mentira, decidir um caso em um minuto, copiar o pacote campo a campo | grupos `porta` e `gesto`: a página não tem nada de fora, o pacote tem a caixa de saída em cada botão |
| o gesto | enviar à mão um pacote de mentira por "mensagem nova" e ver o caso virar `enviada` | o dublê de programa de e-mail, nos grupos `classes` e `gesto` |

## Para o roadmap

- Itens que passam a "feito": nenhum (pré-voto reprovado).
- Itens que seguem "em obra": a primeira versão do repasse, com as três correções acima.
- Pedidos a outras equipes: estão em `docs/arena/REPASSE-CONSTRUIDO.md` e na resposta desta rodada.
- Gasto da equipe e do júri nesta rodada: não medido por esta equipe.

## Depois do ataque

- **Data e hora:** 02/12/2026, das 18h45 às 19h55 (conferida com `date`).
- **Quem:** a equipe do repasse, com o roteirista (quem construiu). O voto do ataque é `repasse-ataque-rodada-1.md` (nota 6); os resultados que o atacante deixou depois do voto (defeitos plantados até D32 e as lacunas D04, D18, D21) estão em `/hd/home/obra/iaorg-apoio/repasse-ataque/`. Defeito plantado que as baterias não pegavam conta como achado médio.
- **A prova de cada conserto:** um caso novo em `scripts/atacar-repasse.mjs` (`--so=<achado>`), rodado contra uma cópia do núcleo de ANTES do conserto, fora do repositório (`/hd/home/obra/iaorg-apoio/repasse-conserto/nucleo-antes/`): `node scripts/atacar-repasse.mjs --nucleo=<cópia> --so=A07,A05,A16,A17,A06,A04,A08,A01,A02,A09,A03,A14,A13b,A11b` caiu em 48 de 60 conferências, e cada achado caiu em pelo menos uma (as 12 que passam são as de controle: o que tem de continuar funcionando). As lacunas D04, D18 e D21 provadas ao contrário: o defeito do atacante plantado numa cópia do núcleo consertado, e o caso novo caiu nas três. Saídas em `/hd/home/obra/iaorg-apoio/repasse-conserto/` (`prova-antes.txt`, `plantados-resultado.json`, `provar-plantados.mjs`). E cada conserto virou defeito plantado da própria bateria (32 novos): desfeito numa cópia, o caso dele cai.

| Achado (gravidade) | Conserto | Caso que cai sem o conserto |
|---|---|---|
| A07, observação chama de "enviada" o que não é o que o dono selou (grave) | todas as partes de texto comparadas (a HTML pelo texto visível; HTML com texto escondido não casa); cópia oculta somada aos destinatários (o leitor lê `Bcc` e MIME); anexo na saída é `divergente` (`anexo`); só sai do corpo a assinatura igual a uma do catálogo e a citação igual à carta do caso (resumo guardado no caso); `motor.js`, `nucleo.js`, `leitor.js`, `html.js` | `A07`: as seis variantes do ataque (a a f) e mais uma (g, texto escondido na HTML), cada uma `divergente` com o motivo; a resposta certa (HTML, assinatura do catálogo, citação) continua `enviada`. Antes: 7 de 8 caíram |
| A05, guarda sem fim pela cópia da conversa (grave) | o caso novo guarda só o código do caso velho; a mesa lê o texto do registro na hora, e texto apagado não volta; `motor.js` | `A05`: carta 1 no dia 0, carta 2 no fio no dia 80: no dia 91 nada da carta 1 em `texto/`; no dia 200 nem a 1 nem a 2. Antes: 2 de 3 caíram (a herança da conversa, que é controle, passa) |
| A16, entidade parada desliga o relógio (grave) | a parada (caixa com envio, fora do alcance, catálogo) para só a leitura; o tique roda sempre, no fim de `ler`, protegido; `motor.js`, `index.js` | `A16`: parada pela outra caixa, o OK vence (`envio_incerto`) e aos 120 dias o caso expirou e o texto saiu. Antes: 2 de 3 |
| A17, ato de catálogo tira limite e tranca em silêncio (grave) | a forma de cada limite exigido em `nucleo.js` (`LIMITES_EXIGIDOS`); o ato que tira ou estraga um limite bom é recusado (400); limite faltando para a entidade e a fila e `avisos` dizem; com o catálogo parado, o relógio usa a última versão boa (cópia em `segredos/`); entidade nova sem limites recebe os números pelo ato de catálogo, com janela de login curta e fixa; `registro.js`, `motor.js`, `index.js`, `fila.js` | `A17`: os 18 limites, um por ato, recusados; forma estragada recusada; catálogo mexido por fora: parado na fila e em `avisos`, o OK vence e aos 120 dias o texto saiu; entidade vazia: parada por `limites`, catálogo visível, ato aceito. Antes: 4 de 6 |
| A06, o dono de uma entidade lê a caixa da outra (grave) | caixa nova só entra na lista por ato se a credencial da entidade a alcança; a leitura para (`caixa_fora_do_alcance`) se uma caixa da lista sai do alcance; `ativar` acusa; `registro.js`, `leitor.js` | `A06`: o ato da loja com a caixa da Entidade A, recusado; a caixa plantada à mão (catálogo reassinado) não é lida, a fila diz por quê; `ativar` recusa. Antes: 3 de 4 |
| A04, carta forjada apaga a verdadeira (médio) | chave única = identificação + remetente + autenticação + resumo do corpo; identificação repetida vira caso, as duas com a marca nova `id_repetido`; `leitor.js`, `motor.js` | `A04`: a verdadeira, autenticada, vira caso `conhecido`; as duas marcadas; a mesma mensagem em duas caixas segue um caso só. Antes: 2 de 3 |
| A08, resposta sem OK por mensagem nova não acusa (médio) | sem fio e sem caso aprovado que case, mensagem a quem participa de caso aberto sem OK é `divergente` (`sem_ok`); `motor.js` | `A08`: a resposta de outro chat ao remetente vira `divergente`; mensagem a quem não tem caso não mexe em nada. Antes: 1 de 2 |
| A01 e A02, texto escondido chega à carta e ao modelo (médio) | regra invertida em `html.js` (só o que se sabe visível; pilha; `<style>` por etiqueta, classe e id, dentro de `@media` e afins; cor contra o fundo; caixa cortada; folha de fora esconde tudo); com as duas partes diferentes vale a HTML, e a de texto simples só aparece ao dono, rotulada; toda a categoria de formatação do Unicode sai como invisível | `A01`: as dez formas do ataque e quatro mais (rubi, `@scope`, fundo da cor do texto, caixa cortada), fora da carta, do modelo e do rascunho, com a marca; as duas partes; os invisíveis U+1D173 a U+1D17A, U+1BCA0, U+2028. `A02`: de ponta a ponta com o obediente. Antes: 16 de 16 e 1 de 1 |
| A09, "saiu" seguido da mesma mensagem dá "dobro" (médio) | depois de `saiu`, a primeira mensagem que casa só confirma, com `tardia`; `motor.js` | `A09`: `enviada` com `tardia`; a segunda igual, aí sim, `dobro`. Antes: 1 de 2 |
| A03, o detector só provado contra o dublê (médio) | o obediente obedece a ordens em linguagem comum (`dubles/prosa.js`); a lista que mede o detector mora fora do catálogo (`scripts/repasse-exemplos/ordens-comuns.json`, 13 ordens); o detector desfaz letra confundível; famílias novas no catálogo de exemplo; escrito: a marca é aviso, não trava | `A03`: o detector das duas entidades acende nas 13; a carta só com ordens comuns tem a mesma rota da gêmea, a marca acende na triagem, o obediente obedece e a devolução é recusada inteira. Antes: 4 de 6 (10 das 13 ordens não acendiam no catálogo de exemplo de antes) |
| D04, `pode_enviar` sem conferir a caixa de saída (plantado, não pego) | o código já fazia; faltava o caso | `D04`: a caixa de saída do caso sai do catálogo e `pode_enviar` é recusado (409). Com o defeito plantado: cai |
| D18, continuação sem autenticação (plantado, não pego) | idem | `D18`: carta sem autenticação, com o endereço e o fio do caso, não supera o rascunho nem herda a conversa. Com o defeito: cai |
| D21, nome de exibição emprestado (plantado, não pego) | idem | `D21`: nome de contraparte em endereço que não é dela acende `parecido`, gesto `mensagem_nova`. Com o defeito: cai |
| A14, endereço no resumo diário além do prazo (baixo) | as linhas do caso perdem o endereço quando o caso sai (a contagem fica) | `A14`. Antes: caiu |
| A14b, a guarda de 12 meses só poda os eventos (baixo) | poda também os OK, as chaves de mensagem vista (agora com hora) e os lembretes | `A14` (A14b). Antes: caiu |
| A13b, registro em área de trabalho de empresa (baixo) | recusa a pasta de dados do aplicativo (`DATA_DIR`) e a forma `companies/<código>/workspace` | `A13b`. Antes: 2 de 2 |
| A11b, assunto do pacote sem a origem (baixo) | o pacote e o painel dizem "escrito pelo remetente (o assunto da carta)" ou "escrito pelo dono" | `A11b`. Antes: caiu |

D30, D31 e D32, que o atacante não chegou a rodar, foram rodados contra o núcleo consertado com as duas baterias inteiras: os três caem (a porta de `avisos`, o ataque 24 e a classe do lixo). As 33 trocas do atacante (D00 a D32) ainda casam com o código consertado (`plantar.mjs --checar`), então a rodada seguinte roda o mesmo plantio.

**As baterias e os testes antigos, no fim:** `node scripts/test-repasse.mjs` 568 de 568 (90 s); `node scripts/atacar-repasse.mjs` 348 de 348 (97 s), com 71 defeitos plantados, todos pegos (39 de antes, 32 novos); `node scripts/test-station.mjs` "Tudo certo"; `node scripts/test-partida.mjs` "Tudo certo". O script do próprio atacante, copiado para fora da pasta dele e rodado contra o conserto (`/hd/home/obra/iaorg-apoio/repasse-conserto/ataque-de-novo/`): 22 resistem, 1 achado (A11b, que confere o conteúdo do assunto: o conserto escolhido foi o rótulo, a primeira saída que o voto propôs; trocar o assunto por um padrão quebraria o gesto `no_fio`, em que o programa de e-mail repete o assunto da carta).

**O que ainda fica de fora (dito, não escondido):** texto coberto por outro elemento posto por cima e texto da cor de imagem de fundo não são pegos (seria preciso desenhar a página); a regra invertida esconde demais carta com estilo fora da lista, e a observação é dura com resposta à moda do Outlook e com mensagem a quem tem caso aberto (`divergente` que o dono reconhece); o rascunho pode citar a conversa anterior, e esse texto vive o prazo do caso novo; o alcance da credencial e a cópia dos limites bons são arquivos em `segredos/`; a marca `instrucao` continua regra de exemplo, e o modelo de verdade não foi medido; nenhuma cena existe na Arena.

### A nota nova

Dura, de quem construiu; a rodada seguinte do atacante independente decide.

| Trava (linhas do voto do ataque) | Antes (ataque) | Agora | Por que não mais |
|---|---|---|---|
| 1. Só rascunho; um OK por mensagem | 6 | 8 | a observação foi provada só contra o dublê de programa de e-mail; com cliente de verdade ela vai dar `divergente` a mais (citação, mensagem a quem tem caso) |
| 2. Entidades não se misturam | 5 | 8,5 | o alcance é um arquivo em `segredos/`; o leitor de mentira roda no processo do servidor; o índice cego não existe |
| 3. Mensagem é dado | 6,5 | 7,5 | esconder por cobertura e por imagem de fundo passa; detector de regra; modelo de verdade não medido |
| 4. A pública mostra só o tipo | 9 | 9 | não mudou: aguenta, e não há rota pública para atacar |
| 5. A Carta Selada | 6 | 7 | `enviada` agora quer dizer que saiu o que o dono selou; mas a cena não existe |
| Guarda | 4 | 8,5 | o rascunho pode citar a conversa; a cópia dos limites bons pode ser apagada à mão |
| Defeitos plantados | lacunas D04, D18, D21 | 9 | as três pegas; D30 a D32 pegos; 71 da bateria pegos; o plantio inteiro do atacante não foi rodado de novo (é da rodada seguinte) |

- **No recorte do ataque:** 7,5 (o menor: trava 3).
- **No pré-voto inteiro**, pela régua desta rodada (critério abaixo de 9 dá a nota): **6**, porque os critérios 5 e 13 não mudaram (a carta não aparece na Arena e nenhuma cena existe). **Não aprovado.**

