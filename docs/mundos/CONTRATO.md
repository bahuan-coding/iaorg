# Contrato dos mundos

Um **mundo** troca o cenário do escritório 3D por outro universo, sem mudar o que o IAORG já sabe fazer: as pessoas e os agentes continuam andando, sentando, se reunindo e reportando nos mesmos pontos. O mundo veste esses pontos, cria o cenário em volta e **encena o trabalho**: cada commit, teste e entrega vira uma animação com significado.

Este documento é o contrato entre o motor (`public/office.js`) e cada mundo (`public/worlds/<id>.js`). O mundo de referência é [`public/worlds/_modelo.js`](../../public/worlds/_modelo.js): pequeno, mas usa todos os ganchos. Comece copiando ele.

## 1. Regras que não se negociam

1. **Tudo original.** Um mundo pode pertencer a um gênero (fantasia sombria, escola de magia, arena de três rotas, artilharia, ficção científica), mas não usa nome, personagem, símbolo, lugar, mapa, frase nem desenho reconhecível de nenhuma obra existente. O projeto é público e com licença MIT: um mundo que copia uma obra derruba o repositório inteiro.
2. **Sem arquivos de arte.** O cenário é feito por código, com o kit (`public/worlds/kit.js`) e o Three.js. Nenhum modelo, textura, som ou fonte novos.
3. **As pessoas são o assunto.** O cenário nunca tapa, ofusca nem distrai de quem está trabalhando. Piso em tom médio, personagens sempre legíveis.
4. **Cada efeito significa uma coisa.** Quem assiste por cinco minutos tem que aprender a ler o mundo: a cor diz o tipo de commit, o tamanho diz o tamanho da mudança, o destino do efeito diz para onde o trabalho foi.
5. **Nunca lança erro.** Evento desconhecido é ignorado. Um mundo com defeito não pode travar o escritório.
6. **Respeita `reduzido`** (`prefers-reduced-motion`): passe `{ reduzido }` para `Efeitos` e não crie movimento contínuo forte por conta própria quando ele for `true`.

## 2. Formato do módulo

```js
import { fosco, aceso, caixa, em, grupo, Efeitos, descartarGrupo, THREE } from './kit.js';

export default {
  id: 'meu-mundo',              // igual ao nome do arquivo e à linha em public/worlds/index.js
  nome: 'Meu Mundo',
  resumo: 'Uma frase que diz o que é e o que o commit vira aqui.',
  ambiente: {                   // o motor aplica; todos os campos são opcionais
    ceu: '#1a2233',
    nevoa: { cor: '#1a2233', perto: 95, longe: 260 },
    sol: { cor: '#dfe6ff', forca: 1.5, pos: [-20, 45, 25] },
    hemisferio: { ceu: '#b9c8f0', chao: '#3a4034', forca: 1.15 },
    preenchimento: { cor: '#ffb070', forca: 0.35 },
    exposicao: 1.1,
  },
  criar(ctx) {                  // ctx = { THREE, kit, planta, cena, renderer, luzes, reduzido, empresa }
    const g = grupo();
    return {
      grupo: g,                 // obrigatório: tudo que o mundo desenha fica aqui dentro
      estacao(i, vaga) {},      // obrigatório: veste a estação de trabalho da i-ésima pessoa
      atualizar(dt, agora) {},  // todo quadro: dt em segundos, agora em milissegundos
      evento(quem, ev) {},      // algo aconteceu com alguém: encene
      objetivo(o) {},           // { titulo, progresso 0..1 } ou null: o monumento do objetivo da empresa
      descartar() {},           // libere geometrias, materiais, texturas e luzes
    };
  },
};
```

### `estacao(i, vaga)`

`vaga = { mesa: Vector3, assento: Vector3 }`. A pessoa senta em `assento` olhando para `-z` (para a mesa). Devolva `{ grupo, tela?, cadeira?, descartar? }`:

