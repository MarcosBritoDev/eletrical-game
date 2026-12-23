import { hasMeasuredCoilToGround } from '../solver';
import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';

export const m14UsandoMegometroSeguranca: MotorLevelDefinition = {
  id: 'm14-usando-megometro-seguranca',
  module: 3,
  order: 14,
  title: 'Regras do Megômetro (500 V / 1000 V)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Antes de injetar tensão CC com o megômetro: desconecte o motor do painel, selecione 500V (motor 380V ≤ 500V), teste U1 ↔ PE e descarregue após medir.',
  conceptSummary:
    'Nunca megômetre um motor conectado a CLP/inversor ou energizado. Motores até 500V usam escala 500V CC.',
  maxScore: 1300,
  parTimeSec: 90,
  terminalCount: 6,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  initialDisconnectedFromPanel: false,
  initialInstrumentMode: 'MEG_500',
  initialMegVoltageV: 1000,
  showSafetyControls: true,
  tutorialSteps: [
    {
      id: 'disconnect',
      instruction: 'Clique em Desconectar do Painel para isolar o motor com segurança.',
      validate: (s) => s.isDisconnectedFromPanel,
    },
    {
      id: 'set-500v',
      instruction: 'Selecione 500V CC no megômetro (tensão nominal 380V ≤ 500V).',
      validate: (s) => s.megVoltageV === 500,
    },
    {
      id: 'measure',
      instruction: 'Meça U1 ↔ PE com o megômetro 500V.',
      validate: (s) => hasMeasuredCoilToGround(s, 'MEG_500', ['U1', 'U2']),
    },
    {
      id: 'discharge',
      instruction: 'Clique em Descarregar Enrolamentos após o teste.',
      validate: (s) => s.isDischargedAfterMeg,
    },
  ],
  checkWin: (s) => {
    const measured = hasMeasuredCoilToGround(s, 'MEG_500', ['U1', 'U2']);
    const done =
      Number(s.isDisconnectedFromPanel) +
      Number(s.megVoltageV === 500) +
      Number(measured) +
      Number(s.isDischargedAfterMeg);
    return {
      won: done === 4,
      progress: done / 4,
      message: `${done}/4 etapas de segurança do megômetro concluídas.`,
    };
  },
};
