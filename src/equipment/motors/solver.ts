import {
  MOTOR_COILS_12,
  MOTOR_COILS_6,
  MOTOR_TERMINALS_12,
  MOTOR_TERMINALS_6,
  type LineVoltage,
  type MotorBridge,
  type MotorClosingType,
  type MotorCoilDef,
  type MotorFaultType,
  type MotorInternalHealth,
  type MotorMeasurement,
  type MotorNameplate,
  type MotorSimulationFault,
  type MotorSimulationState,
  type MotorSupplyConnection,
  type MotorTerminalCount,
  type MotorTerminalId,
} from './types';

export function getCoilsForMotor(terminalCount: MotorTerminalCount): readonly MotorCoilDef[] {
  return terminalCount === 6 ? MOTOR_COILS_6 : MOTOR_COILS_12;
}

export function getTerminalsForMotor(terminalCount: MotorTerminalCount): readonly MotorTerminalId[] {
  return terminalCount === 6 ? MOTOR_TERMINALS_6 : MOTOR_TERMINALS_12;
}

export function buildDefaultHealth(
  fault: MotorFaultType,
  overrides?: Partial<MotorInternalHealth>
): MotorInternalHealth {
  const base: MotorInternalHealth = {
    baseResistanceOhm: 4.2,
    insulationToGroundMOhm: 520,
    insulationBetweenCoilsMOhm: 640,
  };

  let withFault: MotorInternalHealth = base;
  switch (fault) {
    case 'WET_INSULATION':
      withFault = {
        ...base,
        insulationToGroundMOhm: 1.2,
        insulationBetweenCoilsMOhm: 2.8,
      };
      break;
    case 'GROUND_SHORT':
      withFault = {
        ...base,
        groundedCoils: ['U1-U2'],
        insulationToGroundMOhm: 0.0,
        coilGroundInsulationOverrides: {
          'U1-U2': 0.0,
          'V1-V2': 480,
          'W1-W2': 510,
        },
      };
      break;
    case 'OPEN_WINDING':
      withFault = {
        ...base,
        openCoils: ['V1-V2'],
      };
      break;
    case 'PHASE_TO_PHASE_SHORT':
      withFault = {
        ...base,
        phaseShortPairs: [['U1-U2', 'V1-V2']],
        insulationBetweenCoilsMOhm: 0.0,
      };
      break;
    case 'UNBALANCED_WINDING':
      withFault = {
        ...base,
        coilResistanceOverrides: {
          'U1-U2': 4.2,
          'V1-V2': 4.3,
          'W1-W2': 1.4,
        },
      };
      break;
    default:
      break;
  }

  return {
    ...withFault,
    ...overrides,
    coilResistanceOverrides:
      overrides?.coilResistanceOverrides ?? withFault.coilResistanceOverrides,
    openCoils: overrides?.openCoils ?? withFault.openCoils,
    groundedCoils: overrides?.groundedCoils ?? withFault.groundedCoils,
    phaseShortPairs: overrides?.phaseShortPairs ?? withFault.phaseShortPairs,
    coilGroundInsulationOverrides:
      overrides?.coilGroundInsulationOverrides ?? withFault.coilGroundInsulationOverrides,
  };
}

export function createBridgeId(a: MotorTerminalId, b: MotorTerminalId): string {
  return [a, b].sort().join('--');
}

export function toggleBridgeInList(
  bridges: readonly MotorBridge[],
  a: MotorTerminalId,
  b: MotorTerminalId
): MotorBridge[] {
  if (a === b) {
    return [...bridges];
  }
  const id = createBridgeId(a, b);
  const exists = bridges.some((br) => br.id === id);
  if (exists) {
    return bridges.filter((br) => br.id !== id);
  }
  return [...bridges, { id, a, b }];
}

/** Constrói classes de equivalência (Union-Find) apenas com as pontes externas. */
function buildBridgeComponents(bridges: readonly MotorBridge[]): Map<MotorTerminalId, Set<MotorTerminalId>> {
  const adj = new Map<MotorTerminalId, Set<MotorTerminalId>>();
  const ensure = (t: MotorTerminalId): Set<MotorTerminalId> => {
    let s = adj.get(t);
    if (!s) {
      s = new Set();
      adj.set(t, s);
    }
    return s;
  };

  for (const br of bridges) {
    ensure(br.a).add(br.b);
    ensure(br.b).add(br.a);
  }

  const visited = new Set<MotorTerminalId>();
  const result = new Map<MotorTerminalId, Set<MotorTerminalId>>();

  for (const node of adj.keys()) {
    if (visited.has(node)) continue;
    const comp = new Set<MotorTerminalId>();
    const stack: MotorTerminalId[] = [node];
    while (stack.length > 0) {
      const cur = stack.pop()!;
      if (visited.has(cur)) continue;
      visited.add(cur);
      comp.add(cur);
      for (const nxt of adj.get(cur) ?? []) {
        if (!visited.has(nxt)) stack.push(nxt);
      }
    }
    for (const member of comp) {
      result.set(member, comp);
    }
  }

  return result;
}

