import type {
  CylinderState,
  PneumaticsControlMode,
  PneumaticsFaultType,
  PneumaticsMeasurement,
  PneumaticsSimulationState,
  PneumaticsWireStep,
  ValveState,
} from './types';

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function allWiresConnected(wires: readonly PneumaticsWireStep[]): boolean {
  return wires.length === 0 || wires.every((w) => w.connected);
}

export function createDefaultCylinder(
  cfg: Pick<CylinderState, 'id' | 'label' | 'type' | 'sensorRetractedId' | 'sensorExtendedId'> &
    Partial<CylinderState>
): CylinderState {
  const position = cfg.position ?? 0;
  return {
    id: cfg.id,
    label: cfg.label,
    type: cfg.type,
    position,
    flowExtendPct: cfg.flowExtendPct ?? 100,
    flowRetractPct: cfg.flowRetractPct ?? 100,
    minLoadBar: cfg.minLoadBar ?? 3.0,
    sensorRetractedId: cfg.sensorRetractedId,
    sensorExtendedId: cfg.sensorExtendedId,
    sensorRetractedActive: position <= 0.05 && !cfg.sensorRetractedDead,
    sensorExtendedActive: position >= 0.95 && !cfg.sensorExtendedDead,
    sensorRetractedDead: cfg.sensorRetractedDead ?? false,
    sensorExtendedDead: cfg.sensorExtendedDead ?? false,
    hoseDisconnected: cfg.hoseDisconnected ?? false,
  };
}

export function createDefaultValve(
  cfg: Pick<ValveState, 'id' | 'cylinderId' | 'type' | 'extendSolenoid'> & Partial<ValveState>
): ValveState {
  return {
    id: cfg.id,
    cylinderId: cfg.cylinderId,
    type: cfg.type,
    actuated: cfg.actuated ?? false,
    extendSolenoid: cfg.extendSolenoid,
    retractSolenoid: cfg.retractSolenoid,
    extendEnergized: cfg.extendEnergized ?? false,
    retractEnergized: cfg.retractEnergized ?? false,
    overridePressed: cfg.overridePressed ?? false,
    extendSolenoidBurned: cfg.extendSolenoidBurned ?? false,
    retractSolenoidBurned: cfg.retractSolenoidBurned ?? false,
    stuck: cfg.stuck ?? false,
  };
}

export function applyFaultToState(
  state: PneumaticsSimulationState,
  fault: PneumaticsFaultType
): PneumaticsSimulationState {
  if (fault === 'NONE') return { ...state, fault };

  switch (fault) {
    case 'LOW_PRESSURE':
      return { ...state, fault, frlBar: 1.5, lineBar: 1.5 };
    case 'BURNED_SOLENOID':
      return {
        ...state,
        fault,
        valves: state.valves.map((v, i) =>
          i === 0 ? { ...v, extendSolenoidBurned: true } : v
        ),
      };
    case 'STUCK_VALVE':
      return {
        ...state,
        fault,
        valves: state.valves.map((v, i) => (i === 0 ? { ...v, stuck: true } : v)),
      };
    case 'DISCONNECTED_HOSE':
      return {
        ...state,
        fault,
        cylinders: state.cylinders.map((c, i) =>
          i === 0 ? { ...c, hoseDisconnected: true } : c
        ),
      };
    case 'CLOGGED_FLOW_REGULATOR':
      return {
        ...state,
        fault,
        cylinders: state.cylinders.map((c, i) =>
          i === 0 ? { ...c, flowExtendPct: 0 } : c
        ),
      };
    case 'DEAD_MAGNETIC_SENSOR':
      return {
        ...state,
        fault,
        cylinders: state.cylinders.map((c, i) =>
          i === 0 ? { ...c, sensorExtendedDead: true, sensorExtendedActive: false } : c
        ),
      };
  }
}

export function repairPneumaticsState(
  state: PneumaticsSimulationState
): PneumaticsSimulationState {
  return {
    ...state,
    repaired: true,
    airMainOn: true,
    frlBar: state.frlBar < 5.5 ? 6.0 : state.frlBar,
    valves: state.valves.map((v) => ({
      ...v,
      extendSolenoidBurned: false,
      retractSolenoidBurned: false,
      stuck: false,
    })),
    cylinders: state.cylinders.map((c) => ({
      ...c,
      hoseDisconnected: false,
      sensorExtendedDead: false,
      sensorRetractedDead: false,
      flowExtendPct: c.flowExtendPct === 0 ? 100 : c.flowExtendPct,
    })),
  };
}

