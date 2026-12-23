import { hasContinuity } from '../engine/simulator';
import type { IecSimulationState, IecTimerComponent } from '../engine/types';
import { getContactor, getMotor } from './helpers';
import type { LevelDefinition } from './types';

function getTimer(state: IecSimulationState, id: string): IecTimerComponent | undefined {
  return state.components.find((c): c is IecTimerComponent => c.kind === 'TIMER' && c.id === id);
}

function withSimulatedState(
  state: IecSimulationState,
  overrides: {
    readonly contactors: Readonly<Record<string, boolean>>;
    readonly timerClosed: boolean;
    readonly s1Pressed?: boolean;
  }
): IecSimulationState {
  return {
    ...state,
    components: state.components.map((component) => {
      if (component.kind === 'CONTACTOR' && component.id in overrides.contactors) {
        return { ...component, energized: overrides.contactors[component.id] };
      }
      if (component.kind === 'TIMER' && component.id === 'KT1') {
        return { ...component, energized: true, contactClosed: overrides.timerClosed };
      }
      if (component.kind === 'PUSHBUTTON' && component.id === 'S1' && overrides.s1Pressed !== undefined) {
        return { ...component, pressed: overrides.s1Pressed };
      }
      return component;
    }),
  };
}

function hasValidStarDeltaCommand(state: IecSimulationState): {
  readonly timerFedWithK1: boolean;
  readonly starPathOk: boolean;
  readonly deltaPathOk: boolean;
  readonly crossInterlockOk: boolean;
} {
  const timerFedWithK1 = hasContinuity(state, 'K1:A1', 'KT1:A1');

  // Durante partida (KT1 aberto, K1 ligado, K2 e K3 desligados): K3 energiza, K2 não.
  const startupState = withSimulatedState(state, {
    contactors: { K1: true, K2: false, K3: false },
    timerClosed: false,
    s1Pressed: false,
  });
  const starTurnsOn = hasContinuity(startupState, 'Q1:T1', 'K3:A1');
  const deltaOffAtStart = !hasContinuity(startupState, 'Q1:T1', 'K2:A1');

  // Após temporização (KT1 fechado, K1 ligado, K2 e K3 desligados): K2 energiza, K3 desliga.
  const runState = withSimulatedState(state, {
    contactors: { K1: true, K2: false, K3: false },
    timerClosed: true,
    s1Pressed: false,
  });
  const deltaTurnsOn = hasContinuity(runState, 'Q1:T1', 'K2:A1');
  const starDropsAfterTimer = !hasContinuity(runState, 'Q1:T1', 'K3:A1');

  // Intertravamento cruzado 21–22 entre K2 e K3.
  const k3BlockedWhenK2On = !hasContinuity(
    withSimulatedState(state, {
      contactors: { K1: true, K2: true, K3: false },
      timerClosed: false,
      s1Pressed: false,
    }),
    'Q1:T1',
    'K3:A1'
  );
  const k2BlockedWhenK3On = !hasContinuity(
    withSimulatedState(state, {
      contactors: { K1: true, K2: false, K3: true },
      timerClosed: true,
      s1Pressed: false,
    }),
    'Q1:T1',
    'K2:A1'
  );

  const starWireOk =
    hasContinuity(state, 'K2:22', 'K3:A1') && hasContinuity(startupState, 'KT1:16', 'K3:A1');
  const deltaWireOk =
    hasContinuity(state, 'K3:22', 'K2:A1') && hasContinuity(runState, 'KT1:18', 'K2:A1');

  return {
    timerFedWithK1,
    starPathOk: starWireOk && starTurnsOn && deltaOffAtStart,
    deltaPathOk: deltaWireOk && deltaTurnsOn && starDropsAfterTimer,
    crossInterlockOk: k3BlockedWhenK2On && k2BlockedWhenK3On,
  };
}

