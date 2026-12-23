import type {
  VfdAnalogInputs,
  VfdDigitalInputs,
  VfdDirection,
  VfdEnvironmentState,
  VfdFaultCode,
  VfdMotorPlate,
  VfdParameters,
  VfdRelayMode,
  VfdSimulationState,
} from './types';

export const DEFAULT_VFD_MOTOR_PLATE: VfdMotorPlate = {
  nominalVoltageV: 380,
  nominalCurrentA: 8.5,
  nominalFreqHz: 60,
  poles: 4,
  slip: 0.03,
  label: 'WEG W22 3CV · 380V · 8.5A · 60Hz · 4P',
};

export const DEFAULT_VFD_PARAMETERS: VfdParameters = {
  P001: 60,
  P100: 5.0,
  P101: 5.0,
  P133: 0,
  P134: 60,
  P220: 'LOCAL_IHM',
  P221: 'IHM_KEYS',
  P263: 'RUN_STOP',
  P264: 'FWD_REV',
  P400: 380,
  P401: 8.5,
  P402: 60,
};

export const DEFAULT_VFD_ENVIRONMENT: VfdEnvironmentState = {
  gridVoltageV: 380,
  nominalGridVoltageV: 380,
  gridPhaseMissing: false,
  coolingBlocked: false,
  groundFaultPresent: false,
  rotorLocked: false,
  loadFactor: 1.0,
  inertiaFactor: 1.0,
  motorPlate: DEFAULT_VFD_MOTOR_PLATE,
  multispeedHz: [20, 40, 50, 60],
  jogFreqHz: 10,
  maxSafeFreqHz: 75,
};

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Calcula RPM síncrono menos escorregamento: (120 * f / polos) * (1 - slip) */
export function calculateMotorRpm(
  freqHz: number,
  poles = 4,
  slip = 0.03
): number {
  if (freqHz <= 0 || poles <= 0) {
    return 0;
  }
  const syncRpm = (120 * freqHz) / poles;
  return Math.round(syncRpm * (1 - clamp(slip, 0, 0.25)));
}

/** Escala linear de AI1 (0–10 V) entre P133 e P134 */
export function scaleAi1ToHz(
  volts: number,
  minHz: number,
  maxHz: number
): number {
  const ratio = clamp(volts / 10, 0, 1);
  return minHz + ratio * Math.max(0, maxHz - minHz);
}

/** Escala linear de AI2 (4–20 mA) entre P133 e P134 */
export function scaleAi2ToHz(
  milliamps: number,
  minHz: number,
  maxHz: number
): number {
  const ratio = clamp((milliamps - 4) / 16, 0, 1);
  return minHz + ratio * Math.max(0, maxHz - minHz);
}

/** Calcula tensão nominal do barramento CC a partir da rede CA trifásica */
export function getNominalDcBusVoltage(gridVoltageV: number): number {
  return Math.round(gridVoltageV * Math.SQRT2);
}

/** Resolve frequência alvo considerando P221, P133, P134 e JOG */
export function resolveTargetFreqHz(
  params: VfdParameters,
  di: VfdDigitalInputs,
  ai: VfdAnalogInputs,
  env: VfdEnvironmentState
): number {
  const minHz = Math.min(params.P133, params.P134);
  const maxHz = Math.max(params.P133, params.P134);

  // JOG sobrepõe velocidade enquanto DI2 estiver fechada em modo remoto
  if (params.P220 === 'REMOTE_DI' && params.P264 === 'JOG' && di.DI2) {
    return clamp(env.jogFreqHz, 0, maxHz);
  }

  let rawHz = params.P001;
  switch (params.P221) {
    case 'IHM_KEYS':
      rawHz = params.P001;
      break;
    case 'AI1_0_10V':
      rawHz = scaleAi1ToHz(ai.AI1, minHz, maxHz);
      break;
    case 'AI2_4_20MA':
      rawHz = scaleAi2ToHz(ai.AI2, minHz, maxHz);
      break;
    case 'MULTISPEED': {
      const bit0 = di.DI2 ? 1 : 0;
      const bit1 = di.DI3 ? 2 : 0;
      const idx = (bit0 | bit1) as 0 | 1 | 2 | 3;
      rawHz = env.multispeedHz[idx];
      break;
    }
  }

  return clamp(rawHz, minHz, maxHz);
}

