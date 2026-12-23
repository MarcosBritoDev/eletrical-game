import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  BookOpenText,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Flame,
  GraduationCap,
  Home,
  Infinity as InfinityIcon,
  Lightbulb,
  MessageSquareQuote,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Square,
  Trophy,
  XCircle,
} from 'lucide-react';
import { generateInfiniteCase, generateShiftCases } from '../modes/inspection-desk/caseGenerator';
import { createRng, generateDisplaySeed, type Rng } from '../modes/inspection-desk/rng';
import { getCategoriesForDay, getRulesForDay } from '../modes/inspection-desk/rulesCatalog';
import {
  DAY_CASE_COUNT,
  INFINITE_MAX_ACCIDENTS,
  INFINITE_STREAK_BONUS,
  INFINITE_STREAK_STEP,
  applyJudgmentToShift,
  createInitialShiftState,
  getTutorialCoachmark,
  judgeCase,
  loadInfiniteBest,
  loadShiftProgress,
  recordInfiniteResult,
  recordShiftCompletion,
  toggleSelectedField,
  type InfiniteBestRecord,
  type JudgmentAction,
  type JudgmentResult,
  type ShiftProgress,
  type ShiftState,
} from '../modes/inspection-desk/shiftEngine';
import {
  RULE_CATEGORY_LABELS,
  type InspectionDocument,
  type InspectionDocumentType,
  type RuleCategory,
  type ShiftDay,
} from '../modes/inspection-desk/types';
import { useIndustrialStore } from '../store/useIndustrialStore';
import { TheoryBibleModal } from './TheoryBibleModal';
import { VisualModeToggle } from './VisualModeToggle';

const DOC_TYPE_STYLE: Readonly<Record<InspectionDocumentType, { accent: string; badge: string }>> = {
  OS: { accent: 'border-sky-500/40', badge: 'bg-sky-950/70 text-sky-300 border-sky-700/60' },
  FIELD_REPORT: {
    accent: 'border-amber-500/40',
    badge: 'bg-amber-950/70 text-amber-300 border-amber-700/60',
  },
  NAMEPLATE: {
    accent: 'border-orange-500/40',
    badge: 'bg-orange-950/70 text-orange-300 border-orange-700/60',
  },
  LOTO_PERMIT: {
    accent: 'border-rose-500/40',
    badge: 'bg-rose-950/70 text-rose-300 border-rose-700/60',
  },
  VFD_PRINT: {
    accent: 'border-violet-500/40',
    badge: 'bg-violet-950/70 text-violet-300 border-violet-700/60',
  },
  NETWORK_CONFIG: {
    accent: 'border-cyan-500/40',
    badge: 'bg-cyan-950/70 text-cyan-300 border-cyan-700/60',
  },
};

function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatCredits(value: number): string {
  const abs = Math.abs(value);
  return `${value < 0 ? '-' : ''}R$ ${abs}`;
}

interface DocumentCardProps {
  readonly doc: InspectionDocument;
  readonly lupaActive: boolean;
  readonly selectedFields: readonly string[];
  readonly onToggleField: (fieldId: string) => void;
  readonly seedBadge?: number;
}

