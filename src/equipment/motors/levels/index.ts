import type { MotorLevelDefinition } from '../types';
import { MOTORS_MODULE_TITLES } from './helpers';
import { m00ConhecendoOMotor } from './m00-conhecendo-o-motor';
import { m01LendoAPlaca } from './m01-lendo-a-placa';
import { m02EstrelaVsTrianguloVisual } from './m02-estrela-vs-triangulo-visual';
import { m03IdentificandoPares } from './m03-identificando-pares';
import { m04FechamentoEstrela380 } from './m04-fechamento-estrela-380';
import { m05FechamentoTriangulo220 } from './m05-fechamento-triangulo-220';
import { m06ErroTrianguloEm380 } from './m06-erro-triangulo-em-380';
import { m07InversaoSentidoMotor } from './m07-inversao-sentido-motor';
import { m08AterramentoCarcaca } from './m08-aterramento-carcaca';
import { m09Entendendo12Pontas } from './m09-entendendo-12-pontas';
import { m10_12pDuploTriangulo220 } from './m10-12p-duplo-triangulo-220';
import { m11_12pDuploEstrela380 } from './m11-12p-duplo-estrela-380';
import { m12_12pTrianguloSerie440 } from './m12-12p-triangulo-serie-440';
import { m13_12pEstrelaSerie760 } from './m13-12p-estrela-serie-760';
import { m14UsandoMegometroSeguranca } from './m14-usando-megometro-seguranca';
import { m15IsolacaoBobinaCarcaca } from './m15-isolacao-bobina-carcaca';
import { m16IsolacaoEntreBobinas } from './m16-isolacao-entre-bobinas';
import { m17EquilibrioOhmico } from './m17-equilibrio-ohmico';
import { m18Os801MotorUmido } from './m18-os801-motor-umido';
import { m19Os802CurtoCarcaca } from './m19-os802-curto-carcaca';
import { m20Os803BobinaAberta } from './m20-os803-bobina-aberta';
import { m21Os804EspirasEmCurto } from './m21-os804-espiras-em-curto';
import { m22Os805FechamentoErrado } from './m22-os805-fechamento-errado';
import { m23Os806PlantaoCego } from './m23-os806-plantao-cego';

export { MOTORS_MODULE_TITLES };

export const MOTORS_LEVELS: readonly MotorLevelDefinition[] = [
  m00ConhecendoOMotor,
  m01LendoAPlaca,
  m02EstrelaVsTrianguloVisual,
  m03IdentificandoPares,
  m04FechamentoEstrela380,
  m05FechamentoTriangulo220,
  m06ErroTrianguloEm380,
  m07InversaoSentidoMotor,
  m08AterramentoCarcaca,
  m09Entendendo12Pontas,
  m10_12pDuploTriangulo220,
  m11_12pDuploEstrela380,
  m12_12pTrianguloSerie440,
  m13_12pEstrelaSerie760,
  m14UsandoMegometroSeguranca,
  m15IsolacaoBobinaCarcaca,
  m16IsolacaoEntreBobinas,
  m17EquilibrioOhmico,
  m18Os801MotorUmido,
  m19Os802CurtoCarcaca,
  m20Os803BobinaAberta,
  m21Os804EspirasEmCurto,
  m22Os805FechamentoErrado,
  m23Os806PlantaoCego,
];

export function getMotorsLevelById(id: string): MotorLevelDefinition {
  return MOTORS_LEVELS.find((lvl) => lvl.id === id) ?? MOTORS_LEVELS[0];
}

export function getNextMotorsLevel(currentId: string): MotorLevelDefinition | null {
  const index = MOTORS_LEVELS.findIndex((lvl) => lvl.id === currentId);
  if (index === -1 || index >= MOTORS_LEVELS.length - 1) {
    return null;
  }
  return MOTORS_LEVELS[index + 1];
}
