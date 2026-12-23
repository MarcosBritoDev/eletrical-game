import { hasMeasuredPair } from '../solver';
import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';
import { pct } from './helpers';

export const m21Os804EspirasEmCurto: MotorLevelDefinition = {
  id: 'm21-os804-espiras-em-curto',
  module: 4,
  order: 21,
  orderNumber: 'OS #804',
  title: 'Espiras em Curto (UNBALANCED_WINDING)',
  difficulty: 'AVANCADO',
  briefing:
    'A corrente está muito desequilibrada e o motor superaquece. Meça as 3 bobinas em OHM para achar a fase com resistência muito abaixo das demais (W1–W2) e substitua o motor.',
  conceptSummary:
    'Espiras em curto reduzem o comprimento efetivo do fio na bobina, baixando a resistência ôhmica e elevando a corrente.',
  maxScore: 1900,
  parTimeSec: 160,
  terminalCount: 6,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  initialFault: 'UNBALANCED_WINDING',
  initialInstrumentMode: 'OHM',
  showMaintenanceActions: true,
  tutorialSteps: [
    {
      id: 'measure-3',
      instruction: 'Em OHM, meça U1–U2, V1–V2 e W1–W2 para comparar as resistências.',
      validate: (s) =>
        hasMeasuredPair(s, 'OHM', 'U1', 'U2') &&
        hasMeasuredPair(s, 'OHM', 'V1', 'V2') &&
        hasMeasuredPair(s, 'OHM', 'W1', 'W2'),
    },
    {
      id: 'replace',
      instruction: 'Condene e substitua o motor com espiras em curto.',
      validate: (s) => s.submittedVerdict === 'CONDEMN' && s.motorReplaced,
    },
  ],
  checkWin: (s) => {
    const measuredAll =
      hasMeasuredPair(s, 'OHM', 'U1', 'U2') &&
      hasMeasuredPair(s, 'OHM', 'V1', 'V2') &&
      hasMeasuredPair(s, 'OHM', 'W1', 'W2');
    const done =
      Number(measuredAll) + Number(s.submittedVerdict === 'CONDEMN') + Number(s.motorReplaced);
    return {
      won: measuredAll && s.submittedVerdict === 'CONDEMN' && s.motorReplaced,
      progress: pct(done, 3),
      message: `${done}/3 etapas: medir 3 bobinas → condenar → substituir.`,
    };
  },
};
