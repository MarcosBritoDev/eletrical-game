import { hasContinuity } from '../engine/simulator';
import { getBreaker, matchesProbePair } from './helpers';
import type { LevelDefinition } from './types';

export const l09MultimetroCont: LevelDefinition = {
  id: 'l09-multimetro-cont',
  module: 1,
  order: 9,
  title: 'Fio Bom x Fio Rompido (CONT)',
  difficulty: 'INICIANTE',
  briefing:
    'Desligue Q1, selecione CONT e compare um fio inteiro (BIP) com um caminho aberto (OL).',
  conceptSummary:
    'Continuidade (CONT) só se mede com Q1 desligado! Caminho fechado apita (BIP); fio solto ou rompido mostra OL (circuito aberto).',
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
      lit: false,
    },
  ],
  initialWires: [
    { id: 'w-src-q1', from: 'SRC:R', to: 'Q1:L1', color: '#18181b' },
    { id: 'w-q1-h1', from: 'Q1:T1', to: 'H1:X1', color: '#ef4444' },
  ],
  tutorialSteps: [
    {
      id: 's1-turn-off-q1',
      instruction: 'Regra de ouro: desligue Q1 antes de usar o modo CONT.',
      highlightTerminals: ['Q1:L1', 'Q1:T1'],
      validate: (state) => getBreaker(state, 'Q1')?.state === 'open',
    },
    {
      id: 's2-select-cont',
      instruction: 'Agora mude o multímetro para CONT (continuidade).',
      highlightTool: 'CONT',
      validate: (_state, ui) => ui.multimeterMode === 'CONT',
    },
    {
      id: 's3-check-bip',
      instruction: 'Meça entre Q1:T1 e H1:X1. Fio inteiro = BIP!',
      highlightTerminals: ['Q1:T1', 'H1:X1'],
      highlightTool: 'probe_red',
      validate: (state, ui) =>
        ui.multimeterMode === 'CONT' &&
        getBreaker(state, 'Q1')?.state === 'open' &&
        matchesProbePair(ui.probeRed, ui.probeBlack, 'Q1:T1', 'H1:X1') &&
        hasContinuity(state, 'Q1:T1', 'H1:X1'),
    },
    {
      id: 's4-check-ol',
      instruction: 'Agora meça entre H1:X2 e SRC:N. Sem fio = OL (aberto)!',
      highlightTerminals: ['H1:X2', 'SRC:N'],
      validate: (state, ui) =>
        ui.multimeterMode === 'CONT' &&
        getBreaker(state, 'Q1')?.state === 'open' &&
        matchesProbePair(ui.probeRed, ui.probeBlack, 'H1:X2', 'SRC:N') &&
        !hasContinuity(state, 'H1:X2', 'SRC:N'),
    },
  ],
  winCondition: (state, ui) => {
    const sawAll = ui.tutorialStepIndex === undefined || ui.tutorialStepIndex >= 4;
    const validOpen =
      ui.multimeterMode === 'CONT' &&
      getBreaker(state, 'Q1')?.state === 'open' &&
      matchesProbePair(ui.probeRed, ui.probeBlack, 'H1:X2', 'SRC:N') &&
      !hasContinuity(state, 'H1:X2', 'SRC:N');

    if (sawAll && validOpen) {
      return { won: true, progress: 1, message: 'Perfeito! Você diferenciou BIP de OL com segurança!' };
    }
    return {
      won: false,
      progress: Math.min(0.9, (ui.tutorialStepIndex ?? 0) * 0.25),
      message: 'Desligue Q1, selecione CONT e meça Q1:T1↔H1:X1 e H1:X2↔SRC:N.',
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
