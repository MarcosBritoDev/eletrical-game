export type MotorTerminalCount = 6 | 12;

export type LineVoltage = 220 | 380 | 440 | 760;

export type MotorClosingType = 'Y' | 'DELTA' | 'YY' | 'DD' | 'Y_SERIE' | 'DELTA_SERIE';

export type MotorFaultType =
  | 'NONE'
  | 'WET_INSULATION'
  | 'GROUND_SHORT'
  | 'OPEN_WINDING'
  | 'PHASE_TO_PHASE_SHORT'
  | 'UNBALANCED_WINDING'
  | 'WRONG_TERMINAL_CONNECTION';

export type MotorSimulationFault =
  | 'OVERVOLTAGE_COIL'
  | 'UNDERVOLTAGE_COIL'
  | 'SHORT_CIRCUIT'
  | 'OPEN_COIL_PATH'
  | 'GROUND_SHORT_TRIP'
  | 'PHASE_SHORT_TRIP';

export type MotorInstrumentMode = 'BRIDGE' | 'FEED' | 'OHM' | 'CONT' | 'MEG_500' | 'MEG_1000';

export type MotorVerdict = 'APPROVE' | 'DRYING' | 'CONDEMN';

export type MotorDifficulty = 'INICIANTE' | 'INTERMEDIARIO' | 'AVANCADO';

export type MotorTerminalId =
  | 'U1'
  | 'V1'
  | 'W1'
  | 'U2'
  | 'V2'
  | 'W2'
  | 'U3'
  | 'V3'
  | 'W3'
  | 'U4'
  | 'V4'
  | 'W4'
  | 'PE';

export type SupplyPhaseId = 'L1' | 'L2' | 'L3' | 'PE';

export interface MotorBridge {
  readonly id: string;
  readonly a: MotorTerminalId;
  readonly b: MotorTerminalId;
}

export interface MotorSupplyConnection {
  readonly L1: MotorTerminalId | null;
  readonly L2: MotorTerminalId | null;
  readonly L3: MotorTerminalId | null;
  readonly PE: boolean;
}

export interface MotorNameplate {
  readonly model: string;
  readonly powerLabel: string;
  readonly voltageLabel: string;
  readonly nominalCoilVoltageV: number;
  readonly nominalCurrentA: number;
  readonly nominalFreqHz: number;
  readonly nominalRpm: number;
  readonly poles: number;
  readonly ipRating: string;
  readonly insulationClass: string;
}

export interface MotorCoilDef {
  readonly id: string;
  readonly label: string;
  readonly iecPair: readonly [MotorTerminalId, MotorTerminalId];
  readonly numericPair: readonly [string, string];
}

export interface MotorInternalHealth {
  readonly baseResistanceOhm: number;
  /** Sobrescrita opcional de resistência por bobina (ex.: espiras em curto). */
  readonly coilResistanceOverrides?: Readonly<Record<string, number>>;
  /** IDs de bobinas abertas (OL). */
  readonly openCoils?: readonly string[];
  /** IDs de bobinas em curto à carcaça (PE). */
  readonly groundedCoils?: readonly string[];
  /** Pares de bobinas em curto entre fases (ex.: ['U1-U2', 'V1-V2']). */
  readonly phaseShortPairs?: readonly (readonly [string, string])[];
  /** Isolação base em MΩ entre bobina e carcaça. */
  readonly insulationToGroundMOhm: number;
  /** Isolação base em MΩ entre bobinas. */
  readonly insulationBetweenCoilsMOhm: number;
  /** Resistência de isolação específica por fase/bobina (opcional). */
  readonly coilGroundInsulationOverrides?: Readonly<Record<string, number>>;
}

export interface MotorMeasurement {
  readonly mode: 'OHM' | 'CONT' | 'MEG_500' | 'MEG_1000';
  readonly probeA: MotorTerminalId;
  readonly probeB: MotorTerminalId;
  readonly display: string;
  readonly numericValue: number | null;
  readonly unit: 'Ω' | 'MΩ' | '';
  readonly isOpen: boolean;
  readonly isBeep: boolean;
  readonly quality: 'OK' | 'WARN' | 'FAIL' | 'DANGER';
  readonly note: string;
}