export function createInitialPneumaticsState(params: {
  initialAirMainOn?: boolean;
  initialFrlBar?: number;
  initialControlMode: PneumaticsControlMode;
  initialCylinders: readonly (Pick<
    CylinderState,
    'id' | 'label' | 'type' | 'sensorRetractedId' | 'sensorExtendedId'
  > &
    Partial<CylinderState>)[];
  initialValves: readonly (Pick<ValveState, 'id' | 'cylinderId' | 'type' | 'extendSolenoid'> &
    Partial<ValveState>)[];
  initialWires?: readonly PneumaticsWireStep[];
  initialFault?: PneumaticsFaultType;
  blindFaultPool?: readonly PneumaticsFaultType[];
}): PneumaticsSimulationState {
  const airMainOn = params.initialAirMainOn ?? true;
  const frlBar = params.initialFrlBar ?? 6.0;
  const base: PneumaticsSimulationState = {
    airMainOn,
    frlBar,
    lineBar: airMainOn ? frlBar : 0,
    cylinders: params.initialCylinders.map(createDefaultCylinder),
    valves: params.initialValves.map(createDefaultValve),
    s1Pressed: false,
    s2Pressed: false,
    s0Pressed: false,
    k1Latched: false,
    h1LampOn: false,
    plcQ00: false,
    plcQ01: false,
    controlMode: params.initialControlMode,
    wires: params.initialWires ? params.initialWires.map((w) => ({ ...w })) : [],
    fault: 'NONE',
    blindFaultPool: params.blindFaultPool,
    cyclePhase: 0,
    cyclesCompleted: 0,
    hasExtendedOnce: false,
    hasRetractedAfterExtend: false,
    overrideTested: false,
    lastMeasurement: null,
    measurementsHistory: [],
    submittedDiagnosis: null,
    repaired: false,
    simTimeMs: 0,
  };

  return params.initialFault ? applyFaultToState(base, params.initialFault) : base;
}

