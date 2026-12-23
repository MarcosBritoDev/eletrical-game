export type SafetyDifficulty = 'INICIANTE' | 'INTERMEDIARIO' | 'AVANCADO';

export type SafetyFaultType =
  | 'NONE'
  | 'SINGLE_CHANNEL_OPEN'
  | 'STUCK_RESET_BUTTON'
  | 'WELDED_CONTACTOR'
  | 'LIGHT_CURTAIN_MISALIGNED'
  | 'CROSS_SHORT_CHANNELS'
  | 'MISSING_REDUNDANCY';

export type SafetyDiagMode = 'OPERATE' | 'VDC' | 'CONT';

export interface SafetyWireStep {
  readonly id: string;
  readonly label: string;
  readonly connected: boolean;
}

export interface SafetyRelayLeds {
  readonly pwr: boolean;
  readonly ch1: boolean;
  readonly ch2: boolean;
  readonly out: boolean;
  readonly err: boolean;
}

export interface SafetyMeasurement {
  readonly mode: 'VDC' | 'CONT';
  readonly target: string;
  readonly display: string;
  readonly quality: 'OK' | 'WARN' | 'FAIL';
  readonly note: string;
}

export interface SafetySimulationState {
  // Alimentação do relé SR1
  readonly power24vOk: boolean;
  // Dispositivos de campo
  readonly eStopPressed: boolean; // true = cogumelo apertado (contatos abertos)
  readonly doorOpen: boolean; // true = grade aberta (contatos abertos)
  readonly lightCurtainBlocked: boolean; // true = feixe interrompido (OSSD = 0V)
  readonly hasDoorDevice: boolean;
  readonly hasLightCurtain: boolean;
  readonly requireEdm: boolean;
  readonly requireRedundancyK2: boolean;
  // Botão Reset (NA)
  readonly resetPressed: boolean;
  readonly resetArmedWaitRelease: boolean;
  // Canais de segurança SR1
  readonly ch1OpenFault: boolean;
  readonly ch2OpenFault: boolean;
  readonly crossShortChannels: boolean;
  readonly resetButtonStuck: boolean;
  readonly lightCurtainMisaligned: boolean;
  // Contatores redundantes
  readonly k1Energized: boolean;
  readonly k2Energized: boolean;
  readonly k1Welded: boolean;
  readonly motorRunning: boolean;
  // Estado interno de SR1
  readonly sr1OutClosed: boolean;
  readonly leds: SafetyRelayLeds;
  readonly errReason: string | null;
  // Checklist de fiação
  readonly wires: readonly SafetyWireStep[];
  // Defeito / manutenção / diagnóstico
  readonly fault: SafetyFaultType;
  readonly blindFaultPool?: readonly SafetyFaultType[];
  readonly repaired: boolean;
  readonly submittedDiagnosis: SafetyFaultType | null;
  // Telemetria pedagógica
  readonly eStopTestedOnce: boolean;
  readonly eStopReleasedOnce: boolean;
  readonly doorTestedOnce: boolean;
  readonly curtainTestedOnce: boolean;
  readonly heldResetTestedOnce: boolean;
  readonly resetCycleCompleted: boolean;
  readonly lastMeasurement: SafetyMeasurement | null;
  readonly measurementsHistory: readonly SafetyMeasurement[];
  readonly simTimeMs: number;
}

export interface SafetyTutorialStep {
  readonly id: string;
  readonly instruction: string;
  readonly validate: (state: SafetySimulationState) => boolean;
}

export interface SafetyLevelDefinition {
  readonly id: string;
  readonly module: number;
  readonly order: number;
  readonly orderNumber?: string;
  readonly title: string;
  readonly difficulty: SafetyDifficulty;
  readonly briefing: string;
  readonly conceptSummary: string;
  readonly maxScore: number;
  readonly parTimeSec: number;
  readonly initialPower24vOk?: boolean;
  readonly initialEStopPressed?: boolean;
  readonly initialDoorOpen?: boolean;
  readonly initialLightCurtainBlocked?: boolean;
  readonly hasDoorDevice?: boolean;
  readonly hasLightCurtain?: boolean;
  readonly requireEdm?: boolean;
  readonly requireRedundancyK2?: boolean;
  readonly initialSr1OutClosed?: boolean;
  readonly initialWires?: readonly SafetyWireStep[];
  readonly initialFault?: SafetyFaultType;
  readonly blindFaultPool?: readonly SafetyFaultType[];
  readonly hideFaultHint?: boolean;
  readonly showWiringChecklist?: boolean;
  readonly showMaintenanceControls?: boolean;
  readonly showDiagnosisSelector?: boolean;
  readonly tutorialSteps?: readonly SafetyTutorialStep[];
  readonly checkWin: (state: SafetySimulationState) => {
    readonly won: boolean;
    readonly progress: number;
    readonly message: string;
  };
}

export const SAFETY_FAULT_LABELS: Readonly<Record<SafetyFaultType, string>> = {
  NONE: 'Normal (Sem Falha)',
  SINGLE_CHANNEL_OPEN: 'Canal Aberto (Discrepância S12/S22)',
  STUCK_RESET_BUTTON: 'Botão de Reset Travado Fechado',
  WELDED_CONTACTOR: 'Contator K1 Colado (Falha EDM)',
  LIGHT_CURTAIN_MISALIGNED: 'Cortina de Luz Desalinhada (OSSD 0V)',
  CROSS_SHORT_CHANNELS: 'Curto Entre Canais (S12 ↔ S22)',
  MISSING_REDUNDANCY: 'Falta de Redundância (K2 / EDM)',
};
