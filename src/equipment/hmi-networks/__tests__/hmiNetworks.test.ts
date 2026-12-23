import { describe, expect, it } from 'vitest';
import { INDUSTRIAL_LEVELS } from '../../../levels';
import { FOUNDATION_LEVELS } from '../../foundations/levels';
import { MOTORS_LEVELS } from '../../motors/levels';
import { PLC_LEVELS } from '../../plc/levels';
import { PNEUMATICS_LEVELS } from '../../pneumatics/levels';
import { SAFETY_LEVELS } from '../../safety/levels';
import { SENSOR_LEVELS } from '../../sensors/levels';
import { VFD_LEVELS } from '../../vfd/levels';
import { HMI_LEVELS } from '../levels';
import { makeBaseEthernetNodes, makeBaseRs485Nodes } from '../levels/helpers';
import { sameSubnet, validateNetwork } from '../solver';

describe('IHM & Redes Industriais — Registro e Integridade das 24 Fases', () => {
  it('possui exatamente 24 fases com ids e orders únicos de 0 a 23', () => {
    expect(HMI_LEVELS).toHaveLength(24);
    const ids = new Set(HMI_LEVELS.map((l) => l.id));
    const orders = HMI_LEVELS.map((l) => l.order);
    expect(ids.size).toBe(24);
    expect(new Set(orders).size).toBe(24);
    expect(orders).toEqual(Array.from({ length: 24 }, (_, idx) => idx));
  });

  it('mantém as outras 8 trilhas intactas sem regressão', () => {
    expect(FOUNDATION_LEVELS.length).toBeGreaterThan(0);
    expect(INDUSTRIAL_LEVELS).toHaveLength(29);
    expect(SENSOR_LEVELS).toHaveLength(21);
    expect(PLC_LEVELS).toHaveLength(32);
    expect(VFD_LEVELS).toHaveLength(32);
    expect(MOTORS_LEVELS).toHaveLength(24);
    expect(PNEUMATICS_LEVELS).toHaveLength(24);
    expect(SAFETY_LEVELS).toHaveLength(20);
  });
});

describe('HMI & Networks Solver — Ethernet Industrial', () => {
  it('valida sub-rede corretamente com máscara 255.255.255.0', () => {
    expect(sameSubnet('192.168.0.10', '192.168.0.20', '255.255.255.0')).toBe(true);
    expect(sameSubnet('192.168.0.10', '192.168.1.11', '255.255.255.0')).toBe(false);
  });

  it('detecta WRONG_SUBNET_IP e DUPLICATE_IP', () => {
    const wrongSub = makeBaseEthernetNodes().map((n) =>
      n.id === 'ihm' ? { ...n, ip: '192.168.1.11' } : n
    );
    const d1 = validateNetwork('ETHERNET', wrongSub, []);
    expect(d1.ethernetOk).toBe(false);
    expect(d1.issues.some((i) => i.code === 'WRONG_SUBNET_IP')).toBe(true);

    const dupIp = makeBaseEthernetNodes().map((n) =>
      n.id === 'ihm' ? { ...n, ip: '192.168.0.10' } : n
    );
    const d2 = validateNetwork('ETHERNET', dupIp, []);
    expect(d2.ethernetOk).toBe(false);
    expect(d2.issues.some((i) => i.code === 'DUPLICATE_IP')).toBe(true);
  });
});

describe('HMI & Networks Solver — RS-485 / Modbus RTU', () => {
  it('detecta DUPLICATE_SLAVE_ID, BAUDRATE_MISMATCH e MISSING_RS485_TERMINATOR', () => {
    const dupId = makeBaseRs485Nodes().map((n) =>
      n.id === 'vfd2' ? { ...n, slaveId: 1 } : n
    );
    const d1 = validateNetwork('RS485', dupId, []);
    expect(d1.rs485Ok).toBe(false);
    expect(d1.issues.some((i) => i.code === 'DUPLICATE_SLAVE_ID')).toBe(true);

    const badBaud = makeBaseRs485Nodes().map((n) =>
      n.id === 'vfd1' ? { ...n, baudRate: 9600 as const } : n
    );
    const d2 = validateNetwork('RS485', badBaud, []);
    expect(d2.rs485Ok).toBe(false);
    expect(d2.issues.some((i) => i.code === 'BAUDRATE_MISMATCH')).toBe(true);

    const noTerm = makeBaseRs485Nodes().map((n) =>
      n.id === 'vfd2' ? { ...n, terminator120Ohm: false } : n
    );
    const d3 = validateNetwork('RS485', noTerm, []);
    expect(d3.rs485Ok).toBe(false);
    expect(d3.issues.some((i) => i.code === 'MISSING_RS485_TERMINATOR')).toBe(true);
  });
});
