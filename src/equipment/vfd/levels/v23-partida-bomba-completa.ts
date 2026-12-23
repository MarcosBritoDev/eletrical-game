import { createVfdLevel } from './helpers';

export const v23PartidaBombaCompleta = createVfdLevel({
  id: 'v23-partida-bomba-completa',
  module: 3,
  order: 23,
  title: 'Comissionamento Completo',
  difficulty: 'AVANCADO',
  briefing: 'Comissione a bomba do zero: P400=380V, P401=8.5A, P402=60Hz, P100=5s, P101=6s, P133=20Hz, P134=60Hz, P220=REMOTE_DI, P221=AI1_0_10V.',
  conceptSummary: 'Um comissionamento seguro combina dados de placa, rampas, limites de processo e fonte de comando/referência.',
  initialParams: {
    P400: 220,
    P401: 4.0,
    P402: 50,
    P100: 1.5,
    P101: 1.5,
    P133: 0,
    P134: 50,
    P220: 'LOCAL_IHM',
    P221: 'IHM_KEYS',
  },
  options: {
    allowParamsEdit: true,
    showControlTerminals: true,
    showAi1: true,
    di1Label: 'DI1 — Comando Remoto',
    ai1Label: 'AI1 — Referência 0–10V',
  },
  winCondition: (s) => {
    const checks = [
      s.params.P400 === 380,
      Math.abs(s.params.P401 - 8.5) < 0.05,
      s.params.P402 === 60,
      s.params.P100 === 5.0,
      s.params.P101 === 6.0,
      s.params.P133 === 20,
      s.params.P134 === 60,
      s.params.P220 === 'REMOTE_DI',
      s.params.P221 === 'AI1_0_10V',
    ];
    const done = checks.filter(Boolean).length;
    if (done === checks.length) {
      return { won: true, progress: 1, message: 'Comissionamento completo finalizado!' };
    }
    return {
      won: false,
      progress: done / checks.length,
      message: `Parâmetros corretos: ${done}/${checks.length}.`,
    };
  },
  maxScore: 1800,
  parTimeSec: 180,
});
