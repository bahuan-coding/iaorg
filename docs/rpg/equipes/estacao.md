# Equipe da Estação

Três papéis: engenheiro de plugins do Claude Code, engenheiro de servidor Node e engenheiro de privacidade. Head que dá a nota: 9 (privacidade e segurança).

**Seus arquivos:** os da linha "Estação" em INTERFACES (seção 1).

**Leia também:** `docs/mundos/SEU-JEITO.md`, `docs/estacao/CONTRATO.md`, `plugins/iaorg/hooks/estacao.mjs`, `server/station.js`, `server/vitrine.js` e os testes `scripts/test-station.mjs` e `scripts/test-vitrine.mjs`.

## Entregue

1. **`public/assinatura.js`:** a função pura `assinaturaDoPedido(texto, { rajada })`, que serve no navegador e no Node, com os dicionários de intenção, foco, intensidade e escala, e o dicionário público de runas (cerca de 150 palavras genéricas em português, com e sem acento).
2. **`plugins/iaorg/hooks/estacao.mjs`:** uma cópia da função, conferida por teste de paridade; o `pedido` leva a `assinatura` conforme o nível; a `rajada` é contada no estado local de uso; o `agente` leva `paralelo`; o comando `--gesto=<nome>`. A skill `/iaorg:estacao` ganha o gesto.
3. **`server/station.js`:** valida `assinatura`, `paralelo` e `gesto` por lista do que pode e repassa ao escritório; limita as entradas de commit no diário por pessoa, para ninguém lotar o diário.
4. **`server/vitrine.js`:**
   - repassa `energia`, `escala`, `intencao`, `rajada` e `paralelo`, e nunca `foco` nem `runas`;
   - `agentes[].nivel` no retrato e o aviso de nível (INTERFACES, seção 5);
   - a torcida (INTERFACES, seção 10): `POST /api/vitrine/:slug/aplauso`, anônimo, sem corpo, um a cada 5 s por IP, teto por empresa, total guardado; exporta `receberAplausos(store, n)`, que a ponte usa.
5. **`public/app.js`:** só `case 'aplauso'` (`office.aplauso?.(msg.n)`) e `case 'rpg'` (`office.evento(msg.id, { tipo: 'nivel', nivel: msg.nivel, titulo: msg.titulo })`).
6. **Testes:** `scripts/test-assinatura.mjs` (novo), `scripts/test-station.mjs` e `scripts/test-vitrine.mjs`. `scripts/demo-ao-vivo.mjs`: as três pessoas mandam pedidos com assinatura, subagentes e gestos, e um espectador simulado aplaude.

## Privacidade é o que mais importa

- O texto do pedido nunca sai da máquina. As `runas` só têm palavras do dicionário.
- No nível `presenca`, nenhuma assinatura. No nível `atividade`, a assinatura sem `foco` e sem `runas`. No nível `detalhe`, completa, e só dentro da empresa.
- Teste com pedidos sintéticos cheios de nomes de clientes, valores, e-mails, chaves e caminhos, e confira que nada disso aparece no que sai.

## Conferência

Os três testes, os testes antigos, `claude plugin validate plugins/iaorg` (binário em `/home/bahuan/.config/Claude/claude-code/2.1.330/d53a3f9aab93/claude`) e `node scripts/demo-ao-vivo.mjs --porta=3120 --foto=/hd/home/obra/iaorg-apoio/fotos/estacao/vitrine.png`.
