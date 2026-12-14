// A partida em texto: a frase descritiva de cada lance, para a simulação, os testes e quem lê uma gravação. Pura.
// A voz do narrador é da equipe de história; isto é só o texto de conferência. O herói é chamado pelo nome (o dono do
// produto, 01/12/2026: o nome vem sempre primeiro, e a classe nunca fica no lugar dele). A classe é um atributo, que a
// ficha do herói mostra, e aparece pelo título (public/arquetipos.js: "Baluarte" para `guardiao`), nunca pelo id,
// para não colidir com o Guardião do rio.
import { ARQUETIPOS, APRENDIZ } from '../../arquetipos.js';
import { TROPAS, FAMILIAS } from './regras.js';

const TITULOS = Object.fromEntries([...Object.values(ARQUETIPOS), APRENDIZ].map((a) => [a.id, a.titulo]));
/** O título da classe a partir do id do lance (`guardiao` → "Baluarte"). */
export const tituloDaClasse = (id) => TITULOS[id] || 'Aprendiz';

const ROTA = { cima: 'rota de cima', meio: 'rota do meio', baixo: 'rota de baixo', nucleo: 'Núcleo' };
const TAM = { p: 'pequena', m: 'média', g: 'grande' };
const ESCALA = { pequena: 'pequena', media: 'média', epica: 'épica' };
const FECHADO = { incidente: 'incidente fechado', auditoria: 'auditoria fechada' };
const MOTIVO = { teste: 'teste que falhou', ci: 'CI vermelho', trava: 'tarefa travada' };
const RESOLVIDO = { teste: 'o teste voltou a passar', ci: 'o CI ficou verde', trava: 'a tarefa destravou' };
const FASE_PR = { aberto: 'o cerco começa (PR aberto)', revisao: 'as escadas sobem (PR em revisão)', aprovado: 'a muralha cede (PR aprovado)', mesclado: 'o cerco entra: ondas entregues (PR mesclado)', fechado: 'o cerco recua sem dano (PR fechado sem mesclar)' };
const ONDE = { rota: (l) => `descansa onde está, na ${ROTA[l.rota]}`, fonte: () => 'volta à fonte para descansar', praca: () => 'descansa na praça da base' };
const torre = (id) => { const m = /^eles-(cima|meio|baixo|nucleo)-(\w)$/.exec(id || ''); if (!m) return id; return m[1] === 'nucleo' ? `a torre ${m[2] === 'a' ? 'esquerda' : 'direita'} do Núcleo deles` : `a torre ${{ 1: 'de fora', 2: 'do meio', 3: 'de dentro' }[m[2]]} deles na ${ROTA[m[1]]}`; };

const busca = (fonte, id) => (typeof fonte === 'function' ? fonte(id) : fonte && typeof fonte === 'object' && Object.prototype.hasOwnProperty.call(fonte, id) ? fonte[id] : null);
const texto = (v) => (typeof v === 'string' && v.trim() ? v.trim() : null);

/**
 * Como quem assiste chama o herói. `opcoes` = { nome, heroiTitulo }, cada um um mapa { código: texto } ou uma
 * função (código) → texto. Com o nome: só o nome, sempre ("Ana", nunca "Ana (Baluarte)"); sem nome e com o título:
 * "Baluarte"; sem nenhum dos dois: o código, como antes. Com nome ou título, o código nunca aparece.
 * `comTitulo` fica na assinatura por compatibilidade: com o nome, ele não muda nada.
 */
export function nomeDoHeroi(id, opcoes, comTitulo = true) {
  void comTitulo;
  if (id == null) return '';
  const nome = texto(busca(opcoes?.nome, id)), titulo = texto(busca(opcoes?.heroiTitulo, id));
  return nome || titulo || String(id);
}

/** Vários heróis numa frase: "Ana, Davi e Eva" (o lance que junta heróis, na versão 4). */
export function nomesDosHerois(ids, opcoes) {
  const n = (Array.isArray(ids) ? ids : []).map((id) => nomeDoHeroi(id, opcoes));
  return n.length <= 1 ? n.join('') : `${n.slice(0, -1).join(', ')} e ${n.at(-1)}`;
}

/**
 * As opções de nome de uma gravação: o nome de exibição de `config.herois[].nome` e o título da classe atual,
 * lido do retrato (um retrato ou uma função que devolve o retrato de agora; a classe muda na partida).
 */
