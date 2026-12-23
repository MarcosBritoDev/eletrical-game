import { hasContinuity } from '../engine/simulator';
import { getMotor, getThermalRelay } from './helpers';
import type { LevelDefinition } from './types';

export const m4PlantaoFaltaDeFase: LevelDefinition = {
  id: 'm4-plantao-falta-de-fase',
  module: 4,
  order: 27,
  title: 'Plantão: Falta de Fase no Motor',
  difficulty: 'AVANCADO',
  briefing:
    'OS #405: O motor ronca alto, não tem força e o relé térmico FT1 desarma logo em seguida. Identifique a fase com 0.0 A usando o Alicate Amperímetro, restaure a fase interrompida, rearme FT1 e valide M1 em operação.',
  conceptSummary:
    'A falta de uma fase em um motor trifásico provoca operação monofásica (SINGLE_PHASING), elevando a corrente nas fases remanescentes (~1,8× In) até o desarme do relé térmico FT1.',
  allowReplace: true,
  components: [
    {
      id: 'SRC',
      kind: 'POWER_SOURCE',
      label: 'Rede 380/220V',
      lineToLineVoltage: 380,
      lineToNeutralVoltage: 220,
    },
    { id: 'Q1', kind: 'BREAKER', label: 'Disjuntor-Motor', state: 'closed' },
    { id: 'K1', kind: 'CONTACTOR', label: 'Contator Principal', energized: false },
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

    // Fase S interrompida entre K1:T2 e FT1:L2
    { id: 'w-k1-ft1-1', from: 'K1:T1', to: 'FT1:L1', color: '#18181b' },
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
    const ft1 = getThermalRelay(state, 'FT1');
    const motor = getMotor(state, 'M1');
    const phaseSRestored = hasContinuity(state, 'K1:T2', 'FT1:L2');

    if (state.shortCircuit?.active) {
      return { won: false, progress: 0, message: 'Curto-circuito! Revise os cabos de força.' };
    }

    if (!phaseSRestored) {
      return {
        won: false,
        progress: motor?.state === 'SINGLE_PHASING' ? 0.25 : 0,
        message: 'Meça com o Alicate Amperímetro: uma das fases está em 0.0 A (K1:T2 → FT1:L2).',
      };
    }

    if (ft1?.tripped) {
      return {
        won: false,
        progress: 0.5,
        message: 'Fase restaurada! Agora faça o reset do relé térmico FT1.',
      };
    }

    const balancedPhases = Boolean(
      motor &&
        motor.connectedPhases.U.length === 1 &&
        motor.connectedPhases.V.length === 1 &&
        motor.connectedPhases.W.length === 1 &&
        motor.state === 'RUNNING_CW'
    );

    if (balancedPhases) {
      return {
        won: true,
        progress: 1,
        message: 'Falta de fase corrigida! M1 em RUNNING_CW com correntes equilibradas nas 3 fases.',
      };
    }

    return {
      won: false,
      progress: 0.65,
      message: 'Fase S restaurada! Pulse S1 para validar M1 equilibrado nas 3 fases.',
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
