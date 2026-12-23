import { getBreaker, getButton, getContactor, getMotor } from './helpers';
import type { LevelDefinition } from './types';

export const m4PlantaoContatoSoldado: LevelDefinition = {
  id: 'm4-plantao-contato-soldado',
  module: 4,
  order: 28,
  title: 'Plantão: Contato Soldado em K1',
  difficulty: 'AVANCADO',
  briefing:
    'OS #406: O motor não desliga mesmo apertando o botão vermelho S0! Desligue Q1 para diagnosticar com segurança em modo CONT, substitua K1 e valide a parada normal por S0.',
  conceptSummary:
    'Contatos principais ou auxiliares soldados (colados) mantêm a carga alimentada mesmo após a desenergização da bobina. Sempre desligue o disjuntor antes de medir continuidade.',
  allowReplace: true,
  faults: [{ componentId: 'K1', fault: 'WELDED_CONTACT' }],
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
      fault: 'WELDED_CONTACT',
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
  winCondition: (state) => {
    const q1 = getBreaker(state, 'Q1');
    const k1 = getContactor(state, 'K1');
    const s0 = getButton(state, 'S0');
    const motor = getMotor(state, 'M1');
    const fixed = k1?.fault !== 'WELDED_CONTACT';

    if (!fixed) {
      return {
        won: false,
        progress: q1?.state === 'open' ? 0.25 : 0,
        message: 'Desligue Q1, confirme o contato colado em K1 no modo CONT e substitua K1.',
      };
    }

    if (q1?.state !== 'closed') {
      return {
        won: false,
        progress: 0.5,
        message: 'K1 substituído! Rearme Q1 para testar partida (S1) e parada (S0).',
      };
    }

    if (s0?.pressed && !k1?.energized && motor?.state === 'STOPPED') {
      return {
        won: true,
        progress: 1,
        message: 'K1 substituído! Comando de parada S0 validado com desligamento seguro de M1.',
      };
    }

    return {
      won: false,
      progress: motor?.state === 'RUNNING_CW' ? 0.8 : 0.65,
      message:
        motor?.state === 'RUNNING_CW'
          ? 'M1 ligado! Agora pressione S0 para validar a parada normal.'
          : 'Teste a partida com S1 e depois desligue M1 pressionando S0.',
    };
  },
  maxScore: 2000,
  penalties: {
    shortCircuit: 400,
    energizedContinuity: 200,
    unnecessaryReplacement: 300,
  },
  parTimeSec: 180,
};