function getNetOf(
  comps: Map<MotorTerminalId, Set<MotorTerminalId>>,
  t: MotorTerminalId
): Set<MotorTerminalId> {
  return comps.get(t) ?? new Set([t]);
}

function areConnectedByBridges(
  comps: Map<MotorTerminalId, Set<MotorTerminalId>>,
  a: MotorTerminalId,
  b: MotorTerminalId
): boolean {
  if (a === b) return true;
  return getNetOf(comps, a).has(b);
}

function allSameNet(
  comps: Map<MotorTerminalId, Set<MotorTerminalId>>,
  terminals: readonly MotorTerminalId[]
): boolean {
  if (terminals.length <= 1) return true;
  const first = terminals[0];
  return terminals.slice(1).every((t) => areConnectedByBridges(comps, first, t));
}

function distinctNets(
  comps: Map<MotorTerminalId, Set<MotorTerminalId>>,
  terminals: readonly MotorTerminalId[]
): boolean {
  for (let i = 0; i < terminals.length; i++) {
    for (let j = i + 1; j < terminals.length; j++) {
      if (areConnectedByBridges(comps, terminals[i], terminals[j])) {
        return false;
      }
    }
  }
  return true;
}

export function detectClosingType(
  terminalCount: MotorTerminalCount,
  bridges: readonly MotorBridge[]
): MotorClosingType | null {
  const comps = buildBridgeComponents(bridges);

  if (terminalCount === 6) {
    // Estrela (Y): U2-V2-W2 unidos, U1/V1/W1 separados entre si e do ponto estrela
    if (
      allSameNet(comps, ['U2', 'V2', 'W2']) &&
      distinctNets(comps, ['U1', 'V1', 'W1', 'U2'])
    ) {
      return 'Y';
    }
    // Triângulo (Δ): U1-W2, V1-U2, W1-V2 (ou sentido oposto U1-V2, V1-W2, W1-U2)
    const d1 =
      areConnectedByBridges(comps, 'U1', 'W2') &&
      areConnectedByBridges(comps, 'V1', 'U2') &&
      areConnectedByBridges(comps, 'W1', 'V2') &&
      distinctNets(comps, ['U1', 'V1', 'W1']);
    const d2 =
      areConnectedByBridges(comps, 'U1', 'V2') &&
      areConnectedByBridges(comps, 'V1', 'W2') &&
      areConnectedByBridges(comps, 'W1', 'U2') &&
      distinctNets(comps, ['U1', 'V1', 'W1']);
    if (d1 || d2) {
      return 'DELTA';
    }
    return null;
  }

  // 12 pontas
  // Duplo-Estrela (YY): (U1-U3), (V1-V3), (W1-W3), (U2-V2-W2-U4-V4-W4)
  // ou dois centros estrela separados: (U2-V2-W2) e (U4-V4-W4)
  const parallelInputs =
    areConnectedByBridges(comps, 'U1', 'U3') &&
    areConnectedByBridges(comps, 'V1', 'V3') &&
    areConnectedByBridges(comps, 'W1', 'W3') &&
    distinctNets(comps, ['U1', 'V1', 'W1']);

  if (parallelInputs) {
    const yyShared =
      allSameNet(comps, ['U2', 'V2', 'W2', 'U4', 'V4', 'W4']) &&
      distinctNets(comps, ['U1', 'V1', 'W1', 'U2']);
    const yySplit =
      allSameNet(comps, ['U2', 'V2', 'W2']) &&
      allSameNet(comps, ['U4', 'V4', 'W4']) &&
      distinctNets(comps, ['U1', 'V1', 'W1', 'U2']) &&
      distinctNets(comps, ['U1', 'V1', 'W1', 'U4']);
    if (yyShared || yySplit) {
      return 'YY';
    }

    // Duplo-Triângulo (ΔΔ): (U1-U3-W2-W4), (V1-V3-U2-U4), (W1-W3-V2-V4)
    const dd1 =
      areConnectedByBridges(comps, 'U1', 'W2') &&
      areConnectedByBridges(comps, 'U1', 'W4') &&
      areConnectedByBridges(comps, 'V1', 'U2') &&
      areConnectedByBridges(comps, 'V1', 'U4') &&
      areConnectedByBridges(comps, 'W1', 'V2') &&
      areConnectedByBridges(comps, 'W1', 'V4');
    const dd2 =
      areConnectedByBridges(comps, 'U1', 'V2') &&
      areConnectedByBridges(comps, 'U1', 'V4') &&
      areConnectedByBridges(comps, 'V1', 'W2') &&
      areConnectedByBridges(comps, 'V1', 'W4') &&
      areConnectedByBridges(comps, 'W1', 'U2') &&
      areConnectedByBridges(comps, 'W1', 'U4');
    if (dd1 || dd2) {
      return 'DD';
    }
  }

  // Série: U2-U3, V2-V3, W2-W3
  const seriesLinks =
    areConnectedByBridges(comps, 'U2', 'U3') &&
    areConnectedByBridges(comps, 'V2', 'V3') &&
    areConnectedByBridges(comps, 'W2', 'W3') &&
    distinctNets(comps, ['U1', 'V1', 'W1']);

  if (seriesLinks) {
    // Estrela Série (Y): U4-V4-W4 unidos
    if (
      allSameNet(comps, ['U4', 'V4', 'W4']) &&
      distinctNets(comps, ['U1', 'V1', 'W1', 'U4', 'U2', 'V2', 'W2'])
    ) {
      return 'Y_SERIE';
    }
    // Triângulo Série (Δ): U1-W4, V1-U4, W1-V4 (ou U1-V4, V1-W4, W1-U4)
    const ds1 =
      areConnectedByBridges(comps, 'U1', 'W4') &&
      areConnectedByBridges(comps, 'V1', 'U4') &&
      areConnectedByBridges(comps, 'W1', 'V4') &&
      distinctNets(comps, ['U1', 'V1', 'W1', 'U2', 'V2', 'W2']);
    const ds2 =
      areConnectedByBridges(comps, 'U1', 'V4') &&
      areConnectedByBridges(comps, 'V1', 'W4') &&
      areConnectedByBridges(comps, 'W1', 'U4') &&
      distinctNets(comps, ['U1', 'V1', 'W1', 'U2', 'V2', 'W2']);
    if (ds1 || ds2) {
      return 'DELTA_SERIE';
    }
  }

  return null;
}

