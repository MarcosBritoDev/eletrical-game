import { createRng, type Rng } from './rng';
import { getRuleById, getRulesForDay, RULES_CATALOG } from './rulesCatalog';
import type {
  CatalogRule,
  DocumentField,
  InspectionCase,
  InspectionDocument,
  ShiftDay,
} from './types';

function pick<T>(rng: Rng, items: readonly T[]): T {
  return rng.pick(items);
}

function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng.next() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

const REQUESTERS: readonly string[] = [
  'Supervisor de Produção',
  'Técnico de Turno',
  'Engenheiro de Manutenção',
  'Encarregado da Linha 02',
  'Operador Líder (Bomba/Esteira)',
];

const NORMAL_URGENCY: readonly string[] = [
  'O.S. de rotina aguardando conferência antes da partida.',
  'Documentação anexada na prancheta. Pode validar com calma.',
  'Linha parada para manutenção programada. Aguardando liberação.',
  'Equipe aguardando carimbo no quadro de entrada.',
];

const HIGH_URGENCY: readonly string[] = [
  'Diretoria cobrando retorno! Libera logo que a linha tá parada!',
  'Cada minuto parado custa R$ 2.500. Já conferi por cima, pode aprovar!',
  'Caminhão esperando carga na expedição! Precisamos ligar AGORA!',
  'A gente sempre liga assim no turno da noite, só carimba!',
  'Pressão máxima na produção — não atrasa o cronograma!',
];

const EQUIPMENT_LIST: readonly string[] = [
  'Bomba de Recalque M1 (15 CV)',
  'Esteira Transportadora M2 (7,5 CV)',
  'Exaustor do Silo M3 (10 CV)',
  'Agitador do Tanque T4 (5 CV)',
  'Compressor Auxiliar M5 (20 CV)',
  'Prensa Hidráulica P1 (30 CV)',
];

const TECH_NAMES: readonly string[] = [
  'C. Almeida (CREA-SP)',
  'R. Ferreira (NR-10)',
  'M. Souza (Automação)',
  'J. Batista (Elétrica)',
  'A. Costa (Manutenção)',
];

const SHIFT_DATES: Readonly<Record<ShiftDay, string>> = {
  0: '2026-12-23',
  1: '2026-12-23',
  2: '2026-12-24',
  3: '2026-12-25',
  4: '2026-12-26',
  5: '2026-12-27',
};

const EXPIRED_DATES: readonly string[] = ['2026-11-18', '2026-12-01', '2026-12-10', '2026-10-30'];

function buildBaseOsDoc(
  osNumber: string,
  equipment: string,
  voltage: string,
  osDate: string,
  shiftDate: string,
  requester: string,
  extraFields: readonly DocumentField[] = []
): InspectionDocument {
  const fields: DocumentField[] = [
    { id: 'os_number', label: 'Nº O.S.', value: osNumber },
    { id: 'equipment', label: 'Equipamento', value: equipment },
    { id: 'os_voltage', label: 'Tensão da Rede', value: voltage, highlightable: true },
    { id: 'os_date', label: 'Data da O.S.', value: osDate, highlightable: true },
    { id: 'shift_date', label: 'Turno Atual', value: shiftDate, highlightable: true },
    ...extraFields,
  ];

  return {
    type: 'OS',
    title: 'Ordem de Serviço (O.S.)',
    fields,
    signature: requester,
    date: osDate,
  };
}

