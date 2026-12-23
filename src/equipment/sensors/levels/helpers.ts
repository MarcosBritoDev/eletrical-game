import type {
  ContactorComponent,
  DcPowerSourceComponent,
  LampComponent,
  LimitSwitchComponent,
  MotorComponent,
  ProximitySensorComponent,
  RelayInterfaceComponent,
  SensorComponent,
  SensorOutputMode,
  SensorPolarity,
  SensorSimulationState,
  SensorSubtype,
  SensorWire,
} from '../types';

export const COLOR_BN = '#92400e';
export const COLOR_BU = '#2563eb';
export const COLOR_BK = '#18181b';
export const COLOR_WH = '#f1f5f9';
export const COLOR_L1 = '#ef4444';
export const COLOR_N = '#64748b';

export const DEFAULT_PENALTIES = {
  shortCircuit: 150,
  energizedContinuity: 100,
  unnecessaryReplacement: 300,
} as const;

export function makePsu(id = 'PS1', x = 80, y = 70): DcPowerSourceComponent {
  return {
    id,
    kind: 'DC_POWER_SOURCE',
    label: id,
    x,
    y,
    acPresent: false,
    outputOk: false,
  };
}

export function makeSensor(params: {
  id: string;
  label?: string;
  subtype: SensorSubtype;
  polarity?: SensorPolarity;
  outputMode?: SensorOutputMode;
  wiresCount?: 3 | 4;
  x: number;
  y: number;
  pairId?: string;
}): ProximitySensorComponent {
  return {
    id: params.id,
    kind: 'PROXIMITY_SENSOR',
    label: params.label ?? params.id,
    subtype: params.subtype,
    polarity: params.polarity ?? 'PNP',
    outputMode: params.outputMode ?? 'NA',
    wiresCount: params.wiresCount ?? 3,
    x: params.x,
    y: params.y,
    powered: false,
    detecting: false,
    outputActive: false,
    pairId: params.pairId,
  };
}

export function makeLimitSwitch(id = 'FC1', x = 320, y = 160): LimitSwitchComponent {
  return {
    id,
    kind: 'LIMIT_SWITCH',
    label: id,
    x,
    y,
    actuated: false,
  };
}

export function makeRelay(id = 'KA1', x = 560, y = 160): RelayInterfaceComponent {
  return {
    id,
    kind: 'RELAY_INTERFACE',
    label: id,
    x,
    y,
    energized: false,
  };
}

export function makeLamp(params: {
  id: string;
  label?: string;
  color?: 'green' | 'amber' | 'red' | 'blue';
  voltageType?: 'DC' | 'AC';
  x: number;
  y: number;
}): LampComponent {
  return {
    id: params.id,
    kind: 'LAMP',
    label: params.label ?? params.id,
    color: params.color ?? 'green',
    voltageType: params.voltageType ?? 'DC',
    x: params.x,
    y: params.y,
    lit: false,
  };
}

export function makeContactor(id = 'K1', x = 700, y = 160): ContactorComponent {
  return {
    id,
    kind: 'CONTACTOR',
    label: id,
    x,
    y,
    energized: false,
  };
}

export function makeMotor(id = 'M1', x = 700, y = 310): MotorComponent {
  return {
    id,
    kind: 'MOTOR',
    label: id,
    x,
    y,
    running: false,
  };
}

export function w(
  id: string,
  fromComp: string,
  fromTerm: string,
  toComp: string,
  toTerm: string,
  colorHex: string,
  broken = false
): SensorWire {
  return {
    id,
    from: { componentId: fromComp, terminal: fromTerm },
    to: { componentId: toComp, terminal: toTerm },
    colorHex,
    broken,
  };
}

export function acFeedWires(psuId = 'PS1'): SensorWire[] {
  return [
    w('ac-l1', 'AC_BUS', 'L1', psuId, 'L1', COLOR_L1),
    w('ac-n', 'AC_BUS', 'N', psuId, 'N', COLOR_N),
  ];
}

export function getComp<T extends SensorComponent>(
  state: SensorSimulationState,
  id: string
): T | undefined {
  return state.components.find((c) => c.id === id) as T | undefined;
}

export function isLampLit(state: SensorSimulationState, id: string): boolean {
  const lamp = getComp<LampComponent>(state, id);
  return Boolean(lamp?.lit);
}

export function isSensorDetecting(state: SensorSimulationState, id: string): boolean {
  const sensor = getComp<ProximitySensorComponent>(state, id);
  return Boolean(sensor?.detecting);
}

export function isSensorPowered(state: SensorSimulationState, id: string): boolean {
  const sensor = getComp<ProximitySensorComponent>(state, id);
  return Boolean(sensor?.powered);
}

export function isRelayEnergized(state: SensorSimulationState, id: string): boolean {
  const relay = getComp<RelayInterfaceComponent>(state, id);
  return Boolean(relay?.energized);
}

export function isContactorEnergized(state: SensorSimulationState, id: string): boolean {
  const contactor = getComp<ContactorComponent>(state, id);
  return Boolean(contactor?.energized);
}

export function isMotorRunning(state: SensorSimulationState, id: string): boolean {
  const motor = getComp<MotorComponent>(state, id);
  return Boolean(motor?.running);
}
