import { createVfdLevel } from './helpers';

export const v28Os705OhAquecimento = createVfdLevel({
  id: 'v28-os705-oh-aquecimento',
  module: 4,
  order: 28,
  orderNumber: 'OS #705',
  title: 'Falha OH (Sobretemperatura)',
  difficulty: 'AVANCADO',
  briefing: 'OS #705: Filtro obstruído causou falha OH. Acione a limpeza/resfriamento, aguarde a temperatura cair abaixo de 75°C e resete.',
  conceptSummary: 'Sobretemperatura (OH) protege os IGBTs do inversor contra queima por falta de ventilação no painel.',
  initialParams: { P001: 60, P100: 3.0, P220: 'LOCAL_IHM', P221: 'IHM_KEYS' },
  initialEnv: { coolingBlocked: true },
  initialMotorTempC: 92,
  initialFault: 'OH',
  options: {
    allowParamsEdit: false,
    showControlTerminals: false,
    showMaintenanceActions: true,
  },
  winCondition: (s) => {
    const cooled = !s.env.coolingBlocked && s.motorTempC <= 75;
    if (cooled && s.activeFault === null) {
      return { won: true, progress: 1, message: 'OS #705 encerrada: resfriamento normalizado!' };
    }
    return {
      won: false,
      progress: (!s.env.coolingBlocked ? 0.45 : 0) + (cooled ? 0.25 : 0) + (s.activeFault === null ? 0.3 : 0),
      message: s.env.coolingBlocked
        ? 'Execute a manutenção de resfriamento.'
        : s.motorTempC > 75
          ? `Aguarde esfriar (${s.motorTempC.toFixed(0)}°C → ≤75°C).`
          : 'Pressione RESET na IHM.',
    };
  },
  maxScore: 1800,
  parTimeSec: 150,
});
