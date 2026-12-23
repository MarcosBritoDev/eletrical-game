import type { SensorLevelDefinition } from '../types';
import {
  acFeedWires,
  COLOR_BK,
  COLOR_BN,
  COLOR_BU,
  DEFAULT_PENALTIES,
  isRelayEnergized,
  isSensorDetecting,
  makePsu,
  makeRelay,
  makeSensor,
  w,
} from './helpers';

export const s15Os502PnpVsNpn: SensorLevelDefinition = {
  id: 's15-os502-pnp-vs-npn',
  module: 4,
  order: 18,
  title: 'OS #502 — NPN no Lugar de PNP',
  difficulty: 'AVANCADO',
  briefing:
    'OS #502: O LED de B1 acende ao aproximar metal, mas o relé KA1 não atraca! Meça BK em VDC e substitua o sensor incompatível pelo modelo correto (PNP).',
  conceptSummary:
    'Se um sensor NPN for instalado em um painel cabeado para PNP (KA1:A2 no 0V), ele joga 0V no fio BK e a bobina nunca recebe diferença de potencial.',
  components: [
    makePsu('PS1', 80, 130),
    makeSensor({
      id: 'B1',
      label: 'B1 (Defeito)',
      subtype: 'INDUCTIVE',
      polarity: 'PNP',
      x: 340,
      y: 130,
    }),
    makeRelay('KA1', 600, 130),
  ],
  initialWires: [
    ...acFeedWires('PS1'),
    w('w-bn', 'PS1', '+24V', 'B1', 'BN', COLOR_BN),
    w('w-bu', 'PS1', '0V', 'B1', 'BU', COLOR_BU),
    w('w-bk', 'B1', 'BK', 'KA1', 'A1', COLOR_BK),
    w('w-ka-0v', 'KA1', 'A2', 'PS1', '0V', COLOR_BU),
  ],
  faults: [{ componentId: 'B1', fault: 'WRONG_POLARITY_TYPE', note: 'NPN instalado em circuito PNP' }],
  initialTargetMaterial: 'METAL',
  allowReplace: true,
  winCondition: (state) => {
    const fixed = state.components.find((c) => c.id === 'B1')?.fault !== 'WRONG_POLARITY_TYPE';
    if (fixed && isSensorDetecting(state, 'B1') && isRelayEnergized(state, 'KA1') && !state.shortCircuit) {
      return { won: true, progress: 1, message: 'OS #502 resolvida! B1 substituído por PNP e KA1 atracando.' };
    }
    return {
      won: false,
      progress: fixed ? 0.6 : 0,
      message: fixed
        ? 'Aproxime Metal para testar KA1.'
        : 'Use a ferramenta Trocar Peça em B1 após diagnosticar a polaridade errada em VDC.',
    };
  },
  maxScore: 1800,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 150,
};
