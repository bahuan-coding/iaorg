// A partida em texto: a frase descritiva de cada lance, para a simulação, os testes e quem lê uma gravação. Pura.
// A voz do narrador é da equipe de história; isto é só o texto de conferência. A classe aparece pelo título
// (public/arquetipos.js: "Baluarte" para `guardiao`), nunca pelo id, para não colidir com o Guardião do rio.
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

/** A frase de um lance. */
export function frase(l) {
  const h = l.heroi ? ` [${l.heroi}]` : '';
  switch (l.tipo) {
    case 'heroi_entra': return `${l.heroi} entra na arena: ${tituloDaClasse(l.classe)}, nível ${l.nivel}${l.agente ? ', agente de IA' : ''}, na ${ROTA[l.rota]}`;
    case 'heroi_sai': return `${l.heroi} volta à fonte e sai da arena`;
    case 'heroi_descansa': return `${l.heroi} ${(ONDE[l.onde] || ONDE.fonte)(l)}`;
    case 'heroi_trabalha': return l.modo === 'guardiao' ? `${l.heroi} sai da ${ROTA[l.rota]} e vai à cova do Guardião, ${l.cova === 'eles' ? 'do lado deles' : 'do nosso lado'}` : `${l.heroi} trabalha na ${ROTA[l.rota]} (${l.modo})`;
    case 'trabalho_longo': return `${l.heroi} sustenta a ${FAMILIAS[l.familia]} na ${ROTA[l.rota]}: o pedido segue em andamento há ${l.minutos} min`;
    case 'reuniao': return `${l.heroi} vai à praça da base (reunião)`;
    case 'classe': return `${l.heroi} agora é ${tituloDaClasse(l.classe)}`;
    case 'nivel': return `${l.heroi} sobe ao nível ${l.nivel}`;
    case 'item': return `${l.heroi} ganha o item ${l.item}`;
    case 'onda_sai': return `${TROPAS[l.tropa]} (${TAM[l.tamanho]}, ${l.n} tropas${l.commits > 1 ? `, ${l.commits} commits` : ''}) sai do quartel da ${ROTA[l.rota]}${h}`;
    case 'onda_cruza': return `push${l.deduzido ? ' (deduzido pela fonte)' : ''}: ${l.ondas} onda(s) (${l.commits} commit(s)) cruzam o rio na ${ROTA[l.rota]}${h}`;
    case 'onda_chega': if (l.entregue) return `${TROPAS[l.tropa]} chega à torre da ${ROTA[l.rota]} e é entregue (o Pull Request já foi mesclado)`;
      return `${l.ondas > 1 ? `${l.ondas} ondas chegam` : `${TROPAS[l.tropa]} chega`} ao cerco da ${ROTA[l.rota]}${l.engrossa ? `: o cerco engrossa (${l.cerco} ondas${l.tropas ? `, ${l.tropas} tropas` : ''})` : `: ${l.cerco} onda(s) no cerco`}`;
    case 'onda_recua': return `commit desfeito: a onda recua na ${ROTA[l.rota]}${l.de === 'cerco' ? ' (saiu do cerco)' : l.de === 'quartel' ? ` (saiu da onda que se formava no quartel${l.commits ? '' : ', que não sai mais'})` : ''}${h}`;
    case 'cerco': return `${ROTA[l.rota]}: ${FASE_PR[l.fase]}${l.ondas ? `, ${l.ondas} onda(s) no cerco${l.commits ? ` (${l.commits} commits)` : ''}` : ''}${l.aCaminho ? `, ${l.aCaminho} onda(s) a caminho, entregues ao chegar` : ''}${h}`;
    case 'adversarias_surgem': return `${l.reforco ? 'reforço' : 'tropas adversárias'} na ${ROTA[l.rota]}: ${MOTIVO[l.motivo]}, força ${l.forca}`;
    case 'adversarias_abatidas': return `${l.por === 'torre' ? 'a torre abate' : `${l.heroi} abate`} ${l.n} tropas adversárias na ${ROTA[l.rota]} (${RESOLVIDO[l.motivo]})${l.pressao === 0 ? '; a pressão sai da rota' : l.pressao ? `; a pressão cai para ${l.pressao}` : ''}`;
    case 'pressao': return l.nivel ? `a nossa torre de fora da ${ROTA[l.rota]} sob pressão ${l.nivel} (falha aberta há tempo)` : `a pressão sai da ${ROTA[l.rota]}`;
    case 'habilidade': return `${l.heroi} usa ${FAMILIAS[l.familia]} (${ESCALA[l.escala] || l.escala}, energia ${l.energia})`;
    case 'suprema': return `${l.heroi} solta a SUPREMA: ${FAMILIAS[l.familia]}`;
    case 'invocacao': return l.n ? `${l.heroi} invoca ${l.n} aliado(s)` : `os aliados de ${l.heroi} se desfazem`;
    case 'sequencia': return `${l.heroi}: ${l.de === 'pedidos' ? 'a aura' : 'a sequência de commits'} ${l.fase === 'abre' ? 'começa' : l.fase === 'cresce' ? 'cresce' : 'termina'} (${l.n})`;
    case 'torre_dano': return l.vida <= 0.1 + 1e-9 ? `${torre(l.torre)} fica por um fio (10%): só o marco a derruba` : `${torre(l.torre)} racha: vida ${Math.round(l.vida * 100)}%`;
    case 'torre_cai': return `CAI ${torre(l.torre).toUpperCase()}`;
    case 'nucleo_cai': return 'O NÚCLEO ADVERSÁRIO CAI';
    case 'partida_fim': return `fim da partida: ${l.resultado}`;
    case 'guardiao_surge': return `o Guardião surge na cova ${l.cova === 'nos' ? 'do nosso lado' : 'do lado deles'} (${l.motivo})`;
    case 'guardiao_vencido': return l.herois ? `o Guardião é vencido (${l.motivo}), ${l.herois} herói(s) na cova` : `o Guardião se recolhe à cova (${FECHADO[l.motivo] || l.motivo}, sem herói na arena)`;
    case 'mensageiro': return l.volta ? 'o mensageiro volta (publicação desfeita)' : l.ok ? 'o mensageiro chega à base: fogos (publicação no ar)' : 'o mensageiro chega sem fogos (publicação falhou)';
    case 'mana': return `mana do time: ${l.faixa}${l.fracao != null ? ` (${Math.round(l.fracao * 100)}%)` : ''}`;
    case 'pausa': return l.fase === 'abre' ? 'a empresa pausa: os heróis descansam onde estão' : 'a verba volta: a partida segue';
    case 'dia': return l.inicio ? 'é dia no mapa' : 'amanhece no mapa';
    case 'noite': return l.inicio ? 'é noite no mapa' : 'anoitece no mapa';
    case 'gesto': return `${l.heroi} faz o gesto: ${l.gesto}`;
    case 'aplauso': return `a torcida aplaude (${l.n})`;
    case 'marca': return 'alguém marca um ponto no mapa';
    case 'chamado': return `${l.heroi} chama o time`;
    default: return JSON.stringify(l);
  }
}
