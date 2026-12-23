import {
  areTerminalsConnected,
  getTerminalPhases,
  makeTerminalRef,
  type ElectricalGraph,
} from './graph';
import type {
  IecBreakerComponent,
  IecMotorComponent,
  IecMotorState,
  IecShortCircuitInfo,
  IecSimulationState,
  PhasePotential,
} from './types';

export interface PowerSolverResult {
  readonly shortCircuit: IecShortCircuitInfo | null;
  readonly updatedBreakers: ReadonlyMap<string, IecBreakerComponent>;
  readonly updatedMotors: ReadonlyMap<string, IecMotorComponent>;
}

const PHASE_PAIRS: ReadonlyArray<readonly [PhasePotential, PhasePotential]> = [
  ['R', 'S'],
  ['R', 'T'],
  ['S', 'T'],
];

const SINGLE_PHASING_CURRENT_MULTIPLIER = 1.8;

function detectPhaseShortCircuit(
  state: IecSimulationState,
  graph: ElectricalGraph
): IecShortCircuitInfo | null {
  const shortedPhases = new Set<PhasePotential>();

  for (const component of state.components) {
    if (component.kind !== 'POWER_SOURCE') {
      continue;
    }
    for (const [phaseA, phaseB] of PHASE_PAIRS) {
      const termA = makeTerminalRef(component.id, phaseA);
      const termB = makeTerminalRef(component.id, phaseB);
      if (areTerminalsConnected(graph, termA, termB)) {
        shortedPhases.add(phaseA);
        shortedPhases.add(phaseB);
      }
    }
  }

  if (shortedPhases.size < 2) {
    return null;
  }

  const phases = (['R', 'S', 'T'] as const).filter((p) => shortedPhases.has(p));
  return {
    active: true,
    phases,
    message: `Curto-circuito entre fases (${phases.join(' - ')})`,
  };
}

function resolveRotation(
  phaseU: PhasePotential,
  phaseV: PhasePotential,
  phaseW: PhasePotential
): Extract<IecMotorState, 'RUNNING_CW' | 'RUNNING_CCW'> {
  const seq = `${phaseU}${phaseV}${phaseW}`;
  // Sequência direta (positiva): R-S-T, S-T-R, T-R-S
  if (seq === 'RST' || seq === 'STR' || seq === 'TRS') {
    return 'RUNNING_CW';
  }
  return 'RUNNING_CCW';
}

export function solvePowerCircuit(
  state: IecSimulationState,
  graph: ElectricalGraph
): PowerSolverResult {
  const shortCircuit = detectPhaseShortCircuit(state, graph);
  const updatedBreakers = new Map<string, IecBreakerComponent>();
  const updatedMotors = new Map<string, IecMotorComponent>();

  if (shortCircuit) {
    for (const component of state.components) {
      if (component.kind === 'BREAKER' && component.state !== 'tripped') {
        updatedBreakers.set(component.id, {
          ...component,
          state: 'tripped',
        });
      }
      if (component.kind === 'MOTOR') {
        updatedMotors.set(component.id, {
          ...component,
          state: 'SHORT_CIRCUIT',
          currentA: 0,
        });
      }
    }
    return { shortCircuit, updatedBreakers, updatedMotors };
  }

  for (const component of state.components) {
    if (component.kind !== 'MOTOR') {
      continue;
    }

    const phasesU = getTerminalPhases(graph, state.components, makeTerminalRef(component.id, 'U'));
    const phasesV = getTerminalPhases(graph, state.components, makeTerminalRef(component.id, 'V'));
    const phasesW = getTerminalPhases(graph, state.components, makeTerminalRef(component.id, 'W'));

    const distinctPhases = new Set<PhasePotential>([...phasesU, ...phasesV, ...phasesW]);
    const hasUniqueTriple =
      distinctPhases.size === 3 &&
      phasesU.length === 1 &&
      phasesV.length === 1 &&
      phasesW.length === 1;

    let motorState: IecMotorState;
    let currentA: number;

    if (hasUniqueTriple) {
      motorState = resolveRotation(phasesU[0], phasesV[0], phasesW[0]);
      currentA = component.nominalCurrentA;
    } else if (distinctPhases.size === 2) {
      motorState = 'SINGLE_PHASING';
      currentA = Number((component.nominalCurrentA * SINGLE_PHASING_CURRENT_MULTIPLIER).toFixed(2));
    } else {
      motorState = 'STOPPED';
      currentA = 0;
    }

    updatedMotors.set(component.id, {
      ...component,
      state: motorState,
      currentA,
      connectedPhases: {
        U: phasesU,
        V: phasesV,
        W: phasesW,
      },
    });
  }

  return { shortCircuit: null, updatedBreakers, updatedMotors };
}
