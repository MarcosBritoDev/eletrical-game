import {
  EQUIPMENT_TRACKS,
  type EquipmentId,
  type EquipmentTrack,
  type TrackLevelSummary,
} from '../../equipment/registry';
import type { PlantaoDifficulty, PlantaoPriority, PlantaoTicket, PlantaoTrackOption } from './types';

const MAINTENANCE_LEVEL_ID_PATTERN = /(^|[-_])(os\d*|plantao)([-_]|$)/i;
const MAINTENANCE_TITLE_PATTERN = /(plantão|plantao|\bo\.?s\.?\b|diagnóstico|diagnostico|cego)/i;
const MAINTENANCE_EXCLUDED_TRACKS: ReadonlySet<string> = new Set(['foundations']);

const EQUIPMENT_SHORT_LABELS: Readonly<Record<string, string>> = {
  panel: 'Painel',
  sensors: 'Sensores',
  plc: 'CLP',
  vfd: 'Inversor (VFD)',
  motors: 'Motores',
  pneumatics: 'Pneumática',
  safety: 'NR-12',
  'hmi-networks': 'IHM & Redes',
  'instrumentation-pid': 'Instr. & PID',
};

const AREAS_BY_EQUIPMENT: Readonly<Record<string, readonly string[]>> = {
  panel: ['Painel Principal', 'QGBT Setor B', 'Esteira Principal', 'Casa de Bombas'],
  sensors: ['Linha de Envase', 'Esteira de Triagem', 'Portal de Entrada', 'Mesa Indexadora'],
  plc: ['Painel CLP-01', 'Célula Robotizada', 'Paletizadora', 'Linha de Montagem'],
  vfd: ['Casa de Bombas', 'Ventilador Exaustor', 'Esteira de Carga', 'Misturador 02'],
  motors: ['Casa de Bombas', 'Compressor 01', 'Exaustor da Caldeira', 'Moinho de Rolos'],
  pneumatics: ['Prensa Pneumática', 'Estação de Travamento', 'Desviador de Caixas', 'Linha de Envase'],
  safety: ['Prensa Hidráulica', 'Portão da Célula 03', 'Zona de Corte', 'Paletizadora'],
  'hmi-networks': ['Sala de Controle', 'Rack de Redes', 'Linha de Envase', 'Estação Remota 02'],
  'instrumentation-pid': ['Forno 02', 'Trocador de Calor', 'Tanque de Mistura', 'Caldeira Auxiliar'],
};

const CALLERS: readonly string[] = [
  'Op. Marcos · Turno B',
  'Líder Ana · Linha 02',
  'Op. Ricardo · Envase',
  'Téc. Camila · Ronda',
  'Supervisão · Sala 01',
  'Op. Douglas · Turno A',
  'Líder Fábio · Expedição',
  'Op. Patrícia · Utilidades',
];

const SAFETY_TAG_BY_EQUIPMENT: Readonly<Record<string, string>> = {
  panel: 'LOTO Recomendado',
  sensors: 'Circuito 24 Vcc',
  plc: 'Atenção: Máquina Online',
  vfd: 'Barramento CC Energizado',
  motors: 'Risco de Queima / Isolação',
  pneumatics: 'Pressurizado (Desenergizar Ar)',
  safety: 'Bloqueio NR-12 Ativo',
  'hmi-networks': 'Comunicação de Linha',
  'instrumentation-pid': 'Processo Sob Controle',
};

