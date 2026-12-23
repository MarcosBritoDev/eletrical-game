export type PneumaticsDifficulty = 'INICIANTE' | 'INTERMEDIARIO' | 'AVANCADO';

export type CylinderType = 'SINGLE_ACTING' | 'DOUBLE_ACTING';

export type ValveType = '3_2_NF' | '5_2_MONO' | '5_2_BI';

export type SolenoidId = 'Y1' | 'Y2' | 'Y3' | 'Y4';

export type SensorId = '1B1' | '1B2' | '2B1' | '2B2';

export type CylinderId = '1A' | '2A';

export type PneumaticsFaultType =
  | 'NONE'
  | 'LOW_PRESSURE'
  | 'BURNED_SOLENOID'
  | 'STUCK_VALVE'
  | 'DISCONNECTED_HOSE'
  | 'CLOGGED_FLOW_REGULATOR'
  | 'DEAD_MAGNETIC_SENSOR';

export type PneumaticsDiagMode = 'OPERATE' | 'VDC' | 'CONT';

export type PneumaticsControlMode =
  | 'MANUAL_ONLY'
  | 'DIRECT_S1_Y1'
  | 'BI_SOLENOID_S1_S2'
  | 'BIMANUAL_S1_AND_S2'
  | 'SENSOR_LAMP'
  | 'SEAL_K1'
  | 'AUTO_RETURN'
  | 'CONTINUOUS_CYCLE'
  | 'SEQ_A_B'
  | 'SEQ_AB_AB'
  | 'PLC_BRIDGE';

export interface CylinderState {
  readonly id: CylinderId;
  readonly label: string;
  readonly type: CylinderType;
  /** Posição normalizada: 0.0 (recuado) a 1.0 (avançado). */
  readonly position: number;
  /** Reguladora de fluxo no avanço (0% a 100%). */
  readonly flowExtendPct: number;
  /** Reguladora de fluxo no recuo (0% a 100%). */
  readonly flowRetractPct: number;
  /** Pressão mínima para vencer a carga (bar). */
  readonly minLoadBar: number;
  /** Sensor magnético recuado (pos <= 0.05). */
  readonly sensorRetractedId: SensorId;
  /** Sensor magnético avançado (pos >= 0.95). */
  readonly sensorExtendedId: SensorId;
  readonly sensorRetractedActive: boolean;
  readonly sensorExtendedActive: boolean;
  readonly sensorRetractedDead: boolean;
  readonly sensorExtendedDead: boolean;
  readonly hoseDisconnected: boolean;
}

export interface ValveState {
  readonly id: string;
  readonly cylinderId: CylinderId;
  readonly type: ValveType;
  /** Estado lógico do carretel: false = repouso/recuo, true = acionado/avanço. */
  readonly actuated: boolean;
  readonly extendSolenoid: SolenoidId;
  readonly retractSolenoid?: SolenoidId;
  readonly extendEnergized: boolean;
  readonly retractEnergized: boolean;
  readonly overridePressed: boolean;
  readonly extendSolenoidBurned: boolean;
  readonly retractSolenoidBurned: boolean;
  readonly stuck: boolean;
}

export interface PneumaticsMeasurement {
  readonly mode: 'VDC' | 'CONT';
  readonly target: string;
  readonly display: string;
  readonly quality: 'OK' | 'WARN' | 'FAIL';
  readonly note: string;
}

export interface PneumaticsWireStep {
  readonly id: string;
  readonly label: string;
  readonly connected: boolean;
}

export interface PneumaticsSimulationState {
  readonly airMainOn: boolean;
  /** Pressão ajustada no regulador FRL (0.0 a 8.0 bar). */
  readonly frlBar: number;
  /** Pressão efetiva entregue às válvulas (cai em vazamento). */
  readonly lineBar: number;
  readonly cylinders: readonly CylinderState[];
  readonly valves: readonly ValveState[];
  readonly s1Pressed: boolean;
  readonly s2Pressed: boolean;
  readonly s0Pressed: boolean;
  readonly k1Latched: boolean;
  readonly h1LampOn: boolean;
  readonly plcQ00: boolean;
  readonly plcQ01: boolean;
  readonly controlMode: PneumaticsControlMode;
  readonly wires: readonly PneumaticsWireStep[];
  readonly fault: PneumaticsFaultType;
  readonly blindFaultPool?: readonly PneumaticsFaultType[];
  readonly cyclePhase: number;
  readonly cyclesCompleted: number;
  readonly hasExtendedOnce: boolean;
  readonly hasRetractedAfterExtend: boolean;
  readonly overrideTested: boolean;
  readonly lastMeasurement: PneumaticsMeasurement | null;
  readonly measurementsHistory: readonly PneumaticsMeasurement[];
  readonly submittedDiagnosis: PneumaticsFaultType | null;
  readonly repaired: boolean;
  readonly simTimeMs: number;
}

export interface PneumaticsTutorialStep {
  readonly id: string;
  readonly instruction: string;
  readonly validate: (state: PneumaticsSimulationState) => boolean;
}

export interface PneumaticsLevelDefinition {
  readonly id: string;
  readonly module: number;
  readonly order: number;
  readonly orderNumber?: string;
  readonly title: string;
  readonly difficulty: PneumaticsDifficulty;
  readonly briefing: string;
  readonly conceptSummary: string;
  readonly maxScore: number;
  readonly parTimeSec: number;
  readonly initialAirMainOn?: boolean;
  readonly initialFrlBar?: number;
  readonly initialControlMode: PneumaticsControlMode;
  readonly initialCylinders: readonly (Pick<
    CylinderState,
    'id' | 'label' | 'type' | 'sensorRetractedId' | 'sensorExtendedId'
  > &
    Partial<CylinderState>)[];
  readonly initialValves: readonly (Pick<
    ValveState,
    'id' | 'cylinderId' | 'type' | 'extendSolenoid'
  > &
    Partial<ValveState>)[];
  readonly initialWires?: readonly PneumaticsWireStep[];
  readonly initialFault?: PneumaticsFaultType;
  readonly blindFaultPool?: readonly PneumaticsFaultType[];
  readonly hideFaultHint?: boolean;
  readonly showWiringChecklist?: boolean;
  readonly showMaintenanceControls?: boolean;
  readonly showPlcBridge?: boolean;
  readonly showDiagnosisSelector?: boolean;
  readonly tutorialSteps?: readonly PneumaticsTutorialStep[];
  readonly checkWin: (state: PneumaticsSimulationState) => {
    readonly won: boolean;
    readonly progress: number;
    readonly message: string;
  };
}

export const PNEUMATICS_FAULT_LABELS: Readonly<Record<PneumaticsFaultType, string>> = {
  NONE: 'Normal (Sem Falha)',
  LOW_PRESSURE: 'Pressão Baixa / FRL Fechado',
  BURNED_SOLENOID: 'Solenoide Queimada (Aberta)',
  STUCK_VALVE: 'Carretel da Válvula Travado',
  DISCONNECTED_HOSE: 'Mangueira Solta / Vazamento',
  CLOGGED_FLOW_REGULATOR: 'Reguladora de Fluxo Fechada',
  DEAD_MAGNETIC_SENSOR: 'Sensor Magnético Morto',
};
