import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Heart,
  History,
  Home,
  Infinity as InfinityIcon,
  Layers,
  Lightbulb,
  Play,
  Radio,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Siren,
  SkipForward,
  Trophy,
  User,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { DEFAULT_SIMULATION_TICK_MS } from '../engine/simulator';
import { HmiNetworksWorkspace } from '../equipment/hmi-networks/components/HmiNetworksWorkspace';
import { useHmiStore } from '../equipment/hmi-networks/useHmiStore';
import { InstrumentationPidWorkspace } from '../equipment/instrumentation-pid/components/InstrumentationPidWorkspace';
import { usePidStore } from '../equipment/instrumentation-pid/usePidStore';
import { MotorsWorkspace } from '../equipment/motors/components/MotorsWorkspace';
import { useMotorsStore } from '../equipment/motors/useMotorsStore';
import { PlcWorkspace } from '../equipment/plc/components/PlcWorkspace';
import { usePlcStore } from '../equipment/plc/usePlcStore';
import { PneumaticsWorkspace } from '../equipment/pneumatics/components/PneumaticsWorkspace';
import { usePneumaticsStore } from '../equipment/pneumatics/usePneumaticsStore';
import { SafetyWorkspace } from '../equipment/safety/components/SafetyWorkspace';
import { useSafetyStore } from '../equipment/safety/useSafetyStore';
import { SensorsWorkspace } from '../equipment/sensors/components/SensorsWorkspace';
import { useSensorsStore } from '../equipment/sensors/useSensorsStore';
import { VfdWorkspace } from '../equipment/vfd/components/VfdWorkspace';
import { useVfdStore } from '../equipment/vfd/useVfdStore';
import {
  CLASSIC_SHIFT_SIZE,
  CRISIS_SHIFT_SIZE,
  ENDLESS_INITIAL_LIVES,
  MARATHON_SHIFT_SIZE,
  PLANTAO_ACHIEVEMENTS,
  PLANTAO_HINT_PENALTY,
  advancePlantaoSession,
  createPlantaoSession,
  getCurrentPlantaoTicket,
  getDailyChallengeSeed,
  getDifficultyMultiplier,
  getLocalDateKey,
  loadPlantaoStats,
  recordPlantaoSessionSummary,
  recordPlantaoTicketResult,
  resolveCurrentTicket,
  skipOrFailCurrentTicket,
} from '../modes/plantao-geral/plantaoEngine';
import {
  buildPlantaoTicketPool,
  getEquipmentShortLabel,
  getPlantaoTrackOptions,
} from '../modes/plantao-geral/ticketPool';
import type {
  PlantaoAchievementId,
  PlantaoDifficulty,
  PlantaoMode,
  PlantaoPriority,
  PlantaoSessionState,
  PlantaoStats,
  PlantaoTicket,
  PlantaoTicketSource,
} from '../modes/plantao-geral/types';
import { useIndustrialStore } from '../store/useIndustrialStore';
import { ControlDoor } from './ControlDoor';
import { MotorWidget } from './MotorWidget';
import { MultimeterWidget } from './MultimeterWidget';
import { PanelSVG } from './PanelSVG';
import { Toolbar } from './Toolbar';
import { VisualModeToggle } from './VisualModeToggle';

type PlantaoPhase = 'lobby' | 'dispatch' | 'active' | 'feedback' | 'summary';
type LobbyBottomTab = 'achievements' | 'history';

const MODE_LABELS: Readonly<Record<PlantaoMode, string>> = {
  CLASSIC_5: 'Turno Rápido (5 O.S.)',
  CRISIS_BLITZ: 'Crise na Fábrica (3 Críticas)',
  MARATHON_10: 'Turno Completo (10 O.S.)',
  ENDLESS_3_LIVES: 'Plantão Infinito (3 Vidas)',
  DAILY_CHALLENGE: 'Desafio Diário',
};

const DIFFICULTY_OPTIONS: readonly {
  readonly id: PlantaoDifficulty;
  readonly label: string;
}[] = [
  { id: 'ALL', label: 'Todas' },
  { id: 'JUNIOR', label: 'Júnior' },
  { id: 'PLENO', label: 'Pleno' },
  { id: 'SENIOR', label: 'Sênior' },
];

const TICKET_SOURCE_OPTIONS: readonly {
  readonly id: PlantaoTicketSource;
  readonly label: string;
}[] = [
  { id: 'HYBRID', label: 'Híbrido (Recomendado)' },
  { id: 'MANUAL_ONLY', label: 'Só Manuais (58 O.S.)' },
  { id: 'PROCEDURAL_ONLY', label: 'Só Procedural (RNG)' },
];

const PRIORITY_BADGE_MAP: Readonly<
  Record<PlantaoPriority, { readonly label: string; readonly className: string }>
> = {
  CRITICA: {
    label: 'CRÍTICA',
    className: 'border-red-500/80 bg-red-950/80 text-red-200',
  },
  ALTA: {
    label: 'ALTA',
    className: 'border-amber-500/80 bg-amber-950/80 text-amber-200',
  },
  MEDIA: {
    label: 'MÉDIA',
    className: 'border-sky-500/80 bg-sky-950/80 text-sky-200',
  },
};

const ACHIEVEMENT_ICON_MAP: Readonly<Record<string, LucideIcon>> = {
  Wrench,
  Flame,
  ShieldCheck,
  Siren,
  Award,
  Layers,
  Zap,
  Calendar,
};

const PANEL_LOG_COLOR_MAP = {
  info: 'text-slate-300',
  warning: 'text-amber-300',
  error: 'text-red-300',
  success: 'text-emerald-300',
} as const;

