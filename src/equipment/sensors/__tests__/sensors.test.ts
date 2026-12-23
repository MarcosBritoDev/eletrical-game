import { describe, expect, it } from 'vitest';
import { INDUSTRIAL_LEVELS } from '../../../levels';
import { SENSOR_LEVELS } from '../levels';
import {
  measureSensorVdc,
  sensorDetectsTarget,
  stepSensorSimulation,
} from '../solver';
import {
  type LampComponent,
  type ProximitySensorComponent,
  type RelayInterfaceComponent,
  type SensorSimulationState,
} from '../types';

describe('Sensores de Campo (24 Vcc) — Registro e Fases', () => {
  it('possui exatamente 21 fases com ids e orders únicos de 0 a 20', () => {
    expect(SENSOR_LEVELS).toHaveLength(21);
    const ids = new Set(SENSOR_LEVELS.map((lvl) => lvl.id));
    const orders = SENSOR_LEVELS.map((lvl) => lvl.order);
    expect(ids.size).toBe(21);
    expect(new Set(orders).size).toBe(21);
    expect(orders).toEqual(Array.from({ length: 21 }, (_, idx) => idx));
  });

  it('todas as 21 fases de sensores carregam e simulam sem erro', () => {
    for (const lvl of SENSOR_LEVELS) {
      const targetDistance = lvl.initialTargetDistance ?? (lvl.initialTargetNear ? 'NEAR' : 'FAR');
      const state: SensorSimulationState = {
        components: lvl.components.map((c) => ({ ...c })),
        wires: lvl.initialWires.map((w) => ({ ...w })),
        targetMaterial: lvl.initialTargetMaterial ?? 'NONE',
        targetDistance,
        targetNear: targetDistance === 'NEAR',
        acSupplyOn: lvl.initialAcSupplyOn ?? true,
        shortCircuit: false,
        shortMessage: '',
        simTimeMs: 0,
        potentials: {},
      };
      const stepped = stepSensorSimulation(state, 100);
      expect(stepped.components.length).toBe(lvl.components.length);
      expect(stepped.shortCircuit).toBe(false);
    }
  });

  it('mantém as fases de Painel Elétrico intactas', () => {
    expect(INDUSTRIAL_LEVELS.length).toBeGreaterThan(0);
    const ids = new Set(INDUSTRIAL_LEVELS.map((lvl) => lvl.id));
    expect(ids.size).toBe(INDUSTRIAL_LEVELS.length);
  });
});

describe('Sensores de Campo — Física de Detecção e Distância', () => {
  it('valida detecção para METAL, PLASTIC, LIQUID e NONE', () => {
    expect(sensorDetectsTarget('INDUCTIVE', 'METAL', true)).toBe(true);
    expect(sensorDetectsTarget('CAPACITIVE', 'METAL', true)).toBe(true);
    expect(sensorDetectsTarget('PHOTO_DIFFUSE', 'METAL', true)).toBe(true);
    expect(sensorDetectsTarget('PHOTO_BARRIER_RX', 'METAL', true)).toBe(true);

    expect(sensorDetectsTarget('INDUCTIVE', 'PLASTIC', true)).toBe(false);
    expect(sensorDetectsTarget('CAPACITIVE', 'PLASTIC', true)).toBe(true);
    expect(sensorDetectsTarget('PHOTO_DIFFUSE', 'PLASTIC', true)).toBe(true);
    expect(sensorDetectsTarget('PHOTO_BARRIER_RX', 'PLASTIC', true)).toBe(true);

    expect(sensorDetectsTarget('INDUCTIVE', 'LIQUID', true)).toBe(false);
    expect(sensorDetectsTarget('CAPACITIVE', 'LIQUID', true)).toBe(true);
    expect(sensorDetectsTarget('PHOTO_BARRIER_RX', 'LIQUID', true)).toBe(true);

    expect(sensorDetectsTarget('INDUCTIVE', 'NONE', true)).toBe(false);
    expect(sensorDetectsTarget('CAPACITIVE', 'METAL', false)).toBe(false);
  });

  it('distância FAR não ativa INDUCTIVE; NEAR ativa (s02-distancia-atuacao)', () => {
    const distLevel = SENSOR_LEVELS.find((l) => l.id === 's02-distancia-atuacao');
    expect(distLevel).toBeDefined();
    const farSim = stepSensorSimulation({
      components: distLevel!.components.map((c) => ({ ...c })),
      wires: distLevel!.initialWires.map((w) => ({ ...w })),
      targetMaterial: 'METAL',
      targetDistance: 'FAR',
      targetNear: false,
      acSupplyOn: true,
      shortCircuit: false,
      shortMessage: '',
      simTimeMs: 0,
      potentials: {},
    });
    expect((farSim.components.find((c) => c.id === 'B1') as ProximitySensorComponent).detecting).toBe(false);
    expect((farSim.components.find((c) => c.id === 'H1') as LampComponent).lit).toBe(false);

    const nearSim = stepSensorSimulation({ ...farSim, targetDistance: 'NEAR', targetNear: true }, 100);
    expect((nearSim.components.find((c) => c.id === 'B1') as ProximitySensorComponent).detecting).toBe(true);
    expect((nearSim.components.find((c) => c.id === 'H1') as LampComponent).lit).toBe(true);
  });

  it('s04-na-vs-nf-sensor inverte H1 (NA) e H2 (NF) ao aproximar METAL', () => {
    const level = SENSOR_LEVELS.find((l) => l.id === 's04-na-vs-nf-sensor');
    expect(level).toBeDefined();
    const idleSim = stepSensorSimulation({
      components: level!.components.map((c) => ({ ...c })),
      wires: level!.initialWires.map((w) => ({ ...w })),
      targetMaterial: 'NONE',
      targetDistance: 'FAR',
      targetNear: false,
      acSupplyOn: true,
      shortCircuit: false,
      shortMessage: '',
      simTimeMs: 0,
      potentials: {},
    });
    expect((idleSim.components.find((c) => c.id === 'H1') as LampComponent).lit).toBe(false);
    expect((idleSim.components.find((c) => c.id === 'H2') as LampComponent).lit).toBe(true);

    const activeSim = stepSensorSimulation(
      { ...idleSim, targetMaterial: 'METAL', targetDistance: 'NEAR', targetNear: true },
      100
    );
    expect((activeSim.components.find((c) => c.id === 'H1') as LampComponent).lit).toBe(true);
    expect((activeSim.components.find((c) => c.id === 'H2') as LampComponent).lit).toBe(false);
  });
});

