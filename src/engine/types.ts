export type Potential = 'R' | 'S' | 'T' | 'N' | 'PE';

export type WireColor = 'R' | 'S' | 'T' | 'N' | 'PE' | 'CMD';

export const WIRE_COLORS: Record<
  WireColor,
  { hex: string; label: string; shortLabel: string; description: string }
> = {
  R: {
    hex: '#18181b',
    label: 'Preto (Fase R / L1)',
    shortLabel: 'R',
    description: 'Fase L1 — 380V / 220V',
  },
  S: {
    hex: '#64748b',
    label: 'Cinza (Fase S / L2)',
    shortLabel: 'S',
    description: 'Fase L2 — 380V / 220V',
  },
  T: {
    hex: '#854d27',
    label: 'Marrom (Fase T / L3)',
    shortLabel: 'T',
    description: 'Fase L3 — 380V / 220V',
  },
  N: {
    hex: '#38bdf8',
    label: 'Azul-Claro (Neutro)',
    shortLabel: 'N',
    description: 'Condutor Neutro (0V)',
  },
  PE: {
    hex: '#22c55e',
    label: 'Verde (Terra / PE)',
    shortLabel: 'PE',
    description: 'Condutor de Proteção',
  },
  CMD: {
    hex: '#ef4444',
    label: 'Vermelho (Comando)',
    shortLabel: 'CMD',
    description: 'Circuito de Comando CA',
  },
};

export type ComponentType =
  | 'supply'
  | 'breaker'
  | 'contactor'
  | 'thermal_relay'
  | 'button'
  | 'lamp'
  | 'motor';

export type FaultKind =
  | 'none'
  | 'open_coil'
  | 'open_no_contact'
  | 'open_nc_contact'
  | 'welded_no_contact';

export interface TerminalDef {
  /** Unique ID: `${componentId}:${label}` */
  id: string;
  componentId: string;
  label: string;
  kind: 'power' | 'coil' | 'aux' | 'ground';
  /** Relative offset inside component SVG coordinate box */
  x: number;
  y: number;
  side: 'top' | 'bottom' | 'left' | 'right';
}

export interface BaseComponent {
  id: string;
  tag: string;
  type: ComponentType;
  label: string;
  /** Position in SVG panel canvas coordinates */
  x: number;
  y: number;
  width: number;
  height: number;
  terminals: TerminalDef[];
  /** Hidden or injected internal fault for troubleshooting levels */
  fault?: FaultKind;
  /** Optional flag indicating if player can replace this component */
  replaceable?: boolean;
}

export interface SupplyComponent extends BaseComponent {
  type: 'supply';
}

export interface BreakerComponent extends BaseComponent {
  type: 'breaker';
  closed: boolean;
  tripped: boolean;
  tripReason?: 'short_circuit' | 'overload';
}

export interface ContactorComponent extends BaseComponent {
  type: 'contactor';
  energized: boolean;
  /** Tracks coil voltage applied across A1/A2 */
  coilVoltage: number;
}

export interface ThermalRelayComponent extends BaseComponent {
  type: 'thermal_relay';
  settingAmps: number;
  /** 0 to 100 — trips at 100 */
  heatLevel: number;
  tripped: boolean;
  measuredCurrent: number;
}

export interface ButtonComponent extends BaseComponent {
  type: 'button';
  variant: 'NO' | 'NC';
  color: 'green' | 'red' | 'yellow' | 'blue';
  pressed: boolean;
  /** Whether this button is mounted on the front door */
  onDoor?: boolean;
}

export interface LampComponent extends BaseComponent {
  type: 'lamp';
  color: 'green' | 'red' | 'yellow' | 'blue';
  lit: boolean;
  voltage: number;
  onDoor?: boolean;
}

export type MotorStatus =
  | 'stopped'
  | 'forward'
  | 'reverse'
  | 'single_phase'
  | 'overcurrent';

export interface MotorComponent extends BaseComponent {
  type: 'motor';
  status: MotorStatus;
  rpm: number;
  nominalAmps: number;
  loadFactor: number;
  phaseCurrents: {
    U: number;
    V: number;
    W: number;
  };
  /** Visual rotor angle in degrees */
  angle: number;
  /** Connected phases snapshot for diagnostics */
  connectedPhases: {
    U: Potential[];
    V: Potential[];
    W: Potential[];
  };
}

export type ElectricalComponent =
  | SupplyComponent
  | BreakerComponent
  | ContactorComponent
  | ThermalRelayComponent
  | ButtonComponent
  | LampComponent
  | MotorComponent;

export interface Wire {
  id: string;
  from: string;
  to: string;
  color: WireColor;
  locked?: boolean;
}

export interface ShortCircuitInfo {
  active: boolean;
  phases: Potential[];
  nodeId: string;
  message: string;
}

