import {
  isInputAddress,
  isMemoryAddress,
  isOutputAddress,
  PLC_INPUT_ADDRESSES,
  PLC_OUTPUT_ADDRESSES,
  type LadderComparatorNode,
  type LadderConditionNode,
  type LadderRung,
  type PlcComparatorOp,
  type PlcCounterState,
  type PlcFaultSpec,
  type PlcFieldInputDevice,
  type PlcInputAddress,
  type PlcMemoryAddress,
  type PlcOutputAddress,
  type PlcPowerFlowSnapshot,
  type PlcRunMode,
  type PlcSimulationState,
  type PlcTimerState,
} from './types';

export function createEmptyInputs(): Record<PlcInputAddress, boolean> {
  return {
    'I0.0': false,
    'I0.1': false,
    'I0.2': false,
    'I0.3': false,
    'I0.4': false,
    'I0.5': false,
  };
}

export function createEmptyOutputs(): Record<PlcOutputAddress, boolean> {
  return {
    'Q0.0': false,
    'Q0.1': false,
    'Q0.2': false,
    'Q0.3': false,
  };
}

export function createEmptyMemories(): Record<PlcMemoryAddress, boolean> {
  return {
    'M0.0': false,
    'M0.1': false,
    'M0.2': false,
    'M0.3': false,
  };
}

export function createInitialPlcState(params: {
  rungs: readonly LadderRung[];
  fieldInputs: readonly PlcFieldInputDevice[];
  runMode?: PlcRunMode;
  faults?: readonly PlcFaultSpec[];
  stepMode?: boolean;
}): PlcSimulationState {
  const inputs = createEmptyInputs();
  const fieldPressed = createEmptyInputs();
  const activeFaults = params.faults ?? [];

  for (const dev of params.fieldInputs) {
    inputs[dev.address] = computeRawFieldSignal(dev, false, activeFaults);
  }

  return {
    runMode: params.runMode ?? 'RUN',
    fieldPressed,
    inputs,
    outputImage: createEmptyOutputs(),
    physicalOutputs: createEmptyOutputs(),
    memories: createEmptyMemories(),
    edgePrev: {},
    timers: {},
    counters: {},
    rungs: params.rungs.map((r) => ({ ...r })),
    activeFaults: activeFaults.map((f) => ({ ...f })),
    powerFlow: {
      activeRungs: {},
      activeNodes: {},
      activeBranches: {},
      doubleCoilAddresses: detectDoubleCoils(params.rungs),
    },
    scan: {
      phase: 'IDLE',
      activeRungIndex: -1,
      cycleCount: 0,
      stepMode: params.stepMode ?? false,
    },
    simTimeMs: 0,
    q00RisingEdges: 0,
    q00FallingEdges: 0,
  };
}

export function computeRawFieldSignal(
  device: PlcFieldInputDevice | undefined,
  pressed: boolean,
  faults: readonly PlcFaultSpec[]
): boolean {
  if (!device) {
    return pressed;
  }
  const deadInput = faults.some(
    (f) => f.kind === 'DEAD_INPUT' && f.target === device.address
  );
  if (deadInput) {
    return false;
  }
  const invertedField = faults.some(
    (f) => f.kind === 'INVERTED_FIELD_NC' && f.target === device.address
  );
  // Se normalmente fechado (NF): em repouso = true, pressionado = false
  // Se houver defeito INVERTED_FIELD_NC: o NF foi trocado por um NA em campo
  const effectiveNc = invertedField ? !Boolean(device.normallyClosed) : Boolean(device.normallyClosed);
  return effectiveNc ? !pressed : pressed;
}

export function detectDoubleCoils(rungs: readonly LadderRung[]): string[] {
  const counts = new Map<string, number>();
  for (const rung of rungs) {
    if (rung.output.kind === 'COIL') {
      const addr = rung.output.address;
      counts.set(addr, (counts.get(addr) ?? 0) + 1);
    }
  }
  const duplicates: string[] = [];
  for (const [addr, count] of counts.entries()) {
    if (count > 1) {
      duplicates.push(addr);
    }
  }
  return duplicates;
}