export function nomesDaGravacao(g, retratoAgora) {
  // o elenco real (rodada 5): o nome, o papel e o epíteto de `config.herois[]`, quando vêm
  const nome = {}, papel = {}, epiteto = {};
  for (const h of Array.isArray(g?.config?.herois) ? g.config.herois : []) {
    if (!h || h.quem == null) continue;
    if (texto(h.nome)) nome[String(h.quem)] = texto(h.nome);
    if (texto(h.papel)) papel[String(h.quem)] = texto(h.papel);
    if (texto(h.epiteto)) epiteto[String(h.quem)] = texto(h.epiteto);
  }
  const heroiTitulo = (id) => {
    const r = typeof retratoAgora === 'function' ? retratoAgora() : retratoAgora;
    const h = r && Array.isArray(r.herois) ? r.herois.find((x) => x.id === id) : null;
    // (com o roteiro da empresa o retrato não traz a classe de jogo: sem ela, nenhum título no lugar do nome)
    return h && h.classe != null ? tituloDaClasse(h.classe) : null;
  };
  return { nome, heroiTitulo, papel, epiteto };
}

/**
 * A frase de um lance. `opcoes` (opcional) dá o nome de exibição de cada herói e, do elenco real, o papel e o
 * epíteto (`nomesDaGravacao`); sem nome, o título da classe ou o código. A frase chama o herói pelo nome; a classe
 * só aparece quando o lance é sobre ela (a entrada e a troca de classe), como atributo, nunca no lugar do nome.
 */