export interface MotorSimulationState {
  readonly terminalCount: MotorTerminalCount;
  readonly lineVoltageV: LineVoltage;
  readonly nameplate: MotorNameplate;
  readonly bridges: readonly MotorBridge[];
  readonly supply: MotorSupplyConnection;
  readonly fault: MotorFaultType;
  readonly health: MotorInternalHealth;
  readonly isEnergized: boolean;
  readonly isDisconnectedFromPanel: boolean;
  readonly isDischargedAfterMeg: boolean;
  readonly driedInOven: boolean;
  readonly motorReplaced: boolean;
  readonly rotation: 'STOPPED' | 'CW' | 'CCW';
  readonly detectedClosing: MotorClosingType | null;
  readonly coilVoltageV: number | null;
  readonly simulationFault: MotorSimulationFault | null;
  readonly faultMessage: string | null;
  readonly currentA: number;
  readonly temperatureC: number;
  readonly megVoltageV: 500 | 1000;
  readonly lastMeasurement: MotorMeasurement | null;
  readonly measurementsHistory: readonly MotorMeasurement[];
  readonly inspectedItems: readonly string[];
  readonly selectedNameplateFields: readonly string[];
  readonly submittedVerdict: MotorVerdict | null;
  readonly blindFaultPool?: readonly MotorFaultType[];
  readonly elapsedTimeMs: number;
}

export interface MotorTutorialStep {
  readonly id: string;
  readonly instruction: string;
  readonly validate: (state: MotorSimulationState) => boolean;
}

export interface MotorLevelDefinition {
  readonly id: string;
  readonly module: number;
  readonly order: number;
  readonly title: string;
  readonly difficulty: MotorDifficulty;
  readonly briefing: string;
  readonly conceptSummary: string;
  readonly orderNumber?: string;
  readonly maxScore: number;
  readonly parTimeSec: number;
  readonly terminalCount: MotorTerminalCount;
  readonly lineVoltageV: LineVoltage;
  readonly nameplate: MotorNameplate;
  readonly initialBridges?: readonly MotorBridge[];
  readonly initialSupply?: Partial<MotorSupplyConnection>;
  readonly initialFault?: MotorFaultType;
  readonly initialHealth?: Partial<MotorInternalHealth>;
  readonly initialDisconnectedFromPanel?: boolean;
  readonly initialInstrumentMode?: MotorInstrumentMode;
  readonly initialMegVoltageV?: 500 | 1000;
  readonly blindFaultPool?: readonly MotorFaultType[];
  /** Esconde o tipo de defeito na UI (ex.: Plantão Cego). */
  readonly hideFaultHint?: boolean;
  /** Permite alternar Y/Δ em 1 clique nas fases introdutórias. */
  readonly allowQuickClosingToggle?: boolean;
  /** Mostra botões de inspeção rápida da caixa de ligação (M0 L00). */
  readonly showInspectionTargets?: boolean;
  /** Mostra quiz/seleção de campos da placa (M0 L01). */
  readonly showNameplateQuiz?: boolean;
  /** Mostra ações de manutenção (Secar em Estufa / Substituir Motor / Veredito). */
  readonly showMaintenanceActions?: boolean;
  /** Mostra controle de desconexão do painel e descarga pós-megômetro. */
  readonly showSafetyControls?: boolean;
  readonly tutorialSteps?: readonly MotorTutorialStep[];
  readonly checkWin: (state: MotorSimulationState) => {
    readonly won: boolean;
    readonly progress: number;
    readonly message: string;
  };
}

export const MOTOR_TERMINALS_6: readonly MotorTerminalId[] = [
  'U1',
  'V1',
  'W1',
  'U2',
  'V2',
  'W2',
];

export const MOTOR_TERMINALS_12: readonly MotorTerminalId[] = [
  'U1',
  'V1',
  'W1',
  'U2',
  'V2',
  'W2',
  'U3',
  'V3',
  'W3',
  'U4',
  'V4',
  'W4',
];

export const MOTOR_IEC_TO_NUMERIC: Readonly<Record<MotorTerminalId, string>> = {
  U1: '1',
  V1: '2',
  W1: '3',
  U2: '4',
  V2: '5',
  W2: '6',
  U3: '7',
  V3: '8',
  W3: '9',
  U4: '10',
  V4: '11',
  W4: '12',
  PE: 'PE',
};

