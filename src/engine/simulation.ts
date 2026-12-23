import type {
  ElectricalComponent,
  MotorStatus,
  MultimeterReading,
  Potential,
  SimulationState,
  Wire,
  WireElectricalState,
} from './types';
import {
  detectShortOnNode,
  formatShortMessage,
  measureVoltageBetween,
} from './voltage';

export const SIMULATION_TICK_MS = 50;

const SUPPLY_TERMINAL_POTENTIAL: Record<string, Potential> = {
  R: 'R',
  L1: 'R',
  S: 'S',
  L2: 'S',
  T: 'T',
  L3: 'T',
  N: 'N',
  PE: 'PE',
};

const PHASE_SET = new Set<Potential>(['R', 'S', 'T']);

/**
 * Returns internal conductive edges [terminalA, terminalB] for a component
 * based on its current physical state and any injected faults.
 */
function getInternalEdges(
  comp: ElectricalComponent
): Array<[string, string]> {
  const edges: Array<[string, string]> = [];
  const t = (label: string) => `${comp.id}:${label}`;
  const fault = comp.fault ?? 'none';

  switch (comp.type) {
    case 'supply':
      break;

    case 'breaker':
      if (comp.closed && !comp.tripped) {
        edges.push([t('L1'), t('T1')]);
        edges.push([t('L2'), t('T2')]);
        edges.push([t('L3'), t('T3')]);
      }
      break;

    case 'contactor': {
      const mainClosed = comp.energized || fault === 'welded_no_contact';
      if (mainClosed) {
        edges.push([t('L1'), t('T1')]);
        edges.push([t('L2'), t('T2')]);
        edges.push([t('L3'), t('T3')]);
      }
      // Aux NO 13-14
      const noClosed =
        fault === 'welded_no_contact' ||
        (comp.energized && fault !== 'open_no_contact');
      if (noClosed) {
        edges.push([t('13'), t('14')]);
      }
      // Aux NC 21-22
      const ncClosed = !comp.energized && fault !== 'open_nc_contact';
      if (ncClosed) {
        edges.push([t('21'), t('22')]);
      }
      break;
    }

    case 'thermal_relay':
      // Power bimetallic elements always pass current L1-T1, L2-T2, L3-T3
      edges.push([t('L1'), t('T1')]);
      edges.push([t('L2'), t('T2')]);
      edges.push([t('L3'), t('T3')]);
      // Aux contacts switch when tripped
      if (!comp.tripped) {
        edges.push([t('95'), t('96')]);
      } else {
        edges.push([t('97'), t('98')]);
      }
      break;

    case 'button':
      if (comp.variant === 'NO') {
        if (comp.pressed && fault !== 'open_no_contact') {
          edges.push([t('13'), t('14')]);
        }
      } else {
        // NC button
        if (!comp.pressed && fault !== 'open_nc_contact') {
          edges.push([t('11'), t('12')]);
        }
      }
      break;

    case 'lamp':
    case 'motor':
      // Loads do not directly short terminals together for potential propagation
      break;
  }

  return edges;
}

/**
 * Builds an adjacency graph from wires and internal conductive contacts.
 */
function buildAdjacency(
  components: ElectricalComponent[],
  wires: Wire[]
): Map<string, string[]> {
  const adj = new Map<string, string[]>();
  const addEdge = (a: string, b: string) => {
    let listA = adj.get(a);
    if (!listA) {
      listA = [];
      adj.set(a, listA);
    }
    listA.push(b);

    let listB = adj.get(b);
    if (!listB) {
      listB = [];
      adj.set(b, listB);
    }
    listB.push(a);
  };

  for (const wire of wires) {
    addEdge(wire.from, wire.to);
  }

  for (const comp of components) {
    for (const [a, b] of getInternalEdges(comp)) {
      addEdge(a, b);
    }
  }

  return adj;
}

/**
 * Propagates all supply potentials (R, S, T, N, PE) via BFS across the graph.
 */
