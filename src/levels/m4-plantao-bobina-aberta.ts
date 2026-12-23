import { getButton, getContactor, getMotor } from './helpers';
import type { LevelDefinition } from './types';

const SEAL_REQUIRED_MS = 2000;

export const m4PlantaoBobinaAberta: LevelDefinition = {
  id: 'm4-plantao-bobina-aberta',
  module: 4,
  order: 25,
  title: 'Plantão: Bobina Aberta em K1',
  difficulty: 'AVANCADO',
  briefing:
    'OS #403: Operador aperta S1 e nada acontece: K1 não atraca e M1 não gira. Inspecione o comando e substitua o componente defeituoso.',
  conceptSummary:
    'Uma bobina A1–A2 aberta internamente impede a circulação de corrente mesmo com tensão nominal presente nos bornes. Confirme a falha e substitua o contator K1.',
  allowReplace: true,
  faults: [{ componentId: 'K1', fault: 'OPEN_COIL' }],
  components: [
    {
      id: 'SRC',
      kind: 'POWER_SOURCE',
      label: 'Rede 380/220V',
      lineToLineVoltage: 380,
      lineToNeutralVoltage: 220,
    },
    { id: 'Q1', kind: 'BREAKER', label: 'Disjuntor-Motor', state: 'closed' },
    {
      id: 'K1',
      kind: 'CONTACTOR',
      label: 'Contator Principal',
      energized: false,
      fault: 'OPEN_COIL',
    },
    {
      id: 'FT1',
      kind: 'THERMAL_RELAY',
      label: 'Relé Térmico',
      settingCurrentA: 10,
      overloadAccumMs: 0,
      overloadTripThresholdMs: 2000,
      tripped: false,
      measuredCurrentA: 0,
    },
    { id: 'S0', kind: 'PUSHBUTTON', label: 'Desliga (NF)', contactType: 'NC', pressed: false },
    { id: 'S1', kind: 'PUSHBUTTON', label: 'Liga (NA)', contactType: 'NO', pressed: false },
    { id: 'H1', kind: 'LAMP', label: 'Motor Ligado', lit: false },
    {
      id: 'M1',
      kind: 'MOTOR',
      label: 'Motor Trifásico',
      nominalCurrentA: 8.5,
      state: 'STOPPED',
      currentA: 0,
      connectedPhases: { U: [], V: [], W: [] },
    },
  ],
  initialWires: [
    { id: 'w-src-q1-r', from: 'SRC:R', to: 'Q1:L1', color: '#18181b' },
    { id: 'w-src-q1-s', from: 'SRC:S', to: 'Q1:L2', color: '#64748b' },
    { id: 'w-src-q1-t', from: 'SRC:T', to: 'Q1:L3', color: '#854d27' },

    { id: 'w-q1-k1-1', from: 'Q1:T1', to: 'K1:L1', color: '#18181b' },
    { id: 'w-q1-k1-2', from: 'Q1:T2', to: 'K1:L2', color: '#64748b' },
    { id: 'w-q1-k1-3', from: 'Q1:T3', to: 'K1:L3', color: '#854d27' },

    { id: 'w-k1-ft1-1', from: 'K1:T1', to: 'FT1:L1', color: '#18181b' },
    { id: 'w-k1-ft1-2', from: 'K1:T2', to: 'FT1:L2', color: '#64748b' },
    { id: 'w-k1-ft1-3', from: 'K1:T3', to: 'FT1:L3', color: '#854d27' },

    { id: 'w-ft1-m1-u', from: 'FT1:T1', to: 'M1:U', color: '#18181b' },
    { id: 'w-ft1-m1-v', from: 'FT1:T2', to: 'M1:V', color: '#64748b' },
    { id: 'w-ft1-m1-w', from: 'FT1:T3', to: 'M1:W', color: '#854d27' },

    { id: 'wc-q1-ft1', from: 'Q1:T1', to: 'FT1:95', color: '#ef4444' },
    { id: 'wc-ft1-s0', from: 'FT1:96', to: 'S0:1', color: '#ef4444' },
    { id: 'wc-s0-s1', from: 'S0:2', to: 'S1:3', color: '#ef4444' },
    { id: 'wc-s0-k1-13', from: 'S0:2', to: 'K1:13', color: '#ef4444' },
    { id: 'wc-s1-k1-a1', from: 'S1:4', to: 'K1:A1', color: '#ef4444' },
    { id: 'wc-k1-14-a1', from: 'K1:14', to: 'K1:A1', color: '#ef4444' },
    { id: 'wc-k1-n', from: 'K1:A2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-h1-x1', from: 'K1:A1', to: 'H1:X1', color: '#ef4444' },
    { id: 'wc-h1-x2', from: 'H1:X2', to: 'SRC:N', color: '#38bdf8' },
  ],
  winCondition: (state, ui) => {
    const k1 = getContactor(state, 'K1');
    const motor = getMotor(state, 'M1');
    const s1 = getButton(state, 'S1');
    const fixed = k1?.fault !== 'OPEN_COIL';

    if (fixed && motor?.state === 'RUNNING_CW' && !s1?.pressed) {
      const progress = Math.min(1, ui.sealHoldMs / SEAL_REQUIRED_MS);
      if (ui.sealHoldMs >= SEAL_REQUIRED_MS) {
        return {
          won: true,
          progress: 1,
          message: 'Manutenção concluída! Bobina de K1 restabelecida e M1 operando com selo.',
        };
      }
      return {
        won: false,
        progress: 0.5 + progress * 0.5,
        message: `Validando reparo: ${(ui.sealHoldMs / 1000).toFixed(1)}s / 2.0s`,
      };
    }

    return {
      won: false,
      progress: fixed ? 0.5 : 0,
      message: fixed
        ? 'K1 substituído. Pulse S1 e solte para validar M1 em RUNNING_CW por 2s.'
        : 'Diagnostique a alimentação de K1:A1–A2 e substitua o componente com bobina aberta.',
    };
  },
  maxScore: 1800,
  penalties: {
    shortCircuit: 350,
    energizedContinuity: 200,
    unnecessaryReplacement: 300,
  },
  parTimeSec: 150,
};
