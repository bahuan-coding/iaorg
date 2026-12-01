# Roteiro: IAORG Mundos

> **O roadmap vivo agora é [`../arena/ROADMAP.md`](../arena/ROADMAP.md).** Este roteiro de dez fases é anterior à direção nova; o que continua valendo, o que mudou e o que morreu está lá.

Escrito em 30/11/2026, na chegada do André ao projeto do Leandro. Este é o plano inteiro: o que já existe, o que está em curso e tudo o que falta para o IAORG virar a referência mundial de "ver o trabalho acontecer".

## A ideia em uma frase

O IAORG já mostra uma empresa de agentes de IA e pessoas trabalhando num escritório 3D. **Mundos** transforma esse escritório num palco: o trabalho real de cada pessoa e de cada agente (commits, testes, entregas, objetivos) vira uma história animada, num universo que a empresa escolhe, que qualquer um entende em um minuto e quer ficar assistindo.

## O que isso precisa ser

1. **Verdadeiro.** Tudo o que se mexe na tela aconteceu de verdade. Nada de animação decorativa.
2. **Legível.** A cor diz o tipo de trabalho, o tamanho diz o tamanho da mudança, o destino diz para onde o trabalho foi. Quem assiste aprende a ler.
3. **De cada pessoa.** O personagem nasce do que a pessoa faz, não do cargo. Quem conserta vira Guardião, quem cria vira Arquimago.
4. **Seguro por construção.** A pessoa decide se aparece. O que é estratégico nunca sai da empresa. A vitrine pública mostra só classe, status e tipo de evento.
5. **Original.** Mundos de gênero, nunca cópia de obra existente. O projeto é público e com licença MIT.
6. **Uma biblioteca, não só um produto.** Qualquer desenvolvedor do mundo aponta para o próprio repositório e vê o próprio time num mundo, sem criar conta.

## Onde estamos (30/11/2026, 20h30)

| Parte | Estado | Onde |
|---|---|---|
| Motor de mundos trocáveis no escritório | **feito e enviado** | `public/office.js`, `public/worlds/` |
| Kit visual (materiais, formas, partículas, efeitos) | **feito e enviado** | `public/worlds/kit.js` |
| Contrato dos mundos, mundo de referência e pedido de direção de arte | **feito e enviado** | `docs/mundos/` |
| Arquétipos pelo tipo de commit | **feito e enviado** | `public/arquetipos.js` |
| Visualizador público: time simulado, reprise de repositório do GitHub, vitrine | **feito e enviado** | `/mundo.html` |
| Câmera automática e demonstração ao vivo sem login | **feito e enviado** | `scripts/foto-mundo.mjs`, `scripts/demo-ao-vivo.mjs` |
| Seis mundos, primeira versão, com estudo escrito | **feito e enviado** | `public/worlds/`, `docs/mundos/estudos/` |
| Biblioteca Arcana | em construção | `public/worlds/biblioteca-arcana.js` |
| Estação ao vivo do Claude Code (plugin 0.2.0, API, testes, simulador) | **feito e enviado**; auditoria em curso | `server/station.js`, `plugins/iaorg/` |
| Vitrine pública e telas de ajuste | **feito e enviado**; auditoria em curso | `server/vitrine.js`, `public/mundos-ui.js` |
| Ponta a ponta com o simulador e três pessoas ao vivo | **conferido** | |
| Prova com uma sessão real do Claude Code | depende do login da linha de comando | |
| Segunda rodada de direção de arte nos seis mundos | a fazer | `docs/mundos/DIRECAO-DE-ARTE.md` |

O ponto exato de retomada está em [`RETOMAR.md`](RETOMAR.md).

---

## Fase 1. Os sete mundos

Um time por universo citado pelo André. Cada time tem três papéis (estudioso do gênero, artista técnico, coreógrafo), entrega um **estudo escrito** e um **mundo completo**, e confere o próprio trabalho por fotos.

| Mundo | Universo estudado | O que o commit vira | Monumento do objetivo |
|---|---|---|---|
| Cidadela de Gelo | Warcraft III: The Frozen Throne | uma carga que sobe a geleira | o farol do norte |
| Biblioteca Arcana | Harry Potter | uma página que voa até o livro | o Grande Tomo, que se enche |
| Catedral das Cinzas | Diablo | uma brasa levada à forja | o sino ou relicário |
| Arena das Três Rotas | Dota | uma onda empurrada por uma rota | o núcleo adversário, cujo escudo cai |
| Ilhas de Artilharia | Gunbound | um disparo em arco, com vento | a ilha-alvo que se constrói |
| Salão da Montanha | O Senhor dos Anéis | uma centelha da forja ao mapa | as fogueiras de sinal nos picos |
| Posto Orbital | StarCraft | uma carga levada por drone | o reator ou o anel orbital |

