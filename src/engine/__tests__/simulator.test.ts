import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SIMULATION_TICK_MS,
  hasContinuity,
  measureVoltage,
  stepSimulation,
} from '../simulator';
import type {
  IecBreakerComponent,
  IecComponent,
  IecContactorComponent,
  IecLampComponent,
  IecMotorComponent,
  IecSimulationState,
  IecThermalRelayComponent,
  IecTimerComponent,
  IecWire,
} from '../types';

function runTicks(state: IecSimulationState, ticks: number, dtMs = DEFAULT_SIMULATION_TICK_MS): IecSimulationState {
  let current = state;
  for (let i = 0; i < ticks; i++) {
    current = stepSimulation(current, dtMs);
  }
  return current;
}

function getComponent<T extends IecComponent>(state: IecSimulationState, id: string): T {
  const found = state.components.find((c) => c.id === id);
  if (!found) {
    throw new Error(`Componente não encontrado: ${id}`);
  }
  return found as T;
}

function setButtonPressed(
  state: IecSimulationState,
  buttonId: string,
  pressed: boolean
): IecSimulationState {
  return {
    ...state,
    components: state.components.map((component) =>
      component.kind === 'PUSHBUTTON' && component.id === buttonId
        ? { ...component, pressed }
        : component
    ),
  };
}

function createDirectStartCircuit(
  overrides?: { k1Fault?: IecContactorComponent['fault']; removePhaseW?: boolean }
): IecSimulationState {
  const components: IecComponent[] = [
    {
      id: 'SRC',
      kind: 'POWER_SOURCE',
      lineToLineVoltage: 380,
      lineToNeutralVoltage: 220,
    },
    {
      id: 'Q1',
      kind: 'BREAKER',
      state: 'closed',
    },
    {
      id: 'K1',
      kind: 'CONTACTOR',
      energized: false,
      fault: overrides?.k1Fault,
    },
    {
      id: 'FT1',
      kind: 'THERMAL_RELAY',
      settingCurrentA: 10,
      overloadAccumMs: 0,
      overloadTripThresholdMs: 500,
      tripped: false,
      measuredCurrentA: 0,
    },
    {
      id: 'S0',
      kind: 'PUSHBUTTON',
      contactType: 'NC',
      pressed: false,
    },
    {
      id: 'S1',
      kind: 'PUSHBUTTON',
      contactType: 'NO',
      pressed: false,
    },
    {
      id: 'H1',
      kind: 'LAMP',
      lit: false,
    },
    {
      id: 'M1',
      kind: 'MOTOR',
      nominalCurrentA: 10,
      state: 'STOPPED',
      currentA: 0,
      connectedPhases: { U: [], V: [], W: [] },
    },
  ];

  const wires: IecWire[] = [
    // Circuito de força
    { id: 'w-r-q1', from: 'SRC:R', to: 'Q1:L1', color: 'R' },
    { id: 'w-s-q1', from: 'SRC:S', to: 'Q1:L2', color: 'S' },
    { id: 'w-t-q1', from: 'SRC:T', to: 'Q1:L3', color: 'T' },
    { id: 'w-q1-k1-1', from: 'Q1:T1', to: 'K1:L1', color: 'R' },
    { id: 'w-q1-k1-2', from: 'Q1:T2', to: 'K1:L2', color: 'S' },
    { id: 'w-q1-k1-3', from: 'Q1:T3', to: 'K1:L3', color: 'T' },
    { id: 'w-k1-ft1-1', from: 'K1:T1', to: 'FT1:L1', color: 'R' },
    { id: 'w-k1-ft1-2', from: 'K1:T2', to: 'FT1:L2', color: 'S' },
    { id: 'w-k1-ft1-3', from: 'K1:T3', to: 'FT1:L3', color: 'T' },
    { id: 'w-ft1-m1-u', from: 'FT1:T1', to: 'M1:U', color: 'R' },
    { id: 'w-ft1-m1-v', from: 'FT1:T2', to: 'M1:V', color: 'S' },
    ...(overrides?.removePhaseW
      ? []
      : [{ id: 'w-ft1-m1-w', from: 'FT1:T3' as const, to: 'M1:W' as const, color: 'T' }]),

    // Circuito de comando: R -> Q1 -> FT1(95-96) -> S0(1-2) -> S1(3-4) // K1(13-14) -> K1:A1, A2 -> N
    { id: 'wc-1', from: 'Q1:T1', to: 'FT1:95', color: 'CMD' },
    { id: 'wc-2', from: 'FT1:96', to: 'S0:1', color: 'CMD' },
    { id: 'wc-3', from: 'S0:2', to: 'S1:3', color: 'CMD' },
    { id: 'wc-4', from: 'S0:2', to: 'K1:13', color: 'CMD' },
    { id: 'wc-5', from: 'S1:4', to: 'K1:A1', color: 'CMD' },
    { id: 'wc-6', from: 'K1:14', to: 'K1:A1', color: 'CMD' },
    { id: 'wc-7', from: 'K1:A2', to: 'SRC:N', color: 'N' },
    // Sinaleiro em paralelo com K1
    { id: 'wc-h1-1', from: 'K1:A1', to: 'H1:X1', color: 'CMD' },
    { id: 'wc-h1-2', from: 'H1:X2', to: 'SRC:N', color: 'N' },
  ];

  return {
    components,
    wires,
    shortCircuit: null,
    simTimeMs: 0,
    tickCount: 0,
  };
}

