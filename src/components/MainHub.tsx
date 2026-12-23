import { useRef, useState, type ChangeEvent } from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  Cog,
  Cpu,
  Database,
  Download,
  Gauge,
  LayoutGrid,
  Lock,
  Network,
  Play,
  Radio,
  ShieldAlert,
  Shuffle,
  Upload,
  Wind,
  Wrench,
  X,
  Zap,
  AlertCircle,
  type LucideIcon,
} from 'lucide-react';
import {
  EQUIPMENT_TRACKS,
  getEquipmentTrack,
  type EquipmentId,
  type EquipmentTrack,
} from '../equipment/registry';
import { useFoundationsStore } from '../equipment/foundations/useFoundationsStore';
import { useHmiStore } from '../equipment/hmi-networks/useHmiStore';
import { usePidStore } from '../equipment/instrumentation-pid/usePidStore';
import { useMotorsStore } from '../equipment/motors/useMotorsStore';
import { usePlcStore } from '../equipment/plc/usePlcStore';
import { usePneumaticsStore } from '../equipment/pneumatics/usePneumaticsStore';
import { useSafetyStore } from '../equipment/safety/useSafetyStore';
import { useSensorsStore } from '../equipment/sensors/useSensorsStore';
import { useVfdStore } from '../equipment/vfd/useVfdStore';
import {
  HUB_TRACK_CATEGORIES,
  getHubItemsBySection,
  getTrackCategory,
  type HubItem,
  type HubSectionId,
  type HubTrackCategory,
} from '../menu/hubRegistry';
import {
  exportProgressBackup,
  getGlobalProgressSummary,
  getLastPlayedSession,
  importProgressBackup,
  type LastPlayedSession,
} from '../menu/progressUtils';
import { useIndustrialStore } from '../store/useIndustrialStore';
import { getEquipmentCompletedCount, useProgressStore } from '../store/useProgressStore';
import { VisualModeToggle } from './VisualModeToggle';

const APP_VERSION = 'v1.0.0';

const HUB_ICON_MAP: Readonly<Record<string, LucideIcon>> = {
  ClipboardCheck,
  Shuffle,
  Wrench,
  Award,
  BookOpenCheck,
  BarChart3,
  Database,
};

const TRACK_ICON_MAP: Readonly<Record<EquipmentId, LucideIcon>> = {
  foundations: BookOpen,
  panel: Zap,
  sensors: Radio,
  plc: Cpu,
  vfd: Gauge,
  motors: Cog,
  pneumatics: Wind,
  safety: ShieldAlert,
  'hmi-networks': Network,
  'instrumentation-pid': Activity,
};

const TRACK_BAR_COLOR: Readonly<Record<EquipmentId, string>> = {
  foundations: 'bg-cyan-400',
  panel: 'bg-sky-400',
  sensors: 'bg-emerald-400',
  plc: 'bg-violet-400',
  vfd: 'bg-amber-400',
  motors: 'bg-orange-400',
  pneumatics: 'bg-teal-400',
  safety: 'bg-rose-400',
  'hmi-networks': 'bg-indigo-400',
  'instrumentation-pid': 'bg-lime-400',
};

const TRACK_BORDER_COLOR: Readonly<Record<EquipmentId, string>> = {
  foundations: 'border-cyan-500/40 hover:border-cyan-400',
  panel: 'border-sky-500/40 hover:border-sky-400',
  sensors: 'border-emerald-500/40 hover:border-emerald-400',
  plc: 'border-violet-500/40 hover:border-violet-400',
  vfd: 'border-amber-500/40 hover:border-amber-400',
  motors: 'border-orange-500/40 hover:border-orange-400',
  pneumatics: 'border-teal-500/40 hover:border-teal-400',
  safety: 'border-rose-500/40 hover:border-rose-400',
  'hmi-networks': 'border-indigo-500/40 hover:border-indigo-400',
  'instrumentation-pid': 'border-lime-500/40 hover:border-lime-400',
};

const TRACK_ICON_BOX: Readonly<Record<EquipmentId, string>> = {
  foundations: 'border-cyan-500/40 bg-cyan-950/60 text-cyan-400',
  panel: 'border-sky-500/40 bg-sky-950/60 text-sky-400',
  sensors: 'border-emerald-500/40 bg-emerald-950/60 text-emerald-400',
  plc: 'border-violet-500/40 bg-violet-950/60 text-violet-400',
  vfd: 'border-amber-500/40 bg-amber-950/60 text-amber-400',
  motors: 'border-orange-500/40 bg-orange-950/60 text-orange-400',
  pneumatics: 'border-teal-500/40 bg-teal-950/60 text-teal-400',
  safety: 'border-rose-500/40 bg-rose-950/60 text-rose-400',
  'hmi-networks': 'border-indigo-500/40 bg-indigo-950/60 text-indigo-400',
  'instrumentation-pid': 'border-lime-500/40 bg-lime-950/60 text-lime-400',
};

