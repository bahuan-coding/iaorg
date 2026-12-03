# Quanto custa manter no ar

Estimativa grosseira, por mês, em três versões. Os preços foram lidos nas páginas oficiais em 30/11/2026. O que não deu para confirmar está marcado.

## O que não custa nada, em nenhuma versão

- **Arte e música:** os mundos e as trilhas são gerados por código. Não há licença de arte, de som nem de fonte.
- **O site público:** é estático. A Arena roda no navegador de quem visita; só o ao vivo usa uma função da hospedagem.
- **Construir:** o trabalho com o Claude usa a cota do plano, não entra nesta conta.
- **Os agentes de IA do próprio IAORG** (CEO, CTO, marketing…) ficam em modo simulado, que custa zero. Se forem ligados com a API do Claude, o gasto é à parte e depende só do uso.

## As três versões

| | 1. Enxuta | 2. Sempre no ar para o time | 3. Aberta ao mundo |
|---|---|---|---|
| **Para quem** | você, hoje | você e o time, todo dia | lançamento público, muita gente assistindo |
| **Site público** | Netlify, no plano que a conta já paga | igual | Cloudflare Pages (arquivos estáticos sem cobrança de tráfego) |
| **Ponte da vitrine ao vivo** | função do Netlify ou Cloudflare Workers gratuito (100 mil chamadas por dia) | igual | Cloudflare Workers pago, com tempo real para milhares de pessoas |
| **Versão interna, com login** | no seu notebook, em Docker | servidor pequeno de 4 GB, ligado 24 horas | servidor de 8 GB |
| **Quem alcança a interna** | só você, e só com o notebook ligado | o time, atrás do Cloudflare Access (gratuito até 50 pessoas) | igual |
| **Endereço** | subdomínio de um domínio seu | igual | domínio próprio |
| **Custo por mês** | **US$ 0 a 1** | **US$ 7 a 20** | **US$ 20 a 45** |

## De onde saem os números

**Versão 1.** Nada novo é contratado. O único gasto possível é um domínio novo, perto de US$ 10 a 14 por ano. É como está hoje: o site público em `https://iaorg-mundos.netlify.app` e a interna em Docker nesta máquina.

**Versão 2.** O custo é o servidor da versão interna (aplicativo, Keycloak e Postgres, perto de 1,4 GB de memória):
- Hetzner, servidor de 4 GB: € 5,99 a 6,49 por mês nos planos econômicos (a página dizia "indisponível no momento"); € 16,99 a 19,99 no plano comum, que estava disponível;
- ou Railway, onde a conta já existe: US$ 10 por GB de memória e US$ 20 por vCPU, o que dá perto de US$ 20 por mês para este tamanho.

**Versão 3.** Cloudflare Workers pago, US$ 5 por mês, com 10 milhões de chamadas incluídas e US$ 0,30 por milhão a mais; servidor de 8 GB, € 8,99 a 10,99 no plano econômico ou € 30,49 no comum; domínio, perto de US$ 1 por mês. O que mais pesa numa página que viraliza é o tráfego: a Arena montada baixa 9,7 MB na primeira visita (medido em 03/12/2026 na montagem local, com a compressão que a hospedagem faz; a meta do modo leve é 2,5 MB). No Cloudflare Pages esse tráfego não é cobrado; no Netlify novo, por créditos, 100 mil visitas custariam dezenas de dólares.

## O que falta confirmar

Os três pontos, revistos em 03/12/2026:

- **Confirmado:** o plano antigo do Netlify desta conta, lido na própria conta (só leitura). É o Pro, no modelo antigo, não o novo por créditos. Inclui por mês 1 TB de tráfego, 125 mil chamadas de função e 25 mil minutos de montagem, além da proteção por senha de site. O preço do excedente não foi lido.
- **Ainda aberto:** os planos econômicos da Hetzner. A página continua com "Currently not available" no plano Cost-Optimized (a partir de € 5,99, sem imposto). O Regular Performance está disponível, a partir de € 5,49.
- **Ainda aberto:** o preço de custo do domínio na Cloudflare. A página só diz "at cost", e o valor aparece só no painel. Se o endereço for um subdomínio de um domínio que o dono já tem, esse custo não existe.

## Custo por mil espectadores (medido em 03/12/2026)

- **Melhores momentos (a página de hoje, se abrir):** cada primeira visita baixa 9,7 MB, então mil primeiras visitas dão 9,7 GB, perto de 1% do tráfego do mês. A volta de quem já visitou quase não baixa nada, porque os arquivos com a marca do conteúdo no nome ficam no cache do navegador. Fonte: a prova de rede da montagem local.
- **Ao vivo:**
  - Quem assiste pede o retrato a cada 2,5 s, mas a borda da hospedagem guarda a resposta por 2 s: no teste da ponte, mil espectadores por 10 s custaram 8 chamadas de função, o mesmo que um.
  - Quem gasta chamada é o publicador da interna: um envio a cada 2 s no máximo, só enquanto alguém trabalha, com teto de 3000 por dia (`PONTE_ENVIOS_POR_DIA`). Isso dá até 90 mil por mês, dentro das 125 mil incluídas.
  - O tráfego do ao vivo é a resposta pequena do retrato e dos eventos, que ainda não foi medida na hospedagem.
- **Teto e alarme:** a proposta está em `docs/arena/OPERACAO.md`, seção 5. Ligar e testar o alarme é com a direção e o dono.

## Recomendação

Ficar na **versão 1** até o time querer entrar. Passar para a **versão 2** quando outras pessoas do time conectarem as próprias estações: é ali que o jogo passa a ter grupo. A **versão 3** só faz sentido no lançamento público.