export function stepPneumaticsSimulation(
  state: PneumaticsSimulationState,
  dtMs: number
): PneumaticsSimulationState {
  const dtSec = Math.max(0, dtMs) / 1000;
  const wiringOk = allWiresConnected(state.wires);

  // Calcula vazamento se alguma mangueira estiver solta
  const hasLeak = state.cylinders.some((c) => c.hoseDisconnected);
  const lineBar = state.airMainOn ? (hasLeak ? Math.min(state.frlBar, 1.2) : state.frlBar) : 0;

  let k1Latched = state.k1Latched;
  let cyclePhase = state.cyclePhase;
  let cyclesCompleted = state.cyclesCompleted;

  const cylA = state.cylinders[0];
  const cylB = state.cylinders[1];
  const s1b1 = cylA?.sensorRetractedActive ?? false;
  const s1b2 = cylA?.sensorExtendedActive ?? false;
  const s2b1 = cylB?.sensorRetractedActive ?? false;
  const s2b2 = cylB?.sensorExtendedActive ?? false;

  // Sinais elétricos de comando 24 Vcc
  const solEnergized: Record<'Y1' | 'Y2' | 'Y3' | 'Y4', boolean> = {
    Y1: false,
    Y2: false,
    Y3: false,
    Y4: false,
  };

  let h1LampOn = false;

  if (wiringOk) {
    switch (state.controlMode) {
      case 'MANUAL_ONLY':
        break;
      case 'DIRECT_S1_Y1':
        solEnergized.Y1 = state.s1Pressed;
        break;
      case 'BI_SOLENOID_S1_S2':
        solEnergized.Y1 = state.s1Pressed;
        solEnergized.Y2 = state.s2Pressed;
        break;
      case 'BIMANUAL_S1_AND_S2':
        solEnergized.Y1 = state.s1Pressed && state.s2Pressed;
        break;
      case 'SENSOR_LAMP':
        solEnergized.Y1 = state.s1Pressed;
        h1LampOn = s1b2;
        break;
      case 'SEAL_K1':
        if (state.s0Pressed) {
          k1Latched = false;
        } else if (state.s1Pressed) {
          k1Latched = true;
        }
        solEnergized.Y1 = k1Latched;
        break;
      case 'AUTO_RETURN':
        if (state.s1Pressed && s1b1) {
          cyclePhase = 1;
        }
        if (cyclePhase === 1) {
          solEnergized.Y1 = true;
          if (s1b2) {
            cyclePhase = 2;
          }
        } else if (cyclePhase === 2) {
          solEnergized.Y2 = true;
          if (s1b1) {
            cyclePhase = 0;
            cyclesCompleted += 1;
          }
        }
        break;
      case 'CONTINUOUS_CYCLE':
        if (state.s0Pressed) {
          k1Latched = false;
          cyclePhase = 0;
        } else if (state.s1Pressed) {
          k1Latched = true;
        }
        if (k1Latched) {
          if (cyclePhase === 0 && s1b1) cyclePhase = 1;
          if (cyclePhase === 1) {
            solEnergized.Y1 = true;
            if (s1b2) cyclePhase = 2;
          } else if (cyclePhase === 2) {
            solEnergized.Y2 = true;
            if (s1b1) {
              cyclePhase = 1;
              cyclesCompleted += 1;
            }
          }
        }
        break;
      case 'SEQ_A_B':
        if (state.s1Pressed && cyclePhase === 0) {
          cyclePhase = 1;
        }
        if (cyclePhase === 1) {
          solEnergized.Y1 = true;
          if (s1b2) cyclePhase = 2;
        } else if (cyclePhase === 2) {
          solEnergized.Y3 = true;
          if (s2b2) {
            cyclePhase = 0;
            cyclesCompleted += 1;
          }
        }
        break;
      case 'SEQ_AB_AB':
        // A+ -> B+ -> A- -> B-
        if (state.s1Pressed && cyclePhase === 0) {
          cyclePhase = 1;
        }
        if (cyclePhase === 1) {
          solEnergized.Y1 = true;
          if (s1b2) cyclePhase = 2;
        } else if (cyclePhase === 2) {
          solEnergized.Y3 = true;
          if (s2b2) cyclePhase = 3;
        } else if (cyclePhase === 3) {
          solEnergized.Y2 = true;
          if (s1b1) cyclePhase = 4;
        } else if (cyclePhase === 4) {
          solEnergized.Y4 = true;
          if (s2b1) {
            cyclePhase = 0;
            cyclesCompleted += 1;
          }
        }
        break;
      case 'PLC_BRIDGE':
        solEnergized.Y1 = state.plcQ00;
        solEnergized.Y2 = state.plcQ01;
        h1LampOn = s1b2;
        break;
    }
  }

  // Atualiza válvulas direcionais (ISO 1219)
  const nextValves: ValveState[] = state.valves.map((valve) => {
    const extEnerg = solEnergized[valve.extendSolenoid];
    const retEnerg = valve.retractSolenoid ? solEnergized[valve.retractSolenoid] : false;

    const extEffective = extEnerg && !valve.extendSolenoidBurned;
    const retEffective = retEnerg && !valve.retractSolenoidBurned;

    let actuated = valve.actuated;
    if (!valve.stuck) {
      if (valve.type === '5_2_BI') {
        if (valve.overridePressed || extEffective) {
          actuated = true;
        } else if (retEffective) {
          actuated = false;
        }
        // Biestável mantém a posição quando ambos estão desligados
      } else {
        // 3/2 NF ou 5/2 Monoestável (retorno por mola)
        actuated = valve.overridePressed || extEffective;
      }
    }

    return {
      ...valve,
      extendEnergized: extEnerg,
      retractEnergized: retEnerg,
      actuated,
    };
  });

  // Atualiza movimento contínuo dos cilindros
  let hasExtendedOnce = state.hasExtendedOnce;
  let hasRetractedAfterExtend = state.hasRetractedAfterExtend;

  const nextCylinders: CylinderState[] = state.cylinders.map((cyl) => {
    const valve = nextValves.find((v) => v.cylinderId === cyl.id);
    let nextPos = cyl.position;

    const pressureOk = lineBar >= cyl.minLoadBar && !cyl.hoseDisconnected;
    const pressureFactor = clamp(lineBar / 6.0, 0, 1.35);

    if (valve) {
      if (valve.actuated && pressureOk) {
        const flow = clamp(cyl.flowExtendPct / 100, 0, 1);
        const speedPerSec = 1.2 * pressureFactor * flow;
        nextPos = clamp(cyl.position + speedPerSec * dtSec, 0, 1);
      } else if (!valve.actuated) {
        if (cyl.type === 'SINGLE_ACTING') {
          // Recuo por mola independe da pressão de ar
          const flow = clamp(cyl.flowRetractPct / 100, 0.1, 1);
          nextPos = clamp(cyl.position - 1.15 * flow * dtSec, 0, 1);
        } else if (pressureOk) {
          const flow = clamp(cyl.flowRetractPct / 100, 0, 1);
          const speedPerSec = 1.2 * pressureFactor * flow;
          nextPos = clamp(cyl.position - speedPerSec * dtSec, 0, 1);
        }
      }
    }

    if (nextPos >= 0.95) hasExtendedOnce = true;
    if (hasExtendedOnce && nextPos <= 0.05) hasRetractedAfterExtend = true;

    return {
      ...cyl,
      position: nextPos,
      sensorRetractedActive: nextPos <= 0.05 && !cyl.sensorRetractedDead,
      sensorExtendedActive: nextPos >= 0.95 && !cyl.sensorExtendedDead,
    };
  });

  return {
    ...state,
    lineBar,
    cylinders: nextCylinders,
    valves: nextValves,
    k1Latched,
    h1LampOn,
    cyclePhase,
    cyclesCompleted,
    hasExtendedOnce,
    hasRetractedAfterExtend,
    simTimeMs: state.simTimeMs + dtMs,
  };
}