const PROCEDURAL_HINT_BY_EQUIPMENT: Readonly<Record<string, string>> = {
  panel:
    'Meça primeiro a alimentação em VAC com o circuito energizado; se precisar medir continuidade, desligue o disjuntor antes.',
  sensors:
    'Confirme alimentação 24 Vcc e 0 V nos bornes do sensor, observe o LED de status e valide a lógica PNP/NPN com a entrada.',
  plc:
    'Compare o sinal físico de campo com o status da tabela de I/O e inspecione cada degrau do Ladder antes de forçar ou alterar.',
  vfd:
    'Leia o código de falha no display, revise parâmetros do motor/rampas e confira condições de entrada e rede antes de dar reset.',
  motors:
    'Execute medições de resistência ôhmica equilibrada e isolação com megômetro antes de liberar o fechamento da caixa de ligação.',
  pneumatics:
    'Comece conferindo a pressão no conjunto FRL e siga o fluxo: comando 24 Vcc → solenoide → válvula → mangueira → cilindro.',
  safety:
    'Avalie ambos os canais de segurança, o loop de retorno (EDM) e o estado de rearme — nunca faça bypass de segurança.',
  'hmi-networks':
    'Cheque primeiro a camada física (cabos, link, terminação) e depois valide endereçamento IP/ID e vínculo das tags.',
  'instrumentation-pid':
    'Verifique a integridade do sinal elétrico (mA/V ou sensor), confira a escala LRV/URV e observe a resposta da saída à perturbação.',
};

const GENERIC_SYMPTOMS_BY_EQUIPMENT: Readonly<Record<string, readonly string[]>> = {
  panel: [
    'Operador relata que o conjunto parou de responder ao comando de partida e pede inspeção no quadro.',
    'Ao acionar o botão de partida, o comportamento do painel foge do normal. Verifique com segurança.',
    'Equipamento não mantém operação estável após tentativa de partida no turno atual.',
  ],
  sensors: [
    'A estação não está detectando a passagem de peças na linha conforme esperado pelo operador.',
    'Sinalização de campo inconsistente no ponto de detecção. Realize inspeção elétrica no circuito 24 Vcc.',
    'Ciclo aguarda confirmação de presença de peça, mas a produção está parada.',
  ],
  plc: [
    'A máquina não executa o passo esperado da lógica automática mesmo com a produção liberada.',
    'Operador reporta que uma saída ou intertravamento do CLP não está respondendo corretamente.',
    'Ciclo travado no painel de automação. Analise I/O e lógica em operação.',
  ],
  vfd: [
    'O inversor desarmou ou não consegue manter o motor na rotação solicitada pela linha.',
    'Partida ou parada do conjunto acionado apresenta anormalidade no display do inversor.',
    'Operador relata alarme recorrente no acionamento durante tentativa de operação.',
  ],
  motors: [
    'Motor elétrico apresentou anomalia na tentativa de partida ou no teste de bancada.',
    'Equipe de campo solicitou avaliação elétrica completa da máquina girante antes da liberação.',
    'Conjunto motriz reprovado na ronda preventiva. Investigue a condição elétrica.',
  ],
  pneumatics: [
    'O atuador não está concluindo o avanço ou retorno do ciclo conforme solicitado.',
    'Estação pneumática parada com resposta lenta ou inexistente ao comando elétrico.',
    'Operador informa perda de movimento no cilindro durante a operação da linha.',
  ],
  safety: [
    'O circuito de segurança não permite armar a máquina após rearme do operador.',
    'Linha bloqueada pelo sistema NR-12 sem causa visual imediata na área.',
    'Rearme de segurança recusado pela estação. Verifique os canais e intertravamentos.',
  ],
  'hmi-networks': [
    'A tela de operação perdeu atualização ou está exibindo leituras divergentes do processo.',
    'Falha de comunicação entre supervisão e equipamento de campo reportada pela operação.',
    'Comandos ou variáveis da IHM não correspondem ao estado real da estação.',
  ],
  'instrumentation-pid': [
    'A variável de processo está fora do setpoint ou oscilando acima do limite aceitável.',
    'Leitura do instrumento no painel não acompanha o comportamento real do processo.',
    'Malha de controle entrou em instabilidade durante o turno. Realize diagnóstico.',
  ],
};

/**
 * Sintomas curtos em linguagem de chão de fábrica que NÃO revelam a causa raiz.
 */
