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
    return h ? tituloDaClasse(h.classe) : null;
  };
  return { nome, heroiTitulo, papel, epiteto };
}

/**
 * A frase de um lance. `opcoes` (opcional) dá o nome de exibição de cada herói e, do elenco real, o papel e o
 * epíteto (`nomesDaGravacao`); sem nome, o título da classe ou o código. A frase chama o herói pelo nome; a classe
 * só aparece quando o lance é sobre ela (a entrada e a troca de classe), como atributo, nunca no lugar do nome.
 */
export function frase(l, opcoes) {
  const q = () => nomeDoHeroi(l.heroi, opcoes);
  const h = l.heroi ? ` [${q()}]` : '';
  // o lance que junta vários heróis (versão 4): "Ana, Davi e Eva", ou o nome do único
  const varios = Array.isArray(l.herois) && l.herois.length > 1;
  const todos = () => (varios ? nomesDosHerois(l.herois, opcoes) : q());
  const v = (um, muitos) => (varios ? muitos : um);
  switch (l.tipo) {
    case 'heroi_entra': {
      const ep = texto(busca(opcoes?.epiteto, l.heroi)), papel = texto(busca(opcoes?.papel, l.heroi));
      return `${q()}${ep ? `, ${ep},` : ''} entra na arena na ${ROTA[l.rota]}${papel ? ` (${papel})` : ''}: classe ${tituloDaClasse(l.classe)}, nível ${l.nivel}${l.agente ? ', agente de IA' : ''}`;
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
    case 'adversarias_surgem': return `${l.reforco ? 'reforço' : 'tropas adversárias'} na ${ROTA[l.rota]}: ${MOTIVO[l.motivo]}, força ${l.forca}`;
    case 'adversarias_abatidas': return `${l.por === 'torre' ? 'a torre abate' : `${q()} abate`} ${l.n} tropas adversárias na ${ROTA[l.rota]} (${RESOLVIDO[l.motivo]})${l.pressao === 0 ? '; a pressão sai da rota' : l.pressao ? `; a pressão cai para ${l.pressao}` : ''}`;
    case 'pressao': return l.nivel ? `a nossa torre de fora da ${ROTA[l.rota]} sob pressão ${l.nivel} (falha aberta há tempo)` : `a pressão sai da ${ROTA[l.rota]}`;
    case 'habilidade': return `${q()} usa ${FAMILIAS[l.familia]} (${ESCALA[l.escala] || l.escala}, energia ${l.energia})`;
    case 'suprema': return `${q()} solta a SUPREMA: ${FAMILIAS[l.familia]}`;
    case 'invocacao': return l.n ? `${q()} invoca ${l.n} aliado(s)` : `os aliados de ${q()} se desfazem`;
    case 'sequencia': return `${q()}: ${l.de === 'pedidos' ? 'a aura' : 'a sequência de commits'} ${l.fase === 'abre' ? 'começa' : l.fase === 'cresce' ? 'cresce' : 'termina'} (${l.n})`;
    case 'torre_dano': return l.vida <= 0.1 + 1e-9 ? `${torre(l.torre)} fica por um fio (10%): só o marco a derruba` : `${torre(l.torre)} racha: vida ${Math.round(l.vida * 100)}%`;
    case 'torre_cai': return `CAI ${torre(l.torre).toUpperCase()}`;
    case 'nucleo_cai': return 'O NÚCLEO ADVERSÁRIO CAI';
    case 'partida_fim': return `fim da partida: ${l.resultado}`;
    case 'guardiao_surge': if (l.espera) return `um Guardião espera a vez no rio (${l.motivo}): as duas covas estão ocupadas`;
      return `o Guardião surge na cova ${l.cova === 'nos' ? 'do nosso lado' : 'do lado deles'} (${l.motivo})`;
    case 'guardiao_vencido': if (l.espera) return `o Guardião que esperava a vez se recolhe antes de surgir (${FECHADO[l.motivo] || l.motivo})`;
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
    default: return JSON.stringify(l);
  }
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
const num = (x) => String(x).replace('.', ',');
const pct = (x) => (typeof x === 'number' ? `${Math.round(x * 100)}%` : x); // na versão pública a energia já vem em faixa
const OFICIO = { codigo: 'código', roteiro: 'roteiro', documento: 'documento', fotos: 'fotos', medida: 'medida', som: 'som', dados: 'dados', outro: 'outro ofício' };
const FORMATO = { video: 'vídeo', imagem: 'imagem', documento: 'documento', pagina: 'página', arquivo: 'arquivo', audio: 'áudio' };
const MOTIVO_CONTA = { cota_semanal: 'a cota da semana acabou', janela: 'a janela de 5 horas acabou', modelo: 'o modelo acabou nesta conta' };
const LADO = { cliente: ['um cliente', 'ao cliente', 'do cliente'], fornecedor: ['um fornecedor', 'ao fornecedor', 'do fornecedor'], operadora: ['uma operadora', 'à operadora', 'da operadora'],
  parceiro: ['um parceiro', 'ao parceiro', 'do parceiro'], outro: ['alguém de fora', 'a quem é de fora', 'de alguém de fora'] };

/** A frase de um lance `acao`. `opcoes` como em `frase` (o nome de exibição de cada código); `explicar: false` tira a linha da primeira vez. */
export function fraseDaAcao(l, opcoes, { explicar = true } = {}) {
  const nome = l.quem != null ? texto(busca(opcoes?.nome, l.quem)) : null;
  const Q = nome || QUEM_PADRAO[l.acao] || 'A direção';
  const na = l.rota ? `, na ${ROTA[l.rota]}` : '';
  const forca = l.forca != null ? `, força ${pct(l.forca)}` : '';
  const eq = (e) => (e ? `equipe ${e}` : 'equipe');
  const ld = LADO[l.lado] || LADO.outro;
  let f;
  switch (l.acao) {
    case 'ordem': f = `${Q} manda uma ordem${l.intencao && l.intencao !== 'simples' ? ` de ${l.intencao === 'lancar' ? 'lançar' : l.intencao}` : ''}${l.canal === 'voz' ? ' por voz' : l.canal === 'texto' ? ' por texto' : ''}${l.aparelho ? `, do ${l.aparelho}` : ''}${forca}`; break;
    case 'reacao': f = `${Q} ${{ aprova: 'aprova a entrega', reprova: 'reprova a entrega: a obra volta para a forja', pede_mais: 'pede mais', neutra: 'vê a entrega' }[l.veredito] || 'reage à entrega'}${forca}`; break;
    case 'plano': f = l.fase === 'passo' ? `${Q} acende o passo ${l.passo ?? ''} do plano`.replace('  ', ' ') : l.fase === 'fecha' ? `${Q} fecha o plano` : `${Q} abre o plano${l.passos ? `: ${l.passos} passos` : ''}`; break;
    case 'convocacao': f = `${Q} convoca a ${eq(l.equipe)}${l.papeis ? `: ${l.papeis} especialista${l.papeis > 1 ? 's' : ''}` : ''}${l.modelo ? `, modelo ${l.modelo}` : ''}${l.oficio && l.oficio !== 'outro' ? `, ofício ${OFICIO[l.oficio]}` : ''}${na}`; break;
    case 'equipe_volta': f = `A ${eq(l.equipe)} volta${{ entregou: ': entregou', caiu: ': caiu', parcial: ': entregou em parte' }[l.resultado] || ''}${l.nota != null ? `, pré-voto ${num(l.nota)}` : ''}${na}`; break;
    case 'juri': {
      const de = l.equipe ? ` da ${eq(l.equipe)}` : '';
      if (l.fase === 'voto') { f = `Júri${de}, juiz ${l.juiz ?? '?'}: nota ${num(l.nota)}`; break; }
      const med = l.mediana != null ? `mediana ${num(l.mediana)}` : null;
      const fim = l.resultado === 'aprovado' ? `aprovado${l.marco ? (l.semTorre ? '; marco, sem torre de pé na rota' : '; marco: cai a torre da frente') : ''}` : 'a equipe refaz';
      f = `Júri${de} fecha: ${med ? `${med}, ` : ''}${fim}`; break;
    }
    case 'captura': f = l.fase === 'fila' ? `Captura espera a vez${l.fila != null ? ` (${l.fila} na fila)` : ''}` : l.fase === 'pronta' ? 'Captura pronta' : `Captura: o drone fotografa a tela${l.segundos != null ? ` em ${num(l.segundos)} s` : ''}${l.fila ? `; ${l.fila} na fila` : ''}`; break;
    case 'medida': { const u = l.unidade ? ` ${l.unidade === 'pct' ? '%' : l.unidade}` : ''; f = `Régua${l.metrica ? ` (${l.metrica})` : ''}: ${l.valor != null ? num(l.valor) : '?'}${u}${l.referencia != null ? ` contra ${num(l.referencia)}${u} da referência` : ''}${l.ok === true ? ', dentro' : l.ok === false ? ', fora' : ''}`; break; }
    case 'teste': f = `Testes${l.bateria ? ` (${l.bateria})` : ''}: ${l.passou ?? 0} passam, ${l.falhou ?? 0} falham`; break;
    case 'envio_git': f = l.ok === false ? `${Q} tenta enviar ao git: o envio falha` : `${Q} grava e envia${l.remotos > 1 ? ` aos ${l.remotos} remotos` : l.remotos === 1 ? ' ao remoto' : ''}${l.commits ? ` (${l.commits} commit${l.commits > 1 ? 's' : ''})` : ''}`; break;
    case 'energia': f = `Energia: ${[l.janela != null ? `janela ${pct(l.janela)}` : null, l.semanal != null ? `semana ${pct(l.semanal)}` : null, l.conta ? `conta ${l.conta}` : null].filter(Boolean).join(', ') || 'leitura'}${l.ritmo === 'segura' ? '; a ampulheta segura o ritmo' : l.ritmo === 'solta' ? '; o ritmo solta' : ''}`; break;
    case 'troca_de_conta': f = `${Q} troca de conta: ${l.de && l.para ? `${l.de} para ${l.para}` : l.para ? `agora ${l.para}` : 'outra'}${MOTIVO_CONTA[l.motivo] ? ` (${MOTIVO_CONTA[l.motivo]})` : ''}`; break;
    case 'entrega': f = `${Q} entrega ao dono: ${FORMATO[l.formato] || 'arquivo'}${l.segundos != null ? ` de ${num(l.segundos)} s` : ''}`; break;
    case 'recado': f = `Recado${l.de ? ` de ${l.de}` : ''}${l.para ? ` para ${l.para}` : ''}${l.natureza ? ` (${l.natureza})` : ''}`; break;
    case 'portao': f = `${Q} ${{ fechado: 'fecha o portão', aberto: 'abre o portão ao público', interno: 'abre o portão só para dentro' }[l.estado] || 'mexe no portão'}`; break;
    case 'interacao_negocio': f = {
      chega: `Carta selada de ${ld[0]} chega ao portão`,
      na_equipe: `${Q} leva a carta ${ld[2]} à ${eq(l.equipe)}`,
      resposta: `A ${l.equipe ? eq(l.equipe) : 'equipe especialista'} responde a carta ${ld[2]}; a resposta vai ao dono`,
      aprovada: `${Q} aprova a resposta ${ld[1]}`,
      enviada: `${Q} envia a resposta ${ld[1]}`,
      recusada: `${Q} segura a resposta ${ld[1]}`,
    }[l.fase] || `Carta selada ${ld[2]}`; break;
    default: f = `${Q}: ${l.acao}`;
  }
  return explicar && l.primeira && EXPLICA[l.acao] ? `${f}. ${EXPLICA[l.acao]}` : f;
}