export function getRequiredClosing(
  terminalCount: MotorTerminalCount,
  lineVoltageV: LineVoltage
): MotorClosingType {
  if (terminalCount === 6) {
    return lineVoltageV <= 220 ? 'DELTA' : 'Y';
  }
  switch (lineVoltageV) {
    case 220:
      return 'DD';
    case 380:
      return 'YY';
    case 440:
      return 'DELTA_SERIE';
    case 760:
      return 'Y_SERIE';
  }
}

export function getQuickClosingBridges(
  terminalCount: MotorTerminalCount,
  closing: MotorClosingType
): MotorBridge[] {
  if (terminalCount === 6) {
    if (closing === 'Y') {
      return [
        { id: createBridgeId('U2', 'V2'), a: 'U2', b: 'V2' },
        { id: createBridgeId('V2', 'W2'), a: 'V2', b: 'W2' },
      ];
    }
    return [
      { id: createBridgeId('U1', 'W2'), a: 'U1', b: 'W2' },
      { id: createBridgeId('V1', 'U2'), a: 'V1', b: 'U2' },
      { id: createBridgeId('W1', 'V2'), a: 'W1', b: 'V2' },
    ];
  }

  switch (closing) {
    case 'YY':
      return [
        { id: createBridgeId('U1', 'U3'), a: 'U1', b: 'U3' },
        { id: createBridgeId('V1', 'V3'), a: 'V1', b: 'V3' },
        { id: createBridgeId('W1', 'W3'), a: 'W1', b: 'W3' },
        { id: createBridgeId('U2', 'V2'), a: 'U2', b: 'V2' },
        { id: createBridgeId('V2', 'W2'), a: 'V2', b: 'W2' },
        { id: createBridgeId('U4', 'V4'), a: 'U4', b: 'V4' },
        { id: createBridgeId('V4', 'W4'), a: 'V4', b: 'W4' },
        { id: createBridgeId('W2', 'U4'), a: 'W2', b: 'U4' },
      ];
    case 'DD':
      return [
        { id: createBridgeId('U1', 'U3'), a: 'U1', b: 'U3' },
        { id: createBridgeId('V1', 'V3'), a: 'V1', b: 'V3' },
        { id: createBridgeId('W1', 'W3'), a: 'W1', b: 'W3' },
        { id: createBridgeId('U1', 'W2'), a: 'U1', b: 'W2' },
        { id: createBridgeId('W2', 'W4'), a: 'W2', b: 'W4' },
        { id: createBridgeId('V1', 'U2'), a: 'V1', b: 'U2' },
        { id: createBridgeId('U2', 'U4'), a: 'U2', b: 'U4' },
        { id: createBridgeId('W1', 'V2'), a: 'W1', b: 'V2' },
        { id: createBridgeId('V2', 'V4'), a: 'V2', b: 'V4' },
      ];
    case 'DELTA_SERIE':
      return [
        { id: createBridgeId('U2', 'U3'), a: 'U2', b: 'U3' },
        { id: createBridgeId('V2', 'V3'), a: 'V2', b: 'V3' },
        { id: createBridgeId('W2', 'W3'), a: 'W2', b: 'W3' },
        { id: createBridgeId('U1', 'W4'), a: 'U1', b: 'W4' },
        { id: createBridgeId('V1', 'U4'), a: 'V1', b: 'U4' },
        { id: createBridgeId('W1', 'V4'), a: 'W1', b: 'V4' },
      ];
    case 'Y_SERIE':
      return [
        { id: createBridgeId('U2', 'U3'), a: 'U2', b: 'U3' },
        { id: createBridgeId('V2', 'V3'), a: 'V2', b: 'V3' },
        { id: createBridgeId('W2', 'W3'), a: 'W2', b: 'W3' },
        { id: createBridgeId('U4', 'V4'), a: 'U4', b: 'V4' },
        { id: createBridgeId('V4', 'W4'), a: 'V4', b: 'W4' },
      ];
    default:
      return [];
  }
}