const SYMPTOM_BY_LEVEL_ID: Readonly<Record<string, string>> = {
  // Panel (8)
  'l06-plantao-selo-aberto':
    'Motor só gira enquanto o operador mantém o dedo no botão de ligar; ao soltar, desarma.',
  'm4-plantao-bobina-aberta':
    'Botoeira verde é pressionada e o painel tem energia, mas o contator principal não atraca.',
  'm4-plantao-cego':
    'Máquina parou de repente durante a produção. Não há relato claro do defeito — investigue do zero.',
  'm4-plantao-contato-soldado':
    'Mesmo com o comando desligado, a carga permanece acionada ou apresenta comportamento inesperado.',
  'm4-plantao-falta-de-fase':
    'Motor ronca forte, não desenvolve torque normal e exige desligamento imediato.',
  'm4-plantao-neutro-aberto':
    'Há tensão no quadro, mas o circuito de comando não consegue acionar o contator.',
  'm4-plantao-reversao-curto':
    'Tentativa de inverter o sentido de giro gera falha imediata na proteção do painel.',
  'm4-plantao-termico-desarmado':
    'Comando não libera partida após pico de carga no turno anterior.',

  // Sensors (4)
  's14-os501-sensor-apagado':
    'Aproximamos a peça metálica na frente do sensor, mas nem o LED dele nem o sinal reagem.',
  's15-os502-pnp-vs-npn':
    'O LED do sensor acende ao detectar a peça, mas a entrada do painel nunca reconhece o pulso.',
  's16-os503-fim-de-curso-travado':
    'A esteira acha que o portão nunca voltou para a posição inicial mesmo com o atuador recuado.',
  's17-os504-fio-sinal-rompido':
    'O sensor parece normal e energizado na linha, porém o módulo de entrada não muda de estado.',

  // PLC (8)
  'p24-os601-entrada-morta':
    'Operador aperta o comando externo e o botão funciona, mas a máquina não inicia o ciclo automático.',
  'p25-os602-saida-morta':
    'O ciclo interno avança corretamente na lógica, mas o atuador de campo não recebe comando.',
  'p26-os603-endereco-errado':
    'Acionar o sensor da estação não dispara a etapa esperada; outro ponto parece responder no lugar.',
  'p27-os604-bit-forcado':
    'Uma condição permanece travada em estado fixo na linha mesmo desligando o elemento de campo.',
  'p28-os605-dupla-bobina':
    'O comando no Ladder parece certo em um trecho, mas a saída se comporta de forma contraditória.',
  'p29-os606-nf-invertido':
    'Com a máquina parada e tudo em repouso, a lógica reage de maneira oposta ao esperado.',
  'p30-os607-pt-zerado':
    'A etapa temporizada avança instantaneamente sem respeitar o intervalo necessário do processo.',
  'p31-os608-plantao-cego':
    'Linha inteira parou no meio do lote. A operação não soube informar o sintoma — investigue I/O e Ladder.',

  // VFD (8)
  'v24-os701-oc-rampa':
    'Logo após receber comando de partida, o inversor desarma com alarme antes de atingir velocidade.',
  'v25-os702-ov-frenagem':
    'Na hora de reduzir a rotação ou parar a carga pesada, o drive entra em falha.',
  'v26-os703-ol-corrente':
    'O conjunto roda por alguns minutos em carga e depois para acusando proteção no acionamento.',
  'v27-os704-uv-rede':
    'O inversor apaga ou alerta queda de energia mesmo com a alimentação aparentemente presente.',
  'v28-os705-oh-aquecimento':
    'Drive operando no painel fechado parou após trabalho contínuo; gabinete está muito quente.',
  'v29-os706-pf-falta-fase':
    'Motor treme e o inversor aborta a partida indicando anomalia na alimentação.',
  'v30-os707-gf-fuga-terra':
    'Ao tentar habilitar o drive, a proteção dispara instantaneamente impedindo a partida.',
  'v31-os708-plantao-cego':
    'Bomba parou no turno da madrugada com display em alarme. Identifique e normalize o acionamento.',

  // Motors (6)
  'm18-os801-motor-umido':
    'Motor voltou de lavagem industrial e a manutenção pediu laudo elétrico antes de religar.',
  'm19-os802-curto-carcaca':
    'Disjuntor da casa de bombas caiu no momento em que tentaram dar partida no motor.',
  'm20-os803-bobina-aberta':
    'Motor não parte normalmente e apresenta comportamento elétrico desigual na bancada.',
  'm21-os804-espiras-em-curto':
    'Motor aquece rápido e apresenta consumo anormal mesmo com pouca carga acoplada.',
  'm22-os805-fechamento-errado':
    'Após revisão mecânica e religação dos cabos, o motor perdeu força ou não atingiu rendimento.',
  'm23-os806-plantao-cego':
    'Equipamento chegou na oficina sem etiqueta de defeito. Avalie e dê o veredito correto.',

  // Pneumatics (6)
  'pn18-os901-sem-pressao':
    'A estação recebeu comando elétrico, mas nenhum atuador da bancada se movimenta.',
  'pn19-os902-solenoide-queimada':
    'O sinal de saída acende no painel, mas a válvula não faz o estalo característico de acionamento.',
  'pn20-os903-valvula-travada':
    'O cilindro fica parado na mesma posição mesmo quando o comando muda na tela.',
  'pn21-os904-mangueira-solta':
    'Há ruído forte de ar na estação e o atuador perdeu força para completar o curso.',
  'pn22-os905-sensor-morto':
    'O cilindro avança mecanicamente até o fim, mas o próximo passo automático não libera.',
  'pn23-os906-plantao-cego':
    'Célula pneumática travou no meio do ciclo. Faça inspeção completa do ar até o comando.',

  // Safety (6)
  'sf14-os1001-canal-aberto':
    'Mesmo com todas as proteções fechadas, o módulo de segurança não libera o botão de rearme.',
  'sf15-os1002-reset-travado':
    'A máquina não arma após tentativa de liberação; operador relata que o botão de rearme não responde.',
  'sf16-os1003-contator-colado':
    'O relé NR-12 recusa a partida por inconsistência detectada no monitoramento de parada.',
  'sf17-os1004-cortina-desalinhada':
    'Sem nenhuma pessoa na área de acesso, a cortina óptica continua bloqueando a prensa.',
  'sf18-os1005-curto-canais':
    'Sistema de segurança entrou em bloqueio imediato e não permite operação segura.',
  'sf19-os1006-plantao-cego':
    'Prensa em parada de emergência sem diagnóstico prévio. Investigue todos os elementos NR-12.',

  // HMI & Networks (6)
  'hn18-os1101-ip-outra-rede':
    'A IHM liga normalmente, mas não troca dados com o CLP após troca recente no rack.',
  'hn19-os1102-tag-trocada':
    'Ao acionar um botão na tela touch, a resposta na planta não corresponde à variável exibida.',
  'hn20-os1103-id-duplicado':
    'Leituras da rede serial ficam alternando ou geram erro contínuo de resposta.',
  'hn21-os1104-cabo-rompido':
    'Uma estação remota inteira caiu do supervisório e está marcada como offline.',
  'hn22-os1105-ruido-rs485':
    'A comunicação funciona por instantes, mas sofre quedas e pacotes corrompidos em linha.',
  'hn23-os1106-plantao-cego':
    'Sala de controle perdeu confiabilidade na supervisão da estação. Diagnostique a rede.',

  // Instrumentation & PID (6)
  'ip18-os1201-loop-aberto':
    'A leitura da malha de processo despencou para fora da faixa normal e não oscila mais.',
  'ip19-os1202-escala-errada':
    'O valor exibido no controlador não bate com a medição real feita com instrumento portátil.',
  'ip20-os1203-acao-invertida':
    'Quanto mais o processo precisa corrigir, mais a saída parece empurrar a variável para o lado errado.',
  'ip21-os1204-pid-oscilando':
    'A temperatura/nível fica indo acima e abaixo do setpoint sem nunca estabilizar.',
  'ip22-os1205-pt100-fio-solto':
    'O canal de temperatura disparou alarme de erro bruto no painel de instrumentação.',
  'ip23-os1206-plantao-cego':
    'Forno entrou em instabilidade severa no turno. Restaure a leitura e o controle.',
};

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function getNumericTicketCode(levelId: string, index: number): string {
  const osMatch = levelId.match(/os(\d{3,4})/i);
  if (osMatch?.[1]) {
    return `OS-2026-${osMatch[1].padStart(4, '0')}`;
  }
  const hashed = 100 + (hashString(levelId + String(index)) % 8900);
  return `OS-2026-${String(hashed).padStart(4, '0')}`;
}

