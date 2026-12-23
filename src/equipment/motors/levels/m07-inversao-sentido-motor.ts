import { getQuickClosingBridges } from '../solver';
import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';

export const m07InversaoSentidoMotor: MotorLevelDefinition = {
  id: 'm07-inversao-sentido-motor',
  module: 1,
  order: 7,
  title: 'Invertendo o Sentido de Giro',
  difficulty: 'INICIANTE',
  briefing:
    'O motor está fechado em Y e girando no sentido horário (CW), mas a bomba exige sentido anti-horário (CCW). Inverta duas fases (L1 e L3) e energize.',
  conceptSummary:
    'Para inverter o giro de um motor trifásico, basta trocar quaisquer duas fases da alimentação (ex.: L1 ↔ L3).',
  maxScore: 1100,
  parTimeSec: 75,
  terminalCount: 6,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  initialBridges: getQuickClosingBridges(6, 'Y'),
  initialSupply: { L1: 'U1', L2: 'V1', L3: 'W1', PE: true },
  initialInstrumentMode: 'FEED',
  tutorialSteps: [
    {
      id: 'swap',
      instruction: 'Use o botão Inverter L1 ↔ L3 (ou reconecte em FEED) sem alterar as pontes Y.',
      validate: (s) => s.supply.L1 === 'W1' && s.supply.L3 === 'U1',
    },
    {
      id: 'energize-ccw',
      instruction: 'Energize e confirme o giro CCW (anti-horário).',
      validate: (s) => s.isEnergized && s.rotation === 'CCW' && s.simulationFault === null,
    },
  ],
  checkWin: (s) => ({
    won: s.isEnergized && s.rotation === 'CCW' && s.simulationFault === null,
    progress: s.supply.L1 !== 'U1' && s.supply.L3 !== 'W1' ? 0.6 : 0,
    message:
      s.rotation === 'CCW'
        ? 'Sentido invertido para CCW!'
        : 'Inverta L1 e L3 e energize em CCW.',
  }),
};