export function generateTutorialCases(): InspectionCase[] {
  const closureRule = getRuleById('wrong-motor-closure')!;
  const meggerRule = getRuleById('low-megger')!;

  const t01: InspectionCase = {
    id: 'tutorial-t01',
    day: 0,
    requester: 'Instrutor de Segurança',
    urgencyMessage: 'Vamos começar com uma O.S. correta. Confira os documentos e libere!',
    tutorialNote: 'O.S. #T01 — Caso válido: confira LOTO assinado e fechamento Y em 380 V.',
    isValid: true,
    documents: [
      buildBaseOsDoc(
        'O.S. #T01',
        'Bomba de Água Industrial M1 (10 CV)',
        '380 V AC',
        SHIFT_DATES[0],
        SHIFT_DATES[0],
        'Instrutor de Segurança'
      ),
      {
        type: 'LOTO_PERMIT',
        title: 'Permissão de Trabalho LOTO',
        fields: [
          { id: 'loto_tag', label: 'Cadeado / Etiqueta', value: 'CAD-001 (Travado)' },
          {
            id: 'loto_status',
            label: 'Status LOTO',
            value: 'Bloqueado, testado e assinado',
            highlightable: true,
          },
          { id: 'zero_energy', label: 'Ausência de Tensão', value: 'Confirmado (0,0 V)' },
        ],
        signature: 'R. Ferreira (NR-10)',
        date: SHIFT_DATES[0],
      },
      {
        type: 'NAMEPLATE',
        title: 'Placa do Motor',
        fields: [
          { id: 'motor_voltage_rating', label: 'Tensão Nominal', value: '220/380 V (60 Hz)' },
          {
            id: 'motor_closure',
            label: 'Fechamento',
            value: 'Estrela (Y)',
            highlightable: true,
          },
          { id: 'motor_current', label: 'Corrente (380 V)', value: '14.8 A', highlightable: true },
        ],
        date: SHIFT_DATES[0],
      },
    ],
  };

  const t02: InspectionCase = {
    id: 'tutorial-t02',
    day: 0,
    requester: 'Supervisor de Produção',
    urgencyMessage: 'Motor 220/380 V pronto na caixa. Só liberar a partida!',
    tutorialNote: 'O.S. #T02 — Use a Lupa para marcar Tensão da Rede e Fechamento antes de bloquear.',
    isValid: false,
    discrepancy: {
      id: closureRule.id,
      category: closureRule.category,
      description: closureRule.description,
      fieldPair: closureRule.fieldPair,
      accidentReport: closureRule.accidentReport,
    },
    documents: [
      buildBaseOsDoc(
        'O.S. #T02',
        'Exaustor Central M2 (15 CV)',
        '380 V AC',
        SHIFT_DATES[0],
        SHIFT_DATES[0],
        'Supervisor de Produção'
      ),
      {
        type: 'NAMEPLATE',
        title: 'Placa do Motor',
        fields: [
          { id: 'motor_voltage_rating', label: 'Tensão Nominal', value: '220/380 V (60 Hz)' },
          {
            id: 'motor_closure',
            label: 'Fechamento',
            value: 'Triângulo (Δ)',
            highlightable: true,
          },
          { id: 'motor_current', label: 'Corrente Nominal', value: '21.0 A', highlightable: true },
        ],
        date: SHIFT_DATES[0],
      },
      {
        type: 'LOTO_PERMIT',
        title: 'Permissão de Trabalho LOTO',
        fields: [
          {
            id: 'loto_status',
            label: 'Status LOTO',
            value: 'Bloqueado, testado e assinado',
            highlightable: true,
          },
          { id: 'zero_energy', label: 'Ausência de Tensão', value: 'Confirmado (0,0 V)' },
        ],
        signature: 'C. Almeida (CREA-SP)',
        date: SHIFT_DATES[0],
      },
    ],
  };

  const t03: InspectionCase = {
    id: 'tutorial-t03',
    day: 0,
    requester: 'Técnico de Turno',
    urgencyMessage: 'Fiz o teste de megômetro rápido e coloquei como normal. Pode aprovar.',
    tutorialNote: 'O.S. #T03 — Filtre o Manual em Motores, confira o limite ≥ 5 MΩ, marque na Lupa e bloqueie.',
    isValid: false,
    discrepancy: {
      id: meggerRule.id,
      category: meggerRule.category,
      description: meggerRule.description,
      fieldPair: meggerRule.fieldPair,
      accidentReport: meggerRule.accidentReport,
    },
    documents: [
      buildBaseOsDoc(
        'O.S. #T03',
        'Compressor Auxiliar M3 (20 CV)',
        '380 V AC',
        SHIFT_DATES[0],
        SHIFT_DATES[0],
        'Técnico de Turno'
      ),
      {
        type: 'FIELD_REPORT',
        title: 'Laudo de Campo (Megômetro)',
        fields: [
          { id: 'megger_test_v', label: 'Tensão de Ensaio', value: '500 V DC' },
          {
            id: 'megger_value',
            label: 'Isolamento Fase-Terra',
            value: '0.9 MΩ',
            highlightable: true,
          },
          {
            id: 'field_release',
            label: 'Parecer Técnico',
            value: 'Normal (Liberar partida)',
            highlightable: true,
          },
        ],
        signature: 'J. Batista (Elétrica)',
        date: SHIFT_DATES[0],
      },
      {
        type: 'LOTO_PERMIT',
        title: 'Permissão de Trabalho LOTO',
        fields: [
          {
            id: 'loto_status',
            label: 'Status LOTO',
            value: 'Bloqueado, testado e assinado',
            highlightable: true,
          },
        ],
        signature: 'J. Batista (Elétrica)',
        date: SHIFT_DATES[0],
      },
    ],
  };

  return [t01, t02, t03];
}

