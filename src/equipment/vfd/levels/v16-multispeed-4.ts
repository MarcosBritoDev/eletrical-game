import { createVfdLevel } from './helpers';

export const v16Multispeed4 = createVfdLevel({
  id: 'v16-multispeed-4',
  module: 2,
  order: 16,
  title: 'Multispeed (4 Velocidades Fixas)',
  difficulty: 'INTERMEDIARIO',
  briefing: 'Combine DI2 e DI3 em código binário (00, 01, 10, 11) com DI1 ligada para testar todas as 4 velocidades da esteira.',
  conceptSummary: 'Duas entradas digitais permitem 2² = 4 combinações de velocidade (ex.: 15, 30, 45 e 60 Hz).',
  initialParams: { P220: 'REMOTE_DI', P221: 'MULTISPEED', P264: 'MS1', P100: 1.5, P101: 1.5 },
  initialEnv: { multispeedHz: [15, 30, 45, 60] },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P221', 'P264', 'P220'],
    showControlTerminals: true,
    showDi3: true,
    di1Label: 'DI1 — RUN',
    di2Label: 'DI2 — Bit 0 (MS1)',
    di3Label: 'DI3 — Bit 1 (MS2)',
  },
  winCondition: (_s, ui) => {
    const count = [0, 1, 2, 3].filter((i) => ui.testedMsIndices.includes(i)).length;
    if (count === 4) {
      return { won: true, progress: 1, message: 'Todas as 4 velocidades Multispeed testadas!' };
    }
    return {
      won: false,
      progress: count / 4,
      message: `Combinações testadas: ${count}/4 (00, 01, 10, 11 com DI1 ON).`,
    };
  },
  maxScore: 1600,
  parTimeSec: 150,
});
