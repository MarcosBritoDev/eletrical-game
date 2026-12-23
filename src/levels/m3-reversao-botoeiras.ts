import { hasContinuity } from '../engine/simulator';
import type { IecSimulationState } from '../engine/types';
import { getContactor, getMotor } from './helpers';
import type { LevelDefinition } from './types';

function withSimulatedState(
  state: IecSimulationState,
  buttons: Readonly<Record<string, boolean>>,
  contactors: Readonly<Record<string, boolean>>
): IecSimulationState {
  return {
    ...state,
    components: state.components.map((component) => {
      if (component.kind === 'PUSHBUTTON' && component.id in buttons) {
        return { ...component, pressed: buttons[component.id] };
      }
      if (component.kind === 'CONTACTOR' && component.id in contactors) {
        return { ...component, energized: contactors[component.id] };
      }
      return component;
    }),
  };
}

function hasSafeMutualInterlock(state: IecSimulationState): boolean {
  const crossLockK1 = hasContinuity(state, 'K2:22', 'K1:A1');
  const crossLockK2 = hasContinuity(state, 'K1:22', 'K2:A1');

  const k1BlockedWhenK2On = !hasContinuity(
    withSimulatedState(state, { S0: false, S1: true, S2: true }, { K1: false, K2: true }),
    'Q1:T1',
    'K1:A1'
  );
  const k2BlockedWhenK1On = !hasContinuity(
    withSimulatedState(state, { S0: false, S1: true, S2: true }, { K1: true, K2: false }),
    'Q1:T1',
    'K2:A1'
  );

  return crossLockK1 && crossLockK2 && k1BlockedWhenK2On && k2BlockedWhenK1On;
}

