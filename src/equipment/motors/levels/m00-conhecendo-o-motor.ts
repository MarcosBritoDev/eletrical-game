import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';
import { pct } from './helpers';

const TARGETS = ['U1-U2', 'V1-V2', 'W1-W2', 'PE'] as const;

export const m00ConhecendoOMotor: MotorLevelDefinition = {
  id: 'm00-conhecendo-o-motor',
  module: 0,
  order: 0,
  title: 'Por Dentro da Caixa de Ligação',
  difficulty: 'INICIANTE',
  briefing:
    'Antes de ligar qualquer cabo, conheça as 3 bobinas internas do motor trifásico (U1–U2, V1–V2, W1–W2) e o borne de aterramento da carcaça (PE).',
  conceptSummary:
    'Todo motor trifásico de 6 pontas possui 3 bobinas independentes (U, V, W) isoladas da carcaça metálica (PE).',
  maxScore: 1000,
  parTimeSec: 45,
  terminalCount: 6,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  showInspectionTargets: true,
  initialInstrumentMode: 'CONT',
  tutorialSteps: [
    {
      id: 'inspect-u',
      instruction: 'Clique em Bobina U1–U2 no painel de inspeção para conhecer a primeira fase.',
      validate: (s) => s.inspectedItems.includes('U1-U2'),
    },
    {
      id: 'inspect-v',
      instruction: 'Agora inspecione a Bobina V1–V2.',
      validate: (s) => s.inspectedItems.includes('V1-V2'),
    },
    {
      id: 'inspect-w',
      instruction: 'Inspecione a Bobina W1–W2.',
      validate: (s) => s.inspectedItems.includes('W1-W2'),
    },
    {
      id: 'inspect-pe',
      instruction: 'Por fim, clique na Carcaça PE para confirmar o terminal de proteção.',
      validate: (s) => s.inspectedItems.includes('PE'),
    },
  ],
  checkWin: (s) => {
    const done = TARGETS.filter((t) => s.inspectedItems.includes(t)).length;
    return {
      won: done === TARGETS.length,
      progress: pct(done, TARGETS.length),
      message: `${done}/${TARGETS.length} elementos inspecionados.`,
    };
  },
};