export function calculateCoilVoltage(
  lineVoltageV: LineVoltage,
  closing: MotorClosingType | null
): number | null {
  if (!closing) return null;
  const SQRT3 = Math.sqrt(3);
  switch (closing) {
    case 'Y':
      return Math.round(lineVoltageV / SQRT3);
    case 'DELTA':
      return lineVoltageV;
    case 'YY':
      return Math.round(lineVoltageV / SQRT3);
    case 'DD':
      return lineVoltageV;
    case 'DELTA_SERIE':
      return Math.round(lineVoltageV / 2);
    case 'Y_SERIE':
      return Math.round(lineVoltageV / (2 * SQRT3));
  }
}

function detectRotationFromSupply(
  comps: Map<MotorTerminalId, Set<MotorTerminalId>>,
  supply: MotorSupplyConnection
): 'CW' | 'CCW' {
  const { L1, L2, L3 } = supply;
  if (!L1 || !L2 || !L3) return 'CW';

  const phaseOrder = (t: MotorTerminalId): number => {
    if (areConnectedByBridges(comps, t, 'U1') || areConnectedByBridges(comps, t, 'U3')) return 0;
    if (areConnectedByBridges(comps, t, 'V1') || areConnectedByBridges(comps, t, 'V3')) return 1;
    if (areConnectedByBridges(comps, t, 'W1') || areConnectedByBridges(comps, t, 'W3')) return 2;
    return -1;
  };

  const seq = [phaseOrder(L1), phaseOrder(L2), phaseOrder(L3)];
  if (seq.includes(-1)) return 'CW';
  // Permutações pares de (0,1,2) -> CW; ímpares -> CCW
  const key = seq.join('');
  if (key === '012' || key === '120' || key === '201') return 'CW';
  return 'CCW';
}