export function frase(l, opcoes) {
  // versão 4: o eco do gênero do mesmo fato que uma ação nossa já contou sai ao fundo
  if (l && l.fundo) { const { fundo, ...resto } = l; void fundo; return `ao fundo: ${frase(resto, opcoes)}`; }
  const q = () => nomeDoHeroi(l.heroi, opcoes);
  const h = l.heroi ? ` [${q()}]` : '';
  // o lance que junta vários heróis (versão 4): "Ana, Davi e Eva", ou o nome do único
  const varios = Array.isArray(l.herois) && l.herois.length > 1;
  const todos = () => (varios ? nomesDosHerois(l.herois, opcoes) : q());
  const v = (um, muitos) => (varios ? muitos : um);
  switch (l.tipo) {
    case 'heroi_entra': {
      const ep = texto(busca(opcoes?.epiteto, l.heroi)), papel = texto(busca(opcoes?.papel, l.heroi));
      // (versão 4, versão pública: o lance não traz o nível, que fica por dentro; com o roteiro da empresa, nem a classe de jogo)
      const ficha = [l.classe != null ? `classe ${tituloDaClasse(l.classe)}` : null, l.nivel != null ? `nível ${l.nivel}` : null, l.agente ? 'agente de IA' : null].filter(Boolean);
      return `${q()}${ep ? `, ${ep},` : ''} entra na arena na ${ROTA[l.rota]}${papel ? ` (${papel})` : ''}${ficha.length ? `: ${ficha.join(', ')}` : ''}`;
    }
    case 'heroi_sai': return `${q()} volta à fonte e sai da arena`;
    case 'heroi_descansa': return varios ? `${todos()} descansam onde estão` : `${q()} ${(ONDE[l.onde] || ONDE.fonte)(l)}`;
    case 'heroi_trabalha': return l.modo === 'guardiao' ? `${q()} sai da ${ROTA[l.rota]} e vai à cova do Guardião, ${l.cova === 'eles' ? 'do lado deles' : 'do nosso lado'}`
      : varios ? `${todos()} trabalham nas suas rotas` : `${q()} trabalha na ${ROTA[l.rota]} (${l.modo})`;
    case 'trabalho_longo': return `${q()} sustenta a ${FAMILIAS[l.familia]} na ${ROTA[l.rota]}: o pedido segue em andamento há ${l.minutos} min`;
    case 'reuniao': return `${q()} vai à praça da base (reunião)`;
    case 'classe': return `${q()} passa à classe ${tituloDaClasse(l.classe)}`;
    case 'nivel': return `${q()} sobe ao nível ${l.nivel}`;
    case 'item': return `${todos()} ${v('ganha', 'ganham')} o item ${l.item}`;
    case 'onda_sai': return `${TROPAS[l.tropa]} (${TAM[l.tamanho]}, ${l.n} tropas${l.commits > 1 ? `, ${l.commits} commits` : ''}) sai do quartel da ${ROTA[l.rota]}${h}`;
    case 'onda_cruza': if (l.onda != null) return `${l.ondas > 1 ? `${l.ondas} ondas cruzam` : 'a onda cruza'} o rio na ${ROTA[l.rota]} (${l.commits} commit(s), liberada pelo push${l.deduzido ? ' deduzido pela fonte' : ''})${h}`;
      return `push${l.deduzido ? ' (deduzido pela fonte)' : ''}: ${l.ondas} onda(s) (${l.commits} commit(s)) cruzam o rio na ${ROTA[l.rota]}${h}`;
    case 'onda_chega': if (l.entregue) return `${TROPAS[l.tropa]} chega à torre da ${ROTA[l.rota]} e é entregue (o Pull Request já foi mesclado)`;
      return `${l.ondas > 1 ? `${l.ondas} ondas chegam` : `${TROPAS[l.tropa]} chega`} ao cerco da ${ROTA[l.rota]}${l.engrossa ? `: o cerco engrossa (${l.cerco} ondas${l.tropas ? `, ${l.tropas} tropas` : ''})` : `: ${l.cerco} onda(s) no cerco`}`;
    case 'onda_recua': return `commit desfeito: a onda recua na ${ROTA[l.rota]}${l.de === 'cerco' ? ' (saiu do cerco)' : l.de === 'quartel' ? ` (saiu da onda que se formava no quartel${l.commits ? '' : ', que não sai mais'})` : ''}${h}`;
    case 'cerco': return `${ROTA[l.rota]}: ${FASE_PR[l.fase]}${l.ondas ? `, ${l.ondas} onda(s) no cerco${l.commits ? ` (${l.commits} commits)` : ''}` : ''}${l.aCaminho ? `, ${l.aCaminho} onda(s) a caminho, entregues ao chegar` : ''}${h}`;
    // versão 4 (ROTEIRO.md, 1.18): a guarda do júri que refez não luta: para na travessia, e só o júri que passa a desfaz
    case 'adversarias_surgem': if (l.guarda) return `o júri pede para refazer: tropas de guarda (força ${l.forca}) saem do outro lado e param na travessia do rio da ${ROTA[l.rota]}; as ondas param ali, do nosso lado, e ninguém luta`;
      return `${l.reforco ? 'reforço' : 'tropas adversárias'} na ${ROTA[l.rota]}: ${MOTIVO[l.motivo]}, força ${l.forca}`;
    case 'adversarias_abatidas': if (l.guarda) return `o júri passa: as tropas de guarda se desfazem na travessia da ${ROTA[l.rota]}, e o trabalho acumulado do nosso lado cruza o rio`;
      return `${l.por === 'torre' ? 'a torre abate' : `${q()} abate`} ${l.n} tropas adversárias na ${ROTA[l.rota]} (${RESOLVIDO[l.motivo]})${l.pressao === 0 ? '; a pressão sai da rota' : l.pressao ? `; a pressão cai para ${l.pressao}` : ''}`;
    case 'pressao': return l.nivel ? `a nossa torre de fora da ${ROTA[l.rota]} sob pressão ${l.nivel} (falha aberta há tempo)` : `a pressão sai da ${ROTA[l.rota]}`;
    case 'habilidade': return `${q()} usa ${FAMILIAS[l.familia]} (${ESCALA[l.escala] || l.escala}, energia ${l.energia})`;
    case 'suprema': return `${q()} solta a SUPREMA: ${FAMILIAS[l.familia]}`;
    case 'invocacao': return l.n ? `${q()} invoca ${l.n} aliado(s)` : `os aliados de ${q()} se desfazem`;
    case 'sequencia': return `${q()}: ${l.de === 'pedidos' ? 'a aura' : 'a sequência de commits'} ${l.fase === 'abre' ? 'começa' : l.fase === 'cresce' ? 'cresce' : 'termina'} (${l.n})`;
    // versão 4 (`queda: aprovacao`): o marco só finca a pedra; quem derruba a torre por um fio é a aprovação
    case 'torre_dano': return l.vida <= 0.1 + 1e-9 ? `${torre(l.torre)} fica por um fio (10%): ${l.queda === 'aprovacao' ? 'só a aprovação a derruba' : 'só o marco a derruba'}` : `${torre(l.torre)} racha: vida ${Math.round(l.vida * 100)}%`;
    case 'torre_cai': return `CAI ${torre(l.torre).toUpperCase()}`;
    case 'nucleo_cai': return 'O NÚCLEO ADVERSÁRIO CAI';
    case 'partida_fim': return `fim da partida: ${l.resultado}`;
    case 'guardiao_surge': if (l.espera) return `um Guardião espera a vez no rio (${l.motivo}): as duas covas estão ocupadas`;
      return `o Guardião surge na cova ${l.cova === 'nos' ? 'do nosso lado' : 'do lado deles'} (${l.motivo})`;
    case 'guardiao_vencido': if (l.espera) return `o Guardião que esperava a vez se recolhe antes de surgir (${FECHADO[l.motivo] || l.motivo})`;
      // versão 4 (`naArena`): com herói na arena e ninguém na cova, a frase diz isso, e não "sem herói na arena"
      if (!l.herois && l.naArena) return `o Guardião se recolhe à cova (${FECHADO[l.motivo] || l.motivo}): ninguém foi à cova, ${l.naArena} herói(s) na arena`;
      return l.herois ? `o Guardião é vencido (${l.motivo}), ${l.herois} herói(s) na cova` : `o Guardião se recolhe à cova (${FECHADO[l.motivo] || l.motivo}, sem herói na arena)`;
    case 'mensageiro': return l.volta ? 'o mensageiro volta (publicação desfeita)' : l.ok ? 'o mensageiro chega à base: fogos (publicação no ar)' : 'o mensageiro chega sem fogos (publicação falhou)';
    case 'mana': return `mana do time: ${l.faixa}${l.fracao != null ? ` (${Math.round(l.fracao * 100)}%)` : ''}`;
    case 'pausa': return l.fase === 'abre' ? 'a empresa pausa: os heróis descansam onde estão' : 'a verba volta: a partida segue';
    case 'dia': return l.inicio ? 'é dia no mapa' : 'amanhece no mapa';
    case 'noite': return l.inicio ? 'é noite no mapa' : 'anoitece no mapa';
    case 'gesto': return `${q()} faz o gesto: ${l.gesto}`;
    case 'aplauso': return `a torcida aplaude (${l.n})`;
    case 'marca': return 'alguém marca um ponto no mapa';
    case 'chamado': return `${q()} chama o time`;
    case 'acao': return fraseDaAcao(l, opcoes);
    case 'marco': return fraseDoMarco(l);
    default: return JSON.stringify(l);
  }
}

