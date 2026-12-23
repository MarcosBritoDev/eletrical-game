import { MOTOR_DEFAULT_NAMEPLATE_12, type MotorLevelDefinition } from '../types';

export const m12_12pTrianguloSerie440: MotorLevelDefinition = {
  id: 'm12-12p-triangulo-serie-440',
  module: 2,
  order: 12,
  title: 'Triângulo Série (Δ) em 440 V',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'A planta trabalha em 440V. Coloque os pares em série (U2–U3, V2–V3, W2–W3) e feche o conjunto em Triângulo (U1–W4, V1–U4, W1–V4).',
  conceptSummary:
    'Em 440V, duas bobinas de 220V em série suportam 440V — fechadas em Δ, cada uma recebe 220V exatos.',
  maxScore: 1500,
  parTimeSec: 130,
  terminalCount: 12,
  lineVoltageV: 440,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_12,
  allowQuickClosingToggle: true,
  initialSupply: { L1: 'U1', L2: 'V1', L3: 'W1', PE: true },
  initialInstrumentMode: 'BRIDGE',
  tutorialSteps: [
    {
      id: 'close-ds',
      instruction: 'Feche em Δ Série (440V) e energize para validar.',
      validate: (s) => s.detectedClosing === 'DELTA_SERIE',
    },
    {
      id: 'energize-ds',
      instruction: 'Clique em Energizar e confirme 220V por bobina.',
      validate: (s) => s.isEnergized && s.simulationFault === null,
    },
  ],
  checkWin: (s) => ({
    won: s.isEnergized && s.detectedClosing === 'DELTA_SERIE' && s.simulationFault === null,
    progress: s.detectedClosing === 'DELTA_SERIE' ? 0.65 : 0,
    message:
      s.detectedClosing === 'DELTA_SERIE'
        ? 'Δ Série pronto — energize!'
        : 'Monte o fechamento Δ Série (440V).',
  }),
};
