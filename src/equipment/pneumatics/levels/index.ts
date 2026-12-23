import type { PneumaticsLevelDefinition } from '../types';
import { PNEUMATICS_MODULE_TITLES } from './helpers';
import { pn00ArEPressao } from './pn00-ar-e-pressao';
import { pn01SimplesAcao } from './pn01-simples-acao';
import { pn02DuplaAcao } from './pn02-dupla-acao';
import { pn03VelocidadeFluxo } from './pn03-velocidade-fluxo';
import { pn04Solenoide32 } from './pn04-solenoide-3-2';
import { pn05_52SimplesSolenoide } from './pn05-5-2-simples-solenoide';
import { pn06_52DuploSolenoide } from './pn06-5-2-duplo-solenoide';
import { pn07ComandoBimanualBasico } from './pn07-comando-bimanual-basico';
import { pn08SensorMagnetico } from './pn08-sensor-magnetico';
import { pn09SeloAvanco } from './pn09-selo-avanco';
import { pn10RetornoAutomatico } from './pn10-retorno-automatico';
import { pn11CicloContinuo } from './pn11-ciclo-continuo';
import { pn12DuasEstacoesSequencial } from './pn12-duas-estacoes-sequencial';
import { pn13SequenciaClassicaAB } from './pn13-sequencia-classica-a-b';
import { pn14RegulagemEntradaVsSaida } from './pn14-regulagem-entrada-vs-saida';
import { pn15OverrideManual } from './pn15-override-manual';
import { pn16PressaoMinimaOperacao } from './pn16-pressao-minima-operacao';
import { pn17IntegracaoClpValvula } from './pn17-integracao-clp-valvula';
import { pn18Os901SemPressao } from './pn18-os901-sem-pressao';
import { pn19Os902SolenoideQueimada } from './pn19-os902-solenoide-queimada';
import { pn20Os903ValvulaTravada } from './pn20-os903-valvula-travada';
import { pn21Os904MangueiraSolta } from './pn21-os904-mangueira-solta';
import { pn22Os905SensorMorto } from './pn22-os905-sensor-morto';
import { pn23Os906PlantaoCego } from './pn23-os906-plantao-cego';

export { PNEUMATICS_MODULE_TITLES };

export const PNEUMATICS_LEVELS: readonly PneumaticsLevelDefinition[] = [
  pn00ArEPressao,
  pn01SimplesAcao,
  pn02DuplaAcao,
  pn03VelocidadeFluxo,
  pn04Solenoide32,
  pn05_52SimplesSolenoide,
  pn06_52DuploSolenoide,
  pn07ComandoBimanualBasico,
  pn08SensorMagnetico,
  pn09SeloAvanco,
  pn10RetornoAutomatico,
  pn11CicloContinuo,
  pn12DuasEstacoesSequencial,
  pn13SequenciaClassicaAB,
  pn14RegulagemEntradaVsSaida,
  pn15OverrideManual,
  pn16PressaoMinimaOperacao,
  pn17IntegracaoClpValvula,
  pn18Os901SemPressao,
  pn19Os902SolenoideQueimada,
  pn20Os903ValvulaTravada,
  pn21Os904MangueiraSolta,
  pn22Os905SensorMorto,
  pn23Os906PlantaoCego,
];

export function getPneumaticsLevelById(id: string): PneumaticsLevelDefinition {
  return PNEUMATICS_LEVELS.find((lvl) => lvl.id === id) ?? PNEUMATICS_LEVELS[0];
}

export function getNextPneumaticsLevel(currentId: string): PneumaticsLevelDefinition | null {
  const index = PNEUMATICS_LEVELS.findIndex((lvl) => lvl.id === currentId);
  if (index === -1 || index >= PNEUMATICS_LEVELS.length - 1) {
    return null;
  }
  return PNEUMATICS_LEVELS[index + 1];
}
