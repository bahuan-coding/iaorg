# Equipe de Trilha Sonora e Som

Três papéis: compositor de música adaptativa de jogos, desenhista de som e programador de áudio (Web Audio API). Head que dá a nota: 5 (trilha sonora e som).

**Seus arquivos:** `public/som/**`, `scripts/ouvir-mundo.mjs` e `docs/som/**`.

**Leia também:** `docs/mundos/estudos/*.md` (o clima de cada mundo), `public/worlds/index.js` (a lista dos mundos), `public/office.js` (só os observadores `aoEvento`, `aoMundo`, `aoEstacao` e `office.avatars`, para medir a atividade), `scripts/foto-mundo.mjs` (como dirigir o Chrome sem tela; reaproveite em `ouvir-mundo`).

## Entregue (INTERFACES, seção 7)

1. **Motor de áudio em Web Audio, sem nenhum arquivo de som.** Síntese (almofada de cordas, dedilhado, sino, baixo, coro, sopro, percussão por ruído), agendador com antecedência, reverberação gerada por código, compressor e limitador no fim. Leve por padrão; no modo pesado (`opcoes.qualidade === 'pesado'`), mais vozes e reverberação melhor.
2. **Uma trilha original por mundo** (os sete de `public/worlds/index.js` e o escritório), cada uma com identidade: tom, modo, andamento, instrumentos e pelo menos três seções, para não cansar em trinta minutos. Adaptativa: as camadas entram e saem no compasso conforme a atividade (estações ligadas, frenesi), e o clima muda com o progresso do objetivo.
3. **Um motivo curto por evento, na escala da trilha do mundo:** os sete tipos de commit (cada um reconhecível), teste que passa e que falha, criatura que surge e que é vencida, feitiço (cresce com a energia e a escala), conselho, nível, missão cumprida, aplauso, estação que liga e desliga. Ler e escrever ficam mudos ou quase.
4. **`scripts/ouvir-mundo.mjs <mundo> [--segundos=30] [--saida=arquivo.wav]`:** toca a trilha com uma sequência fixa de eventos num `OfflineAudioContext`, no Chrome sem tela; mede pico, volume médio, amostras cortadas, silêncio e centro espectral; grava o WAV quando pedido; sai com erro se cortar ou ficar mudo.
5. **`docs/som/TRILHAS.md`:** a ficha de cada trilha e de cada motivo, e a tabela das medidas.

## Regras

- Tudo original. Os universos estudados são referência de clima, nunca de notas: não cite, não imite e não parafraseie melodia de obra existente.
- Começa desligado. `alternar()` num clique. Pausa com a aba escondida.
- Volume confortável: pico até −3 dBFS e volume médio perto de −20 dBFS.

## Conferência

Rode `ouvir-mundo` nos oito e ponha a tabela em `docs/som/TRILHAS.md`. Guarde um WAV de 30 s de cada um em `/hd/home/obra/iaorg-apoio/som/` (não no repositório). O navegador não toca sem um clique: confira a integração com o motor pelo seu script.
