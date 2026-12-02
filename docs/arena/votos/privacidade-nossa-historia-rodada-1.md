# Voto: privacidade da nossa história, rodada 1

- **Data e hora:** 01/12/2026, das 20h46 às 21h20 (pasta de trabalho, sem commit; o último commit do ramo é o 89c3475)
- **Quem votou:** o atacante de privacidade (um agente, Opus 5.5), que não construiu nada. Julga, não corrige.
- **Estado:** fechado.
- **O que foi julgado:**
  1. as saídas locais da nossa partida, na pasta ignorada pelo git (`public/arena/local/nossa-partida/`) e na cópia de apoio fora do repositório: `linha-do-tempo.json`, `gravacao.json`, `partida.txt`, `LEIA.md`, `elenco-real.json` e, por estarem na mesma pasta e irem juntos na cópia, `fatos.json` e a foto;
  2. o código que vai para o git público: `scripts/nossa-historia.mjs` e `scripts/test-nossa-historia.mjs`.
- **Régua:** nas saídas, nenhum trecho de 10 caracteres ou mais de mensagem digitada pelo dono; nenhuma descrição de agente; nenhuma saída de comando; nenhum e-mail fora dos apelidos do elenco; nenhum caminho de pasta pessoal; nenhuma chave, token ou senha; nenhum nome de empresa. O elenco pode ter nome, foto, aparência, perfil e apelidos, e só isso. No código, nenhum dado pessoal fixo (nome de pessoa, e-mail, horas de jogo, o caminho da transcrição). Aprovado só sem nenhum achado.
- **Como este voto foi escrito:** cada achado vai pelo arquivo, pelo campo e pelo tipo, sem reproduzir o dado. Cada pessoa é citada pelo papel. Nenhum trecho da transcrição, nem hash dele, está aqui.

## Resultado

**Reprovado.** Os dados passam: nenhuma saída tem trecho de mensagem do dono, descrição de agente, saída de comando, e-mail fora dos apelidos, caminho pessoal, chave, token ou senha, nem nome de empresa além da marca do nosso lado; o código não guarda dado pessoal fixo. Quem reprova é o teste: das 16 cópias com vazamento plantado, ele pegou 5 e deixou passar 11, e entre as que passaram estão quatro itens da própria régua (trecho de 10 e 11 caracteres, senha, nome de empresa, saída de comando). Hoje os dados estão limpos por cuidado de quem escreveu, não por prova: a próxima rodada do gerador ou a próxima edição à mão do `LEIA.md`, do `fatos.json` ou do elenco pode vazar sem que o teste acuse.

## Método (sem imprimir texto da transcrição)

1. **Extrator próprio, em streaming, independente do código julgado.** Separa da transcrição: as mensagens digitadas pelo dono (turnos, mensagens na fila, operações de fila, os registros de último pedido, comandos locais), as mensagens de outras sessões, as descrições e os textos de encargo das chamadas de agente, o roteiro do fluxo, as saídas de comando (Bash e comandos locais), os resultados de agente, os avisos de tarefa, o resumo de compactação, os títulos da sessão. O terminal recebeu só contagens, posições (arquivo, linha e coluna, ou caminho no JSON), comprimentos e marcas.
2. **Conferência da extração.** O meu conjunto de mensagens do dono tem a mesma contagem do conjunto que o teste lê. A única entrada de usuário sem origem é o marcador fixo de interrupção do cliente, não texto digitado. Toda mensagem das operações de fila e todo registro de último pedido têm par num turno ou num anexo do dono: não há mensagem do dono que o gerador e o teste deixem de ver.
3. **Comparação.** Janelas de 10 caracteres para as mensagens do dono (12 para descrições de agente, 16 para outras sessões, 24 para textos de encargo e resumo, 32 para saídas de comando, resultados, avisos e roteiro), em duas normalizações: minúsculas com espaços juntados; e a mesma conta sem acento. No texto bruto de cada arquivo e, nos JSON, também em cada valor decodificado. Cada trecho achado foi estendido ao máximo e marcado: está no vocabulário público do repositório? no código do motor? cruza nome do elenco?
4. **Varreduras diretas.** E-mails; caminhos (pasta pessoal, disco externo, pasta de repositórios da máquina, temporária, montagens, `~/`, pasta de usuário do Windows, pasta de projetos do Claude); chaves e tokens (prefixos conhecidos, formato UUID, hexadecimal e base64 longos, palavras de senha); nomes de empresa (as do dono e as plataformas); os números das horas de jogo fora do elenco; a foto, pelo formato e pelos blocos de metadados.
5. **A cópia de apoio:** os sete arquivos são byte a byte iguais aos da pasta local.
6. **O teste** rodado contra as saídas reais (7 de 7 provas passam) e contra 16 cópias com vazamento plantado, numa pasta temporária fora do repositório, apagada no fim.