export function evaluateMotorEnergization(
  state: Pick<
    MotorSimulationState,
    'terminalCount' | 'lineVoltageV' | 'nameplate' | 'bridges' | 'supply' | 'fault' | 'health' | 'motorReplaced' | 'driedInOven'
  >
): {
  readonly detectedClosing: MotorClosingType | null;
  readonly coilVoltageV: number | null;
  readonly simulationFault: MotorSimulationFault | null;
  readonly faultMessage: string | null;
  readonly rotation: 'STOPPED' | 'CW' | 'CCW';
  readonly currentA: number;
  readonly temperatureC: number;
} {
  const comps = buildBridgeComponents(state.bridges);
  const { L1, L2, L3 } = state.supply;

  // Curto direto entre fases nos bornes
  if (L1 && L2 && areConnectedByBridges(comps, L1, L2)) {
    return {
      detectedClosing: null,
      coilVoltageV: null,
      simulationFault: 'SHORT_CIRCUIT',
      faultMessage: 'Curto-circuito direto entre L1 e L2 nos bornes da caixa!',
      rotation: 'STOPPED',
      currentA: 0,
      temperatureC: 45,
    };
  }
  if (L2 && L3 && areConnectedByBridges(comps, L2, L3)) {
    return {
      detectedClosing: null,
      coilVoltageV: null,
      simulationFault: 'SHORT_CIRCUIT',
      faultMessage: 'Curto-circuito direto entre L2 e L3 nos bornes da caixa!',
      rotation: 'STOPPED',
      currentA: 0,
      temperatureC: 45,
    };
  }
  if (L1 && L3 && areConnectedByBridges(comps, L1, L3)) {
    return {
      detectedClosing: null,
      coilVoltageV: null,
      simulationFault: 'SHORT_CIRCUIT',
      faultMessage: 'Curto-circuito direto entre L1 e L3 nos bornes da caixa!',
      rotation: 'STOPPED',
      currentA: 0,
      temperatureC: 45,
    };
  }

  // Defeitos físicos internos (se não reparados)
  if (!state.motorReplaced) {
    if ((state.health.groundedCoils?.length ?? 0) > 0) {
      return {
        detectedClosing: detectClosingType(state.terminalCount, state.bridges),
        coilVoltageV: null,
        simulationFault: 'GROUND_SHORT_TRIP',
        faultMessage: 'Curto à massa! DR/disjuntor desarmou instantaneamente por fuga à carcaça.',
        rotation: 'STOPPED',
        currentA: 0,
        temperatureC: 35,
      };
    }
    if ((state.health.phaseShortPairs?.length ?? 0) > 0) {
      return {
        detectedClosing: detectClosingType(state.terminalCount, state.bridges),
        coilVoltageV: null,
        simulationFault: 'PHASE_SHORT_TRIP',
        faultMessage: 'Curto entre bobinas internas! Proteção atua imediatamente.',
        rotation: 'STOPPED',
        currentA: 0,
        temperatureC: 50,
      };
    }
    if ((state.health.openCoils?.length ?? 0) > 0) {
      return {
        detectedClosing: detectClosingType(state.terminalCount, state.bridges),
        coilVoltageV: null,
        simulationFault: 'OPEN_COIL_PATH',
        faultMessage: 'Bobina interna aberta! Motor ronca como falta de fase e não parte.',
        rotation: 'STOPPED',
        currentA: state.nameplate.nominalCurrentA * 1.4,
        temperatureC: 68,
      };
    }
  }

  // Alimentação trifásica precisa conectar L1, L2 e L3 em U1/V1/W1 (ou U3/V3/W3)
  if (!L1 || !L2 || !L3) {
    return {
      detectedClosing: detectClosingType(state.terminalCount, state.bridges),
      coilVoltageV: null,
      simulationFault: 'OPEN_COIL_PATH',
      faultMessage: 'Falta de fase na alimentação (conecte L1, L2 e L3).',
      rotation: 'STOPPED',
      currentA: 0,
      temperatureC: 28,
    };
  }

  const closing = detectClosingType(state.terminalCount, state.bridges);
  const coilVoltageV = calculateCoilVoltage(state.lineVoltageV, closing);

  if (!closing || coilVoltageV === null) {
    return {
      detectedClosing: null,
      coilVoltageV: null,
      simulationFault: 'OPEN_COIL_PATH',
      faultMessage: 'Fechamento incompleto ou inválido na caixa de ligação.',
      rotation: 'STOPPED',
      currentA: 0,
      temperatureC: 30,
    };
  }

  // Verifica se as 3 fases chegam em 3 entradas distintas (U1, V1, W1)
  const feedsU = [L1, L2, L3].some((t) => areConnectedByBridges(comps, t, 'U1'));
  const feedsV = [L1, L2, L3].some((t) => areConnectedByBridges(comps, t, 'V1'));
  const feedsW = [L1, L2, L3].some((t) => areConnectedByBridges(comps, t, 'W1'));
  if (!feedsU || !feedsV || !feedsW) {
    return {
      detectedClosing: closing,
      coilVoltageV,
      simulationFault: 'OPEN_COIL_PATH',
      faultMessage: 'As fases L1, L2 e L3 devem alimentar os bornes U1, V1 e W1 (ou equivalentes).',
      rotation: 'STOPPED',
      currentA: 0,
      temperatureC: 28,
    };
  }

  const nomCoil = state.nameplate.nominalCoilVoltageV;
  const rotation = detectRotationFromSupply(comps, state.supply);

  if (coilVoltageV > nomCoil * 1.15) {
    return {
      detectedClosing: closing,
      coilVoltageV,
      simulationFault: 'OVERVOLTAGE_COIL',
      faultMessage: `Sobretensão! ${coilVoltageV} V aplicados em bobina de ${nomCoil} V. Risco iminente de queima!`,
      rotation,
      currentA: Number((state.nameplate.nominalCurrentA * 2.4).toFixed(1)),
      temperatureC: 145,
    };
  }

  if (coilVoltageV < nomCoil * 0.85) {
    return {
      detectedClosing: closing,
      coilVoltageV,
      simulationFault: 'UNDERVOLTAGE_COIL',
      faultMessage: `Subtensão! Apenas ${coilVoltageV} V na bobina de ${nomCoil} V. Motor fraco / sem torque.`,
      rotation,
      currentA: Number((state.nameplate.nominalCurrentA * 0.55).toFixed(1)),
      temperatureC: 55,
    };
  }

  // Motor com umidade se energizado direto
  if (!state.driedInOven && !state.motorReplaced && state.fault === 'WET_INSULATION') {
    return {
      detectedClosing: closing,
      coilVoltageV,
      simulationFault: 'GROUND_SHORT_TRIP',
      faultMessage: 'Isolação úmida (1.2 MΩ)! Energização direta pode queimar o estator — faça secagem em estufa.',
      rotation: 'STOPPED',
      currentA: 0,
      temperatureC: 32,
    };
  }

  // Desequilíbrio de espiras
  const isUnbalanced = !state.motorReplaced && state.fault === 'UNBALANCED_WINDING';
  return {
    detectedClosing: closing,
    coilVoltageV,
    simulationFault: null,
    faultMessage: isUnbalanced
      ? 'Atenção: corrente desequilibrada e aquecimento anormal (espiras em curto).'
      : null,
    rotation,
    currentA: isUnbalanced
      ? Number((state.nameplate.nominalCurrentA * 1.38).toFixed(1))
      : state.nameplate.nominalCurrentA,
    temperatureC: isUnbalanced ? 112 : 42,
  };
}

