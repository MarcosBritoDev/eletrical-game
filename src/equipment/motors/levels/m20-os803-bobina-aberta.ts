import { hasMeasuredPair } from '../solver';
import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';
import { pct } from './helpers';

export const m20Os803BobinaAberta: MotorLevelDefinition = {
  id: 'm20-os803-bobina-aberta',
  module: 4,
  order: 20,
  orderNumber: 'OS #803',
  title: 'Bobina Rompida (OPEN_WINDING)',
  difficulty: 'AVANCADO',
  briefing:
    'O motor ronca como falta de fase mesmo com as 3 tensões da rede normais. Use o ohmímetro (OHM) para achar a bobina em OL (V1–V2), condene e substitua o motor.',
  conceptSummary:
    'Um enrolamento aberto lê OL no ohmímetro e impede o campo girante trifásico completo.',
  maxScore: 1800,
  parTimeSec: 150,
  terminalCount: 6,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  initialFault: 'OPEN_WINDING',
  initialInstrumentMode: 'OHM',
  showMaintenanceActions: true,
  tutorialSteps: [
    {
      id: 'find-ol',
      instruction: 'Em OHM, meça V1 ↔ V2 para confirmar a bobina aberta (OL).',
      validate: (s) => hasMeasuredPair(s, 'OHM', 'V1', 'V2'),
    },
    {
      id: 'replace',
      instruction: 'Registre Condenar / Substituir e clique em Substituir Motor.',
      validate: (s) => s.submittedVerdict === 'CONDEMN' && s.motorReplaced,
    },
  ],
  checkWin: (s) => {
    const found = hasMeasuredPair(s, 'OHM', 'V1', 'V2');
    const done = Number(found) + Number(s.submittedVerdict === 'CONDEMN') + Number(s.motorReplaced);
    return {
      won: found && s.submittedVerdict === 'CONDEMN' && s.motorReplaced,
      progress: pct(done, 3),
      message: `${done}/3 etapas: achar OL em V1–V2 → condenar → substituir.`,
    };
  },
};