export interface SimulationEvent {
  type: 'trip_short' | 'trip_overload' | 'reset' | 'component_replaced' | 'fault' | 'info';
  message: string;
  timestamp: number;
}

export interface WireElectricalState {
  energized: boolean;
  potentials: Potential[];
  current: number;
}

export interface SimulationState {
  components: ElectricalComponent[];
  wires: Wire[];
  nodePotentials: Record<string, Potential[]>;
  wireStates: Record<string, WireElectricalState>;
  shortCircuit: ShortCircuitInfo | null;
  lastEvent: SimulationEvent | null;
  tickCount: number;
  simTimeMs: number;
  voltageSpec: {
    lineToLine: number;
    lineToNeutral: number;
    coilVoltage: number;
  };
}

export interface MultimeterReading {
  mode: 'voltage' | 'continuity' | 'current';
  value: number;
  unit: 'V' | 'Ω' | 'A';
  display: string;
  continuityBeep?: boolean;
  note?: string;
}

/* ============================================================================
 * Etapa 2: Motor de Simulação Elétrica Industrial (Domínio IEC desacoplado)
 * ============================================================================ */

export type TerminalRef = `${string}:${string}`;

export type PhasePotential = 'R' | 'S' | 'T';

export type SupplyTerminal = PhasePotential | 'N' | 'PE';

export type IecComponentKind =
  | 'POWER_SOURCE'
  | 'BREAKER'
  | 'CONTACTOR'
  | 'PUSHBUTTON'
  | 'THERMAL_RELAY'
  | 'TIMER'
  | 'LAMP'
  | 'MOTOR';

export type IecFault =
  | 'NONE'
  | 'OPEN_COIL'
  | 'OPEN_NO_CONTACT'
  | 'WELDED_CONTACT'
  | 'BLOWN_FUSE';

export interface IecBaseComponent {
  readonly id: string;
  readonly kind: IecComponentKind;
  readonly label?: string;
  readonly fault?: IecFault;
}

export interface PowerSourceComponent extends IecBaseComponent {
  readonly kind: 'POWER_SOURCE';
  readonly lineToLineVoltage: number;
  readonly lineToNeutralVoltage: number;
}

export type BreakerState = 'closed' | 'open' | 'tripped';

export interface IecBreakerComponent extends IecBaseComponent {
  readonly kind: 'BREAKER';
  readonly state: BreakerState;
}

export interface IecContactorComponent extends IecBaseComponent {
  readonly kind: 'CONTACTOR';
  readonly energized: boolean;
}

export interface IecPushbuttonComponent extends IecBaseComponent {
  readonly kind: 'PUSHBUTTON';
  readonly contactType: 'NO' | 'NC';
  readonly pressed: boolean;
}

export interface IecThermalRelayComponent extends IecBaseComponent {
  readonly kind: 'THERMAL_RELAY';
  readonly settingCurrentA: number;
  readonly overloadAccumMs: number;
  readonly overloadTripThresholdMs?: number;
  readonly tripped: boolean;
  readonly measuredCurrentA: number;
}

export interface IecTimerComponent extends IecBaseComponent {
  readonly kind: 'TIMER';
  readonly delayMs: number;
  readonly elapsedMs: number;
  readonly energized: boolean;
  readonly contactClosed: boolean;
}

export interface IecLampComponent extends IecBaseComponent {
  readonly kind: 'LAMP';
  readonly lit: boolean;
}

export type IecMotorState =
  | 'STOPPED'
  | 'RUNNING_CW'
  | 'RUNNING_CCW'
  | 'SINGLE_PHASING'
  | 'SHORT_CIRCUIT';

export interface IecMotorComponent extends IecBaseComponent {
  readonly kind: 'MOTOR';
  readonly nominalCurrentA: number;
  readonly state: IecMotorState;
  readonly currentA: number;
  readonly connectedPhases: {
    readonly U: readonly PhasePotential[];
    readonly V: readonly PhasePotential[];
    readonly W: readonly PhasePotential[];
  };
}

export type IecComponent =
  | PowerSourceComponent
  | IecBreakerComponent
  | IecContactorComponent
  | IecPushbuttonComponent
  | IecThermalRelayComponent
  | IecTimerComponent
  | IecLampComponent
  | IecMotorComponent;

export interface IecWire {
  readonly id: string;
  readonly from: TerminalRef;
  readonly to: TerminalRef;
  readonly color: string;
}

export interface IecShortCircuitInfo {
  readonly active: boolean;
  readonly phases: readonly PhasePotential[];
  readonly message: string;
}

export interface IecSimulationState {
  readonly components: readonly IecComponent[];
  readonly wires: readonly IecWire[];
  readonly shortCircuit: IecShortCircuitInfo | null;
  readonly simTimeMs: number;
  readonly tickCount: number;
}

