import { describe, expect, it } from 'vitest';
import { INDUSTRIAL_LEVELS } from '../../../levels';
import { FOUNDATION_LEVELS } from '../../foundations/levels';
import { MOTORS_LEVELS } from '../../motors/levels';
import { PLC_LEVELS } from '../../plc/levels';
import { PNEUMATICS_LEVELS } from '../../pneumatics/levels';
import { SENSOR_LEVELS } from '../../sensors/levels';
import { VFD_LEVELS } from '../../vfd/levels';
import { SAFETY_LEVELS } from '../levels';
import {
  createInitialSafetyState,
  evaluateSafetyState,
  performSafetyMeasurement,
} from '../solver';

describe('Segurança de Máquinas NR-12 — Registro e Integridade das 20 Fases', () => {
  it('possui exatamente 20 fases com ids e orders únicos de 0 a 19', () => {
    expect(SAFETY_LEVELS).toHaveLength(20);
    const ids = new Set(SAFETY_LEVELS.map((l) => l.id));
    const orders = SAFETY_LEVELS.map((l) => l.order);
    expect(ids.size).toBe(20);
    expect(new Set(orders).size).toBe(20);
    expect(orders).toEqual(Array.from({ length: 20 }, (_, idx) => idx));
  });

  it('mantém trilhas existentes intactas sem regressão', () => {
    expect(FOUNDATION_LEVELS.length).toBeGreaterThan(0);
    expect(INDUSTRIAL_LEVELS).toHaveLength(29);
    expect(SENSOR_LEVELS).toHaveLength(21);
    expect(PLC_LEVELS).toHaveLength(32);
    expect(VFD_LEVELS).toHaveLength(32);
    expect(MOTORS_LEVELS).toHaveLength(24);
    expect(PNEUMATICS_LEVELS).toHaveLength(24);
  });
});

describe('Safety Solver — Relé SR1, Reset Monitorado e Falhas', () => {
  it('arma SR1 apenas na borda de descida (pulsar e soltar S_RESET)', () => {
    let s = createInitialSafetyState({});
    expect(s.leds.ch1).toBe(true);
    expect(s.leds.ch2).toBe(true);
    expect(s.leds.out).toBe(false);

    // Pressionar e manter não fecha OUT ainda
    s = evaluateSafetyState({ ...s, resetPressed: true });
    expect(s.leds.out).toBe(false);
    expect(s.resetArmedWaitRelease).toBe(true);

    // Soltar fecha OUT
    s = evaluateSafetyState({ ...s, resetPressed: false });
    expect(s.leds.out).toBe(true);
    expect(s.motorRunning).toBe(true);
  });

  it('bloqueia SR1 com ERR em canal aberto (SINGLE_CHANNEL_OPEN)', () => {
    let s = createInitialSafetyState({ initialFault: 'SINGLE_CHANNEL_OPEN' });
    expect(s.leds.ch1).toBe(true);
    expect(s.leds.ch2).toBe(false);
    expect(s.leds.err).toBe(true);
    expect(s.leds.out).toBe(false);

    const m = performSafetyMeasurement(s, 'VDC', 'S22');
    expect(m.display).toBe('0.0 V');
    expect(m.quality).toBe('FAIL');

    // Tentar resetar não arma
    s = evaluateSafetyState({ ...s, resetPressed: true });
    s = evaluateSafetyState({ ...s, resetPressed: false });
    expect(s.leds.out).toBe(false);
  });

  it('bloqueia SR1 quando botão S_RESET está travado fechado (STUCK_RESET_BUTTON)', () => {
    const s = createInitialSafetyState({ initialFault: 'STUCK_RESET_BUTTON' });
    expect(s.leds.ch1).toBe(true);
    expect(s.leds.ch2).toBe(true);
    expect(s.leds.err).toBe(true);
    expect(s.leds.out).toBe(false);

    const m = performSafetyMeasurement(s, 'VDC', 'S34');
    expect(m.quality).toBe('FAIL');
  });

  it('bloqueia rearme via EDM quando K1 está colado (WELDED_CONTACTOR)', () => {
    let s = createInitialSafetyState({ initialFault: 'WELDED_CONTACTOR', requireEdm: true });
    expect(s.leds.err).toBe(true);
    expect(s.leds.out).toBe(false);
    expect(s.motorRunning).toBe(true);

    const edm = performSafetyMeasurement(s, 'CONT', 'EDM');
    expect(edm.display).toBe('OL');
    expect(edm.quality).toBe('FAIL');

    s = evaluateSafetyState({ ...s, resetPressed: true });
    s = evaluateSafetyState({ ...s, resetPressed: false });
    expect(s.leds.out).toBe(false);
  });
});
