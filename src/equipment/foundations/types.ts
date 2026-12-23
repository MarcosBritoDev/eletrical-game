export type FoundationDifficulty = 'INICIANTE' | 'INTERMEDIARIO' | 'AVANCADO';

export type FoundationChallengeKind =
  | 'INTERACTIVE_ANALOGY'
  | 'CIRCUIT_TOGGLE'
  | 'MATCH_PAIRS'
  | 'SEQUENCE_ORDER'
  | 'SPOT_THE_PART';

export interface FoundationTutorialStep {
  readonly instruction: string;
}

export interface FoundationSliderSpec {
  readonly id: string;
  readonly label: string;
  readonly unit: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly initialValue: number;
  readonly accentColor: 'sky' | 'amber' | 'emerald' | 'rose' | 'violet';
  readonly hint?: string;
}

export interface FoundationAnalogyMetric {
  readonly id: string;
  readonly label: string;
  readonly unit: string;
  readonly format: 'fixed1' | 'fixed2' | 'integer';
  readonly compute: (values: Readonly<Record<string, number>>) => number;
  readonly accentColor: 'sky' | 'amber' | 'emerald' | 'rose' | 'violet';
}

export interface FoundationComparisonCard {
  readonly id: string;
  readonly title: string;
  readonly badge: string;
  readonly description: string;
  readonly accentColor: 'sky' | 'amber' | 'emerald' | 'rose' | 'violet';
  readonly metrics: readonly { readonly label: string; readonly value: string }[];
  readonly waveform?: 'AC' | 'DC';
}

export interface FoundationAnalogyConfig {
  readonly kind: 'INTERACTIVE_ANALOGY';
  readonly visualMode:
    | 'WATER_TANK'
    | 'CURRENT_FLOW'
    | 'RESISTANCE_VALVE'
    | 'OHM_LAW'
    | 'AC_VS_DC'
    | 'POWER_LOADS'
    | 'BODY_CURRENT_SCALE';
  readonly sliders: readonly FoundationSliderSpec[];
  readonly metrics: readonly FoundationAnalogyMetric[];
  readonly comparisonCards?: readonly FoundationComparisonCard[];
  readonly goalLabel: string;
  readonly validateGoal: (values: Readonly<Record<string, number>>) => {
    readonly reached: boolean;
    readonly progress: number;
    readonly feedback: string;
  };
  /** Se true, o usuário deve também explorar o controle (mover pelo menos uma vez) */
  readonly requireInteraction?: boolean;
  /** Pergunta rápida de confirmação opcional após explorar */
  readonly quickChecks?: readonly {
    readonly id: string;
    readonly label: string;
    readonly isCorrect: boolean;
    readonly explanation: string;
  }[];
}

export interface FoundationToggleItem {
  readonly id: string;
  readonly label: string;
  readonly sublabel?: string;
  readonly initialOn?: boolean;
  readonly accentColor?: 'sky' | 'amber' | 'emerald' | 'rose' | 'violet';
}

export interface FoundationCircuitToggleConfig {
  readonly kind: 'CIRCUIT_TOGGLE';
  readonly visualMode:
    | 'OPEN_CLOSED_SHORT'
    | 'PHASE_NEUTRAL_PE'
    | 'SINGLE_VS_THREE_PHASE'
    | 'NA_VS_NF'
    | 'SERIES_PARALLEL'
    | 'POWER_VS_CONTROL';
  readonly selectionMode: 'SINGLE' | 'MULTI';
  readonly toggles: readonly FoundationToggleItem[];
  readonly requiredStateIds: readonly string[];
  readonly explainState: (activeIds: readonly string[]) => {
    readonly status: 'OFF' | 'OK' | 'SHORT' | 'INFO';
    readonly headline: string;
    readonly detail: string;
    readonly lampOn: boolean;
    readonly breakerTripped: boolean;
    readonly currentA?: number;
    readonly voltageLabel?: string;
  };
  readonly successMessage: string;
}