describe('Sensores de Campo — Polaridade PNP vs NPN', () => {
  const baseComponents = (polarity: 'PNP' | 'NPN') => [
    {
      id: 'PS1',
      kind: 'DC_POWER_SOURCE' as const,
      label: 'PS1',
      x: 0,
      y: 0,
      acPresent: false,
      outputOk: false,
    },
    {
      id: 'B1',
      kind: 'PROXIMITY_SENSOR' as const,
      label: 'B1',
      subtype: 'INDUCTIVE' as const,
      polarity,
      wiresCount: 3 as const,
      x: 0,
      y: 0,
      powered: false,
      detecting: false,
      outputActive: false,
    },
    {
      id: 'KA1',
      kind: 'RELAY_INTERFACE' as const,
      label: 'KA1',
      x: 0,
      y: 0,
      energized: false,
    },
  ];

  it('PNP envia +24V em BK e atraca KA1 com A2 em 0V', () => {
    const sim = stepSensorSimulation({
      components: baseComponents('PNP'),
      wires: [
        { id: 'ac1', from: { componentId: 'AC_BUS', terminal: 'L1' }, to: { componentId: 'PS1', terminal: 'L1' }, colorHex: '#ef4444' },
        { id: 'ac2', from: { componentId: 'AC_BUS', terminal: 'N' }, to: { componentId: 'PS1', terminal: 'N' }, colorHex: '#64748b' },
        { id: 'bn', from: { componentId: 'PS1', terminal: '+24V' }, to: { componentId: 'B1', terminal: 'BN' }, colorHex: '#92400e' },
        { id: 'bu', from: { componentId: 'PS1', terminal: '0V' }, to: { componentId: 'B1', terminal: 'BU' }, colorHex: '#2563eb' },
        { id: 'bk', from: { componentId: 'B1', terminal: 'BK' }, to: { componentId: 'KA1', terminal: 'A1' }, colorHex: '#18181b' },
        { id: 'ret', from: { componentId: 'KA1', terminal: 'A2' }, to: { componentId: 'PS1', terminal: '0V' }, colorHex: '#2563eb' },
      ],
      targetMaterial: 'METAL',
      targetDistance: 'NEAR',
      targetNear: true,
      acSupplyOn: true,
      shortCircuit: false,
      shortMessage: '',
      simTimeMs: 0,
      potentials: {},
    });

    const b1 = sim.components.find((c) => c.id === 'B1') as ProximitySensorComponent;
    const ka1 = sim.components.find((c) => c.id === 'KA1') as RelayInterfaceComponent;
    expect(b1.detecting).toBe(true);
    expect(ka1.energized).toBe(true);
    expect(measureSensorVdc(sim, { componentId: 'B1', terminal: 'BK' }, { componentId: 'PS1', terminal: '0V' })).toBe(24);
  });

  it('NPN envia 0V em BK e atraca KA1 com A1 em +24V', () => {
    const sim = stepSensorSimulation({
      components: baseComponents('NPN'),
      wires: [
        { id: 'ac1', from: { componentId: 'AC_BUS', terminal: 'L1' }, to: { componentId: 'PS1', terminal: 'L1' }, colorHex: '#ef4444' },
        { id: 'ac2', from: { componentId: 'AC_BUS', terminal: 'N' }, to: { componentId: 'PS1', terminal: 'N' }, colorHex: '#64748b' },
        { id: 'bn', from: { componentId: 'PS1', terminal: '+24V' }, to: { componentId: 'B1', terminal: 'BN' }, colorHex: '#92400e' },
        { id: 'bu', from: { componentId: 'PS1', terminal: '0V' }, to: { componentId: 'B1', terminal: 'BU' }, colorHex: '#2563eb' },
        { id: 'a1', from: { componentId: 'PS1', terminal: '+24V' }, to: { componentId: 'KA1', terminal: 'A1' }, colorHex: '#92400e' },
        { id: 'bk', from: { componentId: 'B1', terminal: 'BK' }, to: { componentId: 'KA1', terminal: 'A2' }, colorHex: '#18181b' },
      ],
      targetMaterial: 'METAL',
      targetDistance: 'NEAR',
      targetNear: true,
      acSupplyOn: true,
      shortCircuit: false,
      shortMessage: '',
      simTimeMs: 0,
      potentials: {},
    });

    const ka1 = sim.components.find((c) => c.id === 'KA1') as RelayInterfaceComponent;
    expect(ka1.energized).toBe(true);
    expect(measureSensorVdc(sim, { componentId: 'B1', terminal: 'BK' }, { componentId: 'PS1', terminal: '+24V' })).toBe(-24);
  });
});