/** Resolve comando RUN e sentido de giro FWD/REV */
export function resolveRunAndDirection(
  params: VfdParameters,
  di: VfdDigitalInputs,
  ihmRunning: boolean,
  ihmDirection: VfdDirection
): { run: boolean; direction: VfdDirection } {
  if (params.P220 === 'LOCAL_IHM') {
    return { run: ihmRunning, direction: ihmDirection };
  }

  const jogRun = params.P264 === 'JOG' && di.DI2;
  const run = di.DI1 || jogRun;
  const direction: VfdDirection =
    params.P264 === 'FWD_REV' && di.DI2 ? 'REV' : 'FWD';

  return { run, direction };
}

export function createInitialVfdState(options?: {
  params?: Partial<VfdParameters>;
  env?: Omit<Partial<VfdEnvironmentState>, 'motorPlate'> & { readonly motorPlate?: Partial<VfdMotorPlate> };
  di?: Partial<VfdDigitalInputs>;
  ai?: Partial<VfdAnalogInputs>;
  ihmRunning?: boolean;
  ihmDirection?: VfdDirection;
  relayMode?: VfdRelayMode;
  initialFault?: VfdFaultCode | null;
  initialMotorTempC?: number;
}): VfdSimulationState {
  const params: VfdParameters = {
    ...DEFAULT_VFD_PARAMETERS,
    ...options?.params,
  };
  const motorPlate: VfdMotorPlate = {
    ...DEFAULT_VFD_MOTOR_PLATE,
    ...options?.env?.motorPlate,
  };
  const env: VfdEnvironmentState = {
    ...DEFAULT_VFD_ENVIRONMENT,
    ...options?.env,
    motorPlate,
  };
  const di: VfdDigitalInputs = {
    DI1: false,
    DI2: false,
    DI3: false,
    DI4: false,
    ...options?.di,
  };
  const ai: VfdAnalogInputs = {
    AI1: 0,
    AI2: 4,
    ...options?.ai,
  };

  const ihmRunning = options?.ihmRunning ?? false;
  const ihmDirection: VfdDirection = options?.ihmDirection ?? 'FWD';
  const relayMode: VfdRelayMode = options?.relayMode ?? 'RUNNING';
  const activeFault = options?.initialFault ?? null;
  const nominalDc = getNominalDcBusVoltage(env.gridVoltageV);
  const targetFreqHz = resolveTargetFreqHz(params, di, ai, env);
  const motorTempC =
    options?.initialMotorTempC ?? (env.coolingBlocked ? 88 : 34);

  return {
    params,
    di,
    ai,
    relay: {
      mode: relayMode,
      active: relayMode === 'FAULT' ? activeFault !== null : false,
    },
    env,
    ihmRunning,
    ihmDirection,
    prevDi2Reset: params.P264 === 'FAULT_RESET' ? di.DI2 : false,
    activeCommandRun: false,
    activeDirection: ihmDirection,
    targetFreqHz,
    signedFreqHz: 0,
    outputFreqHz: 0,
    rpm: 0,
    outputCurrentA: 0,
    dcBusVoltageV: nominalDc,
    motorTempC,
    overloadAccumulator: 0,
    peakAccelCurrentA: 0,
    peakDcBusVoltageV: nominalDc,
    activeFault,
    faultHistory: activeFault ? [activeFault] : [],
    simTimeMs: 0,
    runTimeMs: 0,
  };
}

function recordFault(
  state: VfdSimulationState,
  code: VfdFaultCode
): { activeFault: VfdFaultCode; faultHistory: readonly VfdFaultCode[] } {
  const history = state.faultHistory.includes(code)
    ? state.faultHistory
    : [...state.faultHistory, code];
  return { activeFault: code, faultHistory: history };
}

/** Verifica se a condição raiz da falha atual ainda persiste antes de permitir RESET */
export function canResetFault(state: VfdSimulationState): boolean {
  const fault = state.activeFault;
  if (!fault) {
    return true;
  }
  switch (fault) {
    case 'UV':
      return state.env.gridVoltageV >= state.env.nominalGridVoltageV * 0.85;
    case 'PF':
      return !state.env.gridPhaseMissing;
    case 'GF':
      return !state.env.groundFaultPresent;
    case 'OH':
      return !state.env.coolingBlocked && state.motorTempC <= 75;
    case 'OC':
      return !state.env.rotorLocked && state.params.P100 >= 2.0;
    case 'OV':
      return state.params.P101 >= 2.0 || state.env.inertiaFactor < 1.5;
    case 'OL':
      return state.params.P401 >= state.env.motorPlate.nominalCurrentA * 0.8;
  }
}

