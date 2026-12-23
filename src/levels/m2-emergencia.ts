import { hasContinuity } from '../engine/simulator';
import type { IecSimulationState } from '../engine/types';
import { getButton, getContactor, getMotor } from './helpers';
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

function isEmergencyStopInSeriesBeforeCommand(state: IecSimulationState): boolean {
  const s0e = getButton(state, 'S0E');
  const s0 = getButton(state, 'S0');
  const s1 = getButton(state, 'S1');
  if (!s0e || !s0 || !s1) {
    return false;
  }

  const withS0eReleased = withButtonStates(state, { S0E: false, S0: false, S1: false });
  const withS0ePressed = {
    ...withButtonStates(state, { S0E: true, S0: false, S1: true }),
    components: withButtonStates(state, { S0E: true, S0: false, S1: true }).components.map(
      (component) =>
        component.kind === 'CONTACTOR' && component.id === 'K1'
          ? { ...component, energized: true }
          : component
    ),
  };

  const feedsCommandWhenReleased = hasContinuity(withS0eReleased, 'Q1:T1', 'S0:1');
  const cutsCoilWhenPressed = !hasContinuity(withS0ePressed, 'Q1:T1', 'K1:A1');
  const cutsSealWhenPressed = !hasContinuity(withS0ePressed, 'Q1:T1', 'K1:13');
  const cutsStartButtonWhenPressed = !hasContinuity(withS0ePressed, 'Q1:T1', 'S1:3');

  return (
    feedsCommandWhenReleased &&
    cutsCoilWhenPressed &&
    cutsSealWhenPressed &&
    cutsStartButtonWhenPressed
  );
}

export const m2Emergencia: LevelDefinition = {
  id: 'm2-emergencia',
  module: 2,
  order: 16,
  title: 'Partida Direta com Emergência (S0E)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'A partida direta com selo já está funcionando, mas a botoeira de emergência S0E (NF) está desconectada. Insira S0E em série antes de todo o comando de K1 para desligar imediatamente o motor em caso de emergência.',
  conceptSummary:
    'A botoeira de emergência (NF com trava) deve ser inserida sempre antes de todo o circuito de comando (incluindo o contato de selo K1:13–14), garantindo corte imediato e seguro.',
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
    {
      id: 'S0E',
      kind: 'PUSHBUTTON',
      label: 'Emergência (NF c/ Trava)',
      contactType: 'NC',
      pressed: false,
    },
    { id: 'S0', kind: 'PUSHBUTTON', label: 'Desliga (NF)', contactType: 'NC', pressed: false },
    { id: 'S1', kind: 'PUSHBUTTON', label: 'Liga (NA)', contactType: 'NO', pressed: false },
    { id: 'H1', kind: 'LAMP', label: 'Motor Ligado', lit: false },
    { id: 'H2', kind: 'LAMP', label: 'Alerta de Emergência', lit: false },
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
    { id: 'wc-k1-seal', from: 'K1:14', to: 'K1:A1', color: '#ef4444' },
    { id: 'wc-k1-n', from: 'K1:A2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-h1-x1', from: 'K1:A1', to: 'H1:X1', color: '#ef4444' },
    { id: 'wc-h1-x2', from: 'H1:X2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-h2-x2', from: 'H2:X2', to: 'SRC:N', color: '#38bdf8' },
  ],
  tutorialSteps: [
    {
      id: 'hint-insert-s0e',
      instruction:
        'Remova o cabo FT1:96→S0:1 e ligue S0E em série (FT1:96→S0E:1 e S0E:2→S0:1) antes de todo o comando.',
      highlightTerminals: ['FT1:96', 'S0E:1', 'S0E:2', 'S0:1'],
      validate: (state) => isEmergencyStopInSeriesBeforeCommand(state),
    },
    {
      id: 'hint-test-emergency',
      instruction:
        'Ligue M1 com S1 (selo ativo) e depois acione S0E para confirmar o desligamento imediato.',
      validate: (state) => {
        const s0e = getButton(state, 'S0E');
        const k1 = getContactor(state, 'K1');
        const motor = getMotor(state, 'M1');
        return Boolean(
          isEmergencyStopInSeriesBeforeCommand(state) &&
            s0e?.pressed &&
            !k1?.energized &&
            motor?.state === 'STOPPED'
        );
      },
    },
  ],
  winCondition: (state) => {
    const s0e = getButton(state, 'S0E');
    const k1 = getContactor(state, 'K1');
    const motor = getMotor(state, 'M1');
    const s0eInSeries = isEmergencyStopInSeriesBeforeCommand(state);

    if (!s0eInSeries) {
      return {
        won: false,
        progress: 0.2,
        message: 'Insira S0E (NF) em série antes de S0 e do selo de K1 (remova FT1:96→S0:1).',
      };
    }

    if (s0e?.pressed && !k1?.energized && motor?.state === 'STOPPED') {
      return {
        won: true,
        progress: 1,
        message: 'Parada de emergência S0E validada com corte imediato de K1 e M1!',
      };
    }

    if (motor?.state === 'RUNNING_CW') {
      return {
        won: false,
        progress: 0.8,
        message: 'Motor ligado com selo! Acione S0E para testar o corte de emergência.',
      };
    }

    return {
      won: false,
      progress: 0.55,
      message: 'S0E em série! Ligue M1 por S1 e depois acione S0E para desligar imediatamente.',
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
