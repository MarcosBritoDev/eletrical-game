import { measureVoltage } from '../engine/simulator';
import { matchesProbePair } from './helpers';
import type { LevelDefinition } from './types';

export const l08MultimetroVac: LevelDefinition = {
  id: 'l08-multimetro-vac',
  module: 1,
  order: 8,
  title: 'Medindo Tensão (VAC)',
  difficulty: 'INICIANTE',
  briefing:
    'Use o multímetro em VAC para medir 220V (Q1:T1 e SRC:N), 380V (SRC:R e SRC:S) e 0V no mesmo fio (Q1:T1 e H1:X1).',
  conceptSummary:
    'Em tensão alternada (VAC), medimos com o circuito ligado: FASE-NEUTRO dá 220V, FASE-FASE dá 380V e dois pontos do mesmo fio dão 0V.',
  components: [
    {
      id: 'SRC',
      kind: 'POWER_SOURCE',
      label: 'Rede 380/220V',
      lineToLineVoltage: 380,
      lineToNeutralVoltage: 220,
    },
    {
      id: 'Q1',
      kind: 'BREAKER',
      label: 'Disjuntor Geral',
      state: 'closed',
    },
    {
      id: 'H1',
      kind: 'LAMP',
      label: 'Lâmpada',
      lit: true,
    },
  ],
  initialWires: [
    { id: 'w-src-q1', from: 'SRC:R', to: 'Q1:L1', color: '#18181b' },
    { id: 'w-q1-h1', from: 'Q1:T1', to: 'H1:X1', color: '#ef4444' },
    { id: 'w-h1-n', from: 'H1:X2', to: 'SRC:N', color: '#38bdf8' },
  ],
  tutorialSteps: [
    {
      id: 's1-select-vac',
      instruction: 'Selecione o modo VAC no multímetro ou na barra de ferramentas.',
      highlightTool: 'VAC',
      validate: (_state, ui) => ui.multimeterMode === 'VAC',
    },
    {
      id: 's2-measure-220',
      instruction: 'Coloque as pontas em Q1:T1 e SRC:N para ler 220V (FASE + NEUTRO).',
      highlightTerminals: ['Q1:T1', 'SRC:N'],
      highlightTool: 'probe_red',
      validate: (state, ui) =>
        ui.multimeterMode === 'VAC' &&
        matchesProbePair(ui.probeRed, ui.probeBlack, 'Q1:T1', 'SRC:N') &&
        measureVoltage(state, 'Q1:T1', 'SRC:N') === 220,
    },
    {
      id: 's3-measure-380',
      instruction: 'Agora meça entre SRC:R e SRC:S para ler 380V (FASE + FASE).',
      highlightTerminals: ['SRC:R', 'SRC:S'],
      validate: (state, ui) =>
        ui.multimeterMode === 'VAC' &&
        matchesProbePair(ui.probeRed, ui.probeBlack, 'SRC:R', 'SRC:S') &&
        measureVoltage(state, 'SRC:R', 'SRC:S') === 380,
    },
    {
      id: 's4-measure-0v',
      instruction: 'Por fim, meça entre Q1:T1 e H1:X1. Mesmo fio ligado = 0V!',
      highlightTerminals: ['Q1:T1', 'H1:X1'],
      validate: (state, ui) =>
        ui.multimeterMode === 'VAC' &&
        matchesProbePair(ui.probeRed, ui.probeBlack, 'Q1:T1', 'H1:X1') &&
        measureVoltage(state, 'Q1:T1', 'H1:X1') === 0,
    },
  ],
  winCondition: (state, ui) => {
    const sawAll = ui.tutorialStepIndex === undefined || ui.tutorialStepIndex >= 4;
    const validZero =
      ui.multimeterMode === 'VAC' &&
      matchesProbePair(ui.probeRed, ui.probeBlack, 'Q1:T1', 'H1:X1') &&
      measureVoltage(state, 'Q1:T1', 'H1:X1') === 0;

    if (sawAll && validZero) {
      return { won: true, progress: 1, message: 'Leituras de 220V, 380V e 0V concluídas!' };
    }
    return {
      won: false,
      progress: Math.min(0.9, (ui.tutorialStepIndex ?? 0) * 0.25),
      message: 'Siga os passos em VAC: meça 220V, 380V e 0V.',
    };
  },
  maxScore: 1000,
  penalties: {
    shortCircuit: 250,
    energizedContinuity: 200,
    unnecessaryReplacement: 100,
  },
  parTimeSec: 60,
};