function getPercent(completed: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return Math.min(100, Math.round((completed / total) * 100));
}

function getHubIcon(name: string): LucideIcon {
  return HUB_ICON_MAP[name] ?? Wrench;
}

interface BackupModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onRestored: () => void;
}

function BackupModal({ open, onClose, onRestored }: BackupModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{
    readonly kind: 'success' | 'error';
    readonly message: string;
  } | null>(null);

  if (!open) {
    return null;
  }

  const handleExport = (): void => {
    exportProgressBackup();
    setFeedback({
      kind: 'success',
      message: 'Backup exportado com sucesso (progresso-simulador.json).',
    });
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = importProgressBackup(content);
      if (result.ok) {
        setFeedback({
          kind: 'success',
          message: `Backup restaurado! ${result.restoredKeys} chave(s) importada(s).`,
        });
        onRestored();
      } else {
        setFeedback({
          kind: 'error',
          message: result.error ?? 'Falha ao importar o backup.',
        });
      }
    };
    reader.onerror = () => {
      setFeedback({
        kind: 'error',
        message: 'Não foi possível ler o arquivo selecionado.',
      });
    };
    reader.readAsText(file, 'utf-8');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-teal-400" />
            <h2 className="font-mono text-xs font-bold tracking-wider text-slate-100 uppercase">
              Backup de Progresso (.json)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              onClose();
            }}
            className="rounded border border-slate-700 bg-slate-800 p-1 text-slate-300 hover:bg-slate-700"
            aria-label="Fechar modal de backup"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="space-y-3 p-4">
          <p className="text-xs leading-relaxed text-slate-400">
            Exporte todo o progresso salvo no <code className="text-teal-300">localStorage</code>{' '}
            para um arquivo <code className="text-slate-200">.json</code> versionado ou restaure um
            backup anterior.
          </p>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-teal-500/70 bg-teal-950/60 px-3 py-2 font-mono text-[11px] font-bold text-teal-200 transition hover:bg-teal-900/70"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar .json
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-sky-500/70 bg-sky-950/60 px-3 py-2 font-mono text-[11px] font-bold text-sky-200 transition hover:bg-sky-900/70"
            >
              <Upload className="h-3.5 w-3.5" />
              Importar .json
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          {feedback && (
            <div
              className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-[11px] ${
                feedback.kind === 'success'
                  ? 'border-emerald-600/60 bg-emerald-950/50 text-emerald-200'
                  : 'border-rose-600/60 bg-rose-950/50 text-rose-200'
              }`}
            >
              {feedback.kind === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
              ) : (
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface HubItemCardProps {
  readonly item: HubItem;
  readonly onActivate: (item: HubItem) => void;
}

function HubItemCard({ item, onActivate }: HubItemCardProps) {
  const Icon = getHubIcon(item.icon);
  const isComingSoon = item.status === 'COMING_SOON';

  return (
    <button
      type="button"
      disabled={isComingSoon}
      onClick={() => onActivate(item)}
      className={`group flex flex-col rounded-lg border p-3 text-left transition ${
        isComingSoon
          ? 'cursor-not-allowed border-slate-800 bg-slate-950/55 opacity-60'
          : 'border-slate-700 bg-slate-900/90 hover:border-teal-400/70 hover:bg-slate-800/90'
      }`}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-md border border-slate-700/80 bg-slate-950/80 ${item.accentColor}`}
        >
          <Icon className="h-4 w-4" />
        </div>
        <span
          className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold ${
            isComingSoon
              ? 'border-slate-700 bg-slate-900 text-slate-400'
              : item.status === 'BETA'
                ? 'border-amber-500/60 bg-amber-950/60 text-amber-300'
                : 'border-emerald-600/60 bg-emerald-950/60 text-emerald-300'
          }`}
        >
          {item.badge ?? (isComingSoon ? 'Em breve' : 'ATIVO')}
        </span>
      </div>

      <h3
        className={`mb-0.5 font-mono text-xs font-bold ${
          isComingSoon ? 'text-slate-300' : 'text-slate-100'
        }`}
      >
        {item.title}
      </h3>
      <p className="mb-2 text-[11px] leading-snug text-slate-400">{item.subtitle}</p>

      <div className="mt-auto flex items-center justify-between border-t border-slate-800 pt-2 font-mono text-[10px] font-bold">
        {isComingSoon ? (
          <span className="flex items-center gap-1 text-slate-500">
            <Lock className="h-3 w-3" />
            Em breve
          </span>
        ) : (
          <span className={`flex items-center gap-1 ${item.accentColor}`}>
            Abrir
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </span>
        )}
      </div>
    </button>
  );
}

interface CompactTrackCardProps {
  readonly track: EquipmentTrack;
  readonly completedCount: number;
  readonly onSelect: (id: EquipmentId) => void;
}

function CompactTrackCard({ track, completedCount, onSelect }: CompactTrackCardProps) {
  const Icon = TRACK_ICON_MAP[track.id];
  const isComingSoon = track.status === 'COMING_SOON';
  const pct = getPercent(completedCount, track.totalLevels);

  return (
    <button
      type="button"
      disabled={isComingSoon}
      onClick={() => onSelect(track.id)}
      className={`group flex h-full flex-col rounded-lg border p-3 text-left transition ${
        isComingSoon
          ? 'cursor-not-allowed border-slate-800 bg-slate-950/60 opacity-60'
          : `bg-slate-900/85 ${TRACK_BORDER_COLOR[track.id]} hover:bg-slate-800/90`
      }`}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${TRACK_ICON_BOX[track.id]}`}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1 font-mono text-[9px] font-bold">
          <span
            className={`rounded border px-1.5 py-0.5 ${
              isComingSoon
                ? 'border-slate-700 bg-slate-900 text-slate-400'
                : 'border-slate-700 bg-slate-950/80 text-slate-200'
            }`}
          >
            {isComingSoon ? 'EM BREVE' : track.badge}
          </span>
        </div>
      </div>

      <h3
        className={`mb-0.5 font-mono text-xs font-bold leading-snug ${
          isComingSoon ? 'text-slate-300' : 'text-slate-100'
        }`}
      >
        {track.title}
      </h3>
      <p className="mb-2.5 line-clamp-2 text-[11px] leading-snug text-slate-400">
        {track.subtitle}
      </p>

      <div className="mt-auto space-y-1.5 border-t border-slate-800/90 pt-2">
        <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
          <span>
            {completedCount} / {track.totalLevels}
          </span>
          <span className={track.accentColor}>{pct}%</span>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-slate-950">
          <div
            className={`h-full rounded-full transition-all duration-300 ${TRACK_BAR_COLOR[track.id]}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </button>
  );
}

export function MainHub() {
  const [activeTab, setActiveTab] = useState<HubSectionId>('tracks');
  const [selectedCategory, setSelectedCategory] = useState<HubTrackCategory>('ALL');
  const [backupOpen, setBackupOpen] = useState(false);
  const [sessionRevision, setSessionRevision] = useState(0);

  const records = useProgressStore((s) => s.records);
  const openEquipmentLevels = useIndustrialStore((s) => s.openEquipmentLevels);
  const openInspectionDesk = useIndustrialStore((s) => s.openInspectionDesk);
  const openPlantaoGeral = useIndustrialStore((s) => s.openPlantaoGeral);
  const activateEquipment = useIndustrialStore((s) => s.activateEquipment);
  const loadPanelLevel = useIndustrialStore((s) => s.loadLevel);

  const loadFoundationLevel = useFoundationsStore((s) => s.loadLevel);
  const loadSensorLevel = useSensorsStore((s) => s.loadLevel);
  const loadPlcLevel = usePlcStore((s) => s.loadLevel);
  const loadVfdLevel = useVfdStore((s) => s.loadLevel);
  const loadMotorsLevel = useMotorsStore((s) => s.loadLevel);
  const loadPneumaticsLevel = usePneumaticsStore((s) => s.loadLevel);
  const loadSafetyLevel = useSafetyStore((s) => s.loadLevel);
  const loadHmiLevel = useHmiStore((s) => s.loadLevel);
  const loadPidLevel = usePidStore((s) => s.loadLevel);

  const globalSummary = getGlobalProgressSummary(records);
  // sessionRevision forces re-read of localStorage after importing a backup
  const lastSession: LastPlayedSession | null = sessionRevision >= 0 ? getLastPlayedSession() : null;

  const modeItems = getHubItemsBySection('modes');
  const toolItems = getHubItemsBySection('tools');
  const quickModes = modeItems.slice(0, 2);

  const filteredTracks =
    selectedCategory === 'ALL'
      ? EQUIPMENT_TRACKS
      : EQUIPMENT_TRACKS.filter((track) => getTrackCategory(track.id) === selectedCategory);

  const handleResumeSession = (session: LastPlayedSession): void => {
    switch (session.equipmentId) {
      case 'foundations':
        loadFoundationLevel(session.levelId);
        activateEquipment('foundations');
        break;
      case 'sensors':
        loadSensorLevel(session.levelId);
        activateEquipment('sensors');
        break;
      case 'plc':
        loadPlcLevel(session.levelId);
        activateEquipment('plc');
        break;
      case 'vfd':
        loadVfdLevel(session.levelId);
        activateEquipment('vfd');
        break;
      case 'motors':
        loadMotorsLevel(session.levelId);
        activateEquipment('motors');
        break;
      case 'pneumatics':
        loadPneumaticsLevel(session.levelId);
        activateEquipment('pneumatics');
        break;
      case 'safety':
        loadSafetyLevel(session.levelId);
        activateEquipment('safety');
        break;
      case 'hmi-networks':
        loadHmiLevel(session.levelId);
        activateEquipment('hmi-networks');
        break;
      case 'instrumentation-pid':
        loadPidLevel(session.levelId);
        activateEquipment('instrumentation-pid');
        break;
      case 'panel':
        loadPanelLevel(session.levelId, 'panel');
        break;
    }
  };

  const handleHubItemAction = (item: HubItem): void => {
    if (item.status === 'COMING_SOON') {
      return;
    }
    if (item.route === 'backup') {
      setBackupOpen(true);
      return;
    }
    if (item.route === 'inspection-desk') {
      openInspectionDesk();
      return;
    }
    if (item.route === 'plantao-geral') {
      openPlantaoGeral();
    }
  };

  const lastSessionTrack = lastSession ? getEquipmentTrack(lastSession.equipmentId) : null;

  return (
    <div className="flex min-h-screen w-screen flex-col bg-transparent text-slate-100">
      {/* Barra Superior Fixa */}
      <header className="surface-metal sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-slate-800 px-3 py-1.5 backdrop-blur">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-sky-500/50 bg-sky-950/70 text-sky-400">
            <Zap className="h-3.5 w-3.5" />
          </div>
          <span className="truncate font-mono text-xs font-bold tracking-wide text-slate-100">
            EletroLab IEC
          </span>
          <span className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[9px] font-bold text-slate-400">
            {APP_VERSION}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 font-mono text-[10px]">
          <div className="hidden items-center gap-1.5 rounded border border-slate-800 bg-slate-950/80 px-2 py-0.5 text-slate-300 sm:flex">
            <span className="font-bold text-emerald-400">
              {globalSummary.completedLevels} / {globalSummary.totalLevels} fases
            </span>
            <span className="text-slate-600">·</span>
            <span className="font-bold text-sky-400">{globalSummary.percentage}%</span>
          </div>
          <VisualModeToggle />
          <button
            type="button"
            onClick={() => setBackupOpen(true)}
            className="flex items-center gap-1 rounded border border-teal-600/60 bg-teal-950/50 px-2 py-0.5 font-bold text-teal-200 transition hover:bg-teal-900/60"
          >
            <Database className="h-3 w-3" />
            <span className="hidden sm:inline">Backup JSON</span>
            <span className="sm:hidden">JSON</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tracks')}
            className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-bold text-slate-200 transition hover:bg-slate-700"
          >
            <LayoutGrid className="h-3 w-3 text-sky-400" />
            Trilhas
          </button>
        </div>
      </header>

      {/* Conteúdo Principal Compacto */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3 p-3">
        {/* Faixa de Destaque no Topo */}
        <section className="grid grid-cols-1 gap-2.5 lg:grid-cols-12">
          {/* Esquerda: Continuar de Onde Parou */}
          <div className="flex flex-col justify-between gap-2 rounded-lg border border-slate-700 bg-slate-900/90 p-3 lg:col-span-7 sm:flex-row sm:items-center">
            <div className="min-w-0 space-y-0.5">
              <div className="font-mono text-[9px] font-bold tracking-wider text-sky-400 uppercase">
                {lastSession ? 'Continuar de Onde Parou' : 'Comece Aqui'}
              </div>
              {lastSession && lastSessionTrack ? (
                <>
                  <h2 className="truncate font-mono text-sm font-bold text-slate-100">
                    {lastSession.levelTitle}
                  </h2>
                  <p className="truncate text-[11px] text-slate-400">
                    Trilha: <span className={lastSessionTrack.accentColor}>{lastSessionTrack.title}</span>
                  </p>
                </>
              ) : (
                <>
                  <h2 className="truncate font-mono text-sm font-bold text-slate-100">
                    Comece Aqui: Fundamentos Gerais
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Eletricidade básica, cores IEC, NR-10/LOTO e multímetro para iniciantes.
                  </p>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                lastSession
                  ? handleResumeSession(lastSession)
                  : openEquipmentLevels('foundations')
              }
              className="flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-sky-400/70 bg-sky-600 px-3 py-1.5 font-mono text-[11px] font-bold text-white transition hover:bg-sky-500"
            >
              <Play className="h-3.5 w-3.5" />
              {lastSession ? 'Continuar' : 'Abrir Trilha'}
            </button>
          </div>

          {/* Direita: Acesso Rápido aos 2 primeiros modos */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-5">
            {quickModes.map((mode) => {
              const Icon = getHubIcon(mode.icon);
              const isComingSoon = mode.status === 'COMING_SOON';
              return (
                <button
                  key={mode.id}
                  type="button"
                  disabled={isComingSoon}
                  onClick={() => handleHubItemAction(mode)}
                  className={`flex flex-col justify-between rounded-lg border p-2.5 text-left transition ${
                    isComingSoon
                      ? 'cursor-not-allowed border-slate-800 bg-slate-950/60 opacity-65'
                      : 'border-slate-700 bg-slate-900 hover:border-amber-400/60'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-1.5">
                    <div className={`flex items-center gap-1.5 font-mono text-[11px] font-bold ${mode.accentColor}`}>
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate text-slate-200">{mode.title}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="line-clamp-1 text-[10px] text-slate-400">{mode.subtitle}</span>
                    <span className="shrink-0 rounded border border-slate-700 bg-slate-900 px-1 py-0.5 font-mono text-[8px] font-bold text-slate-400 uppercase">
                      {isComingSoon ? 'Em breve' : 'Abrir'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Abas de Navegação do Hub */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
          <div className="flex items-center gap-1 font-mono text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setActiveTab('tracks')}
              className={`rounded-md border px-2.5 py-1 transition ${
                activeTab === 'tracks'
                  ? 'border-sky-500/70 bg-sky-950/60 text-sky-200'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              Trilhas ({EQUIPMENT_TRACKS.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('modes')}
              className={`rounded-md border px-2.5 py-1 transition ${
                activeTab === 'modes'
                  ? 'border-amber-500/70 bg-amber-950/60 text-amber-200'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              Modos de Jogo
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tools')}
              className={`rounded-md border px-2.5 py-1 transition ${
                activeTab === 'tools'
                  ? 'border-teal-500/70 bg-teal-950/60 text-teal-200'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              Ferramentas
            </button>
          </div>

          {/* Sub-filtro em pills quando na aba Trilhas */}
          {activeTab === 'tracks' && (
            <div className="flex flex-wrap items-center gap-1 font-mono text-[10px]">
              {HUB_TRACK_CATEGORIES.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  className={`rounded-full border px-2 py-0.5 font-bold transition ${
                    selectedCategory === category.id
                      ? 'border-cyan-500/70 bg-cyan-950/70 text-cyan-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {category.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Conteúdo da Aba Ativa */}
        {activeTab === 'tracks' && (
          <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredTracks.map((track) => (
              <CompactTrackCard
                key={track.id}
                track={track}
                completedCount={getEquipmentCompletedCount(records, track.id, track.levels)}
                onSelect={openEquipmentLevels}
              />
            ))}
          </section>
        )}

        {activeTab === 'modes' && (
          <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {modeItems.map((item) => (
              <HubItemCard key={item.id} item={item} onActivate={handleHubItemAction} />
            ))}
          </section>
        )}

        {activeTab === 'tools' && (
          <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {toolItems.map((item) => (
              <HubItemCard key={item.id} item={item} onActivate={handleHubItemAction} />
            ))}
          </section>
        )}
      </main>

      <BackupModal
        open={backupOpen}
        onClose={() => setBackupOpen(false)}
        onRestored={() => setSessionRevision((n) => n + 1)}
      />
    </div>
  );
}