export interface FoundationMatchLeftItem {
  readonly id: string;
  readonly label: string;
  readonly detail?: string;
  readonly badge?: string;
  readonly colorSwatch?: string;
  readonly secondarySwatch?: string;
  readonly symbolKind?:
    | 'BREAKER'
    | 'BUTTON'
    | 'CONTACTOR'
    | 'THERMAL'
    | 'LAMP'
    | 'MOTOR'
    | 'MULTIMETER'
    | 'CLAMP';
}

export interface FoundationMatchRightItem {
  readonly id: string;
  readonly label: string;
  readonly detail?: string;
}

export interface FoundationMatchPairsConfig {
  readonly kind: 'MATCH_PAIRS';
  readonly leftItems: readonly FoundationMatchLeftItem[];
  readonly rightItems: readonly FoundationMatchRightItem[];
  /** Mapa: leftId -> rightId correto */
  readonly correctPairs: Readonly<Record<string, string>>;
  /** Explicação didática para cada item da esquerda quando o usuário erra */
  readonly errorExplanations: Readonly<Record<string, string>>;
}

export interface FoundationSequenceStep {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
  readonly badge?: string;
}

export interface FoundationSequenceOrderConfig {
  readonly kind: 'SEQUENCE_ORDER';
  readonly steps: readonly FoundationSequenceStep[];
  /** Ordem inicial embaralhada (IDs) */
  readonly initialOrder: readonly string[];
  /** Ordem correta (IDs) */
  readonly correctOrder: readonly string[];
  readonly stepHintWhenWrong: string;
}

export interface FoundationSpotTarget {
  readonly id: string;
  readonly label: string;
  readonly sublabel?: string;
  readonly roleTitle: string;
  readonly description: string;
  readonly accentColor: 'sky' | 'amber' | 'emerald' | 'rose' | 'violet';
  readonly xPct: number;
  readonly yPct: number;
  readonly wPct: number;
  readonly hPct: number;
  readonly isCorrect?: boolean;
  readonly wrongReason?: string;
}

export interface FoundationSpotThePartConfig {
  readonly kind: 'SPOT_THE_PART';
  readonly sceneMode:
    | 'MULTIMETER_JACKS'
    | 'CLAMP_METER_WIRE'
    | 'CONTINUITY_SAFETY'
    | 'MULTIMETER_DIAL'
    | 'MOTOR_NAMEPLATE'
    | 'FACTORY_CONVEYOR';
  readonly prompt: string;
  readonly requireAllTargets?: boolean;
  readonly targets: readonly FoundationSpotTarget[];
  /** Quando o desafio é em rodadas sequenciais (ex.: girar escala, clicar em campos da placa) */
  readonly rounds?: readonly {
    readonly id: string;
    readonly prompt: string;
    readonly correctTargetId: string;
    readonly explanation: string;
  }[];
}

export type FoundationChallengeConfig =
  | FoundationAnalogyConfig
  | FoundationCircuitToggleConfig
  | FoundationMatchPairsConfig
  | FoundationSequenceOrderConfig
  | FoundationSpotThePartConfig;

export interface FoundationLevelDefinition {
  readonly id: string;
  readonly module: number;
  readonly order: number;
  readonly title: string;
  readonly difficulty: FoundationDifficulty;
  readonly briefing: string;
  readonly conceptSummary: string;
  readonly maxScore: number;
  readonly parTimeSec: number;
  readonly tutorialSteps: readonly FoundationTutorialStep[];
  readonly challenge: FoundationChallengeConfig;
}

export interface FoundationFeedback {
  readonly kind: 'info' | 'success' | 'error';
  readonly message: string;
}

export interface FoundationChallengeProgress {
  readonly sliderValues: Record<string, number>;
  readonly sliderInteracted: boolean;
  readonly selectedQuickCheckId: string | null;
  readonly activeToggleIds: string[];
  readonly visitedToggleIds: string[];
  readonly selectedLeftId: string | null;
  readonly matchedPairs: Record<string, string>;
  readonly currentSequence: string[];
  readonly foundTargetIds: string[];
  readonly currentRoundIndex: number;
  readonly completedRounds: string[];
  readonly mistakes: number;
}
