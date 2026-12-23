import {
  NAMUR_NE43_HIGH_MA,
  NAMUR_NE43_LOW_MA,
  type CalibratorMode,
  type ElectricalMeasurements,
  type PidControllerParams,
  type PidFaultType,
  type PidSimulationState,
  type ProcessConfig,
  type TransmitterConfig,
  type TrendSample,
} from './types';

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function roundTo(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/**
 * Converte uma grandeza física (PV) em percentual (0..100%) usando LRV e URV.
 */
export function pvToPercent(pv: number, lrv: number, urv: number): number {
  const span = urv - lrv;
  if (Math.abs(span) < 1e-6) return 0;
  return ((pv - lrv) / span) * 100;
}

/**
 * Converte percentual (0..100%) em grandeza física (PV) usando LRV e URV.
 */
export function percentToPv(pct: number, lrv: number, urv: number): number {
  return lrv + (pct / 100) * (urv - lrv);
}

/**
 * Converte grandeza física (PV) para corrente padrão 4–20 mA (IEC 60381-1).
 */
export function pvToMa(pv: number, lrv: number, urv: number): number {
  const pct = clamp(pvToPercent(pv, lrv, urv), 0, 100);
  return 4 + (pct / 100) * 16;
}

/**
 * Converte corrente 4–20 mA para grandeza física (PV) usando LRV e URV.
 */
export function maToPv(ma: number, lrv: number, urv: number): number {
  const pct = ((ma - 4) / 16) * 100;
  return percentToPv(pct, lrv, urv);
}

/**
 * Converte grandeza física (PV) para tensão padrão 0–10 VDC (IEC 60381-2).
 */
export function pvToVdc(pv: number, lrv: number, urv: number): number {
  const pct = clamp(pvToPercent(pv, lrv, urv), 0, 100);
  return (pct / 100) * 10;
}

/**
 * Converte tensão 0–10 VDC para grandeza física (PV).
 */
export function vdcToPv(vdc: number, lrv: number, urv: number): number {
  const pct = (vdc / 10) * 100;
  return percentToPv(pct, lrv, urv);
}

/**
 * Aproximação IEC 60751 (Callendar-Van Dusen) para PT100 (100.0 Ω a 0 °C, α = 0.00385).
 */
export function tempToPt100Ohm(tempC: number): number {
  const r0 = 100.0;
  const a = 3.9083e-3;
  const b = -5.775e-7;
  if (tempC >= 0) {
    return r0 * (1 + a * tempC + b * tempC * tempC);
  }
  const c = -4.183e-12;
  return r0 * (1 + a * tempC + b * tempC * tempC + c * (tempC - 100) * tempC * tempC * tempC);
}

/**
 * Inverso aproximado para PT100 (Ω -> °C).
 */
export function pt100OhmToTemp(ohm: number): number {
  return (ohm - 100.0) / 0.38505;
}

/**
 * Termopar Tipo K simplificado (~40.6 µV/°C relativo a 0 °C junta fria).
 */
export function tempToThermocoupleKMv(tempC: number, polarityReversed = false): number {
  const mv = tempC * 0.0406;
  return polarityReversed ? -mv : mv;
}

export function isLoopOpenFault(currentMa: number): boolean {
  return currentMa < NAMUR_NE43_LOW_MA;
}

export function computeElectricalMeasurements(
  truePv: number,
  transmitter: TransmitterConfig,
  calibratorInjectActive: boolean,
  calibratorSimulatedMa: number
): ElectricalMeasurements {
  const sourcePv = transmitter.deadValue !== null ? transmitter.deadValue : truePv;

  // Caso o calibrador esteja injetando 4–20 mA no lugar do transmissor
  if (calibratorInjectActive) {
    const ma = clamp(calibratorSimulatedMa, 0, 22);
    const pct = ((ma - 4) / 16) * 100;
    const displayedPv = percentToPv(pct, transmitter.plcLrv, transmitter.plcUrv);
    return {
      loopCurrentMa: roundTo(ma, 2),
      voltageVdc: roundTo(clamp(pct / 10, 0, 10), 2),
      pt100Ohm: roundTo(tempToPt100Ohm(sourcePv), 2),
      thermocoupleMv: roundTo(tempToThermocoupleKMv(sourcePv, transmitter.polarityReversed), 2),
      loopFault:
        ma < NAMUR_NE43_LOW_MA
          ? 'OPEN_LOOP_NAMUR_NE43'
          : ma > NAMUR_NE43_HIGH_MA
            ? 'OVER_RANGE'
            : 'OK',
      transmitterPct: roundTo(pct, 1),
      displayedPv: roundTo(displayedPv, 2),
    };
  }

  // Loop rompido (NAMUR NE43)
  if (!transmitter.loopWireConnected) {
    return {
      loopCurrentMa: 0,
      voltageVdc: 0,
      pt100Ohm: roundTo(tempToPt100Ohm(sourcePv), 2),
      thermocoupleMv: roundTo(tempToThermocoupleKMv(sourcePv, transmitter.polarityReversed), 2),
      loopFault: 'OPEN_LOOP_NAMUR_NE43',
      transmitterPct: -25,
      displayedPv: roundTo(transmitter.plcLrv, 2),
    };
  }

  const txPct = pvToPercent(sourcePv, transmitter.lrv, transmitter.urv);
  const clampedPct = clamp(txPct, -5, 105);
  const ma = clamp(4 + (clampedPct / 100) * 16, 0, 22);
  const vdc = clamp((clampedPct / 100) * 10, 0, 10);

  // Erro de compensação para PT100 2 fios (cabo soma ~3.1 Ω ≈ +8 °C)
  const cableErrorOhm =
    transmitter.signalType === 'PT100' && transmitter.pt100Wiring === '2_WIRE'
      ? transmitter.cableResistanceOhm
      : 0;
  const pt100Ohm = tempToPt100Ohm(sourcePv) + cableErrorOhm;
  const thermocoupleMv = tempToThermocoupleKMv(sourcePv, transmitter.polarityReversed);

  let displayedPv: number;
  if (transmitter.signalType === 'PT100') {
    displayedPv = pt100OhmToTemp(pt100Ohm);
  } else if (transmitter.signalType === 'THERMOCOUPLE_K') {
    displayedPv = thermocoupleMv / 0.0406;
  } else if (transmitter.signalType === '0-10V') {
    displayedPv = vdcToPv(vdc, transmitter.plcLrv, transmitter.plcUrv);
  } else {
    displayedPv = maToPv(ma, transmitter.plcLrv, transmitter.plcUrv);
  }

  const loopFault =
    transmitter.signalType === '4-20mA'
      ? ma < NAMUR_NE43_LOW_MA
        ? 'OPEN_LOOP_NAMUR_NE43'
        : ma > NAMUR_NE43_HIGH_MA
          ? 'OVER_RANGE'
          : 'OK'
      : 'OK';

  return {
    loopCurrentMa: roundTo(ma, 2),
    voltageVdc: roundTo(vdc, 2),
    pt100Ohm: roundTo(pt100Ohm, 2),
    thermocoupleMv: roundTo(thermocoupleMv, 2),
    loopFault,
    transmitterPct: roundTo(clamp(txPct, 0, 100), 1),
    displayedPv: roundTo(displayedPv, 2),
  };
}

export function getCalibratorReading(
  mode: CalibratorMode,
  measurements: ElectricalMeasurements,
  simulatedMa: number,
  injectActive: boolean
): { readonly value: string; readonly unit: string; readonly status: 'OK' | 'ALARM' } {
  switch (mode) {
    case 'mA_DC':
      return {
        value: measurements.loopCurrentMa.toFixed(2),
        unit: 'mA',
        status: measurements.loopFault === 'OPEN_LOOP_NAMUR_NE43' ? 'ALARM' : 'OK',
      };
    case 'VDC':
      return {
        value: measurements.voltageVdc.toFixed(2),
        unit: 'V',
        status: 'OK',
      };
    case 'OHM':
      return {
        value: measurements.pt100Ohm.toFixed(2),
        unit: 'Ω',
        status: 'OK',
      };
    case 'mV':
      return {
        value: measurements.thermocoupleMv.toFixed(2),
        unit: 'mV',
        status: measurements.thermocoupleMv < 0 ? 'ALARM' : 'OK',
      };
    case 'SIMULATE_mA':
      return {
        value: simulatedMa.toFixed(2),
        unit: injectActive ? 'mA (INJ)' : 'mA (PRONTO)',
        status: simulatedMa < NAMUR_NE43_LOW_MA ? 'ALARM' : 'OK',
      };
  }
}

export function computePidOutput(params: {
  readonly pid: PidControllerParams;
  readonly measuredPv: number;
  readonly integral: number;
  readonly prevError: number;
  readonly dtSec: number;
}): {
  readonly mv: number;
  readonly error: number;
  readonly nextIntegral: number;
} {
  const { pid, measuredPv, integral, prevError, dtSec } = params;

  if (pid.useDigitalMode) {
    const mv = pid.digitalValveOn ? 100 : 0;
    return { mv, error: pid.sp - measuredPv, nextIntegral: integral };
  }

  // Erro normalizado pela ação:
  // REVERSE (aquecimento/entrada): SP > PV => erro > 0 => aumenta MV
  // DIRECT (resfriamento/dreno):   PV > SP => erro > 0 => aumenta MV
  const rawError = pid.action === 'REVERSE' ? pid.sp - measuredPv : measuredPv - pid.sp;

  if (pid.mode === 'MAN') {
    return {
      mv: clamp(pid.manualMv, 0, 100),
      error: rawError,
      nextIntegral: integral,
    };
  }

  const pTerm = pid.kp * rawError;
  const candidateIntegral = integral + rawError * dtSec;
  const iTerm = pid.ki * candidateIntegral;
  const derivative = dtSec > 0 ? (rawError - prevError) / dtSec : 0;
  const dTerm = pid.kd * derivative;

  const unclampedMv = pTerm + iTerm + dTerm;
  const mv = clamp(unclampedMv, 0, 100);

  // Anti-windup condicional: só acumula integral se não estiver saturando na mesma direção
  const saturatedHigh = unclampedMv > 100 && rawError > 0;
  const saturatedLow = unclampedMv < 0 && rawError < 0;
  const nextIntegral =
    pid.ki <= 0
      ? 0
      : saturatedHigh || saturatedLow
        ? integral
        : clamp(candidateIntegral, -200, 200);

  return {
    mv,
    error: rawError,
    nextIntegral,
  };
}

export function stepProcess(
  process: ProcessConfig,
  truePv: number,
  mv: number,
  dtSec: number
): number {
  const tau = Math.max(0.5, process.timeConstantSec);
  const disturbance = process.disturbanceActive ? process.disturbanceMagnitude : 0;

  // Modelo de 1ª ordem: dPV/dt = (ambient + gain*MV + disturbance - PV) / tau
  const target = process.ambientValue + process.gain * mv + disturbance;
  const alpha = clamp(dtSec / tau, 0, 1);
  const nextPv = truePv + (target - truePv) * alpha;
  return clamp(nextPv, process.minPv, process.maxPv);
}

const MAX_HISTORY_POINTS = 120;

export function createInitialPidState(params: {
  readonly process: ProcessConfig;
  readonly transmitter: TransmitterConfig;
  readonly pid: PidControllerParams;
  readonly initialCalibratorMode?: CalibratorMode;
  readonly initialFault?: PidFaultType;
  readonly blindFaultPool?: readonly PidFaultType[];
}): PidSimulationState {
  const fault = params.initialFault ?? 'NONE';
  const measurements = computeElectricalMeasurements(
    params.process.initialPv,
    params.transmitter,
    false,
    12
  );
  const error =
    params.pid.action === 'REVERSE'
      ? params.pid.sp - measurements.displayedPv
      : measurements.displayedPv - params.pid.sp;

  const initialMv = params.pid.mode === 'MAN' ? params.pid.manualMv : 0;

  return {
    process: params.process,
    transmitter: params.transmitter,
    pid: params.pid,
    calibrator: {
      mode: params.initialCalibratorMode ?? 'mA_DC',
      simulatedMa: 4,
      injectActive: false,
      recordedReadings: [],
    },
    truePv: params.process.initialPv,
    measuredPv: measurements.displayedPv,
    mv: initialMv,
    error,
    integral: 0,
    prevError: error,
    measurements,
    history: [
      {
        tSec: 0,
        sp: params.pid.sp,
        pv: measurements.displayedPv,
        mv: initialMv,
      },
    ],
    fault,
    blindFaultPool: params.blindFaultPool,
    submittedDiagnosis: null,
    simTimeMs: 0,
    stableTimeSec: 0,
    peakOvershoot: 0,
    maxAbsErrorAfterDisturbance: 0,
    manualModeUsed: params.pid.mode === 'MAN',
    autoModeUsed: params.pid.mode === 'AUTO',
    digitalModeToggled: false,
    disturbanceToggled: false,
    simulatedValuesVisited: [],
    bumplessDelta: null,
  };
}

export function stepPidSimulation(
  state: PidSimulationState,
  dtMs: number
): PidSimulationState {
  const dtSec = clamp(dtMs / 1000, 0.05, 0.5);

  const measurements = computeElectricalMeasurements(
    state.truePv,
    state.transmitter,
    state.calibrator.injectActive,
    state.calibrator.simulatedMa
  );
  const measuredPv = measurements.displayedPv;

  const pidOut = computePidOutput({
    pid: state.pid,
    measuredPv,
    integral: state.integral,
    prevError: state.prevError,
    dtSec,
  });

  const nextTruePv = stepProcess(state.process, state.truePv, pidOut.mv, dtSec);
  const nextMeasurements = computeElectricalMeasurements(
    nextTruePv,
    state.transmitter,
    state.calibrator.injectActive,
    state.calibrator.simulatedMa
  );

  const nextSimTimeMs = state.simTimeMs + dtMs;
  const tSec = roundTo(nextSimTimeMs / 1000, 1);

  const absErr = Math.abs(state.pid.sp - nextMeasurements.displayedPv);
  const tolerance = Math.max(2, (state.process.maxPv - state.process.minPv) * 0.03);
  const isStable =
    nextMeasurements.loopFault === 'OK' &&
    state.pid.mode === 'AUTO' &&
    absErr <= tolerance &&
    Math.abs(nextMeasurements.displayedPv - state.measuredPv) <= tolerance * 0.5;

  const nextStableTimeSec = isStable ? state.stableTimeSec + dtSec : 0;

  const overshoot =
    state.pid.action === 'REVERSE'
      ? Math.max(0, nextMeasurements.displayedPv - state.pid.sp)
      : Math.max(0, state.pid.sp - nextMeasurements.displayedPv);

  const lastPoint = state.history[state.history.length - 1];
  const shouldAppend = !lastPoint || tSec - lastPoint.tSec >= 0.25;
  const nextHistory: TrendSample[] = shouldAppend
    ? [
        ...state.history.slice(-(MAX_HISTORY_POINTS - 1)),
        {
          tSec,
          sp: roundTo(state.pid.sp, 2),
          pv: roundTo(nextMeasurements.displayedPv, 2),
          mv: roundTo(pidOut.mv, 1),
        },
      ]
    : [...state.history];

  return {
    ...state,
    truePv: nextTruePv,
    measuredPv: nextMeasurements.displayedPv,
    mv: pidOut.mv,
    error: pidOut.error,
    integral: pidOut.nextIntegral,
    prevError: pidOut.error,
    measurements: nextMeasurements,
    history: nextHistory,
    simTimeMs: nextSimTimeMs,
    stableTimeSec: nextStableTimeSec,
    peakOvershoot: Math.max(state.peakOvershoot, overshoot),
  };
}