function derivePriority(level: TrackLevelSummary, index: number): PlantaoPriority {
  const isBlind = /cego/i.test(level.id) || /cego/i.test(level.title);
  if (isBlind || index % 5 === 0) {
    return 'CRITICA';
  }
  if (level.difficulty === 'AVANCADO' || level.module >= 4) {
    return 'ALTA';
  }
  return 'MEDIA';
}

function deriveParTimeSec(level: TrackLevelSummary, priority: PlantaoPriority): number {
  const withPar = level as TrackLevelSummary & { readonly parTimeSec?: unknown };
  if (typeof withPar.parTimeSec === 'number' && Number.isFinite(withPar.parTimeSec) && withPar.parTimeSec > 0) {
    return Math.round(withPar.parTimeSec);
  }
  if (priority === 'CRITICA') {
    return 180;
  }
  if (priority === 'ALTA') {
    return 150;
  }
  return 120;
}

function deriveBasePoints(priority: PlantaoPriority): number {
  switch (priority) {
    case 'CRITICA':
      return 300;
    case 'ALTA':
      return 220;
    case 'MEDIA':
      return 160;
  }
}

function selectArea(equipmentId: string, levelId: string): string {
  const options = AREAS_BY_EQUIPMENT[equipmentId] ?? ['Área Industrial'];
  const index = hashString(`${equipmentId}:${levelId}:area`) % options.length;
  return options[index];
}

