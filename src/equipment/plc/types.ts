export type PlcInputAddress = 'I0.0' | 'I0.1' | 'I0.2' | 'I0.3' | 'I0.4' | 'I0.5';
export type PlcOutputAddress = 'Q0.0' | 'Q0.1' | 'Q0.2' | 'Q0.3';
export type PlcMemoryAddress = 'M0.0' | 'M0.1' | 'M0.2' | 'M0.3';
export type PlcBitAddress = PlcInputAddress | PlcOutputAddress | PlcMemoryAddress;

export const PLC_INPUT_ADDRESSES: readonly PlcInputAddress[] = [
  'I0.0',
  'I0.1',
  'I0.2',
  'I0.3',
  'I0.4',
  'I0.5',
];

export const PLC_OUTPUT_ADDRESSES: readonly PlcOutputAddress[] = [
  'Q0.0',
  'Q0.1',
  'Q0.2',
  'Q0.3',
];

export const PLC_MEMORY_ADDRESSES: readonly PlcMemoryAddress[] = [
  'M0.0',
  'M0.1',
  'M0.2',
  'M0.3',
];

export const PLC_ALL_BIT_ADDRESSES: readonly PlcBitAddress[] = [
  ...PLC_INPUT_ADDRESSES,
  ...PLC_OUTPUT_ADDRESSES,
  ...PLC_MEMORY_ADDRESSES,
];

export type PlcRunMode = 'RUN' | 'STOP';

export type PlcScanPhase = 'IDLE' | 'READ_INPUTS' | 'EXEC_RUNG' | 'WRITE_OUTPUTS';

export type PlcContactKind = 'NO_CONTACT' | 'NC_CONTACT' | 'P_EDGE' | 'N_EDGE';

export type PlcOutputKind = 'COIL' | 'SET_COIL' | 'RESET_COIL';

export type PlcTimerKind = 'TON' | 'TOF' | 'TP';

export type PlcCounterKind = 'CTU' | 'CTUD';

export type PlcComparatorOp = '==' | '>=' | '>' | '<=' | '<';

export type PlcInstructionKind =
  | PlcContactKind
  | PlcOutputKind
  | PlcTimerKind
  | PlcCounterKind
  | 'CMP';

export type PlcFaultKind =
  | 'DEAD_INPUT'
  | 'DEAD_OUTPUT'
  | 'WRONG_ADDRESS'
  | 'STUCK_BIT'
  | 'DOUBLE_COIL'
  | 'INVERTED_FIELD_NC'
  | 'SHORT_PT';

export interface PlcFaultSpec {
  readonly id: string;
  readonly kind: PlcFaultKind;
  /** Endereço alvo (ex.: 'I0.0', 'Q0.0', 'M0.0', ou id de timer 'T1') */
  readonly target: string;
  /** Valor esperado/correto opcional para referência da OS */
  readonly note?: string;
}

export type PlcFieldDeviceKind = 'PUSHBUTTON_NO' | 'PUSHBUTTON_NC' | 'SELECTOR' | 'SENSOR' | 'LIMIT_SWITCH' | 'THERMAL_RELAY';

export interface PlcFieldInputDevice {
  readonly address: PlcInputAddress;
  readonly tag: string;
  readonly label: string;
  readonly kind: PlcFieldDeviceKind;
  /** Estado físico padrão em repouso (ex.: NF = true quando não pressionado) */
  readonly normallyClosed?: boolean;
  /** Se verdadeiro, botão mantém estado ao clicar (retenção) */
  readonly latching?: boolean;
}

export type PlcFieldOutputKind = 'LAMP' | 'MOTOR' | 'CONTACTOR' | 'VALVE' | 'SIREN';

export interface PlcFieldOutputDevice {
  readonly address: PlcOutputAddress;
  readonly tag: string;
  readonly label: string;
  readonly kind: PlcFieldOutputKind;
  readonly color?: 'green' | 'amber' | 'red' | 'blue';
}

