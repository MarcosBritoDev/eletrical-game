import {
  areTerminalsConnected,
  getTerminalPotentials,
  makeTerminalRef,
  type ElectricalGraph,
} from './graph';
import type {
  IecComponent,
  IecContactorComponent,
  IecLampComponent,
  IecMotorComponent,
  IecSimulationState,
  IecThermalRelayComponent,
  IecTimerComponent,
  SupplyTerminal,
} from './types';

export interface CommandSolverResult {
  readonly updatedContactors: ReadonlyMap<string, IecContactorComponent>;
  readonly updatedTimers: ReadonlyMap<string, IecTimerComponent>;
  readonly updatedLamps: ReadonlyMap<string, IecLampComponent>;
  readonly updatedThermalRelays: ReadonlyMap<string, IecThermalRelayComponent>;
}

const DEFAULT_OVERLOAD_FACTOR = 1.15;
const DEFAULT_OVERLOAD_TRIP_MS = 2000;
const COOLING_RATE_FACTOR = 0.5;

function hasPhase(potentials: readonly SupplyTerminal[]): boolean {
  return potentials.includes('R') || potentials.includes('S') || potentials.includes('T');
}

function hasNeutral(potentials: readonly SupplyTerminal[]): boolean {
  return potentials.includes('N');
}

function hasCoilEnergization(
  graph: ElectricalGraph,
  components: readonly IecComponent[],
  terminalA: `${string}:${string}`,
  terminalB: `${string}:${string}`
): boolean {
  const potentialsA = getTerminalPotentials(graph, components, terminalA);
  const potentialsB = getTerminalPotentials(graph, components, terminalB);

  return (
    (hasPhase(potentialsA) && hasNeutral(potentialsB)) ||
    (hasPhase(potentialsB) && hasNeutral(potentialsA))
  );
}

function findMotorCurrentForRelay(
  relay: IecThermalRelayComponent,
  graph: ElectricalGraph,
  motorUpdates: ReadonlyMap<string, IecMotorComponent>
): number {
  const relayOutputs = [
    makeTerminalRef(relay.id, 'T1'),
    makeTerminalRef(relay.id, 'T2'),
    makeTerminalRef(relay.id, 'T3'),
  ];

  let maxCurrent = 0;

  for (const motor of motorUpdates.values()) {
    const motorInputs = [
      makeTerminalRef(motor.id, 'U'),
      makeTerminalRef(motor.id, 'V'),
      makeTerminalRef(motor.id, 'W'),
    ];

    const connected = relayOutputs.some((outRef) =>
      motorInputs.some((inRef) => areTerminalsConnected(graph, outRef, inRef))
    );

    if (connected && motor.currentA > maxCurrent) {
      maxCurrent = motor.currentA;
    }
  }

  return maxCurrent;
}

export function solveCommandCircuit(
  state: IecSimulationState,
  graph: ElectricalGraph,
  motorUpdates: ReadonlyMap<string, IecMotorComponent>,
  dtMs: number
): CommandSolverResult {
  const updatedContactors = new Map<string, IecContactorComponent>();
  const updatedTimers = new Map<string, IecTimerComponent>();
  const updatedLamps = new Map<string, IecLampComponent>();
  const updatedThermalRelays = new Map<string, IecThermalRelayComponent>();

  for (const component of state.components) {
    const fault = component.fault ?? 'NONE';

    switch (component.kind) {
      case 'CONTACTOR': {
        const energized =
          fault !== 'OPEN_COIL' &&
          hasCoilEnergization(
            graph,
            state.components,
            makeTerminalRef(component.id, 'A1'),
            makeTerminalRef(component.id, 'A2')
          );

        updatedContactors.set(component.id, {
          ...component,
          energized,
        });
        break;
      }

      case 'LAMP': {
        const lit =
          fault !== 'OPEN_COIL' &&
          hasCoilEnergization(
            graph,
            state.components,
            makeTerminalRef(component.id, 'X1'),
            makeTerminalRef(component.id, 'X2')
          );

        updatedLamps.set(component.id, {
          ...component,
          lit,
        });
        break;
      }

      case 'TIMER': {
        const energized =
          fault !== 'OPEN_COIL' &&
          hasCoilEnergization(
            graph,
            state.components,
            makeTerminalRef(component.id, 'A1'),
            makeTerminalRef(component.id, 'A2')
          );

        const elapsedMs = energized ? Math.min(component.delayMs, component.elapsedMs + dtMs) : 0;
        const contactClosed = energized && elapsedMs >= component.delayMs;

        updatedTimers.set(component.id, {
          ...component,
          energized,
          elapsedMs,
          contactClosed,
        });
        break;
      }

      case 'THERMAL_RELAY': {
        const measuredCurrentA = findMotorCurrentForRelay(component, graph, motorUpdates);
        const overloadThresholdA = component.settingCurrentA * DEFAULT_OVERLOAD_FACTOR;
        const tripThresholdMs = component.overloadTripThresholdMs ?? DEFAULT_OVERLOAD_TRIP_MS;

        let overloadAccumMs = component.overloadAccumMs;
        let tripped = component.tripped;

        if (!tripped) {
          if (measuredCurrentA > overloadThresholdA) {
            overloadAccumMs = Math.min(tripThresholdMs, overloadAccumMs + dtMs);
            if (overloadAccumMs >= tripThresholdMs) {
              tripped = true;
            }
          } else {
            overloadAccumMs = Math.max(0, overloadAccumMs - dtMs * COOLING_RATE_FACTOR);
          }
        }

        updatedThermalRelays.set(component.id, {
          ...component,
          measuredCurrentA,
          overloadAccumMs,
          tripped,
        });
        break;
      }

      default:
        break;
    }
  }

  return {
    updatedContactors,
    updatedTimers,
    updatedLamps,
    updatedThermalRelays,
  };
}