**Segunda rodada (direção de arte).** Depois da primeira entrega, cada mundo passa por um crítico independente, que não viu o estudo e tenta derrubar o mundo: o que tapa as pessoas, o que não se entende, o que parece genérico, o que lembra demais a obra estudada. O time corrige. Só então o mundo entra na lista.

**Pronto quando:** as três cenas de conferência saem sem erro no console, dentro do orçamento, e uma pessoa de fora descreve certo o que está vendo depois de dois minutos.

## Fase 2. A estação ao vivo

O desenvolvedor liga a estação e o personagem dele passa a trabalhar junto com ele.

- **Time de integração com o Claude Code:** hooks do plugin, redução dos eventos, três níveis de privacidade, comando `/iaorg:estacao`.
- **Time de servidor:** rota de eventos, estado por pessoa, tempos de inatividade, diário de obra.
- **Simulação de verdade:** uma sessão real do Claude Code, num repositório de teste, com commit de verdade, provando a ponta a ponta.
- **Depois do Claude Code:** hook de git puro (para quem não usa o Claude), extensão do VS Code e do Cursor, e eventos do GitHub por webhook (PR aberto, revisão, merge, deploy).

**Pronto quando:** uma pessoa instala o plugin, digita `/iaorg:estacao ligar`, faz um commit e vê o próprio personagem encenar o commit no escritório em menos de dois segundos.

## Fase 3. A vitrine pública e a visão interna

- **Vitrine:** página sem login, retrato saneado por lista do que pode, eventos em tempo real, endereço curto (`/v/<slug>`), modo telão.
- **Visão interna estratégica:** os objetivos da empresa como monumentos com título e progresso; o diário de obra ganha os commits e as entregas das pessoas; cada pessoa vê a própria classe e de onde ela vem.
- **Telas de ajuste:** escolher o mundo do escritório, ligar a vitrine, escolher como os nomes aparecem, escrever o objetivo público; em "Minha mesa", ligar e pausar a própria estação.
- **Auditoria de privacidade:** um time que tenta tirar texto sensível pela vitrine e pela rota de eventos. O teste automático usa uma empresa de mentira cheia de segredos e confere que nenhum aparece.

**Pronto quando:** o dono liga a vitrine em três cliques e a auditoria não consegue extrair nada além de classe, status e tipo de evento.

## Fase 4. Personagens com significado

- **Classe e patente** pelos commits (feito). Próximo: a classe muda ao longo do tempo, e a pessoa vê a própria história ("você foi Arquimago no primeiro trimestre e virou Guardião no segundo").
- **Marcas de feito:** acessórios que só aparecem depois de algo real (o primeiro PR aceito, cem testes escritos, um incidente resolvido de madrugada). Nunca por pontuação inventada.
- **Agentes de IA também:** a classe do agente sai do tipo de tarefa que ele mais conclui.
- **Ficha do personagem:** uma página por pessoa, com a divisão do trabalho por tipo, visível só para ela e para quem ela escolher.
- **Cuidado:** nada de ranking de pessoas. O sistema mostra o que cada um faz, não quem faz mais.

## Fase 5. A linguagem das coreografias

- **Catálogo de coreografias:** cada evento tem uma cena de três tempos, com variações por tipo e por tamanho. Documentado, para os mundos da comunidade seguirem.
- **Eventos coletivos:** deploy em produção (o mundo inteiro reage), incidente (o mundo é atacado e o time defende), revisão de PR (um duelo amistoso), reunião (o conselho se junta), fim de sprint (uma cerimônia).
- **Câmera de diretor:** um modo que segue sozinho o que está acontecendo de mais importante, para telão e para transmissão.
- **Reprise do dia:** o dia da empresa em um minuto, pronto para compartilhar.
- **Som original:** trilha adaptativa e efeitos compostos para o projeto, desligados por padrão.

## Fase 6. Editor de mundos e mundos da comunidade

- **`npx create-iaorg-mundo`:** gera um mundo novo a partir do modelo, com o servidor de desenvolvimento e a câmera.
- **Validador automático:** confere contrato, orçamento, erros de console e a regra de originalidade antes de aceitar um mundo.
- **Galeria:** os mundos da comunidade numa página, com prévia ao vivo.
- **Personalização sem código:** a empresa troca paleta, placas, nome dos lugares e o monumento do objetivo pela tela.
- **Programa de criadores:** destaque mensal para o melhor mundo novo.

