export type PlantaoMode =
  | 'CLASSIC_5'
  | 'ENDLESS_3_LIVES'
  | 'DAILY_CHALLENGE'
  | 'CRISIS_BLITZ'
  | 'MARATHON_10';

export type PlantaoDifficulty = 'ALL' | 'JUNIOR' | 'PLENO' | 'SENIOR';

export type PlantaoTicketSource = 'HYBRID' | 'MANUAL_ONLY' | 'PROCEDURAL_ONLY';

export type PlantaoPriority = 'MEDIA' | 'ALTA' | 'CRITICA';

export type PlantaoHistoryStatus = 'RESOLVED' | 'SKIPPED' | 'FAILED';

export type PlantaoAchievementId =
  | 'PRIMEIRA_OS'
  | 'SEQUENCIA_5'
  | 'SEM_PULAR_5'
  | 'CRISE_SUPERADA'
  | 'MARATONA_10'
  | 'ESPECIALISTA_CROSS'
  | 'VELOCISTA'
  | 'DIARIO_OK';

export interface PlantaoAchievementDef {
  readonly id: PlantaoAchievementId;
  readonly title: string;
  readonly description: string;
  readonly icon: string;
}

export interface PlantaoTicket {
  readonly ticketId: string;
  readonly equipmentId: string;
  readonly levelId: string;
  readonly title: string;
  readonly symptom: string;
  readonly area: string;
  readonly priority: PlantaoPriority;
  readonly parTimeSec: number;
  readonly basePoints: number;
  readonly caller: string;
  readonly safetyTag: string;
  readonly hint: string;
  readonly isProcedural?: boolean;
  readonly proceduralSeed?: number;
  readonly faultCode?: string;
  readonly assetTag?: string;
  readonly techSpec?: string;
}

export interface PlantaoHistoryEntry {
  readonly ticket: PlantaoTicket;
  readonly status: PlantaoHistoryStatus;
  readonly timeSec: number;
  readonly pointsEarned: number;
  readonly timeBonus: number;
  readonly streakBonus: number;
  readonly hintPenalty: number;
  readonly hintUsed: boolean;
  readonly streakAfter: number;
}

export interface PlantaoSessionState {
  readonly mode: PlantaoMode;
  readonly seed: number;
  readonly difficulty: PlantaoDifficulty;
  readonly ticketSource: PlantaoTicketSource;
  readonly selectedEquipmentIds: readonly string[];
  readonly tickets: readonly PlantaoTicket[];
  readonly currentIndex: number;
  readonly score: number;
  readonly scoreMultiplier: number;
  readonly streak: number;
  readonly bestStreak: number;
  readonly lives: number;
  readonly resolvedCount: number;
  readonly failedCount: number;
  readonly history: readonly PlantaoHistoryEntry[];
  readonly finished: boolean;
  readonly recentTicketIds: readonly string[];
  readonly recentFaultPairs: readonly string[];
}

export interface PlantaoEquipmentStats {
  readonly resolved: number;
  readonly failed: number;
}

export interface PlantaoShiftRecord {
  readonly id: string;
  readonly mode: PlantaoMode;
  readonly difficulty: PlantaoDifficulty;
  readonly dateKey: string;
  readonly timestamp: string;
  readonly score: number;
  readonly resolvedCount: number;
  readonly failedCount: number;
  readonly bestStreak: number;
  readonly scoreMultiplier: number;
}

export interface PlantaoStats {
  readonly totalResolved: number;
  readonly bestScoreClassic: number;
  readonly bestScoreCrisis: number;
  readonly bestScoreMarathon: number;
  readonly bestStreakEndless: number;
  readonly lastDailyDate: string | null;
  readonly lastDailyScore: number;
  readonly byEquipment: Readonly<Record<string, PlantaoEquipmentStats>>;
  readonly recentShifts: readonly PlantaoShiftRecord[];
  readonly achievements: readonly PlantaoAchievementId[];
}

export interface PlantaoScoreBreakdown {
  readonly basePoints: number;
  readonly timeBonus: number;
  readonly streakBonus: number;
  readonly hintPenalty: number;
  readonly multiplier: number;
  readonly total: number;
}

export interface PlantaoTrackOption {
  readonly equipmentId: string;
  readonly title: string;
  readonly shortLabel: string;
  readonly accentColor: string;
  readonly ticketCount: number;
}