function selectCaller(equipmentId: string, levelId: string): string {
  const index = hashString(`${equipmentId}:${levelId}:caller`) % CALLERS.length;
  return CALLERS[index];
}

function selectSymptom(equipmentId: string, level: TrackLevelSummary): string {
  const mapped = SYMPTOM_BY_LEVEL_ID[level.id];
  if (mapped) {
    return mapped;
  }
  const genericList = GENERIC_SYMPTOMS_BY_EQUIPMENT[equipmentId] ?? [
    'Equipamento fora de condição operacional. Inspecione e normalize o circuito.',
  ];
  const index = hashString(`${equipmentId}:${level.id}:symptom`) % genericList.length;
  return genericList[index];
}

function isMaintenanceLevel(level: TrackLevelSummary): boolean {
  const tagged = level as TrackLevelSummary & {
    readonly isTroubleshooting?: unknown;
    readonly category?: unknown;
  };
  if (tagged.isTroubleshooting === true) {
    return true;
  }
  if (typeof tagged.category === 'string' && /plantao|troubleshoot|manutencao|os/i.test(tagged.category)) {
    return true;
  }
  if (MAINTENANCE_LEVEL_ID_PATTERN.test(level.id)) {
    return true;
  }
  if (level.module >= 4 && MAINTENANCE_TITLE_PATTERN.test(level.title)) {
    return true;
  }
  return false;
}