- `grupo`: os objetos da estação, **em coordenadas do mundo** (use `vaga.mesa.x`, `vaga.mesa.z`).
- Precisa haver um assento em `vaga.assento` com o topo em `planta.alturaAssento` (0,64) e uma superfície de trabalho em `vaga.mesa` perto de `planta.alturaTampo` (1,0).
- A estação cabe em 2,7 de largura (x) por 1,3 de fundo (z). As estações ficam a 4,4 uma da outra em x e 3,8 em z.
- `tela` (opcional): uma malha plana de cerca de 1,08 × 0,6 virada para `+z`. O motor desenha nela o trabalho ao vivo (código, plano, progresso). Vista a moldura como quiser: um espelho, um pergaminho, um cristal.

### `evento(quem, ev)`

`quem = { id, nome, cor, humano, arquetipo, pos, estacao, assento, sentado, indice, tocar(clip) }`

- `pos`: `Vector3` **vivo** do personagem (segue o personagem; para efeitos que acompanham, passe `() => quem.pos`).
- `estacao`, `assento`: `Vector3` fixos da estação dele.
- `arquetipo`: `arquimago`, `guardiao`, `lamina`, `batedor`, `sentinela`, `escriba`, `desbravador`, `aprendiz` ou `null`.
- `tocar(clip)`: toca uma animação do personagem uma vez, só se ele estiver em pé e parado. Clipes: `Cheering`, `Waving`, `Interact`, `PickUp`, `Throw`, `Use_Item`, `Hit_A`, `Chop`, `Hammer`, `Dig`, `Saw`, `Lockpick`, `Work_A`.

| `ev.tipo` | Quando | Campos |
|---|---|---|
| `sessao_inicio` | a pessoa ligou a estação (Claude Code conectado) | |
| `sessao_fim` | desligou | |
| `pedido` | a pessoa mandou um pedido ao Claude | |
| `pensando` | o Claude está planejando | |
| `lendo`, `buscando` | lendo ou procurando no código | |
| `editando` | escrevendo código | |
| `terminal` | rodando um comando | |
| `web` | pesquisando na internet | |
| `agente` | chamou um subagente | |
| `teste` | rodou os testes | `ok: true \| false` |
| `commit` | fez um commit | `commit: { tipo, tamanho, arquivos, mais, menos }` |
| `push`, `pr` | enviou o código, abriu um Pull Request | |
| `ocioso` | parou por um tempo | |
| `tarefa_concluida` | um agente de IA ou uma pessoa concluiu uma tarefa | |
| `tarefa_bloqueada` | uma tarefa travou | |
| `reuniao` | começou uma reunião | |

