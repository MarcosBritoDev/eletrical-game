import type {
  SafetyFaultType,
  SafetyMeasurement,
  SafetySimulationState,
  SafetyWireStep,
} from './types';

export function allSafetyWiresConnected(wires: readonly SafetyWireStep[]): boolean {
  return wires.length === 0 || wires.every((w) => w.connected);
}

export function applySafetyFault(
  state: SafetySimulationState,
  fault: SafetyFaultType
): SafetySimulationState {
  switch (fault) {
    case 'NONE':
      return { ...state, fault };
    case 'SINGLE_CHANNEL_OPEN':
      return { ...state, fault, ch2OpenFault: true, sr1OutClosed: false };
    case 'STUCK_RESET_BUTTON':
      return { ...state, fault, resetButtonStuck: true, sr1OutClosed: false };
    case 'WELDED_CONTACTOR':
      return { ...state, fault, k1Welded: true, sr1OutClosed: false };
    case 'LIGHT_CURTAIN_MISALIGNED':
      return {
        ...state,
        fault,
        hasLightCurtain: true,
        lightCurtainMisaligned: true,
        sr1OutClosed: false,
      };
    case 'CROSS_SHORT_CHANNELS':
      return { ...state, fault, crossShortChannels: true, sr1OutClosed: false };
    case 'MISSING_REDUNDANCY':
      return { ...state, fault, sr1OutClosed: false };
  }
}

export function repairSafetyState(state: SafetySimulationState): SafetySimulationState {
  return {
    ...state,
    repaired: true,
    ch1OpenFault: false,
    ch2OpenFault: false,
    crossShortChannels: false,
    resetButtonStuck: false,
    lightCurtainMisaligned: false,
    k1Welded: false,
    errReason: null,
  };
}

export function evaluateSafetyState(state: SafetySimulationState): SafetySimulationState {
  const wiresOk = allSafetyWiresConnected(state.wires);
  const pwr = state.power24vOk && (state.wires.length === 0 || state.wires.some((w) => w.id === 'pwr' ? w.connected : false) || wiresOk);

  const pwrActual = state.wires.some((w) => w.id === 'pwr')
    ? state.wires.find((w) => w.id === 'pwr')!.connected
    : state.power24vOk;

  const doorClosedOk = !state.hasDoorDevice || !state.doorOpen;
  const curtainOk =
    !state.hasLightCurtain || (!state.lightCurtainBlocked && !state.lightCurtainMisaligned);

  const ch1 =
    pwrActual &&
    wiresOk &&
    !state.eStopPressed &&
    doorClosedOk &&
    curtainOk &&
    !state.ch1OpenFault;

  const ch2 =
    pwrActual &&
    wiresOk &&
    !state.eStopPressed &&
    doorClosedOk &&
    curtainOk &&
    !state.ch2OpenFault;

  const bothChannels = ch1 && ch2;
  const discrepancy = pwrActual && wiresOk && ch1 !== ch2;
  const edmOk = !state.requireEdm || !state.k1Welded;
  const effectiveResetPressed = state.resetPressed || state.resetButtonStuck;

  let sr1OutClosed = state.sr1OutClosed;
  let resetArmedWaitRelease = state.resetArmedWaitRelease;
  let resetCycleCompleted = state.resetCycleCompleted;
  let errReason: string | null = null;
  let err = false;

  if (!pwrActual || !bothChannels || state.crossShortChannels) {
    sr1OutClosed = false;
    resetArmedWaitRelease = false;
    if (state.crossShortChannels) {
      err = true;
      errReason = 'Curto-circuito detectado entre S12 e S22!';
    } else if (discrepancy) {
      err = true;
      errReason = 'Falha de discrepância entre CH1 e CH2 (canal aberto).';
    }
  } else {
    // Ambos os canais fechados — avalia reset monitorado (borda de descida) e EDM
    if (!sr1OutClosed) {
      if (state.resetButtonStuck) {
        err = true;
        errReason = 'Botão S_RESET travado fechado! SR1 bloqueia rearme por segurança.';
      } else if (!edmOk) {
        err = true;
        errReason = 'Falha de EDM! Contato K1:21–22 aberto (contator K1 colado).';
      } else if (effectiveResetPressed && !resetArmedWaitRelease) {
        resetArmedWaitRelease = true;
      } else if (!effectiveResetPressed && resetArmedWaitRelease) {
        // Borda de descida válida: soltou o botão RESET
        resetArmedWaitRelease = false;
        sr1OutClosed = true;
        resetCycleCompleted = true;
      }
    }
  }

  const k1Energized = sr1OutClosed || state.k1Welded;
  const k2Energized = sr1OutClosed && (!state.requireRedundancyK2 || wiresOk);
  const motorRunning = state.k1Welded ? true : k1Energized && k2Energized;

  return {
    ...state,
    power24vOk: pwrActual,
    sr1OutClosed,
    resetArmedWaitRelease,
    resetCycleCompleted,
    k1Energized,
    k2Energized,
    motorRunning,
    errReason,
    leds: {
      pwr: pwrActual && (pwr || true),
      ch1,
      ch2,
      out: sr1OutClosed,
      err,
    },
  };
}