export function evaluateComparator(
  cv: number,
  op: PlcComparatorOp,
  value: number
): boolean {
  switch (op) {
    case '==':
      return cv === value;
    case '>=':
      return cv >= value;
    case '>':
      return cv > value;
    case '<=':
      return cv <= value;
    case '<':
      return cv < value;
  }
}

function readBitValue(
  address: string,
  inputs: Readonly<Record<PlcInputAddress, boolean>>,
  outputImage: Readonly<Record<PlcOutputAddress, boolean>>,
  memories: Readonly<Record<PlcMemoryAddress, boolean>>,
  timers: Readonly<Record<string, PlcTimerState>>,
  counters: Readonly<Record<string, PlcCounterState>>
): boolean {
  if (isInputAddress(address)) {
    return inputs[address];
  }
  if (isOutputAddress(address)) {
    return outputImage[address];
  }
  if (isMemoryAddress(address)) {
    return memories[address];
  }
  if (timers[address]) {
    return timers[address].q;
  }
  if (counters[address]) {
    return counters[address].q;
  }
  return false;
}

function evaluateConditionNode(
  node: LadderConditionNode,
  inputs: Readonly<Record<PlcInputAddress, boolean>>,
  outputImage: Readonly<Record<PlcOutputAddress, boolean>>,
  memories: Readonly<Record<PlcMemoryAddress, boolean>>,
  timers: Readonly<Record<string, PlcTimerState>>,
  counters: Readonly<Record<string, PlcCounterState>>,
  edgePrev: Record<string, boolean>
): boolean {
  if (node.kind === 'CMP') {
    const cmp = node as LadderComparatorNode;
    const counter = counters[cmp.sourceId];
    const cv = counter ? counter.cv : 0;
    return evaluateComparator(cv, cmp.op, cmp.value);
  }

  const raw = readBitValue(node.address, inputs, outputImage, memories, timers, counters);

  if (node.kind === 'NO_CONTACT') {
    return raw;
  }
  if (node.kind === 'NC_CONTACT') {
    return !raw;
  }

  const prev = edgePrev[node.id] ?? false;
  edgePrev[node.id] = raw;

  if (node.kind === 'P_EDGE') {
    return raw && !prev;
  }
  // N_EDGE
  return !raw && prev;
}

function readInputImage(
  state: PlcSimulationState,
  fieldInputs: readonly PlcFieldInputDevice[]
): Record<PlcInputAddress, boolean> {
  const nextInputs = createEmptyInputs();
  const deviceMap = new Map<PlcInputAddress, PlcFieldInputDevice>();
  for (const dev of fieldInputs) {
    deviceMap.set(dev.address, dev);
  }
  for (const addr of PLC_INPUT_ADDRESSES) {
    const dev = deviceMap.get(addr);
    const pressed = state.fieldPressed[addr] ?? false;
    nextInputs[addr] = computeRawFieldSignal(dev, pressed, state.activeFaults);
  }
  return nextInputs;
}

function writePhysicalOutputs(
  outputImage: Readonly<Record<PlcOutputAddress, boolean>>,
  faults: readonly PlcFaultSpec[]
): Record<PlcOutputAddress, boolean> {
  const phys = createEmptyOutputs();
  for (const addr of PLC_OUTPUT_ADDRESSES) {
    const deadOutput = faults.some((f) => f.kind === 'DEAD_OUTPUT' && f.target === addr);
    const stuckBit = faults.some((f) => f.kind === 'STUCK_BIT' && f.target === addr);
    if (stuckBit) {
      phys[addr] = true;
    } else if (deadOutput) {
      phys[addr] = false;
    } else {
      phys[addr] = outputImage[addr];
    }
  }
  return phys;
}

