import type {
  IecComponent,
  IecFault,
  IecSimulationState,
  IecWire,
  TerminalRef,
} from '../engine/types';

export type LevelModule = 1 | 2 | 3 | 4;

export type LevelDifficulty = 'INICIANTE' | 'INTERMEDIARIO' | 'AVANCADO';

export type ToolMode =
  | 'connect'
  | 'remove'
  | 'probe_red'
  | 'probe_black'
  | 'VAC'
  | 'CONT'
  | 'replace';

export type MultimeterDialMode = 'OFF' | 'VAC' | 'CONT';

export interface UIState {
  readonly toolMode: ToolMode;
  readonly multimeterMode: MultimeterDialMode;
  readonly probeRed: TerminalRef | null;
  readonly probeBlack: TerminalRef | null;
  readonly lastVoltageReading: number | null;
  readonly lastContinuityReading: boolean | null;
  readonly replacedComponents: readonly string[];
  readonly sealHoldMs: number;
  readonly testedCw?: boolean;
  readonly testedCcw?: boolean;
  readonly pendingFrom?: TerminalRef | null;
  readonly tutorialStepIndex?: number;
}

export interface TutorialStep {
  readonly id: string;
  readonly instruction: string;
  readonly highlightTerminals?: readonly TerminalRef[];
  readonly highlightTool?: ToolMode;
  readonly validate: (state: IecSimulationState, uiState: UIState) => boolean;
}

export interface LevelFaultSpec {
  readonly componentId: string;
  readonly fault: IecFault;
}

export interface WinConditionResult {
  readonly won: boolean;
  readonly progress?: number;
  readonly message?: string;
}

export interface LevelPenalties {
  readonly shortCircuit: number;
  readonly energizedContinuity: number;
  readonly unnecessaryReplacement: number;
}

export interface LevelDefinition {
  readonly id: string;
  readonly module: LevelModule;
  readonly order: number;
  readonly title: string;
  readonly difficulty: LevelDifficulty;
  readonly briefing: string;
  readonly conceptSummary: string;
  readonly components: readonly IecComponent[];
  readonly initialWires: readonly IecWire[];
  readonly faults?: readonly LevelFaultSpec[];
  readonly tutorialSteps?: readonly TutorialStep[];
  readonly winCondition: (state: IecSimulationState, uiState: UIState) => WinConditionResult;
  readonly maxScore: number;
  readonly penalties: LevelPenalties;
  readonly parTimeSec: number;
  readonly allowReplace?: boolean;
}
