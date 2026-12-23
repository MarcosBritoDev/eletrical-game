import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';

export const m04FechamentoEstrela380: MotorLevelDefinition = {
  id: 'm04-fechamento-estrela-380',
  module: 1,
  order: 4,
  title: 'Fechamento Estrela (Y) em 380 V',
  difficulty: 'INICIANTE',
  briefing:
    'A rede é 380V trifásica e o motor é 220/380 V. Feche o ponto estrela unindo U2–V2–W2, alimente U1–V1–W1 com L1–L2–L3 e energize o motor.',
  conceptSummary:
    'Na ligação Estrela (Y), as pontas finais (U2, V2, W2) se unem em um ponto comum e cada bobina recebe 220V.',
  maxScore: 1100,
  parTimeSec: 75,
  terminalCount: 6,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  initialSupply: { L1: 'U1', L2: 'V1', L3: 'W1', PE: true },
  initialInstrumentMode: 'BRIDGE',
  tutorialSteps: [
    {
      id: 'bridge-star',
      instruction: 'Crie pontes unindo U2–V2 e V2–W2 para formar o fechamento Y.',
      validate: (s) => s.detectedClosing === 'Y',
    },
    {
      id: 'energize',
      instruction: 'Clique em Energizar para partir o motor em 380V.',
      validate: (s) => s.isEnergized && s.simulationFault === null,
    },
  ],
  checkWin: (s) => ({
    won: s.isEnergized && s.detectedClosing === 'Y' && s.simulationFault === null,
    progress: s.detectedClosing === 'Y' ? 0.6 : 0,
    message:
      s.detectedClosing === 'Y'
        ? 'Fechamento Y pronto — clique em Energizar!'
        : 'Una U2–V2–W2 para fechar em Y.',
  }),
};
