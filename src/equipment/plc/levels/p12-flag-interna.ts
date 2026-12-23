import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNo, no, outLamp, outMotor, rung } from './helpers';

export const p12FlagInterna: PlcLevelDefinition = {
  id: 'p12-flag-interna',
  module: 2,
  order: 12,
  title: 'Memória Interna (M0.0)',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Use a flag interna M0.0 ("Sistema Habilitado") na Rung 1 e comande Q0.0 e Q0.1 a partir de M0.0 nas linhas seguintes.',
  conceptSummary:
    'Bits M0.x não ocupam bornes físicos e organizam estados globais como "Sistema Habilitado" ou "Alarme Ativo".',
  fieldInputs: [
    inputBtnNo('I0.0', 'S1', 'Habilita Sistema', true),
    inputBtnNo('I0.1', 'S2', 'Comando Carga', true),
  ],
  fieldOutputs: [
    outMotor('Q0.0', 'K1', 'Esteira'),
    outLamp('Q0.1', 'H1', 'Sistema OK', 'green'),
  ],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'))], coil('M0.0'), {
      comment: 'M0.0 = Flag interna de Sistema Habilitado',
    }),
    rung('r2', [branch('b2', no('n2', 'I0.1'))], coil('Q0.0'), {
      comment: 'Adicione M0.0 (NA) em série para bloquear Q0.0 se desabilitado',
    }),
    rung('r3', [branch('b3', no('n3', 'M0.0'))], coil('Q0.1'), {
      comment: 'Sinaliza Sistema Habilitado em H1 (Q0.1)',
    }),
  ],
  palette: {
    allowEdit: true,
    allowedAddresses: ['I0.0', 'I0.1', 'M0.0', 'Q0.0', 'Q0.1'],
    allowedInstructions: ['NO_CONTACT', 'NC_CONTACT', 'COIL'],
  },
  winCondition: (s, ui) => {
    const r2Ok = s.rungs.some(
      (r) =>
        r.output.kind === 'COIL' &&
        r.output.address === 'Q0.0' &&
        r.branches.some(
          (b) =>
            b.nodes.some((n) => n.kind === 'NO_CONTACT' && n.address === 'M0.0') &&
            b.nodes.some((n) => n.kind === 'NO_CONTACT' && n.address === 'I0.1')
        )
    );
    return {
      won: r2Ok && s.memories['M0.0'] && s.physicalOutputs['Q0.0'] && s.physicalOutputs['Q0.1'] && ui.observedMemoryOn,
      progress: r2Ok ? 0.65 : 0.25,
      message: r2Ok
        ? 'Ative S1 (I0.0) e S2 (I0.1) para testar a flag M0.0!'
        : 'Inclua M0.0 (NA) em série na linha que aciona Q0.0.',
    };
  },
  maxScore: 1200,
  parTimeSec: 90,
};
