import { createRng, type Rng } from '../inspection-desk/rng';
import type { PlantaoDifficulty, PlantaoPriority, PlantaoTicket } from './types';

export const PROCEDURAL_FAULT_ANTI_REPEAT_WINDOW = 5;

export interface ProceduralTechContext {
  readonly tag: string;
  readonly area: string;
  readonly techSpec: string;
  readonly ipA: string;
  readonly ipB: string;
  readonly slaveId: number;
  readonly voltage: string;
  readonly currentA: string;
  readonly pressureBar: string;
  readonly tempRange: string;
}

export interface ProceduralFaultTemplate {
  readonly equipmentId: string;
  readonly faultCode: string;
  readonly levelId: string;
  readonly title: string;
  readonly basePriority: PlantaoPriority;
  readonly baseParTimeSec: number;
  readonly safetyTag: string;
  readonly buildSymptom: (ctx: ProceduralTechContext) => string;
  readonly buildHint: (ctx: ProceduralTechContext) => string;
}

const AREAS_BY_EQUIPMENT: Readonly<Record<string, readonly string[]>> = {
  panel: ['Painel Principal', 'QGBT Setor B', 'Esteira Principal', 'Casa de Bombas'],
  sensors: ['Linha de Envase', 'Esteira de Triagem', 'Portal de Entrada', 'Mesa Indexadora'],
  plc: ['Painel CLP-01', 'Célula Robotizada', 'Paletizadora', 'Linha de Montagem'],
  vfd: ['Casa de Bombas', 'Exaustor Central', 'Esteira de Carga', 'Misturador 02'],
  motors: ['Casa de Bombas', 'Compressor 01', 'Exaustor da Caldeira', 'Moinho de Rolos'],
  pneumatics: ['Prensa Pneumática', 'Estação de Travamento', 'Desviador de Caixas', 'Linha de Envase'],
  safety: ['Prensa Hidráulica', 'Portão da Célula 03', 'Zona de Corte', 'Paletizadora'],
  'hmi-networks': ['Sala de Controle', 'Rack de Redes', 'Linha de Envase', 'Estação Remota 02'],
  'instrumentation-pid': ['Forno 02', 'Trocador de Calor', 'Tanque de Mistura', 'Caldeira Auxiliar'],
};

const TAGS_BY_EQUIPMENT: Readonly<Record<string, readonly string[]>> = {
  panel: ['Q1-P01', 'K1-P02', 'K2-P03', 'FT1-P04', 'CMD-05'],
  sensors: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6'],
  plc: ['CLP-01', 'CLP-02', 'CLP-03', 'CPU-1200'],
  vfd: ['VFD-01', 'VFD-02', 'VFD-03', 'VFD-04', 'VFD-05'],
  motors: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8'],
  pneumatics: ['1A', '2A', '1A/2A', 'YV1/1A', 'YV2/2A'],
  safety: ['SR1', 'SR1-EST', 'SR1-P03', 'K1/K2-NR12'],
  'hmi-networks': ['IHM-01', 'IHM-02', 'IHM-03'],
  'instrumentation-pid': ['TT-101', 'PT-204', 'TIC-02', 'LT-305', 'FIT-110'],
};

const CALLERS: readonly string[] = [
  'Op. Marcos · Turno B',
  'Líder Ana · Linha 02',
  'Op. Ricardo · Envase',
  'Téc. Camila · Ronda',
  'Supervisão · Sala 01',
  'Op. Douglas · Turno A',
  'Líder Fábio · Expedição',
  'Op. Patrícia · Utilidades',
  'Téc. Gustavo · Noturno',
];

const VOLTAGES = ['220 V', '380 V', '440 V'] as const;
const CURRENTS = ['4.2 A', '8.6 A', '12.5 A', '18.4 A', '24.0 A', '32.0 A'] as const;
const PRESSURES = ['4.5 bar', '5.5 bar', '6.0 bar', '6.5 bar', '7.0 bar'] as const;
const TEMP_RANGES = ['0–150 °C', '0–250 °C', '0–400 °C', '4–20 mA (0–10 bar)'] as const;