/** Versão 4: o marco fincado (ROTEIRO.md, 1.18). A pedra numerada ao pé da torre; a torre fica de pé. */
export function fraseDoMarco(l) {
  const ts = Array.isArray(l.torres) ? l.torres : [], ps = Array.isArray(l.pedras) ? l.pedras : [];
  const m = l.marcos ? ` ${l.cumpridos} de ${l.marcos}` : '';
  const um = ts.length === 1;
  const f = um ? `Marco${m}: pedra ${ps[0]} de ${l.de} fincada ao pé da ${String(torre(ts[0])).replace(/^a /, '')}`
    : `Marco${m}: pedras ${ps[0]} a ${ps.at(-1)} de ${l.de} fincadas ao pé de ${ts.length} torres, de fora para dentro`;
  // conserto da rodada 7 (`vitoria`): as pedras da vitória não esperam a aprovação; as torres caem com ela, uma a uma
  if (l.vitoria) return `${f}${l.primeira ? '. Marco: obra com prova' : ''}; com a vitória, ${um ? 'a torre cai' : 'as torres caem uma a uma'}, e o Núcleo por último`;
  return l.primeira ? `${f}. Marco: obra com prova. A torre espera a aprovação` : `${f}; ${um ? 'a torre espera' : 'as torres esperam'} a aprovação`;
}

// ---------------- as nossas ações (direção de 01/12/2026, 21h20) ----------------
// A frase de cada ação: seca, quem faz primeiro (o nome da configuração; sem ele, o papel: "O dono", "A direção"; o
// código opaco nunca aparece no lugar do nome). Na primeira vez de cada tipo (o lance traz `primeira: true`), a frase
// ganha a linha que explica o que a empresa está fazendo. Só o tipo, a força e o resultado: conteúdo nunca.

