import { hasMeasuredCoilToGround } from '../solver';
import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';
import { pct } from './helpers';

export const m15IsolacaoBobinaCarcaca: MotorLevelDefinition = {
  id: 'm15-isolacao-bobina-carcaca',
  module: 3,
  order: 15,
  title: 'Bobina x Carcaça (MΩ)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Meça as 3 fases (U, V e W) contra a carcaça (PE) usando o megômetro em 500V CC. Todas estão > 500 MΩ — aprove o motor para partida.',
  conceptSummary:
    'Leitura > 100 MΩ indica isolação excelente; 1–5 MΩ pede secagem; < 0.5 MΩ indica isolação rompida.',
  maxScore: 1400,
  parTimeSec: 100,
  terminalCount: 6,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  initialInstrumentMode: 'MEG_500',
  showMaintenanceActions: true,
  tutorialSteps: [
    {
      id: 'meg-3',
      instruction: 'Em 500V, meça U1 ↔ PE, V1 ↔ PE e W1 ↔ PE.',
      validate: (s) =>
        hasMeasuredCoilToGround(s, 'MEG_500', ['U1', 'U2']) &&
        hasMeasuredCoilToGround(s, 'MEG_500', ['V1', 'V2']) &&
        hasMeasuredCoilToGround(s, 'MEG_500', ['W1', 'W2']),
    },
    {
      id: 'approve',
      instruction: 'Registre o laudo: Aprovar para Partida.',
      validate: (s) => s.submittedVerdict === 'APPROVE',
    },
  ],
  checkWin: (s) => {
    const u = hasMeasuredCoilToGround(s, 'MEG_500', ['U1', 'U2']);
    const v = hasMeasuredCoilToGround(s, 'MEG_500', ['V1', 'V2']);
    const w = hasMeasuredCoilToGround(s, 'MEG_500', ['W1', 'W2']);
    const done = Number(u) + Number(v) + Number(w) + Number(s.submittedVerdict === 'APPROVE');
    return {
      won: done === 4,
      progress: pct(done, 4),
      message: `${done}/4 verificações concluídas.`,
    };
  },
};
