import { hasMeasuredPair } from '../solver';
import { MOTOR_DEFAULT_NAMEPLATE_12, type MotorLevelDefinition } from '../types';
import { pct } from './helpers';

export const m09Entendendo12Pontas: MotorLevelDefinition = {
  id: 'm09-entendendo-12-pontas',
  module: 2,
  order: 9,
  title: 'As 6 Bobinas (12 Pontas)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Um motor de 12 pontas tem 6 bobinas: 1–4 (U1–U2), 2–5 (V1–V2), 3–6 (W1–W2), 7–10 (U3–U4), 8–11 (V3–V4) e 9–12 (W3–W4). Use CONT para mapear os 6 pares.',
  conceptSummary:
    'Ative o modo numérico (1..12) para treinar tanto o padrão NEMA/numérico quanto o equivalente IEC (U1..W4).',
  maxScore: 1200,
  parTimeSec: 90,
  terminalCount: 12,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_12,
  initialInstrumentMode: 'CONT',
  tutorialSteps: [
    {
      id: 'find-all-6',
      instruction: 'Em CONT, meça os 6 pares: U1–U2, V1–V2, W1–W2, U3–U4, V3–V4 e W3–W4.',
      validate: (s) =>
        hasMeasuredPair(s, 'CONT', 'U1', 'U2') &&
        hasMeasuredPair(s, 'CONT', 'V1', 'V2') &&
        hasMeasuredPair(s, 'CONT', 'W1', 'W2') &&
        hasMeasuredPair(s, 'CONT', 'U3', 'U4') &&
        hasMeasuredPair(s, 'CONT', 'V3', 'V4') &&
        hasMeasuredPair(s, 'CONT', 'W3', 'W4'),
    },
  ],
  checkWin: (s) => {
    const pairs: [Parameters<typeof hasMeasuredPair>[2], Parameters<typeof hasMeasuredPair>[3]][] = [
      ['U1', 'U2'],
      ['V1', 'V2'],
      ['W1', 'W2'],
      ['U3', 'U4'],
      ['V3', 'V4'],
      ['W3', 'W4'],
    ];
    const done = pairs.filter(([a, b]) => hasMeasuredPair(s, 'CONT', a, b)).length;
    return {
      won: done === 6,
      progress: pct(done, 6),
      message: `${done}/6 bobinas mapeadas em CONT.`,
    };
  },
};