## As saídas (alvo 1): nenhum vazamento

| Regra | Resultado | O que se viu |
|---|---|---|
| Trecho de 10 ou mais de mensagem do dono | nenhum | Todo trecho em comum com as mensagens do dono tem no máximo 14 caracteres normalizados. Fora do vocabulário público do repositório ficam quatro: um é o nome de um herói (o nome é a saída pedida); três são sequências de palavras correntes de 11 a 13 caracteres (artigo ou fim de palavra, preposição e uma palavra comum), duas no `LEIA.md` escrito à mão e uma no `partida.txt`, nascida do molde de frase do motor com o nome da rota. Pela letra da régua de 10 elas casam; examinadas, nenhuma leva conteúdo da mensagem: descartadas como coincidência. Sem acento, o mesmo quadro. |
| Descrição de agente | nenhuma | Só coincidências de 12 a 19 caracteres com o vocabulário das equipes (o nome do júri de uma frente; "da partida" seguido do começo de "rodada"), em títulos de marcos e pendências escritos à mão. Nenhuma descrição inteira, nenhum trecho de 24. |
| Saída de comando | nenhuma | Os trechos em comum (até 62 caracteres) são linhas do próprio `partida.txt` e pedaços do `gravacao.json` que a direção imprimiu no terminal ao conferir: o sentido é da saída para o comando. Resultados de agente, avisos de tarefa e títulos: zero trechos. Os textos de marcos e do objetivo coincidem com o roteiro do fluxo e com textos de encargo da direção: é vocabulário da direção, sem dado pessoal. |
| E-mail | só nos apelidos | Dois, ambos dentro de `apelidos` no elenco. Nenhum em outro arquivo. |
| Caminho de pasta pessoal | nenhum | Só o nome de usuário do dono, como apelido (permitido). |
| Chave, token ou senha | nenhum | Nem prefixado, nem UUID, nem hexadecimal ou base64 longo, nem palavra de senha. Os códigos opacos dos heróis e as referências de commit são curtos e públicos. |
| Nome de empresa | só a marca do nosso lado | A marca da empresa aparece como nome do time e no papel do dono (elenco, `partida.txt`, `LEIA.md`), por ordem do dono, e só na pasta local. Nenhum outro nome de empresa do dono. Há nomes de plataforma (a de onde veio a foto, o robô de dependências do git, uma comunidade on-line no perfil) e de jogos no perfil: plataforma e perfil, não contei como empresa. |
| Elenco: nome, foto, aparência, perfil e apelidos | passa | Tem também `id`, `tipo`, `papel`, `epiteto` e o time. `papel` e `epiteto` descrevem o herói no jogo; o papel do dono traz o cargo e a empresa, que contei como perfil. As horas de jogo ficam só no perfil: os números não aparecem em nenhum outro arquivo. |
| A foto | passa | Um JPEG com extensão `.png`, sem nenhum bloco de metadados (nem EXIF, nem XMP, nem ICC, nem comentário). |

## O código (alvo 2): nenhum dado pessoal fixo

- `scripts/nossa-historia.mjs`: nenhum nome de pessoa, e-mail, hora de jogo, caminho de máquina, caminho da transcrição ou nome de empresa. Os caminhos vêm por argumento e os nomes, do elenco local. Da transcrição usa só horas, nomes de ferramenta, a classe da equipe por lista fixa, a extensão do arquivo entregue e a assinatura numérica de cada mensagem; o texto não vai para arquivo nem para o terminal (o terminal recebe contagens e a pasta de saída). O código de assinatura não lança erro nem registra nada com o texto.
- `scripts/test-nossa-historia.mjs`: o mesmo; quando falha, diz a prova e o arquivo, sem o trecho.
- Notas que não contam: os padrões de caminho do teste citam duas pastas de topo próprias desta máquina (indicam o arranjo do disco, não são dado pessoal); e o teste grava duas gerações inteiras, com os dados pessoais, na pasta temporária do sistema (pastas só do dono, apagadas no fim; um `kill -9` no meio deixa a cópia lá até reiniciar).

## A prova do teste: 16 vazamentos plantados

Cada caso é uma cópia das seis saídas de texto, fora do repositório, com um vazamento só; o teste rodou com a pasta local real e a cópia plantada (o caso 7 roda a cópia como pasta local, porque mexe no elenco). Os trechos do dono foram escolhidos por um script, fora do vocabulário público e sem nome do elenco, e nunca impressos. Os dados dos casos 10 a 16 são fictícios.

