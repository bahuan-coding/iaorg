# Equipe das unidades e da animação

Cinco papéis, quem constrói: diretor de animação de jogos, artista técnico de personagens em Three.js (instâncias e animação), artista de efeitos e engenheiro de renderização e roteirista da Arena (a bíblia é [`../ROTEIRO.md`](../ROTEIRO.md); constrói junto e vota). Modelo: Opus.

Repositório `/games/dev/GitHub/iaorg`, ramo `feat/mundos-e-estacao-ao-vivo`. **Não faça commit nem mexa em git.** Leia inteiros, antes de escrever: [`../DIRECAO.md`](../DIRECAO.md), [`LEIA.md`](LEIA.md), [`../INTERFACES.md`](../INTERFACES.md) (as seções 3 e 4 são o seu contrato), a fase [`../roadmap/02-unidades-herois-classes-niveis.md`](../roadmap/02-unidades-herois-classes-niveis.md) e o tópico "unidades" de [`../ACERVO.md`](../ACERVO.md). Quem julga joga o gênero há milhares de horas: ele tem que olhar a rota e saber, sem pensar, o que está acontecendo.

**Seus arquivos:** `public/arena/elenco/**` e `docs/arena/ELENCO.md`. Não edite mais nada. Pode ler: os arquivos do motor na raiz de `public/arena/` (principalmente a planta e `alturaEm`), `public/arena/partida/` (os lances), `public/avatars.js` (como carregar os personagens e tocar os clipes), `public/assets/kaykit/LEIAME.md` (o que existe: seis aventureiros, quatro esqueletos, quatro arquivos de animação), `public/arquetipos.js` (classe → personagem e cor) e `scripts/foto-arena.mjs`.

## Entregue: tudo o que se move

Itens `AR-UNID-001` a `AR-UNID-034`, e a parte de cena dos itens `AR-JEIT-006`, `AR-JEIT-008` a `AR-JEIT-011`, `AR-JEIT-014`, `AR-INTR-002`, `AR-INTR-009` e `AR-INTR-010`.

1. **Os heróis:** um por pessoa e por agente, com o personagem da classe; pessoa e agente se distinguem sem texto; andam pelas rotas e trilhas pisando no chão; barra com nome ou classe, nível e cor; equipamento por faixa de nível; entram pela fonte, descansam nela e saem.
2. **As tropas:** sete tipos nossos, um por tipo de commit, distinguíveis por cor **e** por silhueta; ondas de 3, 5 e 7; os quatro esqueletos como tropas adversárias, um por motivo; marcha em formação; encontro com abate claro, sem sangue.
3. **As habilidades:** nove famílias (uma por intenção), três escalas, brilho pela energia; a suprema, de 2 a 4 s, vista do mapa inteiro; as invocações (até 12); a aura da sequência.
4. **As construções vivas:** a torre que atira; a torre adversária que leva dano e cai; a queda do Núcleo; o quartel que solta a onda. Use os estados que o motor oferece; não desenhe a construção de novo.
5. **Os eventos raros:** o Guardião do rio, original, feito de peças por código, sem horror; o mensageiro e os fogos; os gestos; a marca no mapa.
6. **Muitas unidades baratas:** até 200 tropas e 10 heróis no modo leve, dentro do orçamento. Resolva isso primeiro; o acabamento vem depois.
7. **O modo pesado do elenco** e o **movimento reduzido**.
8. **`docs/arena/ELENCO.md`:** o catálogo. Cada unidade e cada efeito, o que significa, de que lance nasce, foto de perto e de longe.

## Regras

- **O elenco só encena lances.** Sem lance, a unidade fica parada com a animação de espera. Nunca invente luta, passeio ou efeito.
- Módulo `public/arena/elenco/index.js` com `instalar(arena)`. Nenhum erro escapa para o motor.
- Só os personagens e as animações que já estão no repositório. Nenhum arquivo de arte novo sem o dono autorizar.
- Nenhum efeito tapa herói ou barra por mais de 1 s. Sem clarão branco: cores saturadas, opacidade até 0,7, sem empilhar brilhos.
- Nada de `Math.random()` sem semente: a reprise tem que repetir igual.
- Nenhum nome, silhueta ou efeito que seja a marca de um personagem ou habilidade de jogo existente.
- Respeite `prefers-reduced-motion`. Nada pisca mais de três vezes por segundo.

## Conferência

Porta **4173**, com a fonte simulada da equipe da partida (`/arena.html?fonte=simulada`). Fotos em `/hd/home/obra/iaorg-apoio/fotos/unidades/r<rodada>/`. A cada rodada fotografe, no mínimo:

