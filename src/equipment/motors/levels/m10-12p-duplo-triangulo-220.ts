import { MOTOR_DEFAULT_NAMEPLATE_12, type MotorLevelDefinition } from '../types';

export const m10_12pDuploTriangulo220: MotorLevelDefinition = {
  id: 'm10-12p-duplo-triangulo-220',
  module: 2,
  order: 10,
  title: 'Duplo-Triângulo (ΔΔ) em 220 V',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Feche o motor de 12 pontas em Duplo-Triângulo (ΔΔ) para rede 220V: una (1–7–6–12 / U1–U3–W2–W4), (2–8–4–10 / V1–V3–U2–U4) e (3–9–5–11 / W1–W3–V2–V4), depois energize.',
  conceptSummary:
    'Em 220V no motor 12 pontas, as 6 bobinas operam em paralelo-triângulo (ΔΔ), recebendo 220V cada.',
  maxScore: 1400,
  parTimeSec: 120,
  terminalCount: 12,
  lineVoltageV: 220,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_12,
  allowQuickClosingToggle: true,
  initialSupply: { L1: 'U1', L2: 'V1', L3: 'W1', PE: true },
  initialInstrumentMode: 'BRIDGE',
  tutorialSteps: [
    {
      id: 'close-dd',
      instruction: 'Feche em ΔΔ (Duplo-Triângulo) manualmente ou pelo painel de fechamento rápido.',
      validate: (s) => s.detectedClosing === 'DD',
    },
    {
      id: 'energize-dd',
      instruction: 'Clique em Energizar para confirmar 220V nas bobinas.',
      validate: (s) => s.isEnergized && s.simulationFault === null,
    },
  ],
  checkWin: (s) => ({
    won: s.isEnergized && s.detectedClosing === 'DD' && s.simulationFault === null,
    progress: s.detectedClosing === 'DD' ? 0.65 : 0,
    message: s.detectedClosing === 'DD' ? 'ΔΔ pronto — energize!' : 'Monte o fechamento ΔΔ.',
  }),
};
