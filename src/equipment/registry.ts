import { INDUSTRIAL_LEVELS, MODULE_TITLES } from '../levels';
import { FOUNDATION_LEVELS, FOUNDATION_MODULE_TITLES } from './foundations/levels';
import { HMI_LEVELS, HMI_MODULE_TITLES } from './hmi-networks/levels';
import { PID_LEVELS, PID_MODULE_TITLES } from './instrumentation-pid/levels';
import { MOTORS_LEVELS, MOTORS_MODULE_TITLES } from './motors/levels';
import { PLC_LEVELS, PLC_MODULE_TITLES } from './plc/levels';
import { PNEUMATICS_LEVELS, PNEUMATICS_MODULE_TITLES } from './pneumatics/levels';
import { SAFETY_LEVELS, SAFETY_MODULE_TITLES } from './safety/levels';
import { SENSOR_LEVELS, SENSOR_MODULE_TITLES } from './sensors/levels';
import { VFD_LEVELS, VFD_MODULE_TITLES } from './vfd/levels';

export type EquipmentId =
  | 'foundations'
  | 'panel'
  | 'sensors'
  | 'plc'
  | 'vfd'
  | 'motors'
  | 'pneumatics'
  | 'safety'
  | 'hmi-networks'
  | 'instrumentation-pid';

export type EquipmentStatus = 'ACTIVE' | 'COMING_SOON';

export interface TrackLevelSummary {
  readonly id: string;
  readonly module: number;
  readonly order: number;
  readonly title: string;
  readonly difficulty: 'INICIANTE' | 'INTERMEDIARIO' | 'AVANCADO';
  readonly briefing: string;
}

export interface EquipmentTrack {
  readonly id: EquipmentId;
  readonly title: string;
  readonly subtitle: string;
  readonly badge: string;
  readonly status: EquipmentStatus;
  readonly accentColor: string;
  readonly totalLevels: number;
  readonly levels: readonly TrackLevelSummary[];
  readonly moduleTitles: Readonly<Partial<Record<number, string>>>;
}

export const DEFAULT_EQUIPMENT_ID: EquipmentId = 'panel';

