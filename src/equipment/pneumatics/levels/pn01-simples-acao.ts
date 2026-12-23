import type { PneumaticsLevelDefinition } from '../types';

export const pn01SimplesAcao: PneumaticsLevelDefinition = {
  id: 'pn01-simples-acao',
  module: 0,
  order: 1,
  title: 'Cilindro de Simples Ação (1A)',
  difficulty: 'INICIANTE',
  briefing:
    'Segure o botão manual da válvula 3/2 para avançar o cilindro de simples ação 1A até 1B2. Depois solte e observe o retorno por mola.',
  conceptSummary:
    'Cilindros de simples ação recebem ar apenas para avançar; uma mola interna traz o êmbolo de volta quando o ar escapa.',
  maxScore: 1000,
  parTimeSec: 45,
  initialControlMode: 'MANUAL_ONLY',
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A (Simples Ação)', type: 'SINGLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '3_2_NF', extendSolenoid: 'Y1' },
  ],
  tutorialSteps: [
    {
      id: 'extend',
      instruction: 'Segure o botão manual (Override) na válvula 3/2 até 1A avançar.',
      validate: (s) => s.hasExtendedOnce,
    },
    {
      id: 'retract',
      instruction: 'Solte o botão e veja a mola recuar 1A até 1B1.',
      validate: (s) => s.hasRetractedAfterExtend,
    },
  ],
  checkWin: (s) => ({
    won: s.hasExtendedOnce && s.hasRetractedAfterExtend,
    progress: s.hasExtendedOnce ? (s.hasRetractedAfterExtend ? 1 : 0.6) : 0,
    message: s.hasExtendedOnce ? 'Solte para recuar por mola!' : 'Acione a válvula 3/2.',
  }),
};
