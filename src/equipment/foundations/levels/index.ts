import type { FoundationLevelDefinition } from '../types';
import { f00OQueETensao } from './f00-o-que-e-tensao';
import { f01OQueECorrente } from './f01-o-que-e-corrente';
import { f02OQueEResistencia } from './f02-o-que-e-resistencia';
import { f03LeiDeOhmVisual } from './f03-lei-de-ohm-visual';
import { f04CaVsCc } from './f04-ca-vs-cc';
import { f05PotenciaEConsumo } from './f05-potencia-e-consumo';
import { f06AbertoFechadoCurto } from './f06-aberto-fechado-curto';
import { f07FaseNeutroTerra } from './f07-fase-neutro-terra';
import { f08MonofasicoVsTrifasico } from './f08-monofasico-vs-trifasico';
import { f09CoresCabosIec } from './f09-cores-cabos-iec';
import { f10ChoqueEletrico } from './f10-choque-eletrico';
import { f11RegrasNr10Loto } from './f11-regras-nr10-loto';
import { f12QualFerramentaUsar } from './f12-qual-ferramenta-usar';
import { f13PontasDeProva } from './f13-pontas-de-prova';
import { f14CorrenteAlicate } from './f14-corrente-alicate';
import { f15ContinuidadeDesligado } from './f15-continuidade-desligado';
import { f16EscalaCerta } from './f16-escala-certa';
import { f17LendoPlacaMotor } from './f17-lendo-placa-motor';
import { f18NaVsNf } from './f18-na-vs-nf';
import { f19SerieEOuParalelo } from './f19-serie-e-ou-paralelo';
import { f20SimbolosBasicos } from './f20-simbolos-basicos';
import { f21PrefixosIec } from './f21-prefixos-iec';
import { f22ForcaVsComando } from './f22-forca-vs-comando';
import { f23VisaoGeralFabrica } from './f23-visao-geral-fabrica';

export const FOUNDATION_MODULE_TITLES: Readonly<Record<number, string>> = {
  1: 'Bloco 1 — Eletricidade Sem Mistério',
  2: 'Bloco 2 — Rede, Fios, Cores e Segurança',
  3: 'Bloco 3 — Ferramentas e Medições',
  4: 'Bloco 4 — Linguagem do Chão de Fábrica',
};

export const FOUNDATION_LEVELS: readonly FoundationLevelDefinition[] = [
  f00OQueETensao,
  f01OQueECorrente,
  f02OQueEResistencia,
  f03LeiDeOhmVisual,
  f04CaVsCc,
  f05PotenciaEConsumo,
  f06AbertoFechadoCurto,
  f07FaseNeutroTerra,
  f08MonofasicoVsTrifasico,
  f09CoresCabosIec,
  f10ChoqueEletrico,
  f11RegrasNr10Loto,
  f12QualFerramentaUsar,
  f13PontasDeProva,
  f14CorrenteAlicate,
  f15ContinuidadeDesligado,
  f16EscalaCerta,
  f17LendoPlacaMotor,
  f18NaVsNf,
  f19SerieEOuParalelo,
  f20SimbolosBasicos,
  f21PrefixosIec,
  f22ForcaVsComando,
  f23VisaoGeralFabrica,
];

export function getFoundationLevelById(id: string): FoundationLevelDefinition {
  return FOUNDATION_LEVELS.find((lvl) => lvl.id === id) ?? FOUNDATION_LEVELS[0];
}

export function getNextFoundationLevel(currentId: string): FoundationLevelDefinition | null {
  const index = FOUNDATION_LEVELS.findIndex((lvl) => lvl.id === currentId);
  if (index === -1 || index >= FOUNDATION_LEVELS.length - 1) {
    return null;
  }
  return FOUNDATION_LEVELS[index + 1];
}
