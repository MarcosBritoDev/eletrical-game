import type { SafetyLevelDefinition } from '../types';
import { SAFETY_MODULE_TITLES } from './helpers';
import { sf00PorQueNaoBastaContator } from './sf00-por-que-nao-basta-contator';
import { sf01ConhecendoOReleSr1 } from './sf01-conhecendo-o-rele-sr1';
import { sf02DuploCanal } from './sf02-duplo-canal';
import { sf03ResetManualNaoReliga } from './sf03-reset-manual-nao-religa';
import { sf04AlimentacaoSr1 } from './sf04-alimentacao-sr1';
import { sf05EmergenciaDuploCanal } from './sf05-emergencia-duplo-canal';
import { sf06ResetManualSimples } from './sf06-reset-manual-simples';
import { sf07AcionandoK1K2 } from './sf07-acionando-k1-k2';
import { sf08LoopEdmFeedback } from './sf08-loop-edm-feedback';
import { sf09ChaveDePorta } from './sf09-chave-de-porta';
import { sf10CortinaDeLuz } from './sf10-cortina-de-luz';
import { sf11EmergenciaMaisPorta } from './sf11-emergencia-mais-porta';
import { sf12ResetBordaVsAutomatico } from './sf12-reset-borda-vs-automatico';
import { sf13CelulaNr12Completa } from './sf13-celula-nr12-completa';
import { sf14Os1001CanalAberto } from './sf14-os1001-canal-aberto';
import { sf15Os1002ResetTravado } from './sf15-os1002-reset-travado';
import { sf16Os1003ContatorColado } from './sf16-os1003-contator-colado';
import { sf17Os1004CortinaDesalinhada } from './sf17-os1004-cortina-desalinhada';
import { sf18Os1005CurtoCanais } from './sf18-os1005-curto-canais';
import { sf19Os1006PlantaoCego } from './sf19-os1006-plantao-cego';

export { SAFETY_MODULE_TITLES };

export const SAFETY_LEVELS: readonly SafetyLevelDefinition[] = [
  sf00PorQueNaoBastaContator,
  sf01ConhecendoOReleSr1,
  sf02DuploCanal,
  sf03ResetManualNaoReliga,
  sf04AlimentacaoSr1,
  sf05EmergenciaDuploCanal,
  sf06ResetManualSimples,
  sf07AcionandoK1K2,
  sf08LoopEdmFeedback,
  sf09ChaveDePorta,
  sf10CortinaDeLuz,
  sf11EmergenciaMaisPorta,
  sf12ResetBordaVsAutomatico,
  sf13CelulaNr12Completa,
  sf14Os1001CanalAberto,
  sf15Os1002ResetTravado,
  sf16Os1003ContatorColado,
  sf17Os1004CortinaDesalinhada,
  sf18Os1005CurtoCanais,
  sf19Os1006PlantaoCego,
];

export function getSafetyLevelById(id: string): SafetyLevelDefinition {
  return SAFETY_LEVELS.find((lvl) => lvl.id === id) ?? SAFETY_LEVELS[0];
}

export function getNextSafetyLevel(currentId: string): SafetyLevelDefinition | null {
  const index = SAFETY_LEVELS.findIndex((lvl) => lvl.id === currentId);
  if (index === -1 || index >= SAFETY_LEVELS.length - 1) {
    return null;
  }
  return SAFETY_LEVELS[index + 1];
}