function buildTicketFromLevel(
  equipmentId: string,
  level: TrackLevelSummary,
  index: number
): PlantaoTicket {
  const priority = derivePriority(level, index);
  const parTimeSec = deriveParTimeSec(level, priority);
  const basePoints = deriveBasePoints(priority);

  return {
    ticketId: getNumericTicketCode(level.id, index),
    equipmentId,
    levelId: level.id,
    title: level.title,
    symptom: selectSymptom(equipmentId, level),
    area: selectArea(equipmentId, level.id),
    priority,
    parTimeSec,
    basePoints,
    caller: selectCaller(equipmentId, level.id),
    safetyTag: SAFETY_TAG_BY_EQUIPMENT[equipmentId] ?? 'Procedimento Padrão',
    hint:
      PROCEDURAL_HINT_BY_EQUIPMENT[equipmentId] ??
      'Verifique primeiro a alimentação e os sinais de entrada antes de substituir qualquer componente.',
  };
}

export function getEquipmentShortLabel(equipmentId: string): string {
  return EQUIPMENT_SHORT_LABELS[equipmentId] ?? equipmentId.toUpperCase();
}

export function buildPlantaoTicketPool(
  tracks: readonly EquipmentTrack[] = EQUIPMENT_TRACKS
): readonly PlantaoTicket[] {
  const tickets: PlantaoTicket[] = [];

  for (const track of tracks) {
    if (track.status !== 'ACTIVE' || MAINTENANCE_EXCLUDED_TRACKS.has(track.id)) {
      continue;
    }

    const levels = Array.isArray(track.levels) ? track.levels : [];
    if (levels.length === 0) {
      continue;
    }

    const maintenanceLevels = levels.filter(isMaintenanceLevel);
    const selectedLevels =
      maintenanceLevels.length > 0
        ? maintenanceLevels
        : levels.filter((level) => level.module >= 4 || level.difficulty === 'AVANCADO');

    selectedLevels.forEach((level, index) => {
      tickets.push(buildTicketFromLevel(track.id, level, index));
    });
  }

  return tickets;
}

export function filterTicketPool(
  pool: readonly PlantaoTicket[],
  options: {
    readonly equipmentIds?: readonly string[];
    readonly difficulty?: PlantaoDifficulty;
    readonly priorityOnly?: PlantaoPriority;
  }
): readonly PlantaoTicket[] {
  const allowedEquipments =
    options.equipmentIds && options.equipmentIds.length > 0
      ? new Set(options.equipmentIds)
      : null;

  return pool.filter((ticket) => {
    if (allowedEquipments && !allowedEquipments.has(ticket.equipmentId)) {
      return false;
    }
    if (options.priorityOnly && ticket.priority !== options.priorityOnly) {
      return false;
    }
    if (!options.difficulty || options.difficulty === 'ALL') {
      return true;
    }
    if (options.difficulty === 'JUNIOR') {
      return ticket.priority === 'MEDIA' || ticket.priority === 'ALTA';
    }
    if (options.difficulty === 'PLENO') {
      return ticket.priority === 'ALTA' || ticket.priority === 'CRITICA';
    }
    return ticket.priority === 'CRITICA';
  });
}

export function getPlantaoTrackOptions(
  pool: readonly PlantaoTicket[] = buildPlantaoTicketPool(),
  tracks: readonly EquipmentTrack[] = EQUIPMENT_TRACKS
): readonly PlantaoTrackOption[] {
  const counts = new Map<string, number>();
  for (const ticket of pool) {
    counts.set(ticket.equipmentId, (counts.get(ticket.equipmentId) ?? 0) + 1);
  }

  const options: PlantaoTrackOption[] = [];
  for (const track of tracks) {
    const ticketCount = counts.get(track.id) ?? 0;
    if (ticketCount === 0) {
      continue;
    }
    options.push({
      equipmentId: track.id,
      title: track.title,
      shortLabel: getEquipmentShortLabel(track.id),
      accentColor: track.accentColor,
      ticketCount,
    });
  }

  return options;
}

export function getAvailablePlantaoEquipmentIds(
  pool: readonly PlantaoTicket[] = buildPlantaoTicketPool()
): readonly EquipmentId[] {
  const unique = new Set<string>();
  for (const ticket of pool) {
    unique.add(ticket.equipmentId);
  }
  return Array.from(unique) as EquipmentId[];
}
