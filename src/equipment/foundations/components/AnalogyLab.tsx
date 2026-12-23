import { CheckCircle2, Droplets, Flame, Lightbulb, Waves, XCircle, Zap } from 'lucide-react';
import { formatMetricValue } from '../evaluator';
import type { FoundationAnalogyConfig } from '../types';
import { useFoundationsStore } from '../useFoundationsStore';

const METRIC_COLOR = {
  sky: 'text-sky-300 border-sky-700/60 bg-sky-950/35',
  amber: 'text-amber-300 border-amber-700/60 bg-amber-950/35',
  emerald: 'text-emerald-300 border-emerald-700/60 bg-emerald-950/35',
  rose: 'text-rose-300 border-rose-700/60 bg-rose-950/35',
  violet: 'text-violet-300 border-violet-700/60 bg-violet-950/35',
} as const;

const CARD_ACCENT = {
  sky: 'border-sky-600/60 bg-sky-950/25',
  amber: 'border-amber-600/60 bg-amber-950/25',
  emerald: 'border-emerald-600/60 bg-emerald-950/25',
  rose: 'border-rose-600/60 bg-rose-950/25',
  violet: 'border-violet-600/60 bg-violet-950/25',
} as const;

interface AnalogyLabProps {
  readonly config: FoundationAnalogyConfig;
}