## Fase 7. A biblioteca

É aqui que o projeto deixa de ser só um produto e vira algo que todo desenvolvedor instala.

- **`@iaorg/mundos` no npm:** o motor, o kit e os mundos como pacote independente, sem servidor.
- **Componente pronto:** `<iaorg-mundo repo="dono/nome" mundo="biblioteca-arcana">` em qualquer página.
- **Para o README:** uma GitHub Action que gera a animação do repositório (SVG ou GIF) e mantém atualizada. Cada README que usa vira propaganda do projeto.
- **Página de demonstração:** `iaorg.dev/mundo?repo=dono/nome`. Qualquer pessoa cola o próprio repositório e vê o próprio time, sem conta. Já funciona em `/mundo.html?repo=dono/nome`.
- **Selo:** "assista a este repositório ao vivo".

**Meta:** ser o pacote que as pessoas instalam para mostrar o próprio projeto. A medida é a quantidade de READMEs e sites que usam, não só a de downloads.

## Fase 8. Alcance

- **Celular e modo leve:** metade dos triângulos, sem sombras, para qualquer aparelho.
- **Times grandes:** 200 pessoas, com salas por time e um mapa da empresa.
- **Acessibilidade:** movimento reduzido (já respeitado), descrição em texto do que acontece, contraste, teclado.
- **Idiomas:** português, inglês e espanhol.
- **Desempenho:** orçamento por mundo já definido; medir em aparelhos reais e publicar os números.

## Fase 9. Segurança e privacidade

- Modelo de ameaças da estação e da vitrine.
- A pessoa liga por vontade própria, na própria máquina; a empresa não liga por ela.
- Teste automático de vazamento a cada mudança.
- Limites de uso em todas as rotas públicas.
- Texto claro de privacidade para quem liga a estação e para quem assiste.

## Fase 10. Lançamento mundial

- Documentação em inglês, com o guia "do zero ao meu time num mundo em cinco minutos".
- Demonstração ao vivo com repositórios conhecidos de código aberto.
- Vídeo de um minuto.
- Lançamento coordenado: página do projeto, Hacker News, Product Hunt, comunidades de desenvolvedores do Brasil.
- Versão pública do escritório da própria empresa, como prova.

---

## Os times de especialistas

| Time | Missão | Entrega |
|---|---|---|
| Sete times de mundo | estudar um universo e construir um mundo original no gênero | estudo + mundo |
| Direção de arte | criticar cada mundo de fora, sem ter lido o estudo | parecer + correções |
| Integração com o Claude Code | hooks, plugin, níveis de privacidade | estação ao vivo |
| Servidor e tempo real | rotas, estado, eventos | API da estação e da vitrine |
| Privacidade e segurança | tentar vazar, tentar abusar | auditoria + testes |
| Personagens | classe, patente, marcas de feito | arquétipos, ficha |
| Coreografia | a linguagem das cenas | catálogo de coreografias |
| Biblioteca e distribuição | pacote, componente, Action do README | `@iaorg/mundos` |
| Desempenho | celular, times grandes | modo leve, medições |
| Lançamento | documentação, demonstração, vídeo | lançamento |

Cada time segue a mesma regra de qualidade: faz, um auditor independente tenta refutar, corrige.

## Decisões que são do André e do Leandro

1. **Nome público da biblioteca.** `@iaorg/mundos` é a proposta.
2. **Qual mundo abre a vitrine da empresa.**
3. **Como os nomes aparecem na vitrine:** classe (padrão) ou primeiro nome.
4. **Se a estação ao vivo entra no plugin atual** ou num plugin separado.
5. **Quando abrir o Pull Request** do ramo `feat/mundos-e-estacao-ao-vivo` para a `main`.

## Os próximos sete dias, em ordem

1. Receber os sete mundos, conferir as fotos, gravar e enviar.
2. Rodar a segunda rodada de direção de arte nos sete.
3. Construir a estação ao vivo (plugin e servidor) e simular com uma sessão real do Claude Code.
4. Construir a vitrine pública e as telas de ajuste.
5. Auditoria de privacidade e correções.
6. Ligar tudo no escritório interno e gravar a demonstração.
7. Abrir o Pull Request para o Leandro, com as fotos e o vídeo.
