import type { ElectricalComponent, SimulationState, Wire } from '../engine';

export interface LevelObjective {
  id: string;
  text: string;
  check: (state: SimulationState, latchHoldMs: number) => boolean;
}

export interface LegacyLevelDefinition {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  difficulty: 'Iniciante' | 'Intermediário';
  briefing: string;
  hints: string[];
  successMessage: string;
  allowReplaceComponents: boolean;
  objectives: LevelObjective[];
  createInitialState: () => {
    components: ElectricalComponent[];
    wires: Wire[];
  };
}
