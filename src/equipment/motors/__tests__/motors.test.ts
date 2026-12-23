import { describe, expect, it } from 'vitest';
import { INDUSTRIAL_LEVELS } from '../../../levels';
import { FOUNDATION_LEVELS } from '../../foundations/levels';
import { PLC_LEVELS } from '../../plc/levels';
import { SENSOR_LEVELS } from '../../sensors/levels';
import { VFD_LEVELS } from '../../vfd/levels';
import { MOTORS_LEVELS } from '../levels';
import {
  calculateCoilVoltage,
  createInitialMotorState,
  detectClosingType,
  evaluateMotorEnergization,
  getQuickClosingBridges,
  performMotorMeasurement,
} from '../solver';
import { MOTOR_DEFAULT_NAMEPLATE_12, MOTOR_DEFAULT_NAMEPLATE_6 } from '../types';

describe('Fechamento de Motores & Megômetro — Registro e Integridade das 24 Fases', () => {
  it('possui exatamente 24 fases com ids e orders únicos de 0 a 23', () => {
    expect(MOTORS_LEVELS).toHaveLength(24);
    const ids = new Set(MOTORS_LEVELS.map((l) => l.id));
    const orders = MOTORS_LEVELS.map((l) => l.order);
    expect(ids.size).toBe(24);
    expect(new Set(orders).size).toBe(24);
    expect(orders).toEqual(Array.from({ length: 24 }, (_, idx) => idx));
  });

  it('mantém trilhas existentes intactas sem regressão', () => {
    expect(FOUNDATION_LEVELS.length).toBeGreaterThan(0);
    expect(INDUSTRIAL_LEVELS).toHaveLength(29);
    expect(SENSOR_LEVELS).toHaveLength(21);
    expect(PLC_LEVELS).toHaveLength(32);
    expect(VFD_LEVELS).toHaveLength(32);
  });
});

describe('Motors Solver — Fechamentos de 6 e 12 Pontas', () => {
  it('detecta Y (380V) e Δ (220V) em motor de 6 pontas', () => {
    const yBridges = getQuickClosingBridges(6, 'Y');
    const dBridges = getQuickClosingBridges(6, 'DELTA');

    expect(detectClosingType(6, yBridges)).toBe('Y');
    expect(calculateCoilVoltage(380, 'Y')).toBe(219);
    expect(detectClosingType(6, dBridges)).toBe('DELTA');
    expect(calculateCoilVoltage(220, 'DELTA')).toBe(220);

    const okY = evaluateMotorEnergization(
      createInitialMotorState({
        terminalCount: 6,
        lineVoltageV: 380,
        nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
        initialBridges: yBridges,
        initialSupply: { L1: 'U1', L2: 'V1', L3: 'W1', PE: true },
      })
    );
    expect(okY.simulationFault).toBeNull();
    expect(okY.rotation).toBe('CW');
  });

  it('dispara OVERVOLTAGE_COIL ao fechar Δ em 380V e UNDERVOLTAGE_COIL ao fechar Y em 220V', () => {
    const over = evaluateMotorEnergization(
      createInitialMotorState({
        terminalCount: 6,
        lineVoltageV: 380,
        nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
        initialBridges: getQuickClosingBridges(6, 'DELTA'),
        initialSupply: { L1: 'U1', L2: 'V1', L3: 'W1', PE: true },
      })
    );
    expect(over.simulationFault).toBe('OVERVOLTAGE_COIL');

    const under = evaluateMotorEnergization(
      createInitialMotorState({
        terminalCount: 6,
        lineVoltageV: 220,
        nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
        initialBridges: getQuickClosingBridges(6, 'Y'),
        initialSupply: { L1: 'U1', L2: 'V1', L3: 'W1', PE: true },
      })
    );
    expect(under.simulationFault).toBe('UNDERVOLTAGE_COIL');
  });

  it('detecta ΔΔ (220V), YY (380V), Δ Série (440V) e Y Série (760V) em motor de 12 pontas', () => {
    const cases = [
      { closing: 'DD' as const, voltage: 220 as const },
      { closing: 'YY' as const, voltage: 380 as const },
      { closing: 'DELTA_SERIE' as const, voltage: 440 as const },
      { closing: 'Y_SERIE' as const, voltage: 760 as const },
    ];

    for (const c of cases) {
      const bridges = getQuickClosingBridges(12, c.closing);
      expect(detectClosingType(12, bridges)).toBe(c.closing);
      const res = evaluateMotorEnergization(
        createInitialMotorState({
          terminalCount: 12,
          lineVoltageV: c.voltage,
          nameplate: MOTOR_DEFAULT_NAMEPLATE_12,
          initialBridges: bridges,
          initialSupply: { L1: 'U1', L2: 'V1', L3: 'W1', PE: true },
        })
      );
      expect(res.simulationFault).toBeNull();
    }
  });
});

describe('Motors Solver — Megômetro e Defeitos', () => {
  it('detecta GROUND_SHORT em 0.0 MΩ e dispara GROUND_SHORT_TRIP ao energizar', () => {
    const state = createInitialMotorState({
      terminalCount: 6,
      lineVoltageV: 380,
      nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
      initialFault: 'GROUND_SHORT',
      initialBridges: getQuickClosingBridges(6, 'Y'),
      initialSupply: { L1: 'U1', L2: 'V1', L3: 'W1', PE: true },
    });

    const meas = performMotorMeasurement(state, 'MEG_500', 'U1', 'PE');
    expect(meas.numericValue).toBe(0);
    expect(meas.quality).toBe('FAIL');

    const energized = evaluateMotorEnergization(state);
    expect(energized.simulationFault).toBe('GROUND_SHORT_TRIP');
  });

  it('detecta WET_INSULATION com leitura baixa no megômetro e OPEN_WINDING em OL no ohmímetro', () => {
    const wet = createInitialMotorState({
      terminalCount: 6,
      lineVoltageV: 380,
      nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
      initialFault: 'WET_INSULATION',
    });
    const wetMeas = performMotorMeasurement(wet, 'MEG_500', 'U1', 'PE');
    expect(wetMeas.numericValue).toBe(1.2);
    expect(wetMeas.quality).toBe('WARN');

    const open = createInitialMotorState({
      terminalCount: 6,
      lineVoltageV: 380,
      nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
      initialFault: 'OPEN_WINDING',
    });
    const openMeas = performMotorMeasurement(open, 'OHM', 'V1', 'V2');
    expect(openMeas.isOpen).toBe(true);
    expect(openMeas.display).toBe('OL');
  });
});
