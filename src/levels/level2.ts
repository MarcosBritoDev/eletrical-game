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

export const level2: LevelDefinition = {
  id: 'fase-2-diagnostico',
  number: 2,
  title: 'Diagnóstico de Falha Oculta',
  subtitle: 'Teste com multímetro e substitua o componente defeituoso',
  difficulty: 'Intermediário',
  briefing:
    'Este painel de partida direta já está totalmente cabeado (incluindo o contato de selo), mas o motor M1 não parte ao pressionar S1! Use o multímetro para medir tensão (220V) na bobina e continuidade (Ω, com Q1 desligado) para encontrar e substituir o componente defeituoso.',
  hints: [
    'Ligue Q1, ative o Multímetro em V~ (Tensão) e meça entre K1:A1 e K1:A2 enquanto aperta S1.',
    'O sinaleiro verde H1 acende ao apertar S1! Isso confirma que a tensão de comando chega até K1:A1.',
    'Desligue Q1, mude o Multímetro para Ω (Continuidade) e meça entre K1:A1 e K1:A2.',
    'Se mostrar "OL" (bobina aberta), clique no botão "Trocar" sobre o contator K1 e teste novamente.',
  ],
  successMessage:
    'Diagnóstico certeiro! Você identificou a bobina aberta em K1, substituiu o contator e restabeleceu a partida.',
  allowReplaceComponents: true,
  objectives: [
    {
      id: 'k1-replaced',
      text: 'Substituir o componente com defeito (K1)',
      check: (state) => {
        const k1 = state.components.find((c) => c.id === 'K1');
        return k1?.type === 'contactor' && (k1.fault ?? 'none') === 'none';
      },
    },
    {
      id: 'k1-latched',
      text: 'Acionar e manter K1 selado com S1 solto',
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
      text: 'Motor M1 operando normalmente por 2s',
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
        fault: 'open_coil',
        replaceable: true,
        label: 'Contator Principal',
      }),
      createThermalRelay('FT1', 'FT1', 530, 170, 5.5),
      createButton('S0', 'S0', 68, 398, 'NC', 'red', 'Desliga', {
        replaceable: true,
      }),
      createButton('S1', 'S1', 184, 398, 'NO', 'green', 'Liga', {
        replaceable: true,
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

      // Comando 220V (COMPLETO, com contato de selo!)
      { id: 'w-cmd-1', from: 'Q1:T1', to: 'FT1:95', color: 'CMD' as const },
      { id: 'w-cmd-2', from: 'FT1:96', to: 'S0:11', color: 'CMD' as const },
      { id: 'w-cmd-3', from: 'S0:12', to: 'S1:13', color: 'CMD' as const },
      { id: 'w-cmd-4', from: 'S1:14', to: 'K1:A1', color: 'CMD' as const },
      { id: 'w-cmd-selo1', from: 'S1:13', to: 'K1:13', color: 'CMD' as const },
      { id: 'w-cmd-selo2', from: 'K1:14', to: 'S1:14', color: 'CMD' as const },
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