export const EQUIPMENT_TRACKS: readonly EquipmentTrack[] = [
  {
    id: 'foundations',
    title: 'Fundamentos Gerais (Comece Aqui)',
    subtitle: 'Eletricidade sem mistério, cores IEC, NR-10/LOTO, multímetro, simbologia e visão da fábrica (4 blocos).',
    badge: `${FOUNDATION_LEVELS.length} FASES`,
    status: 'ACTIVE',
    accentColor: 'text-cyan-400',
    totalLevels: FOUNDATION_LEVELS.length,
    levels: FOUNDATION_LEVELS,
    moduleTitles: FOUNDATION_MODULE_TITLES,
  },
  {
    id: 'panel',
    title: 'Painel / Comandos Elétricos',
    subtitle: 'Partida direta, reversão, temporizadores, estrela-triângulo e plantão de falhas (M1 a M4).',
    badge: `${INDUSTRIAL_LEVELS.length} FASES`,
    status: 'ACTIVE',
    accentColor: 'text-sky-400',
    totalLevels: INDUSTRIAL_LEVELS.length,
    levels: INDUSTRIAL_LEVELS,
    moduleTitles: MODULE_TITLES,
  },
  {
    id: 'sensors',
    title: 'Sensores de Campo (24 Vcc)',
    subtitle: 'Sensores indutivos, capacitivos, fotoelétricos, ligações PNP/NPN e diagnóstico (M0 a M4).',
    badge: `${SENSOR_LEVELS.length} FASES`,
    status: 'ACTIVE',
    accentColor: 'text-emerald-400',
    totalLevels: SENSOR_LEVELS.length,
    levels: SENSOR_LEVELS,
    moduleTitles: SENSOR_MODULE_TITLES,
  },
  {
    id: 'plc',
    title: 'CLP & Lógica Ladder',
    subtitle: 'Entradas e saídas digitais, selo lógico, temporizadores, contadores e diagnóstico (M0 a M4).',
    badge: `${PLC_LEVELS.length} FASES`,
    status: 'ACTIVE',
    accentColor: 'text-violet-400',
    totalLevels: PLC_LEVELS.length,
    levels: PLC_LEVELS,
    moduleTitles: PLC_MODULE_TITLES,
  },
  {
    id: 'vfd',
    title: 'Inversor de Frequência',
    subtitle: 'Parametrização básica, rampas, controle remoto, entradas digitais e códigos de falha (M0 a M4).',
    badge: `${VFD_LEVELS.length} FASES`,
    status: 'ACTIVE',
    accentColor: 'text-amber-400',
    totalLevels: VFD_LEVELS.length,
    levels: VFD_LEVELS,
    moduleTitles: VFD_MODULE_TITLES,
  },
  {
    id: 'motors',
    title: 'Fechamento de Motores & Megômetro',
    subtitle: 'Fechamento 6 e 12 pontas (Y, Δ, YY, ΔΔ), leitura de placa, ohmímetro, megômetro 500V/1000V e manutenção (M0 a M4).',
    badge: `${MOTORS_LEVELS.length} FASES`,
    status: 'ACTIVE',
    accentColor: 'text-orange-400',
    totalLevels: MOTORS_LEVELS.length,
    levels: MOTORS_LEVELS,
    moduleTitles: MOTORS_MODULE_TITLES,
  },
  {
    id: 'pneumatics',
    title: 'Eletropneumática Industrial',
    subtitle: 'Rede de ar/FRL, cilindros 1A/2A, válvulas 3/2 e 5/2 (ISO 1219), comando 24 Vcc, ciclos A+ B+ e diagnóstico (M0 a M4).',
    badge: `${PNEUMATICS_LEVELS.length} FASES`,
    status: 'ACTIVE',
    accentColor: 'text-teal-400',
    totalLevels: PNEUMATICS_LEVELS.length,
    levels: PNEUMATICS_LEVELS,
    moduleTitles: PNEUMATICS_MODULE_TITLES,
  },
  {
    id: 'safety',
    title: 'Segurança de Máquinas — NR-12',
    subtitle: 'Relé SR1 duplo canal, E-STOP, porta S_DOOR, cortina OSSD, loop EDM, contatores K1/K2 e plantão de falhas (M0 a M4).',
    badge: `${SAFETY_LEVELS.length} FASES`,
    status: 'ACTIVE',
    accentColor: 'text-rose-400',
    totalLevels: SAFETY_LEVELS.length,
    levels: SAFETY_LEVELS,
    moduleTitles: SAFETY_MODULE_TITLES,
  },
  {
    id: 'hmi-networks',
    title: 'IHM & Redes Industriais',
    subtitle: 'Telas Touch, Tags do CLP, Profinet, Modbus TCP/RTU, RS-485 (120 Ω), alarmes e diagnóstico de rede (M0 a M4).',
    badge: `${HMI_LEVELS.length} FASES`,
    status: 'ACTIVE',
    accentColor: 'text-indigo-400',
    totalLevels: HMI_LEVELS.length,
    levels: HMI_LEVELS,
    moduleTitles: HMI_MODULE_TITLES,
  },
  {
    id: 'instrumentation-pid',
    title: 'Instrumentação Analógica & Controle PID',
    subtitle: 'Loops 4–20 mA, 0–10 V, PT100, termopar K, escalonamento LRV/URV, sintonia PID e manutenção (M0 a M4).',
    badge: `${PID_LEVELS.length} FASES`,
    status: 'ACTIVE',
    accentColor: 'text-lime-400',
    totalLevels: PID_LEVELS.length,
    levels: PID_LEVELS,
    moduleTitles: PID_MODULE_TITLES,
  },
];

export function getEquipmentTrack(id: EquipmentId): EquipmentTrack {
  return EQUIPMENT_TRACKS.find((track) => track.id === id) ?? EQUIPMENT_TRACKS[0];
}

export function getEquipmentLevels(id: EquipmentId): readonly TrackLevelSummary[] {
  return getEquipmentTrack(id).levels;
}

export function getEquipmentLevelById(
  equipmentId: EquipmentId,
  levelId: string
): TrackLevelSummary | undefined {
  return getEquipmentLevels(equipmentId).find((level) => level.id === levelId);
}

export function getNextEquipmentLevel(
  equipmentId: EquipmentId,
  currentLevelId: string
): TrackLevelSummary | null {
  const levels = getEquipmentLevels(equipmentId);
  const index = levels.findIndex((level) => level.id === currentLevelId);
  if (index === -1 || index >= levels.length - 1) {
    return null;
  }
  return levels[index + 1];
}