function executeSingleRung(
  rung: LadderRung,
  dtMs: number,
  inputs: Readonly<Record<PlcInputAddress, boolean>>,
  outputImage: Record<PlcOutputAddress, boolean>,
  memories: Record<PlcMemoryAddress, boolean>,
  timers: Record<string, PlcTimerState>,
  counters: Record<string, PlcCounterState>,
  edgePrev: Record<string, boolean>,
  activeNodes: Record<string, boolean>,
  activeBranches: Record<string, boolean>,
  activeRungs: Record<string, boolean>
): void {
  let rungResult = rung.branches.length === 0;

  for (const branch of rung.branches) {
    let branchResult = true;
    for (const node of branch.nodes) {
      const nodeResult = evaluateConditionNode(
        node,
        inputs,
        outputImage,
        memories,
        timers,
        counters,
        edgePrev
      );
      activeNodes[node.id] = nodeResult;
      if (!nodeResult) {
        branchResult = false;
      }
    }
    activeBranches[branch.id] = branchResult;
    if (branchResult) {
      rungResult = true;
    }
  }

  activeRungs[rung.id] = rungResult;

  const out = rung.output;
  if (out.kind === 'COIL') {
    if (isOutputAddress(out.address)) {
      outputImage[out.address] = rungResult;
    } else if (isMemoryAddress(out.address)) {
      memories[out.address] = rungResult;
    }
    return;
  }

  if (out.kind === 'SET_COIL') {
    if (rungResult) {
      if (isOutputAddress(out.address)) {
        outputImage[out.address] = true;
      } else if (isMemoryAddress(out.address)) {
        memories[out.address] = true;
      }
    }
    return;
  }

  if (out.kind === 'RESET_COIL') {
    if (rungResult) {
      if (isOutputAddress(out.address)) {
        outputImage[out.address] = false;
      } else if (isMemoryAddress(out.address)) {
        memories[out.address] = false;
      }
    }
    return;
  }

  if (out.kind === 'TON' || out.kind === 'TOF' || out.kind === 'TP') {
    const prev = timers[out.id] ?? {
      id: out.id,
      kind: out.kind,
      ptMs: out.ptMs,
      etMs: 0,
      q: false,
      prevIn: false,
    };
    const ptMs = Math.max(0, out.ptMs);
    let etMs = prev.etMs;
    let q = prev.q;

    if (out.kind === 'TON') {
      if (rungResult) {
        etMs = Math.min(ptMs, prev.etMs + dtMs);
        q = ptMs === 0 ? true : etMs >= ptMs;
      } else {
        etMs = 0;
        q = false;
      }
    } else if (out.kind === 'TOF') {
      if (rungResult) {
        etMs = 0;
        q = true;
      } else if (prev.q) {
        etMs = Math.min(ptMs, prev.etMs + dtMs);
        q = etMs < ptMs;
      } else {
        etMs = ptMs;
        q = false;
      }
    } else {
      // TP — Pulso fixo na borda de subida de rungResult
      const rising = rungResult && !prev.prevIn;
      if (rising && !prev.q) {
        etMs = Math.min(ptMs, dtMs);
        q = ptMs > 0 && etMs < ptMs;
      } else if (prev.q) {
        etMs = Math.min(ptMs, prev.etMs + dtMs);
        q = etMs < ptMs;
      } else {
        etMs = 0;
        q = false;
      }
    }

    timers[out.id] = {
      id: out.id,
      kind: out.kind,
      ptMs,
      etMs,
      q,
      prevIn: rungResult,
    };
    activeRungs[rung.id] = q || rungResult;
    return;
  }

  // CTU / CTUD
  if (out.kind !== 'CTU' && out.kind !== 'CTUD') {
    return;
  }
  const prevC = counters[out.id] ?? {
    id: out.id,
    kind: out.kind,
    pv: out.pv,
    cv: 0,
    q: false,
    prevCu: false,
    prevCd: false,
  };

  let cv = prevC.cv;
  const cuRising = rungResult && !prevC.prevCu;
  const resetActive = out.resetAddress
    ? readBitValue(out.resetAddress, inputs, outputImage, memories, timers, counters)
    : false;
  const cdActive =
    out.kind === 'CTUD' && out.countDownAddress
      ? readBitValue(out.countDownAddress, inputs, outputImage, memories, timers, counters)
      : false;
  const cdRising = cdActive && !prevC.prevCd;

  if (resetActive) {
    cv = 0;
  } else {
    if (cuRising) {
      cv += 1;
    }
    if (cdRising) {
      cv = Math.max(0, cv - 1);
    }
  }

  const q = cv >= out.pv;
  counters[out.id] = {
    id: out.id,
    kind: out.kind,
    pv: out.pv,
    cv,
    q,
    prevCu: rungResult,
    prevCd: cdActive,
  };
  activeRungs[rung.id] = q || rungResult;
}