function propagatePotentials(
  components: ElectricalComponent[],
  adj: Map<string, string[]>
): Record<string, Potential[]> {
  const nodeSets = new Map<string, Set<Potential>>();

  for (const comp of components) {
    if (comp.type !== 'supply') continue;
    for (const term of comp.terminals) {
      const pot = SUPPLY_TERMINAL_POTENTIAL[term.label];
      if (!pot) continue;

      const visited = new Set<string>([term.id]);
      const queue: string[] = [term.id];

      while (queue.length > 0) {
        const curr = queue.shift()!;
        let set = nodeSets.get(curr);
        if (!set) {
          set = new Set();
          nodeSets.set(curr, set);
        }
        set.add(pot);

        const neighbors = adj.get(curr);
        if (!neighbors) continue;
        for (const next of neighbors) {
          if (!visited.has(next)) {
            visited.add(next);
            queue.push(next);
          }
        }
      }
    }
  }

  const result: Record<string, Potential[]> = {};
  for (const [nodeId, set] of nodeSets.entries()) {
    result[nodeId] = Array.from(set);
  }
  return result;
}

/**
 * Determines 3-phase motor status from the potentials arriving at U1, V1, W1.
 */
function evaluateMotorPhases(
  uPots: Potential[],
  vPots: Potential[],
  wPots: Potential[]
): {
  status: 'stopped' | 'forward' | 'reverse' | 'single_phase';
  phaseCount: number;
} {
  const uPhases = uPots.filter((p) => PHASE_SET.has(p));
  const vPhases = vPots.filter((p) => PHASE_SET.has(p));
  const wPhases = wPots.filter((p) => PHASE_SET.has(p));

  const unique = new Set<Potential>([...uPhases, ...vPhases, ...wPhases]);
  const phaseCount = unique.size;

  if (phaseCount <= 1) {
    return { status: 'stopped', phaseCount };
  }

  if (
    phaseCount === 3 &&
    uPhases.length === 1 &&
    vPhases.length === 1 &&
    wPhases.length === 1
  ) {
    const seq = `${uPhases[0]}${vPhases[0]}${wPhases[0]}`;
    if (seq === 'RST' || seq === 'STR' || seq === 'TRS') {
      return { status: 'forward', phaseCount: 3 };
    }
    if (seq === 'RTS' || seq === 'TSR' || seq === 'SRT') {
      return { status: 'reverse', phaseCount: 3 };
    }
  }

  // Two distinct phases present (falta de fase -> motor ronca e sobreaquece)
  return { status: 'single_phase', phaseCount };
}

/**
 * Pure simulation step function executed every 50ms tick.
 */