function buildScenarioDocuments(
  rule: CatalogRule,
  invalid: boolean,
  day: ShiftDay,
  seq: number,
  rng: Rng
): InspectionDocument[] {
  const osNumber = `OS-${day}${String(seq).padStart(2, '0')}${Math.floor(10 + rng.next() * 89)}`;
  const equipment = pick(rng, EQUIPMENT_LIST);
  const tech = pick(rng, TECH_NAMES);
  const requester = pick(rng, REQUESTERS);
  const shiftDate = SHIFT_DATES[day];

  switch (rule.id) {
    case 'missing-loto':
      return [
        buildBaseOsDoc(osNumber, equipment, '380 V AC', shiftDate, shiftDate, requester),
        {
          type: 'LOTO_PERMIT',
          title: 'Permissão de Trabalho LOTO',
          fields: [
            { id: 'loto_tag', label: 'Etiqueta / Cadeado', value: invalid ? 'NÃO APLICADO' : 'CAD-014 (Travado)' },
            {
              id: 'loto_status',
              label: 'Status LOTO',
              value: invalid ? 'Sem assinatura / Sem bloqueio' : 'Bloqueado, testado e assinado',
              highlightable: true,
            },
            { id: 'zero_energy', label: 'Teste de Ausência (0 V)', value: invalid ? 'Pendente' : 'Confirmado (0,2 V)' },
          ],
          signature: invalid ? undefined : tech,
          date: shiftDate,
        },
        {
          type: 'FIELD_REPORT',
          title: 'Laudo de Campo',
          fields: [
            { id: 'megger_value', label: 'Megômetro', value: `${(18 + rng.next() * 40).toFixed(1)} MΩ`, highlightable: true },
            { id: 'field_release', label: 'Parecer Técnico', value: 'Aguardando liberação de partida', highlightable: true },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];

    case 'wrong-motor-closure':
      return [
        buildBaseOsDoc(osNumber, equipment, '380 V AC', shiftDate, shiftDate, requester),
        {
          type: 'NAMEPLATE',
          title: 'Placa do Motor',
          fields: [
            { id: 'motor_voltage_rating', label: 'Tensão Nominal', value: '220/380 V (60 Hz)' },
            { id: 'motor_current', label: 'Corrente (380 V)', value: '12.4 A', highlightable: true },
            {
              id: 'motor_closure',
              label: 'Fechamento',
              value: invalid ? 'Triângulo (Δ)' : 'Estrela (Y)',
              highlightable: true,
            },
          ],
          date: shiftDate,
        },
        {
          type: 'LOTO_PERMIT',
          title: 'Permissão de Trabalho LOTO',
          fields: [
            { id: 'loto_status', label: 'Status LOTO', value: 'Bloqueado, testado e assinado', highlightable: true },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];

    case 'low-megger': {
      const lowVal = pick(rng, ['0.4 MΩ', '0.8 MΩ', '1.9 MΩ', '3.2 MΩ']);
      const okVal = pick(rng, ['12.5 MΩ', '28.0 MΩ', '45.2 MΩ', '110.0 MΩ']);
      return [
        buildBaseOsDoc(osNumber, equipment, '380 V AC', shiftDate, shiftDate, requester),
        {
          type: 'FIELD_REPORT',
          title: 'Laudo de Campo (Megômetro)',
          fields: [
            { id: 'megger_test_v', label: 'Tensão de Ensaio', value: '500 V DC' },
            {
              id: 'megger_value',
              label: 'Isolamento Fase-Terra',
              value: invalid ? lowVal : okVal,
              highlightable: true,
            },
            {
              id: 'field_release',
              label: 'Conclusão do Laudo',
              value: invalid ? 'Normal (Liberar partida)' : 'Aprovado para partida direta',
              highlightable: true,
            },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];
    }

    case 'unbalanced-ohms':
      return [
        buildBaseOsDoc(osNumber, equipment, '380 V AC', shiftDate, shiftDate, requester),
        {
          type: 'FIELD_REPORT',
          title: 'Laudo de Campo (Bobinas)',
          fields: [
            {
              id: 'winding_ohms',
              label: 'Resistência U / V / W',
              value: invalid ? '2.4 Ω / 2.5 Ω / 4.8 Ω' : '2.4 Ω / 2.4 Ω / 2.5 Ω',
              highlightable: true,
            },
            {
              id: 'field_release',
              label: 'Conclusão do Laudo',
              value: invalid ? 'Normal (Liberar partida)' : 'Bobinas equilibradas (OK)',
              highlightable: true,
            },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];

    case 'expired-os-date': {
      const osDate = invalid ? pick(rng, EXPIRED_DATES) : shiftDate;
      return [
        buildBaseOsDoc(osNumber, equipment, '380 V AC', osDate, shiftDate, requester),
        {
          type: 'LOTO_PERMIT',
          title: 'Permissão de Trabalho LOTO',
          fields: [
            { id: 'loto_status', label: 'Status LOTO', value: 'Bloqueado, testado e assinado', highlightable: true },
            { id: 'zero_energy', label: 'Teste 0 V', value: 'Confirmado' },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];
    }

    case 'breaker-oversized': {
      const cableAmp = pick(rng, ['21 A (2,5 mm²)', '28 A (4,0 mm²)']);
      const breakerRating = invalid
        ? cableAmp.startsWith('21')
          ? '50 A (Curva C)'
          : '63 A (Curva C)'
        : cableAmp.startsWith('21')
          ? '20 A (Curva C)'
          : '25 A (Curva C)';
      return [
        buildBaseOsDoc(osNumber, equipment, '380 V AC', shiftDate, shiftDate, requester),
        {
          type: 'FIELD_REPORT',
          title: 'Laudo de Campo (Proteção)',
          fields: [
            { id: 'breaker_tag', label: 'Disjuntor', value: pick(rng, ['Q1 (Tripolar)', 'Q2 (Geral)', 'Q4 (Ramal)']) },
            { id: 'breaker_rating', label: 'Corrente do Disjuntor', value: breakerRating, highlightable: true },
            { id: 'cable_ampacity', label: 'Capacidade do Cabo', value: cableAmp, highlightable: true },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];
    }

    case 'wrong-wire-color': {
      const isPe = rng.next() > 0.5;
      return [
        buildBaseOsDoc(osNumber, equipment, '380 V AC', shiftDate, shiftDate, requester),
        {
          type: 'FIELD_REPORT',
          title: 'Inspeção de Fiação (IEC)',
          fields: [
            {
              id: 'conductor_role',
              label: 'Função do Condutor',
              value: isPe ? 'PE (Terra de Proteção)' : 'N (Neutro)',
              highlightable: true,
            },
            {
              id: 'conductor_color',
              label: 'Cor Instalada',
              value: invalid
                ? isPe
                  ? 'Preto / Vermelho'
                  : 'Verde/Amarelo'
                : isPe
                  ? 'Verde/Amarelo'
                  : 'Azul-claro',
              highlightable: true,
            },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];
    }

    case 'missing-thermal-relay': {
      const motorAmps = pick(rng, ['9.0 A', '12.5 A', '18.0 A']);
      return [
        buildBaseOsDoc(osNumber, equipment, '380 V AC', shiftDate, shiftDate, requester),
        {
          type: 'NAMEPLATE',
          title: 'Placa do Motor',
          fields: [
            { id: 'motor_current', label: 'Corrente Nominal (In)', value: motorAmps, highlightable: true },
            { id: 'motor_closure', label: 'Fechamento', value: 'Estrela (Y)', highlightable: true },
          ],
          date: shiftDate,
        },
        {
          type: 'FIELD_REPORT',
          title: 'Laudo do Painel (FT1)',
          fields: [
            {
              id: 'thermal_relay_setting',
              label: 'Ajuste Relé Térmico FT1',
              value: invalid ? 'Bypassado / Sem ajuste' : `${motorAmps} (Ajustado)`,
              highlightable: true,
            },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];
    }

    case 'sensor-polarity-mismatch': {
      const plcType = pick(rng, ['PNP', 'NPN']);
      const sensorType = invalid ? (plcType === 'PNP' ? 'NPN' : 'PNP') : plcType;
      return [
        buildBaseOsDoc(osNumber, equipment, '24 V DC (Comando)', shiftDate, shiftDate, requester),
        {
          type: 'FIELD_REPORT',
          title: 'Laudo de Campo (Sensores)',
          fields: [
            { id: 'sensor_tag', label: 'Tag do Sensor', value: pick(rng, ['B1 (Indutivo)', 'B2 (Óptico)', 'S4 (Capacitivo)']) },
            { id: 'sensor_polarity', label: 'Polaridade Instalada', value: `Sensor ${sensorType} (3 fios)`, highlightable: true },
          ],
          signature: tech,
          date: shiftDate,
        },
        {
          type: 'NETWORK_CONFIG',
          title: 'Cartão de Entrada do CLP',
          fields: [
            { id: 'plc_slot', label: 'Entrada Digital', value: pick(rng, ['DI 0.2', 'DI 0.5', 'DI 1.1']) },
            { id: 'plc_input_type', label: 'Tipo Exigido pelo Cartão', value: `${plcType} (24 V DC)`, highlightable: true },
          ],
          date: shiftDate,
        },
      ];
    }

    case 'sensor-voltage-error':
      return [
        buildBaseOsDoc(osNumber, equipment, '24 V DC (Comando)', shiftDate, shiftDate, requester),
        {
          type: 'FIELD_REPORT',
          title: 'Laudo de Campo (Sensores)',
          fields: [
            { id: 'sensor_spec_voltage', label: 'Tensão Nominal do Sensor', value: '24 Vcc', highlightable: true },
            {
              id: 'sensor_supply_voltage',
              label: 'Alimentação Ligada',
              value: invalid ? '220 Vca' : '24 Vcc',
              highlightable: true,
            },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];

    case 'sensor-no-nf-mismatch':
      return [
        buildBaseOsDoc(osNumber, equipment, '24 V DC (Segurança)', shiftDate, shiftDate, requester),
        {
          type: 'FIELD_REPORT',
          title: 'Laudo de Intertravamento',
          fields: [
            {
              id: 'sensor_required_contact',
              label: 'Contato Exigido (Fail-Safe)',
              value: 'NF (Normalmente Fechado)',
              highlightable: true,
            },
            {
              id: 'sensor_installed_contact',
              label: 'Contato Instalado',
              value: invalid ? 'NA (Normalmente Aberto)' : 'NF (Normalmente Fechado)',
              highlightable: true,
            },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];

    case 'vfd-p401-low': {
      const motorAmps = pick(rng, ['8.5 A', '11.2 A', '15.0 A']);
      const vfdAmps = invalid
        ? motorAmps === '8.5 A'
          ? '5.0 A'
          : motorAmps === '11.2 A'
            ? '6.8 A'
            : '9.2 A'
        : motorAmps;
      return [
        buildBaseOsDoc(osNumber, equipment, '380 V AC', shiftDate, shiftDate, requester),
        {
          type: 'NAMEPLATE',
          title: 'Placa do Motor',
          fields: [
            { id: 'motor_closure', label: 'Fechamento', value: 'Estrela (Y)', highlightable: true },
            { id: 'motor_current', label: 'Corrente Nominal (Placa)', value: motorAmps, highlightable: true },
          ],
          date: shiftDate,
        },
        {
          type: 'VFD_PRINT',
          title: 'Print de Parâmetros (VFD)',
          fields: [
            { id: 'vfd_model', label: 'Inversor', value: 'CFW500 / ATV320' },
            { id: 'vfd_p401', label: 'P401 (Corrente Motor)', value: vfdAmps, highlightable: true },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];
    }

    case 'vfd-ramp-too-short':
      return [
        buildBaseOsDoc(osNumber, equipment, '380 V AC', shiftDate, shiftDate, requester),
        {
          type: 'VFD_PRINT',
          title: 'Print de Parâmetros (VFD)',
          fields: [
            { id: 'load_inertia', label: 'Perfil da Carga', value: 'Alta inércia (volante/ventilador)', highlightable: true },
            {
              id: 'vfd_ramp',
              label: 'P100 / P101 (Rampas)',
              value: invalid ? '0.5 s / 0.5 s' : '12.0 s / 15.0 s',
              highlightable: true,
            },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];

    case 'vfd-max-freq-excess':
      return [
        buildBaseOsDoc(osNumber, equipment, '380 V AC', shiftDate, shiftDate, requester, [
          { id: 'os_max_freq', label: 'Limite Mecânico (O.S.)', value: '60 Hz Máx.', highlightable: true },
        ]),
        {
          type: 'VFD_PRINT',
          title: 'Print de Parâmetros (VFD)',
          fields: [
            { id: 'vfd_model', label: 'Inversor', value: 'CFW500' },
            {
              id: 'vfd_p134',
              label: 'P134 (Freq. Máxima)',
              value: invalid ? '90 Hz' : '60 Hz',
              highlightable: true,
            },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];

    case 'plc-forced-bit': {
      const outputTag = pick(rng, ['Q0.0', 'Q0.2', 'Q1.4']);
      return [
        buildBaseOsDoc(osNumber, equipment, '24 V DC / 380 V', shiftDate, shiftDate, requester),
        {
          type: 'FIELD_REPORT',
          title: 'Laudo de Comissionamento CLP',
          fields: [
            {
              id: 'plc_force_status',
              label: `Status da Saída ${outputTag}`,
              value: invalid ? `STUCK_BIT / FORCE ON em ${outputTag}` : 'Sem bits forçados (AUTO)',
              highlightable: true,
            },
            { id: 'field_release', label: 'Parecer de Entrega', value: 'Entregando painel para operação', highlightable: true },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];
    }

    case 'plc-timer-unit-wrong':
      return [
        buildBaseOsDoc(osNumber, equipment, '24 V DC (CLP)', shiftDate, shiftDate, requester, [
          { id: 'os_cycle_time', label: 'Ciclo da Esteira', value: '5.0 s (TON)', highlightable: true },
        ]),
        {
          type: 'FIELD_REPORT',
          title: 'Auditoria do Programa CLP',
          fields: [
            { id: 'plc_block', label: 'Bloco Temporizador', value: 'TON_ESTEIRA (T#)' },
            {
              id: 'plc_ton_preset',
              label: 'Preset Configurado (PT)',
              value: invalid ? 'T#50ms (0.05 s)' : 'T#5s (5.0 s)',
              highlightable: true,
            },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];

    case 'pneu-low-pressure':
      return [
        buildBaseOsDoc(osNumber, equipment, 'Ar Comprimido / 24 V DC', shiftDate, shiftDate, requester),
        {
          type: 'FIELD_REPORT',
          title: 'Laudo Eletropneumático (FRL)',
          fields: [
            {
              id: 'frl_pressure',
              label: 'Manômetro FRL',
              value: invalid ? '2.4 bar' : '6.0 bar',
              highlightable: true,
            },
            {
              id: 'field_release',
              label: 'Parecer Técnico',
              value: invalid ? 'Liberar para produção' : 'Pressão nominal OK',
              highlightable: true,
            },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];

    case 'pneu-voltage-mismatch':
      return [
        buildBaseOsDoc(osNumber, equipment, '24 V DC (Comando)', shiftDate, shiftDate, requester, [
          { id: 'solenoid_spec_voltage', label: 'Solenoide Especificada', value: '24 Vcc', highlightable: true },
        ]),
        {
          type: 'FIELD_REPORT',
          title: 'Laudo de Válvulas (5/2 Vias)',
          fields: [
            { id: 'valve_tag', label: 'Tag da Válvula', value: 'YV1 / YV2' },
            {
              id: 'solenoid_installed_voltage',
              label: 'Bobina Instalada',
              value: invalid ? '220 Vca' : '24 Vcc',
              highlightable: true,
            },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];

    case 'nr12-missing-edm':
      return [
        buildBaseOsDoc(osNumber, equipment, '24 V DC (NR-12)', shiftDate, shiftDate, requester),
        {
          type: 'FIELD_REPORT',
          title: 'Laudo de Segurança NR-12',
          fields: [
            { id: 'nr12_relay_tag', label: 'Relé de Segurança', value: 'SR1 (Monitoramento K1/K2)', highlightable: true },
            {
              id: 'edm_status',
              label: 'Loop EDM (K1/K2 NF)',
              value: invalid ? 'Não testado / Bypassado' : 'Fechado e validado (2x NF)',
              highlightable: true,
            },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];

    case 'nr12-single-channel':
      return [
        buildBaseOsDoc(osNumber, equipment, '24 V DC (NR-12)', shiftDate, shiftDate, requester),
        {
          type: 'FIELD_REPORT',
          title: 'Laudo de Emergência (NR-12)',
          fields: [
            { id: 'nr12_required_cat', label: 'Requisito do Projeto', value: 'Duplo canal (S11–S12 / S21–S22)', highlightable: true },
            {
              id: 'nr12_channels',
              label: 'Ligação Encontrada',
              value: invalid ? 'Canal único (Cat. 1)' : 'Duplo canal (S11–S12 / S21–S22)',
              highlightable: true,
            },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];

    case 'network-wrong-subnet':
      return [
        buildBaseOsDoc(osNumber, equipment, 'Ethernet Industrial', shiftDate, shiftDate, requester),
        {
          type: 'NETWORK_CONFIG',
          title: 'Configuração de Rede Ethernet',
          fields: [
            { id: 'subnet_mask', label: 'Máscara de Sub-rede', value: '255.255.255.0' },
            { id: 'plc_ip', label: 'IP do CLP Principal', value: '192.168.0.10', highlightable: true },
            { id: 'hmi_ip', label: 'IP da IHM de Operação', value: invalid ? '192.168.1.11' : '192.168.0.11', highlightable: true },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];

    case 'modbus-duplicate-id': {
      const devAId = pick(rng, ['Slave ID 02', 'Slave ID 05', 'Slave ID 08']);
      const devBId = invalid ? devAId : pick(rng, ['Slave ID 03', 'Slave ID 06', 'Slave ID 09']);
      return [
        buildBaseOsDoc(osNumber, equipment, 'RS-485 (Modbus RTU)', shiftDate, shiftDate, requester),
        {
          type: 'NETWORK_CONFIG',
          title: 'Mapa Modbus RTU (RS-485)',
          fields: [
            { id: 'baud_rate', label: 'Baud Rate / Paridade', value: '9600 bps / 8N1' },
            { id: 'modbus_dev_a_id', label: 'Medidor Energia (P1)', value: devAId, highlightable: true },
            { id: 'modbus_dev_b_id', label: 'Inversor VFD-02', value: devBId, highlightable: true },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];
    }

    case 'rs485-missing-terminator':
      return [
        buildBaseOsDoc(osNumber, equipment, 'RS-485 (Modbus RTU)', shiftDate, shiftDate, requester),
        {
          type: 'NETWORK_CONFIG',
          title: 'Topologia RS-485',
          fields: [
            { id: 'rs485_bus_length', label: 'Comprimento do Barramento', value: '180 m (Longo alcance)', highlightable: true },
            {
              id: 'rs485_termination',
              label: 'Terminação 120 Ω nas Pontas',
              value: invalid ? 'Desabilitada / Ausente' : '120 Ω ativo nas 2 extremidades',
              highlightable: true,
            },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];

    case 'pid-open-loop': {
      const currentValue = invalid
        ? pick(rng, ['0.0 mA', '1.8 mA', '2.4 mA'])
        : pick(rng, ['8.6 mA', '12.0 mA', '16.4 mA']);
      return [
        buildBaseOsDoc(osNumber, equipment, '24 V DC (4–20 mA)', shiftDate, shiftDate, requester),
        {
          type: 'FIELD_REPORT',
          title: 'Laudo de Instrumentação (PID)',
          fields: [
            { id: 'pid_tag', label: 'Transmissor', value: 'PT-101 (Pressão)' },
            { id: 'pid_current', label: 'Leitura do Loop 4–20 mA', value: currentValue, highlightable: true },
            {
              id: 'pid_status',
              label: 'Classificação',
              value: invalid ? 'Operação normal' : 'Sinal válido dentro da faixa',
              highlightable: true,
            },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];
    }

    case 'pid-inverted-action':
    default:
      return [
        buildBaseOsDoc(osNumber, equipment, 'Controle PID', shiftDate, shiftDate, requester),
        {
          type: 'FIELD_REPORT',
          title: 'Configuração de Malha PID',
          fields: [
            { id: 'pid_process_type', label: 'Tipo de Processo', value: 'Forno de Aquecimento (SP > Amb)', highlightable: true },
            {
              id: 'pid_control_action',
              label: 'Ação Configurada',
              value: invalid ? 'DIRECT' : 'REVERSE',
              highlightable: true,
            },
          ],
          signature: tech,
          date: shiftDate,
        },
      ];
  }
}

export function generateShiftCases(
  day: ShiftDay,
  count: number,
  seed?: number
): InspectionCase[] {
  if (day === 0) {
    return generateTutorialCases();
  }

  const rng = createRng(seed ?? day * 10007 + (Date.now() % 99991));
  const availableRules = getRulesForDay(day);
  const safeCount = Math.max(2, count);

  // Proporção equilibrada: ~45% válidos / ~55% inválidos
  const invalidCount = Math.round(safeCount * 0.55);
  const validCount = safeCount - invalidCount;

  const flags: boolean[] = [
    ...Array.from({ length: validCount }, () => true),
    ...Array.from({ length: invalidCount }, () => false),
  ];
  const shuffledFlags = shuffle(rng, flags);

  let rulePool: CatalogRule[] = [];
  let lastInvalidRuleId: string | null = null;
  let lastAnyRuleId: string | null = null;

  const pickNextRule = (isInvalid: boolean): CatalogRule => {
    if (rulePool.length === 0) {
      rulePool = shuffle(rng, availableRules);
    }

    const forbidden = new Set<string>();
    if (lastAnyRuleId) {
      forbidden.add(lastAnyRuleId);
    }
    if (isInvalid && lastInvalidRuleId) {
      forbidden.add(lastInvalidRuleId);
    }

    let candidateIdx = rulePool.findIndex((r) => !forbidden.has(r.id));
    if (candidateIdx === -1) {
      // Fallback: avoid matching lastAnyRuleId if possible
      candidateIdx = rulePool.findIndex((r) => r.id !== lastAnyRuleId);
    }
    if (candidateIdx === -1) {
      candidateIdx = 0;
    }

    const [selected] = rulePool.splice(candidateIdx, 1);
    lastAnyRuleId = selected.id;
    if (isInvalid) {
      lastInvalidRuleId = selected.id;
    }
    return selected;
  };

  return shuffledFlags.map((isValid, idx) => {
    const rule = pickNextRule(!isValid);
    const documents = buildScenarioDocuments(rule, !isValid, day, idx + 1, rng);
    const requester = pick(rng, REQUESTERS);
    const urgencyMessage =
      !isValid || day === 5 ? pick(rng, HIGH_URGENCY) : pick(rng, NORMAL_URGENCY);

    const baseCase: InspectionCase = {
      id: `day-${day}-case-${idx + 1}`,
      day,
      requester,
      urgencyMessage,
      documents,
      isValid,
    };

    if (isValid) {
      return baseCase;
    }

    return {
      ...baseCase,
      discrepancy: {
        id: rule.id,
        category: rule.category,
        description: rule.description,
        fieldPair: rule.fieldPair,
        accidentReport: rule.accidentReport,
      },
    };
  });
}

export function getAllFieldIdsInCase(inspectionCase: InspectionCase): Set<string> {
  const ids = new Set<string>();
  for (const doc of inspectionCase.documents) {
    for (const field of doc.fields) {
      ids.add(field.id);
    }
  }
  return ids;
}

const INFINITE_TAGS: readonly string[] = [
  'M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8',
  'B1', 'B2', 'B3', 'B4', 'B5', 'B6',
  'K1', 'K2', 'K3', 'K4',
  'VFD-01', 'VFD-02', 'VFD-03', 'VFD-04', 'VFD-05',
  'IHM-01', 'IHM-02', 'IHM-03',
  'SR1',
];

const INFINITE_VOLTAGES: readonly string[] = ['220 V', '380 V', '440 V'];

export function generateInfiniteCase(
  rng: Rng,
  index: number,
  recentRuleIds: readonly string[],
  displaySeed?: number
): InspectionCase {
  const isInvalid = rng.chance(0.55);
  const recentSet = new Set(recentRuleIds.slice(-3));
  const eligibleRules = RULES_CATALOG.filter((rule) => !recentSet.has(rule.id));
  const rulePool = eligibleRules.length > 0 ? eligibleRules : RULES_CATALOG;
  const chosenRule = rng.pick(rulePool);

  const tag = rng.pick(INFINITE_TAGS);
  const baseVoltage = rng.pick(INFINITE_VOLTAGES);
  const baseCurrent = (4.2 + rng.next() * (28.5 - 4.2)).toFixed(1);
  const ipLast = rng.int(10, 240);
  const slaveId = rng.int(1, 15);
  const requester = rng.pick(REQUESTERS);
  const urgencyMessage = isInvalid ? rng.pick(HIGH_URGENCY) : rng.pick(NORMAL_URGENCY);
  const seed = displaySeed ?? rng.int(1000, 9999);

  // Gera o documento base 100% válido e aplica apenas a mutação da regra sorteada quando inválido
  const rawDocs = buildScenarioDocuments(chosenRule, isInvalid, 5, index + 1, rng);

  // Enriquece metadados procedurais no card da O.S. sem introduzir conflitos extras
  const documents = rawDocs.map((doc) => {
    if (doc.type === 'OS') {
      const updatedFields = doc.fields.map((field) => {
        if (field.id === 'equipment') {
          return { ...field, value: `${field.value.split('(')[0].trim()} [${tag}] (${baseCurrent} A)` };
        }
        if (field.id === 'os_number') {
          return { ...field, value: `INF-${String(index + 1).padStart(3, '0')}` };
        }
        if (
          field.id === 'os_voltage' &&
          chosenRule.id !== 'missing-loto' &&
          chosenRule.id !== 'wrong-motor-closure' &&
          !doc.fields.some((f) => f.id === 'solenoid_spec_voltage')
        ) {
          return { ...field, value: `${baseVoltage} AC` };
        }
        return field;
      });
      return { ...doc, fields: updatedFields };
    }
    if (doc.type === 'NETWORK_CONFIG' && chosenRule.id === 'network-wrong-subnet') {
      const updatedFields = doc.fields.map((field) => {
        if (field.id === 'plc_ip') {
          return { ...field, value: `192.168.0.${ipLast}` };
        }
        if (field.id === 'hmi_ip') {
          const hmiLast = ipLast === 250 ? 249 : ipLast + 1;
          return {
            ...field,
            value: isInvalid ? `192.168.1.${hmiLast}` : `192.168.0.${hmiLast}`,
          };
        }
        return field;
      });
      return { ...doc, fields: updatedFields };
    }
    if (doc.type === 'NETWORK_CONFIG' && chosenRule.id === 'modbus-duplicate-id') {
      const otherId = slaveId === 15 ? 14 : slaveId + 1;
      const updatedFields = doc.fields.map((field) => {
        if (field.id === 'modbus_dev_a_id') {
          return { ...field, value: `Slave ID ${String(slaveId).padStart(2, '0')}` };
        }
        if (field.id === 'modbus_dev_b_id') {
          return {
            ...field,
            value: isInvalid
              ? `Slave ID ${String(slaveId).padStart(2, '0')}`
              : `Slave ID ${String(otherId).padStart(2, '0')}`,
          };
        }
        return field;
      });
      return { ...doc, fields: updatedFields };
    }
    return doc;
  });

  const baseCase: InspectionCase = {
    id: `inf-case-${index + 1}-s${seed}`,
    day: 5,
    requester,
    urgencyMessage,
    documents,
    isValid: !isInvalid,
    seed,
  };

  if (!isInvalid) {
    return baseCase;
  }

  return {
    ...baseCase,
    discrepancy: {
      id: chosenRule.id,
      category: chosenRule.category,
      description: chosenRule.description,
      fieldPair: chosenRule.fieldPair,
      accidentReport: chosenRule.accidentReport,
    },
  };
}
