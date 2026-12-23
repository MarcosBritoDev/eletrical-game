import { createRng, type Rng } from '../inspection-desk/rng';
import {
  PROCEDURAL_FAULT_ANTI_REPEAT_WINDOW,
  generateProceduralBatch,
  generateProceduralTicket,
  getFaultPairKey,
} from './proceduralTicketGenerator';
import { buildPlantaoTicketPool, filterTicketPool } from './ticketPool';
import type {
  PlantaoAchievementDef,
  PlantaoAchievementId,
  PlantaoDifficulty,
  PlantaoEquipmentStats,
  PlantaoHistoryEntry,
  PlantaoMode,
  PlantaoScoreBreakdown,
  PlantaoSessionState,
  PlantaoShiftRecord,
  PlantaoStats,
  PlantaoTicket,
  PlantaoTicketSource,
} from './types';

export const PLANTAO_STATS_STORAGE_KEY = 'plantao-geral:stats';
export const CLASSIC_SHIFT_SIZE = 5;
export const CRISIS_SHIFT_SIZE = 3;
export const MARATHON_SHIFT_SIZE = 10;
export const ENDLESS_INITIAL_LIVES = 3;
export const ENDLESS_ANTI_REPEAT_WINDOW = 4;
export const PLANTAO_HINT_PENALTY = 50;
export const MAX_RECENT_SHIFTS = 10;

export const PLANTAO_ACHIEVEMENTS: readonly PlantaoAchievementDef[] = [
  {
    id: 'PRIMEIRA_OS',
    title: 'Primeiro Chamado',
    description: 'Resolva sua primeira O.S. no Plantão Geral.',
    icon: 'Wrench',
  },
  {
    id: 'SEQUENCIA_5',
    title: 'Mão Quente',
    description: 'Alcance uma sequência de 5 O.S. resolvidas seguidas.',
    icon: 'Flame',
  },
  {
    id: 'SEM_PULAR_5',
    title: 'Turno Impecável',
    description: 'Conclua um Turno Rápido (5/5) sem pular nenhuma O.S.',
    icon: 'ShieldCheck',
  },
  {
    id: 'CRISE_SUPERADA',
    title: 'Bombeiro de Fábrica',
    description: 'Superar uma Crise na Fábrica resolvendo 3/3 O.S. críticas.',
    icon: 'Siren',
  },
  {
    id: 'MARATONA_10',
    title: 'Turno Completo',
    description: 'Conclua uma Maratona (10 O.S.) cross-track.',
    icon: 'Award',
  },
  {
    id: 'ESPECIALISTA_CROSS',
    title: 'Polivalente',
    description: 'Resolva O.S. em pelo menos 5 equipamentos diferentes.',
    icon: 'Layers',
  },
  {
    id: 'VELOCISTA',
    title: 'Tempo Recorde',
    description: 'Resolva uma O.S. em menos de 50% do tempo-alvo.',
    icon: 'Zap',
  },
  {
    id: 'DIARIO_OK',
    title: 'Ponto Batido',
    description: 'Conclua um Desafio Diário até o fim.',
    icon: 'Calendar',
  },
];

export function getDifficultyMultiplier(difficulty: PlantaoDifficulty): number {
  switch (difficulty) {
    case 'SENIOR':
      return 1.3;
    case 'PLENO':
      return 1.15;
    case 'JUNIOR':
    case 'ALL':
      return 1.0;
  }
}