function DocumentCard({
  doc,
  lupaActive,
  selectedFields,
  onToggleField,
  seedBadge,
}: DocumentCardProps) {
  const style = DOC_TYPE_STYLE[doc.type];

  return (
    <article
      className={`flex flex-col rounded-lg border bg-slate-900/95 shadow-sm ${style.accent}`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/60 px-2.5 py-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <FileText className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <h3 className="truncate font-mono text-[11px] font-bold text-slate-100">{doc.title}</h3>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {doc.type === 'OS' && seedBadge !== undefined && (
            <span className="font-mono text-[9px] text-slate-500">#SEED-{seedBadge}</span>
          )}
          <span className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold ${style.badge}`}>
            {doc.type.replace('_', ' ')}
          </span>
        </div>
      </div>

      <div className="flex-1 divide-y divide-slate-800/80 p-2">
        {doc.fields.map((field) => {
          const isSelected = selectedFields.includes(field.id);
          const isClickable = lupaActive && Boolean(field.highlightable);

          return (
            <button
              key={field.id}
              type="button"
              disabled={!isClickable}
              onClick={() => isClickable && onToggleField(field.id)}
              className={`flex w-full items-center justify-between gap-2 rounded px-2 py-1.5 text-left transition ${
                isSelected
                  ? 'bg-amber-500/20 ring-1 ring-amber-400'
                  : isClickable
                    ? 'cursor-pointer hover:bg-amber-500/10 hover:ring-1 hover:ring-amber-500/50'
                    : 'cursor-default'
              }`}
            >
              <span className="text-[10px] font-medium text-slate-400">{field.label}</span>
              <span className="flex items-center gap-1.5 text-right font-mono text-[11px] font-bold text-slate-100">
                {field.value}
                {isSelected && (
                  <span className="rounded bg-amber-400 px-1 py-0.5 text-[8px] font-extrabold text-slate-950">
                    LUPA
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {(doc.date || doc.signature !== undefined || doc.type === 'LOTO_PERMIT') && (
        <div className="flex items-center justify-between gap-2 border-t border-slate-800 bg-slate-950/40 px-2.5 py-1 font-mono text-[9px] text-slate-400">
          <span>Data: {doc.date ?? '—'}</span>
          <span className="truncate">
            Ass.: {doc.signature ? doc.signature : 'SEM ASSINATURA'}
          </span>
        </div>
      )}
    </article>
  );
}

export function InspectionDesk() {
  const openHub = useIndustrialStore((s) => s.openHub);

  const [progress, setProgress] = useState<ShiftProgress>(() => loadShiftProgress());
  const [infiniteBest, setInfiniteBest] = useState<InfiniteBestRecord>(() => loadInfiniteBest());
  const [gameMode, setGameMode] = useState<'campaign' | 'infinite'>('campaign');
  const [shift, setShift] = useState<ShiftState>(() => createInitialShiftState(1));
  const [cases, setCases] = useState(() => generateShiftCases(1, DAY_CASE_COUNT[1]));
  const [lastResult, setLastResult] = useState<JudgmentResult | null>(null);
  const [streakBonusAwarded, setStreakBonusAwarded] = useState(false);
  const [streak, setStreak] = useState(0);
  const [bestRunStreak, setBestRunStreak] = useState(0);
  const [infiniteCaseCount, setInfiniteCaseCount] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<RuleCategory | 'ALL'>('ALL');
  const [docViewMode, setDocViewMode] = useState<'grid' | 'tabs'>('grid');
  const [activeDocIndex, setActiveDocIndex] = useState(0);
  const [theoryOpen, setTheoryOpen] = useState(false);

  const infiniteRngRef = useRef<Rng | null>(null);
  const infiniteSeedRef = useRef<number>(0);
  const recentRuleIdsRef = useRef<string[]>([]);

  const isInfinite = gameMode === 'infinite';
  const currentCase = cases[shift.currentIndex] ?? null;
  const activeRules = useMemo(() => getRulesForDay(shift.day), [shift.day]);
  const categories = useMemo(() => getCategoriesForDay(shift.day), [shift.day]);
  const filteredRules =
    selectedCategory === 'ALL'
      ? activeRules
      : activeRules.filter((rule) => rule.category === selectedCategory);

  const finishShift = useCallback(
    (day: ShiftDay, credits: number, infiniteMode: boolean, runBestStreak: number) => {
      if (infiniteMode) {
        const updated = recordInfiniteResult(runBestStreak, credits);
        setInfiniteBest(updated);
      } else {
        const updated = recordShiftCompletion(day, credits);
        setProgress(updated);
      }
      setShift((prev) => ({ ...prev, finished: true, inspectMode: 'NONE' }));
    },
    []
  );

  // Cronômetro do turno (desativado no Dia 0 — Tutorial, no Plantão Infinito e enquanto a Teoria estiver aberta)
  useEffect(() => {
    if (
      isInfinite ||
      theoryOpen ||
      shift.finished ||
      lastResult !== null ||
      shift.timeLeftSec === null
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setShift((prev) => {
        if (prev.finished || prev.timeLeftSec === null) {
          return prev;
        }
        if (prev.timeLeftSec <= 1) {
          const updated = recordShiftCompletion(prev.day, prev.credits);
          setProgress(updated);
          return { ...prev, timeLeftSec: 0, finished: true, inspectMode: 'NONE' };
        }
        return { ...prev, timeLeftSec: prev.timeLeftSec - 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isInfinite, theoryOpen, shift.finished, shift.timeLeftSec, lastResult]);

  const startDay = useCallback((day: ShiftDay) => {
    setGameMode('campaign');
    setCases(generateShiftCases(day, DAY_CASE_COUNT[day]));
    setShift(createInitialShiftState(day));
    setLastResult(null);
    setStreakBonusAwarded(false);
    setStreak(0);
    setBestRunStreak(0);
    setSelectedCategory('ALL');
    setActiveDocIndex(0);
  }, []);

  const startInfinite = useCallback((seedOverride?: number) => {
    const seed = seedOverride ?? generateDisplaySeed();
    const rng = createRng(seed);
    infiniteRngRef.current = rng;
    infiniteSeedRef.current = seed;
    recentRuleIdsRef.current = [];

    const firstCase = generateInfiniteCase(rng, 0, [], seed);
    if (firstCase.discrepancy) {
      recentRuleIdsRef.current = [firstCase.discrepancy.id];
    }

    setGameMode('infinite');
    setCases([firstCase]);
    setInfiniteCaseCount(1);
    setShift({
      ...createInitialShiftState(5),
      timeLeftSec: null,
    });
    setLastResult(null);
    setStreakBonusAwarded(false);
    setStreak(0);
    setBestRunStreak(0);
    setSelectedCategory('ALL');
    setActiveDocIndex(0);
  }, []);

  const handleToggleLupa = (): void => {
    setShift((prev) => ({
      ...prev,
      inspectMode: prev.inspectMode === 'SELECTING' ? 'NONE' : 'SELECTING',
    }));
  };

  const handleToggleField = (fieldId: string): void => {
    setShift((prev) => ({
      ...prev,
      selectedFields: toggleSelectedField(prev.selectedFields, fieldId),
    }));
  };

  const handleStamp = (action: JudgmentAction): void => {
    if (!currentCase || lastResult || shift.finished) {
      return;
    }
    const result = judgeCase(currentCase, action, shift.selectedFields);
    let nextState = applyJudgmentToShift(shift, result);
    let earnedStreakBonus = false;

    if (isInfinite) {
      const isCorrect =
        result.outcome === 'APPROVE_CORRECT' ||
        result.outcome === 'BLOCK_CORRECT_EXACT' ||
        result.outcome === 'BLOCK_PARTIAL';
      if (isCorrect) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        setBestRunStreak((prev) => Math.max(prev, nextStreak));
        if (nextStreak % INFINITE_STREAK_STEP === 0) {
          earnedStreakBonus = true;
          nextState = {
            ...nextState,
            credits: nextState.credits + INFINITE_STREAK_BONUS,
          };
        }
      } else {
        setStreak(0);
      }
    }

    setStreakBonusAwarded(earnedStreakBonus);
    setShift(nextState);
    setLastResult(result);
  };

  const handleNextCase = (): void => {
    setLastResult(null);
    setStreakBonusAwarded(false);
    setActiveDocIndex(0);

    if (isInfinite) {
      if (shift.accidents >= INFINITE_MAX_ACCIDENTS) {
        finishShift(shift.day, shift.credits, true, bestRunStreak);
        return;
      }
      const rng = infiniteRngRef.current ?? createRng(generateDisplaySeed());
      infiniteRngRef.current = rng;
      const nextIndex = infiniteCaseCount;
      const nextCase = generateInfiniteCase(
        rng,
        nextIndex,
        recentRuleIdsRef.current,
        infiniteSeedRef.current
      );
      if (nextCase.discrepancy) {
        recentRuleIdsRef.current = [...recentRuleIdsRef.current.slice(-2), nextCase.discrepancy.id];
      }
      setCases((prev) => [...prev, nextCase]);
      setInfiniteCaseCount(nextIndex + 1);
      setShift((prev) => ({
        ...prev,
        currentIndex: nextIndex,
        inspectMode: 'NONE',
        selectedFields: [],
      }));
      return;
    }

    if (shift.currentIndex + 1 >= cases.length) {
      finishShift(shift.day, shift.credits, false, bestRunStreak);
      return;
    }
    setShift((prev) => ({
      ...prev,
      currentIndex: prev.currentIndex + 1,
      inspectMode: 'NONE',
      selectedFields: [],
    }));
  };

  const isLupaActive = shift.inspectMode === 'SELECTING';
  const isTutorial = !isInfinite && shift.day === 0;
  const isTimeLow = !isInfinite && shift.timeLeftSec !== null && shift.timeLeftSec <= 30;
  const totalCases = cases.length;
  const tutorialCoachmark = isTutorial
    ? getTutorialCoachmark(
        shift.currentIndex,
        shift.inspectMode,
        shift.selectedFields,
        selectedCategory
      )
    : null;

  return (
    <div className="flex min-h-screen w-screen flex-col overflow-y-auto bg-transparent text-slate-100 lg:h-screen lg:overflow-hidden">
      {/* Barra Superior */}
      <header className="surface-metal flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-3 py-1.5">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={openHub}
            className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-200 transition hover:bg-slate-700"
          >
            <Home className="h-3 w-3 text-cyan-400" />
            Menu
          </button>

          <div className="flex items-center gap-1.5">
            <ClipboardCheck className="h-4 w-4 text-amber-400" />
            <span className="font-mono text-xs font-bold text-slate-100">
              Mesa de Liberação (O.S.)
            </span>
          </div>

          <span className="rounded border border-amber-500/40 bg-amber-950/60 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
            {isInfinite
              ? `Infinito · O.S. #${shift.currentIndex + 1}`
              : isTutorial
                ? `Tutorial (Dia 0) · Caso ${Math.min(shift.currentIndex + 1, totalCases)}/${totalCases}`
                : `Dia ${shift.day} · Caso ${Math.min(shift.currentIndex + 1, totalCases)}/${totalCases}`}
          </span>

          <button
            type="button"
            onClick={() => startDay(0)}
            className={`flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-bold transition ${
              isTutorial
                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                : 'border-slate-700 bg-slate-800 text-amber-300 hover:border-amber-500/60 hover:bg-slate-700'
            }`}
          >
            <GraduationCap className="h-3 w-3" />
            Tutorial
          </button>

          <button
            type="button"
            onClick={() => startInfinite()}
            className={`flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-bold transition ${
              isInfinite
                ? 'border-violet-400 bg-violet-500/20 text-violet-200'
                : 'border-slate-700 bg-slate-800 text-violet-300 hover:border-violet-500/60 hover:bg-slate-700'
            }`}
          >
            <InfinityIcon className="h-3 w-3" />
            Plantão Infinito
          </button>

          <button
            type="button"
            onClick={() => setTheoryOpen(true)}
            className="flex items-center gap-1 rounded border border-sky-500/50 bg-sky-950/60 px-2 py-0.5 font-mono text-[10px] font-bold text-sky-200 transition hover:border-sky-400 hover:bg-sky-900/70"
          >
            <BookOpenText className="h-3 w-3" />
            Teoria
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-bold">
          {isInfinite && !shift.finished && (
            <>
              <span className="flex items-center gap-1 rounded border border-orange-600/60 bg-orange-950/60 px-2 py-0.5 text-orange-300">
                <Flame className="h-3 w-3" />
                Seq: {streak}
              </span>
              <button
                type="button"
                onClick={() => finishShift(shift.day, shift.credits, true, bestRunStreak)}
                className="flex items-center gap-1 rounded border border-slate-600 bg-slate-800 px-2 py-0.5 text-slate-200 hover:bg-slate-700"
              >
                <Square className="h-2.5 w-2.5 fill-current" />
                Encerrar Turno
              </button>
            </>
          )}

          <VisualModeToggle />
          {!isInfinite && (
            <span
              className={`flex items-center gap-1 rounded border px-2 py-0.5 ${
                isTimeLow
                  ? 'border-rose-500/70 bg-rose-950/80 text-rose-200'
                  : 'border-slate-700 bg-slate-950 text-slate-200'
              }`}
            >
              <Clock className="h-3 w-3" />
              {shift.timeLeftSec === null ? 'Sem tempo' : formatTimer(shift.timeLeftSec)}
            </span>
          )}

          <span
            className={`rounded border px-2 py-0.5 ${
              shift.credits >= 0
                ? 'border-emerald-600/60 bg-emerald-950/60 text-emerald-300'
                : 'border-rose-600/60 bg-rose-950/60 text-rose-300'
            }`}
          >
            {formatCredits(shift.credits)}
          </span>

          <span className="flex items-center gap-1 rounded border border-amber-600/50 bg-amber-950/50 px-2 py-0.5 text-amber-300">
            <AlertTriangle className="h-3 w-3" />
            Adv: {shift.warnings}
          </span>

          <span className="flex items-center gap-1 rounded border border-rose-600/50 bg-rose-950/50 px-2 py-0.5 text-rose-300">
            <AlertOctagon className="h-3 w-3" />
            {isInfinite ? `Acid: ${shift.accidents}/${INFINITE_MAX_ACCIDENTS}` : `Acid: ${shift.accidents}`}
          </span>
        </div>
      </header>

      {/* Tela de Resumo de Fim de Turno */}
      {shift.finished ? (
        <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center p-4">
          <section className="w-full rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <Trophy className="h-6 w-6 text-amber-400" />
                <div>
                  <h2 className="font-mono text-base font-bold text-slate-100">
                    {isInfinite
                      ? 'Fim do Plantão Infinito'
                      : isTutorial
                        ? 'Treinamento Concluído!'
                        : `Fim do Turno — Dia ${shift.day}`}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {isInfinite
                      ? `Melhor sequência: ${bestRunStreak} (Recorde: ${infiniteBest.bestStreak}) · Maior saldo: ${formatCredits(infiniteBest.bestCredits)}`
                      : isTutorial
                        ? 'Você já sabe conferir laudos, usar a Lupa e consultar o Manual de Normas.'
                        : `Recorde: ${formatCredits(progress.bestCredits)} · Maior dia liberado: Dia ${progress.highestUnlockedDay}`}
                  </p>
                </div>
              </div>
              <span
                className={`rounded-lg border px-3 py-1 font-mono text-sm font-bold ${
                  shift.credits >= 0
                    ? 'border-emerald-500/60 bg-emerald-950/60 text-emerald-300'
                    : 'border-rose-500/60 bg-rose-950/60 text-rose-300'
                }`}
              >
                {formatCredits(shift.credits)}
              </span>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-lg border border-emerald-700/50 bg-emerald-950/40 p-3 text-center">
                <div className="font-mono text-xl font-bold text-emerald-300">
                  {shift.correctApprovals}
                </div>
                <div className="text-[10px] text-slate-300">Aprovados Corretos</div>
              </div>
              <div className="rounded-lg border border-sky-700/50 bg-sky-950/40 p-3 text-center">
                <div className="font-mono text-xl font-bold text-sky-300">
                  {shift.correctBlocks}
                </div>
                <div className="text-[10px] text-slate-300">Bloqueios Corretos</div>
              </div>
              <div className="rounded-lg border border-amber-700/50 bg-amber-950/40 p-3 text-center">
                <div className="font-mono text-xl font-bold text-amber-300">
                  {shift.warnings}
                </div>
                <div className="text-[10px] text-slate-300">Advertências</div>
              </div>
              <div className="rounded-lg border border-rose-700/50 bg-rose-950/40 p-3 text-center">
                <div className="font-mono text-xl font-bold text-rose-300">
                  {shift.accidents}
                </div>
                <div className="text-[10px] text-slate-300">Acidentes</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={openHub}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 font-mono text-xs font-bold text-slate-200 hover:bg-slate-700"
              >
                <Home className="h-3.5 w-3.5" />
                Voltar ao Menu
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => (isInfinite ? startInfinite() : startDay(shift.day))}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 font-mono text-xs font-bold text-slate-100 hover:bg-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {isInfinite
                    ? 'Novo Plantão Infinito'
                    : isTutorial
                      ? 'Repetir Tutorial'
                      : 'Repetir Dia'}
                </button>

                {!isInfinite && shift.day < 5 && (
                  <button
                    type="button"
                    disabled={!isTutorial && shift.day + 1 > progress.highestUnlockedDay}
                    onClick={() => startDay((shift.day + 1) as ShiftDay)}
                    className={`flex items-center gap-1.5 rounded-lg border px-4 py-2 font-mono text-xs font-bold transition ${
                      isTutorial || shift.day + 1 <= progress.highestUnlockedDay
                        ? 'border-emerald-400/70 bg-emerald-600 text-white hover:bg-emerald-500'
                        : 'cursor-not-allowed border-slate-700 bg-slate-800 text-slate-500'
                    }`}
                  >
                    {isTutorial ? 'Iniciar Dia 1' : 'Próximo Dia'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* Área Central (Split-View) */
        <main className="flex min-h-0 flex-1 flex-col gap-2.5 p-2.5">
          {/* Coachmark Guiado (Dia 0 — Tutorial) */}
          {tutorialCoachmark && (
            <div
              role="status"
              aria-live="polite"
              className={`flex w-full shrink-0 flex-col gap-1.5 rounded-lg border px-3 py-2 shadow-md sm:flex-row sm:items-center sm:gap-3 ${
                tutorialCoachmark.completed
                  ? 'border-emerald-400/70 bg-gradient-to-r from-emerald-950/70 via-slate-900 to-slate-900'
                  : 'border-amber-400/60 bg-gradient-to-r from-amber-950/65 via-slate-900 to-slate-900'
              }`}
            >
              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider whitespace-nowrap uppercase ${
                  tutorialCoachmark.completed
                    ? 'border-emerald-400/40 bg-emerald-400/15 text-emerald-300'
                    : 'border-amber-400/40 bg-amber-400/15 text-amber-300'
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5 shrink-0" />
                {tutorialCoachmark.stepLabel}
              </span>
              <p className="min-w-0 flex-1 text-xs leading-relaxed text-slate-100">
                {tutorialCoachmark.instruction}
              </p>
            </div>
          )}

          <div className="flex min-h-0 flex-1 flex-col gap-2.5 lg:flex-row">
          {/* Esquerda — Mesa de Documentos */}
          <section className="flex min-w-0 flex-1 flex-col gap-2 lg:overflow-y-auto">
            <div className="surface-esd flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-900/50 px-2.5 py-1.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-bold tracking-wider text-slate-300 uppercase">
                  Mesa de Documentos
                </span>
                {isLupaActive && (
                  <span className="rounded border border-amber-400/70 bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                    Modo Lupa Ativo · Selecione 2 campos divergentes ({shift.selectedFields.length}/2)
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1 font-mono text-[10px]">
                <button
                  type="button"
                  onClick={() => setDocViewMode('grid')}
                  className={`rounded border px-2 py-0.5 font-bold ${
                    docViewMode === 'grid'
                      ? 'border-sky-500/70 bg-sky-950/60 text-sky-200'
                      : 'border-slate-700 bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Grade
                </button>
                <button
                  type="button"
                  onClick={() => setDocViewMode('tabs')}
                  className={`rounded border px-2 py-0.5 font-bold ${
                    docViewMode === 'tabs'
                      ? 'border-sky-500/70 bg-sky-950/60 text-sky-200'
                      : 'border-slate-700 bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Abas
                </button>
              </div>
            </div>

            {currentCase && docViewMode === 'grid' && (
              <div className="grid grid-cols-1 gap-2.5 xl:grid-cols-2">
                {currentCase.documents.map((doc) => (
                  <DocumentCard
                    key={`${currentCase.id}-${doc.type}`}
                    doc={doc}
                    lupaActive={isLupaActive}
                    selectedFields={shift.selectedFields}
                    onToggleField={handleToggleField}
                    seedBadge={currentCase.seed}
                  />
                ))}
              </div>
            )}

            {currentCase && docViewMode === 'tabs' && (
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap gap-1">
                  {currentCase.documents.map((doc, idx) => (
                    <button
                      key={`${currentCase.id}-tab-${doc.type}`}
                      type="button"
                      onClick={() => setActiveDocIndex(idx)}
                      className={`rounded-md border px-2.5 py-1 font-mono text-[10px] font-bold transition ${
                        activeDocIndex === idx
                          ? 'border-amber-400/70 bg-amber-950/60 text-amber-200'
                          : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {doc.title}
                    </button>
                  ))}
                </div>
                {currentCase.documents[activeDocIndex] && (
                  <DocumentCard
                    doc={currentCase.documents[activeDocIndex]}
                    lupaActive={isLupaActive}
                    selectedFields={shift.selectedFields}
                    onToggleField={handleToggleField}
                    seedBadge={currentCase.seed}
                  />
                )}
              </div>
            )}
          </section>

          {/* Direita — Manual de Normas & Carimbos */}
          <aside className="flex w-full shrink-0 flex-col gap-2 lg:w-[340px] lg:overflow-y-auto">
            {/* Fala do Solicitante */}
            {currentCase && (
              <div className="rounded-lg border border-amber-600/50 bg-amber-950/30 p-2.5">
                <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] font-bold text-amber-300">
                  <MessageSquareQuote className="h-3.5 w-3.5" />
                  {currentCase.requester}
                </div>
                <p className="text-[11px] leading-snug text-amber-100">
                  “{currentCase.urgencyMessage}”
                </p>
              </div>
            )}

            {/* Botão Lupa + Carimbos */}
            <div className="rounded-lg border border-slate-700 bg-slate-900/95 p-2.5 shadow">
              <div className="mb-2 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleLupa}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-md border px-2.5 py-2 font-mono text-[11px] font-bold transition ${
                    isLupaActive
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/60'
                      : 'border-slate-600 bg-slate-800 text-slate-200 hover:border-amber-400/60 hover:text-amber-200'
                  }`}
                >
                  <Search className="h-3.5 w-3.5" />
                  Lupa ({shift.selectedFields.length}/2)
                </button>
                {shift.selectedFields.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShift((prev) => ({ ...prev, selectedFields: [] }))}
                    className="rounded-md border border-slate-700 bg-slate-800 px-2 py-2 font-mono text-[10px] text-slate-300 hover:bg-slate-700"
                    title="Limpar seleção"
                  >
                    Limpar
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleStamp('APPROVE')}
                  className="flex flex-col items-center justify-center gap-1 rounded-lg border-2 border-emerald-500/70 bg-emerald-950/60 px-2 py-3 text-emerald-200 transition hover:bg-emerald-900/70"
                >
                  <ShieldCheck className="h-5 w-5 text-emerald-400" />
                  <span className="font-mono text-xs font-extrabold tracking-wide">APROVADO</span>
                  <span className="text-[9px] text-emerald-300/80">Liberar Energização</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleStamp('BLOCK')}
                  className="flex flex-col items-center justify-center gap-1 rounded-lg border-2 border-rose-500/70 bg-rose-950/60 px-2 py-3 text-rose-200 transition hover:bg-rose-900/70"
                >
                  <ShieldAlert className="h-5 w-5 text-rose-400" />
                  <span className="font-mono text-xs font-extrabold tracking-wide">BLOQUEADO</span>
                  <span className="text-[9px] text-rose-300/80">Interditar O.S.</span>
                </button>
              </div>
            </div>

            {/* Manual de Normas Compacto */}
            <section className="flex min-h-[180px] flex-1 flex-col rounded-lg border border-slate-700 bg-slate-900/90 p-2.5 shadow">
              <div className="mb-2 flex items-center justify-between gap-2 border-b border-slate-800 pb-1.5">
                <div className="flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-sky-400" />
                  <h2 className="font-mono text-[10px] font-bold tracking-wider text-slate-200 uppercase">
                    Manual de Normas (Dia {shift.day})
                  </h2>
                </div>
                <span className="font-mono text-[9px] text-slate-400">
                  {filteredRules.length} regras
                </span>
              </div>

              <div className="mb-2 flex flex-wrap gap-1 font-mono text-[9px]">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('ALL')}
                  className={`rounded-full border px-2 py-0.5 font-bold ${
                    selectedCategory === 'ALL'
                      ? 'border-sky-500/70 bg-sky-950/70 text-sky-200'
                      : 'border-slate-700 bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Todas
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full border px-2 py-0.5 font-bold ${
                      selectedCategory === cat
                        ? 'border-sky-500/70 bg-sky-950/70 text-sky-200'
                        : 'border-slate-700 bg-slate-950 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {RULE_CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>

              <ul className="flex-1 space-y-1.5 overflow-y-auto pr-0.5">
                {filteredRules.map((rule) => (
                  <li
                    key={rule.id}
                    className="rounded border border-slate-800 bg-slate-950/70 px-2 py-1.5"
                  >
                    <div className="mb-0.5 flex items-center justify-between gap-1">
                      <span className="font-mono text-[10px] font-bold text-slate-200">
                        {rule.title}
                      </span>
                      <span className="rounded bg-slate-800 px-1 py-0.5 font-mono text-[8px] text-slate-400">
                        {RULE_CATEGORY_LABELS[rule.category]}
                      </span>
                    </div>
                    <p className="text-[10px] leading-snug text-slate-400">{rule.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
          </div>
        </main>
      )}

      {/* Overlay de Feedback Imediato após cada Carimbo */}
      {lastResult && !shift.finished && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-4 shadow-2xl">
            <div className="mb-3 flex items-start gap-3">
              {lastResult.outcome === 'APPROVE_CORRECT' ||
              lastResult.outcome === 'BLOCK_CORRECT_EXACT' ? (
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
              ) : lastResult.outcome === 'BLOCK_PARTIAL' ? (
                <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-sky-400" />
              ) : lastResult.outcome === 'FALSE_POSITIVE' ? (
                <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-400" />
              ) : (
                <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-400" />
              )}

              <div className="min-w-0 flex-1">
                <h3 className="font-mono text-sm font-bold text-slate-100">{lastResult.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{lastResult.message}</p>
              </div>
            </div>

            <div className="mb-4 flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 font-mono text-xs">
              <span className="text-slate-400">Impacto no Turno</span>
              <span
                className={`font-bold ${
                  lastResult.creditsDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {lastResult.creditsDelta >= 0 ? '+' : ''}
                {formatCredits(lastResult.creditsDelta)}
                {lastResult.scoreDelta > 0 ? ` · +${lastResult.scoreDelta} pts` : ''}
                {streakBonusAwarded ? ` · +${formatCredits(INFINITE_STREAK_BONUS)} (Seq. ${streak}!)` : ''}
              </span>
            </div>

            <button
              type="button"
              onClick={handleNextCase}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-sky-400/70 bg-sky-600 px-3 py-2 font-mono text-xs font-bold text-white transition hover:bg-sky-500"
            >
              {isInfinite
                ? shift.accidents >= INFINITE_MAX_ACCIDENTS
                  ? 'Ver Resumo do Plantão'
                  : 'Próxima O.S.'
                : shift.currentIndex + 1 >= cases.length
                  ? 'Ver Resumo do Turno'
                  : 'Próxima O.S.'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <TheoryBibleModal
        open={theoryOpen}
        onClose={() => setTheoryOpen(false)}
        initialCategory={selectedCategory}
      />
    </div>
  );
}