/**
 * Executa um ciclo completo de SCAN:
 * 1) Leitura das entradas físicas (I0.x)
 * 2) Execução das rungs de cima para baixo (somente em modo RUN)
 * 3) Atualização das saídas físicas (Q0.x)
 */
export function stepPlcScan(
  state: PlcSimulationState,
  fieldInputs: readonly PlcFieldInputDevice[],
  dtMs: number
): PlcSimulationState {
  const prevQ00 = state.physicalOutputs['Q0.0'];
  const inputs = readInputImage(state, fieldInputs);
  const outputImage: Record<PlcOutputAddress, boolean> = { ...state.outputImage };
  const memories: Record<PlcMemoryAddress, boolean> = { ...state.memories };
  const timers: Record<string, PlcTimerState> = { ...state.timers };
  const counters: Record<string, PlcCounterState> = { ...state.counters };
  const edgePrev: Record<string, boolean> = { ...state.edgePrev };

  const activeRungs: Record<string, boolean> = {};
  const activeNodes: Record<string, boolean> = {};
  const activeBranches: Record<string, boolean> = {};
  const doubleCoilAddresses = detectDoubleCoils(state.rungs);

  if (state.runMode === 'RUN') {
    for (const rung of state.rungs) {
      executeSingleRung(
        rung,
        dtMs,
        inputs,
        outputImage,
        memories,
        timers,
        counters,
        edgePrev,
        activeNodes,
        activeBranches,
        activeRungs
      );
    }
  }

  const physicalOutputs = writePhysicalOutputs(outputImage, state.activeFaults);
  const nextQ00 = physicalOutputs['Q0.0'];

  const powerFlow: PlcPowerFlowSnapshot = {
    activeRungs,
    activeNodes,
    activeBranches,
    doubleCoilAddresses,
  };

  return {
    ...state,
    inputs,
    outputImage,
    physicalOutputs,
    memories,
    timers,
    counters,
    edgePrev,
    powerFlow,
    scan: {
      ...state.scan,
      phase: 'IDLE',
      activeRungIndex: -1,
      cycleCount: state.scan.cycleCount + 1,
    },
    simTimeMs: state.simTimeMs + dtMs,
    q00RisingEdges: state.q00RisingEdges + (!prevQ00 && nextQ00 ? 1 : 0),
    q00FallingEdges: state.q00FallingEdges + (prevQ00 && !nextQ00 ? 1 : 0),
  };
}

/**
 * Avança exatamente UMA etapa do ciclo SCAN (modo passo a passo / p04):
 * IDLE -> READ_INPUTS -> EXEC_RUNG(0) -> ... -> EXEC_RUNG(n-1) -> WRITE_OUTPUTS -> IDLE
 */
