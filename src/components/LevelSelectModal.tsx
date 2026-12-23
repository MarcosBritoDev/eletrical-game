import { CheckCircle2, LayoutGrid, Lock, Play, Radio, RotateCcw, Star, X } from 'lucide-react';
import { getEquipmentTrack } from '../equipment/registry';
import { useFoundationsStore } from '../equipment/foundations/useFoundationsStore';
import { useHmiStore } from '../equipment/hmi-networks/useHmiStore';
import { usePidStore } from '../equipment/instrumentation-pid/usePidStore';
import { useMotorsStore } from '../equipment/motors/useMotorsStore';
import { usePlcStore } from '../equipment/plc/usePlcStore';
import { usePneumaticsStore } from '../equipment/pneumatics/usePneumaticsStore';
import { useSafetyStore } from '../equipment/safety/useSafetyStore';
import { useSensorsStore } from '../equipment/sensors/useSensorsStore';
import { useVfdStore } from '../equipment/vfd/useVfdStore';
import { useIndustrialStore } from '../store/useIndustrialStore';
import {
  getEquipmentCompletedCount,
  getLevelRecord,
  isLevelUnlocked,
  useProgressStore,
} from '../store/useProgressStore';

const DIFFICULTY_BADGE = {
  INICIANTE: 'border-emerald-600/60 bg-emerald-950/60 text-emerald-300',
  INTERMEDIARIO: 'border-amber-600/60 bg-amber-950/60 text-amber-300',
  AVANCADO: 'border-rose-600/60 bg-rose-950/60 text-rose-300',
} as const;