export const PROCEDURAL_FAULT_TEMPLATES: readonly ProceduralFaultTemplate[] = [
  // Panel
  {
    equipmentId: 'panel',
    faultCode: 'OPEN_COIL',
    levelId: 'm4-plantao-bobina-aberta',
    title: 'Comando Inoperante',
    basePriority: 'ALTA',
    baseParTimeSec: 150,
    safetyTag: 'LOTO Recomendado',
    buildSymptom: (c) =>
      `No conjunto ${c.tag} (${c.area}, ${c.voltage}), há energia no quadro mas o acionamento principal não atraca ao pressionar ligar.`,
    buildHint: (c) =>
      `Verifique tensão VAC nos bornes de comando de ${c.tag} antes de desligar ${c.voltage} para teste de continuidade.`,
  },
  {
    equipmentId: 'panel',
    faultCode: 'PHASE_LOSS',
    levelId: 'm4-plantao-falta-de-fase',
    title: 'Anomalia Trifásica',
    basePriority: 'CRITICA',
    baseParTimeSec: 180,
    safetyTag: 'LOTO Recomendado',
    buildSymptom: (c) =>
      `Acionamento ${c.tag} (${c.voltage} / ${c.currentA}) em ${c.area} ronca forte e perde torque logo após a partida.`,
    buildHint: () =>
      `Meça tensão entre fases (R-S, S-T, R-T) no lado de força antes e depois das proteções.`,
  },
  {
    equipmentId: 'panel',
    faultCode: 'OPEN_SEAL_CONTACT',
    levelId: 'l06-plantao-selo-aberto',
    title: 'Partida Não Retém',
    basePriority: 'MEDIA',
    baseParTimeSec: 130,
    safetyTag: 'LOTO Recomendado',
    buildSymptom: (c) =>
      `${c.tag} (${c.voltage}) em ${c.area} só permanece acionado enquanto o operador segura o botão de partida.`,
    buildHint: () =>
      `Inspecione o circuito de retenção em paralelo com o botão de ligar com o multímetro.`,
  },
  {
    equipmentId: 'panel',
    faultCode: 'WELDED_CONTACTOR',
    levelId: 'm4-plantao-contato-soldado',
    title: 'Carga Não Desliga',
    basePriority: 'CRITICA',
    baseParTimeSec: 180,
    safetyTag: 'Risco de Energização Indevida',
    buildSymptom: (c) =>
      `Mesmo após comando de parada em ${c.tag} (${c.area}), o equipamento mantém estado anormal de condução.`,
    buildHint: () =>
      `Desligue a alimentação geral e teste continuidade nos polos de força e contatos auxiliares.`,
  },

  // Sensors
  {
    equipmentId: 'sensors',
    faultCode: 'DEAD_SENSOR',
    levelId: 's14-os501-sensor-apagado',
    title: 'Sensor Sem Resposta',
    basePriority: 'ALTA',
    baseParTimeSec: 140,
    safetyTag: 'Circuito 24 Vcc',
    buildSymptom: (c) =>
      `Em ${c.area}, o ponto ${c.tag} não acende nem sinaliza presença quando a peça passa na frente.`,
    buildHint: (c) =>
      `Confirme se há 24 Vcc e 0 V chegando corretamente aos fios de alimentação de ${c.tag}.`,
  },
  {
    equipmentId: 'sensors',
    faultCode: 'PNP_NPN_MISMATCH',
    levelId: 's15-os502-pnp-vs-npn',
    title: 'Sinal Não Reconhecido',
    basePriority: 'ALTA',
    baseParTimeSec: 150,
    safetyTag: 'Circuito 24 Vcc',
    buildSymptom: (c) =>
      `O LED do sensor ${c.tag} (${c.area}) pisca com a peça, mas a entrada do painel não contabiliza o pulso.`,
    buildHint: (c) =>
      `Compare a polaridade de saída de ${c.tag} (sourcing vs sinking) com a entrada configurada.`,
  },
  {
    equipmentId: 'sensors',
    faultCode: 'BROKEN_SIGNAL_WIRE',
    levelId: 's17-os504-fio-sinal-rompido',
    title: 'Perda de Pulso em Campo',
    basePriority: 'MEDIA',
    baseParTimeSec: 140,
    safetyTag: 'Circuito 24 Vcc',
    buildSymptom: (c) =>
      `Sensor ${c.tag} energizado em ${c.area}, porém o sinal não chega até o borne de entrada correspondente.`,
    buildHint: (c) =>
      `Rastreie o condutor de sinal de ${c.tag} entre o campo e o borne do módulo de entrada.`,
  },

  // PLC
  {
    equipmentId: 'plc',
    faultCode: 'DEAD_INPUT',
    levelId: 'p24-os601-entrada-morta',
    title: 'Entrada Sem Leitura',
    basePriority: 'ALTA',
    baseParTimeSec: 150,
    safetyTag: 'Atenção: Máquina Online',
    buildSymptom: (c) =>
      `Na estação ${c.tag} (${c.area}), o comando externo é acionado pelo operador, mas o ciclo automático não inicia.`,
    buildHint: () =>
      `Compare o estado físico do botão/sensor no borne com o bit correspondente na tabela de I/O.`,
  },
  {
    equipmentId: 'plc',
    faultCode: 'DOUBLE_COIL',
    levelId: 'p28-os605-dupla-bobina',
    title: 'Saída Contraditória',
    basePriority: 'CRITICA',
    baseParTimeSec: 180,
    safetyTag: 'Atenção: Máquina Online',
    buildSymptom: (c) =>
      `No ${c.tag} (${c.area}), a lógica parece habilitada em um trecho, mas o atuador não obedece de forma estável.`,
    buildHint: () =>
      `Varra todo o Ladder procurando conflitos de escrita repetida para o mesmo endereço de saída.`,
  },
  {
    equipmentId: 'plc',
    faultCode: 'FORCED_BIT',
    levelId: 'p27-os604-bit-forcado',
    title: 'Intertravamento Travado',
    basePriority: 'ALTA',
    baseParTimeSec: 160,
    safetyTag: 'Atenção: Máquina Online',
    buildSymptom: (c) =>
      `No ${c.tag} em ${c.area}, uma condição permanece fixa mesmo atuando fisicamente no elemento de campo.`,
    buildHint: () =>
      `Verifique se existe endereço travado/forçado manualmente na tabela de monitoramento do CLP.`,
  },

  // VFD
  {
    equipmentId: 'vfd',
    faultCode: 'OC_RAMP_TRIP',
    levelId: 'v24-os701-oc-rampa',
    title: 'Desarme na Partida',
    basePriority: 'ALTA',
    baseParTimeSec: 150,
    safetyTag: 'Barramento CC Energizado',
    buildSymptom: (c) =>
      `O inversor ${c.tag} (${c.voltage} / ${c.currentA}) em ${c.area} entra em alarme instantes após receber comando de partida.`,
    buildHint: () =>
      `Leia o código de falha no display e revise se os tempos de partida e limites de corrente são compatíveis.`,
  },
  {
    equipmentId: 'vfd',
    faultCode: 'OV_BRAKING_TRIP',
    levelId: 'v25-os702-ov-frenagem',
    title: 'Falha na Desaceleração',
    basePriority: 'ALTA',
    baseParTimeSec: 150,
    safetyTag: 'Barramento CC Energizado',
    buildSymptom: (c) =>
      `Ao comandar parada ou redução no ${c.tag} (${c.area}), o acionamento desarma por proteção.`,
    buildHint: () =>
      `Analise o comportamento na parada e verifique o ajuste do tempo de desaceleração para a inércia da carga.`,
  },
  {
    equipmentId: 'vfd',
    faultCode: 'GROUND_FAULT_VFD',
    levelId: 'v30-os707-gf-fuga-terra',
    title: 'Proteção Imediata no Drive',
    basePriority: 'CRITICA',
    baseParTimeSec: 170,
    safetyTag: 'Barramento CC Energizado',
    buildSymptom: (c) =>
      `${c.tag} (${c.voltage}) em ${c.area} bloqueia imediatamente ao tentar habilitar a saída.`,
    buildHint: () =>
      `Não insista no reset repetido: verifique primeiro condições de isolação e cabos de saída.`,
  },

  // Motors
  {
    equipmentId: 'motors',
    faultCode: 'WET_INSULATION',
    levelId: 'm18-os801-motor-umido',
    title: 'Avaliação Pós-Lavagem',
    basePriority: 'MEDIA',
    baseParTimeSec: 140,
    safetyTag: 'Risco de Queima / Isolação',
    buildSymptom: (c) =>
      `Motor ${c.tag} (${c.voltage} / ${c.currentA}) em ${c.area} foi lavado no turno e aguarda liberação elétrica.`,
    buildHint: () =>
      `Execute teste de resistência de isolação fase-carcaça com o megômetro antes de energizar.`,
  },
  {
    equipmentId: 'motors',
    faultCode: 'GROUND_SHORT',
    levelId: 'm19-os802-curto-carcaca',
    title: 'Desarme Imediato do Motor',
    basePriority: 'CRITICA',
    baseParTimeSec: 160,
    safetyTag: 'Risco de Choque / Curto',
    buildSymptom: (c) =>
      `Ao tentar partir o motor ${c.tag} (${c.voltage}) em ${c.area}, a proteção elétrica cai instantaneamente.`,
    buildHint: () =>
      `Isole os bornes e meça a resistência de isolação entre bobinas e a carcaça metálica.`,
  },
  {
    equipmentId: 'motors',
    faultCode: 'WRONG_CONNECTION',
    levelId: 'm22-os805-fechamento-errado',
    title: 'Baixo Rendimento Pós-Revisão',
    basePriority: 'ALTA',
    baseParTimeSec: 160,
    safetyTag: 'Risco de Queima / Isolação',
    buildSymptom: (c) =>
      `Após reinstalação em ${c.area}, o motor ${c.tag} (${c.voltage} / ${c.currentA}) perdeu força na partida.`,
    buildHint: (c) =>
      `Confira a placa do motor e valide se o fechamento da caixa de ligação corresponde à rede ${c.voltage}.`,
  },

  // Pneumatics
  {
    equipmentId: 'pneumatics',
    faultCode: 'NO_PRESSURE',
    levelId: 'pn18-os901-sem-pressao',
    title: 'Atuador Sem Movimento',
    basePriority: 'MEDIA',
    baseParTimeSec: 130,
    safetyTag: 'Pressurizado (Desenergizar Ar)',
    buildSymptom: (c) =>
      `Atuador ${c.tag} em ${c.area} (linha nominal ${c.pressureBar}) recebe comando, mas não avança nem retorna.`,
    buildHint: () =>
      `Comece pela base: verifique a leitura do manômetro no conjunto FRL e o registro de alimentação.`,
  },
  {
    equipmentId: 'pneumatics',
    faultCode: 'BURNED_SOLENOID',
    levelId: 'pn19-os902-solenoide-queimada',
    title: 'Válvula Sem Acionamento',
    basePriority: 'ALTA',
    baseParTimeSec: 150,
    safetyTag: 'Circuito 24 Vcc + Ar',
    buildSymptom: (c) =>
      `O sinal elétrico chega ao bloco de ${c.tag} (${c.area}, ${c.pressureBar}), mas não há comutação perceptível.`,
    buildHint: () =>
      `Confirme tensão na bobina e avalie integridade elétrica do solenoide de comando.`,
  },
  {
    equipmentId: 'pneumatics',
    faultCode: 'STUCK_VALVE',
    levelId: 'pn20-os903-valvula-travada',
    title: 'Cilindro Travado em Posição',
    basePriority: 'ALTA',
    baseParTimeSec: 150,
    safetyTag: 'Pressurizado (Desenergizar Ar)',
    buildSymptom: (c) =>
      `O atuador ${c.tag} em ${c.area} permanece imóvel mesmo quando o ciclo alterna o comando.`,
    buildHint: (c) =>
      `Teste o acionamento manual auxiliar (quando seguro) e compare pressão de trabalho com ${c.pressureBar}.`,
  },

  // Safety
  {
    equipmentId: 'safety',
    faultCode: 'SINGLE_CHANNEL_OPEN',
    levelId: 'sf14-os1001-canal-aberto',
    title: 'Rearme Bloqueado NR-12',
    basePriority: 'CRITICA',
    baseParTimeSec: 170,
    safetyTag: 'Bloqueio NR-12 Ativo',
    buildSymptom: (c) =>
      `Em ${c.area}, todas as proteções parecem fechadas, mas o módulo ${c.tag} recusa o rearme.`,
    buildHint: () =>
      `Inspecione os dois canais redundantes separadamente (CH1/CH2) — nunca faça bypass de segurança.`,
  },
  {
    equipmentId: 'safety',
    faultCode: 'WELDED_SAFETY_CONTACTOR',
    levelId: 'sf16-os1003-contator-colado',
    title: 'Falha no Retorno EDM',
    basePriority: 'CRITICA',
    baseParTimeSec: 180,
    safetyTag: 'Bloqueio NR-12 Ativo',
    buildSymptom: (c) =>
      `O módulo ${c.tag} em ${c.area} acusa inconsistência no monitoramento de parada e impede partida.`,
    buildHint: () =>
      `Verifique o loop de realimentação (EDM) dos contatos auxiliares NF dos contatores de segurança.`,
  },
  {
    equipmentId: 'safety',
    faultCode: 'CHANNEL_SHORT',
    levelId: 'sf18-os1005-curto-canais',
    title: 'Bloqueio por Falha Cruzada',
    basePriority: 'CRITICA',
    baseParTimeSec: 180,
    safetyTag: 'Bloqueio NR-12 Ativo',
    buildSymptom: (c) =>
      `${c.tag} (${c.area}) entrou em falha crítica imediata e não libera habilitação de movimento.`,
    buildHint: () =>
      `Procure possível contato indevido entre os canais de segurança antes de rearmar.`,
  },

  // HMI & Networks
  {
    equipmentId: 'hmi-networks',
    faultCode: 'WRONG_SUBNET_IP',
    levelId: 'hn18-os1101-ip-outra-rede',
    title: 'Perda de Link com CLP',
    basePriority: 'ALTA',
    baseParTimeSec: 150,
    safetyTag: 'Comunicação de Linha',
    buildSymptom: (c) =>
      `${c.tag} em ${c.area} liga normalmente, mas perdeu comunicação após intervenção no rack (${c.ipA}).`,
    buildHint: (c) =>
      `Compare IP, máscara e sub-rede de ${c.tag} (${c.ipA}) com o equipamento de controle (${c.ipB}).`,
  },
  {
    equipmentId: 'hmi-networks',
    faultCode: 'DUPLICATE_SLAVE_ID',
    levelId: 'hn20-os1103-id-duplicado',
    title: 'Conflito na Rede Serial',
    basePriority: 'ALTA',
    baseParTimeSec: 150,
    safetyTag: 'Comunicação de Linha',
    buildSymptom: (c) =>
      `Leituras associadas a ${c.tag} (${c.area}, endereço ${c.slaveId}) alternam ou falham continuamente.`,
    buildHint: (c) =>
      `Confira se mais de um nó no barramento está configurado com o mesmo endereço (ID ${c.slaveId}).`,
  },
  {
    equipmentId: 'hmi-networks',
    faultCode: 'BROKEN_NET_CABLE',
    levelId: 'hn21-os1104-cabo-rompido',
    title: 'Estação Offline',
    basePriority: 'CRITICA',
    baseParTimeSec: 160,
    safetyTag: 'Comunicação de Linha',
    buildSymptom: (c) =>
      `A supervisão indica perda total de resposta da estação ${c.tag} (${c.area}, ${c.ipA}).`,
    buildHint: () =>
      `Comece pela camada física: LEDs de link, conectores e continuidade do cabo de rede.`,
  },

  // Instrumentation & PID
  {
    equipmentId: 'instrumentation-pid',
    faultCode: 'BROKEN_4_20MA_LOOP',
    levelId: 'ip18-os1201-loop-aberto',
    title: 'Leitura Fora de Faixa',
    basePriority: 'CRITICA',
    baseParTimeSec: 160,
    safetyTag: 'Processo Sob Controle',
    buildSymptom: (c) =>
      `Transmissor ${c.tag} (${c.area}, ${c.tempRange}) caiu abruptamente para leitura mínima e travou.`,
    buildHint: () =>
      `Verifique se a corrente do loop 4–20 mA está fechada e se há alimentação no transmissor.`,
  },
  {
    equipmentId: 'instrumentation-pid',
    faultCode: 'INVERTED_PID_ACTION',
    levelId: 'ip20-os1203-acao-invertida',
    title: 'Controle Divergindo',
    basePriority: 'CRITICA',
    baseParTimeSec: 170,
    safetyTag: 'Processo Sob Controle',
    buildSymptom: (c) =>
      `Na malha ${c.tag} (${c.area}, ${c.tempRange}), quanto maior o erro, mais o atuador empurra para o lado errado.`,
    buildHint: () =>
      `Avalie se a ação do controlador (direta vs reversa) está coerente com o processo controlado.`,
  },
  {
    equipmentId: 'instrumentation-pid',
    faultCode: 'PID_OSCILLATING',
    levelId: 'ip21-os1204-pid-oscilando',
    title: 'Malha Instável',
    basePriority: 'ALTA',
    baseParTimeSec: 160,
    safetyTag: 'Processo Sob Controle',
    buildSymptom: (c) =>
      `A variável em ${c.tag} (${c.area}, ${c.tempRange}) oscila acima e abaixo do setpoint sem estabilizar.`,
    buildHint: () =>
      `Observe a resposta temporal e ajuste gradualmente os parâmetros de sintonia (P/I/D).`,
  },
];

