import { solveCommandCircuit } from './commandSolver';
import {
  areTerminalsConnected,
  buildElectricalGraph,
  getTerminalPotentials,
} from './graph';
import { solvePowerCircuit } from './powerSolver';
import type {
  IecComponent,
  IecSimulationState,
  PhasePotential,
  TerminalRef,
} from './types';

export const DEFAULT_SIMULATION_TICK_MS = 50;

const DEFAULT_LINE_TO_LINE_V = 380;
const DEFAULT_LINE_TO_NEUTRAL_V = 220;

export function stepSimulation(
  state: IecSimulationState,
  dtMs: number = DEFAULT_SIMULATION_TICK_MS
): IecSimulationState {
  const safeDtMs = Math.max(0, dtMs);
  const graph = buildElectricalGraph(state.components, state.wires);

  const powerResult = solvePowerCircuit(state, graph);
  const commandResult = solveCommandCircuit(state, graph, powerResult.updatedMotors, safeDtMs);

  const components: IecComponent[] = state.components.map((component) => {
    switch (component.kind) {
      case 'BREAKER':
        return powerResult.updatedBreakers.get(component.id) ?? component;
      case 'MOTOR':
        return powerResult.updatedMotors.get(component.id) ?? component;
      case 'CONTACTOR':
        return commandResult.updatedContactors.get(component.id) ?? component;
      case 'TIMER':
        return commandResult.updatedTimers.get(component.id) ?? component;
      case 'LAMP':
        return commandResult.updatedLamps.get(component.id) ?? component;
      case 'THERMAL_RELAY':
        return commandResult.updatedThermalRelays.get(component.id) ?? component;
      default:
        return component;
    }
  });

  return {
    ...state,
    components,
    shortCircuit: powerResult.shortCircuit,
    simTimeMs: state.simTimeMs + safeDtMs,
    tickCount: state.tickCount + 1,
  };
}

export function hasContinuity(
  state: IecSimulationState,
  terminalA: TerminalRef,
  terminalB: TerminalRef
): boolean {
  const graph = buildElectricalGraph(state.components, state.wires);
  return areTerminalsConnected(graph, terminalA, terminalB);
}

function getVoltageSpec(components: readonly IecComponent[]): {
  lineToLine: number;
  lineToNeutral: number;
} {
  for (const component of components) {
    if (component.kind === 'POWER_SOURCE') {
      return {
        lineToLine: component.lineToLineVoltage,
        lineToNeutral: component.lineToNeutralVoltage,
      };
    }
  }
  return {
    lineToLine: DEFAULT_LINE_TO_LINE_V,
    lineToNeutral: DEFAULT_LINE_TO_NEUTRAL_V,
  };
}

function isPhase(value: string): value is PhasePotential {
  return value === 'R' || value === 'S' || value === 'T';
}

export function measureVoltage(
  state: IecSimulationState,
  terminalA: TerminalRef,
  terminalB: TerminalRef
): number {
  const graph = buildElectricalGraph(state.components, state.wires);
  if (areTerminalsConnected(graph, terminalA, terminalB)) {
    return 0;
  }

  const potentialsA = getTerminalPotentials(graph, state.components, terminalA);
  const potentialsB = getTerminalPotentials(graph, state.components, terminalB);

  if (potentialsA.length === 0 || potentialsB.length === 0) {
    return 0;
  }

  const spec = getVoltageSpec(state.components);
  const phasesA = potentialsA.filter(isPhase);
  const phasesB = potentialsB.filter(isPhase);
  const neutralOrGroundA = potentialsA.includes('N') || potentialsA.includes('PE');
  const neutralOrGroundB = potentialsB.includes('N') || potentialsB.includes('PE');

  for (const phaseA of phasesA) {
    for (const phaseB of phasesB) {
      if (phaseA !== phaseB) {
        return spec.lineToLine;
      }
    }
  }

  if ((phasesA.length > 0 && neutralOrGroundB) || (phasesB.length > 0 && neutralOrGroundA)) {
    return spec.lineToNeutral;
  }

  return 0;
}
