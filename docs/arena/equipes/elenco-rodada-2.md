# Elenco e encaixes: pedido da rodada 2

Para o mesmo time de [`partida-na-tela.md`](partida-na-tela.md) (oito papéis, com o roteirista, Opus). Leia antes: [`partida-na-tela.md`](partida-na-tela.md), o seu pré-voto em [`../votos/elenco-rodada-1.md`](../votos/elenco-rodada-1.md), [`../ELENCO.md`](../ELENCO.md) e a regra de máquina das capturas em [`LEIA.md`](LEIA.md) (uma por vez, por software, sem `--gpu`). **Não faça commit nem mexa em git.** Seus arquivos são os mesmos da rodada 1.

A rodada 1 pôs os nove números na tela e a equipe se deu 7,0, com honestidade. O dono já recebeu o vídeo `partida-simulada.mp4` (versão 2). Esta rodada sobe o que mais pesa para quem joga o gênero há 12 mil horas: a luta tem que se ler de relance.

## Os itens, em ordem de ganho

1. **Tropa com corpo próprio por tipo.** Hoje os sete tipos têm o mesmo corpo e só mudam cor e bandeira. Cada tipo ganha silhueta que se reconhece em tons de cinza: o que carrega (escudo, lâmina, arco, lanterna, estandarte, martelo, carrinho), a postura e o passo. Use os corpos e as peças KayKit que já estão no repositório e formas feitas por código; nada baixado. Prova: os sete lado a lado, em cor e em cinza, e os tamanhos de onda 3, 5 e 7 lado a lado.
2. **Partida mais cheia e clímax de dia.** A direção pediu à equipe da partida um perfil de demonstração com várias ondas por rota ao mesmo tempo e o Núcleo caindo de dia (`partidaDeDemonstracao()` em `public/arena/partida/fonte-simulada.js`). **Se ele já existir quando você começar, a página passa a abrir com ele**; se não existir, não espere: use o que há e diga na resposta final. Em qualquer dos dois, o choque de ondas tem que mostrar pelo menos duas ondas de cada lado se batendo, com golpe e queda que se veem.
3. **O Guardião do rio é o grande momento da partida.** Enquanto ele está de pé: barra de vida grande no topo da tela, com o nome; a câmera fecha na cova e fica; os heróis chegam um a um; os golpes dele e os dos heróis se leem (o braço que desce, a onda no chão, quem recua). A queda dura de 3 a 4 segundos e a tela inteira percebe. Prova: sequência de seis quadros.
4. **A torre que cai é um lance, não um sumiço.** A câmera corta para ela um instante antes; o desabamento tem peso (inclina, racha, cai para o lado da rota); a onda que estava no cerco avança por cima do entulho.
5. **Mensageiro e nomes.** O mensageiro carregado desde o começo, com a câmera nele do portão à praça. No registro de lances e nas placas, o nome de exibição e o título da classe, nunca o código (`h-pequenos`).
6. **Brilho com significado.** A medida de máquina da rodada 1 deu 0,09% de pixels de brilho contra 0,30% da referência: projéteis, golpes e habilidades carregam luz (miolo claro, rastro), sem clarão que tape a rota.
7. **O que ficou sem prova na rodada 1:** a grade das habilidades (as dez formas nas três escalas), a suprema como sequência própria, 390×844, movimento reduzido, e a partida com 200 tropas e 10 heróis dentro do orçamento (monte uma cena de teste; não precisa vir da partida simulada).

## Conferência

- Servidor na porta **4173** (não suba outro, não derrube). Provas em `/hd/home/obra/iaorg-apoio/fotos/arena/sim2/`.
- **Vídeo novo**, `partida-simulada-v3.mp4`, de 70 a 90 segundos, de dia do começo ao fim: choque de ondas cheio, torre caindo com a onda avançando, o Guardião inteiro (surge, luta, cai), uma suprema, o mensageiro e a queda do Núcleo.
- A medida de máquina nas vistas de luta, antes e depois.
- Console sem erro nem aviso; modo leve dentro de 600 chamadas de desenho e 600 mil triângulos.
- Pelo menos quatro rodadas de prova e crítica. Capturas uma por vez.

## Resposta final

No formato da seção 10 de [`LEIA.md`](LEIA.md), curta. Pré-voto em `docs/arena/votos/elenco-rodada-2.md`, com a mesma dureza da rodada 1. Ao fim desta rodada a direção chama o júri do elenco.
