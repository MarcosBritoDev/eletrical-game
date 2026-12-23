import { describe, expect, it } from 'vitest';
import { INDUSTRIAL_LEVELS } from '../../../levels';
import { SENSOR_LEVELS } from '../../sensors/levels';
import { PLC_LEVELS } from '../levels';
import { branch, cmp, coil, counter, fTrig, inputBtnNc, inputBtnNo, nc, no, rTrig, rung, timer } from '../levels/helpers';
import {
  advancePlcScanStep,
  createInitialPlcState,
  detectDoubleCoils,
  stepPlcScan,
} from '../solver';

describe('CLP & Lógica Ladder — Registro e Integridade das 32 Fases', () => {
  it('possui exatamente 32 fases com ids e orders únicos de 0 a 31', () => {
    expect(PLC_LEVELS).toHaveLength(32);
    const ids = new Set(PLC_LEVELS.map((l) => l.id));
    const orders = PLC_LEVELS.map((l) => l.order);
    expect(ids.size).toBe(32);
    expect(new Set(orders).size).toBe(32);
    expect(orders).toEqual(Array.from({ length: 32 }, (_, idx) => idx));
  });

  it('todas as 32 fases inicializam e executam SCAN sem erro', () => {
    for (const lvl of PLC_LEVELS) {
      const state = createInitialPlcState({
        rungs: lvl.initialRungs,
        fieldInputs: lvl.fieldInputs,
        runMode: lvl.initialRunMode ?? 'RUN',
        faults: lvl.initialFaults ?? [],
      });
      const stepped = stepPlcScan(state, lvl.fieldInputs, 150);
      expect(stepped.scan.cycleCount).toBe(1);
    }
  });

  it('mantém Painel Elétrico (29) e Sensores (21) intactos sem regressão', () => {
    expect(INDUSTRIAL_LEVELS).toHaveLength(29);
    expect(new Set(INDUSTRIAL_LEVELS.map((l) => l.id)).size).toBe(29);
    expect(SENSOR_LEVELS).toHaveLength(21);
    expect(new Set(SENSOR_LEVELS.map((l) => l.id)).size).toBe(21);
  });
});