export interface LadderContactNode {
  readonly id: string;
  readonly kind: PlcContactKind;
  readonly address: string; // PlcBitAddress ou 'T1' / 'C1'
}

export interface LadderComparatorNode {
  readonly id: string;
  readonly kind: 'CMP';
  readonly sourceId: string; // id do contador (ex.: 'C1')
  readonly op: PlcComparatorOp;
  readonly value: number;
}

export type LadderConditionNode = LadderContactNode | LadderComparatorNode;

/** Um ramo OR pode conter uma ou mais condições em série (AND) */
export interface LadderBranch {
  readonly id: string;
  readonly nodes: readonly LadderConditionNode[];
}

export interface LadderCoilOutput {
  readonly kind: PlcOutputKind;
  readonly address: PlcOutputAddress | PlcMemoryAddress;
}

export interface LadderTimerOutput {
  readonly kind: PlcTimerKind;
  readonly id: string; // ex.: 'T1'
  readonly ptMs: number;
}

export interface LadderCounterOutput {
  readonly kind: PlcCounterKind;
  readonly id: string; // ex.: 'C1'
  readonly pv: number;
  /** Condição opcional para Reset (R) do contador */
  readonly resetAddress?: PlcBitAddress;
  /** Condição opcional para Contagem Decrescente (CD) no CTUD */
  readonly countDownAddress?: PlcBitAddress;
}

export type LadderOutputNode =
  | LadderCoilOutput
  | LadderTimerOutput
  | LadderCounterOutput;

export interface LadderRung {
  readonly id: string;
  readonly comment?: string;
  /** Ramos em paralelo (OR). Se vazio, energia flui direto da barra esquerda. */
  readonly branches: readonly LadderBranch[];
  readonly output: LadderOutputNode;
  readonly locked?: boolean;
}

export interface PlcTimerState {
  readonly id: string;
  readonly kind: PlcTimerKind;
  readonly ptMs: number;
  readonly etMs: number;
  readonly q: boolean;
  readonly prevIn: boolean;
}

export interface PlcCounterState {
  readonly id: string;
  readonly kind: PlcCounterKind;
  readonly pv: number;
  readonly cv: number;
  readonly q: boolean;
  readonly prevCu: boolean;
  readonly prevCd: boolean;
}

export interface PlcPowerFlowSnapshot {
  /** IDs de rungs cujo resultado lógico (saída) está energizado */
  readonly activeRungs: Readonly<Record<string, boolean>>;
  /** IDs de nós (contato/comparador) conduzindo energia */
  readonly activeNodes: Readonly<Record<string, boolean>>;
  /** IDs de ramos paralelos conduzindo energia */
  readonly activeBranches: Readonly<Record<string, boolean>>;
  /** Rungs com conflito de dupla bobina detectado */
  readonly doubleCoilAddresses: readonly string[];
}

export interface PlcScanState {
  readonly phase: PlcScanPhase;
  readonly activeRungIndex: number;
  readonly cycleCount: number;
  readonly stepMode: boolean;
}

export interface PlcSimulationState {
  readonly runMode: PlcRunMode;
  /** Estado físico acionado pelo usuário (antes de defeitos / NF) */
  readonly fieldPressed: Readonly<Record<PlcInputAddress, boolean>>;
  /** Imagem de entrada efetivamente lida no início do SCAN */
  readonly inputs: Readonly<Record<PlcInputAddress, boolean>>;
  /** Imagem de saída lógica escrita pelas rungs */
  readonly outputImage: Readonly<Record<PlcOutputAddress, boolean>>;
  /** Saídas físicas reais (após defeitos DEAD_OUTPUT / STUCK_BIT) */
  readonly physicalOutputs: Readonly<Record<PlcOutputAddress, boolean>>;
  /** Bits de memória interna M0.x */
  readonly memories: Readonly<Record<PlcMemoryAddress, boolean>>;
  /** Memória de borda anterior indexada por id do nó */
  readonly edgePrev: Readonly<Record<string, boolean>>;
  readonly timers: Readonly<Record<string, PlcTimerState>>;
  readonly counters: Readonly<Record<string, PlcCounterState>>;
  readonly rungs: readonly LadderRung[];
  readonly activeFaults: readonly PlcFaultSpec[];
  readonly powerFlow: PlcPowerFlowSnapshot;
  readonly scan: PlcScanState;
  readonly simTimeMs: number;
  /** Contagem de pulsos / bordas observadas para testes/metas */
  readonly q00RisingEdges: number;
  readonly q00FallingEdges: number;
}

