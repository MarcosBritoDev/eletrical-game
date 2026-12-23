import { describe, expect, it } from 'vitest';
import { INDUSTRIAL_LEVELS } from '../../../levels';
import { PLC_LEVELS } from '../../plc/levels';
import { EQUIPMENT_TRACKS } from '../../registry';
import { SENSOR_LEVELS } from '../../sensors/levels';
import { VFD_LEVELS } from '../../vfd/levels';
import {
  buildInitialProgress,
  computeFoundationScore,
  computeOhmCurrentA,
  computePowerCv,
  computePowerW,
  evaluateMatchPairs,
  evaluateSequenceOrder,
  moveSequenceItem,
} from '../evaluator';
import { FOUNDATION_LEVELS } from '../levels';

describe('Fundamentos Gerais — Registro e Integridade das 24 Fases', () => {
  it('está registrado como o primeiro item ativo com 24 fases em EQUIPMENT_TRACKS', () => {
    expect(EQUIPMENT_TRACKS[0].id).toBe('foundations');
    expect(EQUIPMENT_TRACKS[0].status).toBe('ACTIVE');
    expect(EQUIPMENT_TRACKS[0].badge).toBe('24 FASES');
    expect(EQUIPMENT_TRACKS[0].totalLevels).toBe(24);
  });

  it('possui exatamente 24 fases com ids e orders únicos de 0 a 23', () => {
    expect(FOUNDATION_LEVELS).toHaveLength(24);
    const ids = new Set(FOUNDATION_LEVELS.map((l) => l.id));
    const orders = FOUNDATION_LEVELS.map((l) => l.order);
    expect(ids.size).toBe(24);
    expect(new Set(orders).size).toBe(24);
    expect(orders).toEqual(Array.from({ length: 24 }, (_, idx) => idx));
  });

  it('todas as 24 fases geram estado inicial válido sem erro', () => {
    for (const lvl of FOUNDATION_LEVELS) {
      const progress = buildInitialProgress(lvl);
      expect(progress.mistakes).toBe(0);
    }
  });

  it('mantém as outras 4 trilhas (panel, sensors, plc, vfd) intactas sem regressão', () => {
    expect(INDUSTRIAL_LEVELS).toHaveLength(29);
    expect(new Set(INDUSTRIAL_LEVELS.map((l) => l.id)).size).toBe(29);

    expect(SENSOR_LEVELS).toHaveLength(21);
    expect(new Set(SENSOR_LEVELS.map((l) => l.id)).size).toBe(21);

    expect(PLC_LEVELS).toHaveLength(32);
    expect(new Set(PLC_LEVELS.map((l) => l.id)).size).toBe(32);

    expect(VFD_LEVELS).toHaveLength(32);
    expect(new Set(VFD_LEVELS.map((l) => l.id)).size).toBe(32);
  });
});

describe('Fundamentos Gerais — Avaliadores Puros', () => {
  it('calcula Lei de Ohm e Potência corretamente', () => {
    expect(computeOhmCurrentA(24, 12)).toBe(2);
    expect(computeOhmCurrentA(24, 0)).toBe(0);
    expect(computePowerW(220, 10)).toBe(2200);
    expect(computePowerCv(735.5)).toBeCloseTo(1, 2);
  });

  it('aplica penalidade de pontuação com piso mínimo de 40%', () => {
    expect(computeFoundationScore(1000, 0)).toBe(1000);
    expect(computeFoundationScore(1000, 2)).toBe(880);
    expect(computeFoundationScore(1000, 50)).toBe(400);
  });

  it('valida sequência NR-10 / LOTO e movimentação de itens', () => {
    const loto = FOUNDATION_LEVELS[11];
    expect(loto.challenge.kind).toBe('SEQUENCE_ORDER');
    if (loto.challenge.kind !== 'SEQUENCE_ORDER') return;

    const initial = buildInitialProgress(loto);
    expect(evaluateSequenceOrder(loto.challenge, initial).won).toBe(false);

    const moved = moveSequenceItem(['a', 'b', 'c'], 1, -1);
    expect(moved).toEqual(['b', 'a', 'c']);

    const solved = { ...initial, currentSequence: [...loto.challenge.correctOrder] };
    expect(evaluateSequenceOrder(loto.challenge, solved).won).toBe(true);
  });

  it('valida associação de pares (MATCH_PAIRS)', () => {
    const colors = FOUNDATION_LEVELS[9];
    expect(colors.challenge.kind).toBe('MATCH_PAIRS');
    if (colors.challenge.kind !== 'MATCH_PAIRS') return;

    const initial = buildInitialProgress(colors);
    expect(evaluateMatchPairs(colors.challenge, initial).won).toBe(false);

    const solved = { ...initial, matchedPairs: { ...colors.challenge.correctPairs } };
    expect(evaluateMatchPairs(colors.challenge, solved).won).toBe(true);
  });
});