/** A linha que explica cada ação, na primeira vez que ela aparece. */
export const EXPLICA = Object.freeze({
  ordem: 'O dono manda pelo celular, muitas vezes por voz; a direção transforma a ordem em trabalho',
  reacao: 'O dono vê cada entrega e responde: aprova, reprova ou pede mais',
  plano: 'Antes de começar, a direção divide a ordem em passos',
  convocacao: 'Cada parte do trabalho vai para uma equipe de agentes especialistas, um papel por agente',
  equipe_volta: 'A equipe volta com o resultado e a nota que ela mesma se dá',
  juri: 'Um júri que não construiu nada vota de 0 a 10; passa com mediana 9,5 e nenhum voto abaixo de 9',
  captura: 'As fotos da tela saem uma por vez, em fila, para a máquina aguentar',
  medida: 'Cada quadro é medido com número, ao lado da referência',
  teste: 'Antes de gravar, as baterias de teste rodam; o que falha volta',
  envio_git: 'O que fica pronto é gravado no git e enviado aos remotos',
  energia: 'O trabalho gasta uma janela de 5 horas e uma cota semanal; quando a cota pede, o ritmo segura',
  troca_de_conta: 'Quando a cota de uma conta acaba, o dono passa o trabalho para outra',
  entrega: 'O resultado vai para o dono ver, onde ele estiver',
  recado: 'As frentes trabalham em chats separados e se falam por recado; um chat geral ordena a fila',
  portao: 'Nada vai a público antes de o dono abrir o portão',
  interacao_negocio: 'Cliente, fornecedor e operadora chegam como carta; a equipe especialista responde, e nada sai sem o OK do dono',
});
/** A linha que explica a ação do tipo (ou null). */
export const explicacaoDaAcao = (tipo) => (Object.prototype.hasOwnProperty.call(EXPLICA, tipo) ? EXPLICA[tipo] : null);

/** Quem faz, quando o envelope não traz `quem` ou a configuração não dá o nome. */
const QUEM_PADRAO = { ordem: 'O dono', reacao: 'O dono', troca_de_conta: 'O dono', portao: 'O dono', plano: 'A direção', convocacao: 'A direção', envio_git: 'A direção', entrega: 'A direção', interacao_negocio: 'A direção' };
/** Versão 4: o papel de quem age (o `por` do lance). `heroi` e `time` não têm papel: o nome, a classe ou "alguém do time". */
const PAPEL_TEXTO = { dono: 'O dono', direcao: 'A direção', convocadora: 'A convocadora', equipe: 'A equipe', juri: 'O júri', drone: 'O drone de captura', regua: 'A régua', campo: 'O campo de provas', energia: 'A energia', arauto: 'O arauto' };
const num = (x) => String(x).replace('.', ',');
const pct = (x) => (typeof x === 'number' ? `${Math.round(x * 100)}%` : x); // na versão pública a energia já vem em faixa
const OFICIO = { codigo: 'código', roteiro: 'roteiro', documento: 'documento', fotos: 'fotos', medida: 'medida', som: 'som', dados: 'dados', outro: 'outro ofício' };
const FORMATO = { video: 'vídeo', imagem: 'imagem', documento: 'documento', pagina: 'página', arquivo: 'arquivo', audio: 'áudio' };
const MOTIVO_CONTA = { cota_semanal: 'a cota da semana acabou', janela: 'a janela de 5 horas acabou', modelo: 'o modelo acabou nesta conta' };
const LADO = { cliente: ['um cliente', 'ao cliente', 'do cliente', 'o cliente'], fornecedor: ['um fornecedor', 'ao fornecedor', 'do fornecedor', 'o fornecedor'], operadora: ['uma operadora', 'à operadora', 'da operadora', 'a operadora'],
  parceiro: ['um parceiro', 'ao parceiro', 'do parceiro', 'o parceiro'], outro: ['alguém de fora', 'a quem é de fora', 'de alguém de fora', 'quem é de fora'], orgao: ['um órgão público', 'ao órgão público', 'do órgão público', 'o órgão público'] };
/** Versão 4: a consequência da aprovação no lance (a torre de pedra que cai, ou nenhuma pedra de pé). */
const QUEDA = (l) => (l.torre ? `; cai ${torre(l.torre)}` : l.semPedra ? '; nenhuma pedra de marco de pé: nenhuma torre cai' : '');

