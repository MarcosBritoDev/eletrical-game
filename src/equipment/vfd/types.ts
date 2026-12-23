export type VfdCommandSource = 'LOCAL_IHM' | 'REMOTE_DI';

export type VfdRefSource = 'IHM_KEYS' | 'AI1_0_10V' | 'AI2_4_20MA' | 'MULTISPEED';

export type VfdDi1Function = 'RUN_STOP';

export type VfdDi2Function = 'FWD_REV' | 'JOG' | 'MS1' | 'FAULT_RESET';

export type VfdNominalVoltage = 220 | 380;

export type VfdDirection = 'FWD' | 'REV';

export type VfdRelayMode = 'RUNNING' | 'FAULT';

export type VfdFaultCode = 'OC' | 'OV' | 'UV' | 'OH' | 'OL' | 'PF' | 'GF';

export type VfdParameterCode =
  | 'P001'
  | 'P100'
  | 'P101'
  | 'P133'
  | 'P134'
  | 'P220'
  | 'P221'
  | 'P263'
  | 'P264'
  | 'P400'
  | 'P401'
  | 'P402';

export interface VfdParameters {
  readonly P001: number; // Frequência de Referência / Alvo (Hz)
  readonly P100: number; // Rampa de Aceleração (s)
  readonly P101: number; // Rampa de Desaceleração (s)
  readonly P133: number; // Frequência Mínima (Hz)
  readonly P134: number; // Frequência Máxima (Hz)
  readonly P220: VfdCommandSource; // Fonte de Comando
  readonly P221: VfdRefSource; // Fonte de Referência de Velocidade
  readonly P263: VfdDi1Function; // Função DI1
  readonly P264: VfdDi2Function; // Função DI2
  readonly P400: VfdNominalVoltage; // Tensão Nominal do Motor (V)
  readonly P401: number; // Corrente Nominal do Motor (A)
  readonly P402: number; // Frequência Nominal do Motor (Hz)
}

export interface VfdParameterMeta {
  readonly code: VfdParameterCode;
  readonly label: string;
  readonly unit?: string;
  readonly description: string;
  readonly kind: 'number' | 'enum';
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly options?: readonly (string | number)[];
}

export const VFD_PARAMETERS_META: readonly VfdParameterMeta[] = [
  {
    code: 'P001',
    label: 'Freq. Referência',
    unit: 'Hz',
    description: 'Frequência alvo quando em modo IHM.',
    kind: 'number',
    min: 0,
    max: 120,
    step: 1,
  },
  {
    code: 'P100',
    label: 'Rampa Aceleração',
    unit: 's',
    description: 'Tempo para ir de 0 Hz até P402 (nominal).',
    kind: 'number',
    min: 0.5,
    max: 60,
    step: 0.5,
  },
  {
    code: 'P101',
    label: 'Rampa Desacel.',
    unit: 's',
    description: 'Tempo para frear de P402 até 0 Hz.',
    kind: 'number',
    min: 0.5,
    max: 60,
    step: 0.5,
  },
  {
    code: 'P133',
    label: 'Freq. Mínima',
    unit: 'Hz',
    description: 'Limite inferior de velocidade permitida.',
    kind: 'number',
    min: 0,
    max: 60,
    step: 1,
  },
  {
    code: 'P134',
    label: 'Freq. Máxima',
    unit: 'Hz',
    description: 'Limite superior de velocidade permitida.',
    kind: 'number',
    min: 10,
    max: 120,
    step: 1,
  },
  {
    code: 'P220',
    label: 'Fonte de Comando',
    description: 'Define se RUN/STOP vem da IHM ou de DI1.',
    kind: 'enum',
    options: ['LOCAL_IHM', 'REMOTE_DI'],
  },
  {
    code: 'P221',
    label: 'Fonte de Referência',
    description: 'Origem da velocidade alvo (IHM, AI1, AI2 ou Multispeed).',
    kind: 'enum',
    options: ['IHM_KEYS', 'AI1_0_10V', 'AI2_4_20MA', 'MULTISPEED'],
  },
  {
    code: 'P263',
    label: 'Função DI1',
    description: 'Entrada digital de partida/parada remota.',
    kind: 'enum',
    options: ['RUN_STOP'],
  },
  {
    code: 'P264',
    label: 'Função DI2',
    description: 'Função programável da entrada digital DI2.',
    kind: 'enum',
    options: ['FWD_REV', 'JOG', 'MS1', 'FAULT_RESET'],
  },
  {
    code: 'P400',
    label: 'Tensão Nominal',
    unit: 'V',
    description: 'Tensão de placa do motor trifásico.',
    kind: 'enum',
    options: [220, 380],
  },
  {
    code: 'P401',
    label: 'Corrente Nominal',
    unit: 'A',
    description: 'Corrente de placa usada para proteção térmica OL.',
    kind: 'number',
    min: 1.0,
    max: 40.0,
    step: 0.5,
  },
  {
    code: 'P402',
    label: 'Freq. Nominal',
    unit: 'Hz',
    description: 'Frequência de placa do motor (ex.: 60 Hz).',
    kind: 'number',
    min: 50,
    max: 60,
    step: 10,
  },
];

