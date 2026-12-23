export type HmiDifficulty = 'INICIANTE' | 'INTERMEDIARIO' | 'AVANCADO';

export type NetworkProtocol = 'ETHERNET' | 'RS485' | 'BOTH';

export type NetworkNodeKind = 'CLP' | 'IHM' | 'VFD' | 'REMOTE_IO' | 'SWITCH';

export type Rs485BaudRate = 9600 | 19200 | 38400;

export type Rs485Parity = 'NONE' | 'EVEN' | 'ODD';

export type HmiFaultType =
  | 'NONE'
  | 'WRONG_SUBNET_IP'
  | 'DUPLICATE_IP'
  | 'BROKEN_ETHERNET_CABLE'
  | 'WRONG_HMI_TAG'
  | 'DUPLICATE_SLAVE_ID'
  | 'BAUDRATE_MISMATCH'
  | 'MISSING_RS485_TERMINATOR'
  | 'INVERTED_AB_POLARITY';

export interface NetworkNode {
  readonly id: string;
  readonly label: string;
  readonly kind: NetworkNodeKind;
  // Ethernet
  readonly ip: string;
  readonly subnetMask: string;
  readonly gateway: string;
  readonly deviceName: string;
  readonly port?: number;
  readonly linkUp: boolean;
  readonly powered: boolean;
  // RS-485 / Modbus RTU
  readonly slaveId?: number;
  readonly baudRate?: Rs485BaudRate;
  readonly parity?: Rs485Parity;
  readonly terminator120Ohm?: boolean;
  readonly isBusEndpoint?: boolean;
  readonly abInverted?: boolean;
}

export type HmiElementKind =
  | 'HMI_BUTTON'
  | 'HMI_INDICATOR'
  | 'HMI_NUMERIC_INPUT'
  | 'HMI_NUMERIC_DISPLAY'
  | 'HMI_ALARM_BANNER';

export interface HmiElement {
  readonly id: string;
  readonly label: string;
  readonly kind: HmiElementKind;
  readonly boundTag: string;
  readonly expectedTag?: string;
}

export interface PlcTag {
  readonly name: string;
  readonly address: string;
  readonly kind: 'BOOL' | 'INT';
  readonly value: boolean | number;
  readonly description: string;
}

export interface NetworkValidationIssue {
  readonly code: HmiFaultType;
  readonly severity: 'ERROR' | 'WARN';
  readonly nodeId?: string;
  readonly message: string;
}

export interface NetworkDiagnostics {
  readonly ethernetOk: boolean;
  readonly rs485Ok: boolean;
  readonly hmiOnline: boolean;
  readonly issues: readonly NetworkValidationIssue[];
}

export interface HmiSimulationState {
  readonly protocol: NetworkProtocol;
  readonly nodes: readonly NetworkNode[];
  readonly tags: readonly PlcTag[];
  readonly elements: readonly HmiElement[];
  readonly alarmAcknowledged: boolean;
  readonly diagnostics: NetworkDiagnostics;
  readonly fault: HmiFaultType;
  readonly blindFaultPool?: readonly HmiFaultType[];
  readonly submittedDiagnosis: HmiFaultType | null;
  readonly selectedTab: 'ETHERNET' | 'RS485';
  readonly inspectedCableToggle: boolean;
  readonly simTimeMs: number;
}

export interface HmiTutorialStep {
  readonly id: string;
  readonly instruction: string;
  readonly validate: (state: HmiSimulationState) => boolean;
}

export interface HmiLevelDefinition {
  readonly id: string;
  readonly module: number;
  readonly order: number;
  readonly orderNumber?: string;
  readonly title: string;
  readonly difficulty: HmiDifficulty;
  readonly briefing: string;
  readonly conceptSummary: string;
  readonly maxScore: number;
  readonly parTimeSec: number;
  readonly protocol: NetworkProtocol;
  readonly initialNodes: readonly NetworkNode[];
  readonly initialTags: readonly PlcTag[];
  readonly initialElements: readonly HmiElement[];
  readonly initialFault?: HmiFaultType;
  readonly blindFaultPool?: readonly HmiFaultType[];
  readonly hideFaultHint?: boolean;
  readonly showTagBindingEditor?: boolean;
  readonly showDiagnosisSelector?: boolean;
  readonly tutorialSteps?: readonly HmiTutorialStep[];
  readonly checkWin: (state: HmiSimulationState) => {
    readonly won: boolean;
    readonly progress: number;
    readonly message: string;
  };
}

export const AVAILABLE_TAGS = ['M0.0', 'M0.1', 'Q0.0', 'I0.2', 'VW10', 'VW12', 'ALARM_01'] as const;

export const HMI_FAULT_LABELS: Readonly<Record<HmiFaultType, string>> = {
  NONE: 'Normal (Sem Falha)',
  WRONG_SUBNET_IP: 'IP em Sub-rede Diferente (###)',
  DUPLICATE_IP: 'Conflito de IP Duplicado',
  BROKEN_ETHERNET_CABLE: 'Cabo Ethernet Rompido (LINK Down)',
  WRONG_HMI_TAG: 'Tag Trocada na IHM',
  DUPLICATE_SLAVE_ID: 'Slave ID Modbus RTU Duplicado',
  BAUDRATE_MISMATCH: 'Baud Rate / Paridade Incompatível',
  MISSING_RS485_TERMINATOR: 'Falta Resistor de Terminação 120 Ω',
  INVERTED_AB_POLARITY: 'Polaridade A/B Invertida no RS-485',
};

export const DEFAULT_TAGS: readonly PlcTag[] = [
  { name: 'CMD_LIGAR', address: 'M0.0', kind: 'BOOL', value: false, description: 'Comando Bomba 1' },
  { name: 'CMD_BOMBA2', address: 'M0.1', kind: 'BOOL', value: false, description: 'Comando Bomba 2' },
  { name: 'STATUS_MOTOR', address: 'Q0.0', kind: 'BOOL', value: false, description: 'Motor Ligado' },
  { name: 'FALHA_TERMICA', address: 'I0.2', kind: 'BOOL', value: false, description: 'Relé Térmico' },
  { name: 'SETPOINT_HZ', address: 'VW10', kind: 'INT', value: 45, description: 'Receita (Hz)' },
  { name: 'CONTAGEM_CV', address: 'VW12', kind: 'INT', value: 120, description: 'Peças Produzidas' },
  { name: 'ALARM_01', address: 'ALARM_01', kind: 'BOOL', value: false, description: 'Alarme Ativo' },
];
