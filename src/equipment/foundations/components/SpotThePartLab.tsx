import { CheckCircle2, Crosshair } from 'lucide-react';
import { evaluateSpotThePart } from '../evaluator';
import type { FoundationSpotThePartConfig } from '../types';
import { useFoundationsStore } from '../useFoundationsStore';

const TARGET_STYLE = {
  sky: 'border-sky-500/70 bg-sky-950/55 hover:border-sky-300 text-sky-100',
  amber: 'border-amber-500/70 bg-amber-950/55 hover:border-amber-300 text-amber-100',
  emerald: 'border-emerald-500/70 bg-emerald-950/55 hover:border-emerald-300 text-emerald-100',
  rose: 'border-rose-500/70 bg-rose-950/55 hover:border-rose-300 text-rose-100',
  violet: 'border-violet-500/70 bg-violet-950/55 hover:border-violet-300 text-violet-100',
} as const;

interface SpotThePartLabProps {
  readonly config: FoundationSpotThePartConfig;
}

export function SpotThePartLab({ config }: SpotThePartLabProps) {
  const progress = useFoundationsStore((s) => s.progress);
  const clickSpotTarget = useFoundationsStore((s) => s.clickSpotTarget);

  const evaluation = evaluateSpotThePart(config, progress);
  const currentRound =
    config.rounds && config.rounds.length > 0
      ? config.rounds[progress.currentRoundIndex]
      : undefined;

  const activePrompt = currentRound ? currentRound.prompt : config.prompt;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-700/80 bg-slate-900/90 p-4 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
        <span className="flex items-center gap-1.5 font-mono text-xs font-bold text-cyan-200">
          <Crosshair className="h-4 w-4 text-cyan-400" />
          {activePrompt}
        </span>
        <span className="font-mono text-[10px] text-slate-400">
          Progresso: <strong className="text-emerald-300">{evaluation.foundCount}</strong>/
          {evaluation.total}
        </span>
      </div>

      {/* Cena interativa responsiva */}
      <div className="relative min-h-[260px] w-full overflow-hidden rounded-xl border border-slate-700 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-3">
        {/* Linha decorativa para cena de esteira ou fios */}
        {config.sceneMode === 'FACTORY_CONVEYOR' && (
          <div className="pointer-events-none absolute inset-x-4 top-1/2 h-3 -translate-y-1/2 rounded-full border border-slate-700 bg-slate-800/80" />
        )}
        {config.sceneMode === 'CLAMP_METER_WIRE' && (
          <div className="pointer-events-none absolute inset-x-8 top-1/2 h-2 -translate-y-1/2 rounded-full bg-gradient-to-r from-rose-500/40 via-slate-600 to-amber-500/50" />
        )}

        {/* Grade responsiva em mobile, posicionamento de cena em telas médias+ */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:hidden">
          {config.targets.map((target) => {
            const found = progress.foundTargetIds.includes(target.id);
            return (
              <button
                key={target.id}
                type="button"
                onClick={() => clickSpotTarget(target.id)}
                className={`flex flex-col items-start gap-1 rounded-xl border-2 p-3 text-left transition ${
                  found
                    ? 'border-emerald-400 bg-emerald-950/60 ring-2 ring-emerald-400/40'
                    : TARGET_STYLE[target.accentColor]
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold">{target.label}</span>
                  {found && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                </div>
                {target.sublabel && (
                  <span className="text-[11px] opacity-85">{target.sublabel}</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="relative hidden h-[260px] w-full md:block">
          {config.targets.map((target) => {
            const found = progress.foundTargetIds.includes(target.id);
            return (
              <button
                key={target.id}
                type="button"
                onClick={() => clickSpotTarget(target.id)}
                style={{
                  left: `${target.xPct}%`,
                  top: `${target.yPct}%`,
                  width: `${target.wPct}%`,
                  height: `${target.hPct}%`,
                }}
                className={`absolute flex flex-col items-center justify-center rounded-xl border-2 p-2.5 text-center shadow-md transition hover:scale-[1.02] ${
                  found
                    ? 'border-emerald-400 bg-emerald-950/75 text-emerald-100 ring-2 ring-emerald-400/50'
                    : TARGET_STYLE[target.accentColor]
                }`}
              >
                {found && (
                  <CheckCircle2 className="mb-1 h-4 w-4 shrink-0 text-emerald-400" />
                )}
                <span className="font-mono text-xs font-bold leading-tight">{target.label}</span>
                {target.sublabel && (
                  <span className="mt-1 text-[10px] leading-tight opacity-85">
                    {target.sublabel}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cartão explicativo dos itens já descobertos (ex.: placa / esteira) */}
      {config.requireAllTargets && progress.foundTargetIds.length > 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {config.targets
            .filter((t) => progress.foundTargetIds.includes(t.id))
            .map((t) => (
              <div
                key={t.id}
                className="rounded-lg border border-emerald-700/60 bg-emerald-950/25 px-3 py-2 text-[11px]"
              >
                <div className="font-mono font-bold text-emerald-300">{t.roleTitle}</div>
                <p className="text-slate-300">{t.description}</p>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