function formatTimer(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function formatDateKey(dateKey: string): string {
  if (dateKey.length !== 8) {
    return dateKey;
  }
  return `${dateKey.slice(6, 8)}/${dateKey.slice(4, 6)}`;
}

function loadEquipmentLevel(ticket: PlantaoTicket): void {
  switch (ticket.equipmentId) {
    case 'panel':
      useIndustrialStore.getState().loadLevel(ticket.levelId, 'panel');
      useIndustrialStore.getState().setActiveView('plantao-geral');
      break;
    case 'sensors':
      useSensorsStore.getState().loadLevel(ticket.levelId);
      break;
    case 'plc':
      usePlcStore.getState().loadLevel(ticket.levelId);
      break;
    case 'vfd':
      useVfdStore.getState().loadLevel(ticket.levelId);
      break;
    case 'motors':
      useMotorsStore.getState().loadLevel(ticket.levelId);
      break;
    case 'pneumatics':
      usePneumaticsStore.getState().loadLevel(ticket.levelId);
      break;
    case 'safety':
      useSafetyStore.getState().loadLevel(ticket.levelId);
      break;
    case 'hmi-networks':
      useHmiStore.getState().loadLevel(ticket.levelId);
      break;
    case 'instrumentation-pid':
      usePidStore.getState().loadLevel(ticket.levelId);
      break;
  }
}

function isEquipmentVictoryAchieved(equipmentId: string): boolean {
  switch (equipmentId) {
    case 'panel':
      return useIndustrialStore.getState().victoryAchieved;
    case 'sensors':
      return useSensorsStore.getState().victoryAchieved;
    case 'plc':
      return usePlcStore.getState().victoryAchieved;
    case 'vfd':
      return useVfdStore.getState().victoryAchieved;
    case 'motors':
      return useMotorsStore.getState().victoryAchieved;
    case 'pneumatics':
      return usePneumaticsStore.getState().victoryAchieved;
    case 'safety':
      return useSafetyStore.getState().victoryAchieved;
    case 'hmi-networks':
      return useHmiStore.getState().victoryAchieved;
    case 'instrumentation-pid':
      return usePidStore.getState().victoryAchieved;
    default:
      return false;
  }
}

function PlantaoPanelSimulator() {
  const tick = useIndustrialStore((s) => s.tick);
  const logs = useIndustrialStore((s) => s.logs);
  const shortCircuit = useIndustrialStore((s) => s.sim.shortCircuit);

  useEffect(() => {
    const id = window.setInterval(() => {
      tick(DEFAULT_SIMULATION_TICK_MS);
    }, DEFAULT_SIMULATION_TICK_MS);
    return () => window.clearInterval(id);
  }, [tick]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 p-2 lg:flex-row">
      <section className="flex min-h-[340px] min-w-0 flex-1 flex-col gap-2 lg:min-h-0">
        <Toolbar />
        {shortCircuit?.active && (
          <div className="flex items-center gap-1.5 rounded border border-red-500/80 bg-red-950/90 px-2.5 py-1 font-mono text-[11px] text-red-200">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            {shortCircuit.message}
          </div>
        )}
        <div className="min-h-[280px] flex-1 lg:min-h-0">
          <PanelSVG />
        </div>
      </section>

      <aside className="flex w-full shrink-0 flex-col gap-2 lg:w-[276px] lg:overflow-y-auto">
        <ControlDoor />
        <MultimeterWidget />
        <MotorWidget />
        <section className="flex min-h-[110px] flex-1 flex-col rounded-lg border border-slate-700 bg-slate-900/90 p-2 shadow">
          <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1">
            <h2 className="font-mono text-[10px] font-bold tracking-wider text-slate-300 uppercase">
              Log de Eventos
            </h2>
            <span className="font-mono text-[10px] text-slate-500">{logs.length}</span>
          </div>
          <ul className="flex-1 space-y-1 overflow-y-auto font-mono text-[10px]">
            {logs.map((entry) => (
              <li
                key={entry.id}
                className={`rounded border border-slate-800/80 bg-slate-950/60 px-1.5 py-1 ${PANEL_LOG_COLOR_MAP[entry.kind]}`}
              >
                <span className="mr-1 text-slate-500">
                  {(entry.timeMs / 1000).toFixed(1)}s
                </span>
                {entry.message}
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  );
}

function ActiveEquipmentRenderer({ equipmentId }: { readonly equipmentId: string }) {
  switch (equipmentId) {
    case 'sensors':
      return <SensorsWorkspace />;
    case 'plc':
      return <PlcWorkspace />;
    case 'vfd':
      return <VfdWorkspace />;
    case 'motors':
      return <MotorsWorkspace />;
    case 'pneumatics':
      return <PneumaticsWorkspace />;
    case 'safety':
      return <SafetyWorkspace />;
    case 'hmi-networks':
      return <HmiNetworksWorkspace />;
    case 'instrumentation-pid':
      return <InstrumentationPidWorkspace />;
    case 'panel':
    default:
      return <PlantaoPanelSimulator />;
  }
}

export function PlantaoGeral() {
  const openHub = useIndustrialStore((s) => s.openHub);

  const ticketPool = useMemo(() => buildPlantaoTicketPool(), []);
  const trackOptions = useMemo(() => getPlantaoTrackOptions(ticketPool), [ticketPool]);
  const allEquipmentIds = useMemo(
    () => trackOptions.map((option) => option.equipmentId),
    [trackOptions]
  );

  const [phase, setPhase] = useState<PlantaoPhase>('lobby');
  const [selectedMode, setSelectedMode] = useState<PlantaoMode>('CLASSIC_5');
  const [selectedDifficulty, setSelectedDifficulty] = useState<PlantaoDifficulty>('ALL');
  const [selectedTicketSource, setSelectedTicketSource] = useState<PlantaoTicketSource>('HYBRID');
  const [selectedEquipments, setSelectedEquipments] = useState<readonly string[]>(allEquipmentIds);
  const [lobbyTab, setLobbyTab] = useState<LobbyBottomTab>('achievements');
  const [stats, setStats] = useState<PlantaoStats>(() => loadPlantaoStats());
  const [session, setSession] = useState<PlantaoSessionState | null>(null);
  const [newlyUnlocked, setNewlyUnlocked] = useState<readonly PlantaoAchievementId[]>([]);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [hintOpen, setHintOpen] = useState<boolean>(false);
  const [validationNotice, setValidationNotice] = useState<string | null>(null);

  const todayKey = getLocalDateKey();
  const dailySeed = getDailyChallengeSeed();
  const currentTicket = session ? getCurrentPlantaoTicket(session) : null;
  const lastHistoryEntry =
    session && session.history.length > 0 ? session.history[session.history.length - 1] : null;

  const toggleEquipmentFilter = (equipmentId: string): void => {
    setSelectedEquipments((prev) => {
      if (prev.includes(equipmentId)) {
        if (prev.length === 1) {
          return prev;
        }
        return prev.filter((id) => id !== equipmentId);
      }
      return [...prev, equipmentId];
    });
  };

  const selectAllEquipments = (): void => {
    setSelectedEquipments(allEquipmentIds);
  };

  const handleStartShift = (): void => {
    soundEngine.unlock();
    const newSession = createPlantaoSession({
      mode: selectedMode,
      difficulty: selectedMode === 'DAILY_CHALLENGE' ? 'ALL' : selectedDifficulty,
      ticketSource: selectedTicketSource,
      selectedEquipmentIds:
        selectedMode === 'DAILY_CHALLENGE' ? allEquipmentIds : selectedEquipments,
      pool: ticketPool,
    });
    setSession(newSession);
    setNewlyUnlocked([]);
    setElapsedSec(0);
    setHintOpen(false);
    setValidationNotice(null);
    setPhase(newSession.tickets.length > 0 ? 'dispatch' : 'lobby');
  };

  const handleAttendTicket = (): void => {
    if (!currentTicket) {
      return;
    }
    soundEngine.unlock();
    loadEquipmentLevel(currentTicket);
    setElapsedSec(0);
    setHintOpen(false);
    setValidationNotice(null);
    setPhase('active');
  };

  const finalizeTicket = useCallback(
    (resolved: boolean, reason: 'SKIPPED' | 'FAILED' = 'SKIPPED'): void => {
      if (!session || !currentTicket) {
        return;
      }
      soundEngine.stopAllContinuous();

      const updatedSession = resolved
        ? resolveCurrentTicket(session, elapsedSec, { hintUsed: hintOpen })
        : skipOrFailCurrentTicket(session, elapsedSec, reason);

      let updatedStats = recordPlantaoTicketResult(currentTicket.equipmentId, resolved);
      if (updatedSession.finished) {
        const saved = recordPlantaoSessionSummary(updatedSession);
        updatedStats = saved.stats;
        setNewlyUnlocked((prev) => Array.from(new Set([...prev, ...saved.newlyUnlocked])));
      }

      setSession(updatedSession);
      setStats(updatedStats);
      setValidationNotice(null);
      setPhase('feedback');
    },
    [session, currentTicket, elapsedSec, hintOpen]
  );

  const handleValidateClick = (): void => {
    if (!currentTicket) {
      return;
    }
    if (isEquipmentVictoryAchieved(currentTicket.equipmentId)) {
      finalizeTicket(true);
      return;
    }
    setValidationNotice(
      'A O.S. ainda não foi solucionada no simulador. Conclua o diagnóstico primeiro.'
    );
  };

  const handleSkipClick = (): void => {
    finalizeTicket(false, 'SKIPPED');
  };

  const handleNextStep = (): void => {
    if (!session) {
      setPhase('lobby');
      return;
    }

    if (session.finished) {
      setPhase('summary');
      return;
    }

    const advanced = advancePlantaoSession(session, ticketPool);
    setSession(advanced);
    setElapsedSec(0);
    setHintOpen(false);
    setValidationNotice(null);

    if (advanced.finished) {
      const saved = recordPlantaoSessionSummary(advanced);
      setStats(saved.stats);
      setNewlyUnlocked((prev) => Array.from(new Set([...prev, ...saved.newlyUnlocked])));
      setPhase('summary');
    } else {
      setPhase('dispatch');
    }
  };

  const handleExitToMenu = (): void => {
    soundEngine.stopAllContinuous();
    openHub();
  };

  useEffect(() => {
    if (phase !== 'active' || !currentTicket) {
      return;
    }

    const timerId = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);

    const watchId = window.setInterval(() => {
      if (isEquipmentVictoryAchieved(currentTicket.equipmentId)) {
        finalizeTicket(true);
      }
    }, 350);

    return () => {
      window.clearInterval(timerId);
      window.clearInterval(watchId);
    };
  }, [phase, currentTicket, finalizeTicket]);

  const equipmentBreakdown = useMemo(() => {
    if (!session) {
      return [];
    }
    const map = new Map<string, { resolved: number; total: number }>();
    for (const entry of session.history) {
      const prev = map.get(entry.ticket.equipmentId) ?? { resolved: 0, total: 0 };
      map.set(entry.ticket.equipmentId, {
        resolved: prev.resolved + (entry.status === 'RESOLVED' ? 1 : 0),
        total: prev.total + 1,
      });
    }
    return Array.from(map.entries()).map(([equipmentId, counts]) => ({
      equipmentId,
      label: getEquipmentShortLabel(equipmentId),
      resolved: counts.resolved,
      total: counts.total,
      pct: counts.total > 0 ? Math.round((counts.resolved / counts.total) * 100) : 0,
    }));
  }, [session]);

  // ========== FASE: ATIVA (Barra superior compacta sobre o simulador real) ==========
  if (phase === 'active' && session && currentTicket) {
    const priorityMeta = PRIORITY_BADGE_MAP[currentTicket.priority];
    const isOverPar = elapsedSec > currentTicket.parTimeSec;
    const progressLabel =
      session.mode === 'ENDLESS_3_LIVES'
        ? `O.S. #${session.currentIndex + 1}`
        : `O.S. ${session.currentIndex + 1}/${session.tickets.length}`;

    return (
      <div className="flex h-screen w-screen flex-col overflow-hidden bg-transparent text-slate-100">
        <header className="surface-metal z-50 flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/50 px-3 py-1.5 shadow-md">
          <div className="flex min-w-0 items-center gap-2 font-mono text-[10px]">
            <span className="flex items-center gap-1 rounded border border-amber-500/60 bg-amber-950/70 px-1.5 py-0.5 font-bold text-amber-300">
              <Radio className="h-3 w-3 animate-pulse" />
              PLANTÃO
            </span>
            <span className="font-bold text-slate-100">{progressLabel}</span>
            <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-slate-300">
              {currentTicket.ticketId}
            </span>
            {currentTicket.isProcedural && (
              <span className="hidden rounded border border-violet-500/50 bg-violet-950/70 px-1.5 py-0.5 font-bold text-violet-200 sm:inline">
                RNG · #SEED-{String(currentTicket.proceduralSeed ?? session.seed).slice(-4)}
              </span>
            )}
            <span className="hidden rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-sky-300 sm:inline">
              {getEquipmentShortLabel(currentTicket.equipmentId)}
            </span>
            <span
              className={`hidden rounded border px-1.5 py-0.5 font-bold md:inline ${priorityMeta.className}`}
            >
              {priorityMeta.label}
            </span>
            {session.scoreMultiplier > 1 && (
              <span className="hidden rounded border border-emerald-500/50 bg-emerald-950/60 px-1.5 py-0.5 font-bold text-emerald-300 lg:inline">
                {session.scoreMultiplier}x
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 font-mono text-[10px]">
            <VisualModeToggle />
            {session.mode === 'ENDLESS_3_LIVES' && (
              <div className="flex items-center gap-1 rounded border border-rose-500/40 bg-rose-950/50 px-1.5 py-0.5 text-rose-300">
                {Array.from({ length: ENDLESS_INITIAL_LIVES }).map((_, idx) => (
                  <Heart
                    key={idx}
                    className={`h-3 w-3 ${idx < session.lives ? 'fill-rose-400 text-rose-400' : 'text-slate-600'}`}
                  />
                ))}
              </div>
            )}
            <span className="flex items-center gap-1 rounded border border-amber-500/40 bg-amber-950/40 px-1.5 py-0.5 text-amber-300">
              <Flame className="h-3 w-3" />
              {session.streak}
            </span>
            <span
              className={`flex items-center gap-1 rounded border px-1.5 py-0.5 font-bold ${
                isOverPar
                  ? 'border-red-500/60 bg-red-950/60 text-red-200'
                  : 'border-slate-700 bg-slate-900 text-emerald-300'
              }`}
              title={`Tempo-alvo: ${formatTimer(currentTicket.parTimeSec)}`}
            >
              <Clock className="h-3 w-3" />
              {formatTimer(elapsedSec)} / {formatTimer(currentTicket.parTimeSec)}
            </span>
            <button
              type="button"
              onClick={() => setHintOpen(true)}
              className={`flex items-center gap-1 rounded border px-2 py-0.5 font-bold transition ${
                hintOpen
                  ? 'border-cyan-400/70 bg-cyan-950/70 text-cyan-200'
                  : 'border-slate-600 bg-slate-800 text-cyan-300 hover:border-cyan-500'
              }`}
              title={`Custo: -${PLANTAO_HINT_PENALTY} pts`}
            >
              <Lightbulb className="h-3 w-3" />
              {hintOpen ? 'Dica Ativa' : `Dica (-${PLANTAO_HINT_PENALTY})`}
            </button>
            <button
              type="button"
              onClick={handleValidateClick}
              className="flex items-center gap-1 rounded border border-emerald-500/80 bg-emerald-600 px-2.5 py-0.5 font-bold text-white transition hover:bg-emerald-500"
            >
              <CheckCircle2 className="h-3 w-3" />
              Concluir / Validar
            </button>
            <button
              type="button"
              onClick={handleSkipClick}
              className="flex items-center gap-1 rounded border border-slate-600 bg-slate-800 px-2 py-0.5 font-bold text-slate-200 transition hover:border-red-400 hover:bg-red-950/60 hover:text-red-200"
            >
              <SkipForward className="h-3 w-3" />
              Pular
            </button>
          </div>
        </header>

        {hintOpen && (
          <div className="flex items-center gap-2 border-b border-cyan-500/40 bg-cyan-950/70 px-3 py-1 font-mono text-[10px] text-cyan-100">
            <Lightbulb className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
            <span>
              <strong className="text-cyan-300">RÁDIO / PROCEDIMENTO:</strong> {currentTicket.hint}
            </span>
          </div>
        )}

        {validationNotice && (
          <div className="flex items-center justify-between gap-2 border-b border-amber-500/40 bg-amber-950/70 px-3 py-1 font-mono text-[10px] text-amber-200">
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              {validationNotice}
            </span>
            <button
              type="button"
              onClick={() => setValidationNotice(null)}
              className="text-amber-300 hover:text-white"
            >
              OK
            </button>
          </div>
        )}

        <div className="relative flex min-h-0 flex-1 flex-col overflow-auto">
          <ActiveEquipmentRenderer equipmentId={currentTicket.equipmentId} />
        </div>
      </div>
    );
  }

  // ========== SHELL PADRÃO (Lobby / Dispatch / Feedback / Summary) ==========
  return (
    <div className="flex min-h-screen w-screen flex-col bg-transparent text-slate-100">
      <header className="surface-metal sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-slate-800 px-3 py-1.5 backdrop-blur">
        <div className="flex items-center gap-2 font-mono">
          <div className="flex h-6 w-6 items-center justify-center rounded border border-amber-500/50 bg-amber-950/60 text-amber-400">
            <Radio className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-bold tracking-wide text-slate-100">
            Plantão Geral · Cross-Track
          </span>
          <span className="hidden rounded border border-amber-500/40 bg-amber-950/50 px-1.5 py-0.5 text-[9px] font-bold text-amber-300 sm:inline">
            {ticketPool.length} O.S. · {trackOptions.length} TRILHAS
          </span>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-[10px]">
          <VisualModeToggle />
          {phase !== 'lobby' && (
            <button
              type="button"
              onClick={() => {
                soundEngine.stopAllContinuous();
                setPhase('lobby');
              }}
              className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-slate-200 hover:bg-slate-700"
            >
              <ArrowLeft className="h-3 w-3" />
              Lobby
            </button>
          )}
          <button
            type="button"
            onClick={handleExitToMenu}
            className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-slate-200 hover:bg-slate-700"
          >
            <Home className="h-3 w-3 text-cyan-400" />
            Voltar ao Menu
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-3 p-3 sm:p-4">
        {/* ---------- LOBBY ---------- */}
        {phase === 'lobby' && (
          <div className="flex flex-col gap-3">
            {/* Resumo de Recordes */}
            <section className="grid grid-cols-2 gap-2 font-mono sm:grid-cols-5">
              <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2 text-center">
                <div className="text-[9px] font-bold text-slate-400 uppercase">Resolvidas</div>
                <div className="mt-0.5 text-base font-bold text-emerald-400">
                  {stats.totalResolved}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2 text-center">
                <div className="text-[9px] font-bold text-slate-400 uppercase">Recorde 5 O.S.</div>
                <div className="mt-0.5 text-base font-bold text-sky-400">
                  {stats.bestScoreClassic}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2 text-center">
                <div className="text-[9px] font-bold text-slate-400 uppercase">Recorde Crise</div>
                <div className="mt-0.5 text-base font-bold text-red-400">
                  {stats.bestScoreCrisis}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2 text-center">
                <div className="text-[9px] font-bold text-slate-400 uppercase">Recorde 10 O.S.</div>
                <div className="mt-0.5 text-base font-bold text-violet-400">
                  {stats.bestScoreMarathon}
                </div>
              </div>
              <div className="col-span-2 rounded-lg border border-slate-800 bg-slate-900/90 p-2 text-center sm:col-span-1">
                <div className="text-[9px] font-bold text-slate-400 uppercase">
                  Melhor Sequência
                </div>
                <div className="mt-0.5 text-base font-bold text-amber-400">
                  {stats.bestStreakEndless}
                </div>
              </div>
            </section>

            {/* Seletor de Modo (5 cards compactos) */}
            <section className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
              <button
                type="button"
                onClick={() => setSelectedMode('CLASSIC_5')}
                className={`flex flex-col justify-between rounded-lg border p-2.5 text-left transition ${
                  selectedMode === 'CLASSIC_5'
                    ? 'border-sky-400 bg-sky-950/40 shadow-[0_0_0_1px_rgba(56,189,248,0.4)]'
                    : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <Zap className="h-4 w-4 text-sky-400" />
                  <span className="rounded border border-sky-500/40 bg-sky-950/70 px-1.5 py-0.5 font-mono text-[9px] font-bold text-sky-300">
                    {CLASSIC_SHIFT_SIZE} O.S.
                  </span>
                </div>
                <div className="mt-2">
                  <h2 className="font-mono text-[11px] font-bold text-slate-100">
                    Turno Rápido
                  </h2>
                  <p className="mt-0.5 text-[10px] leading-tight text-slate-400">
                    5 chamados sem repetir equipamento seguido.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMode('CRISIS_BLITZ')}
                className={`flex flex-col justify-between rounded-lg border p-2.5 text-left transition ${
                  selectedMode === 'CRISIS_BLITZ'
                    ? 'border-red-400 bg-red-950/40 shadow-[0_0_0_1px_rgba(248,113,113,0.4)]'
                    : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <Siren className="h-4 w-4 text-red-400" />
                  <span className="rounded border border-red-500/50 bg-red-950/70 px-1.5 py-0.5 font-mono text-[9px] font-bold text-red-200">
                    1.5x · {CRISIS_SHIFT_SIZE} O.S.
                  </span>
                </div>
                <div className="mt-2">
                  <h2 className="font-mono text-[11px] font-bold text-slate-100">
                    Crise na Fábrica
                  </h2>
                  <p className="mt-0.5 text-[10px] leading-tight text-slate-400">
                    Só O.S. críticas com tempo-alvo apertado.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMode('MARATHON_10')}
                className={`flex flex-col justify-between rounded-lg border p-2.5 text-left transition ${
                  selectedMode === 'MARATHON_10'
                    ? 'border-violet-400 bg-violet-950/40 shadow-[0_0_0_1px_rgba(167,139,250,0.4)]'
                    : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <Layers className="h-4 w-4 text-violet-400" />
                  <span className="rounded border border-violet-500/50 bg-violet-950/70 px-1.5 py-0.5 font-mono text-[9px] font-bold text-violet-200">
                    1.2x · {MARATHON_SHIFT_SIZE} O.S.
                  </span>
                </div>
                <div className="mt-2">
                  <h2 className="font-mono text-[11px] font-bold text-slate-100">
                    Turno Completo
                  </h2>
                  <p className="mt-0.5 text-[10px] leading-tight text-slate-400">
                    Maratona cobrindo todas as trilhas ativas.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMode('ENDLESS_3_LIVES')}
                className={`flex flex-col justify-between rounded-lg border p-2.5 text-left transition ${
                  selectedMode === 'ENDLESS_3_LIVES'
                    ? 'border-rose-400 bg-rose-950/40 shadow-[0_0_0_1px_rgba(251,113,133,0.4)]'
                    : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <InfinityIcon className="h-4 w-4 text-rose-400" />
                  <span className="rounded border border-rose-500/40 bg-rose-950/70 px-1.5 py-0.5 font-mono text-[9px] font-bold text-rose-300">
                    {ENDLESS_INITIAL_LIVES} VIDAS
                  </span>
                </div>
                <div className="mt-2">
                  <h2 className="font-mono text-[11px] font-bold text-slate-100">
                    Plantão Infinito
                  </h2>
                  <p className="mt-0.5 text-[10px] leading-tight text-slate-400">
                    Sem fim até esgotar as 3 vidas disponíveis.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMode('DAILY_CHALLENGE')}
                className={`flex flex-col justify-between rounded-lg border p-2.5 text-left transition ${
                  selectedMode === 'DAILY_CHALLENGE'
                    ? 'border-amber-400 bg-amber-950/40 shadow-[0_0_0_1px_rgba(251,191,36,0.4)]'
                    : 'border-slate-800 bg-slate-900/80 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <Calendar className="h-4 w-4 text-amber-400" />
                  <span className="rounded border border-amber-500/50 bg-amber-950/70 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-300">
                    Hoje · #{dailySeed}
                  </span>
                </div>
                <div className="mt-2">
                  <h2 className="font-mono text-[11px] font-bold text-slate-100">
                    Desafio Diário
                  </h2>
                  <p className="mt-0.5 text-[10px] leading-tight text-slate-400">
                    Mesma lista em {formatDateKey(todayKey)}.
                    {stats.lastDailyDate === todayKey && (
                      <span className="ml-1 font-mono text-emerald-400">
                        ({stats.lastDailyScore} pts)
                      </span>
                    )}
                  </p>
                </div>
              </button>
            </section>

            {/* Fonte de O.S. (RNG Procedural) */}
            <section className="rounded-lg border border-slate-800 bg-slate-900/90 p-2.5">
              <div className="mb-1.5 flex items-center justify-between gap-2 font-mono text-[10px]">
                <span className="font-bold tracking-wider text-slate-300 uppercase">
                  Fonte de O.S.
                </span>
                <span className="text-violet-300">
                  {selectedTicketSource === 'HYBRID'
                    ? '58 manuais + RNG infinito'
                    : selectedTicketSource === 'PROCEDURAL_ONLY'
                      ? '100% dinâmico via seed'
                      : 'Catálogo manual fixo'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-1.5 font-mono text-[10px] sm:grid-cols-3">
                {TICKET_SOURCE_OPTIONS.map((option) => {
                  const active = selectedTicketSource === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSelectedTicketSource(option.id)}
                      className={`rounded border px-2 py-1 font-bold transition ${
                        active
                          ? 'border-violet-400/80 bg-violet-950/70 text-violet-100'
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Controles de Dificuldade e Filtro de Trilhas */}
            <section className="grid grid-cols-1 gap-2 lg:grid-cols-12">
              <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2.5 lg:col-span-4">
                <div className="mb-1.5 font-mono text-[10px] font-bold tracking-wider text-slate-300 uppercase">
                  Dificuldade do Turno
                </div>
                <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
                  {DIFFICULTY_OPTIONS.map((option) => {
                    const active =
                      selectedMode === 'DAILY_CHALLENGE'
                        ? option.id === 'ALL'
                        : selectedDifficulty === option.id;
                    const mult = getDifficultyMultiplier(option.id);
                    return (
                      <button
                        key={option.id}
                        type="button"
                        disabled={selectedMode === 'DAILY_CHALLENGE'}
                        onClick={() => setSelectedDifficulty(option.id)}
                        className={`rounded border px-2 py-1 font-bold transition ${
                          active
                            ? 'border-cyan-400/80 bg-cyan-950/70 text-cyan-200'
                            : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-600'
                        } ${selectedMode === 'DAILY_CHALLENGE' ? 'cursor-default opacity-75' : ''}`}
                      >
                        {option.label} {mult > 1 && <span className="text-emerald-400">{mult}x</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-2.5 lg:col-span-8">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold tracking-wider text-slate-300 uppercase">
                    Trilhas no Sorteio
                    {selectedMode === 'DAILY_CHALLENGE' && (
                      <span className="ml-2 text-amber-400">(fixo no Desafio Diário)</span>
                    )}
                  </span>
                  {selectedMode !== 'DAILY_CHALLENGE' && (
                    <button
                      type="button"
                      onClick={selectAllEquipments}
                      className="font-mono text-[10px] font-bold text-cyan-400 hover:text-cyan-300"
                    >
                      Todas
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {trackOptions.map((option) => {
                    const isActive =
                      selectedMode === 'DAILY_CHALLENGE' ||
                      selectedEquipments.includes(option.equipmentId);
                    return (
                      <button
                        key={option.equipmentId}
                        type="button"
                        disabled={selectedMode === 'DAILY_CHALLENGE'}
                        onClick={() => toggleEquipmentFilter(option.equipmentId)}
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold transition ${
                          isActive
                            ? 'border-amber-500/70 bg-amber-950/60 text-amber-100'
                            : 'border-slate-800 bg-slate-950 text-slate-500 hover:border-slate-600 hover:text-slate-300'
                        } ${selectedMode === 'DAILY_CHALLENGE' ? 'cursor-default opacity-80' : ''}`}
                      >
                        {option.shortLabel}{' '}
                        <span className="text-[9px] opacity-70">({option.ticketCount})</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Botão Iniciar */}
            <button
              type="button"
              onClick={handleStartShift}
              disabled={ticketPool.length === 0}
              className="flex items-center justify-center gap-2 rounded-lg border border-amber-400/80 bg-amber-500 px-4 py-2.5 font-mono text-xs font-bold tracking-wider text-slate-950 uppercase transition hover:bg-amber-400 disabled:opacity-50"
            >
              <Play className="h-4 w-4 fill-current" />
              Iniciar {MODE_LABELS[selectedMode]}
            </button>

            {/* Conquistas & Histórico Recente */}
            <section className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
              <div className="mb-2 flex items-center gap-1.5 border-b border-slate-800 pb-1.5 font-mono text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => setLobbyTab('achievements')}
                  className={`flex items-center gap-1 rounded border px-2 py-0.5 transition ${
                    lobbyTab === 'achievements'
                      ? 'border-amber-500/60 bg-amber-950/60 text-amber-200'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Trophy className="h-3 w-3" />
                  Conquistas ({stats.achievements.length}/{PLANTAO_ACHIEVEMENTS.length})
                </button>
                <button
                  type="button"
                  onClick={() => setLobbyTab('history')}
                  className={`flex items-center gap-1 rounded border px-2 py-0.5 transition ${
                    lobbyTab === 'history'
                      ? 'border-sky-500/60 bg-sky-950/60 text-sky-200'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <History className="h-3 w-3" />
                  Últimos Turnos ({stats.recentShifts.length})
                </button>
              </div>

              {lobbyTab === 'achievements' ? (
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {PLANTAO_ACHIEVEMENTS.map((ach) => {
                    const unlocked = stats.achievements.includes(ach.id);
                    const Icon = ACHIEVEMENT_ICON_MAP[ach.icon] ?? Award;
                    return (
                      <div
                        key={ach.id}
                        className={`rounded border p-2 ${
                          unlocked
                            ? 'border-amber-500/50 bg-amber-950/30'
                            : 'border-slate-800 bg-slate-950/60 opacity-55'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold">
                          <Icon
                            className={`h-3.5 w-3.5 shrink-0 ${unlocked ? 'text-amber-400' : 'text-slate-500'}`}
                          />
                          <span className={unlocked ? 'text-amber-100' : 'text-slate-400'}>
                            {ach.title}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[9px] leading-tight text-slate-400">
                          {ach.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : stats.recentShifts.length === 0 ? (
                <div className="py-3 text-center font-mono text-[10px] text-slate-500">
                  Nenhum turno concluído ainda. Inicie um plantão acima!
                </div>
              ) : (
                <div className="space-y-1">
                  {stats.recentShifts.map((shift) => (
                    <div
                      key={shift.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-800 bg-slate-950/60 px-2.5 py-1.5 font-mono text-[10px]"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500">{formatDateKey(shift.dateKey)}</span>
                        <span className="font-bold text-slate-200">{MODE_LABELS[shift.mode]}</span>
                        {shift.scoreMultiplier > 1 && (
                          <span className="rounded bg-emerald-950/80 px-1 text-[9px] text-emerald-300">
                            {shift.scoreMultiplier}x
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-emerald-400">{shift.resolvedCount} ok</span>
                        <span className="text-rose-400">{shift.failedCount} pul.</span>
                        <span className="font-bold text-amber-400">{shift.score} pts</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ---------- DISPATCH (Card de O.S. estilo Rádio/Terminal) ---------- */}
        {phase === 'dispatch' && session && currentTicket && (
          <section className="mx-auto flex w-full max-w-2xl flex-col gap-3 rounded-xl border border-amber-500/50 bg-slate-900/95 p-4 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5 font-mono">
              <div className="flex items-center gap-2">
                <Radio className="h-4 w-4 animate-pulse text-amber-400" />
                <span className="text-xs font-bold text-amber-300">
                  CHAMADO DE MANUTENÇÃO
                </span>
                {currentTicket.isProcedural && (
                  <span className="rounded border border-violet-500/60 bg-violet-950/70 px-1.5 py-0.5 text-[9px] font-bold text-violet-200">
                    RNG · #SEED-{String(currentTicket.proceduralSeed ?? session.seed).slice(-4)}
                  </span>
                )}
                {session.scoreMultiplier > 1 && (
                  <span className="rounded border border-emerald-500/50 bg-emerald-950/70 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                    {session.scoreMultiplier}x PTS
                  </span>
                )}
              </div>
              <span className="text-[11px] font-bold text-slate-400">
                {session.mode === 'ENDLESS_3_LIVES'
                  ? `O.S. #${session.currentIndex + 1} · ${session.lives} vidas`
                  : `O.S. ${session.currentIndex + 1} de ${session.tickets.length}`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 font-mono text-[11px] sm:grid-cols-4">
              <div className="rounded border border-slate-800 bg-slate-950/70 px-2.5 py-1.5">
                <div className="text-[9px] text-slate-500 uppercase">Ordem</div>
                <div className="font-bold text-slate-100">{currentTicket.ticketId}</div>
              </div>
              <div className="rounded border border-slate-800 bg-slate-950/70 px-2.5 py-1.5">
                <div className="text-[9px] text-slate-500 uppercase">Setor</div>
                <div className="truncate font-bold text-slate-200">{currentTicket.area}</div>
              </div>
              <div className="rounded border border-slate-800 bg-slate-950/70 px-2.5 py-1.5">
                <div className="text-[9px] text-slate-500 uppercase">Prioridade</div>
                <span
                  className={`inline-block rounded border px-1.5 py-0.5 text-[9px] font-bold ${PRIORITY_BADGE_MAP[currentTicket.priority].className}`}
                >
                  {PRIORITY_BADGE_MAP[currentTicket.priority].label}
                </span>
              </div>
              <div className="rounded border border-slate-800 bg-slate-950/70 px-2.5 py-1.5">
                <div className="text-[9px] text-slate-500 uppercase">Tempo-alvo</div>
                <div className="font-bold text-emerald-300">
                  {formatTimer(currentTicket.parTimeSec)}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-800 bg-slate-950/60 px-2.5 py-1.5 font-mono text-[10px]">
              <span className="flex items-center gap-1.5 text-slate-300">
                <User className="h-3.5 w-3.5 text-sky-400" />
                {currentTicket.caller}
              </span>
              <span className="flex items-center gap-1.5 rounded border border-rose-500/40 bg-rose-950/40 px-2 py-0.5 font-bold text-rose-200">
                <ShieldAlert className="h-3 w-3 text-rose-400" />
                {currentTicket.safetyTag}
              </span>
            </div>

            <div className="rounded-lg border border-slate-700 bg-slate-950 p-3">
              <div className="mb-1 flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] text-slate-400">
                <span>
                  EQUIPAMENTO: {getEquipmentShortLabel(currentTicket.equipmentId).toUpperCase()}
                  {currentTicket.assetTag ? ` · ${currentTicket.assetTag}` : ''}
                  {currentTicket.techSpec ? ` (${currentTicket.techSpec})` : ''}
                </span>
                <span>+{currentTicket.basePoints} PTS BASE</span>
              </div>
              <p className="font-mono text-xs leading-relaxed text-amber-100">
                “{currentTicket.symptom}”
              </p>
            </div>

            <button
              type="button"
              onClick={handleAttendTicket}
              className="flex items-center justify-center gap-2 rounded-lg border border-emerald-400/70 bg-emerald-600 px-4 py-2.5 font-mono text-xs font-bold tracking-wider text-white uppercase transition hover:bg-emerald-500"
            >
              Atender Chamado
              <ArrowRight className="h-4 w-4" />
            </button>
          </section>
        )}

        {/* ---------- FEEDBACK PÓS-O.S. ---------- */}
        {phase === 'feedback' && session && lastHistoryEntry && (
          <section className="mx-auto flex w-full max-w-xl flex-col gap-3 rounded-xl border border-slate-700 bg-slate-900/95 p-4 shadow-2xl">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
              {lastHistoryEntry.status === 'RESOLVED' ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              ) : (
                <SkipForward className="h-5 w-5 text-amber-400" />
              )}
              <div>
                <h2 className="font-mono text-sm font-bold text-slate-100">
                  {lastHistoryEntry.status === 'RESOLVED'
                    ? `O.S. Resolvida · ${lastHistoryEntry.ticket.ticketId}`
                    : `O.S. Pulada · ${lastHistoryEntry.ticket.ticketId}`}
                </h2>
                <p className="font-mono text-[10px] text-slate-400">
                  {getEquipmentShortLabel(lastHistoryEntry.ticket.equipmentId)} ·{' '}
                  {lastHistoryEntry.ticket.area}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 font-mono text-center">
              <div className="rounded border border-slate-800 bg-slate-950/70 p-2">
                <div className="text-[9px] text-slate-400 uppercase">Tempo</div>
                <div className="text-sm font-bold text-slate-100">
                  {formatTimer(lastHistoryEntry.timeSec)}
                </div>
                <div className="text-[9px] text-slate-500">
                  Alvo {formatTimer(lastHistoryEntry.ticket.parTimeSec)}
                </div>
              </div>
              <div className="rounded border border-slate-800 bg-slate-950/70 p-2">
                <div className="text-[9px] text-slate-400 uppercase">Pontos</div>
                <div className="text-sm font-bold text-emerald-400">
                  +{lastHistoryEntry.pointsEarned}
                </div>
                {lastHistoryEntry.status === 'RESOLVED' && (
                  <div className="text-[9px] text-slate-500">
                    +{lastHistoryEntry.timeBonus} t · +{lastHistoryEntry.streakBonus} seq
                    {lastHistoryEntry.hintPenalty > 0 && ` · -${lastHistoryEntry.hintPenalty} dica`}
                  </div>
                )}
              </div>
              <div className="rounded border border-slate-800 bg-slate-950/70 p-2">
                <div className="text-[9px] text-slate-400 uppercase">Sequência</div>
                <div className="text-sm font-bold text-amber-400">{session.streak}</div>
                <div className="text-[9px] text-slate-500">Total {session.score} pts</div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNextStep}
              className="flex items-center justify-center gap-2 rounded-lg border border-sky-400/70 bg-sky-600 px-4 py-2 font-mono text-xs font-bold tracking-wider text-white uppercase transition hover:bg-sky-500"
            >
              {session.finished ? 'Ver Placar Final' : 'Próximo Chamado'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </section>
        )}

        {/* ---------- SUMMARY (Fim de Plantão) ---------- */}
        {phase === 'summary' && session && (
          <section className="mx-auto flex w-full max-w-2xl flex-col gap-3 rounded-xl border border-amber-500/40 bg-slate-900/95 p-4 shadow-2xl">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-400" />
                <div>
                  <h2 className="font-mono text-sm font-bold text-slate-100">
                    Placar Final do Plantão
                  </h2>
                  <p className="font-mono text-[10px] text-slate-400">
                    {MODE_LABELS[session.mode]}
                    {session.scoreMultiplier > 1 && ` · ${session.scoreMultiplier}x`}
                    {session.mode === 'DAILY_CHALLENGE' && ` · #${session.seed}`}
                  </p>
                </div>
              </div>
              <div className="text-right font-mono">
                <div className="text-xl font-bold text-amber-400">{session.score}</div>
                <div className="text-[9px] text-slate-500 uppercase">Pontos</div>
              </div>
            </div>

            {newlyUnlocked.length > 0 && (
              <div className="rounded-lg border border-amber-400/60 bg-amber-950/35 p-2.5">
                <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold text-amber-300 uppercase">
                  <Award className="h-3.5 w-3.5" />
                  Novas Conquistas Desbloqueadas!
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {newlyUnlocked.map((id) => {
                    const def = PLANTAO_ACHIEVEMENTS.find((a) => a.id === id);
                    if (!def) {
                      return null;
                    }
                    return (
                      <span
                        key={id}
                        className="rounded border border-amber-500/50 bg-amber-950/70 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-100"
                      >
                        ★ {def.title}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 font-mono text-center">
              <div className="rounded border border-slate-800 bg-slate-950/70 p-2">
                <div className="text-[9px] text-slate-400 uppercase">Resolvidas</div>
                <div className="text-base font-bold text-emerald-400">
                  {session.resolvedCount}
                </div>
              </div>
              <div className="rounded border border-slate-800 bg-slate-950/70 p-2">
                <div className="text-[9px] text-slate-400 uppercase">Puladas</div>
                <div className="text-base font-bold text-rose-400">{session.failedCount}</div>
              </div>
              <div className="rounded border border-slate-800 bg-slate-950/70 p-2">
                <div className="text-[9px] text-slate-400 uppercase">Melhor Streak</div>
                <div className="text-base font-bold text-amber-400">{session.bestStreak}</div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
              <div className="mb-2 font-mono text-[10px] font-bold tracking-wider text-slate-300 uppercase">
                Aproveitamento por Equipamento
              </div>
              <div className="space-y-1.5">
                {equipmentBreakdown.map((item) => (
                  <div key={item.equipmentId} className="font-mono text-[10px]">
                    <div className="mb-0.5 flex items-center justify-between text-slate-300">
                      <span>{item.label}</span>
                      <span>
                        {item.resolved}/{item.total} ({item.pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-emerald-400 transition-all"
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleStartShift}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-amber-400/70 bg-amber-500 px-3 py-2 font-mono text-xs font-bold text-slate-950 uppercase transition hover:bg-amber-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Novo Plantão
              </button>
              <button
                type="button"
                onClick={handleExitToMenu}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 font-mono text-xs font-bold text-slate-200 uppercase transition hover:bg-slate-700"
              >
                <Home className="h-3.5 w-3.5 text-cyan-400" />
                Voltar ao Menu
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