export interface PlcUIState {
  readonly pressedHistory: readonly PlcInputAddress[];
  readonly toggledRunMode: boolean;
  readonly scanStepsExecuted: number;
  readonly repairedFaults: readonly string[];
  readonly identifiedAddresses: readonly string[];
  readonly observedQ00On: boolean;
  readonly observedQ00Off: boolean;
  readonly observedQ01On: boolean;
  readonly observedMemoryOn: boolean;
  readonly maxCounterCv: number;
  readonly minCounterCvAfterInc: number;
  readonly timerReachedDone: boolean;
  readonly blinkCyclesObserved: number;
  readonly flipFlopToggles: number;
  readonly holdMs: number;
  readonly toolMode: 'run' | 'edit' | 'diagnose';
}

export interface PlcTutorialStep {
  readonly id: string;
  readonly instruction: string;
  readonly validate: (state: PlcSimulationState, ui: PlcUIState) => boolean;
}

export interface PlcWinResult {
  readonly won: boolean;
  readonly progress?: number;
  readonly message?: string;
}

export type PlcModule = 0 | 1 | 2 | 3 | 4;

export type PlcDifficulty = 'INICIANTE' | 'INTERMEDIARIO' | 'AVANCADO';

export interface PlcPaletteOptions {
  readonly allowEdit: boolean;
  readonly allowedAddresses?: readonly string[];
  readonly allowedInstructions?: readonly PlcInstructionKind[];
  readonly allowAddRung?: boolean;
  readonly allowAddBranch?: boolean;
  readonly allowDeleteRung?: boolean;
  readonly allowReorderRungs?: boolean;
  readonly allowEditTimerPt?: boolean;
  readonly allowEditCounterPv?: boolean;
  readonly allowRepairField?: boolean;
  readonly allowScanStep?: boolean;
}

export interface PlcLevelDefinition {
  readonly id: string;
  readonly module: PlcModule;
  readonly order: number;
  readonly title: string;
  readonly difficulty: PlcDifficulty;
  readonly briefing: string;
  readonly conceptSummary: string;
  readonly fieldInputs: readonly PlcFieldInputDevice[];
  readonly fieldOutputs: readonly PlcFieldOutputDevice[];
  readonly initialRungs: readonly LadderRung[];
  readonly initialRunMode?: PlcRunMode;
  readonly initialFaults?: readonly PlcFaultSpec[];
  /** Para fase p31 (plantão cego): pool de defeitos sorteáveis */
  readonly randomFaultPool?: readonly PlcFaultSpec[];
  readonly palette: PlcPaletteOptions;
  readonly tutorialSteps?: readonly PlcTutorialStep[];
  readonly winCondition: (state: PlcSimulationState, ui: PlcUIState) => PlcWinResult;
  readonly maxScore: number;
  readonly parTimeSec: number;
  readonly orderNumber?: string;
}

export function isInputAddress(addr: string): addr is PlcInputAddress {
  return (PLC_INPUT_ADDRESSES as readonly string[]).includes(addr);
}

export function isOutputAddress(addr: string): addr is PlcOutputAddress {
  return (PLC_OUTPUT_ADDRESSES as readonly string[]).includes(addr);
}

export function isMemoryAddress(addr: string): addr is PlcMemoryAddress {
  return (PLC_MEMORY_ADDRESSES as readonly string[]).includes(addr);
}
