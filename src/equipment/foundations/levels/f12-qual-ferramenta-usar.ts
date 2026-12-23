import type { FoundationLevelDefinition } from '../types';

export const f12QualFerramentaUsar: FoundationLevelDefinition = {
  id: 'f12-qual-ferramenta-usar',
  module: 3,
  order: 12,
  title: 'Escolhendo a Ferramenta Certa',
  difficulty: 'INICIANTE',
  briefing:
    'Cada medição exige uma ferramenta ou escala específica. Associe cada situação prática de manutenção à ferramenta correta.',
  conceptSummary:
    'VAC mede rede CA (220/380 V). VDC mede fontes/sensores CC (24 Vcc). CONT testa fio rompido (só desligado!). Alicate mede corrente sem cortar o cabo.',
  maxScore: 1000,
  parTimeSec: 60,
  tutorialSteps: [
    {
      instruction:
        'Ligue cada ferramenta da esquerda à tarefa prática correta na coluna da direita.',
    },
  ],
  challenge: {
    kind: 'MATCH_PAIRS',
    leftItems: [
      { id: 'vac', label: 'Multímetro (VAC)', badge: 'V~', symbolKind: 'MULTIMETER' },
      { id: 'vdc', label: 'Multímetro (VDC)', badge: 'V⎓', symbolKind: 'MULTIMETER' },
      { id: 'cont', label: 'Multímetro (CONT)', badge: 'BIP', symbolKind: 'MULTIMETER' },
      { id: 'clamp', label: 'Alicate Amperímetro', badge: 'A~', symbolKind: 'CLAMP' },
    ],
    rightItems: [
      { id: 'r-motor-i', label: 'Medir corrente de motor sem abrir o fio', detail: 'Abraçar 1 condutor' },
      { id: 'r-socket', label: 'Checar se chega 220 V na tomada/painel', detail: 'Rede elétrica CA' },
      { id: 'r-wire', label: 'Achar fio rompido com painel desligado', detail: 'Teste de continuidade' },
      { id: 'r-sensor', label: 'Medir fonte 24 Vcc de sensores/CLP', detail: 'Corrente contínua' },
    ],
    correctPairs: {
      vac: 'r-socket',
      vdc: 'r-sensor',
      cont: 'r-wire',
      clamp: 'r-motor-i',
    },
    errorExplanations: {
      vac: 'VAC (V~) mede tensão alternada da rede elétrica (220/380 Vca).',
      vdc: 'VDC (V⎓) mede tensão contínua de baterias, fontes e sensores (24 Vcc).',
      cont: 'CONT (BIP) testa se um fio ou contato está contínuo — sempre com o circuito desligado!',
      clamp: 'O Alicate Amperímetro lê a corrente (A) abraçando apenas um cabo sem precisar cortá-lo.',
    },
  },
};
