import { createVfdLevel } from './helpers';

export const v17SaidaReleRl1 = createVfdLevel({
  id: 'v17-saida-rele-rl1',
  module: 2,
  order: 17,
  title: 'Saída a Relé (RL1)',
  difficulty: 'INTERMEDIARIO',
  briefing: 'Teste a saída a relé RL1 no modo RUNNING para acender o sinaleiro H1 quando o motor girar, e altere para FAULT.',
  conceptSummary: 'O contato seco RL1 informa ao painel ou CLP se o inversor está operando (RUN) ou em falha (FAULT).',
  initialParams: { P001: 40, P100: 2.0, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  initialRelayMode: 'RUNNING',
  options: {
    allowParamsEdit: false,
    showControlTerminals: true,
    showRelayControl: true,
  },
  tutorialSteps: [
    {
      id: 'run',
      instruction: 'Com RL1 em RUNNING, aperte RUN e veja o sinaleiro H1 acender.',
      validate: (_s, ui) => ui.relayActivatedOnRun,
    },
    {
      id: 'mode',
      instruction: 'Alterne a função de RL1 para FAULT para confirmar o uso como sinalização de alarme.',
      validate: (s) => s.relay.mode === 'FAULT',
    },
  ],
  winCondition: (s, ui) => {
    if (ui.relayActivatedOnRun && s.relay.mode === 'FAULT') {
      return { won: true, progress: 1, message: 'Saída a relé RL1 verificada!' };
    }
    return {
      won: false,
      progress: (ui.relayActivatedOnRun ? 0.5 : 0) + (s.relay.mode === 'FAULT' ? 0.5 : 0),
      message: !ui.relayActivatedOnRun ? 'Parta o motor com RL1 em RUNNING.' : 'Mude RL1 para modo FAULT.',
    };
  },
  maxScore: 1400,
  parTimeSec: 110,
});