export function getModeMultiplier(mode: PlantaoMode): number {
  switch (mode) {
    case 'CRISIS_BLITZ':
      return 1.5;
    case 'MARATHON_10':
      return 1.2;
    case 'CLASSIC_5':
    case 'ENDLESS_3_LIVES':
    case 'DAILY_CHALLENGE':
      return 1.0;
  }
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

export function getDailyChallengeSeed(date: Date = new Date()): number {
  return Number(getLocalDateKey(date));
}

export function generatePlantaoSeed(mode: PlantaoMode, now: Date = new Date()): number {
  if (mode === 'DAILY_CHALLENGE') {
    return getDailyChallengeSeed(now);
  }
  return Math.floor(100000 + Math.random() * 899999);
}

function getTicketUniqueKey(ticket: PlantaoTicket): string {
  return `${ticket.equipmentId}:${ticket.levelId}`;
}

function pickNextTicket(
  pool: readonly PlantaoTicket[],
  rng: Rng,
  previousEquipmentId: string | null,
  recentTicketIds: readonly string[],
  preferUnseenEquipments: readonly string[] = []
): PlantaoTicket {
  const recentSet = new Set(recentTicketIds.slice(-ENDLESS_ANTI_REPEAT_WINDOW));
  const distinctEquipments = new Set(pool.map((t) => t.equipmentId)).size;

  const notRecent = pool.filter((t) => !recentSet.has(getTicketUniqueKey(t)));
  const candidatesAfterRepeat = notRecent.length > 0 ? notRecent : pool;

  if (preferUnseenEquipments.length > 0) {
    const unseenSet = new Set(preferUnseenEquipments);
    const unseenCandidates = candidatesAfterRepeat.filter(
      (t) => !unseenSet.has(t.equipmentId) && t.equipmentId !== previousEquipmentId
    );
    if (unseenCandidates.length > 0) {
      return rng.pick(unseenCandidates);
    }
  }

  if (previousEquipmentId && distinctEquipments > 1) {
    const differentEquipment = candidatesAfterRepeat.filter(
      (t) => t.equipmentId !== previousEquipmentId
    );
    if (differentEquipment.length > 0) {
      return rng.pick(differentEquipment);
    }

    const anyDifferentEquipment = pool.filter((t) => t.equipmentId !== previousEquipmentId);
    if (anyDifferentEquipment.length > 0) {
      return rng.pick(anyDifferentEquipment);
    }
  }

  return rng.pick(candidatesAfterRepeat);
}

function applyCrisisTightening(ticket: PlantaoTicket): PlantaoTicket {
  return {
    ...ticket,
    parTimeSec: Math.max(60, Math.round(ticket.parTimeSec * 0.85)),
    basePoints: Math.round(ticket.basePoints * 1.15),
  };
}

export function generateClassicTickets(
  pool: readonly PlantaoTicket[],
  seed: number,
  count: number = CLASSIC_SHIFT_SIZE,
  options?: { readonly spreadEquipments?: boolean; readonly crisisTightening?: boolean }
): readonly PlantaoTicket[] {
  if (pool.length === 0 || count <= 0) {
    return [];
  }

  const rng = createRng(seed);
  const tickets: PlantaoTicket[] = [];
  const recentKeys: string[] = [];
  const seenEquipments: string[] = [];

  for (let i = 0; i < count; i += 1) {
    const prevEquipment = i > 0 ? tickets[i - 1].equipmentId : null;
    const picked = pickNextTicket(
      pool,
      rng,
      prevEquipment,
      recentKeys,
      options?.spreadEquipments ? seenEquipments : []
    );
    tickets.push(options?.crisisTightening ? applyCrisisTightening(picked) : picked);
    recentKeys.push(getTicketUniqueKey(picked));
    if (!seenEquipments.includes(picked.equipmentId)) {
      seenEquipments.push(picked.equipmentId);
    }
  }

  return tickets;
}

export function createNextEndlessTicket(
  pool: readonly PlantaoTicket[],
  seed: number,
  stepIndex: number,
  previousEquipmentId: string | null,
  recentTicketIds: readonly string[]
): PlantaoTicket | null {
  if (pool.length === 0) {
    return null;
  }
  const derivedSeed = (seed + Math.imul(stepIndex + 1, 2654435761)) >>> 0;
  const rng = createRng(derivedSeed);
  return pickNextTicket(pool, rng, previousEquipmentId, recentTicketIds);
}

export function calculatePlantaoPoints(params: {
  readonly basePoints: number;
  readonly parTimeSec: number;
  readonly elapsedSec: number;
  readonly streakBefore: number;
  readonly hintUsed?: boolean;
  readonly multiplier?: number;
}): PlantaoScoreBreakdown {
  const safeBase = Math.max(0, Math.round(params.basePoints));
  const safeElapsed = Math.max(1, Math.round(params.elapsedSec));
  const safePar = Math.max(1, Math.round(params.parTimeSec));
  const multiplier = params.multiplier && params.multiplier > 0 ? params.multiplier : 1;

  const savedSeconds = Math.max(0, safePar - safeElapsed);
  const timeBonus = savedSeconds > 0 ? Math.min(safeBase, Math.round(savedSeconds * 1.5)) : 0;

  const nextStreak = Math.max(0, params.streakBefore) + 1;
  const streakBonus = nextStreak > 1 ? Math.min(250, (nextStreak - 1) * 40) : 0;

  const hintPenalty = params.hintUsed ? PLANTAO_HINT_PENALTY : 0;
  const rawTotal = Math.max(50, safeBase + timeBonus + streakBonus - hintPenalty);
  const total = Math.round(rawTotal * multiplier);

  return {
    basePoints: safeBase,
    timeBonus,
    streakBonus,
    hintPenalty,
    multiplier,
    total,
  };
}

export function createPlantaoSession(options: {
  readonly mode: PlantaoMode;
  readonly seed?: number;
  readonly difficulty?: PlantaoDifficulty;
  readonly ticketSource?: PlantaoTicketSource;
  readonly selectedEquipmentIds?: readonly string[];
  readonly pool?: readonly PlantaoTicket[];
  readonly now?: Date;
}): PlantaoSessionState {
  const difficulty = options.difficulty ?? 'ALL';
  const ticketSource: PlantaoTicketSource = options.ticketSource ?? 'MANUAL_ONLY';
  const basePool = options.pool ?? buildPlantaoTicketPool();
  const effectiveEquipmentIds =
    options.selectedEquipmentIds && options.selectedEquipmentIds.length > 0
      ? options.selectedEquipmentIds
      : Array.from(new Set(basePool.map((t) => t.equipmentId)));

  let filteredPool = filterTicketPool(basePool, {
    equipmentIds: effectiveEquipmentIds,
    difficulty: options.mode === 'DAILY_CHALLENGE' ? 'ALL' : difficulty,
    priorityOnly: options.mode === 'CRISIS_BLITZ' ? 'CRITICA' : undefined,
  });

  if (filteredPool.length === 0 && options.mode === 'CRISIS_BLITZ') {
    filteredPool = filterTicketPool(basePool, {
      equipmentIds: effectiveEquipmentIds,
      difficulty: 'ALL',
      priorityOnly: 'CRITICA',
    });
  }

  if (filteredPool.length === 0) {
    filteredPool = filterTicketPool(basePool, {
      equipmentIds: effectiveEquipmentIds,
      difficulty: 'ALL',
    });
  }

  if (filteredPool.length === 0) {
    filteredPool = basePool;
  }

  const seed = options.seed ?? generatePlantaoSeed(options.mode, options.now);
  const scoreMultiplier = Number(
    (
      getModeMultiplier(options.mode) *
      (options.mode === 'DAILY_CHALLENGE' ? 1 : getDifficultyMultiplier(difficulty))
    ).toFixed(2)
  );
  const priorityOnly = options.mode === 'CRISIS_BLITZ' ? 'CRITICA' : undefined;

  if (options.mode === 'ENDLESS_3_LIVES') {
    const first =
      ticketSource === 'PROCEDURAL_ONLY'
        ? generateProceduralTicket({
            seed: ((seed >>> 0) + 2654435761) >>> 0,
            allowedEquipmentIds: effectiveEquipmentIds,
            difficulty,
            priorityOnly,
          })
        : createNextEndlessTicket(filteredPool, seed, 0, null, []);
    const tickets = first ? [first] : [];
    const recentTicketIds = first ? [getTicketUniqueKey(first)] : [];
    const recentFaultPairs =
      first && first.faultCode ? [getFaultPairKey(first.equipmentId, first.faultCode)] : [];
    return {
      mode: options.mode,
      seed,
      difficulty,
      ticketSource,
      selectedEquipmentIds: effectiveEquipmentIds,
      tickets,
      currentIndex: 0,
      score: 0,
      scoreMultiplier,
      streak: 0,
      bestStreak: 0,
      lives: ENDLESS_INITIAL_LIVES,
      resolvedCount: 0,
      failedCount: 0,
      history: [],
      finished: tickets.length === 0,
      recentTicketIds,
      recentFaultPairs,
    };
  }

  const shiftSize =
    options.mode === 'CRISIS_BLITZ'
      ? CRISIS_SHIFT_SIZE
      : options.mode === 'MARATHON_10'
        ? MARATHON_SHIFT_SIZE
        : CLASSIC_SHIFT_SIZE;

  let tickets: readonly PlantaoTicket[];
  if (ticketSource === 'PROCEDURAL_ONLY') {
    tickets = generateProceduralBatch({
      seed,
      count: shiftSize,
      allowedEquipmentIds: effectiveEquipmentIds,
      difficulty: options.mode === 'DAILY_CHALLENGE' ? 'ALL' : difficulty,
      priorityOnly,
    });
  } else if (ticketSource === 'HYBRID') {
    const proceduralBatch = generateProceduralBatch({
      seed: (seed + 7919) >>> 0,
      count: shiftSize,
      allowedEquipmentIds: effectiveEquipmentIds,
      difficulty: options.mode === 'DAILY_CHALLENGE' ? 'ALL' : difficulty,
      priorityOnly,
    });
    const combinedPool: readonly PlantaoTicket[] = [...filteredPool, ...proceduralBatch];
    tickets = generateClassicTickets(combinedPool, seed, shiftSize, {
      spreadEquipments: options.mode === 'MARATHON_10',
      crisisTightening: options.mode === 'CRISIS_BLITZ',
    });
  } else {
    tickets = generateClassicTickets(filteredPool, seed, shiftSize, {
      spreadEquipments: options.mode === 'MARATHON_10',
      crisisTightening: options.mode === 'CRISIS_BLITZ',
    });
  }

  const recentFaultPairs = tickets
    .filter((t): t is PlantaoTicket & { readonly faultCode: string } => Boolean(t.faultCode))
    .map((t) => getFaultPairKey(t.equipmentId, t.faultCode))
    .slice(-PROCEDURAL_FAULT_ANTI_REPEAT_WINDOW);

  return {
    mode: options.mode,
    seed,
    difficulty,
    ticketSource,
    selectedEquipmentIds: effectiveEquipmentIds,
    tickets,
    currentIndex: 0,
    score: 0,
    scoreMultiplier,
    streak: 0,
    bestStreak: 0,
    lives: shiftSize,
    resolvedCount: 0,
    failedCount: 0,
    history: [],
    finished: tickets.length === 0,
    recentTicketIds: tickets.map(getTicketUniqueKey),
    recentFaultPairs,
  };
}

export function getCurrentPlantaoTicket(session: PlantaoSessionState): PlantaoTicket | null {
  if (session.finished) {
    return null;
  }
  return session.tickets[session.currentIndex] ?? null;
}

export function resolveCurrentTicket(
  session: PlantaoSessionState,
  elapsedSec: number,
  options?: { readonly hintUsed?: boolean }
): PlantaoSessionState {
  const ticket = getCurrentPlantaoTicket(session);
  if (!ticket) {
    return session;
  }

  const hintUsed = options?.hintUsed ?? false;
  const breakdown = calculatePlantaoPoints({
    basePoints: ticket.basePoints,
    parTimeSec: ticket.parTimeSec,
    elapsedSec,
    streakBefore: session.streak,
    hintUsed,
    multiplier: session.scoreMultiplier,
  });

  const nextStreak = session.streak + 1;
  const bestStreak = Math.max(session.bestStreak, nextStreak);
  const entry: PlantaoHistoryEntry = {
    ticket,
    status: 'RESOLVED',
    timeSec: Math.max(1, Math.round(elapsedSec)),
    pointsEarned: breakdown.total,
    timeBonus: breakdown.timeBonus,
    streakBonus: breakdown.streakBonus,
    hintPenalty: breakdown.hintPenalty,
    hintUsed,
    streakAfter: nextStreak,
  };

  return {
    ...session,
    score: session.score + breakdown.total,
    streak: nextStreak,
    bestStreak,
    resolvedCount: session.resolvedCount + 1,
    history: [...session.history, entry],
  };
}

export function skipOrFailCurrentTicket(
  session: PlantaoSessionState,
  elapsedSec: number,
  reason: 'SKIPPED' | 'FAILED' = 'SKIPPED'
): PlantaoSessionState {
  const ticket = getCurrentPlantaoTicket(session);
  if (!ticket) {
    return session;
  }

  const nextLives =
    session.mode === 'ENDLESS_3_LIVES' ? Math.max(0, session.lives - 1) : session.lives;

  const entry: PlantaoHistoryEntry = {
    ticket,
    status: reason,
    timeSec: Math.max(1, Math.round(elapsedSec)),
    pointsEarned: 0,
    timeBonus: 0,
    streakBonus: 0,
    hintPenalty: 0,
    hintUsed: false,
    streakAfter: 0,
  };

  return {
    ...session,
    streak: 0,
    lives: nextLives,
    failedCount: session.failedCount + 1,
    history: [...session.history, entry],
    finished: session.mode === 'ENDLESS_3_LIVES' && nextLives <= 0,
  };
}

export function advancePlantaoSession(
  session: PlantaoSessionState,
  pool: readonly PlantaoTicket[] = buildPlantaoTicketPool()
): PlantaoSessionState {
  if (session.finished) {
    return session;
  }

  if (session.mode === 'ENDLESS_3_LIVES') {
    if (session.lives <= 0) {
      return { ...session, finished: true };
    }

    let filteredPool = filterTicketPool(pool, {
      equipmentIds: session.selectedEquipmentIds,
      difficulty: session.difficulty,
    });
    if (filteredPool.length === 0) {
      filteredPool = pool;
    }

    const lastTicket = session.tickets[session.tickets.length - 1] ?? null;
    const stepIndex = session.currentIndex + 1;
    const derivedSeed = ((session.seed >>> 0) + Math.imul(stepIndex + 1, 2654435761)) >>> 0;
    const rng = createRng(derivedSeed);

    const pickProcedural =
      session.ticketSource === 'PROCEDURAL_ONLY' ||
      (session.ticketSource === 'HYBRID' && rng.chance(0.5));

    const nextTicket = pickProcedural
      ? generateProceduralTicket({
          seed: derivedSeed,
          allowedEquipmentIds: session.selectedEquipmentIds,
          difficulty: session.difficulty,
          previousEquipmentId: lastTicket ? lastTicket.equipmentId : null,
          recentFaultPairs: session.recentFaultPairs,
        })
      : createNextEndlessTicket(
          filteredPool,
          session.seed,
          stepIndex,
          lastTicket ? lastTicket.equipmentId : null,
          session.recentTicketIds
        );

    if (!nextTicket) {
      return { ...session, finished: true };
    }

    const nextRecent = [...session.recentTicketIds, getTicketUniqueKey(nextTicket)].slice(
      -ENDLESS_ANTI_REPEAT_WINDOW
    );
    const nextFaultPairs = nextTicket.faultCode
      ? [...session.recentFaultPairs, getFaultPairKey(nextTicket.equipmentId, nextTicket.faultCode)].slice(
          -PROCEDURAL_FAULT_ANTI_REPEAT_WINDOW
        )
      : session.recentFaultPairs;

    return {
      ...session,
      tickets: [...session.tickets, nextTicket],
      currentIndex: stepIndex,
      recentTicketIds: nextRecent,
      recentFaultPairs: nextFaultPairs,
    };
  }

  const nextIndex = session.currentIndex + 1;
  if (nextIndex >= session.tickets.length) {
    return { ...session, currentIndex: nextIndex, finished: true };
  }

  return { ...session, currentIndex: nextIndex };
}

export function evaluateAchievements(
  stats: PlantaoStats,
  session?: PlantaoSessionState
): readonly PlantaoAchievementId[] {
  const unlocked = new Set<PlantaoAchievementId>(stats.achievements);

  if (stats.totalResolved >= 1 || (session && session.resolvedCount >= 1)) {
    unlocked.add('PRIMEIRA_OS');
  }

  if (stats.bestStreakEndless >= 5 || (session && session.bestStreak >= 5)) {
    unlocked.add('SEQUENCIA_5');
  }

  const resolvedDistinctEquipments = Object.values(stats.byEquipment).filter(
    (entry) => entry.resolved > 0
  ).length;
  if (resolvedDistinctEquipments >= 5) {
    unlocked.add('ESPECIALISTA_CROSS');
  }

  if (session) {
    if (
      session.history.some(
        (entry) =>
          entry.status === 'RESOLVED' && entry.timeSec <= Math.floor(entry.ticket.parTimeSec * 0.5)
      )
    ) {
      unlocked.add('VELOCISTA');
    }

    if (session.finished) {
      if (
        session.mode === 'CLASSIC_5' &&
        session.resolvedCount === CLASSIC_SHIFT_SIZE &&
        session.failedCount === 0
      ) {
        unlocked.add('SEM_PULAR_5');
      }
      if (session.mode === 'CRISIS_BLITZ' && session.resolvedCount === CRISIS_SHIFT_SIZE) {
        unlocked.add('CRISE_SUPERADA');
      }
      if (session.mode === 'MARATHON_10' && session.resolvedCount >= MARATHON_SHIFT_SIZE) {
        unlocked.add('MARATONA_10');
      }
      if (session.mode === 'DAILY_CHALLENGE' && session.resolvedCount > 0) {
        unlocked.add('DIARIO_OK');
      }
    }
  }

  return Array.from(unlocked);
}

export function createEmptyPlantaoStats(): PlantaoStats {
  return {
    totalResolved: 0,
    bestScoreClassic: 0,
    bestScoreCrisis: 0,
    bestScoreMarathon: 0,
    bestStreakEndless: 0,
    lastDailyDate: null,
    lastDailyScore: 0,
    byEquipment: {},
    recentShifts: [],
    achievements: [],
  };
}

function getSafeStorage(): Storage | null {
  try {
    if (
      typeof globalThis !== 'undefined' &&
      'localStorage' in globalThis &&
      globalThis.localStorage
    ) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function readSafeNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

export function loadPlantaoStats(): PlantaoStats {
  const storage = getSafeStorage();
  if (!storage) {
    return createEmptyPlantaoStats();
  }

  try {
    const raw = storage.getItem(PLANTAO_STATS_STORAGE_KEY);
    if (!raw) {
      return createEmptyPlantaoStats();
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return createEmptyPlantaoStats();
    }

    const record = parsed as Record<string, unknown>;
    const byEquipment: Record<string, PlantaoEquipmentStats> = {};
    if (
      record.byEquipment &&
      typeof record.byEquipment === 'object' &&
      !Array.isArray(record.byEquipment)
    ) {
      for (const [eqId, val] of Object.entries(record.byEquipment as Record<string, unknown>)) {
        if (val && typeof val === 'object' && !Array.isArray(val)) {
          const item = val as Record<string, unknown>;
          byEquipment[eqId] = {
            resolved: readSafeNumber(item.resolved),
            failed: readSafeNumber(item.failed),
          };
        }
      }
    }

    const recentShifts: PlantaoShiftRecord[] = [];
    if (Array.isArray(record.recentShifts)) {
      for (const item of record.recentShifts) {
        if (item && typeof item === 'object' && !Array.isArray(item)) {
          const shift = item as Record<string, unknown>;
          if (typeof shift.id === 'string' && typeof shift.mode === 'string') {
            recentShifts.push({
              id: shift.id,
              mode: shift.mode as PlantaoMode,
              difficulty: (typeof shift.difficulty === 'string'
                ? shift.difficulty
                : 'ALL') as PlantaoDifficulty,
              dateKey: typeof shift.dateKey === 'string' ? shift.dateKey : '',
              timestamp: typeof shift.timestamp === 'string' ? shift.timestamp : '',
              score: readSafeNumber(shift.score),
              resolvedCount: readSafeNumber(shift.resolvedCount),
              failedCount: readSafeNumber(shift.failedCount),
              bestStreak: readSafeNumber(shift.bestStreak),
              scoreMultiplier:
                typeof shift.scoreMultiplier === 'number' && Number.isFinite(shift.scoreMultiplier)
                  ? shift.scoreMultiplier
                  : 1,
            });
          }
        }
      }
    }

    const validAchievementIds = new Set<string>(PLANTAO_ACHIEVEMENTS.map((a) => a.id));
    const achievements: PlantaoAchievementId[] = [];
    if (Array.isArray(record.achievements)) {
      for (const item of record.achievements) {
        if (typeof item === 'string' && validAchievementIds.has(item)) {
          achievements.push(item as PlantaoAchievementId);
        }
      }
    }

    return {
      totalResolved: readSafeNumber(record.totalResolved),
      bestScoreClassic: readSafeNumber(record.bestScoreClassic),
      bestScoreCrisis: readSafeNumber(record.bestScoreCrisis),
      bestScoreMarathon: readSafeNumber(record.bestScoreMarathon),
      bestStreakEndless: readSafeNumber(record.bestStreakEndless),
      lastDailyDate: typeof record.lastDailyDate === 'string' ? record.lastDailyDate : null,
      lastDailyScore: readSafeNumber(record.lastDailyScore),
      byEquipment,
      recentShifts: recentShifts.slice(0, MAX_RECENT_SHIFTS),
      achievements,
    };
  } catch {
    return createEmptyPlantaoStats();
  }
}

export function savePlantaoStats(stats: PlantaoStats): void {
  const storage = getSafeStorage();
  if (!storage) {
    return;
  }

  try {
    storage.setItem(PLANTAO_STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function recordPlantaoTicketResult(
  equipmentId: string,
  resolved: boolean
): PlantaoStats {
  const current = loadPlantaoStats();
  const prevEq = current.byEquipment[equipmentId] ?? { resolved: 0, failed: 0 };

  const baseUpdated: PlantaoStats = {
    ...current,
    totalResolved: current.totalResolved + (resolved ? 1 : 0),
    byEquipment: {
      ...current.byEquipment,
      [equipmentId]: {
        resolved: prevEq.resolved + (resolved ? 1 : 0),
        failed: prevEq.failed + (resolved ? 0 : 1),
      },
    },
  };

  const updated: PlantaoStats = {
    ...baseUpdated,
    achievements: evaluateAchievements(baseUpdated),
  };

  savePlantaoStats(updated);
  return updated;
}

export function recordPlantaoSessionSummary(
  session: PlantaoSessionState,
  now: Date = new Date()
): { readonly stats: PlantaoStats; readonly newlyUnlocked: readonly PlantaoAchievementId[] } {
  const current = loadPlantaoStats();
  const dailyDate = getLocalDateKey(now);

  const shiftRecord: PlantaoShiftRecord = {
    id: `${session.mode}-${session.seed}-${now.getTime()}`,
    mode: session.mode,
    difficulty: session.difficulty,
    dateKey: dailyDate,
    timestamp: now.toISOString(),
    score: session.score,
    resolvedCount: session.resolvedCount,
    failedCount: session.failedCount,
    bestStreak: session.bestStreak,
    scoreMultiplier: session.scoreMultiplier,
  };

  const baseUpdated: PlantaoStats = {
    ...current,
    bestScoreClassic:
      session.mode === 'CLASSIC_5'
        ? Math.max(current.bestScoreClassic, session.score)
        : current.bestScoreClassic,
    bestScoreCrisis:
      session.mode === 'CRISIS_BLITZ'
        ? Math.max(current.bestScoreCrisis, session.score)
        : current.bestScoreCrisis,
    bestScoreMarathon:
      session.mode === 'MARATHON_10'
        ? Math.max(current.bestScoreMarathon, session.score)
        : current.bestScoreMarathon,
    bestStreakEndless:
      session.mode === 'ENDLESS_3_LIVES'
        ? Math.max(current.bestStreakEndless, session.bestStreak)
        : current.bestStreakEndless,
    lastDailyDate: session.mode === 'DAILY_CHALLENGE' ? dailyDate : current.lastDailyDate,
    lastDailyScore:
      session.mode === 'DAILY_CHALLENGE' ? session.score : current.lastDailyScore,
    recentShifts: [shiftRecord, ...current.recentShifts].slice(0, MAX_RECENT_SHIFTS),
  };

  const prevSet = new Set<PlantaoAchievementId>(current.achievements);
  const nextAchievements = evaluateAchievements(baseUpdated, session);
  const newlyUnlocked = nextAchievements.filter((id) => !prevSet.has(id));

  const updated: PlantaoStats = {
    ...baseUpdated,
    achievements: nextAchievements,
  };

  savePlantaoStats(updated);
  return { stats: updated, newlyUnlocked };
}
