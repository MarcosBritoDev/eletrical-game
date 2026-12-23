import { hasContinuity } from '../engine/simulator';
import { getContactor, getMotor } from './helpers';
import type { LevelDefinition } from './types';

export const l05ReversaoIntertravamento: LevelDefinition = {
  id: 'l05-reversao-intertravamento',
  module: 3,
  order: 18,
  title: 'Reversão com Intertravamento',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Complete o intertravamento cruzado usando os contatos NF (21–22) de K1 e K2 para impedir que os dois contatores fechem juntos.',
  conceptSummary:
    'O intertravamento cruzado passa a bobina de K1 pelo NF (21–22) de K2 e vice-versa, evitando curto-circuito entre fases na inversão.',
  components: [
    {
      id: 'SRC',
      kind: 'POWER_SOURCE',
      label: 'Rede 380/220V',
      lineToLineVoltage: 380,
      lineToNeutralVoltage: 220,
    },
    { id: 'Q1', kind: 'BREAKER', label: 'Disjuntor-Motor', state: 'closed' },
    { id: 'K1', kind: 'CONTACTOR', label: 'Sentido Horário', energized: false },
    { id: 'K2', kind: 'CONTACTOR', label: 'Sentido Anti-Horário', energized: false },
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
    { id: 'S1', kind: 'PUSHBUTTON', label: 'Horário (NA)', contactType: 'NO', pressed: false },
    { id: 'S2', kind: 'PUSHBUTTON', label: 'Anti-Hor. (NA)', contactType: 'NO', pressed: false },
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
    // Força: Q1 -> K1 -> FT1 -> M1 (Horário: R-S-T)
    { id: 'w-src-q1-r', from: 'SRC:R', to: 'Q1:L1', color: '#18181b' },
    { id: 'w-src-q1-s', from: 'SRC:S', to: 'Q1:L2', color: '#64748b' },
    { id: 'w-src-q1-t', from: 'SRC:T', to: 'Q1:L3', color: '#854d27' },

    { id: 'w-q1-k1-1', from: 'Q1:T1', to: 'K1:L1', color: '#18181b' },
    { id: 'w-q1-k1-2', from: 'Q1:T2', to: 'K1:L2', color: '#64748b' },
    { id: 'w-q1-k1-3', from: 'Q1:T3', to: 'K1:L3', color: '#854d27' },

    // Força: K2 recebe fases e inverte L1/L3 na saída (Anti-Horário: T-S-R)
    { id: 'w-q1-k2-1', from: 'Q1:T1', to: 'K2:L1', color: '#18181b' },
    { id: 'w-q1-k2-2', from: 'Q1:T2', to: 'K2:L2', color: '#64748b' },
    { id: 'w-q1-k2-3', from: 'Q1:T3', to: 'K2:L3', color: '#854d27' },

    { id: 'w-k1-ft1-1', from: 'K1:T1', to: 'FT1:L1', color: '#18181b' },
    { id: 'w-k1-ft1-2', from: 'K1:T2', to: 'FT1:L2', color: '#64748b' },
    { id: 'w-k1-ft1-3', from: 'K1:T3', to: 'FT1:L3', color: '#854d27' },

    { id: 'w-k2-ft1-1', from: 'K2:T1', to: 'FT1:L3', color: '#18181b' },
    { id: 'w-k2-ft1-2', from: 'K2:T2', to: 'FT1:L2', color: '#64748b' },
    { id: 'w-k2-ft1-3', from: 'K2:T3', to: 'FT1:L1', color: '#854d27' },

    { id: 'w-ft1-m1-u', from: 'FT1:T1', to: 'M1:U', color: '#18181b' },
    { id: 'w-ft1-m1-v', from: 'FT1:T2', to: 'M1:V', color: '#64748b' },
    { id: 'w-ft1-m1-w', from: 'FT1:T3', to: 'M1:W', color: '#854d27' },

    // Comando base (faltando intertravamento cruzado S1:4->K2:21->K2:22->K1:A1 e S2:4->K1:21->K1:22->K2:A1)
    { id: 'wc-q1-ft1', from: 'Q1:T1', to: 'FT1:95', color: '#ef4444' },
    { id: 'wc-ft1-s0', from: 'FT1:96', to: 'S0:1', color: '#ef4444' },
    { id: 'wc-s0-s1', from: 'S0:2', to: 'S1:3', color: '#ef4444' },
    { id: 'wc-s0-s2', from: 'S0:2', to: 'S2:3', color: '#ef4444' },
    { id: 'wc-k1-n', from: 'K1:A2', to: 'SRC:N', color: '#38bdf8' },
    { id: 'wc-k2-n', from: 'K2:A2', to: 'SRC:N', color: '#38bdf8' },
    // Intertravamentos de entrada já encaminhados
    { id: 'wc-s1-k2-21', from: 'S1:4', to: 'K2:21', color: '#ef4444' },
    { id: 'wc-s2-k1-21', from: 'S2:4', to: 'K1:21', color: '#ef4444' },
  ],
  winCondition: (state, ui) => {
    const motor = getMotor(state, 'M1');
    const k1 = getContactor(state, 'K1');
    const k2 = getContactor(state, 'K2');

    const crossLockK1 = hasContinuity(state, 'K2:22', 'K1:A1');
    const crossLockK2 = hasContinuity(state, 'K1:22', 'K2:A1');

    if (state.shortCircuit?.active) {
      return {
        won: false,
        progress: 0,
        message: 'Curto-circuito detectado! Corrija a ligação antes de testar os dois sentidos.',
      };
    }

    if (k1?.energized && k2?.energized) {
      return { won: false, progress: 0, message: 'Perigo! K1 e K2 energizados ao mesmo tempo!' };
    }

    const cwTested = Boolean(ui.testedCw || motor?.state === 'RUNNING_CW');
    const ccwTested = Boolean(ui.testedCcw || motor?.state === 'RUNNING_CCW');

    if (crossLockK1 && crossLockK2 && cwTested && ccwTested) {
      return {
        won: true,
        progress: 1,
        message: 'Reversão validada nos sentidos horário (S1) e anti-horário (S2) sem curto!',
      };
    }

    const doneLinks = Number(crossLockK1) + Number(crossLockK2);
    if (doneLinks < 2) {
      return {
        won: false,
        progress: doneLinks / 4,
        message: 'Feche os intertravamentos cruzados K2:22→K1:A1 e K1:22→K2:A1.',
      };
    }

    if (!cwTested) {
      return {
        won: false,
        progress: 0.6,
        message: 'Intertravamento pronto! Teste o sentido horário acionando S1.',
      };
    }

    return {
      won: false,
      progress: 0.8,
      message: 'Sentido horário validado! Agora teste o sentido anti-horário acionando S2.',
    };
  },
  maxScore: 1500,
  penalties: {
    shortCircuit: 350,
    energizedContinuity: 150,
    unnecessaryReplacement: 150,
  },
  parTimeSec: 120,
};
