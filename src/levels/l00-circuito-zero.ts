import { getLamp, hasWireBetween } from './helpers';
import type { LevelDefinition } from './types';

export const l00CircuitoZero: LevelDefinition = {
  id: 'l00-circuito-zero',
  module: 1,
  order: 0,
  title: 'Nível 0: Como a Eletricidade Funciona (Do Zero)',
  difficulty: 'INICIANTE',
  briefing:
    'Nunca mexeu com elétrica? Sem problema! Pense na energia como um trenzinho (ou água em um cano) que precisa sair da fonte, passar pela lâmpada para acendê-la e voltar para o ponto de partida. Vamos montar tudo bem devagar, explicando cada pecinha.',
  conceptSummary:
    'Parabéns! Você acabou de montar seu primeiro CIRCUITO FECHADO! Resumo do que você aprendeu do zero: (1) Bornes são os furinhos onde os fios encaixam. (2) O fio de ida se chama FASE (vermelho/preto) e traz a energia da fonte SRC:R. (3) A lâmpada H1 tem dois lados: entrada (X1) e saída (X2). (4) O fio de volta se chama NEUTRO (azul) e leva a energia de volta para SRC:N. Só quando a pista está fechada (ida + volta) é que a energia circula e a lâmpada acende! Na próxima fase, vamos colocar uma chave de segurança no meio do fio: o disjuntor Q1.',
  components: [
    {
      id: 'SRC',
      kind: 'POWER_SOURCE',
      label: 'Caixa de Energia / Fonte',
      lineToLineVoltage: 380,
      lineToNeutralVoltage: 220,
    },
    {
      id: 'H1',
      kind: 'LAMP',
      label: 'Lâmpada',
      lit: false,
    },
  ],
  initialWires: [],
  tutorialSteps: [
    {
      id: 's1-conhecendo-src',
      instruction:
        'Olhe para a peça SRC. É daqui que a energia nasce (como se fosse a tomada da parede ou uma pilha gigante). Ela tem "furinhos" onde encaixamos os fios — os eletricistas chamam esses furinhos de BORNES. Clique no borne vermelho SRC:R, que é por onde a energia sai com força.',
      highlightTerminals: ['SRC:R'],
      highlightTool: 'connect',
      validate: (state, uiState) =>
        uiState.pendingFrom === 'SRC:R' || hasWireBetween(state, 'SRC:R', 'H1:X1'),
    },
    {
      id: 's2-ligando-lampada',
      instruction:
        'Agora olhe para a peça H1: ela é a nossa lâmpada. Repare que ela tem dois bornes (X1 e X2) — é como uma porta de entrada e uma porta de saída. Puxe o fio vermelho que está na sua mão até o borne de entrada H1:X1 e clique para encaixar.',
      highlightTerminals: ['SRC:R', 'H1:X1'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'SRC:R', 'H1:X1'),
    },
    {
      id: 's3-descoberta-volta',
      instruction:
        'Boa! O fio vermelho (que os eletricistas chamam de FASE) levou a energia até a entrada H1:X1. Mas olhe para a lâmpada: ela continua apagada! Sabe por quê? Porque a energia chegou lá, mas não tem caminho para voltar. Sem um caminho de volta, a energia fica parada — igual água em um cano tampado.',
      highlightTerminals: ['H1:X2'],
      highlightTool: 'connect',
      validate: (state, uiState) =>
        uiState.pendingFrom === 'H1:X2' || hasWireBetween(state, 'H1:X2', 'SRC:N'),
    },
    {
      id: 's4-fechando-neutro',
      instruction:
        'Agora clique no borne azul SRC:N lá na Caixa de Energia (SRC). Esse borne azul se chama NEUTRO e é a estrada de volta para a energia completar a viagem. Conecte H1:X2 até SRC:N!',
      highlightTerminals: ['H1:X2', 'SRC:N'],
      highlightTool: 'connect',
      validate: (state) => hasWireBetween(state, 'H1:X2', 'SRC:N'),
    },
  ],
  winCondition: (state) => {
    const h1 = getLamp(state, 'H1');
    const hasGoWire = hasWireBetween(state, 'SRC:R', 'H1:X1');
    const hasReturnWire = hasWireBetween(state, 'H1:X2', 'SRC:N');

    if (h1?.lit === true && hasGoWire && hasReturnWire) {
      return {
        won: true,
        progress: 1,
        message: 'A lâmpada H1 acendeu! Você montou seu primeiro circuito fechado!',
      };
    }

    const progress = (hasGoWire ? 0.5 : 0) + (hasReturnWire ? 0.5 : 0);
    return {
      won: false,
      progress: progress === 1 ? 0.9 : progress,
      message: hasGoWire
        ? 'Falta a estrada de volta (NEUTRO): ligue H1:X2 até SRC:N.'
        : 'Comece ligando o borne vermelho SRC:R até a entrada H1:X1 da Lâmpada H1.',
    };
  },
  maxScore: 1000,
  penalties: {
    shortCircuit: 250,
    energizedContinuity: 150,
    unnecessaryReplacement: 100,
  },
  parTimeSec: 90,
};