export function stepSimulation(
  prev: SimulationState,
  dtMs: number = SIMULATION_TICK_MS
): SimulationState {
  const dtSec = dtMs / 1000;
  // Clone components so we never mutate previous state
  const components: ElectricalComponent[] = prev.components.map((c) => {
    if (c.type === 'motor') {
      return {
        ...c,
        phaseCurrents: { ...c.phaseCurrents },
        connectedPhases: {
          U: [...c.connectedPhases.U],
          V: [...c.connectedPhases.V],
          W: [...c.connectedPhases.W],
        },
      };
    }
    return { ...c };
  });

  let shortCircuit = prev.shortCircuit;
  let lastEvent = prev.lastEvent;
  let nodePotentials: Record<string, Potential[]> = {};

  // Fixed-point solver for coil energization / contact switching (max 4 passes)
  for (let pass = 0; pass < 4; pass++) {
    const adj = buildAdjacency(components, prev.wires);
    nodePotentials = propagatePotentials(components, adj);

    // Check short-circuits first
    let foundShort: { nodeId: string; phases: Potential[] } | null = null;
    for (const [nodeId, pots] of Object.entries(nodePotentials)) {
      const involved = detectShortOnNode(pots);
      if (involved) {
        foundShort = { nodeId, phases: involved };
        break;
      }
    }

    if (foundShort) {
      const msg = formatShortMessage(foundShort.phases);
      shortCircuit = {
        active: true,
        phases: foundShort.phases,
        nodeId: foundShort.nodeId,
        message: msg,
      };

      // Trip main breaker Q1 immediately on short-circuit
      let trippedAny = false;
      for (const comp of components) {
        if (comp.type === 'breaker' && comp.closed && !comp.tripped) {
          comp.tripped = true;
          comp.closed = false;
          comp.tripReason = 'short_circuit';
          trippedAny = true;
        }
      }

      if (trippedAny) {
        lastEvent = {
          type: 'trip_short',
          message: msg,
          timestamp: prev.simTimeMs + dtMs,
        };
        // Re-solve with breaker open so potentials clear
        const postTripAdj = buildAdjacency(components, prev.wires);
        nodePotentials = propagatePotentials(components, postTripAdj);
      }

      // De-energize all contactors and lamps after trip
      for (const comp of components) {
        if (comp.type === 'contactor') {
          comp.energized = false;
          comp.coilVoltage = 0;
        } else if (comp.type === 'lamp') {
          comp.lit = false;
          comp.voltage = 0;
        }
      }
      break;
    } else if (shortCircuit?.active) {
      // Short condition cleared (breaker opened or wires fixed)
      shortCircuit = null;
    }

    // Evaluate contactor coils and lamps
    let changed = false;
    for (const comp of components) {
      if (comp.type === 'contactor') {
        const vCoil = measureVoltageBetween(
          nodePotentials[`${comp.id}:A1`],
          nodePotentials[`${comp.id}:A2`]
        );
        comp.coilVoltage = vCoil;
        const shouldEnergize = vCoil >= 180 && comp.fault !== 'open_coil';
        if (shouldEnergize !== comp.energized) {
          comp.energized = shouldEnergize;
          changed = true;
        }
      } else if (comp.type === 'lamp') {
        const vLamp = measureVoltageBetween(
          nodePotentials[`${comp.id}:X1`],
          nodePotentials[`${comp.id}:X2`]
        );
        comp.voltage = vLamp;
        comp.lit = vLamp >= 180;
      }
    }

    if (!changed) break;
  }

  // Evaluate 3-phase motor(s) and thermal relay(s)
  let maxMotorCurrent = 0;
  for (const comp of components) {
    if (comp.type !== 'motor') continue;

    const uPots = nodePotentials[`${comp.id}:U1`] ?? [];
    const vPots = nodePotentials[`${comp.id}:V1`] ?? [];
    const wPots = nodePotentials[`${comp.id}:W1`] ?? [];

    comp.connectedPhases = { U: uPots, V: vPots, W: wPots };

    const { status: rawStatus } = evaluateMotorPhases(uPots, vPots, wPots);

    let nextStatus: MotorStatus = rawStatus;
    let targetRpm = 0;

    if (rawStatus === 'forward') {
      const base = comp.nominalAmps * comp.loadFactor;
      comp.phaseCurrents = {
        U: Number(base.toFixed(2)),
        V: Number(base.toFixed(2)),
        W: Number(base.toFixed(2)),
      };
      targetRpm = 1750;
      if (comp.loadFactor > 1.05) {
        nextStatus = 'overcurrent';
        targetRpm = Math.max(1200, 1750 - (comp.loadFactor - 1) * 400);
      }
    } else if (rawStatus === 'reverse') {
      const base = comp.nominalAmps * comp.loadFactor;
      comp.phaseCurrents = {
        U: Number(base.toFixed(2)),
        V: Number(base.toFixed(2)),
        W: Number(base.toFixed(2)),
      };
      targetRpm = -1750;
      if (comp.loadFactor > 1.05) {
        nextStatus = 'overcurrent';
        targetRpm = -Math.max(1200, 1750 - (comp.loadFactor - 1) * 400);
      }
    } else if (rawStatus === 'single_phase') {
      // Locked/humming current spike on energized phases
      const spike = comp.nominalAmps * 1.75 * Math.max(1, comp.loadFactor);
      comp.phaseCurrents = {
        U: uPots.some((p) => PHASE_SET.has(p)) ? Number(spike.toFixed(2)) : 0,
        V: vPots.some((p) => PHASE_SET.has(p)) ? Number(spike.toFixed(2)) : 0,
        W: wPots.some((p) => PHASE_SET.has(p)) ? Number(spike.toFixed(2)) : 0,
      };
      targetRpm = 0;
    } else {
      comp.phaseCurrents = { U: 0, V: 0, W: 0 };
      targetRpm = 0;
    }

    comp.status = nextStatus;

    // Smooth RPM acceleration / deceleration
    const accelRate = targetRpm === 0 ? 1800 : 2400; // RPM per second
    const deltaRpm = targetRpm - comp.rpm;
    const maxStep = accelRate * dtSec;
    if (Math.abs(deltaRpm) <= maxStep) {
      comp.rpm = targetRpm;
    } else {
      comp.rpm += Math.sign(deltaRpm) * maxStep;
    }

    // Advance rotor angle (visual speed scaled nicely so blades are clearly visible)
    const visualDegPerSec = (comp.rpm / 1750) * 320;
    comp.angle = (comp.angle + visualDegPerSec * dtSec) % 360;

    maxMotorCurrent = Math.max(
      maxMotorCurrent,
      comp.phaseCurrents.U,
      comp.phaseCurrents.V,
      comp.phaseCurrents.W
    );
  }

  // Update thermal relay heating & tripping
  for (const comp of components) {
    if (comp.type !== 'thermal_relay') continue;

    // Check if thermal relay actually has live motor current passing through it
    const t1Pots = nodePotentials[`${comp.id}:T1`] ?? [];
    const t2Pots = nodePotentials[`${comp.id}:T2`] ?? [];
    const t3Pots = nodePotentials[`${comp.id}:T3`] ?? [];
    const hasPowerFlow =
      t1Pots.some((p) => PHASE_SET.has(p)) ||
      t2Pots.some((p) => PHASE_SET.has(p)) ||
      t3Pots.some((p) => PHASE_SET.has(p));

    const current = hasPowerFlow ? maxMotorCurrent : 0;
    comp.measuredCurrent = Number(current.toFixed(2));

    if (!comp.tripped) {
      if (current > comp.settingAmps) {
        const ratio = current / comp.settingAmps;
        // Faster trip for higher overcurrent (educational responsiveness: ~3-6s on severe overload)
        const heatRate = (ratio * ratio - 1) * 28;
        comp.heatLevel = Math.min(100, comp.heatLevel + heatRate * dtSec);
        if (comp.heatLevel >= 100) {
          comp.tripped = true;
          lastEvent = {
            type: 'trip_overload',
            message: `Relé térmico ${comp.tag} desarmado por sobrecorrente (${current.toFixed(1)} A > ${comp.settingAmps.toFixed(1)} A)!`,
            timestamp: prev.simTimeMs + dtMs,
          };
        }
      } else {
        comp.heatLevel = Math.max(0, comp.heatLevel - 15 * dtSec);
      }
    }
  }

  // Compute wire electrical states for live highlighting & clamp ammeter readings
  const wireStates: Record<string, WireElectricalState> = {};
  const motor = components.find((c) => c.type === 'motor');

  for (const wire of prev.wires) {
    const pots = nodePotentials[wire.from] ?? nodePotentials[wire.to] ?? [];
    const energized = pots.length > 0;
    let current = 0;

    if (energized && motor && motor.type === 'motor') {
      // If wire connects to motor U1/V1/W1 or corresponds to a power phase flowing to motor
      if (wire.to === `${motor.id}:U1` || wire.from === `${motor.id}:U1`) {
        current = motor.phaseCurrents.U;
      } else if (
        wire.to === `${motor.id}:V1` ||
        wire.from === `${motor.id}:V1`
      ) {
        current = motor.phaseCurrents.V;
      } else if (
        wire.to === `${motor.id}:W1` ||
        wire.from === `${motor.id}:W1`
      ) {
        current = motor.phaseCurrents.W;
      } else if (
        (wire.color === 'R' || wire.color === 'S' || wire.color === 'T') &&
        motor.status !== 'stopped'
      ) {
        // Approximate power trunk current by matching phase
        const phase = wire.color;
        if (motor.connectedPhases.U.includes(phase)) {
          current = motor.phaseCurrents.U;
        } else if (motor.connectedPhases.V.includes(phase)) {
          current = motor.phaseCurrents.V;
        } else if (motor.connectedPhases.W.includes(phase)) {
          current = motor.phaseCurrents.W;
        }
      } else if (wire.color === 'CMD') {
        // Small control coil holding current (~0.18A) when energized
        current = energized ? 0.18 : 0;
      }
    }

    wireStates[wire.id] = {
      energized,
      potentials: pots,
      current: Number(current.toFixed(2)),
    };
  }

  return {
    ...prev,
    components,
    nodePotentials,
    wireStates,
    shortCircuit,
    lastEvent,
    tickCount: prev.tickCount + 1,
    simTimeMs: prev.simTimeMs + dtMs,
  };
}

