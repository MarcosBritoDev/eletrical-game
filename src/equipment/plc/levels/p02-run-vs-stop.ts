import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outLamp, rung } from './helpers';

export const p02RunVsStop: PlcLevelDefinition = {
  id: 'p02-run-vs-stop',
  module: 0,
  order: 2,
  title: 'Modo RUN vs. STOP',
  difficulty: 'INICIANTE',
  briefing:
    'O CLP começa em STOP! Pressione S1 (I0.0) para ver que o LED I0.0 acende, mas Q0.0 não executa. Depois mude a CPU para RUN.',
  conceptSummary:
    'Em STOP, o CLP ainda lê entradas físicas (LEDs I0.x), mas não executa o programa Ladder nem atualiza saídas.',
  fieldInputs: [inputBtnNo('I0.0', 'S1', 'Botão S1', true)],
  fieldOutputs: [outLamp('Q0.0', 'H1', 'Lâmpada H1', 'green')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('Q0.0'), {
      comment: 'Só executa quando a CPU estiver em RUN',
      locked: true,
    }),
  ],
  initialRunMode: 'STOP',
  palette: { allowEdit: false },
  tutorialSteps: [
    {
      id: 'press-in-stop',
      instruction: 'Com a CPU em STOP, ative S1 (I0.0) e veja que Q0.0 permanece desligada.',
      validate: (s) => s.runMode === 'STOP' && s.inputs['I0.0'],
    },
    {
      id: 'switch-to-run',
      instruction: 'Agora mude a chave da CPU de STOP para RUN e veja H1 (Q0.0) acender!',
      validate: (s) => s.runMode === 'RUN' && s.physicalOutputs['Q0.0'],
    },
  ],
  winCondition: (s, ui) => ({
    won: s.runMode === 'RUN' && s.physicalOutputs['Q0.0'] && ui.toggledRunMode,
    progress: s.inputs['I0.0'] ? (s.runMode === 'RUN' ? 1 : 0.5) : 0,
    message:
      s.runMode === 'STOP'
        ? 'CPU em STOP: teste I0.0 e depois mude para RUN.'
        : 'CPU em RUN! Ligue S1 (I0.0) para acionar Q0.0.',
  }),
  maxScore: 1000,
  parTimeSec: 45,
};
