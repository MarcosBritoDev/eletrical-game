import { DEFAULT_TAGS, type HmiLevelDefinition } from '../types';
import { makeBaseEthernetNodes } from './helpers';

export const hn08TelaDeAlarmes: HmiLevelDefinition = {
  id: 'hn08-tela-de-alarmes',
  module: 1,
  order: 8,
  title: 'Banner de Alarmes e ACK',
  difficulty: 'INICIANTE',
  briefing:
    'Simule o disparo de um alarme térmico e clique em ACK (Reconhecer) no banner de alarmes da IHM.',
  conceptSummary:
    'O reconhecimento (ACK) registra que o operador viu a falha antes de liberar o rearme da máquina.',
  maxScore: 1200,
  parTimeSec: 90,
  protocol: 'ETHERNET',
  initialNodes: makeBaseEthernetNodes(),
  initialTags: DEFAULT_TAGS.map((t) =>
    t.address === 'ALARM_01' || t.address === 'I0.2' ? { ...t, value: true } : t
  ),
  initialElements: [
    { id: 'alm1', label: 'Falha Térmica (I0.2)', kind: 'HMI_ALARM_BANNER', boundTag: 'ALARM_01' },
  ],
  checkWin: (s) => ({
    won: s.alarmAcknowledged,
    progress: s.alarmAcknowledged ? 1 : 0,
    message: 'Clique em Reconhecer (ACK) no banner de alarmes.',
  }),
};
