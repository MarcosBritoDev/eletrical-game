import type {
  BreakerComponent,
  ButtonComponent,
  ContactorComponent,
  FaultKind,
  LampComponent,
  MotorComponent,
  SupplyComponent,
  TerminalDef,
  ThermalRelayComponent,
} from './types';

function makeTerm(
  componentId: string,
  label: string,
  kind: TerminalDef['kind'],
  x: number,
  y: number,
  side: TerminalDef['side']
): TerminalDef {
  return {
    id: `${componentId}:${label}`,
    componentId,
    label,
    kind,
    x,
    y,
    side,
  };
}

export function createSupply(id: string, x: number, y: number): SupplyComponent {
  const width = 460;
  const height = 56;
  return {
    id,
    tag: 'X0',
    type: 'supply',
    label: 'Barramento 3Φ+N+PE (380/220V)',
    x,
    y,
    width,
    height,
    terminals: [
      makeTerm(id, 'L1', 'power', 70, height, 'bottom'),
      makeTerm(id, 'L2', 'power', 150, height, 'bottom'),
      makeTerm(id, 'L3', 'power', 230, height, 'bottom'),
      makeTerm(id, 'N', 'power', 320, height, 'bottom'),
      makeTerm(id, 'PE', 'ground', 400, height, 'bottom'),
    ],
  };
}

export function createBreaker(
  id: string,
  tag: string,
  x: number,
  y: number,
  closed = false
): BreakerComponent {
  const width = 128;
  const height = 140;
  return {
    id,
    tag,
    type: 'breaker',
    label: 'Disjuntor Tripolar',
    x,
    y,
    width,
    height,
    closed,
    tripped: false,
    terminals: [
      makeTerm(id, 'L1', 'power', 26, 0, 'top'),
      makeTerm(id, 'L2', 'power', 64, 0, 'top'),
      makeTerm(id, 'L3', 'power', 102, 0, 'top'),
      makeTerm(id, 'T1', 'power', 26, height, 'bottom'),
      makeTerm(id, 'T2', 'power', 64, height, 'bottom'),
      makeTerm(id, 'T3', 'power', 102, height, 'bottom'),
    ],
  };
}

export function createContactor(
  id: string,
  tag: string,
  x: number,
  y: number,
  options?: { fault?: FaultKind; replaceable?: boolean; label?: string }
): ContactorComponent {
  const width = 196;
  const height = 152;
  return {
    id,
    tag,
    type: 'contactor',
    label: options?.label ?? 'Contator Tripolar',
    x,
    y,
    width,
    height,
    energized: false,
    coilVoltage: 0,
    fault: options?.fault ?? 'none',
    replaceable: options?.replaceable ?? true,
    terminals: [
      // Top row: L1, L2, L3, 13 (NA), 21 (NF), A1 (Bobina)
      makeTerm(id, 'L1', 'power', 22, 0, 'top'),
      makeTerm(id, 'L2', 'power', 54, 0, 'top'),
      makeTerm(id, 'L3', 'power', 86, 0, 'top'),
      makeTerm(id, '13', 'aux', 122, 0, 'top'),
      makeTerm(id, '21', 'aux', 150, 0, 'top'),
      makeTerm(id, 'A1', 'coil', 178, 0, 'top'),
      // Bottom row: T1, T2, T3, 14 (NA), 22 (NF), A2 (Bobina)
      makeTerm(id, 'T1', 'power', 22, height, 'bottom'),
      makeTerm(id, 'T2', 'power', 54, height, 'bottom'),
      makeTerm(id, 'T3', 'power', 86, height, 'bottom'),
      makeTerm(id, '14', 'aux', 122, height, 'bottom'),
      makeTerm(id, '22', 'aux', 150, height, 'bottom'),
      makeTerm(id, 'A2', 'coil', 178, height, 'bottom'),
    ],
  };
}

export function createThermalRelay(
  id: string,
  tag: string,
  x: number,
  y: number,
  settingAmps = 5.5
): ThermalRelayComponent {
  const width = 186;
  const height = 104;
  return {
    id,
    tag,
    type: 'thermal_relay',
    label: 'Relé Térmico',
    x,
    y,
    width,
    height,
    settingAmps,
    heatLevel: 0,
    tripped: false,
    measuredCurrent: 0,
    terminals: [
      makeTerm(id, 'L1', 'power', 22, 0, 'top'),
      makeTerm(id, 'L2', 'power', 54, 0, 'top'),
      makeTerm(id, 'L3', 'power', 86, 0, 'top'),
      makeTerm(id, '95', 'aux', 122, 0, 'top'),
      makeTerm(id, '97', 'aux', 158, 0, 'top'),
      makeTerm(id, 'T1', 'power', 22, height, 'bottom'),
      makeTerm(id, 'T2', 'power', 54, height, 'bottom'),
      makeTerm(id, 'T3', 'power', 86, height, 'bottom'),
      makeTerm(id, '96', 'aux', 122, height, 'bottom'),
      makeTerm(id, '98', 'aux', 158, height, 'bottom'),
    ],
  };
}

export function createButton(
  id: string,
  tag: string,
  x: number,
  y: number,
  variant: 'NO' | 'NC',
  color: 'green' | 'red' | 'yellow' | 'blue',
  label: string,
  options?: { fault?: FaultKind; onDoor?: boolean; replaceable?: boolean }
): ButtonComponent {
  const width = 76;
  const height = 96;
  const topLabel = variant === 'NO' ? '13' : '11';
  const botLabel = variant === 'NO' ? '14' : '12';
  return {
    id,
    tag,
    type: 'button',
    variant,
    color,
    label,
    x,
    y,
    width,
    height,
    pressed: false,
    onDoor: options?.onDoor ?? true,
    fault: options?.fault ?? 'none',
    replaceable: options?.replaceable ?? true,
    terminals: [
      makeTerm(id, topLabel, 'aux', 38, 0, 'top'),
      makeTerm(id, botLabel, 'aux', 38, height, 'bottom'),
    ],
  };
}

export function createLamp(
  id: string,
  tag: string,
  x: number,
  y: number,
  color: 'green' | 'red' | 'yellow' | 'blue',
  label: string
): LampComponent {
  const width = 68;
  const height = 84;
  return {
    id,
    tag,
    type: 'lamp',
    color,
    label,
    x,
    y,
    width,
    height,
    lit: false,
    voltage: 0,
    onDoor: true,
    terminals: [
      makeTerm(id, 'X1', 'aux', 34, 0, 'top'),
      makeTerm(id, 'X2', 'aux', 34, height, 'bottom'),
    ],
  };
}

export function createMotor(
  id: string,
  tag: string,
  x: number,
  y: number,
  nominalAmps = 4.2,
  loadFactor = 1.0
): MotorComponent {
  const width = 200;
  const height = 108;
  return {
    id,
    tag,
    type: 'motor',
    label: 'Motor 3Φ 2CV 380V',
    x,
    y,
    width,
    height,
    status: 'stopped',
    rpm: 0,
    nominalAmps,
    loadFactor,
    phaseCurrents: { U: 0, V: 0, W: 0 },
    angle: 0,
    connectedPhases: { U: [], V: [], W: [] },
    terminals: [
      makeTerm(id, 'U1', 'power', 40, 0, 'top'),
      makeTerm(id, 'V1', 'power', 85, 0, 'top'),
      makeTerm(id, 'W1', 'power', 130, 0, 'top'),
      makeTerm(id, 'PE', 'ground', 172, 0, 'top'),
    ],
  };
}
