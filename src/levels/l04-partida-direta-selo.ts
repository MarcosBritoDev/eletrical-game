import { hasContinuity } from '../engine/simulator';
import { getButton, getMotor } from './helpers';
import type { LevelDefinition } from './types';

const SEAL_REQUIRED_MS = 2000;

export const l04PartidaDiretaSelo: LevelDefinition = {
  id: 'l04-partida-direta-selo',
  module: 2,
  order: 12,
  title: 'Partida Direta com Selo',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'A força já está pronta. Feche o contato auxiliar de selo (K1:13–14) em paralelo com S1 para manter M1 ligado após soltar o botão.',
  conceptSummary:
    'O contato de selo (K1:13–14 em paralelo com S1) realimenta a bobina de K1 após o pulso inicial, dispensando manter o dedo no botão.',
  components: [
    {
      id: 'SRC',
      kind: 'POWER_SOURCE',
      label: 'Rede 380/220V',
      lineToLineVoltage: 380,
      lineToNeutralVoltage: 220,
    },
    { id: 'Q1', kind: 'BREAKER', label: 'Disjuntor-Motor', state: 'closed' },
    { id: 'K1', kind: 'CONTACTOR', label: 'Contator Principal', energized: false },
    {
      id: 'FT1',
      kind: 'THERMAL_RELAY',
      label: 'Relé Térmico',
      settingCurrentA: 10,
      overloadAccumMs: 0,
      overloadTripThresholdMs: 2000,
      tripped: false,
      measuredCurrentA: 0,
    },
    { id: 'S0', kind: 'PUSHBUTTON', label: 'Desliga (NF)', contactType: 'NC', pressed: false },
    { id: 'S1', kind: 'PUSHBUTTON', label: 'Liga (NA)', contactType: 'NO', pressed: false },
    { id: 'H1', kind: 'LAMP', label: 'Motor Ligado', lit: false },
    {
      id: 'M1',
      kind: 'MOTOR',
      label: 'Motor Trifásico',
      nominalCurrentA: 8.5,
      state: 'STOPPED',
      currentA: 0,
      connectedPhases: { U: [], V: [], W: [] },
    },
  ],
  initialWires: [
    { id: 'w-src-q1-r', from: 'SRC:R', to: 'Q1:L1', color: '#18181b' },
    { id: 'w-src-q1-s', from: 'SRC:S', to: 'Q1:L2', color: '#64748b' },
    { id: 'w-src-q1-t', from: 'SRC:T', to: 'Q1:L3', color: '#854d27' },

    { id: 'w-q1-k1-1', from: 'Q1:T1', to: 'K1:L1', color: '#18181b' },
    { id: 'w-q1-k1-2', from: 'Q1:T2', to: 'K1:L2', color: '#64748b' },
    { id: 'w-q1-k1-3', from: 'Q1:T3', to: 'K1:L3', color: '#854d27' },

    { id: 'w-k1-ft1-1', from: 'K1:T1', to: 'FT1:L1', color: '#18181b' },
    { id: 'w-k1-ft1-2', from: 'K1:T2', to: 'FT1:L2', color: '#64748b' },
    { id: 'w-k1-ft1-3', from: 'K1:T3', to: 'FT1:L3', color: '#854d27' },

    { id: 'w-ft1-m1-u', from: 'FT1:T1', to: 'M1:U', color: '#18181b' },
    { id: 'w-ft1-m1-v', from: 'FT1:T2', to: 'M1:V', color: '#64748b' },
    { id: 'w-ft1-m1-w', from: 'FT1:T3', to: 'M1:W', color: '#854d27' },

    { id: 'wc-q1-ft1', from: 'Q1:T1', to: 'FT1:95', color: '#ef4444' },
    { id: 'wc-ft1-s0', from: 'FT1:96', to: 'S0:1', color: '#ef4444' },
    { id: 'wc-s0-s1', from: 'S0:2', to: 'S1:3', color: '#ef4444' },
    { id: 'wc-s0-k1-13', from: 'S0:2', to: 'K1:13', color: '#ef4444' },
    { id: 'wc-s1-k1-a1', from: 'S1:4', to: 'K1:A1', color: '#ef4444' },
    { id: 'wc-k1-n', from: 'K1:A2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-h1-x1', from: 'K1:A1', to: 'H1:X1', color: '#ef4444' },
    { id: 'wc-h1-x2', from: 'H1:X2', to: 'SRC:N', color: '#38bdf8' },
  ],
  tutorialSteps: [
    {
      id: 'hint-seal',
      instruction: 'Dica: feche o selo ligando K1:14 até K1:A1 (ou S1:4).',
      highlightTerminals: ['K1:14', 'K1:A1'],
      validate: (state) => hasContinuity(state, 'K1:14', 'K1:A1'),
    },
    {
      id: 'hint-pulse',
      instruction: 'Pressione e solte S1 para comprovar que M1 permanece girando por 2s.',
      validate: (state, ui) => {
        const motor = getMotor(state, 'M1');
        const s1 = getButton(state, 'S1');
        return motor?.state === 'RUNNING_CW' && !s1?.pressed && ui.sealHoldMs >= SEAL_REQUIRED_MS;
      },
    },
  ],
  winCondition: (state, ui) => {
    const motor = getMotor(state, 'M1');
    const s1 = getButton(state, 'S1');
    if (motor?.state === 'RUNNING_CW' && !s1?.pressed) {
      const progress = Math.min(1, ui.sealHoldMs / SEAL_REQUIRED_MS);
      if (ui.sealHoldMs >= SEAL_REQUIRED_MS) {
        return { won: true, progress: 1, message: 'Partida direta com selo validada!' };
      }
      return {
        won: false,
        progress,
        message: `Validando selo: ${(ui.sealHoldMs / 1000).toFixed(1)}s / 2.0s`,
      };
    }
    return {
      won: false,
      progress: 0,
      message: 'Feche K1:14→K1:A1, aperte e solte S1.',
    };
  },
  maxScore: 1200,
  penalties: {
    shortCircuit: 300,
    energizedContinuity: 150,
    unnecessaryReplacement: 150,
  },
  parTimeSec: 90,
};
