import { l00CircuitoZero } from './l00-circuito-zero';
import { l01PrimeiroCircuito } from './l01-primeiro-circuito';
import { l02TerraProtecao } from './l02-terra-protecao';
import { l03SerieParaleloLampadas } from './l03-serie-paralelo-lampadas';
import { l04BotoeiraNa } from './l04-botoeira-na';
import { l05BotoeiraNf } from './l05-botoeira-nf';
import { l06BotoeirasSerie } from './l06-botoeiras-serie';
import { l07BotoeirasParalelo } from './l07-botoeiras-paralelo';
import { l08MultimetroVac } from './l08-multimetro-vac';
import { l09MultimetroCont } from './l09-multimetro-cont';
import { l10PrimeiraBobina } from './l10-primeira-bobina';
import { l11ContatoAuxiliar } from './l11-contato-auxiliar';
import { l04PartidaDiretaSelo } from './l04-partida-direta-selo';
import { m2Emergencia } from './m2-emergencia';
import { m2SeletoraManual } from './m2-seletora-manual';
import { l05ReversaoIntertravamento } from './l05-reversao-intertravamento';
import { m3ReversaoBotoeiras } from './m3-reversao-botoeiras';
import { m3TemporizadorOnDelay } from './m3-temporizador-ondelay';
import { m3PartidaSequencial } from './m3-partida-sequencial';
import { m3CicloTemporizado } from './m3-ciclo-temporizado';
import { m3EstrelaTriangulo } from './m3-estrela-triangulo';
import { l06PlantaoSeloAberto } from './l06-plantao-selo-aberto';
import { m4PlantaoBobinaAberta } from './m4-plantao-bobina-aberta';
import { m4PlantaoTermicoDesarmado } from './m4-plantao-termico-desarmado';
import { m4PlantaoFaltaDeFase } from './m4-plantao-falta-de-fase';
import { m4PlantaoContatoSoldado } from './m4-plantao-contato-soldado';
import { m4PlantaoNeutroAberto } from './m4-plantao-neutro-aberto';
import { m4PlantaoReversaoCurto } from './m4-plantao-reversao-curto';
import { m4PlantaoCego } from './m4-plantao-cego';
import type { LevelDefinition, LevelModule } from './types';

export const INDUSTRIAL_LEVELS: readonly LevelDefinition[] = [
  // Módulo 1 — Fundamentos (Bloco A: Energia, Proteção e Cores)
  l00CircuitoZero,
  l01PrimeiroCircuito,
  l02TerraProtecao,
  l03SerieParaleloLampadas,
  // Módulo 1 — Fundamentos (Bloco B: Botoeiras e Lógica Física)
  l04BotoeiraNa,
  l05BotoeiraNf,
  l06BotoeirasSerie,
  l07BotoeirasParalelo,
  // Módulo 1 — Fundamentos (Bloco C: Multímetro e Primeiro Contator)
  l08MultimetroVac,
  l09MultimetroCont,
  l10PrimeiraBobina,
  l11ContatoAuxiliar,
  // Módulo 2 — Partida Direta
  l04PartidaDiretaSelo,
  m2Emergencia,
  m2SeletoraManual,
  // Módulo 3 — Reversão
  l05ReversaoIntertravamento,
  m3ReversaoBotoeiras,
  m3TemporizadorOnDelay,
  m3PartidaSequencial,
  m3CicloTemporizado,
  m3EstrelaTriangulo,
  // Módulo 4 — Manutenção
  l06PlantaoSeloAberto,
  m4PlantaoBobinaAberta,
  m4PlantaoTermicoDesarmado,
  m4PlantaoFaltaDeFase,
  m4PlantaoContatoSoldado,
  m4PlantaoNeutroAberto,
  m4PlantaoReversaoCurto,
  m4PlantaoCego,
];

export const MODULE_TITLES: Record<LevelModule, string> = {
  1: 'Módulo 1 — Fundamentos',
  2: 'Módulo 2 — Partida Direta',
  3: 'Módulo 3 — Reversão',
  4: 'Módulo 4 — Manutenção',
};

export function getIndustrialLevelById(id: string): LevelDefinition {
  return INDUSTRIAL_LEVELS.find((level) => level.id === id) ?? INDUSTRIAL_LEVELS[0];
}

export function getNextIndustrialLevel(currentId: string): LevelDefinition | null {
  const index = INDUSTRIAL_LEVELS.findIndex((level) => level.id === currentId);
  if (index === -1 || index >= INDUSTRIAL_LEVELS.length - 1) {
    return null;
  }
  return INDUSTRIAL_LEVELS[index + 1];
}

export * from './types';
