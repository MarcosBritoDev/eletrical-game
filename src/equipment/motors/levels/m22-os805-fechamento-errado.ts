import { getQuickClosingBridges } from '../solver';
import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';

export const m22Os805FechamentoErrado: MotorLevelDefinition = {
  id: 'm22-os805-fechamento-errado',
  module: 4,
  order: 22,
  orderNumber: 'OS #805',
  title: 'Fechamento Trocado na Caixa',
  difficulty: 'AVANCADO',
  briefing:
    'A equipe trocou o motor numa rede 220V, mas deixou as pontes em Estrela (Y)! O motor partiu fraco e sem torque. Refaça em Triângulo (Δ) e energize sem erro.',
  conceptSummary:
    'Sempre confira a tensão da rede x fechamento na placa após qualquer troca de motor.',
  maxScore: 1900,
  parTimeSec: 160,
  terminalCount: 6,
  lineVoltageV: 220,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  initialFault: 'WRONG_TERMINAL_CONNECTION',
  initialBridges: getQuickClosingBridges(6, 'Y'),
  initialSupply: { L1: 'U1', L2: 'V1', L3: 'W1', PE: true },
  initialInstrumentMode: 'BRIDGE',
  tutorialSteps: [
    {
      id: 'fix-delta',
      instruction: 'Limpe as pontes de Y e feche em Triângulo (Δ) para 220V.',
      validate: (s) => s.detectedClosing === 'DELTA',
    },
    {
      id: 'energize',
      instruction: 'Energize e confirme 220V por bobina sem subtensão.',
      validate: (s) => s.isEnergized && s.simulationFault === null,
    },
  ],
  checkWin: (s) => ({
    won: s.isEnergized && s.detectedClosing === 'DELTA' && s.simulationFault === null,
    progress: s.detectedClosing === 'DELTA' ? 0.65 : 0,
    message:
      s.detectedClosing === 'DELTA'
        ? 'Fechamento Δ pronto — energize!'
        : 'Troque Y por Δ para rede 220V.',
  }),
};