function computeBasePoints(priority: PlantaoPriority): number {
  switch (priority) {
    case 'CRITICA':
      return 310;
    case 'ALTA':
      return 230;
    case 'MEDIA':
      return 170;
  }
}

function derivePriority(
  rng: Rng,
  base: PlantaoPriority,
  difficulty: PlantaoDifficulty,
  priorityOnly?: PlantaoPriority
): PlantaoPriority {
  if (priorityOnly) {
    return priorityOnly;
  }
  if (difficulty === 'SENIOR') {
    return 'CRITICA';
  }
  if (difficulty === 'JUNIOR' && base === 'CRITICA') {
    return 'ALTA';
  }
  if (rng.chance(0.25)) {
    return base === 'MEDIA' ? 'ALTA' : base;
  }
  return base;
}

function buildTechContext(rng: Rng, equipmentId: string): ProceduralTechContext {
  const tags = TAGS_BY_EQUIPMENT[equipmentId] ?? ['EQ-01'];
  const areas = AREAS_BY_EQUIPMENT[equipmentId] ?? ['Área Industrial'];
  const voltage = rng.pick(VOLTAGES);
  const currentA = rng.pick(CURRENTS);
  const pressureBar = rng.pick(PRESSURES);
  const tempRange = rng.pick(TEMP_RANGES);
  const hostA = rng.int(10, 90);
  const hostB = rng.int(10, 90);
  const ipA = `192.168.0.${hostA}`;
  const ipB = `192.168.0.${hostB === hostA ? hostA + 1 : hostB}`;
  const slaveId = rng.int(1, 15);
  const tag = rng.pick(tags);
  const area = rng.pick(areas);

  let techSpec = `${voltage} · ${currentA}`;
  if (equipmentId === 'pneumatics') {
    techSpec = `${pressureBar} · 24 Vcc`;
  } else if (equipmentId === 'hmi-networks') {
    techSpec = `${ipA} · ID ${slaveId}`;
  } else if (equipmentId === 'instrumentation-pid') {
    techSpec = tempRange;
  } else if (equipmentId === 'sensors') {
    techSpec = '24 Vcc · PNP/NPN';
  } else if (equipmentId === 'safety') {
    techSpec = 'NR-12 · Duplo Canal';
  } else if (equipmentId === 'plc') {
    techSpec = '24 Vcc · Ladder I/O';
  }

  return {
    tag,
    area,
    techSpec,
    ipA,
    ipB,
    slaveId,
    voltage,
    currentA,
    pressureBar,
    tempRange,
  };
}

