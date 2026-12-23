import type { PneumaticsLevelDefinition } from '../types';

export const pn00ArEPressao: PneumaticsLevelDefinition = {
  id: 'pn00-ar-e-pressao',
  module: 0,
  order: 0,
  title: 'Força do Ar Comprimido (FRL)',
  difficulty: 'INICIANTE',
  briefing:
    'Abra o registro principal de ar comprimido e ajuste o regulador da unidade FRL até atingir 6.0 bar no manômetro.',
  conceptSummary:
    'A unidade FRL (Filtro, Regulador e Lubrificador) prepara o ar comprimido e mantém a pressão industrial estável em torno de 6.0 bar.',
  maxScore: 1000,
  parTimeSec: 45,
  initialAirMainOn: false,
  initialFrlBar: 0.0,
  initialControlMode: 'MANUAL_ONLY',
  initialCylinders: [
    { id: '1A', label: 'Cilindro 1A (Dupla Ação)', type: 'DOUBLE_ACTING', sensorRetractedId: '1B1', sensorExtendedId: '1B2' },
  ],
  initialValves: [
    { id: 'V1', cylinderId: '1A', type: '5_2_MONO', extendSolenoid: 'Y1' },
  ],
  tutorialSteps: [
    {
      id: 'open-air',
      instruction: 'Clique em Abrir Rede de Ar para liberar o compressor.',
      validate: (s) => s.airMainOn,
    },
    {
      id: 'set-6bar',
      instruction: 'Ajuste o slider do FRL para 6.0 bar.',
      validate: (s) => s.lineBar >= 5.8 && s.lineBar <= 6.2,
    },
  ],
  checkWin: (s) => {
    const ok = s.airMainOn && s.lineBar >= 5.8 && s.lineBar <= 6.2;
    return {
      won: ok,
      progress: s.airMainOn ? Math.min(1, s.lineBar / 6.0) : 0,
      message: ok ? 'Rede pressurizada em 6.0 bar!' : 'Abra o ar e ajuste FRL para 6.0 bar.',
    };
  },
};
