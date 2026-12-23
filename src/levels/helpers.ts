import type {
  IecBreakerComponent,
  IecContactorComponent,
  IecLampComponent,
  IecMotorComponent,
  IecPushbuttonComponent,
  IecSimulationState,
  IecThermalRelayComponent,
  TerminalRef,
} from '../engine/types';

export function hasWireBetween(
  state: IecSimulationState,
  a: TerminalRef,
  b: TerminalRef
): boolean {
  return state.wires.some(
    (wire) => (wire.from === a && wire.to === b) || (wire.from === b && wire.to === a)
  );
}

export function getLamp(state: IecSimulationState, id: string): IecLampComponent | undefined {
  return state.components.find((c): c is IecLampComponent => c.kind === 'LAMP' && c.id === id);
}

export function getBreaker(state: IecSimulationState, id: string): IecBreakerComponent | undefined {
  return state.components.find((c): c is IecBreakerComponent => c.kind === 'BREAKER' && c.id === id);
}

export function getContactor(
  state: IecSimulationState,
  id: string
): IecContactorComponent | undefined {
  return state.components.find(
    (c): c is IecContactorComponent => c.kind === 'CONTACTOR' && c.id === id
  );
}

export function getButton(
  state: IecSimulationState,
  id: string
): IecPushbuttonComponent | undefined {
  return state.components.find(
    (c): c is IecPushbuttonComponent => c.kind === 'PUSHBUTTON' && c.id === id
  );
}

export function getMotor(state: IecSimulationState, id: string): IecMotorComponent | undefined {
  return state.components.find((c): c is IecMotorComponent => c.kind === 'MOTOR' && c.id === id);
}

export function getThermalRelay(
  state: IecSimulationState,
  id: string
): IecThermalRelayComponent | undefined {
  return state.components.find(
    (c): c is IecThermalRelayComponent => c.kind === 'THERMAL_RELAY' && c.id === id
  );
}

export function matchesProbePair(
  probeA: TerminalRef | null,
  probeB: TerminalRef | null,
  expectedA: TerminalRef,
  expectedB: TerminalRef
): boolean {
  if (!probeA || !probeB) {
    return false;
  }
  return (
    (probeA === expectedA && probeB === expectedB) ||
    (probeA === expectedB && probeB === expectedA)
  );
}