/** Versão 4 (conserto): a frase das ações do mesmo tipo que saíram juntas no fim do minuto: quantas, e o que todas têm em comum. */
function fraseJunta(l, Quem, na) {
  const n = l.n;
  const vezes = (k) => `${k} ${k > 1 ? 'vezes' : 'vez'}`;
  const commits = (k) => (k ? ` (${k} commit${k > 1 ? 's' : ''})` : '');
  switch (l.acao) {
    // conserto da rodada 8: as fases diferentes, cada uma com a sua conta (`fases`), e não "fotografa a tela n vezes"
    case 'captura': {
      if (l.fase === 'fila') return `${n} capturas esperam a vez${na}`;
      if (l.fase === 'pronta') return `${n} capturas prontas${na}`;
      const f = l.fases && typeof l.fases === 'object' ? l.fases : null;
      if (f) return `Captura: ${[f.fila ? `${f.fila} ${f.fila > 1 ? 'esperam' : 'espera'} a vez` : null, f.tira ? `o drone fotografa a tela ${vezes(f.tira)}` : null, f.pronta ? `${f.pronta} ${f.pronta > 1 ? 'prontas' : 'pronta'}` : null].filter(Boolean).join('; ')}${na}`;
      return `Captura: o drone fotografa a tela ${n} vezes${na}`;
    }
    case 'medida': return `Régua: ${n} medidas${l.metrica ? ` (${l.metrica})` : ''}${na}`;
    case 'teste': return `Testes: ${n} baterias${l.bateria ? ` (${l.bateria})` : ''}, ${l.passou ?? 0} passam, ${l.falhou ?? 0} falham${na}`;
    // conserto da rodada 8: o envio que falhou diz que falhou (`ok: false` em todos, ou `falharam` em parte deles)
    case 'envio_git':
      if (l.ok === false) return `${Quem} tenta enviar ao git ${vezes(n)}: os envios falham${na}`;
      if (l.falharam > 0) return `${Quem} tenta enviar ao git ${vezes(n)}: ${n - l.falharam} ${n - l.falharam > 1 ? 'dão' : 'dá'} certo${commits(l.commits)}, ${l.falharam} ${l.falharam > 1 ? 'falham' : 'falha'}${na}`;
      return `${Quem} grava e envia ${n} vezes${commits(l.commits)}${na}`;
    case 'energia': return `Energia: ${n} leituras${l.ritmo === 'segura' ? '; a ampulheta segura o ritmo' : ''}`;
    case 'recado': return `${n} recados entre as frentes${l.natureza ? ` (${l.natureza})` : ''}`;
    case 'convocacao': return `${Quem} convoca ${n} equipes${na}; a convocadora toca o sino ${n} vezes`;
    case 'equipe_volta': return `${n} equipes voltam${{ entregou: ': entregaram', caiu: ': caíram', parcial: ': entregaram em parte' }[l.resultado] || ''}${na}`;
    case 'plano': return l.fase === 'passo' ? `${Quem} acende ${n} passos do plano` : `${Quem} mexe no plano ${n} vezes`;
    case 'entrega': return `${Quem} entrega ${n} arquivos ao dono`;
    default: return `${Quem}: ${n} ações (${l.acao})`;
  }
}