export function getFaultPairKey(equipmentId: string, faultCode: string): string {
  return `${equipmentId}:${faultCode}`;
}

export function generateProceduralTicket(options: {
  readonly seed: number;
  readonly allowedEquipmentIds?: readonly string[];
  readonly difficulty?: PlantaoDifficulty;
  readonly priorityOnly?: PlantaoPriority;
  readonly previousEquipmentId?: string | null;
  readonly recentFaultPairs?: readonly string[];
}): PlantaoTicket {
  const seed = options.seed >>> 0;
  const rng = createRng(seed);
  const difficulty = options.difficulty ?? 'ALL';

  const allowedSet =
    options.allowedEquipmentIds && options.allowedEquipmentIds.length > 0
      ? new Set(options.allowedEquipmentIds)
      : null;

  let candidates = PROCEDURAL_FAULT_TEMPLATES.filter(
    (tpl) => !allowedSet || allowedSet.has(tpl.equipmentId)
  );
  if (candidates.length === 0) {
    candidates = [...PROCEDURAL_FAULT_TEMPLATES];
  }

  const recentSet = new Set(
    (options.recentFaultPairs ?? []).slice(-PROCEDURAL_FAULT_ANTI_REPEAT_WINDOW)
  );

  const notRecent = candidates.filter(
    (tpl) => !recentSet.has(getFaultPairKey(tpl.equipmentId, tpl.faultCode))
  );
  const poolAfterFaultRepeat = notRecent.length > 0 ? notRecent : candidates;

  const distinctEquipments = new Set(candidates.map((c) => c.equipmentId)).size;
  let finalCandidates = poolAfterFaultRepeat;
  if (options.previousEquipmentId && distinctEquipments > 1) {
    const diffEq = poolAfterFaultRepeat.filter(
      (tpl) => tpl.equipmentId !== options.previousEquipmentId
    );
    if (diffEq.length > 0) {
      finalCandidates = diffEq;
    } else {
      const anyDiffEq = candidates.filter(
        (tpl) => tpl.equipmentId !== options.previousEquipmentId
      );
      if (anyDiffEq.length > 0) {
        finalCandidates = anyDiffEq;
      }
    }
  }

  const template = rng.pick(finalCandidates);
  const ctx = buildTechContext(rng, template.equipmentId);
  const priority = derivePriority(rng, template.basePriority, difficulty, options.priorityOnly);
  const caller = rng.pick(CALLERS);
  const ticketNum = String(1000 + (seed % 9000)).padStart(4, '0');
  const parTimeSec =
    options.priorityOnly === 'CRITICA'
      ? Math.max(60, Math.round(template.baseParTimeSec * 0.85))
      : template.baseParTimeSec;

  return {
    ticketId: `PROC-${ticketNum}`,
    equipmentId: template.equipmentId,
    levelId: template.levelId,
    title: `${template.title} (${ctx.tag})`,
    symptom: template.buildSymptom(ctx),
    area: ctx.area,
    priority,
    parTimeSec,
    basePoints: computeBasePoints(priority),
    caller,
    safetyTag: template.safetyTag,
    hint: template.buildHint(ctx),
    isProcedural: true,
    proceduralSeed: seed,
    faultCode: template.faultCode,
    assetTag: ctx.tag,
    techSpec: ctx.techSpec,
  };
}

export function generateProceduralBatch(options: {
  readonly seed: number;
  readonly count: number;
  readonly allowedEquipmentIds?: readonly string[];
  readonly difficulty?: PlantaoDifficulty;
  readonly priorityOnly?: PlantaoPriority;
}): readonly PlantaoTicket[] {
  const tickets: PlantaoTicket[] = [];
  const recentFaultPairs: string[] = [];

  for (let i = 0; i < options.count; i += 1) {
    const derivedSeed = ((options.seed >>> 0) + Math.imul(i + 1, 2654435761)) >>> 0;
    const prevEq = i > 0 ? tickets[i - 1].equipmentId : null;
    const ticket = generateProceduralTicket({
      seed: derivedSeed,
      allowedEquipmentIds: options.allowedEquipmentIds,
      difficulty: options.difficulty,
      priorityOnly: options.priorityOnly,
      previousEquipmentId: prevEq,
      recentFaultPairs,
    });
    tickets.push(ticket);
    if (ticket.faultCode) {
      recentFaultPairs.push(getFaultPairKey(ticket.equipmentId, ticket.faultCode));
    }
  }

  return tickets;
}
