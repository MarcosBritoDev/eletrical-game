export type TargetMaterial = 'NONE' | 'METAL' | 'PLASTIC' | 'LIQUID';

export type TargetDistance = 'FAR' | 'NEAR';

export type SensorOutputMode = 'NA' | 'NF';

export type SensorPolarity = 'PNP' | 'NPN';

export type SensorSubtype =
  | 'INDUCTIVE'
  | 'CAPACITIVE'
  | 'PHOTO_DIFFUSE'
  | 'PHOTO_BARRIER_TX'
  | 'PHOTO_BARRIER_RX';

export type SensorFaultKind =
  | 'OPEN_NC_CONTACT'
  | 'WRONG_POLARITY_TYPE'
  | 'OPEN_WIRE'
  | 'NO_POWER';

export interface SensorFaultSpec {
  readonly componentId: string;
  readonly fault: SensorFaultKind;
  readonly note?: string;
}

export interface SensorTerminalRef {
  readonly componentId: string;
  readonly terminal: string;
}

export interface SensorWire {
  readonly id: string;
  readonly from: SensorTerminalRef;
  readonly to: SensorTerminalRef;
  readonly colorHex: string;
  readonly label?: string;
  readonly broken?: boolean;
}

export interface SensorWireColorOption {
  readonly id: 'BN' | 'BU' | 'BK' | 'WH' | 'L1' | 'N';
  readonly label: string;
  readonly shortLabel: string;
  readonly hex: string;
}

/** Padrão IEC 60947-5-2 para cabos de sensores + alimentação CA */
export const SENSOR_WIRE_COLORS: readonly SensorWireColorOption[] = [
  { id: 'BN', label: 'Marrom (BN · +24V)', shortLabel: 'BN', hex: '#92400e' },
  { id: 'BU', label: 'Azul (BU · 0V)', shortLabel: 'BU', hex: '#2563eb' },
  { id: 'BK', label: 'Preto (BK · NA)', shortLabel: 'BK', hex: '#18181b' },
  { id: 'WH', label: 'Branco (WH · NF)', shortLabel: 'WH', hex: '#f1f5f9' },
  { id: 'L1', label: 'Vermelho (L1 · 220V)', shortLabel: 'L1', hex: '#ef4444' },
  { id: 'N', label: 'Cinza (N · Neutro)', shortLabel: 'N', hex: '#64748b' },
];

export type SensorComponentKind =
  | 'DC_POWER_SOURCE'
  | 'LIMIT_SWITCH'
  | 'PROXIMITY_SENSOR'
  | 'RELAY_INTERFACE'
  | 'LAMP'
  | 'CONTACTOR'
  | 'MOTOR';

interface BaseSensorComponent {
  readonly id: string;
  readonly kind: SensorComponentKind;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly fault?: SensorFaultKind | null;
}

export interface DcPowerSourceComponent extends BaseSensorComponent {
  readonly kind: 'DC_POWER_SOURCE';
  readonly acPresent: boolean;
  readonly outputOk: boolean;
}

export interface LimitSwitchComponent extends BaseSensorComponent {
  readonly kind: 'LIMIT_SWITCH';
  readonly actuated: boolean;
}

export interface ProximitySensorComponent extends BaseSensorComponent {
  readonly kind: 'PROXIMITY_SENSOR';
  readonly subtype: SensorSubtype;
  readonly polarity: SensorPolarity;
  readonly outputMode?: SensorOutputMode;
  readonly wiresCount: 3 | 4;
  readonly powered: boolean;
  readonly detecting: boolean;
  readonly outputActive: boolean;
  readonly beamOk?: boolean;
  /** ID do receptor correspondente (para PHOTO_BARRIER_TX) */
  readonly pairId?: string;
}

export interface RelayInterfaceComponent extends BaseSensorComponent {
  readonly kind: 'RELAY_INTERFACE';
  readonly energized: boolean;
}

export interface LampComponent extends BaseSensorComponent {
  readonly kind: 'LAMP';
  readonly color: 'green' | 'amber' | 'red' | 'blue';
  readonly voltageType: 'DC' | 'AC';
  readonly lit: boolean;
}

export interface ContactorComponent extends BaseSensorComponent {
  readonly kind: 'CONTACTOR';
  readonly energized: boolean;
}

export interface MotorComponent extends BaseSensorComponent {
  readonly kind: 'MOTOR';
  readonly running: boolean;
}

export type SensorComponent =
  | DcPowerSourceComponent
  | LimitSwitchComponent
  | ProximitySensorComponent
  | RelayInterfaceComponent
  | LampComponent
  | ContactorComponent
  | MotorComponent;

export interface SensorSimulationState {
  readonly components: readonly SensorComponent[];
  readonly wires: readonly SensorWire[];
  readonly targetMaterial: TargetMaterial;
  readonly targetDistance: TargetDistance;
  readonly targetNear: boolean;
  readonly acSupplyOn: boolean;
  readonly shortCircuit: boolean;
  readonly shortMessage: string;
  readonly simTimeMs: number;
  /** Potenciais resolvidos por terminal: chave `${componentId}:${terminal}` */
  readonly potentials: Readonly<Record<string, readonly ElectricalPotential[]>>;
}