/** A frase de um lance `acao`. `opcoes` como em `frase` (o nome de exibição de cada código); `explicar: false` tira a linha da primeira vez. */
export function fraseDaAcao(l, opcoes, { explicar = true } = {}) {
  const nome = l.quem != null ? texto(busca(opcoes?.nome, l.quem)) : null;
  const Q = nome || QUEM_PADRAO[l.acao] || 'A direção';
  // versão 4 (o lance traz `por`): o nome; sem ele, o papel; um código sem papel nem nome é "alguém do time", nunca o dono
  const titulo = l.quem != null ? texto(busca(opcoes?.heroiTitulo, l.quem)) : null;
  const v4 = l.por != null;
  const Quem = v4 ? nome || (Object.prototype.hasOwnProperty.call(PAPEL_TEXTO, l.por) ? PAPEL_TEXTO[l.por] : null) || (l.por === 'heroi' && titulo) || 'Alguém do time' : Q;
  const na = l.rota ? `, na ${ROTA[l.rota]}` : '';
  const forca = l.forca != null ? `, força ${pct(l.forca)}` : '';
  const eq = (e) => (e ? `equipe ${e}` : 'equipe');
  const ld = LADO[l.lado] || LADO.outro;
  // versão 4 (conserto): as ações do mesmo tipo que esperaram o fim do minuto cheio, num lance só (`n`)
  if (l.junto && l.n > 1) return fraseJunta(l, Quem, na);
  let f;
  switch (l.acao) {
    case 'ordem': f = `${Quem} manda uma ordem${l.intencao && l.intencao !== 'simples' ? ` de ${l.intencao === 'lancar' ? 'lançar' : l.intencao}` : ''}${l.canal === 'voz' ? ' por voz' : l.canal === 'texto' ? ' por texto' : ''}${l.aparelho ? `, do ${l.aparelho}` : ''}${forca}`; break;
    case 'reacao': f = `${Quem} ${{ aprova: 'aprova a entrega', reprova: 'reprova a entrega: a obra volta para a forja', pede_mais: 'pede mais', neutra: 'vê a entrega' }[l.veredito] || 'reage à entrega'}${l.marco === true && l.veredito === 'aprova' ? ', que é um marco' : ''}${forca}${QUEDA(l)}`; break;
    case 'plano': f = l.fase === 'passo' ? `${Quem} acende o passo ${l.passo ?? ''} do plano`.replace('  ', ' ') : l.fase === 'fecha' ? `${Quem} fecha o plano` : `${Quem} abre ${l.substitui ? 'um plano novo no lugar do anterior' : 'o plano'}${l.passos ? `: ${l.passos} passos` : ''}`; break;
    // versão 4: o chamado é de quem o fez (sem quem, a direção); a convocadora faz o gesto dela, o sino (ROTEIRO.md, 1.4 e regra 21)
    case 'convocacao': f = `${Quem} convoca a ${eq(l.equipe)}${l.papeis ? `: ${l.papeis} especialista${l.papeis > 1 ? 's' : ''}` : ''}${l.modelo ? `, modelo ${l.modelo}` : ''}${l.oficio && l.oficio !== 'outro' ? `, ofício ${OFICIO[l.oficio]}` : ''}${na}${v4 ? '; a convocadora toca o sino' : ''}`; break;
    case 'equipe_volta': f = `A ${eq(l.equipe)} volta${{ entregou: ': entregou', caiu: ': caiu', parcial: ': entregou em parte' }[l.resultado] || ''}${l.nota != null ? `, pré-voto ${num(l.nota)}` : ''}${na}`; break;
    case 'juri': {
      const de = l.equipe ? ` da ${eq(l.equipe)}` : '';
      if (l.fase === 'voto') { f = `Júri${de}, juiz ${l.juiz ?? '?'}: nota ${num(l.nota)}`; break; }
      const med = l.mediana != null ? `mediana ${num(l.mediana)}` : null;
      const fim = l.resultado === 'aprovado' ? `aprovado${l.marco ? (l.semTorre ? '; marco, sem torre de pé na rota' : '; marco: cai a torre da frente') : ''}` : 'a equipe refaz';
      // versão 4: quantos juízes, o mínimo, e a torre de pedra que a aprovação derruba
      const juizes = l.juizes ? ` de ${l.juizes} ${l.juizes > 1 ? 'juízes' : 'juiz'}${l.abaixoDoMinimo ? ', abaixo do mínimo para aprovar' : ''}` : '';
      // versão 4 (1.18): a refaz numa rota que já tem a guarda é só o registro (roteiro, regra 19); a refaz põe a guarda na
      // travessia; a aprovação a desfaz; sem a volta da equipe julgada, a aprovação não muda o mapa
      const reg = l.registro ? '; a guarda da rota já está de pé: só o registro, nada muda no mapa' : '';
      const guarda = l.guarda != null ? `; tropas de guarda (força ${l.guarda}) param na travessia${l.rota ? ` da ${ROTA[l.rota]}` : ''}: as ondas esperam do nosso lado` : '';
      const abre = l.abre ? '; a guarda da travessia se desfaz' : '';
      const semVolta = l.semVolta ? '; sem a volta da equipe julgada, nada muda no mapa' : '';
      f = `Júri${de} fecha: ${med ? `${med}${juizes}, ` : ''}${fim}${reg}${guarda}${semVolta}${abre}${QUEDA(l)}`; break;
    }
    case 'captura': f = l.fase === 'fila' ? `Captura espera a vez${l.fila != null ? ` (${l.fila} na fila)` : ''}` : l.fase === 'pronta' ? 'Captura pronta' : `Captura: o drone fotografa a tela${l.segundos != null ? ` em ${num(l.segundos)} s` : ''}${l.fila ? `; ${l.fila} na fila` : ''}`; break;
    case 'medida': { const u = l.unidade ? ` ${l.unidade === 'pct' ? '%' : l.unidade}` : ''; f = `Régua${l.metrica ? ` (${l.metrica})` : ''}: ${l.valor != null ? num(l.valor) : '?'}${u}${l.referencia != null ? ` contra ${num(l.referencia)}${u} da referência` : ''}${l.ok === true ? ', dentro' : l.ok === false ? ', fora' : ''}`; break; }
    case 'teste': f = `Testes${l.bateria ? ` (${l.bateria})` : ''}: ${l.passou ?? 0} passam, ${l.falhou ?? 0} falham`; break;
    case 'envio_git': f = l.ok === false ? `${Quem} tenta enviar ao git: o envio falha` : `${Quem} grava e envia${l.remotos > 1 ? ` aos ${l.remotos} remotos` : l.remotos === 1 ? ' ao remoto' : ''}${l.commits ? ` (${l.commits} commit${l.commits > 1 ? 's' : ''})` : ''}`; break;
    case 'energia': f = `Energia: ${[l.janela != null ? `janela ${pct(l.janela)}` : null, l.semanal != null ? `semana ${pct(l.semanal)}` : null, l.conta ? `conta ${l.conta}` : null].filter(Boolean).join(', ') || 'leitura'}${l.ritmo === 'segura' ? '; a ampulheta segura o ritmo' : l.ritmo === 'solta' ? '; o ritmo solta' : ''}`; break;
    case 'troca_de_conta': f = `${Quem} troca de conta: ${l.de && l.para ? `${l.de} para ${l.para}` : l.para ? `agora ${l.para}` : 'outra'}${MOTIVO_CONTA[l.motivo] ? ` (${MOTIVO_CONTA[l.motivo]})` : ''}`; break;
    case 'entrega': f = `${Quem} entrega ao dono: ${FORMATO[l.formato] || 'arquivo'}${l.segundos != null ? ` de ${num(l.segundos)} s` : ''}`; break;
    case 'recado': f = `Recado${l.de ? ` de ${l.de}` : ''}${l.para ? ` para ${l.para}` : ''}${l.natureza ? ` (${l.natureza})` : ''}`; break;
    case 'portao': f = `${Quem} ${{ fechado: 'fecha o portão', aberto: 'abre o portão ao público', interno: 'abre o portão só para dentro' }[l.estado] || 'mexe no portão'}`; break;
    // versão 4: a carta pela cena do repasse (REPASSE.md, seção 7; ROTEIRO.md, 1.17): a convocadora recebe, carimba e
    // entrega à equipe; a equipe escreve o rascunho; o dono aprova, segura e envia com a própria mão; o resto é da carta
    case 'interacao_negocio': f = (v4 ? {
      chega: `A convocadora recebe no postigo a carta selada de ${ld[0]}`,
      triada: `A convocadora lê o selo da carta ${ld[2]} e carimba a classe`,
      retida: `A carta ${ld[2]} fica retida e sobe fechada ao dono`,
      na_equipe: `A convocadora toca o sino e entrega a carta ${ld[2]} à ${l.equipe ? eq(l.equipe) : 'equipe especialista'}`,
      falhou: `A ${l.equipe ? eq(l.equipe) : 'equipe especialista'} não devolve resposta à carta ${ld[2]}; a carta sobe ao dono`,
      resposta: `A ${l.equipe ? eq(l.equipe) : 'equipe especialista'} escreve o rascunho da resposta ${ld[1]}`,
      com_dono: `A resposta ${ld[1]} espera o dono no Mirante`,
      vencida: `A resposta ${ld[1]} passa do prazo e segue com o dono; nada sai`,
      aprovada: `O dono aprova a resposta ${ld[1]} e põe o selo dele`,
      enviada: `O dono envia a resposta ${ld[1]}, com a própria mão`,
      recusada: `O dono segura a resposta ${ld[1]}`,
      superado: `Chega carta nova ${ld[2]}: a resposta antiga fica superada`,
      arquivada: `A carta ${ld[2]} vai ao arquivo`,
      divergente: `O que saiu para ${ld[3]} não é o que o dono selou: o dono é chamado`,
      envio_incerto: `Ninguém viu sair a resposta ${ld[1]}: pode já ter saído`,
    }[l.fase] : null) || {
      chega: `Carta selada de ${ld[0]} chega ao portão`,
      na_equipe: `${Quem} leva a carta ${ld[2]} à ${eq(l.equipe)}`,
      resposta: `A ${l.equipe ? eq(l.equipe) : 'equipe especialista'} responde a carta ${ld[2]}; a resposta vai ao dono`,
      aprovada: `${Quem} aprova a resposta ${ld[1]}`,
      enviada: `${Quem} envia a resposta ${ld[1]}`,
      recusada: `${Quem} segura a resposta ${ld[1]}`,
    }[l.fase] || `Carta selada ${ld[2]}`; break;
    default: f = `${Quem}: ${l.acao}`;
  }
  return explicar && l.primeira && EXPLICA[l.acao] ? `${f}. ${EXPLICA[l.acao]}` : f;
}