function findCoilByTerminals(
  terminalCount: MotorTerminalCount,
  a: MotorTerminalId,
  b: MotorTerminalId
): MotorCoilDef | undefined {
  const coils = getCoilsForMotor(terminalCount);
  return coils.find(
    (c) => (c.iecPair[0] === a && c.iecPair[1] === b) || (c.iecPair[0] === b && c.iecPair[1] === a)
  );
}

function findCoilContaining(
  terminalCount: MotorTerminalCount,
  t: MotorTerminalId
): MotorCoilDef | undefined {
  const coils = getCoilsForMotor(terminalCount);
  return coils.find((c) => c.iecPair[0] === t || c.iecPair[1] === t);
}

export function performMotorMeasurement(
  state: MotorSimulationState,
  mode: 'OHM' | 'CONT' | 'MEG_500' | 'MEG_1000',
  probeA: MotorTerminalId,
  probeB: MotorTerminalId
): MotorMeasurement {
  const effectiveHealth = state.motorReplaced
    ? buildDefaultHealth('NONE')
    : state.driedInOven && state.fault === 'WET_INSULATION'
      ? buildDefaultHealth('NONE')
      : state.health;

  const coils = getCoilsForMotor(state.terminalCount);
  const comps = buildBridgeComponents(state.bridges);

  // Proteção: medir megômetro com motor energizado
  if ((mode === 'MEG_500' || mode === 'MEG_1000') && state.isEnergized) {
    return {
      mode,
      probeA,
      probeB,
      display: 'ERR',
      numericValue: null,
      unit: '',
      isOpen: false,
      isBeep: true,
      quality: 'DANGER',
      note: 'PERIGO! Desenergize o motor antes de usar o megômetro!',
    };
  }

  // Resistência / Continuidade com PE
  if (mode === 'OHM' || mode === 'CONT') {
    if (probeA === 'PE' || probeB === 'PE') {
      const other = probeA === 'PE' ? probeB : probeA;
      if (other === 'PE') {
        return {
          mode,
          probeA,
          probeB,
          display: mode === 'CONT' ? 'BEEP' : '0.0 Ω',
          numericValue: 0,
          unit: 'Ω',
          isOpen: false,
          isBeep: true,
          quality: 'OK',
          note: 'Continuidade confirmada na carcaça (PE).',
        };
      }
      const coil = findCoilContaining(state.terminalCount, other);
      const isGrounded = coil && (effectiveHealth.groundedCoils?.includes(coil.id) ?? false);
      if (isGrounded) {
        return {
          mode,
          probeA,
          probeB,
          display: mode === 'CONT' ? 'BEEP' : '0.1 Ω',
          numericValue: 0.1,
          unit: 'Ω',
          isOpen: false,
          isBeep: true,
          quality: 'FAIL',
          note: `Curto direto entre ${coil.id} e a carcaça (PE)!`,
        };
      }
      return {
        mode,
        probeA,
        probeB,
        display: 'OL',
        numericValue: null,
        unit: '',
        isOpen: true,
        isBeep: false,
        quality: 'OK',
        note: 'Sem continuidade metálica com a carcaça (PE).',
      };
    }

    // Mesma ponte externa
    if (areConnectedByBridges(comps, probeA, probeB)) {
      return {
        mode,
        probeA,
        probeB,
        display: mode === 'CONT' ? 'BEEP' : '0.1 Ω',
        numericValue: 0.1,
        unit: 'Ω',
        isOpen: false,
        isBeep: true,
        quality: 'OK',
        note: 'Pontas no mesmo nó / ponte metálica.',
      };
    }

    // Par de bobina
    const directCoil = findCoilByTerminals(state.terminalCount, probeA, probeB);
    if (directCoil) {
      const isOpen = effectiveHealth.openCoils?.includes(directCoil.id) ?? false;
      if (isOpen) {
        return {
          mode,
          probeA,
          probeB,
          display: 'OL',
          numericValue: null,
          unit: '',
          isOpen: true,
          isBeep: false,
          quality: 'FAIL',
          note: `${directCoil.label} (${directCoil.id}) ROMPIDA / ABERTA!`,
        };
      }
      const ohm =
        effectiveHealth.coilResistanceOverrides?.[directCoil.id] ??
        effectiveHealth.baseResistanceOhm;
      const isUnbalanced =
        Math.abs(ohm - effectiveHealth.baseResistanceOhm) / effectiveHealth.baseResistanceOhm > 0.15;
      return {
        mode,
        probeA,
        probeB,
        display: mode === 'CONT' ? 'BEEP' : `${ohm.toFixed(1)} Ω`,
        numericValue: ohm,
        unit: 'Ω',
        isOpen: false,
        isBeep: true,
        quality: isUnbalanced ? 'FAIL' : 'OK',
        note: isUnbalanced
          ? `Resistência muito baixa em ${directCoil.id} (${ohm.toFixed(1)} Ω) — espiras em curto!`
          : `Par encontrado: ${directCoil.label} (${directCoil.id}) = ${ohm.toFixed(1)} Ω`,
      };
    }

    // Curto entre fases (bobinas diferentes)
    const coilA = findCoilContaining(state.terminalCount, probeA);
    const coilB = findCoilContaining(state.terminalCount, probeB);
    if (coilA && coilB && coilA.id !== coilB.id) {
      const isPhaseShort = (effectiveHealth.phaseShortPairs ?? []).some(
        ([x, y]) => (x === coilA.id && y === coilB.id) || (x === coilB.id && y === coilA.id)
      );
      if (isPhaseShort) {
        return {
          mode,
          probeA,
          probeB,
          display: mode === 'CONT' ? 'BEEP' : '0.4 Ω',
          numericValue: 0.4,
          unit: 'Ω',
          isOpen: false,
          isBeep: true,
          quality: 'FAIL',
          note: `Curto-circuito entre ${coilA.id} e ${coilB.id}!`,
        };
      }
    }

    return {
      mode,
      probeA,
      probeB,
      display: 'OL',
      numericValue: null,
      unit: '',
      isOpen: true,
      isBeep: false,
      quality: 'OK',
      note: `Sem continuidade entre ${probeA} e ${probeB}.`,
    };
  }

  // Megômetro Digital (500 V ou 1000 V CC)
  const testVoltage = mode === 'MEG_500' ? 500 : 1000;
  const isToGround = probeA === 'PE' || probeB === 'PE';

  if (isToGround) {
    const other = probeA === 'PE' ? probeB : probeA;
    if (other === 'PE') {
      return {
        mode,
        probeA,
        probeB,
        display: '0.0 MΩ',
        numericValue: 0,
        unit: 'MΩ',
        isOpen: false,
        isBeep: true,
        quality: 'OK',
        note: 'Ambas as pontas na carcaça (PE).',
      };
    }
    const coil = findCoilContaining(state.terminalCount, other);
    const grounded = coil && (effectiveHealth.groundedCoils?.includes(coil.id) ?? false);
    const value = grounded
      ? 0.0
      : (coil && effectiveHealth.coilGroundInsulationOverrides?.[coil.id] !== undefined
          ? effectiveHealth.coilGroundInsulationOverrides[coil.id]
          : effectiveHealth.insulationToGroundMOhm);

    const quality = value < 0.5 ? 'FAIL' : value < 5 ? 'WARN' : 'OK';
    const note =
      value < 0.5
        ? `REPROVADO (${testVoltage}V CC): isolação rompida / curto à carcaça em ${other}!`
        : value < 5
          ? `ATENÇÃO (${testVoltage}V CC): isolação baixa (${value.toFixed(1)} MΩ) — provável umidade.`
          : `APROVADO (${testVoltage}V CC): isolação excelente (${value.toFixed(0)} MΩ) contra carcaça.`;

    return {
      mode,
      probeA,
      probeB,
      display: value >= 100 ? `${value.toFixed(0)} MΩ` : `${value.toFixed(1)} MΩ`,
      numericValue: value,
      unit: 'MΩ',
      isOpen: false,
      isBeep: value < 0.5,
      quality,
      note,
    };
  }

  // Isolação entre bobinas
  const coilA = findCoilContaining(state.terminalCount, probeA);
  const coilB = findCoilContaining(state.terminalCount, probeB);

  if (areConnectedByBridges(comps, probeA, probeB) || (coilA && coilB && coilA.id === coilB.id)) {
    return {
      mode,
      probeA,
      probeB,
      display: '0.0 MΩ',
      numericValue: 0,
      unit: 'MΩ',
      isOpen: false,
      isBeep: true,
      quality: 'WARN',
      note: 'Abra as pontes de fechamento antes de testar isolação entre fases.',
    };
  }

  if (coilA && coilB) {
    const isShort = (effectiveHealth.phaseShortPairs ?? []).some(
      ([x, y]) => (x === coilA.id && y === coilB.id) || (x === coilB.id && y === coilA.id)
    );
    const val = isShort ? 0.0 : effectiveHealth.insulationBetweenCoilsMOhm;
    const quality = val < 0.5 ? 'FAIL' : val < 5 ? 'WARN' : 'OK';
    return {
      mode,
      probeA,
      probeB,
      display: val >= 100 ? `${val.toFixed(0)} MΩ` : `${val.toFixed(1)} MΩ`,
      numericValue: val,
      unit: 'MΩ',
      isOpen: false,
      isBeep: val < 0.5,
      quality,
      note:
        val < 0.5
          ? `REPROVADO: curto entre ${coilA.id} e ${coilB.id}!`
          : val < 5
            ? `ATENÇÃO: isolação baixa entre ${coilA.id} e ${coilB.id} (${val.toFixed(1)} MΩ).`
            : `APROVADO: isolação excelente entre ${coilA.id} e ${coilB.id} (${val.toFixed(0)} MΩ).`,
    };
  }

  return {
    mode,
    probeA,
    probeB,
    display: '> 500 MΩ',
    numericValue: 550,
    unit: 'MΩ',
    isOpen: false,
    isBeep: false,
    quality: 'OK',
    note: `Sem fuga detectada entre ${probeA} e ${probeB} (${coils.length} bobinas).`,
  };
}

