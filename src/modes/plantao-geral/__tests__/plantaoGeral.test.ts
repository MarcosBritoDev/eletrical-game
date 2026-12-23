import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { EquipmentTrack } from '../../../equipment/registry';
import {
  CLASSIC_SHIFT_SIZE,
  CRISIS_SHIFT_SIZE,
  ENDLESS_INITIAL_LIVES,
  MARATHON_SHIFT_SIZE,
  PLANTAO_HINT_PENALTY,
  PLANTAO_STATS_STORAGE_KEY,
  advancePlantaoSession,
  calculatePlantaoPoints,
  createEmptyPlantaoStats,
  createPlantaoSession,
  getDailyChallengeSeed,
  getLocalDateKey,
  loadPlantaoStats,
  recordPlantaoSessionSummary,
  recordPlantaoTicketResult,
  resolveCurrentTicket,
  skipOrFailCurrentTicket,
} from '../plantaoEngine';
import {
  generateProceduralBatch,
  generateProceduralTicket,
  getFaultPairKey,
} from '../proceduralTicketGenerator';
import { buildPlantaoTicketPool, filterTicketPool } from '../ticketPool';
import type { PlantaoTicket } from '../types';

class MemoryStorage implements Storage {
  private readonly store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? (this.store.get(key) ?? null) : null;
  }

  key(index: number): string | null {
    const keys = Array.from(this.store.keys());
    return keys[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

const SAMPLE_POOL: readonly PlantaoTicket[] = [
  {
    ticketId: 'OS-2026-0101',
    equipmentId: 'panel',
    levelId: 'm4-plantao-bobina-aberta',
    title: 'Plantão: Bobina Aberta',
    symptom: 'Contator não atraca.',
    area: 'Painel Principal',
    priority: 'CRITICA',
    parTimeSec: 150,
    basePoints: 300,
    caller: 'Op. Marcos · Turno B',
    safetyTag: 'LOTO Recomendado',
    hint: 'Meça VAC na alimentação antes de desligar para continuidade.',
  },
  {
    ticketId: 'OS-2026-0501',
    equipmentId: 'sensors',
    levelId: 's14-os501-sensor-apagado',
    title: 'O.S. 501',
    symptom: 'Sem detecção de peça.',
    area: 'Linha de Envase',
    priority: 'ALTA',
    parTimeSec: 150,
    basePoints: 220,
    caller: 'Líder Ana · Linha 02',
    safetyTag: 'Circuito 24 Vcc',
    hint: 'Verifique alimentação 24 Vcc e 0 V nos bornes.',
  },
  {
    ticketId: 'OS-2026-0601',
    equipmentId: 'plc',
    levelId: 'p24-os601-entrada-morta',
    title: 'O.S. 601',
    symptom: 'Entrada digital não responde.',
    area: 'Painel CLP-01',
    priority: 'CRITICA',
    parTimeSec: 180,
    basePoints: 300,
    caller: 'Supervisão · Sala 01',
    safetyTag: 'Atenção: Máquina Online',
    hint: 'Compare I/O físico com a lógica Ladder.',
  },
  {
    ticketId: 'OS-2026-0701',
    equipmentId: 'vfd',
    levelId: 'v24-os701-oc-rampa',
    title: 'O.S. 701',
    symptom: 'Alarme na partida.',
    area: 'Casa de Bombas',
    priority: 'CRITICA',
    parTimeSec: 150,
    basePoints: 300,
    caller: 'Op. Ricardo · Envase',
    safetyTag: 'Barramento CC Energizado',
    hint: 'Leia o código de falha no display e revise parâmetros.',
  },
  {
    ticketId: 'OS-2026-0801',
    equipmentId: 'motors',
    levelId: 'm18-os801-motor-umido',
    title: 'O.S. 801',
    symptom: 'Falha no teste de bancada.',
    area: 'Compressor 01',
    priority: 'MEDIA',
    parTimeSec: 120,
    basePoints: 160,
    caller: 'Téc. Camila · Ronda',
    safetyTag: 'Risco de Queima / Isolação',
    hint: 'Faça leitura com megômetro e ohmímetro antes de liberar.',
  },
];

describe('Plantão Geral — Ticket Pool (src/modes/plantao-geral/ticketPool.ts)', () => {
  it('varre as trilhas ativas, ignora vazias e preenche metadados de rádio/segurança', () => {
    const emptyTrack: EquipmentTrack = {
      id: 'safety',
      title: 'Segurança Vazia',
      subtitle: 'Sem fases',
      badge: '0 FASES',
      status: 'ACTIVE',
      accentColor: 'text-rose-400',
      totalLevels: 0,
      levels: [],
      moduleTitles: {},
    };

    expect(buildPlantaoTicketPool([emptyTrack])).toEqual([]);

    const realPool = buildPlantaoTicketPool();
    expect(realPool.length).toBeGreaterThanOrEqual(50);
    expect(realPool.some((t) => t.equipmentId === 'panel')).toBe(true);
    expect(realPool.some((t) => t.equipmentId === 'foundations')).toBe(false);

    for (const ticket of realPool) {
      expect(ticket.symptom.length).toBeGreaterThan(10);
      expect(ticket.caller.length).toBeGreaterThan(3);
      expect(ticket.safetyTag.length).toBeGreaterThan(3);
      expect(ticket.hint.length).toBeGreaterThan(10);
    }
  });

  it('filtra corretamente por equipamentos selecionados', () => {
    const filtered = filterTicketPool(SAMPLE_POOL, {
      equipmentIds: ['panel', 'vfd'],
    });
    expect(filtered).toHaveLength(2);
    expect(filtered.every((t) => t.equipmentId === 'panel' || t.equipmentId === 'vfd')).toBe(true);
  });
});

describe('Plantão Geral — Engine (src/modes/plantao-geral/plantaoEngine.ts)', () => {
  const originalLocalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');

  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: new MemoryStorage(),
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    if (originalLocalStorage) {
      Object.defineProperty(globalThis, 'localStorage', originalLocalStorage);
    } else {
      Reflect.deleteProperty(globalThis, 'localStorage');
    }
  });

  it('DAILY_CHALLENGE é determinístico para a mesma data local', () => {
    const fixedDate = new Date(2026, 11, 23, 9, 30, 0);
    expect(getLocalDateKey(fixedDate)).toBe('20261223');
    expect(getDailyChallengeSeed(fixedDate)).toBe(20261223);

    const sessionA = createPlantaoSession({
      mode: 'DAILY_CHALLENGE',
      pool: SAMPLE_POOL,
      now: fixedDate,
    });
    const sessionB = createPlantaoSession({
      mode: 'DAILY_CHALLENGE',
      pool: SAMPLE_POOL,
      now: fixedDate,
    });

    expect(sessionA.seed).toBe(sessionB.seed);
    expect(sessionA.tickets.map((t) => `${t.equipmentId}:${t.levelId}`)).toEqual(
      sessionB.tickets.map((t) => `${t.equipmentId}:${t.levelId}`)
    );
  });

  it('CLASSIC_5 não repete o mesmo equipamento duas vezes seguidas quando há múltiplas trilhas', () => {
    for (let seed = 100; seed < 130; seed += 1) {
      const session = createPlantaoSession({
        mode: 'CLASSIC_5',
        seed,
        pool: SAMPLE_POOL,
      });

      expect(session.tickets).toHaveLength(CLASSIC_SHIFT_SIZE);
      for (let i = 1; i < session.tickets.length; i += 1) {
        expect(session.tickets[i].equipmentId).not.toBe(session.tickets[i - 1].equipmentId);
      }
    }
  });

  it('CRISIS_BLITZ usa só O.S. críticas com multiplicador 1.5x e tempo apertado', () => {
    const session = createPlantaoSession({
      mode: 'CRISIS_BLITZ',
      seed: 777,
      pool: SAMPLE_POOL,
    });

    expect(session.tickets).toHaveLength(CRISIS_SHIFT_SIZE);
    expect(session.scoreMultiplier).toBe(1.5);
    expect(session.tickets.every((t) => t.priority === 'CRITICA')).toBe(true);
    expect(session.tickets[0].parTimeSec).toBeLessThan(180);
  });

  it('MARATHON_10 gera 10 chamados com multiplicador 1.2x e cobre várias trilhas', () => {
    const session = createPlantaoSession({
      mode: 'MARATHON_10',
      seed: 2026,
      pool: SAMPLE_POOL,
    });

    expect(session.tickets).toHaveLength(MARATHON_SHIFT_SIZE);
    expect(session.scoreMultiplier).toBe(1.2);
    const distinct = new Set(session.tickets.map((t) => t.equipmentId));
    expect(distinct.size).toBe(SAMPLE_POOL.length);
  });

  it('ENDLESS_3_LIVES começa com 3 vidas, consome vidas ao pular e gera tickets sob demanda', () => {
    let session = createPlantaoSession({
      mode: 'ENDLESS_3_LIVES',
      seed: 4242,
      pool: SAMPLE_POOL,
    });

    expect(session.lives).toBe(ENDLESS_INITIAL_LIVES);
    expect(session.tickets).toHaveLength(1);

    session = resolveCurrentTicket(session, 90);
    expect(session.streak).toBe(1);
    expect(session.resolvedCount).toBe(1);

    session = advancePlantaoSession(session, SAMPLE_POOL);
    expect(session.tickets).toHaveLength(2);
    expect(session.tickets[1].equipmentId).not.toBe(session.tickets[0].equipmentId);

    session = skipOrFailCurrentTicket(session, 30);
    expect(session.lives).toBe(2);
    expect(session.streak).toBe(0);

    session = advancePlantaoSession(session, SAMPLE_POOL);
    session = skipOrFailCurrentTicket(session, 20);
    session = advancePlantaoSession(session, SAMPLE_POOL);
    session = skipOrFailCurrentTicket(session, 10);

    expect(session.lives).toBe(0);
    expect(session.finished).toBe(true);
  });

  it('calcula pontuação com bônus de tempo, streak, penalidade de dica e multiplicador', () => {
    const slowFirst = calculatePlantaoPoints({
      basePoints: 200,
      parTimeSec: 120,
      elapsedSec: 150,
      streakBefore: 0,
    });
    expect(slowFirst.timeBonus).toBe(0);
    expect(slowFirst.streakBonus).toBe(0);
    expect(slowFirst.total).toBe(200);

    const fastWithStreakAndHint = calculatePlantaoPoints({
      basePoints: 200,
      parTimeSec: 120,
      elapsedSec: 80,
      streakBefore: 2,
      hintUsed: true,
      multiplier: 1.5,
    });
    expect(fastWithStreakAndHint.timeBonus).toBe(60);
    expect(fastWithStreakAndHint.streakBonus).toBe(80);
    expect(fastWithStreakAndHint.hintPenalty).toBe(PLANTAO_HINT_PENALTY);
    expect(fastWithStreakAndHint.total).toBe(Math.round((200 + 60 + 80 - PLANTAO_HINT_PENALTY) * 1.5));
  });

  it('persiste estatísticas, histórico de turnos e conquistas com segurança no localStorage', () => {
    expect(loadPlantaoStats()).toEqual(createEmptyPlantaoStats());

    globalThis.localStorage.setItem(PLANTAO_STATS_STORAGE_KEY, '{json-corrompido');
    expect(loadPlantaoStats()).toEqual(createEmptyPlantaoStats());

    globalThis.localStorage.clear();
    recordPlantaoTicketResult('panel', true);
    recordPlantaoTicketResult('panel', false);
    recordPlantaoTicketResult('vfd', true);

    const statsAfterTickets = loadPlantaoStats();
    expect(statsAfterTickets.totalResolved).toBe(2);
    expect(statsAfterTickets.byEquipment.panel).toEqual({ resolved: 1, failed: 1 });
    expect(statsAfterTickets.byEquipment.vfd).toEqual({ resolved: 1, failed: 0 });
    expect(statsAfterTickets.achievements).toContain('PRIMEIRA_OS');

    let crisisSession = createPlantaoSession({
      mode: 'CRISIS_BLITZ',
      seed: 99,
      pool: SAMPLE_POOL,
    });
    crisisSession = resolveCurrentTicket(crisisSession, 40);
    crisisSession = advancePlantaoSession(crisisSession, SAMPLE_POOL);
    crisisSession = resolveCurrentTicket(crisisSession, 50);
    crisisSession = advancePlantaoSession(crisisSession, SAMPLE_POOL);
    crisisSession = resolveCurrentTicket(crisisSession, 60);
    crisisSession = advancePlantaoSession(crisisSession, SAMPLE_POOL);

    expect(crisisSession.finished).toBe(true);
    const { stats, newlyUnlocked } = recordPlantaoSessionSummary(crisisSession);
    expect(stats.bestScoreCrisis).toBe(crisisSession.score);
    expect(stats.recentShifts).toHaveLength(1);
    expect(newlyUnlocked).toContain('CRISE_SUPERADA');
    expect(newlyUnlocked).toContain('VELOCISTA');
  });
});

