import { describe, expect, it } from 'vitest';
import { INDUSTRIAL_LEVELS } from '../../../levels';
import { FOUNDATION_LEVELS } from '../../foundations/levels';
import { MOTORS_LEVELS } from '../../motors/levels';
import { PLC_LEVELS } from '../../plc/levels';
import { SENSOR_LEVELS } from '../../sensors/levels';
import { VFD_LEVELS } from '../../vfd/levels';
import { PNEUMATICS_LEVELS } from '../levels';
import {
  createInitialPneumaticsState,
  performPneumaticsMeasurement,
  stepPneumaticsSimulation,
} from '../solver';

describe('Eletropneumática Industrial — Registro e Integridade das 24 Fases', () => {
  it('possui exatamente 24 fases com ids e orders únicos de 0 a 23', () => {
    expect(PNEUMATICS_LEVELS).toHaveLength(24);
    const ids = new Set(PNEUMATICS_LEVELS.map((l) => l.id));
    const orders = PNEUMATICS_LEVELS.map((l) => l.order);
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
    expect(MOTORS_LEVELS).toHaveLength(24);
  });
});

describe('Pneumatics Solver — Válvulas 3/2, 5/2 Mono/Biestável e Sensores', () => {
  it('válvula 3/2 NF avança com Y1/override e recua por mola ao desligar', () => {
    let s = createInitialPneumaticsState({
      initialControlMode: 'DIRECT_S1_Y1',
      initialCylinders: [
        { id: '1A', label: '1A', type: 'SINGLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
      ],
      initialValves: [
        { id: 'V1', cylinderId: '1A', type: '3_2_NF', extendSolenoid: 'Y1' },
      ],
    });
    expect(s.cylinders[0].sensorRetractedActive).toBe(true);
    expect(s.cylinders[0].sensorExtendedActive).toBe(false);

    s = { ...s, s1Pressed: true };
    for (let i = 0; i < 20; i++) s = stepPneumaticsSimulation(s, 100);
    expect(s.cylinders[0].position).toBe(1);
    expect(s.cylinders[0].sensorExtendedActive).toBe(true);
    expect(s.cylinders[0].sensorRetractedActive).toBe(false);

    s = { ...s, s1Pressed: false };
    for (let i = 0; i < 20; i++) s = stepPneumaticsSimulation(s, 100);
    expect(s.cylinders[0].position).toBe(0);
    expect(s.cylinders[0].sensorRetractedActive).toBe(true);
  });

  it('válvula 5/2 biestável mantém posição após pulso em S1 e só recua com S2', () => {
    let s = createInitialPneumaticsState({
      initialControlMode: 'BI_SOLENOID_S1_S2',
      initialCylinders: [
        { id: '1A', label: '1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
      ],
      initialValves: [
        { id: 'V1', cylinderId: '1A', type: '5_2_BI', extendSolenoid: 'Y1', retractSolenoid: 'Y2' },
      ],
    });

    // Pulso em S1
    s = { ...s, s1Pressed: true };
    s = stepPneumaticsSimulation(s, 100);
    s = { ...s, s1Pressed: false };
    for (let i = 0; i < 20; i++) s = stepPneumaticsSimulation(s, 100);
    expect(s.valves[0].actuated).toBe(true);
    expect(s.cylinders[0].position).toBe(1);

    // Pulso em S2 para recuar
    s = { ...s, s2Pressed: true };
    s = stepPneumaticsSimulation(s, 100);
    s = { ...s, s2Pressed: false };
    for (let i = 0; i < 20; i++) s = stepPneumaticsSimulation(s, 100);
    expect(s.valves[0].actuated).toBe(false);
    expect(s.cylinders[0].position).toBe(0);
  });

  it('velocidade de avanço varia proporcionalmente à reguladora de fluxo', () => {
    const fast = stepPneumaticsSimulation(
      createInitialPneumaticsState({
        initialControlMode: 'DIRECT_S1_Y1',
        initialCylinders: [
          { id: '1A', label: '1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2', flowExtendPct: 100 },
        ],
        initialValves: [{ id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' }],
      }),
      0
    );
    const slow = stepPneumaticsSimulation(
      createInitialPneumaticsState({
        initialControlMode: 'DIRECT_S1_Y1',
        initialCylinders: [
          { id: '1A', label: '1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2', flowExtendPct: 25 },
        ],
        initialValves: [{ id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' }],
      }),
      0
    );

    const fastNext = stepPneumaticsSimulation({ ...fast, s1Pressed: true }, 200);
    const slowNext = stepPneumaticsSimulation({ ...slow, s1Pressed: true }, 200);
    expect(fastNext.cylinders[0].position).toBeGreaterThan(slowNext.cylinders[0].position);
  });

  it('detecta solenoide queimada em CONT como OL', () => {
    const s = createInitialPneumaticsState({
      initialControlMode: 'DIRECT_S1_Y1',
      initialFault: 'BURNED_SOLENOID',
      initialCylinders: [
        { id: '1A', label: '1A', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
      ],
      initialValves: [{ id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' }],
    });
    const m = performPneumaticsMeasurement(s, 'CONT', 'Y1');
    expect(m.display).toBe('OL');
    expect(m.quality).toBe('FAIL');
  });
});
