# A partida inteira na tela: pedido ao time do elenco e dos encaixes

Ordem do dono do produto em 01/12/2026, 14h06, olhando o mapa da rodada 7: reunir a equipe para uma partida simulada de ponta a ponta, com o nosso time ganhando terreno, as defesas e o chefe do rio. Ele citou o chefe do rio do jogo que ele joga; o nosso é o **Guardião do rio**, criatura original. Às 14h08, confirmou o rumo e mandou continuar.

A direção junta, nesta entrada, duas frentes do roadmap: os encaixes do motor (passagem 2 do mapa, [`mapa-voto.md`](mapa-voto.md)) e o elenco ([`unidades.md`](unidades.md)). Um time só, oito papéis: diretor de animação de jogos, artista técnico de personagens em Three.js, artista de efeitos, engenheiro de renderização, engenheiro do motor, designer de câmera de transmissão, jogador veterano do gênero e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: Opus.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia antes: [`../DIRECAO.md`](../DIRECAO.md), [`unidades.md`](unidades.md) (o que é o elenco e a régua do voto), [`../INTERFACES.md`](../INTERFACES.md) seções 3 e 4, [`../PARTIDA.md`](../PARTIDA.md) (o que cada lance significa) e `public/arena/partida/index.js`, `fonte-simulada.js` e `texto.js`.

## Seus arquivos nesta entrada

- Novos: `public/arena/elenco/**`, `docs/arena/ELENCO.md`.
- Do motor, emprestados pela direção só nesta entrada: `public/arena/main.js`, `unidades.js`, `simulador.js`, `minimapa.js`, `camera.js`, `construcoes.js` (só os estados das construções: dano, queda, escudo), `public/arena.html`, `public/arena/arena.css` e `scripts/foto-arena.mjs`. Em `planta.js`, só acrescentar o ponto da praça da base.
- **Não edite:** `public/arena/partida/**` (o que faltar lá vira pedido na resposta final; se precisar, faça o adaptador dentro de `elenco/`), nem `terreno.js`, `floresta.js`, `especies.js`, `luz.js`, `moldura.js`, `agua.js`, `lod.js`, `vida.js` (a aparência do mapa é de outra rodada).

## O que o dono tem que ver

Abrir `/arena.html` e assistir, sem tocar em nada, a uma partida simulada inteira, que ele entende sem explicação porque fala a língua do gênero que ele joga há 12 mil horas. Tudo o que se mexe nasce de um lance da partida (`public/arena/partida/`), tocada pela fonte simulada (`diaComprimido()`), com a marca "SIMULAÇÃO" na tela.

Em ordem. **Grave cedo: a cada número pronto, a página abre sem erro.**

