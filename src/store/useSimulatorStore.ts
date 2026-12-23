import { create } from 'zustand';
import {
  SIMULATION_TICK_MS,
  stepSimulation,
  type SimulationState,
  type Wire,
  type WireColor,
} from '../engine';
import {
  getLegacyLevelById as getLevelById,
  LEGACY_LEVELS as LEVELS,
} from '../levels/legacy';
import type { LegacyLevelDefinition as LevelDefinition } from '../levels/legacyTypes';

export type ActiveTool = 'wire' | 'erase' | 'multimeter';
export type MultimeterMode = 'voltage' | 'continuity' | 'current';

interface MultimeterState {
  open: boolean;
  mode: MultimeterMode;
  probeA: string | null;
  probeB: string | null;
  clampWireId: string | null;
  nextProbe: 'A' | 'B';
}

interface SimulatorStore {
  currentLevelId: string;
  sim: SimulationState;
  tool: ActiveTool;
  selectedWireColor: WireColor;
  pendingTerminalId: string | null;
  multimeter: MultimeterState;
  latchHoldMs: number;
  levelCompleted: boolean;
  showSuccessModal: boolean;
  showHints: boolean;
  showEnergizedFlow: boolean;
  replacedCount: number;
  hoveredTerminalId: string | null;
  hoveredWireId: string | null;

  // Actions
  tick: () => void;
  loadLevel: (levelId: string) => void;
  resetLevel: () => void;
  setTool: (tool: ActiveTool) => void;
  setWireColor: (color: WireColor) => void;
  toggleBreaker: (id: string) => void;
  resetThermalRelay: (id: string) => void;
  setThermalSetting: (id: string, amps: number) => void;
  setMotorLoad: (id: string, loadFactor: number) => void;
  setButtonPressed: (id: string, pressed: boolean) => void;
  replaceComponent: (id: string) => void;
  handleTerminalClick: (terminalId: string) => void;
  handleWireClick: (wireId: string) => void;
  toggleMultimeter: () => void;
  setMultimeterMode: (mode: MultimeterMode) => void;
  clearProbes: () => void;
  setShowHints: (show: boolean) => void;
  setShowSuccessModal: (show: boolean) => void;
  toggleEnergizedFlow: () => void;
  setHoveredTerminal: (id: string | null) => void;
  setHoveredWire: (id: string | null) => void;
  getCurrentLevel: () => LevelDefinition;
}

function buildInitialSim(level: LevelDefinition): SimulationState {
  const { components, wires } = level.createInitialState();
  const initial: SimulationState = {
    components,
    wires,
    nodePotentials: {},
    wireStates: {},
    shortCircuit: null,
    lastEvent: {
      type: 'info',
      message: `Fase ${level.number} carregada: ${level.title}`,
      timestamp: 0,
    },
    tickCount: 0,
    simTimeMs: 0,
    voltageSpec: {
      lineToLine: 380,
      lineToNeutral: 220,
      coilVoltage: 220,
    },
  };
  return stepSimulation(initial, 0);
}

const initialLevel = LEVELS[0];