export const VFD_FAULT_DESCRIPTIONS: Readonly<
  Record<VfdFaultCode, { readonly title: string; readonly cause: string; readonly action: string }>
> = {
  OC: {
    title: 'Sobrecorrente (Overcurrent)',
    cause: 'Rampa de aceleração (P100) curta demais ou rotor travado.',
    action: 'Aumente P100 (ex.: ≥ 4.0 s) e pressione RESET.',
  },
  OV: {
    title: 'Sobretensão CC (Overvoltage)',
    cause: 'Rampa de desaceleração (P101) curta demais em carga com alta inércia.',
    action: 'Aumente P101 (ex.: ≥ 5.0 s) e pressione RESET.',
  },
  UV: {
    title: 'Subtensão na Rede (Undervoltage)',
    cause: 'Queda de tensão na alimentação trifásica de entrada.',
    action: 'Restabeleça a rede nominal e pressione RESET.',
  },
  OH: {
    title: 'Sobretemperatura (Overheat)',
    cause: 'Ventilador/filtro obstruído elevando a temperatura do dissipador.',
    action: 'Execute a limpeza/resfriamento, aguarde esfriar e pressione RESET.',
  },
  OL: {
    title: 'Sobrecarga Térmica (Overload)',
    cause: 'P401 parametrizado abaixo da corrente real da placa do motor.',
    action: 'Corrija P401 para a corrente nominal da placa e pressione RESET.',
  },
  PF: {
    title: 'Falta de Fase (Phase Loss)',
    cause: 'Uma das fases de entrada trifásica (R/S/T) está interrompida.',
    action: 'Restabeleça a fase faltante e pressione RESET.',
  },
  GF: {
    title: 'Fuga à Terra (Ground Fault)',
    cause: 'Isolação danificada no cabo ou no enrolamento do motor.',
    action: 'Isole/substitua o motor ou cabo defeituoso antes de dar RESET.',
  },
};

export interface VfdDigitalInputs {
  readonly DI1: boolean;
  readonly DI2: boolean;
  readonly DI3: boolean;
  readonly DI4: boolean;
}

export interface VfdAnalogInputs {
  /** 0.0 a 10.0 V */
  readonly AI1: number;
  /** 4.0 a 20.0 mA */
  readonly AI2: number;
}

export interface VfdRelayState {
  readonly mode: VfdRelayMode;
  /** true quando contato NA está fechado */
  readonly active: boolean;
}

export interface VfdMotorPlate {
  readonly nominalVoltageV: VfdNominalVoltage;
  readonly nominalCurrentA: number;
  readonly nominalFreqHz: number;
  readonly poles: number;
  readonly slip: number;
  readonly label: string;
}

export interface VfdEnvironmentState {
  readonly gridVoltageV: number;
  readonly nominalGridVoltageV: VfdNominalVoltage;
  readonly gridPhaseMissing: boolean;
  readonly coolingBlocked: boolean;
  readonly groundFaultPresent: boolean;
  readonly rotorLocked: boolean;
  /** Carga mecânica relativa (1.0 = nominal) */
  readonly loadFactor: number;
  /** Inércia mecânica (1.0 = normal, >= 2.0 = volante pesado) */
  readonly inertiaFactor: number;
  readonly motorPlate: VfdMotorPlate;
  /** Velocidades para multispeed: [00, 01, 10, 11] */
  readonly multispeedHz: readonly [number, number, number, number];
  /** Velocidade do modo JOG */
  readonly jogFreqHz: number;
  /** Limite mecânico seguro para fases de sobrevelocidade */
  readonly maxSafeFreqHz: number;
}

export interface VfdSimulationState {
  readonly params: VfdParameters;
  readonly di: VfdDigitalInputs;
  readonly ai: VfdAnalogInputs;
  readonly relay: VfdRelayState;
  readonly env: VfdEnvironmentState;

