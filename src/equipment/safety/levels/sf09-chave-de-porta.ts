import type { SafetyLevelDefinition } from '../types';

export const sf09ChaveDePorta: SafetyLevelDefinition = {
  id: 'sf09-chave-de-porta',
  module: 2,
  order: 9,
  title: 'Porta Intertravada (S_DOOR)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'A grade de proteção está monitorada por S_DOOR em duplo canal. Arme SR1, abra a grade para testar a parada segura, feche e rearme.',
  conceptSummary:
    'Chaves de porta intertravadas param imediatamente partes móveis quando o operador acessa a área de risco.',
  maxScore: 1300,
  parTimeSec: 110,
  hasDoorDevice: true,
  initialSr1OutClosed: true,
  checkWin: (s) => ({
    won: s.doorTestedOnce && !s.doorOpen && s.leds.out,
    progress: s.doorTestedOnce ? (!s.doorOpen ? 0.75 : 0.45) : 0,
    message: 'Abra a grade S_DOOR para parar, depois feche e rearme com S_RESET.',
  }),
};
