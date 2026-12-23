import { hasMeasuredCoilToGround } from '../solver';
import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';
import { pct } from './helpers';

export const m19Os802CurtoCarcaca: MotorLevelDefinition = {
  id: 'm19-os802-curto-carcaca',
  module: 4,
  order: 19,
  orderNumber: 'OS #802',
  title: 'Curto à Massa (GROUND_SHORT)',
  difficulty: 'AVANCADO',
  briefing:
    'Disjuntor e DR desarmam instantaneamente ao tentar partir. Encontre a bobina em 0.0 MΩ contra PE usando o megômetro 500V, condene/substitua o motor.',
  conceptSummary:
    'Leitura de 0.0 MΩ entre enrolamento e carcaça (PE) é curto à massa — risco grave de choque e rebobinagem obrigatória.',
  maxScore: 1800,
  parTimeSec: 150,
  terminalCount: 6,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  initialFault: 'GROUND_SHORT',
  initialInstrumentMode: 'MEG_500',
  showMaintenanceActions: true,
  tutorialSteps: [
    {
      id: 'find-ground',
      instruction: 'Em 500V, meça U1 ↔ PE para localizar o curto (0.0 MΩ).',
      validate: (s) => hasMeasuredCoilToGround(s, 'MEG_500', ['U1', 'U2']),
    },
    {
      id: 'condemn',
      instruction: 'Registre o laudo: Condenar / Substituir e clique em Substituir Motor.',
      validate: (s) => s.motorReplaced && s.submittedVerdict === 'CONDEMN',
    },
  ],
  checkWin: (s) => {
    const found = hasMeasuredCoilToGround(s, 'MEG_500', ['U1', 'U2']);
    const done = Number(found) + Number(s.submittedVerdict === 'CONDEMN') + Number(s.motorReplaced);
    return {
      won: found && s.submittedVerdict === 'CONDEMN' && s.motorReplaced,
      progress: pct(done, 3),
      message: `${done}/3 etapas: localizar 0.0 MΩ → condenar → substituir motor.`,
    };
  },
};
