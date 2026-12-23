import type { SensorLevelDefinition } from '../types';
import {
  acFeedWires,
  DEFAULT_PENALTIES,
  isLampLit,
  isSensorDetecting,
  isSensorPowered,
  makeLamp,
  makePsu,
  makeSensor,
} from './helpers';

export const s11FotoeletricoBarreira: SensorLevelDefinition = {
  id: 's11-fotoeletrico-barreira',
  module: 3,
  order: 14,
  title: 'Fotoelétrico de Barreira (TX/RX)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Alimente o emissor TX e o receptor RX em lados opostos. Ligue RX:BK em H1 e interrompa o feixe com um alvo.',
  conceptSummary:
    'Na barreira óptica, TX envia luz continuamente para RX. Qualquer objeto que corte o feixe aciona a saída do receptor RX.',
  components: [
    makePsu('PS1', 60, 140),
    makeSensor({ id: 'TX', label: 'TX Emissor', subtype: 'PHOTO_BARRIER_TX', polarity: 'PNP', x: 250, y: 140 }),
    makeSensor({
      id: 'RX',
      label: 'RX Receptor',
      subtype: 'PHOTO_BARRIER_RX',
      polarity: 'PNP',
      x: 470,
      y: 140,
      pairId: 'TX',
    }),
    makeLamp({ id: 'H1', color: 'amber', x: 680, y: 140 }),
  ],
  initialWires: [...acFeedWires('PS1')],
  initialTargetMaterial: 'PLASTIC',
  winCondition: (state) => {
    const txOk = isSensorPowered(state, 'TX');
    const rxOk = isSensorPowered(state, 'RX');
    if (txOk && rxOk && isSensorDetecting(state, 'RX') && isLampLit(state, 'H1') && !state.shortCircuit) {
      return { won: true, progress: 1, message: 'Feixe interrompido e detectado com sucesso!' };
    }
    const progress = (txOk ? 0.35 : 0) + (rxOk ? 0.35 : 0) + (isLampLit(state, 'H1') ? 0.3 : 0);
    return {
      won: false,
      progress,
      message: !txOk || !rxOk
        ? 'Alimente TX e RX (BN em +24V e BU em 0V).'
        : 'Ligue RX:BK em H1:X1, H1:X2 em 0V e aproxime um alvo para cortar o feixe.',
    };
  },
  maxScore: 1300,
  penalties: DEFAULT_PENALTIES,
  parTimeSec: 100,
};
