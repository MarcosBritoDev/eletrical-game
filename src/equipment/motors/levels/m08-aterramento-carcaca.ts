import { getQuickClosingBridges } from '../solver';
import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';

export const m08AterramentoCarcaca: MotorLevelDefinition = {
  id: 'm08-aterramento-carcaca',
  module: 1,
  order: 8,
  title: 'Aterrando a Carcaça (PE)',
  difficulty: 'INICIANTE',
  briefing:
    'A caixa de ligação está pronta em Y, mas o cabo de aterramento PE está solto! Conecte o PE na carcaça e valide continuidade PE ↔ PE antes de energizar.',
  conceptSummary:
    'O aterramento de proteção (PE) escoa correntes de fuga para a terra e permite o disparo rápido de DR/disjuntor.',
  maxScore: 1100,
  parTimeSec: 60,
  terminalCount: 6,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  initialBridges: getQuickClosingBridges(6, 'Y'),
  initialSupply: { L1: 'U1', L2: 'V1', L3: 'W1', PE: false },
  initialInstrumentMode: 'CONT',
  tutorialSteps: [
    {
      id: 'connect-pe',
      instruction: 'Conecte o borne PE (aterramento da carcaça).',
      validate: (s) => s.supply.PE,
    },
    {
      id: 'verify-pe',
      instruction: 'Em CONT, clique duas vezes em PE para confirmar continuidade na carcaça.',
      validate: (s) =>
        s.measurementsHistory.some((m) => m.mode === 'CONT' && m.probeA === 'PE' && m.probeB === 'PE'),
    },
  ],
  checkWin: (s) => {
    const measuredPe = s.measurementsHistory.some(
      (m) => m.mode === 'CONT' && m.probeA === 'PE' && m.probeB === 'PE'
    );
    return {
      won: s.supply.PE && measuredPe,
      progress: s.supply.PE ? (measuredPe ? 1 : 0.6) : 0,
      message: s.supply.PE
        ? 'PE conectado — confirme continuidade em CONT.'
        : 'Conecte o aterramento PE na carcaça.',
    };
  },
};
