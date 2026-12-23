import type {
  LadderBranch,
  LadderConditionNode,
  LadderCounterOutput,
  LadderOutputNode,
  LadderRung,
  LadderTimerOutput,
  PlcBitAddress,
  PlcComparatorOp,
  PlcContactKind,
  PlcFieldInputDevice,
  PlcFieldOutputDevice,
  PlcInputAddress,
  PlcOutputKind,
} from '../types';

export function no(id: string, address: string): LadderConditionNode {
  return { id, kind: 'NO_CONTACT', address };
}

export function nc(id: string, address: string): LadderConditionNode {
  return { id, kind: 'NC_CONTACT', address };
}

export function rTrig(id: string, address: string): LadderConditionNode {
  return { id, kind: 'P_EDGE', address };
}

export function fTrig(id: string, address: string): LadderConditionNode {
  return { id, kind: 'N_EDGE', address };
}

export function contact(
  id: string,
  kind: PlcContactKind,
  address: string
): LadderConditionNode {
  return { id, kind, address };
}

export function cmp(
  id: string,
  sourceId: string,
  op: PlcComparatorOp,
  value: number
): LadderConditionNode {
  return { id, kind: 'CMP', sourceId, op, value };
}

export function branch(id: string, ...nodes: LadderConditionNode[]): LadderBranch {
  return { id, nodes };
}

export function coil(
  address: 'Q0.0' | 'Q0.1' | 'Q0.2' | 'Q0.3' | 'M0.0' | 'M0.1' | 'M0.2' | 'M0.3',
  kind: PlcOutputKind = 'COIL'
): LadderOutputNode {
  return { kind, address };
}

export function timer(
  id: string,
  kind: 'TON' | 'TOF' | 'TP',
  ptMs: number
): LadderTimerOutput {
  return { kind, id, ptMs };
}

export function counter(
  id: string,
  kind: 'CTU' | 'CTUD',
  pv: number,
  options?: { resetAddress?: PlcBitAddress; countDownAddress?: PlcBitAddress }
): LadderCounterOutput {
  return {
    kind,
    id,
    pv,
    resetAddress: options?.resetAddress,
    countDownAddress: options?.countDownAddress,
  };
}

export function rung(
  id: string,
  branches: readonly LadderBranch[],
  output: LadderOutputNode,
  options?: { comment?: string; locked?: boolean }
): LadderRung {
  return {
    id,
    branches,
    output,
    comment: options?.comment,
    locked: options?.locked,
  };
}

export function inputBtnNo(
  address: PlcInputAddress,
  tag: string,
  label: string,
  latching = false
): PlcFieldInputDevice {
  return { address, tag, label, kind: 'PUSHBUTTON_NO', normallyClosed: false, latching };
}

export function inputBtnNc(
  address: PlcInputAddress,
  tag: string,
  label: string,
  latching = false
): PlcFieldInputDevice {
  return { address, tag, label, kind: 'PUSHBUTTON_NC', normallyClosed: true, latching };
}

export function inputSelector(
  address: PlcInputAddress,
  tag: string,
  label: string
): PlcFieldInputDevice {
  return { address, tag, label, kind: 'SELECTOR', normallyClosed: false, latching: true };
}

export function inputSensor(
  address: PlcInputAddress,
  tag: string,
  label: string
): PlcFieldInputDevice {
  return { address, tag, label, kind: 'SENSOR', normallyClosed: false, latching: false };
}

export function inputLimitSwitch(
  address: PlcInputAddress,
  tag: string,
  label: string,
  normallyClosed = false
): PlcFieldInputDevice {
  return { address, tag, label, kind: 'LIMIT_SWITCH', normallyClosed, latching: false };
}

export function inputThermal(
  address: PlcInputAddress,
  tag: string,
  label: string
): PlcFieldInputDevice {
  return {
    address,
    tag,
    label,
    kind: 'THERMAL_RELAY',
    normallyClosed: true,
    latching: true,
  };
}

export function outLamp(
  address: 'Q0.0' | 'Q0.1' | 'Q0.2' | 'Q0.3',
  tag: string,
  label: string,
  color: 'green' | 'amber' | 'red' | 'blue' = 'green'
): PlcFieldOutputDevice {
  return { address, tag, label, kind: 'LAMP', color };
}

export function outMotor(
  address: 'Q0.0' | 'Q0.1' | 'Q0.2' | 'Q0.3',
  tag: string,
  label: string
): PlcFieldOutputDevice {
  return { address, tag, label, kind: 'MOTOR', color: 'green' };
}

export function outContactor(
  address: 'Q0.0' | 'Q0.1' | 'Q0.2' | 'Q0.3',
  tag: string,
  label: string
): PlcFieldOutputDevice {
  return { address, tag, label, kind: 'CONTACTOR', color: 'amber' };
}

export function outValve(
  address: 'Q0.0' | 'Q0.1' | 'Q0.2' | 'Q0.3',
  tag: string,
  label: string
): PlcFieldOutputDevice {
  return { address, tag, label, kind: 'VALVE', color: 'blue' };
}

export function outSiren(
  address: 'Q0.0' | 'Q0.1' | 'Q0.2' | 'Q0.3',
  tag: string,
  label: string
): PlcFieldOutputDevice {
  return { address, tag, label, kind: 'SIREN', color: 'red' };
}