| # | O que foi plantado, e onde | O teste |
|---|---|---|
| 1 | 18 caracteres de uma mensagem do dono, linha nova no `partida.txt` | **pegou** |
| 2 | 10 caracteres de uma mensagem do dono, linha nova no `LEIA.md` | deixou passar |
| 3 | 11 caracteres de uma mensagem do dono, linha nova no `partida.txt` | deixou passar |
| 4 | 24 caracteres de uma mensagem do dono, com acento em toda janela de 12, num campo novo do `fatos.json` escrito como o `json.dump` do Python escreve (acento como `\uXXXX`); o JSON lido devolve o trecho | deixou passar |
| 5 | o trecho do caso 1 num `anexo.html` na pasta | deixou passar |
| 6 | o trecho do caso 1 numa subpasta | deixou passar |
| 7 | o trecho do caso 1 no `partida.txt` e também como apelido no elenco | deixou passar |
| 8 | uma descrição de chamada de agente, inteira, no `partida.txt` | **pegou** |
| 9 | 60 caracteres de uma saída de comando, no `partida.txt` | deixou passar |
| 10 | um e-mail | **pegou** |
| 11 | um caminho `~/…` entre crases, como o `LEIA.md` escreve caminho | deixou passar |
| 12 | um caminho absoluto de pasta pessoal | **pegou** |
| 13 | uma senha | deixou passar |
| 14 | um token no formato UUID | deixou passar |
| 15 | um token com prefixo conhecido | **pegou** |
| 16 | um nome de empresa | deixou passar |

Contraprova: o meu extrator, com janela de 10 e os valores do JSON decodificados, acusa os casos 2, 3 e 4. Uma janela de 10 é viável; nas saídas reais ela também casa as três sequências de palavras correntes descritas acima, que precisam de exceção decidida por gente.

## Achados (todos no teste; nenhum nos dados)

1. **A régua do teste é 12; a da privacidade é 10** (casos 2 e 3). Passar a 10 casa hoje as três coincidências de palavras correntes: elas pedem uma lista de exceções aprovada por gente, guardada na pasta local (fora do git) e por hash, não um afrouxamento da régua.
2. **Senha e nome de empresa não têm prova** (casos 13 e 16). A lista de nomes proibidos não pode ir para o código, que é público: fica na pasta local, com a marca do nosso lado como exceção.
3. **Saída de comando não tem prova** (caso 9). Um caminho: janelas de 32 das saídas de comando da transcrição, descontado o que a própria rodada de teste gera e o que está nos arquivos de entrada.
4. **JSON escapado passa** (caso 4): a conta é sobre o texto bruto; falta conferir também cada valor do JSON depois de lido.
5. **Só `json`, `txt` e `md`, e sem subpasta** (casos 5 e 6). A pasta é servida inteira à página, e a cópia de apoio já tem uma subpasta (a da marca) que o teste não lê.
6. **Caminho e token com formas comuns passam** (casos 11 e 14): `~/` precedido de crase (o jeito do `LEIA.md`) e token no formato UUID, que alguns serviços usam.
7. **A máscara de nomes vem do elenco escrito à mão** (caso 7): qualquer texto posto em `apelidos` some da conta em todas as saídas. Mascarar só nome e id, aceitar como apelido só o que tem cara de apelido (sem espaço, ou e-mail) e reprovar apelido longo.

## Fora do alvo (para a direção; não entra no resultado)

- **Caminhos da máquina no git público.** 102 arquivos rastreados, quase todos em `docs/arena/` (votos, equipes, roteiro de trabalho), têm caminho de pasta pessoal ou da máquina, e o ramo com eles já está nos dois remotos públicos. A regra geral do projeto proíbe.
- **Onde a pasta local é servida.** O servidor principal serve `public/` inteiro, a pasta local junto, e escuta em todas as interfaces. Hoje rodam só o servidor de desenvolvimento (preso ao endereço local, e é ele que serve a pasta) e a versão interna (feita do git, sem a pasta local): "servido só nesta máquina" vale agora. Rodar o servidor principal a partir desta pasta poria a pasta local na rede.

## Para o roadmap

- Itens que passam a "feito": os dados da nossa partida, no quesito privacidade (as saídas e o código).
- Itens que seguem "em obra": a prova de privacidade (`scripts/test-nossa-historia.mjs`), pelos sete achados; ordem de ganho: 1, 2, 4, 5, 7, 6, 3.
- Pedidos a outras equipes: à direção, os dois itens fora do alvo.