describe('CLP Engine — Ciclo SCAN, RUN/STOP e Lógica Básica', () => {
  it('em STOP lê I0.0 mas não executa rungs nem liga Q0.0', () => {
    const inputs = [inputBtnNo('I0.0', 'S1', 'Liga')];
    const rungs = [rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0'))];
    let state = createInitialPlcState({ rungs, fieldInputs: inputs, runMode: 'STOP' });
    state = { ...state, fieldPressed: { ...state.fieldPressed, 'I0.0': true } };
    state = stepPlcScan(state, inputs, 100);
    expect(state.inputs['I0.0']).toBe(true);
    expect(state.physicalOutputs['Q0.0']).toBe(false);

    state = stepPlcScan({ ...state, runMode: 'RUN' }, inputs, 100);
    expect(state.physicalOutputs['Q0.0']).toBe(true);
  });

  it('executa SCAN passo a passo: READ_INPUTS → EXEC_RUNG → WRITE_OUTPUTS', () => {
    const inputs = [inputBtnNo('I0.0', 'S1', 'Liga')];
    const rungs = [
      rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('M0.0')),
      rung('r2', [branch('b2', no('n2', 'M0.0'))], coil('Q0.0')),
    ];
    let s = createInitialPlcState({ rungs, fieldInputs: inputs, stepMode: true });
    s = { ...s, fieldPressed: { ...s.fieldPressed, 'I0.0': true } };

    s = advancePlcScanStep(s, inputs);
    expect(s.scan.phase).toBe('READ_INPUTS');
    expect(s.inputs['I0.0']).toBe(true);
    expect(s.physicalOutputs['Q0.0']).toBe(false);

    s = advancePlcScanStep(s, inputs);
    expect(s.scan.phase).toBe('EXEC_RUNG');
    expect(s.scan.activeRungIndex).toBe(0);
    expect(s.memories['M0.0']).toBe(true);

    s = advancePlcScanStep(s, inputs);
    expect(s.scan.phase).toBe('EXEC_RUNG');
    expect(s.scan.activeRungIndex).toBe(1);
    expect(s.outputImage['Q0.0']).toBe(true);

    s = advancePlcScanStep(s, inputs);
    expect(s.scan.phase).toBe('WRITE_OUTPUTS');
    expect(s.physicalOutputs['Q0.0']).toBe(true);

    s = advancePlcScanStep(s, inputs);
    expect(s.scan.phase).toBe('IDLE');
    expect(s.scan.cycleCount).toBe(1);
  });

  it('valida portas AND, OR e Selo em software', () => {
    const inputs = [inputBtnNo('I0.0', 'S1', 'A'), inputBtnNo('I0.1', 'S2', 'B')];

    // AND
    let andS = createInitialPlcState({
      rungs: [rung('r1', [branch('b1', no('n1', 'I0.0'), no('n2', 'I0.1'))], coil('Q0.0'))],
      fieldInputs: inputs,
    });
    andS = stepPlcScan({ ...andS, fieldPressed: { ...andS.fieldPressed, 'I0.0': true } }, inputs, 50);
    expect(andS.physicalOutputs['Q0.0']).toBe(false);
    andS = stepPlcScan({ ...andS, fieldPressed: { ...andS.fieldPressed, 'I0.0': true, 'I0.1': true } }, inputs, 50);
    expect(andS.physicalOutputs['Q0.0']).toBe(true);

    // OR
    let orS = createInitialPlcState({
      rungs: [rung('r1', [branch('b1', no('n1', 'I0.0')), branch('b2', no('n2', 'I0.1'))], coil('Q0.0'))],
      fieldInputs: inputs,
    });
    orS = stepPlcScan({ ...orS, fieldPressed: { ...orS.fieldPressed, 'I0.1': true } }, inputs, 50);
    expect(orS.physicalOutputs['Q0.0']).toBe(true);

    // Selo
    let sealS = createInitialPlcState({
      rungs: [
        rung(
          'r1',
          [branch('b1', no('n1', 'I0.0'), nc('n2', 'I0.1')), branch('b2', no('n3', 'Q0.0'), nc('n4', 'I0.1'))],
          coil('Q0.0')
        ),
      ],
      fieldInputs: inputs,
    });
    sealS = stepPlcScan({ ...sealS, fieldPressed: { ...sealS.fieldPressed, 'I0.0': true } }, inputs, 50);
    expect(sealS.physicalOutputs['Q0.0']).toBe(true);
    sealS = stepPlcScan({ ...sealS, fieldPressed: { ...sealS.fieldPressed, 'I0.0': false } }, inputs, 50);
    expect(sealS.physicalOutputs['Q0.0']).toBe(true);
    sealS = stepPlcScan({ ...sealS, fieldPressed: { ...sealS.fieldPressed, 'I0.1': true } }, inputs, 50);
    expect(sealS.physicalOutputs['Q0.0']).toBe(false);
  });
});