export const m3EstrelaTriangulo: LevelDefinition = {
  id: 'm3-estrela-triangulo',
  module: 3,
  order: 23,
  title: 'Partida Estrela-Triângulo (Y–Δ)',
  difficulty: 'AVANCADO',
  briefing:
    'A força base e o selo de K1 já estão prontos. Complete o comando para que K1 e K3 (Estrela) entrem juntos na partida via KT1:15–16 e, após 4 segundos, K3 desligue e K2 (Triângulo) assuma via KT1:15–18 com intertravamento cruzado 21–22 entre K2 e K3.',
  conceptSummary:
    'Na partida estrela-triângulo, o motor parte com K1 (Linha) + K3 (Estrela) para reduzir a corrente de pico. Quando o temporizador KT1 comuta (15–16 abre e 15–18 fecha), K3 sai e K2 (Triângulo) assume, sempre protegidos por intertravamento elétrico NF cruzado (K2:21–22 e K3:21–22).',
  components: [
    {
      id: 'SRC',
      kind: 'POWER_SOURCE',
      label: 'Rede 380/220V',
      lineToLineVoltage: 380,
      lineToNeutralVoltage: 220,
    },
    { id: 'Q1', kind: 'BREAKER', label: 'Disjuntor-Motor', state: 'closed' },
    { id: 'K1', kind: 'CONTACTOR', label: 'Linha (K1)', energized: false },
    { id: 'K2', kind: 'CONTACTOR', label: 'Triângulo (K2)', energized: false },
    { id: 'K3', kind: 'CONTACTOR', label: 'Estrela (K3)', energized: false },
    {
      id: 'KT1',
      kind: 'TIMER',
      label: 'Temporizador Y–Δ (4s)',
      delayMs: 4000,
      elapsedMs: 0,
      energized: false,
      contactClosed: false,
    },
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
    // Força base: Q1 -> K1 -> FT1 -> M1 (Horário: R-S-T)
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

    { id: 'w-ft1-m1-u', from: 'FT1:T1', to: 'M1:U', color: '#18181b' },
    { id: 'w-ft1-m1-v', from: 'FT1:T2', to: 'M1:V', color: '#64748b' },
    { id: 'w-ft1-m1-w', from: 'FT1:T3', to: 'M1:W', color: '#854d27' },

    // Comando preparado com FT1, S0, S1 e selo de K1 já encaminhados
    { id: 'wc-q1-ft1', from: 'Q1:T1', to: 'FT1:95', color: '#ef4444' },
    { id: 'wc-ft1-s0', from: 'FT1:96', to: 'S0:1', color: '#ef4444' },
    { id: 'wc-s0-s1', from: 'S0:2', to: 'S1:3', color: '#ef4444' },
    { id: 'wc-s0-k1-13', from: 'S0:2', to: 'K1:13', color: '#ef4444' },
    { id: 'wc-s1-k1-a1', from: 'S1:4', to: 'K1:A1', color: '#ef4444' },
    { id: 'wc-k1-seal', from: 'K1:14', to: 'K1:A1', color: '#ef4444' },
    { id: 'wc-k1-n', from: 'K1:A2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-k2-n', from: 'K2:A2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-k3-n', from: 'K3:A2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-kt1-n', from: 'KT1:A2', to: 'SRC:N', color: '#38bdf8' },
  ],
  tutorialSteps: [
    {
      id: 'hint-kt1-feed',
      instruction: 'Energize KT1 junto com K1 (K1:A1→KT1:A1) e alimente o comum KT1:15 (K1:A1→KT1:15).',
      highlightTerminals: ['K1:A1', 'KT1:A1', 'KT1:15'],
      validate: (state) =>
        hasContinuity(state, 'K1:A1', 'KT1:A1') && hasContinuity(state, 'K1:A1', 'KT1:15'),
    },
    {
      id: 'hint-star-branch',
      instruction: 'Monte o ramo Estrela (K3) com intertravamento NF de K2: KT1:16→K2:21 e K2:22→K3:A1.',
      highlightTerminals: ['KT1:16', 'K2:21', 'K2:22', 'K3:A1'],
      validate: (state) =>
        hasContinuity(state, 'KT1:16', 'K2:21') && hasContinuity(state, 'K2:22', 'K3:A1'),
    },
    {
      id: 'hint-delta-branch',
      instruction: 'Monte o ramo Triângulo (K2) com intertravamento NF de K3: KT1:18→K3:21 e K3:22→K2:A1.',
      highlightTerminals: ['KT1:18', 'K3:21', 'K3:22', 'K2:A1'],
      validate: (state) =>
        hasContinuity(state, 'KT1:18', 'K3:21') && hasContinuity(state, 'K3:22', 'K2:A1'),
    },
    {
      id: 'hint-run-yd',
      instruction: 'Pulse S1 e aguarde 4s: observe a transição de K1+K3 (Estrela) para K1+K2 (Triângulo) com M1 em RUNNING_CW.',
      validate: (state) => {
        const k1 = getContactor(state, 'K1');
        const k2 = getContactor(state, 'K2');
        const k3 = getContactor(state, 'K3');
        const motor = getMotor(state, 'M1');
        return Boolean(
          k1?.energized && !k3?.energized && k2?.energized && motor?.state === 'RUNNING_CW'
        );
      },
    },
  ],
  winCondition: (state) => {
    const k1 = getContactor(state, 'K1');
    const k2 = getContactor(state, 'K2');
    const k3 = getContactor(state, 'K3');
    const kt1 = getTimer(state, 'KT1');
    const motor = getMotor(state, 'M1');

    if (state.shortCircuit?.active) {
      return { won: false, progress: 0, message: 'Curto-circuito detectado! Revise as ligações.' };
    }

    if (k2?.energized && k3?.energized) {
      return {
        won: false,
        progress: 0,
        message: 'Falha crítica: K2 (Triângulo) e K3 (Estrela) energizados simultaneamente!',
      };
    }

    const check = hasValidStarDeltaCommand(state);
    if (!check.timerFedWithK1 || !check.starPathOk || !check.deltaPathOk || !check.crossInterlockOk) {
      const done =
        Number(check.timerFedWithK1) +
        Number(check.starPathOk) +
        Number(check.deltaPathOk) +
        Number(check.crossInterlockOk);
      return {
        won: false,
        progress: done * 0.125,
        message:
          'Ligue K1:A1→KT1:A1 e KT1:15; feche KT1:16→K2:21→K2:22→K3:A1 e KT1:18→K3:21→K3:22→K2:A1.',
      };
    }

    if (
      k1?.energized &&
      !k3?.energized &&
      k2?.energized &&
      kt1?.energized &&
      kt1.contactClosed &&
      motor?.state === 'RUNNING_CW'
    ) {
      return {
        won: true,
        progress: 1,
        message: 'Partida Estrela-Triângulo validada: transição segura K1+K3 → K1+K2 e M1 em RUNNING_CW!',
      };
    }

    if (k1?.energized && k3?.energized && !k2?.energized && kt1?.energized && !kt1.contactClosed) {
      const ratio = kt1.elapsedMs / Math.max(1, kt1.delayMs);
      return {
        won: false,
        progress: 0.55 + ratio * 0.4,
        message: `Partindo em Estrela (K1+K3)! Comutação em ${(kt1.elapsedMs / 1000).toFixed(1)}s / ${(kt1.delayMs / 1000).toFixed(1)}s`,
      };
    }

    return {
      won: false,
      progress: 0.55,
      message: 'Pulse S1 para partir em Estrela (K1+K3) e aguarde 4s para comutar para Triângulo (K1+K2).',
    };
  },
  maxScore: 1800,
  penalties: {
    shortCircuit: 400,
    energizedContinuity: 150,
    unnecessaryReplacement: 150,
  },
  parTimeSec: 180,
};