1. **Os encaixes.** `window.__arena` com `aoQuadro(fn)`, `aoLance(fn)`, `lance(l)`, `alturaEm(x, z)`, a planta e o relógio da partida; o elenco entra por `import()` com `instalar(arena)`, e a página segue sem a pasta. A partida simulada toca por padrão; `?t=segundos` pula para um instante, `?vel=` muda a velocidade, e a mesma semente dá a mesma partida. O `simulador.js` antigo sai de cena (pode ficar como reserva em `?fonte=demo`).
2. **As ondas.** Tropas saem dos quartéis em bloco, marcham pela rota (a posição é a fração de 0 a 1 ao longo de `ROTAS`), esperam na beira do rio sem push, cruzam com o push, encontram as adversárias e lutam onde se encontram, com golpe que se vê e queda que se vê. Os sete tipos de onda (pelo tipo do commit) se distinguem de longe pela silhueta e pela cor. As adversárias são os esqueletos.
3. **Os heróis.** Os aventureiros KayKit pela classe (`public/arquetipos.js`), maiores que as tropas como o gênero faz, com anel na cor do time, barra de vida, nível e título da classe. Andam, lutam, descansam na rota, voltam à fonte, entram e saem conforme os lances.
4. **As torres.** Atiram com projétil visível em quem entra no alcance; levam dano em três níveis que se leem (rachadura, fumaça, fogo); caem com desabamento, poeira e entulho que fica, uma por vez, de fora para dentro, como a partida manda. O placar de torres acompanha.
5. **O Guardião do rio.** Criatura **original**, feita por código e com as peças que já temos: um colosso de pedra do rio e brasa, três vezes a altura de um herói. Nenhum nome, forma, golpe ou som de criatura de jogo existente. Surge na cova com o lance `guardiao_surge` (a água recua, o chão racha, o céu sobre a cova fecha), ocupa a cova, luta com os heróis que chegam e cai com `guardiao_vencido`, num momento que a tela inteira percebe.
6. **A frente que avança.** Com as torres caindo, a frente de cada rota avança até a base adversária. `nucleo_cai` é o clímax: o Núcleo adversário racha e desaba, uma onda de luz corre o mapa, aparece "Objetivo cumprido", e a partida seguinte começa.
7. **As habilidades.** `habilidade` com forma e cor por família; `suprema` como o grande momento (onda de choque, um instante de câmera lenta); `invocacao`, `sequencia` (a aura), `mensageiro` (chega correndo pela rota até a praça), `reuniao` (os heróis na praça), `item`, `nivel`.
8. **A tela mínima.** Placar do topo com o relógio da partida, as torres e um disco por herói (cor da classe e nível); o registro dos últimos seis lances em palavras (as frases de `partida/texto.js`); o minimapa com heróis, ondas, torres caídas e o Guardião. É provisória: a equipe da interface refaz depois.
9. **A câmera que acompanha.** Por padrão a página abre na vista de luta (um herói com 4% ou mais da altura da tela) e a câmera vai sozinha ao lance mais importante (Núcleo, Guardião, torre que cai, suprema, choque de ondas), fica de 4 a 8 segundos e volta. Qualquer gesto de quem assiste devolve o controle por 20 segundos.

## Regras

- JavaScript ESM sem etapa de build e sem dependência nova; Three.js 0.160 em `/vendor/three/`.
- Tudo original. Sem abate de herói, sem ouro, sem loja: valem as regras de `PARTIDA.md`. Nenhum lance inventado pelo desenho: se a partida não disse, não acontece.
- Unidade repetida vai em instâncias; animação de longe, assada (veja `assar.js` e `lod.js`). Orçamento do modo leve com a partida cheia: até 600 chamadas de desenho e 600 mil triângulos; 50 quadros por segundo ou mais na RTX 3050. Console sem erro nem aviso.
- Nada tapa a rota: efeito some em até 2 segundos, e rosto e barra de vida ficam visíveis.
- Respeite `prefers-reduced-motion` (sem câmera lenta nem clarão).

## Conferência

- Servidor da pasta de trabalho na porta **4173** (não suba outro, não derrube). Provas em `/hd/home/obra/iaorg-apoio/fotos/arena/sim/`.
- Para cada número de 2 a 7, uma sequência de três ou mais quadros (`--quadros`, `--intervalo`, com `?t=` no instante certo): o choque de ondas, a torre atirando, a torre caindo, o Guardião surgindo, lutando e caindo, a suprema, o Núcleo caindo. Abra cada quadro e critique como o veterano: dá para saber, sem pensar, o que está acontecendo?
- **Um vídeo** de 60 a 90 segundos, 1280×720, montado com `ffmpeg` a partir de quadros em sequência: `partida-simulada.mp4`, com o choque de ondas, uma torre caindo, o Guardião, uma suprema e a queda do Núcleo. É o que o dono vai assistir primeiro.
- A medida de máquina nas vistas de luta (`python3 -I scripts/medir-quadro.py`), ao lado da referência de [`../comparacao/LEIA.md`](../comparacao/LEIA.md).
- Pelo menos cinco rodadas de prova e crítica.

## Resposta final

No formato da seção 10 de [`LEIA.md`](LEIA.md), curta: o que ficou pronto por número, as medidas (quadros por segundo, chamadas, triângulos), o que **não** ficou pronto, o caminho do vídeo e das sequências, o pré-voto dos papéis pela régua de `unidades.md` (seja duro: o júri deu ao mapa de meio a um ponto abaixo do pré-voto da equipe), as três correções que mais sobem a nota e os pedidos às equipes da partida e do mapa. Pré-voto em `docs/arena/votos/elenco-rodada-1.md`.