/**
 * Computes multimeter reading for voltage or continuity between two terminals,
 * or clamp current on a specific wire.
 */
export function computeMultimeterReading(
  state: SimulationState,
  mode: 'voltage' | 'continuity' | 'current',
  probeA: string | null,
  probeB: string | null,
  clampWireId: string | null
): MultimeterReading {
  if (mode === 'current') {
    if (!clampWireId) {
      return {
        mode: 'current',
        value: 0,
        unit: 'A',
        display: '---',
        note: 'Clique em um cabo para abraçar com o alicate',
      };
    }
    const ws = state.wireStates[clampWireId];
    const val = ws?.current ?? 0;
    return {
      mode: 'current',
      value: val,
      unit: 'A',
      display: val.toFixed(2),
      note: val > 0 ? 'Corrente RMS detectada' : 'Sem carga / Circuito aberto',
    };
  }

  if (!probeA || !probeB) {
    return {
      mode,
      value: 0,
      unit: mode === 'voltage' ? 'V' : 'Ω',
      display: '---',
      note: !probeA
        ? 'Selecione a ponta de prova vermelha (V/Ω)'
        : 'Selecione a ponta de prova preta (COM)',
    };
  }

  if (mode === 'voltage') {
    const potA = state.nodePotentials[probeA] ?? [];
    const potB = state.nodePotentials[probeB] ?? [];
    const v = measureVoltageBetween(potA, potB);
    return {
      mode: 'voltage',
      value: v,
      unit: 'V',
      display: v.toFixed(0),
      note:
        v >= 380
          ? 'Tensão de linha (Fase-Fase)'
          : v >= 220
            ? 'Tensão de fase (Fase-Neutro/Terra)'
            : potA.length === 0 && potB.length === 0
              ? 'Ambos os pontos desenergizados'
              : 'Mesmo potencial / Sem d.d.p.',
    };
  }

  // Continuity / Resistance mode (Ω)
  // For safety/realism, warn if measuring continuity on energized nodes
  const potA = state.nodePotentials[probeA] ?? [];
  const potB = state.nodePotentials[probeB] ?? [];
  if (potA.length > 0 || potB.length > 0) {
    return {
      mode: 'continuity',
      value: 9999,
      unit: 'Ω',
      display: 'OL!',
      continuityBeep: false,
      note: 'Atenção: desligue Q1 para medir continuidade!',
    };
  }

  // Direct wire / closed contact continuity
  const adj = buildAdjacency(state.components, state.wires);
  const visited = new Set<string>([probeA]);
  const queue = [probeA];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr === probeB) {
      return {
        mode: 'continuity',
        value: 0.2,
        unit: 'Ω',
        display: '0.2',
        continuityBeep: true,
        note: 'Continuidade OK (BIP!)',
      };
    }
    const nexts = adj.get(curr) ?? [];
    for (const n of nexts) {
      if (!visited.has(n)) {
        visited.add(n);
        queue.push(n);
      }
    }
  }

  // Check if probes are across a single contactor coil (A1/A2)
  const [compA, termA] = probeA.split(':');
  const [compB, termB] = probeB.split(':');
  if (compA === compB) {
    const comp = state.components.find((c) => c.id === compA);
    if (
      comp?.type === 'contactor' &&
      ((termA === 'A1' && termB === 'A2') || (termA === 'A2' && termB === 'A1'))
    ) {
      if (comp.fault === 'open_coil') {
        return {
          mode: 'continuity',
          value: Infinity,
          unit: 'Ω',
          display: 'OL',
          continuityBeep: false,
          note: `Defeito! Bobina de ${comp.tag} ABERTA!`,
        };
      }
      return {
        mode: 'continuity',
        value: 520,
        unit: 'Ω',
        display: '520',
        continuityBeep: false,
        note: `Bobina de ${comp.tag} íntegra (~520 Ω)`,
      };
    }

    if (
      comp?.type === 'lamp' &&
      ((termA === 'X1' && termB === 'X2') || (termA === 'X2' && termB === 'X1'))
    ) {
      return {
        mode: 'continuity',
        value: 1200,
        unit: 'Ω',
        display: '1.2k',
        continuityBeep: false,
        note: `Sinaleiro ${comp.tag} íntegro`,
      };
    }
  }

  return {
    mode: 'continuity',
    value: Infinity,
    unit: 'Ω',
    display: 'OL',
    continuityBeep: false,
    note: 'Circuito aberto (sem continuidade)',
  };
}