export function advancePlcScanStep(
  state: PlcSimulationState,
  fieldInputs: readonly PlcFieldInputDevice[],
  dtMs = 150
): PlcSimulationState {
  const { phase, activeRungIndex, cycleCount } = state.scan;
  const doubleCoilAddresses = detectDoubleCoils(state.rungs);

  if (phase === 'IDLE') {
    const inputs = readInputImage(state, fieldInputs);
    return {
      ...state,
      inputs,
      scan: {
        ...state.scan,
        phase: 'READ_INPUTS',
        activeRungIndex: -1,
      },
    };
  }

  if (phase === 'READ_INPUTS') {
    if (state.runMode === 'STOP' || state.rungs.length === 0) {
      return {
        ...state,
        scan: {
          ...state.scan,
          phase: 'WRITE_OUTPUTS',
          activeRungIndex: -1,
        },
      };
    }
    const outputImage: Record<PlcOutputAddress, boolean> = { ...state.outputImage };
    const memories: Record<PlcMemoryAddress, boolean> = { ...state.memories };
    const timers: Record<string, PlcTimerState> = { ...state.timers };
    const counters: Record<string, PlcCounterState> = { ...state.counters };
    const edgePrev: Record<string, boolean> = { ...state.edgePrev };
    const activeRungs: Record<string, boolean> = { ...state.powerFlow.activeRungs };
    const activeNodes: Record<string, boolean> = { ...state.powerFlow.activeNodes };
    const activeBranches: Record<string, boolean> = { ...state.powerFlow.activeBranches };

    executeSingleRung(
      state.rungs[0],
      dtMs,
      state.inputs,
      outputImage,
      memories,
      timers,
      counters,
      edgePrev,
      activeNodes,
      activeBranches,
      activeRungs
    );

    return {
      ...state,
      outputImage,
      memories,
      timers,
      counters,
      edgePrev,
      powerFlow: { activeRungs, activeNodes, activeBranches, doubleCoilAddresses },
      scan: {
        ...state.scan,
        phase: 'EXEC_RUNG',
        activeRungIndex: 0,
      },
    };
  }

  if (phase === 'EXEC_RUNG') {
    const nextIdx = activeRungIndex + 1;
    if (nextIdx >= state.rungs.length) {
      const prevQ00 = state.physicalOutputs['Q0.0'];
      const physicalOutputs = writePhysicalOutputs(state.outputImage, state.activeFaults);
      const nextQ00 = physicalOutputs['Q0.0'];
      return {
        ...state,
        physicalOutputs,
        simTimeMs: state.simTimeMs + dtMs,
        q00RisingEdges: state.q00RisingEdges + (!prevQ00 && nextQ00 ? 1 : 0),
        q00FallingEdges: state.q00FallingEdges + (prevQ00 && !nextQ00 ? 1 : 0),
        scan: {
          ...state.scan,
          phase: 'WRITE_OUTPUTS',
          activeRungIndex: -1,
        },
      };
    }

    const outputImage: Record<PlcOutputAddress, boolean> = { ...state.outputImage };
    const memories: Record<PlcMemoryAddress, boolean> = { ...state.memories };
    const timers: Record<string, PlcTimerState> = { ...state.timers };
    const counters: Record<string, PlcCounterState> = { ...state.counters };
    const edgePrev: Record<string, boolean> = { ...state.edgePrev };
    const activeRungs: Record<string, boolean> = { ...state.powerFlow.activeRungs };
    const activeNodes: Record<string, boolean> = { ...state.powerFlow.activeNodes };
    const activeBranches: Record<string, boolean> = { ...state.powerFlow.activeBranches };

    executeSingleRung(
      state.rungs[nextIdx],
      dtMs,
      state.inputs,
      outputImage,
      memories,
      timers,
      counters,
      edgePrev,
      activeNodes,
      activeBranches,
      activeRungs
    );

    return {
      ...state,
      outputImage,
      memories,
      timers,
      counters,
      edgePrev,
      powerFlow: { activeRungs, activeNodes, activeBranches, doubleCoilAddresses },
      scan: {
        ...state.scan,
        phase: 'EXEC_RUNG',
        activeRungIndex: nextIdx,
      },
    };
  }

  // WRITE_OUTPUTS -> IDLE (ciclo completo)
  return {
    ...state,
    scan: {
      ...state.scan,
      phase: 'IDLE',
      activeRungIndex: -1,
      cycleCount: cycleCount + 1,
    },
  };
}

export function getDeviceLabel(
  fieldInputs: readonly PlcFieldInputDevice[],
  address: PlcInputAddress
): string {
  return fieldInputs.find((d) => d.address === address)?.tag ?? address;
}
