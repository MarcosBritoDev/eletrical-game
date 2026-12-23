import type { CatalogRule, RuleCategory, ShiftDay } from './types';

export const RULES_CATALOG: readonly CatalogRule[] = [
  // =========================================================================
  // DIA 1: NR-10 & Motores / Megômetro
  // =========================================================================
  {
    id: 'missing-loto',
    unlockDay: 1,
    category: 'NR10',
    title: 'Bloqueio LOTO Obrigatório',
    description: 'Serviço em rede energizada (380 V) exige cadeado e assinatura válida na Permissão LOTO.',
    fieldPair: ['os_voltage', 'loto_status'],
    accidentReport: 'Energização indevida durante intervenção em 380 V causou arco elétrico e risco fatal (NR-10).',
  },
  {
    id: 'wrong-motor-closure',
    unlockDay: 1,
    category: 'MOTORS',
    title: 'Fechamento de Motor Incorreto',
    description: 'Motor 220/380 V alimentado em rede 380 V deve ser fechado em Estrela (Y), nunca em Triângulo (Δ).',
    fieldPair: ['os_voltage', 'motor_closure'],
    accidentReport: 'Curto/sobretensão em Δ sob 380 V queimou o enrolamento do motor trifásico.',
  },
  {
    id: 'low-megger',
    unlockDay: 1,
    category: 'MOTORS',
    title: 'Isolamento Abaixo do Mínimo',
    description: 'Resistência de isolamento no megômetro deve ser ≥ 5 MΩ antes de liberar a partida.',
    fieldPair: ['megger_value', 'field_release'],
    accidentReport: 'Partida com isolação crítica (< 5 MΩ) provocou fuga à terra e explosão na caixa de ligação.',
  },
  {
    id: 'unbalanced-ohms',
    unlockDay: 1,
    category: 'MOTORS',
    title: 'Desbalanceamento Ôhmico de Bobinas',
    description: 'Resistência ôhmica entre bobinas U/V/W deve ser equilibrada (diferença ≤ 5%). Valores díspares indicam espiras em curto.',
    fieldPair: ['winding_ohms', 'field_release'],
    accidentReport: 'Motor com espiras em curto entrou em sobrecorrente imediata e danificou o estator.',
  },

  // =========================================================================
  // DIA 2: + NR-10 / Painel & Sensores 24 Vcc
  // =========================================================================
  {
    id: 'expired-os-date',
    unlockDay: 2,
    category: 'NR10',
    title: 'Validade da Ordem de Serviço',
    description: 'A data de emissão/validade da O.S. deve corresponder ao dia do turno atual.',
    fieldPair: ['os_date', 'shift_date'],
    accidentReport: 'Execução baseada em O.S. vencida aplicou revisão antiga e desenergizou linha errada.',
  },
  {
    id: 'breaker-oversized',
    unlockDay: 2,
    category: 'NR10',
    title: 'Disjuntor Superdimensionado',
    description: 'A corrente nominal do disjuntor não pode ultrapassar a ampacidade declarada do condutor.',
    fieldPair: ['breaker_rating', 'cable_ampacity'],
    accidentReport: 'Sobrecarga sem desarme do disjuntor derreteu a isolação dos cabos e iniciou princípio de incêndio.',
  },
  {
    id: 'wrong-wire-color',
    unlockDay: 2,
    category: 'NR10',
    title: 'Cor de Condutor Fora do Padrão IEC',
    description: 'Condutor de proteção (PE) deve ser Verde/Amarelo e o Neutro (N) deve ser Azul-claro (NBR 5410 / IEC).',
    fieldPair: ['conductor_role', 'conductor_color'],
    accidentReport: 'Troca de cor de condutor levou eletricista a energizar a carcaça achando ser Neutro.',
  },
  {
    id: 'missing-thermal-relay',
    unlockDay: 2,
    category: 'NR10',
    title: 'Relé Térmico (FT1) Ausente / Desajustado',
    description: 'Motor trifásico energizado exige proteção de sobrecarga FT1 ajustada conforme a corrente nominal de placa.',
    fieldPair: ['motor_current', 'thermal_relay_setting'],
    accidentReport: 'Rotor travado sem atuação do relé térmico queimou o motor em poucos segundos.',
  },
  {
    id: 'sensor-polarity-mismatch',
    unlockDay: 2,
    category: 'SENSORS',
    title: 'Polaridade de Sensor (PNP/NPN)',
    description: 'A polaridade do sensor instalado deve coincidir com o tipo exigido pela entrada digital do CLP.',
    fieldPair: ['plc_input_type', 'sensor_polarity'],
    accidentReport: 'Sensor incompatível deixou a entrada cega e causou colisão mecânica na esteira.',
  },
  {
    id: 'sensor-voltage-error',
    unlockDay: 2,
    category: 'SENSORS',
    title: 'Tensão de Alimentação do Sensor',
    description: 'Sensor especificado em 24 Vcc nunca pode ser alimentado em 220 Vca.',
    fieldPair: ['sensor_spec_voltage', 'sensor_supply_voltage'],
    accidentReport: 'Sobretensão de 220 Vca destruiu a eletrônica do sensor e desarmou o disjuntor de comando.',
  },
  {
    id: 'sensor-no-nf-mismatch',
    unlockDay: 2,
    category: 'SENSORS',
    title: 'Tipo de Contato do Sensor (NA/NF)',
    description: 'Intertravamento fail-safe exige contato NF (normalmente fechado), nunca NA.',
    fieldPair: ['sensor_required_contact', 'sensor_installed_contact'],
    accidentReport: 'Contato NA no intertravamento não acusou cabo rompido e falhou ao parar a máquina.',
  },

  // =========================================================================
  // DIA 3: + CLP, VFD & Pneumática Básica
  // =========================================================================
  {
    id: 'vfd-p401-low',
    unlockDay: 3,
    category: 'VFD',
    title: 'P401 Menor que Corrente de Placa',
    description: 'O parâmetro P401 (corrente nominal no inversor) deve acompanhar a corrente da placa do motor.',
    fieldPair: ['motor_current', 'vfd_p401'],
    accidentReport: 'Inversor subparametrizado desarmou por sobrecarga falsa (F002/E.OC) e travou a produção.',
  },
  {
    id: 'vfd-ramp-too-short',
    unlockDay: 3,
    category: 'VFD',
    title: 'Rampa Curta para Alta Inércia',
    description: 'Cargas de alta inércia exigem rampa de aceleração/desaceleração (P100/P101) ≥ 5 s.',
    fieldPair: ['load_inertia', 'vfd_ramp'],
    accidentReport: 'Rampa brusca em carga pesada gerou sobrecorrente no barramento CC e rompeu acoplamento.',
  },
  {
    id: 'vfd-max-freq-excess',
    unlockDay: 3,
    category: 'VFD',
    title: 'Frequência Máxima (P134) Excedida',
    description: 'O limite P134 do inversor não pode ultrapassar a frequência máxima mecânica permitida na O.S.',
    fieldPair: ['os_max_freq', 'vfd_p134'],
    accidentReport: 'Sobrerrotação acima do limite mecânico danificou rolamentos e gerou vibração crítica.',
  },
  {
    id: 'plc-forced-bit',
    unlockDay: 3,
    category: 'PLC',
    title: 'Bit Forçado no CLP',
    description: 'Nenhuma saída física (ex.: Q0.0) pode permanecer com Force / STUCK_BIT ativo na entrega.',
    fieldPair: ['plc_force_status', 'field_release'],
    accidentReport: 'Atuador partiu sozinho por saída forçada no CLP e atingiu operador no pós-manutenção.',
  },
  {
    id: 'plc-timer-unit-wrong',
    unlockDay: 3,
    category: 'PLC',
    title: 'Tempo do Temporizador TON Incorreto',
    description: 'O preset do temporizador TON deve bater com o ciclo exigido pela O.S. (ex.: segundos vs milissegundos/minutos).',
    fieldPair: ['os_cycle_time', 'plc_ton_preset'],
    accidentReport: 'Base de tempo incorreta no TON disparou o atuador fora de sincronia e travou a linha.',
  },
  {
    id: 'pneu-low-pressure',
    unlockDay: 3,
    category: 'PNEUMATICS',
    title: 'Pressão do FRL Abaixo do Mínimo',
    description: 'Unidade de conservação FRL deve operar com pressão ≥ 4,0 bar antes de liberar a produção.',
    fieldPair: ['frl_pressure', 'field_release'],
    accidentReport: 'Pressão insuficiente deixou o cilindro sem força e provocou encravamento da peça no molde.',
  },

  // =========================================================================
  // DIA 4: + Solenoide, NR-12 & Redes Industriais
  // =========================================================================
  {
    id: 'pneu-voltage-mismatch',
    unlockDay: 4,
    category: 'PNEUMATICS',
    title: 'Tensão da Solenoide Incompatível',
    description: 'A bobina da válvula solenoide instalada deve ter a mesma tensão especificada na O.S. (24 Vcc vs 220 Vca).',
    fieldPair: ['solenoid_spec_voltage', 'solenoid_installed_voltage'],
    accidentReport: 'Bobina 24 Vcc energizada em 220 Vca queimou instantaneamente com emissão de fumaça.',
  },
  {
    id: 'nr12-missing-edm',
    unlockDay: 4,
    category: 'SAFETY',
    title: 'Segurança NR-12 — Loop EDM',
    description: 'Relé de segurança SR1 exige loop EDM (K1/K2 NF) testado e fechado antes da liberação.',
    fieldPair: ['nr12_relay_tag', 'edm_status'],
    accidentReport: 'Contato soldado não detectado (sem EDM) anulou a parada de emergência na prensa.',
  },
  {
    id: 'nr12-single-channel',
    unlockDay: 4,
    category: 'SAFETY',
    title: 'Emergência em Canal Único (NR-12)',
    description: 'Botão de emergência deve ser ligado em duplo canal (S11–S12 / S21–S22), nunca em canal único.',
    fieldPair: ['nr12_required_cat', 'nr12_channels'],
    accidentReport: 'Curto no fio único de emergência impediu o desligamento seguro em situação de risco.',
  },
  {
    id: 'network-wrong-subnet',
    unlockDay: 4,
    category: 'NETWORKS',
    title: 'Sub-rede IHM / CLP Divergente',
    description: 'Com máscara 255.255.255.0, o IP da IHM e o IP do CLP devem pertencer à mesma sub-rede.',
    fieldPair: ['plc_ip', 'hmi_ip'],
    accidentReport: 'IHM perdeu comunicação com o CLP e deixou a operação cega sem alarmes.',
  },
  {
    id: 'modbus-duplicate-id',
    unlockDay: 4,
    category: 'NETWORKS',
    title: 'Slave ID Modbus Duplicado',
    description: 'Cada escravo na rede Modbus RTU deve possuir um endereço Slave ID exclusivo.',
    fieldPair: ['modbus_dev_a_id', 'modbus_dev_b_id'],
    accidentReport: 'Colisão de endereços Modbus corrompeu leituras de processo e derrubou o barramento RS-485.',
  },
  {
    id: 'rs485-missing-terminator',
    unlockDay: 4,
    category: 'NETWORKS',
    title: 'Terminação RS-485 (120 Ω) Ausente',
    description: 'Barramentos RS-485 longos exigem resistor de terminação de 120 Ω habilitado nas duas extremidades.',
    fieldPair: ['rs485_bus_length', 'rs485_termination'],
    accidentReport: 'Reflexão de sinal sem terminação de 120 Ω gerou erros de CRC intermitentes e parada da rede.',
  },

  // =========================================================================
  // DIA 5: + Instrumentação & PID (Plantão Completo)
  // =========================================================================
  {
    id: 'pid-open-loop',
    unlockDay: 5,
    category: 'PID',
    title: 'Rompimento de Loop 4–20 mA',
    description: 'Leitura abaixo de 3,8 mA indica falha/cabo rompido (não pode ser liberada como operação normal).',
    fieldPair: ['pid_current', 'pid_status'],
    accidentReport: 'Malha PID abriu válvula a 100% por sinal rompido (< 3,8 mA), causando transbordo no tanque.',
  },
  {
    id: 'pid-inverted-action',
    unlockDay: 5,
    category: 'PID',
    title: 'Ação de Controle PID Invertida',
    description: 'Malha de aquecimento (forno/trocador) exige ação REVERSE (aumentar saída quando PV < SP), nunca DIRECT.',
    fieldPair: ['pid_process_type', 'pid_control_action'],
    accidentReport: 'Ação DIRECT no forno gerou realimentação positiva e elevou a temperatura até desarme de segurança.',
  },
];

export function getRulesForDay(day: ShiftDay): readonly CatalogRule[] {
  if (day === 0) {
    return RULES_CATALOG.filter(
      (rule) =>
        rule.id === 'missing-loto' ||
        rule.id === 'wrong-motor-closure' ||
        rule.id === 'low-megger'
    );
  }
  return RULES_CATALOG.filter((rule) => rule.unlockDay <= day);
}

export function getCategoriesForDay(day: ShiftDay): readonly RuleCategory[] {
  const seen = new Set<RuleCategory>();
  const categories: RuleCategory[] = [];
  for (const rule of getRulesForDay(day)) {
    if (!seen.has(rule.category)) {
      seen.add(rule.category);
      categories.push(rule.category);
    }
  }
  return categories;
}

export function getRuleById(ruleId: string): CatalogRule | undefined {
  return RULES_CATALOG.find((rule) => rule.id === ruleId);
}