export const MOTOR_COILS_6: readonly MotorCoilDef[] = [
  { id: 'U1-U2', label: 'Bobina U', iecPair: ['U1', 'U2'], numericPair: ['1', '4'] },
  { id: 'V1-V2', label: 'Bobina V', iecPair: ['V1', 'V2'], numericPair: ['2', '5'] },
  { id: 'W1-W2', label: 'Bobina W', iecPair: ['W1', 'W2'], numericPair: ['3', '6'] },
];

export const MOTOR_COILS_12: readonly MotorCoilDef[] = [
  { id: 'U1-U2', label: 'Bobina U1', iecPair: ['U1', 'U2'], numericPair: ['1', '4'] },
  { id: 'V1-V2', label: 'Bobina V1', iecPair: ['V1', 'V2'], numericPair: ['2', '5'] },
  { id: 'W1-W2', label: 'Bobina W1', iecPair: ['W1', 'W2'], numericPair: ['3', '6'] },
  { id: 'U3-U4', label: 'Bobina U2', iecPair: ['U3', 'U4'], numericPair: ['7', '10'] },
  { id: 'V3-V4', label: 'Bobina V2', iecPair: ['V3', 'V4'], numericPair: ['8', '11'] },
  { id: 'W3-W4', label: 'Bobina W2', iecPair: ['W3', 'W4'], numericPair: ['9', '12'] },
];

export const MOTOR_CLOSING_LABELS: Readonly<Record<MotorClosingType, string>> = {
  Y: 'Estrela (Y)',
  DELTA: 'Triângulo (Δ)',
  YY: 'Duplo-Estrela (YY)',
  DD: 'Duplo-Triângulo (ΔΔ)',
  Y_SERIE: 'Estrela Série (Y)',
  DELTA_SERIE: 'Triângulo Série (Δ)',
};

export const MOTOR_FAULT_LABELS: Readonly<Record<MotorFaultType, string>> = {
  NONE: 'Normal (Sem Falha)',
  WET_INSULATION: 'Umidade na Isolação',
  GROUND_SHORT: 'Curto à Carcaça (Massa)',
  OPEN_WINDING: 'Bobina Rompida (Aberta)',
  PHASE_TO_PHASE_SHORT: 'Curto Entre Fases',
  UNBALANCED_WINDING: 'Espiras em Curto (Desequilíbrio)',
  WRONG_TERMINAL_CONNECTION: 'Fechamento Errado na Caixa',
};

export const MOTOR_SIM_FAULT_LABELS: Readonly<Record<MotorSimulationFault, string>> = {
  OVERVOLTAGE_COIL: 'Sobretensão na Bobina (Risco de Queima!)',
  UNDERVOLTAGE_COIL: 'Subtensão na Bobina (Motor Fraco / Sem Torque)',
  SHORT_CIRCUIT: 'Curto-Circuito Direto Entre Fases!',
  OPEN_COIL_PATH: 'Bobina Desconectada / Falta de Fase Interna',
  GROUND_SHORT_TRIP: 'Curto à Massa (Disparo de DR / Disjuntor!)',
  PHASE_SHORT_TRIP: 'Curto Entre Bobinas Internas!',
};

export const MOTOR_DEFAULT_NAMEPLATE_6: MotorNameplate = {
  model: 'WEG W22 IR3 Premium',
  powerLabel: '5 CV / 3,7 kW',
  voltageLabel: '220/380 V',
  nominalCoilVoltageV: 220,
  nominalCurrentA: 13.8,
  nominalFreqHz: 60,
  nominalRpm: 1745,
  poles: 4,
  ipRating: 'IP55',
  insulationClass: 'F (155°C)',
};

export const MOTOR_DEFAULT_NAMEPLATE_12: MotorNameplate = {
  model: 'WEG W22 12 Pontas',
  powerLabel: '10 CV / 7,5 kW',
  voltageLabel: '220/380/440/760 V',
  nominalCoilVoltageV: 220,
  nominalCurrentA: 26.4,
  nominalFreqHz: 60,
  nominalRpm: 1760,
  poles: 4,
  ipRating: 'IP55',
  insulationClass: 'F (155°C)',
};