export function AnalogyLab({ config }: AnalogyLabProps) {
  const sliderValues = useFoundationsStore((s) => s.progress.sliderValues);
  const selectedQuickCheckId = useFoundationsStore((s) => s.progress.selectedQuickCheckId);
  const setSliderValue = useFoundationsStore((s) => s.setSliderValue);
  const selectQuickCheck = useFoundationsStore((s) => s.selectQuickCheck);

  const voltagePct = Math.min(100, Math.round(((sliderValues.voltage ?? 0) / 240) * 100));
  const currentPct = Math.min(100, Math.round(((sliderValues.current ?? 0.5) / 10) * 100));
  const resistancePct = Math.min(100, Math.round(((sliderValues.resistance ?? 10) / 120) * 100));
  const maVal = sliderValues.ma ?? 1;

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-700/80 bg-slate-900/90 p-4 shadow-lg">
      {/* Banner visual da analogia */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col justify-center rounded-xl border border-slate-800 bg-slate-950/80 p-4">
          {config.visualMode === 'WATER_TANK' && (
            <div className="flex items-center justify-around gap-4">
              <div className="flex flex-col items-center gap-2">
                <div className="relative h-32 w-24 overflow-hidden rounded-lg border-2 border-slate-600 bg-slate-900">
                  <div
                    className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-sky-600 to-cyan-400 transition-all duration-200"
                    style={{ height: `${Math.max(8, voltagePct)}%` }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center font-mono text-xs font-bold text-white drop-shadow">
                    {sliderValues.voltage ?? 0} V
                  </div>
                </div>
                <span className="flex items-center gap-1 font-mono text-[10px] text-sky-300">
                  <Droplets className="h-3.5 w-3.5" /> Pressão (Caixa d’água)
                </span>
              </div>

              <div className="h-3 w-16 rounded-full bg-slate-800 p-0.5">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-200"
                  style={{ width: `${Math.max(5, voltagePct)}%` }}
                />
              </div>

              <div className="flex flex-col items-center gap-2">
                <div
                  className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-amber-500/70 transition-all duration-200"
                  style={{
                    backgroundColor: `rgba(251, 191, 36, ${0.08 + (voltagePct / 100) * 0.65})`,
                    boxShadow:
                      voltagePct > 20
                        ? `0 0 ${Math.round(voltagePct * 0.4)}px rgba(251, 191, 36, 0.7)`
                        : 'none',
                  }}
                >
                  <Lightbulb className="h-10 w-10 text-amber-200" />
                </div>
                <span className="font-mono text-[10px] text-amber-300">
                  Brilho: {voltagePct}%
                </span>
              </div>
            </div>
          )}

          {config.visualMode === 'CURRENT_FLOW' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-xs text-slate-300">
                <span>Fluxo no cano (Amperes)</span>
                <span className="font-bold text-sky-300">
                  {(sliderValues.current ?? 0.5).toFixed(1)} A
                </span>
              </div>
              <div className="relative h-10 overflow-hidden rounded-full border border-slate-700 bg-slate-900">
                <div
                  className="flex h-full items-center justify-end bg-gradient-to-r from-sky-700 via-cyan-500 to-sky-300 pr-3 font-mono text-[11px] font-bold text-slate-950 transition-all duration-200"
                  style={{ width: `${Math.max(12, currentPct)}%` }}
                >
                  {(sliderValues.current ?? 0.5) >= 8.5 ? 'MOTOR!' : 'fluxo'}
                </div>
              </div>
              <p className="text-[11px] text-slate-400">
                {(sliderValues.current ?? 0.5) < 2
                  ? 'Carga leve: lâmpada pequena consome pouca corrente.'
                  : (sliderValues.current ?? 0.5) < 7
                    ? 'Carga média: equipamentos maiores puxam mais corrente.'
                    : 'Carga pesada: motor industrial! Exige cabo e disjuntor dimensionados.'}
              </p>
            </div>
          )}

          {config.visualMode === 'RESISTANCE_VALVE' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-rose-300">Aperto do Registro (Ω)</span>
                <span className="font-bold text-rose-200">{sliderValues.resistance ?? 10} Ω</span>
              </div>
              <div className="flex h-14 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 px-3">
                <div
                  className="w-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-300 transition-all duration-200"
                  style={{ height: `${Math.max(6, Math.round(44 - resistancePct * 0.36))}px` }}
                />
              </div>
              <p className="text-[11px] text-slate-400">
                Quanto mais fechado o registro (maior Ω), menor o espaço para a corrente (A) passar.
              </p>
            </div>
          )}

          {config.visualMode === 'OHM_LAW' && (
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-lg font-bold">
                <span className="rounded-lg border border-amber-500/60 bg-amber-950/40 px-3 py-1.5 text-amber-300">
                  {sliderValues.voltage ?? 24} V
                </span>
                <span className="text-slate-500">÷</span>
                <span className="rounded-lg border border-rose-500/60 bg-rose-950/40 px-3 py-1.5 text-rose-300">
                  {sliderValues.resistance ?? 24} Ω
                </span>
                <span className="text-slate-500">=</span>
                <span className="rounded-lg border border-sky-500/60 bg-sky-950/40 px-3 py-1.5 text-sky-300">
                  {((sliderValues.voltage ?? 24) / Math.max(1, sliderValues.resistance ?? 24)).toFixed(2)} A
                </span>
              </div>
              <p className="font-mono text-xs text-emerald-300">
                Alvo: 2.0 A (entre 1.9 A e 2.1 A)
              </p>
            </div>
          )}

          {config.visualMode === 'AC_VS_DC' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-amber-600/50 bg-slate-900 p-3">
                <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-bold text-amber-300">
                  <span className="flex items-center gap-1">
                    <Waves className="h-3.5 w-3.5" /> CA (Onda)
                  </span>
                  <span>{sliderValues.freq ?? 30} Hz</span>
                </div>
                <svg viewBox="0 0 180 54" className="h-14 w-full">
                  <line x1="0" y1="27" x2="180" y2="27" stroke="#334155" strokeWidth="1" />
                  <path
                    d={
                      (sliderValues.freq ?? 30) === 0
                        ? 'M 0 27 L 180 27'
                        : 'M 0 27 Q 22 4 45 27 T 90 27 T 135 27 T 180 27'
                    }
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="3"
                  />
                </svg>
              </div>
              <div className="rounded-lg border border-sky-600/50 bg-slate-900 p-3">
                <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-bold text-sky-300">
                  <span className="flex items-center gap-1">
                    <Zap className="h-3.5 w-3.5" /> CC (Reta)
                  </span>
                  <span>24 Vcc (+ / -)</span>
                </div>
                <svg viewBox="0 0 180 54" className="h-14 w-full">
                  <line x1="0" y1="36" x2="180" y2="36" stroke="#334155" strokeWidth="1" />
                  <line x1="0" y1="14" x2="180" y2="14" stroke="#38bdf8" strokeWidth="3" />
                </svg>
              </div>
            </div>
          )}

          {config.visualMode === 'POWER_LOADS' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="flex items-center gap-1 text-amber-300">
                  <Flame className="h-4 w-4" /> Potência Consumida
                </span>
                <span className="font-bold text-amber-200">
                  {Math.round(220 * (sliderValues.current ?? 1))} W
                </span>
              </div>
              <div className="h-5 overflow-hidden rounded-full bg-slate-900 p-0.5">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    220 * (sliderValues.current ?? 1) >= 3500 ? 'bg-rose-500' : 'bg-emerald-400'
                  }`}
                  style={{
                    width: `${Math.min(100, Math.round(((220 * (sliderValues.current ?? 1)) / 5500) * 100))}%`,
                  }}
                />
              </div>
              <p className="text-[11px] text-slate-400">
                Meta: passar de 3500 W (como um chuveiro ou motor de 5 CV).
              </p>
            </div>
          )}

          {config.visualMode === 'BODY_CURRENT_SCALE' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-rose-300">Efeito no Corpo Humano</span>
                <span className="font-bold text-white">{maVal} mA</span>
              </div>
              <div className="h-5 overflow-hidden rounded-full bg-slate-900 p-0.5">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    maVal < 10 ? 'bg-emerald-400' : maVal < 30 ? 'bg-amber-400' : 'bg-rose-500'
                  }`}
                  style={{ width: `${Math.min(100, maVal)}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
                <span className="rounded bg-emerald-950/60 px-2 py-1 text-center text-emerald-300">
                  1–9 mA: Formigamento
                </span>
                <span className="rounded bg-amber-950/60 px-2 py-1 text-center text-amber-300">
                  10–29 mA: Contração
                </span>
                <span className="rounded bg-rose-950/70 px-2 py-1 text-center text-rose-200">
                  30+ mA: DR/IDR atua!
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Métricas em tempo real */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
          {config.metrics.map((metric) => {
            const val = metric.compute(sliderValues);
            return (
              <div
                key={metric.id}
                className={`rounded-lg border px-3 py-2 ${METRIC_COLOR[metric.accentColor]}`}
              >
                <div className="font-mono text-[10px] tracking-wider uppercase opacity-80">
                  {metric.label}
                </div>
                <div className="font-mono text-xl font-bold">
                  {formatMetricValue(val, metric.format)}{' '}
                  <span className="text-xs font-medium opacity-80">{metric.unit}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Controles / Sliders */}
      <div className="space-y-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
        <div className="font-mono text-[11px] font-bold text-slate-300">{config.goalLabel}</div>
        {config.sliders.map((slider) => (
          <label key={slider.id} className="block space-y-1">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-slate-200">{slider.label}</span>
              <span className="font-bold text-cyan-300">
                {sliderValues[slider.id] ?? slider.initialValue} {slider.unit}
              </span>
            </div>
            <input
              type="range"
              min={slider.min}
              max={slider.max}
              step={slider.step}
              value={sliderValues[slider.id] ?? slider.initialValue}
              onChange={(e) => setSliderValue(slider.id, Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-cyan-400"
            />
            {slider.hint && (
              <div className="text-[11px] text-slate-400">{slider.hint}</div>
            )}
          </label>
        ))}
      </div>

      {/* Cartões de comparação opcionais */}
      {config.comparisonCards && config.comparisonCards.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {config.comparisonCards.map((card) => (
            <div
              key={card.id}
              className={`rounded-lg border p-3 ${CARD_ACCENT[card.accentColor]}`}
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <h3 className="font-mono text-xs font-bold text-slate-100">{card.title}</h3>
                <span className="rounded bg-slate-900/90 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-200">
                  {card.badge}
                </span>
              </div>
              <p className="mb-2 text-[11px] leading-snug text-slate-300">{card.description}</p>
              <div className="flex flex-wrap gap-2 font-mono text-[10px] text-slate-400">
                {card.metrics.map((m) => (
                  <span key={m.label} className="rounded bg-slate-950/70 px-1.5 py-0.5">
                    {m.label}: <strong className="text-slate-200">{m.value}</strong>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pergunta rápida opcional */}
      {config.quickChecks && config.quickChecks.length > 0 && (
        <div className="space-y-2 rounded-lg border border-slate-700/80 bg-slate-950/70 p-3">
          <div className="font-mono text-[10px] font-bold tracking-wider text-amber-300 uppercase">
            Confirme o que você descobriu:
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {config.quickChecks.map((opt) => {
              const selected = selectedQuickCheckId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => selectQuickCheck(opt.id)}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition ${
                    selected
                      ? opt.isCorrect
                        ? 'border-emerald-500 bg-emerald-950/50 text-emerald-100'
                        : 'border-rose-500 bg-rose-950/50 text-rose-100'
                      : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-cyan-400'
                  }`}
                >
                  {selected &&
                    (opt.isCorrect ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                    ))}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