export function createInitialMotorState(params: {
  terminalCount: MotorTerminalCount;
  lineVoltageV: LineVoltage;
  nameplate: MotorNameplate;
  initialBridges?: readonly MotorBridge[];
  initialSupply?: Partial<MotorSupplyConnection>;
  initialFault?: MotorFaultType;
  initialHealth?: Partial<MotorInternalHealth>;
  initialDisconnectedFromPanel?: boolean;
  initialMegVoltageV?: 500 | 1000;
  blindFaultPool?: readonly MotorFaultType[];
}): MotorSimulationState {
  const fault = params.initialFault ?? 'NONE';
  const health = buildDefaultHealth(fault, params.initialHealth);
  const bridges = params.initialBridges ? [...params.initialBridges] : [];
  const supply: MotorSupplyConnection = {
    L1: params.initialSupply?.L1 ?? null,
    L2: params.initialSupply?.L2 ?? null,
    L3: params.initialSupply?.L3 ?? null,
    PE: params.initialSupply?.PE ?? false,
  };

  return {
    terminalCount: params.terminalCount,
    lineVoltageV: params.lineVoltageV,
    nameplate: params.nameplate,
    bridges,
    supply,
    fault,
    health,
    isEnergized: false,
    isDisconnectedFromPanel: params.initialDisconnectedFromPanel ?? true,
    isDischargedAfterMeg: false,
    driedInOven: false,
    motorReplaced: false,
    rotation: 'STOPPED',
    detectedClosing: detectClosingType(params.terminalCount, bridges),
    coilVoltageV: calculateCoilVoltage(
      params.lineVoltageV,
      detectClosingType(params.terminalCount, bridges)
    ),
    simulationFault: null,
    faultMessage: null,
    currentA: 0,
    temperatureC: 25,
    megVoltageV: params.initialMegVoltageV ?? (params.lineVoltageV > 500 ? 1000 : 500),
    lastMeasurement: null,
    measurementsHistory: [],
    inspectedItems: [],
    selectedNameplateFields: [],
    submittedVerdict: null,
    blindFaultPool: params.blindFaultPool,
    elapsedTimeMs: 0,
  };
}

export function hasMeasuredPair(
  state: MotorSimulationState,
  mode: MotorMeasurement['mode'],
  a: MotorTerminalId,
  b: MotorTerminalId
): boolean {
  return state.measurementsHistory.some(
    (m) =>
      m.mode === mode &&
      ((m.probeA === a && m.probeB === b) || (m.probeA === b && m.probeB === a))
  );
}

export function hasMeasuredCoilToGround(
  state: MotorSimulationState,
  mode: 'MEG_500' | 'MEG_1000',
  coilTerminals: readonly MotorTerminalId[]
): boolean {
  return state.measurementsHistory.some(
    (m) =>
      m.mode === mode &&
      ((m.probeA === 'PE' && coilTerminals.includes(m.probeB)) ||
        (m.probeB === 'PE' && coilTerminals.includes(m.probeA)))
  );
}
