import { describe, expect, it } from 'vitest';
import { INDUSTRIAL_LEVELS } from '../../../levels';
import { PLC_LEVELS } from '../../plc/levels';
import { SENSOR_LEVELS } from '../../sensors/levels';
import { VFD_LEVELS } from '../levels';
import {
  calculateMotorRpm,
  createInitialVfdState,
  resetVfdFault,
  scaleAi1ToHz,
  scaleAi2ToHz,
  stepVfdSimulation,
} from '../solver';

describe('Inversor de Frequência (VFD) — Registro e Integridade das 32 Fases', () => {
  it('possui exatamente 32 fases com ids e orders únicos de 0 a 31', () => {
    expect(VFD_LEVELS).toHaveLength(32);
    const ids = new Set(VFD_LEVELS.map((l) => l.id));
    const orders = VFD_LEVELS.map((l) => l.order);
    expect(ids.size).toBe(32);
    expect(new Set(orders).size).toBe(32);
    expect(orders).toEqual(Array.from({ length: 32 }, (_, idx) => idx));
  });

  it('todas as 32 fases inicializam e executam tick sem erro', () => {
    for (const lvl of VFD_LEVELS) {
      const state = createInitialVfdState({
        params: lvl.initialParams,
        env: lvl.initialEnv,
        di: lvl.initialDi,
        ai: lvl.initialAi,
        ihmRunning: lvl.initialIhmRunning,
        relayMode: lvl.initialRelayMode,
        initialFault: lvl.initialFault,
        initialMotorTempC: lvl.initialMotorTempC,
      });
      const next = stepVfdSimulation(state, 150);
      expect(next.simTimeMs).toBe(150);
    }
  });

  it('mantém Painel (29), Sensores (21) e CLP (32) intactos sem regressão', () => {
    expect(INDUSTRIAL_LEVELS).toHaveLength(29);
    expect(new Set(INDUSTRIAL_LEVELS.map((l) => l.id)).size).toBe(29);

    expect(SENSOR_LEVELS).toHaveLength(21);
    expect(new Set(SENSOR_LEVELS.map((l) => l.id)).size).toBe(21);

    expect(PLC_LEVELS).toHaveLength(32);
    expect(new Set(PLC_LEVELS.map((l) => l.id)).size).toBe(32);
  });
});

describe('VFD Solver — RPM e Escalonamento Analógico Linear', () => {
  it('calcula RPM proporcional à frequência com escorregamento', () => {
    expect(calculateMotorRpm(0, 4, 0.03)).toBe(0);
    expect(calculateMotorRpm(60, 4, 0.03)).toBe(1746);
    expect(calculateMotorRpm(30, 4, 0.03)).toBe(873);
  });

  it('escala AI1 (0–10 V) linearmente entre P133 e P134', () => {
    expect(scaleAi1ToHz(0, 0, 60)).toBe(0);
    expect(scaleAi1ToHz(5, 0, 60)).toBe(30);
    expect(scaleAi1ToHz(10, 0, 60)).toBe(60);
    expect(scaleAi1ToHz(5, 20, 60)).toBe(40);
  });

  it('escala AI2 (4–20 mA) linearmente entre P133 e P134', () => {
    expect(scaleAi2ToHz(4, 0, 60)).toBe(0);
    expect(scaleAi2ToHz(12, 0, 60)).toBe(30);
    expect(scaleAi2ToHz(20, 0, 60)).toBe(60);
    expect(scaleAi2ToHz(12, 25, 60)).toBe(42.5);
  });
});

describe('VFD Solver — Disparo e Reset de Falhas OC, OV e OL', () => {
  it('dispara OC com P100 curto demais e só permite RESET após corrigir P100', () => {
    let s = createInitialVfdState({
      params: { P001: 60, P100: 0.5, P220: 'LOCAL_IHM' },
      env: { inertiaFactor: 1.5, loadFactor: 1.2 },
      ihmRunning: true,
    });
    for (let i = 0; i < 6; i++) {
      s = stepVfdSimulation(s, 100);
    }
    expect(s.activeFault).toBe('OC');

    // Tentativa de reset sem corrigir P100 deve ser recusada
    const refused = resetVfdFault(s);
    expect(refused.resetOk).toBe(false);
    expect(refused.state.activeFault).toBe('OC');

    // Após aumentar P100, RESET é aceito
    const fixed = resetVfdFault({
      ...s,
      params: { ...s.params, P100: 5.0 },
    });
    expect(fixed.resetOk).toBe(true);
    expect(fixed.state.activeFault).toBeNull();
  });

  it('dispara OV na desaceleração brusca com alta inércia e permite RESET após aumentar P101', () => {
    let s = createInitialVfdState({
      params: { P001: 60, P100: 3.0, P101: 0.5, P220: 'LOCAL_IHM' },
      env: { inertiaFactor: 2.6 },
      ihmRunning: true,
    });
    // Acelera até próximo de 60 Hz
    for (let i = 0; i < 35; i++) {
      s = stepVfdSimulation(s, 150);
    }
    expect(s.outputFreqHz).toBeGreaterThan(40);
    expect(s.activeFault).toBeNull();

    // Comanda parada brusca com P101 = 0.5s
    s = { ...s, ihmRunning: false };
    s = stepVfdSimulation(s, 150);
    expect(s.activeFault).toBe('OV');

    // RESET recusado com P101 = 0.5s
    expect(resetVfdFault(s).resetOk).toBe(false);

    // RESET aceito com P101 = 8.0s
    const fixed = resetVfdFault({
      ...s,
      params: { ...s.params, P101: 8.0 },
    });
    expect(fixed.resetOk).toBe(true);
    expect(fixed.state.activeFault).toBeNull();
  });

  it('dispara OL quando P401 está abaixo da corrente real do motor e aceita RESET após ajuste', () => {
    let s = createInitialVfdState({
      params: { P001: 60, P100: 4.0, P401: 3.0, P220: 'LOCAL_IHM' },
      env: { motorPlate: { nominalCurrentA: 8.5, nominalVoltageV: 380, nominalFreqHz: 60 }, loadFactor: 1.0 },
      ihmRunning: true,
    });
    for (let i = 0; i < 40; i++) {
      s = stepVfdSimulation(s, 150);
      if (s.activeFault === 'OL') {
        break;
      }
    }
    expect(s.activeFault).toBe('OL');

    expect(resetVfdFault(s).resetOk).toBe(false);

    const fixed = resetVfdFault({
      ...s,
      params: { ...s.params, P401: 8.5 },
    });
    expect(fixed.resetOk).toBe(true);
    expect(fixed.state.activeFault).toBeNull();
  });
});