- o mapa inteiro com a partida cheia; a rota do meio de perto com um encontro; uma onda de cada tipo saindo do quartel;
- os oito heróis lado a lado (sete classes e o aprendiz), de perto e de longe, coloridos e em tons de cinza;
- a grade das habilidades (família × escala); a suprema de longe e de perto; 1, 3 e 12 invocações;
- a torre levando dano e caindo, em sequência; o Guardião na cova; o mensageiro chegando; os fogos;
- de noite; o modo pesado; e 390×844.

Abra cada foto e critique como o jogador veterano e como o diretor de animação: dá para saber quem é quem? quem está ganhando o encontro? algo flutua, desliza ou atravessa? algum efeito estoura ou tapa? Corrija e fotografe de novo. **Pelo menos cinco rodadas.** Meça chamadas de desenho e triângulos em cada uma.

Faça o teste de leitura (`AR-UNID-032`): dez fotos de momentos, e a resposta de quem não construiu.

## Quem vota: o júri das unidades

Preside o head de Mapa e arte. Modelo: Fable.

| Olho | O que ele julga |
|---|---|
| **Diretor de arte de cenário** (preside) | se o elenco pertence ao mapa: escala, paleta, foco, originalidade |
| **Diretor de animação** | peso, tempo, antecipação e impacto; troca de clipes; nada mecânico |
| **Designer de combate legível** | causa e consequência: quem bateu, quem caiu, por quê |
| **Jogador veterano do gênero** | a leitura de relance: ondas, lados, tipos, quem está ganhando |

Votos cruzados: `desempenho` (`AR-UNID-015`, `AR-UNID-034`), `partida` (`AR-UNID-007`, `AR-UNID-009`, `AR-UNID-011`), `interface` (`AR-UNID-005`, `AR-UNID-030`), `reprise` (`AR-UNID-024`), `acesso` (`AR-UNID-033`) e `acervo` (`AR-UNID-031`).

## Régua do voto

| # | Critério | 10 é | 7 é |
|---|---|---|---|
| 1 | Verdade em cena | com a fonte parada, nada se move além da animação de espera; cada movimento visto tem um lance impresso | alguma unidade passeia, luta ou solta efeito sem lance |
| 2 | Leitura de longe | na foto do mapa inteiro se vê em que rota há onda, onde é o encontro e quem está levando a melhor | as unidades aparecem, mas de longe não dá para separar lados ou tipos |
| 3 | Leitura de perto | de perto se veem a classe, o nível, o tipo da tropa e o gesto; pés no chão; nada atravessa nada | uma unidade flutua ou atravessa, ou duas classes parecem a mesma |
| 4 | Classes e níveis | sete classes e o aprendiz distinguíveis por silhueta e por cor; três faixas de nível reconhecíveis sem ler a barra | só se distinguem pela cor ou pelo texto |
| 5 | Tropas e ondas | em tons de cinza, pelo menos cinco dos sete tipos se distinguem; 3, 5 e 7 se contam; a formação segura na curva | os tipos só diferem na cor; a formação se desfaz |
| 6 | Habilidades e suprema | nove famílias e três escalas que se separam de relance; a suprema se vê do mapa inteiro, sem estourar; nada tapa o herói por mais de 1 s | as famílias se confundem, ou há um estouro em branco |
| 7 | Animação | um clipe certo por estado, sem pose em T; trocas suaves; golpe com peso (preparo, impacto, volta) | os clipes estão certos, mas o movimento é mecânico ou a unidade desliza |
| 8 | Momentos raros | a queda da torre, o Guardião, o mensageiro e a vitória dão vontade de rever; o Guardião é claramente nosso | funcionam, mas são genéricos |
| 9 | Orçamento | 200 tropas e 10 heróis dentro do orçamento do modo leve, com folga; o pesado mostra diferença | no limite, ou com queda de quadros nos picos |
| 10 | Originalidade | nada lembra unidade, criatura ou habilidade de jogo existente | um elemento lembra algo conhecido e precisa ser trocado |
| 11 | Cuidado com quem assiste | movimento reduzido respeitado; nada pisca acima de três vezes por segundo; tipos distinguíveis sem cor | o movimento reduzido só vale para parte dos efeitos |
| 12 | Roteiro | cada herói tem nome, rosto e jeito próprio, e cada animação é a ação nossa que ele faz, no lugar do mapa que corresponde ao trabalho real; a mecânica do gênero é só a consequência no fundo | o herói tem nome, mas uma animação é do gênero sem causa nossa, ou o lugar não bate com o trabalho |

## Resposta final

No formato de [`LEIA.md`](LEIA.md), seção 10. Inclua as medidas com 200 tropas, o resultado do teste de leitura e a lista de estados do motor que você precisou e não achou. O pré-voto é dos quatro papéis, na régua acima.