  // Comando local IHM
  readonly ihmRunning: boolean;
  readonly ihmDirection: VfdDirection;
  readonly prevDi2Reset: boolean;

  // Grandezas elétricas e mecânicas calculadas em tempo real
  readonly activeCommandRun: boolean;
  readonly activeDirection: VfdDirection;
  readonly targetFreqHz: number;
  /** Frequência assinada internamente: positiva = FWD, negativa = REV */
  readonly signedFreqHz: number;
  readonly outputFreqHz: number;
  readonly rpm: number;
  readonly outputCurrentA: number;
  readonly dcBusVoltageV: number;
  readonly motorTempC: number;
  readonly overloadAccumulator: number;
  readonly peakAccelCurrentA: number;
  readonly peakDcBusVoltageV: number;

  // Falha ativa
  readonly activeFault: VfdFaultCode | null;
  readonly faultHistory: readonly VfdFaultCode[];

  // Tempo acumulado
  readonly simTimeMs: number;
  readonly runTimeMs: number;
}

export interface VfdUIState {
  readonly startedOnce: boolean;
  readonly stoppedOnce: boolean;
  readonly reached30Hz: boolean;
  readonly reached60Hz: boolean;
  readonly reversedOnce: boolean;
  readonly observedFwd: boolean;
  readonly observedRev: boolean;
  readonly editedParams: readonly VfdParameterCode[];
  readonly savedParamOnce: boolean;
  readonly faultResetCount: number;
  readonly clearedFaults: readonly VfdFaultCode[];
  readonly testedMsIndices: readonly number[];
  readonly toggledDi: readonly (keyof VfdDigitalInputs)[];
  readonly adjustedAi1: boolean;
  readonly adjustedAi2: boolean;
  readonly relayActivatedOnRun: boolean;
  readonly relayActivatedOnFault: boolean;
  readonly gridRestored: boolean;
  readonly phaseRestored: boolean;
  readonly coolingServiced: boolean;
  readonly motorReplaced: boolean;
  readonly holdAtTargetMs: number;
  readonly smoothStopCompleted: boolean;
  readonly jogUsed: boolean;
  readonly highAccelRunCompleted: boolean;
}

export interface VfdTutorialStep {
  readonly id: string;
  readonly instruction: string;
  readonly validate: (state: VfdSimulationState, ui: VfdUIState) => boolean;
}

export interface VfdWinResult {
  readonly won: boolean;
  readonly progress?: number;
  readonly message?: string;
}

export type VfdModule = 0 | 1 | 2 | 3 | 4;

export type VfdDifficulty = 'INICIANTE' | 'INTERMEDIARIO' | 'AVANCADO';

export interface VfdLevelOptions {
  readonly allowParamsEdit: boolean;
  readonly allowedParams?: readonly VfdParameterCode[];
  readonly showControlTerminals: boolean;
  readonly showAi1?: boolean;
  readonly showAi2?: boolean;
  readonly showDi3?: boolean;
  readonly showDi4?: boolean;
  readonly showRelayControl?: boolean;
  readonly showMaintenanceActions?: boolean;
  readonly showPlcBanner?: boolean;
  readonly ai1Label?: string;
  readonly ai2Label?: string;
  readonly di1Label?: string;
  readonly di2Label?: string;
  readonly di3Label?: string;
  readonly di4Label?: string;
}

export interface VfdLevelDefinition {
  readonly id: string;
  readonly module: VfdModule;
  readonly order: number;
  readonly title: string;
  readonly difficulty: VfdDifficulty;
  readonly briefing: string;
  readonly conceptSummary: string;
  readonly initialParams: Partial<VfdParameters>;
  readonly initialEnv?: Omit<Partial<VfdEnvironmentState>, 'motorPlate'> & {
    readonly motorPlate?: Partial<VfdMotorPlate>;
  };
  readonly initialFault?: VfdFaultCode | null;
  readonly randomFaultPool?: readonly VfdFaultCode[];
  readonly initialRelayMode?: VfdRelayMode;
  readonly initialDi?: Partial<VfdDigitalInputs>;
  readonly initialAi?: Partial<VfdAnalogInputs>;
  readonly initialIhmRunning?: boolean;
  readonly initialMotorTempC?: number;
  readonly options: VfdLevelOptions;
  readonly tutorialSteps?: readonly VfdTutorialStep[];
  readonly winCondition: (state: VfdSimulationState, ui: VfdUIState) => VfdWinResult;
  readonly maxScore: number;
  readonly parTimeSec: number;
  readonly orderNumber?: string;
}
