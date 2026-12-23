import {
  createBreaker,
  createButton,
  createContactor,
  createLamp,
  createMotor,
  createSupply,
  createThermalRelay,
} from '../engine';
import type { LegacyLevelDefinition as LevelDefinition } from './legacyTypes';

export const level1: LevelDefinition = {
  id: 'fase-1-selo',
  number: 1,
  title: 'Partida Direta com Contato de Selo',
  subtitle: 'Monte a retenção auxiliar de K1',
  difficulty: 'Iniciante',
  briefing:
    'O motor M1 liga quando você mantém a botoeira verde S1 (Liga) pressionada, mas desliga assim que você solta o botão. Conecte o contato auxiliar NA (13/14) de K1 em paralelo com S1 para criar o contato de selo.',
  hints: [
    'Use a cor Vermelho (Comando) para interligar o contato auxiliar 13/14 de K1.',
    'Conecte o borne S1:13 ao borne K1:13 (entrada do contato de selo).',
    'Conecte o borne K1:14 ao borne S1:14 ou diretamente ao borne K1:A1 (saída para a bobina).',
    'Feche o disjuntor Q1, pressione e solte S1 na porta do painel para testar a retenção.',
  ],
  successMessage:
    'Excelente! O contato de selo (13/14 de K1) manteve a bobina energizada mesmo após soltar S1.',
  allowReplaceComponents: false,
  objectives: [
    {
      id: 'q1-closed',
      text: 'Fechar o disjuntor geral Q1',
      check: (state) => {
        const q1 = state.components.find((c) => c.id === 'Q1');
        return q1?.type === 'breaker' && q1.closed && !q1.tripped;
      },
    },
    {
      id: 'k1-latched',
      text: 'Manter K1 selado com o botão S1 solto',
      check: (state) => {
        const k1 = state.components.find((c) => c.id === 'K1');
        const s1 = state.components.find((c) => c.id === 'S1');
        return (
          k1?.type === 'contactor' &&
          k1.energized &&
          s1?.type === 'button' &&
          !s1.pressed
        );
      },
    },
    {
      id: 'motor-running',
      text: 'Motor M1 girando no sentido horário por 2s',
      check: (state, latchHoldMs) => {
        const m1 = state.components.find((c) => c.id === 'M1');
        return (
          m1?.type === 'motor' &&
          m1.status === 'forward' &&
          latchHoldMs >= 2000
        );
      },
    },
  ],
  createInitialState: () => {
    const components = [
      createSupply('X0', 220, 22),
      createBreaker('Q1', 'Q1', 64, 152, false),
      createContactor('K1', 'K1', 260, 146, {
        fault: 'none',
        replaceable: false,
        label: 'Contator Principal',
      }),
      createThermalRelay('FT1', 'FT1', 530, 170, 5.5),
      createButton('S0', 'S0', 68, 398, 'NC', 'red', 'Desliga', {
        replaceable: false,
      }),
      createButton('S1', 'S1', 184, 398, 'NO', 'green', 'Liga', {
        replaceable: false,
      }),
      createLamp('H1', 'H1', 310, 404, 'green', 'Ligado'),
      createLamp('H2', 'H2', 410, 404, 'red', 'Falha'),
      createMotor('M1', 'M1', 580, 420, 4.2, 1.0),
    ];

    const wires = [
      // Alimentação do barramento X0 -> Q1
      { id: 'w-r-q1', from: 'X0:L1', to: 'Q1:L1', color: 'R' as const, locked: true },
      { id: 'w-s-q1', from: 'X0:L2', to: 'Q1:L2', color: 'S' as const, locked: true },
      { id: 'w-t-q1', from: 'X0:L3', to: 'Q1:L3', color: 'T' as const, locked: true },

      // Força Q1 -> K1
      { id: 'w-q1-k1-1', from: 'Q1:T1', to: 'K1:L1', color: 'R' as const },
      { id: 'w-q1-k1-2', from: 'Q1:T2', to: 'K1:L2', color: 'S' as const },
      { id: 'w-q1-k1-3', from: 'Q1:T3', to: 'K1:L3', color: 'T' as const },

      // Força K1 -> FT1
      { id: 'w-k1-ft1-1', from: 'K1:T1', to: 'FT1:L1', color: 'R' as const },
      { id: 'w-k1-ft1-2', from: 'K1:T2', to: 'FT1:L2', color: 'S' as const },
      { id: 'w-k1-ft1-3', from: 'K1:T3', to: 'FT1:L3', color: 'T' as const },

      // Força FT1 -> M1
      { id: 'w-ft1-m1-1', from: 'FT1:T1', to: 'M1:U1', color: 'R' as const },
      { id: 'w-ft1-m1-2', from: 'FT1:T2', to: 'M1:V1', color: 'S' as const },
      { id: 'w-ft1-m1-3', from: 'FT1:T3', to: 'M1:W1', color: 'T' as const },

      // Aterramento
      { id: 'w-pe-m1', from: 'X0:PE', to: 'M1:PE', color: 'PE' as const },

      // Comando 220V (SEM o contato de selo K1:13/14!)
      { id: 'w-cmd-1', from: 'Q1:T1', to: 'FT1:95', color: 'CMD' as const },
      { id: 'w-cmd-2', from: 'FT1:96', to: 'S0:11', color: 'CMD' as const },
      { id: 'w-cmd-3', from: 'S0:12', to: 'S1:13', color: 'CMD' as const },
      { id: 'w-cmd-4', from: 'S1:14', to: 'K1:A1', color: 'CMD' as const },
      { id: 'w-cmd-n', from: 'K1:A2', to: 'X0:N', color: 'N' as const },

      // Sinalização
      { id: 'w-h1-x1', from: 'K1:A1', to: 'H1:X1', color: 'CMD' as const },
      { id: 'w-h1-x2', from: 'H1:X2', to: 'X0:N', color: 'N' as const },
      { id: 'w-ft-97', from: 'FT1:95', to: 'FT1:97', color: 'CMD' as const },
      { id: 'w-h2-x1', from: 'FT1:98', to: 'H2:X1', color: 'CMD' as const },
      { id: 'w-h2-x2', from: 'H2:X2', to: 'X0:N', color: 'N' as const },
    ];

    return { components, wires };
  },
};
