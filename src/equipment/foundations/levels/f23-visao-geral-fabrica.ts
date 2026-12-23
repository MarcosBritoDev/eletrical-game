import type { FoundationLevelDefinition } from '../types';

export const f23VisaoGeralFabrica: FoundationLevelDefinition = {
  id: 'f23-visao-geral-fabrica',
  module: 4,
  order: 23,
  title: 'Quem Faz o Quê na Fábrica (Ponte Final)',
  difficulty: 'INICIANTE',
  briefing:
    'Você chegou ao final dos Fundamentos! Nesta esteira industrial existem 4 áreas que serão suas próximas trilhas. Clique nas 4 para entender o papel de cada uma.',
  conceptSummary:
    'Painel = força e proteção. Sensores = olhos/entrada. CLP = cérebro/lógica. Inversor (VFD) = controle suave de velocidade do motor.',
  maxScore: 1200,
  parTimeSec: 75,
  tutorialSteps: [
    {
      instruction:
        'Clique em todas as 4 áreas da esteira industrial: Painel Elétrico, Sensores, CLP e Inversor (VFD) para concluir a trilha de Fundamentos!',
    },
  ],
  challenge: {
    kind: 'SPOT_THE_PART',
    sceneMode: 'FACTORY_CONVEYOR',
    prompt: 'Clique em cada uma das 4 áreas da fábrica para descobrir sua função.',
    requireAllTargets: true,
    targets: [
      {
        id: 'area-panel',
        label: 'Painel Elétrico',
        sublabel: 'Força e Proteção',
        roleTitle: 'Painel / Comandos Elétricos',
        description: 'Abriga Q1, K1 e FT1. Entrega energia segura e protege o motor contra curto e sobrecarga.',
        accentColor: 'sky',
        xPct: 4,
        yPct: 18,
        wPct: 21,
        hPct: 58,
      },
      {
        id: 'area-sensors',
        label: 'Sensores',
        sublabel: 'Olhos / Entrada',
        roleTitle: 'Sensores de Campo (24 Vcc)',
        description: 'Detectam caixas e peças na esteira (indutivos, capacitivos, fotoelétricos) e enviam sinal ao CLP.',
        accentColor: 'emerald',
        xPct: 28,
        yPct: 24,
        wPct: 21,
        hPct: 52,
      },
      {
        id: 'area-plc',
        label: 'CLP',
        sublabel: 'Cérebro / Lógica',
        roleTitle: 'CLP & Lógica Ladder',
        description: 'Lê os sensores, executa o programa lógico (E, OU, temporizadores, contadores) e comanda as saídas.',
        accentColor: 'violet',
        xPct: 52,
        yPct: 18,
        wPct: 21,
        hPct: 58,
      },
      {
        id: 'area-vfd',
        label: 'Inversor (VFD)',
        sublabel: 'Velocidade do Motor',
        roleTitle: 'Inversor de Frequência',
        description: 'Controla aceleração, desaceleração, sentido de giro e velocidade (Hz / RPM) da esteira.',
        accentColor: 'amber',
        xPct: 76,
        yPct: 24,
        wPct: 20,
        hPct: 52,
      },
    ],
  },
};
