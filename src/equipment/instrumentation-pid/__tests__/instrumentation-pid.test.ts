import { describe, expect, it } from 'vitest';
import { EQUIPMENT_TRACKS, getEquipmentTrack } from '../../registry';
import { PID_LEVELS } from '../levels';
import {
  computeElectricalMeasurements,
  createInitialPidState,
  isLoopOpenFault,
  maToPv,
  pvToMa,
  pvToVdc,
  stepPidSimulation,
  tempToPt100Ohm,
  tempToThermocoupleKMv,
  vdcToPv,
} from '../solver';
import type { PidControllerParams, ProcessConfig, TransmitterConfig } from '../types';

const baseProcess: ProcessConfig = {
  kind: 'TANK_LEVEL',
  minPv: 0,
  maxPv: 100,
  unit: '%',
  initialPv: 20,
  timeConstantSec: 3.0,
  gain: 1.0,
  ambientValue: 0,
  disturbanceActive: false,
  disturbanceMagnitude: -15,
};

const baseTx: TransmitterConfig = {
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
};

const basePid: PidControllerParams = {
  mode: 'AUTO',
  action: 'REVERSE',
  sp: 60,
  kp: 2.5,
  ki: 0.7,
  kd: 0.2,
  manualMv: 0,
  digitalValveOn: false,
  digitalModeAvailable: false,
  useDigitalMode: false,
};

describe('instrumentation-pid levels & registry', () => {
  it('has 24 levels with unique ids and sequential order 0..23', () => {
    expect(PID_LEVELS).toHaveLength(24);
    const ids = new Set(PID_LEVELS.map((l) => l.id));
    expect(ids.size).toBe(24);
    PID_LEVELS.forEach((lvl, idx) => {
      expect(lvl.order).toBe(idx);
    });
  });

  it('registers instrumentation-pid as ACTIVE alongside the other 9 tracks', () => {
    expect(EQUIPMENT_TRACKS.length).toBe(10);
    const track = getEquipmentTrack('instrumentation-pid');
    expect(track.id).toBe('instrumentation-pid');
    expect(track.status).toBe('ACTIVE');
    expect(track.badge).toBe('24 FASES');
    expect(track.totalLevels).toBe(24);
  });
});

describe('instrumentation-pid solver math', () => {
  it('converts 4–20 mA linearly and detects NAMUR NE43 open loop (< 3.8 mA)', () => {
    expect(pvToMa(0, 0, 100)).toBeCloseTo(4, 3);
    expect(pvToMa(50, 0, 100)).toBeCloseTo(12, 3);
    expect(pvToMa(100, 0, 100)).toBeCloseTo(20, 3);

    expect(maToPv(4, 0, 10)).toBeCloseTo(0, 3);
    expect(maToPv(12, 0, 10)).toBeCloseTo(5, 3);
    expect(maToPv(20, 0, 10)).toBeCloseTo(10, 3);

    expect(isLoopOpenFault(0)).toBe(true);
    expect(isLoopOpenFault(3.7)).toBe(true);
    expect(isLoopOpenFault(4.0)).toBe(false);
    expect(isLoopOpenFault(12.0)).toBe(false);
  });

  it('converts 0–10 VDC linearly', () => {
    expect(pvToVdc(0, 0, 100)).toBeCloseTo(0, 3);
    expect(pvToVdc(50, 0, 100)).toBeCloseTo(5, 3);
    expect(pvToVdc(100, 0, 100)).toBeCloseTo(10, 3);
    expect(vdcToPv(2.5, 0, 100)).toBeCloseTo(25, 3);
  });

  it('calculates PT100 (IEC 60751) resistance and Thermocouple K mV', () => {
    expect(tempToPt100Ohm(0)).toBeCloseTo(100.0, 1);
    expect(tempToPt100Ohm(100)).toBeCloseTo(138.5, 0);

    expect(tempToThermocoupleKMv(100, false)).toBeGreaterThan(0);
    expect(tempToThermocoupleKMv(100, true)).toBeLessThan(0);
  });

  it('flags broken 4–20 mA wire as OPEN_LOOP_NAMUR_NE43 with 0 mA', () => {
    const m = computeElectricalMeasurements(
      50,
      { ...baseTx, loopWireConnected: false },
      false,
      12
    );
    expect(m.loopCurrentMa).toBe(0);
    expect(m.loopFault).toBe('OPEN_LOOP_NAMUR_NE43');
  });

  it('applies cable resistance error in PT100 2-wire mode vs 3-wire compensated', () => {
    const m2 = computeElectricalMeasurements(
      100,
      { ...baseTx, signalType: 'PT100', pt100Wiring: '2_WIRE', cableResistanceOhm: 3.1 },
      false,
      12
    );
    const m3 = computeElectricalMeasurements(
      100,
      { ...baseTx, signalType: 'PT100', pt100Wiring: '3_WIRE', cableResistanceOhm: 3.1 },
      false,
      12
    );
    expect(m2.pt100Ohm - m3.pt100Ohm).toBeCloseTo(3.1, 1);
    expect(m2.displayedPv).toBeGreaterThan(m3.displayedPv + 5);
  });

  it('converges PV toward SP with PID AUTO REVERSE action', () => {
    let state = createInitialPidState({
      process: baseProcess,
      transmitter: baseTx,
      pid: basePid,
    });

    for (let i = 0; i < 120; i += 1) {
      state = stepPidSimulation(state, 200);
    }

    expect(Math.abs(state.measuredPv - basePid.sp)).toBeLessThan(2.5);
  });
});
