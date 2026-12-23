export type HubSectionId = 'tracks' | 'modes' | 'tools';

export type HubItemStatus = 'ACTIVE' | 'BETA' | 'COMING_SOON';

export type HubTrackCategory = 'ALL' | 'BASE' | 'AUTOMATION' | 'FIELD_PROCESS';

export interface HubItem {
  readonly id: string;
  readonly section: HubSectionId;
  readonly title: string;
  readonly subtitle: string;
  readonly badge?: string;
  readonly status: HubItemStatus;
  readonly icon: string;
  readonly accentColor: string;
  readonly route: string;
}

export interface HubTrackCategoryOption {
  readonly id: HubTrackCategory;
  readonly label: string;
}

export const HUB_TRACK_CATEGORIES: readonly HubTrackCategoryOption[] = [
  { id: 'ALL', label: 'Todas' },
  { id: 'BASE', label: 'Base' },
  { id: 'AUTOMATION', label: 'Automação' },
  { id: 'FIELD_PROCESS', label: 'Campo & Processo' },
];

export const HUB_ITEMS: readonly HubItem[] = [
  // Modos de Jogo
  {
    id: 'inspection-desk',
    section: 'modes',
    title: 'Mesa de Liberação (O.S.)',
    subtitle: 'Inspecione laudos, placas e normas antes de carimbar Aprovado ou Bloqueado',
    badge: 'NOVO',
    status: 'ACTIVE',
    icon: 'ClipboardCheck',
    accentColor: 'text-amber-400',
    route: 'inspection-desk',
  },
  {
    id: 'plantao-geral',
    section: 'modes',
    title: 'Plantão Geral (OS Aleatória)',
    subtitle: 'Falhas aleatórias misturando todas as trilhas',
    badge: 'CROSS-TRACK',
    status: 'ACTIVE',
    icon: 'Shuffle',
    accentColor: 'text-amber-400',
    route: 'plantao-geral',
  },
  {
    id: 'sandbox',
    section: 'modes',
    title: 'Bancada Livre / Sandbox',
    subtitle: 'Monte e teste circuitos livres sem objetivo fixo',
    badge: 'EM BREVE',
    status: 'COMING_SOON',
    icon: 'Wrench',
    accentColor: 'text-cyan-400',
    route: 'sandbox',
  },
  {
    id: 'exam',
    section: 'modes',
    title: 'Simulado / Certificação',
    subtitle: 'Prova cronometrada com resumo de desempenho',
    badge: 'EM BREVE',
    status: 'COMING_SOON',
    icon: 'Award',
    accentColor: 'text-violet-400',
    route: 'exam',
  },
  // Ferramentas & Recursos
  {
    id: 'glossary',
    section: 'tools',
    title: 'Glossário & Simbologia IEC',
    subtitle: 'Consulta rápida de siglas, cores e símbolos',
    badge: 'EM BREVE',
    status: 'COMING_SOON',
    icon: 'BookOpenCheck',
    accentColor: 'text-sky-400',
    route: 'glossary',
  },
  {
    id: 'stats',
    section: 'tools',
    title: 'Estatísticas & Desempenho',
    subtitle: 'Veja tempo médio e onde mais erra',
    badge: 'EM BREVE',
    status: 'COMING_SOON',
    icon: 'BarChart3',
    accentColor: 'text-emerald-400',
    route: 'stats',
  },
  {
    id: 'backup',
    section: 'tools',
    title: 'Backup de Progresso (.json)',
    subtitle: 'Exporte ou importe todo o progresso do localStorage',
    badge: 'ATIVO',
    status: 'ACTIVE',
    icon: 'Database',
    accentColor: 'text-teal-400',
    route: 'backup',
  },
];

const TRACK_CATEGORY_MAP: Readonly<Record<string, Exclude<HubTrackCategory, 'ALL'>>> = {
  foundations: 'BASE',
  panel: 'BASE',
  sensors: 'AUTOMATION',
  plc: 'AUTOMATION',
  vfd: 'AUTOMATION',
  'hmi-networks': 'AUTOMATION',
  motors: 'FIELD_PROCESS',
  pneumatics: 'FIELD_PROCESS',
  safety: 'FIELD_PROCESS',
  'instrumentation-pid': 'FIELD_PROCESS',
};

export function getTrackCategory(equipmentId: string): Exclude<HubTrackCategory, 'ALL'> {
  return TRACK_CATEGORY_MAP[equipmentId] ?? 'FIELD_PROCESS';
}

export function getHubItemsBySection(section: HubSectionId): readonly HubItem[] {
  return HUB_ITEMS.filter((item) => item.section === section);
}
