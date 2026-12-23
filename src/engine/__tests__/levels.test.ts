import { describe, expect, it } from 'vitest';
import { INDUSTRIAL_LEVELS, type UIState } from '../../levels';
import { stepSimulation } from '../simulator';
import type { IecSimulationState } from '../types';

function makeInitialUiState(): UIState {
  return {
    toolMode: 'connect',
    multimeterMode: 'OFF',
    probeRed: null,
    probeBlack: null,
    lastVoltageReading: null,
    lastContinuityReading: null,
    replacedComponents: [],
    sealHoldMs: 0,
    pendingFrom: null,
    tutorialStepIndex: 0,
  };
}

describe('Integridade de INDUSTRIAL_LEVELS', () => {
  it('possui 12 fases no Módulo 1 e preserva os Módulos 2, 3 e 4', () => {
    const mod1 = INDUSTRIAL_LEVELS.filter((lvl) => lvl.module === 1);
    const mod2 = INDUSTRIAL_LEVELS.filter((lvl) => lvl.module === 2);
    const mod3 = INDUSTRIAL_LEVELS.filter((lvl) => lvl.module === 3);
    const mod4 = INDUSTRIAL_LEVELS.filter((lvl) => lvl.module === 4);

    expect(mod1).toHaveLength(12);
    expect(mod2).toHaveLength(3);
    expect(mod3).toHaveLength(6);
    expect(mod4).toHaveLength(8);
    expect(INDUSTRIAL_LEVELS).toHaveLength(29);
  });

  it('possui IDs e orders únicos sem conflitos', () => {
    const ids = new Set<string>();
    const orders = INDUSTRIAL_LEVELS.map((lvl) => lvl.order);

    for (const lvl of INDUSTRIAL_LEVELS) {
      expect(ids.has(lvl.id)).toBe(false);
      ids.add(lvl.id);
    }

    expect(new Set(orders).size).toBe(INDUSTRIAL_LEVELS.length);
  });

  it('carrega, simula um tick e avalia winCondition e tutorialSteps sem erros', () => {
    const ui = makeInitialUiState();

    for (const lvl of INDUSTRIAL_LEVELS) {
      const initialState: IecSimulationState = {
        components: lvl.components.map((c) =>
          c.kind === 'MOTOR'
            ? {
                ...c,
                connectedPhases: {
                  U: [...c.connectedPhases.U],
                  V: [...c.connectedPhases.V],
                  W: [...c.connectedPhases.W],
                },
              }
            : { ...c }
        ),
        wires: lvl.initialWires.map((w) => ({ ...w })),
        shortCircuit: null,
        simTimeMs: 0,
        tickCount: 0,
      };

      const nextState = stepSimulation(initialState, 50);
      expect(nextState.tickCount).toBe(1);

      const result = lvl.winCondition(nextState, ui);
      expect(typeof result.won).toBe('boolean');

      for (const step of lvl.tutorialSteps ?? []) {
        expect(typeof step.validate(nextState, ui)).toBe('boolean');
      }
    }
  });
});
