import { MOTOR_DEFAULT_NAMEPLATE_12, type MotorLevelDefinition } from '../types';

export const m11_12pDuploEstrela380: MotorLevelDefinition = {
  id: 'm11-12p-duplo-estrela-380',
  module: 2,
  order: 11,
  title: 'Duplo-Estrela (YY) em 380 V',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Para rede 380V, feche o motor de 12 pontas em Duplo-Estrela (YY): paralelize as entradas (U1–U3, V1–V3, W1–W3) e feche os finais (U2–V2–W2 e U4–V4–W4).',
  conceptSummary:
    'No Duplo-Estrela (YY) em 380V, cada bobina recebe 380 / √3 ≈ 220V com dois caminhos em paralelo.',
  maxScore: 1400,
  parTimeSec: 120,
  terminalCount: 12,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_12,
  allowQuickClosingToggle: true,
  initialSupply: { L1: 'U1', L2: 'V1', L3: 'W1', PE: true },
  initialInstrumentMode: 'BRIDGE',
  tutorialSteps: [
    {
      id: 'close-yy',
      instruction: 'Feche o motor em YY (Duplo-Estrela).',
      validate: (s) => s.detectedClosing === 'YY',
    },
    {
      id: 'energize-yy',
      instruction: 'Clique em Energizar e confirme 220V por bobina.',
      validate: (s) => s.isEnergized && s.simulationFault === null,
    },
  ],
  checkWin: (s) => ({
    won: s.isEnergized && s.detectedClosing === 'YY' && s.simulationFault === null,
    progress: s.detectedClosing === 'YY' ? 0.65 : 0,
    message: s.detectedClosing === 'YY' ? 'YY pronto — energize!' : 'Monte o fechamento YY.',
  }),
};
