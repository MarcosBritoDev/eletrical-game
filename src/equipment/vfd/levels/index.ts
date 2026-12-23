import type { VfdLevelDefinition } from '../types';
import { VFD_MODULE_TITLES } from './helpers';
import { v00OQueEVfd } from './v00-o-que-e-vfd';
import { v01HzERpm } from './v01-hz-e-rpm';
import { v02SentidoDeGiro } from './v02-sentido-de-giro';
import { v03RampaVisual } from './v03-rampa-visual';
import { v04NavegandoParametros } from './v04-navegando-parametros';
import { v05PlacaDoMotor } from './v05-placa-do-motor';
import { v06RampaAceleracao } from './v06-rampa-aceleracao';
import { v07RampaDesaceleracao } from './v07-rampa-desaceleracao';
import { v08FreqMinMax } from './v08-freq-min-max';
import { v09LocalVsRemoto } from './v09-local-vs-remoto';
import { v10PrimeiraDi } from './v10-primeira-di';
import { v11Di2Reversao } from './v11-di2-reversao';
import { v12FuncaoJog } from './v12-funcao-jog';
import { v13Potenciometro010V } from './v13-potenciometro-0-10v';
import { v14Sinal420Ma } from './v14-sinal-4-20ma';
import { v15Multispeed2 } from './v15-multispeed-2';
import { v16Multispeed4 } from './v16-multispeed-4';
import { v17SaidaReleRl1 } from './v17-saida-rele-rl1';
import { v18FrenagemInercia } from './v18-frenagem-inercia';
import { v19Sobrevelocidade } from './v19-sobrevelocidade';
import { v20EscalaProcesso } from './v20-escala-processo';
import { v21ResetRemoto } from './v21-reset-remoto';
import { v22IntegracaoClp } from './v22-integracao-clp';
import { v23PartidaBombaCompleta } from './v23-partida-bomba-completa';
import { v24Os701OcRampa } from './v24-os701-oc-rampa';
import { v25Os702OvFrenagem } from './v25-os702-ov-frenagem';
import { v26Os703OlCorrente } from './v26-os703-ol-corrente';
import { v27Os704UvRede } from './v27-os704-uv-rede';
import { v28Os705OhAquecimento } from './v28-os705-oh-aquecimento';
import { v29Os706PfFaltaFase } from './v29-os706-pf-falta-fase';
import { v30Os707GfFugaTerra } from './v30-os707-gf-fuga-terra';
import { v31Os708PlantaoCego } from './v31-os708-plantao-cego';

export { VFD_MODULE_TITLES };

export const VFD_LEVELS: readonly VfdLevelDefinition[] = [
  v00OQueEVfd,
  v01HzERpm,
  v02SentidoDeGiro,
  v03RampaVisual,
  v04NavegandoParametros,
  v05PlacaDoMotor,
  v06RampaAceleracao,
  v07RampaDesaceleracao,
  v08FreqMinMax,
  v09LocalVsRemoto,
  v10PrimeiraDi,
  v11Di2Reversao,
  v12FuncaoJog,
  v13Potenciometro010V,
  v14Sinal420Ma,
  v15Multispeed2,
  v16Multispeed4,
  v17SaidaReleRl1,
  v18FrenagemInercia,
  v19Sobrevelocidade,
  v20EscalaProcesso,
  v21ResetRemoto,
  v22IntegracaoClp,
  v23PartidaBombaCompleta,
  v24Os701OcRampa,
  v25Os702OvFrenagem,
  v26Os703OlCorrente,
  v27Os704UvRede,
  v28Os705OhAquecimento,
  v29Os706PfFaltaFase,
  v30Os707GfFugaTerra,
  v31Os708PlantaoCego,
];

export function getVfdLevelById(id: string): VfdLevelDefinition {
  return VFD_LEVELS.find((lvl) => lvl.id === id) ?? VFD_LEVELS[0];
}

export function getNextVfdLevel(currentId: string): VfdLevelDefinition | null {
  const index = VFD_LEVELS.findIndex((lvl) => lvl.id === currentId);
  if (index === -1 || index >= VFD_LEVELS.length - 1) {
    return null;
  }
  return VFD_LEVELS[index + 1];
}
