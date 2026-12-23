import type { PidLevelDefinition } from '../types';
import { ip00DigitalVsAnalogico } from './ip00-digital-vs-analogico';
import { ip01PorQue4A20ma } from './ip01-por-que-4-a-20ma';
import { ip02MalhaAbertaVsFechada } from './ip02-malha-aberta-vs-fechada';
import { ip03LendoSpPvMv } from './ip03-lendo-sp-pv-mv';
import { ip04Escala420ma } from './ip04-escala-4-20ma';
import { ip05Sinal010v } from './ip05-sinal-0-10v';
import { ip06LrvUrvSpan } from './ip06-lrv-urv-span';
import { ip07Pt100Temperatura } from './ip07-pt100-temperatura';
import { ip08TermoparK } from './ip08-termopar-k';
import { ip09AcaoProporcionalP } from './ip09-acao-proporcional-p';
import { ip10AcaoIntegralI } from './ip10-acao-integral-i';
import { ip11AcaoDerivativaD } from './ip11-acao-derivativa-d';
import { ip12AcaoDiretaVsReversa } from './ip12-acao-direta-vs-reversa';
import { ip13SintoniaTanqueNivel } from './ip13-sintonia-tanque-nivel';
import { ip14SimulandoMaCalibrador } from './ip14-simulando-ma-calibrador';
import { ip15Pt1002Vs3Fios } from './ip15-pt100-2-vs-3-fios';
import { ip16TransferenciaBumpless } from './ip16-transferencia-bumpless';
import { ip17SintoniaFornoCompleto } from './ip17-sintonia-forno-completo';
import { ip18Os1201LoopAberto } from './ip18-os1201-loop-aberto';
import { ip19Os1202EscalaErrada } from './ip19-os1202-escala-errada';
import { ip20Os1203AcaoInvertida } from './ip20-os1203-acao-invertida';
import { ip21Os1204PidOscilando } from './ip21-os1204-pid-oscilando';
import { ip22Os1205Pt100FioSolto } from './ip22-os1205-pt100-fio-solto';
import { ip23Os1206PlantaoCego } from './ip23-os1206-plantao-cego';

export const PID_MODULE_TITLES: Readonly<Record<number, string>> = {
  0: 'Módulo 0 — O que é Analógico e PID (Do Zero)',
  1: 'Módulo 1 — Sinais Analógicos na Prática',
  2: 'Módulo 2 — Dominando o Controlador PID',
  3: 'Módulo 3 — Comissionamento e Teste de Loop',
  4: 'Módulo 4 — Manutenção de Instrumentação & PID / Plantão',
};

export const PID_LEVELS: readonly PidLevelDefinition[] = [
  ip00DigitalVsAnalogico,
  ip01PorQue4A20ma,
  ip02MalhaAbertaVsFechada,
  ip03LendoSpPvMv,
  ip04Escala420ma,
  ip05Sinal010v,
  ip06LrvUrvSpan,
  ip07Pt100Temperatura,
  ip08TermoparK,
  ip09AcaoProporcionalP,
  ip10AcaoIntegralI,
  ip11AcaoDerivativaD,
  ip12AcaoDiretaVsReversa,
  ip13SintoniaTanqueNivel,
  ip14SimulandoMaCalibrador,
  ip15Pt1002Vs3Fios,
  ip16TransferenciaBumpless,
  ip17SintoniaFornoCompleto,
  ip18Os1201LoopAberto,
  ip19Os1202EscalaErrada,
  ip20Os1203AcaoInvertida,
  ip21Os1204PidOscilando,
  ip22Os1205Pt100FioSolto,
  ip23Os1206PlantaoCego,
];

export function getPidLevelById(levelId: string): PidLevelDefinition {
  return PID_LEVELS.find((lvl) => lvl.id === levelId) ?? PID_LEVELS[0];
}

export function getNextPidLevel(currentLevelId: string): PidLevelDefinition | null {
  const idx = PID_LEVELS.findIndex((lvl) => lvl.id === currentLevelId);
  if (idx === -1 || idx >= PID_LEVELS.length - 1) return null;
  return PID_LEVELS[idx + 1];
}
