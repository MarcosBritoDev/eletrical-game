import type { PlcLevelDefinition } from '../types';
import { branch, coil, inputBtnNc, inputBtnNo, no, outMotor, rung } from './helpers';

export const p29Os606NfInvertido: PlcLevelDefinition = {
  id: 'p29-os606-nf-invertido',
  module: 4,
  order: 29,
  orderNumber: 'OS #606',
  title: 'OS #606 — Contato NF Invertido no Campo',
  difficulty: 'AVANCADO',
  briefing:
    'OS #606: Trocaram o botão de parada S0 (I0.1) por um contato NA por engano! Repare que em repouso o LED I0.1 está apagado. Corrija a falha física (INVERTED_FIELD_NC).',
  conceptSummary:
    'Para entradas de segurança NF (fail-safe), o LED I0.x precisa estar aceso em repouso. Se apagar sem ninguém apertar, o bloco do botão ou o fio está errado.',
  fieldInputs: [
    inputBtnNo('I0.0', 'S1', 'Liga (NA)', true),
    inputBtnNc('I0.1', 'S0', 'Parada (NF)', true),
  ],
  fieldOutputs: [outMotor('Q0.0', 'K1', 'Serra Circular')],
  initialRungs: [
    rung('r1', [branch('b1', no('n1', 'I0.0'), no('n2', 'I0.1'))], coil('Q0.0'), {
      comment: 'Lógica correta para S0 NF em campo',
      locked: true,
    }),
  ],
  initialFaults: [
    {
      id: 'f-os606',
      kind: 'INVERTED_FIELD_NC',
      target: 'I0.1',
      note: 'Botão S0 foi montado com bloco NA em vez de NF',
    },
  ],
  palette: { allowEdit: false, allowRepairField: true },
  winCondition: (s, ui) => ({
    won: s.activeFaults.length === 0 && ui.observedQ00On,
    progress: s.activeFaults.length === 0 ? (ui.observedQ00On ? 1 : 0.7) : 0.15,
    message:
      s.activeFaults.length === 0
        ? 'Bloco NF restaurado! Ligue S1 (I0.0) para testar a serra.'
        : 'Observe o LED de I0.1 apagado em repouso e corrija INVERTED_FIELD_NC.',
  }),
  maxScore: 1900,
  parTimeSec: 160,
};
