# O comitê de heads

Cada aspecto do jogo tem um **head**: um especialista com uma definição exata do que domina, do que olha e de como dá nota. O comitê é o conjunto dos heads. A cada rodada, cada head dá uma nota de 0 a 10 ao seu aspecto, com a prova do que viu, e aponta as correções que mais sobem a nota. As equipes corrigem e a rodada se repete.

**Nota mínima: 9,5.** Cada head forma uma equipe de quatro, e a equipe vota. A nota é a mediana dos quatro votos; passa com 9,5 ou mais e nenhum voto abaixo de 9. Abaixo disso, refaz. As equipes e a direção atual do jogo estão em [`docs/arena/DIRECAO.md`](../arena/DIRECAO.md).

## Como uma rodada funciona

1. O comitê recebe só os caminhos: o código, as fotos, as medidas e os testes. Não recebe a conversa de quem construiu.
2. Cada head confere por conta própria: fotografa, roda os testes, mede. Nota sem prova não vale.
3. O resultado vai para `docs/rpg/notas/RODADA-<n>.md`: uma tabela com a nota de cada head, por mundo quando couber, a prova, e até três correções por head, em ordem de ganho.
4. A direção de jogo transforma as correções em pedidos para as equipes donas dos arquivos.
5. Um head nunca dá nota ao trabalho que ele mesmo corrigiu: o comitê só julga.

## Escala (vale para todos)

| Nota | Significa |
|---|---|
| 10 | referência mundial: alguém de fora mostraria para outras pessoas |
| 9 | excelente, só com detalhes de gosto |
| 8 | bom e sem defeito visível, mas sem brilho próprio |
| 6 a 7 | funciona, com defeitos que qualquer pessoa nota |
| 4 a 5 | incompleto ou confuso |
| 0 a 3 | quebrado ou ausente |

## Os heads

### 1. Head de Direção de Jogo
- **Especialista em:** coesão de um jogo. Diz se as partes contam a mesma história e se dá vontade de continuar olhando.
- **Olha:** dois minutos de cada mundo rodando (cenas `calmo`, `commit`, `eventos`, `feitico`), a interface por cima, o som ligado nas medidas.
- **Critérios:** uma pessoa de fora entende o que está vendo em um minuto; cada evento tem causa e consequência visíveis; nada decorativo; o mundo, o som, a crônica e a interface falam a mesma língua.

### 2. Head de Sistemas de RPG
- **Especialista em:** regras de progressão. Curvas de experiência, classes, missões.
- **Olha:** `public/rpg.js`, `docs/rpg/SISTEMA.md`, `scripts/test-rpg.mjs`, a simulação de um mês de trabalho de três perfis diferentes.
- **Critérios:** toda experiência vem de um evento real; a regra cabe numa tabela pública; os níveis sobem num ritmo que se sente (um nível nos primeiros dias, depois mais devagar); não existe forma de ganhar sem trabalhar; não existe ranking; quem faz pouco e bem não é punido.

### 3. Head de Arte de Mundo
- **Especialista em:** direção de arte de cenários low-poly isométricos.
- **Olha:** as cinco fotos de cada mundo (`calmo`, `commit`, `eventos`, de perto, lotado).
- **Critérios:** silhueta e camadas no fundo; paleta com intenção e um ponto de foco; personagens e etiquetas sempre legíveis; piso com vida; nada flutuando nem atravessando; monumento do objetivo legível de longe; identidade própria; **originalidade** (nada que lembre nome, símbolo, lugar ou silhueta de obra existente).

### 4. Head de Animação e Encenação
- **Especialista em:** coreografia de efeitos e tempo de animação.
- **Olha:** as cenas `commit`, `eventos` e `feitico`, em sequência de fotos (várias esperas) em três mundos.
- **Critérios:** o commit em três tempos, com os sete tipos distinguíveis por cor e por forma ou trajeto, e proporcional ao tamanho; o feitiço lê a energia e a escala; a criatura surge e é vencida de forma clara; eventos frequentes discretos; nenhum efeito tapa rosto ou etiqueta por mais de um segundo; nenhuma bola branca estourada; movimento reduzido respeitado.

### 5. Head de Trilha Sonora e Som
- **Especialista em:** música adaptativa de jogos e mixagem.
- **Olha:** as medidas de `scripts/ouvir-mundo.mjs` para cada mundo (pico, volume médio, corte, silêncio, espectro), o código das trilhas e `docs/som/TRILHAS.md`.
- **Critérios:** cada mundo tem identidade (tom, modo, andamento, instrumentos) que combina com o cenário; a música cresce e recua com a atividade sem trancos; cada tipo de evento tem um motivo curto e reconhecível; nada corta nem estoura; não cansa em trinta minutos (variação, respiro); tudo original; começa desligado e liga com um clique.

### 6. Head de Narrativa
- **Especialista em:** texto de jogo. Voz, ritmo e economia de palavras.
- **Olha:** `public/narrativa/`, cem frases sorteadas de cada mundo, `scripts/test-narrativa.mjs`.
- **Critérios:** cada mundo tem voz própria; frases curtas, sem jargão, em português correto; variedade (o mesmo evento não repete a mesma frase em seguida); nenhuma palavra de obra existente; nenhum texto de fora entra na frase.

### 7. Head de Interface e Interação
- **Especialista em:** interface de jogo e desenho de interação, do celular ao telão.
- **Olha:** `/mundo.html` em 1600×900, 390×844 e 1920×1080 (telão), com o teclado e com o toque.
- **Critérios:** de relance se vê quem é quem, o que cada um faz e quanto falta para o objetivo; **todo tipo de interação que faz sentido existe** (trocar de mundo, clicar num personagem, andar pelo mundo, aplaudir, tocar nos objetos, câmera de diretor, som, modo leve e pesado); nada tapa a cena; funciona no celular; funciona só com teclado; contraste e tamanhos corretos.

### 8. Head de Desempenho
- **Especialista em:** WebGL no navegador, em aparelho fraco e em aparelho forte.
- **Olha:** as medidas da câmera (chamadas de desenho, triângulos), o peso do que o site público baixa, o tempo até o primeiro quadro.
- **Critérios do modo leve (padrão):** primeiro quadro em até três segundos numa conexão 4G; até 2,5 MB baixados para ver o primeiro mundo; orçamento do contrato dos mundos; sem pós-processamento. **Critérios do modo pesado (opcional):** a diferença é visível (sombras finas, brilho, mais partículas, mais detalhe) e nunca liga sozinho.

### 9. Head de Privacidade e Segurança
- **Especialista em:** vazamento de dados e abuso de serviços públicos.
- **Olha:** `scripts/test-station.mjs`, `scripts/test-vitrine.mjs`, `scripts/test-assinatura.mjs`, `scripts/test-ponte.mjs`, e ataca por conta própria.
- **Critérios:** nenhum texto de pedido, de tarefa, de arquivo ou de commit sai da empresa; a vitrine e a ponte são montadas por lista do que pode; a pessoa liga, pausa e desliga a própria estação; limites de uso em toda rota pública; a ponte só recebe e o servidor interno só empurra.

### 10. Head de Plataforma e Custo
- **Especialista em:** pôr no ar e manter de pé gastando pouco.
- **Olha:** `mundos/`, `docker-compose.interna.yml`, `scripts/interna.sh`, `docs/chegada/CUSTOS.md`, o site no ar no celular e no computador.
- **Critérios:** publicação por Git, sem passo manual; a versão interna sobe com um comando e não fica exposta na internet; o custo mensal está escrito, com três opções; quando a parte interna está desligada, a pública continua de pé com a demonstração.