/** Tenta resetar a falha ativa (retorna estado atualizado + flag se obteve sucesso) */
export function resetVfdFault(state: VfdSimulationState): {
  state: VfdSimulationState;
  resetOk: boolean;
} {
  if (!state.activeFault) {
    return { state, resetOk: false };
  }
  if (!canResetFault(state)) {
    return { state, resetOk: false };
  }
  return {
    resetOk: true,
    state: {
      ...state,
      activeFault: null,
      overloadAccumulator: 0,
      peakAccelCurrentA: 0,
      peakDcBusVoltageV: getNominalDcBusVoltage(state.env.gridVoltageV),
      relay: {
        ...state.relay,
        active: state.relay.mode === 'FAULT' ? false : state.relay.active,
      },
    },
  };
}

/** Avança a simulação determinística do inversor em `dtMs` milissegundos */
export function stepVfdSimulation(
  state: VfdSimulationState,
  dtMs: number
): VfdSimulationState {
  const dtSec = Math.max(0.001, dtMs / 1000);
  const { params, di, ai, env } = state;

  // Borda de subida em DI2 quando configurado como FAULT_RESET
  const isResetEdge =
    params.P264 === 'FAULT_RESET' && di.DI2 && !state.prevDi2Reset;
  let working = state;
  if (isResetEdge && state.activeFault) {
    working = resetVfdFault(state).state;
  }

  // Temperatura do dissipador/motor
  const targetTemp = env.coolingBlocked
    ? 96
    : working.outputFreqHz > 5
      ? 42 + env.loadFactor * 10
      : 32;
  const tempRate = env.coolingBlocked ? 4.5 : 8.0; // °C/s
  const motorTempC =
    working.motorTempC +
    clamp(targetTemp - working.motorTempC, -tempRate * dtSec, tempRate * dtSec);

  // Avalia falhas de rede / ambiente
  let activeFault = working.activeFault;
  let faultHistory = working.faultHistory;
  const applyFault = (code: VfdFaultCode): void => {
    if (!activeFault) {
      const next = recordFault({ ...working, faultHistory }, code);
      activeFault = next.activeFault;
      faultHistory = next.faultHistory;
    }
  };

  if (env.gridPhaseMissing) {
    applyFault('PF');
  } else if (env.gridVoltageV < env.nominalGridVoltageV * 0.8) {
    applyFault('UV');
  } else if (env.groundFaultPresent && (working.activeCommandRun || working.ihmRunning || di.DI1)) {
    applyFault('GF');
  } else if (motorTempC >= 85) {
    applyFault('OH');
  }

  // Comando e referência
  const targetFreqHz = resolveTargetFreqHz(params, di, ai, env);
  const { run, direction } = resolveRunAndDirection(
    params,
    di,
    working.ihmRunning,
    working.ihmDirection
  );

  // Se houver falha ativa, corta saída (parada por inércia)
  const effectiveRun = activeFault ? false : run;
  const desiredSignedFreq = effectiveRun
    ? direction === 'REV'
      ? -targetFreqHz
      : targetFreqHz
    : 0;

  // Taxas de aceleração e desaceleração (Hz/s) baseadas em P402 / P100 e P402 / P101
  const accelRate = Math.max(0.5, params.P402) / Math.max(0.5, params.P100);
  const decelRate = Math.max(0.5, params.P402) / Math.max(0.5, params.P101);

  const prevSigned = working.signedFreqHz;
  let nextSigned = prevSigned;
  let isAccelerating = false;
  let isDecelerating = false;

  if (activeFault) {
    // Costa livre (desaceleração por inércia)
    const coastRate = Math.max(6, 18 / Math.max(0.5, env.inertiaFactor));
    if (Math.abs(prevSigned) <= coastRate * dtSec) {
      nextSigned = 0;
    } else {
      nextSigned = prevSigned - Math.sign(prevSigned) * coastRate * dtSec;
    }
  } else if (desiredSignedFreq !== prevSigned) {
    const diff = desiredSignedFreq - prevSigned;
    // Verifica se está aumentando módulo (acelerando) ou reduzindo módulo (desacelerando/invertendo)
    const sameSide =
      prevSigned === 0 || Math.sign(desiredSignedFreq) === Math.sign(prevSigned);
    const speedingUp =
      sameSide && Math.abs(desiredSignedFreq) > Math.abs(prevSigned);

    const rate = speedingUp ? accelRate : decelRate;
    isAccelerating = speedingUp;
    isDecelerating = !speedingUp;

    const maxDelta = rate * dtSec;
    if (Math.abs(diff) <= maxDelta) {
      nextSigned = desiredSignedFreq;
    } else {
      nextSigned = prevSigned + Math.sign(diff) * maxDelta;
    }
  }

  const outputFreqHz = Number(Math.abs(nextSigned).toFixed(2));
  const rpm = calculateMotorRpm(
    outputFreqHz,
    env.motorPlate.poles,
    env.motorPlate.slip
  );

  // Corrente (A) proporcional à carga + pico de aceleração
  const nominalI = env.motorPlate.nominalCurrentA;
  const steadyCurrent =
    outputFreqHz > 0.2
      ? nominalI * env.loadFactor * (0.35 + 0.65 * Math.min(1.2, outputFreqHz / Math.max(1, params.P402)))
      : 0;
  const accelBoost = isAccelerating
    ? nominalI * clamp((accelRate / 22) * env.inertiaFactor, 0.05, 1.35)
    : 0;
  const lockedBoost = env.rotorLocked && effectiveRun ? nominalI * 1.8 : 0;
  const outputCurrentA = activeFault
    ? 0
    : Number((steadyCurrent + accelBoost + lockedBoost).toFixed(2));

  // Tensão do barramento CC (V DC): sobe na frenagem em carga de alta inércia
  const nominalDc = getNominalDcBusVoltage(env.gridVoltageV);
  const regenRise =
    isDecelerating && outputFreqHz > 2
      ? clamp((decelRate / 18) * env.inertiaFactor * 165, 0, 320)
      : 0;
  const dcBusVoltageV = Math.round(nominalDc + regenRise);

  // Detecção de falhas dinâmicas (OC, OV, OL)
  if (!activeFault && effectiveRun) {
    if (env.rotorLocked || (isAccelerating && params.P100 < 2.0 && outputCurrentA > nominalI * 1.45)) {
      applyFault('OC');
    }
  }

  if (!activeFault && isDecelerating && outputFreqHz > 5) {
    const ovThreshold = env.nominalGridVoltageV === 220 ? 410 : 720;
    if (dcBusVoltageV >= ovThreshold) {
      applyFault('OV');
    }
  }

  // Sobrecarga térmica (OL): acumula se corrente de regime > P401 * 1.15 (pico de aceleração é tratado por OC)
  let overloadAccumulator = working.overloadAccumulator;
  if (!activeFault && outputFreqHz > 1 && steadyCurrent > params.P401 * 1.15) {
    overloadAccumulator = clamp(overloadAccumulator + dtSec * 0.45, 0, 1);
    if (overloadAccumulator >= 1) {
      applyFault('OL');
    }
  } else {
    overloadAccumulator = clamp(overloadAccumulator - dtSec * 0.25, 0, 1);
  }

  const peakAccelCurrentA = Math.max(working.peakAccelCurrentA, outputCurrentA);
  const peakDcBusVoltageV = Math.max(working.peakDcBusVoltageV, dcBusVoltageV);

  const relayActive =
    working.relay.mode === 'FAULT'
      ? activeFault !== null
      : outputFreqHz > 0.5 && !activeFault;

  return {
    ...working,
    prevDi2Reset: params.P264 === 'FAULT_RESET' ? di.DI2 : false,
    activeCommandRun: effectiveRun,
    activeDirection: nextSigned < -0.05 ? 'REV' : nextSigned > 0.05 ? 'FWD' : direction,
    targetFreqHz: Number(targetFreqHz.toFixed(1)),
    signedFreqHz: nextSigned,
    outputFreqHz,
    rpm,
    outputCurrentA,
    dcBusVoltageV,
    motorTempC: Number(motorTempC.toFixed(1)),
    overloadAccumulator,
    peakAccelCurrentA: Number(peakAccelCurrentA.toFixed(2)),
    peakDcBusVoltageV,
    activeFault,
    faultHistory,
    relay: {
      ...working.relay,
      active: relayActive,
    },
    simTimeMs: working.simTimeMs + dtMs,
    runTimeMs: effectiveRun && outputFreqHz > 0.5 ? working.runTimeMs + dtMs : working.runTimeMs,
  };
}
