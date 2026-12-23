import { getQuickClosingBridges, hasMeasuredPair } from '../solver';
import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';
import { pct } from './helpers';

export const m16IsolacaoEntreBobinas: MotorLevelDefinition = {
  id: 'm16-isolacao-entre-bobinas',
  module: 3,
  order: 16,
  title: 'Isolação Entre Fases',
  difficulty: 'AVANCADO',
  briefing:
    'O motor chegou fechado em Y. Primeiro abra todas as pontes de fechamento e depois megômetre a isolação entre as bobinas: U1 ↔ V1, V1 ↔ W1 e U1 ↔ W1.',
  conceptSummary:
    'Testar isolação entre fases só funciona com as pontes removidas; caso contrário, o megômetro lê 0.0 MΩ.',
  maxScore: 1400,
  parTimeSec: 100,
  terminalCount: 6,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  initialBridges: getQuickClosingBridges(6, 'Y'),
  initialInstrumentMode: 'MEG_500',
  tutorialSteps: [
    {
      id: 'open-bridges',
      instruction: 'Clique em Abrir Pontes para separar as 3 bobinas.',
      validate: (s) => s.bridges.length === 0,
    },
    {
      id: 'meg-between',
      instruction: 'Em 500V, meça U1 ↔ V1, V1 ↔ W1 e U1 ↔ W1.',
      validate: (s) =>
        hasMeasuredPair(s, 'MEG_500', 'U1', 'V1') &&
        hasMeasuredPair(s, 'MEG_500', 'V1', 'W1') &&
        hasMeasuredPair(s, 'MEG_500', 'U1', 'W1'),
    },
  ],
  checkWin: (s) => {
    const noBridges = s.bridges.length === 0;
    const uv = hasMeasuredPair(s, 'MEG_500', 'U1', 'V1');
    const vw = hasMeasuredPair(s, 'MEG_500', 'V1', 'W1');
    const uw = hasMeasuredPair(s, 'MEG_500', 'U1', 'W1');
    const done = Number(noBridges) + Number(uv) + Number(vw) + Number(uw);
    return {
      won: done === 4,
      progress: pct(done, 4),
      message: `${done}/4 etapas concluídas.`,
    };
  },
};