export type ElectricalPotential = 'POS24' | 'NEG0' | 'AC_L' | 'AC_N';

export type SensorToolMode = 'connect' | 'remove' | 'probe_red' | 'probe_black' | 'replace';

export type SensorMultimeterMode = 'OFF' | 'VDC' | 'VAC' | 'CONT';

export interface SensorUIState {
  readonly toolMode: SensorToolMode;
  readonly multimeterMode: SensorMultimeterMode;
  readonly probeRed: SensorTerminalRef | null;
  readonly probeBlack: SensorTerminalRef | null;
  readonly lastVdcReading: number | null;
  readonly lastVacReading: number | null;
  readonly lastContinuityReading: boolean | null;
  readonly testedMaterials: readonly TargetMaterial[];
  readonly testedNearOff: boolean;
  readonly testedFar: boolean;
  readonly replacedComponents: readonly string[];
  readonly pendingFrom: SensorTerminalRef | null;
  readonly measuredDcSourceOk: boolean;
  readonly measuredSensorFault: boolean;
  readonly testedContinuityOff: boolean;
  readonly holdMs: number;
}

export interface SensorTutorialStep {
  readonly id: string;
  readonly instruction: string;
  readonly highlightTerminals?: readonly SensorTerminalRef[];
  readonly highlightTool?: SensorToolMode | SensorMultimeterMode;
  readonly validate: (state: SensorSimulationState, uiState: SensorUIState) => boolean;
}

export interface SensorWinResult {
  readonly won: boolean;
  readonly progress?: number;
  readonly message?: string;
}

export type SensorModule = 0 | 1 | 2 | 3 | 4;

export type SensorDifficulty = 'INICIANTE' | 'INTERMEDIARIO' | 'AVANCADO';

export interface SensorLevelPenalties {
  readonly shortCircuit: number;
  readonly energizedContinuity: number;
  readonly unnecessaryReplacement: number;
}

export interface SensorLevelDefinition {
  readonly id: string;
  readonly module: SensorModule;
  readonly order: number;
  readonly title: string;
  readonly difficulty: SensorDifficulty;
  readonly briefing: string;
  readonly conceptSummary: string;
  readonly components: readonly SensorComponent[];
  readonly initialWires: readonly SensorWire[];
  readonly faults?: readonly SensorFaultSpec[];
  readonly tutorialSteps?: readonly SensorTutorialStep[];
  readonly initialTargetMaterial?: TargetMaterial;
  readonly initialTargetDistance?: TargetDistance;
  readonly initialTargetNear?: boolean;
  readonly initialAcSupplyOn?: boolean;
  readonly winCondition: (
    state: SensorSimulationState,
    uiState: SensorUIState
  ) => SensorWinResult;
  readonly maxScore: number;
  readonly penalties: SensorLevelPenalties;
  readonly parTimeSec: number;
  readonly allowReplace?: boolean;
}

export function sensorTerminalKey(ref: SensorTerminalRef): string {
  return `${ref.componentId}:${ref.terminal}`;
}

export function areSensorTerminalsEqual(
  a: SensorTerminalRef | null,
  b: SensorTerminalRef | null
): boolean {
  if (!a || !b) {
    return false;
  }
  return a.componentId === b.componentId && a.terminal === b.terminal;
}

export function getComponentTerminals(component: SensorComponent): readonly string[] {
  switch (component.kind) {
    case 'DC_POWER_SOURCE':
      return ['L1', 'N', '+24V', '0V'];
    case 'LIMIT_SWITCH':
      return ['13', '14', '21', '22'];
    case 'PROXIMITY_SENSOR':
      if (component.subtype === 'PHOTO_BARRIER_TX') {
        return ['BN', 'BU'];
      }
      return component.wiresCount === 4 ? ['BN', 'BU', 'BK', 'WH'] : ['BN', 'BU', 'BK'];
    case 'RELAY_INTERFACE':
      return ['A1', 'A2', '13', '14'];
    case 'LAMP':
      return ['X1', 'X2'];
    case 'CONTACTOR':
      return ['A1', 'A2', '1', '2', '3', '4'];
    case 'MOTOR':
      return ['U', 'V'];
  }
}

export function getSensorTerminalLabel(component: SensorComponent, terminal: string): string {
  if (component.kind === 'PROXIMITY_SENSOR') {
    if (terminal === 'BN') return 'BN (+24V)';
    if (terminal === 'BU') return 'BU (0V)';
    if (terminal === 'BK') return 'BK (NA)';
    if (terminal === 'WH') return 'WH (NF)';
  }
  if (component.kind === 'LIMIT_SWITCH') {
    if (terminal === '13' || terminal === '14') return `${terminal} (NA)`;
    if (terminal === '21' || terminal === '22') return `${terminal} (NF)`;
  }
  return terminal;
}