export function createInitialSafetyState(params: {
  initialPower24vOk?: boolean;
  initialEStopPressed?: boolean;
  initialDoorOpen?: boolean;
  initialLightCurtainBlocked?: boolean;
  hasDoorDevice?: boolean;
  hasLightCurtain?: boolean;
  requireEdm?: boolean;
  requireRedundancyK2?: boolean;
  initialSr1OutClosed?: boolean;
  initialWires?: readonly SafetyWireStep[];
  initialFault?: SafetyFaultType;
  blindFaultPool?: readonly SafetyFaultType[];
}): SafetySimulationState {
  const base: SafetySimulationState = {
    power24vOk: params.initialPower24vOk ?? true,
    eStopPressed: params.initialEStopPressed ?? false,
    doorOpen: params.initialDoorOpen ?? false,
    lightCurtainBlocked: params.initialLightCurtainBlocked ?? false,
    hasDoorDevice: params.hasDoorDevice ?? false,
    hasLightCurtain: params.hasLightCurtain ?? false,
    requireEdm: params.requireEdm ?? true,
    requireRedundancyK2: params.requireRedundancyK2 ?? true,
    resetPressed: false,
    resetArmedWaitRelease: false,
    ch1OpenFault: false,
    ch2OpenFault: false,
    crossShortChannels: false,
    resetButtonStuck: false,
    lightCurtainMisaligned: false,
    k1Energized: false,
    k2Energized: false,
    k1Welded: false,
    motorRunning: false,
    sr1OutClosed: params.initialSr1OutClosed ?? false,
    leds: { pwr: false, ch1: false, ch2: false, out: false, err: false },
    errReason: null,
    wires: params.initialWires ? params.initialWires.map((w) => ({ ...w })) : [],
    fault: 'NONE',
    blindFaultPool: params.blindFaultPool,
    repaired: false,
    submittedDiagnosis: null,
    eStopTestedOnce: false,
    eStopReleasedOnce: false,
    doorTestedOnce: false,
    curtainTestedOnce: false,
    heldResetTestedOnce: false,
    resetCycleCompleted: false,
    lastMeasurement: null,
    measurementsHistory: [],
    simTimeMs: 0,
  };

  const withFault = params.initialFault ? applySafetyFault(base, params.initialFault) : base;
  return evaluateSafetyState(withFault);
}

export function performSafetyMeasurement(
  state: SafetySimulationState,
  mode: 'VDC' | 'CONT',
  target: string
): SafetyMeasurement {
  if (mode === 'VDC') {
    if (target === 'S12') {
      const v = state.leds.ch1 ? 24.0 : 0.0;
      return {
        mode,
        target,
        display: `${v.toFixed(1)} V`,
        quality: v > 20 ? 'OK' : 'FAIL',
        note: v > 20 ? 'Canal 1 (S12) recebendo 24 Vcc.' : 'S12 em 0 V — Canal 1 aberto!',
      };
    }
    if (target === 'S22') {
      const v = state.leds.ch2 ? 24.0 : 0.0;
      return {
        mode,
        target,
        display: `${v.toFixed(1)} V`,
        quality: v > 20 ? 'OK' : 'FAIL',
        note:
          v > 20
            ? 'Canal 2 (S22) recebendo 24 Vcc.'
            : 'S22 em 0 V — Canal 2 aberto (cabo rompido ou contato sujo)!',
      };
    }
    if (target === 'OSSD') {
      const ok = state.hasLightCurtain && !state.lightCurtainBlocked && !state.lightCurtainMisaligned;
      return {
        mode,
        target,
        display: ok ? '24.0 V' : '0.0 V',
        quality: ok ? 'OK' : 'FAIL',
        note: ok
          ? 'OSSD1 e OSSD2 em 24 Vcc (feixe livre e alinhado).'
          : 'OSSD1/OSSD2 em 0 V — cortina obstruída ou desalinhada!',
      };
    }
    if (target === 'S34') {
      const active = state.resetPressed || state.resetButtonStuck;
      return {
        mode,
        target,
        display: active ? '24.0 V' : '0.0 V',
        quality: state.resetButtonStuck ? 'FAIL' : 'OK',
        note: state.resetButtonStuck
          ? 'S34 preso em 24 V mesmo sem pressionar — botão S_RESET travado!'
          : active
            ? 'S34 em 24 V (RESET pressionado).'
            : 'S34 em 0 V (RESET solto).',
      };
    }
    return {
      mode,
      target,
      display: state.power24vOk ? '24.0 V' : '0.0 V',
      quality: state.power24vOk ? 'OK' : 'FAIL',
      note: state.power24vOk ? 'Alimentação A1–A2 em 24 Vcc.' : 'Sem alimentação 24 Vcc em SR1.',
    };
  }

  // CONT
  if (target === 'EDM') {
    return {
      mode,
      target,
      display: state.k1Welded ? 'OL' : 'BEEP',
      quality: state.k1Welded ? 'FAIL' : 'OK',
      note: state.k1Welded
        ? 'Loop EDM aberto (OL)! Contato K1:21–22 não fechou — K1 colado!'
        : 'Loop EDM fechado (BEEP) — K1 e K2 em repouso.',
    };
  }
  if (target === 'S12-S22') {
    return {
      mode,
      target,
      display: state.crossShortChannels ? 'BEEP' : 'OL',
      quality: state.crossShortChannels ? 'FAIL' : 'OK',
      note: state.crossShortChannels
        ? 'CURTO ENTRE CANAIS! Continuidade indevida entre S12 e S22!'
        : 'Sem curto entre S12 e S22 (isolados corretamente).',
    };
  }
  return {
    mode,
    target,
    display: state.resetButtonStuck ? 'BEEP' : 'OL',
    quality: state.resetButtonStuck ? 'FAIL' : 'OK',
    note: state.resetButtonStuck
      ? 'Botão S_RESET travado fechado!'
      : 'Botão S_RESET normalmente aberto (OL em repouso).',
  };
}
