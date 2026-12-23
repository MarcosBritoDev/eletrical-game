import { createVfdLevel } from './helpers';

export const v04NavegandoParametros = createVfdLevel({
  id: 'v04-navegando-parametros',
  module: 0,
  order: 4,
  title: 'Lendo o Menu Pxxx',
  difficulty: 'INICIANTE',
  briefing: 'Abra o parâmetro P100 no menu da IHM, altere o valor para 6.0s e confirme com SET/ENTER.',
  conceptSummary: 'Todo inversor industrial organiza suas funções em códigos numéricos (ex.: P100 aceleração, P401 corrente).',
  initialParams: { P001: 60, P100: 3.0, P101: 3.0, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  options: {
    allowParamsEdit: true,
    allowedParams: ['P100', 'P101', 'P133', 'P134'],
    showControlTerminals: false,
  },
  tutorialSteps: [
    {
      id: 'edit',
      instruction: 'Selecione P100 na IHM, ajuste para 6.0 s e confirme com SET/ENTER.',
      validate: (s, ui) => ui.savedParamOnce && s.params.P100 === 6.0,
    },
  ],
  winCondition: (s, ui) => {
    if (ui.savedParamOnce && s.params.P100 === 6.0) {
      return { won: true, progress: 1, message: 'Parâmetro P100 salvo com sucesso!' };
    }
    return {
      won: false,
      progress: s.params.P100 === 6.0 ? 0.6 : 0.2,
      message: 'Ajuste P100 para 6.0 s e confirme com SET/ENTER.',
    };
  },
  maxScore: 1000,
  parTimeSec: 60,
});