export function LevelSelectModal() {
  const open = useIndustrialStore((s) => s.levelSelectOpen);
  const browsingEquipmentId = useIndustrialStore((s) => s.browsingEquipmentId);
  const activeEquipmentId = useIndustrialStore((s) => s.activeEquipmentId);
  const currentPanelLevelId = useIndustrialStore((s) => s.level.id);
  const currentFoundationLevelId = useFoundationsStore((s) => s.level.id);
  const currentSensorLevelId = useSensorsStore((s) => s.level.id);
  const currentPlcLevelId = usePlcStore((s) => s.level.id);
  const currentVfdLevelId = useVfdStore((s) => s.level.id);
  const currentMotorsLevelId = useMotorsStore((s) => s.level.id);
  const currentPneumaticsLevelId = usePneumaticsStore((s) => s.level.id);
  const currentSafetyLevelId = useSafetyStore((s) => s.level.id);
  const currentHmiLevelId = useHmiStore((s) => s.level.id);
  const currentPidLevelId = usePidStore((s) => s.level.id);
  const setLevelSelectOpen = useIndustrialStore((s) => s.setLevelSelectOpen);
  const setEquipmentSelectOpen = useIndustrialStore((s) => s.setEquipmentSelectOpen);
  const activateEquipment = useIndustrialStore((s) => s.activateEquipment);
  const loadLevel = useIndustrialStore((s) => s.loadLevel);
  const loadFoundationLevel = useFoundationsStore((s) => s.loadLevel);
  const loadSensorLevel = useSensorsStore((s) => s.loadLevel);
  const loadPlcLevel = usePlcStore((s) => s.loadLevel);
  const loadVfdLevel = useVfdStore((s) => s.loadLevel);
  const loadMotorsLevel = useMotorsStore((s) => s.loadLevel);
  const loadPneumaticsLevel = usePneumaticsStore((s) => s.loadLevel);
  const loadSafetyLevel = useSafetyStore((s) => s.loadLevel);
  const loadHmiLevel = useHmiStore((s) => s.loadLevel);
  const loadPidLevel = usePidStore((s) => s.loadLevel);
  const records = useProgressStore((s) => s.records);
  const resetProgress = useProgressStore((s) => s.resetProgress);

  if (!open) {
    return null;
  }

  const track = getEquipmentTrack(browsingEquipmentId);
  const levels = track.levels;
  const completedCount = getEquipmentCompletedCount(records, track.id, levels);
  const moduleKeys = Object.keys(track.moduleTitles)
    .map(Number)
    .sort((a, b) => a - b);

  const currentLevelId =
    browsingEquipmentId === 'foundations'
      ? currentFoundationLevelId
      : browsingEquipmentId === 'sensors'
        ? currentSensorLevelId
        : browsingEquipmentId === 'plc'
          ? currentPlcLevelId
          : browsingEquipmentId === 'vfd'
            ? currentVfdLevelId
            : browsingEquipmentId === 'motors'
              ? currentMotorsLevelId
              : browsingEquipmentId === 'pneumatics'
                ? currentPneumaticsLevelId
                : browsingEquipmentId === 'safety'
                  ? currentSafetyLevelId
                  : browsingEquipmentId === 'hmi-networks'
                    ? currentHmiLevelId
                    : browsingEquipmentId === 'instrumentation-pid'
                      ? currentPidLevelId
                      : currentPanelLevelId;

  const handleSelectLevel = (levelId: string): void => {
    if (track.id === 'foundations') {
      loadFoundationLevel(levelId);
      activateEquipment('foundations');
      return;
    }
    if (track.id === 'sensors') {
      loadSensorLevel(levelId);
      activateEquipment('sensors');
      return;
    }
    if (track.id === 'plc') {
      loadPlcLevel(levelId);
      activateEquipment('plc');
      return;
    }
    if (track.id === 'vfd') {
      loadVfdLevel(levelId);
      activateEquipment('vfd');
      return;
    }
    if (track.id === 'motors') {
      loadMotorsLevel(levelId);
      activateEquipment('motors');
      return;
    }
    if (track.id === 'pneumatics') {
      loadPneumaticsLevel(levelId);
      activateEquipment('pneumatics');
      return;
    }
    if (track.id === 'safety') {
      loadSafetyLevel(levelId);
      activateEquipment('safety');
      return;
    }
    if (track.id === 'hmi-networks') {
      loadHmiLevel(levelId);
      activateEquipment('hmi-networks');
      return;
    }
    if (track.id === 'instrumentation-pid') {
      loadPidLevel(levelId);
      activateEquipment('instrumentation-pid');
      return;
    }
    loadLevel(levelId, track.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/70 px-4 py-3">
          <div className="min-w-0">
            <h2 className="truncate font-mono text-sm font-bold tracking-wide text-slate-100 uppercase">
              {track.title}
            </h2>
            <p className="font-mono text-[11px] text-slate-400">
              {completedCount}/{levels.length} concluídas • progresso salvo localmente
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setEquipmentSelectOpen(true)}
              className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2.5 py-1 font-mono text-[10px] text-slate-200 hover:bg-slate-700"
            >
              <LayoutGrid className="h-3 w-3 text-sky-400" />
              Equipamentos
            </button>
            <button
              type="button"
              onClick={() => resetProgress(track.id)}
              className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2.5 py-1 font-mono text-[10px] text-slate-300 hover:bg-slate-700"
            >
              <RotateCcw className="h-3 w-3" />
              Limpar Progresso
            </button>
            <button
              type="button"
              onClick={() => setLevelSelectOpen(false)}
              className="rounded border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
              aria-label="Fechar seleção de fases"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-4 overflow-y-auto p-4">
          {levels.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-950/50 px-6 py-12 text-center">
              <Radio className="mb-3 h-8 w-8 text-emerald-400/80" />
              <h3 className="mb-1 font-mono text-sm font-bold text-slate-200">
                Trilha pronta para receber fases
              </h3>
              <p className="mb-4 max-w-md text-xs text-slate-400">
                Os módulos de {track.title} já estão registrados e isolados no progresso local.
                Assim que as fases forem adicionadas em <code className="text-emerald-300">src/equipment/registry.ts</code>, elas aparecerão aqui automaticamente.
              </p>
              {moduleKeys.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2">
                  {moduleKeys.map((mod) => (
                    <span
                      key={mod}
                      className="rounded border border-slate-800 bg-slate-900 px-2 py-1 font-mono text-[10px] text-slate-400"
                    >
                      {track.moduleTitles[mod]}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            moduleKeys.map((mod) => {
              const levelsInModule = levels.filter((lvl) => lvl.module === mod);
              if (levelsInModule.length === 0) {
                return null;
              }
              return (
                <section key={mod}>
                  <h3 className="mb-2 border-b border-slate-800 pb-1 font-mono text-[11px] font-bold tracking-wider text-sky-400 uppercase">
                    {track.moduleTitles[mod]}
                  </h3>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {levelsInModule.map((lvl) => {
                      const record = getLevelRecord(records, track.id, lvl.id);
                      const unlocked = isLevelUnlocked(lvl, levels, records, track.id);
                      const isCurrent =
                        track.id === activeEquipmentId && lvl.id === currentLevelId;
                      const statusLabel = record?.completed
                        ? 'Concluída'
                        : unlocked
                          ? 'Disponível'
                          : 'Bloqueada';

                      return (
                        <button
                          key={lvl.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => handleSelectLevel(lvl.id)}
                          className={`flex flex-col rounded-lg border p-3 text-left transition ${
                            !unlocked
                              ? 'cursor-not-allowed border-slate-800 bg-slate-950/60 opacity-55'
                              : isCurrent
                                ? 'border-sky-400 bg-sky-950/35 ring-1 ring-sky-400/50'
                                : record?.completed
                                  ? 'border-emerald-700/70 bg-emerald-950/20 hover:border-emerald-500'
                                  : 'border-slate-700 bg-slate-800/70 hover:border-slate-500 hover:bg-slate-800'
                          }`}
                        >
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] font-bold text-slate-400">
                              L{String(lvl.order).padStart(2, '0')} • M{lvl.module}
                            </span>
                            <span
                              className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold ${DIFFICULTY_BADGE[lvl.difficulty]}`}
                            >
                              {lvl.difficulty}
                            </span>
                          </div>

                          <div className="mb-1 font-mono text-xs font-bold text-slate-100">
                            {lvl.title}
                          </div>
                          <p className="mb-2.5 line-clamp-2 text-[11px] leading-snug text-slate-400">
                            {lvl.briefing}
                          </p>

                          <div className="mt-auto flex items-center justify-between border-t border-slate-800 pt-2">
                            <div className="flex items-center gap-1 font-mono text-[10px]">
                              {record?.completed ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                              ) : unlocked ? (
                                <Play className="h-3.5 w-3.5 text-sky-400" />
                              ) : (
                                <Lock className="h-3.5 w-3.5 text-slate-500" />
                              )}
                              <span
                                className={
                                  record?.completed
                                    ? 'text-emerald-300'
                                    : unlocked
                                      ? 'text-sky-300'
                                      : 'text-slate-500'
                                }
                              >
                                {statusLabel}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              {record?.bestTimeSec !== null &&
                                record?.bestTimeSec !== undefined && (
                                  <span className="font-mono text-[10px] text-slate-400">
                                    {record.bestTimeSec}s
                                  </span>
                                )}
                              <div className="flex items-center gap-0.5">
                                {[1, 2, 3].map((star) => (
                                  <Star
                                    key={star}
                                    className={`h-3 w-3 ${
                                      (record?.stars ?? 0) >= star
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-slate-700'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