export function performPneumaticsMeasurement(
  state: PneumaticsSimulationState,
  mode: 'VDC' | 'CONT',
  target: string
): PneumaticsMeasurement {
  const cylA = state.cylinders[0];
  const cylB = state.cylinders[1];
  const valveA = state.valves[0];

  if (mode === 'VDC') {
    if (target === 'Y1') {
      const v = valveA?.extendEnergized ? 24.0 : 0.0;
      return {
        mode,
        target,
        display: `${v.toFixed(1)} V`,
        quality: v > 20 ? 'OK' : 'WARN',
        note:
          v > 20
            ? '24 Vcc chegando nos bornes da solenoide Y1.'
            : '0 V em Y1 — comando não está enviando sinal ou botão solto.',
      };
    }
    if (target === '1B2') {
      const dead = cylA?.sensorExtendedDead ?? false;
      const active = cylA?.sensorExtendedActive ?? false;
      const v = active && !dead ? 24.0 : 0.0;
      return {
        mode,
        target,
        display: `${v.toFixed(1)} V`,
        quality: dead && (cylA?.position ?? 0) >= 0.95 ? 'FAIL' : v > 20 ? 'OK' : 'WARN',
        note:
          dead && (cylA?.position ?? 0) >= 0.95
            ? 'Sensor 1B2 sem saída 24V mesmo com êmbolo avançado — sensor DEFEITUOSO!'
            : v > 20
              ? 'Sensor 1B2 atuado (24 Vcc).'
              : 'Sensor 1B2 em 0V (recuado ou sem sinal).',
      };
    }
    if (target === '2B2') {
      const v = cylB?.sensorExtendedActive ? 24.0 : 0.0;
      return {
        mode,
        target,
        display: `${v.toFixed(1)} V`,
        quality: v > 20 ? 'OK' : 'WARN',
        note: v > 20 ? 'Sensor 2B2 atuado (24 Vcc).' : 'Sensor 2B2 em 0V.',
      };
    }
    return {
      mode,
      target,
      display: '24.0 V',
      quality: 'OK',
      note: 'Fonte de comando 24 Vcc normal.',
    };
  }

  // CONT (bobinas desligadas)
  if (target === 'Y1') {
    const burned = valveA?.extendSolenoidBurned ?? false;
    return {
      mode,
      target,
      display: burned ? 'OL' : 'BEEP',
      quality: burned ? 'FAIL' : 'OK',
      note: burned
        ? 'Bobina Y1 ABERTA (OL) — solenoide queimada! Substitua Y1.'
        : 'Bobina Y1 com continuidade normal.',
    };
  }
  return {
    mode,
    target,
    display: 'BEEP',
    quality: 'OK',
    note: `Continuidade normal em ${target}.`,
  };
}
