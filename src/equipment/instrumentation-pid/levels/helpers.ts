import type { PidControllerParams, ProcessConfig, TransmitterConfig } from '../types';

export function makeTankProcess(overrides?: Partial<ProcessConfig>): ProcessConfig {
  return {
    kind: 'TANK_LEVEL',
    minPv: 0,
    maxPv: 100,
    unit: '%',
    initialPv: 20,
    timeConstantSec: 5,
    gain: 1.0,
    ambientValue: 0,
    disturbanceActive: false,
    disturbanceMagnitude: -22,
    ...overrides,
  };
}

export function makePressureProcess(overrides?: Partial<ProcessConfig>): ProcessConfig {
  return {
    kind: 'PRESSURE_VESSEL',
    minPv: 0,
    maxPv: 10,
    unit: 'bar',
    initialPv: 5,
    timeConstantSec: 4,
    gain: 0.1,
    ambientValue: 0,
    disturbanceActive: false,
    disturbanceMagnitude: -2.0,
    ...overrides,
  };
}

export function makeFurnaceProcess(overrides?: Partial<ProcessConfig>): ProcessConfig {
  return {
    kind: 'FURNACE_TEMP',
    minPv: 0,
    maxPv: 200,
    unit: '°C',
    initialPv: 25,
    timeConstantSec: 6,
    gain: 1.8,
    ambientValue: 25,
    disturbanceActive: false,
    disturbanceMagnitude: -25,
    ...overrides,
  };
}

export function makeTransmitter(overrides?: Partial<TransmitterConfig>): TransmitterConfig {
  return {
    signalType: '4-20mA',
    lrv: 0,
    urv: 100,
    unit: '%',
    plcLrv: 0,
    plcUrv: 100,
    pt100Wiring: '3_WIRE',
    cableResistanceOhm: 3.1,
    polarityReversed: false,
    loopWireConnected: true,
    deadValue: null,
    ...overrides,
  };
}

export function makePid(overrides?: Partial<PidControllerParams>): PidControllerParams {
  return {
    mode: 'AUTO',
    action: 'REVERSE',
    sp: 50,
    kp: 2.0,
    ki: 0.4,
    kd: 0.2,
    manualMv: 0,
    digitalValveOn: false,
    digitalModeAvailable: false,
    useDigitalMode: false,
    ...overrides,
  };
}
