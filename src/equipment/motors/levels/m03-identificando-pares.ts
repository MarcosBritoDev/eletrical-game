import { hasMeasuredPair } from '../solver';
import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';
import { pct } from './helpers';

export const m03IdentificandoPares: MotorLevelDefinition = {
  id: 'm03-identificando-pares',
  module: 0,
  order: 3,
  title: 'Achando os Pares (CONT)',
  difficulty: 'INICIANTE',
  briefing:
    'Com o motor desligado e sem pontes, use o multímetro em CONT para confirmar os 3 pares de bobinas: U1–U2, V1–V2 e W1–W2.',
  conceptSummary:
    'Em CONT, terminais da mesma bobina emitem BEEP; terminais de bobinas diferentes exibem OL.',
  maxScore: 1000,
  parTimeSec: 60,
  terminalCount: 6,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  initialInstrumentMode: 'CONT',
  tutorialSteps: [
    {
      id: 'pair-u',
      instruction: 'Em CONT, clique em U1 e depois em U2 para achar a bobina U.',
      validate: (s) => hasMeasuredPair(s, 'CONT', 'U1', 'U2'),
    },
    {
      id: 'pair-v',
      instruction: 'Agora meça V1 e V2 para confirmar a bobina V.',
      validate: (s) => hasMeasuredPair(s, 'CONT', 'V1', 'V2'),
    },
    {
      id: 'pair-w',
      instruction: 'Por último, meça W1 e W2 para confirmar a bobina W.',
      validate: (s) => hasMeasuredPair(s, 'CONT', 'W1', 'W2'),
    },
  ],
  checkWin: (s) => {
    const u = hasMeasuredPair(s, 'CONT', 'U1', 'U2');
    const v = hasMeasuredPair(s, 'CONT', 'V1', 'V2');
    const w = hasMeasuredPair(s, 'CONT', 'W1', 'W2');
    const done = Number(u) + Number(v) + Number(w);
    return {
      won: done === 3,
      progress: pct(done, 3),
      message: `${done}/3 pares confirmados em CONT.`,
    };
  },
};
