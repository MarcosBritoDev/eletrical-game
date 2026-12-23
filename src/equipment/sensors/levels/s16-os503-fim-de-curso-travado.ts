import type { SensorLevelDefinition } from '../types';
import {
  acFeedWires,
  COLOR_BN,
  COLOR_BU,
  DEFAULT_PENALTIES,
  isLampLit,
  makeLamp,
  makeLimitSwitch,
  makePsu,
  w,
} from './helpers';

export const s16Os503FimDeCursoTravado: SensorLevelDefinition = {
  id: 's16-os503-fim-de-curso-travado',
  module: 4,
  order: 19,
  title: 'OS #503 — Fim de Curso Travado',
  difficulty: 'AVANCADO',
  briefing:
    'OS #503: A esteira para como se estivesse no final do curso, mesmo sem peça. Desligue a alimentação CA, teste FC1:21–22 em CONT e substitua FC1 se estiver aberto.',
  conceptSummary:
    'Um contato NF travado aberto (OPEN_NC_CONTACT) simula atuação permanente de fim de curso. Teste sempre em continuidade (CONT) com o circuito desenergizado.',
  components: [
    makePsu('PS1', 80, 130),
    makeLimitSwitch('FC1', 340, 130),
    makeLamp({ id: 'H1', label: 'H1 Libera', color: 'green', x: 600, y: 130 }),
  ],
  initialWires: [
    ...acFeedWires('PS1'),
    w('w-24-21', 'PS1', '+24V', 'FC1', '21', COLOR_BN),
    w('w-22-h1', 'FC1', '22', 'H1', 'X1', COLOR_BN),
    w('w-h1-0v', 'H1', 'X2', 'PS1', '0V', COLOR_BU),
  ],
  faults: [{ componentId: 'FC1', fault: 'OPEN_NC_CONTACT', note: 'Contato 21–22 aberto mecanicamente' }],
  initialTargetNear: false,
  allowReplace: true,
  winCondition: (state) => {
    const fixed = state.components.find((c) => c.id === 'FC1')?.fault !== 'OPEN_NC_CONTACT';
    if (fixed && state.acSupplyOn && !state.targetNear && isLampLit(state, 'H1') && !state.shortCircuit) {
      return { won: true, progress: 1, message: 'OS #503 resolvida! FC1 substituída e H1 liberada.' };
    }
    return {
      won: false,
      progress: fixed ? 0.6 : 0,
      message: fixed
        ? 'Religue a alimentação CA (se desligou) e confirme H1 acesa em repouso.'
        : 'Teste FC1:21–22 em CONT desligado e troque FC1.',
    };
  },
  maxScore: 1800,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 150,
};