`commit.tipo` é um de `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `chore`. `commit.tamanho` é `p`, `m` ou `g`.

Eventos frequentes (`lendo`, `buscando`, `editando`, `terminal`, `web`) chegam várias vezes por minuto por pessoa: o efeito deles é pequeno, local na estação, de até 1 segundo. Os raros (`commit`, `teste`, `push`, `pr`, `tarefa_concluida`, `sessao_inicio`) merecem a coreografia.

**O commit é a cena principal.** Faça uma sequência de pelo menos três tempos (preparo na estação, travessia pelo mundo, resposta do mundo no destino), com 2 a 4 segundos no total, e uma variação visível para cada um dos sete tipos. Use `fx.roteiro([[0, …], [0.8, …], [1.9, …]])`.

### `objetivo(o)`

O objetivo estratégico da empresa aparece como um **monumento** do mundo. `o.progresso` vai de 0 a 1 e precisa ser lido de longe (algo que enche, sobe, acende ou se completa). `o.titulo` pode vir vazio: na vitrine pública o título é omitido de propósito, e o monumento mostra só o progresso.

### Ganchos opcionais do jogo

O motor encena em qualquer mundo o feitiço (o pedido ao Claude), o conselho (subagentes), a criatura (teste que falha), a subida de nível e a torcida. Um mundo pode ter a sua própria versão de cada um: `feitico(quem, a)`, `conselho(quem, n)`, `criatura(quem, fase)`, `nivel(quem, n)` e `aplauso(n)`. As assinaturas e o modo de testar estão em [`docs/rpg/INTERFACES.md`](../rpg/INTERFACES.md), seção 4. A versão do mundo vale a pena quando conta a cena na língua dele: na cidadela o feitiço é uma aurora, na arena é um estandarte que sobe.

## 3. A planta

A planta é fixa (`ctx.planta`, em [`public/worlds/planta.js`](../../public/worlds/planta.js)). Leia o arquivo: ele traz as coordenadas das estações, do corredor, do palco, das mesas de reunião e dos cinco pontos de descanso.

- O piso vai de x = -23 a 23 e de z = -16 a 16. Os personagens andam em y = 0.
- A câmera é isométrica, olha de (+34, +34, +34) para a origem, e a pessoa pode girar e aproximar.
- **Coisa alta só no fundo (z < -16) e à esquerda (x < -23).** Na frente e à direita, nada acima de 1,2 de altura perto do piso.
- **Vista os cinco pontos de descanso** (`planta.descanso`): os personagens livres sentam e ficam em pé exatamente ali. Onde alguém senta, ponha um assento com o topo em 0,64.
- **Vista o palco e as quatro mesas de reunião** (`planta.palco`, `planta.reunioes`), com o equivalente do seu mundo.
- Fora do piso o espaço é livre: montanhas, abismo, ilhas, céu. É ali que o mundo fica épico.
- Placas e painéis com texto: gire 45° (`rotation.y = Math.PI / 4`) para ficarem de frente para a câmera.
- A névoa conta a distância a partir da câmera. O centro do piso fica a 59, o canto mais próximo a 36 e o mais distante a 81. Use `nevoa.perto` de 90 ou mais, para não esconder as pessoas.
- A sombra do sol cobre 35 unidades em volta da origem. Mantenha `sol.pos` com distância entre 40 e 70 da origem.

## 4. Orçamento

Medido por `scripts/foto-mundo.mjs` com 10 pessoas (linha `cena:`):

| Medida | Limite |
|---|---|
| chamadas de desenho | 450 |
| triângulos | 350 mil |
| luzes pontuais fixas do mundo | 6 (`tocha({ luz: true })` conta) |
| partículas de ambiente | 1.200 pontos no total |

Para repetir a mesma forma muitas vezes (livros, pedras, árvores, tijolos), use `muitos()` do kit: uma chamada de desenho para todas. Crie materiais uma vez e reaproveite.

## 5. Como conferir

Suba o servidor de desenvolvimento uma vez (sem login, sem banco):

```bash
node scripts/mundo-dev.mjs
```

Abra `http://localhost:4173/mundo.html?mundo=<id>` ou fotografe sem abrir o navegador:

```bash
node scripts/foto-mundo.mjs <id> --cena=calmo --saida=/tmp/calmo.png
```

```bash
node scripts/foto-mundo.mjs <id> --cena=commit --espera=4300 --saida=/tmp/commit.png
```

```bash
node scripts/foto-mundo.mjs <id> --cena=eventos --espera=9000 --saida=/tmp/eventos.png
```

A câmera aceita `--zoom=1.6 --alvo=-12,-8` para ver de perto um trecho do piso, e `--n=16` para lotar as estações. O comando imprime os erros e avisos do console da página e as medidas da cena. Um mundo está pronto quando as três cenas saem **sem erro no console**, dentro do orçamento, e a foto mostra o que o estudo prometeu.

Cada mundo tem um estudo em `docs/mundos/estudos/<id>.md`: os pilares do gênero, a paleta, o que foi deixado de fora de propósito e a tabela "evento → o que acontece → o que significa".
