import type { SensorLevelDefinition } from '../types';
import { DEFAULT_PENALTIES, getComp, makePsu } from './helpers';
import type { DcPowerSourceComponent } from '../types';

export const s02Fonte24vcc: SensorLevelDefinition = {
  id: 's02-fonte-24vcc',
  module: 1,
  order: 5,
  title: 'A Fonte 24 Vcc (+24V e 0V)',
  difficulty: 'INICIANTE',
  briefing:
    'Ligue a alimentação 220 Vca do barramento na entrada da fonte PS1 (L1 e N), coloque o multímetro em VDC e meça +24.0 V entre +24V e 0V.',
  conceptSummary:
    'Sensores industriais trabalham em corrente contínua segura (24 Vcc). A fonte chaveada transforma 220 Vca em +24V e 0V.',
  components: [makePsu('PS1', 330, 140)],
  initialWires: [],
  tutorialSteps: [
    {
      id: 'wire-ac',
      instruction: 'Ligue L1 do barramento AC em PS1:L1 e N do barramento AC em PS1:N.',
      highlightTool: 'connect',
      validate: (state) => Boolean(getComp<DcPowerSourceComponent>(state, 'PS1')?.outputOk),
    },
    {
      id: 'measure-vdc',
      instruction: 'Gire o multímetro para VDC e meça com a ponteira vermelha em +24V e a preta em 0V.',
      highlightTool: 'VDC',
      validate: (_state, ui) => ui.multimeterMode === 'VDC' && ui.measuredDcSourceOk,
    },
  ],
  winCondition: (state, ui) => {
    const psuOk = Boolean(getComp<DcPowerSourceComponent>(state, 'PS1')?.outputOk);
    if (psuOk && ui.measuredDcSourceOk) {
      return { won: true, progress: 1, message: 'Fonte energizada e +24.0 V confirmados em VDC!' };
    }
    return {
      won: false,
      progress: psuOk ? 0.6 : 0,
      message: psuOk ? 'Meça +24.0 V entre +24V e 0V no modo VDC.' : 'Ligue L1 e N na fonte PS1.',
    };
  },
  maxScore: 1000,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 60,
};