export const m3ReversaoBotoeiras: LevelDefinition = {
  id: 'm3-reversao-botoeiras',
  module: 3,
  order: 19,
  title: 'Reversão Segura com Intertravamento Duplo',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Monte a reversão completa mantendo os contatos auxiliares NF cruzados (K1:21–22 e K2:21–22) para impedir energização simultânea de K1 e K2. Teste ambos os sentidos (horário e anti-horário).',
  conceptSummary:
    'Na reversão segura, os comandos de K1 e K2 passam obrigatoriamente pelo contato NF do contator oposto (K2:21–22 antes de K1:A1 e K1:21–22 antes de K2:A1), impedindo curto-circuito entre fases.',
  components: [
    {
      id: 'SRC',
      kind: 'POWER_SOURCE',
      label: 'Rede 380/220V',
      lineToLineVoltage: 380,
      lineToNeutralVoltage: 220,
    },
    { id: 'Q1', kind: 'BREAKER', label: 'Disjuntor-Motor', state: 'closed' },
    { id: 'K1', kind: 'CONTACTOR', label: 'Sentido Horário', energized: false },
    { id: 'K2', kind: 'CONTACTOR', label: 'Sentido Anti-Horário', energized: false },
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
    { id: 'S1', kind: 'PUSHBUTTON', label: 'Horário (NA)', contactType: 'NO', pressed: false },
    { id: 'S2', kind: 'PUSHBUTTON', label: 'Anti-Hor. (NA)', contactType: 'NO', pressed: false },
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
    // Força: Q1 -> K1 -> FT1 -> M1 (Horário: R-S-T)
    { id: 'w-src-q1-r', from: 'SRC:R', to: 'Q1:L1', color: '#18181b' },
    { id: 'w-src-q1-s', from: 'SRC:S', to: 'Q1:L2', color: '#64748b' },
    { id: 'w-src-q1-t', from: 'SRC:T', to: 'Q1:L3', color: '#854d27' },

    { id: 'w-q1-k1-1', from: 'Q1:T1', to: 'K1:L1', color: '#18181b' },
    { id: 'w-q1-k1-2', from: 'Q1:T2', to: 'K1:L2', color: '#64748b' },
    { id: 'w-q1-k1-3', from: 'Q1:T3', to: 'K1:L3', color: '#854d27' },

    { id: 'w-q1-k2-1', from: 'Q1:T1', to: 'K2:L1', color: '#18181b' },
    { id: 'w-q1-k2-2', from: 'Q1:T2', to: 'K2:L2', color: '#64748b' },
    { id: 'w-q1-k2-3', from: 'Q1:T3', to: 'K2:L3', color: '#854d27' },

    { id: 'w-k1-ft1-1', from: 'K1:T1', to: 'FT1:L1', color: '#18181b' },
    { id: 'w-k1-ft1-2', from: 'K1:T2', to: 'FT1:L2', color: '#64748b' },
    { id: 'w-k1-ft1-3', from: 'K1:T3', to: 'FT1:L3', color: '#854d27' },

    { id: 'w-k2-ft1-1', from: 'K2:T1', to: 'FT1:L3', color: '#18181b' },
    { id: 'w-k2-ft1-2', from: 'K2:T2', to: 'FT1:L2', color: '#64748b' },
    { id: 'w-k2-ft1-3', from: 'K2:T3', to: 'FT1:L1', color: '#854d27' },

    { id: 'w-ft1-m1-u', from: 'FT1:T1', to: 'M1:U', color: '#18181b' },
    { id: 'w-ft1-m1-v', from: 'FT1:T2', to: 'M1:V', color: '#64748b' },
    { id: 'w-ft1-m1-w', from: 'FT1:T3', to: 'M1:W', color: '#854d27' },

    // Comando base (jogador fecha os dois ramos intertravados)
    { id: 'wc-q1-ft1', from: 'Q1:T1', to: 'FT1:95', color: '#ef4444' },
    { id: 'wc-ft1-s0', from: 'FT1:96', to: 'S0:1', color: '#ef4444' },
    { id: 'wc-s0-s1', from: 'S0:2', to: 'S1:3', color: '#ef4444' },
    { id: 'wc-s0-s2', from: 'S0:2', to: 'S2:3', color: '#ef4444' },
    { id: 'wc-k1-n', from: 'K1:A2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-k2-n', from: 'K2:A2', to: 'SRC:N', color: '#38bdf8' },
  ],
  tutorialSteps: [
    {
      id: 'hint-branch-k1',
      instruction: 'Ligue o ramo horário com intertravamento: S1:4→K2:21 e K2:22→K1:A1.',
      highlightTerminals: ['S1:4', 'K2:21', 'K2:22', 'K1:A1'],
      validate: (state) =>
        hasContinuity(state, 'S1:4', 'K2:21') && hasContinuity(state, 'K2:22', 'K1:A1'),
    },
    {
      id: 'hint-branch-k2',
      instruction: 'Ligue o ramo anti-horário com intertravamento: S2:4→K1:21 e K1:22→K2:A1.',
      highlightTerminals: ['S2:4', 'K1:21', 'K1:22', 'K2:A1'],
      validate: (state) => hasSafeMutualInterlock(state),
    },
    {
      id: 'hint-test-both',
      instruction:
        'Teste S1 (RUNNING_CW) e S2 (RUNNING_CCW) confirmando que K1 e K2 nunca fecham juntos.',
      validate: (state, ui) => {
        const motor = getMotor(state, 'M1');
        return Boolean(
          hasSafeMutualInterlock(state) &&
            (ui.testedCw || motor?.state === 'RUNNING_CW') &&
            (ui.testedCcw || motor?.state === 'RUNNING_CCW')
        );
      },
    },
  ],
  winCondition: (state, ui) => {
    const motor = getMotor(state, 'M1');
    const k1 = getContactor(state, 'K1');
    const k2 = getContactor(state, 'K2');

    if (state.shortCircuit?.active) {
      return { won: false, progress: 0, message: 'Curto-circuito! Revise os intertravamentos.' };
    }

    if (k1?.energized && k2?.energized) {
      return {
        won: false,
        progress: 0,
        message: 'Falha crítica: K1 e K2 energizados simultaneamente!',
      };
    }

    const interlocked = hasSafeMutualInterlock(state);
    if (!interlocked) {
      return {
        won: false,
        progress: 0.25,
        message: 'Feche S1:4→K2:21→K2:22→K1:A1 e S2:4→K1:21→K1:22→K2:A1.',
      };
    }

    const cwTested = Boolean(ui.testedCw || motor?.state === 'RUNNING_CW');
    const ccwTested = Boolean(ui.testedCcw || motor?.state === 'RUNNING_CCW');

    if (cwTested && ccwTested) {
      return {
        won: true,
        progress: 1,
        message: 'Reversão segura validada nos dois sentidos sem energização simultânea!',
      };
    }

    return {
      won: false,
      progress: cwTested || ccwTested ? 0.8 : 0.55,
      message: !cwTested
        ? 'Teste o sentido horário acionando S1.'
        : 'Agora teste o sentido anti-horário acionando S2.',
    };
  },
  maxScore: 1600,
  penalties: {
    shortCircuit: 350,
    energizedContinuity: 150,
    unnecessaryReplacement: 150,
  },
  parTimeSec: 140,
};
