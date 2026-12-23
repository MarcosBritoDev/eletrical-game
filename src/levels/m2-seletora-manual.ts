import { hasContinuity } from '../engine/simulator';
import type { IecSimulationState } from '../engine/types';
import { getButton, getContactor, getLamp, getMotor } from './helpers';
import type { LevelDefinition } from './types';

function withButtonStates(
  state: IecSimulationState,
  overrides: Readonly<Record<string, boolean>>
): IecSimulationState {
  return {
    ...state,
    components: state.components.map((component) => {
      if (component.kind === 'PUSHBUTTON' && component.id in overrides) {
        return { ...component, pressed: overrides[component.id] };
      }
      return component;
    }),
  };
}

function isSelectorEnablingManualCommand(state: IecSimulationState): boolean {
  const s2 = getButton(state, 'S2');
  const s1 = getButton(state, 'S1');
  const h2 = getLamp(state, 'H2');
  if (!s2 || !s1 || !h2) {
    return false;
  }

  const withS2OpenAndS1Pressed = withButtonStates(state, { S0: false, S2: false, S1: true });
  const withS2ClosedAndS1Pressed = withButtonStates(state, { S0: false, S2: true, S1: true });
  const withS2ClosedOnly = withButtonStates(state, { S0: false, S2: true, S1: false });

  const blockedWhenS2Open =
    !hasContinuity(withS2OpenAndS1Pressed, 'Q1:T1', 'K1:A1') &&
    !hasContinuity(withS2OpenAndS1Pressed, 'Q1:T1', 'S1:3');

  const enabledWhenS2Closed = hasContinuity(withS2ClosedAndS1Pressed, 'Q1:T1', 'K1:A1');
  const h2ActiveWhenS2Closed = hasContinuity(withS2ClosedOnly, 'Q1:T1', 'H2:X1');

  return blockedWhenS2Open && enabledWhenS2Closed && h2ActiveWhenS2Closed;
}

export const m2SeletoraManual: LevelDefinition = {
  id: 'm2-seletora-manual',
  module: 2,
  order: 17,
  title: 'Partida Direta com Seletora Manual (S2)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Ligue a chave seletora S2 (NA) em série antes de S1 para habilitar o comando manual de M1, alimentando também o sinaleiro H2 para indicar que o modo manual está ativo.',
  conceptSummary:
    'A seletora S2 (NA) em série antes de S1 cria uma habilitação de comando: com S2 aberta, pressionar S1 não energiza K1; com S2 fechada, H2 sinaliza modo manual e S1 aciona M1.',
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
    {
      id: 'S2',
      kind: 'PUSHBUTTON',
      label: 'Seletora Manual (NA)',
      contactType: 'NO',
      pressed: false,
    },
    { id: 'H1', kind: 'LAMP', label: 'Motor Ligado', lit: false },
    { id: 'H2', kind: 'LAMP', label: 'Modo Manual Ativo', lit: false },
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
    { id: 'wc-s1-k1-a1', from: 'S1:4', to: 'K1:A1', color: '#ef4444' },
    { id: 'wc-k1-seal', from: 'K1:14', to: 'K1:A1', color: '#ef4444' },
    { id: 'wc-k1-n', from: 'K1:A2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-h1-x1', from: 'K1:A1', to: 'H1:X1', color: '#ef4444' },
    { id: 'wc-h1-x2', from: 'H1:X2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-h2-x2', from: 'H2:X2', to: 'SRC:N', color: '#38bdf8' },
  ],
  tutorialSteps: [
    {
      id: 'hint-s0-s2',
      instruction: 'Ligue a saída de S0 (S0:2) até a entrada da seletora S2 (S2:3).',
      highlightTerminals: ['S0:2', 'S2:3'],
      validate: (state) => hasContinuity(state, 'S0:2', 'S2:3'),
    },
    {
      id: 'hint-s2-s1-h2',
      instruction:
        'Ligue S2:4 até S1:3, K1:13 (selo) e H2:X1 para habilitar o comando manual e o sinaleiro.',
      highlightTerminals: ['S2:4', 'S1:3', 'K1:13', 'H2:X1'],
      validate: (state) => isSelectorEnablingManualCommand(state),
    },
    {
      id: 'hint-run-manual',
      instruction:
        'Com S2 aberta, S1 não liga K1. Acione S2 (H2 acende) e pressione S1 para partir M1.',
      validate: (state) => {
        const s2 = getButton(state, 'S2');
        const h2 = getLamp(state, 'H2');
        const k1 = getContactor(state, 'K1');
        const motor = getMotor(state, 'M1');
        return Boolean(
          isSelectorEnablingManualCommand(state) &&
            s2?.pressed &&
            h2?.lit &&
            k1?.energized &&
            motor?.state === 'RUNNING_CW'
        );
      },
    },
  ],
  winCondition: (state) => {
    const s2 = getButton(state, 'S2');
    const h2 = getLamp(state, 'H2');
    const k1 = getContactor(state, 'K1');
    const motor = getMotor(state, 'M1');
    const configured = isSelectorEnablingManualCommand(state);

    if (!configured) {
      return {
        won: false,
        progress: 0.25,
        message: 'Ligue S0:2→S2:3 e S2:4→S1:3, K1:13 e H2:X1 para habilitar o modo manual.',
      };
    }

    if (!s2?.pressed) {
      return {
        won: false,
        progress: 0.6,
        message: 'S2 aberta bloqueia K1. Habilite S2 para acender H2 e liberar o comando manual.',
      };
    }

    if (h2?.lit && k1?.energized && motor?.state === 'RUNNING_CW') {
      return {
        won: true,
        progress: 1,
        message: 'Comando manual com seletora S2 e sinalização H2 validado!',
      };
    }

    return {
      won: false,
      progress: 0.8,
      message: 'Modo manual ativo (H2 aceso). Pressione S1 para acionar M1.',
    };
  },
  maxScore: 1400,
  penalties: {
    shortCircuit: 300,
    energizedContinuity: 150,
    unnecessaryReplacement: 150,
  },
  parTimeSec: 110,
};
