import { getQuickClosingBridges } from '../solver';
import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';

export const m06ErroTrianguloEm380: MotorLevelDefinition = {
  id: 'm06-erro-triangulo-em-380',
  module: 1,
  order: 6,
  title: 'O Erro Mais Caro (Δ em 380 V)',
  difficulty: 'INICIANTE',
  briefing:
    'Este motor 220/380 V veio fechado em Δ, mas a rede é 380V! Desenergize, desfaça as pontes e refaça em Estrela (Y) antes de energizar corretamente.',
  conceptSummary:
    'Fechar Δ em 380V aplica 380V numa bobina de 220V (73% acima do nominal), queimando o estator rapidamente.',
  maxScore: 1200,
  parTimeSec: 75,
  terminalCount: 6,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  initialBridges: getQuickClosingBridges(6, 'DELTA'),
  initialSupply: { L1: 'U1', L2: 'V1', L3: 'W1', PE: true },
  initialInstrumentMode: 'BRIDGE',
  tutorialSteps: [
    {
      id: 'fix-to-y',
      instruction: 'Limpe as pontes de Δ e monte Estrela (Y) unindo U2–V2–W2.',
      validate: (s) => s.detectedClosing === 'Y',
    },
    {
      id: 'energize-ok',
      instruction: 'Agora clique em Energizar e valide 220V nas bobinas.',
      validate: (s) => s.isEnergized && s.simulationFault === null,
    },
  ],
  checkWin: (s) => ({
    won: s.isEnergized && s.detectedClosing === 'Y' && s.simulationFault === null,
    progress: s.detectedClosing === 'Y' ? 0.6 : 0,
    message:
      s.detectedClosing === 'Y'
        ? 'Corrigido para Y — clique em Energizar!'
        : 'Remova Δ e feche em Y (U2–V2–W2).',
  }),
};
