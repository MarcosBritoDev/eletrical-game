import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';

export const m05FechamentoTriangulo220: MotorLevelDefinition = {
  id: 'm05-fechamento-triangulo-220',
  module: 1,
  order: 5,
  title: 'Fechamento Triângulo (Δ) em 220 V',
  difficulty: 'INICIANTE',
  briefing:
    'A rede agora é 220V trifásica. Feche o motor 220/380 V em Triângulo (Δ): una U1–W2, V1–U2 e W1–V2, depois energize.',
  conceptSummary:
    'Em 220V cada bobina precisa receber a tensão cheia da linha, por isso fechamos em Triângulo (Δ).',
  maxScore: 1100,
  parTimeSec: 75,
  terminalCount: 6,
  lineVoltageV: 220,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  initialSupply: { L1: 'U1', L2: 'V1', L3: 'W1', PE: true },
  initialInstrumentMode: 'BRIDGE',
  tutorialSteps: [
    {
      id: 'bridge-delta',
      instruction: 'Crie as 3 pontes: U1–W2, V1–U2 e W1–V2 para formar Δ.',
      validate: (s) => s.detectedClosing === 'DELTA',
    },
    {
      id: 'energize',
      instruction: 'Clique em Energizar e confirme 220V por bobina sem falhas.',
      validate: (s) => s.isEnergized && s.simulationFault === null,
    },
  ],
  checkWin: (s) => ({
    won: s.isEnergized && s.detectedClosing === 'DELTA' && s.simulationFault === null,
    progress: s.detectedClosing === 'DELTA' ? 0.6 : 0,
    message:
      s.detectedClosing === 'DELTA'
        ? 'Fechamento Δ pronto — clique em Energizar!'
        : 'Una U1–W2, V1–U2 e W1–V2.',
  }),
};
