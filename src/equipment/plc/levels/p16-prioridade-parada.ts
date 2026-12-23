import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNc, inputBtnNo, inputThermal, no, outMotor, rung } from './helpers';

export const p16PrioridadeParada: PlcLevelDefinition = {
  id: 'p16-prioridade-parada',
  module: 2,
  order: 16,
  title: 'Segurança: NF Externo + Emergência',
  difficulty: 'INTERMEDIARIO',
  briefing:
    'Como S0 (I0.1) e o térmico FT1 (I0.2) são fisicamente NF, o sinal chega como 1 em repouso. Coloque ambos como contatos NA em série na linha de Q0.0!',
  conceptSummary:
    'Botões de emergência e relés térmicos são fisicamente NF (fail-safe). Se o fio romper, a entrada cai para 0 e o contato NA no Ladder desliga a máquina.',
  fieldInputs: [
    inputBtnNo('I0.0', 'S1', 'Partida (NA)', true),
    inputBtnNc('I0.1', 'S0', 'Emergência (NF)', true),
    inputThermal('I0.2', 'FT1', 'Térmico (NF)'),
  ],
  fieldOutputs: [outMotor('Q0.0', 'K1', 'Exaustor')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'), no('n2', 'I0.1'))], coil('Q0.0'), {
      comment: 'Inclua FT1 (I0.2) como contato NA em série',
    }),
  ],
  palette: {
    allowEdit: true,
    allowedAddresses: ['I0.0', 'I0.1', 'I0.2', 'Q0.0'],
    allowedInstructions: ['NO_CONTACT', 'NC_CONTACT', 'COIL'],
  },
  winCondition: (s, ui) => {
    const hasAll = s.rungs.some(
      (r) =>
        r.output.kind === 'COIL' &&
        r.output.address === 'Q0.0' &&
        r.branches.some((b) => {
          const addrs = b.nodes
            .filter((n) => n.kind === 'NO_CONTACT')
            .map((n) => (n.kind !== 'CMP' ? n.address : ''));
          return addrs.includes('I0.0') && addrs.includes('I0.1') && addrs.includes('I0.2');
        })
    );
    return {
      won: hasAll && ui.observedQ00On && ui.observedQ00Off,
      progress: hasAll ? (ui.observedQ00On ? 0.8 : 0.5) : 0.2,
      message: hasAll
        ? 'Ligue S1 (I0.0) e depois teste desarmar FT1 (I0.2) ou S0 (I0.1)!'
        : 'Adicione I0.2 (NA) em série com I0.0 e I0.1 na Rung 1.',
    };
  },
  maxScore: 1300,
  parTimeSec: 100,
};
