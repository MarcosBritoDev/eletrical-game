import { hasMeasuredCoilToGround } from '../solver';
import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';
import { pct } from './helpers';

export const m18Os801MotorUmido: MotorLevelDefinition = {
  id: 'm18-os801-motor-umido',
  module: 4,
  order: 18,
  orderNumber: 'OS #801',
  title: 'Motor Molhado (WET_INSULATION)',
  difficulty: 'AVANCADO',
  briefing:
    'Após lavagem da linha, o motor ficou parado na área úmida. Meça bobina x PE no megômetro 500V, encaminhe para secagem em estufa e re-teste para confirmar isolação > 100 MΩ.',
  conceptSummary:
    'Isolação de 1.2 MΩ indica umidade — não é curto franco, mas exige secagem em estufa antes de energizar.',
  maxScore: 1800,
  parTimeSec: 150,
  terminalCount: 6,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  initialFault: 'WET_INSULATION',
  initialInstrumentMode: 'MEG_500',
  showMaintenanceActions: true,
  tutorialSteps: [
    {
      id: 'measure-wet',
      instruction: 'Meça U1 ↔ PE no megômetro 500V e note a leitura baixa (1.2 MΩ).',
      validate: (s) => hasMeasuredCoilToGround(s, 'MEG_500', ['U1', 'U2']),
    },
    {
      id: 'dry',
      instruction: 'Clique em Secar em Estufa para remover a umidade.',
      validate: (s) => s.driedInOven,
    },
    {
      id: 'verdict',
      instruction: 'Registre o laudo DRYING (Secagem) ou re-teste e aprove.',
      validate: (s) => s.submittedVerdict === 'DRYING' || s.submittedVerdict === 'APPROVE',
    },
  ],
  checkWin: (s) => {
    const measured = hasMeasuredCoilToGround(s, 'MEG_500', ['U1', 'U2']);
    const retestedGood = s.measurementsHistory.some(
      (m) =>
        m.mode === 'MEG_500' &&
        (m.probeA === 'PE' || m.probeB === 'PE') &&
        (m.numericValue ?? 0) >= 100
    );
    const done = Number(measured) + Number(s.driedInOven) + Number(retestedGood);
    return {
      won: measured && s.driedInOven && retestedGood,
      progress: pct(done, 3),
      message: `${done}/3 etapas: medir umidade → secar em estufa → re-testar > 100 MΩ.`,
    };
  },
};
