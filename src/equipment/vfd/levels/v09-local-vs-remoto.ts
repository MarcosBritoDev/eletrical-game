import { createVfdLevel } from './helpers';

export const v09LocalVsRemoto = createVfdLevel({
  id: 'v09-local-vs-remoto',
  module: 1,
  order: 9,
  title: 'Comando Local x Remoto (P220)',
  difficulty: 'INICIANTE',
  briefing: 'Altere P220 de LOCAL_IHM para REMOTE_DI para que o inversor ignore os botões locais e obedeça aos bornes.',
  conceptSummary: 'Em painéis industriais, P220 define quem manda no inversor: a IHM na porta (LOCAL) ou botoeiras/CLP (REMOTE).',
  initialParams: { P001: 45, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P220'],
    showControlTerminals: true,
    di1Label: 'Liga/Desliga Remoto',
  },
  tutorialSteps: [
    {
      id: 'remote',
      instruction: 'Mude o parâmetro P220 para REMOTE_DI e confirme com SET/ENTER.',
      validate: (s) => s.params.P220 === 'REMOTE_DI',
    },
  ],
  winCondition: (s) => {
    if (s.params.P220 === 'REMOTE_DI') {
      return { won: true, progress: 1, message: 'Inversor em modo REMOTE_DI!' };
    }
    return {
      won: false,
      progress: 0.2,
      message: 'Configure P220 = REMOTE_DI.',
    };
  },
  maxScore: 1200,
  parTimeSec: 90,
});