describe('Motor de Simulação Elétrica Industrial (IEC)', () => {
  it('1. Partida direta com selo: liga ao apertar S1, mantém ao soltar S1 e desliga ao apertar S0', () => {
    let state = createDirectStartCircuit();

    state = runTicks(state, 2);
    expect(getComponent<IecContactorComponent>(state, 'K1').energized).toBe(false);
    expect(getComponent<IecMotorComponent>(state, 'M1').state).toBe('STOPPED');

    // Pressiona S1
    state = setButtonPressed(state, 'S1', true);
    state = runTicks(state, 2);
    expect(getComponent<IecContactorComponent>(state, 'K1').energized).toBe(true);
    expect(getComponent<IecLampComponent>(state, 'H1').lit).toBe(true);
    expect(getComponent<IecMotorComponent>(state, 'M1').state).toBe('RUNNING_CW');
    expect(getComponent<IecMotorComponent>(state, 'M1').currentA).toBe(10);

    // Solta S1 — selo 13-14 deve manter K1 e M1 ligados
    state = setButtonPressed(state, 'S1', false);
    state = runTicks(state, 4);
    expect(getComponent<IecContactorComponent>(state, 'K1').energized).toBe(true);
    expect(getComponent<IecMotorComponent>(state, 'M1').state).toBe('RUNNING_CW');

    // Pressiona S0 (NF) — deve desligar tudo
    state = setButtonPressed(state, 'S0', true);
    state = runTicks(state, 2);
    expect(getComponent<IecContactorComponent>(state, 'K1').energized).toBe(false);
    expect(getComponent<IecLampComponent>(state, 'H1').lit).toBe(false);
    expect(getComponent<IecMotorComponent>(state, 'M1').state).toBe('STOPPED');
    expect(getComponent<IecMotorComponent>(state, 'M1').currentA).toBe(0);
  });

  it('2. Falha no selo (OPEN_NO_CONTACT): liga ao pressionar S1, mas desliga ao soltar S1', () => {
    let state = createDirectStartCircuit({ k1Fault: 'OPEN_NO_CONTACT' });

    state = setButtonPressed(state, 'S1', true);
    state = runTicks(state, 2);
    expect(getComponent<IecContactorComponent>(state, 'K1').energized).toBe(true);
    expect(getComponent<IecMotorComponent>(state, 'M1').state).toBe('RUNNING_CW');

    state = setButtonPressed(state, 'S1', false);
    state = runTicks(state, 2);
    expect(getComponent<IecContactorComponent>(state, 'K1').energized).toBe(false);
    expect(getComponent<IecMotorComponent>(state, 'M1').state).toBe('STOPPED');
  });

  it('3. Reversão sem intertravamento: acionar K1 e K2 simultaneamente gera SHORT_CIRCUIT e desarma Q1', () => {
    const components: IecComponent[] = [
      { id: 'SRC', kind: 'POWER_SOURCE', lineToLineVoltage: 380, lineToNeutralVoltage: 220 },
      { id: 'Q1', kind: 'BREAKER', state: 'closed' },
      { id: 'K1', kind: 'CONTACTOR', energized: true },
      { id: 'K2', kind: 'CONTACTOR', energized: true },
      {
        id: 'M1',
        kind: 'MOTOR',
        nominalCurrentA: 10,
        state: 'STOPPED',
        currentA: 0,
        connectedPhases: { U: [], V: [], W: [] },
      },
    ];

    const wires: IecWire[] = [
      { id: 'w-r-q1', from: 'SRC:R', to: 'Q1:L1', color: 'R' },
      { id: 'w-s-q1', from: 'SRC:S', to: 'Q1:L2', color: 'S' },
      { id: 'w-t-q1', from: 'SRC:T', to: 'Q1:L3', color: 'T' },
      // K1 direto: R-S-T
      { id: 'w-q1-k1-1', from: 'Q1:T1', to: 'K1:L1', color: 'R' },
      { id: 'w-q1-k1-2', from: 'Q1:T2', to: 'K1:L2', color: 'S' },
      { id: 'w-q1-k1-3', from: 'Q1:T3', to: 'K1:L3', color: 'T' },
      { id: 'w-k1-m-u', from: 'K1:T1', to: 'M1:U', color: 'R' },
      { id: 'w-k1-m-v', from: 'K1:T2', to: 'M1:V', color: 'S' },
      { id: 'w-k1-m-w', from: 'K1:T3', to: 'M1:W', color: 'T' },
      // K2 invertendo R e T (fechamento simultâneo gera curto R-T)
      { id: 'w-q1-k2-1', from: 'Q1:T3', to: 'K2:L1', color: 'T' },
      { id: 'w-q1-k2-2', from: 'Q1:T2', to: 'K2:L2', color: 'S' },
      { id: 'w-q1-k2-3', from: 'Q1:T1', to: 'K2:L3', color: 'R' },
      { id: 'w-k2-m-u', from: 'K2:T1', to: 'M1:U', color: 'T' },
      { id: 'w-k2-m-v', from: 'K2:T2', to: 'M1:V', color: 'S' },
      { id: 'w-k2-m-w', from: 'K2:T3', to: 'M1:W', color: 'R' },
    ];

    const initialState: IecSimulationState = {
      components,
      wires,
      shortCircuit: null,
      simTimeMs: 0,
      tickCount: 0,
    };

    const next = stepSimulation(initialState, 50);

    expect(next.shortCircuit?.active).toBe(true);
    expect(getComponent<IecMotorComponent>(next, 'M1').state).toBe('SHORT_CIRCUIT');
    expect(getComponent<IecBreakerComponent>(next, 'Q1').state).toBe('tripped');
  });

  it('4. Falta de fase: desconectar uma fase gera SINGLE_PHASING e desarma o relé térmico FT1', () => {
    let state = createDirectStartCircuit({ removePhaseW: true });

    state = setButtonPressed(state, 'S1', true);
    state = runTicks(state, 2);

    const motorDuringFault = getComponent<IecMotorComponent>(state, 'M1');
    expect(motorDuringFault.state).toBe('SINGLE_PHASING');
    expect(motorDuringFault.currentA).toBeCloseTo(18, 1);

    // Continua rodando até FT1 acumular sobrecarga suficiente (overloadTripThresholdMs = 500ms)
    state = runTicks(state, 15, 50);
    const ft1 = getComponent<IecThermalRelayComponent>(state, 'FT1');
    expect(ft1.tripped).toBe(true);

    // Contato 95-96 abre após desarme, desligando K1 e M1
    state = runTicks(state, 2, 50);
    expect(getComponent<IecContactorComponent>(state, 'K1').energized).toBe(false);
    expect(getComponent<IecMotorComponent>(state, 'M1').state).toBe('STOPPED');
  });

  it('5. Medição com multímetro (measureVoltage): 220V fase-neutro, 380V fase-fase e 0V mesmo nó', () => {
    const state = createDirectStartCircuit();

    expect(measureVoltage(state, 'SRC:R', 'SRC:N')).toBeCloseTo(220, 0);
    expect(measureVoltage(state, 'SRC:N', 'SRC:S')).toBeCloseTo(220, 0);
    expect(measureVoltage(state, 'SRC:R', 'SRC:S')).toBeCloseTo(380, 0);
    expect(measureVoltage(state, 'SRC:R', 'SRC:T')).toBeCloseTo(380, 0);
    expect(measureVoltage(state, 'SRC:S', 'SRC:T')).toBeCloseTo(380, 0);
    expect(measureVoltage(state, 'SRC:R', 'Q1:T1')).toBe(0);
    expect(measureVoltage(state, 'SRC:N', 'K1:A2')).toBe(0);
    expect(hasContinuity(state, 'SRC:R', 'Q1:T1')).toBe(true);
    expect(hasContinuity(state, 'SRC:R', 'SRC:S')).toBe(false);
  });

  it('6. Temporizador On-Delay (KT1) fecha contato 15-18 após delayMs e zera ao desenergizar', () => {
    const components: IecComponent[] = [
      { id: 'SRC', kind: 'POWER_SOURCE', lineToLineVoltage: 380, lineToNeutralVoltage: 220 },
      { id: 'S1', kind: 'PUSHBUTTON', contactType: 'NO', pressed: true },
      {
        id: 'KT1',
        kind: 'TIMER',
        delayMs: 150,
        elapsedMs: 0,
        energized: false,
        contactClosed: false,
      },
      { id: 'H1', kind: 'LAMP', lit: false },
    ];

    const wires: IecWire[] = [
      { id: 'w1', from: 'SRC:R', to: 'S1:3', color: 'CMD' },
      { id: 'w2', from: 'S1:4', to: 'KT1:A1', color: 'CMD' },
      { id: 'w3', from: 'KT1:A2', to: 'SRC:N', color: 'N' },
      { id: 'w4', from: 'SRC:R', to: 'KT1:15', color: 'CMD' },
      { id: 'w5', from: 'KT1:18', to: 'H1:X1', color: 'CMD' },
      { id: 'w6', from: 'H1:X2', to: 'SRC:N', color: 'N' },
    ];

    let state: IecSimulationState = {
      components,
      wires,
      shortCircuit: null,
      simTimeMs: 0,
      tickCount: 0,
    };

    state = runTicks(state, 2, 50); // 100ms < 150ms
    expect(getComponent<IecTimerComponent>(state, 'KT1').contactClosed).toBe(false);
    expect(getComponent<IecLampComponent>(state, 'H1').lit).toBe(false);

    state = runTicks(state, 2, 50); // 200ms >= 150ms -> fecha contato e acende lâmpada
    expect(getComponent<IecTimerComponent>(state, 'KT1').contactClosed).toBe(true);
    expect(getComponent<IecLampComponent>(state, 'H1').lit).toBe(true);

    // Desenergiza KT1
    state = setButtonPressed(state, 'S1', false);
    state = runTicks(state, 2, 50);
    expect(getComponent<IecTimerComponent>(state, 'KT1').elapsedMs).toBe(0);
    expect(getComponent<IecTimerComponent>(state, 'KT1').contactClosed).toBe(false);
    expect(getComponent<IecLampComponent>(state, 'H1').lit).toBe(false);
  });

  it('7. Falha OPEN_COIL impede energização da bobina mesmo com fase e neutro aplicados', () => {
    let state = createDirectStartCircuit({ k1Fault: 'OPEN_COIL' });
    state = setButtonPressed(state, 'S1', true);
    state = runTicks(state, 3, 50);

    expect(getComponent<IecContactorComponent>(state, 'K1').energized).toBe(false);
    expect(getComponent<IecMotorComponent>(state, 'M1').state).toBe('STOPPED');
  });

  it('8. Motor inverte sentido de rotação para RUNNING_CCW quando duas fases são trocadas', () => {
    const state: IecSimulationState = {
      components: [
        { id: 'SRC', kind: 'POWER_SOURCE', lineToLineVoltage: 380, lineToNeutralVoltage: 220 },
        {
          id: 'M1',
          kind: 'MOTOR',
          nominalCurrentA: 8,
          state: 'STOPPED',
          currentA: 0,
          connectedPhases: { U: [], V: [], W: [] },
        },
      ],
      wires: [
        { id: 'w1', from: 'SRC:S', to: 'M1:U', color: 'S' },
        { id: 'w2', from: 'SRC:R', to: 'M1:V', color: 'R' },
        { id: 'w3', from: 'SRC:T', to: 'M1:W', color: 'T' },
      ],
      shortCircuit: null,
      simTimeMs: 0,
      tickCount: 0,
    };

    const next = stepSimulation(state, 50);
    expect(getComponent<IecMotorComponent>(next, 'M1').state).toBe('RUNNING_CCW');
  });
});
