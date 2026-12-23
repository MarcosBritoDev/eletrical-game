import { MOTOR_DEFAULT_NAMEPLATE_12, type MotorLevelDefinition } from '../types';

export const m13_12pEstrelaSerie760: MotorLevelDefinition = {
  id: 'm13-12p-estrela-serie-760',
  module: 2,
  order: 13,
  title: 'Estrela Série (Y) em 760 V',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Máxima tensão nominal do motor de 12 pontas (760V)! Una os pares em série (U2–U3, V2–V3, W2–W3) e feche o centro estrela em U4–V4–W4.',
  conceptSummary:
    'Em Estrela Série (Y) a 760V, a tensão por bobina é 760 / (2·√3) ≈ 220V.',
  maxScore: 1500,
  parTimeSec: 130,
  terminalCount: 12,
  lineVoltageV: 760,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_12,
  allowQuickClosingToggle: true,
  initialSupply: { L1: 'U1', L2: 'V1', L3: 'W1', PE: true },
  initialInstrumentMode: 'BRIDGE',
  tutorialSteps: [
    {
      id: 'close-ys',
      instruction: 'Feche em Y Série (760V).',
      validate: (s) => s.detectedClosing === 'Y_SERIE',
    },
    {
      id: 'energize-ys',
      instruction: 'Clique em Energizar e confirme ≈ 220V por bobina.',
      validate: (s) => s.isEnergized && s.simulationFault === null,
    },
  ],
  checkWin: (s) => ({
    won: s.isEnergized && s.detectedClosing === 'Y_SERIE' && s.simulationFault === null,
    progress: s.detectedClosing === 'Y_SERIE' ? 0.65 : 0,
    message:
      s.detectedClosing === 'Y_SERIE' ? 'Y Série pronto — energize!' : 'Monte o fechamento Y Série.',
  }),
};
