import { hasMeasuredPair } from '../solver';
import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';
import { pct } from './helpers';

export const m17EquilibrioOhmico: MotorLevelDefinition = {
  id: 'm17-equilibrio-ohmico',
  module: 3,
  order: 17,
  title: 'Equilíbrio de Resistência (Ω)',
  difficulty: 'AVANCADO',
  briefing:
    'Com o multímetro em OHM, meça a resistência das 3 bobinas (U1–U2, V1–V2, W1–W2) e verifique se estão equilibradas. Aprove o motor se a diferença for < 5%.',
  conceptSummary:
    'Bobinas saudáveis têm resistências ôhmicas praticamente idênticas (neste motor: 4.2 Ω, 4.2 Ω e 4.3 Ω).',
  maxScore: 1400,
  parTimeSec: 100,
  terminalCount: 6,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  initialInstrumentMode: 'OHM',
  initialHealth: {
    baseResistanceOhm: 4.2,
    coilResistanceOverrides: { 'U1-U2': 4.2, 'V1-V2': 4.2, 'W1-W2': 4.3 },
  },
  showMaintenanceActions: true,
  tutorialSteps: [
    {
      id: 'measure-ohms',
      instruction: 'Em OHM, meça U1–U2, V1–V2 e W1–W2.',
      validate: (s) =>
        hasMeasuredPair(s, 'OHM', 'U1', 'U2') &&
        hasMeasuredPair(s, 'OHM', 'V1', 'V2') &&
        hasMeasuredPair(s, 'OHM', 'W1', 'W2'),
    },
    {
      id: 'approve',
      instruction: 'Resistências equilibradas! Registre o laudo: Aprovar para Partida.',
      validate: (s) => s.submittedVerdict === 'APPROVE',
    },
  ],
  checkWin: (s) => {
    const done =
      Number(hasMeasuredPair(s, 'OHM', 'U1', 'U2')) +
      Number(hasMeasuredPair(s, 'OHM', 'V1', 'V2')) +
      Number(hasMeasuredPair(s, 'OHM', 'W1', 'W2')) +
      Number(s.submittedVerdict === 'APPROVE');
    return {
      won: done === 4,
      progress: pct(done, 4),
      message: `${done}/4 verificações concluídas.`,
    };
  },
};
