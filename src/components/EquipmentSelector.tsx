import { Activity, ArrowRight, BookOpen, Cog, Cpu, Gauge, Lock, Network, Radio, ShieldAlert, Wind, X, Zap, type LucideIcon } from 'lucide-react';
import {
  EQUIPMENT_TRACKS,
  type EquipmentId,
  type EquipmentTrack,
} from '../equipment/registry';
import { useIndustrialStore } from '../store/useIndustrialStore';
import { getEquipmentCompletedCount, useProgressStore } from '../store/useProgressStore';

const TRACK_ICON: Readonly<Record<EquipmentId, LucideIcon>> = {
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

const TRACK_ACCENT_STYLES: Readonly<
  Record<
    EquipmentId,
    {
      readonly borderActive: string;
      readonly iconBox: string;
      readonly barFill: string;
    }
  >
> = {
  foundations: {
    borderActive: 'border-cyan-500/70 hover:border-cyan-400',
    iconBox: 'border-cyan-500/40 bg-cyan-950/60 text-cyan-400',
    barFill: 'bg-cyan-400',
  },
  panel: {
    borderActive: 'border-sky-500/70 hover:border-sky-400',
    iconBox: 'border-sky-500/40 bg-sky-950/60 text-sky-400',
    barFill: 'bg-sky-400',
  },
  sensors: {
    borderActive: 'border-emerald-500/70 hover:border-emerald-400',
    iconBox: 'border-emerald-500/40 bg-emerald-950/60 text-emerald-400',
    barFill: 'bg-emerald-400',
  },
  plc: {
    borderActive: 'border-violet-500/50',
    iconBox: 'border-violet-500/30 bg-violet-950/40 text-violet-400',
    barFill: 'bg-violet-400',
  },
  vfd: {
    borderActive: 'border-amber-500/50',
    iconBox: 'border-amber-500/30 bg-amber-950/40 text-amber-400',
    barFill: 'bg-amber-400',
  },
  motors: {
    borderActive: 'border-orange-500/70 hover:border-orange-400',
    iconBox: 'border-orange-500/40 bg-orange-950/60 text-orange-400',
    barFill: 'bg-orange-400',
  },
  pneumatics: {
    borderActive: 'border-teal-500/70 hover:border-teal-400',
    iconBox: 'border-teal-500/40 bg-teal-950/60 text-teal-400',
    barFill: 'bg-teal-400',
  },
  safety: {
    borderActive: 'border-rose-500/70 hover:border-rose-400',
    iconBox: 'border-rose-500/40 bg-rose-950/60 text-rose-400',
    barFill: 'bg-rose-400',
  },
  'hmi-networks': {
    borderActive: 'border-indigo-500/70 hover:border-indigo-400',
    iconBox: 'border-indigo-500/40 bg-indigo-950/60 text-indigo-400',
    barFill: 'bg-indigo-400',
  },
  'instrumentation-pid': {
    borderActive: 'border-lime-500/70 hover:border-lime-400',
    iconBox: 'border-lime-500/40 bg-lime-950/60 text-lime-400',
    barFill: 'bg-lime-400',
  },
};

function getProgressPercent(completed: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return Math.min(100, Math.round((completed / total) * 100));
}

interface EquipmentCardProps {
  readonly track: EquipmentTrack;
  readonly isActiveTrack: boolean;
  readonly completedCount: number;
  readonly onSelect: (id: EquipmentId) => void;
}

function EquipmentCard({
  track,
  isActiveTrack,
  completedCount,
  onSelect,
}: EquipmentCardProps) {
  const Icon = TRACK_ICON[track.id];
  const accent = TRACK_ACCENT_STYLES[track.id];
  const isComingSoon = track.status === 'COMING_SOON';
  const progressPct = getProgressPercent(completedCount, track.totalLevels);

  return (
    <button
      type="button"
      disabled={isComingSoon}
      onClick={() => onSelect(track.id)}
      className={`group flex h-full flex-col rounded-xl border p-4 text-left transition ${
        isComingSoon
          ? 'cursor-not-allowed border-slate-800 bg-slate-950/60 opacity-60'
          : isActiveTrack
            ? `${accent.borderActive} bg-slate-800/85 ring-1 ring-sky-400/40`
            : `border-slate-700 bg-slate-800/60 ${accent.borderActive} hover:bg-slate-800`
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg border ${accent.iconBox}`}
        >
          <Icon className="h-5 w-5" />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-1.5 font-mono text-[9px] font-bold">
          {isActiveTrack && !isComingSoon && (
            <span className="rounded border border-sky-500/60 bg-sky-950/80 px-1.5 py-0.5 text-sky-300">
              ATUAL
            </span>
          )}
          <span
            className={`rounded border px-1.5 py-0.5 ${
              isComingSoon
                ? 'border-slate-700 bg-slate-900 text-slate-400'
                : 'border-emerald-600/60 bg-emerald-950/60 text-emerald-300'
            }`}
          >
            {isComingSoon ? 'EM BREVE' : 'ATIVO'}
          </span>
          <span className="rounded border border-slate-700 bg-slate-900/80 px-1.5 py-0.5 text-slate-300">
            {track.badge}
          </span>
        </div>
      </div>

      <h3 className={`mb-1 font-mono text-sm font-bold ${isComingSoon ? 'text-slate-300' : 'text-slate-100'}`}>
        {track.title}
      </h3>
      <p className="mb-4 text-xs leading-relaxed text-slate-400">{track.subtitle}</p>

      <div className="mt-auto space-y-2 border-t border-slate-700/70 pt-3">
        <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
          <span>
            {isComingSoon
              ? 'Em desenvolvimento'
              : track.totalLevels > 0
                ? `${completedCount} / ${track.totalLevels} fases concluídas`
                : '0 fases cadastradas'}
          </span>
          {!isComingSoon && track.totalLevels > 0 && (
            <span className={track.accentColor}>{progressPct}%</span>
          )}
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-950">
          <div
            className={`h-full rounded-full transition-all duration-300 ${accent.barFill}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between pt-1 font-mono text-[10px] font-bold">
          {isComingSoon ? (
            <span className="flex items-center gap-1 text-slate-500">
              <Lock className="h-3 w-3" />
              Em breve
            </span>
          ) : (
            <span className={`flex items-center gap-1 ${track.accentColor}`}>
              Abrir trilha
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

export function EquipmentSelector() {
  const open = useIndustrialStore((s) => s.equipmentSelectOpen);
  const activeEquipmentId = useIndustrialStore((s) => s.activeEquipmentId);
  const setEquipmentSelectOpen = useIndustrialStore((s) => s.setEquipmentSelectOpen);
  const openEquipmentLevels = useIndustrialStore((s) => s.openEquipmentLevels);
  const records = useProgressStore((s) => s.records);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/75 px-5 py-3.5">
          <div>
            <h2 className="font-mono text-sm font-bold tracking-wide text-slate-100">
              TRILHAS DE EQUIPAMENTOS
            </h2>
            <p className="font-mono text-[11px] text-slate-400">
              Selecione o equipamento para acessar as fases • progresso isolado por trilha
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEquipmentSelectOpen(false)}
            className="rounded border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
            aria-label="Fechar seleção de equipamentos"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5 overflow-y-auto p-5 sm:grid-cols-2">
          {EQUIPMENT_TRACKS.map((track) => {
            const completedCount = getEquipmentCompletedCount(records, track.id, track.levels);
            return (
              <EquipmentCard
                key={track.id}
                track={track}
                isActiveTrack={track.id === activeEquipmentId}
                completedCount={completedCount}
                onSelect={openEquipmentLevels}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
