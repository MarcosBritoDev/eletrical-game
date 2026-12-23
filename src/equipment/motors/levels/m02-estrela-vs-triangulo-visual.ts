import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';

export const m02EstrelaVsTrianguloVisual: MotorLevelDefinition = {
  id: 'm02-estrela-vs-triangulo-visual',
  module: 0,
  order: 2,
  title: 'Estrela (Y) x Triângulo (Δ) Visual',
  difficulty: 'INICIANTE',
  briefing:
    'Use os botões rápidos de fechamento Y e Δ para observar como a tensão nas bobinas muda com a rede em 380V. Termine em Estrela (Y), correto para 380V.',
  conceptSummary:
    'Em Y a bobina recebe Vlinha / √3 (220V em rede 380V). Em Δ a bobina recebe a tensão inteira da linha.',
  maxScore: 1000,
  parTimeSec: 60,
  terminalCount: 6,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  allowQuickClosingToggle: true,
  initialSupply: { L1: 'U1', L2: 'V1', L3: 'W1', PE: true },
  initialInstrumentMode: 'BRIDGE',
  tutorialSteps: [
    {
      id: 'try-delta',
      instruction: 'Clique em Δ (Triângulo) e observe: a bobina receberia 380V (perigo!).',
      validate: (s) => s.detectedClosing === 'DELTA' || s.detectedClosing === 'Y',
    },
    {
      id: 'set-y',
      instruction: 'Agora alterne para Y (Estrela) — cada bobina recebe 220V com segurança.',
      validate: (s) => s.detectedClosing === 'Y',
    },
  ],
  checkWin: (s) => ({
    won: s.detectedClosing === 'Y',
    progress: s.detectedClosing === 'Y' ? 1 : s.detectedClosing === 'DELTA' ? 0.5 : 0,
    message:
      s.detectedClosing === 'Y'
        ? 'Fechamento Y aplicado (220V por bobina)!'
        : 'Selecione Estrela (Y) para 380V.',
  }),
};
