import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outValve, rung, timer } from './helpers';

export const p30Os607PtZerado: PlcLevelDefinition = {
  id: 'p30-os607-pt-zerado',
  module: 4,
  order: 30,
  title: 'OS #607 — Temporizador com PT Curto Demais',
  orderNumber: 'OS #607',
  difficulty: 'AVANCADO',
  briefing:
    'OS #607: A válvula Y1 (Q0.0) abre rápido demais antes da câmara estabilizar porque o PT de T1 foi zerado/encurtado! Ajuste PT para pelo menos 3000 ms (3s) e teste.',
  conceptSummary:
    'Um PT zerado ou curto demais faz o temporizador TON virar instantâneo, pulando o tempo de estabilização do processo.',
  fieldInputs: [inputBtnNo('I0.0', 'S1', 'Inicia Ciclo', true)],
  fieldOutputs: [outValve('Q0.0', 'Y1', 'Válvula Descarga')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], timer('T1', 'TON', 100), {
      comment: 'PT está curto demais (100 ms)! Ajuste para >= 3000 ms.',
    }),
    rung('r2', [branch('b2', no('n2', 'T1'))], coil('Q0.0'), {
      comment: 'Libera válvula Y1 após T1 completar o tempo',
      locked: true,
    }),
  ],
  initialFaults: [
    {
      id: 'f-os607',
      kind: 'SHORT_PT',
      target: 'T1',
      note: 'PT de T1 parametrizado abaixo do mínimo de segurança (3000 ms)',
    },
  ],
  palette: {
    allowEdit: true,
    allowEditTimerPt: true,
    allowedAddresses: ['I0.0', 'T1', 'Q0.0'],
    allowedInstructions: ['NO_CONTACT', 'TON', 'COIL'],
  },
  winCondition: (s) => {
    const t1 = s.rungs.find((r) => r.output.kind === 'TON' && r.output.id === 'T1');
    const ptOk = t1?.output.kind === 'TON' && t1.output.ptMs >= 3000;
    const done = Boolean(s.timers['T1']?.q && s.physicalOutputs['Q0.0']);
    return {
      won: ptOk && done,
      progress: ptOk ? (done ? 1 : 0.65) : 0.15,
      message: ptOk
        ? 'PT ajustado! Ligue S1 (I0.0) e aguarde os 3s para abrir Y1.'
        : 'Aumente o PT de T1 para 3000 ms (3.0s) ou mais.',
    };
  },
  maxScore: 1900,
  parTimeSec: 160,
};
