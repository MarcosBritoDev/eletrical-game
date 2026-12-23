import type { RuleCategory } from './types';

export interface TheoryEntry {
  readonly id: string;
  readonly category: RuleCategory;
  readonly title: string;
  readonly whatItIs: string;
  readonly howToCheck: string;
  readonly okExample: string;
  readonly wrongExample: string;
  readonly tip: string;
}

export const THEORY_ENTRIES: readonly TheoryEntry[] = [
  // NR-10 & Painel
  {
    id: 'theory-loto',
    category: 'NR10',
    title: 'Bloqueio LOTO (Lockout / Tagout)',
    whatItIs:
      'Procedimento obrigatório da NR-10 que garante desenergização física com cadeado individual, etiqueta e teste de ausência de tensão (0 V) antes de intervir.',
    howToCheck:
      'Compare a Tensão da Rede na O.S. com o campo Status LOTO e a assinatura na Permissão de Trabalho LOTO.',
    okExample: 'Rede 380 V AC + Cadeado travado, teste 0 V confirmado e técnico assinado.',
    wrongExample: 'Rede 380 V AC + "Sem assinatura / Sem bloqueio" ou teste 0 V pendente.',
    tip: 'Nunca libere trabalho em rede energizada sem assinatura e cadeado LOTO.',
  },
  {
    id: 'theory-os-date',
    category: 'NR10',
    title: 'Validade da Ordem de Serviço',
    whatItIs:
      'Garante que a intervenção está sendo executada com a revisão correta e autorizada para o turno atual.',
    howToCheck:
      'Compare o campo "Data da O.S." com o campo "Turno Atual" no cabeçalho da O.S.',
    okExample: 'Data da O.S.: 2026-12-23 · Turno Atual: 2026-12-23.',
    wrongExample: 'Data da O.S. vencida ou de outro dia divergindo do Turno Atual.',
    tip: 'Datas diferentes indicam O.S. expirada ou revisão antiga.',
  },
  {
    id: 'theory-breaker-cable',
    category: 'NR10',
    title: 'Coordenação Disjuntor × Cabo',
    whatItIs:
      'O disjuntor protege o cabo contra sobrecarga e curto-circuito. Sua corrente nominal (In) não pode superar a ampacidade (Iz) do condutor.',
    howToCheck:
      'Compare "Corrente do Disjuntor" com "Capacidade do Cabo" no laudo de proteção.',
    okExample: 'Cabo 2,5 mm² (21 A) protegido por disjuntor de 20 A.',
    wrongExample: 'Cabo 2,5 mm² (21 A) com disjuntor de 50 A (o cabo derrete antes do desarme).',
    tip: 'Regra de ouro: In (disjuntor) ≤ Iz (cabo).',
  },
  {
    id: 'theory-wire-color',
    category: 'NR10',
    title: 'Cores de Condutores (NBR 5410 / IEC)',
    whatItIs:
      'Padronização visual que evita choque elétrico e ligação errada durante manutenção.',
    howToCheck:
      'Confira "Função do Condutor" × "Cor Instalada" no laudo de fiação.',
    okExample: 'PE (Terra) = Verde/Amarelo · N (Neutro) = Azul-claro.',
    wrongExample: 'PE em Preto/Vermelho ou N em Verde/Amarelo.',
    tip: 'Verde/Amarelo é exclusivo para Terra (PE); Azul-claro é exclusivo para Neutro (N).',
  },
  {
    id: 'theory-thermal-relay',
    category: 'NR10',
    title: 'Relé Térmico (FT1)',
    whatItIs:
      'Protege o motor trifásico contra sobrecarga prolongada e falta de fase, abrindo o comando antes de queimar as bobinas.',
    howToCheck:
      'Compare a Corrente Nominal (In) na Placa do Motor com o ajuste do relé térmico FT1.',
    okExample: 'Motor 12.5 A com FT1 ajustado em 12.5 A.',
    wrongExample: 'Motor trifásico com FT1 bypassado ou sem ajuste.',
    tip: 'Motor energizado sempre precisa de proteção térmica ajustada na In de placa.',
  },

  // Motores & Megômetro
  {
    id: 'theory-motor-closure',
    category: 'MOTORS',
    title: 'Fechamento de Motor (Y × Δ)',
    whatItIs:
      'Um motor 220/380 V fecha em Triângulo (Δ) para a MENOR tensão (220 V) e em Estrela (Y) para a MAIOR tensão (380 V).',
    howToCheck:
      'Compare "Tensão da Rede" na O.S. com "Fechamento" na Placa do Motor.',
    okExample: 'Rede 380 V AC + motor 220/380 V fechado em Estrela (Y).',
    wrongExample: 'Rede 380 V AC + motor 220/380 V fechado em Triângulo (Δ).',
    tip: 'Macete: Maior tensão → Estrela (Y). Menor tensão → Triângulo (Δ).',
  },
  {
    id: 'theory-megger',
    category: 'MOTORS',
    title: 'Isolamento no Megômetro (MΩ)',
    whatItIs:
      'Mede a resistência de isolamento entre as bobinas e a carcaça (terra). Valores baixos indicam umidade ou isolação comprometida.',
    howToCheck:
      'Leia "Isolamento Fase-Terra" e o "Parecer Técnico" no laudo do megômetro.',
    okExample: '12.5 MΩ ou mais (≥ 5 MΩ) liberado para partida.',
    wrongExample: '0.9 MΩ (< 5 MΩ) marcado como "Normal / Liberar partida".',
    tip: 'Limite mínimo nesta mesa: 5 MΩ. Abaixo disso, bloqueie imediatamente!',
  },
  {
    id: 'theory-winding-ohms',
    category: 'MOTORS',
    title: 'Equilíbrio Ôhmico das Bobinas (U / V / W)',
    whatItIs:
      'As três bobinas de um motor trifásico sadio devem ter resistências quase idênticas (diferença ≤ 5%).',
    howToCheck:
      'Compare os três valores de "Resistência U / V / W" no laudo de campo.',
    okExample: '2.4 Ω / 2.4 Ω / 2.5 Ω (bobinas equilibradas).',
    wrongExample: '2.4 Ω / 2.5 Ω / 4.8 Ω (forte desbalanceamento — espiras em curto/mau contato).',
    tip: 'Uma fase muito diferente das outras = risco alto de curto ou falha na partida.',
  },

  // Sensores 24 Vcc
  {
    id: 'theory-sensor-polarity',
    category: 'SENSORS',
    title: 'Polaridade de Sensores (PNP × NPN)',
    whatItIs:
      'Sensores PNP fornecem +24 V na saída (source); sensores NPN chaveiam para 0 V/GND (sink). Precisam combinar com o cartão de entrada do CLP.',
    howToCheck:
      'Compare "Tipo Exigido pelo Cartão" (CLP) com "Polaridade Instalada" no laudo do sensor.',
    okExample: 'Cartão exige PNP e sensor instalado é PNP (ou ambos NPN).',
    wrongExample: 'Cartão exige PNP e sensor instalado é NPN.',
    tip: 'PNP com PNP, NPN com NPN — nunca misture no mesmo canal!',
  },
  {
    id: 'theory-sensor-voltage',
    category: 'SENSORS',
    title: 'Tensão de Alimentação do Sensor',
    whatItIs:
      'Sensores eletrônicos de automação costumam operar em 24 Vcc. Ligá-los em 220 Vca queima o circuito interno na hora.',
    howToCheck:
      'Compare "Tensão Nominal do Sensor" com "Alimentação Ligada".',
    okExample: 'Sensor 24 Vcc ligado em fonte 24 Vcc.',
    wrongExample: 'Sensor 24 Vcc ligado em 220 Vca.',
    tip: 'Sempre confirme se é Vcc (contínua) ou Vca (alternada).',
  },
  {
    id: 'theory-sensor-contact',
    category: 'SENSORS',
    title: 'Contato NA × NF (Fail-Safe)',
    whatItIs:
      'Em intertravamentos de segurança, usa-se contato NF (Normalmente Fechado): se o cabo romper, o circuito abre e para a máquina com segurança.',
    howToCheck:
      'Compare "Contato Exigido (Fail-Safe)" com "Contato Instalado".',
    okExample: 'Projeto pede NF e foi instalado NF.',
    wrongExample: 'Projeto pede NF (fail-safe) e foi instalado NA.',
    tip: 'Segurança e intertravamento = sempre NF (lógica fail-safe).',
  },

  // Inversor (VFD)
  {
    id: 'theory-vfd-p401',
    category: 'VFD',
    title: 'Parâmetro P401 (Corrente do Motor)',
    whatItIs:
      'Informa ao inversor de frequência qual é a corrente nominal do motor para que a proteção eletrônica funcione corretamente.',
    howToCheck:
      'Compare "Corrente Nominal (Placa)" do motor com "P401" no print do inversor.',
    okExample: 'Placa 11.2 A e P401 = 11.2 A.',
    wrongExample: 'Placa 11.2 A e P401 = 6.8 A (muito abaixo).',
    tip: 'P401 deve acompanhar a corrente nominal de placa no fechamento usado.',
  },
  {
    id: 'theory-vfd-ramps',
    category: 'VFD',
    title: 'Rampas P100 / P101 (Alta Inércia)',
    whatItIs:
      'Rampas de aceleração e desaceleração suaves evitam sobrecorrente e tranco mecânico em cargas pesadas (ventiladores, volantes, moinhos).',
    howToCheck:
      'Veja "Perfil da Carga" e "P100 / P101" no print de parâmetros do VFD.',
    okExample: 'Alta inércia com rampas ≥ 5 s (ex.: 12.0 s / 15.0 s).',
    wrongExample: 'Alta inércia com rampas em 0.5 s / 0.5 s.',
    tip: 'Carga pesada/alta inércia exige rampa ≥ 5 s.',
  },
  {
    id: 'theory-vfd-p134',
    category: 'VFD',
    title: 'Frequência Máxima P134',
    whatItIs:
      'Define a velocidade máxima que o inversor pode entregar ao motor. Acima do limite mecânico há risco de vibração e quebra.',
    howToCheck:
      'Compare "Limite Mecânico (O.S.)" com "P134 (Freq. Máxima)" no VFD.',
    okExample: 'Limite 60 Hz e P134 = 60 Hz.',
    wrongExample: 'Limite 60 Hz e P134 = 90 Hz.',
    tip: 'P134 nunca deve ultrapassar o limite mecânico especificado na O.S.',
  },

  // CLP
  {
    id: 'theory-plc-force',
    category: 'PLC',
    title: 'Bit Forçado (FORCE / STUCK_BIT)',
    whatItIs:
      'Forçar uma saída no CLP é recurso temporário de teste. Esquecer um FORCE ativo faz atuadores ligarem sem obedecer à lógica de segurança.',
    howToCheck:
      'Confira o status da saída digital (ex.: Q0.0) no Laudo de Comissionamento CLP.',
    okExample: '"Sem bits forçados (AUTO)".',
    wrongExample: '"STUCK_BIT / FORCE ON em Q0.0" na entrega.',
    tip: 'Nunca entregue painel para operação com bit forçado ativo.',
  },
  {
    id: 'theory-plc-ton',
    category: 'PLC',
    title: 'Temporizador TON (Base de Tempo)',
    whatItIs:
      'O preset (PT) controla o atraso para ligar. Trocar segundos por milissegundos (ex.: T#50ms em vez de T#5s) desalinha toda a sequência.',
    howToCheck:
      'Compare "Ciclo da Esteira" na O.S. com "Preset Configurado (PT)" no laudo CLP.',
    okExample: 'O.S. pede 5.0 s e PT = T#5s (5.0 s).',
    wrongExample: 'O.S. pede 5.0 s e PT = T#50ms (0.05 s).',
    tip: 'Confira sempre o número E a unidade (ms, s, min).',
  },

  // Eletropneumática
  {
    id: 'theory-pneu-frl',
    category: 'PNEUMATICS',
    title: 'Pressão do Conjunto FRL',
    whatItIs:
      'O FRL (Filtro, Regulador e Lubrificador) garante ar limpo e com pressão suficiente para os cilindros executarem força e ciclo.',
    howToCheck:
      'Confira "Manômetro FRL" e o parecer no laudo eletropneumático.',
    okExample: 'Pressão ≥ 4.0 bar (ex.: 6.0 bar) — OK para produção.',
    wrongExample: 'Pressão < 4.0 bar (ex.: 2.4 bar) marcada para liberar.',
    tip: 'Abaixo de 4.0 bar, bloqueie a liberação de produção.',
  },
  {
    id: 'theory-pneu-solenoid',
    category: 'PNEUMATICS',
    title: 'Tensão da Bobina Solenoide',
    whatItIs:
      'Válvulas 5/2 vias têm bobinas específicas para 24 Vcc ou 220 Vca. Tensão errada queima a bobina ou impede o acionamento.',
    howToCheck:
      'Compare "Solenoide Especificada" na O.S. com "Bobina Instalada".',
    okExample: 'Especificada 24 Vcc e instalada 24 Vcc.',
    wrongExample: 'Especificada 24 Vcc e instalada 220 Vca.',
    tip: 'Sempre valide a tensão gravada na bobina antes de energizar.',
  },

  // Segurança NR-12
  {
    id: 'theory-nr12-edm',
    category: 'SAFETY',
    title: 'Loop EDM (K1/K2 NF) no Relé SR1',
    whatItIs:
      'O EDM (External Device Monitoring) monitora se os contatores de potência K1/K2 realmente desarmaram, detectando contato soldado.',
    howToCheck:
      'Verifique o campo "Loop EDM (K1/K2 NF)" no laudo de segurança NR-12.',
    okExample: '"Fechado e validado (2x NF)".',
    wrongExample: '"Não testado / Bypassado".',
    tip: 'Sem EDM validado, um contator colado anula a parada de emergência.',
  },
  {
    id: 'theory-nr12-channels',
    category: 'SAFETY',
    title: 'Duplo Canal na Emergência (NR-12)',
    whatItIs:
      'Circuitos de segurança de alto risco exigem redundância (duplo canal S11–S12 e S21–S22) para detectar curto ou rompimento.',
    howToCheck:
      'Compare "Requisito do Projeto" com "Ligação Encontrada".',
    okExample: 'Duplo canal (S11–S12 / S21–S22).',
    wrongExample: 'Canal único (Cat. 1) quando o projeto exige duplo canal.',
    tip: 'Emergência em painel NR-12 moderno = duplo canal obrigatório.',
  },

  // Redes Industriais
  {
    id: 'theory-net-subnet',
    category: 'NETWORKS',
    title: 'Sub-rede Ethernet (CLP × IHM)',
    whatItIs:
      'Com máscara 255.255.255.0 (/24), os três primeiros números do IP precisam ser iguais para os equipamentos se enxergarem.',
    howToCheck:
      'Compare "IP do CLP Principal" com "IP da IHM de Operação" na configuração Ethernet.',
    okExample: 'CLP 192.168.0.10 e IHM 192.168.0.11 (mesma rede 192.168.0.x).',
    wrongExample: 'CLP 192.168.0.10 e IHM 192.168.1.11 (redes diferentes).',
    tip: 'Com máscara 255.255.255.0, o 3º octeto deve ser idêntico e o 4º diferente.',
  },
  {
    id: 'theory-modbus-id',
    category: 'NETWORKS',
    title: 'Slave ID Único (Modbus RTU)',
    whatItIs:
      'No barramento RS-485, cada equipamento escravo precisa de um endereço numérico exclusivo para não haver colisão de resposta.',
    howToCheck:
      'Compare o Slave ID dos dispositivos listados no Mapa Modbus RTU.',
    okExample: 'Medidor = Slave ID 05 · Inversor = Slave ID 06.',
    wrongExample: 'Dois dispositivos ambos com Slave ID 05.',
    tip: 'Slave ID duplicado derruba a comunicação dos dois equipamentos.',
  },
  {
    id: 'theory-rs485-term',
    category: 'NETWORKS',
    title: 'Terminação RS-485 (120 Ω)',
    whatItIs:
      'Em cabos longos, resistores de 120 Ω nas duas pontas do barramento evitam reflexão de sinal e erros intermitentes de CRC.',
    howToCheck:
      'Verifique "Comprimento do Barramento" e "Terminação 120 Ω nas Pontas".',
    okExample: '120 Ω ativo nas 2 extremidades.',
    wrongExample: 'Barramento longo com terminação desabilitada/ausente.',
    tip: 'Terminação 120 Ω vai somente nas duas pontas físicas do cabo.',
  },

  // Instrumentação & PID
  {
    id: 'theory-pid-420ma',
    category: 'PID',
    title: 'Loop de Corrente 4–20 mA',
    whatItIs:
      'O "zero vivo" em 4 mA permite detectar cabo rompido ou sensor desligado. Leituras abaixo de 3,8 mA indicam falha (não valor real).',
    howToCheck:
      'Leia "Leitura do Loop 4–20 mA" e "Classificação" no laudo PID.',
    okExample: '12.0 mA (entre 4 e 20 mA) — sinal válido.',
    wrongExample: '1.8 mA (< 3.8 mA) classificado como "Operação normal".',
    tip: 'Abaixo de 3.8 mA = loop aberto / sensor em falha. Bloqueie!',
  },
  {
    id: 'theory-pid-action',
    category: 'PID',
    title: 'Ação PID (REVERSE × DIRECT)',
    whatItIs:
      'Aquecimento (forno) exige ação REVERSE: quando a temperatura cai abaixo do setpoint (SP), a saída aumenta para aquecer mais.',
    howToCheck:
      'Compare "Tipo de Processo" com "Ação Configurada" na malha PID.',
    okExample: 'Forno de aquecimento configurado em REVERSE.',
    wrongExample: 'Forno de aquecimento configurado em DIRECT (superaquece sem parar).',
    tip: 'Aquecer = REVERSE · Resfriar = DIRECT.',
  },
];