describe('Plantão Geral — RNG Procedural (src/modes/plantao-geral/proceduralTicketGenerator.ts)', () => {
  it('mesma seed gera exatamente o mesmo ticket procedural (determinismo)', () => {
    const ticketA = generateProceduralTicket({
      seed: 9412,
      difficulty: 'PLENO',
    });
    const ticketB = generateProceduralTicket({
      seed: 9412,
      difficulty: 'PLENO',
    });

    expect(ticketA).toEqual(ticketB);
    expect(ticketA.ticketId).toMatch(/^PROC-\d{4}$/);
    expect(ticketA.isProcedural).toBe(true);
    expect(ticketA.proceduralSeed).toBe(9412);
  });

  it('em 50 tickets seguidos, nenhum repete (equipmentId, faultCode) consecutivamente', () => {
    const batch = generateProceduralBatch({
      seed: 202612,
      count: 50,
    });

    expect(batch).toHaveLength(50);

    for (let i = 0; i < batch.length; i += 1) {
      const ticket = batch[i];
      expect(ticket.symptom.trim().length).toBeGreaterThan(10);
      expect(ticket.hint.trim().length).toBeGreaterThan(10);
      expect(ticket.safetyTag.trim().length).toBeGreaterThan(3);
      expect(ticket.faultCode).toBeTruthy();

      if (i > 0) {
        const prev = batch[i - 1];
        expect(getFaultPairKey(ticket.equipmentId, ticket.faultCode ?? '')).not.toBe(
          getFaultPairKey(prev.equipmentId, prev.faultCode ?? '')
        );
      }
    }
  });

  it('integra PROCEDURAL_ONLY e HYBRID sem quebrar modos existentes ouEndless', () => {
    const proceduralClassic = createPlantaoSession({
      mode: 'CLASSIC_5',
      ticketSource: 'PROCEDURAL_ONLY',
      seed: 5555,
      pool: SAMPLE_POOL,
    });
    expect(proceduralClassic.tickets).toHaveLength(CLASSIC_SHIFT_SIZE);
    expect(proceduralClassic.tickets.every((t) => t.isProcedural === true)).toBe(true);

    let endlessProcedural = createPlantaoSession({
      mode: 'ENDLESS_3_LIVES',
      ticketSource: 'PROCEDURAL_ONLY',
      seed: 8888,
      pool: SAMPLE_POOL,
    });
    expect(endlessProcedural.tickets[0].isProcedural).toBe(true);

    endlessProcedural = resolveCurrentTicket(endlessProcedural, 70);
    endlessProcedural = advancePlantaoSession(endlessProcedural, SAMPLE_POOL);
    expect(endlessProcedural.tickets).toHaveLength(2);
    expect(endlessProcedural.tickets[1].isProcedural).toBe(true);

    const hybridSession = createPlantaoSession({
      mode: 'MARATHON_10',
      ticketSource: 'HYBRID',
      seed: 31415,
      pool: SAMPLE_POOL,
    });
    expect(hybridSession.tickets).toHaveLength(MARATHON_SHIFT_SIZE);
  });
});