export const useSimulatorStore = create<SimulatorStore>((set, get) => ({
  currentLevelId: initialLevel.id,
  sim: buildInitialSim(initialLevel),
  tool: 'wire',
  selectedWireColor: 'CMD',
  pendingTerminalId: null,
  multimeter: {
    open: false,
    mode: 'voltage',
    probeA: null,
    probeB: null,
    clampWireId: null,
    nextProbe: 'A',
  },
  latchHoldMs: 0,
  levelCompleted: false,
  showSuccessModal: false,
  showHints: false,
  showEnergizedFlow: true,
  replacedCount: 0,
  hoveredTerminalId: null,
  hoveredWireId: null,

  getCurrentLevel: () => getLevelById(get().currentLevelId),

  tick: () => {
    const state = get();
    const nextSim = stepSimulation(state.sim, SIMULATION_TICK_MS);
    const level = getLevelById(state.currentLevelId);

    const k1 = nextSim.components.find((c) => c.id === 'K1');
    const s1 = nextSim.components.find((c) => c.id === 'S1');
    const m1 = nextSim.components.find((c) => c.id === 'M1');

    const isLatchedAndRunning =
      k1?.type === 'contactor' &&
      k1.energized &&
      s1?.type === 'button' &&
      !s1.pressed &&
      m1?.type === 'motor' &&
      m1.status === 'forward';

    const nextLatchHoldMs = isLatchedAndRunning
      ? Math.min(state.latchHoldMs + SIMULATION_TICK_MS, 10000)
      : 0;

    const allDone = level.objectives.every((obj) =>
      obj.check(nextSim, nextLatchHoldMs)
    );

    const newlyCompleted = allDone && !state.levelCompleted;

    set({
      sim: nextSim,
      latchHoldMs: nextLatchHoldMs,
      levelCompleted: state.levelCompleted || allDone,
      showSuccessModal: newlyCompleted ? true : state.showSuccessModal,
    });
  },

  loadLevel: (levelId: string) => {
    const level = getLevelById(levelId);
    set({
      currentLevelId: level.id,
      sim: buildInitialSim(level),
      tool: 'wire',
      selectedWireColor: level.id === 'fase-2-diagnostico' ? 'CMD' : 'CMD',
      pendingTerminalId: null,
      multimeter: {
        open: level.id === 'fase-2-diagnostico',
        mode: 'voltage',
        probeA: null,
        probeB: null,
        clampWireId: null,
        nextProbe: 'A',
      },
      latchHoldMs: 0,
      levelCompleted: false,
      showSuccessModal: false,
      showHints: false,
      replacedCount: 0,
    });
  },

  resetLevel: () => {
    get().loadLevel(get().currentLevelId);
  },

  setTool: (tool) =>
    set((s) => ({
      tool,
      pendingTerminalId: null,
      multimeter:
        tool === 'multimeter'
          ? { ...s.multimeter, open: true }
          : s.multimeter,
    })),

  setWireColor: (selectedWireColor) =>
    set({ selectedWireColor, tool: 'wire', pendingTerminalId: null }),

  toggleBreaker: (id) =>
    set((s) => {
      const components = s.sim.components.map((c) => {
        if (c.id !== id || c.type !== 'breaker') return c;
        if (c.tripped) {
          return { ...c, tripped: false, closed: false, tripReason: undefined };
        }
        return { ...c, closed: !c.closed };
      });
      const nextSim = stepSimulation(
        {
          ...s.sim,
          components,
          lastEvent: {
            type: 'reset',
            message: `Disjuntor ${id} acionado.`,
            timestamp: s.sim.simTimeMs,
          },
        },
        0
      );
      return { sim: nextSim };
    }),

  resetThermalRelay: (id) =>
    set((s) => {
      const components = s.sim.components.map((c) => {
        if (c.id !== id || c.type !== 'thermal_relay') return c;
        return { ...c, tripped: false, heatLevel: 0 };
      });
      return {
        sim: stepSimulation(
          {
            ...s.sim,
            components,
            lastEvent: {
              type: 'reset',
              message: `Relé térmico ${id} rearmado.`,
              timestamp: s.sim.simTimeMs,
            },
          },
          0
        ),
      };
    }),

  setThermalSetting: (id, amps) =>
    set((s) => ({
      sim: {
        ...s.sim,
        components: s.sim.components.map((c) =>
          c.id === id && c.type === 'thermal_relay'
            ? { ...c, settingAmps: amps }
            : c
        ),
      },
    })),

  setMotorLoad: (id, loadFactor) =>
    set((s) => ({
      sim: {
        ...s.sim,
        components: s.sim.components.map((c) =>
          c.id === id && c.type === 'motor' ? { ...c, loadFactor } : c
        ),
      },
    })),

  setButtonPressed: (id, pressed) =>
    set((s) => {
      const components = s.sim.components.map((c) =>
        c.id === id && c.type === 'button' ? { ...c, pressed } : c
      );
      return {
        sim: stepSimulation({ ...s.sim, components }, 0),
      };
    }),

  replaceComponent: (id) =>
    set((s) => {
      const target = s.sim.components.find((c) => c.id === id);
      if (!target) return s;

      // Safety note: if breaker is closed, remind or allow safe swap with event
      const wasFaulty = (target.fault ?? 'none') !== 'none';
      const components = s.sim.components.map((c) =>
        c.id === id ? { ...c, fault: 'none' as const } : c
      );
      return {
        replacedCount: s.replacedCount + 1,
        sim: stepSimulation(
          {
            ...s.sim,
            components,
            lastEvent: {
              type: 'component_replaced',
              message: wasFaulty
                ? `${target.tag} substituído! O componente antigo estava com defeito interno.`
                : `${target.tag} substituído por peça nova (o antigo estava bom).`,
              timestamp: s.sim.simTimeMs,
            },
          },
          0
        ),
      };
    }),

  handleTerminalClick: (terminalId) => {
    const s = get();

    // Multimeter probe mode
    if (s.tool === 'multimeter') {
      if (s.multimeter.mode === 'current') return;
      if (s.multimeter.nextProbe === 'A') {
        set({
          multimeter: {
            ...s.multimeter,
            open: true,
            probeA: terminalId,
            nextProbe: 'B',
          },
        });
      } else {
        set({
          multimeter: {
            ...s.multimeter,
            open: true,
            probeB: terminalId,
            nextProbe: 'A',
          },
        });
      }
      return;
    }

    // Ignore terminal clicks in erase mode
    if (s.tool === 'erase') return;

    // Wire creation mode
    if (!s.pendingTerminalId) {
      set({ pendingTerminalId: terminalId });
      return;
    }

    if (s.pendingTerminalId === terminalId) {
      set({ pendingTerminalId: null });
      return;
    }

    const from = s.pendingTerminalId;
    const to = terminalId;

    // Avoid exact duplicate wire between same pair of terminals
    const exists = s.sim.wires.some(
      (w) =>
        (w.from === from && w.to === to) || (w.from === to && w.to === from)
    );
    if (exists) {
      set({ pendingTerminalId: null });
      return;
    }

    const newWire: Wire = {
      id: `w-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      from,
      to,
      color: s.selectedWireColor,
    };

    const nextSim = stepSimulation(
      {
        ...s.sim,
        wires: [...s.sim.wires, newWire],
        lastEvent: {
          type: 'info',
          message: `Cabo conectado: ${from} ↔ ${to}`,
          timestamp: s.sim.simTimeMs,
        },
      },
      0
    );

    set({
      sim: nextSim,
      pendingTerminalId: null,
    });
  },

  handleWireClick: (wireId) => {
    const s = get();
    if (s.tool === 'multimeter' && s.multimeter.mode === 'current') {
      set({
        multimeter: {
          ...s.multimeter,
          open: true,
          clampWireId: wireId,
        },
      });
      return;
    }

    if (s.tool === 'erase') {
      const target = s.sim.wires.find((w) => w.id === wireId);
      if (!target || target.locked) return;
      const nextWires = s.sim.wires.filter((w) => w.id !== wireId);
      set({
        sim: stepSimulation(
          {
            ...s.sim,
            wires: nextWires,
            lastEvent: {
              type: 'info',
              message: `Cabo removido: ${target.from} ↔ ${target.to}`,
              timestamp: s.sim.simTimeMs,
            },
          },
          0
        ),
        multimeter:
          s.multimeter.clampWireId === wireId
            ? { ...s.multimeter, clampWireId: null }
            : s.multimeter,
      });
    }
  },

  toggleMultimeter: () =>
    set((s) => {
      const nextOpen = !s.multimeter.open;
      return {
        multimeter: { ...s.multimeter, open: nextOpen },
        tool: nextOpen ? 'multimeter' : s.tool === 'multimeter' ? 'wire' : s.tool,
      };
    }),

  setMultimeterMode: (mode) =>
    set((s) => ({
      tool: 'multimeter',
      multimeter: {
        ...s.multimeter,
        open: true,
        mode,
        clampWireId: mode === 'current' ? s.multimeter.clampWireId : null,
      },
    })),

  clearProbes: () =>
    set((s) => ({
      multimeter: {
        ...s.multimeter,
        probeA: null,
        probeB: null,
        clampWireId: null,
        nextProbe: 'A',
      },
    })),

  setShowHints: (showHints) => set({ showHints }),
  setShowSuccessModal: (showSuccessModal) => set({ showSuccessModal }),
  toggleEnergizedFlow: () =>
    set((s) => ({ showEnergizedFlow: !s.showEnergizedFlow })),
  setHoveredTerminal: (hoveredTerminalId) => set({ hoveredTerminalId }),
  setHoveredWire: (hoveredWireId) => set({ hoveredWireId }),
}));
