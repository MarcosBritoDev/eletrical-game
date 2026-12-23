import type { HmiLevelDefinition } from '../types';
import { HMI_MODULE_TITLES } from './helpers';
import { hn00OQueEIhm } from './hn00-o-que-e-ihm';
import { hn01OQueETag } from './hn01-o-que-e-tag';
import { hn02TelaVsCaboRede } from './hn02-tela-vs-cabo-rede';
import { hn03EthernetVsRs485 } from './hn03-ethernet-vs-rs485';
import { hn04VinculandoBotaoTag } from './hn04-vinculando-botao-tag';
import { hn05IndicadorStatus } from './hn05-indicador-status';
import { hn06ReceitaSetpoint } from './hn06-receita-setpoint';
import { hn07DisplayLeitura } from './hn07-display-leitura';
import { hn08TelaDeAlarmes } from './hn08-tela-de-alarmes';
import { hn09MesmaSubRede } from './hn09-mesma-sub-rede';
import { hn10ConflitoDeIp } from './hn10-conflito-de-ip';
import { hn11DeviceNameProfinet } from './hn11-device-name-profinet';
import { hn12TopologiaSwitch } from './hn12-topologia-switch';
import { hn13ModbusTcpPorta502 } from './hn13-modbus-tcp-porta-502';
import { hn14SlaveIdUnico } from './hn14-slave-id-unico';
import { hn15BaudRateParidade } from './hn15-baud-rate-paridade';
import { hn16Terminador120Ohm } from './hn16-terminador-120-ohm';
import { hn17PolaridadeAB } from './hn17-polaridade-a-b';
import { hn18Os1101IpOutraRede } from './hn18-os1101-ip-outra-rede';
import { hn19Os1102TagTrocada } from './hn19-os1102-tag-trocada';
import { hn20Os1103IdDuplicado } from './hn20-os1103-id-duplicado';
import { hn21Os1104CaboRompido } from './hn21-os1104-cabo-rompido';
import { hn22Os1105RuidoRs485 } from './hn22-os1105-ruido-rs485';
import { hn23Os1106PlantaoCego } from './hn23-os1106-plantao-cego';

export { HMI_MODULE_TITLES };

export const HMI_LEVELS: readonly HmiLevelDefinition[] = [
  hn00OQueEIhm,
  hn01OQueETag,
  hn02TelaVsCaboRede,
  hn03EthernetVsRs485,
  hn04VinculandoBotaoTag,
  hn05IndicadorStatus,
  hn06ReceitaSetpoint,
  hn07DisplayLeitura,
  hn08TelaDeAlarmes,
  hn09MesmaSubRede,
  hn10ConflitoDeIp,
  hn11DeviceNameProfinet,
  hn12TopologiaSwitch,
  hn13ModbusTcpPorta502,
  hn14SlaveIdUnico,
  hn15BaudRateParidade,
  hn16Terminador120Ohm,
  hn17PolaridadeAB,
  hn18Os1101IpOutraRede,
  hn19Os1102TagTrocada,
  hn20Os1103IdDuplicado,
  hn21Os1104CaboRompido,
  hn22Os1105RuidoRs485,
  hn23Os1106PlantaoCego,
];

export function getHmiLevelById(id: string): HmiLevelDefinition {
  return HMI_LEVELS.find((lvl) => lvl.id === id) ?? HMI_LEVELS[0];
}

export function getNextHmiLevel(currentId: string): HmiLevelDefinition | null {
  const index = HMI_LEVELS.findIndex((lvl) => lvl.id === currentId);
  if (index === -1 || index >= HMI_LEVELS.length - 1) {
    return null;
  }
  return HMI_LEVELS[index + 1];
}
