export type PidDifficulty = 'INICIANTE' | 'INTERMEDIARIO' | 'AVANCADO';

export type ProcessKind = 'TANK_LEVEL' | 'PRESSURE_VESSEL' | 'FURNACE_TEMP';

export type SignalType = '4-20mA' | '0-10V' | 'PT100' | 'THERMOCOUPLE_K';

export type ControllerMode = 'AUTO' | 'MAN';

export type ControllerAction = 'DIRECT' | 'REVERSE';

export type CalibratorMode = 'mA_DC' | 'VDC' | 'OHM' | 'mV' | 'SIMULATE_mA';

export type Pt100WiringMode = '2_WIRE' | '3_WIRE' | '4_WIRE';

export type PidFaultType =
  | 'NONE'
  | 'BROKEN_4_20MA_LOOP'
  | 'WRONG_SCALING_SPAN'
  | 'INVERTED_PID_ACTION'
  | 'OSCILLATING_PID_KP'
  | 'STEADY_STATE_OFFSET'
  | 'DEAD_TRANSMITTER'
  | 'PT100_COMPENSATION_ERROR';

export interface TransmitterConfig {
  readonly signalType: SignalType;
  readonly lrv: number;
  readonly urv: number;
  readonly unit: string;
  readonly plcLrv: number;
  readonly plcUrv: number;
  readonly pt100Wiring: Pt100WiringMode;
  readonly cableResistanceOhm: number;
  readonly polarityReversed: boolean;
  readonly loopWireConnected: boolean;
  readonly deadValue: number | null;
}

export interface PidControllerParams {
  readonly mode: ControllerMode;
  readonly action: ControllerAction;
  readonly sp: number;
  readonly kp: number;
  readonly ki: number;
  readonly kd: number;
  readonly manualMv: number;
  readonly digitalValveOn: boolean;
  readonly digitalModeAvailable: boolean;
  readonly useDigitalMode: boolean;
}

export interface ProcessConfig {
  readonly kind: ProcessKind;
  readonly minPv: number;
  readonly maxPv: number;
  readonly unit: string;
  readonly initialPv: number;
  readonly timeConstantSec: number;
  readonly gain: number;
  readonly ambientValue: number;
  readonly disturbanceActive: boolean;
  readonly disturbanceMagnitude: number;
}

export interface TrendSample {
  readonly tSec: number;
  readonly sp: number;
  readonly pv: number;
  readonly mv: number;
}

export interface ElectricalMeasurements {
  readonly loopCurrentMa: number;
  readonly voltageVdc: number;
  readonly pt100Ohm: number;
  readonly thermocoupleMv: number;
  readonly loopFault: 'OK' | 'OPEN_LOOP_NAMUR_NE43' | 'OVER_RANGE';
  readonly transmitterPct: number;
  readonly displayedPv: number;
}

export interface CalibratorState {
  readonly mode: CalibratorMode;
  readonly simulatedMa: number;
  readonly injectActive: boolean;
  readonly recordedReadings: readonly string[];
}

export interface PidSimulationState {
  readonly process: ProcessConfig;
  readonly transmitter: TransmitterConfig;
  readonly pid: PidControllerParams;
  readonly calibrator: CalibratorState;
  readonly truePv: number;
  readonly measuredPv: number;
  readonly mv: number;
  readonly error: number;
  readonly integral: number;
  readonly prevError: number;
  readonly measurements: ElectricalMeasurements;
  readonly history: readonly TrendSample[];
  readonly fault: PidFaultType;
  readonly blindFaultPool?: readonly PidFaultType[];
  readonly submittedDiagnosis: PidFaultType | null;
  readonly simTimeMs: number;
  readonly stableTimeSec: number;
  readonly peakOvershoot: number;
  readonly maxAbsErrorAfterDisturbance: number;
  readonly manualModeUsed: boolean;
  readonly autoModeUsed: boolean;
  readonly digitalModeToggled: boolean;
  readonly disturbanceToggled: boolean;
  readonly simulatedValuesVisited: readonly number[];
  readonly bumplessDelta: number | null;
}

export interface PidTutorialStep {
  readonly id: string;
  readonly instruction: string;
  readonly validate: (state: PidSimulationState) => boolean;
}

export interface PidLevelUiFlags {
  readonly showPidGains?: boolean;
  readonly showActionToggle?: boolean;
  readonly showScalingEditor?: boolean;
  readonly showPt100Wiring?: boolean;
  readonly showLoopRepair?: boolean;
  readonly showCalibrator?: boolean;
  readonly showSimulateMa?: boolean;
  readonly showDisturbanceButton?: boolean;
  readonly showDigitalCompare?: boolean;
  readonly showDiagnosisSelector?: boolean;
  readonly showPolarityToggle?: boolean;
  readonly hideFaultHint?: boolean;
  readonly allowModeSwitch?: boolean;
  readonly allowSpChange?: boolean;
  readonly allowManualMv?: boolean;
  readonly allowDisturbance?: boolean;
  readonly lockActionHint?: boolean;
}

export interface PidLevelDefinition {
  readonly id: string;
  readonly module: number;
  readonly order: number;
  readonly orderNumber?: string;
  readonly title: string;
  readonly difficulty: PidDifficulty;
  readonly briefing: string;
  readonly conceptSummary: string;
  readonly maxScore: number;
  readonly parTimeSec: number;
  readonly process: ProcessConfig;
  readonly transmitter: TransmitterConfig;
  readonly pid: PidControllerParams;
  readonly initialCalibratorMode?: CalibratorMode;
  readonly initialFault?: PidFaultType;
  readonly blindFaultPool?: readonly PidFaultType[];
  readonly ui?: PidLevelUiFlags;
  readonly tutorialSteps?: readonly PidTutorialStep[];
  readonly checkWin: (state: PidSimulationState) => {
    readonly won: boolean;
    readonly progress: number;
    readonly message: string;
  };
}

export const PID_FAULT_LABELS: Readonly<Record<PidFaultType, string>> = {
  NONE: 'Normal (Sem Falha)',
  BROKEN_4_20MA_LOOP: 'Loop 4–20 mA Rompido (0.0 mA)',
  WRONG_SCALING_SPAN: 'Escalonamento LRV/URV Incorreto',
  INVERTED_PID_ACTION: 'Ação PID Invertida (DIRECT/REVERSE)',
  OSCILLATING_PID_KP: 'Ganho Kp Alto Demais (Oscilação)',
  STEADY_STATE_OFFSET: 'Erro Permanente (Sem Ação Integral I)',
  DEAD_TRANSMITTER: 'Transmissor Travado (Dead Transmitter)',
  PT100_COMPENSATION_ERROR: 'Erro de Compensação PT100 (3º Fio Solto)',
};

export const NAMUR_NE43_LOW_MA = 3.8;
export const NAMUR_NE43_HIGH_MA = 20.5;
export const SIMULATE_MA_PRESETS = [4, 8, 12, 16, 20] as const;
