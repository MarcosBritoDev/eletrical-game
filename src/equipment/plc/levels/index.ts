import type { PlcLevelDefinition, PlcModule } from '../types';
import { p00OQueEClp } from './p00-o-que-e-clp';
import { p01EntradasESaidas } from './p01-entradas-e-saidas';
import { p02RunVsStop } from './p02-run-vs-stop';
import { p03ContatoNaNfLadder } from './p03-contato-na-nf-ladder';
import { p04CicloScan } from './p04-ciclo-scan';
import { p05MapaDeEnderecos } from './p05-mapa-de-enderecos';
import { p06PrimeiraLinha } from './p06-primeira-linha';
import { p07LogicaAnd } from './p07-logica-and';
import { p08LogicaOr } from './p08-logica-or';
import { p09SeloLadder } from './p09-selo-ladder';
import { p10SetReset } from './p10-set-reset';
import { p11PrioridadeSetReset } from './p11-prioridade-set-reset';
import { p12FlagInterna } from './p12-flag-interna';
import { p13DeteccaoBorda } from './p13-deteccao-borda';
import { p14FlipFlop } from './p14-flip-flop';
import { p15ReversaoLadder } from './p15-reversao-ladder';
import { p16PrioridadeParada } from './p16-prioridade-parada';
import { p17TemporizadorTon } from './p17-temporizador-ton';
import { p18TemporizadorTof } from './p18-temporizador-tof';
import { p19TemporizadorTp } from './p19-temporizador-tp';
import { p20ClockPiscaPisca } from './p20-clock-pisca-pisca';
import { p21PartidaSequencialClp } from './p21-partida-sequencial-clp';
import { p22ContadorCtu } from './p22-contador-ctu';
import { p23CtudEComparadores } from './p23-ctud-e-comparadores';
import { p24Os601EntradaMorta } from './p24-os601-entrada-morta';
import { p25Os602SaidaMorta } from './p25-os602-saida-morta';
import { p26Os603EnderecoErrado } from './p26-os603-endereco-errado';
import { p27Os604BitForcado } from './p27-os604-bit-forcado';
import { p28Os605DuplaBobina } from './p28-os605-dupla-bobina';
import { p29Os606NfInvertido } from './p29-os606-nf-invertido';
import { p30Os607PtZerado } from './p30-os607-pt-zerado';
import { p31Os608PlantaoCego } from './p31-os608-plantao-cego';

export const PLC_LEVELS: readonly PlcLevelDefinition[] = [
  // Módulo 0 — O que é um CLP (order 0..5)
  p00OQueEClp,
  p01EntradasESaidas,
  p02RunVsStop,
  p03ContatoNaNfLadder,
  p04CicloScan,
  p05MapaDeEnderecos,
  // Módulo 1 — Lógica Básica em Ladder (order 6..9)
  p06PrimeiraLinha,
  p07LogicaAnd,
  p08LogicaOr,
  p09SeloLadder,
  // Módulo 2 — Memórias, Bordas e Intertravamento (order 10..16)
  p10SetReset,
  p11PrioridadeSetReset,
  p12FlagInterna,
  p13DeteccaoBorda,
  p14FlipFlop,
  p15ReversaoLadder,
  p16PrioridadeParada,
  // Módulo 3 — Temporizadores, Contadores e Comparadores (order 17..23)
  p17TemporizadorTon,
  p18TemporizadorTof,
  p19TemporizadorTp,
  p20ClockPiscaPisca,
  p21PartidaSequencialClp,
  p22ContadorCtu,
  p23CtudEComparadores,
  // Módulo 4 — Manutenção Online / Plantão (order 24..31)
  p24Os601EntradaMorta,
  p25Os602SaidaMorta,
  p26Os603EnderecoErrado,
  p27Os604BitForcado,
  p28Os605DuplaBobina,
  p29Os606NfInvertido,
  p30Os607PtZerado,
  p31Os608PlantaoCego,
];

export const PLC_MODULE_TITLES: Record<PlcModule, string> = {
  0: 'Módulo 0 — O que é um CLP',
  1: 'Módulo 1 — Lógica Básica em Ladder',
  2: 'Módulo 2 — Memórias, Bordas e Intertravamento',
  3: 'Módulo 3 — Temporizadores, Contadores e Comparadores',
  4: 'Módulo 4 — Manutenção Online / Plantão',
};

export function getPlcLevelById(id: string): PlcLevelDefinition {
  return PLC_LEVELS.find((level) => level.id === id) ?? PLC_LEVELS[0];
}

export function getNextPlcLevel(currentId: string): PlcLevelDefinition | null {
  const index = PLC_LEVELS.findIndex((level) => level.id === currentId);
  if (index === -1 || index >= PLC_LEVELS.length - 1) {
    return null;
  }
  return PLC_LEVELS[index + 1];
}
