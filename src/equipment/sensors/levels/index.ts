import type { SensorLevelDefinition, SensorModule } from '../types';
import { s00OlhosDaFabrica } from './s00-olhos-da-fabrica';
import { s01MetalPlasticoLuz } from './s01-metal-plastico-luz';
import { s02DistanciaAtuacao } from './s02-distancia-atuacao';
import { s03BarreiraLuz } from './s03-barreira-luz';
import { s04NaVsNfSensor } from './s04-na-vs-nf-sensor';
import { s02Fonte24vcc } from './s02-fonte-24vcc';
import { s03FimDeCursoNa } from './s03-fim-de-curso-na';
import { s04FimDeCursoNf } from './s04-fim-de-curso-nf';
import { s05CoresIec } from './s05-cores-iec';
import { s06SensorIndutivo } from './s06-sensor-indutivo';
import { s07LigacaoPnp } from './s07-ligacao-pnp';
import { s08LigacaoNpn } from './s08-ligacao-npn';
import { s09SensorCapacitivo } from './s09-sensor-capacitivo';
import { s10FotoeletricoDifuso } from './s10-fotoeletrico-difuso';
import { s11FotoeletricoBarreira } from './s11-fotoeletrico-barreira';
import { s12Sensor4Fios } from './s12-sensor-4-fios';
import { s13InterfaceMotor } from './s13-interface-motor';
import { s14Os501SensorApagado } from './s14-os501-sensor-apagado';
import { s15Os502PnpVsNpn } from './s15-os502-pnp-vs-npn';
import { s16Os503FimDeCursoTravado } from './s16-os503-fim-de-curso-travado';
import { s17Os504FioSinalRompido } from './s17-os504-fio-sinal-rompido';

export const SENSOR_LEVELS: readonly SensorLevelDefinition[] = [
  // Módulo 0 — O que é um Sensor (order 0..4)
  s00OlhosDaFabrica,
  s01MetalPlasticoLuz,
  s02DistanciaAtuacao,
  s03BarreiraLuz,
  s04NaVsNfSensor,
  // Módulo 1 — Fundamentos 24 Vcc e Mecânicos (order 5..8)
  s02Fonte24vcc,
  s03FimDeCursoNa,
  s04FimDeCursoNf,
  s05CoresIec,
  // Módulo 2 — Proximidade: PNP vs. NPN (order 9..12)
  s06SensorIndutivo,
  s07LigacaoPnp,
  s08LigacaoNpn,
  s09SensorCapacitivo,
  // Módulo 3 — Fotoelétricos e Interface com Painel (order 13..16)
  s10FotoeletricoDifuso,
  s11FotoeletricoBarreira,
  s12Sensor4Fios,
  s13InterfaceMotor,
  // Módulo 4 — Manutenção de Campo / Plantão (order 17..20)
  s14Os501SensorApagado,
  s15Os502PnpVsNpn,
  s16Os503FimDeCursoTravado,
  s17Os504FioSinalRompido,
];

export const SENSOR_MODULE_TITLES: Record<SensorModule, string> = {
  0: 'Módulo 0 — O que é um Sensor',
  1: 'Módulo 1 — Fundamentos 24 Vcc e Mecânicos',
  2: 'Módulo 2 — Proximidade: PNP vs. NPN',
  3: 'Módulo 3 — Fotoelétricos e Interface com Painel',
  4: 'Módulo 4 — Manutenção de Campo / Plantão',
};

export function getSensorLevelById(id: string): SensorLevelDefinition {
  return SENSOR_LEVELS.find((level) => level.id === id) ?? SENSOR_LEVELS[0];
}

export function getNextSensorLevel(currentId: string): SensorLevelDefinition | null {
  const index = SENSOR_LEVELS.findIndex((level) => level.id === currentId);
  if (index === -1 || index >= SENSOR_LEVELS.length - 1) {
    return null;
  }
  return SENSOR_LEVELS[index + 1];
}