describe('CLP Engine — SET/RESET, Bordas, Temporizadores, Contadores e Defeitos', () => {
  it('SET/RESET respeita ordem de prioridade (última linha vence)', () => {
    const inputs = [inputBtnNo('I0.0', 'S1', 'SET'), inputBtnNo('I0.1', 'S0', 'RESET')];
    const rungs = [
      rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0', 'SET_COIL')),
      rung('r2', [branch('b2', no('n2', 'I0.1'))], coil('Q0.0', 'RESET_COIL')),
    ];
    let s = createInitialPlcState({ rungs, fieldInputs: inputs });
    s = stepPlcScan({ ...s, fieldPressed: { ...s.fieldPressed, 'I0.0': true, 'I0.1': true } }, inputs, 50);
    expect(s.physicalOutputs['Q0.0']).toBe(false);
  });

  it('R_TRIG e F_TRIG geram pulso único de 1 scan', () => {
    const inputs = [inputBtnNo('I0.0', 'S1', 'Pulso')];
    const rungs = [
      rung('r1', [branch('b1', rTrig('n1', 'I0.0'))], coil('Q0.0')),
      rung('r2', [branch('b2', fTrig('n2', 'I0.0'))], coil('Q0.1')),
    ];
    let s = createInitialPlcState({ rungs, fieldInputs: inputs });
    s = stepPlcScan({ ...s, fieldPressed: { ...s.fieldPressed, 'I0.0': true } }, inputs, 50);
    expect(s.physicalOutputs['Q0.0']).toBe(true);
    expect(s.physicalOutputs['Q0.1']).toBe(false);

    s = stepPlcScan(s, inputs, 50);
    expect(s.physicalOutputs['Q0.0']).toBe(false);

    s = stepPlcScan({ ...s, fieldPressed: { ...s.fieldPressed, 'I0.0': false } }, inputs, 50);
    expect(s.physicalOutputs['Q0.1']).toBe(true);
  });

  it('TON, TOF e TP executam temporização corretamente', () => {
    const inputs = [inputBtnNo('I0.0', 'S1', 'In')];

    // TON
    let ton = createInitialPlcState({
      rungs: [rung('r1', [branch('b1', no('n1', 'I0.0'))], timer('T1', 'TON', 1000))],
      fieldInputs: inputs,
    });
    ton = stepPlcScan({ ...ton, fieldPressed: { ...ton.fieldPressed, 'I0.0': true } }, inputs, 500);
    expect(ton.timers['T1'].q).toBe(false);
    ton = stepPlcScan(ton, inputs, 600);
    expect(ton.timers['T1'].q).toBe(true);

    // TOF
    let tof = createInitialPlcState({
      rungs: [rung('r1', [branch('b1', no('n1', 'I0.0'))], timer('T1', 'TOF', 1000))],
      fieldInputs: inputs,
    });
    tof = stepPlcScan({ ...tof, fieldPressed: { ...tof.fieldPressed, 'I0.0': true } }, inputs, 100);
    expect(tof.timers['T1'].q).toBe(true);
    tof = stepPlcScan({ ...tof, fieldPressed: { ...tof.fieldPressed, 'I0.0': false } }, inputs, 500);
    expect(tof.timers['T1'].q).toBe(true);
    tof = stepPlcScan(tof, inputs, 600);
    expect(tof.timers['T1'].q).toBe(false);

    // TP
    let tp = createInitialPlcState({
      rungs: [rung('r1', [branch('b1', no('n1', 'I0.0'))], timer('T1', 'TP', 1000))],
      fieldInputs: inputs,
    });
    tp = stepPlcScan({ ...tp, fieldPressed: { ...tp.fieldPressed, 'I0.0': true } }, inputs, 200);
    expect(tp.timers['T1'].q).toBe(true);
    tp = stepPlcScan({ ...tp, fieldPressed: { ...tp.fieldPressed, 'I0.0': false } }, inputs, 500);
    expect(tp.timers['T1'].q).toBe(true);
    tp = stepPlcScan(tp, inputs, 400);
    expect(tp.timers['T1'].q).toBe(false);
  });

  it('CTU, CTUD e CMP avaliam contagem e comparadores', () => {
    const inputs = [
      inputBtnNo('I0.0', 'B1', 'CU'),
      inputBtnNo('I0.1', 'B2', 'CD'),
      inputBtnNo('I0.2', 'S0', 'R'),
    ];
    const rungs = [
      rung('r1', [branch('b1', no('n1', 'I0.0'))], counter('C1', 'CTUD', 2, { countDownAddress: 'I0.1', resetAddress: 'I0.2' })),
      rung('r2', [branch('b2', cmp('n2', 'C1', '>=', 2))], coil('Q0.0')),
      rung('r3', [branch('b3', cmp('n3', 'C1', '==', 0))], coil('Q0.1')),
    ];
    let s = createInitialPlcState({ rungs, fieldInputs: inputs });
    s = stepPlcScan(s, inputs, 50);
    expect(s.counters['C1'].cv).toBe(0);
    expect(s.physicalOutputs['Q0.1']).toBe(true);

    // +1
    s = stepPlcScan({ ...s, fieldPressed: { ...s.fieldPressed, 'I0.0': true } }, inputs, 50);
    s = stepPlcScan({ ...s, fieldPressed: { ...s.fieldPressed, 'I0.0': false } }, inputs, 50);
    expect(s.counters['C1'].cv).toBe(1);

    // +1 -> CV=2
    s = stepPlcScan({ ...s, fieldPressed: { ...s.fieldPressed, 'I0.0': true } }, inputs, 50);
    expect(s.counters['C1'].cv).toBe(2);
    expect(s.physicalOutputs['Q0.0']).toBe(true);

    // -1 -> CV=1
    s = stepPlcScan({ ...s, fieldPressed: { ...s.fieldPressed, 'I0.0': false, 'I0.1': true } }, inputs, 50);
    expect(s.counters['C1'].cv).toBe(1);
    expect(s.physicalOutputs['Q0.0']).toBe(false);

    // Reset -> CV=0
    s = stepPlcScan({ ...s, fieldPressed: { ...s.fieldPressed, 'I0.1': false, 'I0.2': true } }, inputs, 50);
    expect(s.counters['C1'].cv).toBe(0);
    expect(s.physicalOutputs['Q0.1']).toBe(true);
  });

  it('detecta DOUBLE_COIL e simula DEAD_INPUT, DEAD_OUTPUT, STUCK_BIT e INVERTED_FIELD_NC', () => {
    const doubleRungs = [
      rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0')),
      rung('r2', [branch('b2', no('n2', 'I0.1'))], coil('Q0.0')),
    ];
    expect(detectDoubleCoils(doubleRungs)).toEqual(['Q0.0']);

    const ncInput = [inputBtnNc('I0.1', 'S0', 'Parada NF')];
    const inverted = createInitialPlcState({
      rungs: [rung('r1', [branch('b1', no('n1', 'I0.1'))], coil('Q0.0'))],
      fieldInputs: ncInput,
      faults: [{ id: 'f1', kind: 'INVERTED_FIELD_NC', target: 'I0.1' }],
    });
    expect(inverted.inputs['I0.1']).toBe(false);

    const deadIn = stepPlcScan(
      {
        ...createInitialPlcState({
          rungs: [rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0'))],
          fieldInputs: [inputBtnNo('I0.0', 'S1', 'Liga')],
          faults: [{ id: 'f2', kind: 'DEAD_INPUT', target: 'I0.0' }],
        }),
        fieldPressed: { 'I0.0': true, 'I0.1': false, 'I0.2': false, 'I0.3': false, 'I0.4': false, 'I0.5': false },
      },
      [inputBtnNo('I0.0', 'S1', 'Liga')],
      50
    );
    expect(deadIn.inputs['I0.0']).toBe(false);

    const deadOut = stepPlcScan(
      {
        ...createInitialPlcState({
          rungs: [rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0'))],
          fieldInputs: [inputBtnNo('I0.0', 'S1', 'Liga')],
          faults: [{ id: 'f3', kind: 'DEAD_OUTPUT', target: 'Q0.0' }],
        }),
        fieldPressed: { 'I0.0': true, 'I0.1': false, 'I0.2': false, 'I0.3': false, 'I0.4': false, 'I0.5': false },
      },
      [inputBtnNo('I0.0', 'S1', 'Liga')],
      50
    );
    expect(deadOut.outputImage['Q0.0']).toBe(true);
    expect(deadOut.physicalOutputs['Q0.0']).toBe(false);

    const stuck = stepPlcScan(
      createInitialPlcState({
        rungs: [rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0'))],
        fieldInputs: [inputBtnNo('I0.0', 'S1', 'Liga')],
        faults: [{ id: 'f4', kind: 'STUCK_BIT', target: 'Q0.0' }],
      }),
      [inputBtnNo('I0.0', 'S1', 'Liga')],
      50
    );
    expect(stuck.outputImage['Q0.0']).toBe(false);
    expect(stuck.physicalOutputs['Q0.0']).toBe(true);
  });
});
