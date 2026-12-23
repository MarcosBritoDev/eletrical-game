import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outLamp, rung } from './helpers';

export const p04CicloScan: PlcLevelDefinition = {
  id: 'p04-ciclo-scan',
  module: 0,
  order: 4,
  title: 'Ciclo SCAN Passo a Passo',
  difficulty: 'INICIANTE',
  briefing:
    'Use o botão "SCAN Passo" para executar o ciclo em câmera lenta: Lê Entradas (I) → Rung 1 → Rung 2 → Escreve Saídas (Q).',
  conceptSummary:
    'O CLP não executa tudo ao mesmo tempo: ele repete continuamente o ciclo SCAN de cima para baixo.',
  fieldInputs: [inputBtnNo('I0.0', 'S1', 'Liga Processo', true)],
  fieldOutputs: [outLamp('Q0.0', 'H1', 'Processo Ativo', 'green')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('M0.0'), {
      comment: 'Rung 1: copia I0.0 para memória M0.0',
      locked: true,
    }),
    rung('r2', [branch('b2', no('n2', 'M0.0'))], coil('Q0.0'), {
      comment: 'Rung 2: copia M0.0 para saída Q0.0',
      locked: true,
    }),
  ],
  palette: { allowEdit: false, allowScanStep: true },
  tutorialSteps: [
    {
      id: 'activate-s1',
      instruction: 'Ative S1 (I0.0) e clique em "SCAN Passo" para avançar cada etapa do ciclo.',
      validate: (_s, ui) => ui.scanStepsExecuted >= 2,
    },
    {
      id: 'finish-scan',
      instruction: 'Continue avançando o SCAN até completar um ciclo inteiro (pelo menos 5 passos) e ver Q0.0 atualizar.',
      validate: (s, ui) => ui.scanStepsExecuted >= 5 && s.scan.cycleCount >= 1,
    },
  ],
  winCondition: (s, ui) => ({
    won: ui.scanStepsExecuted >= 5 && s.scan.cycleCount >= 1,
    progress: Math.min(1, ui.scanStepsExecuted / 5),
    message: `Passos de SCAN executados: ${ui.scanStepsExecuted}/5.`,
  }),
  maxScore: 1000,
  parTimeSec: 75,
};
