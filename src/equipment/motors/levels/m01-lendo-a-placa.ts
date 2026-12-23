import { MOTOR_DEFAULT_NAMEPLATE_6, type MotorLevelDefinition } from '../types';
import { pct } from './helpers';

const REQUIRED_FIELDS = ['voltage', 'current', 'freq', 'rpm', 'power'] as const;

export const m01LendoAPlaca: MotorLevelDefinition = {
  id: 'm01-lendo-a-placa',
  module: 0,
  order: 1,
  title: 'O RG do Motor (Placa)',
  difficulty: 'INICIANTE',
  briefing:
    'A plaqueta é o RG do motor. Identifique os 5 dados essenciais: tensão (220/380 V), corrente (A), frequência (60 Hz), rotação (RPM) e potência (CV/kW).',
  conceptSummary:
    'Conferir a placa antes de fechar os bornes evita ligar um motor 220V em 380V por engano.',
  maxScore: 1000,
  parTimeSec: 60,
  terminalCount: 6,
  lineVoltageV: 380,
  nameplate: MOTOR_DEFAULT_NAMEPLATE_6,
  showNameplateQuiz: true,
  initialInstrumentMode: 'BRIDGE',
  tutorialSteps: [
    {
      id: 'pick-all',
      instruction: 'Marque na placa do motor: Tensão (220/380V), Corrente, Frequência, RPM e Potência.',
      validate: (s) => REQUIRED_FIELDS.every((f) => s.selectedNameplateFields.includes(f)),
    },
  ],
  checkWin: (s) => {
    const done = REQUIRED_FIELDS.filter((f) => s.selectedNameplateFields.includes(f)).length;
    return {
      won: done === REQUIRED_FIELDS.length,
      progress: pct(done, REQUIRED_FIELDS.length),
      message: `${done}/5 campos da placa identificados.`,
    };
  },
};
